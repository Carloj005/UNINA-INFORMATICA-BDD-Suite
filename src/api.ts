// Unified API facade backed 100% by the local client-side WASM engine + Tauri/PWA storage & AI bridge.
// Zero HTTP backend server required!

import { localBackend } from './engine/localBackend';

export const api = localBackend;
