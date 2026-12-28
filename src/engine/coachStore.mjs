// Persistent Coach & Personal Study Store (`suite/data/coach-data.json`):
// - Quaderno Appunti & Regole Personali (scritti dal Tutor AI e/o dallo studente)
// - Missioni di Oggi (gestite dal Coach AI + checkabili dallo studente)
// - Requisiti adattivi per step (1–3 varianti pulite, alzabili automaticamente dal Tutor/sistema)
// - Annotazioni inline del Tutor AI sull'editor di codice (per riga)
// - Priorità stanze Academy e sintesi piano Coach

import { readStore, writeStore } from './storageAdapter.mjs';

const STORE_KEY = 'coach-data';

const VALID_TOPICS = new Set([
  'AR',
  'SQL',
  'VINCOLI',
  'RISTRUTTURAZIONE',
  'TRIGGER',
  'PLSQL',
  'SQL_DINAMICO',
  'GENERALE',
]);

const DEFAULT_COACH_DATA = {
  notes: [],
  missions: [],
  stepRequirements: {},
  editorAnnotations: {},
  roomPriorities: {},
  coachSummary: {
    headline: null,
    recommendedPlan: null,
    updatedAt: null,
  },
  updatedAt: null,
};

export function readCoachData() {
  try {
    const parsed = readStore(STORE_KEY, DEFAULT_COACH_DATA);
    return {
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      missions: Array.isArray(parsed.missions) ? parsed.missions : [],
      stepRequirements:
        parsed.stepRequirements && typeof parsed.stepRequirements === 'object'
          ? parsed.stepRequirements
          : {},
      editorAnnotations:
        parsed.editorAnnotations && typeof parsed.editorAnnotations === 'object'
          ? parsed.editorAnnotations
          : {},
      roomPriorities:
        parsed.roomPriorities && typeof parsed.roomPriorities === 'object'
          ? parsed.roomPriorities
          : {},
      coachSummary: {
        ...DEFAULT_COACH_DATA.coachSummary,
        ...(parsed.coachSummary || {}),
      },
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return structuredClone(DEFAULT_COACH_DATA);
  }
}

function writeCoachData(nextState) {
  const payload = {
    ...DEFAULT_COACH_DATA,
    ...nextState,
    updatedAt: new Date().toISOString(),
  };
  return writeStore(STORE_KEY, payload);
}

function normalizeTopic(topic) {
  const up = String(topic || 'GENERALE').trim().toUpperCase();
  if (VALID_TOPICS.has(up)) return up;
  if (up.includes('ALGEBRA')) return 'AR';
  if (up.includes('DINAM')) return 'SQL_DINAMICO';
  if (up.includes('PL')) return 'PLSQL';
  if (up.includes('TRIG')) return 'TRIGGER';
  if (up.includes('RISTRUTT') || up.includes('UML')) return 'RISTRUTTURAZIONE';
  if (up.includes('VINC') || up.includes('ASSERT')) return 'VINCOLI';
  if (up.includes('SQL')) return 'SQL';
  return 'GENERALE';
}

export function upsertNote({
  id = null,
  topic = 'GENERALE',
  title = '',
  content = '',
  author = 'student',
  exerciseKey = null,
  roomId = null,
  pinned = false,
}) {
  const cleanTitle = String(title || '').trim();
  const cleanContent = String(content || '').trim();
  if (!cleanTitle && !cleanContent) return { data: readCoachData(), note: null };

  const cur = readCoachData();
  const normTopic = normalizeTopic(topic);
  const now = new Date().toISOString();

  // Match by explicit id OR (for Tutor auto-notes) deduplicate by topic + normalized title
  let existingIdx = -1;
  if (id) {
    existingIdx = cur.notes.findIndex((n) => n.id === id);
  } else if (author === 'tutor' && cleanTitle) {
    const keyTitle = cleanTitle.toLowerCase();
    existingIdx = cur.notes.findIndex(
      (n) => n.topic === normTopic && n.title.trim().toLowerCase() === keyTitle,
    );
  }

  let savedNote;
  if (existingIdx >= 0) {
    const prev = cur.notes[existingIdx];
    savedNote = {
      ...prev,
      topic: normTopic,
      title: cleanTitle || prev.title,
      content: cleanContent || prev.content,
      exerciseKey: exerciseKey ?? prev.exerciseKey,
      roomId: roomId ? String(roomId).toUpperCase() : prev.roomId,
      pinned: pinned !== undefined ? Boolean(pinned) : prev.pinned,
      updatedAt: now,
    };
    cur.notes[existingIdx] = savedNote;
  } else {
    savedNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      topic: normTopic,
      title: cleanTitle || `Appunto ${normTopic}`,
      content: cleanContent,
      author: author === 'tutor' ? 'tutor' : 'student',
      exerciseKey: exerciseKey || null,
      roomId: roomId ? String(roomId).toUpperCase() : null,
      pinned: Boolean(pinned),
      createdAt: now,
      updatedAt: now,
    };
    cur.notes.unshift(savedNote);
  }

  cur.notes = cur.notes.slice(0, 150);
  return { data: writeCoachData(cur), note: savedNote };
}

export function deleteNote(noteId) {
  const cur = readCoachData();
  cur.notes = cur.notes.filter((n) => n.id !== noteId);
  return writeCoachData(cur);
}

export function addOrUpdateMission({
  id = null,
  title = '',
  reason = '',
  topic = 'GENERALE',
  targetStepId = null,
  targetExerciseKey = null,
  priority = 'media',
  createdBy = 'student',
  done = false,
}) {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return { data: readCoachData(), mission: null };

  const cur = readCoachData();
  const now = new Date().toISOString();
  const normTopic = normalizeTopic(topic);
  const normPrio = ['alta', 'media', 'bassa'].includes(priority) ? priority : 'media';

  let idx = -1;
  if (id) {
    idx = cur.missions.findIndex((m) => m.id === id);
  } else {
    idx = cur.missions.findIndex(
      (m) => !m.done && m.title.trim().toLowerCase() === cleanTitle.toLowerCase(),
    );
  }

  let savedMission;
  if (idx >= 0) {
    const prev = cur.missions[idx];
    savedMission = {
      ...prev,
      title: cleanTitle,
      reason: String(reason || prev.reason || '').trim(),
      topic: normTopic,
      targetStepId: targetStepId ?? prev.targetStepId,
      targetExerciseKey: targetExerciseKey ?? prev.targetExerciseKey,
      priority: normPrio,
      done: Boolean(done),
      completedAt: done ? prev.completedAt || now : null,
    };
    cur.missions[idx] = savedMission;
  } else {
    savedMission = {
      id: `mis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      reason: String(reason || '').trim(),
      topic: normTopic,
      targetStepId: targetStepId || null,
      targetExerciseKey: targetExerciseKey || null,
      priority: normPrio,
      done: Boolean(done),
      createdBy: createdBy === 'tutor' ? 'tutor' : 'student',
      createdAt: now,
      completedAt: done ? now : null,
    };
    cur.missions.unshift(savedMission);
  }

  cur.missions = cur.missions.slice(0, 40);
  return { data: writeCoachData(cur), mission: savedMission };
}

export function replaceTutorMissions(items = []) {
  const cur = readCoachData();
  const now = new Date().toISOString();
  // Keep student-created missions + already completed missions, replace open tutor missions cleanly
  const kept = cur.missions.filter((m) => m.createdBy !== 'tutor' || m.done);
  const fresh = [];
  for (const raw of items.slice(0, 8)) {
    const cleanTitle = String(raw?.title || '').trim();
    if (!cleanTitle) continue;
    fresh.push({
      id: `mis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      reason: String(raw?.reason || '').trim(),
      topic: normalizeTopic(raw?.topic),
      targetStepId: raw?.targetStepId || null,
      targetExerciseKey: raw?.targetExerciseKey || null,
      priority: ['alta', 'media', 'bassa'].includes(raw?.priority) ? raw.priority : 'media',
      done: false,
      createdBy: 'tutor',
      createdAt: now,
      completedAt: null,
    });
  }
  cur.missions = [...fresh, ...kept].slice(0, 40);
  return { data: writeCoachData(cur), addedCount: fresh.length };
}

export function toggleMission(missionId, done) {
  const cur = readCoachData();
  const now = new Date().toISOString();
  cur.missions = cur.missions.map((m) =>
    m.id === missionId ? { ...m, done: Boolean(done), completedAt: done ? now : null } : m,
  );
  return writeCoachData(cur);
}

export function deleteMission(missionId) {
  const cur = readCoachData();
  cur.missions = cur.missions.filter((m) => m.id !== missionId);
  return writeCoachData(cur);
}

// Adaptive step requirement: 1 to 2 (or 3 max) clean autonomous variants required to unlock a step.
// ANTI-LENIENCY GUARDRAIL: never lowers an existing requirement automatically!
export function setStepRequirement(
  stepId,
  { requiredCleanVariants = 1, reason = '', updatedBy = 'auto', allowLower = false } = {},
) {
  if (!stepId) return readCoachData();
  const cur = readCoachData();
  const prev = cur.stepRequirements[stepId];
  const clamped = Math.max(1, Math.min(3, Math.round(Number(requiredCleanVariants) || 1)));
  const finalReq =
    !allowLower && prev?.requiredCleanVariants
      ? Math.max(prev.requiredCleanVariants, clamped)
      : clamped;

  cur.stepRequirements[stepId] = {
    requiredCleanVariants: finalReq,
    reason: String(reason || prev?.reason || '').trim(),
    updatedBy: updatedBy === 'tutor' ? 'tutor' : 'auto',
    updatedAt: new Date().toISOString(),
  };
  return writeCoachData(cur);
}

export function getStepRequirement(stepId, coachData = null) {
  const data = coachData || readCoachData();
  return (
    data.stepRequirements?.[stepId] || {
      requiredCleanVariants: 1,
      reason: '',
      updatedBy: 'auto',
      updatedAt: null,
    }
  );
}

export function setEditorAnnotations(exerciseKey, items = [], modelLabel = null) {
  if (!exerciseKey) return readCoachData();
  const cur = readCoachData();
  const cleanItems = (Array.isArray(items) ? items : [])
    .filter((it) => Number(it?.line) > 0 && String(it?.message || '').trim())
    .map((it) => ({
      line: Math.max(1, Math.round(Number(it.line))),
      severity: ['error', 'warn', 'tip'].includes(it.severity) ? it.severity : 'warn',
      message: String(it.message).trim().slice(0, 320),
    }))
    .slice(0, 12);

  if (cleanItems.length === 0) {
    delete cur.editorAnnotations[exerciseKey];
  } else {
    cur.editorAnnotations[exerciseKey] = {
      items: cleanItems,
      modelLabel: modelLabel || null,
      updatedAt: new Date().toISOString(),
    };
  }
  return writeCoachData(cur);
}

export function clearEditorAnnotations(exerciseKey) {
  if (!exerciseKey) return readCoachData();
  const cur = readCoachData();
  delete cur.editorAnnotations[exerciseKey];
  return writeCoachData(cur);
}

export function setRoomPriority(roomId, level = 'normale', note = '') {
  if (!roomId) return readCoachData();
  const cur = readCoachData();
  const key = String(roomId).trim().toUpperCase();
  const normLevel = ['urgente', 'normale', 'consolidato'].includes(level) ? level : 'normale';
  cur.roomPriorities[key] = {
    level: normLevel,
    note: String(note || '').trim().slice(0, 260),
    updatedAt: new Date().toISOString(),
  };
  return writeCoachData(cur);
}

export function updateCoachSummary({ headline, recommendedPlan }) {
  const cur = readCoachData();
  cur.coachSummary = {
    headline: headline ? String(headline).trim().slice(0, 280) : cur.coachSummary.headline,
    recommendedPlan:
      recommendedPlan && ['7d', '14d', '30d'].includes(recommendedPlan)
        ? recommendedPlan
        : cur.coachSummary.recommendedPlan,
    updatedAt: new Date().toISOString(),
  };
  return writeCoachData(cur);
}
