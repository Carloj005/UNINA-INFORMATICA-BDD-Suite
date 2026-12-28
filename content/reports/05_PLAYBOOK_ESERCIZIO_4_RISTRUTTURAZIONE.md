# Playbook Operativo — Esercizio 4: Ristrutturazione Concettuale e Mapping al Modello Logico

**Corso:** Basi di Dati I (Prof. Mara Sangiovanni — UNINA, DIETI)  
**Peso medio allo scritto:** **6–8 punti** (di cui **4–5 punti** per ristrutturazione, disegno e motivazioni/vincoli, e **2–3 punti** per lo schema logico).  
**Regola d'oro del corso (Lezione 9, slide 20–21):**
> **«L'importante è motivare l'approccio ed esplicitare tutti i vincoli!»**

---

## 1. Regole Fondamentali: Concettuale vs Ristrutturato vs Logico

La progettazione di una base di dati si articola in passaggi netti (Lez. 3, 6, 8, 9, 11):

1. **Progettazione Concettuale** → produce lo *Schema Concettuale* (UML Class Diagram o ER/EER), indipendente dal modello logico e dal DBMS.
2. **Progettazione Logica — Fase 1 (Ristrutturazione)** → trasforma lo Schema Concettuale in **Schema Concettuale Ristrutturato** (compatibile con il modello relazionale "piatto" e ottimizzato per gli accessi).
3. **Progettazione Logica — Fase 2 (Mapping)** → traduce lo Schema Concettuale Ristrutturato nello **Schema Logico Relazionale + Vincoli**.

### 1.1 Regole Tassative da NON Violare Mai

| Regola | Cosa fare / Cosa evitare | Motivo ufficiale del corso |
|---|---|---|
| **MAI ID artificiali nella concettuale** | Non inserire `ID_Sala`, `ID_Film`, `ID_Corso` nello schema concettuale. Usare solo identificativi naturali (es. `CodiceFiscale`, `Matricola`, `ISBN`, `ORCID`). | *Lez. 10, slide 7*: «**NON BISOGNA MAI METTERE CHIAVI SURROGATE NEL MODELLO CONCETTUALE. LE CHIAVI SURROGATE VANNO SOLO NEL MODELLO RISTRUTTURATO**». |
| **Chiavi surrogate SOLO al Passo 4** | Introdurre un `id_*` numerico **solo nella ristrutturazione (Passo 4)** e **solo se necessario** (chiave naturale assente, composta/lunga come `(Nome, Anno)` su `CORSO`, o coppie ripetibili nel tempo). | *Lez. 10, slide 7; Lez. 11, slide 7*: evita stringhe lunghe o chiavi composte scomode da indicizzare e migrare come FK. |
| **Specializzazioni solo se motivate** | Creare sottoclassi solo se hanno **attributi o associazioni diverse** (non `auto` → `auto_rossa`, `auto_blu`). Viceversa, usarle quando le associazioni differiscono (es. `Biglietto` online collegato a `Cliente` vs botteghino). | *Lez. 5, slide 12 e 15*; correzione su `Esercizio_Cinema`. |
| **UML vs ER su composti e deboli** | In **UML** non esistono attributi composti (si modellano come classi collegate) né la notazione grafica di entità debole (che esiste solo in **ER**: doppio rettangolo, doppio rombo, doppia linea, chiave parziale tratteggiata). | *Lez. 3, slide 24, 33; Lez. 4, slide 41; Lez. 8, slide 25*. |
| **Association Class solo su `*` — `*`** | In UML una classe di associazione ha senso solo su associazioni molti-a-molti. | *Appunti del corso (§2.4)*. |
| **Unioni / Categorie (EER)** | Fuori programma (*Lez. 5, slide 16; Lez. 9, slide 24*). Non usarle mai. | Esplicitamente escluse dalla docente. |

### 1.2 La Trappola Critica: Inversione delle Cardinalità UML vs ER (Lezione 4, slide 20–21, 28)

Un errore di lettura delle molteplicità **«porta ad errori a cascata fino al diagramma fisico»** (Lez. 4, slide 20–21).

- **Procedura della docente per leggere UML**:
  1. Fissa una singola istanza della classe `A` e leggi la molteplicità scritta **accanto alla classe `B`** (con il ruolo lato `B`).
  2. Poi fai l'inverso: fissa una singola istanza di `B` e leggi la molteplicità scritta **accanto ad `A`**.
  3. Convenzioni UML: `*` equivale a `0..*`; `1` equivale a `1..1`.
- **Inversione con ER**: in **ER** la coppia `(min, max)` sta **accanto all'entità di partenza**, quindi i lati risultano **invertiti** rispetto a UML.

| Tipo | Diagramma UML (molteplicità sul lato opposto) | Diagramma ER equivalente (coppia sul lato di partenza) | Lettura semantica |
|---|---|---|---|
| **1:1** | `Ordine` `1` — *Vendita* — `0..1` `Fattura` | `Ordine` — `(0,1)` — `<V>` — `(1,1)` — `Fattura` | Un ordine ha 0 o 1 fattura; una fattura appartiene esattamente a 1 ordine. |
| **1:N** | `Persona` `*` — *Residenza* — `1` `Città` | `Persona` — `(1,1)` — `<R>` — `(0,N)` — `Città` | Una persona risiede in esattamente 1 città; una città ha da 0 a N residenti. |
| **M:N** | `Turista` `1..*` — *Prenotazione* — `0..*` `Viaggio` | `Turista` — `(0,N)` — `<P>` — `(1,N)` — `Viaggio` | Un turista prenota da 0 a N viaggi; un viaggio ha da 1 a N turisti. |

---

## 2. I 6 Passi Ufficiali di Ristrutturazione (Lezioni 9 e 10)

Nelle slide ufficiali della Prof. Sangiovanni (Lez. 9 slide 8, Lez. 10 slide 6, Lez. 11 slide 7), la ristrutturazione si esegue in **6 passi ordinati** (i primi 4 adattano lo schema al modello relazionale piatto; i passi 5 e 6 ottimizzano ridondanze e accessi).

> **Nota operativa per lo scritto:** segui sempre questi 6 passi come scaletta della tua risposta testuale. Anche quando un passo non si applica (es. *«Passo 1 e Passo 2: non presenti attributi strutturati né multivalore nel diagramma»*), scrivilo in una riga: dimostra metodo completo.

### Passo 1 — Eliminazione degli Attributi Strutturati / Composti (Lez. 9, slide 9–10)
Esempio del corso: `PERSONA(CF, NOME, RESIDENZA(VIA, CAP, NUMERO))`. **Tre strategie**:
1. **Nuova classe collegata `1:1`** (es. `RESIDENZA(VIA, CAP, NUMERO)`): adatta se si accede raramente insieme a persona e residenza e si vuole contenere la dimensione dell'entità.
2. **Accorpamento dei sotto-attributi nella classe originaria** (`PERSONA(CF, NOME, VIA, numero, cap)`): adatta se si recuperano frequentemente tutte le informazioni insieme.
3. **Stringa unica atomica** (`Residenza: String`, es. `"Via Cintia, 2, 80126"`): adatta se non serve interrogare/filtrare sui singoli sottocampi.
- **Criterio di scelta**: *«La soluzione migliore dipende da quali sono le operazioni da fare sui dati»*.

### Passo 2 — Eliminazione degli Attributi Multivalore (Lez. 9, slide 11)
Esempio del corso: `dipartimento(cod_dip, {sedi})`. **Tre strategie**:
1. **Nuova classe in associazione `1` — `*`** (es. `dipartimento 1 — * sede`): soluzione generale e pulita quando il numero di valori non è fisso o serve interrogare i singoli elementi.
2. **Più attributi numerati nella stessa classe** (`sede_1`, `sede_2`): **solo** quando la molteplicità massima è molto bassa e fissata nel tempo.
3. **Stringa unica concatenata** (`sedi: String`, es. `"Sede1,Sede2"`): solo se non si deve interrogare sui singoli valori.

### Passo 3 — Eliminazione delle Generalizzazioni / Gerarchie (Lez. 9, slide 12–21)

È il cuore dell'Esercizio 4: **compare in tutti e 9 i diagrammi UML d'esame**.

> **⚠️ DETTAGLIO CRUCIALE DEGLI ESAMI REALI:** nei diagrammi d'esame stampati, quasi mai compare l'etichetta `{totale/disgiunta}` o `{parziale/disgiunta}` sulla gerarchia! Prima di scegliere la strategia, **devi dichiarare esplicitamente la tua assunzione semantica sul dominio** (es. *«Assumo la gerarchia totale e disgiunta perché...»* oppure *«parziale e disgiunta perché...»*) e poi applicare una strategia coerente con essa.

#### Tabella Decisionale Esatta delle 3 Strategie

| Tipo di gerarchia | **Strategia 1** *(Accorpamento verso il basso: padre → figlie)* | **Strategia 2** *(Accorpamento verso l'alto: figlie → padre)* | **Strategia 3** *(Sostituzione con associazioni `1` — `0..1`)* |
|---|---|---|---|
| **`{totale / disgiunta}`** | **AMMESSA** (unica configurazione consentita!). Elimina padre, porta attributi/PK/associazioni nelle figlie. | **AMMESSA** — enum a **2 valori** (es. `{Folder, File}`) + vincoli totalità, disgiunzione e coerenza `NULL`/associazioni. | **AMMESSA** — associazioni `1`—`0..1` + vincoli di **totalità** e **disgiunzione**. |
| **`{parziale / disgiunta}`** | **⛔ VIETATA TASSATIVAMENTE!** Costringerebbe istanze generiche (es. un bambino su `Persona`) ad appartenere a una sottoclasse. | **AMMESSA** — enum a **3 valori** (es. `{HW, SW, nessuna}`) + vincoli di coerenza `NULL`/associazioni per ciascun valore. | **AMMESSA** — associazioni `1`—`0..1` + solo vincolo di **disgiunzione** (al più una sottoclasse). |
| **`{totale / overlapping}`** | **⛔ VIETATA TASSATIVAMENTE!** Causerebbe duplicazione delle istanze presenti in più sottoclassi. | **AMMESSA** — enum con combinazioni (es. `{A, B, AB}`) + vincoli di coerenza `NULL`/associazioni. | **AMMESSA** — associazioni `1`—`0..1` + solo vincolo di **totalità** (almeno una sottoclasse). |
| **`{parziale / overlapping}`** | **⛔ VIETATA TASSATIVAMENTE!** (Doppio errore: forzatura + duplicazione). | **AMMESSA** — enum a **4 valori** (es. `{Studente, Lavoratore, StudenteLavoratore, Nessuno}`) + vincoli per ogni combinazione. | **AMMESSA** — associazioni `1`—`0..1` (nessun vincolo extra di totalità/disgiunzione). |

#### Regole Operative Dettagliate delle 3 Strategie

1. **Strategia 1 — Accorpamento della classe generale sulle specializzate (*verso il basso*)**:
   - **Applicabile SOLO su `{totale/disgiunta}`**.
   - Si copiano tutti gli attributi e l'identificatore del padre dentro **ciascuna** sottoclasse, poi si elimina il padre.
   - **Associazioni del padre**: si **sdoppiano** su tutte le sottoclassi **lasciando SEMPRE invariate le cardinalità**!
     - *Esempio delle slide (Lez. 9, slide 13–14)*: `ELEMENTO` con `UTENTE *—* ELEMENTO (Usa)` e `FOLDER 1—* ELEMENTO (Contiene)` diventa `UTENTE *—* FOLDER (usa)`, `UTENTE *—* FILE (usa)`, `FOLDER 1—* FILE (contiene)` e ricorsiva `FOLDER 1—* FOLDER (contiene)`.
   - *Attenzione*: se il padre ha molte associazioni o se una classe terza punta al padre (es. `Prestito` su `Esemplare`, o `Commento` su `Action`), sdoppiare le associazioni può richiedere un vincolo di mutua esclusività (es. un commento è legato o a un `Post` o a un `Comment`, non a entrambi). Valuta se in quel caso sia più pulita la Strategia 2 o 3!

2. **Strategia 2 — Accorpamento delle classi specializzate sulla generale (*verso l'alto*)**:
   - Si spostano nel padre tutti gli attributi e le associazioni delle figlie, disambiguando eventuali omonimie (es. `Dimensione` → `DimensioneFolder` e `DimensioneFile`), e si eliminano le figlie.
   - Tutti gli attributi importati dalle figlie diventano opzionali **`[0..1]` (nullable)** e le molteplicità delle associazioni importate vanno adattate (es. lato opzionale `0..*` o `0..1`).
   - **OBBLIGATORIO introdurre un attributo discriminante `Tipo` (`<<enum>>`)** con valori coerenti al tipo di gerarchia (2 valori se totale/disgiunta, 3 se parziale/disgiunta, 4 se parziale/overlapping).
   - **OBBLIGATORIO esplicitare TUTTI i vincoli** (Lez. 9, slide 16–17):
     - Totalità e disgiunzione (garantite dall'enum `NOT NULL` su 2 valori);
     - Coerenza degli attributi (`Se Tipo = 'X' allora gli attributi specifici di X sono valorizzati [se totali] e quelli delle altre sottoclassi devono essere NULL`);
     - Coerenza delle associazioni (`Se Tipo = 'File' non può partecipare all'associazione Contiene come contenitore`).
   - *Quando conviene*: quando le sottoclassi hanno **pochi attributi specifici** (es. `Menu` ← `Menu_fisso` ha solo `Prezzo`; `Action` ← `Post`/`comment` ha solo `order`; `Elemento` ← `Album`/`Picture` ha solo `pathname`) o quando molte associazioni insistono sul padre.
   - *Svantaggio (Lez. 9, slide 20)*: se le sottoclassi hanno molti attributi diversi, si accumulano molti `NULL` e molti vincoli.

3. **Strategia 3 — Sostituzione della generalizzazione con associazioni `1` — `0..1`**:
   - Si mantengono sia la classe padre sia tutte le figlie; le frecce di generalizzazione vengono sostituite da associazioni **1:1 parziali**: molteplicità **`1`** lato padre e **`0..1`** lato ciascuna figlia (identiche per tutti e 4 i tipi di gerarchia!).
   - Le figlie vengono identificate esternamente dal padre (nel modello logico la PK del padre migra nelle figlie come PK e FK).
   - **OBBLIGATORIO esplicitare i vincoli di totalità e/o disgiunzione** in base alla natura della gerarchia (es. per `{totale/disgiunta}`: *"Ogni istanza del padre deve essere associata ad esattamente una istanza tra le sottoclassi, mai nessuna e mai più di una"*).
   - *Quando conviene*: quando sia il padre sia le figlie hanno **molti attributi e associazioni distinte** (es. `ArticoloFisico` ← `HW`/`SW` in `21-01-2026`, oppure `Attività` ← `Laurea`/`Tirocinio`/`Insegnamento` in `09-07-2024`, oppure `Struttura`/`Accertamento` in `09-01-2024`) e si vogliono evitare sia la proliferazione di `NULL` (Strat. 2) sia lo sdoppiamento eccessivo di associazioni (Strat. 1).
   - *Svantaggio (Lez. 9, slide 20)*: moltiplica tabelle e `JOIN` (*«approccio più debole»*).
   - *Gerarchie multi-livello*: è lecito usare **strategie diverse sui vari livelli o sulle diverse gerarchie** dello stesso diagramma (Lez. 9, slide 21).

### Passo 4 — Scelta degli Identificatori Primari (PK) e Chiavi Surrogate (Lez. 10, slide 7)
Criteri ufficiali di selezione della chiave primaria tra le chiavi candidate:
1. **Mai `NULL`** (attributi parziali esclusi).
2. **Minor numero di attributi** (chiave semplice preferita a composta).
3. **Dimensione / economicità** di memoria e indicizzazione (es. `Matricola` 10 char preferita a `Cod_fisc` 16 char).
4. **Frequenza d'uso nelle interrogazioni**.
5. **Identificatore interno preferito a uno esterno**.

**Introduzione di chiave surrogata** (es. `id_corso` per `CORSO(Nome, Anno, CFU)`): consentita **esclusivamente in questo passo** e **solo se necessario** — cioè quando:
- la classe non ha nessun attributo naturalmente univoco (es. `Elemento`, `Menu`, `Action`, `Attività`, `Deposito`, `TipoArticolo`), oppure
- l'identificatore naturale è una stringa lunga / composta poco pratica da propagare come FK, oppure
- una classe di associazione può ripetersi nel tempo per la stessa coppia di entità (es. stesso paziente ricoverato più volte nella stessa struttura → aggiungere `DataInizio` alla PK oppure introdurre `CodiceRicovero` surrogato, cfr. `Esercizi Bdd.pdf` p. 11).

### Passo 5 — Analisi delle Ridondanze (Lez. 10, slide 8–11 e 14–22)
Una **ridondanza** è un dato derivabile da altri dati già presenti nello schema. **Non è automaticamente un errore**: va valutato il trade-off tra risparmio in lettura e costo di memoria + aggiornamento in scrittura.

**Le 4 categorie di ridondanze:**
1. **Attributo derivabile nella stessa entità**: es. `FATTURA.IMPORTO_NETTO = IMPONIBILE - IVA`, oppure `Età` da `DataNascita` (normalmente rimosso).
2. **Attributo derivabile da altre entità/aggregazioni**: es. `ACQUISTO.IMPORTO_TOTALE` o `CARRIERA(NumEsamiDati, Media_30, ...)`.
3. **Attributo derivabile dal conteggio di occorrenze**: es. `CITTA.NUMERO_ABITANTI` dal conteggio di `residenza`; nei compiti d'esame: **`ARTICOLO.NUM_AUTORI`** (`27-04-2023`, `23-04-2024`) derivabile dal conteggio dell'associazione `AUTORE — ARTICOLO`.
4. **Associazioni derivabili in cicli / triangoli**:
   - *Esempio ridondante*: `STUDENTE — frequenza — CORSO — insegnamento — PROFESSORE` + arco diretto `istruzione(STUDENTE, PROFESSORE)` → `istruzione` è eliminabile.
   - *⚠️ NON ogni ciclo è ridondante!* Se l'arco diretto fosse `è tesista di`, porta un'informazione semantica distinta e **NON va eliminato** (Lez. 10, slide 10).
   - *Verifica obbligatoria sui cicli d'esame*:
     - **`Venditore – TipoArticolo – ArticoloFisico – Deposito – HW`** (`21-01-2026`):
       - Ciclo `Venditore – TipoArticolo – ArticoloFisico`: `TipoArticolo` può avere `0..*` `ArticoloFisico`, quindi un venditore può avere a catalogo un `TipoArticolo` anche quando ha 0 esemplari fisici in magazzino → **NON necessariamente ridondante** (spiegarlo esplicitamente!). Se invece si assume che un venditore tratti solo i tipi di cui possiede almeno un esemplare, l'arco `Venditore–TipoArticolo` diventa derivabile.
       - Ciclo `Venditore – Deposito – HW – ArticoloFisico`: per gli articoli `HW`, il `Venditore` è raggiungibile anche tramite `HW → Deposito → Venditore`, ma per gli articoli `SW` (che non stanno in `Deposito`) l'arco `Venditore – ArticoloFisico` resta **indispensabile**! Va però esplicitato il **vincolo interrelazionale**: il `Deposito` che ospita un `HW` deve appartenere allo stesso `Venditore` che gestisce quell'`HW`.
     - **`Elemento – Album – Categoria – Keywords – Picture`** (`10-11-2023 A/C`, `22-06-2026`): il ciclo `Album – Elemento(Picture) – Keywords – Categoria – Album` **NON è ridondante**, perché un `Album` può essere vuoto (`0..*`) o contenere `Picture` con `0..*` `Keywords`, mentre ogni `Album` ha esattamente `1` propria `Categoria`.

**Metodo quantitativo degli accessi (`1S = 2L`, Lez. 10, slide 14–22):**
- Si usano 3 tavole: **Tavola dei volumi**, **Tavola delle operazioni** (`I` interattiva / `B` batch, frequenza), **Tavola degli accessi** (`L` lettura / `S` scrittura) con convenzione di costo **`1 scrittura (S) = 2 letture (L)`**.
- *Esempio ufficiale (`Persona – Risiede – Città`, `numero_di_abitanti`)*: 200 città, 1.000.000 persone (5.000/città); OP1 inserimento persona 500/gg, OP2 stampa città con abitanti 2/gg.
  - **Con ridondanza**: OP1 = $(3S + 1L) \times 500 = 3.500$ accessi/gg; OP2 = $2$ accessi/gg; memoria = $800\text{ B} \approx 1\text{ KB}$. Totale: **3.500 accessi/gg**.
  - **Senza ridondanza**: OP1 = $2S \times 500 = 2.000$ accessi/gg; OP2 = $5.000L \times 2 = 10.000$ accessi/gg. Totale: **12.000 accessi/gg**.
  - Conclusione: mantenere la ridondanza quando le letture di ricalcolo superano ampiamente le scritture di aggiornamento (es. per `NUM_AUTORI` si può motivare l'eliminazione perché un articolo ha pochi autori e il conteggio è rapido, oppure il mantenimento se la lettura del numero di autori è molto frequente rispetto agli inserimenti, aggiungendo il vincolo di aggiornamento).

### Passo 6 — Partizionamento e Accorpamento (Lez. 10, slide 12–13)
- **Principio**: separare attributi acceduti da operazioni diverse (**partizionamento verticale**, es. `Impiegato` → `Anagrafica` + `Retribuzione`) e raggruppare concetti sempre acceduti insieme (**accorpamento**, es. `UTENTE 1 — 0..1 PROFILO`: meno JOIN ma rischio campi `NULL`).
- **Partizionamento di associazioni**: separare dati correnti da storico (es. `COMPOSIZIONE` attuale vs `COMPOSIZIONE PASSATA`), anche introducendo ridondanza controllata.

---

## 3. Frasi di Motivazione Pronte all'Uso per lo Scritto

Poiché motivazioni e vincoli valgono oltre la metà dei punti dell'esercizio, usa formule asciutte, tecniche e inequivocabili:

- **Assunzione sulla gerarchia (quando l'etichetta manca nel disegno):**
  > *«Nel diagramma non sono esplicitati i vincoli della gerarchia `<Padre>` ← (`<Figlio1>`, `<Figlio2>`). Dal dominio assumo che sia **totale e disgiunta** (oppure **parziale e disgiunta**), in quanto ogni `<Padre>` è necessariamente di tipo `<Figlio1>` oppure `<Figlio2>` e mai di entrambi contemporaneamente.»*
- **Scelta Strategia 1 (verso il basso — SOLO se totale e disgiunta):**
  > *«Essendo la gerarchia **totale e disgiunta**, adotto la **Strategia 1 (accorpamento del padre nelle figlie)** per evitare valori `NULL` e tabelle aggiuntive. Gli attributi e l'identificatore di `<Padre>` vengono copiati in `<Figlio1>` e `<Figlio2>`, e le associazioni collegate a `<Padre>` vengono sdoppiate sulle sottoclassi mantenendo invariate le cardinalità.»*
- **Scelta Strategia 2 (verso l'alto):**
  > *«Adotto la **Strategia 2 (accorpamento delle sottoclassi nella superclasse `<Padre>`)** perché le sottoclassi possiedono pochi attributi specifici (oppure perché la gerarchia è parziale/overlapping e/o molte associazioni insistono sul padre). Introduco l'attributo discriminante `Tipo` (`<<enum>>` con valori `{...}`, `NOT NULL`) e rendo opzionali `[0..1]` gli attributi importati. **Vincoli espliciti**: (1) se `Tipo = 'A'`, allora gli attributi specifici di `A` sono valorizzati e quelli di `B` devono essere `NULL`; (2) se `Tipo = 'B'`, vale il viceversa; (3) le associazioni specifiche di `A` sono consentite solo quando `Tipo = 'A'`.»*
- **Scelta Strategia 3 (associazioni `1` — `0..1`):**
  > *«Adotto la **Strategia 3 (sostituzione della gerarchia con associazioni `1` lato padre — `0..1` lato figlie)** perché le sottoclassi hanno attributi e associazioni distintive rilevanti e l'accorpamento verso l'alto produrrebbe troppi `NULL` (mentre la Strategia 1 è vietata perché parziale / comporterebbe eccessivo sdoppiamento di associazioni). **Vincoli espliciti**: ogni istanza di `<Padre>` deve essere associata ad [esattamente una / al più una / almeno una] istanza tra `<Figlio1>` e `<Figlio2>`.»*
- **Scelta PK / Chiave surrogata (Passo 4):**
  > *«Per la classe `<Classe>` non esiste un attributo identificativo naturale semplice e compatto (oppure: la chiave naturale composta sarebbe onerosa da propagare come FK); introduco pertanto in questa fase di ristrutturazione la chiave surrogata `Id<Classe>` (numerica, `NOT NULL`, unica).»*
- **Analisi ridondanza (Passo 5):**
  > *«L'attributo `<Attr>` è derivabile tramite conteggio/aggregazione sull'associazione `<Assoc>`. Lo elimino per evitare costi di aggiornamento e anomalie di inconsistenza in scrittura [oppure: lo mantengo poiché, a fronte di frequenti letture e rare scritture, risparmia numerosi accessi di ricalcolo (`1S = 2L`), imponendo il vincolo che venga aggiornato ad ogni modifica dell'associazione].»*
  > *«Nel ciclo `<A>–<B>–<C>`, l'arco `<A>–<C>` **non** è ridondante perché modella un'informazione semanticamente distinta (oppure è necessario quando l'associazione intermedia ha molteplicità minima `0`); aggiungo però il vincolo interrelazionale di coerenza tra i percorsi.»*

---

## 4. Mapping al Modello Logico Relazionale (Lezione 8)

Prerequisito: lo schema concettuale è stato ristrutturato (nessuna gerarchia, nessun attributo composto o multivalore).

### 4.1 Le 3 Fasi del Mapping e la Tabella delle Regole Esatte

1. **Codifica delle classi**: ogni classe `A` diventa una relazione `A(A1, ..., Ak)`.
2. **Primary Key**: per ogni relazione si sottolinea la PK scelta al Passo 4.
3. **Codifica delle associazioni**:

| Tipo di associazione (in UML) | Regola ESATTA di mapping | Esempio e Note anti-errore |
|---|---|---|
| **M:N** (`*` — `*`) | **OBBLIGATORIA tabella ponte** con le PK delle due entità (entrambe FK; insieme formano la PK della ponte) + eventuali attributi della classe di associazione. | `SEGUE(`<u><u>`Matricola`</u></u>`, `<u><u>`NomeCorso`</u></u>`, `<u><u>`Anno`</u></u>`)`. Se la stessa coppia può ripetersi nel tempo (es. più prestiti/ricoveri), includere `DataInizio` nella PK o usare PK surrogata (es. `CodicePrestito`, `CodiceRicovero`). |
| **1:N** (`1` — `*`) | **NON simmetrica**: individua il **lato forte (`1`)** e il **lato debole (`*`)**. **Migra la PK del lato forte (`1`) come FK dentro la tabella del lato debole (`*`)**. | `DIPARTIMENTO 1 — * IMPIEGATO` → `NumDipartimento` migra in `IMPIEGATO`. **⛔ MAI creare tabella ponte per una 1:N** (*Lez. 8, slide 15*: «non va bene!!!»). **⛔ MAI migrare `*` dentro `1`**. |
| **1:1 totale** (`1` — `1`) | 4 opzioni: (A) PK di `A` in `B`; (B) PK di `B` in `A`; (C) accorpare in un'unica tabella; (D) entrambe le FK. | Scegliere in base agli accessi; in caso di corrispondenza stretta la FK migrata può fungere anche da PK. |
| **1:1 parziale** (`1` — `0..1`) | Il **lato totale (`1`) è il lato forte**: **migra la PK del lato `1` dentro la tabella del lato parziale (`0..1`)**. | `UTENTE 1 — 0..1 PROFILO` → `Email` migra in `PROFILO` (evita FK nulle in `UTENTE`). Vale identicamente per le associazioni `1 — 0..1` generate dalla **Strategia 3**: la PK del padre migra nelle figlie come **PK + FK**. |
| **Ricorsiva 1:N** (`0..1` — `*` o `1` — `*`) | **"Srotolamento"**: immagina due copie della classe e **migra la PK del lato `1`/`0..1` dentro la stessa tabella**, rinominandola secondo il ruolo. | `Categoria(`<u>`IdCat`</u>`, Nome, `<u><u>`IdSupCat`</u></u>`)` con `IdSupCat → Categoria.IdCat` (nullable perché `0..1`). |
| **Ricorsiva N:M** (`*` — `*`) | **Tabella ponte** con due copie rinominate della PK dell'entità, entrambe FK verso la stessa tabella e insieme PK della ponte. | `Amicizia(`<u><u>`User1`</u></u>`, `<u><u>`User2`</u></u>`)`; `Citazione(`<u><u>`DOI_Cita`</u></u>`, `<u><u>`DOI_Citato`</u></u>`)`. |
| **Association Class** | Come una **M:N**: tabella ponte contenente le due FK + gli attributi della classe di associazione. Se l'Association Class partecipa a sua volta ad altre associazioni (es. `Ricovero` in `09-01-2024`), la sua PK migra in esse come una normale entità! | `Prestito(`<u>`CodicePrestito`</u>`, `<u><u>`CF`</u></u>`, `<u><u>`IdEsemplare`</u></u>`, DataPrestito, DataScadenza)` (qui la traccia fornisce già `CodicePrestito` come PK della classe di associazione). |
| **N-aria** | Prima si **reifica** in una classe centrale con associazioni binarie, poi si applicano le regole binarie. | *Lez. 8, slide 22–23*. |
| **Entità debole (ER)** | Equivale in UML a `1` — `0..*`: migra PK dell'entità forte nella debole; PK della debole = `(PK_forte, chiave_parziale)`. | `Persona_a_carico(`<u><u>`CodFisc`</u></u>`, `<u>`Nome`</u>`, DataN)`. |
| **Composizione (UML)** | Nel logico si mappa secondo molteplicità; nel fisico (DDL) si traduce con **`ON DELETE CASCADE`**. | *Lez. 5, slide 9; Lez. 11*. |

### 4.2 Notazione Ufficiale dello Schema Logico (Lez. 8 e Lez. 11)
Usa **sempre** una notazione chiara e coerente tra le due usate dalla professoressa:
1. **Primary Key (PK)**: **sottolineatura singola** (`STUDENTE(`<u>`Matricola`</u>`, Nome, Cognome)`).
2. **Foreign Key (FK)**:
   - **Sottolineatura doppia** sugli attributi FK (`Impiegato(`<u>`CodFiscale`</u>`, Nome, `<u><u>`IdDip`</u></u>`)`), **oppure**
   - **Elenco esplicito con frecce** subito sotto le tabelle (*Lez. 11, slide 8 — consigliatissimo perché elimina ogni ambiguità su carta!*):
     ```text
     Impiegato(CodFiscale, Nome, IdDip)    -- PK: CodFiscale
     FK: Impiegato.IdDip → Dipartimento.IdDip
     FK composta: (NomeFondista, CognomeFondista) → (FONDISTA.Nome, FONDISTA.Cognome)
     ```
3. **Vincoli espliciti a parte**: elenca sotto lo schema logico i vincoli `NOT NULL`, `UNIQUE` e tutti i **vincoli derivati dalla ristrutturazione** (totalità, disgiunzione, coerenza `NULL`/associazioni, coerenza cicli). *(Ricorda: nel Dizionario dei Vincoli del progetto non vanno le FK già presenti nel diagramma UML, ma va sempre specificato il **Tipo del vincolo**: di dominio / di n-pla / intrarelazionale / interrelazionale — Lez. 10, slide 26–27).*

---

## 5. Catalogo Completo dei 9 Diagrammi UML Usciti negli Esami (2022–2026)

In tutte le prove 2022–2026 con Esercizio 4/5 di ristrutturazione sono usciti **9 diagrammi distinti**. **Due diagrammi sono stati riutilizzati identici in più appelli** (evidenziati con ★).

### 1. Biblioteca: `Libro / Esemplare / Utente / Prestito / LogEsemplareDigitale`
- **Appello:** `19-01-2023` (Ex 4, 8 pt)
- **Struttura chiave:** `Esemplare` (senza attributi!) ← (`EsemplareDigitale(NumeroMaxCopie)`, `EsemplareCartaceo(CodiceBarre, Collocazione)`); `Libro(ISBN, Titolo)` `1`—`1..*` `Esemplare`; `Utente(CF)` `0..*`—`0..*` `Esemplare` con Association Class `Prestito(CodicePrestito, DataPrestito, DataScadenza)`; `Utente` `0..*`—`0..*` `EsemplareDigitale` con Association Class `LogEsemplareDigitale(TimestampAccesso)`.
- **Trappole:** `Esemplare` non ha PK (e nemmeno `EsemplareDigitale`!); se usi Strat. 1 su `Esemplare`, l'Association Class `Prestito` si sdoppia in due tabelle (`PrestitoCartaceo` e `PrestitoDigitale`).
- **Strategia consigliata:**
  - **Opzione A (più pulita — Strategia 2 su `Esemplare`)**: `Esemplare` accorpa le figlie con PK surrogata `IdEsemplare`, discriminante `Tipo {Cartaceo, Digitale}` `NOT NULL`, attributi opzionali `CodiceBarre [0..1]`, `Collocazione [0..1]`, `NumeroMaxCopie [0..1]`. `Prestito` resta una sola tabella verso `Esemplare`, mentre `LogEsemplareDigitale` punta a `Esemplare` con vincolo esplicito che l'esemplare referenziato abbia `Tipo = 'Digitale'`. Vincoli di coerenza `NULL` su `CodiceBarre/Collocazione` vs `NumeroMaxCopie`.
  - **Opzione B (Strategia 3 su `Esemplare`)**: `Esemplare(IdEsemplare, ISBN)` + figlie `1`—`0..1` con `IdEsemplare` PK/FK e vincoli di totalità e disgiunzione. `Prestito` resta su `Esemplare` e `LogEsemplareDigitale` resta direttamente su `EsemplareDigitale`!
- **Schema logico essenziale (con Opzione B):**
  - `Libro(`<u>`ISBN`</u>`, Titolo)`
  - `Esemplare(`<u>`IdEsemplare`</u>`, ISBN)` — `ISBN → Libro.ISBN`
  - `EsemplareDigitale(`<u>`IdEsemplare`</u>`, NumeroMaxCopie)` — `IdEsemplare → Esemplare.IdEsemplare`
  - `EsemplareCartaceo(`<u>`IdEsemplare`</u>`, CodiceBarre, Collocazione)` — `CodiceBarre UNIQUE`, `IdEsemplare → Esemplare.IdEsemplare`
  - `Utente(`<u>`CF`</u>`)`
  - `Prestito(`<u>`CodicePrestito`</u>`, CF, IdEsemplare, DataPrestito, DataScadenza)` — `CF → Utente.CF`, `IdEsemplare → Esemplare.IdEsemplare`
  - `LogEsemplareDigitale(`<u>`CF, IdEsemplare, TimestampAccesso`</u>`)` — `CF → Utente.CF`, `IdEsemplare → EsemplareDigitale.IdEsemplare`

### 2. ★ RIUSATO 2 VOLTE — Articoli Scientifici: `AUTORE / ARTICOLO / RIVISTA / CONFERENZA`
- **Appelli:** **`27-04-2023`** (Ex 4, 6 pt) **e identico in `23-04-2024`** (Ex 5, 6 pt)!
- **Struttura chiave:** `AUTORE(ORCID, NOME)` `*`—`*` `ARTICOLO(DOI, TITOLO, NUM_AUTORI)`; ricorsiva `*`—`*` `cita`/`citato` su `ARTICOLO`; gerarchia `ARTICOLO` ← (`RIVISTA(ISSN, NOME)`, `CONFERENZA(NOME, LOCATION)`).
- **Trappole:**
  1. **Attributo derivato/ridondante `NUM_AUTORI`** (Passo 5!): è il conteggio delle occorrenze dell'associazione `AUTORE — ARTICOLO`! Va obbligatoriamente discusso (eliminarlo motivando il risparmio in scrittura/coerenza, oppure mantenerlo motivando le frequenti letture con vincolo di aggiornamento).
  2. **Omonimia di `NOME`** in `RIVISTA` e `CONFERENZA` (se si usa Strat. 2, rinominare es. `NomeRivista` / `NomeConferenza` o unificare `NomeSede`).
  3. **Associazione ricorsiva M:N `cita`/`citato`** su `ARTICOLO`: se usi Strategia 1 verso il basso, la ricorsiva e `AUTORE—ARTICOLO` si sdoppiano in 4 combinazioni (`Rivista→Rivista`, `Rivista→Conferenza`, `Conferenza→Rivista`, `Conferenza→Conferenza`) → **disastro!**
- **Strategia consigliata:** **Strategia 2** (accorpamento su `ARTICOLO` assumendo gerarchia totale/disgiunta: pochissimi attributi, `TipoPubblicazione {Rivista, Conferenza}`, `ISSN [0..1]`, `NomeSede` o `NomeRivista [0..1]`/`NomeConferenza [0..1]`, `Location [0..1]`, con vincoli `NULL`/`NOT NULL` in base al tipo) **oppure Strategia 3** (se si vogliono evitare `NULL`, con associazioni `1`—`0..1` e vincoli totalità/disgiunzione). **Evitare Strat. 1** proprio per non esplodere la ricorsiva `cita/citato`!
- **Schema logico essenziale (con Strat. 2, rimuovendo `NUM_AUTORI`):**
  - `AUTORE(`<u>`ORCID`</u>`, NOME)`
  - `ARTICOLO(`<u>`DOI`</u>`, TITOLO, TipoPubblicazione, ISSN, NomeRivista, NomeConferenza, Location)` + vincoli su `TipoPubblicazione`
  - `SCRIVE(`<u>`ORCID, DOI`</u>`)` — `ORCID → AUTORE.ORCID`, `DOI → ARTICOLO.DOI`
  - `CITAZIONE(`<u>`DOI_Cita, DOI_Citato`</u>`)` — `DOI_Cita → ARTICOLO.DOI`, `DOI_Citato → ARTICOLO.DOI`

### 3. Meta-modello UML: `Attributo / Classe / Associazione / ClasseAssociazione`
- **Appello:** `14-06-2023` (Ex 4, 6 pt)
- **Struttura chiave:** `Classe(nome, descrizione)` ← (`ClasseAssociazione`, nessun attributo!); `Attributo(nome, tipo, cardinalita)` `0..*`—`1` `Classe`; ricorsiva `Classe` (`spec 0..1` / `sup 0..*`); `Classe` `1..*`—`0..*` `Associazione(Nome, Grado, descrizione)`; `ClasseAssociazione` `0..1`—`1` `Associazione`.
- **Trappole:**
  1. La sottoclasse `ClasseAssociazione` **è una singola sottoclasse parziale** (una classe normale NON è una classe di associazione!) e non ha attributi propri, ma ha l'associazione `0..1`—`1` con `Associazione`. **Strategia 1 è VIETATA** (gerarchia parziale!).
  2. `Attributo` è identificato solo in coppia con `Classe` `(NomeClasse, nome)` (o con PK surrogata); attenzione a `Classe` (PK `nome`) e `Associazione` (PK `Nome` o `IdAssociazione` surrogata se più associazioni hanno lo stesso nome).
  3. Attributo `Grado` in `Associazione`: è **ridondante** (derivabile dal conteggio delle classi collegate in `Tra/In`) → segnalarlo al Passo 5!
- **Strategia consigliata:** **Strategia 2** (accorpamento verso l'alto di `ClasseAssociazione` in `Classe`): aggiungi flag booleano/enum `isClasseAssociazione {S, N}` `NOT NULL` in `Classe` e sposti in `Classe` l'associazione `0..1`—`0..1` con `Associazione` (con vincolo: `IdAssociazione` è valorizzato **se e solo se** `isClasseAssociazione = 'S'`, e unico perché un'`Associazione` ha al più `0..1` `ClasseAssociazione`).
- **Schema logico essenziale (con Strat. 2):**
  - `Classe(`<u>`NomeClasse`</u>`, Descrizione, isClasseAssociazione, NomeClasseSup, IdAssociazione)` — `NomeClasseSup → Classe.NomeClasse`, `IdAssociazione → Associazione.IdAssociazione` (`UNIQUE` se non null)
  - `Attributo(`<u>`NomeClasse, NomeAttr`</u>`, Tipo, Cardinalita)` — `NomeClasse → Classe.NomeClasse`
  - `Associazione(`<u>`IdAssociazione`</u>`, Nome, Descrizione)` *(rimosso `Grado` ridondante)*
  - `Partecipa(`<u>`NomeClasse, IdAssociazione`</u>`)` — `NomeClasse → Classe.NomeClasse`, `IdAssociazione → Associazione.IdAssociazione`

### 4. Social Network: `User / Action / Post / comment`
- **Appello:** `13-09-2023` (Ex 5, 6 pt: 3 motivazione + 1 disegno + 2 logico)
- **Struttura chiave:** `User(User_id, nick, dataN)` con ricorsiva M:N `ha_amici`/`amico_di`; `User 1`—`*` `Action(text, date)` ← (`Post` senza attributi, `comment(order)`); `Action 1`—`0..*` `comment` (`di`/`comm`: un commento può commentare sia un `Post` sia un altro `comment`!).
- **Trappole:**
  1. `Action` non ha PK → introdurre PK surrogata `IdAction` al Passo 4.
  2. `Post` non ha attributi e `comment` ne ha solo uno (`order`), mentre `Action` partecipa a due associazioni (`User—Action` e `Action—comment`). Con Strategia 1 l'associazione `Action—comment` si sdoppierebbe in `Post—comment` e `comment—comment` (servendo poi vincolo di mutua esclusività sul bersaglio del commento).
- **Strategia consigliata:** **Strategia 2** (accorpamento in `Action`, assumendo gerarchia totale/disgiunta): `TipoAction {Post, Comment}` `NOT NULL`, `Ordine [0..1]`, più associazione ricorsiva `0..1`—`0..*` (`IdActionPadre` = azione commentata). **Vincoli espliciti**: `Ordine` e `IdActionPadre` sono `NOT NULL` **se e solo se** `TipoAction = 'Comment'`, e `NULL` se `TipoAction = 'Post'`.
- **Schema logico essenziale (con Strat. 2):**
  - `User(`<u>`User_id`</u>`, nick, dataN)`
  - `Amici(`<u>`User_id1, User_id2`</u>`)` — entrambe FK → `User.User_id`
  - `Action(`<u>`IdAction`</u>`, text, date, TipoAction, Ordine, User_id, IdActionPadre)` — `User_id → User.User_id`, `IdActionPadre → Action.IdAction`

### 5. ★ RIUSATO 3 VOLTE — Galleria Foto: `Elemento / Album / Picture / Categoria / Keywords`
- **Appelli:** **`10-11-2023 Compito A`** (Ex 4, 8 pt), **`10-11-2023 Compito C`** (Ex 4, 8 pt) **e identico in `22-06-2026`** (Ex 4, 8 pt: 5 ristrutturazione + 3 logico)!
- **Struttura chiave:** `Elemento(nome, descrizione)` ← (`Album` senza attributi, `Picture(pathname)`); `Elemento 0..*`—`0..1` `Album` (`contiene`/`In`, pattern Composite); `Picture 0..*`—`0..*` `Keywords(parola)`; `Categoria(nome)` `1..*`—`1..*` `Keywords`; ricorsiva `Categoria` (`Supcateg 0..1` / `Sottcat. 0..*`); `Album 0..*`—`1` `Categoria` (`DiAlbum`/`Hacat`).
- **Trappole:**
  1. `Elemento` non ha PK garantita unica (due album/foto in rami diversi possono avere stesso `nome`) → introdurre PK surrogata `IdElemento` (e `IdCategoria` o `nome` se assunto univoco; `parola` PK di `Keywords`).
  2. **Analisi ciclo (Passo 5)**: `Album – Elemento – Picture – Keywords – Categoria – Album` **NON è ridondante** (`Album` può essere vuoto e ha esattamente `1` categoria sua).
  3. **Scelta strategia su `Elemento` ← (`Album`, `Picture`)** (analoga all'esempio `ELEMENTO/FOLDER/FILE` di Lez. 9!):
     - **Strategia 2 (molto pulita e lineare)**: `Album` ha 0 attributi e `Picture` solo `pathname`! Accorpi in `Elemento` con `TipoElemento {Album, Picture}` `NOT NULL`, `pathname [0..1]`, ricorsiva `IdAlbumPadre [0..1]`, FK `IdCategoria [0..1]` (`Hacat`). **Vincoli espliciti**: (a) `pathname NOT NULL` sse `TipoElemento = 'Picture'`; (b) `IdCategoria NOT NULL` sse `TipoElemento = 'Album'`; (c) `IdAlbumPadre` (se non nullo) deve riferirsi a un `Elemento` con `TipoElemento = 'Album'`; (d) l'associazione `Picture—Keywords` può collegare solo istanze con `TipoElemento = 'Picture'`.
     - **Strategia 1 (valida assumendo totale/disgiunta)**: identica a `FOLDER/FILE` in Lez. 9 slide 13–14! `Elemento` sparisce; `contiene/In` si sdoppia in `Album 0..1 — 0..* Album` (ricorsiva) e `Album 0..1 — 0..* Picture` (1:N); `Picture` e `Album` tengono pulite le rispettive associazioni con `Keywords` e `Categoria`! (Serve PK surrogata `IdAlbum` e `IdPicture`, oppure `pathname` PK di `Picture`).
- **Schema logico essenziale (con Strat. 1 — zero NULL e associazioni pulite!):**
  - `Categoria(`<u>`NomeCat`</u>`, NomeSupCat)` — `NomeSupCat → Categoria.NomeCat`
  - `Keywords(`<u>`Parola`</u>`)`
  - `Cat_Key(`<u>`NomeCat, Parola`</u>`)` — `NomeCat → Categoria.NomeCat`, `Parola → Keywords.Parola`
  - `Album(`<u>`IdAlbum`</u>`, Nome, Descrizione, IdAlbumPadre, NomeCat)` — `IdAlbumPadre → Album.IdAlbum` (nullable), `NomeCat → Categoria.NomeCat` (`NOT NULL`)
  - `Picture(`<u>`IdPicture`</u>`, Nome, Descrizione, Pathname, IdAlbum)` — `IdAlbum → Album.IdAlbum` (nullable)
  - `Pic_Key(`<u>`IdPicture, Parola`</u>`)` — `IdPicture → Picture.IdPicture`, `Parola → Keywords.Parola`

### 6. Ospedale: `Paziente / Struttura / Ricovero / Accertamento` (Doppia Gerarchia!)
- **Appello:** `09-01-2024` (Ex 4, 8 pt)
- **Struttura chiave:** Due gerarchie: `Struttura(Nome, Descrizione, Indirizzo)` ← (`Clinica_Privata(Costo_giornaliero)`, `Ospedale_pubblico` senza attributi) e `Accertamento(Nome, Descrizione, Esito)` ← (`Accertamento_privato(Prezzo)`, `Accertamento_pubblico(ticket_SSN)`); `Paziente(CF, Nome, Cognome, DataNascita)` `0..*`—`1..*` `Struttura` con Association Class `Ricovero(DataInizio, DataFine)`; `Ricovero 0..*`—`1..*` `Accertamento`; `Accertamento_privato *`—`*` `Clinica_Privata`; `Accertamento_pubblico *`—`*` `Ospedale_pubblico`.
- **Trappole:**
  1. **Association Class `Ricovero` collegata a un'altra classe (`Accertamento`)**: `Ricovero` va reificata con propria PK surrogata `CodiceRicovero` (o `(CF, CodStruttura, DataInizio)`) perché un paziente può essere ricoverato più volte nella stessa struttura!
  2. **Attributo `Esito` su `Accertamento`**: nota critica! `Esito` è un dato della singola esecuzione dell'accertamento durante un `Ricovero` (può restare su `Accertamento` oppure essere segnalato nell'associazione M:N `Ricovero—Accertamento`, come nello schema del compito `ACCERTAMENTO_EFFETTUATO`).
  3. **Doppia gerarchia con associazioni incrociate tra sottoclassi** (`privato↔privata`, `pubblico↔pubblico`): se usi Strat. 1 per `Struttura`, si sdoppia `Ricovero` in 2 tabelle! Meglio **Strategia 2** o **Strategia 3** (o mix: Strat. 2 su `Struttura` e `Accertamento` se accetti pochi NULL + vincoli, oppure **Strategia 3** su entrambe per mantenere pulite le due M:N `Privato–Clinica` e `Pubblico–Ospedale`!).
- **Strategia consigliata (Strategia 3 su entrambe le gerarchie, assumendo totale/disgiunta):** preserva intatte `Ricovero` (collegata a `Struttura`), `Ricovero—Accertamento` e le due M:N specialistiche `Clinica_Privata—Accertamento_privato` e `Ospedale_pubblico—Accertamento_pubblico`, con PK surrogate `CodStruttura`, `CodAccertamento`, `CodRicovero` e vincoli di totalità/disgiunzione su entrambe le gerarchie (più vincolo di coerenza: in un ricovero presso clinica privata si svolgono accertamenti erogati da quella clinica).
- **Schema logico essenziale (Strat. 3):**
  - `Paziente(`<u>`CF`</u>`, Nome, Cognome, DataNascita)`
  - `Struttura(`<u>`CodStruttura`</u>`, Nome, Descrizione, Indirizzo)`
  - `Clinica_Privata(`<u>`CodStruttura`</u>`, Costo_giornaliero)` — FK → `Struttura`
  - `Ospedale_pubblico(`<u>`CodStruttura`</u>`)` — FK → `Struttura`
  - `Ricovero(`<u>`CodRicovero`</u>`, CF, CodStruttura, DataInizio, DataFine)` — FK → `Paziente`, `Struttura`
  - `Accertamento(`<u>`CodAcc`</u>`, Nome, Descrizione, Esito)`
  - `Accertamento_privato(`<u>`CodAcc`</u>`, Prezzo)` — FK → `Accertamento`
  - `Accertamento_pubblico(`<u>`CodAcc`</u>`, ticket_SSN)` — FK → `Accertamento`
  - `Ricovero_Acc(`<u>`CodRicovero, CodAcc`</u>`)` — FK → `Ricovero`, `Accertamento`
  - `Offre_Priv(`<u>`CodStruttura, CodAcc`</u>`)` — FK → `Clinica_Privata`, `Accertamento_privato`
  - `Offre_Pubb(`<u>`CodStruttura, CodAcc`</u>`)` — FK → `Ospedale_pubblico`, `Accertamento_pubblico`

### 7. Università: `CorsoLaurea / Attività (Laurea, Tirocinio, Insegnamento) / Azienda`
- **Appello:** `09-07-2024` (cartella `09-04-2024`, Ex 5, 6 pt)
- **Struttura chiave:** `CorsoLaurea(Titolo, Classe, Anni)` `*`—`*` `Attività(CFU, Anno)` ← (`Laurea(Tipologia)`, `Tirocinio(modalità)`, `Insegnamento(Nome, Obiettivi)`); `Tirocinio *`—`*` `Azienda(RagioneSociale, InizioConvenzione, FineConvenzione)`; ricorsiva M:N su `Insegnamento` (`propedeutico di` / `ha propedeuticità`).
- **Trappole:**
  1. **3 sottoclassi** con associazioni completamente distinte (`Tirocinio` con `Azienda`, `Insegnamento` ricorsiva, `Laurea` nessuna).
  2. Mancano PK naturali compatte su `CorsoLaurea`, `Attività` e `Azienda` → al Passo 4 introdurre PK surrogate (`CodCDL`, `CodAttivita`, `IdAzienda` o `RagioneSociale` se assunta univoca).
  3. **Inizio/FineConvenzione su `Azienda`**: se una convenzione varia per tirocinio andrebbe sull'associazione, ma nel diagramma è attributo di `Azienda` — mantenerlo fedelmente.
- **Strategia consigliata:** **Strategia 3** (associazioni `1`—`0..1` da `Attività` verso `Laurea`, `Tirocinio`, `Insegnamento`, assumendo gerarchia totale/disgiunta con vincoli espliciti) **oppure Strategia 1** (se assunta totale/disgiunta, sdoppiando la sola M:N `CorsoLaurea—Attività` in 3 ponti `CDL_Laurea`, `CDL_Tirocinio`, `CDL_Insegnamento`). Strat. 3 mantiene un solo ponte `CDL_Attivita` e zero `NULL`.
- **Schema logico essenziale (Strat. 3):**
  - `CorsoLaurea(`<u>`CodCDL`</u>`, Titolo, Classe, Anni)`
  - `Attivita(`<u>`CodAtt`</u>`, CFU, Anno)`
  - `CDL_Attivita(`<u>`CodCDL, CodAtt`</u>`)` — FK → `CorsoLaurea`, `Attivita`
  - `Laurea(`<u>`CodAtt`</u>`, Tipologia)` — FK → `Attivita`
  - `Tirocinio(`<u>`CodAtt`</u>`, Modalita)` — FK → `Attivita`
  - `Insegnamento(`<u>`CodAtt`</u>`, Nome, Obiettivi)` — FK → `Attivita`
  - `Azienda(`<u>`IdAzienda`</u>`, RagioneSociale, InizioConvenzione, FineConvenzione)`
  - `Convenzione(`<u>`CodAtt, IdAzienda`</u>`)` — FK → `Tirocinio`, `Azienda`
  - `Propedeuticita(`<u>`CodInsProped, CodIns`</u>`)` — entrambe FK → `Insegnamento`

### 8. Ristorante: `Ristorante / Menu / Menu_fisso / Componente_Menu / Bibita / Piatto / Ingrediente`
- **Appello:** `15-01-2025` (cartella `01-01-2025`, su stampa `14-06-2024`, Ex 5, 6 pt)
- **Struttura chiave:** **Due gerarchie diverse!**
  1. `Menu(Data, Ora, Descrizione)` ← `Menu_fisso(Prezzo)` (1 sola sottoclasse → **gerarchia PARZIALE!** Un menu può essere non fisso!).
  2. `Componente_Menu(prezzo)` ← (`Bibita(Descrizione, Quantità)`, `Piatto(Nome, Tipo)`) (totale/disgiunta).
  - Associazioni: `Ristorante(Nome, Indirizzo) 1`—`1..*` `Menu`; `Menu 0..*`—`1..*` `Componente_Menu`; `Piatto 0..*`—`1..*` `Ingrediente(Nome, Quantità)`.
- **Trappole:**
  1. **`Menu ← Menu_fisso` è PARZIALE**: **Strategia 1 VIETATA!** Usa **Strategia 2** (aggiungi `TipoMenu {Fisso, AllaCarta}` o flag `isFisso` + `Prezzo [0..1]` in `Menu`, con vincolo `Prezzo NOT NULL` sse `TipoMenu = 'Fisso'` — esattamente come nello schema relazionale dell'appello!).
  2. Su `Componente_Menu ← (Bibita, Piatto)` puoi usare **Strategia 3** (mantiene pulita la M:N `Menu—Componente_Menu` e la M:N `Piatto—Ingrediente`, con zero `NULL`) oppure **Strategia 2** (con `TipoComp {Bibita, Piatto}` + vincolo che solo i `Piatto` partecipino a `Piatto—Ingrediente`).
  3. **Mix di strategie** perfettamente lecito e apprezzato dalla prof (Lez. 9, slide 21)!
  4. Chiavi surrogate al Passo 4: `IdRist`, `IdMenu`, `IdComp`, `IdIngr`.
- **Schema logico essenziale (Strat. 2 su `Menu` + Strat. 3 su `Componente_Menu`):**
  - `Ristorante(`<u>`IdRist`</u>`, Nome, Indirizzo)`
  - `Menu(`<u>`IdMenu`</u>`, IdRist, Data, Ora, Descrizione, TipoMenu, Prezzo)` — `IdRist → Ristorante.IdRist`
  - `Componente_Menu(`<u>`IdComp`</u>`, Prezzo)`
  - `Comp_Menu(`<u>`IdMenu, IdComp`</u>`)` — FK → `Menu`, `Componente_Menu`
  - `Bibita(`<u>`IdComp`</u>`, Descrizione, Quantita)` — FK → `Componente_Menu`
  - `Piatto(`<u>`IdComp`</u>`, Nome, Tipo)` — FK → `Componente_Menu`
  - `Ingrediente(`<u>`IdIngr`</u>`, Nome, Quantita)`
  - `Preparazione(`<u>`IdComp, IdIngr`</u>`)` — FK → `Piatto`, `Ingrediente`

### 9. Deposito / Hardware-Software: `Venditore / TipoArticolo / ArticoloFisico / Deposito / HW / SW`
- **Appello:** `21-01-2026` (cartella `06-03-2026`, Ex 4, 6 pt: 4 ristrutturazione + 2 logico)
- **Struttura chiave:** `Venditore(PI, Indirizzo, RagioneSociale, Homepage)`; `TipoArticolo(Prodotto, Versione, Descrizione)` con ricorsiva M:N `comp`/`compatibile`; `ArticoloFisico(NSerie, DataProduzione, Produttore, DataAcquisizione)` ← (`HW(CodiceBarre, Peso, Dimensioni, TipoConsegna, Corriere)`, `SW(Path, SitoDownload, Dim, Formato)`); `Deposito(Indirizzo, Luogo, Accesso)`.
  - Associazioni: `Venditore 1..*`—`1..*` `TipoArticolo`; `TipoArticolo 1`—`0..*` `ArticoloFisico`; `Venditore 1`—`1..*` `ArticoloFisico`; `Venditore 1`—`1..*` `Deposito`; `Deposito 1`—`1..*` `HW`.
- **Trappole:**
  1. **Attributi numerosi e disgiunti in `HW` (5) e `SW` (4)**: Strategia 2 creerebbe 9 colonne opzionali con metà sempre `NULL`!
  2. **Due cicli da analizzare al Passo 5**:
     - `Venditore – TipoArticolo – ArticoloFisico` (NON ridondante perché `TipoArticolo` può avere `0..*` esemplari fisici!).
     - `Venditore – Deposito – HW – ArticoloFisico` (NON eliminabile `Venditore–ArticoloFisico` perché serve a `SW` che non sta in deposito; va aggiunto il **vincolo interrelazionale** che il deposito di un `HW` appartenga allo stesso venditore dell'`HW`!).
  3. **Attributo `Indirizzo`** su `Venditore` e `Deposito`: valutare al Passo 1 (lasciare atomico se non interrogato per singoli campi). PK naturali: `PI` per `Venditore`, `(Prodotto, Versione)` o surrogata `IdTipo` per `TipoArticolo`, `(NSerie, Produttore)` o surrogata `IdArtFisico` per `ArticoloFisico`, surrogata `IdDeposito` per `Deposito`.
- **Strategia consigliata:** **Strategia 3** su `ArticoloFisico ← (HW, SW)` (assumendo totale/disgiunta con vincoli espliciti; evita 9 attributi `NULL` e mantiene una sola FK verso `Venditore` e `TipoArticolo`, mentre `Deposito 1 — 1..* HW` migra `IdDeposito` solo in `HW`!). *(Alternativa valida se totale/disgiunta: Strategia 1, ma sdoppia `TipoArticolo—ArticoloFisico` e `Venditore—ArticoloFisico` su `HW` e `SW`.)*
- **Schema logico essenziale (Strat. 3):**
  - `Venditore(`<u>`PI`</u>`, Indirizzo, RagioneSociale, Homepage)`
  - `TipoArticolo(`<u>`Prodotto, Versione`</u>`, Descrizione)` *(oppure PK surrogata `IdTipo`)*
  - `Compatibilita(`<u>`Prod1, Vers1, Prod2, Vers2`</u>`)` — entrambe FK → `TipoArticolo`
  - `Tratta(`<u>`PI, Prodotto, Versione`</u>`)` — FK → `Venditore`, `TipoArticolo`
  - `Deposito(`<u>`IdDeposito`</u>`, Indirizzo, Luogo, Accesso, PI_Venditore)` — `PI_Venditore → Venditore.PI`
  - `ArticoloFisico(`<u>`IdArt`</u>`, NSerie, DataProduzione, Produttore, DataAcquisizione, Prodotto, Versione, PI_Venditore)` — FK → `TipoArticolo`, `Venditore`
  - `HW(`<u>`IdArt`</u>`, CodiceBarre, Peso, Dimensioni, TipoConsegna, Corriere, IdDeposito)` — `IdArt → ArticoloFisico.IdArt`, `IdDeposito → Deposito.IdDeposito` (`CodiceBarre UNIQUE`)
  - `SW(`<u>`IdArt`</u>`, Path, SitoDownload, Dim, Formato)` — `IdArt → ArticoloFisico.IdArt`

---

## 6. Le Correzioni a Penna Rossa della Professoressa (`Esercizio correttodalla prof.pdf`)

Analizzando le correzioni dirette della Prof. Sangiovanni su un elaborato reale (`Esercizio_Cinema`), emergono esattamente gli errori che lei penalizza subito a colpo d'occhio:

### Correzioni sul Diagramma UML (Pagina 1)
1. **ID artificiali nella concettuale**: nella consegna precedente lo studente aveva messo `ID_Sala`, `ID_Film`, `ID_Biglietto`, ecc. → bocciatura concettuale immediata; nella seconda consegna li ha rimossi usando chiavi naturali.
2. **Attributi composti in UML → classe separata**: `Sala` aveva `Tipo_Schermo`, `Tecnologia_Proiezione`, `Impianto_Audio` schiacciati come attributi piatti. La prof ha disegnato in rosso una classe separata `TECNOL(SCH, AUDIO, VIDEO)` collegata `1`—`1..*` a `Sala`.
3. **Attributo derivato non segnato**: ha aggiunto lo slash `/` rosso su `Capienza` in `Sala` (derivabile dal conteggio delle poltrone).
4. **Unità di misura coerente**: in `Film` c'era `Durata_min`, in `Extra` solo `Durata` → la prof ha scritto **`IN MIN`** in rosso sotto `Extra.Durata`.
5. **Notazione grafica della gerarchia**: ha tracciato la **linea tratteggiata orizzontale** sui rami della generalizzazione `Extra ← (Spot, Anteprima)` (notazione standard di Lez. 5 e 9).
6. **Gerarchia mancante quando le associazioni differiscono**: lo studente aveva evitato la gerarchia su `Biglietto` usando un enum `Tipo_Vendita {Online, Botteghino}`. La prof ha disegnato in rosso le sottoclassi sotto `Biglietto`, perché la vendita online è collegata a un `Cliente` registrato e quella al botteghino no!
7. **Molteplicità illogiche e dimenticanze**: `Biglietto` era collegato `1..*` a `Proiezione` (impedirebbe di programmare una proiezione con 0 biglietti venduti → serve `0..*`!); dimenticato `Cast` in `Film` e il tipo di `+Autore`.

### Correzioni sul Diagramma ER (Pagina 2)
1. **Entità debole disegnata male**: `Poltrona` era descritta nel testo come debole, ma disegnata con rettangolo singolo → la prof ha ricalcato in rosso **doppio rettangolo**, **doppia linea** su `Contiene` e ha raggruppato **`Fila` e `Posizione`** come chiave parziale composta!
2. **Attributo multivalore non segnato**: `Cast` in `Film` aveva un ovale singolo → la prof l'ha cerchiato con **doppio ovale rosso**.
3. **Attributo derivato non segnato**: `Capienza` aveva ovale continuo → la prof l'ha reso **ovale tratteggiato** in rosso.
4. **Incoerenza notazionale e nomi generici**: relazione lasciata chiamata `"Relationship"`, mix tra `(1,N)` su alcuni rami e solo `N` su altri, `Proiezione` dichiarata debole nel testo ma disegnata forte.

---

## 7. Checklist Finale di Coerenza (Prima di Consegnare l'Esercizio 4)

Verifica questi 10 punti tra **Disegno Ristrutturato**, **Motivazioni + Vincoli** e **Schema Logico**:

- [ ] **1. Zero gerarchie residue** nel disegno ristrutturato (e mai usata Strategia 1 su gerarchie parziali o overlapping!).
- [ ] **2. Assunzione esplicitata** sul tipo di gerarchia (`totale/parziale`, `disgiunta/overlapping`) se la traccia non la stampava.
- [ ] **3. Tutti i vincoli scritti** dopo la ristrutturazione: enum + `NULL`/`NOT NULL` + coerenza associazioni (Strat. 2), oppure totalità/disgiunzione (Strat. 3), più coerenza eventuali cicli.
- [ ] **4. Cardinalità mai alterate** se hai usato Strategia 1 (solo associazioni sdoppiate sulle figlie).
- [ ] **5. Ridondanze e cicli analizzati** (es. `NUM_AUTORI`, `Grado`, cicli di `21-01-2026` e `22-06-2026`): ogni decisione è motivata.
- [ ] **6. Ogni classe del disegno ristrutturato ha una PK** (naturale o surrogata introdotta esplicitamente al Passo 4) e corrisponde esattamente alle tabelle dello schema logico.
- [ ] **7. Ogni M:N e ogni Association Class ha la sua tabella ponte** nello schema logico (e con PK adatta se la coppia può ripetersi nel tempo).
- [ ] **8. Nessuna tabella ponte per le 1:N**: la PK del lato **`1`** (forte) è migrata come FK dentro la tabella del lato **`*`** (debole).
- [ ] **9. Ogni `1` — `0..1` (incluse le Strat. 3) migra il lato `1` dentro il lato `0..1`** (così eviti FK nulle).
- [ ] **10. Notazione PK/FK cristallina**: tutte le PK sottolineate una volta e tutte le FK chiaramente indicate (`Attr → Tab.Attr` o doppia sottolineatura) con esatta corrispondenza di nomi e domini!
