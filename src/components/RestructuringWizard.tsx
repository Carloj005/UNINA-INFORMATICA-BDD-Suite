import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckSquare,
  GitBranch,
  Image as ImageIcon,
  FileCheck2,
  AlertTriangle,
} from 'lucide-react';
import type { EditorAnnotation, Exercise, RestructuringState, HierarchyChoice } from '../types';
import { MermaidDiagram } from './MermaidDiagram';
import { CodeEditor } from './CodeEditor';

interface Props {
  exercise: Exercise;
  state: RestructuringState;
  onChange: (next: RestructuringState) => void;
  paperImage: string | null;
  onPaperImageChange: (dataUrl: string | null) => void;
  tutorAnnotations?: EditorAnnotation[];
  onClearTutorAnnotations?: () => void;
  hasAiSkeletonUndo?: boolean;
  onUndoAiSkeleton?: () => void;
  aiWatermarkActive?: boolean;
}

const PAPER_CHECKLIST_ITEMS = [
  { id: 'hier', label: 'Ho eliminato TUTTE le frecce di ereditarietà scegliendo una strategia valida (Strategia 1 SOLO se totale/disgiunta!).' },
  { id: 'constraints', label: 'Ho scritto esplicitamente TUTTI i vincoli residui (enum + NULL/NOT NULL per Strat. 2; totalità/disgiunzione per Strat. 3).' },
  { id: 'card', label: 'Non ho alterato le cardinalità delle associazioni sdoppiate (in UML la molteplicità è sul lato opposto rispetto a ER!).' },
  { id: 'redundancy', label: 'Ho valutato eventuali attributi derivati (es. NUM_AUTORI) e cicli (ridondanti vs semantica distinta) motivando la scelta.' },
  { id: 'pk', label: 'Ho aggiunto chiavi surrogate SOLO nella ristrutturazione (mai nello schema concettuale) e sottolineato le PK nello schema logico.' },
  { id: 'mapping', label: 'Ogni M:N ha una tabella ponte; nessuna 1:N ha una tabella ponte (FK dal lato 1 nel lato *); le FK sono esplicitate (→).' },
  { id: 'coherence', label: 'Coerenza 1-a-1: le tabelle dello schema logico corrispondono ESATTAMENTE alle classi del mio disegno ristrutturato.' },
];

function sanitizeMermaidId(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9_]/g, '_');
}

export const RestructuringWizard: React.FC<Props> = ({
  exercise,
  state,
  onChange,
  paperImage,
  onPaperImageChange,
  tutorAnnotations = [],
  onClearTutorAnnotations,
  hasAiSkeletonUndo = false,
  onUndoAiSkeleton,
  aiWatermarkActive = false,
}) => {
  const [mode, setMode] = useState<'wizard' | 'paper'>('wizard');

  const uml = exercise.umlSpec;

  const updateHierarchy = (id: string, patch: Partial<HierarchyChoice>) => {
    const nextH = state.hierarchies.map((h) => (h.id === id ? { ...h, ...patch } : h));
    onChange({ ...state, hierarchies: nextH });
  };

  const togglePaperItem = (id: string) => {
    const cur = state.paperChecklist || {};
    onChange({ ...state, paperChecklist: { ...cur, [id]: !cur[id] } });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onPaperImageChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const previewMermaid = useMemo(() => {
    if (!state.hierarchies.length) return '';
    const lines = ['classDiagram'];
    for (const h of state.hierarchies) {
      const pId = sanitizeMermaidId(h.parent);
      if (h.strategy === 'S1_FIGLI') {
        for (const ch of h.children) {
          const cId = sanitizeMermaidId(ch);
          lines.push(`  class ${cId} {`);
          lines.push(`    +attributi_ereditati_da_${pId}`);
          lines.push(`    +attributi_propri`);
          lines.push(`  }`);
        }
      } else if (h.strategy === 'S2_PADRE') {
        lines.push(`  class ${pId} {`);
        lines.push(`    +attributi_comuni`);
        lines.push(`    +Tipo_${pId} : enum`);
        for (const ch of h.children) {
          lines.push(`    +attr_${sanitizeMermaidId(ch)} [0..1]`);
        }
        lines.push(`  }`);
      } else {
        lines.push(`  class ${pId}`);
        for (const ch of h.children) {
          const cId = sanitizeMermaidId(ch);
          lines.push(`  class ${cId}`);
          lines.push(`  ${pId} "1" -- "0..1" ${cId} : specializza`);
        }
      }
    }
    return lines.join('\n');
  }, [state.hierarchies]);

  return (
    <div className="space-y-4">
      {/* Original Conceptual UML Class Diagram (clean vector Mermaid) */}
      {uml?.originalMermaid && (
        <div className="bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
              <ImageIcon className="w-4 h-4" />
              <span>Class Diagram Concettuale Originale (UML)</span>
            </div>
          </div>
          <MermaidDiagram chart={uml.originalMermaid} />
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{uml.summary}</p>
        </div>
      )}

      {/* Mode Switch */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-slate-100 dark:bg-[#0F172A] p-1 rounded-xl">
        <button
          type="button"
          onClick={() => setMode('wizard')}
          className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            mode === 'wizard'
              ? 'bg-white dark:bg-[#1E293B] text-[#1B3A6B] dark:text-sky-300 shadow-2xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5" />
          Wizard Ristrutturazione + Coerenza
        </button>
        <button
          type="button"
          onClick={() => setMode('paper')}
          className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            mode === 'paper'
              ? 'bg-white dark:bg-[#1E293B] text-[#1B3A6B] dark:text-sky-300 shadow-2xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          Modalità Carta &amp; Penna + Foto Foglio
        </button>
      </div>

      {mode === 'wizard' ? (
        <div className="space-y-4">
          {state.hierarchies.map((h) => {
            const invalidS1 = h.strategy === 'S1_FIGLI' && h.kind !== 'totale/disgiunta';
            return (
              <div key={h.id} className="bg-slate-50/70 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Gerarchia: <span className="font-mono text-[#1B3A6B] dark:text-sky-400">{h.parent}</span> ←{' '}
                    <span className="font-mono text-slate-700 dark:text-slate-300">{h.children.join(', ')}</span>
                  </div>
                  <select
                    value={h.kind}
                    onChange={(e) => updateHierarchy(h.id, { kind: e.target.value as HierarchyChoice['kind'] })}
                    className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 bg-white dark:bg-[#162032] text-slate-900 dark:text-slate-100 font-medium"
                  >
                    <option value="totale/disgiunta">{'{totale/disgiunta}'}</option>
                    <option value="parziale/disgiunta">{'{parziale/disgiunta}'}</option>
                    <option value="totale/overlapping">{'{totale/overlapping}'}</option>
                    <option value="parziale/overlapping">{'{parziale/overlapping}'}</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'S1_FIGLI', title: 'Strategia 1 — Ai Figli', desc: 'Elimina padre, porta tutto nei figli (SOLO totale/disgiunta!)' },
                    { id: 'S2_PADRE', title: 'Strategia 2 — Al Padre', desc: 'Elimina figli, aggiungi enum Tipo + attributi [0..1] + vincoli' },
                    { id: 'S3_ASSOC', title: 'Strategia 3 — Associazioni', desc: 'Sostituisci IS-A con 1 — 0..1 + vincoli totalità/disgiunzione' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateHierarchy(h.id, { strategy: opt.id as HierarchyChoice['strategy'] })}
                      className={`text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                        h.strategy === opt.id
                          ? 'border-[#1B3A6B] dark:border-sky-400 bg-[#1B3A6B]/5 dark:bg-sky-950/50 ring-1 ring-[#1B3A6B] dark:ring-sky-400'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162032]'
                      }`}
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{opt.title}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                    </button>
                  ))}
                </div>

                {invalidS1 && (
                  <div className="flex items-start gap-2 text-xs bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-200 rounded-lg p-2.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Vietato da Lez. 9 sl. 15:</strong> Strategia 1 ammessa <strong>solo</strong> per gerarchie <code>{'{totale/disgiunta}'}</code>!
                    </span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Vincoli residui espliciti (obbligatori per Strategia 2 e 3):
                  </label>
                  <input
                    type="text"
                    value={h.constraints}
                    onChange={(e) => updateHierarchy(h.id, { constraints: e.target.value })}
                    placeholder={
                      h.strategy === 'S2_PADRE'
                        ? `Es. Tipo${h.parent} enum; se Tipo=... allora attr figli NOT NULL, altri NULL`
                        : h.strategy === 'S3_ASSOC'
                          ? `Es. Totalità e disgiunzione: ogni ${h.parent} partecipa esattamente a una associazione con i figli`
                          : 'Es. Gerarchia totale/disgiunta: associazioni sdoppiate sui figli con cardinalità invariate'
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-[#162032] text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            );
          })}

          {previewMermaid && (
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                Anteprima Live della Ristrutturazione:
              </div>
              <MermaidDiagram chart={previewMermaid} />
            </div>
          )}

          <div className="bg-slate-50/70 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Motivazioni della ristrutturazione (Ridondanze, Cicli, Gerarchie, Chiavi)
              </label>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...state,
                    motivations:
                      '1. Analisi ridondanze/cicli: ...\n2. Eliminazione gerarchie: ...\n3. Vincoli residui: ...\n4. Scelta identificatori primari / chiavi surrogate: ...\n5. Traduzione associazioni (M:N → tabella ponte, 1:N → FK lato 1 in lato *): ...',
                  })
                }
                className="text-[11px] font-semibold text-[#1B3A6B] dark:text-sky-400 hover:underline cursor-pointer"
              >
                + Inserisci scaletta 30L
              </button>
            </div>
            <textarea
              rows={4}
              value={state.motivations}
              onChange={(e) => onChange({ ...state, motivations: e.target.value })}
              placeholder="Spiega ogni scelta (strategia gerarchie, ridondanze/cicli, chiavi surrogate solo qui...)"
              className="w-full text-xs p-2.5 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-[#162032] text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="bg-slate-50/70 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2">
            <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
              Schema Logico Relazionale (<code className="font-mono">TABELLA(__PK__, attr, FK)</code> + <code className="font-mono">FK: Tab.Attr → Padre.PK</code>)
            </label>
            <CodeEditor
              key={exercise.id}
              value={state.logicalSchemaText}
              onChange={(next) => onChange({ ...state, logicalSchemaText: next })}
              exerciseType="RISTRUTTURAZIONE"
              tutorAnnotations={tutorAnnotations}
              onClearTutorAnnotations={onClearTutorAnnotations}
              hasAiSkeletonUndo={hasAiSkeletonUndo}
              onUndoAiSkeleton={onUndoAiSkeleton}
              aiWatermarkActive={aiWatermarkActive}
              minHeightPx={190}
              placeholder={'TABELLA1(__Id__, Nome, ...)\nTABELLA2(__Id2__, ..., IdTab1)\nPONTE(__Id__, __Id2__)\n\nFK:\nTABELLA2.IdTab1 → TABELLA1.Id'}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1B3A6B] dark:text-sky-400">
              <CheckSquare className="w-4 h-4" />
              <span>Checklist di Autoverifica su Carta</span>
            </div>
            <div className="space-y-2">
              {PAPER_CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(state.paperChecklist?.[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                        : 'bg-white dark:bg-[#162032] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePaperItem(item.id)}
                      className="mt-0.5 accent-sky-600"
                    />
                    <span>{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1B3A6B] dark:text-sky-400">
              <FileCheck2 className="w-4 h-4" />
              <span>Carica Foto del Foglio Cartaceo (anche da fotocamera smartphone!)</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="px-3.5 py-2.5 text-xs font-semibold bg-[#1B3A6B] dark:bg-sky-600 hover:bg-[#142c52] dark:hover:bg-sky-500 text-white rounded-lg cursor-pointer inline-flex items-center gap-2">
                <Camera className="w-4 h-4" />
                <span>{paperImage ? 'Cambia foto foglio' : 'Scatta / Carica foto foglio'}</span>
                <input type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
              </label>
              {paperImage && (
                <button
                  type="button"
                  onClick={() => onPaperImageChange(null)}
                  className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Rimuovi foto
                </button>
              )}
            </div>
            {paperImage && (
              <div className="mt-2 border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-white dark:bg-[#162032]">
                <img src={paperImage} alt="Foglio caricato" className="max-h-72 mx-auto rounded object-contain" />
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
