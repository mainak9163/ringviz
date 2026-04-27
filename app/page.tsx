// app/page.tsx
// Main application page - puts everything together

'use client';

import { useEffect, useMemo, useState } from 'react';
import Controls from '@/components/controls';
import RingVisualizer from '@/components/ring-visualiser';
import type { RingFocusMode } from '@/lib/ring-ui';
import { buildOwnershipSummary, buildRingSegments, getNodeColor } from '@/lib/ring-ui';
import { useRingStore } from '@/store/use-ring-store';

const FOCUS_MODES: Array<{
  mode: RingFocusMode;
  label: string;
  title: string;
  description: string;
}> = [
  {
    mode: 'physical',
    label: 'Servers',
    title: 'Simple server view',
    description: 'A beginner-friendly summary that groups each server into one clean ownership slice.',
  },
  {
    mode: 'virtual',
    label: 'Virtual nodes',
    title: 'Virtual checkpoints',
    description: 'See the true ring structure: the same server appears in many places to smooth distribution.',
  },
  {
    mode: 'keys',
    label: 'Keys',
    title: 'Mapped keys',
    description: 'Look at every key currently on the ring and where each one lands.',
  },
];

export default function Home() {
  const { loadDemo, physicalNodes, virtualNodes, keys, lastDataMovedPercent } = useRingStore();
  const [focusMode, setFocusMode] = useState<RingFocusMode>('physical');

  useEffect(() => {
    if (physicalNodes.length === 0) {
      loadDemo();
    }
  }, [loadDemo, physicalNodes.length]);

  const ringSegments = useMemo(() => buildRingSegments(virtualNodes), [virtualNodes]);
  const ownershipSummary = useMemo(() => {
    return buildOwnershipSummary(
      physicalNodes.map((node) => node.id),
      ringSegments
    );
  }, [physicalNodes, ringSegments]);

  const nodeSummaries = useMemo(() => {
    const counts = new Map<string, number>();
    const ownershipByNodeId = new Map(
      ownershipSummary.map((segment) => [segment.physicalId, Math.round(segment.share * 100)])
    );

    keys.forEach((key) => {
      counts.set(key.assignedTo, (counts.get(key.assignedTo) ?? 0) + 1);
    });

    return physicalNodes.map((node, index) => {
      const keyCount = counts.get(node.id) ?? 0;

      return {
        ...node,
        color: getNodeColor(index),
        keyCount,
        ownershipPercentage: ownershipByNodeId.get(node.id) ?? 0,
      };
    });
  }, [keys, ownershipSummary, physicalNodes]);

  const sampleKeys = useMemo(() => {
    const nodeNameById = new Map(physicalNodes.map((node) => [node.id, node.name]));

    return keys.slice(0, 6).map((key) => ({
      ...key,
      ownerName: nodeNameById.get(key.assignedTo) ?? 'Unassigned',
    }));
  }, [keys, physicalNodes]);

  const movementSummary =
    lastDataMovedPercent > 0
      ? `${lastDataMovedPercent}% of keys moved after the last server change.`
      : keys.length > 0
        ? 'Keys stay stable until you add, remove, or rebalance servers.'
        : 'Load the example setup to see a working ring with keys already mapped.';
  const selectedFocus = FOCUS_MODES.find((item) => item.mode === focusMode) ?? FOCUS_MODES[0];

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-[1720px] flex-col gap-6 p-4 lg:p-6 xl:flex-row">
        <Controls />

        <section className="flex min-h-[calc(100vh-2rem)] flex-1 flex-col rounded-[32px] border border-white/10 bg-slate-950/70 p-5 shadow-[0_24px_90px_rgba(2,6,23,0.45)] backdrop-blur lg:p-6">
          <header className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-300/80">
                Consistent hashing visual guide
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white lg:text-4xl">
                See how keys find a server without moving everything
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 lg:text-base">
                Start with the simple server view, then drill into virtual nodes, then inspect the
                keys. Each mode reveals one extra layer of detail.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="max-w-sm rounded-2xl border border-emerald-400/15 bg-emerald-400/10 px-4 py-3">
                <div className="text-[11px] uppercase tracking-[0.2em] text-emerald-200/70">
                  Why this helps
                </div>
                <div className="mt-1 text-sm font-medium leading-6 text-emerald-50">
                  {movementSummary}
                </div>
              </div>
            </div>
          </header>

          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Servers
              </div>
              <div className="mt-3 text-4xl font-semibold text-white">{physicalNodes.length}</div>
              <p className="mt-2 text-sm text-slate-400">These are the real cache machines, also called physical nodes.</p>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Checkpoints
              </div>
              <div className="mt-3 text-4xl font-semibold text-white">{virtualNodes.length}</div>
              <p className="mt-2 text-sm text-slate-400">
                These are virtual nodes: extra ring positions that help the servers share load more evenly.
              </p>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Keys
              </div>
              <div className="mt-3 text-4xl font-semibold text-white">{keys.length}</div>
              <p className="mt-2 text-sm text-slate-400">
                Keys are the data items being placed, like user IDs, session IDs, or cache records.
              </p>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Last move
              </div>
              <div className="mt-3 text-4xl font-semibold text-white">
                {lastDataMovedPercent > 0 ? `${lastDataMovedPercent}%` : '0%'}
              </div>
              <p className="mt-2 text-sm text-slate-400">
                Only the keys in the affected ranges remap when the server list changes.
              </p>
            </div>
          </div>

          <div className="mt-6 grid flex-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.9),rgba(2,6,23,0.95))] p-4 sm:p-6">
              <div className="flex flex-col gap-4 border-b border-white/10 pb-5">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Choose one layer
                  </div>
                  <h3 className="mt-2 text-xl font-semibold text-white">{selectedFocus.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-400">{selectedFocus.description}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  {FOCUS_MODES.map((item) => {
                    const isActive = item.mode === focusMode;

                    return (
                      <button
                        key={item.mode}
                        type="button"
                        onClick={() => setFocusMode(item.mode)}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                          isActive
                            ? 'border-cyan-300 bg-cyan-300 text-slate-950'
                            : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex min-h-[560px] items-center justify-center pt-6">
                <RingVisualizer mode={focusMode} />
              </div>
            </div>

            <aside className="space-y-4">
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-base font-semibold text-white">What you&apos;re looking at</h3>
                <p className="mt-1 text-sm text-slate-400">
                  The active layer is the one you selected above. Each mode hides the other ring details so it is easier to study one concept at a time.
                </p>

                <div className="mt-5 space-y-3">
                  {focusMode === 'physical' && (
                    <>
                      <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-4">
                        <div className="text-sm font-medium text-white">Server</div>
                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          A real cache machine that stores part of the data.
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-4">
                        <div className="text-sm font-medium text-white">Why this view looks simple</div>
                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          Each server is grouped into one clean slice here, so beginners can read total ownership without the virtual-node fragmentation.
                        </p>
                      </div>
                    </>
                  )}

                  {focusMode === 'virtual' && (
                    <>
                      <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-4">
                        <div className="text-sm font-medium text-white">Virtual node</div>
                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          A checkpoint for a server on the ring. One real server usually has many of them.
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-4">
                        <div className="text-sm font-medium text-white">Why they matter</div>
                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          More checkpoints break one server into many small slices, which usually makes distribution smoother.
                        </p>
                      </div>
                    </>
                  )}

                  {focusMode === 'keys' && (
                    <>
                      <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-4">
                        <div className="text-sm font-medium text-white">Key</div>
                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          A piece of data, like <span className="font-mono text-slate-300">user:12345</span>, that moves clockwise to the next virtual node.
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-4">
                        <div className="text-sm font-medium text-white">What this mode shows</div>
                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          This mode shows every key on the ring so you can see the full placement pattern at once.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-base font-semibold text-white">Current details</h3>
                <p className="mt-1 text-sm text-slate-400">{selectedFocus.description}</p>

                {focusMode === 'physical' && (
                  <div className="mt-5 space-y-3">
                    {nodeSummaries.map((node) => (
                      <div
                        key={node.id}
                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: node.color }}
                            />
                            <div className="font-medium text-white">{node.name}</div>
                          </div>
                          <div className="text-sm font-semibold text-cyan-200">{node.ownershipPercentage}%</div>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(node.ownershipPercentage, node.ownershipPercentage > 0 ? 8 : 0)}%`,
                              backgroundColor: node.color,
                            }}
                          />
                        </div>
                        <div className="mt-2 text-xs text-slate-400">
                          Owns about {node.ownershipPercentage}% of the ring
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {focusMode === 'virtual' && (
                  <div className="mt-5 space-y-3">
                    {nodeSummaries.map((node) => (
                      <div
                        key={node.id}
                        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-4"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: node.color }}
                          />
                          <div className="font-medium text-white">{node.name}</div>
                        </div>
                        <div className="mt-2 text-sm text-slate-300">
                          {node.virtualNodesCount} virtual nodes
                        </div>
                        <div className="mt-1 text-xs text-slate-400">
                          This server appears {node.virtualNodesCount} times around the ring.
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {focusMode === 'keys' && (
                  <div className="mt-5 space-y-3">
                    {sampleKeys.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-white/10 px-4 py-5 text-sm text-slate-400">
                        Add some keys or load the example setup to make this list appear.
                      </div>
                    )}

                    {sampleKeys.map((key) => {
                      const owner = nodeSummaries.find((node) => node.id === key.assignedTo);

                      return (
                        <div
                          key={key.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-4"
                        >
                          <div>
                            <div className="font-mono text-sm text-white">{key.value}</div>
                            <div className="mt-1 text-xs text-slate-400">Mapped example key</div>
                          </div>
                          <div
                            className="rounded-full px-3 py-1 text-xs font-semibold"
                            style={{
                              backgroundColor: `${owner?.color ?? '#38bdf8'}22`,
                              color: owner?.color ?? '#bae6fd',
                            }}
                          >
                            {key.ownerName}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
