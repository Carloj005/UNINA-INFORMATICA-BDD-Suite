import React, { useEffect, useState } from 'react';
import { BookOpen, FileText, Loader2, Search, ChevronDown, ChevronRight } from 'lucide-react';
import { renderSafeMarkdown } from '../utils/safeMarkdown';
import type { ReportMeta } from '../types';
import { api } from '../api';
import { MermaidDiagram } from './MermaidDiagram';

interface Props {
  reports: ReportMeta[];
  initialSlug?: string | null;
}

function splitMermaidChunks(md: string): { type: 'md' | 'mermaid'; content: string }[] {
  const chunks: { type: 'md' | 'mermaid'; content: string }[] = [];
  const regex = /```mermaid\n([\s\S]*?)```/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(md)) !== null) {
    if (match.index > lastIdx) {
      chunks.push({ type: 'md', content: md.slice(lastIdx, match.index) });
    }
    chunks.push({ type: 'mermaid', content: match[1].trim() });
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < md.length) {
    chunks.push({ type: 'md', content: md.slice(lastIdx) });
  }
  return chunks;
}

export const ReportReaderView: React.FC<Props> = ({ reports, initialSlug }) => {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialSlug || reports[0]?.slug || '00_MASTER_REPORT_PATTERN_E_TRUCCHI',
  );
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (initialSlug) setSelectedSlug(initialSlug);
  }, [initialSlug]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.getReportContent(selectedSlug);
        if (active) setContent(res.content);
      } catch (err) {
        if (active) setContent(`> Errore nel caricamento del report: ${err instanceof Error ? err.message : ''}`);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [selectedSlug]);

  // Fix Bug #10: intercept relative .md links inside rendered report HTML and switch selectedSlug
  const handleContentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (!href || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('#')) return;
    if (href.toLowerCase().includes('.md')) {
      e.preventDefault();
      const cleaned = href.split('#')[0].replace(/^\.\//, '').replace(/^\.\.\//, '');
      const base = cleaned.split('/').pop()?.replace(/\.md$/i, '') || '';
      const matched = reports.find(
        (r) =>
          r.slug === base ||
          r.slug === cleaned.replace(/\.md$/i, '') ||
          r.rel.endsWith(cleaned) ||
          r.rel.toLowerCase().endsWith(`${base.toLowerCase()}.md`),
      );
      if (matched) {
        setSelectedSlug(matched.slug);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const currentDoc = reports.find((r) => r.slug === selectedSlug);
  const filteredReports = reports.filter((r) => r.title.toLowerCase().includes(filter.toLowerCase()));
  const chunks = splitMermaidChunks(content);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Sidebar Document List (collapsible on mobile/tablet) */}
      <div className="lg:col-span-4 xl:col-span-3 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xs space-y-3 lg:sticky lg:top-20">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="w-full flex items-center justify-between gap-2 text-left lg:cursor-default cursor-pointer"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-[#1B3A6B] dark:text-sky-400">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Report &amp; Playbook ({reports.length})</span>
          </div>
          <span className="lg:hidden text-slate-400">
            {mobileMenuOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </span>
        </button>

        {!mobileMenuOpen && currentDoc && (
          <div className="lg:hidden text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-[#0F172A] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 truncate">
            Aperto: <strong className="text-slate-900 dark:text-slate-100">{currentDoc.title}</strong>
          </div>
        )}

        <div className={`${mobileMenuOpen ? 'block' : 'hidden'} lg:block space-y-3`}>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filtra documenti..."
              className="w-full text-xs pl-8 pr-2.5 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1 max-h-[65vh] overflow-y-auto">
            {filteredReports.map((r) => (
              <button
                key={r.slug}
                type="button"
                onClick={() => {
                  setSelectedSlug(r.slug);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-start gap-2 cursor-pointer ${
                  selectedSlug === r.slug
                    ? 'bg-[#1B3A6B] dark:bg-sky-600 text-white font-semibold'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-80" />
                <div className="min-w-0">
                  <div className="leading-snug">{r.title}</div>
                  <div
                    className={`text-[10px] ${
                      selectedSlug === r.slug ? 'text-sky-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {r.category} · {(r.size / 1024).toFixed(0)} KB
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Document Viewer */}
      <div
        onClick={handleContentClick}
        className="lg:col-span-8 xl:col-span-9 min-w-0 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 shadow-xs min-h-[70vh] overflow-x-auto"
      >
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500 dark:text-slate-400 text-sm gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Caricamento documento...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {chunks.map((ch, idx) =>
              ch.type === 'mermaid' ? (
                <MermaidDiagram key={idx} chart={ch.content} />
              ) : (
                <div
                  key={idx}
                  className="prose-bdd text-sm"
                  dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(ch.content) }}
                />
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
};
