# Playbook Operativo — Esercizi 6 e 7: PL/SQL, Parsing Stringhe e SQL Dinamico

**Corso:** Basi di Dati I (Prof. Mara Sangiovanni — UNINA, DIETI)  
**Peso medio allo scritto:** **12–24 punti** (1 o 2 esercizi di Seconda Parte, fino a 14–15 punti per il solo esercizio di SQL dinamico!).  
**Avviso presente sulle tracce d'esame:**
> **«(L'esercizio non verrà valutato se non sarà utilizzato SQL dinamico)»**

---

## 1. Sintassi Esatta: `PROCEDURE` vs `FUNCTION` (Lezioni 20–21)

| Caratteristica | **`CREATE OR REPLACE PROCEDURE`** | **`CREATE OR REPLACE FUNCTION`** |
|---|---|---|
| **Parametri** | `IN` (sola lettura, default), `OUT` (sola scrittura), `IN OUT` (lettura e scrittura). Passati **per riferimento** ("puntatore"). | **SOLO parametri `IN`** (sola lettura). |
| **Valore di ritorno** | Nessun `RETURN <tipo>`; restituisce dati via parametri `OUT` oppure stampa con `DBMS_OUTPUT.PUT_LINE(...)`. | **`RETURN <tipo>` obbligatorio** in intestazione + istruzione **`RETURN valore;`** nel corpo. |
| **Uso in SQL** | Invocata in blocco anonimo `BEGIN proc(...); END;` o `CALL proc(...);`. | **Estende SQL**: richiamabile dentro `SELECT` e in assegnazioni `v := func(...);`. |
| **Dichiarazione variabili** | Tra `IS` e `BEGIN` — **SENZA scrivere `DECLARE`!** *(Ignora il refuso `IS DECLARE` presente in qualche slide veloce).* | Tra `IS` e `BEGIN` — **SENZA scrivere `DECLARE`!** |
| **Lunghezza nei parametri** | Nei parametri formali Oracle **NON** si indica la lunghezza (`p_str IN VARCHAR2`, non `VARCHAR2(100)`). | Come per le procedure (`p_str IN VARCHAR2`, `RETURN VARCHAR2`). |

```sql
-- Scheletro PROCEDURE
CREATE OR REPLACE PROCEDURE nome_proc (
  p_in   IN  VARCHAR2,
  p_out  OUT VARCHAR2
)
IS
  v_locale VARCHAR2(4000) := '';
BEGIN
  ...
  p_out := v_locale;
  DBMS_OUTPUT.PUT_LINE(v_locale);   -- sempre PUT_LINE con underscore "_"!
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE(SQLERRM);
END nome_proc;

-- Scheletro FUNCTION
CREATE OR REPLACE FUNCTION nome_func (
  p_in IN VARCHAR2
) RETURN VARCHAR2
IS
  v_res VARCHAR2(4000) := '';
BEGIN
  ...
  RETURN v_res;
END nome_func;
```

> **Nota sulle tracce ambigue**: se una traccia dice *"procedura che restituisce una stringa"* (es. `13-09-2023` Ex 6, `09-01-2024` Ex 6), usa una `PROCEDURE` con parametro `p_out OUT VARCHAR2` (e opzionalmente `DBMS_OUTPUT.PUT_LINE(p_out)`). Se dice prima "funzione" e poi "procedura" (`09-07-2024` Ex 6), scegli coerentemente `FUNCTION ... RETURN VARCHAR2` (o `PROCEDURE` con `OUT`) e rispettane la sintassi fino in fondo.

---

## 2. Tipi, Controllo di Flusso, `NVL`, `SELECT INTO` e Cursori (Lezioni 20–22)

### 2.1 Tipi di Dato e Operatori Ammessi (Oracle PL/SQL)
- **Tipi scalari**: `NUMBER`, `NUMBER(p,s)`, `INTEGER` (o `INT`), `VARCHAR2(n)`, `CHAR`, `DATE`, **`BOOLEAN`** *(tipo solo PL/SQL, non SQL!)*.
- **Tipi ancorati**: `Tabella.Colonna%TYPE`, `Tabella%ROWTYPE`, `Cursore%ROWTYPE`.
- **Naming**: max 30 caratteri, inizia con lettera ASCII (`v_cnt`, `l_out`, `pos_iniz`).
- **Operatori**: assegnazione **`:=`**, concatenazione **`||`**, istruzione nulla **`NULL;`**, commenti `--` e `/* ... */`.

### 2.2 `IF` e Trappola del `NULL` (`NVL`, Lez. 20 slide 16–17)
- Keyword esatta: **`IF ... THEN ... ELSIF ... THEN ... ELSE ... END IF;`** *(MAI `ELSEIF`; MAI `CASE ... END CASE`, assente dal programma!)*.
- **Trappola `NULL`**: se `v_val` è `NULL`, `IF v_val <= 100` è falso (Unknown) ed entra nell'`ELSE`! Proteggi sempre confronti e somme con **`NVL(v_val, 0)`** *(MAI `COALESCE`, assente dal programma!)*.
- **Trappola stringa vuota in Oracle**: in Oracle `''` equivale a `NULL`, quindi per verificare se una stringa è vuota usa **`v_str IS NULL OR LENGTH(TRIM(v_str)) = 0`** (o `v_str IS NOT NULL` per non vuota).

### 2.3 I 3 Cicli (`LOOP`, `WHILE`, `FOR` — Lez. 20 slide 19–24)
```sql
-- 1) Simple LOOP (ideale per parsing stringhe e cursori espliciti)
LOOP
  ...
  EXIT WHEN <condizione>;          -- oppure EXIT; / CONTINUE WHEN <condizione>;
END LOOP;

-- 2) WHILE loop
WHILE v_cnt < 6 LOOP
  v_cnt := v_cnt + 1;
END LOOP;

-- 3) FOR numerico — ATTENZIONE a REVERSE!
FOR i IN 1..5 LOOP ... END LOOP;
FOR i IN REVERSE 1..5 LOOP ... END LOOP;  -- ⚠ SEMPRE lower_bound..upper_bound (1..5, MAI 5..1!)
```

### 2.4 `SELECT ... INTO` e Pattern `COUNT(*)` Anti-`NO_DATA_FOUND` (Lez. 21–22)
- In PL/SQL **non si usa mai una `SELECT` pura senza `INTO`**.
- Ordine corretto Oracle: **`SELECT col1, col2 INTO v1, v2 FROM tab WHERE ...;`** *(MAI `FROM` prima di `INTO`)*.
- **0 righe → `NO_DATA_FOUND`**; **> 1 riga → `TOO_MANY_ROWS`**.
- **Pattern ufficiale anti-`NO_DATA_FOUND` (Lez. 22, slide 17)**: le funzioni aggregate (`COUNT(*)`, `SUM`, `AVG`) **non sollevano mai `NO_DATA_FOUND`**, quindi controlla prima con `SELECT COUNT(*) INTO v_cnt ...; IF v_cnt > 0 THEN SELECT ... INTO ...; END IF;`. Se la query può restituire più righe, è **obbligatorio** un cursore.

### 2.5 Cursori Espliciti e Forme Compatte (Lez. 21–22)

```sql
-- Forma esplicita completa (4 fasi: dichiarazione, OPEN, FETCH + EXIT WHEN, CLOSE)
DECLARE
  CURSOR c_stud IS
    SELECT Nome, Cognome FROM Studente WHERE Cognome = 'Esposito';
  v_riga c_stud%ROWTYPE;
BEGIN
  OPEN c_stud;
  LOOP
    FETCH c_stud INTO v_riga;
    EXIT WHEN c_stud%NOTFOUND;     -- ⚠ %NOTFOUND SENZA underscore (non %NOT_FOUND!)
    DBMS_OUTPUT.PUT_LINE(v_riga.Nome || ' ' || v_riga.Cognome);
  END LOOP;
  CLOSE c_stud;
END;
```
- **Attributi del cursore insegnati nel corso**: **solo `%NOTFOUND` e `%ROWCOUNT`** *(MAI `%FOUND`, `%ISOPEN`, `SQL%ROWCOUNT` — 0 occorrenze nel programma!)*.
- **Forme compatte (consigliatissime per cursori statici — niente `OPEN`/`FETCH`/`CLOSE` manuali!)**:
  ```sql
  -- Con cursore dichiarato:
  FOR rec IN c_stud LOOP ... END LOOP;

  -- Cursore "al volo" (Lez. 22, slide 8):
  FOR rec IN (SELECT ... FROM ... WHERE ...) LOOP
    -- accesso via rec.colonna (non aprire manualmente il cursore, pena CURSOR_ALREADY_OPEN!)
  END LOOP;
  ```
- *(Cursori parametrici `CURSOR c (p_soglia NUMBER) IS SELECT ... WHERE x >= p_soglia; OPEN c(100);` presenti in `2023_DBS1_NOTE` §13.5.3).*

---

## 3. Le 8 Eccezioni Predefinite, `WHEN OTHERS` e `SQLERRM` (Lezione 22)

| # | Eccezione predefinita | Quando viene sollevata |
|---|---|---|
| 1 | **`CURSOR_ALREADY_OPEN`** | Tentativo di `OPEN` su cursore già aperto (es. dentro un `FOR rec IN cur`). |
| 2 | **`DUP_VAL_ON_INDEX`** | Inserimento di valore duplicato su colonna con vincolo `PRIMARY KEY` o `UNIQUE`. |
| 3 | **`INVALID_CURSOR`** | Operazione illegale su cursore (es. `CLOSE` o `FETCH` su cursore non aperto). |
| 4 | **`INVALID_NUMBER`** | Conversione stringa → numero fallita dentro uno **statement SQL**. |
| 5 | **`NO_DATA_FOUND`** | `SELECT ... INTO` restituisce 0 righe *(MAI sollevata da `COUNT`/`SUM`/`AVG` né da `FETCH` a fine cursore!)*. |
| 6 | **`TOO_MANY_ROWS`** | `SELECT ... INTO` restituisce più di 1 riga. |
| 7 | **`VALUE_ERROR`** | Errore aritmetico, troncamento/lunghezza variabile, o conversione stringa → numero fallita in **PL/SQL procedurale**. |
| 8 | **`ZERO_DIVIDE`** | Divisione per zero. |

- **Regole su `EXCEPTION`**:
  - Gli errori nella sezione **`DECLARE`** (prima di `BEGIN`) **NON** sono intercettati dal blocco `EXCEPTION` interno (si propagano all'esterno).
  - **`WHEN OTHERS THEN`** va sempre per ultima (è più pesante perché il DBMS deve identificare il tipo a runtime).
  - **Diagnostica**: usa **`DBMS_OUTPUT.PUT_LINE(SQLERRM);`** *(o `DBMS_UTILITY.format_error_stack`)*. **⛔ MAI usare `SQLCODE`** (0 occorrenze nel programma!).
  - **Eccezioni utente**: `RAISE_APPLICATION_ERROR(-20001, 'messaggio');` (range `-20999 .. -20000`) oppure `e_err EXCEPTION; PRAGMA EXCEPTION_INIT(e_err, -20000); ... RAISE e_err;`.

---

## 4. Funzioni Stringa Ammesse (Regola 2026 + Tabella Lezione 23)

> **⚠️ REGOLA TASSATIVA DAGLI APPELLI 2026 (`21-01-2026` e `22-06-2026`):**  
> Il riquadro stampato in Seconda Parte limita le funzioni stringa ammesse a **7 sole funzioni** (tutte le altre vanno concordate con il docente):
>
> **`INSTR()` · `SUBSTR()` · `CONCAT()` · `LENGTH()` · `LTRIM()` · `RTRIM()` · `TRIM()`**
>
> *(Più l'operatore di concatenazione `||`, che equivale a `CONCAT`.)*

### Tabella Completa delle 14 Funzioni Stringa Oracle di Lezione 23 *(Indicizzazione 1-BASED!)*

*(Il primo carattere di una stringa Oracle è sempre in posizione **`1`**, NON `0`!)*

| Funzione | Ammessa 2026 | Firma & Esempio (Lez. 23, pp. 10–11) | Risultato | Note critiche |
|---|:---:|---|---|---|
| **`INSTR`** | ✅ | `INSTR('This is a playlist', 'is')`<br>`INSTR(str, substr, pos_inizio)` | `3` | Posizione **1-based** (`0` se non trovata!). Supporta 3° arg. `pos_inizio` (e 4° `occorrenza`). |
| **`SUBSTR`** | ✅ | `SUBSTR('Oracle Substring', 1, 6)`<br>`SUBSTR(str, pos_inizio [, lunghezza])` | `'Oracle'` | **⚠ Il 3° argomento è la LUNGHEZZA, NON l'indice finale!** Se omesso, estrae fino alla fine. |
| **`CONCAT`** | ✅ | `CONCAT('A', 'BC')` | `'ABC'` | Solo 2 argomenti; in alternativa usa `'A' \|\| 'BC'`. |
| **`LENGTH`** | ✅ | `LENGTH('ABC')` | `3` | Numero di caratteri (`NULL` se stringa vuota `''`!). |
| **`TRIM`** | ✅ | `TRIM(' ABC ')` | `'ABC'` | Rimuove spazi da inizio e fine (con carattere: `TRIM('x' FROM s)`). |
| **`RTRIM`** | ✅ | `RTRIM('a, b, ', ', ')` | `'a, b'` | Rimuove caratteri del set dal lato **destro** (ideale per togliere l'ultimo `,` o `;`!). |
| **`LTRIM`** | ✅ | `LTRIM(' ABC')` | `'ABC'` | Rimuove spazi/caratteri dal lato **sinistro** *(ammessa dal 2026)*. |
| `REPLACE` | *(solo L23)* | `REPLACE('JACK AND JOND','J','BL')` | `'BLACK AND BLOND'` | Sostituisce sottostringa *(non nelle 7 del 2026)*. |
| `UPPER` | *(solo L23)* | `UPPER('Abc')` | `'ABC'` | Fondamentale per controlli Data Dictionary (`TABLE_NAME = UPPER(...)`). |
| `LOWER` | *(solo L23)* | `LOWER('Abc')` | `'abc'` | Converte in minuscolo. |
| `RPAD` | *(solo L23)* | `RPAD('ABC', 5, '*')` | `'ABC**'` | Padding a destra. |
| `ASCII` / `CHR` / `INITCAP` / `TRANSLATE` | *(solo L23)* | `ASCII('A')→65`, `CHR(65)→'A'`, `INITCAP('hi there')→'Hi There'` | — | Citati nella tabella di Lez. 23, rari negli esami. |

---

## 5. Il Loop Perfetto di Parsing con Separatore (`INSTR` + `SUBSTR`)

### 5.1 I 3 Bug delle Slide di Lezione 23 (pp. 16–17) da Correggere SEMPRE!
Nelle slide di Lezione 23 il loop dimostrativo contiene 3 imperfezioni che **non devi copiare**:
1. **Variabile chiamata `FROM`**: è una parola riservata SQL → chiamala **`v_from`** (o `v_inizio`).
2. **`SUBSTR(s, v_from, curpos - 1)`**: sbaglia dal 2° token in poi perché il 3° parametro è la **lunghezza**, non la posizione finale → scrivi sempre **`SUBSTR(s, v_from, v_curpos - v_from)`**!
3. **`EXIT WHEN curpos = 0;` prima di estrarre il token**: salta l'**ultimo token** se la stringa non termina con il separatore (es. `'a;b;c'` perderebbe `'c'`)!

### 5.2 Le 2 Versioni Bug-Free (100% Funzioni Ammesse 2026)

#### Versione A — Con Sentinella (la più breve, pulita e sicura all'esame!)
```sql
-- Funziona sia per 'a;b;c' sia per 'a;b;c;' (gestisce anche un solo elemento 'a'!)
v_str  := TRIM(p_input) || ';';   -- aggiungo il separatore sentinella in coda
v_from := 1;

LOOP
  v_curpos := INSTR(v_str, ';', v_from);
  EXIT WHEN v_curpos = 0;

  v_token := TRIM(SUBSTR(v_str, v_from, v_curpos - v_from));

  IF v_token IS NOT NULL THEN     -- salta eventuali token vuoti (es. ';;' o ';' finale)
    -- elabora v_token ...
  END IF;

  v_from := v_curpos + 1;
END LOOP;
```

#### Versione B — Con ramo `IF v_curpos = 0` (senza modificare la stringa)
```sql
v_from := 1;
LOOP
  v_curpos := INSTR(p_input, ';', v_from);
  IF v_curpos = 0 THEN
    v_token := TRIM(SUBSTR(p_input, v_from));                 -- estrae fino a fine stringa
  ELSE
    v_token := TRIM(SUBSTR(p_input, v_from, v_curpos - v_from));
  END IF;

  IF v_token IS NOT NULL THEN
    -- elabora v_token ...
  END IF;

  EXIT WHEN v_curpos = 0;
  v_from := v_curpos + 1;
END LOOP;
```

### 5.3 Variante a Doppio Separatore (`data#cod1,cod2,...` — es. `09-07-2024` Ex 6)
Quando la stringa ha due sezioni divise da un primo separatore (`#`) e la seconda sezione è una lista divisa da `,`:
```sql
v_pos_hash := INSTR(p_input, '#');
IF v_pos_hash = 0 THEN
  RAISE_APPLICATION_ERROR(-20001, 'Formato input non valido: manca il separatore #');
END IF;

v_data  := TRIM(SUBSTR(p_input, 1, v_pos_hash - 1));
v_lista := TRIM(SUBSTR(p_input, v_pos_hash + 1));

-- Poi applico la Versione A su v_lista con separatore ','
v_str  := v_lista || ',';
v_from := 1;
LOOP
  v_curpos := INSTR(v_str, ',', v_from);
  EXIT WHEN v_curpos = 0;
  v_cod := TRIM(SUBSTR(v_str, v_from, v_curpos - v_from));
  ...
  v_from := v_curpos + 1;
END LOOP;
```
*(Per triple `col1,op,val1;col2,op,val2` di Lez. 24 p. 12: loop esterno su `;`, poi dentro ogni token due `INSTR` su `,` per estrarre i 3 campi.)*

---

## 6. SQL Dinamico, Cursori Dinamici e Controlli (Lezioni 23–24)

### 6.1 I 2 Meccanismi Oracle del Corso (Scegli Quello Giusto!)

1. **`EXECUTE IMMEDIATE v_cmd [INTO v_var];`** *(nelle slide talvolta scritto `EXECUTE IMMEDIATELY`: in Oracle è sempre **`EXECUTE IMMEDIATE`**!)*
   - Usa per: **singolo comando DDL/DML** (`ALTER TABLE`, `INSERT`, `UPDATE`, `DELETE`) oppure **`SELECT` che restituisce esattamente 1 riga** (`INTO v_var`).
2. **`SYS_REFCURSOR` + `OPEN v_cur FOR v_cmd;`** *(nelle slide talvolta scritto `SYS_REF.CURSOR`: in Oracle è sempre **`SYS_REFCURSOR`**!)*
   - **OBBLIGATORIO** per ogni **query dinamica multi-riga** (cioè il **100% degli esercizi di SQL dinamico usciti negli esami 2022–2026**!):
   ```sql
   DECLARE
     v_cur  SYS_REFCURSOR;
     v_cmd  VARCHAR2(4000);
     v_val1 VARCHAR2(200);
     v_val2 VARCHAR2(200);
   BEGIN
     -- costruisco v_cmd dinamicamente ...
     OPEN v_cur FOR v_cmd;
     LOOP
       FETCH v_cur INTO v_val1, v_val2;
       EXIT WHEN v_cur%NOTFOUND;
       ...
     END LOOP;
     CLOSE v_cur;
   END;
   ```

### 6.2 Controlli Preventivi su Input e Data Dictionary (Lez. 23, pp. 13, 17, 19–24)
La professoressa insiste molto sui controlli prima di eseguire SQL dinamico:
- **Controllo input vuoto**: `IF p_input IS NULL OR LENGTH(TRIM(p_input)) = 0 THEN RETURN ''; END IF;` (o `RAISE_APPLICATION_ERROR`).
- **Controllo esistenza tabelle e colonne nel Data Dictionary** *(quando la procedura riceve nomi di tabelle/colonne in input, es. Lez. 23–24)*:
  - I metadati Oracle sono salvati in **MAIUSCOLO** → confrontare sempre con **`UPPER(...)`** e usare **`COUNT(*)`** (così non scatta `NO_DATA_FOUND`)!
  - Viste Oracle reali: **`ALL_ALL_TABLES`** (`TABLE_NAME`) e **`ALL_TAB_COLUMNS`** (`TABLE_NAME`, `COLUMN_NAME`) *(nelle slide compaiono informalmente `TABLENAME` e `ALL_ALL_COLUMNS`)*.
  ```sql
  SELECT COUNT(*) INTO v_cnt FROM ALL_ALL_TABLES  WHERE TABLE_NAME  = UPPER(p_tab);
  SELECT COUNT(*) INTO v_cnt FROM ALL_TAB_COLUMNS WHERE TABLE_NAME  = UPPER(p_tab)
                                                    AND COLUMN_NAME = UPPER(p_col);
  ```

### 6.3 Le 6 Regole Auree dell'SQL Dinamico (+ Lista Nera Anti-AI!)

1. **Spazi bianchi tra clausole** (segnato in rosso in Lez. 23 p. 13): metti sempre uno spazio prima/dopo `SELECT`, `FROM`, `WHERE`, `AND`, `OR`, `INTERSECT`, `ORDER BY` (es. `'SELECT CodA FROM ARTICOLO WHERE 1 = 1'`).
2. **Apici singoli raddoppiati `''''`**: dentro una stringa PL/SQL, un apice letterale SQL si scrive `''`:
   - Valore esatto: `v_cmd := v_cmd || ' AND CodIns = ''' || v_cod || '''';` → genera ` AND CodIns = 'INF01'`
   - Pattern `LIKE`: `v_cmd := v_cmd || ' AND Descrizione LIKE ''%' || v_parola || '%''';` → genera ` AND Descrizione LIKE '%rete%'`
3. **NIENTE `;` finale dentro la stringa `v_cmd`!** (Ignora il refuso `|| ';'` di Lez. 24 p. 11: in Oracle `OPEN v_cur FOR v_cmd` fallisce con errore di sintassi se `v_cmd` termina con `;`).
4. **Pulizia sicura dei separatori**:
   - Usa **`RTRIM(v_out, ';')`** o **`RTRIM(v_out, ',')`** solo per singoli caratteri separatori finali.
   - **⚠️ MAI fare `RTRIM(v_cmd, ' AND ')`!** In Oracle `RTRIM` rimuove qualunque carattere presente nel set `{' ','A','N','D'}`, rischiando di divorare la fine della parola precedente! Per evitare `' AND '` / `' OR '` / `' INTERSECT '` di troppo, usa **`WHERE 1 = 1`** (per `AND`) oppure un flag **`v_primo BOOLEAN := TRUE;`**!
5. **Chiudi sempre il cursore**: `CLOSE v_cur;` dopo `END LOOP;`.
6. **⛔ LISTA NERA ANTI-AI (0 occorrenze nel programma — VIETATI!):**
   - **ZERO `DBMS_SQL`**
   - **ZERO `LISTAGG`, `STRING_AGG`, `ARRAY_AGG`**
   - **ZERO `REGEXP_SUBSTR`, `REGEXP_LIKE`, `REGEXP_COUNT`, `REGEXP_REPLACE`**
   - **ZERO `SPLIT_PART`, `STRING_TO_ARRAY`, `STRPOS`, `POSITION`**
   - **ZERO `BULK COLLECT`, `FORALL`, collezioni `TYPE ... IS TABLE OF` / `VARRAY`**
   - **ZERO bind variables `:1` / `$1` (il corso costruisce `v_cmd` per concatenazione `||`)**
   - **ZERO `COALESCE`, `CASE`, `SQLCODE`, `%FOUND`, `%ISOPEN`, `PL/pgSQL $$`**.

---

## 7. I 4 Archetipi Universali degli Esercizi 6–7 (Coprono il 100% delle 15 Tracce!)

### Mappa Completa di Tutte le Tracce d'Esame (2022–2026)

| Archetipo | Schema del problema | Tracce reali coperte |
|---|---|---|
| **Archetipo A** | SQL Dinamico: **"TUTTE le parole contenute in `Descrizione` (`LIKE '%w1%' AND ...`)"** | `19-01-2023` Ex 7 (sep. `-`, `LIBRO`), **`21-01-2026` Ex 6** (sep. `#`, `ARTICOLO`) |
| **Archetipo B** | SQL Dinamico: **"TUTTI gli ID/elementi della lista (`INTERSECT` o `IN + GROUP BY HAVING COUNT(DISTINCT) = n`)"** | `22-12-2022/A` Ex 3 (sep. `@`, `ELIMINATO`), `09-01-2024` Ex 7 (sep. `;`, `ACCERTAMENTO`), **`09-07-2024` Ex 6** (doppio sep. `#` e `,`, `ESAMI`), `23-04-2024` Ex 6 (sep. `-`, `SCRIVE`), `15-01-2025` Ex 6 (sep. `;`, `PREPARAZIONE`) |
| **Archetipo C** | SQL Dinamico: **"ALMENO UNO (`OR` / `IN`) oppure elenco per OGNI elemento in input"** | `22-12-2022/B` Ex 3 (sep. `@`, metodi coperti senza duplicati), `14-06-2023` Ex 5 (sep. `;`, nucleo familiare per ogni CF), **`13-09-2023` Ex 6** (sep. `@`, al più 100 post con almeno 1 keyword) |
| **Archetipo D** | **PL/SQL Statico** (procedura o funzione): cursore + formattazione `,`/`;` o algoritmo/tabella statistiche | `22-12-2022/A` Ex 2 (cammino pezzo), `22-12-2022/B` Ex 2 (test più recente), `19-01-2023` Ex 6 (`STATISTICHE`), **`27-04-2023` Ex 5** (**h-index**), `09-01-2024` Ex 6 (guadagni strutture), **`22-06-2026` Ex 7** (missioni critiche drone) |

*(Gli appelli `10-11-2023 Compito A` e `Compito C` erano di sola Prima Parte.)*

---

### Archetipo A — SQL Dinamico: "TUTTE le parole nella `Descrizione`"
**Tracce:** `19-01-2023` Ex 7, `21-01-2026` Ex 6.  
**Strategia vincente:** inizializza `v_cmd := 'SELECT ... FROM Tab WHERE 1 = 1';`, estrai ogni parola con il loop sentinella e accoda `' AND Descrizione LIKE ''%' || v_parola || '%'''`. Apri `SYS_REFCURSOR` su `v_cmd`, concatena i risultati separati da `,` e `;`, chiudi il cursore e applica `RTRIM(v_out, ';')`.

#### Svolgimento esemplare — `21-01-2026` Ex 6 *(100% sole 7 funzioni ammesse 2026!)*
```sql
CREATE OR REPLACE FUNCTION cerca_articoli_parole (
  p_parole IN VARCHAR2
) RETURN VARCHAR2
IS
  v_str     VARCHAR2(4000);
  v_from    INTEGER := 1;
  v_curpos  INTEGER;
  v_parola  VARCHAR2(200);
  v_n       INTEGER := 0;

  v_cmd     VARCHAR2(4000) := 'SELECT CodA, Nome, Descrizione FROM ARTICOLO WHERE 1 = 1';
  v_cur     SYS_REFCURSOR;
  v_coda    ARTICOLO.CodA%TYPE;
  v_nome    ARTICOLO.Nome%TYPE;
  v_desc    ARTICOLO.Descrizione%TYPE;
  v_out     VARCHAR2(32767) := '';
BEGIN
  IF p_parole IS NULL OR LENGTH(TRIM(p_parole)) = 0 THEN
    RETURN '';
  END IF;

  -- 1) Parsing parole separate da '#' con sentinella e costruzione WHERE dinamica
  v_str := TRIM(p_parole) || '#';
  LOOP
    v_curpos := INSTR(v_str, '#', v_from);
    EXIT WHEN v_curpos = 0;

    v_parola := TRIM(SUBSTR(v_str, v_from, v_curpos - v_from));
    IF v_parola IS NOT NULL THEN
      v_cmd := v_cmd || ' AND Descrizione LIKE ''%' || v_parola || '%''';
      v_n   := v_n + 1;
    END IF;

    v_from := v_curpos + 1;
  END LOOP;

  IF v_n = 0 THEN
    RETURN '';
  END IF;

  -- 2) Esecuzione query dinamica multi-riga tramite SYS_REFCURSOR
  OPEN v_cur FOR v_cmd;
  LOOP
    FETCH v_cur INTO v_coda, v_nome, v_desc;
    EXIT WHEN v_cur%NOTFOUND;
    v_out := v_out || v_coda || ',' || v_nome || ',' || v_desc || ';';
  END LOOP;
  CLOSE v_cur;

  RETURN RTRIM(v_out, ';');
END cerca_articoli_parole;
```
> *Per `19-01-2023` Ex 7 basta cambiare 3 cose*: separatore `'-'`, `SELECT Titolo FROM LIBRO WHERE 1 = 1`, e nel loop `v_out := v_out || v_titolo || ';';`!

---

### Archetipo B — SQL Dinamico: "TUTTI gli ID / elementi della lista"
**Tracce:** `22-12-2022/A` Ex 3, `09-01-2024` Ex 7, `09-07-2024` Ex 6, `23-04-2024` Ex 6, `15-01-2025` Ex 6.

Esistono **2 tecniche SQL dinamiche eccellenti** per esprimere il "TUTTI":
1. **Tecnica B1 — `INTERSECT` dinamico *(consigliata: 100% immune a duplicati nella lista in input!)***: per ogni elemento `x_i` costruisci `SELECT id_target FROM Tab WHERE elem = 'x_i' [AND ...]` e li unisci con `' INTERSECT '` usando un flag `v_primo BOOLEAN := TRUE;`.
2. **Tecnica B2 — `IN (...) GROUP BY ... HAVING COUNT(DISTINCT elem) = v_n`**: costruisci la lista `('x1','x2',...)` e filtri con `GROUP BY id_target HAVING COUNT(DISTINCT elem) = v_n` *(presuppone che gli elementi in input siano distinti)*.

#### Svolgimento esemplare B1 (con doppio separatore `#` e `,`) — `09-07-2024` Ex 6
*(Input: `'data#cod1,cod2,...'` → studenti che hanno sostenuto TUTTI gli insegnamenti entro quella data).*
```sql
CREATE OR REPLACE FUNCTION studenti_tutti_esami (
  p_input IN VARCHAR2
) RETURN VARCHAR2
IS
  v_pos_hash INTEGER;
  v_data     VARCHAR2(50);
  v_lista    VARCHAR2(4000);
  v_str      VARCHAR2(4000);
  v_from     INTEGER := 1;
  v_curpos   INTEGER;
  v_cod      VARCHAR2(100);
  v_primo    BOOLEAN := TRUE;

  v_cmd      VARCHAR2(32767) := '';
  v_cur      SYS_REFCURSOR;
  v_matr     STUDENTE.Matr%TYPE;
  v_out      VARCHAR2(32767) := '';
BEGIN
  IF p_input IS NULL OR LENGTH(TRIM(p_input)) = 0 THEN
    RETURN '';
  END IF;

  -- 1) Separazione delle due parti su '#'
  v_pos_hash := INSTR(p_input, '#');
  IF v_pos_hash = 0 THEN
    RAISE_APPLICATION_ERROR(-20001, 'Input non valido: separatore # assente.');
  END IF;

  v_data  := TRIM(SUBSTR(p_input, 1, v_pos_hash - 1));
  v_lista := TRIM(SUBSTR(p_input, v_pos_hash + 1));

  IF v_data IS NULL OR v_lista IS NULL THEN
    RETURN '';
  END IF;

  -- 2) Parsing lista codici separati da ',' e costruzione query dinamica con INTERSECT
  v_str := v_lista || ',';
  LOOP
    v_curpos := INSTR(v_str, ',', v_from);
    EXIT WHEN v_curpos = 0;

    v_cod := TRIM(SUBSTR(v_str, v_from, v_curpos - v_from));
    IF v_cod IS NOT NULL THEN
      IF NOT v_primo THEN
        v_cmd := v_cmd || ' INTERSECT ';
      END IF;
      -- (Formato data assunto 'YYYY-MM-DD'; adattare a 'DD/MM/YYYY' se specificato)
      v_cmd := v_cmd
               || 'SELECT Matr FROM ESAMI WHERE CodIns = ''' || v_cod
               || ''' AND Data <= TO_DATE(''' || v_data || ''', ''YYYY-MM-DD'')';
      v_primo := FALSE;
    END IF;

    v_from := v_curpos + 1;
  END LOOP;

  IF v_primo THEN
    RETURN '';
  END IF;

  -- 3) Esecuzione con SYS_REFCURSOR
  OPEN v_cur FOR v_cmd;
  LOOP
    FETCH v_cur INTO v_matr;
    EXIT WHEN v_cur%NOTFOUND;
    v_out := v_out || v_matr || ';';
  END LOOP;
  CLOSE v_cur;

  RETURN RTRIM(v_out, ';');
END studenti_tutti_esami;
```

#### Variante compatta B2 (`IN + HAVING COUNT(DISTINCT)`) — es. `23-04-2024` Ex 6 (`ORCID` separati da `'-'`)
```sql
-- Nel loop di parsing accumulo v_in_list e conto v_n (per ORCID distinti):
--   v_in_list := v_in_list || '''' || v_orcid || ''',';
--   v_n := v_n + 1;
-- Dopo il loop:
v_cmd := 'SELECT DOI FROM SCRIVE WHERE ORCID IN (' || RTRIM(v_in_list, ',')
         || ') GROUP BY DOI HAVING COUNT(DISTINCT ORCID) = ' || v_n;
-- Poi OPEN v_cur FOR v_cmd; ...
```
> *Identico adattamento immediato* per:
> - `22-12-2022/A` Ex 3: `SELECT Pezzo FROM ELIMINATO WHERE CodP = '...'` con `INTERSECT` (sep. `@`);
> - `09-01-2024` Ex 7: `SELECT R.CF FROM RICOVERO R JOIN ACCERTAMENTO_EFFETTUATO A ON R.CodiceR = A.CodiceR WHERE A.CodiceA = '...'` con `INTERSECT` (sep. `;`);
> - `15-01-2025` Ex 6: `SELECT P.nome FROM PIATTO P JOIN PREPARAZIONE PR ON P.idPiatto = PR.idPiatto JOIN INGREDIENTI I ON PR.idIngr = I.idIngr WHERE I.nome = '...'` (o `PR.idIngr = '...'` se la lista contiene ID) con `INTERSECT` (sep. `;`), output sep. `,`.

---

### Archetipo C — SQL Dinamico: "ALMENO UNO (`OR`/`IN`) o Elenco per OGNI Elemento in Input"
**Tracce:** `13-09-2023` Ex 6 (almeno una keyword nei post, al più 100), `22-12-2022/B` Ex 3 (metodi senza duplicati coperti dai test in input → `SELECT DISTINCT ... WHERE CodT IN (...)`), `14-06-2023` Ex 5 (per OGNI CF in input, nucleo familiare ordinato per età decrescente → loop su ogni CF che costruisce ed esegue `OPEN v_cur FOR v_cmd` per quel CF, concatenando `,` tra membri e `;` tra nuclei!).

#### Svolgimento esemplare — `13-09-2023` Ex 6 (Al più 100 post con ALMENO UNA keyword separata da `@`)
```sql
CREATE OR REPLACE PROCEDURE cerca_post_keywords (
  p_keywords IN  VARCHAR2,
  p_out      OUT VARCHAR2
)
IS
  v_str     VARCHAR2(4000);
  v_from    INTEGER := 1;
  v_curpos  INTEGER;
  v_kw      VARCHAR2(200);
  v_primo   BOOLEAN := TRUE;

  v_cmd     VARCHAR2(32767) := 'SELECT IdPost FROM Post WHERE ';
  v_cur     SYS_REFCURSOR;
  v_idpost  Post.IdPost%TYPE;
  v_cnt     INTEGER := 0;
BEGIN
  p_out := '';
  IF p_keywords IS NULL OR LENGTH(TRIM(p_keywords)) = 0 THEN
    RETURN;
  END IF;

  -- 1) Parsing su '@' e costruzione condizioni OR (usando flag v_primo per evitare OR iniziale!)
  v_str := TRIM(p_keywords) || '@';
  LOOP
    v_curpos := INSTR(v_str, '@', v_from);
    EXIT WHEN v_curpos = 0;

    v_kw := TRIM(SUBSTR(v_str, v_from, v_curpos - v_from));
    IF v_kw IS NOT NULL THEN
      IF NOT v_primo THEN
        v_cmd := v_cmd || ' OR ';
      END IF;
      v_cmd   := v_cmd || 'Testo LIKE ''%' || v_kw || '%''';
      v_primo := FALSE;
    END IF;

    v_from := v_curpos + 1;
  END LOOP;

  IF v_primo THEN
    RETURN;
  END IF;

  -- 2) Cursore dinamico con limite esplicito a 100 post (portabile e chiarissimo!)
  OPEN v_cur FOR v_cmd;
  LOOP
    FETCH v_cur INTO v_idpost;
    EXIT WHEN v_cur%NOTFOUND OR v_cnt >= 100;
    p_out := p_out || v_idpost || ';';
    v_cnt := v_cnt + 1;
  END LOOP;
  CLOSE v_cur;

  p_out := RTRIM(p_out, ';');
END cerca_post_keywords;
```

> **Schema rapido per `14-06-2023` Ex 5 (Per OGNI CF in input, nucleo familiare ordinato per età decrescente):**
> Nel loop di parsing su `';'`, per ogni `v_cf` costruisci la query dinamica:
> ```sql
> v_cmd := 'SELECT P.CF, P.Nome, P.Cognome, TRUNC(MONTHS_BETWEEN(SYSDATE, P.DataN) / 12) AS Eta '
>       || 'FROM PERSONA P JOIN COMPFAMIGLIA C ON P.CF = C.codMembro '
>       || 'WHERE C.codFamiglia IN (SELECT codFamiglia FROM COMPFAMIGLIA WHERE codMembro = ''' || v_cf || ''') '
>       || 'ORDER BY P.DataN ASC'; -- data di nascita crescente = eta decrescente!
> ```
> Apri `v_cur FOR v_cmd`, concatena i componenti con `','`, chiudi `v_cur`, aggiungi `';'` tra un nucleo e il successivo e fai `RTRIM(v_out, ';')` finale. *(Nota: ordinare per `P.DataN ASC` garantisce l'ordine di età decrescente senza dipendere da arrotondamenti dell'età!)*

---

### Archetipo D — Procedura / Funzione PL/SQL Statica (Cursore, Formattazione `,`/`;` o Algoritmo)
**Tracce:** `22-06-2026` Ex 7 (missioni critiche), `27-04-2023` Ex 5 (h-index), `19-01-2023` Ex 6 (`STATISTICHE`), `09-01-2024` Ex 6 (guadagni strutture), `22-12-2022/A` Ex 2 (cammino pezzo), `22-12-2022/B` Ex 2 (metodi coperti con test più recente).

#### Svolgimento esemplare D1 — `22-06-2026` Ex 7 (Missioni critiche di un drone + messaggio caso vuoto)
```sql
CREATE OR REPLACE PROCEDURE stampa_missioni_critiche (
  p_id_drone IN DRONE.IdDrone%TYPE
)
IS
  CURSOR cur_critiche IS
    SELECT M.IdMissione, M.CodZona, Z.NomeZona, M.Priorità
    FROM MISSIONE M
         JOIN ZONA Z ON M.IdParco = Z.IdParco AND M.CodZona = Z.CodZona
    WHERE M.IdDrone = p_id_drone
      AND (
        M.Priorità = 'URGENTE'
        OR Z.LivelloRischio = 'ALTO'
        OR EXISTS (
          SELECT 1
          FROM RICHIESTA_SENSORE R JOIN SENSORE S ON R.IdSensore = S.IdSensore
          WHERE R.IdMissione = M.IdMissione
            AND S.CostoOrario > 100
        )
      );

  v_out VARCHAR2(32767) := '';
BEGIN
  FOR rec IN cur_critiche LOOP
    v_out := v_out || rec.IdMissione || ',' || rec.CodZona || ','
             || rec.NomeZona || ',' || rec.Priorità || ';';
  END LOOP;

  IF v_out IS NULL THEN
    DBMS_OUTPUT.PUT_LINE('Il drone non ha missioni critiche');
  ELSE
    DBMS_OUTPUT.PUT_LINE(RTRIM(v_out, ';'));
  END IF;
END stampa_missioni_critiche;
```
> *Dettagli chiave*: (1) `JOIN ZONA` su **entrambe** le colonne della PK composta `(IdParco, CodZona)`; (2) `EXISTS` per il terzo criterio (evita righe duplicate se una missione richiede più sensori con `CostoOrario > 100`!); (3) controllo `IF v_out IS NULL` per stampare il messaggio esatto richiesto quando non ci sono risultati.

#### Svolgimento esemplare D2 — `27-04-2023` Ex 5 (Algoritmo **h-index** di un autore)
```sql
CREATE OR REPLACE FUNCTION calcola_h_index (
  p_orcid IN AUTORE.ORCID%TYPE
) RETURN INTEGER
IS
  -- Articoli dell'autore ordinati per numero DECRESCENTE di citazioni (LEFT JOIN per includere 0 cit.)
  CURSOR cur_cit IS
    SELECT S.DOI, COUNT(B.DOI) AS NumCit
    FROM SCRIVE S
         LEFT OUTER JOIN BIBLIOGRAFIA B ON S.DOI = B.DOICitato
    WHERE S.ORCID = p_orcid
    GROUP BY S.DOI
    ORDER BY COUNT(B.DOI) DESC;

  v_pos INTEGER := 0;
  v_h   INTEGER := 0;
BEGIN
  FOR rec IN cur_cit LOOP
    v_pos := v_pos + 1;
    IF rec.NumCit >= v_pos THEN
      v_h := v_pos;
    ELSE
      EXIT;   -- ordinati decrescenti: nessun articolo successivo puo soddisfare NumCit >= v_pos
    END IF;
  END LOOP;

  RETURN v_h;
END calcola_h_index;
```

#### Traccia rapida per gli altri 4 esercizi statici di Archetipo D:
- **`19-01-2023` Ex 6 (`STATISTICHE(CF, Anno, NumPrestiti, NumPren)`)**: scorri `FOR rec IN (SELECT CF, Anno FROM (... UNION ...))` (unione di `(Utente, EXTRACT(YEAR FROM DataE))` da `PRESTITO` e `(Utente, EXTRACT(YEAR FROM Data))` da `PRENOTAZIONE` così copri anche gli anni con soli prestiti o sole prenotazioni!), calcola i due `COUNT(*)` e fai `INSERT INTO STATISTICHE VALUES (rec.CF, rec.Anno, v_n_prest, v_n_pren);`.
- **`09-01-2024` Ex 6 (Guadagni strutture tra due date `p_da`, `p_a`)**: `CURSOR` con `JOIN STRUTTURA – RICOVERO – ACCERTAMENTO_EFFETTUATO – ACCERTAMENTO` filtrato su `AE.Data BETWEEN p_da AND p_a`, `GROUP BY S.CodStruttura, S.Nome, S.Indirizzo`, `SUM(A.Costo)` ordinato `DESC`; loop che formatta `Cod,Nome,Indirizzo,Guadagno;` + `RTRIM(..., ';')` nel parametro `OUT`.
- **`22-12-2022/A` Ex 2 (Cammino di un pezzo in partita)**: `CURSOR` su `SELECT X, Y FROM TAB WHERE CodP = p_codp AND Pezzo = p_pezzo ORDER BY OrdMossa ASC`, formatta `rec.X || ',' || rec.Y || ';'` + `RTRIM(..., ';')`.
- **`22-12-2022/B` Ex 2 (Metodi coperti di una classe — solo test più recente per metodo)**: `CURSOR` su `METODO M JOIN COPERTURAM CM ... JOIN TESTEXEC TE ... WHERE M.CodC = p_codc AND TE.Data = (SELECT MAX(TE2.Data) FROM COPERTURAM CM2 JOIN TESTEXEC TE2 ON CM2.CodE = TE2.CodE WHERE CM2.CodM = M.CodM)` e concatena `','` + `RTRIM(..., ',')`.

---

## 8. Checklist Finale Pre-Consegna (Esercizi 6 e 7)

- [ ] **1. `PROCEDURE` vs `FUNCTION`**: hai rispettato ciò che chiede la traccia (`RETURN` per funzione, `OUT` o `DBMS_OUTPUT.PUT_LINE` per procedura) e **non** hai scritto `DECLARE` dopo `IS`?
- [ ] **2. SQL Dinamico realmente usato**: se la traccia lo impone, la stringa `v_cmd` varia davvero a runtime in base all'input ed è eseguita con **`SYS_REFCURSOR` + `OPEN v_cur FOR v_cmd`** (multi-riga) o **`EXECUTE IMMEDIATE`** (1 riga / DDL)?
- [ ] **3. Loop di parsing corretto**: nessuna variabile chiamata `FROM`, `SUBSTR(s, v_from, v_curpos - v_from)` (lunghezza!), ultimo token gestito (con sentinella o `IF v_curpos = 0`), input vuoto gestito.
- [ ] **4. Stringa dinamica pulita**: spazi tra tutte le clausole, apici raddoppiati `''''`, **nessun `;` finale** dentro `v_cmd`, `CLOSE v_cur;` dopo il loop, `RTRIM` usato solo su separatori finali (`,`, `;`).
- [ ] **5. Solo le 7 funzioni stringa ammesse (2026)**: `INSTR`, `SUBSTR`, `CONCAT`, `LENGTH`, `LTRIM`, `RTRIM`, `TRIM` (più `||`, `NVL`), **zero** `REGEXP_*`, `LISTAGG`, `STRING_AGG`, `SPLIT_PART`, `DBMS_SQL`, `BULK COLLECT`, `COALESCE`, `CASE`, `SQLCODE`, `%FOUND`, `%ISOPEN`.
- [ ] **6. Attributi cursore e cicli Oracle esatti**: `EXIT WHEN cur%NOTFOUND;` (senza underscore), `FOR i IN REVERSE 1..5`, `DBMS_OUTPUT.PUT_LINE(...)` (con underscore), caso risultato vuoto gestito (stringa vuota o messaggio richiesto dalla traccia).
