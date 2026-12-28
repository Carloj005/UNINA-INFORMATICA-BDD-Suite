// Percorso Guidato Interattivo in stile HackTheBox Academy / TryHackMe
// 100% calibrato sul syllabus chiuso della Prof. Mara Sangiovanni (Lez. 1-24 + 15 tracce 2022-2026)

export const GUIDED_ROOMS = [
  {
    id: 'M1',
    code: 'ROOM 01',
    title: 'Fondamenti Relazionali & Lettura Tracce',
    subtitle: 'Parti da zero: chiavi PK/FK, logica 3 valori (NULL), schema d\'esame in 3 minuti',
    examPart: 'Base Comune',
    playbookSlug: '01_PERCORSO_ZERO_A_30L',
    steps: [
      {
        id: 'm1-theory-1',
        kind: 'theory',
        title: 'Anatomia di uno Schema Relazionale d\'Esame (Lez. 6–7)',
        estimatedMin: 5,
        xp: 40,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 1', '14d': 'Giorno 1', '30d': 'Giorni 1–2' },
        content: `### Cosa ti troverai sempre in cima al foglio d'esame
All'inizio di ogni traccia della Prof. Mara Sangiovanni c'è uno **schema relazionale** con 4–8 tabelle. Saperlo leggere in 3 minuti senza errori vale già metà voto.

#### 1. Le 4 regole d'oro del Modello Relazionale
- **Insieme matematico**: una tabella (relazione) **non ammette righe duplicate** e l'ordine delle righe non conta.
- **Valori atomici (1NF)**: ogni cella contiene un solo valore elementare, mai liste separate da virgola.
- **Chiave Primaria (PK)**: attributo (o coppia/tripla) **sottolineato** che identifica univocamente ogni riga e **NON può mai essere NULL**.
- **Chiave Esterna (FK)**: collega due tabelle; deve avere lo **stesso dominio** della PK referenziata (es. \`RICOVERO.CF → PAZIENTE.CF\`).

#### 2. Logica a Tre Valori (TRUE, FALSE, UNKNOWN) — Trappola #1!
Il valore \`NULL\` significa *"sconosciuto / non esiste / non applicabile"*. Qualsiasi confronto con \`=\` o \`<>\` contro \`NULL\` produce **\`UNKNOWN\`** (mai TRUE!):

| Espressione | Risultato | Come scriverla correttamente |
| :--- | :--- | :--- |
| \`DataF = NULL\` | ❌ **UNKNOWN** (errore grave!) | ✅ \`DataF IS NULL\` |
| \`DataF <> NULL\` | ❌ **UNKNOWN** (errore grave!) | ✅ \`DataF IS NOT NULL\` |
| \`TRUE AND UNKNOWN\` | \`UNKNOWN\` | Usa \`IS [NOT] NULL\` esplicito |
| \`FALSE AND UNKNOWN\` | \`FALSE\` | — |
| \`TRUE OR UNKNOWN\` | \`TRUE\` | Fondamentale nelle implicazioni \`(NOT P) OR Q\` |

> **Regola di Coerenza Assoluta:** usa **sempre lo spelling esatto** della traccia, anche se contiene refusi originali (es. \`Affliazione\`, \`DataSol\`, \`IdPropr\`, \`IdF\`). Inventare nomi di colonne o cambiare ortografia fa perdere subito punti!`,
      },
      {
        id: 'm1-theory-2',
        kind: 'theory',
        title: 'Mappa delle 7 Tipologie d\'Esame & Regola Anti-AI',
        estimatedMin: 4,
        xp: 40,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 1', '14d': 'Giorno 1', '30d': 'Giorni 1–2' },
        content: `### Come è strutturato lo scritto della Prof. Mara Sangiovanni
Gli appelli reali 2022–2026 seguono due formati fissi: **Compatto 2,5 ore** (6 esercizi) oppure **Sdoppiato 4 ore** (1ª Parte 2h + 2ª Parte 2h, 7 esercizi).

\`\`\`mermaid
flowchart LR
  P1["1ª PARTE (2 ore)"] --> E1["Ex 1: Algebra Relazionale"]
  P1 --> E2["Ex 2: SQL Interrogazioni"]
  P1 --> E3["Ex 3: Vincoli & Assertion"]
  P1 --> E4["Ex 4: Ristrutturazione UML"]
  P2["2ª PARTE (2 ore)"] --> E5["Ex 5: Trigger Oracle PL/SQL"]
  P2 --> E6["Ex 6–7: Procedure / Cursori"]
  P2 --> E7["Ex 6–7: SQL Dinamico"]
\`\`\`

### Perché gli studenti che copiano da AI vengono bocciati
La docente conosce esattamente i costrutti estranei alle sue 24 lezioni. **Scrivere anche un solo costrutto della blacklist fa scattare immediatamente il sospetto AI:**
- ❌ **Algebra**: mai divisione \`÷\`, mai \`γ\`, mai \`-\` o \`:=\`.
- ❌ **SQL**: mai \`WITH\` (CTE), mai \`OVER()/RANK()/ROW_NUMBER()\`, mai \`CASE WHEN\`, mai \`LIMIT/ROWNUM\`, mai subquery in \`SELECT\` o \`GROUP BY\`.
- ❌ **PL/SQL & Trigger**: mai \`COMPOUND TRIGGER\`, mai \`DBMS_SQL\`, mai \`LISTAGG/REGEXP_*/SPLIT_PART\`, mai dialetto PostgreSQL (\`$$\`, \`RETURNS TRIGGER\`).

In questa suite il **Linter Anti-Bocciatura** controlla automaticamente ogni tua risposta prima ancora del Tutor!`,
      },
      {
        id: 'm1-quiz-1',
        kind: 'quiz',
        title: 'Checkpoint M1 — Verifica Fondamenti & NULL',
        estimatedMin: 3,
        xp: 60,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 1', '14d': 'Giorno 1', '30d': 'Giorni 1–2' },
        questions: [
          {
            id: 'q-m1-1',
            prompt: 'Nella tabella RICOVERO(CodiceR, DataI, DataF), DataF è un attributo parziale (ammette NULL se il ricovero è ancora in corso). Come filtri correttamente i ricoveri ancora in corso?',
            options: [
              'WHERE DataF = NULL',
              'WHERE DataF IS NULL',
              'WHERE NOT (DataF <> NULL)',
              'WHERE DataF = \'\'',
            ],
            correctIndex: 1,
            explanation: 'In logica a tre valori, qualsiasi confronto = NULL o <> NULL restituisce UNKNOWN. Si usa sempre IS NULL / IS NOT NULL (Lez. 7 & 11).',
          },
          {
            id: 'q-m1-2',
            prompt: 'Quale tra questi costrutti SQL è ESPLICITAMENTE VIETATO dalle slide della Prof. Mara Sangiovanni (Red Flag Anti-AI)?',
            options: [
              'CREATE VIEW NomeVista AS SELECT ...',
              'LEFT OUTER JOIN ... ON ...',
              'WITH cte AS (SELECT ...) SELECT * FROM cte',
              'WHERE costo >= ALL (SELECT costo FROM ...)',
            ],
            correctIndex: 2,
            explanation: 'Le CTE (WITH ...) non sono nel programma SQL-92 del corso: per spezzare query complesse la docente insegna esclusivamente CREATE VIEW (Lez. 16) o subquery in FROM.',
          },
          {
            id: 'q-m1-3',
            prompt: 'Una chiave esterna (Foreign Key) può contenere valori NULL?',
            options: [
              'No, mai: ha gli stessi vincoli della Primary Key',
              'Sì, a meno che l\'attributo FK non abbia vincolo NOT NULL o faccia parte della PK',
              'Solo se si usa ON DELETE CASCADE',
              'Solo in Oracle PL/SQL',
            ],
            correctIndex: 1,
            explanation: 'Una FK ammette NULL (es. relazione opzionale 0..1) finché non è dichiarata NOT NULL oppure inclusa nella chiave primaria della tabella.',
          },
        ],
      },
    ],
  },

  {
    id: 'M2',
    code: 'ROOM 02',
    title: 'Esercizio 01 — Algebra Relazionale',
    subtitle: 'Simboli ufficiali, negazione (\\), self-join, aggregazioni ℱ e "TUTTI" senza divisione ÷',
    examPart: 'Prima Parte (5–8 pt)',
    playbookSlug: '02_PLAYBOOK_ESERCIZIO_1_ALGEBRA',
    steps: [
      {
        id: 'm2-theory-1',
        kind: 'theory',
        title: 'Operatori Ammessi & I 4 Pattern che Risolvono il 95% delle Tracce',
        estimatedMin: 6,
        xp: 50,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 1', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
        content: `### Simboli Esatti della Prof. Mara Sangiovanni (Lez. 12–15)
Usa la **Tastiera AR** integrata nell'editor per non sbagliare mai un simbolo:
- Selezione: \`σ_{condizione}(R)\` — **sempre PRIMA di \`π\`** quando filtri attributi che poi proietti via!
- Proiezione: \`π_{A1, A2}(R)\` (elimina automaticamente i duplicati).
- Rinomina: \`ρ_{Nuovo ← Vecchio}(R)\` oppure \`ρ_{NuovaTab(A1, A2)}(R)\`.
- Insiemi (richiedono **stesso schema**!): unione \`∪\`, intersezione \`∩\`, differenza **\`\\\`** *(MAI \`-\`!)*.
- Join: \`⋈_θ\` (theta-join), \`⋈\` (naturale), \`⟕_θ\` (left outer join, fondamentale quando devi contare anche gli **0**!).
- Aggregazione: **\`(AttrGruppo) ℱ_{COUNT|SUM|AVG|MIN|MAX(Attr)}(R)\`** *(MAI \`γ\`! Per tutta la relazione usa \`() ℱ_...\`)*.
- Assegnamento passo intermedio: **\`Temp ← ...\`** *(MAI \`:=\`!)*.

### I 4 Scheletri Universali da Memorizzare
1. **MAI / Nessuno (Logica Negata):**
   \`Ris ← Tutti \\ ChiViola\`
2. **Almeno 2 / Esattamente 1 (Self-Join senza conteggi):**
   \`R2 ← ρ_{id2 ← id, attr2 ← attr}(R)\` → \`AlmenoDue ← π_{id}(R ⋈_{id = id2 AND attr <> attr2} R2)\` → per "solo 1": \`Tutti \\ AlmenoDue\`.
3. **TUTTI (SENZA divisione \`÷\` — Lez. 14 sl. 28–29!):**
   - \`Ideale ← π_{A}(R_A) × π_{B}(R_B)\`
   - \`Mancanti ← Ideale \\ π_{A, B}(Realtà)\`
   - \`Ris ← π_{A}(R_A) \\ π_{A}(Mancanti)\`
4. **Massimo per Gruppo (2 passi — MAI \`MAX(COUNT(...))\` annidato!):**
   - Passo 1: \`Conteggi ← ρ_{Conteggi(G, X, Cnt)}((G, X) ℱ_{COUNT(id)}(R))\`
   - Passo 2: \`MaxPerG ← ρ_{MaxPerG(G, MaxCnt)}((G) ℱ_{MAX(Cnt)}(Conteggi))\`
   - Passo 3: \`Ris ← π_{G, X}(Conteggi ⋈_{Conteggi.G = MaxPerG.G AND Conteggi.Cnt = MaxPerG.MaxCnt} MaxPerG)\`

> **Regola d'oro Lez. 15:** *"NULL conta 0; i FALSE contano 1!"* e **commenta sempre** ogni passaggio \`-- 1) ...\`!`,
      },
      {
        id: 'm2-quiz-1',
        kind: 'quiz',
        title: 'Checkpoint M2 — Trappole Classiche di Algebra Relazionale',
        estimatedMin: 3,
        xp: 60,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 1', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
        questions: [
          {
            id: 'q-m2-1',
            prompt: 'La traccia chiede: "gli studenti che hanno superato TUTTI i corsi del 1° anno". Come lo svolgi allo scritto?',
            options: [
              'Uso l\'operatore di divisione ÷: Esami ÷ CorsiAnno1',
              'Prodotto cartesiano Ideale ← Studenti × CorsiAnno1, poi doppia differenza \\ (Mancanti e Ris)',
              'Uso γ_{Matricola, COUNT(CodCorso)}(Esami)',
              'Uso una differenza semplice con il segno meno (-)',
            ],
            correctIndex: 1,
            explanation: 'La divisione ÷ è ESPLICITAMENTE esclusa dal programma (Lez. 14 sl. 28–29): "TUTTI" si scrive sempre con prodotto cartesiano × + doppia differenza \\.',
          },
          {
            id: 'q-m2-2',
            prompt: 'Devi contare quanti esami ha sostenuto ogni studente, INCLUDENDO con 0 chi non ne ha sostenuto nessuno. Quale join metti dentro ℱ_{COUNT(CodCorso)}?',
            options: [
              'Join naturale ⋈ tra STUDENTE ed ESAME',
              'Prodotto cartesiano × tra STUDENTE ed ESAME',
              'Left Outer Join ⟕ tra STUDENTE (a sinistra) ed ESAME (a destra)',
              'Intersezione ∩',
            ],
            correctIndex: 2,
            explanation: 'Con il Left Outer Join ⟕ gli studenti senza esami restano con CodCorso = NULL, e poiché in AR "NULL conta 0", COUNT(CodCorso) restituisce 0!',
          },
          {
            id: 'q-m2-3',
            prompt: 'Quale delle seguenti espressioni è VIETATA perché contiene un\'aggregazione annidata?',
            options: [
              'Cont ← ρ_{Cont(Anno, Cnt)}((Anno) ℱ_{COUNT(Id)}(R))',
              '() ℱ_{MAX(COUNT(Id))}(R)',
              '() ℱ_{MAX(Cnt)}(Cont)',
              'R2 ← ρ_{Id2 ← Id}(R)',
            ],
            correctIndex: 1,
            explanation: 'Non si può mai scrivere MAX(COUNT(...)) in un solo passo: occorre prima calcolare il conteggio con ℱ, rinominare la colonna con ρ, e poi applicare un secondo ℱ_{MAX(...)}.',
          },
        ],
      },
      {
        id: 'm2-lab-1',
        kind: 'lab',
        title: 'Lab Base 1: Selezione, Proiezione e Join con Rinomina',
        exerciseKey: 'lab-ar-progressivo:ex1',
        estimatedMin: 8,
        xp: 80,
        difficulty: 'Base',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 1', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
      },
      {
        id: 'm2-lab-2',
        kind: 'lab',
        title: 'Lab Base 2: Logica Negata (\\) — Mai / Nessuno',
        exerciseKey: 'lab-ar-progressivo:ex4',
        estimatedMin: 10,
        xp: 90,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 1', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
      },
      {
        id: 'm2-lab-3',
        kind: 'lab',
        title: 'Lab Intermedio: Self-Join ("Almeno 2" e "Esattamente 1")',
        exerciseKey: 'lab-ar-progressivo:ex6',
        estimatedMin: 12,
        xp: 100,
        difficulty: 'Intermedio',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 1', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
      },
      {
        id: 'm2-lab-4',
        kind: 'lab',
        title: 'Lab Intermedio: Left Outer Join ⟕ + Aggregazione ℱ_{COUNT}',
        exerciseKey: 'lab-ar-progressivo:ex7',
        estimatedMin: 12,
        xp: 100,
        difficulty: 'Intermedio',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
      },
      {
        id: 'm2-lab-5',
        kind: 'lab',
        title: 'Lab Chiave: Pattern "TUTTI" senza divisione ÷ (× + doppia \\)',
        exerciseKey: 'lab-ar-progressivo:ex9',
        estimatedMin: 15,
        xp: 120,
        difficulty: 'Esame',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
      },
      {
        id: 'm2-lab-6',
        kind: 'lab',
        title: 'Esame Reale (09-01-2024): Self-Join su Accertamenti',
        exerciseKey: '09-01-2024:ex1',
        estimatedMin: 15,
        xp: 120,
        difficulty: 'Esame',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
      },
      {
        id: 'm2-lab-7',
        kind: 'lab',
        title: 'Esame Reale (22-06-2026): Negazione + ℱ_{COUNT} con ⟕',
        exerciseKey: '22-06-2026:ex1',
        estimatedMin: 18,
        xp: 140,
        difficulty: '30L',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
      },
      {
        id: 'm2-lab-8',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Aeroporto): Passeggeri su TUTTI i Voli Lufthansa',
        exerciseKey: 'sim-01-aeroporto:ex1',
        estimatedMin: 18,
        xp: 140,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
      },
      {
        id: 'm2-lab-9',
        kind: 'lab',
        title: 'Lab Avanzato: Combinato AR Stile 2026 (Negazione + ℱ + ⟕)',
        exerciseKey: 'lab-ar-progressivo:ex10',
        estimatedMin: 18,
        xp: 140,
        difficulty: '30L',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
      },
      {
        id: 'm2-lab-10',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Musei): Opere in Almeno 2 Mostre dello Stesso Museo',
        exerciseKey: 'sim-06-musei-mostre:ex1',
        estimatedMin: 16,
        xp: 140,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 2–3', '30d': 'Giorni 3–7' },
      },
    ],
  },

  {
    id: 'M3',
    code: 'ROOM 03',
    title: 'Esercizio 02 — SQL Interrogazioni & Sandbox Live',
    subtitle: 'CREATE VIEW, GROUP BY/HAVING, subquery correlate, pari merito >= ALL e test dal vivo in SQLite',
    examPart: 'Prima Parte (5–9 pt)',
    playbookSlug: '03_PLAYBOOK_ESERCIZIO_2_SQL',
    steps: [
      {
        id: 'm3-theory-1',
        kind: 'theory',
        title: 'Ordine di Esecuzione SQL, CREATE VIEW & Regole Anti-AI (Lez. 13–17)',
        estimatedMin: 6,
        xp: 50,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
        content: `### L'ordine reale con cui il DBMS esegue una query SQL
\`FROM / JOIN\` → \`WHERE\` *(filtra singole righe, MAI COUNT/SUM qui!)* → \`GROUP BY\` → \`HAVING\` *(filtra i gruppi)* → \`SELECT\` → \`ORDER BY\`.

### La Tecnica Regina della Prof. Sangiovanni: \`CREATE VIEW\`
Quando una query chiede *"il massimo di una somma"*, *"chi supera la media della propria regione"* oppure *"confronto fra due totali"*, **NON scrivere una query mostruosa** e **NON usare \`WITH\` (CTE)**! Spezza sempre in 2 blocchi puliti:
\`\`\`sql
-- Passo 1: calcola la metrica aggregata in una vista
CREATE VIEW TotaliGruppo AS
SELECT P.IdParco, P.Nome, P.Regione, SUM(S.CostoOrario) AS CostoTotale
FROM PARCO AS P
JOIN MISSIONE AS M ON P.IdParco = M.IdParco
JOIN RICHIESTA_SENSORE AS RS ON M.IdMissione = RS.IdMissione
JOIN SENSORE AS S ON RS.IdSensore = S.IdSensore
GROUP BY P.IdParco, P.Nome, P.Regione;

-- Passo 2: interroga la vista (es. sopra la media della stessa regione)
SELECT C1.Nome, C1.Regione, C1.CostoTotale
FROM TotaliGruppo AS C1
WHERE C1.CostoTotale > (
    SELECT AVG(C2.CostoTotale)
    FROM TotaliGruppo AS C2
    WHERE C2.Regione = C1.Regione
);
\`\`\`

### 5 Regole d'Oro di Coerenza (Evita Errori da -3 punti)
1. **Regola GROUP BY**: ogni attributo non aggregato nella \`SELECT\` deve comparire nella \`GROUP BY\`.
2. **Pari merito sul massimo**: usa \`= (SELECT MAX(...))\` oppure \`>= ALL (SELECT ...)\` — **MAI \`LIMIT 1\` o \`ROWNUM\`** (vietati e tagliano i pari merito!).
3. **Includere chi ha 0**: usa \`LEFT OUTER JOIN\` e conta la colonna del lato destro \`COUNT(R.Id)\` (mai \`COUNT(*)\`, che conterebbe 1 anche per le righe NULL!).
4. **Negazione sicura con NULL**: preferisci \`NOT EXISTS\` a \`NOT IN\` se la subquery può restituire \`NULL\`.
5. **Subquery ammesse SOLO in**: \`FROM\`, \`WHERE\`, \`HAVING\` (**esplicitamente vietate** in \`SELECT\` e \`GROUP BY\`, Lez. 16 sl. 17!).`,
      },
      {
        id: 'm3-quiz-1',
        kind: 'quiz',
        title: 'Checkpoint M3 — Trappole SQL & Coerenza GROUP BY',
        estimatedMin: 3,
        xp: 60,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
        questions: [
          {
            id: 'q-m3-1',
            prompt: 'Vuoi elencare tutti i clienti con il numero di ordini effettuati, mostrando 0 per chi non ha mai ordinato. Qual è l\'espressione corretta dopo LEFT OUTER JOIN ORDINE AS O?',
            options: [
              'COUNT(*)',
              'COUNT(O.IdOrdine)',
              'SUM(1)',
              'COUNT(C.IdCliente)',
            ],
            correctIndex: 1,
            explanation: 'Con LEFT OUTER JOIN, un cliente senza ordini genera comunque 1 riga con O.IdOrdine = NULL: COUNT(*) restituirebbe 1 (sbagliato!), mentre COUNT(O.IdOrdine) ignora i NULL e restituisce 0!',
          },
          {
            id: 'q-m3-2',
            prompt: 'Dove sono ESPLICITAMENTE VIETATE le subquery secondo Lezione 16 (slide 17)?',
            options: [
              'Nella clausola WHERE e HAVING',
              'Nella clausola FROM',
              'Nella clausola SELECT e nella GROUP BY',
              'Dentro una CREATE VIEW',
            ],
            correctIndex: 2,
            explanation: 'Lezione 16 slide 17 vieta espressamente le subquery scalari nella SELECT e nella GROUP BY: vanno usate solo in FROM, WHERE e HAVING.',
          },
          {
            id: 'q-m3-3',
            prompt: 'Come trovi tutti gli autori con il massimo numero di libri pubblicati gestendo correttamente gli eventuali pari merito?',
            options: [
              'ORDER BY NumLibri DESC LIMIT 1',
              'ROW_NUMBER() OVER (ORDER BY NumLibri DESC) = 1',
              'CREATE VIEW Conteggi ... poi WHERE NumLibri = (SELECT MAX(NumLibri) FROM Conteggi)',
              'WHERE MAX(NumLibri) = NumLibri',
            ],
            correctIndex: 2,
            explanation: 'CREATE VIEW + = (SELECT MAX(...)) (o >= ALL) è 100% in programma e restituisce tutti i pari merito; LIMIT e ROW_NUMBER() sono vietati (Red Flag Anti-AI).',
          },
        ],
      },
      {
        id: 'm3-lab-1',
        kind: 'lab',
        title: 'Sandbox Base 1: JOIN Multi-Tabella + GROUP BY & HAVING',
        exerciseKey: 'lab-sql-sandbox:ex2',
        estimatedMin: 10,
        xp: 90,
        difficulty: 'Base',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
      },
      {
        id: 'm3-lab-2',
        kind: 'lab',
        title: 'Sandbox Base 2: LEFT OUTER JOIN includendo gli 0',
        exerciseKey: 'lab-sql-sandbox:ex3',
        estimatedMin: 10,
        xp: 90,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
      },
      {
        id: 'm3-lab-3',
        kind: 'lab',
        title: 'Sandbox Intermedio: CREATE VIEW + Massimo con Pari Merito (>= ALL)',
        exerciseKey: 'lab-sql-sandbox:ex7',
        estimatedMin: 12,
        xp: 110,
        difficulty: 'Intermedio',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 2', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
      },
      {
        id: 'm3-lab-4',
        kind: 'lab',
        title: 'Sandbox Avanzato: Divisione SQL ("TUTTI") con Doppio NOT EXISTS',
        exerciseKey: 'lab-sql-sandbox:ex9',
        estimatedMin: 15,
        xp: 120,
        difficulty: 'Esame',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
      },
      {
        id: 'm3-lab-5',
        kind: 'lab',
        title: 'Esame Reale (09-01-2024): Costi nell\'Ultimo Ricovero per Paziente',
        exerciseKey: '09-01-2024:ex2',
        estimatedMin: 15,
        xp: 130,
        difficulty: 'Esame',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
      },
      {
        id: 'm3-lab-6',
        kind: 'lab',
        title: 'Esame Reale (22-06-2026): Costo Sensori Sopra la Media Regionale',
        exerciseKey: '22-06-2026:ex2',
        estimatedMin: 15,
        xp: 140,
        difficulty: '30L',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
      },
      {
        id: 'm3-lab-7',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Cinema): Cinema sopra Media Incassi della Stessa Città',
        exerciseKey: 'sim-02-cinema-multisala:ex2',
        estimatedMin: 15,
        xp: 140,
        difficulty: '30L',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
      },
      {
        id: 'm3-lab-8',
        kind: 'lab',
        title: 'Sandbox Avanzato: Ultimo Ordine per Cliente (MAX Correlato)',
        exerciseKey: 'lab-sql-sandbox:ex10',
        estimatedMin: 15,
        xp: 130,
        difficulty: 'Esame',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
      },
      {
        id: 'm3-lab-9',
        kind: 'lab',
        title: 'Extra 30L (Simulazione E-Learning): Divisione SQL su Moduli Obbligatori',
        exerciseKey: 'sim-09-piattaforma-elearning:ex2',
        estimatedMin: 18,
        xp: 150,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
      },
      {
        id: 'm3-lab-10',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Festival): Viste Concatenate & Media Cachet',
        exerciseKey: 'sim-10-festival-musica:ex2',
        estimatedMin: 18,
        xp: 150,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorni 4–5', '30d': 'Giorni 8–11' },
      },
    ],
  },

  {
    id: 'M4',
    code: 'ROOM 04',
    title: 'Esercizio 03 — Vincoli & Assertion',
    subtitle: 'Le 4 categorie obbligatorie, implicazione logica (NOT P) OR Q e CREATE ASSERTION NOT EXISTS',
    examPart: 'Prima Parte (5–8 pt)',
    playbookSlug: '04_PLAYBOOK_ESERCIZIO_3_VINCOLI',
    steps: [
      {
        id: 'm4-theory-1',
        kind: 'theory',
        title: 'Le 4 Categorie Ufficiali & Template Universale Assertion (Lez. 11, 18)',
        estimatedMin: 5,
        xp: 50,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorno 6', '30d': 'Giorni 12–14' },
        content: `### Regola #1: Scrivi SEMPRE la Tipologia per Ogni Punto!
Non basta scrivere l'SQL: la traccia chiede esplicitamente di classificare ogni vincolo in una delle **4 categorie ufficiali (in ordine di complessità crescente)**:

| # | Categoria Ufficiale | Cosa coinvolge | Costrutto SQL minimo |
| :-: | :--- | :--- | :--- |
| 1 | **Vincolo di DOMINIO** | **1 solo attributo** di **1 riga** | \`NOT NULL\`, \`CHECK (prezzo > 0)\`, \`CHECK (stato IN (...))\` |
| 2 | **Vincolo di ENNUPLA (N-PLA)** | **Più attributi** della **stessa riga** | \`ALTER TABLE T ADD CONSTRAINT ... CHECK (DataF IS NULL OR DataF >= DataI)\` |
| 3 | **Vincolo INTRARELAZIONALE** | **Righe diverse** della **stessa tabella** | \`PRIMARY KEY\`, \`UNIQUE\`, oppure \`CREATE ASSERTION\` |
| 4 | **Vincolo INTERRELAZIONALE** | **Tabelle diverse** | \`FOREIGN KEY ... REFERENCES ... [ON DELETE/UPDATE ...]\`, oppure \`CREATE ASSERTION\` |

### Le 2 Formule Salva-Esame (Lez. 18)
1. **Implicazione logica ("Se P allora Q"):**
   \`CHECK ( (NOT (P)) OR (Q) )\` — **MAI \`CHECK (P AND Q)\`** (altrimenti vieterebbe tutte le righe in cui P è falso!).
   *Esempio*: "Se Tipo = 'Online' allora Link non può essere NULL":
   \`CHECK ( (NOT (Tipo = 'Online')) OR (Link IS NOT NULL) )\`
2. **Template Universale Assertion (99% dei casi in logica negata):**
   Ragiona sempre al contrario: **cerca la riga che VIOLA il vincolo** e mettila dentro \`NOT EXISTS\`:
   \`\`\`sql
   CREATE ASSERTION nome_vincolo
   CHECK (
     NOT EXISTS (
       SELECT 1
       FROM Tab1 AS T1 JOIN Tab2 AS T2 ON ...
       WHERE /* condizione di VIOLAZIONE che non deve MAI accadere */
     )
   );
   \`\`\``,
      },
      {
        id: 'm4-quiz-1',
        kind: 'quiz',
        title: 'Checkpoint M4 — Classificazione & Implicazione Logica',
        estimatedMin: 3,
        xp: 60,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorno 6', '30d': 'Giorni 12–14' },
        questions: [
          {
            id: 'q-m4-1',
            prompt: '"La data di fine di un ricovero, se presente, deve essere successiva o uguale alla data di inizio." Che tipo di vincolo è?',
            options: [
              'Vincolo di Dominio',
              'Vincolo di Ennupla (N-pla)',
              'Vincolo Intrarelazionale',
              'Vincolo Interrelazionale',
            ],
            correctIndex: 1,
            explanation: 'Confronta due attributi (DataF e DataI) appartenenti alla STESSA riga della tabella RICOVERO → Vincolo di Ennupla (CHECK di tabella).',
          },
          {
            id: 'q-m4-2',
            prompt: '"Se una missione ha Priorità = URGENTE allora il Pilota deve avere LivelloAbilitazione = ESPERTO." (MISSIONE e PILOTA sono due tabelle diverse). Come va codificato?',
            options: [
              'Vincolo di Ennupla con CHECK (Priorità = \'URGENTE\' AND LivelloAbilitazione = \'ESPERTO\')',
              'Vincolo di Dominio',
              'Vincolo Interrelazionale con CREATE ASSERTION CHECK (NOT EXISTS (SELECT 1 FROM MISSIONE M JOIN PILOTA P ... WHERE M.Priorità=\'URGENTE\' AND (P.LivelloAbilitazione <> \'ESPERTO\' OR P.LivelloAbilitazione IS NULL)))',
              'FOREIGN KEY su LivelloAbilitazione',
            ],
            correctIndex: 2,
            explanation: 'Coinvolge due tabelle (MISSIONE e PILOTA) → Interrelazionale. Si cerca la violazione (URGENTE ma pilota non esperto o NULL) dentro CREATE ASSERTION NOT EXISTS!',
          },
          {
            id: 'q-m4-3',
            prompt: '"Due droni non possono avere lo stesso CodiceSeriale." Che tipo di vincolo è e come si scrive?',
            options: [
              'Dominio — CHECK (CodiceSeriale IS NOT NULL)',
              'Ennupla — CHECK (CodiceSeriale <> CodiceSeriale)',
              'Intrarelazionale — ALTER TABLE DRONE ADD CONSTRAINT uq_ser UNIQUE (CodiceSeriale);',
              'Interrelazionale — FOREIGN KEY',
            ],
            correctIndex: 2,
            explanation: 'Confronta righe DIVERSE della stessa tabella DRONE → Vincolo Intrarelazionale, risolvibile col costrutto minimo UNIQUE (CodiceSeriale).',
          },
        ],
      },
      {
        id: 'm4-lab-1',
        kind: 'lab',
        title: 'Lab Ufficiale Lez. 18: IMPIEGATO / DIPARTIMENTO (Dominio, Ennupla, FK, Assertion)',
        exerciseKey: 'lab-vincoli-lez18:ex1',
        estimatedMin: 10,
        xp: 100,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorno 6', '30d': 'Giorni 12–14' },
      },
      {
        id: 'm4-lab-2',
        kind: 'lab',
        title: 'Lab Ufficiale Lez. 18: Gerarchia DOCUMENTO / LIBRO / ARTICOLO (Schema A)',
        exerciseKey: 'lab-vincoli-lez18:ex2',
        estimatedMin: 12,
        xp: 110,
        difficulty: 'Intermedio',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorno 6', '30d': 'Giorni 12–14' },
      },
      {
        id: 'm4-lab-3',
        kind: 'lab',
        title: 'Esame Reale (22-06-2026): 5 Vincoli Droni, Piloti e Sensori',
        exerciseKey: '22-06-2026:ex3',
        estimatedMin: 12,
        xp: 120,
        difficulty: 'Esame',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorno 6', '30d': 'Giorni 12–14' },
      },
      {
        id: 'm4-lab-4',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Biblioteche): Prestiti, Scadenze e Copie',
        exerciseKey: 'sim-03-biblioteche-unina:ex3',
        estimatedMin: 14,
        xp: 130,
        difficulty: '30L',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorno 6', '30d': 'Giorni 12–14' },
      },
      {
        id: 'm4-lab-5',
        kind: 'lab',
        title: 'Lab Avanzato Lez. 18: Vincoli Strutturali su ALBERO / NODO / ARCO',
        exerciseKey: 'lab-vincoli-lez18:ex6',
        estimatedMin: 14,
        xp: 130,
        difficulty: 'Esame',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorno 6', '30d': 'Giorni 12–14' },
      },
      {
        id: 'm4-lab-6',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Clinica Vet): Terapie, Dosaggi & Assertion',
        exerciseKey: 'sim-08-clinica-veterinaria:ex3',
        estimatedMin: 15,
        xp: 140,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 3', '14d': 'Giorno 6', '30d': 'Giorni 12–14' },
      },
    ],
  },

  {
    id: 'M5',
    code: 'ROOM 05',
    title: 'Esercizio 04 — Ristrutturazione UML & Modello Logico',
    subtitle: 'Le 3 strategie sulle gerarchie, motivazioni scritte, coerenza 1-a-1 con lo schema logico',
    examPart: 'Prima Parte (6–8 pt)',
    playbookSlug: '05_PLAYBOOK_ESERCIZIO_4_RISTRUTTURAZIONE',
    steps: [
      {
        id: 'm5-theory-1',
        kind: 'theory',
        title: 'I 6 Passi di Ristrutturazione & Scelta Strategia Gerarchie (Lez. 8–10)',
        estimatedMin: 6,
        xp: 50,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 4', '14d': 'Giorni 7–8', '30d': 'Giorni 15–18' },
        content: `### I 6 Passi Standard della Prof. Sangiovanni
1. **Analisi ridondanze** (attributi derivati o cicli): motiva sempre se la elimini o la mantieni.
2. **Eliminazione gerarchie (Generalizzazioni)** scegliendo una delle **3 strategie** qui sotto.
3. **Eliminazione attributi composti / multivalore** (multivalore → classe separata con \`1 — 0..*\`).
4. **Scelta degli identificatori (PK)**: aggiungi chiavi surrogate *solo qui* nella ristrutturazione (MAI nella concettuale!).
5. **Disegno del Class Diagram ristrutturato** (senza triangoli IS-A, con tutte le nuove associazioni e cardinalità!).
6. **Traduzione 1-a-1 nel Modello Logico** (PK sottolineate, FK esplicite).

### Quale Strategia Scegliere per una Gerarchia?
| Strategia | Quando è AMMESSA | Cosa devi scrivere OBBLIGATORIAMENTE |
| :--- | :--- | :--- |
| **Strategia 1 (Ai Figli / verso il basso)** | **SOLO \`{totale/disgiunta}\`**! *(VIETATA per parziale o overlapping!)* | Elimini il padre, porti gli attributi nei figli, **sdoppi le associazioni del padre lasciando le cardinalità INVARIATE**. |
| **Strategia 2 (Al Padre / verso l'alto)** | Tutti i 4 tipi (ideale se i figli hanno pochi attributi) | Aggiungi attributo discriminante \`Tipo\` (\`<<enum>>\`), attributi figli \`[0..1]\` + **tutti i vincoli \`NULL\`/\`NOT NULL\`**. |
| **Strategia 3 (Associazioni \`1 — 0..1\`)** | Tutti i 4 tipi (ottima per overlapping o figli con associazioni proprie) | Sostituisci IS-A con associazioni \`1\` (sul figlio) — \`0..1\` (sul padre) + **vincoli di totalità e/o disgiunzione**. |

### Regole di Mapping nel Modello Logico (Errori da Evitare!)
- **Associazione \`M:N\`** → tabella ponte con PK composta dalle due FK (+ eventuale Data se ripetibile).
- **Associazione \`1:N\`** → migra la PK del lato \`1\` (forte) come FK nel lato \`*\` (debole). **MAI creare una tabella ponte per una 1:N!**
- **Coerenza 100%**: ogni classe del tuo disegno ristrutturato deve diventare una tabella nello schema logico con gli stessi nomi!`,
      },
      {
        id: 'm5-quiz-1',
        kind: 'quiz',
        title: 'Checkpoint M5 — Trappole su Gerarchie e Mapping',
        estimatedMin: 3,
        xp: 60,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 4', '14d': 'Giorni 7–8', '30d': 'Giorni 15–18' },
        questions: [
          {
            id: 'q-m5-1',
            prompt: 'Hai una gerarchia {parziale, disgiunta}: UTENTE ← STUDENTE, DOCENTE (esistono anche utenti che non sono né studenti né docenti). Puoi applicare la Strategia 1 (accorpamento verso il basso nei figli)?',
            options: [
              'Sì, basta aggiungere un attributo Tipo',
              'NO! La Strategia 1 elimina il padre ed è ammessa SOLO per gerarchie {totale, disgiunta}',
              'Sì, purché si crei una tabella ponte',
              'Sì, cambiando le cardinalità delle associazioni',
            ],
            correctIndex: 1,
            explanation: 'Con una gerarchia parziale, eliminando il padre non sapresti più dove salvare gli utenti generici! Usa Strategia 2 (al padre) o Strategia 3 (associazioni 1 — 0..1).',
          },
          {
            id: 'q-m5-2',
            prompt: 'Nel mapping di un\'associazione 1:N tra DIPARTIMENTO (1) e IMPIEGATO (0..*), qual è la traduzione corretta nel modello logico?',
            options: [
              'Creo una tabella ponte AFFERISCE(CodDip, MatrImp)',
              'Porto MatrImp come FK dentro DIPARTIMENTO',
              'Porto CodDip come FK dentro IMPIEGATO (dal lato 1 dentro il lato *)',
              'Faccio due tabelle separate senza FK',
            ],
            correctIndex: 2,
            explanation: 'Nelle associazioni 1:N la chiave primaria del lato 1 (forte) migra SEMPRE come FK nel lato * (debole). Creare una tabella ponte per una 1:N è un errore grave di mapping.',
          },
        ],
      },
      {
        id: 'm5-lab-1',
        kind: 'lab',
        title: 'Lab Ufficiale Corso: Esercizio Cinema (Gerarchia + Sale + Biglietti)',
        exerciseKey: 'lab-uml-ristrutturazione:ex1',
        estimatedMin: 15,
        xp: 110,
        difficulty: 'Base',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 4', '14d': 'Giorni 7–8', '30d': 'Giorni 15–18' },
      },
      {
        id: 'm5-lab-2',
        kind: 'lab',
        title: 'Lab Strategia 2 verso l\'Alto: Gerarchia {parziale/disgiunta} + Enum e Vincoli NULL',
        exerciseKey: 'lab-uml-ristrutturazione:ex3',
        estimatedMin: 15,
        xp: 120,
        difficulty: 'Intermedio',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 4', '14d': 'Giorni 7–8', '30d': 'Giorni 15–18' },
      },
      {
        id: 'm5-lab-3',
        kind: 'lab',
        title: 'Esame Reale RIUSATO 3 VOLTE (22-06-2026 & 10-11-2023): Elemento/Album/Picture',
        exerciseKey: '22-06-2026:ex4',
        estimatedMin: 18,
        xp: 140,
        difficulty: 'Esame',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 4', '14d': 'Giorni 7–8', '30d': 'Giorni 15–18' },
      },
      {
        id: 'm5-lab-4',
        kind: 'lab',
        title: 'Esame Reale RIUSATO 2 VOLTE (27-04-2023 & 21-01-2026): Autore/Articolo/Rivista',
        exerciseKey: '27-04-2023:ex4',
        estimatedMin: 18,
        xp: 140,
        difficulty: '30L',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 4', '14d': 'Giorni 7–8', '30d': 'Giorni 15–18' },
      },
      {
        id: 'm5-lab-5',
        kind: 'lab',
        title: 'Lab Avanzato: Eliminazione Ridondanze & Attributi Derivati (1S = 2L)',
        exerciseKey: 'lab-uml-ristrutturazione:ex7',
        estimatedMin: 16,
        xp: 130,
        difficulty: 'Esame',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 4', '14d': 'Giorni 7–8', '30d': 'Giorni 15–18' },
      },
      {
        id: 'm5-lab-6',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Car Sharing): Gerarchia Veicoli & Noleggi',
        exerciseKey: 'sim-05-car-sharing:ex4',
        estimatedMin: 18,
        xp: 150,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 4', '14d': 'Giorni 7–8', '30d': 'Giorni 15–18' },
      },
    ],
  },

  {
    id: 'M6',
    code: 'ROOM 06',
    title: 'Esercizio 05 — Trigger Oracle PL/SQL',
    subtitle: 'Modello ECA, BEFORE vs AFTER, :NEW/:OLD, RAISE_APPLICATION_ERROR e zero Mutating Table',
    examPart: 'Seconda Parte (6–19 pt)',
    playbookSlug: '06_PLAYBOOK_ESERCIZIO_5_TRIGGER',
    steps: [
      {
        id: 'm6-theory-1',
        kind: 'theory',
        title: 'Scheletro Oracle PL/SQL Trigger & I 6 Archetipi d\'Esame (Lez. 19–22)',
        estimatedMin: 6,
        xp: 50,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 5', '14d': 'Giorni 9–10', '30d': 'Giorni 19–23' },
        content: `### Modello ECA (Evento · Condizione · Azione) in Oracle PL/SQL
\`\`\`sql
CREATE OR REPLACE TRIGGER trg_nome
BEFORE INSERT OR UPDATE ON Tabella   -- BEFORE per validare/modificare :NEW; AFTER per propagare su altre tabelle
FOR EACH ROW                         -- obbligatorio per usare :NEW e :OLD
WHEN (NEW.Stato = 'ATTIVO')          -- nota: nella clausola WHEN niente due punti ":"!
DECLARE
  v_cnt INTEGER := 0;
BEGIN
  SELECT COUNT(*) INTO v_cnt
  FROM AltraTabella
  WHERE Id = :NEW.IdAltro;

  IF v_cnt = 0 THEN
    RAISE_APPLICATION_ERROR(-20001, 'Vincolo violato: elemento non trovato');
  END IF;
END;
\`\`\`

### 5 Regole Salvavita (Zero Errori e Zero Red Flag AI)
1. **\`BEFORE\` vs \`AFTER\`**: usa \`BEFORE\` quando devi **bloccare** un'operazione o **assegnare \`:NEW.col := ...\`**; usa \`AFTER\` quando devi aggiornare/inserire/cancellare righe in **altre tabelle** (es. scalare scorte, inserire log).
2. **\`:OLD\` e \`:NEW\`**: su \`INSERT\` esiste solo \`:NEW\`; su \`DELETE\` esiste solo \`:OLD\`; su \`UPDATE\` esistono entrambi.
3. **Blocco operazione**: usa sempre \`RAISE_APPLICATION_ERROR(-20001, 'messaggio');\` (codice tra \`-20999\` e \`-20000\`). **NON catturarla mai** in un blocco \`EXCEPTION WHEN OTHERS\`!
4. **Evita \`NO_DATA_FOUND\`**: fai prima \`SELECT COUNT(*) INTO v_cnt\` oppure gestisci \`WHEN NO_DATA_FOUND THEN\`.
5. **ANTI-AI**: **MAI** \`COMPOUND TRIGGER\`, **MAI** \`PRAGMA AUTONOMOUS_TRANSACTION\` (la *Mutating Table* non è nel programma!), **MAI** sintassi PostgreSQL (\`$$\`, \`RETURNS TRIGGER\`, \`RAISE EXCEPTION\`). Usa \`SYSDATE\` (usa \`SYSDATETIME()\` solo se richiesto esplicitamente dalla traccia!).`,
      },
      {
        id: 'm6-quiz-1',
        kind: 'quiz',
        title: 'Checkpoint M6 — Timing BEFORE/AFTER & Dialetto Oracle',
        estimatedMin: 3,
        xp: 60,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 5', '14d': 'Giorni 9–10', '30d': 'Giorni 19–23' },
        questions: [
          {
            id: 'q-m6-1',
            prompt: 'Devi impostare automaticamente :NEW.DataInserimento := SYSDATE ogni volta che viene inserita una riga. Che timing scegli?',
            options: [
              'AFTER INSERT FOR EACH ROW',
              'BEFORE INSERT FOR EACH ROW',
              'AFTER INSERT (statement-level, senza FOR EACH ROW)',
              'COMPOUND TRIGGER',
            ],
            correctIndex: 1,
            explanation: 'Per modificare i valori di :NEW prima che la riga sia scritta su disco occorre sempre BEFORE INSERT FOR EACH ROW.',
          },
          {
            id: 'q-m6-2',
            prompt: 'Quale istruzione interrompe correttamente un trigger Oracle PL/SQL facendo fallire la transazione?',
            options: [
              'RAISE EXCEPTION \'Errore\';',
              'RETURN NULL;',
              'RAISE_APPLICATION_ERROR(-20001, \'Messaggio di errore\');',
              'SIGNAL SQLSTATE \'45000\';',
            ],
            correctIndex: 2,
            explanation: 'RAISE_APPLICATION_ERROR(-20xxx, \'...\') è lo standard Oracle PL/SQL insegnato a lezione. RAISE EXCEPTION è PostgreSQL (Red Flag), SIGNAL è MySQL!',
          },
        ],
      },
      {
        id: 'm6-lab-1',
        kind: 'lab',
        title: 'Lab Ufficiale Lez. 19: BEFORE INSERT Auto-fill :NEW.Prezzo & Controllo Quantità',
        exerciseKey: 'lab-trigger-oracle:ex1',
        estimatedMin: 12,
        xp: 100,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 5', '14d': 'Giorni 9–10', '30d': 'Giorni 19–23' },
      },
      {
        id: 'm6-lab-2',
        kind: 'lab',
        title: 'Lab Intermedio: AFTER INSERT Scarico Scorte Magazzino & Aggiornamento Totale',
        exerciseKey: 'lab-trigger-oracle:ex4',
        estimatedMin: 14,
        xp: 110,
        difficulty: 'Intermedio',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 5', '14d': 'Giorni 9–10', '30d': 'Giorni 19–23' },
      },
      {
        id: 'm6-lab-3',
        kind: 'lab',
        title: 'Esame Reale (22-06-2026 Ex 5): Blocco Missione URGENTE (Drone/Autonomia)',
        exerciseKey: '22-06-2026:ex5',
        estimatedMin: 14,
        xp: 120,
        difficulty: 'Esame',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 5', '14d': 'Giorni 9–10', '30d': 'Giorni 19–23' },
      },
      {
        id: 'm6-lab-4',
        kind: 'lab',
        title: 'Esame Reale (22-06-2026 Ex 6 — 12 pt): Sensori Mancanti, SYSDATETIME() & Zona IN_CORSO',
        exerciseKey: '22-06-2026:ex6',
        estimatedMin: 20,
        xp: 150,
        difficulty: '30L',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 5', '14d': 'Giorni 9–10', '30d': 'Giorni 19–23' },
      },
      {
        id: 'm6-lab-5',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Car Sharing): Chiusura Noleggio, Capienza Zona & Stato Veicolo',
        exerciseKey: 'sim-05-car-sharing:ex6',
        estimatedMin: 18,
        xp: 150,
        difficulty: '30L',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 5', '14d': 'Giorni 9–10', '30d': 'Giorni 19–23' },
      },
      {
        id: 'm6-lab-6',
        kind: 'lab',
        title: 'Lab Avanzato: Trigger Controllo Budget con Cursore FOR ... IN',
        exerciseKey: 'lab-trigger-oracle:ex6',
        estimatedMin: 16,
        xp: 130,
        difficulty: 'Esame',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 5', '14d': 'Giorni 9–10', '30d': 'Giorni 19–23' },
      },
      {
        id: 'm6-lab-7',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Porto): Banchina Occupata, Nave Attraccata & Inizializzazione Scalo',
        exerciseKey: 'sim-07-porto-container:ex6',
        estimatedMin: 18,
        xp: 150,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 5', '14d': 'Giorni 9–10', '30d': 'Giorni 19–23' },
      },
    ],
  },

  {
    id: 'M7',
    code: 'ROOM 07',
    title: 'Esercizi 06–07 — PL/SQL, Cursori & SQL Dinamico',
    subtitle: 'Template universale 5-blocchi: 7 funzioni stringa, loop INSTR/SUBSTR e SYS_REFCURSOR',
    examPart: 'Seconda Parte (6–15 pt)',
    playbookSlug: '07_PLAYBOOK_ESERCIZIO_6_7_PLSQL_DINAMICO',
    steps: [
      {
        id: 'm7-theory-1',
        kind: 'theory',
        title: 'Le 7 Funzioni Stringa Ammesse & Il Template 5-Blocchi SQL Dinamico (Lez. 20–24)',
        estimatedMin: 7,
        xp: 60,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 6', '14d': 'Giorni 11–12', '30d': 'Giorni 24–26' },
        content: `### Box Funzioni Stringa Ammesse 2026 (1-based!)
Usa **ESCLUSIVAMENTE** queste 7 funzioni (ogni altra come \`REGEXP_*\`, \`LISTAGG\`, \`SPLIT_PART\` è Red Flag!):
\`INSTR(s, sub, start)\` · \`SUBSTR(s, start, len)\` · \`CONCAT(a, b)\` *(o \`||\`)* · \`LENGTH(s)\` · \`LTRIM(s, c)\` · \`RTRIM(s, c)\` · \`TRIM(s)\`

### Il Template Universale a 5 Blocchi (vale per il 100% degli SQL Dinamici!)
\`\`\`sql
CREATE OR REPLACE FUNCTION f_ricerca_dinamica(p_lista IN VARCHAR2)
RETURN VARCHAR2
IS
  v_str    VARCHAR2(4000);
  v_from   INTEGER := 1;            -- MAI chiamare una variabile "from"!
  v_pos    INTEGER;
  v_tok    VARCHAR2(200);
  v_query  VARCHAR2(4000);          -- MAI mettere ';' alla fine di v_query!
  v_cur    SYS_REFCURSOR;
  v_val    VARCHAR2(200);
  v_out    VARCHAR2(4000) := '';
BEGIN
  -- BLOCCO 1: Guard-clause su input vuoto o NULL
  IF p_lista IS NULL OR LENGTH(TRIM(p_lista)) = 0 THEN
    RETURN '';
  END IF;

  -- BLOCCO 2: Inizializza la query base (con spazio finale!)
  v_query := 'SELECT IdElemento FROM ELEMENTO WHERE 1 = 1 ';

  -- BLOCCO 3: Parsing stringa con trucco del separatore in coda
  v_str := p_lista || ';';
  LOOP
    v_pos := INSTR(v_str, ';', v_from);
    EXIT WHEN v_pos = 0;
    v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from)); -- lunghezza = v_pos - v_from!
    IF LENGTH(v_tok) > 0 THEN
      v_query := v_query || ' AND Descrizione LIKE ''%' || v_tok || '%'' ';
    END IF;
    v_from := v_pos + 1;
  END LOOP;

  -- BLOCCO 4: Esecuzione dinamica con SYS_REFCURSOR (multi-riga)
  OPEN v_cur FOR v_query;
  LOOP
    FETCH v_cur INTO v_val;
    EXIT WHEN v_cur%NOTFOUND;
    v_out := v_out || v_val || ';';
  END LOOP;
  CLOSE v_cur;

  -- BLOCCO 5: Rimuovi ultimo separatore con RTRIM
  RETURN RTRIM(v_out, ';');
END;
\`\`\`

> **Attenzione ai 3 errori classici:** 1) \`SUBSTR(v_str, v_from, v_pos - 1)\` è SBAGLIATO dal 2° token in poi (serve \`v_pos - v_from\`); 2) MAI punto e virgola \`';'\` dentro \`v_query\`; 3) per 1 sola riga o DDL usa \`EXECUTE IMMEDIATE v_cmd [INTO v_res];\`, per più righe usa sempre \`SYS_REFCURSOR\`.`,
      },
      {
        id: 'm7-quiz-1',
        kind: 'quiz',
        title: 'Checkpoint M7 — Loop INSTR/SUBSTR & Trappole SQL Dinamico',
        estimatedMin: 3,
        xp: 60,
        difficulty: 'Base',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 6', '14d': 'Giorni 11–12', '30d': 'Giorni 24–26' },
        questions: [
          {
            id: 'q-m7-1',
            prompt: 'Nel parsing della stringa v_str := \'A;BB;CCC;\', se v_from = 3 e v_pos = 5 (posizione del secondo \';\'), qual è la chiamata SUBSTR corretta per estrarre \'BB\'?',
            options: [
              'SUBSTR(v_str, v_from, v_pos)',
              'SUBSTR(v_str, v_from, v_pos - 1)',
              'SUBSTR(v_str, v_from, v_pos - v_from)',
              'SUBSTR(v_str, v_pos, v_from)',
            ],
            correctIndex: 2,
            explanation: 'Il 3° parametro di SUBSTR è la LUNGHEZZA, non l\'indice finale! Con v_from=3 e v_pos=5, la lunghezza è v_pos - v_from = 2 (\'BB\').',
          },
          {
            id: 'q-m7-2',
            prompt: 'Quale errore fa fallire a runtime OPEN v_cur FOR v_query in Oracle PL/SQL?',
            options: [
              'Mettere il punto e virgola \';\' alla fine della stringa SQL costruita dentro v_query',
              'Usare il doppio apice \'\' per gli apici letterali dentro v_query',
              'Dichiarare v_cur SYS_REFCURSOR',
              'Chiudere v_cur con CLOSE v_cur;',
            ],
            correctIndex: 0,
            explanation: 'In Oracle SQL Dinamico la stringa SQL passata a EXECUTE IMMEDIATE o OPEN ... FOR non deve MAI terminare con \';\' (genera ORA-00911/ORA-00933).',
          },
          {
            id: 'q-m7-3',
            prompt: 'Devi restituire una stringa con tutti i codici separati da \';\' in Oracle PL/SQL stile Sangiovanni. Cosa usi?',
            options: [
              'SELECT LISTAGG(Cod, \';\') WITHIN GROUP (ORDER BY Cod)',
              'Loop su cursore con concatenazione v_out := v_out || v_cod || \';\' e finale RTRIM(v_out, \';\')',
              'STRING_AGG(Cod, \';\')',
              'BULK COLLECT INTO v_tab',
            ],
            correctIndex: 1,
            explanation: 'LISTAGG, STRING_AGG e BULK COLLECT sono vietati (Red Flag Anti-AI). Si usa sempre il loop su cursore + concatenazione || + RTRIM finale.',
          },
        ],
      },
      {
        id: 'm7-lab-1',
        kind: 'lab',
        title: 'Lab Base: Procedura con Cursore Esplicito & Formattazione Output',
        exerciseKey: 'lab-plsql-dinamico:ex1',
        estimatedMin: 12,
        xp: 100,
        difficulty: 'Base',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 6', '14d': 'Giorni 11–12', '30d': 'Giorni 24–26' },
      },
      {
        id: 'm7-lab-2',
        kind: 'lab',
        title: 'Lab Intermedio: EXECUTE IMMEDIATE ... INTO con Tabella/Colonna Dinamica',
        exerciseKey: 'lab-plsql-dinamico:ex5',
        estimatedMin: 14,
        xp: 110,
        difficulty: 'Intermedio',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 6', '14d': 'Giorni 11–12', '30d': 'Giorni 24–26' },
      },
      {
        id: 'm7-lab-3',
        kind: 'lab',
        title: 'Lab Chiave: SQL Dinamico 5-Blocchi con SYS_REFCURSOR (TUTTE le parole)',
        exerciseKey: 'lab-plsql-dinamico:ex6',
        estimatedMin: 15,
        xp: 130,
        difficulty: 'Esame',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 6', '14d': 'Giorni 11–12', '30d': 'Giorni 24–26' },
      },
      {
        id: 'm7-lab-4',
        kind: 'lab',
        title: 'Esame Reale (21-01-2026 Ex 6): Funzione SQL Dinamico Articoli con TUTTE le Parole (#)',
        exerciseKey: '21-01-2026:ex6',
        estimatedMin: 18,
        xp: 140,
        difficulty: 'Esame',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 6', '14d': 'Giorni 11–12', '30d': 'Giorni 24–26' },
      },
      {
        id: 'm7-lab-5',
        kind: 'lab',
        title: 'Esame Reale (22-06-2026 Ex 7 — 12 pt): Report Missioni Critiche con Cursore',
        exerciseKey: '22-06-2026:ex7',
        estimatedMin: 18,
        xp: 150,
        difficulty: '30L',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 6', '14d': 'Giorni 11–12', '30d': 'Giorni 24–26' },
      },
      {
        id: 'm7-lab-6',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Porto): SQL Dinamico Conteggio Tabella/Colonna + Data Dictionary',
        exerciseKey: 'sim-07-porto-container:ex7',
        estimatedMin: 18,
        xp: 150,
        difficulty: '30L',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 6', '14d': 'Giorni 11–12', '30d': 'Giorni 24–26' },
      },
      {
        id: 'm7-lab-7',
        kind: 'lab',
        title: 'Lab Avanzato: SQL Dinamico con Data Dictionary (ALL_ALL_TABLES)',
        exerciseKey: 'lab-plsql-dinamico:ex9',
        estimatedMin: 18,
        xp: 140,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 6', '14d': 'Giorni 11–12', '30d': 'Giorni 24–26' },
      },
      {
        id: 'm7-lab-8',
        kind: 'lab',
        title: 'Extra 30L (Simulazione Palestre): Report Corsi per Sede con Numero Iscritti Attivi',
        exerciseKey: 'sim-04-palestre-corsi:ex6',
        estimatedMin: 16,
        xp: 140,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 6', '14d': 'Giorni 11–12', '30d': 'Giorni 24–26' },
      },
    ],
  },

  {
    id: 'SIM',
    code: 'BOSS ARENA',
    title: 'Simulazioni Complete Cronometrate (Prova Finale 30L)',
    subtitle: 'Metti alla prova velocità, sangue freddo e coerenza su appelli interi senza aiuti',
    examPart: 'Esame Completo (2,5h / 4h)',
    playbookSlug: '00_MASTER_REPORT_PATTERN_E_TRUCCHI',
    steps: [
      {
        id: 'sim-boss-1',
        kind: 'boss',
        title: 'Boss Fight 1 — Appello Reale 21 Gennaio 2026 (2,5 ore)',
        examId: '21-01-2026',
        estimatedMin: 150,
        xp: 250,
        difficulty: 'Esame',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 7', '14d': 'Giorni 13–14', '30d': 'Giorni 27–30' },
        description: 'Appello completo compatto (6 esercizi, 150 min). Obiettivo: consegnare con 0 Red Flag Anti-AI e punteggio stimato >= 27/30.',
      },
      {
        id: 'sim-boss-2',
        kind: 'boss',
        title: 'Boss Fight 2 — Appello Reale 22 Giugno 2026 (4 ore Sdoppiato)',
        examId: '22-06-2026',
        estimatedMin: 240,
        xp: 300,
        difficulty: '30L',
        plans: ['7d', '14d', '30d'],
        dayByPlan: { '7d': 'Giorno 7', '14d': 'Giorni 13–14', '30d': 'Giorni 27–30' },
        description: 'La traccia più recente (Parchi Archeologici e Droni, 7 esercizi completi). Include il box ufficiale delle 7 funzioni stringa 2026.',
      },
      {
        id: 'sim-boss-3',
        kind: 'boss',
        title: 'Boss Fight 3 — Simulazione Inedita: Aeroporto, Voli e Gate (2,5 ore)',
        examId: 'sim-01-aeroporto',
        estimatedMin: 150,
        xp: 250,
        difficulty: 'Esame',
        plans: ['14d', '30d'],
        dayByPlan: { '7d': 'Giorno 7', '14d': 'Giorni 13–14', '30d': 'Giorni 27–30' },
        description: 'Prova inedita mai vista prima calibrata al 100% sugli standard della docente: ideale per testare che tu sappia ragionare davvero senza memoria visiva!',
      },
      {
        id: 'sim-boss-4',
        kind: 'boss',
        title: 'Boss Fight 4 — Simulazione Inedita 30L: Festival Musicale & Palchi (4 ore)',
        examId: 'sim-10-festival-musica',
        estimatedMin: 240,
        xp: 300,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 7', '14d': 'Giorni 13–14', '30d': 'Giorni 27–30' },
        description: 'Esame sdoppiato completo livello 30 e Lode: 7 esercizi con casi limite su NULL, pari merito, doppia negazione, UML e SQL Dinamico.',
      },
      {
        id: 'sim-boss-5',
        kind: 'boss',
        title: 'Boss Fight 5 — Simulazione Inedita 30L: E-Learning & Certificati (4 ore)',
        examId: 'sim-09-piattaforma-elearning',
        estimatedMin: 240,
        xp: 300,
        difficulty: '30L',
        plans: ['30d'],
        dayByPlan: { '7d': 'Giorno 7', '14d': 'Giorni 13–14', '30d': 'Giorni 27–30' },
        description: 'Ultima prova generale 4 ore: divisione SQL su moduli obbligatori, UML gerarchie, Trigger + PL/SQL + SQL Dinamico.',
      },
    ],
  },
];
