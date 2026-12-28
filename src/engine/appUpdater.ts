// Unified Auto-Updater for Desktop (Tauri v2 signed self-update via GitHub Releases latest.json)
// + Fallback release check (for .deb/.rpm installs) + PWA Service Worker update notification.

import { isTauriRuntime } from './storageAdapter.mjs';

export const APP_VERSION = '1.0.1';
const RELEASES_URL = 'https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite/releases';

export interface AvailableUpdate {
  mode: 'auto' | 'manual' | 'pwa';
  version: string;
  notes: string;
  releaseUrl: string;
  install?: (onProgress: (pct: number | null) => void) => Promise<void>;
}

export interface UpdateCheckResult {
  status: 'up_to_date' | 'available' | 'error';
  currentVersion: string;
  update?: AvailableUpdate;
  error?: string;
}

export async function checkForAppUpdate(): Promise<UpdateCheckResult> {
  if (!isTauriRuntime()) {
    // PWA / Browser: trigger Service Worker check
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.update();
      }
    } catch {
      /* ignore */
    }
    return { status: 'up_to_date', currentVersion: APP_VERSION };
  }

  // 1. Primary path: Tauri v2 official cryptographically signed self-updater
  // Works seamlessly on Windows (.msi/.exe), macOS (.dmg/.app), and Linux (.AppImage)
  try {
    const { check } = await import('@tauri-apps/plugin-updater');
    const { relaunch } = await import('@tauri-apps/plugin-process');
    const update = await check();
    if (update) {
      return {
        status: 'available',
        currentVersion: APP_VERSION,
        update: {
          mode: 'auto',
          version: update.version,
          notes: update.body || `Nuova versione v${update.version} pronta per l'installazione automatica.`,
          releaseUrl: `${RELEASES_URL}/tag/v${update.version.replace(/^v/, '')}`,
          install: async (onProgress) => {
            let totalBytes = 0;
            let downloadedBytes = 0;
            await update.downloadAndInstall((ev) => {
              if (ev.event === 'Started') {
                totalBytes = ev.data.contentLength || 0;
                downloadedBytes = 0;
                onProgress(0);
              } else if (ev.event === 'Progress') {
                downloadedBytes += ev.data.chunkLength;
                if (totalBytes > 0) {
                  onProgress(Math.min(99, Math.round((downloadedBytes / totalBytes) * 100)));
                } else {
                  onProgress(null);
                }
              } else if (ev.event === 'Finished') {
                onProgress(100);
              }
            });
            await relaunch();
          },
        },
      };
    }
    return { status: 'up_to_date', currentVersion: APP_VERSION };
  } catch (updaterErr) {
    // 2. Graceful fallback (e.g. Linux .deb/.rpm where AppImage self-update isn't applicable)
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const gh = await invoke<{
        hasUpdate: boolean;
        latestVersion: string;
        releaseUrl: string;
        notes: string;
      }>('check_github_latest_release', { currentVersion: APP_VERSION });

      if (gh.hasUpdate) {
        return {
          status: 'available',
          currentVersion: APP_VERSION,
          update: {
            mode: 'manual',
            version: gh.latestVersion,
            notes: gh.notes || `Nuova release v${gh.latestVersion} disponibile su GitHub Releases.`,
            releaseUrl: gh.releaseUrl || RELEASES_URL,
          },
        };
      }
      return { status: 'up_to_date', currentVersion: APP_VERSION };
    } catch {
      return {
        status: 'error',
        currentVersion: APP_VERSION,
        error: updaterErr instanceof Error ? updaterErr.message : 'Verifica aggiornamenti non disponibile offline.',
      };
    }
  }
}
