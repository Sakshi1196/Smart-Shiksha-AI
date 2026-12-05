import React, { useState } from 'react';
import type { StudySheetData } from '../shared/schemas';

const TONE_STYLES: Record<
  'blue' | 'amber' | 'emerald' | 'slate',
  { fill: string; stroke: string; text: string; badge: string }
> = {
  blue: {
    fill: '#EFF6FF',
    stroke: '#2563EB',
    text: '#1E3A8A',
    badge: '#DBEAFE',
  },
  amber: {
    fill: '#FFFBEB',
    stroke: '#D97706',
    text: '#78350F',
    badge: '#FEF3C7',
  },
  emerald: {
    fill: '#ECFDF5',
    stroke: '#059669',
    text: '#064E3B',
    badge: '#D1FAE5',
  },
  slate: {
    fill: '#F8FAFC',
    stroke: '#475569',
    text: '#0F172A',
    badge: '#E2E8F0',
  },
};

export const ConceptSvgDiagram: React.FC<{
  spec: StudySheetData['diagramSpec'];
}> = ({ spec }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const nodes = spec.nodes.slice(0, 4);

  // Position nodes cleanly in a 760x260 SVG stage
  const positions =
    spec.layout === 'cycle' && nodes.length === 4
      ? [
          { x: 185, y: 66 },
          { x: 575, y: 66 },
          { x: 575, y: 194 },
          { x: 185, y: 194 },
        ]
      : nodes.map((_, idx) => {
          const count = Math.max(nodes.length, 1);
          const colWidth = 720 / count;
          return {
            x: 20 + colWidth * idx + colWidth / 2,
            y: 128,
          };
        });

  const posById = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, idx) => {
    posById.set(n.id, positions[idx]);
  });

  const activeNode = nodes.find((n) => n.id === selectedId) ?? null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-900">{spec.title}</h4>
          <p className="text-xs text-slate-500">{spec.caption}</p>
        </div>
        <span className="text-xs font-medium text-slate-500">Tap any node to inspect</span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 760 260"
          className="h-auto w-full min-w-[540px]"
          role="img"
          aria-label={spec.title}
        >
          <defs>
            <marker
              id="smartstudy-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
            </marker>
          </defs>

          {/* Subtle coordinate grid */}
          <rect x="0" y="0" width="760" height="260" rx="10" fill="#F8FAFC" />

          {/* Connecting Arrows */}
          {spec.links.map((link, idx) => {
            const p1 = posById.get(link.from);
            const p2 = posById.get(link.to);
            if (!p1 || !p2) return null;
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            const startX = p1.x + ux * 68;
            const startY = p1.y + uy * 32;
            const endX = p2.x - ux * 74;
            const endY = p2.y - uy * 36;
            const midX = (startX + endX) / 2;
            const midY = (startY + endY) / 2 - 10;

            return (
              <g key={`${link.from}-${link.to}-${idx}`}>
                <line
                  x1={startX}
                  y1={startY}
                  x2={endX}
                  y2={endY}
                  stroke="#64748B"
                  strokeWidth="2"
                  markerEnd="url(#smartstudy-arrow)"
                />
                {link.label && (
                  <text
                    x={midX}
                    y={midY}
                    textAnchor="middle"
                    fill="#475569"
                    fontSize="11"
                    fontWeight="500"
                  >
                    {link.label.slice(0, 22)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Concept Nodes */}
          {nodes.map((node, idx) => {
            const pos = positions[idx];
            const palette = TONE_STYLES[node.tone] ?? TONE_STYLES.blue;
            const isSelected = selectedId === node.id;
            const boxW = 152;
            const boxH = 74;
            return (
              <g
                key={node.id}
                transform={`translate(${pos.x - boxW / 2}, ${pos.y - boxH / 2})`}
                onClick={() => setSelectedId(isSelected ? null : node.id)}
                className="cursor-pointer"
              >
                <rect
                  width={boxW}
                  height={boxH}
                  rx="10"
                  fill={palette.fill}
                  stroke={palette.stroke}
                  strokeWidth={isSelected ? '2.5' : '1.5'}
                />
                <text
                  x={boxW / 2}
                  y="28"
                  textAnchor="middle"
                  fill={palette.text}
                  fontSize="12.5"
                  fontWeight="700"
                >
                  {node.label.slice(0, 21)}
                </text>
                <text
                  x={boxW / 2}
                  y="50"
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="10.5"
                >
                  {node.sublabel.slice(0, 24)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {activeNode && (
        <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm">
          <div>
            <span className="font-semibold text-slate-900">{activeNode.label}: </span>
            <span className="text-slate-700">{activeNode.sublabel}</span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="text-xs font-medium text-blue-700 hover:underline"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
};
