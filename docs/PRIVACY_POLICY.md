# Informativa sulla Privacy — UNINA BDD Esame 30L Suite

**Ultimo aggiornamento**: 28 dicembre 2026  
**Sviluppatore / Referente**: Carlo De Gregorio (`Carloj005`)  
**Repository ufficiale**: https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite  
**Segnalazioni**: https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite/issues

---

## 1. Principio generale: 100% locale, zero account, zero telemetria

**UNINA BDD Esame 30L Suite** (sia come **App Desktop** per Windows, macOS e Linux sia come **Web App / PWA Offline** su GitHub Pages) è progettata fin dall'origine per funzionare **interamente sul tuo dispositivo**:

- **Nessuna registrazione e nessun login** richiesto.
- **Nessuna telemetria, nessun analytics, nessun cookie pubblicitario, nessun tracker** di terze parti.
- **Nessun server backend remoto gestito dal progetto**: tutti i compilatori (Algebra Relazionale, SQLite WASM, Vincoli/Assertion, Oracle PL/SQL), il Linter Anti-AI, il Percorso Guidato e il Simulatore eseguono codice 100% locale.

## 2. Dove vengono salvati i tuoi dati

I tuoi progressi, le bozze degli esercizi, il registro errori, gli appunti personali, le missioni del Coach, le prove generate dall'AI e le preferenze AI sono memorizzati **esclusivamente in locale**:

- **App Desktop (Windows / macOS / Linux)**: file JSON nella cartella privata dati dell'app (`app_data_dir` di sistema). Le eventuali foto di fogli cartacei caricate per la revisione AI vengono salvate temporaneamente nella cartella cache locale e rimosse automaticamente dopo 24 ore (o oltre i 25 file più recenti).
- **Web App / PWA (Browser e Android Chrome Custom Tab)**: nel `localStorage` del browser del tuo dispositivo e nella cache offline del Service Worker.

## 3. Funzionalità AI opzionali (scelte esplicitamente dall'utente)

Per default l'applicazione si avvia in **Modalità 100% Offline** e **non effettua alcuna connessione di rete** verso servizi AI esterni.

Solo se decidi attivamente di configurare un provider nella scheda **Tutor AI**:

1. **Agenti CLI locali (solo App Desktop)**: `agy`, `claude`, `codex`, `opencode`, `gemini` — l'app invoca esclusivamente il binario già installato sul tuo PC. L'eventuale comunicazione verso il relativo servizio segue le impostazioni e l'informativa del provider della CLI che hai scelto.
2. **Server LLM 100% locali (`Ollama`, `LM Studio`, `llama.cpp`)**: i prompt vengono inviati unicamente all'endpoint locale (`http://127.0.0.1` / `http://localhost`) senza mai uscire dal tuo computer.
3. **Chiavi API personali BYOK (facoltative)**: se inserisci una tua Gemini API Key o un endpoint OpenAI-compatibile, la chiave viene salvata **solo localmente sul tuo dispositivo** e inviata direttamente dal tuo dispositivo all'endpoint da te scelto, mai a server del progetto.

## 4. Esportazione, portabilità ed eliminazione dei dati

- **Esportazione / Importazione**: in qualsiasi momento puoi esportare tutti i tuoi dati in formato JSON aperto tramite il pulsante **Esporta Backup** nell'intestazione (o importarli su un altro dispositivo tramite **Importa Backup**).
- **Eliminazione**:
  - Su **Web App / PWA**: cancella i dati del sito dalle impostazioni del browser.
  - Su **App Desktop**: elimina la cartella dati dell'applicazione (`it.unina.informatica.bddsuite`) o disinstalla l'app.
- Poiché il progetto non gestisce database né account remoti, nessuno (incluso lo sviluppatore) ha accesso ai tuoi progressi, alle tue bozze o alle tue eventuali chiavi API.
