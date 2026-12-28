// Autonomous Tutor AI Action Parser & Executor:
// Parses <tutor_actions>[...]</tutor_actions> returned by `agy`, strips the block from the visible
// Italian reply, and executes every allowed action directly against coachStore, progressStore,
// and the AI variant generator — while strictly enforcing the server-side anti-leniency hard floor.

import {
  upsertNote,
  addOrUpdateMission,
  replaceTutorMissions,
  setStepRequirement,
  setEditorAnnotations,
  setRoomPriority,
  updateCoachSummary,
  readCoachData,
} from './coachStore.mjs';
import {
  logErrors,
  resolveErrorEntry,
  recordAiWatermark,
  applyTutorExerciseStatus,
  readProgress,
} from './progressStore.mjs';

export function parseTutorActions(rawText = '') {
  const text = String(rawText || '');
  const actions = [];

  const cleaned = text
    .replace(/<tutor_actions>\s*([\s\S]*?)\s*<\/tutor_actions>/gi, (_match, inner) => {
      const stripped = String(inner || '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      if (!stripped) return '';
      try {
        const parsed = JSON.parse(stripped);
        if (Array.isArray(parsed)) {
          actions.push(...parsed);
        } else if (parsed && typeof parsed === 'object') {
          actions.push(parsed);
        }
      } catch {
        // Fallback: try extracting the JSON array slice
        const s = stripped.indexOf('[');
        const e = stripped.lastIndexOf(']');
        if (s >= 0 && e > s) {
          try {
            const arr = JSON.parse(stripped.slice(s, e + 1));
            if (Array.isArray(arr)) actions.push(...arr);
          } catch {
            /* ignore malformed action block gracefully */
          }
        }
      }
      return '';
    })
    .trim();

  return { cleanText: cleaned, actions };
}

export async function executeTutorActions({
  actions = [],
  exerciseKey = null,
  exerciseType = null,
  stepId = null,
  roomId = null,
  modelLabel = null,
  generateVariantFn = null,
  reconcileStepFn = null,
}) {
  const executed = [];
  let generatedExam = null;
  let navigateToStep = null;
  let updatedEditorDraft = null;
  let variantGeneratedThisTurn = false;

  for (const act of actions.slice(0, 12)) {
    if (!act || typeof act !== 'object' || !act.type) continue;
    const type = String(act.type).trim().toLowerCase();

    try {
      if (type === 'add_note' || type === 'update_note') {
        const { note } = upsertNote({
          id: act.id || null,
          topic: act.topic || exerciseType || 'GENERALE',
          title: act.title || 'Appunto del Tutor',
          content: act.content || '',
          author: 'tutor',
          exerciseKey: act.exerciseKey || exerciseKey || null,
          roomId: act.roomId || roomId || null,
          pinned: Boolean(act.pinned),
        });
        if (note) {
          executed.push({
            type: 'add_note',
            ok: true,
            label: `Appunto salvato (${note.topic})`,
            detail: note.title,
            payload: { noteId: note.id },
          });
        }
      } else if (type === 'log_error') {
        const title = String(act.title || '').trim();
        if (title) {
          logErrors(
            act.exerciseKey || exerciseKey || 'GENERALE',
            [
              {
                severity: act.severity === 'critical_ai' ? 'critical_ai' : 'error',
                ruleId: act.ruleId || 'TUTOR_COACH_ERR',
                title,
                fix: act.fix || 'Rivedi il pattern nel Playbook e verifica su una variante autonoma.',
              },
            ],
            'tutor',
          );
          executed.push({
            type: 'log_error',
            ok: true,
            label: 'Errore registrato nel Registro',
            detail: title,
          });
        }
      } else if (type === 'resolve_error') {
        const { resolvedCount } = resolveErrorEntry({
          id: act.id || null,
          exerciseKey: act.exerciseKey || exerciseKey || null,
          titleMatch: act.titleMatch || null,
        });
        if (resolvedCount > 0) {
          executed.push({
            type: 'resolve_error',
            ok: true,
            label: `Errori chiusi nel Registro (${resolvedCount})`,
            detail: act.titleMatch || act.id || 'Errore superato',
          });
        }
      } else if (type === 'set_exercise_status') {
        const targetKey = act.exerciseKey || exerciseKey;
        const desired = act.status;
        if (targetKey && (desired === 'needs_review' || desired === 'mastered')) {
          const out = applyTutorExerciseStatus(targetKey, desired, act.reason || '');
          executed.push({
            type: 'set_exercise_status',
            ok: out.applied,
            label: out.applied
              ? `Stato aggiornato: ${desired === 'needs_review' ? 'Da rivedere' : 'Padroneggiato'}`
              : 'Sblocco negato (Anti-Lassismo)',
            detail: out.applied ? act.reason || targetKey : out.blockedReason || 'Serve verifica autonoma',
          });
        }
      } else if (type === 'set_step_requirement') {
        const targetStep = act.stepId || stepId;
        const reqCount = Math.max(1, Math.min(3, Number(act.requiredCleanVariants) || 2));
        if (targetStep) {
          setStepRequirement(targetStep, {
            requiredCleanVariants: reqCount,
            reason: act.reason || 'Il Coach richiede consolidamento extra in autonomia.',
            updatedBy: 'tutor',
            allowLower: false,
          });
          if (reconcileStepFn) reconcileStepFn(targetStep);
          executed.push({
            type: 'set_step_requirement',
            ok: true,
            label: `Soglia verifica alzata a ${reqCount} varianti pulite`,
            detail: act.reason || targetStep,
          });
        }
      } else if (type === 'annotate_editor') {
        if (exerciseKey && Array.isArray(act.annotations) && act.annotations.length > 0) {
          setEditorAnnotations(exerciseKey, act.annotations, modelLabel);
          recordAiWatermark(exerciseKey, {
            type: 'ai_annotate',
            detail: `Tutor ha annotato ${act.annotations.length} ${act.annotations.length === 1 ? 'riga' : 'righe'} nell editor`,
          });
          executed.push({
            type: 'annotate_editor',
            ok: true,
            label: `Editor annotato (${act.annotations.length} ${act.annotations.length === 1 ? 'riga' : 'righe'})`,
            detail: act.annotations.map((a) => `Riga ${a.line}`).join(', ') + ' · Watermark AI applicato',
          });
        }
      } else if (type === 'insert_skeleton') {
        const code = String(act.code || '').trim();
        if (exerciseKey && code) {
          // Guardrail: skeleton MUST contain TODO or ... placeholders (never dump full solution)
          const hasPlaceholders = /TODO|\.\.\.|<\s*[a-zA-Z0-9_]+\s*>|\?\?\?/i.test(code);
          if (!hasPlaceholders) {
            executed.push({
              type: 'insert_skeleton',
              ok: false,
              label: 'Scheletro bloccato (no spoiler)',
              detail: 'Lo scheletro non conteneva segnaposto TODO: mantenuta la tua bozza.',
            });
          } else {
            recordAiWatermark(exerciseKey, {
              type: 'ai_skeleton',
              detail: act.reason || 'Inserito scheletro guidato con TODO nell editor',
              skeletonCode: code,
              exerciseType,
            });
            updatedEditorDraft = code;
            executed.push({
              type: 'insert_skeleton',
              ok: true,
              label: 'Scheletro guidato inserito nell editor',
              detail: (act.reason || 'Usa "Annulla scheletro AI" per tornare alla tua bozza') + ' · Watermark AI applicato',
            });
          }
        }
      } else if (type === 'set_missions' && Array.isArray(act.missions)) {
        const { addedCount } = replaceTutorMissions(act.missions);
        if (addedCount > 0) {
          executed.push({
            type: 'set_missions',
            ok: true,
            label: `Missioni di Oggi aggiornate (${addedCount})`,
            detail: act.missions
              .slice(0, 2)
              .map((m) => m.title)
              .join(' · '),
          });
        }
      } else if (type === 'add_mission') {
        const { mission } = addOrUpdateMission({
          title: act.title,
          reason: act.reason,
          topic: act.topic || exerciseType || 'GENERALE',
          targetStepId: act.targetStepId || stepId || null,
          targetExerciseKey: act.targetExerciseKey || exerciseKey || null,
          priority: act.priority || 'alta',
          createdBy: 'tutor',
        });
        if (mission) {
          executed.push({
            type: 'add_mission',
            ok: true,
            label: 'Nuova Missione aggiunta',
            detail: mission.title,
          });
        }
      } else if (type === 'set_room_priority' && act.roomId) {
        setRoomPriority(act.roomId, act.level || 'urgente', act.note || '');
        executed.push({
          type: 'set_room_priority',
          ok: true,
          label: `Priorità stanza aggiornata (${act.roomId})`,
          detail: `${act.level || 'urgente'}${act.note ? ` — ${act.note}` : ''}`,
        });
      } else if (type === 'update_coach_summary') {
        updateCoachSummary({
          headline: act.headline,
          recommendedPlan: act.recommendedPlan,
        });
        executed.push({
          type: 'update_coach_summary',
          ok: true,
          label: 'Sintesi Coach aggiornata',
          detail: act.headline || act.recommendedPlan || 'Piano aggiornato',
        });
      } else if (type === 'navigate_step' && act.stepId) {
        navigateToStep = {
          stepId: String(act.stepId),
          reason: String(act.reason || 'Step consigliato dal Tutor Coach'),
        };
        executed.push({
          type: 'navigate_step',
          ok: true,
          label: `Step consigliato: ${act.stepId}`,
          detail: navigateToStep.reason,
        });
      } else if (type === 'generate_variant' && generateVariantFn && !variantGeneratedThisTurn) {
        variantGeneratedThisTurn = true;
        const genRes = await generateVariantFn({
          focusPatterns: Array.isArray(act.focusPatterns) ? act.focusPatterns : undefined,
          focusNote: act.focusNote || act.reason || '',
          difficulty: ['base', 'esame', '30L'].includes(act.difficulty) ? act.difficulty : undefined,
        });
        if (genRes?.ok && genRes.exam) {
          generatedExam = genRes.exam;
          executed.push({
            type: 'generate_variant',
            ok: true,
            label: 'Variante AI mirata generata automaticamente',
            detail: `${genRes.exam.title}${act.focusNote ? ` — Focus: ${act.focusNote}` : ''}`,
            payload: { examId: genRes.exam.id },
          });
        } else {
          executed.push({
            type: 'generate_variant',
            ok: false,
            label: 'Generazione variante fallita',
            detail: genRes?.error || 'Riprova dal pulsante Variante AI',
          });
        }
      }
    } catch (err) {
      executed.push({
        type,
        ok: false,
        label: `Azione ${type} non riuscita`,
        detail: err instanceof Error ? err.message : 'Errore interno',
      });
    }
  }

  return {
    executedActions: executed,
    generatedExam,
    navigateToStep,
    updatedEditorDraft,
    coachData: readCoachData(),
    progress: readProgress(),
  };
}
