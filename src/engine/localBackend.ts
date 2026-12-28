// 100% Client-Side Deterministic Engine & Controller (replaces the old Node/Express server).
// Runs identically inside the Tauri v2 Desktop app and the Offline GitHub Pages PWA!

import type {
  AiProviderId,
  AiSettings,
  AntiAiCard,
  AgyModelInfo,
  CoachData,
  CoachMission,
  CoachNote,
  CurriculumModule,
  DetectedProvider,
  Exam,
  Exercise,
  ExerciseProgress,
  ExerciseTutorMemory,
  FullBackupBundle,
  GuidedProgress,
  GuidedRoom,
  GuidedStep,
  LinterResult,
  ProgressState,
  ReportMeta,
  RestructuringState,
  SqlRunResult,
  StepMasteryInfo,
  StrictTelemetry,
  StudyPlan,
  TutorChatMessage,
  TutorExecutedAction,
  TutorStatus,
} from '../types';

import { EXAMS } from './data/exams.mjs';
import { MODULES, STUDY_PLANS, ANTI_AI_CARDS } from './data/curriculum.mjs';
import { GUIDED_ROOMS } from './data/guidedPath.mjs';
import { runSangiovanniLinter } from './linter.mjs';
import { executeSqlSandbox, inspectSeedTables } from './sqlSandbox.mjs';
import { compileAndExecuteAR, loadArDataset } from './arCompiler.mjs';
import { compileVincoli, compilePlsql } from './vincoliPlsqlCompiler.mjs';
import {
  readProgress,
  writeProgress,
  patchExerciseProgress,
  patchGuidedProgress,
  recordCompilerOutcome,
  recordAiInteraction,
  evaluateStrictEligibility,
  logErrors,
  resolveErrorEntry,
  deleteExerciseProgressByPrefix,
} from './progressStore.mjs';
import {
  readCoachData,
  upsertNote,
  deleteNote,
  addOrUpdateMission,
  toggleMission,
  deleteMission,
  setStepRequirement,
  getStepRequirement,
  clearEditorAnnotations,
} from './coachStore.mjs';
import { parseTutorActions, executeTutorActions } from './tutorActionEngine.mjs';
import { readGeneratedExams, addGeneratedExam, deleteGeneratedExam as deleteGeneratedExamFromStore } from './generatedStore.mjs';
import {
  getExerciseMemory,
  getGlobalChatMemory,
  recordExerciseAttempt,
  appendExerciseMessage,
  appendGlobalMessage,
  clearExerciseChat,
  clearGlobalChat,
  deleteExerciseMemoryByPrefix,
  buildContinuityContext,
} from './tutorMemoryStore.mjs';
import {
  buildTutorPrompt,
  buildGeneratorPrompt,
  extractJsonObject,
  buildGeneratedExamObject,
} from './promptBuilder.mjs';
import { getReportsMeta, getReportContentBySlug } from './reportsLoader';
import {
  getAiSettings,
  saveAiSettings,
  detectAiProviders,
  fetchModelsForProvider,
  getTutorStatus,
  saveTempPaperImage,
  runAiPrompt,
} from './aiProviders';
import {
  initStorageAdapter,
  exportAllBackupData,
  importAllBackupData,
} from './storageAdapter.mjs';
import { initSqliteWasm } from './sqliteWasm.mjs';

let booted = false;

export async function bootLocalEngine(): Promise<void> {
  if (booted) return;
  await Promise.all([initStorageAdapter(), initSqliteWasm()]);
  booted = true;
}

function getAllExams(): Exam[] {
  return [...(readGeneratedExams() as Exam[]), ...(EXAMS as Exam[])];
}

function findExamAndExercise(examId?: string, exerciseId?: string): { exam: Exam | null; exercise: Exercise | null } {
  if (!examId || !exerciseId) return { exam: null, exercise: null };
  const all = getAllExams();
  const exam = all.find((e) => e.id === examId) || null;
  if (!exam) return { exam: null, exercise: null };
  const exercise = exam.exercises.find((ex) => ex.id === exerciseId) || null;
  return { exam, exercise };
}

type LabStepWithRoom = GuidedStep & { roomId: string; roomCode: string };

function getAllGuidedLabSteps(): LabStepWithRoom[] {
  const out: LabStepWithRoom[] = [];
  for (const room of GUIDED_ROOMS as GuidedRoom[]) {
    for (const step of room.steps || []) {
      if (step.kind === 'lab') out.push({ ...step, roomId: room.id, roomCode: room.code });
    }
  }
  return out;
}

function getAllGuidedQuizSteps(): GuidedStep[] {
  const out: GuidedStep[] = [];
  for (const room of GUIDED_ROOMS as GuidedRoom[]) {
    for (const step of room.steps || []) {
      if (step.kind === 'quiz') out.push(step);
    }
  }
  return out;
}

function isQuizStepPassed(step: GuidedStep, quizAnswers: Record<string, number> = {}): boolean {
  const qs = step?.questions || [];
  if (qs.length === 0) return true;
  return qs.every((q) => quizAnswers?.[q.id] === q.correctIndex);
}

function buildAvailableRoomsSummary(): string {
  return (GUIDED_ROOMS as GuidedRoom[])
    .map((room) => {
      const stepsTxt = (room.steps || []).map((s) => `${s.id} (${s.kind}: ${s.title})`).join(', ');
      return `- ${room.id} [${room.code} ${room.title}]: ${stepsTxt}`;
    })
    .join('\n');
}

function getStepExerciseKeys(step: GuidedStep): string[] {
  const keys: string[] = [];
  if (step.exerciseKey) keys.push(step.exerciseKey);
  const generated = readGeneratedExams() as Exam[];
  for (const g of generated) {
    if (g.linkedStepId === step.id && g.exercises?.[0]) {
      keys.push(`${g.id}:${g.exercises[0].id}`);
    }
  }
  return keys;
}

function getLabStepForExerciseKey(exerciseKey: string | null): LabStepWithRoom | null {
  if (!exerciseKey) return null;
  const labSteps = getAllGuidedLabSteps();
  const direct = labSteps.find((s) => s.exerciseKey === exerciseKey);
  if (direct) return direct;
  const [examId] = String(exerciseKey).split(':');
  const gen = (readGeneratedExams() as Exam[]).find((g) => g.id === examId);
  if (gen?.linkedStepId) {
    return labSteps.find((s) => s.id === gen.linkedStepId) || null;
  }
  return null;
}

function computeStepMasteryInfo(
  step: LabStepWithRoom | null,
  progressState: ProgressState,
  coachData: CoachData | null = null,
  { autoEscalate = false } = {},
): StepMasteryInfo | null {
  if (!step) return null;
  const cData = coachData || (readCoachData() as CoachData);
  const keys = getStepExerciseKeys(step);
  const cleanKeys = keys.filter((k) => Boolean(progressState?.exercises?.[k]?.cleanMastered));
  const cleanCount = cleanKeys.length;
  const originalClean = Boolean(step.exerciseKey && progressState?.exercises?.[step.exerciseKey]?.cleanMastered);

  let totalAiOnStep = 0;
  let totalLogicErrsOnStep = 0;
  for (const k of keys) {
    const ex = progressState?.exercises?.[k];
    if (!ex) continue;
    totalAiOnStep += Number(ex.aiRequests || 0);
    totalLogicErrsOnStep += Number(ex.logicErrors || 0);
  }

  let reqObj = getStepRequirement(step.id, cData) as {
    requiredCleanVariants: number;
    reason?: string;
    updatedBy?: 'auto' | 'tutor';
  };
  if (
    autoEscalate &&
    !originalClean &&
    reqObj.requiredCleanVariants < 2 &&
    (totalAiOnStep >= 3 || totalLogicErrsOnStep >= 2)
  ) {
    const updatedCoach = setStepRequirement(step.id, {
      requiredCleanVariants: 2,
      reason: `Soglia adattiva: ${totalAiOnStep} aiuti AI e ${totalLogicErrsOnStep} errori logici su questo step → richieste 2 verifiche autonome pulite.`,
      updatedBy: 'auto',
      allowLower: false,
    });
    reqObj = getStepRequirement(step.id, updatedCoach) as typeof reqObj;
  }

  const requiredCleanVariants = originalClean && reqObj.requiredCleanVariants <= 1 ? 1 : reqObj.requiredCleanVariants;
  const passed = cleanCount >= requiredCleanVariants;

  return {
    stepId: step.id,
    stepTitle: step.title,
    roomId: step.roomId || null,
    cleanCount,
    requiredCleanVariants,
    requirementReason: reqObj.reason || '',
    requirementUpdatedBy: reqObj.updatedBy || 'auto',
    passed,
    totalAiOnStep,
    totalLogicErrsOnStep,
  };
}

function isLabStepCleanPassed(
  step: LabStepWithRoom,
  progressState: ProgressState,
  coachData: CoachData | null = null,
): boolean {
  const info = computeStepMasteryInfo(step, progressState, coachData, { autoEscalate: false });
  return Boolean(info?.passed);
}

function syncLabStepCompletion(
  exerciseKey: string,
  progressState: ProgressState,
  { autoEscalate = true } = {},
): { progress: ProgressState; stepInfo: StepMasteryInfo | null } {
  const step = getLabStepForExerciseKey(exerciseKey);
  if (!step) return { progress: progressState, stepInfo: null };
  const stepInfo = computeStepMasteryInfo(step, progressState, null, { autoEscalate })!;
  const curDone = progressState.guidedPath?.completedSteps || [];
  const hasStep = curDone.includes(step.id);
  let nextProg = progressState;
  if (stepInfo.passed && !hasStep) {
    nextProg = patchGuidedProgress({ completedSteps: [...curDone, step.id] }) as ProgressState;
  } else if (!stepInfo.passed && hasStep) {
    nextProg = patchGuidedProgress({ completedSteps: curDone.filter((id) => id !== step.id) }) as ProgressState;
  }
  return { progress: nextProg, stepInfo };
}

function getProtectedGeneratedExamIds(progressState: ProgressState | null = null): Set<string> {
  const prog = progressState || (readProgress() as ProgressState);
  const protectedIds = new Set<string>();
  for (const [k, ex] of Object.entries(prog.exercises || {})) {
    if (ex?.cleanMastered) {
      const [examId] = k.split(':');
      if (examId) protectedIds.add(examId);
    }
  }
  return protectedIds;
}

function reconcileLabStepById(stepId: string): ProgressState {
  const step = getAllGuidedLabSteps().find((s) => s.id === stepId);
  if (!step) return readProgress() as ProgressState;
  const curProg = readProgress() as ProgressState;
  const info = computeStepMasteryInfo(step, curProg, readCoachData() as CoachData, { autoEscalate: false });
  const curDone = curProg.guidedPath?.completedSteps || [];
  const hasStep = curDone.includes(step.id);
  if (info?.passed && !hasStep) {
    return patchGuidedProgress({ completedSteps: [...curDone, step.id] }) as ProgressState;
  }
  if (!info?.passed && hasStep) {
    return patchGuidedProgress({ completedSteps: curDone.filter((id) => id !== step.id) }) as ProgressState;
  }
  return curProg;
}

function classifyCompilerError({
  exercise,
  result,
  arExec,
  sqlExec,
  vincoliExec,
  plsqlExec,
  solvedOk,
}: {
  exercise: Exercise;
  result: LinterResult;
  arExec?: LinterResult['arExec'];
  sqlExec?: LinterResult['sqlExec'];
  vincoliExec?: LinterResult['vincoliExec'];
  plsqlExec?: LinterResult['plsqlExec'];
  solvedOk: boolean;
}): { category: 'none' | 'syntax' | 'logic'; detail: string } {
  if (solvedOk) return { category: 'none', detail: '' };
  const crit = result.findings.find((f) => f.severity === 'critical_ai');
  if (crit) return { category: 'logic', detail: crit.title };

  if (exercise.type === 'AR') {
    if (!arExec?.ok && arExec?.compileError) {
      const msg = String(arExec.compileError.message || '');
      const isSchemaTypo = /non definit|non esiste|non trovat|sconosciut|ambigua|inesistent/i.test(msg);
      if (arExec.compileError.kind === 'syntax' || isSchemaTypo) {
        return { category: 'syntax', detail: `Riga ${arExec.compileError.line}: ${msg}` };
      }
      return { category: 'logic', detail: `Riga ${arExec.compileError.line}: ${msg}` };
    }
    if (arExec?.comparison?.checked && arExec.comparison.match === false) {
      return { category: 'logic', detail: arExec.comparison.note || 'Output AR diverso dall atteso' };
    }
  } else if (exercise.type === 'SQL') {
    if (sqlExec && !sqlExec.ok) {
      return { category: 'syntax', detail: sqlExec.error || 'Errore sintassi SQL' };
    }
    if (sqlExec?.comparison?.checked && sqlExec.comparison.match === false) {
      return { category: 'logic', detail: sqlExec.comparison.note || 'Output SQL diverso dall atteso' };
    }
  } else if (exercise.type === 'VINCOLI' && vincoliExec && !vincoliExec.ok) {
    const first = vincoliExec.diagnostics?.[0];
    const msg = first ? `${first.title}: ${first.detail}` : 'Errore compilazione vincoli';
    const isTypo = /syntax|no such table|no such column|near|sconosciut|non trovat|inesistent|parentesi|malformat|apice/i.test(msg);
    return { category: isTypo ? 'syntax' : 'logic', detail: msg };
  } else if (['TRIGGER', 'PLSQL', 'SQL_DINAMICO'].includes(exercise.type) && plsqlExec && !plsqlExec.ok) {
    const first = plsqlExec.diagnostics?.[0];
    const msg = first ? `${first.title}: ${first.detail}` : 'Errore struttura PL/SQL';
    const isTypo = /parentesi|bilanci|punto e virgola|END;|sintassi|non esiste|inesistent|sconosciut|apice/i.test(msg);
    return { category: isTypo ? 'syntax' : 'logic', detail: msg };
  }

  const firstErr = result.findings.find((f) => f.severity === 'error');
  if (firstErr) return { category: 'logic', detail: firstErr.title };
  return { category: 'none', detail: '' };
}

function summarizeCompilerForTutor({
  exam,
  exercise,
  userAnswer,
}: {
  exam: Exam | null;
  exercise: Exercise | null;
  userAnswer: string;
}): string {
  if (!exam || !exercise || !(userAnswer || '').trim()) return '';
  try {
    if (exercise.type === 'AR') {
      const r = compileAndExecuteAR({
        userCode: userAnswer,
        referenceSolution: exercise.solution,
        ddlSeed: exam.sqlSandboxSeed,
        schema: exam.schema,
      }) as NonNullable<LinterResult['arExec']>;
      if (!r.ok && r.compileError) {
        return `ERRORE COMPILATORE AR (riga ${r.compileError.line}, ${r.compileError.kind}): ${r.compileError.message}`;
      }
      return `AR compilata OK (${r.trace?.length || 0} passaggi). Confronto output: ${r.comparison?.note || 'eseguito'}. Output finale: ${r.userResult?.rows?.length ?? 0} righe (${(r.userResult?.columns || []).join(', ')}).`;
    }
    if (exercise.type === 'SQL' && exam.sqlSandboxSeed) {
      const r = executeSqlSandbox({
        ddlSeed: exam.sqlSandboxSeed,
        referenceSql: exercise.referenceSql || null,
        userSql: userAnswer,
      }) as SqlRunResult;
      if (!r.ok) return `ERRORE SQLITE: ${r.error}`;
      return `SQL eseguita OK (${r.userResult?.rows?.length ?? 0} righe). Confronto output: ${r.comparison?.note || 'ok'}.`;
    }
    if (exercise.type === 'VINCOLI') {
      const r = compileVincoli({ code: userAnswer, exam, exercise }) as NonNullable<LinterResult['vincoliExec']>;
      return `Vincoli compilati: ${r.items.filter((i) => i.ok).length}/${r.items.length} OK.${r.diagnostics.length ? ' Errori: ' + r.diagnostics.map((d) => d.title).join('; ') : ''}`;
    }
    if (['TRIGGER', 'PLSQL', 'SQL_DINAMICO'].includes(exercise.type)) {
      const r = compilePlsql({
        code: userAnswer,
        exam,
        exercise,
        isDynamic: exercise.type === 'SQL_DINAMICO',
      }) as NonNullable<LinterResult['plsqlExec']>;
      return `Compilatore PL/SQL (${r.objectType} ${r.objectName}): ${r.ok ? 'Struttura OK' : 'Errori: ' + r.diagnostics.map((d) => d.title).join('; ')}.`;
    }
  } catch {
    /* ignore */
  }
  return '';
}

export const localBackend = {
  async getHealth(): Promise<{
    ok: boolean;
    examsCount: number;
    generatedCount: number;
    exercisesCount: number;
    tutor: TutorStatus;
  }> {
    await bootLocalEngine();
    const all = getAllExams();
    const tutor = await getTutorStatus();
    return {
      ok: true,
      examsCount: (EXAMS as Exam[]).length,
      generatedCount: (readGeneratedExams() as Exam[]).length,
      exercisesCount: all.reduce((acc, e) => acc + e.exercises.length, 0),
      tutor,
    };
  },

  async getExams(): Promise<{ exams: Exam[] }> {
    await bootLocalEngine();
    return { exams: getAllExams() };
  },

  async getCurriculum(): Promise<{
    modules: CurriculumModule[];
    plans: StudyPlan[];
    antiAiCards: AntiAiCard[];
    guidedRooms: GuidedRoom[];
  }> {
    await bootLocalEngine();
    return {
      modules: MODULES as CurriculumModule[],
      plans: STUDY_PLANS as StudyPlan[],
      antiAiCards: ANTI_AI_CARDS as AntiAiCard[],
      guidedRooms: GUIDED_ROOMS as GuidedRoom[],
    };
  },

  async getReports(): Promise<{ reports: ReportMeta[] }> {
    return { reports: getReportsMeta() };
  },

  async getReportContent(slug: string): Promise<ReportMeta & { content: string }> {
    return getReportContentBySlug(slug);
  },

  async getProgress(): Promise<ProgressState> {
    await bootLocalEngine();
    return readProgress() as ProgressState;
  },

  async saveProgress(body: ProgressState): Promise<ProgressState> {
    await bootLocalEngine();
    const cur = readProgress() as ProgressState;
    const next: ProgressState = {
      ...cur,
      ...(body.studyPlan && ['7d', '14d', '30d'].includes(body.studyPlan) ? { studyPlan: body.studyPlan } : {}),
      ...(Array.isArray(body.completedModules) ? { completedModules: body.completedModules } : {}),
      ...(Array.isArray(body.simulations) ? { simulations: body.simulations.slice(0, 40) } : {}),
      ...(Array.isArray(body.errorLog)
        ? {
            errorLog: cur.errorLog.map((existing) => {
              const incoming = body.errorLog.find((x) => x && x.id === existing.id);
              return incoming && incoming.resolved && !existing.resolved
                ? { ...existing, resolved: true, resolvedAt: new Date().toISOString() }
                : existing;
            }),
          }
        : {}),
    };
    return writeProgress(next) as ProgressState;
  },

  async patchExercise(key: string, patch: Record<string, unknown>): Promise<ProgressState> {
    await bootLocalEngine();
    const updated = patchExerciseProgress(key, patch) as ProgressState;
    const { progress: synced } = syncLabStepCompletion(key, updated, { autoEscalate: false });
    return synced;
  },

  async patchGuided(patchIn: Partial<GuidedProgress>): Promise<ProgressState> {
    await bootLocalEngine();
    const patch = { ...(patchIn || {}) };
    if (Array.isArray(patch.completedSteps)) {
      const curProg = readProgress() as ProgressState;
      const curCoach = readCoachData() as CoachData;
      const mergedAnswers = {
        ...(curProg.guidedPath?.quizAnswers || {}),
        ...(patch.quizAnswers || {}),
      };
      const labMap = new Map(getAllGuidedLabSteps().map((s) => [s.id, s]));
      const quizMap = new Map(getAllGuidedQuizSteps().map((s) => [s.id, s]));
      const sanitized = [...new Set(patch.completedSteps)].filter((stepId) => {
        const lab = labMap.get(stepId);
        if (lab) return isLabStepCleanPassed(lab, curProg, curCoach);
        const quiz = quizMap.get(stepId);
        if (quiz) return isQuizStepPassed(quiz, mergedAnswers);
        return true;
      });
      for (const [labId, lab] of labMap.entries()) {
        if (isLabStepCleanPassed(lab, curProg, curCoach) && !sanitized.includes(labId)) {
          sanitized.push(labId);
        }
      }
      patch.completedSteps = sanitized;
    }
    return patchGuidedProgress(patch) as ProgressState;
  },

  async getCoach(): Promise<CoachData> {
    await bootLocalEngine();
    return readCoachData() as CoachData;
  },

  async saveCoachNote(payload: {
    id?: string | null;
    topic: string;
    title: string;
    content: string;
    exerciseKey?: string | null;
    roomId?: string | null;
    pinned?: boolean;
  }): Promise<{ ok: boolean; note: CoachNote | null; coachData: CoachData }> {
    await bootLocalEngine();
    const { data, note } = upsertNote({ ...payload, author: 'student' });
    return { ok: true, note: note as CoachNote | null, coachData: data as CoachData };
  },

  async deleteCoachNote(id: string): Promise<{ ok: boolean; coachData: CoachData }> {
    await bootLocalEngine();
    return { ok: true, coachData: deleteNote(id) as CoachData };
  },

  async saveCoachMission(payload: {
    id?: string | null;
    title: string;
    reason?: string;
    topic?: string;
    targetStepId?: string | null;
    targetExerciseKey?: string | null;
    priority?: 'alta' | 'media' | 'bassa';
    done?: boolean;
  }): Promise<{ ok: boolean; mission: CoachMission | null; coachData: CoachData }> {
    await bootLocalEngine();
    const { data, mission } = addOrUpdateMission({ ...payload, createdBy: 'student' });
    return { ok: true, mission: mission as CoachMission | null, coachData: data as CoachData };
  },

  async toggleCoachMission(id: string, done: boolean): Promise<{ ok: boolean; coachData: CoachData }> {
    await bootLocalEngine();
    return { ok: true, coachData: toggleMission(id, done) as CoachData };
  },

  async deleteCoachMission(id: string): Promise<{ ok: boolean; coachData: CoachData }> {
    await bootLocalEngine();
    return { ok: true, coachData: deleteMission(id) as CoachData };
  },

  async clearEditorAnnotations(exerciseKey: string): Promise<{ ok: boolean; coachData: CoachData }> {
    await bootLocalEngine();
    return { ok: true, coachData: clearEditorAnnotations(exerciseKey) as CoachData };
  },

  async resolveCoachError(id: string): Promise<{ ok: boolean; progress: ProgressState }> {
    await bootLocalEngine();
    const { progress } = resolveErrorEntry({ id });
    return { ok: true, progress: progress as ProgressState };
  },

  async lint(payload: {
    examId: string;
    exerciseId: string;
    code: string;
    restructuringState?: RestructuringState;
    recordErrors?: boolean;
  }): Promise<LinterResult> {
    await bootLocalEngine();
    const { examId, exerciseId, code, restructuringState, recordErrors = false } = payload;
    const { exam, exercise } = findExamAndExercise(examId, exerciseId);
    if (!exam || !exercise) throw new Error('Esercizio non trovato.');

    const result = runSangiovanniLinter({
      exerciseType: exercise.type,
      code: code || '',
      exercise,
      schema: exam.schema,
      restructuringState,
    }) as LinterResult;

    const extraFindings: LinterResult['findings'] = [];
    let arExec: LinterResult['arExec'] = null;
    let vincoliExec: LinterResult['vincoliExec'] = null;
    let plsqlExec: LinterResult['plsqlExec'] = null;
    let sqlExec: LinterResult['sqlExec'] = null;

    if (exercise.type === 'AR' && (code || '').trim()) {
      arExec = compileAndExecuteAR({
        userCode: code || '',
        referenceSolution: exercise.solution,
        ddlSeed: exam.sqlSandboxSeed,
        schema: exam.schema,
      }) as NonNullable<LinterResult['arExec']>;
      if (!arExec.ok && arExec.compileError) {
        extraFindings.push({
          severity: 'error',
          ruleId: 'AR_COMPILE_ERROR',
          title: `Errore Compilatore AR (riga ${arExec.compileError.line}): ${arExec.compileError.kind === 'syntax' ? 'Sintassi' : 'Schema/Logica'}`,
          detail: arExec.compileError.message,
          fix: arExec.compileError.fix || "Controlla la sintassi e lo schema dell'espressione AR.",
        });
      } else if (arExec.ok) {
        if (arExec.warnings?.length) extraFindings.push(...arExec.warnings);
        if (arExec.comparison?.checked && arExec.comparison.match === false) {
          extraFindings.push({
            severity: 'error',
            ruleId: 'AR_LOGIC_MISMATCH',
            title: "Errore Logico AR: l'output non coincide con la soluzione attesa",
            detail: arExec.comparison.note,
            fix: 'Espandi la traccia passo-passo qui sotto per vedere quale relazione intermedia (S1, S2, ...) diverge.',
          });
        }
      }
    } else if (exercise.type === 'SQL' && exam.sqlSandboxSeed && (code || '').trim()) {
      sqlExec = executeSqlSandbox({
        ddlSeed: exam.sqlSandboxSeed,
        referenceSql: exercise.referenceSql || null,
        userSql: code || '',
      }) as SqlRunResult;
      if (!sqlExec.ok && sqlExec.error) {
        extraFindings.push({
          severity: 'error',
          ruleId: 'SQL_COMPILE_ERROR',
          title: 'Errore Compilatore SQLite',
          detail: sqlExec.error,
          fix: 'Controlla sintassi SQL, nomi delle colonne/tabelle e clausole GROUP BY.',
        });
      } else if (sqlExec.ok && sqlExec.comparison?.checked && sqlExec.comparison.match === false) {
        extraFindings.push({
          severity: 'error',
          ruleId: 'SQL_LOGIC_MISMATCH',
          title: "Errore Logico SQL: l'output non coincide con la soluzione attesa",
          detail: sqlExec.comparison.note,
          fix: 'Confronta il tuo output con le viste intermedie e i dati di test.',
        });
      }
    } else if (exercise.type === 'VINCOLI' && (code || '').trim()) {
      vincoliExec = compileVincoli({ code: code || '', exam, exercise }) as NonNullable<LinterResult['vincoliExec']>;
      for (const d of vincoliExec.diagnostics || []) {
        extraFindings.push({
          severity: (d.severity === 'warning' ? 'warning' : 'error') as 'warning' | 'error',
          ruleId: 'VINC_COMPILE',
          title: d.title,
          detail: d.detail,
          fix: d.fix,
        });
      }
    } else if (['TRIGGER', 'PLSQL', 'SQL_DINAMICO'].includes(exercise.type) && (code || '').trim()) {
      plsqlExec = compilePlsql({
        code: code || '',
        exam,
        exercise,
        isDynamic: exercise.type === 'SQL_DINAMICO',
      }) as NonNullable<LinterResult['plsqlExec']>;
      for (const d of plsqlExec.diagnostics || []) {
        extraFindings.push({
          severity: (d.severity === 'warning' ? 'warning' : 'error') as 'warning' | 'error',
          ruleId: 'PLSQL_COMPILE',
          title: d.title,
          detail: d.detail,
          fix: d.fix,
        });
      }
    }

    if (extraFindings.length > 0) {
      const baseFindings = result.findings.filter((f) => f.severity !== 'ok');
      result.findings = [...extraFindings, ...baseFindings];
      const crit = result.findings.filter((f) => f.severity === 'critical_ai').length;
      const errs = result.findings.filter((f) => f.severity === 'error').length;
      const warns = result.findings.filter((f) => f.severity === 'warning').length;
      result.summary = { criticalAi: crit, errors: errs, warnings: warns };
      result.score = Math.max(0, 100 - crit * 35 - errs * 18 - warns * 6);
    }

    if (recordErrors && result.findings.length > 0) {
      logErrors(`${examId}:${exerciseId}`, result.findings);
    }

    const exerciseKey = `${examId}:${exerciseId}`;
    const effectiveCode =
      exercise.type === 'RISTRUTTURAZIONE'
        ? restructuringState?.logicalSchemaText || code || ''
        : code || '';
    const hasCode = Boolean(effectiveCode.trim());

    let solvedOk = false;
    if (hasCode && result.summary.criticalAi === 0 && result.summary.errors === 0) {
      if (exercise.type === 'AR') {
        solvedOk = Boolean(
          arExec?.ok &&
            (arExec.comparison?.checked ? arExec.comparison.match === true : result.score >= 90),
        );
      } else if (exercise.type === 'SQL') {
        solvedOk = exam.sqlSandboxSeed
          ? Boolean(
              sqlExec?.ok &&
                (sqlExec.comparison?.checked ? sqlExec.comparison.match === true : result.score >= 90),
            )
          : result.score >= 90 && effectiveCode.trim().length > 15;
      } else if (exercise.type === 'VINCOLI') {
        solvedOk = Boolean(vincoliExec?.ok && (vincoliExec.items?.length || 0) > 0 && result.score >= 90);
      } else if (['TRIGGER', 'PLSQL', 'SQL_DINAMICO'].includes(exercise.type)) {
        solvedOk = Boolean(plsqlExec?.ok && result.score >= 90);
      } else if (exercise.type === 'RISTRUTTURAZIONE') {
        solvedOk = result.score >= 90 && effectiveCode.trim().length > 15;
      }
    }

    let telemetry: StrictTelemetry | null = null;
    let exerciseProgress: ExerciseProgress | null = null;
    let updatedProgress: ProgressState | null = null;
    let stepInfo: StepMasteryInfo | null = null;
    let coachData: CoachData | null = null;

    if (hasCode) {
      const compiledOk = arExec
        ? arExec.ok
        : sqlExec
          ? sqlExec.ok
          : vincoliExec
            ? vincoliExec.ok
            : plsqlExec
              ? plsqlExec.ok
              : result.summary.errors === 0;
      const logicMatch = arExec?.comparison?.checked
        ? arExec.comparison.match
        : sqlExec?.comparison?.checked
          ? sqlExec.comparison.match
          : null;
      const firstErr = result.findings.find((f) => f.severity === 'critical_ai' || f.severity === 'error');
      recordExerciseAttempt(exerciseKey, {
        source: 'compiler',
        score: result.score,
        compiledOk,
        logicMatch,
        errorSummary: firstErr ? `${firstErr.title} — ${firstErr.detail}`.slice(0, 220) : null,
        code: effectiveCode,
      });

      const errClass = classifyCompilerError({
        exercise,
        result,
        arExec,
        sqlExec,
        vincoliExec,
        plsqlExec,
        solvedOk,
      });

      const outcome = recordCompilerOutcome(exerciseKey, {
        code: exercise.type === 'RISTRUTTURAZIONE' ? undefined : code,
        restructuringState: exercise.type === 'RISTRUTTURAZIONE' ? restructuringState : undefined,
        score: result.score,
        solvedOk,
        errorCategory: errClass.category,
        errorDetail: errClass.detail,
      });

      if (solvedOk) clearEditorAnnotations(exerciseKey);

      const synced = syncLabStepCompletion(exerciseKey, outcome.progress as ProgressState, { autoEscalate: true });
      updatedProgress = synced.progress;
      stepInfo = synced.stepInfo;
      coachData = readCoachData() as CoachData;
      exerciseProgress = updatedProgress.exercises[exerciseKey];
      telemetry = evaluateStrictEligibility(exerciseProgress) as StrictTelemetry;
    }

    const suggestAutoVariant = Boolean(
      solvedOk && telemetry && !telemetry.cleanMastered && stepInfo && !stepInfo.passed,
    );

    return {
      ...result,
      arExec,
      sqlExec,
      vincoliExec,
      plsqlExec,
      solvedOk,
      telemetry,
      exerciseProgress,
      progress: updatedProgress,
      coachData,
      stepInfo,
      suggestAutoVariant,
    };
  },

  async runSql(payload: { examId: string; exerciseId: string; userSql: string }): Promise<SqlRunResult> {
    await bootLocalEngine();
    const { examId, exerciseId, userSql } = payload;
    const { exam, exercise } = findExamAndExercise(examId, exerciseId);
    if (!exam || !exercise) throw new Error('Esercizio non trovato.');
    if (!exam.sqlSandboxSeed) return { ok: false, error: 'Questa traccia non ha una sandbox SQL.' };

    const lint = runSangiovanniLinter({
      exerciseType: 'SQL',
      code: userSql || '',
      exercise,
      schema: exam.schema,
    }) as LinterResult;

    const exec = executeSqlSandbox({
      ddlSeed: exam.sqlSandboxSeed,
      referenceSql: exercise.referenceSql || null,
      userSql: userSql || '',
    }) as SqlRunResult;

    const sqlExtraFindings: LinterResult['findings'] = [];
    if (!exec.ok && exec.error) {
      sqlExtraFindings.push({
        severity: 'error',
        ruleId: 'SQL_COMPILE_ERROR',
        title: 'Errore Compilatore SQLite',
        detail: exec.error,
        fix: 'Controlla sintassi SQL, nomi delle colonne/tabelle e clausole GROUP BY.',
      });
    } else if (exec.ok && exec.comparison?.checked && exec.comparison.match === false) {
      sqlExtraFindings.push({
        severity: 'error',
        ruleId: 'SQL_LOGIC_MISMATCH',
        title: "Errore Logico SQL: l'output non coincide con la soluzione attesa",
        detail: exec.comparison.note,
        fix: 'Confronta il tuo output con le viste intermedie e i dati di test.',
      });
    }
    if (sqlExtraFindings.length > 0) {
      const baseFindings = lint.findings.filter((f) => f.severity !== 'ok');
      lint.findings = [...sqlExtraFindings, ...baseFindings];
      const crit = lint.findings.filter((f) => f.severity === 'critical_ai').length;
      const errs = lint.findings.filter((f) => f.severity === 'error').length;
      const warns = lint.findings.filter((f) => f.severity === 'warning').length;
      lint.summary = { criticalAi: crit, errors: errs, warnings: warns };
      lint.score = Math.max(0, 100 - crit * 35 - errs * 18 - warns * 6);
    }

    if (lint.findings.some((f) => f.severity === 'critical_ai' || f.severity === 'error')) {
      logErrors(`${examId}:${exerciseId}`, lint.findings);
    }

    const exerciseKey = `${examId}:${exerciseId}`;
    const solvedOk = Boolean(
      (userSql || '').trim() &&
        exec.ok &&
        lint.summary.criticalAi === 0 &&
        lint.summary.errors === 0 &&
        (exec.comparison?.checked ? exec.comparison.match === true : lint.score >= 90),
    );

    let telemetry: StrictTelemetry | null = null;
    let exerciseProgress: ExerciseProgress | null = null;
    let updatedProgress: ProgressState | null = null;
    let stepInfo: StepMasteryInfo | null = null;
    let coachData: CoachData | null = null;

    if ((userSql || '').trim()) {
      const firstErr = !exec.ok
        ? exec.error
        : exec.comparison?.match === false
          ? exec.comparison.note
          : lint.findings.find((f) => f.severity === 'critical_ai' || f.severity === 'error')?.title || null;
      recordExerciseAttempt(exerciseKey, {
        source: 'sql_sandbox',
        score: lint.score,
        compiledOk: exec.ok,
        logicMatch: exec.comparison?.checked ? exec.comparison.match : null,
        errorSummary: firstErr ? String(firstErr).slice(0, 220) : null,
        code: userSql || '',
      });

      const errClass = classifyCompilerError({ exercise, result: lint, sqlExec: exec, solvedOk });
      const outcome = recordCompilerOutcome(exerciseKey, {
        code: userSql,
        score: lint.score,
        solvedOk,
        errorCategory: errClass.category,
        errorDetail: errClass.detail,
      });
      if (solvedOk) clearEditorAnnotations(exerciseKey);
      const synced = syncLabStepCompletion(exerciseKey, outcome.progress as ProgressState, { autoEscalate: true });
      updatedProgress = synced.progress;
      stepInfo = synced.stepInfo;
      coachData = readCoachData() as CoachData;
      exerciseProgress = updatedProgress.exercises[exerciseKey];
      telemetry = evaluateStrictEligibility(exerciseProgress) as StrictTelemetry;
    }

    const suggestAutoVariant = Boolean(
      solvedOk && telemetry && !telemetry.cleanMastered && stepInfo && !stepInfo.passed,
    );

    return {
      ...exec,
      lint,
      solvedOk,
      telemetry,
      exerciseProgress,
      progress: updatedProgress,
      coachData,
      stepInfo,
      suggestAutoVariant,
    };
  },

  async getSeedTables(
    examId: string,
  ): Promise<{ ok: boolean; tables: Record<string, { count: number; columns: string[]; rows: Record<string, unknown>[] }> }> {
    await bootLocalEngine();
    const exam = getAllExams().find((e) => e.id === examId);
    if (!exam) throw new Error('Traccia non trovata.');
    if (exam.sqlSandboxSeed) {
      const tables = inspectSeedTables(exam.sqlSandboxSeed) as Record<
        string,
        { count: number; columns: string[]; rows: Record<string, unknown>[] }
      >;
      return { ok: true, tables };
    }
    const hintText = (exam.exercises || []).map((e) => `${e.prompt || ''}\n${e.solution || ''}`).join('\n');
    const { tables: arTables } = loadArDataset({ schema: exam.schema, hintText }) as {
      tables: Map<string, { name: string; columns: { name: string }[]; rows: unknown[][] }>;
    };
    const preview: Record<string, { count: number; columns: string[]; rows: Record<string, unknown>[] }> = {};
    for (const rel of arTables.values()) {
      const cols = rel.columns.map((c) => c.name);
      preview[rel.name] = {
        count: rel.rows.length,
        columns: cols,
        rows: rel.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]]))),
      };
    }
    return { ok: true, tables: preview };
  },

  async getAiSettings(): Promise<AiSettings> {
    await bootLocalEngine();
    return getAiSettings();
  },

  async saveAiSettings(patch: Partial<AiSettings>): Promise<{ settings: AiSettings; tutor: TutorStatus }> {
    await bootLocalEngine();
    const settings = saveAiSettings(patch);
    const tutor = await getTutorStatus(true);
    return { settings, tutor };
  },

  async detectAiProviders(force = true): Promise<{ providers: DetectedProvider[]; tutor: TutorStatus }> {
    await bootLocalEngine();
    const providers = await detectAiProviders(force);
    const tutor = await getTutorStatus(false);
    return { providers, tutor };
  },

  async getTutorModels(refresh = false, provider?: AiProviderId): Promise<{ live: boolean; defaultModelId: string; models: AgyModelInfo[] }> {
    await bootLocalEngine();
    return fetchModelsForProvider(provider, refresh);
  },

  async getGlobalTutorMemory(): Promise<{ ok: boolean; globalChat: TutorChatMessage[] }> {
    await bootLocalEngine();
    return { ok: true, globalChat: getGlobalChatMemory() as TutorChatMessage[] };
  },

  async getExerciseTutorMemory(exerciseKey: string): Promise<{ ok: boolean } & ExerciseTutorMemory> {
    await bootLocalEngine();
    return { ok: true, ...(getExerciseMemory(exerciseKey) as ExerciseTutorMemory) };
  },

  async clearGlobalTutorMemory(): Promise<{ ok: boolean; globalChat: TutorChatMessage[] }> {
    await bootLocalEngine();
    clearGlobalChat();
    return { ok: true, globalChat: [] };
  },

  async clearExerciseTutorMemory(exerciseKey: string): Promise<{ ok: boolean } & ExerciseTutorMemory> {
    await bootLocalEngine();
    return { ok: true, ...(clearExerciseChat(exerciseKey) as ExerciseTutorMemory) };
  },

  async getTutorPrompt(payload: {
    examId?: string;
    exerciseId?: string;
    userAnswer: string;
    mode: string;
    question?: string;
    restructuringState?: RestructuringState;
  }): Promise<{ ok: boolean; prompt: string; linterResult: LinterResult | null }> {
    await bootLocalEngine();
    const { examId, exerciseId, userAnswer, mode = 'grade', question, restructuringState } = payload;
    const { exam, exercise } = findExamAndExercise(examId, exerciseId);
    const exerciseKey = exam && exercise ? `${exam.id}:${exercise.id}` : null;
    const linterResult =
      exam && exercise
        ? (runSangiovanniLinter({
            exerciseType: exercise.type,
            code: userAnswer || '',
            exercise,
            schema: exam.schema,
            restructuringState,
          }) as LinterResult)
        : null;
    const curProgress = readProgress() as ProgressState;
    const curCoach = readCoachData() as CoachData;
    const labStep = getLabStepForExerciseKey(exerciseKey);
    const stepInfo = labStep ? computeStepMasteryInfo(labStep, curProgress, curCoach) : null;
    const continuityContext = buildContinuityContext({
      exerciseKey,
      progress: curProgress,
      allExams: getAllExams(),
      coachData: curCoach,
      stepInfo,
    });
    const compilerSummary = summarizeCompilerForTutor({ exam, exercise, userAnswer });
    const prompt = buildTutorPrompt({
      exam,
      exercise,
      userAnswer,
      linterResult,
      compilerSummary,
      continuityContext,
      mode,
      question,
      imagePath: null,
      restructuringState,
      availableRoomsSummary: !exerciseKey || mode === 'coach_plan' ? buildAvailableRoomsSummary() : undefined,
    });
    return { ok: true, prompt, linterResult };
  },

  async generateExamOrExercise(payload: {
    kind: 'exercise' | 'exam';
    exerciseType?: string;
    format?: string;
    difficulty: 'base' | 'esame' | '30L';
    topic?: string;
    model?: string;
    linkedStepId?: string;
    focusContext?: {
      stepTitle?: string;
      exerciseTitle?: string;
      patterns?: string[];
      samplePrompt?: string;
      excludeDomains?: string[];
    };
  }): Promise<{
    ok: boolean;
    exam?: Exam;
    error?: string;
    offlineFallback?: boolean;
    modelUsed?: { id: string; label: string };
    elapsedMs?: number;
    sandboxVerified?: boolean;
    copyablePrompt?: string;
  }> {
    await bootLocalEngine();
    const {
      kind = 'exercise',
      exerciseType = 'SQL',
      format = 'COMPLETO_2_5H',
      difficulty = 'esame',
      topic = '',
      model,
      focusContext = null,
      linkedStepId = null,
    } = payload;

    const prompt = buildGeneratorPrompt({ kind, exerciseType, format, difficulty, topic, focusContext });
    const timeoutMs = kind === 'exam' ? 300000 : 180000;
    const result = await runAiPrompt({ prompt, model, timeoutMs });
    if (!result.ok || !result.response) {
      return { ...result, copyablePrompt: prompt };
    }

    try {
      const parsed = extractJsonObject(result.response);
      const { exam, sandboxVerified } = buildGeneratedExamObject({
        parsed,
        kind,
        format,
        difficulty,
        modelUsed: result.modelUsed,
        linkedStepId,
      });
      addGeneratedExam(exam, getProtectedGeneratedExamIds());
      return {
        ok: true,
        exam: exam as Exam,
        modelUsed: result.modelUsed,
        elapsedMs: result.elapsedMs,
        sandboxVerified,
      };
    } catch (err) {
      return {
        ok: false,
        modelUsed: result.modelUsed,
        elapsedMs: result.elapsedMs,
        error: `Output generato non in formato JSON pulito (${err instanceof Error ? err.message : String(err)}). Riprova o usa un modello più capace.`,
        copyablePrompt: prompt,
      };
    }
  },

  async reviewWithTutor(payload: {
    examId?: string;
    exerciseId?: string;
    userAnswer: string;
    mode: string;
    question?: string;
    imageDataUrl?: string | null;
    model?: string;
    restructuringState?: RestructuringState;
  }): Promise<{
    ok: boolean;
    response?: string;
    error?: string;
    offlineFallback?: boolean;
    copyablePrompt?: string;
    linterResult?: LinterResult | null;
    uploadedImage?: string | null;
    modelUsed?: { id: string; label: string };
    elapsedMs?: number;
    exerciseMemory?: ExerciseTutorMemory | null;
    globalChat?: TutorChatMessage[] | null;
    executedActions?: TutorExecutedAction[];
    generatedExam?: Exam | null;
    navigateToStep?: { stepId: string; reason: string } | null;
    updatedEditorDraft?: string | null;
    coachData?: CoachData | null;
    telemetry?: StrictTelemetry | null;
    exerciseProgress?: ExerciseProgress | null;
    progress?: ProgressState | null;
    stepInfo?: StepMasteryInfo | null;
  }> {
    await bootLocalEngine();
    const {
      examId,
      exerciseId,
      userAnswer,
      mode = 'grade',
      question,
      imageDataUrl,
      model,
      restructuringState,
    } = payload;
    const { exam, exercise } = findExamAndExercise(examId, exerciseId);
    const exerciseKey = exam && exercise ? `${exam.id}:${exercise.id}` : null;

    let imagePath: string | null = null;
    if (imageDataUrl) {
      imagePath = await saveTempPaperImage(imageDataUrl);
    }

    const linterResult =
      exam && exercise
        ? (runSangiovanniLinter({
            exerciseType: exercise.type,
            code: userAnswer || '',
            exercise,
            schema: exam.schema,
            restructuringState,
          }) as LinterResult)
        : null;

    const effectiveMode = imageDataUrl ? 'paper_photo' : mode;
    const curProgress = readProgress() as ProgressState;
    const curCoach = readCoachData() as CoachData;
    const labStep = getLabStepForExerciseKey(exerciseKey);
    const preStepInfo = labStep ? computeStepMasteryInfo(labStep, curProgress, curCoach) : null;

    const continuityContext = buildContinuityContext({
      exerciseKey,
      progress: curProgress,
      allExams: getAllExams(),
      coachData: curCoach,
      stepInfo: preStepInfo,
      pendingAiRequest: Boolean(exerciseKey),
    });
    const compilerSummary = summarizeCompilerForTutor({ exam, exercise, userAnswer });

    const prompt = buildTutorPrompt({
      exam,
      exercise,
      userAnswer,
      linterResult,
      compilerSummary,
      continuityContext,
      mode: effectiveMode,
      question,
      imagePath,
      restructuringState,
      availableRoomsSummary:
        !exerciseKey || effectiveMode === 'coach_plan' || effectiveMode === 'ask'
          ? buildAvailableRoomsSummary()
          : undefined,
    });

    if (exerciseKey && (userAnswer || '').trim()) {
      recordExerciseAttempt(exerciseKey, {
        source: `tutor_${effectiveMode}`,
        score: linterResult?.score ?? null,
        compiledOk: null,
        logicMatch: null,
        errorSummary:
          linterResult?.findings?.find((f) => f.severity === 'critical_ai' || f.severity === 'error')?.title || null,
        code: userAnswer,
      });
    }

    const result = await runAiPrompt({ prompt, model, imageDataUrl });

    let exerciseMemory: ExerciseTutorMemory | null = null;
    let globalChat: TutorChatMessage[] | null = null;
    let telemetry: StrictTelemetry | null = null;
    let exerciseProgress: ExerciseProgress | null = null;
    let updatedProgress: ProgressState | null = null;
    let updatedCoachData: CoachData | null = null;
    let executedActions: TutorExecutedAction[] = [];
    let generatedExam: Exam | null = null;
    let navigateToStep: { stepId: string; reason: string } | null = null;
    let updatedEditorDraft: string | null = null;
    let stepInfo: StepMasteryInfo | null = preStepInfo;
    let cleanResponse = result.response || '';

    if (result.ok && result.response) {
      const modeLabels: Record<string, string> = {
        grade: 'Correggi come Mara Sangiovanni',
        hint: 'Chiedi un indizio (no spoiler)',
        explain: 'Spiega da zero questo esercizio',
        paper_photo: 'Valuta foto del foglio cartaceo',
        coach_plan: question || 'Aggiorna Piano & Missioni col Coach AI',
        ask: question || 'Domanda al Tutor',
      };
      const userLabel =
        effectiveMode === 'ask' || effectiveMode === 'coach_plan'
          ? question || modeLabels[effectiveMode]
          : modeLabels[effectiveMode] || effectiveMode;
      const elapsedSec = result.elapsedMs ? (result.elapsedMs / 1000).toFixed(1) : undefined;

      const parsed = parseTutorActions(result.response) as { cleanText: string; actions: Record<string, unknown>[] };
      cleanResponse = parsed.cleanText || result.response;

      if (exerciseKey) {
        recordAiInteraction(exerciseKey, userLabel);
      }

      const generateVariantFn =
        exam && exercise
          ? async ({
              focusPatterns,
              focusNote,
              difficulty,
            }: {
              focusPatterns?: string[];
              focusNote?: string;
              difficulty?: 'base' | 'esame' | '30L';
            }) => {
              const existingVariants = (readGeneratedExams() as Exam[]).filter(
                (g) => labStep && g.linkedStepId === labStep.id,
              );
              const diff: 'base' | 'esame' | '30L' =
                difficulty ||
                (labStep?.difficulty === '30L' ? '30L' : labStep?.difficulty === 'Esame' ? 'esame' : 'base');
              return localBackend.generateExamOrExercise({
                kind: 'exercise',
                exerciseType: exercise.type,
                difficulty: diff,
                model,
                linkedStepId: labStep?.id || undefined,
                focusContext: {
                  stepTitle: labStep?.title || exercise.title,
                  exerciseTitle: exercise.title,
                  patterns: focusPatterns?.length ? focusPatterns : exercise.patterns,
                  samplePrompt: `${exercise.prompt}${focusNote ? `\n[FOCUS RECUPERO COACH: ${focusNote}]` : ''}`,
                  excludeDomains: [exam.domainName, ...existingVariants.map((v) => v.domainName)].filter(Boolean),
                },
              });
            }
          : null;

      if (parsed.actions.length > 0) {
        const actionOutcome = await executeTutorActions({
          actions: parsed.actions,
          exerciseKey,
          exerciseType: exercise?.type || null,
          stepId: labStep?.id || null,
          roomId: labStep?.roomId || null,
          modelLabel: result.modelUsed?.label || null,
          generateVariantFn,
          reconcileStepFn: reconcileLabStepById,
        });
        executedActions = actionOutcome.executedActions as TutorExecutedAction[];
        generatedExam = actionOutcome.generatedExam as Exam | null;
        navigateToStep = actionOutcome.navigateToStep as { stepId: string; reason: string } | null;
        updatedEditorDraft = actionOutcome.updatedEditorDraft as string | null;
        updatedCoachData = actionOutcome.coachData as CoachData;
        updatedProgress = actionOutcome.progress as ProgressState;
      } else {
        updatedCoachData = readCoachData() as CoachData;
        updatedProgress = readProgress() as ProgressState;
      }

      if (exerciseKey) {
        const synced = syncLabStepCompletion(exerciseKey, updatedProgress, { autoEscalate: true });
        updatedProgress = synced.progress;
        stepInfo = synced.stepInfo;
        updatedCoachData = readCoachData() as CoachData;
        exerciseProgress = updatedProgress.exercises[exerciseKey];
        telemetry = evaluateStrictEligibility(exerciseProgress) as StrictTelemetry;

        appendExerciseMessage(exerciseKey, { role: 'user', mode: effectiveMode, text: userLabel });
        appendExerciseMessage(exerciseKey, {
          role: 'assistant',
          mode: effectiveMode,
          text: cleanResponse,
          modelLabel: result.modelUsed?.label,
          elapsedSec,
          actions: executedActions,
        });
        exerciseMemory = getExerciseMemory(exerciseKey) as ExerciseTutorMemory;
      } else {
        appendGlobalMessage({ role: 'user', text: userLabel });
        appendGlobalMessage({
          role: 'assistant',
          text: cleanResponse,
          modelLabel: result.modelUsed?.label,
          elapsedSec,
          actions: executedActions,
        });
        globalChat = getGlobalChatMemory() as TutorChatMessage[];
      }
    }

    return {
      ...result,
      response: cleanResponse,
      copyablePrompt: prompt,
      linterResult,
      uploadedImage: imagePath ? imagePath.split(/[\\/]/).pop() || null : null,
      exerciseMemory,
      globalChat,
      executedActions,
      generatedExam,
      navigateToStep,
      updatedEditorDraft,
      coachData: updatedCoachData,
      telemetry,
      exerciseProgress,
      progress: updatedProgress,
      stepInfo,
    };
  },

  async deleteGeneratedExam(
    examId: string,
  ): Promise<{ ok: boolean; deleted: boolean; progress?: ProgressState | null; coachData?: CoachData | null }> {
    await bootLocalEngine();
    const existing = (readGeneratedExams() as Exam[]).find((g) => g.id === examId);
    const out = deleteGeneratedExamFromStore(examId) as { deleted: boolean };
    let progress = deleteExerciseProgressByPrefix(examId) as ProgressState;
    deleteExerciseMemoryByPrefix(examId);
    for (const ex of existing?.exercises || []) {
      clearEditorAnnotations(`${examId}:${ex.id}`);
    }
    if (existing?.linkedStepId) {
      progress = reconcileLabStepById(existing.linkedStepId);
    }
    return { ok: true, ...out, progress, coachData: readCoachData() as CoachData };
  },

  async exportFullBackup(): Promise<FullBackupBundle> {
    await bootLocalEngine();
    return exportAllBackupData() as FullBackupBundle;
  },

  async importFullBackup(payload: unknown): Promise<{ ok: boolean; progress: ProgressState; coachData: CoachData; exams: Exam[] }> {
    await bootLocalEngine();
    importAllBackupData(payload);
    return {
      ok: true,
      progress: readProgress() as ProgressState,
      coachData: readCoachData() as CoachData,
      exams: getAllExams(),
    };
  },
};
