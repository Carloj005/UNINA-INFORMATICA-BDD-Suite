#!/usr/bin/env node
// Automated Public-Release Compliance, Privacy & Integrity Gate
// Must exit 0 before any release build or public deployment.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const errors = [];
const warnings = [];

function check(cond, msg) {
  if (!cond) errors.push(msg);
}

// 1. Required public compliance files
const REQUIRED_FILES = [
  'LICENSE',
  'LICENSE-CONTENT',
  'NOTICE.md',
  'README.md',
  'docs/PRIVACY_POLICY.md',
  '.github/ISSUE_TEMPLATE/bug_report.yml',
  '.github/ISSUE_TEMPLATE/content_takedown.yml',
  '.github/workflows/ci.yml',
  '.github/workflows/deploy-pages.yml',
  '.github/workflows/release.yml',
  'public/manifest.webmanifest',
  'public/sw.js',
  'public/wasm/sql-wasm.wasm',
  'src-tauri/tauri.conf.json',
  'src-tauri/src/ai_bridge.rs',
];
for (const rel of REQUIRED_FILES) {
  check(fs.existsSync(path.join(ROOT, rel)), `Missing required public file: ${rel}`);
}

// 2. Ensure zero photographic exam scans remain
check(!fs.existsSync(path.join(ROOT, 'public/exam-scans')), 'Photographic folder public/exam-scans/ must NOT exist!');

// 3. Scan source, content, docs, and config for banned PII / secrets / Node-only imports
const BANNED_PATTERNS = [
  { id: 'PII_DEVICE', re: /Oppo Reno|Galaxy Tab S8/i, msg: 'Personal device name found' },
  { id: 'PII_HOST', re: /clay-thinkpad|UNINA_Study_AI_Tutor/i, msg: 'Personal hostname or local project name found' },
  { id: 'PII_LAN', re: /\b192\.168\.\d+\.\d+\b|ufw allow/i, msg: 'Local LAN IP or firewall rule found' },
  { id: 'PII_HOME', re: /\/home\/[a-z0-9_-]+|C:\\Users\\[a-z0-9_-]+/i, msg: 'Hardcoded local user path found' },
  { id: 'PII_REAL_EMAIL', re: /\bm@unina\.it\b|daniela[^\s]*@unina\.it|imap:\/\//i, msg: 'Personal/real email or IMAP string found' },
  { id: 'RAW_SCAN_REF', re: /exam-scans|scanImage\s*:/, msg: 'Reference to photographic exam scan found' },
  { id: 'SECRET_KEY', re: /AIza[0-9A-Za-z_-]{35}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,}/, msg: 'Possible leaked API key or token found' },
  { id: 'NODE_SQLITE_IN_SRC', re: /from\s+['"]node:(?:sqlite|fs|child_process|os|path)['"]/, msg: 'Node built-in import inside browser bundle' },
];

function walk(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'target', '.git'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, results);
    else results.push(full);
  }
  return results;
}

const TEXT_EXTS = new Set(['.ts', '.tsx', '.js', '.mjs', '.css', '.html', '.md', '.json', '.rs', '.toml', '.yml', '.yaml']);
const scanFiles = [
  ...walk(path.join(ROOT, 'src')),
  ...walk(path.join(ROOT, 'content')),
  ...walk(path.join(ROOT, 'docs')),
  ...walk(path.join(ROOT, 'public')),
  ...walk(path.join(ROOT, 'src-tauri/src')),
  path.join(ROOT, 'src-tauri/tauri.conf.json'),
  path.join(ROOT, 'README.md'),
  path.join(ROOT, 'index.html'),
];

for (const file of scanFiles) {
  if (!fs.existsSync(file) || !TEXT_EXTS.has(path.extname(file))) continue;
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, 'utf-8');
  for (const rule of BANNED_PATTERNS) {
    if (rule.id === 'NODE_SQLITE_IN_SRC' && !rel.startsWith('src/')) continue;
    const m = content.match(rule.re);
    if (m) {
      errors.push(`[${rule.id}] ${rel}: ${rule.msg} (matched: "${m[0].slice(0, 60)}")`);
    }
  }
}

// 4. Verify Rust bridge never invokes shell interpreters
const rustBridge = fs.readFileSync(path.join(ROOT, 'src-tauri/src/ai_bridge.rs'), 'utf-8');
check(
  !/Command::new\(\s*"(?:sh|bash|cmd|powershell)"\s*\)/.test(rustBridge),
  'Rust ai_bridge.rs must NEVER spawn shell interpreters (sh/bash/cmd/powershell)!',
);

// 5. Verify Tauri CSP allows wasm-unsafe-eval and blocks unsafe-eval
const tauriConf = JSON.parse(fs.readFileSync(path.join(ROOT, 'src-tauri/tauri.conf.json'), 'utf-8'));
const csp = String(tauriConf?.app?.security?.csp || '');
check(csp.includes("'wasm-unsafe-eval'"), "tauri.conf.json CSP must include 'wasm-unsafe-eval' for sql.js WASM");
check(!csp.includes("'unsafe-eval'"), "tauri.conf.json CSP must NOT include 'unsafe-eval'");

// 6. Verify every RISTRUTTURAZIONE exam exercise has vector originalMermaid + referenceMermaid
const { EXAMS } = await import('../src/engine/data/exams.mjs');
let umlCount = 0;
for (const exam of EXAMS) {
  for (const ex of exam.exercises || []) {
    if (ex.type === 'RISTRUTTURAZIONE') {
      umlCount++;
      const orig = ex.umlSpec?.originalMermaid || '';
      const ref = ex.umlSpec?.referenceMermaid || '';
      if (exam.category === 'OFFICIAL') {
        check(
          orig.trim().startsWith('classDiagram'),
          `${exam.id}:${ex.id} OFFICIAL UML exercise missing valid originalMermaid classDiagram`,
        );
      }
      if (orig && !orig.trim().startsWith('classDiagram')) {
        errors.push(`${exam.id}:${ex.id} originalMermaid does not start with classDiagram`);
      }
      if (ref && !ref.trim().startsWith('classDiagram')) {
        errors.push(`${exam.id}:${ex.id} referenceMermaid does not start with classDiagram`);
      }
    }
  }
}
check(umlCount >= 12, `Expected at least 12 RISTRUTTURAZIONE exercises, found ${umlCount}`);

console.log(`Public Release Audit Summary: ${EXAMS.length} exams, ${umlCount} UML exercises checked.`);
if (warnings.length) {
  console.warn('Warnings:\n' + warnings.map((w) => `  - ${w}`).join('\n'));
}
if (errors.length > 0) {
  console.error('AUDIT FAILED:\n' + errors.map((e) => `  [FAIL] ${e}`).join('\n'));
  process.exit(1);
}
console.log('ALL PUBLIC RELEASE COMPLIANCE CHECKS PASSED (0 errors).');
