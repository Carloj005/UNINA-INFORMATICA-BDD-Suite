# Percorso Adattivo da Zero a 30 e Lode — Basi di Dati I (Prof. Mara Sangiovanni)

> **Obiettivo**: partire da conoscenze nulle o minime e arrivare a svolgere **tutti e 6–7 gli esercizi dello scritto in modo naturale, rapido, coerente e 100% conforme allo stile della Prof. Sangiovanni**, senza sprecare tempo su teoria fuori scritto né rischiare costrutti "da AI".

---

## 1. Come Funziona la Strategia "Zero → 30L"

Lo scritto di Basi di Dati I NON premia chi memorizza definizioni astratte, ma chi **riconosce i pattern in 30 secondi** e applica in automatico le **6 competenze operative** del corso in ordine di dipendenza logica:

```mermaid
flowchart LR
  M1["Modulo 1\nModello Relazionale\n& Schema Logico"] --> M2["Modulo 2\nAlgebra Relazionale\n(Ex 01)"]
  M1 --> M3["Modulo 3\nSQL Query & Viste\n(Ex 02)"]
  M1 --> M4["Modulo 4\nVincoli & Assertion\n(Ex 03)"]
  M1 --> M5["Modulo 5\nRistrutturazione UML\n& Mapping (Ex 04)"]
  M3 --> M6["Modulo 6\nTrigger Oracle PL/SQL\n(Ex 05)"]
  M4 --> M6
  M6 --> M7["Modulo 7\nPL/SQL, Cursori &\nSQL Dinamico (Ex 06-07)"]
  M7 --> M8["Modulo 8\nSimulazioni Complete\na Tempo (2.5h / 4h)"]
```

**Perché questo ordine è il più veloce in assoluto?**
1. **Non partire dalle 200 pagine di Progettazione Concettuale da zero**: allo scritto la professoressa ti dà **già** la bozza di Class Diagram UML da ristrutturare (Ex 04) e **già** lo schema relazionale pronto (Ex 01–03, 05–07). Quindi ti bastano prima 2 ore di fondamenti del modello relazionale (PK, FK, domini, cardinalità UML) per sbloccare subito tutti gli esercizi!
2. **Algebra Relazionale e SQL si rinforzano a vicenda**: imparare prima la logica insiemistica (differenza `\`, self-join, doppia differenza per "TUTTI", conteggi `ℱ`) rende banale scrivere SQL con `CREATE VIEW`, `NOT EXISTS` e `GROUP BY`.
3. **I Vincoli (Ex 03) usano esattamente la stessa logica negata di AR e SQL**: una volta capito `NOT EXISTS` per le query, `CREATE ASSERTION` si impara in 2 ore e vale 5–8 punti sicuri.
4. **Ristrutturazione UML (Ex 04) è l'esercizio più "a punti facili"**: ci sono letteralmente solo 3 strategie per le gerarchie, 3 regole di mapping e i diagrammi si ripetono persino tra appelli!
5. **Trigger (Ex 05) e PL/SQL + SQL Dinamico (Ex 06–07)** condividono l'80% della sintassi (variabili `%TYPE`, `IF/ELSIF`, `SELECT ... INTO`, `CURSOR`, `RAISE_APPLICATION_ERROR`) e gli esercizi di SQL Dinamico ricadono in **soli 3 archetipi fissi**.

---

## 2. I 7 Moduli di Padronanza (con Micro-Soglie di Sblocco)

Ogni modulo corrisponde direttamente a un **livello nella Suite Applicativa** e a un **Playbook** in `report/`. Passa al modulo successivo solo quando superi la relativa **Soglia 30L**.

### Modulo 1 — Fondamenti del Modello Relazionale & Lettura Tracce *(~2–3 ore)*
- **Cosa devi sapere (e basta)**:
  - Cos'è una relazione (insieme senza duplicati, valori atomici, `NULL` = sconosciuto/non esiste/non applicabile).
  - Gerarchia chiavi: Superchiave → Chiave Candidata → **Primary Key (PK)** (sottolineata, `NOT NULL` + `UNIQUE`) → **Foreign Key (FK)** (stesso numero, ordine e dominio della PK referenziata).
  - Come leggere una traccia d'esame in 3 minuti: cerchiare PK, tracciare le FK a matita tra le tabelle, segnare gli attributi parziali (`NULL` ammessi) e i valori costanti citati nel testo (es. `'N'`/`'S'`, `'DISPONIBILE'`, `'fisso'`).
  - **Slide di riferimento**: Lez. 6–7, Lez. 11 (sl. 11–31).
- **Soglia 30L**: dato uno qualsiasi dei 12 schemi d'esame, identifichi tutte le PK, tutte le FK e tutti gli attributi parziali in meno di 3 minuti senza errori.

### Modulo 2 — Esercizio 01: Algebra Relazionale Naturale *(~5–6 ore)*
- **Playbook**: [`02_PLAYBOOK_ESERCIZIO_1_ALGEBRA.md`](./02_PLAYBOOK_ESERCIZIO_1_ALGEBRA.md) | **Slide**: Lez. 12–15.
- **Step in ordine**:
  1. Operatori base: `σ` (selezione), `π` (proiezione — sempre DOPO `σ`!), `ρ_{Nuovo ← Vecchio}` (rename), `∪`, `∩`, **`\`** (differenza, MAI `-`!).
  2. Join: `⋈_θ` (theta-join), `⋈` (natural join — occhio agli omonimi!), `⟕` (left outer join).
  3. Pattern senza conteggi: **"mai"** (`Tutti \ ChiHa`), **"solo 1 / almeno 2"** (self-join + `\`), **"TUTTI"** (`×` + doppia differenza `\`, MAI `÷`!).
  4. Conteggio/Raggruppamento: `(<criterio>) ℱ_{COUNT/SUM/AVG/MIN/MAX}(r)` + `ρ` obbligatoria + **massimo globale e massimo per anno** (2 passi separati, MAI conteggi innestati!).
- **Allenamento mirato (tracce in ordine di difficoltà)**:
  1. `19-01-2023` (mai in ritardo) → 2. `27-04-2023` (mai in collaborazione) → 3. `10-11-2023 A` (un solo utente senza conteggio) → 4. `09-01-2024` (almeno 2 volte) → 5. `14-06-2023` / `13-09-2023` / `14-06-2024` (massimo per anno) → 6. `21-01-2026` (TUTTI con scorta) → 7. `23-04-2024` (`DOI2 ⊆ DOI1`) → 8. `09-07-2024` (ordine `AnnoCorso`) → 9. `22-06-2026` (combinato: urgente + non disponibile + conteggio).
- **Soglia 30L**: scrivi l'espressione a passi numerati con `←` e commenti in **≤ 20 minuti**, zero `÷`, zero `γ`, zero errori di compatibilità di schema.

### Modulo 3 — Esercizio 02: SQL da 30L (Senza Costrutti Vietati) *(~5–6 ore)*
- **Playbook**: [`03_PLAYBOOK_ESERCIZIO_2_SQL.md`](./03_PLAYBOOK_ESERCIZIO_2_SQL.md) | **Slide**: Lez. 13–17.
- **Step in ordine**:
  1. Ordine fisso di esecuzione (`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY`) e regola di coerenza `SELECT`–`GROUP BY`.
  2. **`CREATE VIEW`** per spezzare qualsiasi query difficile in 2–3 pezzi elementari (sostituisce il 100% delle `WITH` CTE!).
  3. Subquery in `WHERE`/`HAVING`/`FROM` (`IN`, `NOT IN`, `EXISTS`, `NOT EXISTS`, scalari `= (SELECT MAX(...))`, `>= ALL`). **Mai subquery in `SELECT` o `GROUP BY`!**
  4. I 6 schemi d'esame: massimo globale, massimo per gruppo, sopra media di gruppo, ultimo evento, mai/esclusivamente, inclusione (doppio `NOT EXISTS`), riepilogo multi-vista con `LEFT OUTER JOIN`.
- **Allenamento mirato (nella Sandbox SQL eseguibile della Suite!)**:
  1. `19-01-2023` → 2. `14-06-2024` (MAI glutine) → 3. `14-06-2023` (esclusivamente stessa città) → 4. `13-09-2023` (coppie utenti) → 5. `09-01-2024` (ultimo ricovero) → 6. `22-06-2026` (sopra media regione) → 7. `10-11-2023 A` (vista P2P) → 8. `27-04-2023` (`DOI2 ⊆ DOI1`) → 9. `23-04-2024` + `09-07-2024` + `21-01-2026` (riepiloghi complessi).
- **Soglia 30L**: superi almeno 10 query d'esame nella Sandbox SQL con **risultato esatto (100% match)** e **0 warning Anti-AI** in **≤ 20 minuti** a query.

### Modulo 4 — Esercizio 03: Vincoli & Assertion a Colpo Sicuro *(~3–4 ore)*
- **Playbook**: [`04_PLAYBOOK_ESERCIZIO_3_VINCOLI.md`](./04_PLAYBOOK_ESERCIZIO_3_VINCOLI.md) | **Slide**: Lez. 7, 11, 12, 18.
- **Step in ordine**:
  1. Memorizza le **4 categorie esatte**: Dominio (1 attr, 1 riga) → Ennupla (più attr, 1 riga) → Intrarelazionale (più righe, 1 tab) → Interrelazionale (2+ tab).
  2. Padroneggia il trucco dell'implicazione logica (`Se P allora Q` → `CHECK ((NOT P) OR Q)` con `IS [NOT] NULL`).
  3. Padroneggia il template universale `CREATE ASSERTION nome CHECK (NOT EXISTS (SELECT 1 FROM ... WHERE <violazione>));` (tutti i 5 esercizi della Lez. 18 + partecipazione totale doppio `NOT EXISTS`).
- **Allenamento mirato**: svolgi tutti i vincoli di 6 tracce diverse (`10-11-2023`, `14-06-2024`, `09-01-2024`, `09-07-2024`, `21-01-2026`, `22-06-2026`).
- **Soglia 30L**: classifichi 5 vincoli su 5 senza esitazione e li codifichi in **≤ 15 minuti**, 0 errori `= NULL` e 0 errori sull'implicazione.

### Modulo 5 — Esercizio 04: Ristrutturazione UML & Modello Logico *(~4–5 ore)*
- **Playbook**: [`05_PLAYBOOK_ESERCIZIO_4_RISTRUTTURAZIONE.md`](./05_PLAYBOOK_ESERCIZIO_4_RISTRUTTURAZIONE.md) | **Slide**: Lez. 3–5, 8–10 + `Esercizio correttodalla prof.pdf`.
- **Step in ordine**:
  1. Lettura esatta delle molteplicità UML (ricorda l'inversione rispetto a ER!).
  2. Le 3 strategie di eliminazione gerarchie + le **frasi di motivazione esatte** + i **vincoli obbligatori da scrivere sempre**.
  3. Analisi ridondanze (attributi derivati, cicli veri vs falsi) e chiavi surrogate (solo nel ristrutturato!).
  4. Mapping meccanico: M:N → ponte; 1:N → FK dal lato `1` dentro `*` (mai ponte!); 1:1 parziale `1`–`0..1` → FK dal lato `1` dentro `0..1`; ricorsive; Association Class.
  5. Verifica a specchio: numero tabelle = numero classi ristrutturate + numero associazioni M:N!
- **Allenamento mirato**: svolgi **su carta** (e controlla con il Wizard + foto al Tutor!) TUTTI E 9 i diagrammi UML distinti delle tracce (a partire dai 2 riusati: `Elemento/Album/Picture` e `AUTORE/ARTICOLO/RIVISTA/CONFERENZA`!).
- **Soglia 30L**: ristrutturazione disegnata, motivata, con vincoli residui e schema logico 100% coerente in **≤ 20 minuti**.

### Modulo 6 — Esercizio 05: Trigger Oracle PL/SQL *(~5–6 ore)*
- **Playbook**: [`06_PLAYBOOK_ESERCIZIO_5_TRIGGER.md`](./06_PLAYBOOK_ESERCIZIO_5_TRIGGER.md) | **Slide**: Lez. 19–22.
- **Step in ordine**:
  1. Scheletro fisso `CREATE OR REPLACE TRIGGER ... BEFORE/AFTER ... ON ... FOR EACH ROW DECLARE ... BEGIN ... END;`.
  2. Regola `BEFORE` (modifico `:NEW.col` o blocco con `RAISE_APPLICATION_ERROR(-20001, '...')`) vs `AFTER` (propago su altre tabelle).
  3. Variabili `%TYPE`, `IF/ELSIF/END IF`, `SELECT COUNT(*) INTO` anti-`NO_DATA_FOUND`, `FOR rec IN (SELECT ...) LOOP` per notifiche/scorte/sensori mancanti.
  4. Niente Mutating Table, niente PostgreSQL mischiato, `SYSDATE` di default.
- **Allenamento mirato (in ordine di difficoltà)**:
  1. `22-06-2026` Ex 5 (blocco urgente) → 2. `09-07-2024` Ex 4 (180 CFU + 50 INF/01) → 3. `19-01-2023` Ex 5 (2 trigger biblioteca) → 4. `13-09-2023` Ex 4 (notifiche post) → 5. `15-01-2025` Ex 4 (menu fisso) → 6. `23-04-2024` Ex 4 (pagine non sovrapposte) → 7. `09-01-2024` Ex 5 (2 trigger ricoveri) → 8. `21-01-2026` Ex 5 (`Completo 'N'→'S'`) → 9. `22-06-2026` Ex 6 (sensori mancanti + `SYSDATETIME()` + zona attiva).
- **Soglia 30L**: scrivi un trigger completo e coerente in **≤ 20 minuti** senza errori di evento/timing/blocco.

### Modulo 7 — Esercizio 06–07: PL/SQL & SQL Dinamico *(~5–6 ore)*
- **Playbook**: [`07_PLAYBOOK_ESERCIZIO_6_7_PLSQL_DINAMICO.md`](./07_PLAYBOOK_ESERCIZIO_6_7_PLSQL_DINAMICO.md) | **Slide**: Lez. 20–24.
- **Step in ordine**:
  1. `PROCEDURE` vs `FUNCTION`, `CURSOR` esplicito (`OPEN`/`FETCH`/`EXIT WHEN c%NOTFOUND`/`CLOSE`), eccezioni predefinite, `DBMS_OUTPUT.PUT_LINE`.
  2. **Impara a memoria il Loop `INSTR`/`SUBSTR` corretto** (solo le 7 funzioni ammesse!) con gestione dell'ultimo elemento + variante a doppio separatore (`#` e `,`).
  3. **Impara a memoria il blocco `SYS_REFCURSOR`** (`OPEN v_cur FOR v_query; LOOP FETCH ...; EXIT WHEN v_cur%NOTFOUND; ... END LOOP; CLOSE v_cur;`).
  4. Esercitati sui 3 archetipi di SQL Dinamico (*TUTTE le parole in Descrizione*, *TUTTI gli ID della lista*, *ALMENO UNO / per ogni CF*) + 3 procedure/funzioni statiche (*h-index*, *guadagni strutture*, *missioni critiche*).
- **Soglia 30L**: scrivi da zero una funzione SQL Dinamico completa in **≤ 25 minuti**, usando SOLO le 7 funzioni ammesse, 0 `;` dentro `v_query`, 0 bug `SUBSTR` e 0 costrutti vietati.

---

## 3. I 3 Piani di Studio Pronti (Adattivi a Blocchi di Ore)

Totale stimato per passare **da 0 a 30 e lode**: **~35–42 ore effettive di studio attivo** (di cui >60% pratica su tracce reali + simulazioni su carta).

### Piano A — Sprint Intensivo 7 Giorni *(5–6 ore/giorno — emergenza pre-appello)*
| Giorno | Blocchi di Studio | Obiettivo Misurabile |
| :---: | :--- | :--- |
| **G1** | Modulo 1 (2h) + Modulo 2 Algebra base & negazione/self-join (3h) | Lettura schemi + 4 Ex 1 AR svolti. |
| **G2** | Modulo 2 Algebra `×`/doppia diff. & `ℱ` (2.5h) + Modulo 3 SQL `CREATE VIEW` & pattern (3h) | 5 Ex 1 avanzati + 5 Ex 2 SQL in Sandbox. |
| **G3** | Modulo 3 SQL complesso (2h) + Modulo 4 Vincoli & Assertion (3.5h) | 5 Ex 2 SQL + 25 vincoli (6 tracce) classificati e scritti. |
| **G4** | Modulo 5 Ristrutturazione UML & Mapping (4.5h) + Mini-simulazione Prima Parte 2h | Tutti i 9 UML (priorità ai 2 riusati!) + 1 Prima Parte cronometrata (`10-11-2023 A`). |
| **G5** | Modulo 6 Trigger Oracle PL/SQL (5.5h) | 7 trigger reali svolti + verifica linter Anti-AI. |
| **G6** | Modulo 7 PL/SQL, Cursori, Loop `INSTR`/`SUBSTR` & SQL Dinamico (5.5h) | I 3 archetipi SQL Dinamico memorizzati + 6 Ex 6–7 svolti. |
| **G7** | **2 Simulazioni Complete su Carta** (`21-01-2026` 2.5h + `22-06-2026` 4h) + Revisione errori | Correzione con rubrica + Tutor Antigravity + ripasso checklist §5 del Master Report. |

### Piano B — Standard 14 Giorni *(2.5–3 ore/giorno — ritmo consigliato)*
| Giorni | Focus | Output Concreto |
| :---: | :--- | :--- |
| **G1** | Modulo 1 (Modello Relazionale, PK/FK, lettura tracce) | 12 schemi d'esame mappati senza errori. |
| **G2–G3** | Modulo 2 (Algebra Relazionale: operatori → negazione → "TUTTI" → `ℱ` max/anno) | 9 Ex 1 reali svolti con passaggi commentati. |
| **G4–G5** | Modulo 3 (SQL: viste, subquery, aggregazioni, Sandbox) | 11 Ex 2 reali eseguiti e verificati in Sandbox. |
| **G6** | Modulo 4 (Vincoli 4 categorie + Assertion + implicazioni) | Tutti i vincoli di 8 tracce reali svolti. |
| **G7–G8** | Modulo 5 (Ristrutturazione UML + correzioni prof + Mapping) + 1ª Parte a tempo | Tutti i 9 diagrammi UML fatti su carta + 1ª Parte `10-11-2023`. |
| **G9–G10** | Modulo 6 (Trigger Oracle PL/SQL: tutti i 6 pattern) | 9 trigger reali svolti + zero errori linter. |
| **G11–G12** | Modulo 7 (Procedure/Funzioni, Cursori, Loop `INSTR`/`SUBSTR`, SQL Dinamico) | Tutti i 10 Ex 6–7 reali svolti. |
| **G13** | Simulazione completa cronometrata 1 (`09-07-2024` o `15-01-2025`, 2.5h) + revisione errori | Gestione tempi reali (20–25 min/esercizio). |
| **G14** | Simulazione completa cronometrata 2 (`21-01-2026`, 2.5h) + 2ª Parte `22-06-2026` (2h) + ripasso leggero | Pronto da 30 e lode. |

### Piano C — Completo 30 Giorni *(1.5 ore/giorno — apprendimento profondo senza stress)*
- **Settimana 1 (G1–G7)**: Modulo 1 (G1–G2) + Modulo 2 Algebra Relazionale con Eserciziario Milano per extra-drill (G3–G7, convertendo `-`→`\` e `:=`→`←`).
- **Settimana 2 (G8–G14)**: Modulo 3 SQL nella Sandbox (G8–G11) + Modulo 4 Vincoli & Assertion con Lezione 18 completa (G12–G14).
- **Settimana 3 (G15–G21)**: Modulo 5 Ristrutturazione UML + studio `Esercizio correttodalla prof.pdf` + tutti i 9 diagrammi su carta (G15–G18) + Modulo 6 Trigger (G19–G21).
- **Settimana 4 (G22–G30)**: Modulo 6 Trigger complessi (G22–G23) + Modulo 7 PL/SQL & SQL Dinamico (G24–G26) + **4 Simulazioni complete cronometrate su carta** (`19-01-2023`, `09-01-2024`, `21-01-2026`, `22-06-2026`) con revisione sistematica tramite Suite e Tutor Antigravity (G27–G30).

---

## 4. Gestione del Tempo il Giorno dello Scritto

### Strategia per Appello Compatto (`2,5 ore` = 150 minuti, 6 esercizi)
1. **Minuti 0–5 (Lettura & Mappa Schema)**: compila intestazione su **tutti** i fogli, leggi il testo del dominio, segna PK/FK e attributi parziali, individua subito i pattern dei 6 esercizi.
2. **Minuti 5–20 (Ex 03 — Vincoli, 15 min)**: inizia da qui se vuoi scaldare la mano — punti rapidi e sicuri (classifica le 4 categorie + codifica).
3. **Minuti 20–40 (Ex 04/05 — Ristrutturazione UML + Logico, 20 min)**: punti ad altissimo rendimento; disegna pulito, scrivi le motivazioni e i vincoli, controlla la coerenza 1-a-1 con lo schema logico.
4. **Minuti 40–65 (Ex 02 — SQL, 25 min)**: usa `CREATE VIEW` per non incartarti; controlla `GROUP BY` e zero costrutti vietati.
5. **Minuti 65–85 (Ex 01 — Algebra Relazionale, 20 min)**: scrivi a passi `R1 ← ...` con breve commento di una riga per passo; verifica schemi su `\`, `∪`, `∩` e `ρ` dopo `ℱ`.
6. **Minuti 85–110 (Ex 05 — Trigger, 25 min)**: decidi subito `BEFORE` vs `AFTER`, `FOR EACH ROW`, verifica condizioni di errore/aggiornamento.
7. **Minuti 110–135 (Ex 06 — PL/SQL / SQL Dinamico, 25 min)**: applica il template a 5 blocchi con `INSTR`/`SUBSTR` + `SYS_REFCURSOR` + `RTRIM`.
8. **Minuti 135–150 (Audit Finale di Coerenza, 15 min — NON SALTARE MAI!)**: scorri la **Checklist §5 del Master Report** su tutto il compito (nomi colonne, `IS NULL`, tipologie vincoli, coerenza UML↔Logico, `CLOSE cur`, `RETURN`, zero `;` dentro `v_query`).

### Strategia per Appello Sdoppiato (`2h` Prima Parte + `2h` Seconda Parte)
- **Prima Parte (120 min)**: 5 min lettura → 15 min Ex 3 → 25 min Ex 4 → 30 min Ex 2 → 30 min Ex 1 → **15 min audit coerenza**.
- **Seconda Parte (120 min)**: 5 min lettura + verifica box Funzioni Ammesse → 35 min Ex 5 (Trigger 1 / coppia trigger) → 35 min Ex 6 (Trigger 2 / Procedura) → 30 min Ex 7 (SQL Dinamico / Procedura) → **15 min audit coerenza**.
