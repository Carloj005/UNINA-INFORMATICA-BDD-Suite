# UNINA BDD Esame 30L Suite

> **App Desktop multipiattaforma (Windows, macOS, Linux) + Web App / PWA Offline** per la preparazione completa allo scritto di **Basi di Dati I (9 CFU)** — ecosistema studentesco open-source [UNINA-INFORMATICA](https://github.com/Carloj005/UNINA-INFORMATICA).

[![Web App PWA](https://img.shields.io/badge/Web%20App%20%2F%20PWA-Apri%20Subito-1D4ED8?style=flat-square)](https://carloj005.github.io/UNINA-INFORMATICA-BDD-Suite/)
[![Desktop Releases](https://img.shields.io/badge/Desktop-Win%20%7C%20macOS%20%7C%20Linux-0F2C59?style=flat-square)](https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite/releases)
[![Licenza Codice](https://img.shields.io/badge/Codice-MIT-16A34A?style=flat-square)](./LICENSE)
[![Licenza Contenuti](https://img.shields.io/badge/Contenuti-CC%20BY--NC--SA%204.0-85571C?style=flat-square)](./LICENSE-CONTENT)

---

## Usala Subito (Zero Setup)

| Piattaforma | Accesso | Caratteristiche |
|---|---|---|
| **Browser / Android / iOS (PWA Offline)** | [Apri Web App](https://carloj005.github.io/UNINA-INFORMATICA-BDD-Suite/) | 100% client-side con SQLite WASM + Service Worker offline. Apribile in 1 tap anche dall'app Android **UNINA Informatica**. |
| **Windows (x64)** | [GitHub Releases](https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite/releases) (`.msi` / `.exe`) | App nativa leggera (~10 MB) + rilevamento automatico agenti CLI locali & Ollama/LM Studio senza CORS. |
| **macOS (Apple Silicon & Intel)** | [GitHub Releases](https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite/releases) (`.dmg`) | Supporto nativo M1–M4 (`aarch64`) e Intel (`x64`). |
| **Linux** | [GitHub Releases](https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite/releases) (`.AppImage` / `.deb`) | Compatibile con Ubuntu 22.04+, Fedora, Arch, Debian. |

---

## Funzionalità Principali (100% Offline di Default)

- **Percorso Guidato Zero → 30 e Lode** (53 step interattivi in stile Academy con piani da 7, 14 e 30 giorni: teoria mirata, quiz checkpoint e laboratori pratici).
- **192 esercizi verificati** tra tracce d'esame 2022–2026 (con tutti gli schemi concettuali UML ridisegnati in formato vettoriale pulito), laboratori progressivi e simulazioni complete.
- **Compilatori Deterministici Locali (SQLite WASM)**:
  - **Algebra Relazionale**: parser + esecutore passo-passo (`S1 ← ...`, trace delle relazioni intermedie e verifica output contro soluzione).
  - **SQL & Viste**: sandbox SQLite locale con `CREATE VIEW`, ispezione delle tabelle di test e confronto automatico del risultato.
  - **Vincoli & Assertion**: verifica classificazione 4 categorie (`DOMINIO`, `ENNUPLA`, `INTRARELAZIONALE`, `INTERRELAZIONALE`) + test SQL.
  - **Ristrutturazione UML**: wizard guidato sulle 3 strategie gerarchiche + anteprima live Mermaid + modalità carta & penna.
  - **Trigger, PL/SQL & SQL Dinamico**: compilatore strutturale Oracle PL/SQL (cursori, `SYS_REFCURSOR`, 7 funzioni stringa ammesse).
- **Linter Anti-AI & Coerenza**: segnala subito costrutti fuori programma (`÷`, `WITH`, Window Functions, `CASE WHEN`, `DBMS_SQL`, `REGEXP_*`, dialetto PostgreSQL, nomi di colonne inesistenti).
- **Simulatore d'Esame Cronometrato** (2,5h / 4h / Solo 1ª o 2ª Parte) con rubrica a punti e blocco delle soluzioni durante la prova.
- **11 Playbook e Report completi** integrati e ricercabili offline.
- **Backup Completo JSON (Esporta / Importa)** per spostare progressi, appunti e tracce tra PC Desktop e Smartphone/Tablet.

---

## Tutor AI Opzionale — Multi-Agente & 100% Locale

L'app funziona **al 100% senza AI e senza account**. Se vuoi attivare anche il Tutor AI (correzioni rigorose, indizi senza spoiler, generatore di nuove prove/varianti sul syllabus chiuso), nella scheda **Tutor AI** puoi scegliere il provider che preferisci:

| Modalità | Dove funziona | Requisiti |
|---|---|---|
| **Modalità Offline (Predefinita)** | Desktop + Web/Android | Nessuno. Include *"Copia Prompt Grounded"* da incollare in qualsiasi chat AI. |
| **Agenti CLI Locali**: `agy`, `claude`, `codex`, `opencode`, `gemini` | App Desktop (Win/macOS/Linux) | CLI già installata e autenticata sul tuo PC (rilevata automaticamente, zero shell injection). |
| **LLM 100% Locali Offline**: `Ollama` (`:11434`), `LM Studio / llama.cpp` (`:1234/v1`) | App Desktop (+ Web con CORS) | Nessun cloud: i prompt restano sul tuo PC (`127.0.0.1`). |
| **BYOK Cloud Opzionale**: Gemini API Key / OpenAI-compatible | Desktop + Web/Android | La tua chiave API personale, salvata **solo localmente sul tuo dispositivo**. |

---

## Nota su SmartScreen (Windows) e Gatekeeper (macOS)

Trattandosi di un progetto studentesco open-source senza certificato commerciale di code-signing:
- **Windows**: se compare *Microsoft Defender SmartScreen*, clicca **Ulteriori informazioni → Esegui comunque**.
- **macOS**: al primo avvio fai **Tasto destro → Apri** sull'app (oppure esegui `xattr -cr "/Applications/UNINA BDD Esame 30L Suite.app"`).
- **Verifica integrità**: ogni release include il file `SHA256SUMS.txt` generato direttamente da GitHub Actions.

---

## Sviluppo Locale

Requisiti: Node.js 22+ e (solo per build Desktop Tauri) Rust stable + dipendenze di sistema Tauri v2.

```bash
npm install
npm run test          # Esegue i test deterministici WASM sui 192 esercizi
npm run audit:public  # Verifica assenza PII, scansioni e conformità rilascio
npm run dev           # Web App in sviluppo (http://127.0.0.1:1420)
npm run build         # Build produzione Web/Desktop
npm run tauri:dev     # Avvia l'app Desktop Tauri v2 in dev
npm run tauri:build   # Compila pacchetto Desktop nativo
```

---

## Privacy, Licenze e Disclaimer

- **Privacy**: 100% local-first, zero telemetria, zero server remoti. Leggi l'[Informativa Privacy](./docs/PRIVACY_POLICY.md).
- **Doppia Licenza**: codice sorgente sotto **[MIT License](./LICENSE)**; contenuti didattici, playbook ed esercitazioni sotto **[CC BY-NC-SA 4.0](./LICENSE-CONTENT)** (dettagli in [`NOTICE.md`](./NOTICE.md)).
- **Disclaimer**: progetto studentesco open-source **non ufficiale** della community UNINA-INFORMATICA, non affiliato né approvato dall'Università degli Studi di Napoli Federico II o dai docenti del corso. Per segnalazioni o richieste di rimozione contenuti utilizza l'[Issue Template dedicato](https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite/issues/new?template=content_takedown.yml).
