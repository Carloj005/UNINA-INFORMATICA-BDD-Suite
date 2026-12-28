#!/usr/bin/env node
// Comprehensive automated test suite for the 100% client-side SQLite WASM engine.
// Sweeps ALL built-in exams & exercises (AR, SQL, Vincoli, PL/SQL, UML, Linter) + stores + tutor actions + backup roundtrip.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { initSqliteWasm } from '../src/engine/sqliteWasm.mjs';
import {
  resetMemoryStoreForTests,
  exportAllBackupData,
  importAllBackupData,
} from '../src/engine/storageAdapter.mjs';
import { EXAMS } from '../src/engine/data/exams.mjs';
import { GUIDED_ROOMS } from '../src/engine/data/guidedPath.mjs';
import { runSangiovanniLinter } from '../src/engine/linter.mjs';
import { executeSqlSandbox, inspectSeedTables } from '../src/engine/sqlSandbox.mjs';
import { compileAndExecuteAR } from '../src/engine/arCompiler.mjs';
import { compileVincoli, compilePlsql } from '../src/engine/vincoliPlsqlCompiler.mjs';
import {
  readProgress,
  recordCompilerOutcome,
  recordAiInteraction,
  evaluateStrictEligibility,
  applyTutorExerciseStatus,
} from '../src/engine/progressStore.mjs';
import { readCoachData, upsertNote, setStepRequirement, getStepRequirement } from '../src/engine/coachStore.mjs';
import { parseTutorActions, executeTutorActions } from '../src/engine/tutorActionEngine.mjs';
import {
  CLOSED_SYLLABUS_RULES,
  buildTutorPrompt,
  buildGeneratorPrompt,
  extractJsonObject,
  buildGeneratedExamObject,
} from '../src/engine/promptBuilder.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WASM_PATH = path.resolve(__dirname, '../public/wasm/sql-wasm.wasm');

const wasmBinary = fs.readFileSync(WASM_PATH);
await initSqliteWasm({ wasmBinary });

let passed = 0;
let failed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed++;
  } catch (err) {
    failed++;
    failures.push({ name, err: err?.message || String(err) });
  }
}

async function testAsync(name, fn) {
  try {
    await fn();
    passed++;
  } catch (err) {
    failed++;
    failures.push({ name, err: err?.message || String(err) });
  }
}

function extractCodeBlocks(md = '') {
  return [...String(md).matchAll(/```(?:sql|plsql|text)?\n([\s\S]*?)```/g)]
    .map((m) => m[1])
    .join('\n\n')
    .trim();
}

// =========================================================================
// 1. Exhaustive Sweep of ALL Built-In Exams & Exercises on SQLite WASM
// =========================================================================
let totalExercises = 0;
let arCount = 0;
let sqlCount = 0;
let vincoliCount = 0;
let plsqlCount = 0;
let umlCount = 0;

for (const exam of EXAMS) {
  if (exam.sqlSandboxSeed) {
    test(`[SEED] ${exam.id} inspectSeedTables`, () => {
      const tables = inspectSeedTables(exam.sqlSandboxSeed);
      assert.ok(Object.keys(tables).length > 0, `${exam.id} seed created 0 tables`);
    });
  }

  for (const ex of exam.exercises || []) {
    totalExercises++;
    const key = `${exam.id}:${ex.id}`;
    const code = extractCodeBlocks(ex.solution) || ex.solution;

    // Linter Anti-AI check on every built-in solution
    test(`[LINT] ${key} (${ex.type}) zero critical_ai`, () => {
      const lint = runSangiovanniLinter({
        exerciseType: ex.type,
        code: ex.type === 'SQL' && ex.referenceSql ? ex.referenceSql : code,
        exercise: ex,
        schema: exam.schema,
      });
      assert.equal(
        lint.summary.criticalAi,
        0,
        `${key} triggered critical_ai: ${lint.findings.filter((f) => f.severity === 'critical_ai').map((f) => f.title).join(', ')}`,
      );
    });

    if (ex.type === 'AR') {
      arCount++;
      test(`[AR-WASM] ${key} compiles & matches reference`, () => {
        const res = compileAndExecuteAR({
          userCode: code,
          referenceSolution: ex.solution,
          ddlSeed: exam.sqlSandboxSeed,
          schema: exam.schema,
        });
        assert.equal(res.ok, true, `${key} AR compile failed: ${res.compileError?.message}`);
        if (res.comparison?.checked) {
          assert.equal(res.comparison.match, true, `${key} AR mismatch: ${res.comparison.note}`);
        }
      });
    } else if (ex.type === 'SQL' && exam.sqlSandboxSeed && ex.referenceSql) {
      sqlCount++;
      test(`[SQL-WASM] ${key} runs & matches reference`, () => {
        const res = executeSqlSandbox({
          ddlSeed: exam.sqlSandboxSeed,
          referenceSql: ex.referenceSql,
          userSql: ex.referenceSql,
        });
        assert.equal(res.ok, true, `${key} SQL failed: ${res.error}`);
        assert.equal(res.comparison?.match, true, `${key} SQL mismatch: ${res.comparison?.note}`);
      });
    } else if (ex.type === 'VINCOLI') {
      vincoliCount++;
      test(`[VINCOLI-WASM] ${key} compiles cleanly`, () => {
        const res = compileVincoli({ code, exam, exercise: ex });
        assert.equal(
          res.ok,
          true,
          `${key} vincoli failed: ${(res.diagnostics || []).map((d) => `${d.title}: ${d.detail}`).join(' | ')}`,
        );
      });
    } else if (['TRIGGER', 'PLSQL', 'SQL_DINAMICO'].includes(ex.type)) {
      plsqlCount++;
      test(`[PLSQL] ${key} (${ex.type}) compiles cleanly`, () => {
        const res = compilePlsql({ code, exam, exercise: ex, isDynamic: ex.type === 'SQL_DINAMICO' });
        assert.equal(
          res.ok,
          true,
          `${key} plsql failed: ${(res.diagnostics || []).map((d) => `${d.title}: ${d.detail}`).join(' | ')}`,
        );
      });
    } else if (ex.type === 'RISTRUTTURAZIONE') {
      umlCount++;
      test(`[UML] ${key} vector Mermaid valid & no scanImage`, () => {
        assert.equal(ex.umlSpec?.scanImage, undefined, `${key} still has scanImage`);
        for (const field of ['originalMermaid', 'referenceMermaid']) {
          const chart = ex.umlSpec?.[field];
          if (!chart) continue;
          assert.ok(chart.trim().startsWith('classDiagram'), `${key}.${field} must start with classDiagram`);
          const openBraces = (chart.match(/\{/g) || []).length;
          const closeBraces = (chart.match(/\}/g) || []).length;
          assert.equal(openBraces, closeBraces, `${key}.${field} has unbalanced braces`);
        }
      });
    }
  }
}

// =========================================================================
// 2. Guided Path Integrity
// =========================================================================
test('[GUIDED] All lab exerciseKeys resolve to real EXAMS', () => {
  const keySet = new Set();
  for (const exam of EXAMS) {
    for (const ex of exam.exercises || []) keySet.add(`${exam.id}:${ex.id}`);
  }
  let stepsTotal = 0;
  for (const room of GUIDED_ROOMS) {
    for (const step of room.steps || []) {
      stepsTotal++;
      if (step.kind === 'lab') {
        assert.ok(keySet.has(step.exerciseKey), `Broken guided lab exerciseKey: ${step.id} -> ${step.exerciseKey}`);
      }
    }
  }
  assert.ok(stepsTotal >= 50, `Expected >= 50 guided steps, got ${stepsTotal}`);
});

// =========================================================================
// 3. Anti-AI Linter Negative Tests (must flag forbidden constructs!)
// =========================================================================
test('[LINT-NEG] Rejects AR division ÷ and γ', () => {
  const res = runSangiovanniLinter({
    exerciseType: 'AR',
    code: 'R ← A ÷ B\nG ← γ_{C}(R)',
    exercise: { prompt: '', type: 'AR' },
    schema: [],
  });
  assert.ok(res.summary.criticalAi >= 2, 'Should flag both ÷ and γ as critical_ai');
});

test('[LINT-NEG] Rejects SQL CTE WITH and Window Functions', () => {
  const res = runSangiovanniLinter({
    exerciseType: 'SQL',
    code: 'WITH t AS (SELECT 1) SELECT RANK() OVER (PARTITION BY x ORDER BY y) FROM t;',
    exercise: { prompt: '', type: 'SQL' },
    schema: [],
  });
  assert.ok(res.summary.criticalAi >= 2, 'Should flag WITH and OVER/RANK');
});

// =========================================================================
// 4. Watermark, Anti-Lassismo, Coach Store, Tutor Actions & Backup Roundtrip
// =========================================================================
await testAsync('[ENGINE] 2-Phase Watermark, Anti-Lassismo, Tutor Actions & Backup Roundtrip', async () => {
  resetMemoryStoreForTests();

  const k1 = 'lab-ar:ex1';
  // Clean solve on 1st attempt -> cleanMastered = true
  recordCompilerOutcome(k1, { code: 'S1 ← STUDENTE', score: 100, solvedOk: true, errorCategory: 'none' });
  let prog = readProgress();
  assert.equal(prog.exercises[k1].cleanMastered, true);
  assert.equal(prog.exercises[k1].status, 'mastered');

  // Watermarked exercise: AI help permanently prevents cleanMastered
  const k2 = 'lab-ar:ex2';
  recordAiInteraction(k2, 'Indizio');
  recordCompilerOutcome(k2, { code: 'S1 ← STUDENTE', score: 100, solvedOk: true, errorCategory: 'none' });
  prog = readProgress();
  const tel = evaluateStrictEligibility(prog.exercises[k2]);
  assert.equal(tel.hasWatermark, true);
  assert.equal(tel.cleanMastered, false);

  // Anti-Lassismo: Tutor cannot force mastered on watermarked exercise
  const attempt = applyTutorExerciseStatus(k2, 'mastered', 'Try override');
  assert.equal(attempt.applied, false);

  // Tutor Action Parser & Executor
  const rawReply = `Ottimo tentativo, controlla riga 2.\n<tutor_actions>[
    {"type":"add_note","topic":"AR","title":"Compatibilità differenza","content":"Stesso schema obbligatorio prima di \\\\"},
    {"type":"annotate_editor","annotations":[{"line":2,"severity":"error","message":"Proietta solo Matricola"}]},
    {"type":"insert_skeleton","code":"S1 ← π_{Matricola}(STUDENTE)","reason":"Spoiler senza TODO (deve essere bloccato)"},
    {"type":"set_step_requirement","requiredCleanVariants":2,"reason":"Serve consolidamento"}
  ]</tutor_actions>`;

  const parsed = parseTutorActions(rawReply);
  assert.equal(parsed.cleanText, 'Ottimo tentativo, controlla riga 2.');
  assert.equal(parsed.actions.length, 4);

  const actOut = await executeTutorActions({
    actions: parsed.actions,
    exerciseKey: k2,
    exerciseType: 'AR',
    stepId: 'm2-lab-2',
    roomId: 'M2',
    modelLabel: 'TestModel',
  });
  assert.equal(actOut.executedActions.find((a) => a.type === 'add_note')?.ok, true);
  assert.equal(actOut.executedActions.find((a) => a.type === 'annotate_editor')?.ok, true);
  // Skeleton without TODO must be blocked!
  assert.equal(actOut.executedActions.find((a) => a.type === 'insert_skeleton')?.ok, false);
  assert.equal(getStepRequirement('m2-lab-2', readCoachData()).requiredCleanVariants, 2);

  // Coach note + full backup export/import roundtrip
  upsertNote({ topic: 'SQL', title: 'Nota personale', content: 'Usa CREATE VIEW', author: 'student' });
  const backup = exportAllBackupData();
  assert.equal(backup.schemaVersion, 1);
  assert.ok(backup.coachData.notes.length >= 2);

  resetMemoryStoreForTests();
  assert.equal(readCoachData().notes.length, 0);

  importAllBackupData(backup);
  assert.equal(readCoachData().notes.length, backup.coachData.notes.length);
  assert.equal(readProgress().exercises[k1].cleanMastered, true);
});

// =========================================================================
// 5. Prompt Builder & JSON Extraction
// =========================================================================
test('[PROMPTS] Self-contained closed syllabus & JSON extraction with nested code fences', () => {
  const p = buildTutorPrompt({ mode: 'grade', userAnswer: 'SELECT 1;', exam: EXAMS[0], exercise: EXAMS[0].exercises[0] });
  assert.ok(p.includes(CLOSED_SYLLABUS_RULES.slice(0, 40)), 'Prompt must embed closed syllabus rules');
  assert.ok(!p.includes('GEMINI.md'), 'Public prompt must NOT depend on local GEMINI.md file');

  const g = buildGeneratorPrompt({ kind: 'exercise', exerciseType: 'SQL', difficulty: 'esame' });
  assert.ok(g.includes('SYLLABUS CHIUSO'));

  const nestedJson = '```json\n{"title":"Test","domainName":"Test","exercises":[{"id":"ex1","type":"SQL","points":6,"title":"Q","prompt":"P","solution":"```sql\\nSELECT 1;\\n```"}]}\n```';
  const obj = extractJsonObject(nestedJson);
  assert.equal(obj.title, 'Test');
  const built = buildGeneratedExamObject({ parsed: obj, kind: 'exercise', modelUsed: { id: 'm', label: 'M' } });
  assert.equal(built.exam.generatedByAI, true);
});

console.log(
  `Engine Test Summary: ${passed} passed, ${failed} failed | Swept ${EXAMS.length} exams, ${totalExercises} exercises (AR:${arCount}, SQL:${sqlCount}, Vincoli:${vincoliCount}, PL/SQL:${plsqlCount}, UML:${umlCount}).`,
);
if (failed > 0) {
  for (const f of failures.slice(0, 20)) {
    console.error(`  [FAIL] ${f.name}: ${f.err}`);
  }
  process.exit(1);
}
