import { readStore, writeStore } from './storageAdapter.mjs';

const STORE_KEY = 'generated-exams';

export function readGeneratedExams() {
  try {
    const arr = readStore(STORE_KEY, []);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function addGeneratedExam(exam, protectedIds = new Set()) {
  const list = readGeneratedExams();
  list.unshift(exam);
  // Never evict exams that back a cleanMastered Guided Lab verification!
  const protectedExams = [];
  const evictableExams = [];
  for (const item of list) {
    if (item.id === exam.id || protectedIds.has(item.id)) {
      protectedExams.push(item);
    } else {
      evictableExams.push(item);
    }
  }
  const maxEvictable = Math.max(25, 60 - protectedExams.length);
  const keptSet = new Set([
    ...protectedExams.map((x) => x.id),
    ...evictableExams.slice(0, maxEvictable).map((x) => x.id),
  ]);
  const trimmed = list.filter((x) => keptSet.has(x.id));
  writeStore(STORE_KEY, trimmed);
  return exam;
}

export function deleteGeneratedExam(examId) {
  const list = readGeneratedExams();
  const next = list.filter((e) => e.id !== examId);
  writeStore(STORE_KEY, next);
  return { deleted: next.length !== list.length, remaining: next.length };
}
