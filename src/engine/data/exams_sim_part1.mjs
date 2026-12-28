// Simulazioni d'Esame Inedite — Parte 1 (5 prove complete, 32 esercizi totali)
// 100% calibrate sulle prove scritte 2022–2026 della Prof.ssa Mara Sangiovanni (DIETI, UNINA)
// e sul syllabus chiuso di Basi di Dati I (Lez. 1–24).

export const EXAMS_SIM_PART1 = [
  // =========================================================================
  // SIMULAZIONE 01 — Aeroporto, Voli e Gate (COMPLETO 2,5H — 6 esercizi)
  // =========================================================================
  {
    id: 'sim-01-aeroporto',
    folder: 'Simulazioni',
    category: 'SIMULATION',
    title: 'Simulazione 01 — Aeroporto, Voli e Gate',
    realDate: 'Simulazione Inedita 01',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Aeroporto, Voli, Gate e Imbarchi',
    hasAllowedFuncsBox: true,
    domainSummary:
      'COMPAGNIA(CodComp, Nome, Nazione, Rating), AEROMOBILE(Matricola, Modello, Capienza, CodComp), GATE(CodGate, Terminal, StatoOperativo, MaxCapienza), VOLO(CodVolo, Matricola, CodGate parziale, Destinazione, DataOraPartenza, StatoVolo), PASSEGGERO(CodFiscale, Nome, Cognome, Nazionalita), IMBARCO(CodVolo, CodFiscale, Posto, PesoBagaglio parziale, StatoCheckIn).',
    schema: [
      {
        name: 'COMPAGNIA',
        columns: [
          { name: 'CodComp', pk: true },
          { name: 'Nome' },
          { name: 'Nazione' },
          { name: 'Rating' },
        ],
      },
      {
        name: 'AEROMOBILE',
        columns: [
          { name: 'Matricola', pk: true },
          { name: 'Modello' },
          { name: 'Capienza' },
          { name: 'CodComp', fk: 'COMPAGNIA.CodComp' },
        ],
      },
      {
        name: 'GATE',
        columns: [
          { name: 'CodGate', pk: true },
          { name: 'Terminal' },
          { name: 'StatoOperativo' },
          { name: 'MaxCapienza' },
        ],
      },
      {
        name: 'VOLO',
        columns: [
          { name: 'CodVolo', pk: true },
          { name: 'Matricola', fk: 'AEROMOBILE.Matricola' },
          { name: 'CodGate', fk: 'GATE.CodGate', nullable: true },
          { name: 'Destinazione' },
          { name: 'DataOraPartenza' },
          { name: 'StatoVolo' },
        ],
      },
      {
        name: 'PASSEGGERO',
        columns: [
          { name: 'CodFiscale', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Nazionalita' },
        ],
      },
      {
        name: 'IMBARCO',
        columns: [
          { name: 'CodVolo', pk: true, fk: 'VOLO.CodVolo' },
          { name: 'CodFiscale', pk: true, fk: 'PASSEGGERO.CodFiscale' },
          { name: 'Posto' },
          { name: 'PesoBagaglio', nullable: true },
          { name: 'StatoCheckIn' },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE COMPAGNIA (CodComp TEXT PRIMARY KEY, Nome TEXT, Nazione TEXT, Rating REAL);
      CREATE TABLE AEROMOBILE (Matricola TEXT PRIMARY KEY, Modello TEXT, Capienza INT, CodComp TEXT);
      CREATE TABLE GATE (CodGate TEXT PRIMARY KEY, Terminal TEXT, StatoOperativo TEXT, MaxCapienza INT);
      CREATE TABLE VOLO (CodVolo TEXT PRIMARY KEY, Matricola TEXT, CodGate TEXT, Destinazione TEXT, DataOraPartenza TEXT, StatoVolo TEXT);
      CREATE TABLE PASSEGGERO (CodFiscale TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Nazionalita TEXT);
      CREATE TABLE IMBARCO (CodVolo TEXT, CodFiscale TEXT, Posto TEXT, PesoBagaglio REAL, StatoCheckIn TEXT, PRIMARY KEY(CodVolo, CodFiscale));
      INSERT INTO COMPAGNIA VALUES ('C1','ITA Airways','Italia',4.2);
      INSERT INTO COMPAGNIA VALUES ('C2','Lufthansa','Germania',4.7);
      INSERT INTO COMPAGNIA VALUES ('C3','AirOne','Italia',3.8);
      INSERT INTO AEROMOBILE VALUES ('A1','Airbus A320',180,'C1');
      INSERT INTO AEROMOBILE VALUES ('A2','Boeing 737',200,'C2');
      INSERT INTO AEROMOBILE VALUES ('A3','Embraer E190',110,'C3');
      INSERT INTO GATE VALUES ('G1','T1','ATTIVO',240);
      INSERT INTO GATE VALUES ('G2','T1','ATTIVO',200);
      INSERT INTO GATE VALUES ('G3','T2','MANUTENZIONE',180);
      INSERT INTO VOLO VALUES ('V1','A1','G1','Parigi','2026-05-10 08:30','PARTITO');
      INSERT INTO VOLO VALUES ('V2','A2','G1','Francoforte','2026-05-10 09:15','PARTITO');
      INSERT INTO VOLO VALUES ('V3','A3','G2','Milano','2026-05-10 10:00','PARTITO');
      INSERT INTO VOLO VALUES ('V4','A1',NULL,'Londra','2026-05-10 11:00','CANCELLATO');
      INSERT INTO VOLO VALUES ('V5','A2','G2','Monaco','2026-05-10 12:30','PARTITO');
      INSERT INTO PASSEGGERO VALUES ('P1','Luca','Rossi','Italiana');
      INSERT INTO PASSEGGERO VALUES ('P2','Elena','Bianchi','Italiana');
      INSERT INTO PASSEGGERO VALUES ('P3','Marco','Verdi','Tedesca');
      INSERT INTO PASSEGGERO VALUES ('P4','Sofia','Neri','Francese');
      INSERT INTO IMBARCO VALUES ('V1','P1','12A',18.5,'CONFERMATO');
      INSERT INTO IMBARCO VALUES ('V1','P2','12B',NULL,'CONFERMATO');
      INSERT INTO IMBARCO VALUES ('V4','P3','04C',14.0,'CONFERMATO');
      INSERT INTO IMBARCO VALUES ('V2','P1','08A',20.0,'CONFERMATO');
      INSERT INTO IMBARCO VALUES ('V5','P1','09B',NULL,'CONFERMATO');
      INSERT INTO IMBARCO VALUES ('V5','P3','10A',12.0,'ANNULLATO');
      INSERT INTO IMBARCO VALUES ('V3','P2','05D',15.0,'CONFERMATO');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 6,
        title: 'AR: Passeggeri imbarcati su TUTTI i voli partiti Lufthansa (× e doppia \\)',
        prompt:
          'Scrivere un\'interrogazione in Algebra Relazionale che restituisca CodFiscale, Nome e Cognome dei passeggeri che hanno effettuato un imbarco con StatoCheckIn = \'CONFERMATO\' su TUTTI i voli in stato \'PARTITO\' operati da aeromobili della compagnia con Nome \'Lufthansa\'. Commentare ogni passaggio (non usare operatori fuori programma).',
        patterns: ['Quantificazione universale "TUTTI" con × e doppia differenza \\', 'Ridenominazione omonimia Nome'],
        rubric: [
          { label: 'Individuazione VoliLuf (StatoVolo=\'PARTITO\' e COMPAGNIA.Nome=\'Lufthansa\') con rinomina NomeComp', points: 2 },
          { label: 'Costruzione Prodotto Cartesiano Ideale e doppia differenza \\ (senza divisione)', points: 3 },
          { label: 'Join finale con PASSEGGERO e proiezione su CodFiscale, Nome, Cognome + commenti', points: 1 },
        ],
        solution: `\`\`\`text
-- 1) Seleziono la compagnia Lufthansa rinominando Nome per evitare conflitti con PASSEGGERO.Nome
CompLuf ← ρ_{NomeComp ← Nome}(σ_{Nome = 'Lufthansa'}(COMPAGNIA))

-- 2) Individuo tutti i voli PARTITO operati da aeromobili Lufthansa
AeroLuf ← π_{Matricola}(AEROMOBILE ⋈_{AEROMOBILE.CodComp = CompLuf.CodComp} CompLuf)
VoliLuf ← π_{CodVolo}(σ_{StatoVolo = 'PARTITO'}(VOLO) ⋈_{VOLO.Matricola = AeroLuf.Matricola} AeroLuf)

-- 3) Estraggo le coppie reali (CodFiscale, CodVolo) con check-in CONFERMATO
ImbConf ← π_{CodFiscale, CodVolo}(σ_{StatoCheckIn = 'CONFERMATO'}(IMBARCO))
TuttiPass ← π_{CodFiscale}(PASSEGGERO)

-- 4) Simulo la quantificazione universale con prodotto cartesiano e doppia differenza
Ideale ← TuttiPass × VoliLuf
Mancanti ← Ideale \\ ImbConf
PassNonTutti ← π_{CodFiscale}(Mancanti)
PassTutti ← TuttiPass \\ PassNonTutti

-- 5) Recupero Nome e Cognome dei passeggeri risultanti
Ris ← π_{CodFiscale, Nome, Cognome}(PASSEGGERO ⋈_{PASSEGGERO.CodFiscale = PassTutti.CodFiscale} PassTutti)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 6,
        title: 'SQL: Compagnie con il massimo numero di imbarchi confermati (con pari merito)',
        prompt:
          'Scrivere un\'interrogazione SQL che restituisca CodComp, Nome della compagnia e il numero totale di imbarchi con StatoCheckIn = \'CONFERMATO\' effettuati su voli non cancellati (StatoVolo <> \'CANCELLATO\'), limitatamente alla compagnia (o alle compagnie a pari merito) che ha registrato il numero massimo di tali imbarchi.',
        patterns: ['Massimo con pari merito', 'CREATE VIEW + subquery scalare MAX'],
        referenceSql: `CREATE VIEW ImbarchiCompagnia AS
SELECT C.CodComp, C.Nome, COUNT(*) AS NumImbarchi
FROM COMPAGNIA AS C
JOIN AEROMOBILE AS A ON C.CodComp = A.CodComp
JOIN VOLO AS V ON A.Matricola = V.Matricola
JOIN IMBARCO AS I ON V.CodVolo = I.CodVolo
WHERE V.StatoVolo <> 'CANCELLATO'
  AND I.StatoCheckIn = 'CONFERMATO'
GROUP BY C.CodComp, C.Nome;

SELECT IC.CodComp, IC.Nome, IC.NumImbarchi
FROM ImbarchiCompagnia AS IC
WHERE IC.NumImbarchi = (
    SELECT MAX(IC2.NumImbarchi)
    FROM ImbarchiCompagnia AS IC2
);`,
        rubric: [
          { label: 'CREATE VIEW ImbarchiCompagnia con join COMPAGNIA→AEROMOBILE→VOLO→IMBARCO e filtri StatoVolo/StatoCheckIn', points: 3 },
          { label: 'GROUP BY coerente su (CodComp, Nome) e COUNT(*)', points: 1.5 },
          { label: 'Selezione del massimo con subquery scalare MAX (gestione pari merito senza LIMIT)', points: 1.5 },
        ],
        solution: `\`\`\`sql
CREATE VIEW ImbarchiCompagnia AS
SELECT C.CodComp, C.Nome, COUNT(*) AS NumImbarchi
FROM COMPAGNIA AS C
JOIN AEROMOBILE AS A ON C.CodComp = A.CodComp
JOIN VOLO AS V ON A.Matricola = V.Matricola
JOIN IMBARCO AS I ON V.CodVolo = I.CodVolo
WHERE V.StatoVolo <> 'CANCELLATO'
  AND I.StatoCheckIn = 'CONFERMATO'
GROUP BY C.CodComp, C.Nome;

SELECT IC.CodComp, IC.Nome, IC.NumImbarchi
FROM ImbarchiCompagnia AS IC
WHERE IC.NumImbarchi = (
    SELECT MAX(IC2.NumImbarchi)
    FROM ImbarchiCompagnia AS IC2
);
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 5,
        title: 'Vincoli: Capienza>0, Imbarco/Partito⇒Gate, Posto unico per volo, Gate>=Aeromobile',
        prompt:
          'Si codifichino nel modo più adeguato i seguenti vincoli, specificando obbligatoriamente la tipologia di ciascuno:\n1. La capienza di ogni aeromobile deve essere strettamente positiva.\n2. Se un volo si trova in stato \'IMBARCO\' oppure \'PARTITO\', deve avere un gate assegnato (CodGate valorizzato).\n3. Sullo stesso volo non possono essere assegnati due passeggeri allo stesso posto.\n4. Un volo non può essere assegnato a un gate la cui MaxCapienza sia inferiore alla Capienza dell\'aeromobile che effettua il volo.',
        patterns: ['Dominio CHECK', 'Ennupla implicazione (NOT P) OR Q', 'Intrarelazionale UNIQUE', 'Interrelazionale ASSERTION'],
        rubric: [
          { label: '1. DOMINIO: CHECK (Capienza > 0) su AEROMOBILE', points: 1 },
          { label: '2. ENNUPLA: CHECK ((StatoVolo NOT IN (\'IMBARCO\', \'PARTITO\')) OR (CodGate IS NOT NULL))', points: 1.5 },
          { label: '3. INTRARELAZIONALE: UNIQUE (CodVolo, Posto) su IMBARCO', points: 1 },
          { label: '4. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (G.MaxCapienza < A.Capienza)', points: 1.5 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO**
\`\`\`sql
-- 1) Tipologia: Vincolo di DOMINIO
ALTER TABLE AEROMOBILE
ADD CONSTRAINT chk_capienza_pos CHECK (Capienza > 0);
\`\`\`

2. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
-- 2) Tipologia: Vincolo di ENNUPLA
ALTER TABLE VOLO
ADD CONSTRAINT chk_gate_imbarco CHECK (
    (NOT (StatoVolo IN ('IMBARCO', 'PARTITO'))) OR (CodGate IS NOT NULL)
);
\`\`\`

3. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
-- 3) Tipologia: Vincolo INTRARELAZIONALE
ALTER TABLE IMBARCO
ADD CONSTRAINT uq_posto_volo UNIQUE (CodVolo, Posto);
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- 4) Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_gate_capienza
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM VOLO AS V
        JOIN AEROMOBILE AS A ON V.Matricola = A.Matricola
        JOIN GATE AS G ON V.CodGate = G.CodGate
        WHERE G.MaxCapienza < A.Capienza
    )
);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: Volo (Linea/Charter), Aeroporto, Equipaggio ricorsivo, Servizi',
        prompt:
          'Dato il diagramma concettuale UML riportato:\n- Effettuare la ristrutturazione (disegno e motivazione dettagliata delle scelte e dei vincoli residui) [4 punti];\n- Tradurre il diagramma ristrutturato nel modello logico relazionale indicando chiaramente chiavi primarie e chiavi esterne [2 punti].',
        patterns: ['Gerarchia totale/disgiunta (Strat. 3)', 'Doppia associazione 1:N verso Aeroporto', 'Ricorsiva 0..1 — 0..* + M:N'],
        umlSpec: {
          summary:
            'Volo(+DataOraPartenza, +Destinazione) ← {totale, disgiunta} Volo_Linea(+FrequenzaSettimanale, +CodiceIATA) e Volo_Charter(+AgenziaCommittente, +TariffaForfettaria); Aeroporto(+CodiceICAO, +Citta, +Nazione) collegato a Volo con due associazioni 1 — 0..* (parte_da e arriva_a); Membro_Equipaggio(+CF, +Nome, +Cognome, +Ruolo) collegato 1..* — 0..* a Volo (assegna_a) e ricorsiva 0..1 (supervisore) — 0..* (subordinati); Servizio_Bordo(+NomeServizio, +Descrizione) collegato 0..* — 0..* a Volo_Charter (include).',
          originalMermaid: `classDiagram
  class Volo {
    +DataOraPartenza
    +Destinazione
  }
  class Volo_Linea {
    +FrequenzaSettimanale
    +CodiceIATA
  }
  class Volo_Charter {
    +AgenziaCommittente
    +TariffaForfettaria
  }
  class Aeroporto {
    +CodiceICAO
    +Citta
    +Nazione
  }
  class Membro_Equipaggio {
    +CF
    +Nome
    +Cognome
    +Ruolo
  }
  class Servizio_Bordo {
    +NomeServizio
    +Descrizione
  }
  Volo <|-- Volo_Linea
  Volo <|-- Volo_Charter
  Aeroporto "1" -- "0..*" Volo : parte_da
  Aeroporto "1" -- "0..*" Volo : arriva_a
  Membro_Equipaggio "1..*" -- "0..*" Volo : assegna_a
  Membro_Equipaggio "0..1" -- "0..*" Membro_Equipaggio : coordina
  Volo_Charter "0..*" -- "0..*" Servizio_Bordo : include`,
          referenceMermaid: `classDiagram
  class Volo {
    +CodVolo PK
    +DataOraPartenza
    +Destinazione
  }
  class Volo_Linea {
    +CodVolo PK_FK
    +FrequenzaSettimanale
    +CodiceIATA
  }
  class Volo_Charter {
    +CodVolo PK_FK
    +AgenziaCommittente
    +TariffaForfettaria
  }
  class Aeroporto {
    +CodiceICAO PK
    +Citta
    +Nazione
  }
  class Membro_Equipaggio {
    +CF PK
    +Nome
    +Cognome
    +Ruolo
  }
  class Servizio_Bordo {
    +CodServizio PK
    +NomeServizio
    +Descrizione
  }
  Volo "1" -- "0..1" Volo_Linea : is_linea
  Volo "1" -- "0..1" Volo_Charter : is_charter
  Aeroporto "1" -- "0..*" Volo : parte_da
  Aeroporto "1" -- "0..*" Volo : arriva_a
  Membro_Equipaggio "1..*" -- "0..*" Volo : assegna_a
  Membro_Equipaggio "0..1" -- "0..*" Membro_Equipaggio : coordina
  Volo_Charter "0..*" -- "0..*" Servizio_Bordo : include`,
          mnCount: 2,
          minTablesHint: 8,
          hierarchies: [
            {
              id: 'h_volo',
              parent: 'Volo',
              children: ['Volo_Linea', 'Volo_Charter'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (associazioni 1 — 0..1) mantiene uniche le associazioni parte_da, arriva_a e assegna_a su Volo, evita valori NULL e lascia include solo su Volo_Charter.',
            },
          ],
        },
        rubric: [
          { label: 'Eliminazione gerarchia Volo←(Volo_Linea, Volo_Charter) con Strategia 3 e vincoli di totalità/disgiunzione', points: 2.5 },
          { label: 'Aggiunta chiavi surrogate (CodVolo, CodServizio) e gestione doppia 1:N verso Aeroporto + ricorsiva', points: 1.5 },
          { label: 'Schema logico coerente con 2 tabelle ponte M:N (ASSEGNA_A, INCLUDE) e tutte le FK esplicitate', points: 2 },
        ],
        solution: `### 1. Motivazione della Ristrutturazione
- **Gerarchia \`Volo ← {totale, disgiunta} (Volo_Linea, Volo_Charter)\`**: si adotta la **Strategia 3 (sostituzione con associazioni \`1\` — \`0..1\`)**. In questo modo si preservano uniche le tre associazioni collegate al padre (\`parte_da\`, \`arriva_a\`, \`assegna_a\`), si evita di sdoppiare la tabella ponte M:N con \`Membro_Equipaggio\` e si mantiene l'associazione \`include\` mirata solo su \`Volo_Charter\` senza introdurre colonne opzionali nulle.
- **Vincoli residui obbligatori (Strategia 3)**: ogni istanza di \`Volo\` deve partecipare esattamente a **una** delle due associazioni \`is_linea\` o \`is_charter\` (totalità: almeno una; disgiunzione: al più una).
- **Analisi associazioni multiple**: le due associazioni \`parte_da\` e \`arriva_a\` tra \`Aeroporto\` e \`Volo\` hanno semantica distinta e non sono ridondanti; entrambe vanno tradotte in due distinte chiavi esterne dentro \`VOLO\` (con vincolo di ennupla \`CodAeroportoPart <> CodAeroportoArr\`).
- **Identificatori primari (Passo 4)**: si introducono le chiavi surrogate \`CodVolo\` per \`Volo\` e \`CodServizio\` per \`Servizio_Bordo\`; \`Aeroporto\` usa \`CodiceICAO\` e \`Membro_Equipaggio\` usa \`CF\`.

### 2. Schema Logico Relazionale
- \`AEROPORTO(__CodiceICAO__, Citta, Nazione)\`
- \`VOLO(__CodVolo__, DataOraPartenza, Destinazione, CodAeroportoPart, CodAeroportoArr)\`
- \`VOLO_LINEA(__CodVolo__, FrequenzaSettimanale, CodiceIATA)\`
- \`VOLO_CHARTER(__CodVolo__, AgenziaCommittente, TariffaForfettaria)\`
- \`MEMBRO_EQUIPAGGIO(__CF__, Nome, Cognome, Ruolo, CF_Supervisore*)\`
- \`SERVIZIO_BORDO(__CodServizio__, NomeServizio, Descrizione)\`
- \`ASSEGNA_A(__CodVolo, CF__)\`
- \`INCLUDE(__CodVolo, CodServizio__)\`

**Chiavi Esterne (FK)**:
- FK: \`VOLO.CodAeroportoPart → AEROPORTO.CodiceICAO\`
- FK: \`VOLO.CodAeroportoArr → AEROPORTO.CodiceICAO\`
- FK: \`VOLO_LINEA.CodVolo → VOLO.CodVolo\`
- FK: \`VOLO_CHARTER.CodVolo → VOLO.CodVolo\`
- FK: \`MEMBRO_EQUIPAGGIO.CF_Supervisore → MEMBRO_EQUIPAGGIO.CF\`
- FK: \`ASSEGNA_A.CodVolo → VOLO.CodVolo\`, \`ASSEGNA_A.CF → MEMBRO_EQUIPAGGIO.CF\`
- FK: \`INCLUDE.CodVolo → VOLO_CHARTER.CodVolo\`, \`INCLUDE.CodServizio → SERVIZIO_BORDO.CodServizio\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 6,
        title: 'Trigger BEFORE INSERT/UPDATE: stato gate ATTIVO, capienza sufficiente e stato default',
        hasAllowedFuncsBox: true,
        prompt:
          'Si implementi un trigger Oracle PL/SQL sulla tabella VOLO che, all\'inserimento di un nuovo volo o all\'aggiornamento di CodGate:\n1. Se StatoVolo è NULL, imposti automaticamente StatoVolo a \'PROGRAMMATO\'.\n2. Se CodGate è valorizzato, verifichi che il gate abbia StatoOperativo = \'ATTIVO\' e che la sua MaxCapienza sia maggiore o uguale alla Capienza dell\'aeromobile assegnato al volo; in caso contrario blocchi l\'operazione con opportuno messaggio di errore.',
        patterns: ['Trigger BEFORE INSERT OR UPDATE OF CodGate', 'Modifica :NEW + validazione cross-tabella', 'RAISE_APPLICATION_ERROR'],
        rubric: [
          { label: 'BEFORE INSERT OR UPDATE OF CodGate ON VOLO FOR EACH ROW', points: 1.5 },
          { label: 'Impostazione :NEW.StatoVolo := \'PROGRAMMATO\' quando :NEW.StatoVolo IS NULL', points: 1.5 },
          { label: 'Lookup su GATE e AEROMOBILE + verifica StatoOperativo e MaxCapienza >= Capienza + RAISE_APPLICATION_ERROR', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_verifica_gate_volo
BEFORE INSERT OR UPDATE OF CodGate ON VOLO
FOR EACH ROW
DECLARE
    v_stato_gate GATE.StatoOperativo%TYPE;
    v_max_gate   GATE.MaxCapienza%TYPE;
    v_cap_aero   AEROMOBILE.Capienza%TYPE;
BEGIN
    IF :NEW.StatoVolo IS NULL THEN
        :NEW.StatoVolo := 'PROGRAMMATO';
    END IF;

    IF :NEW.CodGate IS NOT NULL THEN
        SELECT StatoOperativo, MaxCapienza
        INTO v_stato_gate, v_max_gate
        FROM GATE
        WHERE CodGate = :NEW.CodGate;

        SELECT Capienza
        INTO v_cap_aero
        FROM AEROMOBILE
        WHERE Matricola = :NEW.Matricola;

        IF v_stato_gate <> 'ATTIVO' THEN
            RAISE_APPLICATION_ERROR(-20001, 'Il gate selezionato non e attualmente ATTIVO.');
        END IF;

        IF v_max_gate < v_cap_aero THEN
            RAISE_APPLICATION_ERROR(-20002, 'Capienza del gate insufficiente per aeromobile assegnato.');
        END IF;
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 6,
        title: 'Funzione SQL Dinamico: cerca voli per destinazioni (#) e stato opzionale',
        hasAllowedFuncsBox: true,
        prompt:
          'Utilizzando esclusivamente SQL DINAMICO (l\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico) e le sole funzioni stringa ammesse nel riquadro, si scriva una funzione Oracle PL/SQL che riceve in input una stringa di destinazioni separate dal carattere \'#\' (es. \'Parigi#Monaco\') e uno stato volo p_stato (opzionale, può essere NULL). La funzione deve recuperare CodVolo, Destinazione e Nome della compagnia per i voli diretti verso una qualsiasi delle destinazioni indicate (e nello stato p_stato se specificato), restituendo una stringa con campi separati da \',\' e righe separate da \';\'.',
        patterns: ['SQL Dinamico con parsing \'#\' (INSTR/SUBSTR/LENGTH/TRIM)', 'SYS_REFCURSOR + OPEN FOR', 'Filtro opzionale IS NOT NULL'],
        rubric: [
          { label: 'Parsing corretto su \'#\' usando solo INSTR, SUBSTR, LENGTH, TRIM (senza bug lunghezza)', points: 2 },
          { label: 'Costruzione stringa v_query con join VOLO/AEROMOBILE/COMPAGNIA, filtro OR/IN e stato opzionale (senza ; finale)', points: 2 },
          { label: 'OPEN v_cur FOR v_query, FETCH, EXIT WHEN %NOTFOUND, CLOSE + RTRIM finale', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION cerca_voli_destinazioni (
    p_dest_list IN VARCHAR2,
    p_stato     IN VARCHAR2
) RETURN VARCHAR2
IS
    v_str    VARCHAR2(4000);
    v_from   INTEGER := 1;
    v_pos    INTEGER;
    v_tok    VARCHAR2(200);
    v_cond   VARCHAR2(4000) := '';
    v_query  VARCHAR2(4000);
    v_cur    SYS_REFCURSOR;
    v_codv   VOLO.CodVolo%TYPE;
    v_dest   VOLO.Destinazione%TYPE;
    v_comp   COMPAGNIA.Nome%TYPE;
    v_out    VARCHAR2(32767) := '';
BEGIN
    IF p_dest_list IS NULL OR LENGTH(TRIM(p_dest_list)) = 0 THEN
        RETURN '';
    END IF;

    v_str := TRIM(p_dest_list) || '#';
    LOOP
        v_pos := INSTR(v_str, '#', v_from);
        EXIT WHEN v_pos = 0;
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_tok) > 0 THEN
            IF LENGTH(v_cond) > 0 THEN
                v_cond := v_cond || ' OR ';
            END IF;
            v_cond := v_cond || 'V.Destinazione = ''' || v_tok || '''';
        END IF;
        v_from := v_pos + 1;
    END LOOP;

    IF LENGTH(v_cond) = 0 THEN
        RETURN '';
    END IF;

    v_query := 'SELECT V.CodVolo, V.Destinazione, C.Nome '
            || 'FROM VOLO V '
            || 'JOIN AEROMOBILE A ON V.Matricola = A.Matricola '
            || 'JOIN COMPAGNIA C ON A.CodComp = C.CodComp '
            || 'WHERE (' || v_cond || ')';

    IF p_stato IS NOT NULL AND LENGTH(TRIM(p_stato)) > 0 THEN
        v_query := v_query || ' AND V.StatoVolo = ''' || TRIM(p_stato) || '''';
    END IF;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_codv, v_dest, v_comp;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_codv || ',' || v_dest || ',' || v_comp || ';';
    END LOOP;
    CLOSE v_cur;

    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // SIMULAZIONE 02 — Cinema Multisala e Proiezioni (SDOPPIATO 4H — 7 esercizi)
  // =========================================================================
  {
    id: 'sim-02-cinema-multisala',
    folder: 'Simulazioni',
    category: 'SIMULATION',
    title: 'Simulazione 02 — Cinema Multisala e Proiezioni',
    realDate: 'Simulazione Inedita 02',
    format: 'SDOPPIATO_4H',
    durationMinutes: 240,
    domainName: 'Cinema Multisala, Proiezioni, Biglietti e Recensioni',
    hasAllowedFuncsBox: true,
    domainSummary:
      'CINEMA(IdCinema, Nome, Citta, Indirizzo), SALA(IdCinema, NumSala, Capienza, Tecnologia), FILM(IdFilm, Titolo, Genere, DurataMin, AnnoUscita, VietatoMinori), PROIEZIONE(IdProiezione, IdCinema, NumSala, IdFilm, DataOraInizio, PrezzoBase, Stato), SPETTATORE(IdSpettatore, Nome, Cognome, DataNascita, Email), BIGLIETTO(CodBiglietto, IdProiezione, IdSpettatore, Fila, Posto, PrezzoPagato, DataAcquisto), RECENSIONE(IdFilm, IdSpettatore, Voto, Commento parziale, DataRecensione).',
    schema: [
      {
        name: 'CINEMA',
        columns: [
          { name: 'IdCinema', pk: true },
          { name: 'Nome' },
          { name: 'Citta' },
          { name: 'Indirizzo' },
        ],
      },
      {
        name: 'SALA',
        columns: [
          { name: 'IdCinema', pk: true, fk: 'CINEMA.IdCinema' },
          { name: 'NumSala', pk: true },
          { name: 'Capienza' },
          { name: 'Tecnologia' },
        ],
      },
      {
        name: 'FILM',
        columns: [
          { name: 'IdFilm', pk: true },
          { name: 'Titolo' },
          { name: 'Genere' },
          { name: 'DurataMin' },
          { name: 'AnnoUscita' },
          { name: 'VietatoMinori' },
        ],
      },
      {
        name: 'PROIEZIONE',
        columns: [
          { name: 'IdProiezione', pk: true },
          { name: 'IdCinema', fk: 'SALA.IdCinema' },
          { name: 'NumSala', fk: 'SALA.NumSala' },
          { name: 'IdFilm', fk: 'FILM.IdFilm' },
          { name: 'DataOraInizio' },
          { name: 'PrezzoBase' },
          { name: 'Stato' },
        ],
      },
      {
        name: 'SPETTATORE',
        columns: [
          { name: 'IdSpettatore', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'DataNascita' },
          { name: 'Email' },
        ],
      },
      {
        name: 'BIGLIETTO',
        columns: [
          { name: 'CodBiglietto', pk: true },
          { name: 'IdProiezione', fk: 'PROIEZIONE.IdProiezione' },
          { name: 'IdSpettatore', fk: 'SPETTATORE.IdSpettatore' },
          { name: 'Fila' },
          { name: 'Posto' },
          { name: 'PrezzoPagato' },
          { name: 'DataAcquisto' },
        ],
      },
      {
        name: 'RECENSIONE',
        columns: [
          { name: 'IdFilm', pk: true, fk: 'FILM.IdFilm' },
          { name: 'IdSpettatore', pk: true, fk: 'SPETTATORE.IdSpettatore' },
          { name: 'Voto' },
          { name: 'Commento', nullable: true },
          { name: 'DataRecensione' },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE CINEMA (IdCinema TEXT PRIMARY KEY, Nome TEXT, Citta TEXT, Indirizzo TEXT);
      CREATE TABLE SALA (IdCinema TEXT, NumSala INT, Capienza INT, Tecnologia TEXT, PRIMARY KEY(IdCinema, NumSala));
      CREATE TABLE FILM (IdFilm TEXT PRIMARY KEY, Titolo TEXT, Genere TEXT, DurataMin INT, AnnoUscita INT, VietatoMinori TEXT);
      CREATE TABLE PROIEZIONE (IdProiezione TEXT PRIMARY KEY, IdCinema TEXT, NumSala INT, IdFilm TEXT, DataOraInizio TEXT, PrezzoBase REAL, Stato TEXT);
      CREATE TABLE SPETTATORE (IdSpettatore TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, DataNascita TEXT, Email TEXT);
      CREATE TABLE BIGLIETTO (CodBiglietto TEXT PRIMARY KEY, IdProiezione TEXT, IdSpettatore TEXT, Fila TEXT, Posto INT, PrezzoPagato REAL, DataAcquisto TEXT);
      CREATE TABLE RECENSIONE (IdFilm TEXT, IdSpettatore TEXT, Voto INT, Commento TEXT, DataRecensione TEXT, PRIMARY KEY(IdFilm, IdSpettatore));
      INSERT INTO CINEMA VALUES ('CI1','Metropolitan','Napoli','Via Chiaia 149');
      INSERT INTO CINEMA VALUES ('CI2','Modernissimo','Napoli','Via Cisterna 10');
      INSERT INTO CINEMA VALUES ('CI3','Adriano','Roma','Piazza Cavour 22');
      INSERT INTO CINEMA VALUES ('CI4','Barberini','Roma','Piazza Barberini 24');
      INSERT INTO SALA VALUES ('CI1',1,140,'IMAX');
      INSERT INTO SALA VALUES ('CI2',1,70,'2D');
      INSERT INTO SALA VALUES ('CI3',1,160,'IMAX');
      INSERT INTO SALA VALUES ('CI4',1,60,'2D');
      INSERT INTO FILM VALUES ('F1','Interstellar','Sci-Fi',169,2014,'N');
      INSERT INTO FILM VALUES ('F2','Solaris','Sci-Fi',140,2020,'N');
      INSERT INTO FILM VALUES ('F3','Joker','Thriller',122,2019,'S');
      INSERT INTO PROIEZIONE VALUES ('PR1','CI1',1,'F1','2026-05-01 20:30',12.0,'CONCLUSA');
      INSERT INTO PROIEZIONE VALUES ('PR2','CI2',1,'F2','2026-05-01 18:00',8.0,'CONCLUSA');
      INSERT INTO PROIEZIONE VALUES ('PR3','CI3',1,'F3','2026-05-02 21:00',11.0,'CONCLUSA');
      INSERT INTO PROIEZIONE VALUES ('PR4','CI4',1,'F2','2026-05-02 19:00',6.0,'CONCLUSA');
      INSERT INTO PROIEZIONE VALUES ('PR5','CI2',1,'F1','2026-05-03 20:00',10.0,'ANNULLATA');
      INSERT INTO SPETTATORE VALUES ('SP1','Chiara','Esposito','1998-04-12','chiara@mail.it');
      INSERT INTO SPETTATORE VALUES ('SP2','Davide','Romano','1995-09-20','davide@mail.it');
      INSERT INTO BIGLIETTO VALUES ('BG1','PR1','SP1','A',1,24.0,'2026-04-28');
      INSERT INTO BIGLIETTO VALUES ('BG2','PR2','SP1','B',2,8.0,'2026-04-29');
      INSERT INTO BIGLIETTO VALUES ('BG3','PR3','SP2','A',4,22.0,'2026-04-30');
      INSERT INTO BIGLIETTO VALUES ('BG4','PR4','SP2','C',3,6.0,'2026-05-01');
      INSERT INTO BIGLIETTO VALUES ('BG5','PR5','SP1','D',1,30.0,'2026-05-01');
      INSERT INTO RECENSIONE VALUES ('F2','SP1',5,'Ottima fotografia','2026-05-02');
      INSERT INTO RECENSIONE VALUES ('F1','SP2',4,NULL,'2026-05-03');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: 'AR: Film Sci-Fi con recensione >= 4 mai in IMAX e loro numero di proiezioni',
        prompt:
          'Scrivere un\'interrogazione in Algebra Relazionale che restituisca Titolo, Genere e numero complessivo di proiezioni (includendo eventualmente 0 tramite outer join) dei film di genere \'Sci-Fi\' che hanno ricevuto almeno una recensione con Voto >= 4, ma che non sono mai stati proiettati in nessuna sala con Tecnologia = \'IMAX\'. Commentare tutti i passaggi.',
        patterns: ['Logica negata (\\)', 'Aggregazione ℱ_{COUNT} + Left Outer Join ⟕ + ρ'],
        rubric: [
          { label: 'Selezione film Sci-Fi con almeno una recensione Voto >= 4', points: 2 },
          { label: 'Individuazione film proiettati in sale IMAX (join su IdCinema, NumSala) e differenza \\', points: 3 },
          { label: 'Conteggio proiezioni con ⟕ + (IdFilm) ℱ_{COUNT(IdProiezione)} + ρ + proiezione finale', points: 3 },
        ],
        solution: `\`\`\`text
-- 1) Film di genere Sci-Fi
FilmSciFi ← σ_{Genere = 'Sci-Fi'}(FILM)

-- 2) Film con almeno una recensione con Voto >= 4
FilmVotoAlto ← π_{IdFilm}(σ_{Voto >= 4}(RECENSIONE))

-- 3) Film proiettati almeno una volta in una sala IMAX (join sulla chiave composta di SALA)
SaleImax ← π_{IdCinema, NumSala}(σ_{Tecnologia = 'IMAX'}(SALA))
FilmInImax ← π_{IdFilm}(PROIEZIONE ⋈_{PROIEZIONE.IdCinema = SaleImax.IdCinema AND PROIEZIONE.NumSala = SaleImax.NumSala} SaleImax)

-- 4) Film Sci-Fi con voto >= 4 e mai proiettati in sala IMAX
IdFiltrati ← (π_{IdFilm}(FilmSciFi) ∩ FilmVotoAlto) \\ FilmInImax

-- 5) Conto le proiezioni per ciascun film filtrato usando Left Outer Join per preservare lo 0
FilmSel ← FILM ⋈_{FILM.IdFilm = IdFiltrati.IdFilm} IdFiltrati
ConteggioProiez ← ρ_{ConteggioProiez(IdFilm, NumProiezioni)}(
    (IdFilm) ℱ_{COUNT(IdProiezione)}(FilmSel ⟕_{FilmSel.IdFilm = PROIEZIONE.IdFilm} PROIEZIONE)
)

-- 6) Proiezione finale
Ris ← π_{Titolo, Genere, NumProiezioni}(FilmSel ⋈_{FilmSel.IdFilm = ConteggioProiez.IdFilm} ConteggioProiez)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: 'SQL: Cinema con incasso superiore alla media dei cinema della stessa città',
        prompt:
          'Scrivere un\'interrogazione SQL che restituisca IdCinema, Nome, Citta e incasso totale dei biglietti (escludendo le proiezioni in stato \'ANNULLATA\') per i cinema il cui incasso complessivo è strettamente superiore alla media degli incassi complessivi dei cinema situati nella stessa città.',
        patterns: ['Sopra la media del proprio gruppo', 'CREATE VIEW + subquery scalare AVG correlata su Citta'],
        referenceSql: `CREATE VIEW IncassiCinema AS
SELECT C.IdCinema, C.Nome, C.Citta, SUM(B.PrezzoPagato) AS IncassoTotale
FROM CINEMA AS C
JOIN PROIEZIONE AS P ON C.IdCinema = P.IdCinema
JOIN BIGLIETTO AS B ON P.IdProiezione = B.IdProiezione
WHERE P.Stato <> 'ANNULLATA'
GROUP BY C.IdCinema, C.Nome, C.Citta;

SELECT IC1.IdCinema, IC1.Nome, IC1.Citta, IC1.IncassoTotale
FROM IncassiCinema AS IC1
WHERE IC1.IncassoTotale > (
    SELECT AVG(IC2.IncassoTotale)
    FROM IncassiCinema AS IC2
    WHERE IC2.Citta = IC1.Citta
);`,
        rubric: [
          { label: 'CREATE VIEW IncassiCinema con join CINEMA→PROIEZIONE→BIGLIETTO, filtro Stato <> \'ANNULLATA\' e SUM(PrezzoPagato)', points: 4 },
          { label: 'Subquery scalare correlata IC1.IncassoTotale > (SELECT AVG(IC2.IncassoTotale) ... WHERE IC2.Citta = IC1.Citta)', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE VIEW IncassiCinema AS
SELECT C.IdCinema, C.Nome, C.Citta, SUM(B.PrezzoPagato) AS IncassoTotale
FROM CINEMA AS C
JOIN PROIEZIONE AS P ON C.IdCinema = P.IdCinema
JOIN BIGLIETTO AS B ON P.IdProiezione = B.IdProiezione
WHERE P.Stato <> 'ANNULLATA'
GROUP BY C.IdCinema, C.Nome, C.Citta;

SELECT IC1.IdCinema, IC1.Nome, IC1.Citta, IC1.IncassoTotale
FROM IncassiCinema AS IC1
WHERE IC1.IncassoTotale > (
    SELECT AVG(IC2.IncassoTotale)
    FROM IncassiCinema AS IC2
    WHERE IC2.Citta = IC1.Citta
);
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: 'Vincoli: Voto 1..5, Posto unico, FK composta SALA, Aperta/Conclusa⇒Prezzo>0, Recensione⇒Biglietto',
        prompt:
          'Codificare nel modo più appropriato i seguenti vincoli specificandone la tipologia:\n1. Il voto di una recensione deve essere compreso tra 1 e 5.\n2. Per una stessa proiezione non possono essere venduti due biglietti per la stessa Fila e lo stesso Posto.\n3. Ogni proiezione deve fare riferimento a una sala esistente in quel cinema.\n4. Se una proiezione è in stato \'APERTA\' o \'CONCLUSA\', il suo PrezzoBase deve essere strettamente positivo.\n5. Uno spettatore può inserire una recensione per un film solo se ha acquistato almeno un biglietto per una proiezione \'CONCLUSA\' di quel film.',
        patterns: ['Dominio intervallo', 'Intrarelazionale UNIQUE composta', 'Interrelazionale FK composta', 'Ennupla implicazione', 'Interrelazionale ASSERTION'],
        rubric: [
          { label: '1. DOMINIO: CHECK (Voto >= 1 AND Voto <= 5)', points: 1 },
          { label: '2. INTRARELAZIONALE: UNIQUE (IdProiezione, Fila, Posto)', points: 1 },
          { label: '3. INTERRELAZIONALE: FK composta (IdCinema, NumSala) → SALA(IdCinema, NumSala)', points: 1.5 },
          { label: '4. ENNUPLA: CHECK ((NOT (Stato IN (\'APERTA\', \'CONCLUSA\'))) OR (PrezzoBase > 0))', points: 1.5 },
          { label: '5. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (recensione senza biglietto di proiezione CONCLUSA)', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO**
\`\`\`sql
-- 1) Tipologia: Vincolo di DOMINIO
ALTER TABLE RECENSIONE
ADD CONSTRAINT chk_voto_range CHECK (Voto >= 1 AND Voto <= 5);
\`\`\`

2. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
-- 2) Tipologia: Vincolo INTRARELAZIONALE
ALTER TABLE BIGLIETTO
ADD CONSTRAINT uq_posto_proiez UNIQUE (IdProiezione, Fila, Posto);
\`\`\`

3. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- 3) Tipologia: Vincolo INTERRELAZIONALE
ALTER TABLE PROIEZIONE
ADD CONSTRAINT fk_proiez_sala FOREIGN KEY (IdCinema, NumSala) REFERENCES SALA(IdCinema, NumSala);
\`\`\`

4. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
-- 4) Tipologia: Vincolo di ENNUPLA
ALTER TABLE PROIEZIONE
ADD CONSTRAINT chk_prezzo_stato CHECK (
    (NOT (Stato IN ('APERTA', 'CONCLUSA'))) OR (PrezzoBase > 0)
);
\`\`\`

5. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- 5) Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_recensione_con_biglietto
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM RECENSIONE AS R
        WHERE NOT EXISTS (
            SELECT 1
            FROM BIGLIETTO AS B
            JOIN PROIEZIONE AS P ON B.IdProiezione = P.IdProiezione
            WHERE B.IdSpettatore = R.IdSpettatore
              AND P.IdFilm = R.IdFilm
              AND P.Stato = 'CONCLUSA'
        )
    )
);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: 'Ristrutturazione UML: Persona (parziale/overlapping), Abbonamento (totale/disgiunta), Valutazione',
        prompt:
          'Si consideri il Class Diagram concettuale in figura:\n- Effettuare la ristrutturazione (disegno e motivazione dettagliata di tutte le strategie e dei vincoli residui) [5 punti];\n- Tradurre lo schema ristrutturato nel modello logico relazionale con PK e FK [3 punti].',
        patterns: ['Gerarchia parziale/overlapping (Strat. 3 obbligatoria no Strat. 1)', 'Seconda gerarchia totale/disgiunta (Strat. 2)', 'Association Class Valutazione'],
        umlSpec: {
          summary:
            'Persona(+CF, +Nome, +Cognome, +DataNascita) ← {parziale, overlapping} Spettatore(+Email, +PuntiFedelta) e Dipendente(+Ruolo, +Stipendio); Abbonamento(+DataEmissione, +DataScadenza) ← {totale, disgiunta} Abbonamento_Ingressi(+IngressiResidui) e Abbonamento_Mensile(+FasciaOraria); Spettatore 1 — 0..* Abbonamento (possiede); Sala(+CodiceSala, +Capienza) 0..* — 1..* Dipendente (assegnato_a); Film(+Titolo, +Anno) 0..* — 0..* Spettatore con Association Class Valutazione(+Voto, +DataValutazione).',
          originalMermaid: `classDiagram
  class Persona {
    +CF
    +Nome
    +Cognome
    +DataNascita
  }
  class Spettatore {
    +Email
    +PuntiFedelta
  }
  class Dipendente {
    +Ruolo
    +Stipendio
  }
  class Abbonamento {
    +DataEmissione
    +DataScadenza
  }
  class Abbonamento_Ingressi {
    +IngressiResidui
  }
  class Abbonamento_Mensile {
    +FasciaOraria
  }
  class Sala {
    +CodiceSala
    +Capienza
  }
  class Film {
    +Titolo
    +Anno
  }
  class Valutazione {
    +Voto
    +DataValutazione
  }
  Persona <|-- Spettatore
  Persona <|-- Dipendente
  Abbonamento <|-- Abbonamento_Ingressi
  Abbonamento <|-- Abbonamento_Mensile
  Spettatore "1" -- "0..*" Abbonamento : possiede
  Sala "0..*" -- "1..*" Dipendente : assegnato_a
  Film "0..*" -- "0..*" Spettatore : valuta
  Film .. Valutazione`,
          referenceMermaid: `classDiagram
  class Persona {
    +CF PK
    +Nome
    +Cognome
    +DataNascita
  }
  class Spettatore {
    +CF PK_FK
    +Email
    +PuntiFedelta
  }
  class Dipendente {
    +CF PK_FK
    +Ruolo
    +Stipendio
  }
  class Abbonamento {
    +CodAbbonamento PK
    +DataEmissione
    +DataScadenza
    +TipoAbbonamento
    +IngressiResidui_0_1
    +FasciaOraria_0_1
  }
  class Sala {
    +CodiceSala PK
    +Capienza
  }
  class Film {
    +CodFilm PK
    +Titolo
    +Anno
  }
  class Valutazione {
    +CodFilm PK_FK
    +CF_Spettatore PK_FK
    +Voto
    +DataValutazione
  }
  Persona "1" -- "0..1" Spettatore : is_spettatore
  Persona "1" -- "0..1" Dipendente : is_dipendente
  Spettatore "1" -- "0..*" Abbonamento : possiede
  Sala "0..*" -- "1..*" Dipendente : assegnato_a
  Film "1" -- "0..*" Valutazione : riceve
  Spettatore "1" -- "0..*" Valutazione : esprime`,
          mnCount: 2,
          minTablesHint: 8,
          hierarchies: [
            {
              id: 'h_persona',
              parent: 'Persona',
              children: ['Spettatore', 'Dipendente'],
              recommendedKind: 'parziale/overlapping',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 1 è VIETATA per gerarchie parziali/overlapping! Strategia 3 (1 — 0..1) permette a una Persona di essere sia Spettatore sia Dipendente (o nessuno dei due) senza NULL.',
            },
            {
              id: 'h_abb',
              parent: 'Abbonamento',
              children: ['Abbonamento_Ingressi', 'Abbonamento_Mensile'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Ogni figlio ha un solo attributo e nessuna associazione propria: Strategia 2 (accorpamento sul padre con enum TipoAbbonamento e vincoli NULL/NOT NULL) è ottimale.',
            },
          ],
        },
        rubric: [
          { label: 'Gerarchia Persona {parziale/overlapping}: esclusione Strat. 1 e adozione Strategia 3', points: 2.5 },
          { label: 'Gerarchia Abbonamento {totale/disgiunta}: Strategia 2 + enum TipoAbbonamento + vincoli NULL/NOT NULL', points: 2.5 },
          { label: 'Reificazione Association Class Valutazione + ponte ASSEGNATO_A + schema logico coerente con tutte le FK', points: 3 },
        ],
        solution: `### 1. Motivazione della Ristrutturazione
- **Gerarchia 1 — \`Persona ← {parziale, overlapping} (Spettatore, Dipendente)\`**: la Strategia 1 è **vietata** perché la gerarchia non è totale/disgiunta. Si adotta la **Strategia 3 (associazioni \`1\` — \`0..1\`)**: una persona può essere contemporaneamente spettatore e dipendente, oppure nessuno dei due ruoli (nessun vincolo aggiuntivo di totalità o disgiunzione è richiesto), mantenendo separate le associazioni proprie (\`possiede\`, \`valuta\`, \`assegnato_a\`).
- **Gerarchia 2 — \`Abbonamento ← {totale, disgiunta} (Abbonamento_Ingressi, Abbonamento_Mensile)\`**: i figli hanno un solo attributo ciascuno e nessuna associazione specifica; si adotta la **Strategia 2 (accorpamento verso l'alto)** introducendo \`TipoAbbonamento\` (\`<<enum>>: 'INGRESSI' | 'MENSILE'\`) e rendendo opzionali \`[0..1]\` \`IngressiResidui\` e \`FasciaOraria\`.
- **Vincoli residui obbligatori (Strategia 2 su Abbonamento)**:
  - Se \`TipoAbbonamento = 'INGRESSI'\` allora \`IngressiResidui IS NOT NULL\` e \`FasciaOraria IS NULL\`.
  - Se \`TipoAbbonamento = 'MENSILE'\` allora \`FasciaOraria IS NOT NULL\` e \`IngressiResidui IS NULL\`.
- **Reificazione e chiavi (Passo 4)**: l'Association Class \`Valutazione\` diventa una classe/tabella associativa con chiave composta \`(CodFilm, CF_Spettatore)\`; si introducono le chiavi surrogate \`CodAbbonamento\` e \`CodFilm\`.

### 2. Schema Logico Relazionale
- \`PERSONA(__CF__, Nome, Cognome, DataNascita)\`
- \`SPETTATORE(__CF__, Email, PuntiFedelta)\`
- \`DIPENDENTE(__CF__, Ruolo, Stipendio)\`
- \`ABBONAMENTO(__CodAbbonamento__, CF_Spettatore, DataEmissione, DataScadenza, TipoAbbonamento, IngressiResidui*, FasciaOraria*)\`
- \`SALA(__CodiceSala__, Capienza)\`
- \`FILM(__CodFilm__, Titolo, Anno)\`
- \`VALUTAZIONE(__CodFilm, CF_Spettatore__, Voto, DataValutazione)\`
- \`ASSEGNATO_A(__CodiceSala, CF_Dipendente__)\`

**Chiavi Esterne (FK)**:
- FK: \`SPETTATORE.CF → PERSONA.CF\`
- FK: \`DIPENDENTE.CF → PERSONA.CF\`
- FK: \`ABBONAMENTO.CF_Spettatore → SPETTATORE.CF\`
- FK: \`VALUTAZIONE.CodFilm → FILM.CodFilm\`, \`VALUTAZIONE.CF_Spettatore → SPETTATORE.CF\`
- FK: \`ASSEGNATO_A.CodiceSala → SALA.CodiceSala\`, \`ASSEGNATO_A.CF_Dipendente → DIPENDENTE.CF\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 7,
        title: 'Trigger 1: blocco vendita biglietto se proiezione non APERTA o sala sold-out',
        hasAllowedFuncsBox: true,
        prompt:
          'Si implementi un trigger Oracle PL/SQL che impedisca l\'inserimento di un nuovo biglietto in BIGLIETTO se la proiezione corrispondente non si trova in stato \'APERTA\' oppure se il numero di biglietti già venduti per quella proiezione è già uguale o superiore alla Capienza della sala in cui si svolge.',
        patterns: ['Trigger BEFORE INSERT validazione', 'Lookup PROIEZIONE + SALA', 'COUNT(*) capienza + RAISE_APPLICATION_ERROR'],
        rubric: [
          { label: 'BEFORE INSERT ON BIGLIETTO FOR EACH ROW', points: 1.5 },
          { label: 'SELECT Stato e Capienza tramite join PROIEZIONE–SALA', points: 2.5 },
          { label: 'Controllo Stato <> \'APERTA\' e v_venduti >= v_capienza con RAISE_APPLICATION_ERROR', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_blocco_biglietto_soldout
BEFORE INSERT ON BIGLIETTO
FOR EACH ROW
DECLARE
    v_stato    PROIEZIONE.Stato%TYPE;
    v_capienza SALA.Capienza%TYPE;
    v_venduti  INTEGER := 0;
BEGIN
    SELECT P.Stato, S.Capienza
    INTO v_stato, v_capienza
    FROM PROIEZIONE P
    JOIN SALA S ON P.IdCinema = S.IdCinema AND P.NumSala = S.NumSala
    WHERE P.IdProiezione = :NEW.IdProiezione;

    IF v_stato <> 'APERTA' THEN
        RAISE_APPLICATION_ERROR(-20001, 'Impossibile emettere biglietto: la proiezione non e APERTA.');
    END IF;

    SELECT COUNT(*)
    INTO v_venduti
    FROM BIGLIETTO
    WHERE IdProiezione = :NEW.IdProiezione;

    IF v_venduti >= v_capienza THEN
        RAISE_APPLICATION_ERROR(-20002, 'Sala al completo: capienza massima raggiunta.');
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 12,
        title: 'Trigger 2 complesso: conflitti sala con cursore, capienza film lunghi e tariffa IMAX',
        hasAllowedFuncsBox: true,
        prompt:
          'Si implementi un trigger Oracle PL/SQL attivato all\'inserimento di una nuova proiezione in PROIEZIONE che esegua in ordine:\n1. Verifichi che nella stessa sala (IdCinema, NumSala) non esistano altre proiezioni non annullate (Stato <> \'ANNULLATA\') con la stessa DataOraInizio; se ne esistono, stampi tramite DBMS_OUTPUT.PUT_LINE per ciascuna IdProiezione, IdFilm e DataOraInizio e blocchi l\'inserimento con errore.\n2. Verifichi che se il film ha DurataMin > 150, la sala assegnata disponga di Capienza >= 80; altrimenti blocchi con errore.\n3. Se tutti i controlli vanno a buon fine, imposti Stato := \'PROGRAMMATA\' qualora sia NULL e, se la sala ha Tecnologia = \'IMAX\' e PrezzoBase < 12, adegui automaticamente PrezzoBase a 12.',
        patterns: ['Trigger BEFORE INSERT multi-step', 'Cursore conflitti + DBMS_OUTPUT + RAISE_APPLICATION_ERROR', 'Modifica :NEW.Stato e :NEW.PrezzoBase'],
        rubric: [
          { label: 'BEFORE INSERT ON PROIEZIONE FOR EACH ROW (obbligatorio per modificare :NEW)', points: 2 },
          { label: 'Controllo 1: cursore esplicito conflitti + DBMS_OUTPUT.PUT_LINE + CLOSE + RAISE_APPLICATION_ERROR', points: 4 },
          { label: 'Controllo 2: lookup FILM.DurataMin e SALA.Capienza/Tecnologia + controllo DurataMin > 150', points: 3 },
          { label: 'Impostazioni finali :NEW.Stato := \'PROGRAMMATA\' e adeguamento :NEW.PrezzoBase := 12 su IMAX', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_inserimento_proiezione
BEFORE INSERT ON PROIEZIONE
FOR EACH ROW
DECLARE
    CURSOR c_conflitti IS
        SELECT IdProiezione, IdFilm, DataOraInizio
        FROM PROIEZIONE
        WHERE IdCinema = :NEW.IdCinema
          AND NumSala = :NEW.NumSala
          AND Stato <> 'ANNULLATA'
          AND DataOraInizio = :NEW.DataOraInizio;

    v_conf     c_conflitti%ROWTYPE;
    v_trovati  INTEGER := 0;
    v_durata   FILM.DurataMin%TYPE;
    v_capienza SALA.Capienza%TYPE;
    v_tecnol   SALA.Tecnologia%TYPE;
BEGIN
    OPEN c_conflitti;
    LOOP
        FETCH c_conflitti INTO v_conf;
        EXIT WHEN c_conflitti%NOTFOUND;
        v_trovati := 1;
        DBMS_OUTPUT.PUT_LINE(v_conf.IdProiezione || ', ' || v_conf.IdFilm || ', ' || v_conf.DataOraInizio);
    END LOOP;
    CLOSE c_conflitti;

    IF v_trovati = 1 THEN
        RAISE_APPLICATION_ERROR(-20003, 'Esiste gia una proiezione attiva nella stessa sala allo stesso orario.');
    END IF;

    SELECT DurataMin
    INTO v_durata
    FROM FILM
    WHERE IdFilm = :NEW.IdFilm;

    SELECT Capienza, Tecnologia
    INTO v_capienza, v_tecnol
    FROM SALA
    WHERE IdCinema = :NEW.IdCinema AND NumSala = :NEW.NumSala;

    IF v_durata > 150 AND v_capienza < 80 THEN
        RAISE_APPLICATION_ERROR(-20004, 'Film di durata superiore a 150 minuti richiede sala con almeno 80 posti.');
    END IF;

    IF :NEW.Stato IS NULL THEN
        :NEW.Stato := 'PROGRAMMATA';
    END IF;

    IF v_tecnol = 'IMAX' AND (:NEW.PrezzoBase IS NULL OR :NEW.PrezzoBase < 12) THEN
        :NEW.PrezzoBase := 12;
    END IF;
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
        title: 'Procedura SQL Dinamico: filtro film per generi (#, OR) e parole nel titolo (,, AND)',
        hasAllowedFuncsBox: true,
        prompt:
          'Utilizzando esclusivamente SQL DINAMICO (l\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico) e le sole 7 funzioni stringa ammesse, si scriva una procedura Oracle PL/SQL che riceve in input:\n- p_generi: elenco di generi separati da \'#\' (il film deve appartenere ad ALMENO UNO dei generi; se NULL/vuoto non filtra);\n- p_parole: elenco di parole separate da \',\' (il Titolo del film deve contenere TUTTE le parole; se NULL/vuoto non filtra);\ne restituisce nel parametro di output p_risultato i film trovati (IdFilm, Titolo, Genere, AnnoUscita) separando i campi con \',\' e i film con \';\'. Se nessun film soddisfa i criteri, restituire \'Nessun film trovato\'.',
        patterns: ['Doppio parsing dinamico (# in OR, , in AND)', 'Solo 7 funzioni stringa ammesse', 'SYS_REFCURSOR + gestione risultato vuoto'],
        rubric: [
          { label: 'Intestazione PROCEDURE con p_risultato OUT VARCHAR2 e gestione parametri NULL/vuoti', points: 2 },
          { label: 'Parsing corretto p_generi su \'#\' (clausola OR tra parentesi) usando solo INSTR/SUBSTR/LENGTH/TRIM', points: 3.5 },
          { label: 'Parsing corretto p_parole su \',\' (clausole AND Titolo LIKE \'%tok%\') senza ; finale in v_query', points: 3.5 },
          { label: 'OPEN v_cur FOR v_query, FETCH, EXIT WHEN %NOTFOUND, CLOSE + RTRIM e messaggio vuoto', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE cerca_film_dinamico (
    p_generi    IN VARCHAR2,
    p_parole    IN VARCHAR2,
    p_risultato OUT VARCHAR2
) IS
    v_str     VARCHAR2(4000);
    v_from    INTEGER;
    v_pos     INTEGER;
    v_tok     VARCHAR2(200);
    v_gen_c   VARCHAR2(4000) := '';
    v_query   VARCHAR2(4000);
    v_cur     SYS_REFCURSOR;
    v_id      FILM.IdFilm%TYPE;
    v_titolo  FILM.Titolo%TYPE;
    v_genere  FILM.Genere%TYPE;
    v_anno    FILM.AnnoUscita%TYPE;
    v_out     VARCHAR2(32767) := '';
BEGIN
    v_query := 'SELECT IdFilm, Titolo, Genere, AnnoUscita FROM FILM WHERE 1 = 1';

    IF p_generi IS NOT NULL AND LENGTH(TRIM(p_generi)) > 0 THEN
        v_str  := TRIM(p_generi) || '#';
        v_from := 1;
        LOOP
            v_pos := INSTR(v_str, '#', v_from);
            EXIT WHEN v_pos = 0;
            v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
            IF LENGTH(v_tok) > 0 THEN
                IF LENGTH(v_gen_c) > 0 THEN
                    v_gen_c := v_gen_c || ' OR ';
                END IF;
                v_gen_c := v_gen_c || 'Genere = ''' || v_tok || '''';
            END IF;
            v_from := v_pos + 1;
        END LOOP;
        IF LENGTH(v_gen_c) > 0 THEN
            v_query := v_query || ' AND (' || v_gen_c || ')';
        END IF;
    END IF;

    IF p_parole IS NOT NULL AND LENGTH(TRIM(p_parole)) > 0 THEN
        v_str  := TRIM(p_parole) || ',';
        v_from := 1;
        LOOP
            v_pos := INSTR(v_str, ',', v_from);
            EXIT WHEN v_pos = 0;
            v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
            IF LENGTH(v_tok) > 0 THEN
                v_query := v_query || ' AND Titolo LIKE ''%' || v_tok || '%''';
            END IF;
            v_from := v_pos + 1;
        END LOOP;
    END IF;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_id, v_titolo, v_genere, v_anno;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_id || ',' || v_titolo || ',' || v_genere || ',' || v_anno || ';';
    END LOOP;
    CLOSE v_cur;

    IF LENGTH(v_out) = 0 THEN
        p_risultato := 'Nessun film trovato';
    ELSE
        p_risultato := RTRIM(v_out, ';');
    END IF;
END;
/
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // SIMULAZIONE 03 — Rete Biblioteche Universitarie (COMPLETO 2,5H — 6 esercizi)
  // =========================================================================
  {
    id: 'sim-03-biblioteche-unina',
    folder: 'Simulazioni',
    category: 'SIMULATION',
    title: 'Simulazione 03 — Rete Biblioteche Universitarie',
    realDate: 'Simulazione Inedita 03',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Rete Biblioteche Universitarie, Copie e Prestiti',
    hasAllowedFuncsBox: true,
    domainSummary:
      'BIBLIOTECA(CodBib, Nome, Dipartimento, Indirizzo), LIBRO(ISBN, Titolo, Autore, Categoria, AnnoPubblicazione), COPIA(CodCopia, ISBN, CodBib, StatoCopia, PosizioneScaffale), UTENTE(Matricola, Nome, Cognome, TipoUtente, Email, Sospeso), PRESTITO(IdPrestito, CodCopia, Matricola, DataInizio, DataScadenza, DataRestituzione parziale), PRENOTAZIONE(ISBN, Matricola, DataPrenotazione, StatoPrenotazione).',
    schema: [
      {
        name: 'BIBLIOTECA',
        columns: [
          { name: 'CodBib', pk: true },
          { name: 'Nome' },
          { name: 'Dipartimento' },
          { name: 'Indirizzo' },
        ],
      },
      {
        name: 'LIBRO',
        columns: [
          { name: 'ISBN', pk: true },
          { name: 'Titolo' },
          { name: 'Autore' },
          { name: 'Categoria' },
          { name: 'AnnoPubblicazione' },
        ],
      },
      {
        name: 'COPIA',
        columns: [
          { name: 'CodCopia', pk: true },
          { name: 'ISBN', fk: 'LIBRO.ISBN' },
          { name: 'CodBib', fk: 'BIBLIOTECA.CodBib' },
          { name: 'StatoCopia' },
          { name: 'PosizioneScaffale' },
        ],
      },
      {
        name: 'UTENTE',
        columns: [
          { name: 'Matricola', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'TipoUtente' },
          { name: 'Email' },
          { name: 'Sospeso' },
        ],
      },
      {
        name: 'PRESTITO',
        columns: [
          { name: 'IdPrestito', pk: true },
          { name: 'CodCopia', fk: 'COPIA.CodCopia' },
          { name: 'Matricola', fk: 'UTENTE.Matricola' },
          { name: 'DataInizio' },
          { name: 'DataScadenza' },
          { name: 'DataRestituzione', nullable: true },
        ],
      },
      {
        name: 'PRENOTAZIONE',
        columns: [
          { name: 'ISBN', pk: true, fk: 'LIBRO.ISBN' },
          { name: 'Matricola', pk: true, fk: 'UTENTE.Matricola' },
          { name: 'DataPrenotazione', pk: true },
          { name: 'StatoPrenotazione' },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE BIBLIOTECA (CodBib TEXT PRIMARY KEY, Nome TEXT, Dipartimento TEXT, Indirizzo TEXT);
      CREATE TABLE LIBRO (ISBN TEXT PRIMARY KEY, Titolo TEXT, Autore TEXT, Categoria TEXT, AnnoPubblicazione INT);
      CREATE TABLE COPIA (CodCopia TEXT PRIMARY KEY, ISBN TEXT, CodBib TEXT, StatoCopia TEXT, PosizioneScaffale TEXT);
      CREATE TABLE UTENTE (Matricola TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, TipoUtente TEXT, Email TEXT, Sospeso TEXT);
      CREATE TABLE PRESTITO (IdPrestito TEXT PRIMARY KEY, CodCopia TEXT, Matricola TEXT, DataInizio TEXT, DataScadenza TEXT, DataRestituzione TEXT);
      CREATE TABLE PRENOTAZIONE (ISBN TEXT, Matricola TEXT, DataPrenotazione TEXT, StatoPrenotazione TEXT, PRIMARY KEY(ISBN, Matricola, DataPrenotazione));
      INSERT INTO BIBLIOTECA VALUES ('B1','Biblioteca Ingegneria','DIETI','Via Claudio 21');
      INSERT INTO BIBLIOTECA VALUES ('B2','Biblioteca Matematica','DMA','Via Cintia 26');
      INSERT INTO BIBLIOTECA VALUES ('B3','Biblioteca Fisica','DF','Via Cintia 26');
      INSERT INTO LIBRO VALUES ('L1','Basi di Dati','Elmasri','Informatica',2021);
      INSERT INTO LIBRO VALUES ('L2','Algoritmi','Cormen','Informatica',2022);
      INSERT INTO LIBRO VALUES ('L3','Reti di Calcolatori','Kurose','Informatica',2020);
      INSERT INTO LIBRO VALUES ('L4','Analisi Matematica','Bramanti','Matematica',2019);
      INSERT INTO COPIA VALUES ('CP1','L1','B1','DISPONIBILE','A-01');
      INSERT INTO COPIA VALUES ('CP2','L1','B2','IN_PRESTITO','B-04');
      INSERT INTO COPIA VALUES ('CP3','L2','B1','DISPONIBILE','A-08');
      INSERT INTO COPIA VALUES ('CP4','L3','B2','DISPONIBILE','B-12');
      INSERT INTO COPIA VALUES ('CP5','L4','B3','DISPONIBILE','C-02');
      INSERT INTO UTENTE VALUES ('U1','Mario','Rossi','STUDENTE','m.rossi@example.it','N');
      INSERT INTO UTENTE VALUES ('U2','Laura','Bianchi','DOCENTE','l.bianchi@example.it','N');
      INSERT INTO UTENTE VALUES ('U3','Luigi','Verdi','STUDENTE','l.verdi@example.it','S');
      INSERT INTO UTENTE VALUES ('U4','Anna','Neri','STUDENTE','a.neri@example.it','N');
      INSERT INTO PRESTITO VALUES ('PR1','CP1','U1','2026-01-10','2026-02-10','2026-02-05');
      INSERT INTO PRESTITO VALUES ('PR2','CP2','U1','2026-03-01','2026-04-01',NULL);
      INSERT INTO PRESTITO VALUES ('PR3','CP3','U2','2026-01-15','2026-02-15','2026-02-10');
      INSERT INTO PRESTITO VALUES ('PR4','CP4','U2','2026-04-05','2026-05-05','2026-05-01');
      INSERT INTO PRESTITO VALUES ('PR5','CP3','U3','2026-02-01','2026-03-01','2026-03-20');
      INSERT INTO PRESTITO VALUES ('PR6','CP1','U2','2026-04-05','2026-05-05',NULL);
      INSERT INTO PRENOTAZIONE VALUES ('L1','U4','2026-05-10','ATTIVA');
      INSERT INTO PRENOTAZIONE VALUES ('L2','U1','2026-05-12','EVASA');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 6,
        title: 'AR: Utenti che hanno preso lo stesso libro almeno 2 volte (SENZA conteggi)',
        prompt:
          'Scrivere un\'interrogazione in Algebra Relazionale che restituisca Matricola, Nome e Cognome degli utenti che hanno preso in prestito lo stesso libro (medesimo ISBN, anche tramite copie distinte) almeno due volte in prestiti diversi. NON si usino operazioni di conteggio (commentare i passaggi).',
        patterns: ['Almeno 2 volte senza conteggio', 'Self-Join con IdPrestito <> IdPrestito2'],
        rubric: [
          { label: 'Join PRESTITO ⋈ COPIA per associare ogni prestito al relativo ISBN', points: 2 },
          { label: 'Ridenominazione ρ + Self-Join con Matricola=Matricola2 AND ISBN=ISBN2 AND IdPrestito<>IdPrestito2', points: 3 },
          { label: 'Join finale con UTENTE e proiezione su Matricola, Nome, Cognome + commenti', points: 1 },
        ],
        solution: `\`\`\`text
-- 1) Associo a ciascun prestito il codice ISBN del libro tramite COPIA
PrestLibro ← π_{IdPrestito, Matricola, ISBN}(PRESTITO ⋈_{PRESTITO.CodCopia = COPIA.CodCopia} COPIA)

-- 2) Rinomino gli attributi per eseguire il self-join senza usare conteggi
PrestLibro2 ← ρ_{IdPrestito2, Matricola2, ISBN2 ← IdPrestito, Matricola, ISBN}(PrestLibro)

-- 3) Trovo gli utenti con almeno due prestiti distinti dello stesso ISBN
UtentiRipetuti ← π_{Matricola}(
    PrestLibro ⋈_{Matricola = Matricola2 AND ISBN = ISBN2 AND IdPrestito <> IdPrestito2} PrestLibro2
)

-- 4) Recupero Nome e Cognome degli utenti risultanti
Ris ← π_{Matricola, Nome, Cognome}(UTENTE ⋈_{UTENTE.Matricola = UtentiRipetuti.Matricola} UtentiRipetuti)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 6,
        title: 'SQL: Ultimo prestito (titolo e biblioteca) per utenti con almeno 2 prestiti',
        prompt:
          'Scrivere un\'interrogazione SQL che fornisca Matricola, Nome, Cognome dell\'utente, il Titolo del libro e il Nome della biblioteca relativi all\'ULTIMO prestito (quello con DataInizio più recente, includendo eventuali pari merito) effettuato da ciascun utente che abbia complessivamente effettuato almeno 2 prestiti.',
        patterns: ['Ultimo evento per entità (MAX DataInizio correlato)', 'Filtro cardinalità >= 2 con CREATE VIEW + HAVING'],
        referenceSql: `CREATE VIEW UtentiFrequenti AS
SELECT P.Matricola
FROM PRESTITO AS P
GROUP BY P.Matricola
HAVING COUNT(*) >= 2;

CREATE VIEW UltimoPrestito AS
SELECT P.IdPrestito, P.CodCopia, P.Matricola
FROM PRESTITO AS P
WHERE P.DataInizio = (
    SELECT MAX(P2.DataInizio)
    FROM PRESTITO AS P2
    WHERE P2.Matricola = P.Matricola
);

SELECT U.Matricola, U.Nome, U.Cognome, L.Titolo, B.Nome AS NomeBiblioteca
FROM UtentiFrequenti AS UF
JOIN UTENTE AS U ON UF.Matricola = U.Matricola
JOIN UltimoPrestito AS UP ON U.Matricola = UP.Matricola
JOIN COPIA AS C ON UP.CodCopia = C.CodCopia
JOIN LIBRO AS L ON C.ISBN = L.ISBN
JOIN BIBLIOTECA AS B ON C.CodBib = B.CodBib;`,
        rubric: [
          { label: 'Vista UtentiFrequenti con GROUP BY Matricola HAVING COUNT(*) >= 2', points: 2 },
          { label: 'Vista UltimoPrestito con subquery correlata MAX(DataInizio) per Matricola', points: 2 },
          { label: 'Join finale con UTENTE, COPIA, LIBRO, BIBLIOTECA e disambiguazione alias NomeBiblioteca', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE VIEW UtentiFrequenti AS
SELECT P.Matricola
FROM PRESTITO AS P
GROUP BY P.Matricola
HAVING COUNT(*) >= 2;

CREATE VIEW UltimoPrestito AS
SELECT P.IdPrestito, P.CodCopia, P.Matricola
FROM PRESTITO AS P
WHERE P.DataInizio = (
    SELECT MAX(P2.DataInizio)
    FROM PRESTITO AS P2
    WHERE P2.Matricola = P.Matricola
);

SELECT U.Matricola, U.Nome, U.Cognome, L.Titolo, B.Nome AS NomeBiblioteca
FROM UtentiFrequenti AS UF
JOIN UTENTE AS U ON UF.Matricola = U.Matricola
JOIN UltimoPrestito AS UP ON U.Matricola = UP.Matricola
JOIN COPIA AS C ON UP.CodCopia = C.CodCopia
JOIN LIBRO AS L ON C.ISBN = L.ISBN
JOIN BIBLIOTECA AS B ON C.CodBib = B.CodBib;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 5,
        title: 'Vincoli: TipoUtente, Date prestito, Unico prestito aperto per copia, Sospeso⇒nessun aperto',
        prompt:
          'Si codifichino nel modo più opportuno i seguenti vincoli specificandone obbligatoriamente la tipologia:\n1. Il TipoUtente di un utente può assumere esclusivamente i valori \'STUDENTE\' o \'DOCENTE\'.\n2. In un prestito la DataScadenza deve essere successiva a DataInizio, e qualora DataRestituzione sia presente essa non può precedere DataInizio.\n3. Una stessa copia fisica non può risultare contemporaneamente in due prestiti ancora aperti (DataRestituzione nulla).\n4. Un utente con Sospeso = \'S\' non può avere alcun prestito attualmente aperto.',
        patterns: ['Dominio IN', 'Ennupla date con NULL', 'Intrarelazionale ASSERTION self-join', 'Interrelazionale ASSERTION'],
        rubric: [
          { label: '1. DOMINIO: CHECK (TipoUtente IN (\'STUDENTE\', \'DOCENTE\')) su UTENTE', points: 1 },
          { label: '2. ENNUPLA: CHECK (DataScadenza > DataInizio AND (DataRestituzione IS NULL OR DataRestituzione >= DataInizio))', points: 1 },
          { label: '3. INTRARELAZIONALE: CREATE ASSERTION NOT EXISTS (due prestiti aperti con stessa CodCopia e IdPrestito <>)', points: 1.5 },
          { label: '4. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (UTENTE Sospeso=\'S\' con PRESTITO aperto)', points: 1.5 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO**
\`\`\`sql
-- 1) Tipologia: Vincolo di DOMINIO
ALTER TABLE UTENTE
ADD CONSTRAINT chk_tipo_utente CHECK (TipoUtente IN ('STUDENTE', 'DOCENTE'));
\`\`\`

2. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
-- 2) Tipologia: Vincolo di ENNUPLA
ALTER TABLE PRESTITO
ADD CONSTRAINT chk_date_prestito CHECK (
    DataScadenza > DataInizio
    AND (DataRestituzione IS NULL OR DataRestituzione >= DataInizio)
);
\`\`\`

3. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
-- 3) Tipologia: Vincolo INTRARELAZIONALE
CREATE ASSERTION chk_copia_unico_aperto
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM PRESTITO AS P1
        JOIN PRESTITO AS P2 ON P1.CodCopia = P2.CodCopia
        WHERE P1.IdPrestito <> P2.IdPrestito
          AND P1.DataRestituzione IS NULL
          AND P2.DataRestituzione IS NULL
    )
);
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- 4) Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_sospeso_no_aperto
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM PRESTITO AS P
        JOIN UTENTE AS U ON P.Matricola = U.Matricola
        WHERE U.Sospeso = 'S'
          AND P.DataRestituzione IS NULL
    )
);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: Risorsa (Cartaceo/Digitale, Strat. 1), Autore, Sede, Piattaforma',
        prompt:
          'Dato il diagramma concettuale UML riportato:\n- Effettuare la ristrutturazione (disegno e motivazione dettagliata delle scelte) [4 punti];\n- Tradurre lo schema ristrutturato nel modello logico relazionale indicando chiavi primarie e chiavi esterne [2 punti].',
        patterns: ['Gerarchia totale/disgiunta con Strategia 1 (verso il basso)', 'Sdoppiamento associazione M:N mantenendo cardinalità', 'Association Class Prestito'],
        umlSpec: {
          summary:
            'Risorsa(+Titolo, +Anno, +Lingua) ← {totale, disgiunta} Volume_Cartaceo(+ISBN, +NumPagine, +Scaffale) e Risorsa_Digitale(+DOI, +URL, +FormatoFile); Autore(+Nome, +Cognome, +Nazionalita) 1..* — 0..* Risorsa (scrive); Volume_Cartaceo 0..* — 1 Sede(+NomeSede, +Indirizzo) (collocato_in); Risorsa_Digitale 0..* — 1 Piattaforma(+NomePiattaforma, +Licenza) (ospitata_su); Volume_Cartaceo 0..* — 0..* Lettore(+Tessera, +Nome, +Cognome) con Association Class Prestito(+DataInizio, +DataFine).',
          originalMermaid: `classDiagram
  class Risorsa {
    +Titolo
    +Anno
    +Lingua
  }
  class Volume_Cartaceo {
    +ISBN
    +NumPagine
    +Scaffale
  }
  class Risorsa_Digitale {
    +DOI
    +URL
    +FormatoFile
  }
  class Autore {
    +Nome
    +Cognome
    +Nazionalita
  }
  class Sede {
    +NomeSede
    +Indirizzo
  }
  class Piattaforma {
    +NomePiattaforma
    +Licenza
  }
  class Lettore {
    +Tessera
    +Nome
    +Cognome
  }
  class Prestito {
    +DataInizio
    +DataFine
  }
  Risorsa <|-- Volume_Cartaceo
  Risorsa <|-- Risorsa_Digitale
  Autore "1..*" -- "0..*" Risorsa : scrive
  Sede "1" -- "0..*" Volume_Cartaceo : collocato_in
  Piattaforma "1" -- "0..*" Risorsa_Digitale : ospitata_su
  Volume_Cartaceo "0..*" -- "0..*" Lettore : prende
  Volume_Cartaceo .. Prestito`,
          referenceMermaid: `classDiagram
  class Volume_Cartaceo {
    +ISBN PK
    +Titolo
    +Anno
    +Lingua
    +NumPagine
    +Scaffale
  }
  class Risorsa_Digitale {
    +DOI PK
    +Titolo
    +Anno
    +Lingua
    +URL
    +FormatoFile
  }
  class Autore {
    +CodAutore PK
    +Nome
    +Cognome
    +Nazionalita
  }
  class Sede {
    +NomeSede PK
    +Indirizzo
  }
  class Piattaforma {
    +NomePiattaforma PK
    +Licenza
  }
  class Lettore {
    +Tessera PK
    +Nome
    +Cognome
  }
  class Prestito {
    +ISBN PK_FK
    +Tessera PK_FK
    +DataInizio PK
    +DataFine
  }
  Autore "1..*" -- "0..*" Volume_Cartaceo : scrive_cart
  Autore "1..*" -- "0..*" Risorsa_Digitale : scrive_dig
  Sede "1" -- "0..*" Volume_Cartaceo : collocato_in
  Piattaforma "1" -- "0..*" Risorsa_Digitale : ospitata_su
  Volume_Cartaceo "1" -- "0..*" Prestito : oggetto_di
  Lettore "1" -- "0..*" Prestito : effettua`,
          mnCount: 3,
          minTablesHint: 9,
          hierarchies: [
            {
              id: 'h_risorsa',
              parent: 'Risorsa',
              children: ['Volume_Cartaceo', 'Risorsa_Digitale'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S1_FIGLI',
              hint: 'La gerarchia è totale/disgiunta, ogni figlio ha una chiave naturale distinta (ISBN vs DOI) e associazioni proprie separate: Strategia 1 (verso il basso) è lecita e pulita.',
            },
          ],
        },
        rubric: [
          { label: 'Eliminazione gerarchia Risorsa con Strategia 1 (giustificata da totale/disgiunta) + sdoppiamento scrive mantenendo cardinalità', points: 2.5 },
          { label: 'Reificazione Prestito con DataInizio in PK (prestiti ripetibili nel tempo) + chiave surrogata CodAutore', points: 1.5 },
          { label: 'Schema logico coerente privo della tabella Risorsa, con 2 ponti autore e tutte le FK', points: 2 },
        ],
        solution: `### 1. Motivazione della Ristrutturazione
- **Gerarchia \`Risorsa ← {totale, disgiunta} (Volume_Cartaceo, Risorsa_Digitale)\`**: poiché la gerarchia è **totale e disgiunta**, è lecito applicare la **Strategia 1 (accorpamento verso il basso)**. I due figli hanno chiavi naturali differenti (\`ISBN\` e \`DOI\`) e partecipano ad associazioni distinte (\`collocato_in\` e \`Prestito\` solo per il cartaceo; \`ospitata_su\` solo per il digitale). La classe padre \`Risorsa\` viene eliminata e i suoi attributi (\`Titolo\`, \`Anno\`, \`Lingua\`) vengono copiati in entrambe le sottoclassi; l'associazione \`scrive\` viene sdoppiata in \`scrive_cart\` e \`scrive_dig\` **mantenendo invariate le cardinalità** \`1..*\` — \`0..*\`.
- **Reificazione Association Class \`Prestito\`**: poiché un lettore può prendere in prestito lo stesso volume in date diverse, si inserisce \`DataInizio\` nella chiave primaria composta \`(ISBN, Tessera, DataInizio)\`.
- **Chiavi (Passo 4)**: si aggiunge la chiave surrogata \`CodAutore\` per \`Autore\` (evitando problemi di omonimia su \`Nome, Cognome\`).

### 2. Schema Logico Relazionale
- \`VOLUME_CARTACEO(__ISBN__, Titolo, Anno, Lingua, NumPagine, Scaffale, NomeSede)\`
- \`RISORSA_DIGITALE(__DOI__, Titolo, Anno, Lingua, URL, FormatoFile, NomePiattaforma)\`
- \`AUTORE(__CodAutore__, Nome, Cognome, Nazionalita)\`
- \`SEDE(__NomeSede__, Indirizzo)\`
- \`PIATTAFORMA(__NomePiattaforma__, Licenza)\`
- \`LETTORE(__Tessera__, Nome, Cognome)\`
- \`PRESTITO(__ISBN, Tessera, DataInizio__, DataFine*)\`
- \`SCRIVE_CART(__CodAutore, ISBN__)\`
- \`SCRIVE_DIG(__CodAutore, DOI__)\`

**Chiavi Esterne (FK)**:
- FK: \`VOLUME_CARTACEO.NomeSede → SEDE.NomeSede\`
- FK: \`RISORSA_DIGITALE.NomePiattaforma → PIATTAFORMA.NomePiattaforma\`
- FK: \`PRESTITO.ISBN → VOLUME_CARTACEO.ISBN\`, \`PRESTITO.Tessera → LETTORE.Tessera\`
- FK: \`SCRIVE_CART.CodAutore → AUTORE.CodAutore\`, \`SCRIVE_CART.ISBN → VOLUME_CARTACEO.ISBN\`
- FK: \`SCRIVE_DIG.CodAutore → AUTORE.CodAutore\`, \`SCRIVE_DIG.DOI → RISORSA_DIGITALE.DOI\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 6,
        title: 'Trigger AFTER UPDATE: restituzione copia e sospensione utente per ritardo',
        hasAllowedFuncsBox: true,
        prompt:
          'Si implementi un trigger Oracle PL/SQL attivato quando viene chiusa la restituzione di un prestito (DataRestituzione passa da NULL a un valore non NULL). Il trigger deve:\n1. Aggiornare StatoCopia in COPIA a \'DISPONIBILE\' per la copia restituita.\n2. Verificare se la restituzione è avvenuta in ritardo (DataRestituzione > DataScadenza); in tal caso aggiornare automaticamente Sospeso = \'S\' nella tabella UTENTE per la matricola interessata.',
        patterns: ['Trigger AFTER UPDATE OF DataRestituzione', 'WHEN (OLD.DataRestituzione IS NULL AND NEW.DataRestituzione IS NOT NULL)', 'Propagazione su due tabelle'],
        rubric: [
          { label: 'AFTER UPDATE OF DataRestituzione ON PRESTITO FOR EACH ROW WHEN (OLD.DataRestituzione IS NULL AND NEW.DataRestituzione IS NOT NULL)', points: 2 },
          { label: 'UPDATE COPIA SET StatoCopia = \'DISPONIBILE\' WHERE CodCopia = :NEW.CodCopia', points: 2 },
          { label: 'IF :NEW.DataRestituzione > :NEW.DataScadenza THEN UPDATE UTENTE SET Sospeso = \'S\'', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_chiusura_prestito
AFTER UPDATE OF DataRestituzione ON PRESTITO
FOR EACH ROW
WHEN (OLD.DataRestituzione IS NULL AND NEW.DataRestituzione IS NOT NULL)
BEGIN
    UPDATE COPIA
    SET StatoCopia = 'DISPONIBILE'
    WHERE CodCopia = :NEW.CodCopia;

    IF :NEW.DataRestituzione > :NEW.DataScadenza THEN
        UPDATE UTENTE
        SET Sospeso = 'S'
        WHERE Matricola = :NEW.Matricola;
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 6,
        title: 'Procedura SQL Dinamico: esportazione proiezione dinamica su LIBRO con verifica catalogo',
        hasAllowedFuncsBox: true,
        prompt:
          'Utilizzando esclusivamente SQL DINAMICO (l\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico) e le sole 7 funzioni stringa ammesse, si scriva una procedura Oracle PL/SQL che riceve in input p_colonne (una stringa contenente esattamente due nomi di colonne di LIBRO separati da \',\', es. \'Titolo,Autore\') e p_categoria (opzionale, può essere NULL). La procedura deve verificare l\'esistenza di entrambe le colonne nel Data Dictionary (ALL_TAB_COLUMNS per la tabella \'LIBRO\', assumendo nomi maiuscoli), costruire dinamicamente la SELECT (filtrando su Categoria se p_categoria è non nulla) e restituire in p_risultato le righe formattate come \'val1,val2;\'. Se una colonna non esiste, sollevare un errore utente.',
        patterns: ['SQL Dinamico proiezione colonne', 'Controllo Data Dictionary ALL_TAB_COLUMNS', 'SYS_REFCURSOR + sole 7 funzioni stringa'],
        rubric: [
          { label: 'Estrazione delle 2 colonne tramite INSTR/SUBSTR/TRIM (verifica presenza virgola)', points: 1.5 },
          { label: 'Controllo esistenza colonne su ALL_TAB_COLUMNS + RAISE_APPLICATION_ERROR se assenti', points: 2 },
          { label: 'Costruzione v_query dinamica + OPEN v_cur FOR v_query + FETCH/CLOSE + RTRIM', points: 2.5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE esporta_libri_dinamico (
    p_colonne   IN VARCHAR2,
    p_categoria IN VARCHAR2,
    p_risultato OUT VARCHAR2
) IS
    v_pos   INTEGER;
    v_col1  VARCHAR2(128);
    v_col2  VARCHAR2(128);
    v_cnt1  INTEGER := 0;
    v_cnt2  INTEGER := 0;
    v_query VARCHAR2(4000);
    v_cur   SYS_REFCURSOR;
    v_val1  VARCHAR2(500);
    v_val2  VARCHAR2(500);
    v_out   VARCHAR2(32767) := '';
BEGIN
    IF p_colonne IS NULL OR LENGTH(TRIM(p_colonne)) = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, 'Specificare due colonne separate da virgola.');
    END IF;

    v_pos := INSTR(p_colonne, ',');
    IF v_pos = 0 THEN
        RAISE_APPLICATION_ERROR(-20011, 'Formato colonne non valido: attesa virgola separatrice.');
    END IF;

    v_col1 := TRIM(SUBSTR(p_colonne, 1, v_pos - 1));
    v_col2 := TRIM(SUBSTR(p_colonne, v_pos + 1));

    SELECT COUNT(*) INTO v_cnt1
    FROM ALL_TAB_COLUMNS
    WHERE TABLE_NAME = 'LIBRO' AND COLUMN_NAME = v_col1;

    SELECT COUNT(*) INTO v_cnt2
    FROM ALL_TAB_COLUMNS
    WHERE TABLE_NAME = 'LIBRO' AND COLUMN_NAME = v_col2;

    IF v_cnt1 = 0 OR v_cnt2 = 0 THEN
        RAISE_APPLICATION_ERROR(-20012, 'Una o entrambe le colonne non esistono nella tabella LIBRO.');
    END IF;

    v_query := 'SELECT ' || v_col1 || ', ' || v_col2 || ' FROM LIBRO';
    IF p_categoria IS NOT NULL AND LENGTH(TRIM(p_categoria)) > 0 THEN
        v_query := v_query || ' WHERE Categoria = ''' || TRIM(p_categoria) || '''';
    END IF;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_val1, v_val2;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_val1 || ',' || v_val2 || ';';
    END LOOP;
    CLOSE v_cur;

    p_risultato := RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // SIMULAZIONE 04 — Catena Palestre, Corsi e Abbonamenti (COMPLETO 2,5H — 6 esercizi)
  // =========================================================================
  {
    id: 'sim-04-palestre-corsi',
    folder: 'Simulazioni',
    category: 'SIMULATION',
    title: 'Simulazione 04 — Catena Palestre, Corsi e Abbonamenti',
    realDate: 'Simulazione Inedita 04',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Catena Palestre, Corsi, Istruttori e Abbonamenti',
    hasAllowedFuncsBox: true,
    domainSummary:
      'SEDE(CodSede, Nome, Citta, Indirizzo), ISTRUTTORE(CodIst, Nome, Cognome, Specializzazione, TariffaOraria), CORSO(CodCorso, CodSede, CodIst, NomeCorso, Disciplina, MaxPartecipanti, CostoMensile), SOCIO(CodSocio, Nome, Cognome, DataNascita, CertificatoValido), ABBONAMENTO(IdAbb, CodSocio, CodSede, DataInizio, DataFine, TipoPiano, Importo), ISCRIZIONE_CORSO(CodCorso, CodSocio, DataIscrizione, Stato).',
    schema: [
      {
        name: 'SEDE',
        columns: [
          { name: 'CodSede', pk: true },
          { name: 'Nome' },
          { name: 'Citta' },
          { name: 'Indirizzo' },
        ],
      },
      {
        name: 'ISTRUTTORE',
        columns: [
          { name: 'CodIst', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Specializzazione' },
          { name: 'TariffaOraria' },
        ],
      },
      {
        name: 'CORSO',
        columns: [
          { name: 'CodCorso', pk: true },
          { name: 'CodSede', fk: 'SEDE.CodSede' },
          { name: 'CodIst', fk: 'ISTRUTTORE.CodIst' },
          { name: 'NomeCorso' },
          { name: 'Disciplina' },
          { name: 'MaxPartecipanti' },
          { name: 'CostoMensile' },
        ],
      },
      {
        name: 'SOCIO',
        columns: [
          { name: 'CodSocio', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'DataNascita' },
          { name: 'CertificatoValido' },
        ],
      },
      {
        name: 'ABBONAMENTO',
        columns: [
          { name: 'IdAbb', pk: true },
          { name: 'CodSocio', fk: 'SOCIO.CodSocio' },
          { name: 'CodSede', fk: 'SEDE.CodSede' },
          { name: 'DataInizio' },
          { name: 'DataFine' },
          { name: 'TipoPiano' },
          { name: 'Importo' },
        ],
      },
      {
        name: 'ISCRIZIONE_CORSO',
        columns: [
          { name: 'CodCorso', pk: true, fk: 'CORSO.CodCorso' },
          { name: 'CodSocio', pk: true, fk: 'SOCIO.CodSocio' },
          { name: 'DataIscrizione' },
          { name: 'Stato' },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE SEDE (CodSede TEXT PRIMARY KEY, Nome TEXT, Citta TEXT, Indirizzo TEXT);
      CREATE TABLE ISTRUTTORE (CodIst TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Specializzazione TEXT, TariffaOraria REAL);
      CREATE TABLE CORSO (CodCorso TEXT PRIMARY KEY, CodSede TEXT, CodIst TEXT, NomeCorso TEXT, Disciplina TEXT, MaxPartecipanti INT, CostoMensile REAL);
      CREATE TABLE SOCIO (CodSocio TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, DataNascita TEXT, CertificatoValido TEXT);
      CREATE TABLE ABBONAMENTO (IdAbb TEXT PRIMARY KEY, CodSocio TEXT, CodSede TEXT, DataInizio TEXT, DataFine TEXT, TipoPiano TEXT, Importo REAL);
      CREATE TABLE ISCRIZIONE_CORSO (CodCorso TEXT, CodSocio TEXT, DataIscrizione TEXT, Stato TEXT, PRIMARY KEY(CodCorso, CodSocio));
      INSERT INTO SEDE VALUES ('S1','FitNapoli Centro','Napoli','Via Toledo 50');
      INSERT INTO SEDE VALUES ('S2','FitNapoli Vomero','Napoli','Via Scarlatti 18');
      INSERT INTO SEDE VALUES ('S3','FitRoma Eur','Roma','Viale Europa 102');
      INSERT INTO ISTRUTTORE VALUES ('I1','Marco','Esposito','Yoga',35.0);
      INSERT INTO ISTRUTTORE VALUES ('I2','Elena','Conti','Crossfit',45.0);
      INSERT INTO ISTRUTTORE VALUES ('I3','Davide','Russo','Nuoto',40.0);
      INSERT INTO CORSO VALUES ('CO1','S1','I1','Yoga Base','Yoga',15,60.0);
      INSERT INTO CORSO VALUES ('CO2','S1','I2','Crossfit Pro','Crossfit',10,90.0);
      INSERT INTO CORSO VALUES ('CO3','S2','I1','Pilates Posturale','Pilates',12,70.0);
      INSERT INTO CORSO VALUES ('CO4','S3','I3','Nuoto Master','Nuoto',8,90.0);
      INSERT INTO SOCIO VALUES ('SO1','Giulia','Ferri','1996-03-11','S');
      INSERT INTO SOCIO VALUES ('SO2','Matteo','Gallo','1992-07-22','S');
      INSERT INTO SOCIO VALUES ('SO3','Sara','Romano','1999-11-04','S');
      INSERT INTO SOCIO VALUES ('SO4','Franco','Leone','1988-02-19','N');
      INSERT INTO ABBONAMENTO VALUES ('AB1','SO1','S1','2026-01-01','2026-12-31','ANNUALE',600.0);
      INSERT INTO ABBONAMENTO VALUES ('AB2','SO2','S2','2026-01-01','2026-06-30','SEMESTRALE',340.0);
      INSERT INTO ABBONAMENTO VALUES ('AB3','SO3','S1','2026-02-01','2026-08-01','SEMESTRALE',340.0);
      INSERT INTO ABBONAMENTO VALUES ('AB4','SO4','S3','2026-01-01','2026-12-31','ANNUALE',550.0);
      INSERT INTO ISCRIZIONE_CORSO VALUES ('CO1','SO1','2026-01-10','ATTIVA');
      INSERT INTO ISCRIZIONE_CORSO VALUES ('CO2','SO1','2026-01-15','ATTIVA');
      INSERT INTO ISCRIZIONE_CORSO VALUES ('CO3','SO2','2026-01-20','ATTIVA');
      INSERT INTO ISCRIZIONE_CORSO VALUES ('CO1','SO3','2026-02-05','ATTIVA');
      INSERT INTO ISCRIZIONE_CORSO VALUES ('CO2','SO3','2026-02-10','RITIRATO');
      INSERT INTO ISCRIZIONE_CORSO VALUES ('CO3','SO4','2026-03-01','SOSPESA');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 6,
        title: 'AR: Istruttori con il costo mensile medio dei corsi più alto (doppia ℱ spezzata)',
        prompt:
          'Scrivere un\'interrogazione in Algebra Relazionale che restituisca CodIst, Nome, Cognome e costo mensile medio dei corsi tenuti dall\'istruttore (o dagli istruttori a pari merito) con il costo mensile medio più elevato. Commentare ogni passaggio.',
        patterns: ['Massimo di una media (2 passi ℱ separati + ρ)', 'Mai aggregazioni innestate MAX(AVG(...))'],
        rubric: [
          { label: 'Passo 1: (CodIst) ℱ_{AVG(CostoMensile)}(CORSO) con rinomina ρ_{MediaIst(CodIst, CostoMedio)}', points: 2.5 },
          { label: 'Passo 2: () ℱ_{MAX(CostoMedio)}(MediaIst) con rinomina ρ_{MaxMedia(MaxCosto)}', points: 2 },
          { label: 'Passo 3: Join MediaIst ⋈ MaxMedia ⋈ ISTRUTTORE + proiezione finale', points: 1.5 },
        ],
        solution: `\`\`\`text
-- 1) Calcolo il costo mensile medio dei corsi per ciascun istruttore e rinomino le colonne prodotte
MediaIst ← ρ_{MediaIst(CodIst, CostoMedio)}(
    (CodIst) ℱ_{AVG(CostoMensile)}(CORSO)
)

-- 2) Calcolo il massimo valore di CostoMedio sull'intera relazione (mai annidare MAX(AVG(...)))
MaxMedia ← ρ_{MaxMedia(MaxCosto)}(
    () ℱ_{MAX(CostoMedio)}(MediaIst)
)

-- 3) Seleziono gli istruttori che uguagliano il massimo (gestisce automaticamente eventuali pari merito)
IstTop ← π_{CodIst, CostoMedio}(
    MediaIst ⋈_{CostoMedio = MaxCosto} MaxMedia
)

-- 4) Recupero i dati anagrafici degli istruttori
Ris ← π_{CodIst, Nome, Cognome, CostoMedio}(
    ISTRUTTORE ⋈_{ISTRUTTORE.CodIst = IstTop.CodIst} IstTop
)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 6,
        title: 'SQL: Soci abbonati a Napoli con corsi attivi e nessun ritiro (NOT EXISTS + GROUP BY)',
        prompt:
          'Scrivere un\'interrogazione SQL che restituisca CodSocio, Nome, Cognome e numero di iscrizioni a corsi con Stato = \'ATTIVA\' per i soci che possiedono almeno un abbonamento in una sede della città di \'Napoli\', risultano iscritti ad almeno un corso con Stato = \'ATTIVA\' e non hanno mai avuto un\'iscrizione in stato \'RITIRATO\'.',
        patterns: ['EXISTS / NOT EXISTS (immune da trappola NULL)', 'GROUP BY + COUNT'],
        referenceSql: `SELECT S.CodSocio, S.Nome, S.Cognome, COUNT(*) AS NumCorsiAttivi
FROM SOCIO AS S
JOIN ISCRIZIONE_CORSO AS IC ON S.CodSocio = IC.CodSocio
WHERE IC.Stato = 'ATTIVA'
  AND EXISTS (
      SELECT 1
      FROM ABBONAMENTO AS A
      JOIN SEDE AS SE ON A.CodSede = SE.CodSede
      WHERE A.CodSocio = S.CodSocio
        AND SE.Citta = 'Napoli'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM ISCRIZIONE_CORSO AS IC2
      WHERE IC2.CodSocio = S.CodSocio
        AND IC2.Stato = 'RITIRATO'
  )
GROUP BY S.CodSocio, S.Nome, S.Cognome;`,
        rubric: [
          { label: 'Join SOCIO–ISCRIZIONE_CORSO filtrato su Stato = \'ATTIVA\' e COUNT(*)', points: 2 },
          { label: 'Filtro abbonamento in sede di Napoli con EXISTS (senza duplicare le righe del conteggio!)', points: 2 },
          { label: 'Esclusione soci con iscrizione RITIRATO mediante NOT EXISTS + GROUP BY coerente', points: 2 },
        ],
        solution: `\`\`\`sql
SELECT S.CodSocio, S.Nome, S.Cognome, COUNT(*) AS NumCorsiAttivi
FROM SOCIO AS S
JOIN ISCRIZIONE_CORSO AS IC ON S.CodSocio = IC.CodSocio
WHERE IC.Stato = 'ATTIVA'
  AND EXISTS (
      SELECT 1
      FROM ABBONAMENTO AS A
      JOIN SEDE AS SE ON A.CodSede = SE.CodSede
      WHERE A.CodSocio = S.CodSocio
        AND SE.Citta = 'Napoli'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM ISCRIZIONE_CORSO AS IC2
      WHERE IC2.CodSocio = S.CodSocio
        AND IC2.Stato = 'RITIRATO'
  )
GROUP BY S.CodSocio, S.Nome, S.Cognome;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 5,
        title: 'Vincoli: Certificato S/N, Date abbonamento, Certificato⇒Attiva, Capienza corso',
        prompt:
          'Codificare nel modo più adeguato i seguenti vincoli specificandone la tipologia:\n1. L\'attributo CertificatoValido in SOCIO può assumere soltanto i valori \'S\' o \'N\'.\n2. La DataFine di un abbonamento deve essere strettamente successiva alla DataInizio.\n3. Un socio con CertificatoValido = \'N\' non può avere alcuna iscrizione a corsi con Stato = \'ATTIVA\'.\n4. Per nessun corso il numero complessivo di iscrizioni con Stato = \'ATTIVA\' può superare MaxPartecipanti.',
        patterns: ['Dominio CHECK IN', 'Ennupla confronto date', 'Interrelazionale ASSERTION', 'Interrelazionale ASSERTION con GROUP BY/HAVING'],
        rubric: [
          { label: '1. DOMINIO: CHECK (CertificatoValido IN (\'S\', \'N\')) su SOCIO', points: 1 },
          { label: '2. ENNUPLA: CHECK (DataFine > DataInizio) su ABBONAMENTO', points: 1 },
          { label: '3. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (CertificatoValido = \'N\' AND Stato = \'ATTIVA\')', points: 1.5 },
          { label: '4. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS con GROUP BY e HAVING COUNT(*) > C.MaxPartecipanti', points: 1.5 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO**
\`\`\`sql
-- 1) Tipologia: Vincolo di DOMINIO
ALTER TABLE SOCIO
ADD CONSTRAINT chk_certificato CHECK (CertificatoValido IN ('S', 'N'));
\`\`\`

2. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
-- 2) Tipologia: Vincolo di ENNUPLA
ALTER TABLE ABBONAMENTO
ADD CONSTRAINT chk_date_abb CHECK (DataFine > DataInizio);
\`\`\`

3. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- 3) Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_cert_iscrizione
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM ISCRIZIONE_CORSO AS IC
        JOIN SOCIO AS S ON IC.CodSocio = S.CodSocio
        WHERE IC.Stato = 'ATTIVA'
          AND S.CertificatoValido = 'N'
    )
);
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- 4) Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_capienza_corso
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM CORSO AS C
        JOIN ISCRIZIONE_CORSO AS IC ON C.CodCorso = IC.CodCorso
        WHERE IC.Stato = 'ATTIVA'
        GROUP BY C.CodCorso, C.MaxPartecipanti
        HAVING COUNT(*) > C.MaxPartecipanti
    )
);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: SchedaAllenamento (Forza/Cardio, Strat. 2), Trainer, Esercizio, Attrezzo',
        prompt:
          'Dato il modello concettuale UML riportato:\n- Effettuare la ristrutturazione (disegno, motivazione delle scelte e vincoli residui) [4 punti];\n- Definire lo schema logico relazionale con PK e FK [2 punti].',
        patterns: ['Gerarchia totale/disgiunta con Strategia 2 (accorpamento sul padre)', 'Enum TipoScheda + vincoli NULL/NOT NULL', 'Association Class + M:N'],
        umlSpec: {
          summary:
            'Scheda_Allenamento(+Titolo, +DataCreazione, +Obiettivo) ← {totale, disgiunta} Scheda_Forza(+CaricoMaxKg, +RecuperoSec) e Scheda_Cardio(+ZonaBpm, +DurataMin); Personal_Trainer(+CF, +Nome, +Cognome) 1 — 0..* Scheda_Allenamento (redige); Atleta(+CF, +Nome, +Cognome, +Livello) 1 — 0..* Scheda_Allenamento (segue); Esercizio(+NomeEsercizio, +GruppoMuscolare) 1..* — 0..* Scheda_Allenamento con Association Class Dettaglio_Esercizio(+Serie, +Ripetizioni); Attrezzo(+CodiceAttrezzo, +NomeAttrezzo) 0..* — 0..* Esercizio (richiede).',
          originalMermaid: `classDiagram
  class Scheda_Allenamento {
    +Titolo
    +DataCreazione
    +Obiettivo
  }
  class Scheda_Forza {
    +CaricoMaxKg
    +RecuperoSec
  }
  class Scheda_Cardio {
    +ZonaBpm
    +DurataMin
  }
  class Personal_Trainer {
    +CF
    +Nome
    +Cognome
  }
  class Atleta {
    +CF
    +Nome
    +Cognome
    +Livello
  }
  class Esercizio {
    +NomeEsercizio
    +GruppoMuscolare
  }
  class Dettaglio_Esercizio {
    +Serie
    +Ripetizioni
  }
  class Attrezzo {
    +CodiceAttrezzo
    +NomeAttrezzo
  }
  Scheda_Allenamento <|-- Scheda_Forza
  Scheda_Allenamento <|-- Scheda_Cardio
  Personal_Trainer "1" -- "0..*" Scheda_Allenamento : redige
  Atleta "1" -- "0..*" Scheda_Allenamento : segue
  Scheda_Allenamento "0..*" -- "1..*" Esercizio : contiene
  Scheda_Allenamento .. Dettaglio_Esercizio
  Esercizio "0..*" -- "0..*" Attrezzo : richiede`,
          referenceMermaid: `classDiagram
  class Scheda_Allenamento {
    +CodScheda PK
    +Titolo
    +DataCreazione
    +Obiettivo
    +TipoScheda
    +CaricoMaxKg_0_1
    +RecuperoSec_0_1
    +ZonaBpm_0_1
    +DurataMin_0_1
  }
  class Personal_Trainer {
    +CF PK
    +Nome
    +Cognome
  }
  class Atleta {
    +CF PK
    +Nome
    +Cognome
    +Livello
  }
  class Esercizio {
    +CodEsercizio PK
    +NomeEsercizio
    +GruppoMuscolare
  }
  class Dettaglio_Esercizio {
    +CodScheda PK_FK
    +CodEsercizio PK_FK
    +Serie
    +Ripetizioni
  }
  class Attrezzo {
    +CodiceAttrezzo PK
    +NomeAttrezzo
  }
  Personal_Trainer "1" -- "0..*" Scheda_Allenamento : redige
  Atleta "1" -- "0..*" Scheda_Allenamento : segue
  Scheda_Allenamento "1" -- "1..*" Dettaglio_Esercizio : include
  Esercizio "1" -- "0..*" Dettaglio_Esercizio : compare_in
  Esercizio "0..*" -- "0..*" Attrezzo : richiede`,
          mnCount: 2,
          minTablesHint: 7,
          hierarchies: [
            {
              id: 'h_scheda',
              parent: 'Scheda_Allenamento',
              children: ['Scheda_Forza', 'Scheda_Cardio'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Strategia 2 (accorpamento sul padre) è ideale: i figli hanno solo 2 attributi ciascuno, nessuna associazione propria, e il padre ha 3 associazioni condivise.',
            },
          ],
        },
        rubric: [
          { label: 'Strategia 2 su Scheda_Allenamento + attributo discriminante TipoScheda enum', points: 2 },
          { label: 'Vincoli di ennupla espliciti NULL/NOT NULL per FORZA e CARDIO + chiavi surrogate', points: 2 },
          { label: 'Schema logico coerente privo di tabelle figlie, con DETTAGLIO_ESERCIZIO e RICHIEDE + tutte le FK', points: 2 },
        ],
        solution: `### 1. Motivazione della Ristrutturazione
- **Gerarchia \`Scheda_Allenamento ← {totale, disgiunta} (Scheda_Forza, Scheda_Cardio)\`**: si sceglie la **Strategia 2 (accorpamento verso l'alto sul padre)** perché le due sottoclassi non partecipano ad alcuna associazione esclusiva e possiedono soltanto 2 attributi specifici ciascuna, mentre il padre partecipa a 3 associazioni (\`redige\`, \`segue\`, \`contiene\`). Si aggiunge l'attributo discriminante \`TipoScheda\` (\`<<enum>>: 'FORZA' | 'CARDIO'\`) e si rendono opzionali \`[0..1]\` i 4 attributi dei figli.
- **Vincoli residui obbligatori (Strategia 2)**:
  - Se \`TipoScheda = 'FORZA'\` allora \`CaricoMaxKg IS NOT NULL AND RecuperoSec IS NOT NULL AND ZonaBpm IS NULL AND DurataMin IS NULL\`.
  - Se \`TipoScheda = 'CARDIO'\` allora \`ZonaBpm IS NOT NULL AND DurataMin IS NOT NULL AND CaricoMaxKg IS NULL AND RecuperoSec IS NULL\`.
- **Chiavi surrogate e M:N (Passo 4)**: si introducono \`CodScheda\` e \`CodEsercizio\`; l'Association Class \`Dettaglio_Esercizio\` diventa la tabella ponte della M:N \`contiene\`, e l'associazione M:N \`richiede\` genera la tabella ponte \`RICHIEDE\`.

### 2. Schema Logico Relazionale
- \`PERSONAL_TRAINER(__CF__, Nome, Cognome)\`
- \`ATLETA(__CF__, Nome, Cognome, Livello)\`
- \`SCHEDA_ALLENAMENTO(__CodScheda__, CF_Trainer, CF_Atleta, Titolo, DataCreazione, Obiettivo, TipoScheda, CaricoMaxKg*, RecuperoSec*, ZonaBpm*, DurataMin*)\`
- \`ESERCIZIO(__CodEsercizio__, NomeEsercizio, GruppoMuscolare)\`
- \`ATTREZZO(__CodiceAttrezzo__, NomeAttrezzo)\`
- \`DETTAGLIO_ESERCIZIO(__CodScheda, CodEsercizio__, Serie, Ripetizioni)\`
- \`RICHIEDE(__CodEsercizio, CodiceAttrezzo__)\`

**Chiavi Esterne (FK)**:
- FK: \`SCHEDA_ALLENAMENTO.CF_Trainer → PERSONAL_TRAINER.CF\`
- FK: \`SCHEDA_ALLENAMENTO.CF_Atleta → ATLETA.CF\`
- FK: \`DETTAGLIO_ESERCIZIO.CodScheda → SCHEDA_ALLENAMENTO.CodScheda\`
- FK: \`DETTAGLIO_ESERCIZIO.CodEsercizio → ESERCIZIO.CodEsercizio\`
- FK: \`RICHIEDE.CodEsercizio → ESERCIZIO.CodEsercizio\`, \`RICHIEDE.CodiceAttrezzo → ATTREZZO.CodiceAttrezzo\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 6,
        title: 'Trigger BEFORE INSERT/UPDATE: blocco iscrizione attiva senza certificato o corso pieno',
        hasAllowedFuncsBox: true,
        prompt:
          'Si implementi un trigger Oracle PL/SQL sulla tabella ISCRIZIONE_CORSO che, all\'inserimento di un\'iscrizione o all\'aggiornamento del suo Stato quando il nuovo Stato è \'ATTIVA\', verifichi:\n1. Che il socio abbia CertificatoValido = \'S\';\n2. Che il numero di altri soci attualmente iscritti con Stato = \'ATTIVA\' allo stesso corso sia strettamente inferiore a MaxPartecipanti.\nIn caso di violazione, bloccare l\'operazione con opportuno errore.',
        patterns: ['BEFORE INSERT OR UPDATE OF Stato', 'WHEN (NEW.Stato = \'ATTIVA\')', 'Esclusione CodSocio <> :NEW.CodSocio nel conteggio'],
        rubric: [
          { label: 'BEFORE INSERT OR UPDATE OF Stato ON ISCRIZIONE_CORSO FOR EACH ROW WHEN (NEW.Stato = \'ATTIVA\')', points: 2 },
          { label: 'Verifica CertificatoValido = \'S\' su SOCIO + RAISE_APPLICATION_ERROR', points: 2 },
          { label: 'Verifica v_iscritti >= v_max (filtrando CodSocio <> :NEW.CodSocio) + RAISE_APPLICATION_ERROR', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_verifica_iscrizione_corso
BEFORE INSERT OR UPDATE OF Stato ON ISCRIZIONE_CORSO
FOR EACH ROW
WHEN (NEW.Stato = 'ATTIVA')
DECLARE
    v_cert     SOCIO.CertificatoValido%TYPE;
    v_max      CORSO.MaxPartecipanti%TYPE;
    v_iscritti INTEGER := 0;
BEGIN
    SELECT CertificatoValido
    INTO v_cert
    FROM SOCIO
    WHERE CodSocio = :NEW.CodSocio;

    IF v_cert <> 'S' THEN
        RAISE_APPLICATION_ERROR(-20001, 'Iscrizione negata: certificato medico non valido.');
    END IF;

    SELECT MaxPartecipanti
    INTO v_max
    FROM CORSO
    WHERE CodCorso = :NEW.CodCorso;

    SELECT COUNT(*)
    INTO v_iscritti
    FROM ISCRIZIONE_CORSO
    WHERE CodCorso = :NEW.CodCorso
      AND Stato = 'ATTIVA'
      AND CodSocio <> :NEW.CodSocio;

    IF v_iscritti >= v_max THEN
        RAISE_APPLICATION_ERROR(-20002, 'Iscrizione negata: raggiunto il numero massimo di partecipanti.');
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 6,
        title: 'Procedura PL/SQL con cursore: report corsi di una sede con numero iscritti attivi',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva una procedura Oracle PL/SQL che riceve in input il codice di una sede (p_cod_sede) e restituisce in un parametro di output (p_report) l\'elenco dei corsi della sede riportando CodCorso, NomeCorso, Cognome dell\'istruttore e numero di iscritti con Stato = \'ATTIVA\' (includendo anche i corsi con 0 iscritti attivi), ordinati per numero di iscritti decrescente e poi per CodCorso crescente. I campi di ogni corso vanno separati da \',\' e i corsi da \';\'. Se la sede non esiste, sollevare un errore; se non ha corsi, restituire \'Nessun corso presente nella sede\'.',
        patterns: ['Procedura PL/SQL con cursore esplicito', 'Controllo preventivo COUNT(*) anti NO_DATA_FOUND', 'LEFT OUTER JOIN per 0 iscritti + RTRIM'],
        rubric: [
          { label: 'Controllo esistenza sede con SELECT COUNT(*) + RAISE_APPLICATION_ERROR', points: 1.5 },
          { label: 'Cursore con LEFT OUTER JOIN su ISCRIZIONE_CORSO (condizione Stato=\'ATTIVA\' nella ON!) + COUNT(IC.CodSocio)', points: 2.5 },
          { label: 'OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + formattazione ,/; + RTRIM e gestione 0 corsi', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE report_corsi_sede (
    p_cod_sede IN SEDE.CodSede%TYPE,
    p_report   OUT VARCHAR2
) IS
    v_esiste INTEGER := 0;
    CURSOR c_corsi IS
        SELECT C.CodCorso, C.NomeCorso, I.Cognome, COUNT(IC.CodSocio) AS NumIscritti
        FROM CORSO C
        JOIN ISTRUTTORE I ON C.CodIst = I.CodIst
        LEFT OUTER JOIN ISCRIZIONE_CORSO IC
            ON C.CodCorso = IC.CodCorso AND IC.Stato = 'ATTIVA'
        WHERE C.CodSede = p_cod_sede
        GROUP BY C.CodCorso, C.NomeCorso, I.Cognome
        ORDER BY COUNT(IC.CodSocio) DESC, C.CodCorso ASC;

    v_rec c_corsi%ROWTYPE;
    v_out VARCHAR2(32767) := '';
BEGIN
    SELECT COUNT(*)
    INTO v_esiste
    FROM SEDE
    WHERE CodSede = p_cod_sede;

    IF v_esiste = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, 'Sede inesistente.');
    END IF;

    OPEN c_corsi;
    LOOP
        FETCH c_corsi INTO v_rec;
        EXIT WHEN c_corsi%NOTFOUND;
        v_out := v_out || v_rec.CodCorso || ',' || v_rec.NomeCorso || ','
              || v_rec.Cognome || ',' || v_rec.NumIscritti || ';';
    END LOOP;
    CLOSE c_corsi;

    IF LENGTH(v_out) = 0 THEN
        p_report := 'Nessun corso presente nella sede';
    ELSE
        p_report := RTRIM(v_out, ';');
    END IF;
END;
/
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // SIMULAZIONE 05 — Car Sharing Elettrico Urbano (SDOPPIATO 4H — 7 esercizi)
  // =========================================================================
  {
    id: 'sim-05-car-sharing',
    folder: 'Simulazioni',
    category: 'SIMULATION',
    title: 'Simulazione 05 — Car Sharing Elettrico Urbano',
    realDate: 'Simulazione Inedita 05',
    format: 'SDOPPIATO_4H',
    durationMinutes: 240,
    domainName: 'Car Sharing Elettrico Urbano, Colonnine e Noleggi',
    hasAllowedFuncsBox: true,
    domainSummary:
      'ZONA_URBANA(CodZona, NomeZona, Quartiere, CapienzaStalli), COLONNINA(CodColonnina, CodZona, PotenzaKw, StatoColonnina), VEICOLO(Targa, Modello, BatteriaPct, AutonomiaKm, StatoVeicolo, CodZonaAttuale parziale), CLIENTE(IdCliente, Nome, Cognome, Patente, StatoAccount), NOLEGGIO(IdNoleggio, Targa, IdCliente, CodZonaPartenza, CodZonaArrivo parziale, DataOraInizio, DataOraFine parziale, KmPercorsi parziale, CostoTotale parziale), RICARICA(IdRicarica, Targa, CodColonnina, DataOraInizio, DataOraFine parziale, KwhErogati parziale), SEGNALAZIONE_GUASTO(IdSegnalazione, Targa, IdCliente, DataSegnalazione, Gravita, Descrizione, Risolta).',
    schema: [
      {
        name: 'ZONA_URBANA',
        columns: [
          { name: 'CodZona', pk: true },
          { name: 'NomeZona' },
          { name: 'Quartiere' },
          { name: 'CapienzaStalli' },
        ],
      },
      {
        name: 'COLONNINA',
        columns: [
          { name: 'CodColonnina', pk: true },
          { name: 'CodZona', fk: 'ZONA_URBANA.CodZona' },
          { name: 'PotenzaKw' },
          { name: 'StatoColonnina' },
        ],
      },
      {
        name: 'VEICOLO',
        columns: [
          { name: 'Targa', pk: true },
          { name: 'Modello' },
          { name: 'BatteriaPct' },
          { name: 'AutonomiaKm' },
          { name: 'StatoVeicolo' },
          { name: 'CodZonaAttuale', fk: 'ZONA_URBANA.CodZona', nullable: true },
        ],
      },
      {
        name: 'CLIENTE',
        columns: [
          { name: 'IdCliente', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Patente' },
          { name: 'StatoAccount' },
        ],
      },
      {
        name: 'NOLEGGIO',
        columns: [
          { name: 'IdNoleggio', pk: true },
          { name: 'Targa', fk: 'VEICOLO.Targa' },
          { name: 'IdCliente', fk: 'CLIENTE.IdCliente' },
          { name: 'CodZonaPartenza', fk: 'ZONA_URBANA.CodZona' },
          { name: 'CodZonaArrivo', fk: 'ZONA_URBANA.CodZona', nullable: true },
          { name: 'DataOraInizio' },
          { name: 'DataOraFine', nullable: true },
          { name: 'KmPercorsi', nullable: true },
          { name: 'CostoTotale', nullable: true },
        ],
      },
      {
        name: 'RICARICA',
        columns: [
          { name: 'IdRicarica', pk: true },
          { name: 'Targa', fk: 'VEICOLO.Targa' },
          { name: 'CodColonnina', fk: 'COLONNINA.CodColonnina' },
          { name: 'DataOraInizio' },
          { name: 'DataOraFine', nullable: true },
          { name: 'KwhErogati', nullable: true },
        ],
      },
      {
        name: 'SEGNALAZIONE_GUASTO',
        columns: [
          { name: 'IdSegnalazione', pk: true },
          { name: 'Targa', fk: 'VEICOLO.Targa' },
          { name: 'IdCliente', fk: 'CLIENTE.IdCliente' },
          { name: 'DataSegnalazione' },
          { name: 'Gravita' },
          { name: 'Descrizione' },
          { name: 'Risolta' },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE ZONA_URBANA (CodZona TEXT PRIMARY KEY, NomeZona TEXT, Quartiere TEXT, CapienzaStalli INT);
      CREATE TABLE COLONNINA (CodColonnina TEXT PRIMARY KEY, CodZona TEXT, PotenzaKw INT, StatoColonnina TEXT);
      CREATE TABLE VEICOLO (Targa TEXT PRIMARY KEY, Modello TEXT, BatteriaPct INT, AutonomiaKm INT, StatoVeicolo TEXT, CodZonaAttuale TEXT);
      CREATE TABLE CLIENTE (IdCliente TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Patente TEXT, StatoAccount TEXT);
      CREATE TABLE NOLEGGIO (IdNoleggio TEXT PRIMARY KEY, Targa TEXT, IdCliente TEXT, CodZonaPartenza TEXT, CodZonaArrivo TEXT, DataOraInizio TEXT, DataOraFine TEXT, KmPercorsi REAL, CostoTotale REAL);
      CREATE TABLE RICARICA (IdRicarica TEXT PRIMARY KEY, Targa TEXT, CodColonnina TEXT, DataOraInizio TEXT, DataOraFine TEXT, KwhErogati REAL);
      CREATE TABLE SEGNALAZIONE_GUASTO (IdSegnalazione TEXT PRIMARY KEY, Targa TEXT, IdCliente TEXT, DataSegnalazione TEXT, Gravita TEXT, Descrizione TEXT, Risolta TEXT);
      INSERT INTO ZONA_URBANA VALUES ('Z1','Centro Storico','Centro',20);
      INSERT INTO ZONA_URBANA VALUES ('Z2','Chiaia','Sud',15);
      INSERT INTO ZONA_URBANA VALUES ('Z3','Vomero','Collina',10);
      INSERT INTO COLONNINA VALUES ('CL1','Z1',50,'ATTIVA');
      INSERT INTO COLONNINA VALUES ('CL2','Z2',22,'ATTIVA');
      INSERT INTO COLONNINA VALUES ('CL3','Z3',50,'GUASTA');
      INSERT INTO VEICOLO VALUES ('EV1','Fiat 500e',85,240,'DISPONIBILE','Z1');
      INSERT INTO VEICOLO VALUES ('EV2','Tesla Model 3',60,310,'DISPONIBILE','Z2');
      INSERT INTO VEICOLO VALUES ('EV3','Smart EQ',15,40,'IN_CARICA','Z3');
      INSERT INTO VEICOLO VALUES ('EV4','Renault Zoe',90,280,'IN_USO',NULL);
      INSERT INTO CLIENTE VALUES ('C1','Andrea','Greco','NA101','ATTIVO');
      INSERT INTO CLIENTE VALUES ('C2','Chiara','Fontana','NA102','ATTIVO');
      INSERT INTO CLIENTE VALUES ('C3','Matteo','Conti','NA103','ATTIVO');
      INSERT INTO CLIENTE VALUES ('C4','Roberto','Marino','NA104','SOSPESO');
      INSERT INTO NOLEGGIO VALUES ('N1','EV1','C1','Z1','Z2','2026-05-01 09:00','2026-05-01 09:40',18.0,25.0);
      INSERT INTO NOLEGGIO VALUES ('N2','EV2','C1','Z2','Z1','2026-05-02 10:00','2026-05-02 10:50',25.0,35.0);
      INSERT INTO NOLEGGIO VALUES ('N3','EV1','C2','Z1','Z3','2026-05-03 11:00','2026-05-03 11:45',28.0,42.0);
      INSERT INTO NOLEGGIO VALUES ('N4','EV2','C3','Z1','Z2','2026-05-04 14:00','2026-05-04 15:00',32.0,50.0);
      INSERT INTO NOLEGGIO VALUES ('N5','EV4','C2','Z2',NULL,'2026-05-05 16:00',NULL,NULL,NULL);
      INSERT INTO NOLEGGIO VALUES ('N6','EV3','C4','Z3','Z1','2026-05-01 08:00','2026-05-01 08:20',5.0,10.0);
      INSERT INTO RICARICA VALUES ('RC1','EV3','CL3','2026-05-05 12:00',NULL,NULL);
      INSERT INTO RICARICA VALUES ('RC2','EV1','CL1','2026-05-01 11:00','2026-05-01 12:30',22.5);
      INSERT INTO SEGNALAZIONE_GUASTO VALUES ('SG1','EV2','C3','2026-05-04','ALTA','Freni rumorosi','N');
      INSERT INTO SEGNALAZIONE_GUASTO VALUES ('SG2','EV1','C1','2026-05-02','BASSA','Graffio paraurti','N');
      INSERT INTO SEGNALAZIONE_GUASTO VALUES ('SG3','EV3','C2','2026-05-03','ALTA','Batteria scarica','S');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: 'AR: Veicoli partiti dal Centro Storico senza guasti ALTA e km totali percorsi',
        prompt:
          'Scrivere un\'interrogazione in Algebra Relazionale che restituisca Targa, Modello e chilometraggio totale percorso (somma di KmPercorsi su tutti i noleggi conclusi) dei veicoli che sono stati noleggiati almeno una volta da un cliente con StatoAccount = \'ATTIVO\' partendo dalla zona con NomeZona = \'Centro Storico\', ma che non hanno mai ricevuto nessuna segnalazione di guasto con Gravita = \'ALTA\'. Commentare ogni passaggio.',
        patterns: ['Logica negata (\\)', 'Aggregazione ℱ_{SUM} con ρ + join finale'],
        rubric: [
          { label: 'Individuazione VeicoliCentro (join NOLEGGIO, ZONA_URBANA, CLIENTE con filtri)', points: 2.5 },
          { label: 'Individuazione VeicoliGuastoAlto (Gravita=\'ALTA\') e differenza \\', points: 2.5 },
          { label: 'Calcolo KmTotali con (Targa) ℱ_{SUM(KmPercorsi)} + ρ + join finale con VEICOLO', points: 3 },
        ],
        solution: `\`\`\`text
-- 1) Seleziono la zona Centro Storico e i clienti con account ATTIVO
ZonaCentro ← π_{CodZona}(σ_{NomeZona = 'Centro Storico'}(ZONA_URBANA))
CliAttivi ← π_{IdCliente}(σ_{StatoAccount = 'ATTIVO'}(CLIENTE))

-- 2) Veicoli noleggiati almeno una volta da un cliente attivo partendo dal Centro Storico
VeicCentro ← π_{Targa}(
    (NOLEGGIO ⋈_{NOLEGGIO.CodZonaPartenza = ZonaCentro.CodZona} ZonaCentro)
    ⋈_{NOLEGGIO.IdCliente = CliAttivi.IdCliente} CliAttivi
)

-- 3) Veicoli con almeno una segnalazione di guasto di gravita ALTA
VeicGuastoAlto ← π_{Targa}(σ_{Gravita = 'ALTA'}(SEGNALAZIONE_GUASTO))

-- 4) Differenza: veicoli idonei senza guasti ALTA
VeicFiltrati ← VeicCentro \\ VeicGuastoAlto

-- 5) Somma dei KmPercorsi sui noleggi conclusi per ciascun veicolo (NULL conta 0 in SUM)
NolConclusi ← σ_{DataOraFine IS NOT NULL}(NOLEGGIO)
KmPerVeicolo ← ρ_{KmPerVeicolo(Targa, KmTotali)}(
    (Targa) ℱ_{SUM(KmPercorsi)}(NolConclusi)
)

-- 6) Risultato finale con Targa, Modello e KmTotali
Ris ← π_{Targa, Modello, KmTotali}(
    (VEICOLO ⋈_{VEICOLO.Targa = VeicFiltrati.Targa} VeicFiltrati)
    ⋈_{VEICOLO.Targa = KmPerVeicolo.Targa} KmPerVeicolo
)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: 'SQL: Clienti attivi sopra spesa media senza guasti ALTA non risolti',
        prompt:
          'Scrivere un\'interrogazione SQL che restituisca IdCliente, Nome, Cognome, numero di noleggi conclusi (DataOraFine valorizzata) e spesa complessiva per i clienti con StatoAccount = \'ATTIVO\' la cui spesa totale sui noleggi conclusi è strettamente superiore alla media delle spese totali di tutti i clienti con almeno un noleggio concluso, e che non hanno alcuna segnalazione di guasto con Gravita = \'ALTA\' e Risolta = \'N\'.',
        patterns: ['CREATE VIEW + confronto con AVG globale', 'NOT EXISTS anti-trappola NULL'],
        referenceSql: `CREATE VIEW SpeseClienti AS
SELECT N.IdCliente, COUNT(*) AS NumNoleggi, SUM(N.CostoTotale) AS SpesaTotale
FROM NOLEGGIO AS N
WHERE N.DataOraFine IS NOT NULL
GROUP BY N.IdCliente;

SELECT C.IdCliente, C.Nome, C.Cognome, SC.NumNoleggi, SC.SpesaTotale
FROM CLIENTE AS C
JOIN SpeseClienti AS SC ON C.IdCliente = SC.IdCliente
WHERE C.StatoAccount = 'ATTIVO'
  AND SC.SpesaTotale > (
      SELECT AVG(SC2.SpesaTotale)
      FROM SpeseClienti AS SC2
  )
  AND NOT EXISTS (
      SELECT 1
      FROM SEGNALAZIONE_GUASTO AS SG
      WHERE SG.IdCliente = C.IdCliente
        AND SG.Gravita = 'ALTA'
        AND SG.Risolta = 'N'
  );`,
        rubric: [
          { label: 'CREATE VIEW SpeseClienti filtrata su DataOraFine IS NOT NULL con COUNT(*) e SUM(CostoTotale)', points: 3 },
          { label: 'Confronto SC.SpesaTotale > (SELECT AVG(SC2.SpesaTotale) FROM SpeseClienti AS SC2)', points: 2.5 },
          { label: 'Filtro StatoAccount = \'ATTIVO\' e NOT EXISTS su SEGNALAZIONE_GUASTO (ALTA, N)', points: 2.5 },
        ],
        solution: `\`\`\`sql
CREATE VIEW SpeseClienti AS
SELECT N.IdCliente, COUNT(*) AS NumNoleggi, SUM(N.CostoTotale) AS SpesaTotale
FROM NOLEGGIO AS N
WHERE N.DataOraFine IS NOT NULL
GROUP BY N.IdCliente;

SELECT C.IdCliente, C.Nome, C.Cognome, SC.NumNoleggi, SC.SpesaTotale
FROM CLIENTE AS C
JOIN SpeseClienti AS SC ON C.IdCliente = SC.IdCliente
WHERE C.StatoAccount = 'ATTIVO'
  AND SC.SpesaTotale > (
      SELECT AVG(SC2.SpesaTotale)
      FROM SpeseClienti AS SC2
  )
  AND NOT EXISTS (
      SELECT 1
      FROM SEGNALAZIONE_GUASTO AS SG
      WHERE SG.IdCliente = C.IdCliente
        AND SG.Gravita = 'ALTA'
        AND SG.Risolta = 'N'
  );
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: 'Vincoli: Batteria 0..100, Chiusura noleggio, Unico aperto per cliente, FK colonnina, Sospeso',
        prompt:
          'Codificare nel modo più adeguato i seguenti vincoli specificandone la tipologia:\n1. La percentuale di batteria (BatteriaPct) di un veicolo deve essere compresa tra 0 e 100.\n2. Se DataOraFine di un noleggio è valorizzata, allora devono essere valorizzati anche CodZonaArrivo e CostoTotale, e DataOraFine deve essere maggiore o uguale a DataOraInizio.\n3. Uno stesso cliente non può avere contemporaneamente due noleggi ancora aperti (DataOraFine nulla).\n4. Ogni ricarica deve riferirsi a una colonnina registrata in COLONNINA.\n5. Un cliente con StatoAccount = \'SOSPESO\' non può avere alcun noleggio attualmente aperto.',
        patterns: ['Dominio intervallo', 'Ennupla implicazione con IS NULL', 'Intrarelazionale ASSERTION', 'Interrelazionale FK', 'Interrelazionale ASSERTION'],
        rubric: [
          { label: '1. DOMINIO: CHECK (BatteriaPct >= 0 AND BatteriaPct <= 100)', points: 1 },
          { label: '2. ENNUPLA: CHECK (DataOraFine IS NULL OR (CodZonaArrivo IS NOT NULL AND CostoTotale IS NOT NULL AND DataOraFine >= DataOraInizio))', points: 1.5 },
          { label: '3. INTRARELAZIONALE: CREATE ASSERTION NOT EXISTS (due noleggi aperti per stesso IdCliente)', points: 1.5 },
          { label: '4. INTERRELAZIONALE: FK RICARICA.CodColonnina → COLONNINA(CodColonnina)', points: 1 },
          { label: '5. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (cliente SOSPESO con noleggio aperto)', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO**
\`\`\`sql
-- 1) Tipologia: Vincolo di DOMINIO
ALTER TABLE VEICOLO
ADD CONSTRAINT chk_batteria_range CHECK (BatteriaPct >= 0 AND BatteriaPct <= 100);
\`\`\`

2. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
-- 2) Tipologia: Vincolo di ENNUPLA
ALTER TABLE NOLEGGIO
ADD CONSTRAINT chk_chiusura_noleggio CHECK (
    (DataOraFine IS NULL)
    OR (CodZonaArrivo IS NOT NULL AND CostoTotale IS NOT NULL AND DataOraFine >= DataOraInizio)
);
\`\`\`

3. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
-- 3) Tipologia: Vincolo INTRARELAZIONALE
CREATE ASSERTION chk_cliente_unico_noleggio
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM NOLEGGIO AS N1
        JOIN NOLEGGIO AS N2 ON N1.IdCliente = N2.IdCliente
        WHERE N1.IdNoleggio <> N2.IdNoleggio
          AND N1.DataOraFine IS NULL
          AND N2.DataOraFine IS NULL
    )
);
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- 4) Tipologia: Vincolo INTERRELAZIONALE
ALTER TABLE RICARICA
ADD CONSTRAINT fk_ricarica_colonnina FOREIGN KEY (CodColonnina) REFERENCES COLONNINA(CodColonnina);
\`\`\`

5. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- 5) Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_sospeso_no_noleggio
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM NOLEGGIO AS N
        JOIN CLIENTE AS C ON N.IdCliente = C.IdCliente
        WHERE C.StatoAccount = 'SOSPESO'
          AND N.DataOraFine IS NULL
    )
);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: 'Ristrutturazione UML: MezzoElettrico (Auto/Scooter, Strat. 3) + Utente (parziale/disgiunta, Strat. 2)',
        prompt:
          'Dato il diagramma concettuale UML riportato:\n- Effettuare la ristrutturazione (disegno, motivazione dettagliata delle strategie e dei vincoli residui) [5 punti];\n- Tradurre lo schema ristrutturato nel modello logico relazionale con PK e FK [3 punti].',
        patterns: ['Doppia gerarchia (Strat. 3 + Strat. 2)', 'Parziale/disgiunta con enum + NULL/NOT NULL', 'Association Class Intervento'],
        umlSpec: {
          summary:
            'Mezzo_Elettrico(+Targa, +AnnoImmatricolazione, +AutonomiaKm) ← {totale, disgiunta} Auto_Elettrica(+NumPosti, +CapacitaBagagliaio) e Scooter_Elettrico(+CaschiInclusi, +PotenzaW); Stazione_Ricarica(+CodStazione, +Indirizzo, +PotenzaMax) 1 — 0..* Mezzo_Elettrico (staziona_in); Officina(+PartitaIVA, +RagioneSociale, +Indirizzo) 0..* — 0..* Mezzo_Elettrico con Association Class Intervento(+DataIntervento, +Costo, +Esito); Accessorio(+CodiceAcc, +Descrizione) 0..* — 0..* Auto_Elettrica (equipaggiata_con); Utente(+CF, +Nome, +Cognome) ← {parziale, disgiunta} Utente_Privato(+NumPatente) e Utente_Aziendale(+PartitaIVA, +RagioneSociale); Utente 0..* — 0..* Mezzo_Elettrico (utilizza).',
          originalMermaid: `classDiagram
  class Mezzo_Elettrico {
    +Targa
    +AnnoImmatricolazione
    +AutonomiaKm
  }
  class Auto_Elettrica {
    +NumPosti
    +CapacitaBagagliaio
  }
  class Scooter_Elettrico {
    +CaschiInclusi
    +PotenzaW
  }
  class Stazione_Ricarica {
    +CodStazione
    +Indirizzo
    +PotenzaMax
  }
  class Officina {
    +PartitaIVA
    +RagioneSociale
    +Indirizzo
  }
  class Intervento {
    +DataIntervento
    +Costo
    +Esito
  }
  class Accessorio {
    +CodiceAcc
    +Descrizione
  }
  class Utente {
    +CF
    +Nome
    +Cognome
  }
  class Utente_Privato {
    +NumPatente
  }
  class Utente_Aziendale {
    +PartitaIVA
    +RagioneSociale
  }
  Mezzo_Elettrico <|-- Auto_Elettrica
  Mezzo_Elettrico <|-- Scooter_Elettrico
  Utente <|-- Utente_Privato
  Utente <|-- Utente_Aziendale
  Stazione_Ricarica "1" -- "0..*" Mezzo_Elettrico : staziona_in
  Officina "0..*" -- "0..*" Mezzo_Elettrico : ripara
  Officina .. Intervento
  Auto_Elettrica "0..*" -- "0..*" Accessorio : equipaggiata_con
  Utente "0..*" -- "0..*" Mezzo_Elettrico : utilizza`,
          referenceMermaid: `classDiagram
  class Mezzo_Elettrico {
    +Targa PK
    +AnnoImmatricolazione
    +AutonomiaKm
  }
  class Auto_Elettrica {
    +Targa PK_FK
    +NumPosti
    +CapacitaBagagliaio
  }
  class Scooter_Elettrico {
    +Targa PK_FK
    +CaschiInclusi
    +PotenzaW
  }
  class Stazione_Ricarica {
    +CodStazione PK
    +Indirizzo
    +PotenzaMax
  }
  class Officina {
    +PartitaIVA PK
    +RagioneSociale
    +Indirizzo
  }
  class Intervento {
    +PartitaIVA PK_FK
    +Targa PK_FK
    +DataIntervento PK
    +Costo
    +Esito
  }
  class Accessorio {
    +CodiceAcc PK
    +Descrizione
  }
  class Utente {
    +CF PK
    +Nome
    +Cognome
    +TipoUtente
    +NumPatente_0_1
    +PartitaIVA_0_1
    +RagioneSociale_0_1
  }
  Mezzo_Elettrico "1" -- "0..1" Auto_Elettrica : is_auto
  Mezzo_Elettrico "1" -- "0..1" Scooter_Elettrico : is_scooter
  Stazione_Ricarica "1" -- "0..*" Mezzo_Elettrico : staziona_in
  Officina "1" -- "0..*" Intervento : esegue
  Mezzo_Elettrico "1" -- "0..*" Intervento : subisce
  Auto_Elettrica "0..*" -- "0..*" Accessorio : equipaggiata_con
  Utente "0..*" -- "0..*" Mezzo_Elettrico : utilizza`,
          mnCount: 3,
          minTablesHint: 9,
          hierarchies: [
            {
              id: 'h_mezzo',
              parent: 'Mezzo_Elettrico',
              children: ['Auto_Elettrica', 'Scooter_Elettrico'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) preserva uniche le associazioni staziona_in, Intervento e utilizza su Mezzo_Elettrico, mantenendo equipaggiata_con solo su Auto_Elettrica.',
            },
            {
              id: 'h_utente',
              parent: 'Utente',
              children: ['Utente_Privato', 'Utente_Aziendale'],
              recommendedKind: 'parziale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Strategia 1 è VIETATA perché parziale! Strategia 2 con TipoUtente (\'PRIVATO\'|\'AZIENDALE\'|\'BASE\') e vincoli NULL/NOT NULL evita 2 tabelle piccole.',
            },
          ],
        },
        rubric: [
          { label: 'Gerarchia Mezzo_Elettrico: Strategia 3 + vincoli di totalità e disgiunzione', points: 2.5 },
          { label: 'Gerarchia Utente {parziale/disgiunta}: esclusione Strat. 1, adozione Strategia 2 + enum + vincoli NULL/NOT NULL', points: 2.5 },
          { label: 'Reificazione Intervento (con DataIntervento in PK) + ponti M:N + schema logico coerente con tutte le FK', points: 3 },
        ],
        solution: `### 1. Motivazione della Ristrutturazione
- **Gerarchia 1 — \`Mezzo_Elettrico ← {totale, disgiunta} (Auto_Elettrica, Scooter_Elettrico)\`**: si adotta la **Strategia 3 (associazioni \`1\` — \`0..1\`)** per preservare uniche le tre associazioni del padre (\`staziona_in\`, \`ripara/Intervento\`, \`utilizza\`) mantenendo l'associazione M:N \`equipaggiata_con\` confinata su \`Auto_Elettrica\`.
  - *Vincolo residuo*: ogni \`Mezzo_Elettrico\` deve partecipare esattamente a **una** tra \`is_auto\` e \`is_scooter\` (totalità e disgiunzione).
- **Gerarchia 2 — \`Utente ← {parziale, disgiunta} (Utente_Privato, Utente_Aziendale)\`**: la Strategia 1 è **vietata** (gerarchia parziale). Poiché i figli hanno pochissimi attributi e nessuna associazione propria, si applica la **Strategia 2 (accorpamento sul padre)** con attributo discriminante \`TipoUtente\` (\`<<enum>>: 'PRIVATO' | 'AZIENDALE' | 'BASE'\`, dove \`'BASE'\` rappresenta utenti generici) e attributi opzionali \`[0..1]\` \`NumPatente\`, \`PartitaIVA\`, \`RagioneSociale\`.
  - *Vincoli residui obbligatori*:
    - \`TipoUtente = 'PRIVATO'\` ⇒ \`NumPatente IS NOT NULL AND PartitaIVA IS NULL AND RagioneSociale IS NULL\`.
    - \`TipoUtente = 'AZIENDALE'\` ⇒ \`PartitaIVA IS NOT NULL AND RagioneSociale IS NOT NULL AND NumPatente IS NULL\`.
    - \`TipoUtente = 'BASE'\` ⇒ \`NumPatente IS NULL AND PartitaIVA IS NULL AND RagioneSociale IS NULL\`.
- **Reificazione \`Intervento\` e M:N**: la stessa officina può riparare lo stesso mezzo in date diverse, perciò \`DataIntervento\` entra nella PK composta \`(PartitaIVA, Targa, DataIntervento)\`.

### 2. Schema Logico Relazionale
- \`STAZIONE_RICARICA(__CodStazione__, Indirizzo, PotenzaMax)\`
- \`MEZZO_ELETTRICO(__Targa__, AnnoImmatricolazione, AutonomiaKm, CodStazione)\`
- \`AUTO_ELETTRICA(__Targa__, NumPosti, CapacitaBagagliaio)\`
- \`SCOOTER_ELETTRICO(__Targa__, CaschiInclusi, PotenzaW)\`
- \`OFFICINA(__PartitaIVA__, RagioneSociale, Indirizzo)\`
- \`INTERVENTO(__PartitaIVA, Targa, DataIntervento__, Costo, Esito)\`
- \`ACCESSORIO(__CodiceAcc__, Descrizione)\`
- \`UTENTE(__CF__, Nome, Cognome, TipoUtente, NumPatente*, PartitaIVA*, RagioneSociale*)\`
- \`EQUIPAGGIATA_CON(__Targa, CodiceAcc__)\`
- \`UTILIZZA(__CF, Targa__)\`

**Chiavi Esterne (FK)**:
- FK: \`MEZZO_ELETTRICO.CodStazione → STAZIONE_RICARICA.CodStazione\`
- FK: \`AUTO_ELETTRICA.Targa → MEZZO_ELETTRICO.Targa\`
- FK: \`SCOOTER_ELETTRICO.Targa → MEZZO_ELETTRICO.Targa\`
- FK: \`INTERVENTO.PartitaIVA → OFFICINA.PartitaIVA\`, \`INTERVENTO.Targa → MEZZO_ELETTRICO.Targa\`
- FK: \`EQUIPAGGIATA_CON.Targa → AUTO_ELETTRICA.Targa\`, \`EQUIPAGGIATA_CON.CodiceAcc → ACCESSORIO.CodiceAcc\`
- FK: \`UTILIZZA.CF → UTENTE.CF\`, \`UTILIZZA.Targa → MEZZO_ELETTRICO.Targa\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 7,
        title: 'Trigger 1: blocco apertura noleggio se cliente non ATTIVO o veicolo non idoneo (<15% batteria)',
        hasAllowedFuncsBox: true,
        prompt:
          'Si implementi un trigger Oracle PL/SQL che impedisca l\'inserimento di un nuovo noleggio in NOLEGGIO se il cliente non ha StatoAccount = \'ATTIVO\', oppure se il veicolo assegnato non ha StatoVeicolo = \'DISPONIBILE\' o presenta una percentuale di batteria BatteriaPct inferiore al 15%. In caso di successo, il trigger imposti anche DataOraInizio a SYSDATE qualora sia NULL.',
        patterns: ['Trigger BEFORE INSERT validazione + default SYSDATE', 'Lookup CLIENTE e VEICOLO', 'RAISE_APPLICATION_ERROR'],
        rubric: [
          { label: 'BEFORE INSERT ON NOLEGGIO FOR EACH ROW', points: 1.5 },
          { label: 'Controllo CLIENTE.StatoAccount = \'ATTIVO\' + RAISE_APPLICATION_ERROR', points: 2 },
          { label: 'Controllo VEICOLO.StatoVeicolo = \'DISPONIBILE\' e BatteriaPct >= 15 + default :NEW.DataOraInizio := SYSDATE', points: 3.5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_apertura_noleggio
BEFORE INSERT ON NOLEGGIO
FOR EACH ROW
DECLARE
    v_account CLIENTE.StatoAccount%TYPE;
    v_stato   VEICOLO.StatoVeicolo%TYPE;
    v_batt    VEICOLO.BatteriaPct%TYPE;
BEGIN
    SELECT StatoAccount
    INTO v_account
    FROM CLIENTE
    WHERE IdCliente = :NEW.IdCliente;

    IF v_account <> 'ATTIVO' THEN
        RAISE_APPLICATION_ERROR(-20001, 'Noleggio negato: account cliente non attivo.');
    END IF;

    SELECT StatoVeicolo, BatteriaPct
    INTO v_stato, v_batt
    FROM VEICOLO
    WHERE Targa = :NEW.Targa;

    IF v_stato <> 'DISPONIBILE' OR v_batt < 15 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Noleggio negato: veicolo non disponibile o batteria sotto il 15%.');
    END IF;

    IF :NEW.DataOraInizio IS NULL THEN
        :NEW.DataOraInizio := SYSDATE;
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 12,
        title: 'Trigger 2 complesso: chiusura noleggio, capienza zona arrivo con alternative e stato veicolo',
        hasAllowedFuncsBox: true,
        prompt:
          'Si implementi un trigger Oracle PL/SQL attivato alla chiusura di un noleggio (quando DataOraFine passa da NULL a un valore non NULL) che esegua in ordine:\n1. Verifichi che CodZonaArrivo sia valorizzato e che DataOraFine >= DataOraInizio; altrimenti blocchi con errore.\n2. Verifichi che nella zona di arrivo il numero di veicoli attualmente parcheggiati (VEICOLO.CodZonaAttuale = :NEW.CodZonaArrivo) sia strettamente inferiore a CapienzaStalli. Se la zona è piena, stampi tramite cursore e DBMS_OUTPUT.PUT_LINE le zone alternative dello stesso Quartiere con almeno uno stallo libero (CodZona, NomeZona) e blocchi con errore.\n3. Se tutto è valido, calcoli CostoTotale := NVL(:NEW.KmPercorsi, 0) * 0.35 + 2 qualora CostoTotale sia NULL, aggiorni CodZonaAttuale del veicolo a :NEW.CodZonaArrivo e imposti StatoVeicolo = \'IN_CARICA\' se BatteriaPct < 20, altrimenti \'DISPONIBILE\'.',
        patterns: ['Trigger BEFORE UPDATE OF DataOraFine multi-step', 'Cursore zone alternative + DBMS_OUTPUT + RAISE_APPLICATION_ERROR', 'Calcolo :NEW.CostoTotale con NVL + UPDATE VEICOLO'],
        rubric: [
          { label: 'BEFORE UPDATE OF DataOraFine ON NOLEGGIO FOR EACH ROW WHEN (OLD.DataOraFine IS NULL AND NEW.DataOraFine IS NOT NULL)', points: 2 },
          { label: 'Controllo 1: CodZonaArrivo IS NULL OR DataOraFine < DataOraInizio', points: 2 },
          { label: 'Controllo 2: capienza stalli + cursore esplicito zone alternative stesso Quartiere + DBMS_OUTPUT + RAISE_APPLICATION_ERROR', points: 4.5 },
          { label: 'Calcolo :NEW.CostoTotale con NVL + UPDATE VEICOLO (CodZonaAttuale e StatoVeicolo in base a BatteriaPct)', points: 3.5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_chiusura_noleggio
BEFORE UPDATE OF DataOraFine ON NOLEGGIO
FOR EACH ROW
WHEN (OLD.DataOraFine IS NULL AND NEW.DataOraFine IS NOT NULL)
DECLARE
    v_quartiere  ZONA_URBANA.Quartiere%TYPE;
    v_capienza   ZONA_URBANA.CapienzaStalli%TYPE;
    v_occupati   INTEGER := 0;
    v_batt       VEICOLO.BatteriaPct%TYPE;
    v_nuovo_st   VEICOLO.StatoVeicolo%TYPE;

    CURSOR c_alt (p_quart ZONA_URBANA.Quartiere%TYPE) IS
        SELECT Z.CodZona, Z.NomeZona
        FROM ZONA_URBANA Z
        WHERE Z.Quartiere = p_quart
          AND Z.CodZona <> :NEW.CodZonaArrivo
          AND (
              SELECT COUNT(*)
              FROM VEICOLO V
              WHERE V.CodZonaAttuale = Z.CodZona
          ) < Z.CapienzaStalli;

    v_alt c_alt%ROWTYPE;
BEGIN
    IF :NEW.CodZonaArrivo IS NULL OR :NEW.DataOraFine < :NEW.DataOraInizio THEN
        RAISE_APPLICATION_ERROR(-20003, 'Dati di chiusura non validi: zona arrivo assente o data fine precedente a inizio.');
    END IF;

    SELECT Quartiere, CapienzaStalli
    INTO v_quartiere, v_capienza
    FROM ZONA_URBANA
    WHERE CodZona = :NEW.CodZonaArrivo;

    SELECT COUNT(*)
    INTO v_occupati
    FROM VEICOLO
    WHERE CodZonaAttuale = :NEW.CodZonaArrivo;

    IF v_occupati >= v_capienza THEN
        OPEN c_alt(v_quartiere);
        LOOP
            FETCH c_alt INTO v_alt;
            EXIT WHEN c_alt%NOTFOUND;
            DBMS_OUTPUT.PUT_LINE('Zona alternativa disponibile: ' || v_alt.CodZona || ', ' || v_alt.NomeZona);
        END LOOP;
        CLOSE c_alt;
        RAISE_APPLICATION_ERROR(-20004, 'Zona di arrivo piena: nessun stallo disponibile.');
    END IF;

    IF :NEW.CostoTotale IS NULL THEN
        :NEW.CostoTotale := NVL(:NEW.KmPercorsi, 0) * 0.35 + 2;
    END IF;

    SELECT BatteriaPct
    INTO v_batt
    FROM VEICOLO
    WHERE Targa = :NEW.Targa;

    IF v_batt < 20 THEN
        v_nuovo_st := 'IN_CARICA';
    ELSE
        v_nuovo_st := 'DISPONIBILE';
    END IF;

    UPDATE VEICOLO
    SET CodZonaAttuale = :NEW.CodZonaArrivo,
        StatoVeicolo = v_nuovo_st
    WHERE Targa = :NEW.Targa;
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
        title: 'Funzione SQL Dinamico: ricerca veicoli per modelli (#), stati (,) e batteria minima',
        hasAllowedFuncsBox: true,
        prompt:
          'Utilizzando esclusivamente SQL DINAMICO (l\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico) e le sole 7 funzioni stringa ammesse, si scriva una funzione Oracle PL/SQL che riceve in input:\n- p_modelli: parole chiave di modello separate da \'#\' (il campo Modello deve contenere ALMENO UNA delle parole; se NULL/vuoto non filtra);\n- p_stati: stati veicolo separati da \',\' (StatoVeicolo deve coincidere con uno degli stati indicati; se NULL/vuoto non filtra);\n- p_min_batt: percentuale minima di batteria (se NULL non filtra).\nLa funzione costruisce dinamicamente la query con LEFT OUTER JOIN su ZONA_URBANA per recuperare Targa, Modello, BatteriaPct, StatoVeicolo e NomeZona (usando \'IN_TRANSITO\' se il veicolo non si trova in alcuna zona) e restituisce i campi separati da \',\' e i veicoli da \';\'. Se nessun veicolo corrisponde, restituire \'Nessun veicolo trovato\'.',
        patterns: ['SQL Dinamico multi-criterio opzionale', 'Parsing \'#\' (LIKE OR) e \',\' (= OR) con sole 7 funzioni', 'SYS_REFCURSOR + LEFT OUTER JOIN + NVL'],
        rubric: [
          { label: 'Intestazione FUNCTION (soli parametri IN) + base query con LEFT OUTER JOIN e NVL', points: 2 },
          { label: 'Parsing corretto p_modelli su \'#\' (clausola OR LIKE \'%tok%\') con sole INSTR/SUBSTR/LENGTH/TRIM', points: 3.5 },
          { label: 'Parsing corretto p_stati su \',\' (clausola OR StatoVeicolo = \'tok\') + filtro numerico p_min_batt', points: 3.5 },
          { label: 'OPEN v_cur FOR v_query, FETCH, EXIT WHEN %NOTFOUND, CLOSE + RTRIM e gestione vuoto', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION cerca_veicoli_dinamico (
    p_modelli  IN VARCHAR2,
    p_stati    IN VARCHAR2,
    p_min_batt IN NUMBER
) RETURN VARCHAR2
IS
    v_str    VARCHAR2(4000);
    v_from   INTEGER;
    v_pos    INTEGER;
    v_tok    VARCHAR2(200);
    v_mod_c  VARCHAR2(4000) := '';
    v_st_c   VARCHAR2(4000) := '';
    v_query  VARCHAR2(4000);
    v_cur    SYS_REFCURSOR;
    v_targa  VEICOLO.Targa%TYPE;
    v_mod    VEICOLO.Modello%TYPE;
    v_batt   VEICOLO.BatteriaPct%TYPE;
    v_stato  VEICOLO.StatoVeicolo%TYPE;
    v_zona   VARCHAR2(100);
    v_out    VARCHAR2(32767) := '';
BEGIN
    v_query := 'SELECT V.Targa, V.Modello, V.BatteriaPct, V.StatoVeicolo, NVL(Z.NomeZona, ''IN_TRANSITO'') '
            || 'FROM VEICOLO V '
            || 'LEFT OUTER JOIN ZONA_URBANA Z ON V.CodZonaAttuale = Z.CodZona '
            || 'WHERE 1 = 1';

    IF p_modelli IS NOT NULL AND LENGTH(TRIM(p_modelli)) > 0 THEN
        v_str  := TRIM(p_modelli) || '#';
        v_from := 1;
        LOOP
            v_pos := INSTR(v_str, '#', v_from);
            EXIT WHEN v_pos = 0;
            v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
            IF LENGTH(v_tok) > 0 THEN
                IF LENGTH(v_mod_c) > 0 THEN
                    v_mod_c := v_mod_c || ' OR ';
                END IF;
                v_mod_c := v_mod_c || 'V.Modello LIKE ''%' || v_tok || '%''';
            END IF;
            v_from := v_pos + 1;
        END LOOP;
        IF LENGTH(v_mod_c) > 0 THEN
            v_query := v_query || ' AND (' || v_mod_c || ')';
        END IF;
    END IF;

    IF p_stati IS NOT NULL AND LENGTH(TRIM(p_stati)) > 0 THEN
        v_str  := TRIM(p_stati) || ',';
        v_from := 1;
        LOOP
            v_pos := INSTR(v_str, ',', v_from);
            EXIT WHEN v_pos = 0;
            v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
            IF LENGTH(v_tok) > 0 THEN
                IF LENGTH(v_st_c) > 0 THEN
                    v_st_c := v_st_c || ' OR ';
                END IF;
                v_st_c := v_st_c || 'V.StatoVeicolo = ''' || v_tok || '''';
            END IF;
            v_from := v_pos + 1;
        END LOOP;
        IF LENGTH(v_st_c) > 0 THEN
            v_query := v_query || ' AND (' || v_st_c || ')';
        END IF;
    END IF;

    IF p_min_batt IS NOT NULL THEN
        v_query := v_query || ' AND V.BatteriaPct >= ' || p_min_batt;
    END IF;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_targa, v_mod, v_batt, v_stato, v_zona;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_targa || ',' || v_mod || ',' || v_batt || ','
              || v_stato || ',' || v_zona || ';';
    END LOOP;
    CLOSE v_cur;

    IF LENGTH(v_out) = 0 THEN
        RETURN 'Nessun veicolo trovato';
    END IF;

    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
    ],
  },
];
