# Avvisi Legali, Doppia Licenza e Attribuzioni

## 1. Doppia Licenza (Codice vs Contenuti Didattici)

Questo repository adotta una doppia licenza per separare il software open-source dai materiali di studio studenteschi:

- **Codice sorgente dell'applicazione** (`src/` esclusa `src/engine/data/`, `src-tauri/`, `scripts/`, `public/`, workflow CI/CD): distribuito sotto **MIT License** (vedi [`LICENSE`](./LICENSE)).
- **Contenuti didattici originali, playbook, esercitazioni, simulazioni e trascrizioni rielaborate** (`content/`, `src/engine/data/`): distribuiti sotto **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)** (vedi [`LICENSE-CONTENT`](./LICENSE-CONTENT)), in piena coerenza con il repository madre [`UNINA-INFORMATICA`](https://github.com/Carloj005/UNINA-INFORMATICA).

## 2. Disclaimer di Non-Ufficialità

**UNINA BDD Esame 30L Suite** è un progetto studentesco open-source **non ufficiale** dell'ecosistema community `UNINA-INFORMATICA`.

- Non è affiliato, approvato, sponsorizzato né mantenuto dall'Università degli Studi di Napoli Federico II, dal Dipartimento DIETI né dai docenti del corso di Basi di Dati I.
- Tutti i diagrammi UML originali sono stati ridisegnati in formato vettoriale testuale (Mermaid) a scopo puramente didattico e di auto-valutazione. Non sono incluse scansioni fotografiche, dispense PDF o materiali di terze parti coperti da copyright.
- Eventuali segnalazioni o richieste di rettifica/rimozione di contenuti possono essere inviate in qualsiasi momento tramite il modulo dedicato [GitHub Issues → Richiesta Rimozione Contenuti](https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite/issues/new?template=content_takedown.yml) e vengono gestite tempestivamente.

## 3. Componenti Open-Source di Terze Parti

- **Tauri v2** (MIT / Apache-2.0) — Shell desktop multipiattaforma Windows, macOS, Linux.
- **React & React DOM** (MIT) — Interfaccia utente.
- **Tailwind CSS** (MIT) — Stili e design system.
- **sql.js / SQLite WASM** (MIT / Public Domain) — Motore SQLite locale in WebAssembly per la sandbox SQL e il compilatore di Algebra Relazionale.
- **Mermaid** (MIT) — Rendering vettoriale locale dei diagrammi UML.
- **Marked** (MIT) & **DOMPurify** (Apache-2.0 / MPL-2.0) — Rendering Markdown sicuro con sanitizzazione HTML.
- **Lucide Icons** (ISC) — Set di icone vettoriali.
- **Archivo Font** (SIL Open Font License 1.1) — Tipografia open-source condivisa con l'ecosistema UNINA-INFORMATICA.
