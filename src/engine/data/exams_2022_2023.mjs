// Dataset strutturato delle 8 prove scritte 2022–2023 (Prof. Mara Sangiovanni, UNINA)
// Include schemi esatti, dataset SQLite realistici per la Sandbox SQL, UML scan & spec, rubriche e soluzioni 100% in programma.

export const EXAMS_2022_2023 = [
  {
    id: '22-12-2022-A',
    folder: '22-12-2022/A',
    title: '22 Dicembre 2022 — Prova A',
    realDate: '22 Dicembre 2022',
    format: 'SOLO_SECONDA',
    durationMinutes: 120,
    domainName: 'Tabellone e Mosse di Partita',
    domainSummary:
      'Gestione di un tabellone durante una partita (codP). Una partita ha una sequenza di mosse (OrdMossa). TAB memorizza per ogni partita e mossa il contenuto (Pezzo, NULL se vuota) di ogni casella (X,Y). MOSSA registra lo spostamento da (daX,daY) a (aX,aY). ELIMINATO memorizza i pezzi eliminati nelle varie mosse. PEZZI assegna i pezzi ai giocatori.',
    schema: [
      { name: 'PEZZI', pkNote: 'nessuna PK sottolineata', columns: [{ name: 'codP' }, { name: 'Giocatore' }, { name: 'Pezzo' }] },
      { name: 'TAB', pkNote: 'nessuna PK sottolineata', columns: [{ name: 'CodP' }, { name: 'OrdMossa' }, { name: 'Pezzo', nullable: true }, { name: 'X' }, { name: 'Y' }] },
      { name: 'MOSSA', columns: [{ name: 'CodP', pk: true }, { name: 'OrdMossa', pk: true }, { name: 'Giocatore' }, { name: 'daX' }, { name: 'daY' }, { name: 'aX' }, { name: 'aY' }, { name: 'Pezzo' }] },
      { name: 'ELIMINATO', pkNote: 'nessuna PK sottolineata', columns: [{ name: 'CodP' }, { name: 'OrdMossa' }, { name: 'Pezzo' }] },
    ],
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 10,
        title: 'Trigger su MOSSA: eliminazione pezzo e aggiornamento TAB',
        prompt:
          'Si scriva un trigger che viene attivato all\'inserimento di una mossa in una partita. L\'effetto del trigger è il seguente:\n1. Viene eliminato il pezzo che si trova (alla mossa precedente) eventualmente nella casella di destinazione della mossa;\n2. Vengono inserite righe per ogni casella del tabellone (le stesse caselle presenti alla mossa precedente) per mantenere la situazione corrente del tabellone (le caselle che non sono sorgente e destinazione mantengono la stessa situazione e il pezzo si sposta dalla sorgente alla destinazione).',
        patterns: ['Trigger propagazione stato', 'AFTER INSERT FOR EACH ROW', 'Cursore su stato precedente'],
        rubric: [
          { label: 'Evento AFTER INSERT ON MOSSA FOR EACH ROW corretto', points: 2 },
          { label: 'Individuazione pezzo in destinazione a OrdMossa - 1 e INSERT in ELIMINATO se NOT NULL', points: 3 },
          { label: 'Copia tutte le caselle da OrdMossa - 1 in TAB per la nuova mossa', points: 3 },
          { label: 'Aggiornamento casella sorgente (NULL) e destinazione (:NEW.Pezzo) senza errori', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_aggiorna_tabellone
AFTER INSERT ON MOSSA
FOR EACH ROW
DECLARE
    v_pezzo_dest TAB.Pezzo%TYPE;
    v_cnt        INTEGER := 0;
BEGIN
    -- 1) Verifica eventuale pezzo nella casella di destinazione alla mossa precedente
    SELECT COUNT(*)
    INTO v_cnt
    FROM TAB
    WHERE CodP = :NEW.CodP
      AND OrdMossa = :NEW.OrdMossa - 1
      AND X = :NEW.aX
      AND Y = :NEW.aY
      AND Pezzo IS NOT NULL;

    IF v_cnt > 0 THEN
        SELECT Pezzo
        INTO v_pezzo_dest
        FROM TAB
        WHERE CodP = :NEW.CodP
          AND OrdMossa = :NEW.OrdMossa - 1
          AND X = :NEW.aX
          AND Y = :NEW.aY;

        INSERT INTO ELIMINATO (CodP, OrdMossa, Pezzo)
        VALUES (:NEW.CodP, :NEW.OrdMossa, v_pezzo_dest);
    END IF;

    -- 2) Copia le caselle invariate + sorgente svuotata + destinazione occupata
    FOR r IN (
        SELECT X, Y, Pezzo
        FROM TAB
        WHERE CodP = :NEW.CodP
          AND OrdMossa = :NEW.OrdMossa - 1
    ) LOOP
        IF r.X = :NEW.daX AND r.Y = :NEW.daY THEN
            INSERT INTO TAB (CodP, OrdMossa, Pezzo, X, Y)
            VALUES (:NEW.CodP, :NEW.OrdMossa, NULL, r.X, r.Y);
        ELSIF r.X = :NEW.aX AND r.Y = :NEW.aY THEN
            INSERT INTO TAB (CodP, OrdMossa, Pezzo, X, Y)
            VALUES (:NEW.CodP, :NEW.OrdMossa, :NEW.Pezzo, r.X, r.Y);
        ELSE
            INSERT INTO TAB (CodP, OrdMossa, Pezzo, X, Y)
            VALUES (:NEW.CodP, :NEW.OrdMossa, r.Pezzo, r.X, r.Y);
        END IF;
    END LOOP;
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
        title: 'Funzione PL/SQL: cammino del pezzo nel tabellone',
        prompt:
          'Si scriva una funzione SQL che riceve in ingresso un codice di partita ed un pezzo. La funzione restituisce una stringa di caratteri contenente il cammino fatto dal pezzo nel tabellone nel corso della partita.\nEsempio Stringa in output: X1,Y1;X2,Y2;.....',
        patterns: ['Funzione PL/SQL con cursore ordinato', 'Formattazione stringa ,/; e RTRIM'],
        rubric: [
          { label: 'Intestazione CREATE OR REPLACE FUNCTION ... RETURN VARCHAR2 IS (solo parametri IN)', points: 2 },
          { label: 'Cursore su TAB ordinato per OrdMossa ASC filtrato su CodP e Pezzo', points: 3 },
          { label: 'OPEN / FETCH / EXIT WHEN %NOTFOUND / CLOSE + concatenazione X,Y; + RTRIM', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION cammino_pezzo (
    p_codP  IN TAB.CodP%TYPE,
    p_pezzo IN TAB.Pezzo%TYPE
)
RETURN VARCHAR2
IS
    CURSOR c_pos IS
        SELECT X, Y
        FROM TAB
        WHERE CodP = p_codP
          AND Pezzo = p_pezzo
        ORDER BY OrdMossa ASC;

    v_x   TAB.X%TYPE;
    v_y   TAB.Y%TYPE;
    v_out VARCHAR2(32767) := '';
BEGIN
    OPEN c_pos;
    LOOP
        FETCH c_pos INTO v_x, v_y;
        EXIT WHEN c_pos%NOTFOUND;
        v_out := v_out || v_x || ',' || v_y || ';';
    END LOOP;
    CLOSE c_pos;

    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 15,
        title: 'Funzione SQL Dinamico: pezzi eliminati in TUTTE le partite (@)',
        prompt:
          'Si scriva una funzione SQL che riceve in ingresso una lista di codici di partite separate dal carattere separatore \'@\' e utilizzando SQL DINAMICO restituisce una lista di pezzi che sono stati eliminati in TUTTE le partite passate per parametro.',
        patterns: ['SQL Dinamico TUTTI gli ID della lista', 'Parsing INSTR/SUBSTR su @', 'SYS_REFCURSOR'],
        rubric: [
          { label: 'Controllo input vuoto + loop parsing corretto INSTR/SUBSTR (ultimo token gestito!)', points: 4 },
          { label: 'Costruzione dinamica v_query con IN (...) GROUP BY Pezzo HAVING COUNT(DISTINCT CodP) = v_n', points: 6 },
          { label: 'Esecuzione via SYS_REFCURSOR (OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE) senza ; in v_query', points: 5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION pezzi_eliminati_tutte (p_partite IN VARCHAR2)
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
    v_pezzo ELIMINATO.Pezzo%TYPE;
    v_out   VARCHAR2(4000) := '';
BEGIN
    IF p_partite IS NULL OR LENGTH(TRIM(p_partite)) = 0 THEN
        RETURN '';
    END IF;

    v_str := TRIM(p_partite) || '@';
    LOOP
        v_pos := INSTR(v_str, '@', v_from);
        EXIT WHEN v_pos = 0;
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_tok) > 0 THEN
            v_lista := v_lista || '''' || v_tok || ''',';
            v_n := v_n + 1;
        END IF;
        v_from := v_pos + 1;
    END LOOP;

    IF v_n = 0 THEN
        RETURN '';
    END IF;
    v_lista := RTRIM(v_lista, ',');

    v_query := 'SELECT Pezzo FROM ELIMINATO '
            || 'WHERE CodP IN (' || v_lista || ') '
            || 'GROUP BY Pezzo '
            || 'HAVING COUNT(DISTINCT CodP) = ' || v_n;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_pezzo;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_pezzo || ';';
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
    id: '22-12-2022-B',
    folder: '22-12-2022/B',
    title: '22 Dicembre 2022 — Prova B',
    realDate: '22 Dicembre 2022',
    format: 'SOLO_SECONDA',
    durationMinutes: 120,
    domainName: 'Codice Java e Copertura Test',
    domainSummary:
      'CLASSE descrive classi Java e path; METODO descrive i metodi di una classe; TEST i test; TESTEXEC le esecuzioni (Data, Esito: \'passato\'/\'fallito\'); COPERTURAM i metodi invocati in una esecuzione; COPERTURAC la copertura della classe (coperta quando TUTTI i suoi metodi sono stati coperti almeno una volta fino a quella data).',
    schema: [
      { name: 'CLASSE', columns: [{ name: 'CodC', pk: true }, { name: 'Nome' }, { name: 'Path' }] },
      { name: 'METODO', columns: [{ name: 'CodM', pk: true }, { name: 'Nome' }, { name: 'Path' }, { name: 'CodC', fk: 'CLASSE.CodC' }] },
      { name: 'TEST', columns: [{ name: 'CodT', pk: true }, { name: 'Nome' }, { name: 'Path' }] },
      { name: 'TESTEXEC', columns: [{ name: 'CodE', pk: true }, { name: 'CodT', fk: 'TEST.CodT' }, { name: 'Data' }, { name: 'Esito' }] },
      { name: 'COPERTURAM', pkNote: 'PK composta (CodE, CodM)', columns: [{ name: 'CodE', fk: 'TESTEXEC.CodE' }, { name: 'CodM', fk: 'METODO.CodM' }] },
      { name: 'COPERTURAC', pkNote: 'PK (CodC)', columns: [{ name: 'CodC', fk: 'CLASSE.CodC' }, { name: 'Data' }] },
    ],
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 12,
        title: 'Trigger su COPERTURAM: aggiornamento/inserimento COPERTURAC',
        prompt:
          'Si scriva un trigger attivato all\'inserimento in COPERTURAM. Controlla se esiste già una copertura della classe del metodo:\n1. Se esiste, aggiorna in COPERTURAC la data con la data di copertura del metodo.\n2. Se non esiste, verifica se TUTTI i metodi della classe sono stati coperti; in caso positivo aggiunge una riga in COPERTURAC.',
        patterns: ['Trigger propagazione stato', 'Logica negata NOT EXISTS (tutti i metodi coperti)'],
        rubric: [
          { label: 'AFTER INSERT ON COPERTURAM FOR EACH ROW + recupero CodC e Data', points: 4 },
          { label: 'Ramo 1: controllo esistenza in COPERTURAC e UPDATE Data', points: 3 },
          { label: 'Ramo 2: controllo metodi non ancora coperti (NOT EXISTS) = 0 e INSERT in COPERTURAC', points: 5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_copertura_classe
AFTER INSERT ON COPERTURAM
FOR EACH ROW
DECLARE
    v_codC     METODO.CodC%TYPE;
    v_data     TESTEXEC.Data%TYPE;
    v_esiste   INTEGER := 0;
    v_mancanti INTEGER := 0;
BEGIN
    SELECT CodC INTO v_codC FROM METODO WHERE CodM = :NEW.CodM;
    SELECT Data INTO v_data FROM TESTEXEC WHERE CodE = :NEW.CodE;

    SELECT COUNT(*) INTO v_esiste FROM COPERTURAC WHERE CodC = v_codC;

    IF v_esiste > 0 THEN
        UPDATE COPERTURAC
        SET Data = v_data
        WHERE CodC = v_codC;
    ELSE
        SELECT COUNT(*)
        INTO v_mancanti
        FROM METODO AS M
        WHERE M.CodC = v_codC
          AND NOT EXISTS (
              SELECT 1
              FROM COPERTURAM AS CM
              WHERE CM.CodM = M.CodM
          );

        IF v_mancanti = 0 THEN
            INSERT INTO COPERTURAC (CodC, Data)
            VALUES (v_codC, v_data);
        END IF;
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 10,
        title: 'Funzione PL/SQL: metodi coperti di una classe con test più recente',
        prompt:
          'Si scriva una funzione SQL che riceva il codice di una classe e restituisca una stringa contenente i codici dei metodi di quella classe (separati da virgole) coperti da esecuzioni di test, riportando per ciascun metodo il solo test che ha fornito la copertura più recentemente.',
        patterns: ['Funzione PL/SQL con cursore', 'Subquery MAX(Data) correlata'],
        rubric: [
          { label: 'Intestazione FUNCTION ... RETURN VARCHAR2 IS', points: 2 },
          { label: 'Query cursore con filtro sul test di data massima per ciascun metodo', points: 5 },
          { label: 'Loop cursore + concatenazione + CLOSE + RTRIM', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION metodi_coperti_classe (p_codC IN CLASSE.CodC%TYPE)
RETURN VARCHAR2
IS
    CURSOR c_met IS
        SELECT DISTINCT M.CodM, TE.CodT
        FROM METODO AS M
        JOIN COPERTURAM AS CM ON M.CodM = CM.CodM
        JOIN TESTEXEC AS TE ON CM.CodE = TE.CodE
        WHERE M.CodC = p_codC
          AND TE.Data = (
              SELECT MAX(TE2.Data)
              FROM COPERTURAM AS CM2
              JOIN TESTEXEC AS TE2 ON CM2.CodE = TE2.CodE
              WHERE CM2.CodM = M.CodM
          );

    v_rec c_met%ROWTYPE;
    v_out VARCHAR2(32767) := '';
BEGIN
    OPEN c_met;
    LOOP
        FETCH c_met INTO v_rec;
        EXIT WHEN c_met%NOTFOUND;
        v_out := v_out || v_rec.CodM || ':' || v_rec.CodT || ',';
    END LOOP;
    CLOSE c_met;

    RETURN RTRIM(v_out, ',');
END;
/
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 8,
        title: 'Funzione SQL Dinamico: metodi (senza duplicati) coperti dai test (@)',
        prompt:
          'Si scriva una funzione SQL che riceve una lista di codici di test separati da \'@\' e utilizzando SQL DINAMICO restituisce una lista di codici di metodi (senza duplicati) coperti dai test passati in input.',
        patterns: ['SQL Dinamico ALMENO UNO (IN + DISTINCT)', 'Parsing INSTR/SUBSTR su @', 'SYS_REFCURSOR'],
        rubric: [
          { label: 'Parsing corretto su @ (senza perdere ultimo token)', points: 3 },
          { label: 'v_query dinamica con SELECT DISTINCT CM.CodM ... WHERE TE.CodT IN (...)', points: 3 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + RTRIM', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION metodi_coperti_test (p_test IN VARCHAR2)
RETURN VARCHAR2
IS
    v_str   VARCHAR2(4000);
    v_from  INTEGER := 1;
    v_pos   INTEGER;
    v_tok   VARCHAR2(100);
    v_lista VARCHAR2(4000) := '';
    v_query VARCHAR2(4000);
    v_cur   SYS_REFCURSOR;
    v_codM  METODO.CodM%TYPE;
    v_out   VARCHAR2(4000) := '';
BEGIN
    IF p_test IS NULL OR LENGTH(TRIM(p_test)) = 0 THEN
        RETURN '';
    END IF;

    v_str := TRIM(p_test) || '@';
    LOOP
        v_pos := INSTR(v_str, '@', v_from);
        EXIT WHEN v_pos = 0;
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_tok) > 0 THEN
            v_lista := v_lista || '''' || v_tok || ''',';
        END IF;
        v_from := v_pos + 1;
    END LOOP;

    v_lista := RTRIM(v_lista, ',');
    IF LENGTH(v_lista) = 0 THEN
        RETURN '';
    END IF;

    v_query := 'SELECT DISTINCT CM.CodM '
            || 'FROM COPERTURAM CM JOIN TESTEXEC TE ON CM.CodE = TE.CodE '
            || 'WHERE TE.CodT IN (' || v_lista || ')';

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_codM;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_codM || ',';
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
    id: '19-01-2023',
    folder: '19-01-2023',
    title: '19 Gennaio 2023 — Biblioteca',
    realDate: '19 Gennaio 2023',
    format: 'SDOPPIATO_4H',
    durationMinutes: 240,
    domainName: 'Gestione Prestiti Biblioteca',
    domainSummary:
      'LIBRO descrive il libro; ESEMPLARE le copie fisiche (booleani Prestito, Consultazione). UTENTE ha un PROFILO (MaxDurata, MaxPrestito). PRESTITO registra i prestiti con DataE, DataS, DataR (NULL se non restituito) e DataSol (stampato Sollecito corretto a matita in DataSol, NULL se non scaduto). PRENOTAZIONE riguarda un LIBRO (ISBN).',
    schema: [
      { name: 'LIBRO', columns: [{ name: 'ISBN', pk: true }, { name: 'Titolo' }, { name: 'Editore' }, { name: 'Anno' }, { name: 'Descrizione' }] },
      { name: 'ESEMPLARE', columns: [{ name: 'ISBN', fk: 'LIBRO.ISBN' }, { name: 'CodiceBarre', pk: true }, { name: 'Collocazione' }, { name: 'Prestito' }, { name: 'Consultazione' }] },
      { name: 'UTENTE', columns: [{ name: 'CF', pk: true }, { name: 'CodProfilo', fk: 'PROFILO.CodProfilo' }, { name: 'Nome' }, { name: 'Cognome' }, { name: 'DataN' }] },
      { name: 'PROFILO', columns: [{ name: 'CodProfilo', pk: true }, { name: 'MaxDurata' }, { name: 'MaxPrestito' }] },
      { name: 'PRESTITO', columns: [{ name: 'CodPrestito', pk: true }, { name: 'CodiceBarre', fk: 'ESEMPLARE.CodiceBarre' }, { name: 'Utente', fk: 'UTENTE.CF' }, { name: 'DataE' }, { name: 'DataS' }, { name: 'DataR', nullable: true }, { name: 'DataSol', nullable: true, note: 'stampato Sollecito' }] },
      { name: 'PRENOTAZIONE', columns: [{ name: 'CodPrenotazione', pk: true }, { name: 'ISBN', fk: 'LIBRO.ISBN' }, { name: 'Utente', fk: 'UTENTE.CF' }, { name: 'Data' }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE LIBRO (ISBN TEXT PRIMARY KEY, Titolo TEXT, Editore TEXT, Anno INT, Descrizione TEXT);
      CREATE TABLE ESEMPLARE (ISBN TEXT, CodiceBarre TEXT PRIMARY KEY, Collocazione TEXT, Prestito INT, Consultazione INT);
      CREATE TABLE PROFILO (CodProfilo TEXT PRIMARY KEY, MaxDurata INT, MaxPrestito INT);
      CREATE TABLE UTENTE (CF TEXT PRIMARY KEY, CodProfilo TEXT, Nome TEXT, Cognome TEXT, DataN TEXT);
      CREATE TABLE PRESTITO (CodPrestito TEXT PRIMARY KEY, CodiceBarre TEXT, Utente TEXT, DataE TEXT, DataS TEXT, DataR TEXT, DataSol TEXT);
      CREATE TABLE PRENOTAZIONE (CodPrenotazione TEXT PRIMARY KEY, ISBN TEXT, Utente TEXT, Data TEXT);
      INSERT INTO LIBRO VALUES ('ISBN1','Basi di Dati','Pearson',2019,'Manuale relazionale SQL');
      INSERT INTO LIBRO VALUES ('ISBN2','Algoritmi','McGraw',2020,'Strutture dati e grafi');
      INSERT INTO LIBRO VALUES ('ISBN3','Sistemi Operativi','Pearson',2021,'Processi e memoria');
      INSERT INTO ESEMPLARE VALUES ('ISBN1','CB1','A1',1,1),('ISBN1','CB2','A2',1,1),('ISBN2','CB3','B1',1,1),('ISBN3','CB4','C1',1,1);
      INSERT INTO PROFILO VALUES ('STD',30,3),('DOC',60,10);
      INSERT INTO UTENTE VALUES ('CF1','STD','Luca','Rossi','2001-03-10'),('CF2','STD','Anna','Bianchi','2002-05-11'),('CF3','DOC','Marco','Verdi','1980-01-02');
      INSERT INTO PRESTITO VALUES ('P1','CB1','CF1','2022-02-10','2022-03-10','2022-03-01',NULL);
      INSERT INTO PRESTITO VALUES ('P2','CB2','CF2','2022-04-15','2022-05-15','2022-05-20','2022-05-18');
      INSERT INTO PRESTITO VALUES ('P3','CB1','CF3','2022-06-01','2022-07-01','2022-06-20',NULL);
      INSERT INTO PRESTITO VALUES ('P4','CB3','CF1','2022-08-01','2022-09-01','2022-08-25',NULL);
      INSERT INTO PRESTITO VALUES ('P5','CB3','CF2','2021-10-01','2021-11-01','2021-10-20',NULL);
      INSERT INTO PRESTITO VALUES ('P6','CB3','CF3','2021-11-01','2021-12-01','2021-11-20',NULL);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: 'AR: Utenti che non hanno MAI restituito prestiti in ritardo',
        prompt: 'Si scriva una espressione in algebra relazionale che, se valutata, restituisca il nome degli utenti che non hanno mai restituito i prestiti in ritardo.',
        patterns: ['Logica negata MAI (\\)', 'Attenzione a DataR > DataS e NULL'],
        rubric: [
          { label: 'Individuazione utenti ritardatari: σ_{DataR IS NOT NULL AND DataR > DataS}(PRESTITO)', points: 3 },
          { label: 'Sottrazione \\ da π_{CF}(UTENTE) con schemi compatibili (ρ_{CF ← Utente})', points: 3 },
          { label: 'Join finale con UTENTE (per evitare omonimie di Nome!) e proiezione π_{Nome}', points: 2 },
        ],
        solution: `\`\`\`text
-- 1) Utenti che hanno restituito ALMENO UN prestito in ritardo (DataR > DataS)
Ritardatari ← ρ_{CF ← Utente}(
    π_{Utente}(σ_{DataR IS NOT NULL AND DataR > DataS}(PRESTITO))
)

-- 2) Differenza sui CF (non sui Nomi, per evitare omonimie!)
UtentiPuntuali ← π_{CF}(UTENTE) \\ Ritardatari

-- 3) Join con UTENTE e proiezione sul Nome
Ris ← π_{Nome}(UTENTE ⋈_{UTENTE.CF = UtentiPuntuali.CF} UtentiPuntuali)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: 'SQL: Titolo del libro con il maggior numero di prestiti nel 2022',
        prompt: 'Si scriva una interrogazione in SQL che, se valutata, fornisce il TITOLO del libro che ha avuto nell\'anno 2022 il maggior numero di prestiti (somma dei prestiti di tutti i suoi esemplari).',
        patterns: ['Massimo globale con CREATE VIEW', 'Subquery scalare MAX (NO LIMIT)'],
        referenceSql: `CREATE VIEW Prestiti2022 AS
SELECT L.ISBN, L.Titolo, COUNT(*) AS NumPrestiti
FROM LIBRO AS L
JOIN ESEMPLARE AS E ON L.ISBN = E.ISBN
JOIN PRESTITO AS P ON E.CodiceBarre = P.CodiceBarre
WHERE P.DataE >= '2022-01-01' AND P.DataE <= '2022-12-31'
GROUP BY L.ISBN, L.Titolo;

SELECT Titolo
FROM Prestiti2022
WHERE NumPrestiti = (SELECT MAX(NumPrestiti) FROM Prestiti2022);`,
        rubric: [
          { label: 'JOIN LIBRO → ESEMPLARE → PRESTITO con filtro anno 2022 su DataE', points: 3 },
          { label: 'CREATE VIEW + GROUP BY L.ISBN, L.Titolo + COUNT(*)', points: 2 },
          { label: 'Selezione massimo con = (SELECT MAX(...)) (gestisce pari merito, ZERO LIMIT/ROWNUM!)', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE VIEW Prestiti2022 AS
SELECT L.ISBN, L.Titolo, COUNT(*) AS NumPrestiti
FROM LIBRO AS L
JOIN ESEMPLARE AS E ON L.ISBN = E.ISBN
JOIN PRESTITO AS P ON E.CodiceBarre = P.CodiceBarre
WHERE P.DataE >= '2022-01-01' AND P.DataE <= '2022-12-31'
GROUP BY L.ISBN, L.Titolo;

SELECT Titolo
FROM Prestiti2022
WHERE NumPrestiti = (SELECT MAX(NumPrestiti) FROM Prestiti2022);
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: 'Vincoli: max prestiti profilo, sollecito→ritardo, unico profilo',
        prompt:
          'Si implementino nel modo più adeguato i seguenti vincoli (specificandone la tipologia):\n1. Un utente non può avere più prestiti in corso (esemplari non ancora restituiti) di quanto previsto dal suo profilo.\n2. Se è presente un sollecito la restituzione è stata fatta dopo la data di scadenza.\n3. Un utente non può avere più di un profilo associato.',
        patterns: ['Assertion su COUNT aggregato', 'Implicazione logica (Ennupla)', 'Chiave primaria (Intrarelazionale)'],
        rubric: [
          { label: 'Vincolo 1: INTERRELAZIONALE + CREATE ASSERTION NOT EXISTS confrontando COUNT(*) con MaxPrestito', points: 3 },
          { label: 'Vincolo 2: ENNUPLA + CHECK (DataSol IS NULL OR DataR IS NULL OR DataR > DataS)', points: 2 },
          { label: 'Vincolo 3: INTRARELAZIONALE + PRIMARY KEY (CF) in UTENTE (attributo atomico CodProfilo)', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
CREATE ASSERTION chk_max_prestiti_profilo
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM UTENTE AS U
        JOIN PROFILO AS PR ON U.CodProfilo = PR.CodProfilo
        WHERE (
            SELECT COUNT(*)
            FROM PRESTITO AS P
            WHERE P.Utente = U.CF
              AND P.DataR IS NULL
        ) > PR.MaxPrestito
    )
);
\`\`\`
2. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
ALTER TABLE PRESTITO
ADD CONSTRAINT chk_sollecito_ritardo
CHECK (DataSol IS NULL OR (DataR IS NOT NULL AND DataR > DataS));
\`\`\`
*(Nota: se si vuole permettere che il libro sollecitato non sia stato ancora restituito, scrivere \`CHECK (DataSol IS NULL OR DataR IS NULL OR DataR > DataS)\`.)*
3. **Tipologia: Vincolo INTRARELAZIONALE** *(garantito dalla atomicità dell'attributo \`CodProfilo\` e dall'unicità di \`CF\` come chiave primaria)*
\`\`\`sql
ALTER TABLE UTENTE
ADD CONSTRAINT pk_utente PRIMARY KEY (CF);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: 'Ristrutturazione UML: Libro / Esemplare / Prestito / LogDigitale',
        prompt: 'Si consideri la bozza di Class Diagram in figura.\n- Effettuare la ristrutturazione e motivarne il processo;\n- Definire lo schema logico.',
        patterns: ['Gerarchia totale/disgiunta (Strat. 3)', '2 Association Class (Prestito, LogEsemplareDigitale)'],
        umlSpec: {
          summary:
            'Libro(+ISBN, +Titolo) 1 — 1..* Esemplare() ← EsemplareDigitale(+NumeroMaxCopie) e EsemplareCartaceo(+CodiceBarre, +Collocazione); Utente(+CF) 0..* — 0..* Esemplare con Association Class Prestito(+CodicePrestito, +DataPrestito, +DataScadenza); Utente 0..* — 0..* EsemplareDigitale con Association Class LogEsemplareDigitale(+TimestampAccesso).',
          originalMermaid: `classDiagram
  class Libro {
    +ISBN
    +Titolo
  }
  class Esemplare
  class EsemplareDigitale {
    +NumeroMaxCopie
  }
  class EsemplareCartaceo {
    +CodiceBarre
    +Collocazione
  }
  class Utente {
    +CF
  }
  class Prestito {
    <<AssociationClass>>
    +CodicePrestito
    +DataPrestito
    +DataScadenza
  }
  class LogEsemplareDigitale {
    <<AssociationClass>>
    +TimestampAccesso
  }
  Esemplare <|-- EsemplareDigitale
  Esemplare <|-- EsemplareCartaceo
  Esemplare "1..*" -- "1" Libro : possiede / di
  Utente "0..*" -- "0..*" Esemplare : richiede / richiesto da
  Utente .. Prestito
  Esemplare .. Prestito
  Utente "0..*" -- "0..*" EsemplareDigitale : accede / letto da
  Utente .. LogEsemplareDigitale
  EsemplareDigitale .. LogEsemplareDigitale`,
          mnCount: 2,
          minTablesHint: 6,
          hierarchies: [
            {
              id: 'h_esemplare',
              parent: 'Esemplare',
              children: ['EsemplareDigitale', 'EsemplareCartaceo'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) preserva unica sia Libro—Esemplare sia Prestito, separando bene LogEsemplareDigitale sul solo EsemplareDigitale.',
            },
          ],
          referenceMermaid: `classDiagram
  class Libro { +ISBN PK\n+Titolo }
  class Esemplare { +IdEsemplare PK }
  class EsemplareDigitale { +IdEsemplare PK_FK\n+NumeroMaxCopie }
  class EsemplareCartaceo { +IdEsemplare PK_FK\n+CodiceBarre\n+Collocazione }
  class Utente { +CF PK }
  class Prestito { +CodicePrestito PK\n+DataPrestito\n+DataScadenza }
  class LogEsemplareDigitale { +TimestampAccesso PK }
  Libro "1" -- "1..*" Esemplare : possiede
  Esemplare "1" -- "0..1" EsemplareDigitale : is_dig
  Esemplare "1" -- "0..1" EsemplareCartaceo : is_cart
  Utente "1" -- "0..*" Prestito : richiede
  Esemplare "1" -- "0..*" Prestito : prestato
  Utente "1" -- "0..*" LogEsemplareDigitale : accede
  EsemplareDigitale "1" -- "0..*" LogEsemplareDigitale : log`,
        },
        rubric: [
          { label: 'Eliminazione gerarchia Esemplare con motivazione + vincoli residui di totalità/disgiunzione', points: 3 },
          { label: 'Reificazione delle 2 Association Class (Prestito con PK CodicePrestito; Log con TimestampAccesso in PK!)', points: 2 },
          { label: 'Schema logico coerente con PK sottolineate e FK esplicite', points: 3 },
        ],
        solution: `**Motivazioni**:
1. Gerarchia \`Esemplare ← (EsemplareDigitale, EsemplareCartaceo)\` è \`{totale/disgiunta}\`. Uso **Strategia 3 (associazioni 1 — 0..1)** così \`Libro–Esemplare\` e \`Prestito\` non si sdoppiano ed \`EsemplareDigitale\` mantiene pulita la sua associazione \`LogEsemplareDigitale\`. **Vincoli residui**: ogni \`Esemplare\` è esattamente o digitale o cartaceo.
2. **Chiave surrogata (solo nel ristrutturato)**: \`IdEsemplare\` su \`Esemplare\` (privo di attributi propri).
3. **Association Class**: \`Prestito\` diventa classe autonoma (PK \`CodicePrestito\`); \`LogEsemplareDigitale\` ha PK \`(CF, IdEsemplare, TimestampAccesso)\` perché uno stesso utente può accedere più volte allo stesso file!

**Schema Logico**:
- \`LIBRO(__ISBN__, Titolo)\`
- \`ESEMPLARE(__IdEsemplare__, ISBN)\`
- \`ESEMPLARE_DIGITALE(__IdEsemplare__, NumeroMaxCopie)\`
- \`ESEMPLARE_CARTACEO(__IdEsemplare__, CodiceBarre, Collocazione)\` *(UNIQUE CodiceBarre)*
- \`UTENTE(__CF__)\`
- \`PRESTITO(__CodicePrestito__, CF, IdEsemplare, DataPrestito, DataScadenza)\`
- \`LOG_ESEMPLARE_DIGITALE(__CF, IdEsemplare, TimestampAccesso__)\`

**FK**: \`ESEMPLARE.ISBN → LIBRO.ISBN\`; \`ESEMPLARE_DIGITALE.IdEsemplare → ESEMPLARE.IdEsemplare\`; \`ESEMPLARE_CARTACEO.IdEsemplare → ESEMPLARE.IdEsemplare\`; \`PRESTITO.CF → UTENTE.CF\`; \`PRESTITO.IdEsemplare → ESEMPLARE.IdEsemplare\`; \`LOG_ESEMPLARE_DIGITALE.CF → UTENTE.CF\`; \`LOG_ESEMPLARE_DIGITALE.IdEsemplare → ESEMPLARE_DIGITALE.IdEsemplare\`.`,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 7,
        title: 'Due Trigger: cancellazione prenotazioni al sollecito e al prestito',
        prompt:
          'Si implementino i seguenti trigger:\n1. Attivato quando viene inserita DataSol per un prestito: tutte le prenotazioni di quell\'utente vengono cancellate.\n2. Attivato ad ogni richiesta di prestito (INSERT ON PRESTITO): controlla se l\'utente ha una prenotazione per quel libro (ISBN) e in tal caso la rimuove.',
        patterns: ['Coppia di Trigger AFTER', 'Propagazione DELETE con lookup ISBN'],
        rubric: [
          { label: 'Trigger 1: AFTER UPDATE OF DataSol ON PRESTITO FOR EACH ROW WHEN (OLD.DataSol IS NULL AND NEW.DataSol IS NOT NULL)', points: 3 },
          { label: 'Trigger 2: AFTER INSERT ON PRESTITO FOR EACH ROW + recupero ISBN da ESEMPLARE + DELETE PRENOTAZIONE', points: 4 },
        ],
        solution: `\`\`\`sql
-- Trigger 1
CREATE OR REPLACE TRIGGER trg_sollecito_cancella_pren
AFTER UPDATE OF DataSol ON PRESTITO
FOR EACH ROW
WHEN (OLD.DataSol IS NULL AND NEW.DataSol IS NOT NULL)
BEGIN
    DELETE FROM PRENOTAZIONE
    WHERE Utente = :NEW.Utente;
END;
/

-- Trigger 2
CREATE OR REPLACE TRIGGER trg_prestito_rimuovi_pren
AFTER INSERT ON PRESTITO
FOR EACH ROW
DECLARE
    v_isbn ESEMPLARE.ISBN%TYPE;
BEGIN
    SELECT ISBN
    INTO v_isbn
    FROM ESEMPLARE
    WHERE CodiceBarre = :NEW.CodiceBarre;

    DELETE FROM PRENOTAZIONE
    WHERE Utente = :NEW.Utente
      AND ISBN = v_isbn;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 10,
        title: 'Procedura PL/SQL: popolamento tabella STATISTICHE',
        prompt:
          'Si scriva una procedura che per ogni utente e per ogni anno estragga il numero dei prestiti e il numero delle prenotazioni, inserendoli nella tabella STATISTICHE(CF, Anno, NumPrestiti, NumPren), inizialmente vuota.',
        patterns: ['Procedura PL/SQL con cursore e INSERT INTO', 'Coppie (Utente, Anno) da UNION'],
        rubric: [
          { label: 'Estrazione di tutte le coppie (CF, Anno) da PRESTITO UNION PRENOTAZIONE', points: 4 },
          { label: 'Conteggio separato NumPrestiti e NumPren per ciascuna coppia (evitando prodotto cartesiano!)', points: 4 },
          { label: 'INSERT INTO STATISTICHE e chiusura cursore', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE popola_statistiche
IS
    CURSOR c_coppie IS
        SELECT Utente AS CF, EXTRACT(YEAR FROM DataE) AS Anno FROM PRESTITO
        UNION
        SELECT Utente AS CF, EXTRACT(YEAR FROM Data) AS Anno FROM PRENOTAZIONE;

    v_rec       c_coppie%ROWTYPE;
    v_num_prest INTEGER;
    v_num_pren  INTEGER;
BEGIN
    OPEN c_coppie;
    LOOP
        FETCH c_coppie INTO v_rec;
        EXIT WHEN c_coppie%NOTFOUND;

        SELECT COUNT(*) INTO v_num_prest
        FROM PRESTITO
        WHERE Utente = v_rec.CF AND EXTRACT(YEAR FROM DataE) = v_rec.Anno;

        SELECT COUNT(*) INTO v_num_pren
        FROM PRENOTAZIONE
        WHERE Utente = v_rec.CF AND EXTRACT(YEAR FROM Data) = v_rec.Anno;

        INSERT INTO STATISTICHE (CF, Anno, NumPrestiti, NumPren)
        VALUES (v_rec.CF, v_rec.Anno, v_num_prest, v_num_pren);
    END LOOP;
    CLOSE c_coppie;
END;
/
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 14,
        title: 'Funzione SQL Dinamico: libri con TUTTE le parole in Descrizione (-)',
        reuseNote: 'Clone strutturale di 21-01-2026 Ex 06!',
        prompt:
          'Si scriva una funzione che riceve una stringa contenente parole separate da \'-\'. Con SQL dinamico recupera i libri in cui TUTTE le parole compaiono nella Descrizione e restituisce una stringa con i titoli separati da \';\'.',
        patterns: ['SQL Dinamico TUTTE le parole in Descrizione (LIKE AND)', 'Parsing INSTR/SUBSTR su -', 'SYS_REFCURSOR'],
        rubric: [
          { label: 'Parsing corretto con INSTR/SUBSTR su \'-\' (ultimo token gestito!)', points: 4 },
          { label: 'Costruzione v_query dinamica con AND Descrizione LIKE \'%parola%\'', points: 5 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + RTRIM(\';\')', points: 5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION cerca_libri_parole (p_parole IN VARCHAR2)
RETURN VARCHAR2
IS
    v_str    VARCHAR2(4000);
    v_from   INTEGER := 1;
    v_pos    INTEGER;
    v_tok    VARCHAR2(200);
    v_query  VARCHAR2(4000);
    v_cur    SYS_REFCURSOR;
    v_titolo LIBRO.Titolo%TYPE;
    v_out    VARCHAR2(32767) := '';
BEGIN
    IF p_parole IS NULL OR LENGTH(TRIM(p_parole)) = 0 THEN
        RETURN '';
    END IF;

    v_query := 'SELECT Titolo FROM LIBRO WHERE 1 = 1';
    v_str   := TRIM(p_parole) || '-';

    LOOP
        v_pos := INSTR(v_str, '-', v_from);
        EXIT WHEN v_pos = 0;
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_tok) > 0 THEN
            v_query := v_query || ' AND Descrizione LIKE ''%' || v_tok || '%''';
        END IF;
        v_from := v_pos + 1;
    END LOOP;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_titolo;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_titolo || ';';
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
    id: '27-04-2023',
    folder: '27-04-2023',
    title: '27 Aprile 2023 — Articoli Scientifici',
    realDate: '27 Aprile 2023',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Articoli Scientifici e Citazioni (DOI)',
    reuseBadge: 'RIUSATO in 23-04-2024 (Dominio + UML + Ex2→AR!)',
    domainSummary:
      'Collezione di articoli scientifici (DOI, ISSN). AUTORE identificato da ORCID (nota: attributo stampato Affliazione). SCRIVE codifica l\'ordine degli autori. BIBLIOGRAFIA traccia le citazioni (DOI cita DOICitato). KEYWORDS associa parole chiave a un articolo.',
    schema: [
      { name: 'AUTORE', columns: [{ name: 'ORCID', pk: true }, { name: 'Nome' }, { name: 'Cognome' }, { name: 'Affliazione', note: 'refuso originale traccia' }] },
      { name: 'SCRIVE', pkNote: 'PK (DOI, ORCID)', columns: [{ name: 'DOI', fk: 'ARTICOLO.DOI' }, { name: 'ORCID', fk: 'AUTORE.ORCID' }, { name: 'Ordine' }] },
      { name: 'ARTICOLO', columns: [{ name: 'DOI', pk: true }, { name: 'Titolo' }, { name: 'Anno' }, { name: 'pagI' }, { name: 'pagF' }, { name: 'NomeRivista' }, { name: 'ISSN' }, { name: 'Numero' }, { name: 'Fascicolo' }] },
      { name: 'BIBLIOGRAFIA', pkNote: 'PK (DOI, DOICitato)', columns: [{ name: 'DOI', fk: 'ARTICOLO.DOI' }, { name: 'DOICitato', fk: 'ARTICOLO.DOI' }] },
      { name: 'KEYWORDS', pkNote: 'PK (DOI, Parola)', columns: [{ name: 'DOI', fk: 'ARTICOLO.DOI' }, { name: 'Parola' }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE AUTORE (ORCID TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Affliazione TEXT);
      CREATE TABLE ARTICOLO (DOI TEXT PRIMARY KEY, Titolo TEXT, Anno INT, pagI INT, pagF INT, NomeRivista TEXT, ISSN TEXT, Numero INT, Fascicolo INT);
      CREATE TABLE SCRIVE (DOI TEXT, ORCID TEXT, Ordine INT);
      CREATE TABLE BIBLIOGRAFIA (DOI TEXT, DOICitato TEXT);
      CREATE TABLE KEYWORDS (DOI TEXT, Parola TEXT);
      INSERT INTO AUTORE VALUES ('O1','Mario','Rossi','UNINA'),('O2','Laura','Neri','UNINA'),('O3','Paolo','Conti','POLIMI');
      INSERT INTO ARTICOLO VALUES ('D1','DB Avanzati',2022,1,20,'JDB','1111',1,1);
      INSERT INTO ARTICOLO VALUES ('D2','SQL Base',2021,21,35,'JDB','1111',1,1);
      INSERT INTO ARTICOLO VALUES ('D3','AI & DB',2023,1,15,'JAI','2222',2,1);
      INSERT INTO ARTICOLO VALUES ('D4','Reti',2020,1,10,'JNET','3333',1,1);
      INSERT INTO KEYWORDS VALUES ('D1','SQL'),('D1','DB'),('D1','AI');
      INSERT INTO KEYWORDS VALUES ('D2','SQL'),('D2','DB');
      INSERT INTO KEYWORDS VALUES ('D3','AI'),('D3','ML');
      INSERT INTO KEYWORDS VALUES ('D4','TCP');
      INSERT INTO SCRIVE VALUES ('D1','O1',1),('D1','O2',2),('D2','O3',1),('D3','O1',1),('D4','O3',1);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 6,
        title: 'AR: Autori che non hanno MAI scritto articoli in collaborazione',
        prompt: 'Restituisca ORCID, nome e cognome degli autori che non hanno MAI scritto articoli in collaborazione (sempre autori unici dei loro articoli).',
        patterns: ['Self-Join su SCRIVE + Logica negata MAI (\\)'],
        rubric: [
          { label: 'Self-join SCRIVE con DOI = DOI2 AND ORCID <> ORCID2 per trovare collaboratori', points: 3 },
          { label: 'Differenza \\ da π_{ORCID}(AUTORE) (o π_{ORCID}(SCRIVE)) + join con AUTORE', points: 3 },
        ],
        solution: `\`\`\`text
-- 1) Rinomino SCRIVE per self-join
S2 ← ρ_{DOI2, ORCID2, Ordine2 ← DOI, ORCID, Ordine}(SCRIVE)

-- 2) Autori che hanno collaborato su almeno un articolo
Collaboratori ← π_{ORCID}(SCRIVE ⋈_{DOI = DOI2 AND ORCID <> ORCID2} S2)

-- 3) Differenza da tutti gli autori (se voglio solo chi ha almeno 1 articolo: π_{ORCID}(SCRIVE) \\ Collaboratori)
SoloUnici ← π_{ORCID}(AUTORE) \\ Collaboratori

-- 4) Recupero ORCID, Nome e Cognome
Ris ← π_{ORCID, Nome, Cognome}(AUTORE ⋈_{AUTORE.ORCID = SoloUnici.ORCID} SoloUnici)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 9,
        title: 'SQL: Coppie (DOI1, DOI2) con parole chiave di DOI2 TUTTE in DOI1',
        reuseNote: 'Diventa Ex 01 (AR) il 23-04-2024!',
        prompt: 'Si scriva in SQL una interrogazione che restituisca coppie di identificativi di articoli (DOI1, DOI2) che rispettano il seguente criterio: le parole chiave associate a DOI2 sono TUTTE associate anche a DOI1.',
        patterns: ['Inclusione insiemistica / TUTTI', 'Doppio NOT EXISTS correlato'],
        referenceSql: `SELECT A1.DOI AS DOI1, A2.DOI AS DOI2
FROM ARTICOLO AS A1
JOIN ARTICOLO AS A2 ON A1.DOI <> A2.DOI
WHERE NOT EXISTS (
    SELECT 1
    FROM KEYWORDS AS K2
    WHERE K2.DOI = A2.DOI
      AND NOT EXISTS (
          SELECT 1
          FROM KEYWORDS AS K1
          WHERE K1.DOI = A1.DOI
            AND K1.Parola = K2.Parola
      )
);`,
        rubric: [
          { label: 'Coppie distinte A1.DOI <> A2.DOI', points: 2 },
          { label: 'Doppio NOT EXISTS: non esiste Parola di DOI2 che non appartenga a DOI1', points: 7 },
        ],
        solution: `\`\`\`sql
SELECT A1.DOI AS DOI1, A2.DOI AS DOI2
FROM ARTICOLO AS A1
JOIN ARTICOLO AS A2 ON A1.DOI <> A2.DOI
WHERE NOT EXISTS (
    SELECT 1
    FROM KEYWORDS AS K2
    WHERE K2.DOI = A2.DOI
      AND NOT EXISTS (
          SELECT 1
          FROM KEYWORDS AS K1
          WHERE K1.DOI = A1.DOI
            AND K1.Parola = K2.Parola
      )
);
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 5,
        title: 'Vincoli: ordine autori, anno citazione, nessuna citazione doppia',
        prompt:
          'Si implementino nel modo più opportuno i seguenti vincoli (specificandone la tipologia):\n1. Due autori di uno stesso articolo devono avere valori di ordine diverso;\n2. In BIBLIOGRAFIA l\'anno di pubblicazione di DOI deve essere uguale o successivo all\'anno di DOICitato;\n3. Un articolo non deve citare più di una volta un altro articolo.',
        patterns: ['UNIQUE composto (Intrarelazionale)', 'Assertion cross-tabella (Interrelazionale)', 'PK composta'],
        rubric: [
          { label: 'Vincolo 1: INTRARELAZIONALE + UNIQUE (DOI, Ordine)', points: 1.5 },
          { label: 'Vincolo 2: INTERRELAZIONALE + CREATE ASSERTION NOT EXISTS (A1.Anno < A2.Anno)', points: 2 },
          { label: 'Vincolo 3: INTRARELAZIONALE + PRIMARY KEY (DOI, DOICitato)', points: 1.5 },
        ],
        solution: `1. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
ALTER TABLE SCRIVE ADD CONSTRAINT uq_ordine_articolo UNIQUE (DOI, Ordine);
\`\`\`
2. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
CREATE ASSERTION chk_anno_citazione
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM BIBLIOGRAFIA AS B
        JOIN ARTICOLO AS A1 ON B.DOI = A1.DOI
        JOIN ARTICOLO AS A2 ON B.DOICitato = A2.DOI
        WHERE A1.Anno < A2.Anno
    )
);
\`\`\`
3. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
ALTER TABLE BIBLIOGRAFIA ADD CONSTRAINT pk_bibliografia PRIMARY KEY (DOI, DOICitato);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: AUTORE / ARTICOLO / RIVISTA / CONFERENZA',
        reuseNote: 'RIUSATO IDENTICO in 23-04-2024 Ex 05!',
        prompt: 'Si consideri la bozza di Class Diagram in figura. Effettuare la ristrutturazione motivandola, disegnare lo schema ristrutturato e definire lo schema logico.',
        patterns: ['Attributo derivato NUM_AUTORI', 'Gerarchia totale/disgiunta (Strat. 2)', 'Ricorsiva M:N cita/citato'],
        umlSpec: {
          summary:
            'AUTORE(ORCID, NOME) * — * ARTICOLO(DOI, TITOLO, NUM_AUTORI) con auto-associazione cita(*)/citato(*); sottoclassi RIVISTA(ISSN, NOME) e CONFERENZA(NOME, LOCATION).',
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
          redundancies: ['NUM_AUTORI in ARTICOLO è derivato dal conteggio di SCRIVE'],
          hierarchies: [
            {
              id: 'h_articolo',
              parent: 'ARTICOLO',
              children: ['RIVISTA', 'CONFERENZA'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Le sottoclassi hanno solo 2 attributi ciascuna e nessuna associazione propria: Strategia 2 sul padre (con enum TipoArticolo + disambiguazione NomeRivista/NomeConferenza + vincoli CHECK) è la più compatta.',
            },
          ],
          referenceMermaid: `classDiagram
  class AUTORE { +ORCID PK\n+NOME }
  class ARTICOLO { +DOI PK\n+TITOLO\n+TipoArticolo : enum\n+ISSN [0..1]\n+NomeRivista [0..1]\n+NomeConferenza [0..1]\n+Location [0..1] }
  AUTORE "0..*" -- "0..*" ARTICOLO : scrive
  ARTICOLO "0..*" -- "0..*" ARTICOLO : cita / citato`,
        },
        rubric: [
          { label: 'Segnalazione e gestione ridondanza NUM_AUTORI', points: 1 },
          { label: 'Eliminazione gerarchia ARTICOLO con motivazione + enum + vincoli NULL/NOT NULL', points: 3 },
          { label: 'Schema logico coerente con 2 tabelle ponte (SCRIVE e CITA) e FK esplicite', points: 2 },
        ],
        solution: `**Motivazioni**:
1. **Ridondanza**: \`NUM_AUTORI\` è derivabile contando le righe di \`SCRIVE\` → si elimina per evitare anomalie di aggiornamento.
2. **Gerarchia \`ARTICOLO ← (RIVISTA, CONFERENZA)\`**: \`{totale/disgiunta}\`, sottoclassi piccole senza associazioni proprie → **Strategia 2 (accorpamento sul padre)** con \`TipoArticolo\` (\`{'Rivista','Conferenza'}\`), disambiguando \`NomeRivista\` e \`NomeConferenza\`, rendendo \`[0..1]\` i 4 attributi specifici e ponendo i vincoli di ennupla \`CHECK\` di mutua esclusività.

**Schema Logico**:
- \`AUTORE(__ORCID__, NOME)\`
- \`ARTICOLO(__DOI__, TITOLO, TipoArticolo, ISSN, NomeRivista, NomeConferenza, Location)\`
- \`SCRIVE(__ORCID, DOI__)\`
- \`CITA(__DOI_Citante, DOI_Citato__)\`

**FK**: \`SCRIVE.ORCID → AUTORE.ORCID\`; \`SCRIVE.DOI → ARTICOLO.DOI\`; \`CITA.DOI_Citante → ARTICOLO.DOI\`; \`CITA.DOI_Citato → ARTICOLO.DOI\`.`,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 9,
        title: 'Funzione PL/SQL: Calcolo indice di Hirsch (h-index)',
        prompt:
          'Si scriva una funzione PLSQL che riceve l\'ORCID di un autore e restituisca il suo indice di Hirsch (h-index): n se è autore di almeno n articoli, ognuno con almeno n citazioni. (SUGGERIMENTO: ordinare gli articoli per numero decrescente di citazioni).',
        patterns: ['Funzione PL/SQL algoritmica', 'Cursore ordinato DESC con LEFT OUTER JOIN'],
        rubric: [
          { label: 'Cursore con LEFT OUTER JOIN su BIBLIOGRAFIA, GROUP BY S.DOI, ORDER BY NumCit DESC', points: 4 },
          { label: 'Loop con contatore posizione v_pos: se v_cit >= v_pos allora v_h := v_pos else EXIT', points: 4 },
          { label: 'CLOSE cursore e RETURN v_h', points: 1 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION calcola_h_index (p_orcid IN AUTORE.ORCID%TYPE)
RETURN INTEGER
IS
    CURSOR c_art IS
        SELECT S.DOI, COUNT(B.DOI) AS NumCit
        FROM SCRIVE AS S
        LEFT OUTER JOIN BIBLIOGRAFIA AS B ON S.DOI = B.DOICitato
        WHERE S.ORCID = p_orcid
        GROUP BY S.DOI
        ORDER BY NumCit DESC;

    v_doi ARTICOLO.DOI%TYPE;
    v_cit INTEGER;
    v_pos INTEGER := 0;
    v_h   INTEGER := 0;
BEGIN
    OPEN c_art;
    LOOP
        FETCH c_art INTO v_doi, v_cit;
        EXIT WHEN c_art%NOTFOUND;
        v_pos := v_pos + 1;
        IF v_cit >= v_pos THEN
            v_h := v_pos;
        ELSE
            EXIT;
        END IF;
    END LOOP;
    CLOSE c_art;

    RETURN v_h;
END;
/
\`\`\``,
      },
    ],
  },
  {
    id: '14-06-2023',
    folder: '14-06-2023',
    title: '14 Giugno 2023 — Anagrafe e Famiglie',
    realDate: '14 Giugno 2023',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Anagrafe, Residenze e Nuclei Familiari',
    domainSummary:
      'PERSONA(CF, Nome, Cognome, DataN, DataM parziale). RESIDENZA storico residenze (una sola corrente con DataF = NULL). GENITORI associa padre e madre (entrambi parziali). FAMIGLIA descrive nuclei familiari con CFCapo; COMPFAMIGLIA i membri.',
    schema: [
      { name: 'PERSONA', columns: [{ name: 'CF', pk: true }, { name: 'Nome' }, { name: 'Cognome' }, { name: 'DataN' }, { name: 'DataM', nullable: true }] },
      { name: 'RESIDENZA', columns: [{ name: 'CF', pk: true, fk: 'PERSONA.CF' }, { name: 'DataI', pk: true }, { name: 'Via' }, { name: 'Num' }, { name: 'Citta' }, { name: 'DataF', nullable: true }] },
      { name: 'GENITORI', pkNote: 'PK (CF)', columns: [{ name: 'CF', fk: 'PERSONA.CF' }, { name: 'CFMadre', nullable: true, fk: 'PERSONA.CF' }, { name: 'CFPadre', nullable: true, fk: 'PERSONA.CF' }] },
      { name: 'FAMIGLIA', columns: [{ name: 'codFamiglia', pk: true }, { name: 'CFCapo', fk: 'PERSONA.CF' }] },
      { name: 'COMPFAMIGLIA', pkNote: 'PK (codFamiglia, codMembro)', columns: [{ name: 'codFamiglia', fk: 'FAMIGLIA.codFamiglia' }, { name: 'codMembro', fk: 'PERSONA.CF' }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE PERSONA (CF TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, DataN TEXT, DataM TEXT);
      CREATE TABLE RESIDENZA (CF TEXT, DataI TEXT, Via TEXT, Num TEXT, Citta TEXT, DataF TEXT, PRIMARY KEY(CF, DataI));
      CREATE TABLE GENITORI (CF TEXT, CFMadre TEXT, CFPadre TEXT);
      CREATE TABLE FAMIGLIA (codFamiglia TEXT PRIMARY KEY, CFCapo TEXT);
      CREATE TABLE COMPFAMIGLIA (codFamiglia TEXT, codMembro TEXT);
      INSERT INTO PERSONA VALUES ('CF1','Anna','Esposito','1990-01-10',NULL),('CF2','Luca','Russo','1985-05-20',NULL),('CF3','Marco','Gallo','1995-07-15',NULL),('CF4','Sara','Viola','2000-02-02',NULL);
      INSERT INTO RESIDENZA VALUES ('CF1','2010-01-01','Via Roma','1','Napoli','2018-01-01');
      INSERT INTO RESIDENZA VALUES ('CF1','2018-01-02','Via Toledo','5','Napoli',NULL);
      INSERT INTO RESIDENZA VALUES ('CF2','2015-01-01','Via Po','3','Torino','2020-01-01');
      INSERT INTO RESIDENZA VALUES ('CF2','2020-01-02','Via Roma','9','Milano',NULL);
      INSERT INTO RESIDENZA VALUES ('CF3','2019-03-01','Corso Umberto','10','Napoli',NULL);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 7,
        title: 'AR: Chi in ogni anno ha cambiato residenza più volte',
        prompt: 'Fornisca il Nome ed il Cognome di coloro che, in ogni anno, hanno cambiato residenza il più alto numero di volte.',
        patterns: ['Massimo per gruppo (ogni anno)', 'Due ℱ sequenziali + ρ + ⋈_θ'],
        rubric: [
          { label: 'Conteggio per (Anno, CF) con ℱ_{COUNT(DataI)} + ρ', points: 3 },
          { label: 'Massimo per Anno con (Anno) ℱ_{MAX(Num)} + ρ (senza conteggi innestati!)', points: 2 },
          { label: 'Join vincitori + join con PERSONA e proiezione Nome, Cognome', points: 2 },
        ],
        solution: `\`\`\`text
-- 1) Estraggo Anno da DataI e conto i cambi residenza per (Anno, CF)
ResAnno ← π_{CF, Anno(DataI), DataI}(RESIDENZA)
ResAnnoR ← ρ_{CF, Anno, DataI ← CF, Anno(DataI), DataI}(ResAnno)
Conteggi ← ρ_{Conteggi(Anno, CF, Num)}((Anno, CF) ℱ_{COUNT(DataI)}(ResAnnoR))

-- 2) Massimo per ogni Anno (mai MAX(COUNT(...)) innestato!)
MaxAnno ← ρ_{MaxAnno(AnnoM, MaxNum)}((Anno) ℱ_{MAX(Num)}(Conteggi))

-- 3) Recupero i CF vincitori e proietto Nome e Cognome
Vincitori ← π_{CF}(Conteggi ⋈_{Anno = AnnoM AND Num = MaxNum} MaxAnno)
Ris ← π_{Nome, Cognome}(PERSONA ⋈_{PERSONA.CF = Vincitori.CF} Vincitori)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 7,
        title: 'SQL: Persone residenti ESCLUSIVAMENTE nella stessa città',
        prompt: 'Fornisca Nome e Cognome delle persone che sono state residenti per tutta la vita ESCLUSIVAMENTE nella stessa città.',
        patterns: ['Esclusivamente (COUNT DISTINCT = 1 / NOT EXISTS)'],
        referenceSql: `SELECT P.Nome, P.Cognome
FROM PERSONA AS P
JOIN RESIDENZA AS R ON P.CF = R.CF
GROUP BY P.CF, P.Nome, P.Cognome
HAVING COUNT(DISTINCT R.Citta) = 1;`,
        rubric: [
          { label: 'JOIN PERSONA–RESIDENZA (esclude chi non ha residenze)', points: 2 },
          { label: 'GROUP BY P.CF, P.Nome, P.Cognome + HAVING COUNT(DISTINCT R.Citta) = 1 (o NOT EXISTS due residenze con città diverse)', points: 5 },
        ],
        solution: `\`\`\`sql
SELECT P.Nome, P.Cognome
FROM PERSONA AS P
JOIN RESIDENZA AS R ON P.CF = R.CF
GROUP BY P.CF, P.Nome, P.Cognome
HAVING COUNT(DISTINCT R.Citta) = 1;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 6,
        title: 'Vincoli / Trigger: ON DELETE CASCADE, genitori unici, no doppia residenza, chiusura residenza',
        prompt:
          'Si implementino nel modo più opportuno i seguenti vincoli (o trigger), motivando:\n1. Quando viene cancellata una persona deve essere cancellata anche ogni associazione di parentela che la riguarda;\n2. Ogni persona ha al più un padre ed una madre;\n3. Non si può essere residenti nello stesso tempo in due luoghi diversi;\n4. Quando viene fissata la data di morte viene anche chiusa in quella data la residenza.',
        patterns: ['ON DELETE CASCADE (Interrelazionale)', 'PK (Intrarelazionale)', 'Assertion non sovrapposizione intervalli', 'Trigger reattivo'],
        rubric: [
          { label: 'Vincolo 1: INTERRELAZIONALE + 3 FK su GENITORI con ON DELETE CASCADE', points: 1.5 },
          { label: 'Vincolo 2: INTRARELAZIONALE + PRIMARY KEY (CF) su GENITORI', points: 1 },
          { label: 'Vincolo 3: INTRARELAZIONALE + CREATE ASSERTION (no intervalli sovrapposti / no due DataF IS NULL)', points: 2 },
          { label: 'Vincolo 4: Vincolo attivo → AFTER UPDATE OF DataM ON PERSONA FOR EACH ROW', points: 1.5 },
        ],
        solution: `1. **Tipologia: Vincolo INTERRELAZIONALE** (su \`GENITORI\`, lato FK!)
\`\`\`sql
ALTER TABLE GENITORI ADD CONSTRAINT fk_gen_cf FOREIGN KEY (CF) REFERENCES PERSONA(CF) ON DELETE CASCADE;
ALTER TABLE GENITORI ADD CONSTRAINT fk_gen_madre FOREIGN KEY (CFMadre) REFERENCES PERSONA(CF) ON DELETE CASCADE;
ALTER TABLE GENITORI ADD CONSTRAINT fk_gen_padre FOREIGN KEY (CFPadre) REFERENCES PERSONA(CF) ON DELETE CASCADE;
\`\`\`
2. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
ALTER TABLE GENITORI ADD CONSTRAINT pk_genitori PRIMARY KEY (CF);
\`\`\`
3. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
CREATE ASSERTION chk_no_doppia_residenza
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM RESIDENZA AS R1
        JOIN RESIDENZA AS R2 ON R1.CF = R2.CF AND R1.DataI < R2.DataI
        WHERE R1.DataF IS NULL OR R1.DataF >= R2.DataI
    )
);
\`\`\`
4. **Tipologia: Regola attiva (Trigger ECA)** — un'assertion blocca ma non aggiorna!
\`\`\`sql
CREATE OR REPLACE TRIGGER trg_chiudi_residenza_morte
AFTER UPDATE OF DataM ON PERSONA
FOR EACH ROW
WHEN (OLD.DataM IS NULL AND NEW.DataM IS NOT NULL)
BEGIN
    UPDATE RESIDENZA
    SET DataF = :NEW.DataM
    WHERE CF = :NEW.CF
      AND DataF IS NULL;
END;
/
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: Meta-modello Class Diagram',
        prompt: 'Si consideri la bozza di Class Diagram in figura (Attributo, Classe, Associazione, ClasseAssociazione). Effettuare ristrutturazione motivata, disegno ristrutturato e schema logico.',
        patterns: ['Gerarchia parziale (Classe ← ClasseAssociazione)', 'Ricorsiva 0..1 — 0..* su Classe', 'Mapping 1:1 parziale'],
        umlSpec: {
          summary:
            'Attributo(+nome, +tipo, +cardinalita) 0..* — 1 Classe(+nome, +descrizione); Classe ricorsiva 0..1 (+spec) — 0..* (+sup); Classe 1..* (+Tra) — 0..* (+In) Associazione(+Nome, +Grado, +descrizione); ClasseAssociazione() sottoclasse di Classe collegata 0..1 (+Ha) — 1 (+Di) con Associazione.',
          originalMermaid: `classDiagram
  class Attributo {
    +nome
    +tipo
    +cardinalita
  }
  class Classe {
    +nome
    +descrizione
  }
  class ClasseAssociazione
  class Associazione {
    +Nome
    +Grado
    +descrizione
  }
  Classe <|-- ClasseAssociazione
  Attributo "0..*" -- "1" Classe : Ha / Di
  Classe "0..1" -- "0..*" Classe : spec / sup
  Classe "1..*" -- "0..*" Associazione : Tra / In
  ClasseAssociazione "0..1" -- "1" Associazione : Ha / Di`,
          mnCount: 1,
          minTablesHint: 4,
          hierarchies: [
            {
              id: 'h_classe',
              parent: 'Classe',
              children: ['ClasseAssociazione'],
              recommendedKind: 'parziale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Gerarchia PARZIALE (VIETATA Strategia 1!). ClasseAssociazione non ha attributi propri e ha solo 1 associazione 0..1 — 1 con Associazione: Strategia 2 sul padre (o Strat. 3) con vincolo esplicito è perfetta!',
            },
          ],
          referenceMermaid: `classDiagram
  class Classe { +NomeClasse PK\n+descrizione\n+IsClasseAssoc : boolean }
  class Attributo { +NomeClasse PK_FK\n+nome PK\n+tipo\n+cardinalita }
  class Associazione { +NomeAssoc PK\n+Grado\n+descrizione }
  Classe "1" -- "0..*" Attributo : ha
  Classe "0..1" -- "0..*" Classe : sup / spec
  Classe "1..*" -- "0..*" Associazione : tra / in
  Classe "0..1" -- "0..1" Associazione : descrive`,
        },
        rubric: [
          { label: 'Riconoscimento gerarchia PARZIALE (Strategia 1 vietata!) + Strategia 2 o 3 motivata + vincoli', points: 3 },
          { label: 'Traduzione corretta ricorsiva 0..1—0..* (FK nella stessa tabella) e M:N (tabella ponte)', points: 3 },
        ],
        solution: `**Motivazioni**:
1. Gerarchia \`Classe ← ClasseAssociazione\` è **parziale** (esistono classi normali) → **Strategia 1 vietata**. Si sceglie **Strategia 2 (accorpamento su \`Classe\`)**: aggiungo \`IsClasseAssoc\` (o \`NomeAssocRef [0..1]\` FK verso \`Associazione\`) con vincolo di ennupla \`IsClasseAssoc = TRUE ⇔ NomeAssocRef IS NOT NULL\`.
2. Ricorsiva \`Classe\` (\`0..1 sup\` — \`0..* spec\`): FK \`NomeSuperClasse\` opzionale nella stessa tabella \`CLASSE\`.

**Schema Logico**:
- \`CLASSE(__NomeClasse__, descrizione, NomeSuperClasse, IsClasseAssoc, NomeAssocRef)\` *(UNIQUE \`NomeAssocRef\`)*
- \`ATTRIBUTO(__NomeClasse, nome__, tipo, cardinalita)\`
- \`ASSOCIAZIONE(__NomeAssoc__, Grado, descrizione)\`
- \`PARTECIPA(__NomeClasse, NomeAssoc__)\` *(ponte \`M:N\`)*

**FK**: \`CLASSE.NomeSuperClasse → CLASSE.NomeClasse\`; \`CLASSE.NomeAssocRef → ASSOCIAZIONE.NomeAssoc\`; \`ATTRIBUTO.NomeClasse → CLASSE.NomeClasse\`; \`PARTECIPA.NomeClasse → CLASSE.NomeClasse\`; \`PARTECIPA.NomeAssoc → ASSOCIAZIONE.NomeAssoc\`.`,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 8,
        title: 'Funzione SQL Dinamico: nuclei familiari per lista di CF (;)',
        prompt:
          'Usando SQL dinamico si scriva una funzione che riceve una stringa contenente codici fiscali separati da \';\'. Per OGNUNO dei CF in input restituisce CF, Nome, Cognome ed età di tutti i componenti del gruppo familiare ordinati per età DECRESCENTE (valori separati da spazio, componenti da \',\', gruppi da \';\').',
        patterns: ['SQL Dinamico iterato per token', 'Parsing INSTR/SUBSTR su ;', 'SYS_REFCURSOR'],
        rubric: [
          { label: 'Parsing corretto su \';\' con gestione ultimo CF', points: 2 },
          { label: 'Costruzione v_query dinamica per ogni CF + ORDER BY DataN ASC (età decrescente!)', points: 3 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/CLOSE + separatori spazio / , / ; + RTRIM', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION nuclei_familiari_eta (p_cfs IN VARCHAR2)
RETURN VARCHAR2
IS
    v_str   VARCHAR2(4000);
    v_from  INTEGER := 1;
    v_pos   INTEGER;
    v_cf_in VARCHAR2(32);
    v_query VARCHAR2(4000);
    v_cur   SYS_REFCURSOR;
    v_cf    PERSONA.CF%TYPE;
    v_nome  PERSONA.Nome%TYPE;
    v_cogn  PERSONA.Cognome%TYPE;
    v_eta   INTEGER;
    v_grp   VARCHAR2(4000);
    v_out   VARCHAR2(32767) := '';
BEGIN
    IF p_cfs IS NULL OR LENGTH(TRIM(p_cfs)) = 0 THEN
        RETURN '';
    END IF;

    v_str := TRIM(p_cfs) || ';';
    LOOP
        v_pos := INSTR(v_str, ';', v_from);
        EXIT WHEN v_pos = 0;
        v_cf_in := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_cf_in) > 0 THEN
            v_query := 'SELECT P.CF, P.Nome, P.Cognome, '
                    || 'FLOOR((SYSDATE - P.DataN) / 365) AS Eta '
                    || 'FROM COMPFAMIGLIA C1 '
                    || 'JOIN COMPFAMIGLIA C2 ON C1.codFamiglia = C2.codFamiglia '
                    || 'JOIN PERSONA P ON C2.codMembro = P.CF '
                    || 'WHERE C1.codMembro = ''' || v_cf_in || ''' '
                    || 'ORDER BY P.DataN ASC';

            v_grp := '';
            OPEN v_cur FOR v_query;
            LOOP
                FETCH v_cur INTO v_cf, v_nome, v_cogn, v_eta;
                EXIT WHEN v_cur%NOTFOUND;
                v_grp := v_grp || v_cf || ' ' || v_nome || ' ' || v_cogn || ' ' || v_eta || ',';
            END LOOP;
            CLOSE v_cur;

            IF LENGTH(v_grp) > 0 THEN
                v_out := v_out || RTRIM(v_grp, ',') || ';';
            END IF;
        END IF;
        v_from := v_pos + 1;
    END LOOP;

    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
    ],
  },
  {
    id: '13-09-2023',
    folder: '13-09-2023',
    title: '13 Settembre 2023 — Social Network',
    realDate: '13 Settembre 2023',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Social Network: Post, Commenti e Notifiche',
    domainSummary:
      'Post(IdPost, Autore, Data, Ora, Testo); Commento(IdPost, Ordine, Testo, Autore, Data, Ora); Key(parola, Tema); Presenza(IdPost, Tema); Sottoscrizione(IdUtente, Tema, Data); Notifica(IdPost, IdUtente, Data, Ora); Amici(IdUtente1, IdUtente2).',
    schema: [
      { name: 'Post', columns: [{ name: 'IdPost', pk: true }, { name: 'Autore' }, { name: 'Data' }, { name: 'Ora' }, { name: 'Testo' }] },
      { name: 'Commento', columns: [{ name: 'IdPost', pk: true, fk: 'Post.IdPost' }, { name: 'Ordine', pk: true }, { name: 'Testo' }, { name: 'Autore' }, { name: 'Data' }, { name: 'Ora' }] },
      { name: 'Key', pkNote: 'PK (parola, Tema)', columns: [{ name: 'parola' }, { name: 'Tema' }] },
      { name: 'Presenza', pkNote: 'PK (IdPost, Tema)', columns: [{ name: 'IdPost', fk: 'Post.IdPost' }, { name: 'Tema' }] },
      { name: 'Sottoscrizione', pkNote: 'PK (IdUtente, Tema)', columns: [{ name: 'IdUtente' }, { name: 'Tema' }, { name: 'Data' }] },
      { name: 'Notifica', pkNote: 'PK (IdPost, IdUtente)', columns: [{ name: 'IdPost', fk: 'Post.IdPost' }, { name: 'IdUtente' }, { name: 'Data' }, { name: 'Ora' }] },
      { name: 'Amici', pkNote: 'PK (IdUtente1, IdUtente2)', columns: [{ name: 'IdUtente1' }, { name: 'IdUtente2' }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE Post (IdPost TEXT PRIMARY KEY, Autore TEXT, Data TEXT, Ora TEXT, Testo TEXT);
      CREATE TABLE Commento (IdPost TEXT, Ordine INT, Testo TEXT, Autore TEXT, Data TEXT, Ora TEXT, PRIMARY KEY(IdPost, Ordine));
      CREATE TABLE Key (parola TEXT, Tema TEXT);
      CREATE TABLE Presenza (IdPost TEXT, Tema TEXT);
      CREATE TABLE Sottoscrizione (IdUtente TEXT, Tema TEXT, Data TEXT);
      CREATE TABLE Notifica (IdPost TEXT, IdUtente TEXT, Data TEXT, Ora TEXT);
      CREATE TABLE Amici (IdUtente1 TEXT, IdUtente2 TEXT);
      INSERT INTO Post VALUES ('P1','U1','2023-05-01','10:00','Programmazione SQL'),('P2','U2','2023-05-01','11:00','Algoritmi in C'),('P3','U3','2023-05-02','09:00','Ricetta pizza');
      INSERT INTO Presenza VALUES ('P1','Informatica'),('P2','Informatica'),('P3','Cucina');
      INSERT INTO Commento VALUES ('P1',1,'Bello','U2','2023-05-03','12:00');
      INSERT INTO Commento VALUES ('P2',1,'Utile','U3','2023-05-03','15:00');
      INSERT INTO Commento VALUES ('P1',2,'Ottimo','U4','2023-05-03','16:00');
      INSERT INTO Commento VALUES ('P3',1,'Buona','U1','2023-05-03','17:00');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 6,
        title: 'AR: Utente autore del maggior numero di commenti ogni anno',
        prompt: 'Fornisca l\'identificativo dell\'utente che risulta autore del maggior numero di commenti ogni anno.',
        patterns: ['Massimo per gruppo (ogni anno)', 'Due ℱ sequenziali + ρ + ⋈_θ'],
        rubric: [
          { label: 'Conteggio commenti per (Anno, Autore) con ℱ_{COUNT(Ordine)} + ρ', points: 3 },
          { label: 'Massimo per Anno con (Anno) ℱ_{MAX(Num)} + ρ e join finale', points: 3 },
        ],
        solution: `\`\`\`text
-- 1) Conto i commenti per (Anno, Autore)
CommAnno ← ρ_{Anno, Autore, IdPost, Ordine ← Anno(Data), Autore, IdPost, Ordine}(π_{Anno(Data), Autore, IdPost, Ordine}(Commento))
Conteggi ← ρ_{Conteggi(Anno, Autore, Num)}((Anno, Autore) ℱ_{COUNT(Ordine)}(CommAnno))

-- 2) Massimo numero di commenti per Anno
MaxAnno ← ρ_{MaxAnno(AnnoM, MaxNum)}((Anno) ℱ_{MAX(Num)}(Conteggi))

-- 3) Autore vincitore di ogni anno
Ris ← π_{Anno, Autore}(Conteggi ⋈_{Anno = AnnoM AND Num = MaxNum} MaxAnno)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 5,
        title: 'SQL: Coppie di utenti diversi che commentano nella stessa data post diversi con stesso tema',
        prompt: 'Si scriva una interrogazione SQL che restituisca coppie di utenti diversi che hanno commentato nella stessa data post diversi con stesso tema.',
        patterns: ['Self-Join con < (evita simmetrie)', 'Join multiplo Commento–Presenza'],
        referenceSql: `SELECT DISTINCT C1.Autore AS Utente1, C2.Autore AS Utente2
FROM Commento AS C1
JOIN Presenza AS P1 ON C1.IdPost = P1.IdPost
JOIN Presenza AS P2 ON P1.Tema = P2.Tema AND P1.IdPost <> P2.IdPost
JOIN Commento AS C2 ON P2.IdPost = C2.IdPost
WHERE C1.Data = C2.Data
  AND C1.Autore < C2.Autore;`,
        rubric: [
          { label: 'Join Commento1–Presenza1–Presenza2–Commento2 con stesso Tema e IdPost diverso', points: 3 },
          { label: 'Stessa Data, Autore1 < Autore2 (o <>) e DISTINCT', points: 2 },
        ],
        solution: `\`\`\`sql
SELECT DISTINCT C1.Autore AS Utente1, C2.Autore AS Utente2
FROM Commento AS C1
JOIN Presenza AS P1 ON C1.IdPost = P1.IdPost
JOIN Presenza AS P2 ON P1.Tema = P2.Tema AND P1.IdPost <> P2.IdPost
JOIN Commento AS C2 ON P2.IdPost = C2.IdPost
WHERE C1.Data = C2.Data
  AND C1.Autore < C2.Autore;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 8,
        title: 'Vincoli: ordine cronologico commenti, FK post, presenza parola nel testo, unica sottoscrizione',
        prompt:
          'Si implementino nel modo più opportuno i seguenti vincoli (motivando tipologia):\n1. L\'ordinamento dei commenti deve rispettare data e ora di pubblicazione (3 pt);\n2. I commenti fanno riferimento a post presenti e non cancellati (1 pt);\n3. Se indicata la presenza di un tema in un post deve occorrere nel testo una parola associata al tema (3 pt);\n4. Un utente può sottoscrivere solo una volta un tema (1 pt).',
        patterns: ['Assertion ordinamento intrarelazionale', 'FK', 'Assertion con LIKE', 'PK composta'],
        rubric: [
          { label: 'Vincolo 1: INTRARELAZIONALE + ASSERTION su Commento C1, C2 (Ordine1 < Ordine2 e Data/Ora dopo)', points: 3 },
          { label: 'Vincolo 2: INTERRELAZIONALE + FOREIGN KEY (IdPost) REFERENCES Post(IdPost) ON DELETE CASCADE', points: 1 },
          { label: 'Vincolo 3: INTERRELAZIONALE + ASSERTION NOT EXISTS (nessuna parola di Key con LIKE)', points: 3 },
          { label: 'Vincolo 4: INTRARELAZIONALE + PRIMARY KEY (IdUtente, Tema)', points: 1 },
        ],
        solution: `1. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
CREATE ASSERTION chk_ordine_commenti
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM Commento AS C1
        JOIN Commento AS C2 ON C1.IdPost = C2.IdPost
        WHERE C1.Ordine < C2.Ordine
          AND (C1.Data > C2.Data OR (C1.Data = C2.Data AND C1.Ora > C2.Ora))
    )
);
\`\`\`
2. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
ALTER TABLE Commento
ADD CONSTRAINT fk_comm_post
FOREIGN KEY (IdPost) REFERENCES Post(IdPost) ON DELETE CASCADE;
\`\`\`
3. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
CREATE ASSERTION chk_presenza_parola_tema
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM Presenza AS PR
        JOIN Post AS P ON PR.IdPost = P.IdPost
        WHERE NOT EXISTS (
            SELECT 1
            FROM Key AS K
            WHERE K.Tema = PR.Tema
              AND P.Testo LIKE '%' || K.parola || '%'
        )
    )
);
\`\`\`
4. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
ALTER TABLE Sottoscrizione
ADD CONSTRAINT pk_sottoscrizione PRIMARY KEY (IdUtente, Tema);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 6,
        title: 'Trigger su Presenza: invio notifiche a sottoscrittori e amici',
        prompt:
          'Si scriva un trigger che, quando viene inserita una nuova riga in Presenza, invia una notifica (inserendo righe in Notifica) a tutti gli utenti interessati al tema collegato e a tutti gli amici dell\'autore del post.',
        patterns: ['Trigger propagazione notifiche (inviaNotifichePost)', 'INSERT INTO ... SELECT con UNION (no duplicati)'],
        rubric: [
          { label: 'AFTER INSERT ON Presenza FOR EACH ROW + recupero Autore da Post', points: 2 },
          { label: 'Selezione destinatari via UNION (Sottoscrizione + Amici in entrambi i versi, escludendo l\'autore e duplicati)', points: 3 },
          { label: 'INSERT INTO Notifica con SYSDATE e ora corrente (senza costrutti PG)', points: 1 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_notifica_presenza
AFTER INSERT ON Presenza
FOR EACH ROW
DECLARE
    v_autore Post.Autore%TYPE;
BEGIN
    SELECT Autore
    INTO v_autore
    FROM Post
    WHERE IdPost = :NEW.IdPost;

    FOR r IN (
        SELECT IdUtente AS Dest FROM Sottoscrizione WHERE Tema = :NEW.Tema
        UNION
        SELECT IdUtente2 AS Dest FROM Amici WHERE IdUtente1 = v_autore
        UNION
        SELECT IdUtente1 AS Dest FROM Amici WHERE IdUtente2 = v_autore
    ) LOOP
        IF r.Dest <> v_autore THEN
            INSERT INTO Notifica (IdPost, IdUtente, Data, Ora)
            VALUES (:NEW.IdPost, r.Dest, SYSDATE, SYSDATE);
        END IF;
    END LOOP;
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
        title: 'Ristrutturazione UML: User / Action / comment / Post',
        prompt: 'Si consideri la bozza di Class Diagram in figura. Effettuare ristrutturazione motivata (3 pt), disegno ristrutturato (1 pt) e schema logico (2 pt).',
        patterns: ['Gerarchia totale/disgiunta (Strat. 2)', 'Ricorsiva M:N Amici', 'Associazione su superclasse Action–comment'],
        umlSpec: {
          summary:
            'User(+User_id, +nick, +dataN) ricorsiva * (+ha_amici) — * (+amico_di); User 1 (+di) — * (+scrive) Action(+text, +date); Action ← comment(+order) e Post(); Action 1 (+di) — 0..* (+comm) comment.',
          originalMermaid: `classDiagram
  class User {
    +User_id
    +nick
    +dataN
  }
  class Action {
    +text
    +date
  }
  class comment {
    +order
  }
  class Post
  Action <|-- comment
  Action <|-- Post
  User "*" -- "*" User : ha_amici / amico_di
  User "1" -- "*" Action : di / scrive
  Action "1" -- "0..*" comment : di / comm`,
          mnCount: 1,
          minTablesHint: 3,
          hierarchies: [
            {
              id: 'h_action',
              parent: 'Action',
              children: ['comment', 'Post'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Post non ha attributi propri e comment ha 1 solo attributo (+order): Strategia 2 sul padre trasforma Action–comment in una semplice ricorsiva 0..1 — 0..* su Action!',
            },
          ],
          referenceMermaid: `classDiagram
  class User { +User_id PK\n+nick\n+dataN }
  class Action { +IdAction PK\n+text\n+date\n+TipoAction : enum\n+order [0..1] }
  User "0..*" -- "0..*" User : amici
  User "1" -- "0..*" Action : scrive
  Action "0..1" -- "0..*" Action : comm / di`,
        },
        rubric: [
          { label: 'Eliminazione gerarchia Action (Strat. 2 con enum + vincoli NULL/NOT NULL su order e IdActionPadre)', points: 3 },
          { label: 'Disegno ristrutturato pulito senza frecce IS-A', points: 1 },
          { label: 'Schema logico con User, Amicizia (ponte ricorsivo) e Action + FK esplicite', points: 2 },
        ],
        solution: `**Motivazioni**:
- Gerarchia \`Action ← (comment, Post)\` è \`{totale/disgiunta}\`. \`Post\` non ha attributi propri, \`comment\` ha solo \`order\`. **Strategia 2 (accorpamento su \`Action\`)**: aggiungo \`TipoAction {'Post','Comment'}\`, \`order [0..1]\` e trasformo \`Action 1 — 0..* comment\` in ricorsiva \`0..1 — 0..*\` su \`Action\`.
- **Vincoli di ennupla**: se \`TipoAction='Post'\` allora \`order IS NULL AND IdActionPadre IS NULL\`; se \`TipoAction='Comment'\` allora \`order IS NOT NULL AND IdActionPadre IS NOT NULL\`.

**Schema Logico**:
- \`USER(__User_id__, nick, dataN)\`
- \`AMICIZIA(__User_id1, User_id2__)\`
- \`ACTION(__IdAction__, text, date, TipoAction, order, User_id, IdActionPadre)\`

**FK**: \`AMICIZIA.User_id1 → USER.User_id\`; \`AMICIZIA.User_id2 → USER.User_id\`; \`ACTION.User_id → USER.User_id\`; \`ACTION.IdActionPadre → ACTION.IdAction\`.`,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 6,
        title: 'Procedura SQL Dinamico: al più 100 post con ALMENO UNA keyword (@)',
        prompt:
          'Usando SQL dinamico si scriva una procedura che riceve una stringa di parole chiave separate da \'@\' e restituisce una stringa con gli identificativi di al più 100 post che contengono almeno una parola chiave tra quelle nella stringa. (Obbligatorio SQL dinamico)',
        patterns: ['SQL Dinamico ALMENO UNO (OR LIKE)', 'Tetto 100 righe via contatore nel loop (NO ROWNUM/LIMIT!)', 'SYS_REFCURSOR'],
        rubric: [
          { label: 'Parsing corretto su \'@\' con INSTR/SUBSTR', points: 2 },
          { label: 'Costruzione v_query dinamica con Testo LIKE \'%w%\' collegati da OR', points: 2 },
          { label: 'SYS_REFCURSOR + uscita a 100 righe nel LOOP (EXIT WHEN cur%NOTFOUND OR v_cnt = 100) senza LIMIT/ROWNUM!', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE post_con_keywords (
    p_parole IN  VARCHAR2,
    p_out    OUT VARCHAR2
)
IS
    v_str   VARCHAR2(4000);
    v_from  INTEGER := 1;
    v_pos   INTEGER;
    v_tok   VARCHAR2(200);
    v_cond  VARCHAR2(4000) := '';
    v_query VARCHAR2(4000);
    v_cur   SYS_REFCURSOR;
    v_idp   Post.IdPost%TYPE;
    v_cnt   INTEGER := 0;
BEGIN
    p_out := '';
    IF p_parole IS NULL OR LENGTH(TRIM(p_parole)) = 0 THEN
        RETURN;
    END IF;

    v_str := TRIM(p_parole) || '@';
    LOOP
        v_pos := INSTR(v_str, '@', v_from);
        EXIT WHEN v_pos = 0;
        v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));
        IF LENGTH(v_tok) > 0 THEN
            IF LENGTH(v_cond) > 0 THEN
                v_cond := v_cond || ' OR ';
            END IF;
            v_cond := v_cond || 'Testo LIKE ''%' || v_tok || '%''';
        END IF;
        v_from := v_pos + 1;
    END LOOP;

    IF LENGTH(v_cond) = 0 THEN
        RETURN;
    END IF;

    v_query := 'SELECT IdPost FROM Post WHERE ' || v_cond;

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_idp;
        EXIT WHEN v_cur%NOTFOUND OR v_cnt = 100;
        p_out := p_out || v_idp || ';';
        v_cnt := v_cnt + 1;
    END LOOP;
    CLOSE v_cur;

    p_out := RTRIM(p_out, ';');
END;
/
\`\`\``,
      },
    ],
  },
  {
    id: '10-11-2023-A',
    folder: '10-11-2023/A',
    title: '10 Novembre 2023 — Compito A (Prima Parte)',
    realDate: '10 Novembre 2023',
    format: 'SOLO_PRIMA',
    durationMinutes: 120,
    domainName: 'File Sharing Peer-to-Peer (P2P)',
    reuseBadge: 'UML RIUSATO in 22-06-2026 · Ex1↔Ex2 invertiti in Compito C!',
    domainSummary:
      'Sistema P2P: UTENTE(IdUtente, NomeUtente, Banda_IN, Banda_OUT), FILE(IdFile, NomeFile, Tipo, Dimensioni), POSSIEDE(IdUtente, IdFile), TRASFERIMENTO(IdPropr, IdRich, IdF, Banda, DataC, Completo). Completo e DataC sono NOT NULL se completato, NULL se trasferimento attivo.',
    schema: [
      { name: 'UTENTE', columns: [{ name: 'IdUtente', pk: true }, { name: 'NomeUtente' }, { name: 'Banda_IN' }, { name: 'Banda_OUT' }] },
      { name: 'FILE', columns: [{ name: 'IdFile', pk: true }, { name: 'NomeFile' }, { name: 'Tipo' }, { name: 'Dimensioni' }] },
      { name: 'POSSIEDE', pkNote: 'PK (IdUtente, IdFile)', columns: [{ name: 'IdUtente', fk: 'UTENTE.IdUtente' }, { name: 'IdFile', fk: 'FILE.IdFile' }] },
      { name: 'TRASFERIMENTO', pkNote: 'nessuna PK sottolineata', columns: [{ name: 'IdPropr', fk: 'UTENTE.IdUtente' }, { name: 'IdRich', fk: 'UTENTE.IdUtente' }, { name: 'IdF', fk: 'FILE.IdFile' }, { name: 'Banda' }, { name: 'DataC', nullable: true }, { name: 'Completo', nullable: true }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE UTENTE (IdUtente TEXT PRIMARY KEY, NomeUtente TEXT, Banda_IN INT, Banda_OUT INT);
      CREATE TABLE FILE (IdFile TEXT PRIMARY KEY, NomeFile TEXT, Tipo TEXT, Dimensioni INT);
      CREATE TABLE POSSIEDE (IdUtente TEXT, IdFile TEXT);
      CREATE TABLE TRASFERIMENTO (IdPropr TEXT, IdRich TEXT, IdF TEXT, Banda INT, DataC TEXT, Completo TEXT);
      INSERT INTO UTENTE VALUES ('U1','alice',100,50),('U2','bob',200,80),('U3','carlo',50,20);
      INSERT INTO FILE VALUES ('F1','slides.pdf','pdf',12),('F2','film.mp4','mp4',700),('F3','notes.txt','txt',1);
      INSERT INTO POSSIEDE VALUES ('U1','F1'),('U2','F1'),('U1','F2'),('U3','F3');
      INSERT INTO TRASFERIMENTO VALUES ('U1','U2','F1',30,NULL,NULL);
      INSERT INTO TRASFERIMENTO VALUES ('U1','U3','F2',10,NULL,NULL);
      INSERT INTO TRASFERIMENTO VALUES ('U2','U1','F1',25,NULL,NULL);
      INSERT INTO TRASFERIMENTO VALUES ('U3','U2','F3',15,'2023-10-01','S');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: 'AR: File posseduti da un solo utente (senza conteggi)',
        reuseNote: 'Diventa Ex 02 (SQL) nel Compito C!',
        prompt: 'Si scriva un\'espressione in algebra relazionale che fornisce il nome, il tipo e le dimensioni di tutti i file posseduti da un solo utente e da nessun altro. (Non si usino operazioni di conteggio.)',
        patterns: ['Solo 1 senza conteggi', 'Self-Join + Differenza \\'],
        rubric: [
          { label: 'Self-join su POSSIEDE (IdFile = IdFile2 AND IdUtente <> IdUtente2) per trovare >= 2 utenti', points: 3 },
          { label: 'Differenza da π_{IdFile}(POSSIEDE) (NON da FILE, per escludere 0 utenti!)', points: 3 },
          { label: 'Join con FILE e proiezione NomeFile, Tipo, Dimensioni', points: 2 },
        ],
        solution: `\`\`\`text
-- 1) Rinomino POSSIEDE per self-join
P2 ← ρ_{IdUtente2, IdFile2 ← IdUtente, IdFile}(POSSIEDE)

-- 2) File posseduti da ALMENO DUE utenti diversi
PiuUtenti ← π_{IdFile}(POSSIEDE ⋈_{IdFile = IdFile2 AND IdUtente <> IdUtente2} P2)

-- 3) Differenza da π_{IdFile}(POSSIEDE) (cosi escludo i file con 0 possessori!)
UnSoloUtente ← π_{IdFile}(POSSIEDE) \\ PiuUtenti

-- 4) Join con FILE e proiezione richiesta
Ris ← π_{NomeFile, Tipo, Dimensioni}(FILE ⋈_{FILE.IdFile = UnSoloUtente.IdFile} UnSoloUtente)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: 'Vista SQL: Banda e conteggio download/upload attivi per utente',
        reuseNote: 'Diventa Ex 01 (AR) nel Compito C!',
        prompt: 'Si crei una vista che fornisca per ogni utente: banda in ingresso, banda effettivamente impiegata da download attivi, banda in uscita, banda effettivamente impiegata da upload attivi, numero di download ed upload attivi.',
        patterns: ['CREATE VIEW multi-metrica', 'LEFT OUTER JOIN per non perdere utenti a 0'],
        referenceSql: `CREATE VIEW DownloadAttivi AS
SELECT IdRich AS IdUtente, SUM(Banda) AS BandaDown, COUNT(*) AS NumDown
FROM TRASFERIMENTO
WHERE Completo IS NULL
GROUP BY IdRich;

CREATE VIEW UploadAttivi AS
SELECT IdPropr AS IdUtente, SUM(Banda) AS BandaUp, COUNT(*) AS NumUp
FROM TRASFERIMENTO
WHERE Completo IS NULL
GROUP BY IdPropr;

CREATE VIEW RiepilogoUtenti AS
SELECT U.IdUtente, U.Banda_IN, D.BandaDown, U.Banda_OUT, UP.BandaUp, D.NumDown, UP.NumUp
FROM UTENTE AS U
LEFT OUTER JOIN DownloadAttivi AS D ON U.IdUtente = D.IdUtente
LEFT OUTER JOIN UploadAttivi AS UP ON U.IdUtente = UP.IdUtente;`,
        rubric: [
          { label: 'Due viste separate (DownloadAttivi su IdRich, UploadAttivi su IdPropr) con WHERE Completo IS NULL', points: 4 },
          { label: 'Vista finale su UTENTE con doppio LEFT OUTER JOIN per non perdere utenti inattivi', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE VIEW DownloadAttivi AS
SELECT IdRich AS IdUtente, SUM(Banda) AS BandaDown, COUNT(*) AS NumDown
FROM TRASFERIMENTO
WHERE Completo IS NULL
GROUP BY IdRich;

CREATE VIEW UploadAttivi AS
SELECT IdPropr AS IdUtente, SUM(Banda) AS BandaUp, COUNT(*) AS NumUp
FROM TRASFERIMENTO
WHERE Completo IS NULL
GROUP BY IdPropr;

CREATE VIEW RiepilogoUtenti AS
SELECT U.IdUtente, U.Banda_IN, D.BandaDown, U.Banda_OUT, UP.BandaUp, D.NumDown, UP.NumUp
FROM UTENTE AS U
LEFT OUTER JOIN DownloadAttivi AS D ON U.IdUtente = D.IdUtente
LEFT OUTER JOIN UploadAttivi AS UP ON U.IdUtente = UP.IdUtente;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 8,
        title: 'Vincoli: FK proprietario, completo↔DataC, PK file, unicità possesso',
        prompt:
          'Per ognuno dei seguenti vincoli se ne descriva il tipo, e lo si implementi in SQL:\n1. Un trasferimento non può far riferimento ad un proprietario inesistente.\n2. In un trasferimento completo sia DataC che Completo devono essere diversi da null.\n3. Non possono esistere nella base di dati due file con lo stesso ID.\n4. Un utente non può possedere più volte lo stesso file.',
        patterns: ['FK (Interrelazionale)', 'Ennupla IS NOT NULL', 'PK (Intrarelazionale)', 'PK composta'],
        rubric: [
          { label: '1. INTERRELAZIONALE + FK TRASFERIMENTO.IdPropr → UTENTE.IdUtente', points: 2 },
          { label: '2. ENNUPLA + CHECK ((Completo IS NULL AND DataC IS NULL) OR (Completo IS NOT NULL AND DataC IS NOT NULL))', points: 2 },
          { label: '3. INTRARELAZIONALE + PRIMARY KEY (IdFile) su FILE', points: 2 },
          { label: '4. INTRARELAZIONALE + PRIMARY KEY (IdUtente, IdFile) su POSSIEDE', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
ALTER TABLE TRASFERIMENTO ADD CONSTRAINT fk_trasf_propr FOREIGN KEY (IdPropr) REFERENCES UTENTE(IdUtente);
\`\`\`
2. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
ALTER TABLE TRASFERIMENTO ADD CONSTRAINT chk_trasf_completo
CHECK ((Completo IS NULL AND DataC IS NULL) OR (Completo IS NOT NULL AND DataC IS NOT NULL));
\`\`\`
3. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
ALTER TABLE FILE ADD CONSTRAINT pk_file PRIMARY KEY (IdFile);
\`\`\`
4. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
ALTER TABLE POSSIEDE ADD CONSTRAINT pk_possiede PRIMARY KEY (IdUtente, IdFile);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: 'Ristrutturazione UML: Elemento / Album / Picture / Categoria / Keywords',
        reuseNote: 'RIUSATO IDENTICO (anche il refuso +continene!) il 22-06-2026!',
        prompt: 'Si consideri la bozza di Class Diagram in figura. Effettuare la ristrutturazione motivandola e definire lo schema logico.',
        patterns: ['Pattern Composite (Elemento–Album)', 'Gerarchia totale/disgiunta (Strat. 3 o 1)', 'Ricorsiva 0..1—0..* Categoria'],
        umlSpec: {
          summary:
            'Elemento(+nome, +descrizione) ← Album() e Picture(+pathname); Elemento 0..* (+contiene) — 0..1 (+In) Album; Picture 0..* (+InP) — 0..* (+HaK) Keywords(+parola); Categoria(+nome) 1..* (+Ha) — 1..* (+continene [sic]) Keywords; Categoria ricorsiva 0..1 (+Supcateg) — 0..* (+Sottcat.); Album 0..* (+DiAlbum) — 1 (+Hacat) Categoria.',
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
              id: 'h_elemento',
              parent: 'Elemento',
              children: ['Album', 'Picture'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) evita di sdoppiare l\'associazione Composite Elemento–Album. Anche Strategia 1 è valida essendo totale/disgiunta (sdoppiando contiene in Album–Album e Album–Picture).',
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
          { label: 'Eliminazione gerarchia Elemento (Strat. 3 o 1) + motivazione + vincoli residui', points: 4 },
          { label: 'Gestione ciclo (non ridondante) + ricorsiva Categoria + 2 ponti M:N', points: 2 },
          { label: 'Schema logico coerente con PK e FK esplicite', points: 2 },
        ],
        solution: `*(Soluzione identica a \`22-06-2026\` Ex 04 — vedi anche Strategia 1 alternativa in \`2022-2023_TRACCE_RISOLTE.md\`!)*

**Schema Logico (con Strategia 3 su \`Elemento\`)**:
- \`ELEMENTO(__IdElemento__, nome, descrizione, IdAlbumContenitore)\`
- \`ALBUM(__IdElemento__, NomeCat)\`
- \`PICTURE(__IdElemento__, pathname)\`
- \`CATEGORIA(__NomeCat__, NomeSupCat)\`
- \`KEYWORDS(__parola__)\`
- \`PICTURE_KEYWORDS(__IdPicture, parola__)\`
- \`CATEGORIA_KEYWORDS(__NomeCat, parola__)\`

**FK**: \`ELEMENTO.IdAlbumContenitore → ALBUM.IdElemento\`; \`ALBUM.IdElemento → ELEMENTO.IdElemento\`; \`ALBUM.NomeCat → CATEGORIA.NomeCat\`; \`PICTURE.IdElemento → ELEMENTO.IdElemento\`; \`CATEGORIA.NomeSupCat → CATEGORIA.NomeCat\`; \`PICTURE_KEYWORDS.IdPicture → PICTURE.IdElemento\`; \`PICTURE_KEYWORDS.parola → KEYWORDS.parola\`; \`CATEGORIA_KEYWORDS.NomeCat → CATEGORIA.NomeCat\`; \`CATEGORIA_KEYWORDS.parola → KEYWORDS.parola\`.`,
      },
    ],
  },
  {
    id: '10-11-2023-C',
    folder: '10-11-2023/C',
    title: '10 Novembre 2023 — Compito C (Prima Parte)',
    realDate: '10 Novembre 2023',
    format: 'SOLO_PRIMA',
    durationMinutes: 120,
    domainName: 'File Sharing P2P (Variante C — AR↔SQL invertiti)',
    reuseBadge: 'Ex1↔Ex2 scambiati rispetto al Compito A!',
    domainSummary: 'Identico al Compito A: UTENTE, FILE, POSSIEDE, TRASFERIMENTO (Completo e DataC NULL se trasferimento attivo).',
    schema: [
      { name: 'UTENTE', columns: [{ name: 'IdUtente', pk: true }, { name: 'NomeUtente' }, { name: 'Banda_IN' }, { name: 'Banda_OUT' }] },
      { name: 'FILE', columns: [{ name: 'IdFile', pk: true }, { name: 'NomeFile' }, { name: 'Tipo' }, { name: 'Dimensioni' }] },
      { name: 'POSSIEDE', pkNote: 'PK (IdUtente, IdFile)', columns: [{ name: 'IdUtente', fk: 'UTENTE.IdUtente' }, { name: 'IdFile', fk: 'FILE.IdFile' }] },
      { name: 'TRASFERIMENTO', pkNote: 'nessuna PK sottolineata', columns: [{ name: 'IdPropr', fk: 'UTENTE.IdUtente' }, { name: 'IdRich', fk: 'UTENTE.IdUtente' }, { name: 'IdF', fk: 'FILE.IdFile' }, { name: 'Banda' }, { name: 'DataC', nullable: true }, { name: 'Completo', nullable: true }] },
    ],
    sqlSandboxSeed: `
      CREATE TABLE UTENTE (IdUtente TEXT PRIMARY KEY, NomeUtente TEXT, Banda_IN INT, Banda_OUT INT);
      CREATE TABLE FILE (IdFile TEXT PRIMARY KEY, NomeFile TEXT, Tipo TEXT, Dimensioni INT);
      CREATE TABLE POSSIEDE (IdUtente TEXT, IdFile TEXT);
      CREATE TABLE TRASFERIMENTO (IdPropr TEXT, IdRich TEXT, IdF TEXT, Banda INT, DataC TEXT, Completo TEXT);
      INSERT INTO UTENTE VALUES ('U1','alice',100,50),('U2','bob',200,80),('U3','carlo',50,20);
      INSERT INTO FILE VALUES ('F1','slides.pdf','pdf',12),('F2','film.mp4','mp4',700),('F3','notes.txt','txt',1),('F4','orfano.zip','zip',50);
      INSERT INTO POSSIEDE VALUES ('U1','F1'),('U2','F1'),('U1','F2'),('U3','F3');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: 'AR: Banda e conteggio download/upload attivi per ogni utente',
        reuseNote: 'Versione AR dell\'Ex 02 del Compito A!',
        prompt: 'Si scriva un\'espressione in algebra relazionale che fornisca per ogni utente: banda in ingresso, banda effettivamente impiegata da download attivi, banda in uscita, banda effettivamente impiegata da upload attivi, numero di download ed upload attivi.',
        patterns: ['Aggregazione separata ℱ + ρ', 'Doppio Left Outer Join ⟕'],
        rubric: [
          { label: 'Selezione trasferimenti attivi σ_{Completo IS NULL}(TRASFERIMENTO)', points: 2 },
          { label: 'Due aggregazioni separate con ℱ_{SUM(Banda), COUNT(IdF)} + ρ per IdRich e IdPropr', points: 3 },
          { label: 'Doppio Left Outer Join ⟕ su UTENTE + proiezione finale', points: 3 },
        ],
        solution: `\`\`\`text
-- 1) Trasferimenti attualmente attivi
Attivi ← σ_{Completo IS NULL}(TRASFERIMENTO)

-- 2) Metriche di download per utente richiedente (IdRich)
Down ← ρ_{Down(IdU_D, BandaDown, NumDown)}((IdRich) ℱ_{SUM(Banda), COUNT(IdF)}(Attivi))

-- 3) Metriche di upload per utente proprietario (IdPropr)
Up ← ρ_{Up(IdU_U, BandaUp, NumUp)}((IdPropr) ℱ_{SUM(Banda), COUNT(IdF)}(Attivi))

-- 4) Doppio Left Outer Join con UTENTE per includere anche chi ha 0 trasferimenti attivi
Ris ← π_{IdUtente, Banda_IN, BandaDown, Banda_OUT, BandaUp, NumDown, NumUp}(
    (UTENTE ⟕_{IdUtente = IdU_D} Down) ⟕_{IdUtente = IdU_U} Up
)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: 'SQL: File posseduti da un solo utente (senza conteggi)',
        reuseNote: 'Versione SQL dell\'Ex 01 del Compito A!',
        prompt: 'Si scriva un\'interrogazione SQL che fornisca il nome, il tipo e le dimensioni di tutti i file posseduti da un solo utente (non si usino operazioni di conteggio).',
        patterns: ['Solo 1 senza conteggi', 'JOIN + NOT EXISTS secondo utente diverso'],
        referenceSql: `SELECT F.NomeFile, F.Tipo, F.Dimensioni
FROM FILE AS F
JOIN POSSIEDE AS P1 ON F.IdFile = P1.IdFile
WHERE NOT EXISTS (
    SELECT 1
    FROM POSSIEDE AS P2
    WHERE P2.IdFile = P1.IdFile
      AND P2.IdUtente <> P1.IdUtente
);`,
        rubric: [
          { label: 'JOIN con POSSIEDE P1 (garantisce >= 1 possessore, esclude i file orfani!)', points: 3 },
          { label: 'NOT EXISTS di un secondo possessore diverso (P2.IdUtente <> P1.IdUtente), ZERO COUNT/GROUP BY!', points: 5 },
        ],
        solution: `\`\`\`sql
SELECT F.NomeFile, F.Tipo, F.Dimensioni
FROM FILE AS F
JOIN POSSIEDE AS P1 ON F.IdFile = P1.IdFile
WHERE NOT EXISTS (
    SELECT 1
    FROM POSSIEDE AS P2
    WHERE P2.IdFile = P1.IdFile
      AND P2.IdUtente <> P1.IdUtente
);
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 8,
        title: 'Vincoli (permutati da Compito A): completo↔DataC, FK proprietario, unicità possesso, PK file',
        prompt:
          'Per ognuno dei seguenti vincoli se ne descriva il tipo, e lo si implementi in SQL:\n1. In un trasferimento completo sia DataC che Completo devono essere diversi da null.\n2. Un trasferimento non può far riferimento ad un proprietario inesistente.\n3. Un utente non può possedere più volte lo stesso file.\n4. Non possono esistere nella base di dati due file con lo stesso ID.',
        patterns: ['Ennupla IS NOT NULL', 'FK (Interrelazionale)', 'PK composta', 'PK (Intrarelazionale)'],
        rubric: [
          { label: '1. ENNUPLA + CHECK ((Completo IS NULL AND DataC IS NULL) OR (Completo IS NOT NULL AND DataC IS NOT NULL))', points: 2 },
          { label: '2. INTERRELAZIONALE + FK TRASFERIMENTO.IdPropr → UTENTE.IdUtente', points: 2 },
          { label: '3. INTRARELAZIONALE + PRIMARY KEY (IdUtente, IdFile) su POSSIEDE', points: 2 },
          { label: '4. INTRARELAZIONALE + PRIMARY KEY (IdFile) su FILE', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
ALTER TABLE TRASFERIMENTO ADD CONSTRAINT chk_trasf_completo
CHECK ((Completo IS NULL AND DataC IS NULL) OR (Completo IS NOT NULL AND DataC IS NOT NULL));
\`\`\`
2. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
ALTER TABLE TRASFERIMENTO ADD CONSTRAINT fk_trasf_propr FOREIGN KEY (IdPropr) REFERENCES UTENTE(IdUtente);
\`\`\`
3. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
ALTER TABLE POSSIEDE ADD CONSTRAINT pk_possiede PRIMARY KEY (IdUtente, IdFile);
\`\`\`
4. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
ALTER TABLE FILE ADD CONSTRAINT pk_file PRIMARY KEY (IdFile);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: 'Ristrutturazione UML: Elemento / Album / Picture / Categoria / Keywords',
        reuseNote: 'IDENTICO a Compito A e a 22-06-2026 Ex 04!',
        prompt: 'Si consideri la bozza di Class Diagram in figura. Effettuare la ristrutturazione motivandola e definire lo schema logico.',
        patterns: ['Pattern Composite (Elemento–Album)', 'Gerarchia totale/disgiunta (Strat. 3 o 1)', 'Ricorsiva Categoria'],
        umlSpec: {
          summary:
            'Elemento(+nome, +descrizione) ← Album() e Picture(+pathname); Elemento 0..* (+contiene) — 0..1 (+In) Album; Picture 0..* (+InP) — 0..* (+HaK) Keywords(+parola); Categoria(+nome) 1..* (+Ha) — 1..* (+continene [sic]) Keywords; Categoria ricorsiva 0..1 (+Supcateg) — 0..* (+Sottcat.); Album 0..* (+DiAlbum) — 1 (+Hacat) Categoria.',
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
              id: 'h_elemento_c',
              parent: 'Elemento',
              children: ['Album', 'Picture'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) evita di sdoppiare l\'associazione Composite Elemento–Album. Anche Strategia 1 è valida essendo totale/disgiunta.',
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
          { label: 'Eliminazione gerarchia Elemento (Strat. 3 o 1) + motivazione + vincoli residui', points: 4 },
          { label: 'Gestione ciclo (non ridondante) + ricorsiva Categoria + 2 ponti M:N', points: 2 },
          { label: 'Schema logico coerente con PK e FK esplicite', points: 2 },
        ],
        solution: `Identico a \`10-11-2023 Compito A\` e \`22-06-2026\` Ex 04.`,
      },
    ],
  },
];
