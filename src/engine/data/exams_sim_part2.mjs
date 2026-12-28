// Tracce simulate (Parte 2: Simulazioni 06–10, 33 esercizi totali)
// 100% calibrate sulle prove scritte 2022–2026 e sul syllabus chiuso della Prof. Mara Sangiovanni (DIETI, UNINA).

export const EXAMS_SIM_PART2 = [
  // =========================================================================
  // SIMULAZIONE 06 — POLO MUSEALE, OPERE E PRESTITI (COMPLETO 2,5h — 6 ex)
  // =========================================================================
  {
    id: 'sim-06-musei-mostre',
    folder: 'Simulazioni',
    category: 'SIMULATION',
    title: 'Simulazione 06 — Polo Museale, Opere e Prestiti',
    realDate: 'Simulazione 06 · Appello Completo 2,5h',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Polo Museale, Opere, Mostre e Prestiti',
    domainSummary:
      'MUSEO(CodMuseo, Nome, Citta, Direttore), ARTISTA(IdArtista, Nome, Cognome, Nazionalita, AnnoNascita), OPERA(CodOpera, Titolo, AnnoCreazione, Tecnica, ValoreStimato, IdArtista, CodMuseoProprietario), MOSTRA(CodMostra, Titolo, CodMuseoOspitante, DataInizio, DataFine parziale, Budget), PRESTITO(CodOpera, CodMostra, DataConsegna, DataRestituzione parziale, CostoAssicurazione), RESTAURO(IdRestauro, CodOpera, DataInizio, DataFine parziale, Costo, Esito parziale).',
    hasAllowedFuncsBox: true,
    schema: [
      {
        name: 'MUSEO',
        columns: [
          { name: 'CodMuseo', pk: true },
          { name: 'Nome' },
          { name: 'Citta' },
          { name: 'Direttore' },
        ],
      },
      {
        name: 'ARTISTA',
        columns: [
          { name: 'IdArtista', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Nazionalita' },
          { name: 'AnnoNascita' },
        ],
      },
      {
        name: 'OPERA',
        columns: [
          { name: 'CodOpera', pk: true },
          { name: 'Titolo' },
          { name: 'AnnoCreazione' },
          { name: 'Tecnica' },
          { name: 'ValoreStimato' },
          { name: 'IdArtista', fk: 'ARTISTA.IdArtista' },
          { name: 'CodMuseoProprietario', fk: 'MUSEO.CodMuseo' },
        ],
      },
      {
        name: 'MOSTRA',
        columns: [
          { name: 'CodMostra', pk: true },
          { name: 'Titolo' },
          { name: 'CodMuseoOspitante', fk: 'MUSEO.CodMuseo' },
          { name: 'DataInizio' },
          { name: 'DataFine', nullable: true },
          { name: 'Budget' },
        ],
      },
      {
        name: 'PRESTITO',
        columns: [
          { name: 'CodOpera', pk: true, fk: 'OPERA.CodOpera' },
          { name: 'CodMostra', pk: true, fk: 'MOSTRA.CodMostra' },
          { name: 'DataConsegna' },
          { name: 'DataRestituzione', nullable: true },
          { name: 'CostoAssicurazione' },
        ],
      },
      {
        name: 'RESTAURO',
        columns: [
          { name: 'IdRestauro', pk: true },
          { name: 'CodOpera', fk: 'OPERA.CodOpera' },
          { name: 'DataInizio' },
          { name: 'DataFine', nullable: true },
          { name: 'Costo' },
          { name: 'Esito', nullable: true },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE MUSEO (CodMuseo TEXT PRIMARY KEY, Nome TEXT, Citta TEXT, Direttore TEXT);
      CREATE TABLE ARTISTA (IdArtista TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Nazionalita TEXT, AnnoNascita INT);
      CREATE TABLE OPERA (CodOpera TEXT PRIMARY KEY, Titolo TEXT, AnnoCreazione INT, Tecnica TEXT, ValoreStimato REAL, IdArtista TEXT, CodMuseoProprietario TEXT);
      CREATE TABLE MOSTRA (CodMostra TEXT PRIMARY KEY, Titolo TEXT, CodMuseoOspitante TEXT, DataInizio TEXT, DataFine TEXT, Budget REAL);
      CREATE TABLE PRESTITO (CodOpera TEXT, CodMostra TEXT, DataConsegna TEXT, DataRestituzione TEXT, CostoAssicurazione REAL, PRIMARY KEY(CodOpera, CodMostra));
      CREATE TABLE RESTAURO (IdRestauro TEXT PRIMARY KEY, CodOpera TEXT, DataInizio TEXT, DataFine TEXT, Costo REAL, Esito TEXT);

      INSERT INTO MUSEO VALUES ('M1','Capodimonte','Napoli','Bellenger');
      INSERT INTO MUSEO VALUES ('M2','MANN','Napoli','Giulierini');
      INSERT INTO MUSEO VALUES ('M3','Palazzo Zevallos','Napoli','Ferri');
      INSERT INTO MUSEO VALUES ('M4','Galleria Borghese','Roma','Cappellini');
      INSERT INTO MUSEO VALUES ('M5','Palazzo Barberini','Roma','Salomon');
      INSERT INTO MUSEO VALUES ('M6','GNAM','Roma','Cristallini');
      INSERT INTO MUSEO VALUES ('M7','Pinacoteca di Brera','Milano','Bradburne');

      INSERT INTO ARTISTA VALUES ('AR1','Michelangelo','Merisi','Italiana',1571);
      INSERT INTO ARTISTA VALUES ('AR2','Artemisia','Gentileschi','Italiana',1593);
      INSERT INTO ARTISTA VALUES ('AR3','Tiziano','Vecellio','Italiana',1488);

      INSERT INTO OPERA VALUES ('OP1','Flagellazione','1607','Olio su tela',9000000,'AR1','M1');
      INSERT INTO OPERA VALUES ('OP2','Giuditta','1612','Olio su tela',4500000,'AR2','M1');
      INSERT INTO OPERA VALUES ('OP3','Danae','1545','Olio su tela',7000000,'AR3','M4');
      INSERT INTO OPERA VALUES ('OP4','Narciso','1599','Olio su tela',6500000,'AR1','M5');
      INSERT INTO OPERA VALUES ('OP5','Amor Sacro','1514','Olio su tela',8000000,'AR3','M7');

      INSERT INTO MOSTRA VALUES ('MO1','Caravaggio a Napoli','M1','2025-03-01','2025-06-30',250000);
      INSERT INTO MOSTRA VALUES ('MO2','Luci del Seicento','M1','2025-10-01',NULL,180000);
      INSERT INTO MOSTRA VALUES ('MO3','Antico e Barocco','M2','2025-04-10','2025-08-20',140000);
      INSERT INTO MOSTRA VALUES ('MO4','Maestri a Roma','M4','2025-02-01','2025-05-30',300000);
      INSERT INTO MOSTRA VALUES ('MO5','Barocco Eterno','M5','2025-05-01','2025-09-15',280000);
      INSERT INTO MOSTRA VALUES ('MO6','Sguardi Moderni','M6','2025-06-01','2025-09-01',90000);
      INSERT INTO MOSTRA VALUES ('MO7','Veneti a Milano','M7','2025-07-01',NULL,210000);

      INSERT INTO PRESTITO VALUES ('OP3','MO1','2025-02-25','2025-07-03',3500);
      INSERT INTO PRESTITO VALUES ('OP4','MO2','2025-09-28',NULL,2000);
      INSERT INTO PRESTITO VALUES ('OP3','MO2','2025-09-29',NULL,1500);
      INSERT INTO PRESTITO VALUES ('OP1','MO3','2025-04-08','2025-08-22',2000);
      INSERT INTO PRESTITO VALUES ('OP1','MO4','2025-01-28','2025-06-02',4000);
      INSERT INTO PRESTITO VALUES ('OP2','MO5','2025-04-28','2025-09-18',4000);
      INSERT INTO PRESTITO VALUES ('OP5','MO6','2025-05-29','2025-09-04',1000);
      INSERT INTO PRESTITO VALUES ('OP2','MO7','2025-06-28',NULL,3000);

      INSERT INTO RESTAURO VALUES ('RE1','OP1','2024-01-10','2024-05-15',18000,'COMPLETATO');
      INSERT INTO RESTAURO VALUES ('RE2','OP5','2025-11-01',NULL,12000,NULL);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 5,
        title: 'AR: Opere prestate ad almeno due mostre diverse dello stesso museo (senza conteggio)',
        prompt:
          'Si scriva un\'interrogazione in Algebra Relazionale che fornisca CodOpera e Titolo delle opere che sono state prestate ad almeno due mostre diverse ospitate dallo stesso museo. NON si usino operazioni di conteggio (commentare i passaggi effettuati).',
        patterns: ['Almeno 2 nello stesso gruppo senza conteggio', 'Self-Join (CodMostra <> CodMostra2)', 'Disambiguazione omonimia Titolo'],
        rubric: [
          { label: 'Join PRESTITO ⋈ MOSTRA con rinomina omonimia Titolo (TitoloMostra ← Titolo)', points: 1.5 },
          { label: 'Self-join con stessa CodOpera, stesso CodMuseoOspitante e CodMostra <> CodMostra2 (senza ℱ/COUNT)', points: 2.5 },
          { label: 'Join finale con OPERA e proiezione (CodOpera, Titolo)', points: 1 },
        ],
        solution: `\`\`\`text
-- 1) Associo ogni prestito al museo ospitante della mostra (rinomino Titolo di MOSTRA per evitare conflitti)
MostraR ← ρ_{TitoloMostra ← Titolo}(MOSTRA)
PrestMuseo ← π_{CodOpera, CodMostra, CodMuseoOspitante}(
    PRESTITO ⋈_{PRESTITO.CodMostra = MostraR.CodMostra} MostraR
)

-- 2) Creo una copia rinominata per il self-join (senza usare alcun operatore di conteggio)
PrestMuseo2 ← ρ_{CodOpera2, CodMostra2, CodMuseo2 ← CodOpera, CodMostra, CodMuseoOspitante}(PrestMuseo)

-- 3) Seleziono le opere prestate ad almeno 2 mostre distinte presso lo stesso museo
OpereAlmenoDue ← π_{CodOpera}(
    PrestMuseo ⋈_{CodOpera = CodOpera2 AND CodMuseoOspitante = CodMuseo2 AND CodMostra <> CodMostra2} PrestMuseo2
)

-- 4) Recupero CodOpera e Titolo dalla relazione OPERA
Ris ← π_{CodOpera, Titolo}(
    OPERA ⋈_{OPERA.CodOpera = OpereAlmenoDue.CodOpera} OpereAlmenoDue
)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 6,
        title: 'SQL: Musei con totale assicurativo prestiti superiore alla media della propria città',
        prompt:
          'Scrivere un\'interrogazione SQL che restituisca CodMuseo, Nome, Citta e il totale dei costi assicurativi dei prestiti ospitati nelle proprie mostre per i musei il cui totale assicurativo è strettamente superiore alla media dei totali assicurativi dei musei della stessa città (includendo nel calcolo della media anche i musei che non hanno ricevuto alcun prestito, con totale 0).',
        patterns: ['Sopra la media del proprio gruppo', 'CREATE VIEW + LEFT OUTER JOIN + NVL', 'Subquery scalare AVG correlata'],
        referenceSql: `CREATE VIEW TotaliAssicurativiMusei AS
SELECT M.CodMuseo, M.Nome, M.Citta, NVL(SUM(P.CostoAssicurazione), 0) AS TotAssicurazione
FROM MUSEO AS M
LEFT OUTER JOIN MOSTRA AS MO ON M.CodMuseo = MO.CodMuseoOspitante
LEFT OUTER JOIN PRESTITO AS P ON MO.CodMostra = P.CodMostra
GROUP BY M.CodMuseo, M.Nome, M.Citta;

SELECT T1.CodMuseo, T1.Nome, T1.Citta, T1.TotAssicurazione
FROM TotaliAssicurativiMusei AS T1
WHERE T1.TotAssicurazione > (
    SELECT AVG(T2.TotAssicurazione)
    FROM TotaliAssicurativiMusei AS T2
    WHERE T2.Citta = T1.Citta
)
ORDER BY T1.Citta ASC, T1.TotAssicurazione DESC;`,
        rubric: [
          { label: 'CREATE VIEW con LEFT OUTER JOIN MUSEO → MOSTRA → PRESTITO e NVL(SUM(CostoAssicurazione), 0)', points: 3 },
          { label: 'GROUP BY coerente su (CodMuseo, Nome, Citta)', points: 1 },
          { label: 'Subquery scalare correlata T1.TotAssicurazione > (SELECT AVG(T2.TotAssicurazione) ... WHERE T2.Citta = T1.Citta)', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE VIEW TotaliAssicurativiMusei AS
SELECT M.CodMuseo, M.Nome, M.Citta, NVL(SUM(P.CostoAssicurazione), 0) AS TotAssicurazione
FROM MUSEO AS M
LEFT OUTER JOIN MOSTRA AS MO ON M.CodMuseo = MO.CodMuseoOspitante
LEFT OUTER JOIN PRESTITO AS P ON MO.CodMostra = P.CodMostra
GROUP BY M.CodMuseo, M.Nome, M.Citta;

SELECT T1.CodMuseo, T1.Nome, T1.Citta, T1.TotAssicurazione
FROM TotaliAssicurativiMusei AS T1
WHERE T1.TotAssicurazione > (
    SELECT AVG(T2.TotAssicurazione)
    FROM TotaliAssicurativiMusei AS T2
    WHERE T2.Citta = T1.Citta
)
ORDER BY T1.Citta ASC, T1.TotAssicurazione DESC;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 5,
        title: 'Vincoli: FK museo, date prestito, implicazione restauro, divieto autoprestito',
        prompt:
          'Si implementino nel modo più adeguato i seguenti vincoli specificandone esplicitamente la tipologia:\n1. Ogni opera deve appartenere a un museo proprietario registrato nella base di dati.\n2. In un prestito, la data di restituzione (se presente) non può essere precedente alla data di consegna.\n3. In un restauro, se DataFine non è valorizzata (NULL), allora anche Esito deve essere NULL.\n4. Un\'opera non può essere prestata a una mostra ospitata dallo stesso museo che ne è proprietario.',
        patterns: ['FK Interrelazionale', 'Ennupla date con NULL', 'Ennupla implicazione (NOT P) OR Q', 'Assertion Interrelazionale'],
        rubric: [
          { label: '1. INTERRELAZIONALE + FK OPERA.CodMuseoProprietario → MUSEO(CodMuseo)', points: 1 },
          { label: '2. ENNUPLA + CHECK (DataRestituzione IS NULL OR DataRestituzione >= DataConsegna)', points: 1 },
          { label: '3. ENNUPLA + implicazione CHECK ((NOT (DataFine IS NULL)) OR (Esito IS NULL))', points: 1.5 },
          { label: '4. INTERRELAZIONALE + CREATE ASSERTION NOT EXISTS (O.CodMuseoProprietario = MO.CodMuseoOspitante)', points: 1.5 },
        ],
        solution: `1. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
ALTER TABLE OPERA
ADD CONSTRAINT fk_opera_museo
FOREIGN KEY (CodMuseoProprietario) REFERENCES MUSEO(CodMuseo);
\`\`\`

2. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE PRESTITO
ADD CONSTRAINT chk_prestito_date
CHECK (DataRestituzione IS NULL OR DataRestituzione >= DataConsegna);
\`\`\`

3. **Tipologia: Vincolo di ENNUPLA** *(implicazione logica \`Se P allora Q\` scritta come \`(NOT P) OR Q\`)*
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE RESTAURO
ADD CONSTRAINT chk_restauro_esito
CHECK ((NOT (DataFine IS NULL)) OR (Esito IS NULL));
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_no_autoprestito
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM PRESTITO AS P
        JOIN OPERA AS O ON P.CodOpera = O.CodOpera
        JOIN MOSTRA AS MO ON P.CodMostra = MO.CodMostra
        WHERE O.CodMuseoProprietario = MO.CodMuseoOspitante
    )
);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: Opera / Dipinto / Scultura, Sala, Ala, Mostra e Curatore',
        prompt:
          'Si consideri il diagramma concettuale UML del polo museale:\n- Effettuare la ristrutturazione (con schema ristrutturato, motivazioni e vincoli espliciti) (3,5 punti);\n- Tradurre lo schema ristrutturato nel modello logico relazionale indicando chiavi primarie ed esterne (2,5 punti).',
        patterns: ['Gerarchia totale/disgiunta (Strategia 2 verso l\'alto)', 'Association Class Esposizione', 'M:N Curatore–Mostra'],
        umlSpec: {
          summary:
            'Opera(+Titolo, +Anno) ← Dipinto(+Tecnica, +Dimensioni) e Scultura(+Materiale, +PesoKg) {totale/disgiunta}; Opera 0..* — 1 Sala(+NomeSala, +Piano); Sala 1..* — 1 Ala(+NomeAla); Opera 0..* — 0..* Mostra(+TitoloMostra, +DataInizio, +DataFine) con Association Class Esposizione(+DataIngresso, +DataUscita); Curatore(+CF, +Nome, +Cognome) 1..* — 0..* Mostra.',
          originalMermaid: `classDiagram
  class Opera {
    +Titolo
    +Anno
  }
  class Dipinto {
    +Tecnica
    +Dimensioni
  }
  class Scultura {
    +Materiale
    +PesoKg
  }
  class Sala {
    +NomeSala
    +Piano
  }
  class Ala {
    +NomeAla
  }
  class Mostra {
    +TitoloMostra
    +DataInizio
    +DataFine
  }
  class Esposizione {
    +DataIngresso
    +DataUscita
  }
  class Curatore {
    +CF
    +Nome
    +Cognome
  }
  Opera <|-- Dipinto
  Opera <|-- Scultura
  Opera "0..*" -- "1" Sala : collocata_in
  Sala "1..*" -- "1" Ala : appartiene_a
  Opera "0..*" -- "0..*" Mostra : esposta_in
  Esposizione .. Opera
  Esposizione .. Mostra
  Curatore "1..*" -- "0..*" Mostra : cura`,
          mnCount: 2,
          minTablesHint: 6,
          hierarchies: [
            {
              id: 'h_opera',
              parent: 'Opera',
              children: ['Dipinto', 'Scultura'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Strategia 2 (verso l\'alto) è ideale perché i figli hanno pochi attributi, nessuna associazione esclusiva e preserva uniche le associazioni verso Sala e Mostra.',
            },
          ],
          redundancies: ['Nessun ciclo ridondante: Sala–Ala è una gerarchia spaziale lineare, mentre Mostra–Opera rappresenta l\'esposizione temporanea.'],
          referenceMermaid: `classDiagram
  class Opera {
    +CodOpera PK
    +Titolo
    +Anno
    +TipoOpera
    +Tecnica
    +Dimensioni
    +Materiale
    +PesoKg
  }
  class Sala {
    +CodSala PK
    +NomeSala
    +Piano
  }
  class Ala {
    +CodAla PK
    +NomeAla
  }
  class Mostra {
    +CodMostra PK
    +TitoloMostra
    +DataInizio
    +DataFine
  }
  class Esposizione {
    +DataIngresso
    +DataUscita
  }
  class Curatore {
    +CF PK
    +Nome
    +Cognome
  }
  Opera "0..*" -- "1" Sala : collocata_in
  Sala "1..*" -- "1" Ala : appartiene_a
  Opera "1" -- "0..*" Esposizione : partecipa
  Mostra "1" -- "0..*" Esposizione : ospita
  Curatore "1..*" -- "0..*" Mostra : cura`,
        },
        rubric: [
          { label: 'Eliminazione gerarchia Opera con Strategia 2 (discriminante TipoOpera, attributi [0..1], vincoli NULL/NOT NULL)', points: 2 },
          { label: 'Reificazione Association Class Esposizione + aggiunta chiavi surrogate (CodOpera, CodSala, CodAla, CodMostra)', points: 1.5 },
          { label: 'Schema logico coerente con 6 tabelle, PK e tutte le FK esplicite (inclusa tabella ponte CURA)', points: 2.5 },
        ],
        solution: `### 1. Ristrutturazione e Motivazioni
1. **Eliminazione della gerarchia \`Opera\` (\`{totale/disgiunta}\`) — Strategia 2 (accorpamento verso l'alto sul padre)**:
   - Le sottoclassi \`Dipinto\` e \`Scultura\` non partecipano ad associazioni esclusive e possiedono ciascuna solo due attributi specifici.
   - Accorpando tutto in \`Opera\`, si evitano duplicazioni delle associazioni \`collocata_in\` (verso \`Sala\`) ed \`Esposizione\` (verso \`Mostra\`).
   - Si introduce l'attributo discriminante \`TipoOpera <<enum: 'DIPINTO', 'SCULTURA'>>\` (obbligatorio) e si rendono opzionali \`[0..1]\` gli attributi dei figli: \`Tecnica\`, \`Dimensioni\`, \`Materiale\`, \`PesoKg\`.
   - **Vincoli espliciti di ristrutturazione (obbligatori per Strategia 2)**:
     - Se \`TipoOpera = 'DIPINTO'\` allora \`Tecnica IS NOT NULL AND Dimensioni IS NOT NULL AND Materiale IS NULL AND PesoKg IS NULL\`.
     - Se \`TipoOpera = 'SCULTURA'\` allora \`Materiale IS NOT NULL AND PesoKg IS NOT NULL AND Tecnica IS NULL AND Dimensioni IS NULL\`.
2. **Reificazione dell'Association Class \`Esposizione\`**:
   - \`Opera "0..*" -- "0..*" Mostra\` con classe associativa \`Esposizione\` diventa un'entità collegata \`1 — 0..*\` a \`Opera\` e \`1 — 0..*\` a \`Mostra\` (PK composta \`(CodOpera, CodMostra, DataIngresso)\` per consentire prestiti ripetuti nel tempo, oppure \`(CodOpera, CodMostra)\` se unica per mostra).
3. **Scelta degli identificatori (Passo 4)**:
   - \`Curatore\` ha già chiave naturale \`CF\`; per \`Ala\`, \`Sala\`, \`Opera\` e \`Mostra\` si introducono chiavi surrogate (\`CodAla\`, \`CodSala\`, \`CodOpera\`, \`CodMostra\`).
   - Nessuna ridondanza o ciclo da rimuovere.

### 2. Modello Logico Relazionale
- \`ALA(__CodAla__, NomeAla)\`
- \`SALA(__CodSala__, NomeSala, Piano, CodAla)\`
- \`OPERA(__CodOpera__, Titolo, Anno, TipoOpera, Tecnica*, Dimensioni*, Materiale*, PesoKg*, CodSala)\`
- \`MOSTRA(__CodMostra__, TitoloMostra, DataInizio, DataFine*)\`
- \`ESPOSIZIONE(__CodOpera, CodMostra, DataIngresso__, DataUscita*)\`
- \`CURATORE(__CF__, Nome, Cognome)\`
- \`CURA(__CF, CodMostra__)\`

**Chiavi Esterne (FK)**:
- \`FK: SALA.CodAla → ALA.CodAla\`
- \`FK: OPERA.CodSala → SALA.CodSala\`
- \`FK: ESPOSIZIONE.CodOpera → OPERA.CodOpera\`
- \`FK: ESPOSIZIONE.CodMostra → MOSTRA.CodMostra\`
- \`FK: CURA.CF → CURATORE.CF\`
- \`FK: CURA.CodMostra → MOSTRA.CodMostra\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 5,
        title: 'Trigger: blocco prestito se opera in restauro, già prestata o autoprestito',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva un trigger Oracle PL/SQL che, prima dell\'inserimento di un nuovo PRESTITO, impedisca l\'operazione (sollevando un errore opportuno) qualora si verifichi almeno una delle seguenti condizioni:\n1. l\'opera risulta attualmente in restauro (esiste in RESTAURO una riga per quella CodOpera con DataFine IS NULL);\n2. l\'opera risulta già in prestito attivo presso un\'altra mostra (esiste in PRESTITO una riga per quella CodOpera con DataRestituzione IS NULL);\n3. la mostra ospitante appartiene allo stesso museo proprietario dell\'opera.',
        patterns: ['Trigger BEFORE INSERT multi-controllo', 'SELECT COUNT(*) anti-NO_DATA_FOUND', 'RAISE_APPLICATION_ERROR'],
        rubric: [
          { label: 'BEFORE INSERT ON PRESTITO FOR EACH ROW con dichiarazioni %TYPE/INTEGER', points: 1 },
          { label: 'Controlli (1) RESTAURO attivo e (2) PRESTITO attivo tramite SELECT COUNT(*)', points: 2 },
          { label: 'Controllo (3) confronto CodMuseoProprietario vs CodMuseoOspitante + RAISE_APPLICATION_ERROR(-20xxx)', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_verifica_prestito
BEFORE INSERT ON PRESTITO
FOR EACH ROW
DECLARE
    v_in_restauro  INTEGER := 0;
    v_gia_prestata INTEGER := 0;
    v_museo_propr  OPERA.CodMuseoProprietario%TYPE;
    v_museo_osp    MOSTRA.CodMuseoOspitante%TYPE;
BEGIN
    -- 1) Verifica se l'opera e attualmente in restauro
    SELECT COUNT(*)
    INTO v_in_restauro
    FROM RESTAURO
    WHERE CodOpera = :NEW.CodOpera
      AND DataFine IS NULL;

    IF v_in_restauro > 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Prestito negato: opera attualmente in restauro.');
    END IF;

    -- 2) Verifica se l'opera e gia in prestito attivo
    SELECT COUNT(*)
    INTO v_gia_prestata
    FROM PRESTITO
    WHERE CodOpera = :NEW.CodOpera
      AND DataRestituzione IS NULL;

    IF v_gia_prestata > 0 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Prestito negato: opera gia in prestito attivo.');
    END IF;

    -- 3) Verifica divieto di autoprestito
    SELECT CodMuseoProprietario
    INTO v_museo_propr
    FROM OPERA
    WHERE CodOpera = :NEW.CodOpera;

    SELECT CodMuseoOspitante
    INTO v_museo_osp
    FROM MOSTRA
    WHERE CodMostra = :NEW.CodMostra;

    IF v_museo_propr = v_museo_osp THEN
        RAISE_APPLICATION_ERROR(-20003, 'Prestito negato: la mostra e ospitata dal museo proprietario.');
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 6,
        title: 'Funzione SQL Dinamico: opere prestate a TUTTI i musei di una lista (,)',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva una funzione PL/SQL che riceva in input una stringa contenente codici di musei separati da virgola \',\' (es. \'M1,M2,M4\'). Utilizzando obbligatoriamente SQL dinamico, la funzione deve restituire una stringa contenente CodOpera e Titolo (separati da \':\', con coppie separate da \';\') delle opere che sono state prestate ad almeno una mostra ospitata in TUTTI i musei elencati in input. Se nessun\'opera soddisfa la condizione (o la stringa in input è vuota/nulla), restituire \'NESSUNA OPERA\'. (L\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico.)',
        patterns: ['SQL Dinamico TUTTI gli ID della lista', 'Parsing manuale INSTR/SUBSTR su virgola', 'SYS_REFCURSOR + RTRIM'],
        rubric: [
          { label: 'Parsing manuale della lista su \',\' usando solo INSTR/SUBSTR/TRIM/LENGTH + conteggio v_n', points: 2 },
          { label: 'Costruzione v_query dinamica (senza ";" finale) con IN (...) e HAVING COUNT(DISTINCT CodMuseoOspitante) = v_n', points: 2 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + formattazione e caso vuoto', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION opere_prestate_tutti_musei (p_musei IN VARCHAR2)
RETURN VARCHAR2
IS
    v_str    VARCHAR2(4000);
    v_from   INTEGER := 1;
    v_pos    INTEGER;
    v_tok    VARCHAR2(100);
    v_lista  VARCHAR2(4000) := '';
    v_n      INTEGER := 0;
    v_query  VARCHAR2(4000);
    v_cur    SYS_REFCURSOR;
    v_cod    OPERA.CodOpera%TYPE;
    v_titolo OPERA.Titolo%TYPE;
    v_out    VARCHAR2(4000) := '';
BEGIN
    IF p_musei IS NULL OR LENGTH(TRIM(p_musei)) = 0 THEN
        RETURN 'NESSUNA OPERA';
    END IF;

    -- 1) Parsing della stringa separata da virgole con sole funzioni ammesse
    v_str := TRIM(p_musei) || ',';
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
        RETURN 'NESSUNA OPERA';
    END IF;
    v_lista := RTRIM(v_lista, ',');

    -- 2) Costruzione query dinamica (senza punto e virgola finale)
    v_query := 'SELECT O.CodOpera, O.Titolo '
            || 'FROM OPERA O '
            || 'JOIN PRESTITO P ON O.CodOpera = P.CodOpera '
            || 'JOIN MOSTRA M ON P.CodMostra = M.CodMostra '
            || 'WHERE M.CodMuseoOspitante IN (' || v_lista || ') '
            || 'GROUP BY O.CodOpera, O.Titolo '
            || 'HAVING COUNT(DISTINCT M.CodMuseoOspitante) = ' || v_n;

    -- 3) Apertura cursore dinamico e concatenazione risultato
    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_cod, v_titolo;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_cod || ':' || v_titolo || ';';
    END LOOP;
    CLOSE v_cur;

    IF LENGTH(v_out) = 0 THEN
        RETURN 'NESSUNA OPERA';
    END IF;
    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // SIMULAZIONE 07 — PORTO MERCANTILE, NAVI E CONTAINER (SDOPPIATO 4h — 7 ex)
  // =========================================================================
  {
    id: 'sim-07-porto-container',
    folder: 'Simulazioni',
    category: 'SIMULATION',
    title: 'Simulazione 07 — Porto Mercantile, Navi e Container',
    realDate: 'Simulazione 07 · Appello Sdoppiato 4h',
    format: 'SDOPPIATO_4H',
    durationMinutes: 240,
    domainName: 'Porto Mercantile, Scali, Navi e Container',
    domainSummary:
      'PORTO(CodPorto, Nome, Nazione, CapienzaBanchine), BANCHINA(CodPorto, NumBanchina, LunghezzaMetri, StatoOperativo), NAVE(IMO, NomeNave, Bandiera, StazzaTonn, StatoNave), SCALO(IdScalo, IMO, CodPorto, NumBanchina, DataArrivo, DataPartenza parziale, Priorita, StatoScalo), CONTAINER(CodContainer, Tipologia, PesoKg, MercePericolosa), MOVIMENTAZIONE(IdScalo, CodContainer, TipoOperazione, DataOraOperazione, CostoOperazione), ISPEZIONE(IdIspezione, CodContainer, CodPorto, DataIspezione, Esito).',
    hasAllowedFuncsBox: true,
    schema: [
      {
        name: 'PORTO',
        columns: [
          { name: 'CodPorto', pk: true },
          { name: 'Nome' },
          { name: 'Nazione' },
          { name: 'CapienzaBanchine' },
        ],
      },
      {
        name: 'BANCHINA',
        columns: [
          { name: 'CodPorto', pk: true, fk: 'PORTO.CodPorto' },
          { name: 'NumBanchina', pk: true },
          { name: 'LunghezzaMetri' },
          { name: 'StatoOperativo' },
        ],
      },
      {
        name: 'NAVE',
        columns: [
          { name: 'IMO', pk: true },
          { name: 'NomeNave' },
          { name: 'Bandiera' },
          { name: 'StazzaTonn' },
          { name: 'StatoNave' },
        ],
      },
      {
        name: 'SCALO',
        columns: [
          { name: 'IdScalo', pk: true },
          { name: 'IMO', fk: 'NAVE.IMO' },
          { name: 'CodPorto', fk: 'BANCHINA.CodPorto' },
          { name: 'NumBanchina', fk: 'BANCHINA.NumBanchina' },
          { name: 'DataArrivo' },
          { name: 'DataPartenza', nullable: true },
          { name: 'Priorita' },
          { name: 'StatoScalo' },
        ],
      },
      {
        name: 'CONTAINER',
        columns: [
          { name: 'CodContainer', pk: true },
          { name: 'Tipologia' },
          { name: 'PesoKg' },
          { name: 'MercePericolosa' },
        ],
      },
      {
        name: 'MOVIMENTAZIONE',
        columns: [
          { name: 'IdScalo', pk: true, fk: 'SCALO.IdScalo' },
          { name: 'CodContainer', pk: true, fk: 'CONTAINER.CodContainer' },
          { name: 'TipoOperazione' },
          { name: 'DataOraOperazione' },
          { name: 'CostoOperazione' },
        ],
      },
      {
        name: 'ISPEZIONE',
        columns: [
          { name: 'IdIspezione', pk: true },
          { name: 'CodContainer', fk: 'CONTAINER.CodContainer' },
          { name: 'CodPorto', fk: 'PORTO.CodPorto' },
          { name: 'DataIspezione' },
          { name: 'Esito' },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE PORTO (CodPorto TEXT PRIMARY KEY, Nome TEXT, Nazione TEXT, CapienzaBanchine INT);
      CREATE TABLE BANCHINA (CodPorto TEXT, NumBanchina INT, LunghezzaMetri REAL, StatoOperativo TEXT, PRIMARY KEY(CodPorto, NumBanchina));
      CREATE TABLE NAVE (IMO TEXT PRIMARY KEY, NomeNave TEXT, Bandiera TEXT, StazzaTonn REAL, StatoNave TEXT);
      CREATE TABLE SCALO (IdScalo TEXT PRIMARY KEY, IMO TEXT, CodPorto TEXT, NumBanchina INT, DataArrivo TEXT, DataPartenza TEXT, Priorita TEXT, StatoScalo TEXT);
      CREATE TABLE CONTAINER (CodContainer TEXT PRIMARY KEY, Tipologia TEXT, PesoKg REAL, MercePericolosa TEXT);
      CREATE TABLE MOVIMENTAZIONE (IdScalo TEXT, CodContainer TEXT, TipoOperazione TEXT, DataOraOperazione TEXT, CostoOperazione REAL, PRIMARY KEY(IdScalo, CodContainer));
      CREATE TABLE ISPEZIONE (IdIspezione TEXT PRIMARY KEY, CodContainer TEXT, CodPorto TEXT, DataIspezione TEXT, Esito TEXT);

      INSERT INTO PORTO VALUES ('P1','Genova','Italia',12);
      INSERT INTO PORTO VALUES ('P2','Trieste','Italia',10);
      INSERT INTO PORTO VALUES ('P3','Napoli','Italia',8);
      INSERT INTO PORTO VALUES ('P4','Rotterdam','Paesi Bassi',20);

      INSERT INTO BANCHINA VALUES ('P1',1,350,'ATTIVA'),('P1',2,280,'MANUTENZIONE');
      INSERT INTO BANCHINA VALUES ('P2',1,400,'ATTIVA');
      INSERT INTO BANCHINA VALUES ('P3',1,300,'ATTIVA');
      INSERT INTO BANCHINA VALUES ('P4',1,500,'ATTIVA');

      INSERT INTO NAVE VALUES ('IMO1','MSC Aurora','Italia',120000,'OPERATIVA');
      INSERT INTO NAVE VALUES ('IMO2','Maersk Tirreno','Danimarca',145000,'OPERATIVA');
      INSERT INTO NAVE VALUES ('IMO3','CMA Vesuvio','Francia',98000,'MANUTENZIONE');

      INSERT INTO SCALO VALUES ('SC1','IMO1','P1',1,'2025-05-01','2025-05-03','NORMALE','COMPLETATO');
      INSERT INTO SCALO VALUES ('SC2','IMO2','P1',1,'2025-05-05','2025-05-07','URGENTE','COMPLETATO');
      INSERT INTO SCALO VALUES ('SC3','IMO1','P2',1,'2025-05-10','2025-05-12','NORMALE','COMPLETATO');
      INSERT INTO SCALO VALUES ('SC4','IMO2','P2',1,'2025-05-14',NULL,'URGENTE','IN_CORSO');
      INSERT INTO SCALO VALUES ('SC5','IMO1','P3',1,'2025-05-16','2025-05-17','NORMALE','COMPLETATO');
      INSERT INTO SCALO VALUES ('SC6','IMO3','P4',1,'2025-05-18','2025-05-20','NORMALE','COMPLETATO');

      INSERT INTO CONTAINER VALUES ('CT1','Dry',18000,'SI');
      INSERT INTO CONTAINER VALUES ('CT2','Tank',22000,'SI');
      INSERT INTO CONTAINER VALUES ('CT3','Reefer',15000,'NO');
      INSERT INTO CONTAINER VALUES ('CT4','Tank',24000,'SI');
      INSERT INTO CONTAINER VALUES ('CT5','Dry',12000,'NO');

      INSERT INTO MOVIMENTAZIONE VALUES ('SC1','CT1','SCARICO','2025-05-01 10:00',450);
      INSERT INTO MOVIMENTAZIONE VALUES ('SC1','CT2','CARICO','2025-05-02 11:00',500);
      INSERT INTO MOVIMENTAZIONE VALUES ('SC2','CT4','SCARICO','2025-05-06 09:00',520);
      INSERT INTO MOVIMENTAZIONE VALUES ('SC2','CT3','SCARICO','2025-05-06 10:00',300);
      INSERT INTO MOVIMENTAZIONE VALUES ('SC3','CT1','CARICO','2025-05-11 08:30',460);
      INSERT INTO MOVIMENTAZIONE VALUES ('SC4','CT2','SCARICO','2025-05-14 14:00',510);
      INSERT INTO MOVIMENTAZIONE VALUES ('SC4','CT4','CARICO','2025-05-14 16:00',530);
      INSERT INTO MOVIMENTAZIONE VALUES ('SC5','CT1','SCARICO','2025-05-16 12:00',440);
      INSERT INTO MOVIMENTAZIONE VALUES ('SC6','CT3','SCARICO','2025-05-19 09:00',290);
      INSERT INTO MOVIMENTAZIONE VALUES ('SC6','CT5','CARICO','2025-05-19 10:00',250);

      INSERT INTO ISPEZIONE VALUES ('IS1','CT1','P1','2025-05-01','POSITIVO');
      INSERT INTO ISPEZIONE VALUES ('IS2','CT2','P1','2025-05-01','POSITIVO');
      INSERT INTO ISPEZIONE VALUES ('IS3','CT4','P2','2025-05-13','POSITIVO');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: 'AR: Navi che hanno fatto scalo in TUTTI i porti italiani con banchina ATTIVA',
        prompt:
          'Si scriva un\'interrogazione in Algebra Relazionale che restituisca IMO e NomeNave delle navi che hanno effettuato almeno uno scalo in TUTTI i porti italiani (Nazione = \'Italia\') dotati di almeno una banchina con StatoOperativo = \'ATTIVA\'. (Commentare i passaggi; NON usare l\'operatore di divisione).',
        patterns: ['Quantificazione universale TUTTI senza divisione ÷', 'Prodotto Cartesiano × + Doppia Differenza \\'],
        rubric: [
          { label: 'Insieme target PortiTarget (Nazione=\'Italia\' ⋈ BANCHINA StatoOperativo=\'ATTIVA\')', points: 2 },
          { label: 'Prodotto cartesiano Ideale = π_{IMO}(NAVE) × PortiTarget e differenza Mancanti = Ideale \\ Reali', points: 4 },
          { label: 'Seconda differenza NaviOk = π_{IMO}(NAVE) \\ π_{IMO}(Mancanti) + join con NAVE', points: 2 },
        ],
        solution: `\`\`\`text
-- 1) Porti italiani che possiedono almeno una banchina ATTIVA
PortiIta ← π_{CodPorto}(σ_{Nazione = 'Italia'}(PORTO))
BanchAtt ← π_{CodPorto}(σ_{StatoOperativo = 'ATTIVA'}(BANCHINA))
PortiTarget ← PortiIta ∩ BanchAtt

-- 2) Coppie (IMO, CodPorto) realmente presenti negli scali
ScaliReali ← π_{IMO, CodPorto}(SCALO)

-- 3) Costruzione di tutte le coppie ideali (ogni nave x ogni porto target)
TutteNavi ← π_{IMO}(NAVE)
Ideale ← TutteNavi × PortiTarget

-- 4) Coppie mancanti e navi che saltano almeno un porto target (NO divisione!)
Mancanti ← Ideale \\ ScaliReali
NaviEscluse ← π_{IMO}(Mancanti)

-- 5) Differenza finale e recupero NomeNave
NaviTutti ← TutteNavi \\ NaviEscluse
Ris ← π_{IMO, NomeNave}(NAVE ⋈_{NAVE.IMO = NaviTutti.IMO} NaviTutti)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: 'SQL: Porti con il MASSIMO numero di movimentazioni di container con merce pericolosa',
        prompt:
          'Scrivere un\'interrogazione SQL che restituisca CodPorto, Nome del porto e il numero di movimentazioni di container con MercePericolosa = \'SI\' effettuate presso gli scali di quel porto, limitatamente ai porti che hanno registrato il numero MASSIMO di tali movimentazioni (gestendo eventuali pari merito).',
        patterns: ['Massimo di un conteggio (pari merito)', 'CREATE VIEW + subquery scalare MAX'],
        referenceSql: `CREATE VIEW MovPericolosePorto AS
SELECT P.CodPorto, P.Nome, COUNT(*) AS NumMovPericolose
FROM PORTO AS P
JOIN SCALO AS S ON P.CodPorto = S.CodPorto
JOIN MOVIMENTAZIONE AS M ON S.IdScalo = M.IdScalo
JOIN CONTAINER AS C ON M.CodContainer = C.CodContainer
WHERE C.MercePericolosa = 'SI'
GROUP BY P.CodPorto, P.Nome;

SELECT M1.CodPorto, M1.Nome, M1.NumMovPericolose
FROM MovPericolosePorto AS M1
WHERE M1.NumMovPericolose = (
    SELECT MAX(M2.NumMovPericolose)
    FROM MovPericolosePorto AS M2
)
ORDER BY M1.CodPorto ASC;`,
        rubric: [
          { label: 'CREATE VIEW MovPericolosePorto con join PORTO→SCALO→MOVIMENTAZIONE→CONTAINER e filtro MercePericolosa=\'SI\'', points: 4 },
          { label: 'GROUP BY (P.CodPorto, P.Nome) e COUNT(*)', points: 2 },
          { label: 'Selezione del massimo con subquery scalare = (SELECT MAX(...)) senza LIMIT/RANK', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE VIEW MovPericolosePorto AS
SELECT P.CodPorto, P.Nome, COUNT(*) AS NumMovPericolose
FROM PORTO AS P
JOIN SCALO AS S ON P.CodPorto = S.CodPorto
JOIN MOVIMENTAZIONE AS M ON S.IdScalo = M.IdScalo
JOIN CONTAINER AS C ON M.CodContainer = C.CodContainer
WHERE C.MercePericolosa = 'SI'
GROUP BY P.CodPorto, P.Nome;

SELECT M1.CodPorto, M1.Nome, M1.NumMovPericolose
FROM MovPericolosePorto AS M1
WHERE M1.NumMovPericolose = (
    SELECT MAX(M2.NumMovPericolose)
    FROM MovPericolosePorto AS M2
)
ORDER BY M1.CodPorto ASC;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: 'Vincoli: peso container, scalo completato, PK banchina, FK composta, ispezione pericolosi',
        prompt:
          'Codificare i seguenti vincoli nel modo più adeguato, specificandone la tipologia:\n1. Il peso di un container deve essere strettamente positivo e non superiore a 30000 kg.\n2. In uno scalo, se StatoScalo = \'COMPLETATO\' allora DataPartenza deve essere valorizzata e non precedente a DataArrivo.\n3. Un porto non può avere due banchine con lo stesso numero di banchina.\n4. Ogni scalo deve fare riferimento a una banchina effettivamente esistente nel porto indicato.\n5. Ogni container con MercePericolosa = \'SI\' movimentato in uno scalo deve aver superato un\'ispezione (Esito = \'POSITIVO\') nello stesso porto in data non successiva alla DataOraOperazione.',
        patterns: ['Dominio intervallo', 'Ennupla implicazione (NOT P) OR Q', 'PK composta', 'FK composta', 'Assertion doppia negazione'],
        rubric: [
          { label: '1. DOMINIO: CHECK (PesoKg > 0 AND PesoKg <= 30000)', points: 1 },
          { label: '2. ENNUPLA: CHECK ((NOT (StatoScalo = \'COMPLETATO\')) OR (DataPartenza IS NOT NULL AND DataPartenza >= DataArrivo))', points: 1.5 },
          { label: '3. INTRARELAZIONALE: PRIMARY KEY (CodPorto, NumBanchina) su BANCHINA', points: 1 },
          { label: '4. INTERRELAZIONALE: FK composta (CodPorto, NumBanchina) → BANCHINA(CodPorto, NumBanchina)', points: 1.5 },
          { label: '5. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (... NOT EXISTS ispezione positiva nello stesso porto)', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO**
\`\`\`sql
-- Tipologia: Vincolo di DOMINIO
ALTER TABLE CONTAINER
ADD CONSTRAINT chk_peso_container
CHECK (PesoKg > 0 AND PesoKg <= 30000);
\`\`\`

2. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE SCALO
ADD CONSTRAINT chk_scalo_completato
CHECK ((NOT (StatoScalo = 'COMPLETATO')) OR (DataPartenza IS NOT NULL AND DataPartenza >= DataArrivo));
\`\`\`

3. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTRARELAZIONALE
ALTER TABLE BANCHINA
ADD CONSTRAINT pk_banchina
PRIMARY KEY (CodPorto, NumBanchina);
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
ALTER TABLE SCALO
ADD CONSTRAINT fk_scalo_banchina
FOREIGN KEY (CodPorto, NumBanchina) REFERENCES BANCHINA(CodPorto, NumBanchina);
\`\`\`

5. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_ispezione_pericolosi
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM MOVIMENTAZIONE AS M
        JOIN SCALO AS S ON M.IdScalo = S.IdScalo
        JOIN CONTAINER AS C ON M.CodContainer = C.CodContainer
        WHERE C.MercePericolosa = 'SI'
          AND NOT EXISTS (
              SELECT 1
              FROM ISPEZIONE AS I
              WHERE I.CodContainer = M.CodContainer
                AND I.CodPorto = S.CodPorto
                AND I.Esito = 'POSITIVO'
                AND I.DataIspezione <= M.DataOraOperazione
          )
    )
);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: 'Ristrutturazione UML: Imbarcazione (Strat. 1) e Operatore_Portuale (Strat. 3)',
        prompt:
          'Dato il diagramma delle classi concettuale del sistema portuale:\n- Effettuare la ristrutturazione completa motivando ogni scelta sulle gerarchie e sui vincoli residui (5 punti);\n- Definire il modello logico relazionale coerente con la ristrutturazione (3 punti).',
        patterns: ['Doppia gerarchia mista', 'Strategia 1 (verso il basso) su totale/disgiunta', 'Strategia 3 su parziale/overlapping'],
        umlSpec: {
          summary:
            'Imbarcazione(+IMO, +Nome, +Stazza) ← Portacontainer(+CapacitaTEU) e Petroliera(+CapacitaBarili, +DoppioScafo) {totale/disgiunta}; Imbarcazione 0..* — 1 Compagnia_Marittima(+CodCompagnia, +RagioneSociale); Portacontainer 0..* — 0..* Terminal_Container(+CodTerminal, +NomeTerminal); Petroliera 0..* — 0..* Molo_Petroli(+CodMolo, +CapacitaStoccaggio); Operatore_Portuale(+CF, +Nome, +Cognome) ← Gruista(+PatenteGru) e Ispettore_Doganale(+MatricolaDogana) {parziale/overlapping}; Operatore_Portuale 1..* — 0..* Turno(+DataTurno, +FasciaOraria); Ispettore_Doganale 1 — 0..* Controllo(+DataControllo, +Esito).',
          originalMermaid: `classDiagram
  class Compagnia_Marittima {
    +CodCompagnia
    +RagioneSociale
  }
  class Imbarcazione {
    +IMO
    +Nome
    +Stazza
  }
  class Portacontainer {
    +CapacitaTEU
  }
  class Petroliera {
    +CapacitaBarili
    +DoppioScafo
  }
  class Terminal_Container {
    +CodTerminal
    +NomeTerminal
  }
  class Molo_Petroli {
    +CodMolo
    +CapacitaStoccaggio
  }
  class Operatore_Portuale {
    +CF
    +Nome
    +Cognome
  }
  class Gruista {
    +PatenteGru
  }
  class Ispettore_Doganale {
    +MatricolaDogana
  }
  class Turno {
    +DataTurno
    +FasciaOraria
  }
  class Controllo {
    +DataControllo
    +Esito
  }
  Imbarcazione <|-- Portacontainer
  Imbarcazione <|-- Petroliera
  Imbarcazione "0..*" -- "1" Compagnia_Marittima : posseduta_da
  Portacontainer "0..*" -- "0..*" Terminal_Container : attracca_a
  Petroliera "0..*" -- "0..*" Molo_Petroli : scarica_a
  Operatore_Portuale <|-- Gruista
  Operatore_Portuale <|-- Ispettore_Doganale
  Operatore_Portuale "1..*" -- "0..*" Turno : svolge
  Ispettore_Doganale "1" -- "0..*" Controllo : effettua`,
          mnCount: 3,
          minTablesHint: 12,
          hierarchies: [
            {
              id: 'h_imb',
              parent: 'Imbarcazione',
              children: ['Portacontainer', 'Petroliera'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S1_FIGLI',
              hint: 'Totale/disgiunta con associazioni specializzate sui figli: Strategia 1 elimina il padre e sdoppia l\'associazione verso Compagnia_Marittima mantenendo le cardinalità 0..* — 1.',
            },
            {
              id: 'h_op',
              parent: 'Operatore_Portuale',
              children: ['Gruista', 'Ispettore_Doganale'],
              recommendedKind: 'parziale/overlapping',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Parziale/overlapping: Strategia 1 è VIETATA! Strategia 3 (1 — 0..1) preserva unica l\'associazione verso Turno e mantiene separata Controllo su Ispettore_Doganale.',
            },
          ],
          referenceMermaid: `classDiagram
  class Compagnia_Marittima {
    +CodCompagnia PK
    +RagioneSociale
  }
  class Portacontainer {
    +IMO PK
    +Nome
    +Stazza
    +CapacitaTEU
  }
  class Petroliera {
    +IMO PK
    +Nome
    +Stazza
    +CapacitaBarili
    +DoppioScafo
  }
  class Terminal_Container {
    +CodTerminal PK
    +NomeTerminal
  }
  class Molo_Petroli {
    +CodMolo PK
    +CapacitaStoccaggio
  }
  class Operatore_Portuale {
    +CF PK
    +Nome
    +Cognome
  }
  class Gruista {
    +CF PK_FK
    +PatenteGru
  }
  class Ispettore_Doganale {
    +CF PK_FK
    +MatricolaDogana
  }
  class Turno {
    +IdTurno PK
    +DataTurno
    +FasciaOraria
  }
  class Controllo {
    +IdControllo PK
    +DataControllo
    +Esito
  }
  Portacontainer "0..*" -- "1" Compagnia_Marittima : posseduta_da
  Petroliera "0..*" -- "1" Compagnia_Marittima : posseduta_da
  Portacontainer "0..*" -- "0..*" Terminal_Container : attracca_a
  Petroliera "0..*" -- "0..*" Molo_Petroli : scarica_a
  Operatore_Portuale "1" -- "0..1" Gruista : is_gruista
  Operatore_Portuale "1" -- "0..1" Ispettore_Doganale : is_ispettore
  Operatore_Portuale "1..*" -- "0..*" Turno : svolge
  Ispettore_Doganale "1" -- "0..*" Controllo : effettua`,
        },
        rubric: [
          { label: 'Gerarchia Imbarcazione {totale/disgiunta} → Strategia 1 con sdoppiamento associazione Compagnia_Marittima a cardinalità invariate (0..* — 1)', points: 2.5 },
          { label: 'Gerarchia Operatore_Portuale {parziale/overlapping} → Strategia 3 (1 — 0..1) spiegando perché S1 è vietata', points: 2.5 },
          { label: 'Modello logico completo (13 tabelle, 3 ponti M:N, PK/FK 100% coerenti con S1+S3)', points: 3 },
        ],
        solution: `### 1. Ristrutturazione e Motivazioni
1. **Gerarchia \`Imbarcazione\` (\`{totale/disgiunta}\`) — Strategia 1 (accorpamento verso il basso sui figli)**:
   - Ammessa perché la gerarchia è **totale e disgiunta** (nessuna imbarcazione generica e nessuna nave può essere contemporaneamente portacontainer e petroliera).
   - Le sottoclassi hanno attributi e associazioni M:N completamente separate (\`Terminal_Container\` vs \`Molo_Petroli\`).
   - La classe padre \`Imbarcazione\` viene eliminata: i suoi attributi (\`IMO\`, \`Nome\`, \`Stazza\`) e l'associazione \`posseduta_da\` verso \`Compagnia_Marittima\` vengono replicati su \`Portacontainer\` e \`Petroliera\` **mantenendo invariate le cardinalità \`0..* — 1\`**.
   - *Vincolo residuo*: l'identificativo \`IMO\` deve essere disgiunto tra le tabelle \`PORTACONTAINER\` e \`PETROLIERA\`.
2. **Gerarchia \`Operatore_Portuale\` (\`{parziale/overlapping}\`) — Strategia 3 (associazioni \`1 — 0..1\`)**:
   - La Strategia 1 è **esplicitamente vietata** perché la gerarchia è sia parziale (esistono operatori generici) sia overlapping (un operatore può essere sia gruista sia ispettore).
   - Con la Strategia 3 si sostituisce l'ereditarietà con due associazioni \`1 — 0..1\` verso \`Gruista\` e \`Ispettore_Doganale\`. Poiché la gerarchia è parziale e overlapping, non occorre aggiungere vincoli di totalità o mutua esclusione tra le due associazioni.
3. **Chiavi surrogate (Passo 4)**:
   - Si aggiungono \`IdTurno\` a \`Turno\` e \`IdControllo\` a \`Controllo\`.

### 2. Modello Logico Relazionale
- \`COMPAGNIA_MARITTIMA(__CodCompagnia__, RagioneSociale)\`
- \`PORTACONTAINER(__IMO__, Nome, Stazza, CapacitaTEU, CodCompagnia)\`
- \`PETROLIERA(__IMO__, Nome, Stazza, CapacitaBarili, DoppioScafo, CodCompagnia)\`
- \`TERMINAL_CONTAINER(__CodTerminal__, NomeTerminal)\`
- \`MOLO_PETROLI(__CodMolo__, CapacitaStoccaggio)\`
- \`ATTRACCA_A(__IMO, CodTerminal__)\`
- \`SCARICA_A(__IMO, CodMolo__)\`
- \`OPERATORE_PORTUALE(__CF__, Nome, Cognome)\`
- \`GRUISTA(__CF__, PatenteGru)\`
- \`ISPETTORE_DOGANALE(__CF__, MatricolaDogana)\`
- \`TURNO(__IdTurno__, DataTurno, FasciaOraria)\`
- \`SVOLGE(__CF, IdTurno__)\`
- \`CONTROLLO(__IdControllo__, DataControllo, Esito, CF_Ispettore)\`

**Chiavi Esterne (FK)**:
- \`FK: PORTACONTAINER.CodCompagnia → COMPAGNIA_MARITTIMA.CodCompagnia\`
- \`FK: PETROLIERA.CodCompagnia → COMPAGNIA_MARITTIMA.CodCompagnia\`
- \`FK: ATTRACCA_A.IMO → PORTACONTAINER.IMO\`
- \`FK: ATTRACCA_A.CodTerminal → TERMINAL_CONTAINER.CodTerminal\`
- \`FK: SCARICA_A.IMO → PETROLIERA.IMO\`
- \`FK: SCARICA_A.CodMolo → MOLO_PETROLI.CodMolo\`
- \`FK: GRUISTA.CF → OPERATORE_PORTUALE.CF\`
- \`FK: ISPETTORE_DOGANALE.CF → OPERATORE_PORTUALE.CF\`
- \`FK: SVOLGE.CF → OPERATORE_PORTUALE.CF\`
- \`FK: SVOLGE.IdTurno → TURNO.IdTurno\`
- \`FK: CONTROLLO.CF_Ispettore → ISPETTORE_DOGANALE.CF\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 7,
        title: 'Trigger 1: blocco scalo URGENTE se banchina non ATTIVA o nave non OPERATIVA',
        hasAllowedFuncsBox: true,
        prompt:
          'Si implementi un trigger Oracle PL/SQL che impedisca l\'inserimento di uno scalo con Priorita = \'URGENTE\' se la banchina assegnata non ha StatoOperativo = \'ATTIVA\' oppure se la nave non ha StatoNave = \'OPERATIVA\'.',
        patterns: ['Trigger validazione BEFORE INSERT', 'Clausola WHEN', 'RAISE_APPLICATION_ERROR'],
        rubric: [
          { label: 'BEFORE INSERT ON SCALO FOR EACH ROW WHEN (NEW.Priorita = \'URGENTE\')', points: 2 },
          { label: 'Lettura StatoOperativo da BANCHINA (su CodPorto, NumBanchina) e StatoNave da NAVE (su IMO)', points: 3 },
          { label: 'Controllo IF con RAISE_APPLICATION_ERROR(-20001, ...)', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_blocco_scalo_urgente
BEFORE INSERT ON SCALO
FOR EACH ROW
WHEN (NEW.Priorita = 'URGENTE')
DECLARE
    v_stato_banch BANCHINA.StatoOperativo%TYPE;
    v_stato_nave  NAVE.StatoNave%TYPE;
BEGIN
    SELECT StatoOperativo
    INTO v_stato_banch
    FROM BANCHINA
    WHERE CodPorto = :NEW.CodPorto
      AND NumBanchina = :NEW.NumBanchina;

    SELECT StatoNave
    INTO v_stato_nave
    FROM NAVE
    WHERE IMO = :NEW.IMO;

    IF v_stato_banch <> 'ATTIVA' OR v_stato_nave <> 'OPERATIVA' THEN
        RAISE_APPLICATION_ERROR(-20001, 'Scalo urgente negato: banchina non attiva o nave non operativa.');
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 12,
        title: 'Trigger 2 complesso: banchina occupata, nave già attraccata e inizializzazione scalo',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva un trigger Oracle PL/SQL attivato all\'inserimento di un nuovo SCALO che esegua in ordine:\n1. Verifichi che sulla stessa banchina (CodPorto, NumBanchina) non sia già presente uno scalo con StatoScalo = \'IN_CORSO\'; in caso contrario stampi IdScalo, IMO e DataArrivo degli scali attivi con DBMS_OUTPUT.PUT_LINE e sollevi errore.\n2. Verifichi che la stessa nave (IMO) non abbia già un altro scalo con DataPartenza IS NULL (nave già attraccata altrove); in tal caso blocchi con errore.\n3. Se tutti i controlli hanno successo, imposti :NEW.DataArrivo := SYSDATE qualora sia NULL e imposti :NEW.StatoScalo := \'IN_CORSO\'.',
        patterns: ['Trigger BEFORE INSERT multi-step', 'Cursore esplicito + DBMS_OUTPUT', 'Modifica :NEW + SYSDATE'],
        rubric: [
          { label: 'BEFORE INSERT ON SCALO FOR EACH ROW (necessario per modificare :NEW)', points: 2 },
          { label: 'Controllo 1: cursore scali IN_CORSO sulla banchina + DBMS_OUTPUT.PUT_LINE + RAISE_APPLICATION_ERROR', points: 4 },
          { label: 'Controllo 2: SELECT COUNT(*) nave già con DataPartenza IS NULL + RAISE_APPLICATION_ERROR', points: 3 },
          { label: 'Impostazione condizionale :NEW.DataArrivo := SYSDATE e :NEW.StatoScalo := \'IN_CORSO\'', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_gestione_nuovo_scalo
BEFORE INSERT ON SCALO
FOR EACH ROW
DECLARE
    CURSOR c_banchina_occ IS
        SELECT IdScalo, IMO, DataArrivo
        FROM SCALO
        WHERE CodPorto = :NEW.CodPorto
          AND NumBanchina = :NEW.NumBanchina
          AND StatoScalo = 'IN_CORSO';

    v_rec       c_banchina_occ%ROWTYPE;
    v_occupata  INTEGER := 0;
    v_nave_att  INTEGER := 0;
BEGIN
    -- 1) Controllo banchina gia occupata da uno scalo IN_CORSO
    OPEN c_banchina_occ;
    LOOP
        FETCH c_banchina_occ INTO v_rec;
        EXIT WHEN c_banchina_occ%NOTFOUND;
        v_occupata := 1;
        DBMS_OUTPUT.PUT_LINE(v_rec.IdScalo || ', ' || v_rec.IMO || ', ' || v_rec.DataArrivo);
    END LOOP;
    CLOSE c_banchina_occ;

    IF v_occupata = 1 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Banchina gia occupata da uno scalo IN_CORSO.');
    END IF;

    -- 2) Controllo se la nave ha gia uno scalo aperto (DataPartenza IS NULL)
    SELECT COUNT(*)
    INTO v_nave_att
    FROM SCALO
    WHERE IMO = :NEW.IMO
      AND DataPartenza IS NULL;

    IF v_nave_att > 0 THEN
        RAISE_APPLICATION_ERROR(-20003, 'La nave risulta gia attraccata in un altro scalo aperto.');
    END IF;

    -- 3) Inizializzazione automatica data arrivo e stato
    IF :NEW.DataArrivo IS NULL THEN
        :NEW.DataArrivo := SYSDATE;
    END IF;
    :NEW.StatoScalo := 'IN_CORSO';
END;
/
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 12,
        title: 'Procedura SQL Dinamico: conteggio dinamico su tabella/colonna con Data Dictionary',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva una procedura PL/SQL che riceva in input il nome di una tabella (p_tabella), il nome di una colonna testuale (p_colonna) e una lista di valori ammessi separati da \';\' (p_valori). Assumendo che p_tabella e p_colonna siano passati in maiuscolo come nel Data Dictionary Oracle, la procedura deve:\n1. Verificare tramite ALL_ALL_TABLES e ALL_TAB_COLUMNS che la tabella e la colonna esistano (altrimenti sollevare RAISE_APPLICATION_ERROR);\n2. Estrarre i valori da p_valori usando solo le funzioni stringa ammesse;\n3. Eseguire obbligatoriamente in SQL dinamico (EXECUTE IMMEDIATE ... INTO) il conteggio delle righe in cui p_colonna assume uno dei valori indicati e stamparlo con DBMS_OUTPUT.PUT_LINE. (L\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico.)',
        patterns: ['Validazione Data Dictionary ALL_ALL_TABLES/ALL_TAB_COLUMNS', 'Parsing INSTR/SUBSTR su ;', 'EXECUTE IMMEDIATE ... INTO'],
        rubric: [
          { label: 'Controlli su ALL_ALL_TABLES e ALL_TAB_COLUMNS con RAISE_APPLICATION_ERROR se inesistenti', points: 4 },
          { label: 'Parsing p_valori con INSTR/SUBSTR/TRIM/LENGTH/RTRIM + gestione lista vuota', points: 4 },
          { label: 'Costruzione v_query dinamica (senza ";" finale) + EXECUTE IMMEDIATE v_query INTO v_tot + DBMS_OUTPUT', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE conta_righe_dinamico (
    p_tabella IN VARCHAR2,
    p_colonna IN VARCHAR2,
    p_valori  IN VARCHAR2
)
IS
    v_tab     VARCHAR2(128);
    v_col     VARCHAR2(128);
    v_esiste  INTEGER := 0;
    v_str     VARCHAR2(4000);
    v_from    INTEGER := 1;
    v_pos     INTEGER;
    v_tok     VARCHAR2(200);
    v_lista   VARCHAR2(4000) := '';
    v_n       INTEGER := 0;
    v_query   VARCHAR2(4000);
    v_totale  INTEGER := 0;
BEGIN
    v_tab := TRIM(p_tabella);
    v_col := TRIM(p_colonna);

    -- 1) Verifica esistenza tabella nel Data Dictionary
    SELECT COUNT(*)
    INTO v_esiste
    FROM ALL_ALL_TABLES
    WHERE TABLE_NAME = v_tab;

    IF v_esiste = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, 'Tabella inesistente nel Data Dictionary.');
    END IF;

    -- 2) Verifica esistenza colonna nella tabella
    SELECT COUNT(*)
    INTO v_esiste
    FROM ALL_TAB_COLUMNS
    WHERE TABLE_NAME = v_tab
      AND COLUMN_NAME = v_col;

    IF v_esiste = 0 THEN
        RAISE_APPLICATION_ERROR(-20011, 'Colonna inesistente nella tabella indicata.');
    END IF;

    -- 3) Parsing valori separati da ';'
    IF p_valori IS NULL OR LENGTH(TRIM(p_valori)) = 0 THEN
        DBMS_OUTPUT.PUT_LINE('Totale righe trovate: 0');
        RETURN;
    END IF;

    v_str := TRIM(p_valori) || ';';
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
        DBMS_OUTPUT.PUT_LINE('Totale righe trovate: 0');
        RETURN;
    END IF;
    v_lista := RTRIM(v_lista, ',');

    -- 4) Costruzione ed esecuzione query dinamica (senza ';' finale)
    v_query := 'SELECT COUNT(*) FROM ' || v_tab
            || ' WHERE ' || v_col || ' IN (' || v_lista || ')';

    EXECUTE IMMEDIATE v_query INTO v_totale;
    DBMS_OUTPUT.PUT_LINE('Totale righe trovate: ' || v_totale);
END;
/
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // SIMULAZIONE 08 — CLINICA VETERINARIA, ANIMALI E TERAPIE (2,5h — 6 ex)
  // =========================================================================
  {
    id: 'sim-08-clinica-veterinaria',
    folder: 'Simulazioni',
    category: 'SIMULATION',
    title: 'Simulazione 08 — Clinica Veterinaria, Animali e Terapie',
    realDate: 'Simulazione 08 · Appello Completo 2,5h',
    format: 'COMPLETO_2_5H',
    durationMinutes: 150,
    domainName: 'Clinica Veterinaria, Visite e Prescrizioni',
    domainSummary:
      'PROPRIETARIO(CF, Nome, Cognome, Telefono, Citta), ANIMALE(Microchip, NomeAnimale, Specie, Razza, AnnoNascita, CF), VETERINARIO(CodVet, Nome, Cognome, Specializzazione, TariffaBase), VISITA(IdVisita, Microchip, CodVet, DataVisita, Diagnosi parziale, Urgenza), FARMACO(CodFarmaco, NomeCommerciale, PrincipioAttivo, CostoUnitario), PRESCRIZIONE(IdVisita, CodFarmaco, DosaggioMg, GiorniTerapia).',
    hasAllowedFuncsBox: true,
    schema: [
      {
        name: 'PROPRIETARIO',
        columns: [
          { name: 'CF', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Telefono' },
          { name: 'Citta' },
        ],
      },
      {
        name: 'ANIMALE',
        columns: [
          { name: 'Microchip', pk: true },
          { name: 'NomeAnimale' },
          { name: 'Specie' },
          { name: 'Razza' },
          { name: 'AnnoNascita' },
          { name: 'CF', fk: 'PROPRIETARIO.CF' },
        ],
      },
      {
        name: 'VETERINARIO',
        columns: [
          { name: 'CodVet', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Specializzazione' },
          { name: 'TariffaBase' },
        ],
      },
      {
        name: 'VISITA',
        columns: [
          { name: 'IdVisita', pk: true },
          { name: 'Microchip', fk: 'ANIMALE.Microchip' },
          { name: 'CodVet', fk: 'VETERINARIO.CodVet' },
          { name: 'DataVisita' },
          { name: 'Diagnosi', nullable: true },
          { name: 'Urgenza' },
        ],
      },
      {
        name: 'FARMACO',
        columns: [
          { name: 'CodFarmaco', pk: true },
          { name: 'NomeCommerciale' },
          { name: 'PrincipioAttivo' },
          { name: 'CostoUnitario' },
        ],
      },
      {
        name: 'PRESCRIZIONE',
        columns: [
          { name: 'IdVisita', pk: true, fk: 'VISITA.IdVisita' },
          { name: 'CodFarmaco', pk: true, fk: 'FARMACO.CodFarmaco' },
          { name: 'DosaggioMg' },
          { name: 'GiorniTerapia' },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE PROPRIETARIO (CF TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Telefono TEXT, Citta TEXT);
      CREATE TABLE ANIMALE (Microchip TEXT PRIMARY KEY, NomeAnimale TEXT, Specie TEXT, Razza TEXT, AnnoNascita INT, CF TEXT);
      CREATE TABLE VETERINARIO (CodVet TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Specializzazione TEXT, TariffaBase REAL);
      CREATE TABLE VISITA (IdVisita TEXT PRIMARY KEY, Microchip TEXT, CodVet TEXT, DataVisita TEXT, Diagnosi TEXT, Urgenza TEXT);
      CREATE TABLE FARMACO (CodFarmaco TEXT PRIMARY KEY, NomeCommerciale TEXT, PrincipioAttivo TEXT, CostoUnitario REAL);
      CREATE TABLE PRESCRIZIONE (IdVisita TEXT, CodFarmaco TEXT, DosaggioMg REAL, GiorniTerapia INT, PRIMARY KEY(IdVisita, CodFarmaco));

      INSERT INTO PROPRIETARIO VALUES ('PR1','Anna','Esposito','333111','Napoli');
      INSERT INTO PROPRIETARIO VALUES ('PR2','Marco','De Luca','333222','Salerno');
      INSERT INTO PROPRIETARIO VALUES ('PR3','Sara','Russo','333333','Caserta');

      INSERT INTO ANIMALE VALUES ('MC1','Rex','Cane','Pastore',2020,'PR1');
      INSERT INTO ANIMALE VALUES ('MC2','Milo','Gatto','Europeo',2022,'PR1');
      INSERT INTO ANIMALE VALUES ('MC3','Luna','Cane','Beagle',2019,'PR2');
      INSERT INTO ANIMALE VALUES ('MC4','Kira','Cane','Labrador',2021,'PR3');
      INSERT INTO ANIMALE VALUES ('MC5','Briciola','Coniglio','Nano',2023,'PR3');

      INSERT INTO VETERINARIO VALUES ('V1','Elena','Conti','ProntoSoccorso',70);
      INSERT INTO VETERINARIO VALUES ('V2','Paolo','Greco','Chirurgia',90);
      INSERT INTO VETERINARIO VALUES ('V3','Giulia','Moretti','Dermatologia',60);

      INSERT INTO VISITA VALUES ('VS1','MC1','V3','2025-01-10','Dermatite','NO');
      INSERT INTO VISITA VALUES ('VS2','MC1','V1','2025-06-15','Trauma lieve','SI');
      INSERT INTO VISITA VALUES ('VS3','MC2','V3','2025-04-20',NULL,'NO');
      INSERT INTO VISITA VALUES ('VS4','MC3','V2','2025-03-05','Otite acuta','SI');
      INSERT INTO VISITA VALUES ('VS5','MC3','V1','2025-07-01','Controllo','NO');
      INSERT INTO VISITA VALUES ('VS6','MC4','V1','2025-05-12','Allergia','SI');

      INSERT INTO FARMACO VALUES ('F1','CortiVet','Cortisone',12);
      INSERT INTO FARMACO VALUES ('F2','AmoxiPet','Amoxicillina',8);
      INSERT INTO FARMACO VALUES ('F3','DolorStop','Meloxicam',15);

      INSERT INTO PRESCRIZIONE VALUES ('VS1','F1',25,5);
      INSERT INTO PRESCRIZIONE VALUES ('VS2','F2',40,7);
      INSERT INTO PRESCRIZIONE VALUES ('VS2','F3',10,4);
      INSERT INTO PRESCRIZIONE VALUES ('VS4','F2',30,10);
      INSERT INTO PRESCRIZIONE VALUES ('VS6','F1',60,5);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 5,
        title: 'AR: Cani con visita urgente e mai Cortisone, con conteggio visite',
        prompt:
          'Si scriva un\'interrogazione in Algebra Relazionale che restituisca Microchip, NomeAnimale e il numero complessivo di visite effettuate, per gli animali di specie \'Cane\' che hanno sostenuto almeno una visita urgente (Urgenza = \'SI\'), ma non hanno mai ricevuto prescrizioni di farmaci con PrincipioAttivo = \'Cortisone\'. (Commentare i passaggi).',
        patterns: ['Logica negata (\\)', 'Aggregazione ℱ_{COUNT} + ridenominazione ρ'],
        rubric: [
          { label: 'CaniUrgenti (Specie=\'Cane\' ⋈ VISITA Urgenza=\'SI\')', points: 1.5 },
          { label: 'AnimaliCortisone (FARMACO PrincipioAttivo=\'Cortisone\' ⋈ PRESCRIZIONE ⋈ VISITA) + differenza \\', points: 2 },
          { label: 'Conteggio visite per Microchip con (Microchip) ℱ_{COUNT(IdVisita)} + ρ + proiezione finale', points: 1.5 },
        ],
        solution: `\`\`\`text
-- 1) Cani che hanno effettuato almeno una visita urgente
Cani ← π_{Microchip, NomeAnimale}(σ_{Specie = 'Cane'}(ANIMALE))
VisUrg ← π_{Microchip}(σ_{Urgenza = 'SI'}(VISITA))
CaniUrg ← π_{Microchip}(Cani ⋈_{Cani.Microchip = VisUrg.Microchip} VisUrg)

-- 2) Animali che hanno ricevuto almeno una prescrizione di Cortisone
FarmCort ← π_{CodFarmaco}(σ_{PrincipioAttivo = 'Cortisone'}(FARMACO))
VisCort ← π_{IdVisita}(PRESCRIZIONE ⋈_{PRESCRIZIONE.CodFarmaco = FarmCort.CodFarmaco} FarmCort)
AnimCort ← π_{Microchip}(VISITA ⋈_{VISITA.IdVisita = VisCort.IdVisita} VisCort)

-- 3) Differenza: cani con visita urgente e mai trattati con Cortisone
CaniTarget ← CaniUrg \\ AnimCort

-- 4) Conteggio complessivo delle visite per ogni animale (rinominando l'attributo aggregato)
ConteggioVisite ← ρ_{ConteggioVisite(Microchip, NumVisite)}(
    (Microchip) ℱ_{COUNT(IdVisita)}(VISITA)
)

-- 5) Join finale per restituire Microchip, NomeAnimale, NumVisite
Ris ← π_{Microchip, NomeAnimale, NumVisite}(
    (CaniTarget ⋈_{CaniTarget.Microchip = Cani.Microchip} Cani)
    ⋈_{CaniTarget.Microchip = ConteggioVisite.Microchip} ConteggioVisite
)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 6,
        title: 'SQL: Costo farmaci prescritti nell\'ULTIMA visita di ciascun animale visitato',
        prompt:
          'Scrivere un\'interrogazione SQL che restituisca CF e Cognome del proprietario, Microchip e NomeAnimale di ogni animale che ha effettuato almeno una visita, insieme al costo complessivo dei farmaci prescritti (calcolato come SUM(CostoUnitario * GiorniTerapia)) nella sua ULTIMA visita (data più recente), riportando 0 se nell\'ultima visita non è stato prescritto alcun farmaco.',
        patterns: ['Ultimo evento per entità (MAX DataVisita correlato)', 'CREATE VIEW + LEFT OUTER JOIN + NVL'],
        referenceSql: `CREATE VIEW UltimaVisitaAnimale AS
SELECT V.IdVisita, V.Microchip
FROM VISITA AS V
WHERE V.DataVisita = (
    SELECT MAX(V2.DataVisita)
    FROM VISITA AS V2
    WHERE V2.Microchip = V.Microchip
);

SELECT P.CF, P.Cognome, A.Microchip, A.NomeAnimale, NVL(SUM(F.CostoUnitario * PR.GiorniTerapia), 0) AS CostoFarmaciUltimaVisita
FROM UltimaVisitaAnimale AS U
JOIN ANIMALE AS A ON U.Microchip = A.Microchip
JOIN PROPRIETARIO AS P ON A.CF = P.CF
LEFT OUTER JOIN PRESCRIZIONE AS PR ON U.IdVisita = PR.IdVisita
LEFT OUTER JOIN FARMACO AS F ON PR.CodFarmaco = F.CodFarmaco
GROUP BY P.CF, P.Cognome, A.Microchip, A.NomeAnimale
ORDER BY A.Microchip ASC;`,
        rubric: [
          { label: 'CREATE VIEW UltimaVisitaAnimale con MAX(DataVisita) correlato su Microchip', points: 2.5 },
          { label: 'LEFT OUTER JOIN con PRESCRIZIONE e FARMACO + NVL(SUM(CostoUnitario * GiorniTerapia), 0)', points: 2.5 },
          { label: 'GROUP BY coerente con tutti gli attributi non aggregati della SELECT', points: 1 },
        ],
        solution: `\`\`\`sql
CREATE VIEW UltimaVisitaAnimale AS
SELECT V.IdVisita, V.Microchip
FROM VISITA AS V
WHERE V.DataVisita = (
    SELECT MAX(V2.DataVisita)
    FROM VISITA AS V2
    WHERE V2.Microchip = V.Microchip
);

SELECT P.CF, P.Cognome, A.Microchip, A.NomeAnimale, NVL(SUM(F.CostoUnitario * PR.GiorniTerapia), 0) AS CostoFarmaciUltimaVisita
FROM UltimaVisitaAnimale AS U
JOIN ANIMALE AS A ON U.Microchip = A.Microchip
JOIN PROPRIETARIO AS P ON A.CF = P.CF
LEFT OUTER JOIN PRESCRIZIONE AS PR ON U.IdVisita = PR.IdVisita
LEFT OUTER JOIN FARMACO AS F ON PR.CodFarmaco = F.CodFarmaco
GROUP BY P.CF, P.Cognome, A.Microchip, A.NomeAnimale
ORDER BY A.Microchip ASC;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 5,
        title: 'Vincoli: dominio Urgenza, ennupla terapia, unicità nome animale, urgenza⇒specialista',
        prompt:
          'Si implementino nel modo più adeguato i seguenti vincoli specificandone la tipologia:\n1. L\'attributo Urgenza di VISITA deve essere valorizzato e può assumere solo i valori \'SI\' oppure \'NO\'.\n2. In PRESCRIZIONE, sia DosaggioMg sia GiorniTerapia devono essere strettamente positivi.\n3. Uno stesso proprietario non può possedere due animali con lo stesso NomeAnimale.\n4. Una visita con Urgenza = \'SI\' può essere effettuata solo da un veterinario con Specializzazione = \'ProntoSoccorso\' oppure \'Chirurgia\'.',
        patterns: ['Dominio IN + NOT NULL', 'Ennupla multi-attributo', 'Intrarelazionale UNIQUE composta', 'Assertion Interrelazionale'],
        rubric: [
          { label: '1. DOMINIO: NOT NULL + CHECK (Urgenza IN (\'SI\', \'NO\')) su VISITA', points: 1 },
          { label: '2. ENNUPLA: CHECK (DosaggioMg > 0 AND GiorniTerapia > 0) su PRESCRIZIONE', points: 1 },
          { label: '3. INTRARELAZIONALE: UNIQUE (CF, NomeAnimale) su ANIMALE', points: 1 },
          { label: '4. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (Urgenza=\'SI\' e Specializzazione non ammessa)', points: 2 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO**
\`\`\`sql
-- Tipologia: Vincolo di DOMINIO
ALTER TABLE VISITA
ADD CONSTRAINT chk_urgenza_dom
CHECK (Urgenza IS NOT NULL AND Urgenza IN ('SI', 'NO'));
\`\`\`

2. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE PRESCRIZIONE
ADD CONSTRAINT chk_prescrizione_pos
CHECK (DosaggioMg > 0 AND GiorniTerapia > 0);
\`\`\`

3. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTRARELAZIONALE
ALTER TABLE ANIMALE
ADD CONSTRAINT uq_propr_nome_animale
UNIQUE (CF, NomeAnimale);
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_urg_specialista
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM VISITA AS V
        JOIN VETERINARIO AS VT ON V.CodVet = VT.CodVet
        WHERE V.Urgenza = 'SI'
          AND (VT.Specializzazione IS NULL OR VT.Specializzazione NOT IN ('ProntoSoccorso', 'Chirurgia'))
    )
);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 6,
        title: 'Ristrutturazione UML: Animale / Domestico / Esotico, InterventoChirurgico e Supervisore',
        prompt:
          'Si consideri il diagramma concettuale UML della clinica veterinaria:\n- Effettuare la ristrutturazione (con schema ristrutturato, motivazioni e vincoli) (3,5 punti);\n- Definire lo schema logico relazionale con PK e FK (2,5 punti).',
        patterns: ['Gerarchia totale/disgiunta (Strategia 3)', 'Association Class InterventoChirurgico', 'Ricorsiva 1:N Veterinario'],
        umlSpec: {
          summary:
            'Animale(+Microchip, +Nome, +DataNascita) ← Domestico(+Pedigree) e Esotico(+CertificatoCITES, +Habitat) {totale/disgiunta}; Proprietario(+CF, +Nome, +Cognome) 1 — 0..* Animale; Veterinario(+CodVet, +Nome, +Cognome) 0..* — 0..* Animale con Association Class InterventoChirurgico(+DataIntervento, +DurataMin, +Esito); Veterinario 0..1 — 0..* Veterinario (supervisiona); Esotico 0..* — 1 EnteForestale(+CodEnte, +Regione).',
          originalMermaid: `classDiagram
  class Proprietario {
    +CF
    +Nome
    +Cognome
  }
  class Animale {
    +Microchip
    +Nome
    +DataNascita
  }
  class Domestico {
    +Pedigree
  }
  class Esotico {
    +CertificatoCITES
    +Habitat
  }
  class EnteForestale {
    +CodEnte
    +Regione
  }
  class Veterinario {
    +CodVet
    +Nome
    +Cognome
  }
  class InterventoChirurgico {
    +DataIntervento
    +DurataMin
    +Esito
  }
  Animale <|-- Domestico
  Animale <|-- Esotico
  Proprietario "1" -- "0..*" Animale : possiede
  Esotico "0..*" -- "1" EnteForestale : registrato_presso
  Veterinario "0..*" -- "0..*" Animale : opera
  InterventoChirurgico .. Veterinario
  InterventoChirurgico .. Animale
  Veterinario "0..1" -- "0..*" Veterinario : supervisiona`,
          mnCount: 1,
          minTablesHint: 7,
          hierarchies: [
            {
              id: 'h_animale',
              parent: 'Animale',
              children: ['Domestico', 'Esotico'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) preserva uniche le associazioni Proprietario—Animale e InterventoChirurgico—Animale, lasciando EnteForestale collegata solo a Esotico.',
            },
          ],
          referenceMermaid: `classDiagram
  class Proprietario {
    +CF PK
    +Nome
    +Cognome
  }
  class Animale {
    +Microchip PK
    +Nome
    +DataNascita
  }
  class Domestico {
    +Microchip PK_FK
    +Pedigree
  }
  class Esotico {
    +Microchip PK_FK
    +CertificatoCITES
    +Habitat
  }
  class EnteForestale {
    +CodEnte PK
    +Regione
  }
  class Veterinario {
    +CodVet PK
    +Nome
    +Cognome
  }
  class InterventoChirurgico {
    +IdIntervento PK
    +DataIntervento
    +DurataMin
    +Esito
  }
  Proprietario "1" -- "0..*" Animale : possiede
  Animale "1" -- "0..1" Domestico : is_domestico
  Animale "1" -- "0..1" Esotico : is_esotico
  Esotico "0..*" -- "1" EnteForestale : registrato_presso
  Veterinario "1" -- "0..*" InterventoChirurgico : esegue
  Animale "1" -- "0..*" InterventoChirurgico : subisce
  Veterinario "0..1" -- "0..*" Veterinario : supervisiona`,
        },
        rubric: [
          { label: 'Eliminazione gerarchia Animale con Strategia 3 (1 — 0..1) + vincoli espliciti di totalità e disgiunzione', points: 2 },
          { label: 'Reificazione InterventoChirurgico (con IdIntervento o DataIntervento in PK) + ricorsiva Veterinario', points: 1.5 },
          { label: 'Schema logico completo (7 tabelle, FK su Animale, Esotico, Domestico, Veterinario, InterventoChirurgico)', points: 2.5 },
        ],
        solution: `### 1. Ristrutturazione e Motivazioni
1. **Gerarchia \`Animale\` (\`{totale/disgiunta}\`) — Strategia 3 (associazioni \`1 — 0..1\`)**:
   - Il padre \`Animale\` partecipa a due associazioni importanti (\`possiede\` con \`Proprietario\` e \`InterventoChirurgico\` con \`Veterinario\`), mentre solo \`Esotico\` partecipa all'associazione verso \`EnteForestale\`.
   - Con la Strategia 3 si mantengono padre e figli collegati tramite associazioni \`1 — 0..1\` (\`is_domestico\` e \`is_esotico\`), evitando di sdoppiare \`InterventoChirurgico\` e \`Proprietario\` (come farebbe Strategia 1) e evitando di collegare \`EnteForestale\` a tutti gli animali (come farebbe Strategia 2).
   - **Vincoli espliciti residui**: ogni istanza di \`Animale\` deve partecipare ad **almeno una** (totalità) e **al più una** (disgiunzione) tra le associazioni \`is_domestico\` e \`is_esotico\`.
2. **Reificazione di \`InterventoChirurgico\` e ricorsiva \`supervisiona\`**:
   - L'Association Class \`InterventoChirurgico\` diventa entità autonoma con chiave surrogata \`IdIntervento\` (così lo stesso veterinario può operare lo stesso animale più volte).
   - L'associazione ricorsiva \`0..1 — 0..*\` su \`Veterinario\` si traduce con una chiave esterna opzionale \`CodSupervisore*\` nella tabella \`VETERINARIO\` (mai tabella ponte per una 1:N!).

### 2. Modello Logico Relazionale
- \`PROPRIETARIO(__CF__, Nome, Cognome)\`
- \`ANIMALE(__Microchip__, Nome, DataNascita, CF)\`
- \`DOMESTICO(__Microchip__, Pedigree)\`
- \`ESOTICO(__Microchip__, CertificatoCITES, Habitat, CodEnte)\`
- \`ENTE_FORESTALE(__CodEnte__, Regione)\`
- \`VETERINARIO(__CodVet__, Nome, Cognome, CodSupervisore*)\`
- \`INTERVENTO_CHIRURGICO(__IdIntervento__, Microchip, CodVet, DataIntervento, DurataMin, Esito)\`

**Chiavi Esterne (FK)**:
- \`FK: ANIMALE.CF → PROPRIETARIO.CF\`
- \`FK: DOMESTICO.Microchip → ANIMALE.Microchip\`
- \`FK: ESOTICO.Microchip → ANIMALE.Microchip\`
- \`FK: ESOTICO.CodEnte → ENTE_FORESTALE.CodEnte\`
- \`FK: VETERINARIO.CodSupervisore → VETERINARIO.CodVet\`
- \`FK: INTERVENTO_CHIRURGICO.Microchip → ANIMALE.Microchip\`
- \`FK: INTERVENTO_CHIRURGICO.CodVet → VETERINARIO.CodVet\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 5,
        title: 'Trigger: controllo dosaggio Cortisone e promozione automatica visita a urgente',
        hasAllowedFuncsBox: true,
        prompt:
          'Si implementi un trigger Oracle PL/SQL attivato dopo l\'inserimento di una nuova riga in PRESCRIZIONE che:\n1. Recuperi il PrincipioAttivo del farmaco prescritto.\n2. Se PrincipioAttivo = \'Cortisone\' e DosaggioMg > 200, blocchi l\'inserimento con RAISE_APPLICATION_ERROR.\n3. Se PrincipioAttivo = \'Cortisone\' e DosaggioMg > 50 (e <= 200), aggiorni la relativa VISITA impostando Urgenza = \'SI\'.',
        patterns: ['Trigger AFTER INSERT propagazione su altra tabella', 'Controllo soglie IF/ELSIF', 'UPDATE VISITA + RAISE_APPLICATION_ERROR'],
        rubric: [
          { label: 'AFTER INSERT ON PRESCRIZIONE FOR EACH ROW + lettura PrincipioAttivo da FARMACO', points: 1.5 },
          { label: 'Blocco con RAISE_APPLICATION_ERROR(-20001, ...) se Cortisone e DosaggioMg > 200', points: 1.5 },
          { label: 'UPDATE VISITA SET Urgenza = \'SI\' WHERE IdVisita = :NEW.IdVisita se Cortisone e DosaggioMg > 50', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_controllo_cortisone
AFTER INSERT ON PRESCRIZIONE
FOR EACH ROW
DECLARE
    v_principio FARMACO.PrincipioAttivo%TYPE;
BEGIN
    SELECT PrincipioAttivo
    INTO v_principio
    FROM FARMACO
    WHERE CodFarmaco = :NEW.CodFarmaco;

    IF v_principio = 'Cortisone' THEN
        IF :NEW.DosaggioMg > 200 THEN
            RAISE_APPLICATION_ERROR(-20001, 'Dosaggio di Cortisone superiore al limite consentito (200 mg).');
        ELSIF :NEW.DosaggioMg > 50 THEN
            UPDATE VISITA
            SET Urgenza = 'SI'
            WHERE IdVisita = :NEW.IdVisita;
        END IF;
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 6,
        title: 'Procedura PL/SQL con cursore: report visite urgenti di un veterinario (, / ;)',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva una procedura PL/SQL report_veterinario che riceva in input p_cod_vet (codice di un veterinario) e restituisca nel parametro OUT p_report una stringa contenente, per ogni visita urgente (Urgenza = \'SI\') svolta da quel veterinario, le informazioni IdVisita,Microchip,NomeAnimale,TotaleFarmaci (numero di farmaci prescritti in quella visita, 0 se nessuno), ordinate per DataVisita decrescente. I campi di ciascuna visita devono essere separati da \',\' e le visite da \';\'. Se il veterinario non ha effettuato alcuna visita urgente, restituire \'NESSUNA VISITA URGENTE\'.',
        patterns: ['Procedura IN/OUT VARCHAR2', 'Cursore esplicito LEFT OUTER JOIN + COUNT + ORDER BY DESC', 'Concatenazione ,/; + RTRIM'],
        rubric: [
          { label: 'Intestazione PROCEDURE (p_cod_vet IN VETERINARIO.CodVet%TYPE, p_report OUT VARCHAR2)', points: 1 },
          { label: 'Cursore con JOIN ANIMALE, LEFT OUTER JOIN PRESCRIZIONE, WHERE Urgenza=\'SI\', GROUP BY e ORDER BY DataVisita DESC', points: 3 },
          { label: 'OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + formattazione ,/; + RTRIM + caso vuoto', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE report_veterinario (
    p_cod_vet IN  VETERINARIO.CodVet%TYPE,
    p_report  OUT VARCHAR2
)
IS
    CURSOR c_visite IS
        SELECT V.IdVisita, V.Microchip, A.NomeAnimale, COUNT(PR.CodFarmaco) AS TotaleFarmaci
        FROM VISITA AS V
        JOIN ANIMALE AS A ON V.Microchip = A.Microchip
        LEFT OUTER JOIN PRESCRIZIONE AS PR ON V.IdVisita = PR.IdVisita
        WHERE V.CodVet = p_cod_vet
          AND V.Urgenza = 'SI'
        GROUP BY V.IdVisita, V.Microchip, A.NomeAnimale, V.DataVisita
        ORDER BY V.DataVisita DESC;

    v_rec c_visite%ROWTYPE;
    v_out VARCHAR2(32767) := '';
BEGIN
    OPEN c_visite;
    LOOP
        FETCH c_visite INTO v_rec;
        EXIT WHEN c_visite%NOTFOUND;
        v_out := v_out || v_rec.IdVisita || ',' || v_rec.Microchip || ','
                      || v_rec.NomeAnimale || ',' || v_rec.TotaleFarmaci || ';';
    END LOOP;
    CLOSE c_visite;

    IF LENGTH(v_out) = 0 THEN
        p_report := 'NESSUNA VISITA URGENTE';
    ELSE
        p_report := RTRIM(v_out, ';');
    END IF;
END;
/
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // SIMULAZIONE 09 — PIATTAFORMA E-LEARNING, MODULI E CERTIFICATI (4h — 7 ex)
  // =========================================================================
  {
    id: 'sim-09-piattaforma-elearning',
    folder: 'Simulazioni',
    category: 'SIMULATION',
    title: 'Simulazione 09 — Piattaforma E-Learning, Moduli e Certificati',
    realDate: 'Simulazione 09 · Appello Sdoppiato 4h',
    format: 'SDOPPIATO_4H',
    durationMinutes: 240,
    domainName: 'Piattaforma E-Learning, Moduli e Certificati',
    domainSummary:
      'DOCENTE(IdDocente, Nome, Cognome, Email, Dipartimento), CORSO(CodCorso, Titolo, Categoria, Prezzo, IdDocente), MODULO(CodCorso, NumModulo, TitoloModulo, DurataMinuti, Obbligatorio), STUDENTE(IdStudente, Nome, Cognome, Email, DataRegistrazione), ISCRIZIONE(IdStudente, CodCorso, DataIscrizione, StatoIscrizione), COMPLETAMENTO(IdStudente, CodCorso, NumModulo, DataCompletamento, PunteggioTest parziale), CERTIFICATO(CodCertificato, IdStudente, CodCorso, DataRilascio, VotoFinale).',
    hasAllowedFuncsBox: true,
    schema: [
      {
        name: 'DOCENTE',
        columns: [
          { name: 'IdDocente', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Email' },
          { name: 'Dipartimento' },
        ],
      },
      {
        name: 'CORSO',
        columns: [
          { name: 'CodCorso', pk: true },
          { name: 'Titolo' },
          { name: 'Categoria' },
          { name: 'Prezzo' },
          { name: 'IdDocente', fk: 'DOCENTE.IdDocente' },
        ],
      },
      {
        name: 'MODULO',
        columns: [
          { name: 'CodCorso', pk: true, fk: 'CORSO.CodCorso' },
          { name: 'NumModulo', pk: true },
          { name: 'TitoloModulo' },
          { name: 'DurataMinuti' },
          { name: 'Obbligatorio' },
        ],
      },
      {
        name: 'STUDENTE',
        columns: [
          { name: 'IdStudente', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Email' },
          { name: 'DataRegistrazione' },
        ],
      },
      {
        name: 'ISCRIZIONE',
        columns: [
          { name: 'IdStudente', pk: true, fk: 'STUDENTE.IdStudente' },
          { name: 'CodCorso', pk: true, fk: 'CORSO.CodCorso' },
          { name: 'DataIscrizione' },
          { name: 'StatoIscrizione' },
        ],
      },
      {
        name: 'COMPLETAMENTO',
        columns: [
          { name: 'IdStudente', pk: true, fk: 'STUDENTE.IdStudente' },
          { name: 'CodCorso', pk: true, fk: 'MODULO.CodCorso' },
          { name: 'NumModulo', pk: true, fk: 'MODULO.NumModulo' },
          { name: 'DataCompletamento' },
          { name: 'PunteggioTest', nullable: true },
        ],
      },
      {
        name: 'CERTIFICATO',
        columns: [
          { name: 'CodCertificato', pk: true },
          { name: 'IdStudente', fk: 'STUDENTE.IdStudente' },
          { name: 'CodCorso', fk: 'CORSO.CodCorso' },
          { name: 'DataRilascio' },
          { name: 'VotoFinale' },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE DOCENTE (IdDocente TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Email TEXT, Dipartimento TEXT);
      CREATE TABLE CORSO (CodCorso TEXT PRIMARY KEY, Titolo TEXT, Categoria TEXT, Prezzo REAL, IdDocente TEXT);
      CREATE TABLE MODULO (CodCorso TEXT, NumModulo INT, TitoloModulo TEXT, DurataMinuti INT, Obbligatorio TEXT, PRIMARY KEY(CodCorso, NumModulo));
      CREATE TABLE STUDENTE (IdStudente TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Email TEXT, DataRegistrazione TEXT);
      CREATE TABLE ISCRIZIONE (IdStudente TEXT, CodCorso TEXT, DataIscrizione TEXT, StatoIscrizione TEXT, PRIMARY KEY(IdStudente, CodCorso));
      CREATE TABLE COMPLETAMENTO (IdStudente TEXT, CodCorso TEXT, NumModulo INT, DataCompletamento TEXT, PunteggioTest INT, PRIMARY KEY(IdStudente, CodCorso, NumModulo));
      CREATE TABLE CERTIFICATO (CodCertificato TEXT PRIMARY KEY, IdStudente TEXT, CodCorso TEXT, DataRilascio TEXT, VotoFinale INT);

      INSERT INTO DOCENTE VALUES ('D1','Marco','Rossi','m.rossi@example.it','DIETI');
      INSERT INTO DOCENTE VALUES ('D2','Luca','Verdi','l.verdi@example.it','DIETI');

      INSERT INTO CORSO VALUES ('DB1','Basi di Dati I','Database',120,'D1');
      INSERT INTO CORSO VALUES ('DB2','SQL Avanzato','Database',150,'D1');
      INSERT INTO CORSO VALUES ('UX1','Workshop UX','Design',80,'D2');

      INSERT INTO MODULO VALUES ('DB1',1,'Modello Relazionale',60,'SI');
      INSERT INTO MODULO VALUES ('DB1',2,'Algebra e SQL',90,'SI');
      INSERT INTO MODULO VALUES ('DB1',3,'Approfondimenti',30,'NO');
      INSERT INTO MODULO VALUES ('DB2',1,'Trigger e PLSQL',75,'SI');
      INSERT INTO MODULO VALUES ('DB2',2,'Esempi Extra',20,'NO');
      INSERT INTO MODULO VALUES ('UX1',1,'Seminario Libero',40,'NO');

      INSERT INTO STUDENTE VALUES ('S1','Giulia','Rossi','g@s.it','2025-01-10');
      INSERT INTO STUDENTE VALUES ('S2','Marco','Bianchi','m@s.it','2025-01-12');
      INSERT INTO STUDENTE VALUES ('S3','Chiara','Neri','c@s.it','2025-02-01');
      INSERT INTO STUDENTE VALUES ('S4','Davide','Esposito','d@s.it','2025-02-15');

      INSERT INTO ISCRIZIONE VALUES ('S1','DB1','2025-01-15','ATTIVA');
      INSERT INTO ISCRIZIONE VALUES ('S1','DB2','2025-02-01','ATTIVA');
      INSERT INTO ISCRIZIONE VALUES ('S2','DB1','2025-01-16','COMPLETATA');
      INSERT INTO ISCRIZIONE VALUES ('S3','DB1','2025-02-05','ATTIVA');
      INSERT INTO ISCRIZIONE VALUES ('S4','DB2','2025-02-20','ATTIVA');
      INSERT INTO ISCRIZIONE VALUES ('S4','UX1','2025-02-22','ATTIVA');

      INSERT INTO COMPLETAMENTO VALUES ('S1','DB1',1,'2025-01-20',28);
      INSERT INTO COMPLETAMENTO VALUES ('S1','DB1',2,'2025-01-25',30);
      INSERT INTO COMPLETAMENTO VALUES ('S1','DB2',1,'2025-02-10',NULL);
      INSERT INTO COMPLETAMENTO VALUES ('S2','DB1',1,'2025-01-20',26);
      INSERT INTO COMPLETAMENTO VALUES ('S2','DB1',2,'2025-01-28',27);
      INSERT INTO COMPLETAMENTO VALUES ('S3','DB1',1,'2025-02-10',24);
      INSERT INTO COMPLETAMENTO VALUES ('S4','DB2',1,'2025-03-01',29);

      INSERT INTO CERTIFICATO VALUES ('CE1','S2','DB1','2025-02-01',27);
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: 'AR: Docenti Database con la MASSIMA media dei voti nei certificati',
        prompt:
          'Si scriva un\'interrogazione in Algebra Relazionale che restituisca IdDocente, Nome, Cognome e la media dei VotoFinale dei certificati rilasciati sui propri corsi della categoria \'Database\', limitatamente ai docenti che raggiungono il MASSIMO di tale media tra i docenti della categoria \'Database\' con almeno un certificato rilasciato. (Commentare i passaggi; mai conteggi innestati!).',
        patterns: ['Massimo di una media in 2 passi (no nested agg)', 'ℱ_{AVG} + ρ + () ℱ_{MAX} + ρ + ⋈'],
        rubric: [
          { label: 'Selezione corsi Categoria=\'Database\' + join con CERTIFICATO', points: 2 },
          { label: 'Passo 1: (IdDocente) ℱ_{AVG(VotoFinale)} con ridenominazione ρ_{MedieDoc(IdDocente, MediaVoti)}', points: 3 },
          { label: 'Passo 2: () ℱ_{MAX(MediaVoti)} + ρ + join di uguaglianza con MedieDoc e DOCENTE (NO MAX(AVG))', points: 3 },
        ],
        solution: `\`\`\`text
-- 1) Corsi della categoria 'Database' e relativi certificati rilasciati
CorsiDB ← π_{CodCorso, IdDocente}(σ_{Categoria = 'Database'}(CORSO))
CertDB ← π_{CodCertificato, IdDocente, VotoFinale}(
    CorsiDB ⋈_{CorsiDB.CodCorso = CERTIFICATO.CodCorso} CERTIFICATO
)

-- 2) Calcolo la media dei voti per ciascun docente e rinomino subito le colonne prodotte da ℱ
MedieDoc ← ρ_{MedieDoc(IdDocente, MediaVoti)}(
    (IdDocente) ℱ_{AVG(VotoFinale)}(CertDB)
)

-- 3) Calcolo il massimo tra le medie (seconda ℱ separata, MAI innestata!) e rinomino
MaxMedia ← ρ_{MaxMedia(VotoMax)}(
    () ℱ_{MAX(MediaVoti)}(MedieDoc)
)

-- 4) Filtro i docenti che raggiungono la media massima (gestendo eventuali pari merito)
DocMigliori ← π_{IdDocente, MediaVoti}(
    MedieDoc ⋈_{MediaVoti = VotoMax} MaxMedia
)

-- 5) Join finale con DOCENTE per Nome e Cognome
Ris ← π_{IdDocente, Nome, Cognome, MediaVoti}(
    DOCENTE ⋈_{DOCENTE.IdDocente = DocMigliori.IdDocente} DocMigliori
)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: 'SQL: Studenti che hanno completato TUTTI i moduli obbligatori di un corso senza certificato',
        prompt:
          'Scrivere un\'interrogazione SQL che restituisca IdStudente, Nome, Cognome degli studenti insieme a CodCorso e Titolo dei corsi a cui sono iscritti, tali che il corso abbia almeno un modulo obbligatorio (Obbligatorio = \'SI\'), lo studente abbia completato TUTTI i moduli obbligatori di quel corso, ma non gli sia ancora stato rilasciato alcun certificato per quel corso.',
        patterns: ['Quantificazione universale TUTTI con doppio NOT EXISTS', 'EXISTS anti-insieme vuoto', 'NOT EXISTS su CERTIFICATO'],
        referenceSql: `SELECT S.IdStudente, S.Nome, S.Cognome, C.CodCorso, C.Titolo
FROM ISCRIZIONE AS I
JOIN STUDENTE AS S ON I.IdStudente = S.IdStudente
JOIN CORSO AS C ON I.CodCorso = C.CodCorso
WHERE EXISTS (
    SELECT 1
    FROM MODULO AS M0
    WHERE M0.CodCorso = I.CodCorso
      AND M0.Obbligatorio = 'SI'
)
AND NOT EXISTS (
    SELECT 1
    FROM MODULO AS M
    WHERE M.CodCorso = I.CodCorso
      AND M.Obbligatorio = 'SI'
      AND NOT EXISTS (
          SELECT 1
          FROM COMPLETAMENTO AS COMP
          WHERE COMP.IdStudente = I.IdStudente
            AND COMP.CodCorso = M.CodCorso
            AND COMP.NumModulo = M.NumModulo
      )
)
AND NOT EXISTS (
    SELECT 1
    FROM CERTIFICATO AS CE
    WHERE CE.IdStudente = I.IdStudente
      AND CE.CodCorso = I.CodCorso
)
ORDER BY S.IdStudente ASC, C.CodCorso ASC;`,
        rubric: [
          { label: 'Join ISCRIZIONE → STUDENTE → CORSO e EXISTS almeno un modulo obbligatorio del corso', points: 2 },
          { label: 'Doppio NOT EXISTS: non esiste modulo obbligatorio non presente in COMPLETAMENTO per (IdStudente, CodCorso, NumModulo)', points: 4 },
          { label: 'NOT EXISTS in CERTIFICATO per (IdStudente, CodCorso)', points: 2 },
        ],
        solution: `\`\`\`sql
SELECT S.IdStudente, S.Nome, S.Cognome, C.CodCorso, C.Titolo
FROM ISCRIZIONE AS I
JOIN STUDENTE AS S ON I.IdStudente = S.IdStudente
JOIN CORSO AS C ON I.CodCorso = C.CodCorso
WHERE EXISTS (
    SELECT 1
    FROM MODULO AS M0
    WHERE M0.CodCorso = I.CodCorso
      AND M0.Obbligatorio = 'SI'
)
AND NOT EXISTS (
    SELECT 1
    FROM MODULO AS M
    WHERE M.CodCorso = I.CodCorso
      AND M.Obbligatorio = 'SI'
      AND NOT EXISTS (
          SELECT 1
          FROM COMPLETAMENTO AS COMP
          WHERE COMP.IdStudente = I.IdStudente
            AND COMP.CodCorso = M.CodCorso
            AND COMP.NumModulo = M.NumModulo
      )
)
AND NOT EXISTS (
    SELECT 1
    FROM CERTIFICATO AS CE
    WHERE CE.IdStudente = I.IdStudente
      AND CE.CodCorso = I.CodCorso
)
ORDER BY S.IdStudente ASC, C.CodCorso ASC;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: 'Vincoli: voto certificato, unicità certificato, FK modulo, iscrizione previa, durata obbligatori',
        prompt:
          'Codificare i seguenti vincoli specificandone la tipologia:\n1. Il VotoFinale di un certificato deve essere compreso tra 18 e 30.\n2. Uno studente non può ricevere più di un certificato per lo stesso corso.\n3. Un completamento deve fare riferimento a un modulo effettivamente esistente nel corso indicato.\n4. Uno studente può completare un modulo solo se risulta iscritto a quel corso e in data non precedente alla DataIscrizione.\n5. Se un modulo ha Obbligatorio = \'SI\', la sua DurataMinuti deve essere almeno 15.',
        patterns: ['Dominio intervallo', 'Intrarelazionale UNIQUE', 'FK composta', 'Assertion Interrelazionale', 'Ennupla implicazione (NOT P) OR Q'],
        rubric: [
          { label: '1. DOMINIO: CHECK (VotoFinale >= 18 AND VotoFinale <= 30)', points: 1 },
          { label: '2. INTRARELAZIONALE: UNIQUE (IdStudente, CodCorso) su CERTIFICATO', points: 1 },
          { label: '3. INTERRELAZIONALE: FK composta (CodCorso, NumModulo) → MODULO(CodCorso, NumModulo)', points: 1.5 },
          { label: '4. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (completamento senza iscrizione valida previa)', points: 2 },
          { label: '5. ENNUPLA: CHECK ((NOT (Obbligatorio = \'SI\')) OR (DurataMinuti >= 15))', points: 1.5 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO**
\`\`\`sql
-- Tipologia: Vincolo di DOMINIO
ALTER TABLE CERTIFICATO
ADD CONSTRAINT chk_voto_cert
CHECK (VotoFinale >= 18 AND VotoFinale <= 30);
\`\`\`

2. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTRARELAZIONALE
ALTER TABLE CERTIFICATO
ADD CONSTRAINT uq_cert_stud_corso
UNIQUE (IdStudente, CodCorso);
\`\`\`

3. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
ALTER TABLE COMPLETAMENTO
ADD CONSTRAINT fk_comp_modulo
FOREIGN KEY (CodCorso, NumModulo) REFERENCES MODULO(CodCorso, NumModulo);
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_comp_dopo_iscrizione
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM COMPLETAMENTO AS COMP
        WHERE NOT EXISTS (
            SELECT 1
            FROM ISCRIZIONE AS I
            WHERE I.IdStudente = COMP.IdStudente
              AND I.CodCorso = COMP.CodCorso
              AND COMP.DataCompletamento >= I.DataIscrizione
        )
    )
);
\`\`\`

5. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE MODULO
ADD CONSTRAINT chk_durata_obbligatorio
CHECK ((NOT (Obbligatorio = 'SI')) OR (DurataMinuti >= 15));
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: 'Ristrutturazione UML: Risorsa_Didattica (Strat. 2), Utente (Strat. 3) e Propedeuticità ricorsiva',
        prompt:
          'Si consideri il diagramma concettuale UML della piattaforma e-learning:\n- Effettuare la ristrutturazione (disegno ristrutturato, motivazioni sulle gerarchie e vincoli espliciti) (5 punti);\n- Tradurre lo schema nel modello logico relazionale completo di PK e FK (3 punti).',
        patterns: ['Strategia 2 su gerarchia a 3 figli', 'Strategia 3 su parziale/overlapping', 'Association Class Iscrizione', 'Ricorsiva M:N propedeuticità'],
        umlSpec: {
          summary:
            'Risorsa_Didattica(+Titolo, +DurataMin) ← Video_Lezione(+Risoluzione, +UrlStream), Dispensa_PDF(+NumPagine), Quiz_Valutazione(+SogliaSuperamento) {totale/disgiunta}; Risorsa_Didattica 1..* — 1 Modulo(+NumModulo, +TitoloMod); Modulo 1..* — 1 Corso(+CodCorso, +TitoloCorso); Corso 0..* — 0..* Corso (propedeutico_a); Utente(+Email, +Nome, +Cognome) ← Studente(+Matricola) e Tutor(+TariffaOraria) {parziale/overlapping}; Studente 0..* — 0..* Corso con Association Class Iscrizione(+DataIsc, +Stato); Tutor 1..* — 0..* Corso.',
          originalMermaid: `classDiagram
  class Risorsa_Didattica {
    +Titolo
    +DurataMin
  }
  class Video_Lezione {
    +Risoluzione
    +UrlStream
  }
  class Dispensa_PDF {
    +NumPagine
  }
  class Quiz_Valutazione {
    +SogliaSuperamento
  }
  class Modulo {
    +NumModulo
    +TitoloMod
  }
  class Corso {
    +CodCorso
    +TitoloCorso
  }
  class Utente {
    +Email
    +Nome
    +Cognome
  }
  class Studente {
    +Matricola
  }
  class Tutor {
    +TariffaOraria
  }
  class Iscrizione {
    +DataIsc
    +Stato
  }
  Risorsa_Didattica <|-- Video_Lezione
  Risorsa_Didattica <|-- Dispensa_PDF
  Risorsa_Didattica <|-- Quiz_Valutazione
  Risorsa_Didattica "1..*" -- "1" Modulo : contenuta_in
  Modulo "1..*" -- "1" Corso : appartiene_a
  Corso "0..*" -- "0..*" Corso : propedeutico_a
  Utente <|-- Studente
  Utente <|-- Tutor
  Studente "0..*" -- "0..*" Corso : iscritto_a
  Iscrizione .. Studente
  Iscrizione .. Corso
  Tutor "1..*" -- "0..*" Corso : supporta`,
          mnCount: 3,
          minTablesHint: 9,
          hierarchies: [
            {
              id: 'h_risorsa',
              parent: 'Risorsa_Didattica',
              children: ['Video_Lezione', 'Dispensa_PDF', 'Quiz_Valutazione'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S2_PADRE',
              hint: 'Strategia 2 (accorpamento sul padre) evita 3 tabelle separate con 1-2 attributi ciascuna e mantiene unica l\'associazione verso Modulo.',
            },
            {
              id: 'h_utente',
              parent: 'Utente',
              children: ['Studente', 'Tutor'],
              recommendedKind: 'parziale/overlapping',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Parziale/overlapping: Strategia 1 vietata! Strategia 3 mantiene separate le associazioni distinte di Studente (Iscrizione) e Tutor (supporta).',
            },
          ],
          referenceMermaid: `classDiagram
  class Risorsa_Didattica {
    +IdRisorsa PK
    +Titolo
    +DurataMin
    +TipoRisorsa
    +Risoluzione
    +UrlStream
    +NumPagine
    +SogliaSuperamento
  }
  class Modulo {
    +CodCorso PK_FK
    +NumModulo PK
    +TitoloMod
  }
  class Corso {
    +CodCorso PK
    +TitoloCorso
  }
  class Utente {
    +Email PK
    +Nome
    +Cognome
  }
  class Studente {
    +Email PK_FK
    +Matricola
  }
  class Tutor {
    +Email PK_FK
    +TariffaOraria
  }
  class Iscrizione {
    +DataIsc
    +Stato
  }
  Risorsa_Didattica "1..*" -- "1" Modulo : contenuta_in
  Modulo "1..*" -- "1" Corso : appartiene_a
  Corso "0..*" -- "0..*" Corso : propedeutico_a
  Utente "1" -- "0..1" Studente : is_studente
  Utente "1" -- "0..1" Tutor : is_tutor
  Studente "1" -- "0..*" Iscrizione : effettua
  Corso "1" -- "0..*" Iscrizione : riceve
  Tutor "1..*" -- "0..*" Corso : supporta`,
        },
        rubric: [
          { label: 'Gerarchia Risorsa_Didattica → Strategia 2 con enum TipoRisorsa, attributi [0..1] e 3 vincoli espliciti NULL/NOT NULL', points: 2.5 },
          { label: 'Gerarchia Utente {parziale/overlapping} → Strategia 3 (1 — 0..1) + motivazione divieto S1', points: 2.5 },
          { label: 'Modello logico coerente (9 tabelle: inclusi ponti PROPEDEUTICITA, ISCRIZIONE, SUPPORTA e tutte le FK)', points: 3 },
        ],
        solution: `### 1. Ristrutturazione e Motivazioni
1. **Gerarchia \`Risorsa_Didattica\` (\`{totale/disgiunta}\`) — Strategia 2 (accorpamento sul padre)**:
   - I tre figli (\`Video_Lezione\`, \`Dispensa_PDF\`, \`Quiz_Valutazione\`) non hanno associazioni proprie e contengono solo 1–2 attributi specifici.
   - Si introduce \`TipoRisorsa <<enum: 'VIDEO', 'DISPENSA', 'QUIZ'>>\` obbligatorio e si rendono \`[0..1]\` gli attributi specifici dei figli.
   - **Vincoli espliciti di ristrutturazione**:
     - Se \`TipoRisorsa = 'VIDEO'\` allora \`Risoluzione IS NOT NULL AND UrlStream IS NOT NULL AND NumPagine IS NULL AND SogliaSuperamento IS NULL\`.
     - Se \`TipoRisorsa = 'DISPENSA'\` allora \`NumPagine IS NOT NULL AND Risoluzione IS NULL AND UrlStream IS NULL AND SogliaSuperamento IS NULL\`.
     - Se \`TipoRisorsa = 'QUIZ'\` allora \`SogliaSuperamento IS NOT NULL AND Risoluzione IS NULL AND UrlStream IS NULL AND NumPagine IS NULL\`.
2. **Gerarchia \`Utente\` (\`{parziale/overlapping}\`) — Strategia 3 (associazioni \`1 — 0..1\`)**:
   - Strategia 1 vietata per parziale/overlapping. Con la Strategia 3 \`Studente\` e \`Tutor\` restano classi separate collegate \`0..1 — 1\` a \`Utente\`, mantenendo pulite le associazioni specifiche \`Iscrizione\` e \`supporta\`. Non servono vincoli di totalità né disgiunzione.
3. **Associazione ricorsiva M:N \`propedeutico_a\` e chiavi**:
   - La ricorsiva \`0..* — 0..*\` su \`Corso\` richiede obbligatoriamente una tabella ponte \`PROPEDEUTICITA\` con doppia FK verso \`CORSO\` (con ruoli distinti).
   - Si introduce la chiave surrogata \`IdRisorsa\` per \`Risorsa_Didattica\`, mentre \`Modulo\` è identificato esternamente da \`(CodCorso, NumModulo)\`.

### 2. Modello Logico Relazionale
- \`CORSO(__CodCorso__, TitoloCorso)\`
- \`MODULO(__CodCorso, NumModulo__, TitoloMod)\`
- \`RISORSA_DIDATTICA(__IdRisorsa__, Titolo, DurataMin, TipoRisorsa, Risoluzione*, UrlStream*, NumPagine*, SogliaSuperamento*, CodCorso, NumModulo)\`
- \`PROPEDEUTICITA(__CodCorso, CodCorsoPropedeutico__)\`
- \`UTENTE(__Email__, Nome, Cognome)\`
- \`STUDENTE(__Email__, Matricola)\`
- \`TUTOR(__Email__, TariffaOraria)\`
- \`ISCRIZIONE(__EmailStudente, CodCorso__, DataIsc, Stato)\`
- \`SUPPORTA(__EmailTutor, CodCorso__)\`

**Chiavi Esterne (FK)**:
- \`FK: MODULO.CodCorso → CORSO.CodCorso\`
- \`FK: RISORSA_DIDATTICA.(CodCorso, NumModulo) → MODULO.(CodCorso, NumModulo)\`
- \`FK: PROPEDEUTICITA.CodCorso → CORSO.CodCorso\`
- \`FK: PROPEDEUTICITA.CodCorsoPropedeutico → CORSO.CodCorso\`
- \`FK: STUDENTE.Email → UTENTE.Email\`
- \`FK: TUTOR.Email → UTENTE.Email\`
- \`FK: ISCRIZIONE.EmailStudente → STUDENTE.Email\`
- \`FK: ISCRIZIONE.CodCorso → CORSO.CodCorso\`
- \`FK: SUPPORTA.EmailTutor → TUTOR.Email\`
- \`FK: SUPPORTA.CodCorso → CORSO.CodCorso\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 8,
        title: 'Trigger: validazione rilascio certificato (iscrizione, moduli obbligatori >= 18, SYSDATE)',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva un trigger Oracle PL/SQL BEFORE INSERT su CERTIFICATO che:\n1. Verifichi che lo studente sia effettivamente iscritto al corso (altrimenti errore);\n2. Verifichi che lo studente abbia completato TUTTI i moduli obbligatori (Obbligatorio = \'SI\') del corso riportando in ciascuno PunteggioTest >= 18 (altrimenti errore);\n3. Qualora DataRilascio non sia valorizzata (NULL), la imposti automaticamente a SYSDATE.',
        patterns: ['BEFORE INSERT validazione + modifica :NEW', 'COUNT(*) moduli mancanti/insufficienti', 'SYSDATE'],
        rubric: [
          { label: 'BEFORE INSERT ON CERTIFICATO FOR EACH ROW', points: 1.5 },
          { label: 'Controllo (1) presenza in ISCRIZIONE con SELECT COUNT(*) + RAISE_APPLICATION_ERROR', points: 2 },
          { label: 'Controllo (2) moduli obbligatori non completati o con PunteggioTest < 18 / IS NULL + errore', points: 3 },
          { label: 'Impostazione :NEW.DataRilascio := SYSDATE se NULL', points: 1.5 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_rilascio_certificato
BEFORE INSERT ON CERTIFICATO
FOR EACH ROW
DECLARE
    v_iscritto  INTEGER := 0;
    v_mancanti  INTEGER := 0;
BEGIN
    -- 1) Verifica che lo studente sia iscritto al corso
    SELECT COUNT(*)
    INTO v_iscritto
    FROM ISCRIZIONE
    WHERE IdStudente = :NEW.IdStudente
      AND CodCorso = :NEW.CodCorso;

    IF v_iscritto = 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Certificato negato: studente non iscritto al corso.');
    END IF;

    -- 2) Conta i moduli obbligatori del corso non completati con punteggio >= 18
    SELECT COUNT(*)
    INTO v_mancanti
    FROM MODULO AS M
    WHERE M.CodCorso = :NEW.CodCorso
      AND M.Obbligatorio = 'SI'
      AND NOT EXISTS (
          SELECT 1
          FROM COMPLETAMENTO AS C
          WHERE C.IdStudente = :NEW.IdStudente
            AND C.CodCorso = M.CodCorso
            AND C.NumModulo = M.NumModulo
            AND C.PunteggioTest IS NOT NULL
            AND C.PunteggioTest >= 18
      );

    IF v_mancanti > 0 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Certificato negato: moduli obbligatori mancanti o con punteggio inferiore a 18.');
    END IF;

    -- 3) Imposta DataRilascio a SYSDATE se non fornita
    IF :NEW.DataRilascio IS NULL THEN
        :NEW.DataRilascio := SYSDATE;
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'PLSQL',
        points: 11,
        title: 'Procedura PL/SQL: promozione iscrizioni attive con moduli obbligatori completati',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva una procedura PL/SQL aggiorna_stato_iscrizioni che riceva in input p_cod_corso ed esegua:\n1. Verifichi che il corso abbia almeno un modulo obbligatorio (altrimenti stampi un messaggio e termini);\n2. Scorra con un cursore esplicito tutti gli studenti iscritti al corso con StatoIscrizione = \'ATTIVA\';\n3. Per ciascuno verifichi che non manchi alcun modulo obbligatorio e calcoli la media dei PunteggioTest non nulli su quel corso;\n4. Se tutti i moduli obbligatori sono completati e la media è >= 18, aggiorni ISCRIZIONE.StatoIscrizione = \'COMPLETATA\' e stampi \'PROMOSSO: <IdStudente> - Media: <media>\';\n5. Al termine stampi il numero totale di iscrizioni aggiornate.',
        patterns: ['Procedura PL/SQL con cursore esplicito', 'SELECT COUNT(*) + NVL(AVG(...), 0)', 'UPDATE in ciclo + DBMS_OUTPUT'],
        rubric: [
          { label: 'Controllo iniziale presenza moduli obbligatori nel corso', points: 2 },
          { label: 'Cursore esplicito su ISCRIZIONE (ATTIVA) con OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE', points: 3 },
          { label: 'Calcolo moduli mancanti e media PunteggioTest (NVL) + UPDATE ISCRIZIONE + DBMS_OUTPUT', points: 4 },
          { label: 'Contatore totale aggiornamenti e stampa conclusiva', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE aggiorna_stato_iscrizioni (
    p_cod_corso IN CORSO.CodCorso%TYPE
)
IS
    CURSOR c_attivi IS
        SELECT IdStudente
        FROM ISCRIZIONE
        WHERE CodCorso = p_cod_corso
          AND StatoIscrizione = 'ATTIVA';

    v_id_stud    STUDENTE.IdStudente%TYPE;
    v_tot_obb    INTEGER := 0;
    v_mancanti   INTEGER := 0;
    v_media      NUMBER := 0;
    v_aggiornati INTEGER := 0;
BEGIN
    -- 1) Verifica che il corso abbia almeno un modulo obbligatorio
    SELECT COUNT(*)
    INTO v_tot_obb
    FROM MODULO
    WHERE CodCorso = p_cod_corso
      AND Obbligatorio = 'SI';

    IF v_tot_obb = 0 THEN
        DBMS_OUTPUT.PUT_LINE('Il corso non prevede moduli obbligatori.');
        RETURN;
    END IF;

    -- 2) Scansione degli studenti con iscrizione ATTIVA
    OPEN c_attivi;
    LOOP
        FETCH c_attivi INTO v_id_stud;
        EXIT WHEN c_attivi%NOTFOUND;

        SELECT COUNT(*)
        INTO v_mancanti
        FROM MODULO AS M
        WHERE M.CodCorso = p_cod_corso
          AND M.Obbligatorio = 'SI'
          AND NOT EXISTS (
              SELECT 1
              FROM COMPLETAMENTO AS C
              WHERE C.IdStudente = v_id_stud
                AND C.CodCorso = M.CodCorso
                AND C.NumModulo = M.NumModulo
          );

        IF v_mancanti = 0 THEN
            SELECT NVL(AVG(PunteggioTest), 0)
            INTO v_media
            FROM COMPLETAMENTO
            WHERE IdStudente = v_id_stud
              AND CodCorso = p_cod_corso
              AND PunteggioTest IS NOT NULL;

            IF v_media >= 18 THEN
                UPDATE ISCRIZIONE
                SET StatoIscrizione = 'COMPLETATA'
                WHERE IdStudente = v_id_stud
                  AND CodCorso = p_cod_corso;

                v_aggiornati := v_aggiornati + 1;
                DBMS_OUTPUT.PUT_LINE('PROMOSSO: ' || v_id_stud || ' - Media: ' || v_media);
            END IF;
        END IF;
    END LOOP;
    CLOSE c_attivi;

    DBMS_OUTPUT.PUT_LINE('Totale iscrizioni aggiornate: ' || v_aggiornati);
END;
/
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 12,
        title: 'Funzione SQL Dinamico: studenti certificati con voto >= soglia in lista corsi (;)',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva una funzione PL/SQL cerca_studenti_corsi che riceva in input una stringa p_corsi contenente codici di corsi separati da \';\' (es. \'DB1;DB2\') e una soglia numerica p_voto_min. Utilizzando obbligatoriamente SQL dinamico, la funzione deve restituire una stringa con IdStudente,Cognome,Nome (campi separati da \',\' e studenti separati da \';\') degli studenti che hanno ottenuto un certificato con VotoFinale >= p_voto_min in almeno uno dei corsi indicati, ordinati per Cognome crescente (senza duplicati). Se nessun certificato soddisfa il criterio o p_corsi è vuota/nulla, restituire \'NESSUNO\'. (L\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico.)',
        patterns: ['SQL Dinamico lista corsi con soglia numerica', 'Parsing manuale INSTR/SUBSTR su ;', 'SYS_REFCURSOR + DISTINCT + ORDER BY'],
        rubric: [
          { label: 'Parsing p_corsi su \';\' con sole 7 funzioni ammesse (INSTR, SUBSTR, TRIM, LENGTH, RTRIM)', points: 4 },
          { label: 'Costruzione v_query dinamica con DISTINCT, IN (...), VotoFinale >= p_voto_min, ORDER BY (senza ";" finale)', points: 4 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + formattazione ,/; e caso vuoto \'NESSUNO\'', points: 4 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE FUNCTION cerca_studenti_corsi (
    p_corsi    IN VARCHAR2,
    p_voto_min IN NUMBER
)
RETURN VARCHAR2
IS
    v_str    VARCHAR2(4000);
    v_from   INTEGER := 1;
    v_pos    INTEGER;
    v_tok    VARCHAR2(100);
    v_lista  VARCHAR2(4000) := '';
    v_n      INTEGER := 0;
    v_query  VARCHAR2(4000);
    v_cur    SYS_REFCURSOR;
    v_id     STUDENTE.IdStudente%TYPE;
    v_cogn   STUDENTE.Cognome%TYPE;
    v_nome   STUDENTE.Nome%TYPE;
    v_out    VARCHAR2(32767) := '';
BEGIN
    IF p_corsi IS NULL OR LENGTH(TRIM(p_corsi)) = 0 THEN
        RETURN 'NESSUNO';
    END IF;

    -- 1) Parsing della stringa di codici corso separati da ';'
    v_str := TRIM(p_corsi) || ';';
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
        RETURN 'NESSUNO';
    END IF;
    v_lista := RTRIM(v_lista, ',');

    -- 2) Costruzione della query SQL dinamica (senza ';' finale)
    v_query := 'SELECT DISTINCT S.IdStudente, S.Cognome, S.Nome '
            || 'FROM STUDENTE S '
            || 'JOIN CERTIFICATO C ON S.IdStudente = C.IdStudente '
            || 'WHERE C.CodCorso IN (' || v_lista || ') '
            || 'AND C.VotoFinale >= ' || p_voto_min || ' '
            || 'ORDER BY S.Cognome ASC';

    -- 3) Esecuzione tramite SYS_REFCURSOR
    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_id, v_cogn, v_nome;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_id || ',' || v_cogn || ',' || v_nome || ';';
    END LOOP;
    CLOSE v_cur;

    IF LENGTH(v_out) = 0 THEN
        RETURN 'NESSUNO';
    END IF;
    RETURN RTRIM(v_out, ';');
END;
/
\`\`\``,
      },
    ],
  },

  // =========================================================================
  // SIMULAZIONE 10 — FESTIVAL MUSICALE, PALCHI E BAND (SDOPPIATO 4h — 7 ex)
  // =========================================================================
  {
    id: 'sim-10-festival-musica',
    folder: 'Simulazioni',
    category: 'SIMULATION',
    title: 'Simulazione 10 — Festival Musicale, Palchi e Band',
    realDate: 'Simulazione 10 · Appello Sdoppiato 4h',
    format: 'SDOPPIATO_4H',
    durationMinutes: 240,
    domainName: 'Festival Musicale, Palchi, Band e Biglietti',
    domainSummary:
      'PALCO(CodPalco, NomePalco, Area, CapienzaMax, StatoPalco), BAND(CodBand, NomeBand, Genere, Paese, Cachet), MUSICISTA(IdMusicista, Nome, Cognome, Strumento, CodBand), ESIBIZIONE(IdEsibizione, CodPalco, CodBand, DataEsibizione, OraInizio, DurataMinuti, StatoEsibizione), TECNICO(IdTecnico, Nome, Cognome, Ruolo, CostoOrario), SUPPORTO_TECNICO(IdEsibizione, IdTecnico, OrePreviste), BIGLIETTO(CodBiglietto, CodPalco, DataValidita, Prezzo, StatoBiglietto).',
    hasAllowedFuncsBox: true,
    schema: [
      {
        name: 'PALCO',
        columns: [
          { name: 'CodPalco', pk: true },
          { name: 'NomePalco' },
          { name: 'Area' },
          { name: 'CapienzaMax' },
          { name: 'StatoPalco' },
        ],
      },
      {
        name: 'BAND',
        columns: [
          { name: 'CodBand', pk: true },
          { name: 'NomeBand' },
          { name: 'Genere' },
          { name: 'Paese' },
          { name: 'Cachet' },
        ],
      },
      {
        name: 'MUSICISTA',
        columns: [
          { name: 'IdMusicista', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Strumento' },
          { name: 'CodBand', fk: 'BAND.CodBand' },
        ],
      },
      {
        name: 'ESIBIZIONE',
        columns: [
          { name: 'IdEsibizione', pk: true },
          { name: 'CodPalco', fk: 'PALCO.CodPalco' },
          { name: 'CodBand', fk: 'BAND.CodBand' },
          { name: 'DataEsibizione' },
          { name: 'OraInizio' },
          { name: 'DurataMinuti' },
          { name: 'StatoEsibizione' },
        ],
      },
      {
        name: 'TECNICO',
        columns: [
          { name: 'IdTecnico', pk: true },
          { name: 'Nome' },
          { name: 'Cognome' },
          { name: 'Ruolo' },
          { name: 'CostoOrario' },
        ],
      },
      {
        name: 'SUPPORTO_TECNICO',
        columns: [
          { name: 'IdEsibizione', pk: true, fk: 'ESIBIZIONE.IdEsibizione' },
          { name: 'IdTecnico', pk: true, fk: 'TECNICO.IdTecnico' },
          { name: 'OrePreviste' },
        ],
      },
      {
        name: 'BIGLIETTO',
        columns: [
          { name: 'CodBiglietto', pk: true },
          { name: 'CodPalco', fk: 'PALCO.CodPalco' },
          { name: 'DataValidita' },
          { name: 'Prezzo' },
          { name: 'StatoBiglietto' },
        ],
      },
    ],
    sqlSandboxSeed: `
      CREATE TABLE PALCO (CodPalco TEXT PRIMARY KEY, NomePalco TEXT, Area TEXT, CapienzaMax INT, StatoPalco TEXT);
      CREATE TABLE BAND (CodBand TEXT PRIMARY KEY, NomeBand TEXT, Genere TEXT, Paese TEXT, Cachet REAL);
      CREATE TABLE MUSICISTA (IdMusicista TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Strumento TEXT, CodBand TEXT);
      CREATE TABLE ESIBIZIONE (IdEsibizione TEXT PRIMARY KEY, CodPalco TEXT, CodBand TEXT, DataEsibizione TEXT, OraInizio TEXT, DurataMinuti INT, StatoEsibizione TEXT);
      CREATE TABLE TECNICO (IdTecnico TEXT PRIMARY KEY, Nome TEXT, Cognome TEXT, Ruolo TEXT, CostoOrario REAL);
      CREATE TABLE SUPPORTO_TECNICO (IdEsibizione TEXT, IdTecnico TEXT, OrePreviste REAL, PRIMARY KEY(IdEsibizione, IdTecnico));
      CREATE TABLE BIGLIETTO (CodBiglietto TEXT PRIMARY KEY, CodPalco TEXT, DataValidita TEXT, Prezzo REAL, StatoBiglietto TEXT);

      INSERT INTO PALCO VALUES ('PA1','Main Stage','Centrale',15000,'APERTO');
      INSERT INTO PALCO VALUES ('PA2','Arena Nord','Centrale',15000,'APERTO');
      INSERT INTO PALCO VALUES ('PA3','Giardino Sonoro','Acustica',3000,'APERTO');
      INSERT INTO PALCO VALUES ('PA4','Club Sotterraneo','Indoor',1200,'CHIUSO');

      INSERT INTO BAND VALUES ('B1','Vesuvio Sound','Rock','Italia',1000);
      INSERT INTO BAND VALUES ('B2','Partenope Jazz','Jazz','Italia',800);
      INSERT INTO BAND VALUES ('B3','Nordic Pulse','Indie','Svezia',1200);
      INSERT INTO BAND VALUES ('B4','Acoustic Waves','Folk','Irlanda',600);

      INSERT INTO MUSICISTA VALUES ('MU1','Luca','Amato','Chitarra','B1');
      INSERT INTO MUSICISTA VALUES ('MU2','Elena','Greco','Voce','B1');
      INSERT INTO MUSICISTA VALUES ('MU3','Pietro','Riva','Sax','B2');

      INSERT INTO ESIBIZIONE VALUES ('ES1','PA1','B1','2025-07-10','21:00',90,'CONFERMATA');
      INSERT INTO ESIBIZIONE VALUES ('ES2','PA1','B2','2025-07-11','21:00',75,'CONFERMATA');
      INSERT INTO ESIBIZIONE VALUES ('ES3','PA2','B1','2025-07-12','20:30',80,'CONFERMATA');
      INSERT INTO ESIBIZIONE VALUES ('ES4','PA2','B3','2025-07-12','22:30',90,'CONFERMATA');
      INSERT INTO ESIBIZIONE VALUES ('ES5','PA3','B2','2025-07-10','18:00',60,'CONFERMATA');
      INSERT INTO ESIBIZIONE VALUES ('ES6','PA3','B4','2025-07-11','18:30',60,'CONFERMATA');
      INSERT INTO ESIBIZIONE VALUES ('ES7','PA4','B3','2025-07-13','23:00',60,'CONFERMATA');
      INSERT INTO ESIBIZIONE VALUES ('ES8','PA2','B4','2025-07-13','19:00',50,'ANNULLATA');

      INSERT INTO TECNICO VALUES ('T1','Marco','Ferri','Fonico',200);
      INSERT INTO TECNICO VALUES ('T2','Sara','Longo','Luci',180);
      INSERT INTO TECNICO VALUES ('T3','Gino','Pellegrini','Palco',100);

      INSERT INTO SUPPORTO_TECNICO VALUES ('ES1','T1',6);
      INSERT INTO SUPPORTO_TECNICO VALUES ('ES1','T2',5);
      INSERT INTO SUPPORTO_TECNICO VALUES ('ES2','T1',4);
      INSERT INTO SUPPORTO_TECNICO VALUES ('ES3','T1',5);
      INSERT INTO SUPPORTO_TECNICO VALUES ('ES4','T2',6);
      INSERT INTO SUPPORTO_TECNICO VALUES ('ES5','T3',3);
      INSERT INTO SUPPORTO_TECNICO VALUES ('ES6','T3',2);

      INSERT INTO BIGLIETTO VALUES ('BG1','PA1','2025-07-10',45,'VALIDO');
      INSERT INTO BIGLIETTO VALUES ('BG2','PA1','2025-07-10',0,'OMAGGIO');
      INSERT INTO BIGLIETTO VALUES ('BG3','PA3','2025-07-10',25,'ANNULLATO');
    `,
    exercises: [
      {
        id: 'ex1',
        number: '01',
        part: 'PRIMA',
        type: 'AR',
        points: 8,
        title: 'AR: Band esibite sul palco di massima capienza ma mai in area Acustica',
        prompt:
          'Si scriva un\'interrogazione in Algebra Relazionale che restituisca CodBand, NomeBand e Genere delle band che si sono esibite almeno una volta su un palco avente la MASSIMA capienza (CapienzaMax) del festival, ma che non si sono mai esibite su alcun palco con Area = \'Acustica\'. (Commentare i passaggi).',
        patterns: ['Massimo globale () ℱ_{MAX} + ρ + ⋈', 'Logica negata (\\)'],
        rubric: [
          { label: 'Calcolo massima capienza con () ℱ_{MAX(CapienzaMax)}(PALCO) + ρ + join su CapienzaMax', points: 3 },
          { label: 'BandSuMax e BandSuAcustica (Area=\'Acustica\') + differenza \\', points: 3 },
          { label: 'Join finale con BAND e proiezione (CodBand, NomeBand, Genere)', points: 2 },
        ],
        solution: `\`\`\`text
-- 1) Determino la capienza massima tra tutti i palchi e rinomino il risultato di ℱ
MaxCap ← ρ_{MaxCap(CapMax)}(
    () ℱ_{MAX(CapienzaMax)}(PALCO)
)

-- 2) Individuo tutti i palchi che raggiungono la capienza massima (gestendo eventuali pari merito)
PalchiMax ← π_{CodPalco}(
    PALCO ⋈_{CapienzaMax = CapMax} MaxCap
)

-- 3) Band che si sono esibite almeno una volta su un palco di capienza massima
BandSuMax ← π_{CodBand}(
    ESIBIZIONE ⋈_{ESIBIZIONE.CodPalco = PalchiMax.CodPalco} PalchiMax
)

-- 4) Band che si sono esibite almeno una volta in Area = 'Acustica'
PalchiAcust ← π_{CodPalco}(σ_{Area = 'Acustica'}(PALCO))
BandAcust ← π_{CodBand}(
    ESIBIZIONE ⋈_{ESIBIZIONE.CodPalco = PalchiAcust.CodPalco} PalchiAcust
)

-- 5) Differenza insiemistica e proiezione finale
BandTarget ← BandSuMax \\ BandAcust
Ris ← π_{CodBand, NomeBand, Genere}(
    BAND ⋈_{BAND.CodBand = BandTarget.CodBand} BandTarget
)
\`\`\``,
      },
      {
        id: 'ex2',
        number: '02',
        part: 'PRIMA',
        type: 'SQL',
        points: 8,
        title: 'SQL: Palchi con >= 2 esibizioni confermate e costo tecnico > 2x cachet medio band',
        prompt:
          'Scrivere un\'interrogazione SQL che restituisca CodPalco, NomePalco, il numero di esibizioni confermate (StatoEsibizione = \'CONFERMATA\') e il costo complessivo del supporto tecnico (calcolato come SUM(CostoOrario * OrePreviste) sulle esibizioni confermate) per i palchi che hanno almeno 2 esibizioni confermate e un costo tecnico complessivo strettamente superiore al doppio del cachet medio delle band distinte che risultano programmate (in qualsiasi stato) su quel palco.',
        patterns: ['Concatenazione di CREATE VIEW', 'HAVING COUNT(DISTINCT ...) >= 2', 'Confronto tra due aggregazioni su viste diverse'],
        referenceSql: `CREATE VIEW CostiTecniciPalco AS
SELECT P.CodPalco, P.NomePalco,
       COUNT(DISTINCT E.IdEsibizione) AS NumEsibConf,
       NVL(SUM(T.CostoOrario * ST.OrePreviste), 0) AS CostoTecnicoTot
FROM PALCO AS P
JOIN ESIBIZIONE AS E ON P.CodPalco = E.CodPalco
LEFT OUTER JOIN SUPPORTO_TECNICO AS ST ON E.IdEsibizione = ST.IdEsibizione
LEFT OUTER JOIN TECNICO AS T ON ST.IdTecnico = T.IdTecnico
WHERE E.StatoEsibizione = 'CONFERMATA'
GROUP BY P.CodPalco, P.NomePalco
HAVING COUNT(DISTINCT E.IdEsibizione) >= 2;

CREATE VIEW BandDistintePalco AS
SELECT DISTINCT E.CodPalco, E.CodBand
FROM ESIBIZIONE AS E;

CREATE VIEW CachetMedioPalco AS
SELECT BP.CodPalco, AVG(B.Cachet) AS CachetMedio
FROM BandDistintePalco AS BP
JOIN BAND AS B ON BP.CodBand = B.CodBand
GROUP BY BP.CodPalco;

SELECT C.CodPalco, C.NomePalco, C.NumEsibConf, C.CostoTecnicoTot
FROM CostiTecniciPalco AS C
JOIN CachetMedioPalco AS M ON C.CodPalco = M.CodPalco
WHERE C.CostoTecnicoTot > 2 * M.CachetMedio
ORDER BY C.CostoTecnicoTot DESC;`,
        rubric: [
          { label: 'CREATE VIEW CostiTecniciPalco con filtro CONFERMATA, LEFT OUTER JOIN supporto tecnico, SUM e HAVING COUNT(DISTINCT) >= 2', points: 3.5 },
          { label: 'Viste BandDistintePalco + CachetMedioPalco per AVG(Cachet) su band distinte', points: 2.5 },
          { label: 'Join finale tra le viste con filtro CostoTecnicoTot > 2 * CachetMedio', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE VIEW CostiTecniciPalco AS
SELECT P.CodPalco, P.NomePalco,
       COUNT(DISTINCT E.IdEsibizione) AS NumEsibConf,
       NVL(SUM(T.CostoOrario * ST.OrePreviste), 0) AS CostoTecnicoTot
FROM PALCO AS P
JOIN ESIBIZIONE AS E ON P.CodPalco = E.CodPalco
LEFT OUTER JOIN SUPPORTO_TECNICO AS ST ON E.IdEsibizione = ST.IdEsibizione
LEFT OUTER JOIN TECNICO AS T ON ST.IdTecnico = T.IdTecnico
WHERE E.StatoEsibizione = 'CONFERMATA'
GROUP BY P.CodPalco, P.NomePalco
HAVING COUNT(DISTINCT E.IdEsibizione) >= 2;

CREATE VIEW BandDistintePalco AS
SELECT DISTINCT E.CodPalco, E.CodBand
FROM ESIBIZIONE AS E;

CREATE VIEW CachetMedioPalco AS
SELECT BP.CodPalco, AVG(B.Cachet) AS CachetMedio
FROM BandDistintePalco AS BP
JOIN BAND AS B ON BP.CodBand = B.CodBand
GROUP BY BP.CodPalco;

SELECT C.CodPalco, C.NomePalco, C.NumEsibConf, C.CostoTecnicoTot
FROM CostiTecniciPalco AS C
JOIN CachetMedioPalco AS M ON C.CodPalco = M.CodPalco
WHERE C.CostoTecnicoTot > 2 * M.CachetMedio
ORDER BY C.CostoTecnicoTot DESC;
\`\`\``,
      },
      {
        id: 'ex3',
        number: '03',
        part: 'PRIMA',
        type: 'VINCOLI',
        points: 7,
        title: 'Vincoli: durata, unicità slot palco, omaggio⇒prezzo 0, FK band, capienza biglietti',
        prompt:
          'Codificare nel modo più adeguato i seguenti vincoli specificandone la tipologia:\n1. La durata di un\'esibizione (DurataMinuti) deve essere compresa tra 20 e 180 minuti.\n2. Uno stesso palco non può ospitare due esibizioni nella stessa DataEsibizione e con la stessa OraInizio.\n3. In BIGLIETTO, se StatoBiglietto = \'OMAGGIO\' allora Prezzo deve essere pari a 0.\n4. Ogni musicista deve appartenere a una band registrata.\n5. Per ogni palco e ogni DataValidita, il numero di biglietti con StatoBiglietto <> \'ANNULLATO\' non può superare la CapienzaMax del palco.',
        patterns: ['Dominio', 'Intrarelazionale UNIQUE', 'Ennupla implicazione (NOT P) OR Q', 'FK', 'Assertion con GROUP BY / HAVING'],
        rubric: [
          { label: '1. DOMINIO: CHECK (DurataMinuti >= 20 AND DurataMinuti <= 180)', points: 1 },
          { label: '2. INTRARELAZIONALE: UNIQUE (CodPalco, DataEsibizione, OraInizio) su ESIBIZIONE', points: 1 },
          { label: '3. ENNUPLA: CHECK ((NOT (StatoBiglietto = \'OMAGGIO\')) OR (Prezzo = 0))', points: 1.5 },
          { label: '4. INTERRELAZIONALE: FK MUSICISTA.CodBand → BAND(CodBand)', points: 1 },
          { label: '5. INTERRELAZIONALE: CREATE ASSERTION NOT EXISTS (... GROUP BY ... HAVING COUNT(*) > P.CapienzaMax)', points: 2.5 },
        ],
        solution: `1. **Tipologia: Vincolo di DOMINIO**
\`\`\`sql
-- Tipologia: Vincolo di DOMINIO
ALTER TABLE ESIBIZIONE
ADD CONSTRAINT chk_durata_esib
CHECK (DurataMinuti >= 20 AND DurataMinuti <= 180);
\`\`\`

2. **Tipologia: Vincolo INTRARELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTRARELAZIONALE
ALTER TABLE ESIBIZIONE
ADD CONSTRAINT uq_slot_palco
UNIQUE (CodPalco, DataEsibizione, OraInizio);
\`\`\`

3. **Tipologia: Vincolo di ENNUPLA**
\`\`\`sql
-- Tipologia: Vincolo di ENNUPLA
ALTER TABLE BIGLIETTO
ADD CONSTRAINT chk_biglietto_omaggio
CHECK ((NOT (StatoBiglietto = 'OMAGGIO')) OR (Prezzo = 0));
\`\`\`

4. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
ALTER TABLE MUSICISTA
ADD CONSTRAINT fk_musicista_band
FOREIGN KEY (CodBand) REFERENCES BAND(CodBand);
\`\`\`

5. **Tipologia: Vincolo INTERRELAZIONALE**
\`\`\`sql
-- Tipologia: Vincolo INTERRELAZIONALE
CREATE ASSERTION chk_capienza_biglietti
CHECK (
    NOT EXISTS (
        SELECT 1
        FROM BIGLIETTO AS B
        JOIN PALCO AS P ON B.CodPalco = P.CodPalco
        WHERE B.StatoBiglietto <> 'ANNULLATO'
        GROUP BY P.CodPalco, P.CapienzaMax, B.DataValidita
        HAVING COUNT(*) > P.CapienzaMax
    )
);
\`\`\``,
      },
      {
        id: 'ex4',
        number: '04',
        part: 'PRIMA',
        type: 'RISTRUTTURAZIONE',
        points: 8,
        title: 'Ristrutturazione UML: Artista / Solista / Gruppo_Musicale, Ridondanza e Collaborazioni',
        prompt:
          'Si consideri il diagramma concettuale UML del festival musicale:\n- Effettuare la ristrutturazione (analisi ridondanze, eliminazione gerarchia con motivazioni e vincoli, schema ristrutturato) (5 punti);\n- Tradurre lo schema ristrutturato nel modello logico relazionale completo di PK e FK (3 punti).',
        patterns: ['Strategia 3 su gerarchia con associazioni su padre e figlio', 'Eliminazione attributo derivato NumComponenti', 'Association Class Esibizione + ricorsiva M:N'],
        umlSpec: {
          summary:
            'Artista(+NomeArte, +Cachet) ← Solista(+StrumentoPrincipale) e Gruppo_Musicale(+AnnoFormazione, +NumComponenti) {totale/disgiunta}; Artista 0..* — 0..* Palco(+CodPalco, +NomePalco, +Capienza) con Association Class Esibizione(+DataEsib, +OraInizio, +DurataMin); Artista 0..* — 0..* Artista (collabora_con); Gruppo_Musicale 1 — 1..* Membro(+CF, +Nome, +Cognome); Palco 0..* — 1 Sponsor(+PIVA, +RagioneSociale).',
          originalMermaid: `classDiagram
  class Artista {
    +NomeArte
    +Cachet
  }
  class Solista {
    +StrumentoPrincipale
  }
  class Gruppo_Musicale {
    +AnnoFormazione
    +NumComponenti
  }
  class Membro {
    +CF
    +Nome
    +Cognome
  }
  class Palco {
    +CodPalco
    +NomePalco
    +Capienza
  }
  class Esibizione {
    +DataEsib
    +OraInizio
    +DurataMin
  }
  class Sponsor {
    +PIVA
    +RagioneSociale
  }
  Artista <|-- Solista
  Artista <|-- Gruppo_Musicale
  Gruppo_Musicale "1" -- "1..*" Membro : composto_da
  Artista "0..*" -- "0..*" Artista : collabora_con
  Artista "0..*" -- "0..*" Palco : si_esibisce
  Esibizione .. Artista
  Esibizione .. Palco
  Palco "0..*" -- "1" Sponsor : finanziato_da`,
          mnCount: 2,
          minTablesHint: 8,
          hierarchies: [
            {
              id: 'h_artista',
              parent: 'Artista',
              children: ['Solista', 'Gruppo_Musicale'],
              recommendedKind: 'totale/disgiunta',
              recommendedStrategy: 'S3_ASSOC',
              hint: 'Strategia 3 (1 — 0..1) preserva uniche la ricorsiva collabora_con e l\'Association Class Esibizione su Artista, mantenendo composto_da solo su Gruppo_Musicale.',
            },
          ],
          redundancies: ['L\'attributo NumComponenti in Gruppo_Musicale è derivato dal conteggio delle istanze di Membro collegate: viene eliminato (o gestito tramite vista/trigger).'],
          referenceMermaid: `classDiagram
  class Artista {
    +IdArtista PK
    +NomeArte
    +Cachet
  }
  class Solista {
    +IdArtista PK_FK
    +StrumentoPrincipale
  }
  class Gruppo_Musicale {
    +IdArtista PK_FK
    +AnnoFormazione
  }
  class Membro {
    +CF PK
    +Nome
    +Cognome
  }
  class Palco {
    +CodPalco PK
    +NomePalco
    +Capienza
  }
  class Esibizione {
    +IdEsibizione PK
    +DataEsib
    +OraInizio
    +DurataMin
  }
  class Sponsor {
    +PIVA PK
    +RagioneSociale
  }
  Artista "1" -- "0..1" Solista : is_solista
  Artista "1" -- "0..1" Gruppo_Musicale : is_gruppo
  Gruppo_Musicale "1" -- "1..*" Membro : composto_da
  Artista "0..*" -- "0..*" Artista : collabora_con
  Artista "1" -- "0..*" Esibizione : partecipa
  Palco "1" -- "0..*" Esibizione : ospita
  Palco "0..*" -- "1" Sponsor : finanziato_da`,
        },
        rubric: [
          { label: 'Individuazione ed eliminazione attributo derivato NumComponenti', points: 1 },
          { label: 'Eliminazione gerarchia Artista con Strategia 3 (1 — 0..1) + vincoli espliciti di totalità e disgiunzione', points: 2.5 },
          { label: 'Reificazione Esibizione + chiavi surrogate (IdArtista, IdEsibizione) + ricorsiva M:N', points: 1.5 },
          { label: 'Modello logico coerente (8 tabelle con ponte COLLABORA e tutte le FK)', points: 3 },
        ],
        solution: `### 1. Ristrutturazione e Motivazioni
1. **Analisi delle ridondanze (Passo 1)**:
   - L'attributo \`NumComponenti\` di \`Gruppo_Musicale\` è **derivato** dal conteggio dei \`Membro\` associati tramite \`composto_da\`: viene eliminato per evitare anomalie di aggiornamento.
2. **Eliminazione della gerarchia \`Artista\` (\`{totale/disgiunta}\`) — Strategia 3 (associazioni \`1 — 0..1\`)**:
   - \`Artista\` partecipa sia all'Association Class \`Esibizione\` sia alla ricorsiva M:N \`collabora_con\`, mentre \`Gruppo_Musicale\` possiede l'associazione esclusiva \`1 — 1..*\` verso \`Membro\`.
   - Con la Strategia 3 si mantengono \`Artista\`, \`Solista\` e \`Gruppo_Musicale\` collegati tramite associazioni \`1 — 0..1\` (\`is_solista\`, \`is_gruppo\`), preservando integre tutte le associazioni senza duplicazioni né null superflui.
   - **Vincoli espliciti residui**: ogni \`Artista\` partecipa ad **almeno una** (totalità) e **al più una** (disgiunzione) tra \`is_solista\` e \`is_gruppo\`.
3. **Reificazione di \`Esibizione\` e chiavi surrogate (Passo 4)**:
   - \`Esibizione\` diventa entità autonoma con chiave surrogata \`IdEsibizione\` (un artista può esibirsi più volte sullo stesso palco in date/orari diversi). Si introduce \`IdArtista\` per \`Artista\` (nomi d'arte potenzialmente modificabili/omonimi).

### 2. Modello Logico Relazionale
- \`ARTISTA(__IdArtista__, NomeArte, Cachet)\`
- \`SOLISTA(__IdArtista__, StrumentoPrincipale)\`
- \`GRUPPO_MUSICALE(__IdArtista__, AnnoFormazione)\`
- \`MEMBRO(__CF__, Nome, Cognome, IdGruppo)\`
- \`COLLABORA(__IdArtista1, IdArtista2__)\`
- \`SPONSOR(__PIVA__, RagioneSociale)\`
- \`PALCO(__CodPalco__, NomePalco, Capienza, PIVA)\`
- \`ESIBIZIONE(__IdEsibizione__, IdArtista, CodPalco, DataEsib, OraInizio, DurataMin)\`

**Chiavi Esterne (FK)**:
- \`FK: SOLISTA.IdArtista → ARTISTA.IdArtista\`
- \`FK: GRUPPO_MUSICALE.IdArtista → ARTISTA.IdArtista\`
- \`FK: MEMBRO.IdGruppo → GRUPPO_MUSICALE.IdArtista\`
- \`FK: COLLABORA.IdArtista1 → ARTISTA.IdArtista\`
- \`FK: COLLABORA.IdArtista2 → ARTISTA.IdArtista\`
- \`FK: PALCO.PIVA → SPONSOR.PIVA\`
- \`FK: ESIBIZIONE.IdArtista → ARTISTA.IdArtista\`
- \`FK: ESIBIZIONE.CodPalco → PALCO.CodPalco\``,
      },
      {
        id: 'ex5',
        number: '05',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 7,
        title: 'Trigger 1: blocco emissione biglietto se palco chiuso o capienza massima raggiunta',
        hasAllowedFuncsBox: true,
        prompt:
          'Si implementi un trigger Oracle PL/SQL che impedisca l\'inserimento di un nuovo biglietto non annullato (StatoBiglietto <> \'ANNULLATO\') se il palco indicato ha StatoPalco <> \'APERTO\' oppure se il numero di biglietti già emessi con StatoBiglietto <> \'ANNULLATO\' per quel palco e quella DataValidita ha già raggiunto CapienzaMax.',
        patterns: ['BEFORE INSERT con WHEN', 'SELECT StatoPalco, CapienzaMax + COUNT(*)', 'RAISE_APPLICATION_ERROR'],
        rubric: [
          { label: 'BEFORE INSERT ON BIGLIETTO FOR EACH ROW WHEN (NEW.StatoBiglietto <> \'ANNULLATO\')', points: 2 },
          { label: 'Controllo StatoPalco <> \'APERTO\' su PALCO + RAISE_APPLICATION_ERROR', points: 2 },
          { label: 'Conteggio biglietti non annullati per (CodPalco, DataValidita) >= CapienzaMax + RAISE_APPLICATION_ERROR', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_blocco_biglietto
BEFORE INSERT ON BIGLIETTO
FOR EACH ROW
WHEN (NEW.StatoBiglietto <> 'ANNULLATO')
DECLARE
    v_stato     PALCO.StatoPalco%TYPE;
    v_capienza  PALCO.CapienzaMax%TYPE;
    v_emessi    INTEGER := 0;
BEGIN
    SELECT StatoPalco, CapienzaMax
    INTO v_stato, v_capienza
    FROM PALCO
    WHERE CodPalco = :NEW.CodPalco;

    IF v_stato <> 'APERTO' THEN
        RAISE_APPLICATION_ERROR(-20001, 'Emissione negata: il palco non e APERTO.');
    END IF;

    SELECT COUNT(*)
    INTO v_emessi
    FROM BIGLIETTO
    WHERE CodPalco = :NEW.CodPalco
      AND DataValidita = :NEW.DataValidita
      AND StatoBiglietto <> 'ANNULLATO';

    IF v_emessi >= v_capienza THEN
        RAISE_APPLICATION_ERROR(-20002, 'Emissione negata: capienza massima del palco raggiunta per la data richiesta.');
    END IF;
END;
/
\`\`\``,
      },
      {
        id: 'ex6',
        number: '06',
        part: 'SECONDA',
        type: 'TRIGGER',
        points: 12,
        title: 'Trigger 2 complesso: palco aperto, conflitto band in data, limite 5 esibizioni e conferma',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva un trigger Oracle PL/SQL attivato all\'inserimento di una nuova ESIBIZIONE che esegua in sequenza:\n1. Verifichi che il palco abbia StatoPalco = \'APERTO\' (altrimenti errore);\n2. Verifichi che la stessa band non abbia già un\'esibizione con StatoEsibizione = \'CONFERMATA\' nella stessa DataEsibizione; se esiste, stampi IdEsibizione, CodPalco, OraInizio delle esibizioni in conflitto tramite DBMS_OUTPUT.PUT_LINE e sollevi errore;\n3. Verifichi che sul palco, in quella data, le esibizioni già confermate siano strettamente meno di 5 (altrimenti errore);\n4. Se tutti i controlli hanno esito positivo, imposti :NEW.StatoEsibizione := \'CONFERMATA\'.',
        patterns: ['Trigger BEFORE INSERT complesso', 'Cursore esplicito conflitti + DBMS_OUTPUT', 'COUNT(*) limite giornaliero + :NEW'],
        rubric: [
          { label: 'BEFORE INSERT ON ESIBIZIONE FOR EACH ROW + controllo PALCO.StatoPalco = \'APERTO\'', points: 2.5 },
          { label: 'Controllo 2: cursore esibizioni CONFERMATA stessa band/data + DBMS_OUTPUT + RAISE_APPLICATION_ERROR', points: 4.5 },
          { label: 'Controllo 3: COUNT(*) esibizioni confermate su (CodPalco, DataEsibizione) >= 5 + errore', points: 3 },
          { label: 'Impostazione finale :NEW.StatoEsibizione := \'CONFERMATA\'', points: 2 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE TRIGGER trg_programmazione_esibizione
BEFORE INSERT ON ESIBIZIONE
FOR EACH ROW
DECLARE
    CURSOR c_conflitti IS
        SELECT IdEsibizione, CodPalco, OraInizio
        FROM ESIBIZIONE
        WHERE CodBand = :NEW.CodBand
          AND DataEsibizione = :NEW.DataEsibizione
          AND StatoEsibizione = 'CONFERMATA';

    v_stato_palco PALCO.StatoPalco%TYPE;
    v_conf        c_conflitti%ROWTYPE;
    v_has_conf    INTEGER := 0;
    v_esib_palco  INTEGER := 0;
BEGIN
    -- 1) Verifica che il palco sia APERTO
    SELECT StatoPalco
    INTO v_stato_palco
    FROM PALCO
    WHERE CodPalco = :NEW.CodPalco;

    IF v_stato_palco <> 'APERTO' THEN
        RAISE_APPLICATION_ERROR(-20001, 'Esibizione negata: il palco selezionato non e APERTO.');
    END IF;

    -- 2) Verifica conflitti per la stessa band nella stessa data
    OPEN c_conflitti;
    LOOP
        FETCH c_conflitti INTO v_conf;
        EXIT WHEN c_conflitti%NOTFOUND;
        v_has_conf := 1;
        DBMS_OUTPUT.PUT_LINE(v_conf.IdEsibizione || ', ' || v_conf.CodPalco || ', ' || v_conf.OraInizio);
    END LOOP;
    CLOSE c_conflitti;

    IF v_has_conf = 1 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Esibizione negata: la band ha gia un esibizione confermata in questa data.');
    END IF;

    -- 3) Verifica limite massimo di 5 esibizioni confermate al giorno sul palco
    SELECT COUNT(*)
    INTO v_esib_palco
    FROM ESIBIZIONE
    WHERE CodPalco = :NEW.CodPalco
      AND DataEsibizione = :NEW.DataEsibizione
      AND StatoEsibizione = 'CONFERMATA';

    IF v_esib_palco >= 5 THEN
        RAISE_APPLICATION_ERROR(-20003, 'Esibizione negata: raggiunto il limite massimo di 5 esibizioni giornaliere sul palco.');
    END IF;

    -- 4) Conferma automatica
    :NEW.StatoEsibizione := 'CONFERMATA';
END;
/
\`\`\``,
      },
      {
        id: 'ex7',
        number: '07',
        part: 'SECONDA',
        type: 'SQL_DINAMICO',
        points: 12,
        title: 'Procedura SQL Dinamico: filtro generi (,) e ordinamento dinamico sicuro',
        hasAllowedFuncsBox: true,
        prompt:
          'Si scriva una procedura PL/SQL report_dinamico_esibizioni che riceva in input p_generi (lista di generi musicali separati da \',\', es. \'Rock,Jazz,Indie\'), p_colonna_ord (colonna di ordinamento ammessa esclusivamente tra \'DataEsibizione\', \'DurataMinuti\', \'Cachet\') e p_output (OUT VARCHAR2). Utilizzando obbligatoriamente SQL dinamico, la procedura deve:\n1. Validare p_colonna_ord (se diversa dai 3 valori ammessi sollevare RAISE_APPLICATION_ERROR(-20010, ...));\n2. Estrarre i generi con le sole funzioni stringa ammesse;\n3. Recuperare tramite SYS_REFCURSOR IdEsibizione, NomeBand, NomePalco, DataEsibizione, DurataMinuti delle esibizioni CONFERMATA di band appartenenti ai generi richiesti, ordinate in senso decrescente sulla colonna scelta;\n4. Restituire in p_output campi separati da \',\' e righe da \';\', oppure \'NESSUNA ESIBIZIONE\' se non vi sono risultati. (L\'esercizio non verrà valutato se non sarà utilizzato SQL dinamico.)',
        patterns: ['Whitelist ORDER BY dinamico', 'Parsing INSTR/SUBSTR su virgola', 'SYS_REFCURSOR + OUT VARCHAR2 + RTRIM'],
        rubric: [
          { label: 'Validazione p_colonna_ord sui 3 valori ammessi + mappatura alias colonna qualificata + errore -20010', points: 3 },
          { label: 'Parsing p_generi su \',\' usando solo INSTR/SUBSTR/TRIM/LENGTH/RTRIM', points: 3 },
          { label: 'Costruzione v_query dinamica (JOIN ESIBIZIONE/BAND/PALCO, IN (...), ORDER BY dinamico DESC, senza ";" finale)', points: 3 },
          { label: 'SYS_REFCURSOR OPEN/FETCH/EXIT WHEN %NOTFOUND/CLOSE + formattazione e caso vuoto', points: 3 },
        ],
        solution: `\`\`\`sql
CREATE OR REPLACE PROCEDURE report_dinamico_esibizioni (
    p_generi      IN  VARCHAR2,
    p_colonna_ord IN  VARCHAR2,
    p_output      OUT VARCHAR2
)
IS
    v_col_ord VARCHAR2(50);
    v_str     VARCHAR2(4000);
    v_from    INTEGER := 1;
    v_pos     INTEGER;
    v_tok     VARCHAR2(100);
    v_lista   VARCHAR2(4000) := '';
    v_n       INTEGER := 0;
    v_query   VARCHAR2(4000);
    v_cur     SYS_REFCURSOR;
    v_id      ESIBIZIONE.IdEsibizione%TYPE;
    v_band    BAND.NomeBand%TYPE;
    v_palco   PALCO.NomePalco%TYPE;
    v_data    ESIBIZIONE.DataEsibizione%TYPE;
    v_durata  ESIBIZIONE.DurataMinuti%TYPE;
    v_out     VARCHAR2(32767) := '';
BEGIN
    -- 1) Validazione sicura della colonna di ordinamento
    IF TRIM(p_colonna_ord) = 'DataEsibizione' THEN
        v_col_ord := 'E.DataEsibizione';
    ELSIF TRIM(p_colonna_ord) = 'DurataMinuti' THEN
        v_col_ord := 'E.DurataMinuti';
    ELSIF TRIM(p_colonna_ord) = 'Cachet' THEN
        v_col_ord := 'B.Cachet';
    ELSE
        RAISE_APPLICATION_ERROR(-20010, 'Colonna di ordinamento non ammessa.');
    END IF;

    IF p_generi IS NULL OR LENGTH(TRIM(p_generi)) = 0 THEN
        p_output := 'NESSUNA ESIBIZIONE';
        RETURN;
    END IF;

    -- 2) Parsing manuale dei generi separati da virgola
    v_str := TRIM(p_generi) || ',';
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
        p_output := 'NESSUNA ESIBIZIONE';
        RETURN;
    END IF;
    v_lista := RTRIM(v_lista, ',');

    -- 3) Costruzione query SQL dinamica (senza ';' finale)
    v_query := 'SELECT E.IdEsibizione, B.NomeBand, P.NomePalco, E.DataEsibizione, E.DurataMinuti '
            || 'FROM ESIBIZIONE E '
            || 'JOIN BAND B ON E.CodBand = B.CodBand '
            || 'JOIN PALCO P ON E.CodPalco = P.CodPalco '
            || 'WHERE E.StatoEsibizione = ''CONFERMATA'' '
            || 'AND B.Genere IN (' || v_lista || ') '
            || 'ORDER BY ' || v_col_ord || ' DESC';

    -- 4) Apertura SYS_REFCURSOR e formattazione output
    OPEN v_cur FOR v_query;
    LOOP
        FETCH v_cur INTO v_id, v_band, v_palco, v_data, v_durata;
        EXIT WHEN v_cur%NOTFOUND;
        v_out := v_out || v_id || ',' || v_band || ',' || v_palco || ','
                      || v_data || ',' || v_durata || ';';
    END LOOP;
    CLOSE v_cur;

    IF LENGTH(v_out) = 0 THEN
        p_output := 'NESSUNA ESIBIZIONE';
    ELSE
        p_output := RTRIM(v_out, ';');
    END IF;
END;
/
\`\`\``,
      },
    ],
  },
];
