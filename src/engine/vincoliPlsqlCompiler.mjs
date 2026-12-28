// Compilatori statici + semantici per Esercizio 3 (Vincoli & Assertion con SQLite reale)
// e Esercizi 5-7 (Trigger Oracle PL/SQL, Procedure/Funzioni, SQL Dinamico).
// Rileva errori sintattici, nomi di tabelle/colonne errati, blocchi non chiusi, :NEW/:OLD errati,
// cursori sbilanciati e produce un Output Compilatore strutturato senza consumare chiamate AI!

import { createMemoryDb } from './sqliteWasm.mjs';
import { rewriteAllAny } from './sqlSandbox.mjs';

function stripCommentsPreserveLines(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/--[^\n]*/g, (m) => ' '.repeat(m.length));
}

function buildDdlFromSchema(schema = []) {
  return schema
    .map((t) => {
      const cols = (t.columns || []).map((c) => `"${c.name}" TEXT`).join(', ');
      return `CREATE TABLE IF NOT EXISTS "${t.name}" (${cols});`;
    })
    .join('\n');
}

function adaptAssertionSqlForSqlite(sql) {
  const adapted = sql
    .replace(/\bNVL\s*\(/gi, 'IFNULL(')
    .replace(/\bEXTRACT\s*\(\s*YEAR\s+FROM\s+([^)]+)\)/gi, "CAST(strftime('%Y', $1) AS INTEGER)")
    .replace(/\bEXTRACT\s*\(\s*MONTH\s+FROM\s+([^)]+)\)/gi, "CAST(strftime('%m', $1) AS INTEGER)")
    .replace(/\bEXTRACT\s*\(\s*DAY\s+FROM\s+([^)]+)\)/gi, "CAST(strftime('%d', $1) AS INTEGER)")
    .replace(/\bYEAR\s*\(\s*([^)]+)\)/gi, "CAST(strftime('%Y', $1) AS INTEGER)")
    .replace(/\bSYSDATE\b/gi, "date('2026-06-22')")
    .replace(/\bSYSDATETIME\s*\(\s*\)/gi, "datetime('2026-06-22 10:00:00')");
  return rewriteAllAny(adapted);
}

function extractBalancedParen(str, openIdx) {
  let depth = 0;
  let inStr = false;
  for (let i = openIdx; i < str.length; i++) {
    const ch = str[i];
    if (ch === "'") {
      if (inStr && str[i + 1] === "'") { i++; continue; }
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === '(') depth++;
    else if (ch === ')') {
      depth--;
      if (depth === 0) return { inner: str.slice(openIdx + 1, i), endIdx: i };
    }
  }
  return null;
}

// =========================================================================
// 1. COMPILATORE VINCOLI & ASSERTION (Esercizio 3) con verifica SQLite reale
// =========================================================================

function splitVincoliStatementsWithLines(code) {
  const src = String(code || '');
  const stmts = [];
  let startIdx = 0;
  let inSingle = false;
  let inLineComment = false;
  let inBlockComment = false;
  let plsqlDepth = 0;

  const pushChunk = (endIdx) => {
    const raw = src.slice(startIdx, endIdx);
    const trimmed = raw.trim().replace(/^\/\s*/, '').replace(/\s*\/$/, '').trim();
    if (!trimmed || trimmed === '/') return;
    const leadingWs = raw.search(/\S/);
    let tokenOffset = startIdx + Math.max(0, leadingWs);
    const cleanLeadMatch = raw.match(/^(?:\s|--[^\n]*\n|\/\*[\s\S]*?\*\/)*/);
    if (cleanLeadMatch && cleanLeadMatch[0].length < raw.length) {
      tokenOffset = startIdx + cleanLeadMatch[0].length;
    }
    const line = src.slice(0, tokenOffset).split('\n').length;
    stmts.push({ chunk: trimmed, line });
  };

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    const next = src[i + 1];
    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (!inSingle && ch === '-' && next === '-') {
      inLineComment = true;
      i++;
      continue;
    }
    if (!inSingle && ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === "'") {
      if (inSingle && next === "'") {
        i++;
        continue;
      }
      inSingle = !inSingle;
      continue;
    }
    if (!inSingle) {
      // Track BEGIN ... END; inside active-constraint triggers (e.g. 14-06-2023 Ex 3)
      if (/[A-Za-z]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(src[i - 1]))) {
        const tail = src.slice(i);
        if (/^BEGIN\b/i.test(tail)) {
          plsqlDepth++;
        } else if (/^END\b(?!\s+(?:IF|LOOP|CASE)\b)/i.test(tail) && plsqlDepth > 0) {
          plsqlDepth--;
        }
      }
      if (ch === ';' && plsqlDepth === 0) {
        pushChunk(i);
        startIdx = i + 1;
      }
    }
  }
  if (startIdx < src.length) pushChunk(src.length);
  return stmts;
}

export function compileVincoli({ code, exam, exercise }) {
  const schema = exam?.schema || [];
  const tableMap = new Map();
  for (const t of schema) {
    tableMap.set(t.name.toUpperCase(), {
      name: t.name,
      cols: new Set((t.columns || []).map((c) => c.name.toUpperCase())),
      colNames: (t.columns || []).map((c) => c.name),
    });
  }

  const db = createMemoryDb();
  let hasSeedRows = false;
  const items = [];
  const diagnostics = [];

  try {
    try {
      if (exam?.sqlSandboxSeed) {
        db.exec(exam.sqlSandboxSeed);
        hasSeedRows = true;
      } else if (schema.length > 0) {
        db.exec(buildDdlFromSchema(schema));
      }
    } catch {
      if (schema.length > 0) {
        try { db.exec(buildDdlFromSchema(schema)); } catch { /* noop */ }
      }
    }

    const rawStmts = splitVincoliStatementsWithLines(code);

    for (let idx = 0; idx < rawStmts.length; idx++) {
      const { chunk, line: stmtLine } = rawStmts[idx];
      const clean = stripCommentsPreserveLines(chunk).trim();
      if (!clean) continue;

      // Detect category mentioned right before/inside this statement
      const catMatch = chunk.match(/\b(DOMINIO|ENNUPLA|N-?PLA|TUPLA|INTRARELAZIONALE|INTERRELAZIONALE|INTERELAZIONALE|TRIGGER)\b/i);
      const category = catMatch ? catMatch[1].toUpperCase().replace('INTERELAZIONALE', 'INTERRELAZIONALE') : 'Non dichiarata';

      // Case A: CREATE ASSERTION <name> CHECK (...)
      const assMatch = clean.match(/\bCREATE\s+ASSERTION\s+([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)\s+CHECK\s*\(/i);
      if (assMatch) {
        const name = assMatch[1];
        const openIdx = clean.indexOf('(', assMatch.index + assMatch[0].length - 1);
        const body = extractBalancedParen(clean, openIdx);
        if (!body) {
          items.push({ index: items.length + 1, name, category, construct: 'CREATE ASSERTION', target: 'Multi-tabella', ok: false, message: 'Parentesi "(" non bilanciate in CHECK (...).' });
          diagnostics.push({ severity: 'error', line: stmtLine, title: `Assertion ${name}: parentesi non chiuse`, detail: 'Manca una ")" di chiusura nella CHECK.', fix: 'Bilancia tutte le parentesi tonde dentro CREATE ASSERTION.' });
          continue;
        }

        // If body is a single NOT EXISTS (...), compile its inner SELECT directly to report violating row count;
        // otherwise compile the FULL CHECK body so compound expressions (e.g. NOT EXISTS (...) AND NOT EXISTS (...))
        // are completely validated!
        const trimmedBody = body.inner.trim();
        const singleNeMatch = trimmedBody.match(/^NOT\s+EXISTS\s*\(/i);
        let sqlToCompile = null;
        let singleNotExistsCount = false;
        if (singleNeMatch) {
          const openNe = trimmedBody.indexOf('(', singleNeMatch.index);
          const innerParen = extractBalancedParen(trimmedBody, openNe);
          if (!innerParen) {
            sqlToCompile = null;
          } else if (trimmedBody.slice(innerParen.endIdx + 1).trim() === '') {
            sqlToCompile = adaptAssertionSqlForSqlite(innerParen.inner.trim());
            singleNotExistsCount = true;
          } else {
            sqlToCompile = `SELECT 1 WHERE NOT (${adaptAssertionSqlForSqlite(trimmedBody)})`;
          }
        } else {
          sqlToCompile = `SELECT 1 WHERE NOT (${adaptAssertionSqlForSqlite(trimmedBody)})`;
        }

        if (!sqlToCompile) {
          items.push({ index: items.length + 1, name, category, construct: 'CREATE ASSERTION', target: 'Multi-tabella', ok: false, message: 'Sotto-query dentro NOT EXISTS non bilanciata.' });
          diagnostics.push({ severity: 'error', line: stmtLine, title: `Assertion ${name}: NOT EXISTS malformato`, detail: 'Parentesi non chiuse attorno alla SELECT interna.', fix: 'Scrivi CHECK (NOT EXISTS (SELECT 1 FROM ... WHERE ...));' });
          continue;
        }

        try {
          const rows = db.prepare(sqlToCompile).all();
          items.push({
            index: items.length + 1,
            name,
            category,
            construct: 'CREATE ASSERTION',
            target: 'Multi-tabella',
            ok: true,
            rowsFound: hasSeedRows ? rows.length : null,
            message: hasSeedRows
              ? (singleNotExistsCount
                ? `SQL valido! (${rows.length} violazioni trovate sul dataset di test)`
                : `SQL valido! (${rows.length > 0 ? 'vincolo violato sul dataset test' : '0 violazioni sul dataset test'})`)
              : 'Sintassi e schema SQL verificati con successo!',
          });
        } catch (err) {
          items.push({
            index: items.length + 1,
            name,
            category,
            construct: 'CREATE ASSERTION',
            target: 'Multi-tabella',
            ok: false,
            message: `Errore SQL: ${err.message}`,
          });
          diagnostics.push({
            severity: 'error',
            line: stmtLine,
            title: `Errore compilazione SQL in Assertion "${name}"`,
            detail: err.message,
            fix: 'Controlla nomi di tabelle/colonne, alias e sintassi della SELECT dentro NOT EXISTS.',
          });
        }
        continue;
      }

      // Case B: ALTER TABLE <Tab> ADD [CONSTRAINT <name>] CHECK|UNIQUE|FOREIGN KEY|PRIMARY KEY
      const altMatch = clean.match(/\bALTER\s+TABLE\s+([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)\s+([\s\S]+)/i);
      if (altMatch) {
        const tabRaw = altMatch[1];
        const rest = altMatch[2];
        const tabInfo = tableMap.get(tabRaw.toUpperCase());
        const cNameMatch = rest.match(/\bCONSTRAINT\s+([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)/i);
        const cName = cNameMatch ? cNameMatch[1] : `vincolo_${items.length + 1}`;

        if (tableMap.size > 0 && !tabInfo) {
          items.push({ index: items.length + 1, name: cName, category, construct: 'ALTER TABLE', target: tabRaw, ok: false, message: `Tabella "${tabRaw}" inesistente nello schema.` });
          diagnostics.push({
            severity: 'error',
            line: stmtLine,
            title: `Tabella sconosciuta "${tabRaw}"`,
            detail: `Tabelle ufficiali: ${[...tableMap.values()].map((t) => t.name).join(', ')}.`,
            fix: 'Usa il nome esatto della tabella nello schema.',
          });
          continue;
        }

        // Subcase B1: CHECK (...)
        const chkMatch = rest.match(/\bCHECK\s*\(/i);
        if (chkMatch) {
          const body = extractBalancedParen(rest, rest.indexOf('(', chkMatch.index));
          if (!body) {
            items.push({ index: items.length + 1, name: cName, category, construct: 'CHECK', target: tabRaw, ok: false, message: 'Parentesi "(" non chiusa in CHECK (...).' });
            diagnostics.push({ severity: 'error', line: stmtLine, title: `CHECK "${cName}": parentesi non chiuse`, detail: 'Manca ")" nella CHECK.', fix: 'Chiudi tutte le parentesi tonde.' });
            continue;
          }
          try {
            const checkSql = `SELECT 1 FROM "${tabInfo ? tabInfo.name : tabRaw}" WHERE NOT (${adaptAssertionSqlForSqlite(body.inner)})`;
            const violRows = db.prepare(checkSql).all();
            items.push({
              index: items.length + 1,
              name: cName,
              category,
              construct: 'CHECK',
              target: tabInfo ? tabInfo.name : tabRaw,
              ok: true,
              rowsFound: hasSeedRows ? violRows.length : null,
              message: hasSeedRows
                ? `CHECK compilato OK! (${violRows.length} righe violerebbero il vincolo sul dataset test)`
                : 'CHECK sintatticamente e semanticamente valido!',
            });
          } catch (err) {
            items.push({ index: items.length + 1, name: cName, category, construct: 'CHECK', target: tabRaw, ok: false, message: `Errore SQL: ${err.message}` });
            diagnostics.push({
              severity: 'error',
              line: stmtLine,
              title: `Errore nel CHECK "${cName}" su ${tabRaw}`,
              detail: err.message,
              fix: `Colonne valide di ${tabRaw}: ${tabInfo ? tabInfo.colNames.join(', ') : '(vedi schema)'}.`,
            });
          }
          continue;
        }

        // Subcase B2: FOREIGN KEY (...) REFERENCES Parent(...)
        const fkMatch = rest.match(/\bFOREIGN\s+KEY\s*\(([^)]+)\)\s*REFERENCES\s+([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)\s*\(([^)]+)\)/i);
        if (fkMatch) {
          const fkCols = fkMatch[1].split(',').map((s) => s.trim()).filter(Boolean);
          const refTabRaw = fkMatch[2];
          const refCols = fkMatch[3].split(',').map((s) => s.trim()).filter(Boolean);
          const refInfo = tableMap.get(refTabRaw.toUpperCase());
          const errs = [];
          if (fkCols.length !== refCols.length) errs.push(`Numero colonne FK (${fkCols.length}) ≠ REFERENCES (${refCols.length})`);
          if (tabInfo) {
            for (const c of fkCols) if (!tabInfo.cols.has(c.toUpperCase())) errs.push(`Colonna "${c}" inesistente in ${tabInfo.name}`);
          }
          if (tableMap.size > 0 && !refInfo) {
            errs.push(`Tabella referenziata "${refTabRaw}" inesistente`);
          } else if (refInfo) {
            for (const c of refCols) if (!refInfo.cols.has(c.toUpperCase())) errs.push(`Colonna "${c}" inesistente in ${refInfo.name}`);
          }
          const ok = errs.length === 0;
          items.push({
            index: items.length + 1,
            name: cName,
            category,
            construct: 'FOREIGN KEY',
            target: `${tabRaw}(${fkCols.join(',')}) → ${refTabRaw}(${refCols.join(',')})`,
            ok,
            message: ok ? 'FK verificata su entrambe le tabelle!' : errs.join('; '),
          });
          if (!ok) {
            diagnostics.push({ severity: 'error', line: stmtLine, title: `Errore FOREIGN KEY "${cName}"`, detail: errs.join('; '), fix: 'Controlla nomi di tabelle e colonne FK/PK nello schema.' });
          }
          continue;
        }

        // Subcase B3: UNIQUE (...) / PRIMARY KEY (...)
        const uqMatch = rest.match(/\b(UNIQUE|PRIMARY\s+KEY)\s*\(([^)]+)\)/i);
        if (uqMatch) {
          const kind = uqMatch[1].toUpperCase();
          const cols = uqMatch[2].split(',').map((s) => s.trim()).filter(Boolean);
          const bad = tabInfo ? cols.filter((c) => !tabInfo.cols.has(c.toUpperCase())) : [];
          const ok = bad.length === 0;
          items.push({
            index: items.length + 1,
            name: cName,
            category,
            construct: kind,
            target: `${tabRaw}(${cols.join(', ')})`,
            ok,
            message: ok ? `${kind} valido su ${tabRaw}!` : `Colonne inesistenti in ${tabRaw}: ${bad.join(', ')}`,
          });
          if (!ok) {
            diagnostics.push({ severity: 'error', line: stmtLine, title: `Errore ${kind} su ${tabRaw}`, detail: `Colonne non trovate: ${bad.join(', ')}.`, fix: `Usa le colonne di ${tabRaw}: ${tabInfo?.colNames.join(', ')}.` });
          }
          continue;
        }

        // Subcase B4: MODIFY col NOT NULL
        const modMatch = rest.match(/\bMODIFY\s+([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)\b/i);
        if (modMatch) {
          const col = modMatch[1];
          const ok = !tabInfo || tabInfo.cols.has(col.toUpperCase());
          items.push({
            index: items.length + 1,
            name: cName,
            category,
            construct: 'MODIFY / NOT NULL',
            target: `${tabRaw}.${col}`,
            ok,
            message: ok ? 'Colonna verificata!' : `Colonna "${col}" inesistente in ${tabRaw}.`,
          });
          if (!ok) {
            diagnostics.push({
              severity: 'error',
              line: stmtLine,
              title: `Colonna sconosciuta "${col}" in MODIFY su ${tabRaw}`,
              detail: `Colonne valide di ${tabRaw}: ${tabInfo?.colNames.join(', ')}.`,
              fix: 'Correggi il nome della colonna usando lo schema della traccia.',
            });
          }
          continue;
        }

        // Unrecognized ALTER TABLE clause
        items.push({ index: items.length + 1, name: cName, category, construct: 'ALTER TABLE', target: tabRaw, ok: false, message: 'Clausola ALTER TABLE non riconosciuta o incompleta.' });
        diagnostics.push({
          severity: 'error',
          line: stmtLine,
          title: `Clausola ALTER TABLE non riconosciuta su "${tabRaw}"`,
          detail: 'Specifica ADD [CONSTRAINT nome] CHECK (...), FOREIGN KEY (...) REFERENCES (...), UNIQUE (...), PRIMARY KEY (...) oppure MODIFY col NOT NULL.',
          fix: `Esempio: ALTER TABLE ${tabRaw} ADD CONSTRAINT ck_... CHECK (...);`,
        });
        continue;
      }

      // Case B5: Active constraint implemented as CREATE [OR REPLACE] TRIGGER (Lez. 18-19)
      if (/\bCREATE\s+(?:OR\s+REPLACE\s+)?TRIGGER\b/i.test(clean)) {
        const plRes = compilePlsql({ code: chunk, exam, exercise });
        items.push({
          index: items.length + 1,
          name: plRes.objectName || `trigger_${items.length + 1}`,
          category: category === 'Non dichiarata' ? 'REGOLA ATTIVA (TRIGGER)' : category,
          construct: 'TRIGGER (Attivo)',
          target: plRes.targetTable || 'Trigger ECA',
          ok: plRes.ok,
          message: plRes.ok
            ? 'Trigger attivo PL/SQL compilato OK!'
            : plRes.diagnostics.map((d) => d.title).join('; '),
        });
        for (const d of plRes.diagnostics) {
          diagnostics.push({ ...d, line: stmtLine + Math.max(0, (d.line || 1) - 1) });
        }
        continue;
      }

      // Case C: Non-empty statement that failed to match CREATE ASSERTION or ALTER TABLE
      // Flag SQL typos like "ALTR TABLE", "CREAT ASSERTION", incomplete DDL, or semicolon-terminated SQL chunks
      const looksLikeSqlAttempt = /\b(?:ALTE?R|CREA?TE?|TABL?E|ASSERT?ION|CHECK|FOREIGN|UNIQUE|PRIMARY|MODIFY|SELECT|CONSTRAINT|NOT\s+EXISTS)\b/i.test(clean);
      const isSkipProse = !looksLikeSqlAttempt && /\b(?:DOMINIO|ENNUPLA|INTRARELAZIONALE|INTERRELAZIONALE|TRIGGER|ATTIVO|NOTA|TIPOLOGIA)\b/i.test(clean);
      if (looksLikeSqlAttempt || (!isSkipProse && clean.length >= 4)) {
        const snippet = clean.replace(/\s+/g, ' ').slice(0, 60);
        items.push({
          index: items.length + 1,
          name: `istruzione_${items.length + 1}`,
          category,
          construct: 'SINTASSI ERRATA',
          target: '?',
          ok: false,
          message: `Istruzione non riconosciuta: "${snippet}"`,
        });
        diagnostics.push({
          severity: 'error',
          line: stmtLine,
          title: `Riga ${stmtLine}: Istruzione SQL non riconosciuta o errore di battitura`,
          detail: `Non corrisponde né a ALTER TABLE ... né a CREATE ASSERTION ... CHECK (...): "${snippet}".`,
          fix: 'Controlla parole chiave SQL (ALTER TABLE, CREATE ASSERTION, CHECK, FOREIGN KEY, UNIQUE, MODIFY).',
        });
      }
    }
  } finally {
    try { db.close(); } catch { /* ignore */ }
  }

  // Check if student answered all numbered points in exercise.prompt
  const promptNumbers = [...String(exercise?.prompt || '').matchAll(/^\s*(\d+)\.\s+/gm)].map((m) => Number(m[1]));
  const expectedCount = promptNumbers.length;
  if (expectedCount > 0 && items.length > 0 && items.length < expectedCount) {
    diagnostics.push({
      severity: 'warning',
      line: 1,
      title: `Compilati ${items.length} vincoli SQL su ${expectedCount} punti numerati nella traccia`,
      detail: 'Verifica di aver codificato tutti i vincoli richiesti dalla traccia (ciascuno terminato da ";").',
      fix: `Assicurati di avere tutte le ${expectedCount} istruzioni SQL separate da ";".`,
    });
  }

  const allOk = items.length > 0 && items.every((i) => i.ok) && diagnostics.every((d) => d.severity !== 'error');
  return {
    ok: allOk,
    mode: 'VINCOLI',
    expectedCount,
    items,
    diagnostics,
  };
}

// =========================================================================
// 2. COMPILATORE STRUTTURALE ORACLE PL/SQL (Trigger, Procedure, Funzioni, Dinamico)
// =========================================================================

export function compilePlsql({ code, exam, exercise, isDynamic = false }) {
  const src = String(code || '');
  const clean = stripCommentsPreserveLines(src);
  const noStrings = clean.replace(/'(?:''|[^'])*'/g, "''");
  const lines = noStrings.split('\n');
  const schema = exam?.schema || [];
  const tableMap = new Map();
  for (const t of schema) {
    tableMap.set(t.name.toUpperCase(), {
      name: t.name,
      cols: new Set((t.columns || []).map((c) => c.name.toUpperCase())),
      colNames: (t.columns || []).map((c) => c.name),
    });
  }

  const diagnostics = [];

  // 1. Parse header
  let objectType = 'BLOCCO PL/SQL';
  let objectName = '(anonimo)';
  let targetTable = null;
  let timing = null;

  const trgHeaderRx = /\bCREATE\s+(?:OR\s+REPLACE\s+)?TRIGGER\s+([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)\s+(BEFORE|AFTER|INSTEAD\s+OF)\s+([\s\S]*?)\bON\s+([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)/gi;
  const trgMatches = [...noStrings.matchAll(trgHeaderRx)];
  const trgH = trgMatches[0] || null;
  const procH = noStrings.match(/\bCREATE\s+(?:OR\s+REPLACE\s+)?PROCEDURE\s+([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)/i);
  const funcH = noStrings.match(/\bCREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)/i);

  if (trgH) {
    objectType = 'TRIGGER';
    objectName = trgMatches.length > 1 ? trgMatches.map((m) => m[1]).join(', ') : trgH[1];
    timing = trgH[2].toUpperCase();
    targetTable = trgH[4];
    for (const tm of trgMatches) {
      const tName = tm[4];
      const hdrLine = noStrings.slice(0, tm.index).split('\n').length;
      if (tableMap.size > 0 && !tableMap.has(tName.toUpperCase())) {
        diagnostics.push({
          severity: 'error',
          line: hdrLine,
          title: `Tabella target del trigger "${tm[1]}" ("${tName}") inesistente nello schema!`,
          detail: `Le tabelle ufficiali sono: ${[...tableMap.values()].map((t) => t.name).join(', ')}.`,
          fix: `Sostituisci ON ${tName} con il nome esatto della tabella dello schema.`,
        });
      }
    }
  } else if (funcH) {
    objectType = 'FUNCTION';
    objectName = funcH[1];
  } else if (procH) {
    objectType = 'PROCEDURE';
    objectName = procH[1];
  }

  // 2. Check balanced parentheses & single quotes
  let pDepth = 0;
  let singleQuotes = 0;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === "'") singleQuotes++;
    if (singleQuotes % 2 === 0) {
      if (ch === '(') pDepth++;
      else if (ch === ')') pDepth--;
    }
  }
  if (singleQuotes % 2 !== 0) {
    diagnostics.push({
      severity: 'error',
      line: lines.length,
      title: 'Apice singolo (\') non chiuso nel codice PL/SQL!',
      detail: 'Numero dispari di apici singoli: una stringa (o una query dinamica) non è chiusa correttamente.',
      fix: "Ricorda che dentro una stringa PL/SQL un apice letterale si scrive doppio ('').",
    });
  }
  if (pDepth !== 0) {
    diagnostics.push({
      severity: 'error',
      line: lines.length,
      title: `Parentesi tonde sbilanciate (${pDepth > 0 ? `${pDepth} "(" non chiuse` : `${-pDepth} ")" di troppo`})`,
      detail: 'Il compilatore ha rilevato parentesi tonde non bilanciate.',
      fix: 'Verifica tutte le parentesi di condizioni IF, query SELECT e chiamate di funzione.',
    });
  }

  // 3. Check block balance: BEGIN/END, IF/END IF, LOOP/END LOOP
  const beginCount = (noStrings.match(/\bBEGIN\b/gi) || []).length;
  const endIfCount = (noStrings.match(/\bEND\s+IF\b/gi) || []).length;
  const endLoopCount = (noStrings.match(/\bEND\s+LOOP\b/gi) || []).length;
  const endCaseCount = (noStrings.match(/\bEND\s+CASE\b/gi) || []).length;
  const endBlockCount = (noStrings.match(/\bEND\b(?!\s+(?:IF|LOOP|CASE)\b)/gi) || []).length;
  // Count standalone IF (not ELSIF and not END IF)
  const ifCount = (noStrings.match(/(?<!END\s+)\bIF\b/gi) || []).length;
  // Count LOOP (not END LOOP)
  const loopCount = (noStrings.match(/(?<!END\s+)\bLOOP\b/gi) || []).length;

  if (beginCount === 0) {
    diagnostics.push({ severity: 'error', line: 1, title: 'Manca il blocco BEGIN ... END;', detail: 'Ogni trigger, procedura o funzione PL/SQL richiede BEGIN ... END;.', fix: 'Racchiudi le istruzioni eseguibili tra BEGIN e END;.' });
  } else if (beginCount !== endBlockCount) {
    diagnostics.push({
      severity: 'error',
      line: lines.length,
      title: `Blocchi BEGIN / END sbilanciati (${beginCount} BEGIN vs ${endBlockCount} END)`,
      detail: 'Ogni BEGIN deve avere un corrispondente END; di chiusura.',
      fix: 'Verifica che ogni blocco BEGIN termini con END; (e che gli IF usino END IF; e i cicli END LOOP;).',
    });
  }
  if (ifCount !== endIfCount) {
    diagnostics.push({
      severity: 'error',
      line: lines.length,
      title: `Blocchi IF / END IF sbilanciati (${ifCount} IF vs ${endIfCount} END IF)`,
      detail: 'In Oracle PL/SQL ogni IF ... THEN deve chiudersi esplicitamente con END IF;.',
      fix: 'Aggiungi END IF; mancante oppure verifica che ELSIF sia scritto attaccato (non ELSE IF).',
    });
  }
  if (loopCount !== endLoopCount) {
    diagnostics.push({
      severity: 'error',
      line: lines.length,
      title: `Cicli LOOP / END LOOP sbilanciati (${loopCount} LOOP vs ${endLoopCount} END LOOP)`,
      detail: 'Ogni LOOP / FOR ... LOOP / WHILE ... LOOP deve terminare con END LOOP;.',
      fix: 'Controlla la chiusura END LOOP; di tutti i cicli.',
    });
  }
  if (/\bELSE\s+IF\b/i.test(noStrings)) {
    diagnostics.push({
      severity: 'error',
      line: 1,
      title: 'Sintassi errata: "ELSE IF" invece di "ELSIF"!',
      detail: 'In Oracle PL/SQL la parola chiave corretta è ELSIF (senza "E" e tutta attaccata).',
      fix: 'Sostituisci ELSE IF con ELSIF.',
    });
  }

  // 4. Verify :NEW.<col> and :OLD.<col> columns against each trigger block's own target table!
  if (trgMatches.length > 0) {
    for (let ti = 0; ti < trgMatches.length; ti++) {
      const tm = trgMatches[ti];
      const tName = tm[4];
      if (!tableMap.has(tName.toUpperCase())) continue;
      const tInfo = tableMap.get(tName.toUpperCase());
      const startOff = tm.index;
      const endOff = ti + 1 < trgMatches.length ? trgMatches[ti + 1].index : noStrings.length;
      const startLineIdx = noStrings.slice(0, startOff).split('\n').length - 1;
      const blockLines = noStrings.slice(startOff, endOff).split('\n');
      const badCols = new Set();
      blockLines.forEach((ln, relIdx) => {
        const absLine = startLineIdx + relIdx + 1;
        for (const m of ln.matchAll(/:(NEW|OLD)\.([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)/gi)) {
          const col = m[2];
          if (!tInfo.cols.has(col.toUpperCase()) && !badCols.has(col.toUpperCase())) {
            badCols.add(col.toUpperCase());
            diagnostics.push({
              severity: 'error',
              line: absLine,
              title: `Riga ${absLine}: Colonna ":${m[1].toUpperCase()}.${col}" inesistente nella tabella ${tInfo.name}!`,
              detail: `Le colonne ufficiali di ${tInfo.name} sono: ${tInfo.colNames.join(', ')}.`,
              fix: `Correggi lo spelling di :${m[1].toUpperCase()}.${col} usando lo schema della traccia.`,
            });
          }
        }
      });
    }
  }

  // 5. Extract declared variables & cursors
  const variables = [];
  const cursors = [];
  const beginPos = noStrings.search(/\bBEGIN\b/i);
  const declPart = beginPos > 0 ? noStrings.slice(0, beginPos) : '';
  for (const m of declPart.matchAll(/^\s*(?:CURSOR\s+([A-Za-z_]\w*)\s+IS)/gim)) {
    cursors.push({ name: m[1], kind: 'Esplicito (CURSOR)' });
  }
  for (const m of declPart.matchAll(/^\s*([A-Za-z_]\w*)\s+(SYS_REFCURSOR|VARCHAR2\s*\([^)]+\)|VARCHAR\s*\([^)]+\)|INTEGER|INT|NUMBER(?:\s*\([^)]+\))?|DATE|BOOLEAN|CHAR\s*\([^)]+\)|[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?%(?:TYPE|ROWTYPE))/gim)) {
    const vName = m[1];
    const vType = m[2].trim();
    if (/^(?:CREATE|OR|REPLACE|TRIGGER|PROCEDURE|FUNCTION|RETURN|IS|AS|DECLARE|BEFORE|AFTER|FOR|EACH|ROW|BEGIN|END|IF|WHEN)$/i.test(vName)) continue;
    if (vType.toUpperCase() === 'SYS_REFCURSOR') {
      cursors.push({ name: vName, kind: 'Dinamico (SYS_REFCURSOR)' });
    } else {
      variables.push({ name: vName, type: vType });
    }
  }

  // 6. Dynamic SQL concatenation space check (catches 'SELECT ...' || 'WHERE ...' missing spaces!)
  if (isDynamic) {
    lines.forEach((ln, i) => {
      const rawLine = clean.split('\n')[i] || '';
      if (/'\s*\|\|\s*'(?:WHERE|AND|OR|FROM|JOIN|GROUP|ORDER|HAVING)\b/i.test(rawLine) && !/\s'\s*\|\|/i.test(rawLine)) {
        diagnostics.push({
          severity: 'warning',
          line: i + 1,
          title: `Riga ${i + 1}: Possibile spazio mancante nella concatenazione SQL dinamica!`,
          detail: 'Concatenare clausole SQL senza spazio attorno a WHERE/AND/FROM/JOIN genera errore sintattico a runtime (es. "TABELLAWHERE").',
          fix: "Aggiungi uno spazio prima della parola chiave dentro la stringa: ' AND ...' / ' WHERE ...'.",
        });
      }
    });
  }

  // 7. Tables accessed (supports Italian accented identifiers like Città, Priorità)
  const tablesAccessed = [];
  for (const [up, info] of tableMap.entries()) {
    const escaped = up.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?<![A-Za-zÀ-ÿ0-9_])${escaped}(?![A-Za-zÀ-ÿ0-9_])`, 'i').test(noStrings)) {
      tablesAccessed.push(info.name);
    }
  }

  // 8. Structural Logic Checklist
  const checklist = [];
  if (objectType === 'TRIGGER') {
    checklist.push({ label: `Timing ${timing || '?'} + FOR EACH ROW`, ok: Boolean(timing && /\bFOR\s+EACH\s+ROW\b/i.test(noStrings)) });
    checklist.push({ label: 'Blocco errore (RAISE_APPLICATION_ERROR) o propagazione DML', ok: /\b(?:RAISE_APPLICATION_ERROR|INSERT\s+INTO|UPDATE\s+|DELETE\s+FROM|:NEW\.)/i.test(noStrings) });
  } else {
    checklist.push({ label: 'Blocchi BEGIN/END, IF/END IF, LOOP/END LOOP bilanciati', ok: beginCount > 0 && beginCount === endBlockCount && ifCount === endIfCount && loopCount === endLoopCount });
    if (isDynamic) {
      checklist.push({ label: 'Esecuzione dinamica (OPEN ... FOR / EXECUTE IMMEDIATE)', ok: /\b(?:EXECUTE\s+IMMEDIATE|OPEN\s+\w+\s+FOR)\b/i.test(noStrings) });
      checklist.push({ label: 'Guard-clause input NULL / vuoto', ok: /\bIS\s+NULL\b/i.test(noStrings) });
    }
    if (cursors.length > 0) {
      const opens = [...noStrings.matchAll(/\bOPEN\s+([A-Za-z_]\w*)/gi)].map((m) => m[1].toUpperCase());
      const closes = new Set([...noStrings.matchAll(/\bCLOSE\s+([A-Za-z_]\w*)/gi)].map((m) => m[1].toUpperCase()));
      const allClosed = opens.length === 0 || opens.every((c) => closes.has(c));
      checklist.push({ label: 'Ciclo di vita cursori (OPEN → FETCH → %NOTFOUND → CLOSE)', ok: allClosed && (opens.length === 0 || /%NOTFOUND\b/i.test(noStrings)) });
    }
  }

  const hasErrors = diagnostics.some((d) => d.severity === 'error');
  return {
    ok: !hasErrors,
    mode: isDynamic ? 'SQL_DINAMICO' : objectType,
    objectType,
    objectName,
    targetTable,
    timing,
    variables,
    cursors,
    tablesAccessed,
    checklist,
    diagnostics,
  };
}
