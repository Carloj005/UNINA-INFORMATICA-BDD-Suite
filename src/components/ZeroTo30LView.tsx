import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  BookOpen,
  ArrowRight,
  ShieldAlert,
  Calendar,
  Award,
  Wand2,
  Play,
  Flame,
  Sparkles,
  Target,
  StickyNote,
} from 'lucide-react';
import { api } from '../api';
import type { CoachData, CurriculumModule, StudyPlan, AntiAiCard, ProgressState, GuidedRoom } from '../types';

interface Props {
  modules: CurriculumModule[];
  plans: StudyPlan[];
  guidedRooms: GuidedRoom[];
  antiAiCards: AntiAiCard[];
  progress: ProgressState;
  coachData: CoachData;
  totalExamsCount: number;
  totalExercisesCount: number;
  onSelectPlan: (planId: '7d' | '14d' | '30d') => void;
  onToggleModule: (moduleId: string) => void;
  onStartGuidedPath: (stepId?: string) => void;
  onOpenExerciseKey: (key: string) => void;
  onOpenPlaybook: (slug: string) => void;
  onOpenTutorHub: () => void;
  onOpenCoachTab: () => void;
  onSyncCoach: (next: CoachData) => void;
}

export const ZeroTo30LView: React.FC<Props> = ({
  modules,
  plans,
  guidedRooms,
  antiAiCards,
  progress,
  coachData,
  totalExamsCount,
  totalExercisesCount,
  onSelectPlan,
  onToggleModule,
  onStartGuidedPath,
  onOpenExerciseKey,
  onOpenPlaybook,
  onOpenTutorHub,
  onOpenCoachTab,
  onSyncCoach,
}) => {
  const planId = progress.studyPlan;
  const activePlan = plans.find((p) => p.id === planId) || plans[1];
  const guided = progress.guidedPath || { completedSteps: [], quizAnswers: {}, currentStepByPlan: {} };

  const planSteps = useMemo(() => {
    return guidedRooms.flatMap((room) =>
      room.steps
        .filter((s) => s.plans.includes(planId))
        .map((step) => ({ room, step })),
    );
  }, [guidedRooms, planId]);

  const isStepDone = (step: GuidedRoom['steps'][number]) => {
    if (step.kind === 'quiz') {
      const qs = step.questions || [];
      const allRight = qs.length > 0 && qs.every((q) => guided.quizAnswers?.[q.id] === q.correctIndex);
      return allRight && guided.completedSteps.includes(step.id);
    }
    return guided.completedSteps.includes(step.id);
  };

  const completedStepsCount = planSteps.filter(({ step }) => isStepDone(step)).length;
  const guidedPct = planSteps.length > 0 ? Math.round((completedStepsCount / planSteps.length) * 100) : 0;

  const resumeStep = useMemo(() => {
    const savedId = guided.currentStepByPlan?.[planId];
    if (savedId) {
      const found = planSteps.find((x) => x.step.id === savedId);
      if (found) return found;
    }
    return planSteps.find((x) => !isStepDone(x.step)) || planSteps[0] || null;
  }, [planSteps, guided, planId]);

  const hasStartedGuided = completedStepsCount > 0 || Boolean(guided.currentStepByPlan?.[planId]);

  const findFirstStepForDay = (dayLabel: string) =>
    planSteps.find((x) => x.step.dayByPlan[planId] === dayLabel)?.step.id;

  const findFirstStepForModule = (modId: string) =>
    planSteps.find((x) => x.room.id === modId)?.step.id;

  return (
    <div className="space-y-6">
      {/* Hero Banner — UNINA Blu Federico II + Bronze 9 CFU Accent */}
      <div className="bg-gradient-to-br from-[#0F2C59] via-[#143468] to-[#0A1F42] border border-[#60A5FA]/20 text-white rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#D9AE70]">
              <Award className="w-4 h-4 shrink-0" />
              UNINA-INFORMATICA · Basi di Dati I (9 CFU) · Percorso Zero → 30 e Lode
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Studia passo-passo come su TryHackMe / HackTheBox: teoria mirata, quiz e laboratori pratici
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
              Scegli la durata del percorso qui sotto e premi <strong>Inizia Percorso Guidato</strong>: avrai teoria essenziale, checkpoint a quiz e <strong>{totalExercisesCount} esercizi verificati</strong> ({totalExamsCount} tra appelli ufficiali 2022–2026, laboratori progressivi e simulazioni complete).
            </p>
            <div className="pt-1 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onStartGuidedPath(resumeStep?.step.id)}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-emerald-500 hover:bg-emerald-400 text-slate-950 inline-flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
              >
                <Play className="w-4 h-4 fill-current" />
                {hasStartedGuided ? `Riprendi Percorso (${guidedPct}%)` : `Inizia Percorso (${planId === '7d' ? '7gg' : planId === '14d' ? '14gg' : '30gg'})`}
              </button>
              <button
                type="button"
                onClick={onOpenTutorHub}
                className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/15 text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Wand2 className="w-3.5 h-3.5" />
                Tutor AI &amp; Genera Prove
              </button>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl px-5 py-3.5 text-center sm:min-w-48 shrink-0">
            <div className="text-3xl font-extrabold text-emerald-300">{guidedPct}%</div>
            <div className="text-xs text-sky-100 mt-0.5">
              {completedStepsCount} / {planSteps.length} step del piano
            </div>
            <div className="w-full h-2 bg-white/20 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all" style={{ width: `${guidedPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Contextual Today's Coach Missions & Personal Notes Strip */}
      <div className="bg-white dark:bg-[#111827] border border-purple-200/80 dark:border-purple-900/70 rounded-xl p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Target className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>Missioni di Oggi del Coach AI</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300">
              {coachData.missions.filter((m) => !m.done).length} aperte · {coachData.notes.length} appunti
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenCoachTab}
            className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <StickyNote className="w-3.5 h-3.5" />
            <span>Apri Appunti &amp; Coach →</span>
          </button>
        </div>

        {coachData.coachSummary?.headline && (
          <p className="text-xs text-slate-700 dark:text-slate-300 bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/70 dark:border-purple-900/60 rounded-lg px-3 py-2">
            <strong>Coach 30L:</strong> {coachData.coachSummary.headline}
          </p>
        )}

        {coachData.missions.filter((m) => !m.done).length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Nessuna missione aperta per oggi. Chiedi al Coach AI di pianificare la tua sessione in base ai tuoi errori!</span>
            <button
              type="button"
              onClick={onOpenCoachTab}
              className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer"
            >
              Pianifica con il Coach AI
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {coachData.missions
              .filter((m) => !m.done)
              .slice(0, 4)
              .map((m) => (
                <div
                  key={m.id}
                  className="rounded-lg bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-2.5 flex items-start justify-between gap-2 text-xs"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await api.toggleCoachMission(m.id, true);
                          if (res.coachData) onSyncCoach(res.coachData);
                        } catch {
                          /* ignore */
                        }
                      }}
                      className="mt-0.5 text-slate-400 hover:text-emerald-500 cursor-pointer shrink-0"
                    >
                      <Circle className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-slate-100 truncate">{m.title}</div>
                      {m.reason && <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{m.reason}</div>}
                    </div>
                  </div>
                  {m.targetStepId && (
                    <button
                      type="button"
                      onClick={() => onStartGuidedPath(m.targetStepId!)}
                      className="px-2 py-1 rounded bg-[#1B3A6B] dark:bg-sky-600 text-white text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Vai →
                    </button>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Adaptive Study Plan Switcher + DIRECT LAUNCH CTA */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1B3A6B] dark:text-sky-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              1. Scegli il Percorso e Parti Subito (Modalità Academy)
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {plans.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPlan(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  planId === p.id
                    ? 'bg-[#1B3A6B] dark:bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Highlighted HTB / THM Launch Card */}
        {activePlan && (
          <div className="bg-gradient-to-r from-sky-50 to-emerald-50 dark:from-[#0F1E36] dark:to-[#0C2629] border border-sky-200 dark:border-sky-800/70 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-bold text-sky-800 dark:text-sky-300">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  {activePlan.name}
                </span>
                <span className="font-semibold text-[#1B3A6B] dark:text-sky-300 bg-white/80 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800 px-2 py-0.5 rounded-full">
                  {activePlan.hoursPerDay}
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                  {planSteps.length} step guidati (Teoria → Quiz → Lab → Boss)
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{activePlan.description}</p>
              {resumeStep && (
                <div className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {hasStartedGuided ? 'Prossimo step pronto: ' : 'Primo step: '}
                    {resumeStep.step.dayByPlan[planId]} — {resumeStep.step.title}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onStartGuidedPath(resumeStep?.step.id)}
              className="px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold bg-[#1B3A6B] dark:bg-emerald-500 hover:bg-[#142c52] dark:hover:bg-emerald-400 text-white dark:text-slate-950 inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer shrink-0 transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{hasStartedGuided ? 'Riprendi Percorso Guidato' : 'Inizia Percorso Guidato'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Schedule Table with direct "Avvia" button per Day/Block */}
        {activePlan && (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
            <table className="w-full text-xs min-w-[600px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                  <th className="text-left px-3 py-2 font-semibold w-28">Blocco</th>
                  <th className="text-left px-3 py-2 font-semibold">Focus &amp; Moduli</th>
                  <th className="text-left px-3 py-2 font-semibold w-48">Obiettivo Misurabile</th>
                  <th className="text-right px-3 py-2 font-semibold w-28">Azione</th>
                </tr>
              </thead>
              <tbody>
                {activePlan.schedule.map((row, idx) => {
                  const dayStepId = findFirstStepForDay(row.day);
                  const daySteps = planSteps.filter((x) => x.step.dayByPlan[planId] === row.day);
                  const dayDone = daySteps.filter((x) => isStepDone(x.step)).length;
                  return (
                    <tr key={idx} className="border-b border-slate-100 dark:border-slate-800/70 last:border-0">
                      <td className="px-3 py-2 font-bold text-[#1B3A6B] dark:text-sky-400 whitespace-nowrap">
                        {row.day}
                        {daySteps.length > 0 && (
                          <div className="text-[10px] font-normal text-slate-400">
                            {dayDone}/{daySteps.length} step
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-300">{row.focus}</td>
                      <td className="px-3 py-2 font-medium text-emerald-800 dark:text-emerald-400">{row.target}</td>
                      <td className="px-3 py-2 text-right">
                        {dayStepId && (
                          <button
                            type="button"
                            onClick={() => onStartGuidedPath(dayStepId)}
                            className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-sky-50 dark:bg-sky-950/60 hover:bg-[#1B3A6B] dark:hover:bg-sky-600 text-[#1B3A6B] dark:text-sky-300 hover:text-white border border-sky-200 dark:border-sky-800 inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Play className="w-3 h-3" />
                            Avvia
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 7 Mastery Modules */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          2. Mappa dei 7 Moduli di Padronanza (accesso rapido a Stanze, Playbook &amp; Esercizi)
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {modules.map((m) => {
            const done = progress.completedModules.includes(m.id);
            const modStepId = findFirstStepForModule(m.id);
            return (
              <div
                key={m.id}
                className={`bg-white dark:bg-[#111827] border rounded-xl p-4 sm:p-5 shadow-xs space-y-3 transition-colors ${
                  done
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/20 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleModule(m.id)}
                      title={done ? 'Segna come non completato' : 'Segna modulo completato'}
                      className="mt-0.5 text-[#1B3A6B] dark:text-sky-400 hover:scale-105 transition-transform cursor-pointer shrink-0"
                    >
                      {done ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#1B3A6B]/10 dark:bg-sky-500/20 text-[#1B3A6B] dark:text-sky-300">
                          {m.id}
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{m.examPart}</span>
                        <span className="text-xs text-slate-400 dark:text-slate-600">·</span>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{m.estimatedHours}</span>
                        <span className="text-xs text-slate-400 dark:text-slate-600">·</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{m.slidesRef}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">{m.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{m.goal}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {modStepId && (
                      <button
                        type="button"
                        onClick={() => onStartGuidedPath(modStepId)}
                        className="px-3 py-2 rounded-lg text-xs font-bold bg-[#1B3A6B] dark:bg-sky-600 hover:bg-[#142c52] dark:hover:bg-sky-500 text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Avvia Stanza
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenPlaybook(m.playbookSlug)}
                      className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Playbook
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
                  <div className="bg-[#FAF9F6] dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-800 rounded-lg p-3 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#1B3A6B] dark:text-sky-400">
                      Regole d&apos;Oro delle Slide
                    </div>
                    <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 list-disc ml-4">
                      {m.keyRules.map((r, i) => (
                        <li key={i} className="leading-relaxed">
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#FAF9F6] dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-800 rounded-lg p-3 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-400">
                      Soglia 30L &amp; Esercizi Reali Consigliati
                    </div>
                    <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 list-disc ml-4">
                      {m.quickChecklist.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {m.recommendedExercises.map((exKey) => {
                        const st = progress.exercises[exKey]?.status;
                        return (
                          <button
                            key={exKey}
                            type="button"
                            onClick={() => onOpenExerciseKey(exKey)}
                            className={`px-2.5 py-1.5 rounded text-[11px] font-mono font-semibold inline-flex items-center gap-1 border cursor-pointer transition-colors ${
                              st === 'mastered'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300'
                                : st === 'needs_review'
                                  ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-300'
                                  : 'bg-white dark:bg-[#1E293B] border-slate-300 dark:border-slate-700 text-[#1B3A6B] dark:text-sky-300 hover:bg-[#1B3A6B] dark:hover:bg-sky-600 hover:text-white'
                            }`}
                          >
                            <span>{exKey}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Anti-AI Quick Reference Table */}
      <div className="bg-white dark:bg-[#111827] border border-red-200 dark:border-red-900/70 rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-red-900 dark:text-red-400">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <h2 className="text-base font-bold">Tabella Anti-Bocciatura: Cosa NON Scrivere Mai (Segnali AI)</h2>
        </div>
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
          <table className="w-full text-xs min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <th className="text-left px-3 py-2 font-semibold w-40">Ambito</th>
                <th className="text-left px-3 py-2 font-semibold text-red-800 dark:text-red-400">❌ VIETATO / Fuori Programma</th>
                <th className="text-left px-3 py-2 font-semibold text-emerald-800 dark:text-emerald-400">✅ WHITELIST Sangiovanni</th>
              </tr>
            </thead>
            <tbody>
              {antiAiCards.map((c, idx) => (
                <tr key={idx} className="border-b border-slate-100 dark:border-slate-800/70 last:border-0">
                  <td className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-200">{c.area}</td>
                  <td className="px-3 py-2 font-mono text-red-900 dark:text-red-300 bg-red-50/40 dark:bg-red-950/25">{c.forbidden}</td>
                  <td className="px-3 py-2 font-mono text-emerald-950 dark:text-emerald-300 bg-emerald-50/30 dark:bg-emerald-950/20">{c.allowed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
