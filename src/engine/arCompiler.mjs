// Compilatore + Motore di Esecuzione Reale per Algebra Relazionale (stile Prof. Mara Sangiovanni, UNINA)
// Supporta: σ_{cond}, π_{cols}, ρ_{Nuovo ← Vecchio} / ρ_{Tab(c1,c2)} / ρ_{Tab}, (G) ℱ_{AGG(c)},
//           ⋈, ⋈_{cond}, ⟕, ⟖, ⟗, ×, ∪, ∩, \, assegnamenti ←, commenti -- / /* */.
// Controlla sintassi, schemi, attributi inesistenti/ambigui, compatibilità su ∪/∩/\,
// produce traccia passo-passo (debugger) + tabella output finale + confronto automatico con soluzione ufficiale!

import { createMemoryDb } from './sqliteWasm.mjs';

// =========================================================================
// 1. BASE DATASET LOADER (da sqlSandboxSeed SQLite oppure sintetico da schema)
// =========================================================================

function loadTablesFromSeed(ddlSeed) {
  const db = createMemoryDb();
  try {
    db.exec(ddlSeed);
    const meta = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid")
      .all();
    const tables = new Map();
    for (const { name } of meta) {
      const info = db.prepare(`PRAGMA table_info("${name}")`).all();
      const columns = info.map((c) => c.name);
      const rawRows = db.prepare(`SELECT * FROM "${name}"`).all();
      const rows = rawRows.map((r) => columns.map((c) => (r[c] === undefined ? null : r[c])));
      tables.set(name.toUpperCase(), {
        name,
        columns: columns.map((c) => ({ name: c, source: name })),
        rows,
      });
    }
    return tables;
  } finally {
    db.close();
  }
}

function extractColumnLiteralHints(hintText = '') {
  const hints = new Map();
  const rx = /([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)\s*(?:=|!=|<>)\s*'([^']+)'/g;
  for (const m of String(hintText || '').matchAll(rx)) {
    const colKey = m[1].toUpperCase();
    const val = m[2];
    if (!hints.has(colKey)) hints.set(colKey, []);
    const arr = hints.get(colKey);
    if (!arr.includes(val)) arr.push(val);
  }
  return hints;
}

function synthesizeTablesFromSchema(schema = [], hintText = '') {
  const tables = new Map();
  const sampleStrings = ['Alpha', 'Beta', 'Gamma', 'Delta'];
  const literalHints = extractColumnLiteralHints(hintText);
  for (const t of schema) {
    const cols = (t.columns || []).map((c) => ({ name: c.name, source: t.name }));
    const rows = [];
    for (let i = 1; i <= 4; i++) {
      const row = (t.columns || []).map((c) => {
        if (c.nullable && i === 4) return null;
        const n = c.name.toLowerCase();
        const colHints = literalHints.get(c.name.toUpperCase());
        if (colHints && colHints.length > 0 && i <= 2) {
          return colHints[(i - 1) % colHints.length];
        }
        if (c.fk) {
          const refPrefix = c.fk.split('.')[0].slice(0, 2).toUpperCase();
          return `${refPrefix}${((i - 1) % 3) + 1}`;
        }
        if (c.pk) return `${t.name.slice(0, 2).toUpperCase()}${i}`;
        if (n.includes('anno')) return 2022 + i;
        if (n.includes('data')) return `2025-0${i}-10`;
        if (n.includes('voto') || n.includes('costo') || n.includes('prezzo') || n.includes('importo') || n.includes('stipendio') || n.includes('cfu') || n.includes('eta') || n.includes('quantit')) {
          return i * 10;
        }
        return `${c.name}_${sampleStrings[(i - 1) % sampleStrings.length]}`;
      });
      rows.push(row);
    }
    tables.set(t.name.toUpperCase(), { name: t.name, columns: cols, rows });
  }
  return tables;
}

export function loadArDataset({ ddlSeed, schema, hintText = '' }) {
  if (ddlSeed) {
    try {
      const map = loadTablesFromSeed(ddlSeed);
      if (map.size > 0) return { tables: map, synthetic: false };
    } catch {
      /* fallback */
    }
  }
  return { tables: synthesizeTablesFromSchema(schema, hintText), synthetic: true };
}

// =========================================================================
// 2. STATEMENT SPLITTER (supporta assegnamenti multi-riga con parentesi)
// =========================================================================

function stripCommentsPreserveLines(src) {
  let out = '';
  let inSingle = false;
  let inBlock = false;
  let inLine = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    const next = src[i + 1];
    if (inLine) {
      if (ch === '\n') {
        inLine = false;
        out += '\n';
      } else {
        out += ' ';
      }
      continue;
    }
    if (inBlock) {
      if (ch === '*' && next === '/') {
        inBlock = false;
        out += '  ';
        i++;
      } else {
        out += ch === '\n' ? '\n' : ' ';
      }
      continue;
    }
    if (!inSingle && ch === '-' && next === '-') {
      inLine = true;
      out += '  ';
      i++;
      continue;
    }
    if (!inSingle && ch === '/' && next === '/') {
      inLine = true;
      out += '  ';
      i++;
      continue;
    }
    if (!inSingle && ch === '#') {
      inLine = true;
      out += ' ';
      continue;
    }
    if (!inSingle && ch === '/' && next === '*') {
      inBlock = true;
      out += '  ';
      i++;
      continue;
    }
    if (ch === "'") {
      if (inSingle && next === "'") {
        out += "''";
        i++;
        continue;
      }
      inSingle = !inSingle;
      out += ch;
      continue;
    }
    out += ch;
  }
  return out;
}

function splitArStatements(rawCode) {
  const cleaned = stripCommentsPreserveLines(rawCode);
  const lines = cleaned.split('\n');
  const stmts = [];
  let curText = '';
  let startLine = 1;
  let parenDepth = 0;
  let braceDepth = 0;

  const countDelims = (s) => {
    let p = 0;
    let b = 0;
    let inStr = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === "'") {
        inStr = !inStr;
        continue;
      }
      if (inStr) continue;
      if (c === '(') p++;
      else if (c === ')') p--;
      else if (c === '{') b++;
      else if (c === '}') b--;
    }
    return { p, b };
  };

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const trimmed = lines[i].trim();
    if (!trimmed) {
      if (curText.trim() && parenDepth <= 0 && braceDepth <= 0) {
        stmts.push({ line: startLine, text: curText.trim() });
        curText = '';
        parenDepth = 0;
        braceDepth = 0;
      }
      continue;
    }

    // Check if this line starts a new statement at depth 0
    const isNewAssign = /^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*\s*(?:←|:=)/.test(trimmed);
    const prevEndsWithBinaryOp = /(?:⋈(?:_\{[^}]*\})?|⟕(?:_\{[^}]*\})?|⟖(?:_\{[^}]*\})?|⟗(?:_\{[^}]*\})?|×|∪|∩|\\)\s*$/.test(curText.trim());
    const startsUnaryAtTop =
      parenDepth <= 0 &&
      braceDepth <= 0 &&
      curText.trim().length > 0 &&
      !prevEndsWithBinaryOp &&
      (isNewAssign ||
        /^(?:σ|π|ρ|ℱ|\(\s*[A-Za-zÀ-ÿ0-9_,\s]*\)\s*ℱ)/.test(trimmed) ||
        !/^(?:⋈|⟕|⟖|⟗|×|∪|∩|\\|\)|\}|AND\b|OR\b)/i.test(trimmed));

    if (startsUnaryAtTop) {
      stmts.push({ line: startLine, text: curText.trim() });
      curText = '';
      parenDepth = 0;
      braceDepth = 0;
    }

    if (!curText.trim()) startLine = lineNo;
    curText += (curText ? '\n' : '') + trimmed;
    const d = countDelims(trimmed);
    parenDepth += d.p;
    braceDepth += d.b;
  }

  if (curText.trim()) {
    stmts.push({ line: startLine, text: curText.trim() });
  }

  // Also split on explicit ';' outside strings/braces if student put multiple assignments on 1 line
  const finalStmts = [];
  for (const s of stmts) {
    let cur = '';
    let inStr = false;
    let p = 0;
    let b = 0;
    for (let i = 0; i < s.text.length; i++) {
      const c = s.text[i];
      if (c === "'") inStr = !inStr;
      if (!inStr) {
        if (c === '(') p++;
        else if (c === ')') p--;
        else if (c === '{') b++;
        else if (c === '}') b--;
        if (c === ';' && p === 0 && b === 0) {
          if (cur.trim()) finalStmts.push({ line: s.line, text: cur.trim() });
          cur = '';
          continue;
        }
      }
      cur += c;
    }
    if (cur.trim()) finalStmts.push({ line: s.line, text: cur.trim() });
  }

  return finalStmts;
}

// =========================================================================
// 3. TOKENIZER & RECURSIVE-DESCENT PARSER FOR AR EXPRESSIONS
// =========================================================================

class ArCompileError extends Error {
  constructor(message, { line = 1, kind = 'syntax', fix = '' } = {}) {
    super(message);
    this.line = line;
    this.kind = kind;
    this.fix = fix;
  }
}

function tokenizeAr(expr, line) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    // Check braced subscript: _{...}
    if (ch === '_' && expr[i + 1] === '{') {
      let j = i + 2;
      let depth = 1;
      let inStr = false;
      while (j < expr.length && depth > 0) {
        if (expr[j] === "'") inStr = !inStr;
        else if (!inStr) {
          if (expr[j] === '{') depth++;
          else if (expr[j] === '}') depth--;
        }
        j++;
      }
      if (depth !== 0) {
        throw new ArCompileError('Parentesi graffa "{" non chiusa nel pedice "_{...}".', {
          line,
          kind: 'syntax',
          fix: 'Controlla di aver chiuso correttamente ogni pedice con "}".',
        });
      }
      tokens.push({ type: 'SUB', value: expr.slice(i + 2, j - 1).trim() });
      i = j;
      continue;
    }
    // Unbraced simple subscript _word (rare shorthand like π_A(R) or ⋈_θ)
    if (ch === '_' && /[A-Za-zÀ-ÿ0-9_]/.test(expr[i + 1] || '')) {
      let j = i + 1;
      while (j < expr.length && /[A-Za-zÀ-ÿ0-9_.]/.test(expr[j])) j++;
      tokens.push({ type: 'SUB', value: expr.slice(i + 1, j).trim() });
      i = j;
      continue;
    }
    // String literal (should only appear inside conditions, caught as unexpected token at expression level!)
    if (ch === "'" || ch === '"') {
      const q = ch;
      let j = i + 1;
      while (j < expr.length && expr[j] !== q) {
        if (expr[j] === q && expr[j + 1] === q) j += 2;
        else j++;
      }
      tokens.push({ type: 'STR', value: expr.slice(i + 1, j) });
      i = j + 1;
      continue;
    }
    // Operators & symbols
    if (ch === 'σ') { tokens.push({ type: 'SIGMA', value: ch }); i++; continue; }
    if (ch === 'π') { tokens.push({ type: 'PI', value: ch }); i++; continue; }
    if (ch === 'ρ') { tokens.push({ type: 'RHO', value: ch }); i++; continue; }
    if (ch === 'ℱ' || (ch === 'F' && expr[i + 1] === '_' && expr[i + 2] === '{')) { tokens.push({ type: 'AGG', value: 'ℱ' }); i++; continue; }
    if (ch === '⋈') { tokens.push({ type: 'JOIN', value: ch }); i++; continue; }
    if (ch === '⟕') { tokens.push({ type: 'LJOIN', value: ch }); i++; continue; }
    if (ch === '⟖') { tokens.push({ type: 'RJOIN', value: ch }); i++; continue; }
    if (ch === '⟗') { tokens.push({ type: 'FJOIN', value: ch }); i++; continue; }
    if (ch === '×') { tokens.push({ type: 'CROSS', value: ch }); i++; continue; }
    if (ch === '∪') { tokens.push({ type: 'UNION', value: ch }); i++; continue; }
    if (ch === '∩') { tokens.push({ type: 'INTER', value: ch }); i++; continue; }
    if (ch === '\\') { tokens.push({ type: 'DIFF', value: ch }); i++; continue; }
    if (ch === '(') { tokens.push({ type: 'LP', value: ch }); i++; continue; }
    if (ch === ')') { tokens.push({ type: 'RP', value: ch }); i++; continue; }
    if (ch === ',') { tokens.push({ type: 'COMMA', value: ch }); i++; continue; }
    if (ch === '←') { tokens.push({ type: 'ASSIGN', value: ch }); i++; continue; }
    if (ch === ':' && expr[i + 1] === '=') { tokens.push({ type: 'ASSIGN', value: ':=' }); i += 2; continue; }

    // Comparison operators accidentally placed at top level (like σ_{CDL}(STUDENTE) = 'Informatica')
    const two = expr.slice(i, i + 2);
    if (['>=', '<=', '<>', '!='].includes(two)) {
      tokens.push({ type: 'CMP', value: two });
      i += 2;
      continue;
    }
    if (['=', '<', '>', '≥', '≤', '≠'].includes(ch)) {
      tokens.push({ type: 'CMP', value: ch });
      i++;
      continue;
    }

    // Identifiers (including Italian accents like Priorità, Città, Quantità)
    if (/[A-Za-zÀ-ÿ_]/.test(ch)) {
      let j = i + 1;
      while (j < expr.length && /[A-Za-zÀ-ÿ0-9_.]/.test(expr[j])) j++;
      const word = expr.slice(i, j);
      const up = word.toUpperCase();
      if (up === 'JOIN') tokens.push({ type: 'JOIN', value: '⋈' });
      else if (up === 'UNION') tokens.push({ type: 'UNION', value: '∪' });
      else if (up === 'INTERSECT') tokens.push({ type: 'INTER', value: '∩' });
      else if (up === 'EXCEPT' || up === 'DIFF') tokens.push({ type: 'DIFF', value: '\\' });
      else tokens.push({ type: 'IDENT', value: word });
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < expr.length && /[0-9.]/.test(expr[j])) j++;
      tokens.push({ type: 'NUM', value: expr.slice(i, j) });
      i = j;
      continue;
    }
    throw new ArCompileError(`Simbolo inatteso "${ch}" nell'espressione di Algebra Relazionale.`, {
      line,
      kind: 'syntax',
      fix: 'Usa solo gli operatori della tastiera AR (σ, π, ρ, ⋈, ⟕, ℱ, ×, ∪, ∩, \\, ←).',
    });
  }
  return tokens;
}

function parseArExpression(tokens, line) {
  let pos = 0;
  const peek = (offset = 0) => tokens[pos + offset] || null;
  const consume = (expectedType, errMsg) => {
    const t = tokens[pos];
    if (!t || (expectedType && t.type !== expectedType)) {
      throw new ArCompileError(errMsg || `Atteso ${expectedType}, trovato ${t ? `"${t.value}"` : 'fine espressione'}.`, {
        line,
        kind: 'syntax',
        fix: 'Verifica parentesi tonde (...) e sintassi degli operatori AR.',
      });
    }
    pos++;
    return t;
  };

  // Precedence low -> high:
  // 1. Set Union / Diff: ∪, \
  // 2. Set Intersect: ∩
  // 3. Join / Outer Join / Cross: ⋈, ⟕, ⟖, ⟗, ×
  // 4. Unary prefix: σ, π, ρ, (G) ℱ
  // 5. Primary: IDENT | ( expr )

  function parseSetLow() {
    let left = parseInter();
    while (peek() && (peek().type === 'UNION' || peek().type === 'DIFF')) {
      const op = consume().type;
      const right = parseInter();
      left = { type: op, left, right, line };
    }
    return left;
  }

  function parseInter() {
    let left = parseJoin();
    while (peek() && peek().type === 'INTER') {
      consume('INTER');
      const right = parseJoin();
      left = { type: 'INTER', left, right, line };
    }
    return left;
  }

  function parseJoin() {
    let left = parseUnary();
    while (peek() && ['JOIN', 'LJOIN', 'RJOIN', 'FJOIN', 'CROSS'].includes(peek().type)) {
      const opTok = consume();
      let cond = null;
      if (opTok.type !== 'CROSS' && peek()?.type === 'SUB') {
        cond = consume('SUB').value;
      }
      const right = parseUnary();
      left = { type: opTok.type, cond, left, right, line };
    }
    return left;
  }

  function looksLikeAggPrefix() {
    if (peek()?.type !== 'LP') return false;
    // Scan forward for matching RP followed immediately by AGG (ℱ)
    let depth = 0;
    for (let k = pos; k < tokens.length; k++) {
      if (tokens[k].type === 'LP') depth++;
      else if (tokens[k].type === 'RP') {
        depth--;
        if (depth === 0) {
          return tokens[k + 1]?.type === 'AGG';
        }
      }
    }
    return false;
  }

  function parseUnary() {
    const t = peek();
    if (!t) {
      throw new ArCompileError('Espressione incompleta: manca una relazione o sotto-espressione.', {
        line,
        kind: 'syntax',
        fix: 'Controlla di aver completato tutti gli operandi dopo ogni operatore.',
      });
    }

    if (t.type === 'SIGMA') {
      consume('SIGMA');
      if (peek()?.type !== 'SUB') {
        throw new ArCompileError('Manca la condizione di selezione "_{...}" dopo σ.', {
          line,
          kind: 'syntax',
          fix: "Scrivi σ_{Attributo = 'Valore'}(Tabella).",
        });
      }
      const cond = consume('SUB').value;
      const child = parseGroupedOrPrimary('σ');
      return { type: 'SIGMA', cond, child, line };
    }

    if (t.type === 'PI') {
      consume('PI');
      if (peek()?.type !== 'SUB') {
        throw new ArCompileError('Manca la lista di attributi "_{A1, A2}" dopo π.', {
          line,
          kind: 'syntax',
          fix: 'Scrivi π_{Attr1, Attr2}(Tabella).',
        });
      }
      const attrs = consume('SUB').value;
      const child = parseGroupedOrPrimary('π');
      return { type: 'PI', attrs, child, line };
    }

    if (t.type === 'RHO') {
      consume('RHO');
      if (peek()?.type !== 'SUB') {
        throw new ArCompileError('Manca la specifica di ridenominazione "_{...}" dopo ρ.', {
          line,
          kind: 'syntax',
          fix: 'Usa ρ_{Nuovo ← Vecchio}(Tabella) oppure ρ_{NuovaRel(Col1, Col2)}(Expr).',
        });
      }
      const spec = consume('SUB').value;
      const child = parseGroupedOrPrimary('ρ');
      return { type: 'RHO', spec, child, line };
    }

    if (t.type === 'AGG' || looksLikeAggPrefix()) {
      const groupAttrs = [];
      if (t.type === 'LP') {
        consume('LP');
        while (peek() && peek().type !== 'RP') {
          const id = consume('IDENT', 'Nella lista di raggruppamento prima di ℱ inserisci solo nomi di attributi separati da virgola.');
          let item = id.value;
          // Support functional grouping like Anno(DataI) or YEAR(Data)
          if (peek()?.type === 'LP') {
            consume('LP');
            const arg = consume('IDENT', 'Atteso nome attributo dentro Anno(...).');
            consume('RP', 'Manca ")" dopo l\'argomento di Anno(...).');
            item = `${item}(${arg.value})`;
          }
          groupAttrs.push(item);
          if (peek()?.type === 'COMMA') consume('COMMA');
        }
        consume('RP', 'Manca ")" dopo gli attributi di raggruppamento prima di ℱ.');
      }
      consume('AGG');
      if (peek()?.type !== 'SUB') {
        throw new ArCompileError('Manca la funzione aggregata "_{COUNT(...)}" dopo ℱ.', {
          line,
          kind: 'syntax',
          fix: 'Scrivi (AttrGruppo) ℱ_{COUNT(Id)}(Tabella).',
        });
      }
      const aggSpec = consume('SUB').value;
      const child = parseGroupedOrPrimary('ℱ');
      return { type: 'AGG', groupAttrs, aggSpec, child, line };
    }

    return parsePrimary();
  }

  function parseGroupedOrPrimary(opSym) {
    if (peek()?.type === 'LP') {
      consume('LP');
      const inner = parseSetLow();
      consume('RP', `Manca la parentesi chiusa ")" dopo l'operatore ${opSym}.`);
      return inner;
    }
    return parseUnary();
  }

  function parsePrimary() {
    const t = peek();
    if (!t) {
      throw new ArCompileError('Fine espressione inattesa.', { line, kind: 'syntax' });
    }
    if (t.type === 'LP') {
      consume('LP');
      const inner = parseSetLow();
      consume('RP', 'Parentesi tonda "(" non chiusa.');
      return inner;
    }
    if (t.type === 'IDENT') {
      consume('IDENT');
      return { type: 'REL', name: t.value, line };
    }
    throw new ArCompileError(`Token inatteso "${t.value}" dove era attesa una relazione o una sotto-espressione.`, {
      line,
      kind: 'syntax',
      fix: 'Controlla la sintassi dell\'espressione AR.',
    });
  }

  const ast = parseSetLow();

  if (pos < tokens.length) {
    const rem = tokens.slice(pos).map((x) => x.value).join(' ');
    if (tokens[pos].type === 'CMP') {
      throw new ArCompileError(
        `Errore sintattico: il confronto "${rem}" è scritto FUORI dalla selezione σ_{...}(...)!`,
        {
          line,
          kind: 'syntax',
          fix: `Metti l'intera condizione booleana DENTRO il pedice di σ, ad esempio: σ_{Attributo ${rem}}(Tabella).`,
        },
      );
    }
    throw new ArCompileError(`Token extra non riconosciuti a fine espressione: "${rem}".`, {
      line,
      kind: 'syntax',
      fix: 'Controlla parentesi mancanti o operatori omessi tra due relazioni.',
    });
  }

  return ast;
}

// =========================================================================
// 4. BOOLEAN CONDITION PARSER & EVALUATOR (3-valued NULL logic!)
// =========================================================================

function tokenizeCond(cond, line) {
  const toks = [];
  let i = 0;
  while (i < cond.length) {
    const ch = cond[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '(') { toks.push({ type: 'LP', value: ch }); i++; continue; }
    if (ch === ')') { toks.push({ type: 'RP', value: ch }); i++; continue; }
    if (ch === ',') { toks.push({ type: 'COMMA', value: ch }); i++; continue; }
    if (ch === '∧') { toks.push({ type: 'AND', value: 'AND' }); i++; continue; }
    if (ch === '∨') { toks.push({ type: 'OR', value: 'OR' }); i++; continue; }
    if (ch === '¬') { toks.push({ type: 'NOT', value: 'NOT' }); i++; continue; }
    if (ch === "'" || ch === '"') {
      const q = ch;
      let j = i + 1;
      let val = '';
      while (j < cond.length) {
        if (cond[j] === q && cond[j + 1] === q) { val += q; j += 2; continue; }
        if (cond[j] === q) break;
        val += cond[j++];
      }
      if (j >= cond.length) {
        throw new ArCompileError('Stringa con apice non chiuso nella condizione.', { line, kind: 'syntax' });
      }
      toks.push({ type: 'STR', value: val });
      i = j + 1;
      continue;
    }
    const two = cond.slice(i, i + 2);
    if (['>=', '<=', '<>', '!='].includes(two)) {
      toks.push({ type: 'OP', value: two === '!=' ? '<>' : two });
      i += 2;
      continue;
    }
    if (ch === '≥') { toks.push({ type: 'OP', value: '>=' }); i++; continue; }
    if (ch === '≤') { toks.push({ type: 'OP', value: '<=' }); i++; continue; }
    if (ch === '≠') { toks.push({ type: 'OP', value: '<>' }); i++; continue; }
    if (['=', '<', '>'].includes(ch)) { toks.push({ type: 'OP', value: ch }); i++; continue; }
    if (['+', '-', '*', '/'].includes(ch)) {
      // Negative number literal if '-' followed by digit and preceded by start/LP/OP/COMMA
      if (ch === '-' && /[0-9]/.test(cond[i + 1] || '') && (toks.length === 0 || ['LP', 'OP', 'COMMA', 'AND', 'OR', 'NOT'].includes(toks[toks.length - 1].type))) {
        let j = i + 1;
        while (j < cond.length && /[0-9.]/.test(cond[j])) j++;
        toks.push({ type: 'NUM', value: Number(cond.slice(i, j)) });
        i = j;
        continue;
      }
      toks.push({ type: 'ARITH', value: ch });
      i++;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < cond.length && /[0-9.]/.test(cond[j])) j++;
      toks.push({ type: 'NUM', value: Number(cond.slice(i, j)) });
      i = j;
      continue;
    }
    if (/[A-Za-zÀ-ÿ_]/.test(ch)) {
      let j = i + 1;
      while (j < cond.length && /[A-Za-zÀ-ÿ0-9_.]/.test(cond[j])) j++;
      const word = cond.slice(i, j);
      const up = word.toUpperCase();
      if (up === 'AND') toks.push({ type: 'AND', value: 'AND' });
      else if (up === 'OR') toks.push({ type: 'OR', value: 'OR' });
      else if (up === 'NOT') toks.push({ type: 'NOT', value: 'NOT' });
      else if (up === 'IS') toks.push({ type: 'IS', value: 'IS' });
      else if (up === 'NULL') toks.push({ type: 'NULL', value: null });
      else if (up === 'TRUE') toks.push({ type: 'BOOL', value: true });
      else if (up === 'FALSE') toks.push({ type: 'BOOL', value: false });
      else if (up === 'IN') toks.push({ type: 'IN', value: 'IN' });
      else if (up === 'LIKE') toks.push({ type: 'LIKE', value: 'LIKE' });
      else if (up === 'FROM') toks.push({ type: 'FROM', value: 'FROM' });
      else toks.push({ type: 'IDENT', value: word });
      i = j;
      continue;
    }
    throw new ArCompileError(`Carattere inatteso "${ch}" nella condizione "${cond}".`, { line, kind: 'syntax' });
  }
  return toks;
}

function parseCondition(condStr, line) {
  const toks = tokenizeCond(condStr, line);
  if (toks.length === 0) {
    throw new ArCompileError('Condizione vuota dentro _{...}.', { line, kind: 'syntax' });
  }
  let pos = 0;
  const peek = (o = 0) => toks[pos + o] || null;
  const consume = (t) => {
    const cur = toks[pos];
    if (!cur || (t && cur.type !== t)) {
      throw new ArCompileError(`Sintassi condizione non valida vicino a "${cur ? cur.value : 'fine'}" in "${condStr}".`, {
        line,
        kind: 'syntax',
      });
    }
    pos++;
    return cur;
  };

  function parseOr() {
    let left = parseAnd();
    while (peek()?.type === 'OR') {
      consume('OR');
      left = { type: 'OR', left, right: parseAnd() };
    }
    return left;
  }

  function parseAnd() {
    let left = parseNot();
    while (peek()?.type === 'AND') {
      consume('AND');
      left = { type: 'AND', left, right: parseNot() };
    }
    return left;
  }

  function parseNot() {
    if (peek()?.type === 'NOT') {
      consume('NOT');
      return { type: 'NOT', inner: parseNot() };
    }
    return parseAtom();
  }

  function parseVal() {
    return parseAddSub();
  }

  function parseAddSub() {
    let left = parseMulDiv();
    while (peek()?.type === 'ARITH' && (peek().value === '+' || peek().value === '-')) {
      const op = consume('ARITH').value;
      left = { type: 'ARITH', op, left, right: parseMulDiv() };
    }
    return left;
  }

  function parseMulDiv() {
    let left = parseValAtom();
    while (peek()?.type === 'ARITH' && (peek().value === '*' || peek().value === '/')) {
      const op = consume('ARITH').value;
      left = { type: 'ARITH', op, left, right: parseValAtom() };
    }
    return left;
  }

  function parseValAtom() {
    const t = peek();
    if (!t) throw new ArCompileError(`Valore atteso nella condizione "${condStr}".`, { line, kind: 'syntax' });
    if (t.type === 'STR') { consume(); return { type: 'LIT', value: t.value }; }
    if (t.type === 'NUM') { consume(); return { type: 'LIT', value: t.value }; }
    if (t.type === 'BOOL') { consume(); return { type: 'LIT', value: t.value }; }
    if (t.type === 'NULL') { consume(); return { type: 'LIT', value: null }; }
    if (t.type === 'LP') {
      consume('LP');
      const v = parseVal();
      consume('RP');
      return v;
    }
    if (t.type === 'IDENT') {
      const id = consume('IDENT').value;
      // Handle YEAR(col) or EXTRACT(YEAR FROM col)
      if (peek()?.type === 'LP') {
        consume('LP');
        const fnUp = id.toUpperCase();
        if (fnUp === 'EXTRACT') {
          const part = consume('IDENT').value.toUpperCase();
          consume('FROM');
          const arg = parseVal();
          consume('RP');
          return { type: 'FN', fn: part, arg };
        }
        const arg = parseVal();
        consume('RP');
        return { type: 'FN', fn: fnUp, arg };
      }
      return { type: 'COL', name: id };
    }
    throw new ArCompileError(`Token inatteso "${t.value}" nella condizione "${condStr}".`, { line, kind: 'syntax' });
  }

  function parseAtom() {
    if (peek()?.type === 'LP') {
      // Could be parenthesized boolean condition OR parenthesized arithmetic value
      const save = pos;
      try {
        consume('LP');
        const inner = parseOr();
        consume('RP');
        if (!peek() || ['AND', 'OR', 'RP'].includes(peek().type)) return inner;
      } catch {
        /* try value comparison */
      }
      pos = save;
    }
    const lhs = parseVal();
    const nxt = peek();
    if (!nxt) {
      if (lhs.type === 'COL') {
        throw new ArCompileError(
          `Condizione incompleta "${condStr}": "${lhs.name}" da solo non è un confronto booleano.`,
          {
            line,
            kind: 'semantic',
            fix: `Scrivi un predicato completo dentro il pedice, es. σ_{${lhs.name} = 'Valore'}(...).`,
          },
        );
      }
      throw new ArCompileError(`Manca l'operatore di confronto nella condizione "${condStr}".`, { line, kind: 'syntax' });
    }
    if (nxt.type === 'IS') {
      consume('IS');
      let negated = false;
      if (peek()?.type === 'NOT') { consume('NOT'); negated = true; }
      consume('NULL');
      return { type: 'IS_NULL', expr: lhs, negated };
    }
    if (nxt.type === 'NOT' && peek(1)?.type === 'IN') {
      consume('NOT');
      consume('IN');
      consume('LP');
      const items = [];
      while (peek() && peek().type !== 'RP') {
        items.push(parseVal());
        if (peek()?.type === 'COMMA') consume('COMMA');
      }
      consume('RP');
      return { type: 'IN', expr: lhs, items, negated: true };
    }
    if (nxt.type === 'IN') {
      consume('IN');
      consume('LP');
      const items = [];
      while (peek() && peek().type !== 'RP') {
        items.push(parseVal());
        if (peek()?.type === 'COMMA') consume('COMMA');
      }
      consume('RP');
      return { type: 'IN', expr: lhs, items, negated: false };
    }
    if (nxt.type === 'LIKE') {
      consume('LIKE');
      const rhs = parseVal();
      return { type: 'LIKE', left: lhs, right: rhs };
    }
    if (nxt.type === 'OP') {
      const op = consume('OP').value;
      const rhs = parseVal();
      return { type: 'CMP', op, left: lhs, right: rhs };
    }
    throw new ArCompileError(`Operatore di confronto atteso dopo "${lhs.name || ''}" in "${condStr}".`, {
      line,
      kind: 'syntax',
      fix: 'Usa =, <>, <, >, <=, >=, IS NULL, IS NOT NULL.',
    });
  }

  const ast = parseOr();
  if (pos < toks.length) {
    throw new ArCompileError(`Condizione malformata vicino a "${toks[pos].value}" in "${condStr}".`, {
      line,
      kind: 'syntax',
    });
  }
  return ast;
}

// =========================================================================
// 5. SCHEMA COLUMN RESOLVER & EVALUATOR
// =========================================================================

function resolveColIndex(columns, ref, line, warnings = []) {
  const parts = ref.includes('(') ? [ref] : ref.split('.');
  if (parts.length === 2) {
    const [srcRef, colRef] = parts;
    const srcUp = srcRef.toUpperCase();
    const colUp = colRef.toUpperCase();
    const matches = [];
    columns.forEach((c, idx) => {
      if (
        c.name.toUpperCase() === colUp &&
        ((c.source || '').toUpperCase() === srcUp || (c.origSource || '').toUpperCase() === srcUp)
      ) {
        matches.push(idx);
      }
    });
    if (matches.length >= 1) return matches[0];
    // Fallback: match by column name if source alias was changed via intermediate variable
    const byName = [];
    columns.forEach((c, idx) => {
      if (c.name.toUpperCase() === colUp) byName.push(idx);
    });
    if (byName.length === 1) return byName[0];
    throw new ArCompileError(
      `Attributo "${ref}" non trovato nello schema (${columns.map((c) => c.source ? `${c.source}.${c.name}` : c.name).join(', ')}).`,
      {
        line,
        kind: 'semantic',
        fix: `Controlla lo spelling esatto oppure verifica che "${colRef}" non sia stato rimosso da una proiezione π precedente.`,
      },
    );
  }

  const colUp = ref.toUpperCase();
  const matches = [];
  columns.forEach((c, idx) => {
    if (c.name.toUpperCase() === colUp) matches.push(idx);
  });
  if (matches.length === 0) {
    throw new ArCompileError(
      `Attributo "${ref}" non esiste nella relazione corrente (attributi disponibili: ${columns.map((c) => c.name).join(', ')}).`,
      {
        line,
        kind: 'semantic',
        fix: `Controlla il nome esatto dell'attributo oppure applica σ prima di π / rinomina con ρ.`,
      },
    );
  }
  if (matches.length > 1) {
    const srcs = matches.map((i) => columns[i].source || '?').join(', ');
    warnings.push({
      severity: 'warning',
      ruleId: 'AR_AMBIGUOUS_COL',
      title: `Riga ${line}: Attributo "${ref}" ambiguo (presente in ${srcs})`,
      detail: `Dopo il join esistono più colonne chiamate "${ref}". Qualificalo (es. ${columns[matches[0]].source}.${ref}) o rinominalo prima con ρ.`,
      fix: `Usa ρ_{NuovoNome ← ${ref}}(...) prima del join oppure specifica Tabella.${ref}.`,
    });
  }
  return matches[0];
}

function validateCondColumns(condAst, columns, line, warnings) {
  if (!condAst) return;
  if (condAst.type === 'COL') {
    resolveColIndex(columns, condAst.name, line, warnings);
    return;
  }
  if (condAst.left) validateCondColumns(condAst.left, columns, line, warnings);
  if (condAst.right) validateCondColumns(condAst.right, columns, line, warnings);
  if (condAst.inner) validateCondColumns(condAst.inner, columns, line, warnings);
  if (condAst.expr) validateCondColumns(condAst.expr, columns, line, warnings);
  if (condAst.arg) validateCondColumns(condAst.arg, columns, line, warnings);
  if (condAst.items) condAst.items.forEach((x) => validateCondColumns(x, columns, line, warnings));
}

function evalVal(node, row, columns, line) {
  if (node.type === 'LIT') return node.value;
  if (node.type === 'COL') {
    const idx = resolveColIndex(columns, node.name, line);
    return row[idx];
  }
  if (node.type === 'FN') {
    const v = evalVal(node.arg, row, columns, line);
    if (v === null || v === undefined) return null;
    if (node.fn === 'YEAR' || node.fn === 'ANNO') {
      const m = String(v).match(/^(\d{4})/);
      return m ? Number(m[1]) : null;
    }
    if (node.fn === 'MONTH' || node.fn === 'MESE') {
      const m = String(v).match(/^\d{4}-(\d{2})/);
      return m ? Number(m[1]) : null;
    }
    if (node.fn === 'DAY' || node.fn === 'GIORNO') {
      const m = String(v).match(/^\d{4}-\d{2}-(\d{2})/);
      return m ? Number(m[1]) : null;
    }
    if (node.fn === 'UPPER') return String(v).toUpperCase();
    if (node.fn === 'LOWER') return String(v).toLowerCase();
    if (node.fn === 'LENGTH') return String(v).length;
    return v;
  }
  if (node.type === 'ARITH') {
    const a = evalVal(node.left, row, columns, line);
    const b = evalVal(node.right, row, columns, line);
    if (a === null || b === null) return null;
    const na = Number(a), nb = Number(b);
    if (node.op === '+') return na + nb;
    if (node.op === '-') return na - nb;
    if (node.op === '*') return na * nb;
    if (node.op === '/') return nb === 0 ? null : na / nb;
  }
  return null;
}

function compareScalars(a, b, op) {
  if (a === null || a === undefined || b === null || b === undefined) return null; // 3VL UNKNOWN
  const numA = typeof a === 'number' || (typeof a === 'string' && /^-?\d+(\.\d+)?$/.test(a.trim()));
  const numB = typeof b === 'number' || (typeof b === 'string' && /^-?\d+(\.\d+)?$/.test(b.trim()));
  const va = numA && numB ? Number(a) : String(a).trim();
  const vb = numA && numB ? Number(b) : String(b).trim();
  switch (op) {
    case '=': return va === vb;
    case '<>': return va !== vb;
    case '<': return va < vb;
    case '>': return va > vb;
    case '<=': return va <= vb;
    case '>=': return va >= vb;
    default: return false;
  }
}

// Returns true | false | null (3VL)
function evalCond3VL(node, row, columns, line) {
  if (node.type === 'OR') {
    const l = evalCond3VL(node.left, row, columns, line);
    const r = evalCond3VL(node.right, row, columns, line);
    if (l === true || r === true) return true;
    if (l === false && r === false) return false;
    return null;
  }
  if (node.type === 'AND') {
    const l = evalCond3VL(node.left, row, columns, line);
    const r = evalCond3VL(node.right, row, columns, line);
    if (l === false || r === false) return false;
    if (l === true && r === true) return true;
    return null;
  }
  if (node.type === 'NOT') {
    const v = evalCond3VL(node.inner, row, columns, line);
    return v === null ? null : !v;
  }
  if (node.type === 'IS_NULL') {
    const v = evalVal(node.expr, row, columns, line);
    const isNull = v === null || v === undefined;
    return node.negated ? !isNull : isNull;
  }
  if (node.type === 'IN') {
    const v = evalVal(node.expr, row, columns, line);
    const vals = node.items.map((it) => evalVal(it, row, columns, line));
    if (v === null) return null;
    const hit = vals.some((x) => compareScalars(v, x, '=') === true);
    return node.negated ? !hit : hit;
  }
  if (node.type === 'LIKE') {
    const a = evalVal(node.left, row, columns, line);
    const b = evalVal(node.right, row, columns, line);
    if (a === null || b === null) return null;
    const escaped = String(b).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.');
    return new RegExp(`^${escaped}$`, 'i').test(String(a));
  }
  if (node.type === 'CMP') {
    const l = evalVal(node.left, row, columns, line);
    const r = evalVal(node.right, row, columns, line);
    return compareScalars(l, r, node.op);
  }
  return false;
}

function rowKey(row) {
  return row
    .map((v) => {
      if (v === null || v === undefined) return '\u0000NULL';
      if (typeof v === 'number') return Number.isInteger(v) ? `N:${v}` : `N:${v.toFixed(4)}`;
      return `S:${String(v)}`;
    })
    .join('\u0001');
}

function dedupRows(rows) {
  const seen = new Set();
  const out = [];
  for (const r of rows) {
    const k = rowKey(r);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(r);
    }
  }
  return out;
}

function splitTopLevelCommas(str) {
  const parts = [];
  let cur = '';
  let depth = 0;
  for (const ch of str) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function resolveAttrOrExpr(columns, ref, line, warnings) {
  const fnMatch = ref.match(/^(ANNO|YEAR)\s*\(\s*([^)]+)\s*\)$/i);
  if (fnMatch) {
    const idx = resolveColIndex(columns, fnMatch[2].trim(), line, warnings);
    return {
      col: { name: ref, source: '' },
      evalRow: (r) => {
        const v = r[idx];
        if (v === null || v === undefined) return null;
        const m = String(v).match(/^(\d{4})/);
        return m ? Number(m[1]) : null;
      },
    };
  }
  const idx = resolveColIndex(columns, ref, line, warnings);
  return {
    col: columns[idx],
    evalRow: (r) => r[idx],
  };
}

function parseAggSpecs(aggSpec, line) {
  // e.g. COUNT(IdDrone), SUM(Costo), AVG(Voto), MIN(Data), MAX(Cnt)
  const parts = [];
  let cur = '';
  let depth = 0;
  for (const ch of aggSpec) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());

  return parts.map((p) => {
    const m = p.match(/^(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*(?:(DISTINCT)\s+)?([^)]+)\s*\)$/i);
    if (!m) {
      throw new ArCompileError(`Funzione aggregata non valida "${p}" in ℱ_{${aggSpec}}.`, {
        line,
        kind: 'syntax',
        fix: 'Usa COUNT(Attr), SUM(Attr), AVG(Attr), MIN(Attr) o MAX(Attr).',
      });
    }
    return {
      fn: m[1].toUpperCase(),
      distinct: Boolean(m[2]),
      arg: m[3].trim(),
      label: `${m[1].toUpperCase()}(${m[3].trim()})`,
    };
  });
}

function evaluateAst(node, env, warnings) {
  const line = node.line || 1;

  if (node.type === 'REL') {
    const found = env.get(node.name.toUpperCase());
    if (!found) {
      const available = [...env.values()].map((r) => r.name).join(', ');
      throw new ArCompileError(`Relazione o variabile "${node.name}" non definita!`, {
        line,
        kind: 'semantic',
        fix: `Relazioni/variabili disponibili qui: ${available}. Verifica lo spelling esatto o definisci "${node.name} ← ..." prima di usarla.`,
      });
    }
    // Tag column sources with this relation's name if not yet tagged
    return {
      name: found.name,
      columns: found.columns.map((c) => ({
        name: c.name,
        source: c.source || found.name,
        origSource: c.origSource || c.source || found.name,
      })),
      rows: found.rows,
    };
  }

  if (node.type === 'SIGMA') {
    const rel = evaluateAst(node.child, env, warnings);
    const condAst = parseCondition(node.cond, line);
    validateCondColumns(condAst, rel.columns, line, warnings);
    const rows = rel.rows.filter((r) => evalCond3VL(condAst, r, rel.columns, line) === true);
    return { name: rel.name, columns: rel.columns, rows: dedupRows(rows) };
  }

  if (node.type === 'PI') {
    const rel = evaluateAst(node.child, env, warnings);
    const attrList = splitTopLevelCommas(node.attrs);
    if (attrList.length === 0) {
      throw new ArCompileError('Lista attributi vuota nella proiezione π.', { line, kind: 'syntax' });
    }
    const specs = attrList.map((a) => resolveAttrOrExpr(rel.columns, a, line, warnings));
    const columns = specs.map((s) => s.col);
    const rows = dedupRows(rel.rows.map((r) => specs.map((s) => s.evalRow(r))));
    return { name: rel.name, columns, rows };
  }

  if (node.type === 'RHO') {
    const rel = evaluateAst(node.child, env, warnings);
    const spec = node.spec.trim();

    // Case 1: Relation + full positional column list: NuovaRel(Col1, Col2, ...)
    const relColsMatch = spec.match(/^([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)\s*\((.+)\)$/);
    if (relColsMatch) {
      const newRelName = relColsMatch[1].trim();
      const inner = relColsMatch[2].trim();
      // Subcase 1a: contains ← mapping inside parens
      if (inner.includes('←') || inner.includes('<-')) {
        return applyRenameMappings(rel, inner, newRelName, line, warnings);
      }
      const newCols = inner.split(',').map((s) => s.trim()).filter(Boolean);
      if (newCols.length !== rel.columns.length) {
        throw new ArCompileError(
          `Ridenominazione ρ_{${spec}}: hai indicato ${newCols.length} colonne, ma la relazione interna ne ha ${rel.columns.length} (${rel.columns.map((c) => c.name).join(', ')}).`,
          {
            line,
            kind: 'semantic',
            fix: `Indica esattamente ${rel.columns.length} nomi di colonne dentro ρ_{${newRelName}(...)}.`,
          },
        );
      }
      return {
        name: newRelName,
        columns: newCols.map((c) => ({ name: c, source: newRelName })),
        rows: rel.rows,
      };
    }

    // Case 2: Attribute rename pairs: Nuovo ← Vecchio, Nuovo2 ← Vecchio2
    if (spec.includes('←') || spec.includes('<-')) {
      return applyRenameMappings(rel, spec, rel.name, line, warnings);
    }

    // Case 3: Bare relation alias: ρ_{R2}(R)
    if (/^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*$/.test(spec)) {
      return {
        name: spec,
        columns: rel.columns.map((c) => ({ name: c.name, source: spec })),
        rows: rel.rows,
      };
    }

    throw new ArCompileError(`Sintassi ridenominazione ρ_{${spec}} non riconosciuta.`, {
      line,
      kind: 'syntax',
      fix: 'Usa ρ_{Nuovo ← Vecchio}(R) oppure ρ_{NuovaRel(A1, A2)}(R).',
    });
  }

  if (node.type === 'AGG') {
    const rel = evaluateAst(node.child, env, warnings);
    const groupSpecs = node.groupAttrs.map((g) => resolveAttrOrExpr(rel.columns, g, line, warnings));
    const aggs = parseAggSpecs(node.aggSpec, line);
    const aggIdxs = aggs.map((a) =>
      a.arg === '*' ? -1 : resolveColIndex(rel.columns, a.arg, line, warnings),
    );

    const groups = new Map();
    for (const row of rel.rows) {
      const gVals = groupSpecs.map((gs) => gs.evalRow(row));
      const gKey = rowKey(gVals);
      if (!groups.has(gKey)) groups.set(gKey, { gVals, rows: [] });
      groups.get(gKey).rows.push(row);
    }

    // Whole-relation aggregation on empty table still produces 1 row for COUNT=0
    if (groups.size === 0 && groupSpecs.length === 0) {
      groups.set('__ALL__', { gVals: [], rows: [] });
    }

    const outRows = [];
    for (const { gVals, rows } of groups.values()) {
      const computed = aggs.map((a, idx) => {
        const colIdx = aggIdxs[idx];
        if (a.fn === 'COUNT') {
          if (colIdx === -1) return rows.length;
          // Sangiovanni rule: NULL counts 0!
          const nonNull = rows.map((r) => r[colIdx]).filter((v) => v !== null && v !== undefined);
          if (a.distinct) return new Set(nonNull.map((v) => String(v))).size;
          return nonNull.length;
        }
        const vals = rows
          .map((r) => r[colIdx])
          .filter((v) => v !== null && v !== undefined);
        if (vals.length === 0) return null;
        if (a.fn === 'SUM') return vals.reduce((s, v) => s + Number(v), 0);
        if (a.fn === 'AVG') return Number((vals.reduce((s, v) => s + Number(v), 0) / vals.length).toFixed(2));
        if (a.fn === 'MIN') {
          return vals.reduce((m, v) => (compareScalars(v, m, '<') ? v : m), vals[0]);
        }
        if (a.fn === 'MAX') {
          return vals.reduce((m, v) => (compareScalars(v, m, '>') ? v : m), vals[0]);
        }
        return null;
      });
      outRows.push([...gVals, ...computed]);
    }

    const columns = [
      ...groupSpecs.map((gs) => gs.col),
      ...aggs.map((a) => ({ name: a.label, source: '' })),
    ];
    return { name: 'AGG', columns, rows: dedupRows(outRows) };
  }

  if (['UNION', 'INTER', 'DIFF'].includes(node.type)) {
    const left = evaluateAst(node.left, env, warnings);
    const right = evaluateAst(node.right, env, warnings);
    const sym = node.type === 'UNION' ? '∪' : node.type === 'INTER' ? '∩' : '\\';
    if (left.columns.length !== right.columns.length) {
      throw new ArCompileError(
        `Schemi incompatibili nell'operazione insiemistica "${sym}": sinistra ha ${left.columns.length} attributi (${left.columns.map((c) => c.name).join(', ')}), destra ha ${right.columns.length} attributi (${right.columns.map((c) => c.name).join(', ')})!`,
        {
          line,
          kind: 'semantic',
          fix: `Gli operatori ∪, ∩, \\ richiedono lo stesso numero e dominio di attributi! Proietta entrambi i lati sullo stesso schema (es. π_{${right.columns.map((c) => c.name).join(', ')}}(...) ${sym} ...).`,
        },
      );
    }
    const rightKeys = new Set(right.rows.map(rowKey));
    let rows;
    if (node.type === 'UNION') {
      rows = dedupRows([...left.rows, ...right.rows]);
    } else if (node.type === 'INTER') {
      rows = dedupRows(left.rows.filter((r) => rightKeys.has(rowKey(r))));
    } else {
      rows = dedupRows(left.rows.filter((r) => !rightKeys.has(rowKey(r))));
    }
    return { name: left.name, columns: left.columns, rows };
  }

  if (node.type === 'CROSS') {
    const left = evaluateAst(node.left, env, warnings);
    const right = evaluateAst(node.right, env, warnings);
    const columns = [...left.columns, ...right.columns];
    const rows = [];
    for (const lr of left.rows) {
      for (const rr of right.rows) {
        rows.push([...lr, ...rr]);
      }
    }
    return { name: `${left.name}×${right.name}`, columns, rows: dedupRows(rows) };
  }

  if (['JOIN', 'LJOIN', 'RJOIN', 'FJOIN'].includes(node.type)) {
    const left = evaluateAst(node.left, env, warnings);
    const right = evaluateAst(node.right, env, warnings);

    // Theta / Outer Join with explicit condition
    if (node.cond) {
      const combinedCols = [...left.columns, ...right.columns];
      const condAst = parseCondition(node.cond, line);
      validateCondColumns(condAst, combinedCols, line, warnings);

      const rows = [];
      const matchedRight = new Set();
      for (const lr of left.rows) {
        let matched = false;
        for (let ri = 0; ri < right.rows.length; ri++) {
          const cand = [...lr, ...right.rows[ri]];
          if (evalCond3VL(condAst, cand, combinedCols, line) === true) {
            rows.push(cand);
            matched = true;
            matchedRight.add(ri);
          }
        }
        if (!matched && (node.type === 'LJOIN' || node.type === 'FJOIN')) {
          rows.push([...lr, ...right.columns.map(() => null)]);
        }
      }
      if (node.type === 'RJOIN' || node.type === 'FJOIN') {
        for (let ri = 0; ri < right.rows.length; ri++) {
          if (!matchedRight.has(ri)) {
            rows.push([...left.columns.map(() => null), ...right.rows[ri]]);
          }
        }
      }
      return { name: `${left.name}⋈${right.name}`, columns: combinedCols, rows: dedupRows(rows) };
    }

    // Natural Join / Natural Outer Join: join on all common attribute names (case-insensitive)
    const commonPairs = [];
    const rightCommonSet = new Set();
    left.columns.forEach((lc, li) => {
      const ri = right.columns.findIndex((rc) => rc.name.toUpperCase() === lc.name.toUpperCase());
      if (ri >= 0) {
        commonPairs.push([li, ri]);
        rightCommonSet.add(ri);
      }
    });

    if (commonPairs.length === 0) {
      warnings.push({
        severity: 'warning',
        ruleId: 'AR_NATURAL_JOIN_NO_COMMON',
        title: `Riga ${line}: Join naturale senza attributi in comune (${left.name} ⋈ ${right.name})`,
        detail: 'Nessun attributo ha lo stesso nome sui due lati: il join naturale degenera in un prodotto cartesiano ×!',
        fix: 'Usa un theta-join ⋈_{A = B} oppure verifica i nomi delle colonne in comune.',
      });
    }

    const keepRightIdxs = right.columns.map((_, ri) => ri).filter((ri) => !rightCommonSet.has(ri));
    const outCols = [...left.columns, ...keepRightIdxs.map((ri) => right.columns[ri])];
    const rows = [];
    const matchedRight = new Set();

    for (const lr of left.rows) {
      let matched = false;
      for (let ri = 0; ri < right.rows.length; ri++) {
        const rr = right.rows[ri];
        const ok = commonPairs.every(([lIdx, rIdx]) => compareScalars(lr[lIdx], rr[rIdx], '=') === true);
        if (ok) {
          rows.push([...lr, ...keepRightIdxs.map((k) => rr[k])]);
          matched = true;
          matchedRight.add(ri);
        }
      }
      if (!matched && (node.type === 'LJOIN' || node.type === 'FJOIN')) {
        rows.push([...lr, ...keepRightIdxs.map(() => null)]);
      }
    }
    if (node.type === 'RJOIN' || node.type === 'FJOIN') {
      for (let ri = 0; ri < right.rows.length; ri++) {
        if (!matchedRight.has(ri)) {
          const rr = right.rows[ri];
          const leftPart = left.columns.map((_, li) => {
            const pair = commonPairs.find(([lIdx]) => lIdx === li);
            return pair ? rr[pair[1]] : null;
          });
          rows.push([...leftPart, ...keepRightIdxs.map((k) => rr[k])]);
        }
      }
    }
    return { name: `${left.name}⋈${right.name}`, columns: outCols, rows: dedupRows(rows) };
  }

  throw new ArCompileError(`Nodo AST sconosciuto: ${node.type}`, { line, kind: 'syntax' });
}

function applyRenameMappings(rel, spec, newRelName, line, warnings) {
  // Supports:
  // a) "Nuovo1 ← Vecchio1, Nuovo2 ← Vecchio2"
  // b) "Nuovo1, Nuovo2 ← Vecchio1, Vecchio2" (Sangiovanni multi-rename shorthand!)
  const cols = rel.columns.map((c) => ({ ...c, source: newRelName }));

  const arrowCount = (spec.match(/←|<-/g) || []).length;
  if (arrowCount === 1 && spec.includes(',')) {
    const [lhsStr, rhsStr] = spec.split(/←|<-/);
    const news = splitTopLevelCommas(lhsStr);
    const olds = splitTopLevelCommas(rhsStr);
    if (news.length !== olds.length) {
      throw new ArCompileError(
        `Ridenominazione ρ_{${spec}}: ${news.length} nomi nuovi ma ${olds.length} vecchi.`,
        { line, kind: 'semantic', fix: 'Assicurati che il numero di attributi a sinistra e a destra di ← coincida.' },
      );
    }
    for (let k = 0; k < olds.length; k++) {
      const idx = resolveColIndex(rel.columns, olds[k], line, warnings);
      cols[idx] = { name: news[k], source: newRelName };
    }
    return { name: newRelName, columns: cols, rows: rel.rows };
  }

  const pairs = splitTopLevelCommas(spec);
  for (const pair of pairs) {
    const [nStr, oStr] = pair.split(/←|<-/).map((s) => s.trim());
    if (!nStr || !oStr) {
      throw new ArCompileError(`Coppia di ridenominazione non valida "${pair}" in ρ.`, {
        line,
        kind: 'syntax',
        fix: 'Usa il formato NuovoNome ← VecchioNome.',
      });
    }
    const idx = resolveColIndex(rel.columns, oStr, line, warnings);
    cols[idx] = { name: nStr, source: newRelName };
  }
  return { name: newRelName, columns: cols, rows: rel.rows };
}

// =========================================================================
// 6. RESULT SET COMPARISON & PUBLIC API
// =========================================================================

function formatRelAsTable(rel) {
  // Disambiguate duplicate output column names cleanly
  const seen = new Map();
  const colNames = rel.columns.map((c) => {
    const base = c.name;
    const count = (seen.get(base.toUpperCase()) || 0) + 1;
    seen.set(base.toUpperCase(), count);
    return count > 1 ? `${c.source || count}.${base}` : base;
  });
  const rows = rel.rows.map((r) => {
    const obj = {};
    colNames.forEach((cn, i) => {
      obj[cn] = r[i] === undefined ? null : r[i];
    });
    return obj;
  });
  return { columns: colNames, rows };
}

function normVal(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : v.toFixed(2);
  const s = String(v).trim();
  if (s !== '' && /^-?\d+(\.\d+)?$/.test(s)) {
    const n = Number(s);
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }
  return s.toLowerCase();
}

function compareArTables(userTbl, refTbl) {
  if (!refTbl) return { checked: false, match: null, note: 'Nessuna soluzione AR di riferimento eseguibile.' };
  if (userTbl.columns.length !== refTbl.columns.length) {
    return {
      checked: true,
      match: false,
      note: `Numero di colonne diverso: il tuo risultato ha ${userTbl.columns.length} colonne (${userTbl.columns.join(', ')}), l'atteso ne ha ${refTbl.columns.length} (${refTbl.columns.join(', ')}).`,
    };
  }
  if (userTbl.rows.length !== refTbl.rows.length) {
    return {
      checked: true,
      match: false,
      note: `Numero di righe diverso: il tuo risultato produce ${userTbl.rows.length} righe, l'atteso ne produce ${refTbl.rows.length}. Controlla la traccia dei passaggi qui sotto!`,
    };
  }
  const sig = (tbl) =>
    tbl.rows
      .map((r) => tbl.columns.map((c) => normVal(r[c])).join(' | '))
      .sort();
  const uS = sig(userTbl);
  const rS = sig(refTbl);
  if (uS.every((v, i) => v === rS[i])) {
    return {
      checked: true,
      match: true,
      note: `Output ESATTO! (${userTbl.rows.length} righe, ${userTbl.columns.length} colonne identiche alla soluzione ufficiale!)`,
    };
  }
  // Consistent global column-permutation match (never accepts per-row scrambled columns!)
  const k = refTbl.columns.length;
  const refColBags = refTbl.columns.map((c) => refTbl.rows.map((r) => normVal(r[c])).sort().join('\u0001'));
  const userColBags = userTbl.columns.map((c) => userTbl.rows.map((r) => normVal(r[c])).sort().join('\u0001'));
  const candidates = refColBags.map((bag) => {
    const list = [];
    for (let j = 0; j < k; j++) {
      if (userColBags[j] === bag) list.push(j);
    }
    return list;
  });
  let permMatched = false;
  if (!candidates.some((c) => c.length === 0)) {
    const perm = new Array(k).fill(-1);
    const used = new Set();
    let checks = 0;
    const search = (idx) => {
      if (checks >= 720) return false;
      if (idx === k) {
        checks++;
        const uPerm = userTbl.rows
          .map((r) => perm.map((j) => normVal(r[userTbl.columns[j]])).join(' | '))
          .sort();
        return uPerm.every((v, i) => v === rS[i]);
      }
      for (const j of candidates[idx]) {
        if (used.has(j)) continue;
        used.add(j);
        perm[idx] = j;
        if (search(idx + 1)) return true;
        used.delete(j);
      }
      return false;
    };
    permMatched = search(0);
  }
  if (permMatched) {
    return {
      checked: true,
      match: true,
      note: `Output ESATTO! (${userTbl.rows.length} righe corrette; ordine colonne nella proiezione leggermente diverso dalla soluzione ufficiale).`,
    };
  }
  return {
    checked: true,
    match: false,
    note: `Stesso numero di righe (${userTbl.rows.length}), ma i valori non coincidono con la soluzione attesa. Confronta le tabelle sotto.`,
  };
}

function runArProgram(code, baseTables) {
  const stmts = splitArStatements(code);
  if (stmts.length === 0) {
    throw new ArCompileError('Nessuna espressione di Algebra Relazionale da compilare.', {
      line: 1,
      kind: 'syntax',
      fix: 'Scrivi almeno un passaggio, es. S1 ← σ_{...}(Tabella).',
    });
  }

  const env = new Map();
  for (const [k, v] of baseTables.entries()) {
    env.set(k, v);
  }

  const warnings = [];
  const trace = [];
  let lastRel = null;

  for (const st of stmts) {
    // Check optional assignment: Var ← Expr
    const assignMatch = st.text.match(/^([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)\s*(←|:=)\s*([\s\S]+)$/);
    let targetName = null;
    let exprText = st.text;
    if (assignMatch) {
      targetName = assignMatch[1];
      exprText = assignMatch[3];
    }

    const tokens = tokenizeAr(exprText, st.line);
    const ast = parseArExpression(tokens, st.line);
    const rel = evaluateAst(ast, env, warnings);

    const outRel = targetName
      ? {
          name: targetName,
          columns: rel.columns.map((c) => ({
            name: c.name,
            source: targetName,
            origSource: c.origSource || c.source || targetName,
          })),
          rows: rel.rows,
        }
      : rel;

    if (targetName) {
      env.set(targetName.toUpperCase(), outRel);
    }
    lastRel = outRel;

    const tbl = formatRelAsTable(outRel);
    trace.push({
      line: st.line,
      target: targetName || '(Risultato)',
      columns: tbl.columns,
      rowCount: tbl.rows.length,
      previewRows: tbl.rows.slice(0, 8),
    });
  }

  return {
    result: formatRelAsTable(lastRel),
    trace,
    warnings,
  };
}

function extractArSolutionCode(solutionMd = '') {
  const blocks = [...String(solutionMd).matchAll(/```(?:text|ar|sql)?\n([\s\S]*?)```/g)].map((m) => m[1]);
  return blocks.join('\n\n').trim() || String(solutionMd).trim();
}

export function compileAndExecuteAR({ userCode, referenceSolution, ddlSeed, schema }) {
  const { tables: baseTables, synthetic } = loadArDataset({ ddlSeed, schema, hintText: referenceSolution || '' });

  // Run user program
  let userRun;
  try {
    userRun = runArProgram(userCode || '', baseTables);
  } catch (err) {
    const isCompile = err instanceof ArCompileError;
    return {
      ok: false,
      syntheticDataset: synthetic,
      compileError: {
        line: isCompile ? err.line : 1,
        kind: isCompile ? err.kind : 'syntax',
        message: err.message,
        fix: isCompile ? err.fix : 'Controlla sintassi e nomi di tabelle/attributi.',
      },
      trace: [],
      warnings: [],
    };
  }

  // Run reference solution on the exact same dataset
  let refResult = null;
  if (referenceSolution) {
    try {
      const refCode = extractArSolutionCode(referenceSolution);
      const refRun = runArProgram(refCode, baseTables);
      refResult = refRun.result;
    } catch {
      refResult = null;
    }
  }

  const comparison = compareArTables(userRun.result, refResult);

  return {
    ok: true,
    syntheticDataset: synthetic,
    userResult: userRun.result,
    refResult,
    comparison,
    trace: userRun.trace,
    warnings: userRun.warnings,
  };
}
