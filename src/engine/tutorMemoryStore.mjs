// Memoria persistente del Tutor AI (su suite/data/tutor-memory.json):
// 1. Traccia cronologia tentativi per esercizio (compilatore locale, sandbox SQL, correzioni Tutor).
// 2. Persiste i thread di conversazione multi-turno per ogni esercizio e per la Chat Diretta globale.
// 3. Genera un riepilogo compatto dello studente (piano, stanza Academy, errori ricorrenti, tentativi)
//    da passare automaticamente a ogni chiamata `agy` per dare continuità didattica reale.

import { readStore, writeStore } from './storageAdapter.mjs';

const STORE_KEY = 'tutor-memory';

const MAX_ATTEMPTS_PER_EX = 14;
const MAX_MESSAGES_PER_EX = 24;
const MAX_GLOBAL_MESSAGES = 30;

const DEFAULT_MEMORY = {
  exercises: {}, // { [exerciseKey]: { attempts: [], messages: [], updatedAt } }
  globalChat: [], // [{ id, ts, role, text, modelLabel, elapsedSec }]
  updatedAt: null,
};

export function readTutorMemory() {
  try {
    const parsed = readStore(STORE_KEY, DEFAULT_MEMORY);
    return {
      exercises: parsed.exercises && typeof parsed.exercises === 'object' ? parsed.exercises : {},
      globalChat: Array.isArray(parsed.globalChat) ? parsed.globalChat : [],
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return structuredClone(DEFAULT_MEMORY);
  }
}

function writeTutorMemory(mem) {
  mem.updatedAt = new Date().toISOString();
  return writeStore(STORE_KEY, mem);
}

export function getExerciseMemory(exerciseKey) {
  if (!exerciseKey) return { attempts: [], messages: [] };
  const mem = readTutorMemory();
  const entry = mem.exercises[exerciseKey];
  return entry
    ? { attempts: entry.attempts || [], messages: entry.messages || [] }
    : { attempts: [], messages: [] };
}

export function getGlobalChatMemory() {
  return readTutorMemory().globalChat;
}

export function recordExerciseAttempt(exerciseKey, attempt) {
  if (!exerciseKey) return null;
  const mem = readTutorMemory();
  if (!mem.exercises[exerciseKey]) {
    mem.exercises[exerciseKey] = { attempts: [], messages: [], updatedAt: null };
  }
  const bucket = mem.exercises[exerciseKey];
  const codeTrim = String(attempt.code || '').trim();
  const snippet = codeTrim.length > 500 ? `${codeTrim.slice(0, 500)}...` : codeTrim;

  // Deduplicate rapid repeated clicks with identical code + source + outcome
  const last = bucket.attempts[bucket.attempts.length - 1];
  if (
    last &&
    last.source === attempt.source &&
    last.codeSnippet === snippet &&
    last.score === attempt.score &&
    last.logicMatch === attempt.logicMatch &&
    last.errorSummary === attempt.errorSummary
  ) {
    last.repeatCount = (last.repeatCount || 1) + 1;
    last.ts = new Date().toISOString();
  } else {
    bucket.attempts.push({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ts: new Date().toISOString(),
      source: attempt.source || 'compiler',
      score: attempt.score ?? null,
      compiledOk: attempt.compiledOk ?? null,
      logicMatch: attempt.logicMatch ?? null,
      errorSummary: attempt.errorSummary || null,
      codeSnippet: snippet,
      repeatCount: 1,
    });
    if (bucket.attempts.length > MAX_ATTEMPTS_PER_EX) {
      bucket.attempts = bucket.attempts.slice(-MAX_ATTEMPTS_PER_EX);
    }
  }
  bucket.updatedAt = new Date().toISOString();
  writeTutorMemory(mem);
  return bucket;
}

export function appendExerciseMessage(exerciseKey, msg) {
  if (!exerciseKey) return [];
  const mem = readTutorMemory();
  if (!mem.exercises[exerciseKey]) {
    mem.exercises[exerciseKey] = { attempts: [], messages: [], updatedAt: null };
  }
  const bucket = mem.exercises[exerciseKey];
  bucket.messages.push({
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ts: new Date().toISOString(),
    role: msg.role,
    mode: msg.mode || 'ask',
    text: String(msg.text || ''),
    modelLabel: msg.modelLabel || undefined,
    elapsedSec: msg.elapsedSec || undefined,
    actions: Array.isArray(msg.actions) && msg.actions.length > 0 ? msg.actions : undefined,
  });
  if (bucket.messages.length > MAX_MESSAGES_PER_EX) {
    bucket.messages = bucket.messages.slice(-MAX_MESSAGES_PER_EX);
  }
  bucket.updatedAt = new Date().toISOString();
  writeTutorMemory(mem);
  return bucket.messages;
}

export function appendGlobalMessage(msg) {
  const mem = readTutorMemory();
  mem.globalChat.push({
    id: `gmsg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ts: new Date().toISOString(),
    role: msg.role,
    text: String(msg.text || ''),
    modelLabel: msg.modelLabel || undefined,
    elapsedSec: msg.elapsedSec || undefined,
    actions: Array.isArray(msg.actions) && msg.actions.length > 0 ? msg.actions : undefined,
  });
  if (mem.globalChat.length > MAX_GLOBAL_MESSAGES) {
    mem.globalChat = mem.globalChat.slice(-MAX_GLOBAL_MESSAGES);
  }
  writeTutorMemory(mem);
  return mem.globalChat;
}

export function clearExerciseChat(exerciseKey) {
  const mem = readTutorMemory();
  if (mem.exercises[exerciseKey]) {
    mem.exercises[exerciseKey].messages = [];
    mem.exercises[exerciseKey].updatedAt = new Date().toISOString();
    writeTutorMemory(mem);
  }
  return getExerciseMemory(exerciseKey);
}

export function clearGlobalChat() {
  const mem = readTutorMemory();
  mem.globalChat = [];
  writeTutorMemory(mem);
  return [];
}

export function deleteExerciseMemoryByPrefix(examId) {
  if (!examId) return;
  const mem = readTutorMemory();
  const prefix = `${examId}:`;
  let changed = false;
  for (const k of Object.keys(mem.exercises || {})) {
    if (k.startsWith(prefix)) {
      delete mem.exercises[k];
      changed = true;
    }
  }
  if (changed) writeTutorMemory(mem);
}

// =========================================================================
// COMPACT CONTINUITY CONTEXT BUILDER (injected into every `agy` prompt!)
// =========================================================================

export function buildContinuityContext({
  exerciseKey = null,
  progress = null,
  allExams = [],
  coachData = null,
  stepInfo = null,
  pendingAiRequest = false,
}) {
  const mem = readTutorMemory();
  const sections = [];

  // 1. Global Student Profile across the entire suite
  if (progress) {
    const planMap = { '7d': 'Sprint 7 giorni', '14d': 'Standard 14 giorni', '30d': 'Completo 30 giorni' };
    const planName = planMap[progress.studyPlan] || progress.studyPlan || '14d';
    const guidedDone = progress.guidedPath?.completedSteps?.length || 0;
    const currentStep = progress.guidedPath?.currentStepByPlan?.[progress.studyPlan] || null;

    // Count mastered & needs_review per exercise type
    const typeStats = {};
    const exTypeLookup = new Map();
    for (const exm of allExams) {
      for (const ex of exm.exercises || []) {
        exTypeLookup.set(`${exm.id}:${ex.id}`, ex.type);
      }
    }
    let totalMastered = 0;
    let totalInProgress = 0;
    let totalNeedsReview = 0;
    for (const [k, st] of Object.entries(progress.exercises || {})) {
      const tp = exTypeLookup.get(k) || 'ALTRO';
      if (!typeStats[tp]) typeStats[tp] = { mastered: 0, review: 0, attempts: 0 };
      typeStats[tp].attempts += st.attempts || 0;
      if (st.status === 'mastered') {
        totalMastered++;
        typeStats[tp].mastered++;
      } else if (st.status === 'needs_review') {
        totalNeedsReview++;
        typeStats[tp].review++;
      } else if (st.status === 'in_progress') {
        totalInProgress++;
      }
    }

    const typeSummary = Object.entries(typeStats)
      .map(([tp, v]) => `${tp}: ${v.mastered} padroneggiati, ${v.review} da rivedere (${v.attempts} tentativi)`)
      .join('; ');

    const openErrors = (progress.errorLog || []).filter((e) => !e.resolved).slice(0, 6);
    const recentSims = (progress.simulations || []).slice(0, 3);

    const profileLines = [
      '### Profilo & Continuità Studente (Memoria Globale della Suite):',
      `- Piano di studio attivo: ${planName} · Step Academy completati: ${guidedDone}${currentStep ? ` (step attuale: ${currentStep})` : ''}.`,
      `- Avanzamento esercizi: ${totalMastered} padroneggiati, ${totalInProgress} in corso, ${totalNeedsReview} da rivedere.`,
      typeSummary ? `- Dettaglio per tipologia: ${typeSummary}.` : '',
      openErrors.length > 0
        ? `- Errori / Red Flag ricorrenti ancora aperti:\n${openErrors.map((e) => `  • [${e.exerciseKey}] ${e.title}`).join('\n')}`
        : '- Nessun errore Red Flag aperto nel registro.',
      recentSims.length > 0
        ? `- Ultime simulazioni cronometrate: ${recentSims.map((s) => `${s.examTitle} (${s.part}: ${s.selfScore}/${s.maxPoints}pt, linter ${s.linterAvg}/100)`).join(' | ')}.`
        : '',
    ].filter(Boolean);

    sections.push(profileLines.join('\n'));
  }

  // 1b. Existing Coach Notes & Today's Missions (so the Tutor doesn't duplicate notes and stays aligned!)
  if (coachData) {
    const notes = (coachData.notes || []).slice(0, 8);
    const openMissions = (coachData.missions || []).filter((m) => !m.done).slice(0, 6);
    const coachLines = [];
    if (notes.length > 0) {
      coachLines.push('### Quaderno Appunti Personali già salvati (aggiorna o aggiungine di nuovi solo se portano valore reale):');
      for (const n of notes) {
        coachLines.push(`  • [${n.topic}] ${n.title}: ${String(n.content || '').replace(/\s+/g, ' ').slice(0, 140)}`);
      }
    }
    if (openMissions.length > 0) {
      coachLines.push('### Missioni di Oggi attualmente aperte:');
      for (const m of openMissions) {
        coachLines.push(`  • (${m.priority}) [${m.topic}] ${m.title}${m.targetStepId ? ` [step:${m.targetStepId}]` : ''}`);
      }
    }
    if (coachLines.length > 0) sections.push(coachLines.join('\n'));
  }

  // 2. Per-exercise attempt progression, Strict 30L Watermark Audit & conversation history
  if (exerciseKey) {
    const exMem = mem.exercises[exerciseKey];
    const exProg = progress?.exercises?.[exerciseKey];
    const attempts = exMem?.attempts || [];
    const messages = exMem?.messages || [];

    const memCompilerCount = attempts
      .filter((a) => a.source === 'compiler' || a.source === 'sql_sandbox')
      .reduce((sum, a) => sum + (a.repeatCount || 1), 0);
    const compilerAttempts = Math.max(
      Number(exProg?.compilerAttempts ?? 0),
      memCompilerCount,
    );
    const syntaxErrors = Number(exProg?.syntaxErrors ?? 0);
    const logicErrors = Number(exProg?.logicErrors ?? 0);
    const memAiCount = Math.max(
      messages.filter((m) => m.role === 'user').length,
      attempts
        .filter((a) => String(a.source || '').startsWith('tutor_'))
        .reduce((sum, a) => sum + (a.repeatCount || 1), 0),
    );
    const aiRequests =
      Math.max(Number(exProg?.aiRequests ?? 0), memAiCount) + (pendingAiRequest ? 1 : 0);
    const aiAssisted = Boolean(exProg?.aiAssisted) || aiRequests > 0;
    const aiEdited = Boolean(exProg?.aiEdited);
    const solutionOpened = Boolean(exProg?.solutionOpened);
    const cleanMastered = Boolean(exProg?.cleanMastered);

    const reqVariants = stepInfo?.requiredCleanVariants ?? 1;
    const cleanCount = stepInfo?.cleanCount ?? (cleanMastered ? 1 : 0);

    const violations = [];
    if (aiAssisted || aiRequests > 0) {
      violations.push(`WATERMARK AI ATTIVO (${aiRequests} richieste AI${aiEdited ? ', scheletro inserito da AI' : ''})`);
    }
    if (logicErrors > 1) violations.push(`Errori logici: ${logicErrors} (limite 30L: max 1)`);
    if (compilerAttempts > 3) violations.push(`Compilazioni totali: ${compilerAttempts} (limite 30L: max 3)`);
    if (solutionOpened) violations.push('Soluzione ufficiale aperta prima del superamento');

    const auditLines = [
      '### WATERMARK INDELEBILE & VERIFICA PADRONANZA 30L (DATI SERVER NON MANOMISSIBILI):',
      `- Watermark AI su questa istanza: ${aiAssisted ? `ATTIVO (${aiRequests} richieste AI${aiEdited ? ' + scheletro AI' : ''})` : 'PULITO (0 AI)'}`,
      `- Compilazioni: ${compilerAttempts}/3 (Errori logici: ${logicErrors}/1 · Refusi/typo sintassi: ${syntaxErrors})`,
      `- Soluzione ufficiale aperta prima del superamento: ${solutionOpened ? 'SÌ (WATERMARK SPOILER)' : 'NO'}`,
      `- Stato istanza: ${cleanMastered ? 'SUPERATA IN AUTONOMIA 30L' : 'IN STUDIO / NON ANCORA VERIFICATA IN AUTONOMIA'}`,
      stepInfo
        ? `- Progresso verifica autonoma sullo step "${stepInfo.stepTitle}" (${stepInfo.stepId}): ${cleanCount}/${reqVariants} varianti pulite completate.`
        : '',
    ].filter(Boolean);

    if (!cleanMastered) {
      auditLines.push(
        `- REGOLA ANTI-LASSISMO (CARTA E PENNA ALL'ESAME): All'esame scritto lo studente sarà SENZA compilatore e SENZA Tutor AI. Qui risultano: ${violations.length > 0 ? violations.join(' · ') : 'nessuna compilazione autonoma ancora riuscita'}. NON puoi MAI dichiarare lo step pronto/sbloccato su un'istanza con watermark AI o sopra soglia! Se noti errori concettuali ripetuti, alza il requisito a 2 varianti pulite (set_step_requirement), salva un appunto mirato (add_note), registra l'errore (log_error) e — se ha già chiuso la fase di studio o è bloccato — genera una variante mirata (generate_variant).`,
      );
    }
    sections.push(auditLines.join('\n'));

    if (attempts.length > 0 || (exProg?.attempts || 0) > 0) {
      const totalTries = Math.max(attempts.length, exProg?.attempts || 0);
      const recentAtt = attempts.slice(-6);
      const attLines = [
        `### Cronologia Tentativi su Questo Esercizio (${totalTries} tentativi complessivi, stato attuale: ${exProg?.status || 'in_progress'}):`,
        ...recentAtt.map((a, idx) => {
          const n = attempts.length - recentAtt.length + idx + 1;
          const status =
            a.logicMatch === true
              ? 'OUTPUT ESATTO'
              : a.compiledOk === false
                ? 'ERRORE COMPILAZIONE'
                : a.logicMatch === false
                  ? 'OUTPUT DIVERSO'
                  : 'VALUTATO';
          const scoreTxt = a.score !== null && a.score !== undefined ? ` · linter ${a.score}/100` : '';
          const errTxt = a.errorSummary ? ` · errore: ${a.errorSummary}` : '';
          const repTxt = a.repeatCount > 1 ? ` (×${a.repeatCount})` : '';
          return `  ${n}. [${a.source}] ${status}${scoreTxt}${errTxt}${repTxt}`;
        }),
      ];
      // Include previous attempt's code snippet if it differs from the latest one, so Tutor can see what changed!
      if (recentAtt.length >= 2) {
        const prev = recentAtt[recentAtt.length - 2];
        const curr = recentAtt[recentAtt.length - 1];
        if (prev.codeSnippet && prev.codeSnippet !== curr.codeSnippet) {
          attLines.push(`- Bozza del tentativo precedente (per vedere come lo studente ha corretto):\n\`\`\`\n${prev.codeSnippet}\n\`\`\``);
        }
      }
      sections.push(attLines.join('\n'));
    }

    if (messages.length > 0) {
      const recentMsgs = messages.slice(-8);
      const chatLines = [
        '### Cronologia Conversazione Precedente su Questo Esercizio (mantieni continuità diretta!):',
        ...recentMsgs.map((m) => {
          const body = m.text.length > 900 ? `${m.text.slice(0, 900)}... [troncato]` : m.text;
          const who = m.role === 'user' ? `STUDENTE [${m.mode || 'ask'}]` : 'TUTOR (tua risposta precedente)';
          return `${who}:\n${body}`;
        }),
      ];
      sections.push(chatLines.join('\n\n'));
    }
  } else if (mem.globalChat.length > 0) {
    // Global Tutor Chat history
    const recentGlobal = mem.globalChat.slice(-8);
    const chatLines = [
      '### Cronologia Conversazione Precedente nella Chat Diretta (mantieni continuità!):',
      ...recentGlobal.map((m) => {
        const body = m.text.length > 850 ? `${m.text.slice(0, 850)}... [troncato]` : m.text;
        return `${m.role === 'user' ? 'STUDENTE' : 'TUTOR (tua risposta precedente)'}:\n${body}`;
      }),
    ];
    sections.push(chatLines.join('\n\n'));
  }

  // Also mention most recent cross-exercise Tutor activity when chatting globally
  if (!exerciseKey) {
    const recentExercises = Object.entries(mem.exercises)
      .filter(([, v]) => (v.attempts?.length || 0) > 0 || (v.messages?.length || 0) > 0)
      .sort((a, b) => (b[1].updatedAt || '').localeCompare(a[1].updatedAt || ''))
      .slice(0, 5);
    if (recentExercises.length > 0) {
      const exLines = [
        '### Ultimi Esercizi Su Cui lo Studente Ha Lavorato:',
        ...recentExercises.map(([k, v]) => {
          const lastA = v.attempts?.[v.attempts.length - 1];
          const lastScore = lastA?.score !== null && lastA?.score !== undefined ? `score ${lastA.score}/100` : '';
          const lastErr = lastA?.errorSummary ? ` · ultimo problema: ${lastA.errorSummary}` : '';
          return `  • ${k}: ${v.attempts?.length || 0} tentativi, ${v.messages?.length || 0} msg Tutor ${lastScore}${lastErr}`;
        }),
      ];
      sections.push(exLines.join('\n'));
    }
  }

  return sections.join('\n\n');
}
