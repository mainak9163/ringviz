'use client';

import { useMemo } from 'react';
import type { RingFocusMode } from '@/lib/ring-ui';
import { buildOwnershipSummary, buildRingSegments, getNodeColor } from '@/lib/ring-ui';
import { useRingStore } from '@/store/use-ring-store';

const VIEWBOX_SIZE = 800;
const CENTER = VIEWBOX_SIZE / 2;
const OUTER_RADIUS = 250;
const INNER_RADIUS = 178;
const SEGMENT_RADIUS = 214;
const KEY_RADIUS = INNER_RADIUS + 28;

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

type RingVisualizerProps = {
  mode: RingFocusMode;
};

export default function RingVisualizer({ mode }: RingVisualizerProps) {
  const { physicalNodes, virtualNodes, keys, lastDataMovedPercent } = useRingStore();

  const colorByNodeId = useMemo(
    () => new Map(physicalNodes.map((node, index) => [node.id, getNodeColor(index)])),
    [physicalNodes]
  );

  const segments = useMemo(() => buildRingSegments(virtualNodes), [virtualNodes]);
  const ownershipSummary = useMemo(
    () => buildOwnershipSummary(physicalNodes.map((n) => n.id), segments),
    [physicalNodes, segments]
  );

  const hasData = physicalNodes.length > 0;

  const centerCount =
    mode === 'physical' ? physicalNodes.length
    : mode === 'virtual' ? virtualNodes.length
    : keys.length;

  const centerLabel =
    mode === 'physical' ? 'SERVERS'
    : mode === 'virtual' ? 'VIRTUAL NODES'
    : 'KEYS';

  const centerUnit =
    mode === 'physical' ? 'servers'
    : mode === 'virtual' ? 'checkpoints'
    : 'keys';

  const captionPrimary =
    mode === 'physical' ? 'Each clean slice shows total ownership for one server.'
    : mode === 'virtual' ? 'Each colored dot is one virtual node position on the ring.'
    : 'Every key currently on the ring is visible here.';

  const captionSecondary =
    mode === 'virtual' ? 'The same server color repeats because one server gets many virtual nodes.'
    : mode === 'physical' ? 'This is a simplified total-ownership view for beginners.'
    : null;

  return (
    // key={mode} forces a full remount on every mode switch — eliminates any
    // stale render where dots from the previous mode bleed through.
    <div key={mode} className="flex w-full max-w-[760px] flex-col items-center gap-4">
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
        </defs>

        {/* Background glow + ring track */}
        <circle cx={CENTER} cy={CENTER} r={300} fill="url(#ringGlow)" />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={OUTER_RADIUS}
          fill="none"
          stroke={mode === 'physical' ? '#152236' : '#132033'}
          strokeWidth={64}
        />
        <circle cx={CENTER} cy={CENTER} r={OUTER_RADIUS} fill="none" stroke="#24344d" strokeWidth={2} />

        {/* ── PHYSICAL MODE: colored ownership arcs ── */}
        {mode === 'physical' &&
          ownershipSummary.map((segment, index) => (
            <path
              key={`${segment.physicalId}-${index}`}
              d={describeArc(segment.start, segment.end, SEGMENT_RADIUS)}
              fill="none"
              stroke={colorByNodeId.get(segment.physicalId) ?? '#38bdf8'}
              strokeWidth={40}
              strokeLinecap="butt"
              opacity={0.96}
            />
          ))}

        {/* ── VIRTUAL MODE: dark track + colored dots ── */}
        {mode === 'virtual' && (
          <circle
            cx={CENTER}
            cy={CENTER}
            r={SEGMENT_RADIUS}
            fill="none"
            stroke="#22324a"
            strokeWidth={38}
            opacity={0.92}
          />
        )}

        {/* Inner black hole — drawn above arcs so center stays clean */}
        <circle cx={CENTER} cy={CENTER} r={INNER_RADIUS} fill="#020817" stroke="#1e293b" strokeWidth={2} />

        {mode === 'virtual' &&
          virtualNodes.map((virtualNode) => {
            const markerRadius = SEGMENT_RADIUS + (virtualNode.hash % 2 === 0 ? -8 : 8);
            const point = toPolar(virtualNode.normalized, markerRadius);
            const color = colorByNodeId.get(virtualNode.physicalId) ?? '#f8fafc';
            return (
              <circle
                key={virtualNode.id}
                cx={point.x}
                cy={point.y}
                r={5.4}
                fill={color}
                stroke="#e2e8f0"
                strokeWidth={1.4}
                opacity={0.98}
              />
            );
          })}

        {/* ── KEYS MODE: colored key dots on ring ── */}
        {mode === 'keys' &&
          keys.map((key) => {
            const point = toPolar(key.normalized, KEY_RADIUS);
            return (
              <circle
                key={key.id}
                cx={point.x}
                cy={point.y}
                r={7.2}
                fill={colorByNodeId.get(key.assignedTo) ?? '#f8fafc'}
                stroke="#f8fafc"
                strokeWidth={2.2}
                opacity={0.98}
              />
            );
          })}

        {/* Center label + count */}
        <text x={CENTER} y={CENTER - 24} textAnchor="middle" fill="#94a3b8" fontSize="14" letterSpacing="0.24em">
          {centerLabel}
        </text>
        <text x={CENTER} y={CENTER + 24} textAnchor="middle" fill="#f8fafc" fontSize="56" fontWeight="700">
          {hasData ? centerCount : 0}
        </text>
        <text x={CENTER} y={CENTER + 56} textAnchor="middle" fill="#64748b" fontSize="15">
          {centerUnit}
        </text>
      </svg>

      {/* Caption below the ring — no overflow issues */}
      <div className="flex flex-col items-center gap-1 px-4 text-center">
        <p className="text-sm font-semibold text-cyan-300">{captionPrimary}</p>
        {captionSecondary && (
          <p className="text-xs text-slate-400">{captionSecondary}</p>
        )}
        {lastDataMovedPercent > 0 && (
          <p className="mt-1 text-sm font-semibold text-emerald-400">
            Last change moved {lastDataMovedPercent}% of keys
          </p>
        )}
      </div>
    </div>
  );
}