# Archivio Tracce Risolte — 2024–2026 (7 Cartelle / 6 Prove Distinte)

> **Convenzioni e Rigore Stile Prof. Mara Sangiovanni (UNINA)**:
> - **Algebra Relazionale**: solo `σ`, `π`, `ρ_{Nuovo ← Vecchio}` / `ρ_{Tab(A1, A2)}`, `∪`, `∩`, `\` (MAI `-`), `×`, `⋈_θ`, `⋈`, `⟕_θ`, `⟖_θ`, `⟗_θ`, `(<criterio>) ℱ_{COUNT|SUM|AVG|MIN|MAX}(r)` (MAI `γ`), assegnamento `←` (MAI `:=`), zero divisione `÷`, zero conteggi innestati, passaggi commentati.
> - **SQL**: solo costrutti delle Lezioni 11–17 (`CREATE VIEW`, `JOIN`/`LEFT OUTER JOIN`, `GROUP BY`, `HAVING`, `ORDER BY`, `UNION`/`INTERSECT`/`EXCEPT`, subquery solo in `FROM`/`WHERE`/`HAVING`, `IN`/`NOT IN`/`EXISTS`/`NOT EXISTS`/`ANY`/`ALL`). Zero `WITH` (CTE), zero subquery in `SELECT`/`GROUP BY`, zero window functions, zero `CASE WHEN`, zero `MINUS`, zero `LIMIT`/`ROWNUM`, zero `COALESCE`, zero `TO_CHAR`.
> - **Vincoli (Ex 03)**: tipologia esplicita fra le 4 categorie ufficiali (**Dominio**, **Ennupla**, **Intrarelazionale**, **Interrelazionale**) + motivazione + SQL (`IS [NOT] NULL`, implicazione `(NOT P) OR Q`).
> - **Ristrutturazione UML + Modello Logico**: 6 passi ufficiali, motivazione + vincoli residui espliciti, diagramma Mermaid ristrutturato e schema logico 100% coerente.
> - **Trigger, PL/SQL e SQL Dinamico**: Oracle PL/SQL coerente (`SYSDATE` di default; `SYSDATETIME()` solo dove imposto dalla traccia `22-06-2026` Ex 6; `SYS_REFCURSOR` + `OPEN ... FOR` + `CLOSE`; solo le 7 funzioni stringa ammesse `INSTR`, `SUBSTR`, `CONCAT`, `LENGTH`, `LTRIM`, `RTRIM`, `TRIM`; zero `DBMS_SQL`, `LISTAGG`, `STRING_AGG`, `REGEXP_*`, `COMPOUND TRIGGER`, `AUTONOMOUS_TRANSACTION`, `;` finale dentro `v_query`).

---

## Indice Cronologico Reale (2024–2026)

1. **[9 Gennaio 2024 (`09-01-2024`)](#1-9-gennaio-2024-cartella-09-01-2024--ospedale-e-ricoveri)** — Ospedale e Ricoveri *(Appello sdoppiato: 7 esercizi)*
2. **[23 Aprile 2024 (`23-04-2024`)](#2-23-aprile-2024-cartella-23-04-2024--articoli-scientifici-e-doi)** — Articoli Scientifici e DOI *(Riuso dominio + UML + vincolo da `27-04-2023`, inversione SQL→AR!)*
3. **[14 Giugno 2024 (`14-06-2024`) ≡ 15 Gennaio 2025 (`01-01-2025`)](#3-14-giugno-2024-14-06-2024--15-gennaio-2025-cartella-01-01-2025--ristoranti-e-menu)** — Ristoranti e Menu *(Riuso 100% integrale!)*
4. **[9 Luglio 2024 (cartella `09-04-2024` — discrepanza data!)](#4-9-luglio-2024-cartella-09-04-2024--studenti-unina)** — Studenti UNINA *(6 esercizi, 2.5 ore)*
5. **[21 Gennaio 2026, Compito A (cartella `06-03-2026` — data in trasparenza!)](#5-21-gennaio-2026-compito-a-cartella-06-03-2026--deposito-allingrosso)** — Deposito all'Ingrosso *(6 esercizi, 2.5 ore, Box 7 Funzioni)*
6. **[22 Giugno 2026 (`22-06-2026`)](#6-22-giugno-2026-cartella-22-06-2026--parchi-archeologici-e-droni)** — Parchi Archeologici e Droni *(4 ore, 7 esercizi, Box 7 Funzioni, UML riusato da `10-11-2023`!)*

---

## 1. 9 Gennaio 2024 (Cartella `09-01-2024`) — Ospedale e Ricoveri

### Schema Relazionale
- `PAZIENTE(`<u>`CF`</u>`, Nome, Cognome, Indirizzo, Telefono)`
- `STRUTTURA(`<u>`CodStruttura`</u>`, Nome, Indirizzo)`
- `RICOVERO(`<u>`CodiceR`</u>`, CodStruttura, DataI, DataF, CF)` *(DataF parziale: NULL se ricovero aperto)*
- `ACCERTAMENTO(`<u>`CodiceA`</u>`, Nome, Descrizione, Costo)`
- `ACCERTAMENTO_EFFETTUATO(`<u>`CodiceA, CodiceR, Data`</u>`, Esito)` *(Esito parziale)*

### Esercizio 01 *(8 punti)* — Algebra Relazionale
> Nome e Cognome dei pazienti e Descrizione degli accertamenti sostenuti **almeno due volte** nell'ambito di **uno stesso ricovero**.

**Pattern**: *"Almeno 2 volte nello stesso X"* → Self-join con ridenominazione (`CodiceA = CodiceA2 AND CodiceR = CodiceR2 AND Data <> Data2`) senza bisogno di conteggi.

```text
-- 1) Copio e rinomino ACCERTAMENTO_EFFETTUATO per effettuare il self-join
AE2 ← ρ_{CodiceA2, CodiceR2, Data2, Esito2 ← CodiceA, CodiceR, Data, Esito}(ACCERTAMENTO_EFFETTUATO)

-- 2) Individuo coppie (CodiceA, CodiceR) effettuate in almeno due date distinte nello stesso ricovero
AlmenoDue ← π_{CodiceA, CodiceR}(
    ACCERTAMENTO_EFFETTUATO ⋈_{CodiceA = CodiceA2 AND CodiceR = CodiceR2 AND Data <> Data2} AE2
)

-- 3) Collego a RICOVERO, PAZIENTE e ACCERTAMENTO per recuperare Nome, Cognome e Descrizione
-- Rinomino Nome di ACCERTAMENTO per evitare omonimie con PAZIENTE.Nome prima dei join
AccR ← ρ_{NomeAcc ← Nome}(ACCERTAMENTO)
PazRic ← π_{CodiceR, Nome, Cognome}(PAZIENTE ⋈_{PAZIENTE.CF = RICOVERO.CF} RICOVERO)

-- 4) Join finale e proiezione richiesta
Ris ← π_{Nome, Cognome, Descrizione}(
    (AlmenoDue ⋈_{AlmenoDue.CodiceR = PazRic.CodiceR} PazRic)
    ⋈_{AlmenoDue.CodiceA = AccR.CodiceA} AccR
)
```

*(Alternativa con conteggio `ℱ` ugualmente valida: `Cont ← ρ_{Cont(CodiceA, CodiceR, Num)}((CodiceA, CodiceR) ℱ_{COUNT(Data)}(ACCERTAMENTO_EFFETTUATO))`, poi `AlmenoDue ← π_{CodiceA, CodiceR}(σ_{Num >= 2}(Cont))` e passi 3–4 identici.)*

### Esercizio 02 *(9 punti)* — SQL
> Nome e Cognome dei pazienti, Nome della struttura e ammontare totale dei costi relativi agli accertamenti sostenuti nel loro **ultimo** ricovero.

**Pattern**: *"Ultimo evento per entità"* (`MAX(DataI)` correlato per `CF`) + `LEFT OUTER JOIN` (per includere anche pazienti il cui ultimo ricovero ha 0 accertamenti, con costo 0 o NULL; qui usiamo vista d'appoggio per chiarezza).

```sql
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
```
*(Nota: `P.CF` e `S.CodStruttura` nella `GROUP BY` proteggono da eventuali omonimie fra pazienti o strutture diverse; `LEFT OUTER JOIN` evita di perdere i pazienti che nell'ultimo ricovero non hanno ancora effettuato accertamenti.)*

### Esercizio 03 *(7 punti)* — Vincoli
1. **Un accertamento effettuato deve fare riferimento ad un ricovero esistente.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(integrità referenziale)*.
   ```sql
   ALTER TABLE ACCERTAMENTO_EFFETTUATO
   ADD CONSTRAINT fk_ae_ricovero
   FOREIGN KEY (CodiceR) REFERENCES RICOVERO(CodiceR);
   ```
2. **La data di fine ricovero non può essere precedente alla data di inizio.**
   - **Tipologia**: **Vincolo di ENNUPLA** *(confronto fra due attributi della stessa riga, gestendo `DataF IS NULL` per i ricoveri aperti)*.
   ```sql
   ALTER TABLE RICOVERO
   ADD CONSTRAINT chk_date_ricovero
   CHECK (DataF IS NULL OR DataF >= DataI);
   ```
3. **Non può esistere un ricovero effettuato in due strutture diverse.**
   - **Tipologia**: **Vincolo INTRARELAZIONALE** *(unicità di `CodiceR` come chiave primaria — già garantito dalla `PRIMARY KEY (CodiceR)` in `RICOVERO`, più `CodStruttura NOT NULL` di dominio)*.
   ```sql
   ALTER TABLE RICOVERO
   ADD CONSTRAINT pk_ricovero PRIMARY KEY (CodiceR);
   ```
4. **Un accertamento non può essere effettuato in una data precedente a quella di inizio ricovero.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(confronto tra attributi di `ACCERTAMENTO_EFFETTUATO` e `RICOVERO` → `CREATE ASSERTION`)*.
   ```sql
   CREATE ASSERTION chk_data_accertamento
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM ACCERTAMENTO_EFFETTUATO AS AE
           JOIN RICOVERO AS R ON AE.CodiceR = R.CodiceR
           WHERE AE.Data < R.DataI
       )
   );
   ```

### Esercizio 04 *(8 punti)* — Ristrutturazione UML & Modello Logico
**Diagramma originale**: Superclasse `Accertamento(Nome, Descrizione, Esito)` ← `Accertamento_privato(Prezzo)`, `Accertamento_pubblico(ticket_SSN)` (con associazioni `0..* — 0..*` rispettivamente con `Clinica_Privata` e `Ospedale_pubblico`); Superclasse `Struttura(Nome, Descrizione, Indirizzo)` ← `Clinica_Privata(Costo_giornaliero)`, `Ospedale_pubblico()`; `Paziente` `0..*` — `1..*` `Struttura` con Association Class `Ricovero(DataInizio, DataFine)` collegata `0..*` — `1..*` ad `Accertamento`.

**Processo di ristrutturazione e motivazioni**:
1. **Gerarchia `Accertamento` ← (`Accertamento_privato`, `Accertamento_pubblico`)**: gerarchia `{totale/disgiunta}`. Le sottoclassi hanno sia attributi propri (`Prezzo` vs `ticket_SSN`) sia associazioni proprie verso sottoclassi distinte di `Struttura`, mentre il padre partecipa a `Ricovero`. Scelta ottimale: **Strategia 3 (sostituzione con associazioni `1` — `0..1`)** per mantenere pulito il collegamento `Ricovero — Accertamento` senza duplicarlo e senza introdurre `NULL` (in alternativa Strategia 1 sdoppiando `Ricovero — Accertamento`).
   - *Vincoli residui obbligatori*: ogni `Accertamento` deve essere specializzato da **esattamente una** tra `Accertamento_privato` e `Accertamento_pubblico` (totalità e disgiunzione).
2. **Gerarchia `Struttura` ← (`Clinica_Privata`, `Ospedale_pubblico`)**: gerarchia `{totale/disgiunta}`. Si adotta ugualmente **Strategia 3 (`1` — `0..1`)** così l'associazione `Paziente — Struttura` (`Ricovero`) rimane unitaria e le associazioni specifiche di erogazione restano pulite sulle due sottoclassi.
   - *Vincoli residui obbligatori*: ogni `Struttura` deve essere specializzata da **esattamente una** tra `Clinica_Privata` e `Ospedale_pubblico` (totalità e disgiunzione).
3. **Eliminazione Association Class `Ricovero`**: reificazione in classe autonoma `Ricovero` collegata con `1` — `0..*` a `Paziente` e `1` — `1..*` a `Struttura`.
4. **Identificatori primari / Chiavi surrogate (solo nel ristrutturato)**: si introducono `CodStruttura` per `Struttura`, `CodAcc` per `Accertamento`, `CodRicovero` per `Ricovero` (poiché un paziente può ricoverarsi più volte nella stessa struttura in date diverse); per `Paziente` si mantiene la chiave naturale `CF`.

```mermaid
classDiagram
  class Paziente {
    +CF PK
    +Nome
    +Cognome
    +DataNascita
  }
  class Struttura {
    +CodStruttura PK
    +Nome
    +Descrizione
    +Indirizzo
  }
  class Clinica_Privata {
    +CodStruttura PK_FK
    +Costo_giornaliero
  }
  class Ospedale_pubblico {
    +CodStruttura PK_FK
  }
  class Ricovero {
    +CodRicovero PK
    +DataInizio
    +DataFine
  }
  class Accertamento {
    +CodAcc PK
    +Nome
    +Descrizione
    +Esito
  }
  class Accertamento_privato {
    +CodAcc PK_FK
    +Prezzo
  }
  class Accertamento_pubblico {
    +CodAcc PK_FK
    +ticket_SSN
  }
  Paziente "1" -- "0..*" Ricovero : effettua
  Struttura "1" -- "1..*" Ricovero : ospita
  Ricovero "0..*" -- "1..*" Accertamento : prevede
  Struttura "1" -- "0..1" Clinica_Privata : is_privata
  Struttura "1" -- "0..1" Ospedale_pubblico : is_pubblica
  Accertamento "1" -- "0..1" Accertamento_privato : is_privato
  Accertamento "1" -- "0..1" Accertamento_pubblico : is_pubblico
  Accertamento_privato "0..*" -- "0..*" Clinica_Privata : eroga_priv
  Accertamento_pubblico "0..*" -- "0..*" Ospedale_pubblico : eroga_pub
```

**Schema Logico Relazionale**:
- `PAZIENTE(`<u>`CF`</u>`, Nome, Cognome, DataNascita)`
- `STRUTTURA(`<u>`CodStruttura`</u>`, Nome, Descrizione, Indirizzo)`
- `CLINICA_PRIVATA(`<u>`CodStruttura`</u>`, Costo_giornaliero)`
- `OSPEDALE_PUBBLICO(`<u>`CodStruttura`</u>`)`
- `RICOVERO(`<u>`CodRicovero`</u>`, CF, CodStruttura, DataInizio, DataFine)`
- `ACCERTAMENTO(`<u>`CodAcc`</u>`, Nome, Descrizione, Esito)`
- `ACCERTAMENTO_PRIVATO(`<u>`CodAcc`</u>`, Prezzo)`
- `ACCERTAMENTO_PUBBLICO(`<u>`CodAcc`</u>`, ticket_SSN)`
- `PREVEDE(`<u>`CodRicovero, CodAcc`</u>`)` *(tabella ponte `M:N` tra `Ricovero` e `Accertamento`)*
- `EROGA_PRIVATO(`<u>`CodAcc, CodStruttura`</u>`)` *(tabella ponte `M:N` tra `Accertamento_privato` e `Clinica_Privata`)*
- `EROGA_PUBBLICO(`<u>`CodAcc, CodStruttura`</u>`)` *(tabella ponte `M:N` tra `Accertamento_pubblico` e `Ospedale_pubblico`)*

**Chiavi Esterne (FK)**:
- `CLINICA_PRIVATA.CodStruttura → STRUTTURA.CodStruttura`
- `OSPEDALE_PUBBLICO.CodStruttura → STRUTTURA.CodStruttura`
- `RICOVERO.CF → PAZIENTE.CF`; `RICOVERO.CodStruttura → STRUTTURA.CodStruttura`
- `ACCERTAMENTO_PRIVATO.CodAcc → ACCERTAMENTO.CodAcc`
- `ACCERTAMENTO_PUBBLICO.CodAcc → ACCERTAMENTO.CodAcc`
- `PREVEDE.CodRicovero → RICOVERO.CodRicovero`; `PREVEDE.CodAcc → ACCERTAMENTO.CodAcc`
- `EROGA_PRIVATO.CodAcc → ACCERTAMENTO_PRIVATO.CodAcc`; `EROGA_PRIVATO.CodStruttura → CLINICA_PRIVATA.CodStruttura`
- `EROGA_PUBBLICO.CodAcc → ACCERTAMENTO_PUBBLICO.CodAcc`; `EROGA_PUBBLICO.CodStruttura → OSPEDALE_PUBBLICO.CodStruttura`

### Esercizio 05 *(11 punti)* — Due Trigger (Oracle PL/SQL)
```sql
-- Trigger 1: attivato quando viene inserita DataF (chiusura ricovero)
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
        RAISE_APPLICATION_ERROR(
            -20001,
            'Impossibile chiudere il ricovero: esistono accertamenti senza esito.'
        );
    END IF;
END;
/

-- Trigger 2: attivato all'inserimento di un nuovo ricovero
CREATE OR REPLACE TRIGGER trg_nuovo_ricovero
BEFORE INSERT ON RICOVERO
FOR EACH ROW
DECLARE
    v_aperti      INTEGER := 0;
    v_cod_prec    RICOVERO.CodiceR%TYPE;
    v_senza_esito INTEGER := 0;
BEGIN
    SELECT COUNT(*)
    INTO v_aperti
    FROM RICOVERO
    WHERE CF = :NEW.CF
      AND DataF IS NULL
      AND DataI <= :NEW.DataI;

    IF v_aperti > 0 THEN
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

        IF v_senza_esito > 0 THEN
            RAISE_APPLICATION_ERROR(
                -20002,
                'Esiste un ricovero aperto con accertamenti privi di esito: inserimento bloccato.'
            );
        ELSE
            UPDATE RICOVERO
            SET DataF = :NEW.DataI
            WHERE CodiceR = v_cod_prec;
        END IF;
    END IF;
END;
/
```

### Esercizio 06 *(11 punti)* — Procedura PL/SQL
> Riceve in input coppia di date e restituisce in output una stringa con elenco strutture (`CodStruttura,Nome,Indirizzo,GuadagnoTotale;...`) ordinate per guadagno decrescente.

```sql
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
            ON R.CodiceR = AE.CodiceR
           AND AE.Data BETWEEN p_data_inizio AND p_data_fine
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
```
*(Nota: se si vuole il guadagno solo degli esami effettuati nell'intervallo senza strutture a 0, usare `INNER JOIN` al posto di `LEFT OUTER JOIN` e `WHERE AE.Data BETWEEN p_data_inizio AND p_data_fine`.)*

### Esercizio 07 *(10 punti)* — Funzione in SQL Dinamico
> Riceve una stringa di codici accertamento separati da `;` → recupera i `CF` dei pazienti che hanno effettuato **TUTTI** gli accertamenti indicati.

**Archetipo B**: parsing `INSTR`/`SUBSTR` + `IN (...) GROUP BY CF HAVING COUNT(DISTINCT CodiceA) = v_n` + `SYS_REFCURSOR`.

```sql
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
    IF p_codici IS NULL OR LENGTH(TRIM(p_codici)) = 0 THEN
        RETURN '';
    END IF;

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

    IF v_n = 0 THEN
        RETURN '';
    END IF;

    v_lista := RTRIM(v_lista, ',');

    v_query := 'SELECT R.CF '
            || 'FROM RICOVERO R JOIN ACCERTAMENTO_EFFETTUATO AE ON R.CodiceR = AE.CodiceR '
            || 'WHERE AE.CodiceA IN (' || v_lista || ') '
            || 'GROUP BY R.CF '
            || 'HAVING COUNT(DISTINCT AE.CodiceA) = ' || v_n;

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
```

---

## 2. 23 Aprile 2024 (Cartella `23-04-2024`) — Articoli Scientifici e DOI

> **★ RIUSO DIRETTO DA `27-04-2023`**: stesso schema (persino il refuso `Affliazione`), stesso UML `AUTORE/ARTICOLO/RIVISTA/CONFERENZA`, stesso vincolo anno citazione, e la query `DOI2 ⊆ DOI1` passa da **Ex 02 SQL** (`27-04-2023`) a **Ex 01 Algebra Relazionale** (`23-04-2024`)!

### Schema Relazionale
- `ARTICOLO(`<u>`DOI`</u>`, Titolo, Anno, pagI, pagF, NomeRivista, ISSN)`
- `AUTORE(`<u>`ORCID`</u>`, Nome, Cognome, Affliazione)` *(refuso originale preservato!)*
- `SCRIVE(DOI, ORCID, Ordine)`
- `BIBLIOGRAFIA(DOI, DOICitato)`
- `KEYWORDS(DOI, Parola)`

### Esercizio 01 *(5 punti)* — Algebra Relazionale
> Coppie di identificativi di articoli `(DOI1, DOI2)` tali che le parole chiave associate a `DOI2` sono **TUTTE** associate anche a `DOI1`.

**Pattern**: *"TUTTE le X di B sono anche in A"* senza `÷` → Prodotto Cartesiano + Doppia Differenza (`\`).

```text
-- 1) Preparo due copie degli articoli per formare tutte le coppie (DOI1, DOI2)
A1 ← ρ_{DOI1 ← DOI}(π_{DOI}(ARTICOLO))
A2 ← ρ_{DOI2 ← DOI}(π_{DOI}(ARTICOLO))
TutteCoppie ← σ_{DOI1 <> DOI2}(A1 × A2)

-- 2) Associo a ogni coppia (DOI1, DOI2) tutte le parole chiave di DOI2 (coppie ideali che DOI1 dovrebbe avere)
K2 ← ρ_{DOI2, Parola2 ← DOI, Parola}(KEYWORDS)
Ideale ← π_{DOI1, DOI2, Parola2}(TutteCoppie ⋈_{TutteCoppie.DOI2 = K2.DOI2} K2)

-- 3) Costruisco le triple effettivamente soddisfatte (in cui Parola2 appartiene anche a DOI1)
K1 ← ρ_{DOI1, Parola1 ← DOI, Parola}(KEYWORDS)
Soddisfatte ← π_{DOI1, DOI2, Parola2}(
    Ideale ⋈_{Ideale.DOI1 = K1.DOI1 AND Ideale.Parola2 = K1.Parola1} K1
)

-- 4) Coppie (DOI1, DOI2) che VIOLANO il criterio (manca almeno una parola di DOI2 in DOI1)
NonValide ← π_{DOI1, DOI2}(Ideale \ Soddisfatte)

-- 5) Sottraggo le coppie non valide da tutte le coppie possibili
Ris ← TutteCoppie \ NonValide
```
*(Nota: se si vogliono escludere articoli `DOI2` privi di parole chiave, sostituire `A2 ← ρ_{DOI2 ← DOI}(π_{DOI}(KEYWORDS))` al passo 1.)*

### Esercizio 02 *(5 punti)* — SQL
> Elenco degli autori che hanno pubblicato di più come **PRIMO NOME** (`Ordine = 1`) negli **ultimi dieci anni**. Per ogni anno e autore: `Cognome, Nome, ORCID, Affliazione`, numero articoli a primo nome per anno, numero articoli pubblicati in totale per anno.

```sql
CREATE VIEW PrimoNomeAnno AS
SELECT AR.Anno, S.ORCID, COUNT(DISTINCT S.DOI) AS NumPrimoNome
FROM SCRIVE AS S
JOIN ARTICOLO AS AR ON S.DOI = AR.DOI
WHERE S.Ordine = 1
  AND AR.Anno >= 2015
GROUP BY AR.Anno, S.ORCID;

CREATE VIEW TotaleAnno AS
SELECT AR.Anno, S.ORCID, COUNT(DISTINCT S.DOI) AS NumTotale
FROM SCRIVE AS S
JOIN ARTICOLO AS AR ON S.DOI = AR.DOI
WHERE AR.Anno >= 2015
GROUP BY AR.Anno, S.ORCID;

SELECT P.Anno, AU.Cognome, AU.Nome, AU.ORCID, AU.Affliazione,
       P.NumPrimoNome, T.NumTotale
FROM PrimoNomeAnno AS P
JOIN TotaleAnno AS T ON P.Anno = T.Anno AND P.ORCID = T.ORCID
JOIN AUTORE AS AU ON P.ORCID = AU.ORCID
WHERE P.NumPrimoNome = (
    SELECT MAX(P2.NumPrimoNome)
    FROM PrimoNomeAnno AS P2
    WHERE P2.Anno = P.Anno
)
ORDER BY P.Anno;
```
*(Nota sull'intervallo "ultimi dieci anni": rispetto all'anno della prova 2024 si usa `AR.Anno >= 2015` o `AR.Anno >= EXTRACT(YEAR FROM SYSDATE) - 10`; niente `WITH`, niente `RANK() OVER(...)`!)*

### Esercizio 03 *(5 punti)* — Vincoli
1. **Una keyword può essere presente solo una volta per ogni articolo.**
   - **Tipologia**: **Vincolo INTRARELAZIONALE** *(chiave primaria composta / unicità sulla coppia `(DOI, Parola)`)*.
   ```sql
   ALTER TABLE KEYWORDS
   ADD CONSTRAINT pk_keywords PRIMARY KEY (DOI, Parola);
   ```
2. **In un articolo la pagina finale non può essere inferiore alla pagina iniziale.**
   - **Tipologia**: **Vincolo di ENNUPLA** *(confronto fra due attributi della stessa riga)*.
   ```sql
   ALTER TABLE ARTICOLO
   ADD CONSTRAINT chk_pagine CHECK (pagF >= pagI);
   ```
3. **Un `DOICitato` non può essere inesistente.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(integrità referenziale verso `ARTICOLO.DOI`)*.
   ```sql
   ALTER TABLE BIBLIOGRAFIA
   ADD CONSTRAINT fk_bib_citato
   FOREIGN KEY (DOICitato) REFERENCES ARTICOLO(DOI);
   ```
4. **L'anno di pubblicazione di `DOI` deve essere uguale o successivo all'anno di `DOICitato`.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(confronto tra due righe di `ARTICOLO` collegate tramite `BIBLIOGRAFIA` → `CREATE ASSERTION`)*.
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

### Esercizio 04 *(6 punti)* — Trigger (Oracle PL/SQL)
> All'inserimento di un nuovo articolo in una rivista, verifica che non ci siano sovrapposizioni nei numeri di pagina (`pagI..pagF`) con gli altri articoli già presenti nella stessa rivista (e stesso anno). Se c'è sovrapposizione, inserisce il nuovo articolo in coda agli altri.

**Pattern**: modifica `:NEW.pagI` e `:NEW.pagF` → obbligatorio **`BEFORE INSERT ... FOR EACH ROW`**!

```sql
CREATE OR REPLACE TRIGGER trg_pagine_articolo
BEFORE INSERT ON ARTICOLO
FOR EACH ROW
DECLARE
    v_sovrapposti INTEGER := 0;
    v_max_pag     ARTICOLO.pagF%TYPE;
    v_lunghezza   INTEGER;
BEGIN
    SELECT COUNT(*)
    INTO v_sovrapposti
    FROM ARTICOLO
    WHERE ISSN = :NEW.ISSN
      AND Anno = :NEW.Anno
      AND pagI <= :NEW.pagF
      AND pagF >= :NEW.pagI;

    IF v_sovrapposti > 0 THEN
        SELECT MAX(pagF)
        INTO v_max_pag
        FROM ARTICOLO
        WHERE ISSN = :NEW.ISSN
          AND Anno = :NEW.Anno;

        v_lunghezza := :NEW.pagF - :NEW.pagI;
        :NEW.pagI := v_max_pag + 1;
        :NEW.pagF := :NEW.pagI + v_lunghezza;
    END IF;
END;
/
```

### Esercizio 05 *(6 punti)* — Ristrutturazione UML & Modello Logico *(Identico a `27-04-2023` Ex 04!)*
**Diagramma originale**: `AUTORE(ORCID, NOME)` `*` — `*` `ARTICOLO(DOI, TITOLO, NUM_AUTORI)` con auto-associazione `cita(*)`/`citato(*)` e sottoclassi `RIVISTA(ISSN, NOME)` e `CONFERENZA(NOME, LOCATION)`.

**Motivazioni della ristrutturazione**:
1. **Analisi ridondanza (`NUM_AUTORI`)**: `NUM_AUTORI` è un attributo derivato dal conteggio delle associazioni `AUTORE — ARTICOLO`. **Scelta**: si **elimina** per evitare anomalie di aggiornamento (oppure si motiva esplicitamente di mantenerlo solo se le letture superano nettamente gli inserimenti, aggiungendo un trigger di aggiornamento).
2. **Gerarchia `ARTICOLO` ← (`RIVISTA`, `CONFERENZA`)**: `{totale/disgiunta}`. Le sottoclassi hanno pochi attributi (2 ciascuna) e nessuna associazione propria, mentre `ARTICOLO` ha sia `AUTORE` sia la ricorsiva `cita/citato`. Scelta ottimale: **Strategia 2 (accorpamento verso l'alto su `ARTICOLO`)** con disambiguazione `NomeRivista` vs `NomeConferenza`, attributo discriminante `TipoArticolo` (`<<enum>> {'Rivista', 'Conferenza'}`), attributi dei figli opzionali `[0..1]`.
   - *Vincoli residui obbligatori (di ennupla)*:
     - Se `TipoArticolo = 'Rivista'`: `ISSN` e `NomeRivista` `NOT NULL`, `NomeConferenza` e `Location` `NULL`.
     - Se `TipoArticolo = 'Conferenza'`: `NomeConferenza` e `Location` `NOT NULL`, `ISSN` e `NomeRivista` `NULL`.
3. **Identificatori primari**: `ORCID` per `AUTORE`, `DOI` per `ARTICOLO` (naturali, atomici, non nulli).
4. **Mapping associazioni**: `AUTORE *—* ARTICOLO` → tabella ponte `SCRIVE`; ricorsiva `ARTICOLO *—* ARTICOLO` → tabella ponte `CITA`.

```mermaid
classDiagram
  class AUTORE {
    +ORCID PK
    +NOME
  }
  class ARTICOLO {
    +DOI PK
    +TITOLO
    +TipoArticolo : enum
    +ISSN [0..1]
    +NomeRivista [0..1]
    +NomeConferenza [0..1]
    +Location [0..1]
  }
  AUTORE "0..*" -- "0..*" ARTICOLO : scrive
  ARTICOLO "0..*" -- "0..*" ARTICOLO : cita / citato
```

**Schema Logico Relazionale**:
- `AUTORE(`<u>`ORCID`</u>`, NOME)`
- `ARTICOLO(`<u>`DOI`</u>`, TITOLO, TipoArticolo, ISSN, NomeRivista, NomeConferenza, Location)`
- `SCRIVE(`<u>`ORCID, DOI`</u>`)`
- `CITA(`<u>`DOI_Citante, DOI_Citato`</u>`)`

**FK e Vincoli**:
- `SCRIVE.ORCID → AUTORE.ORCID`; `SCRIVE.DOI → ARTICOLO.DOI`
- `CITA.DOI_Citante → ARTICOLO.DOI`; `CITA.DOI_Citato → ARTICOLO.DOI`
- Vincolo di ennupla `CHECK` su `ARTICOLO` per coerenza di `TipoArticolo` con gli attributi di rivista/conferenza.

### Esercizio 06 *(6 punti)* — Funzione in SQL Dinamico
> Input: stringa di `ORCID` separati da `-`. Output: stringa con `DOI` degli articoli in cui sono presenti **TUTTI** gli autori passati in input (separati da `;`).

```sql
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
    IF p_orcid IS NULL OR LENGTH(TRIM(p_orcid)) = 0 THEN
        RETURN '';
    END IF;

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

    IF v_n = 0 THEN
        RETURN '';
    END IF;

    v_lista := RTRIM(v_lista, ',');

    v_query := 'SELECT DOI '
            || 'FROM SCRIVE '
            || 'WHERE ORCID IN (' || v_lista || ') '
            || 'GROUP BY DOI '
            || 'HAVING COUNT(DISTINCT ORCID) = ' || v_n;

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
```

---

## 3. 14 Giugno 2024 (`14-06-2024`) ≡ 15 Gennaio 2025 (Cartella `01-01-2025`) — Ristoranti e Menu

> **★ RIUSO INTEGRALE 100%**: `14-06-2024/1.jpg` (solo pagina 1) e `01-01-2025/1.jpg + 2.jpg` (data corretta a penna da `14 giugno 2024` a `15 gennaio 2025`) sono **la stessa identica prova**. Qui risolviamo tutti e 6 gli esercizi.

### Schema Relazionale
- `RISTORANTE(`<u>`IdRist`</u>`, nome, indirizzo)`
- `MENU(`<u>`idMenu`</u>`, idRist, descrizione, data, ora, tipoMenu, prezzo)`
- `PIATTO(`<u>`idPiatto`</u>`, nome, prezzo, tipoPiatto)`
- `COMP_MENU(idMenu, idPiatto)`
- `INGREDIENTI(`<u>`idIngr`</u>`, nome, isAllergene, tipoAllergene)`
- `PREPARAZIONE(idPiatto, idIngr, peso)`

### Esercizio 01 *(7 punti)* — Algebra Relazionale
> Nomi e indirizzi dei ristoranti che, **in ogni anno**, hanno proposto il **maggior numero di piatti diversi**.

**Pattern**: *"Massimo per gruppo (ogni anno)"* — identico a `14-06-2023` Ex 1 e `13-09-2023` Ex 1! *(Nota: proiettando prima `(Anno, idRist, idPiatto)`, i duplicati dello stesso piatto riproposto in più menu dello stesso anno vengono eliminati automaticamente dalla proprietà insiemistica di `π`!)*

```text
-- 1) Estraggo l'anno dalla data del menu e associo i piatti proposti da ogni ristorante in ciascun anno
-- La proiezione π elimina automaticamente eventuali ripetizioni dello stesso piatto nello stesso anno
PiattiRistAnno ← π_{Anno(data), idRist, idPiatto}(
    MENU ⋈_{MENU.idMenu = COMP_MENU.idMenu} COMP_MENU
)
PiattiRistAnnoR ← ρ_{Anno, idRist, idPiatto ← Anno(data), idRist, idPiatto}(PiattiRistAnno)

-- 2) Conto il numero di piatti diversi per (Anno, idRist)
Conteggi ← ρ_{Conteggi(Anno, idRist, NumPiatti)}(
    (Anno, idRist) ℱ_{COUNT(idPiatto)}(PiattiRistAnnoR)
)

-- 3) Calcolo il massimo numero di piatti diversi per ciascun Anno (mai conteggio innestato!)
MaxAnno ← ρ_{MaxAnno(AnnoM, MaxPiatti)}(
    (Anno) ℱ_{MAX(NumPiatti)}(Conteggi)
)

-- 4) Recupero i ristoranti vincitori per ogni anno e collego a RISTORANTE per nome e indirizzo
Vincitori ← π_{idRist}(
    Conteggi ⋈_{Conteggi.Anno = MaxAnno.AnnoM AND Conteggi.NumPiatti = MaxAnno.MaxPiatti} MaxAnno
)

Ris ← π_{nome, indirizzo}(
    RISTORANTE ⋈_{RISTORANTE.IdRist = Vincitori.idRist} Vincitori
)
```

### Esercizio 02 *(7 punti)* — SQL
> Elenco di tutti i ristoranti che **non hanno MAI servito piatti contenenti glutine**.

**Pattern**: *"MAI"* → Logica negata con `NOT IN` / `NOT EXISTS` (partendo da `RISTORANTE` così sono inclusi anche i ristoranti che non hanno ancora servito piatti con allergeni).

```sql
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
```

### Esercizio 03 *(6 punti)* — Vincoli
1. **Un menu può contenere solo piatti esistenti.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(integrità referenziale)*.
   ```sql
   ALTER TABLE COMP_MENU
   ADD CONSTRAINT fk_compmenu_piatto
   FOREIGN KEY (idPiatto) REFERENCES PIATTO(idPiatto);
   ```
2. **Se un ingrediente ha `isAllergene = True`, allora `tipoAllergene` deve essere valorizzato.**
   - **Tipologia**: **Vincolo di ENNUPLA** *(implicazione logica `P ⇒ Q` tradotta in `(NOT P) OR Q` con `IS NOT NULL`!)*.
   ```sql
   ALTER TABLE INGREDIENTI
   ADD CONSTRAINT chk_allergene
   CHECK (isAllergene = FALSE OR isAllergene IS NULL OR tipoAllergene IS NOT NULL);
   ```
3. **Nella preparazione di un piatto lo stesso ingrediente non può essere presente più di una volta.**
   - **Tipologia**: **Vincolo INTRARELAZIONALE** *(chiave primaria composta / unicità)*.
   ```sql
   ALTER TABLE PREPARAZIONE
   ADD CONSTRAINT pk_preparazione PRIMARY KEY (idPiatto, idIngr);
   ```
4. **Il peso di un ingrediente in una preparazione non può essere nullo.**
   - **Tipologia**: **Vincolo di DOMINIO** *(totalità su singolo attributo)*.
   ```sql
   ALTER TABLE PREPARAZIONE
   ADD CONSTRAINT chk_peso_not_null CHECK (peso IS NOT NULL);
   ```
5. **Un piatto deve essere preparato con almeno un ingrediente.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(partecipazione totale `1..*` tra `PIATTO` e `PREPARAZIONE` → `CREATE ASSERTION` con doppio `NOT EXISTS`)*.
   ```sql
   CREATE ASSERTION chk_piatto_almeno_un_ingr
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM PIATTO AS P
           WHERE NOT EXISTS (
               SELECT 1
               FROM PREPARAZIONE AS PR
               WHERE PR.idPiatto = P.idPiatto
           )
       )
   );
   ```

### Esercizio 04 *(Trigger, pagina 2 di `01-01-2025`)* — Oracle PL/SQL
> All'inserimento di un nuovo piatto in un menu con `tipoMenu = 'fisso'`: 1) controlla che non ci sia già nel menu un altro piatto con lo stesso `tipoPiatto` (altrimenti blocca con errore); 2) se può essere inserito, aggiorna il `prezzo` totale del menu sommando il prezzo del piatto.

```sql
CREATE OR REPLACE TRIGGER trg_piatto_menu_fisso
BEFORE INSERT ON COMP_MENU
FOR EACH ROW
DECLARE
    v_tipo_menu    MENU.tipoMenu%TYPE;
    v_tipo_piatto  PIATTO.tipoPiatto%TYPE;
    v_prezzo_p     PIATTO.prezzo%TYPE;
    v_duplicati    INTEGER := 0;
BEGIN
    SELECT tipoMenu
    INTO v_tipo_menu
    FROM MENU
    WHERE idMenu = :NEW.idMenu;

    IF v_tipo_menu = 'fisso' THEN
        SELECT tipoPiatto, prezzo
        INTO v_tipo_piatto, v_prezzo_p
        FROM PIATTO
        WHERE idPiatto = :NEW.idPiatto;

        SELECT COUNT(*)
        INTO v_duplicati
        FROM COMP_MENU AS CM
        JOIN PIATTO AS P ON CM.idPiatto = P.idPiatto
        WHERE CM.idMenu = :NEW.idMenu
          AND P.tipoPiatto = v_tipo_piatto;

        IF v_duplicati > 0 THEN
            RAISE_APPLICATION_ERROR(
                -20001,
                'Nel menu fisso esiste gia un piatto dello stesso tipoPiatto.'
            );
        ELSE
            UPDATE MENU
            SET prezzo = NVL(prezzo, 0) + v_prezzo_p
            WHERE idMenu = :NEW.idMenu;
        END IF;
    END IF;
END;
/
```

### Esercizio 05 *(6 punti)* — Ristrutturazione UML & Modello Logico
**Diagramma originale**: `Ristorante(Nome, Indirizzo)` `1` — `1..*` `Menu(Data, Ora, Descrizione)` ← sottoclasse unica `Menu_fisso(Prezzo)`; `Menu` `0..*` — `1..*` `Componente_Menu(prezzo)` ← sottoclassi `Bibita(Descrizione, Quantità)` e `Piatto(Nome, Tipo)`; `Piatto` `0..*` — `1..*` `Ingrediente(Nome, Quantità)`.

**Motivazioni della ristrutturazione**:
1. **Gerarchia `Menu` ← `Menu_fisso`**: gerarchia **parziale** (esistono menu non fissi, come descritto dal dominio!) e disgiunta (una sola sottoclasse con 1 solo attributo `Prezzo` e nessuna associazione propria). **Vietata Strategia 1** perché è parziale! Scelta ottimale: **Strategia 2 (accorpamento sul padre `Menu`)** aggiungendo l'attributo discriminante `tipoMenu` (`[0..1]`, valore `'fisso'` o `NULL`) e `Prezzo [0..1]`.
   - *Vincolo residuo (di ennupla)*: `tipoMenu = 'fisso'` se e solo se `Prezzo IS NOT NULL` (altrimenti entrambi `NULL`).
2. **Gerarchia `Componente_Menu` ← (`Bibita`, `Piatto`)**: `{totale/disgiunta}`. `Piatto` ha un'associazione propria `M:N` con `Ingrediente`, mentre `Bibita` no.
   - **Scelta consigliata: Strategia 3 (associazioni `1` — `0..1`)** così l'associazione `Menu — Componente_Menu` rimane unica e `Piatto — Ingrediente` resta pulita su `Piatto` senza `NULL` su `Bibita`. *(Anche Strategia 1 è valida essendo totale/disgiunta, ma sdoppia l'associazione `composizione` in `Menu–Bibita` e `Menu–Piatto`.)*
   - *Vincoli residui (Strategia 3)*: totalità e disgiunzione — ogni `Componente_Menu` è esattamente o una `Bibita` o un `Piatto`.
3. **Chiavi surrogate (Passo 4, solo nel ristrutturato)**: `IdRist`, `idMenu`, `idComp`, `idIngr` (poiché `Nome`/`Data` non garantiscono univocità semplice).
4. **Nota su `Quantità` in `Ingrediente`**: nel diagramma originale `Quantità` è su `Ingrediente`, ma logicamente dipende dalla coppia `(Piatto, Ingrediente)` (dose in preparazione) → si segnala nelle motivazioni che la quantità d'uso appartiene alla tabella ponte `PREPARAZIONE`.

```mermaid
classDiagram
  class Ristorante {
    +IdRist PK
    +Nome
    +Indirizzo
  }
  class Menu {
    +idMenu PK
    +Data
    +Ora
    +Descrizione
    +tipoMenu [0..1]
    +Prezzo [0..1]
  }
  class Componente_Menu {
    +idComp PK
    +prezzo
  }
  class Bibita {
    +idComp PK_FK
    +Descrizione
    +Quantita
  }
  class Piatto {
    +idComp PK_FK
    +Nome
    +Tipo
  }
  class Ingrediente {
    +idIngr PK
    +Nome
  }
  Ristorante "1" -- "1..*" Menu : offerta
  Menu "0..*" -- "1..*" Componente_Menu : composizione
  Componente_Menu "1" -- "0..1" Bibita : is_bibita
  Componente_Menu "1" -- "0..1" Piatto : is_piatto
  Piatto "0..*" -- "1..*" Ingrediente : preparazione
```

**Schema Logico Relazionale**:
- `RISTORANTE(`<u>`IdRist`</u>`, Nome, Indirizzo)`
- `MENU(`<u>`idMenu`</u>`, IdRist, Data, Ora, Descrizione, tipoMenu, Prezzo)`
- `COMPONENTE_MENU(`<u>`idComp`</u>`, prezzo)`
- `BIBITA(`<u>`idComp`</u>`, Descrizione, Quantita)`
- `PIATTO(`<u>`idComp`</u>`, Nome, Tipo)`
- `INGREDIENTE(`<u>`idIngr`</u>`, Nome)`
- `COMP_MENU(`<u>`idMenu, idComp`</u>`)` *(tabella ponte `M:N`)*
- `PREPARAZIONE(`<u>`idComp, idIngr`</u>`, Quantita)` *(tabella ponte `M:N`)*

**FK**: `MENU.IdRist → RISTORANTE.IdRist`; `BIBITA.idComp → COMPONENTE_MENU.idComp`; `PIATTO.idComp → COMPONENTE_MENU.idComp`; `COMP_MENU.idMenu → MENU.idMenu`; `COMP_MENU.idComp → COMPONENTE_MENU.idComp`; `PREPARAZIONE.idComp → PIATTO.idComp`; `PREPARAZIONE.idIngr → INGREDIENTE.idIngr`.

### Esercizio 06 *(8 punti)* — Funzione in SQL Dinamico
> Input: lista di nomi (o id) di ingredienti separati da `;`. Output: elenco dei piatti contenenti **TUTTI** gli ingredienti indicati, separati da `,`.

```sql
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
    IF p_ingr IS NULL OR LENGTH(TRIM(p_ingr)) = 0 THEN
        RETURN '';
    END IF;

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

    IF v_n = 0 THEN
        RETURN '';
    END IF;

    v_lista := RTRIM(v_lista, ',');

    v_query := 'SELECT P.nome '
            || 'FROM PIATTO P '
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
```

---

## 4. 9 Luglio 2024 (Cartella `09-04-2024` — Discrepanza Data!) — Studenti UNINA

> **Nota forense**: il nome della cartella è `09-04-2024`, ma la data reale stampata sull'intestazione della prova è **9 luglio 2024**.

### Schema Relazionale
- `ISTITUTO(`<u>`CodI`</u>`, Nome, Comune, TipoIst)`
- `STUDENTE(`<u>`Matr`</u>`, Nome, Cognome, CodI)`
- `CDL(`<u>`Codice`</u>`, TipoLaurea, Nome)`
- `ISCRIZIONE(Matr, CodCDL, AA, AnnoCorso)`
- `INSEGNAMENTO(`<u>`CodIns`</u>`, Nome, AnnoCorso, CFU, SSD)`
- `ESAMI(Matr, CodIns, Data, Voto, Lode)`
- `LAUREA(Matr, CodCDL, AA, DataLaurea, Voto, Lode, CFU)`

### Esercizio 01 *(6 punti)* — Algebra Relazionale
> `Nome`, `Cognome` e `Matr` degli studenti che hanno sostenuto gli esami in **ordine corretto**: un esame relativo a un certo `AnnoCorso` è stato registrato dopo che sono stati registrati **tutti** gli esami degli anni precedenti.

**Pattern**: *"Ordine / Tutti gli esami precedenti"* → **Logica negata**! Uno studente **VIOLA** l'ordine corretto se:
- (Caso A) ha sostenuto due esami `E1` ed `E2` tali che `AnnoCorso(E1) > AnnoCorso(E2)` ma `Data(E1) < Data(E2)` (esame di anno successivo dato prima di uno precedente), **OPPURE**
- (Caso B) ha sostenuto un esame di `AnnoCorso = a > 1`, ma esiste almeno un insegnamento di `AnnoCorso < a` che lo studente **non ha mai sostenuto**!

```text
-- 1) Associo a ogni esame sostenuto l'AnnoCorso del relativo insegnamento
EsamiAnno ← π_{Matr, CodIns, Data, AnnoCorso}(
    ESAMI ⋈_{ESAMI.CodIns = INSEGNAMENTO.CodIns} INSEGNAMENTO
)

-- 2) Caso A: studenti con un esame di anno successivo dato PRIMA di un esame di anno precedente
EA2 ← ρ_{Matr2, CodIns2, Data2, AnnoCorso2 ← Matr, CodIns, Data, AnnoCorso}(EsamiAnno)
ViolazioneData ← π_{Matr}(
    EsamiAnno ⋈_{Matr = Matr2 AND AnnoCorso > AnnoCorso2 AND Data < Data2} EA2
)

-- 3) Caso B: studenti che hanno dato un esame di anno > a_prec ma NON hanno sostenuto tutti gli esami di anno a_prec
InsPrec ← ρ_{CodInsPrec, AnnoPrec ← CodIns, AnnoCorso}(π_{CodIns, AnnoCorso}(INSEGNAMENTO))
-- Coppie (Matr, CodInsPrec) che dovrebbero essere state sostenute perché lo studente ha dato un esame di anno superiore
DovrebbeAvere ← π_{Matr, CodInsPrec}(
    EsamiAnno ⋈_{EsamiAnno.AnnoCorso > InsPrec.AnnoPrec} InsPrec
)
Fatti ← ρ_{Matr, CodInsPrec ← Matr, CodIns}(π_{Matr, CodIns}(ESAMI))
ViolazioneMancanti ← π_{Matr}(DovrebbeAvere \ Fatti)

-- 4) Sottraggo tutti gli studenti che violano A o B dall'insieme degli studenti
StudentiCorretti ← π_{Matr}(STUDENTE) \ (ViolazioneData ∪ ViolazioneMancanti)

-- 5) Join con STUDENTE per recuperare Nome, Cognome e Matr
Ris ← π_{Nome, Cognome, Matr}(
    STUDENTE ⋈_{STUDENTE.Matr = StudentiCorretti.Matr} StudentiCorretti
)
```

### Esercizio 02 *(6 punti)* — SQL
> Statistiche in base alla **tipologia di istituto di provenienza (`TipoIst`)**: per ogni `TipoIst` e per ognuno dei corsi di laurea (`CDL`), numero totale di iscritti, media del voto di laurea, numero medio, minimo e massimo di anni che gli studenti impiegano per laurearsi.

**Pattern**: Riepilogo multi-metrica spezzato con **`CREATE VIEW`** (calcolo durata laurea per ogni studente laureato + numero iscritti distinti + `LEFT OUTER JOIN` così sono inclusi anche i CDL senza laureati!).

```sql
CREATE VIEW IscrittiTipoCDL AS
SELECT I.TipoIst, ISCR.CodCDL, COUNT(DISTINCT ISCR.Matr) AS NumIscritti
FROM ISTITUTO AS I
JOIN STUDENTE AS S ON I.CodI = S.CodI
JOIN ISCRIZIONE AS ISCR ON S.Matr = ISCR.Matr
GROUP BY I.TipoIst, ISCR.CodCDL;

CREATE VIEW DurataLaureaStudente AS
SELECT I.TipoIst, L.CodCDL, L.Matr, L.Voto,
       (L.AA - MIN(ISCR.AA) + 1) AS AnniLaurea
FROM ISTITUTO AS I
JOIN STUDENTE AS S ON I.CodI = S.CodI
JOIN LAUREA AS L ON S.Matr = L.Matr
JOIN ISCRIZIONE AS ISCR ON L.Matr = ISCR.Matr AND L.CodCDL = ISCR.CodCDL
GROUP BY I.TipoIst, L.CodCDL, L.Matr, L.Voto, L.AA;

CREATE VIEW StatLaureati AS
SELECT TipoIst, CodCDL,
       AVG(Voto) AS MediaVotoLaurea,
       AVG(AnniLaurea) AS MediaAnni,
       MIN(AnniLaurea) AS MinAnni,
       MAX(AnniLaurea) AS MaxAnni
FROM DurataLaureaStudente
GROUP BY TipoIst, CodCDL;

SELECT IC.TipoIst, C.Codice, C.Nome AS NomeCDL,
       IC.NumIscritti,
       SL.MediaVotoLaurea, SL.MediaAnni, SL.MinAnni, SL.MaxAnni
FROM IscrittiTipoCDL AS IC
JOIN CDL AS C ON IC.CodCDL = C.Codice
LEFT OUTER JOIN StatLaureati AS SL
    ON IC.TipoIst = SL.TipoIst AND IC.CodCDL = SL.CodCDL
ORDER BY IC.TipoIst, C.Nome;
```

### Esercizio 03 *(6 punti)* — Vincoli
1. **Una laurea può essere data con lode solo se il voto di laurea è 110.**
   - **Tipologia**: **Vincolo di ENNUPLA** *(implicazione logica `Lode = TRUE ⇒ Voto = 110`)*.
   ```sql
   ALTER TABLE LAUREA
   ADD CONSTRAINT chk_lode_laurea
   CHECK (Lode = FALSE OR Lode IS NULL OR Voto = 110);
   ```
2. **Non possono esistere insegnamenti senza CFU associati.**
   - **Tipologia**: **Vincolo di DOMINIO** *(totalità e positività del singolo attributo `CFU`)*.
   ```sql
   ALTER TABLE INSEGNAMENTO
   ADD CONSTRAINT chk_cfu_obbligatori
   CHECK (CFU IS NOT NULL AND CFU > 0);
   ```
3. **Un esame deve far riferimento ad un insegnamento esistente.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(integrità referenziale)*.
   ```sql
   ALTER TABLE ESAMI
   ADD CONSTRAINT fk_esami_ins
   FOREIGN KEY (CodIns) REFERENCES INSEGNAMENTO(CodIns);
   ```
4. **Uno studente non può essere iscritto nello stesso anno accademico a più corsi di laurea.**
   - **Tipologia**: **Vincolo INTRARELAZIONALE** *(unicità della coppia `(Matr, AA)` in `ISCRIZIONE`)*.
   ```sql
   ALTER TABLE ISCRIZIONE
   ADD CONSTRAINT uq_iscrizione_stud_aa UNIQUE (Matr, AA);
   ```
5. **Uno studente può sostenere solo esami di insegnamenti relativi ad anni non superiori all'anno della sua corrente iscrizione.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(coinvolge `ESAMI`, `INSEGNAMENTO`, `ISCRIZIONE` → `CREATE ASSERTION`)*.
   ```sql
   CREATE ASSERTION chk_esame_anno_corso
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM ESAMI AS E
           JOIN INSEGNAMENTO AS INS ON E.CodIns = INS.CodIns
           WHERE INS.AnnoCorso > (
               SELECT MAX(I.AnnoCorso)
               FROM ISCRIZIONE AS I
               WHERE I.Matr = E.Matr
           )
       )
   );
   ```

### Esercizio 04 *(6 punti)* — Trigger (Oracle PL/SQL)
> Azionato all'inserimento di un esame di laurea (`LAUREA`). Verifica che lo studente abbia ottenuto in tutta la carriera (**laurea compresa**) almeno 180 CFU e almeno 50 CFU nel SSD `'INF/01'`. Altrimenti messaggio di errore e blocco.

```sql
CREATE OR REPLACE TRIGGER trg_verifica_laurea_cfu
BEFORE INSERT ON LAUREA
FOR EACH ROW
DECLARE
    v_cfu_esami INTEGER := 0;
    v_cfu_inf01 INTEGER := 0;
BEGIN
    SELECT NVL(SUM(I.CFU), 0)
    INTO v_cfu_esami
    FROM ESAMI AS E
    JOIN INSEGNAMENTO AS I ON E.CodIns = I.CodIns
    WHERE E.Matr = :NEW.Matr;

    SELECT NVL(SUM(I.CFU), 0)
    INTO v_cfu_inf01
    FROM ESAMI AS E
    JOIN INSEGNAMENTO AS I ON E.CodIns = I.CodIns
    WHERE E.Matr = :NEW.Matr
      AND I.SSD = 'INF/01';

    IF (v_cfu_esami + NVL(:NEW.CFU, 0)) < 180 OR v_cfu_inf01 < 50 THEN
        RAISE_APPLICATION_ERROR(
            -20001,
            'Requisiti CFU non soddisfatti: servono almeno 180 CFU totali (laurea inclusa) e 50 CFU in INF/01.'
        );
    END IF;
END;
/
```

### Esercizio 05 *(6 punti)* — Ristrutturazione UML & Modello Logico
**Diagramma originale**: `CorsoLaurea(Titolo, Classe, Anni)` `*` — `*` `Attività(CFU, Anno)` ← sottoclassi `Laurea(Tipologia)`, `Tirocinio(modalità)` (collegata `*` — `*` con `Azienda(RagioneSociale, InizioConvenzione, FineConvenzione)`), `Insegnamento(Nome, Obiettivi)` (con auto-associazione `*` — `*` `propedeutico di` / `ha propedeuticità`).

**Motivazioni della ristrutturazione**:
1. **Gerarchia `Attività` ← (`Laurea`, `Tirocinio`, `Insegnamento`)**: `{totale/disgiunta}`. Le 3 sottoclassi hanno attributi e soprattutto **associazioni diverse** (`Tirocinio` con `Azienda`, `Insegnamento` con se stesso per propedeuticità), mentre il padre `Attività` ha l'associazione `*` — `*` con `CorsoLaurea`.
   - **Scelta ottimale: Strategia 3 (associazioni `1` — `0..1`)**: mantiene unica l'associazione `CorsoLaurea — Attività` (un solo ponte invece di 3 ponti!) e preserva pulite le associazioni specifiche dei figli senza `NULL`.
   - *Vincoli residui obbligatori*: ogni `Attività` deve appartenere a **esattamente una** tra `Laurea`, `Tirocinio` e `Insegnamento` (totalità e disgiunzione).
2. **Chiavi surrogate (solo nel ristrutturato)**: `CodCDL` per `CorsoLaurea`, `CodAtt` per `Attività` (migrata come PK/FK nelle 3 sottoclassi), `CodAzienda` (o `PIVA`/`RagioneSociale` se univoca) per `Azienda`.
3. **Mapping associazioni**: tutte le 3 associazioni sono `M:N` (`* — *`), quindi ciascuna diventa obbligatoriamente una tabella ponte.

```mermaid
classDiagram
  class CorsoLaurea {
    +CodCDL PK
    +Titolo
    +Classe
    +Anni
  }
  class Attivita {
    +CodAtt PK
    +CFU
    +Anno
  }
  class Laurea {
    +CodAtt PK_FK
    +Tipologia
  }
  class Tirocinio {
    +CodAtt PK_FK
    +modalita
  }
  class Insegnamento {
    +CodAtt PK_FK
    +Nome
    +Obiettivi
  }
  class Azienda {
    +CodAzienda PK
    +RagioneSociale
    +InizioConvenzione
    +FineConvenzione
  }
  CorsoLaurea "0..*" -- "0..*" Attivita : ha
  Attivita "1" -- "0..1" Laurea : is_laurea
  Attivita "1" -- "0..1" Tirocinio : is_tirocinio
  Attivita "1" -- "0..1" Insegnamento : is_ins
  Tirocinio "0..*" -- "0..*" Azienda : convenzionato
  Insegnamento "0..*" -- "0..*" Insegnamento : propedeuticita
```

**Schema Logico Relazionale**:
- `CORSO_LAUREA(`<u>`CodCDL`</u>`, Titolo, Classe, Anni)`
- `ATTIVITA(`<u>`CodAtt`</u>`, CFU, Anno)`
- `LAUREA(`<u>`CodAtt`</u>`, Tipologia)`
- `TIROCINIO(`<u>`CodAtt`</u>`, modalita)`
- `INSEGNAMENTO(`<u>`CodAtt`</u>`, Nome, Obiettivi)`
- `AZIENDA(`<u>`CodAzienda`</u>`, RagioneSociale, InizioConvenzione, FineConvenzione)`
- `PIANO_STUDI(`<u>`CodCDL, CodAtt`</u>`)` *(tabella ponte `M:N`)*
- `CONVENZIONE_TIROCINIO(`<u>`CodAtt, CodAzienda`</u>`)` *(tabella ponte `M:N`)*
- `PROPEDEUTICITA(`<u>`CodIns, CodInsPropedeutico`</u>`)` *(tabella ponte ricorsiva `M:N`)*

**FK**: `LAUREA.CodAtt → ATTIVITA.CodAtt`; `TIROCINIO.CodAtt → ATTIVITA.CodAtt`; `INSEGNAMENTO.CodAtt → ATTIVITA.CodAtt`; `PIANO_STUDI.CodCDL → CORSO_LAUREA.CodCDL`; `PIANO_STUDI.CodAtt → ATTIVITA.CodAtt`; `CONVENZIONE_TIROCINIO.CodAtt → TIROCINIO.CodAtt`; `CONVENZIONE_TIROCINIO.CodAzienda → AZIENDA.CodAzienda`; `PROPEDEUTICITA.CodIns → INSEGNAMENTO.CodAtt`; `PROPEDEUTICITA.CodInsPropedeutico → INSEGNAMENTO.CodAtt`.

### Esercizio 06 *(6 punti)* — Funzione in SQL Dinamico (Doppio Separatore `#` e `,`)
> Input: stringa `data#cod1,cod2,...`. Output: elenco degli studenti che hanno sostenuto **TUTTI** gli insegnamenti indicati **entro** la data specificata. *(Obbligatorio SQL dinamico!)*

```sql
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
    IF p_input IS NULL OR INSTR(p_input, '#') = 0 THEN
        RETURN '';
    END IF;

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

    IF v_n = 0 THEN
        RETURN '';
    END IF;

    v_lista := RTRIM(v_lista, ',');

    v_query := 'SELECT Matr '
            || 'FROM ESAMI '
            || 'WHERE Data <= DATE ''' || v_data || ''' '
            || 'AND CodIns IN (' || v_lista || ') '
            || 'GROUP BY Matr '
            || 'HAVING COUNT(DISTINCT CodIns) = ' || v_n;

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
```

---

## 5. 21 Gennaio 2026 — Compito A (Cartella `06-03-2026`) — Deposito all'Ingrosso

> **Nota forense**: il nome cartella è `06-03-2026`, ma l'intestazione reale letta in trasparenza sul retro di `2.jpg` è **`Appello 21 Gennaio 2026` — `COMPITO: A` (`COMPITO COMPLETO`, `2.5 ore`)**. Presente il riquadro **Funzioni ammesse**: `INSTR()`, `SUBSTR()`, `CONCAT()`, `LENGTH()`, `LTRIM()`, `RTRIM()`, `TRIM()`.

### Schema Relazionale
- `ARTICOLO(`<u>`CodA`</u>`, Nome, Descrizione)`
- `DEPOSITO(`<u>`CodA`</u>`, Collocazione, Quantita, DataAgg)`
- `LISTINO(CodA, Quantita, Prezzo)`
- `ORDINATIVO(`<u>`CodO`</u>`, DataOrdine, CodAcquirente, DataInvio, Completo)` *(Completo `'N'`/`'S'`; DataInvio parziale)*
- `ACQUIRENTE(`<u>`PIVA`</u>`, RagioneSociale, Via, Citta)`
- `COMPORD(CodO, CodA, Quantita, Prezzo)`

### Esercizio 01 *(6 punti)* — Algebra Relazionale
> Codice degli ordinativi **non completi** in cui **TUTTI** gli articoli compresi nell'ordinativo hanno scorta sufficiente in deposito per soddisfare la richiesta *(commentare i passaggi effettuati)*.

**Pattern**: *"TUTTI gli elementi soddisfano una proprietà booleana"* → **Logica negata (`\`)**: ordinativi non completi MENO ordinativi che hanno **almeno un articolo** non presente in deposito o con scorta insufficiente (`QtaOrd > QtaDep`)!

```text
-- 1) Seleziono gli ordinativi attualmente non completi (Completo = 'N')
OrdNonCompleti ← π_{CodO}(σ_{Completo = 'N'}(ORDINATIVO))

-- 2) Rinomino Quantita di COMPORD e DEPOSITO per evitare conflitti di omonimia
CompR ← ρ_{QtaOrd ← Quantita}(π_{CodO, CodA, Quantita}(COMPORD))
DepR  ← ρ_{QtaDep ← Quantita}(π_{CodA, Quantita}(DEPOSITO))

-- 3) Associo ciascuna riga di ordinativo alla sua scorta in deposito con Left Outer Join
-- (cosi anche gli articoli del tutto assenti da DEPOSITO risultano con QtaDep = NULL!)
CompConDep ← CompR ⟕_{CompR.CodA = DepR.CodA} DepR

-- 4) Individuo gli ordinativi che hanno ALMENO UN articolo con scorta insufficiente o assente
OrdInsufficienti ← π_{CodO}(σ_{QtaDep IS NULL OR QtaDep < QtaOrd}(CompConDep))

-- 5) Differenza insiemistica: ordinativi non completi in cui TUTTI gli articoli hanno scorta sufficiente
-- (Se voglio escludere ordinativi vuoti privi di righe in COMPORD, interseco con π_{CodO}(COMPORD))
Ris ← (OrdNonCompleti ∩ π_{CodO}(COMPORD)) \ OrdInsufficienti
```

### Esercizio 02 *(6 punti)* — SQL
> **Per ogni articolo e per ogni anno**, a partire dall'anno 2020: `CodA`, `Nome`, `Descrizione`, quantità totale venduta, guadagno complessivo, `PIVA` e `RagioneSociale` dell'acquirente che, in ogni anno, ha comprato il **maggior numero di pezzi** di quell'articolo e la **spesa sostenuta**.

**Pattern**: Doppia vista (`CREATE VIEW`) per separare i totali `(CodA, Anno)` e i totali per acquirente `(CodA, Anno, CodAcquirente)` + subquery scalare correlata su `MAX(PezziAcq)`.

```sql
CREATE VIEW TotaliArticoloAnno AS
SELECT C.CodA,
       EXTRACT(YEAR FROM O.DataOrdine) AS Anno,
       SUM(C.Quantita) AS QtaTotale,
       SUM(C.Quantita * C.Prezzo) AS GuadagnoTotale
FROM ORDINATIVO AS O
JOIN COMPORD AS C ON O.CodO = C.CodO
WHERE EXTRACT(YEAR FROM O.DataOrdine) >= 2020
GROUP BY C.CodA, EXTRACT(YEAR FROM O.DataOrdine);

CREATE VIEW AcquistiPerCliente AS
SELECT C.CodA,
       EXTRACT(YEAR FROM O.DataOrdine) AS Anno,
       O.CodAcquirente,
       SUM(C.Quantita) AS PezziAcq,
       SUM(C.Quantita * C.Prezzo) AS SpesaAcq
FROM ORDINATIVO AS O
JOIN COMPORD AS C ON O.CodO = C.CodO
WHERE EXTRACT(YEAR FROM O.DataOrdine) >= 2020
GROUP BY C.CodA, EXTRACT(YEAR FROM O.DataOrdine), O.CodAcquirente;

SELECT A.CodA, A.Nome, A.Descrizione,
       T.Anno, T.QtaTotale, T.GuadagnoTotale,
       ACQ.PIVA, ACQ.RagioneSociale,
       APC.SpesaAcq
FROM TotaliArticoloAnno AS T
JOIN ARTICOLO AS A ON T.CodA = A.CodA
JOIN AcquistiPerCliente AS APC ON T.CodA = APC.CodA AND T.Anno = APC.Anno
JOIN ACQUIRENTE AS ACQ ON APC.CodAcquirente = ACQ.PIVA
WHERE APC.PezziAcq = (
    SELECT MAX(APC2.PezziAcq)
    FROM AcquistiPerCliente AS APC2
    WHERE APC2.CodA = APC.CodA
      AND APC2.Anno = APC.Anno
)
ORDER BY T.Anno, A.CodA;
```

### Esercizio 03 *(5 punti)* — Vincoli
1. **Un articolo non compare più di una volta nello stesso ordinativo.**
   - **Tipologia**: **Vincolo INTRARELAZIONALE** *(chiave primaria composta / unicità in `COMPORD`)*.
   ```sql
   ALTER TABLE COMPORD
   ADD CONSTRAINT pk_compord PRIMARY KEY (CodO, CodA);
   ```
2. **Un ordinativo inviato deve essere completo.**
   - **Tipologia**: **Vincolo di ENNUPLA** *(implicazione logica `DataInvio IS NOT NULL ⇒ Completo = 'S'`)*.
   ```sql
   ALTER TABLE ORDINATIVO
   ADD CONSTRAINT chk_inviato_completo
   CHECK (DataInvio IS NULL OR Completo = 'S');
   ```
3. **Il prezzo di listino di un articolo cala per quantitativi superiori.**
   - **Tipologia**: **Vincolo INTRARELAZIONALE** *(confronto tra due righe distinte della stessa tabella `LISTINO` → `CREATE ASSERTION`)*.
   ```sql
   CREATE ASSERTION chk_listino_decrescente
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM LISTINO AS L1
           JOIN LISTINO AS L2 ON L1.CodA = L2.CodA
           WHERE L1.Quantita < L2.Quantita
             AND L1.Prezzo <= L2.Prezzo
       )
   );
   ```
4. **Un ordinativo può riferirsi solo ad articoli esistenti.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(integrità referenziale su `COMPORD.CodA`)*.
   ```sql
   ALTER TABLE COMPORD
   ADD CONSTRAINT fk_compord_articolo
   FOREIGN KEY (CodA) REFERENCES ARTICOLO(CodA);
   ```

### Esercizio 04 *(6 punti)* — Ristrutturazione UML & Modello Logico
**Diagramma originale**: `Venditore(PI, Indirizzo, RagioneSociale, Homepage)` collegato `1..* — 1..*` con `TipoArticolo(Prodotto, Versione, Descrizione)` (auto-associazione `0..* — 0..*` `comp`/`compatibile`), `1 — 1..*` con `ArticoloFisico(NSerie, DataProduzione, Produttore, DataAcquisizione)` (collegato `0..* — 1` a `TipoArticolo`), `1 — 1..*` con `Deposito(Indirizzo, Luogo, Accesso)`; `ArticoloFisico` ← sottoclassi `HW(CodiceBarre, Peso, Dimensioni, TipoConsegna, Corriere)` (collegata `1..* — 1` con `Deposito`) e `SW(Path, SitoDownload, Dim, Formato)`.

**Motivazioni della ristrutturazione (4 punti)**:
1. **Analisi cicli / ridondanze**:
   - Ciclo `Venditore`–`TipoArticolo`–`ArticoloFisico`: l'associazione `Venditore — TipoArticolo` **NON è ridondante**, perché un venditore può avere a catalogo un `TipoArticolo` anche quando al momento non possiede esemplari (`0..*`) di `ArticoloFisico`. Si **mantiene**.
   - Ciclo `Venditore`–`Deposito`–`HW`–`ArticoloFisico`: `Deposito` appartiene a un `Venditore` (`1`), e `HW` è custodito in un `Deposito` (`1`) e gestito da un `Venditore` (`1`). Non è ridondante per i `SW` (che non stanno in deposito); si aggiunge un vincolo interrelazionale di coerenza: il `Deposito` che ospita un `HW` deve essere usato dallo stesso `Venditore` proprietario dell'`ArticoloFisico`.
2. **Gerarchia `ArticoloFisico` ← (`HW`, `SW`)**: `{totale/disgiunta}`. Le due sottoclassi hanno 4–5 attributi specifici disgiunti e `HW` ha l'associazione propria `1..* — 1` con `Deposito` (assente per `SW`).
   - **Scelta ottimale: Strategia 3 (associazioni `1` — `0..1`)**: preserva l'unicità di `ArticoloFisico` nei confronti di `TipoArticolo` e `Venditore` ed evita 9 attributi `NULL` (come avverrebbe con Strategia 2).
   - *Vincoli residui obbligatori*: ogni `ArticoloFisico` deve essere specializzato da **esattamente uno** tra `HW` e `SW` (totalità e disgiunzione).
   *(Nota: anche Strategia 1 è valida essendo totale/disgiunta, ma sdoppia le FK verso `Venditore` e `TipoArticolo` sia su `HW` sia su `SW`.)*
3. **Scelta PK / chiavi surrogate (Passo 4)**: `PI` per `Venditore`; `(Prodotto, Versione)` (o surrogata `CodTipo`) per `TipoArticolo`; `NSerie` per `ArticoloFisico` (propagata a `HW` e `SW`); `CodDeposito` (surrogata, poiché `Indirizzo+Luogo` è lunga) per `Deposito`.

```mermaid
classDiagram
  class Venditore {
    +PI PK
    +Indirizzo
    +RagioneSociale
    +Homepage
  }
  class TipoArticolo {
    +CodTipo PK
    +Prodotto
    +Versione
    +Descrizione
  }
  class ArticoloFisico {
    +NSerie PK
    +DataProduzione
    +Produttore
    +DataAcquisizione
  }
  class Deposito {
    +CodDeposito PK
    +Indirizzo
    +Luogo
    +Accesso
  }
  class HW {
    +NSerie PK_FK
    +CodiceBarre
    +Peso
    +Dimensioni
    +TipoConsegna
    +Corriere
  }
  class SW {
    +NSerie PK_FK
    +Path
    +SitoDownload
    +Dim
    +Formato
  }
  Venditore "1..*" -- "1..*" TipoArticolo : ha
  TipoArticolo "0..*" -- "0..*" TipoArticolo : compatibile
  TipoArticolo "1" -- "0..*" ArticoloFisico : esemplare
  Venditore "1" -- "1..*" ArticoloFisico : gestisce
  Venditore "1" -- "1..*" Deposito : usa
  ArticoloFisico "1" -- "0..1" HW : is_hw
  ArticoloFisico "1" -- "0..1" SW : is_sw
  Deposito "1" -- "1..*" HW : ospita
```

**Schema Logico Relazionale (2 punti)**:
- `VENDITORE(`<u>`PI`</u>`, Indirizzo, RagioneSociale, Homepage)`
- `TIPO_ARTICOLO(`<u>`CodTipo`</u>`, Prodotto, Versione, Descrizione)` *(UNIQUE `(Prodotto, Versione)`)*
- `DEPOSITO(`<u>`CodDeposito`</u>`, Indirizzo, Luogo, Accesso, PI_Venditore)`
- `ARTICOLO_FISICO(`<u>`NSerie`</u>`, DataProduzione, Produttore, DataAcquisizione, CodTipo, PI_Venditore)`
- `HW(`<u>`NSerie`</u>`, CodiceBarre, Peso, Dimensioni, TipoConsegna, Corriere, CodDeposito)` *(UNIQUE `CodiceBarre`)*
- `SW(`<u>`NSerie`</u>`, Path, SitoDownload, Dim, Formato)`
- `CATALOGO(`<u>`PI, CodTipo`</u>`)` *(tabella ponte `M:N` `Venditore–TipoArticolo`)*
- `COMPATIBILITA(`<u>`CodTipo1, CodTipo2`</u>`)` *(tabella ponte ricorsiva `M:N`)*

**FK**: `DEPOSITO.PI_Venditore → VENDITORE.PI`; `ARTICOLO_FISICO.CodTipo → TIPO_ARTICOLO.CodTipo`; `ARTICOLO_FISICO.PI_Venditore → VENDITORE.PI`; `HW.NSerie → ARTICOLO_FISICO.NSerie`; `HW.CodDeposito → DEPOSITO.CodDeposito`; `SW.NSerie → ARTICOLO_FISICO.NSerie`; `CATALOGO.PI → VENDITORE.PI`; `CATALOGO.CodTipo → TIPO_ARTICOLO.CodTipo`; `COMPATIBILITA.CodTipo1 → TIPO_ARTICOLO.CodTipo`; `COMPATIBILITA.CodTipo2 → TIPO_ARTICOLO.CodTipo`.

### Esercizio 05 *(6 punti)* — Trigger (Oracle PL/SQL)
> Azionato quando `Completo` passa da `'N'` a `'S'`. Verifica che il deposito disponga delle quantità richieste per ciascun articolo dell'ordinativo: se NO, riaggiorna `Completo` a `'N'`; se SÌ, aggiorna le scorte di deposito sottraendo la quantità e aggiornando `DataAgg`.

**Pattern**: deve poter modificare `:NEW.Completo := 'N'` → obbligatorio **`BEFORE UPDATE OF Completo ON ORDINATIVO FOR EACH ROW`**!

```sql
CREATE OR REPLACE TRIGGER trg_completa_ordinativo
BEFORE UPDATE OF Completo ON ORDINATIVO
FOR EACH ROW
WHEN (OLD.Completo = 'N' AND NEW.Completo = 'S')
DECLARE
    v_insufficienti INTEGER := 0;
BEGIN
    SELECT COUNT(*)
    INTO v_insufficienti
    FROM COMPORD AS C
    LEFT OUTER JOIN DEPOSITO AS D ON C.CodA = D.CodA
    WHERE C.CodO = :NEW.CodO
      AND (D.Quantita IS NULL OR D.Quantita < C.Quantita);

    IF v_insufficienti > 0 THEN
        :NEW.Completo := 'N';
    ELSE
        FOR r IN (
            SELECT CodA, Quantita
            FROM COMPORD
            WHERE CodO = :NEW.CodO
        ) LOOP
            UPDATE DEPOSITO
            SET Quantita = Quantita - r.Quantita,
                DataAgg  = SYSDATE
            WHERE CodA = r.CodA;
        END LOOP;
    END IF;
END;
/
```

### Esercizio 06 *(6 punti)* — Funzione in SQL Dinamico *(Box 7 Funzioni Ammesse!)*
> Esclusivamente **SQL DINAMICO**: riceve stringa di parole separate da `#` → recupera `CodA`, `Nome`, `Descrizione` degli articoli che contengono **TUTTE** le parole nella `Descrizione`. Restituisce stringa `CodA,Nome,Descrizione;...`.

**Archetipo A** *(clone diretto di `19-01-2023` Ex 07!)* — utilizza **esclusivamente** `INSTR`, `SUBSTR`, `LENGTH`, `TRIM`, `RTRIM` (100% dentro il box delle 7 funzioni ammesse!).

```sql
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
    IF p_parole IS NULL OR LENGTH(TRIM(p_parole)) = 0 THEN
        RETURN '';
    END IF;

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
```

---

## 6. 22 Giugno 2026 (Cartella `22-06-2026`) — Parchi Archeologici e Droni

> **Note chiave**: appello sdoppiato da **4 ore** (`Prima Parte` Ex 1–4: 31 pt; `Seconda Parte` Ex 5–7: 31 pt). Presente il riquadro **7 Funzioni Ammesse**. L'UML dell'Ex 04 è **identico al 100%** (refuso `+continene` compreso!) a `10-11-2023` Compiti A/C. In Ex 06 la traccia richiede espressamente `SYSDATETIME()`.

### Schema Relazionale
- `PARCO(`<u>`IdParco`</u>`, Nome, Regione, EnteGestore, EstensioneEttari)`
- `ZONA(`<u>`IdParco, CodZona`</u>`, NomeZona, LivelloRischio, AreaMq)`
- `DRONE(`<u>`IdDrone`</u>`, CodiceSeriale, Modello, AutonomiaMinuti, StatoOperativo)`
- `SENSORE(`<u>`IdSensore`</u>`, TipoSensore, Risoluzione, CostoOrario)`
- `DOTAZIONE(`<u>`IdDrone, IdSensore`</u>`, DataInstallazione)`
- `PILOTA(`<u>`IdPilota`</u>`, Nome, Cognome, Email, NumLicenza, LivelloAbilitazione)`
- `MISSIONE(`<u>`IdMissione`</u>`, IdParco, CodZona, IdDrone, IdPilota, DataOraInizio, DataOraFine, TipoMissione, Priorità, Stato)`
- `RICHIESTA_SENSORE(`<u>`IdMissione, IdSensore`</u>`)`

### Esercizio 01 *(8 punti)* — Algebra Relazionale
> Restituisca `TipoSensore`, `Risoluzione` e il **numero di installazioni di quel tipo di sensore**, per i sensori che sono stati richiesti da **almeno una missione urgente**, ma che **non risultano installati su nessun drone attualmente `DISPONIBILE`**.

```text
-- 1) Sensori richiesti da almeno una missione con Priorità = 'URGENTE'
MissUrgenti ← π_{IdMissione}(σ_{Priorità = 'URGENTE'}(MISSIONE))
SensUrgenti ← π_{IdSensore}(RICHIESTA_SENSORE ⋈_{RICHIESTA_SENSORE.IdMissione = MissUrgenti.IdMissione} MissUrgenti)

-- 2) Sensori attualmente installati su almeno un drone con StatoOperativo = 'DISPONIBILE'
DroniDisp ← π_{IdDrone}(σ_{StatoOperativo = 'DISPONIBILE'}(DRONE))
SensSuDisp ← π_{IdSensore}(DOTAZIONE ⋈_{DOTAZIONE.IdDrone = DroniDisp.IdDrone} DroniDisp)

-- 3) Differenza insiemistica: sensori richiesti da >=1 urgente ma NON su alcun drone DISPONIBILE
SensFiltrati ← SensUrgenti \ SensSuDisp

-- 4) Conteggio del numero di installazioni per ogni TipoSensore su tutta DOTAZIONE
-- (Uso Left Outer Join con SENSORE così i tipi con 0 installazioni risultano comunque con conteggio 0)
InstPerTipo ← ρ_{InstPerTipo(TipoSensore, NumInstallazioni)}(
    (TipoSensore) ℱ_{COUNT(IdDrone)}(SENSORE ⟕_{SENSORE.IdSensore = DOTAZIONE.IdSensore} DOTAZIONE)
)

-- 5) Recupero TipoSensore e Risoluzione dei sensori filtrati e li unisco al numero di installazioni del tipo
InfoSensFiltrati ← π_{TipoSensore, Risoluzione}(
    SENSORE ⋈_{SENSORE.IdSensore = SensFiltrati.IdSensore} SensFiltrati
)

Ris ← π_{TipoSensore, Risoluzione, NumInstallazioni}(
    InfoSensFiltrati ⋈_{InfoSensFiltrati.TipoSensore = InstPerTipo.TipoSensore} InstPerTipo
)
```

### Esercizio 02 *(8 punti)* — SQL
> Restituisca `Nome`, `Regione` e costo totale dei sensori per i parchi il cui costo complessivo dei sensori richiesti dalle missioni è **superiore alla media dei costi complessivi calcolati sui parchi della stessa regione**.

**Pattern**: *"Sopra la media del proprio gruppo"* → `CREATE VIEW` + subquery scalare correlata su `AVG(...)` nella `WHERE`! *(Nota: usiamo `LEFT OUTER JOIN` così eventuali parchi con costo 0 entrano correttamente nella media regionale.)*

```sql
CREATE VIEW CostiParchi AS
SELECT P.IdParco, P.Nome, P.Regione, NVL(SUM(S.CostoOrario), 0) AS CostoTotale
FROM PARCO AS P
LEFT OUTER JOIN MISSIONE AS M ON P.IdParco = M.IdParco
LEFT OUTER JOIN RICHIESTA_SENSORE AS RS ON M.IdMissione = RS.IdMissione
LEFT OUTER JOIN SENSORE AS S ON RS.IdSensore = S.IdSensore
GROUP BY P.IdParco, P.Nome, P.Regione;

SELECT C1.Nome, C1.Regione, C1.CostoTotale
FROM CostiParchi AS C1
WHERE C1.CostoTotale > (
    SELECT AVG(C2.CostoTotale)
    FROM CostiParchi AS C2
    WHERE C2.Regione = C1.Regione
);
```
*(Nota per SQL standard / SQLite senza `NVL`: `SUM(S.CostoOrario)` con `INNER JOIN` se si considerano solo i parchi con missioni; nella Sandbox SQLite della Suite la query di riferimento gestisce esattamente i parchi con richieste di sensore.)*

### Esercizio 03 *(7 punti)* — Vincoli
1. **Due droni non possono avere lo stesso codice seriale.**
   - **Tipologia**: **Vincolo INTRARELAZIONALE** *(unicità su `DRONE.CodiceSeriale`)*.
   ```sql
   ALTER TABLE DRONE
   ADD CONSTRAINT uq_drone_seriale UNIQUE (CodiceSeriale);
   ```
2. **I piloti di una missione devono essere precedentemente registrati.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(integrità referenziale)*.
   ```sql
   ALTER TABLE MISSIONE
   ADD CONSTRAINT fk_missione_pilota
   FOREIGN KEY (IdPilota) REFERENCES PILOTA(IdPilota);
   ```
3. **Un sensore richiesto da una missione deve essere installato sul drone prima dell'inizio della missione.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(coinvolge `RICHIESTA_SENSORE`, `MISSIONE`, `DOTAZIONE` → `CREATE ASSERTION`: non deve esistere una richiesta di sensore tale che non esista installazione su quel drone con `DataInstallazione < DataOraInizio`)*.
   ```sql
   CREATE ASSERTION chk_sensore_installato_prima
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM RICHIESTA_SENSORE AS RS
           JOIN MISSIONE AS M ON RS.IdMissione = M.IdMissione
           WHERE NOT EXISTS (
               SELECT 1
               FROM DOTAZIONE AS D
               WHERE D.IdDrone = M.IdDrone
                 AND D.IdSensore = RS.IdSensore
                 AND D.DataInstallazione < M.DataOraInizio
           )
       )
   );
   ```
4. **Una missione con priorità `URGENTE` può essere svolta solo da un pilota con livello di abilitazione `ESPERTO`.**
   - **Tipologia**: **Vincolo INTERRELAZIONALE** *(coinvolge `MISSIONE` e `PILOTA` → `CREATE ASSERTION`)*.
   ```sql
   CREATE ASSERTION chk_urgente_pilota_esperto
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM MISSIONE AS M
           JOIN PILOTA AS P ON M.IdPilota = P.IdPilota
           WHERE M.Priorità = 'URGENTE'
             AND (P.LivelloAbilitazione <> 'ESPERTO' OR P.LivelloAbilitazione IS NULL)
       )
   );
   ```
5. **L'estensione di un parco deve essere sempre positiva.**
   - **Tipologia**: **Vincolo di DOMINIO** *(singolo attributo `EstensioneEttari`)*.
   ```sql
   ALTER TABLE PARCO
   ADD CONSTRAINT chk_estensione_positiva
   CHECK (EstensioneEttari > 0);
   ```

### Esercizio 04 *(8 punti)* — Ristrutturazione UML & Modello Logico *(★ IDENTICO A `10-11-2023` A/C!)*
**Diagramma originale**: `Elemento(nome, descrizione)` ← sottoclassi `Album()` e `Picture(pathname)`; `Elemento` `0..*` (`+contiene`) — `0..1` (`+In`) `Album`; `Picture` `0..*` (`+InP`) — `0..*` (`+HaK`) `Keywords(parola)`; `Categoria(nome)` `1..*` (`+Ha`) — `1..*` (`+continene` [sic]) `Keywords`; auto-associazione su `Categoria` `0..1` (`+Supcateg`) — `0..*` (`+Sottcat.`); `Album` `0..*` (`+DiAlbum`) — `1` (`+Hacat`) `Categoria`.

**Motivazioni della ristrutturazione (5 punti)**:
1. **Gerarchia `Elemento` ← (`Album`, `Picture`)**: `{totale/disgiunta}` (un elemento di un archivio multimediale è o un `Album` o una `Picture`). Le due sottoclassi hanno associazioni proprie distinte (`Album` ha `Categoria` e contiene altri `Elemento`; `Picture` ha `Keywords` e `pathname`), mentre `Album` non ha attributi propri.
   - **Scelta ottimale: Strategia 3 (associazioni `1` — `0..1`)** per mantenere unica la relazione ricorsiva di contenimento `Elemento 0..* — 0..1 Album` senza sdoppiarla in due archi diversi (`Album–Album` e `Picture–Album`) e senza introdurre `NULL` (come farebbe Strategia 2). *(Nota: anche Strategia 1 è valida essendo totale/disgiunta, sdoppiando `contiene` in `Album–Album` ricorsiva `0..1 — 0..*` e `Album–Picture` `0..1 — 0..*`.)*
   - *Vincoli residui obbligatori*: ogni `Elemento` deve essere specializzato da **esattamente uno** tra `Album` e `Picture` (totalità e disgiunzione).
2. **Analisi ciclo `Album`–`Elemento`–`Picture`–`Keywords`–`Categoria`**: NON è una ridondanza, perché la categoria di un `Album` e le `Keywords` associate alle singole `Picture` esprimono informazioni distinte (un album può essere vuoto o contenere foto con keyword di categorie diverse). Si mantengono tutte le associazioni.
3. **Scelta identificatori primari (Passo 4)**: si introduce la chiave surrogata `IdElemento` per `Elemento` (propagata come PK/FK in `Album` e `Picture`), poiché `nome` non è univoco tra album diversi; per `Categoria` si usa `NomeCat` (o surrogata `IdCategoria`) e per `Keywords` la chiave naturale `parola`.

```mermaid
classDiagram
  class Elemento {
    +IdElemento PK
    +nome
    +descrizione
  }
  class Album {
    +IdElemento PK_FK
  }
  class Picture {
    +IdElemento PK_FK
    +pathname
  }
  class Categoria {
    +NomeCat PK
  }
  class Keywords {
    +parola PK
  }
  Elemento "0..*" -- "0..1" Album : in / contiene
  Elemento "1" -- "0..1" Album : is_album
  Elemento "1" -- "0..1" Picture : is_picture
  Album "0..*" -- "1" Categoria : hacat
  Categoria "0..*" -- "0..1" Categoria : sottcat / supcateg
  Picture "0..*" -- "0..*" Keywords : haK
  Categoria "1..*" -- "1..*" Keywords : contiene
```

**Schema Logico Relazionale (3 punti)**:
- `ELEMENTO(`<u>`IdElemento`</u>`, nome, descrizione, IdAlbumContenitore)` *(FK `IdAlbumContenitore` opzionale `0..1` verso `ALBUM`)*
- `ALBUM(`<u>`IdElemento`</u>`, NomeCat)` *(FK `NomeCat` obbligatoria `1` verso `CATEGORIA`)*
- `PICTURE(`<u>`IdElemento`</u>`, pathname)`
- `CATEGORIA(`<u>`NomeCat`</u>`, NomeSupCat)` *(FK ricorsiva opzionale `0..1` verso `CATEGORIA`)*
- `KEYWORDS(`<u>`parola`</u>`)`
- `PICTURE_KEYWORDS(`<u>`IdPicture, parola`</u>`)` *(tabella ponte `M:N`)*
- `CATEGORIA_KEYWORDS(`<u>`NomeCat, parola`</u>`)` *(tabella ponte `M:N`)*

**FK**: `ELEMENTO.IdAlbumContenitore → ALBUM.IdElemento`; `ALBUM.IdElemento → ELEMENTO.IdElemento`; `ALBUM.NomeCat → CATEGORIA.NomeCat`; `PICTURE.IdElemento → ELEMENTO.IdElemento`; `CATEGORIA.NomeSupCat → CATEGORIA.NomeCat`; `PICTURE_KEYWORDS.IdPicture → PICTURE.IdElemento`; `PICTURE_KEYWORDS.parola → KEYWORDS.parola`; `CATEGORIA_KEYWORDS.NomeCat → CATEGORIA.NomeCat`; `CATEGORIA_KEYWORDS.parola → KEYWORDS.parola`.

### Esercizio 05 *(7 punti)* — Trigger 1 (Oracle PL/SQL)
> Impedisce l'inserimento di una missione con priorità `URGENTE` se il drone assegnato non è `DISPONIBILE` oppure se la sua autonomia è inferiore ai 30 minuti.

```sql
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
        RAISE_APPLICATION_ERROR(
            -20001,
            'Missione URGENTE bloccata: il drone non e DISPONIBILE o ha autonomia inferiore a 30 minuti.'
        );
    END IF;
END;
/
```

### Esercizio 06 *(12 punti)* — Trigger 2 Complesso (Oracle PL/SQL + `SYSDATETIME()` richiesta!)
> All'inserimento di una missione:
> 1. Verifica che tutti i sensori richiesti siano installati sul drone assegnato; se no, blocca con errore contenente elenco sensori mancanti (`IdSensore, TipoSensore, Risoluzione`).
> 2. Se sì, imposta `DataOraInizio := SYSDATETIME()`.
> 3. Verifica che nella stessa zona (`IdParco, CodZona`) non sia già presente un'altra missione con `Stato = 'IN_CORSO'`: se esiste, stampa `IdMissione`, `DataOraInizio` e `Stato` della missione attiva e va in errore.
> 4. Se tutti i controlli riescono, imposta `Stato := 'IN_CORSO'`.

```sql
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
              SELECT 1
              FROM DOTAZIONE AS D
              WHERE D.IdDrone = :NEW.IdDrone
                AND D.IdSensore = RS.IdSensore
          );

    CURSOR c_attive IS
        SELECT IdMissione, DataOraInizio, Stato
        FROM MISSIONE
        WHERE IdParco = :NEW.IdParco
          AND CodZona = :NEW.CodZona
          AND Stato = 'IN_CORSO';

    v_manc    c_mancanti%ROWTYPE;
    v_att     c_attive%ROWTYPE;
    v_elenco  VARCHAR2(4000) := '';
    v_trovata INTEGER := 0;
BEGIN
    -- Controllo 1: sensori richiesti mancanti sul drone
    OPEN c_mancanti;
    LOOP
        FETCH c_mancanti INTO v_manc;
        EXIT WHEN c_mancanti%NOTFOUND;
        v_elenco := v_elenco || v_manc.IdSensore || ',' || v_manc.TipoSensore
                             || ',' || v_manc.Risoluzione || '; ';
    END LOOP;
    CLOSE c_mancanti;

    IF LENGTH(v_elenco) > 0 THEN
        RAISE_APPLICATION_ERROR(
            -20002,
            'Sensori mancanti sul drone: ' || RTRIM(v_elenco, '; ')
        );
    END IF;

    -- Funzione SYSDATETIME() esplicitamente richiesta dalla traccia
    :NEW.DataOraInizio := SYSDATETIME();

    -- Controllo 2: altra missione IN_CORSO nella stessa zona
    OPEN c_attive;
    LOOP
        FETCH c_attive INTO v_att;
        EXIT WHEN c_attive%NOTFOUND;
        v_trovata := 1;
        DBMS_OUTPUT.PUT_LINE(
            'Missione attiva in zona: ' || v_att.IdMissione || ', '
            || v_att.DataOraInizio || ', ' || v_att.Stato
        );
    END LOOP;
    CLOSE c_attive;

    IF v_trovata = 1 THEN
        RAISE_APPLICATION_ERROR(
            -20003,
            'Impossibile avviare la missione: esiste gia una missione IN_CORSO nella stessa zona.'
        );
    END IF;

    -- Controlli superati: missione avviata
    :NEW.Stato := 'IN_CORSO';
END;
/
```

### Esercizio 07 *(12 punti)* — Procedura PL/SQL
> Prende in input `IdDrone` e stampa l'elenco delle missioni critiche assegnate a quel drone (`Priorità = 'URGENTE'` OR `LivelloRischio = 'ALTO'` OR almeno un sensore con `CostoOrario > 100`). Formato: `IdMissione,CodZona,NomeZona,Priorità` separati da `,` e missioni separate da `;`. Se nessuna: stampa `"Il drone non ha missioni critiche"`.

```sql
CREATE OR REPLACE PROCEDURE stampa_missioni_critiche (
    p_id_drone IN DRONE.IdDrone%TYPE
)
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
                  SELECT 1
                  FROM RICHIESTA_SENSORE AS RS
                  JOIN SENSORE AS S ON RS.IdSensore = S.IdSensore
                  WHERE RS.IdMissione = M.IdMissione
                    AND S.CostoOrario > 100
              )
          );

    v_rec c_critiche%ROWTYPE;
    v_out VARCHAR2(32767) := '';
BEGIN
    OPEN c_critiche;
    LOOP
        FETCH c_critiche INTO v_rec;
        EXIT WHEN c_critiche%NOTFOUND;
        v_out := v_out || v_rec.IdMissione || ',' || v_rec.CodZona || ','
                      || v_rec.NomeZona || ',' || v_rec.Priorità || ';';
    END LOOP;
    CLOSE c_critiche;

    IF LENGTH(v_out) = 0 THEN
        DBMS_OUTPUT.PUT_LINE('Il drone non ha missioni critiche');
    ELSE
        DBMS_OUTPUT.PUT_LINE(RTRIM(v_out, ';'));
    END IF;
END;
/
```
