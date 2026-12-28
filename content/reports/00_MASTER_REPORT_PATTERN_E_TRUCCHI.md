# Master Report — Esame Scritto di Basi di Dati I (Prof. Mara Sangiovanni, UNINA)

> **Principio di fedeltà assoluta**: ogni singola regola, simbolo, sintassi, pattern, divieto e traccia in questo report è ricavato **esclusivamente** dal materiale ufficiale presente in `Prof-MaraSangiovanni/` (24 lezioni in slide A.A. 2024/25, appunti ufficiali UNINA, quaderni, esercizi corretti a penna rossa dalla professoressa, libro Elmasri–Navathe 7ª ed. nei soli paragrafi in programma e **tutte le 15 tracce scritte dal 2022 al 2026**). Nessun costrutto esterno è stato inventato.

---

## Indice della Documentazione in `report/`

| File | Contenuto | Quando usarlo |
| :--- | :--- | :--- |
| **`00_MASTER_REPORT_PATTERN_E_TRUCCHI.md`** *(questo file)* | Radiografia forense dell'esame, tracce ripetute/riusate, matrice dei pattern "Se vedi X → fai Y", Whitelist vs Blacklist **Anti-AI**, checklist di coerenza pre-consegna. | Punto di partenza e revisione pre-esame. |
| [`01_PERCORSO_ZERO_A_30L.md`](./01_PERCORSO_ZERO_A_30L.md) | Percorso adattivo da conoscenze nulle/minime a 30 e lode con 3 piani pronti (**Sprint 7 giorni**, **Standard 14 giorni**, **Completo 30 giorni**) e soglie di padronanza. | Per organizzare lo studio giorno per giorno. |
| [`02_PLAYBOOK_ESERCIZIO_1_ALGEBRA.md`](./02_PLAYBOOK_ESERCIZIO_1_ALGEBRA.md) | Simboli esatti AR (`\`, `←`, `ℱ`, no `÷`, no `γ`), 9 pattern d'esame pronti, trappole. | Prima Parte — Ex 01. |
| [`03_PLAYBOOK_ESERCIZIO_2_SQL.md`](./03_PLAYBOOK_ESERCIZIO_2_SQL.md) | Whitelist/Blacklist SQL, `CREATE VIEW`, 8 pattern query d'esame, coerenza `GROUP BY`. | Prima Parte — Ex 02. |
| [`04_PLAYBOOK_ESERCIZIO_3_VINCOLI.md`](./04_PLAYBOOK_ESERCIZIO_3_VINCOLI.md) | Le 4 categorie ufficiali, albero decisionale DDL vs `ASSERTION` vs `TRIGGER`, trappola implicazione. | Prima Parte — Ex 03. |
| [`05_PLAYBOOK_ESERCIZIO_4_RISTRUTTURAZIONE.md`](./05_PLAYBOOK_ESERCIZIO_4_RISTRUTTURAZIONE.md) | I 6 passi ufficiali, 3 strategie gerarchie + motivazioni pronte, mapping logico, correzioni a penna rossa della prof. | Prima Parte — Ex 04 (o 05). |
| [`06_PLAYBOOK_ESERCIZIO_5_TRIGGER.md`](./06_PLAYBOOK_ESERCIZIO_5_TRIGGER.md) | ECA Oracle PL/SQL, `BEFORE`/`AFTER`, `RAISE_APPLICATION_ERROR`, zero Mutating Table, 6 pattern trigger. | Seconda Parte — Ex 04/05/06. |
| [`07_PLAYBOOK_ESERCIZIO_6_7_PLSQL_DINAMICO.md`](./07_PLAYBOOK_ESERCIZIO_6_7_PLSQL_DINAMICO.md) | Procedure, Funzioni, Cursori, 8 Eccezioni, 7 Funzioni Stringa ammesse, loop `INSTR`/`SUBSTR` corretto, `SYS_REFCURSOR`, 4 archetipi SQL Dinamico. | Seconda Parte — Ex 05/06/07. |
| [`tracce-risolte/INDICE_TRACCE_E_RIPETIZIONI.md`](./tracce-risolte/INDICE_TRACCE_E_RIPETIZIONI.md) | Indice cronologico reale di tutte le 15 prove con discrepanze di data e matrice dei riusi. | Navigazione rapida tra le tracce. |
| [`tracce-risolte/2022-2023_TRACCE_RISOLTE.md`](./tracce-risolte/2022-2023_TRACCE_RISOLTE.md) | Tutte le 8 tracce 2022–2023 risolte e commentate 100% stile Sangiovanni (con Mermaid). | Confronto e simulazione. |
| [`tracce-risolte/2024-2026_TRACCE_RISOLTE.md`](./tracce-risolte/2024-2026_TRACCE_RISOLTE.md) | Tutte le 7 tracce 2024–2026 risolte e commentate 100% stile Sangiovanni (con Mermaid). | Confronto e simulazione. |

---

## 1. Anatomia Reale dello Scritto (15 Tracce Analizzate: 2022–2026)

L'esame scritto pesa per **2/3 del voto finale** (il restante 1/3 è il progetto di gruppo discusso all'orale; `Introduzione.pdf`, sl. 11). Le tracce sono redatte congiuntamente dai docenti **Mara Sangiovanni (Canale 1)** e **Silvio Barra (Canale 2)** e presentano una struttura estremamente regolare, che si manifesta in **due formati**:

### Formato A — Appello Completo Compatto (`2,5 ore`, 5–6 esercizi, 33–37 punti totali)
Usato negli appelli ordinari `27-04-2023`, `14-06-2023`, `13-09-2023`, `23-04-2024`, `14-06-2024`, `09-07-2024` *(cartella `09-04-2024`)*, `15-01-2025` *(cartella `01-01-2025`)*, `21-01-2026` *(cartella `06-03-2026`)*.
- **Esercizio 01** *(5–7 pt)*: Interrogazione in **Algebra Relazionale** *(con commento dei passaggi)*.
- **Esercizio 02** *(5–9 pt)*: Interrogazione in **SQL** *(spesso con invito esplicito: "eventualmente avvalendosi di viste")*.
- **Esercizio 03** *(5–8 pt)*: **3–5 Vincoli** da classificare (*tipologia*) e codificare in SQL (`CHECK`, `PK`, `UNIQUE`, `FK`, `ASSERTION`, raramente `TRIGGER`).
- **Esercizio 04 o 05** *(6 pt)*: **Ristrutturazione di un Class Diagram UML** (disegno + motivazione: ~4 pt) + **Traduzione nello Schema Logico** (~2 pt).
- **Esercizio 04 o 05** *(6 pt)*: **1 Trigger** (Oracle PL/SQL).
- **Esercizio 06** *(6–9 pt)*: **Funzione/Procedura in SQL Dinamico** *(presente nel 90% delle prove complete, con nota perentoria: "L'esercizio non verrà valutato se non sarà utilizzato SQL dinamico")* oppure funzione PL/SQL algoritmica (`27-04-2023` h-index).

### Formato B — Appello Sdoppiato in Prima e Seconda Parte (`2h + 2h = 4 ore`, 30–32 punti per parte)
Usato nelle prove intercorso (`22-12-2022` A/B solo 2ª parte, `10-11-2023` A/C solo 1ª parte) e negli appelli sdoppiati (`19-01-2023`, `09-01-2024`, `22-06-2026`):
- **Prima Parte (Ex 01–04, ~31–32 pt)**: Algebra Relazionale (8 pt) + SQL (8–9 pt) + Vincoli (7–8 pt) + Ristrutturazione UML & Modello Logico (8 pt).
- **Seconda Parte (Ex 05–07, ~30–32 pt)**: 1–2 Trigger (7–19 pt) + 1 Procedura/Funzione PL/SQL con cursore e formattazione output (8–12 pt) + 1 Funzione SQL Dinamico (8–15 pt) *(nel `22-06-2026` la seconda parte ha 2 Trigger + 1 Procedura complessa senza SQL dinamico)*.

### Novità Critica degli Appelli 2026 (`21-01-2026` e `22-06-2026`)
Negli ultimi due appelli compare un **riquadro tassativo** all'inizio della Seconda Parte:
> **Funzioni ammesse:** `INSTR()`, `SUBSTR()`, `CONCAT()`, `LENGTH()`, `LTRIM()`, `RTRIM()`, `TRIM()`. Le signature delle funzioni sono sul foglio delle funzioni. **Ogni altra funzione deve essere concordata con il docente.**

Questo conferma al 100% ciò che hai intuito: usare funzioni non presenti nell'elenco (come `REGEXP_SUBSTR`, `SPLIT_PART`, `LISTAGG`, `STRING_AGG`, `TO_CHAR`) senza accordo è immediatamente visibile come copia da AI o fuori programma.

---

## 2. Scoperte Forensi: Tracce Ripetute, Riutilizzi e Anomalie di Archiviazione

Analizzando visivamente tutte le 15 prove (incluse intestazioni tagliate lette in trasparenza dal retro dei fogli e date corrette a penna), emergono **5 prove concrete di riutilizzo sistematico** e **3 cartelle con data sbagliata**:

### 2.1 Discrepanze tra Nome Cartella e Data Reale Stampata
| Cartella in `esami/scritto/` | Data Reale Stampata | Evidenza Forense |
| :--- | :--- | :--- |
| `09-04-2024/` | **9 luglio 2024** | Intestazione stampata chiaramente: `Basi di Dati, 9 luglio 2024`. |
| `01-01-2025/` | **15 gennaio 2025** *(su stampa 14 giugno 2024)* | La prova stampata del `14 giugno 2024` è stata corretta a mano in `15 gennaio 2025`. |
| `06-03-2026/` | **Appello 21 Gennaio 2026** (`Compito A`) | Intestazione tagliata in `1.jpg`, letta integralmente in trasparenza sul retro di `2.jpg`. |

### 2.2 Le 5 Grandi Ripetizioni & Riutilizzi Accertati

1. **RIUSO INTEGRALE 100% (`14-06-2024` ≡ `15-01-2025` / cartella `01-01-2025`)**
   - La traccia *Ristoranti / Menu / Allergeni* del 14 giugno 2024 è stata letteralmente ristampata identica carattere per carattere (compresi i refusi *"un un allergene"* e *"contenti glutine"*) e corretta a penna per l'appello di gennaio 2025!
   - *(Nota utile: nella cartella `14-06-2024/` manca la pagina 2, che è invece integralmente presente in `01-01-2025/2.jpg`.)*

2. **RIUSO INTEGRALE DI DIAGRAMMA UML A 2,5 ANNI DI DISTANZA (`10-11-2023 A/C` ≡ `22-06-2026`)**
   - Il Class Diagram dell'Esercizio 04 del **22 Giugno 2026** (`Elemento` ← `Album`, `Picture`, più `Categoria` ricorsiva e `Keywords`) è **identico al 100%** (persino con lo stesso refuso tipografico **`+continene`** sul ruolo tra `Categoria` e `Keywords`!) al diagramma uscito il **10 Novembre 2023 (Compiti A e C)**.
   - Nota extra: il diagramma UML non ha spesso nulla a che vedere col dominio delle tabelle della prima parte (nel 2026 il dominio SQL era *Droni in Parchi Archeologici*, ma l'UML dell'Ex 4 era *Album/Foto* del 2023!).

3. **RIUSO DI DOMINIO + UML + VINCOLO + INVERSIONE SQL→AR (`27-04-2023` → `23-04-2024`)**
   - A distanza esatta di 1 anno torna lo **stesso identico dominio** (*Articoli scientifici / DOI / ORCID*, persino con lo stesso identico refuso **`Affliazione`** in `AUTORE`!).
   - Torna lo **stesso identico diagramma UML** (`AUTORE`, `ARTICOLO` con `NUM_AUTORI` e ricorsiva `cita`/`citato`, sottoclassi `RIVISTA` e `CONFERENZA`).
   - Torna lo **stesso identico vincolo** sull'anno di pubblicazione di `DOI >= DOICitato`.
   - **Trucco clamoroso**: la stessa identica query (*"coppie `(DOI1, DOI2)` tali che le parole chiave di `DOI2` sono TUTTE associate anche a `DOI1`"*) era **Esercizio 02 (SQL)** il `27-04-2023` ed è stata spostata pari pari come **Esercizio 01 (Algebra Relazionale)** il `23-04-2024`!

4. **INVERSIONE AR ↔ SQL TRA COMPITI PARALLELI (`10-11-2023 Compito A` ↔ `Compito C`)**
   - Su identico dominio P2P, ciò che nel Compito A era **Ex 01 (AR)** (*file posseduti da un solo utente senza conteggio*) nel Compito C diventa **Ex 02 (SQL)**, e ciò che era **Ex 02 (Vista SQL)** (*banda e conteggio download/upload attivi*) diventa **Ex 01 (AR)**! I 4 vincoli dell'Ex 03 sono gli stessi permutati, l'UML dell'Ex 04 è identico.
   - **Lezione strategica**: ogni problema di Ex 01 (AR) va saputo risolvere anche in SQL, e viceversa!

5. **CLONI STRUTTURALI RIPETUTI SU DOMINI DIVERSI (frequenza su 15 prove)**
   - **SQL Dinamico — "TUTTI gli elementi della lista separata da `sep`"**: **7 volte su 10 prove con SQL Dinamico** (`22-12-2022/A`, `19-01-2023`, `09-01-2024`, `23-04-2024`, `09-07-2024`, `15-01-2025`, `21-01-2026`). In particolare `19-01-2023` Ex 7 (*libri con TUTTE le parole in Descrizione*, sep `-`) e `21-01-2026` Ex 6 (*articoli con TUTTE le parole in Descrizione*, sep `#`) sono **strutturalmente identici**!
   - **AR — "Massimo per gruppo (per ogni anno)"**: **3 volte identico** (`14-06-2023` cambi residenza/anno, `13-09-2023` commenti/anno, `14-06-2024`/`15-01-2025` piatti diversi/anno).
   - **Vincoli Ex 03 — "Implicazione logica `Se P allora Q` (Ennupla)"**: presente in **quasi ogni prova** (`19-01-2023`, `10-11-2023 A/C`, `14-06-2024`/`15-01-2025`, `09-07-2024`, `21-01-2026`).
   - **Vincoli Ex 03 — Il "Quartetto Fisso"**: in oltre l'85% delle prove, i 4–5 vincoli dell'Ex 03 coprono sistematicamente almeno un vincolo per ciascuna delle 4 categorie (Dominio, Ennupla, Intrarelazionale, Interrelazionale — spesso 1 FK + 1 `ASSERTION`).

---

## 3. Matrice Master "Se la Traccia Chiede X → Ti Muovi Esattamente Così"

Usa questa mappa come **riflesso condizionato**: leggi le parole-spia nella traccia e applica subito il pattern esatto del corso.

### 3.1 Esercizio 01 — Algebra Relazionale
| Parole-spia nella traccia | Pattern ESATTO Sangiovanni | Ricorrenze reali |
| :--- | :--- | :--- |
| **"non ha MAI..." / "nessun..." / "esclusivamente..."** | **Logica negata con Differenza `\`**: `Tutti \ ChiViola` (mai `-`!). | `19-01-2023`, `27-04-2023`, `22-06-2026` |
| **"un solo utente (senza conteggi)" / "sempre autore unico"** | **Self-join** con `ρ` e `PK1 <> PK2` per trovare chi ne ha **almeno 2**, poi **Differenza `\`**: `Tutti \ Almeno2`. | `27-04-2023`, `10-11-2023 A` |
| **"almeno due volte nello stesso X"** | **Self-join** su `(chiave_gruppo = chiave_gruppo' AND chiave_ist <> chiave_ist')` (oppure `ℱ_{COUNT}` + `σ_{c>=2}`). | `09-01-2024` |
| **"TUTTI gli X..." / "tutti gli anni precedenti" / "le X di A sono TUTTE in B"** | **MAI `÷`!** Usa **Prodotto Cartesiano + Doppia Differenza** (`Ideale \ Realtà = Mancanti`, poi `Candidati \ π(Mancanti)`), oppure (per proprietà booleana su ogni elemento) **Logica negata**: `Candidati \ ChiHaAlmenoUnElementoCheViola`! | `23-04-2024`, `09-07-2024`, `21-01-2026` |
| **"il maggior numero in ogni anno"** | 1) `(Anno, ID) ℱ_{COUNT(...)}` + `ρ`; 2) `(Anno) ℱ_{MAX(cnt)}` + `ρ` *(mai `MAX(COUNT(...))` innestato!)*; 3) `⋈_{Anno=Anno' ∧ cnt=max_cnt}`; 4) `⋈` anagrafica + `π`. | `14-06-2023`, `13-09-2023`, `14-06-2024`/`15-01-2025` |
| **"per ogni utente: somma X, somma Y, conteggio..."** | Calcola separatamente le relazioni aggregate con `ℱ` + `ρ`, poi uniscile all'entità principale con **Left Outer Join `⟕`** per non perdere chi ha valore 0! | `10-11-2023 C`, `22-06-2026` |

### 3.2 Esercizio 02 — SQL
| Parole-spia nella traccia | Pattern ESATTO Sangiovanni | Ricorrenze reali |
| :--- | :--- | :--- |
| **"il maggior numero / il massimo"** | `CREATE VIEW` con `GROUP BY` e `COUNT`/`SUM`, poi `WHERE tot = (SELECT MAX(tot) FROM vista)` *(o `>= ALL`)*. **MAI `LIMIT 1` / `ROWNUM` / `RANK()`!** | `19-01-2023` |
| **"per ogni X e per ogni anno ... chi ha fatto il massimo"** | `CREATE VIEW V1` (aggregato per `X, Anno, Entità`) + `CREATE VIEW V2` (o subquery correlata `WHERE qty = (SELECT MAX(qty) FROM V1 AS V2 WHERE V2.X = V1.X AND V2.Anno = V1.Anno)`). **MAI `WITH` né `ROW_NUMBER() OVER(...)`!** | `23-04-2024`, `21-01-2026` |
| **"superiore alla media della stessa regione/gruppo"** | `CREATE VIEW CostiParco` (`GROUP BY IdParco, Nome, Regione`), poi `SELECT ... FROM CostiParco AS C1 WHERE C1.CostoTot > (SELECT AVG(C2.CostoTot) FROM CostiParco AS C2 WHERE C2.Regione = C1.Regione)`. | `22-06-2026` |
| **"nel loro ULTIMO ricovero/evento"** | Subquery correlata su `MAX(DataI)` per lo stesso `CF`: `WHERE R.DataI = (SELECT MAX(R2.DataI) FROM RICOVERO AS R2 WHERE R2.CF = R.CF)` + `LEFT OUTER JOIN` se può avere 0 esami. | `09-01-2024` |
| **"non hanno MAI..." / "ESCLUSIVAMENTE nella stessa città"** | `NOT IN` / `NOT EXISTS` (o `EXCEPT`) sottraendo chi ha almeno una violazione; per "esclusivamente stessa città" usa `GROUP BY CF HAVING COUNT(DISTINCT Citta) = 1` (o `NOT EXISTS` di due residenze con città diverse). | `14-06-2023`, `14-06-2024`/`15-01-2025` |
| **"le X di B sono TUTTE in A"** | Doppio `NOT EXISTS` correlato (o `NOT EXISTS` + `NOT IN`): *"non esiste parola di B che non sia anche in A"*. | `27-04-2023` |
| **"riepilogo multi-metrica (download + upload / statistiche)"** | Spezza in 2–3 **`CREATE VIEW`** indipendenti (una per metrica) e fai `LEFT OUTER JOIN` sulla vista/query finale. | `10-11-2023 A`, `09-07-2024` |
| **"coppie di utenti diversi..."** | Self-join `T1 JOIN T2 ON ... WHERE T1.U < T2.U` (o `<>`) e condizioni di diversità (`T1.IdPost <> T2.IdPost`). | `13-09-2023` |

### 3.3 Esercizio 03 — Vincoli e Assertion
| Frase-spia nella traccia | Tipologia OBBLIGATORIA | Codice SQL Esatto |
| :--- | :--- | :--- |
| *"non può essere nullo / senza X"* | **Vincolo di DOMINIO** *(totalità)* | `NOT NULL` su colonna (`ALTER TABLE T MODIFY/ALTER ... NOT NULL` o `CHECK (attr IS NOT NULL)`) |
| *"sempre positiva / compreso tra A e B"* | **Vincolo di DOMINIO** | `CHECK (attr > 0)` |
| *"se A allora B" / "solo se..." / "DataF >= DataI"* | **Vincolo di ENNUPLA (N-PLA)** | `ALTER TABLE T ADD CONSTRAINT c CHECK ((NOT (A)) OR (B));` *(sempre `IS [NOT] NULL`!)* |
| *"non può comparire più di una volta / stesso codice / non due volte nello stesso X"* | **Vincolo INTRARELAZIONALE** | `PRIMARY KEY (...)` oppure `CONSTRAINT u UNIQUE (...)` |
| *"due righe della stessa tabella non possono violare ordine/monotonia/sovrapposizione"* | **Vincolo INTRARELAZIONALE** | `CREATE ASSERTION a CHECK (NOT EXISTS (SELECT 1 FROM T T1, T T2 WHERE ...));` |
| *"deve riferirsi a X esistente / precedentemente registrato / non cancellato"* | **Vincolo INTERRELAZIONALE** | `FOREIGN KEY (fk) REFERENCES TabPadre(pk)` *(+ `ON DELETE CASCADE` se chiede cancellazione automatica!)* |
| *"condizione tra 2+ tabelle (date cross-tabella, almeno 1 figlio, limite da profilo, pilota esperto per urgente)"* | **Vincolo INTERRELAZIONALE** | `CREATE ASSERTION a CHECK (NOT EXISTS (SELECT 1 FROM ... WHERE <violazione>));` |
| *"quando succede X, aggiorna/chiudi automaticamente Y"* | **Vincolo attivo / Regola ECA** | `CREATE OR REPLACE TRIGGER ...` (`14-06-2023` vincolo 4) |

### 3.4 Esercizio 04 (o 05) — Ristrutturazione UML/ER + Modello Logico
1. **Gerarchia `{totale/disgiunta}` con associazioni diverse sui figli** (es. `HW` ha `Deposito`, `SW` no; `Album` ha `Categoria` e contiene `Elemento`, `Picture` ha `Keywords`):
   - **Strategia 1 (accorpamento verso il basso)** se vuoi evitare `NULL` e la gerarchia è totale/disgiunta (sdoppiando le associazioni del padre **senza cambiare cardinalità!**), **OPPURE** **Strategia 3 (associazioni `1` — `0..1`)** se il padre ha associazioni proprie molto usate (es. `ArticoloFisico`, `Attività`, `Elemento`, `Action`) specificando esplicitamente i **vincoli di totalità e disgiunzione**.
   - **Strategia 2 (accorpamento verso l'alto)** ottima quando una sottoclasse ha pochissimi attributi e nessuna associazione propria (es. `Menu` ← `Menu_fisso(Prezzo)`, `ARTICOLO` ← `RIVISTA`/`CONFERENZA`, `Classe` ← `ClasseAssociazione`) — **OBBLIGATORIO**: aggiungere attributo discriminante `Tipo` (`<<enum>>`), rendere `[0..1]` gli attributi delle sottoclassi ed **esplicitare tutti i vincoli di ennupla `NULL`/`NOT NULL`**!
2. **Attributi derivati / ridondanti** (es. `NUM_AUTORI` in `ARTICOLO`, `Capienza` in `Sala`): segnalarli sempre e motivare se eliminarli (evita anomalie di aggiornamento) o mantenerli (letture frequenti).
3. **Cicli** (es. `Venditore`–`TipoArticolo`–`ArticoloFisico`–`Deposito`–`HW`; `Elemento`–`Album`–`Categoria`–`Keywords`): verificare se l'arco è **davvero derivabile** o porta **semantica distinta** (come `tesista di` nelle slide) e motivarlo!
4. **Association Class** (es. `Ricovero`, `Prestito`, `LogEsemplareDigitale`): tradurre come tabella ponte con PK composta dalle FK (più eventuale data/timestamp o codice se la stessa coppia si ripete nel tempo!).
5. **Chiavi surrogate**: aggiungerle **solo qui nella ristrutturazione** (Passo 4) per classi prive di identificatore compatto (es. `idElemento`, `idCategoria`, `idMenu`, `idAttività`), MAI nello schema concettuale iniziale!

### 3.5 Esercizio 05 (o 04/06) — Trigger (Oracle PL/SQL)
- **Devi modificare un attributo della riga inserita/aggiornata** (`DataOraInizio`, `Stato`, riaggiornare `Completo := 'N'`, spostare `pagI`/`pagF` in coda) → **`BEFORE INSERT/UPDATE ... FOR EACH ROW`** e assegni `:NEW.col := ...;`!
- **Devi bloccare l'operazione in errore** → **`RAISE_APPLICATION_ERROR(-20001, 'messaggio');`** (codice in `-20999..-20000`, NON catturarla con `EXCEPTION`!).
- **Devi propagare `INSERT`/`UPDATE`/`DELETE` su altre tabelle** (notifiche, cancellare prenotazioni, aggiornare scorte/prezzo/copertura/tabellone) → **`AFTER`** (o `BEFORE` se prima devi bloccare su errore e poi aggiornare, facendo tutto nella stessa transazione atomica!).
- **Devi verificare che un'altra riga esista o contarla** → usa `SELECT COUNT(*) INTO v_cnt ...` (evita `NO_DATA_FOUND`!).

### 3.6 Esercizio 06 / 07 — PL/SQL & SQL Dinamico
Quando leggi **"Usando SQL dinamico... riceve in ingresso una stringa di X separati da `sep`..."**, esegui **SEMPRE questo schema a 5 blocchi**:
1. **Validazione input**: controlla `IF p_input IS NULL OR LENGTH(TRIM(p_input)) = 0 THEN RETURN ''; END IF;`.
2. **Loop di parsing con `INSTR` + `SUBSTR`** (solo funzioni ammesse! Variabile `v_from := 1;`, mai chiamata `FROM`, gestione ultimo token con `v_str := p_input || sep;` o `IF v_pos = 0`).
3. **Costruzione stringa `v_query`** per concatenazione `||` (spazi attorno alle keyword, apici raddoppiati `''''`, **niente `;` finale!**):
   - **"TUTTE le parole nella Descrizione"**: `v_query := 'SELECT ... FROM ... WHERE 1=1';` e nel loop `v_query := v_query || ' AND Descrizione LIKE ''%' || v_tok || '%''';`
   - **"TUTTI gli ID/elementi della lista"**: conta `v_n := v_n + 1;` e costruisci `v_lista` (`'a','b'`) → `WHERE col IN (...) GROUP BY id HAVING COUNT(DISTINCT col) = ' || v_n` *(oppure concatena blocchi `SELECT id FROM ... WHERE col = '...' INTERSECT ...`)*!
   - **"ALMENO UNO della lista"**: `WHERE col LIKE '%w1%' OR col LIKE '%w2%'` oppure `WHERE col IN (...)` *(e se chiede "al più 100 righe", fermati nel `LOOP` del cursore con `EXIT WHEN v_cur%NOTFOUND OR v_count = 100;` — **MAI `LIMIT 100` o `ROWNUM`!**)*.
4. **Esecuzione con `SYS_REFCURSOR`**: `OPEN v_cur FOR v_query; LOOP FETCH v_cur INTO ...; EXIT WHEN v_cur%NOTFOUND; v_res := v_res || ... || ';'; END LOOP; CLOSE v_cur;`.
5. **Pulizia finale**: `RETURN RTRIM(v_res, ';');`.

---

## 4. Tavola Anti-Bocciatura: Whitelist (In Programma) vs Blacklist (Segnali AI)

Questa è la tavola che separa un **30 e lode naturale** da un compito sospetto o bocciato:

| Ambito | ✅ WHITELIST (Usare SEMPRE — insegnato nelle slide) | ❌ BLACKLIST ANTI-AI (MAI usare allo scritto!) |
| :--- | :--- | :--- |
| **Algebra Relazionale** | `σ`, `π`, `ρ_{Nuovo ← Vecchio}`, `∪`, `∩`, **`\`**, `×`, `⋈_θ`, `⋈`, `⟕`, `⟖`, `⟗`, **`(<attr>) ℱ_{COUNT/SUM/AVG/MIN/MAX}(r)`**, assegnamento **`←`**, passaggi commentati. | **`÷`** (divisione esclusa da Lez. 14!), **`γ`** (usa `ℱ`), **`-`** per differenza, **`:=`** per assegnamento, conteggi innestati (`MAX(AVG(...))`), `⋉`/`⋊` semijoin. |
| **SQL Query** | `SELECT [DISTINCT]`, `FROM`, `JOIN`/`LEFT`/`RIGHT`/`FULL OUTER JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `UNION`/`INTERSECT`/**`EXCEPT`**, **`CREATE VIEW`**, subquery solo in `FROM`/`WHERE`/`HAVING`, `IN`/`NOT IN`/`EXISTS`/`NOT EXISTS`/`ANY`/`ALL`, `LIKE`, `BETWEEN`, `IS [NOT] NULL`, `UPPER`/`LOWER`. | **`WITH ... AS (...)` (CTE)**, **subquery in `SELECT` o `GROUP BY`** *(vietate esplicitamente Lez. 16 sl. 17!)*, **Window Functions** (`OVER`, `PARTITION BY`, `RANK()`, `DENSE_RANK()`, `ROW_NUMBER()`), **`CASE WHEN`**, **`MINUS`**, **`LIMIT` / `ROWNUM` / `FETCH FIRST` / `TOP`**, **`COALESCE`**, **`TO_CHAR`**. |
| **Vincoli (Ex 3)** | Classificazione esplicita nelle **4 categorie** (`Dominio`, `Ennupla`, `Intrarelazionale`, `Interrelazionale`), `CHECK`, `NOT NULL`, `DEFAULT`, `PRIMARY KEY`, `UNIQUE`, `FOREIGN KEY ... REFERENCES ... ON DELETE/UPDATE`, `CREATE ASSERTION ... CHECK (NOT EXISTS (SELECT 1 ...))`. | Omettere la tipologia; usare `= NULL` invece di `IS NULL`; scrivere `CHECK (P AND Q)` per un'implicazione `P ⇒ Q`; scrivere `ASSERTION` quando basta `CHECK`/`UNIQUE`/`FK`; mettere `ON DELETE` sulla tabella padre invece che su quella con la FK. |
| **Ristrutturazione (Ex 4)** | I 6 passi ufficiali, motivazione esplicita della strategia di gerarchia, enum + vincoli `NULL`/`NOT NULL` (Strat. 2), vincoli totalità/disgiunzione (Strat. 3), chiavi surrogate **solo nel ristrutturato**, PK singola sottolineatura, FK doppia sottolineatura o frecce `A → T.A`. | Mettere ID tecnici nello schema concettuale; usare Strategia 1 su gerarchia parziale/overlapping; dimenticare i vincoli residui; creare tabella ponte per `1:N`; incoerenza tra disegno ristrutturato e tabelle dello schema logico. |
| **Trigger (Ex 5)** | Oracle PL/SQL: `CREATE OR REPLACE TRIGGER ... BEFORE/AFTER INSERT/UPDATE/DELETE ON ... FOR EACH ROW`, `:NEW`/`:OLD` (o `NEW`/`OLD`), `WHEN (...)`, `INSERTING`/`UPDATING`/`DELETING`, `RAISE_APPLICATION_ERROR(-20xxx, '...')`, `SYSDATE` *(o `SYSDATETIME()` solo se imposto dalla traccia!)*. | **Compound Trigger**, **`PRAGMA AUTONOMOUS_TRANSACTION`**, workaround per *Mutating Table* (0 occorrenze nel corso!), sintassi **PostgreSQL** mischiata a Oracle (`$$`, `RETURNS TRIGGER`, `EXECUTE FUNCTION`, `RAISE EXCEPTION`, `TG_OP`, `NOW()`). |
| **PL/SQL & SQL Dinamico (Ex 6–7)** | `CREATE OR REPLACE PROCEDURE/FUNCTION`, `IS`, `%TYPE`, `%ROWTYPE`, `IF/ELSIF/ELSE/END IF`, `NVL(...)`, `LOOP`/`WHILE`/`FOR` (`REVERSE 1..5`), `CURSOR c IS`, `OPEN`/`FETCH`/`EXIT WHEN c%NOTFOUND`/`CLOSE`, `%ROWCOUNT`, `FOR r IN c LOOP`, 8 eccezioni predefinite, `SQLERRM`, `DBMS_OUTPUT.PUT_LINE`, **`EXECUTE IMMEDIATE`**, **`SYS_REFCURSOR`** + `OPEN cur FOR cmd`, Data Dictionary (`ALL_ALL_TABLES`/`ALL_TAB_COLUMNS` + `UPPER`), **7 funzioni stringa ammesse** (`INSTR`, `SUBSTR`, `CONCAT`, `LENGTH`, `LTRIM`, `RTRIM`, `TRIM`). | **`DBMS_SQL`** (0 occorrenze!), **`LISTAGG`**, **`STRING_AGG`**, **`ARRAY_AGG`**, **`REGEXP_SUBSTR`/`REGEXP_LIKE`/`REGEXP_REPLACE`**, **`SPLIT_PART`**, **`BULK COLLECT`**, **`FORALL`**, **`TYPE ... IS REF CURSOR`**, **`CREATE PACKAGE`**, **`COALESCE`**, **`SQLCODE`**, **`%FOUND`**, **`%ISOPEN`**, **`CASE WHEN`**, bind variables `:1`/`:x` non insegnate, `;` finale dentro `v_query`, variabile chiamata `FROM`. |

---

## 5. Checklist di Coerenza Interna Pre-Consegna (Salva 4–8 Punti!)

Uno dei motivi principali di perdita punti allo scritto è la **mancanza di coerenza interna** dentro il compito:

1. **Coerenza con lo Schema della Traccia**:
   - Controlla ogni nome di tabella e attributo **carattere per carattere** rispetto al riquadro della traccia (es. se lo schema scrive `Affliazione`, `DataSol`, `IdPropr`, `IdF`, `IdRich`, `idRist`, usa **esattamente quelli**, non inventare `Affiliazione` o `IdUtente`!).
   - Controlla le **chiavi primarie sottolineate** (e per tabelle di associazione senza sottolineatura in stampa, deducile dalla descrizione del dominio).
2. **Coerenza in Algebra Relazionale**:
   - Ogni attributo usato in `σ`, `π`, `⋈_θ`, `ℱ` esiste davvero nello schema prodotto dal passaggio precedente?
   - Prima di ogni `∪`, `∩`, `\`, i due operandi hanno lo **stesso numero di colonne e domini compatibili**?
   - Ogni colonna calcolata con `ℱ` è stata **rinominata con `ρ`** prima di essere usata in un `σ` o `⋈`?
3. **Coerenza in SQL**:
   - Tutti gli attributi non aggregati nella `SELECT` compaiono nella `GROUP BY`?
   - Nessuna funzione aggregata dentro `WHERE`, nessuna subquery dentro `SELECT` o `GROUP BY`?
   - Se la traccia chiede *"anche chi non ha / numero di ..."*, hai usato `LEFT OUTER JOIN` dove serve?
4. **Coerenza nei Vincoli (Ex 3)**:
   - Hai scritto esplicitamente la **tipologia** per OGNI punto numerato?
   - Ogni implicazione *"se X allora Y"* è vera anche quando X è falso (`NOT X OR Y`)?
5. **Coerenza tra Ristrutturazione e Modello Logico (Ex 4)**:
   - Ogni classe rimasta nel **disegno ristrutturato** corrisponde esattamente a **una tabella** nello schema logico (né una di più, né una di meno)?
   - Se hai usato Strategia 1 (accorpamento ai figli), il padre **non** compare nello schema logico; se hai usato Strategia 2 (accorpamento al padre), i figli **non** compaiono e nel padre c'è l'attributo `Tipo` + tutti i vincoli `CHECK`!
   - Ogni associazione `M:N` nel disegno ristrutturato ha generato una **tabella ponte**; nessuna `1:N` ha generato una tabella ponte; ogni `1:N` ha la FK dal lato `1` dentro la tabella lato `*`!
6. **Coerenza di Dialetto in Trigger e PL/SQL (Ex 5–7)**:
   - Tutto il compito usa **un solo dialetto pulito** (Oracle PL/SQL come da slide Lez. 19–24).
   - Ogni variabile usata nel `BEGIN` è dichiarata; ogni cursore `OPEN` ha `FETCH`, `EXIT WHEN cur%NOTFOUND` e `CLOSE`; ogni `FUNCTION` ha `RETURN` su tutti i percorsi di esecuzione; ogni `SQL Dinamico` usa davvero `EXECUTE IMMEDIATE` o `OPEN cur FOR v_query` e **solo le 7 funzioni stringa ammesse**!
