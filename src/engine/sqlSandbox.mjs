// Sandbox SQL reale in-memory basata su SQLite WASM (sql.js, 100% client-side offline)
// Supporta CREATE VIEW multiple seguite dalla SELECT finale, NVL(), EXTRACT(YEAR/MONTH/DAY FROM ...), >= ALL, <= ALL, <> ALL, = ANY.

import { createMemoryDb } from './sqliteWasm.mjs';

function splitSqlStatements(sql) {
  const stmts = [];
  let cur = '';
  let inSingle = false;
  let inDouble = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      cur += ch;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        cur += '*/';
        i++;
      } else {
        cur += ch;
      }
      continue;
    }
    if (!inSingle && !inDouble && ch === '-' && next === '-') {
      inLineComment = true;
      cur += '--';
      i++;
      continue;
    }
    if (!inSingle && !inDouble && ch === '/' && next === '*') {
      inBlockComment = true;
      cur += '/*';
      i++;
      continue;
    }
    if (!inDouble && ch === "'") {
      if (inSingle && next === "'") {
        cur += "''";
        i++;
        continue;
      }
      inSingle = !inSingle;
      cur += ch;
      continue;
    }
    if (!inSingle && ch === '"') {
      inDouble = !inDouble;
      cur += ch;
      continue;
    }
    if (!inSingle && !inDouble && ch === ';') {
      if (cur.trim()) stmts.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) stmts.push(cur.trim());
  return stmts;
}

function findMatchingParenEnd(str, openIdx) {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  for (let i = openIdx; i < str.length; i++) {
    const ch = str[i];
    if (!inDouble && ch === "'") {
      if (inSingle && str[i + 1] === "'") { i++; continue; }
      inSingle = !inSingle;
      continue;
    }
    if (!inSingle && ch === '"') {
      inDouble = !inDouble;
      continue;
    }
    if (inSingle || inDouble) continue;
    if (ch === '(') depth++;
    else if (ch === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function scanLhsStart(str, opStart) {
  let i = opStart - 1;
  while (i >= 0 && /\s/.test(str[i])) i--;
  if (i < 0) return -1;
  if (str[i] === ')') {
    let depth = 1;
    let inSingle = false;
    i--;
    while (i >= 0 && depth > 0) {
      if (str[i] === "'") inSingle = !inSingle;
      else if (!inSingle) {
        if (str[i] === ')') depth++;
        else if (str[i] === '(') depth--;
      }
      i--;
    }
    if (depth !== 0) return -1;
    // Include preceding function name like COUNT, SUM, AVG, IFNULL, CAST
    while (i >= 0 && /\s/.test(str[i])) i--;
    let fnEnd = i;
    while (fnEnd >= 0 && /[A-Za-zÀ-ÿ0-9_."']/.test(str[fnEnd])) fnEnd--;
    if (fnEnd < i) return fnEnd + 1;
    return i + 1;
  }
  const end = i;
  while (i >= 0 && /[A-Za-zÀ-ÿ0-9_."]/.test(str[i])) i--;
  if (i === end) return -1;
  return i + 1;
}

// Balanced-paren rewriter for "<lhs> <op> ALL|ANY|SOME (SELECT ...)" into valid SQLite
// Preserves HAVING aggregates (COUNT(*)), correlated subqueries, GROUP BY inside subqueries,
// = ALL, <> ANY, NULL 3VL and empty-set semantics.
export function rewriteAllAny(sql) {
  const input = String(sql || '');
  const opQuantRx = /(>=|<=|<>|!=|=|>|<)\s*(ALL|ANY|SOME)\s*\(/gi;
  let out = '';
  let cursor = 0;

  while (cursor < input.length) {
    opQuantRx.lastIndex = cursor;
    const m = opQuantRx.exec(input);
    if (!m) {
      out += input.slice(cursor);
      break;
    }
    // Skip matches inside string literals
    let inSingle = false;
    for (let k = 0; k < m.index; k++) {
      if (input[k] === "'") {
        if (inSingle && input[k + 1] === "'") { k++; continue; }
        inSingle = !inSingle;
      }
    }
    if (inSingle) {
      out += input.slice(cursor, m.index + m[0].length);
      cursor = m.index + m[0].length;
      continue;
    }

    const op = m[1];
    const quant = m[2].toUpperCase();
    const openIdx = m.index + m[0].length - 1;
    const closeIdx = findMatchingParenEnd(input, openIdx);
    const lhsStart = scanLhsStart(input, m.index);

    if (closeIdx === -1 || lhsStart === -1 || lhsStart < cursor) {
      out += input.slice(cursor, m.index + m[0].length);
      cursor = m.index + m[0].length;
      continue;
    }

    const lhs = input.slice(lhsStart, m.index).trim();
    const rawSubq = input.slice(openIdx + 1, closeIdx).trim();
    if (!/^(?:SELECT|WITH|\()/i.test(rawSubq)) {
      out += input.slice(cursor, m.index + m[0].length);
      cursor = m.index + m[0].length;
      continue;
    }

    const subq = rewriteAllAny(rawSubq);
    const W = `WITH __q(__v) AS (${subq})`;
    let rewritten;

    if (quant === 'ALL') {
      if (op === '>=' || op === '>') {
        rewritten = `(NOT EXISTS (${W} SELECT 1 FROM __q) OR (NOT EXISTS (${W} SELECT 1 FROM __q WHERE __v IS NULL) AND (${lhs}) ${op} (${W} SELECT MAX(__v) FROM __q)))`;
      } else if (op === '<=' || op === '<') {
        rewritten = `(NOT EXISTS (${W} SELECT 1 FROM __q) OR (NOT EXISTS (${W} SELECT 1 FROM __q WHERE __v IS NULL) AND (${lhs}) ${op} (${W} SELECT MIN(__v) FROM __q)))`;
      } else if (op === '=') {
        rewritten = `(NOT EXISTS (${W} SELECT 1 FROM __q) OR (NOT EXISTS (${W} SELECT 1 FROM __q WHERE __v IS NULL) AND (${lhs}) = (${W} SELECT MIN(__v) FROM __q) AND (${lhs}) = (${W} SELECT MAX(__v) FROM __q)))`;
      } else {
        // <> ALL or != ALL
        rewritten = `((${lhs}) NOT IN (${W} SELECT __v FROM __q))`;
      }
    } else {
      // ANY / SOME
      if (op === '=') {
        rewritten = `((${lhs}) IN (${W} SELECT __v FROM __q))`;
      } else if (op === '>=' || op === '>') {
        rewritten = `((${lhs}) ${op} (${W} SELECT MIN(__v) FROM __q WHERE __v IS NOT NULL))`;
      } else if (op === '<=' || op === '<') {
        rewritten = `((${lhs}) ${op} (${W} SELECT MAX(__v) FROM __q WHERE __v IS NOT NULL))`;
      } else {
        // <> ANY or != ANY
        rewritten = `(((${lhs}) <> (${W} SELECT MIN(__v) FROM __q WHERE __v IS NOT NULL)) OR ((${lhs}) <> (${W} SELECT MAX(__v) FROM __q WHERE __v IS NOT NULL)))`;
      }
    }

    out += input.slice(cursor, lhsStart) + rewritten;
    cursor = closeIdx + 1;
  }

  return out;
}

// Translate common ANSI/Oracle/Postgres exam syntax safely for SQLite execution
function adaptForSqlite(sql) {
  let out = sql;
  // NVL(a, b) -> IFNULL(a, b) (Oracle function taught in Lez. 20)
  out = out.replace(/\bNVL\s*\(/gi, 'IFNULL(');
  // EXTRACT(YEAR|MONTH|DAY FROM expr) -> CAST(strftime(...) AS INTEGER)
  out = out.replace(/\bEXTRACT\s*\(\s*YEAR\s+FROM\s+([^)]+)\)/gi, "CAST(strftime('%Y', $1) AS INTEGER)");
  out = out.replace(/\bEXTRACT\s*\(\s*MONTH\s+FROM\s+([^)]+)\)/gi, "CAST(strftime('%m', $1) AS INTEGER)");
  out = out.replace(/\bEXTRACT\s*\(\s*DAY\s+FROM\s+([^)]+)\)/gi, "CAST(strftime('%d', $1) AS INTEGER)");
  // YEAR(expr) -> CAST(strftime('%Y', expr) AS INTEGER)
  out = out.replace(/\bYEAR\s*\(\s*([^)]+)\)/gi, "CAST(strftime('%Y', $1) AS INTEGER)");
  // SYSDATE -> reproducible reference date
  out = out.replace(/\bSYSDATE\b/gi, "date('2026-06-22')");
  // CREATE OR REPLACE VIEW -> CREATE VIEW
  out = out.replace(/\bCREATE\s+OR\s+REPLACE\s+VIEW\b/gi, 'CREATE VIEW');
  // Rewrite ALL / ANY quantifiers
  out = rewriteAllAny(out);
  return out;
}

function runScriptOnDb(db, rawSql) {
  const statements = splitSqlStatements(rawSql);
  if (statements.length === 0) {
    throw new Error('Nessuna istruzione SQL da eseguire.');
  }

  let lastResult = null;
  const createdViews = [];
  const viewTrace = [];

  for (const stmt of statements) {
    const cleanLead = stmt.replace(/^(?:--[^\n]*\n|\/\*[\s\S]*?\*\/|\s)+/, '');
    if (!cleanLead) continue;
    const upper = cleanLead.toUpperCase();

    if (upper.startsWith('DROP ') || upper.startsWith('DELETE ') || upper.startsWith('UPDATE ') || upper.startsWith('INSERT ') || upper.startsWith('ALTER ') || upper.startsWith('ATTACH ')) {
      throw new Error('Nella sandbox dell\'Esercizio 2 (interrogazioni) sono consentite solo CREATE VIEW e SELECT.');
    }
    if (/\bWITH\s+RECURSIVE\b/i.test(cleanLead) || /\bRECURSIVE\b/i.test(cleanLead)) {
      throw new Error('Query ricorsive (WITH RECURSIVE) non ammesse: fuori programma e disabilitate nella sandbox per sicurezza.');
    }

    const adapted = adaptForSqlite(stmt);

    if (upper.startsWith('CREATE VIEW') || upper.startsWith('CREATE OR REPLACE VIEW') || upper.startsWith('CREATE TEMP VIEW')) {
      const m = cleanLead.match(/CREATE\s+(?:OR\s+REPLACE\s+)?(?:TEMP\s+)?VIEW\s+([A-Za-z_][A-Za-z0-9_]*)/i);
      if (m && upper.startsWith('CREATE OR REPLACE VIEW')) {
        db.exec(`DROP VIEW IF EXISTS "${m[1]}"`);
      }
      db.exec(adapted);
      if (m) {
        const vName = m[1];
        createdViews.push(vName);
        try {
          const vRows = db.prepare(`SELECT * FROM "${vName}"`).all();
          const vCols = vRows.length > 0 ? Object.keys(vRows[0]) : [];
          viewTrace.push({
            name: vName,
            columns: vCols,
            rowCount: vRows.length,
            previewRows: vRows.slice(0, 8).map((r) => ({ ...r })),
          });
        } catch { /* ignore */ }
      }
    } else if (upper.startsWith('SELECT') || upper.startsWith('(') || upper.startsWith('WITH')) {
      const prepared = db.prepare(adapted);
      const rows = prepared.all();
      const columns = rows.length > 0 ? Object.keys(rows[0]) : (prepared.columns ? prepared.columns().map((c) => c.name) : []);
      lastResult = { columns, rows: rows.map((r) => ({ ...r })), viewTrace };
    } else {
      throw new Error(`Istruzione non supportata nella sandbox interrogazioni: ${cleanLead.slice(0, 40)}...`);
    }
  }

  if (!lastResult && createdViews.length > 0) {
    const lastView = createdViews[createdViews.length - 1];
    const rows = db.prepare(`SELECT * FROM "${lastView}"`).all();
    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
    lastResult = { columns, rows: rows.map((r) => ({ ...r })), autoSelectedView: lastView, viewTrace };
  }

  if (!lastResult) {
    throw new Error('Scrivi una SELECT finale (o una CREATE VIEW) per visualizzare il risultato.');
  }

  return lastResult;
}

function normalizeValue(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') {
    return Number.isInteger(v) ? String(v) : Number(v).toFixed(2);
  }
  const str = String(v).trim();
  if (str !== '' && !Number.isNaN(Number(str)) && /^-?\d+(\.\d+)?$/.test(str)) {
    const n = Number(str);
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }
  return str.toLowerCase();
}

function canonicalRowSignature(row, columns) {
  return columns.map((c) => normalizeValue(row[c])).join(' | ');
}

export function findConsistentColumnPermutation(userCols, userRows, refCols, refRows, normFn) {
  const k = refCols.length;
  if (k === 0 || userCols.length !== k) return null;
  const rSigs = refRows.map((r) => refCols.map((c) => normFn(r[c])).join(' | ')).sort();

  const matchesPerm = (perm) => {
    const uSigs = userRows.map((r) => perm.map((j) => normFn(r[userCols[j]])).join(' | ')).sort();
    return uSigs.every((v, i) => v === rSigs[i]);
  };

  // Fast path 1: align by normalized column base name (ignoring table alias prefix)
  const normColName = (c) => String(c || '').split('.').pop().trim().toLowerCase();
  const byName = new Map();
  userCols.forEach((c, j) => {
    const key = normColName(c);
    if (!byName.has(key)) byName.set(key, []);
    byName.get(key).push(j);
  });
  const namePerm = [];
  const used = new Set();
  let allNamed = true;
  for (let i = 0; i < k; i++) {
    const cands = (byName.get(normColName(refCols[i])) || []).filter((j) => !used.has(j));
    if (cands.length === 1) {
      namePerm.push(cands[0]);
      used.add(cands[0]);
    } else {
      allNamed = false;
      break;
    }
  }
  if (allNamed && matchesPerm(namePerm)) return namePerm;

  // Path 2: consistent global column permutation pruned by per-column value multiset
  const refColBags = refCols.map((c) => refRows.map((r) => normFn(r[c])).sort().join('\u0001'));
  const userColBags = userCols.map((c) => userRows.map((r) => normFn(r[c])).sort().join('\u0001'));
  const candidates = refColBags.map((bag) => {
    const list = [];
    for (let j = 0; j < k; j++) {
      if (userColBags[j] === bag) list.push(j);
    }
    return list;
  });
  if (candidates.some((c) => c.length === 0)) return null;

  const perm = new Array(k).fill(-1);
  const usedCols = new Set();
  let checks = 0;
  const MAX_CHECKS = 720;

  function backtrack(idx) {
    if (checks >= MAX_CHECKS) return null;
    if (idx === k) {
      checks++;
      return matchesPerm(perm) ? [...perm] : null;
    }
    for (const j of candidates[idx]) {
      if (usedCols.has(j)) continue;
      usedCols.add(j);
      perm[idx] = j;
      const found = backtrack(idx + 1);
      if (found) return found;
      usedCols.delete(j);
    }
    return null;
  }

  return backtrack(0);
}

function compareResultSets(userRes, refRes) {
  if (!refRes) return { checked: false, match: null, note: 'Nessuna query di riferimento configurata.' };
  if (userRes.columns.length !== refRes.columns.length) {
    return {
      checked: true,
      match: false,
      note: `Numero di colonne diverso: la tua query restituisce ${userRes.columns.length} colonne (${userRes.columns.join(', ')}), la soluzione attesa ne ha ${refRes.columns.length} (${refRes.columns.join(', ')}).`,
    };
  }
  if (userRes.rows.length !== refRes.rows.length) {
    return {
      checked: true,
      match: false,
      note: `Numero di righe diverso: la tua query restituisce ${userRes.rows.length} righe, la soluzione attesa ne ha ${refRes.rows.length}.`,
    };
  }
  const uSigs = userRes.rows.map((r) => canonicalRowSignature(r, userRes.columns)).sort();
  const rSigs = refRes.rows.map((r) => canonicalRowSignature(r, refRes.columns)).sort();
  if (uSigs.every((v, i) => v === rSigs[i])) {
    return {
      checked: true,
      match: true,
      note: `Risultato ESATTO (${userRes.rows.length} righe, ${userRes.columns.length} colonne identiche alla soluzione di riferimento)!`,
    };
  }
  const consistentPerm = findConsistentColumnPermutation(
    userRes.columns,
    userRes.rows,
    refRes.columns,
    refRes.rows,
    normalizeValue,
  );
  if (consistentPerm) {
    return {
      checked: true,
      match: true,
      note: `Risultato ESATTO (${userRes.rows.length} righe corrette; ordine colonne nella SELECT leggermente diverso dalla soluzione di riferimento).`,
    };
  }
  return {
    checked: true,
    match: false,
    note: `Stesso numero di righe (${userRes.rows.length}), ma i valori non coincidono con la soluzione attesa. Confronta le tabelle sotto.`,
  };
}

export function executeSqlSandbox({ ddlSeed, referenceSql, userSql }) {
  const userDb = createMemoryDb();
  try {
    userDb.exec(ddlSeed);
  } catch (err) {
    userDb.close();
    return { ok: false, error: `Errore inizializzazione dataset: ${err.message}` };
  }

  let userResult;
  try {
    userResult = runScriptOnDb(userDb, userSql);
  } catch (err) {
    userDb.close();
    return { ok: false, error: err.message };
  } finally {
    try { userDb.close(); } catch { /* noop */ }
  }

  let refResult = null;
  if (referenceSql) {
    const refDb = createMemoryDb();
    try {
      refDb.exec(ddlSeed);
      refResult = runScriptOnDb(refDb, referenceSql);
    } catch (err) {
      refResult = { columns: [], rows: [], error: err.message };
    } finally {
      try { refDb.close(); } catch { /* noop */ }
    }
  }

  const comparison = compareResultSets(userResult, refResult && !refResult.error ? refResult : null);

  return {
    ok: true,
    userResult,
    refResult,
    comparison,
  };
}

export function inspectSeedTables(ddlSeed) {
  const db = createMemoryDb();
  try {
    db.exec(ddlSeed);
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid").all();
    const preview = {};
    for (const { name } of tables) {
      const rows = db.prepare(`SELECT * FROM "${name}" LIMIT 15`).all();
      const count = db.prepare(`SELECT COUNT(*) AS c FROM "${name}"`).get().c;
      preview[name] = {
        count,
        columns: rows.length > 0 ? Object.keys(rows[0]) : [],
        rows: rows.map((r) => ({ ...r })),
      };
    }
    return preview;
  } finally {
    db.close();
  }
}
