// Laboratori Progressivi del Corso di Basi di Dati I (Prof. Mara Sangiovanni, UNINA)
// 6 pacchetti tematici progressivi (Base -> 30L) per un totale di 52 esercizi verificati
// contro il Linter Anti-AI Sangiovanni e la Sandbox SQL live (node:sqlite).

export const COURSE_LABS = [
  // =========================================================================
  // PACK 1 — LAB M2: ALGEBRA RELAZIONALE PROGRESSIVA (10 esercizi)
  // =========================================================================
  {
    id: 'lab-ar-progressivo',
    folder: 'course-labs/lab-ar-progressivo',
    category: 'COURSE_LAB',
    title: 'Lab M2 — Algebra Relazionale Progressiva (Base → 30L)',
    realDate: 'Laboratorio Corso — Modulo M2 (Lez. 12–15)',
    format: 'SOLO_PRIMA',
    durationMinutes: 150,
    domainName: 'Didattica Universitaria — Studenti, Corsi, Docenti, Appelli ed Esami',
    domainSummary:
      'STUDENTE(Matricola, Nome, Cognome, AnnoIscrizione, CDL), DOCENTE(CodDoc, Nome, Cognome, Dipartimento), CORSO(CodCorso, Titolo, CFU, SSD, CodDoc), APPELLO(CodAppello, CodCorso, DataAppello, Aula), ESAME(Matricola, CodAppello, Voto parziale, Lode parziale). Nota: Voto è compreso tra 18 e 30 se superato, oppure NULL se ritirato/assente; Lode vale \'S\' o \'N\' (o NULL).',
    schema: [
      {
        name: 'STUDENTE',
        columns: [
          { name: 'Matricola', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'AnnoIscrizione' },
          { name: 'CDL' },
        ],
      },
      {
        name: 'DOCENTE',
        columns: [
          { name: 'CodDoc', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Dipartimento' },
        ],
      },
      {
        name: 'CORSO',
        columns: [
          { name: 'CodCorso', pk: true },
          { name: 'Titolo' },
          { name: 'CFU' },
          { name: 'SSD' },
          { name: 'CodDoc', fk: 'DOCENTE.CodDoc' },
        ],
      },
      {
        name: 'APPELLO',
        columns: [
          { name: 'CodAppello', pk: true },
          { name: 'CodCorso', fk: 'CORSO.CodCorso' },
          { name: 'DataAppello' },
          { name: 'Aula' },
        ],
      },
      {
        name: 'ESAME',
        columns: [
          { name: 'Matricola', pk: true, fk: 'STUDENTE.Matricola' },
          { name: 'CodAppello', pk: true, fk: 'APPELLO.CodAppello' },
          { name: 'Voto', nullable: true },
          { name: 'Lode', nullable: true },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE STUDENTE (Matricola TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, AnnoIscrizione INT, CDL TEXT);
      CREATE TABLE DOCENTE (CodDoc TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Dipartimento TEXT);
      CREATE TABLE CORSO (CodCorso TEXT PRIMARY KEY, Titolo TEXT, CFU INT, SSD TEXT, CodDoc TEXT);
      CREATE TABLE APPELLO (CodAppello TEXT PRIMARY KEY, CodCorso TEXT, DataAppello TEXT, Aula TEXT);
      CREATE TABLE ESAME (Matricola TEXT, CodAppello TEXT, Voto INT, Lode TEXT, PRIMARY KEY(Matricola, CodAppello));

      INSERT INTO STUDENTE VALUES
        ('N8601','Luca','Esposito',2023,'Informatica'),
        ('N8602','Sara','Russo',2024,'Informatica'),
        ('N8603','Marco','Bianchi',2022,'Informatica'),
        ('N8604','Elena','Conti',2023,'Ingegneria'),
        ('N8605','Paolo','Greco',2024,'Informatica');

      INSERT INTO DOCENTE VALUES
        ('D1','Marta','Santoro','DIETI'),
        ('D2','Carlo','DeLuca','DIETI'),
        ('D3','Anna','Moretti','DMA'),
        ('D4','Luigi','Ferrara','DIETI');

      INSERT INTO CORSO VALUES
        ('C1','Basi di Dati I',9,'INF/01','D1'),
        ('C2','Algoritmi',9,'INF/01','D1'),
        ('C3','Sistemi Operativi',9,'ING-INF/05','D2'),
        ('C4','Analisi Matematica',9,'MAT/05','D3'),
        ('C5','Reti di Calcolatori',6,'ING-INF/05','D4');

      INSERT INTO APPELLO VALUES
        ('A1','C1','2025-06-15','T1'),
        ('A2','C2','2025-06-20','T2'),
        ('A3','C3','2025-07-05','T1'),
        ('A4','C4','2025-07-10','M1'),
        ('A5','C5','2025-09-12','T3');

      INSERT INTO ESAME VALUES
        ('N8601','A1',30,'S'),
        ('N8601','A2',28,'N'),
        ('N8601','A3',26,'N'),
        ('N8602','A1',27,'N'),
        ('N8602','A2',30,'S'),
        ('N8603','A4',24,'N'),
        ('N8604','A1',29,'N'),
        ('N8604','A3',21,'N'),
        ('N8605','A4',25,'N'),
        ('N8602','A4',NULL,NULL);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 5,
        title: '[Base] Selezione σ e Proiezione π: Studenti recenti di Informatica',
        prompt:
          'Esprimere in Algebra Relazionale (commentando i passaggi): restituire Matricola, Nome e Cognome degli studenti iscritti al corso di laurea (CDL) \'Informatica\' con AnnoIscrizione >= 2023.',
        patterns: ['Selezione σ prima di Proiezione π', 'Assegnamento intermedio ←'],
        rubric: [
          { label: 'Selezione σ con predicato composto (CDL e AnnoIscrizione) applicata prima della proiezione', points: 3 },
          { label: 'Proiezione finale π_{Matricola, Nome, Cognome} e commenti ai passaggi', points: 2 },
        ],
        solution: `\`\`\`text
-- 1) Seleziono gli studenti del CDL Informatica iscritti dal 2023 in poi (σ sempre prima di π!)
StudInf ← σ_{CDL = 'Informatica' AND AnnoIscrizione >= 2023}(STUDENTE)

-- 2) Proietto sugli attributi richiesti
Ris ← π_{Matricola, Nome, Cognome}(StudInf)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'AR',
        points: 6,
        title: '[Base] Join ⋈_θ e Ridenominazione ρ su attributi omonimi',
        prompt:
          'Esprimere in Algebra Relazionale (commentando i passaggi): restituire Nome e Cognome dello studente, Titolo del corso e Cognome del docente titolare per tutti gli esami superati con Voto >= 28.',
        patterns: ['Disambiguazione omonimie con ρ', 'Catena di Theta-Join ⋈_θ', 'Filtro anticipato σ'],
        rubric: [
          { label: 'Filtro anticipato su ESAME (Voto >= 28) e catena corretta ESAME-APPELLO-CORSO', points: 3 },
          { label: 'Ridenominazione ρ degli attributi omonimi Nome/Cognome di DOCENTE prima del join con STUDENTE', points: 3 },
        ],
        solution: `\`\`\`text
-- 1) Filtro subito gli esami con voto almeno 28
EsamiAlti ← σ_{Voto >= 28}(ESAME)

-- 2) Rinomino Nome e Cognome di DOCENTE per evitare omonimie con STUDENTE
DocR ← ρ_{NomeDoc, CognomeDoc ← Nome, Cognome}(DOCENTE)

-- 3) Collego esami, appelli, corsi e docenti
CorsoDoc ← π_{CodCorso, Titolo, CognomeDoc}(
    CORSO ⋈_{CORSO.CodDoc = DocR.CodDoc} DocR
)
AppCorso ← π_{CodAppello, Titolo, CognomeDoc}(
    APPELLO ⋈_{APPELLO.CodCorso = CorsoDoc.CodCorso} CorsoDoc
)

-- 4) Join finale con STUDENTE e proiezione richiesta
Ris ← π_{Nome, Cognome, Titolo, CognomeDoc}(
    (EsamiAlti ⋈_{EsamiAlti.Matricola = STUDENTE.Matricola} STUDENTE)
    ⋈_{EsamiAlti.CodAppello = AppCorso.CodAppello} AppCorso
)
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'AR',
        points: 6,
        title: '[Base-Intermedio] Unione ∪ e Intersezione ∩ con compatibilità di schema',
        prompt:
          'Esprimere in Algebra Relazionale (commentando i passaggi): restituire Matricola, Nome e Cognome degli studenti che hanno superato (Voto >= 18) almeno un esame di SSD \'INF/01\' OPPURE di SSD \'ING-INF/05\' (usando ∪), E che hanno inoltre conseguito almeno una lode (Lode = \'S\') in un qualsiasi esame (usando ∩).',
        patterns: ['Unione ∪ tra relazioni schema-compatibili', 'Intersezione ∩ su proiezione Matricola'],
        rubric: [
          { label: 'Corsi INF/01 ∪ Corsi ING-INF/05 con schema compatibile', points: 2 },
          { label: 'Intersezione ∩ tra matricole che hanno superato uno di quei corsi e matricole con almeno una lode', points: 3 },
          { label: 'Join finale con STUDENTE per recuperare Nome e Cognome', points: 1 },
        ],
        solution: `\`\`\`text
-- 1) Unione dei corsi dei due settori (stesso schema CORSO)
CorsiAreaInf ← σ_{SSD = 'INF/01'}(CORSO) ∪ σ_{SSD = 'ING-INF/05'}(CORSO)

-- 2) Matricole degli studenti che hanno superato almeno un esame di quell'area
EsamiSup ← σ_{Voto >= 18}(ESAME)
MatrAreaInf ← π_{Matricola}(
    (EsamiSup ⋈_{EsamiSup.CodAppello = APPELLO.CodAppello} APPELLO)
    ⋈_{APPELLO.CodCorso = CorsiAreaInf.CodCorso} CorsiAreaInf
)

-- 3) Matricole degli studenti con almeno una lode
MatrConLode ← π_{Matricola}(σ_{Lode = 'S'}(ESAME))

-- 4) Intersezione su schema compatibile (Matricola) e join finale con STUDENTE
MatrValide ← MatrAreaInf ∩ MatrConLode
Ris ← π_{STUDENTE.Matricola, Nome, Cognome}(
    MatrValide ⋈_{MatrValide.Matricola = STUDENTE.Matricola} STUDENTE
)
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'AR',
        points: 7,
        title: '[Intermedio] Logica Negata con Differenza \\ ("MAI")',
        prompt:
          'Esprimere in Algebra Relazionale (commentando i passaggi): restituire Matricola, Nome e Cognome degli studenti del CDL \'Informatica\' che non hanno MAI sostenuto (nemmeno da ritirati) alcun esame di corsi tenuti da docenti del dipartimento \'DIETI\'.',
        patterns: ['Logica negata: Tutti \\ ChiViola', 'Compatibilità di schema su \\'],
        rubric: [
          { label: 'Individuazione corretta delle matricole che hanno sostenuto almeno un esame DIETI', points: 3 },
          { label: 'Differenza insiemistica \\ su schema compatibile (Matricola) dagli studenti di Informatica', points: 3 },
          { label: 'Proiezione finale con Nome e Cognome tramite join con STUDENTE', points: 1 },
        ],
        solution: `\`\`\`text
-- 1) Tutti gli studenti del CDL Informatica
StudInf ← σ_{CDL = 'Informatica'}(STUDENTE)
MatrInf ← π_{Matricola}(StudInf)

-- 2) Corsi e appelli di docenti del dipartimento DIETI
DocDieti ← σ_{Dipartimento = 'DIETI'}(DOCENTE)
CorsiDieti ← π_{CodCorso}(CORSO ⋈_{CORSO.CodDoc = DocDieti.CodDoc} DocDieti)
AppDieti ← π_{CodAppello}(APPELLO ⋈_{APPELLO.CodCorso = CorsiDieti.CodCorso} CorsiDieti)

-- 3) Matricole che hanno sostenuto almeno un esame in tali appelli
MatrConDieti ← π_{Matricola}(ESAME ⋈_{ESAME.CodAppello = AppDieti.CodAppello} AppDieti)

-- 4) Differenza insiemistica (Tutti di Informatica \\ Chi ha sostenuto esami DIETI)
MatrMaiDieti ← MatrInf \\ MatrConDieti

-- 5) Recupero Nome e Cognome
Ris ← π_{StudInf.Matricola, Nome, Cognome}(
    MatrMaiDieti ⋈_{MatrMaiDieti.Matricola = StudInf.Matricola} StudInf
)
\`\`\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'PRIMA',
        type: 'AR',
        points: 7,
        title: '[Intermedio] Self-Join "Almeno 2" senza operazioni di conteggio',
        prompt:
          'Esprimere in Algebra Relazionale (commentando i passaggi, SENZA usare operazioni di conteggio): restituire Matricola, Nome e Cognome degli studenti che hanno superato (Voto >= 18) almeno due corsi distinti tenuti dallo stesso docente.',
        patterns: ['Almeno 2 senza conteggi', 'Self-Join con ρ e disuguaglianza CodCorso <> CodCorso2'],
        rubric: [
          { label: 'Relazione di base (Matricola, CodCorso, CodDoc) per esami superati senza usare ℱ', points: 2 },
          { label: 'Ridenominazione ρ + Self-Join con stessa Matricola, stesso CodDoc e CodCorso <> CodCorso2', points: 4 },
          { label: 'Join finale con STUDENTE e proiezione richiesta', points: 1 },
        ],
        solution: `\`\`\`text
-- 1) Costruisco le triple (Matricola, CodCorso, CodDoc) per gli esami superati
EsamiSup ← σ_{Voto >= 18}(ESAME)
StudCorsoDoc ← π_{Matricola, CORSO.CodCorso, CodDoc}(
    (EsamiSup ⋈_{EsamiSup.CodAppello = APPELLO.CodAppello} APPELLO)
    ⋈_{APPELLO.CodCorso = CORSO.CodCorso} CORSO
)

-- 2) Rinomino tutti gli attributi per eseguire il Self-Join
SCD2 ← ρ_{Matricola2, CodCorso2, CodDoc2 ← Matricola, CodCorso, CodDoc}(StudCorsoDoc)

-- 3) Seleziono gli studenti con almeno 2 corsi distinti dello stesso docente
MatrAlmenoDue ← π_{Matricola}(
    StudCorsoDoc ⋈_{Matricola = Matricola2 AND CodDoc = CodDoc2 AND CodCorso <> CodCorso2} SCD2
)

-- 4) Recupero Nome e Cognome dello studente
Ris ← π_{STUDENTE.Matricola, Nome, Cognome}(
    MatrAlmenoDue ⋈_{MatrAlmenoDue.Matricola = STUDENTE.Matricola} STUDENTE
)
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: '[Intermedio-Avanzato] "Esattamente 1" senza operazioni di conteggio',
        prompt:
          'Esprimere in Algebra Relazionale (commentando i passaggi, SENZA usare operazioni di conteggio): restituire CodDoc, Nome e Cognome dei docenti che insegnano ESATTAMENTE un corso (né zero né due o più).',
        patterns: ['Esattamente 1 = AlmenoUno \\ AlmenoDue', 'Self-Join senza ℱ'],
        rubric: [
          { label: 'Insieme AlmenoUno dei docenti che insegnano almeno un corso', points: 2 },
          { label: 'Insieme AlmenoDue tramite ρ + Self-Join su CORSO (CodDoc=CodDoc2 AND CodCorso<>CodCorso2)', points: 3 },
          { label: 'Differenza AlmenoUno \\ AlmenoDue + join finale con DOCENTE', points: 3 },
        ],
        solution: `\`\`\`text
-- 1) Docenti che insegnano almeno un corso
DocAlmenoUno ← π_{CodDoc}(CORSO)

-- 2) Self-join su CORSO per trovare i docenti che insegnano almeno due corsi distinti
Corso2 ← ρ_{CodCorso2, Titolo2, CFU2, SSD2, CodDoc2 ← CodCorso, Titolo, CFU, SSD, CodDoc}(CORSO)
DocAlmenoDue ← π_{CodDoc}(
    CORSO ⋈_{CodDoc = CodDoc2 AND CodCorso <> CodCorso2} Corso2
)

-- 3) Differenza: chi insegna almeno 1 corso tranne chi ne insegna almeno 2 = esattamente 1
DocEsattUno ← DocAlmenoUno \\ DocAlmenoDue

-- 4) Join con DOCENTE per ottenere Nome e Cognome
Ris ← π_{DOCENTE.CodDoc, Nome, Cognome}(
    DocEsattUno ⋈_{DocEsattUno.CodDoc = DOCENTE.CodDoc} DOCENTE
)
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: '[Avanzato] Aggregazione ℱ_{COUNT} con Left Outer Join ⟕ (includere lo 0)',
        prompt:
          'Esprimere in Algebra Relazionale (commentando i passaggi): per OGNI corso presente in catalogo (inclusi i corsi senza appelli o senza esami superati), restituire CodCorso, Titolo e il numero di esami superati (Voto >= 18), riportando 0 in caso di assenza.',
        patterns: ['Left Outer Join ⟕ per preservare gli zeri', 'ℱ_{COUNT(attr)} (NULL conta 0)', 'Ridenominazione obbligatoria ρ dopo ℱ'],
        rubric: [
          { label: 'Join tra APPELLO ed esami superati, poi Left Outer Join ⟕ da CORSO', points: 3 },
          { label: 'Raggruppamento (CodCorso, Titolo) ℱ_{COUNT(Matricola)} su attributo non-chiave lato destro (NULL conta 0)', points: 3 },
          { label: 'Ridenominazione ρ della colonna aggregata generata da ℱ', points: 2 },
        ],
        solution: `\`\`\`text
-- 1) Collego gli esami superati al relativo CodCorso tramite APPELLO
EsamiSup ← σ_{Voto >= 18}(ESAME)
SupPerCorso ← π_{CodCorso, Matricola, EsamiSup.CodAppello}(
    EsamiSup ⋈_{EsamiSup.CodAppello = APPELLO.CodAppello} APPELLO
)

-- 2) Left Outer Join da CORSO per non perdere i corsi con 0 esami superati
TuttiCorsi ← CORSO ⟕_{CORSO.CodCorso = SupPerCorso.CodCorso} SupPerCorso

-- 3) Conto Matricola per corso (NULL conta 0!) e rinomino subito la colonna prodotta da ℱ
Ris ← ρ_{Ris(CodCorso, Titolo, NumEsamiSuperati)}(
    (CORSO.CodCorso, Titolo) ℱ_{COUNT(Matricola)}(TuttiCorsi)
)
\`\`\``,
      },
      {
        id: 'ex8',
        number: '08',
        part: 'PRIMA',
        type: 'AR',
        points: 9,
        title: '[Avanzato] Massimo per Gruppo in 2 Passi (ℱ + ρ + ⋈_θ, MAI conteggi innestati)',
        prompt:
          'Esprimere in Algebra Relazionale (commentando i passaggi): per ciascun Dipartimento, trovare CodDoc, Nome, Cognome e TotaleCFU del docente (o dei docenti a pari merito) che eroga il massimo numero complessivo di CFU tra i docenti del proprio dipartimento.',
        patterns: ['Massimo per gruppo in 2 passi (MAI MAX(SUM(...)))', 'Ridenominazione ρ dopo ogni ℱ', 'Join finale su gruppo + valore massimo'],
        rubric: [
          { label: 'Passo 1: (CodDoc) ℱ_{SUM(CFU)}(CORSO) + ridenominazione ρ + join con DOCENTE', points: 3 },
          { label: 'Passo 2: (Dipartimento) ℱ_{MAX(TotCFU)} + ridenominazione ρ (nessun conteggio innestato!)', points: 3 },
          { label: 'Join finale su Dipartimento e TotCFU = MaxCFU con gestione automatica pari merito', points: 3 },
        ],
        solution: `\`\`\`text
-- 1) Passo 1: sommo i CFU per ciascun docente e rinomino il risultato di ℱ
CfuDoc ← ρ_{CfuDoc(CodDoc, TotCFU)}(
    (CodDoc) ℱ_{SUM(CFU)}(CORSO)
)

-- 2) Associo a ciascun docente il suo Dipartimento e i dati anagrafici
DocConCfu ← π_{DOCENTE.CodDoc, Nome, Cognome, Dipartimento, TotCFU}(
    DOCENTE ⋈_{DOCENTE.CodDoc = CfuDoc.CodDoc} CfuDoc
)

-- 3) Passo 2: calcolo il massimo TotCFU per Dipartimento (2 passi distinti, MAI conteggi innestati!)
MaxPerDip ← ρ_{MaxPerDip(DipMax, MaxCFU)}(
    (Dipartimento) ℱ_{MAX(TotCFU)}(DocConCfu)
)

-- 4) Join finale su Dipartimento e uguaglianza col massimo (gestisce i pari merito)
Ris ← π_{Dipartimento, CodDoc, Nome, Cognome, TotCFU}(
    DocConCfu ⋈_{Dipartimento = DipMax AND TotCFU = MaxCFU} MaxPerDip
)
\`\`\``,
      },
      {
        id: 'ex9',
        number: '09',
        part: 'PRIMA',
        type: 'AR',
        points: 9,
        title: '[30L] Quantificazione Universale "TUTTI" con × e Doppia Differenza \\ (MAI ÷!)',
        prompt:
          'Esprimere in Algebra Relazionale (commentando i passaggi): restituire Matricola, Nome e Cognome degli studenti che hanno superato (Voto >= 18) TUTTI i corsi del settore scientifico-disciplinare SSD = \'INF/01\'. (Attenzione: l\'operatore di divisione ÷ è fuori programma!)',
        patterns: ['TUTTI con × + doppia \\ (Lez. 14)', 'Ideale \\ Realtà -> Tutti \\ Mancanti'],
        rubric: [
          { label: 'Estrazione insieme target CorsiInf e coppie reali (Matricola, CodCorso) superate', points: 3 },
          { label: 'Costruzione Ideale ← π_{Matricola}(STUDENTE) × CorsiInf e Mancanti ← Ideale \\ Realtà', points: 4 },
          { label: 'Seconda differenza Tutti \\ π_{Matricola}(Mancanti) + join con STUDENTE (zero uso di ÷)', points: 2 },
        ],
        solution: `\`\`\`text
-- 1) Insieme dei corsi target (SSD = 'INF/01')
CorsiInf ← π_{CodCorso}(σ_{SSD = 'INF/01'}(CORSO))

-- 2) Coppie reali (Matricola, CodCorso) di esami superati per corsi INF/01
EsamiSup ← σ_{Voto >= 18}(ESAME)
Realta ← π_{Matricola, APPELLO.CodCorso}(
    (EsamiSup ⋈_{EsamiSup.CodAppello = APPELLO.CodAppello} APPELLO)
    ⋈_{APPELLO.CodCorso = CorsiInf.CodCorso} CorsiInf
)

-- 3) Prodotto cartesiano Ideale: ogni studente abbinato a tutti i corsi INF/01
TuttiStud ← π_{Matricola}(STUDENTE)
Ideale ← TuttiStud × CorsiInf

-- 4) Prima differenza: coppie (Matricola, CodCorso) mancanti
Mancanti ← Ideale \\ Realta

-- 5) Seconda differenza: tolgo gli studenti cui manca almeno un corso INF/01
StudTuttiInf ← TuttiStud \\ π_{Matricola}(Mancanti)

-- 6) Recupero Nome e Cognome
Ris ← π_{STUDENTE.Matricola, Nome, Cognome}(
    StudTuttiInf ⋈_{StudTuttiInf.Matricola = STUDENTE.Matricola} STUDENTE
)
\`\`\``,
      },
      {
        id: 'ex10',
        number: '10',
        part: 'PRIMA',
        type: 'AR',
        points: 10,
        title: '[30L] Combinato Stile Appello 2026: Logica Negata + ℱ_{AVG} + Max per Gruppo',
        prompt:
          'Esprimere in Algebra Relazionale (commentando i passaggi): tra i corsi tenuti da docenti del dipartimento \'DIETI\' per i quali NESSUNO studente del CDL \'Ingegneria\' ha mai riportato un voto superato inferiore a 24, individuare per ciascun SSD il CodCorso, il Titolo e la MediaVoti del corso (o dei corsi a pari merito) con la media dei voti superati più alta.',
        patterns: ['Logica negata \\', 'Aggregazione ℱ_{AVG} con ρ', 'Massimo per gruppo SSD in 2 passi'],
        rubric: [
          { label: 'Filtro corsi DIETI ed esclusione con \\ dei corsi che violano la condizione sugli studenti di Ingegneria', points: 3 },
          { label: 'Passo 1: media voti superati per corso valido con ℱ_{AVG(Voto)} + ρ', points: 3 },
          { label: 'Passo 2: massimo MediaVoti per SSD con ℱ_{MAX} + ρ + join finale', points: 4 },
        ],
        solution: `\`\`\`text
-- 1) Corsi tenuti da docenti del dipartimento DIETI
DocDieti ← σ_{Dipartimento = 'DIETI'}(DOCENTE)
CorsiDieti ← π_{CodCorso, Titolo, SSD}(
    CORSO ⋈_{CORSO.CodDoc = DocDieti.CodDoc} DocDieti
)

-- 2) Esami superati collegati a corso e CDL dello studente
EsamiSup ← σ_{Voto >= 18}(ESAME)
EsamiDett ← π_{EsamiSup.Matricola, APPELLO.CodCorso, Voto, CDL}(
    (EsamiSup ⋈_{EsamiSup.CodAppello = APPELLO.CodAppello} APPELLO)
    ⋈_{EsamiSup.Matricola = STUDENTE.Matricola} STUDENTE
)

-- 3) Corsi che violano il vincolo (almeno uno studente di Ingegneria con voto < 24)
CorsiViol ← π_{CodCorso}(σ_{CDL = 'Ingegneria' AND Voto < 24}(EsamiDett))

-- 4) Corsi DIETI ammissibili tramite differenza \\
CodValidi ← π_{CodCorso}(CorsiDieti) \\ CorsiViol
CorsiValidi ← π_{CorsiDieti.CodCorso, Titolo, SSD}(
    CorsiDieti ⋈_{CorsiDieti.CodCorso = CodValidi.CodCorso} CodValidi
)

-- 5) Passo 1 aggregazione: media dei voti superati per ciascun corso valido
EsamiValidi ← π_{CorsiValidi.CodCorso, Titolo, SSD, Voto}(
    CorsiValidi ⋈_{CorsiValidi.CodCorso = EsamiDett.CodCorso} EsamiDett
)
MedieCorsi ← ρ_{MedieCorsi(CodCorso, Titolo, SSD, MediaVoti)}(
    (CodCorso, Titolo, SSD) ℱ_{AVG(Voto)}(EsamiValidi)
)

-- 6) Passo 2 aggregazione: massimo della media per ciascun SSD
MaxSSD ← ρ_{MaxSSD(SSDMax, MaxMedia)}(
    (SSD) ℱ_{MAX(MediaVoti)}(MedieCorsi)
)

-- 7) Join finale su SSD e MediaVoti = MaxMedia
Ris ← π_{SSD, CodCorso, Titolo, MediaVoti}(
    MedieCorsi ⋈_{SSD = SSDMax AND MediaVoti = MaxMedia} MaxSSD
)
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // PACK 2 — LAB M3: SQL CON SANDBOX LIVE (10 esercizi)
  // =========================================================================
  {
    id: 'lab-sql-sandbox',
    folder: 'course-labs/lab-sql-sandbox',
    category: 'COURSE_LAB',
    title: 'Lab M3 — SQL con Sandbox Live (Base → 30L)',
    realDate: 'Laboratorio Corso — Modulo M3 (Lez. 12–17)',
    format: 'SOLO_PRIMA',
    durationMinutes: 150,
    domainName: 'Libreria Online — Clienti, Autori, Libri, Ordini e Dettagli',
    domainSummary:
      'CLIENTE(IdCliente, Nome, Cognome, Citta, Email parziale), AUTORE(IdAutore, Nome, Cognome, Nazionalita), LIBRO(ISBN, Titolo, Categoria, Prezzo, AnnoPubb, IdAutore), ORDINE(IdOrdine, IdCliente, DataOrdine, DataSpedizione parziale), DETTAGLIO_ORDINE(IdOrdine, ISBN, Quantita, PrezzoUnitario). Dataset live con 33 righe comprensivo di valori NULL, clienti con 0 ordini, libri mai ordinati e pari merito esatti!',
    schema: [
      {
        name: 'CLIENTE',
        columns: [
          { name: 'IdCliente', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Citta' },
          { name: 'Email', nullable: true },
        ],
      },
      {
        name: 'AUTORE',
        columns: [
          { name: 'IdAutore', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Nazionalita' },
        ],
      },
      {
        name: 'LIBRO',
        columns: [
          { name: 'ISBN', pk: true },
          { name: 'Titolo' },
          { name: 'Categoria' },
          { name: 'Prezzo' },
          { name: 'AnnoPubb' },
          { name: 'IdAutore', fk: 'AUTORE.IdAutore' },
        ],
      },
      {
        name: 'ORDINE',
        columns: [
          { name: 'IdOrdine', pk: true },
          { name: 'IdCliente', fk: 'CLIENTE.IdCliente' },
          { name: 'DataOrdine' },
          { name: 'DataSpedizione', nullable: true },
        ],
      },
      {
        name: 'DETTAGLIO_ORDINE',
        columns: [
          { name: 'IdOrdine', pk: true, fk: 'ORDINE.IdOrdine' },
          { name: 'ISBN', pk: true, fk: 'LIBRO.ISBN' },
          { name: 'Quantita' },
          { name: 'PrezzoUnitario' },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE CLIENTE (
        IdCliente TEXT PRIMARY KEY,
        Nome TEXT NOT NULL,
        Cognome TEXT NOT NULL,
        Citta TEXT NOT NULL,
        Email TEXT
      );
      CREATE TABLE AUTORE (
        IdAutore TEXT PRIMARY KEY,
        Nome TEXT NOT NULL,
        Cognome TEXT NOT NULL,
        Nazionalita TEXT NOT NULL
      );
      CREATE TABLE LIBRO (
        ISBN TEXT PRIMARY KEY,
        Titolo TEXT NOT NULL,
        Categoria TEXT NOT NULL,
        Prezzo REAL NOT NULL,
        AnnoPubb INTEGER NOT NULL,
        IdAutore TEXT NOT NULL
      );
      CREATE TABLE ORDINE (
        IdOrdine TEXT PRIMARY KEY,
        IdCliente TEXT NOT NULL,
        DataOrdine TEXT NOT NULL,
        DataSpedizione TEXT
      );
      CREATE TABLE DETTAGLIO_ORDINE (
        IdOrdine TEXT NOT NULL,
        ISBN TEXT NOT NULL,
        Quantita INTEGER NOT NULL,
        PrezzoUnitario REAL NOT NULL,
        PRIMARY KEY (IdOrdine, ISBN)
      );

      -- 6 Clienti (include Email NULL e 2 clienti con 0 ordini: C5, C6)
      INSERT INTO CLIENTE VALUES ('C1', 'Mario',  'Rossi',   'Napoli', 'mario.rossi@mail.it');
      INSERT INTO CLIENTE VALUES ('C2', 'Giulia', 'Bianchi', 'Roma',   'giulia.bianchi@mail.it');
      INSERT INTO CLIENTE VALUES ('C3', 'Luca',   'Esposito','Napoli', NULL);
      INSERT INTO CLIENTE VALUES ('C4', 'Sara',   'Conti',   'Milano', 'sara.conti@mail.it');
      INSERT INTO CLIENTE VALUES ('C5', 'Marco',  'Greco',   'Napoli', 'marco.greco@mail.it');
      INSERT INTO CLIENTE VALUES ('C6', 'Elena',  'Ferrari', 'Torino', NULL);

      -- 4 Autori (A4 mai venduto)
      INSERT INTO AUTORE VALUES ('A1', 'Umberto', 'Eco',      'Italiana');
      INSERT INTO AUTORE VALUES ('A2', 'Italo',   'Calvino',  'Italiana');
      INSERT INTO AUTORE VALUES ('A3', 'Isaac',   'Asimov',   'Americana');
      INSERT INTO AUTORE VALUES ('A4', 'Elena',   'Ferrante', 'Italiana');

      -- 7 Libri su 3 Categorie (L6 e L7 mai ordinati)
      INSERT INTO LIBRO VALUES ('L1', 'Il Nome della Rosa',     'Romanzo',      20.00, 1980, 'A1');
      INSERT INTO LIBRO VALUES ('L2', 'Il Pendolo di Foucault', 'Romanzo',      24.00, 1988, 'A1');
      INSERT INTO LIBRO VALUES ('L3', 'Le Citta Invisibili',    'Romanzo',      14.00, 1972, 'A2');
      INSERT INTO LIBRO VALUES ('L4', 'Lezioni Americane',      'Saggio',       16.00, 1988, 'A2');
      INSERT INTO LIBRO VALUES ('L5', 'Fondazione',             'Fantascienza', 18.00, 1951, 'A3');
      INSERT INTO LIBRO VALUES ('L6', 'Io Robot',               'Fantascienza', 12.00, 1950, 'A3');
      INSERT INTO LIBRO VALUES ('L7', 'La Frantumaglia',        'Saggio',       22.00, 2003, 'A4');

      -- 7 Ordini (include DataSpedizione NULL su O4 e O7; ordini multipli su C1, C2, C3)
      INSERT INTO ORDINE VALUES ('O1', 'C1', '2025-01-10', '2025-01-12');
      INSERT INTO ORDINE VALUES ('O2', 'C1', '2025-05-20', '2025-05-22');
      INSERT INTO ORDINE VALUES ('O3', 'C2', '2025-02-15', '2025-02-18');
      INSERT INTO ORDINE VALUES ('O4', 'C2', '2025-06-01', NULL);
      INSERT INTO ORDINE VALUES ('O5', 'C3', '2025-03-10', '2025-03-14');
      INSERT INTO ORDINE VALUES ('O6', 'C3', '2025-04-25', '2025-04-28');
      INSERT INTO ORDINE VALUES ('O7', 'C4', '2025-05-05', NULL);

      -- 9 Dettagli Ordine (C1 e C2 pari merito a 80.00; C1 e C4 hanno comprato TUTTI i libri di Eco: L1 e L2)
      INSERT INTO DETTAGLIO_ORDINE VALUES ('O1', 'L1', 1, 20.00);
      INSERT INTO DETTAGLIO_ORDINE VALUES ('O1', 'L2', 1, 24.00);
      INSERT INTO DETTAGLIO_ORDINE VALUES ('O2', 'L5', 2, 18.00);
      INSERT INTO DETTAGLIO_ORDINE VALUES ('O3', 'L2', 2, 24.00);
      INSERT INTO DETTAGLIO_ORDINE VALUES ('O4', 'L4', 2, 16.00);
      INSERT INTO DETTAGLIO_ORDINE VALUES ('O5', 'L1', 1, 20.00);
      INSERT INTO DETTAGLIO_ORDINE VALUES ('O6', 'L3', 2, 14.00);
      INSERT INTO DETTAGLIO_ORDINE VALUES ('O7', 'L1', 1, 20.00);
      INSERT INTO DETTAGLIO_ORDINE VALUES ('O7', 'L2', 1, 24.00);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'SQL',
        points: 5,
        title: '[Base] Filtri composti, Join e Ordinamento',
        prompt:
          'Scrivere una interrogazione SQL che restituisca Titolo, Categoria, Prezzo e Cognome dell\'autore per tutti i libri di categoria \'Romanzo\' oppure \'Fantascienza\' pubblicati dopo il 1950 con Prezzo >= 15, ordinati per Prezzo decrescente e a parità di prezzo per Titolo crescente.',
        patterns: ['JOIN esplicito', 'WHERE con parentesi su OR/AND', 'ORDER BY multiplo'],
        referenceSql: `SELECT L.Titolo, L.Categoria, L.Prezzo, A.Cognome AS CognomeAutore
FROM LIBRO AS L
JOIN AUTORE AS A ON L.IdAutore = A.IdAutore
WHERE (L.Categoria = 'Romanzo' OR L.Categoria = 'Fantascienza')
  AND L.AnnoPubb > 1950
  AND L.Prezzo >= 15
ORDER BY L.Prezzo DESC, L.Titolo ASC;`,
        rubric: [
          { label: 'JOIN corretto tra LIBRO e AUTORE su IdAutore', points: 2 },
          { label: 'Condizioni WHERE corrette con parentesi su OR + ORDER BY DESC/ASC', points: 3 },
        ],
        solution: `\`\`\`sql
SELECT L.Titolo, L.Categoria, L.Prezzo, A.Cognome AS CognomeAutore
FROM LIBRO AS L
JOIN AUTORE AS A ON L.IdAutore = A.IdAutore
WHERE (L.Categoria = 'Romanzo' OR L.Categoria = 'Fantascienza')
  AND L.AnnoPubb > 1950
  AND L.Prezzo >= 15
ORDER BY L.Prezzo DESC, L.Titolo ASC;
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 6,
        title: '[Base] Aggregazione GROUP BY e filtro gruppi HAVING',
        prompt:
          'Scrivere una interrogazione SQL che, per ogni Categoria per la quale sono state vendute complessivamente almeno 2 copie, restituisca Categoria, il numero di titoli distinti ordinati e il ricavo totale (somma di Quantita * PrezzoUnitario).',
        patterns: ['GROUP BY + HAVING', 'COUNT(DISTINCT ...)', 'SUM(Quantita * PrezzoUnitario)'],
        referenceSql: `SELECT L.Categoria,
       COUNT(DISTINCT D.ISBN) AS NumTitoliOrdinati,
       SUM(D.Quantita * D.PrezzoUnitario) AS RicavoTotale
FROM LIBRO AS L
JOIN DETTAGLIO_ORDINE AS D ON L.ISBN = D.ISBN
GROUP BY L.Categoria
HAVING SUM(D.Quantita) >= 2;`,
        rubric: [
          { label: 'JOIN tra LIBRO e DETTAGLIO_ORDINE + GROUP BY L.Categoria', points: 2 },
          { label: 'Aggregazioni COUNT(DISTINCT D.ISBN) e SUM(D.Quantita * D.PrezzoUnitario)', points: 2 },
          { label: 'Filtro sui gruppi in HAVING SUM(D.Quantita) >= 2 (mai in WHERE!)', points: 2 },
        ],
        solution: `\`\`\`sql
SELECT L.Categoria,
       COUNT(DISTINCT D.ISBN) AS NumTitoliOrdinati,
       SUM(D.Quantita * D.PrezzoUnitario) AS RicavoTotale
FROM LIBRO AS L
JOIN DETTAGLIO_ORDINE AS D ON L.ISBN = D.ISBN
GROUP BY L.Categoria
HAVING SUM(D.Quantita) >= 2;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'SQL',
        points: 6,
        title: '[Intermedio] LEFT OUTER JOIN per includere entità con 0 occorrenze',
        prompt:
          'Scrivere una interrogazione SQL che restituisca per TUTTI i clienti registrati (inclusi coloro che non hanno mai effettuato ordini) IdCliente, Nome, Cognome e il numero totale di ordini effettuati (0 se nessuno).',
        patterns: ['LEFT OUTER JOIN', 'COUNT(O.IdOrdine) per contare 0 sui NULL', 'GROUP BY coerente con SELECT'],
        referenceSql: `SELECT C.IdCliente, C.Nome, C.Cognome, COUNT(O.IdOrdine) AS NumOrdini
FROM CLIENTE AS C
LEFT OUTER JOIN ORDINE AS O ON C.IdCliente = O.IdCliente
GROUP BY C.IdCliente, C.Nome, C.Cognome;`,
        rubric: [
          { label: 'LEFT OUTER JOIN da CLIENTE verso ORDINE', points: 2 },
          { label: 'COUNT(O.IdOrdine) (e NON COUNT(*) che restituirebbe 1 per i clienti senza ordini!)', points: 2 },
          { label: 'GROUP BY contenente tutti gli attributi non aggregati della SELECT', points: 2 },
        ],
        solution: `\`\`\`sql
SELECT C.IdCliente, C.Nome, C.Cognome, COUNT(O.IdOrdine) AS NumOrdini
FROM CLIENTE AS C
LEFT OUTER JOIN ORDINE AS O ON C.IdCliente = O.IdCliente
GROUP BY C.IdCliente, C.Nome, C.Cognome;
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'SQL',
        points: 6,
        title: '[Intermedio] Differenza insiemistica con EXCEPT (mai MINUS!)',
        prompt:
          'Scrivere una interrogazione SQL che utilizzi l\'operatore insiemistico EXCEPT per restituire ISBN e Titolo dei libri presenti in catalogo che non sono mai stati inclusi in alcun ordine.',
        patterns: ['EXCEPT (standard del corso, mai MINUS)', 'Compatibilità di schema tra i due rami'],
        referenceSql: `SELECT L.ISBN, L.Titolo
FROM LIBRO AS L
EXCEPT
SELECT L.ISBN, L.Titolo
FROM LIBRO AS L
JOIN DETTAGLIO_ORDINE AS D ON L.ISBN = D.ISBN;`,
        rubric: [
          { label: 'Uso corretto di EXCEPT (non MINUS)', points: 3 },
          { label: 'Due SELECT con stesso numero, ordine e tipo di colonne (ISBN, Titolo)', points: 3 },
        ],
        solution: `\`\`\`sql
SELECT L.ISBN, L.Titolo
FROM LIBRO AS L
EXCEPT
SELECT L.ISBN, L.Titolo
FROM LIBRO AS L
JOIN DETTAGLIO_ORDINE AS D ON L.ISBN = D.ISBN;
\`\`\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'PRIMA',
        type: 'SQL',
        points: 7,
        title: '[Intermedio] Subquery correlata NOT EXISTS (evita la trappola NULL di NOT IN)',
        prompt:
          'Scrivere una interrogazione SQL che restituisca IdCliente, Nome e Cognome dei clienti che hanno effettuato almeno un ordine, ma non hanno MAI ordinato alcun libro di categoria \'Fantascienza\'.',
        patterns: ['EXISTS / NOT EXISTS correlato', 'Distinzione tra clienti con almeno 1 ordine e clienti con 0 ordini'],
        referenceSql: `SELECT DISTINCT C.IdCliente, C.Nome, C.Cognome
FROM CLIENTE AS C
JOIN ORDINE AS O ON C.IdCliente = O.IdCliente
WHERE NOT EXISTS (
    SELECT 1
    FROM ORDINE AS O2
    JOIN DETTAGLIO_ORDINE AS D ON O2.IdOrdine = D.IdOrdine
    JOIN LIBRO AS L ON D.ISBN = L.ISBN
    WHERE O2.IdCliente = C.IdCliente
      AND L.Categoria = 'Fantascienza'
);`,
        rubric: [
          { label: 'Join con ORDINE + DISTINCT per garantire che il cliente abbia almeno un ordine', points: 3 },
          { label: 'Subquery correlata NOT EXISTS che verifica l\'assenza di ordini di categoria Fantascienza', points: 4 },
        ],
        solution: `\`\`\`sql
SELECT DISTINCT C.IdCliente, C.Nome, C.Cognome
FROM CLIENTE AS C
JOIN ORDINE AS O ON C.IdCliente = O.IdCliente
WHERE NOT EXISTS (
    SELECT 1
    FROM ORDINE AS O2
    JOIN DETTAGLIO_ORDINE AS D ON O2.IdOrdine = D.IdOrdine
    JOIN LIBRO AS L ON D.ISBN = L.ISBN
    WHERE O2.IdCliente = C.IdCliente
      AND L.Categoria = 'Fantascienza'
);
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: '[Avanzato] CREATE VIEW + Massimo con = (SELECT MAX(...))',
        prompt:
          'Scrivere una interrogazione SQL (usando CREATE VIEW, MAI WITH/CTE né LIMIT!) che restituisca IdAutore, Nome, Cognome e TotaleCopie dell\'autore (o degli autori a pari merito) che ha venduto il massimo numero complessivo di copie.',
        patterns: ['CREATE VIEW per scomporre aggregazioni', 'Subquery scalare = (SELECT MAX(...))', 'Gestione pari merito'],
        referenceSql: `CREATE VIEW CopiePerAutore AS
SELECT A.IdAutore, A.Nome, A.Cognome, SUM(D.Quantita) AS TotaleCopie
FROM AUTORE AS A
JOIN LIBRO AS L ON A.IdAutore = L.IdAutore
JOIN DETTAGLIO_ORDINE AS D ON L.ISBN = D.ISBN
GROUP BY A.IdAutore, A.Nome, A.Cognome;

SELECT IdAutore, Nome, Cognome, TotaleCopie
FROM CopiePerAutore
WHERE TotaleCopie = (
    SELECT MAX(TotaleCopie)
    FROM CopiePerAutore
);`,
        rubric: [
          { label: 'CREATE VIEW CopiePerAutore con JOIN corretto e GROUP BY completo', points: 4 },
          { label: 'SELECT finale filtrata con = (SELECT MAX(TotaleCopie) FROM CopiePerAutore)', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE VIEW CopiePerAutore AS
SELECT A.IdAutore, A.Nome, A.Cognome, SUM(D.Quantita) AS TotaleCopie
FROM AUTORE AS A
JOIN LIBRO AS L ON A.IdAutore = L.IdAutore
JOIN DETTAGLIO_ORDINE AS D ON L.ISBN = D.ISBN
GROUP BY A.IdAutore, A.Nome, A.Cognome;

SELECT IdAutore, Nome, Cognome, TotaleCopie
FROM CopiePerAutore
WHERE TotaleCopie = (
    SELECT MAX(TotaleCopie)
    FROM CopiePerAutore
);
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: '[Avanzato] Massimo a Pari Merito con Quantificatore >= ALL',
        prompt:
          'Scrivere una interrogazione SQL che utilizzi CREATE VIEW e il quantificatore >= ALL per individuare IdCliente, Nome, Cognome e SpesaTotale dei clienti con la massima spesa complessiva (nel dataset C1 e C2 sono a pari merito a 80.00: devono comparire entrambi!).',
        patterns: ['CREATE VIEW + >= ALL', 'Pari merito garantito senza LIMIT/RANK'],
        referenceSql: `CREATE VIEW SpesaClienti AS
SELECT C.IdCliente, C.Nome, C.Cognome, SUM(D.Quantita * D.PrezzoUnitario) AS SpesaTotale
FROM CLIENTE AS C
JOIN ORDINE AS O ON C.IdCliente = O.IdCliente
JOIN DETTAGLIO_ORDINE AS D ON O.IdOrdine = D.IdOrdine
GROUP BY C.IdCliente, C.Nome, C.Cognome;

SELECT IdCliente, Nome, Cognome, SpesaTotale
FROM SpesaClienti
WHERE SpesaTotale >= ALL (
    SELECT SpesaTotale
    FROM SpesaClienti
);`,
        rubric: [
          { label: 'CREATE VIEW SpesaClienti con SUM(Quantita * PrezzoUnitario) e GROUP BY completo', points: 4 },
          { label: 'Selezione del massimo tramite >= ALL (restituisce tutti i pari merito)', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE VIEW SpesaClienti AS
SELECT C.IdCliente, C.Nome, C.Cognome, SUM(D.Quantita * D.PrezzoUnitario) AS SpesaTotale
FROM CLIENTE AS C
JOIN ORDINE AS O ON C.IdCliente = O.IdCliente
JOIN DETTAGLIO_ORDINE AS D ON O.IdOrdine = D.IdOrdine
GROUP BY C.IdCliente, C.Nome, C.Cognome;

SELECT IdCliente, Nome, Cognome, SpesaTotale
FROM SpesaClienti
WHERE SpesaTotale >= ALL (
    SELECT SpesaTotale
    FROM SpesaClienti
);
\`\`\``,
      },
      {
        id: 'ex8',
        number: '08',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: '[Avanzato] Confronto con la Media del Proprio Gruppo (Subquery Correlata)',
        prompt:
          'Scrivere una interrogazione SQL che restituisca ISBN, Titolo, Categoria e Prezzo dei libri il cui prezzo è strettamente superiore al prezzo medio dei libri appartenenti alla stessa categoria.',
        patterns: ['Subquery correlata in WHERE con AVG', 'Confronto per gruppo senza Window Functions'],
        referenceSql: `SELECT L.ISBN, L.Titolo, L.Categoria, L.Prezzo
FROM LIBRO AS L
WHERE L.Prezzo > (
    SELECT AVG(L2.Prezzo)
    FROM LIBRO AS L2
    WHERE L2.Categoria = L.Categoria
);`,
        rubric: [
          { label: 'Subquery correlata su L2.Categoria = L.Categoria nella clausola WHERE', points: 5 },
          { label: 'Confronto stretto > AVG(L2.Prezzo) senza subquery in SELECT né OVER()', points: 3 },
        ],
        solution: `\`\`\`sql
SELECT L.ISBN, L.Titolo, L.Categoria, L.Prezzo
FROM LIBRO AS L
WHERE L.Prezzo > (
    SELECT AVG(L2.Prezzo)
    FROM LIBRO AS L2
    WHERE L2.Categoria = L.Categoria
);
\`\`\``,
      },
      {
        id: 'ex9',
        number: '09',
        part: 'PRIMA',
        type: 'SQL',
        points: 9,
        title: '[30L] Divisione Relazionale in SQL: Doppio NOT EXISTS ("TUTTI i libri di...")',
        prompt:
          'Scrivere una interrogazione SQL che restituisca IdCliente, Nome e Cognome dei clienti che hanno ordinato TUTTI i libri scritti dall\'autore di cognome \'Eco\' (usando il doppio NOT EXISTS).',
        patterns: ['Doppio NOT EXISTS per quantificazione universale TUTTI', 'Nessun libro di Eco che il cliente non abbia ordinato'],
        referenceSql: `SELECT C.IdCliente, C.Nome, C.Cognome
FROM CLIENTE AS C
WHERE NOT EXISTS (
    SELECT 1
    FROM LIBRO AS L
    JOIN AUTORE AS A ON L.IdAutore = A.IdAutore
    WHERE A.Cognome = 'Eco'
      AND NOT EXISTS (
          SELECT 1
          FROM ORDINE AS O
          JOIN DETTAGLIO_ORDINE AS D ON O.IdOrdine = D.IdOrdine
          WHERE O.IdCliente = C.IdCliente
            AND D.ISBN = L.ISBN
      )
);`,
        rubric: [
          { label: 'Struttura esterna NOT EXISTS sui libri dell\'autore Eco', points: 4 },
          { label: 'Struttura interna NOT EXISTS che correla sia C.IdCliente sia L.ISBN', points: 5 },
        ],
        solution: `\`\`\`sql
SELECT C.IdCliente, C.Nome, C.Cognome
FROM CLIENTE AS C
WHERE NOT EXISTS (
    SELECT 1
    FROM LIBRO AS L
    JOIN AUTORE AS A ON L.IdAutore = A.IdAutore
    WHERE A.Cognome = 'Eco'
      AND NOT EXISTS (
          SELECT 1
          FROM ORDINE AS O
          JOIN DETTAGLIO_ORDINE AS D ON O.IdOrdine = D.IdOrdine
          WHERE O.IdCliente = C.IdCliente
            AND D.ISBN = L.ISBN
      )
);
\`\`\``,
      },
      {
        id: 'ex10',
        number: '10',
        part: 'PRIMA',
        type: 'SQL',
        points: 9,
        title: '[30L] Ultimo Ordine di Ogni Cliente + Importo Totale (Stile 09-01-2024)',
        prompt:
          'Scrivere una interrogazione SQL (usando CREATE VIEW, MAI ROW_NUMBER/OVER!) che, per ciascun cliente che ha effettuato almeno un ordine, restituisca IdCliente, Nome, Cognome, IdOrdine, DataOrdine e l\'ImportoUltimoOrdine (somma di Quantita * PrezzoUnitario) relativo al suo ULTIMO ordine in ordine cronologico.',
        patterns: ['CREATE VIEW UltimoEvento con MAX(DataOrdine) correlato', 'JOIN + SUM + GROUP BY completo'],
        referenceSql: `CREATE VIEW UltimoOrdineCliente AS
SELECT O.IdOrdine, O.IdCliente, O.DataOrdine
FROM ORDINE AS O
WHERE O.DataOrdine = (
    SELECT MAX(O2.DataOrdine)
    FROM ORDINE AS O2
    WHERE O2.IdCliente = O.IdCliente
);

SELECT C.IdCliente, C.Nome, C.Cognome, U.IdOrdine, U.DataOrdine,
       SUM(D.Quantita * D.PrezzoUnitario) AS ImportoUltimoOrdine
FROM UltimoOrdineCliente AS U
JOIN CLIENTE AS C ON U.IdCliente = C.IdCliente
JOIN DETTAGLIO_ORDINE AS D ON U.IdOrdine = D.IdOrdine
GROUP BY C.IdCliente, C.Nome, C.Cognome, U.IdOrdine, U.DataOrdine;`,
        rubric: [
          { label: 'CREATE VIEW UltimoOrdineCliente con subquery correlata MAX(O2.DataOrdine)', points: 4 },
          { label: 'JOIN con CLIENTE e DETTAGLIO_ORDINE + SUM(Quantita * PrezzoUnitario)', points: 3 },
          { label: 'GROUP BY coerente con tutte le colonne non aggregate della SELECT', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE VIEW UltimoOrdineCliente AS
SELECT O.IdOrdine, O.IdCliente, O.DataOrdine
FROM ORDINE AS O
WHERE O.DataOrdine = (
    SELECT MAX(O2.DataOrdine)
    FROM ORDINE AS O2
    WHERE O2.IdCliente = O.IdCliente
);

SELECT C.IdCliente, C.Nome, C.Cognome, U.IdOrdine, U.DataOrdine,
       SUM(D.Quantita * D.PrezzoUnitario) AS ImportoUltimoOrdine
FROM UltimoOrdineCliente AS U
JOIN CLIENTE AS C ON U.IdCliente = C.IdCliente
JOIN DETTAGLIO_ORDINE AS D ON U.IdOrdine = D.IdOrdine
GROUP BY C.IdCliente, C.Nome, C.Cognome, U.IdOrdine, U.DataOrdine;
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // PACK 3 — LAB M4: VINCOLI & ASSERTION (LEZIONE 18 UFFICIALE + EXTRA) (8 esercizi)
  // =========================================================================
  {
    id: 'lab-vincoli-lez18',
    folder: 'course-labs/lab-vincoli-lez18',
    category: 'COURSE_LAB',
    title: 'Lab M4 — Vincoli & Assertion (Lezione 18 Ufficiale + Extra)',
    realDate: 'Laboratorio Corso — Modulo M4 (Lez. 7, 11, 12, 18)',
    format: 'SOLO_PRIMA',
    durationMinutes: 120,
    domainName: 'Schemi Ufficiali Lezione 18 — Documento/Libro/Articolo, Albero/Nodo/Arco, Impiegato/Dipartimento/Progetto',
    domainSummary:
      'Include i 3 schemi ufficiali della Lezione 18 della Prof. Sangiovanni: (1) DOCUMENTO(DOI, Titolo, Anno, [variante sl.11: ISBN_libro, id_articolo]), LIBRO(ISBN, casa_ed, DOI_DOC), ARTICOLO(id_articolo, tipoarticolo, ISSN_rivista, nome_conf, luogo, data, DOI_DOC); (2) ALBERO(codAlbero, codRadice), NODO(codN, etichetta, codAlbero), ARCO(codA, sorgente, destinazione, etichetta, codAlbero); (3) DIPARTIMENTO(idDipartimento, NomeDip, Sede, Budget), IMPIEGATO(Matricola, Nome, Cognome, TipoContratto, Stipendio, DataAssunzione, DataFineContratto, numeroDipartimento), PROGETTO(CodProg, Titolo, DataInizio, DataFine, BudgetProg, idDipartimento), PARTECIPA_PROG(Matricola, CodProg, Ruolo, OreSettimanali).',
    schema: [
      {
        name: 'DOCUMENTO',
        columns: [
          { name: 'DOI', pk: true },
          { name: 'Titolo' },
          { name: 'Anno' },
          { name: 'ISBN_libro', nullable: true, note: 'Solo variante Lez. 18 sl. 11' },
          { name: 'id_articolo', nullable: true, note: 'Solo variante Lez. 18 sl. 11' },
        ],
      },
      {
        name: 'LIBRO',
        columns: [
          { name: 'ISBN', pk: true },
          { name: 'casa_ed' },
          { name: 'DOI_DOC', fk: 'DOCUMENTO.DOI', nullable: true },
        ],
      },
      {
        name: 'ARTICOLO',
        columns: [
          { name: 'id_articolo', pk: true },
          { name: 'tipoarticolo' },
          { name: 'ISSN_rivista', nullable: true },
          { name: 'nome_conf', nullable: true },
          { name: 'luogo', nullable: true },
          { name: 'data', nullable: true },
          { name: 'DOI_DOC', fk: 'DOCUMENTO.DOI', nullable: true },
        ],
      },
      {
        name: 'ALBERO',
        columns: [
          { name: 'codAlbero', pk: true },
          { name: 'codRadice' },
        ],
      },
      {
        name: 'NODO',
        columns: [
          { name: 'codN', pk: true },
          { name: 'codAlbero', pk: true, fk: 'ALBERO.codAlbero' },
          { name: 'etichetta' },
        ],
      },
      {
        name: 'ARCO',
        columns: [
          { name: 'codA', pk: true },
          { name: 'sorgente' },
          { name: 'destinazione' },
          { name: 'etichetta', nullable: true },
          { name: 'codAlbero', fk: 'ALBERO.codAlbero' },
        ],
      },
      {
        name: 'DIPARTIMENTO',
        columns: [
          { name: 'idDipartimento', pk: true },
          { name: 'NomeDip' },
          { name: 'Sede' },
          { name: 'Budget' },
        ],
      },
      {
        name: 'IMPIEGATO',
        columns: [
          { name: 'Matricola', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'TipoContratto' },
          { name: 'Stipendio' },
          { name: 'DataAssunzione' },
          { name: 'DataFineContratto', nullable: true },
          { name: 'numeroDipartimento', fk: 'DIPARTIMENTO.idDipartimento' },
        ],
      },
      {
        name: 'PROGETTO',
        columns: [
          { name: 'CodProg', pk: true },
          { name: 'Titolo' },
          { name: 'DataInizio' },
          { name: 'DataFine', nullable: true },
          { name: 'BudgetProg' },
          { name: 'idDipartimento', fk: 'DIPARTIMENTO.idDipartimento' },
        ],
      },
      {
        name: 'PARTECIPA_PROG',
        columns: [
          { name: 'Matricola', pk: true, fk: 'IMPIEGATO.Matricola' },
          { name: 'CodProg', pk: true, fk: 'PROGETTO.CodProg' },
          { name: 'Ruolo' },
          { name: 'OreSettimanali' },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 6,
        title: '[Base — Lez. 18 sl. 6] IMPIEGATO / DIPARTIMENTO: Dominio, Ennupla, FK e Prima Assertion',
        prompt:
          'Sulle tabelle IMPIEGATO e DIPARTIMENTO, codificare nel modo più adeguato i seguenti vincoli specificandone la tipologia ufficiale (Dominio, Ennupla, Intrarelazionale, Interrelazionale):\n1. Lo stipendio di un impiegato deve essere sempre strettamente positivo e non nullo.\n2. La data di fine contratto (se presente) non può essere precedente alla data di assunzione.\n3. Ogni impiegato deve afferire a un dipartimento esistente.\n4. (Esempio ufficiale Lez. 18 sl. 6) Non possono esistere stagisti (TipoContratto = \'Stagista\') che lavorano in dipartimenti con sede a \'Boston\'.',
        patterns: ['Dominio (CHECK singolo attr)', 'Ennupla (CHECK date con IS NULL)', 'Interrelazionale FK', 'Assertion NOT EXISTS (Lez. 18 sl. 6)'],
        rubric: [
          { label: '1. Dominio: CHECK (Stipendio IS NOT NULL AND Stipendio > 0)', points: 1.5 },
          { label: '2. Ennupla: CHECK (DataFineContratto IS NULL OR DataFineContratto >= DataAssunzione)', points: 1.5 },
          { label: '3. Interrelazionale: FOREIGN KEY (numeroDipartimento) REFERENCES DIPARTIMENTO(idDipartimento)', points: 1 },
          { label: '4. Interrelazionale: CREATE ASSERTION no_stagisti_sede_boston con NOT EXISTS', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO** *(riguarda un singolo attributo di una singola riga)*
\`\`\`sql
-- Tipologia: Vincolo di DOMINIO
ALTER TABLE IMPIEGATO
ADD CONSTRAINT chk_stipendio_pos CHECK (Stipendio IS NOT NULL AND Stipendio > 0);
\`\`\`

2. **Tipologia: Vincolo di ENNUPLA** *(confronta due attributi della stessa riga, gestendo il possibile NULL)*
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE IMPIEGATO
ADD CONSTRAINT chk_date_contratto CHECK (
    DataFineContratto IS NULL OR DataFineContratto >= DataAssunzione
);
\`\`\`

3. **Tipologia: Vincolo INTERRELAZIONALE** *(integrità referenziale tra due tabelle)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
ALTER TABLE IMPIEGATO
ADD CONSTRAINT fk_imp_dip FOREIGN KEY (numeroDipartimento)
REFERENCES DIPARTIMENTO(idDipartimento);
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE** *(regola di business su due tabelle — Lez. 18 sl. 6)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION no_stagisti_sede_boston
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM IMPIEGATO AS I
        JOIN DIPARTIMENTO AS D ON I.numeroDipartimento = D.idDipartimento
        WHERE I.TipoContratto = 'Stagista'
          AND D.Sede = 'Boston'
    )
);
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: '[Lez. 18 sl. 8–9] DOCUMENTO / LIBRO / ARTICOLO (Schema A): Totalità e Disgiunzione',
        prompt:
          'Si consideri lo schema A di Lezione 18: DOCUMENTO(DOI, Titolo, Anno), LIBRO(ISBN, casa_ed, DOI_DOC), ARTICOLO(id_articolo, tipoarticolo, ISSN_rivista, nome_conf, luogo, data, DOI_DOC). Implementare i seguenti vincoli specificandone la tipologia:\n1. Un documento deve essere almeno un libro oppure un articolo (totalità della gerarchia).\n2. Un documento non può essere contemporaneamente sia un libro sia un articolo (disgiunzione).\n3. Ogni DOI_DOC in LIBRO e in ARTICOLO deve fare riferimento a un documento esistente e non può essere associato a due libri (o a due articoli) distinti.',
        patterns: ['Assertion totalità (NOT EXISTS AND NOT EXISTS)', 'Assertion disgiunzione (EXISTS AND EXISTS)', 'FK Interrelazionale + UNIQUE Intrarelazionale'],
        rubric: [
          { label: '1. Interrelazionale: Assertion con NOT EXISTS su LIBRO AND NOT EXISTS su ARTICOLO', points: 2.5 },
          { label: '2. Interrelazionale: Assertion con EXISTS su LIBRO AND EXISTS su ARTICOLO', points: 2.5 },
          { label: '3. Interrelazionale (FK su LIBRO e ARTICOLO) + Intrarelazionale (UNIQUE su DOI_DOC)', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo INTERRELAZIONALE** *(coinvolge le tre tabelle DOCUMENTO, LIBRO e ARTICOLO — Lez. 18 sl. 8)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION doc_totale
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM DOCUMENTO AS D
        WHERE NOT EXISTS (
            SELECT 1
            FROM LIBRO AS L
            WHERE L.DOI_DOC = D.DOI
        )
        AND NOT EXISTS (
            SELECT 1
            FROM ARTICOLO AS A
            WHERE A.DOI_DOC = D.DOI
        )
    )
);
\`\`\`

2. **Tipologia: Vincolo INTERRELAZIONALE** *(impedisce che lo stesso DOI compaia sia in LIBRO sia in ARTICOLO — Lez. 18 sl. 9)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION doc_disgiunto
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM DOCUMENTO AS D
        WHERE EXISTS (
            SELECT 1
            FROM LIBRO AS L
            WHERE L.DOI_DOC = D.DOI
        )
        AND EXISTS (
            SELECT 1
            FROM ARTICOLO AS A
            WHERE A.DOI_DOC = D.DOI
        )
    )
);
\`\`\`

3. **Tipologia: Vincolo INTERRELAZIONALE (FK) + Vincolo INTRARELAZIONALE (UNIQUE)**
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE (FK) e Vincolo INTRARELAZIONALE (UNIQUE)
ALTER TABLE LIBRO
ADD CONSTRAINT fk_libro_doc FOREIGN KEY (DOI_DOC) REFERENCES DOCUMENTO(DOI);
ALTER TABLE LIBRO
ADD CONSTRAINT uq_libro_doi UNIQUE (DOI_DOC);

ALTER TABLE ARTICOLO
ADD CONSTRAINT fk_art_doc FOREIGN KEY (DOI_DOC) REFERENCES DOCUMENTO(DOI);
ALTER TABLE ARTICOLO
ADD CONSTRAINT uq_art_doi UNIQUE (DOI_DOC);
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: '[Lez. 18 sl. 10] ARTICOLO: Trappola dell\'Implicazione Logica (NOT P) OR Q',
        prompt:
          'Sulla tabella ARTICOLO(id_articolo, tipoarticolo, ISSN_rivista, nome_conf, luogo, data, DOI_DOC), codificare i seguenti vincoli specificandone la tipologia e correggendo l\'errore logico comune P AND Q:\n1. L\'attributo tipoarticolo può assumere solo i valori \'tipo_articolo_conferenza\' o \'tipo_articolo_rivista\' (e non può essere nullo).\n2. Se tipoarticolo è \'tipo_articolo_conferenza\', allora ISSN_rivista deve essere NULL mentre nome_conf, luogo e data devono essere valorizzati.\n3. Se tipoarticolo è \'tipo_articolo_rivista\', allora ISSN_rivista deve essere valorizzato mentre nome_conf, luogo e data devono essere NULL.',
        patterns: ['Dominio (valori ammessi)', 'Ennupla implicazione (NOT P) OR Q', 'IS NULL / IS NOT NULL (mai = NULL)'],
        rubric: [
          { label: '1. Dominio: CHECK su tipoarticolo con IS NOT NULL e valori ammessi', points: 2 },
          { label: '2. Ennupla: implicazione (tipoarticolo <> \'tipo_articolo_conferenza\') OR (ISSN_rivista IS NULL AND ...)', points: 2.5 },
          { label: '3. Ennupla: implicazione (tipoarticolo <> \'tipo_articolo_rivista\') OR (ISSN_rivista IS NOT NULL AND ...)', points: 2.5 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO** *(un singolo attributo della singola riga)*
\`\`\`sql
-- Tipologia: Vincolo di DOMINIO
ALTER TABLE ARTICOLO
ADD CONSTRAINT chk_tipo_articolo CHECK (
    tipoarticolo IS NOT NULL
    AND (tipoarticolo = 'tipo_articolo_conferenza' OR tipoarticolo = 'tipo_articolo_rivista')
);
\`\`\`

2. **Tipologia: Vincolo di ENNUPLA** *(implicazione P => Q riscritta come (NOT P) OR Q; MAI usare P AND Q e MAI confrontare NULL con l'operatore di uguaglianza!)*
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE ARTICOLO
ADD CONSTRAINT chk_art_conferenza CHECK (
    (tipoarticolo <> 'tipo_articolo_conferenza' OR tipoarticolo IS NULL)
    OR (
        ISSN_rivista IS NULL
        AND nome_conf IS NOT NULL
        AND luogo IS NOT NULL
        AND data IS NOT NULL
    )
);
\`\`\`

3. **Tipologia: Vincolo di ENNUPLA** *(implicazione logica per gli articoli su rivista)*
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE ARTICOLO
ADD CONSTRAINT chk_art_rivista CHECK (
    (tipoarticolo <> 'tipo_articolo_rivista' OR tipoarticolo IS NULL)
    OR (
        ISSN_rivista IS NOT NULL
        AND nome_conf IS NULL
        AND luogo IS NULL
        AND data IS NULL
    )
);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: '[Lez. 18 sl. 11] "Cambia lo Schema Logico, Cambiano i Vincoli!" (Schema B)',
        prompt:
          'Si consideri la variante dello schema in Lezione 18 slide 11, dove le FK verso le sottoclassi stanno DENTRO DOCUMENTO: DOCUMENTO(DOI, Titolo, Anno, ISBN_libro, id_articolo), LIBRO(ISBN, casa_ed), ARTICOLO(id_articolo, ISSN_rivista, nome_conf, luogo, data). Implementare i seguenti vincoli specificandone la tipologia (osservando come cambia rispetto all\'esercizio 2!):\n1. Un documento deve essere almeno un libro oppure un articolo.\n2. Un documento non può essere contemporaneamente sia un libro sia un articolo.\n3. Uno stesso libro o uno stesso articolo non possono essere associati a più documenti.\n4. ISBN_libro e id_articolo, quando presenti, devono riferirsi a righe esistenti in LIBRO e ARTICOLO.',
        patterns: ['Ennupla CHECK al posto di Assertion!', 'IS NULL / IS NOT NULL', 'Intrarelazionale UNIQUE + Interrelazionale FK'],
        rubric: [
          { label: '1. Ennupla: CHECK (ISBN_libro IS NOT NULL OR id_articolo IS NOT NULL) — NON Assertion!', points: 2 },
          { label: '2. Ennupla: CHECK (ISBN_libro IS NULL OR id_articolo IS NULL) — NON Assertion!', points: 2 },
          { label: '3. Intrarelazionale: UNIQUE (ISBN_libro) e UNIQUE (id_articolo)', points: 1.5 },
          { label: '4. Interrelazionale: FOREIGN KEY verso LIBRO(ISBN) e ARTICOLO(id_articolo)', points: 1.5 },
        ],
        solution: `1. **Tipologia: Vincolo di ENNUPLA** *(poiché ISBN_libro e id_articolo stanno sulla stessa riga di DOCUMENTO, basta un CHECK senza Assertion!)*
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE DOCUMENTO
ADD CONSTRAINT chk_doc_b_totale CHECK (
    ISBN_libro IS NOT NULL OR id_articolo IS NOT NULL
);
\`\`\`

2. **Tipologia: Vincolo di ENNUPLA** *(disgiunzione su due colonne della stessa tupla)*
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE DOCUMENTO
ADD CONSTRAINT chk_doc_b_disgiunto CHECK (
    ISBN_libro IS NULL OR id_articolo IS NULL
);
\`\`\`

3. **Tipologia: Vincolo INTRARELAZIONALE** *(righe diverse della stessa tabella DOCUMENTO)*
\`\`\`sql
-- Tipologia: Vincolo INTRARELAZIONALE
ALTER TABLE DOCUMENTO
ADD CONSTRAINT uq_doc_isbn UNIQUE (ISBN_libro);
ALTER TABLE DOCUMENTO
ADD CONSTRAINT uq_doc_art UNIQUE (id_articolo);
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE** *(integrità referenziale verso LIBRO e ARTICOLO)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
ALTER TABLE DOCUMENTO
ADD CONSTRAINT fk_doc_libro FOREIGN KEY (ISBN_libro) REFERENCES LIBRO(ISBN);
ALTER TABLE DOCUMENTO
ADD CONSTRAINT fk_doc_art FOREIGN KEY (id_articolo) REFERENCES ARTICOLO(id_articolo);
\`\`\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: '[Lez. 18 sl. 12–14] ALBERO / NODO / ARCO (Parte 1): Self-loop, Padre Unico e Coerenza Albero',
        prompt:
          'Sullo schema ufficiale di Lezione 18: ALBERO(codAlbero, codRadice), NODO(codN, codAlbero, etichetta), ARCO(codA, sorgente, destinazione, etichetta, codAlbero), implementare i seguenti vincoli specificandone la tipologia:\n1. Non ci devono essere self-loop sui nodi (sorgente diversa da destinazione).\n2. Ogni nodo ha al più un solo padre all\'interno dello stesso albero.\n3. Ogni arco deve avere sia sorgente sia destinazione appartenenti ai nodi dello stesso albero.',
        patterns: ['Ennupla CHECK (sorgente <> destinazione)', 'Intrarelazionale Assertion Self-Join (Lez. 18 sl. 14)', 'Interrelazionale FK composta'],
        rubric: [
          { label: '1. Ennupla: CHECK (sorgente <> destinazione) su ARCO', points: 2 },
          { label: '2. Intrarelazionale: CREATE ASSERTION con SELECT 1 FROM ARCO A1 JOIN ARCO A2 (correggendo il SELECT FROM della slide!)', points: 3 },
          { label: '3. Interrelazionale: due FOREIGN KEY composte (sorgente, codAlbero) e (destinazione, codAlbero) verso NODO(codN, codAlbero)', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo di ENNUPLA** *(confronta due attributi della stessa riga di ARCO — Lez. 18 sl. 13)*
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE ARCO
ADD CONSTRAINT no_self CHECK (sorgente <> destinazione);
\`\`\`

2. **Tipologia: Vincolo INTRARELAZIONALE** *(confronta coppie di righe della stessa tabella ARCO — Lez. 18 sl. 14, aggiungendo SELECT 1! Nota: se non sono ammessi archi paralleli tra la stessa coppia, basta anche UNIQUE (codAlbero, destinazione))*
\`\`\`sql
-- Tipologia: Vincolo INTRARELAZIONALE
CREATE ASSERTION vincolo_solo_padre
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM ARCO AS A1
        JOIN ARCO AS A2
          ON A1.codAlbero = A2.codAlbero
         AND A1.destinazione = A2.destinazione
        WHERE A1.sorgente <> A2.sorgente
    )
);
\`\`\`

3. **Tipologia: Vincolo INTERRELAZIONALE** *(FK composte verso NODO garantiscono che sorgente e destinazione siano nodi dello stesso albero)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
ALTER TABLE ARCO
ADD CONSTRAINT fk_arco_sorg FOREIGN KEY (sorgente, codAlbero)
REFERENCES NODO(codN, codAlbero);

ALTER TABLE ARCO
ADD CONSTRAINT fk_arco_dest FOREIGN KEY (destinazione, codAlbero)
REFERENCES NODO(codN, codAlbero);
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 8,
        title: '[Lez. 18 sl. 15–17] ALBERO / NODO / ARCO (Parte 2): Radice Valida, Senza Padre e Connessione',
        prompt:
          'Sullo schema ALBERO(codAlbero, codRadice), NODO(codN, codAlbero, etichetta), ARCO(codA, sorgente, destinazione, etichetta, codAlbero), implementare i vincoli 3, 4 e 5 di Lezione 18 specificandone la tipologia:\n1. L\'identificativo della radice (codRadice) deve corrispondere a un nodo effettivamente presente in NODO per quell\'albero.\n2. Il nodo radice non deve avere alcun nodo padre (non può essere destinazione di alcun arco dello stesso albero).\n3. Tutti i nodi dell\'albero sono connessi: ogni nodo diverso dalla radice deve essere destinazione di almeno un arco del medesimo albero.',
        patterns: ['Assertion radice_in_albero (NOT EXISTS)', 'Assertion radice_no_padre', 'Assertion alb_connesso (con correzione codAlbero)'],
        rubric: [
          { label: '1. Interrelazionale: Assertion NOT EXISTS su ALBERO privo di corrispondenza in NODO', points: 2.5 },
          { label: '2. Interrelazionale: Assertion NOT EXISTS di arco con A.codAlbero = ALB.codAlbero AND A.destinazione = ALB.codRadice', points: 2.5 },
          { label: '3. Interrelazionale: Assertion NOT EXISTS di nodo non-radice privo di arco entrante nello stesso codAlbero', points: 3 },
        ],
        solution: `1. **Tipologia: Vincolo INTERRELAZIONALE** *(Lez. 18 sl. 15 — scritto con NOT EXISTS per sicurezza anche in presenza di NULL)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION radice_in_albero
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM ALBERO AS A
        WHERE NOT EXISTS (
            SELECT 1
            FROM NODO AS N
            WHERE N.codAlbero = A.codAlbero
              AND N.codN = A.codRadice
        )
    )
);
\`\`\`

2. **Tipologia: Vincolo INTERRELAZIONALE** *(Lez. 18 sl. 16)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION radice_no_padre
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM ARCO AS A
        JOIN ALBERO AS ALB ON A.codAlbero = ALB.codAlbero
        WHERE A.destinazione = ALB.codRadice
    )
);
\`\`\`

3. **Tipologia: Vincolo INTERRELAZIONALE** *(Lez. 18 sl. 17 — usando correttamente AR.codAlbero = N.codAlbero e NOT EXISTS)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION alb_connesso
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM NODO AS N
        JOIN ALBERO AS A ON N.codAlbero = A.codAlbero
        WHERE N.codN <> A.codRadice
          AND NOT EXISTS (
              SELECT 1
              FROM ARCO AS AR
              WHERE AR.codAlbero = N.codAlbero
                AND AR.destinazione = N.codN
          )
    )
);
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 8,
        title: '[Avanzato] Assertion Aggregate, Partecipazione Totale 1..* e Cardinalità Unica',
        prompt:
          'Sulle tabelle DIPARTIMENTO, IMPIEGATO, PROGETTO e PARTECIPA_PROG, codificare i seguenti vincoli specificandone la tipologia:\n1. Un impiegato non può avere un carico complessivo superiore a 40 ore settimanali sui progetti a cui partecipa.\n2. La somma dei BudgetProg dei progetti afferenti a un dipartimento non può superare il Budget del dipartimento stesso.\n3. Ogni progetto deve avere almeno un impiegato con Ruolo = \'Responsabile\'.\n4. In uno stesso dipartimento non può esserci più di un impiegato con TipoContratto = \'Direttore\'.',
        patterns: ['Assertion aggregata GROUP BY / HAVING', 'Partecipazione totale con doppio NOT EXISTS', 'Unicità condizionata intrarelazionale'],
        rubric: [
          { label: '1. Intrarelazionale: Assertion su PARTECIPA_PROG con GROUP BY Matricola HAVING SUM(OreSettimanali) > 40', points: 2 },
          { label: '2. Interrelazionale: Assertion tra DIPARTIMENTO e PROGETTO con HAVING SUM(P.BudgetProg) > D.Budget', points: 2 },
          { label: '3. Interrelazionale: Assertion doppio NOT EXISTS tra PROGETTO e PARTECIPA_PROG (Ruolo = Responsabile)', points: 2 },
          { label: '4. Intrarelazionale: Assertion su IMPIEGATO (GROUP BY numeroDipartimento WHERE TipoContratto = Direttore HAVING COUNT(*) > 1)', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo INTRARELAZIONALE** *(aggrega più righe della stessa tabella PARTECIPA_PROG)*
\`\`\`sql
-- Tipologia: Vincolo INTRARELAZIONALE
CREATE ASSERTION limite_ore_impiegato
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM PARTECIPA_PROG AS PP
        GROUP BY PP.Matricola
        HAVING SUM(PP.OreSettimanali) > 40
    )
);
\`\`\`

2. **Tipologia: Vincolo INTERRELAZIONALE** *(confronta somma di PROGETTO.BudgetProg con DIPARTIMENTO.Budget)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION budget_progetti_dip
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM DIPARTIMENTO AS D
        JOIN PROGETTO AS P ON D.idDipartimento = P.idDipartimento
        GROUP BY D.idDipartimento, D.Budget
        HAVING SUM(P.BudgetProg) > D.Budget
    )
);
\`\`\`

3. **Tipologia: Vincolo INTERRELAZIONALE** *(partecipazione totale 1..* filtrata con doppio NOT EXISTS)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION progetto_ha_responsabile
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM PROGETTO AS P
        WHERE NOT EXISTS (
            SELECT 1
            FROM PARTECIPA_PROG AS PP
            WHERE PP.CodProg = P.CodProg
              AND PP.Ruolo = 'Responsabile'
        )
    )
);
\`\`\`

4. **Tipologia: Vincolo INTRARELAZIONALE** *(più righe della sola tabella IMPIEGATO)*
\`\`\`sql
-- Tipologia: Vincolo INTRARELAZIONALE
CREATE ASSERTION unico_direttore_dip
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM IMPIEGATO AS I
        WHERE I.TipoContratto = 'Direttore'
        GROUP BY I.numeroDipartimento
        HAVING COUNT(*) > 1
    )
);
\`\`\``,
      },
      {
        id: 'ex8',
        number: '08',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 8,
        title: '[30L] Coerenza Temporale Cross-Tabella, ON DELETE CASCADE e Regola Ruolo/Contratto',
        prompt:
          'Sulle tabelle IMPIEGATO, PROGETTO e PARTECIPA_PROG, codificare i seguenti vincoli specificandone la tipologia:\n1. In ogni progetto, se DataFine è presente, deve essere >= DataInizio.\n2. Quando un progetto viene cancellato, devono essere automaticamente cancellate tutte le sue partecipazioni in PARTECIPA_PROG.\n3. Un impiegato può partecipare solo a progetti la cui DataInizio non è precedente alla sua DataAssunzione.\n4. Un impiegato con TipoContratto = \'Stagista\' non può rivestire il ruolo \'Responsabile\' in alcun progetto.',
        patterns: ['Ennupla CHECK date', 'FK con ON DELETE CASCADE lato tabella figlia', 'Assertion temporale cross-tabella', 'Assertion incompatibilità cross-tabella'],
        rubric: [
          { label: '1. Ennupla: CHECK (DataFine IS NULL OR DataFine >= DataInizio)', points: 1.5 },
          { label: '2. Interrelazionale: FOREIGN KEY (CodProg) REFERENCES PROGETTO(CodProg) ON DELETE CASCADE su PARTECIPA_PROG', points: 2 },
          { label: '3. Interrelazionale: CREATE ASSERTION NOT EXISTS (P.DataInizio < I.DataAssunzione)', points: 2.5 },
          { label: '4. Interrelazionale: CREATE ASSERTION NOT EXISTS (I.TipoContratto = Stagista AND PP.Ruolo = Responsabile)', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo di ENNUPLA** *(confronta DataInizio e DataFine sulla stessa riga di PROGETTO)*
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE PROGETTO
ADD CONSTRAINT chk_date_progetto CHECK (
    DataFine IS NULL OR DataFine >= DataInizio
);
\`\`\`

2. **Tipologia: Vincolo INTERRELAZIONALE** *(la FK con ON DELETE CASCADE si definisce sulla tabella figlia PARTECIPA_PROG)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
ALTER TABLE PARTECIPA_PROG
ADD CONSTRAINT fk_pp_prog FOREIGN KEY (CodProg)
REFERENCES PROGETTO(CodProg)
ON DELETE CASCADE;
\`\`\`

3. **Tipologia: Vincolo INTERRELAZIONALE** *(coerenza temporale fra IMPIEGATO, PARTECIPA_PROG e PROGETTO)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION partecipazione_dopo_assunzione
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM PARTECIPA_PROG AS PP
        JOIN IMPIEGATO AS I ON PP.Matricola = I.Matricola
        JOIN PROGETTO AS P ON PP.CodProg = P.CodProg
        WHERE P.DataInizio < I.DataAssunzione
    )
);
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE** *(incompatibilità tra contratto in IMPIEGATO e ruolo in PARTECIPA_PROG)*
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION no_stagista_responsabile
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM PARTECIPA_PROG AS PP
        JOIN IMPIEGATO AS I ON PP.Matricola = I.Matricola
        WHERE I.TipoContratto = 'Stagista'
          AND PP.Ruolo = 'Responsabile'
    )
);
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // PACK 4 — LAB M5: RISTRUTTURAZIONE UML & MODELLO LOGICO (7 esercizi)
  // =========================================================================
  {
    id: 'lab-uml-ristrutturazione',
    folder: 'course-labs/lab-uml-ristrutturazione',
    category: 'COURSE_LAB',
    title: 'Lab M5 — Ristrutturazione UML & Modello Logico (Base → 30L)',
    realDate: 'Laboratorio Corso — Modulo M5 (Lez. 3–5, 8–10 + Esercizio Cinema)',
    format: 'SOLO_PRIMA',
    durationMinutes: 150,
    domainName: 'Ristrutturazione Concettuale UML → Modello Logico (7 Casi Progressivi)',
    domainSummary:
      'Percorso completo sulle 3 strategie di eliminazione delle gerarchie, associazione ricorsiva, Association Class, associazione ternaria, attributi composti/multivalore, analisi delle ridondanze (1S = 2L) e l\'Esercizio Cinema ufficiale del corso con le correzioni della Prof. Sangiovanni.',
    schema: [
      { name: 'NOTA_MODULO_UML', columns: [{ name: 'Passo1_Composti' }, { name: 'Passo2_Multivalore' }, { name: 'Passo3_Gerarchie' }, { name: 'Passo4_PK_Surrogate' }, { name: 'Passo5_Ridondanze' }, { name: 'Passo6_Partizionamento' }] },
    ],
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: '[Corso Ufficiale] Esercizio Cinema Multisala (Correzioni della Prof)',
        prompt:
          'Si consideri il Class Diagram concettuale dell\'Esercizio Cinema del corso (con le correzioni ufficiali della docente: classe Tecnologia separata da Sala, attributo derivato /Capienza, doppia gerarchia Extra ← Spot/Anteprima e Biglietto ← BigliettoOnline/BigliettoBotteghino, nessuna chiave artificiale nella concettuale). Effettuare la ristrutturazione completa in 6 passi, esplicitare tutti i vincoli e derivare lo Schema Logico Relazionale.',
        patterns: ['Esercizio Cinema del corso', 'Doppia gerarchia {totale/disgiunta} con Strategia 3', 'Attributo derivato /Capienza e composizione Sala-Poltrona'],
        umlSpec: {
          summary:
            'Sala(NomeSala, Dimensione, /Capienza) 1 -- 1..* Poltrona(Fila, Posizione); Sala 1..* -- 1 Tecnologia(Schermo, Proiezione, Audio); Film(Titolo, Anno, Regista, DurataMin) 1 -- 0..* Proiezione(Data, OraInizio, OraFine) * -- 1 Sala; Extra(Titolo, DurataMin) <- {totale/disgiunta} (Spot(AziendaSponsor), Anteprima(DataUscitaPrevista)); Proiezione 0..* -- 0..* Extra con Association Class Scaletta(OrdineRiproduzione); Biglietto(DataAcquisto, Prezzo) <- {totale/disgiunta} (BigliettoOnline(CodicePrenotazione), BigliettoBotteghino(NumeroCassa)); Proiezione 1 -- 0..* Biglietto; Poltrona 1 -- 0..* Biglietto; Cliente(CF, Nome, Cognome, Email) 1 -- 0..* BigliettoOnline; Cliente 0..* -- 0..* Film con Association Class Feedback(Voto, Commento).',
          originalMermaid: `classDiagram
  class Sala {
    +NomeSala
    +Dimensione
    +Capienza_derivato
  }
  class Tecnologia {
    +Schermo
    +Proiezione
    +Audio
  }
  class Poltrona {
    +Fila
    +Posizione
  }
  class Film {
    +Titolo
    +Anno
    +Regista
    +DurataMin
  }
  class Proiezione {
    +Data
    +OraInizio
    +OraFine
  }
  class Extra {
    +Titolo
    +DurataMin
  }
  class Spot {
    +AziendaSponsor
  }
  class Anteprima {
    +DataUscitaPrevista
  }
  class Scaletta {
    +OrdineRiproduzione
  }
  class Biglietto {
    +DataAcquisto
    +Prezzo
  }
  class BigliettoOnline {
    +CodicePrenotazione
  }
  class BigliettoBotteghino {
    +NumeroCassa
  }
  class Cliente {
    +CF
    +Nome
    +Cognome
    +Email
  }
  class Feedback {
    +Voto
    +Commento
  }
  Extra <|-- Spot
  Extra <|-- Anteprima
  Biglietto <|-- BigliettoOnline
  Biglietto <|-- BigliettoBotteghino
  Sala "1..*" -- "1" Tecnologia : dotata_di
  Sala "1" *-- "1..*" Poltrona : contiene
  Film "1" -- "0..*" Proiezione : programmato_in
  Sala "1" -- "0..*" Proiezione : ospita
  Proiezione "0..*" -- "0..*" Extra : preceduta_da
  Scaletta .. Proiezione
  Proiezione "1" -- "0..*" Biglietto : emesso_per
  Poltrona "1" -- "0..*" Biglietto : assegna
  Cliente "1" -- "0..*" BigliettoOnline : acquista
  Cliente "0..*" -- "0..*" Film : valuta
  Feedback .. Film`,
          referenceMermaid: `classDiagram
  class Sala {
    +NomeSala PK
    +Dimensione
    +IdTecnologia FK
  }
  class Tecnologia {
    +IdTecnologia PK
    +Schermo
    +Proiezione
    +Audio
  }
  class Poltrona {
    +NomeSala PK_FK
    +Fila PK
    +Posizione PK
  }
  class Film {
    +IdFilm PK
    +Titolo
    +Anno
    +Regista
    +DurataMin
  }
  class Proiezione {
    +IdProiezione PK
    +NomeSala FK
    +IdFilm FK
    +Data
    +OraInizio
    +OraFine
  }
  class Extra {
    +IdExtra PK
    +Titolo
    +DurataMin
  }
  class Spot {
    +IdExtra PK_FK
    +AziendaSponsor
  }
  class Anteprima {
    +IdExtra PK_FK
    +DataUscitaPrevista
  }
  class Scaletta {
    +IdProiezione PK_FK
    +IdExtra PK_FK
    +OrdineRiproduzione
  }
  class Biglietto {
    +IdBiglietto PK
    +IdProiezione FK
    +NomeSala FK
    +Fila FK
    +Posizione FK
    +DataAcquisto
    +Prezzo
  }
  class BigliettoOnline {
    +IdBiglietto PK_FK
    +CF FK
    +CodicePrenotazione
  }
  class BigliettoBotteghino {
    +IdBiglietto PK_FK
    +NumeroCassa
  }
  class Cliente {
    +CF PK
    +Nome
    +Cognome
    +Email
  }
  class Feedback {
    +CF PK_FK
    +IdFilm PK_FK
    +Voto
    +Commento
  }
  Sala "1..*" -- "1" Tecnologia : dotata_di
  Sala "1" -- "1..*" Poltrona : contiene
  Film "1" -- "0..*" Proiezione : programmato_in
  Sala "1" -- "0..*" Proiezione : ospita
  Proiezione "1" -- "0..*" Scaletta : prevede
  Extra "1" -- "0..*" Scaletta : inserito_in
  Extra "1" -- "0..1" Spot : is_spot
  Extra "1" -- "0..1" Anteprima : is_anteprima
  Proiezione "1" -- "0..*" Biglietto : emesso_per
  Poltrona "1" -- "0..*" Biglietto : assegna
  Biglietto "1" -- "0..1" BigliettoOnline : is_online
  Biglietto "1" -- "0..1" BigliettoBotteghino : is_botteghino
  Cliente "1" -- "0..*" BigliettoOnline : acquista
  Cliente "1" -- "0..*" Feedback : lascia
  Film "1" -- "0..*" Feedback : riceve`,
          hierarchies: [
            {
              id: 'h_extra',
              parent: 'Extra',
              children: ['Spot', 'Anteprima'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) evita lo sdoppiamento dell\'Association Class Scaletta e azzera i NULL.',
            },
            {
              id: 'h_biglietto',
              parent: 'Biglietto',
              children: ['BigliettoOnline', 'BigliettoBotteghino'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 preserva unica la relazione con Proiezione/Poltrona e isola la FK Cliente.CF solo su BigliettoOnline!',
            },
          ],
          redundancies: ['/Capienza su Sala è derivabile dal conteggio delle Poltrone associate'],
          mnCount: 2,
          minTablesHint: 14,
        },
        rubric: [
          { label: 'Eliminazione delle due gerarchie Extra e Biglietto (Strat. 3) + vincoli di totalità e disgiunzione', points: 3 },
          { label: 'Gestione entità debole Poltrona, chiavi surrogate al Passo 4 e decisione motivata su /Capienza', points: 2 },
          { label: 'Schema logico coerente 1-a-1 con tutte le PK e FK (inclusa FK composta verso Poltrona)', points: 3 },
        ],
        solution: `**Motivazioni della Ristrutturazione (6 Passi)**:
1. **Passo 1 (Composti)**: \`Tecnologia\` è già modellata come classe separata da \`Sala\` (come richiesto dalla correzione della prof).
2. **Passo 2 (Multivalore)**: Nessun attributo multivalore residuo nel diagramma.
3. **Passo 3 (Gerarchie)**:
   - \`Extra ← (Spot, Anteprima)\` **{totale/disgiunta}**: scelgo **Strategia 3** (associazioni \`1\`—\`0..1\`) per mantenere unica l'Association Class \`Scaletta\` verso \`Proiezione\` evitando \`NULL\`. **Vincolo esplicito**: ogni \`Extra\` deve essere associato esattamente a uno tra \`Spot\` e \`Anteprima\`.
   - \`Biglietto ← (BigliettoOnline, BigliettoBotteghino)\` **{totale/disgiunta}**: scelgo **Strategia 3** (associazioni \`1\`—\`0..1\`) così \`Biglietto\` mantiene uniche le FK verso \`Proiezione\` e \`Poltrona\`, mentre la FK \`CF\` verso \`Cliente\` sta solo in \`BigliettoOnline\` senza \`NULL\`. **Vincolo esplicito**: ogni \`Biglietto\` deve essere associato esattamente a uno tra \`BigliettoOnline\` e \`BigliettoBotteghino\`.
4. **Passo 4 (PK e Surrogate)**: Introduco in questa fase le PK surrogate \`IdTecnologia\`, \`IdFilm\`, \`IdProiezione\`, \`IdExtra\` e \`IdBiglietto\` per evitare chiavi composte pesanti da propagare come FK; \`Poltrona\` mantiene chiave composta \`(NomeSala, Fila, Posizione)\` (entità debole di \`Sala\`); \`Cliente\` mantiene PK naturale \`CF\`.
5. **Passo 5 (Ridondanze)**: Elimino l'attributo derivato \`/Capienza\` da \`Sala\`, calcolabile contando le poltrone della sala.
6. **Passo 6 (Partizionamento/Accorpamento)**: Non necessari. **Vincolo interrelazionale aggiuntivo**: la poltrona di un biglietto deve appartenere alla stessa \`Sala\` della \`Proiezione\`.

**Schema Logico Relazionale**:
- \`Tecnologia(IdTecnologia, Schermo, Proiezione, Audio)\` — PK: \`IdTecnologia\`
- \`Sala(NomeSala, Dimensione, IdTecnologia)\` — PK: \`NomeSala\`
- \`Poltrona(NomeSala, Fila, Posizione)\` — PK: \`(NomeSala, Fila, Posizione)\`
- \`Film(IdFilm, Titolo, Anno, Regista, DurataMin)\` — PK: \`IdFilm\`
- \`Proiezione(IdProiezione, NomeSala, IdFilm, Data, OraInizio, OraFine)\` — PK: \`IdProiezione\`
- \`Extra(IdExtra, Titolo, DurataMin)\` — PK: \`IdExtra\`
- \`Spot(IdExtra, AziendaSponsor)\` — PK: \`IdExtra\`
- \`Anteprima(IdExtra, DataUscitaPrevista)\` — PK: \`IdExtra\`
- \`Scaletta(IdProiezione, IdExtra, OrdineRiproduzione)\` — PK: \`(IdProiezione, IdExtra)\`
- \`Cliente(CF, Nome, Cognome, Email)\` — PK: \`CF\`
- \`Biglietto(IdBiglietto, IdProiezione, NomeSala, Fila, Posizione, DataAcquisto, Prezzo)\` — PK: \`IdBiglietto\`
- \`BigliettoOnline(IdBiglietto, CF, CodicePrenotazione)\` — PK: \`IdBiglietto\`
- \`BigliettoBotteghino(IdBiglietto, NumeroCassa)\` — PK: \`IdBiglietto\`
- \`Feedback(CF, IdFilm, Voto, Commento)\` — PK: \`(CF, IdFilm)\`

**Chiavi Esterne (FK)**:
- FK: \`Sala.IdTecnologia → Tecnologia.IdTecnologia\`
- FK: \`Poltrona.NomeSala → Sala.NomeSala\` (\`ON DELETE CASCADE\`)
- FK: \`Proiezione.NomeSala → Sala.NomeSala\`, \`Proiezione.IdFilm → Film.IdFilm\`
- FK: \`Spot.IdExtra → Extra.IdExtra\`, \`Anteprima.IdExtra → Extra.IdExtra\`
- FK: \`Scaletta.IdProiezione → Proiezione.IdProiezione\`, \`Scaletta.IdExtra → Extra.IdExtra\`
- FK: \`Biglietto.IdProiezione → Proiezione.IdProiezione\`, \`Biglietto.(NomeSala, Fila, Posizione) → Poltrona.(NomeSala, Fila, Posizione)\`
- FK: \`BigliettoOnline.IdBiglietto → Biglietto.IdBiglietto\`, \`BigliettoOnline.CF → Cliente.CF\`
- FK: \`BigliettoBotteghino.IdBiglietto → Biglietto.IdBiglietto\`
- FK: \`Feedback.CF → Cliente.CF\`, \`Feedback.IdFilm → Film.IdFilm\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: '[Base — Lez. 9 sl. 13–14] Strategia 1 verso il Basso ({totale/disgiunta})',
        prompt:
          'Si consideri il Class Diagram del file system (ispirato a Lezione 9 slide 13–14): Elemento(Nome, DataCreazione) ← {totale/disgiunta} (Cartella(ColoreIcona), FileDoc(Estensione, DimensioneKB)), con Cartella 0..1 — 0..* Elemento (Contiene) e Utente(Username, Email) 0..* — 0..* Elemento (Usa). Effettuare la ristrutturazione applicando la Strategia 1 (accorpamento verso il basso), motivando la scelta e definendo lo Schema Logico.',
        patterns: ['Strategia 1 (S1_FIGLI) solo per totale/disgiunta', 'Sdoppiamento associazioni con cardinalità invariate', 'Eliminazione classe padre'],
        umlSpec: {
          summary:
            'Elemento(Nome, DataCreazione) <- {totale/disgiunta} (Cartella(ColoreIcona), FileDoc(Estensione, DimensioneKB)); Cartella 0..1 -- 0..* Elemento (Contiene); Utente(Username, Email) 0..* -- 0..* Elemento (Usa).',
          originalMermaid: `classDiagram
  class Utente {
    +Username
    +Email
  }
  class Elemento {
    +Nome
    +DataCreazione
  }
  class Cartella {
    +ColoreIcona
  }
  class FileDoc {
    +Estensione
    +DimensioneKB
  }
  Elemento <|-- Cartella
  Elemento <|-- FileDoc
  Cartella "0..1" -- "0..*" Elemento : contiene
  Utente "0..*" -- "0..*" Elemento : usa`,
          referenceMermaid: `classDiagram
  class Utente {
    +Username PK
    +Email
  }
  class Cartella {
    +IdCartella PK
    +Nome
    +DataCreazione
    +ColoreIcona
    +IdCartellaPadre FK
  }
  class FileDoc {
    +IdFile PK
    +Nome
    +DataCreazione
    +Estensione
    +DimensioneKB
    +IdCartella FK
  }
  Cartella "0..1" -- "0..*" Cartella : contiene_cartella
  Cartella "0..1" -- "0..*" FileDoc : contiene_file
  Utente "0..*" -- "0..*" Cartella : usa_cartella
  Utente "0..*" -- "0..*" FileDoc : usa_file`,
          hierarchies: [
            {
              id: 'h_elem',
              parent: 'Elemento',
              children: ['Cartella', 'FileDoc'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S1_FIGLI',
              hint: 'Gerarchia {totale/disgiunta}: Strategia 1 elimina Elemento e sdoppia Contiene e Usa su Cartella e FileDoc mantenendo invariate le cardinalità.',
            },
          ],
          mnCount: 2,
          minTablesHint: 5,
        },
        rubric: [
          { label: 'Applicazione corretta Strategia 1 (Elemento rimosso, attributi copiati nei figli)', points: 2 },
          { label: 'Sdoppiamento di Contiene (Cartella-Cartella e Cartella-FileDoc) e Usa con cardinalità invariate', points: 2 },
          { label: 'Schema logico coerente con 2 tabelle ponte M:N e nessuna tabella Elemento', points: 2 },
        ],
        solution: `**Motivazioni della Ristrutturazione (6 Passi)**:
1. **Passi 1–2**: Non sono presenti attributi composti né multivalore.
2. **Passo 3 (Gerarchia)**: La gerarchia \`Elemento ← (Cartella, FileDoc)\` è **{totale/disgiunta}**. Applico la **Strategia 1 (accorpamento verso il basso)**: elimino \`Elemento\`, copio \`Nome\` e \`DataCreazione\` in \`Cartella\` e \`FileDoc\` (evitando qualsiasi campo \`NULL\`), e sdoppio entrambe le associazioni del padre mantenendo invariate le cardinalità:
   - \`Cartella 0..1 — 0..* Cartella\` (ricorsiva \`contiene_cartella\`) e \`Cartella 0..1 — 0..* FileDoc\` (\`contiene_file\`);
   - \`Utente 0..* — 0..* Cartella\` (\`usa_cartella\`) e \`Utente 0..* — 0..* FileDoc\` (\`usa_file\`).
3. **Passo 4 (PK e Surrogate)**: \`Utente\` mantiene PK naturale \`Username\`; per \`Cartella\` e \`FileDoc\` introduco le PK surrogate \`IdCartella\` e \`IdFile\` (due elementi in cartelle diverse possono avere lo stesso \`Nome\`).
4. **Passi 5–6**: Nessuna ridondanza né partizionamento necessario.

**Schema Logico Relazionale**:
- \`Utente(Username, Email)\` — PK: \`Username\`
- \`Cartella(IdCartella, Nome, DataCreazione, ColoreIcona, IdCartellaPadre)\` — PK: \`IdCartella\` (\`IdCartellaPadre\` nullable)
- \`FileDoc(IdFile, Nome, DataCreazione, Estensione, DimensioneKB, IdCartella)\` — PK: \`IdFile\` (\`IdCartella\` nullable)
- \`UsaCartella(Username, IdCartella)\` — PK: \`(Username, IdCartella)\`
- \`UsaFile(Username, IdFile)\` — PK: \`(Username, IdFile)\`

**Chiavi Esterne (FK)**:
- FK: \`Cartella.IdCartellaPadre → Cartella.IdCartella\`
- FK: \`FileDoc.IdCartella → Cartella.IdCartella\`
- FK: \`UsaCartella.Username → Utente.Username\`, \`UsaCartella.IdCartella → Cartella.IdCartella\`
- FK: \`UsaFile.Username → Utente.Username\`, \`UsaFile.IdFile → FileDoc.IdFile\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 7,
        title: '[Intermedio] Strategia 2 verso l\'Alto ({parziale/disgiunta} + Enum e Vincoli NULL)',
        prompt:
          'Si consideri un portale didattico: Corso(CodCorso, Titolo) 1 — 0..* Materiale(TitoloMat, DataCaricamento) ← {parziale/disgiunta} (Dispensa(NumPagine), VideoLezione(DurataMin)); Studente(Matricola, Nome, Cognome) 0..* — 0..* Materiale (Consulta). (Esistono anche materiali generici come link esterni che non sono né Dispensa né VideoLezione). Effettuare la ristrutturazione motivando perché la Strategia 1 è vietata, applicando la Strategia 2 con tutti i vincoli e definendo lo Schema Logico.',
        patterns: ['Strategia 1 VIETATA su parziale', 'Strategia 2 (S2_PADRE) con enum a 3 valori', 'Vincoli espliciti NULL/NOT NULL obbligatori'],
        umlSpec: {
          summary:
            'Corso(CodCorso, Titolo) 1 -- 0..* Materiale(TitoloMat, DataCaricamento) <- {parziale/disgiunta} (Dispensa(NumPagine), VideoLezione(DurataMin)); Studente(Matricola, Nome, Cognome) 0..* -- 0..* Materiale (Consulta).',
          originalMermaid: `classDiagram
  class Corso {
    +CodCorso
    +Titolo
  }
  class Materiale {
    +TitoloMat
    +DataCaricamento
  }
  class Dispensa {
    +NumPagine
  }
  class VideoLezione {
    +DurataMin
  }
  class Studente {
    +Matricola
    +Nome
    +Cognome
  }
  Materiale <|-- Dispensa
  Materiale <|-- VideoLezione
  Corso "1" -- "0..*" Materiale : pubblica
  Studente "0..*" -- "0..*" Materiale : consulta`,
          referenceMermaid: `classDiagram
  class Corso {
    +CodCorso PK
    +Titolo
  }
  class Materiale {
    +IdMateriale PK
    +CodCorso FK
    +TitoloMat
    +DataCaricamento
    +TipoMateriale
    +NumPagine
    +DurataMin
  }
  class Studente {
    +Matricola PK
    +Nome
    +Cognome
  }
  Corso "1" -- "0..*" Materiale : pubblica
  Studente "0..*" -- "0..*" Materiale : consulta`,
          hierarchies: [
            {
              id: 'h_mat',
              parent: 'Materiale',
              children: ['Dispensa', 'VideoLezione'],
              recommendedKind: 'parziale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Strategia 1 è VIETATA (parziale). Le figlie hanno 1 solo attributo ciascuna: Strategia 2 con TipoMateriale {Dispensa, VideoLezione, Generico} + vincoli NULL è ottimale.',
            },
          ],
          mnCount: 1,
          minTablesHint: 4,
        },
        rubric: [
          { label: 'Spiegazione del divieto di Strategia 1 su gerarchia parziale + scelta Strategia 2', points: 2 },
          { label: 'Attributo discriminante TipoMateriale (3 valori enum), attributi figli [0..1] e TUTTI i vincoli NULL/NOT NULL', points: 3 },
          { label: 'Schema logico coerente senza tabelle figlie e con tabella ponte Consulta', points: 2 },
        ],
        solution: `**Motivazioni della Ristrutturazione (6 Passi)**:
1. **Passi 1–2**: Nessun attributo composto né multivalore.
2. **Passo 3 (Gerarchia)**: \`Materiale ← (Dispensa, VideoLezione)\` è **{parziale/disgiunta}**.
   - **Strategia 1 è VIETATA**, perché eliminando \`Materiale\` non potremmo rappresentare i materiali generici.
   - Adotto la **Strategia 2 (accorpamento verso l'alto in \`Materiale\`)** poiché ciascuna sottoclasse ha un solo attributo specifico (\`NumPagine\`, \`DurataMin\`) e nessuna associazione esclusiva. Introduco il discriminante \`TipoMateriale <<enum>> {Dispensa, VideoLezione, Generico}\` \`NOT NULL\` e rendo opzionali \`[0..1]\` \`NumPagine\` e \`DurataMin\`.
   - **Vincoli di ennupla obbligatori**:
     - Se \`TipoMateriale = 'Dispensa'\` ⇒ \`NumPagine IS NOT NULL AND DurataMin IS NULL\`.
     - Se \`TipoMateriale = 'VideoLezione'\` ⇒ \`DurataMin IS NOT NULL AND NumPagine IS NULL\`.
     - Se \`TipoMateriale = 'Generico'\` ⇒ \`NumPagine IS NULL AND DurataMin IS NULL\`.
3. **Passo 4 (PK e Surrogate)**: \`Corso\` usa \`CodCorso\`, \`Studente\` usa \`Matricola\`; per \`Materiale\` introduco la chiave surrogata \`IdMateriale\`.
4. **Passi 5–6**: Nessuna ridondanza né partizionamento necessario.

**Schema Logico Relazionale**:
- \`Corso(CodCorso, Titolo)\` — PK: \`CodCorso\`
- \`Materiale(IdMateriale, CodCorso, TitoloMat, DataCaricamento, TipoMateriale, NumPagine, DurataMin)\` — PK: \`IdMateriale\` (\`NumPagine\`, \`DurataMin\` nullable)
- \`Studente(Matricola, Nome, Cognome)\` — PK: \`Matricola\`
- \`Consulta(Matricola, IdMateriale)\` — PK: \`(Matricola, IdMateriale)\`

**Chiavi Esterne (FK)**:
- FK: \`Materiale.CodCorso → Corso.CodCorso\`
- FK: \`Consulta.Matricola → Studente.Matricola\`, \`Consulta.IdMateriale → Materiale.IdMateriale\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 7,
        title: '[Intermedio] Strategia 3 (Associazioni 1 — 0..1) su Gerarchia {totale/overlapping}',
        prompt:
          'Si consideri una piattaforma multimediale: Contenuto(Titolo, AnnoPubb) ← {totale/overlapping} (TracciaAudio(BitrateKbps, CodecAudio), TracciaVideo(Risoluzione, FPS)) — un contenuto multimediale deve avere almeno una componente audio o video e può averle entrambe; Playlist(NomePlaylist, DataCreazione) 0..* — 1..* Contenuto (Contiene); Utente(Email, Nickname) 1 — 0..* Playlist (Crea). Ristrutturare motivando la scelta della Strategia 3 e definire lo Schema Logico.',
        patterns: ['Strategia 1 VIETATA su overlapping', 'Strategia 3 (S3_ASSOC) 1 — 0..1', 'Vincolo di sola totalità (ammessa sovrapposizione)'],
        umlSpec: {
          summary:
            'Contenuto(Titolo, AnnoPubb) <- {totale/overlapping} (TracciaAudio(BitrateKbps, CodecAudio), TracciaVideo(Risoluzione, FPS)); Playlist(NomePlaylist, DataCreazione) 0..* -- 1..* Contenuto (Contiene); Utente(Email, Nickname) 1 -- 0..* Playlist (Crea).',
          originalMermaid: `classDiagram
  class Utente {
    +Email
    +Nickname
  }
  class Playlist {
    +NomePlaylist
    +DataCreazione
  }
  class Contenuto {
    +Titolo
    +AnnoPubb
  }
  class TracciaAudio {
    +BitrateKbps
    +CodecAudio
  }
  class TracciaVideo {
    +Risoluzione
    +FPS
  }
  Contenuto <|-- TracciaAudio
  Contenuto <|-- TracciaVideo
  Utente "1" -- "0..*" Playlist : crea
  Playlist "0..*" -- "1..*" Contenuto : contiene`,
          referenceMermaid: `classDiagram
  class Utente {
    +Email PK
    +Nickname
  }
  class Playlist {
    +IdPlaylist PK
    +EmailUtente FK
    +NomePlaylist
    +DataCreazione
  }
  class Contenuto {
    +IdContenuto PK
    +Titolo
    +AnnoPubb
  }
  class TracciaAudio {
    +IdContenuto PK_FK
    +BitrateKbps
    +CodecAudio
  }
  class TracciaVideo {
    +IdContenuto PK_FK
    +Risoluzione
    +FPS
  }
  Utente "1" -- "0..*" Playlist : crea
  Playlist "0..*" -- "1..*" Contenuto : contiene
  Contenuto "1" -- "0..1" TracciaAudio : ha_audio
  Contenuto "1" -- "0..1" TracciaVideo : ha_video`,
          hierarchies: [
            {
              id: 'h_cont',
              parent: 'Contenuto',
              children: ['TracciaAudio', 'TracciaVideo'],
              recommendedKind: 'totale/overlapping',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 1 vietata (overlapping). Strategia 3 (1 — 0..1) evita campi NULL e richiede solo il vincolo interrelazionale di TOTALITÀ (almeno una tra TracciaAudio e TracciaVideo).',
            },
          ],
          mnCount: 1,
          minTablesHint: 6,
        },
        rubric: [
          { label: 'Spiegazione divieto Strategia 1 (overlapping) e adozione Strategia 3 (1 — 0..1)', points: 2.5 },
          { label: 'Vincolo esplicito di sola TOTALITÀ (almeno una sottoclasse, NON disgiunzione!)', points: 2 },
          { label: 'Schema logico coerente con PK/FK nelle figlie e ponte Contiene', points: 2.5 },
        ],
        solution: `**Motivazioni della Ristrutturazione (6 Passi)**:
1. **Passi 1–2**: Nessun attributo composto né multivalore.
2. **Passo 3 (Gerarchia)**: \`Contenuto ← (TracciaAudio, TracciaVideo)\` è **{totale/overlapping}**.
   - **Strategia 1 è VIETATA**, perché i contenuti con sia audio sia video verrebbero duplicati nelle due tabelle.
   - Adotto la **Strategia 3 (sostituzione con associazioni \`1\` lato \`Contenuto\` — \`0..1\` lato figlie)**: evita i \`NULL\` sugli attributi specifici e mantiene unica la M:N \`Playlist—Contenuto\`.
   - **Vincolo interrelazionale esplicito (TOTALITÀ)**: ogni istanza di \`Contenuto\` deve partecipare ad **almeno una** tra \`TracciaAudio\` e \`TracciaVideo\` (può partecipare a entrambe, poiché la gerarchia è overlapping).
3. **Passo 4 (PK e Surrogate)**: \`Utente\` ha PK naturale \`Email\`; introduco PK surrogate \`IdPlaylist\` e \`IdContenuto\`. Le sottoclassi ereditano \`IdContenuto\` come PK e FK (lato \`1\` migrato dentro il lato \`0..1\`).
4. **Passi 5–6**: Nessuna ridondanza né partizionamento necessario.

**Schema Logico Relazionale**:
- \`Utente(Email, Nickname)\` — PK: \`Email\`
- \`Playlist(IdPlaylist, EmailUtente, NomePlaylist, DataCreazione)\` — PK: \`IdPlaylist\`
- \`Contenuto(IdContenuto, Titolo, AnnoPubb)\` — PK: \`IdContenuto\`
- \`TracciaAudio(IdContenuto, BitrateKbps, CodecAudio)\` — PK: \`IdContenuto\`
- \`TracciaVideo(IdContenuto, Risoluzione, FPS)\` — PK: \`IdContenuto\`
- \`Contiene(IdPlaylist, IdContenuto)\` — PK: \`(IdPlaylist, IdContenuto)\`

**Chiavi Esterne (FK)**:
- FK: \`Playlist.EmailUtente → Utente.Email\`
- FK: \`TracciaAudio.IdContenuto → Contenuto.IdContenuto\`
- FK: \`TracciaVideo.IdContenuto → Contenuto.IdContenuto\`
- FK: \`Contiene.IdPlaylist → Playlist.IdPlaylist\`, \`Contiene.IdContenuto → Contenuto.IdContenuto\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: '[Avanzato] Gerarchia {parziale/overlapping} + Ricorsive 1:N e M:N',
        prompt:
          'Si consideri un dominio universitario: Persona(CF, Nome, Cognome, DataNascita) ← {parziale/overlapping} (Studente(Matricola, MediaVoti), Ricercatore(AreaSSD, Fascia)); ricorsiva M:N Persona 0..* — 0..* Persona (Collabora); ricorsiva 1:N Ricercatore 0..1 — 0..* Ricercatore (Supervisiona); Dipartimento(CodDip, NomeDip) 1 — 1..* Ricercatore (Afferisce). Effettuare la ristrutturazione completa e definire lo Schema Logico.',
        patterns: ['{parziale/overlapping} con Strategia 3', 'Ricorsiva 1:N (FK nella stessa tabella)', 'Ricorsiva M:N (tabella ponte con due FK rinominate)'],
        umlSpec: {
          summary:
            'Persona(CF, Nome, Cognome, DataNascita) <- {parziale/overlapping} (Studente(Matricola, MediaVoti), Ricercatore(AreaSSD, Fascia)); Persona 0..* -- 0..* Persona (Collabora); Ricercatore 0..1 -- 0..* Ricercatore (Supervisiona); Dipartimento(CodDip, NomeDip) 1 -- 1..* Ricercatore (Afferisce).',
          originalMermaid: `classDiagram
  class Persona {
    +CF
    +Nome
    +Cognome
    +DataNascita
  }
  class Studente {
    +Matricola
    +MediaVoti
  }
  class Ricercatore {
    +AreaSSD
    +Fascia
  }
  class Dipartimento {
    +CodDip
    +NomeDip
  }
  Persona <|-- Studente
  Persona <|-- Ricercatore
  Persona "0..*" -- "0..*" Persona : collabora
  Ricercatore "0..1" -- "0..*" Ricercatore : supervisiona
  Dipartimento "1" -- "1..*" Ricercatore : afferisce`,
          referenceMermaid: `classDiagram
  class Persona {
    +CF PK
    +Nome
    +Cognome
    +DataNascita
  }
  class Studente {
    +CF PK_FK
    +Matricola
    +MediaVoti
  }
  class Ricercatore {
    +CF PK_FK
    +CodDip FK
    +CFSupervisore FK
    +AreaSSD
    +Fascia
  }
  class Dipartimento {
    +CodDip PK
    +NomeDip
  }
  Persona "1" -- "0..1" Studente : is_studente
  Persona "1" -- "0..1" Ricercatore : is_ricercatore
  Persona "0..*" -- "0..*" Persona : collabora
  Ricercatore "0..1" -- "0..*" Ricercatore : supervisiona
  Dipartimento "1" -- "1..*" Ricercatore : afferisce`,
          hierarchies: [
            {
              id: 'h_pers',
              parent: 'Persona',
              children: ['Studente', 'Ricercatore'],
              recommendedKind: 'parziale/overlapping',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) su {parziale/overlapping} non richiede né vincolo di totalità né di disgiunzione, e lascia intatte le due ricorsive!',
            },
          ],
          mnCount: 1,
          minTablesHint: 5,
        },
        rubric: [
          { label: 'Strategia 3 motivata su {parziale/overlapping} (assenza di vincoli totalità/disgiunzione)', points: 3 },
          { label: 'Mapping corretto della ricorsiva 1:N Supervisiona (FK CFSupervisore nullable in Ricercatore)', points: 2 },
          { label: 'Mapping corretto della ricorsiva M:N Collabora (tabella ponte con 2 FK rinominate verso Persona)', points: 3 },
        ],
        solution: `**Motivazioni della Ristrutturazione (6 Passi)**:
1. **Passi 1–2**: Nessun attributo composto né multivalore.
2. **Passo 3 (Gerarchia)**: \`Persona ← (Studente, Ricercatore)\` è **{parziale/overlapping}** (esistono persone né studenti né ricercatori, e dottorandi che sono entrambi).
   - **Strategia 1 è VIETATA** per entrambi i motivi.
   - Adotto la **Strategia 3 (associazioni \`1\` — \`0..1\`)**: evita campi \`NULL\`, mantiene pulita la FK \`Dipartimento\` solo su \`Ricercatore\` e non impone vincoli aggiuntivi di totalità o disgiunzione (coerente con \`parziale/overlapping\`).
3. **Passo 4 (PK e Surrogate)**: Tutte le classi hanno PK naturali compatte (\`CF\`, \`CodDip\`). In \`Studente\`, \`Matricola\` è \`UNIQUE\`, mentre \`CF\` funge da PK e FK verso \`Persona\` (migrando il lato \`1\` dentro \`0..1\`).
4. **Passi 5–6**: Nessuna ridondanza. **Vincolo di ennupla**: in \`Ricercatore\`, \`CFSupervisore IS NULL OR CFSupervisore <> CF\` (nessun auto-supervisore); in \`Collabora\`, \`CF1 <> CF2\`.

**Schema Logico Relazionale**:
- \`Persona(CF, Nome, Cognome, DataNascita)\` — PK: \`CF\`
- \`Studente(CF, Matricola, MediaVoti)\` — PK: \`CF\`, \`UNIQUE(Matricola)\`
- \`Dipartimento(CodDip, NomeDip)\` — PK: \`CodDip\`
- \`Ricercatore(CF, CodDip, CFSupervisore, AreaSSD, Fascia)\` — PK: \`CF\` (\`CFSupervisore\` nullable)
- \`Collabora(CF1, CF2)\` — PK: \`(CF1, CF2)\`

**Chiavi Esterne (FK)**:
- FK: \`Studente.CF → Persona.CF\`
- FK: \`Ricercatore.CF → Persona.CF\`
- FK: \`Ricercatore.CodDip → Dipartimento.CodDip\`
- FK: \`Ricercatore.CFSupervisore → Ricercatore.CF\`
- FK: \`Collabora.CF1 → Persona.CF\`, \`Collabora.CF2 → Persona.CF\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: '[Avanzato] Associazione Ternaria Reificata + Gerarchia Strategia 2',
        prompt:
          'Si consideri un sistema clinico: Medico(CodAlbo, Nome, Cognome), Paziente(CF, Nome, Cognome), Farmaco(CodAIC, NomeCommerciale). Esiste un\'associazione TERNARIA Prescrizione(DataPrescrizione, Dosaggio, DurataGiorni) che collega Medico (0..*), Paziente (0..*) e Farmaco (0..*), ripetibile in date diverse. Inoltre Visita(DataVisita, Referto) ← {totale/disgiunta} (VisitaAmbulatoriale(NumStanza), VisitaDomiciliare(IndirizzoDomicilio)), con Medico 1 — 0..* Visita e Paziente 1 — 0..* Visita. Ristrutturare (reificando la ternaria e applicando Strategia 2 su Visita) e scrivere lo Schema Logico.',
        patterns: ['Reificazione associazione ternaria (Lez. 8 sl. 22–23)', 'PK surrogata su evento ripetibile', 'Strategia 2 su Visita con vincoli NULL'],
        umlSpec: {
          summary:
            'Medico(CodAlbo, Nome, Cognome), Paziente(CF, Nome, Cognome), Farmaco(CodAIC, NomeCommerciale); associazione ternaria Prescrizione(DataPrescrizione, Dosaggio, DurataGiorni) tra Medico, Paziente e Farmaco; Visita(DataVisita, Referto) <- {totale/disgiunta} (VisitaAmbulatoriale(NumStanza), VisitaDomiciliare(IndirizzoDomicilio)) collegata 0..* -- 1 a Medico e 0..* -- 1 a Paziente.',
          originalMermaid: `classDiagram
  class Medico {
    +CodAlbo
    +Nome
    +Cognome
  }
  class Paziente {
    +CF
    +Nome
    +Cognome
  }
  class Farmaco {
    +CodAIC
    +NomeCommerciale
  }
  class Prescrizione {
    +DataPrescrizione
    +Dosaggio
    +DurataGiorni
  }
  class Visita {
    +DataVisita
    +Referto
  }
  class VisitaAmbulatoriale {
    +NumStanza
  }
  class VisitaDomiciliare {
    +IndirizzoDomicilio
  }
  Visita <|-- VisitaAmbulatoriale
  Visita <|-- VisitaDomiciliare
  Medico "0..*" -- "0..*" Prescrizione : prescrive
  Paziente "0..*" -- "0..*" Prescrizione : riceve
  Farmaco "0..*" -- "0..*" Prescrizione : oggetto_di
  Medico "1" -- "0..*" Visita : effettua
  Paziente "1" -- "0..*" Visita : sostiene`,
          referenceMermaid: `classDiagram
  class Medico {
    +CodAlbo PK
    +Nome
    +Cognome
  }
  class Paziente {
    +CF PK
    +Nome
    +Cognome
  }
  class Farmaco {
    +CodAIC PK
    +NomeCommerciale
  }
  class Prescrizione {
    +IdPrescrizione PK
    +CodAlbo FK
    +CF FK
    +CodAIC FK
    +DataPrescrizione
    +Dosaggio
    +DurataGiorni
  }
  class Visita {
    +IdVisita PK
    +CodAlbo FK
    +CF FK
    +DataVisita
    +Referto
    +TipoVisita
    +NumStanza
    +IndirizzoDomicilio
  }
  Medico "1" -- "0..*" Prescrizione : emette
  Paziente "1" -- "0..*" Prescrizione : destinatario
  Farmaco "1" -- "0..*" Prescrizione : prescritto_in
  Medico "1" -- "0..*" Visita : effettua
  Paziente "1" -- "0..*" Visita : sostiene`,
          hierarchies: [
            {
              id: 'h_visita',
              parent: 'Visita',
              children: ['VisitaAmbulatoriale', 'VisitaDomiciliare'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Le sottoclassi di Visita hanno 1 solo attributo e nessuna associazione propria: Strategia 2 con TipoVisita {Ambulatoriale, Domiciliare} + vincoli NULL è pulita e veloce.',
            },
          ],
          mnCount: 1,
          minTablesHint: 5,
        },
        rubric: [
          { label: 'Reificazione corretta della ternaria Prescrizione in entità centrale con 3 associazioni 1 — 0..*', points: 3 },
          { label: 'Strategia 2 su Visita con TipoVisita + vincoli di ennupla NULL/NOT NULL espliciti', points: 3 },
          { label: 'PK surrogate IdPrescrizione/IdVisita e Schema Logico con tutte le FK', points: 2 },
        ],
        solution: `**Motivazioni della Ristrutturazione (6 Passi)**:
1. **Passi 1–2**: \`IndirizzoDomicilio\` resta stringa atomica se non interrogato per singoli sottocampi; nessun multivalore.
2. **Passo 3 (Gerarchia e Ternaria)**:
   - **Reificazione della ternaria**: \`Prescrizione\` viene trasformata in una classe centrale collegata con 3 associazioni binarie \`1\` (lato \`Medico\`, \`Paziente\`, \`Farmaco\`) — \`0..*\` (lato \`Prescrizione\`), così da permettere il mapping relazionale diretto (Lez. 8 sl. 22–23).
   - **Gerarchia \`Visita ← (VisitaAmbulatoriale, VisitaDomiciliare)\` {totale/disgiunta}**: adotto la **Strategia 2 (accorpamento in \`Visita\`)** perché ogni sottoclasse ha un solo attributo e nessuna associazione propria. Introduco \`TipoVisita <<enum>> {Ambulatoriale, Domiciliare}\` \`NOT NULL\`, \`NumStanza [0..1]\` e \`IndirizzoDomicilio [0..1]\`.
   - **Vincoli di ennupla obbligatori**:
     - Se \`TipoVisita = 'Ambulatoriale'\` ⇒ \`NumStanza IS NOT NULL AND IndirizzoDomicilio IS NULL\`.
     - Se \`TipoVisita = 'Domiciliare'\` ⇒ \`IndirizzoDomicilio IS NOT NULL AND NumStanza IS NULL\`.
3. **Passo 4 (PK e Surrogate)**: Introduco PK surrogate \`IdPrescrizione\` (la stessa tripla Medico-Paziente-Farmaco può ripetersi in date diverse) e \`IdVisita\`; mantengo PK naturali \`CodAlbo\`, \`CF\` e \`CodAIC\`.
4. **Passi 5–6**: Nessuna ridondanza.

**Schema Logico Relazionale**:
- \`Medico(CodAlbo, Nome, Cognome)\` — PK: \`CodAlbo\`
- \`Paziente(CF, Nome, Cognome)\` — PK: \`CF\`
- \`Farmaco(CodAIC, NomeCommerciale)\` — PK: \`CodAIC\`
- \`Prescrizione(IdPrescrizione, CodAlbo, CF, CodAIC, DataPrescrizione, Dosaggio, DurataGiorni)\` — PK: \`IdPrescrizione\`
- \`Visita(IdVisita, CodAlbo, CF, DataVisita, Referto, TipoVisita, NumStanza, IndirizzoDomicilio)\` — PK: \`IdVisita\`

**Chiavi Esterne (FK)**:
- FK: \`Prescrizione.CodAlbo → Medico.CodAlbo\`, \`Prescrizione.CF → Paziente.CF\`, \`Prescrizione.CodAIC → Farmaco.CodAIC\`
- FK: \`Visita.CodAlbo → Medico.CodAlbo\`, \`Visita.CF → Paziente.CF\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 9,
        title: '[30L] Eliminazione Ridondanze (1S = 2L), Attributi Derivati, Multivalore e Analisi Cicli',
        prompt:
          'Si consideri un e-commerce: Cliente(CF, Nome, Cognome, {Telefoni}) 1 — 0..* Ordine(DataOrdine, /ImportoTotale, /NumArticoli); Ordine 0..* — 1..* Prodotto(NomeProd, Prezzo) con Association Class RigaOrdine(Quantita, PrezzoAcquisto); Cliente 0..* — 0..* Prodotto (Preferito); Prodotto ← {totale/disgiunta} (ProdottoFisico(PesoKg, Dimensioni), ProdottoDigitale(UrlDownload, FormatoFile)); Magazzino(CodMag, Citta) 1 — 0..* ProdottoFisico. Si ipotizzi che OP1 (inserimento riga ordine) avvenga 100 volte/giorno e OP2 (stampa riepilogo ordine con importo totale) 2.000 volte/giorno (media 5 righe/ordine). Ristrutturare completamente applicando tutti i 6 passi (incluse analisi accessi 1S = 2L e analisi del ciclo Preferito) e scrivere lo Schema Logico.',
        patterns: ['Passo 2 multivalore {Telefoni}', 'Analisi quantitativa ridondanze (1S = 2L)', 'Ciclo semanticamente NON ridondante (Preferito)', 'Strategia 3 su Prodotto'],
        umlSpec: {
          summary:
            'Cliente(CF, Nome, Cognome, {Telefoni}) 1 -- 0..* Ordine(DataOrdine, /ImportoTotale, /NumArticoli); Ordine 0..* -- 1..* Prodotto(NomeProd, Prezzo) con Association Class RigaOrdine(Quantita, PrezzoAcquisto); Cliente 0..* -- 0..* Prodotto (Preferito); Prodotto <- {totale/disgiunta} (ProdottoFisico(PesoKg, Dimensioni), ProdottoDigitale(UrlDownload, FormatoFile)); Magazzino(CodMag, Citta) 1 -- 0..* ProdottoFisico.',
          originalMermaid: `classDiagram
  class Cliente {
    +CF
    +Nome
    +Cognome
    +Telefoni_multivalore
  }
  class Ordine {
    +DataOrdine
    +ImportoTotale_derivato
    +NumArticoli_derivato
  }
  class RigaOrdine {
    +Quantita
    +PrezzoAcquisto
  }
  class Prodotto {
    +NomeProd
    +Prezzo
  }
  class ProdottoFisico {
    +PesoKg
    +Dimensioni
  }
  class ProdottoDigitale {
    +UrlDownload
    +FormatoFile
  }
  class Magazzino {
    +CodMag
    +Citta
  }
  Prodotto <|-- ProdottoFisico
  Prodotto <|-- ProdottoDigitale
  Cliente "1" -- "0..*" Ordine : effettua
  Ordine "0..*" -- "1..*" Prodotto : contiene
  RigaOrdine .. Ordine
  Cliente "0..*" -- "0..*" Prodotto : preferito
  Magazzino "1" -- "0..*" ProdottoFisico : stoccato_in`,
          referenceMermaid: `classDiagram
  class Cliente {
    +CF PK
    +Nome
    +Cognome
  }
  class TelefonoCliente {
    +CF PK_FK
    +NumeroTelefono PK
  }
  class Ordine {
    +IdOrdine PK
    +CF FK
    +DataOrdine
    +ImportoTotale
  }
  class RigaOrdine {
    +IdOrdine PK_FK
    +IdProdotto PK_FK
    +Quantita
    +PrezzoAcquisto
  }
  class Prodotto {
    +IdProdotto PK
    +NomeProd
    +Prezzo
  }
  class ProdottoFisico {
    +IdProdotto PK_FK
    +CodMag FK
    +PesoKg
    +Dimensioni
  }
  class ProdottoDigitale {
    +IdProdotto PK_FK
    +UrlDownload
    +FormatoFile
  }
  class Magazzino {
    +CodMag PK
    +Citta
  }
  Cliente "1" -- "0..*" TelefonoCliente : possiede
  Cliente "1" -- "0..*" Ordine : effettua
  Ordine "1" -- "1..*" RigaOrdine : composto_da
  Prodotto "1" -- "0..*" RigaOrdine : incluso_in
  Cliente "0..*" -- "0..*" Prodotto : preferito
  Prodotto "1" -- "0..1" ProdottoFisico : is_fisico
  Prodotto "1" -- "0..1" ProdottoDigitale : is_digitale
  Magazzino "1" -- "0..*" ProdottoFisico : stoccato_in`,
          hierarchies: [
            {
              id: 'h_prod',
              parent: 'Prodotto',
              children: ['ProdottoFisico', 'ProdottoDigitale'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) evita NULL, mantiene unica RigaOrdine e isola la FK verso Magazzino sul solo ProdottoFisico.',
            },
          ],
          redundancies: [
            '/ImportoTotale: mantenuto grazie al bilancio accessi (1S = 2L: 2.300 accessi/gg con ridondanza vs 10.200/gg senza!)',
            '/NumArticoli: eliminato (raro e rapidamente derivabile)',
            'Ciclo Cliente–Ordine–Prodotto–Cliente (Preferito): NON ridondante (semantica diversa: wishlist indipendente dagli acquisti!)',
          ],
          mnCount: 2,
          minTablesHint: 9,
        },
        rubric: [
          { label: 'Passo 2: eliminazione attributo multivalore {Telefoni} tramite nuova classe TelefonoCliente 1 — 0..*', points: 2 },
          { label: 'Passo 3: Strategia 3 su Prodotto con vincoli espliciti di totalità e disgiunzione', points: 2 },
          { label: 'Passo 5: analisi quantitativa 1S = 2L su /ImportoTotale, rimozione /NumArticoli, analisi ciclo Preferito', points: 3 },
          { label: 'Schema logico coerente con tutte le PK e FK', points: 2 },
        ],
        solution: `**Motivazioni della Ristrutturazione (6 Passi)**:
1. **Passo 1 (Composti)**: Nessun attributo strutturato.
2. **Passo 2 (Multivalore)**: Elimino \`{Telefoni}\` introducendo l'entità \`TelefonoCliente(NumeroTelefono)\` in associazione \`1\` (lato \`Cliente\`) — \`0..*\` (lato \`TelefonoCliente\`), perché un cliente può avere un numero non fisso di recapiti.
3. **Passo 3 (Gerarchia)**: \`Prodotto ← (ProdottoFisico, ProdottoDigitale)\` è **{totale/disgiunta}**. Adotto la **Strategia 3 (associazioni \`1\` — \`0..1\`)** per evitare campi \`NULL\`, mantenere uniche le associazioni \`RigaOrdine\` e \`Preferito\` su \`Prodotto\`, e collegare \`Magazzino\` esclusivamente a \`ProdottoFisico\`. **Vincoli espliciti**: ogni \`Prodotto\` deve appartenere esattamente a una sola sottoclasse tra \`ProdottoFisico\` e \`ProdottoDigitale\`.
4. **Passo 4 (PK e Surrogate)**: Introduco PK surrogate \`IdOrdine\` e \`IdProdotto\`; mantengo \`CF\` e \`CodMag\`.
5. **Passo 5 (Analisi Ridondanze & Cicli — Regola \`1S = 2L\`)**:
   - **\`/ImportoTotale\` su \`Ordine\`**:
     - *Con ridondanza*: OP1 (100/gg) aggiunge 1L + 1S su \`Ordine\` = \`(1L + 2L) * 100 = 300\` accessi/gg extra (+ \`200\` per inserimento \`RigaOrdine\`); OP2 (2.000/gg) legge 1 sola riga = \`2.000\` accessi/gg. Totale ≈ **2.500 accessi/gg**.
     - *Senza ridondanza*: OP1 = \`200\` accessi/gg; OP2 legge \`Ordine\` (1L) + 5 \`RigaOrdine\` (5L) = \`6 * 2.000 = 12.000\` accessi/gg. Totale = **12.200 accessi/gg**.
     - **Decisione**: **mantengo** \`ImportoTotale\` (enorme risparmio di accessi!) aggiungendo il vincolo/trigger di aggiornamento ad ogni inserimento/modifica/cancellazione di \`RigaOrdine\`.
   - **\`/NumArticoli\`**: lo **elimino** per ridurre l'overhead in scrittura.
   - **Ciclo \`Cliente – Ordine – Prodotto – Preferito\`**: l'associazione \`Preferito\` **NON è ridondante**, poiché porta informazione semantica distinta (un cliente può salvare nei preferiti un prodotto mai ordinato, e ordinare un prodotto non presente nei preferiti).
6. **Passo 6 (Partizionamento/Accorpamento)**: Non necessari.

**Schema Logico Relazionale**:
- \`Cliente(CF, Nome, Cognome)\` — PK: \`CF\`
- \`TelefonoCliente(CF, NumeroTelefono)\` — PK: \`(CF, NumeroTelefono)\`
- \`Ordine(IdOrdine, CF, DataOrdine, ImportoTotale)\` — PK: \`IdOrdine\`
- \`Prodotto(IdProdotto, NomeProd, Prezzo)\` — PK: \`IdProdotto\`
- \`Magazzino(CodMag, Citta)\` — PK: \`CodMag\`
- \`ProdottoFisico(IdProdotto, CodMag, PesoKg, Dimensioni)\` — PK: \`IdProdotto\`
- \`ProdottoDigitale(IdProdotto, UrlDownload, FormatoFile)\` — PK: \`IdProdotto\`
- \`RigaOrdine(IdOrdine, IdProdotto, Quantita, PrezzoAcquisto)\` — PK: \`(IdOrdine, IdProdotto)\`
- \`Preferito(CF, IdProdotto)\` — PK: \`(CF, IdProdotto)\`

**Chiavi Esterne (FK)**:
- FK: \`TelefonoCliente.CF → Cliente.CF\` (\`ON DELETE CASCADE\`)
- FK: \`Ordine.CF → Cliente.CF\`
- FK: \`ProdottoFisico.IdProdotto → Prodotto.IdProdotto\`, \`ProdottoFisico.CodMag → Magazzino.CodMag\`
- FK: \`ProdottoDigitale.IdProdotto → Prodotto.IdProdotto\`
- FK: \`RigaOrdine.IdOrdine → Ordine.IdOrdine\`, \`RigaOrdine.IdProdotto → Prodotto.IdProdotto\`
- FK: \`Preferito.CF → Cliente.CF\`, \`Preferito.IdProdotto → Prodotto.IdProdotto\``,
      },
    ],
  },

  // =========================================================================
  // PACK 5 — LAB M6: TRIGGER ORACLE PL/SQL (LEZ. 19 + 6 ARCHETIPI) (8 esercizi)
  // =========================================================================
  {
    id: 'lab-trigger-oracle',
    folder: 'course-labs/lab-trigger-oracle',
    category: 'COURSE_LAB',
    title: 'Lab M6 — Trigger Oracle PL/SQL (Lez. 19 + 6 Archetipi)',
    realDate: 'Laboratorio Corso — Modulo M6 (Lez. 19–22)',
    format: 'SOLO_SECONDA',
    durationMinutes: 150,
    domainName: 'Magazzino, Carrello e Ordini B2B (Schema Lezione 19 Esteso)',
    domainSummary:
      'CLIENTE(PIVA, RagioneSociale, Email, BudgetMax, Stato), MAGAZZINO(CodArticolo, Descrizione, Quantita, PrezzoListino, ScortaMinima), CARRELLO(CodCarrello, DataCreazione, PIVA, Completo), RIGA_CARRELLO(CodCarrello, CodArticolo, Quantita, Prezzo parziale), ORDINE(CodOrdine, DataOrdine, PIVA, DataInvio parziale, TotaleOrdine), COMP_ORDINE(CodOrdine, CodArticolo, Quantita, Prezzo), STORICO_PREZZI(CodArticolo, DataModifica, PrezzoVecchio, PrezzoNuovo). Dialetto: Oracle PL/SQL puro.',
    schema: [
      {
        name: 'CLIENTE',
        columns: [
          { name: 'PIVA', pk: true },
          { name: 'RagioneSociale' },
          { name: 'Email' },
          { name: 'BudgetMax' },
          { name: 'Stato', note: '\'ATTIVO\' | \'SOSPESO\'' },
        ],
      },
      {
        name: 'MAGAZZINO',
        columns: [
          { name: 'CodArticolo', pk: true },
          { name: 'Descrizione' },
          { name: 'Quantita' },
          { name: 'PrezzoListino' },
          { name: 'ScortaMinima' },
        ],
      },
      {
        name: 'CARRELLO',
        columns: [
          { name: 'CodCarrello', pk: true },
          { name: 'DataCreazione' },
          { name: 'PIVA', fk: 'CLIENTE.PIVA' },
          { name: 'Completo', note: '\'N\' | \'S\'' },
        ],
      },
      {
        name: 'RIGA_CARRELLO',
        columns: [
          { name: 'CodCarrello', pk: true, fk: 'CARRELLO.CodCarrello' },
          { name: 'CodArticolo', pk: true, fk: 'MAGAZZINO.CodArticolo' },
          { name: 'Quantita' },
          { name: 'Prezzo', nullable: true },
        ],
      },
      {
        name: 'ORDINE',
        columns: [
          { name: 'CodOrdine', pk: true },
          { name: 'DataOrdine' },
          { name: 'PIVA', fk: 'CLIENTE.PIVA' },
          { name: 'DataInvio', nullable: true },
          { name: 'TotaleOrdine' },
        ],
      },
      {
        name: 'COMP_ORDINE',
        columns: [
          { name: 'CodOrdine', pk: true, fk: 'ORDINE.CodOrdine' },
          { name: 'CodArticolo', pk: true, fk: 'MAGAZZINO.CodArticolo' },
          { name: 'Quantita' },
          { name: 'Prezzo' },
        ],
      },
      {
        name: 'STORICO_PREZZI',
        columns: [
          { name: 'CodArticolo', pk: true, fk: 'MAGAZZINO.CodArticolo' },
          { name: 'DataModifica', pk: true },
          { name: 'PrezzoVecchio' },
          { name: 'PrezzoNuovo' },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 6,
        title: '[Base] BEFORE INSERT: Auto-fill :NEW.Prezzo da Magazzino e controllo Quantita',
        prompt:
          'Si scriva un trigger Oracle PL/SQL attivato all\'inserimento di una riga in RIGA_CARRELLO: se Quantita è NULL o <= 0 deve bloccare l\'inserimento con errore; se Prezzo è NULL deve recuperarlo automaticamente da MAGAZZINO.PrezzoListino e assegnarlo prima del salvataggio.',
        patterns: ['BEFORE INSERT FOR EACH ROW', 'Modifica :NEW.col := ...', 'RAISE_APPLICATION_ERROR (-20001)'],
        rubric: [
          { label: 'Timing BEFORE INSERT ON RIGA_CARRELLO FOR EACH ROW (obbligatorio per modificare :NEW)', points: 2 },
          { label: 'Blocco con RAISE_APPLICATION_ERROR(-20001, ...) se Quantita <= 0 o NULL', points: 2 },
          { label: 'Recupero PrezzoListino da MAGAZZINO e assegnamento :NEW.Prezzo := v_prezzo', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_autofill_riga_carrello
BEFORE INSERT ON RIGA_CARRELLO
FOR EACH ROW
DECLARE
    v_prezzo MAGAZZINO.PrezzoListino%TYPE;
BEGIN
    IF :NEW.Quantita IS NULL OR :NEW.Quantita <= 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'La quantita nel carrello deve essere strettamente positiva.');
    END IF;

    IF :NEW.Prezzo IS NULL THEN
        SELECT PrezzoListino
        INTO v_prezzo
        FROM MAGAZZINO
        WHERE CodArticolo = :NEW.CodArticolo;

        :NEW.Prezzo := v_prezzo;
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 7,
        title: '[Base] BEFORE INSERT: Validazione Stato Cliente e Carrello Unico Aperto',
        prompt:
          'Si scriva un trigger Oracle PL/SQL attivato prima dell\'inserimento di un nuovo CARRELLO. Il trigger deve verificare che:\n1. Il cliente abbia Stato = \'ATTIVO\';\n2. Il cliente non possieda già un altro carrello non ancora completato (Completo = \'N\').\nSe una delle condizioni è violata, bloccare l\'inserimento con RAISE_APPLICATION_ERROR; inoltre se DataCreazione è NULL, impostarla a SYSDATE.',
        patterns: ['BEFORE INSERT validazione multi-condizione', 'COUNT(*) anti-NO_DATA_FOUND', 'Default SYSDATE su :NEW'],
        rubric: [
          { label: 'Controllo Stato del cliente con SELECT ... INTO + RAISE_APPLICATION_ERROR', points: 2.5 },
          { label: 'Controllo carrelli aperti con SELECT COUNT(*) INTO + RAISE_APPLICATION_ERROR', points: 2.5 },
          { label: 'Impostazione :NEW.DataCreazione := SYSDATE se NULL', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_valida_nuovo_carrello
BEFORE INSERT ON CARRELLO
FOR EACH ROW
DECLARE
    v_stato  CLIENTE.Stato%TYPE;
    v_aperti INTEGER := 0;
BEGIN
    SELECT Stato
    INTO v_stato
    FROM CLIENTE
    WHERE PIVA = :NEW.PIVA;

    IF v_stato <> 'ATTIVO' OR v_stato IS NULL THEN
        RAISE_APPLICATION_ERROR(-20001, 'Cliente non attivo: impossibile aprire un carrello.');
    END IF;

    SELECT COUNT(*)
    INTO v_aperti
    FROM CARRELLO
    WHERE PIVA = :NEW.PIVA
      AND Completo = 'N';

    IF v_aperti > 0 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Il cliente ha gia un carrello aperto non completato.');
    END IF;

    IF :NEW.DataCreazione IS NULL THEN
        :NEW.DataCreazione := SYSDATE;
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 7,
        title: '[Intermedio] AFTER UPDATE OF: Audit Storico Prezzi + Propagazione su Carrelli Aperti',
        prompt:
          'Si scriva un trigger Oracle PL/SQL attivato dopo l\'aggiornamento di PrezzoListino nella tabella MAGAZZINO (solo quando il prezzo cambia effettivamente). Il trigger deve:\n1. Inserire una riga di storico in STORICO_PREZZI con CodArticolo, SYSDATE, PrezzoVecchio e PrezzoNuovo;\n2. Se il nuovo prezzo è inferiore al vecchio, aggiornare automaticamente Prezzo in RIGA_CARRELLO per tutti i carrelli non ancora completati (Completo = \'N\') che contengono quell\'articolo.',
        patterns: ['AFTER UPDATE OF col ON tab FOR EACH ROW', 'Clausola WHEN (OLD <> NEW) senza :', 'Audit INSERT + propagazione UPDATE'],
        rubric: [
          { label: 'Intestazione AFTER UPDATE OF PrezzoListino ON MAGAZZINO FOR EACH ROW WHEN (...)', points: 2 },
          { label: 'INSERT INTO STORICO_PREZZI con SYSDATE, :OLD.PrezzoListino e :NEW.PrezzoListino', points: 2.5 },
          { label: 'Propagazione ribasso su RIGA_CARRELLO per i soli carrelli con Completo = \'N\'', points: 2.5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_audit_prezzo_magazzino
AFTER UPDATE OF PrezzoListino ON MAGAZZINO
FOR EACH ROW
WHEN (OLD.PrezzoListino <> NEW.PrezzoListino)
BEGIN
    -- 1) Registrazione nello storico prezzi
    INSERT INTO STORICO_PREZZI (CodArticolo, DataModifica, PrezzoVecchio, PrezzoNuovo)
    VALUES (:NEW.CodArticolo, SYSDATE, :OLD.PrezzoListino, :NEW.PrezzoListino);

    -- 2) Se il prezzo cala, aggiorna le righe dei carrelli ancora aperti
    IF :NEW.PrezzoListino < :OLD.PrezzoListino THEN
        UPDATE RIGA_CARRELLO
        SET Prezzo = :NEW.PrezzoListino
        WHERE CodArticolo = :NEW.CodArticolo
          AND CodCarrello IN (
              SELECT CodCarrello
              FROM CARRELLO
              WHERE Completo = 'N'
          );
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 8,
        title: '[Intermedio] AFTER INSERT: Scarico Scorte Magazzino, Blocco Negativo e Aggiornamento Totale',
        prompt:
          'Si scriva un trigger Oracle PL/SQL attivato all\'inserimento di una riga in COMP_ORDINE. Il trigger deve controllare la disponibilità in MAGAZZINO: se la scorta è insufficiente (Quantita disponibile < :NEW.Quantita) deve bloccare l\'operazione con RAISE_APPLICATION_ERROR; altrimenti deve scalare la quantità in MAGAZZINO e incrementare ORDINE.TotaleOrdine di Quantita * Prezzo.',
        patterns: ['AFTER INSERT FOR EACH ROW', 'Controllo scorte con blocco in errore (ROLLBACK)', 'Propagazione UPDATE su due tabelle'],
        rubric: [
          { label: 'Recupero MAGAZZINO.Quantita e blocco con RAISE_APPLICATION_ERROR(-20003, ...) se scorta < :NEW.Quantita', points: 3 },
          { label: 'UPDATE MAGAZZINO SET Quantita = Quantita - :NEW.Quantita', points: 2.5 },
          { label: 'UPDATE ORDINE SET TotaleOrdine = NVL(TotaleOrdine, 0) + (:NEW.Quantita * :NEW.Prezzo)', points: 2.5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_scarico_comp_ordine
AFTER INSERT ON COMP_ORDINE
FOR EACH ROW
DECLARE
    v_disp MAGAZZINO.Quantita%TYPE;
BEGIN
    SELECT Quantita
    INTO v_disp
    FROM MAGAZZINO
    WHERE CodArticolo = :NEW.CodArticolo;

    IF NVL(v_disp, 0) < :NEW.Quantita THEN
        RAISE_APPLICATION_ERROR(-20003, 'Scorta insufficiente in magazzino per l''articolo richiesto.');
    END IF;

    UPDATE MAGAZZINO
    SET Quantita = Quantita - :NEW.Quantita
    WHERE CodArticolo = :NEW.CodArticolo;

    UPDATE ORDINE
    SET TotaleOrdine = NVL(TotaleOrdine, 0) + (:NEW.Quantita * :NEW.Prezzo)
    WHERE CodOrdine = :NEW.CodOrdine;
END;
/
\`\`\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 10,
        title: '[Classico Lezione 19] Carrello → Ordine → Magazzino (AFTER UPDATE OF Completo)',
        prompt:
          'Si implementi in Oracle PL/SQL il celebre trigger della Lezione 19: quando CARRELLO.Completo viene aggiornato da \'N\' a \'S\', il trigger deve:\n1. Verificare che TUTTI gli articoli in RIGA_CARRELLO abbiano scorta sufficiente in MAGAZZINO (se manca anche un solo articolo, bloccare con RAISE_APPLICATION_ERROR);\n2. Creare il corrispondente ORDINE (usando CodCarrello come CodOrdine, SYSDATE come DataOrdine, DataInvio = NULL e TotaleOrdine calcolato);\n3. Copiare le righe da RIGA_CARRELLO in COMP_ORDINE, scalare le scorte in MAGAZZINO e svuotare le righe del carrello da RIGA_CARRELLO.',
        patterns: ['Esempio ufficiale Lez. 19 sl. 4–17', 'Verifica universale controesempi (NOT EXISTS)', 'Cursore FOR rec IN (...) LOOP + INSERT/UPDATE/DELETE'],
        rubric: [
          { label: 'Intestazione AFTER UPDATE OF Completo ON CARRELLO FOR EACH ROW WHEN (OLD.Completo = \'N\' AND NEW.Completo = \'S\')', points: 2 },
          { label: 'Controllo scorte per TUTTI gli articoli con controesempio COUNT(*) + RAISE_APPLICATION_ERROR', points: 3 },
          { label: 'INSERT in ORDINE e COMP_ORDINE + UPDATE MAGAZZINO + DELETE FROM RIGA_CARRELLO', points: 5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_processa_carrello
AFTER UPDATE OF Completo ON CARRELLO
FOR EACH ROW
WHEN (OLD.Completo = 'N' AND NEW.Completo = 'S')
DECLARE
    v_insufficienti INTEGER := 0;
    v_totale        NUMBER(12, 2) := 0;
BEGIN
    -- 1) Verifica che tutti gli articoli nel carrello abbiano scorta sufficiente
    SELECT COUNT(*)
    INTO v_insufficienti
    FROM RIGA_CARRELLO RC
    WHERE RC.CodCarrello = :NEW.CodCarrello
      AND NOT EXISTS (
          SELECT 1
          FROM MAGAZZINO M
          WHERE M.CodArticolo = RC.CodArticolo
            AND M.Quantita >= RC.Quantita
      );

    IF v_insufficienti > 0 THEN
        RAISE_APPLICATION_ERROR(-20004, 'Scorte insufficienti per completare la trasformazione del carrello in ordine.');
    END IF;

    -- 2) Calcolo totale e creazione testata ordine
    SELECT NVL(SUM(Quantita * Prezzo), 0)
    INTO v_totale
    FROM RIGA_CARRELLO
    WHERE CodCarrello = :NEW.CodCarrello;

    INSERT INTO ORDINE (CodOrdine, DataOrdine, PIVA, DataInvio, TotaleOrdine)
    VALUES (:NEW.CodCarrello, SYSDATE, :NEW.PIVA, NULL, v_totale);

    -- 3) Copia righe in COMP_ORDINE e aggiornamento scorte MAGAZZINO
    FOR rec IN (
        SELECT CodArticolo, Quantita, Prezzo
        FROM RIGA_CARRELLO
        WHERE CodCarrello = :NEW.CodCarrello
    ) LOOP
        INSERT INTO COMP_ORDINE (CodOrdine, CodArticolo, Quantita, Prezzo)
        VALUES (:NEW.CodCarrello, rec.CodArticolo, rec.Quantita, rec.Prezzo);

        UPDATE MAGAZZINO
        SET Quantita = Quantita - rec.Quantita
        WHERE CodArticolo = rec.CodArticolo;
    END LOOP;

    -- 4) Pulizia delle righe del carrello ormai convertito
    DELETE FROM RIGA_CARRELLO
    WHERE CodCarrello = :NEW.CodCarrello;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 9,
        title: '[Avanzato] Controllo Budget Cliente con Cursore FOR rec IN (...) LOOP e Fallback :NEW',
        prompt:
          'Si scriva un trigger Oracle PL/SQL attivato PRIMA di completare un carrello (Completo da \'N\' a \'S\'). Il trigger scorre le righe del carrello con un cursore FOR rec IN (...) LOOP per calcolarne l\'importo complessivo e lo somma al totale degli ordini non ancora spediti (DataInvio IS NULL) dello stesso cliente. Se la somma supera CLIENTE.BudgetMax, il trigger NON deve lanciare eccezione ma deve riportare silenziosamente :NEW.Completo a \'N\' (stile appello 21-01-2026).',
        patterns: ['BEFORE UPDATE OF Completo FOR EACH ROW', 'Cursore implicito FOR rec IN (...) LOOP', 'Fallback silenzioso :NEW.Completo := \'N\''],
        rubric: [
          { label: 'Timing BEFORE obbligatorio per poter modificare :NEW.Completo := \'N\'', points: 2 },
          { label: 'Accumulo costo carrello con FOR rec IN (SELECT ... FROM RIGA_CARRELLO) LOOP', points: 3 },
          { label: 'Somma con ordini non spediti (DataInvio IS NULL), confronto con BudgetMax e fallback :NEW.Completo := \'N\'', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_controllo_budget_carrello
BEFORE UPDATE OF Completo ON CARRELLO
FOR EACH ROW
WHEN (OLD.Completo = 'N' AND NEW.Completo = 'S')
DECLARE
    v_budget         CLIENTE.BudgetMax%TYPE;
    v_tot_carrello   NUMBER(12, 2) := 0;
    v_tot_pendenti   NUMBER(12, 2) := 0;
BEGIN
    SELECT BudgetMax
    INTO v_budget
    FROM CLIENTE
    WHERE PIVA = :NEW.PIVA;

    -- Calcolo costo carrello tramite cursore FOR LOOP
    FOR rec IN (
        SELECT Quantita, Prezzo
        FROM RIGA_CARRELLO
        WHERE CodCarrello = :NEW.CodCarrello
    ) LOOP
        v_tot_carrello := v_tot_carrello + (NVL(rec.Quantita, 0) * NVL(rec.Prezzo, 0));
    END LOOP;

    -- Totale ordini ancora in sospeso del cliente
    SELECT NVL(SUM(TotaleOrdine), 0)
    INTO v_tot_pendenti
    FROM ORDINE
    WHERE PIVA = :NEW.PIVA
      AND DataInvio IS NULL;

    IF (v_tot_carrello + v_tot_pendenti) > NVL(v_budget, 0) THEN
        -- Fallback silenzioso su :NEW senza errore
        :NEW.Completo := 'N';
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 8,
        title: '[Avanzato] Prevenzione Duplicati Temporali su ORDINE + Auto-fill DataOrdine',
        prompt:
          'Si scriva un trigger Oracle PL/SQL attivato prima dell\'inserimento di una nuova riga in ORDINE. Il trigger deve:\n1. Se DataOrdine è NULL, impostarla a SYSDATE; se TotaleOrdine è NULL, impostarlo a 0;\n2. Impedire che lo stesso cliente inserisca più di un ordine nella stessa data (DataOrdine) oppure un nuovo ordine quando ha già 3 o più ordini non ancora spediti (DataInvio IS NULL), bloccando con RAISE_APPLICATION_ERROR.',
        patterns: ['BEFORE INSERT ON ORDINE FOR EACH ROW', 'Prevenzione duplicati temporali con COUNT(*)', 'Normalizzazione :NEW + doppia guardia'],
        rubric: [
          { label: 'Normalizzazione :NEW.DataOrdine := SYSDATE e :NEW.TotaleOrdine := 0 se NULL', points: 2 },
          { label: 'Controllo duplicato stessa (PIVA, DataOrdine) tramite COUNT(*) + RAISE_APPLICATION_ERROR', points: 3 },
          { label: 'Controllo limite massimo (< 3) ordini non spediti (DataInvio IS NULL) + RAISE_APPLICATION_ERROR', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_no_duplicati_ordine
BEFORE INSERT ON ORDINE
FOR EACH ROW
DECLARE
    v_stesso_giorno INTEGER := 0;
    v_non_spediti   INTEGER := 0;
BEGIN
    IF :NEW.DataOrdine IS NULL THEN
        :NEW.DataOrdine := SYSDATE;
    END IF;

    IF :NEW.TotaleOrdine IS NULL THEN
        :NEW.TotaleOrdine := 0;
    END IF;

    SELECT COUNT(*)
    INTO v_stesso_giorno
    FROM ORDINE
    WHERE PIVA = :NEW.PIVA
      AND DataOrdine = :NEW.DataOrdine;

    IF v_stesso_giorno > 0 THEN
        RAISE_APPLICATION_ERROR(-20005, 'Esiste gia un ordine dello stesso cliente in questa data.');
    END IF;

    SELECT COUNT(*)
    INTO v_non_spediti
    FROM ORDINE
    WHERE PIVA = :NEW.PIVA
      AND DataInvio IS NULL;

    IF v_non_spediti >= 3 THEN
        RAISE_APPLICATION_ERROR(-20006, 'Il cliente ha gia 3 o piu ordini non ancora spediti.');
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex8',
        number: '08',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 8,
        title: '[30L] Cascata e Ripristino Scorte su DELETE (uso esclusivo di :OLD!)',
        prompt:
          'Si scriva un trigger Oracle PL/SQL attivato alla cancellazione di una riga da COMP_ORDINE. Se l\'ordine corrispondente risulta già spedito (ORDINE.DataInvio IS NOT NULL), bloccare la cancellazione con RAISE_APPLICATION_ERROR; altrimenti ripristinare in MAGAZZINO la quantità rimossa (:OLD.Quantita) e scalare da ORDINE.TotaleOrdine l\'importo (:OLD.Quantita * :OLD.Prezzo).',
        patterns: ['AFTER DELETE FOR EACH ROW', 'Uso corretto di :OLD (MAI :NEW su DELETE!)', 'Guardia stato spedizione + ripristino coerente'],
        rubric: [
          { label: 'Intestazione AFTER DELETE ON COMP_ORDINE FOR EACH ROW e uso esclusivo di :OLD', points: 2 },
          { label: 'Lettura ORDINE.DataInvio e blocco con RAISE_APPLICATION_ERROR(-20007, ...) se IS NOT NULL', points: 3 },
          { label: 'Ripristino MAGAZZINO.Quantita e ricalcolo ORDINE.TotaleOrdine con :OLD.Quantita e :OLD.Prezzo', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_ripristino_delete_ordine
AFTER DELETE ON COMP_ORDINE
FOR EACH ROW
DECLARE
    v_data_invio ORDINE.DataInvio%TYPE;
BEGIN
    SELECT DataInvio
    INTO v_data_invio
    FROM ORDINE
    WHERE CodOrdine = :OLD.CodOrdine;

    IF v_data_invio IS NOT NULL THEN
        RAISE_APPLICATION_ERROR(-20007, 'Impossibile eliminare righe da un ordine gia spedito.');
    END IF;

    -- Ripristino della scorta in magazzino
    UPDATE MAGAZZINO
    SET Quantita = Quantita + :OLD.Quantita
    WHERE CodArticolo = :OLD.CodArticolo;

    -- Aggiornamento del totale ordine
    UPDATE ORDINE
    SET TotaleOrdine = NVL(TotaleOrdine, 0) - (:OLD.Quantita * :OLD.Prezzo)
    WHERE CodOrdine = :OLD.CodOrdine;
END;
/
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // PACK 6 — LAB M7: PL/SQL, CURSORI & SQL DINAMICO (LEZ. 20–24) (9 esercizi)
  // =========================================================================
  {
    id: 'lab-plsql-dinamico',
    folder: 'course-labs/lab-plsql-dinamico',
    category: 'COURSE_LAB',
    title: 'Lab M7 — PL/SQL, Cursori & SQL Dinamico (Lez. 20–24)',
    realDate: 'Laboratorio Corso — Modulo M7 (Lez. 20–24)',
    format: 'SOLO_SECONDA',
    durationMinutes: 180,
    domainName: 'Catalogo Fornitori, Prodotti, Listini e Recensioni',
    domainSummary:
      'CATEGORIA(CodCat, NomeCat, DescrizioneCat), FORNITORE(CodForn, RagioneSociale, Citta, Affidabilita), PRODOTTO(CodProd, Nome, Descrizione, CodCat), LISTINO(CodForn, CodProd, Prezzo, Disponibilita, DataAgg), RECENSIONE(IdRec, CodProd, Autore, Voto, DataRec, Commento parziale). Comprende 4 esercizi PL/SQL statico (cursori, eccezioni, ranking h-index, parsing 7 funzioni) e 5 esercizi SQL Dinamico (EXECUTE IMMEDIATE INTO, i 3 archetipi SYS_REFCURSOR e Data Dictionary).',
    hasAllowedFuncsBox: true,
    schema: [
      {
        name: 'CATEGORIA',
        columns: [
          { name: 'CodCat', pk: true },
          { name: 'NomeCat' },
          { name: 'DescrizioneCat' },
        ],
      },
      {
        name: 'FORNITORE',
        columns: [
          { name: 'CodForn', pk: true },
          { name: 'RagioneSociale' },
          { name: 'Citta' },
          { name: 'Affidabilita' },
        ],
      },
      {
        name: 'PRODOTTO',
        columns: [
          { name: 'CodProd', pk: true },
          { name: 'Nome' },
          { name: 'Descrizione' },
          { name: 'CodCat', fk: 'CATEGORIA.CodCat' },
        ],
      },
      {
        name: 'LISTINO',
        columns: [
          { name: 'CodForn', pk: true, fk: 'FORNITORE.CodForn' },
          { name: 'CodProd', pk: true, fk: 'PRODOTTO.CodProd' },
          { name: 'Prezzo' },
          { name: 'Disponibilita' },
          { name: 'DataAgg' },
        ],
      },
      {
        name: 'RECENSIONE',
        columns: [
          { name: 'IdRec', pk: true },
          { name: 'CodProd', fk: 'PRODOTTO.CodProd' },
          { name: 'Autore' },
          { name: 'Voto' },
          { name: 'DataRec' },
          { name: 'Commento', nullable: true },
        ],
      },
    ],
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 8,
        title: '[PL/SQL] Procedura con Cursore Esplicito (OPEN / FETCH / %NOTFOUND / CLOSE)',
        prompt:
          'Si scriva una procedura Oracle PL/SQL che riceve in input un codice categoria (CodCat) e restituisce in output una stringa formattata contenente, per ogni prodotto di quella categoria presente in almeno un listino con Disponibilita > 0, il CodProd, il Nome e il prezzo minimo tra i fornitori, ordinati per prezzo minimo crescente. I campi di ciascuna riga sono separati da \',\' e le righe da \';\'.',
        patterns: ['PROCEDURE (IN, OUT)', 'Cursore esplicito OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE', 'Formattazione ,/; + RTRIM'],
        hasAllowedFuncsBox: true,
        rubric: [
          { label: 'Intestazione PROCEDURE con parametro OUT VARCHAR2 e dichiarazione tra IS e BEGIN (senza DECLARE)', points: 2 },
          { label: 'Cursore esplicito aggregato con MIN(L.Prezzo), filtro Disponibilita > 0 e ORDER BY ASC', points: 3 },
          { label: 'OPEN / FETCH / EXIT WHEN %NOTFOUND / CLOSE + RTRIM(v_out, \';\')', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE proc_migliori_prezzi_cat (
    p_codcat IN  CATEGORIA.CodCat%TYPE,
    p_out    OUT VARCHAR2
)
IS
    CURSOR c_prod IS
        SELECT P.CodProd, P.Nome, MIN(L.Prezzo) AS PrezzoMin
        FROM PRODOTTO P
        JOIN LISTINO L ON P.CodProd = L.CodProd
        WHERE P.CodCat = p_codcat
          AND L.Disponibilita > 0
        GROUP BY P.CodProd, P.Nome
        ORDER BY PrezzoMin ASC;

    v_rec c_prod%ROWTYPE;
    v_res VARCHAR2(32767) := '';
BEGIN
    IF p_codcat IS NULL THEN
        p_out := '';
        RETURN;
    END IF;

    OPEN c_prod;
    LOOP
        FETCH c_prod INTO v_rec;
        EXIT WHEN c_prod%NOTFOUND;
        v_res := v_res || v_rec.CodProd || ',' || v_rec.Nome || ',' || v_rec.PrezzoMin || ';';
    END LOOP;
    CLOSE c_prod;

    p_out := RTRIM(v_res, ';');
    DBMS_OUTPUT.PUT_LINE(p_out);
END;
/
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 8,
        title: '[PL/SQL] Funzione con Aggregazione, Gestione NO_DATA_FOUND, ZERO_DIVIDE e SQLERRM',
        prompt:
          'Si scriva una funzione Oracle PL/SQL che riceve in input un CodForn e restituisce il rapporto tra il voto medio delle recensioni ricevute dai suoi prodotti (in listino con Disponibilita > 0) e il prezzo medio dei suoi prodotti disponibili. Se il fornitore non esiste gestire esplicitamente NO_DATA_FOUND restituendo -1; gestire inoltre ZERO_DIVIDE restituendo 0 e WHEN OTHERS stampando SQLERRM.',
        patterns: ['FUNCTION (solo IN + RETURN)', 'Aggregazione + NVL', 'Eccezioni predefinite NO_DATA_FOUND / ZERO_DIVIDE / WHEN OTHERS + SQLERRM'],
        hasAllowedFuncsBox: true,
        rubric: [
          { label: 'Intestazione CREATE OR REPLACE FUNCTION ... RETURN NUMBER IS (solo parametro IN)', points: 2 },
          { label: 'Verifica esistenza fornitore (SELECT RagioneSociale INTO ...) e calcolo medie con NVL', points: 3 },
          { label: 'Gestione pulita NO_DATA_FOUND, ZERO_DIVIDE e WHEN OTHERS con DBMS_OUTPUT.PUT_LINE(SQLERRM)', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION fn_rapporto_qualita_prezzo (
    p_codforn IN FORNITORE.CodForn%TYPE
)
RETURN NUMBER
IS
    v_rag_soc     FORNITORE.RagioneSociale%TYPE;
    v_prezzo_med  NUMBER := 0;
    v_voto_med    NUMBER := 0;
    v_indice      NUMBER := 0;
BEGIN
    -- Se il fornitore non esiste solleva NO_DATA_FOUND
    SELECT RagioneSociale
    INTO v_rag_soc
    FROM FORNITORE
    WHERE CodForn = p_codforn;

    SELECT NVL(AVG(Prezzo), 0)
    INTO v_prezzo_med
    FROM LISTINO
    WHERE CodForn = p_codforn
      AND Disponibilita > 0;

    SELECT NVL(AVG(R.Voto), 0)
    INTO v_voto_med
    FROM LISTINO L
    JOIN RECENSIONE R ON L.CodProd = R.CodProd
    WHERE L.CodForn = p_codforn
      AND L.Disponibilita > 0;

    v_indice := v_voto_med / v_prezzo_med;
    RETURN v_indice;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('Fornitore inesistente: ' || p_codforn);
        RETURN -1;
    WHEN ZERO_DIVIDE THEN
        DBMS_OUTPUT.PUT_LINE('Prezzo medio nullo o zero per il fornitore: ' || p_codforn);
        RETURN 0;
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE(SQLERRM);
        RETURN -1;
END;
/
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 10,
        title: '[PL/SQL] Cursore Ordinato e Ranking Manuale (Stile h-index 27-04-2023)',
        prompt:
          'Si scriva una funzione Oracle PL/SQL che riceve in input un CodForn e calcola il suo "indice di qualità Q" (analogo all\'h-index): il massimo intero q tale che il fornitore abbia in listino almeno q prodotti distinti ciascuno dei quali ha ricevuto almeno q recensioni positive (Voto >= 4). Usare un cursore ordinato per numero di recensioni decrescente.',
        patterns: ['Algoritmo h-index in PL/SQL', 'Cursore ordinato ORDER BY COUNT DESC', 'OPEN / FETCH / EXIT WHEN %NOTFOUND / CLOSE'],
        hasAllowedFuncsBox: true,
        rubric: [
          { label: 'Cursore che conta le recensioni positive per prodotto del fornitore, ordinato per NumPos DESC', points: 4 },
          { label: 'Scansione manuale con contatore posizione v_pos e aggiornamento v_q finché v_num >= v_pos', points: 4 },
          { label: 'Chiusura cursore CLOSE e RETURN v_q (anche quando il fornitore ha 0 prodotti)', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION fn_indice_qualita_fornitore (
    p_codforn IN FORNITORE.CodForn%TYPE
)
RETURN INTEGER
IS
    CURSOR c_rec_prod IS
        SELECT L.CodProd, COUNT(R.IdRec) AS NumPos
        FROM LISTINO L
        LEFT OUTER JOIN RECENSIONE R
          ON L.CodProd = R.CodProd AND R.Voto >= 4
        WHERE L.CodForn = p_codforn
        GROUP BY L.CodProd
        ORDER BY NumPos DESC;

    v_codprod PRODOTTO.CodProd%TYPE;
    v_num     INTEGER;
    v_pos     INTEGER := 0;
    v_q       INTEGER := 0;
BEGIN
    OPEN c_rec_prod;
    LOOP
        FETCH c_rec_prod INTO v_codprod, v_num;
        EXIT WHEN c_rec_prod%NOTFOUND;

        v_pos := v_pos + 1;
        IF v_num >= v_pos THEN
            v_q := v_pos;
        ELSE
            EXIT;
        END IF;
    END LOOP;
    CLOSE c_rec_prod;

    RETURN v_q;
END;
/
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 8,
        title: '[PL/SQL] Parsing Stringa Bug-Free con SOLO le 7 Funzioni Ammesse (Box 2026)',
        prompt:
          'Si scriva una funzione Oracle PL/SQL che riceve in ingresso una stringa contenente codici prodotto separati dal carattere \';\' (eventualmente con spazi extra o separatori doppi, es. \' P01 ; P02 ; ; P03 \') e restituisce una stringa normalizzata nel formato \'N=<conteggio>:<P01>,<P02>,...\'. Utilizzare ESCLUSIVAMENTE le 7 funzioni stringa ammesse nel riquadro d\'esame (INSTR, SUBSTR, CONCAT, LENGTH, LTRIM, RTRIM, TRIM).',
        patterns: ['7 Funzioni Ammesse (Box 2026)', 'Loop sentinella bug-free (v_pos - v_from)', 'Evita i 3 bug delle slide di Lez. 23'],
        hasAllowedFuncsBox: true,
        rubric: [
          { label: 'Controllo input NULL/vuoto e aggiunta separatore sentinella in coda', points: 2 },
          { label: 'Uso corretto di INSTR(v_str, \';\', v_from) e SUBSTR(v_str, v_from, v_pos - v_from)', points: 4 },
          { label: 'Solo le 7 funzioni ammesse, scarto token vuoti e RTRIM finale', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION fn_normalizza_codici (
    p_lista IN VARCHAR2
)
RETURN VARCHAR2
IS
    v_str   VARCHAR2(4000);
    v_from  INTEGER := 1;
    v_pos   INTEGER;
    v_tok   VARCHAR2(200);
    v_clean VARCHAR2(4000) := '';
    v_n     INTEGER := 0;
BEGIN
    IF p_lista IS NULL OR LENGTH(TRIM(p_lista)) = 0 THEN
        RETURN 'N=0:';
    END IF;

    -- Aggiungo il separatore sentinella in coda per non perdere l'ultimo token
    v_str := CONCAT(TRIM(p_lista), ';');

    LOOP
        v_pos := INSTR(v_str, ';', v_from);
        EXIT WHEN v_pos = 0;

        -- Il 3o argomento di SUBSTR e la LUNGHEZZA: v_pos - v_from (mai v_pos - 1!)
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));

        IF v_tok IS NOT NULL AND LENGTH(v_tok) > 0 THEN
            v_clean := v_clean || v_tok || ',';
            v_n := v_n + 1;
        END IF;

        v_from := v_pos + 1;
    END LOOP;

    v_clean := RTRIM(v_clean, ',');
    RETURN 'N=' || v_n || ':' || v_clean;
END;
/
\`\`\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 9,
        title: '[SQL Dinamico — Lez. 23–24] EXECUTE IMMEDIATE ... INTO (Query Dinamica Scalare)',
        prompt:
          'Si scriva una funzione Oracle PL/SQL che riceve in ingresso il nome di una colonna numerica della tabella LISTINO (\'Prezzo\' oppure \'Disponibilita\') e il nome di un\'operazione di aggregazione (\'MIN\', \'MAX\', \'AVG\', \'SUM\', \'COUNT\'). Utilizzando SQL DINAMICO con EXECUTE IMMEDIATE ... INTO, restituire il valore aggregato richiesto (gestendo input NULL o non validi con RAISE_APPLICATION_ERROR). (L\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico.)',
        patterns: ['EXECUTE IMMEDIATE v_query INTO v_ris', 'Validazione whitelist su colonna e funzione', 'Nessun ";" finale dentro v_query'],
        hasAllowedFuncsBox: true,
        rubric: [
          { label: 'Controllo input NULL/vuoto e validazione di p_colonna e p_funzione', points: 3 },
          { label: 'Costruzione stringa v_query con spazi corretti e SENZA ";" finale', points: 3 },
          { label: 'Esecuzione tramite EXECUTE IMMEDIATE v_query INTO v_ris + gestione EXCEPTION', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION fn_aggregazione_listino (
    p_colonna  IN VARCHAR2,
    p_funzione IN VARCHAR2
)
RETURN NUMBER
IS
    v_col   VARCHAR2(50);
    v_op    VARCHAR2(20);
    v_query VARCHAR2(1000);
    v_ris   NUMBER := 0;
BEGIN
    IF p_colonna IS NULL OR LENGTH(TRIM(p_colonna)) = 0
       OR p_funzione IS NULL OR LENGTH(TRIM(p_funzione)) = 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Parametri di input obbligatori.');
    END IF;

    v_col := TRIM(p_colonna);
    v_op  := TRIM(p_funzione);

    IF v_col <> 'Prezzo' AND v_col <> 'Disponibilita' THEN
        RAISE_APPLICATION_ERROR(-20002, 'Colonna non ammessa per LISTINO.');
    END IF;

    IF v_op <> 'MIN' AND v_op <> 'MAX' AND v_op <> 'AVG'
       AND v_op <> 'SUM' AND v_op <> 'COUNT' THEN
        RAISE_APPLICATION_ERROR(-20003, 'Operazione di aggregazione non ammessa.');
    END IF;

    -- Nessun punto e virgola finale dentro v_query!
    v_query := 'SELECT NVL(' || v_op || '(' || v_col || '), 0) FROM LISTINO';

    EXECUTE IMMEDIATE v_query INTO v_ris;
    RETURN v_ris;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 11,
        title: '[SQL Dinamico — Archetipo A] TUTTE le Parole in Descrizione (SYS_REFCURSOR, #)',
        prompt:
          'Si scriva una funzione Oracle PL/SQL che riceve in input una stringa di parole chiave separate dal carattere \'#\' (es. \'wireless#usb#nero\'). Utilizzando SQL DINAMICO (SYS_REFCURSOR) e SOLO le 7 funzioni stringa ammesse, restituire una stringa nel formato \'CodProd,Nome;...\' con tutti i prodotti la cui Descrizione contiene TUTTE le parole passate in ingresso. (L\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico.)',
        patterns: ['Archetipo A: TUTTE le parole in Descrizione', 'WHERE 1 = 1 + AND Descrizione LIKE \'%parola%\'', 'SYS_REFCURSOR + 7 funzioni ammesse'],
        hasAllowedFuncsBox: true,
        rubric: [
          { label: 'Controllo input vuoto + loop sentinella con INSTR/SUBSTR su \'#\'', points: 3 },
          { label: 'Costruzione dinamica v_query con WHERE 1 = 1 e apici raddoppiati LIKE \'\'%\' || v_par || \'%\'\' (senza ;)', points: 4 },
          { label: 'Esecuzione via SYS_REFCURSOR (OPEN / FETCH / EXIT WHEN %NOTFOUND / CLOSE) + RTRIM', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION fn_prodotti_tutte_parole (
    p_parole IN VARCHAR2
)
RETURN VARCHAR2
IS
    v_str     VARCHAR2(4000);
    v_from    INTEGER := 1;
    v_pos     INTEGER;
    v_parola  VARCHAR2(200);
    v_n       INTEGER := 0;
    v_query   VARCHAR2(4000) := 'SELECT CodProd, Nome FROM PRODOTTO WHERE 1 = 1';
    v_cur     SYS_REFCURSOR;
    v_codprod PRODOTTO.CodProd%TYPE;
    v_nome    PRODOTTO.Nome%TYPE;
    v_out     VARCHAR2(32767) := '';
BEGIN
    IF p_parole IS NULL OR LENGTH(TRIM(p_parole)) = 0 THEN
        RETURN '';
    END IF;

    v_str := TRIM(p_parole) || '#';
    LOOP
        v_pos := INSTR(v_str, '#', v_from);
        EXIT WHEN v_pos = 0;

        v_parola := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF v_parola IS NOT NULL AND LENGTH(v_parola) > 0 THEN
            v_query := v_query || ' AND Descrizione LIKE ''%' || v_parola || '%''';
            v_n := v_n + 1;
        END IF;

        v_from := v_pos + 1;
    END LOOP;

    IF v_n = 0 THEN
        RETURN '';
    END IF;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_codprod, v_nome;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_codprod || ',' || v_nome || ';';
    END LOOP;
    CLOSE v_cur;

    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 12,
        title: '[SQL Dinamico — Archetipo B] TUTTI gli ID della Lista (SYS_REFCURSOR, ;)',
        prompt:
          'Si scriva una funzione Oracle PL/SQL che riceve in input una stringa contenente codici di prodotti distinti separati dal carattere \';\'. Utilizzando SQL DINAMICO (SYS_REFCURSOR) e SOLO le 7 funzioni stringa ammesse, restituire una stringa \'CodForn,RagioneSociale;...\' con i fornitori che hanno attualmente disponibili (Disponibilita > 0) in LISTINO TUTTI i prodotti indicati nella stringa di input. (L\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico.)',
        patterns: ['Archetipo B: TUTTI gli ID della lista', 'IN (...) + GROUP BY + HAVING COUNT(DISTINCT CodProd) = v_n', 'SYS_REFCURSOR + 7 funzioni ammesse'],
        hasAllowedFuncsBox: true,
        rubric: [
          { label: 'Parsing sentinella su \';\' con costruzione lista quotata e conteggio v_n', points: 4 },
          { label: 'Costruzione v_query con IN (...) AND Disponibilita > 0 GROUP BY HAVING COUNT(DISTINCT ...) = v_n', points: 4 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + RTRIM (senza ; finale in v_query)', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION fn_fornitori_tutti_prodotti (
    p_codici IN VARCHAR2
)
RETURN VARCHAR2
IS
    v_str     VARCHAR2(4000);
    v_from    INTEGER := 1;
    v_pos     INTEGER;
    v_tok     VARCHAR2(100);
    v_lista   VARCHAR2(4000) := '';
    v_n       INTEGER := 0;
    v_query   VARCHAR2(4000);
    v_cur     SYS_REFCURSOR;
    v_codforn FORNITORE.CodForn%TYPE;
    v_ragsoc  FORNITORE.RagioneSociale%TYPE;
    v_out     VARCHAR2(32767) := '';
BEGIN
    IF p_codici IS NULL OR LENGTH(TRIM(p_codici)) = 0 THEN
        RETURN '';
    END IF;

    v_str := TRIM(p_codici) || ';';
    LOOP
        v_pos := INSTR(v_str, ';', v_from);
        EXIT WHEN v_pos = 0;

        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF v_tok IS NOT NULL AND LENGTH(v_tok) > 0 THEN
            v_lista := v_lista || '''' || v_tok || ''',';
            v_n := v_n + 1;
        END IF;

        v_from := v_pos + 1;
    END LOOP;

    IF v_n = 0 THEN
        RETURN '';
    END IF;
    v_lista := RTRIM(v_lista, ',');

    v_query := 'SELECT F.CodForn, F.RagioneSociale '
            || 'FROM FORNITORE F '
            || 'JOIN LISTINO L ON F.CodForn = L.CodForn '
            || 'WHERE L.Disponibilita > 0 '
            || 'AND L.CodProd IN (' || v_lista || ') '
            || 'GROUP BY F.CodForn, F.RagioneSociale '
            || 'HAVING COUNT(DISTINCT L.CodProd) = ' || v_n;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_codforn, v_ragsoc;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_codforn || ',' || v_ragsoc || ';';
    END LOOP;
    CLOSE v_cur;

    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
      {
        id: 'ex8',
        number: '08',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 11,
        title: '[SQL Dinamico — Archetipo C] ALMENO UNO con Flag v_primo e Soglia %ROWCOUNT (SYS_REFCURSOR, @)',
        prompt:
          'Si scriva una procedura Oracle PL/SQL che riceve in input una stringa di codici categoria separati da \'@\' e un voto minimo p_voto_min. Utilizzando SQL DINAMICO (SYS_REFCURSOR) e SOLO le 7 funzioni stringa ammesse, restituisce nel parametro OUT (formato \'CodProd,Nome,MediaVoto;\') al più 50 prodotti appartenenti ad ALMENO UNA delle categorie indicate che abbiano media voti >= p_voto_min, ordinati per media voti decrescente. (L\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico.)',
        patterns: ['Archetipo C: ALMENO UNO con OR + flag v_primo BOOLEAN', 'Limite righe con %ROWCOUNT (MAI LIMIT/ROWNUM!)', 'SYS_REFCURSOR + 7 funzioni ammesse'],
        hasAllowedFuncsBox: true,
        rubric: [
          { label: 'Parsing su \'@\' con costruzione clausola OR protetta da flag v_primo BOOLEAN (mai RTRIM su \' OR \')', points: 4 },
          { label: 'Costruzione v_query con GROUP BY + HAVING AVG(R.Voto) >= p_voto_min ORDER BY DESC', points: 4 },
          { label: 'SYS_REFCURSOR con arresto a 50 righe tramite %ROWCOUNT + CLOSE + RTRIM', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE proc_prodotti_almeno_una_cat (
    p_categorie IN  VARCHAR2,
    p_voto_min  IN  NUMBER,
    p_out       OUT VARCHAR2
)
IS
    v_str      VARCHAR2(4000);
    v_from     INTEGER := 1;
    v_pos      INTEGER;
    v_cat      VARCHAR2(100);
    v_cond_or  VARCHAR2(4000) := '';
    v_primo    BOOLEAN := TRUE;
    v_query    VARCHAR2(4000);
    v_cur      SYS_REFCURSOR;
    v_codprod  PRODOTTO.CodProd%TYPE;
    v_nome     PRODOTTO.Nome%TYPE;
    v_media    NUMBER;
    v_res      VARCHAR2(32767) := '';
BEGIN
    IF p_categorie IS NULL OR LENGTH(TRIM(p_categorie)) = 0 THEN
        p_out := '';
        RETURN;
    END IF;

    v_str := TRIM(p_categorie) || '@';
    LOOP
        v_pos := INSTR(v_str, '@', v_from);
        EXIT WHEN v_pos = 0;

        v_cat := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF v_cat IS NOT NULL AND LENGTH(v_cat) > 0 THEN
            IF v_primo THEN
                v_cond_or := 'P.CodCat = ''' || v_cat || '''';
                v_primo := FALSE;
            ELSE
                v_cond_or := v_cond_or || ' OR P.CodCat = ''' || v_cat || '''';
            END IF;
        END IF;

        v_from := v_pos + 1;
    END LOOP;

    IF v_primo THEN
        p_out := '';
        RETURN;
    END IF;

    v_query := 'SELECT P.CodProd, P.Nome, AVG(R.Voto) AS MediaVoto '
            || 'FROM PRODOTTO P '
            || 'JOIN RECENSIONE R ON P.CodProd = R.CodProd '
            || 'WHERE (' || v_cond_or || ') '
            || 'GROUP BY P.CodProd, P.Nome '
            || 'HAVING AVG(R.Voto) >= ' || NVL(p_voto_min, 0) || ' '
            || 'ORDER BY MediaVoto DESC';

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_codprod, v_nome, v_media;
        EXIT WHEN v_cur%NOTFOUND OR v_cur%ROWCOUNT > 50;
        v_res := v_res || v_codprod || ',' || v_nome || ',' || v_media || ';';
    END LOOP;
    CLOSE v_cur;

    p_out := RTRIM(v_res, ';');
END;
/
\`\`\``,
      },
      {
        id: 'ex9',
        number: '09',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 12,
        title: '[SQL Dinamico 30L — Lez. 23–24] Tabella e Colonna Dinamiche + Controllo Data Dictionary',
        prompt:
          'Si scriva una procedura Oracle PL/SQL che riceve in ingresso il nome di una tabella (p_tab), il nome di una colonna testuale (p_col) e una sottostringa da cercare (p_val). La procedura deve:\n1. Verificare che nessuno dei parametri sia NULL o vuoto;\n2. Controllare nel Data Dictionary Oracle (ALL_ALL_TABLES e ALL_TAB_COLUMNS con UPPER e COUNT(*)) che la tabella e la colonna esistano realmente, sollevando RAISE_APPLICATION_ERROR in caso contrario;\n3. Costruire ed eseguire dinamicamente via SYS_REFCURSOR la query SELECT DISTINCT <p_col> FROM <p_tab> WHERE <p_col> LIKE \'%<p_val>%\', restituendo i valori separati da \';\' nel parametro OUT. (L\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico.)',
        patterns: ['Controllo Data Dictionary ALL_ALL_TABLES / ALL_TAB_COLUMNS (Lez. 23)', 'UPPER(...) + COUNT(*) anti-NO_DATA_FOUND', 'SYS_REFCURSOR su tabella/colonna dinamiche'],
        hasAllowedFuncsBox: false,
        rubric: [
          { label: 'Controllo preventivo parametri NULL o vuoti (LENGTH(TRIM(...)) = 0)', points: 2 },
          { label: 'Verifica esistenza in ALL_ALL_TABLES e ALL_TAB_COLUMNS con UPPER(...) e COUNT(*)', points: 4 },
          { label: 'Costruzione v_query dinamica senza ";" finale + SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE', points: 6 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE proc_cerca_in_tabella_dinamica (
    p_tab IN  VARCHAR2,
    p_col IN  VARCHAR2,
    p_val IN  VARCHAR2,
    p_out OUT VARCHAR2
)
IS
    v_tab     VARCHAR2(100);
    v_col     VARCHAR2(100);
    v_val     VARCHAR2(500);
    v_cnt_tab INTEGER := 0;
    v_cnt_col INTEGER := 0;
    v_query   VARCHAR2(4000);
    v_cur     SYS_REFCURSOR;
    v_item    VARCHAR2(1000);
    v_res     VARCHAR2(32767) := '';
BEGIN
    -- 1) Controllo parametri NULL o vuoti
    IF p_tab IS NULL OR LENGTH(TRIM(p_tab)) = 0
       OR p_col IS NULL OR LENGTH(TRIM(p_col)) = 0
       OR p_val IS NULL OR LENGTH(TRIM(p_val)) = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, 'Tabella, colonna e valore di ricerca non possono essere nulli o vuoti.');
    END IF;

    v_tab := TRIM(p_tab);
    v_col := TRIM(p_col);
    v_val := TRIM(p_val);

    -- 2) Controllo esistenza nel Data Dictionary Oracle (metadati sempre in MAIUSCOLO!)
    SELECT COUNT(*)
    INTO v_cnt_tab
    FROM ALL_ALL_TABLES
    WHERE TABLE_NAME = UPPER(v_tab);

    IF v_cnt_tab = 0 THEN
        RAISE_APPLICATION_ERROR(-20011, 'Tabella inesistente nel Data Dictionary: ' || v_tab);
    END IF;

    SELECT COUNT(*)
    INTO v_cnt_col
    FROM ALL_TAB_COLUMNS
    WHERE TABLE_NAME = UPPER(v_tab)
      AND COLUMN_NAME = UPPER(v_col);

    IF v_cnt_col = 0 THEN
        RAISE_APPLICATION_ERROR(-20012, 'Colonna inesistente nella tabella indicata: ' || v_col);
    END IF;

    -- 3) Costruzione ed esecuzione della query dinamica (senza ";" finale!)
    v_query := 'SELECT DISTINCT ' || v_col
            || ' FROM ' || v_tab
            || ' WHERE ' || v_col || ' LIKE ''%' || v_val || '%'''
            || ' ORDER BY ' || v_col || ' ASC';

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_item;
        EXIT WHEN v_cur%NOTFOUND;
        v_res := v_res || v_item || ';';
    END LOOP;
    CLOSE v_cur;

    p_out := RTRIM(v_res, ';');
END;
/
\`\`\``,
      },
    ],
  },
];
