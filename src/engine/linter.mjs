// Linter deterministico "Anti-Bocciatura Prof. Mara Sangiovanni" (UNINA)
// 100% basato sulle slide Lez. 1-24, appunti ufficiali e 15 tracce 2022-2026.

const ALLOWED_STRING_FUNCS_2026 = new Set([
  'INSTR', 'SUBSTR', 'CONCAT', 'LENGTH', 'LTRIM', 'RTRIM', 'TRIM',
]);

const SLIDE_EXTRA_STRING_FUNCS = new Set([
  'UPPER', 'LOWER', 'REPLACE', 'RPAD', 'ASCII', 'CHR', 'INITCAP', 'TRANSLATE',
]);

function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--[^\n]*/g, ' ');
}

function stripStrings(code) {
  return code.replace(/'(?:''|[^'])*'/g, "''");
}

function stripBracedSubscripts(code) {
  let out = '';
  let i = 0;
  while (i < code.length) {
    if (code[i] === '_' && code[i + 1] === '{') {
      let j = i + 2;
      let depth = 1;
      let inStr = false;
      while (j < code.length && depth > 0) {
        if (code[j] === "'") inStr = !inStr;
        else if (!inStr) {
          if (code[j] === '{') depth++;
          else if (code[j] === '}') depth--;
        }
        j++;
      }
      out += '_{}';
      i = j;
      continue;
    }
    out += code[i++];
  }
  return out;
}

function extractGroupByClauses(stmt) {
  const clauses = [];
  const rx = /\bGROUP\s+BY\b/gi;
  let m;
  while ((m = rx.exec(stmt)) !== null) {
    let i = m.index + m[0].length;
    let depth = 0;
    let end = stmt.length;
    while (i < stmt.length) {
      const ch = stmt[i];
      if (ch === '(') {
        depth++;
        i++;
        continue;
      }
      if (ch === ')') {
        if (depth === 0) {
          end = i;
          break;
        }
        depth--;
        i++;
        continue;
      }
      if (depth === 0) {
        const tail = stmt.slice(i);
        if (/^(?:HAVING|ORDER\s+BY|UNION|INTERSECT|EXCEPT|LIMIT|OFFSET)\b/i.test(tail)) {
          end = i;
          break;
        }
      }
      i++;
    }
    clauses.push(stmt.slice(m.index + m[0].length, end));
  }
  return clauses;
}

function extractSchemaTokens(schema = []) {
  const tables = new Map();
  const cols = new Set();
  for (const t of schema) {
    tables.set(t.name.toUpperCase(), t.name);
    for (const c of t.columns || []) {
      cols.add(c.name.toUpperCase());
    }
  }
  return { tables, cols };
}

function checkSchemaCoherence(code, schema = [], findings = []) {
  if (!schema || schema.length === 0) return;
  const { tables } = extractSchemaTokens(schema);
  // Remove EXTRACT(...), trigger "UPDATE OF <cols>" headers, strings and comments
  const clean = stripStrings(stripComments(code))
    .replace(/\bEXTRACT\s*\([^)]*\)/gi, 'EXTRACT_EXPR')
    .replace(/\bUPDATE\s+OF\s+[A-Za-z0-9_,\s]+(?=\bON\b)/gi, 'UPDATE_OF_EVENT ');

  const tableRefRegex = /(?:\b(?:FROM|JOIN|UPDATE|INTO|ALTER\s+TABLE)\s+|\b(?:INSERT|UPDATE|DELETE|UPDATE_OF_EVENT)\s+ON\s+)([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)/gi;
  const viewNames = new Set();
  for (const m of clean.matchAll(/\bCREATE\s+(?:OR\s+REPLACE\s+)?VIEW\s+([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)/gi)) {
    viewNames.add(m[1].toUpperCase());
  }
  const ignoreKeywords = new Set([
    'SELECT', 'WHERE', 'SET', 'VALUES', 'DUAL', 'ALL_ALL_TABLES', 'ALL_TAB_COLUMNS',
    'USER_ALL_TABLES', 'STATISTICHE', 'DELETE', 'INSERT', 'UPDATE', 'EACH', 'OF',
    'L', 'R', 'S', 'T', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'M', 'N', 'P', 'U', 'V',
  ]);
  const unknownTables = new Set();
  for (const m of clean.matchAll(tableRefRegex)) {
    const raw = m[1];
    const up = raw.toUpperCase();
    if (ignoreKeywords.has(up) || tables.has(up) || viewNames.has(up)) continue;
    if (/^INTO\s+/i.test(m[0]) && !/\bINSERT\s+INTO\s+$/i.test(clean.slice(Math.max(0, m.index - 12), m.index + 5))) {
      continue;
    }
    unknownTables.add(raw);
  }
  if (unknownTables.size > 0) {
    findings.push({
      severity: 'warning',
      ruleId: 'SCHEMA_UNKNOWN_TABLE',
      title: `Tabella non presente nello schema della traccia: ${[...unknownTables].join(', ')}`,
      detail: `Le tabelle ufficiali della traccia sono: ${[...tables.values()].join(', ')}. Verifica lo spelling esatto.`,
      fix: 'Usa esclusivamente i nomi esatti delle tabelle nello schema o dichiarale come CREATE VIEW.',
    });
  }
}

function lintAR(code, exercise) {
  const findings = [];
  if (!code.trim()) {
    return [{ severity: 'warning', ruleId: 'EMPTY', title: 'Svolgimento vuoto', detail: 'Inserisci i passaggi in Algebra Relazionale.', fix: 'Usa la tastiera simboli per scrivere passi intermedi con ← e commenti.' }];
  }
  // Strip comments BEFORE checking operator violations so comments like "-- mai MAX(COUNT(...))" don't false-fire
  const clean = stripComments(code);

  if (clean.includes('÷')) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'AR_NO_DIVISION',
      title: 'RED FLAG ANTI-AI: Operatore di divisione (÷) FUORI PROGRAMMA!',
      detail: 'La Prof. Sangiovanni esclude esplicitamente la divisione (Elmasri §6.3.4 escluso in Lez. 14 sl. 31).',
      fix: 'Usa Prodotto Cartesiano (×) + Doppia Differenza (\\): Ideale ← π_A(S) × π_B(C); Mancanti ← Ideale \\ Realtà; Ris ← π_A(S) \\ π_A(Mancanti).',
    });
  }
  if (/γ|\\gamma/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'AR_NO_GAMMA',
      title: 'RED FLAG NOTAZIONE: Usato γ invece di ℱ',
      detail: 'Nel corso si usa esclusivamente la F calligrafica funzionale: (<criterio>) ℱ_{<funzioni>}(r) (Lez. 15).',
      fix: 'Sostituisci γ con (<attributi>) ℱ_{COUNT/SUM/AVG/MIN/MAX(...)}(R) oppure () ℱ_{...}(R).',
    });
  }
  if (/(?:MAX|MIN|AVG|SUM|COUNT)\s*\(\s*(?:MAX|MIN|AVG|SUM|COUNT)\s*\(/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'AR_NESTED_AGG',
      title: 'ERRORE GRAVE (Lez. 15 sl. 20): Conteggi innestati vietati!',
      detail: 'Espressioni come MAX(COUNT(...)) o MAX(AVG(...)) non hanno senso in Algebra Relazionale.',
      fix: 'Spezza in 2 passi: 1) calcola e rinomina la relazione aggregata con ρ; 2) applica una seconda ℱ sulla colonna rinominata.',
    });
  }
  if (clean.includes(':=')) {
    findings.push({
      severity: 'error',
      ruleId: 'AR_ASSIGN_OP',
      title: 'Assegnamento := invece di ←',
      detail: 'Nelle slide della professoressa i passaggi intermedi usano la freccia sinistra ←.',
      fix: 'Usa R1 ← ...',
    });
  }
  const cleanForSetDiff = stripBracedSubscripts(stripStrings(clean));
  if (/\)\s*-\s*(?:π|σ|ρ|\(|[A-ZÀ-Ý])/.test(cleanForSetDiff) || /\b[A-Za-zÀ-ÿ0-9_]+\s+-\s+[A-Za-zÀ-ÿ0-9_]+/.test(cleanForSetDiff)) {
    findings.push({
      severity: 'error',
      ruleId: 'AR_MINUS_DIFF',
      title: 'Differenza scritta con "-" invece di "\\"',
      detail: 'Nelle slide (Lez. 13) la differenza insiemistica si scrive sempre con backslash: R \\ S.',
      fix: 'Sostituisci "-" con "\\" per tutte le differenze tra relazioni.',
    });
  }
  if (/⋉|⋊/.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'AR_NO_SEMIJOIN',
      title: 'RED FLAG ANTI-AI: Semijoin (⋉ / ⋊) non insegnato',
      detail: 'Gli operatori semijoin non fanno parte delle lezioni 12–15.',
      fix: 'Usa Join (⋈ o ⋈_θ) seguito da Proiezione (π).',
    });
  }
  if (/ℱ/.test(clean) && !/ρ/.test(clean)) {
    findings.push({
      severity: 'warning',
      ruleId: 'AR_RENAME_AFTER_F',
      title: 'Verifica ridenominazione ρ dopo ℱ',
      detail: 'Le colonne prodotte da ℱ hanno nome ignoto "?". Prima di filtrarle o fare join devi rinominarle con ρ (Lez. 15 sl. 17–18).',
      fix: 'Aggiungi ρ_{NomeRel(col1, col2, ...)}( ... ℱ ... ).',
    });
  }
  if (!clean.includes('←')) {
    findings.push({
      severity: 'warning',
      ruleId: 'AR_STEP_BY_STEP',
      title: 'Nessun passaggio intermedio con ←',
      detail: 'Spezzare l\'interrogazione in relazioni temporanee (R1 ← ..., R2 ← ...) riduce gli errori e facilita la valutazione.',
      fix: 'Dividi l\'espressione in 3–5 passi numerati assegnati con ←.',
    });
  }
  if (!/(--|\/\/|#|Passaggio|\d+\)|\/\*)/i.test(code)) {
    findings.push({
      severity: 'warning',
      ruleId: 'AR_COMMENTS',
      title: 'Mancano i commenti ai passaggi',
      detail: 'Le tracce d\'esame richiedono spesso "(commentare i passaggi effettuati)".',
      fix: 'Aggiungi una riga di commento (-- ...) per ogni passaggio.',
    });
  }
  if (exercise?.prompt && /non si usino operazioni di conteggio|senza.*conteggio/i.test(exercise.prompt) && /ℱ|COUNT|SUM|AVG/i.test(clean)) {
    findings.push({
      severity: 'error',
      ruleId: 'AR_NO_COUNT_FORBIDDEN',
      title: 'La traccia VIETA operazioni di conteggio!',
      detail: 'L\'esercizio specifica espressamente di non usare operazioni di conteggio.',
      fix: 'Usa Self-Join (ρ + ⋈ con PK1 <> PK2) e Differenza (\\).',
    });
  }
  return findings;
}

function lintSQL(code, exercise, schema) {
  const findings = [];
  if (!code.trim()) {
    return [{ severity: 'warning', ruleId: 'EMPTY', title: 'Query vuota', detail: 'Scrivi la query SQL (puoi usare CREATE VIEW prima della SELECT finale).', fix: 'Inizia creando eventuali viste d\'appoggio con CREATE VIEW.' }];
  }
  const noComments = stripComments(code);
  const clean = stripStrings(noComments);

  if (/\bWITH\s+[A-Za-z_][A-Za-z0-9_]*\s*(?:\([^)]*\))?\s*AS\s*\(/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'SQL_NO_CTE',
      title: 'RED FLAG ANTI-AI: CTE "WITH ... AS (...)" ASSENTE dal programma!',
      detail: 'Le CTE non compaiono in nessuna delle 24 lezioni.',
      fix: 'Sostituisci la CTE con CREATE VIEW NomeVista AS SELECT ...; oppure subquery nella FROM.',
    });
  }
  if (/\bOVER\s*\(|\b(?:ROW_NUMBER|RANK|DENSE_RANK|NTILE|LAG|LEAD|FIRST_VALUE|LAST_VALUE)\s*\(/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'SQL_NO_WINDOW',
      title: 'RED FLAG ANTI-AI: Window Functions (OVER / RANK / ROW_NUMBER) FUORI PROGRAMMA!',
      detail: 'Le window functions non fanno parte del corso di Basi di Dati I.',
      fix: 'Usa CREATE VIEW con GROUP BY + subquery scalare WHERE val = (SELECT MAX(val) FROM Vista WHERE ...).',
    });
  }
  if (/\bCASE\s+WHEN\b/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'SQL_NO_CASE',
      title: 'RED FLAG ANTI-AI: "CASE WHEN" assente dalle slide SQL del corso!',
      detail: 'Il costrutto CASE WHEN non è insegnato nelle lezioni 11–17.',
      fix: 'Usa condizioni nella WHERE/HAVING, viste separate o UNION.',
    });
  }
  if (/\bMINUS\b/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'SQL_NO_MINUS',
      title: 'Operatore MINUS invece di EXCEPT',
      detail: 'Nel corso (Lez. 13 sl. 24, Lez. 14 sl. 16) la differenza in SQL è sempre EXCEPT.',
      fix: 'Sostituisci MINUS con EXCEPT (oppure NOT EXISTS / NOT IN).',
    });
  }
  if (/\b(?:LIMIT\s+\d+|ROWNUM|FETCH\s+FIRST|OFFSET\s+\d+)\b/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'SQL_NO_LIMIT',
      title: 'RED FLAG ANTI-AI: LIMIT / ROWNUM / FETCH FIRST assenti dal programma SQL!',
      detail: 'ORDER BY ... LIMIT 1 perde i pari merito ed è fuori programma.',
      fix: 'Per trovare il massimo/minimo usa WHERE x = (SELECT MAX(x) FROM ...) oppure >= ALL (SELECT x FROM ...).',
    });
  }
  if (/\bCOALESCE\s*\(/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'SQL_NO_COALESCE',
      title: 'RED FLAG ANTI-AI: COALESCE() assente dal programma!',
      detail: 'COALESCE non compare mai nelle 24 lezioni.',
      fix: 'Usa IS NULL / IS NOT NULL, LEFT JOIN o NVL().',
    });
  }
  if (/\bTO_CHAR\s*\(/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'SQL_NO_TO_CHAR',
      title: 'RED FLAG ANTI-AI: TO_CHAR() assente dal materiale del corso!',
      detail: 'TO_CHAR non compare in nessuna slide né negli appunti ufficiali.',
      fix: 'Usa confronti diretti su date (\'YYYY-MM-DD\' / BETWEEN) o EXTRACT(YEAR FROM data).',
    });
  }
  const stmts = clean.split(';').filter((s) => s.trim());
  let flaggedSubqSelect = false;
  let flaggedSubqGroupBy = false;
  for (const stmt of stmts) {
    if (!flaggedSubqSelect) {
      for (const selMatch of stmt.matchAll(/\bSELECT\b([\s\S]*?)\bFROM\b/gi)) {
        if (/\(\s*SELECT\b/i.test(selMatch[1])) {
          flaggedSubqSelect = true;
          findings.push({
            severity: 'critical_ai',
            ruleId: 'SQL_NO_SUBQUERY_IN_SELECT',
            title: 'ESPLICITAMENTE VIETATO (Lez. 16 sl. 17): Subquery nella clausola SELECT!',
            detail: 'La Prof. Sangiovanni vieta espressamente le sotto-SELECT dentro SELECT e GROUP BY: ammesse SOLO in FROM, WHERE e HAVING.',
            fix: 'Sposta la subquery in una CREATE VIEW o nella clausola FROM e fai JOIN.',
          });
          break;
        }
      }
    }
    if (!flaggedSubqGroupBy) {
      const gbClauses = extractGroupByClauses(stmt);
      if (gbClauses.some((gb) => /\(\s*SELECT\b/i.test(gb))) {
        flaggedSubqGroupBy = true;
        findings.push({
          severity: 'critical_ai',
          ruleId: 'SQL_NO_SUBQUERY_IN_GROUPBY',
          title: 'ESPLICITAMENTE VIETATO (Lez. 16 sl. 17): Subquery nella clausola GROUP BY!',
          detail: 'Le subquery nella GROUP BY sono esplicitamente proibite nelle slide.',
          fix: 'Calcola prima l\'attributo in una CREATE VIEW o subquery nella FROM.',
        });
      }
    }
  }
  if (/(?:=|<>|!=)\s*NULL\b/i.test(clean)) {
    findings.push({
      severity: 'error',
      ruleId: 'SQL_EQ_NULL',
      title: 'Errore sintattico/logico: "= NULL" o "<> NULL"',
      detail: 'In logica a tre valori ogni confronto con = NULL restituisce UNKNOWN.',
      fix: 'Usa sempre IS NULL oppure IS NOT NULL.',
    });
  }
  if (/\bNOT\s+IN\s*\(\s*SELECT\b/i.test(clean)) {
    findings.push({
      severity: 'warning',
      ruleId: 'SQL_NOT_IN_NULL_TRAP',
      title: 'Attenzione alla trappola NULL con NOT IN (SELECT ...)',
      detail: 'Se la subquery di NOT IN può restituire anche un solo NULL, il risultato diventa vuoto.',
      fix: 'Assicurati che la colonna selezionata sia NOT NULL/PK oppure usa NOT EXISTS.',
    });
  }
  if (exercise?.prompt && /non si usino operazioni di conteggio|senza.*conteggio/i.test(exercise.prompt) && /\b(?:COUNT|SUM|AVG|GROUP\s+BY)\b/i.test(clean)) {
    findings.push({
      severity: 'error',
      ruleId: 'SQL_NO_COUNT_FORBIDDEN',
      title: 'La traccia VIETA operazioni di conteggio!',
      detail: 'Non usare COUNT/GROUP BY in questo esercizio.',
      fix: 'Usa self-join o NOT EXISTS per verificare che non esista un secondo elemento diverso.',
    });
  }

  checkSchemaCoherence(code, schema, findings);
  return findings;
}

function lintVincoli(code, exercise, schema) {
  const findings = [];
  if (!code.trim()) {
    return [{ severity: 'warning', ruleId: 'EMPTY', title: 'Risposta vuota', detail: 'Classifica ciascun vincolo (Dominio / Ennupla / Intrarelazionale / Interrelazionale) e scrivi il codice SQL.', fix: 'Numera i vincoli 1., 2., ... indicando tipologia + SQL.' }];
  }
  const clean = stripStrings(stripComments(code));
  const hasTypeMention = /\b(?:DOMINIO|ENNUPLA|N-?PLA|TUPLA|INTRARELAZIONALE|INTERRELAZIONALE|INTERELAZIONALE|TRIGGER|ATTIVO)\b/i.test(code);
  if (!hasTypeMention) {
    findings.push({
      severity: 'error',
      ruleId: 'VINC_MISSING_TYPE',
      title: 'Manca la classificazione della tipologia dei vincoli!',
      detail: 'La traccia richiede esplicitamente di specificare la tipologia (Dominio, Ennupla/N-pla, Intrarelazionale, Interrelazionale).',
      fix: 'Scrivi prima di ogni vincolo: "Tipologia: Vincolo di DOMINIO / di ENNUPLA / INTRARELAZIONALE / INTERRELAZIONALE".',
    });
  }
  if (/(?:=|<>|!=)\s*NULL\b/i.test(clean)) {
    findings.push({
      severity: 'error',
      ruleId: 'VINC_EQ_NULL',
      title: 'Errore: "= NULL" invece di "IS NULL"',
      detail: 'Nei CHECK e nelle ASSERTION scrivere = NULL causa comportamenti errati con logica a 3 valori.',
      fix: 'Sostituisci sempre = NULL con IS NULL e <> NULL con IS NOT NULL.',
    });
  }
  if (/\bSELECT\s+FROM\b/i.test(clean)) {
    findings.push({
      severity: 'error',
      ruleId: 'VINC_EMPTY_SELECT',
      title: 'SELECT vuota dentro NOT EXISTS',
      detail: 'Dopo SELECT serve almeno 1 o * (es. SELECT 1 FROM ...).',
      fix: 'Scrivi SELECT 1 FROM ...',
    });
  }
  // Check implication trap only when CHECK joins TWO DIFFERENT columns with AND and '=' / 'TRUE' without OR
  for (const m of clean.matchAll(/\bCHECK\s*\(([^;]+)\)/gi)) {
    const body = m[1];
    if (!/\bNOT\s+EXISTS\b/i.test(body) && /\bAND\b/i.test(body) && !/\bOR\b/i.test(body)) {
      const colMatches = [...body.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*(?:=|IS\s+(?:NOT\s+)?NULL|>=|<=|>|<)/gi)].map((x) => x[1].toUpperCase());
      const distinctCols = new Set(colMatches.filter((c) => !['TRUE', 'FALSE', 'NULL', 'NOT'].includes(c)));
      if (distinctCols.size >= 2 && /=\s*(?:''|TRUE|FALSE|\d+)/i.test(body)) {
        findings.push({
          severity: 'warning',
          ruleId: 'VINC_IMPLICATION_TRAP',
          title: 'Possibile trappola dell\'implicazione logica nel CHECK!',
          detail: 'Un vincolo "Se P allora Q" su due colonne scritto come CHECK (P AND Q) rifiuta TUTTE le righe in cui P è falso!',
          fix: 'Usa l\'implicazione logica: CHECK ((NOT (P)) OR (Q)) oppure copri entrambi i casi disgiunti con OR.',
        });
      }
    }
  }
  if (/\b(?:WITH\s+\w+\s+AS\s*\(|OVER\s*\(|CASE\s+WHEN|MINUS|COALESCE)\b/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'VINC_AI_CONSTRUCT',
      title: 'RED FLAG ANTI-AI: Costrutto SQL fuori programma in un vincolo',
      detail: 'Evita CTE WITH, window functions, CASE WHEN, MINUS e COALESCE anche dentro le ASSERTION.',
      fix: 'Usa solo SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, NOT EXISTS, NOT IN, IS [NOT] NULL.',
    });
  }
  checkSchemaCoherence(code, schema, findings);
  return findings;
}

function lintRistrutturazione(code, exercise, restructuringState) {
  const findings = [];
  const uml = exercise?.umlSpec;
  const logicalText = (restructuringState?.logicalSchemaText ?? code ?? '').trim();
  const motivations = (restructuringState?.motivations ?? '').trim();
  const hierarchies = restructuringState?.hierarchies || [];

  if (!logicalText && hierarchies.length === 0) {
    return [{ severity: 'warning', ruleId: 'EMPTY', title: 'Ristrutturazione vuota', detail: 'Seleziona le strategie nel Wizard o scrivi motivazioni e schema logico.', fix: 'Completa le decisioni sulle gerarchie, le motivazioni e le tabelle dello schema logico.' }];
  }

  const declaredTables = new Set();
  for (const m of logicalText.matchAll(/^[\s\-*•`]*([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)\s*\(/gm)) {
    declaredTables.add(m[1].toUpperCase());
  }

  for (const h of hierarchies) {
    if (h.strategy === 'S1_FIGLI' && h.kind !== 'totale/disgiunta') {
      findings.push({
        severity: 'error',
        ruleId: 'UML_S1_FORBIDDEN',
        title: `ERRORE GRAVE su gerarchia ${h.parent}: Strategia 1 vietata per ${h.kind}!`,
        detail: 'L\'accorpamento verso il basso (Strategia 1) è AMMESSO SOLO per gerarchie {totale/disgiunta} (Lez. 9 sl. 12–15).',
        fix: 'Usa Strategia 2 (accorpamento sul padre + enum + vincoli NULL) oppure Strategia 3 (associazioni 1 — 0..1 + vincoli).',
      });
    }
    if (h.strategy === 'S2_PADRE' && (!h.constraints || h.constraints.trim().length < 15)) {
      findings.push({
        severity: 'error',
        ruleId: 'UML_S2_MISSING_CONSTRAINTS',
        title: `Vincoli mancanti per Strategia 2 su ${h.parent}`,
        detail: 'La prof sottolinea: "I VINCOLI SONO PARTE ESSENZIALE DELLA RISTRUTTURAZIONE" (Lez. 9 sl. 16–17).',
        fix: `Specifica l'attributo discriminante Tipo${h.parent} (enum), rendi [0..1] gli attributi dei figli e scrivi i vincoli di ennupla NULL/NOT NULL.`,
      });
    }
    if (h.strategy === 'S3_ASSOC' && (!h.constraints || h.constraints.trim().length < 12)) {
      findings.push({
        severity: 'warning',
        ruleId: 'UML_S3_MISSING_CONSTRAINTS',
        title: `Esplicita i vincoli di totalità/disgiunzione per Strategia 3 su ${h.parent}`,
        detail: 'Con associazioni 1 — 0..1 la cardinalità da sola non impone totalità o disgiunzione (Lez. 9 sl. 19).',
        fix: `Scrivi esplicitamente: ogni ${h.parent} partecipa ad almeno una / al più una associazione con i figli.`,
      });
    }

    if (declaredTables.size > 0) {
      const parentUp = (h.parent || '').toUpperCase();
      const childrenUp = (h.children || []).map((c) => c.toUpperCase());
      if (h.strategy === 'S1_FIGLI') {
        if (declaredTables.has(parentUp)) {
          findings.push({
            severity: 'error',
            ruleId: 'UML_COHERENCE_S1_PARENT_PRESENT',
            title: `INCOERENZA Ristrutturazione ↔ Modello Logico: tabella "${h.parent}" presente con Strategia 1!`,
            detail: `Con Strategia 1 su ${h.parent}, la classe padre viene eliminata e NON deve apparire nello schema logico.`,
            fix: `Rimuovi ${h.parent} dallo schema logico e sposta i suoi attributi/FK nelle tabelle figlie.`,
          });
        }
        for (const ch of childrenUp) {
          if (!declaredTables.has(ch)) {
            findings.push({
              severity: 'error',
              ruleId: 'UML_COHERENCE_S1_CHILD_MISSING',
              title: `INCOERENZA: manca la tabella figlia "${ch}" nello schema logico`,
              detail: `Con Strategia 1 su ${h.parent}, tutte le sottoclassi (${h.children.join(', ')}) devono diventare tabelle.`,
              fix: `Aggiungi la relazione ${ch}(...) nello schema logico.`,
            });
          }
        }
      } else if (h.strategy === 'S2_PADRE') {
        if (!declaredTables.has(parentUp)) {
          findings.push({
            severity: 'error',
            ruleId: 'UML_COHERENCE_S2_PARENT_MISSING',
            title: `INCOERENZA: manca la tabella padre "${h.parent}" nello schema logico`,
            detail: `Con Strategia 2 (accorpamento verso l'alto), resta la tabella ${h.parent} con tutti gli attributi e il discriminante.`,
            fix: `Aggiungi ${h.parent}(PK, ..., Tipo${h.parent}, ...) nello schema logico.`,
          });
        }
        for (const ch of childrenUp) {
          if (declaredTables.has(ch)) {
            findings.push({
              severity: 'error',
              ruleId: 'UML_COHERENCE_S2_CHILD_PRESENT',
              title: `INCOERENZA: tabella figlia "${ch}" presente nonostante Strategia 2!`,
              detail: `Con Strategia 2 su ${h.parent}, ${ch} è stata accorpata nel padre.`,
              fix: `Rimuovi la tabella ${ch} dallo schema logico oppure passa a Strategia 3.`,
            });
          }
        }
      } else if (h.strategy === 'S3_ASSOC') {
        if (!declaredTables.has(parentUp)) {
          findings.push({
            severity: 'error',
            ruleId: 'UML_COHERENCE_S3_PARENT_MISSING',
            title: `INCOERENZA: con Strategia 3 serve la tabella "${h.parent}"`,
            detail: 'La sostituzione con associazioni 1 — 0..1 mantiene sia il padre sia tutti i figli.',
            fix: `Aggiungi la tabella ${h.parent}(...).`,
          });
        }
        for (const ch of childrenUp) {
          if (!declaredTables.has(ch)) {
            findings.push({
              severity: 'error',
              ruleId: 'UML_COHERENCE_S3_CHILD_MISSING',
              title: `INCOERENZA: con Strategia 3 manca la tabella figlia "${ch}"`,
              detail: 'In Strategia 3 ogni sottoclasse resta una tabella con FK verso il padre.',
              fix: `Aggiungi ${ch}(PK_${h.parent}, ...) con FK verso ${h.parent}.`,
            });
          }
        }
      }
    }
  }

  if (motivations.length < 25 && (!code || code.length < 40)) {
    findings.push({
      severity: 'warning',
      ruleId: 'UML_LOW_MOTIVATION',
      title: 'Motivazione della ristrutturazione assente o troppo breve',
      detail: 'All\'esame la ristrutturazione + motivazione vale 4–5 punti su 6–8.',
      fix: 'Spiega: tipo gerarchia, perché hai scelto quella strategia, ridondanze/cicli, PK/surrogate e vincoli residui.',
    });
  }

  if (logicalText && !/(→|->|\bFK\b|\bREFERENCES\b)/i.test(logicalText)) {
    findings.push({
      severity: 'warning',
      ruleId: 'UML_NO_FK_MARKED',
      title: 'Non risultano indicate le chiavi esterne (FK) nello schema logico',
      detail: 'La professoressa richiede l\'indicazione chiara delle FK (doppia sottolineatura oppure frecce "Attr → Tabella.Attr", Lez. 11 sl. 8).',
      fix: 'Aggiungi sotto lo schema le righe: FK: Tabella.Attr → TabellaPadre.PK',
    });
  }

  if (uml?.mnCount && declaredTables.size > 0 && declaredTables.size < (uml.minTablesHint || 2)) {
    findings.push({
      severity: 'warning',
      ruleId: 'UML_TOO_FEW_TABLES',
      title: 'Controlla il numero di tabelle nello schema logico',
      detail: 'Ogni associazione M:N (* — *) e ogni Association Class richiede obbligatoriamente una propria tabella ponte.',
      fix: 'Verifica di aver tradotto tutte le associazioni M:N (incluse le ricorsive * — *) in tabelle ponte.',
    });
  }

  return findings;
}

function lintTrigger(code, exercise, schema) {
  const findings = [];
  if (!code.trim()) {
    return [{ severity: 'warning', ruleId: 'EMPTY', title: 'Trigger vuoto', detail: 'Scrivi il trigger in Oracle PL/SQL (CREATE OR REPLACE TRIGGER ...).', fix: 'Definisci evento, timing (BEFORE/AFTER), FOR EACH ROW, DECLARE, BEGIN ... END;' }];
  }
  const clean = stripStrings(stripComments(code));
  const promptRequiresSysdatetime = !!(exercise?.prompt && /SYSDATETIME\s*\(\)/i.test(exercise.prompt));

  if (/\bCOMPOUND\s+TRIGGER\b|\bAUTONOMOUS_TRANSACTION\b/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'TRG_NO_MUTATING_WORKAROUND',
      title: 'RED FLAG ANTI-AI: Compound Trigger / PRAGMA AUTONOMOUS_TRANSACTION!',
      detail: 'Il concetto di Mutating Table ha 0 occorrenze in tutto il corso (Lez. 19–24).',
      fix: 'Scrivi un normale trigger row-level BEFORE o AFTER senza compound trigger né transazioni autonome.',
    });
  }
  if (/\$\$|\bRETURNS\s+TRIGGER\b|\bEXECUTE\s+(?:FUNCTION|PROCEDURE)\b|\bRAISE\s+EXCEPTION\b|\bTG_OP\b|\bFOR\s+EACH\s+STATEMENT\b|\bEXIT\s+WHEN\s+NOT\s+FOUND\b|\bNOW\s*\(/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'TRG_POSTGRES_MIX',
      title: 'RED FLAG DIALETTO: Sintassi PostgreSQL PL/pgSQL rilevata!',
      detail: 'Le lezioni 19–24 insegnano Oracle PL/SQL (non $$, RETURNS TRIGGER, RAISE EXCEPTION, TG_OP, NOW()).',
      fix: 'Usa Oracle PL/SQL puro: CREATE OR REPLACE TRIGGER ... BEFORE/AFTER ... FOR EACH ROW DECLARE ... BEGIN ... RAISE_APPLICATION_ERROR(-20001, \'...\'); END;',
    });
  }
  if (/\bSYSDATETIME\s*\(/i.test(clean) && !promptRequiresSysdatetime) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'TRG_NO_SYSDATETIME',
      title: 'RED FLAG ANTI-AI: SYSDATETIME() è SQL Server, non Oracle!',
      detail: 'Nelle lezioni la data corrente è SYSDATE (Lez. 22). SYSDATETIME() va usata SOLO quando imposto dalla traccia.',
      fix: 'Sostituisci SYSDATETIME() con SYSDATE.',
    });
  }
  if (promptRequiresSysdatetime && !/\bSYSDATETIME\s*\(/i.test(clean)) {
    findings.push({
      severity: 'error',
      ruleId: 'TRG_REQUIRED_SYSDATETIME',
      title: 'La traccia richiede esplicitamente SYSDATETIME()!',
      detail: 'In questo specifico esercizio la traccia ordina di usare la funzione SYSDATETIME().',
      fix: 'Imposta :NEW.DataOraInizio := SYSDATETIME();',
    });
  }
  if (/\b(?:LISTAGG|STRING_AGG|REGEXP_|BULK\s+COLLECT|FORALL|DBMS_SQL|COALESCE|SQLCODE|CASE\s+WHEN)\b/i.test(clean)) {
    findings.push({
      severity: 'critical_ai',
      ruleId: 'TRG_AI_FORBIDDEN_FUNC',
      title: 'RED FLAG ANTI-AI: Costrutto/funzione fuori programma rilevato!',
      detail: 'LISTAGG, STRING_AGG, REGEXP_*, BULK COLLECT, FORALL, DBMS_SQL, COALESCE, SQLCODE, CASE WHEN sono assenti dalle lezioni 19–24.',
      fix: 'Usa cursori espliciti/FOR loop, concatenazione ||, NVL(), IF/ELSIF e SQLERRM.',
    });
  }

  if (!/\bCREATE\s+(?:OR\s+REPLACE\s+)?TRIGGER\b/i.test(clean)) {
    findings.push({ severity: 'error', ruleId: 'TRG_HEADER', title: 'Manca intestazione CREATE [OR REPLACE] TRIGGER', detail: 'Un trigger inizia con CREATE OR REPLACE TRIGGER <nome>.', fix: 'Aggiungi CREATE OR REPLACE TRIGGER nome_trg ...' });
  }
  const triggerBlocks = clean
    .split(/(?=\bCREATE\s+(?:OR\s+REPLACE\s+)?TRIGGER\b)/i)
    .map((b) => b.trim())
    .filter(Boolean);
  const blocksToCheck = triggerBlocks.length > 0 ? triggerBlocks : [clean];
  const seenTrgRules = new Set();
  for (const blk of blocksToCheck) {
    const hdrEnd = blk.search(/\b(?:FOR\s+EACH\s+ROW|DECLARE|BEGIN)\b/i);
    const headerPart = hdrEnd > 0 ? blk.slice(0, hdrEnd) : blk.slice(0, 260);
    const hasBefore = /\bBEFORE\b/i.test(headerPart);
    const hasAfter = /\bAFTER\b/i.test(headerPart);
    const hasForEachRow = /\bFOR\s+EACH\s+ROW\b/i.test(blk);
    const usesNew = /:?\bNEW\.[A-Za-zÀ-ÿ_]/i.test(blk);
    const usesOld = /:?\bOLD\.[A-Za-zÀ-ÿ_]/i.test(blk);
    const modifiesNew = /:?\bNEW\.[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*\s*:=/i.test(blk);

    if ((usesNew || usesOld) && !hasForEachRow && !seenTrgRules.has('TRG_MISSING_FOR_EACH_ROW')) {
      seenTrgRules.add('TRG_MISSING_FOR_EACH_ROW');
      findings.push({
        severity: 'error',
        ruleId: 'TRG_MISSING_FOR_EACH_ROW',
        title: 'Usi NEW/OLD ma manca "FOR EACH ROW"!',
        detail: 'I record NEW e OLD esistono SOLO nei trigger row-level (Lez. 19 sl. 15).',
        fix: 'Aggiungi FOR EACH ROW prima di DECLARE / BEGIN.',
      });
    }
    if (modifiesNew && hasAfter && !hasBefore && !seenTrgRules.has('TRG_MODIFY_NEW_IN_AFTER')) {
      seenTrgRules.add('TRG_MODIFY_NEW_IN_AFTER');
      findings.push({
        severity: 'error',
        ruleId: 'TRG_MODIFY_NEW_IN_AFTER',
        title: 'INCOERENZA TIMING: Modifichi :NEW.<col> := ... dentro un trigger AFTER!',
        detail: 'Per modificare i valori della riga che sta entrando nel DB devi usare un trigger BEFORE (Lez. 19 sl. 24, 27).',
        fix: 'Cambia AFTER in BEFORE.',
      });
    }
    const isInsertOnly = /\bINSERT\b/i.test(headerPart) && !/\bUPDATE\b/i.test(headerPart) && !/\bDELETE\b/i.test(headerPart);
    const isDeleteOnly = /\bDELETE\b/i.test(headerPart) && !/\bINSERT\b/i.test(headerPart) && !/\bUPDATE\b/i.test(headerPart);
    if (isInsertOnly && usesOld && !seenTrgRules.has('TRG_OLD_ON_INSERT')) {
      seenTrgRules.add('TRG_OLD_ON_INSERT');
      findings.push({
        severity: 'error',
        ruleId: 'TRG_OLD_ON_INSERT',
        title: 'INCOERENZA EVENTO: OLD non esiste nei trigger di solo INSERT!',
        detail: 'In un INSERT esiste solo NEW (Lez. 19 sl. 15).',
        fix: 'Sostituisci OLD con NEW.',
      });
    }
    if (isDeleteOnly && usesNew && !seenTrgRules.has('TRG_NEW_ON_DELETE')) {
      seenTrgRules.add('TRG_NEW_ON_DELETE');
      findings.push({
        severity: 'error',
        ruleId: 'TRG_NEW_ON_DELETE',
        title: 'INCOERENZA EVENTO: NEW non esiste nei trigger di solo DELETE!',
        detail: 'In un DELETE esiste solo OLD (Lez. 19 sl. 15).',
        fix: 'Sostituisci NEW con OLD.',
      });
    }
  }
  for (const m of clean.matchAll(/RAISE_APPLICATION_ERROR\s*\(\s*(-?\d+)/gi)) {
    const num = parseInt(m[1], 10);
    if (num > -20000 || num < -20999) {
      findings.push({
        severity: 'error',
        ruleId: 'TRG_ERR_CODE_RANGE',
        title: `Codice errore ${num} fuori dal range utente Oracle (-20999 .. -20000)`,
        detail: 'In Oracle (Lez. 22 sl. 15) RAISE_APPLICATION_ERROR accetta solo codici tra -20999 e -20000.',
        fix: 'Usa ad esempio RAISE_APPLICATION_ERROR(-20001, \'messaggio\');',
      });
    }
  }
  if (/(?:=|<>|!=)\s*NULL\b/i.test(clean)) {
    findings.push({ severity: 'error', ruleId: 'TRG_EQ_NULL', title: 'Usa IS NULL / IS NOT NULL (mai = NULL)', detail: 'Confronto con = NULL fallisce sempre.', fix: 'Usa IS NULL / IS NOT NULL.' });
  }
  checkSchemaCoherence(code, schema, findings);
  return findings;
}

function lintPLSQL(code, exercise, schema, isDynamic) {
  const findings = [];
  if (!code.trim()) {
    return [{ severity: 'warning', ruleId: 'EMPTY', title: 'Codice PL/SQL vuoto', detail: 'Scrivi la procedura o funzione in Oracle PL/SQL.', fix: 'Inizia con CREATE OR REPLACE FUNCTION/PROCEDURE ... IS ... BEGIN ... END;' }];
  }
  const noComments = stripComments(code);
  const clean = stripStrings(noComments);

  const aiChecks = [
    [/\bDBMS_SQL\b/i, 'PLSQL_NO_DBMS_SQL', 'DBMS_SQL è COMPLETAMENTE ASSENTE dal corso (0 occorrenze)!', 'Usa EXECUTE IMMEDIATE oppure SYS_REFCURSOR + OPEN cur FOR v_query.'],
    [/\b(?:LISTAGG|STRING_AGG|ARRAY_AGG)\s*\(/i, 'PLSQL_NO_LISTAGG', 'LISTAGG / STRING_AGG / ARRAY_AGG sono FUORI PROGRAMMA!', 'Costruisci la stringa di output in un LOOP sul cursore con concatenazione || e RTRIM finale.'],
    [/\b(?:REGEXP_SUBSTR|REGEXP_LIKE|REGEXP_REPLACE|REGEXP_COUNT|SPLIT_PART|STRING_TO_ARRAY|STRPOS)\s*\(/i, 'PLSQL_NO_REGEX', 'Funzioni Regex / SPLIT_PART sono FUORI PROGRAMMA (e fuori dalle 7 ammesse)!', 'Usa un LOOP manuale con INSTR() e SUBSTR() (Lez. 23).'],
    [/\b(?:BULK\s+COLLECT|FORALL)\b/i, 'PLSQL_NO_BULK', 'BULK COLLECT / FORALL assenti dalle lezioni!', 'Usa un normale cursore (OPEN/FETCH/EXIT WHEN cur%NOTFOUND/CLOSE oppure FOR r IN c LOOP).'],
    [/\bTYPE\s+[A-Za-z_]\w*\s+IS\s+REF\s+CURSOR\b/i, 'PLSQL_NO_TYPE_REFCURSOR', 'TYPE ... IS REF CURSOR non è usato nelle slide!', 'Dichiara direttamente: v_cur SYS_REFCURSOR; (Lez. 24).'],
    [/\bCREATE\s+(?:OR\s+REPLACE\s+)?PACKAGE\b/i, 'PLSQL_NO_PACKAGE', 'I Package Oracle non sono nel programma dello scritto!', 'Usa direttamente CREATE OR REPLACE FUNCTION o PROCEDURE.'],
    [/\bCOALESCE\s*\(/i, 'PLSQL_NO_COALESCE', 'COALESCE() non compare nel corso!', 'Usa NVL(val, default) come insegnato in Lez. 20 sl. 17.'],
    [/\bSQLCODE\b/i, 'PLSQL_NO_SQLCODE', 'SQLCODE ha 0 occorrenze nel corso!', 'Usa SQLERRM o DBMS_UTILITY.format_error_stack (Lez. 20).'],
    [/%(?:FOUND|ISOPEN)\b/i, 'PLSQL_NO_FOUND_ISOPEN', '%FOUND e %ISOPEN non sono nelle slide!', 'Usa %NOTFOUND (per EXIT WHEN cur%NOTFOUND;) e %ROWCOUNT (Lez. 21).'],
    [/\bCASE\s+WHEN\b/i, 'PLSQL_NO_CASE', 'CASE WHEN non è insegnato in PL/SQL!', 'Usa IF ... THEN ... ELSIF ... ELSE ... END IF;'],
    [/\$\$|\bRETURNS\s+(?!TRIGGER)|\bRAISE\s+EXCEPTION\b|\bRETURN\s+QUERY\s+EXECUTE\b|\bEXIT\s+WHEN\s+NOT\s+FOUND\b|\bNOW\s*\(/i, 'PLSQL_POSTGRES_MIX', 'Sintassi PostgreSQL PL/pgSQL rilevata!', 'Mantieni coerenza in Oracle PL/SQL (IS ... BEGIN ... RETURN ...; EXIT WHEN cur%NOTFOUND;).'],
  ];
  for (const [rx, ruleId, title, fix] of aiChecks) {
    if (rx.test(clean)) {
      findings.push({ severity: 'critical_ai', ruleId, title: `RED FLAG ANTI-AI: ${title}`, detail: 'Costrutto non presente nelle slide Lez. 20–24 della Prof. Sangiovanni.', fix });
    }
  }

  if (isDynamic) {
    const hasDynExec = /\bEXECUTE\s+IMMEDIATE\b/i.test(clean) || /\bOPEN\s+[A-Za-z_]\w*\s+FOR\b/i.test(clean);
    if (!hasDynExec) {
      findings.push({
        severity: 'error',
        ruleId: 'DYN_MISSING_DYNAMIC_SQL',
        title: 'MANCA SQL DINAMICO (rischio 0 punti!)',
        detail: 'Le tracce specificano: "(L\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico)".',
        fix: 'Costruisci la stringa v_query ed eseguila con OPEN v_cur FOR v_query; (con v_cur SYS_REFCURSOR) oppure EXECUTE IMMEDIATE v_query INTO ...;',
      });
    }
    // Check ONLY assignments to a dynamic query variable or SQL string ending with ';' inside quotes
    if (
      /\b(?:v_query|comando|v_cmd|query_sql|sql_str|v_sql)\s*:=[^\n]*\|\|\s*';'/i.test(noComments) ||
      /\b(?:v_query|comando|v_cmd|query_sql|sql_str|v_sql)\s*:=[^\n]*;\s*'\s*;/i.test(noComments) ||
      /\b(?:EXECUTE\s+IMMEDIATE|OPEN\s+\w+\s+FOR)\s+'[^']*;'\s*;/i.test(noComments)
    ) {
      findings.push({
        severity: 'error',
        ruleId: 'DYN_TRAILING_SEMICOLON',
        title: 'Punto e virgola ";" dentro la stringa della query SQL dinamica!',
        detail: 'In Oracle una singola istruzione passata a EXECUTE IMMEDIATE o OPEN ... FOR NON deve terminare con ";" dentro la stringa (refuso noto di Lez. 24 p. 11).',
        fix: 'Rimuovi ";" dall\'interno della stringa v_query.',
      });
    }
  }

  if (/^\s*FROM\s+(?:INT|INTEGER|NUMBER)\b/im.test(clean)) {
    findings.push({
      severity: 'error',
      ruleId: 'PLSQL_RESERVED_FROM',
      title: 'Variabile chiamata "FROM" (parola riservata SQL!)',
      detail: 'Bug celebre delle slide di Lez. 23 pp. 16–17: FROM è parola riservata.',
      fix: 'Rinomina la variabile in v_from oppure v_start.',
    });
  }
  if (/SUBSTR\s*\(\s*[^,]+,\s*(?!1\b)[A-Za-z_]\w*\s*,\s*[A-Za-z_]\w*\s*-\s*1\s*\)/i.test(clean)) {
    findings.push({
      severity: 'error',
      ruleId: 'PLSQL_SUBSTR_LEN_BUG',
      title: 'Bug lunghezza in SUBSTR(str, v_from, curpos - 1)!',
      detail: 'In Oracle il 3° parametro di SUBSTR è la LUNGHEZZA, non la posizione finale (refuso di Lez. 23 p. 16).',
      fix: 'Scrivi SUBSTR(str, v_from, curpos - v_from).',
    });
  }
  if (/\bIS\s+DECLARE\b/i.test(clean)) {
    findings.push({
      severity: 'warning',
      ruleId: 'PLSQL_IS_DECLARE',
      title: '"IS DECLARE" ridondante in PROCEDURE/FUNCTION',
      detail: 'In Oracle PL/SQL tra IS e BEGIN le variabili si dichiarano direttamente senza scrivere DECLARE.',
      fix: 'Scrivi solo IS seguito dalle dichiarazioni.',
    });
  }
  const reverseMatch = clean.match(/\bFOR\s+\w+\s+IN\s+REVERSE\s+(\d+)\s*\.\.\s*(\d+)/i);
  if (reverseMatch && parseInt(reverseMatch[1], 10) > parseInt(reverseMatch[2], 10)) {
    findings.push({
      severity: 'error',
      ruleId: 'PLSQL_REVERSE_BOUNDS',
      title: `FOR REVERSE ${reverseMatch[1]}..${reverseMatch[2]}: intervallo invertito!`,
      detail: 'In Oracle PL/SQL anche con REVERSE il limite inferiore va SEMPRE prima del superiore (Lez. 20 sl. 21).',
      fix: `Scrivi FOR ... IN REVERSE ${reverseMatch[2]}..${reverseMatch[1]} LOOP.`,
    });
  }
  if (/\bCREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\b/i.test(clean)) {
    if (!/\bRETURN\s+[^;]+;/i.test(clean.slice(clean.search(/\bBEGIN\b/i) >= 0 ? clean.search(/\bBEGIN\b/i) : 0))) {
      findings.push({
        severity: 'error',
        ruleId: 'PLSQL_FUNC_NO_RETURN',
        title: 'Manca l\'istruzione RETURN nel corpo della FUNCTION!',
        detail: 'Ogni funzione PL/SQL deve restituire un valore tramite RETURN (Lez. 21 sl. 11–12).',
        fix: 'Aggiungi RETURN <variabile_risultato>; prima di END;',
      });
    }
    const header = clean.slice(0, clean.search(/\bRETURN\b/i));
    if (/\b(?:OUT|IN\s+OUT)\b/i.test(header)) {
      findings.push({
        severity: 'error',
        ruleId: 'PLSQL_FUNC_OUT_PARAM',
        title: 'Parametro OUT / IN OUT in una FUNCTION!',
        detail: 'Le funzioni hanno solo parametri IN (Lez. 21 sl. 12); per parametri OUT usa PROCEDURE.',
        fix: 'Rimuovi OUT o trasforma in PROCEDURE se richiesto dalla traccia.',
      });
    }
  }
  const opens = [...clean.matchAll(/\bOPEN\s+([A-Za-z_]\w*)/gi)].map((m) => m[1].toUpperCase());
  const closes = new Set([...clean.matchAll(/\bCLOSE\s+([A-Za-z_]\w*)/gi)].map((m) => m[1].toUpperCase()));
  for (const cur of opens) {
    if (!closes.has(cur)) {
      findings.push({
        severity: 'error',
        ruleId: 'PLSQL_CURSOR_NOT_CLOSED',
        title: `Cursore "${cur}" aperto con OPEN ma mai chiuso con CLOSE!`,
        detail: 'Ogni cursore aperto esplicitamente va chiuso con CLOSE per liberare il buffer (Lez. 21 & 24).',
        fix: `Aggiungi CLOSE ${cur}; dopo END LOOP;`,
      });
    }
  }
  if (opens.length > 0 && !/%NOTFOUND\b/i.test(clean)) {
    findings.push({
      severity: 'error',
      ruleId: 'PLSQL_MISSING_NOTFOUND',
      title: 'Cursore aperto con OPEN/FETCH ma manca EXIT WHEN cur%NOTFOUND!',
      detail: 'Senza EXIT WHEN <cursore>%NOTFOUND il ciclo sul cursore diventa infinito.',
      fix: 'Inserisci EXIT WHEN <cursore>%NOTFOUND; subito dopo FETCH.',
    });
  }
  if (/(?:=|<>|!=)\s*NULL\b/i.test(clean)) {
    findings.push({ severity: 'error', ruleId: 'PLSQL_EQ_NULL', title: 'Usa IS NULL / IS NOT NULL (mai = NULL)', detail: 'Confronto con = NULL è sempre UNKNOWN.', fix: 'Sostituisci con IS NULL / IS NOT NULL.' });
  }

  const extraNon7 = new Set();
  for (const m of clean.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)) {
    const fn = m[1].toUpperCase();
    if (SLIDE_EXTRA_STRING_FUNCS.has(fn) && !ALLOWED_STRING_FUNCS_2026.has(fn)) {
      extraNon7.add(fn);
    }
  }
  if (extraNon7.size > 0 && exercise?.hasAllowedFuncsBox) {
    findings.push({
      severity: 'warning',
      ruleId: 'PLSQL_OUTSIDE_7_FUNCS',
      title: `Funzione fuori dal riquadro delle 7 ammesse: ${[...extraNon7].join(', ')}`,
      detail: 'Il riquadro della traccia ammette senza accordo solo: INSTR(), SUBSTR(), CONCAT(), LENGTH(), LTRIM(), RTRIM(), TRIM().',
      fix: 'Verifica se puoi farne a meno o segnala al docente prima di usarla.',
    });
  }

  checkSchemaCoherence(code, schema, findings);
  return findings;
}

export function runSangiovanniLinter({ exerciseType, code, exercise, schema, restructuringState }) {
  let findings = [];
  switch (exerciseType) {
    case 'AR':
      findings = lintAR(code || '', exercise);
      break;
    case 'SQL':
      findings = lintSQL(code || '', exercise, schema);
      break;
    case 'VINCOLI':
      findings = lintVincoli(code || '', exercise, schema);
      break;
    case 'RISTRUTTURAZIONE':
      findings = lintRistrutturazione(code || '', exercise, restructuringState);
      break;
    case 'TRIGGER':
      findings = lintTrigger(code || '', exercise, schema);
      break;
    case 'SQL_DINAMICO':
      findings = lintPLSQL(code || '', exercise, schema, true);
      break;
    case 'PLSQL':
      findings = lintPLSQL(code || '', exercise, schema, false);
      break;
    default:
      findings = [];
  }

  const criticalAi = findings.filter((f) => f.severity === 'critical_ai').length;
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warning').length;

  let score = 100;
  score -= criticalAi * 35;
  score -= errors * 18;
  score -= warnings * 6;
  score = Math.max(0, score);

  if (findings.length === 0 && (code || restructuringState?.logicalSchemaText || '').trim().length > 0) {
    findings.push({
      severity: 'ok',
      ruleId: 'ALL_CLEAN',
      title: 'Nessuna violazione Anti-AI o di coerenza rilevata!',
      detail: 'Sintassi, costrutti e riferimenti allo schema risultano coerenti con le lezioni della Prof. Sangiovanni.',
      fix: 'Confronta ora la logica con la soluzione passo-passo o chiedi una verifica al Tutor Antigravity.',
    });
  }

  return {
    score,
    summary: { criticalAi, errors, warnings },
    findings,
  };
}
