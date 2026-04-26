// app/page.tsx
// Main application page - puts everything together

'use client';

import { useEffect } from 'react';
import Controls from '@/components/controls';
import RingVisualizer from '@/components/ring-visualiser';
import { useRingStore } from '@/store/use-ring-store';

export default function Home() {
  const { loadDemo, physicalNodes } = useRingStore();

  // Auto-load demo when the app starts
  useEffect(() => {
    if (physicalNodes.length === 0) {
      loadDemo();
    }
  }, [loadDemo, physicalNodes.length]);

  return (
    <div className="flex h-screen overflow-hidden bg-black text-white">
      {/* Left Sidebar - Controls */}
      <Controls />

      {/* Main Content Area - Hash Ring */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-950 relative">
        <RingVisualizer />

        {/* Floating Stats (Top-Right) */}
        <div className="absolute top-8 right-8 bg-gray-900 border border-gray-700 rounded-3xl px-6 py-4 shadow-2xl flex flex-col items-end">
          <div className="text-xs tracking-widest text-gray-400 mb-1">TOTAL KEYS</div>
          <div className="text-5xl font-mono font-bold text-yellow-300">
            {useRingStore.getState().keys.length}
          </div>
        </div>

        {/* Floating Stats (Bottom-Left) */}
        <div className="absolute bottom-8 left-8 bg-gray-900 border border-gray-700 rounded-3xl px-6 py-4 shadow-2xl">
          <div className="text-xs tracking-widest text-gray-400 mb-1">PHYSICAL NODES</div>
          <div className="text-5xl font-mono font-bold text-emerald-400">
            {useRingStore.getState().physicalNodes.length}
          </div>
        </div>

        {/* Data Moved Indicator */}
        {useRingStore.getState().lastDataMovedPercent > 0 && (
          <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-green-500 text-black text-sm font-medium px-5 py-2 rounded-3xl shadow-lg flex items-center gap-2">
            <span>✦</span>
            <span>{useRingStore.getState().lastDataMovedPercent}% keys moved</span>
          </div>
        )}
      </div>

      {/* Right Sidebar - Legend & Help */}
      <div className="w-72 bg-gray-900 border-l border-gray-800 p-6 flex flex-col hidden xl:flex">
        <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
          <span className="text-emerald-400">●</span>
          Consistent Hashing
        </h3>

        <div className="space-y-8 text-sm flex-1">
          <div className="flex gap-4">
            <div className="w-5 h-5 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-500 flex-shrink-0" />
            <div>
              <div className="font-medium">Physical Node</div>
              <div className="text-gray-400 text-xs">Real servers in the cluster</div>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-5 h-5 rounded-2xl bg-gray-400 flex-shrink-0" />
            <div>
              <div className="font-medium">Virtual Node</div>
              <div className="text-gray-400 text-xs">Hidden replicas for balance</div>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-5 h-5 rounded-2xl bg-yellow-400 flex-shrink-0" />
            <div>
              <div className="font-medium">Key</div>
              <div className="text-gray-400 text-xs">Data items placed on the ring</div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-700 text-xs text-gray-400 leading-relaxed">
            <strong>How to use:</strong><br />
            • Add nodes → see arcs form<br />
            • Add keys → watch them land<br />
            • Change virtual nodes → see instant rebalancing<br />
            • Remove a node → minimal data movement
          </div>
        </div>

        <div className="mt-auto pt-8 text-[10px] text-gray-500 text-center">
          RingViz v1.0<br />
          Built step-by-step with Next.js + D3
        </div>
      </div>
    </div>
  );
}