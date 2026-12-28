// Dataset strutturato delle prove scritte 2024–2026 (7 cartelle / 6 prove uniche)
// Include schemi esatti, dataset SQLite per Sandbox SQL, UML scan & spec, rubriche e soluzioni 100% stile Sangiovanni.

export const EXAMS_2024_2026 = [
  {
    id: '09-01-2024',
    folder: '09-01-2024',
    title: '9 Gennaio 2024 — Ospedale e Ricoveri',
    realDate: '9 Gennaio 2024',
    format: 'SDOPPIATO_4H',
    durationMinutes: 240,
    domainName: 'Ospedali, Ricoveri e Accertamenti',
    domainSummary:
      'PAZIENTE(CF, Nome, Cognome, Indirizzo, Telefono), STRUTTURA(CodStruttura, Nome, Indirizzo), RICOVERO(CodiceR, CodStruttura, DataI, DataF parziale, CF), ACCERTAMENTO(CodiceA, Nome, Descrizione, Costo), ACCERTAMENTO_EFFETTUATO(CodiceA, CodiceR, Data, Esito parziale).',
    schema: [
      { name: 'PAZIENTE', columns: [{ name: 'CF', pk: true }, { name: 'Nome' }, { name: 'Cognome' }, { name: 'Indirizzo' }, { name: 'Telefono' }] },
      { name: 'STRUTTURA', columns: [{ name: 'CodStruttura', pk: true }, { name: 'Nome' }, { name: 'Indirizzo' }] },
      { name: 'RICOVERO', columns: [{ name: 'CodiceR', pk: true }, { name: 'CodStruttura', fk: 'STRUTTURA.CodStruttura' }, { name: 'DataI' }, { name: 'DataF', nullable: true }, { name: 'CF', fk: 'PAZIENTE.CF' }] },
      { name: 'ACCERTAMENTO', columns: [{ name: 'CodiceA', pk: true }, { name: 'Nome' }, { name: 'Descrizione' }, { name: 'Costo' }] },
      { name: 'ACCERTAMENTO_EFFETTUATO', columns: [{ name: 'CodiceA', pk: true, fk: 'ACCERTAMENTO.CodiceA' }, { name: 'CodiceR', pk: true, fk: 'RICOVERO.CodiceR' }, { name: 'Data', pk: true }, { name: 'Esito', nullable: true }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE PAZIENTE (CF TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Indirizzo TEXT, Telefono TEXT);
      CREATE TABLE STRUTTURA (CodStruttura TEXT PRIMARY KEY, Nome TEXT, Indirizzo TEXT);
      CREATE TABLE RICOVERO (CodiceR TEXT PRIMARY KEY, CodStruttura TEXT, DataI TEXT, DataF TEXT, CF TEXT);
      CREATE TABLE ACCERTAMENTO (CodiceA TEXT PRIMARY KEY, Nome TEXT, Descrizione TEXT, Costo REAL);
      CREATE TABLE ACCERTAMENTO_EFFETTUATO (CodiceA TEXT, CodiceR TEXT, Data TEXT, Esito TEXT, PRIMARY KEY(CodiceA, CodiceR, Data));
      INSERT INTO PAZIENTE VALUES ('CF1','Luca','Rossi','Via A','111'),('CF2','Maria','Bianchi','Via B','222'),('CF3','Paolo','Verdi','Via C','333');
      INSERT INTO STRUTTURA VALUES ('S1','Cardarelli','Napoli'),('S2','Policlinico','Napoli');
      INSERT INTO RICOVERO VALUES ('R1','S1','2023-01-10','2023-01-20','CF1');
      INSERT INTO RICOVERO VALUES ('R2','S2','2023-09-05','2023-09-12','CF1');
      INSERT INTO RICOVERO VALUES ('R3','S1','2023-11-01',NULL,'CF2');
      INSERT INTO RICOVERO VALUES ('R4','S2','2023-12-01',NULL,'CF3');
      INSERT INTO ACCERTAMENTO VALUES ('A1','ECG','Elettrocardiogramma',50),('A2','TAC','Tomografia',180),('A3','RX','Radiografia',70);
      INSERT INTO ACCERTAMENTO_EFFETTUATO VALUES ('A1','R1','2023-01-12','OK'),('A2','R2','2023-09-06','OK'),('A3','R2','2023-09-07','OK');
      INSERT INTO ACCERTAMENTO_EFFETTUATO VALUES ('A1','R3','2023-11-02','OK'),('A1','R3','2023-11-05','OK');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: 'AR: Accertamenti sostenuti almeno 2 volte nello stesso ricovero',
        prompt: 'Fornisca Nome e Cognome dei pazienti e la Descrizione degli accertamenti sostenuti almeno due volte nell\'ambito di uno stesso ricovero.',
        patterns: ['Almeno 2 nello stesso gruppo', 'Self-Join (Data <> Data2) o ℱ_{COUNT} >= 2'],
        rubric: [
          { label: 'Self-join su ACCERTAMENTO_EFFETTUATO con CodiceA=CodiceA2 AND CodiceR=CodiceR2 AND Data<>Data2', points: 4 },
          { label: 'Disambiguazione omonimia Nome (PAZIENTE.Nome vs ACCERTAMENTO.Nome) + join finale', points: 4 },
        ],
        solution: `\`\`\`text
-- 1) Self-join per trovare (CodiceA, CodiceR) ripetuti in almeno 2 date distinte
AE2 ← ρ_{CodiceA2, CodiceR2, Data2, Esito2 ← CodiceA, CodiceR, Data, Esito}(ACCERTAMENTO_EFFETTUATO)
AlmenoDue ← π_{CodiceA, CodiceR}(
    ACCERTAMENTO_EFFETTUATO ⋈_{CodiceA = CodiceA2 AND CodiceR = CodiceR2 AND Data <> Data2} AE2
)

-- 2) Rinomino ACCERTAMENTO.Nome per evitare conflitto con PAZIENTE.Nome
AccR ← ρ_{NomeAcc ← Nome}(ACCERTAMENTO)
PazRic ← π_{CodiceR, Nome, Cognome}(PAZIENTE ⋈_{PAZIENTE.CF = RICOVERO.CF} RICOVERO)

-- 3) Risultato finale
Ris ← π_{Nome, Cognome, Descrizione}(
    (AlmenoDue ⋈_{AlmenoDue.CodiceR = PazRic.CodiceR} PazRic)
    ⋈_{AlmenoDue.CodiceA = AccR.CodiceA} AccR
)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 9,
        title: 'SQL: Costi accertamenti nell\'ultimo ricovero di ciascun paziente',
        prompt: 'Scrivere una interrogazione SQL che fornisca Nome e Cognome dei pazienti, il Nome della struttura e l\'ammontare totale dei costi relativi agli accertamenti a cui si sono sottoposti nel loro ULTIMO ricovero.',
        patterns: ['Ultimo evento per entità (MAX DataI correlato)', 'CREATE VIEW + LEFT OUTER JOIN'],
        referenceSql: `CREATE VIEW UltimoRicovero AS
SELECT R.CodiceR, R.CF, R.CodStruttura
FROM RICOVERO AS R
WHERE R.DataI = (
    SELECT MAX(R2.DataI)
    FROM RICOVERO AS R2
    WHERE R2.CF = R.CF
);

SELECT P.Nome, P.Cognome, S.Nome AS NomeStruttura, SUM(A.Costo) AS CostoTotale
FROM UltimoRicovero AS U
JOIN PAZIENTE AS P ON U.CF = P.CF
JOIN STRUTTURA AS S ON U.CodStruttura = S.CodStruttura
LEFT OUTER JOIN ACCERTAMENTO_EFFETTUATO AS AE ON U.CodiceR = AE.CodiceR
LEFT OUTER JOIN ACCERTAMENTO AS A ON AE.CodiceA = A.CodiceA
GROUP BY P.CF, P.Nome, P.Cognome, S.CodStruttura, S.Nome;`,
        rubric: [
          { label: 'Vista/subquery UltimoRicovero con MAX(DataI) correlato su CF', points: 4 },
          { label: 'LEFT OUTER JOIN con ACCERTAMENTO_EFFETTUATO e ACCERTAMENTO + SUM(Costo)', points: 3 },
          { label: 'GROUP BY coerente con tutti gli attributi non aggregati della SELECT', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE VIEW UltimoRicovero AS
SELECT R.CodiceR, R.CF, R.CodStruttura
FROM RICOVERO AS R
WHERE R.DataI = (
    SELECT MAX(R2.DataI)
    FROM RICOVERO AS R2
    WHERE R2.CF = R.CF
);

SELECT P.Nome, P.Cognome, S.Nome AS NomeStruttura, SUM(A.Costo) AS CostoTotale
FROM UltimoRicovero AS U
JOIN PAZIENTE AS P ON U.CF = P.CF
JOIN STRUTTURA AS S ON U.CodStruttura = S.CodStruttura
LEFT OUTER JOIN ACCERTAMENTO_EFFETTUATO AS AE ON U.CodiceR = AE.CodiceR
LEFT OUTER JOIN ACCERTAMENTO AS A ON AE.CodiceA = A.CodiceA
GROUP BY P.CF, P.Nome, P.Cognome, S.CodStruttura, S.Nome;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: 'Vincoli: FK ricovero, DataF >= DataI, unica struttura, data accertamento >= DataI',
        prompt:
          'Si implementino nel modo più adeguato i seguenti vincoli (specificandone la tipologia):\n1. Un accertamento effettuato deve fare riferimento ad un ricovero esistente.\n2. La data di fine ricovero non può essere precedente alla data di inizio.\n3. Non può esistere un ricovero effettuato in due strutture diverse.\n4. Un accertamento non può essere effettuato in una data precedente a quella di inizio ricovero.',
        patterns: ['FK (Interrelazionale)', 'Ennupla date con NULL', 'PK (Intrarelazionale)', 'Assertion cross-tabella'],
        rubric: [
          { label: '1. INTERRELAZIONALE + FK CodiceR → RICOVERO(CodiceR)', points: 1.5 },
          { label: '2. ENNUPLA + CHECK (DataF IS NULL OR DataF >= DataI)', points: 1.5 },
          { label: '3. INTRARELAZIONALE + PRIMARY KEY (CodiceR)', points: 1.5 },
          { label: '4. INTERRELAZIONALE + CREATE ASSERTION NOT EXISTS (AE.Data < R.DataI)', points: 2.5 },
        ],
        solution: `1. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
ALTER TABLE ACCERTAMENTO_EFFETTUATO ADD CONSTRAINT fk_ae_ric FOREIGN KEY (CodiceR) REFERENCES RICOVERO(CodiceR);
\`\`\`
2. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
ALTER TABLE RICOVERO ADD CONSTRAINT chk_date_ric CHECK (DataF IS NULL OR DataF >= DataI);
\`\`\`
3. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
ALTER TABLE RICOVERO ADD CONSTRAINT pk_ric PRIMARY KEY (CodiceR);
\`\`\`
4. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
CREATE ASSERTION chk_data_acc
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM ACCERTAMENTO_EFFETTUATO AS AE
        JOIN RICOVERO AS R ON AE.CodiceR = R.CodiceR
        WHERE AE.Data < R.DataI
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
        title: 'Ristrutturazione UML: Accertamento / Struttura / Ricovero (Association Class)',
        prompt: 'Si consideri la bozza di Class Diagram in figura. Effettuare la ristrutturazione e motivarne il processo; definire lo schema logico.',
        patterns: ['Doppia gerarchia totale/disgiunta (Strat. 3)', 'Association Class Ricovero collegata ad Accertamento'],
        umlSpec: {
          summary:
            'Accertamento(+Nome, +Descrizione, +Esito) ← Accertamento_privato(+Prezzo) e Accertamento_pubblico(+ticket_SSN); Struttura(+Nome, +Descrizione, +Indirizzo) ← Clinica_Privata(+Costo_giornaliero) e Ospedale_pubblico(); Paziente 0..* — 1..* Struttura con Association Class Ricovero(+DataInizio, +DataFine) collegata 0..* — 1..* ad Accertamento; Accertamento_privato 0..* — 0..* Clinica_Privata; Accertamento_pubblico 0..* — 0..* Ospedale_pubblico.',
          originalMermaid: `classDiagram
  class Accertamento {
    +Nome String
    +Descrizione String
    +Esito String
  }
  class Accertamento_privato {
    +Prezzo float
  }
  class Accertamento_pubblico {
    +ticket_SSN float
  }
  class Paziente {
    +CF String
    +Nome String
    +Cognome String
    +DataNascita Date
  }
  class Struttura {
    +Nome
    +Descrizione
    +Indirizzo
  }
  class Clinica_Privata {
    +Costo_giornaliero float
  }
  class Ospedale_pubblico
  class Ricovero {
    <<AssociationClass>>
    +DataInizio Date
    +DataFine Date
  }
  Accertamento <|-- Accertamento_privato
  Accertamento <|-- Accertamento_pubblico
  Struttura <|-- Clinica_Privata
  Struttura <|-- Ospedale_pubblico
  Paziente "0..*" -- "1..*" Struttura : accoglie / ricoverato_in
  Paziente .. Ricovero
  Struttura .. Ricovero
  Ricovero "0..*" -- "1..*" Accertamento : fatto_durante / prevede
  Accertamento_privato "0..*" -- "0..*" Clinica_Privata : effettua / viene_effettuato
  Accertamento_pubblico "0..*" -- "0..*" Ospedale_pubblico : effettua / viene_effettuato`,
          mnCount: 3,
          minTablesHint: 9,
          hierarchies: [
            {
              id: 'h_acc',
              parent: 'Accertamento',
              children: ['Accertamento_privato', 'Accertamento_pubblico'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) preserva unica l\'associazione Ricovero—Accertamento e mantiene pulite le associazioni verso Clinica_Privata e Ospedale_pubblico.',
            },
            {
              id: 'h_str',
              parent: 'Struttura',
              children: ['Clinica_Privata', 'Ospedale_pubblico'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) preserva unica l\'associazione Paziente—Struttura (Ricovero).',
            },
          ],
          referenceMermaid: `classDiagram
  class Paziente { +CF PK\n+Nome\n+Cognome\n+DataNascita }
  class Struttura { +CodStruttura PK\n+Nome\n+Descrizione\n+Indirizzo }
  class Clinica_Privata { +CodStruttura PK_FK\n+Costo_giornaliero }
  class Ospedale_pubblico { +CodStruttura PK_FK }
  class Ricovero { +CodRicovero PK\n+DataInizio\n+DataFine }
  class Accertamento { +CodAcc PK\n+Nome\n+Descrizione\n+Esito }
  class Accertamento_privato { +CodAcc PK_FK\n+Prezzo }
  class Accertamento_pubblico { +CodAcc PK_FK\n+ticket_SSN }
  Paziente "1" -- "0..*" Ricovero : effettua
  Struttura "1" -- "1..*" Ricovero : ospita
  Ricovero "0..*" -- "1..*" Accertamento : prevede
  Struttura "1" -- "0..1" Clinica_Privata : is_privata
  Struttura "1" -- "0..1" Ospedale_pubblico : is_pubblica
  Accertamento "1" -- "0..1" Accertamento_privato : is_privato
  Accertamento "1" -- "0..1" Accertamento_pubblico : is_pubblico
  Accertamento_privato "0..*" -- "0..*" Clinica_Privata : eroga_priv
  Accertamento_pubblico "0..*" -- "0..*" Ospedale_pubblico : eroga_pub`,
        },
        rubric: [
          { label: 'Eliminazione di entrambe le gerarchie (Accertamento e Struttura) + vincoli totalità/disgiunzione', points: 4 },
          { label: 'Reificazione Association Class Ricovero + chiavi surrogate', points: 2 },
          { label: 'Schema logico coerente con 3 tabelle ponte M:N e tutte le FK', points: 2 },
        ],
        solution: `Vedi svolgimento dettagliato con Mermaid e tutte le FK in \`report/tracce-risolte/2024-2026_TRACCE_RISOLTE.md\` (§1 Ex 04).

**Schema Logico (Strategia 3 su entrambe le gerarchie)**:
- \`PAZIENTE(__CF__, Nome, Cognome, DataNascita)\`
- \`STRUTTURA(__CodStruttura__, Nome, Descrizione, Indirizzo)\`
- \`CLINICA_PRIVATA(__CodStruttura__, Costo_giornaliero)\`
- \`OSPEDALE_PUBBLICO(__CodStruttura__)\`
- \`RICOVERO(__CodRicovero__, CF, CodStruttura, DataInizio, DataFine)\`
- \`ACCERTAMENTO(__CodAcc__, Nome, Descrizione, Esito)\`
- \`ACCERTAMENTO_PRIVATO(__CodAcc__, Prezzo)\`
- \`ACCERTAMENTO_PUBBLICO(__CodAcc__, ticket_SSN)\`
- \`PREVEDE(__CodRicovero, CodAcc__)\`
- \`EROGA_PRIVATO(__CodAcc, CodStruttura__)\`
- \`EROGA_PUBBLICO(__CodAcc, CodStruttura__)\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 11,
        title: 'Due Trigger: chiusura ricovero (esiti completi) e apertura nuovo ricovero',
        prompt:
          '1. Attivato quando viene inserita DataF: controlla che tutti gli accertamenti effettuati abbiano un esito; se no blocca con errore.\n2. Attivato ad ogni inserimento di un nuovo ricovero: verifica se esiste già un ricovero aperto per il paziente; se esiste e tutti i suoi esami hanno esito valorizzato, chiude il precedente e inserisce il nuovo; altrimenti blocca.',
        patterns: ['Coppia di Trigger BEFORE', 'RAISE_APPLICATION_ERROR', 'COUNT(*) anti-NO_DATA_FOUND'],
        rubric: [
          { label: 'Trigger 1: BEFORE UPDATE OF DataF ON RICOVERO FOR EACH ROW + COUNT(*) Esito IS NULL', points: 5 },
          { label: 'Trigger 2: BEFORE INSERT ON RICOVERO FOR EACH ROW + controllo aperto + controllo esiti + UPDATE o errore', points: 6 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_chiusura_ricovero
BEFORE UPDATE OF DataF ON RICOVERO
FOR EACH ROW
WHEN (OLD.DataF IS NULL AND NEW.DataF IS NOT NULL)
DECLARE
    v_senza_esito INTEGER := 0;
BEGIN
    SELECT COUNT(*) INTO v_senza_esito
    FROM ACCERTAMENTO_EFFETTUATO
    WHERE CodiceR = :NEW.CodiceR AND Esito IS NULL;

    IF v_senza_esito > 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Esistono accertamenti senza esito: impossibile chiudere il ricovero.');
    END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_nuovo_ricovero
BEFORE INSERT ON RICOVERO
FOR EACH ROW
DECLARE
    v_aperti      INTEGER := 0;
    v_cod_prec    RICOVERO.CodiceR%TYPE;
    v_senza_esito INTEGER := 0;
BEGIN
    SELECT COUNT(*) INTO v_aperti
    FROM RICOVERO
    WHERE CF = :NEW.CF AND DataF IS NULL AND DataI <= :NEW.DataI;

    IF v_aperti > 0 THEN
        SELECT CodiceR INTO v_cod_prec
        FROM RICOVERO
        WHERE CF = :NEW.CF AND DataF IS NULL AND DataI <= :NEW.DataI;

        SELECT COUNT(*) INTO v_senza_esito
        FROM ACCERTAMENTO_EFFETTUATO
        WHERE CodiceR = v_cod_prec AND Esito IS NULL;

        IF v_senza_esito > 0 THEN
            RAISE_APPLICATION_ERROR(-20002, 'Ricovero precedente aperto con accertamenti privi di esito.');
        ELSE
            UPDATE RICOVERO SET DataF = :NEW.DataI WHERE CodiceR = v_cod_prec;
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
        type: 'PLSQL',
        points: 11,
        title: 'Procedura PL/SQL: guadagni strutture in intervallo di date (, / ;)',
        prompt:
          'Si scriva una procedura che riceve in input una coppia di date e restituisce in output una stringa con elenco delle strutture (CodStruttura, Nome, Indirizzo) e guadagno totale nell\'arco temporale, ordinate per guadagno decrescente. Campi separati da "," e righe da ";".',
        patterns: ['Procedura OUT VARCHAR2', 'Cursore aggregato ORDER BY DESC', 'Concatenazione ,/; + RTRIM'],
        rubric: [
          { label: 'Intestazione PROCEDURE (p_d1 IN DATE, p_d2 IN DATE, p_out OUT VARCHAR2)', points: 2 },
          { label: 'Cursore con SUM(Costo) filtrato sul periodo e ORDER BY Guadagno DESC', points: 5 },
          { label: 'OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + formattazione ,/; + RTRIM', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE proc_guadagni_strutture (
    p_data_inizio IN  DATE,
    p_data_fine   IN  DATE,
    p_risultato   OUT VARCHAR2
)
IS
    CURSOR c_guadagni IS
        SELECT S.CodStruttura, S.Nome, S.Indirizzo, NVL(SUM(A.Costo), 0) AS GuadagnoTot
        FROM STRUTTURA AS S
        LEFT OUTER JOIN RICOVERO AS R ON S.CodStruttura = R.CodStruttura
        LEFT OUTER JOIN ACCERTAMENTO_EFFETTUATO AS AE
            ON R.CodiceR = AE.CodiceR AND AE.Data BETWEEN p_data_inizio AND p_data_fine
        LEFT OUTER JOIN ACCERTAMENTO AS A ON AE.CodiceA = A.CodiceA
        GROUP BY S.CodStruttura, S.Nome, S.Indirizzo
        ORDER BY GuadagnoTot DESC;

    v_rec c_guadagni%ROWTYPE;
    v_out VARCHAR2(32767) := '';
BEGIN
    OPEN c_guadagni;
    LOOP
        FETCH c_guadagni INTO v_rec;
        EXIT WHEN c_guadagni%NOTFOUND;
        v_out := v_out || v_rec.CodStruttura || ',' || v_rec.Nome || ','
                      || v_rec.Indirizzo || ',' || v_rec.GuadagnoTot || ';';
    END LOOP;
    CLOSE c_guadagni;
    p_risultato := RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 10,
        title: 'Funzione SQL Dinamico: CF pazienti con TUTTI gli accertamenti (;)',
        prompt:
          'Si scriva una funzione che riceve una stringa contenente codici di accertamento separati da \';\'. In SQL dinamico recupera i CF dei pazienti che hanno effettuato TUTTI gli accertamenti indicati nella stringa di input.',
        patterns: ['SQL Dinamico TUTTI gli ID della lista', 'Parsing INSTR/SUBSTR su ;', 'SYS_REFCURSOR'],
        rubric: [
          { label: 'Parsing INSTR/SUBSTR su \';\' con gestione ultimo codice', points: 3 },
          { label: 'v_query dinamica con IN (...) GROUP BY R.CF HAVING COUNT(DISTINCT AE.CodiceA) = v_n', points: 4 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + RTRIM', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION paz_tutti_accertamenti (p_codici IN VARCHAR2)
RETURN VARCHAR2
IS
    v_str   VARCHAR2(4000);
    v_from  INTEGER := 1;
    v_pos   INTEGER;
    v_tok   VARCHAR2(200);
    v_lista VARCHAR2(4000) := '';
    v_n     INTEGER := 0;
    v_query VARCHAR2(4000);
    v_cur   SYS_REFCURSOR;
    v_cf    PAZIENTE.CF%TYPE;
    v_out   VARCHAR2(4000) := '';
BEGIN
    IF p_codici IS NULL OR LENGTH(TRIM(p_codici)) = 0 THEN RETURN ''; END IF;

    v_str := TRIM(p_codici) || ';';
    LOOP
        v_pos := INSTR(v_str, ';', v_from);
        EXIT WHEN v_pos = 0;
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_tok) > 0 THEN
            v_lista := v_lista || '''' || v_tok || ''',';
            v_n := v_n + 1;
        END IF;
        v_from := v_pos + 1;
    END LOOP;
    IF v_n = 0 THEN RETURN ''; END IF;
    v_lista := RTRIM(v_lista, ',');

    v_query := 'SELECT R.CF FROM RICOVERO R JOIN ACCERTAMENTO_EFFETTUATO AE ON R.CodiceR = AE.CodiceR '
            || 'WHERE AE.CodiceA IN (' || v_lista || ') '
            || 'GROUP BY R.CF HAVING COUNT(DISTINCT AE.CodiceA) = ' || v_n;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_cf;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_cf || ';';
    END LOOP;
    CLOSE v_cur;
    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
    ],
  },
  {
    id: '23-04-2024',
    folder: '23-04-2024',
    title: '23 Aprile 2024 — Articoli Scientifici (Riuso 2023)',
    realDate: '23 Aprile 2024',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Articoli Scientifici e Citazioni (DOI)',
    reuseBadge: 'RIUSO DA 27-04-2023 (stesso schema, stesso UML, Ex1 da SQL→AR!)',
    domainSummary:
      'ARTICOLO(DOI, Titolo, Anno, pagI, pagF, NomeRivista, ISSN), AUTORE(ORCID, Nome, Cognome, Affliazione [sic]), SCRIVE(DOI, ORCID, Ordine), BIBLIOGRAFIA(DOI, DOICitato), KEYWORDS(DOI, Parola).',
    schema: [
      { name: 'ARTICOLO', columns: [{ name: 'DOI', pk: true }, { name: 'Titolo' }, { name: 'Anno' }, { name: 'pagI' }, { name: 'pagF' }, { name: 'NomeRivista' }, { name: 'ISSN' }] },
      { name: 'AUTORE', columns: [{ name: 'ORCID', pk: true }, { name: 'Nome' }, { name: 'Cognome' }, { name: 'Affliazione', note: 'refuso originale' }] },
      { name: 'SCRIVE', pkNote: 'PK (DOI, ORCID)', columns: [{ name: 'DOI', fk: 'ARTICOLO.DOI' }, { name: 'ORCID', fk: 'AUTORE.ORCID' }, { name: 'Ordine' }] },
      { name: 'BIBLIOGRAFIA', pkNote: 'PK (DOI, DOICitato)', columns: [{ name: 'DOI', fk: 'ARTICOLO.DOI' }, { name: 'DOICitato', fk: 'ARTICOLO.DOI' }] },
      { name: 'KEYWORDS', pkNote: 'PK (DOI, Parola)', columns: [{ name: 'DOI', fk: 'ARTICOLO.DOI' }, { name: 'Parola' }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE ARTICOLO (DOI TEXT PRIMARY KEY, Titolo TEXT, Anno INT, pagI INT, pagF INT, NomeRivista TEXT, ISSN TEXT);
      CREATE TABLE AUTORE (ORCID TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Affliazione TEXT);
      CREATE TABLE SCRIVE (DOI TEXT, ORCID TEXT, Ordine INT);
      CREATE TABLE BIBLIOGRAFIA (DOI TEXT, DOICitato TEXT);
      CREATE TABLE KEYWORDS (DOI TEXT, Parola TEXT);
      INSERT INTO AUTORE VALUES ('O1','Mario','Rossi','UNINA'),('O2','Laura','Neri','UNINA'),('O3','Paolo','Conti','POLIMI');
      INSERT INTO ARTICOLO VALUES ('D1','Art 1',2023,1,10,'JDB','111'),('D2','Art 2',2023,11,20,'JDB','111'),('D3','Art 3',2023,21,30,'JDB','111'),('D4','Art 4',2022,1,10,'JDB','111'),('D5','Old',2010,1,10,'JDB','111');
      INSERT INTO SCRIVE VALUES ('D1','O1',1),('D1','O2',2),('D2','O1',1),('D3','O2',1),('D3','O1',2),('D4','O3',1),('D5','O3',1);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 5,
        title: 'AR: Coppie (DOI1, DOI2) con parole chiave di DOI2 TUTTE in DOI1',
        reuseNote: 'Spostato qui da Ex 02 (SQL) del 27-04-2023!',
        prompt: 'Restituisca coppie di identificativi di articoli (DOI1, DOI2) tali che le parole chiave associate a DOI2 sono TUTTE associate anche a DOI1.',
        patterns: ['TUTTI senza divisione ÷', 'Prodotto Cartesiano × + Doppia Differenza \\'],
        rubric: [
          { label: 'Coppie (DOI1, DOI2) con DOI1 <> DOI2 e costruzione triple Ideale (DOI1, DOI2, Parola2)', points: 2 },
          { label: 'Differenza Ideale \\ Soddisfatte per trovare coppie che violano + sottrazione finale (NO ÷!)', points: 3 },
        ],
        solution: `\`\`\`text
-- 1) Coppie distinte di articoli
A1 ← ρ_{DOI1 ← DOI}(π_{DOI}(ARTICOLO))
A2 ← ρ_{DOI2 ← DOI}(π_{DOI}(ARTICOLO))
TutteCoppie ← σ_{DOI1 <> DOI2}(A1 × A2)

-- 2) Triple ideali: ogni coppia con tutte le keyword di DOI2
K2 ← ρ_{DOI2, Parola2 ← DOI, Parola}(KEYWORDS)
Ideale ← π_{DOI1, DOI2, Parola2}(TutteCoppie ⋈_{TutteCoppie.DOI2 = K2.DOI2} K2)

-- 3) Triple effettivamente presenti anche in DOI1
K1 ← ρ_{DOI1, Parola1 ← DOI, Parola}(KEYWORDS)
Soddisfatte ← π_{DOI1, DOI2, Parola2}(Ideale ⋈_{Ideale.DOI1 = K1.DOI1 AND Ideale.Parola2 = K1.Parola1} K1)

-- 4) Sottraggo chi manca di almeno una keyword
NonValide ← π_{DOI1, DOI2}(Ideale \\ Soddisfatte)
Ris ← TutteCoppie \\ NonValide
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 5,
        title: 'SQL: Top autori PRIMO NOME per anno negli ultimi 10 anni',
        prompt: 'Restituisca l\'elenco degli autori che hanno pubblicato di più come PRIMO NOME (Ordine=1) negli ultimi dieci anni (Anno >= 2015). Per ogni anno e autore: Anno, Cognome, Nome, ORCID, Affliazione, numero articoli a primo nome per anno, numero articoli totali per anno.',
        patterns: ['Massimo per gruppo (per anno)', 'Doppia CREATE VIEW (NO WITH, NO RANK!)'],
        referenceSql: `CREATE VIEW PrimoNomeAnno AS
SELECT AR.Anno, S.ORCID, COUNT(DISTINCT S.DOI) AS NumPrimoNome
FROM SCRIVE AS S
JOIN ARTICOLO AS AR ON S.DOI = AR.DOI
WHERE S.Ordine = 1 AND AR.Anno >= 2015
GROUP BY AR.Anno, S.ORCID;

CREATE VIEW TotaleAnno AS
SELECT AR.Anno, S.ORCID, COUNT(DISTINCT S.DOI) AS NumTotale
FROM SCRIVE AS S
JOIN ARTICOLO AS AR ON S.DOI = AR.DOI
WHERE AR.Anno >= 2015
GROUP BY AR.Anno, S.ORCID;

SELECT P.Anno, AU.Cognome, AU.Nome, AU.ORCID, AU.Affliazione, P.NumPrimoNome, T.NumTotale
FROM PrimoNomeAnno AS P
JOIN TotaleAnno AS T ON P.Anno = T.Anno AND P.ORCID = T.ORCID
JOIN AUTORE AS AU ON P.ORCID = AU.ORCID
WHERE P.NumPrimoNome = (
    SELECT MAX(P2.NumPrimoNome)
    FROM PrimoNomeAnno AS P2
    WHERE P2.Anno = P.Anno
)
ORDER BY P.Anno;`,
        rubric: [
          { label: 'Viste separate PrimoNomeAnno (Ordine=1, Anno>=2015) e TotaleAnno', points: 3 },
          { label: 'Selezione massimo per anno con subquery scalare correlata (ZERO window functions/WITH!)', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE VIEW PrimoNomeAnno AS
SELECT AR.Anno, S.ORCID, COUNT(DISTINCT S.DOI) AS NumPrimoNome
FROM SCRIVE AS S
JOIN ARTICOLO AS AR ON S.DOI = AR.DOI
WHERE S.Ordine = 1 AND AR.Anno >= 2015
GROUP BY AR.Anno, S.ORCID;

CREATE VIEW TotaleAnno AS
SELECT AR.Anno, S.ORCID, COUNT(DISTINCT S.DOI) AS NumTotale
FROM SCRIVE AS S
JOIN ARTICOLO AS AR ON S.DOI = AR.DOI
WHERE AR.Anno >= 2015
GROUP BY AR.Anno, S.ORCID;

SELECT P.Anno, AU.Cognome, AU.Nome, AU.ORCID, AU.Affliazione, P.NumPrimoNome, T.NumTotale
FROM PrimoNomeAnno AS P
JOIN TotaleAnno AS T ON P.Anno = T.Anno AND P.ORCID = T.ORCID
JOIN AUTORE AS AU ON P.ORCID = AU.ORCID
WHERE P.NumPrimoNome = (
    SELECT MAX(P2.NumPrimoNome)
    FROM PrimoNomeAnno AS P2
    WHERE P2.Anno = P.Anno
)
ORDER BY P.Anno;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 5,
        title: 'Vincoli: PK keyword, pagF >= pagI, FK DOICitato, anno citazione',
        prompt:
          'Si implementino nel modo più opportuno i seguenti vincoli (motivando tipologia):\n1. Una keyword può essere presente solo una volta per ogni articolo.\n2. In un articolo la pagina finale non può essere inferiore alla pagina iniziale.\n3. Un DOICitato non può essere inesistente.\n4. L\'anno di pubblicazione di DOI deve essere uguale o successivo all\'anno di DOICitato.',
        patterns: ['PK composta', 'Ennupla CHECK', 'FK', 'Assertion cross-tabella (riusata da 27-04-2023)'],
        rubric: [
          { label: '1. INTRARELAZIONALE + PK (DOI, Parola) su KEYWORDS', points: 1 },
          { label: '2. ENNUPLA + CHECK (pagF >= pagI) su ARTICOLO', points: 1 },
          { label: '3. INTERRELAZIONALE + FK DOICitato → ARTICOLO(DOI)', points: 1 },
          { label: '4. INTERRELAZIONALE + CREATE ASSERTION NOT EXISTS (A1.Anno < A2.Anno)', points: 2 },
        ],
        solution: `1. **Intrarelazionale**: \`ALTER TABLE KEYWORDS ADD CONSTRAINT pk_kw PRIMARY KEY (DOI, Parola);\`
2. **Ennupla**: \`ALTER TABLE ARTICOLO ADD CONSTRAINT chk_pag CHECK (pagF >= pagI);\`
3. **Interrelazionale**: \`ALTER TABLE BIBLIOGRAFIA ADD CONSTRAINT fk_cit FOREIGN KEY (DOICitato) REFERENCES ARTICOLO(DOI);\`
4. **Interrelazionale**: \`CREATE ASSERTION chk_anno_cit CHECK (NOT EXISTS (SELECT 1 FROM BIBLIOGRAFIA AS B JOIN ARTICOLO AS A1 ON B.DOI=A1.DOI JOIN ARTICOLO AS A2 ON B.DOICitato=A2.DOI WHERE A1.Anno < A2.Anno));\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 6,
        title: 'Trigger BEFORE INSERT: sposta in coda articolo se pagine sovrapposte',
        prompt:
          'Si scriva un trigger che, all\'inserimento di un nuovo articolo in una rivista, verifichi che non ci siano sovrapposizioni nei numeri di pagina con gli altri già presenti. Se c\'è sovrapposizione, il trigger deve inserire il nuovo articolo in coda agli altri.',
        patterns: ['Trigger BEFORE INSERT con modifica :NEW', 'Controllo sovrapposizione intervalli [pagI, pagF]'],
        rubric: [
          { label: 'BEFORE INSERT ON ARTICOLO FOR EACH ROW (obbligatorio BEFORE per modificare :NEW!)', points: 2 },
          { label: 'Condition sovrapposizione pagI <= :NEW.pagF AND pagF >= :NEW.pagI su stessa rivista (ISSN, Anno)', points: 2 },
          { label: 'Calcolo MAX(pagF) + spostamento :NEW.pagI e :NEW.pagF preservando lunghezza', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_pagine_articolo
BEFORE INSERT ON ARTICOLO
FOR EACH ROW
DECLARE
    v_sovr  INTEGER := 0;
    v_max   ARTICOLO.pagF%TYPE;
    v_len   INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_sovr
    FROM ARTICOLO
    WHERE ISSN = :NEW.ISSN AND Anno = :NEW.Anno
      AND pagI <= :NEW.pagF AND pagF >= :NEW.pagI;

    IF v_sovr > 0 THEN
        SELECT MAX(pagF) INTO v_max
        FROM ARTICOLO
        WHERE ISSN = :NEW.ISSN AND Anno = :NEW.Anno;

        v_len := :NEW.pagF - :NEW.pagI;
        :NEW.pagI := v_max + 1;
        :NEW.pagF := :NEW.pagI + v_len;
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: AUTORE / ARTICOLO / RIVISTA / CONFERENZA',
        reuseNote: 'IDENTICO a 27-04-2023 Ex 04!',
        prompt: 'Si consideri la bozza di Class Diagram in figura. Effettuare ristrutturazione motivata, disegno ristrutturato e schema logico.',
        patterns: ['Attributo derivato NUM_AUTORI', 'Gerarchia Strat. 2 sul padre', 'Ricorsiva M:N cita/citato'],
        umlSpec: {
          summary: 'AUTORE(ORCID, NOME) * — * ARTICOLO(DOI, TITOLO, NUM_AUTORI) con ricorsiva cita/citato e sottoclassi RIVISTA(ISSN, NOME), CONFERENZA(NOME, LOCATION).',
          originalMermaid: `classDiagram
  class AUTORE {
    +ORCID
    +NOME
  }
  class ARTICOLO {
    +DOI
    +TITOLO
    +NUM_AUTORI
  }
  class RIVISTA {
    +ISSN
    +NOME
  }
  class CONFERENZA {
    +NOME
    +LOCATION
  }
  ARTICOLO <|-- RIVISTA
  ARTICOLO <|-- CONFERENZA
  AUTORE "*" -- "*" ARTICOLO : scrive
  ARTICOLO "*" -- "*" ARTICOLO : cita / citato`,
          mnCount: 2,
          minTablesHint: 4,
          redundancies: ['NUM_AUTORI derivato dal conteggio autori'],
          hierarchies: [
            {
              id: 'h_art24',
              parent: 'ARTICOLO',
              children: ['RIVISTA', 'CONFERENZA'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Identico a 27-04-2023: Strategia 2 sul padre con enum TipoArticolo + disambiguazione NomeRivista/NomeConferenza + vincoli CHECK.',
            },
          ],
          referenceMermaid: `classDiagram
  class AUTORE { +ORCID PK\n+NOME }
  class ARTICOLO { +DOI PK\n+TITOLO\n+TipoArticolo : enum\n+ISSN [0..1]\n+NomeRivista [0..1]\n+NomeConferenza [0..1]\n+Location [0..1] }
  AUTORE "0..*" -- "0..*" ARTICOLO : scrive
  ARTICOLO "0..*" -- "0..*" ARTICOLO : cita / citato`,
        },
        rubric: [
          { label: 'Gestione ridondanza NUM_AUTORI', points: 1 },
          { label: 'Eliminazione gerarchia ARTICOLO + vincoli NULL/NOT NULL', points: 3 },
          { label: 'Schema logico coerente con SCRIVE e CITA + FK', points: 2 },
        ],
        solution: `Identico a \`27-04-2023\` Ex 04: elimina \`NUM_AUTORI\`, Strategia 2 su \`ARTICOLO\` con \`TipoArticolo\` e vincoli di ennupla \`CHECK\`, tabelle \`AUTORE\`, \`ARTICOLO\`, \`SCRIVE\`, \`CITA\`.`,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 6,
        title: 'Funzione SQL Dinamico: DOI articoli con TUTTI gli autori (-)',
        prompt: 'Si scriva una funzione in SQL dinamico che riceve una stringa di ORCID separati da \'-\' e restituisce i DOI degli articoli in cui sono presenti TUTTI gli autori passati in input (separati da \';\').',
        patterns: ['SQL Dinamico TUTTI gli ID della lista', 'Parsing INSTR/SUBSTR su -', 'SYS_REFCURSOR'],
        rubric: [
          { label: 'Parsing corretto su \'-\' con gestione ultimo ORCID', points: 2 },
          { label: 'v_query dinamica su SCRIVE con IN (...) GROUP BY DOI HAVING COUNT(DISTINCT ORCID) = v_n', points: 2 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + RTRIM(\';\')', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION articoli_tutti_autori (p_orcid IN VARCHAR2)
RETURN VARCHAR2
IS
    v_str   VARCHAR2(4000);
    v_from  INTEGER := 1;
    v_pos   INTEGER;
    v_tok   VARCHAR2(100);
    v_lista VARCHAR2(4000) := '';
    v_n     INTEGER := 0;
    v_query VARCHAR2(4000);
    v_cur   SYS_REFCURSOR;
    v_doi   ARTICOLO.DOI%TYPE;
    v_out   VARCHAR2(4000) := '';
BEGIN
    IF p_orcid IS NULL OR LENGTH(TRIM(p_orcid)) = 0 THEN RETURN ''; END IF;

    v_str := TRIM(p_orcid) || '-';
    LOOP
        v_pos := INSTR(v_str, '-', v_from);
        EXIT WHEN v_pos = 0;
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_tok) > 0 THEN
            v_lista := v_lista || '''' || v_tok || ''',';
            v_n := v_n + 1;
        END IF;
        v_from := v_pos + 1;
    END LOOP;
    IF v_n = 0 THEN RETURN ''; END IF;
    v_lista := RTRIM(v_lista, ',');

    v_query := 'SELECT DOI FROM SCRIVE WHERE ORCID IN (' || v_lista
            || ') GROUP BY DOI HAVING COUNT(DISTINCT ORCID) = ' || v_n;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_doi;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_doi || ';';
    END LOOP;
    CLOSE v_cur;
    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
    ],
  },
  {
    id: '09-07-2024',
    folder: '09-04-2024',
    title: '9 Luglio 2024 — Studenti UNINA',
    realDate: '9 Luglio 2024',
    dateDiscrepancy: 'Archiviata nella cartella `09-04-2024/`, ma la data stampata sul foglio è 9 luglio 2024.',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Carriera Studenti UNINA',
    domainSummary:
      'ISTITUTO(CodI, Nome, Comune, TipoIst), STUDENTE(Matr, Nome, Cognome, CodI), CDL(Codice, TipoLaurea, Nome), ISCRIZIONE(Matr, CodCDL, AA, AnnoCorso), INSEGNAMENTO(CodIns, Nome, AnnoCorso, CFU, SSD), ESAMI(Matr, CodIns, Data, Voto, Lode), LAUREA(Matr, CodCDL, AA, DataLaurea, Voto, Lode, CFU).',
    schema: [
      { name: 'ISTITUTO', columns: [{ name: 'CodI', pk: true }, { name: 'Nome' }, { name: 'Comune' }, { name: 'TipoIst' }] },
      { name: 'STUDENTE', columns: [{ name: 'Matr', pk: true }, { name: 'Nome' }, { name: 'Cognome' }, { name: 'CodI', fk: 'ISTITUTO.CodI' }] },
      { name: 'CDL', columns: [{ name: 'Codice', pk: true }, { name: 'TipoLaurea' }, { name: 'Nome' }] },
      { name: 'ISCRIZIONE', pkNote: 'PK (Matr, AA)', columns: [{ name: 'Matr', fk: 'STUDENTE.Matr' }, { name: 'CodCDL', fk: 'CDL.Codice' }, { name: 'AA' }, { name: 'AnnoCorso' }] },
      { name: 'INSEGNAMENTO', columns: [{ name: 'CodIns', pk: true }, { name: 'Nome' }, { name: 'AnnoCorso' }, { name: 'CFU' }, { name: 'SSD' }] },
      { name: 'ESAMI', pkNote: 'PK (Matr, CodIns)', columns: [{ name: 'Matr', fk: 'STUDENTE.Matr' }, { name: 'CodIns', fk: 'INSEGNAMENTO.CodIns' }, { name: 'Data' }, { name: 'Voto' }, { name: 'Lode' }] },
      { name: 'LAUREA', pkNote: 'PK (Matr, CodCDL)', columns: [{ name: 'Matr', fk: 'STUDENTE.Matr' }, { name: 'CodCDL', fk: 'CDL.Codice' }, { name: 'AA' }, { name: 'DataLaurea' }, { name: 'Voto' }, { name: 'Lode' }, { name: 'CFU' }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE ISTITUTO (CodI TEXT PRIMARY KEY, Nome TEXT, Comune TEXT, TipoIst TEXT);
      CREATE TABLE STUDENTE (Matr TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, CodI TEXT);
      CREATE TABLE CDL (Codice TEXT PRIMARY KEY, TipoLaurea TEXT, Nome TEXT);
      CREATE TABLE ISCRIZIONE (Matr TEXT, CodCDL TEXT, AA INT, AnnoCorso INT);
      CREATE TABLE INSEGNAMENTO (CodIns TEXT PRIMARY KEY, Nome TEXT, AnnoCorso INT, CFU INT, SSD TEXT);
      CREATE TABLE ESAMI (Matr TEXT, CodIns TEXT, Data TEXT, Voto INT, Lode INT);
      CREATE TABLE LAUREA (Matr TEXT, CodCDL TEXT, AA INT, DataLaurea TEXT, Voto INT, Lode INT, CFU INT);
      INSERT INTO ISTITUTO VALUES ('I1','Liceo Mercalli','Napoli','Scientifico'),('I2','ITIS Fermi','Napoli','Tecnico');
      INSERT INTO STUDENTE VALUES ('M1','Anna','Rossi','I1'),('M2','Luca','Neri','I1'),('M3','Sara','Bianchi','I2');
      INSERT INTO CDL VALUES ('INF','Triennale','Informatica'),('MAT','Triennale','Matematica');
      INSERT INTO ISCRIZIONE VALUES ('M1','INF',2020,1),('M1','INF',2021,2),('M1','INF',2022,3);
      INSERT INTO ISCRIZIONE VALUES ('M2','INF',2019,1),('M2','INF',2020,2),('M2','INF',2021,3),('M2','INF',2022,3);
      INSERT INTO ISCRIZIONE VALUES ('M3','INF',2021,1),('M3','INF',2022,2);
      INSERT INTO LAUREA VALUES ('M1','INF',2022,'2023-07-15',110,1,6),('M2','INF',2022,'2023-10-20',102,0,6);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 6,
        title: 'AR: Studenti che hanno sostenuto gli esami in ordine di AnnoCorso',
        prompt: 'Fornisca Nome, Cognome e Matricola degli studenti che hanno sostenuto gli esami in ordine corretto: un esame di un certo AnnoCorso è stato registrato dopo che sono stati registrati TUTTI gli esami degli anni precedenti.',
        patterns: ['Logica negata doppia (ViolazioneData ∪ ViolazioneMancanti)', 'TUTTI senza ÷'],
        rubric: [
          { label: 'ViolazioneData: self-join su EsamiAnno con AnnoCorso > AnnoCorso2 AND Data < Data2', points: 2 },
          { label: 'ViolazioneMancanti: esami di anni precedenti mancanti tramite DovrebbeAvere \\ Fatti', points: 3 },
          { label: 'Differenza da π_{Matr}(STUDENTE) e join finale per Nome, Cognome, Matr', points: 1 },
        ],
        solution: `\`\`\`text
-- 1) Associo AnnoCorso a ogni esame sostenuto
EsamiAnno ← π_{Matr, CodIns, Data, AnnoCorso}(ESAMI ⋈_{ESAMI.CodIns = INSEGNAMENTO.CodIns} INSEGNAMENTO)

-- 2) Violazione A: esame di anno maggiore dato prima di uno di anno minore
EA2 ← ρ_{Matr2, CodIns2, Data2, AnnoCorso2 ← Matr, CodIns, Data, AnnoCorso}(EsamiAnno)
ViolData ← π_{Matr}(EsamiAnno ⋈_{Matr = Matr2 AND AnnoCorso > AnnoCorso2 AND Data < Data2} EA2)

-- 3) Violazione B: esame di anno a dato senza aver sostenuto TUTTI gli insegnamenti di anno < a
InsPrec ← ρ_{CodInsPrec, AnnoPrec ← CodIns, AnnoCorso}(π_{CodIns, AnnoCorso}(INSEGNAMENTO))
Dovrebbe ← π_{Matr, CodInsPrec}(EsamiAnno ⋈_{EsamiAnno.AnnoCorso > InsPrec.AnnoPrec} InsPrec)
Fatti ← ρ_{Matr, CodInsPrec ← Matr, CodIns}(π_{Matr, CodIns}(ESAMI))
ViolManc ← π_{Matr}(Dovrebbe \\ Fatti)

-- 4) Sottraggo chi viola A o B
Corretti ← π_{Matr}(STUDENTE) \\ (ViolData ∪ ViolManc)
Ris ← π_{Nome, Cognome, Matr}(STUDENTE ⋈_{STUDENTE.Matr = Corretti.Matr} Corretti)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 6,
        title: 'SQL: Statistiche per TipoIst e CDL (iscritti, media voto, anni laurea)',
        prompt: 'Per ogni tipologia di istituto di provenienza (TipoIst) e per ogni corso di laurea: numero totale di iscritti, media del voto di laurea, numero medio, minimo e massimo di anni impiegati per laurearsi.',
        patterns: ['Riepilogo multi-vista con CREATE VIEW', 'LEFT OUTER JOIN per CDL senza laureati'],
        referenceSql: `CREATE VIEW IscrittiTipoCDL AS
SELECT I.TipoIst, ISCR.CodCDL, COUNT(DISTINCT ISCR.Matr) AS NumIscritti
FROM ISTITUTO AS I
JOIN STUDENTE AS S ON I.CodI = S.CodI
JOIN ISCRIZIONE AS ISCR ON S.Matr = ISCR.Matr
GROUP BY I.TipoIst, ISCR.CodCDL;

CREATE VIEW DurataLaurea AS
SELECT I.TipoIst, L.CodCDL, L.Matr, L.Voto, (L.AA - MIN(ISCR.AA) + 1) AS AnniLaurea
FROM ISTITUTO AS I
JOIN STUDENTE AS S ON I.CodI = S.CodI
JOIN LAUREA AS L ON S.Matr = L.Matr
JOIN ISCRIZIONE AS ISCR ON L.Matr = ISCR.Matr AND L.CodCDL = ISCR.CodCDL
GROUP BY I.TipoIst, L.CodCDL, L.Matr, L.Voto, L.AA;

CREATE VIEW StatLaureati AS
SELECT TipoIst, CodCDL, AVG(Voto) AS MediaVoto, AVG(AnniLaurea) AS MediaAnni, MIN(AnniLaurea) AS MinAnni, MAX(AnniLaurea) AS MaxAnni
FROM DurataLaurea
GROUP BY TipoIst, CodCDL;

SELECT IC.TipoIst, C.Codice, C.Nome AS NomeCDL, IC.NumIscritti,
       SL.MediaVoto, SL.MediaAnni, SL.MinAnni, SL.MaxAnni
FROM IscrittiTipoCDL AS IC
JOIN CDL AS C ON IC.CodCDL = C.Codice
LEFT OUTER JOIN StatLaureati AS SL ON IC.TipoIst = SL.TipoIst AND IC.CodCDL = SL.CodCDL
ORDER BY IC.TipoIst, C.Nome;`,
        rubric: [
          { label: 'Vista IscrittiTipoCDL con COUNT(DISTINCT ISCR.Matr)', points: 2 },
          { label: 'Vista DurataLaurea + StatLaureati (AVG Voto + AVG/MIN/MAX anni senza conteggi innestati)', points: 2 },
          { label: 'LEFT OUTER JOIN finale (no CTE WITH, no subquery in SELECT!)', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE VIEW IscrittiTipoCDL AS
SELECT I.TipoIst, ISCR.CodCDL, COUNT(DISTINCT ISCR.Matr) AS NumIscritti
FROM ISTITUTO AS I
JOIN STUDENTE AS S ON I.CodI = S.CodI
JOIN ISCRIZIONE AS ISCR ON S.Matr = ISCR.Matr
GROUP BY I.TipoIst, ISCR.CodCDL;

CREATE VIEW DurataLaurea AS
SELECT I.TipoIst, L.CodCDL, L.Matr, L.Voto, (L.AA - MIN(ISCR.AA) + 1) AS AnniLaurea
FROM ISTITUTO AS I
JOIN STUDENTE AS S ON I.CodI = S.CodI
JOIN LAUREA AS L ON S.Matr = L.Matr
JOIN ISCRIZIONE AS ISCR ON L.Matr = ISCR.Matr AND L.CodCDL = ISCR.CodCDL
GROUP BY I.TipoIst, L.CodCDL, L.Matr, L.Voto, L.AA;

CREATE VIEW StatLaureati AS
SELECT TipoIst, CodCDL, AVG(Voto) AS MediaVoto, AVG(AnniLaurea) AS MediaAnni, MIN(AnniLaurea) AS MinAnni, MAX(AnniLaurea) AS MaxAnni
FROM DurataLaurea
GROUP BY TipoIst, CodCDL;

SELECT IC.TipoIst, C.Codice, C.Nome AS NomeCDL, IC.NumIscritti,
       SL.MediaVoto, SL.MediaAnni, SL.MinAnni, SL.MaxAnni
FROM IscrittiTipoCDL AS IC
JOIN CDL AS C ON IC.CodCDL = C.Codice
LEFT OUTER JOIN StatLaureati AS SL ON IC.TipoIst = SL.TipoIst AND IC.CodCDL = SL.CodCDL
ORDER BY IC.TipoIst, C.Nome;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 6,
        title: 'Vincoli: lode solo con 110, CFU non nulli, FK esame, unico CDL/AA, AnnoCorso <= iscrizione',
        prompt:
          'Descrivere tipo e implementare motivando:\n1. Una laurea può essere data con lode solo se il voto di laurea è 110;\n2. Non possono esistere insegnamenti senza CFU associati;\n3. Un esame deve far riferimento ad un insegnamento esistente;\n4. Uno studente non può essere iscritto nello stesso AA a più corsi di laurea;\n5. Uno studente può sostenere solo esami di insegnamenti relativi ad anni non superiori all\'anno della sua corrente iscrizione.',
        patterns: ['Quartetto completo: Ennupla + Dominio + FK + UNIQUE + Assertion'],
        rubric: [
          { label: '1. ENNUPLA: CHECK (Lode = FALSE OR Lode IS NULL OR Voto = 110)', points: 1 },
          { label: '2. DOMINIO: CHECK (CFU IS NOT NULL AND CFU > 0)', points: 1 },
          { label: '3. INTERRELAZIONALE: FK ESAMI.CodIns → INSEGNAMENTO(CodIns)', points: 1 },
          { label: '4. INTRARELAZIONALE: UNIQUE (Matr, AA) su ISCRIZIONE', points: 1 },
          { label: '5. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (INS.AnnoCorso > MAX(I.AnnoCorso))', points: 2 },
        ],
        solution: `1. **Ennupla**: \`ALTER TABLE LAUREA ADD CONSTRAINT chk_lode CHECK (Lode = FALSE OR Lode IS NULL OR Voto = 110);\`
2. **Dominio**: \`ALTER TABLE INSEGNAMENTO ADD CONSTRAINT chk_cfu CHECK (CFU IS NOT NULL AND CFU > 0);\`
3. **Interrelazionale**: \`ALTER TABLE ESAMI ADD CONSTRAINT fk_es_ins FOREIGN KEY (CodIns) REFERENCES INSEGNAMENTO(CodIns);\`
4. **Intrarelazionale**: \`ALTER TABLE ISCRIZIONE ADD CONSTRAINT uq_iscr UNIQUE (Matr, AA);\`
5. **Interrelazionale**: \`CREATE ASSERTION chk_anno_es CHECK (NOT EXISTS (SELECT 1 FROM ESAMI AS E JOIN INSEGNAMENTO AS INS ON E.CodIns=INS.CodIns WHERE INS.AnnoCorso > (SELECT MAX(I.AnnoCorso) FROM ISCRIZIONE AS I WHERE I.Matr=E.Matr)));\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 6,
        title: 'Trigger BEFORE INSERT su LAUREA: almeno 180 CFU (laurea inclusa) e 50 INF/01',
        prompt: 'All\'inserimento di un esame di laurea, verifica che lo studente abbia ottenuto in tutta la carriera (laurea compresa) almeno 180 CFU e almeno 50 CFU nel SSD INF/01. Altrimenti messaggio di errore.',
        patterns: ['Trigger validazione aggregata BEFORE INSERT', 'NVL(SUM(CFU), 0) + :NEW.CFU', 'RAISE_APPLICATION_ERROR'],
        rubric: [
          { label: 'BEFORE INSERT ON LAUREA FOR EACH ROW', points: 1 },
          { label: 'Somma CFU esami + :NEW.CFU >= 180 (con NVL) e somma CFU SSD=\'INF/01\' >= 50', points: 3 },
          { label: 'Blocco con RAISE_APPLICATION_ERROR(-20001, \'...\')', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_verifica_laurea_cfu
BEFORE INSERT ON LAUREA
FOR EACH ROW
DECLARE
    v_cfu_tot   INTEGER := 0;
    v_cfu_inf01 INTEGER := 0;
BEGIN
    SELECT NVL(SUM(I.CFU), 0) INTO v_cfu_tot
    FROM ESAMI AS E JOIN INSEGNAMENTO AS I ON E.CodIns = I.CodIns
    WHERE E.Matr = :NEW.Matr;

    SELECT NVL(SUM(I.CFU), 0) INTO v_cfu_inf01
    FROM ESAMI AS E JOIN INSEGNAMENTO AS I ON E.CodIns = I.CodIns
    WHERE E.Matr = :NEW.Matr AND I.SSD = 'INF/01';

    IF (v_cfu_tot + NVL(:NEW.CFU, 0)) < 180 OR v_cfu_inf01 < 50 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Requisiti CFU non raggiunti (180 totali, 50 INF/01).');
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: CorsoLaurea / Attività / Laurea / Tirocinio / Insegnamento / Azienda',
        prompt: 'Si consideri la bozza di Class Diagram in figura. Effettuare ristrutturazione motivata e definire lo schema logico.',
        patterns: ['Gerarchia 3 figli con associazioni distinte (Strat. 3)', '3 associazioni M:N (di cui 1 ricorsiva)'],
        umlSpec: {
          summary:
            'CorsoLaurea(+Titolo, +Classe, +Anni) * — * Attività(+CFU, +Anno) ← Laurea(+Tipologia), Tirocinio(+modalità) [* — * Azienda(+RagioneSociale, +InizioConvenzione, +FineConvenzione)], Insegnamento(+Nome, +Obiettivi) [ricorsiva * propedeutico di — * ha propedeuticità].',
          originalMermaid: `classDiagram
  class CorsoLaurea {
    +Titolo
    +Classe
    +Anni
  }
  class Attivita {
    +CFU
    +Anno
  }
  class Laurea {
    +Tipologia
  }
  class Tirocinio {
    +modalita
  }
  class Insegnamento {
    +Nome
    +Obiettivi
  }
  class Azienda {
    +RagioneSociale
    +InizioConvenzione
    +FineConvenzione
  }
  Attivita <|-- Laurea
  Attivita <|-- Tirocinio
  Attivita <|-- Insegnamento
  CorsoLaurea "*" -- "*" Attivita : appartiene / ha
  Insegnamento "*" -- "*" Insegnamento : propedeutico_di / ha_propedeuticita
  Tirocinio "*" -- "*" Azienda : offre / convenzionato`,
          mnCount: 3,
          minTablesHint: 9,
          hierarchies: [
            {
              id: 'h_attivita',
              parent: 'Attività',
              children: ['Laurea', 'Tirocinio', 'Insegnamento'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) evita di triplicare la tabella ponte CorsoLaurea—Attività e tiene pulite le associazioni specifiche su Tirocinio e Insegnamento.',
            },
          ],
          referenceMermaid: `classDiagram
  class CorsoLaurea { +CodCDL PK\n+Titolo\n+Classe\n+Anni }
  class Attivita { +CodAtt PK\n+CFU\n+Anno }
  class Laurea { +CodAtt PK_FK\n+Tipologia }
  class Tirocinio { +CodAtt PK_FK\n+modalita }
  class Insegnamento { +CodAtt PK_FK\n+Nome\n+Obiettivi }
  class Azienda { +CodAzienda PK\n+RagioneSociale\n+InizioConvenzione\n+FineConvenzione }
  CorsoLaurea "0..*" -- "0..*" Attivita : ha
  Attivita "1" -- "0..1" Laurea : is_laurea
  Attivita "1" -- "0..1" Tirocinio : is_tirocinio
  Attivita "1" -- "0..1" Insegnamento : is_ins
  Tirocinio "0..*" -- "0..*" Azienda : convenzionato
  Insegnamento "0..*" -- "0..*" Insegnamento : propedeuticita`,
        },
        rubric: [
          { label: 'Eliminazione gerarchia Attività con motivazione + vincoli totalità/disgiunzione', points: 3 },
          { label: 'Schema logico coerente con le 3 tabelle ponte M:N + PK surrogate + tutte le FK', points: 3 },
        ],
        solution: `**Schema Logico (Strategia 3 su \`Attività\`)**:
- \`CORSO_LAUREA(__CodCDL__, Titolo, Classe, Anni)\`
- \`ATTIVITA(__CodAtt__, CFU, Anno)\`
- \`LAUREA(__CodAtt__, Tipologia)\`
- \`TIROCINIO(__CodAtt__, modalita)\`
- \`INSEGNAMENTO(__CodAtt__, Nome, Obiettivi)\`
- \`AZIENDA(__CodAzienda__, RagioneSociale, InizioConvenzione, FineConvenzione)\`
- \`PIANO_STUDI(__CodCDL, CodAtt__)\`
- \`CONVENZIONE_TIROCINIO(__CodAtt, CodAzienda__)\`
- \`PROPEDEUTICITA(__CodIns, CodInsPropedeutico__)\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 6,
        title: 'Funzione SQL Dinamico: studenti con TUTTI gli esami entro data (data#cod1,cod2)',
        prompt:
          'Usando SQL dinamico si scriva una funzione che riceve una stringa con 2 parti separate da \'#\': la prima contiene una data, la seconda una lista di codici di insegnamento separata da \',\'. Restituisce la lista degli studenti che hanno sostenuto TUTTI gli insegnamenti entro la data specificata. (Obbligatorio SQL dinamico)',
        patterns: ['Doppio separatore (# poi ,)', 'SQL Dinamico TUTTI gli ID + filtro Data', 'SYS_REFCURSOR'],
        rubric: [
          { label: 'Split primario su \'#\' (v_data e v_lista) + loop parsing su \',\' (ultimo codice gestito!)', points: 2 },
          { label: 'v_query dinamica con Data <= DATE \'...\' AND CodIns IN (...) GROUP BY Matr HAVING COUNT(DISTINCT CodIns) = v_n', points: 2 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + RTRIM', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION studenti_esami_entro_data (p_input IN VARCHAR2)
RETURN VARCHAR2
IS
    v_pos_hash INTEGER;
    v_data     VARCHAR2(30);
    v_str      VARCHAR2(4000);
    v_from     INTEGER := 1;
    v_pos      INTEGER;
    v_tok      VARCHAR2(100);
    v_lista    VARCHAR2(4000) := '';
    v_n        INTEGER := 0;
    v_query    VARCHAR2(4000);
    v_cur      SYS_REFCURSOR;
    v_matr     STUDENTE.Matr%TYPE;
    v_out      VARCHAR2(4000) := '';
BEGIN
    IF p_input IS NULL OR INSTR(p_input, '#') = 0 THEN RETURN ''; END IF;

    v_pos_hash := INSTR(p_input, '#');
    v_data := TRIM(SUBSTR(p_input, 1, v_pos_hash - 1));
    v_str  := TRIM(SUBSTR(p_input, v_pos_hash + 1)) || ',';

    LOOP
        v_pos := INSTR(v_str, ',', v_from);
        EXIT WHEN v_pos = 0;
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_tok) > 0 THEN
            v_lista := v_lista || '''' || v_tok || ''',';
            v_n := v_n + 1;
        END IF;
        v_from := v_pos + 1;
    END LOOP;
    IF v_n = 0 THEN RETURN ''; END IF;
    v_lista := RTRIM(v_lista, ',');

    v_query := 'SELECT Matr FROM ESAMI WHERE Data <= DATE ''' || v_data || ''' '
            || 'AND CodIns IN (' || v_lista || ') '
            || 'GROUP BY Matr HAVING COUNT(DISTINCT CodIns) = ' || v_n;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_matr;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_matr || ';';
    END LOOP;
    CLOSE v_cur;
    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
    ],
  },
  {
    id: '15-01-2025',
    folder: '01-01-2025 (≡ 14-06-2024)',
    title: '15 Gennaio 2025 (≡ 14 Giugno 2024) — Ristoranti e Menu',
    realDate: '15 Gennaio 2025 / 14 Giugno 2024',
    dateDiscrepancy: 'Cartella `01-01-2025/` è la fotocopia identica al 100% di `14-06-2024/` con data corretta a penna in 15 gennaio 2025!',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Ristoranti, Menu, Piatti e Allergeni',
    reuseBadge: 'RIUSO INTEGRALE 100% tra 14-06-2024 e 15-01-2025!',
    domainSummary:
      'RISTORANTE(IdRist, nome, indirizzo), MENU(idMenu, idRist, descrizione, data, ora, tipoMenu parziale "fisso"/NULL, prezzo parziale), PIATTO(idPiatto, nome, prezzo, tipoPiatto), COMP_MENU(idMenu, idPiatto), INGREDIENTI(idIngr, nome, isAllergene, tipoAllergene), PREPARAZIONE(idPiatto, idIngr, peso).',
    schema: [
      { name: 'RISTORANTE', columns: [{ name: 'IdRist', pk: true }, { name: 'nome' }, { name: 'indirizzo' }] },
      { name: 'MENU', columns: [{ name: 'idMenu', pk: true }, { name: 'idRist', fk: 'RISTORANTE.IdRist' }, { name: 'descrizione' }, { name: 'data' }, { name: 'ora' }, { name: 'tipoMenu', nullable: true }, { name: 'prezzo', nullable: true }] },
      { name: 'PIATTO', columns: [{ name: 'idPiatto', pk: true }, { name: 'nome' }, { name: 'prezzo' }, { name: 'tipoPiatto' }] },
      { name: 'COMP_MENU', pkNote: 'PK (idMenu, idPiatto)', columns: [{ name: 'idMenu', fk: 'MENU.idMenu' }, { name: 'idPiatto', fk: 'PIATTO.idPiatto' }] },
      { name: 'INGREDIENTI', columns: [{ name: 'idIngr', pk: true }, { name: 'nome' }, { name: 'isAllergene' }, { name: 'tipoAllergene', nullable: true }] },
      { name: 'PREPARAZIONE', pkNote: 'PK (idPiatto, idIngr)', columns: [{ name: 'idPiatto', fk: 'PIATTO.idPiatto' }, { name: 'idIngr', fk: 'INGREDIENTI.idIngr' }, { name: 'peso' }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE RISTORANTE (IdRist TEXT PRIMARY KEY, nome TEXT, indirizzo TEXT);
      CREATE TABLE MENU (idMenu TEXT PRIMARY KEY, idRist TEXT, descrizione TEXT, data TEXT, ora TEXT, tipoMenu TEXT, prezzo REAL);
      CREATE TABLE PIATTO (idPiatto TEXT PRIMARY KEY, nome TEXT, prezzo REAL, tipoPiatto TEXT);
      CREATE TABLE COMP_MENU (idMenu TEXT, idPiatto TEXT);
      CREATE TABLE INGREDIENTI (idIngr TEXT PRIMARY KEY, nome TEXT, isAllergene INT, tipoAllergene TEXT);
      CREATE TABLE PREPARAZIONE (idPiatto TEXT, idIngr TEXT, peso REAL);
      INSERT INTO RISTORANTE VALUES ('R1','Da Ciro','Via Roma 1'),('R2','Senza Glutine','Via Chiaia 5'),('R3','Nuovo Bistrot','Via Toledo 9');
      INSERT INTO MENU VALUES ('M1','R1','Pranzo','2024-05-01','12:30','fisso',25),('M2','R2','Cena','2024-05-02','20:00',NULL,NULL);
      INSERT INTO PIATTO VALUES ('P1','Pasta al pomodoro',12,'primo'),('P2','Risotto ai funghi',15,'primo'),('P3','Tagliata',22,'secondo');
      INSERT INTO INGREDIENTI VALUES ('I1','Farina 00',1,'glutine'),('I2','Riso',0,NULL),('I3','Manzo',0,NULL),('I4','Gamberi',1,'crostacei');
      INSERT INTO PREPARAZIONE VALUES ('P1','I1',100),('P2','I2',90),('P3','I3',250);
      INSERT INTO COMP_MENU VALUES ('M1','P1'),('M1','P3'),('M2','P2'),('M2','P3');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 7,
        title: 'AR: Ristoranti con maggior numero di piatti diversi per ogni anno',
        prompt: 'Fornisca l\'elenco dei nomi ed indirizzi dei ristoranti che, in ogni anno, hanno proposto il maggior numero di piatti diversi.',
        patterns: ['Massimo per gruppo (ogni anno)', 'π elimina duplicati piatto + due ℱ sequenziali'],
        rubric: [
          { label: 'Proiezione (Anno, idRist, idPiatto) per contare solo piatti DIVERSI', points: 2 },
          { label: 'Due ℱ sequenziali + ρ (per (Anno, idRist) poi MAX per Anno, zero conteggi innestati)', points: 3 },
          { label: 'Join vincitori + join con RISTORANTE e proiezione nome, indirizzo', points: 2 },
        ],
        solution: `\`\`\`text
-- 1) Proietto (Anno, idRist, idPiatto): π elimina i duplicati dello stesso piatto nello stesso anno
PR_Anno ← ρ_{Anno, idRist, idPiatto ← Anno(data), idRist, idPiatto}(
    π_{Anno(data), idRist, idPiatto}(MENU ⋈_{MENU.idMenu = COMP_MENU.idMenu} COMP_MENU)
)

-- 2) Conto i piatti diversi per (Anno, idRist)
Conteggi ← ρ_{Conteggi(Anno, idRist, NumPiatti)}((Anno, idRist) ℱ_{COUNT(idPiatto)}(PR_Anno))

-- 3) Massimo per ogni Anno
MaxAnno ← ρ_{MaxAnno(AnnoM, MaxPiatti)}((Anno) ℱ_{MAX(NumPiatti)}(Conteggi))

-- 4) Ristoranti vincitori con nome e indirizzo
Vincitori ← π_{idRist}(Conteggi ⋈_{Anno = AnnoM AND NumPiatti = MaxPiatti} MaxAnno)
Ris ← π_{nome, indirizzo}(RISTORANTE ⋈_{RISTORANTE.IdRist = Vincitori.idRist} Vincitori)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 7,
        title: 'SQL: Ristoranti che non hanno MAI servito piatti contenenti glutine',
        prompt: 'Fornisca l\'elenco di tutti quei ristoranti che non hanno MAI servito piatti contenenti glutine.',
        patterns: ['Logica negata MAI', 'NOT EXISTS su catena MENU → COMP_MENU → PREPARAZIONE → INGREDIENTI'],
        referenceSql: `SELECT R.IdRist, R.nome, R.indirizzo
FROM RISTORANTE AS R
WHERE NOT EXISTS (
    SELECT 1
    FROM MENU AS M
    JOIN COMP_MENU AS CM ON M.idMenu = CM.idMenu
    JOIN PREPARAZIONE AS PR ON CM.idPiatto = PR.idPiatto
    JOIN INGREDIENTI AS I ON PR.idIngr = I.idIngr
    WHERE M.idRist = R.IdRist
      AND I.tipoAllergene = 'glutine'
);`,
        rubric: [
          { label: 'Partenza da RISTORANTE (include anche ristoranti senza piatti con glutine/menu)', points: 2 },
          { label: 'NOT EXISTS (o NOT IN su IdRist) con join corretto fino a INGREDIENTI.tipoAllergene = \'glutine\'', points: 5 },
        ],
        solution: `\`\`\`sql
SELECT R.IdRist, R.nome, R.indirizzo
FROM RISTORANTE AS R
WHERE NOT EXISTS (
    SELECT 1
    FROM MENU AS M
    JOIN COMP_MENU AS CM ON M.idMenu = CM.idMenu
    JOIN PREPARAZIONE AS PR ON CM.idPiatto = PR.idPiatto
    JOIN INGREDIENTI AS I ON PR.idIngr = I.idIngr
    WHERE M.idRist = R.IdRist
      AND I.tipoAllergene = 'glutine'
);
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 6,
        title: 'Vincoli: FK piatto, implicazione allergene, PK preparazione, peso NOT NULL, almeno 1 ingrediente',
        prompt:
          'Implementare motivando tipologia:\n1. Un menu può contenere solo piatti esistenti;\n2. Se un ingrediente ha isAllergene=True, allora tipoAllergene deve essere valorizzato;\n3. Nella preparazione di un piatto lo stesso ingrediente non può essere presente più di una volta;\n4. Il peso di un ingrediente in una preparazione non può essere nullo;\n5. Un piatto deve essere preparato con almeno un ingrediente.',
        patterns: ['Quartetto completo + Doppio NOT EXISTS partecipazione totale'],
        rubric: [
          { label: '1. INTERRELAZIONALE: FK COMP_MENU.idPiatto → PIATTO(idPiatto)', points: 1 },
          { label: '2. ENNUPLA: CHECK (isAllergene = FALSE OR isAllergene IS NULL OR tipoAllergene IS NOT NULL)', points: 1.5 },
          { label: '3. INTRARELAZIONALE: PK (idPiatto, idIngr) su PREPARAZIONE', points: 1 },
          { label: '4. DOMINIO: peso NOT NULL su PREPARAZIONE', points: 1 },
          { label: '5. INTERRELAZIONALE: CREATE ASSERTION doppio NOT EXISTS su PIATTO/PREPARAZIONE', points: 1.5 },
        ],
        solution: `1. **Interrelazionale**: \`ALTER TABLE COMP_MENU ADD CONSTRAINT fk_cm_p FOREIGN KEY (idPiatto) REFERENCES PIATTO(idPiatto);\`
2. **Ennupla**: \`ALTER TABLE INGREDIENTI ADD CONSTRAINT chk_all CHECK (isAllergene = FALSE OR isAllergene IS NULL OR tipoAllergene IS NOT NULL);\`
3. **Intrarelazionale**: \`ALTER TABLE PREPARAZIONE ADD CONSTRAINT pk_prep PRIMARY KEY (idPiatto, idIngr);\`
4. **Dominio**: \`ALTER TABLE PREPARAZIONE ADD CONSTRAINT chk_peso CHECK (peso IS NOT NULL);\`
5. **Interrelazionale**: \`CREATE ASSERTION chk_p_ingr CHECK (NOT EXISTS (SELECT 1 FROM PIATTO AS P WHERE NOT EXISTS (SELECT 1 FROM PREPARAZIONE AS PR WHERE PR.idPiatto = P.idPiatto)));\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 6,
        title: 'Trigger su COMP_MENU: blocco duplicato tipoPiatto su menu fisso + aggiornamento prezzo',
        prompt: 'All\'inserimento di un nuovo piatto in un menu con tipoMenu="fisso": 1) controlla che non ci sia già nel menu un altro piatto con lo stesso tipoPiatto (altrimenti blocca con errore); 2) se può essere inserito, aggiorna il prezzo totale del menu aggiungendo il prezzo del piatto.',
        patterns: ['Trigger BEFORE INSERT validazione + UPDATE', 'NVL(prezzo, 0)'],
        rubric: [
          { label: 'BEFORE INSERT ON COMP_MENU FOR EACH ROW + controllo tipoMenu = \'fisso\'', points: 2 },
          { label: 'Verifica duplicato tipoPiatto nel menu + RAISE_APPLICATION_ERROR', points: 2 },
          { label: 'UPDATE MENU SET prezzo = NVL(prezzo, 0) + v_prezzo_piatto', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_piatto_menu_fisso
BEFORE INSERT ON COMP_MENU
FOR EACH ROW
DECLARE
    v_tipo_menu   MENU.tipoMenu%TYPE;
    v_tipo_piatto PIATTO.tipoPiatto%TYPE;
    v_prezzo_p    PIATTO.prezzo%TYPE;
    v_dup         INTEGER := 0;
BEGIN
    SELECT tipoMenu INTO v_tipo_menu FROM MENU WHERE idMenu = :NEW.idMenu;

    IF v_tipo_menu = 'fisso' THEN
        SELECT tipoPiatto, prezzo INTO v_tipo_piatto, v_prezzo_p
        FROM PIATTO WHERE idPiatto = :NEW.idPiatto;

        SELECT COUNT(*) INTO v_dup
        FROM COMP_MENU AS CM JOIN PIATTO AS P ON CM.idPiatto = P.idPiatto
        WHERE CM.idMenu = :NEW.idMenu AND P.tipoPiatto = v_tipo_piatto;

        IF v_dup > 0 THEN
            RAISE_APPLICATION_ERROR(-20001, 'Esiste gia un piatto dello stesso tipoPiatto nel menu fisso.');
        ELSE
            UPDATE MENU SET prezzo = NVL(prezzo, 0) + v_prezzo_p WHERE idMenu = :NEW.idMenu;
        END IF;
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: Ristorante / Menu / Menu_fisso / Componente_Menu / Bibita / Piatto',
        prompt: 'Si consideri la bozza di Class Diagram in figura. Effettuare ristrutturazione motivata e definire lo schema logico.',
        patterns: ['Gerarchia PARZIALE Menu←Menu_fisso (Strat. 2)', 'Gerarchia totale/disgiunta Componente_Menu (Strat. 3)'],
        umlSpec: {
          summary:
            'Ristorante(+Nome, +Indirizzo) 1 — 1..* Menu(+Data, +Ora, +Descrizione) ← Menu_fisso(+Prezzo); Menu 0..* — 1..* Componente_Menu(+prezzo) ← Bibita(+Descrizione, +Quantità) e Piatto(+Nome, +Tipo); Piatto 0..* — 1..* Ingrediente(+Nome, +Quantità).',
          originalMermaid: `classDiagram
  class Ristorante {
    +Nome
    +Indirizzo
  }
  class Menu {
    +Data
    +Ora
    +Descrizione
  }
  class Menu_fisso {
    +Prezzo
  }
  class Componente_Menu {
    +prezzo
  }
  class Bibita {
    +Descrizione
    +Quantita
  }
  class Piatto {
    +Nome
    +Tipo
  }
  class Ingrediente {
    +Nome
    +Quantita
  }
  Menu <|-- Menu_fisso
  Componente_Menu <|-- Bibita
  Componente_Menu <|-- Piatto
  Ristorante "1" -- "1..*" Menu : offerta
  Menu "0..*" -- "1..*" Componente_Menu : composizione
  Piatto "0..*" -- "1..*" Ingrediente : composizione`,
          mnCount: 2,
          minTablesHint: 8,
          hierarchies: [
            {
              id: 'h_menu',
              parent: 'Menu',
              children: ['Menu_fisso'],
              recommendedKind: 'parziale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Gerarchia PARZIALE (VIETATA Strategia 1!). Menu_fisso ha 1 solo attributo (Prezzo) e nessuna associazione → Strategia 2 su Menu con tipoMenu e Prezzo [0..1] + vincolo di ennupla.',
            },
            {
              id: 'h_comp',
              parent: 'Componente_Menu',
              children: ['Bibita', 'Piatto'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) evita di sdoppiare Menu—Componente_Menu e tiene pulita Piatto—Ingrediente.',
            },
          ],
          referenceMermaid: `classDiagram
  class Ristorante { +IdRist PK\n+Nome\n+Indirizzo }
  class Menu { +idMenu PK\n+Data\n+Ora\n+Descrizione\n+tipoMenu [0..1]\n+Prezzo [0..1] }
  class Componente_Menu { +idComp PK\n+prezzo }
  class Bibita { +idComp PK_FK\n+Descrizione\n+Quantita }
  class Piatto { +idComp PK_FK\n+Nome\n+Tipo }
  class Ingrediente { +idIngr PK\n+Nome }
  Ristorante "1" -- "1..*" Menu : offerta
  Menu "0..*" -- "1..*" Componente_Menu : composizione
  Componente_Menu "1" -- "0..1" Bibita : is_bibita
  Componente_Menu "1" -- "0..1" Piatto : is_piatto
  Piatto "0..*" -- "1..*" Ingrediente : preparazione`,
        },
        rubric: [
          { label: 'Gerarchia parziale Menu←Menu_fisso con Strategia 2 + vincolo tipoMenu/Prezzo', points: 2 },
          { label: 'Gerarchia Componente_Menu←(Bibita, Piatto) con Strategia 3 (o 1) + vincoli', points: 2 },
          { label: 'Schema logico coerente con 2 ponti M:N, PK surrogate e tutte le FK', points: 2 },
        ],
        solution: `Vedi svolgimento completo in \`report/tracce-risolte/2024-2026_TRACCE_RISOLTE.md\` (§3 Ex 05).
**Schema Logico**: \`RISTORANTE\`, \`MENU(idMenu, IdRist, Data, Ora, Descrizione, tipoMenu, Prezzo)\`, \`COMPONENTE_MENU\`, \`BIBITA\`, \`PIATTO\`, \`INGREDIENTE\`, \`COMP_MENU(idMenu, idComp)\`, \`PREPARAZIONE(idComp, idIngr, Quantita)\`.`,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 8,
        title: 'Funzione SQL Dinamico: piatti contenenti TUTTI gli ingredienti (;)',
        prompt: 'Usando SQL dinamico si scriva una funzione che riceve una lista di ingredienti separata da \';\' e dia in uscita l\'elenco dei piatti contenenti TUTTI gli ingredienti indicati (separati da \',\'). (Obbligatorio SQL dinamico)',
        patterns: ['SQL Dinamico TUTTI gli ID della lista', 'Parsing INSTR/SUBSTR su ;', 'SYS_REFCURSOR'],
        rubric: [
          { label: 'Parsing corretto su \';\' con gestione ultimo ingrediente', points: 2 },
          { label: 'v_query dinamica con IN (...) GROUP BY P.idPiatto, P.nome HAVING COUNT(DISTINCT I.nome) = v_n', points: 3 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + RTRIM(\',\')', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION piatti_tutti_ingredienti (p_ingr IN VARCHAR2)
RETURN VARCHAR2
IS
    v_str   VARCHAR2(4000);
    v_from  INTEGER := 1;
    v_pos   INTEGER;
    v_tok   VARCHAR2(200);
    v_lista VARCHAR2(4000) := '';
    v_n     INTEGER := 0;
    v_query VARCHAR2(4000);
    v_cur   SYS_REFCURSOR;
    v_nome  PIATTO.nome%TYPE;
    v_out   VARCHAR2(4000) := '';
BEGIN
    IF p_ingr IS NULL OR LENGTH(TRIM(p_ingr)) = 0 THEN RETURN ''; END IF;

    v_str := TRIM(p_ingr) || ';';
    LOOP
        v_pos := INSTR(v_str, ';', v_from);
        EXIT WHEN v_pos = 0;
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_tok) > 0 THEN
            v_lista := v_lista || '''' || v_tok || ''',';
            v_n := v_n + 1;
        END IF;
        v_from := v_pos + 1;
    END LOOP;
    IF v_n = 0 THEN RETURN ''; END IF;
    v_lista := RTRIM(v_lista, ',');

    v_query := 'SELECT P.nome FROM PIATTO P '
            || 'JOIN PREPARAZIONE PR ON P.idPiatto = PR.idPiatto '
            || 'JOIN INGREDIENTI I ON PR.idIngr = I.idIngr '
            || 'WHERE I.nome IN (' || v_lista || ') '
            || 'GROUP BY P.idPiatto, P.nome '
            || 'HAVING COUNT(DISTINCT I.nome) = ' || v_n;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_nome;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_nome || ',';
    END LOOP;
    CLOSE v_cur;
    RETURN RTRIM(v_out, ',');
END;
/
\`\`\``,
      },
    ],
  },
  {
    id: '21-01-2026',
    folder: '06-03-2026',
    title: '21 Gennaio 2026 — Compito A (Deposito all\'Ingrosso)',
    realDate: '21 Gennaio 2026',
    dateDiscrepancy: 'Archiviata nella cartella `06-03-2026/`, data reale `Appello 21 Gennaio 2026` letta in trasparenza sul retro di `2.jpg`.',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Deposito all\'Ingrosso e Ordinativi',
    hasAllowedFuncsBox: true,
    domainSummary:
      'ARTICOLO(CodA, Nome, Descrizione), DEPOSITO(CodA, Collocazione, Quantita, DataAgg), LISTINO(CodA, Quantita, Prezzo), ORDINATIVO(CodO, DataOrdine, CodAcquirente, DataInvio parziale, Completo \'N\'/\'S\'), ACQUIRENTE(PIVA, RagioneSociale, Via, Citta), COMPORD(CodO, CodA, Quantita, Prezzo).',
    schema: [
      { name: 'ARTICOLO', columns: [{ name: 'CodA', pk: true }, { name: 'Nome' }, { name: 'Descrizione' }] },
      { name: 'DEPOSITO', columns: [{ name: 'CodA', pk: true, fk: 'ARTICOLO.CodA' }, { name: 'Collocazione' }, { name: 'Quantita' }, { name: 'DataAgg' }] },
      { name: 'LISTINO', pkNote: 'PK (CodA, Quantita)', columns: [{ name: 'CodA', fk: 'ARTICOLO.CodA' }, { name: 'Quantita' }, { name: 'Prezzo' }] },
      { name: 'ORDINATIVO', columns: [{ name: 'CodO', pk: true }, { name: 'DataOrdine' }, { name: 'CodAcquirente', fk: 'ACQUIRENTE.PIVA' }, { name: 'DataInvio', nullable: true }, { name: 'Completo' }] },
      { name: 'ACQUIRENTE', columns: [{ name: 'PIVA', pk: true }, { name: 'RagioneSociale' }, { name: 'Via' }, { name: 'Citta' }] },
      { name: 'COMPORD', pkNote: 'PK (CodO, CodA)', columns: [{ name: 'CodO', fk: 'ORDINATIVO.CodO' }, { name: 'CodA', fk: 'ARTICOLO.CodA' }, { name: 'Quantita' }, { name: 'Prezzo' }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE ARTICOLO (CodA TEXT PRIMARY KEY, Nome TEXT, Descrizione TEXT);
      CREATE TABLE DEPOSITO (CodA TEXT PRIMARY KEY, Collocazione TEXT, Quantita INT, DataAgg TEXT);
      CREATE TABLE LISTINO (CodA TEXT, Quantita INT, Prezzo REAL);
      CREATE TABLE ACQUIRENTE (PIVA TEXT PRIMARY KEY, RagioneSociale TEXT, Via TEXT, Citta TEXT);
      CREATE TABLE ORDINATIVO (CodO TEXT PRIMARY KEY, DataOrdine TEXT, CodAcquirente TEXT, DataInvio TEXT, Completo TEXT);
      CREATE TABLE COMPORD (CodO TEXT, CodA TEXT, Quantita INT, Prezzo REAL);
      INSERT INTO ARTICOLO VALUES ('A1','Mouse Pro','Mouse ottico wireless ergonomico'),('A2','Tastiera Mech','Tastiera meccanica wireless');
      INSERT INTO DEPOSITO VALUES ('A1','S1',50,'2025-12-01'),('A2','S2',10,'2025-12-01');
      INSERT INTO ACQUIRENTE VALUES ('P1','Tech Srl','Via A','Napoli'),('P2','Beta Spa','Via B','Roma');
      INSERT INTO ORDINATIVO VALUES ('O1','2024-03-10','P1','2024-03-12','S'),('O2','2024-06-15','P2','2024-06-16','S'),('O3','2025-02-01','P2',NULL,'N'),('O4','2019-11-01','P1','2019-11-05','S');
      INSERT INTO COMPORD VALUES ('O1','A1',20,15),('O2','A1',35,14),('O3','A1',10,15),('O1','A2',5,60),('O4','A1',100,12);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 6,
        title: 'AR: Ordinativi non completi in cui TUTTI gli articoli hanno scorta sufficiente',
        prompt: 'Fornisce il codice degli ordinativi non completi in cui TUTTI gli articoli compresi nell\'ordinativo hanno scorta sufficiente in deposito per soddisfare la richiesta (commentare i passaggi effettuati).',
        patterns: ['TUTTI proprietà booleana via Logica Negata (\\)', 'Left Outer Join ⟕ per articoli assenti in deposito'],
        rubric: [
          { label: 'Selezione ordinativi non completi (Completo = \'N\') + ridenominazione Quantita di COMPORD/DEPOSITO', points: 2 },
          { label: 'Individuazione ordinativi insufficienti (QtaDep IS NULL OR QtaDep < QtaOrd) con ⟕', points: 2 },
          { label: 'Differenza \\ (OrdNonCompleti \\ OrdInsufficienti) con commenti ai passaggi', points: 2 },
        ],
        solution: `\`\`\`text
-- 1) Ordinativi non completi
OrdNonCompleti ← π_{CodO}(σ_{Completo = 'N'}(ORDINATIVO))

-- 2) Rinomino Quantita per evitare omonimie tra COMPORD e DEPOSITO
CompR ← ρ_{QtaOrd ← Quantita}(π_{CodO, CodA, Quantita}(COMPORD))
DepR  ← ρ_{QtaDep ← Quantita}(π_{CodA, Quantita}(DEPOSITO))

-- 3) Left Outer Join cosi anche articoli mancanti dal deposito risultano con QtaDep NULL
CompConDep ← CompR ⟕_{CompR.CodA = DepR.CodA} DepR

-- 4) Ordinativi con ALMENO UN articolo senza scorta sufficiente
OrdInsuff ← π_{CodO}(σ_{QtaDep IS NULL OR QtaDep < QtaOrd}(CompConDep))

-- 5) Sottrazione finale (intersecando con COMPORD per escludere ordini vuoti)
Ris ← (OrdNonCompleti ∩ π_{CodO}(COMPORD)) \\ OrdInsuff
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 6,
        title: 'SQL: Riepilogo articolo/anno (>=2020) + top acquirente e spesa',
        prompt: 'Per ogni articolo e per ogni anno, a partire dall\'anno 2020: codice, nome e descrizione articolo, anno, quantità totale venduta e guadagno complessivo, partita IVA e ragione sociale dell\'acquirente che in quell\'anno ha comprato il maggior numero di pezzi di quell\'articolo e la spesa sostenuta.',
        patterns: ['Doppia CREATE VIEW', 'Massimo per gruppo (articolo, anno) senza RANK()/WITH'],
        referenceSql: `CREATE VIEW TotaliArtAnno AS
SELECT C.CodA, EXTRACT(YEAR FROM O.DataOrdine) AS Anno,
       SUM(C.Quantita) AS QtaTotale, SUM(C.Quantita * C.Prezzo) AS GuadagnoTotale
FROM ORDINATIVO AS O
JOIN COMPORD AS C ON O.CodO = C.CodO
WHERE EXTRACT(YEAR FROM O.DataOrdine) >= 2020
GROUP BY C.CodA, EXTRACT(YEAR FROM O.DataOrdine);

CREATE VIEW AcquistiCliente AS
SELECT C.CodA, EXTRACT(YEAR FROM O.DataOrdine) AS Anno, O.CodAcquirente,
       SUM(C.Quantita) AS PezziAcq, SUM(C.Quantita * C.Prezzo) AS SpesaAcq
FROM ORDINATIVO AS O
JOIN COMPORD AS C ON O.CodO = C.CodO
WHERE EXTRACT(YEAR FROM O.DataOrdine) >= 2020
GROUP BY C.CodA, EXTRACT(YEAR FROM O.DataOrdine), O.CodAcquirente;

SELECT A.CodA, A.Nome, A.Descrizione, T.Anno, T.QtaTotale, T.GuadagnoTotale,
       ACQ.PIVA, ACQ.RagioneSociale, APC.SpesaAcq
FROM TotaliArtAnno AS T
JOIN ARTICOLO AS A ON T.CodA = A.CodA
JOIN AcquistiCliente AS APC ON T.CodA = APC.CodA AND T.Anno = APC.Anno
JOIN ACQUIRENTE AS ACQ ON APC.CodAcquirente = ACQ.PIVA
WHERE APC.PezziAcq = (
    SELECT MAX(APC2.PezziAcq)
    FROM AcquistiCliente AS APC2
    WHERE APC2.CodA = APC.CodA AND APC2.Anno = APC.Anno
)
ORDER BY T.Anno, A.CodA;`,
        rubric: [
          { label: 'Vista TotaliArtAnno (>= 2020) con SUM(Quantita) e SUM(Quantita * Prezzo)', points: 2 },
          { label: 'Vista AcquistiCliente + selezione top acquirente con subquery scalare MAX correlata', points: 3 },
          { label: 'Join con ARTICOLO e ACQUIRENTE, ZERO CTE WITH / window functions', points: 1 },
        ],
        solution: `\`\`\`sql
CREATE VIEW TotaliArtAnno AS
SELECT C.CodA, EXTRACT(YEAR FROM O.DataOrdine) AS Anno,
       SUM(C.Quantita) AS QtaTotale, SUM(C.Quantita * C.Prezzo) AS GuadagnoTotale
FROM ORDINATIVO AS O
JOIN COMPORD AS C ON O.CodO = C.CodO
WHERE EXTRACT(YEAR FROM O.DataOrdine) >= 2020
GROUP BY C.CodA, EXTRACT(YEAR FROM O.DataOrdine);

CREATE VIEW AcquistiCliente AS
SELECT C.CodA, EXTRACT(YEAR FROM O.DataOrdine) AS Anno, O.CodAcquirente,
       SUM(C.Quantita) AS PezziAcq, SUM(C.Quantita * C.Prezzo) AS SpesaAcq
FROM ORDINATIVO AS O
JOIN COMPORD AS C ON O.CodO = C.CodO
WHERE EXTRACT(YEAR FROM O.DataOrdine) >= 2020
GROUP BY C.CodA, EXTRACT(YEAR FROM O.DataOrdine), O.CodAcquirente;

SELECT A.CodA, A.Nome, A.Descrizione, T.Anno, T.QtaTotale, T.GuadagnoTotale,
       ACQ.PIVA, ACQ.RagioneSociale, APC.SpesaAcq
FROM TotaliArtAnno AS T
JOIN ARTICOLO AS A ON T.CodA = A.CodA
JOIN AcquistiCliente AS APC ON T.CodA = APC.CodA AND T.Anno = APC.Anno
JOIN ACQUIRENTE AS ACQ ON APC.CodAcquirente = ACQ.PIVA
WHERE APC.PezziAcq = (
    SELECT MAX(APC2.PezziAcq)
    FROM AcquistiCliente AS APC2
    WHERE APC2.CodA = APC.CodA AND APC2.Anno = APC.Anno
)
ORDER BY T.Anno, A.CodA;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 5,
        title: 'Vincoli: PK COMPORD, inviato⇒completo, listino decrescente, FK articolo',
        prompt:
          'Codificare i seguenti vincoli specificandone la tipologia:\n1. Un articolo non compare più di una volta nello stesso ordinativo;\n2. Un ordinativo inviato deve essere completo;\n3. Il prezzo di listino di un articolo cala per quantitativi superiori;\n4. Un ordinativo può riferirsi solo ad articoli esistenti.',
        patterns: ['PK composta', 'Ennupla implicazione', 'Assertion monotonia intrarelazionale', 'FK'],
        rubric: [
          { label: '1. INTRARELAZIONALE: PK (CodO, CodA) su COMPORD', points: 1 },
          { label: '2. ENNUPLA: CHECK (DataInvio IS NULL OR Completo = \'S\')', points: 1.5 },
          { label: '3. INTRARELAZIONALE: CREATE ASSERTION su LISTINO L1, L2 (L1.Quantita < L2.Quantita AND L1.Prezzo <= L2.Prezzo)', points: 1.5 },
          { label: '4. INTERRELAZIONALE: FK COMPORD.CodA → ARTICOLO(CodA)', points: 1 },
        ],
        solution: `1. **Intrarelazionale**: \`ALTER TABLE COMPORD ADD CONSTRAINT pk_compord PRIMARY KEY (CodO, CodA);\`
2. **Ennupla**: \`ALTER TABLE ORDINATIVO ADD CONSTRAINT chk_inv_comp CHECK (DataInvio IS NULL OR Completo = 'S');\`
3. **Intrarelazionale**: \`CREATE ASSERTION chk_listino CHECK (NOT EXISTS (SELECT 1 FROM LISTINO AS L1 JOIN LISTINO AS L2 ON L1.CodA = L2.CodA WHERE L1.Quantita < L2.Quantita AND L1.Prezzo <= L2.Prezzo));\`
4. **Interrelazionale**: \`ALTER TABLE COMPORD ADD CONSTRAINT fk_comp_art FOREIGN KEY (CodA) REFERENCES ARTICOLO(CodA);\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: Venditore / TipoArticolo / ArticoloFisico / Deposito / HW / SW',
        prompt: 'Dato il modello concettuale in figura:\n- Effettuare la ristrutturazione (con disegno) e motivarne il processo (4 punti);\n- Tradurre nel modello logico (2 punti).',
        patterns: ['Analisi 2 cicli (non ridondanti)', 'Gerarchia HW/SW (Strat. 3)', 'Ricorsiva M:N compatibilità'],
        umlSpec: {
          summary:
            'Venditore(+PI, +Indirizzo, +RagioneSociale, +Homepage) 1..* — 1..* TipoArticolo(+Prodotto, +Versione, +Descrizione) [ricorsiva 0..* comp/compatibile]; TipoArticolo 1 — 0..* ArticoloFisico(+NSerie, +DataProduzione, +Produttore, +DataAcquisizione); Venditore 1 — 1..* ArticoloFisico; Venditore 1 — 1..* Deposito(+Indirizzo, +Luogo, +Accesso); ArticoloFisico ← HW(+CodiceBarre, +Peso, +Dimensioni, +TipoConsegna, +Corriere) [1..* — 1 Deposito] e SW(+Path, +SitoDownload, +Dim, +Formato).',
          originalMermaid: `classDiagram
  class Venditore {
    +PI
    +Indirizzo
    +RagioneSociale
    +Homepage
  }
  class TipoArticolo {
    +Prodotto
    +Versione
    +Descrizione
  }
  class ArticoloFisico {
    +NSerie
    +DataProduzione
    +Produttore
    +DataAcquisizione
  }
  class HW {
    +CodiceBarre
    +Peso
    +Dimensioni
    +TipoConsegna
    +Corriere
  }
  class SW {
    +Path
    +SitoDownload
    +Dim
    +Formato
  }
  class Deposito {
    +Indirizzo
    +Luogo
    +Accesso
  }
  ArticoloFisico <|-- HW
  ArticoloFisico <|-- SW
  Venditore "1..*" -- "1..*" TipoArticolo : in / Ha
  TipoArticolo "0..*" -- "0..*" TipoArticolo : comp / compatibile
  TipoArticolo "1" -- "0..*" ArticoloFisico : descritto_da / esemplare
  Venditore "1" -- "1..*" ArticoloFisico : proprieta / gestisce
  Venditore "1" -- "1..*" Deposito : reparto / Usa
  Deposito "1" -- "1..*" HW : custodito / ospita`,
          mnCount: 2,
          minTablesHint: 8,
          hierarchies: [
            {
              id: 'h_artfis',
              parent: 'ArticoloFisico',
              children: ['HW', 'SW'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) evita 9 campi NULL e mantiene uniche le FK di ArticoloFisico verso Venditore e TipoArticolo.',
            },
          ],
          referenceMermaid: `classDiagram
  class Venditore { +PI PK\n+Indirizzo\n+RagioneSociale\n+Homepage }
  class TipoArticolo { +CodTipo PK\n+Prodotto\n+Versione\n+Descrizione }
  class ArticoloFisico { +NSerie PK\n+DataProduzione\n+Produttore\n+DataAcquisizione }
  class Deposito { +CodDeposito PK\n+Indirizzo\n+Luogo\n+Accesso }
  class HW { +NSerie PK_FK\n+CodiceBarre\n+Peso\n+Dimensioni\n+TipoConsegna\n+Corriere }
  class SW { +NSerie PK_FK\n+Path\n+SitoDownload\n+Dim\n+Formato }
  Venditore "1..*" -- "1..*" TipoArticolo : ha
  TipoArticolo "0..*" -- "0..*" TipoArticolo : compatibile
  TipoArticolo "1" -- "0..*" ArticoloFisico : esemplare
  Venditore "1" -- "1..*" ArticoloFisico : gestisce
  Venditore "1" -- "1..*" Deposito : usa
  ArticoloFisico "1" -- "0..1" HW : is_hw
  ArticoloFisico "1" -- "0..1" SW : is_sw
  Deposito "1" -- "1..*" HW : ospita`,
        },
        rubric: [
          { label: 'Analisi dei 2 cicli (non ridondanti + vincolo coerenza Deposito–Venditore)', points: 1.5 },
          { label: 'Eliminazione gerarchia ArticoloFisico←(HW, SW) con motivazione e vincoli residui', points: 2.5 },
          { label: 'Schema logico coerente con 2 ponti M:N (Catalogo, Compatibilita) e tutte le FK', points: 2 },
        ],
        solution: `Vedi svolgimento dettagliato in \`report/tracce-risolte/2024-2026_TRACCE_RISOLTE.md\` (§5 Ex 04).
**Schema Logico (Strategia 3)**: \`VENDITORE\`, \`TIPO_ARTICOLO\`, \`DEPOSITO\`, \`ARTICOLO_FISICO\`, \`HW\`, \`SW\`, \`CATALOGO(PI, CodTipo)\`, \`COMPATIBILITA(CodTipo1, CodTipo2)\`.`,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 6,
        title: 'Trigger BEFORE UPDATE Completo \'N\'→\'S\': verifica scorte o aggiorna DEPOSITO',
        hasAllowedFuncsBox: true,
        prompt:
          'Azionato quando Completo passa da \'N\' a \'S\': verifica che DEPOSITO disponga delle quantità richieste per ciascun articolo dell\'ordinativo. Se no, riaggiorna Completo a \'N\'; altrimenti sottrae le quantità da DEPOSITO e aggiorna DataAgg.',
        patterns: ['Trigger BEFORE UPDATE OF Completo', 'Modifica :NEW.Completo := \'N\'', 'Loop aggiornamento DEPOSITO + SYSDATE'],
        rubric: [
          { label: 'BEFORE UPDATE OF Completo ON ORDINATIVO FOR EACH ROW WHEN (OLD.Completo=\'N\' AND NEW.Completo=\'S\')', points: 2 },
          { label: 'Controllo scorte con LEFT OUTER JOIN (gestisce articoli assenti dal deposito!)', points: 2 },
          { label: 'Fallback :NEW.Completo := \'N\' oppure loop UPDATE DEPOSITO con SYSDATE', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_completa_ordinativo
BEFORE UPDATE OF Completo ON ORDINATIVO
FOR EACH ROW
WHEN (OLD.Completo = 'N' AND NEW.Completo = 'S')
DECLARE
    v_insuff INTEGER := 0;
BEGIN
    SELECT COUNT(*) INTO v_insuff
    FROM COMPORD AS C
    LEFT OUTER JOIN DEPOSITO AS D ON C.CodA = D.CodA
    WHERE C.CodO = :NEW.CodO
      AND (D.Quantita IS NULL OR D.Quantita < C.Quantita);

    IF v_insuff > 0 THEN
        :NEW.Completo := 'N';
    ELSE
        FOR r IN (SELECT CodA, Quantita FROM COMPORD WHERE CodO = :NEW.CodO) LOOP
            UPDATE DEPOSITO
            SET Quantita = Quantita - r.Quantita, DataAgg = SYSDATE
            WHERE CodA = r.CodA;
        END LOOP;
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
        title: 'Funzione SQL Dinamico: articoli con TUTTE le parole in Descrizione (#)',
        hasAllowedFuncsBox: true,
        reuseNote: 'Clone strutturale di 19-01-2023 Ex 07!',
        prompt:
          'Utilizzando esclusivamente SQL DINAMICO (e le 7 funzioni ammesse) si scriva una funzione che riceve parole separate da \'#\'. Recupera CodA, Nome e Descrizione degli articoli che hanno TUTTE le parole in Descrizione, restituendo una stringa con campi separati da \',\' e righe da \';\'.',
        patterns: ['SQL Dinamico TUTTE le parole in Descrizione (LIKE AND)', 'Solo 7 funzioni ammesse', 'SYS_REFCURSOR'],
        rubric: [
          { label: 'Parsing corretto su \'#\' usando SOLO INSTR/SUBSTR/LENGTH/TRIM (ultimo token gestito!)', points: 2 },
          { label: 'v_query dinamica con AND Descrizione LIKE \'%parola%\' (senza ; finale)', points: 2 },
          { label: 'SYS_REFCURSOR + formattazione CodA,Nome,Descrizione; + CLOSE + RTRIM', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION cerca_articoli_parole (p_parole IN VARCHAR2)
RETURN VARCHAR2
IS
    v_str   VARCHAR2(4000);
    v_from  INTEGER := 1;
    v_pos   INTEGER;
    v_tok   VARCHAR2(200);
    v_query VARCHAR2(4000);
    v_cur   SYS_REFCURSOR;
    v_coda  ARTICOLO.CodA%TYPE;
    v_nome  ARTICOLO.Nome%TYPE;
    v_desc  ARTICOLO.Descrizione%TYPE;
    v_out   VARCHAR2(32767) := '';
BEGIN
    IF p_parole IS NULL OR LENGTH(TRIM(p_parole)) = 0 THEN RETURN ''; END IF;

    v_query := 'SELECT CodA, Nome, Descrizione FROM ARTICOLO WHERE 1 = 1';
    v_str   := TRIM(p_parole) || '#';

    LOOP
        v_pos := INSTR(v_str, '#', v_from);
        EXIT WHEN v_pos = 0;
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_tok) > 0 THEN
            v_query := v_query || ' AND Descrizione LIKE ''%' || v_tok || '%''';
        END IF;
        v_from := v_pos + 1;
    END LOOP;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_coda, v_nome, v_desc;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_coda || ',' || v_nome || ',' || v_desc || ';';
    END LOOP;
    CLOSE v_cur;
    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
    ],
  },
  {
    id: '22-06-2026',
    folder: '22-06-2026',
    title: '22 Giugno 2026 — Parchi Archeologici e Droni',
    realDate: '22 Giugno 2026',
    format: 'SDOPPIATO_4H',
    durationMinutes: 240,
    domainName: 'Monitoraggio Parchi Archeologici con Droni',
    reuseBadge: 'UML Ex 04 RIUSATO IDENTICO da 10-11-2023 A/C!',
    hasAllowedFuncsBox: true,
    domainSummary:
      'PARCO(IdParco, Nome, Regione, EnteGestore, EstensioneEttari), ZONA(IdParco, CodZona, NomeZona, LivelloRischio, AreaMq), DRONE(IdDrone, CodiceSeriale, Modello, AutonomiaMinuti, StatoOperativo), SENSORE(IdSensore, TipoSensore, Risoluzione, CostoOrario), DOTAZIONE(IdDrone, IdSensore, DataInstallazione), PILOTA(IdPilota, Nome, Cognome, Email, NumLicenza, LivelloAbilitazione), MISSIONE(IdMissione, IdParco, CodZona, IdDrone, IdPilota, DataOraInizio, DataOraFine, TipoMissione, Priorità, Stato), RICHIESTA_SENSORE(IdMissione, IdSensore).',
    schema: [
      { name: 'PARCO', columns: [{ name: 'IdParco', pk: true }, { name: 'Nome' }, { name: 'Regione' }, { name: 'EnteGestore' }, { name: 'EstensioneEttari' }] },
      { name: 'ZONA', columns: [{ name: 'IdParco', pk: true, fk: 'PARCO.IdParco' }, { name: 'CodZona', pk: true }, { name: 'NomeZona' }, { name: 'LivelloRischio' }, { name: 'AreaMq' }] },
      { name: 'DRONE', columns: [{ name: 'IdDrone', pk: true }, { name: 'CodiceSeriale' }, { name: 'Modello' }, { name: 'AutonomiaMinuti' }, { name: 'StatoOperativo' }] },
      { name: 'SENSORE', columns: [{ name: 'IdSensore', pk: true }, { name: 'TipoSensore' }, { name: 'Risoluzione' }, { name: 'CostoOrario' }] },
      { name: 'DOTAZIONE', columns: [{ name: 'IdDrone', pk: true, fk: 'DRONE.IdDrone' }, { name: 'IdSensore', pk: true, fk: 'SENSORE.IdSensore' }, { name: 'DataInstallazione' }] },
      { name: 'PILOTA', columns: [{ name: 'IdPilota', pk: true }, { name: 'Nome' }, { name: 'Cognome' }, { name: 'Email' }, { name: 'NumLicenza' }, { name: 'LivelloAbilitazione' }] },
      { name: 'MISSIONE', columns: [{ name: 'IdMissione', pk: true }, { name: 'IdParco', fk: 'ZONA.IdParco' }, { name: 'CodZona', fk: 'ZONA.CodZona' }, { name: 'IdDrone', fk: 'DRONE.IdDrone' }, { name: 'IdPilota', fk: 'PILOTA.IdPilota' }, { name: 'DataOraInizio' }, { name: 'DataOraFine', nullable: true }, { name: 'TipoMissione' }, { name: 'Priorità' }, { name: 'Stato' }] },
      { name: 'RICHIESTA_SENSORE', columns: [{ name: 'IdMissione', pk: true, fk: 'MISSIONE.IdMissione' }, { name: 'IdSensore', pk: true, fk: 'SENSORE.IdSensore' }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE PARCO (IdParco TEXT PRIMARY KEY, Nome TEXT, Regione TEXT, EnteGestore TEXT, EstensioneEttari REAL);
      CREATE TABLE ZONA (IdParco TEXT, CodZona TEXT, NomeZona TEXT, LivelloRischio TEXT, AreaMq REAL, PRIMARY KEY(IdParco, CodZona));
      CREATE TABLE DRONE (IdDrone TEXT PRIMARY KEY, CodiceSeriale TEXT, Modello TEXT, AutonomiaMinuti INT, StatoOperativo TEXT);
      CREATE TABLE SENSORE (IdSensore TEXT PRIMARY KEY, TipoSensore TEXT, Risoluzione TEXT, CostoOrario REAL);
      CREATE TABLE DOTAZIONE (IdDrone TEXT, IdSensore TEXT, DataInstallazione TEXT, PRIMARY KEY(IdDrone, IdSensore));
      CREATE TABLE PILOTA (IdPilota TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Email TEXT, NumLicenza TEXT, LivelloAbilitazione TEXT);
      CREATE TABLE MISSIONE (IdMissione TEXT PRIMARY KEY, IdParco TEXT, CodZona TEXT, IdDrone TEXT, IdPilota TEXT, DataOraInizio TEXT, DataOraFine TEXT, TipoMissione TEXT, Priorità TEXT, Stato TEXT);
      CREATE TABLE RICHIESTA_SENSORE (IdMissione TEXT, IdSensore TEXT, PRIMARY KEY(IdMissione, IdSensore));
      INSERT INTO PARCO VALUES ('PA1','Pompei','Campania','MiC',66),('PA2','Paestum','Campania','MiC',120),('PA3','Ostia Antica','Lazio','MiC',150),('PA4','Villa Adriana','Lazio','MiC',80);
      INSERT INTO ZONA VALUES ('PA1','Z1','Foro','ALTO',5000),('PA2','Z1','Templi','MEDIO',7000),('PA3','Z1','Teatro','BASSO',4000),('PA4','Z1','Canopo','ALTO',3000);
      INSERT INTO DRONE VALUES ('D1','SN1','Matrice',45,'DISPONIBILE'),('D2','SN2','Mavic',25,'MANUTENZIONE');
      INSERT INTO SENSORE VALUES ('S1','LiDAR','MOLTO_ALTA',150),('S2','RGB','ALTA',50),('S3','Termica','MEDIA',90);
      INSERT INTO DOTAZIONE VALUES ('D1','S2','2026-01-10'),('D2','S1','2026-01-11');
      INSERT INTO PILOTA VALUES ('PI1','Marco','Rossi','m@u.it','L1','ESPERTO'),('PI2','Giulia','Neri','g@u.it','L2','BASE');
      INSERT INTO MISSIONE VALUES ('M1','PA1','Z1','D1','PI1','2026-06-01 09:00','2026-06-01 10:00','Rilievo','URGENTE','TERMINATA');
      INSERT INTO MISSIONE VALUES ('M2','PA2','Z1','D1','PI2','2026-06-02 09:00','2026-06-02 10:00','Rilievo','MEDIA','TERMINATA');
      INSERT INTO MISSIONE VALUES ('M3','PA3','Z1','D1','PI1','2026-06-03 09:00','2026-06-03 10:00','Rilievo','ALTA','TERMINATA');
      INSERT INTO MISSIONE VALUES ('M4','PA4','Z1','D1','PI2','2026-06-04 09:00','2026-06-04 10:00','Rilievo','BASSO','TERMINATA');
      INSERT INTO RICHIESTA_SENSORE VALUES ('M1','S1'),('M1','S2'),('M2','S2'),('M3','S1'),('M3','S3'),('M4','S2');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: 'AR: Tipo, risoluzione e num. installazioni dei sensori urgenti non su droni DISPONIBILI',
        prompt: 'Restituisca il tipo dei sensori, la risoluzione ed il numero di installazioni di quel tipo di sensore, che sono stati richiesti da almeno una missione urgente, ma che non risultano installati su nessun drone attualmente DISPONIBILE.',
        patterns: ['Logica negata (\\)', 'Aggregazione ℱ_{COUNT} per TipoSensore + Left Outer Join ⟕'],
        rubric: [
          { label: 'SensUrgenti (Priorità=\'URGENTE\') e SensSuDisp (StatoOperativo=\'DISPONIBILE\') + differenza \\', points: 4 },
          { label: 'Conteggio installazioni per TipoSensore con ℱ_{COUNT(IdDrone)} + ρ + join finale', points: 4 },
        ],
        solution: `\`\`\`text
-- 1) Sensori richiesti da almeno una missione URGENTE
MissUrg ← π_{IdMissione}(σ_{Priorità = 'URGENTE'}(MISSIONE))
SensUrg ← π_{IdSensore}(RICHIESTA_SENSORE ⋈_{RICHIESTA_SENSORE.IdMissione = MissUrg.IdMissione} MissUrg)

-- 2) Sensori installati su almeno un drone attualmente DISPONIBILE
DroniDisp ← π_{IdDrone}(σ_{StatoOperativo = 'DISPONIBILE'}(DRONE))
SensDisp ← π_{IdSensore}(DOTAZIONE ⋈_{DOTAZIONE.IdDrone = DroniDisp.IdDrone} DroniDisp)

-- 3) Differenza: richiesti da urgente ma non su droni DISPONIBILI
SensFiltrati ← SensUrg \\ SensDisp

-- 4) Numero di installazioni per TipoSensore (con ⟕ per includere anche chi ha 0 installazioni)
InstTipo ← ρ_{InstTipo(TipoSensore, NumInstallazioni)}(
    (TipoSensore) ℱ_{COUNT(IdDrone)}(SENSORE ⟕_{SENSORE.IdSensore = DOTAZIONE.IdSensore} DOTAZIONE)
)

-- 5) Proiezione finale
InfoSens ← π_{TipoSensore, Risoluzione}(SENSORE ⋈_{SENSORE.IdSensore = SensFiltrati.IdSensore} SensFiltrati)
Ris ← π_{TipoSensore, Risoluzione, NumInstallazioni}(InfoSens ⋈_{InfoSens.TipoSensore = InstTipo.TipoSensore} InstTipo)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: 'SQL: Parchi con costo sensori superiore alla media della stessa regione',
        prompt: 'Restituisca nome, regione e costo totale dei sensori per i parchi il cui costo complessivo dei sensori richiesti dalle missioni è superiore alla media dei costi complessivi calcolati sui parchi della stessa regione.',
        patterns: ['Sopra la media del proprio gruppo', 'CREATE VIEW + subquery scalare AVG correlata su Regione'],
        referenceSql: `CREATE VIEW CostiParchi AS
SELECT P.IdParco, P.Nome, P.Regione, SUM(S.CostoOrario) AS CostoTotale
FROM PARCO AS P
JOIN MISSIONE AS M ON P.IdParco = M.IdParco
JOIN RICHIESTA_SENSORE AS RS ON M.IdMissione = RS.IdMissione
JOIN SENSORE AS S ON RS.IdSensore = S.IdSensore
GROUP BY P.IdParco, P.Nome, P.Regione;

SELECT C1.Nome, C1.Regione, C1.CostoTotale
FROM CostiParchi AS C1
WHERE C1.CostoTotale > (
    SELECT AVG(C2.CostoTotale)
    FROM CostiParchi AS C2
    WHERE C2.Regione = C1.Regione
);`,
        rubric: [
          { label: 'CREATE VIEW CostiParchi con join PARCO→MISSIONE→RICHIESTA_SENSORE→SENSORE e SUM(CostoOrario)', points: 4 },
          { label: 'Subquery scalare correlata C1.CostoTotale > (SELECT AVG(C2.CostoTotale) ... WHERE C2.Regione = C1.Regione)', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE VIEW CostiParchi AS
SELECT P.IdParco, P.Nome, P.Regione, SUM(S.CostoOrario) AS CostoTotale
FROM PARCO AS P
JOIN MISSIONE AS M ON P.IdParco = M.IdParco
JOIN RICHIESTA_SENSORE AS RS ON M.IdMissione = RS.IdMissione
JOIN SENSORE AS S ON RS.IdSensore = S.IdSensore
GROUP BY P.IdParco, P.Nome, P.Regione;

SELECT C1.Nome, C1.Regione, C1.CostoTotale
FROM CostiParchi AS C1
WHERE C1.CostoTotale > (
    SELECT AVG(C2.CostoTotale)
    FROM CostiParchi AS C2
    WHERE C2.Regione = C1.Regione
);
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: 'Vincoli: seriale unico, FK pilota, sensore installato prima, urgente⇒esperto, estensione>0',
        prompt:
          'Codificare i seguenti vincoli specificandone la tipologia:\n1. Due droni non possono avere lo stesso codice seriale.\n2. I piloti di una missione devono essere precedentemente registrati.\n3. Un sensore richiesto da una missione deve essere installato sul drone prima dell\'inizio della missione.\n4. Una missione con priorità URGENTE può essere svolta solo da un pilota con livello di Abilitazione ESPERTO.\n5. L\'estensione di un parco deve essere sempre positiva.',
        patterns: ['UNIQUE', 'FK', 'Doppia Assertion Interrelazionale', 'CHECK di Dominio'],
        rubric: [
          { label: '1. INTRARELAZIONALE: UNIQUE (CodiceSeriale) su DRONE', points: 1 },
          { label: '2. INTERRELAZIONALE: FK MISSIONE.IdPilota → PILOTA(IdPilota)', points: 1 },
          { label: '3. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (sensore non installato prima su quel drone)', points: 2 },
          { label: '4. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (URGENTE e pilota <> ESPERTO)', points: 2 },
          { label: '5. DOMINIO: CHECK (EstensioneEttari > 0)', points: 1 },
        ],
        solution: `1. **Intrarelazionale**: \`ALTER TABLE DRONE ADD CONSTRAINT uq_ser UNIQUE (CodiceSeriale);\`
2. **Interrelazionale**: \`ALTER TABLE MISSIONE ADD CONSTRAINT fk_m_pil FOREIGN KEY (IdPilota) REFERENCES PILOTA(IdPilota);\`
3. **Interrelazionale**: \`CREATE ASSERTION chk_sens_inst CHECK (NOT EXISTS (SELECT 1 FROM RICHIESTA_SENSORE AS RS JOIN MISSIONE AS M ON RS.IdMissione=M.IdMissione WHERE NOT EXISTS (SELECT 1 FROM DOTAZIONE AS D WHERE D.IdDrone=M.IdDrone AND D.IdSensore=RS.IdSensore AND D.DataInstallazione < M.DataOraInizio)));\`
4. **Interrelazionale**: \`CREATE ASSERTION chk_urg_esp CHECK (NOT EXISTS (SELECT 1 FROM MISSIONE AS M JOIN PILOTA AS P ON M.IdPilota=P.IdPilota WHERE M.Priorità='URGENTE' AND (P.LivelloAbilitazione <> 'ESPERTO' OR P.LivelloAbilitazione IS NULL)));\`
5. **Dominio**: \`ALTER TABLE PARCO ADD CONSTRAINT chk_ext CHECK (EstensioneEttari > 0);\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: 'Ristrutturazione UML: Elemento / Album / Picture / Categoria / Keywords',
        reuseNote: 'RIUSATO IDENTICO da 10-11-2023 Compiti A e C!',
        prompt: 'Dato il modello concettuale in figura:\n- Effettuare la ristrutturazione (con disegno) e motivarne il processo (5 punti);\n- Tradurre nel modello logico (3 punti).',
        patterns: ['Pattern Composite (Elemento–Album)', 'Gerarchia Strat. 3 o 1', 'Ricorsiva Categoria'],
        umlSpec: {
          summary: 'Identico a 10-11-2023 A/C: Elemento(+nome, +descrizione) ← Album(), Picture(+pathname); Elemento 0..* — 0..1 Album; Picture 0..* — 0..* Keywords(+parola); Categoria(+nome) 1..* — 1..* Keywords; Categoria ricorsiva 0..1 — 0..*; Album 0..* — 1 Categoria.',
          originalMermaid: `classDiagram
  class Elemento {
    +nome
    +descrizione
  }
  class Album
  class Picture {
    +pathname
  }
  class Categoria {
    +nome
  }
  class Keywords {
    +parola
  }
  Elemento <|-- Album
  Elemento <|-- Picture
  Elemento "0..*" -- "0..1" Album : contiene / In
  Picture "0..*" -- "0..*" Keywords : InP / HaK
  Categoria "1..*" -- "1..*" Keywords : Ha / contiene
  Categoria "0..1" -- "0..*" Categoria : Supcateg / Sottcat
  Album "0..*" -- "1" Categoria : DiAlbum / Hacat`,
          mnCount: 2,
          minTablesHint: 6,
          hierarchies: [
            {
              id: 'h_el26',
              parent: 'Elemento',
              children: ['Album', 'Picture'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Identico a 10-11-2023: Strategia 3 (1 — 0..1) o Strategia 1 con vincoli espliciti.',
            },
          ],
          referenceMermaid: `classDiagram
  class Elemento { +IdElemento PK\n+nome\n+descrizione }
  class Album { +IdElemento PK_FK }
  class Picture { +IdElemento PK_FK\n+pathname }
  class Categoria { +NomeCat PK }
  class Keywords { +parola PK }
  Elemento "0..*" -- "0..1" Album : in / contiene
  Elemento "1" -- "0..1" Album : is_album
  Elemento "1" -- "0..1" Picture : is_picture
  Album "0..*" -- "1" Categoria : hacat
  Categoria "0..*" -- "0..1" Categoria : sottcat / supcateg
  Picture "0..*" -- "0..*" Keywords : haK
  Categoria "1..*" -- "1..*" Keywords : contiene`,
        },
        rubric: [
          { label: 'Eliminazione gerarchia Elemento con motivazione e vincoli residui', points: 3 },
          { label: 'Disegno ristrutturato + analisi ciclo non ridondante + chiavi surrogate', points: 2 },
          { label: 'Schema logico coerente con 2 ponti M:N e tutte le FK', points: 3 },
        ],
        solution: `Identico a \`10-11-2023\` Ex 04 (vedi §6 Ex 04 in \`2024-2026_TRACCE_RISOLTE.md\`).`,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 7,
        title: 'Trigger 1: blocco missione URGENTE se drone non DISPONIBILE o autonomia < 30',
        hasAllowedFuncsBox: true,
        prompt: 'Si implementi un trigger che impedisca l\'inserimento di una missione con priorità URGENTE se il drone assegnato non è attualmente DISPONIBILE oppure se è disponibile ma la sua autonomia è inferiore ai 30 minuti.',
        patterns: ['Trigger validazione semplice BEFORE INSERT', 'WHEN (NEW.Priorità = \'URGENTE\')', 'RAISE_APPLICATION_ERROR'],
        rubric: [
          { label: 'BEFORE INSERT ON MISSIONE FOR EACH ROW WHEN (NEW.Priorità = \'URGENTE\')', points: 2 },
          { label: 'SELECT StatoOperativo, AutonomiaMinuti INTO ... FROM DRONE WHERE IdDrone = :NEW.IdDrone', points: 3 },
          { label: 'IF v_stato <> \'DISPONIBILE\' OR v_autonomia < 30 THEN RAISE_APPLICATION_ERROR(-20001, ...)', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_blocco_missione_urgente
BEFORE INSERT ON MISSIONE
FOR EACH ROW
WHEN (NEW.Priorità = 'URGENTE')
DECLARE
    v_stato     DRONE.StatoOperativo%TYPE;
    v_autonomia DRONE.AutonomiaMinuti%TYPE;
BEGIN
    SELECT StatoOperativo, AutonomiaMinuti
    INTO v_stato, v_autonomia
    FROM DRONE
    WHERE IdDrone = :NEW.IdDrone;

    IF v_stato <> 'DISPONIBILE' OR v_autonomia < 30 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Drone non disponibile o autonomia inferiore a 30 minuti.');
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
        title: 'Trigger 2 complesso: sensori mancanti + SYSDATETIME() + zona già IN_CORSO',
        hasAllowedFuncsBox: true,
        prompt:
          'All\'inserimento di una missione:\n1. Verifica che tutti i sensori richiesti siano installati sul drone assegnato; se no blocca con errore contenente l\'elenco dei sensori mancanti (IdSensore, TipoSensore, Risoluzione).\n2. Se tutti installati, imposta DataOraInizio := SYSDATETIME().\n3. Verifica che nella stessa zona non sia già presente un\'altra missione IN_CORSO; se esiste stampa IdMissione, DataOraInizio, Stato della missione attiva e va in errore.\n4. Se tutto ok imposta Stato := \'IN_CORSO\'.',
        patterns: ['Trigger BEFORE INSERT multi-step', 'SYSDATETIME() richiesta espressamente', 'Cursore mancanti + DBMS_OUTPUT + RAISE_APPLICATION_ERROR'],
        rubric: [
          { label: 'BEFORE INSERT ON MISSIONE FOR EACH ROW (obbligatorio per settare :NEW.DataOraInizio e :NEW.Stato)', points: 2 },
          { label: 'Controllo 1: cursore sensori mancanti + elenco concatenato in RAISE_APPLICATION_ERROR', points: 4 },
          { label: 'Impostazione :NEW.DataOraInizio := SYSDATETIME() come richiesto dalla traccia', points: 2 },
          { label: 'Controllo 2: missione IN_CORSO in stessa (IdParco, CodZona) + DBMS_OUTPUT.PUT_LINE + errore, altrimenti :NEW.Stato := \'IN_CORSO\'', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_avvio_missione
BEFORE INSERT ON MISSIONE
FOR EACH ROW
DECLARE
    CURSOR c_mancanti IS
        SELECT S.IdSensore, S.TipoSensore, S.Risoluzione
        FROM RICHIESTA_SENSORE AS RS
        JOIN SENSORE AS S ON RS.IdSensore = S.IdSensore
        WHERE RS.IdMissione = :NEW.IdMissione
          AND NOT EXISTS (
              SELECT 1 FROM DOTAZIONE AS D
              WHERE D.IdDrone = :NEW.IdDrone AND D.IdSensore = RS.IdSensore
          );
    CURSOR c_attive IS
        SELECT IdMissione, DataOraInizio, Stato
        FROM MISSIONE
        WHERE IdParco = :NEW.IdParco AND CodZona = :NEW.CodZona AND Stato = 'IN_CORSO';

    v_manc    c_mancanti%ROWTYPE;
    v_att     c_attive%ROWTYPE;
    v_elenco  VARCHAR2(4000) := '';
    v_trovata INTEGER := 0;
BEGIN
    OPEN c_mancanti;
    LOOP
        FETCH c_mancanti INTO v_manc;
        EXIT WHEN c_mancanti%NOTFOUND;
        v_elenco := v_elenco || v_manc.IdSensore || ',' || v_manc.TipoSensore || ',' || v_manc.Risoluzione || '; ';
    END LOOP;
    CLOSE c_mancanti;

    IF LENGTH(v_elenco) > 0 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Sensori mancanti: ' || RTRIM(v_elenco, '; '));
    END IF;

    :NEW.DataOraInizio := SYSDATETIME();

    OPEN c_attive;
    LOOP
        FETCH c_attive INTO v_att;
        EXIT WHEN c_attive%NOTFOUND;
        v_trovata := 1;
        DBMS_OUTPUT.PUT_LINE(v_att.IdMissione || ', ' || v_att.DataOraInizio || ', ' || v_att.Stato);
    END LOOP;
    CLOSE c_attive;

    IF v_trovata = 1 THEN
        RAISE_APPLICATION_ERROR(-20003, 'Esiste gia una missione IN_CORSO nella stessa zona.');
    END IF;

    :NEW.Stato := 'IN_CORSO';
END;
/
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 12,
        title: 'Procedura PL/SQL: stampa missioni critiche di un drone (, / ; o messaggio)',
        hasAllowedFuncsBox: true,
        prompt:
          'Prenda in input l\'identificativo di un drone e stampi l\'elenco delle missioni critiche (Priorità=URGENTE OR LivelloRischio=ALTO OR almeno un sensore CostoOrario > 100). Riportare IdMissione, CodZona, NomeZona, Priorità separati da \',\' e missioni da \';\'. Se nessuna, stampare "Il drone non ha missioni critiche".',
        patterns: ['Procedura PL/SQL con cursore 3 condizioni OR', 'DBMS_OUTPUT.PUT_LINE', 'Gestione caso vuoto'],
        rubric: [
          { label: 'Intestazione CREATE OR REPLACE PROCEDURE (p_id_drone IN DRONE.IdDrone%TYPE)', points: 2 },
          { label: 'Cursore DISTINCT con join ZONA su (IdParco, CodZona) e le 3 condizioni OR (EXISTS per CostoOrario > 100)', points: 5 },
          { label: 'Formattazione ,/; + RTRIM + ramo vuoto con messaggio esatto', points: 5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE stampa_missioni_critiche (p_id_drone IN DRONE.IdDrone%TYPE)
IS
    CURSOR c_critiche IS
        SELECT DISTINCT M.IdMissione, M.CodZona, Z.NomeZona, M.Priorità
        FROM MISSIONE AS M
        JOIN ZONA AS Z ON M.IdParco = Z.IdParco AND M.CodZona = Z.CodZona
        WHERE M.IdDrone = p_id_drone
          AND (
              M.Priorità = 'URGENTE'
              OR Z.LivelloRischio = 'ALTO'
              OR EXISTS (
                  SELECT 1 FROM RICHIESTA_SENSORE AS RS
                  JOIN SENSORE AS S ON RS.IdSensore = S.IdSensore
                  WHERE RS.IdMissione = M.IdMissione AND S.CostoOrario > 100
              )
          );
    v_rec c_critiche%ROWTYPE;
    v_out VARCHAR2(32767) := '';
BEGIN
    OPEN c_critiche;
    LOOP
        FETCH c_critiche INTO v_rec;
        EXIT WHEN c_critiche%NOTFOUND;
        v_out := v_out || v_rec.IdMissione || ',' || v_rec.CodZona || ',' || v_rec.NomeZona || ',' || v_rec.Priorità || ';';
    END LOOP;
    CLOSE c_critiche;

    IF LENGTH(v_out) = 0 THEN
        DBMS_OUTPUT.PUT_LINE('Il drone non ha missioni critiche');
    ELSE
        DBMS_OUTPUT.PUT_LINE(RTRIM(v_out, ';'));
    END IF;
END;
/
\`\`\``,
      },
    ],
  },
];
