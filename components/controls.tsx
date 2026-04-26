// components/Controls.tsx
// Left sidebar controls - all user interactions

'use client';

import { useState } from 'react';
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
  } = useRingStore();

  const [nodeName, setNodeName] = useState('');
  const [keyValue, setKeyValue] = useState('');
  const [numKeys, setNumKeys] = useState(50);
  const [virtualCount, setVirtualCount] = useState(32);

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
    const randomKeys = Array.from({ length: numKeys }, (_, i) => 
      `key-${Date.now()}-${i}`
    );
    addMultipleKeys(randomKeys);
  };

  return (
    <div className="w-80 bg-gray-900 border-r border-gray-800 p-6 flex flex-col h-screen overflow-auto">
      <h1 className="text-3xl font-bold text-white mb-8 tracking-tight">
        RingViz
      </h1>

      {/* Add Physical Node */}
      <div className="mb-8">
        <h2 className="text-sm font-medium text-gray-400 mb-3">ADD PHYSICAL NODE</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={nodeName}
            onChange={(e) => setNodeName(e.target.value)}
            placeholder="node name (e.g. Cache-A)"
            className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={handleAddNode}
            className="bg-blue-600 hover:bg-blue-500 px-6 rounded-xl font-medium transition-colors"
          >
            Add
          </button>
        </div>
      </div>

      {/* Virtual Nodes Slider */}
      <div className="mb-8">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium text-gray-400">VIRTUAL NODES PER PHYSICAL</span>
          <span className="font-mono text-emerald-400">{virtualCount}</span>
        </div>
        <input
          type="range"
          min="1"
          max="256"
          step="1"
          value={virtualCount}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            setVirtualCount(val);
            updateVirtualNodesCount(val);
          }}
          className="w-full accent-emerald-500"
        />
      </div>

      {/* Add Single Key */}
      <div className="mb-8">
        <h2 className="text-sm font-medium text-gray-400 mb-3">ADD SINGLE KEY</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={keyValue}
            onChange={(e) => setKeyValue(e.target.value)}
            placeholder="user:123 or image:abc"
            className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:border-yellow-500"
          />
          <button
            onClick={handleAddKey}
            className="bg-yellow-500 hover:bg-yellow-400 px-6 rounded-xl font-medium text-black transition-colors"
          >
            Add
          </button>
        </div>
      </div>

      {/* Bulk Keys */}
      <div className="mb-8">
        <h2 className="text-sm font-medium text-gray-400 mb-3">ADD BULK KEYS</h2>
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="text-xs text-gray-500 block mb-1">Number of keys</label>
            <input
              type="number"
              value={numKeys}
              onChange={(e) => setNumKeys(parseInt(e.target.value))}
              className="w-full bg-gray-800 text-white border border-gray-700 rounded-xl px-4 py-3"
            />
          </div>
          <button
            onClick={handleBulkKeys}
            className="bg-violet-600 hover:bg-violet-500 px-8 h-12 rounded-xl font-medium transition-colors"
          >
            Add {numKeys}
          </button>
        </div>
      </div>

      {/* Current Nodes List */}
      {physicalNodes.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-medium text-gray-400 mb-3">PHYSICAL NODES ({physicalNodes.length})</h2>
          <div className="space-y-2 max-h-64 overflow-auto">
            {physicalNodes.map((node) => (
              <div
                key={node.id}
                className="flex items-center justify-between bg-gray-800 rounded-2xl px-4 py-3 text-sm"
              >
                <span className="font-medium">{node.name}</span>
                <button
                  onClick={() => removePhysicalNode(node.id)}
                  className="text-red-400 hover:text-red-500 text-xs font-medium"
                >
                  REMOVE
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-auto pt-8 border-t border-gray-800 space-y-3">
        <button
          onClick={loadDemo}
          className="w-full bg-emerald-600 hover:bg-emerald-500 py-4 rounded-2xl font-semibold transition-colors"
        >
          Load Demo (3 nodes + 150 keys)
        </button>

        <button
          onClick={clearAllKeys}
          className="w-full bg-gray-700 hover:bg-gray-600 py-3 rounded-2xl text-sm font-medium transition-colors"
        >
          Clear All Keys
        </button>

        <button
          onClick={resetRing}
          className="w-full bg-red-600/80 hover:bg-red-600 py-3 rounded-2xl text-sm font-medium transition-colors"
        >
          Reset Everything
        </button>
      </div>

      <div className="text-[10px] text-gray-500 mt-8 text-center">
        Consistent Hashing Visualizer
      </div>
    </div>
  );
}