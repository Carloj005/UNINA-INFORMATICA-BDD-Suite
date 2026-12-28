// Unified Multi-Agent & 100% Local AI Provider Bridge
// Supports:
// - Offline Deterministic Mode (default, zero AI)
// - Desktop Coding Agent CLIs via Tauri v2 Rust backend: agy, claude, codex, opencode, gemini
// - 100% Local Offline LLM Servers: Ollama (:11434), LM Studio / llama.cpp (:1234/v1)
// - Optional BYOK Cloud: Gemini API Key (Google AI Studio) & OpenAI-compatible endpoints

import type { AiProviderId, AiSettings, AgyModelInfo, DetectedProvider, TutorStatus } from '../types';
import { isTauriRuntime, readStore, writeStore } from './storageAdapter.mjs';

const DEFAULT_SETTINGS: AiSettings = {
  provider: 'offline',
  model: 'default',
  ollamaUrl: 'http://127.0.0.1:11434',
  lmstudioUrl: 'http://127.0.0.1:1234/v1',
  geminiApiKey: '',
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiApiKey: '',
};

const PROVIDER_LABELS: Record<AiProviderId, string> = {
  offline: 'Modalità Offline (Solo Compilatori + Copia Prompt)',
  agy: 'Antigravity CLI (agy)',
  claude: 'Claude Code CLI (claude)',
  codex: 'OpenAI Codex CLI (codex)',
  opencode: 'OpenCode CLI (opencode)',
  gemini: 'Gemini CLI (gemini)',
  ollama: 'Ollama (100% Locale)',
  lmstudio: 'LM Studio / llama.cpp (100% Locale)',
  gemini_api: 'Gemini API Key (BYOK)',
  openai_compatible: 'OpenAI-Compatible API (BYOK)',
};

const STATIC_MODEL_CATALOG: Record<AiProviderId, AgyModelInfo[]> = {
  offline: [{ id: 'offline', label: 'Offline (nessun modello AI)', baseLabel: 'Offline', effort: null, tier: '100% deterministico' }],
  agy: [{ id: 'default', label: 'Default agy', baseLabel: 'Default agy', effort: null, tier: 'Usa modello CLI configurato' }],
  claude: [
    { id: 'default', label: 'Default Claude Code', baseLabel: 'Default Claude Code', effort: null, tier: 'Configurazione locale' },
    { id: 'claude-sonnet-4-5', label: 'Claude Sonnet 4.5', baseLabel: 'Claude Sonnet 4.5', effort: null, tier: 'Rapido e preciso' },
    { id: 'claude-opus-4-1', label: 'Claude Opus 4.1', baseLabel: 'Claude Opus 4.1', effort: null, tier: 'Ragionamento profondo' },
  ],
  codex: [
    { id: 'default', label: 'Default Codex CLI', baseLabel: 'Default Codex CLI', effort: null, tier: 'Configurazione locale' },
    { id: 'gpt-5-codex', label: 'GPT-5 Codex', baseLabel: 'GPT-5 Codex', effort: null, tier: 'Consigliato su Codex' },
    { id: 'o4-mini', label: 'o4-mini', baseLabel: 'o4-mini', effort: null, tier: 'Veloce' },
  ],
  opencode: [
    { id: 'default', label: 'Default OpenCode', baseLabel: 'Default OpenCode', effort: null, tier: 'Modello configurato in OpenCode' },
  ],
  gemini: [
    { id: 'default', label: 'Default Gemini CLI', baseLabel: 'Default Gemini CLI', effort: null, tier: 'Configurazione locale' },
    { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', baseLabel: 'Gemini 2.5 Pro', effort: null, tier: 'Prove complete e correzioni' },
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', baseLabel: 'Gemini 2.5 Flash', effort: null, tier: 'Veloce per drill e chat' },
  ],
  ollama: [
    { id: 'qwen2.5-coder:7b', label: 'qwen2.5-coder:7b', baseLabel: 'qwen2.5-coder:7b', effort: null, tier: 'Ottimo offline 8 GB RAM' },
    { id: 'llama3.1:8b', label: 'llama3.1:8b', baseLabel: 'llama3.1:8b', effort: null, tier: 'Bilanciato locale' },
  ],
  lmstudio: [
    { id: 'local-model', label: 'Modello attivo in LM Studio', baseLabel: 'Modello attivo in LM Studio', effort: null, tier: 'Server locale OpenAI-compatibile' },
  ],
  gemini_api: [
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', baseLabel: 'Gemini 2.5 Flash', effort: null, tier: 'Veloce (free tier Google AI Studio)' },
    { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', baseLabel: 'Gemini 2.5 Pro', effort: null, tier: 'Massima precisione' },
  ],
  openai_compatible: [
    { id: 'gpt-4.1-mini', label: 'gpt-4.1-mini', baseLabel: 'gpt-4.1-mini', effort: null, tier: 'Veloce ed economico' },
    { id: 'gpt-4.1', label: 'gpt-4.1', baseLabel: 'gpt-4.1', effort: null, tier: 'Alta precisione' },
  ],
};

let cachedDetection: DetectedProvider[] | null = null;
let cachedModelsByProvider = new Map<string, { live: boolean; defaultModelId: string; models: AgyModelInfo[]; ts: number }>();

async function invokeTauri<T>(cmd: string, args: Record<string, unknown> = {}): Promise<T> {
  const mod = await import('@tauri-apps/api/core');
  return mod.invoke<T>(cmd, args);
}

export function getAiSettings(): AiSettings {
  const raw = readStore('ai-settings', DEFAULT_SETTINGS) as Partial<AiSettings>;
  return { ...DEFAULT_SETTINGS, ...raw };
}

export function saveAiSettings(patch: Partial<AiSettings>): AiSettings {
  const cur = getAiSettings();
  const next: AiSettings = { ...cur, ...patch };
  if (patch.provider && patch.provider !== cur.provider && patch.model === undefined) {
    const fallback = STATIC_MODEL_CATALOG[patch.provider]?.[0]?.id || 'default';
    next.model = fallback;
  }
  writeStore('ai-settings', next);
  return next;
}

export function getProviderLabel(id: AiProviderId): string {
  return PROVIDER_LABELS[id] || id;
}

function splitModelLabel(label: string): { baseLabel: string; effort: string | null } {
  const m = String(label || '').trim().match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if (!m) return { baseLabel: String(label || '').trim(), effort: null };
  return { baseLabel: m[1].trim(), effort: m[2].trim() };
}

async function probeLocalHttp(url: string, timeoutMs = 1500): Promise<{ ok: boolean; json?: Record<string, unknown> }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return { ok: false };
    const json = (await res.json()) as Record<string, unknown>;
    return { ok: true, json };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

export async function detectAiProviders(force = false): Promise<DetectedProvider[]> {
  if (!force && cachedDetection) return cachedDetection;
  const settings = getAiSettings();
  const isDesktop = isTauriRuntime();

  if (isDesktop) {
    try {
      const native = await invokeTauri<DetectedProvider[]>('detect_ai_providers', {
        ollamaUrl: settings.ollamaUrl,
        lmstudioUrl: settings.lmstudioUrl,
      });
      const enriched: DetectedProvider[] = [
        {
          id: 'offline',
          label: PROVIDER_LABELS.offline,
          category: 'offline',
          available: true,
          desktopOnly: false,
          detail: 'Compilatori SQLite/AR/PLSQL e Linter sempre attivi offline',
        },
        ...native,
        {
          id: 'gemini_api',
          label: PROVIDER_LABELS.gemini_api,
          category: 'byok_cloud',
          available: Boolean(settings.geminiApiKey.trim()),
          desktopOnly: false,
          detail: settings.geminiApiKey.trim()
            ? 'Chiave salvata solo localmente'
            : 'Inserisci la tua Gemini API Key per usarlo',
        },
        {
          id: 'openai_compatible',
          label: PROVIDER_LABELS.openai_compatible,
          category: 'byok_cloud',
          available: Boolean(settings.openaiApiKey.trim() && settings.openaiBaseUrl.trim()),
          desktopOnly: false,
          detail: settings.openaiApiKey.trim()
            ? `Endpoint: ${settings.openaiBaseUrl}`
            : 'Inserisci URL + API Key (OpenAI, OpenRouter, Groq, ecc.)',
        },
      ];
      cachedDetection = enriched;
      return enriched;
    } catch {
      /* fallback below */
    }
  }

  // Web / PWA detection (CLIs are Desktop-only; Ollama/LM Studio/BYOK work if configured)
  const cliUnavailable = (id: AiProviderId): DetectedProvider => ({
    id,
    label: PROVIDER_LABELS[id],
    category: 'cli',
    available: false,
    desktopOnly: true,
    detail: 'Disponibile nell\'app Desktop (Windows, macOS, Linux)',
    binPath: null,
  });

  const [ollamaProbe, lmProbe] = await Promise.all([
    probeLocalHttp(`${settings.ollamaUrl.replace(/\/$/, '')}/api/tags`, 1200),
    probeLocalHttp(`${settings.lmstudioUrl.replace(/\/$/, '')}/models`, 1200),
  ]);

  const list: DetectedProvider[] = [
    {
      id: 'offline',
      label: PROVIDER_LABELS.offline,
      category: 'offline',
      available: true,
      desktopOnly: false,
      detail: 'Compilatori locali SQLite WASM + Copia Prompt Grounded',
    },
    cliUnavailable('agy'),
    cliUnavailable('claude'),
    cliUnavailable('codex'),
    cliUnavailable('opencode'),
    cliUnavailable('gemini'),
    {
      id: 'ollama',
      label: PROVIDER_LABELS.ollama,
      category: 'local_server',
      available: ollamaProbe.ok,
      desktopOnly: false,
      detail: ollamaProbe.ok
        ? `Attivo su ${settings.ollamaUrl}`
        : `Non raggiungibile su ${settings.ollamaUrl} (in browser richiede OLLAMA_ORIGINS=*; su App Desktop funziona diretto)`,
    },
    {
      id: 'lmstudio',
      label: PROVIDER_LABELS.lmstudio,
      category: 'local_server',
      available: lmProbe.ok,
      desktopOnly: false,
      detail: lmProbe.ok
        ? `Attivo su ${settings.lmstudioUrl}`
        : `Avvia il server locale in LM Studio o llama-server su ${settings.lmstudioUrl}`,
    },
    {
      id: 'gemini_api',
      label: PROVIDER_LABELS.gemini_api,
      category: 'byok_cloud',
      available: Boolean(settings.geminiApiKey.trim()),
      desktopOnly: false,
      detail: settings.geminiApiKey.trim()
        ? 'Chiave configurata localmente nel browser'
        : 'Funziona anche su Web/Android con chiave Google AI Studio personale',
    },
    {
      id: 'openai_compatible',
      label: PROVIDER_LABELS.openai_compatible,
      category: 'byok_cloud',
      available: Boolean(settings.openaiApiKey.trim() && settings.openaiBaseUrl.trim()),
      desktopOnly: false,
      detail: settings.openaiApiKey.trim()
        ? `Endpoint: ${settings.openaiBaseUrl}`
        : 'Compatibile con OpenAI, Groq, OpenRouter, Mistral, ecc.',
    },
  ];
  cachedDetection = list;
  return list;
}

export async function fetchModelsForProvider(
  provider?: AiProviderId,
  force = false,
): Promise<{ live: boolean; defaultModelId: string; models: AgyModelInfo[] }> {
  const settings = getAiSettings();
  const target = provider || settings.provider;
  const cached = cachedModelsByProvider.get(target);
  if (!force && cached && Date.now() - cached.ts < 2 * 60 * 1000) {
    return { live: cached.live, defaultModelId: cached.defaultModelId, models: cached.models };
  }

  if (isTauriRuntime() && ['agy', 'ollama', 'lmstudio'].includes(target)) {
    try {
      const res = await invokeTauri<{ live: boolean; defaultModelId: string; models: AgyModelInfo[] }>(
        'fetch_provider_models',
        {
          provider: target,
          ollamaUrl: settings.ollamaUrl,
          lmstudioUrl: settings.lmstudioUrl,
        },
      );
      if (res?.models?.length) {
        const normalized = res.models.map((m) => {
          const split = splitModelLabel(m.label);
          return {
            ...m,
            baseLabel: m.baseLabel || split.baseLabel,
            effort: m.effort !== undefined ? m.effort : split.effort,
          };
        });
        const out = {
          live: Boolean(res.live),
          defaultModelId: res.defaultModelId || normalized[0].id,
          models: normalized,
        };
        cachedModelsByProvider.set(target, { ...out, ts: Date.now() });
        return out;
      }
    } catch {
      /* fall through to HTTP / static */
    }
  }

  // Direct browser probe for Ollama / LM Studio
  if (target === 'ollama') {
    const probe = await probeLocalHttp(`${settings.ollamaUrl.replace(/\/$/, '')}/api/tags`, 2500);
    const rawModels = Array.isArray(probe.json?.models) ? (probe.json.models as { name?: string }[]) : [];
    if (rawModels.length > 0) {
      const models: AgyModelInfo[] = rawModels
        .filter((m) => typeof m.name === 'string')
        .map((m) => ({
          id: m.name!,
          label: m.name!,
          baseLabel: m.name!,
          effort: null,
          tier: 'Ollama locale',
        }));
      const out = { live: true, defaultModelId: models[0].id, models };
      cachedModelsByProvider.set(target, { ...out, ts: Date.now() });
      return out;
    }
  }

  if (target === 'lmstudio') {
    const probe = await probeLocalHttp(`${settings.lmstudioUrl.replace(/\/$/, '')}/models`, 2500);
    const rawModels = Array.isArray(probe.json?.data) ? (probe.json.data as { id?: string }[]) : [];
    if (rawModels.length > 0) {
      const models: AgyModelInfo[] = rawModels
        .filter((m) => typeof m.id === 'string')
        .map((m) => ({
          id: m.id!,
          label: m.id!,
          baseLabel: m.id!,
          effort: null,
          tier: 'Server locale',
        }));
      const out = { live: true, defaultModelId: models[0].id, models };
      cachedModelsByProvider.set(target, { ...out, ts: Date.now() });
      return out;
    }
  }

  const staticList = STATIC_MODEL_CATALOG[target] || STATIC_MODEL_CATALOG.offline;
  const out = { live: false, defaultModelId: staticList[0].id, models: staticList };
  cachedModelsByProvider.set(target, { ...out, ts: Date.now() });
  return out;
}

export async function getTutorStatus(force = false): Promise<TutorStatus> {
  const settings = getAiSettings();
  const providers = await detectAiProviders(force);
  const active = providers.find((p) => p.id === settings.provider) || providers[0];
  const modelInfo = await fetchModelsForProvider(settings.provider, force);
  const chosenId = settings.model && settings.model !== 'default' ? settings.model : modelInfo.defaultModelId;
  const chosenObj = modelInfo.models.find((m) => m.id === chosenId);

  return {
    available: settings.provider !== 'offline' && Boolean(active?.available),
    runtime: isTauriRuntime() ? 'desktop' : 'web',
    activeProvider: settings.provider,
    activeProviderLabel: getProviderLabel(settings.provider),
    binPath: active?.binPath || null,
    knowledgeBaseReady: true,
    defaultModelId: chosenId,
    defaultModelLabel: chosenObj ? chosenObj.label : chosenId,
    modelsCount: modelInfo.models.length,
    providers,
  };
}

export async function saveTempPaperImage(dataUrl: string): Promise<string | null> {
  if (!dataUrl) return null;
  if (!/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(dataUrl)) {
    throw new Error('Formato immagine non valido (usa PNG, JPG o WEBP).');
  }
  if (isTauriRuntime()) {
    return invokeTauri<string>('save_temp_image', { dataUrl });
  }
  return null;
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const m = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/i);
  if (!m) return null;
  return { mimeType: m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase(), base64: m[2] };
}

export async function runAiPrompt({
  prompt,
  model,
  imageDataUrl,
  timeoutMs = 180000,
}: {
  prompt: string;
  model?: string;
  imageDataUrl?: string | null;
  timeoutMs?: number;
}): Promise<{
  ok: boolean;
  response?: string;
  error?: string;
  offlineFallback?: boolean;
  modelUsed: { id: string; label: string };
  elapsedMs: number;
}> {
  const settings = getAiSettings();
  const startedAt = Date.now();
  const provider = settings.provider;
  const chosenModel = model && model !== 'default' ? model : settings.model || 'default';

  if (provider === 'offline') {
    return {
      ok: false,
      offlineFallback: true,
      error:
        'Modalità Offline attiva: usa i compilatori locali o copia il prompt pronto qui sotto in qualsiasi AI (ChatGPT, Claude, Gemini, Ollama, ecc.), oppure configura un agente/LLM nella scheda Tutor AI.',
      modelUsed: { id: 'offline', label: 'Modalità Offline' },
      elapsedMs: Date.now() - startedAt,
    };
  }

  const catalog = await fetchModelsForProvider(provider);
  const effectiveModelId = chosenModel !== 'default' ? chosenModel : catalog.defaultModelId;
  const foundModel = catalog.models.find((m) => m.id === effectiveModelId);
  const modelUsed = {
    id: effectiveModelId,
    label: foundModel ? `${foundModel.label}` : `${effectiveModelId} (${getProviderLabel(provider)})`,
  };

  // Desktop Tauri native execution (CLIs + CORS-free HTTP for Ollama / LM Studio / BYOK)
  if (isTauriRuntime()) {
    try {
      const res = await invokeTauri<{ ok: boolean; response?: string; error?: string; elapsedMs?: number }>(
        'run_ai_prompt',
        {
          request: {
            provider,
            model: effectiveModelId,
            prompt,
            timeoutSecs: Math.ceil(timeoutMs / 1000),
            ollamaUrl: settings.ollamaUrl,
            lmstudioUrl: settings.lmstudioUrl,
            geminiApiKey: settings.geminiApiKey,
            openaiBaseUrl: settings.openaiBaseUrl,
            openaiApiKey: settings.openaiApiKey,
            imageDataUrl: imageDataUrl || null,
          },
        },
      );
      return {
        ok: Boolean(res.ok),
        response: res.response,
        error: res.error,
        modelUsed,
        elapsedMs: res.elapsedMs ?? Date.now() - startedAt,
      };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
        modelUsed,
        elapsedMs: Date.now() - startedAt,
      };
    }
  }

  // Web / PWA execution
  if (['agy', 'claude', 'codex', 'opencode', 'gemini'].includes(provider)) {
    return {
      ok: false,
      offlineFallback: true,
      error: `L'agente CLI "${getProviderLabel(provider)}" è disponibile solo nell'app Desktop (Windows/macOS/Linux). Nella Web App usa Modalità Offline (Copia Prompt), Ollama/LM Studio con CORS o una tua API Key BYOK.`,
      modelUsed,
      elapsedMs: Date.now() - startedAt,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    if (provider === 'ollama') {
      const base = settings.ollamaUrl.replace(/\/$/, '');
      const img = imageDataUrl ? parseDataUrl(imageDataUrl) : null;
      const body: Record<string, unknown> = {
        model: effectiveModelId,
        stream: false,
        messages: [
          {
            role: 'user',
            content: prompt,
            ...(img ? { images: [img.base64] } : {}),
          },
        ],
      };
      const res = await fetch(`${base}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Ollama HTTP ${res.status}: ${await res.text()}`);
      const json = (await res.json()) as { message?: { content?: string } };
      const text = json.message?.content?.trim();
      if (!text) throw new Error('Risposta vuota da Ollama.');
      return { ok: true, response: text, modelUsed, elapsedMs: Date.now() - startedAt };
    }

    if (provider === 'lmstudio' || provider === 'openai_compatible') {
      const base = (provider === 'lmstudio' ? settings.lmstudioUrl : settings.openaiBaseUrl).replace(/\/$/, '');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (provider === 'openai_compatible' && settings.openaiApiKey.trim()) {
        headers.Authorization = `Bearer ${settings.openaiApiKey.trim()}`;
      }
      const userContent = imageDataUrl
        ? [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: imageDataUrl } },
          ]
        : prompt;
      const res = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: effectiveModelId,
          messages: [{ role: 'user', content: userContent }],
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 240)}`);
      const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const text = json.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error('Risposta vuota dal server OpenAI-compatibile.');
      return { ok: true, response: text, modelUsed, elapsedMs: Date.now() - startedAt };
    }

    if (provider === 'gemini_api') {
      const key = settings.geminiApiKey.trim();
      if (!key) {
        return {
          ok: false,
          offlineFallback: true,
          error: 'Inserisci la tua Gemini API Key nelle impostazioni del Tutor AI.',
          modelUsed,
          elapsedMs: Date.now() - startedAt,
        };
      }
      const img = imageDataUrl ? parseDataUrl(imageDataUrl) : null;
      const parts: Record<string, unknown>[] = [{ text: prompt }];
      if (img) {
        parts.push({ inline_data: { mime_type: img.mimeType, data: img.base64 } });
      }
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(effectiveModelId)}:generateContent?key=${encodeURIComponent(key)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts }] }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Gemini API HTTP ${res.status}: ${(await res.text()).slice(0, 240)}`);
      const json = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n').trim();
      if (!text) throw new Error('Risposta vuota da Gemini API.');
      return { ok: true, response: text, modelUsed, elapsedMs: Date.now() - startedAt };
    }

    return {
      ok: false,
      error: `Provider non supportato: ${provider}`,
      modelUsed,
      elapsedMs: Date.now() - startedAt,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      offlineFallback: true,
      error: isAbort
        ? `Timeout (${Math.ceil(timeoutMs / 1000)}s). Prova un modello più veloce o copia il prompt.`
        : `Errore connessione ${getProviderLabel(provider)}: ${err instanceof Error ? err.message : String(err)}`,
      modelUsed,
      elapsedMs: Date.now() - startedAt,
    };
  } finally {
    clearTimeout(timer);
  }
}
