# Indice Cronologico delle 15 Prove d'Esame (2022–2026) e Mappa dei Riutilizzi

> **Corso:** Basi di Dati I / Basi di Dati e Sistemi Informativi I — DIETI, Corso di Laurea in Informatica, Università degli Studi di Napoli "Federico II"  
> **Docenti:** Prof. Mara Sangiovanni (Canale 1), Prof. Silvio Barra (Canale 2)  
> **Archivio analizzato:** tutte le **15 prove/varianti scritte** raccolte in `esami/scritto/` (dicembre 2022 – giugno 2026).

### Collegamenti Rapidi ai Volumi di Soluzioni e Guide

- [**Master Report: Pattern, Trucchi e Regole Anti-AI**](../00_MASTER_REPORT_PATTERN_E_TRUCCHI.md)
- [**Volume 1 — Tracce Risolte 2022–2023 (8 prove/varianti)**](./2022-2023_TRACCE_RISOLTE.md)
- [**Volume 2 — Tracce Risolte 2024–2026 (7 prove/varianti)**](./2024-2026_TRACCE_RISOLTE.md)

---

## 1. Tabella Cronologica Reale Completa (15 Prove, ordinate per data effettiva d'appello)

> **Nota importante sull'ordinamento:** le prove sono ordinate per **data reale stampata sull'intestazione del foglio d'esame**, non per nome della cartella d'archivio. Le **3 discrepanze accertate** tra nome cartella e data reale sono evidenziate in grassetto nella colonna *Cartella e anomalie*.

| # | Data Reale Stampata | Cartella e File Sorgente (e anomalie) | Tipologia & Struttura | Dominio Schema Relazionale | Dominio Class Diagram UML | Volume Soluzioni |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **22 dicembre 2022** *(PROVA A)* | `22-12-2022/A/1.pdf` | Solo 2ª parte · 3 ex (33 pt: 10+8+15) | Partita su tabellone (`PEZZI`, `TAB`, `MOSSA`, `ELIMINATO`) | *Non presente* | [2022–2023 §1](./2022-2023_TRACCE_RISOLTE.md#1-22-12-2022--prova-a) |
| **2** | **22 dicembre 2022** *(PROVA B)* | `22-12-2022/B/1.jpg` + `Correzione-1..3.jpg` *(appunti manoscritti PL/pgSQL con bug)* | Solo 2ª parte · 3 ex (30 pt: 12+10+8) | Codice Java e Test Coverage (`CLASSE`, `METODO`, `TEST`, `TESTEXEC`, `COPERTURAM`, `COPERTURAC`) | *Non presente* | [2022–2023 §2](./2022-2023_TRACCE_RISOLTE.md#2-22-12-2022--prova-b) |
| **3** | **19 gennaio 2023** | `19-01-2023/1.pdf` *(attributo `Sollecito` corretto a matita in `DataSol`)* | Sdoppiato (1ª+2ª parte) · 7 ex (31+31 pt) | Prestiti biblioteca (`LIBRO`, `ESEMPLARE`, `UTENTE`, `PROFILO`, `PRESTITO`, `PRENOTAZIONE`) | Biblioteca cartacea/digitale (`Esemplare` ← `EsemplareDigitale`, `EsemplareCartaceo` + 2 Association Class) | [2022–2023 §3](./2022-2023_TRACCE_RISOLTE.md#3-19-01-2023) |
| **4** | **27 aprile 2023** | `27-04-2023/1.pdf` *(refuso stampato `Affliazione`)* | Completo 2,5h · 5 ex (35 pt) | Articoli scientifici (`AUTORE`, `SCRIVE`, `ARTICOLO`, `BIBLIOGRAFIA`, `KEYWORDS`) | Pubblicazioni (`ARTICOLO` ← `RIVISTA`, `CONFERENZA`; `AUTORE`; ricorsiva `cita/citato`) | [2022–2023 §4](./2022-2023_TRACCE_RISOLTE.md#4-27-04-2023) |
| **5** | **14 giugno 2023** | `14-06-2023/1.pdf` | Completo 2,5h · 5 ex (34 pt) | Anagrafe e famiglie (`PERSONA`, `RESIDENZA`, `GENITORI`, `FAMIGLIA`, `COMPFAMIGLIA`) | Meta-modello Class Diagram (`Classe` ← `ClasseAssociazione`, `Attributo`, `Associazione`) | [2022–2023 §5](./2022-2023_TRACCE_RISOLTE.md#5-14-06-2023) |
| **6** | **13 settembre 2023** | `13-09-2023/1.jpg`, `2.jpg` | Completo 2,5h · 6 ex (37 pt) | Social network post/commenti (`Post`, `Commento`, `Key`, `Presenza`, `Sottoscrizione`, `Notifica`, `Amici`) | Social (`Action` ← `Post`, `comment`; `User` ricorsivo) | [2022–2023 §6](./2022-2023_TRACCE_RISOLTE.md#6-13-09-2023) |
| **7** | **10 novembre 2023** *(Compito A)* | `10-11-2023/A/1.jpg`, `2.jpg` *(refuso testo Ex 4 "class diagram" copiato da 14-06-2023; `+continene` in UML)* | Solo 1ª parte · 4 ex (32 pt: 8+8+8+8) | File sharing Peer-to-Peer (`UTENTE`, `FILE`, `POSSIEDE`, `TRASFERIMENTO`) | Album & Foto (`Elemento` ← `Album`, `Picture`; `Categoria` ricorsiva; `Keywords`) | [2022–2023 §7](./2022-2023_TRACCE_RISOLTE.md#7-10-11-2023--compito-a) |
| **8** | **10 novembre 2023** *(Compito C)* | `10-11-2023/C/1.jpg`, `2.jpg` *(AR ↔ SQL invertiti rispetto ad A; Ex 3 permutato; Ex 4 identico)* | Solo 1ª parte · 4 ex (32 pt: 8+8+8+8) | File sharing Peer-to-Peer (`UTENTE`, `FILE`, `POSSIEDE`, `TRASFERIMENTO`) | **Identico a 10-11-2023 A** (`Elemento` ← `Album`, `Picture`) | [2022–2023 §8](./2022-2023_TRACCE_RISOLTE.md#8-10-11-2023--compito-c) |
| **9** | **9 gennaio 2024** | `09-01-2024/1.jpg`, `2.jpg` *(molteplicità `1..*` lato `Accertamento` aggiunta a penna)* | Sdoppiato (1ª+2ª parte) · 7 ex (32+32 pt) | Ricoveri ospedalieri (`PAZIENTE`, `STRUTTURA`, `RICOVERO`, `ACCERTAMENTO`, `ACCERTAMENTO_EFFETTUATO`) | Sanità (`Struttura` ← `Clinica_Privata`, `Ospedale_pubblico`; `Accertamento` ← `privato`, `pubblico`; Ass. Class `Ricovero`) | [2024–2026](./2024-2026_TRACCE_RISOLTE.md) |
| **10** | **23 aprile 2024** | `23-04-2024/1.jpg`, `2.jpg` *(stesso refuso `Affliazione` del 27-04-2023!)* | Completo 2,5h · 6 ex (33 pt) | **RIUSO di `27-04-2023`**: Articoli scientifici (`ARTICOLO`, `AUTORE`, `SCRIVE`, `BIBLIOGRAFIA`, `KEYWORDS`) | **RIUSO 100% di `27-04-2023`**: `ARTICOLO` ← `RIVISTA`, `CONFERENZA` | [2024–2026](./2024-2026_TRACCE_RISOLTE.md) |
| **11** | **14 giugno 2024** | `14-06-2024/1.jpg` *(manca pag. 2, reperibile identica in `01-01-2025/2.jpg`)* | Completo 2,5h · 6 ex (pag. 1: Ex 1–3) | Ristoranti, Menu e Allergeni (`RISTORANTE`, `MENU`, `PIATTO`, `COMP_MENU`, `INGREDIENTI`, `PREPARAZIONE`) | Ristorazione (`Menu` ← `Menu_fisso`; `Componente_Menu` ← `Bibita`, `Piatto`) *(in `01-01-2025/2.jpg`)* | [2024–2026](./2024-2026_TRACCE_RISOLTE.md) |
| **12** | **9 luglio 2024** | **`09-04-2024/`** (`1.jpg`, `2.jpg`) — **⚠️ DISCREPANZA DATA** *(cartella dice aprile, foglio dice 9 luglio 2024)* | Completo 2,5h · 6 ex (36 pt) | Carriere studenti UNINA (`ISTITUTO`, `STUDENTE`, `CDL`, `ISCRIZIONE`, `INSEGNAMENTO`, `ESAMI`, `LAUREA`) | Offerta formativa (`Attività` ← `Laurea`, `Tirocinio`, `Insegnamento` ricorsivo; `Azienda`) | [2024–2026](./2024-2026_TRACCE_RISOLTE.md) |
| **13** | **15 gennaio 2025** *(prob. 15, sovrascritto a mano su `14 giugno 2024`)* | **`01-01-2025/`** (`1.jpg`, `2.jpg`) — **⚠️ DISCREPANZA DATA + RIUSO 100%** | Completo 2,5h · 6 ex | **RIUSO INTEGRALE 100% di `14-06-2024`**: Ristoranti, Menu e Allergeni | **RIUSO INTEGRALE 100% di `14-06-2024`**: `Menu` ← `Menu_fisso`; `Componente_Menu` ← `Bibita`, `Piatto` | [2024–2026](./2024-2026_TRACCE_RISOLTE.md) |
| **14** | **21 gennaio 2026** *(Compito A)* | **`06-03-2026/`** (`1.jpg`, `2.jpg`) — **⚠️ DISCREPANZA DATA** *(letta in trasparenza sul retro di `2.jpg`)* | Completo 2,5h · 6 ex (35 pt) · **Riquadro Funzioni ammesse** | Deposito all'ingrosso (`ARTICOLO`, `DEPOSITO`, `LISTINO`, `ORDINATIVO`, `ACQUIRENTE`, `COMPORD`) | Magazzino HW/SW (`ArticoloFisico` ← `HW`, `SW`; `Venditore`; `TipoArticolo`; `Deposito`) | [2024–2026](./2024-2026_TRACCE_RISOLTE.md) |
| **15** | **22 giugno 2026** | `22-06-2026/Basi_di_Dati__Giugno_2026.pdf` *(PDF nativo 4 pagg.)* | Sdoppiato 2h+2h (4h) · 7 ex (31+31 pt) · **Riquadro Funzioni ammesse** | Droni in parchi archeologici (`PARCO`, `ZONA`, `DRONE`, `SENSORE`, `DOTAZIONE`, `PILOTA`, `MISSIONE`, `RICHIESTA_SENSORE`) | **RIUSO 100% di `10-11-2023 A/C`** (`Elemento` ← `Album`, `Picture`, incluso refuso `+continene`!) | [2024–2026](./2024-2026_TRACCE_RISOLTE.md) |

---

## 2. Discrepanze di Datazione e Anomalie Forensi Rilevate

1. **Cartella `09-04-2024/` → Appello reale del `9 luglio 2024`**:
   - La cartella suggerirebbe il 9 aprile 2024, ma l'intestazione stampata su `1.jpg` recita chiaramente **`Basi di Dati, 9 luglio 2024`**. Di conseguenza, cronologicamente questa prova è **successiva** sia al `23-04-2024` sia al `14-06-2024`.
2. **Cartella `01-01-2025/` → Appello reale del `15 gennaio 2025` (su foglio del `14 giugno 2024`)**:
   - La pagina 1 (`01-01-2025/1.jpg`) è identica carattere per carattere a `14-06-2024/1.jpg` (inclusi i refusi tipografici *"un un allergene"* e *"contenti glutine"*), con la data `14 giugno 2024` corretta a penna in `15 [o 13] gennaio 2025`.
   - La pagina 2 (`01-01-2025/2.jpg`) completa anche la cartella `14-06-2024/`, in cui era stata salvata solo la prima pagina.
3. **Cartella `06-03-2026/` → Appello reale del `21 gennaio 2026` (`Compito A`)**:
   - In `06-03-2026/1.jpg` il bordo superiore destro del titolo è tagliato (`Basi di Dati 1, App...`), ma sul retro visibile in trasparenza in `06-03-2026/2.jpg` l'intestazione completa è nitida: **`Basi di Dati 1, Appello 21 Gennaio 2026`** (`COMPITO: A`, `COMPITO COMPLETO`).
4. **Refusi originali da rispettare fedelmente nelle soluzioni**:
   - `19-01-2023`: attributo `Sollecito` barrato a matita e corretto in **`DataSol`** sullo schema stampato.
   - `27-04-2023` e `23-04-2024`: attributo **`Affliazione`** in `AUTORE` (senza la seconda `i`).
   - `10-11-2023 A/C`: testo di Esercizio 04 riporta per copia-incolla da `14-06-2023` *"che descrive gli elementi componenti un class diagram"*, mentre il diagramma riguarda *Album/Picture/Categoria/Keywords*.
   - `10-11-2023 A/C` e `22-06-2026`: ruolo **`+continene`** (invece di `+contiene`) tra `Categoria` e `Keywords`.
   - `22-12-2022/A`: `codP` (minuscolo) in `PEZZI` vs `CodP` (maiuscolo) in `TAB`, `MOSSA`, `ELIMINATO`.

---

## 3. Mappa dei Riutilizzi Diretti Accertati

| Famiglia di Riuso | Prove Coinvolte | Cosa viene riutilizzato esattamente | Lezione Strategica per lo Studente |
| :--- | :--- | :--- | :--- |
| **Riuso Integrale 100%** | `14-06-2024` ≡ `15-01-2025` *(cartella `01-01-2025`)* | **Intera prova identica** (schema *Ristoranti/Allergeni*, Ex 1–6, UML, refusi compresi). | Studiare a fondo le prove recenti: i docenti riutilizzano intere tracce fra sessioni diverse. |
| **Riuso UML integrale (a 2,5 anni)** | `10-11-2023 A/C` ≡ `22-06-2026` | **Stesso identico Class Diagram** (`Elemento` ← `Album`, `Picture`, `Categoria`, `Keywords`, con refuso `+continene`), persino su un esame il cui dominio SQL è *Droni archeologici*. | I diagrammi UML dell'Ex 04/05 sono spesso indipendenti dal dominio SQL e riciclati a distanza di anni. |
| **Riuso di Dominio + UML + Inversione SQL → AR** | `27-04-2023` → `23-04-2024` | Stesso schema *Articoli scientifici* (con `Affliazione`), stesso UML (`ARTICOLO` ← `RIVISTA`, `CONFERENZA`), stesso vincolo `Anno >= AnnoCitato`. Inoltre **Ex 02 SQL (`27-04-2023`)** sulle coppie `(DOI1, DOI2)` con tutte le keyword di `DOI2` in `DOI1` diventa **Ex 01 AR (`23-04-2024`)**! | Ogni query di Ex 02 SQL va padroneggiata anche come espressione di Ex 01 AR, e viceversa. |
| **Inversione Speculare AR ↔ SQL tra Compiti Paralleli** | `10-11-2023 A` ↔ `10-11-2023 C` | Stesso dominio *Peer-to-Peer*: Ex 01 (AR) di A diventa Ex 02 (SQL) di C; Ex 02 (Vista SQL) di A diventa Ex 01 (AR) di C; Ex 03 ha gli stessi 4 vincoli permutati; Ex 04 è identico. | I compiti A/B/C dello stesso appello scambiano frequentemente i ruoli tra Algebra Relazionale e SQL. |

---

## 4. Matrice dei Pattern Condivisi fra le 15 Prove

### 4.1 Algebra Relazionale (Ex 01)
| Pattern Risolutivo | Prove in cui compare | Tecnica Obbligatoria Sangiovanni |
| :--- | :--- | :--- |
| **Logica negata ("non ha MAI" / "nessun")** | `19-01-2023`, `27-04-2023`, `22-06-2026` | Differenza `\` sulla chiave primaria (`Tutti \ ChiViola`), mai `-`. |
| **Self-Join + Differenza ("un solo X senza conteggi" / "sempre autore unico")** | `27-04-2023`, `10-11-2023 A` | `ρ` + `⋈_{K=K' ∧ D<>D'}` per trovare "almeno 2", poi `Almeno1 \ Almeno2`. |
| **Self-Join / Conteggio ("almeno due volte nello stesso X")** | `09-01-2024` | Self-join su `(chiave_gruppo = chiave_gruppo' ∧ istanza <> istanza')` oppure `ℱ_{COUNT}` + `σ_{>=2}`. |
| **Massimo per gruppo (per ogni anno)** | `14-06-2023`, `13-09-2023`, `14-06-2024` / `15-01-2025` | Due `ℱ` sequenziali (mai innestati!): `(Entità, Anno) ℱ_{COUNT}`, poi `(Anno) ℱ_{MAX}`, poi `⋈`. |
| **Aggregazione su `LEFT OUTER JOIN` (`⟕`) con 2 rami indipendenti** | `10-11-2023 C` | Due aggregazioni separate su `⟕` (`COUNT(attr_non_pk)` conta 0 sui `NULL`!), poi `⋈` finale. |
| **Quantificazione universale ("TUTTI" senza `÷`)** | `23-04-2024`, `09-07-2024`, `21-01-2026` | **Vietato `÷`!** Prodotto cartesiano `×` + doppia differenza `\` (o `Candidati \ ChiViolaAlmenoUno`). |

### 4.2 Interrogazioni e Viste SQL (Ex 02)
| Pattern Risolutivo | Prove in cui compare | Tecnica Obbligatoria Sangiovanni |
| :--- | :--- | :--- |
| **Massimo globale o per gruppo (con `CREATE VIEW`)** | `19-01-2023`, `09-01-2024`, `23-04-2024`, `21-01-2026` | `CREATE VIEW` + `= (SELECT MAX(...) FROM vista)` (mai `WITH`, `LIMIT`, `ROWNUM`, `OVER`). |
| **Quantificazione universale ("TUTTE le X di A sono in B")** | `27-04-2023` | Doppio `NOT EXISTS` (o `NOT EXISTS` + `NOT IN`), escludendo auto-coppie `A1 <> A2`. |
| **Esclusività / Negazione assoluta ("ESCLUSIVAMENTE" / "MAI")** | `14-06-2023`, `14-06-2024` / `15-01-2025` | `HAVING COUNT(DISTINCT ...) = 1` oppure `NOT EXISTS` / `EXCEPT` (mai `MINUS`). |
| **Self-Join su vista (coppie distinte con condizione comune)** | `13-09-2023` | `CREATE VIEW` + self-join con `U1 < U2` (evita duplicati simmetrici e self-pair). |
| **Separazione aggregati per evitare esplosione cartesiana** | `10-11-2023 A`, `09-07-2024`, `22-06-2026` | Viste intermedie separate + `UNION` con ramo `NOT EXISTS` (0 senza `COALESCE`/`CASE`). |
| **Esattamente 1 senza `COUNT`** | `10-11-2023 C` | `JOIN` (almeno 1) + `NOT EXISTS` con `IdUtente <> IdUtente2` (non almeno 2). |

### 4.3 Vincoli (Ex 03)
| Pattern Risolutivo | Prove in cui compare | Strumento SQL |
| :--- | :--- | :--- |
| **Implicazione logica `P ⇒ Q` su attributi della stessa riga** | `19-01-2023`, `10-11-2023 A/C`, `14-06-2024`/`15-01-2025`, `09-07-2024`, `21-01-2026` | **Vincolo di ENNUPLA**: `CHECK ((NOT P) OR Q)` con `IS NULL`/`IS NOT NULL`. |
| **Confronto fra due colonne della stessa riga** (`DataF >= DataI`, `pagF >= pagI`) | `09-01-2024`, `23-04-2024` | **Vincolo di ENNUPLA**: `CHECK`. |
| **Unicità / Chiave / "al più uno"** | Tutte le prove 1ª parte (13/13) | **Vincolo INTRARELAZIONALE**: `PRIMARY KEY` o `UNIQUE`. |
| **Esistenza / Integrità referenziale / `ON DELETE CASCADE`** | Quasi tutte le prove 1ª parte (12/13) | **Vincolo INTERRELAZIONALE**: `FOREIGN KEY ... REFERENCES ... [ON DELETE ...]`. |
| **Regole globali con `GROUP BY`, confronti tra righe o tra più tabelle** | `19-01-2023`, `27-04-2023`, `14-06-2023`, `13-09-2023`, `09-01-2024`, `23-04-2024`, `14-06-2024`/`15-01-2025`, `09-07-2024`, `21-01-2026`, `22-06-2026` | **Vincolo INTRA/INTERRELAZIONALE**: `CREATE ASSERTION ... CHECK (NOT EXISTS (SELECT 1 ...))`. |
| **Azione attiva automatica** (*"quando succede X, aggiorna Y"*) | `14-06-2023` (#4) | **`CREATE TRIGGER`** (unico caso in cui un vincolo richiede reazione attiva). |

### 4.4 Ristrutturazione UML e Schema Logico (Ex 04 / Ex 05)
| Pattern Risolutivo | Prove in cui compare | Strategia Tipica |
| :--- | :--- | :--- |
| **Gerarchia `{totale, disgiunta}` con associazioni sul padre + poche colonne figlie** | `19-01-2023`, `27-04-2023`/`23-04-2024`, `13-09-2023` | **Strategia 2 (verso l'alto)**: evita sdoppiamento di Association Class o ricorsive `M:N`; richiede discriminante + `CHECK` ennupla. |
| **Gerarchia `{totale, disgiunta}` stile `Elemento ← Album/Picture` (Composite + associazioni diverse sui figli)** | `10-11-2023 A/C`, `22-06-2026` | **Strategia 1 (verso il basso)**: zero `NULL`, zero `ASSERTION` su associazioni esclusive; sdoppia `contiene/In` mantenendo cardinalità invariate. |
| **Gerarchia `{parziale}` (sottoclasse unica o opzionale)** | `14-06-2023`, `14-06-2024`/`15-01-2025` | **Strategia 1 VIETATA!** Usare Strategia 2 (verso l'alto con discriminante + `CHECK`) o Strategia 3 (`1 — 0..1`). |
| **Gerarchie multiple o a più rami con associazioni dedicate sui figli** | `09-01-2024`, `09-07-2024`, `21-01-2026` | Valutare per ciascuna gerarchia la combinazione ottimale di Strategia 1/2/3, esplicitando **sempre tutti i vincoli residui**. |
| **Attributi ridondanti derivati da eliminare** | `27-04-2023`/`23-04-2024` (`NUM_AUTORI`), `14-06-2023` (`Grado`) | Eliminazione motivata al Passo Ridondanze (o mantenimento giustificato con trigger). |

### 4.5 Trigger, PL/SQL e SQL Dinamico (Seconda Parte)
| Pattern Risolutivo | Prove in cui compare | Tecnica Obbligatoria Sangiovanni (Oracle PL/SQL) |
| :--- | :--- | :--- |
| **Trigger di propagazione/aggiornamento automatico (`AFTER`)** | `22-12-2022 A/B`, `19-01-2023`, `14-06-2023`, `13-09-2023`, `14-06-2024`/`15-01-2025`, `21-01-2026` | `AFTER INSERT/UPDATE ... FOR EACH ROW`, `:NEW`/`:OLD` in corpo, `NEW`/`OLD` in `WHEN`, `SYSDATE`. |
| **Trigger di blocco / controllo integrità (`BEFORE`)** | `09-01-2024`, `23-04-2024`, `09-07-2024`, `14-06-2024`/`15-01-2025`, `21-01-2026`, `22-06-2026` | `BEFORE INSERT/UPDATE ... FOR EACH ROW`, `RAISE_APPLICATION_ERROR(-20001, '...')` oppure ripristino `:NEW.col := ...`. |
| **Funzione/Procedura PL/SQL con cursore ordinato e formattazione stringa** | `22-12-2022 A/B`, `19-01-2023`, `27-04-2023` (`h-index`), `09-01-2024`, `22-06-2026` | `CURSOR ... IS SELECT ... ORDER BY ...` + `FOR r IN ... LOOP` + `||` + `RTRIM`. |
| **SQL Dinamico — "TUTTI" su ricerca testuale `LIKE` (`AND`)** | `19-01-2023` (sep `-`), `21-01-2026` (sep `#`) | Parsing `INSTR`/`SUBSTR` + catena `AND LOWER(Descr) LIKE '%tok%'` + `SYS_REFCURSOR`. |
| **SQL Dinamico — "TUTTI" su tabella di associazione (`INTERSECT`)** | `22-12-2022 A` (`@`), `09-01-2024` (`;`), `23-04-2024` (`-`), `09-07-2024` (`#` + `,`), `14-06-2024`/`15-01-2025` (`;`) | Parsing `INSTR`/`SUBSTR` + catena `INTERSECT` (o `EXISTS` in `AND`) + `SYS_REFCURSOR`. |
| **SQL Dinamico — "ALMENO UNO" (`IN` / `OR`) con eventuale tetto massimo** | `22-12-2022 B` (`@`), `13-09-2023` (`@`, max 100 post) | Parsing `INSTR`/`SUBSTR` + `IN (...)` o `OR` + contatore nel loop di `FETCH` (senza `ROWNUM`/`LIMIT`). |
| **SQL Dinamico — Query iterata per ciascun token in input** | `14-06-2023` (codici fiscali separati da `;`) | Loop esterno su token `INSTR`/`SUBSTR`, costruzione `v_query` per ciascun `CF`, `OPEN`/`FETCH`/`CLOSE` di `SYS_REFCURSOR`. |
