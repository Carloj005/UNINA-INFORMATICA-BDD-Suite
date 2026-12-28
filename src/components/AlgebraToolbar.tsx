import React from 'react';

interface Props {
  onInsert: (text: string) => void;
}

const SYMBOLS = [
  { label: 'σ', title: 'Selezione', insert: 'σ_{cond}(R)' },
  { label: 'π', title: 'Proiezione', insert: 'π_{attr}(R)' },
  { label: 'ρ', title: 'Ridenominazione (Nuovo ← Vecchio)', insert: 'ρ_{Nuovo ← Vecchio}(R)' },
  { label: '←', title: 'Assegnamento passo intermedio', insert: ' ← ' },
  { label: '\\', title: 'Differenza insiemistica (MAI -)', insert: ' \\ ' },
  { label: '∪', title: 'Unione', insert: ' ∪ ' },
  { label: '∩', title: 'Intersezione', insert: ' ∩ ' },
  { label: '×', title: 'Prodotto Cartesiano', insert: ' × ' },
  { label: '⋈', title: 'Natural Join', insert: ' ⋈ ' },
  { label: '⋈_θ', title: 'Theta Join', insert: ' ⋈_{cond} ' },
  { label: '⟕', title: 'Left Outer Join', insert: ' ⟕_{cond} ' },
  { label: '⟖', title: 'Right Outer Join', insert: ' ⟖_{cond} ' },
  { label: '⟗', title: 'Full Outer Join', insert: ' ⟗_{cond} ' },
  { label: 'ℱ', title: 'Raggruppamento / Conteggio (MAI γ)', insert: '(attr_gruppo) ℱ_{COUNT(x)}(R)' },
  { label: '() ℱ', title: 'Aggregazione intera relazione', insert: '() ℱ_{MAX(x)}(R)' },
  { label: '<>', title: 'Diverso', insert: ' <> ' },
  { label: '∧', title: 'AND logico', insert: ' AND ' },
  { label: '∨', title: 'OR logico', insert: ' OR ' },
];

const TEMPLATES = [
  {
    label: 'MAI / Nessuno (\\)',
    insert:
      '-- 1) Tutti i candidati\nTutti ← π_{PK}(Tab)\n-- 2) Chi viola almeno una volta\nViolano ← π_{PK}(σ_{condizione_negata}(Tab2))\n-- 3) Differenza insiemistica\nRis ← Tutti \\ Violano\n',
  },
  {
    label: 'TUTTI (× + doppia \\, NO ÷)',
    insert:
      '-- 1) Insieme ideale (tutte le coppie possibili)\nIdeale ← π_{A}(S) × π_{B}(C)\n-- 2) Coppie reali\nRealta ← π_{A, B}(Rel)\n-- 3) Coppie mancanti\nMancanti ← Ideale \\ Realta\n-- 4) Elementi completi\nRis ← π_{A}(S) \\ π_{A}(Mancanti)\n',
  },
  {
    label: 'Max per gruppo (ℱ + ρ)',
    insert:
      '-- 1) Conteggio per (Gruppo, Entita)\nConteggi ← ρ_{Conteggi(Gruppo, ID, Num)}((Gruppo, ID) ℱ_{COUNT(X)}(Tab))\n-- 2) Massimo per ogni Gruppo (mai conteggio innestato!)\nMaxPerGruppo ← ρ_{MaxPerGruppo(GruppoM, MaxNum)}((Gruppo) ℱ_{MAX(Num)}(Conteggi))\n-- 3) Join per recuperare i vincitori (inclusi pari merito)\nRis ← π_{...}(Conteggi ⋈_{Gruppo = GruppoM AND Num = MaxNum} MaxPerGruppo)\n',
  },
  {
    label: 'Solo 1 (senza conteggi)',
    insert:
      '-- 1) Rinomina per self-join\nR2 ← ρ_{K2, U2 ← K, U}(Rel)\n-- 2) Elementi con almeno 2 occorrenze distinte\nAlmenoDue ← π_{K}(Rel ⋈_{K = K2 AND U <> U2} R2)\n-- 3) Differenza: esattamente 1\nRis ← π_{K}(Rel) \\ AlmenoDue\n',
  },
];

export const AlgebraToolbar: React.FC<Props> = ({ onInsert }) => {
  return (
    <div className="bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1 uppercase tracking-wide">
          Tastiera AR:
        </span>
        {SYMBOLS.map((s) => (
          <button
            key={s.label}
            type="button"
            title={s.title}
            onClick={() => onInsert(s.insert)}
            className="min-w-[34px] min-h-[34px] px-2 py-1 text-xs font-mono font-semibold bg-white dark:bg-[#162032] hover:bg-[#1B3A6B] dark:hover:bg-sky-600 hover:text-white text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-slate-200/80 dark:border-slate-800">
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">Scheletri pronti:</span>
        {TEMPLATES.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => onInsert(t.insert)}
            className="px-2.5 py-1 text-[11px] font-medium bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900 text-[#1B3A6B] dark:text-sky-300 border border-sky-200 dark:border-sky-800 rounded-lg transition-colors cursor-pointer"
          >
            + {t.label}
          </button>
        ))}
      </div>
    </div>
  );
};
