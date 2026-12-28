import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Dumbbell,
  Timer,
  BookOpen,
  Sparkles,
  Download,
  Upload,
  GraduationCap,
  Loader2,
  Sun,
  Moon,
  Cpu,
  StickyNote,
  ExternalLink,
  RefreshCw,
  ArrowDownToLine,
  X,
} from 'lucide-react';
import type {
  AiSettings,
  Exam,
  CurriculumModule,
  StudyPlan,
  AntiAiCard,
  ProgressState,
  CoachData,
  ReportMeta,
  TutorStatus,
  ExerciseProgress,
  SimulationRecord,
  AgyModelInfo,
  GuidedRoom,
  GuidedProgress,
} from './types';
import { api } from './api';
import { APP_VERSION, checkForAppUpdate, type AvailableUpdate } from './engine/appUpdater';
import { ZeroTo30LView } from './components/ZeroTo30LView';
import { GuidedPathView } from './components/GuidedPathView';
import { CoachNotesView } from './components/CoachNotesView';
import { DrillView } from './components/DrillView';
import { TutorHubView } from './components/TutorHubView';
import { ExamSimulatorView } from './components/ExamSimulatorView';
import { ReportReaderView } from './components/ReportReaderView';

type Tab = 'path' | 'coach' | 'drill' | 'tutor' | 'sim' | 'reports';

const REPO_URL = 'https://github.com/Carloj005/UNINA-INFORMATICA-BDD-Suite';
const UNINA_PORTAL_URL = 'https://carloj005.github.io/UNINA-INFORMATICA/';

function getInitialTheme(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    const qTheme = params.get('theme');
    if (qTheme === 'light') return false;
    if (qTheme === 'dark') return true;
    const saved = localStorage.getItem('bdd_theme');
    if (saved === 'light') return false;
  } catch {
    /* ignore */
  }
  return true; // Default Dark Mode
}

function getInitialTab(): Tab {
  try {
    const t = new URLSearchParams(window.location.search).get('tab');
    if (t === 'path' || t === 'coach' || t === 'drill' || t === 'tutor' || t === 'sim' || t === 'reports') return t;
  } catch {
    /* ignore */
  }
  return 'path';
}

export const App: React.FC = () => {
  const [tab, setTab] = useState<Tab>(getInitialTab);
  const [isDark, setIsDark] = useState<boolean>(getInitialTheme);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [availableUpdate, setAvailableUpdate] = useState<AvailableUpdate | null>(null);
  const [updateChecking, setUpdateChecking] = useState(false);
  const [updateInstalling, setUpdateInstalling] = useState(false);
  const [updateProgress, setUpdateProgress] = useState<number | null>(null);
  const [updateStatusMsg, setUpdateStatusMsg] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const [exams, setExams] = useState<Exam[]>([]);
  const [modules, setModules] = useState<CurriculumModule[]>([]);
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [guidedRooms, setGuidedRooms] = useState<GuidedRoom[]>([]);
  const [antiAiCards, setAntiAiCards] = useState<AntiAiCard[]>([]);
  const [guidedMode, setGuidedMode] = useState<boolean>(() => {
    try {
      return new URLSearchParams(window.location.search).get('guided') === '1';
    } catch {
      return false;
    }
  });
  const [guidedInitialStepId, setGuidedInitialStepId] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('step');
    } catch {
      return null;
    }
  });
  const [reports, setReports] = useState<ReportMeta[]>([]);
  const [tutorStatus, setTutorStatus] = useState<TutorStatus | null>(null);
  const [aiSettings, setAiSettings] = useState<AiSettings>({
    provider: 'offline',
    model: 'default',
    ollamaUrl: 'http://127.0.0.1:11434',
    lmstudioUrl: 'http://127.0.0.1:1234/v1',
    geminiApiKey: '',
    openaiBaseUrl: 'https://api.openai.com/v1',
    openaiApiKey: '',
  });
  const [models, setModels] = useState<AgyModelInfo[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('default');
  const [progress, setProgress] = useState<ProgressState>({
    studyPlan: '14d',
    completedModules: [],
    exercises: {},
    errorLog: [],
    simulations: [],
  });
  const [coachData, setCoachData] = useState<CoachData>({
    notes: [],
    missions: [],
    stepRequirements: {},
    editorAnnotations: {},
    roomPriorities: {},
    coachSummary: { headline: null, recommendedPlan: null, updatedAt: null },
    updatedAt: null,
  });

  const [selectedExerciseKey, setSelectedExerciseKey] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('ex');
    } catch {
      return null;
    }
  });
  const [activeReportSlug, setActiveReportSlug] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('report');
    } catch {
      return null;
    }
  });
  const [simExamId, setSimExamId] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('simExam');
    } catch {
      return null;
    }
  });
  const [autoStartSim] = useState<boolean>(() => {
    try {
      return new URLSearchParams(window.location.search).get('simStart') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('bdd_theme', isDark ? 'dark' : 'light');
    } catch {
      /* ignore */
    }
  }, [isDark]);

  const handleSelectModel = async (modelId: string) => {
    setSelectedModel(modelId);
    try {
      const res = await api.saveAiSettings({ model: modelId });
      setAiSettings(res.settings);
      setTutorStatus(res.tutor);
    } catch {
      /* ignore */
    }
  };

  const handleSaveAiSettings = async (patch: Partial<AiSettings>) => {
    const res = await api.saveAiSettings(patch);
    setAiSettings(res.settings);
    setTutorStatus(res.tutor);
    const modRes = await api.getTutorModels(true, res.settings.provider);
    setModels(modRes.models);
    const nextModel =
      res.settings.model && res.settings.model !== 'default'
        ? res.settings.model
        : modRes.defaultModelId || modRes.models[0]?.id || 'default';
    setSelectedModel(nextModel);
  };

  const handleDetectProviders = async () => {
    const res = await api.detectAiProviders(true);
    setTutorStatus(res.tutor);
    const modRes = await api.getTutorModels(true);
    setModels(modRes.models);
  };

  const refreshModels = async () => {
    try {
      const mRes = await api.getTutorModels(true);
      setModels(mRes.models);
      if (!selectedModel || !mRes.models.some((m) => m.id === selectedModel)) {
        await handleSelectModel(mRes.defaultModelId || mRes.models[0]?.id || 'default');
      }
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    const boot = async () => {
      try {
        const [health, exRes, curRes, repRes, progRes, modRes, coachRes, settingsRes] = await Promise.all([
          api.getHealth(),
          api.getExams(),
          api.getCurriculum(),
          api.getReports(),
          api.getProgress(),
          api.getTutorModels(false),
          api.getCoach(),
          api.getAiSettings(),
        ]);
        setTutorStatus(health.tutor);
        setAiSettings(settingsRes);
        setExams(exRes.exams);
        setModules(curRes.modules);
        setPlans(curRes.plans);
        setGuidedRooms(curRes.guidedRooms || []);
        setAntiAiCards(curRes.antiAiCards);
        setReports(repRes.reports);
        setProgress(progRes);
        setCoachData(coachRes);
        setModels(modRes.models);

        const preferredModel =
          settingsRes.model && settingsRes.model !== 'default'
            ? settingsRes.model
            : modRes.defaultModelId || health.tutor?.defaultModelId || modRes.models[0]?.id || 'default';
        setSelectedModel(preferredModel);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Errore inizializzazione motore locale SQLite WASM.');
      } finally {
        setLoading(false);
      }
    };
    boot();
  }, []);

  // Automatic silent update check on startup + PWA Service Worker update listener
  useEffect(() => {
    const onSwUpdate = () => {
      setAvailableUpdate({
        mode: 'pwa',
        version: 'Nuova Web App',
        notes: 'È pronta una versione aggiornata della Web App offline. Ricarica per applicarla subito.',
        releaseUrl: `${REPO_URL}/releases`,
        install: async () => {
          window.location.reload();
        },
      });
    };
    window.addEventListener('unina-bdd-sw-update', onSwUpdate);
    const timer = window.setTimeout(() => {
      checkForAppUpdate()
        .then((res) => {
          if (res.status === 'available' && res.update) {
            setAvailableUpdate(res.update);
          }
        })
        .catch(() => {});
    }, 2500);
    return () => {
      window.removeEventListener('unina-bdd-sw-update', onSwUpdate);
      window.clearTimeout(timer);
    };
  }, []);

  const handleManualUpdateCheck = async () => {
    if (updateChecking) return;
    setUpdateChecking(true);
    setUpdateStatusMsg(null);
    try {
      const res = await checkForAppUpdate();
      if (res.status === 'available' && res.update) {
        setAvailableUpdate(res.update);
      } else if (res.status === 'up_to_date') {
        setUpdateStatusMsg(`Sei già aggiornato all'ultima versione (v${APP_VERSION}).`);
        window.setTimeout(() => setUpdateStatusMsg(null), 4000);
      } else {
        setUpdateStatusMsg(res.error || 'Impossibile verificare aggiornamenti (modalità offline).');
        window.setTimeout(() => setUpdateStatusMsg(null), 4500);
      }
    } finally {
      setUpdateChecking(false);
    }
  };

  const handleInstallUpdate = async () => {
    if (!availableUpdate?.install || updateInstalling) return;
    setUpdateInstalling(true);
    setUpdateProgress(0);
    setUpdateStatusMsg(null);
    try {
      await availableUpdate.install((pct) => setUpdateProgress(pct));
    } catch (err) {
      setUpdateInstalling(false);
      setUpdateProgress(null);
      setUpdateStatusMsg(
        `Aggiornamento automatico non riuscito (${err instanceof Error ? err.message : 'errore'}). Puoi scaricarlo manualmente da GitHub Releases.`,
      );
    }
  };

  const persistProgress = async (next: ProgressState) => {
    setProgress(next);
    try {
      const updated = await api.saveProgress(next);
      setProgress(updated);
    } catch {
      /* local fallback already in state */
    }
  };

  const handleSelectPlan = (planId: '7d' | '14d' | '30d') => {
    persistProgress({ ...progress, studyPlan: planId });
  };

  const handleToggleModule = (moduleId: string) => {
    const exists = progress.completedModules.includes(moduleId);
    const completedModules = exists
      ? progress.completedModules.filter((m) => m !== moduleId)
      : [...progress.completedModules, moduleId];
    persistProgress({ ...progress, completedModules });
  };

  const exercisePatchSeqRef = useRef<Map<string, number>>(new Map());

  const handleSaveExerciseProgress = async (key: string, patch: Partial<ExerciseProgress>) => {
    const nextSeq = (exercisePatchSeqRef.current.get(key) || 0) + 1;
    exercisePatchSeqRef.current.set(key, nextSeq);
    setProgress((prev) => {
      const cur = prev.exercises[key] || { status: 'todo', draft: '', attempts: 0 };
      return {
        ...prev,
        exercises: {
          ...prev.exercises,
          [key]: { ...cur, ...patch, updatedAt: new Date().toISOString() },
        },
      };
    });
    try {
      const updated = await api.patchExercise(key, patch);
      if (exercisePatchSeqRef.current.get(key) === nextSeq) {
        setProgress(updated);
      }
    } catch {
      /* noop */
    }
  };

  const handlePatchGuided = async (patch: Partial<GuidedProgress>) => {
    setProgress((prev) => {
      const gp = prev.guidedPath || { completedSteps: [], quizAnswers: {}, currentStepByPlan: {} };
      return {
        ...prev,
        guidedPath: {
          completedSteps: patch.completedSteps ?? gp.completedSteps,
          quizAnswers: patch.quizAnswers ? { ...gp.quizAnswers, ...patch.quizAnswers } : gp.quizAnswers,
          currentStepByPlan: patch.currentStepByPlan
            ? { ...gp.currentStepByPlan, ...patch.currentStepByPlan }
            : gp.currentStepByPlan,
        },
      };
    });
    try {
      const updated = await api.patchGuided(patch);
      setProgress(updated);
    } catch {
      /* noop */
    }
  };

  const handleStartGuidedPath = (stepId?: string) => {
    setGuidedInitialStepId(stepId || null);
    setGuidedMode(true);
    setTab('path');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResolveError = async (errorId: string) => {
    setProgress((prev) => ({
      ...prev,
      errorLog: prev.errorLog.map((e) => (e.id === errorId ? { ...e, resolved: true } : e)),
    }));
    try {
      const res = await api.resolveCoachError(errorId);
      if (res.progress) setProgress(res.progress);
    } catch {
      /* fallback already in local state */
    }
  };

  const handleRecordSimulation = (rec: SimulationRecord) => {
    persistProgress({
      ...progress,
      simulations: [rec, ...progress.simulations].slice(0, 30),
    });
  };

  const handleUpdateSimulation = (simId: string, patch: Partial<SimulationRecord>) => {
    persistProgress({
      ...progress,
      simulations: progress.simulations.map((s) => (s.id === simId ? { ...s, ...patch } : s)),
    });
  };

  const handleOpenExerciseKey = (key: string) => {
    setSelectedExerciseKey(key);
    setTab('drill');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPlaybook = (slug: string) => {
    setActiveReportSlug(slug);
    setTab('reports');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExamGenerated = (exam: Exam) => {
    setExams((prev) => [exam, ...prev.filter((e) => e.id !== exam.id)]);
  };

  const handleDeleteGenerated = async (examId: string) => {
    try {
      const res = await api.deleteGeneratedExam(examId);
      setExams((prev) => prev.filter((e) => e.id !== examId));
      if (res.progress) setProgress(res.progress);
      if (res.coachData) setCoachData(res.coachData);
      if (selectedExerciseKey?.startsWith(`${examId}:`)) {
        setSelectedExerciseKey(null);
      }
    } catch {
      /* ignore */
    }
  };

  const handleStartSimWithExam = (examId: string) => {
    setSimExamId(examId);
    setTab('sim');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportProgress = async () => {
    try {
      const bundle = await api.exportFullBackup();
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `unina-bdd-suite-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupNotice('Backup completo esportato (progressi, appunti, memoria tutor, tracce AI).');
      setTimeout(() => setBackupNotice(null), 4000);
    } catch {
      /* ignore */
    }
  };

  const handleImportProgressFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const res = await api.importFullBackup(parsed);
        setProgress(res.progress);
        setCoachData(res.coachData);
        setExams(res.exams);
        setBackupNotice('Backup importato con successo! Progressi, appunti e tracce ripristinati.');
        setTimeout(() => setBackupNotice(null), 4500);
      } catch (err) {
        setBackupNotice(`Errore importazione: ${err instanceof Error ? err.message : 'file JSON non valido'}`);
        setTimeout(() => setBackupNotice(null), 5000);
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const generatedExams = useMemo(() => exams.filter((e) => e.generatedByAI), [exams]);
  const totalExercises = exams.reduce((sum, e) => sum + e.exercises.length, 0);
  const masteredCount = Object.values(progress.exercises).filter((e) => e.status === 'mastered').length;
  const openErrors = progress.errorLog.filter((e) => !e.resolved).length;
  const openMissionsCount = coachData.missions.filter((m) => !m.done).length;

  const activeModelObj = models.find((m) => m.id === selectedModel) || models[0];
  const activeModelLabel =
    aiSettings.provider === 'offline'
      ? 'Offline 100%'
      : activeModelObj?.label || selectedModel || tutorStatus?.defaultModelLabel || aiSettings.provider;

  const navItems: {
    id: Tab;
    label: string;
    shortLabel: string;
    icon: React.FC<{ className?: string }>;
    badge?: string;
    badgeWarn?: boolean;
  }[] = [
    { id: 'path', label: 'Percorso 30L', shortLabel: 'Percorso', icon: Compass },
    {
      id: 'coach',
      label: 'Appunti & Coach',
      shortLabel: 'Coach',
      icon: StickyNote,
      badge: openMissionsCount > 0 ? `${openMissionsCount}` : coachData.notes.length > 0 ? `${coachData.notes.length}` : undefined,
    },
    {
      id: 'drill',
      label: 'Drill & Errori',
      shortLabel: 'Drill',
      icon: Dumbbell,
      badge: openErrors > 0 ? `${openErrors}` : `${masteredCount}/${totalExercises}`,
      badgeWarn: openErrors > 0,
    },
    {
      id: 'tutor',
      label: 'Tutor AI',
      shortLabel: 'Tutor AI',
      icon: Sparkles,
      badge: generatedExams.length > 0 ? `${generatedExams.length}` : undefined,
    },
    { id: 'sim', label: 'Simulatore', shortLabel: 'Simula', icon: Timer },
    { id: 'reports', label: 'Report', shortLabel: 'Report', icon: BookOpen },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-[#0F2C59] dark:text-[#60A5FA]">
        <Loader2 className="w-8 h-8 animate-spin" />
        <div className="text-sm font-semibold text-center px-4">
          Avvio motore locale SQLite WASM &amp; Suite Basi di Dati I...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md bg-white dark:bg-[#111C30] border border-red-200 dark:border-red-800 rounded-xl p-6 space-y-2 shadow-sm">
          <div className="text-base font-bold text-red-900 dark:text-red-400">Errore avvio motore locale</div>
          <p className="text-xs text-slate-600 dark:text-slate-400">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 px-3 py-1.5 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
          >
            Ricarica applicazione
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hidden Backup Import Input */}
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportProgressFile}
        className="hidden"
      />

      {/* Top Navigation — UNINA-INFORMATICA Design System */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0D1628]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-[#1E2D45]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0F2C59] to-[#1D4ED8] text-white flex items-center justify-center shrink-0 shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="leading-tight truncate">
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-extrabold text-[#0F2C59] dark:text-[#F1F5F9] tracking-tight truncate">
                  BDD Esame · 30L Suite
                </span>
                <span className="hidden sm:inline-flex text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#F7EFE5] dark:bg-[#261C11] text-[#85571C] dark:text-[#D9AE70] border border-[#85571C]/25 dark:border-[#D9AE70]/30">
                  9 CFU
                </span>
              </div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
                UNINA-INFORMATICA · Basi di Dati I
              </div>
            </div>
          </div>

          {/* Desktop & Tablet Landscape Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-2 lg:px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0F2C59] dark:bg-[#1D4ED8] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1A2840]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 rounded-full font-bold ${
                        item.badgeWarn
                          ? 'bg-red-500 text-white'
                          : isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-200 dark:bg-[#1E2D45] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right controls: Active Provider/Model Pill + Theme Toggle + Backup Export/Import */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setTab('tutor')}
              title={
                tutorStatus?.available
                  ? `Provider attivo: ${tutorStatus.activeProviderLabel} · Modello: ${activeModelLabel}. Clicca per cambiare provider AI.`
                  : 'Modalità 100% Offline attiva — clicca per collegare CLI locali (agy, Claude, Codex, OpenCode, Gemini), Ollama, LM Studio o API Key BYOK.'
              }
              className={`text-[10px] sm:text-[11px] font-semibold px-2 sm:px-2.5 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer border max-w-[140px] sm:max-w-[200px] ${
                tutorStatus?.available
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:border-emerald-400'
                  : 'bg-[#F7EFE5] dark:bg-[#261C11] text-[#85571C] dark:text-[#D9AE70] border-[#85571C]/25 dark:border-[#D9AE70]/30'
              }`}
            >
              <Cpu className="w-3 h-3 shrink-0" />
              <span className="truncate">{activeModelLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark(!isDark)}
              title={isDark ? 'Passa a tema chiaro' : 'Passa a tema scuro'}
              aria-label={isDark ? 'Passa a tema chiaro' : 'Passa a tema scuro'}
              className="p-2 rounded-lg text-slate-600 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-[#1A2840] cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleExportProgress}
              title="Esporta backup completo JSON (per trasferire progressi tra PC e Mobile)"
              className="hidden sm:inline-flex p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] hover:bg-slate-100 dark:hover:bg-[#1A2840] cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              title="Importa backup JSON salvato in precedenza"
              className="hidden sm:inline-flex p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] hover:bg-slate-100 dark:hover:bg-[#1A2840] cursor-pointer"
            >
              <Upload className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {availableUpdate && (
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3">
          <div className="px-4 py-3 rounded-xl bg-gradient-to-r from-[#0F2C59] to-[#1D4ED8] text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-extrabold flex items-center gap-1.5">
                <ArrowDownToLine className="w-4 h-4 shrink-0 text-[#D9AE70]" />
                <span>
                  {availableUpdate.mode === 'pwa'
                    ? 'Nuova versione Web App disponibile!'
                    : `Aggiornamento disponibile: v${availableUpdate.version} (attuale v${APP_VERSION})`}
                </span>
              </div>
              <div className="text-[11px] text-blue-100 line-clamp-2">{availableUpdate.notes}</div>
              {updateInstalling && (
                <div className="mt-1.5 w-full max-w-xs h-1.5 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all"
                    style={{ width: `${updateProgress ?? 50}%` }}
                  />
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {availableUpdate.install ? (
                <button
                  type="button"
                  disabled={updateInstalling}
                  onClick={handleInstallUpdate}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {updateInstalling ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{updateProgress !== null ? `Scaricamento ${updateProgress}%...` : 'Installazione...'}</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownToLine className="w-3.5 h-3.5" />
                      <span>{availableUpdate.mode === 'pwa' ? 'Ricarica ora' : 'Aggiorna e riavvia ora'}</span>
                    </>
                  )}
                </button>
              ) : (
                <a
                  href={availableUpdate.releaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  Scarica Release <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {!updateInstalling && (
                <button
                  type="button"
                  onClick={() => setAvailableUpdate(null)}
                  title="Nascondi avviso aggiornamento"
                  className="p-1.5 rounded-lg hover:bg-white/15 text-blue-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {updateStatusMsg && (
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3">
          <div className="px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-[#14233D] border border-blue-200 dark:border-[#293B5C] text-[#0F2C59] dark:text-[#93C5FD] text-xs font-medium">
            {updateStatusMsg}
          </div>
        </div>
      )}

      {backupNotice && (
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3">
          <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs font-medium">
            {backupNotice}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-8">
        {tab === 'path' && guidedMode && (
          <GuidedPathView
            rooms={guidedRooms}
            plans={plans}
            exams={exams}
            progress={progress}
            coachData={coachData}
            tutorStatus={tutorStatus}
            models={models}
            selectedModel={selectedModel}
            onSelectModel={handleSelectModel}
            initialStepId={guidedInitialStepId}
            onSelectPlan={handleSelectPlan}
            onPatchGuided={handlePatchGuided}
            onSaveExerciseProgress={handleSaveExerciseProgress}
            onSyncProgress={setProgress}
            onSyncCoach={setCoachData}
            onExamGenerated={handleExamGenerated}
            onDeleteGenerated={handleDeleteGenerated}
            onStartSimWithExam={handleStartSimWithExam}
            onOpenPlaybook={handleOpenPlaybook}
            onOpenCoachTab={() => setTab('coach')}
            onExit={() => setGuidedMode(false)}
          />
        )}

        {tab === 'path' && !guidedMode && (
          <ZeroTo30LView
            modules={modules}
            plans={plans}
            guidedRooms={guidedRooms}
            antiAiCards={antiAiCards}
            progress={progress}
            coachData={coachData}
            totalExamsCount={exams.length}
            totalExercisesCount={totalExercises}
            onSelectPlan={handleSelectPlan}
            onToggleModule={handleToggleModule}
            onStartGuidedPath={handleStartGuidedPath}
            onOpenExerciseKey={handleOpenExerciseKey}
            onOpenPlaybook={handleOpenPlaybook}
            onOpenTutorHub={() => setTab('tutor')}
            onOpenCoachTab={() => setTab('coach')}
            onSyncCoach={setCoachData}
          />
        )}

        {tab === 'coach' && (
          <CoachNotesView
            coachData={coachData}
            progress={progress}
            tutorStatus={tutorStatus}
            models={models}
            selectedModel={selectedModel}
            onSyncCoach={setCoachData}
            onSyncProgress={setProgress}
            onOpenGuidedStep={(stepId) => handleStartGuidedPath(stepId)}
            onOpenExerciseKey={handleOpenExerciseKey}
            onSelectPlan={handleSelectPlan}
          />
        )}

        {tab === 'drill' && (
          <DrillView
            exams={exams}
            progress={progress}
            coachData={coachData}
            tutorStatus={tutorStatus}
            models={models}
            selectedModel={selectedModel}
            onSelectModel={handleSelectModel}
            selectedKey={selectedExerciseKey}
            onSelectKey={setSelectedExerciseKey}
            onSaveExerciseProgress={handleSaveExerciseProgress}
            onSyncProgress={setProgress}
            onSyncCoach={setCoachData}
            onExamGenerated={handleExamGenerated}
            onResolveError={handleResolveError}
            onOpenPlaybook={handleOpenPlaybook}
          />
        )}

        {tab === 'tutor' && (
          <TutorHubView
            tutorStatus={tutorStatus}
            aiSettings={aiSettings}
            models={models}
            selectedModel={selectedModel}
            onSelectModel={handleSelectModel}
            onSaveAiSettings={handleSaveAiSettings}
            onDetectProviders={handleDetectProviders}
            onRefreshModels={refreshModels}
            generatedExams={generatedExams}
            onExamGenerated={handleExamGenerated}
            onDeleteGenerated={handleDeleteGenerated}
            onOpenExerciseKey={handleOpenExerciseKey}
            onStartSimWithExam={handleStartSimWithExam}
            onSyncCoach={setCoachData}
            onSyncProgress={setProgress}
            onOpenGuidedStep={(stepId) => handleStartGuidedPath(stepId)}
          />
        )}

        {tab === 'sim' && (
          <ExamSimulatorView
            exams={exams}
            progress={progress}
            coachData={coachData}
            tutorStatus={tutorStatus}
            models={models}
            selectedModel={selectedModel}
            onSelectModel={handleSelectModel}
            initialExamId={simExamId}
            autoStart={autoStartSim}
            onSaveExerciseProgress={handleSaveExerciseProgress}
            onSyncProgress={setProgress}
            onSyncCoach={setCoachData}
            onRecordSimulation={handleRecordSimulation}
            onUpdateSimulation={handleUpdateSimulation}
            onOpenPlaybook={handleOpenPlaybook}
          />
        )}

        {tab === 'reports' && <ReportReaderView reports={reports} initialSlug={activeReportSlug} />}

        {/* Public Non-Official Disclaimer & Ecosystem Footer */}
        <footer className="mt-10 pt-4 border-t border-slate-200/80 dark:border-[#1E2D45] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <div>
            Progetto studentesco open-source <strong>non ufficiale</strong> (ecosistema{' '}
            <a
              href={UNINA_PORTAL_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[#1D4ED8] dark:text-[#60A5FA] hover:underline font-medium"
            >
              UNINA-INFORMATICA
            </a>
            ), non affiliato né approvato dall&apos;Università degli Studi di Napoli Federico II o dai docenti del corso. Dati salvati solo in locale · zero telemetria.
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={updateChecking}
              onClick={handleManualUpdateCheck}
              className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${updateChecking ? 'animate-spin' : ''}`} />
              <span>v{APP_VERSION} · Aggiornamenti</span>
            </button>
            <button
              type="button"
              onClick={handleExportProgress}
              className="sm:hidden text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
            >
              Esporta Backup
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="sm:hidden text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
            >
              Importa Backup
            </button>
            <a
              href={`${REPO_URL}/blob/main/docs/PRIVACY_POLICY.md`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] inline-flex items-center gap-0.5"
            >
              Privacy <ExternalLink className="w-2.5 h-2.5" />
            </a>
            <a
              href={`${REPO_URL}/issues/new/choose`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] inline-flex items-center gap-0.5"
            >
              Segnalazioni / Rimozione <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </footer>
      </main>

      {/* Mobile & Tablet Portrait Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0D1628]/95 backdrop-blur-md border-t border-slate-200 dark:border-[#1E2D45] pb-safe">
        <div className="grid grid-cols-6 gap-0.5 px-1 py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-[10px] font-semibold cursor-pointer transition-colors ${
                  isActive
                    ? 'text-[#1D4ED8] dark:text-[#60A5FA] bg-blue-50/70 dark:bg-blue-950/60'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full px-0.5">{item.shortLabel}</span>
                {item.badgeWarn && item.badge && (
                  <span className="absolute top-0.5 right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default App;
