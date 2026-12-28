import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  FlaskConical,
  Trophy,
  Sparkles,
  Clock,
  Timer,
  Flame,
  ListChecks,
  Wand2,
  Loader2,
  Trash2,
  AlertTriangle,
  Lock,
  ShieldAlert,
  StickyNote,
} from 'lucide-react';
import { renderSafeMarkdown } from '../utils/safeMarkdown';
import { api } from '../api';
import type {
  AgyModelInfo,
  CoachData,
  Exam,
  ExerciseProgress,
  GuidedProgress,
  GuidedRoom,
  GuidedStep,
  ProgressState,
  StudyPlan,
  TutorStatus,
} from '../types';
import { MermaidDiagram } from './MermaidDiagram';
import { ExerciseWorkbench } from './ExerciseWorkbench';

interface Props {
  rooms: GuidedRoom[];
  plans: StudyPlan[];
  exams: Exam[];
  progress: ProgressState;
  coachData: CoachData;
  tutorStatus: TutorStatus | null;
  models: AgyModelInfo[];
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
  initialStepId?: string | null;
  onSelectPlan: (planId: '7d' | '14d' | '30d') => void;
  onPatchGuided: (patch: Partial<GuidedProgress>) => void;
  onSaveExerciseProgress: (key: string, patch: Partial<ExerciseProgress>) => void;
  onSyncProgress: (next: ProgressState) => void;
  onSyncCoach: (next: CoachData) => void;
  onExamGenerated: (exam: Exam) => void;
  onDeleteGenerated: (examId: string) => void;
  onStartSimWithExam: (examId: string) => void;
  onOpenPlaybook: (slug: string) => void;
  onOpenCoachTab: () => void;
  onExit: () => void;
}

function splitMermaidChunks(md: string): { type: 'md' | 'mermaid'; content: string }[] {
  const chunks: { type: 'md' | 'mermaid'; content: string }[] = [];
  const regex = /```mermaid\n([\s\S]*?)```/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(md)) !== null) {
    if (match.index > lastIdx) {
      chunks.push({ type: 'md', content: md.slice(lastIdx, match.index) });
    }
    chunks.push({ type: 'mermaid', content: match[1].trim() });
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < md.length) {
    chunks.push({ type: 'md', content: md.slice(lastIdx) });
  }
  return chunks;
}

function getRank(pct: number): { label: string; color: string } {
  if (pct >= 90) return { label: '30 e Lode Ready', color: 'text-emerald-400' };
  if (pct >= 70) return { label: 'Specialista PL/SQL', color: 'text-sky-400' };
  if (pct >= 45) return { label: 'Architetto Relazionale', color: 'text-indigo-400' };
  if (pct >= 20) return { label: 'Query Builder', color: 'text-amber-400' };
  return { label: 'Apprendista BDD', color: 'text-slate-300' };
}

const DIFF_BADGE: Record<GuidedStep['difficulty'], string> = {
  Base: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  Intermedio: 'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  Esame: 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  '30L': 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800',
};

export const GuidedPathView: React.FC<Props> = ({
  rooms,
  plans,
  exams,
  progress,
  coachData,
  tutorStatus,
  models,
  selectedModel,
  onSelectModel,
  initialStepId,
  onSelectPlan,
  onPatchGuided,
  onSaveExerciseProgress,
  onSyncProgress,
  onSyncCoach,
  onExamGenerated,
  onDeleteGenerated,
  onStartSimWithExam,
  onOpenPlaybook,
  onOpenCoachTab,
  onExit,
}) => {
  const planId = progress.studyPlan;
  const guided = progress.guidedPath || { completedSteps: [], quizAnswers: {}, currentStepByPlan: {} };

  // Filter rooms & steps by selected study plan
  const filteredRooms = useMemo(() => {
    return rooms
      .map((room) => ({
        ...room,
        steps: room.steps.filter((s) => s.plans.includes(planId)),
      }))
      .filter((room) => room.steps.length > 0);
  }, [rooms, planId]);

  const flatSteps = useMemo(() => {
    const out: { room: GuidedRoom; step: GuidedStep }[] = [];
    for (const room of filteredRooms) {
      for (const step of room.steps) {
        out.push({ room, step });
      }
    }
    return out;
  }, [filteredRooms]);

  // Determine initial active step
  const resolveStartStepId = () => {
    if (initialStepId && flatSteps.some((x) => x.step.id === initialStepId)) return initialStepId;
    const saved = guided.currentStepByPlan?.[planId];
    if (saved && flatSteps.some((x) => x.step.id === saved)) return saved;
    const firstTodo = flatSteps.find((x) => !guided.completedSteps.includes(x.step.id));
    return firstTodo?.step.id || flatSteps[0]?.step.id || '';
  };

  const [activeStepId, setActiveStepId] = useState<string>(resolveStartStepId);
  const [openRooms, setOpenRooms] = useState<Record<string, boolean>>({});
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Inline AI Variant Practice state (per Lab step)
  const [activeVariantExamId, setActiveVariantExamId] = useState<string | null>(null);
  const [genDifficulty, setGenDifficulty] = useState<'base' | 'esame' | '30L'>('base');
  const [generatingVariant, setGeneratingVariant] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [genNotice, setGenNotice] = useState<string | null>(null);
  const [showRoomNotes, setShowRoomNotes] = useState(false);
  const [pathCompletedBanner, setPathCompletedBanner] = useState(false);
  const autoGenTriggeredRef = useRef<Set<string>>(new Set());
  const lastAppliedInitialStepRef = useRef<string | null>(initialStepId || null);
  const currentStepIdRef = useRef<string>(activeStepId);

  const activeModelObj = models.find((m) => m.id === selectedModel) || models[0];
  const activeModelLabel = activeModelObj?.label || selectedModel || tutorStatus?.defaultModelLabel || 'Offline';

  // Sync only when initialStepId genuinely changes, or when plan switch drops current activeStepId
  useEffect(() => {
    if (
      initialStepId &&
      initialStepId !== lastAppliedInitialStepRef.current &&
      flatSteps.some((x) => x.step.id === initialStepId)
    ) {
      lastAppliedInitialStepRef.current = initialStepId;
      setActiveStepId(initialStepId);
      return;
    }
    if (!flatSteps.some((x) => x.step.id === activeStepId)) {
      const saved = guided.currentStepByPlan?.[planId];
      const next =
        (saved && flatSteps.some((x) => x.step.id === saved) ? saved : null) ||
        flatSteps.find((x) => !guided.completedSteps.includes(x.step.id))?.step.id ||
        flatSteps[0]?.step.id ||
        '';
      setActiveStepId(next);
    }
  }, [planId, initialStepId, flatSteps.length]);

  const activeIdx = Math.max(
    0,
    flatSteps.findIndex((x) => x.step.id === activeStepId),
  );
  const currentEntry = flatSteps[activeIdx] || flatSteps[0];
  currentStepIdRef.current = currentEntry?.step.id || '';

  // Auto-open the room containing the active step & reset inline variant state on step switch
  useEffect(() => {
    if (currentEntry?.room.id) {
      setOpenRooms((prev) => ({ ...prev, [currentEntry.room.id]: true }));
    }
    setActiveVariantExamId(null);
    setGenError(null);
    setGenNotice(null);
    if (currentEntry?.step.difficulty === '30L') setGenDifficulty('30L');
    else if (currentEntry?.step.difficulty === 'Esame') setGenDifficulty('esame');
    else setGenDifficulty('base');
  }, [currentEntry?.step.id]);

  const selectStep = (stepId: string) => {
    setActiveStepId(stepId);
    setMobileNavOpen(false);
    onPatchGuided({
      currentStepByPlan: { [planId]: stepId },
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getStepExerciseKeys = (step: GuidedStep): string[] => {
    if (step.kind !== 'lab') return [];
    const keys: string[] = [];
    if (step.exerciseKey) keys.push(step.exerciseKey);
    for (const e of exams) {
      if (e.generatedByAI && e.linkedStepId === step.id && e.exercises[0]) {
        keys.push(`${e.id}:${e.exercises[0].id}`);
      }
    }
    return keys;
  };

  const getStepMasteryStats = (step: GuidedStep) => {
    const keys = getStepExerciseKeys(step);
    const cleanCount = keys.filter((k) => Boolean(progress.exercises[k]?.cleanMastered)).length;
    const origClean = Boolean(step.exerciseKey && progress.exercises[step.exerciseKey]?.cleanMastered);
    const storedReq = coachData?.stepRequirements?.[step.id];
    const reqNum = storedReq?.requiredCleanVariants || 1;
    const requiredCleanVariants = origClean && reqNum <= 1 ? 1 : reqNum;
    return {
      cleanCount,
      requiredCleanVariants,
      requirementReason: storedReq?.reason || '',
      passed: cleanCount >= requiredCleanVariants,
    };
  };

  const isLabStepCleanPassed = (step: GuidedStep): boolean => {
    return getStepMasteryStats(step).passed;
  };

  const isLabStepNeedsReview = (step: GuidedStep): boolean => {
    if (step.kind !== 'lab' || isLabStepCleanPassed(step)) return false;
    return getStepExerciseKeys(step).some((k) => {
      const ex = progress.exercises[k];
      if (!ex) return false;
      return (
        ex.status === 'needs_review' ||
        Boolean(ex.aiAssisted) ||
        (ex.aiRequests || 0) > 0 ||
        (ex.logicErrors || 0) > 1 ||
        (ex.compilerAttempts || 0) > 3 ||
        Boolean(ex.solutionOpened)
      );
    });
  };

  const isQuizStepPassed = (step: GuidedStep): boolean => {
    if (step.kind !== 'quiz') return true;
    const qs = step.questions || [];
    return qs.length > 0 && qs.every((q) => guided.quizAnswers?.[q.id] === q.correctIndex);
  };

  const isStepCompleted = (step: GuidedStep) => {
    if (step.kind === 'lab') {
      return isLabStepCleanPassed(step);
    }
    if (step.kind === 'quiz') {
      return isQuizStepPassed(step) && guided.completedSteps.includes(step.id);
    }
    return guided.completedSteps.includes(step.id);
  };

  const toggleStepDone = (stepId: string, forceDone?: boolean) => {
    const targetStep = flatSteps.find((x) => x.step.id === stepId)?.step;
    if (targetStep?.kind === 'lab' && forceDone !== false && !isLabStepCleanPassed(targetStep)) {
      return; // Cannot manually bypass Strict 30L Mastery Gate on Lab steps
    }
    if (targetStep?.kind === 'quiz' && forceDone !== false && !isQuizStepPassed(targetStep)) {
      return; // Cannot manually mark a Quiz checkpoint done before answering all questions correctly
    }
    const exists = guided.completedSteps.includes(stepId);
    let nextCompleted: string[];
    if (forceDone === true) {
      nextCompleted = exists ? guided.completedSteps : [...guided.completedSteps, stepId];
    } else if (forceDone === false) {
      nextCompleted = guided.completedSteps.filter((id) => id !== stepId);
    } else {
      nextCompleted = exists
        ? guided.completedSteps.filter((id) => id !== stepId)
        : [...guided.completedSteps, stepId];
    }
    onPatchGuided({ completedSteps: nextCompleted });
  };

  const handleCompleteAndNext = () => {
    if (!currentEntry) return;
    const stepId = currentEntry.step.id;
    if (currentEntry.step.kind === 'lab' && !isLabStepCleanPassed(currentEntry.step)) {
      return; // Locked until clean 30L mastery is achieved on original or an AI variant
    }
    if (currentEntry.step.kind === 'quiz' && !isQuizStepPassed(currentEntry.step)) {
      return; // Locked until all quiz checkpoint questions are answered correctly
    }
    const nextEntry = flatSteps[activeIdx + 1];
    const nextCompleted = guided.completedSteps.includes(stepId)
      ? guided.completedSteps
      : [...guided.completedSteps, stepId];

    onPatchGuided({
      completedSteps: nextCompleted,
      currentStepByPlan: nextEntry ? { [planId]: nextEntry.step.id } : { [planId]: stepId },
    });

    if (nextEntry) {
      setPathCompletedBanner(false);
      setActiveStepId(nextEntry.step.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setPathCompletedBanner(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAnswerQuiz = (questionId: string, optionIdx: number) => {
    const nextAnswers = { ...guided.quizAnswers, [questionId]: optionIdx };
    const questions = currentEntry?.step.questions || [];
    const allCorrect =
      questions.length > 0 && questions.every((q) => nextAnswers[q.id] === q.correctIndex);

    const nextCompleted =
      allCorrect && currentEntry && !guided.completedSteps.includes(currentEntry.step.id)
        ? [...guided.completedSteps, currentEntry.step.id]
        : guided.completedSteps;

    onPatchGuided({
      quizAnswers: nextAnswers,
      completedSteps: nextCompleted,
    });
  };

  // Resolve Lab exam + exercise (original + AI variants generated for this step)
  const labResolved = useMemo(() => {
    if (currentEntry?.step.kind !== 'lab' || !currentEntry.step.exerciseKey) return null;
    const [examId, exId] = currentEntry.step.exerciseKey.split(':');
    const exam = exams.find((e) => e.id === examId);
    const exercise = exam?.exercises.find((ex) => ex.id === exId);
    if (!exam || !exercise) return null;
    return { exam, exercise, key: currentEntry.step.exerciseKey };
  }, [currentEntry, exams]);

  const stepVariants = useMemo(() => {
    if (!currentEntry || currentEntry.step.kind !== 'lab') return [];
    return exams
      .filter((e) => e.generatedByAI && e.linkedStepId === currentEntry.step.id && e.exercises.length > 0)
      .sort((a, b) => (a.generatedAt || '').localeCompare(b.generatedAt || ''));
  }, [exams, currentEntry]);

  const activeLab = useMemo(() => {
    if (activeVariantExamId) {
      const vExam = stepVariants.find((v) => v.id === activeVariantExamId);
      if (vExam && vExam.exercises[0]) {
        return {
          exam: vExam,
          exercise: vExam.exercises[0],
          key: `${vExam.id}:${vExam.exercises[0].id}`,
          isVariant: true,
        };
      }
    }
    return labResolved ? { ...labResolved, isVariant: false } : null;
  }, [activeVariantExamId, stepVariants, labResolved]);

  const handleGenerateVariant = async (): Promise<boolean> => {
    if (!currentEntry || !labResolved || generatingVariant) return false;
    const targetStepId = currentEntry.step.id;
    setGeneratingVariant(true);
    setGenError(null);
    setGenNotice(null);
    try {
      const res = await api.generateExamOrExercise({
        kind: 'exercise',
        exerciseType: labResolved.exercise.type,
        difficulty: genDifficulty,
        model: selectedModel,
        linkedStepId: targetStepId,
        focusContext: {
          stepTitle: currentEntry.step.title,
          exerciseTitle: labResolved.exercise.title,
          patterns: labResolved.exercise.patterns,
          samplePrompt: labResolved.exercise.prompt,
          excludeDomains: [labResolved.exam.domainName, ...stepVariants.map((v) => v.domainName)].filter(Boolean),
        },
      });
      if (res.ok && res.exam) {
        onExamGenerated(res.exam);
        if (currentStepIdRef.current === targetStepId) {
          setActiveVariantExamId(res.exam.id);
          const secs = res.elapsedMs ? `${(res.elapsedMs / 1000).toFixed(1)}s` : '';
          setGenNotice(
            `Variante AI #${stepVariants.length + 1} pronta${secs ? ` in ${secs}` : ''} (${res.modelUsed?.label || activeModelLabel})${res.sandboxVerified ? ' · Sandbox SQL verificata!' : ''}`,
          );
        }
        return true;
      } else {
        if (currentStepIdRef.current === targetStepId) {
          setGenError(res.error || 'Impossibile generare una nuova variante.');
        }
        return false;
      }
    } catch (err) {
      if (currentStepIdRef.current === targetStepId) {
        setGenError(err instanceof Error ? err.message : 'Errore di rete durante la generazione.');
      }
      return false;
    } finally {
      setGeneratingVariant(false);
    }
  };

  // Resolve Boss exam
  const bossExam = useMemo(() => {
    if (currentEntry?.step.kind !== 'boss' || !currentEntry.step.examId) return null;
    return exams.find((e) => e.id === currentEntry.step.examId) || null;
  }, [currentEntry, exams]);

  // Compute Plan XP & Completion metrics
  const completedInPlan = flatSteps.filter((x) => isStepCompleted(x.step)).length;
  const totalInPlan = flatSteps.length;
  const pct = totalInPlan > 0 ? Math.round((completedInPlan / totalInPlan) * 100) : 0;
  const earnedXp = flatSteps.reduce((s, x) => s + (isStepCompleted(x.step) ? x.step.xp : 0), 0);
  const totalXp = flatSteps.reduce((s, x) => s + x.step.xp, 0);
  const rank = getRank(pct);

  const stepIcon = (kind: GuidedStep['kind']) => {
    if (kind === 'theory') return BookOpen;
    if (kind === 'quiz') return HelpCircle;
    if (kind === 'boss') return Trophy;
    return FlaskConical;
  };

  const stepKindLabel = (kind: GuidedStep['kind']) => {
    if (kind === 'theory') return 'Teoria Guidata';
    if (kind === 'quiz') return 'Checkpoint Quiz';
    if (kind === 'boss') return 'Boss Fight Cronometrato';
    return 'Laboratorio Pratico';
  };

  if (!currentEntry) {
    return (
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">Nessun passo trovato per questo percorso.</p>
        <button
          type="button"
          onClick={onExit}
          className="px-4 py-2 rounded-lg bg-[#1B3A6B] dark:bg-sky-600 text-white text-xs font-bold cursor-pointer"
        >
          Torna alla Panoramica
        </button>
      </div>
    );
  }

  const { room: curRoom, step: curStep } = currentEntry;
  const curStepStats = curStep.kind === 'lab' ? getStepMasteryStats(curStep) : null;
  const curDone = isStepCompleted(curStep);
  const curLabLocked = curStep.kind === 'lab' && !curDone;
  const curQuizLocked = curStep.kind === 'quiz' && !isQuizStepPassed(curStep);
  const activeLabProg = activeLab ? progress.exercises[activeLab.key] : undefined;
  const activeLabAi = activeLabProg?.aiRequests ?? 0;
  const activeLabAiAssisted = Boolean(activeLabProg?.aiAssisted) || activeLabAi > 0;
  const activeLabCompiler = activeLabProg?.compilerAttempts ?? 0;
  const activeLabSyntax = activeLabProg?.syntaxErrors ?? 0;
  const activeLabLogic = activeLabProg?.logicErrors ?? 0;
  const activeLabSpoiler = Boolean(activeLabProg?.solutionOpened);
  const activeLabDisqualified =
    curLabLocked &&
    Boolean(activeLab) &&
    !activeLabProg?.cleanMastered &&
    (activeLabAiAssisted ||
      activeLabLogic > 1 ||
      activeLabCompiler > 3 ||
      activeLabSpoiler ||
      activeLabProg?.status === 'needs_review');
  const theoryChunks = curStep.kind === 'theory' && curStep.content ? splitMermaidChunks(curStep.content) : [];

  const ROOM_TOPIC_MAP: Record<string, string[]> = {
    M1: ['GENERALE', 'AR', 'SQL'],
    M2: ['AR'],
    M3: ['SQL'],
    M4: ['VINCOLI'],
    M5: ['RISTRUTTURAZIONE'],
    M6: ['TRIGGER'],
    M7: ['PLSQL', 'SQL_DINAMICO'],
    SIM: ['GENERALE'],
  };
  const curRoomKey = curRoom.id.toUpperCase();
  const roomNotes = (coachData?.notes || []).filter((n) => {
    if (n.roomId && n.roomId.toUpperCase() === curRoomKey) return true;
    const topics = ROOM_TOPIC_MAP[curRoomKey] || [];
    return topics.includes(n.topic);
  });

  return (
    <div className="space-y-4">
      {/* Top Academy Command Bar */}
      <div className="bg-gradient-to-r from-[#0F2447] via-[#1B3A6B] to-[#0E3156] dark:from-[#0E1B33] dark:via-[#14294A] dark:to-[#0C223B] border border-sky-400/25 text-white rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onExit}
              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Piani</span>
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>BDD Academy · Percorso Guidato Passo-Passo</span>
              </div>
              <div className="text-sm sm:text-base font-extrabold truncate">
                {plans.find((p) => p.id === planId)?.name || 'Percorso 14 giorni'}
              </div>
            </div>
          </div>

          {/* Plan quick switcher + XP */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex bg-black/25 p-0.5 rounded-lg border border-white/10">
              {(['7d', '14d', '30d'] as const).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => onSelectPlan(pid)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                    planId === pid ? 'bg-sky-500 text-slate-950' : 'text-sky-100/80 hover:text-white'
                  }`}
                >
                  {pid === '7d' ? '7gg' : pid === '14d' ? '14gg' : '30gg'}
                </button>
              ))}
            </div>
            <div className="px-3 py-1 rounded-lg bg-black/25 border border-white/10 text-xs font-mono font-bold flex items-center gap-2">
              <span className="text-amber-300">{earnedXp}/{totalXp} XP</span>
              <span className="text-white/30">|</span>
              <span className={rank.color}>{rank.label}</span>
            </div>
          </div>
        </div>

        {/* Unified Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-sky-100/90">
            <span>
              Step {activeIdx + 1} di {totalInPlan} · <strong>{curStep.dayByPlan[planId]}</strong> · {curRoom.code}
            </span>
            <span className="font-bold">
              {completedInPlan}/{totalInPlan} completati ({pct}%)
            </span>
          </div>
          <div className="w-full h-2 bg-black/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Split: Room Navigator + Active Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Room & Task Tree (collapsible on mobile) */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xs space-y-2 lg:sticky lg:top-20">
          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="w-full flex items-center justify-between gap-2 text-left lg:cursor-default cursor-pointer px-1 py-0.5"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#1B3A6B] dark:text-sky-400">
              <ListChecks className="w-4 h-4 shrink-0" />
              <span>Mappa Stanze &amp; Task ({completedInPlan}/{totalInPlan})</span>
            </div>
            <span className="lg:hidden text-slate-400">
              {mobileNavOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </span>
          </button>

          <div className={`${mobileNavOpen ? 'block' : 'hidden'} lg:block space-y-2 max-h-[72vh] overflow-y-auto pr-0.5`}>
            {filteredRooms.map((room) => {
              const roomDone = room.steps.filter((s) => isStepCompleted(s)).length;
              const isOpen = openRooms[room.id] ?? room.id === curRoom.id;
              return (
                <div
                  key={room.id}
                  className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50/70 dark:bg-[#0B1120]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenRooms((prev) => ({ ...prev, [room.id]: !isOpen }))}
                    className="w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-extrabold text-sky-700 dark:text-sky-400">{room.code}</span>
                        <span className="text-[10px] text-slate-400">
                          {roomDone}/{room.steps.length}
                        </span>
                        {(coachData?.roomPriorities?.[room.id.toUpperCase()]?.level === 'urgente' ||
                          coachData?.roomPriorities?.[room.id.toLowerCase()]?.level === 'urgente') && (
                          <span className="px-1.5 py-0.2 rounded bg-red-500/20 text-red-400 border border-red-500/40 text-[9px] font-bold">
                            Urgente
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{room.title}</div>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800/70">
                      {room.steps.map((s) => {
                        const done = isStepCompleted(s);
                        const needsRev = isLabStepNeedsReview(s);
                        const isActive = s.id === curStep.id;
                        const Icon = stepIcon(s.kind);
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => selectStep(s.id)}
                            className={`w-full text-left px-2.5 py-2 text-xs flex items-start gap-2 transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#1B3A6B] dark:bg-sky-600/25 text-white dark:text-sky-200 border-l-2 border-sky-400'
                                : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {done ? (
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  isActive ? 'text-emerald-300' : 'text-emerald-500'
                                }`}
                              />
                            ) : needsRev ? (
                              <AlertTriangle
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  isActive ? 'text-amber-300' : 'text-amber-500'
                                }`}
                              />
                            ) : (
                              <Circle
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  isActive ? 'text-sky-200' : 'text-slate-400 dark:text-slate-600'
                                }`}
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1 text-[10px] opacity-80">
                                <Icon className="w-3 h-3 shrink-0" />
                                <span>{s.dayByPlan[planId]}</span>
                                <span>·</span>
                                <span>{s.estimatedMin}m</span>
                              </div>
                              <div className="font-semibold leading-snug line-clamp-2 mt-0.5">{s.title}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Main Active Step Stage */}
        <div className="lg:col-span-8 xl:col-span-9 min-w-0 space-y-4">
          {pathCompletedBanner && (
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                <Trophy className="w-6 h-6 text-amber-300 shrink-0" />
                <div>
                  <div className="font-extrabold">Complimenti! Hai raggiunto l&apos;ultimo traguardo del Percorso 30L!</div>
                  <div className="text-emerald-100 text-xs">
                    Progresso piano: {completedInPlan}/{totalInPlan} step ({pct}%) · {earnedXp} XP. Pronto per la prova cronometrata!
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onExit}
                className="px-3.5 py-2 rounded-lg bg-white text-emerald-900 font-bold text-xs cursor-pointer shrink-0"
              >
                Torna alla Dashboard 30L
              </button>
            </div>
          )}

          {/* Step Meta Header */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1B3A6B] dark:bg-sky-600 text-white">
                  {curRoom.code} · {curStep.dayByPlan[planId]}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  {stepKindLabel(curStep.kind)}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${DIFF_BADGE[curStep.difficulty]}`}>
                  {curStep.difficulty}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  +{curStep.xp} XP
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 ml-1">
                  <Clock className="w-3 h-3" /> ~{curStep.estimatedMin} min
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenPlaybook(curRoom.playbookSlug)}
                className="text-xs font-semibold text-[#1B3A6B] dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Approfondisci nel Playbook
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100">{curStep.title}</h2>
              <div className="flex flex-wrap items-center gap-1.5">
                {curStepStats && (
                  <span
                    title={curStepStats.requirementReason || 'Verifiche autonome 30L completate su questo step'}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold border inline-flex items-center gap-1 ${
                      curStepStats.passed
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                        : 'bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 border-sky-200 dark:border-sky-800'
                    }`}
                  >
                    Verifiche 30L: {curStepStats.cleanCount}/{curStepStats.requiredCleanVariants}
                  </span>
                )}
                {curDone ? (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {curStep.kind === 'lab' ? 'Completato · 30L' : 'Completato'}
                  </span>
                ) : curLabLocked && activeLabDisqualified ? (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-400 dark:border-amber-700 inline-flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> Serve Prova Autonoma
                  </span>
                ) : null}
              </div>
            </div>

            {/* Contextual Room Notes Strip */}
            {roomNotes.length > 0 && (
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRoomNotes((v) => !v)}
                    className="text-xs font-bold text-purple-800 dark:text-purple-300 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <StickyNote className="w-3.5 h-3.5 shrink-0" />
                    <span>Appunti del Coach &amp; Tuoi su questo modulo ({roomNotes.length})</span>
                    {showRoomNotes ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCoachTab}
                    className="text-[11px] font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Apri Quaderno →
                  </button>
                </div>
                {showRoomNotes && (
                  <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                    {roomNotes.slice(0, 4).map((note) => (
                      <div
                        key={note.id}
                        className="rounded-lg bg-purple-50/70 dark:bg-purple-950/35 border border-purple-200 dark:border-purple-900/70 p-2.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-bold text-slate-900 dark:text-slate-100 truncate">{note.title}</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200 shrink-0">
                            {note.author === 'tutor' ? '✨ Tutor' : 'Tuo'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-3 whitespace-pre-line">
                          {note.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* STAGE A: THEORY LESSON */}
          {curStep.kind === 'theory' && (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
              {theoryChunks.map((ch, idx) =>
                ch.type === 'mermaid' ? (
                  <MermaidDiagram key={idx} chart={ch.content} />
                ) : (
                  <div
                    key={idx}
                    className="prose-bdd text-sm"
                    dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(ch.content) }}
                  />
                ),
              )}
            </div>
          )}

          {/* STAGE B: INTERACTIVE CHECKPOINT QUIZ (HTB / THM STYLE) */}
          {curStep.kind === 'quiz' && curStep.questions && (
            <div className="space-y-3">
              {curStep.questions.map((q, qIdx) => {
                const picked = guided.quizAnswers?.[q.id];
                const answered = picked !== undefined;
                const isRight = picked === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-md bg-[#1B3A6B] dark:bg-sky-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                        {qIdx + 1}
                      </span>
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">{q.prompt}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-2 pl-0 sm:pl-8">
                      {q.options.map((opt, optIdx) => {
                        const selected = picked === optIdx;
                        let style =
                          'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0F172A] hover:border-sky-500 text-slate-800 dark:text-slate-200';
                        if (selected && isRight) {
                          style =
                            'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-500';
                        } else if (selected && !isRight) {
                          style =
                            'border-red-500 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200 ring-1 ring-red-500';
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleAnswerQuiz(q.id, optIdx)}
                            className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-2.5 ${style}`}
                          >
                            <span className="font-mono text-xs font-bold opacity-70 shrink-0">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {answered && (
                      <div
                        className={`sm:ml-8 rounded-lg p-3 text-xs leading-relaxed border ${
                          isRight
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200'
                        }`}
                      >
                        <strong>{isRight ? '✓ Esatto!' : '✗ Non proprio — riprova!'}</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* STAGE C: LIVE PRACTICAL LAB (INLINE WORKBENCH + INFINITE AI VARIANT GENERATOR!) */}
          {curStep.kind === 'lab' && activeLab && labResolved && (
            <div className="space-y-3">
              {/* Inline Infinite Practice Strip */}
              <div className="bg-white dark:bg-[#111827] border border-sky-200/80 dark:border-sky-900/70 rounded-xl p-3 sm:p-3.5 shadow-xs space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  {/* Variant Switcher Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mr-1">
                      Esercizi su questo step:
                    </span>
                    {(() => {
                      const origProg = progress.exercises[labResolved.key];
                      const origClean = Boolean(origProg?.cleanMastered);
                      const origWarn =
                        !origClean &&
                        Boolean(
                          origProg &&
                            (origProg.status === 'needs_review' ||
                              origProg.aiAssisted ||
                              (origProg.aiRequests || 0) > 0 ||
                              (origProg.logicErrors || 0) > 1 ||
                              (origProg.compilerAttempts || 0) > 3 ||
                              origProg.solutionOpened),
                        );
                      return (
                        <button
                          type="button"
                          onClick={() => setActiveVariantExamId(null)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            !activeLab.isVariant
                              ? 'bg-[#1B3A6B] dark:bg-sky-600 text-white border-transparent'
                              : 'bg-slate-50 dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-500'
                          }`}
                        >
                          <span>Originale</span>
                          {origClean && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                          {origWarn && <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
                        </button>
                      );
                    })()}
                    {stepVariants.map((v, idx) => {
                      const vKey = `${v.id}:${v.exercises[0]?.id}`;
                      const vProg = progress.exercises[vKey];
                      const vClean = Boolean(vProg?.cleanMastered);
                      const vWarn =
                        !vClean &&
                        Boolean(
                          vProg &&
                            (vProg.status === 'needs_review' ||
                              vProg.aiAssisted ||
                              (vProg.aiRequests || 0) > 0 ||
                              (vProg.logicErrors || 0) > 1 ||
                              (vProg.compilerAttempts || 0) > 3 ||
                              vProg.solutionOpened),
                        );
                      const isSel = activeLab.isVariant && activeLab.exam.id === v.id;
                      return (
                        <div key={v.id} className="inline-flex items-center">
                          <button
                            type="button"
                            onClick={() => setActiveVariantExamId(v.id)}
                            className={`px-2.5 py-1.5 rounded-l-lg text-xs font-semibold border-y border-l inline-flex items-center gap-1 cursor-pointer transition-colors ${
                              isSel
                                ? 'bg-purple-700 dark:bg-purple-600 text-white border-purple-600'
                                : 'bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800 hover:border-purple-500'
                            }`}
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>Variante #{idx + 1}</span>
                            {vClean && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                            {vWarn && <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
                          </button>
                          <button
                            type="button"
                            title="Elimina questa variante AI"
                            onClick={() => {
                              if (activeVariantExamId === v.id) setActiveVariantExamId(null);
                              onDeleteGenerated(v.id);
                            }}
                            className={`px-1.5 py-1.5 rounded-r-lg border text-xs cursor-pointer transition-colors ${
                              isSel
                                ? 'bg-purple-800 dark:bg-purple-700 text-purple-200 hover:text-white border-purple-600'
                                : 'bg-purple-50 dark:bg-purple-950/40 text-purple-500 hover:text-red-500 border-purple-200 dark:border-purple-800'
                            }`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Generate Fresh Similar Exercise Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={genDifficulty}
                      onChange={(e) => setGenDifficulty(e.target.value as 'base' | 'esame' | '30L')}
                      disabled={generatingVariant}
                      aria-label="Difficoltà nuova variante"
                      className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-200"
                    >
                      <option value="base">Livello: Base</option>
                      <option value="esame">Livello: Esame</option>
                      <option value="30L">Livello: 30L</option>
                    </select>
                    <button
                      type="button"
                      disabled={generatingVariant || !tutorStatus?.available}
                      onClick={handleGenerateVariant}
                      title={
                        tutorStatus?.available
                          ? `Genera un esercizio inedito sugli stessi pattern con ${activeModelLabel}`
                          : 'CLI agy non disponibile'
                      }
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-purple-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      {generatingVariant ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Genero con {activeModelLabel}...</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-3.5 h-3.5" />
                          <span>Genera Nuovo Esercizio Simile</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {genNotice && (
                  <div className="text-xs bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{genNotice}</span>
                  </div>
                )}

                {genError && (
                  <div className="text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-200 rounded-lg px-3 py-2 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{genError}</span>
                  </div>
                )}

                {/* 2-Phase Adaptive 30L Autonomy Status Banner */}
                {!curDone &&
                  (activeLabDisqualified ? (
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-950/45 border-2 border-amber-400 dark:border-amber-600 p-3.5 space-y-2 text-amber-950 dark:text-amber-100">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-start gap-2 text-xs min-w-0 flex-1">
                          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <div className="font-extrabold">
                              {activeLab.isVariant
                                ? 'Verifica 30L compromessa — Serve una nuova Variante Autonoma!'
                                : 'Fase 1 (Studio) con Watermark AI — Passa alla Prova Autonoma 30L!'}
                            </div>
                            <p className="leading-relaxed opacity-95">
                              {activeLabAiAssisted ? `Watermark AI attivo (${activeLabAi} aiuti) · ` : ''}
                              Errori logici: <strong>{activeLabLogic}/1</strong> · Compilazioni:{' '}
                              <strong>{activeLabCompiler}/3</strong> ({activeLabSyntax} typo) · Soluzione:{' '}
                              <strong>{activeLabSpoiler ? 'Sbirciata' : 'Intatta'}</strong>.
                              {' '}Verifiche pulite richieste sullo step:{' '}
                              <strong>
                                {curStepStats?.cleanCount ?? 0}/{curStepStats?.requiredCleanVariants ?? 1}
                              </strong>
                              {curStepStats?.requirementReason ? ` (${curStepStats.requirementReason})` : ''}.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={generatingVariant || !tutorStatus?.available}
                          onClick={handleGenerateVariant}
                          className="w-full md:w-auto justify-center px-3.5 py-2.5 md:py-2 rounded-lg text-xs font-extrabold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 inline-flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0 disabled:opacity-50"
                        >
                          {generatingVariant ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Genero Verifica 30L...</span>
                            </>
                          ) : (
                            <>
                              <Wand2 className="w-3.5 h-3.5" />
                              <span>Avvia Variante AI di Verifica 30L</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] bg-sky-50/80 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-900/70 text-sky-950 dark:text-sky-200 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium">
                        <strong className="text-sky-700 dark:text-sky-300">
                          {activeLab.isVariant ? 'Prova Autonoma 30L attiva:' : 'Sistema a 2 Fasi (Studio → 30L):'}
                        </strong>{' '}
                        chiudi da solo con <strong>0 aiuti AI</strong>, <strong>max 1 errore logico</strong>,{' '}
                        <strong>max 3 compilazioni</strong> (typo tollerati) e <strong>senza aprire la soluzione</strong>.
                        {curStepStats && curStepStats.requiredCleanVariants > 1 && (
                          <> Obiettivo step: <strong>{curStepStats.cleanCount}/{curStepStats.requiredCleanVariants}</strong> prove pulite.</>
                        )}
                      </span>
                    </div>
                  ))}
              </div>

              <ExerciseWorkbench
                exam={activeLab.exam}
                exercise={activeLab.exercise}
                savedProgress={progress.exercises[activeLab.key]}
                coachData={coachData}
                tutorStatus={tutorStatus}
                models={models}
                selectedModel={selectedModel}
                onSelectModel={onSelectModel}
                strictMode={true}
                isVerificationVariant={activeLab.isVariant}
                onSaveProgress={(patch) => {
                  onSaveExerciseProgress(activeLab.key, patch);
                }}
                onSyncProgress={onSyncProgress}
                onSyncCoach={onSyncCoach}
                onExamGenerated={(newExam, autoSelect) => {
                  onExamGenerated(newExam);
                  if (autoSelect && newExam.linkedStepId === curStep.id) {
                    setActiveVariantExamId(newExam.id);
                    setGenNotice(`Il Tutor Coach ha generato e aperto la variante mirata: ${newExam.title}`);
                  }
                }}
                onRequestVariant={handleGenerateVariant}
                onAutoVariantTrigger={() => {
                  if (!autoGenTriggeredRef.current.has(activeLab.key) && !generatingVariant) {
                    const keySnapshot = activeLab.key;
                    autoGenTriggeredRef.current.add(keySnapshot);
                    setGenNotice('Fase di studio completata! Genero automaticamente la Variante AI di Verifica 30L...');
                    handleGenerateVariant().then((ok) => {
                      if (!ok) autoGenTriggeredRef.current.delete(keySnapshot);
                    });
                  }
                }}
                onNavigateStep={(targetStepId, reason) => {
                  if (flatSteps.some((x) => x.step.id === targetStepId)) {
                    setGenNotice(`Coach AI → spostato su step ${targetStepId}${reason ? `: ${reason}` : ''}`);
                    selectStep(targetStepId);
                  }
                }}
                generatingVariant={generatingVariant}
                onOpenPlaybook={onOpenPlaybook}
              />
            </div>
          )}

          {curStep.kind === 'lab' && !activeLab && (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-xl p-4 text-xs text-amber-900 dark:text-amber-200">
              Esercizio collegato (<code>{curStep.exerciseKey}</code>) non trovato nel catalogo corrente.
            </div>
          )}

          {/* STAGE D: BOSS FIGHT / TIMED EXAM MILESTONE */}
          {curStep.kind === 'boss' && (
            <div className="bg-gradient-to-br from-slate-900 to-[#111D35] border border-amber-500/40 text-white rounded-2xl p-6 shadow-sm space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                <Trophy className="w-4 h-4" />
                BOSS FIGHT · SIMULAZIONE COMPLETA CRONOMETRATA
              </div>
              <h3 className="text-xl font-extrabold">{bossExam?.title || curStep.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{curStep.description}</p>
              {bossExam && (
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 font-semibold">
                    {bossExam.exercises.length} esercizi
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 font-semibold">
                    Durata reale: {bossExam.durationMinutes} min
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 font-semibold">
                    Totale: {bossExam.exercises.reduce((s, e) => s + e.points, 0)} punti
                  </span>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {bossExam && (
                  <button
                    type="button"
                    onClick={() => onStartSimWithExam(bossExam.id)}
                    className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Timer className="w-4 h-4" />
                    Avvia Boss Fight nel Simulatore
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toggleStepDone(curStep.id, !curDone)}
                  className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  {curDone ? 'Segna come non completato' : 'Ho già completato questa simulazione'}
                </button>
              </div>
            </div>
          )}

          {/* Bottom Guided Step Action Bar */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => activeIdx > 0 && selectStep(flatSteps[activeIdx - 1].step.id)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Step precedente
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {curStep.kind === 'lab' ? (
                curDone ? (
                  <span className="px-3 py-2 rounded-lg text-xs font-bold border bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Padronanza 30L Sbloccata
                  </span>
                ) : (
                  <>
                    {activeLabDisqualified && tutorStatus?.available && (
                      <button
                        type="button"
                        disabled={generatingVariant}
                        onClick={handleGenerateVariant}
                        className="px-3.5 py-2 rounded-lg text-xs font-extrabold bg-gradient-to-r from-purple-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        {generatingVariant ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Wand2 className="w-3.5 h-3.5" />
                        )}
                        <span>Genera Variante AI</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled
                      title="Sblocca completando le verifiche autonome richieste (0 aiuti AI, max 1 errore logico, max 3 compilazioni, senza aprire la soluzione)"
                      className="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700 inline-flex items-center gap-1.5 cursor-not-allowed"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        Bloccato · Verifiche 30L {curStepStats?.cleanCount ?? 0}/{curStepStats?.requiredCleanVariants ?? 1}
                      </span>
                    </button>
                  </>
                )
              ) : curQuizLocked ? (
                <button
                  type="button"
                  disabled
                  title="Rispondi correttamente a tutte le domande del Checkpoint Quiz per sbloccare questo step"
                  className="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700 inline-flex items-center gap-1.5 cursor-not-allowed"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Completa tutte le risposte corrette del Quiz</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleStepDone(curStep.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                    curDone
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {curDone ? '✓ Completato' : 'Segna fatto'}
                </button>
              )}

              {((!curLabLocked && !curQuizLocked) || curDone) && (
                <button
                  type="button"
                  onClick={handleCompleteAndNext}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <span>
                    {activeIdx + 1 < totalInPlan
                      ? curDone
                        ? 'Vai al prossimo step'
                        : 'Completa & Avanti'
                      : 'Completa Percorso!'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
