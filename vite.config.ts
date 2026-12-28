import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Supports both Desktop Tauri ('/') and GitHub Pages ('/UNINA-INFORMATICA-BDD-Suite/')
const base = process.env.VITE_BASE || '/';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: process.env.TAURI_DEV_HOST || '127.0.0.1',
  },
  optimizeDeps: {
    include: ['sql.js'],
  },
  build: {
    target: ['es2022', 'chrome105', 'safari15'],
    sourcemap: false,
    chunkSizeWarningLimit: 1800,
  },
});
