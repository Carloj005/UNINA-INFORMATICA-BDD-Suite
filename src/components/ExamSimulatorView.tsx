import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Timer,
  Play,
  Pause,
  Flag,
  RotateCcw,
  Award,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  Exam,
  ProgressState,
  CoachData,
  TutorStatus,
  ExerciseProgress,
  SimulationRecord,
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
  initialExamId?: string | null;
  autoStart?: boolean;
  onSaveExerciseProgress: (key: string, patch: Partial<ExerciseProgress>) => void;
  onSyncProgress?: (next: ProgressState) => void;
  onSyncCoach?: (next: CoachData) => void;
  onRecordSimulation: (record: SimulationRecord) => void;
  onUpdateSimulation?: (id: string, patch: Partial<SimulationRecord>) => void;
  onOpenPlaybook: (slug: string) => void;
}

function formatSeconds(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ExamSimulatorView: React.FC<Props> = ({
  exams,
  progress,
  coachData,
  tutorStatus,
  models,
  selectedModel,
  onSelectModel,
  initialExamId,
  autoStart = false,
  onSaveExerciseProgress,
  onSyncProgress,
  onSyncCoach,
  onRecordSimulation,
  onUpdateSimulation,
  onOpenPlaybook,
}) => {
  // Exclude single-topic COURSE_LAB packs from timed exam selector; show Official, Simulations, and AI exams
  const simExams = useMemo(() => {
    const filtered = exams.filter((e) => e.category !== 'COURSE_LAB');
    return filtered.length > 0 ? filtered : exams;
  }, [exams]);

  const [selectedExamId, setSelectedExamId] = useState<string>(
    initialExamId || simExams.find((e) => e.id === '22-06-2026')?.id || simExams[0]?.id || '',
  );
  const [partMode, setPartMode] = useState<'COMPLETO' | 'PRIMA' | 'SECONDA'>('COMPLETO');
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(150 * 60);
  const [initialDuration, setInitialDuration] = useState(150 * 60);
  const [currentExIdx, setCurrentExIdx] = useState(0);
  const [lastSimId, setLastSimId] = useState<string | null>(null);
  const autoStartedRef = useRef(false);

  useEffect(() => {
    if (initialExamId && simExams.some((e) => e.id === initialExamId)) {
      setSelectedExamId(initialExamId);
      setActive(false);
    }
  }, [initialExamId]);

  const exam = useMemo(() => simExams.find((e) => e.id === selectedExamId) || simExams[0], [simExams, selectedExamId]);

  const primaCount = useMemo(() => (exam ? exam.exercises.filter((e) => e.part === 'PRIMA').length : 0), [exam]);
  const secondaCount = useMemo(() => (exam ? exam.exercises.filter((e) => e.part === 'SECONDA').length : 0), [exam]);

  // Fix Bug #11: auto-reset partMode if newly chosen exam doesn't have exercises for the current partMode
  useEffect(() => {
    if (!exam) return;
    if (partMode === 'PRIMA' && primaCount === 0) setPartMode('COMPLETO');
    if (partMode === 'SECONDA' && secondaCount === 0) setPartMode('COMPLETO');
  }, [exam?.id, primaCount, secondaCount, partMode]);

  const activeExercises = useMemo(() => {
    if (!exam) return [];
    if (partMode === 'PRIMA') return exam.exercises.filter((e) => e.part === 'PRIMA');
    if (partMode === 'SECONDA') return exam.exercises.filter((e) => e.part === 'SECONDA');
    return exam.exercises;
  }, [exam, partMode]);

  // Support deep-link auto-start (one-shot so exiting a simulation does not re-start it)
  useEffect(() => {
    if (autoStart && !autoStartedRef.current && exam && activeExercises.length > 0 && !active) {
      autoStartedRef.current = true;
      const mins = exam.durationMinutes || 150;
      setInitialDuration(mins * 60);
      setSecondsLeft(mins * 60);
      setCurrentExIdx(0);
      setSubmitted(false);
      setLastSimId(null);
      setPaused(false);
      setActive(true);
    }
  }, [autoStart, exam?.id]);

  useEffect(() => {
    if (!active || paused || submitted) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [active, paused, submitted]);

  // Auto-submit when countdown hits 00:00:00
  useEffect(() => {
    if (active && !submitted && secondsLeft === 0) {
      handleSubmitExam();
    }
  }, [active, submitted, secondsLeft]);

  // Keep recorded simulation's selfScore & linterAvg synced as the student checks rubric items after submit
  useEffect(() => {
    if (!submitted || !lastSimId || !exam || !onUpdateSimulation) return;
    const scores = activeExercises.map((e) => progress.exercises[`${exam.id}:${e.id}`]?.lastLinterScore ?? 0);
    const linterAvg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const selfScore = activeExercises.reduce(
      (s, e) => s + (progress.exercises[`${exam.id}:${e.id}`]?.lastScore ?? 0),
      0,
    );
    const curRec = progress.simulations.find((s) => s.id === lastSimId);
    if (curRec && (curRec.selfScore !== selfScore || curRec.linterAvg !== linterAvg)) {
      onUpdateSimulation(lastSimId, { selfScore, linterAvg });
    }
  }, [submitted, lastSimId, progress.exercises, exam?.id]);

  const startSimulation = () => {
    if (!exam || activeExercises.length === 0) return;
    const mins = partMode === 'PRIMA' || partMode === 'SECONDA' ? 120 : exam.durationMinutes || 150;
    setInitialDuration(mins * 60);
    setSecondsLeft(mins * 60);
    setCurrentExIdx(0);
    setSubmitted(false);
    setLastSimId(null);
    setPaused(false);
    setActive(true);
  };

  const handleSubmitExam = () => {
    if (submitted) return;
    setSubmitted(true);
    setPaused(true);
    if (!exam) return;
    const maxPoints = activeExercises.reduce((s, e) => s + e.points, 0);
    const scores = activeExercises.map((e) => progress.exercises[`${exam.id}:${e.id}`]?.lastLinterScore ?? 0);
    const linterAvg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const selfScore = activeExercises.reduce(
      (s, e) => s + (progress.exercises[`${exam.id}:${e.id}`]?.lastScore ?? 0),
      0,
    );

    const simId = `sim-${Date.now()}`;
    setLastSimId(simId);
    onRecordSimulation({
      id: simId,
      examId: exam.id,
      examTitle: exam.title,
      part: partMode,
      durationSec: initialDuration - secondsLeft,
      finishedAt: new Date().toISOString(),
      selfScore,
      maxPoints,
      linterAvg,
    });
  };

  if (!active || !exam) {
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 shadow-xs space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#1B3A6B] dark:text-sky-400 font-bold text-lg">
              <Timer className="w-5 h-5 shrink-0" />
              <span>Simulatore Esame Scritto Cronometrato</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Allena la gestione reale del tempo: durante la prova le soluzioni ufficiali sono bloccate. Alla consegna sblocchi la rubrica a punti, l&apos;Audit Anti-Bocciatura e il Tutor AI opzionale. Include sia gli appelli 2022–2026 sia le prove generate dall&apos;AI!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                1. Scegli la traccia d&apos;esame:
              </label>
              <select
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                className="w-full text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2.5 bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 font-medium"
              >
                {simExams.some((e) => e.generatedByAI) && (
                  <optgroup label="✨ Prove Generate dal Tutor AI">
                    {simExams
                      .filter((e) => e.generatedByAI)
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          ✨ [AI] {e.title} ({e.exercises.length} es. · {e.durationMinutes} min)
                        </option>
                      ))}
                  </optgroup>
                )}
                <optgroup label="🎓 Appelli Ufficiali UNINA (2022–2026)">
                  {simExams
                    .filter((e) => !e.generatedByAI && e.category !== 'SIMULATION')
                    .map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.title} ({e.exercises.length} es. · {e.durationMinutes} min)
                      </option>
                    ))}
                </optgroup>
                {simExams.some((e) => e.category === 'SIMULATION') && (
                  <optgroup label="🏆 Simulazioni Complete Extra (Calibrate Mara Sangiovanni)">
                    {simExams
                      .filter((e) => e.category === 'SIMULATION')
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          [SIM] {e.title} ({e.exercises.length} es. · {e.durationMinutes} min)
                        </option>
                      ))}
                  </optgroup>
                )}
              </select>
              {exam?.generatedByAI && (
                <div className="text-[11px] bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Generata con {exam.generatedModelLabel || exam.generatedModelId}</span>
                </div>
              )}
              {exam?.reuseBadge && (
                <div className="text-[11px] bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-lg px-2.5 py-1.5">
                  ★ {exam.reuseBadge}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                2. Modalità di svolgimento:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    id: 'COMPLETO',
                    label: 'Completo',
                    sub: `${exam?.durationMinutes || 150} min`,
                    disabled: !exam || exam.exercises.length === 0,
                  },
                  {
                    id: 'PRIMA',
                    label: '1ª Parte',
                    sub: primaCount > 0 ? `120 min (${primaCount} es.)` : 'Non presente',
                    disabled: primaCount === 0,
                  },
                  {
                    id: 'SECONDA',
                    label: '2ª Parte',
                    sub: secondaCount > 0 ? `120 min (${secondaCount} es.)` : 'Non presente',
                    disabled: secondaCount === 0,
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => setPartMode(opt.id as typeof partMode)}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                      opt.disabled
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 opacity-45 cursor-not-allowed'
                        : partMode === opt.id
                          ? 'border-[#1B3A6B] dark:border-sky-400 bg-[#1B3A6B]/5 dark:bg-sky-950/50 ring-1 ring-[#1B3A6B] dark:ring-sky-400 cursor-pointer'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0F172A] hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                    }`}
                  >
                    <div className="font-bold text-slate-900 dark:text-slate-100">{opt.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Esercizi selezionati: <strong className="text-slate-900 dark:text-slate-100">{activeExercises.length}</strong> · Totale punti:{' '}
              <strong className="text-slate-900 dark:text-slate-100">{activeExercises.reduce((s, e) => s + e.points, 0)} pt</strong>
            </div>
            <button
              type="button"
              disabled={activeExercises.length === 0}
              onClick={startSimulation}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold bg-[#1B3A6B] dark:bg-sky-600 hover:bg-[#142c52] dark:hover:bg-sky-500 text-white flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-40"
            >
              <Play className="w-4 h-4" />
              Avvia Simulazione Cronometrata
            </button>
          </div>
        </div>

        {/* Simulation History */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Award className="w-4 h-4 text-[#1B3A6B] dark:text-sky-400" />
            <span>Storico Simulazioni ({progress.simulations.length})</span>
          </div>
          {progress.simulations.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">Nessuna simulazione ancora completata.</p>
          ) : (
            <div className="space-y-2">
              {progress.simulations.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2.5"
                >
                  <div>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{s.examTitle}</span>{' '}
                    <span className="text-slate-500 dark:text-slate-400">({s.part})</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 font-mono">
                    <span className="text-slate-600 dark:text-slate-400">Tempo: {formatSeconds(s.durationSec)}</span>
                    <span className="text-[#1B3A6B] dark:text-sky-400 font-bold">Linter: {s.linterAvg}/100</span>
                    <span className="text-emerald-800 dark:text-emerald-400 font-bold">
                      Autoval: {s.selfScore}/{s.maxPoints} pt
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const curExercise = activeExercises[currentExIdx] || activeExercises[0];
  const exKey = `${exam.id}:${curExercise.id}`;

  return (
    <div className="space-y-4">
      {/* Live Timer Header */}
      <div className="bg-gradient-to-r from-[#1B3A6B] to-[#13294D] dark:from-[#162C52] dark:to-[#0E1E3A] border border-sky-400/20 text-white rounded-xl px-3.5 sm:px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3 sticky top-14 z-30">
        <div className="min-w-0">
          <div className="text-[11px] sm:text-xs text-sky-200 font-medium truncate">
            Simulazione {partMode} · {exam.title}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {activeExercises.map((ex, i) => {
              const ep = progress.exercises[`${exam.id}:${ex.id}`];
              const hasDraft = Boolean(
                ep?.draft?.trim() ||
                  ep?.restructuringState?.logicalSchemaText?.trim() ||
                  ep?.restructuringState?.motivations?.trim(),
              );
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setCurrentExIdx(i)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                    i === currentExIdx
                      ? 'bg-white text-[#1B3A6B]'
                      : hasDraft
                        ? 'bg-emerald-500/25 text-emerald-100 border border-emerald-300/40'
                        : 'bg-white/10 text-sky-100 hover:bg-white/20'
                  }`}
                >
                  <span>Ex {ex.number}</span>
                  <span className="opacity-75 text-[10px]">({ex.points}pt)</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`font-mono text-base sm:text-lg font-bold px-3 py-1 rounded-lg ${
              secondsLeft < 900 ? 'bg-red-500 text-white' : 'bg-white/15 text-white'
            }`}
          >
            {formatSeconds(secondsLeft)}
          </div>
          {!submitted ? (
            <>
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                className="p-2 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                title={paused ? 'Riprendi timer' : 'Metti in pausa'}
              >
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Consegna</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setActive(false)}
              className="px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Esci
            </button>
          )}
        </div>
      </div>

      {submitted && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Compito consegnato in {formatSeconds(initialDuration - secondsLeft)}! Ora puoi aprire la soluzione, spuntare la rubrica a punti su ogni esercizio e lanciare il Tutor Antigravity.
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-bold text-[#1B3A6B] dark:text-sky-400">
            <ShieldCheck className="w-4 h-4" /> Verifica anche il Controllo Anti-Bocciatura su tutti gli esercizi!
          </span>
        </div>
      )}

      <ExerciseWorkbench
        exam={exam}
        exercise={curExercise}
        savedProgress={progress.exercises[exKey]}
        coachData={coachData}
        tutorStatus={tutorStatus}
        models={models}
        selectedModel={selectedModel}
        onSelectModel={onSelectModel}
        hideSolutions={!submitted}
        onSaveProgress={(patch) => onSaveExerciseProgress(exKey, patch)}
        onSyncProgress={onSyncProgress}
        onSyncCoach={onSyncCoach}
        onOpenPlaybook={onOpenPlaybook}
      />
    </div>
  );
};
