# Playbook Operativo — Esercizio 01: Algebra Relazionale

> **Riferimento corso:** Basi di Dati I — Prof. Mara Sangiovanni (UNINA, DIETI)  
> **Fonti esclusive:** Lezioni 12–15 (A.A. 2024/25), Appunti ufficiali UNINA (`2023_DBS1_NOTE_Sangiovanni`, `Basi di dati.pdf`), Elmasri–Navathe 7ª ed. (Cap. 6 §§6.1–6.3.3, 6.4.2, 6.4.4, 6.5 — **escluso §6.3.4!**), e tutte le 13 prove con Prima Parte (2023–2026).  
> **Peso allo scritto:** **5–8 punti** (Esercizio 01 in tutti gli appelli completi e nelle prove di Prima Parte).

---

## 1. Principi Fondamentali e Regole di Scrittura della Docente

Prima di scrivere qualsiasi simbolo sul foglio d'esame, fissa questi quattro pilastri del modello teorico insegnati nelle Lezioni 12–15:

1. **Relazione = insieme matematico:** in Algebra Relazionale (AR) **non esistono duplicati** e **non esiste ordinamento** delle tuple (a differenza di SQL, dove le tabelle sono multinsiemi e esiste `ORDER BY`). La proiezione `π` elimina automaticamente i duplicati: questa proprietà è un'arma potentissima (vedi Pattern 9 su *"piatti diversi"*).
2. **Chiusura:** ogni operatore produce una nuova relazione (inizialmente anonima, indicata dalla professoressa con `?` nell'intestazione).
3. **Ordine degli operatori (scelto dallo studente):** a differenza di SQL, in AR l'ordine in cui applichi gli operatori è decisivo. Se proietti **prima** di selezionare, perdi gli attributi usati nella condizione:
   - **ERRATO:** `σ_{LODE = TRUE}(π_{MATRICOLA, CORSO}(Esame))` *(l'attributo `LODE` non esiste più dopo `π`!)*
   - **CORRETTO:** `π_{MATRICOLA, CORSO}(σ_{LODE = TRUE}(Esame))`
   - **Principio guida del corso:** *"Prima penso a cosa selezionare e da dove (join e selezioni). Infine proietto."*
4. **Stile atteso sul foglio d'esame (relazioni intermedie + commenti):**
   - Spezza **sempre** le espressioni complesse in passi numerati usando relazioni temporanee assegnate con la **freccia sinistra `←`** (MAI `:=`!).
   - Dai nomi parlanti alle relazioni temporanee (`Ritardatari`, `InCollab`, `Conteggi`, `MaxAnno`, `Ris`).
   - Aggiungi una breve riga di commento accanto a ogni passaggio spiegando **cosa contiene** la relazione intermedia (alcune tracce, come `21-01-2026`, lo chiedono esplicitamente: *"commentare i passaggi effettuati"*).

---

## 2. Tabella Completa degli Operatori Ammessi (Simboli Esatti della Prof.)

Usa **esclusivamente** questi simboli. I simboli alternativi di altri atenei o libri (`-`, `:=`, `÷`, `γ`) sono da evitare allo scritto.

### 2.1 Operatori Monadici (Unari)

| Operatore | Simbolo Esatto | Semantica, Schema e Cardinalità | Note e Particolarità del Corso |
| :--- | :--- | :--- | :--- |
| **Selezione** | `σ_{<condizione>}(r)` | Estrae le sole righe per cui `<condizione>` vale **`TRUE`** (scarta `FALSE` e `UNKNOWN`). **Schema invariato**; `\|r'\| ≤ \|r\|`. | Confronti: `=`, **`<>`** *(preferito a `≠`)*, `<`, `>`, `<=`, `>=`, `IS NULL`, `IS NOT NULL`. Connettori: `AND`, `OR`, `NOT`. Valutazione in **logica a tre valori** (`T`, `F`, `U`). |
| **Proiezione** | `π_{B1, ..., Bk}(r)` | Conserva solo gli attributi `B1, ..., Bk` dello schema di `r`. **Modifica lo schema** (l'ordine conta: `π_{A,B}(r) ≠ π_{B,A}(r)`). **Elimina automaticamente i duplicati.** | Produce una relazione anonima `?(B1, ..., Bk)`. |
| **Ridenominazione (Rename)** | `ρ_{Nuovo1, ..., Nuovok ← Vecchio1, ..., Vecchiok}(r)` | Rinomina attributi di `r` oppure assegna nome alla relazione e ai suoi attributi (es. dopo `ℱ`). | **Direzione della freccia:** sempre **`Nuovo ← Vecchio`** (es. `ρ_{MATR2, NOME2 ← MATRICOLA, NOME}(S)`). Dopo `ℱ`: `CARRIERA ← ρ_{CARRIERA(MATR, MEDIA, NUM)}(...)`. *(Attenzione: nelle slide stampate di Lez. 16 sl. 9–10 e 18–19 compare una svista con la freccia invertita; la convenzione ufficiale di Lez. 12–15 è `Nuovo ← Vecchio`.)* |
| **Assegnamento** | `NomeRel ← <espressione>` | Salva il risultato di un'espressione in una relazione intermedia riutilizzabile nei passi successivi. | **Usare SEMPRE `←`, MAI `:=`** (`:=` appartiene all'Eserciziario di Milano, non alla Prof. Sangiovanni!). |

> **Logica a tre valori nella `σ` (Lez. 12, sl. 26–27):** con attributi `NULL` i confronti restituiscono `UNKNOWN` (`U`). Ricorda: `T AND U = U`, `F AND U = F`, `T OR U = T`, `F OR U = U`, `NOT U = U`. Una tupla supera `σ` **solo** se il risultato finale è **`TRUE`**.

### 2.2 Operatori Binari Insiemistici

> **Prerequisito tassativo — Compatibilità di schema (compatibilità all'unione):** prima di applicare `∪`, `∩` oppure `\`, le due relazioni devono avere **lo stesso numero di attributi** e **lo stesso dominio in posizioni corrispondenti** (e coerenza semantica). Se i nomi differiscono e dovrai proiettare dopo, rinomina prima con `ρ`.

| Operatore | Simbolo Esatto | Semantica e Proprietà | Attenzione allo Scritto |
| :--- | :--- | :--- | :--- |
| **Unione** | `r ∪ s` | Righe presenti in `r`, in `s`, o in entrambe (**senza duplicati**). Commutativa. | Corrisponde a `UNION` in SQL. |
| **Intersezione** | `r ∩ s` | Solo le righe comuni a `r` e `s`. Commutativa. | Corrisponde a `INTERSECT` in SQL. |
| **Differenza** | **`r \ s`** | Righe di `r` che **non** appartengono a `s`. **NON commutativa** (`r \ s ≠ s \ r`!). | **Usa SEMPRE il backslash `\`, MAI il meno `-`!** Corrisponde a `EXCEPT` in SQL. |

### 2.3 Prodotto Cartesiano e Operatori di Join

| Operatore | Simbolo Esatto | Schema Risultante e Semantica | Note e Trappole del Corso |
| :--- | :--- | :--- | :--- |
| **Prodotto Cartesiano** | `r × s` | Tutte le combinazioni di righe di `r` e `s`. Cardinalità `\|r\| × \|s\|`; schema con tutti gli attributi di `r` seguiti da quelli di `s`. | Computazionalmente costoso: usarlo solo dove serve davvero (es. insieme ideale del pattern `TUTTI`). |
| **Theta-Join** | `r ⋈_θ s` | Abbreviazione di `σ_θ(r × s)` (non aumenta il potere espressivo). Mantiene **tutte** le colonne di `r` e `s` (anche quelle di join). Scarta righe senza match o con `NULL` sulla condizione. | Se `θ` contiene solo `=`, si chiama **Equi-Join**. Operatore principale per materializzare le associazioni PK/FK (soprattutto quando PK e FK hanno nomi diversi). |
| **Natural Join** | `r ⋈ s` *(senza `θ`)* | Uguaglianza implicita fra **tutti gli attributi con lo stesso nome**. **Elimina le colonne duplicate** (ogni colonna omonima compare una sola volta). | **DUE TRAPPOLE (Lez. 14 sl. 9–10):** 1) se non esistono colonne omonime degenera in **prodotto cartesiano**; 2) se esistono colonne omonime non-PK/FK (es. `PAZIENTE.Nome` e `STRUTTURA.Nome`) crea **join errate**! In caso di dubbio usa `⋈_θ`! |
| **Left Outer Join** | `r ⟕_θ s` *(o `r ⟕ s`)* | Mantiene tutte le righe di `r` (sinistra); inserisce `NULL` sugli attributi di `s` dove non c'è match. | Fondamentale nei riepiloghi *"per ogni..."* (per non perdere chi ha 0 occorrenze) e come alternativa a `\` per *"nessuno"*. |
| **Right Outer Join** | `r ⟖_θ s` | Simmetrico del Left: mantiene tutte le righe di `s` (destra), inserendo `NULL` a sinistra. | — |
| **Full Outer Join** | `r ⟗_θ s` | Mantiene le righe senza match di **entrambi** i lati, riempiendo con `NULL` il lato opposto. | — |

### 2.4 Operatore di Conteggio, Aggregazione e Raggruppamento (Lez. 15)

| Operatore | Simbolo Esatto | Funzioni Ammesse (5 sole) | Note Obbligatorie |
| :--- | :--- | :--- | :--- |
| **Funzionale di aggregazione** | **`(<criterio>) ℱ_{<funz>}(r)`** | `COUNT(attr)` / `COUNT(*)`, `SUM(attr)` *(solo numerici)*, `AVG(attr)` *(solo numerici)*, `MAX(attr)` *(ordinabili)*, `MIN(attr)` *(ordinabili)* | **Usa SEMPRE `ℱ`, MAI `γ`!** A sinistra di `ℱ` sta il criterio di raggruppamento `(B1, ..., Bk)`; può essere **vuoto `()`** per aggregare l'intera relazione come un unico gruppo. Le colonne aggregate hanno nome `?`: **rinomina sempre con `ρ`** prima di riutilizzarle! |

---

## 3. I 4 Divieti e le 2 Trappole Mortali (Lez. 14–15)

| # | Divieto / Trappola | Perché fa perdere punti / è sbagliato | Cosa fare invece |
| :---: | :--- | :--- | :--- |
| **1** | **VIETATA la Divisione (`÷`)** | L'operatore `÷` **non fa parte del programma**: in Lez. 14 sl. 31 la docente esclude espressamente Elmasri–Navathe §6.3.4 (`DIVISION`) e in Lez. 14 sl. 28–29 risolve *"TUTTI gli esami"* senza `÷`. | Usa il pattern **Insieme Ideale (`×`) + Doppia Differenza (`\`)** (vedi Pattern 6 e 7). |
| **2** | **VIETATI i Conteggi Innestati (`MAX(AVG(...))`)** | In Lez. 15 sl. 20 la docente dichiara esplicitamente: *"Le operazioni di conteggio innestate NON hanno senso!"* (`() ℱ_{MAX(AVG(VOTO))}(E)` è errore grave). | Spezza in **due passi**: 1) calcola e rinomina la tabella intermedia aggregata (`CARRIERA ← ρ_{...}(...)`); 2) applica la seconda `ℱ` su `CARRIERA`. |
| **3** | **VIETATO `γ`, `-`, `:=`** | Notazioni esterne al corso (`γ` di altri manuali, `-` e `:=` dell'Eserciziario di Milano). | Usa sempre `(<criterio>) ℱ_{<funz>}(r)`, `\` per la differenza, `←` per l'assegnamento. |
| **4** | **Trappola: Raggruppare sulla Primary Key (Lez. 15 sl. 12 & 18)** | Se `CARRIERA(MATR, MEDIA)` ha PK `MATR`, scrivere `(MATR) ℱ_{MAX(MEDIA)}(CARRIERA)` forma gruppi da **1 sola riga**: non confronti le medie tra studenti! | Per il massimo globale usa criterio **vuoto `()`**; per il massimo per anno usa **`(Anno)`**, MAI `(CF, Anno)`! |
| **5** | **Trappola: "`NULL` conta 0, `FALSE` conta 1" (Lez. 15 sl. 17)** | In `COUNT(attr)`, i valori `NULL` sono ignorati (contano 0), ma il valore booleano **`FALSE` è un valore non nullo e conta 1**! | Se devi contare solo i `TRUE` su una colonna booleana che contiene `FALSE`, filtra prima con `σ_{attr = TRUE}`! In compenso, dopo un `⟕` (Left Outer Join), `COUNT(col_destra)` restituisce correttamente `0` per le righe senza match (mentre `COUNT(*)` restituirebbe `1`!). |
| **6** | **Trappola: Differenza su attributi non-chiave (omonimie)** | Fare `π_{Nome}(UTENTE) \ π_{Nome}(Ritardatari)` elimina erroneamente anche un altro utente omonimo `'Mario'` che non è mai stato in ritardo! | Fai **sempre** `∪`, `∩`, `\` sulla **chiave primaria** (`CF`, `ORCID`, `IdFile`, `CodO`), poi fai `⋈` con la tabella anagrafica e proietta `Nome`/`Cognome` solo all'**ultimo passaggio**! |

---

## 4. Mappa Trigger Verbali → Pattern Esatto (10 Pattern d'Esame + 1 Bonus)

### Tabella di Riconoscimento Rapido

| Frase spia nella traccia | Pattern da applicare | Operatori chiave |
| :--- | :--- | :--- |
| *"almeno uno"*, *"che hanno effettuato..."* | **Pattern 1 — Esistenziale base** | `σ` + `⋈_θ` + `π` |
| *"sia A sia B"* (su righe diverse!) | **Pattern 2 — Congiunzione tra righe** | `∩` (o Self-Join `⋈_θ`), MAI `AND` nella stessa `σ` |
| *"mai"*, *"non ha mai"*, *"nessuno"*, *"senza"* | **Pattern 3 — Logica negata** | `Tutti \ AlmenoUno` (o `⟕` + `σ_{FK IS NULL}`) |
| *"solo"*, *"esclusivamente"*, *"un solo utente (senza conteggio)"*, *"sempre autore unico"* | **Pattern 4 — Esclusività / Unico senza `ℱ`** | Self-Join (`PK1 = PK2 AND D1 <> D2`) + `\` |
| *"almeno due volte"*, *"almeno k"* | **Pattern 5 — Molteplicità `≥ 2` / `≥ k`** | Self-Join (`D1 <> D2`) **oppure** `ℱ_{COUNT}` + `σ_{Num >= k}` |
| *"TUTTI gli X del catalogo"* / *"TUTTI i propri X soddisfano P"* | **Pattern 6 — Quantificazione universale (NO `÷`!)** | `×` + doppia `\` (catalogo) / `Tutti \ ViolaP` (proprietà locale) |
| *"TUTTI quelli di un altro elemento (`B ⊆ A`)"* | **Pattern 7 — Inclusione tra insiemi** | `(A1 × K2) \ π(K1 × A2)` + `\` |
| *"il maggiore / il minore / più alto"* (globale) | **Pattern 8 — Massimo / Minimo globale** | `() ℱ_{MAX}` + `ρ` + `⋈` (o Auto-Join `<` + `\`) |
| *"in ogni anno ... il maggior numero"* / *"massimo per gruppo"* | **Pattern 9 — Massimo per gruppo** *(3 volte agli esami!)* | `(K, G) ℱ_{COUNT}` → `(G) ℱ_{MAX}` → `⋈` |
| *"in ordine corretto"*, *"dopo tutti gli anni precedenti"* | **Pattern 10 — Ordine cronologico** | Self-Join violazione (`Anno1 > Anno2 AND Data1 <= Data2`) + `\` |
| *"per ogni utente: metrica A, metrica B, conteggio C"* | **Pattern 11 — Riepilogo multi-metrica** | Più `ℱ` separate + `ρ` + `⟕` |

---

### Pattern 1 — "Almeno uno" (Esistenziale Base)
- **Frasi spia:** *"almeno una missione urgente"*, *"studenti che hanno sostenuto almeno un esame"*, *"riviste con almeno un articolo di..."*.
- **Scheletro pronto:**
  ```text
  1) Filtrati ← σ_{<condizione>}(TabellaFiglia)
  2) Match    ← TabellaPadre ⋈_{PK = FK} Filtrati   -- l'inner join scarta automaticamente chi ha 0 match
  3) Ris      ← π_{<attributi_richiesti>}(Match)
  ```
- **Esempio reale (parte 1 di `22-06-2026` — Droni e Parchi Archeologici):**
  *Estrarre i sensori richiesti da almeno una missione urgente.*
  ```text
  -- 1) Seleziono le sole missioni con priorità URGENTE
  MissUrg ← π_{IdMissione}(σ_{Priorità = 'URGENTE'}(MISSIONE))
  -- 2) Join con RICHIESTA_SENSORE: conserva i sensori con almeno un match
  SensUrg ← π_{IdSensore}(MissUrg ⋈ RICHIESTA_SENSORE)
  ```
- **Errori che fanno perdere punti:** applicare `π` prima di `σ` (perdendo l'attributo `Priorità`); usare `⋈` (Natural Join) quando le due tabelle hanno colonne omonime non-chiave (es. `Nome`).

---

### Pattern 2 — "Sia A sia B" (su Righe Diverse!)
- **Frasi spia:** *"sia di motociclismo sia di auto"*, *"sia un deposito sia un prestito a Roma"*, *"sia X sia Y"*.
- **Scheletro pronto:**
  ```text
  1) SoloA ← π_{PK}(σ_{Attr = 'A'}(R))
  2) SoloB ← π_{PK}(σ_{Attr = 'B'}(R))
  3) Entrambi ← SoloA ∩ SoloB
  4) Ris ← π_{<attributi>}(TabellaAnagrafica ⋈ Entrambi)
  ```
- **Esempio dal corso (Lez. 13, sl. 20–21 — Banca):**
  *Clienti che hanno sia un deposito sia un prestito nella filiale di Roma.*
  ```text
  1) DepRoma  ← π_{NomeCliente}(σ_{Filiale = 'Roma'}(DEPOSITO))
  2) PrestRoma ← π_{NomeCliente}(σ_{Filiale = 'Roma'}(PRESTITO))
  3) Ris      ← DepRoma ∩ PrestRoma
  ```
- **Errori che fanno perdere punti:** scrivere `σ_{Argomento = 'Auto' AND Argomento = 'Moto'}(Articolo)`! Una singola riga ha un solo valore per `Argomento`, quindi quella selezione restituisce **sempre l'insieme vuoto**!

---

### Pattern 3 — "MAI / Non ha mai / Nessuno" (Logica Negata)
- **Frasi spia:** *"non hanno mai restituito i prestiti in ritardo"*, *"non risultano installati su nessun drone attualmente DISPONIBILE"*, *"non hanno mai vinto al Maradona"*.
- **Principio della Prof. Sangiovanni (Lez. 15, sl. 8):** *"MAI / SEMPRE: per gli assoluti lavorare sempre in logica negata!"* Prima trovi chi **ha violato almeno una volta**, poi lo **sottrai (`\`)** dall'insieme totale.
- **Scheletro pronto:**
  ```text
  1) Tutti      ← π_{PK}(TabellaEntità)
  2) AlmenoUna  ← ρ_{PK ← FK}(π_{FK}(σ_{<condizione_da_negare>}(TabellaEventi)))
  3) ChiMai     ← Tutti \ AlmenoUna
  4) Ris        ← π_{<attributi>}(TabellaEntità ⋈ ChiMai)
  ```
  *(Alternativa quando si cerca semplicemente chi non compare affatto nella seconda tabella: `TabellaEntità ⟕_{PK=FK} TabellaEventi` seguito da `σ_{FK IS NULL}` — Lez. 14 sl. 19.)*
- **Esempio reale (`19-01-2023` — Biblioteca, Ex 01, 8 pt):**
  *Schema:* `UTENTE(CF, CodProfilo, Nome, Cognome, DataN)`, `PRESTITO(CodPrestito, CodiceBarre, Utente, DataE, DataS, DataR, DataSol)`.  
  *Richiesta:* *"Restituisca il nome degli utenti che non hanno mai restituito i prestiti in ritardo."*
  ```text
  -- 1) Utenti (identificati da CF) che hanno restituito almeno un prestito in ritardo
  --    (se DataR IS NULL, il confronto DataR > DataS vale UNKNOWN e viene scartato)
  Ritardatari ← ρ_{CF ← Utente}(π_{Utente}(σ_{DataR > DataS}(PRESTITO)))

  -- 2) Sottraggo i ritardatari dall'insieme di tutti gli utenti (lavorando sulla PK CF!)
  --    Nota: così includo anche utenti con 0 prestiti; se si volessero solo utenti con
  --    almeno un prestito, sostituire π_{CF}(UTENTE) con ρ_{CF ← Utente}(π_{Utente}(PRESTITO)).
  MaiInRitardo ← π_{CF}(UTENTE) \ Ritardatari

  -- 3) Recupero il Nome tramite join con UTENTE
  Ris ← π_{Nome}(UTENTE ⋈ MaiInRitardo)
  ```
- **Errori che fanno perdere punti:**
  1. Scrivere `σ_{DataR <= DataS}(PRESTITO)`: così selezioni anche un utente che ha restituito 1 libro in tempo e 5 in ritardo!
  2. Fare la differenza su `Nome` invece che su `CF` (elimina eventuali omonimi innocenti!).
  3. Dimenticare di rinominare `Utente` in `CF` prima del join finale con `UTENTE` (o usare `⋈` senza rename generando un prodotto cartesiano!).

---

### Pattern 4 — "Solo / Esclusivamente / Un solo utente (senza conteggio)"
- **Frasi spia:** *"posseduti da un solo utente e da nessun altro (Non si usino operazioni di conteggio)"*, *"non hanno MAI scritto articoli in collaborazione (sempre autori unici dei loro articoli)"*.
- **Scheletro pronto (2 varianti):**
  - **Variante A — Esattamente 1 occorrenza (senza `ℱ`):** `(Almeno 1) \ (Almeno 2 tramite Self-Join)`.
    ```text
    1) AlmenoUno ← π_{K}(Rel)
    2) Rel2      ← ρ_{K2, D2 ← K, D}(Rel)
    3) AlmenoDue ← π_{K}(Rel ⋈_{K = K2 AND D <> D2} Rel2)
    4) SoloUno   ← AlmenoUno \ AlmenoDue
    5) Ris       ← π_{<attributi>}(TabellaAnagrafica ⋈ SoloUno)
    ```
  - **Variante B — Sempre unico in ogni proprio evento:** `(Tutti) \ (Chi ha condiviso almeno un evento con un altro tramite Self-Join)`.
- **Esempio reale 1 (`10-11-2023 Compito A` — Peer-to-Peer, Ex 01, 8 pt):**
  *Schema:* `FILE(IdFile, NomeFile, Tipo, Dimensioni)`, `POSSIEDE(IdUtente, IdFile)`.  
  *Richiesta:* *"Fornisce il nome, il tipo e le dimensioni di tutti i file posseduti da un solo utente e da nessun altro. (Non si usino operazioni di conteggio)."*
  ```text
  -- 1) File posseduti da almeno un utente (esclude i file posseduti da 0 utenti!)
  AlmenoUno ← π_{IdFile}(POSSIEDE)

  -- 2) Rinomino una copia di POSSIEDE per eseguire il Self-Join
  P2 ← ρ_{IdUtente2, IdFile2 ← IdUtente, IdFile}(POSSIEDE)

  -- 3) File posseduti da almeno due utenti distinti
  AlmenoDue ← π_{IdFile}(POSSIEDE ⋈_{IdFile = IdFile2 AND IdUtente <> IdUtente2} P2)

  -- 4) File posseduti da esattamente un solo utente
  SoloUno ← AlmenoUno \ AlmenoDue

  -- 5) Recupero nome, tipo e dimensioni dalla tabella FILE
  Ris ← π_{NomeFile, Tipo, Dimensioni}(FILE ⋈ SoloUno)
  ```
- **Esempio reale 2 (`27-04-2023` — Articoli Scientifici, Ex 01, 6 pt):**
  *Schema:* `AUTORE(ORCID, Nome, Cognome, Affliazione)`, `SCRIVE(DOI, ORCID, Ordine)`.  
  *Richiesta:* *"ORCID, nome e cognome degli autori che non hanno MAI scritto articoli in collaborazione (sempre autori unici dei loro articoli)."*
  ```text
  -- 1) Copia rinominata di SCRIVE per individuare co-autori sullo stesso DOI
  S2 ← ρ_{DOI2, ORCID2, Ordine2 ← DOI, ORCID, Ordine}(SCRIVE)

  -- 2) Autori che hanno scritto almeno un articolo con almeno un altro autore
  InCollab ← π_{ORCID}(SCRIVE ⋈_{DOI = DOI2 AND ORCID <> ORCID2} S2)

  -- 3) Autori che non hanno mai collaborato
  --    (Nota: usando π_{ORCID}(SCRIVE) al posto di π_{ORCID}(AUTORE) si richiederebbe almeno 1 articolo)
  SoloUnici ← π_{ORCID}(AUTORE) \ InCollab

  -- 4) Join con AUTORE e proiezione finale
  Ris ← π_{ORCID, Nome, Cognome}(AUTORE ⋈ SoloUnici)
  ```
- **Errori che fanno perdere punti:**
  1. In `10-11-2023 A`: partire da `π_{IdFile}(FILE)` invece di `π_{IdFile}(POSSIEDE)` — così includeresti anche i file posseduti da **0 utenti**!
  2. In `27-04-2023`: selezionare `σ_{Ordine > 1}(SCRIVE)` per trovare chi collabora — **ERRORE GRAVE!** Così trovi solo il 2°, 3° autore e lasci fuori il **primo autore** (`Ordine = 1`) di un articolo a più mani!
  3. Dimenticare `IdUtente <> IdUtente2` nel Self-Join (ogni riga farebbe join con sé stessa!).

---

### Pattern 5 — "Almeno 2 / Almeno k"
- **Frasi spia:** *"sostenuti almeno due volte nell'ambito di uno stesso ricovero"*, *"almeno due prenotazioni"*.
- **Scheletro pronto (2 strade ammesse):**
  - **Strada A — Self-Join (senza `ℱ`, veloce per `k = 2`):**
    ```text
    1) R2  ← ρ_{K2, D2 ← K, D}(R)
    2) Ge2 ← π_{K}(R ⋈_{K = K2 AND D <> D2} R2)
    ```
  - **Strada B — Conteggio con `ℱ` (obbligatoria o molto più pulita se `k > 2`):**
    ```text
    1) Cont ← ρ_{Cont(K, Num)}((K) ℱ_{COUNT(*)}(R))
    2) GeK  ← π_{K}(σ_{Num >= k}(Cont))
    ```
- **Esempio reale (`09-01-2024` — Ospedale e Ricoveri, Ex 01, 8 pt):**
  *Schema:* `PAZIENTE(CF, Nome, Cognome, Indirizzo, Telefono)`, `RICOVERO(CodiceR, CodStruttura, DataI, DataF, CF)`, `ACCERTAMENTO(CodiceA, Nome, Descrizione, Costo)`, `ACCERTAMENTO_EFFETTUATO(CodiceA, CodiceR, Data, Esito)`.  
  *Richiesta:* *"Nome e Cognome dei pazienti e la Descrizione degli accertamenti sostenuti almeno due volte nell'ambito di uno stesso ricovero."*
  ```text
  -- Metodo con Self-Join (la PK di ACCERTAMENTO_EFFETTUATO è (CodiceA, CodiceR, Data),
  -- quindi due esecuzioni dello stesso accertamento nello stesso ricovero differiscono per Data)

  -- 1) Copia rinominata di ACCERTAMENTO_EFFETTUATO
  AE2 ← ρ_{CodiceA2, CodiceR2, Data2, Esito2 ← CodiceA, CodiceR, Data, Esito}(ACCERTAMENTO_EFFETTUATO)

  -- 2) Coppie (CodiceR, CodiceA) ripetute almeno 2 volte (stesso ricovero, stesso accertamento, date diverse)
  AlmenoDue ← π_{CodiceR, CodiceA}(
      ACCERTAMENTO_EFFETTUATO ⋈_{CodiceR = CodiceR2 AND CodiceA = CodiceA2 AND Data <> Data2} AE2
  )

  -- 3) Join con RICOVERO, PAZIENTE e ACCERTAMENTO (usando Theta-Join per evitare collisioni su Nome!)
  R_Paz ← AlmenoDue ⋈_{AlmenoDue.CodiceR = RICOVERO.CodiceR} RICOVERO
  ConPaz ← R_Paz ⋈_{R_Paz.CF = PAZIENTE.CF} PAZIENTE
  ConAcc ← ConPaz ⋈_{ConPaz.CodiceA = ACCERTAMENTO.CodiceA} ACCERTAMENTO

  -- 4) Proiezione finale
  Ris ← π_{PAZIENTE.Nome, PAZIENTE.Cognome, ACCERTAMENTO.Descrizione}(ConAcc)
  ```
  *(Alternativa equivalente ai passi 1–2 con `ℱ`: `Cont ← ρ_{Cont(CodiceR, CodiceA, Num)}((CodiceR, CodiceA) ℱ_{COUNT(Data)}(ACCERTAMENTO_EFFETTUATO))` e `AlmenoDue ← π_{CodiceR, CodiceA}(σ_{Num >= 2}(Cont))`.)*
- **Errori che fanno perdere punti:** usare `Natural Join` fra `PAZIENTE` e `ACCERTAMENTO`! Entrambe hanno un attributo **`Nome`** (nome del paziente vs nome dell'accertamento): un `⋈` imporrebbe `PAZIENTE.Nome = ACCERTAMENTO.Nome` svuotando il risultato!

---

### Pattern 6 — "TUTTI / OGNI" (Quantificazione Universale — ZERO Divisione `÷`!)
- **Frasi spia:** *"hanno fatto TUTTI gli esami"*, *"TUTTI gli articoli compresi nell'ordinativo hanno scorta sufficiente"*.
- **Distinzione decisiva (2 varianti):**
  - **Variante 6A — "TUTTI gli elementi di un'altra tabella `B`" (Lez. 14, sl. 28–29):** si usa **Insieme Ideale (`×`) + Doppia Differenza (`\`)**.
    ```text
    -- Esempio ufficiale Lez. 14 sl. 28–29: studenti che hanno sostenuto TUTTI i corsi
    1) MagariTutti ← π_{Matricola}(S) × π_{Corso}(C)          -- tutte le coppie ideali
    2) Realtà      ← ρ_{Matricola ← Matr_Stud}(π_{Matr_Stud, Corso}(ESAMI))
    3) AncoraEsami ← MagariTutti \ Realtà                     -- coppie (studente, corso) mancanti
    4) Ris         ← π_{Matricola}(S) \ π_{Matricola}(AncoraEsami)
    ```
  - **Variante 6B — "TUTTI i propri elementi soddisfano una proprietà `P`":** NON serve il prodotto cartesiano! Basta la logica negata: *"Tutti gli elementi soddisfano `P`"* ⟺ *"Non esiste alcun proprio elemento che viola `P`"*.
    ```text
    1) Candidati  ← π_{K}(σ_{<filtro_gruppo>}(TabellaGruppo))
    2) Violazioni ← π_{K}(σ_{<NOT P>}(TabellaElementi ⟕ ...))
    3) Ris        ← Candidati \ Violazioni
    ```
- **Esempio reale (`21-01-2026` [cartella `06-03-2026`] — Deposito all'ingrosso, Ex 01, 6 pt):**
  *Schema:* `ORDINATIVO(CodO, DataOrdine, CodAcquirente, DataInvio, Completo)`, `COMPORD(CodO, CodA, Quantita, Prezzo)`, `DEPOSITO(CodA, Collocazione, Quantita, DataAgg)`.  
  *Richiesta:* *"Fornisce il codice degli ordinativi non completi in cui TUTTI gli articoli compresi nell'ordinativo hanno scorta sufficiente in deposito per soddisfare la richiesta (commentare i passaggi effettuati)."*
  ```text
  -- 1) Estraggo i codici di tutti gli ordinativi non ancora completi (Completo = 'N')
  OrdNonComp ← π_{CodO}(σ_{Completo = 'N'}(ORDINATIVO))

  -- 2) Rinomino gli attributi di DEPOSITO per evitare ambiguità su CodA e Quantita
  DepR ← ρ_{CodA_D, QDisp ← CodA, Quantita}(π_{CodA, Quantita}(DEPOSITO))

  -- 3) Left Outer Join tra righe d'ordine e DEPOSITO: mantiene anche eventuali articoli
  --    ordinati che non hanno alcuna riga in DEPOSITO (QDisp = NULL)
  CompDep ← COMPORD ⟕_{CodA = CodA_D} DepR

  -- 4) Individuo gli ordinativi che hanno ALMENO UN articolo con scorta insufficiente
  --    (o assente dal deposito)
  OrdInsufficienti ← π_{CodO}(σ_{QDisp IS NULL OR QDisp < Quantita}(CompDep))

  -- 5) Sottraggo gli ordinativi insufficienti da quelli non completi
  --    (Nota: per escludere eventuali ordinativi vuoti senza righe in COMPORD, si può
  --    intersecare OrdNonComp con π_{CodO}(COMPORD) al passo 1.)
  Ris ← OrdNonComp \ OrdInsufficienti
  ```
- **Errori che fanno perdere punti:**
  1. Usare `÷` (fuori programma!).
  2. Selezionare `σ_{QDisp >= Quantita}(CompDep)` e proiettare `CodO`: così trovi gli ordinativi in cui **almeno un** articolo ha scorta sufficiente, NON **tutti**!
  3. Usare `⋈` invece di `⟕` al passo 3: se un articolo ordinato non è nemmeno presente in `DEPOSITO`, l'inner join lo scarta e quell'ordinativo sembrerebbe erroneamente avere scorta sufficiente!

---

### Pattern 7 — "TUTTI quelli di un altro elemento (`B ⊆ A`)"
- **Frasi spia:** *"le parole chiave associate a DOI2 sono TUTTE associate anche a DOI1"*, *"studenti che hanno sostenuto tutti gli esami fatti dallo studente 100"*.
- **Ragionamento (logica negata su 3 colonne, senza `÷`):**
  La coppia `(DOI1, DOI2)` **fallisce** se e solo se esiste almeno una parola `p` tale che `(DOI2, p) ∈ KEYWORDS` **e** `(DOI1, p) ∉ KEYWORDS`.
- **Scheletro pronto + Esempio reale (`23-04-2024` — Articoli Scientifici, Ex 01, 5 pt):**
  *Schema:* `ARTICOLO(DOI, Titolo, Anno, pagI, pagF, NomeRivista, ISSN)`, `KEYWORDS(DOI, Parola)`.  
  *Richiesta:* *"Coppie di identificativi di articoli (DOI1, DOI2) che rispettano il seguente criterio: le parole chiave associate a DOI2 sono TUTTE associate anche a DOI1."*
  ```text
  -- 1) Preparo gli insiemi di identificativi DOI1 e DOI2 (rinominati)
  A1 ← ρ_{DOI1 ← DOI}(π_{DOI}(ARTICOLO))
  A2 ← ρ_{DOI2 ← DOI}(π_{DOI}(ARTICOLO))

  -- 2) Tutte le coppie candidate di articoli distinti (DOI1, DOI2)
  --    (Nota: escludo le coppie banali DOI1 = DOI2; se ammesse, omettere σ_{DOI1 <> DOI2})
  TutteCoppie ← σ_{DOI1 <> DOI2}(A1 × A2)

  -- 3) Insieme IDEALE su 3 colonne (DOI1, DOI2, Parola): per ogni DOI1, tutte le parole
  --    che DOI2 possiede e che DOI1 DOVREBBE possedere
  K2     ← ρ_{DOI2, Parola ← DOI, Parola}(KEYWORDS)
  Ideale ← A1 × K2

  -- 4) Insieme REALE esteso a 3 colonne (DOI1, DOI2, Parola): tutte le parole che DOI1
  --    possiede davvero, accoppiate a ogni DOI2 (riordinate per compatibilità di schema!)
  K1       ← ρ_{DOI1, Parola ← DOI, Parola}(KEYWORDS)
  RealeOrd ← π_{DOI1, DOI2, Parola}(K1 × A2)

  -- 5) Triple mancanti: esiste una Parola di DOI2 che DOI1 NON possiede
  Mancanti ← Ideale \ RealeOrd

  -- 6) Coppie (DOI1, DOI2) che violano la condizione
  Fallite ← π_{DOI1, DOI2}(Mancanti)

  -- 7) Coppie valide: tutte le candidate meno quelle fallite
  --    (Nota: un DOI2 con 0 parole chiave rispetta vacuamente la condizione; per richiedere
  --    almeno una keyword in DOI2, definire A2 ← ρ_{DOI2 ← DOI}(π_{DOI}(KEYWORDS)).)
  Ris ← TutteCoppie \ Fallite
  ```
- **Errori che fanno perdere punti:**
  1. Dimenticare di **riordinare le colonne** di `K1 × A2` prima di `\`: `Ideale` ha schema `(DOI1, DOI2, Parola)`, mentre `K1 × A2` ha schema `(DOI1, Parola, DOI2)` → senza `π_{DOI1, DOI2, Parola}` i domini in posizione 2 e 3 non coincidono!
  2. Tentare `KEYWORDS ⋈_{K1.Parola = K2.Parola} KEYWORDS`: così trovi le coppie con **almeno una** parola in comune, non **tutte**!

---

### Pattern 8 — "Massimo / Minimo Globale"
- **Frasi spia:** *"lo studente con la media più alta"*, *"l'impiegato con lo stipendio minimo"*.
- **Scheletro pronto — Metodo 1 (con `ℱ`, stile Lez. 15 sl. 18–19 — preferito se i conteggi sono ammessi):**
  ```text
  -- Esempio ufficiale Lez. 15 sl. 18–19: studente con la media voti più alta
  -- 1) Calcolo la media per ciascuno studente e rinomino le colonne prodotte da ℱ
  CARRIERA  ← ρ_{CARRIERA(MATRICOLA, MEDIA)}((Matr_Stud) ℱ_{AVG(Voto)}(ESAMI))

  -- 2) Calcolo il massimo globale con CRITERIO VUOTO () e rinomino la colonna
  MEDIA_MAX ← ρ_{MEDIA_MAX(MM)}(() ℱ_{MAX(MEDIA)}(CARRIERA))

  -- 3) Join per recuperare lo studente (o gli studenti a pari merito!) con media massima
  TopStud   ← CARRIERA ⋈_{MEDIA = MM} MEDIA_MAX
  Ris       ← π_{Matricola, Nome, Cognome, MEDIA}(STUDENTE ⋈ TopStud)
  ```
- **Scheletro pronto — Metodo 2 (SENZA conteggi — Auto-Join + Differenza, da `2023_DBS1_NOTE` p. 145):**
  Usalo se la traccia vieta le operazioni di conteggio!
  ```text
  -- Esempio: impiegato con stipendio MASSIMO in R(Impiegato, Stipendio)
  1) R2     ← ρ_{Imp2, Stip2 ← Impiegato, Stipendio}(R)
  2) NonMax ← π_{Impiegato, Stipendio}(R ⋈_{Stipendio < Stip2} R2)   -- per il MINIMO usa '>'!
  3) Ris    ← R \ NonMax
  ```
- **Errori che fanno perdere punti:** scrivere `() ℱ_{MAX(AVG(Voto))}(ESAMI)` (conteggio innestato vietato!), oppure `(MATRICOLA) ℱ_{MAX(MEDIA)}(CARRIERA)` (raggruppamento sulla PK!).

---

### Pattern 9 — "Massimo per Gruppo / Per Ogni Anno" *(IL PIÙ FREQUENTE: 3 Esami!)*
- **Frasi spia:** *"in ogni anno, hanno cambiato residenza il più alto numero di volte"* (`14-06-2023`), *"autore del maggior numero di commenti ogni anno"* (`13-09-2023`), *"in ogni anno, hanno proposto il maggior numero di piatti diversi"* (`14-06-2024` / `15-01-2025`).
- **Nota sull'estrazione dell'anno in AR:** in AR pura non esiste una funzione standard `YEAR()` sulle date. All'esame, se la tabella ha un attributo `Data`, **dichiara esplicitamente a commento** l'assunzione di avere l'attributo derivato `Anno` estratto dalla data (es. `TabAnno` ottenuta estraendo l'anno da `Data`).
- **Scheletro pronto (infallibile in 4 passi):**
  ```text
  -- 0) (Solo se chiede "elementi DIVERSI"!) Proietta su (Entità, Anno, Elemento) per eliminare i duplicati!
  1) Conteggi ← ρ_{Conteggi(Entità, Anno, Num)}((Entità, Anno) ℱ_{COUNT(...)}(TabAnno))
  2) MaxAnno  ← ρ_{MaxAnno(Anno2, MaxNum)}((Anno) ℱ_{MAX(Num)}(Conteggi))   -- raggruppa SOLO per Anno!
  3) TopAnno  ← Conteggi ⋈_{Anno = Anno2 AND Num = MaxNum} MaxAnno
  4) Ris      ← π_{<attributi>}(TabellaAnagrafica ⋈ TopAnno)
  ```
- **Esempio reale (`14-06-2024` / `15-01-2025` — Ristoranti, Ex 01, 7 pt — il più insidioso!):**
  *Schema:* `RISTORANTE(IdRist, nome, indirizzo)`, `MENU(idMenu, idRist, descrizione, data, ora, tipoMenu, prezzo)`, `COMP_MENU(idMenu, idPiatto)`.  
  *Richiesta:* *"L'elenco dei nomi ed indirizzi dei ristoranti che, in ogni anno, hanno proposto il maggior numero di piatti diversi."*
  ```text
  -- Assunzione esplicita: si indica con MenuAnno la relazione MENU arricchita con l'attributo
  -- Anno estratto dal campo data.

  -- 1) Unisco i menu con i piatti che li compongono e PROIETTO su (idRist, Anno, idPiatto):
  --    in Algebra Relazionale la proiezione elimina automaticamente i duplicati,
  --    così uno stesso piatto proposto in più menu dello stesso anno viene contato UNA sola volta!
  PiattiDistinti ← π_{idRist, Anno, idPiatto}(MenuAnno ⋈ COMP_MENU)

  -- 2) Conto il numero di piatti diversi per ogni ristorante e ogni anno
  Conteggi ← ρ_{Conteggi(idRist, Anno, NumPiatti)}(
      (idRist, Anno) ℱ_{COUNT(idPiatto)}(PiattiDistinti)
  )

  -- 3) Calcolo il massimo numero di piatti diversi PER OGNI ANNO (raggruppando SOLO per Anno!)
  MaxAnno ← ρ_{MaxAnno(Anno2, MaxPiatti)}(
      (Anno) ℱ_{MAX(NumPiatti)}(Conteggi)
  )

  -- 4) Individuo per ogni anno i ristoranti che raggiungono il massimo di quell'anno (pari merito inclusi)
  TopRist ← Conteggi ⋈_{Anno = Anno2 AND NumPiatti = MaxPiatti} MaxAnno

  -- 5) Join con RISTORANTE e proiezione finale (attenzione a IdRist vs idRist nello schema!)
  Ris ← π_{Anno, nome, indirizzo}(RISTORANTE ⋈_{RISTORANTE.IdRist = TopRist.idRist} TopRist)
  --    (Se si vogliono strettamente solo nome e indirizzo: π_{nome, indirizzo}(...))
  ```
  *(Lo stesso identico scheletro risolve `14-06-2023` su `RESIDENZA(CF, DataI, ...)` → `(CF, Anno) ℱ_{COUNT(DataI)}` e `13-09-2023` su `Commento(IdPost, Ordine, ..., Autore, Data, ...)` → `(Autore, Anno) ℱ_{COUNT(*)}`!)*
- **Errori che fanno perdere punti:**
  1. Dimenticare il passo `π_{idRist, Anno, idPiatto}` prima di `ℱ`: conta più volte lo stesso piatto presente in menu diversi dello stesso anno!
  2. Raggruppare al passo 3 con criterio vuoto `()` (trova il massimo di tutti gli anni, non *per ogni anno*!) oppure con `(idRist, Anno)` (che è la PK di `Conteggi`!).
  3. Fare il join al passo 4 solo su `NumPiatti = MaxPiatti` dimenticando **`Anno = Anno2`** (un ristorante del 2022 potrebbe eguagliare il massimo del 2023!).

---

### Pattern 10 — "Ordine Cronologico / Tutti Precedenti"
- **Frasi spia:** *"hanno sostenuto gli esami in ordine corretto, vale a dire che un esame relativo ad un certo AnnoCorso è stato registrato dopo che sono stati registrati tutti gli esami degli anni precedenti"*.
- **Scheletro pronto (Logica negata + Self-Join):**
  Trova chi **viola l'ordine** (esiste un evento di livello/anno **maggiore** registrato in data **precedente o uguale** a un evento di livello/anno **minore**), poi sottrai (`\`) dall'insieme degli studenti.
- **Esempio reale (`09-07-2024` [cartella `09-04-2024`] — Studenti UNINA, Ex 01, 6 pt):**
  *Schema:* `STUDENTE(Matr, Nome, Cognome, CodI)`, `INSEGNAMENTO(CodIns, Nome, AnnoCorso, CFU, SSD)`, `ESAMI(Matr, CodIns, Data, Voto, Lode)`.  
  *Richiesta:* *"Nome, Cognome e Matricola degli studenti che hanno sostenuto gli esami in ordine corretto..."*
  ```text
  -- 1) Associo a ogni esame sostenuto l'AnnoCorso del relativo insegnamento
  --    (attenzione: proietto subito gli attributi utili per evitare collisioni su Nome!)
  EsAnno ← π_{Matr, CodIns, Data, AnnoCorso}(ESAMI ⋈ INSEGNAMENTO)

  -- 2) Duplico e rinomino per confrontare due esami dello stesso studente
  EsAnno2 ← ρ_{Matr2, CodIns2, Data2, AnnoCorso2 ← Matr, CodIns, Data, AnnoCorso}(EsAnno)

  -- 3) Individuo gli studenti che hanno sostenuto un esame di un anno successivo
  --    in una data NON successiva (<=) a un esame di un anno precedente
  --    (Nota: se due esami di anni diversi nello stesso giorno sono ammessi, usare '<')
  FuoriOrdine ← π_{Matr}(
      EsAnno ⋈_{Matr = Matr2 AND AnnoCorso > AnnoCorso2 AND Data <= Data2} EsAnno2
  )

  -- 4) Sottraggo gli studenti fuori ordine (lavorando sulla PK Matr)
  --    Nota: usando π_{Matr}(ESAMI) si considerano solo studenti con almeno un esame;
  --    usando π_{Matr}(STUDENTE) si includono anche chi non ha ancora sostenuto esami.
  InOrdine ← π_{Matr}(STUDENTE) \ FuoriOrdine

  -- 5) Recupero Nome, Cognome e Matr
  Ris ← π_{Nome, Cognome, Matr}(STUDENTE ⋈ InOrdine)
  ```
- **Errori che fanno perdere punti:** scrivere `AnnoCorso > AnnoCorso2 AND Data > Data2` senza la negazione (così trovi chi ha **almeno una coppia** in ordine, non **tutte** le coppie in ordine!).

---

### Pattern 11 (Bonus Reale) — Riepilogo Multi-Metrica con `ℱ` + `⟕`
- **Frasi spia:** *"fornisca per ogni utente: banda in ingresso, banda effettivamente impiegata da download attivi, banda in uscita, banda effettivamente impiegata da upload attivi, numero di download ed upload attivi"* (`10-11-2023 Compito C`); *"tipo dei sensori, risoluzione e numero di installazioni..."* (`22-06-2026`).
- **Esempio reale (`10-11-2023 Compito C` — Peer-to-Peer, Ex 01, 8 pt):**
  *Schema:* `UTENTE(IdUtente, NomeUtente, Banda_IN, Banda_OUT)`, `TRASFERIMENTO(IdPropr, IdRich, IdF, Banda, DataC, Completo)`.
  ```text
  -- 1) Seleziono i soli trasferimenti attivi (non ancora completati: Completo IS NULL)
  Attivi ← σ_{Completo IS NULL}(TRASFERIMENTO)

  -- 2) Aggrego SEPARATAMENTE i download attivi (utente = IdRich) per evitare fan-out!
  Down ← ρ_{Down(IdU_D, BandaDown, NumDown)}(
      (IdRich) ℱ_{SUM(Banda), COUNT(*)}(Attivi)
  )

  -- 3) Aggrego SEPARATAMENTE gli upload attivi (utente = IdPropr)
  Up ← ρ_{Up(IdU_U, BandaUp, NumUp)}(
      (IdPropr) ℱ_{SUM(Banda), COUNT(*)}(Attivi)
  )

  -- 4) Left Outer Join con UTENTE per non perdere chi ha 0 download o 0 upload attivi
  --    (NB: per chi ha 0 download/upload, BandaDown/NumDown valgono NULL; in alternativa,
  --    facendo UTENTE ⟕ Attivi prima di ℱ, COUNT(IdF) restituirebbe 0 perché NULL conta 0)
  ConDown ← UTENTE ⟕_{IdUtente = IdU_D} Down
  ConEntrambi ← ConDown ⟕_{IdUtente = IdU_U} Up

  -- 5) Proiezione finale
  Ris ← π_{IdUtente, Banda_IN, BandaDown, Banda_OUT, BandaUp, NumDown, NumUp}(ConEntrambi)
  ```
- **Errori che fanno perdere punti:**
  1. Fare un `Inner Join` (`⋈`) con `Down` e `Up`: perdi tutti gli utenti che hanno 0 download o 0 upload attivi (la traccia dice **"per ogni utente"**!).
  2. Fare prima il join di `UTENTE` con due copie di `Attivi` (download e upload insieme) e poi `SUM`/`COUNT`: produce un prodotto cartesiano fra download e upload che moltiplica erroneamente somme e conteggi!

---

## 5. Checklist di Coerenza Pre-Consegna (Ex 01)

Prima di passare all'Esercizio 02, controlla questi **8 punti in 60 secondi**:

- [ ] **Zero simboli vietati:** ho usato `\` (non `-`), `←` (non `:=`), `ℱ` (non `γ`), `<>` (preferito a `≠`), e **nessuna divisione `÷`**?
- [ ] **Nessun conteggio innestato:** ho spezzato in 2 passi con `ρ` ogni combinazione tipo `MAX` di `COUNT` o `MAX` di `AVG`?
- [ ] **Nessun raggruppamento sulla PK:** il criterio a sinistra di `ℱ` raggruppa davvero più righe (`()` per massimo globale, `(Anno)` per massimo per anno)?
- [ ] **Ridenominazione dopo ogni `ℱ`:** ho rinominato con `ρ` tutte le colonne calcolate prima di usarle in `σ`, `⋈`, `π`, mantenendo l'esatta corrispondenza posizionale?
- [ ] **Compatibilità di schema in `∪`, `∩`, `\`:** i due operandi hanno lo **stesso numero di colonne**, lo **stesso ordine** e gli **stessi domini**? E sto sottraendo sulla **chiave primaria** (non su `Nome`/`Cognome`)?
- [ ] **Colonne presenti prima di `σ` e `π`:** ogni attributo citato dentro `σ` o `π` esiste ancora nello schema prodotto dall'operatore più interno?
- [ ] **Sicurezza sui `JOIN`:** dove uso `⋈` (Natural Join) sono sicuro al 100% che gli unici attributi con lo stesso nome siano PK e FK (nessuna collisione su `Nome`, `Data`, `Prezzo`, `Quantita`)? In caso di dubbio ho usato `⋈_θ`?
- [ ] **Commenti ai passaggi:** ogni relazione temporanea ha un nome chiaro e un commento sintetico su cosa rappresenta (incluse eventuali scelte sui casi limite, es. chi ha 0 eventi)?
