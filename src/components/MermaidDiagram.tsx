import React, { useEffect, useId, useRef, useState } from 'react';
import mermaid from 'mermaid';

let mermaidInitialized = false;

function initMermaid() {
  if (mermaidInitialized) return;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    themeVariables: {
      primaryColor: '#EFF6FF',
      primaryTextColor: '#0F172A',
      primaryBorderColor: '#93C5FD',
      lineColor: '#475569',
      secondaryColor: '#FEF3C7',
      tertiaryColor: '#ECFDF5',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      fontSize: '14px',
    },
  });
  mermaidInitialized = true;
}

function stripUnsafeSvgNodes(svgElement: Element) {
  const forbidden = svgElement.querySelectorAll('script, foreignObject');
  forbidden.forEach((el) => el.remove());
  const all = svgElement.querySelectorAll('*');
  all.forEach((node) => {
    for (const attr of Array.from(node.attributes)) {
      if (attr.name.toLowerCase().startsWith('on')) {
        node.removeAttribute(attr.name);
      }
      if (
        (attr.name === 'href' || attr.name === 'xlink:href') &&
        attr.value.trim().toLowerCase().startsWith('javascript:')
      ) {
        node.removeAttribute(attr.name);
      }
    }
  });
}

export const MermaidDiagram: React.FC<{ code: string; title?: string }> = ({
  code,
  title,
}) => {
  const uniqueId = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const renderDiagram = async () => {
      if (!code.trim() || !containerRef.current) return;
      initMermaid();
      setErrorMsg(null);
      try {
        const { svg } = await mermaid.render(`mmd-${uniqueId}-${Date.now()}`, code.trim());
        if (!active || !containerRef.current) return;
        const parser = new DOMParser();
        const doc = parser.parseFromString(svg, 'image/svg+xml');
        const svgEl = doc.documentElement;
        if (svgEl.tagName.toLowerCase() === 'svg') {
          stripUnsafeSvgNodes(svgEl);
          svgEl.setAttribute('style', 'max-width: 100%; height: auto;');
          containerRef.current.replaceChildren(document.importNode(svgEl, true));
        } else {
          setErrorMsg('Diagram structure could not be parsed.');
        }
      } catch {
        if (active) {
          setErrorMsg('Showing structured text outline for this concept map.');
        }
      }
    };
    renderDiagram();
    return () => {
      active = false;
    };
  }, [code, uniqueId]);

  if (errorMsg) {
    const lines = code
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('flowchart') && !l.startsWith('graph'));
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        {title && <p className="mb-2 text-xs font-medium text-slate-500">{title}</p>}
        <ul className="space-y-1.5 text-sm text-slate-700">
          {lines.map((line, i) => (
            <li key={i} className="font-mono text-xs">
              {line.replace(/\[|\]|"/g, '')}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/70 p-4">
      {title && <p className="mb-3 text-xs font-medium text-slate-500">{title}</p>}
      <div ref={containerRef} className="flex min-h-[180px] items-center justify-center" />
    </div>
  );
};
