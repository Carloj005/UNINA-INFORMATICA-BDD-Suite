// Pure client-side prompt builder & AI output sanitizer/validator.
// Zero Node/Express/fs dependencies: works identically on Desktop (Tauri v2), PWA, and Node tests.
// Embeds the closed syllabus rules directly so ANY AI provider (agy, claude, codex, opencode,
// gemini CLI, Ollama, LM Studio, BYOK cloud, or manual Copy Prompt) stays 100% grounded.

import { runSangiovanniLinter } from './linter.mjs';
import { executeSqlSandbox } from './sqlSandbox.mjs';
import { compileAndExecuteAR } from './arCompiler.mjs';

export const CLOSED_SYLLABUS_RULES = `### SYLLABUS CHIUSO (Basi di Dati I — Prof. Mara Sangiovanni, DIETI UNINA):
- AR: USA SOLO σ, π, ρ_{Nuovo ← Vecchio}, ∪, ∩, \\ (MAI -), ×, ⋈_θ, ⋈, ⟕, ⟖, ⟗, (<attr>) ℱ_{COUNT|SUM|AVG|MIN|MAX}(r) (MAI γ), assegnamento ← (MAI :=). VIETATO ÷ (divisione: per "TUTTI" usa × + doppia differenza \\), VIETATI conteggi innestati. Commenta ogni passo e verifica compatibilità di schema su ∪/∩/\\.
- SQL: USA SOLO SELECT [DISTINCT], FROM, JOIN/LEFT/RIGHT/FULL OUTER JOIN, WHERE, GROUP BY, HAVING, ORDER BY, UNION/INTERSECT/EXCEPT (MAI MINUS), CREATE VIEW, subquery SOLO in FROM/WHERE/HAVING, IN/NOT IN/EXISTS/NOT EXISTS/ANY/ALL, LIKE, BETWEEN, IS [NOT] NULL, UPPER/LOWER. VIETATI: WITH (CTE), subquery in SELECT/GROUP BY, Window Functions (OVER/RANK/ROW_NUMBER), CASE WHEN, LIMIT/ROWNUM/FETCH FIRST/TOP, COALESCE, TO_CHAR.
- VINCOLI: Dichiara SEMPRE la tipologia tra DOMINIO / ENNUPLA / INTRARELAZIONALE / INTERRELAZIONALE. Usa IS [NOT] NULL (MAI = NULL), implicazione (NOT P) OR Q, SELECT 1 dentro NOT EXISTS.
- RISTRUTTURAZIONE UML: 3 strategie (S1 verso il basso SOLO per totale/disgiunta; S2 verso l'alto con Tipo + vincoli NULL/NOT NULL; S3 associazioni 1–0..1 con vincoli totalità/disgiunzione). Coerenza 1-a-1 tra diagramma ristrutturato, motivazioni e schema logico.
- TRIGGER & PL/SQL & SQL DINAMICO: Oracle PL/SQL puro (SYSDATE, RAISE_APPLICATION_ERROR(-20001,'...'), EXECUTE IMMEDIATE, SYS_REFCURSOR, OPEN cur FOR cmd, FETCH, EXIT WHEN cur%NOTFOUND, CLOSE cur, 7 funzioni stringa ammesse: INSTR/SUBSTR/CONCAT/LENGTH/LTRIM/RTRIM/TRIM). VIETATI: DBMS_SQL, LISTAGG, STRING_AGG, REGEXP_*, SPLIT_PART, BULK COLLECT, FORALL, COMPOUND TRIGGER, PRAGMA AUTONOMOUS_TRANSACTION, dialetto PostgreSQL ($$, RETURNS TRIGGER, RAISE EXCEPTION), né ";" finale dentro cmd.`;

function formatNumberedCode(raw = '') {
  const txt = String(raw || '');
  if (!txt.trim()) return '';
  return txt
    .split('\n')
    .map((line, idx) => `${String(idx + 1).padStart(2, ' ')} | ${line}`)
    .join('\n');
}

export const TUTOR_ACTIONS_PROTOCOL = `### PROTOCOLLO AZIONI AUTOMATICHE NELLA SUITE (OBBLIGATORIO USARLE QUANDO UTILE!):
Puoi interagire DIRETTAMENTE e AUTOMATICAMENTE con tutta l'applicazione appendendo alla FINE della tua risposta un singolo blocco XML <tutor_actions>[...]</tutor_actions> contenente un array JSON valido di azioni. Il testo prima del blocco viene mostrato allo studente; il blocco viene eseguito subito e nascosto.
Azioni disponibili (usa SOLO quelle realmente utili in questo turno, senza esagerare):
1. Salvare o aggiornare un appunto nel Quaderno Appunti Personali dello studente (trucco, regola chiave, trappola che sbaglia spesso):
   {"type":"add_note","topic":"AR|SQL|VINCOLI|RISTRUTTURAZIONE|TRIGGER|PLSQL|SQL_DINAMICO|GENERALE","title":"Titolo breve e chiaro","content":"Regola/trucco concreto in Markdown (2-6 righe)","pinned":false}
2. Registrare un errore concettuale/Anti-AI nel Registro Errori dello studente:
   {"type":"log_error","title":"Descrizione breve dell'errore concettuale","fix":"Come evitarlo su carta all'esame","severity":"error"}
3. Chiudere un errore nel Registro quando lo studente dimostra di averlo finalmente corretto:
   {"type":"resolve_error","titleMatch":"parola chiave del titolo errore"}
4. Evidenziare e commentare RIGHE PRECISE nell'editor codice dello studente (usa i numeri di riga esatti " 1 | ..." letti sotto! Applica automaticamente il watermark AI):
   {"type":"annotate_editor","annotations":[{"line":7,"severity":"error|warn|tip","message":"Spiegazione breve e precisa su cosa correggere su questa riga"}]}
5. Inserire nell'editor uno SCHELETRO GUIDATO CON TODO (SOLO se lo studente è completamente bloccato o chiede come impostarlo; MAI scrivere la soluzione finale, DEVE contenere TODO / ...; applica automaticamente il watermark AI):
   {"type":"insert_skeleton","code":"-- Passo 1: TODO...\nS1 ← ...","reason":"Impostazione guidata senza spoiler"}
6. Marcare l'esercizio come Da rivedere o alzare il numero di varianti autonome richieste sullo step (da 1 a 2 se lo studente vacilla su concetti chiave — MAI abbassare sotto 1):
   {"type":"set_exercise_status","status":"needs_review","reason":"Motivo concreto"}
   {"type":"set_step_requirement","requiredCleanVariants":2,"reason":"Serve consolidare il pattern con 2 prove pulite di fila"}
7. Generare AUTOMATICAMENTE una nuova Variante AI mirata sull'errore esatto (usa questa azione SOLO quando lo studente ha appena completato un esercizio con aiuto AI/errori oppure quando serve subito un recupero mirato su un singolo pattern):
   {"type":"generate_variant","focusPatterns":["Pattern preciso"],"focusNote":"Cosa allenare nella variante","difficulty":"base|esame|30L"}
8. Aggiornare le Missioni di Oggi / Sintesi Coach / Priorità Stanza / Suggerire uno step preciso (soprattutto in modalità coach_plan o chat globale):
   {"type":"set_missions","missions":[{"title":"...","reason":"...","topic":"AR","targetStepId":"m2-lab-3","priority":"alta"}]}
   {"type":"add_mission","title":"...","reason":"...","topic":"AR","targetStepId":"m2-lab-3","priority":"alta"}
   {"type":"set_room_priority","roomId":"M2","level":"urgente|normale|consolidato","note":"..."}
   {"type":"update_coach_summary","headline":"Sintesi motivante e severa in 1 frase","recommendedPlan":"14d"}
   {"type":"navigate_step","stepId":"m2-lab-3","reason":"..."}

REGOLE CRITICHE SULLE AZIONI:
- Se nello svolgimento ci sono errori su righe precise (es. riga 7), USA SEMPRE "annotate_editor" così lo studente vede il commento direttamente accanto al codice!
- Se individui un errore concettuale ricorrente o un trucco che gli farebbe guadagnare punti all'esame, USA "add_note" e/o "log_error".
- NON usare "generate_variant" mentre lo studente sta ancora chiedendo un semplice chiarimento a metà svolgimento, a meno che non abbia già chiuso l'esercizio con watermark AI o chieda esplicitamente un nuovo esercizio.
- Il JSON dentro <tutor_actions> DEVE essere rigorosamente valido (doppi apici, nessun commento, nessuna virgola finale).`;

export function buildTutorPrompt({
  exam,
  exercise,
  userAnswer,
  linterResult,
  compilerSummary,
  continuityContext,
  mode,
  question,
  imagePath,
  restructuringState,
  availableRoomsSummary,
}) {
  const schemaText = (exam?.schema || [])
    .map((t) => `- ${t.name}(${t.columns.map((c) => (c.pk ? `__${c.name}__` : c.name)).join(', ')})`)
    .join('\n');

  const linterSummary = (linterResult?.findings || [])
    .map((f) => `- [${f.severity.toUpperCase()}] ${f.title}: ${f.detail}`)
    .join('\n');

  const modeInstructions = {
    grade:
      'MODALITÀ: Correggi lo svolgimento in modo severo, rigoroso ed esatto secondo il corso di Basi di Dati I UNINA (voto stimato, audit Anti-AI, audit di coerenza con lo schema, errori riga per riga). USA "annotate_editor" sulle righe sbagliate, "log_error" per errori concettuali seri, "add_note" per salvare una regola personale utile. OBBLIGATORIO: chiudi SEMPRE con "Verdetto Autonomia 30L" citando watermark AI, errori logici e compilazioni. Se c\'è watermark AI, spoiler o errori sopra soglia, VIETA di passare avanti anche se il codice finale gira: se ha completato la fase di studio, puoi anche lanciare "generate_variant" mirato (e alzare "set_step_requirement" a 2 se ha faticato molto).',
    hint:
      'MODALITÀ: Indizio socratico breve (3-4 righe max) SENZA MAI scrivere la query/formula/codice finale. Se c\'è un errore preciso su una riga dell\'editor, usa "annotate_editor" con un indizio su quella riga (o "insert_skeleton" con TODO solo se l\'editor è vuoto o bloccato). Ricorda in 1 riga che questo aiuto imprime il watermark AI e richiederà poi una verifica autonoma pulita.',
    explain:
      'MODALITÀ: Spiega con rigore e chiarezza il meccanismo concettuale usando SOLO i costrutti del corso, senza regalare la soluzione completa. Salva una scheda sintetica riutilizzabile nel Quaderno Appunti con "add_note". Ricorda che dopo la fase di studio servirà superare la Prova Autonoma 30L.',
    paper_photo: imagePath
      ? `MODALITÀ: Revisione foto foglio cartaceo. Analizza visivamente l'immagine salvata in: ${imagePath}\nTrascrivi brevemente ciò che ha scritto/disegnato lo studente sul foglio, verifica coerenza (disegno ↔ schema logico, PK sottolineate, FK, vincoli, simboli AR o sintassi PL/SQL), assegna voto stimato e registra eventuali errori/appunti tramite <tutor_actions>.`
      : 'MODALITÀ: Revisione foto foglio cartaceo. Analizza visivamente l\'immagine allegata, trascrivi brevemente ciò che ha scritto/disegnato lo studente sul foglio, verifica coerenza (disegno ↔ schema logico, PK sottolineate, FK, vincoli, simboli AR o sintassi PL/SQL), assegna voto stimato e registra eventuali errori/appunti tramite <tutor_actions>.',
    ask: `MODALITÀ: Rispondi in continuità diretta alla domanda di follow-up dello studente in italiano chiaro, diretto e severo (syllabus chiuso UNINA). Usa le azioni automatiche (<tutor_actions>) quando pertinente (es. annota righe se chiedi di un bug, salva un appunto se emergono regole utili, genera variante mirata se te lo chiede o se ha appena chiuso una fase assistita, aggiorna missioni se chiede cosa studiare).\nDomanda attuale dello studente: ${question || ''}`,
    coach_plan: `MODALITÀ: Sei il Personal Coach 30L dell'intera suite! Analizza tutto il profilo dello studente (step completati, errori aperti, watermark AI, esercizi Da rivedere, simulazioni, appunti già presenti). Scrivi un briefing diretto, severo e concreto (massimo 12 righe) su cosa sta andando bene, quali lacune urgenti vanno chiuse prima dell'esame scritto su carta e cosa fare OGGI. OBBLIGATORIO: emetti in <tutor_actions> un set aggiornato di 3–5 "set_missions" ordinate per urgenza (usando gli stepId reali dall'elenco stanze sotto), "update_coach_summary", eventuali "set_room_priority" e 1–2 "add_note" ad alto impatto sui suoi errori ricorrenti.\nRichiesta dello studente (se presente): ${question || 'Aggiorna il mio piano di oggi e le priorità di studio.'}`,
  };

  let restructBlock = '';
  if (
    restructuringState &&
    (restructuringState.hierarchies?.length ||
      restructuringState.motivations ||
      restructuringState.logicalSchemaText)
  ) {
    restructBlock =
      '\n### Scelte nel Wizard di Ristrutturazione dello studente:\n' +
      (restructuringState.hierarchies || [])
        .map(
          (h) =>
            `- Gerarchia ${h.parent} ← (${h.children.join(', ')}): tipo=${h.kind}, strategia=${h.strategy}, vincoli="${h.constraints || ''}"`,
        )
        .join('\n') +
      `\n- Motivazioni scritte: ${restructuringState.motivations || '(vuote)'}\n` +
      `- Schema logico scritto (numerato per riga):\n\`\`\`\n${formatNumberedCode(restructuringState.logicalSchemaText) || '(vuoto)'}\n\`\`\`\n`;
  }

  const noToolsHint =
    mode === 'paper_photo' && imagePath
      ? 'Leggi SOLO il file immagine indicato sotto; NON esplorare altri file del disco (hai già tutto il syllabus chiuso e il contesto completo in questo prompt).'
      : 'NON invocare tool di lettura file o comandi shell (hai già tutto il syllabus chiuso e l\'intero contesto d\'esame, memoria studente, appunti e protocollo azioni in questo prompt). Rispondi direttamente in un solo turno.';

  const numberedAnswer = formatNumberedCode(userAnswer);

  return [
    'Sei un Coach severo, esigente e rigoroso per l\'esame scritto di Basi di Dati I (Prof.ssa Mara Sangiovanni, DIETI UNINA). Applica tassativamente il syllabus chiuso qui sotto (zero costrutti fuori programma/Anti-AI). Rispondi sempre in italiano chiaro, naturale e diretto (mai complimenti facili quando c\'è watermark AI). All\'esame scritto lo studente sarà solo con carta e penna: niente compilatore e niente AI.',
    noToolsHint,
    '',
    CLOSED_SYLLABUS_RULES,
    '',
    TUTOR_ACTIONS_PROTOCOL,
    '',
    modeInstructions[mode] || modeInstructions.grade,
    '',
    continuityContext || '',
    availableRoomsSummary
      ? `\n### Mappa Stanze & Step Academy Disponibili (per targetStepId / roomId):\n${availableRoomsSummary}`
      : '',
    exam ? `\n### Contesto Traccia: ${exam.title} (${exam.realDate || ''})` : '',
    exam?.domainSummary ? `Dominio: ${exam.domainSummary}` : '',
    schemaText ? `Schema Relazionale:\n${schemaText}` : '',
    exercise?.hasAllowedFuncsBox
      ? 'Funzioni ammesse Seconda Parte: INSTR(), SUBSTR(), CONCAT(), LENGTH(), LTRIM(), RTRIM(), TRIM().'
      : '',
    exercise
      ? `\n### Esercizio ${exercise.number || ''} [${exercise.type || ''}] (${exercise.points || '?'} punti)\n${exercise.prompt || ''}`
      : '',
    exercise?.umlSpec ? `Class Diagram originale: ${exercise.umlSpec.summary}` : '',
    numberedAnswer
      ? `\n### Svolgimento ATTUALE dello studente (con numeri di riga esatti per annotate_editor):\n\`\`\`\n${numberedAnswer}\n\`\`\``
      : imagePath
        ? `\n### Foto foglio allegata: ${imagePath}`
        : '',
    restructBlock,
    compilerSummary
      ? `\n### Esito Compilatore Locale Automatico sullo Svolgimento Attuale:\n${compilerSummary}`
      : '',
    linterSummary ? `\n### Diagnostica Linter Locale Anti-Bocciatura:\n${linterSummary}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildGeneratorPrompt({ kind, exerciseType, format, difficulty, topic, focusContext }) {
  const diffLabel =
    {
      base: 'Base/Intermedio (ottimo per consolidare i pattern fondamentali prima di una simulazione completa)',
      esame: 'Livello Esame Reale UNINA (identico per difficoltà, sottigliezze e numero di tabelle alle tracce 2024–2026)',
      '30L': 'Livello 30 e Lode (casi limite su NULL, pari merito, doppia negazione, vincoli interrelazionali e controlli multipli)',
    }[difficulty] || 'Livello Esame Reale UNINA';

  const topicHint = topic?.trim()
    ? `Dominio richiesto dallo studente: "${topic.trim()}".`
    : 'Scegli un dominio originale e realistico diverso da quelli già usciti (es. Aeroporti/Voli, Palestre/Corsi, Musei/Mostre, Car Sharing, Clinica Veterinaria, Concerti/Biglietteria, Logistica Portuale, Azienda Agricola Smart, Hotel/Prenotazioni, Ristorazione/Consegne, Università/Tesi, Trasporto Ferroviario).';

  const focusBlock = focusContext
    ? `\nCONTESTO ALLENAMENTO MIRATO (OBBLIGATORIO RISPETTARE ARGOMENTO E LIVELLO):
- Lo studente si sta allenando sullo step guidato: "${focusContext.stepTitle || ''}".
- Esercizio di partenza: "${focusContext.exerciseTitle || ''}".
- Pattern / tecniche ESATTE da allenare: ${(focusContext.patterns || []).join(', ') || exerciseType}.
- Esempio di traccia di riferimento (NON copiare lo stesso dominio, cambia completamente contesto/tabelle ma mantieni la STESSA difficoltà e gli STESSI costrutti!): "${String(focusContext.samplePrompt || '').slice(0, 420)}".
${focusContext.excludeDomains?.length ? `- Evita questi domini già usati in questa stanza: ${focusContext.excludeDomains.join(', ')}.` : ''}\n`
    : '';

  const exerciseBlueprint =
    kind === 'exercise'
      ? `Genera ESATTAMENTE 1 esercizio di tipo "${exerciseType}" (con uno schema relazionale coerente di 4–6 tabelle).`
      : format === 'SOLO_PRIMA'
        ? 'Genera una PRIMA PARTE completa (4 esercizi: ex1 AR [8pt], ex2 SQL [8pt], ex3 VINCOLI 4-5 punti [7pt], ex4 RISTRUTTURAZIONE UML [8pt]) su uno schema condiviso di 5–7 tabelle.'
        : format === 'SOLO_SECONDA'
          ? 'Genera una SECONDA PARTE completa (3 esercizi: ex1 TRIGGER [10pt], ex2 PLSQL procedura/funzione con cursore [10pt], ex3 SQL_DINAMICO obbligatorio [12pt]) su uno schema condiviso di 5–7 tabelle, con riquadro 7 funzioni ammesse.'
          : format === 'SDOPPIATO_4H'
            ? 'Genera un APPELLO COMPLETO SDOPPIATO 4 ORE (7 esercizi: ex1 AR [8pt], ex2 SQL [8pt], ex3 VINCOLI 5 punti [7pt], ex4 RISTRUTTURAZIONE UML [8pt], ex5 TRIGGER semplice [7pt], ex6 TRIGGER complesso [12pt], ex7 SQL_DINAMICO o PLSQL [12pt]) su uno schema condiviso di 6–8 tabelle.'
            : 'Genera un APPELLO COMPLETO COMPATTO 2,5 ORE (6 esercizi: ex1 AR [6pt], ex2 SQL [6pt], ex3 VINCOLI 4 punti [5pt], ex4 RISTRUTTURAZIONE UML [6pt], ex5 TRIGGER [6pt], ex6 SQL_DINAMICO obbligatorio [6pt]) su uno schema condiviso di 5–7 tabelle.';

  return `Sei un generatore d'esame rigoroso calibrato sul corso di Basi di Dati I (Prof.ssa Mara Sangiovanni, DIETI, UNINA). Devi generare materiale d'esame NUOVO, realistico, rigorosamente fedele al syllabus chiuso qui sotto.
IMPORTANTE PER VELOCITÀ: NON eseguire alcuna chiamata a tool, NON leggere file del disco. Rispondi IMMEDIATAMENTE in un singolo turno SOLO con l'oggetto JSON richiesto.

${exerciseBlueprint}
Difficoltà: ${diffLabel}
${topicHint}${focusBlock}

${CLOSED_SYLLABUS_RULES}

REGOLE AGGIUNTIVE PER L'OUTPUT JSON:
- RISTRUTTURAZIONE: Il diagramma originale deve avere almeno 1 gerarchia e 1 associazione M:N o ricorsiva. Includi in umlSpec sia "originalMermaid" (classDiagram UML originale con frecce <|-- di ereditarietà!) sia "referenceMermaid" (ristrutturato SENZA ereditarietà!). Nomi classi in Mermaid SENZA accenti né spazi!
- SE C'È UN ESERCIZIO DI TIPO "SQL" O "AR": devi SEMPRE includere "sqlSandboxSeed" (valido SQLite: CREATE TABLE per ogni tabella dello schema + 10–16 INSERT realistici che testano casi limite, NULL, negazioni e producono almeno 1–3 righe di risultato!). Per tipo "SQL" includi anche "referenceSql" (query SQLite-compatibile 100% stile Sangiovanni con CREATE VIEW + SELECT finale, senza funzioni Oracle non supportate). Usa solo nomi di persona/enti fittizi nei dati di test.

RISPONDI ESCLUSIVAMENTE CON UN SINGOLO OGGETTO JSON VALIDO (senza testo prima o dopo, niente commenti fuori dal JSON) con questa struttura esatta:
{
  "title": "Simulazione AI — <Nome Dominio>",
  "domainName": "<Nome breve dominio>",
  "domainSummary": "<Descrizione chiara in italiano del dominio come nelle tracce UNINA>",
  "format": "${kind === 'exercise' ? 'COMPLETO_2_5H' : format}",
  "durationMinutes": ${kind === 'exercise' ? 30 : format === 'SDOPPIATO_4H' ? 240 : format === 'COMPLETO_2_5H' ? 150 : 120},
  "hasAllowedFuncsBox": true,
  "schema": [
    {
      "name": "NOME_TABELLA",
      "columns": [
        { "name": "IdTab", "pk": true },
        { "name": "AttrFk", "fk": "ALTRA_TAB.Id" },
        { "name": "AttrParziale", "nullable": true }
      ]
    }
  ],
  "sqlSandboxSeed": "CREATE TABLE ...; INSERT INTO ...;",
  "exercises": [
    {
      "id": "ex1",
      "number": "01",
      "part": "PRIMA",
      "type": "AR | SQL | VINCOLI | RISTRUTTURAZIONE | TRIGGER | PLSQL | SQL_DINAMICO",
      "points": 6,
      "title": "<Titolo breve dell'esercizio>",
      "prompt": "<Testo completo della traccia in stile esame UNINA>",
      "patterns": ["Pattern 1", "Pattern 2"],
      "hasAllowedFuncsBox": true,
      "referenceSql": "<SOLO per type=SQL: query SQL di riferimento eseguibile su sqlSandboxSeed>",
      "umlSpec": {
        "summary": "<SOLO per type=RISTRUTTURAZIONE: descrizione testuale di tutte le classi, attributi, gerarchie e molteplicità>",
        "originalMermaid": "classDiagram\n  ...",
        "referenceMermaid": "classDiagram\n  ...",
        "mnCount": 2,
        "minTablesHint": 5,
        "hierarchies": [
          {
            "id": "h1",
            "parent": "NomePadre",
            "children": ["Figlio1", "Figlio2"],
            "recommendedKind": "totale/disgiunta",
            "recommendedStrategy": "S3_ASSOC",
            "hint": "Spiegazione sintetica della strategia consigliata"
          }
        ]
      },
      "rubric": [
        { "label": "Voce rubrica 1", "points": 3 },
        { "label": "Voce rubrica 2", "points": 3 }
      ],
      "solution": "<Soluzione completa in Markdown con blocchi di codice 100% stile Sangiovanni>"
    }
  ]
}`;
}

export function extractJsonObject(rawText) {
  const trimmed = String(rawText || '').trim();
  const unwrapped = trimmed
    .replace(/^```(?:json)?\s*\n/i, '')
    .replace(/\n```\s*$/i, '')
    .trim();
  try {
    return JSON.parse(unwrapped);
  } catch {
    const first = trimmed.indexOf('{');
    const last = trimmed.lastIndexOf('}');
    if (first >= 0 && last > first) {
      return JSON.parse(trimmed.slice(first, last + 1));
    }
    throw new Error('La risposta del modello non contiene un JSON valido.');
  }
}

export function buildGeneratedExamObject({
  parsed,
  kind,
  format = 'COMPLETO_2_5H',
  difficulty = 'esame',
  modelUsed,
  linkedStepId = null,
}) {
  if (!parsed || !Array.isArray(parsed.exercises) || parsed.exercises.length === 0) {
    throw new Error('Il JSON generato non contiene esercizi validi.');
  }

  const now = new Date();
  const examId = `ai-${now.getTime()}`;
  const dateStr = now.toLocaleDateString('it-IT', { day: '2-digit', month: 'short', year: 'numeric' });

  let sandboxVerified = false;
  let validSeed = parsed.sqlSandboxSeed || undefined;
  const sqlEx = parsed.exercises.find((e) => e.type === 'SQL' && e.referenceSql);
  const arEx = parsed.exercises.find((e) => e.type === 'AR' && e.solution);
  if (validSeed && sqlEx) {
    const check = executeSqlSandbox({
      ddlSeed: validSeed,
      referenceSql: sqlEx.referenceSql,
      userSql: sqlEx.referenceSql,
    });
    if (check.ok && (check.userResult?.rows?.length ?? 0) > 0) {
      sandboxVerified = true;
    } else {
      const ddlOnly = executeSqlSandbox({ ddlSeed: validSeed, referenceSql: null, userSql: 'SELECT 1 AS ok' });
      if (!ddlOnly.ok) validSeed = undefined;
    }
  } else if (validSeed && arEx) {
    const ddlOnly = executeSqlSandbox({ ddlSeed: validSeed, referenceSql: null, userSql: 'SELECT 1 AS ok' });
    if (!ddlOnly.ok) {
      validSeed = undefined;
    } else {
      const arCheck = compileAndExecuteAR({
        userCode: arEx.solution,
        referenceSolution: arEx.solution,
        ddlSeed: validSeed,
        schema: parsed.schema || [],
      });
      if (arCheck.ok && (arCheck.userResult?.rows?.length ?? 0) > 0) {
        sandboxVerified = true;
      }
    }
  }

  const sanitizedExercises = parsed.exercises.map((ex, idx) => {
    const blocks = [...String(ex.solution || '').matchAll(/```(?:sql|text)?\n([\s\S]*?)```/g)]
      .map((m) => m[1])
      .join('\n\n');
    const lint = runSangiovanniLinter({
      exerciseType: ex.type,
      code: blocks || ex.solution || '',
      exercise: ex,
      schema: parsed.schema || [],
    });
    return {
      id: ex.id || `ex${idx + 1}`,
      number: ex.number || String(idx + 1).padStart(2, '0'),
      part:
        ex.part === 'SECONDA' || ['TRIGGER', 'PLSQL', 'SQL_DINAMICO'].includes(ex.type)
          ? 'SECONDA'
          : 'PRIMA',
      type: ex.type,
      points: Number(ex.points) || 6,
      title: ex.title || `Esercizio ${idx + 1}`,
      prompt: ex.prompt || '',
      patterns: Array.isArray(ex.patterns) ? ex.patterns : [],
      hasAllowedFuncsBox: Boolean(ex.hasAllowedFuncsBox ?? true),
      referenceSql: ex.type === 'SQL' ? ex.referenceSql : undefined,
      umlSpec: ex.type === 'RISTRUTTURAZIONE' && ex.umlSpec ? ex.umlSpec : undefined,
      rubric:
        Array.isArray(ex.rubric) && ex.rubric.length > 0
          ? ex.rubric
          : [{ label: 'Correttezza e coerenza', points: Number(ex.points) || 6 }],
      solution: ex.solution || '',
      aiLintScore: lint.score,
    };
  });

  const modelLabel = modelUsed?.label || 'AI';
  const examObj = {
    id: examId,
    folder: 'AI-Generata',
    category: 'AI',
    title: parsed.title || `Traccia AI — ${parsed.domainName || 'Esercitazione'}`,
    realDate: `Generata ${dateStr}`,
    format: parsed.format || (kind === 'exercise' ? 'COMPLETO_2_5H' : format),
    durationMinutes: Number(parsed.durationMinutes) || (kind === 'exercise' ? 30 : 150),
    domainName: parsed.domainName || 'Dominio Generato AI',
    domainSummary: parsed.domainSummary || '',
    hasAllowedFuncsBox: true,
    generatedByAI: true,
    generatedKind: kind,
    generatedDifficulty: difficulty,
    generatedModelId: modelUsed?.id || 'default',
    generatedModelLabel: modelLabel,
    generatedAt: now.toISOString(),
    linkedStepId: linkedStepId || undefined,
    sandboxVerified,
    reuseBadge: `Generata da AI · Modello: ${modelLabel}${sandboxVerified ? ' · Sandbox SQL Verificata' : ''}`,
    schema: Array.isArray(parsed.schema) ? parsed.schema : [],
    sqlSandboxSeed: validSeed,
    exercises: sanitizedExercises,
  };

  return { exam: examObj, sandboxVerified };
}
