import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  StickyNote,
  Target,
  ShieldAlert,
  Shield,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Edit3,
  Pin,
  ArrowRight,
  Loader2,
  Zap,
  Award,
  Search,
  Save,
  X,
} from 'lucide-react';
import { renderSafeMarkdown } from '../utils/safeMarkdown';
import { api } from '../api';
import type {
  AgyModelInfo,
  CoachData,
  CoachNote,
  ProgressState,
  TutorExecutedAction,
  TutorStatus,
} from '../types';

interface Props {
  coachData: CoachData;
  progress: ProgressState;
  tutorStatus: TutorStatus | null;
  models: AgyModelInfo[];
  selectedModel: string;
  onSyncCoach: (next: CoachData) => void;
  onSyncProgress: (next: ProgressState) => void;
  onOpenGuidedStep: (stepId: string) => void;
  onOpenExerciseKey: (key: string) => void;
  onSelectPlan: (planId: '7d' | '14d' | '30d') => void;
}

const TOPICS = [
  { id: 'ALL', label: 'Tutti' },
  { id: 'AR', label: 'Algebra Rel.' },
  { id: 'SQL', label: 'SQL' },
  { id: 'VINCOLI', label: 'Vincoli' },
  { id: 'RISTRUTTURAZIONE', label: 'UML / Logico' },
  { id: 'TRIGGER', label: 'Trigger' },
  { id: 'PLSQL', label: 'PL/SQL' },
  { id: 'SQL_DINAMICO', label: 'SQL Dinamico' },
  { id: 'GENERALE', label: 'Generale' },
];

const PRIORITY_BADGE: Record<'alta' | 'media' | 'bassa', string> = {
  alta: 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800',
  media: 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800',
  bassa: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700',
};

export const CoachNotesView: React.FC<Props> = ({
  coachData,
  progress,
  tutorStatus,
  models,
  selectedModel,
  onSyncCoach,
  onSyncProgress,
  onOpenGuidedStep,
  onOpenExerciseKey,
  onSelectPlan,
}) => {
  const [subTab, setSubTab] = useState<'missions' | 'notes' | 'audit'>('missions');

  // Coach AI Briefing state
  const [coachPrompt, setCoachPrompt] = useState('');
  const [briefingLoading, setBriefingLoading] = useState(false);
  const [briefingText, setBriefingText] = useState<string | null>(null);
  const [briefingActions, setBriefingActions] = useState<TutorExecutedAction[]>([]);
  const [briefingError, setBriefingError] = useState<string | null>(null);

  // Notes filter + editor state
  const [topicFilter, setTopicFilter] = useState('ALL');
  const [noteSearch, setNoteSearch] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteTopic, setNoteTopic] = useState('AR');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [notePinned, setNotePinned] = useState(false);

  // New student mission state
  const [newMissionTitle, setNewMissionTitle] = useState('');
  const [newMissionTopic, setNewMissionTopic] = useState('AR');
  const [newMissionPriority, setNewMissionPriority] = useState<'alta' | 'media' | 'bassa'>('alta');
  const [actionError, setActionError] = useState<string | null>(null);

  const activeModelObj = models.find((m) => m.id === selectedModel) || models[0];
  const activeModelLabel = activeModelObj?.label || selectedModel || tutorStatus?.defaultModelLabel || 'Offline';

  const openMissions = coachData.missions.filter((m) => !m.done);
  const doneMissions = coachData.missions.filter((m) => m.done);
  const openErrors = progress.errorLog.filter((e) => !e.resolved);

  const filteredNotes = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    return [...coachData.notes]
      .filter((n) => {
        if (topicFilter !== 'ALL' && n.topic !== topicFilter) return false;
        if (q && !`${n.title} ${n.content} ${n.topic}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return (b.updatedAt || '').localeCompare(a.updatedAt || '');
      });
  }, [coachData.notes, topicFilter, noteSearch]);

  const exerciseAuditList = useMemo(() => {
    return Object.entries(progress.exercises || {})
      .map(([key, ex]) => ({ key, ...ex }))
      .filter((x) => (x.compilerAttempts || 0) > 0 || (x.aiRequests || 0) > 0 || x.status !== 'todo')
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  }, [progress.exercises]);

  const handleRunCoachBriefing = async () => {
    if (briefingLoading) return;
    setBriefingLoading(true);
    setBriefingError(null);
    try {
      const res = await api.reviewWithTutor({
        userAnswer: '',
        mode: 'coach_plan',
        question:
          coachPrompt.trim() ||
          'Analizza i miei progressi, errori aperti e watermark AI: aggiorna le Missioni di Oggi, le priorità delle stanze e aggiungi gli appunti chiave che devo memorizzare prima dell esame.',
        model: selectedModel,
      });
      if (res.coachData) onSyncCoach(res.coachData);
      if (res.progress) onSyncProgress(res.progress);
      if (res.ok && res.response) {
        setBriefingText(res.response);
        setBriefingActions(res.executedActions || []);
        setCoachPrompt('');
      } else {
        setBriefingError(res.error || 'Coach AI non disponibile.');
      }
    } catch (err) {
      setBriefingError(err instanceof Error ? err.message : 'Errore chiamata Coach AI.');
    } finally {
      setBriefingLoading(false);
    }
  };

  const openNewNoteForm = () => {
    setEditingNoteId(null);
    setNoteTopic(topicFilter === 'ALL' ? 'AR' : topicFilter);
    setNoteTitle('');
    setNoteContent('');
    setNotePinned(false);
    setShowNoteForm(true);
  };

  const startEditNote = (n: CoachNote) => {
    setEditingNoteId(n.id);
    setNoteTopic(n.topic);
    setNoteTitle(n.title);
    setNoteContent(n.content);
    setNotePinned(n.pinned);
    setShowNoteForm(true);
  };

  const handleSaveNote = async () => {
    if (!noteTitle.trim() && !noteContent.trim()) return;
    setActionError(null);
    try {
      const res = await api.saveCoachNote({
        id: editingNoteId,
        topic: noteTopic,
        title: noteTitle.trim() || `Appunto ${noteTopic}`,
        content: noteContent.trim(),
        pinned: notePinned,
      });
      if (res.coachData) onSyncCoach(res.coachData);
      setShowNoteForm(false);
      setEditingNoteId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Errore salvataggio appunto.');
    }
  };

  const handleTogglePinNote = async (n: CoachNote) => {
    setActionError(null);
    try {
      const res = await api.saveCoachNote({
        id: n.id,
        topic: n.topic,
        title: n.title,
        content: n.content,
        pinned: !n.pinned,
      });
      if (res.coachData) onSyncCoach(res.coachData);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Errore aggiornamento appunto.');
    }
  };

  const handleDeleteNote = async (id: string) => {
    setActionError(null);
    try {
      const res = await api.deleteCoachNote(id);
      if (res.coachData) onSyncCoach(res.coachData);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Errore eliminazione appunto.');
    }
  };

  const handleAddMission = async () => {
    if (!newMissionTitle.trim()) return;
    setActionError(null);
    try {
      const res = await api.saveCoachMission({
        title: newMissionTitle.trim(),
        topic: newMissionTopic,
        priority: newMissionPriority,
      });
      if (res.coachData) onSyncCoach(res.coachData);
      setNewMissionTitle('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Errore creazione missione.');
    }
  };

  const handleToggleMission = async (id: string, done: boolean) => {
    setActionError(null);
    try {
      const res = await api.toggleCoachMission(id, done);
      if (res.coachData) onSyncCoach(res.coachData);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Errore aggiornamento missione.');
    }
  };

  const handleDeleteMission = async (id: string) => {
    setActionError(null);
    try {
      const res = await api.deleteCoachMission(id);
      if (res.coachData) onSyncCoach(res.coachData);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Errore eliminazione missione.');
    }
  };

  const handleResolveError = async (id: string) => {
    setActionError(null);
    try {
      const res = await api.resolveCoachError(id);
      if (res.progress) onSyncProgress(res.progress);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Errore chiusura errore.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Personal Coach Command Header */}
      <div className="bg-gradient-to-br from-[#13294D] via-[#1B3A6B] to-[#231942] border border-purple-400/25 text-white rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
              <Sparkles className="w-4 h-4" />
              Personal Coach 30L · Appunti, Missioni &amp; Audit Autonomia
            </div>
            <h1 className="text-xl font-extrabold tracking-tight">
              {coachData.coachSummary?.headline ||
                'Il Tutor AI analizza i tuoi tentativi, scrive appunti mirati e gestisce le tue Missioni di Oggi'}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
              Ogni volta che interagisci col Tutor negli esercizi o premi il pulsante qui sotto, il Coach salva automaticamente trucchi personali, registra/chiude errori e aggiorna le priorità del percorso.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 font-bold">
              {openMissions.length} missioni aperte
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 font-bold">
              {coachData.notes.length} appunti
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 font-bold">
              {openErrors.length} errori aperti
            </span>
            {coachData.coachSummary?.recommendedPlan && (
              <button
                type="button"
                onClick={() => onSelectPlan(coachData.coachSummary.recommendedPlan!)}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 font-bold cursor-pointer"
              >
                Piano consigliato: {coachData.coachSummary.recommendedPlan}
              </button>
            )}
          </div>
        </div>

        {/* One-Click Automatic Coach Planning Input */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={coachPrompt}
            onChange={(e) => setCoachPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !briefingLoading) handleRunCoachBriefing();
            }}
            placeholder="Es. Ho 2 ore oggi e sbaglio sempre Self-Join e Vincoli: organizza le mie missioni e scrivi 2 appunti chiave..."
            className="flex-1 min-w-0 text-xs px-3.5 py-2.5 rounded-xl bg-black/25 border border-white/20 text-white placeholder:text-sky-200/60 focus:outline-none focus:ring-2 focus:ring-purple-400/60"
          />
          <button
            type="button"
            disabled={briefingLoading || !tutorStatus?.available}
            onClick={handleRunCoachBriefing}
            className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-purple-500 to-sky-500 hover:from-purple-400 hover:to-sky-400 text-white inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer shrink-0 disabled:opacity-50"
          >
            {briefingLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analizzo con {activeModelLabel}...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Aggiorna Missioni &amp; Appunti col Coach AI</span>
              </>
            )}
          </button>
        </div>

        {briefingError && (
          <div className="text-xs bg-red-950/60 border border-red-500/50 text-red-200 rounded-lg px-3 py-2">
            {briefingError}
          </div>
        )}

        {briefingText && (
          <div className="bg-black/30 border border-white/15 rounded-xl p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2 text-purple-200 font-bold">
              <span>Briefing Coach ({activeModelLabel})</span>
              <button
                type="button"
                onClick={() => setBriefingText(null)}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              className="prose-bdd text-xs text-slate-100 [&_p]:text-slate-100 [&_li]:text-slate-100 [&_strong]:text-white [&_h3]:text-sky-300"
              dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(briefingText) }}
            />
            {briefingActions.length > 0 && (
              <div className="pt-2 border-t border-white/15 flex flex-wrap gap-1.5">
                {briefingActions.map((a, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-purple-500/25 border border-purple-400/40 text-purple-100 text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <Zap className="w-3 h-3 text-amber-300" />
                    {a.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {actionError && (
        <div className="text-xs bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError(null)} className="cursor-pointer opacity-75 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-1 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setSubTab('missions')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'missions'
              ? 'bg-white dark:bg-[#1E293B] text-[#1B3A6B] dark:text-sky-300 shadow-2xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          <span>Missioni di Oggi ({openMissions.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('notes')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'notes'
              ? 'bg-white dark:bg-[#1E293B] text-[#1B3A6B] dark:text-sky-300 shadow-2xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <StickyNote className="w-3.5 h-3.5" />
          <span>Quaderno Appunti ({coachData.notes.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('audit')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'audit'
              ? 'bg-white dark:bg-[#1E293B] text-[#1B3A6B] dark:text-sky-300 shadow-2xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Errori &amp; Watermark 30L ({openErrors.length})</span>
        </button>
      </div>

      {/* PANEL 1: TODAY'S MISSIONS */}
      {subTab === 'missions' && (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              Agenda Operativa &amp; Missioni di Recupero
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Completate: {doneMissions.length}/{coachData.missions.length}
            </span>
          </div>

          {/* Add manual mission */}
          <div className="flex flex-col sm:flex-row gap-2 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <input
              type="text"
              value={newMissionTitle}
              onChange={(e) => setNewMissionTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddMission()}
              placeholder="Aggiungi una missione personale (es. Rifare 2 Self-Join AR con 0 AI)..."
              className="flex-1 min-w-0 text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
            />
            <div className="flex flex-wrap gap-2">
              <select
                value={newMissionTopic}
                onChange={(e) => setNewMissionTopic(e.target.value)}
                className="flex-1 sm:flex-initial min-w-0 text-xs px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-800 dark:text-slate-200"
              >
                {TOPICS.filter((t) => t.id !== 'ALL').map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
              <select
                value={newMissionPriority}
                onChange={(e) => setNewMissionPriority(e.target.value as 'alta' | 'media' | 'bassa')}
                className="flex-1 sm:flex-initial min-w-0 text-xs px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-800 dark:text-slate-200"
              >
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="bassa">Bassa</option>
              </select>
              <button
                type="button"
                onClick={handleAddMission}
                className="w-full sm:w-auto justify-center px-3 py-2 rounded-lg bg-[#1B3A6B] dark:bg-sky-600 hover:bg-[#142c52] dark:hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Aggiungi
              </button>
            </div>
          </div>

          {coachData.missions.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400 space-y-2">
              <Target className="w-8 h-8 text-sky-500 mx-auto opacity-70" />
              <p>Nessuna missione attiva. Premi <strong>Aggiorna Missioni &amp; Appunti col Coach AI</strong> qui sopra per farti creare un piano mirato!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {[...openMissions, ...doneMissions].map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl border p-3.5 flex flex-wrap items-start justify-between gap-3 transition-opacity ${
                    m.done
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/60 opacity-75'
                      : 'bg-slate-50/70 dark:bg-[#0F172A] border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => handleToggleMission(m.id, !m.done)}
                      className="mt-0.5 cursor-pointer shrink-0"
                    >
                      {m.done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 hover:text-sky-500" />
                      )}
                    </button>
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${PRIORITY_BADGE[m.priority]}`}>
                          {m.priority}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300">
                          {m.topic}
                        </span>
                        {m.createdBy === 'tutor' && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300">
                            ✨ Coach AI
                          </span>
                        )}
                      </div>
                      <div className={`text-sm font-bold ${m.done ? 'line-through text-slate-500' : 'text-slate-900 dark:text-slate-100'}`}>
                        {m.title}
                      </div>
                      {m.reason && <p className="text-xs text-slate-600 dark:text-slate-400">{m.reason}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {m.targetStepId && (
                      <button
                        type="button"
                        onClick={() => onOpenGuidedStep(m.targetStepId!)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#1B3A6B] dark:bg-sky-600 hover:bg-[#142c52] dark:hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Vai allo Step</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {!m.targetStepId && m.targetExerciseKey && (
                      <button
                        type="button"
                        onClick={() => onOpenExerciseKey(m.targetExerciseKey!)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#1B3A6B] dark:bg-sky-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Apri Esercizio</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteMission(m.id)}
                      title="Elimina missione"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PANEL 2: PERSONAL & TUTOR NOTES NOTEBOOK */}
      {subTab === 'notes' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={noteSearch}
                  onChange={(e) => setNoteSearch(e.target.value)}
                  placeholder="Cerca nei tuoi appunti e nelle regole del Coach..."
                  className="flex-1 min-w-0 text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="button"
                onClick={openNewNoteForm}
                className="px-3.5 py-2 rounded-lg bg-[#1B3A6B] dark:bg-sky-600 hover:bg-[#142c52] dark:hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nuovo Appunto</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTopicFilter(t.id)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    topicFilter === t.id
                      ? 'bg-[#1B3A6B] dark:bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {showNoteForm && (
            <div className="bg-white dark:bg-[#111827] border-2 border-sky-500/60 rounded-xl p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {editingNoteId ? 'Modifica Appunto' : 'Nuovo Appunto Personale'}
                </div>
                <button
                  type="button"
                  onClick={() => setShowNoteForm(false)}
                  className="text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Titolo regola / trucco (es. Compatibilità schema su \)"
                  className="sm:col-span-2 text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-slate-100"
                />
                <select
                  value={noteTopic}
                  onChange={(e) => setNoteTopic(e.target.value)}
                  className="text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-200"
                >
                  {TOPICS.filter((t) => t.id !== 'ALL').map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={5}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Scrivi qui la regola, un esempio o cosa evitare all'esame scritto (supporta Markdown)..."
                className="w-full text-xs p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-slate-100"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notePinned}
                    onChange={(e) => setNotePinned(e.target.checked)}
                    className="accent-sky-600"
                  />
                  <span>Fissa in alto</span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNoteForm(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Annulla
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Salva Appunto
                  </button>
                </div>
              </div>
            </div>
          )}

          {filteredNotes.length === 0 ? (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
              <StickyNote className="w-8 h-8 text-purple-500 mx-auto opacity-70" />
              <p>
                Nessun appunto trovato in questa categoria. Il Tutor AI salverà automaticamente trucchi e regole qui mentre ti eserciti, oppure creane uno subito!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredNotes.map((n) => (
                <div
                  key={n.id}
                  className={`bg-white dark:bg-[#111827] border rounded-xl p-4 shadow-xs space-y-2.5 flex flex-col ${
                    n.pinned
                      ? 'border-amber-400/70 dark:border-amber-600/70'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300">
                          {n.topic}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            n.author === 'tutor'
                              ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {n.author === 'tutor' ? '✨ Scritto dal Tutor' : 'Tuo Appunto'}
                        </span>
                        {n.pinned && <Pin className="w-3 h-3 text-amber-500" />}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{n.title}</h3>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTogglePinNote(n)}
                        title={n.pinned ? 'Rimuovi fissaggio' : 'Fissa in alto'}
                        className={`p-1.5 rounded-lg cursor-pointer ${
                          n.pinned ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditNote(n)}
                        title="Modifica appunto"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(n.id)}
                        title="Elimina appunto"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div
                    className="prose-bdd text-xs flex-1"
                    dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(n.content) }}
                  />
                  {n.exerciseKey && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                      <span className="font-mono text-slate-400 truncate">{n.exerciseKey}</span>
                      <button
                        type="button"
                        onClick={() => onOpenExerciseKey(n.exerciseKey!)}
                        className="text-sky-700 dark:text-sky-400 font-semibold hover:underline cursor-pointer shrink-0"
                      >
                        Apri esercizio →
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PANEL 3: OPEN ERRORS + WATERMARK AUTONOMY AUDIT */}
      {subTab === 'audit' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                <ShieldAlert className="w-4 h-4 text-red-500" />
                <span>Registro Errori Aperti ({openErrors.length})</span>
              </div>
            </div>
            {openErrors.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nessun errore aperto nel registro!
              </p>
            ) : (
              <div className="space-y-2">
                {openErrors.map((err) => (
                  <div
                    key={err.id}
                    className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 flex flex-wrap items-start justify-between gap-2 text-xs"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-sky-700 dark:text-sky-300">
                          {err.exerciseKey}
                        </span>
                        {err.source === 'tutor' && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200">
                            ✨ Segnato dal Tutor
                          </span>
                        )}
                        <strong className="text-slate-900 dark:text-slate-100">{err.title}</strong>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">{err.fix}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {err.exerciseKey !== 'GENERALE' && (
                        <button
                          type="button"
                          onClick={() => onOpenExerciseKey(err.exerciseKey)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#1B3A6B] dark:bg-sky-600 text-white font-semibold cursor-pointer"
                        >
                          Rifai
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleResolveError(err.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
                      >
                        Segna risolto
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <Award className="w-4 h-4 text-emerald-500" />
              <span>Audit Watermark &amp; Autonomia Esercizi ({exerciseAuditList.length})</span>
            </div>
            {exerciseAuditList.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">Nessun esercizio ancora svolto.</p>
            ) : (
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                      <th className="text-left px-3 py-2">Esercizio</th>
                      <th className="text-left px-3 py-2">Stato 30L</th>
                      <th className="text-left px-3 py-2">Watermark AI</th>
                      <th className="text-left px-3 py-2">Logica / Typo</th>
                      <th className="text-left px-3 py-2">Compilazioni</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exerciseAuditList.slice(0, 25).map((item) => (
                      <tr key={item.key} className="border-b border-slate-100 dark:border-slate-800/70 last:border-0">
                        <td className="px-3 py-2 font-mono">
                          <button
                            type="button"
                            onClick={() => onOpenExerciseKey(item.key)}
                            className="text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            {item.key}
                          </button>
                        </td>
                        <td className="px-3 py-2">
                          {item.cleanMastered ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold">
                              ✓ 30L Autonomo
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-semibold">
                              {item.status === 'needs_review' ? 'Da rivedere' : 'In studio'}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-mono">
                          {item.aiAssisted || (item.aiRequests || 0) > 0 ? (
                            <span className="text-purple-700 dark:text-purple-300 font-bold">
                              AI ({item.aiRequests || 0}){item.aiEdited ? ' + Scheletro' : ''}
                            </span>
                          ) : item.solutionOpened ? (
                            <span className="text-amber-600 dark:text-amber-400 font-bold">Soluzione Aperta</span>
                          ) : (
                            <span className="text-emerald-700 dark:text-emerald-400">Pulito (0 AI)</span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                          Logica: {item.logicErrors || 0} · Typo: {item.syntaxErrors || 0}
                        </td>
                        <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                          {item.compilerAttempts || 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
