import { readStore, writeStore } from './storageAdapter.mjs';

const STORE_KEY = 'progress';

const DEFAULT_PROGRESS = {
  studyPlan: '14d', // '7d' | '14d' | '30d'
  completedModules: [],
  guidedPath: {
    completedSteps: [],
    quizAnswers: {}, // { [questionId]: selectedOptionIndex }
    currentStepByPlan: {}, // { '7d': stepId, '14d': stepId, '30d': stepId }
  },
  exercises: {},
  errorLog: [], // [{ id, exerciseKey, ruleId, severity, title, fix, source, createdAt, resolved }]
  simulations: [],
  updatedAt: null,
};

// Hard-floor 30L Autonomy Policy (server-enforced, tamper-proof):
// - 0 AI assistance / edits / annotations before passing
// - 0 solution peeks before passing
// - Strict on Logic (max 1 logic error), tolerant on Syntax typos (max 3 total compiles)
export const STRICT_MASTERY_RULES = {
  maxAiRequests: 0,
  maxCompilerAttempts: 3,
  maxLogicErrors: 1,
  allowSolutionBeforeMastery: false,
};

const MAX_WATERMARK_EVENTS = 30;

export function readProgress() {
  try {
    const parsed = readStore(STORE_KEY, DEFAULT_PROGRESS);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      guidedPath: {
        ...DEFAULT_PROGRESS.guidedPath,
        ...(parsed.guidedPath || {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

export function patchGuidedProgress(patch) {
  const cur = readProgress();
  const prev = cur.guidedPath || DEFAULT_PROGRESS.guidedPath;
  cur.guidedPath = {
    completedSteps: Array.isArray(patch.completedSteps) ? patch.completedSteps : prev.completedSteps,
    quizAnswers: patch.quizAnswers ? { ...prev.quizAnswers, ...patch.quizAnswers } : prev.quizAnswers,
    currentStepByPlan: patch.currentStepByPlan
      ? { ...prev.currentStepByPlan, ...patch.currentStepByPlan }
      : prev.currentStepByPlan,
  };
  return writeProgress(cur);
}

export function writeProgress(nextState) {
  const merged = {
    ...DEFAULT_PROGRESS,
    ...nextState,
    updatedAt: new Date().toISOString(),
  };
  return writeStore(STORE_KEY, merged);
}

function defaultExerciseEntry() {
  return {
    status: 'todo',
    draft: '',
    previousDraftBeforeAi: null,
    attempts: 0,
    compilerAttempts: 0,
    syntaxErrors: 0,
    logicErrors: 0,
    aiRequests: 0,
    aiAssisted: false,
    aiEdited: false,
    solutionOpened: false,
    cleanMastered: false,
    lastCompiledOk: false,
    watermarkEvents: [],
  };
}

function pushWatermarkEvent(events = [], type, detail = '') {
  const list = Array.isArray(events) ? [...events] : [];
  list.push({
    ts: new Date().toISOString(),
    type,
    ...(detail ? { detail: String(detail).slice(0, 180) } : {}),
  });
  return list.slice(-MAX_WATERMARK_EVENTS);
}

export function evaluateStrictEligibility(entry = {}) {
  const aiRequests = Number(entry.aiRequests || 0);
  const aiAssisted = Boolean(entry.aiAssisted || aiRequests > 0);
  const aiEdited = Boolean(entry.aiEdited);
  const compilerAttempts = Number(entry.compilerAttempts || 0);
  const syntaxErrors = Number(entry.syntaxErrors || 0);
  const logicErrors = Number(entry.logicErrors || 0);
  const solutionOpened = Boolean(entry.solutionOpened);
  const cleanMastered = Boolean(entry.cleanMastered);
  const hasWatermark = aiAssisted || aiEdited || solutionOpened;

  const reasons = [];
  if (aiAssisted || aiRequests > STRICT_MASTERY_RULES.maxAiRequests) {
    reasons.push(
      `Watermark AI attivo (${aiRequests} richieste AI${aiEdited ? ' + scheletro guidato' : ''}): sulla verifica servono 0 aiuti AI`,
    );
  }
  if (logicErrors > STRICT_MASTERY_RULES.maxLogicErrors) {
    reasons.push(
      `Errori logici: ${logicErrors} (soglia 30L: massimo ${STRICT_MASTERY_RULES.maxLogicErrors})`,
    );
  }
  if (compilerAttempts > STRICT_MASTERY_RULES.maxCompilerAttempts) {
    reasons.push(
      `Compilazioni totali: ${compilerAttempts} (soglia 30L: massimo ${STRICT_MASTERY_RULES.maxCompilerAttempts}, inclusi i typo)`,
    );
  }
  if (solutionOpened && !STRICT_MASTERY_RULES.allowSolutionBeforeMastery) {
    reasons.push('Soluzione ufficiale aperta prima del superamento autonomo');
  }

  return {
    eligible: reasons.length === 0,
    hasWatermark,
    aiRequests,
    aiAssisted,
    aiEdited,
    compilerAttempts,
    syntaxErrors,
    logicErrors,
    solutionOpened,
    cleanMastered,
    watermarkEvents: Array.isArray(entry.watermarkEvents) ? entry.watermarkEvents : [],
    reasons,
  };
}

// Client-facing exercise patch: enforces TAMPER-PROOF server watermark!
// Protected watermark counters CANNOT be lowered or erased by client requests.
export function patchExerciseProgress(exerciseKey, patch = {}) {
  const cur = readProgress();
  const prev = { ...defaultExerciseEntry(), ...(cur.exercises[exerciseKey] || {}) };

  // Strip server-owned watermark/telemetry fields so clients can NEVER forge or reset them
  const safePatch = { ...patch };
  delete safePatch.compilerAttempts;
  delete safePatch.syntaxErrors;
  delete safePatch.logicErrors;
  delete safePatch.aiRequests;
  delete safePatch.aiAssisted;
  delete safePatch.aiEdited;
  delete safePatch.watermarkEvents;
  delete safePatch.lastCompiledOk;
  delete safePatch.lastLinterScore;
  delete safePatch.attempts;
  delete safePatch.previousDraftBeforeAi;
  delete safePatch.cleanMastered;
  delete safePatch.solutionOpened;

  const next = {
    ...prev,
    ...safePatch,
    updatedAt: new Date().toISOString(),
  };

  // Auto-promote todo -> in_progress when saving non-empty draft without explicit status
  if (
    safePatch.draft !== undefined &&
    safePatch.status === undefined &&
    prev.status === 'todo' &&
    String(safePatch.draft).trim().length > 0
  ) {
    next.status = 'in_progress';
  }

  // Explicit "Da rivedere" ALWAYS revokes cleanMastered FIRST (before checking solutionOpened!)
  if (patch.status === 'needs_review') {
    next.cleanMastered = false;
  }

  // Monotonic one-way solutionOpened watermark (only ignored if STILL cleanMastered)
  if (patch.solutionOpened === true) {
    if (!next.cleanMastered) {
      next.solutionOpened = true;
      next.cleanMastered = false;
      next.watermarkEvents = pushWatermarkEvent(
        prev.watermarkEvents,
        'solution_peek',
        'Soluzione ufficiale aperta prima della verifica autonoma',
      );
      if (next.status === 'mastered') {
        next.status = 'needs_review';
      }
    }
  }

  // Manual "Padroneggiato" only grants cleanMastered if server hard-floor AND verified lastCompiledOk hold
  if (patch.status === 'mastered') {
    const elig = evaluateStrictEligibility(next);
    const compiledClean = Boolean(next.lastCompiledOk);
    if (elig.eligible && compiledClean) {
      next.cleanMastered = true;
      next.status = 'mastered';
    } else if (prev.cleanMastered) {
      next.cleanMastered = true;
      next.status = 'mastered';
    } else {
      next.cleanMastered = false;
      // Refuse promoting a watermarked/ineligible exercise to 'mastered'
      next.status = !elig.eligible ? 'needs_review' : prev.status === 'todo' ? 'in_progress' : prev.status;
    }
  }

  cur.exercises[exerciseKey] = next;
  return writeProgress(cur);
}

// Server-side compiler outcome tracker (separates syntax typos vs logic errors)
export function recordCompilerOutcome(
  exerciseKey,
  { code, restructuringState, score, solvedOk = false, errorCategory = 'none', errorDetail = '' },
) {
  const cur = readProgress();
  const prev = { ...defaultExerciseEntry(), ...(cur.exercises[exerciseKey] || {}) };

  const alreadyClean = Boolean(prev.cleanMastered);
  const nextCompilerAttempts = alreadyClean
    ? Math.max(1, Number(prev.compilerAttempts || 1))
    : Number(prev.compilerAttempts || 0) + 1;
  const nextSyntaxErrors =
    !alreadyClean && errorCategory === 'syntax'
      ? Number(prev.syntaxErrors || 0) + 1
      : Number(prev.syntaxErrors || 0);
  const nextLogicErrors =
    !alreadyClean && errorCategory === 'logic'
      ? Number(prev.logicErrors || 0) + 1
      : Number(prev.logicErrors || 0);

  let nextEvents = Array.isArray(prev.watermarkEvents) ? [...prev.watermarkEvents] : [];
  if (!alreadyClean && errorCategory === 'syntax') {
    nextEvents = pushWatermarkEvent(nextEvents, 'syntax_error', errorDetail || 'Refuso di sintassi/schema');
  } else if (!alreadyClean && errorCategory === 'logic') {
    nextEvents = pushWatermarkEvent(nextEvents, 'logic_error', errorDetail || 'Errore logico o Anti-AI');
  }

  const candidate = {
    ...prev,
    compilerAttempts: nextCompilerAttempts,
    syntaxErrors: nextSyntaxErrors,
    logicErrors: nextLogicErrors,
  };
  const elig = evaluateStrictEligibility(candidate);
  const nextCleanMastered = alreadyClean || (Boolean(solvedOk) && elig.eligible);

  if (!alreadyClean && nextCleanMastered) {
    nextEvents = pushWatermarkEvent(
      nextEvents,
      'clean_pass',
      `Verifica 30L superata in autonomia (${nextCompilerAttempts} compilazioni, ${nextLogicErrors} errori logici)`,
    );
  }

  let nextStatus = prev.status || 'in_progress';
  if (nextCleanMastered) {
    nextStatus = 'mastered';
  } else if (solvedOk && !elig.eligible) {
    nextStatus = 'needs_review';
  } else if (!elig.eligible) {
    nextStatus = 'needs_review';
  } else {
    nextStatus = 'in_progress';
  }

  const next = {
    ...prev,
    ...(code !== undefined ? { draft: code } : {}),
    ...(restructuringState !== undefined ? { restructuringState } : {}),
    lastLinterScore: score,
    lastCompiledOk: Boolean(solvedOk),
    attempts: Number(prev.attempts || 0) + 1,
    compilerAttempts: nextCompilerAttempts,
    syntaxErrors: nextSyntaxErrors,
    logicErrors: nextLogicErrors,
    cleanMastered: nextCleanMastered,
    watermarkEvents: nextEvents,
    status: nextStatus,
    updatedAt: new Date().toISOString(),
  };

  cur.exercises[exerciseKey] = next;
  const saved = writeProgress(cur);
  return {
    progress: saved,
    exerciseProgress: saved.exercises[exerciseKey],
    telemetry: evaluateStrictEligibility(saved.exercises[exerciseKey]),
  };
}

// Permanent unremovable server AI watermark stamp (help / line annotation / guided skeleton)
export function recordAiWatermark(
  exerciseKey,
  { type = 'ai_help', detail = '', skeletonCode = null, exerciseType = null } = {},
) {
  const cur = readProgress();
  const prev = { ...defaultExerciseEntry(), ...(cur.exercises[exerciseKey] || {}) };
  const alreadyClean = Boolean(prev.cleanMastered);

  const incrementReq = type === 'ai_help';
  const nextAiRequests = alreadyClean
    ? Number(prev.aiRequests || 0)
    : Number(prev.aiRequests || 0) + (incrementReq ? 1 : 0);

  const nextEvents = pushWatermarkEvent(
    prev.watermarkEvents,
    type,
    detail ||
      (type === 'ai_skeleton'
        ? 'Il Tutor ha inserito uno scheletro guidato nell editor'
        : type === 'ai_annotate'
          ? 'Il Tutor ha annotato righe specifiche nell editor'
          : 'Richiesta di aiuto al Tutor AI'),
  );

  const isRestruct = exerciseType === 'RISTRUTTURAZIONE';
  const skeletonPatch =
    skeletonCode !== null
      ? isRestruct
        ? {
            previousDraftBeforeAi: prev.restructuringState?.logicalSchemaText || '',
            restructuringState: {
              hierarchies: [],
              motivations: '',
              ...(prev.restructuringState || {}),
              logicalSchemaText: String(skeletonCode),
            },
          }
        : {
            previousDraftBeforeAi: prev.draft || '',
            draft: String(skeletonCode),
          }
      : {};

  const next = {
    ...prev,
    aiRequests: nextAiRequests,
    aiAssisted: alreadyClean ? Boolean(prev.aiAssisted) : true,
    aiEdited: alreadyClean ? Boolean(prev.aiEdited) : Boolean(prev.aiEdited || type === 'ai_skeleton'),
    watermarkEvents: nextEvents,
    cleanMastered: alreadyClean,
    status: alreadyClean ? prev.status : 'needs_review',
    ...skeletonPatch,
    updatedAt: new Date().toISOString(),
  };

  cur.exercises[exerciseKey] = next;
  const saved = writeProgress(cur);
  return {
    progress: saved,
    exerciseProgress: saved.exercises[exerciseKey],
    telemetry: evaluateStrictEligibility(saved.exercises[exerciseKey]),
  };
}

export function deleteExerciseProgressByPrefix(examId) {
  if (!examId) return readProgress();
  const cur = readProgress();
  const prefix = `${examId}:`;
  let changed = false;
  for (const k of Object.keys(cur.exercises || {})) {
    if (k.startsWith(prefix)) {
      delete cur.exercises[k];
      changed = true;
    }
  }
  const prevErrLen = (cur.errorLog || []).length;
  cur.errorLog = (cur.errorLog || []).filter((e) => !String(e.exerciseKey || '').startsWith(prefix));
  if (cur.errorLog.length !== prevErrLen) changed = true;
  return changed ? writeProgress(cur) : cur;
}

// Backwards-compatible alias
export function recordAiInteraction(exerciseKey, detail = '') {
  return recordAiWatermark(exerciseKey, { type: 'ai_help', detail });
}

// Server-side Tutor action to mark exercise status (respects hard anti-leniency floor!)
export function applyTutorExerciseStatus(exerciseKey, desiredStatus, reason = '') {
  const cur = readProgress();
  const prev = { ...defaultExerciseEntry(), ...(cur.exercises[exerciseKey] || {}) };

  if (desiredStatus === 'needs_review') {
    cur.exercises[exerciseKey] = {
      ...prev,
      status: 'needs_review',
      cleanMastered: false,
      watermarkEvents: pushWatermarkEvent(
        prev.watermarkEvents,
        'ai_help',
        reason ? `Coach: segnato Da rivedere (${reason})` : 'Coach: segnato Da rivedere',
      ),
      updatedAt: new Date().toISOString(),
    };
    return { progress: writeProgress(cur), applied: true, status: 'needs_review' };
  }

  if (desiredStatus === 'mastered') {
    const elig = evaluateStrictEligibility(prev);
    const canApprove = elig.eligible && Boolean(prev.lastCompiledOk);
    if (!canApprove) {
      // Hard anti-leniency floor: Tutor CANNOT waive clean autonomous verification!
      return {
        progress: cur,
        applied: false,
        blockedReason:
          'Blocco anti-lassismo: il Tutor non può sbloccare un esercizio con watermark AI, spoiler o errori sopra soglia.',
      };
    }
    cur.exercises[exerciseKey] = {
      ...prev,
      status: 'mastered',
      cleanMastered: true,
      updatedAt: new Date().toISOString(),
    };
    return { progress: writeProgress(cur), applied: true, status: 'mastered' };
  }

  return { progress: cur, applied: false };
}

export function logErrors(exerciseKey, findings = [], source = 'linter') {
  const cur = readProgress();
  const severe = findings.filter((f) => f.severity === 'critical_ai' || f.severity === 'error');
  for (const f of severe) {
    const exists = cur.errorLog.find(
      (e) =>
        !e.resolved &&
        e.exerciseKey === exerciseKey &&
        ((f.ruleId && e.ruleId === f.ruleId) ||
          e.title.trim().toLowerCase() === String(f.title || '').trim().toLowerCase()),
    );
    if (!exists) {
      cur.errorLog.unshift({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        exerciseKey,
        ruleId: f.ruleId || (source === 'tutor' ? 'TUTOR_CONCEPT' : 'ERR'),
        severity: f.severity || 'error',
        title: String(f.title || 'Errore rilevato').slice(0, 180),
        fix: String(f.fix || '').slice(0, 320),
        source,
        createdAt: new Date().toISOString(),
        resolved: false,
      });
    }
  }
  cur.errorLog = cur.errorLog.slice(0, 150);
  return writeProgress(cur);
}

export function resolveErrorEntry({ id = null, exerciseKey = null, titleMatch = null }) {
  const cur = readProgress();
  let count = 0;
  const matchLow = titleMatch ? String(titleMatch).trim().toLowerCase() : null;
  cur.errorLog = cur.errorLog.map((e) => {
    if (e.resolved) return e;
    const hitById = id && e.id === id;
    const hitByMatch =
      !id &&
      (!exerciseKey || e.exerciseKey === exerciseKey) &&
      (!matchLow || e.title.toLowerCase().includes(matchLow) || e.ruleId.toLowerCase().includes(matchLow));
    if (hitById || hitByMatch) {
      count += 1;
      return { ...e, resolved: true, resolvedAt: new Date().toISOString() };
    }
    return e;
  });
  return { progress: count > 0 ? writeProgress(cur) : cur, resolvedCount: count };
}
