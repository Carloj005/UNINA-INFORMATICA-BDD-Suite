# Playbook Operativo — Esercizio 5: Trigger in Oracle PL/SQL

**Corso:** Basi di Dati I (Prof. Mara Sangiovanni — UNINA, DIETI)  
**Peso medio allo scritto:** **6–12 punti** (alcuni appelli contengono **due trigger** nello stesso esercizio, es. `19-01-2023` Ex 5, `09-01-2024` Ex 5, oppure due esercizi distinti `22-06-2026` Ex 5 + Ex 6 per **19 punti totali**!).

---

## 1. Modello ECA e Sintassi Oracle PL/SQL Esatta (Lezione 19)

Un **trigger** è una procedura attivata automaticamente dal DBMS al verificarsi di specifici eventi di modifica sui dati, basata sul **modello ECA**:
- **Evento (E)**: `INSERT`, `UPDATE`, `DELETE` (su una tabella o vista).
- **Condizione (C)**: clausola opzionale `WHEN (...)` che filtra quando eseguire l'azione.
- **Azione (A)**: blocco transazionale `BEGIN ... END;` (o esegue tutto o il DBMS effettua `ROLLBACK`).

*(Trigger "impliciti" già gestiti dal DBMS: `PK`, `UNIQUE`, `FK`, `ON DELETE CASCADE`, `ON UPDATE`.)*

### 1.1 I 4 Parametri Progettuali (Lez. 19, slide 13)
1. **Quale evento** scatena la reazione? (`INSERT` / `UPDATE [OF col]` / `DELETE`)
2. **Quando** scatenarla? (`BEFORE` / `AFTER` / `INSTEAD OF`)
3. **Condizione di filtraggio** (`WHEN (...)` — opzionale)
4. **Granularità**: per singola riga (**`FOR EACH ROW`**, dà accesso a `NEW` e `OLD`) oppure a livello di comando (**omettendo `FOR EACH ROW`**, scatta una volta sola per l'intero statement e `NEW`/`OLD` **non** sono disponibili).

### 1.2 Sintassi da Slide vs Sintassi Oracle Pulita (e Coerenza Assoluta!)

Nel materiale del corso esistono piccole differenze formali tra la notazione abbreviata delle slide di `Lezione 19` e la sintassi Oracle compilabile riportata negli appunti ufficiali (`2023_DBS1_NOTE` §12.2.1):

| Elemento | Notazione informale nelle Slide (Lez. 19) | **Sintassi Oracle pulita consigliata all'esame** |
|---|---|---|
| Clausola `UPDATE` su colonna | `UPDATE ON Tabella OF Colonna` | **`UPDATE OF Colonna ON Tabella`** |
| Intestazione | `CREATE TRIGGER nome` | **`CREATE OR REPLACE TRIGGER nome`** |
| Riferimenti a riga corrente | `NEW.col` / `OLD.col` ovunque | **`NEW.col` / `OLD.col` nella `WHEN (...)`** (senza `:`), **`:NEW.col` / `:OLD.col` nel corpo `BEGIN ... END;`** |
| Dichiarazione variabili | *(talvolta omessa o `BEGIN DECLARE` per refuso)* | **`DECLARE` PRIMA di `BEGIN`** (MAI `BEGIN DECLARE`!) |
| Clausola `WHEN` | `WHEN cond` | **`WHEN (cond)`** (tra parentesi tonde!) |
| Statement-level | omettere `FOR EACH ROW` | **omettere `FOR EACH ROW`** *(NON scrivere `FOR EACH STATEMENT`, che è PostgreSQL!)* |

**Scheletro Oracle PL/SQL standard del corso (da usare sempre all'esame):**
```sql
CREATE OR REPLACE TRIGGER nome_trigger
BEFORE INSERT ON NomeTabella              -- oppure AFTER / UPDATE OF col ON NomeTabella / DELETE
FOR EACH ROW
WHEN (NEW.colonna = 'VALORE')             -- opzionale: qui SENZA i due punti ":"
DECLARE
  v_var   NomeTabella.Colonna%TYPE;       -- opzionale: solo se servono variabili o cursori
  v_cnt   INTEGER := 0;
BEGIN
  -- Nel corpo si usa :NEW.col e :OLD.col
  ...
END;
```

**Comandi DDL di gestione trigger (Lez. 19, slide 23):**
- Eliminazione: `DROP TRIGGER nome_trigger;`
- Disabilitazione/abilitazione: `ALTER TRIGGER nome_trigger DISABLE;` / `ENABLE;` *(nelle slide anche `SET DISABLED/ENABLED`)*
- Modifica/sovrascrittura: `CREATE OR REPLACE TRIGGER ...`

> **⛔ REGOLA DI COERENZA ASSOLUTA — MAI MISCHIARE ORACLE E POSTGRESQL!**
> Il corso insegna i trigger in **Oracle PL/SQL** (blocco unico `CREATE OR REPLACE TRIGGER ... BEGIN ... END;`). Non mescolare MAI costrutti PostgreSQL (`PL/pgSQL`) visti in laboratorio o in vecchi appunti studenteschi (come le correzioni manoscritte di `22-12-2022/B`):
> - **NO** `CREATE FUNCTION ... RETURNS TRIGGER AS $$ ... $$ LANGUAGE plpgsql;`
> - **NO** `EXECUTE FUNCTION ...()` / `EXECUTE PROCEDURE ...()`
> - **NO** `RETURN NEW;` alla fine del trigger
> - **NO** `RAISE EXCEPTION` / `RAISE NOTICE` (in Oracle si usa `RAISE_APPLICATION_ERROR` e `DBMS_OUTPUT.PUT_LINE`)
> - **NO** `TG_OP = 'INSERT'` (in Oracle i predicati sono `INSERTING`, `UPDATING`, `DELETING`)
> - **NO** `EXIT WHEN NOT FOUND;` (in Oracle è `EXIT WHEN cur%NOTFOUND;`)
> - **NO** `FOR EACH STATEMENT`

---

## 2. Tabella Decisionale: `BEFORE` vs `AFTER` vs `INSTEAD OF`

| Quando | Quando usarlo obbligatoriamente | Casi d'esame reali |
|---|---|---|
| **`BEFORE`** *(+ `FOR EACH ROW`)* | 1. Devi **modificare o correggere un attributo della riga in arrivo** (`:NEW.col := ...`) prima che venga salvata.<br>2. Devi **validare i dati e bloccare** l'operazione con errore prima della scrittura.<br>3. Devi fare **sia** validazione/update su altre tabelle **sia** modifica di `:NEW.col` nello stesso trigger! | - `22-06-2026` Ex 5 (blocco autonomia drone)<br>- `22-06-2026` Ex 6 (controllo sensori → imposta `:NEW.DataOraInizio` e `:NEW.Stato`)<br>- `21-01-2026` Ex 5 (se mancano scorte risetta `:NEW.Completo := 'N'`, altrimenti aggiorna `DEPOSITO`)<br>- `23-04-2024` Ex 4 (sovrapposizione pagine → modifica `:NEW.pagI`, `:NEW.pagF`)<br>- `09-07-2024` Ex 4 (controllo 180 CFU e 50 INF/01)<br>- `09-01-2024` Ex 5a/5b (controllo esiti + chiusura ricovero precedente)<br>- `15-01-2025` Ex 4 (controllo `tipoPiatto` duplicato + aggiorna prezzo menu) |
| **`AFTER`** *(+ `FOR EACH ROW`)* | Devi **propagare `INSERT`, `UPDATE` o `DELETE` su altre tabelle** dopo che l'evento è avvenuto (o quando serve che la nuova riga sia già presente nella tabella durante le query del trigger!). | - `13-09-2023` Ex 4 (`Presenza` → `INSERT INTO Notifica`)<br>- `19-01-2023` Ex 5a/5b (`PRESTITO` → `DELETE FROM PRENOTAZIONE`)<br>- `14-06-2023` Ex 3.4 (`PERSONA.DataM` → chiude `RESIDENZA.DataF`)<br>- `22-12-2022/A` Ex 1 (`MOSSA` → `ELIMINATO` + `TAB`)<br>- `22-12-2022/B` Ex 1 (`COPERTURAM` → `COPERTURAC`: serve che la nuova copertura sia già in `COPERTURAM`!) |
| **`INSTEAD OF`** *(+ `FOR EACH ROW`)* | **SOLO PER LE `VIEW`!** Sostituisce `INSERT`/`UPDATE`/`DELETE` su una vista non aggiornabile automaticamente (una vista supporta automatic update solo se ha la PK, è su 1 sola tabella e contiene tutti gli attributi `NOT NULL`). | - `Lezione 19`, pp. 29–35 (`mod_completa` con `IF INSERTING THEN ... ELSIF UPDATING THEN ... ELSIF DELETING THEN ... END IF;`). |

---

## 3. Bloccare un'Operazione in Errore vs Ripristinare un Valore

### 3.1 Bloccare con Errore (provoca `ROLLBACK` automatico)
1. **Metodo consigliato (semplice, pulito, ufficiale Lez. 22 p. 15):**
   ```sql
   RAISE_APPLICATION_ERROR(-20001, 'Messaggio di errore chiaro e descrittivo');
   ```
   - Il codice numerico utente deve appartenere all'intervallo **`-20999` .. `-20000`** (es. `-20001`, `-20002`, `-20500`).
   - Interrompe immediatamente il trigger e fa fallire l'operazione DML scatenante.
2. **Alternativa con eccezione utente (Lez. 22, p. 16):**
   ```sql
   DECLARE
     e_errore EXCEPTION;
     PRAGMA EXCEPTION_INIT(e_errore, -20001);
   BEGIN
     IF ... THEN
       RAISE e_errore;
     END IF;
   END;
   ```
   - **⚠️ ATTENZIONE**: se vuoi bloccare l'operazione, **NON catturare `e_errore` in un blocco `EXCEPTION` interno che la "mangia"** senza rilanciarla!

### 3.2 Ripristinare / Correggere il Valore (SENZA errore)
Quando la traccia chiede espressamente di *«riportare l'attributo al valore precedente»* (es. `21-01-2026` Ex 5: *«il valore dell'attributo Completo viene riaggiornato a 'N'»*) oppure di *«inserire il nuovo articolo in coda agli altri»* (`23-04-2024` Ex 4):
- Usa **`BEFORE ... FOR EACH ROW`** e assegna direttamente **`:NEW.colonna := ...;`** (senza lanciare eccezioni!).

---

## 4. AVVISO ANTI-AI CRUCIALISSIMO (Mutating Table e Funzioni Data)

### 4.1 Mutating Table NON esiste nel programma!
Nei materiali del corso (`Lezione 19–24` e appunti ufficiali), l'errore di *mutating table* (`ORA-04091`) **non viene mai nominato (0 occorrenze)**. Anzi, nella `Lezione 19` (pp. 18 e 21) la docente stessa scrive `UPDATE Nodo` dentro un trigger `AFTER UPDATE ON Nodo FOR EACH ROW` (per la propagazione su albero) e `UPDATE Tabella` dentro `AFTER UPDATE ON Tabella FOR EACH ROW` (per mostrare il **loop infinito**)!

- **⛔ DIVIETO ASSOLUTO ANTI-AI:**
  - **MAI** scrivere `COMPOUND TRIGGER` (`BEFORE STATEMENT`, `AFTER EACH ROW`, `AFTER STATEMENT`).
  - **MAI** scrivere `PRAGMA AUTONOMOUS_TRANSACTION`.
  - **MAI** inventare package o collezioni PL/SQL (`TYPE ... IS TABLE OF`) per aggirare mutating table.
- **Regola pratica:** per interrogare la stessa tabella su cui scatta il trigger (es. `23-04-2024` Ex 4 su `ARTICOLO`, `09-01-2024` Ex 5b su `RICOVERO`, `22-06-2026` Ex 6 su `MISSIONE`), scrivi normalmente la `SELECT` dentro il trigger `BEFORE ... FOR EACH ROW`. Per modificare la riga corrente, usa sempre `:NEW.col := ...;` in `BEFORE` (evitando così anche loop infiniti!).

### 4.2 Funzioni Data: `SYSDATE` vs `SYSDATETIME()`
- **Default ufficiale del corso:** **`SYSDATE`** (confermata in `Lez. 22` p. 15 con `ADD_MONTHS(SYSDATE, -12 * 18)` e negli esercizi trigger della prof). *(Nota: in `Esercizi Bdd.pdf` p. 87 compare `SYSTIME` per tabelle con `Data, Ora` separati, ma in Oracle reale per l'ora si usa `TO_CHAR(SYSDATE, 'HH24:MI:SS')` oppure `SYSDATE`; non usare mai `NOW()` o `CURRENT_DATE` in Oracle).*
- **`SYSDATETIME()`:** **NON** è una funzione Oracle standard (appartiene a SQL Server). Usala **ESCLUSIVAMENTE quando la traccia d'esame lo ordina in modo espresso**, come accade in **`22-06-2026` Ex 6** (*«imposta DataOraInizio alla data e ora corrente, utilizzando la funzione `SYSDATETIME()`»*). In tutti gli altri casi usa **`SYSDATE`**.

---

## 5. I 6 Pattern di Trigger Usciti negli Esami (2022–2026)

Ogni trigger comparso negli appelli 2022–2026 rientra esattamente in uno di questi 6 pattern.

---

### Pattern 1 — Validazione e Blocco Semplice (`BEFORE INSERT` + `SELECT INTO` + `RAISE_APPLICATION_ERROR`)
**Appelli reali:** `22-06-2026` Ex 5 (autonomia drone su missione URGENTE), `09-07-2024` Ex 4 (180 CFU totali e 50 CFU in `INF/01` all'inserimento di una laurea).

#### Scheletro pronto
```sql
CREATE OR REPLACE TRIGGER trg_valida_semplice
BEFORE INSERT ON TabellaTarget
FOR EACH ROW
WHEN (NEW.Condizione = 'VALORE') -- opzionale
DECLARE
  v_valore TabellaRif.Colonna%TYPE;
BEGIN
  SELECT Colonna
  INTO v_valore
  FROM TabellaRif
  WHERE PK = :NEW.FK;

  IF <condizione_violata> THEN
    RAISE_APPLICATION_ERROR(-20001, 'Motivazione chiara del blocco');
  END IF;
END;
```

#### Esempio reale A — `22-06-2026` Ex 5 (Drone per missione URGENTE)
```sql
CREATE OR REPLACE TRIGGER trg_check_drone_urgente
BEFORE INSERT ON MISSIONE
FOR EACH ROW
WHEN (NEW.Priorità = 'URGENTE')
DECLARE
  v_stato      DRONE.StatoOperativo%TYPE;
  v_autonomia  DRONE.AutonomiaMinuti%TYPE;
BEGIN
  SELECT StatoOperativo, AutonomiaMinuti
  INTO v_stato, v_autonomia
  FROM DRONE
  WHERE IdDrone = :NEW.IdDrone;

  IF v_stato <> 'DISPONIBILE' OR NVL(v_autonomia, 0) < 30 THEN
    RAISE_APPLICATION_ERROR(-20001,
      'Drone non disponibile o con autonomia inferiore a 30 minuti per missione URGENTE.');
  END IF;
END;
```

#### Esempio reale B — `09-07-2024` Ex 4 (Laurea: almeno 180 CFU totali + 50 CFU in `INF/01`)
```sql
CREATE OR REPLACE TRIGGER trg_check_cfu_laurea
BEFORE INSERT ON LAUREA
FOR EACH ROW
DECLARE
  v_cfu_esami  INTEGER := 0;
  v_cfu_inf    INTEGER := 0;
BEGIN
  SELECT NVL(SUM(I.CFU), 0)
  INTO v_cfu_esami
  FROM ESAMI E JOIN INSEGNAMENTO I ON E.CodIns = I.CodIns
  WHERE E.Matr = :NEW.Matr;

  SELECT NVL(SUM(I.CFU), 0)
  INTO v_cfu_inf
  FROM ESAMI E JOIN INSEGNAMENTO I ON E.CodIns = I.CodIns
  WHERE E.Matr = :NEW.Matr
    AND I.SSD = 'INF/01';

  IF (v_cfu_esami + NVL(:NEW.CFU, 0)) < 180 OR v_cfu_inf < 50 THEN
    RAISE_APPLICATION_ERROR(-20001,
      'Requisiti CFU non soddisfatti (minimo 180 CFU totali e 50 CFU in INF/01).');
  END IF;
END;
```
> *Trucco anti-NULL*: `SUM(...)` su 0 righe restituisce `NULL` (non solleva `NO_DATA_FOUND`), quindi wrappare **sempre** con `NVL(SUM(...), 0)`!

---

### Pattern 2 — Validazione Universale ("TUTTI soddisfatti") con o senza Elenco Mancanti
**Appelli reali:** `09-01-2024` Ex 5a (tutti gli accertamenti di un ricovero devono avere `Esito`), `22-06-2026` Ex 6 parte 1 (tutti i sensori richiesti installati sul drone, elencando i mancanti), `21-01-2026` Ex 5 parte 1 (tutti gli articoli dell'ordinativo hanno scorta sufficiente).

**Trucco universale per il "TUTTI":** non contare quanti soddisfano la proprietà; **conta i controesempi** (quanti *NON* la soddisfano)! Se `v_violazioni > 0`, il "TUTTI" è fallito. Per elencare gli elementi mancanti, scorri esattamente i controesempi con un `FOR rec IN (SELECT ...) LOOP`!

#### Esempio reale — `09-01-2024` Ex 5a (Chiusura ricovero: tutti gli accertamenti devono avere esito)
```sql
CREATE OR REPLACE TRIGGER trg_chiusura_ricovero
BEFORE UPDATE OF DataF ON RICOVERO
FOR EACH ROW
WHEN (OLD.DataF IS NULL AND NEW.DataF IS NOT NULL)
DECLARE
  v_senza_esito INTEGER := 0;
BEGIN
  SELECT COUNT(*)
  INTO v_senza_esito
  FROM ACCERTAMENTO_EFFETTUATO
  WHERE CodiceR = :NEW.CodiceR
    AND Esito IS NULL;

  IF v_senza_esito > 0 THEN
    RAISE_APPLICATION_ERROR(-20001,
      'Impossibile chiudere il ricovero: esistono accertamenti senza esito.');
  END IF;
END;
```

---

### Pattern 3 — Correzione Automatica / Fallback su `:NEW` (`BEFORE INSERT/UPDATE`)
**Appelli reali:** `21-01-2026` Ex 5 (`Completo` `'N'→'S'` riaggiornato a `'N'` se mancano scorte, altrimenti scala `DEPOSITO`), `23-04-2024` Ex 4 (sovrapposizione pagine articolo → sposta in coda), `15-01-2025` Ex 4 (menu fisso: blocca se stesso `tipoPiatto`, altrimenti somma il prezzo del piatto al menu).

#### Esempio reale A — `21-01-2026` Ex 5 (Controllo scorte + fallback `:NEW.Completo := 'N'` o scarico `DEPOSITO`)
```sql
CREATE OR REPLACE TRIGGER trg_completa_ordinativo
BEFORE UPDATE OF Completo ON ORDINATIVO
FOR EACH ROW
WHEN (OLD.Completo = 'N' AND NEW.Completo = 'S')
DECLARE
  v_insufficienti INTEGER := 0;
BEGIN
  -- Controllo controesempi: articoli nell'ordinativo assenti o con scorta insufficiente
  SELECT COUNT(*)
  INTO v_insufficienti
  FROM COMPORD C
  WHERE C.CodO = :NEW.CodO
    AND NOT EXISTS (
      SELECT 1
      FROM DEPOSITO D
      WHERE D.CodA = C.CodA
        AND D.Quantita >= C.Quantita
    );

  IF v_insufficienti > 0 THEN
    -- Fallback silenzioso richiesto dalla traccia: riporta Completo a 'N'
    :NEW.Completo := 'N';
  ELSE
    -- Aggiorna scorte e DataAgg per ogni articolo dell'ordinativo
    FOR rec IN (SELECT CodA, Quantita FROM COMPORD WHERE CodO = :NEW.CodO) LOOP
      UPDATE DEPOSITO
      SET Quantita = Quantita - rec.Quantita,
          DataAgg  = SYSDATE
      WHERE CodA = rec.CodA;
    END LOOP;
  END IF;
END;
```

#### Esempio reale B — `23-04-2024` Ex 4 (Sovrapposizione pagine articolo → sposta in coda)
```sql
CREATE OR REPLACE TRIGGER trg_pagine_articolo
BEFORE INSERT ON ARTICOLO
FOR EACH ROW
DECLARE
  v_sovrapp  INTEGER := 0;
  v_max_pag  INTEGER := 0;
  v_lung     INTEGER;
BEGIN
  -- Due intervalli [pagI, pagF] si sovrappongono se pagI <= NEW.pagF AND pagF >= NEW.pagI
  SELECT COUNT(*)
  INTO v_sovrapp
  FROM ARTICOLO
  WHERE ISSN = :NEW.ISSN
    AND Anno = :NEW.Anno
    AND pagI <= :NEW.pagF
    AND pagF >= :NEW.pagI;

  IF v_sovrapp > 0 THEN
    SELECT NVL(MAX(pagF), 0)
    INTO v_max_pag
    FROM ARTICOLO
    WHERE ISSN = :NEW.ISSN
      AND Anno = :NEW.Anno;

    v_lung := :NEW.pagF - :NEW.pagI;
    :NEW.pagI := v_max_pag + 1;
    :NEW.pagF := :NEW.pagI + v_lung;
  END IF;
END;
```

#### Esempio reale C — `15-01-2025` Ex 4 (Menu fisso: unicità `tipoPiatto` + aggiornamento prezzo)
```sql
CREATE OR REPLACE TRIGGER trg_piatto_menu_fisso
BEFORE INSERT ON COMP_MENU
FOR EACH ROW
DECLARE
  v_tipo_menu    MENU.tipoMenu%TYPE;
  v_tipo_piatto  PIATTO.tipoPiatto%TYPE;
  v_prezzo       PIATTO.prezzo%TYPE;
  v_duplicati    INTEGER := 0;
BEGIN
  SELECT tipoMenu
  INTO v_tipo_menu
  FROM MENU
  WHERE idMenu = :NEW.idMenu;

  IF v_tipo_menu = 'fisso' THEN
    SELECT tipoPiatto, prezzo
    INTO v_tipo_piatto, v_prezzo
    FROM PIATTO
    WHERE idPiatto = :NEW.idPiatto;

    SELECT COUNT(*)
    INTO v_duplicati
    FROM COMP_MENU C JOIN PIATTO P ON C.idPiatto = P.idPiatto
    WHERE C.idMenu = :NEW.idMenu
      AND P.tipoPiatto = v_tipo_piatto;

    IF v_duplicati > 0 THEN
      RAISE_APPLICATION_ERROR(-20001,
        'Nel menu fisso esiste gia un piatto con lo stesso tipoPiatto.');
    ELSE
      UPDATE MENU
      SET prezzo = NVL(prezzo, 0) + NVL(v_prezzo, 0)
      WHERE idMenu = :NEW.idMenu;
    END IF;
  END IF;
END;
```

---

### Pattern 4 — Propagazione / Notifiche / Cancellazioni su Altre Tabelle (`AFTER`)
**Appelli reali:** `13-09-2023` Ex 4 (`Presenza` → `Notifica` a sottoscrittori + amici; cfr. soluzione ufficiale `inviaNotifichePost` della docente in `Esercizi Bdd.pdf` p. 87), `19-01-2023` Ex 5a e 5b (cancellazione prenotazioni al sollecito / al prestito), `14-06-2023` Ex 3.4 (chiusura residenza alla data di morte).

#### Esempio reale A — `13-09-2023` Ex 4 (Notifiche a interessati al tema + amici dell'autore, senza duplicati)
```sql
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

  -- UNION elimina automaticamente eventuali duplicati (utente sia iscritto sia amico)
  INSERT INTO Notifica (IdPost, IdUtente, Data, Ora)
  SELECT :NEW.IdPost, Dest.IdUtente, SYSDATE, TO_CHAR(SYSDATE, 'HH24:MI:SS')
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
  ) Dest
  WHERE Dest.IdUtente <> v_autore
    AND NOT EXISTS (
      SELECT 1
      FROM Notifica N
      WHERE N.IdPost = :NEW.IdPost
        AND N.IdUtente = Dest.IdUtente
    );
END;
```
> *Nota*: nella soluzione manoscritta della docente `inviaNotifichePost` (`Esercizi Bdd.pdf` p. 87) il pattern usa proprio `INSERT INTO Notifica ... SELECT ... FROM Sottoscrizione ...`, con `SYSDATE` (e `SYSTIME` informale; in Oracle pulito usa `TO_CHAR(SYSDATE, 'HH24:MI:SS')` se `Ora` è stringa o `SYSDATE` se tipo data/ora).

#### Esempio reale B — `19-01-2023` Ex 5 (Due trigger sulla biblioteca)
```sql
-- Trigger 1: all'inserimento di DataSol, cancella tutte le prenotazioni dell'utente
CREATE OR REPLACE TRIGGER trg_sollecito_cancella_pren
AFTER UPDATE OF DataSol ON PRESTITO
FOR EACH ROW
WHEN (OLD.DataSol IS NULL AND NEW.DataSol IS NOT NULL)
BEGIN
  DELETE FROM PRENOTAZIONE
  WHERE Utente = :NEW.Utente;
END;

-- Trigger 2: all'inserimento di un prestito, rimuove eventuale prenotazione di quel libro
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
```

---

### Pattern 5 — Gestione Stato / Copertura / Tabellone (`INSERT` multiplo + `UPDATE`)
**Appelli reali:** `22-12-2022/A` Ex 1 (mossa su tabellone → `ELIMINATO` + copia caselle in `TAB`), `22-12-2022/B` Ex 1 (`COPERTURAM` → `UPDATE`/`INSERT` su `COPERTURAC`), `09-01-2024` Ex 5b (nuovo ricovero → chiude ricovero precedente se tutti gli esami hanno esito, altrimenti blocca).

#### Esempio reale A — `22-12-2022/A` Ex 1 (Aggiornamento tabellone alla mossa)
```sql
CREATE OR REPLACE TRIGGER trg_esegui_mossa
AFTER INSERT ON MOSSA
FOR EACH ROW
DECLARE
  v_pezzo_dest TAB.Pezzo%TYPE;
  v_trovato    INTEGER := 0;
BEGIN
  -- 1) Verifica se nella casella di destinazione (alla mossa precedente) c'è un pezzo
  SELECT COUNT(*)
  INTO v_trovato
  FROM TAB
  WHERE CodP = :NEW.CodP
    AND OrdMossa = :NEW.OrdMossa - 1
    AND X = :NEW.aX
    AND Y = :NEW.aY
    AND Pezzo IS NOT NULL;

  IF v_trovato > 0 THEN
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

  -- 2) Copia le caselle della mossa precedente aggiornando sorgente e destinazione
  FOR rec IN (
    SELECT Pezzo, X, Y
    FROM TAB
    WHERE CodP = :NEW.CodP
      AND OrdMossa = :NEW.OrdMossa - 1
  ) LOOP
    IF rec.X = :NEW.daX AND rec.Y = :NEW.daY THEN
      INSERT INTO TAB (CodP, OrdMossa, Pezzo, X, Y)
      VALUES (:NEW.CodP, :NEW.OrdMossa, NULL, rec.X, rec.Y);
    ELSIF rec.X = :NEW.aX AND rec.Y = :NEW.aY THEN
      INSERT INTO TAB (CodP, OrdMossa, Pezzo, X, Y)
      VALUES (:NEW.CodP, :NEW.OrdMossa, :NEW.Pezzo, rec.X, rec.Y);
    ELSE
      INSERT INTO TAB (CodP, OrdMossa, Pezzo, X, Y)
      VALUES (:NEW.CodP, :NEW.OrdMossa, rec.Pezzo, rec.X, rec.Y);
    END IF;
  END LOOP;
END;
```

#### Esempio reale B — `22-12-2022/B` Ex 1 (Copertura metodo → aggiornamento/inserimento copertura classe)
```sql
CREATE OR REPLACE TRIGGER trg_copertura_classe
AFTER INSERT ON COPERTURAM
FOR EACH ROW
DECLARE
  v_codc         METODO.CodC%TYPE;
  v_data         TESTEXEC.Data%TYPE;
  v_esiste_cop   INTEGER := 0;
  v_non_coperti  INTEGER := 0;
BEGIN
  SELECT CodC INTO v_codc FROM METODO WHERE CodM = :NEW.CodM;
  SELECT Data INTO v_data FROM TESTEXEC WHERE CodE = :NEW.CodE;

  SELECT COUNT(*)
  INTO v_esiste_cop
  FROM COPERTURAC
  WHERE CodC = v_codc;

  IF v_esiste_cop > 0 THEN
    UPDATE COPERTURAC
    SET Data = v_data
    WHERE CodC = v_codc;
  ELSE
    -- Conta i metodi della classe NON ancora coperti fino a v_data
    SELECT COUNT(*)
    INTO v_non_coperti
    FROM METODO M
    WHERE M.CodC = v_codc
      AND NOT EXISTS (
        SELECT 1
        FROM COPERTURAM CM JOIN TESTEXEC TE ON CM.CodE = TE.CodE
        WHERE CM.CodM = M.CodM
          AND TE.Data <= v_data
      );

    IF v_non_coperti = 0 THEN
      INSERT INTO COPERTURAC (CodC, Data)
      VALUES (v_codc, v_data);
    END IF;
  END IF;
END;
```

#### Esempio reale C — `09-01-2024` Ex 5b (Nuovo ricovero → chiusura automatico precedente o blocco)
```sql
CREATE OR REPLACE TRIGGER trg_nuovo_ricovero
BEFORE INSERT ON RICOVERO
FOR EACH ROW
DECLARE
  v_ric_aperti   INTEGER := 0;
  v_cod_prec     RICOVERO.CodiceR%TYPE;
  v_senza_esito  INTEGER := 0;
BEGIN
  SELECT COUNT(*)
  INTO v_ric_aperti
  FROM RICOVERO
  WHERE CF = :NEW.CF
    AND DataF IS NULL
    AND DataI <= :NEW.DataI;

  IF v_ric_aperti > 0 THEN
    SELECT CodiceR
    INTO v_cod_prec
    FROM RICOVERO
    WHERE CF = :NEW.CF
      AND DataF IS NULL
      AND DataI <= :NEW.DataI;

    SELECT COUNT(*)
    INTO v_senza_esito
    FROM ACCERTAMENTO_EFFETTUATO
    WHERE CodiceR = v_cod_prec
      AND Esito IS NULL;

    IF v_senza_esito = 0 THEN
      UPDATE RICOVERO
      SET DataF = :NEW.DataI
      WHERE CodiceR = v_cod_prec;
    ELSE
      RAISE_APPLICATION_ERROR(-20002,
        'Impossibile aprire un nuovo ricovero: il precedente ha esami senza esito.');
    END IF;
  END IF;
END;
```

---

### Pattern 6 — Doppio Controllo Sequenziale + `DBMS_OUTPUT.PUT_LINE` Prima dell'Errore
**Appello reale:** **`22-06-2026` Ex 6** (12 punti — il trigger più articolato degli ultimi anni!).

Combina in un unico trigger `BEFORE INSERT`:
1. Controllo universale con cursore che raccoglie l'elenco formattato degli elementi mancanti → `RAISE_APPLICATION_ERROR`.
2. Modifica di `:NEW.DataOraInizio := SYSDATETIME();` (usata qui **solo** perché imposta testualmente dalla traccia!).
3. Secondo controllo su conflitto di stato nella stessa zona → se conflitto, stampa con `DBMS_OUTPUT.PUT_LINE` i dettagli della missione attiva e poi va in errore con `RAISE_APPLICATION_ERROR`.
4. Impostazione finale `:NEW.Stato := 'IN_CORSO';`.

#### Soluzione completa e commentata — `22-06-2026` Ex 6
```sql
CREATE OR REPLACE TRIGGER trg_avvio_missione
BEFORE INSERT ON MISSIONE
FOR EACH ROW
DECLARE
  -- Cursore dei sensori richiesti dalla missione ma NON installati sul drone
  CURSOR cur_mancanti IS
    SELECT S.IdSensore, S.TipoSensore, S.Risoluzione
    FROM RICHIESTA_SENSORE R JOIN SENSORE S ON R.IdSensore = S.IdSensore
    WHERE R.IdMissione = :NEW.IdMissione
      AND NOT EXISTS (
        SELECT 1
        FROM DOTAZIONE D
        WHERE D.IdDrone = :NEW.IdDrone
          AND D.IdSensore = R.IdSensore
      );

  v_mancanti     VARCHAR2(4000) := '';
  v_attive       INTEGER := 0;
BEGIN
  -- 1) Controllo sensori richiesti installati sul drone
  FOR rec IN cur_mancanti LOOP
    v_mancanti := v_mancanti || rec.IdSensore || ' (' || rec.TipoSensore || ', '
                  || rec.Risoluzione || '); ';
  END LOOP;

  IF v_mancanti IS NOT NULL THEN
    RAISE_APPLICATION_ERROR(-20001,
      'Sensori richiesti mancanti sul drone: ' || RTRIM(v_mancanti, '; '));
  END IF;

  -- Tutti i sensori sono installati: imposta DataOraInizio con SYSDATETIME() (come richiesto)
  :NEW.DataOraInizio := SYSDATETIME();

  -- 2) Controllo assenza di altra missione IN_CORSO nella stessa zona dello stesso parco
  SELECT COUNT(*)
  INTO v_attive
  FROM MISSIONE
  WHERE IdParco = :NEW.IdParco
    AND CodZona = :NEW.CodZona
    AND Stato = 'IN_CORSO';

  IF v_attive > 0 THEN
    FOR rec_att IN (
      SELECT IdMissione, DataOraInizio, Stato
      FROM MISSIONE
      WHERE IdParco = :NEW.IdParco
        AND CodZona = :NEW.CodZona
        AND Stato = 'IN_CORSO'
    ) LOOP
      DBMS_OUTPUT.PUT_LINE('Missione gia attiva: ' || rec_att.IdMissione
                           || ', ' || rec_att.DataOraInizio || ', ' || rec_att.Stato);
    END LOOP;
    RAISE_APPLICATION_ERROR(-20002,
      'Esiste gia una missione IN_CORSO nella stessa zona.');
  END IF;

  -- 3) Tutti i controlli superati: imposta lo stato a IN_CORSO
  :NEW.Stato := 'IN_CORSO';
END;
```
> *Nota strategica*: per la zona va filtrato sempre **`IdParco = :NEW.IdParco AND CodZona = :NEW.CodZona`** perché la PK di `ZONA` è composta `(IdParco, CodZona)`!

---

## 6. Checklist di Coerenza Pre-Consegna per l'Esercizio 5

Controlla questi 9 punti prima di posare la penna:

- [ ] **1. `FOR EACH ROW` presente** ogni volta che usi `:NEW` o `:OLD` (o `WHEN (...)`).
- [ ] **2. Esistenza di `OLD` e `NEW` rispettata** (Lez. 19, slide 15):
  - su `INSERT`: esiste solo `NEW` (**mai `OLD`**!);
  - su `DELETE`: esiste solo `OLD` (**mai `NEW`**!);
  - su `UPDATE`: esistono sia `OLD` che `NEW`.
- [ ] **3. `WHEN (...)` senza `:`**, corpo `BEGIN ... END;` con `:NEW`/`:OLD` (coerente in tutto il trigger).
- [ ] **4. `BEFORE` usato ogni volta che assegni `:NEW.col := ...`** (in `AFTER` non è modificabile!).
- [ ] **5. `COUNT(*)` (e `NVL(SUM(...), 0)`) prima di `SELECT ... INTO`** su righe potenzialmente assenti, per evitare l'eccezione `NO_DATA_FOUND` non voluta!
- [ ] **6. Nessun loop infinito su `AFTER UPDATE`** (Lez. 19, slide 18: un `AFTER UPDATE` sulla stessa tabella che esegue un `UPDATE` che ri-soddisfa la propria `WHEN` va in loop infinito!).
- [ ] **7. `RAISE_APPLICATION_ERROR(-20001, '...')`** con codice nel range `-20999..-20000`, e nessuna `EXCEPTION` che lo catturi annullandone il blocco.
- [ ] **8. Coerenza Oracle 100% in-syllabus**: zero `$$`, `RETURNS TRIGGER`, `RAISE EXCEPTION`, `COMPOUND TRIGGER`, `PRAGMA AUTONOMOUS_TRANSACTION`, `LISTAGG`, `COALESCE`, `CASE`; usa `SYSDATE` di default e `SYSDATETIME()` solo se la traccia lo ordina (`22-06-2026` Ex 6).
- [ ] **9. Nomi esatti di tabelle e colonne dello schema stampato** (es. `IdParco + CodZona`, `DataSol`, `tipoPiatto`, `Priorità`, `CodP`).
