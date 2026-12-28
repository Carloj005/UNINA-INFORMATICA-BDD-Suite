import React, { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import type { AgyModelInfo } from '../types';

interface Props {
  models: AgyModelInfo[];
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
  variant?: 'bar' | 'compact';
  onRefresh?: () => void;
}

interface ModelGroup {
  baseLabel: string;
  tier: string;
  isEffortGroup: boolean;
  options: { id: string; effort: string | null; fullLabel: string }[];
}

const EFFORT_ORDER = new Map([
  ['none', 0],
  ['low', 1],
  ['medium', 2],
  ['high', 3],
  ['xhigh', 4],
  ['max', 5],
]);

function parseBaseAndEffort(m: AgyModelInfo): { baseLabel: string; effort: string | null } {
  if (m.baseLabel) {
    return { baseLabel: m.baseLabel, effort: m.effort ?? null };
  }
  const match = m.label.trim().match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if (!match) return { baseLabel: m.label.trim(), effort: null };
  return { baseLabel: match[1].trim(), effort: match[2].trim() };
}

export function groupAgyModels(models: AgyModelInfo[]): ModelGroup[] {
  const map = new Map<string, ModelGroup>();
  for (const m of models) {
    const { baseLabel, effort } = parseBaseAndEffort(m);
    if (!map.has(baseLabel)) {
      map.set(baseLabel, {
        baseLabel,
        tier: m.tier || '',
        isEffortGroup: false,
        options: [],
      });
    }
    const g = map.get(baseLabel)!;
    g.options.push({ id: m.id, effort, fullLabel: m.label });
  }
  for (const g of map.values()) {
    const withEffort = g.options.filter((o) => o.effort !== null);
    g.isEffortGroup =
      withEffort.length > 0 &&
      withEffort.every((o) => EFFORT_ORDER.has((o.effort || '').toLowerCase()));
    if (g.isEffortGroup) {
      g.options.sort(
        (a, b) =>
          (EFFORT_ORDER.get((a.effort || '').toLowerCase()) ?? 99) -
          (EFFORT_ORDER.get((b.effort || '').toLowerCase()) ?? 99),
      );
    }
  }
  return [...map.values()];
}

export const ModelEffortPicker: React.FC<Props> = ({
  models,
  selectedModel,
  onSelectModel,
  variant = 'bar',
  onRefresh,
}) => {
  const groups = useMemo(() => groupAgyModels(models), [models]);

  const activeGroup = useMemo(() => {
    return (
      groups.find((g) => g.options.some((o) => o.id === selectedModel)) ||
      groups[0] ||
      null
    );
  }, [groups, selectedModel]);

  const activeOption = useMemo(() => {
    if (!activeGroup) return null;
    return activeGroup.options.find((o) => o.id === selectedModel) || activeGroup.options[0];
  }, [activeGroup, selectedModel]);

  const handleGroupChange = (baseLabel: string) => {
    const nextGroup = groups.find((g) => g.baseLabel === baseLabel);
    if (!nextGroup || nextGroup.options.length === 0) return;
    // Keep same effort when switching between families (e.g. Medium -> Medium)
    const curEffort = (activeOption?.effort || '').toLowerCase();
    const match =
      (curEffort && nextGroup.options.find((o) => (o.effort || '').toLowerCase() === curEffort)) ||
      nextGroup.options.find((o) => (o.effort || '').toLowerCase() === 'medium') ||
      nextGroup.options.find((o) => (o.effort || '').toLowerCase() === 'high') ||
      nextGroup.options[0];
    onSelectModel(match.id);
  };

  if (!activeGroup) return null;

  const hasSubOptions = activeGroup.options.length > 1 || activeGroup.options.some((o) => o.effort !== null);
  const subLabel = activeGroup.isEffortGroup ? 'Effort' : 'Variante';

  if (variant === 'compact') {
    return (
      <div className="space-y-1.5">
        <select
          value={activeGroup.baseLabel}
          onChange={(e) => handleGroupChange(e.target.value)}
          aria-label="Modello AI"
          className="w-full text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-md px-2.5 py-1.5 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
        >
          {groups.map((g) => (
            <option key={g.baseLabel} value={g.baseLabel}>
              {g.baseLabel}
            </option>
          ))}
        </select>

        {hasSubOptions && (
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
              {subLabel}:
            </span>
            {activeGroup.options.map((opt) => {
              const selected = opt.id === activeOption?.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectModel(opt.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#1B3A6B] dark:bg-sky-600 text-white border-transparent'
                      : 'bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-sky-500'
                  }`}
                >
                  {opt.effort || opt.fullLabel}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0 w-full">
      <div className="flex-1 min-w-[180px]">
        <select
          value={activeGroup.baseLabel}
          onChange={(e) => handleGroupChange(e.target.value)}
          aria-label="Modello AI"
          className="w-full text-xs font-semibold px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
        >
          {groups.map((g) => (
            <option key={g.baseLabel} value={g.baseLabel}>
              {g.baseLabel}
              {g.tier ? ` — ${g.tier}` : ''}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between sm:justify-start gap-1.5 shrink-0">
        {hasSubOptions && (
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
              {subLabel}:
            </span>
            <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] p-0.5 gap-0.5">
              {activeGroup.options.map((opt) => {
                const selected = opt.id === activeOption?.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectModel(opt.id)}
                    className={`px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#1B3A6B] dark:bg-sky-600 text-white shadow-2xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.effort || opt.fullLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            title="Aggiorna elenco modelli reali da agy models"
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300 hover:text-sky-500 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
