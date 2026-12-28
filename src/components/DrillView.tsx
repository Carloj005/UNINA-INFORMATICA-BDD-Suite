import React, { useMemo, useState } from 'react';
import {
  Filter,
  AlertOctagon,
  CheckCircle2,
  Clock,
  ArrowLeft,
  RotateCcw,
  Star,
  Sparkles,
} from 'lucide-react';
import type {
  Exam,
  Exercise,
  ExerciseType,
  ProgressState,
  CoachData,
  TutorStatus,
  ExerciseProgress,
  AgyModelInfo,
} from '../types';
import { ExerciseWorkbench } from './ExerciseWorkbench';

interface Props {
  exams: Exam[];
  progress: ProgressState;
  coachData?: CoachData;
  tutorStatus: TutorStatus | null;
  models: AgyModelInfo[];
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
  selectedKey: string | null;
  onSelectKey: (key: string | null) => void;
  onSaveExerciseProgress: (key: string, patch: Partial<ExerciseProgress>) => void;
  onSyncProgress?: (next: ProgressState) => void;
  onSyncCoach?: (next: CoachData) => void;
  onExamGenerated?: (exam: Exam) => void;
  onResolveError: (errorId: string) => void;
  onOpenPlaybook: (slug: string) => void;
}

const ALL_TYPES: { id: 'ALL' | ExerciseType; label: string }[] = [
  { id: 'ALL', label: 'Tutti i tipi' },
  { id: 'AR', label: 'Ex 1 · Algebra Relazionale' },
  { id: 'SQL', label: 'Ex 2 · SQL (Sandbox Live)' },
  { id: 'VINCOLI', label: 'Ex 3 · Vincoli & Assertion' },
  { id: 'RISTRUTTURAZIONE', label: 'Ex 4 · Ristrutturazione UML' },
  { id: 'TRIGGER', label: 'Ex 5 · Trigger PL/SQL' },
  { id: 'PLSQL', label: 'Ex 6–7 · PL/SQL Statico' },
  { id: 'SQL_DINAMICO', label: 'Ex 6–7 · SQL Dinamico' },
];

export const DrillView: React.FC<Props> = ({
  exams,
  progress,
  coachData,
  tutorStatus,
  models,
  selectedModel,
  onSelectModel,
  selectedKey,
  onSelectKey,
  onSaveExerciseProgress,
  onSyncProgress,
  onSyncCoach,
  onExamGenerated,
  onResolveError,
  onOpenPlaybook,
}) => {
  const [subTab, setSubTab] = useState<'catalog' | 'errors'>('catalog');
  const [typeFilter, setTypeFilter] = useState<'ALL' | ExerciseType>('ALL');
  const [examFilter, setExamFilter] = useState<string>('ALL');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'OFFICIAL' | 'COURSE_LAB' | 'SIMULATION' | 'AI'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'todo' | 'in_progress' | 'needs_review' | 'mastered'>('ALL');
  const [search, setSearch] = useState('');

  const getExamCategory = (exam: Exam): 'OFFICIAL' | 'COURSE_LAB' | 'SIMULATION' | 'AI' => {
    if (exam.generatedByAI) return 'AI';
    if (exam.category === 'COURSE_LAB') return 'COURSE_LAB';
    if (exam.category === 'SIMULATION') return 'SIMULATION';
    return 'OFFICIAL';
  };

  const allItems = useMemo(() => {
    const out: { key: string; exam: Exam; exercise: Exercise }[] = [];
    for (const exam of exams) {
      for (const ex of exam.exercises) {
        out.push({ key: `${exam.id}:${ex.id}`, exam, exercise: ex });
      }
    }
    return out;
  }, [exams]);

  const countsBySource = useMemo(() => {
    const c = { OFFICIAL: 0, COURSE_LAB: 0, SIMULATION: 0, AI: 0 };
    for (const item of allItems) {
      c[getExamCategory(item.exam)] += 1;
    }
    return c;
  }, [allItems]);

  const activeItem = useMemo(
    () => (selectedKey ? allItems.find((i) => i.key === selectedKey) || null : null),
    [allItems, selectedKey],
  );

  const filtered = useMemo(() => {
    return allItems.filter(({ key, exam, exercise }) => {
      if (sourceFilter !== 'ALL' && getExamCategory(exam) !== sourceFilter) return false;
      if (typeFilter !== 'ALL' && exercise.type !== typeFilter) return false;
      if (examFilter !== 'ALL' && exam.id !== examFilter) return false;
      const st = progress.exercises[key]?.status || 'todo';
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${exam.title} ${exam.domainName} ${exercise.title} ${exercise.prompt} ${exercise.patterns.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allItems, sourceFilter, typeFilter, examFilter, statusFilter, search, progress.exercises]);

  const activeErrors = progress.errorLog.filter((e) => !e.resolved);

  if (activeItem) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 shadow-xs">
          <button
            type="button"
            onClick={() => onSelectKey(null)}
            className="text-xs font-semibold text-[#1B3A6B] dark:text-sky-400 hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Torna al catalogo esercizi
          </button>
          <div className="text-xs font-medium text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
            {activeItem.exam.generatedByAI && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300">
                AI
              </span>
            )}
            <strong className="text-slate-900 dark:text-slate-100">{activeItem.exam.title}</strong>
            <span>· {activeItem.exam.domainName}</span>
          </div>
        </div>

        <ExerciseWorkbench
          exam={activeItem.exam}
          exercise={activeItem.exercise}
          savedProgress={progress.exercises[activeItem.key]}
          coachData={coachData}
          tutorStatus={tutorStatus}
          models={models}
          selectedModel={selectedModel}
          onSelectModel={onSelectModel}
          onSaveProgress={(patch) => onSaveExerciseProgress(activeItem.key, patch)}
          onSyncProgress={onSyncProgress}
          onSyncCoach={onSyncCoach}
          onExamGenerated={(newExam, autoSelect) => {
            onExamGenerated?.(newExam);
            if (autoSelect && newExam.exercises[0]) {
              onSelectKey(`${newExam.id}:${newExam.exercises[0].id}`);
            }
          }}
          onOpenPlaybook={onOpenPlaybook}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sub-tabs: Catalog vs Error Ledger */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setSubTab('catalog')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              subTab === 'catalog'
                ? 'bg-white dark:bg-[#1E293B] text-[#1B3A6B] dark:text-sky-300 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Catalogo Esercizi ({allItems.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('errors')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              subTab === 'errors'
                ? 'bg-white dark:bg-[#1E293B] text-red-800 dark:text-red-400 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            Errori &amp; Red Flag ({activeErrors.length})
          </button>
        </div>

        {subTab === 'catalog' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: `Tutti (${allItems.length})` },
              { id: 'OFFICIAL', label: `Ufficiali 22–26 (${countsBySource.OFFICIAL})` },
              { id: 'COURSE_LAB', label: `Lab Progressivi (${countsBySource.COURSE_LAB})` },
              { id: 'SIMULATION', label: `Simulazioni Extra (${countsBySource.SIMULATION})` },
              { id: 'AI', label: `Generati AI (${countsBySource.AI})` },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSourceFilter(s.id as typeof sourceFilter)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  sourceFilter === s.id
                    ? 'bg-[#1B3A6B] dark:bg-sky-600 text-white border-transparent'
                    : 'bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {subTab === 'errors' ? (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Registro Errori (Ripetizione Spaziata)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Ogni Red Flag Anti-AI o errore di coerenza intercettato dal Linter viene salvato qui finché non lo risolvi.
            </p>
          </div>

          {activeErrors.length === 0 ? (
            <div className="text-center py-10 text-sm text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              Nessun errore aperto! Continua ad esercitarti sugli esercizi del catalogo.
            </div>
          ) : (
            <div className="space-y-2">
              {activeErrors.map((err) => (
                <div
                  key={err.id}
                  className={`border rounded-lg p-3.5 flex flex-wrap items-start justify-between gap-3 ${
                    err.severity === 'critical_ai'
                      ? 'bg-red-50/70 dark:bg-red-950/35 border-red-200 dark:border-red-800'
                      : 'bg-amber-50/70 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800'
                  }`}
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-[#1B3A6B] dark:text-sky-300">
                        {err.exerciseKey}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">{err.title}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{err.fix}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {err.exerciseKey !== 'GENERALE' && (
                      <button
                        type="button"
                        onClick={() => onSelectKey(err.exerciseKey)}
                        className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#1B3A6B] dark:bg-sky-600 text-white hover:bg-[#142c52] dark:hover:bg-sky-500 flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Rifai esercizio
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onResolveError(err.id)}
                      className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                    >
                      Segna risolto
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Filter className="w-4 h-4 text-[#1B3A6B] dark:text-sky-400 shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cerca pattern, traccia o parola chiave (es. TUTTI, glutine, h-index, droni)..."
                  className="flex-1 min-w-0 text-xs px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
              </div>
              <div className="grid grid-cols-2 sm:flex gap-2">
                <select
                  value={examFilter}
                  onChange={(e) => setExamFilter(e.target.value)}
                  className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-200 min-w-0"
                >
                  <option value="ALL">Tutte le tracce ({exams.length})</option>
                  {exams.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.generatedByAI ? '✨ ' : ''}
                      {e.title}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                  className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-200"
                >
                  <option value="ALL">Tutti gli stati</option>
                  <option value="todo">Da fare</option>
                  <option value="in_progress">In studio</option>
                  <option value="needs_review">Da rivedere</option>
                  <option value="mastered">Padroneggiati</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ALL_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTypeFilter(t.id)}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    typeFilter === t.id
                      ? 'bg-[#1B3A6B] dark:bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map(({ key, exam, exercise }) => {
              const ep = progress.exercises[key];
              const st = ep?.status || 'todo';
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectKey(key)}
                  className="text-left bg-white dark:bg-[#111827] hover:border-[#1B3A6B] dark:hover:border-sky-500 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs transition-all space-y-2 cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#1B3A6B]/10 dark:bg-sky-500/20 text-[#1B3A6B] dark:text-sky-300">
                          {exercise.type}
                        </span>
                        {exam.generatedByAI && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 inline-flex items-center gap-0.5">
                            <Sparkles className="w-2.5 h-2.5" /> AI
                          </span>
                        )}
                        {exam.category === 'COURSE_LAB' && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300">
                            LAB
                          </span>
                        )}
                        {exam.category === 'SIMULATION' && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300">
                            SIM
                          </span>
                        )}
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {exam.realDate} · Ex {exercise.number}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                          {exercise.points} pt
                        </span>
                        {st === 'mastered' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                        {st === 'needs_review' && <Clock className="w-4 h-4 text-amber-500" />}
                      </div>
                    </div>

                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {exercise.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{exercise.prompt}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 pt-1">
                    {exercise.reuseNote && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 inline-flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5" /> Riusato
                      </span>
                    )}
                    {exercise.patterns.slice(0, 2).map((p) => (
                      <span
                        key={p}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
