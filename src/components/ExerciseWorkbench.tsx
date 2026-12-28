import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  Copy,
  Check,
  Table2,
  Camera,
  Loader2,
  BookOpen,
  Cpu,
  Terminal,
  ChevronDown,
  ChevronRight,
  XCircle,
  Brain,
  Trash2,
  Lock,
  Wand2,
  Award,
  Zap,
  Shield,
} from 'lucide-react';
import { renderSafeMarkdown } from '../utils/safeMarkdown';
import type {
  Exam,
  Exercise,
  LinterResult,
  SqlRunResult,
  RestructuringState,
  ExerciseProgress,
  ProgressState,
  CoachData,
  TutorStatus,
  AgyModelInfo,
  TutorChatMessage,
  TutorExecutedAction,
} from '../types';
import { api } from '../api';
import { SchemaSidebar } from './SchemaSidebar';
import { AlgebraToolbar } from './AlgebraToolbar';
import { RestructuringWizard } from './RestructuringWizard';
import { MermaidDiagram } from './MermaidDiagram';
import { CodeEditor } from './CodeEditor';
import { ModelEffortPicker } from './ModelEffortPicker';

interface Props {
  exam: Exam;
  exercise: Exercise;
  savedProgress?: ExerciseProgress;
  coachData?: CoachData | null;
  tutorStatus: TutorStatus | null;
  models: AgyModelInfo[];
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
  hideSolutions?: boolean;
  strictMode?: boolean;
  isVerificationVariant?: boolean;
  onSaveProgress: (patch: Partial<ExerciseProgress>) => void;
  onSyncProgress?: (next: ProgressState) => void;
  onSyncCoach?: (next: CoachData) => void;
  onExamGenerated?: (exam: Exam, autoSelect?: boolean) => void;
  onRequestVariant?: () => void;
  onAutoVariantTrigger?: () => void;
  onNavigateStep?: (stepId: string, reason?: string) => void;
  generatingVariant?: boolean;
  onOpenPlaybook?: (slug: string) => void;
}

const TYPE_TO_PLAYBOOK: Record<string, string> = {
  AR: '02_PLAYBOOK_ESERCIZIO_1_ALGEBRA',
  SQL: '03_PLAYBOOK_ESERCIZIO_2_SQL',
  VINCOLI: '04_PLAYBOOK_ESERCIZIO_3_VINCOLI',
  RISTRUTTURAZIONE: '05_PLAYBOOK_ESERCIZIO_4_RISTRUTTURAZIONE',
  TRIGGER: '06_PLAYBOOK_ESERCIZIO_5_TRIGGER',
  PLSQL: '07_PLAYBOOK_ESERCIZIO_6_7_PLSQL_DINAMICO',
  SQL_DINAMICO: '07_PLAYBOOK_ESERCIZIO_6_7_PLSQL_DINAMICO',
};

const TYPE_LABELS: Record<string, string> = {
  AR: 'Algebra Relazionale',
  SQL: 'SQL Interrogazione',
  VINCOLI: 'Vincoli & Assertion',
  RISTRUTTURAZIONE: 'Ristrutturazione UML + Logico',
  TRIGGER: 'Trigger PL/SQL',
  PLSQL: 'PL/SQL Procedura/Funzione',
  SQL_DINAMICO: 'SQL Dinamico (Obbligatorio)',
};

function defaultRestructuring(exercise: Exercise): RestructuringState {
  return {
    hierarchies: (exercise.umlSpec?.hierarchies || []).map((h) => ({
      id: h.id,
      parent: h.parent,
      children: h.children,
      kind: h.recommendedKind,
      strategy: h.recommendedStrategy,
      constraints: '',
    })),
    motivations: '',
    logicalSchemaText: '',
    paperChecklist: {},
  };
}

export const ExerciseWorkbench: React.FC<Props> = ({
  exam,
  exercise,
  savedProgress,
  coachData,
  tutorStatus,
  models,
  selectedModel,
  onSelectModel,
  hideSolutions = false,
  strictMode = false,
  isVerificationVariant = false,
  onSaveProgress,
  onSyncProgress,
  onSyncCoach,
  onExamGenerated,
  onRequestVariant,
  onAutoVariantTrigger,
  onNavigateStep,
  generatingVariant = false,
  onOpenPlaybook,
}) => {
  const [code, setCode] = useState(savedProgress?.draft || '');
  const [restruct, setRestruct] = useState<RestructuringState>(
    savedProgress?.restructuringState || defaultRestructuring(exercise),
  );
  const [lintResult, setLintResult] = useState<LinterResult | null>(null);
  const [sqlResult, setSqlResult] = useState<SqlRunResult | null>(null);
  const [seedPreview, setSeedPreview] = useState<
    Record<string, { count: number; columns: string[]; rows: Record<string, unknown>[] }> | null
  >(null);
  const [showSeed, setShowSeed] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [checkedRubric, setCheckedRubric] = useState<Record<number, boolean>>({});
  const [running, setRunning] = useState(false);
  const [expandedTraceStep, setExpandedTraceStep] = useState<number | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [recentTutorActions, setRecentTutorActions] = useState<TutorExecutedAction[]>([]);

  // 2-Phase Autonomy & Tamper-Proof Server Watermark Telemetry
  const aiRequests = savedProgress?.aiRequests ?? 0;
  const aiAssisted = Boolean(savedProgress?.aiAssisted) || aiRequests > 0;
  const aiEdited = Boolean(savedProgress?.aiEdited);
  const compilerAttempts = savedProgress?.compilerAttempts ?? 0;
  const syntaxErrors = savedProgress?.syntaxErrors ?? 0;
  const logicErrors = savedProgress?.logicErrors ?? 0;
  const solutionOpened = Boolean(savedProgress?.solutionOpened);
  const cleanMastered = Boolean(savedProgress?.cleanMastered);
  const hasWatermark = aiAssisted || aiEdited || solutionOpened;
  const strictEligible =
    !aiAssisted && !aiEdited && aiRequests === 0 && !solutionOpened && compilerAttempts <= 3 && logicErrors <= 1;
  const inStudyPhase = strictMode && !isVerificationVariant && !cleanMastered && !strictEligible;

  const isNeedsReview = savedProgress?.status === 'needs_review';
  const isMasteredVisual = strictMode
    ? cleanMastered && savedProgress?.status === 'mastered'
    : savedProgress?.status === 'mastered';
  const canMarkMastered = strictMode
    ? cleanMastered || (strictEligible && Boolean(savedProgress?.lastCompiledOk))
    : true;
  const masteredBlockReason = !strictEligible
    ? `Watermark/soglia 30L attiva (${aiAssisted ? `AI assistito (${aiRequests})` : logicErrors > 1 ? `Errori logici ${logicErrors}/1` : compilerAttempts > 3 ? `Compilazioni ${compilerAttempts}/3` : 'soluzione aperta'}). Supera la Prova Autonoma su una Variante AI!`
    : strictMode && !savedProgress?.lastCompiledOk
      ? 'Compila prima lo svolgimento con esito perfetto (0 AI, max 1 errore logico, max 3 compilazioni).'
      : '';

  // Antigravity Tutor persistent multi-turn state
  const [paperImage, setPaperImage] = useState<string | null>(null);
  const [tutorQuestion, setTutorQuestion] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorMessages, setTutorMessages] = useState<TutorChatMessage[]>([]);
  const [memoryAttemptsCount, setMemoryAttemptsCount] = useState(0);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [copyablePrompt, setCopyablePrompt] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const dirtyRef = useRef(false);
  const exKey = `${exam.id}:${exercise.id}`;
  const latestDraftRef = useRef({
    exKey,
    code,
    restruct,
    isRestruct: exercise.type === 'RISTRUTTURAZIONE',
    onSaveProgress,
  });
  latestDraftRef.current = {
    exKey,
    code,
    restruct,
    isRestruct: exercise.type === 'RISTRUTTURAZIONE',
    onSaveProgress,
  };

  const activeModelObj = models.find((m) => m.id === selectedModel) || models[0];
  const activeModelLabel =
    activeModelObj?.label || selectedModel || tutorStatus?.defaultModelLabel || 'Offline';

  // Sync state when exercise changes without triggering auto-save (flushing any pending dirty draft first!)
  useEffect(() => {
    dirtyRef.current = false;
    setCode(savedProgress?.draft || '');
    setRestruct(savedProgress?.restructuringState || defaultRestructuring(exercise));
    setLintResult(null);
    setSqlResult(null);
    setSeedPreview(null);
    setShowSeed(false);
    setShowSolution(false);
    setCheckedRubric({});
    setExpandedTraceStep(null);
    setTutorMessages([]);
    setMemoryAttemptsCount(0);
    setTutorError(null);
    setCopyablePrompt(null);
    setPaperImage(null);
    setStatusToast(null);
    setRecentTutorActions([]);

    let active = true;
    api
      .getExerciseTutorMemory(`${exam.id}:${exercise.id}`)
      .then((mem) => {
        if (!active) return;
        setTutorMessages(mem.messages || []);
        setMemoryAttemptsCount(mem.attempts?.length || 0);
      })
      .catch(() => {
        /* ignore */
      });

    return () => {
      active = false;
      if (dirtyRef.current) {
        const snap = latestDraftRef.current;
        dirtyRef.current = false;
        snap.onSaveProgress({
          draft: snap.isRestruct ? snap.restruct.logicalSchemaText : snap.code,
          restructuringState: snap.isRestruct ? snap.restruct : undefined,
        });
      }
    };
  }, [exam.id, exercise.id]);

  // Auto-scroll multi-turn Tutor chat to latest reply
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [tutorMessages.length, tutorLoading]);

  // Debounced auto-save draft ONLY (never overwrite server-controlled status / telemetry)
  useEffect(() => {
    if (!dirtyRef.current) return;
    const t = setTimeout(() => {
      onSaveProgress({
        draft: exercise.type === 'RISTRUTTURAZIONE' ? restruct.logicalSchemaText : code,
        restructuringState: exercise.type === 'RISTRUTTURAZIONE' ? restruct : undefined,
      });
      dirtyRef.current = false;
    }, 650);
    return () => clearTimeout(t);
  }, [code, restruct]);

  const showQuickToast = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => {
      setStatusToast((cur) => (cur === msg ? null : cur));
    }, 2600);
  };

  const handleMarkNeedsReview = () => {
    const wasSolutionOpen = showSolution;
    setShowSolution(false);
    onSaveProgress({
      status: 'needs_review',
      cleanMastered: false,
      ...(wasSolutionOpen ? { solutionOpened: true } : {}),
      lastScore: selfScore,
    });
    showQuickToast(
      strictMode
        ? 'Segnato "Da rivedere" — step bloccato finché non risolvi una variante in autonomia'
        : 'Stato aggiornato: Da rivedere',
    );
  };

  const handleMarkMastered = () => {
    if (!canMarkMastered) {
      showQuickToast(masteredBlockReason || 'Completa prima in autonomia 30L');
      return;
    }
    onSaveProgress({
      status: 'mastered',
      lastScore: selfScore || exercise.points,
    });
    showQuickToast('Stato aggiornato: Padroneggiato ✓');
  };

  const handleToggleSolution = () => {
    const opening = !showSolution;
    if (opening && !cleanMastered && !solutionOpened) {
      onSaveProgress({ solutionOpened: true });
      if (strictMode) {
        showQuickToast('Soluzione aperta: per sbloccare lo step dovrai risolvere una Variante AI da solo');
      }
    }
    setShowSolution(opening);
  };

  const handleCodeChange = (next: string) => {
    dirtyRef.current = true;
    setCode(next);
  };

  const handleRestructChange = (next: RestructuringState) => {
    dirtyRef.current = true;
    setRestruct(next);
  };

  const insertAtCursor = (snippet: string) => {
    dirtyRef.current = true;
    const el = textareaRef.current;
    if (!el) {
      setCode((prev) => prev + snippet);
      return;
    }
    const curVal = el.value;
    const start = el.selectionStart ?? curVal.length;
    const end = el.selectionEnd ?? start;
    const next = curVal.slice(0, start) + snippet + curVal.slice(end);
    setCode(next);
    requestAnimationFrame(() => {
      el.focus();
      const caret = start + snippet.length;
      el.setSelectionRange(caret, caret);
      el.dispatchEvent(new Event('select', { bubbles: true }));
    });
  };

  const handleLint = async () => {
    dirtyRef.current = false;
    setRunning(true);
    try {
      const res = await api.lint({
        examId: exam.id,
        exerciseId: exercise.id,
        code: exercise.type === 'RISTRUTTURAZIONE' ? restruct.logicalSchemaText : code,
        restructuringState: exercise.type === 'RISTRUTTURAZIONE' ? restruct : undefined,
        recordErrors: true,
      });
      setLintResult(res);
      if (res.sqlExec) {
        setSqlResult(res.sqlExec);
      }
      if (res.progress && onSyncProgress) {
        onSyncProgress(res.progress);
      } else {
        onSaveProgress({
          lastLinterScore: res.score,
          attempts: (savedProgress?.attempts || 0) + 1,
        });
      }
      if (res.coachData && onSyncCoach) {
        onSyncCoach(res.coachData);
      }
      if (res.suggestAutoVariant && onAutoVariantTrigger && tutorStatus?.available) {
        onAutoVariantTrigger();
      }
      api
        .getExerciseTutorMemory(exKey)
        .then((m) => setMemoryAttemptsCount(m.attempts?.length || 0))
        .catch(() => {});
    } catch (err) {
      showQuickToast(`Errore compilazione/controllo: ${err instanceof Error ? err.message : 'rete non disponibile'}`);
    } finally {
      setRunning(false);
    }
  };

  const handleRunSql = async () => {
    dirtyRef.current = false;
    setRunning(true);
    try {
      const res = await api.runSql({
        examId: exam.id,
        exerciseId: exercise.id,
        userSql: code,
      });
      setSqlResult(res);
      if (res.lint) {
        setLintResult(res.lint);
      }
      if (res.progress && onSyncProgress) {
        onSyncProgress(res.progress);
      } else if (res.lint) {
        onSaveProgress({
          lastLinterScore: res.lint.score,
          attempts: (savedProgress?.attempts || 0) + 1,
        });
      }
      if (res.coachData && onSyncCoach) {
        onSyncCoach(res.coachData);
      }
      if (res.suggestAutoVariant && onAutoVariantTrigger && tutorStatus?.available) {
        onAutoVariantTrigger();
      }
      api
        .getExerciseTutorMemory(exKey)
        .then((m) => setMemoryAttemptsCount(m.attempts?.length || 0))
        .catch(() => {});
    } catch (err) {
      showQuickToast(`Errore esecuzione SQL: ${err instanceof Error ? err.message : 'rete non disponibile'}`);
    } finally {
      setRunning(false);
    }
  };

  const toggleSeedPreview = async () => {
    if (!showSeed && !seedPreview) {
      try {
        const data = await api.getSeedTables(exam.id);
        setSeedPreview(data.tables);
      } catch {
        /* ignore */
      }
    }
    setShowSeed(!showSeed);
  };

  const handleTutorAction = async (mode: 'grade' | 'hint' | 'explain' | 'paper_photo' | 'ask') => {
    const qText = mode === 'ask' ? tutorQuestion.trim() : '';
    if (mode === 'ask' && !qText) return;
    if (mode === 'ask') setTutorQuestion('');

    dirtyRef.current = false;
    setTutorLoading(true);
    setTutorError(null);
    try {
      const res = await api.reviewWithTutor({
        examId: exam.id,
        exerciseId: exercise.id,
        userAnswer: exercise.type === 'RISTRUTTURAZIONE' ? restruct.logicalSchemaText : code,
        mode,
        question: mode === 'ask' ? qText : undefined,
        imageDataUrl: mode === 'paper_photo' ? paperImage : null,
        model: selectedModel,
        restructuringState: exercise.type === 'RISTRUTTURAZIONE' ? restruct : undefined,
      });
      if (res.linterResult) setLintResult(res.linterResult);
      if (res.copyablePrompt) setCopyablePrompt(res.copyablePrompt);
      if (res.progress && onSyncProgress) {
        onSyncProgress(res.progress);
      }
      if (res.coachData && onSyncCoach) {
        onSyncCoach(res.coachData);
      }
      if (res.updatedEditorDraft) {
        dirtyRef.current = false;
        if (exercise.type === 'RISTRUTTURAZIONE') {
          setRestruct((prev) => ({ ...prev, logicalSchemaText: res.updatedEditorDraft! }));
        } else {
          setCode(res.updatedEditorDraft);
        }
        showQuickToast('Il Tutor ha inserito uno scheletro guidato (TODO) nell editor (Watermark AI applicato)');
      }
      if (Array.isArray(res.executedActions) && res.executedActions.length > 0) {
        setRecentTutorActions(res.executedActions);
      }
      if (res.generatedExam && onExamGenerated) {
        onExamGenerated(res.generatedExam, true);
      }
      if (res.navigateToStep && onNavigateStep) {
        onNavigateStep(res.navigateToStep.stepId, res.navigateToStep.reason);
      }
      if (res.exerciseMemory) {
        setTutorMessages(res.exerciseMemory.messages || []);
        setMemoryAttemptsCount(res.exerciseMemory.attempts?.length || 0);
      } else if (res.ok && res.response) {
        setTutorMessages((prev) => [
          ...prev,
          { id: `u-${Date.now()}`, role: 'user', mode, text: qText || mode },
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            mode,
            text: res.response!,
            modelLabel: res.modelUsed?.label || activeModelLabel,
            elapsedSec: res.elapsedMs ? (res.elapsedMs / 1000).toFixed(1) : undefined,
          },
        ]);
      } else {
        setTutorError(res.error || 'Tutor AI non configurato — usa Copia Prompt Offline qui sotto.');
      }
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : 'Errore chiamata Tutor.');
    } finally {
      setTutorLoading(false);
    }
  };

  const handleClearExerciseChat = async () => {
    try {
      const mem = await api.clearExerciseTutorMemory(exKey);
      setTutorMessages(mem.messages || []);
    } catch {
      setTutorMessages([]);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      let promptText = copyablePrompt;
      if (!promptText) {
        const res = await api.getTutorPrompt({
          examId: exam.id,
          exerciseId: exercise.id,
          userAnswer: exercise.type === 'RISTRUTTURAZIONE' ? restruct.logicalSchemaText : code,
          mode: 'grade',
          restructuringState: exercise.type === 'RISTRUTTURAZIONE' ? restruct : undefined,
        });
        promptText = res.prompt;
        setCopyablePrompt(promptText);
      }
      await navigator.clipboard.writeText(promptText);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      /* noop */
    }
  };

  const handleUploadAnyPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPaperImage(reader.result);
    };
    reader.readAsDataURL(f);
  };

  const selfScore = exercise.rubric.reduce((sum, item, idx) => sum + (checkedRubric[idx] ? item.points : 0), 0);

  // Extract compiler error line numbers so CodeEditor highlights them directly in the gutter
  const compilerErrorLines: number[] = [];
  if (lintResult?.arExec?.compileError?.line) {
    compilerErrorLines.push(lintResult.arExec.compileError.line);
  }
  for (const d of lintResult?.vincoliExec?.diagnostics || []) {
    if ((d.severity === 'error' || d.severity === 'critical_ai') && d.line > 0) {
      compilerErrorLines.push(d.line);
    }
  }
  for (const d of lintResult?.plsqlExec?.diagnostics || []) {
    if ((d.severity === 'error' || d.severity === 'critical_ai') && d.line > 0) {
      compilerErrorLines.push(d.line);
    }
  }

  const tutorEditorAnnotations = coachData?.editorAnnotations?.[exKey]?.items || [];
  const activeEditorText = exercise.type === 'RISTRUTTURAZIONE' ? restruct.logicalSchemaText : code;
  const hasAiSkeletonUndo = Boolean(
    savedProgress?.aiEdited &&
      typeof savedProgress?.previousDraftBeforeAi === 'string' &&
      activeEditorText !== savedProgress.previousDraftBeforeAi,
  );

  const handleClearTutorAnnotations = async () => {
    try {
      const res = await api.clearEditorAnnotations(exKey);
      if (res.coachData && onSyncCoach) onSyncCoach(res.coachData);
    } catch {
      /* ignore */
    }
  };

  const handleUndoAiSkeleton = () => {
    if (typeof savedProgress?.previousDraftBeforeAi !== 'string') return;
    const prevDraft = savedProgress.previousDraftBeforeAi;
    dirtyRef.current = false;
    if (exercise.type === 'RISTRUTTURAZIONE') {
      const nextRestruct = { ...restruct, logicalSchemaText: prevDraft };
      setRestruct(nextRestruct);
      onSaveProgress({ draft: prevDraft, restructuringState: nextRestruct });
    } else {
      setCode(prevDraft);
      onSaveProgress({ draft: prevDraft });
    }
    showQuickToast('Ripristinata la tua bozza precedente (il watermark AI rimane registrato)');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Main Column */}
      <div className="xl:col-span-8 min-w-0 space-y-4">
        {/* Exercise Prompt Card */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#1B3A6B] dark:bg-sky-600 text-white">
                Esercizio {exercise.number}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                {TYPE_LABELS[exercise.type] || exercise.type}
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                {exercise.points} punti
              </span>
              {exam.generatedByAI && (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  AI · {exam.generatedModelLabel || exam.generatedModelId}
                </span>
              )}
              {exercise.reuseNote && (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                  ★ {exercise.reuseNote}
                </span>
              )}
            </div>
            {onOpenPlaybook && TYPE_TO_PLAYBOOK[exercise.type] && (
              <button
                type="button"
                onClick={() => onOpenPlaybook(TYPE_TO_PLAYBOOK[exercise.type])}
                className="text-xs font-semibold text-[#1B3A6B] dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Apri Playbook
              </button>
            )}
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{exercise.title}</h3>
          <div className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line bg-[#FAF9F6] dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-800 rounded-lg p-3.5">
            {exercise.prompt}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {exercise.patterns.map((p) => (
              <span
                key={p}
                className="text-[11px] font-medium px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800"
              >
                Pattern: {p}
              </span>
            ))}
          </div>

          {/* Always-Visible 2-Phase Autonomy Bar + Tamper-Proof Watermark + Status Buttons */}
          <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {cleanMastered ? (
                <>
                  <span className="px-2 py-0.5 rounded-md font-bold bg-emerald-600 text-white inline-flex items-center gap-1">
                    <Award className="w-3 h-3" /> 30L Verificato
                  </span>
                  <span className="px-2 py-0.5 rounded-md font-mono bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    0 AI · Logica {logicErrors}/1 · Compilazioni {compilerAttempts}/3
                  </span>
                </>
              ) : inStudyPhase ? (
                <>
                  <span className="px-2 py-0.5 rounded-md font-bold bg-sky-100 dark:bg-sky-950/70 text-sky-900 dark:text-sky-200 border border-sky-300 dark:border-sky-800">
                    Modalità Studio
                  </span>
                  <span className="px-2 py-0.5 rounded-md font-mono bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    Aiuti AI: {aiRequests} · Err. logici: {logicErrors} · Typo: {syntaxErrors}
                  </span>
                  {hasWatermark && (
                    <span
                      title="Timbro server indelebile: hai ricevuto supporto AI o aperto la soluzione su questa istanza. Per sbloccare lo step servirà una Variante di Verifica pulita."
                      className="px-2 py-0.5 rounded-md font-bold bg-purple-100 dark:bg-purple-950/70 text-purple-900 dark:text-purple-200 border border-purple-300 dark:border-purple-700 inline-flex items-center gap-1"
                    >
                      <Shield className="w-3 h-3" />
                      Watermark: {aiEdited ? 'Scheletro AI' : aiAssisted ? 'Assistito AI' : 'Soluzione Aperta'}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span
                    className={`px-2 py-0.5 rounded-md font-bold border inline-flex items-center gap-1 ${
                      strictEligible
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800'
                    }`}
                  >
                    {strictEligible ? 'Verifica 30L' : 'Verifica Compromessa'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono font-semibold border ${
                      !aiAssisted
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800'
                    }`}
                  >
                    AI: {aiAssisted ? `Assistito (${aiRequests})` : '0'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono font-semibold border ${
                      logicErrors <= 1
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800'
                    }`}
                  >
                    Logica: {logicErrors}/1
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono font-semibold border ${
                      compilerAttempts <= 3
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800'
                    }`}
                    title={`Compilazioni totali: ${compilerAttempts}/3 (di cui ${syntaxErrors} refusi di sintassi/typo tollerati)`}
                  >
                    Compil.: {compilerAttempts}/3{syntaxErrors > 0 ? ` (${syntaxErrors} typo)` : ''}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono font-semibold border ${
                      !solutionOpened
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800'
                    }`}
                  >
                    Soluzione: {solutionOpened ? 'Sbirciata' : 'Intatta'}
                  </span>
                </>
              )}
            </div>

            {!hideSolutions && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleMarkNeedsReview}
                  aria-pressed={isNeedsReview}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1 ${
                    isNeedsReview
                      ? 'bg-amber-500 text-slate-950 border-amber-400 ring-2 ring-amber-400/40 shadow-xs'
                      : 'bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-800'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{isNeedsReview ? '✓ Da rivedere' : 'Segna: Da rivedere'}</span>
                </button>
                <button
                  type="button"
                  disabled={!canMarkMastered}
                  onClick={handleMarkMastered}
                  aria-pressed={isMasteredVisual}
                  title={masteredBlockReason || 'Segna questo esercizio come padroneggiato'}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all inline-flex items-center gap-1 ${
                    isMasteredVisual
                      ? 'bg-emerald-600 text-white border-emerald-400 ring-2 ring-emerald-400/40 shadow-xs cursor-pointer'
                      : !canMarkMastered
                        ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                        : 'bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-600 hover:text-white text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 cursor-pointer'
                  }`}
                >
                  {!canMarkMastered ? (
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>
                    {isMasteredVisual
                      ? strictMode
                        ? '✓ Padroneggiato 30L'
                        : '✓ Padroneggiato'
                      : !canMarkMastered
                        ? 'Bloccato 30L'
                        : 'Segna: Padroneggiato'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {statusToast && (
            <div className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200">
              {statusToast}
            </div>
          )}
        </div>

        {/* Mobile/Tablet Collapsible Schema (shown above editor on < xl) */}
        <div className="xl:hidden">
          <SchemaSidebar exam={exam} exercise={exercise} collapsibleDefaultOpen={false} />
        </div>

        {/* Interactive Editor Area */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
          {exercise.type === 'RISTRUTTURAZIONE' ? (
            <RestructuringWizard
              exercise={exercise}
              state={restruct}
              onChange={handleRestructChange}
              paperImage={paperImage}
              onPaperImageChange={setPaperImage}
              tutorAnnotations={tutorEditorAnnotations}
              onClearTutorAnnotations={handleClearTutorAnnotations}
              hasAiSkeletonUndo={hasAiSkeletonUndo}
              onUndoAiSkeleton={handleUndoAiSkeleton}
              aiWatermarkActive={aiAssisted || aiEdited}
            />
          ) : (
            <>
              {exercise.type === 'AR' && <AlgebraToolbar onInsert={insertAtCursor} />}

              {exercise.type === 'VINCOLI' && (
                <div className="flex flex-wrap gap-1.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 self-center mr-1">
                    Template rapidi:
                  </span>
                  {[
                    {
                      label: 'Dominio (CHECK)',
                      txt: '-- Tipologia: Vincolo di DOMINIO\nALTER TABLE Tab ADD CONSTRAINT chk_dom CHECK (attr > 0);\n',
                    },
                    {
                      label: 'Ennupla (Implicazione)',
                      txt: '-- Tipologia: Vincolo di ENNUPLA\nALTER TABLE Tab ADD CONSTRAINT chk_impl CHECK ((NOT (P)) OR (Q));\n',
                    },
                    {
                      label: 'Intrarelazionale (UNIQUE)',
                      txt: '-- Tipologia: Vincolo INTRARELAZIONALE\nALTER TABLE Tab ADD CONSTRAINT uq_nome UNIQUE (a, b);\n',
                    },
                    {
                      label: 'Interrelazionale (FK)',
                      txt: '-- Tipologia: Vincolo INTERRELAZIONALE\nALTER TABLE Figlia ADD CONSTRAINT fk_nome FOREIGN KEY (fk) REFERENCES Padre(pk);\n',
                    },
                    {
                      label: 'Interrelazionale (ASSERTION)',
                      txt: '-- Tipologia: Vincolo INTERRELAZIONALE\nCREATE ASSERTION nome_ass\nCHECK (\n  NOT EXISTS (\n    SELECT 1\n    FROM Tab1 AS T1\n    WHERE /* condizione di violazione */\n  )\n);\n',
                    },
                  ].map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      onClick={() => insertAtCursor(b.txt)}
                      className="px-2.5 py-1.5 text-[11px] font-medium bg-white dark:bg-[#1E293B] hover:bg-[#1B3A6B] dark:hover:bg-sky-600 hover:text-white text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded cursor-pointer transition-colors"
                    >
                      + {b.label}
                    </button>
                  ))}
                </div>
              )}

              {(exercise.type === 'SQL_DINAMICO' || exercise.type === 'TRIGGER' || exercise.type === 'PLSQL') && (
                <div className="flex flex-wrap gap-1.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 self-center mr-1">
                    Blocchi Oracle PL/SQL:
                  </span>
                  {exercise.type === 'TRIGGER' && (
                    <button
                      type="button"
                      onClick={() =>
                        insertAtCursor(
                          "CREATE OR REPLACE TRIGGER trg_nome\nBEFORE INSERT ON Tabella\nFOR EACH ROW\nDECLARE\n  v_cnt INTEGER := 0;\nBEGIN\n  IF ... THEN\n    RAISE_APPLICATION_ERROR(-20001, 'Messaggio errore');\n  END IF;\nEND;\n",
                        )
                      }
                      className="px-2.5 py-1.5 text-[11px] font-medium bg-white dark:bg-[#1E293B] hover:bg-[#1B3A6B] dark:hover:bg-sky-600 hover:text-white text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded cursor-pointer"
                    >
                      + Scheletro Trigger BEFORE
                    </button>
                  )}
                  {exercise.type === 'SQL_DINAMICO' && (
                    <button
                      type="button"
                      onClick={() =>
                        insertAtCursor(
                          "CREATE OR REPLACE FUNCTION f_dinamica(p_input IN VARCHAR2)\nRETURN VARCHAR2\nIS\n  v_str    VARCHAR2(4000);\n  v_from   INTEGER := 1;\n  v_pos    INTEGER;\n  v_tok    VARCHAR2(200);\n  v_query  VARCHAR2(4000);\n  v_cur    SYS_REFCURSOR;\n  v_val    VARCHAR2(200);\n  v_out    VARCHAR2(4000) := '';\nBEGIN\n  IF p_input IS NULL OR LENGTH(TRIM(p_input)) = 0 THEN\n    RETURN '';\n  END IF;\n\n  v_str := p_input || ';';\n  LOOP\n    v_pos := INSTR(v_str, ';', v_from);\n    EXIT WHEN v_pos = 0;\n    v_tok := TRIM(SUBSTR(v_str, v_from, v_pos - v_from));\n    -- aggiorna v_query...\n    v_from := v_pos + 1;\n  END LOOP;\n\n  OPEN v_cur FOR v_query;\n  LOOP\n    FETCH v_cur INTO v_val;\n    EXIT WHEN v_cur%NOTFOUND;\n    v_out := v_out || v_val || ';';\n  END LOOP;\n  CLOSE v_cur;\n\n  RETURN RTRIM(v_out, ';');\nEND;\n",
                        )
                      }
                      className="px-2.5 py-1.5 text-[11px] font-medium bg-white dark:bg-[#1E293B] hover:bg-[#1B3A6B] dark:hover:bg-sky-600 hover:text-white text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded cursor-pointer"
                    >
                      + Scheletro 5-Blocchi SQL Dinamico
                    </button>
                  )}
                  {exercise.type === 'PLSQL' && (
                    <button
                      type="button"
                      onClick={() =>
                        insertAtCursor(
                          "CREATE OR REPLACE PROCEDURE p_nome(p_in IN VARCHAR2)\nIS\n  CURSOR c_dati IS\n    SELECT ...\n    FROM ...\n    WHERE ...;\n  v_rec c_dati%ROWTYPE;\n  v_out VARCHAR2(4000) := '';\nBEGIN\n  OPEN c_dati;\n  LOOP\n    FETCH c_dati INTO v_rec;\n    EXIT WHEN c_dati%NOTFOUND;\n    v_out := v_out || v_rec.col || ';';\n  END LOOP;\n  CLOSE c_dati;\n  DBMS_OUTPUT.PUT_LINE(RTRIM(v_out, ';'));\nEND;\n",
                        )
                      }
                      className="px-2.5 py-1.5 text-[11px] font-medium bg-white dark:bg-[#1E293B] hover:bg-[#1B3A6B] dark:hover:bg-sky-600 hover:text-white text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded cursor-pointer"
                    >
                      + Scheletro Procedura + Cursore
                    </button>
                  )}
                </div>
              )}

              <CodeEditor
                key={exKey}
                textareaRef={textareaRef}
                value={code}
                onChange={handleCodeChange}
                exerciseType={exercise.type}
                schema={exam.schema}
                errorLines={compilerErrorLines}
                tutorAnnotations={tutorEditorAnnotations}
                onClearTutorAnnotations={handleClearTutorAnnotations}
                hasAiSkeletonUndo={hasAiSkeletonUndo}
                onUndoAiSkeleton={handleUndoAiSkeleton}
                aiWatermarkActive={aiAssisted || aiEdited}
                placeholder={
                  exercise.type === 'AR'
                    ? '-- Scrivi i passaggi in Algebra Relazionale usando ←, \\, ℱ e commenti...'
                    : exercise.type === 'SQL'
                      ? '-- Scrivi eventuali CREATE VIEW seguite dalla SELECT finale (zero WITH, zero window functions)...'
                      : '-- Scrivi qui il tuo svolgimento in stile Prof. Mara Sangiovanni...'
                }
              />
            </>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {exercise.type === 'SQL' && exam.sqlSandboxSeed && (
                <button
                  type="button"
                  disabled={running}
                  onClick={handleRunSql}
                  className="px-3.5 py-2.5 sm:py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" />
                  Compila &amp; Esegui SQL
                </button>
              )}
              <button
                type="button"
                disabled={running}
                onClick={handleLint}
                className="px-3.5 py-2.5 sm:py-2 rounded-lg text-xs font-semibold bg-[#1B3A6B] dark:bg-sky-600 hover:bg-[#142c52] dark:hover:bg-sky-500 text-white flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
              >
                <Terminal className="w-3.5 h-3.5" />
                {exercise.type === 'AR'
                  ? 'Compila, Esegui AR & Controllo'
                  : exercise.type === 'SQL'
                    ? 'Controllo Anti-Bocciatura'
                    : exercise.type === 'RISTRUTTURAZIONE'
                      ? 'Controllo Coerenza UML'
                      : 'Compila & Controllo Anti-Bocciatura'}
              </button>
              {((exercise.type === 'SQL' && exam.sqlSandboxSeed) || exercise.type === 'AR' || (exercise.type === 'VINCOLI' && exam.sqlSandboxSeed)) && (
                <button
                  type="button"
                  onClick={toggleSeedPreview}
                  className="px-3 py-2.5 sm:py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Table2 className="w-3.5 h-3.5" />
                  {showSeed ? 'Nascondi dati' : 'Dati test'}
                </button>
              )}
            </div>

            {!hideSolutions && (
              <button
                type="button"
                onClick={handleToggleSolution}
                title={
                  strictMode && !showSolution && !cleanMastered
                    ? 'Attenzione: aprire la soluzione prima della padronanza blocca il 30L su questa istanza (dovrai confermare su una Variante AI)'
                    : undefined
                }
                className="px-3 py-2.5 sm:py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showSolution ? 'Nascondi Soluzione' : 'Soluzione & Rubrica'}
              </button>
            )}
          </div>
        </div>

        {/* Strict 30L Post-Compile Verdict Banner */}
        {(lintResult?.solvedOk || sqlResult?.solvedOk) && (
          (lintResult?.telemetry?.cleanMastered ?? sqlResult?.telemetry?.cleanMastered ?? cleanMastered) ? (
            <div className="bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-400/70 dark:border-emerald-700 rounded-xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2 text-emerald-950 dark:text-emerald-200">
              <div className="flex items-start gap-2.5 text-xs">
                <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-extrabold text-sm">Padronanza 30L Confermata in Autonomia!</div>
                  <p className="opacity-90 mt-0.5">
                    Risolto senza errori con <strong>0 aiuti AI</strong>,{' '}
                    <strong>{logicErrors}/1 errori logici</strong>,{' '}
                    <strong>{compilerAttempts}/3 compilazioni</strong> e senza sbirciare la soluzione!
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 dark:border-amber-600 rounded-xl p-4 space-y-2.5 text-amber-950 dark:text-amber-100">
              <div className="flex items-start gap-2.5">
                <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <div className="font-extrabold text-sm">
                    Fase di Studio completata! Ora dimostra autonomia su una Prova 30L pulita
                  </div>
                  <p className="leading-relaxed opacity-95">
                    Lo svolgimento ora funziona, ma su carta all&apos;esame sarai senza Tutor e senza compilatore. Su questa istanza risultano:
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5 font-semibold">
                    {aiAssisted && <li>Watermark AI attivo ({aiRequests} aiuti AI{aiEdited ? ' + scheletro guidato' : ''}) — sulla verifica servono 0 aiuti AI</li>}
                    {logicErrors > 1 && <li>Errori logici: {logicErrors} (soglia verifica: max 1)</li>}
                    {compilerAttempts > 3 && <li>Compilazioni totali: {compilerAttempts} (soglia verifica: max 3, inclusi {syntaxErrors} typo)</li>}
                    {solutionOpened && <li>Soluzione ufficiale aperta prima del completamento autonomo</li>}
                  </ul>
                </div>
              </div>
              {onRequestVariant && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-amber-300/60 dark:border-amber-800/80">
                  <span className="text-[11px] font-semibold">
                    {generatingVariant
                      ? 'Il Tutor sta generando automaticamente una Variante AI di Verifica 30L...'
                      : 'Passa alla Prova Autonoma 30L (0 AI · max 1 errore logico · max 3 compilazioni):'}
                  </span>
                  <button
                    type="button"
                    disabled={generatingVariant || !tutorStatus?.available}
                    onClick={onRequestVariant}
                    className="px-3.5 py-2 rounded-lg text-xs font-extrabold bg-gradient-to-r from-purple-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 text-white inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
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
              )}
            </div>
          )
        )}

        {/* Seed Tables Preview */}
        {showSeed && seedPreview && (
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="text-xs font-bold text-[#1B3A6B] dark:text-sky-400">
              Dataset di Test Caricato nella Sandbox SQLite
            </div>
            <div className="grid grid-cols-1 gap-3 max-h-80 overflow-auto">
              {Object.entries(seedPreview).map(([tableName, info]) => (
                <div key={tableName} className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 flex justify-between">
                    <span>{tableName}</span>
                    <span className="text-slate-500 dark:text-slate-400 font-sans font-normal">{info.count} righe</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px] font-mono">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800">
                          {info.columns.map((c) => (
                            <th key={c} className="text-left px-2 py-1 font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {info.rows.map((r, i) => (
                          <tr key={i} className="border-b border-slate-100 dark:border-slate-800/60 last:border-0">
                            {info.columns.map((c) => (
                              <td key={c} className="px-2 py-1 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                {r[c] === null ? <span className="italic text-slate-400">NULL</span> : String(r[c])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SQL Execution Result Panel */}
        {sqlResult && (
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Risultato Sandbox SQL</div>
              {sqlResult.ok && sqlResult.comparison?.checked && (
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    sqlResult.comparison.match
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                  }`}
                >
                  {sqlResult.comparison.match ? '✓ Output identico alla soluzione!' : "≠ Output diverso dall'atteso"}
                </span>
              )}
            </div>

            {!sqlResult.ok ? (
              <div className="text-xs font-mono bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-200 rounded-lg p-3">
                Errore SQLite: {sqlResult.error}
              </div>
            ) : (
              <>
                {sqlResult.comparison?.note && (
                  <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
                    {sqlResult.comparison.note}
                  </p>
                )}
                {sqlResult.userResult && (
                  <div className="space-y-2.5">
                    {sqlResult.userResult.viewTrace && sqlResult.userResult.viewTrace.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Debugger Viste Intermedie (CREATE VIEW):
                        </div>
                        <div className="space-y-1">
                          {sqlResult.userResult.viewTrace.map((vt, vIdx) => {
                            const open = expandedTraceStep === 1000 + vIdx;
                            return (
                              <div key={vt.name} className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => setExpandedTraceStep(open ? null : 1000 + vIdx)}
                                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-[#0F172A] text-xs font-mono flex items-center justify-between gap-2 cursor-pointer text-left"
                                >
                                  <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                                    {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                    <strong className="text-sky-700 dark:text-sky-400">{vt.name}</strong>
                                    <span className="text-slate-500">({vt.columns.join(', ')})</span>
                                  </span>
                                  <span className="text-[11px] text-slate-500">{vt.rowCount} righe</span>
                                </button>
                                {open && vt.previewRows.length > 0 && (
                                  <div className="overflow-x-auto border-t border-slate-200 dark:border-slate-800">
                                    <table className="w-full text-[11px] font-mono">
                                      <thead>
                                        <tr className="bg-slate-100/80 dark:bg-slate-800/80">
                                          {vt.columns.map((c) => (
                                            <th key={c} className="text-left px-2 py-1 text-slate-700 dark:text-slate-300">{c}</th>
                                          ))}
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {vt.previewRows.map((r, ri) => (
                                          <tr key={ri} className="border-t border-slate-100 dark:border-slate-800/70">
                                            {vt.columns.map((c) => (
                                              <td key={c} className="px-2 py-1 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                                {r[c] === null ? <span className="italic text-slate-400">NULL</span> : String(r[c])}
                                              </td>
                                            ))}
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Il tuo risultato ({sqlResult.userResult.rows.length} righe
                        {sqlResult.userResult.autoSelectedView
                          ? ` — SELECT * FROM ${sqlResult.userResult.autoSelectedView}`
                          : ''}
                        ):
                      </div>
                      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                        <table className="w-full text-xs font-mono">
                          <thead>
                            <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                              {sqlResult.userResult.columns.map((c) => (
                                <th key={c} className="text-left px-2.5 py-1.5 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                                  {c}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {sqlResult.userResult.rows.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={Math.max(1, sqlResult.userResult.columns.length)}
                                  className="px-3 py-3 text-center text-slate-400 italic"
                                >
                                  (0 righe restituite)
                                </td>
                              </tr>
                            ) : (
                              sqlResult.userResult.rows.map((r, i) => (
                                <tr key={i} className="border-b border-slate-100 dark:border-slate-800/70 last:border-0">
                                  {sqlResult.userResult!.columns.map((c) => (
                                    <td key={c} className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                      {r[c] === null ? <span className="italic text-slate-400">NULL</span> : String(r[c])}
                                    </td>
                                  ))}
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {!hideSolutions && sqlResult.refResult && !sqlResult.comparison?.match && (
                  <div className="space-y-1 pt-2">
                    <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                      Risultato atteso ({sqlResult.refResult.rows.length} righe):
                    </div>
                    <div className="overflow-x-auto border border-emerald-200 dark:border-emerald-800 rounded-lg">
                      <table className="w-full text-xs font-mono">
                        <thead>
                          <tr className="bg-emerald-50 dark:bg-emerald-950/60 border-b border-emerald-200 dark:border-emerald-800">
                            {sqlResult.refResult.columns.map((c) => (
                              <th key={c} className="text-left px-2.5 py-1.5 font-semibold text-emerald-950 dark:text-emerald-200 whitespace-nowrap">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sqlResult.refResult.rows.map((r, i) => (
                            <tr key={i} className="border-b border-emerald-100 dark:border-emerald-900/50 last:border-0">
                              {sqlResult.refResult!.columns.map((c) => (
                                <td key={c} className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                  {r[c] === null ? <span className="italic text-slate-400">NULL</span> : String(r[c])}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* LIVE RELATIONAL ALGEBRA COMPILER & EXECUTION OUTPUT PANEL */}
        {lintResult?.arExec && (
          <div className="bg-white dark:bg-[#111827] border border-sky-200 dark:border-sky-900/70 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                <Terminal className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Compilatore &amp; Output Algebra Relazionale</span>
              </div>
              {lintResult.arExec.ok ? (
                lintResult.arExec.comparison?.checked ? (
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      lintResult.arExec.comparison.match
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                    }`}
                  >
                    {lintResult.arExec.comparison.match
                      ? '✓ Output identico alla soluzione ufficiale!'
                      : "≠ Output diverso dall'atteso"}
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300">
                    ✓ Compilato ed eseguito
                  </span>
                )
              ) : (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 dark:bg-red-950/60 text-red-900 dark:text-red-300 border border-red-300 dark:border-red-800">
                  ✗ Errore di compilazione
                </span>
              )}
            </div>

            {!lintResult.arExec.ok && lintResult.arExec.compileError ? (
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-950 dark:text-red-200 rounded-lg p-3 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>
                    Riga {lintResult.arExec.compileError.line} · Errore{' '}
                    {lintResult.arExec.compileError.kind === 'syntax' ? 'Sintattico' : 'Logico / Schema'}
                  </span>
                </div>
                <p className="font-mono">{lintResult.arExec.compileError.message}</p>
                {lintResult.arExec.compileError.fix && (
                  <p className="pt-0.5">
                    <strong>Come correggere:</strong> {lintResult.arExec.compileError.fix}
                  </p>
                )}
              </div>
            ) : (
              <>
                {lintResult.arExec.comparison?.note && (
                  <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
                    {lintResult.arExec.comparison.note}
                  </p>
                )}

                {/* Step-by-Step Debugger Trace */}
                {lintResult.arExec.trace && lintResult.arExec.trace.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Traccia Debugger Passaggi Intermedi (clicca per ispezionare le righe):
                    </div>
                    <div className="space-y-1">
                      {lintResult.arExec.trace.map((st, idx) => {
                        const open = expandedTraceStep === idx;
                        return (
                          <div key={idx} className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                            <button
                              type="button"
                              onClick={() => setExpandedTraceStep(open ? null : idx)}
                              className="w-full px-3 py-1.5 bg-slate-50 dark:bg-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800/60 text-xs font-mono flex flex-wrap items-center justify-between gap-2 cursor-pointer text-left"
                            >
                              <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                                {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                <span className="text-[10px] text-slate-400">L{st.line}</span>
                                <strong className="text-sky-700 dark:text-sky-400">{st.target}</strong>
                                <span className="text-slate-500 dark:text-slate-400">({st.columns.join(', ')})</span>
                              </span>
                              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                {st.rowCount} {st.rowCount === 1 ? 'riga' : 'righe'}
                              </span>
                            </button>
                            {open && (
                              <div className="overflow-x-auto border-t border-slate-200 dark:border-slate-800">
                                {st.previewRows.length === 0 ? (
                                  <div className="px-3 py-2 text-[11px] italic text-slate-400">(relazione vuota — 0 tuple)</div>
                                ) : (
                                  <table className="w-full text-[11px] font-mono">
                                    <thead>
                                      <tr className="bg-slate-100 dark:bg-slate-800/80">
                                        {st.columns.map((c) => (
                                          <th key={c} className="text-left px-2 py-1 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                            {c}
                                          </th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {st.previewRows.map((r, ri) => (
                                        <tr key={ri} className="border-t border-slate-100 dark:border-slate-800/70">
                                          {st.columns.map((c) => (
                                            <td key={c} className="px-2 py-1 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                              {r[c] === null ? <span className="italic text-slate-400">NULL</span> : String(r[c])}
                                            </td>
                                          ))}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Final User AR Output Table */}
                {lintResult.arExec.userResult && (
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Output finale della tua espressione AR ({lintResult.arExec.userResult.rows.length} righe):
                    </div>
                    <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                      <table className="w-full text-xs font-mono">
                        <thead>
                          <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                            {lintResult.arExec.userResult.columns.map((c) => (
                              <th key={c} className="text-left px-2.5 py-1.5 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {lintResult.arExec.userResult.rows.length === 0 ? (
                            <tr>
                              <td
                                colSpan={Math.max(1, lintResult.arExec.userResult.columns.length)}
                                className="px-3 py-3 text-center text-slate-400 italic"
                              >
                                (0 tuple restituite)
                              </td>
                            </tr>
                          ) : (
                            lintResult.arExec.userResult.rows.map((r, i) => (
                              <tr key={i} className="border-b border-slate-100 dark:border-slate-800/70 last:border-0">
                                {lintResult.arExec!.userResult!.columns.map((c) => (
                                  <td key={c} className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                    {r[c] === null ? <span className="italic text-slate-400">NULL</span> : String(r[c])}
                                  </td>
                                ))}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Expected Output Table when mismatch (no formula spoiler!) */}
                {!hideSolutions && lintResult.arExec.refResult && lintResult.arExec.comparison?.match === false && (
                  <div className="space-y-1 pt-1">
                    <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                      Output atteso sul dataset di test ({lintResult.arExec.refResult.rows.length} righe — senza spoiler della formula):
                    </div>
                    <div className="overflow-x-auto border border-emerald-200 dark:border-emerald-800 rounded-lg">
                      <table className="w-full text-xs font-mono">
                        <thead>
                          <tr className="bg-emerald-50 dark:bg-emerald-950/60 border-b border-emerald-200 dark:border-emerald-800">
                            {lintResult.arExec.refResult.columns.map((c) => (
                              <th key={c} className="text-left px-2.5 py-1.5 font-semibold text-emerald-950 dark:text-emerald-200 whitespace-nowrap">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {lintResult.arExec.refResult.rows.map((r, i) => (
                            <tr key={i} className="border-b border-emerald-100 dark:border-emerald-900/50 last:border-0">
                              {lintResult.arExec!.refResult!.columns.map((c) => (
                                <td key={c} className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                  {r[c] === null ? <span className="italic text-slate-400">NULL</span> : String(r[c])}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* LIVE VINCOLI & ASSERTION SQLITE COMPILER OUTPUT PANEL */}
        {lintResult?.vincoliExec && lintResult.vincoliExec.items.length > 0 && (
          <div className="bg-white dark:bg-[#111827] border border-sky-200 dark:border-sky-900/70 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                <Terminal className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Compilatore SQLite Vincoli &amp; Assertion</span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  lintResult.vincoliExec.ok
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300'
                    : 'bg-red-100 dark:bg-red-950/60 text-red-900 dark:text-red-300'
                }`}
              >
                {lintResult.vincoliExec.items.filter((i) => i.ok).length}/{lintResult.vincoliExec.items.length} vincoli compilati OK
              </span>
            </div>
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    <th className="text-left px-2.5 py-1.5">#</th>
                    <th className="text-left px-2.5 py-1.5">Categoria</th>
                    <th className="text-left px-2.5 py-1.5">Costrutto</th>
                    <th className="text-left px-2.5 py-1.5">Target</th>
                    <th className="text-left px-2.5 py-1.5">Esito Compilazione</th>
                  </tr>
                </thead>
                <tbody>
                  {lintResult.vincoliExec.items.map((it) => (
                    <tr key={it.index} className="border-b border-slate-100 dark:border-slate-800/70 last:border-0">
                      <td className="px-2.5 py-1.5 font-mono font-bold text-slate-500">{it.index}</td>
                      <td className="px-2.5 py-1.5 font-semibold text-sky-700 dark:text-sky-300">{it.category}</td>
                      <td className="px-2.5 py-1.5 font-mono text-slate-800 dark:text-slate-200">{it.construct}</td>
                      <td className="px-2.5 py-1.5 font-mono text-slate-600 dark:text-slate-400">{it.target}</td>
                      <td className={`px-2.5 py-1.5 font-medium ${it.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                        {it.ok ? '✓ ' : '✗ '}
                        {it.message}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LIVE ORACLE PL/SQL & TRIGGER COMPILER OUTPUT PANEL */}
        {lintResult?.plsqlExec && (
          <div className="bg-white dark:bg-[#111827] border border-sky-200 dark:border-sky-900/70 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                <Terminal className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Analisi Compilatore Oracle PL/SQL</span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  lintResult.plsqlExec.ok
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300'
                    : 'bg-red-100 dark:bg-red-950/60 text-red-900 dark:text-red-300'
                }`}
              >
                {lintResult.plsqlExec.ok ? '✓ Struttura & Schema OK' : '✗ Errori di compilazione'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 space-y-1">
                <div className="text-[11px] font-bold uppercase text-slate-500">Oggetto Compilato</div>
                <div className="font-mono font-bold text-sky-700 dark:text-sky-300">
                  {lintResult.plsqlExec.objectType} {lintResult.plsqlExec.objectName}
                  {lintResult.plsqlExec.targetTable ? ` ON ${lintResult.plsqlExec.targetTable}` : ''}
                </div>
                {lintResult.plsqlExec.tablesAccessed.length > 0 && (
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    Tabelle lette/scritte: <span className="font-mono">{lintResult.plsqlExec.tablesAccessed.join(', ')}</span>
                  </div>
                )}
              </div>

              <div className="bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 space-y-1">
                <div className="text-[11px] font-bold uppercase text-slate-500">Variabili &amp; Cursori</div>
                <div className="flex flex-wrap gap-1">
                  {lintResult.plsqlExec.variables.length === 0 && lintResult.plsqlExec.cursors.length === 0 ? (
                    <span className="text-slate-400 italic">Nessuna variabile locale rilevata</span>
                  ) : (
                    <>
                      {lintResult.plsqlExec.variables.map((v) => (
                        <span key={v.name} className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">
                          {v.name}: {v.type}
                        </span>
                      ))}
                      {lintResult.plsqlExec.cursors.map((c) => (
                        <span key={c.name} className="px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300 font-mono text-[10px]">
                          {c.name} ({c.kind})
                        </span>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>

            {lintResult.plsqlExec.checklist.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {lintResult.plsqlExec.checklist.map((c, idx) => (
                  <span
                    key={idx}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                      c.ok
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {c.ok ? '✓ ' : '⚠ '}
                    {c.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Anti-Bocciatura Linter Diagnostics */}
        {lintResult && (
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                <ShieldCheck className="w-4 h-4 text-[#1B3A6B] dark:text-sky-400" />
                <span>Report Linter &quot;Anti-Bocciatura Sangiovanni&quot;</span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  lintResult.score >= 85
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300'
                    : lintResult.score >= 55
                      ? 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300'
                      : 'bg-red-100 dark:bg-red-950 text-red-900 dark:text-red-300'
                }`}
              >
                Coerenza &amp; Stile: {lintResult.score}/100
              </span>
            </div>

            <div className="space-y-2">
              {lintResult.findings.map((f, idx) => {
                const styles =
                  f.severity === 'critical_ai'
                    ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-950 dark:text-red-200'
                    : f.severity === 'error'
                      ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-800 text-orange-950 dark:text-orange-200'
                      : f.severity === 'warning'
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200'
                        : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200';
                const Icon =
                  f.severity === 'critical_ai'
                    ? ShieldAlert
                    : f.severity === 'ok'
                      ? CheckCircle2
                      : AlertTriangle;
                return (
                  <div key={`${f.ruleId}-${idx}`} className={`border rounded-lg p-3 text-xs space-y-1 ${styles}`}>
                    <div className="font-bold flex items-center gap-1.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{f.title}</span>
                    </div>
                    <p className="opacity-90 leading-relaxed">{f.detail}</p>
                    <p className="font-medium pt-0.5">
                      <strong>Come correggere:</strong> {f.fix}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Official Solution + Grading Rubric */}
        {!hideSolutions && showSolution && (
          <div className="bg-white dark:bg-[#111827] border border-[#1B3A6B]/30 dark:border-sky-500/40 rounded-xl p-4 sm:p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="text-sm font-bold text-[#1B3A6B] dark:text-sky-400">
                Soluzione Passo-Passo (100% Stile Prof. Mara Sangiovanni)
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleMarkNeedsReview}
                  aria-pressed={isNeedsReview}
                  className={`px-2.5 py-1.5 text-xs font-bold rounded-md border transition-all cursor-pointer inline-flex items-center gap-1 ${
                    isNeedsReview
                      ? 'bg-amber-500 text-slate-950 border-amber-400 ring-2 ring-amber-400/40'
                      : 'bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-800'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{isNeedsReview ? '✓ Da rivedere' : 'Segna: Da rivedere'}</span>
                </button>
                <button
                  type="button"
                  disabled={!canMarkMastered}
                  onClick={handleMarkMastered}
                  aria-pressed={isMasteredVisual}
                  title={masteredBlockReason || 'Segna come padroneggiato'}
                  className={`px-2.5 py-1.5 text-xs font-bold rounded-md border transition-all inline-flex items-center gap-1 ${
                    isMasteredVisual
                      ? 'bg-emerald-600 text-white border-emerald-400 ring-2 ring-emerald-400/40 cursor-pointer'
                      : !canMarkMastered
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                        : 'bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-600 cursor-pointer'
                  }`}
                >
                  {!canMarkMastered ? <Lock className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>
                    {isMasteredVisual
                      ? '✓ Padroneggiato 30L'
                      : !canMarkMastered
                        ? 'Bloccato 30L (genera variante)'
                        : '✓ Segna: Padroneggiato'}
                  </span>
                </button>
              </div>
            </div>

            {exercise.umlSpec?.referenceMermaid && (
              <div>
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Diagramma Ristrutturato di Riferimento:
                </div>
                <MermaidDiagram chart={exercise.umlSpec.referenceMermaid} />
              </div>
            )}

            <div
              className="prose-bdd text-sm"
              dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(exercise.solution) }}
            />

            {/* Self-grading rubric */}
            <div className="bg-[#FAF9F6] dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                <span>Rubrica di Autovalutazione</span>
                <span className="text-[#1B3A6B] dark:text-sky-400">
                  Punteggio stimato: {selfScore} / {exercise.points} pt
                </span>
              </div>
              {exercise.rubric.map((item, idx) => (
                <label
                  key={idx}
                  className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer py-1"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(checkedRubric[idx])}
                      onChange={() => {
                        const next = { ...checkedRubric, [idx]: !checkedRubric[idx] };
                        setCheckedRubric(next);
                        const nextScore = exercise.rubric.reduce(
                          (sum, it, i) => sum + (next[i] ? it.points : 0),
                          0,
                        );
                        onSaveProgress({ lastScore: nextScore });
                      }}
                      className="accent-sky-600 w-4 h-4"
                    />
                    <span>{item.label}</span>
                  </span>
                  <span className="font-mono font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                    +{item.points} pt
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Sticky Schema (xl+) + Antigravity Tutor */}
      <div className="xl:col-span-4 min-w-0 space-y-4 xl:sticky xl:top-20">
        <div className="hidden xl:block">
          <SchemaSidebar exam={exam} exercise={exercise} collapsibleDefaultOpen={true} />
        </div>

        {/* Multi-Agent Tutor Panel */}
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-[#1E2D45] rounded-xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F2C59] dark:text-[#60A5FA]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Tutor AI Multi-Agente</span>
            </div>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full truncate max-w-36 ${
                tutorStatus?.available
                  ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-[#F7EFE5] dark:bg-[#261C11] text-[#85571C] dark:text-[#D9AE70] border border-[#85571C]/25 dark:border-[#D9AE70]/30'
              }`}
            >
              {tutorStatus?.available ? tutorStatus.activeProvider : 'Modalità Offline'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] bg-sky-50/70 dark:bg-sky-950/35 border border-sky-200/80 dark:border-sky-900/70 rounded-lg px-2.5 py-1.5 text-sky-900 dark:text-sky-200">
            <span className="flex items-center gap-1.5 font-semibold min-w-0 truncate">
              <Brain className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span className="truncate">
                Memoria continua · {Math.max(memoryAttemptsCount, savedProgress?.attempts || 0)} tentativi ·{' '}
                {tutorMessages.length} msg
              </span>
            </span>
            {tutorMessages.length > 0 && (
              <button
                type="button"
                onClick={handleClearExerciseChat}
                title="Pulisci la chat di questo esercizio (i tentativi e progressi restano salvati)"
                className="text-slate-500 hover:text-red-500 cursor-pointer shrink-0 p-0.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              <Cpu className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>Modello &amp; Effort:</span>
            </div>
            <ModelEffortPicker
              models={models}
              selectedModel={selectedModel}
              onSelectModel={onSelectModel}
              variant="compact"
            />
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            <button
              type="button"
              disabled={tutorLoading}
              onClick={() => handleTutorAction('grade')}
              className="w-full px-3 py-2.5 text-xs font-semibold rounded-lg bg-[#1B3A6B] dark:bg-sky-600 hover:bg-[#142c52] dark:hover:bg-sky-500 text-white cursor-pointer disabled:opacity-50"
            >
              Correggi come Mara Sangiovanni
            </button>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={tutorLoading}
                onClick={() => handleTutorAction('hint')}
                className="px-2.5 py-2 text-xs font-semibold rounded-lg bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-[#1B3A6B] dark:text-sky-300 border border-sky-200 dark:border-sky-800 cursor-pointer disabled:opacity-50"
              >
                Indizio (no spoiler)
              </button>
              <button
                type="button"
                disabled={tutorLoading}
                onClick={() => handleTutorAction('explain')}
                className="px-2.5 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer disabled:opacity-50"
              >
                Spiega da zero
              </button>
            </div>
          </div>

          {/* Photo upload for ANY exercise (camera friendly on mobile) */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer hover:text-sky-500 py-1">
                <Camera className="w-3.5 h-3.5" />
                <span>{paperImage ? 'Foto foglio pronta' : 'Scatta/allega foto foglio'}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleUploadAnyPhoto}
                  className="hidden"
                />
              </label>
              {paperImage && (
                <button
                  type="button"
                  disabled={tutorLoading}
                  onClick={() => handleTutorAction('paper_photo')}
                  className="px-2.5 py-1.5 text-[11px] font-semibold rounded bg-emerald-700 hover:bg-emerald-600 text-white cursor-pointer"
                >
                  Valuta Foto Foglio
                </button>
              )}
            </div>
          </div>

          {/* Ask custom question */}
          <div className="flex gap-1.5 pt-1">
            <input
              type="text"
              value={tutorQuestion}
              onChange={(e) => setTutorQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && tutorQuestion.trim() && !tutorLoading) {
                  handleTutorAction('ask');
                }
              }}
              placeholder="Fai una domanda su questo esercizio..."
              className="flex-1 min-w-0 text-xs px-2.5 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
            <button
              type="button"
              disabled={tutorLoading || !tutorQuestion.trim()}
              onClick={() => handleTutorAction('ask')}
              className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white cursor-pointer disabled:opacity-40 shrink-0"
            >
              Chiedi
            </button>
          </div>

          {/* Offline Fallback: Copy Grounded Prompt */}
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copiedPrompt ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedPrompt ? 'Prompt copiato negli appunti!' : 'Copia Prompt Grounded (offline)'}</span>
          </button>

          {tutorLoading && (
            <div className="flex items-center gap-2 text-xs text-sky-900 dark:text-sky-200 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-lg p-3">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Valutazione in corso con {activeModelLabel}...</span>
            </div>
          )}

          {tutorError && (
            <div className="text-xs bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-lg p-3 space-y-1">
              <div className="font-semibold">Avviso Tutor CLI:</div>
              <p>{tutorError}</p>
            </div>
          )}

          {recentTutorActions.length > 0 && (
            <div className="rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/80 p-2.5 space-y-1.5 text-[11px]">
              <div className="font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                <span>Azioni eseguite dal Tutor ({recentTutorActions.length})</span>
              </div>
              <div className="space-y-1">
                {recentTutorActions.map((act, i) => (
                  <div
                    key={`${act.type}-${i}`}
                    className={`px-2 py-1 rounded text-[10px] leading-snug border ${
                      act.ok
                        ? 'bg-white/80 dark:bg-[#0F172A] border-purple-200/80 dark:border-purple-900/70 text-slate-800 dark:text-slate-200'
                        : 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    <strong>{act.ok ? '✓ ' : '⚠ '}{act.label}:</strong> {act.detail}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tutorMessages.length > 0 && (
            <div className="max-h-[430px] overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 bg-[#FAF9F6] dark:bg-[#0B1120] space-y-2.5">
              {tutorMessages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-lg p-2.5 text-xs ${
                    m.role === 'user'
                      ? 'bg-[#1B3A6B] dark:bg-sky-700/90 text-white ml-6'
                      : 'bg-white dark:bg-[#141E30] border border-slate-200 dark:border-slate-800 mr-1'
                  }`}
                >
                  {m.role === 'assistant' && m.modelLabel && (
                    <div className="text-[10px] font-semibold text-sky-700 dark:text-sky-400 border-b border-slate-200 dark:border-slate-800 pb-1 mb-1.5 flex items-center justify-between gap-2">
                      <span className="truncate">Modello: {m.modelLabel}</span>
                      {m.elapsedSec && <span className="shrink-0">{m.elapsedSec}s</span>}
                    </div>
                  )}
                  {m.role === 'user' ? (
                    <p className="leading-snug font-medium">{m.text}</p>
                  ) : (
                    <>
                      <div
                        className="prose-bdd text-xs"
                        dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(m.text) }}
                      />
                      {m.actions && m.actions.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-1">
                          {m.actions.map((a, idx) => (
                            <span
                              key={idx}
                              title={a.detail}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                                a.ok
                                  ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200'
                                  : 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                              }`}
                            >
                              {a.ok ? '⚡ ' : '⚠ '}{a.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
