# Playbook Operativo — Esercizio 02: Interrogazioni SQL e Viste

> **Riferimento corso:** Basi di Dati I — Prof. Mara Sangiovanni (UNINA, DIETI)  
> **Fonti esclusive:** Lezioni 13–17 (A.A. 2024/25), Appunti ufficiali UNINA (`2023_DBS1_NOTE_Sangiovanni`, `Basi di dati.pdf`, `Esercizi Bdd.pdf`), Elmasri–Navathe 7ª ed. (Cap. 7 §7.3, Cap. 8 §§8.1, 8.3), e tutte le 13 prove con Prima Parte (2023–2026).  
> **Peso allo scritto:** **5–9 punti** (Esercizio 02 in tutti gli appelli completi e nelle prove di Prima Parte).

---

## 1. Ordine di Esecuzione delle Clausole SQL (Lez. 14–16)

In SQL (dialetto standard ANSI/ISO SQL-92 insegnato nelle Lezioni 11–17) lo studente scrive `SELECT ... FROM ... WHERE ...`, ma il DBMS esegue le clausole in un **ordine fisso e inderogabile** (`2023_DBS1_NOTE` p. 64; Lez. 15 sl. 9 & 25):

```text
1. FROM / JOIN    → individua le tabelle, risolve gli alias di tabella (AS) e costruisce le giunzioni
2. WHERE          → filtra le SINGOLE RIGHE (NON può contenere funzioni aggregate!)
3. GROUP BY       → partiziona le righe rimaste in gruppi con uguale valore degli attributi di raggruppamento
4. HAVING         → calcola le funzioni di conteggio sui gruppi e filtra i GRUPPI
5. SELECT         → proietta gli attributi/espressioni, applica DISTINCT e assegna gli alias di colonna (AS)
6. ORDER BY       → ordina il risultato finale (non ha equivalente in Algebra Relazionale)
```

### Conseguenze Pratiche che Evitano Errori allo Scritto
1. **Visibilità degli alias:** un alias di **tabella** definito nella `FROM` (`FROM STUDENTE AS S`) è visibile ovunque (`WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`). Un alias di **colonna** definito nella `SELECT` (`AVG(voto) AS media_voto`) **NON è visibile nella `WHERE`**, perché la `WHERE` viene eseguita prima della `SELECT`! È invece visibile nella `ORDER BY` (`ORDER BY media_voto DESC`, Lez. 16 sl. 7).
2. **`WHERE` vs `HAVING` (Lez. 15, sl. 26):**
   - Usa **`WHERE`** per condizioni su **singole righe** (es. `Anno >= 2014`, `Completo IS NULL`).
   - Usa **`HAVING`** **solo** per condizioni che coinvolgono **funzioni di aggregazione** (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`), eventualmente confrontate con subquery scalari (Lez. 16 sl. 32–33).
3. **Coerenza `SELECT` – `GROUP BY` (Lez. 15, sl. 24):** quando è presente `GROUP BY`, nella `SELECT` possono comparire **esclusivamente** funzioni di aggregazione e gli attributi elencati nella `GROUP BY` (se vuoi stampare `CF, Nome, Cognome` insieme a `SUM(Costo)`, nella `GROUP BY` devi mettere **tutti e tre**: `GROUP BY P.CF, P.Nome, P.Cognome`).

---

## 2. Whitelist Completa vs Blacklist Anti-AI

Allo scritto è fondamentale scrivere SQL **100% aderente al programma della Prof. Sangiovanni**. Alcuni costrutti tipici delle soluzioni generate da AI o di manuali avanzati sono **assenti dal programma** o **esplicitamente vietati** nelle slide.

### 2.1 WHITELIST — Costrutti Esplicitamente Insegnati (da Usare allo Scritto)

| Area | Costrutti Ammessi (Lezioni 11–17) | Note d'Uso del Corso |
| :--- | :--- | :--- |
| **Proiezione e Aggregazione** | `SELECT [DISTINCT]`, `AS <alias>`, espressioni aritmetiche (`+`, `-`, `*`, `/`), `COUNT(*)`, `COUNT(attr)`, `COUNT(DISTINCT attr)`, `SUM(attr)`, `AVG(attr)`, `MIN(attr)`, `MAX(attr)` | In `SELECT` di `EXISTS`: `SELECT 1` o `SELECT *` (non importa cosa si proietta). Ricorda: `COUNT(attr)` ignora i `NULL` (`NULL` conta 0, `FALSE` conta 1). |
| **`FROM` e `JOIN`** | Alias `FROM Tab AS T`, comma-join (`FROM T1 AS A, T2 AS B WHERE ...`), `[INNER] JOIN ... ON`, `NATURAL JOIN`, `LEFT [OUTER] JOIN ... ON`, `RIGHT [OUTER] JOIN ... ON`, `FULL [OUTER] JOIN ... ON`, **subquery nella `FROM`** (`FROM (SELECT ...) AS Sub`) | La prof preferisce i `JOIN ... ON` espliciti (più chiari per l'ottimizzatore, Lez. 13 sl. 30). |
| **Predicati `WHERE`** | `=`, `<>`, `<`, `>`, `<=`, `>=`, `AND`, `OR`, `NOT`, **`IS NULL`**, **`IS NOT NULL`**, `[NOT] IN (v1, ...)`, `BETWEEN v1 AND v2`, `[NOT] LIKE '<pattern>' [ESCAPE '\']` (`_` e `%`), `UPPER(...)`, `LOWER(...)` | Usa **sempre** `IS NULL` / `IS NOT NULL` (mai `= NULL`). Per le date: confronti diretti con stringhe `'YYYY-MM-DD'` o `BETWEEN '2022-01-01' AND '2022-12-31'`. Per estrarre l'anno solo quando indispensabile su una colonna `DATE`: `EXTRACT(YEAR FROM col)` (`2023_DBS1_NOTE` Tab. 14.4). |
| **Subquery (dove ammesse)** | **SOLO in `FROM`, `WHERE`, `HAVING`**: `[NOT] IN (SELECT ...)`, `[NOT] EXISTS (SELECT 1 ...)`, subquery scalare (`= (SELECT MAX(...))`), quantificatori **`ANY` / `ALL`** (`>= ALL`, `<> ALL`) | Le subquery scorrelate sono eseguite una sola volta; quelle correlate una volta per ogni riga della query esterna (Lez. 16 sl. 25). |
| **Raggruppamento e Ordine** | `GROUP BY <attr1, ...>`, `HAVING <cond_aggregata>`, `ORDER BY <attr> [ASC \| DESC]` | — |
| **Operatori Insiemistici** | `(SELECT ...) UNION (SELECT ...)`, `INTERSECT`, **`EXCEPT`** | Eliminano i duplicati di default. Stesso numero e dominio di colonne. |
| **Viste** | **`CREATE VIEW <nome> [(col1, ...)] AS SELECT ...;`** | Tabella virtuale ricalcolata ad ogni query (Lez. 16 sl. 8–10). **Strumento principe del corso** per spezzare query complesse! |

### 2.2 BLACKLIST ANTI-AI — Costrutti Assenti o Vietati (NON USARE!)

| Costrutto VIETATO / Fuori Programma | Stato nel Corso | Sostituto 100% Stile Sangiovanni |
| :--- | :--- | :--- |
| **`WITH cte AS (...)` (CTE)** | **Assente** da tutte le slide e gli appunti. | **`CREATE VIEW`** d'appoggio (Lez. 16 sl. 8–10) oppure **subquery nella `FROM`** (Lez. 16 sl. 19). |
| **Subquery in `SELECT` o `GROUP BY`** | **ESPLICITAMENTE VIETATA** in **Lezione 16, slide 17**! (*"SELECT → NO; GROUP BY → NO: la presenza di insiemi di righe annidati non è compatibile con il modello relazionale!"*) | Subquery solo in **`FROM`**, **`WHERE`**, **`HAVING`**, oppure `CREATE VIEW` + `JOIN` / `LEFT OUTER JOIN`. |
| **Window Functions (`OVER`, `PARTITION BY`, `RANK()`, `DENSE_RANK()`, `ROW_NUMBER()`)** | **Assenti** da tutto il programma. | `CREATE VIEW` con `GROUP BY` + subquery correlata `WHERE val = (SELECT MAX(val) FROM ... WHERE gruppo = ...)` o `>= ALL`. |
| **`CASE WHEN ... THEN ... ELSE ... END`** | **Assente** dalle query SQL del corso. | Condizioni booleane in `WHERE` / `HAVING`, viste separate unite con `LEFT OUTER JOIN` o rami in `UNION`. |
| **`MINUS`** | **Non usato** in SQL del corso. | **`EXCEPT`** (Lez. 13 sl. 12 & 24; Lez. 14 sl. 16). |
| **`LIMIT n`, `ROWNUM`, `FETCH FIRST n ROWS`, `TOP n`** | **Assenti** dalle slide SQL 11–17 *(e non gestiscono correttamente i pari merito!)*. | `WHERE attr = (SELECT MAX(attr) FROM ...)` oppure `HAVING COUNT(*) >= ALL (SELECT COUNT(*) ...)`. |
| **`COALESCE(...)` / `NVL(...)`** | **Assente** dalle query SQL del corso. | `IS NULL` / `IS NOT NULL`; per ottenere `0` sui conteggi usa `LEFT OUTER JOIN` + `COUNT(col_destra)` (dove `NULL` conta 0); per includere righe a costo `0` usa `UNION` con `NOT EXISTS`. |
| **`TO_CHAR(...)`** | **Assente** da tutto il materiale del corso. | Confronti diretti `'YYYY-MM-DD'`, `BETWEEN`, oppure `EXTRACT(YEAR FROM col)` solo se serve raggruppare per anno da una colonna `DATE`. |

---

## 3. Mappa Trigger Verbali → Template SQL Esatto (Tutti gli 8 Pattern d'Esame)

### Tabella di Riconoscimento Rapido

| Frase spia nella traccia | Pattern SQL | Costrutti chiave |
| :--- | :--- | :--- |
| *"il libro che ha avuto nel 2022 il maggior numero di..."* | **Pattern 1 — Massimo globale** | `CREATE VIEW` + `WHERE val = (SELECT MAX(val) ...)` |
| *"per ogni articolo e per ogni anno ... il maggior numero"*, *"più pubblicato come PRIMO NOME per anno"* | **Pattern 2 — Massimo per gruppo / per anno** | `CREATE VIEW` + subquery correlata `MAX` sullo stesso gruppo |
| *"superiore alla media ... della stessa regione"* | **Pattern 3 — Sopra la media del proprio gruppo** | `CREATE VIEW` + `WHERE val > (SELECT AVG(val) ... WHERE g2 = g1)` |
| *"nel loro ultimo ricovero"* | **Pattern 4 — Ultimo evento per entità** | `WHERE R.DataI = (SELECT MAX(R2.DataI) ... WHERE R2.CF = R.CF)` |
| *"non hanno MAI servito..."*, *"ESCLUSIVAMENTE nella stessa città"*, *"un solo utente (senza conteggi)"* | **Pattern 5 — MAI / Esclusivamente / Un solo** | `NOT EXISTS` (attento a chi ha 0 righe!) / `HAVING COUNT(DISTINCT ...) = 1` |
| *"le parole chiave di DOI2 sono TUTTE associate anche a DOI1"* | **Pattern 6 — Inclusione / TUTTI** | Doppio **`NOT EXISTS`** (immune ai `NULL`!) |
| *"si crei una vista che fornisca per ogni utente..."*, *"statistiche per tipologia di istituto..."* | **Pattern 7 — Riepilogo multi-metrica** | Più **`CREATE VIEW`** separate + **`LEFT OUTER JOIN`** |
| *"coppie di utenti diversi che..."* | **Pattern 8 — Coppie di entità diverse** | Self-Join con **`A.Id < B.Id`** (evita `(u,u)` e duplicati simmetrici) |

---

### Pattern 1 — Massimo Globale di un Conteggio
- **Frasi spia:** *"il TITOLO del libro che ha avuto nell'anno 2022 il maggior numero di prestiti"*, *"lo studente con la media più alta"*.
- **Template pronto (con `CREATE VIEW`, gestisce automaticamente i pari merito!):**
  ```sql
  CREATE VIEW Conteggi AS
  SELECT K, AttrDescrittivo, COUNT(*) AS Num
  FROM ...
  WHERE <filtro_righe>
  GROUP BY K, AttrDescrittivo;

  SELECT AttrDescrittivo
  FROM Conteggi
  WHERE Num = (SELECT MAX(Num) FROM Conteggi);
  ```
- **Esempio reale (`19-01-2023` — Biblioteca, Ex 02, 8 pt):**
  *Schema:* `LIBRO(ISBN, Titolo, Editore, Anno, Descrizione)`, `ESEMPLARE(ISBN, CodiceBarre, Collocazione, Prestito, Consultazione)`, `PRESTITO(CodPrestito, CodiceBarre, Utente, DataE, DataS, DataR, DataSol)`.  
  *Richiesta:* *"Fornisce il TITOLO del libro che ha avuto nell'anno 2022 il maggior numero di prestiti (si intende per numero di prestiti di un libro il numero di prestiti di tutti i suoi esemplari)."*
  ```sql
  CREATE VIEW PrestitiLibri2022 AS
  SELECT L.ISBN, L.Titolo, COUNT(*) AS NumPrestiti
  FROM LIBRO AS L
       JOIN ESEMPLARE AS E ON L.ISBN = E.ISBN
       JOIN PRESTITO AS P ON E.CodiceBarre = P.CodiceBarre
  WHERE P.DataE BETWEEN '2022-01-01' AND '2022-12-31'
  GROUP BY L.ISBN, L.Titolo;

  SELECT Titolo
  FROM PrestitiLibri2022
  WHERE NumPrestiti = (
      SELECT MAX(NumPrestiti)
      FROM PrestitiLibri2022
  );
  ```
  *(Alternativa compatta senza vista, stile Lez. 16 sl. 30–33: `GROUP BY L.ISBN, L.Titolo HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM ESEMPLARE AS E2 JOIN PRESTITO AS P2 ON E2.CodiceBarre = P2.CodiceBarre WHERE P2.DataE BETWEEN '2022-01-01' AND '2022-12-31' GROUP BY E2.ISBN)`.)*
- **Errori che fanno perdere punti:** usare `ORDER BY ... DESC LIMIT 1` (fuori programma e perde i pari merito!); raggruppare per il solo `L.Titolo` invece di `L.ISBN, L.Titolo` (accorpa libri diversi con titolo uguale!); usare `TO_CHAR(P.DataE, 'YYYY') = '2022'` (fuori programma!).

---

### Pattern 2 — Massimo per Gruppo / Per Ogni Anno
- **Frasi spia:** *"per ogni articolo e per ogni anno ... l'acquirente che, in ogni anno, ha comprato il maggior numero di pezzi di quell'articolo"*, *"l'elenco degli autori che hanno pubblicato di più come PRIMO NOME negli ultimi dieci anni"*.
- **Template pronto (ZERO window functions, ZERO CTE):**
  ```sql
  CREATE VIEW MetricheGruppo AS
  SELECT Gruppo, Entità, COUNT(*) AS Valore
  FROM ...
  WHERE ...
  GROUP BY Gruppo, Entità;

  SELECT M1.*
  FROM MetricheGruppo AS M1
  WHERE M1.Valore = (
      SELECT MAX(M2.Valore)
      FROM MetricheGruppo AS M2
      WHERE M2.Gruppo = M1.Gruppo
  );
  ```
- **Esempio reale 1 (`23-04-2024` — Articoli Scientifici, Ex 02, 5 pt):**
  *Schema:* `ARTICOLO(DOI, Titolo, Anno, pagI, pagF, NomeRivista, ISSN)`, `AUTORE(ORCID, Nome, Cognome, Affliazione)`, `SCRIVE(DOI, ORCID, Ordine)`.  
  *Richiesta:* *"L'elenco degli autori che hanno pubblicato di più come PRIMO NOME negli ultimi dieci anni. Per ogni anno e autore si devono riportare: Cognome, Nome, ORCID ed affiliazione, numero di articoli a primo nome per anno, numero di articoli pubblicati in totale per anno. \*Utilizzare le viste se lo si ritiene opportuno\*"*
  ```sql
  -- 1) Numero di articoli a primo nome (Ordine = 1) per autore e anno negli ultimi 10 anni
  --    (appello aprile 2024 → Anno >= 2014; se si vuole dinamico: >= EXTRACT(YEAR FROM CURRENT_DATE) - 10)
  CREATE VIEW ArticoliPrimoNome AS
  SELECT A.Anno, S.ORCID, COUNT(*) AS NumPrimoNome
  FROM ARTICOLO AS A
       JOIN SCRIVE AS S ON A.DOI = S.DOI
  WHERE S.Ordine = 1
    AND A.Anno >= 2014
  GROUP BY A.Anno, S.ORCID;

  -- 2) Numero di articoli pubblicati in totale per autore e anno negli ultimi 10 anni
  CREATE VIEW ArticoliTotali AS
  SELECT A.Anno, S.ORCID, COUNT(*) AS NumTotali
  FROM ARTICOLO AS A
       JOIN SCRIVE AS S ON A.DOI = S.DOI
  WHERE A.Anno >= 2014
  GROUP BY A.Anno, S.ORCID;

  -- 3) Per ogni anno seleziono gli autori che raggiungono il massimo di articoli a primo nome
  --    e unisco i dati anagrafici e il totale annuale
  SELECT PN1.Anno,
         AU.Cognome,
         AU.Nome,
         AU.ORCID,
         AU.Affliazione,
         PN1.NumPrimoNome,
         ATOT.NumTotali
  FROM ArticoliPrimoNome AS PN1
       JOIN AUTORE AS AU ON PN1.ORCID = AU.ORCID
       JOIN ArticoliTotali AS ATOT
         ON PN1.ORCID = ATOT.ORCID AND PN1.Anno = ATOT.Anno
  WHERE PN1.NumPrimoNome = (
      SELECT MAX(PN2.NumPrimoNome)
      FROM ArticoliPrimoNome AS PN2
      WHERE PN2.Anno = PN1.Anno
  )
  ORDER BY PN1.Anno;
  ```
- **Esempio reale 2 (`21-01-2026` [cartella `06-03-2026`] — Deposito all'ingrosso, Ex 02, 6 pt):**
  *Schema:* `ARTICOLO(CodA, Nome, Descrizione)`, `ORDINATIVO(CodO, DataOrdine, CodAcquirente, DataInvio, Completo)`, `ACQUIRENTE(PIVA, RagioneSociale, Via, Citta)`, `COMPORD(CodO, CodA, Quantita, Prezzo)`.  
  *Richiesta:* *"Per ogni articolo e per ogni anno, a partire dall'anno 2020, fornisca: codice, nome e descrizione dell'articolo, quantità totale venduta e guadagno complessivo, partita IVA e ragione sociale dell'acquirente che, in ogni anno, ha comprato il maggior numero di pezzi di quell'articolo e la spesa sostenuta."*
  ```sql
  -- 1) Pezzi comprati e spesa sostenuta per ogni (Articolo, Anno, Acquirente) dal 2020
  --    NB: Prezzo in COMPORD è il prezzo UNITARIO, quindi spesa = Quantita * Prezzo!
  --    (Nota: se per "venduta" si intendono solo gli ordini completati, aggiungere AND O.Completo = 'S')
  CREATE VIEW VenditeAcqAnno AS
  SELECT C.CodA,
         EXTRACT(YEAR FROM O.DataOrdine) AS Anno,
         O.CodAcquirente,
         SUM(C.Quantita) AS PezziAcq,
         SUM(C.Quantita * C.Prezzo) AS SpesaAcq
  FROM ORDINATIVO AS O
       JOIN COMPORD AS C ON O.CodO = C.CodO
  WHERE O.DataOrdine >= '2020-01-01'
  GROUP BY C.CodA, EXTRACT(YEAR FROM O.DataOrdine), O.CodAcquirente;

  -- 2) Riepilogo complessivo (quantità totale e guadagno totale) per (Articolo, Anno)
  CREATE VIEW RiepilogoArtAnno AS
  SELECT CodA,
         Anno,
         SUM(PezziAcq) AS QtaTotale,
         SUM(SpesaAcq) AS GuadagnoTotale
  FROM VenditeAcqAnno
  GROUP BY CodA, Anno;

  -- 3) Query finale: unisco il riepilogo annuale con il top acquirente di quell'articolo in quell'anno
  SELECT R.Anno,
         A.CodA,
         A.Nome,
         A.Descrizione,
         R.QtaTotale,
         R.GuadagnoTotale,
         ACQ.PIVA,
         ACQ.RagioneSociale,
         V1.SpesaAcq
  FROM RiepilogoArtAnno AS R
       JOIN ARTICOLO AS A ON R.CodA = A.CodA
       JOIN VenditeAcqAnno AS V1
         ON R.CodA = V1.CodA AND R.Anno = V1.Anno
       JOIN ACQUIRENTE AS ACQ ON V1.CodAcquirente = ACQ.PIVA
  WHERE V1.PezziAcq = (
      SELECT MAX(V2.PezziAcq)
      FROM VenditeAcqAnno AS V2
      WHERE V2.CodA = V1.CodA
        AND V2.Anno = V1.Anno
  )
  ORDER BY R.Anno, A.CodA;
  ```
- **Errori che fanno perdere punti:** dimenticare di moltiplicare `C.Quantita * C.Prezzo` (sommare solo `C.Prezzo` è un errore di dominio frequentissimo!); dimenticare la correlazione `WHERE V2.CodA = V1.CodA AND V2.Anno = V1.Anno`; usare `RANK() OVER (PARTITION BY ...)` (fuori programma!).

---

### Pattern 3 — Sopra la Media del Proprio Gruppo
- **Frasi spia:** *"superiore alla media dei costi complessivi calcolati sui parchi della stessa regione"*, *"studenti con media superiore alla media del proprio corso di laurea"*.
- **Template pronto:**
  ```sql
  CREATE VIEW SommaEntità AS
  SELECT IdEntità, Nome, Gruppo, SUM(Valore) AS Totale
  FROM ...
  GROUP BY IdEntità, Nome, Gruppo;

  SELECT S1.Nome, S1.Gruppo, S1.Totale
  FROM SommaEntità AS S1
  WHERE S1.Totale > (
      SELECT AVG(S2.Totale)
      FROM SommaEntità AS S2
      WHERE S2.Gruppo = S1.Gruppo
  );
  ```
- **Esempio reale (`22-06-2026` — Droni e Parchi Archeologici, Ex 02, 8 pt):**
  *Schema:* `PARCO(IdParco, Nome, Regione, EnteGestore, EstensioneEttari)`, `MISSIONE(IdMissione, IdParco, CodZona, ...)`, `RICHIESTA_SENSORE(IdMissione, IdSensore)`, `SENSORE(IdSensore, TipoSensore, Risoluzione, CostoOrario)`.  
  *Richiesta:* *"Nome, regione e costo totale dei sensori per i parchi il cui costo complessivo dei sensori richiesti dalle missioni è superiore alla media dei costi complessivi calcolati sui parchi della stessa regione."*
  ```sql
  -- 1) Costo complessivo dei sensori per ciascun parco
  CREATE VIEW CostoParco AS
  SELECT P.IdParco, P.Nome, P.Regione, SUM(S.CostoOrario) AS CostoTotale
  FROM PARCO AS P
       JOIN MISSIONE AS M ON P.IdParco = M.IdParco
       JOIN RICHIESTA_SENSORE AS RS ON M.IdMissione = RS.IdMissione
       JOIN SENSORE AS S ON RS.IdSensore = S.IdSensore
  GROUP BY P.IdParco, P.Nome, P.Regione;

  -- 2) Parchi il cui costo totale supera la media dei parchi della stessa regione
  SELECT CP1.Nome, CP1.Regione, CP1.CostoTotale
  FROM CostoParco AS CP1
  WHERE CP1.CostoTotale > (
      SELECT AVG(CP2.CostoTotale)
      FROM CostoParco AS CP2
      WHERE CP2.Regione = CP1.Regione
  );
  ```
  > **Chicca per il caso limite (senza `COALESCE`!):** se nella media regionale vuoi conteggiare con valore `0` anche i parchi che non hanno nessuna richiesta di sensori, basta aggiungere alla vista `CostoParco` un `UNION` con:
  > `SELECT P.IdParco, P.Nome, P.Regione, 0 AS CostoTotale FROM PARCO AS P WHERE NOT EXISTS (SELECT 1 FROM MISSIONE AS M JOIN RICHIESTA_SENSORE AS RS ON M.IdMissione = RS.IdMissione WHERE M.IdParco = P.IdParco)`.
- **Errori che fanno perdere punti:** scrivere `HAVING SUM(S.CostoOrario) > AVG(SUM(S.CostoOrario))` (funzioni aggregate innestate vietate!); usare `AVG(...) OVER (PARTITION BY Regione)` (fuori programma!).

---

### Pattern 4 — Ultimo Evento per Entità
- **Frasi spia:** *"nel loro ultimo ricovero"*, *"il test che ha fornito la copertura più recentemente"*.
- **Template pronto:**
  ```sql
  -- Filtro l'evento di ciascuna entità la cui data coincide con la MAX(Data) di quella stessa entità
  WHERE E.Data = (
      SELECT MAX(E2.Data)
      FROM EVENTO AS E2
      WHERE E2.IdEntità = E.IdEntità
  )
  ```
- **Esempio reale (`09-01-2024` — Ospedale e Ricoveri, Ex 02, 9 pt):**
  *Schema:* `PAZIENTE(CF, Nome, Cognome, Indirizzo, Telefono)`, `STRUTTURA(CodStruttura, Nome, Indirizzo)`, `RICOVERO(CodiceR, CodStruttura, DataI, DataF, CF)`, `ACCERTAMENTO(CodiceA, Nome, Descrizione, Costo)`, `ACCERTAMENTO_EFFETTUATO(CodiceA, CodiceR, Data, Esito)`.  
  *Richiesta:* *"Nome e Cognome dei pazienti, il Nome della struttura e l'ammontare totale dei costi relativi agli accertamenti a cui si sono sottoposti nel loro ultimo ricovero."*
  ```sql
  SELECT P.Nome,
         P.Cognome,
         S.Nome AS NomeStruttura,
         SUM(A.Costo) AS CostoTotale
  FROM PAZIENTE AS P
       JOIN RICOVERO AS R ON P.CF = R.CF
       JOIN STRUTTURA AS S ON R.CodStruttura = S.CodStruttura
       LEFT OUTER JOIN ACCERTAMENTO_EFFETTUATO AS AE ON R.CodiceR = AE.CodiceR
       LEFT OUTER JOIN ACCERTAMENTO AS A ON AE.CodiceA = A.CodiceA
  WHERE R.DataI = (
      SELECT MAX(R2.DataI)
      FROM RICOVERO AS R2
      WHERE R2.CF = R.CF
  )
  GROUP BY P.CF, P.Nome, P.Cognome, R.CodiceR, S.Nome;
  ```
- **Errori che fanno perdere punti:**
  1. Dimenticare `WHERE R2.CF = R.CF` nella subquery: così selezioni solo i pazienti ricoverati nella data massima globale dell'intero ospedale!
  2. Usare `INNER JOIN` invece di `LEFT OUTER JOIN` su `ACCERTAMENTO_EFFETTUATO` / `ACCERTAMENTO`: se l'ultimo ricovero non ha ancora accertamenti registrati, con `INNER JOIN` il paziente sparisce del tutto!
  3. Omettere `P.CF` o `R.CodiceR` nella `GROUP BY` (accorpando pazienti omonimi!).

---

### Pattern 5 — "MAI / Esclusivamente / Un Solo" *(Attenzione a chi ha 0 Righe!)*
- **Frasi spia:** *"non hanno MAI servito piatti contenenti glutine"*, *"residenti per tutta la vita ESCLUSIVAMENTE nella stessa città"*, *"file posseduti da un solo utente (non si usino operazioni di conteggio)"*.
- **Template pronto (3 sotto-casi fondamentali):**
  1. **"MAI cond"** (include chi ha 0 eventi): **`WHERE NOT EXISTS (SELECT 1 FROM ... WHERE FK = PK AND <cond>)`**.
  2. **"ESCLUSIVAMENTE una stessa X"** (richiede almeno 1 evento!): **`JOIN` + `GROUP BY PK, ... HAVING COUNT(DISTINCT X) = 1`** *(oppure senza conteggi: `EXISTS (almeno 1)` AND `NOT EXISTS (due righe con X1 <> X2)`!)*.
  3. **"UN SOLO X senza conteggi"**: **`JOIN` (almeno 1) + `AND NOT EXISTS (un'altra riga con stessa chiave e X2 <> X1)`**.
- **Esempio reale 1 (`14-06-2024` / `15-01-2025` — Ristoranti, Ex 02, 7 pt — "MAI"):**
  *Schema:* `RISTORANTE(IdRist, nome, indirizzo)`, `MENU(idMenu, idRist, ...)`, `COMP_MENU(idMenu, idPiatto)`, `INGREDIENTI(idIngr, nome, isAllergene, tipoAllergene)`, `PREPARAZIONE(idPiatto, idIngr, peso)`.  
  *Richiesta:* *"Tutti quei ristoranti che non hanno MAI servito piatti contenenti glutine."*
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
- **Esempio reale 2 (`14-06-2023` — Anagrafe, Ex 02, 7 pt — "ESCLUSIVAMENTE stessa città"):**
  *Schema:* `PERSONA(CF, Nome, Cognome, DataN, DataM)`, `RESIDENZA(CF, DataI, Via, Num, Citta, DataF)`.  
  *Richiesta:* *"Nome e Cognome delle persone che sono state residenti per tutta la vita ESCLUSIVAMENTE nella stessa città."*
  ```sql
  -- Soluzione A (con GROUP BY e COUNT DISTINCT: l'INNER JOIN scarta chi ha 0 residenze!)
  SELECT P.Nome, P.Cognome
  FROM PERSONA AS P
       JOIN RESIDENZA AS R ON P.CF = R.CF
  GROUP BY P.CF, P.Nome, P.Cognome
  HAVING COUNT(DISTINCT R.Citta) = 1;

  -- Soluzione B (equivalente senza conteggi: almeno una residenza E mai due città diverse)
  SELECT P.Nome, P.Cognome
  FROM PERSONA AS P
  WHERE EXISTS (
      SELECT 1 FROM RESIDENZA AS R WHERE R.CF = P.CF
  )
    AND NOT EXISTS (
      SELECT 1
      FROM RESIDENZA AS R1
           JOIN RESIDENZA AS R2 ON R1.CF = R2.CF
      WHERE R1.CF = P.CF
        AND R1.Citta <> R2.Citta
  );
  ```
- **Esempio reale 3 (`10-11-2023 Compito C` — Peer-to-Peer, Ex 02, 8 pt — "Un solo utente senza conteggi"):**
  *Schema:* `FILE(IdFile, NomeFile, Tipo, Dimensioni)`, `POSSIEDE(IdUtente, IdFile)`.  
  *Richiesta:* *"Nome, tipo e dimensioni di tutti i file posseduti da un solo utente (non si usino operazioni di conteggio)."*
  ```sql
  SELECT F.NomeFile, F.Tipo, F.Dimensioni
  FROM FILE AS F
       JOIN POSSIEDE AS P1 ON F.IdFile = P1.IdFile
  WHERE NOT EXISTS (
      SELECT 1
      FROM POSSIEDE AS P2
      WHERE P2.IdFile = P1.IdFile
        AND P2.IdUtente <> P1.IdUtente
  );
  ```
- **Errori che fanno perdere punti:**
  1. Nel caso "MAI glutine": scrivere `JOIN ... WHERE I.tipoAllergene <> 'glutine'`! Basta che un ristorante abbia servito un piatto senza glutine (anche se ne ha serviti 50 con glutine!) per passare la query!
  2. Nel caso "ESCLUSIVAMENTE" / "UN SOLO": scrivere solo `NOT EXISTS (due righe diverse)` dimenticando `EXISTS` / `JOIN`: così includi anche chi ha **0 righe**!

---

### Pattern 6 — Inclusione / "TUTTI" (`B ⊆ A` con Doppio `NOT EXISTS`)
- **Frasi spia:** *"le parole chiave associate a DOI2 sono TUTTE associate anche a DOI1"*, *"studenti che hanno fatto tutti gli esami fatti dallo studente 100"*.
- **Template pronto (Logica negata: "NON esiste un elemento di B che NON sia anche in A" — Lez. 16, sl. 26):**
  ```sql
  SELECT A1.Id AS Id1, A2.Id AS Id2
  FROM TAB AS A1, TAB AS A2
  WHERE A1.Id <> A2.Id
    AND NOT EXISTS (
        SELECT 1
        FROM RELAZIONE AS R2
        WHERE R2.Id = A2.Id
          AND NOT EXISTS (
              SELECT 1
              FROM RELAZIONE AS R1
              WHERE R1.Id = A1.Id
                AND R1.Elemento = R2.Elemento
          )
    );
  ```
- **Esempio reale (`27-04-2023` — Articoli Scientifici, Ex 02, 9 pt):**
  *Schema:* `ARTICOLO(DOI, ...)`, `KEYWORDS(DOI, Parola)`.  
  *Richiesta:* *"Coppie di identificativi di articoli (DOI1, DOI2) che rispettano il seguente criterio: le parole chiave associate a DOI2 sono TUTTE associate anche a DOI1."*
  ```sql
  SELECT A1.DOI AS DOI1, A2.DOI AS DOI2
  FROM ARTICOLO AS A1, ARTICOLO AS A2
  WHERE A1.DOI <> A2.DOI
    AND NOT EXISTS (
        -- Non deve esistere alcuna parola chiave di DOI2 che non sia anche di DOI1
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
  *(Nota: nelle slide Lez. 16 sl. 26 e `2023_DBS1_NOTE` p. 154 compare anche la forma `NOT EXISTS (... AND K2.Parola NOT IN (SELECT K1.Parola FROM KEYWORDS AS K1 WHERE K1.DOI = A1.DOI))`. Il doppio `NOT EXISTS` è preferibile perché non ha problemi se `Parola` potesse mai contenere `NULL`! Commenta inoltre se vuoi escludere gli articoli `DOI2` con 0 keyword aggiungendo `AND EXISTS (SELECT 1 FROM KEYWORDS AS K WHERE K.DOI = A2.DOI)`.)*
- **Errori che fanno perdere punti:** scrivere `K2.Parola IN (...)` senza la doppia negazione (trova chi condivide *almeno una* keyword, non *tutte*); invertire `A1` e `A2` nella subquery (controllerebbe `DOI1 ⊆ DOI2` invece di `DOI2 ⊆ DOI1`!).

---

### Pattern 7 — Riepilogo Multi-Metrica con `CREATE VIEW` e `LEFT OUTER JOIN`
- **Frasi spia:** *"si crei una vista che fornisca per ogni utente: banda in ingresso, banda effettivamente impiegata da download attivi..."*, *"eventualmente avvalendosi di view, fornisca statistiche sugli studenti in base alla tipologia di istituto..."*.
- **Regola anti-fan-out (fondamentale!):** se devi calcolare metriche che provengono da **due associazioni 1:N distinte** della stessa entità (es. Download e Upload di un `UTENTE`, oppure `ISCRIZIONE` e `LAUREA` di uno `STUDENTE`), **NON fare mai un unico doppio `JOIN` seguito da `SUM`/`COUNT`**! Il doppio join moltiplica le righe (`m × n`) falsando somme e conteggi. Calcola ogni metrica in una **`CREATE VIEW` separata**, poi unisci le viste con **`LEFT OUTER JOIN`**!
- **Esempio reale 1 (`10-11-2023 Compito A` — Peer-to-Peer, Ex 02, 8 pt):**
  *Schema:* `UTENTE(IdUtente, NomeUtente, Banda_IN, Banda_OUT)`, `TRASFERIMENTO(IdPropr, IdRich, IdF, Banda, DataC, Completo)`.  
  *Richiesta:* *"Si crei una vista che fornisca per ogni utente: banda in ingresso, banda effettivamente impiegata da download attivi, banda in uscita, banda effettivamente impiegata da upload attivi, numero di download ed upload attivi."*
  ```sql
  -- 1) Vista ausiliaria per i download attivi (utente = IdRich, Completo IS NULL)
  --    Uso LEFT OUTER JOIN da UTENTE così COUNT(T.IdF) restituisce 0 per chi non ha download!
  CREATE VIEW StatDownload AS
  SELECT U.IdUtente,
         SUM(T.Banda) AS BandaDownAttiva,
         COUNT(T.IdF) AS NumDownAttivi
  FROM UTENTE AS U
       LEFT OUTER JOIN TRASFERIMENTO AS T
         ON U.IdUtente = T.IdRich AND T.Completo IS NULL
  GROUP BY U.IdUtente;

  -- 2) Vista ausiliaria per gli upload attivi (utente = IdPropr, Completo IS NULL)
  CREATE VIEW StatUpload AS
  SELECT U.IdUtente,
         SUM(T.Banda) AS BandaUpAttiva,
         COUNT(T.IdF) AS NumUpAttivi
  FROM UTENTE AS U
       LEFT OUTER JOIN TRASFERIMENTO AS T
         ON U.IdUtente = T.IdPropr AND T.Completo IS NULL
  GROUP BY U.IdUtente;

  -- 3) Vista finale di riepilogo per ogni utente (nessun fan-out, nessuno perso!)
  CREATE VIEW RiepilogoBandaUtenti AS
  SELECT U.IdUtente,
         U.Banda_IN,
         D.BandaDownAttiva,
         U.Banda_OUT,
         UP.BandaUpAttiva,
         D.NumDownAttivi,
         UP.NumUpAttivi
  FROM UTENTE AS U
       JOIN StatDownload AS D ON U.IdUtente = D.IdUtente
       JOIN StatUpload AS UP ON U.IdUtente = UP.IdUtente;
  ```
  > **Attenzione al posizionamento di `T.Completo IS NULL`!** In un `LEFT OUTER JOIN`, la condizione sulla tabella di destra (`T.Completo IS NULL`) **va messa nella clausola `ON`**, NON nella `WHERE`! Se la metti nella `WHERE`, trasformi il `LEFT OUTER JOIN` in un `INNER JOIN` e perdi gli utenti con 0 trasferimenti attivi! (In alternativa, puoi mettere `WHERE Completo IS NULL` dentro una vista filtrata `TrasferimentiAttivi` e poi fare `UTENTE LEFT OUTER JOIN TrasferimentiAttivi`.)

- **Esempio reale 2 (`09-07-2024` [cartella `09-04-2024`] — Studenti UNINA, Ex 02, 6 pt):**
  *Schema:* `ISTITUTO(CodI, Nome, Comune, TipoIst)`, `STUDENTE(Matr, Nome, Cognome, CodI)`, `CDL(Codice, TipoLaurea, Nome)`, `ISCRIZIONE(Matr, CodCDL, AA, AnnoCorso)`, `LAUREA(Matr, CodCDL, AA, DataLaurea, Voto, Lode, CFU)`.  
  *Richiesta:* *"Per ogni tipologia di istituto si vuole sapere il numero totale di iscritti per ognuno dei corsi di laurea, la media del voto di laurea, ed il numero medio, minimo e massimo di anni che gli studenti impiegano per laurearsi."*
  ```sql
  -- 1) Numero totale di studenti iscritti (DISTINTI!) per (TipoIst, CodCDL)
  CREATE VIEW IscrittiTipoCDL AS
  SELECT IST.TipoIst,
         ISCR.CodCDL,
         COUNT(DISTINCT ISCR.Matr) AS NumIscritti
  FROM ISTITUTO AS IST
       JOIN STUDENTE AS S ON IST.CodI = S.CodI
       JOIN ISCRIZIONE AS ISCR ON S.Matr = ISCR.Matr
  GROUP BY IST.TipoIst, ISCR.CodCDL;

  -- 2) Per ogni studente laureato in un CDL, calcolo gli anni impiegati per laurearsi
  --    come numero di anni accademici distinti di iscrizione a quel CDL (funziona con qualsiasi formato di AA!)
  CREATE VIEW AnniLaureaStudente AS
  SELECT IST.TipoIst,
         L.CodCDL,
         L.Matr,
         L.Voto,
         COUNT(DISTINCT ISCR.AA) AS AnniImpiegati
  FROM LAUREA AS L
       JOIN STUDENTE AS S ON L.Matr = S.Matr
       JOIN ISTITUTO AS IST ON S.CodI = IST.CodI
       JOIN ISCRIZIONE AS ISCR
         ON L.Matr = ISCR.Matr AND L.CodCDL = ISCR.CodCDL
  GROUP BY IST.TipoIst, L.CodCDL, L.Matr, L.Voto;

  -- 3) Statistiche di laurea aggregate per (TipoIst, CodCDL)
  CREATE VIEW StatLaureaTipoCDL AS
  SELECT TipoIst,
         CodCDL,
         AVG(Voto) AS MediaVotoLaurea,
         AVG(AnniImpiegati) AS MediaAnni,
         MIN(AnniImpiegati) AS MinAnni,
         MAX(AnniImpiegati) AS MaxAnni
  FROM AnniLaureaStudente
  GROUP BY TipoIst, CodCDL;

  -- 4) Riepilogo finale: LEFT OUTER JOIN per non perdere i CDL con iscritti ma ancora 0 laureati
  SELECT I.TipoIst,
         C.Codice AS CodCDL,
         C.Nome AS NomeCDL,
         I.NumIscritti,
         SL.MediaVotoLaurea,
         SL.MediaAnni,
         SL.MinAnni,
         SL.MaxAnni
  FROM IscrittiTipoCDL AS I
       JOIN CDL AS C ON I.CodCDL = C.Codice
       LEFT OUTER JOIN StatLaureaTipoCDL AS SL
         ON I.TipoIst = SL.TipoIst AND I.CodCDL = SL.CodCDL;
  ```
- **Errori che fanno perdere punti:** scrivere `COUNT(ISCR.Matr)` senza `DISTINCT` (conta ogni studente tante volte quanti sono gli anni accademici di iscrizione!); tentare `AVG(COUNT(DISTINCT ISCR.AA))` in una sola query (aggregazioni innestate vietate!).

---

### Pattern 8 — Coppie di Entità Diverse (Self-Join con `<` o `<>`)
- **Frasi spia:** *"coppie di utenti diversi che hanno commentato nella stessa data post diversi con stesso tema"*, *"studenti omonimi"*.
- **Template pronto:**
  ```sql
  SELECT DISTINCT T1.Id AS Id1, T2.Id AS Id2
  FROM VistaOtabella AS T1
       JOIN VistaOtabella AS T2
         ON T1.AttrCondiviso = T2.AttrCondiviso
        AND T1.AttrDiverso <> T2.AttrDiverso
        AND T1.Id < T2.Id;   -- '<' elimina sia (A, A) sia il duplicato simmetrico (B, A)!
  ```
- **Esempio reale (`13-09-2023` — Social Network, Ex 02, 5 pt):**
  *Schema:* `Commento(IdPost, Ordine, Testo, Autore, Data, Ora)`, `Presenza(IdPost, Tema)`.  
  *Richiesta:* *"Eventualmente avvalendosi di viste, restituisca coppie di utenti diversi che hanno commentato nella stessa data post diversi con stesso tema."*
  ```sql
  CREATE VIEW CommentoTema AS
  SELECT C.Autore, C.Data, C.IdPost, P.Tema
  FROM Commento AS C
       JOIN Presenza AS P ON C.IdPost = P.IdPost;

  SELECT DISTINCT CT1.Autore AS Utente1, CT2.Autore AS Utente2
  FROM CommentoTema AS CT1
       JOIN CommentoTema AS CT2
         ON CT1.Data = CT2.Data
        AND CT1.Tema = CT2.Tema
        AND CT1.IdPost <> CT2.IdPost
        AND CT1.Autore < CT2.Autore;
  ```
- **Errori che fanno perdere punti:**
  1. Dimenticare `CT1.Autore < CT2.Autore` (o `<>`): accoppia un utente con sé stesso! Con `<` (invece di `<>`) eviti anche di stampare sia `(U1, U2)` sia `(U2, U1)` per coppie non ordinate.
  2. Dimenticare `DISTINCT`: se due utenti commentano post diversi dello stesso tema in 3 date diverse, la stessa coppia apparirebbe 3 volte!

---

## 4. Checklist di Coerenza Pre-Consegna (Ex 02)

Prima di passare all'Esercizio 03, verifica questi **9 controlli rapidi**:

- [ ] **Check Anti-AI (Blacklist a zero):** nella mia query **NON** compaiono `WITH`, subquery dentro `SELECT` o `GROUP BY`, `OVER`/`RANK`/`ROW_NUMBER`, `CASE WHEN`, `MINUS`, `LIMIT`/`ROWNUM`/`FETCH FIRST`, `COALESCE`, `TO_CHAR`?
- [ ] **Coerenza `SELECT` – `GROUP BY`:** ogni colonna nella `SELECT` che non è dentro `COUNT`/`SUM`/`AVG`/`MIN`/`MAX` è presente nella `GROUP BY`? Ho incluso nella `GROUP BY` anche la **PK** dell'entità (es. `P.CF, P.Nome, P.Cognome`) per non accorpare omonimi?
- [ ] **`WHERE` vs `HAVING`:** nessuna funzione aggregata dentro `WHERE`? Solo condizioni aggregate dentro `HAVING`? Nessun alias della `SELECT` usato dentro `WHERE`?
- [ ] **Trappola `NOT IN` con `NULL` (`Esercizi Bdd.pdf`, p. 41):** se ho usato `NOT IN (SELECT col ...)`, sono certo che `col` non può essere `NULL` (altrimenti `x NOT IN (1, NULL)` vale `UNKNOWN` e la query restituisce **0 righe**!)? In caso di dubbio, ho usato `NOT EXISTS` oppure aggiunto `AND col IS NOT NULL` nella subquery?
- [ ] **Compatibilità `IN` / `EXCEPT` / `UNION`:** il numero e il tipo di colonne tra lato sinistro e subquery (o tra i rami di `UNION`/`EXCEPT`) coincidono esattamente (mai `WHERE S.matr NOT IN (SELECT * FROM esami)`, Lez. 16 sl. 21)?
- [ ] **`LEFT OUTER JOIN` intatto:** se ho usato un `LEFT OUTER JOIN`, eventuali filtri sulla tabella destra stanno nella clausola `ON` (o dentro una `CREATE VIEW` precedente) e **non** nella `WHERE`?
- [ ] **Zero fan-out:** quando calcolo metriche da due tabelle/ruoli 1:N diversi (es. download e upload, iscrizioni e lauree), ho usato `CREATE VIEW` separate prima di fare il join finale?
- [ ] **Zero righe / duplicati:** ho controllato se servono `DISTINCT` (es. `COUNT(DISTINCT Matr)` su `ISCRIZIONE`, o `SELECT DISTINCT` sulle coppie) e se chi ha 0 righe deve comparire (`LEFT OUTER JOIN` / `NOT EXISTS`) oppure essere escluso (`INNER JOIN` / `EXISTS`)?
- [ ] **Nomi esatti dallo schema:** ho controllato i nomi esatti di tabelle e colonne nello schema della traccia (inclusi eventuali refusi originali come `Affliazione` o `IdRist` vs `idRist`)?
