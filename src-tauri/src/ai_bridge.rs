use base64::Engine;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::path::PathBuf;
use std::process::Stdio;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager};
use tokio::io::AsyncWriteExt;
use tokio::process::Command;

#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CliProvider {
    Agy,
    Claude,
    Codex,
    OpenCode,
    Gemini,
}

impl CliProvider {
    pub fn from_id(id: &str) -> Option<Self> {
        match id {
            "agy" => Some(Self::Agy),
            "claude" => Some(Self::Claude),
            "codex" => Some(Self::Codex),
            "opencode" => Some(Self::OpenCode),
            "gemini" => Some(Self::Gemini),
            _ => None,
        }
    }

    pub fn id(self) -> &'static str {
        match self {
            Self::Agy => "agy",
            Self::Claude => "claude",
            Self::Codex => "codex",
            Self::OpenCode => "opencode",
            Self::Gemini => "gemini",
        }
    }

    pub fn binary_name(self) -> &'static str {
        self.id()
    }

    pub fn label(self) -> &'static str {
        match self {
            Self::Agy => "Antigravity CLI (agy)",
            Self::Claude => "Claude Code CLI (claude)",
            Self::Codex => "OpenAI Codex CLI (codex)",
            Self::OpenCode => "OpenCode CLI (opencode)",
            Self::Gemini => "Gemini CLI (gemini)",
        }
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DetectedProvider {
    pub id: String,
    pub label: String,
    pub category: String,
    pub available: bool,
    pub desktop_only: bool,
    pub detail: String,
    pub bin_path: Option<String>,
    pub models_count: Option<usize>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProviderModel {
    pub id: String,
    pub label: String,
    pub base_label: String,
    pub effort: Option<String>,
    pub tier: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProviderModelsResult {
    pub live: bool,
    pub default_model_id: String,
    pub models: Vec<ProviderModel>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AiPromptRequest {
    pub provider: String,
    pub model: String,
    pub prompt: String,
    pub timeout_secs: Option<u64>,
    pub ollama_url: Option<String>,
    pub lmstudio_url: Option<String>,
    pub gemini_api_key: Option<String>,
    pub openai_base_url: Option<String>,
    pub openai_api_key: Option<String>,
    pub image_data_url: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AiPromptResponse {
    pub ok: bool,
    pub response: Option<String>,
    pub error: Option<String>,
    pub elapsed_ms: u64,
}

pub fn is_allowed_store_key(key: &str) -> bool {
    matches!(
        key,
        "progress" | "coach-data" | "tutor-memory" | "generated-exams" | "ai-settings"
    )
}

pub fn strip_ansi(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    let mut chars = input.chars().peekable();
    while let Some(c) = chars.next() {
        if c == '\x1b' {
            if matches!(chars.peek(), Some('[')) {
                chars.next();
                for ch in chars.by_ref() {
                    if ('@'..='~').contains(&ch) {
                        break;
                    }
                }
            }
            continue;
        }
        if c == '\r' {
            out.push('\n');
        } else {
            out.push(c);
        }
    }
    out
}

fn split_model_label(label: &str) -> (String, Option<String>) {
    let trimmed = label.trim();
    if let Some(open) = trimmed.rfind('(') {
        if trimmed.ends_with(')') && open > 0 {
            let base = trimmed[..open].trim().to_string();
            let effort = trimmed[open + 1..trimmed.len() - 1].trim().to_string();
            if !base.is_empty() && !effort.is_empty() && !effort.contains('(') {
                return (base, Some(effort));
            }
        }
    }
    (trimmed.to_string(), None)
}

pub fn parse_agy_models_output(raw: &str) -> Vec<ProviderModel> {
    let cleaned = strip_ansi(raw);
    let mut out = Vec::new();
    for line in cleaned.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        // Split on tab or >= 2 consecutive spaces
        let split_pos = trimmed
            .find('\t')
            .or_else(|| trimmed.find("  "));
        let Some(pos) = split_pos else { continue };
        let id = trimmed[..pos].trim();
        let label = trimmed[pos..].trim();
        if id.len() < 3 || label.is_empty() {
            continue;
        }
        let first = id.as_bytes()[0];
        if !first.is_ascii_lowercase() && !first.is_ascii_digit() {
            continue;
        }
        if !id
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || matches!(b, b'.' | b'_' | b'-'))
        {
            continue;
        }
        let (base_label, effort) = split_model_label(label);
        let lower = base_label.to_ascii_lowercase();
        let tier = if lower.contains("neon") {
            "Consigliato: prove complete & correzioni"
        } else if lower.contains("carbon") {
            "Veloce per chat e drill"
        } else if lower.contains("helium") {
            "Bilanciato"
        } else if lower.contains("hydrogen") {
            "Rapido e leggero"
        } else if lower.contains("orchestrator") {
            "Multi-step"
        } else if lower.contains("opus") {
            "Ragionamento avanzato"
        } else if lower.contains("sonnet") {
            "Rapido e preciso"
        } else {
            ""
        };
        out.push(ProviderModel {
            id: id.to_string(),
            label: label.to_string(),
            base_label,
            effort,
            tier: tier.to_string(),
        });
    }
    out
}

fn resolve_cli_binary(provider: CliProvider) -> Option<PathBuf> {
    let name = provider.binary_name();
    if let Ok(p) = which::which(name) {
        return Some(p);
    }

    // Fallback search in common user PATH locations (GUI desktop launchers often omit ~/.local/bin)
    let mut extra_dirs: Vec<PathBuf> = Vec::new();
    if let Ok(home) = std::env::var("HOME").or_else(|_| std::env::var("USERPROFILE")) {
        let h = PathBuf::from(&home);
        extra_dirs.push(h.join(".local").join("bin"));
        extra_dirs.push(h.join(".cargo").join("bin"));
        extra_dirs.push(h.join(".local").join("share").join("mise").join("shims"));
        extra_dirs.push(h.join(".npm-global").join("bin"));
        #[cfg(target_os = "windows")]
        {
            if let Ok(appdata) = std::env::var("APPDATA") {
                extra_dirs.push(PathBuf::from(appdata).join("npm"));
            }
            if let Ok(local) = std::env::var("LOCALAPPDATA") {
                extra_dirs.push(PathBuf::from(local).join("Programs"));
            }
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        extra_dirs.push(PathBuf::from("/opt/homebrew/bin"));
        extra_dirs.push(PathBuf::from("/usr/local/bin"));
    }

    let candidates: &[&str] = if cfg!(target_os = "windows") {
        &[".exe", ".cmd", ".bat", ""]
    } else {
        &[""]
    };

    for dir in extra_dirs {
        for ext in candidates {
            let full = dir.join(format!("{name}{ext}"));
            if full.is_file() {
                return Some(full);
            }
        }
    }
    None
}

fn build_http_client(timeout_secs: u64) -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(timeout_secs))
        .build()
        .map_err(|e| format!("Errore inizializzazione client HTTP: {e}"))
}

fn validate_url(url: &str, allow_http_remote: bool) -> Result<String, String> {
    let trimmed = url.trim().trim_end_matches('/');
    if trimmed.starts_with("https://") {
        return Ok(trimmed.to_string());
    }
    if trimmed.starts_with("http://127.0.0.1")
        || trimmed.starts_with("http://localhost")
        || trimmed.starts_with("http://[::1]")
    {
        return Ok(trimmed.to_string());
    }
    if allow_http_remote && trimmed.starts_with("http://") {
        return Ok(trimmed.to_string());
    }
    Err("URL non valido: usa http://127.0.0.1, http://localhost oppure https://.".to_string())
}

fn parse_data_url(data_url: &str) -> Result<(String, String, Vec<u8>), String> {
    let Some(rest) = data_url.strip_prefix("data:") else {
        return Err("Formato immagine non valido (usa PNG, JPG o WEBP).".to_string());
    };
    let Some((meta, b64)) = rest.split_once(";base64,") else {
        return Err("Formato immagine non valido (base64 mancante).".to_string());
    };
    let mime = match meta.to_ascii_lowercase().as_str() {
        "image/png" => ("image/png", "png"),
        "image/jpeg" | "image/jpg" => ("image/jpeg", "jpg"),
        "image/webp" => ("image/webp", "webp"),
        _ => return Err("Formato immagine non supportato (usa PNG, JPG o WEBP).".to_string()),
    };
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(b64.trim())
        .map_err(|_| "Immagine base64 corrotta.".to_string())?;
    if bytes.len() > 12 * 1024 * 1024 {
        return Err("Immagine troppo grande (max 12 MB).".to_string());
    }
    Ok((mime.0.to_string(), mime.1.to_string(), bytes))
}

#[tauri::command]
pub fn read_app_store(app: AppHandle, key: String) -> Result<Option<String>, String> {
    if !is_allowed_store_key(&key) {
        return Err(format!("Chiave archivio non consentita: {key}"));
    }
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Impossibile risolvere app_data_dir: {e}"))?;
    let path = dir.join(format!("{key}.json"));
    if !path.exists() {
        return Ok(None);
    }
    let content =
        std::fs::read_to_string(&path).map_err(|e| format!("Errore lettura archivio: {e}"))?;
    Ok(Some(content))
}

#[tauri::command]
pub fn write_app_store(app: AppHandle, key: String, content: String) -> Result<(), String> {
    if !is_allowed_store_key(&key) {
        return Err(format!("Chiave archivio non consentita: {key}"));
    }
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Impossibile risolvere app_data_dir: {e}"))?;
    std::fs::create_dir_all(&dir).map_err(|e| format!("Errore creazione app_data_dir: {e}"))?;
    let target = dir.join(format!("{key}.json"));
    let tmp = dir.join(format!("{key}.json.tmp"));
    std::fs::write(&tmp, content.as_bytes())
        .map_err(|e| format!("Errore scrittura temporanea: {e}"))?;
    std::fs::rename(&tmp, &target).map_err(|e| format!("Errore salvataggio atomico: {e}"))?;
    Ok(())
}

#[tauri::command]
pub fn save_temp_image(app: AppHandle, data_url: String) -> Result<String, String> {
    let (_mime, ext, bytes) = parse_data_url(&data_url)?;
    let cache_dir = app
        .path()
        .app_cache_dir()
        .map_err(|e| format!("Impossibile risolvere app_cache_dir: {e}"))?
        .join("paper-uploads");
    std::fs::create_dir_all(&cache_dir)
        .map_err(|e| format!("Errore creazione cartella cache: {e}"))?;

    // Prune files older than 24h or beyond 25 newest
    if let Ok(entries) = std::fs::read_dir(&cache_dir) {
        let mut files: Vec<(PathBuf, SystemTime)> = entries
            .flatten()
            .filter_map(|e| {
                let meta = e.metadata().ok()?;
                if meta.is_file() {
                    let mtime = meta.modified().unwrap_or(UNIX_EPOCH);
                    Some((e.path(), mtime))
                } else {
                    None
                }
            })
            .collect();
        files.sort_by(|a, b| b.1.cmp(&a.1));
        let now = SystemTime::now();
        for (idx, (path, mtime)) in files.into_iter().enumerate() {
            let age = now.duration_since(mtime).unwrap_or_default();
            if idx >= 25 || age > Duration::from_secs(24 * 3600) {
                let _ = std::fs::remove_file(path);
            }
        }
    }

    let ts = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis();
    let filename = format!("foglio-{ts}.{ext}");
    let full = cache_dir.join(filename);
    std::fs::write(&full, &bytes).map_err(|e| format!("Errore salvataggio immagine: {e}"))?;
    Ok(full.to_string_lossy().to_string())
}

#[tauri::command]
pub async fn detect_ai_providers(
    ollama_url: Option<String>,
    lmstudio_url: Option<String>,
) -> Result<Vec<DetectedProvider>, String> {
    let mut out = Vec::new();
    let cli_providers = [
        CliProvider::Agy,
        CliProvider::Claude,
        CliProvider::Codex,
        CliProvider::OpenCode,
        CliProvider::Gemini,
    ];
    for p in cli_providers {
        let resolved = resolve_cli_binary(p);
        let available = resolved.is_some();
        let bin_str = resolved.as_ref().map(|b| b.to_string_lossy().to_string());
        out.push(DetectedProvider {
            id: p.id().to_string(),
            label: p.label().to_string(),
            category: "cli".to_string(),
            available,
            desktop_only: true,
            detail: if available {
                format!("Rilevato in {}", bin_str.as_deref().unwrap_or(p.id()))
            } else {
                format!("CLI `{}` non trovata nel PATH", p.binary_name())
            },
            bin_path: bin_str,
            models_count: None,
        });
    }

    let client = reqwest::Client::builder()
        .timeout(Duration::from_millis(1500))
        .build()
        .ok();

    let o_url = ollama_url
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| "http://127.0.0.1:11434".to_string());
    let mut ollama_ok = false;
    let mut ollama_count = None;
    if let (Some(c), Ok(base)) = (&client, validate_url(&o_url, false)) {
        if let Ok(res) = c.get(format!("{base}/api/tags")).send().await {
            if res.status().is_success() {
                ollama_ok = true;
                if let Ok(val) = res.json::<Value>().await {
                    ollama_count = val
                        .get("models")
                        .and_then(|v| v.as_array())
                        .map(|a| a.len());
                }
            }
        }
    }
    out.push(DetectedProvider {
        id: "ollama".to_string(),
        label: "Ollama (100% Locale)".to_string(),
        category: "local_server".to_string(),
        available: ollama_ok,
        desktop_only: false,
        detail: if ollama_ok {
            format!(
                "Attivo su {o_url} ({} modelli)",
                ollama_count.unwrap_or(0)
            )
        } else {
            format!("Non attivo su {o_url} — avvia Ollama per usare modelli 100% offline")
        },
        bin_path: None,
        models_count: ollama_count,
    });

    let l_url = lmstudio_url
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| "http://127.0.0.1:1234/v1".to_string());
    let mut lm_ok = false;
    let mut lm_count = None;
    if let (Some(c), Ok(base)) = (&client, validate_url(&l_url, false)) {
        if let Ok(res) = c.get(format!("{base}/models")).send().await {
            if res.status().is_success() {
                lm_ok = true;
                if let Ok(val) = res.json::<Value>().await {
                    lm_count = val
                        .get("data")
                        .and_then(|v| v.as_array())
                        .map(|a| a.len());
                }
            }
        }
    }
    out.push(DetectedProvider {
        id: "lmstudio".to_string(),
        label: "LM Studio / llama.cpp (100% Locale)".to_string(),
        category: "local_server".to_string(),
        available: lm_ok,
        desktop_only: false,
        detail: if lm_ok {
            format!("Attivo su {l_url} ({} modelli)", lm_count.unwrap_or(0))
        } else {
            format!("Non attivo su {l_url} — avvia il server locale in LM Studio o llama-server")
        },
        bin_path: None,
        models_count: lm_count,
    });

    Ok(out)
}

#[tauri::command]
pub async fn fetch_provider_models(
    provider: String,
    ollama_url: Option<String>,
    lmstudio_url: Option<String>,
) -> Result<ProviderModelsResult, String> {
    if provider == "agy" {
        if let Some(bin) = resolve_cli_binary(CliProvider::Agy) {
            let mut cmd = Command::new(bin);
            cmd.arg("models")
                .stdin(Stdio::null())
                .stdout(Stdio::piped())
                .stderr(Stdio::piped());
            #[cfg(target_os = "windows")]
            cmd.creation_flags(CREATE_NO_WINDOW);

            if let Ok(Ok(output)) =
                tokio::time::timeout(Duration::from_secs(12), cmd.output()).await
            {
                let raw = String::from_utf8_lossy(&output.stdout);
                let parsed = parse_agy_models_output(&raw);
                if !parsed.is_empty() {
                    let default_id = parsed
                        .iter()
                        .find(|m| m.id == "gemini-4-neon-medium")
                        .map(|m| m.id.clone())
                        .unwrap_or_else(|| parsed[0].id.clone());
                    return Ok(ProviderModelsResult {
                        live: true,
                        default_model_id: default_id,
                        models: parsed,
                    });
                }
            }
        }
        return Ok(ProviderModelsResult {
            live: false,
            default_model_id: "default".to_string(),
            models: vec![ProviderModel {
                id: "default".to_string(),
                label: "Default agy".to_string(),
                base_label: "Default agy".to_string(),
                effort: None,
                tier: "Modello configurato nella CLI agy".to_string(),
            }],
        });
    }

    if provider == "ollama" {
        let base = validate_url(
            ollama_url.as_deref().unwrap_or("http://127.0.0.1:11434"),
            false,
        )?;
        let client = build_http_client(4)?;
        let res = client
            .get(format!("{base}/api/tags"))
            .send()
            .await
            .map_err(|e| format!("Ollama non raggiungibile: {e}"))?;
        let val: Value = res.json().await.map_err(|e| format!("Risposta Ollama non valida: {e}"))?;
        let mut models = Vec::new();
        if let Some(arr) = val.get("models").and_then(|v| v.as_array()) {
            for item in arr {
                if let Some(name) = item.get("name").and_then(|v| v.as_str()) {
                    models.push(ProviderModel {
                        id: name.to_string(),
                        label: name.to_string(),
                        base_label: name.to_string(),
                        effort: None,
                        tier: "Ollama 100% locale".to_string(),
                    });
                }
            }
        }
        if !models.is_empty() {
            return Ok(ProviderModelsResult {
                live: true,
                default_model_id: models[0].id.clone(),
                models,
            });
        }
    }

    if provider == "lmstudio" {
        let base = validate_url(
            lmstudio_url.as_deref().unwrap_or("http://127.0.0.1:1234/v1"),
            false,
        )?;
        let client = build_http_client(4)?;
        let res = client
            .get(format!("{base}/models"))
            .send()
            .await
            .map_err(|e| format!("Server locale non raggiungibile: {e}"))?;
        let val: Value = res.json().await.map_err(|e| format!("Risposta modelli non valida: {e}"))?;
        let mut models = Vec::new();
        if let Some(arr) = val.get("data").and_then(|v| v.as_array()) {
            for item in arr {
                if let Some(id) = item.get("id").and_then(|v| v.as_str()) {
                    models.push(ProviderModel {
                        id: id.to_string(),
                        label: id.to_string(),
                        base_label: id.to_string(),
                        effort: None,
                        tier: "Server locale OpenAI-compatibile".to_string(),
                    });
                }
            }
        }
        if !models.is_empty() {
            return Ok(ProviderModelsResult {
                live: true,
                default_model_id: models[0].id.clone(),
                models,
            });
        }
    }

    Ok(ProviderModelsResult {
        live: false,
        default_model_id: "default".to_string(),
        models: vec![],
    })
}

async fn run_cli_process(
    bin: PathBuf,
    args: Vec<String>,
    stdin_payload: Option<String>,
    timeout_secs: u64,
) -> Result<(bool, String, String), String> {
    let mut cmd = Command::new(&bin);
    cmd.args(&args)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);
    if stdin_payload.is_some() {
        cmd.stdin(Stdio::piped());
    } else {
        cmd.stdin(Stdio::null());
    }
    #[cfg(target_os = "windows")]
    cmd.creation_flags(CREATE_NO_WINDOW);

    let mut child = cmd
        .spawn()
        .map_err(|e| format!("Impossibile avviare {}: {e}", bin.display()))?;

    if let Some(payload) = stdin_payload {
        if let Some(mut stdin) = child.stdin.take() {
            let _ = stdin.write_all(payload.as_bytes()).await;
            let _ = stdin.shutdown().await;
        }
    }

    match tokio::time::timeout(Duration::from_secs(timeout_secs), child.wait_with_output()).await {
        Ok(Ok(output)) => {
            let stdout = strip_ansi(&String::from_utf8_lossy(&output.stdout))
                .trim()
                .to_string();
            let stderr = strip_ansi(&String::from_utf8_lossy(&output.stderr))
                .trim()
                .to_string();
            Ok((output.status.success(), stdout, stderr))
        }
        Ok(Err(e)) => Err(format!("Errore durante l'esecuzione CLI: {e}")),
        Err(_) => Err(format!(
            "Timeout ({timeout_secs}s). Prova un modello più veloce o copia il prompt."
        )),
    }
}

#[tauri::command]
pub async fn run_ai_prompt(
    app: AppHandle,
    request: AiPromptRequest,
) -> Result<AiPromptResponse, String> {
    let started = Instant::now();
    let timeout_secs = request.timeout_secs.unwrap_or(180).clamp(15, 360);

    // 1. Whitelisted local CLI coding agents
    if let Some(cli) = CliProvider::from_id(&request.provider) {
        let Some(bin) = resolve_cli_binary(cli) else {
            return Ok(AiPromptResponse {
                ok: false,
                response: None,
                error: Some(format!(
                    "CLI `{}` non trovata nel PATH. Installala oppure seleziona un altro provider (es. Ollama o Modalità Offline).",
                    cli.binary_name()
                )),
                elapsed_ms: started.elapsed().as_millis() as u64,
            });
        };

        let use_model = !request.model.trim().is_empty() && request.model != "default";
        let (args, stdin_data, codex_out_file): (Vec<String>, Option<String>, Option<PathBuf>) =
            match cli {
                CliProvider::Agy => {
                    let mut a = vec![
                        "--output-format".to_string(),
                        "text".to_string(),
                        "--print-timeout".to_string(),
                        format!("{timeout_secs}s"),
                    ];
                    if use_model {
                        a.push("--model".to_string());
                        a.push(request.model.clone());
                    }
                    a.push(format!("--print={}", request.prompt));
                    (a, None, None)
                }
                CliProvider::Claude => {
                    let mut a = vec![
                        "-p".to_string(),
                        "--output-format".to_string(),
                        "text".to_string(),
                    ];
                    if use_model {
                        a.push("--model".to_string());
                        a.push(request.model.clone());
                    }
                    (a, Some(request.prompt.clone()), None)
                }
                CliProvider::Codex => {
                    let cache = app
                        .path()
                        .app_cache_dir()
                        .unwrap_or_else(|_| std::env::temp_dir());
                    let _ = std::fs::create_dir_all(&cache);
                    let ts = SystemTime::now()
                        .duration_since(UNIX_EPOCH)
                        .unwrap_or_default()
                        .as_millis();
                    let out_path = cache.join(format!("codex-out-{ts}.txt"));
                    let mut a = vec![
                        "exec".to_string(),
                        "--ephemeral".to_string(),
                        "--skip-git-repo-check".to_string(),
                        "-o".to_string(),
                        out_path.to_string_lossy().to_string(),
                    ];
                    if use_model {
                        a.push("-m".to_string());
                        a.push(request.model.clone());
                    }
                    a.push("-".to_string());
                    (a, Some(request.prompt.clone()), Some(out_path))
                }
                CliProvider::OpenCode => {
                    let mut a = vec![
                        "run".to_string(),
                        "--archived".to_string(),
                        "--format".to_string(),
                        "default".to_string(),
                    ];
                    if use_model {
                        a.push("--model".to_string());
                        a.push(request.model.clone());
                    }
                    a.push(request.prompt.clone());
                    (a, None, None)
                }
                CliProvider::Gemini => {
                    let mut a = vec!["-p".to_string(), "".to_string()];
                    if use_model {
                        a.push("-m".to_string());
                        a.push(request.model.clone());
                    }
                    (a, Some(request.prompt.clone()), None)
                }
            };

        let exec_res = run_cli_process(bin, args, stdin_data, timeout_secs).await;
        let codex_text = codex_out_file.as_ref().and_then(|p| {
            let txt = std::fs::read_to_string(p).ok();
            let _ = std::fs::remove_file(p);
            txt.map(|s| strip_ansi(&s).trim().to_string())
                .filter(|s| !s.is_empty())
        });

        let elapsed_ms = started.elapsed().as_millis() as u64;
        return match exec_res {
            Ok((success, stdout, stderr)) => {
                let final_out = codex_text.unwrap_or(stdout);
                if success && !final_out.is_empty() {
                    Ok(AiPromptResponse {
                        ok: true,
                        response: Some(final_out),
                        error: None,
                        elapsed_ms,
                    })
                } else {
                    Ok(AiPromptResponse {
                        ok: false,
                        response: None,
                        error: Some(if !stderr.is_empty() {
                            stderr
                        } else {
                            format!(
                                "{} non ha restituito output. Verifica login/configurazione della CLI.",
                                cli.label()
                            )
                        }),
                        elapsed_ms,
                    })
                }
            }
            Err(err) => Ok(AiPromptResponse {
                ok: false,
                response: None,
                error: Some(err),
                elapsed_ms,
            }),
        };
    }

    // 2. Local Offline LLM Servers (Ollama & LM Studio / llama.cpp) — CORS-free via Rust!
    let client = build_http_client(timeout_secs)?;

    if request.provider == "ollama" {
        let base = validate_url(
            request
                .ollama_url
                .as_deref()
                .unwrap_or("http://127.0.0.1:11434"),
            false,
        )?;
        let mut msg = json!({
            "role": "user",
            "content": request.prompt,
        });
        if let Some(ref data_url) = request.image_data_url {
            if let Ok((_mime, _ext, bytes)) = parse_data_url(data_url) {
                let b64 = base64::engine::general_purpose::STANDARD.encode(bytes);
                msg["images"] = json!([b64]);
            }
        }
        let body = json!({
            "model": request.model,
            "stream": false,
            "messages": [msg],
        });
        let res = client
            .post(format!("{base}/api/chat"))
            .json(&body)
            .send()
            .await
            .map_err(|e| format!("Errore connessione Ollama: {e}"))?;
        let status = res.status();
        let val: Value = res
            .json()
            .await
            .map_err(|e| format!("Risposta Ollama non valida: {e}"))?;
        let elapsed_ms = started.elapsed().as_millis() as u64;
        if !status.is_success() {
            return Ok(AiPromptResponse {
                ok: false,
                response: None,
                error: Some(
                    val.get("error")
                        .and_then(|v| v.as_str())
                        .unwrap_or("Errore Ollama")
                        .to_string(),
                ),
                elapsed_ms,
            });
        }
        let text = val
            .get("message")
            .and_then(|m| m.get("content"))
            .and_then(|c| c.as_str())
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty());
        return Ok(AiPromptResponse {
            ok: text.is_some(),
            response: text,
            error: None,
            elapsed_ms,
        });
    }

    if request.provider == "lmstudio" || request.provider == "openai_compatible" {
        let is_local = request.provider == "lmstudio";
        let raw_url = if is_local {
            request
                .lmstudio_url
                .as_deref()
                .unwrap_or("http://127.0.0.1:1234/v1")
        } else {
            request
                .openai_base_url
                .as_deref()
                .unwrap_or("https://api.openai.com/v1")
        };
        let base = validate_url(raw_url, false)?;

        let content = if let Some(ref data_url) = request.image_data_url {
            json!([
                { "type": "text", "text": request.prompt },
                { "type": "image_url", "image_url": { "url": data_url } }
            ])
        } else {
            json!(request.prompt)
        };

        let mut req_builder = client
            .post(format!("{base}/chat/completions"))
            .json(&json!({
                "model": request.model,
                "messages": [{ "role": "user", "content": content }],
            }));
        if !is_local {
            if let Some(ref key) = request.openai_api_key {
                if !key.trim().is_empty() {
                    req_builder = req_builder.bearer_auth(key.trim());
                }
            }
        }
        let res = req_builder
            .send()
            .await
            .map_err(|e| format!("Errore connessione endpoint OpenAI-compatibile: {e}"))?;
        let status = res.status();
        let val: Value = res
            .json()
            .await
            .map_err(|e| format!("Risposta JSON non valida: {e}"))?;
        let elapsed_ms = started.elapsed().as_millis() as u64;
        if !status.is_success() {
            let err_msg = val
                .get("error")
                .and_then(|e| e.get("message"))
                .and_then(|m| m.as_str())
                .map(|s| s.to_string())
                .unwrap_or_else(|| format!("HTTP {status}"));
            return Ok(AiPromptResponse {
                ok: false,
                response: None,
                error: Some(err_msg),
                elapsed_ms,
            });
        }
        let text = val
            .get("choices")
            .and_then(|c| c.as_array())
            .and_then(|a| a.first())
            .and_then(|c| c.get("message"))
            .and_then(|m| m.get("content"))
            .and_then(|s| s.as_str())
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty());
        return Ok(AiPromptResponse {
            ok: text.is_some(),
            response: text,
            error: None,
            elapsed_ms,
        });
    }

    // 3. Optional BYOK Gemini API
    if request.provider == "gemini_api" {
        let key = request
            .gemini_api_key
            .as_deref()
            .unwrap_or("")
            .trim()
            .to_string();
        if key.is_empty() {
            return Ok(AiPromptResponse {
                ok: false,
                response: None,
                error: Some("Inserisci la tua Gemini API Key nelle impostazioni Tutor AI.".to_string()),
                elapsed_ms: started.elapsed().as_millis() as u64,
            });
        }
        let mut parts = vec![json!({ "text": request.prompt })];
        if let Some(ref data_url) = request.image_data_url {
            if let Ok((mime, _ext, bytes)) = parse_data_url(data_url) {
                let b64 = base64::engine::general_purpose::STANDARD.encode(bytes);
                parts.push(json!({
                    "inline_data": {
                        "mime_type": mime,
                        "data": b64
                    }
                }));
            }
        }
        let model_clean = request
            .model
            .chars()
            .filter(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_'))
            .collect::<String>();
        let url = format!(
            "https://generativelanguage.googleapis.com/v1beta/models/{model_clean}:generateContent?key={key}"
        );
        let res = client
            .post(&url)
            .json(&json!({ "contents": [{ "parts": parts }] }))
            .send()
            .await
            .map_err(|e| format!("Errore connessione Gemini API: {e}"))?;
        let status = res.status();
        let val: Value = res
            .json()
            .await
            .map_err(|e| format!("Risposta Gemini API non valida: {e}"))?;
        let elapsed_ms = started.elapsed().as_millis() as u64;
        if !status.is_success() {
            let err_msg = val
                .get("error")
                .and_then(|e| e.get("message"))
                .and_then(|m| m.as_str())
                .map(|s| s.to_string())
                .unwrap_or_else(|| format!("Gemini API HTTP {status}"));
            return Ok(AiPromptResponse {
                ok: false,
                response: None,
                error: Some(err_msg),
                elapsed_ms,
            });
        }
        let text = val
            .get("candidates")
            .and_then(|c| c.as_array())
            .and_then(|a| a.first())
            .and_then(|c| c.get("content"))
            .and_then(|c| c.get("parts"))
            .and_then(|p| p.as_array())
            .map(|arr| {
                arr.iter()
                    .filter_map(|p| p.get("text").and_then(|t| t.as_str()))
                    .collect::<Vec<_>>()
                    .join("\n")
                    .trim()
                    .to_string()
            })
            .filter(|s| !s.is_empty());
        return Ok(AiPromptResponse {
            ok: text.is_some(),
            response: text,
            error: None,
            elapsed_ms,
        });
    }

    Ok(AiPromptResponse {
        ok: false,
        response: None,
        error: Some(format!("Provider AI non supportato: {}", request.provider)),
        elapsed_ms: started.elapsed().as_millis() as u64,
    })
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GitHubReleaseCheck {
    pub has_update: bool,
    pub latest_version: String,
    pub release_url: String,
    pub notes: String,
}

pub fn is_newer_semver(candidate: &str, current: &str) -> bool {
    let parse = |s: &str| -> (u64, u64, u64) {
        let clean = s.trim().trim_start_matches('v').split('-').next().unwrap_or("");
        let mut parts = clean.split('.').map(|p| p.parse::<u64>().unwrap_or(0));
        (
            parts.next().unwrap_or(0),
            parts.next().unwrap_or(0),
            parts.next().unwrap_or(0),
        )
    };
    parse(candidate) > parse(current)
}

#[tauri::command]
pub async fn check_github_latest_release(
    current_version: String,
) -> Result<GitHubReleaseCheck, String> {
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(6))
        .user_agent(format!("UNINA-BDD-Suite/{current_version}"))
        .build()
        .map_err(|e| format!("Errore HTTP client: {e}"))?;
    let res = client
        .get("https://api.github.com/repos/Carloj005/UNINA-INFORMATICA-BDD-Suite/releases/latest")
        .header("Accept", "application/vnd.github+json")
        .send()
        .await
        .map_err(|e| format!("Impossibile contattare GitHub Releases: {e}"))?;
    if !res.status().is_success() {
        return Err(format!("GitHub API HTTP {}", res.status()));
    }
    let val: Value = res
        .json()
        .await
        .map_err(|e| format!("Risposta GitHub non valida: {e}"))?;
    let tag = val
        .get("tag_name")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .trim();
    let latest_version = tag.trim_start_matches('v').to_string();
    let release_url = val
        .get("html_url")
        .and_then(|v| v.as_str())
        .unwrap_or("https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite/releases")
        .to_string();
    let notes = val
        .get("body")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .chars()
        .take(500)
        .collect();
    Ok(GitHubReleaseCheck {
        has_update: !latest_version.is_empty() && is_newer_semver(&latest_version, &current_version),
        latest_version,
        release_url,
        notes,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn store_key_whitelist_blocks_traversal() {
        assert!(is_allowed_store_key("progress"));
        assert!(is_allowed_store_key("coach-data"));
        assert!(is_allowed_store_key("ai-settings"));
        assert!(!is_allowed_store_key("../etc/passwd"));
        assert!(!is_allowed_store_key("secret"));
    }

    #[test]
    fn strip_ansi_cleans_escape_sequences() {
        let raw = "\x1b[32mgemini-4-neon-medium\x1b[0m  Gemini Neon (Medium)\r\n";
        let clean = strip_ansi(raw);
        assert!(clean.contains("gemini-4-neon-medium"));
        assert!(!clean.contains('\x1b'));
    }

    #[test]
    fn parse_agy_models_splits_effort_and_tier() {
        let sample = "ID  LABEL\ngemini-4-neon-medium  Gemini Neon (Medium)\ngemini-4-carbon-high  Gemini Carbon (High)\nclaude-opus-4-5  Claude Opus 4.5\n";
        let parsed = parse_agy_models_output(sample);
        assert_eq!(parsed.len(), 3);
        assert_eq!(parsed[0].id, "gemini-4-neon-medium");
        assert_eq!(parsed[0].base_label, "Gemini Neon");
        assert_eq!(parsed[0].effort.as_deref(), Some("Medium"));
        assert!(parsed[0].tier.contains("Consigliato"));
        assert_eq!(parsed[2].effort, None);
    }

    #[test]
    fn validate_url_blocks_remote_plaintext_http() {
        assert!(validate_url("http://127.0.0.1:11434/", false).is_ok());
        assert!(validate_url("http://localhost:1234/v1", false).is_ok());
        assert!(validate_url("https://api.openai.com/v1", false).is_ok());
        assert!(validate_url("http://evil.example.com/v1", false).is_err());
    }

    #[test]
    fn cli_provider_rejects_arbitrary_commands() {
        assert_eq!(CliProvider::from_id("agy"), Some(CliProvider::Agy));
        assert_eq!(CliProvider::from_id("claude"), Some(CliProvider::Claude));
        assert_eq!(CliProvider::from_id("codex"), Some(CliProvider::Codex));
        assert_eq!(CliProvider::from_id("opencode"), Some(CliProvider::OpenCode));
        assert_eq!(CliProvider::from_id("gemini"), Some(CliProvider::Gemini));
        assert_eq!(CliProvider::from_id("sh"), None);
        assert_eq!(CliProvider::from_id("bash -c id"), None);
    }

    #[test]
    fn semver_comparison_detects_newer_releases() {
        assert!(is_newer_semver("v1.0.1", "1.0.0"));
        assert!(is_newer_semver("1.2.0", "1.0.9"));
        assert!(is_newer_semver("2.0.0", "1.9.9"));
        assert!(!is_newer_semver("1.0.1", "1.0.1"));
        assert!(!is_newer_semver("1.0.0", "1.0.1"));
    }
}
