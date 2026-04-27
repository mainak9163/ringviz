'use client';

import { useMemo, useState } from 'react';
import { useRingStore } from '@/store/use-ring-store';

type SectionKey = 'servers' | 'keys' | 'live';

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      className={`shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
    >
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
      <path d="M2 3.5h9M5 3.5V2.5a.5.5 0 01.5-.5h2a.5.5 0 01.5.5v1M10.5 3.5l-.6 7a.5.5 0 01-.5.5H3.6a.5.5 0 01-.5-.5l-.6-7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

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
  const [openSections, setOpenSections] = useState<Set<SectionKey>>(
    new Set(['servers'])
  );

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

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
    const randomKeys = Array.from({ length: safeCount }, (_, i) => `session:${base + i}`);
    addMultipleKeys(randomKeys);
  };

  const totalCheckpoints = physicalNodes.reduce((t, n) => t + n.virtualNodesCount, 0);

  return (
    <aside className="xl:sticky xl:top-6 xl:h-[calc(100vh-3rem)] xl:w-[340px]">
      <div className="flex h-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/80 shadow-[0_24px_80px_rgba(2,6,23,0.55)] backdrop-blur">

        {/* Header */}
        <div className="shrink-0 border-b border-white/10 px-5 py-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-cyan-300/70">
            Consistent Hashing Lab
          </p>
          <h1 className="mt-2 text-xl font-semibold tracking-tight text-white">
            Ring Controls
          </h1>

          {/* Stat pills */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { label: 'Servers', value: physicalNodes.length, color: 'text-cyan-300' },
              { label: 'Keys', value: keys.length, color: 'text-amber-300' },
              { label: 'vNodes', value: totalCheckpoints, color: 'text-violet-300' },
            ].map(({ label, value, color }) => (
              <div key={label} className="rounded-xl border border-white/8 bg-white/5 px-3 py-2.5 text-center">
                <div className={`text-xl font-bold leading-none ${color}`}>{value}</div>
                <div className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scrollable sections */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">

          {/* ── Servers Section ── */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('servers')}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-400/15 text-cyan-300">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <rect x="1" y="1" width="10" height="4" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                    <rect x="1" y="7" width="10" height="4" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                    <circle cx="9" cy="3" r="0.8" fill="currentColor"/>
                    <circle cx="9" cy="9" r="0.8" fill="currentColor"/>
                  </svg>
                </span>
                <span className="text-sm font-semibold text-white">Add Servers</span>
              </div>
              <ChevronIcon open={openSections.has('servers')} />
            </button>

            {openSections.has('servers') && (
              <div className="border-t border-white/8 px-4 pb-4 pt-3 space-y-4">
                {/* Server name input */}
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Server name
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={nodeName}
                      onChange={(e) => setNodeName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddNode()}
                      placeholder="Cache-East"
                      className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/20"
                    />
                    <button
                      type="button"
                      onClick={handleAddNode}
                      className="flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-300 active:scale-95"
                    >
                      <PlusIcon />
                      Add
                    </button>
                  </div>
                </div>

                {/* Virtual nodes slider */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                      Virtual nodes / server
                    </label>
                    <span className="rounded-md bg-cyan-400/10 px-2 py-0.5 text-xs font-bold text-cyan-300">
                      {virtualCount}
                    </span>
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
                  <p className="mt-1.5 text-[11px] leading-4 text-slate-600">
                    More = smoother distribution across the ring.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* ── Keys Section ── */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('keys')}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <circle cx="4.5" cy="4.5" r="3" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M6.5 6.5l3.5 3.5M8.5 8.5l1-1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                  </svg>
                </span>
                <span className="text-sm font-semibold text-white">Add Keys</span>
              </div>
              <ChevronIcon open={openSections.has('keys')} />
            </button>

            {openSections.has('keys') && (
              <div className="border-t border-white/8 px-4 pb-4 pt-3 space-y-4">
                {/* Single key */}
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Single key
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={keyValue}
                      onChange={(e) => setKeyValue(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddKey()}
                      placeholder="user:12345"
                      className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 font-mono text-sm text-white placeholder-slate-600 outline-none transition focus:border-amber-400/60 focus:ring-1 focus:ring-amber-400/20"
                    />
                    <button
                      type="button"
                      onClick={handleAddKey}
                      className="flex items-center gap-1.5 rounded-xl bg-amber-300 px-3 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-200 active:scale-95"
                    >
                      <PlusIcon />
                      Add
                    </button>
                  </div>
                </div>

                {/* Bulk generate */}
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Bulk generate
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="1"
                      max="500"
                      value={numKeys}
                      onChange={(e) => setNumKeys(Number.parseInt(e.target.value, 10) || 1)}
                      className="w-20 shrink-0 rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none transition focus:border-violet-400/60 focus:ring-1 focus:ring-violet-400/20"
                    />
                    <button
                      type="button"
                      onClick={handleBulkKeys}
                      className="flex-1 rounded-xl bg-violet-400 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-violet-300 active:scale-95"
                    >
                      Generate {numKeys} keys
                    </button>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-4 text-slate-600">
                    Generates random session IDs up to 500 at once.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* ── Live Servers Section ── */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('live')}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-300">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <circle cx="6" cy="6" r="2" fill="currentColor"/>
                    <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.1" opacity="0.4"/>
                  </svg>
                </span>
                <span className="text-sm font-semibold text-white">Live Servers</span>
                <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  {physicalNodes.length}
                </span>
              </div>
              <ChevronIcon open={openSections.has('live')} />
            </button>

            {openSections.has('live') && (
              <div className="border-t border-white/8 px-4 pb-3 pt-2 space-y-1.5">
                {physicalNodes.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/10 px-4 py-5 text-center text-xs text-slate-500">
                    No servers yet. Load example or add one above.
                  </div>
                ) : (
                  physicalNodes.map((node) => (
                    <div
                      key={node.id}
                      className="flex items-center justify-between rounded-xl border border-white/8 bg-slate-900/60 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-white">{node.name}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {node.virtualNodesCount} vNodes · {keyCountsByNode.get(node.id) ?? 0} keys
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePhysicalNode(node.id)}
                        className="ml-2 shrink-0 rounded-lg border border-rose-400/20 p-1.5 text-rose-400 transition hover:border-rose-400/40 hover:bg-rose-400/10 active:scale-95"
                        title={`Remove ${node.name}`}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="shrink-0 border-t border-white/10 px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={loadDemo}
            className="w-full rounded-xl bg-emerald-400 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300 active:scale-[0.98]"
          >
            Load example setup
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={clearAllKeys}
              className="rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 active:scale-95"
            >
              Clear keys
            </button>
            <button
              type="button"
              onClick={resetRing}
              className="rounded-xl border border-rose-400/20 bg-rose-400/10 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-400/20 active:scale-95"
            >
              Reset lab
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}