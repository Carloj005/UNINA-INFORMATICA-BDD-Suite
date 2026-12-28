import React, { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';

interface Props {
  chart: string;
  className?: string;
  isDark?: boolean;
}

export const MermaidDiagram: React.FC<Props> = ({ chart, className = '', isDark }) => {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [domDark, setDomDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : true,
  );

  // Watch html.dark class changes so Mermaid re-renders automatically when user toggles theme!
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const obs = new MutationObserver(() => {
      setDomDark(document.documentElement.classList.contains('dark'));
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  const darkActive = isDark ?? domDark;

  useEffect(() => {
    let active = true;
    const render = async () => {
      if (!chart?.trim()) {
        setSvg('');
        setError('');
        return;
      }
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: darkActive ? 'dark' : 'neutral',
          securityLevel: 'strict',
          fontFamily: 'Inter, system-ui, sans-serif',
        });
        const { svg: out } = await mermaid.render(`mmd_${rawId}_${Date.now()}`, chart);
        if (active) {
          setSvg(out);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Errore rendering Mermaid');
        }
      }
    };
    render();
    return () => {
      active = false;
    };
  }, [chart, rawId, darkActive]);

  if (error) {
    return (
      <div className={`text-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-lg p-3 ${className}`}>
        <div className="font-semibold mb-1">Anteprima diagramma:</div>
        <pre className="whitespace-pre-wrap text-[11px] overflow-x-auto">{chart}</pre>
      </div>
    );
  }

  return (
    <div
      className={`overflow-x-auto max-w-full bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700/80 rounded-lg p-3 flex justify-center ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};
