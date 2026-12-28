# Tracce d'Esame Risolte e Commentate — Anno Accademico 2022–2023 (8 Prove)

> **Corso:** Basi di Dati I / Basi di Dati e Sistemi Informativi I — DIETI, Università degli Studi di Napoli "Federico II"  
> **Docenti:** Prof. Mara Sangiovanni, Prof. Silvio Barra  
> **Convenzioni stilistiche rigorose adottate in tutto il volume:**
> - **Algebra Relazionale:** solo operatori del corso (`σ`, `π`, `ρ_{Nuovo ← Vecchio}` / `ρ_{Tab(A1, A2)}`, `∪`, `∩`, `\`, `×`, `⋈_θ`, `⋈`, `⟕_θ`, `⟖_θ`, `⟗_θ`, `(<criterio>) ℱ_{<funz>}(r)`, assegnamento `←`). Nessun uso di `-`, `:=`, `γ`, `÷`, né aggregazioni innestate.
> - **SQL:** solo costrutti del programma (niente `WITH`/CTE, niente subquery nella `SELECT` o nella `GROUP BY`, niente window functions `OVER`, niente `CASE WHEN`, niente `LIMIT`/`ROWNUM`/`FETCH FIRST`, niente `COALESCE`, niente `TO_CHAR`, differenza sempre `EXCEPT`).
> - **Vincoli:** classificazione ufficiale esplicita (`Vincolo di DOMINIO` / `Vincolo di ENNUPLA` / `Vincolo INTRARELAZIONALE` / `Vincolo INTERRELAZIONALE`) + motivazione + implementazione SQL (`ALTER TABLE ... ADD CONSTRAINT ...`, `CREATE ASSERTION`, `CREATE TRIGGER` solo per reazioni attive).
> - **Ristrutturazione UML e Schema Logico:** passi ufficiali delle Lezioni 8–10, diagramma Mermaid (`classDiagram`) dello schema concettuale ristrutturato (senza frecce di ereditarietà) e schema logico relazionale 100% coerente con PK sottolineate (`<u>...</u>`), FK esplicite (`Attr → Tab.Attr`) e tutti i vincoli residui.
> - **Trigger, PL/SQL e SQL Dinamico:** dialetto **Oracle PL/SQL** coerente con le Lezioni 19–24 (`:NEW`/`:OLD` nel corpo e `NEW`/`OLD` in `WHEN`, con nota che la docente accetta a lezione anche `NEW`/`OLD` senza `:` nel corpo; `RAISE_APPLICATION_ERROR`; `SYSDATE`; `SYS_REFCURSOR`; parsing manuale `INSTR`/`SUBSTR`/`LENGTH`/`TRIM`/`RTRIM`).
> - **Fedeltà agli schemi originali:** nomi di tabelle e attributi (inclusi refusi stampati quali `Affliazione`, `codP`/`CodP`, `Citta`, `cardinalita`, `+continene`, `comment`) conservati esattamente come nelle tracce.

### Indice delle 8 Prove Risolte

1. [22-12-2022 — PROVA A (`22-12-2022/A/1.pdf`)](#1-22-12-2022--prova-a)
2. [22-12-2022 — PROVA B (`22-12-2022/B/1.jpg` + Analisi critica `Correzione-1..3.jpg`)](#2-22-12-2022--prova-b)
3. [19-01-2023 (`19-01-2023/1.pdf`)](#3-19-01-2023)
4. [27-04-2023 (`27-04-2023/1.pdf`)](#4-27-04-2023)
5. [14-06-2023 (`14-06-2023/1.pdf`)](#5-14-06-2023)
6. [13-09-2023 (`13-09-2023/1.jpg`, `2.jpg`)](#6-13-09-2023)
7. [10-11-2023 — Compito A (`10-11-2023/A/1.jpg`, `2.jpg`)](#7-10-11-2023--compito-a)
8. [10-11-2023 — Compito C (`10-11-2023/C/1.jpg`, `2.jpg`)](#8-10-11-2023--compito-c)

> Vedi anche l'[Indice Cronologico Completo delle 15 Prove e Mappa dei Riutilizzi](./INDICE_TRACCE_E_RIPETIZIONI.md).

---

## 1. 22-12-2022 — PROVA A

- **File sorgente:** `22-12-2022/A/1.pdf` — Seconda Parte (3 esercizi, 33 punti: 10 + 8 + 15).
- **Schema relazionale:**
  - `PEZZI(codP, Giocatore, Pezzo)` *(notare `codP` con `c` minuscola)*
  - `TAB(CodP, OrdMossa, Pezzo, X, Y)`
  - `MOSSA(`<u>`CodP, OrdMossa`</u>`, Giocatore, daX, daY, aX, aY, Pezzo)`
  - `ELIMINATO(CodP, OrdMossa, Pezzo)`
- **Dominio in sintesi:** `TAB` memorizza lo stato completo del tabellone (tutte le caselle `X, Y`, con `Pezzo = NULL` se vuota) per ogni partita `CodP` e ogni mossa `OrdMossa`. `MOSSA` registra lo spostamento di `Pezzo` da `(daX, daY)` a `(aX, aY)`. `ELIMINATO` registra i pezzi catturati in ciascuna mossa.

---

### Esercizio 01 *(10 punti)* — Trigger su inserimento mossa

> **Traccia:** Si scriva un trigger attivato all'inserimento di una mossa in una partita (`MOSSA`) che:
> 1. elimina l'eventuale pezzo presente (alla mossa precedente) nella casella di destinazione `(aX, aY)`;
> 2. inserisce in `TAB` le righe per tutte le caselle del tabellone (le stesse presenti alla mossa precedente) aggiornando la situazione corrente (casella sorgente vuota, casella destinazione occupata dal pezzo mosso, tutte le altre invariate).

#### Ragionamento
- Scegliamo **`AFTER INSERT ON MOSSA FOR EACH ROW`**: in questo modo la nuova riga di `MOSSA` è già presente (soddisfacendo eventuali vincoli di integrità referenziale da `ELIMINATO` e `TAB` verso `MOSSA`).
- Determiniamo la mossa immediatamente precedente con `SELECT MAX(OrdMossa) INTO v_mossa_prec FROM TAB WHERE CodP = :NEW.CodP AND OrdMossa < :NEW.OrdMossa;` (funzione aggregata: non solleva mai `NO_DATA_FOUND` e funziona sia con numerazione contigua `OrdMossa - 1` sia con eventuali salti).
- Per il punto 1 usiamo il pattern `SELECT COUNT(*)` prima della `SELECT INTO` (Lezione 22, sl. 17) per evitare `NO_DATA_FOUND` se la casella di destinazione è vuota, verificando anche che non si tratti di uno spostamento nullo (`daX = aX AND daY = aY`).
- Per il punto 2 scorriamo tutte le caselle del tabellone alla mossa precedente con un cursor `FOR` loop (`Lezione 22`, sl. 8) e inseriamo la nuova fotografia del tabellone per `:NEW.OrdMossa`.

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE TRIGGER trg_aggiorna_tabellone
AFTER INSERT ON MOSSA
FOR EACH ROW
DECLARE
    v_mossa_prec  TAB.OrdMossa%TYPE;
    v_cnt         INTEGER := 0;
    v_pezzo_dest  TAB.Pezzo%TYPE;
BEGIN
    -- Individua l'ordine della mossa immediatamente precedente presente in TAB
    SELECT MAX(OrdMossa)
    INTO v_mossa_prec
    FROM TAB
    WHERE CodP = :NEW.CodP
      AND OrdMossa < :NEW.OrdMossa;

    -- Se esiste uno stato precedente del tabellone per la partita
    IF v_mossa_prec IS NOT NULL THEN

        -- 1) Verifica se nella casella di destinazione (aX, aY) era presente un pezzo
        IF NOT (:NEW.daX = :NEW.aX AND :NEW.daY = :NEW.aY) THEN
            SELECT COUNT(*)
            INTO v_cnt
            FROM TAB
            WHERE CodP = :NEW.CodP
              AND OrdMossa = v_mossa_prec
              AND X = :NEW.aX
              AND Y = :NEW.aY
              AND Pezzo IS NOT NULL;

            IF v_cnt > 0 THEN
                SELECT Pezzo
                INTO v_pezzo_dest
                FROM TAB
                WHERE CodP = :NEW.CodP
                  AND OrdMossa = v_mossa_prec
                  AND X = :NEW.aX
                  AND Y = :NEW.aY;

                INSERT INTO ELIMINATO (CodP, OrdMossa, Pezzo)
                VALUES (:NEW.CodP, :NEW.OrdMossa, v_pezzo_dest);
            END IF;
        END IF;

        -- 2) Replica tutte le caselle del tabellone aggiornando sorgente e destinazione
        FOR r IN (
            SELECT X, Y, Pezzo
            FROM TAB
            WHERE CodP = :NEW.CodP
              AND OrdMossa = v_mossa_prec
        ) LOOP
            IF r.X = :NEW.aX AND r.Y = :NEW.aY THEN
                -- Casella di destinazione: riceve il pezzo spostato
                INSERT INTO TAB (CodP, OrdMossa, Pezzo, X, Y)
                VALUES (:NEW.CodP, :NEW.OrdMossa, :NEW.Pezzo, r.X, r.Y);
            ELSIF r.X = :NEW.daX AND r.Y = :NEW.daY THEN
                -- Casella sorgente: resta vuota (NULL)
                INSERT INTO TAB (CodP, OrdMossa, Pezzo, X, Y)
                VALUES (:NEW.CodP, :NEW.OrdMossa, NULL, r.X, r.Y);
            ELSE
                -- Tutte le altre caselle: mantengono lo stato precedente
                INSERT INTO TAB (CodP, OrdMossa, Pezzo, X, Y)
                VALUES (:NEW.CodP, :NEW.OrdMossa, r.Pezzo, r.X, r.Y);
            END IF;
        END LOOP;

    END IF;
END;
```
> *Nota sintattica:* in Oracle PL/SQL dentro il corpo del trigger si usa `:NEW`/`:OLD`; nelle slide di Lezione 19 la docente scrive spesso `NEW`/`OLD` senza i due punti e accetta entrambe le convenzioni.

---

### Esercizio 02 *(8 punti)* — Funzione PL/SQL per il cammino di un pezzo

> **Traccia:** Si scriva una funzione SQL che riceve in ingresso un codice di partita ed un pezzo e restituisce una stringa contenente il cammino fatto dal pezzo nel tabellone nel corso della partita, come sequenza di coordinate nel formato `X1,Y1;X2,Y2;...`.

#### Ragionamento
- Interrogando `TAB` ordinata per `OrdMossa ASC` otteniamo la sequenza temporale completa delle caselle occupate dal pezzo (compresa la posizione iniziale anche qualora il pezzo non si sia mai mosso!).
- Poiché `TAB` contiene una riga per **ogni** mossa della partita (anche quando si muovono altri pezzi), se stampassimo tutte le righe di `TAB` ripeteremmo la stessa casella durante le mosse altrui. D'altra parte `SELECT DISTINCT` sarebbe errato perché distruggerebbe l'ordine cronologico ed eliminerebbe un eventuale ritorno legittimo su una casella già visitata.
- La soluzione pulita consiste nello scorrere `TAB` ordinata per `OrdMossa ASC` e accodare `(X, Y)` **solo quando è la prima posizione oppure differisce dalla posizione precedente**.
- *(Nota alternativa:* se si leggesse solo `MOSSA` filtrando per `CodP` e `Pezzo` ordinata per `OrdMossa`, si concatena `daX,daY` della prima mossa seguita da tutti gli `aX,aY`, ma si perderebbe la posizione iniziale di un pezzo che non ha mai mosso.)

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE FUNCTION cammino_pezzo (
    p_codP  IN TAB.CodP%TYPE,
    p_pezzo IN TAB.Pezzo%TYPE
) RETURN VARCHAR2
IS
    CURSOR c_posizioni IS
        SELECT X, Y
        FROM TAB
        WHERE CodP = p_codP
          AND Pezzo = p_pezzo
        ORDER BY OrdMossa ASC;

    v_out     VARCHAR2(32767) := '';
    v_primo   BOOLEAN := TRUE;
    v_prev_x  TAB.X%TYPE;
    v_prev_y  TAB.Y%TYPE;
BEGIN
    FOR r IN c_posizioni LOOP
        IF v_primo OR r.X <> v_prev_x OR r.Y <> v_prev_y THEN
            v_out := v_out || r.X || ',' || r.Y || ';';
            v_prev_x := r.X;
            v_prev_y := r.Y;
            v_primo := FALSE;
        END IF;
    END LOOP;

    RETURN RTRIM(v_out, ';');
END cammino_pezzo;
```

---

### Esercizio 03 *(15 punti)* — Funzione SQL Dinamico: pezzi eliminati in TUTTE le partite

> **Traccia:** Si scriva una funzione SQL che riceve in ingresso una lista di codici di partite separati dal carattere `'@'` e, utilizzando **SQL DINAMICO**, restituisce una lista di pezzi che sono stati eliminati in **tutte** le partite passate per parametro.

#### Ragionamento
- Dobbiamo estrarre i singoli codici di partita dalla stringa `p_partite` usando le sole funzioni stringa ammesse (`INSTR`, `SUBSTR`, `LENGTH`, `TRIM`, `RTRIM`), gestendo correttamente sia la lunghezza `v_pos - v_from` sia l'ultimo elemento (senza `'@'` finale).
- Per ottenere i pezzi eliminati in **tutte** le partite in input, l'SQL dinamico più pulito e matematicamente esatto concatena una catena di `INTERSECT`:
  ```sql
  SELECT DISTINCT Pezzo FROM ELIMINATO WHERE CodP = 'P1'
  INTERSECT
  SELECT DISTINCT Pezzo FROM ELIMINATO WHERE CodP = 'P2' ...
  ```
  Questo gestisce automaticamente anche eventuali duplicati nella lista di input (es. `'P1@P1'`) senza errori di conteggio.
- Usiamo il flag booleano `v_primo` per anteporre `' INTERSECT '` solo dal secondo codice valido in poi (evitando l'errore comune di chiamare `RTRIM(v_query, ' INTERSECT ')`, che in Oracle rimuove un *insieme di caratteri* e non una sottostringa!).
- Eseguiamo la query dinamica (senza `;` finale!) mediante `SYS_REFCURSOR` + `OPEN ... FOR` + `LOOP/FETCH/EXIT WHEN %NOTFOUND` + `CLOSE`.

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE FUNCTION pezzi_eliminati_in_tutte (
    p_partite IN VARCHAR2
) RETURN VARCHAR2
IS
    v_cur    SYS_REFCURSOR;
    v_query  VARCHAR2(32767) := '';
    v_from   INTEGER := 1;
    v_pos    INTEGER;
    v_codP   VARCHAR2(200);
    v_primo  BOOLEAN := TRUE;
    v_pezzo  ELIMINATO.Pezzo%TYPE;
    v_out    VARCHAR2(32767) := '';
BEGIN
    -- Controllo preliminare su input nullo o vuoto
    IF p_partite IS NULL OR LENGTH(TRIM(p_partite)) = 0 THEN
        RETURN '';
    END IF;

    -- Parsing manuale della lista di codici partita separati da '@'
    LOOP
        v_pos := INSTR(p_partite, '@', v_from);

        IF v_pos = 0 THEN
            v_codP := TRIM(SUBSTR(p_partite, v_from));
        ELSE
            v_codP := TRIM(SUBSTR(p_partite, v_from, v_pos - v_from));
        END IF;

        IF v_codP IS NOT NULL AND LENGTH(v_codP) > 0 THEN
            IF NOT v_primo THEN
                v_query := v_query || ' INTERSECT ';
            END IF;
            -- Nota: qualora CodP sia numerico, si possono omettere gli apici singoli
            v_query := v_query
                    || 'SELECT DISTINCT Pezzo FROM ELIMINATO WHERE CodP = '''
                    || v_codP || '''';
            v_primo := FALSE;
        END IF;

        EXIT WHEN v_pos = 0;
        v_from := v_pos + 1;
    END LOOP;

    -- Se la stringa conteneva solo separatori/spazi
    IF v_primo THEN
        RETURN '';
    END IF;

    -- Esecuzione della query dinamica tramite SYS_REFCURSOR
    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_pezzo;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_pezzo || ',';
    END LOOP;
    CLOSE v_cur;

    RETURN RTRIM(v_out, ',');
END pezzi_eliminati_in_tutte;
```

---

## 2. 22-12-2022 — PROVA B

- **File sorgente:** `22-12-2022/B/1.jpg` (+ appunti manoscritti `Correzione-1..3.jpg`) — Seconda Parte (3 esercizi, 30 punti: 12 + 10 + 8).
- **Schema relazionale:**
  - `CLASSE(`<u>`CodC`</u>`, Nome, Path)`
  - `METODO(`<u>`CodM`</u>`, Nome, Path, CodC)`
  - `TEST(`<u>`CodT`</u>`, Nome, Path)`
  - `TESTEXEC(`<u>`CodE`</u>`, CodT, Data, Esito)`
  - `COPERTURAM(CodE, CodM)`
  - `COPERTURAC(CodC, Data)`
- **Dominio in sintesi:** `COPERTURAM` registra l'invocazione di un metodo `CodM` durante un'esecuzione `CodE` di un test (`TESTEXEC`). `COPERTURAC` memorizza la copertura di una classe: una classe si considera coperta in una data quando **tutti** i suoi metodi sono già stati coperti almeno una volta fino a quella data.

---

### Esercizio 01 *(12 punti)* — Trigger di aggiornamento copertura classe

> **Traccia:** Si scriva un trigger attivato all'inserimento della copertura di un metodo in `COPERTURAM`. Il trigger controlla se esiste già una copertura della classe del metodo in `COPERTURAC`:
> 1. Se esiste, aggiorna in `COPERTURAC` la data di copertura della classe con la data di copertura del metodo.
> 2. Se non esiste, verifica se tutti i metodi della classe sono stati coperti (fino a quella data); in caso positivo inserisce la riga in `COPERTURAC`.

#### Ragionamento
- Usiamo **`AFTER INSERT ON COPERTURAM FOR EACH ROW`**: in questo modo la copertura appena inserita per `:NEW.CodM` è già presente in `COPERTURAM` durante il controllo di copertura totale della classe (ricordiamo che il tema *mutating table* non fa parte del programma del corso, cfr. Lezione 19).
- Ricaviamo `v_codC` da `METODO` tramite `:NEW.CodM` e `v_data` da `TESTEXEC` tramite `:NEW.CodE`.
- Controlliamo l'esistenza in `COPERTURAC` con `SELECT COUNT(*)` (evitando `NO_DATA_FOUND`).
- Nel ramo `ELSE`, contiamo i metodi della classe `v_codC` per i quali **non esiste** ancora alcuna copertura in `COPERTURAM` con data di esecuzione `<= v_data` (onorando la definizione del dominio *"fino a quella data"*). Se `v_non_coperti = 0`, inseriamo `(v_codC, v_data)` in `COPERTURAC`.

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE TRIGGER trg_aggiorna_copertura_classe
AFTER INSERT ON COPERTURAM
FOR EACH ROW
DECLARE
    v_codC         METODO.CodC%TYPE;
    v_data         TESTEXEC.Data%TYPE;
    v_esiste       INTEGER := 0;
    v_non_coperti  INTEGER := 0;
BEGIN
    -- Recupera la classe del metodo appena coperto
    SELECT CodC
    INTO v_codC
    FROM METODO
    WHERE CodM = :NEW.CodM;

    -- Recupera la data dell'esecuzione del test
    SELECT Data
    INTO v_data
    FROM TESTEXEC
    WHERE CodE = :NEW.CodE;

    -- Verifica se esiste già una copertura per la classe in COPERTURAC
    SELECT COUNT(*)
    INTO v_esiste
    FROM COPERTURAC
    WHERE CodC = v_codC;

    IF v_esiste > 0 THEN
        -- 1) Copertura già esistente: aggiorna la data
        UPDATE COPERTURAC
        SET Data = v_data
        WHERE CodC = v_codC;
    ELSE
        -- 2) Copertura non esistente: conta i metodi della classe non ancora coperti fino a v_data
        SELECT COUNT(*)
        INTO v_non_coperti
        FROM METODO M
        WHERE M.CodC = v_codC
          AND NOT EXISTS (
              SELECT 1
              FROM COPERTURAM CM
                   JOIN TESTEXEC TE ON CM.CodE = TE.CodE
              WHERE CM.CodM = M.CodM
                AND TE.Data <= v_data
          );

        IF v_non_coperti = 0 THEN
            INSERT INTO COPERTURAC (CodC, Data)
            VALUES (v_codC, v_data);
        END IF;
    END IF;
END;
```

---

### Esercizio 02 *(10 punti)* — Funzione PL/SQL: metodi coperti di una classe e test più recente

> **Traccia:** Si scriva una funzione SQL che riceva in ingresso il codice di una classe e restituisca una stringa contenente i codici dei metodi di quella classe (separati da virgole) che sono stati coperti dall'esecuzione di test. Se più test coprono lo stesso metodo va riportato nell'elenco solo il test che ha fornito la copertura più recentemente.

#### Ragionamento
- La seconda frase della traccia (*"va riportato nell'elenco solo il test che ha fornito la copertura più recentemente"*) chiarisce che per ogni metodo coperto della classe `p_codC` occorre riportare la coppia metodo–test più recente (es. `CodM:CodT`, separando le voci con `,`). Infatti, se si riportasse il solo `CodM` con `DISTINCT`, l'informazione sul test più recente andrebbe completamente persa.
- Per ciascun metodo `M.CodM` della classe `p_codC`, selezioniamo il codice del test `TE.CodT` associato all'esecuzione con `TE.Data` massima tra tutte le coperture di quel metodo tramite subquery correlata scalare (`= (SELECT MAX(TE2.Data) ...)`).

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE FUNCTION metodi_coperti_classe (
    p_codC IN CLASSE.CodC%TYPE
) RETURN VARCHAR2
IS
    CURSOR c_coperture IS
        SELECT DISTINCT M.CodM, TE.CodT
        FROM METODO M
             JOIN COPERTURAM CM ON M.CodM = CM.CodM
             JOIN TESTEXEC TE ON CM.CodE = TE.CodE
        WHERE M.CodC = p_codC
          AND TE.Data = (
              SELECT MAX(TE2.Data)
              FROM COPERTURAM CM2
                   JOIN TESTEXEC TE2 ON CM2.CodE = TE2.CodE
              WHERE CM2.CodM = M.CodM
          );

    v_out VARCHAR2(32767) := '';
BEGIN
    FOR r IN c_coperture LOOP
        v_out := v_out || r.CodM || ':' || r.CodT || ',';
    END LOOP;

    RETURN RTRIM(v_out, ',');
END metodi_coperti_classe;
```
> *Nota sulla formulazione:* nel caso in cui due test diversi abbiano coperto lo stesso metodo nella medesima data massima, `SELECT DISTINCT` li riporta entrambi; se invece si intendesse elencare solo i codici `CodM` senza `CodT`, basterebbe `v_out := v_out || r.CodM || ',';` (ma la scelta `CodM:CodT` rispetta pienamente entrambe le frasi della traccia).

---

### Esercizio 03 *(8 punti)* — Funzione SQL Dinamico: metodi coperti da una lista di test

> **Traccia:** Si scriva una funzione SQL che riceve in ingresso una lista di codici di test separati dal carattere `'@'` e, utilizzando **SQL DINAMICO**, restituisce una lista di codici di metodi (senza duplicati) coperti dai test passati in input.

#### Ragionamento
- A differenza della Prova A (che chiedeva *tutte* le partite), qui si richiedono i metodi coperti *dai test passati in input* (unione delle coperture), senza duplicati.
- Costruiamo dinamicamente la lista `IN ('T1', 'T2', ...)` mediante parsing manuale su `'@'` e applichiamo `SELECT DISTINCT CM.CodM` direttamente nella query SQL dinamica, garantendo l'assenza di duplicati in modo nativo e senza fragili `REPLACE` sulla stringa di output.

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE FUNCTION metodi_coperti_da_test (
    p_lista_test IN VARCHAR2
) RETURN VARCHAR2
IS
    v_cur    SYS_REFCURSOR;
    v_query  VARCHAR2(32767);
    v_in     VARCHAR2(32767) := '';
    v_from   INTEGER := 1;
    v_pos    INTEGER;
    v_codT   VARCHAR2(200);
    v_primo  BOOLEAN := TRUE;
    v_codM   METODO.CodM%TYPE;
    v_out    VARCHAR2(32767) := '';
BEGIN
    IF p_lista_test IS NULL OR LENGTH(TRIM(p_lista_test)) = 0 THEN
        RETURN '';
    END IF;

    -- Parsing manuale della lista di codici test separati da '@'
    LOOP
        v_pos := INSTR(p_lista_test, '@', v_from);

        IF v_pos = 0 THEN
            v_codT := TRIM(SUBSTR(p_lista_test, v_from));
        ELSE
            v_codT := TRIM(SUBSTR(p_lista_test, v_from, v_pos - v_from));
        END IF;

        IF v_codT IS NOT NULL AND LENGTH(v_codT) > 0 THEN
            IF NOT v_primo THEN
                v_in := v_in || ', ';
            END IF;
            v_in := v_in || '''' || v_codT || '''';
            v_primo := FALSE;
        END IF;

        EXIT WHEN v_pos = 0;
        v_from := v_pos + 1;
    END LOOP;

    IF v_primo THEN
        RETURN '';
    END IF;

    -- Costruzione query dinamica con DISTINCT per evitare duplicati
    v_query := 'SELECT DISTINCT CM.CodM '
            || 'FROM COPERTURAM CM '
            || 'JOIN TESTEXEC TE ON CM.CodE = TE.CodE '
            || 'WHERE TE.CodT IN (' || v_in || ')';

    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_codM;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_codM || ',';
    END LOOP;
    CLOSE v_cur;

    RETURN RTRIM(v_out, ',');
END metodi_coperti_da_test;
```

---

### Nota Critica sugli Errori nelle Foto Manoscritte (`22-12-2022/B/Correzione-1..3.jpg`)

Le tre immagini presenti nella cartella `22-12-2022/B/` (ordine logico: `Correzione-2.jpg` → `Correzione-1.jpg` → `Correzione-3.jpg`) sono appunti manoscritti di uno studente in **PostgreSQL PL/pgSQL** (non una soluzione ufficiale priva di errori) e contengono **diversi bug critici da NON imitare all'esame**:

1. **Incoerenza di dialetto:** mescolano costrutti PostgreSQL (`RETURNS TRIGGER AS $$ ... $$`, `refcursor`, `OPEN ... FOR EXECUTE ... USING $1, $2`, `EXIT WHEN NOT FOUND`) con funzioni stringa di stile Oracle (`INSTR`, `SUBSTR`). All'esame della Prof. Sangiovanni occorre usare **Oracle PL/SQL** coerente con le Lezioni 19–24.
2. **Errori in Esercizio 01 (`Correzione-2.jpg` + testa di `Correzione-1.jpg`):**
   - Nella `CREATE TRIGGER` usa impropriamente `Begin execute copertura_funz(); End;` (in PostgreSQL serve `EXECUTE FUNCTION`/`EXECUTE PROCEDURE` senza `Begin...End`; in Oracle il corpo è direttamente dentro il trigger).
   - Nella sezione `Declare`, assegna le tre query SQL come **stringhe fra apici singoli** (`:= 'select codC from ...'`) anziché eseguirle con `SELECT ... INTO` nel corpo `BEGIN`; inoltre una `SELECT ... INTO` diretta su `COPERTURAC` solleverebbe `NO_DATA_FOUND` quando la copertura della classe non esiste ancora!
   - Nel ramo `else`, la `LEFT OUTER JOIN` tra `metodo` e `coperturaM` **omette `AND cm.codM IS NULL`**, contando quindi *tutti* i metodi della classe anziché i soli metodi non coperti (così `l_control = 0` non risulta mai vero per classi non vuote). Inoltre, usando `BEFORE INSERT`, la riga appena inserita in `COPERTURAM` non è ancora visibile in tabella e manca il controllo temporale `TE.Data <= v_data`.
   - Chiude con `return trigger;` anziché `return NEW;` (errore sintattico in PL/pgSQL).
3. **Errori in Esercizio 02 (`Correzione-1.jpg`):**
   - Racchiude la query del cursore tra apici singoli (`cursor for 'select ...'`).
   - Usa `=` invece di `:=`, passa 3 argomenti a `concat` (in Oracle `CONCAT` ne accetta solo 2), dimentica `close cursor_metodi;` e lascia una virgola finale in coda.
   - **Errore semantico grave:** ignora completamente il vincolo *"solo il test che ha fornito la copertura più recentemente"*.
4. **Errori in Esercizio 03 (`Correzione-3.jpg`):**
   - Fa riferimento alla variabile non dichiarata `l_tests_App` al posto del parametro `l_tests_in`, inizializza `l_out` a `NULL` (propagando `NULL` nelle operazioni di stringa), ha una parentesi non bilanciata nella `replace` e sovrascrive l'intero `l_pos` con il risultato stringa di `replace`.
   - Non gestisce l'ultimo elemento della lista (quando `instr` restituisce `0`, `substr(..., 1, -1)` fallisce).
   - Introduce arbitrariamente il filtro `data = max(data)` (non richiesto in Ex 3) e lascia la funzione tronca senza `CLOSE` né `RETURN`.

---

## 3. 19-01-2023

- **File sorgente:** `19-01-2023/1.pdf` — Appello sdoppiato: Prima Parte (Ex 1–4, 31 pt) + Seconda Parte (Ex 5–7, 31 pt).
- **Schema relazionale:**
  - `LIBRO(`<u>`ISBN`</u>`, Titolo, Editore, Anno, Descrizione)`
  - `ESEMPLARE(ISBN, `<u>`CodiceBarre`</u>`, Collocazione, Prestito, Consultazione)`
  - `UTENTE(`<u>`CF`</u>`, CodProfilo, Nome, Cognome, DataN)`
  - `PROFILO(`<u>`CodProfilo`</u>`, MaxDurata, MaxPrestito)`
  - `PRESTITO(`<u>`CodPrestito`</u>`, CodiceBarre, Utente, DataE, DataS, DataR, DataSol)` *(attributo stampato `Sollecito` corretto a matita in `DataSol`, coerente con il testo)*
  - `PRENOTAZIONE(`<u>`CodPrenotazione`</u>`, ISBN, Utente, Data)`

---

### Esercizio 01 *(8 punti)* — Algebra Relazionale

> **Traccia:** Restituisca il **nome** degli utenti che **non hanno mai restituito i prestiti in ritardo**.

#### Ragionamento
- Pattern: **logica negata ("non hanno MAI")** con differenza `\`.
- **Trappola da evitare:** non eseguire MAI la differenza sull'attributo `Nome` (due utenti omonimi si escluderebbero a vicenda!). La differenza va sempre eseguita sulla chiave primaria `CF`, recuperando `Nome` solo nell'ultimo passaggio con un join su `UTENTE`.
- Un prestito è stato restituito in ritardo quando `DataR IS NOT NULL AND DataR > DataS` (se `DataR` è `NULL`, il libro non è ancora stato restituito).
- Per garantire compatibilità nominale prima della differenza e del natural join, rinominiamo `Utente` in `CF` con `ρ`.

#### Espressione in Algebra Relazionale
1. Seleziono tutti i prestiti restituiti dopo la data di scadenza:
   $$\text{PrestitiInRitardo} \leftarrow \sigma_{\text{DataR IS NOT NULL AND DataR} > \text{DataS}}(\text{PRESTITO})$$
2. Estraggo i codici fiscali degli utenti che hanno restituito in ritardo almeno una volta, rinominando `Utente` in `CF`:
   $$\text{UtentiRitardatari} \leftarrow \rho_{\text{CF} \leftarrow \text{Utente}}\bigl(\pi_{\text{Utente}}(\text{PrestitiInRitardo})\bigr)$$
3. Sottraggo i ritardatari dall'insieme di tutti gli utenti (entrambi su schema compatibile `(CF)`):
   $$\text{UtentiPuntuali} \leftarrow \pi_{\text{CF}}(\text{UTENTE}) \setminus \text{UtentiRitardatari}$$
   *(Nota: così sono inclusi anche gli utenti che non hanno mai fatto prestiti, non avendo mai restituito in ritardo; se si volessero considerare solo utenti con almeno un prestito effettuato, si sostituirebbe $\pi_{\text{CF}}(\text{UTENTE})$ con $\rho_{\text{CF} \leftarrow \text{Utente}}(\pi_{\text{Utente}}(\text{PRESTITO}))$.)*
4. Eseguo il natural join con `UTENTE` (unico attributo comune: `CF`) e proietto il nome:
   $$\text{Ris} \leftarrow \pi_{\text{Nome}}(\text{UtentiPuntuali} \bowtie \text{UTENTE})$$

---

### Esercizio 02 *(8 punti)* — Interrogazione SQL

> **Traccia:** Fornisce il `Titolo` del libro che ha avuto nell'anno **2022** il **maggior numero di prestiti** (numero di prestiti di tutti i suoi esemplari).

#### Ragionamento
- Usiamo una vista d'appoggio `CREATE VIEW` (stile ufficiale Lezione 16) che calcola per ogni libro (`L.ISBN, L.Titolo`) il numero totale di prestiti effettuati nel 2022 (`P.DataE BETWEEN '2022-01-01' AND '2022-12-31'`, evitando `TO_CHAR`).
- Mettiamo sia `L.ISBN` sia `L.Titolo` nella `GROUP BY` per rispettare la regola di coerenza `SELECT`–`GROUP BY` e non accorpare libri diversi con lo stesso titolo.
- Selezioniamo il/i libri con valore massimo tramite subquery scalare `= (SELECT MAX(...))` (gestendo correttamente eventuali pari merito senza usare `LIMIT`/`ROWNUM`).

#### Soluzione SQL
```sql
CREATE VIEW PrestitiLibro2022 (ISBN, Titolo, NumPrestiti) AS
SELECT L.ISBN, L.Titolo, COUNT(*) AS NumPrestiti
FROM LIBRO AS L
     JOIN ESEMPLARE AS E ON L.ISBN = E.ISBN
     JOIN PRESTITO AS P ON E.CodiceBarre = P.CodiceBarre
WHERE P.DataE BETWEEN '2022-01-01' AND '2022-12-31'
GROUP BY L.ISBN, L.Titolo;

SELECT Titolo
FROM PrestitiLibro2022
WHERE NumPrestiti = (
    SELECT MAX(NumPrestiti)
    FROM PrestitiLibro2022
);
```

---

### Esercizio 03 *(7 punti)* — Vincoli

1. ***"Un utente non può avere più prestiti in corso (esemplari non ancora restituiti) di quanto previsto dal suo profilo."***
   - **Tipologia:** **Vincolo INTERRELAZIONALE** (coinvolge le tabelle `UTENTE`, `PROFILO` e `PRESTITO`).
   - **Motivazione:** richiede di aggregare più righe di `PRESTITO` (`DataR IS NULL`) e confrontare il conteggio con `MaxPrestito` in `PROFILO`; non è esprimibile con `CHECK` né con `FOREIGN KEY`, quindi si implementa con `CREATE ASSERTION` in logica negata.
   ```sql
   CREATE ASSERTION max_prestiti_in_corso
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM UTENTE AS U
                JOIN PROFILO AS PR ON U.CodProfilo = PR.CodProfilo
                JOIN PRESTITO AS P ON U.CF = P.Utente
           WHERE P.DataR IS NULL
           GROUP BY U.CF, PR.MaxPrestito
           HAVING COUNT(*) > PR.MaxPrestito
       )
   );
   ```

2. ***"Se è presente un sollecito la restituzione è stata fatta dopo la data di scadenza."***
   - **Tipologia:** **Vincolo di ENNUPLA** (confronta più attributi — `DataSol`, `DataR`, `DataS` — della stessa riga di `PRESTITO`).
   - **Motivazione:** l'implicazione logica $P \Rightarrow Q$ si traduce in SQL come `(NOT P) OR Q` con `IS NULL`/`IS NOT NULL` tramite `CHECK` di tabella. Poiché nel dominio un sollecito può essere registrato prima che il libro sia restituito (`DataR IS NULL`), consentiamo `DataR IS NULL` e imponiamo che, una volta valorizzata `DataR`, debba essere strettamente successiva a `DataS` *(qualora si intenda letteralmente che la restituzione sia già avvenuta al momento del sollecito, si rimuove `OR DataR IS NULL` scrivendo `DataSol IS NULL OR (DataR IS NOT NULL AND DataR > DataS)`)*.
   ```sql
   ALTER TABLE PRESTITO
   ADD CONSTRAINT chk_sollecito_ritardo
   CHECK (DataSol IS NULL OR DataR IS NULL OR DataR > DataS);
   ```

3. ***"Un utente non può avere più di un profilo associato."***
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (garantisce unicità di ciascun utente nella tabella `UTENTE`, in cui `CodProfilo` è un attributo singolo atomico).
   - **Motivazione:** poiché `UTENTE` possiede una sola colonna atomica `CodProfilo`, dichiarare `CF` come `PRIMARY KEY` impedisce l'esistenza di più righe per lo stesso utente e dunque garantisce che ogni utente abbia al più un profilo associato (affiancato dalla `FOREIGN KEY` su `CodProfilo` verso `PROFILO` per l'integrità referenziale).
   ```sql
   ALTER TABLE UTENTE
   ADD CONSTRAINT pk_utente PRIMARY KEY (CF);

   -- Complemento di integrità referenziale (vincolo interrelazionale):
   ALTER TABLE UTENTE
   ADD CONSTRAINT fk_utente_profilo
   FOREIGN KEY (CodProfilo) REFERENCES PROFILO (CodProfilo);
   ```

---

### Esercizio 04 *(8 punti)* — Ristrutturazione Class Diagram UML e Schema Logico

#### Analisi del Diagramma Originale
- **Classi:** `Libro(+ISBN, +Titolo)`, `Esemplare` (senza attributi), `EsemplareDigitale(+NumeroMaxCopie)`, `EsemplareCartaceo(+CodiceBarre, +Collocazione)`, `Utente(+CF)`.
- **Gerarchia:** `Esemplare` ← `{EsemplareDigitale, EsemplareCartaceo}`.
- **Associazioni:** `Libro (1, +di)` — `Esemplare (1..*, +possiede)`; `Utente (0..*, +richiesto da)` — `Esemplare (0..*, +richiede)` con **Association Class** `Prestito(+CodicePrestito, +DataPrestito, +DataScadenza)`; `Utente (0..*, +letto da)` — `EsemplareDigitale (0..*, +accede)` con **Association Class** `LogEsemplareDigitale(+TimestampAccesso)`.

#### Processo di Ristrutturazione Motivato (Passi Ufficiali)
1. **Attributi composti e multivalore:** assenti.
2. **Analisi delle ridondanze:** nessuna ridondanza (`Prestito` e `LogEsemplareDigitale` modellano eventi concettualmente distinti).
3. **Eliminazione della gerarchia `Esemplare` ← `{EsemplareDigitale, EsemplareCartaceo}`:**
   - Dal dominio, ogni esemplare è o cartaceo oppure digitale e non può essere entrambi → gerarchia **`{totale, disgiunta}`**.
   - **Scelta motivata — Strategia 2 (Accorpamento verso l'alto su `Esemplare`):** sebbene la Strategia 1 (verso il basso) sia teoricamente applicabile, essa sdoppierebbe sia l'associazione `Libro — Esemplare` sia l'Association Class `Prestito` in due classi distinte (`PrestitoCartaceo` e `PrestitoDigitale`), duplicando schema e query. La Strategia 3 (`1 — 0..1`) moltiplicherebbe le tabelle e richiederebbe due `ASSERTION` interrelazionali di totalità e disgiunzione. Con la **Strategia 2** manteniamo un'unica classe `Esemplare` con soli 3 attributi opzionali (`CodiceBarre`, `Collocazione`, `NumeroMaxCopie`), introduciamo l'attributo discriminante `TipoEsemplare` (`<<enumeration>> {Cartaceo, Digitale}`) e spostiamo `LogEsemplareDigitale` su `Esemplare` accompagnata dal relativo vincolo residuo.
   - **Vincoli residui obbligatori della ristrutturazione:**
     - *Totalità e disgiunzione (Dominio):* `TipoEsemplare NOT NULL` con valori in `{'Cartaceo', 'Digitale'}`.
     - *Coerenza attributi (Ennupla):* se `TipoEsemplare = 'Cartaceo'`, allora `CodiceBarre IS NOT NULL`, `Collocazione IS NOT NULL`, `NumeroMaxCopie IS NULL`; se `TipoEsemplare = 'Digitale'`, allora `NumeroMaxCopie IS NOT NULL`, `CodiceBarre IS NULL`, `Collocazione IS NULL`.
     - *Coerenza associazione (Interrelazionale):* ogni occorrenza di `LogEsemplareDigitale` può riferirsi esclusivamente a un `Esemplare` con `TipoEsemplare = 'Digitale'`.
4. **Scelta degli identificatori primari:**
   - `Libro`: `ISBN` (naturale).
   - `Utente`: `CF` (naturale).
   - `Esemplare`: non avendo attributi identificativi comuni (`CodiceBarre` è nullo per i digitali), introduciamo in ristrutturazione la **chiave surrogata `IdEsemplare`** (mantenendo `CodiceBarre` univoco tra i valori non nulli).
   - `Prestito`: reifichiamo l'Association Class in una classe autonoma con identificatore naturale `CodicePrestito` (consentendo allo stesso utente di prendere in prestito più volte lo stesso esemplare in date diverse).
   - `LogEsemplareDigitale`: reifichiamo l'Association Class in una classe autonoma identificata esternamente dalla tripla `(CF, IdEsemplare, TimestampAccesso)` (consentendo accessi multipli in istanti distinti).

#### Schema Concettuale Ristrutturato (Mermaid)
```mermaid
classDiagram
    class TipoEsemplare {
        <<enumeration>>
        Cartaceo
        Digitale
    }

    class Libro {
        +ISBN
        +Titolo
    }

    class Esemplare {
        +IdEsemplare
        +TipoEsemplare
        +CodiceBarre (0,1)
        +Collocazione (0,1)
        +NumeroMaxCopie (0,1)
    }

    class Utente {
        +CF
    }

    class Prestito {
        +CodicePrestito
        +DataPrestito
        +DataScadenza
    }

    class LogEsemplareDigitale {
        +TimestampAccesso
    }

    Libro "1" -- "1..*" Esemplare : possiede / di
    Utente "1" -- "0..*" Prestito : richiede / richiesto da
    Esemplare "1" -- "0..*" Prestito : oggetto di
    Utente "1" -- "0..*" LogEsemplareDigitale : accede / letto da
    Esemplare "1" -- "0..*" LogEsemplareDigitale : registrato in
```

#### Schema Logico Relazionale
- `Libro(`<u>`ISBN`</u>`, Titolo)`
- `Esemplare(`<u>`IdEsemplare`</u>`, TipoEsemplare, CodiceBarre, Collocazione, NumeroMaxCopie, ISBN)`
  - **FK:** `ISBN → Libro.ISBN` (`NOT NULL`)
  - **Vincoli residui:**
    - `TipoEsemplare NOT NULL CHECK (TipoEsemplare IN ('Cartaceo', 'Digitale'))`
    - `UNIQUE (CodiceBarre)` *(tra i valori non nulli)*
    - `CHECK ((TipoEsemplare = 'Cartaceo' AND CodiceBarre IS NOT NULL AND Collocazione IS NOT NULL AND NumeroMaxCopie IS NULL) OR (TipoEsemplare = 'Digitale' AND NumeroMaxCopie IS NOT NULL AND CodiceBarre IS NULL AND Collocazione IS NULL))`
    - *Partecipazione `1..*` (Assertion):* ogni `Libro` deve avere almeno un `Esemplare` associato.
- `Utente(`<u>`CF`</u>`)`
- `Prestito(`<u>`CodicePrestito`</u>`, DataPrestito, DataScadenza, CF, IdEsemplare)`
  - **FK:** `CF → Utente.CF` (`NOT NULL`); `IdEsemplare → Esemplare.IdEsemplare` (`NOT NULL`)
- `LogEsemplareDigitale(`<u>`CF, IdEsemplare, TimestampAccesso`</u>`)`
  - **FK:** `CF → Utente.CF`; `IdEsemplare → Esemplare.IdEsemplare`
  - **Vincolo residuo (Assertion):** l'`IdEsemplare` referenziato deve avere `TipoEsemplare = 'Digitale'` in `Esemplare`.

---

### Esercizio 05 *(7 punti)* — Due Trigger su Prestiti e Prenotazioni

> **Traccia:**
> - **i)** Primo trigger attivato quando viene inserita la data di sollecito (`DataSol`) per un prestito: cancella automaticamente tutte le prenotazioni di quell'utente.
> - **ii)** Secondo trigger attivato ad ogni richiesta di prestito (`INSERT ON PRESTITO`): controlla se l'utente ha una prenotazione per quel libro (`ISBN`) e in tal caso rimuove la prenotazione corrispondente.

#### Soluzione Oracle PL/SQL

```sql
-- Trigger i): cancellazione di tutte le prenotazioni dell'utente all'inserimento di DataSol
CREATE OR REPLACE TRIGGER trg_cancella_prenotazioni_sollecito
AFTER UPDATE OF DataSol ON PRESTITO
FOR EACH ROW
WHEN (OLD.DataSol IS NULL AND NEW.DataSol IS NOT NULL)
BEGIN
    DELETE FROM PRENOTAZIONE
    WHERE Utente = :NEW.Utente;
END;
```
> *Nota:* qualora nel sistema sia ammesso anche l'inserimento diretto di una riga in `PRESTITO` già provvista di `DataSol`, si può sostituire l'intestazione con `AFTER INSERT OR UPDATE OF DataSol ON PRESTITO FOR EACH ROW` e controllare nel corpo `IF (INSERTING AND :NEW.DataSol IS NOT NULL) OR (UPDATING AND :OLD.DataSol IS NULL AND :NEW.DataSol IS NOT NULL) THEN ...`.

```sql
-- Trigger ii): rimozione della prenotazione corrispondente alla richiesta di prestito
CREATE OR REPLACE TRIGGER trg_rimuovi_prenotazione_prestito
AFTER INSERT ON PRESTITO
FOR EACH ROW
DECLARE
    v_isbn  ESEMPLARE.ISBN%TYPE;
    v_cnt   INTEGER := 0;
BEGIN
    -- Ricava il libro (ISBN) a partire dalla copia fisica (CodiceBarre)
    SELECT ISBN
    INTO v_isbn
    FROM ESEMPLARE
    WHERE CodiceBarre = :NEW.CodiceBarre;

    -- Controlla se l'utente possiede una prenotazione per quel libro
    SELECT COUNT(*)
    INTO v_cnt
    FROM PRENOTAZIONE
    WHERE Utente = :NEW.Utente
      AND ISBN = v_isbn;

    IF v_cnt > 0 THEN
        DELETE FROM PRENOTAZIONE
        WHERE Utente = :NEW.Utente
          AND ISBN = v_isbn;
    END IF;
END;
```

---

### Esercizio 06 *(10 punti)* — Procedura PL/SQL per popolare `STATISTICHE`

> **Traccia:** Si scriva una procedura che per ogni utente e per ogni anno estragga il numero dei prestiti e il numero delle prenotazioni, inserendo i risultati nella tabella `STATISTICHE(CF, Anno, NumPrestiti, NumPren)` (inizialmente vuota).

#### Ragionamento
- Un utente in un determinato anno può avere solo prestiti, solo prenotazioni, entrambi o nessuno dei due. Un semplice `INNER JOIN` tra `PRESTITO` e `PRENOTAZIONE` perderebbe gli anni con uno dei due conteggi pari a zero!
- Costruiamo un cursore che combina ogni utente di `UTENTE` con tutti gli anni presenti nel database (`UNION` degli anni di `PRESTITO.DataE` e `PRENOTAZIONE.Data` estratti con `EXTRACT(YEAR FROM ...)`). Per ogni coppia `(CF, Anno)` eseguiamo due `SELECT COUNT(*)` separate (che restituiscono sempre `0` in assenza di righe, senza mai sollevare `NO_DATA_FOUND`) e inseriamo la tupla in `STATISTICHE`.
- *(Nota:* se si volessero omettere le righe `(0, 0)` inserendo solo gli anni in cui l'utente ha avuto almeno un prestito o almeno una prenotazione, è sufficiente sostituire il cursore con `SELECT Utente AS CF, EXTRACT(YEAR FROM DataE) AS Anno FROM PRESTITO UNION SELECT Utente AS CF, EXTRACT(YEAR FROM Data) AS Anno FROM PRENOTAZIONE`.)

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE PROCEDURE popola_statistiche
IS
    CURSOR c_utenti_anni IS
        SELECT U.CF, A.Anno
        FROM UTENTE U,
             (
                 SELECT EXTRACT(YEAR FROM DataE) AS Anno FROM PRESTITO
                 UNION
                 SELECT EXTRACT(YEAR FROM Data) AS Anno FROM PRENOTAZIONE
             ) A;

    v_num_prestiti  INTEGER;
    v_num_pren      INTEGER;
BEGIN
    FOR r IN c_utenti_anni LOOP
        SELECT COUNT(*)
        INTO v_num_prestiti
        FROM PRESTITO
        WHERE Utente = r.CF
          AND EXTRACT(YEAR FROM DataE) = r.Anno;

        SELECT COUNT(*)
        INTO v_num_pren
        FROM PRENOTAZIONE
        WHERE Utente = r.CF
          AND EXTRACT(YEAR FROM Data) = r.Anno;

        INSERT INTO STATISTICHE (CF, Anno, NumPrestiti, NumPren)
        VALUES (r.CF, r.Anno, v_num_prestiti, v_num_pren);
    END LOOP;
END popola_statistiche;
```

---

### Esercizio 07 *(14 punti)* — Funzione SQL Dinamico: ricerca parole nella descrizione dei libri

> **Traccia:** Si scriva una funzione che riceve in ingresso una stringa contenente parole separate dal simbolo `'-'`. Si scriva un'interrogazione in **SQL dinamico** che recupera i libri in cui **TUTTE** le parole compaiono nella `Descrizione` del `LIBRO`. La funzione restituisce una stringa contenente i titoli dei libri separati da `';'`.

#### Ragionamento
- Pattern classico di **SQL dinamico con catena di predicati `AND` su `LIKE`** (identico strutturalmente a `21-01-2026` Ex 06).
- Effettuiamo il parsing manuale della stringa sul separatore `'-'` con `INSTR`/`SUBSTR`/`LENGTH`/`TRIM`, gestendo correttamente l'ultimo token e costruendo condizioni case-insensitive `LOWER(Descrizione) LIKE '%parola%'`.
- Usiamo il flag `v_primo` per concatenare `' WHERE '` sul primo token e `' AND '` sui successivi, quindi apriamo `SYS_REFCURSOR` sulla query costruita (priva di `;` finale) e formattiamo l'output separato da `';'` con `RTRIM`.

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE FUNCTION cerca_libri_descrizione (
    p_parole IN VARCHAR2
) RETURN VARCHAR2
IS
    v_cur     SYS_REFCURSOR;
    v_query   VARCHAR2(32767) := 'SELECT Titolo FROM LIBRO';
    v_from    INTEGER := 1;
    v_pos     INTEGER;
    v_parola  VARCHAR2(200);
    v_primo   BOOLEAN := TRUE;
    v_titolo  LIBRO.Titolo%TYPE;
    v_out     VARCHAR2(32767) := '';
BEGIN
    IF p_parole IS NULL OR LENGTH(TRIM(p_parole)) = 0 THEN
        RETURN '';
    END IF;

    -- Parsing manuale delle parole separate da '-'
    LOOP
        v_pos := INSTR(p_parole, '-', v_from);

        IF v_pos = 0 THEN
            v_parola := TRIM(SUBSTR(p_parole, v_from));
        ELSE
            v_parola := TRIM(SUBSTR(p_parole, v_from, v_pos - v_from));
        END IF;

        IF v_parola IS NOT NULL AND LENGTH(v_parola) > 0 THEN
            IF v_primo THEN
                v_query := v_query || ' WHERE ';
                v_primo := FALSE;
            ELSE
                v_query := v_query || ' AND ';
            END IF;

            v_query := v_query
                    || 'LOWER(Descrizione) LIKE ''%'
                    || LOWER(v_parola) || '%''';
        END IF;

        EXIT WHEN v_pos = 0;
        v_from := v_pos + 1;
    END LOOP;

    IF v_primo THEN
        RETURN '';
    END IF;

    -- Esecuzione della query dinamica con SYS_REFCURSOR
    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_titolo;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_titolo || ';';
    END LOOP;
    CLOSE v_cur;

    RETURN RTRIM(v_out, ';');
END cerca_libri_descrizione;
```

---

## 4. 27-04-2023

- **File sorgente:** `27-04-2023/1.pdf` — Appello completo 2,5 ore (5 esercizi, 35 punti: 6 + 9 + 5 + 6 + 9).
- **Schema relazionale:**
  - `AUTORE(`<u>`ORCID`</u>`, Nome, Cognome, Affliazione)` *(refuso originale stampato `Affliazione`)*
  - `SCRIVE(DOI, ORCID, Ordine)`
  - `ARTICOLO(`<u>`DOI`</u>`, Titolo, Anno, pagI, pagF, NomeRivista, ISSN, Numero, Fascicolo)`
  - `BIBLIOGRAFIA(DOI, DOICitato)`
  - `KEYWORDS(DOI, Parola)`
- **Nota sui riutilizzi:** questo dominio, l'UML dell'Ex 04 e il vincolo 2 dell'Ex 03 vengono riutilizzati esattamente un anno dopo il `23-04-2024`; inoltre l'Ex 02 SQL di questa traccia diventa l'Ex 01 in Algebra Relazionale del `23-04-2024`.

---

### Esercizio 01 *(6 punti)* — Algebra Relazionale

> **Traccia:** Restituisca `ORCID`, `Nome` e `Cognome` degli autori che **non hanno MAI scritto articoli in collaborazione** (sempre autori unici dei loro articoli).

#### Ragionamento
- Pattern: **Self-Join + logica negata (`\`)**.
- Troviamo prima gli autori che hanno collaborato almeno una volta (esiste almeno un articolo `DOI` scritto con un altro autore `ORCID <> ORCID2`), tramite self-join su `SCRIVE`.
- Sottraiamo tale insieme dagli autori e recuperiamo `Nome` e `Cognome` con natural join su `AUTORE`.

#### Espressione in Algebra Relazionale
1. Creo una copia rinominata di `SCRIVE` per effettuare il self-join:
   $$S_2 \leftarrow \rho_{\text{DOI2, ORCID2, Ordine2} \leftarrow \text{DOI, ORCID, Ordine}}(\text{SCRIVE})$$
2. Estraggo gli `ORCID` di tutti gli autori che hanno scritto almeno un articolo insieme a un altro autore:
   $$\text{Collaboratori} \leftarrow \pi_{\text{ORCID}}\bigl(\text{SCRIVE} \bowtie_{\text{DOI} = \text{DOI2 AND ORCID} \lt\gt \text{ORCID2}} S_2\bigr)$$
3. Sottraggo i collaboratori dall'insieme di tutti gli autori (entrambi su schema compatibile `(ORCID)`):
   $$\text{AutoriUnici} \leftarrow \pi_{\text{ORCID}}(\text{AUTORE}) \setminus \text{Collaboratori}$$
   *(Nota: se si vogliono escludere eventuali autori registrati in `AUTORE` che non hanno mai scritto alcun articolo, sostituire $\pi_{\text{ORCID}}(\text{AUTORE})$ con $\pi_{\text{ORCID}}(\text{SCRIVE})$.)*
4. Eseguo il natural join con `AUTORE` (unico attributo comune: `ORCID`) e proietto gli attributi richiesti:
   $$\text{Ris} \leftarrow \pi_{\text{ORCID, Nome, Cognome}}(\text{AutoriUnici} \bowtie \text{AUTORE})$$

---

### Esercizio 02 *(9 punti)* — Interrogazione SQL

> **Traccia:** Restituisca coppie di identificativi di articoli `(DOI1, DOI2)` tali che le parole chiave associate a `DOI2` sono **TUTTE** associate anche a `DOI1`.

#### Ragionamento
- Pattern: **quantificazione universale ("TUTTE") in SQL** mediante logica negata (doppio `NOT EXISTS`, Lezione 16 sl. 26).
- Imponiamo `A1.DOI <> A2.DOI` per evitare le coppie banali `(DOI, DOI)`.
- Aggiungiamo `EXISTS (SELECT 1 FROM KEYWORDS AS K WHERE K.DOI = A2.DOI)` affinché `DOI2` possieda almeno una parola chiave (evitando che un articolo privo di keyword soddisfi vacuamente il doppio `NOT EXISTS` con qualsiasi `DOI1`; se si accetta la inclusione vuota, tale clausola può essere rimossa).

#### Soluzione SQL
```sql
SELECT A1.DOI AS DOI1, A2.DOI AS DOI2
FROM ARTICOLO AS A1
     JOIN ARTICOLO AS A2 ON A1.DOI <> A2.DOI
WHERE EXISTS (
          SELECT 1
          FROM KEYWORDS AS K
          WHERE K.DOI = A2.DOI
      )
  AND NOT EXISTS (
          -- Non deve esistere alcuna parola chiave di DOI2 che manchi a DOI1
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
```

---

### Esercizio 03 *(5 punti)* — Vincoli

1. ***"Due autori di uno stesso articolo devono avere valori di ordine diverso."***
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (riguarda l'unicità della coppia `(DOI, Ordine)` tra righe diverse della stessa tabella `SCRIVE`).
   - **Motivazione:** un vincolo dichiarativo `UNIQUE` sulla coppia `(DOI, Ordine)` garantisce in modo ottimale che nessuno stesso articolo abbia due righe con lo stesso valore di `Ordine`.
   ```sql
   ALTER TABLE SCRIVE
   ADD CONSTRAINT uq_scrive_doi_ordine UNIQUE (DOI, Ordine);
   ```

2. ***"Con riferimento alla tabella `BIBLIOGRAFIA`, l'anno di pubblicazione del lavoro identificato da `DOI` deve essere uguale o successivo all'anno di pubblicazione del lavoro identificato da `DOICitato`."***
   - **Tipologia:** **Vincolo INTERRELAZIONALE** (coinvolge la tabella `BIBLIOGRAFIA` e due istanze della tabella `ARTICOLO`).
   - **Motivazione:** non è esprimibile con `CHECK` né `FK`; si utilizza `CREATE ASSERTION` in logica negata (non deve esistere una citazione in cui l'anno del lavoro citante sia strettamente inferiore all'anno del lavoro citato).
   ```sql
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
   ```

3. ***"Un articolo non deve citare più di una volta un altro articolo."***
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (unicità della coppia `(DOI, DOICitato)` tra righe diverse di `BIBLIOGRAFIA`).
   - **Motivazione:** nello schema `BIBLIOGRAFIA` è priva di chiave primaria sottolineata; definire `PRIMARY KEY (DOI, DOICitato)` garantisce contemporaneamente unicità (nessuna citazione duplicata) e `NOT NULL` su entrambi gli identificativi.
   ```sql
   ALTER TABLE BIBLIOGRAFIA
   ADD CONSTRAINT pk_bibliografia PRIMARY KEY (DOI, DOICitato);
   ```

---

### Esercizio 04 *(6 punti)* — Ristrutturazione Class Diagram UML e Schema Logico

> *Nota:* questo stesso identico diagramma UML torna come Esercizio 05 nell'appello del `23-04-2024`.

#### Analisi del Diagramma Originale
- **Classi:** `AUTORE(ORCID, NOME)`, `ARTICOLO(DOI, TITOLO, NUM_AUTORI)`, `RIVISTA(ISSN, NOME)`, `CONFERENZA(NOME, LOCATION)`.
- **Gerarchia:** `ARTICOLO` ← `{RIVISTA, CONFERENZA}` (articoli pubblicati su rivista vs in atti di conferenza).
- **Associazioni:** `AUTORE * — * ARTICOLO`; ricorsiva su `ARTICOLO` con ruoli `* cita` — `* citato`.

#### Processo di Ristrutturazione Motivato (Passi Ufficiali)
1. **Attributi composti e multivalore:** assenti.
2. **Analisi delle ridondanze:**
   - `ARTICOLO.NUM_AUTORI` è un **attributo derivato ridondante**, calcolabile contando le occorrenze dell'associazione `AUTORE * — * ARTICOLO`. In assenza di dati prestazionali che ne giustifichino la materializzazione, **si elimina `NUM_AUTORI`** per evitare costi di aggiornamento e anomalie di coerenza.
3. **Eliminazione della gerarchia `ARTICOLO` ← `{RIVISTA, CONFERENZA}`:**
   - Un articolo scientifico pubblicato appare o su rivista o in conferenza (non in entrambe) → gerarchia **`{totale, disgiunta}`** *(oppure `{parziale, disgiunta}` se si ammettono preprint non pubblicati)*.
   - **Scelta motivata — Strategia 2 (Accorpamento verso l'alto su `ARTICOLO`):** la Strategia 1 (verso il basso) sdoppierebbe `AUTORE — ARTICOLO` in 2 associazioni `M:N` e soprattutto farebbe **esplodere l'auto-associazione `cita/citato` in 4 distinte associazioni `M:N`** (`RIVISTA-RIVISTA`, `RIVISTA-CONFERENZA`, `CONFERENZA-RIVISTA`, `CONFERENZA-CONFERENZA`). La Strategia 3 (`1 — 0..1`) moltiplicherebbe le tabelle con due `ASSERTION` interrelazionali. Accorpando verso l'alto in `ARTICOLO` conserviamo **una sola** associazione con `AUTORE` e **una sola** ricorsiva `cita/citato`, con soli 4 attributi opzionali `(0,1)`.
   - **Disambiguazione delle omonimie:** sia `RIVISTA` sia `CONFERENZA` possiedono l'attributo `NOME`; li rinominiamo in `NOME_RIVISTA (0,1)` e `NOME_CONFERENZA (0,1)` (insieme a `ISSN (0,1)` e `LOCATION (0,1)`).
   - **Attributo discriminante:** introduciamo `TIPO_ARTICOLO` (`<<enumeration>> {Rivista, Conferenza}`).
   - **Vincoli residui obbligatori:**
     - *Totalità e disgiunzione (Dominio):* `TIPO_ARTICOLO NOT NULL CHECK (TIPO_ARTICOLO IN ('Rivista', 'Conferenza'))`.
     - *Coerenza attributi (Ennupla):* se `TIPO_ARTICOLO = 'Rivista'`, allora `ISSN IS NOT NULL`, `NOME_RIVISTA IS NOT NULL`, `NOME_CONFERENZA IS NULL`, `LOCATION IS NULL`; se `TIPO_ARTICOLO = 'Conferenza'`, allora `NOME_CONFERENZA IS NOT NULL`, `LOCATION IS NOT NULL`, `ISSN IS NULL`, `NOME_RIVISTA IS NULL`.
4. **Scelta degli identificatori primari:** `ORCID` per `AUTORE` e `DOI` per `ARTICOLO` (entrambi identificatori naturali univoci; non servono chiavi surrogate).
5. **Mapping delle associazioni:** le due associazioni `M:N` (`AUTORE * — * ARTICOLO` e la ricorsiva `cita/citato` su `ARTICOLO`) si traducono ciascuna in una tabella ponte.

#### Schema Concettuale Ristrutturato (Mermaid)
```mermaid
classDiagram
    class TipoArticolo {
        <<enumeration>>
        Rivista
        Conferenza
    }

    class AUTORE {
        +ORCID
        +NOME
    }

    class ARTICOLO {
        +DOI
        +TITOLO
        +TIPO_ARTICOLO
        +ISSN (0,1)
        +NOME_RIVISTA (0,1)
        +NOME_CONFERENZA (0,1)
        +LOCATION (0,1)
    }

    AUTORE "*" -- "*" ARTICOLO : scrive
    ARTICOLO "*" -- "*" ARTICOLO : cita / citato
```

#### Schema Logico Relazionale
- `AUTORE(`<u>`ORCID`</u>`, NOME)`
- `ARTICOLO(`<u>`DOI`</u>`, TITOLO, TIPO_ARTICOLO, ISSN, NOME_RIVISTA, NOME_CONFERENZA, LOCATION)`
  - **Vincoli residui:**
    - `TIPO_ARTICOLO NOT NULL CHECK (TIPO_ARTICOLO IN ('Rivista', 'Conferenza'))`
    - `CHECK ((TIPO_ARTICOLO = 'Rivista' AND ISSN IS NOT NULL AND NOME_RIVISTA IS NOT NULL AND NOME_CONFERENZA IS NULL AND LOCATION IS NULL) OR (TIPO_ARTICOLO = 'Conferenza' AND NOME_CONFERENZA IS NOT NULL AND LOCATION IS NOT NULL AND ISSN IS NULL AND NOME_RIVISTA IS NULL))`
- `SCRIVE(`<u>`ORCID, DOI`</u>`)`
  - **FK:** `ORCID → AUTORE.ORCID`; `DOI → ARTICOLO.DOI`
- `CITAZIONE(`<u>`DOI_CITANTE, DOI_CITATO`</u>`)`
  - **FK:** `DOI_CITANTE → ARTICOLO.DOI`; `DOI_CITATO → ARTICOLO.DOI`
  - **Vincolo opzionale consigliato (Ennupla):** `CHECK (DOI_CITANTE <> DOI_CITATO)` *(impedisce auto-citazioni)*.

---

### Esercizio 05 *(9 punti)* — Funzione PL/SQL: calcolo dell'h-index

> **Traccia:** Si scriva una funzione PL/SQL che riceve l'`ORCID` di un autore e restituisce il suo indice di Hirsch (`h-index`), definito come il massimo `n` tale che l'autore ha almeno `n` articoli ciascuno con almeno `n` citazioni. *(Suggerimento: ordinare gli articoli per numero decrescente di citazioni.)*

#### Ragionamento
- Apriamo un cursore che recupera tutti gli articoli dell'autore (`SCRIVE`) in `LEFT OUTER JOIN` con `BIBLIOGRAFIA` su `S.DOI = B.DOICitato`, calcolando `COUNT(B.DOI)` (**non `COUNT(*)`**, perché con `LEFT OUTER JOIN` un articolo con 0 citazioni ha `B.DOI = NULL` e `COUNT(B.DOI)` restituisce correttamente `0`, mentre `COUNT(*)` restituirebbe `1`!).
- Ordiniamo per `NumCitazioni DESC` e scorriamo il cursore incrementando la posizione `v_pos`: finché `r.NumCitazioni >= v_pos`, aggiorniamo `v_h := v_pos`; appena `r.NumCitazioni < v_pos`, interrompiamo il ciclo con `EXIT` (poiché gli articoli successivi hanno citazioni ancora minori o uguali).
- Gestisce perfettamente tutti i casi limite: 0 articoli (`v_h = 0`), articoli con 0 citazioni (`v_h = 0`), tutti gli articoli con citazioni `>=` al numero di articoli (`v_h = numero articoli`).

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE FUNCTION calcola_h_index (
    p_orcid IN AUTORE.ORCID%TYPE
) RETURN INTEGER
IS
    CURSOR c_articoli IS
        SELECT S.DOI, COUNT(B.DOI) AS NumCitazioni
        FROM SCRIVE S
             LEFT OUTER JOIN BIBLIOGRAFIA B ON S.DOI = B.DOICitato
        WHERE S.ORCID = p_orcid
        GROUP BY S.DOI
        ORDER BY NumCitazioni DESC;

    v_h    INTEGER := 0;
    v_pos  INTEGER := 0;
BEGIN
    FOR r IN c_articoli LOOP
        v_pos := v_pos + 1;
        IF r.NumCitazioni >= v_pos THEN
            v_h := v_pos;
        ELSE
            EXIT;
        END IF;
    END LOOP;

    RETURN v_h;
END calcola_h_index;
```

---

## 5. 14-06-2023

- **File sorgente:** `14-06-2023/1.pdf` — Appello completo 2,5 ore (5 esercizi, 34 punti: 7 + 7 + 6 + 6 + 8).
- **Schema relazionale:**
  - `PERSONA(`<u>`CF`</u>`, Nome, Cognome, DataN, DataM)`
  - `RESIDENZA(`<u>`CF, DataI`</u>`, Via, Num, Citta, DataF)` *(notare `Citta` senza accento)*
  - `GENITORI(CF, CFMadre, CFPadre)`
  - `FAMIGLIA(`<u>`codFamiglia`</u>`, CFCapo)`
  - `COMPFAMIGLIA(codFamiglia, codMembro)`

---

### Esercizio 01 *(7 punti)* — Algebra Relazionale

> **Traccia:** Fornisca il `Nome` ed il `Cognome` di coloro che, **in ogni anno**, hanno cambiato residenza il **più alto numero di volte**.

#### Ragionamento
- Pattern: **massimo per gruppo (per ciascun anno)** mediante due operatori funzionali `ℱ` sequenziali (mai innestati!).
- Da `RESIDENZA.DataI` (di tipo `DATE`) si ricava l'attributo `Anno` (indicato con `Anno` nella relazione preliminare `ResAnno` su schema `(CF, Anno, DataI)`). Poiché `(CF, DataI)` è chiave primaria di `RESIDENZA`, `COUNT(DataI)` per `(CF, Anno)` conta esattamente il numero di nuove residenze registrate in quell'anno per ciascuna persona.
- Raggruppando poi per il solo `Anno` con `MAX(NumCambi)` troviamo il record massimo di ogni anno, e tramite theta-join su anno e conteggio recuperiamo i vincitori (inclusi eventuali pari merito).

#### Espressione in Algebra Relazionale
1. Estraggo l'anno dalla data di inizio residenza `DataI` (relazione ausiliaria con schema `(CF, Anno, DataI)`):
   $$\text{ResAnno} \leftarrow \rho_{\text{ResAnno(CF, Anno, DataI)}}\bigl(\pi_{\text{CF, EXTRACT(YEAR FROM DataI), DataI}}(\text{RESIDENZA})\bigr)$$
2. Conto, per ciascuna persona e ciascun anno, il numero di cambi di residenza:
   $$\text{Conteggi} \leftarrow \rho_{\text{Conteggi(CF, Anno, NumCambi)}}\bigl((\text{CF, Anno})\;\mathcal{F}_{\text{COUNT(DataI)}}(\text{ResAnno})\bigr)$$
3. Calcolo il numero massimo di cambi di residenza per ciascun anno:
   $$\text{MaxPerAnno} \leftarrow \rho_{\text{MaxPerAnno(Anno, MaxCambi)}}\bigl((\text{Anno})\;\mathcal{F}_{\text{MAX(NumCambi)}}(\text{Conteggi})\bigr)$$
4. Individuo per ogni anno le persone che hanno raggiunto il massimo di quell'anno:
   $$\text{VincitoriAnno} \leftarrow \pi_{\text{CF, Anno}}\bigl(\text{Conteggi} \bowtie_{\text{Conteggi.Anno} = \text{MaxPerAnno.Anno AND NumCambi} = \text{MaxCambi}} \text{MaxPerAnno}\bigr)$$
5. Recupero `Nome` e `Cognome` tramite natural join con `PERSONA` (unico attributo comune: `CF`):
   $$\text{Ris} \leftarrow \pi_{\text{Anno, Nome, Cognome}}(\text{VincitoriAnno} \bowtie \text{PERSONA})$$
   *(Se si desiderano strettamente le sole due colonne richieste senza l'anno, proiettare $\pi_{\text{Nome, Cognome}}(\dots)$.)*

> *Nota sulla lettura universale ("in TUTTI gli anni"):* qualora la frase *"in ogni anno"* venisse interpretata come la stessa persona che detiene il primato in **tutti** gli anni presenti in `RESIDENZA`, dopo il passo 4 si applica il pattern *Insieme Ideale (`×`) meno Realtà (`\`)* (senza `÷`):
> $$\text{TuttiAnni} \leftarrow \pi_{\text{Anno}}(\text{ResAnno}), \quad \text{Ideale} \leftarrow \pi_{\text{CF}}(\text{PERSONA}) \times \text{TuttiAnni}$$
> $$\text{NonSempreMax} \leftarrow \pi_{\text{CF}}(\text{Ideale} \setminus \text{VincitoriAnno}), \quad \text{SempreMax} \leftarrow \pi_{\text{CF}}(\text{PERSONA}) \setminus \text{NonSempreMax}$$
> $$\text{Ris}_{\text{tutti}} \leftarrow \pi_{\text{Nome, Cognome}}(\text{SempreMax} \bowtie \text{PERSONA})$$

---

### Esercizio 02 *(7 punti)* — Interrogazione SQL

> **Traccia:** Fornisca `Nome` e `Cognome` delle persone che sono state residenti per tutta la vita **ESCLUSIVAMENTE nella stessa città**.

#### Ragionamento
- Una persona risiede esclusivamente nella stessa città se ha almeno una residenza registrata (`JOIN RESIDENZA`) e il numero di città **distinte** in tutto il suo storico di residenze è esattamente `1`: `HAVING COUNT(DISTINCT R.Citta) = 1`.
- **Dettaglio fondamentale:** raggruppare per `P.CF, P.Nome, P.Cognome` (includendo `P.CF`!) per non confondere persone omonime con lo stesso `Nome` e `Cognome`, e verificare che non esistano residenze della persona con `Citta IS NULL`.

#### Soluzione SQL
```sql
SELECT P.Nome, P.Cognome
FROM PERSONA AS P
     JOIN RESIDENZA AS R ON P.CF = R.CF
WHERE NOT EXISTS (
    SELECT 1
    FROM RESIDENZA AS R2
    WHERE R2.CF = P.CF
      AND R2.Citta IS NULL
)
GROUP BY P.CF, P.Nome, P.Cognome
HAVING COUNT(DISTINCT R.Citta) = 1;
```

---

### Esercizio 03 *(6 punti)* — Vincoli e Trigger (con motivazione)

1. ***"Quando viene cancellata una persona deve essere cancellata anche ogni associazione di parentela che la riguarda."***
   - **Tipologia:** **Vincolo INTERRELAZIONALE** (integrità referenziale con politica attiva di cancellazione tra `GENITORI` e `PERSONA`).
   - **Motivazione:** una persona può comparire in `GENITORI` come figlio (`CF`), come madre (`CFMadre`) o come padre (`CFPadre`). Definendo le tre `FOREIGN KEY` sulla tabella `GENITORI` (che contiene le FK, Lezione 11 sl. 30) con politica `ON DELETE CASCADE`, la cancellazione di una persona elimina automaticamente tutte le associazioni di parentela in cui compare.
   ```sql
   ALTER TABLE GENITORI
   ADD CONSTRAINT fk_genitori_figlio
   FOREIGN KEY (CF) REFERENCES PERSONA (CF) ON DELETE CASCADE;

   ALTER TABLE GENITORI
   ADD CONSTRAINT fk_genitori_madre
   FOREIGN KEY (CFMadre) REFERENCES PERSONA (CF) ON DELETE CASCADE;

   ALTER TABLE GENITORI
   ADD CONSTRAINT fk_genitori_padre
   FOREIGN KEY (CFPadre) REFERENCES PERSONA (CF) ON DELETE CASCADE;
   ```

2. ***"Ogni persona ha al più un padre ed una madre."***
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (unicità di `CF` tra righe diverse di `GENITORI`).
   - **Motivazione:** poiché in `GENITORI` gli attributi `CFMadre` e `CFPadre` sono singoli e atomici, dichiarare `CF` come `PRIMARY KEY` (o `UNIQUE`) garantisce che ogni persona possa apparire al più in una riga di `GENITORI`, avendo quindi al più una madre e al più un padre.
   ```sql
   ALTER TABLE GENITORI
   ADD CONSTRAINT pk_genitori PRIMARY KEY (CF);
   ```

3. ***"Non si può essere residenti nello stesso tempo in due luoghi diversi."***
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (confronta gli intervalli `[DataI, DataF]` di righe diverse della stessa tabella `RESIDENZA` relative allo stesso `CF`).
   - **Motivazione:** non è esprimibile con `CHECK` né `UNIQUE`; si usa `CREATE ASSERTION` in logica negata. Date due residenze `R1` e `R2` della stessa persona con `R1.DataI < R2.DataI` (due residenze con la stessa `DataI` sono già impedite dalla PK `(CF, DataI)`), esiste sovrapposizione se `R1` è ancora aperta (`R1.DataF IS NULL`, che cattura anche due residenze correnti simultanee!) oppure termina dopo l'inizio di `R2` (`R1.DataF > R2.DataI`).
   ```sql
   CREATE ASSERTION no_residenze_sovrapposte
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM RESIDENZA AS R1
                JOIN RESIDENZA AS R2 ON R1.CF = R2.CF
           WHERE R1.DataI < R2.DataI
             AND (R1.DataF IS NULL OR R1.DataF > R2.DataI)
       )
   );
   ```
   *(Nota: l'assertion presuppone il vincolo di ennupla `CHECK (DataF IS NULL OR DataF >= DataI)` su `RESIDENZA`.)*

4. ***"Quando viene fissata la data di morte viene anche chiusa in quella data la residenza."***
   - **Tipologia:** **Regola attiva / Vincolo INTERRELAZIONALE** (reazione automatica su `RESIDENZA` al verificarsi di un evento su `PERSONA`).
   - **Motivazione:** un'assertion o un `CHECK` possono solo bloccare un'operazione, ma non possono modificare automaticamente un'altra tabella; occorre pertanto un **`CREATE TRIGGER`** `AFTER UPDATE OF DataM ON PERSONA FOR EACH ROW` che imposti `DataF = :NEW.DataM` sulla residenza corrente (`DataF IS NULL`) della persona.
   ```sql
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
   ```

---

### Esercizio 04 *(6 punti)* — Ristrutturazione Class Diagram UML e Schema Logico

#### Analisi del Diagramma Originale (Meta-modello del Class Diagram)
- **Classi:** `Attributo(+nome, +tipo, +cardinalita)`, `Classe(+nome, +descrizione)`, `Associazione(+Nome, +Grado, +descrizione)`, `ClasseAssociazione` (nessun attributo).
- **Gerarchia:** `Classe` ← `ClasseAssociazione` (sottoclasse unica).
- **Associazioni:** `Attributo (0..*, +Ha)` — `Classe (1, +Di)`; ricorsiva su `Classe` (`0..1 +spec` — `0..* +sup`); `Classe (1..*, +Tra)` — `Associazione (0..*, +In)`; `ClasseAssociazione (0..1, +Ha)` — `Associazione (1, +Di)`.

#### Processo di Ristrutturazione Motivato (Passi Ufficiali)
1. **Attributi composti e multivalore:** assenti.
2. **Analisi delle ridondanze:**
   - `Associazione.Grado` (numero di classi collegate all'associazione) è un **attributo derivato ridondante**, calcolabile contando le occorrenze dell'associazione `Tra/In` fra `Associazione` e `Classe`. **Si elimina `Grado`** per evitare inconsistenze all'aggiornamento delle classi partecipanti.
3. **Eliminazione della gerarchia `Classe` ← `ClasseAssociazione`:**
   - Esistono classi ordinarie che non sono classi di associazione → la gerarchia è **`{parziale, disgiunta}`**.
   - **Strategia 1 (verso il basso): VIETATA** perché la gerarchia è parziale (impedirebbe di rappresentare le classi normali!).
   - **Scelta motivata — Strategia 2 (Accorpamento verso l'alto su `Classe`):** `ClasseAssociazione` non possiede alcun attributo proprio, ma soltanto l'associazione `0..1 — 1` con `Associazione`. Accorparla in `Classe` evita di creare una tabella superflua (Strategia 3) con sole due chiavi esterne. Introduciamo l'attributo discriminante `TipoClasse` (`<<enumeration>> {Ordinaria, ClasseAssociazione}`) e colleghiamo direttamente `Classe` ad `Associazione` con molteplicità **`0..1` — `0..1`** (poiché solo una `ClasseAssociazione` è associata a esattamente 1 `Associazione`, mentre una classe ordinaria non lo è).
   - **Ottimizzazione dei vincoli nel mapping logico (Lezione 18, sl. 11):** nella traduzione dell'associazione `0..1 — 0..1` (`Ha/Di`), migrando `IdAssociazione` (`UNIQUE`, `NULLABLE`) dentro `Classe`, il vincolo residuo della gerarchia diventa un semplice **vincolo di ENNUPLA (`CHECK`)** sulla sola tabella `Classe` anziché una `ASSERTION` interrelazionale!
4. **Scelta degli identificatori primari:**
   - `Classe`: `nome` (univoco all'interno di un class diagram).
   - `Attributo`: più classi possono avere attributi con lo stesso nome → entità identificata esternamente da `(NomeClasse, nome)`.
   - `Associazione`: in UML più associazioni possono avere lo stesso nome o nome omesso → introduciamo in ristrutturazione la **chiave surrogata `IdAssociazione`** (Lezione 10, sl. 7).

#### Schema Concettuale Ristrutturato (Mermaid)
```mermaid
classDiagram
    class TipoClasse {
        <<enumeration>>
        Ordinaria
        ClasseAssociazione
    }

    class Classe {
        +nome
        +descrizione
        +TipoClasse
    }

    class Attributo {
        +nome
        +tipo
        +cardinalita
    }

    class Associazione {
        +IdAssociazione
        +Nome
        +descrizione
    }

    Classe "1" -- "0..*" Attributo : Ha / Di
    Classe "0..1" -- "0..*" Classe : spec / sup
    Classe "1..*" -- "0..*" Associazione : Tra / In
    Classe "0..1" -- "0..1" Associazione : Ha / Di
```

#### Schema Logico Relazionale
- `Classe(`<u>`nome`</u>`, descrizione, TipoClasse, NomeSuperClasse, IdAssociazione)`
  - **FK:** `NomeSuperClasse → Classe.nome` *(NULLABLE)*; `IdAssociazione → Associazione.IdAssociazione` *(NULLABLE, UNIQUE)*
  - **Vincoli residui:**
    - `TipoClasse NOT NULL CHECK (TipoClasse IN ('Ordinaria', 'ClasseAssociazione'))`
    - `CHECK (NomeSuperClasse IS NULL OR NomeSuperClasse <> nome)` *(nessuna auto-ereditarietà)*
    - `CHECK ((TipoClasse = 'ClasseAssociazione' AND IdAssociazione IS NOT NULL) OR (TipoClasse = 'Ordinaria' AND IdAssociazione IS NULL))` *(coerenza gerarchia parziale)*
- `Attributo(`<u>`NomeClasse, nome`</u>`, tipo, cardinalita)`
  - **FK:** `NomeClasse → Classe.nome`
- `Associazione(`<u>`IdAssociazione`</u>`, Nome, descrizione)`
- `Partecipa(`<u>`NomeClasse, IdAssociazione`</u>`)` *(traduzione della `M:N` `Tra/In`)*
  - **FK:** `NomeClasse → Classe.nome`; `IdAssociazione → Associazione.IdAssociazione`
  - **Vincolo residuo (Assertion):** partecipazione `1..*` lato `Classe` — ogni `Associazione` deve comparire in almeno una riga di `Partecipa`.

---

### Esercizio 05 *(8 punti)* — Funzione SQL Dinamico: gruppi familiari ordinati per età decrescente

> **Traccia:** Usando **SQL dinamico** si scriva una funzione che riceve in ingresso una stringa contenente codici fiscali separati da `';'`. Per **ognuno** dei codici fiscali in input, restituisce `CF`, `Nome`, `Cognome` ed **età** di tutti i componenti del suo gruppo familiare ordinati per età **DECRESCENTE** (valori separati da spazio `' '`, componenti da `','`, gruppi familiari da `';'`).

#### Ragionamento
- Eseguiamo il parsing manuale della stringa `p_lista_cf` sul separatore `';'` (`INSTR`, `SUBSTR`, `LENGTH`, `TRIM`, `v_from`).
- Per ciascun codice fiscale `v_cf`, costruiamo dinamicamente la query `v_query` che individua il/i `codFamiglia` di appartenenza (controllando sia `COMPFAMIGLIA.codMembro` sia `FAMIGLIA.CFCapo` per robustezza) e seleziona tutti i membri della famiglia con la rispettiva età calcolata tramite `EXTRACT(YEAR FROM NVL(DataM, SYSDATE)) - EXTRACT(YEAR FROM DataN)` (usando `SYSDATE` e `NVL`, entrambi nel programma, senza `COALESCE` né `TO_CHAR`), ordinati per `Eta DESC, DataN ASC`.
- Eseguiamo `v_query` con `SYS_REFCURSOR`, formattiamo i singoli componenti separati da `','` (`RTRIM(v_gruppo, ',')`) e accodiamo i gruppi separati da `';'` (`RTRIM(v_out, ';')`).

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE FUNCTION gruppi_familiari_eta (
    p_lista_cf IN VARCHAR2
) RETURN VARCHAR2
IS
    v_cur      SYS_REFCURSOR;
    v_query    VARCHAR2(32767);
    v_from     INTEGER := 1;
    v_pos      INTEGER;
    v_cf_in    VARCHAR2(50);
    v_mem_cf   PERSONA.CF%TYPE;
    v_nome     PERSONA.Nome%TYPE;
    v_cognome  PERSONA.Cognome%TYPE;
    v_eta      INTEGER;
    v_gruppo   VARCHAR2(32767);
    v_out      VARCHAR2(32767) := '';
BEGIN
    IF p_lista_cf IS NULL OR LENGTH(TRIM(p_lista_cf)) = 0 THEN
        RETURN '';
    END IF;

    -- Parsing manuale della lista di codici fiscali separati da ';'
    LOOP
        v_pos := INSTR(p_lista_cf, ';', v_from);

        IF v_pos = 0 THEN
            v_cf_in := TRIM(SUBSTR(p_lista_cf, v_from));
        ELSE
            v_cf_in := TRIM(SUBSTR(p_lista_cf, v_from, v_pos - v_from));
        END IF;

        IF v_cf_in IS NOT NULL AND LENGTH(v_cf_in) > 0 THEN
            -- Costruzione query dinamica per il gruppo familiare del codice fiscale corrente
            v_query := 'SELECT DISTINCT P.CF, P.Nome, P.Cognome, '
                    || '(EXTRACT(YEAR FROM NVL(P.DataM, SYSDATE)) - EXTRACT(YEAR FROM P.DataN)) AS Eta '
                    || 'FROM PERSONA P '
                    || 'WHERE P.CF IN ( '
                    || '    SELECT CM2.codMembro '
                    || '    FROM COMPFAMIGLIA CM2 '
                    || '    WHERE CM2.codFamiglia IN ( '
                    || '        SELECT codFamiglia FROM COMPFAMIGLIA WHERE codMembro = ''' || v_cf_in || ''' '
                    || '        UNION '
                    || '        SELECT codFamiglia FROM FAMIGLIA WHERE CFCapo = ''' || v_cf_in || ''' '
                    || '    ) '
                    || '    UNION '
                    || '    SELECT F2.CFCapo '
                    || '    FROM FAMIGLIA F2 '
                    || '    WHERE F2.codFamiglia IN ( '
                    || '        SELECT codFamiglia FROM COMPFAMIGLIA WHERE codMembro = ''' || v_cf_in || ''' '
                    || '        UNION '
                    || '        SELECT codFamiglia FROM FAMIGLIA WHERE CFCapo = ''' || v_cf_in || ''' '
                    || '    ) '
                    || ') '
                    || 'ORDER BY Eta DESC, P.DataN ASC';

            v_gruppo := '';
            OPEN v_cur FOR v_query;
            LOOP
                FETCH v_cur INTO v_mem_cf, v_nome, v_cognome, v_eta;
                EXIT WHEN v_cur%NOTFOUND;
                v_gruppo := v_gruppo || v_mem_cf || ' ' || v_nome || ' ' || v_cognome || ' ' || v_eta || ',';
            END LOOP;
            CLOSE v_cur;

            v_gruppo := RTRIM(v_gruppo, ',');
            IF v_gruppo IS NOT NULL AND LENGTH(v_gruppo) > 0 THEN
                v_out := v_out || v_gruppo || ';';
            END IF;
        END IF;

        EXIT WHEN v_pos = 0;
        v_from := v_pos + 1;
    END LOOP;

    RETURN RTRIM(v_out, ';');
END gruppi_familiari_eta;
```

---

## 6. 13-09-2023

- **File sorgente:** `13-09-2023/1.jpg`, `2.jpg` — Appello completo 2,5 ore (6 esercizi, 37 punti: 6 + 5 + 8 + 6 + 6 + 6).
- **Schema relazionale:**
  - `Post(`<u>`IdPost`</u>`, Autore, Data, Ora, Testo)`
  - `Commento(`<u>`IdPost, Ordine`</u>`, Testo, Autore, Data, Ora)`
  - `Key(parola, Tema)` *(notare `parola` minuscolo)*
  - `Presenza(IdPost, Tema)`
  - `Sottoscrizione(IdUtente, Tema, Data)`
  - `Notifica(IdPost, IdUtente, Data, Ora)`
  - `Amici(IdUtente1, IdUtente2)`

---

### Esercizio 01 *(6 punti)* — Algebra Relazionale

> **Traccia:** Fornisca l'identificativo dell'utente (`Autore`) che risulta autore del **maggior numero di commenti ogni anno**.

#### Ragionamento
- Stesso pattern **massimo per gruppo (per anno)** di `14-06-2023` Ex 01, con due operatori `ℱ` sequenziali (mai innestati!).
- Poiché `(IdPost, Ordine)` è PK di `Commento`, `COUNT(*)` (o `COUNT(Ordine)`) raggruppato per `(Autore, Anno)` conta esattamente il numero di commenti scritti da ciascun utente in quell'anno.

#### Espressione in Algebra Relazionale
1. Estraggo l'anno dalla `Data` di `Commento`:
   $$\text{CommAnno} \leftarrow \rho_{\text{CommAnno(IdPost, Ordine, Autore, Anno)}}\bigl(\pi_{\text{IdPost, Ordine, Autore, EXTRACT(YEAR FROM Data)}}(\text{Commento})\bigr)$$
2. Conto i commenti scritti da ogni autore in ciascun anno:
   $$\text{Conteggi} \leftarrow \rho_{\text{Conteggi(Autore, Anno, NumComm)}}\bigl((\text{Autore, Anno})\;\mathcal{F}_{\text{COUNT(Ordine)}}(\text{CommAnno})\bigr)$$
3. Determino il massimo numero di commenti registrato in ciascun anno:
   $$\text{MaxPerAnno} \leftarrow \rho_{\text{MaxPerAnno(Anno, MaxComm)}}\bigl((\text{Anno})\;\mathcal{F}_{\text{MAX(NumComm)}}(\text{Conteggi})\bigr)$$
4. Individuo per ogni anno l'autore (o gli autori a pari merito) con il maggior numero di commenti:
   $$\text{VincitoriAnno} \leftarrow \pi_{\text{Autore, Anno}}\bigl(\text{Conteggi} \bowtie_{\text{Conteggi.Anno} = \text{MaxPerAnno.Anno AND NumComm} = \text{MaxComm}} \text{MaxPerAnno}\bigr)$$
5. Risultato per ciascun anno:
   $$\text{Ris} \leftarrow \pi_{\text{Anno, Autore}}(\text{VincitoriAnno})$$
   *(Nota sulla lettura universale "stesso utente massimo in TUTTI gli anni": si applica $\text{TuttiAnni} \leftarrow \pi_{\text{Anno}}(\text{CommAnno})$, $\text{Ideale} \leftarrow \pi_{\text{Autore}}(\text{Commento}) \times \text{TuttiAnni}$, $\text{NonSempreMax} \leftarrow \pi_{\text{Autore}}(\text{Ideale} \setminus \text{VincitoriAnno})$, $\text{Ris}_{\text{tutti}} \leftarrow \pi_{\text{Autore}}(\text{Commento}) \setminus \text{NonSempreMax}$.)*

---

### Esercizio 02 *(5 punti)* — Interrogazione SQL (con Vista)

> **Traccia:** Restituisca **coppie di utenti diversi** che hanno commentato **nella stessa data** **post diversi** con **stesso tema**.

#### Ragionamento
- Creiamo una vista d'appoggio `CommentoTema` che associa ciascun commento (`Autore`, `Data`, `IdPost`) al `Tema` del post tramite `JOIN` con `Presenza`.
- Eseguiamo poi un self-join su `CommentoTema` imponendo stessa `Data`, stesso `Tema`, `IdPost` diversi e `CT1.Autore < CT2.Autore` (che esclude sia gli auto-accoppiamenti sia le coppie simmetriche duplicate `(u1, u2)` e `(u2, u1)`).

#### Soluzione SQL
```sql
CREATE VIEW CommentoTema (Autore, Data, IdPost, Tema) AS
SELECT DISTINCT C.Autore, C.Data, C.IdPost, PR.Tema
FROM Commento AS C
     JOIN Presenza AS PR ON C.IdPost = PR.IdPost;

SELECT DISTINCT CT1.Autore AS Utente1, CT2.Autore AS Utente2
FROM CommentoTema AS CT1
     JOIN CommentoTema AS CT2
       ON CT1.Data = CT2.Data
      AND CT1.Tema = CT2.Tema
      AND CT1.IdPost <> CT2.IdPost
      AND CT1.Autore < CT2.Autore;
```

---

### Esercizio 03 *(8 punti)* — Vincoli (con motivazione)

1. ***"L'ordinamento dei commenti deve rispettare l'ordine di data e ora di pubblicazione (non può comparire prima nell'ordine ciò che è stato pubblicato dopo)."*** *(3 pt)*
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (confronta righe diverse della stessa tabella `Commento` appartenenti allo stesso `IdPost`).
   - **Motivazione:** non esprimibile con `CHECK` né `UNIQUE`; si usa `CREATE ASSERTION` in logica negata (non devono esistere due commenti sullo stesso post con `C1.Ordine < C2.Ordine` ma timestamp `(Data, Ora)` di `C1` successivo a quello di `C2`).
   ```sql
   CREATE ASSERTION ordine_cronologico_commenti
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM Commento AS C1
                JOIN Commento AS C2 ON C1.IdPost = C2.IdPost
           WHERE C1.Ordine < C2.Ordine
             AND (
                 C1.Data > C2.Data
                 OR (C1.Data = C2.Data AND C1.Ora > C2.Ora)
             )
       )
   );
   ```

2. ***"I commenti fanno riferimento a post presenti e non cancellati."*** *(1 pt)*
   - **Tipologia:** **Vincolo INTERRELAZIONALE** (integrità referenziale tra `Commento` e `Post`).
   - **Motivazione:** si implementa con `FOREIGN KEY` su `Commento(IdPost)` verso `Post(IdPost)` con politica `ON DELETE CASCADE` (oppure `ON DELETE NO ACTION` per bloccare la cancellazione di post aventi commenti), impedendo così commenti orfani verso post inesistenti o cancellati.
   ```sql
   ALTER TABLE Commento
   ADD CONSTRAINT fk_commento_post
   FOREIGN KEY (IdPost) REFERENCES Post (IdPost)
   ON DELETE CASCADE;
   ```

3. ***"Se viene indicata la presenza di un tema in un post ci deve essere l'occorrenza nel testo del post di una parola associata al tema."*** *(3 pt)*
   - **Tipologia:** **Vincolo INTERRELAZIONALE** (coinvolge le tre tabelle `Presenza`, `Post` e `Key`).
   - **Motivazione:** regola di integrità semantica multi-tabella, codificata con `CREATE ASSERTION` in logica negata: non deve esistere una coppia `(IdPost, Tema)` in `Presenza` priva di qualunque parola associata a quel `Tema` in `Key` contenuta nel `Testo` del post.
   ```sql
   CREATE ASSERTION tema_con_parola_nel_testo
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM Presenza AS PR
                JOIN Post AS P ON PR.IdPost = P.IdPost
           WHERE NOT EXISTS (
               SELECT 1
               FROM Key AS K
               WHERE K.Tema = PR.Tema
                 AND LOWER(P.Testo) LIKE '%' || LOWER(K.parola) || '%'
           )
       )
   );
   ```

4. ***"Un utente può sottoscrivere solo una volta un tema."*** *(1 pt)*
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (unicità della coppia `(IdUtente, Tema)` in `Sottoscrizione`).
   - **Motivazione:** nello schema `Sottoscrizione` non ha chiave primaria sottolineata; imporre `PRIMARY KEY (IdUtente, Tema)` (o `UNIQUE (IdUtente, Tema)`) garantisce l'unicità di ogni sottoscrizione utente–tema.
   ```sql
   ALTER TABLE Sottoscrizione
   ADD CONSTRAINT pk_sottoscrizione PRIMARY KEY (IdUtente, Tema);
   ```

---

### Esercizio 04 *(6 punti)* — Trigger di invio notifiche

> **Traccia:** Quando viene inserita una nuova riga in `Presenza`, invia una notifica (inserendo righe in `Notifica`) a tutti gli utenti interessati al tema collegato (`Sottoscrizione`) e a tutti gli amici dell'autore del post (`Amici`).

#### Ragionamento
- Usiamo **`AFTER INSERT ON Presenza FOR EACH ROW`**.
- Recuperiamo l'`Autore` del post da `Post` tramite `:NEW.IdPost`.
- Costruiamo l'insieme dei destinatari unendo con `UNION` (che elimina automaticamente i duplicati tra chi è contemporaneamente amico e sottoscritto!):
  1. gli utenti sottoscritti a `:NEW.Tema` in `Sottoscrizione`;
  2. gli amici di `v_autore` trattando la tabella `Amici(IdUtente1, IdUtente2)` in modo **simmetrico** (sia `IdUtente1 = v_autore` sia `IdUtente2 = v_autore`).
- Escludiamo l'autore stesso (`U.IdUtente <> v_autore`) ed evitiamo notifiche duplicate sullo stesso post (`AND NOT EXISTS (...)`) qualora al post vengano associati più temi in `Presenza`.
- Per `Data` e `Ora` usiamo `SYSDATE` e `SYSTIMESTAMP` in Oracle standard senza `TO_CHAR` *(nota: negli appunti della soluzione della docente `inviaNotifichePost` compare la notazione simbolica `SYSDATE, SYSTIME`, ma in Oracle reale `SYSTIME` non esiste e si usa `SYSTIMESTAMP` o `SYSDATE`)*.

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE TRIGGER trg_notifica_presenza_tema
AFTER INSERT ON Presenza
FOR EACH ROW
DECLARE
    v_autore Post.Autore%TYPE;
BEGIN
    -- Individua l'autore del post
    SELECT Autore
    INTO v_autore
    FROM Post
    WHERE IdPost = :NEW.IdPost;

    -- Inserisce una sola notifica per ogni utente interessato al tema o amico dell'autore
    INSERT INTO Notifica (IdPost, IdUtente, Data, Ora)
    SELECT :NEW.IdPost, U.IdUtente, SYSDATE, SYSTIMESTAMP
    FROM (
        SELECT S.IdUtente
        FROM Sottoscrizione S
        WHERE S.Tema = :NEW.Tema
        UNION
        SELECT A.IdUtente2 AS IdUtente
        FROM Amici A
        WHERE A.IdUtente1 = v_autore
        UNION
        SELECT A.IdUtente1 AS IdUtente
        FROM Amici A
        WHERE A.IdUtente2 = v_autore
    ) U
    WHERE U.IdUtente <> v_autore
      AND NOT EXISTS (
          SELECT 1
          FROM Notifica N
          WHERE N.IdPost = :NEW.IdPost
            AND N.IdUtente = U.IdUtente
      );
END;
```

---

### Esercizio 05 *(6 punti)* — Ristrutturazione Class Diagram UML e Schema Logico

#### Analisi del Diagramma Originale
- **Classi:** `User(+User_id, +nick, +dataN)`, `Action(+text, +date)`, `comment(+order)` *(iniziale minuscola)*, `Post` (nessun attributo).
- **Gerarchia:** `Action` ← `{Post, comment}`.
- **Associazioni:** ricorsiva su `User` (`* +ha_amici` — `* +amico_di`); `User (1, +di)` — `Action (*, +scrive)`; `Action (1, +di)` — `comment (0..*, +comm)`.

#### Processo di Ristrutturazione Motivato (Passi Ufficiali)
1. **Attributi composti, multivalore e ridondanze:** nessuno presente.
2. **Eliminazione della gerarchia `Action` ← `{Post, comment}`:**
   - Nel social ogni azione è o un `Post` oppure un `comment`, non entrambi → gerarchia **`{totale, disgiunta}`**.
   - **Scelta motivata — Strategia 2 (Accorpamento verso l'alto su `Action`):** `Post` non ha alcun attributo proprio e `comment` ha un solo attributo (`order`). Se usassimo la Strategia 1 (verso il basso), l'associazione `User — Action` si sdoppierebbe e soprattutto l'associazione `Action (1) — (0..*) comment` si spezzerebbe in due associazioni opzionali `0..1` (verso `Post` e ricorsiva su `comment`) con vincolo XOR! Accorpando verso l'alto in `Action`, otteniamo una sola classe con il discriminante `TipoAction` (`<<enumeration>> {Post, Comment}`), il solo attributo opzionale `order (0,1)` e una **singola associazione ricorsiva** `0..1 — 0..*` su `Action`. Tutti i vincoli residui della gerarchia diventano un semplice **`CHECK` di ennupla** su `Action`!
   - **Vincoli residui obbligatori:**
     - *Totalità e disgiunzione (Dominio):* `TipoAction NOT NULL CHECK (TipoAction IN ('Post', 'Comment'))`.
     - *Coerenza attributi e associazione (Ennupla):* se `TipoAction = 'Post'`, allora `order IS NULL` e `IdActionPadre IS NULL`; se `TipoAction = 'Comment'`, allora `order IS NOT NULL`, `IdActionPadre IS NOT NULL` e `IdActionPadre <> IdAction`.
     - *Unicità ordine commenti (Intrarelazionale):* `UNIQUE (IdActionPadre, order)` (tra i commenti di una stessa azione).
3. **Scelta degli identificatori primari:**
   - `User`: `User_id` (naturale).
   - `Action`: non possiede un identificatore naturale (testo e data possono ripetersi) → introduciamo in ristrutturazione la **chiave surrogata `IdAction`** (Lezione 10, sl. 7).

#### Schema Concettuale Ristrutturato (Mermaid)
```mermaid
classDiagram
    class TipoAction {
        <<enumeration>>
        Post
        Comment
    }

    class User {
        +User_id
        +nick
        +dataN
    }

    class Action {
        +IdAction
        +text
        +date
        +TipoAction
        +order (0,1)
    }

    User "*" -- "*" User : ha_amici / amico_di
    User "1" -- "*" Action : scrive / di
    Action "0..1" -- "0..*" Action : di / comm
```

#### Schema Logico Relazionale
- `User(`<u>`User_id`</u>`, nick, dataN)`
- `Amicizia(`<u>`User_id1, User_id2`</u>`)` *(traduzione della ricorsiva `M:N` su `User`)*
  - **FK:** `User_id1 → User.User_id`; `User_id2 → User.User_id`
  - **Vincolo consigliato (Ennupla):** `CHECK (User_id1 <> User_id2)`
- `Action(`<u>`IdAction`</u>`, text, date, TipoAction, order, User_id, IdActionPadre)`
  - *(Nota DDL: in SQL reale `order` e `date` sono parole riservate e andranno rinominate es. `ordine` e `data_action`.)*
  - **FK:** `User_id → User.User_id` (`NOT NULL`); `IdActionPadre → Action.IdAction` (`NULLABLE`)
  - **Vincoli residui:**
    - `TipoAction NOT NULL CHECK (TipoAction IN ('Post', 'Comment'))`
    - `CHECK ((TipoAction = 'Post' AND order IS NULL AND IdActionPadre IS NULL) OR (TipoAction = 'Comment' AND order IS NOT NULL AND IdActionPadre IS NOT NULL AND IdActionPadre <> IdAction))`
    - `UNIQUE (IdActionPadre, order)` *(tra le righe di tipo `'Comment'`)*

---

### Esercizio 06 *(6 punti)* — Procedura SQL Dinamico: al più 100 post con almeno una parola chiave

> **Traccia:** Usando **SQL dinamico** si scriva una **procedura** che riceve in ingresso una stringa di parole chiave separate da `'@'` e restituisce una stringa con gli identificativi di **al più 100 post** che contengono **almeno una** parola chiave tra quelle nella stringa.

#### Ragionamento
- È richiesta esplicitamente una **`PROCEDURE`** → restituiamo il risultato tramite parametro **`OUT`**.
- *"Almeno una parola chiave"* si traduce concatenando dinamicamente condizioni `LOWER(Testo) LIKE '%parola%'` con l'operatore **`OR`**.
- **Vincolo anti-AI fondamentale ("al più 100 post"):** non si usano `ROWNUM`, `LIMIT` né `FETCH FIRST` (tutti assenti dal programma)! Il limite di 100 risultati si garantisce nel modo più pulito ed elegante tramite un **contatore `v_count`** all'interno del ciclo `LOOP/FETCH` su `SYS_REFCURSOR`, uscendo immediatamente quando `v_count = 100`.

#### Soluzione Oracle PL/SQL
```sql
CREATE OR REPLACE PROCEDURE cerca_post_parole_chiave (
    p_parole    IN  VARCHAR2,
    p_risultato OUT VARCHAR2
)
IS
    v_cur     SYS_REFCURSOR;
    v_query   VARCHAR2(32767) := 'SELECT IdPost FROM Post';
    v_from    INTEGER := 1;
    v_pos     INTEGER;
    v_parola  VARCHAR2(200);
    v_primo   BOOLEAN := TRUE;
    v_idpost  Post.IdPost%TYPE;
    v_count   INTEGER := 0;
    v_out     VARCHAR2(32767) := '';
BEGIN
    p_risultato := '';

    IF p_parole IS NULL OR LENGTH(TRIM(p_parole)) = 0 THEN
        RETURN;
    END IF;

    -- Parsing manuale delle parole chiave separate da '@'
    LOOP
        v_pos := INSTR(p_parole, '@', v_from);

        IF v_pos = 0 THEN
            v_parola := TRIM(SUBSTR(p_parole, v_from));
        ELSE
            v_parola := TRIM(SUBSTR(p_parole, v_from, v_pos - v_from));
        END IF;

        IF v_parola IS NOT NULL AND LENGTH(v_parola) > 0 THEN
            IF v_primo THEN
                v_query := v_query || ' WHERE ';
                v_primo := FALSE;
            ELSE
                v_query := v_query || ' OR ';
            END IF;

            v_query := v_query
                    || 'LOWER(Testo) LIKE ''%'
                    || LOWER(v_parola) || '%''';
        END IF;

        EXIT WHEN v_pos = 0;
        v_from := v_pos + 1;
    END LOOP;

    IF v_primo THEN
        RETURN;
    END IF;

    -- Esecuzione della query dinamica con arresto al 100° post
    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_idpost;
        EXIT WHEN v_cur%NOTFOUND;

        v_out := v_out || v_idpost || ',';
        v_count := v_count + 1;
        EXIT WHEN v_count = 100;
    END LOOP;
    CLOSE v_cur;

    p_risultato := RTRIM(v_out, ',');
END cerca_post_parole_chiave;
```

---

## 7. 10-11-2023 — Compito A

- **File sorgente:** `10-11-2023/A/1.jpg`, `2.jpg` — Prima Parte (4 esercizi, 32 punti: 8 + 8 + 8 + 8).
- **Schema relazionale:**
  - `UTENTE(`<u>`IdUtente`</u>`, NomeUtente, Banda_IN, Banda_OUT)`
  - `FILE(`<u>`IdFile`</u>`, NomeFile, Tipo, Dimensioni)`
  - `POSSIEDE(IdUtente, IdFile)`
  - `TRASFERIMENTO(IdPropr, IdRich, IdF, Banda, DataC, Completo)`
- **Dominio in sintesi:** `IdPropr` è chi invia (upload), `IdRich` è chi scarica (download), `IdF` è il file trasferito. Un trasferimento è **completato** se `Completo IS NOT NULL` (e in tal caso anche `DataC IS NOT NULL`), ed è **attivo** se `Completo IS NULL`.

---

### Esercizio 01 *(8 punti)* — Algebra Relazionale (senza conteggi)

> **Traccia:** Fornisce `NomeFile`, `Tipo` e `Dimensioni` di tutti i file **posseduti da un solo utente e da nessun altro**. **(Non si usino operazioni di conteggio.)**

#### Ragionamento
- *"Posseduti da esattamente un utente"* = *(posseduti da almeno 1 utente)* `\` *(posseduti da almeno 2 utenti diversi)*.
- **Attenzione critica:** bisogna partire da $\pi_{\text{IdFile}}(\text{POSSIEDE})$ e **non** da $\pi_{\text{IdFile}}(\text{FILE})$, altrimenti verrebbero inclusi anche i file posseduti da **0** utenti!
- Per individuare i file posseduti da almeno 2 utenti senza usare `ℱ`, eseguiamo un **self-join** su `POSSIEDE` con `IdFile = IdFile2 AND IdUtente <> IdUtente2`.

#### Espressione in Algebra Relazionale
1. Estraggo gli identificativi dei file posseduti da almeno un utente:
   $$\text{AlmenoUno} \leftarrow \pi_{\text{IdFile}}(\text{POSSIEDE})$$
2. Creo una copia rinominata di `POSSIEDE` per effettuare il self-join:
   $$P_2 \leftarrow \rho_{\text{IdUtente2, IdFile2} \leftarrow \text{IdUtente, IdFile}}(\text{POSSIEDE})$$
3. Estraggo i file posseduti da almeno due utenti distinti:
   $$\text{AlmenoDue} \leftarrow \pi_{\text{IdFile}}\bigl(\text{POSSIEDE} \bowtie_{\text{IdFile} = \text{IdFile2 AND IdUtente} \lt\gt \text{IdUtente2}} P_2\bigr)$$
4. Calcolo i file posseduti da esattamente un utente mediante differenza (entrambi su schema compatibile `(IdFile)`):
   $$\text{UnSoloUtente} \leftarrow \text{AlmenoUno} \setminus \text{AlmenoDue}$$
5. Recupero nome, tipo e dimensioni tramite natural join con `FILE` (unico attributo comune: `IdFile`):
   $$\text{Ris} \leftarrow \pi_{\text{NomeFile, Tipo, Dimensioni}}(\text{UnSoloUtente} \bowtie \text{FILE})$$

---

### Esercizio 02 *(8 punti)* — Vista SQL

> **Traccia:** Creare una **vista** che fornisca per **ogni utente**: banda in ingresso (`Banda_IN`), banda effettivamente impiegata da download attivi, banda in uscita (`Banda_OUT`), banda effettivamente impiegata da upload attivi, numero di download attivi e numero di upload attivi.

#### Ragionamento
- **Trappola #1 (prodotto cartesiano):** unire `UTENTE` contemporaneamente a due copie di `TRASFERIMENTO` (una per download e una per upload) nella stessa `SELECT` moltiplicherebbe le righe ($d \times u$), falsando sia `SUM(Banda)` sia `COUNT(*)`! Occorre quindi **separare** il calcolo dei download attivi e degli upload attivi in due viste d'appoggio.
- **Trappola #2 (utenti con 0 download o 0 upload attivi, senza `COALESCE`/`CASE WHEN`):** usando `UNION` tra il ramo con `GROUP BY` (utenti con almeno un trasferimento attivo) e il ramo `NOT EXISTS` che associa costanti `0, 0` agli utenti senza trasferimenti attivi, ogni utente compare esattamente una volta con **`0`** (e non `NULL`) anche in assenza di traffico attivo, in puro SQL ANSI standard del corso!

#### Soluzione SQL
```sql
-- 1) Trasferimenti attualmente attivi (Completo IS NULL)
CREATE VIEW TrasferimentiAttivi AS
SELECT IdPropr, IdRich, IdF, Banda
FROM TRASFERIMENTO
WHERE Completo IS NULL;

-- 2) Statistiche di download attivi per OGNI utente (IdRich = chi scarica)
CREATE VIEW DownloadAttivi (IdUtente, BandaDownload, NumDownload) AS
(
    SELECT T.IdRich, SUM(T.Banda), COUNT(*)
    FROM TrasferimentiAttivi AS T
    GROUP BY T.IdRich
)
UNION
(
    SELECT U.IdUtente, 0, 0
    FROM UTENTE AS U
    WHERE NOT EXISTS (
        SELECT 1
        FROM TrasferimentiAttivi AS T
        WHERE T.IdRich = U.IdUtente
    )
);

-- 3) Statistiche di upload attivi per OGNI utente (IdPropr = chi invia)
CREATE VIEW UploadAttivi (IdUtente, BandaUpload, NumUpload) AS
(
    SELECT T.IdPropr, SUM(T.Banda), COUNT(*)
    FROM TrasferimentiAttivi AS T
    GROUP BY T.IdPropr
)
UNION
(
    SELECT U.IdUtente, 0, 0
    FROM UTENTE AS U
    WHERE NOT EXISTS (
        SELECT 1
        FROM TrasferimentiAttivi AS T
        WHERE T.IdPropr = U.IdUtente
    )
);

-- 4) Vista riepilogativa finale richiesta dalla traccia
CREATE VIEW RiepilogoUtenti (
    IdUtente, Banda_IN, BandaDownload, Banda_OUT, BandaUpload, NumDownload, NumUpload
) AS
SELECT U.IdUtente,
       U.Banda_IN,
       D.BandaDownload,
       U.Banda_OUT,
       UP.BandaUpload,
       D.NumDownload,
       UP.NumUpload
FROM UTENTE AS U
     JOIN DownloadAttivi AS D ON U.IdUtente = D.IdUtente
     JOIN UploadAttivi AS UP ON U.IdUtente = UP.IdUtente;
```

---

### Esercizio 03 *(8 punti)* — Vincoli (tipologia e implementazione SQL)

1. ***"Un trasferimento non può far riferimento ad un proprietario inesistente."***
   - **Tipologia:** **Vincolo INTERRELAZIONALE** (vincolo di integrità referenziale tra `TRASFERIMENTO` e `UTENTE`).
   - **Motivazione:** garantito da una `FOREIGN KEY` su `TRASFERIMENTO(IdPropr)` verso `UTENTE(IdUtente)` (accompagnata da `NOT NULL` su `IdPropr` affinché il proprietario sia sempre specificato).
   ```sql
   ALTER TABLE TRASFERIMENTO
   ADD CONSTRAINT fk_trasf_propr
   FOREIGN KEY (IdPropr) REFERENCES UTENTE (IdUtente);
   ```

2. ***"In un trasferimento completo sia `DataC` che `Completo` devono essere diversi da null."***
   - **Tipologia:** **Vincolo di ENNUPLA** (coinvolge due attributi — `Completo` e `DataC` — della stessa riga di `TRASFERIMENTO`).
   - **Motivazione:** un trasferimento è completo se e solo se `Completo` e `DataC` sono entrambi valorizzati, mentre è attivo se sono entrambi nulli; si esprime con `CHECK` di tabella usando `IS NULL` / `IS NOT NULL` *(se si vuole codificare la sola implicazione `Completo IS NOT NULL ⇒ DataC IS NOT NULL`, la forma equivalente è `CHECK (Completo IS NULL OR DataC IS NOT NULL)`)*.
   ```sql
   ALTER TABLE TRASFERIMENTO
   ADD CONSTRAINT chk_trasf_completo
   CHECK (
       (Completo IS NULL AND DataC IS NULL)
       OR
       (Completo IS NOT NULL AND DataC IS NOT NULL)
   );
   ```

3. ***"Non possono esistere nella base di dati due file con lo stesso ID."***
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (unicità su righe diverse della tabella `FILE`).
   - **Motivazione:** si implementa con il vincolo di `PRIMARY KEY` su `IdFile` (che garantisce sia unicità sia `NOT NULL`).
   ```sql
   ALTER TABLE FILE
   ADD CONSTRAINT pk_file PRIMARY KEY (IdFile);
   ```

4. ***"Un utente non può possedere più volte lo stesso file."***
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (unicità della coppia `(IdUtente, IdFile)` nella tabella `POSSIEDE`).
   - **Motivazione:** poiché `POSSIEDE` nello schema non ha attributi sottolineati, dichiarare `(IdUtente, IdFile)` come `PRIMARY KEY` (o `UNIQUE`) impedisce qualsiasi coppia duplicata.
   ```sql
   ALTER TABLE POSSIEDE
   ADD CONSTRAINT pk_possiede PRIMARY KEY (IdUtente, IdFile);
   ```

---

### Esercizio 04 *(8 punti)* — Ristrutturazione Class Diagram UML e Schema Logico

> *Nota forense:* nel foglio stampato la frase introduttiva contiene un evidente refuso di copia-incolla da `14-06-2023` (*"che descrive gli elementi componenti un class diagram"*); il diagramma modella in realtà **Album, Picture, Categorie e Keywords** ed è **identico al 100%** sia a `10-11-2023 Compito C` Ex 04 sia a `22-06-2026` Ex 04 (incluso il refuso `+continene`).

#### Analisi del Diagramma Originale
- **Classi:** `Elemento(+nome, +descrizione)`, `Album` (nessun attributo), `Picture(+pathname)`, `Categoria(+nome)`, `Keywords(+parola)`.
- **Gerarchia:** `Elemento` ← `{Album, Picture}`.
- **Associazioni:**
  1. `Elemento (0..*, +contiene)` — `Album (0..1, +In)` *(pattern Composite)*
  2. `Picture (0..*, +InP)` — `Keywords (0..*, +HaK)`
  3. `Categoria (1..*, +Ha)` — `Keywords (1..*, +continene [sic])`
  4. Ricorsiva su `Categoria`: `(0..1, +Supcateg)` — `(0..*, +Sottcat.)`
  5. `Album (0..*, +DiAlbum)` — `Categoria (1, +Hacat)`

#### Processo di Ristrutturazione Motivato (Passi Ufficiali)
1. **Attributi composti e multivalore:** assenti.
2. **Analisi delle ridondanze:**
   - Il ciclo `Album — Categoria — Keywords — Picture — Album` **non è una ridondanza** (cfr. Lezione 10, sl. 10): la categoria assegnata a un album (`Hacat`) è semanticamente indipendente dalle singole parole chiave associate alle foto (`HaK`), che possono appartenere a categorie diverse. Tutte le associazioni vanno quindi mantenute.
3. **Eliminazione della gerarchia `Elemento` ← `{Album, Picture}`:**
   - Ogni elemento dell'archivio è necessariamente o un `Album` oppure una `Picture`, e mai entrambi → gerarchia **`{totale, disgiunta}`** (esattamente analoga al caso canonico `ELEMENTO ← FOLDER/FILE` della Lezione 9, sl. 13–14).
   - **Scelta motivata — Strategia 1 (Accorpamento verso il basso su `Album` e `Picture`):** pienamente applicabile perché la gerarchia è `{totale, disgiunta}`.
     - `Album` e `Picture` ereditano `nome` e `descrizione`; la superclasse `Elemento` viene eliminata.
     - L'associazione `Elemento (0..*, +contiene) — (0..1, +In) Album` si **sdoppia mantenendo invariate le cardinalità** (regola Lezione 9, sl. 13–14):
       1. associazione ricorsiva `Album (0..*, +contiene) — (0..1, +In) Album` (sotto-album in album);
       2. associazione `Picture (0..*, +contiene) — (0..1, +In) Album` (foto in album).
     - **Vantaggi decisivi rispetto alla Strategia 2 (verso l'alto) e Strategia 3 (`1 — 0..1`):** zero valori `NULL` spuri (`pathname` resta solo in `Picture`), nessuna necessità di `ASSERTION` per vietare alle `Picture` di contenere elementi o avere `Categoria` né per vietare agli `Album` di avere `Keywords`, e nessun vincolo residuo di totalità/disgiunzione da codificare!
4. **Scelta degli identificatori primari:**
   - `Album`: il solo `nome` non garantisce univocità globale (due album distinti in rami diversi possono avere lo stesso nome) → introduciamo in ristrutturazione la **chiave surrogata `IdAlbum`**.
   - `Picture`: `pathname` è univoco ma è una stringa potenzialmente molto lunga e scomoda da replicare nella tabella ponte con `Keywords` → introduciamo in ristrutturazione la **chiave surrogata `IdPicture`** (mantenendo `pathname` con vincolo `UNIQUE NOT NULL`, come insegnato a Lezione 10, sl. 7).
   - `Categoria`: `nome` (identificativo naturale; in alternativa `IdCategoria` se due sottocategorie di rami diversi potessero avere lo stesso nome).
   - `Keywords`: `parola` (identificativo naturale univoco).

#### Schema Concettuale Ristrutturato (Mermaid)
```mermaid
classDiagram
    class Album {
        +IdAlbum
        +nome
        +descrizione
    }

    class Picture {
        +IdPicture
        +nome
        +descrizione
        +pathname
    }

    class Categoria {
        +nome
    }

    class Keywords {
        +parola
    }

    Album "0..1" -- "0..*" Album : In / contiene
    Album "0..1" -- "0..*" Picture : In / contiene
    Album "0..*" -- "1" Categoria : DiAlbum / Hacat
    Categoria "0..1" -- "0..*" Categoria : Supcateg / Sottcat
    Picture "0..*" -- "0..*" Keywords : InP / HaK
    Categoria "1..*" -- "1..*" Keywords : Ha / continene
```

#### Schema Logico Relazionale
- `Categoria(`<u>`nome`</u>`, NomeSupCateg)`
  - **FK:** `NomeSupCateg → Categoria.nome` *(NULLABLE)*
  - **Vincolo residuo (Ennupla):** `CHECK (NomeSupCateg IS NULL OR NomeSupCateg <> nome)`
- `Album(`<u>`IdAlbum`</u>`, nome, descrizione, IdAlbumPadre, NomeCategoria)`
  - **FK:** `IdAlbumPadre → Album.IdAlbum` *(NULLABLE)*; `NomeCategoria → Categoria.nome` (`NOT NULL`)
  - **Vincolo residuo (Ennupla):** `CHECK (IdAlbumPadre IS NULL OR IdAlbumPadre <> IdAlbum)`
- `Picture(`<u>`IdPicture`</u>`, nome, descrizione, pathname, IdAlbum)`
  - **FK:** `IdAlbum → Album.IdAlbum` *(NULLABLE)*
  - **Vincolo residuo (Intrarelazionale):** `pathname NOT NULL UNIQUE`
- `Keywords(`<u>`parola`</u>`)`
- `Picture_Keywords(`<u>`IdPicture, parola`</u>`)` *(traduzione `M:N` `InP/HaK`)*
  - **FK:** `IdPicture → Picture.IdPicture`; `parola → Keywords.parola`
- `Categoria_Keywords(`<u>`NomeCategoria, parola`</u>`)` *(traduzione `M:N` `Ha/continene`)*
  - **FK:** `NomeCategoria → Categoria.nome`; `parola → Keywords.parola`
  - **Vincoli residui di partecipazione `1..*` (Assertion):**
    1. Ogni `Categoria` deve essere associata ad almeno una `Keywords` in `Categoria_Keywords`.
    2. Ogni `Keywords` deve essere associata ad almeno una `Categoria` in `Categoria_Keywords`.

---

## 8. 10-11-2023 — Compito C

- **File sorgente:** `10-11-2023/C/1.jpg`, `2.jpg` — Prima Parte (4 esercizi, 32 punti: 8 + 8 + 8 + 8).
- **Schema relazionale:** identico al Compito A (`UTENTE`, `FILE`, `POSSIEDE`, `TRASFERIMENTO`).
- **Relazione con il Compito A:** i problemi degli Esercizi 01 e 02 sono **speculari/invertiti** tra Algebra Relazionale e SQL; l'Esercizio 03 ripropone gli stessi 4 vincoli in ordine permutato; l'Esercizio 04 è identico al Compito A.

---

### Esercizio 01 *(8 punti)* — Algebra Relazionale *(inverso di Compito A Ex 02)*

> **Traccia:** Fornisca per **ogni utente**: banda in ingresso (`Banda_IN`), banda effettivamente impiegata da download attivi, banda in uscita (`Banda_OUT`), banda effettivamente impiegata da upload attivi, numero di download attivi e numero di upload attivi.

#### Ragionamento
- Filtriamo innanzitutto i soli trasferimenti attivi (`Completo IS NULL`).
- Per includere **tutti** gli utenti (anche quelli con 0 download o 0 upload attivi) ed evitare il prodotto cartesiano fra download e upload, eseguiamo **due `LEFT OUTER JOIN` (`⟕`) indipendenti** a partire da `UTENTE`, seguiti ciascuno da un raggruppamento `ℱ` su `(IdUtente)`.
- **Dettaglio critico su `COUNT` (Lezione 15, sl. 17):** usiamo **`COUNT(IdF)`** e **non** `COUNT(*)`! Per un utente senza trasferimenti attivi, il `LEFT OUTER JOIN` produce una riga con `IdF = NULL`: `COUNT(IdF)` restituisce correttamente **`0`** (perché i `NULL` contano `0`), mentre `COUNT(*)` restituirebbe erroneamente `1`!
- Infine eseguiamo il natural join tra `UTENTE`, `StatDown` e `StatUp` (unico attributo comune: `IdUtente`) e proiettiamo le colonne richieste.

#### Espressione in Algebra Relazionale
1. Seleziono i soli trasferimenti attualmente attivi:
   $$\text{TrasfAttivi} \leftarrow \sigma_{\text{Completo IS NULL}}(\text{TRASFERIMENTO})$$
2. Associo ogni utente ai suoi eventuali download attivi (`IdUtente = IdRich`) tramite Left Outer Join:
   $$\text{UtDown} \leftarrow \text{UTENTE} \mathbin{\text{⟕}}_{\text{IdUtente} = \text{IdRich}} \text{TrasfAttivi}$$
3. Calcolo banda totale e numero di download attivi per ciascun utente (usando `COUNT(IdF)` affinché i `NULL` contino `0`):
   $$\text{StatDown} \leftarrow \rho_{\text{StatDown(IdUtente, BandaDown, NumDown)}}\bigl((\text{IdUtente})\;\mathcal{F}_{\text{SUM(Banda), COUNT(IdF)}}(\text{UtDown})\bigr)$$
4. Associo ogni utente ai suoi eventuali upload attivi (`IdUtente = IdPropr`) tramite Left Outer Join:
   $$\text{UtUp} \leftarrow \text{UTENTE} \mathbin{\text{⟕}}_{\text{IdUtente} = \text{IdPropr}} \text{TrasfAttivi}$$
5. Calcolo banda totale e numero di upload attivi per ciascun utente:
   $$\text{StatUp} \leftarrow \rho_{\text{StatUp(IdUtente, BandaUp, NumUp)}}\bigl((\text{IdUtente})\;\mathcal{F}_{\text{SUM(Banda), COUNT(IdF)}}(\text{UtUp})\bigr)$$
6. Combino le statistiche con i dati di banda nominale dell'utente (natural join sull'unico attributo comune `IdUtente`) e proietto:
   $$\text{Ris} \leftarrow \pi_{\text{IdUtente, Banda\_IN, BandaDown, Banda\_OUT, BandaUp, NumDown, NumUp}}(\text{UTENTE} \bowtie \text{StatDown} \bowtie \text{StatUp})$$
   *(Nota: in Algebra Relazionale standard, `SUM(Banda)` per utenti privi di trasferimenti attivi risulta `NULL`, mentre `COUNT(IdF)` vale esattamente `0`.)*

---

### Esercizio 02 *(8 punti)* — Interrogazione SQL *(inverso di Compito A Ex 01, senza conteggi)*

> **Traccia:** Fornisca `NomeFile`, `Tipo` e `Dimensioni` di tutti i file **posseduti da un solo utente** **(non si usino operazioni di conteggio)**.

#### Ragionamento
- Senza usare `COUNT`, un file è posseduto da esattamente un utente se e solo se:
  1. compare almeno una volta in `POSSIEDE` (garantito dall'`INNER JOIN` con `POSSIEDE AS P1`, che scarta i file con 0 possessori);
  2. **non esiste** in `POSSIEDE AS P2` alcuna altra riga per lo stesso file riferita a un utente diverso (`P2.IdUtente <> P1.IdUtente`).
- Inseriamo `DISTINCT` per cautela qualora `POSSIEDE` non disponga ancora di vincolo di chiave primaria.

#### Soluzione SQL
```sql
SELECT DISTINCT F.NomeFile, F.Tipo, F.Dimensioni
FROM FILE AS F
     JOIN POSSIEDE AS P1 ON F.IdFile = P1.IdFile
WHERE NOT EXISTS (
    SELECT 1
    FROM POSSIEDE AS P2
    WHERE P2.IdFile = P1.IdFile
      AND P2.IdUtente <> P1.IdUtente
);
```

---

### Esercizio 03 *(8 punti)* — Vincoli *(ordine permutato rispetto al Compito A)*

1. ***"In un trasferimento completo sia `DataC` che `Completo` devono essere diversi da null."***
   - **Tipologia:** **Vincolo di ENNUPLA** (confronta `Completo` e `DataC` nella stessa riga di `TRASFERIMENTO`).
   ```sql
   ALTER TABLE TRASFERIMENTO
   ADD CONSTRAINT chk_trasf_completo
   CHECK (
       (Completo IS NULL AND DataC IS NULL)
       OR
       (Completo IS NOT NULL AND DataC IS NOT NULL)
   );
   ```

2. ***"Un trasferimento non può far riferimento ad un proprietario inesistente."***
   - **Tipologia:** **Vincolo INTERRELAZIONALE** (integrità referenziale tra `TRASFERIMENTO` e `UTENTE`).
   ```sql
   ALTER TABLE TRASFERIMENTO
   ADD CONSTRAINT fk_trasf_propr
   FOREIGN KEY (IdPropr) REFERENCES UTENTE (IdUtente);
   ```

3. ***"Un utente non può possedere più volte lo stesso file."***
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (unicità della coppia `(IdUtente, IdFile)` in `POSSIEDE`).
   ```sql
   ALTER TABLE POSSIEDE
   ADD CONSTRAINT pk_possiede PRIMARY KEY (IdUtente, IdFile);
   ```

4. ***"Non possono esistere nella base di dati due file con lo stesso ID."***
   - **Tipologia:** **Vincolo INTRARELAZIONALE** (unicità di `IdFile` nella tabella `FILE`).
   ```sql
   ALTER TABLE FILE
   ADD CONSTRAINT pk_file PRIMARY KEY (IdFile);
   ```

---

### Esercizio 04 *(8 punti)* — Ristrutturazione Class Diagram UML e Schema Logico

Il diagramma UML e la richiesta sono **identici al 100%** all'[Esercizio 04 del Compito A (`10-11-2023`)](#esercizio-04-8-punti--ristrutturazione-class-diagram-uml-e-schema-logico-2) (inclusi il refuso testuale *"elementi componenti un class diagram"* e il ruolo `+continene`).

- **Sintesi delle scelte (dettaglio completo e diagramma Mermaid nella sezione 7, Ex 04):**
  - Gerarchia `{totale, disgiunta}` `Elemento ← {Album, Picture}` eliminata con **Strategia 1 (Accorpamento verso il basso)**, sdoppiando `Elemento (0..*) — (0..1) Album` in due associazioni con cardinalità invariate (`Album 0..* — 0..1 Album` e `Picture 0..* — 0..1 Album`).
  - Ciclo `Album — Categoria — Keywords — Picture — Album` mantenuto perché non ridondante.
  - Introduzione delle chiavi surrogate `IdAlbum` e `IdPicture` (con `pathname NOT NULL UNIQUE`).
- **Schema Logico risultante:**
  - `Categoria(`<u>`nome`</u>`, NomeSupCateg)` *(FK: `NomeSupCateg → Categoria.nome`)*
  - `Album(`<u>`IdAlbum`</u>`, nome, descrizione, IdAlbumPadre, NomeCategoria)` *(FK: `IdAlbumPadre → Album.IdAlbum`, `NomeCategoria → Categoria.nome NOT NULL`)*
  - `Picture(`<u>`IdPicture`</u>`, nome, descrizione, pathname, IdAlbum)` *(FK: `IdAlbum → Album.IdAlbum`; `pathname NOT NULL UNIQUE`)*
  - `Keywords(`<u>`parola`</u>`)`
  - `Picture_Keywords(`<u>`IdPicture, parola`</u>`)` *(FK verso `Picture` e `Keywords`)*
  - `Categoria_Keywords(`<u>`NomeCategoria, parola`</u>`)` *(FK verso `Categoria` e `Keywords` + due `ASSERTION` di partecipazione totale `1..*` su entrambi i lati)*
