# Playbook Operativo — Esercizio 03: Classificazione e Codifica dei Vincoli

> **Riferimento corso:** Basi di Dati I — Prof. Mara Sangiovanni (UNINA, DIETI)  
> **Fonti esclusive:** Lezioni 7, 10 (sl. 26–27), 11, 12 (sl. 4–8), 18 (tutti gli esempi), 19 (Assertion vs Trigger), Appunti ufficiali UNINA (`2023_DBS1_NOTE_Sangiovanni`, `Basi di dati.pdf`, `Esercizi Bdd.pdf`), e tutte le 13 prove con Prima Parte (2023–2026).  
> **Peso allo scritto:** **5–8 punti** (3–5 vincoli per prova, quasi sempre con richiesta esplicita: *"specificandone la tipologia"* / *"motivando opportunamente le scelte fatte"*).

---

## 1. Le 4 Tipologie Ufficiali Richieste dalla Docente

Quando la traccia chiede *"codificare i seguenti vincoli, specificandone la tipologia"* (o *"descrivere il tipo di ogni vincolo"*), la Prof. Sangiovanni adotta **sempre queste 4 categorie esatte**, in ordine di complessità computazionale crescente (Lez. 10 sl. 27; Lez. 12 sl. 4–8; Lez. 18 sl. 3; `2023_DBS1_NOTE` §12.1 p. 77):

| # | Tipologia ESATTA da Scrivere | Ambito (cosa coinvolge) | Strumenti SQL Tipici | Costo |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Vincolo di DOMINIO** | **Un singolo attributo di una singola riga** di una tabella (tipo, totalità, intervallo, valori ammessi). | Tipo base, `CREATE DOMAIN ... CHECK`, vincolo inline su attributo: **`NOT NULL`**, `DEFAULT`, **`CHECK (<cond_su_1_attr>)`** (anche via `ALTER TABLE ... ADD CONSTRAINT ... CHECK`). | Minimo |
| **2** | **Vincolo di ENNUPLA** *(o **di N-PLA**)* | **Più attributi della stessa singola riga** di una tabella (confronti o implicazioni fra colonne della stessa tupla). | **`CHECK (<cond_su_più_attr>)`** come vincolo di tabella (`CONSTRAINT ... CHECK` in `CREATE TABLE` o `ALTER TABLE ... ADD CONSTRAINT`). | Economico |
| **3** | **Vincolo INTRARELAZIONALE** | **Uno o più attributi di righe DIVERSE della stessa tabella** (confronto tra più istanze di una sola relazione). | **`PRIMARY KEY`**, **`UNIQUE`**; per regole di business su più righe della stessa tabella: **`CREATE ASSERTION`** (o `TRIGGER`). | Pesante |
| **4** | **Vincolo INTERRELAZIONALE** | **Uno o più attributi di tabelle DIVERSE** (più relazioni). | **`FOREIGN KEY ... REFERENCES ... [ON DELETE/UPDATE ...]`**; per regole di business su più tabelle: **`CREATE ASSERTION`** (o `TRIGGER`). | Molto pesante |

> **Nota breve sulla tassonomia teorica (Lez. 7, sl. 13–17):** a monte, il modello relazionale distingue tre livelli di vincoli: (1) **vincoli intrinseci/impliciti** del modello (niente tuple duplicate, valori atomici), (2) **vincoli di schema** esprimibili con DDL base (*dominio*, *chiave*, *integrità di entità* = PK mai `NULL`, *integrità referenziale* = FK), (3) **vincoli di integrità semantica / regole di business** (`ASSERTION` e `TRIGGER`).  
> All'Esercizio 03 usa **sempre le 4 tipologie della tabella sopra** (Dominio, Ennupla, Intrarelazionale, Interrelazionale): sono quelle richieste esplicitamente dalla docente in Lez. 10, 12 e 18!

> **Principio chiave di Lez. 18, sl. 11 (*"Cambia lo schema logico, cambiano i vincoli!"*):** la tipologia di un vincolo dipende dallo schema logico dato! Per esempio, se le FK di `Libro` e `Articolo` stanno dentro `Documento(DOI, ISBN_libro, id_articolo)`, totalità e disgiunzione sono **vincoli di ENNUPLA (`CHECK`)** sulla sola `Documento`; se invece `DOI_DOC` è migrata dentro `Libro` e `Articolo`, diventano **vincoli INTERRELAZIONALI (`CREATE ASSERTION`)** su 3 tabelle!

---

## 2. Albero Decisionale Infallibile: "Che Strumento SQL Scelgo?"

Scegli **sempre lo strumento più semplice e meno costoso** tra quelli capaci di esprimere il vincolo: usare una `CREATE ASSERTION` quando basta `UNIQUE`, `FK` o `CHECK` è considerato uno spreco computazionale (penalizzato nella valutazione!).

```mermaid
flowchart TD
    Start["Leggi il vincolo nella traccia"] --> Q0{"Richiede azione automatica (oltre ON DELETE)?"}
    Q0 -->|Sì| T["CREATE TRIGGER - Regola attiva ECA (es. 14-06-2023 V4)"]
    Q0 -->|No: controllo statico| Q1{"Quante tabelle sono coinvolte?"}

    Q1 -->|1 sola tabella| Q2{"Quante righe della tabella confronta?"}
    Q2 -->|1 riga, 1 attributo| D["1. Vincolo di DOMINIO - NOT NULL, CHECK attributo, CREATE DOMAIN"]
    Q2 -->|1 riga, più attributi| E["2. Vincolo di ENNUPLA - ALTER TABLE ADD CONSTRAINT CHECK"]
    Q2 -->|Più righe stessa tabella| Q3{"È un vincolo di unicità (al più uno / una sola volta)?"}
    Q3 -->|Sì, chiave primaria| PK["3. Vincolo INTRARELAZIONALE - PRIMARY KEY"]
    Q3 -->|Sì, unicità non-PK| UQ["3. Vincolo INTRARELAZIONALE - UNIQUE"]
    Q3 -->|No: ordine, intervalli, conteggi| AI["3. Vincolo INTRARELAZIONALE - CREATE ASSERTION NOT EXISTS"]

    Q1 -->|2 o più tabelle| Q4{"Chiede solo che un valore esista come PK altrove?"}
    Q4 -->|Sì| FK["4. Vincolo INTERRELAZIONALE - FOREIGN KEY con ON DELETE / ON UPDATE"]
    Q4 -->|No: 1..*, date, limiti, LIKE, gerarchie| AE["4. Vincolo INTERRELAZIONALE - CREATE ASSERTION NOT EXISTS"]
```

### Regole Sintattiche DDL & `ASSERTION` Esatte del Corso

1. **Modifica tabella esistente (forma raccomandata all'Ex 03 — Lez. 18 sl. 10 & 13):**
   Poiché la traccia fornisce già lo schema relazionale, usa `ALTER TABLE <Tab> ADD CONSTRAINT <nome> <vincolo>;`:
   ```sql
   ALTER TABLE <Tab> ADD CONSTRAINT <nome> CHECK (<condizione>);
   ALTER TABLE <Tab> ADD CONSTRAINT <nome> PRIMARY KEY (<col1, ...>);
   ALTER TABLE <Tab> ADD CONSTRAINT <nome> UNIQUE (<col1, ...>);
   ALTER TABLE <Tab> ADD CONSTRAINT <nome> FOREIGN KEY (<col_FK>) REFERENCES <TabRef>(<col_PK>)
       [ON DELETE NO ACTION | CASCADE | SET DEFAULT | SET NULL]
       [ON UPDATE NO ACTION | CASCADE | SET DEFAULT | SET NULL];
   ```
   *(Nota sulle slide Lez. 11 vs SQL standard: in Lez. 11 sl. 14/25/32 la prof scrive talvolta `CONSTRAINT` dopo la parentesi chiusa `)` di `CREATE TABLE` e `CREATE CONSTRAINT` in `ALTER TABLE`; nei DBMS reali e in Lez. 18 sl. 10/13 si usa **`ADD CONSTRAINT`** in `ALTER TABLE` e `CONSTRAINT` dentro le parentesi di `CREATE TABLE` separati da virgola — usare la forma standard con `ADD CONSTRAINT`!)*
2. **Lato esatto di `FOREIGN KEY` e di `ON DELETE` / `ON UPDATE` (Lez. 11, sl. 30):**
   La `FOREIGN KEY` e le azioni `ON DELETE` / `ON UPDATE` si definiscono **SEMPRE sulla tabella che contiene la FK** (la tabella "figlia"), mai sulla tabella referenziata! Default se omesso: `NO ACTION` (blocca la cancellazione/modifica).
3. **`CREATE ASSERTION` — Forma canonica (Lez. 18, sl. 4–5):**
   Le assertion sono SQL standard (non implementate nei DBMS commerciali per l'enorme overhead computazionale, ma **espressamente richieste allo scritto** per i vincoli complessi!). Il vincolo è **violato** quando l'espressione nel `CHECK` vale **`FALSE`**. Nel 99% dei casi si lavora in **logica negata** con `NOT EXISTS`:
   ```sql
   CREATE ASSERTION <nome_asserzione>
   CHECK (
       NOT EXISTS (
           SELECT 1
           FROM ...
           WHERE <condizione_di_VIOLAZIONE_che_NON_deve_mai_esistere>
       )
   );
   ```
   - La subquery dentro `NOT EXISTS` descrive **la violazione**: affinché l'assertion sia soddisfatta (`TRUE`), la subquery deve restituire un **insieme vuoto**.
   - Nella `SELECT` interna scrivi sempre `SELECT 1` (o `SELECT *`): **non dimenticare mai** l'elenco di proiezione dopo `SELECT`!
   - **Nota:** una `ASSERTION` può solo **bloccare/rifiutare** uno stato incoerente; quando la traccia chiede di **eseguire automaticamente un'azione** (es. chiudere la residenza alla data di morte), serve un **`CREATE TRIGGER`** (Lez. 18–19).

---

## 3. Mappa Trigger Verbali → Tipologia + Template SQL Esatto (Tutti i 13 Pattern d'Esame)

### Pattern 1 — Unicità Semplice o Composta (`PRIMARY KEY` vs `UNIQUE`)
- **Tipologia:** **Vincolo INTRARELAZIONALE**
- **Frasi spia:** *"non possono esistere due file con lo stesso ID"*, *"due droni non possono avere lo stesso codice seriale"*, *"non può essere presente più di una volta"*, *"due autori dello stesso articolo devono avere valori di ordine diverso"*, *"ogni persona ha al più un padre ed una madre"*, *"un utente non può avere più di un profilo"*, *"non può esistere un ricovero effettuato in due strutture diverse"*.
- **Distinzione `PRIMARY KEY` vs `UNIQUE`:**
  - Usa **`PRIMARY KEY`** quando gli attributi identificano univocamente la riga (es. `IdFile`, `(IdUtente, IdFile)`, `(CodO, CodA)`, `(DOI, Parola)`, `(Matr, AA)`).
  - Usa **`UNIQUE`** quando la tabella ha **già** un'altra PK (es. `DRONE` ha PK `IdDrone`, quindi `CodiceSeriale` è `UNIQUE`; `SCRIVE` ha `(DOI, ORCID)` ma l'unicità di ordine è `UNIQUE (DOI, Ordine)`).
  - **Trucco "al più un X" sulla tabella principale:** se `UTENTE(CF, CodProfilo, ...)` ha `PRIMARY KEY (CF)` e `CodProfilo` è un attributo atomico, **ogni `CF` compare in una sola riga**, quindi ha automaticamente al più un profilo! Lo stesso vale per `GENITORI(CF, CFMadre, CFPadre)` con `PRIMARY KEY (CF)` e `RICOVERO(CodiceR, CodStruttura, ...)` con `PRIMARY KEY (CodiceR)`!
- **Esempi reali:**
  ```sql
  -- 22-06-2026 V1: Due droni non possono avere lo stesso codice seriale (IdDrone è già PK!)
  ALTER TABLE DRONE ADD CONSTRAINT uq_drone_seriale UNIQUE (CodiceSeriale);

  -- 27-04-2023 V1: Due autori di uno stesso articolo devono avere valori di ordine diverso
  ALTER TABLE SCRIVE ADD CONSTRAINT uq_scrive_ordine UNIQUE (DOI, Ordine);

  -- 09-07-2024 V4: Uno studente non può essere iscritto nello stesso AA a più corsi di laurea
  ALTER TABLE ISCRIZIONE ADD CONSTRAINT pk_iscrizione PRIMARY KEY (Matr, AA);

  -- 14-06-2023 V2: Ogni persona ha al più un padre ed una madre
  ALTER TABLE GENITORI ADD CONSTRAINT pk_genitori PRIMARY KEY (CF);
  ```

---

### Pattern 2 — Integrità Referenziale ("Esistente / Registrato / Non Cancellato")
- **Tipologia:** **Vincolo INTERRELAZIONALE**
- **Frasi spia:** *"deve fare riferimento ad un ricovero esistente"*, *"può contenere solo piatti esistenti"*, *"piloti precedentemente registrati"*, *"DOICitato non può essere inesistente"*, *"post presenti e non cancellati"*, *"quando viene cancellata una persona deve essere cancellata anche ogni associazione di parentela"*.
- **Template pronto:**
  ```sql
  ALTER TABLE <TabellaConFK>
  ADD CONSTRAINT <nome_fk>
  FOREIGN KEY (<ColFK>) REFERENCES <TabellaReferenziata>(<ColPK>)
  [ON DELETE NO ACTION | CASCADE | SET NULL];
  ```
- **Esempi reali:**
  ```sql
  -- 22-06-2026 V2: I piloti di una missione devono essere precedentemente registrati
  ALTER TABLE MISSIONE
  ADD CONSTRAINT fk_missione_pilota FOREIGN KEY (IdPilota) REFERENCES PILOTA(IdPilota);

  -- 13-09-2023 V2: I commenti fanno riferimento a post presenti e non cancellati
  -- (ON DELETE CASCADE elimina i commenti se il post viene cancellato; con NO ACTION impedisce di cancellare post commentati)
  ALTER TABLE Commento
  ADD CONSTRAINT fk_commento_post FOREIGN KEY (IdPost) REFERENCES Post(IdPost)
  ON DELETE CASCADE;

  -- 14-06-2023 V1: Cancellando una persona si cancella ogni associazione di parentela che la riguarda
  -- (Tutte e 3 le FK in GENITORI puntano a PERSONA(CF) con ON DELETE CASCADE!)
  ALTER TABLE GENITORI ADD CONSTRAINT fk_gen_figlio FOREIGN KEY (CF) REFERENCES PERSONA(CF) ON DELETE CASCADE;
  ALTER TABLE GENITORI ADD CONSTRAINT fk_gen_madre  FOREIGN KEY (CFMadre) REFERENCES PERSONA(CF) ON DELETE CASCADE;
  ALTER TABLE GENITORI ADD CONSTRAINT fk_gen_padre  FOREIGN KEY (CFPadre) REFERENCES PERSONA(CF) ON DELETE CASCADE;
  ```

---

### Pattern 3 — Non-Nullità (Totalità di un Attributo)
- **Tipologia:** **Vincolo di DOMINIO** *(riguarda un singolo attributo della singola riga)*.
- **Frasi spia:** *"il peso di un ingrediente in una preparazione non può essere nullo"*, *"non possono esistere insegnamenti senza CFU associati"*.
- **Template pronto (2 forme equivalenti):**
  - In `CREATE TABLE`: `<attributo> <tipo> NOT NULL` *(es. `peso NUMERIC(6,2) NOT NULL`)*
  - Con `ALTER TABLE`: `ALTER TABLE <Tab> ADD CONSTRAINT <nome> CHECK (<attributo> IS NOT NULL);`
- **Esempi reali:**
  ```sql
  -- 14-06-2024 / 15-01-2025 V4: Il peso di un ingrediente in una preparazione non può essere nullo
  ALTER TABLE PREPARAZIONE ADD CONSTRAINT chk_peso_nn CHECK (peso IS NOT NULL);
  -- (oppure in fase di definizione della tabella: peso DECIMAL(6,2) NOT NULL)

  -- 09-07-2024 V2: Non possono esistere insegnamenti senza CFU associati
  ALTER TABLE INSEGNAMENTO ADD CONSTRAINT chk_cfu_presenti CHECK (CFU IS NOT NULL AND CFU > 0);
  ```

---

### Pattern 4 — Intervalli, Positività e Valori Ammessi
- **Tipologia:** **Vincolo di DOMINIO** *(singolo attributo di una singola riga)*.
- **Frasi spia:** *"deve essere sempre positiva"*, *"voto compreso tra 18 e 30"*, *"genere in M, F, A"*.
- **Esempi reali:**
  ```sql
  -- 22-06-2026 V5: L'estensione di un parco deve essere sempre positiva
  ALTER TABLE PARCO ADD CONSTRAINT chk_estensione_pos CHECK (EstensioneEttari > 0);

  -- Lez. 11 sl. 20 & 28: Intervallo su attributo e dominio personalizzato
  CREATE DOMAIN genere AS CHAR(1) CHECK (genere = 'M' OR genere = 'F' OR genere = 'A');
  -- Voto smallint CHECK (Voto >= 18 AND Voto <= 30)
  ```

---

### Pattern 5 — Confronto tra Due Attributi della Stessa Riga
- **Tipologia:** **Vincolo di ENNUPLA (o di N-PLA)**
- **Frasi spia:** *"la data di fine ricovero non può essere precedente alla data di inizio"*, *"la pagina finale non può essere inferiore alla pagina iniziale"*, *"non ci devono essere self-loop sui nodi"*.
- **Esempi reali:**
  ```sql
  -- 09-01-2024 V2: Data fine ricovero non precedente a data inizio (DataF è parziale!)
  ALTER TABLE RICOVERO ADD CONSTRAINT chk_date_ric CHECK (DataF IS NULL OR DataF >= DataI);

  -- 23-04-2024 V2: In un articolo la pagina finale non può essere inferiore alla pagina iniziale
  ALTER TABLE ARTICOLO ADD CONSTRAINT chk_pagine CHECK (pagF >= pagI);

  -- Lez. 18 sl. 13: Nessun self-loop in Arco
  ALTER TABLE Arco ADD CONSTRAINT no_self CHECK (sorgente <> destinazione);
  ```

---

### Pattern 6 — Implicazione Logica `"Se P allora Q"` *(LA TRAPPOLA N. 1 ALL'ESAME!)*
- **Tipologia:** **Vincolo di ENNUPLA (o di N-PLA)** *(quando `P` e `Q` coinvolgono attributi della stessa riga!)*.
- **Frasi spia:** *"se `isAllergene = TRUE`, allora `tipoAllergene` deve essere valorizzato"*, *"una laurea può essere data con lode solo se il voto è 110"*, *"un ordinativo inviato deve essere completo"*, *"se è presente un sollecito la restituzione è stata fatta dopo la data di scadenza"*, *"in un trasferimento completo sia `DataC` che `Completo` devono essere diversi da null"*.
- **Regola logica ferrea (e correzione della svista su Lez. 18, sl. 10!):**
  In logica proposizionale l'implicazione **`P ⇒ Q`** equivale a **`(NOT P) OR Q`**.
  - **ERRORE FATALE:** scrivere `CHECK (P AND Q)` (es. `CHECK (isAllergene = TRUE AND tipoAllergene IS NOT NULL)`)! Così il DBMS **rifiuta tutti gli ingredienti che NON sono allergeni**! *(Nota: in Lez. 18 sl. 10 compare questa svista sulla slide stampata; allo scritto va sempre corretta con `(NOT P) OR Q` oppure unendo i due casi disgiunti con `OR`!)*
  - **Trappola `NULL` nella logica a 3 valori:** se `P` è `isAllergene = TRUE`, quando `isAllergene` è `NULL`, `NOT (isAllergene = TRUE)` vale `UNKNOWN`. Scrivi sempre in modo esplicito e inattaccabile **`(isAllergene = FALSE OR isAllergene IS NULL) OR (tipoAllergene IS NOT NULL)`**!
- **Esempi reali (5 tracce d'esame!):**
  ```sql
  -- 14-06-2024 / 15-01-2025 V2: Se isAllergene = TRUE, allora tipoAllergene deve essere valorizzato
  ALTER TABLE INGREDIENTI
  ADD CONSTRAINT chk_allergene
  CHECK (isAllergene = FALSE OR isAllergene IS NULL OR tipoAllergene IS NOT NULL);

  -- 09-07-2024 V1: Una laurea può essere data con lode solo se il voto di laurea è 110
  -- (Implicazione: Lode = TRUE => Voto = 110)
  ALTER TABLE LAUREA
  ADD CONSTRAINT chk_lode_laurea
  CHECK (Lode = FALSE OR Lode IS NULL OR Voto = 110);

  -- 21-01-2026 V2: Un ordinativo inviato (DataInvio IS NOT NULL) deve essere completo (Completo = 'S')
  ALTER TABLE ORDINATIVO
  ADD CONSTRAINT chk_invio_completo
  CHECK (DataInvio IS NULL OR Completo = 'S');

  -- 19-01-2023 V2: Se è presente un sollecito, la restituzione è stata fatta dopo la data di scadenza
  ALTER TABLE PRESTITO
  ADD CONSTRAINT chk_sollecito_ritardo
  CHECK (DataSol IS NULL OR (DataR IS NOT NULL AND DataR > DataS));

  -- 10-11-2023 A/C V2: In un trasferimento completo sia DataC che Completo devono essere diversi da null
  -- (Se vale anche il viceversa, cioè DataC valorizzata solo se Completo valorizzato, usa la bi-implicazione:)
  ALTER TABLE TRASFERIMENTO
  ADD CONSTRAINT chk_trasf_completo
  CHECK (
      (Completo IS NULL AND DataC IS NULL)
      OR
      (Completo IS NOT NULL AND DataC IS NOT NULL)
  );
  ```

---

### Pattern 7 — Partecipazione Totale `1..*` e Totalità/Disgiunzione di Gerarchie
- **Tipologia:** **Vincolo INTERRELAZIONALE**
- **Frasi spia:** *"un piatto deve essere preparato con almeno un ingrediente"*, *"un documento deve essere o un articolo o un libro"*, *"un documento non può essere sia un articolo che un libro"*.
- **Template pronto (Doppio `NOT EXISTS` — Lez. 18 sl. 8–9; `Esercizi Bdd.pdf` p. 65 & 96):**
  ```sql
  -- Partecipazione totale 1..* (ogni riga di Padre deve avere almeno una riga in Figlio)
  CREATE ASSERTION <nome>
  CHECK (
      NOT EXISTS (
          SELECT 1
          FROM <Padre> AS P
          WHERE NOT EXISTS (
              SELECT 1
              FROM <Figlio> AS F
              WHERE F.FK = P.PK
          )
      )
  );
  ```
- **Esempi reali:**
  ```sql
  -- 14-06-2024 / 15-01-2025 V5: Un piatto deve essere preparato con almeno un ingrediente
  CREATE ASSERTION piatto_almeno_un_ingrediente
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

  -- Lez. 18 sl. 8–9 (Caso Studio Documento/Libro/Articolo):
  -- Totalità: NOT EXISTS (Documento d WHERE NOT EXISTS (Libro l) AND NOT EXISTS (Articolo a))
  -- Disgiunzione: NOT EXISTS (Documento d WHERE EXISTS (Libro l) AND EXISTS (Articolo a))
  ```

---

### Pattern 8 — Coerenza Temporale o di Attributo Cross-Tabella
- **Tipologia:** **Vincolo INTERRELAZIONALE**
- **Frasi spia:** *"l'anno di pubblicazione di DOI deve essere >= all'anno di DOICitato"*, *"un accertamento non può essere effettuato prima dell'inizio del ricovero"*, *"una missione URGENTE può essere svolta solo da un pilota ESPERTO"*, *"un sensore richiesto da una missione deve essere installato sul drone prima dell'inizio della missione"*, *"esami di insegnamenti relativi ad anni non superiori all'anno della corrente iscrizione"*.
- **Esempi reali (con 2 trappole critiche evidenziate!):**
  ```sql
  -- 27-04-2023 V2 & 23-04-2024 V4: Anno(DOI) >= Anno(DOICitato)
  CREATE ASSERTION coerenza_anno_citazione
  CHECK (
      NOT EXISTS (
          SELECT 1
          FROM BIBLIOGRAFIA AS B
               JOIN ARTICOLO AS A1 ON B.DOI = A1.DOI
               JOIN ARTICOLO AS A2 ON B.DOICitato = A2.DOI
          WHERE A1.Anno < A2.Anno
      )
  );

  -- 09-01-2024 V4: Accertamento non precedente alla data di inizio ricovero
  CREATE ASSERTION data_accertamento_valida
  CHECK (
      NOT EXISTS (
          SELECT 1
          FROM ACCERTAMENTO_EFFETTUATO AS AE
               JOIN RICOVERO AS R ON AE.CodiceR = R.CodiceR
          WHERE AE.Data < R.DataI
      )
  );

  -- 22-06-2026 V4: Missione URGENTE svolta solo da pilota ESPERTO
  -- (Trappola NULL: includere OR P.LivelloAbilitazione IS NULL!)
  CREATE ASSERTION missione_urgente_pilota_esperto
  CHECK (
      NOT EXISTS (
          SELECT 1
          FROM MISSIONE AS M
               JOIN PILOTA AS P ON M.IdPilota = P.IdPilota
          WHERE M.Priorità = 'URGENTE'
            AND (P.LivelloAbilitazione <> 'ESPERTO' OR P.LivelloAbilitazione IS NULL)
      )
  );

  -- 22-06-2026 V3: Sensore richiesto da una missione installato sul drone PRIMA dell'inizio missione
  -- TRAPPOLA MORTALE: NON fare solo JOIN con DOTAZIONE + WHERE DataInstallazione >= DataOraInizio!
  -- Se il sensore NON è proprio installato sul drone, l'INNER JOIN lo scarterebbe facendo passare l'errore!
  -- Serve il DOPPIO NOT EXISTS: non esiste richiesta priva di una valida installazione precedente!
  CREATE ASSERTION sensore_installato_prima_missione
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

  -- 09-07-2024 V5: Esami solo di insegnamenti con AnnoCorso <= anno della corrente iscrizione
  CREATE ASSERTION esame_anno_valido
  CHECK (
      NOT EXISTS (
          SELECT 1
          FROM ESAMI AS E
               JOIN INSEGNAMENTO AS INS ON E.CodIns = INS.CodIns
          WHERE NOT EXISTS (
              SELECT 1
              FROM ISCRIZIONE AS ISCR
              WHERE ISCR.Matr = E.Matr
                AND ISCR.AnnoCorso >= INS.AnnoCorso
          )
      )
  );
  ```

---

### Pattern 9 — Ordinamento e Monotonia Intrarelazionale
- **Tipologia:** **Vincolo INTRARELAZIONALE** *(confronta coppie di righe della stessa tabella!)*.
- **Frasi spia:** *"il prezzo di listino di un articolo cala per quantitativi superiori"*, *"l'ordinamento dei commenti deve rispettare l'ordine di data e ora di pubblicazione"*, *"ogni nodo ha un solo padre"* (Lez. 18 sl. 14).
- **Template pronto (Self-Join della violazione dentro `NOT EXISTS`):**
  ```sql
  CREATE ASSERTION <nome>
  CHECK (
      NOT EXISTS (
          SELECT 1
          FROM <Tab> AS T1 JOIN <Tab> AS T2 ON T1.ChiaveGruppo = T2.ChiaveGruppo
          WHERE T1.AttrOrdinante < T2.AttrOrdinante
            AND <violazione_della_monotonia>
      )
  );
  ```
- **Esempi reali:**
  ```sql
  -- 21-01-2026 V3: Il prezzo di listino di un articolo cala per quantitativi superiori
  -- (Se L1.Quantita < L2.Quantita, deve essere L1.Prezzo > L2.Prezzo → violazione: L1.Prezzo <= L2.Prezzo!)
  CREATE ASSERTION listino_prezzo_decrescente
  CHECK (
      NOT EXISTS (
          SELECT 1
          FROM LISTINO AS L1
               JOIN LISTINO AS L2 ON L1.CodA = L2.CodA
          WHERE L1.Quantita < L2.Quantita
            AND L1.Prezzo <= L2.Prezzo
      )
  );

  -- 13-09-2023 V1: L'ordinamento dei commenti rispetta data e ora di pubblicazione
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

---

### Pattern 10 — Non Sovrapposizione di Intervalli Temporali
- **Tipologia:** **Vincolo INTRARELAZIONALE** *(confronta righe diverse della stessa tabella con stesso `CF`)*.
- **Frasi spia:** *"non si può essere residenti nello stesso tempo in due luoghi diversi"*.
- **Trucco matematico pulito:** poiché `(CF, DataI)` è PK (due residenze della stessa persona non possono iniziare lo stesso giorno), fissando **`R1.DataI < R2.DataI`** (`R1` inizia prima di `R2`), i due intervalli si sovrappongono **se e solo se** `R1` non è ancora chiusa (`R1.DataF IS NULL`) oppure finisce dopo l'inizio di `R2` (`R1.DataF > R2.DataI`, o `>=` se lo stesso giorno non è condivisibile)! Questo gestisce **in una sola riga** sia il caso di due residenze aperte, sia una aperta e una chiusa, sia due chiuse!
- **Esempio reale (`14-06-2023` — Anagrafe, Ex 03 V3):**
  ```sql
  CREATE ASSERTION no_sovrapposizione_residenze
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

---

### Pattern 11 — Limite Aggregato (`COUNT` / `SUM`) Rispetto a un Profilo o Soglia
- **Tipologia:** **Vincolo INTERRELAZIONALE** *(se confronta con un attributo di un'altra tabella, es. `PROFILO.MaxPrestito`)* oppure **INTRARELAZIONALE** *(se il conteggio riguarda una sola tabella, es. `solo_un_presidente` in `Basi di dati.pdf` p. 88)*.
- **Frasi spia:** *"un utente non può avere più prestiti in corso di quanto previsto dal suo profilo"*, *"al massimo un presidente"*.
- **Esempio reale (`19-01-2023` — Biblioteca, Ex 03 V1):**
  ```sql
  CREATE ASSERTION limite_prestiti_profilo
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

---

### Pattern 12 — Vincoli Testuali Cross-Tabella con `LIKE`
- **Tipologia:** **Vincolo INTERRELAZIONALE**
- **Frasi spia:** *"se viene indicata la presenza di un tema in un post ci deve essere l'occorrenza nel testo del post di una parola associata al tema"*.
- **Esempio reale (`13-09-2023` — Social Network, Ex 03 V3):**
  ```sql
  CREATE ASSERTION tema_occorre_nel_testo
  CHECK (
      NOT EXISTS (
          SELECT 1
          FROM Presenza AS PR
               JOIN Post AS P ON PR.IdPost = P.IdPost
          WHERE NOT EXISTS (
              SELECT 1
              FROM Key AS K
              WHERE K.Tema = PR.Tema
                AND UPPER(P.Testo) LIKE '%' || UPPER(K.parola) || '%'
          )
      )
  );
  ```
  *(Nota: `UPPER(...)`, `LIKE` con `%` e concatenazione `||` sono tutti esplicitamente nella Whitelist del corso!)*

---

### Pattern 13 — Azione Automatica Reattiva → `CREATE TRIGGER`
- **Tipologia:** **Regola attiva / Vincolo INTERRELAZIONALE dinamico con azione automatica** *(non codificabile con `CHECK` né con `ASSERTION`, perché una `ASSERTION` può solo bloccare/rifiutare una violazione, NON può eseguire un `UPDATE` automatico su un'altra tabella!)*.
- **Frase spia:** *"quando viene fissata la data di morte viene anche chiusa in quella data la residenza"* (`14-06-2023`, la traccia stessa recita: *"implementino i seguenti vincoli (o trigger)"*!).
- **Esempio reale (`14-06-2023` — Anagrafe, Ex 03 V4):**
  ```sql
  -- Motivazione: serve un TRIGGER (modello ECA) perché bisogna aggiornare automaticamente
  -- la tabella RESIDENZA all'evento di aggiornamento di PERSONA.DataM.
  CREATE OR REPLACE TRIGGER chiudi_residenza_morte
  AFTER UPDATE OF DataM ON PERSONA
  FOR EACH ROW
  WHEN (NEW.DataM IS NOT NULL)
  BEGIN
      UPDATE RESIDENZA
      SET DataF = :NEW.DataM
      WHERE CF = :NEW.CF
        AND DataF IS NULL;
  END;
  ```
  *(Per sintassi completa, varianti e trappole dei trigger, consulta [`06_PLAYBOOK_ESERCIZIO_5_TRIGGER.md`](./06_PLAYBOOK_ESERCIZIO_5_TRIGGER.md).)*

---

## 4. Tabella Riepilogativa di TUTTI i Vincoli Usciti negli Esami (2022–2026)

Tutte le 11 prove distinte con Esercizio 03 *(45 vincoli totali — `10-11-2023 C` ripete i 4 di `10-11-2023 A` e `15-01-2025` ripete i 5 di `14-06-2024`)*:

| Appello | # | Richiesta sintetica della traccia | Tipologia Esatta | Strumento SQL Ottimale |
| :--- | :---: | :--- | :--- | :--- |
| **`19-01-2023`** | 1 | Prestiti in corso (`DataR IS NULL`) `≤ MaxPrestito` del profilo | **Interrelazionale** | `CREATE ASSERTION` (`GROUP BY` + `HAVING COUNT(*) > MaxPrestito`) |
| *(Biblioteca)* | 2 | Se presente sollecito → restituzione dopo data scadenza | **Ennupla** | `CHECK (DataSol IS NULL OR (DataR IS NOT NULL AND DataR > DataS))` |
| | 3 | Un utente non può avere più di un profilo associato | **Intrarelazionale** | `PRIMARY KEY (CF)` su `UTENTE` |
| **`27-04-2023`** | 1 | Due autori dello stesso articolo hanno `Ordine` diverso | **Intrarelazionale** | `UNIQUE (DOI, Ordine)` su `SCRIVE` |
| *(Articoli)* | 2 | `Anno(DOI) >= Anno(DOICitato)` in `BIBLIOGRAFIA` | **Interrelazionale** | `CREATE ASSERTION` (`NOT EXISTS` con `A1.Anno < A2.Anno`) |
| | 3 | Un articolo non cita più di una volta un altro articolo | **Intrarelazionale** | `PRIMARY KEY (DOI, DOICitato)` su `BIBLIOGRAFIA` |
| **`14-06-2023`** | 1 | Cancellando persona si cancella ogni associazione di parentela | **Interrelazionale** | 3 `FOREIGN KEY` su `GENITORI` → `PERSONA(CF) ON DELETE CASCADE` |
| *(Anagrafe)* | 2 | Ogni persona ha al più un padre ed una madre | **Intrarelazionale** | `PRIMARY KEY (CF)` su `GENITORI` |
| | 3 | Non si può essere residenti nello stesso tempo in due luoghi | **Intrarelazionale** | `CREATE ASSERTION` (Self-Join `R1.DataI < R2.DataI` + sovrapposizione) |
| | 4 | Fissata data di morte → chiusa in quella data la residenza | **Interrelazionale (Azione attiva)** | **`CREATE TRIGGER`** (`AFTER UPDATE OF DataM ON PERSONA`) |
| **`13-09-2023`** | 1 | Ordine commenti coerente con data e ora di pubblicazione | **Intrarelazionale** | `CREATE ASSERTION` (Self-Join su `Commento`) |
| *(Social)* | 2 | Commenti riferiti a post presenti e non cancellati | **Interrelazionale** | `FOREIGN KEY (IdPost) REFERENCES Post(IdPost) ON DELETE CASCADE` |
| | 3 | Presenza di un tema in un post → parola del tema nel testo | **Interrelazionale** | `CREATE ASSERTION` (doppio `NOT EXISTS` + `LIKE`) |
| | 4 | Un utente sottoscrive solo una volta un tema | **Intrarelazionale** | `PRIMARY KEY (IdUtente, Tema)` su `Sottoscrizione` |
| **`10-11-2023`** | 1 | Trasferimento non può riferirsi a proprietario inesistente | **Interrelazionale** | `FOREIGN KEY (IdPropr) REFERENCES UTENTE(IdUtente)` |
| *(P2P — A & C)* | 2 | In un trasferimento completo `DataC` e `Completo` non nulli | **Ennupla** | `CHECK` su `TRASFERIMENTO` (implicazione / bi-implicazione) |
| | 3 | Non possono esistere due file con lo stesso ID | **Intrarelazionale** | `PRIMARY KEY (IdFile)` su `FILE` |
| | 4 | Un utente non può possedere più volte lo stesso file | **Intrarelazionale** | `PRIMARY KEY (IdUtente, IdFile)` su `POSSIEDE` |
| **`09-01-2024`** | 1 | Accertamento effettuato riferito a ricovero esistente | **Interrelazionale** | `FOREIGN KEY (CodiceR) REFERENCES RICOVERO(CodiceR)` |
| *(Ospedale)* | 2 | Data fine ricovero non precedente a data inizio | **Ennupla** | `CHECK (DataF IS NULL OR DataF >= DataI)` su `RICOVERO` |
| | 3 | Non esiste un ricovero effettuato in due strutture diverse | **Intrarelazionale** | `PRIMARY KEY (CodiceR)` su `RICOVERO` |
| | 4 | Accertamento non in data precedente all'inizio ricovero | **Interrelazionale** | `CREATE ASSERTION` (`NOT EXISTS` con `AE.Data < R.DataI`) |
| **`23-04-2024`** | 1 | Una keyword presente solo una volta per articolo | **Intrarelazionale** | `PRIMARY KEY (DOI, Parola)` su `KEYWORDS` |
| *(Articoli)* | 2 | Pagina finale non inferiore a pagina iniziale | **Ennupla** | `CHECK (pagF >= pagI)` su `ARTICOLO` |
| | 3 | Un `DOICitato` non può essere inesistente | **Interrelazionale** | `FOREIGN KEY (DOICitato) REFERENCES ARTICOLO(DOI)` |
| | 4 | `Anno(DOI) >= Anno(DOICitato)` | **Interrelazionale** | `CREATE ASSERTION` (`NOT EXISTS` con `A1.Anno < A2.Anno`) |
| **`14-06-2024`** | 1 | Un menu contiene solo piatti esistenti | **Interrelazionale** | `FOREIGN KEY (idPiatto) REFERENCES PIATTO(idPiatto)` |
| **& `15-01-2025`** | 2 | Se `isAllergene = TRUE` → `tipoAllergene` valorizzato | **Ennupla** | `CHECK (isAllergene = FALSE OR isAllergene IS NULL OR tipoAllergene IS NOT NULL)` |
| *(Ristoranti)* | 3 | In una preparazione lo stesso ingrediente al più una volta | **Intrarelazionale** | `PRIMARY KEY (idPiatto, idIngr)` su `PREPARAZIONE` |
| | 4 | Peso di un ingrediente in preparazione non nullo | **Dominio** | `NOT NULL` / `CHECK (peso IS NOT NULL)` su `PREPARAZIONE` |
| | 5 | Un piatto preparato con almeno un ingrediente (`1..*`) | **Interrelazionale** | `CREATE ASSERTION` (doppio `NOT EXISTS` su `PIATTO`–`PREPARAZIONE`) |
| **`09-07-2024`** | 1 | Laurea con lode solo se voto = 110 | **Ennupla** | `CHECK (Lode = FALSE OR Lode IS NULL OR Voto = 110)` su `LAUREA` |
| *(UNINA)* | 2 | Non esistono insegnamenti senza CFU associati | **Dominio** | `NOT NULL` / `CHECK (CFU IS NOT NULL AND CFU > 0)` su `INSEGNAMENTO` |
| | 3 | Esame riferito a insegnamento esistente | **Interrelazionale** | `FOREIGN KEY (CodIns) REFERENCES INSEGNAMENTO(CodIns)` |
| | 4 | Studente iscritto nello stesso AA ad al più un CDL | **Intrarelazionale** | `PRIMARY KEY (Matr, AA)` su `ISCRIZIONE` |
| | 5 | Esami solo di insegnamenti con `AnnoCorso <=` iscrizione | **Interrelazionale** | `CREATE ASSERTION` (doppio `NOT EXISTS` con `ISCR.AnnoCorso >= INS.AnnoCorso`) |
| **`21-01-2026`** | 1 | Un articolo compare al più una volta nello stesso ordinativo | **Intrarelazionale** | `PRIMARY KEY (CodO, CodA)` su `COMPORD` |
| *(Deposito)* | 2 | Un ordinativo inviato deve essere completo | **Ennupla** | `CHECK (DataInvio IS NULL OR Completo = 'S')` su `ORDINATIVO` |
| | 3 | Prezzo di listino cala per quantitativi superiori | **Intrarelazionale** | `CREATE ASSERTION` (`L1.Quantita < L2.Quantita AND L1.Prezzo <= L2.Prezzo`) |
| | 4 | Ordinativo riferito solo ad articoli esistenti | **Interrelazionale** | `FOREIGN KEY (CodA) REFERENCES ARTICOLO(CodA)` su `COMPORD` |
| **`22-06-2026`** | 1 | Due droni non possono avere lo stesso codice seriale | **Intrarelazionale** | `UNIQUE (CodiceSeriale)` su `DRONE` |
| *(Droni)* | 2 | Piloti di una missione precedentemente registrati | **Interrelazionale** | `FOREIGN KEY (IdPilota) REFERENCES PILOTA(IdPilota)` su `MISSIONE` |
| | 3 | Sensore richiesto installato sul drone prima della missione | **Interrelazionale** | `CREATE ASSERTION` (doppio `NOT EXISTS` su `RICHIESTA_SENSORE`/`MISSIONE`/`DOTAZIONE`) |
| | 4 | Missione `URGENTE` solo con pilota `ESPERTO` | **Interrelazionale** | `CREATE ASSERTION` (`NOT EXISTS` con `Priorità = 'URGENTE'` e `<> 'ESPERTO' OR IS NULL`) |
| | 5 | Estensione di un parco sempre positiva | **Dominio** | `CHECK (EstensioneEttari > 0)` su `PARCO` |

---

## 5. Checklist Anti-Errore Pre-Consegna (Ex 03)

Prima di passare all'Esercizio 04, verifica questi **8 controlli salvavita**:

- [ ] **Tipologia dichiarata per OGNI vincolo:** ho scritto esplicitamente una delle 4 denominazioni ufficiali (**Dominio**, **Ennupla**, **Intrarelazionale**, **Interrelazionale**) + una riga di motivazione sulla scelta dello strumento?
- [ ] **Mai `= NULL` né `<> NULL`:** ho usato **sempre** `IS NULL` e `IS NOT NULL`?
- [ ] **Mai `CHECK (P AND Q)` per un'implicazione:** ogni frase *"Se P allora Q"* / *"solo se"* è tradotta come **`(NOT P) OR Q`**, gestendo il possibile `NULL` su `P`?
- [ ] **Lato esatto della `FOREIGN KEY`:** la `FOREIGN KEY` (e l'eventuale `ON DELETE` / `ON UPDATE`) è definita sulla tabella che **contiene** la FK (tabella figlia), e punta alla **PK** della tabella referenziata?
- [ ] **Mai dimenticare `SELECT 1` dentro `NOT EXISTS`:** ogni `NOT EXISTS (...)` ha una `SELECT 1` (o `SELECT *`) sintatticamente valida (non `SELECT FROM ...` come nella svista di Lez. 18 sl. 14!)?
- [ ] **Logica negata verificata sul verso giusto:** dentro `NOT EXISTS (...)` ho descritto la **violazione** (cioè il caso proibito che voglio che **non esista mai**), NON la condizione desiderata?
- [ ] **Controllo "mancanza totale" nel cross-tabella:** se un vincolo dice *"deve esistere un record collegato con proprietà P"* (es. sensore installato prima della missione, piatto con almeno un ingrediente, tema con parola nel testo), ho usato il **doppio `NOT EXISTS`** (in modo da catturare anche il caso in cui il record collegato non esiste affatto)?
- [ ] **Strumento proporzionato al vincolo:** non ho usato una `CREATE ASSERTION` per un vincolo risolvibile con `CHECK`, `PRIMARY KEY`, `UNIQUE` o `FOREIGN KEY` — e ho usato `CREATE TRIGGER` solo quando la traccia richiede un'azione automatica di modifica/aggiornamento dati?
