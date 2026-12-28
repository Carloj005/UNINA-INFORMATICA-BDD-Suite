import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Sparkles, RotateCcw, X, MessageSquareWarning } from 'lucide-react';
import type { EditorAnnotation, ExerciseType, SchemaTable } from '../types';

interface Props {
  value: string;
  onChange: (next: string) => void;
  exerciseType: ExerciseType;
  schema?: SchemaTable[];
  placeholder?: string;
  errorLines?: number[];
  tutorAnnotations?: EditorAnnotation[];
  onClearTutorAnnotations?: () => void;
  hasAiSkeletonUndo?: boolean;
  onUndoAiSkeleton?: () => void;
  aiWatermarkActive?: boolean;
  minHeightPx?: number;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
}

interface Token {
  text: string;
  cls: string;
}

const LINE_HEIGHT = 22;
const PADDING_Y = 12;

const SQL_KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'NATURAL',
  'ON', 'USING', 'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'DISTINCT', 'ALL', 'ANY', 'SOME',
  'UNION', 'INTERSECT', 'EXCEPT', 'AS', 'AND', 'OR', 'NOT', 'IN', 'EXISTS', 'BETWEEN', 'LIKE', 'IS', 'NULL',
  'CREATE', 'REPLACE', 'VIEW', 'TABLE', 'ALTER', 'ADD', 'DROP', 'CONSTRAINT', 'PRIMARY', 'FOREIGN',
  'KEY', 'REFERENCES', 'UNIQUE', 'CHECK', 'ASSERTION', 'DEFAULT', 'NOTNULL', 'ON', 'DELETE', 'CASCADE',
  'SET', 'UPDATE', 'INSERT', 'INTO', 'VALUES', 'TRIGGER', 'BEFORE', 'AFTER', 'FOR', 'EACH', 'ROW',
  'WHEN', 'DECLARE', 'BEGIN', 'END', 'IF', 'THEN', 'ELSIF', 'ELSE', 'LOOP', 'WHILE', 'EXIT', 'CONTINUE',
  'PROCEDURE', 'FUNCTION', 'RETURN', 'RETURNS', 'CURSOR', 'OPEN', 'FETCH', 'CLOSE', 'EXECUTE', 'IMMEDIATE',
  'EXCEPTION', 'OTHERS', 'NO_DATA_FOUND', 'TOO_MANY_ROWS', 'RAISE', 'RAISE_APPLICATION_ERROR',
  'SYSDATE', 'DUAL', 'TRUE', 'FALSE', 'VARCHAR', 'VARCHAR2', 'CHAR', 'INTEGER', 'INT', 'NUMBER', 'NUMERIC',
  'DECIMAL', 'FLOAT', 'DATE', 'BOOLEAN', 'SYS_REFCURSOR', 'DBMS_OUTPUT', 'PUT_LINE',
  'NVL', 'EXTRACT', 'YEAR', 'MONTH', 'DAY',
]);

const AGG_FUNCS = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);

const ALLOWED_STR_FUNCS = new Set([
  'INSTR', 'SUBSTR', 'CONCAT', 'LENGTH', 'LTRIM', 'RTRIM', 'TRIM', 'UPPER', 'LOWER',
]);

const FORBIDDEN_SQL_WORDS = new Set([
  'WITH', 'OVER', 'RANK', 'DENSE_RANK', 'ROW_NUMBER', 'PARTITION', 'CASE', 'COALESCE',
  'LIMIT', 'OFFSET', 'ROWNUM', 'MINUS', 'LISTAGG', 'STRING_AGG', 'GROUP_CONCAT', 'SPLIT_PART',
  'REGEXP_LIKE', 'REGEXP_SUBSTR', 'REGEXP_REPLACE', 'REGEXP_COUNT', 'DBMS_SQL', 'BULK', 'COLLECT',
  'FORALL', 'COMPOUND', 'AUTONOMOUS_TRANSACTION', 'PRAGMA', 'TO_CHAR', 'DATE_PART',
]);

const AR_OPERATORS_REGEX = /^(⋈_θ|⋈|⟕|⟖|⟗|σ|π|ρ|ℱ|←|∪|∩|×|≠|≤|≥|∧|∨|<>|<=|>=|\\|÷|γ)/;

function collectArAssignedVars(code: string): Set<string> {
  const vars = new Set<string>();
  for (const line of code.split('\n')) {
    const clean = line.replace(/--.*$/, '');
    const m = clean.match(/^\s*([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*)\s*(?:←|<-)/);
    if (m) vars.add(m[1].toUpperCase());
  }
  return vars;
}

function tokenizeAllLines(
  code: string,
  exerciseType: ExerciseType,
  tableSet: Set<string>,
  colSet: Set<string>,
): Token[][] {
  const isAr = exerciseType === 'AR';
  const isRestruct = exerciseType === 'RISTRUTTURAZIONE';
  const arVars = isAr ? collectArAssignedVars(code) : new Set<string>();
  const rawLines = code.split('\n');
  let inBlockComment = false;

  return rawLines.map((line) => {
    const tokens: Token[] = [];
    let i = 0;

    const push = (text: string, cls: string) => {
      if (!text) return;
      const last = tokens[tokens.length - 1];
      if (last && last.cls === cls) {
        last.text += text;
      } else {
        tokens.push({ text, cls });
      }
    };

    while (i < line.length) {
      // Inside multi-line /* ... */ comment
      if (inBlockComment) {
        const endIdx = line.indexOf('*/', i);
        if (endIdx === -1) {
          push(line.slice(i), 'text-slate-500');
          break;
        }
        push(line.slice(i, endIdx + 2), 'text-slate-500');
        i = endIdx + 2;
        inBlockComment = false;
        continue;
      }

      // Single-line -- comment
      if (line[i] === '-' && line[i + 1] === '-') {
        push(line.slice(i), 'text-slate-500');
        break;
      }

      // Start of /* ... */ comment
      if (line[i] === '/' && line[i + 1] === '*') {
        const endIdx = line.indexOf('*/', i + 2);
        if (endIdx === -1) {
          push(line.slice(i), 'text-slate-500');
          inBlockComment = true;
          break;
        }
        push(line.slice(i, endIdx + 2), 'text-slate-500');
        i = endIdx + 2;
        continue;
      }

      // Single-quoted string literal '...'
      if (line[i] === "'") {
        let j = i + 1;
        while (j < line.length) {
          if (line[j] === "'" && line[j + 1] === "'") {
            j += 2;
          } else if (line[j] === "'") {
            j += 1;
            break;
          } else {
            j += 1;
          }
        }
        push(line.slice(i, j), 'text-orange-400');
        i = j;
        continue;
      }

      // Restructuring PK marker __ColName__
      if (isRestruct && line[i] === '_' && line[i + 1] === '_') {
        const endPk = line.indexOf('__', i + 2);
        if (endPk > i + 2) {
          push(line.slice(i, endPk + 2), 'text-emerald-400 underline decoration-emerald-500/70');
          i = endPk + 2;
          continue;
        }
      }

      // Oracle :NEW / :OLD bind references
      if (line[i] === ':' && /^[A-Za-z_]/.test(line.slice(i + 1))) {
        const m = line.slice(i).match(/^:[A-Za-z_][A-Za-z0-9_]*/);
        if (m) {
          const upper = m[0].toUpperCase();
          push(m[0], upper === ':NEW' || upper === ':OLD' ? 'text-pink-400' : 'text-violet-300');
          i += m[0].length;
          continue;
        }
      }

      // Oracle %NOTFOUND / %ROWTYPE / %TYPE / %FOUND
      if (line[i] === '%') {
        const m = line.slice(i).match(/^%[A-Za-z_]+/);
        if (m) {
          push(m[0], 'text-violet-300');
          i += m[0].length;
          continue;
        }
      }

      // Relational Algebra operators (also flag forbidden ÷ and γ in coral red!)
      const arMatch = line.slice(i).match(AR_OPERATORS_REGEX);
      if (arMatch) {
        const op = arMatch[0];
        if (op === '÷' || op === 'γ') {
          push(op, 'text-red-400 underline decoration-wavy decoration-red-500');
        } else {
          push(op, 'text-pink-400');
        }
        i += op.length;
        continue;
      }

      // Assignment / arrow / concatenation / comparisons
      if (line.slice(i, i + 2) === ':=') {
        push(':=', isAr ? 'text-red-400 underline decoration-wavy decoration-red-500' : 'text-pink-400');
        i += 2;
        continue;
      }
      if (line.slice(i, i + 2) === '<-' || line.slice(i, i + 2) === '->' || line.slice(i, i + 2) === '||' || line.slice(i, i + 2) === '!=') {
        push(line.slice(i, i + 2), 'text-pink-400');
        i += 2;
        continue;
      }
      if (line[i] === '→') {
        push('→', 'text-pink-400');
        i += 1;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(line[i]) && (i === 0 || !/[A-Za-zÀ-ÿ_]/.test(line[i - 1]))) {
        const m = line.slice(i).match(/^[0-9]+(?:\.[0-9]+)?/);
        if (m) {
          push(m[0], 'text-lime-300');
          i += m[0].length;
          continue;
        }
      }

      // Braces & parentheses
      if (line[i] === '{' || line[i] === '}') {
        push(line[i], 'text-amber-300');
        i += 1;
        continue;
      }
      if (line[i] === '(' || line[i] === ')') {
        push(line[i], 'text-slate-300');
        i += 1;
        continue;
      }

      // Identifiers & Keywords (supports Italian accents like Città, Priorità, Quantità)
      if (/[A-Za-zÀ-ÿ_]/.test(line[i])) {
        const m = line.slice(i).match(/^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*/);
        if (m) {
          const word = m[0];
          const upper = word.toUpperCase();
          let cls = 'text-slate-100';

          if (!isAr && !isRestruct && FORBIDDEN_SQL_WORDS.has(upper)) {
            cls = 'text-red-400 underline decoration-wavy decoration-red-500';
          } else if (isRestruct && (upper === 'FK' || upper === 'PK' || upper === 'NULL' || upper === 'NOT')) {
            cls = 'text-sky-400';
          } else if (tableSet.has(upper)) {
            cls = 'text-emerald-400';
          } else if (colSet.has(upper)) {
            cls = 'text-cyan-300';
          } else if (ALLOWED_STR_FUNCS.has(upper)) {
            cls = 'text-amber-300';
          } else if (AGG_FUNCS.has(upper)) {
            cls = 'text-amber-300';
          } else if (isAr && arVars.has(upper)) {
            cls = 'text-violet-300';
          } else if (isAr && (upper === 'AND' || upper === 'OR' || upper === 'NOT' || upper === 'IS' || upper === 'NULL')) {
            cls = 'text-sky-400';
          } else if (!isAr && !isRestruct && SQL_KEYWORDS.has(upper)) {
            cls = 'text-sky-400';
          } else if (isRestruct && line[i + word.length] === '(') {
            cls = 'text-emerald-400';
          }

          push(word, cls);
          i += word.length;
          continue;
        }
      }

      // Whitespace or punctuation
      push(line[i], 'text-slate-400');
      i += 1;
    }

    return tokens;
  });
}

export const CodeEditor: React.FC<Props> = ({
  value,
  onChange,
  exerciseType,
  schema = [],
  placeholder,
  errorLines = [],
  tutorAnnotations = [],
  onClearTutorAnnotations,
  hasAiSkeletonUndo = false,
  onUndoAiSkeleton,
  aiWatermarkActive = false,
  minHeightPx = 264,
  textareaRef: externalRef,
}) => {
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const taRef = externalRef || internalRef;

  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [cursorLine, setCursorLine] = useState(1);
  const [cursorCol, setCursorCol] = useState(1);
  const [expanded, setExpanded] = useState(false);

  const { tableSet, colSet } = useMemo(() => {
    const tSet = new Set<string>();
    const cSet = new Set<string>();
    for (const t of schema) {
      if (t?.name) tSet.add(t.name.toUpperCase());
      for (const c of t?.columns || []) {
        if (c?.name) cSet.add(c.name.toUpperCase());
      }
    }
    return { tableSet: tSet, colSet: cSet };
  }, [schema]);

  const errorLineSet = useMemo(() => new Set(errorLines.filter((n) => n > 0)), [errorLines]);

  const annotationByLine = useMemo(() => {
    const rank: Record<EditorAnnotation['severity'], number> = { error: 3, warn: 2, tip: 1 };
    const map = new Map<number, EditorAnnotation>();
    for (const ann of tutorAnnotations) {
      if (ann.line <= 0) continue;
      const prev = map.get(ann.line);
      if (!prev || (rank[ann.severity] || 0) > (rank[prev.severity] || 0)) {
        map.set(ann.line, ann);
      }
    }
    return map;
  }, [tutorAnnotations]);

  // Keep highlight overlay & gutter scroll synced when value changes programmatically (e.g. Undo / AI skeleton)
  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    setScrollTop(el.scrollTop);
    setScrollLeft(el.scrollLeft);
  }, [value]);

  const jumpToLine = (lineNum: number) => {
    const el = taRef.current;
    if (!el) return;
    const lines = value.split('\n');
    let offset = 0;
    for (let i = 0; i < Math.min(lineNum - 1, lines.length); i++) {
      offset += lines[i].length + 1;
    }
    el.focus();
    el.setSelectionRange(offset, offset);
    const targetScroll = Math.max(0, (lineNum - 3) * LINE_HEIGHT);
    el.scrollTop = targetScroll;
    setScrollTop(targetScroll);
    setCursorLine(lineNum);
    setCursorCol(1);
  };

  const tokenizedLines = useMemo(
    () => tokenizeAllLines(value, exerciseType, tableSet, colSet),
    [value, exerciseType, tableSet, colSet],
  );

  const lineCount = Math.max(1, tokenizedLines.length);

  const updateCursorMeta = (el: HTMLTextAreaElement) => {
    const pos = el.selectionStart ?? 0;
    const before = el.value.slice(0, pos);
    const linesBefore = before.split('\n');
    setCursorLine(linesBefore.length);
    setCursorCol(linesBefore[linesBefore.length - 1].length + 1);
  };

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    setScrollTop(el.scrollTop);
    setScrollLeft(el.scrollLeft);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = value.slice(0, start) + '  ' + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
        updateCursorMeta(el);
      });
    }
  };

  const heightPx = expanded ? Math.max(460, minHeightPx + 180) : minHeightPx;

  const langBadge =
    exerciseType === 'AR'
      ? 'Algebra Relazionale'
      : exerciseType === 'SQL'
        ? 'SQL ANSI'
        : exerciseType === 'VINCOLI'
          ? 'DDL & Assertion'
          : exerciseType === 'RISTRUTTURAZIONE'
            ? 'Schema Logico'
            : 'Oracle PL/SQL';

  return (
    <div className="rounded-lg border border-slate-300 dark:border-slate-700 bg-[#090F1C] overflow-hidden focus-within:ring-2 focus-within:ring-sky-500/50 focus-within:border-sky-500/60 transition-shadow">
      {/* Main Split: Line Number Gutter + Highlighted Textarea */}
      <div className="relative flex" style={{ height: `${heightPx}px` }}>
        {/* Synced Line Numbers Gutter */}
        <div
          aria-hidden="true"
          className="w-11 shrink-0 bg-[#060B15] border-r border-slate-800/90 overflow-hidden select-none relative"
        >
          <div
            style={{
              transform: `translate3d(0, ${-scrollTop}px, 0)`,
              paddingTop: `${PADDING_Y}px`,
              paddingBottom: '28px',
            }}
          >
            {Array.from({ length: lineCount }, (_, idx) => {
              const ln = idx + 1;
              const isErr = errorLineSet.has(ln);
              const ann = annotationByLine.get(ln);
              const isAct = ln === cursorLine;
              return (
                <div
                  key={ln}
                  style={{ height: `${LINE_HEIGHT}px`, lineHeight: `${LINE_HEIGHT}px` }}
                  className={`bdd-code-font pr-2 text-right text-[11px] tabular-nums flex items-center justify-end gap-1 ${
                    isErr || ann?.severity === 'error'
                      ? 'bg-red-500/25 text-red-400 font-bold'
                      : ann?.severity === 'warn'
                        ? 'bg-amber-500/20 text-amber-300 font-bold'
                        : ann?.severity === 'tip'
                          ? 'bg-purple-500/20 text-purple-300 font-bold'
                          : isAct
                            ? 'bg-sky-500/15 text-sky-400 font-bold'
                            : 'text-slate-500'
                  }`}
                >
                  {ann && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        ann.severity === 'error'
                          ? 'bg-red-400'
                          : ann.severity === 'warn'
                            ? 'bg-amber-400'
                            : 'bg-purple-400'
                      }`}
                    />
                  )}
                  <span>{ln}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Code Surface (Highlight Overlay + Transparent Caret Textarea) */}
        <div className="relative flex-1 min-w-0 overflow-hidden bg-[#090F1C]">
          {/* Active Line + Compiler Error Line Background Bands */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              style={{
                transform: `translate3d(0, ${-scrollTop}px, 0)`,
                paddingTop: `${PADDING_Y}px`,
              }}
            >
              {Array.from({ length: lineCount }, (_, idx) => {
                const ln = idx + 1;
                const isErr = errorLineSet.has(ln);
                const ann = annotationByLine.get(ln);
                const isAct = ln === cursorLine;
                return (
                  <div
                    key={ln}
                    style={{ height: `${LINE_HEIGHT}px` }}
                    className={
                      isErr || ann?.severity === 'error'
                        ? 'bg-red-500/15 border-l-2 border-red-500'
                        : ann?.severity === 'warn'
                          ? 'bg-amber-500/12 border-l-2 border-amber-400'
                          : ann?.severity === 'tip'
                            ? 'bg-purple-500/12 border-l-2 border-purple-400'
                            : isAct
                              ? 'bg-sky-400/[0.06]'
                              : ''
                    }
                  />
                );
              })}
            </div>
          </div>

          {/* Syntax Highlighted Layer */}
          <pre
            aria-hidden="true"
            className="bdd-code-layer pointer-events-none absolute inset-0 m-0 overflow-hidden"
          >
            <div
              style={{
                transform: `translate3d(${-scrollLeft}px, ${-scrollTop}px, 0)`,
                padding: `${PADDING_Y}px 14px 28px 14px`,
              }}
            >
              {value.length === 0 ? (
                <span className="text-slate-500 whitespace-pre-wrap">{placeholder || ''}</span>
              ) : (
                tokenizedLines.map((lineTokens, lIdx) => (
                  <div key={lIdx} style={{ minHeight: `${LINE_HEIGHT}px` }}>
                    {lineTokens.length === 0
                      ? '\u200B'
                      : lineTokens.map((tok, tIdx) => (
                          <span key={tIdx} className={tok.cls}>
                            {tok.text}
                          </span>
                        ))}
                  </div>
                ))
              )}
            </div>
          </pre>

          {/* Interactive Textarea (identical font metrics, transparent text, visible caret) */}
          <textarea
            ref={taRef}
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              updateCursorMeta(e.target);
            }}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            onKeyUp={(e) => updateCursorMeta(e.currentTarget)}
            onClick={(e) => updateCursorMeta(e.currentTarget)}
            onSelect={(e) => updateCursorMeta(e.currentTarget)}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            className="bdd-code-layer bdd-code-scroll absolute inset-0 w-full h-full m-0 bg-transparent text-transparent caret-sky-400 resize-none outline-none overflow-auto selection:bg-sky-500/35"
            style={{ padding: `${PADDING_Y}px 14px 28px 14px` }}
          />
        </div>
      </div>

      {/* Inline Tutor Line Annotations Panel (clickable jump-to-line) */}
      {tutorAnnotations.length > 0 && (
        <div className="bg-[#0B1224] border-t border-purple-500/35 px-3 py-2 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-purple-300 inline-flex items-center gap-1.5">
              <MessageSquareWarning className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span>Annotazioni del Tutor sulle Righe ({tutorAnnotations.length})</span>
            </span>
            {onClearTutorAnnotations && (
              <button
                type="button"
                onClick={onClearTutorAnnotations}
                title="Nascondi annotazioni visive (il watermark AI resta registrato)"
                className="text-[10px] text-slate-400 hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Chiudi note visive</span>
              </button>
            )}
          </div>
          <div className="space-y-1">
            {tutorAnnotations.map((ann, idx) => (
              <button
                key={`${ann.line}-${idx}`}
                type="button"
                onClick={() => jumpToLine(ann.line)}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-[11px] flex items-start gap-2 border cursor-pointer transition-colors ${
                  ann.severity === 'error'
                    ? 'bg-red-950/50 border-red-800/80 text-red-200 hover:bg-red-950/75'
                    : ann.severity === 'warn'
                      ? 'bg-amber-950/45 border-amber-800/80 text-amber-200 hover:bg-amber-950/70'
                      : 'bg-purple-950/45 border-purple-800/80 text-purple-200 hover:bg-purple-950/70'
                }`}
              >
                <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-black/30 shrink-0">
                  Riga {ann.line}
                </span>
                <span className="leading-snug">{ann.message}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Compact Editor Status & Syntax Legend Bar */}
      <div className="bg-[#060B15] border-t border-slate-800/90 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sky-400 font-semibold">{langBadge}</span>
          <span>
            Riga <strong className="text-slate-200">{cursorLine}</strong>, Col{' '}
            <strong className="text-slate-200">{cursorCol}</strong>
          </span>
          <span className="text-slate-500">·</span>
          <span>{lineCount} {lineCount === 1 ? 'riga' : 'righe'}</span>
          {aiWatermarkActive && (
            <span className="px-1.5 py-0.5 rounded bg-purple-950/70 border border-purple-700/70 text-purple-300 font-sans font-bold inline-flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" /> Watermark AI
            </span>
          )}
          {hasAiSkeletonUndo && onUndoAiSkeleton && (
            <button
              type="button"
              onClick={onUndoAiSkeleton}
              className="px-1.5 py-0.5 rounded bg-amber-950/70 hover:bg-amber-900/70 border border-amber-700/70 text-amber-200 font-sans font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-2.5 h-2.5" /> Annulla scheletro AI
            </button>
          )}
          {errorLineSet.size > 0 && (
            <span className="text-red-400 font-bold">
              · Errore riga {[...errorLineSet].sort((a, b) => a - b).join(', ')}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="hidden sm:inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Tabelle
          </span>
          <span className="hidden sm:inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-cyan-300" /> Colonne
          </span>
          <span className="hidden sm:inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-pink-400" /> Operatori
          </span>
          <span className="hidden md:inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-orange-400" /> Stringhe
          </span>
          <span className="hidden md:inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-slate-500" /> Commenti
          </span>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            title={expanded ? 'Riduci altezza editor' : 'Espandi altezza editor'}
            className="text-slate-400 hover:text-sky-400 inline-flex items-center gap-1 cursor-pointer pl-1"
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
            <span>{expanded ? 'Riduci' : 'Espandi'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
