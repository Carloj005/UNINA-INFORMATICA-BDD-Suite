// Synchronous SQLite in-memory wrapper backed by sql.js (SQLite compiled to WASM).
// Works identically in Browser/PWA, Tauri v2 Desktop WebView, and Node.js automated tests!
// Must be initialized once at app startup via `await initSqliteWasm()`.

import initSqlJs from 'sql.js';

let SQL = null;
let initPromise = null;

export async function initSqliteWasm(options = {}) {
  if (SQL) return SQL;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (options.wasmBinary) {
      SQL = await initSqlJs({ wasmBinary: options.wasmBinary });
      return SQL;
    }
    const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    const wasmUrl = `${cleanBase}wasm/sql-wasm.wasm`;
    SQL = await initSqlJs({
      locateFile: () => wasmUrl,
    });
    return SQL;
  })();

  return initPromise;
}

export function isSqliteReady() {
  return SQL !== null;
}

/**
 * Creates a synchronous in-memory SQLite database whose API matches the subset of
 * `node:sqlite` DatabaseSync used by sqlSandbox.mjs, arCompiler.mjs, and vincoliPlsqlCompiler.mjs.
 */
export function createMemoryDb() {
  if (!SQL) {
    throw new Error('Motore SQLite WASM non ancora inizializzato. Chiama initSqliteWasm() all avvio.');
  }
  const db = new SQL.Database();

  return {
    exec(sql) {
      db.run(sql);
    },
    prepare(sql) {
      return {
        all(...params) {
          const stmt = db.prepare(sql);
          try {
            if (params.length > 0) stmt.bind(params);
            const rows = [];
            while (stmt.step()) {
              rows.push(stmt.getAsObject());
            }
            return rows;
          } finally {
            stmt.free();
          }
        },
        get(...params) {
          const stmt = db.prepare(sql);
          try {
            if (params.length > 0) stmt.bind(params);
            if (stmt.step()) {
              return stmt.getAsObject();
            }
            return undefined;
          } finally {
            stmt.free();
          }
        },
        columns() {
          const stmt = db.prepare(sql);
          try {
            return stmt.getColumnNames().map((name) => ({ name }));
          } finally {
            stmt.free();
          }
        },
      };
    },
    close() {
      try {
        db.close();
      } catch {
        /* already closed */
      }
    },
  };
}
