// Unified Local-First Storage Adapter for Desktop (Tauri v2 app_data_dir), PWA (localStorage), and Node tests (in-memory).
// Uses an in-memory mirror so store reads/writes stay synchronous and atomic, flushing asynchronously to disk/localStorage.

const PREFIX = 'unina_bdd_suite_v1_';
const memoryCache = new Map();
let tauriInvoke = null;
let initialized = false;

export function isTauriRuntime() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.__TAURI_INTERNALS__ || window.__TAURI__)
  );
}

async function getTauriInvoke() {
  if (tauriInvoke !== null) return tauriInvoke;
  if (!isTauriRuntime()) {
    tauriInvoke = false;
    return false;
  }
  try {
    const mod = await import('@tauri-apps/api/core');
    tauriInvoke = mod.invoke;
    return tauriInvoke;
  } catch {
    tauriInvoke = false;
    return false;
  }
}

export const STORE_KEYS = [
  'progress',
  'coach-data',
  'tutor-memory',
  'generated-exams',
  'ai-settings',
];

export async function initStorageAdapter() {
  if (initialized) return;
  const invoke = await getTauriInvoke();
  if (invoke) {
    await Promise.all(
      STORE_KEYS.map(async (key) => {
        try {
          const raw = await invoke('read_app_store', { key });
          if (typeof raw === 'string' && raw.trim()) {
            memoryCache.set(key, JSON.parse(raw));
          }
        } catch {
          /* start with default */
        }
      }),
    );
  } else if (typeof window !== 'undefined' && window.localStorage) {
    for (const key of STORE_KEYS) {
      try {
        const raw = window.localStorage.getItem(`${PREFIX}${key}`);
        if (raw) memoryCache.set(key, JSON.parse(raw));
      } catch {
        /* ignore corrupt entry */
      }
    }
  }
  initialized = true;
}

export function readStore(key, defaultValue) {
  if (memoryCache.has(key)) {
    return structuredClone(memoryCache.get(key));
  }
  if (typeof window !== 'undefined' && window.localStorage && !isTauriRuntime()) {
    try {
      const raw = window.localStorage.getItem(`${PREFIX}${key}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        memoryCache.set(key, parsed);
        return structuredClone(parsed);
      }
    } catch {
      /* ignore */
    }
  }
  return structuredClone(defaultValue);
}

export function writeStore(key, value) {
  const copy = structuredClone(value);
  memoryCache.set(key, copy);
  const serialized = JSON.stringify(copy, null, 2);

  if (typeof window !== 'undefined' && window.localStorage && !isTauriRuntime()) {
    try {
      window.localStorage.setItem(`${PREFIX}${key}`, serialized);
    } catch {
      /* storage full fallback: keep in memory */
    }
  }
  if (isTauriRuntime()) {
    getTauriInvoke()
      .then((invoke) => {
        if (invoke) {
          invoke('write_app_store', { key, content: serialized }).catch(() => {});
        }
      })
      .catch(() => {});
  }
  return structuredClone(copy);
}

export function resetMemoryStoreForTests() {
  memoryCache.clear();
  initialized = false;
}

export function exportAllBackupData() {
  return {
    schemaVersion: 1,
    app: 'UNINA-INFORMATICA-BDD-Suite',
    exportedAt: new Date().toISOString(),
    progress: readStore('progress', null),
    coachData: readStore('coach-data', null),
    tutorMemory: readStore('tutor-memory', null),
    generatedExams: readStore('generated-exams', []),
  };
}

export function importAllBackupData(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('File di backup JSON non valido.');
  }
  // Support both full bundle format and legacy progress-only export
  if (payload.progress && typeof payload.progress === 'object') {
    writeStore('progress', payload.progress);
    if (payload.coachData && typeof payload.coachData === 'object') {
      writeStore('coach-data', payload.coachData);
    }
    if (payload.tutorMemory && typeof payload.tutorMemory === 'object') {
      writeStore('tutor-memory', payload.tutorMemory);
    }
    if (Array.isArray(payload.generatedExams)) {
      writeStore('generated-exams', payload.generatedExams);
    }
    return true;
  }
  if (payload.exercises && typeof payload.exercises === 'object') {
    writeStore('progress', payload);
    return true;
  }
  throw new Error('Struttura backup non riconosciuta.');
}
