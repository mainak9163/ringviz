'use client';

import { useMemo } from 'react';
import type { VirtualNode } from '@/lib/types/ring';
import { getNodeColor } from '@/lib/ring-ui';
import { useRingStore } from '@/store/use-ring-store';

const VIEWBOX_SIZE = 800;
const CENTER = VIEWBOX_SIZE / 2;
const OUTER_RADIUS = 250;
const INNER_RADIUS = 178;
const SEGMENT_RADIUS = 214;
const VIRTUAL_NODE_INNER_RADIUS = OUTER_RADIUS + 10;
const VIRTUAL_NODE_OUTER_RADIUS = OUTER_RADIUS + 28;
const KEY_RADIUS = INNER_RADIUS + 28;

type RingSegment = {
  physicalId: string;
  start: number;
  end: number;
};

function normalizeTurn(turn: number): number {
  const normalized = turn % 1;
  return normalized < 0 ? normalized + 1 : normalized;
}

function toPolar(turn: number, radius: number) {
  const angle = normalizeTurn(turn) * Math.PI * 2 - Math.PI / 2;

  return {
    x: CENTER + Math.cos(angle) * radius,
    y: CENTER + Math.sin(angle) * radius,
  };
}

function describeArc(start: number, end: number, radius: number): string {
  const startPoint = toPolar(start, radius);
  const endPoint = toPolar(end, radius);
  const span = end - start;
  const largeArcFlag = span > 0.5 ? 1 : 0;

  return [
    `M ${startPoint.x} ${startPoint.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endPoint.x} ${endPoint.y}`,
  ].join(' ');
}

function buildSegments(virtualNodes: VirtualNode[]): RingSegment[] {
  if (virtualNodes.length === 0) {
    return [];
  }

  return virtualNodes.map((virtualNode, index) => {
    const previousNode =
      index === 0 ? virtualNodes[virtualNodes.length - 1] : virtualNodes[index - 1];

    const start = previousNode.normalized;
    let end = virtualNode.normalized;

    if (end <= start) {
      end += 1;
    }

    return {
      physicalId: virtualNode.physicalId,
      start,
      end,
    };
  });
}

export default function RingVisualizer() {
  const { physicalNodes, virtualNodes, keys, lastDataMovedPercent } = useRingStore();

  const colorByNodeId = useMemo(() => {
    return new Map(
      physicalNodes.map((node, index) => [node.id, getNodeColor(index)])
    );
  }, [physicalNodes]);

  const segments = useMemo(() => buildSegments(virtualNodes), [virtualNodes]);
  const highlightedKeys = useMemo(() => {
    if (keys.length <= 12) {
      return keys;
    }

    const step = Math.max(1, Math.floor(keys.length / 12));
    return keys.filter((_, index) => index % step === 0).slice(0, 12);
  }, [keys]);
  const hasData = physicalNodes.length > 0;

  return (
    <div className="w-full max-w-[760px]">
      <svg
        viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
        className="h-auto w-full overflow-visible drop-shadow-[0_30px_80px_rgba(8,15,30,0.45)]"
        role="img"
        aria-label="Consistent hashing ring visualisation"
      >
        <defs>
          <radialGradient id="ringGlow" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
          <filter id="softGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <circle cx={CENTER} cy={CENTER} r={300} fill="url(#ringGlow)" />
        <circle cx={CENTER} cy={CENTER} r={OUTER_RADIUS} fill="none" stroke="#152236" strokeWidth={64} />
        <circle cx={CENTER} cy={CENTER} r={OUTER_RADIUS} fill="none" stroke="#24344d" strokeWidth={2} />

        {segments.map((segment, index) => (
          <path
            key={`${segment.physicalId}-${index}`}
            d={describeArc(segment.start, segment.end, SEGMENT_RADIUS)}
            fill="none"
            stroke={colorByNodeId.get(segment.physicalId) ?? '#38bdf8'}
            strokeWidth={38}
            strokeLinecap="butt"
            opacity={0.9}
          />
        ))}

        <circle cx={CENTER} cy={CENTER} r={INNER_RADIUS} fill="#020817" stroke="#1e293b" strokeWidth={2} />

        {virtualNodes.map((virtualNode) => {
          const innerPoint = toPolar(virtualNode.normalized, VIRTUAL_NODE_INNER_RADIUS);
          const outerPoint = toPolar(virtualNode.normalized, VIRTUAL_NODE_OUTER_RADIUS);

          return (
            <g key={virtualNode.id} filter="url(#softGlow)">
              <line
                x1={innerPoint.x}
                y1={innerPoint.y}
                x2={outerPoint.x}
                y2={outerPoint.y}
                stroke="#f8fafc"
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={0.92}
              />
              <circle cx={outerPoint.x} cy={outerPoint.y} r={2.6} fill="#f8fafc" opacity={0.95} />
            </g>
          );
        })}

        {keys.map((key) => {
          const point = toPolar(key.normalized, KEY_RADIUS);

          return (
            <circle
              key={key.id}
              cx={point.x}
              cy={point.y}
              r={4.6}
              fill={colorByNodeId.get(key.assignedTo) ?? '#f8fafc'}
              stroke="#020817"
              strokeWidth={1.4}
              opacity={0.55}
            />
          );
        })}

        {highlightedKeys.map((key) => {
          const point = toPolar(key.normalized, KEY_RADIUS);

          return (
            <circle
              key={`${key.id}-highlight`}
              cx={point.x}
              cy={point.y}
              r={7}
              fill={colorByNodeId.get(key.assignedTo) ?? '#f8fafc'}
              stroke="#f8fafc"
              strokeWidth={2.4}
              opacity={0.98}
              filter="url(#softGlow)"
            />
          );
        })}

        <text
          x={CENTER}
          y={CENTER - 18}
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="14"
          letterSpacing="0.24em"
        >
          HASH RING
        </text>
        <text
          x={CENTER}
          y={CENTER + 24}
          textAnchor="middle"
          fill="#f8fafc"
          fontSize="52"
          fontWeight="700"
        >
          {hasData ? physicalNodes.length : 0}
        </text>
        <text
          x={CENTER}
          y={CENTER + 54}
          textAnchor="middle"
          fill="#64748b"
          fontSize="15"
        >
          servers
        </text>
        <text
          x={CENTER}
          y={CENTER + 86}
          textAnchor="middle"
          fill="#38bdf8"
          fontSize="14"
          fontWeight="600"
        >
          {virtualNodes.length} checkpoints • {keys.length} keys
        </text>
        {keys.length > highlightedKeys.length && (
          <text
            x={CENTER}
            y={CENTER + 108}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="12"
          >
            Larger dots highlight a sample of mapped keys
          </text>
        )}
        {lastDataMovedPercent > 0 && (
          <text
            x={CENTER}
            y={CENTER + 132}
            textAnchor="middle"
            fill="#34d399"
            fontSize="14"
            fontWeight="600"
          >
            Last change moved {lastDataMovedPercent}% of keys
          </text>
        )}
      </svg>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-10 rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-300" />
            <p className="text-sm font-medium text-white">Colored slices</p>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Each slice is a real cache server&apos;s ownership range on the ring.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-10 items-center justify-center">
              <span className="h-5 w-[3px] rounded-full bg-slate-100" />
            </span>
            <p className="text-sm font-medium text-white">White checkpoints</p>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            These are virtual nodes: extra ring positions that help spread keys more evenly.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="h-3.5 w-3.5 rounded-full border-2 border-slate-950 bg-cyan-400" />
            <p className="text-sm font-medium text-white">Inner dots</p>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Each dot is a key. It belongs to the next checkpoint you hit moving clockwise.
          </p>
        </div>
      </div>
    </div>
  );
}
