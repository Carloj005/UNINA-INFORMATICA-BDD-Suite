import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Wand2,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Play,
  Timer,
  Trash2,
  Cpu,
  ShieldCheck,
  Send,
  RefreshCw,
  Terminal,
  Server,
  KeyRound,
  WifiOff,
  Copy,
  Check,
  MonitorSmartphone,
} from 'lucide-react';
import { renderSafeMarkdown } from '../utils/safeMarkdown';
import { ModelEffortPicker } from './ModelEffortPicker';
import type {
  AiProviderId,
  AiSettings,
  AgyModelInfo,
  CoachData,
  Exam,
  ExerciseType,
  ProgressState,
  TutorChatMessage,
  TutorStatus,
} from '../types';
import { api } from '../api';

interface Props {
  tutorStatus: TutorStatus | null;
  aiSettings: AiSettings;
  models: AgyModelInfo[];
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
  onSaveAiSettings: (patch: Partial<AiSettings>) => Promise<void>;
  onDetectProviders: () => Promise<void>;
  onRefreshModels: () => void;
  generatedExams: Exam[];
  onExamGenerated: (exam: Exam) => void;
  onDeleteGenerated: (examId: string) => void;
  onOpenExerciseKey: (key: string) => void;
  onStartSimWithExam: (examId: string) => void;
  onSyncCoach?: (next: CoachData) => void;
  onSyncProgress?: (next: ProgressState) => void;
  onOpenGuidedStep?: (stepId: string) => void;
}

const GEN_EXERCISE_TYPES: { id: ExerciseType; label: string; desc: string }[] = [
  { id: 'AR', label: 'Ex 1 · Algebra Relazionale', desc: 'Passaggi ←, \\, ℱ, niente ÷' },
  { id: 'SQL', label: 'Ex 2 · SQL + Sandbox Live', desc: 'CREATE VIEW + dataset SQLite' },
  { id: 'VINCOLI', label: 'Ex 3 · Vincoli & Assertion', desc: '4 categorie ufficiali + SQL' },
  { id: 'RISTRUTTURAZIONE', label: 'Ex 4 · Ristrutturazione UML', desc: 'Gerarchie + Diagramma Mermaid' },
  { id: 'TRIGGER', label: 'Ex 5 · Trigger Oracle PL/SQL', desc: 'BEFORE/AFTER + RAISE_APPLICATION_ERROR' },
  { id: 'PLSQL', label: 'Ex 6–7 · Procedura/Funzione', desc: 'Cursori espliciti + formattazione' },
  { id: 'SQL_DINAMICO', label: 'Ex 6–7 · SQL Dinamico', desc: 'INSTR/SUBSTR + SYS_REFCURSOR' },
];

const TOPIC_CHIPS = [
  '',
  'Aeroporto, Voli e Prenotazioni',
  'Palestra, Corsi e Abbonamenti',
  'Piattaforma Streaming Film e Serie',
  'Musei, Mostre e Biglietti',
  'Car Sharing Urbano',
  'Clinica Veterinaria e Visite',
];

const QUICK_QUESTIONS = [
  'Spiegami da zero il pattern "TUTTI" in Algebra Relazionale senza usare la divisione ÷',
  'Come distinguo al volo i 4 tipi di vincoli nell\'Esercizio 3 (Dominio, Ennupla, Intra, Inter)?',
  'Quando devo usare Strategia 1, 2 o 3 sulle gerarchie UML e quali vincoli scrivere?',
  'Qual è la differenza tra BEFORE e AFTER nei trigger Oracle e quando uso :NEW?',
  'Spiegami passo passo il loop INSTR/SUBSTR + SYS_REFCURSOR per l\'SQL Dinamico',
];

export const TutorHubView: React.FC<Props> = ({
  tutorStatus,
  aiSettings,
  models,
  selectedModel,
  onSelectModel,
  onSaveAiSettings,
  onDetectProviders,
  onRefreshModels,
  generatedExams,
  onExamGenerated,
  onDeleteGenerated,
  onOpenExerciseKey,
  onStartSimWithExam,
  onSyncCoach,
  onSyncProgress,
  onOpenGuidedStep,
}) => {
  // Provider configuration form
  const [detecting, setDetecting] = useState(false);
  const [customModelInput, setCustomModelInput] = useState('');
  const [ollamaUrlDraft, setOllamaUrlDraft] = useState(aiSettings.ollamaUrl);
  const [lmstudioUrlDraft, setLmstudioUrlDraft] = useState(aiSettings.lmstudioUrl);
  const [geminiKeyDraft, setGeminiKeyDraft] = useState(aiSettings.geminiApiKey);
  const [openaiUrlDraft, setOpenaiUrlDraft] = useState(aiSettings.openaiBaseUrl);
  const [openaiKeyDraft, setOpenaiKeyDraft] = useState(aiSettings.openaiApiKey);
  const [configSavedNotice, setConfigSavedNotice] = useState(false);

  // Generator state
  const [genKind, setGenKind] = useState<'exercise' | 'exam'>('exercise');
  const [genType, setGenType] = useState<ExerciseType>('SQL');
  const [genFormat, setGenFormat] = useState<'COMPLETO_2_5H' | 'SDOPPIATO_4H' | 'SOLO_PRIMA' | 'SOLO_SECONDA'>('COMPLETO_2_5H');
  const [genDifficulty, setGenDifficulty] = useState<'base' | 'esame' | '30L'>('esame');
  const [genTopic, setGenTopic] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [genFallbackPrompt, setGenFallbackPrompt] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [lastGeneratedInfo, setLastGeneratedInfo] = useState<{ model: string; elapsedSec: string; sandbox: boolean } | null>(null);

  // Direct Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<TutorChatMessage[]>([]);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOllamaUrlDraft(aiSettings.ollamaUrl);
    setLmstudioUrlDraft(aiSettings.lmstudioUrl);
    setGeminiKeyDraft(aiSettings.geminiApiKey);
    setOpenaiUrlDraft(aiSettings.openaiBaseUrl);
    setOpenaiKeyDraft(aiSettings.openaiApiKey);
  }, [aiSettings]);

  useEffect(() => {
    api
      .getGlobalTutorMemory()
      .then((res) => setChatHistory(res.globalChat || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (chatHistory.length > 0 || chatLoading) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [chatHistory.length, chatLoading]);

  const handleSelectProvider = async (providerId: AiProviderId) => {
    setDetecting(true);
    try {
      await onSaveAiSettings({ provider: providerId });
    } finally {
      setDetecting(false);
    }
  };

  const handleSaveProviderConfig = async () => {
    setDetecting(true);
    try {
      await onSaveAiSettings({
        ollamaUrl: ollamaUrlDraft.trim() || 'http://127.0.0.1:11434',
        lmstudioUrl: lmstudioUrlDraft.trim() || 'http://127.0.0.1:1234/v1',
        geminiApiKey: geminiKeyDraft.trim(),
        openaiBaseUrl: openaiUrlDraft.trim() || 'https://api.openai.com/v1',
        openaiApiKey: openaiKeyDraft.trim(),
      });
      setConfigSavedNotice(true);
      setTimeout(() => setConfigSavedNotice(false), 2500);
    } finally {
      setDetecting(false);
    }
  };

  const handleRunDetect = async () => {
    setDetecting(true);
    try {
      await onDetectProviders();
    } finally {
      setDetecting(false);
    }
  };

  const handleClearGlobalChat = async () => {
    try {
      await api.clearGlobalTutorMemory();
      setChatHistory([]);
    } catch {
      setChatHistory([]);
    }
  };

  const activeModelObj = models.find((m) => m.id === selectedModel) || models[0];
  const activeModelLabel =
    aiSettings.provider === 'offline'
      ? 'Offline (Solo Prompt)'
      : activeModelObj?.label || selectedModel || tutorStatus?.defaultModelLabel || 'Default';

  const handleGenerate = async () => {
    setGenerating(true);
    setGenError(null);
    setGenFallbackPrompt(null);
    setLastGeneratedInfo(null);
    try {
      const res = await api.generateExamOrExercise({
        kind: genKind,
        exerciseType: genKind === 'exercise' ? genType : undefined,
        format: genKind === 'exam' ? genFormat : undefined,
        difficulty: genDifficulty,
        topic: genTopic,
        model: selectedModel,
      });
      if (res.ok && res.exam) {
        onExamGenerated(res.exam);
        setLastGeneratedInfo({
          model: res.modelUsed?.label || activeModelLabel,
          elapsedSec: res.elapsedMs ? (res.elapsedMs / 1000).toFixed(1) : '?',
          sandbox: Boolean(res.sandboxVerified),
        });
      } else {
        setGenError(res.error || 'Errore durante la generazione.');
        if (res.copyablePrompt) setGenFallbackPrompt(res.copyablePrompt);
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Errore durante la generazione.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyFallbackPrompt = async () => {
    if (!genFallbackPrompt) return;
    try {
      await navigator.clipboard.writeText(genFallbackPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2500);
    } catch {
      /* ignore */
    }
  };

  const handleAskChat = async (questionOverride?: string) => {
    const q = (questionOverride ?? chatInput).trim();
    if (!q || chatLoading) return;
    setChatInput('');
    setChatError(null);
    const tmpId = `tmp-${Date.now()}`;
    setChatHistory((prev) => [...prev, { id: tmpId, role: 'user', text: q }]);
    setChatLoading(true);
    try {
      const res = await api.reviewWithTutor({
        userAnswer: '',
        mode: 'ask',
        question: q,
        model: selectedModel,
      });
      if (res.coachData && onSyncCoach) onSyncCoach(res.coachData);
      if (res.progress && onSyncProgress) onSyncProgress(res.progress);
      if (res.generatedExam) onExamGenerated(res.generatedExam);
      if (res.navigateToStep && onOpenGuidedStep) onOpenGuidedStep(res.navigateToStep.stepId);
      if (res.globalChat) {
        setChatHistory(res.globalChat);
      } else if (res.ok && res.response) {
        setChatHistory((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: res.response!,
            modelLabel: res.modelUsed?.label || activeModelLabel,
            elapsedSec: res.elapsedMs ? (res.elapsedMs / 1000).toFixed(1) : undefined,
          },
        ]);
      } else {
        setChatHistory((prev) => prev.filter((m) => m.id !== tmpId));
        setChatError(res.error || 'Seleziona un provider AI attivo qui sopra o usa la modalità offline.');
      }
    } catch (err) {
      setChatHistory((prev) => prev.filter((m) => m.id !== tmpId));
      setChatError(err instanceof Error ? err.message : 'Errore chiamata Tutor AI.');
    } finally {
      setChatLoading(false);
    }
  };

  const providers = tutorStatus?.providers || [];
  const cliProviders = providers.filter((p) => p.category === 'cli');
  const localServers = providers.filter((p) => p.category === 'local_server');
  const byokProviders = providers.filter((p) => p.category === 'byok_cloud');
  const isDesktop = tutorStatus?.runtime === 'desktop';

  return (
    <div className="space-y-6">
      {/* Multi-Agent & 100% Local AI Provider Switcher */}
      <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-[#1E2D45] rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
              <Sparkles className="w-4 h-4" />
              Tutor AI Multi-Agente &amp; 100% Locale · Opzionale (Syllabus Chiuso)
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Collega l&apos;AI che Preferisci — Oppure Studia 100% Offline
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Tutti i compilatori (AR, SQLite WASM, Vincoli, PL/SQL) e il Linter Anti-AI funzionano sempre offline. Se vuoi anche il Tutor/Generatore AI, scegli un agente CLI sul tuo PC (Antigravity, Claude Code, Codex, OpenCode, Gemini CLI), un LLM 100% locale (Ollama / LM Studio) o una tua chiave API personale (BYOK).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border ${
                tutorStatus?.available
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-[#F7EFE5] dark:bg-[#261C11] text-[#85571C] dark:text-[#D9AE70] border-[#85571C]/25 dark:border-[#D9AE70]/30'
              }`}
            >
              {tutorStatus?.available ? <CheckCircle2 className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {tutorStatus?.available ? tutorStatus.activeProviderLabel : 'Modalità Offline Attiva'}
            </span>
            <button
              type="button"
              onClick={handleRunDetect}
              disabled={detecting}
              className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-[#1A2840] hover:bg-slate-200 dark:hover:bg-[#243656] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#293B5C] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${detecting ? 'animate-spin' : ''}`} />
              Rileva agenti &amp; server locali
            </button>
          </div>
        </div>

        {/* Web/PWA Notice */}
        {!isDesktop && (
          <div className="p-3 rounded-xl bg-blue-50/80 dark:bg-[#14233D] border border-blue-200 dark:border-[#293B5C] text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
            <MonitorSmartphone className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" />
            <div>
              <strong>Stai usando la Web App / PWA:</strong> la Modalità Offline (compilatori + <em>Copia Prompt Grounded</em>) e le chiavi <strong>BYOK</strong> funzionano subito anche su smartphone/tablet. Per rilevare e invocare direttamente gli agenti CLI locali (<code>agy</code>, <code>claude</code>, <code>codex</code>, <code>opencode</code>, <code>gemini</code>) o Ollama senza CORS, scarica l&apos;app Desktop (Windows, macOS, Linux) dalle GitHub Releases.
            </div>
          </div>
        )}

        {/* Provider Cards Grid */}
        <div className="space-y-3">
          {/* 1. Offline Mode Card */}
          <button
            type="button"
            onClick={() => handleSelectProvider('offline')}
            className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
              aiSettings.provider === 'offline'
                ? 'border-[#1D4ED8] dark:border-[#60A5FA] bg-blue-50/60 dark:bg-[#162745] ring-1 ring-[#1D4ED8] dark:ring-[#60A5FA]'
                : 'border-slate-200 dark:border-[#1E2D45] bg-slate-50/60 dark:bg-[#0B1322] hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <WifiOff className="w-4 h-4 text-[#85571C] dark:text-[#D9AE70] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Modalità 100% Offline (Predefinita — Zero Account, Zero API Key)
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Compilatori locali SQLite WASM / AR / Vincoli / PL/SQL + pulsante &quot;Copia Prompt Grounded&quot; compatibile con qualsiasi chat AI esterna.
                </div>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 shrink-0">
              Sempre pronto
            </span>
          </button>

          {/* 2. Desktop Coding Agent CLIs */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Terminal className="w-3.5 h-3.5" />
              Agenti CLI Locali (App Desktop Win / macOS / Linux)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {cliProviders.map((p) => {
                const selected = aiSettings.provider === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectProvider(p.id)}
                    className={`text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer space-y-1 ${
                      selected
                        ? 'border-[#1D4ED8] dark:border-[#60A5FA] bg-blue-50/60 dark:bg-[#162745] ring-1 ring-[#1D4ED8] dark:ring-[#60A5FA]'
                        : 'border-slate-200 dark:border-[#1E2D45] bg-slate-50/50 dark:bg-[#0B1322] hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-slate-900 dark:text-slate-100 truncate">{p.id}</span>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          p.available ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-600'
                        }`}
                      />
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2">{p.detail}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Local Offline LLM Servers + BYOK Cloud */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Server className="w-3.5 h-3.5" />
                LLM 100% Locali Offline (Zero Cloud)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {localServers.map((p) => {
                  const selected = aiSettings.provider === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectProvider(p.id)}
                      className={`text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer space-y-1 ${
                        selected
                          ? 'border-[#1D4ED8] dark:border-[#60A5FA] bg-blue-50/60 dark:bg-[#162745] ring-1 ring-[#1D4ED8] dark:ring-[#60A5FA]'
                          : 'border-slate-200 dark:border-[#1E2D45] bg-slate-50/50 dark:bg-[#0B1322]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-slate-900 dark:text-slate-100 truncate">{p.label}</span>
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            p.available ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-600'
                          }`}
                        />
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2">{p.detail}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <KeyRound className="w-3.5 h-3.5" />
                BYOK Cloud Opzionale (Funziona anche su Web / Android)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {byokProviders.map((p) => {
                  const selected = aiSettings.provider === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectProvider(p.id)}
                      className={`text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer space-y-1 ${
                        selected
                          ? 'border-[#1D4ED8] dark:border-[#60A5FA] bg-blue-50/60 dark:bg-[#162745] ring-1 ring-[#1D4ED8] dark:ring-[#60A5FA]'
                          : 'border-slate-200 dark:border-[#1E2D45] bg-slate-50/50 dark:bg-[#0B1322]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-slate-900 dark:text-slate-100 truncate">{p.label}</span>
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            p.available ? 'bg-emerald-500' : 'bg-amber-400'
                          }`}
                        />
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2">{p.detail}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Provider-Specific Local Endpoint / API Key Config */}
          {['ollama', 'lmstudio', 'gemini_api', 'openai_compatible'].includes(aiSettings.provider) && (
            <div className="bg-slate-50 dark:bg-[#0B1322] border border-slate-200 dark:border-[#1E2D45] rounded-xl p-3.5 space-y-2.5">
              {aiSettings.provider === 'ollama' && (
                <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                    Endpoint Ollama:
                  </label>
                  <input
                    type="url"
                    value={ollamaUrlDraft}
                    onChange={(e) => setOllamaUrlDraft(e.target.value)}
                    placeholder="http://127.0.0.1:11434"
                    className="flex-1 text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C30] text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleSaveProviderConfig}
                    className="px-3 py-1.5 rounded-lg bg-[#0F2C59] dark:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                  >
                    Salva &amp; Testa
                  </button>
                </div>
              )}

              {aiSettings.provider === 'lmstudio' && (
                <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                    Endpoint LM Studio / llama.cpp:
                  </label>
                  <input
                    type="url"
                    value={lmstudioUrlDraft}
                    onChange={(e) => setLmstudioUrlDraft(e.target.value)}
                    placeholder="http://127.0.0.1:1234/v1"
                    className="flex-1 text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C30] text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleSaveProviderConfig}
                    className="px-3 py-1.5 rounded-lg bg-[#0F2C59] dark:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                  >
                    Salva &amp; Testa
                  </button>
                </div>
              )}

              {aiSettings.provider === 'gemini_api' && (
                <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                    Gemini API Key (salvata solo sul tuo dispositivo):
                  </label>
                  <input
                    type="password"
                    value={geminiKeyDraft}
                    onChange={(e) => setGeminiKeyDraft(e.target.value)}
                    placeholder="AIza..."
                    className="flex-1 text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C30] text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleSaveProviderConfig}
                    className="px-3 py-1.5 rounded-lg bg-[#0F2C59] dark:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                  >
                    Salva Chiave
                  </button>
                </div>
              )}

              {aiSettings.provider === 'openai_compatible' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="url"
                    value={openaiUrlDraft}
                    onChange={(e) => setOpenaiUrlDraft(e.target.value)}
                    placeholder="https://api.openai.com/v1"
                    className="text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C30] text-slate-900 dark:text-slate-100"
                  />
                  <input
                    type="password"
                    value={openaiKeyDraft}
                    onChange={(e) => setOpenaiKeyDraft(e.target.value)}
                    placeholder="sk-..."
                    className="text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C30] text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleSaveProviderConfig}
                    className="px-3 py-1.5 rounded-lg bg-[#0F2C59] dark:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                  >
                    Salva Endpoint &amp; Chiave
                  </button>
                </div>
              )}

              {configSavedNotice && (
                <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  ✓ Configurazione salvata solo in locale!
                </div>
              )}
            </div>
          )}

          {/* Active Model & Effort Picker + Custom Model Override */}
          {aiSettings.provider !== 'offline' && (
            <div className="bg-slate-50 dark:bg-[#0B1322] border border-slate-200 dark:border-[#1E2D45] rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 shrink-0">
                  <Cpu className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                  <span>Modello attivo ({aiSettings.provider}):</span>
                </div>
                <ModelEffortPicker
                  models={models}
                  selectedModel={selectedModel}
                  onSelectModel={onSelectModel}
                  variant="bar"
                  onRefresh={onRefreshModels}
                />
              </div>
              {aiSettings.provider !== 'agy' && (
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-[#1E2D45]">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Oppure specifica un ID modello personalizzato:
                  </span>
                  <input
                    type="text"
                    value={customModelInput}
                    onChange={(e) => setCustomModelInput(e.target.value)}
                    placeholder="es. qwen2.5-coder:14b, anthropic/claude-sonnet-4-5..."
                    className="flex-1 min-w-44 text-xs font-mono px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C30] text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    disabled={!customModelInput.trim()}
                    onClick={() => {
                      onSelectModel(customModelInput.trim());
                      setCustomModelInput('');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-[#1E2D45] text-slate-800 dark:text-slate-200 text-xs font-semibold cursor-pointer disabled:opacity-40"
                  >
                    Applica
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Generator + Direct Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* AI Exam & Exercise Generator */}
        <div className="lg:col-span-7 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-[#1E2D45] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
              <Wand2 className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>Generatore AI di Esercizi &amp; Prove d&apos;Esame</span>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Calibrato 2022–2026
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-[#0B1322] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setGenKind('exercise')}
              className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                genKind === 'exercise'
                  ? 'bg-white dark:bg-[#1A2840] text-[#0F2C59] dark:text-[#60A5FA] shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Singolo Esercizio Mirato
            </button>
            <button
              type="button"
              onClick={() => setGenKind('exam')}
              className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                genKind === 'exam'
                  ? 'bg-white dark:bg-[#1A2840] text-[#0F2C59] dark:text-[#60A5FA] shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Prova d&apos;Esame Completa
            </button>
          </div>

          {genKind === 'exercise' ? (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Tipologia di esercizio:</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {GEN_EXERCISE_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setGenType(t.id)}
                    className={`text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                      genType === t.id
                        ? 'border-[#1D4ED8] dark:border-[#60A5FA] bg-blue-50/70 dark:bg-[#162745]'
                        : 'border-slate-200 dark:border-[#1E2D45] bg-slate-50/50 dark:bg-[#0B1322] hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-slate-900 dark:text-slate-100">{t.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Formato della prova d&apos;esame:</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: 'COMPLETO_2_5H', label: 'Appello Completo 2,5 ore', desc: '6 esercizi (AR, SQL, Vincoli, UML, Trigger, SQL Dinamico)' },
                  { id: 'SDOPPIATO_4H', label: 'Appello Sdoppiato 4 ore', desc: '7 esercizi (stile Giugno 2026: 1ª + 2ª Parte complete)' },
                  { id: 'SOLO_PRIMA', label: 'Solo Prima Parte (2 ore)', desc: '4 esercizi (AR, SQL, Vincoli, Ristrutturazione UML)' },
                  { id: 'SOLO_SECONDA', label: 'Solo Seconda Parte (2 ore)', desc: '3 esercizi (Trigger, PL/SQL Cursore, SQL Dinamico)' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setGenFormat(f.id as typeof genFormat)}
                    className={`text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                      genFormat === f.id
                        ? 'border-[#1D4ED8] dark:border-[#60A5FA] bg-blue-50/70 dark:bg-[#162745]'
                        : 'border-slate-200 dark:border-[#1E2D45] bg-slate-50/50 dark:bg-[#0B1322]'
                    }`}
                  >
                    <div className="font-bold text-slate-900 dark:text-slate-100">{f.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{f.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Livello di difficoltà:</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'base', label: 'Base / Drill' },
                { id: 'esame', label: 'Esame Reale UNINA' },
                { id: '30L', label: '30 e Lode (Hard)' },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setGenDifficulty(d.id as typeof genDifficulty)}
                  className={`py-2 px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    genDifficulty === d.id
                      ? 'bg-[#0F2C59] dark:bg-[#1D4ED8] text-white border-transparent'
                      : 'bg-slate-50 dark:bg-[#0B1322] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Dominio / Tema (lascia vuoto per scelta casuale):
            </label>
            <input
              type="text"
              value={genTopic}
              onChange={(e) => setGenTopic(e.target.value)}
              placeholder="Es. Aeroporto e Voli, Gestione Palestra, Cinema Multisala..."
              className="w-full text-xs px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1322] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/40"
            />
            <div className="flex flex-wrap gap-1.5">
              {TOPIC_CHIPS.map((t) => (
                <button
                  key={t || 'random'}
                  type="button"
                  onClick={() => setGenTopic(t)}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium border cursor-pointer ${
                    genTopic === t
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-slate-100 dark:bg-[#1A2840] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#293B5C]'
                  }`}
                >
                  {t || 'Dominio casuale'}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={handleGenerate}
            className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-[#0F2C59] hover:bg-[#143468] dark:bg-[#1D4ED8] dark:hover:bg-[#2563EB] text-white flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generazione in corso con {activeModelLabel}...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>
                  {aiSettings.provider === 'offline'
                    ? `Prepara Prompt Generatore (${genKind === 'exam' ? 'Prova' : 'Esercizio'})`
                    : `Genera ${genKind === 'exam' ? 'Prova Completa' : 'Esercizio'} con ${activeModelLabel}`}
                </span>
              </>
            )}
          </button>

          {lastGeneratedInfo && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Creata in {lastGeneratedInfo.elapsedSec}s con <strong>{lastGeneratedInfo.model}</strong>
                {lastGeneratedInfo.sandbox ? ' · Sandbox SQLite WASM testata e verificata!' : ''} — Salvata qui sotto!
              </span>
            </div>
          )}

          {genError && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{genError}</span>
              </div>
              {genFallbackPrompt && (
                <button
                  type="button"
                  onClick={handleCopyFallbackPrompt}
                  className="px-3 py-1.5 rounded-lg bg-[#0F2C59] dark:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedPrompt ? 'Prompt copiato negli appunti!' : 'Copia Prompt Grounded (incolla in qualsiasi AI)'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Direct Chat with Tutor */}
        <div className="lg:col-span-5 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-[#1E2D45] rounded-2xl p-5 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
              <MessageSquare className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>Chat Diretta Tutor</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-44">
                {activeModelLabel}
              </span>
              {chatHistory.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearGlobalChat}
                  title="Pulisci cronologia chat diretta"
                  className="p-1 rounded text-slate-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_QUESTIONS.map((q, i) => (
              <button
                key={i}
                type="button"
                disabled={chatLoading}
                onClick={() => handleAskChat(q)}
                className="text-left text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#1A2840] hover:bg-blue-50 dark:hover:bg-[#1F3457] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#293B5C] cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="min-h-56 max-h-96 overflow-y-auto space-y-3 bg-slate-50 dark:bg-[#0A111F] border border-slate-200 dark:border-[#1E2D45] rounded-xl p-3">
            {chatHistory.length === 0 ? (
              <div className="text-xs text-slate-500 dark:text-slate-400 text-center py-12">
                Fai una domanda su Basi di Dati I (syllabus chiuso UNINA) oppure seleziona una domanda rapida qui sopra.
              </div>
            ) : (
              chatHistory.map((m, idx) => (
                <div
                  key={m.id || idx}
                  className={`rounded-xl p-3 text-xs ${
                    m.role === 'user'
                      ? 'bg-[#0F2C59] dark:bg-[#1D4ED8] text-white ml-6'
                      : 'bg-white dark:bg-[#16233A] border border-slate-200 dark:border-[#293B5C] mr-2'
                  }`}
                >
                  {m.role === 'assistant' && m.modelLabel && (
                    <div className="text-[10px] font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mb-1 flex items-center justify-between">
                      <span>Tutor BDD · {m.modelLabel}</span>
                      {m.elapsedSec && <span>{m.elapsedSec}s</span>}
                    </div>
                  )}
                  {m.role === 'user' ? (
                    <p className="leading-relaxed">{m.text}</p>
                  ) : (
                    <>
                      <div
                        className="prose-bdd text-xs"
                        dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(m.text) }}
                      />
                      {m.actions && m.actions.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-[#293B5C] flex flex-wrap gap-1">
                          {m.actions.map((a, aIdx) => (
                            <span
                              key={aIdx}
                              title={a.detail}
                              className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200"
                            >
                              ⚡ {a.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))
            )}
            {chatLoading && (
              <div className="flex items-center gap-2 text-xs text-[#1D4ED8] dark:text-[#60A5FA] p-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Risposta in generazione con {activeModelLabel}...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {chatError && (
            <div className="text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-2.5">
              {chatError}
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAskChat();
              }}
              placeholder="Scrivi una domanda per il Tutor BDD..."
              className="flex-1 text-xs px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1322] text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              disabled={chatLoading || !chatInput.trim()}
              onClick={() => handleAskChat()}
              className="px-3.5 py-2.5 rounded-lg bg-[#0F2C59] dark:bg-[#1D4ED8] hover:bg-[#143468] dark:hover:bg-[#2563EB] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
              Invia
            </button>
          </div>
        </div>
      </div>

      {/* Saved AI-Generated Exams & Exercises Library */}
      <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-[#1E2D45] rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>Le Tue Prove &amp; Esercizi Generati dall&apos;AI ({generatedExams.length})</span>
          </div>
        </div>

        {generatedExams.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
            Non hai ancora generato prove o esercizi personalizzati. Ogni traccia creata viene salvata localmente e resa subito disponibile anche nel Drill e nel Simulatore Cronometrato.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {generatedExams.map((ex) => (
              <div
                key={ex.id}
                className="border border-slate-200 dark:border-[#1E2D45] bg-slate-50 dark:bg-[#0B1322] rounded-xl p-4 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-[#0F2C59] dark:text-[#60A5FA] border border-blue-200 dark:border-blue-800">
                      {ex.generatedKind === 'exam' ? `Prova (${ex.exercises.length} es.)` : `Esercizio ${ex.exercises[0]?.type}`}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      Modello: {ex.generatedModelLabel || ex.generatedModelId}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{ex.title}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{ex.domainSummary}</p>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {ex.sandboxVerified && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                        ✓ Sandbox SQL Verificata
                      </span>
                    )}
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200/80 dark:bg-[#1A2840] text-slate-700 dark:text-slate-300">
                      {ex.schema.length} tabelle · {ex.exercises.reduce((s, e) => s + e.points, 0)} pt
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-[#1E2D45]">
                  <button
                    type="button"
                    onClick={() => onOpenExerciseKey(`${ex.id}:${ex.exercises[0]?.id}`)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0F2C59] dark:bg-[#1D4ED8] hover:bg-[#143468] dark:hover:bg-[#2563EB] text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Apri nel Drill
                  </button>
                  {ex.exercises.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onStartSimWithExam(ex.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Timer className="w-3.5 h-3.5" />
                      Simula a tempo
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteGenerated(ex.id)}
                    className="ml-auto p-1.5 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                    title="Elimina prova generata"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
