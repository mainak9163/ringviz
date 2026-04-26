// components/Controls.tsx
// Left sidebar controls - all user interactions

'use client';

import { useMemo, useState } from 'react';
import { useRingStore } from '@/store/use-ring-store';

export default function Controls() {
  const {
    addPhysicalNode,
    addKey,
    addMultipleKeys,
    updateVirtualNodesCount,
    removePhysicalNode,
    clearAllKeys,
    resetRing,
    loadDemo,
    physicalNodes,
    keys,
  } = useRingStore();

  const [nodeName, setNodeName] = useState('');
  const [keyValue, setKeyValue] = useState('');
  const [numKeys, setNumKeys] = useState(50);
  const [virtualCount, setVirtualCount] = useState(32);

  const keyCountsByNode = useMemo(() => {
    const counts = new Map<string, number>();

    keys.forEach((key) => {
      counts.set(key.assignedTo, (counts.get(key.assignedTo) ?? 0) + 1);
    });

    return counts;
  }, [keys]);

  const handleAddNode = () => {
    if (nodeName.trim()) {
      addPhysicalNode(nodeName.trim(), virtualCount);
      setNodeName('');
    }
  };

  const handleAddKey = () => {
    if (keyValue.trim()) {
      addKey(keyValue.trim());
      setKeyValue('');
    }
  };

  const handleBulkKeys = () => {
    const safeCount = Number.isFinite(numKeys) ? Math.max(1, Math.min(500, Math.round(numKeys))) : 1;
    const base = Date.now();
    const randomKeys = Array.from({ length: safeCount }, (_, i) => 
      `session:${base + i}`
    );
    addMultipleKeys(randomKeys);
  };

  return (
    <aside className="xl:sticky xl:top-6 xl:h-[calc(100vh-3rem)] xl:w-[360px]">
      <div className="flex h-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/80 shadow-[0_24px_80px_rgba(2,6,23,0.55)] backdrop-blur">
        <div className="border-b border-white/10 px-6 py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300/80">
            Consistent Hashing Lab
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
            Build a ring you can read
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Add real cache servers, generate keys, and watch how ownership shifts without moving everything.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
              <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Servers</div>
              <div className="mt-2 text-2xl font-semibold text-white">{physicalNodes.length}</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
              <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Keys</div>
              <div className="mt-2 text-2xl font-semibold text-white">{keys.length}</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
              <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Checkpoints</div>
              <div className="mt-2 text-2xl font-semibold text-white">
                {physicalNodes.reduce((total, node) => total + node.virtualNodesCount, 0)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <section className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <div>
              <div>
                <h2 className="text-base font-semibold text-white">Real servers</h2>
                <p className="mt-1 text-sm text-slate-400">
                  A physical node is a real cache server. Give it a clear name so the ring stays easy to follow.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Cache server (physical node)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nodeName}
                    onChange={(e) => setNodeName(e.target.value)}
                    placeholder="Cache-East"
                    className="flex-1 rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                  />
                  <button
                    type="button"
                    onClick={handleAddNode}
                    className="rounded-2xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300"
                  >
                    Add server
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  <span>Checkpoints per server (virtual nodes)</span>
                  <span className="text-cyan-200">{virtualCount}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="256"
                  step="1"
                  value={virtualCount}
                  onChange={(e) => {
                    const value = Number.parseInt(e.target.value, 10);
                    setVirtualCount(value);
                    updateVirtualNodesCount(value);
                  }}
                  className="w-full accent-cyan-400"
                />
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  More virtual nodes means each real server appears in more places on the ring, which usually smooths out hotspots.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <div>
              <div>
                <h2 className="text-base font-semibold text-white">Keys to place on the ring</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Keys are the data items being assigned, like user IDs or session IDs.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Add one key
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={keyValue}
                    onChange={(e) => setKeyValue(e.target.value)}
                    placeholder="user:12345"
                    className="flex-1 rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3 text-white outline-none transition focus:border-amber-300 focus:ring-2 focus:ring-amber-300/20"
                  />
                  <button
                    type="button"
                    onClick={handleAddKey}
                    className="rounded-2xl bg-amber-300 px-5 py-3 font-semibold text-slate-950 transition hover:bg-amber-200"
                  >
                    Add key
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Generate example keys
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={numKeys}
                    onChange={(e) => setNumKeys(Number.parseInt(e.target.value, 10) || 1)}
                    className="w-full rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3 text-white outline-none transition focus:border-violet-300 focus:ring-2 focus:ring-violet-300/20"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleBulkKeys}
                  className="rounded-2xl bg-violet-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-violet-300"
                >
                  Generate
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">Live servers</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Remove a server to see how consistent hashing remaps only part of the data.
                </p>
              </div>
              <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
                {physicalNodes.length} live
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {physicalNodes.length === 0 && (
                <div className="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-sm text-slate-400">
                  No servers yet. Load the example or add one to begin.
                </div>
              )}

              {physicalNodes.map((node) => (
                <div
                  key={node.id}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-4"
                >
                  <div>
                    <div className="font-medium text-white">{node.name}</div>
                    <div className="mt-1 text-xs text-slate-400">
                      {node.virtualNodesCount} checkpoints • {keyCountsByNode.get(node.id) ?? 0} keys
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePhysicalNode(node.id)}
                    className="rounded-full border border-rose-400/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-rose-200 transition hover:border-rose-300/40 hover:bg-rose-400/10"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="border-t border-white/10 px-6 py-6">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <button
              type="button"
              onClick={loadDemo}
              className="rounded-2xl bg-emerald-400 px-5 py-4 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
            >
              Load example setup
            </button>
            <button
              type="button"
              onClick={clearAllKeys}
              className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Clear keys
            </button>
            <button
              type="button"
              onClick={resetRing}
              className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-5 py-4 text-sm font-semibold text-rose-100 transition hover:bg-rose-400/20"
            >
              Reset lab
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
