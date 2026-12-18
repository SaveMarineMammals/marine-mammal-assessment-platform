import { useEffect, useId, useRef, useState } from 'react';

interface MermaidDiagramProps {
  chart: string;
}

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const renderCountRef = useRef(0);
  const diagramId = useId().replace(/:/g, '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) {
      return;
    }

    renderCountRef.current += 1;
    const renderId = `mermaid-${diagramId}-${renderCountRef.current}`;

    setError(null);
    container.replaceChildren();

    void import('mermaid')
      .then(async (module) => {
        const mermaid = module.default;
        mermaid.initialize({
          startOnLoad: false,
          theme: 'base',
          securityLevel: 'strict',
          themeVariables: {
            primaryColor: '#e2f3f8',
            primaryTextColor: '#0b1f2a',
            primaryBorderColor: '#0f6e8c',
            lineColor: '#0f6e8c',
            secondaryColor: '#f4fbfd',
            tertiaryColor: '#ffffff',
            fontFamily: 'IBM Plex Sans, Segoe UI, system-ui, sans-serif',
            fontSize: '14px',
          },
          flowchart: {
            useMaxWidth: false,
            padding: 12,
            rankSpacing: 32,
          },
        });

        const { svg } = await mermaid.render(renderId, chart.trim());
        if (cancelled) {
          return;
        }

        container.innerHTML = svg;
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to render diagram.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chart, diagramId]);

  return (
    <div className="mermaid-diagram" role="img" aria-label="Workflow diagram">
      {error ? <p className="hint">{error}</p> : null}
      <div ref={containerRef} className="mermaid-diagram__canvas" />
    </div>
  );
}
