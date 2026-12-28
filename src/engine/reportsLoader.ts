import type { ReportMeta } from '../types';

const REPORT_LOADERS = import.meta.glob('../../content/reports/**/*.md', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>;

const REPORT_FILES: Omit<ReportMeta, 'exists' | 'size'>[] = [
  { slug: '00_MASTER_REPORT_PATTERN_E_TRUCCHI', title: '00 — Master Report: Pattern, Ripetizioni & Anti-AI', category: 'Master', rel: '00_MASTER_REPORT_PATTERN_E_TRUCCHI.md' },
  { slug: '01_PERCORSO_ZERO_A_30L', title: '01 — Percorso Zero → 30 e Lode (7/14/30 giorni)', category: 'Percorso', rel: '01_PERCORSO_ZERO_A_30L.md' },
  { slug: '02_PLAYBOOK_ESERCIZIO_1_ALGEBRA', title: '02 — Playbook Ex 1: Algebra Relazionale', category: 'Playbook', rel: '02_PLAYBOOK_ESERCIZIO_1_ALGEBRA.md' },
  { slug: '03_PLAYBOOK_ESERCIZIO_2_SQL', title: '03 — Playbook Ex 2: SQL & Viste', category: 'Playbook', rel: '03_PLAYBOOK_ESERCIZIO_2_SQL.md' },
  { slug: '04_PLAYBOOK_ESERCIZIO_3_VINCOLI', title: '04 — Playbook Ex 3: Vincoli & Assertion', category: 'Playbook', rel: '04_PLAYBOOK_ESERCIZIO_3_VINCOLI.md' },
  { slug: '05_PLAYBOOK_ESERCIZIO_4_RISTRUTTURAZIONE', title: '05 — Playbook Ex 4: Ristrutturazione UML & Logico', category: 'Playbook', rel: '05_PLAYBOOK_ESERCIZIO_4_RISTRUTTURAZIONE.md' },
  { slug: '06_PLAYBOOK_ESERCIZIO_5_TRIGGER', title: '06 — Playbook Ex 5: Trigger Oracle PL/SQL', category: 'Playbook', rel: '06_PLAYBOOK_ESERCIZIO_5_TRIGGER.md' },
  { slug: '07_PLAYBOOK_ESERCIZIO_6_7_PLSQL_DINAMICO', title: '07 — Playbook Ex 6–7: PL/SQL & SQL Dinamico', category: 'Playbook', rel: '07_PLAYBOOK_ESERCIZIO_6_7_PLSQL_DINAMICO.md' },
  { slug: 'INDICE_TRACCE_E_RIPETIZIONI', title: 'Indice Cronologico 15 Tracce & Ripetizioni', category: 'Archivio', rel: 'tracce-risolte/INDICE_TRACCE_E_RIPETIZIONI.md' },
  { slug: '2022-2023_TRACCE_RISOLTE', title: 'Archivio Soluzioni 2022–2023 (8 prove)', category: 'Archivio', rel: 'tracce-risolte/2022-2023_TRACCE_RISOLTE.md' },
  { slug: '2024-2026_TRACCE_RISOLTE', title: 'Archivio Soluzioni 2024–2026 (7 prove)', category: 'Archivio', rel: 'tracce-risolte/2024-2026_TRACCE_RISOLTE.md' },
];

const contentCache = new Map<string, string>();

export function getReportsMeta(): ReportMeta[] {
  return REPORT_FILES.map((meta) => {
    const key = `../../content/reports/${meta.rel}`;
    const exists = Boolean(REPORT_LOADERS[key]);
    const cached = contentCache.get(meta.slug);
    return {
      ...meta,
      exists,
      size: cached ? cached.length : 1,
    };
  });
}

export async function getReportContentBySlug(slug: string): Promise<ReportMeta & { content: string }> {
  const meta = REPORT_FILES.find((f) => f.slug === slug);
  if (!meta) throw new Error('Documento non trovato.');
  const key = `../../content/reports/${meta.rel}`;
  const loader = REPORT_LOADERS[key];
  if (!loader) throw new Error('File report non trovato nel bundle.');

  let content = contentCache.get(slug);
  if (content === undefined) {
    content = await loader();
    contentCache.set(slug, content);
  }
  return {
    ...meta,
    exists: true,
    size: content.length,
    content,
  };
}
