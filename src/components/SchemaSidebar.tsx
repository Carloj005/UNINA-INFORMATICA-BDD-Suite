import React, { useState } from 'react';
import { Database, ShieldAlert, ChevronDown, ChevronRight, Info } from 'lucide-react';
import type { Exam, Exercise } from '../types';

interface Props {
  exam: Exam;
  exercise?: Exercise;
  collapsibleDefaultOpen?: boolean;
}

export const SchemaSidebar: React.FC<Props> = ({ exam, exercise, collapsibleDefaultOpen = true }) => {
  const [open, setOpen] = useState(collapsibleDefaultOpen);
  const [showDomain, setShowDomain] = useState(false);

  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1B3A6B] dark:text-sky-400">
          <Database className="w-4 h-4 shrink-0" />
          <span>Schema Relazionale</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {exam.schema.length} tabelle
          </span>
          {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
        </div>
      </button>

      {open && (
        <div className="space-y-3">
          {exam.dateDiscrepancy && (
            <div className="text-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-lg px-2.5 py-1.5">
              <strong>Nota data:</strong> {exam.dateDiscrepancy}
            </div>
          )}

          <div className="space-y-2 text-xs font-mono">
            {exam.schema.map((t) => (
              <div key={t.name} className="bg-slate-50 dark:bg-[#0F172A] border border-slate-200/80 dark:border-slate-800 rounded-lg p-2.5">
                <div className="font-bold text-slate-900 dark:text-slate-100 mb-1 flex flex-wrap items-center justify-between gap-1">
                  <span>{t.name}</span>
                  {t.pkNote && <span className="text-[10px] font-sans font-normal text-amber-700 dark:text-amber-400">{t.pkNote}</span>}
                </div>
                <div className="flex flex-wrap gap-1">
                  {t.columns.map((c) => (
                    <span
                      key={c.name}
                      title={[
                        c.pk ? 'Primary Key' : '',
                        c.fk ? `FK → ${c.fk}` : '',
                        c.nullable ? 'Parziale (ammette NULL)' : '',
                        c.note || '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                      className={`px-1.5 py-0.5 rounded text-[11px] ${
                        c.pk
                          ? 'bg-[#1B3A6B]/10 dark:bg-sky-500/20 text-[#1B3A6B] dark:text-sky-300 underline decoration-[#1B3A6B] dark:decoration-sky-400 font-semibold'
                          : c.fk
                            ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 border border-sky-200 dark:border-sky-800'
                            : 'bg-white dark:bg-[#162032] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {c.name}
                      {c.nullable ? '?' : ''}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowDomain(!showDomain)}
            className="w-full flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#1B3A6B] dark:hover:text-sky-300 pt-1 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" />
              Descrizione dominio testuale
            </span>
            {showDomain ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
          {showDomain && (
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0F172A] rounded-lg p-2.5 border border-slate-200 dark:border-slate-800">
              {exam.domainSummary}
            </p>
          )}

          {(exercise
            ? exercise.type === 'SQL_DINAMICO' || exercise.type === 'PLSQL' || exercise.type === 'TRIGGER'
            : Boolean(exam.hasAllowedFuncsBox)) && (
            <div className="bg-amber-50/90 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-800 rounded-lg p-2.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-300">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>Funzioni Stringa Ammesse (2026)</span>
              </div>
              <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                {['INSTR()', 'SUBSTR()', 'CONCAT()', 'LENGTH()', 'LTRIM()', 'RTRIM()', 'TRIM()'].map((fn) => (
                  <span key={fn} className="bg-white dark:bg-[#0F172A] border border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200 px-1.5 py-0.5 rounded">
                    {fn}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-amber-800 dark:text-amber-300/90 leading-snug">
                Ogni altra funzione va concordata col docente. MAI REGEXP_*, LISTAGG, STRING_AGG, SPLIT_PART, DBMS_SQL.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
