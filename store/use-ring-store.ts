// store/useRingStore.ts
import { create } from 'zustand';
import type { RingState } from '@/lib/types/ring';
import { 
  buildRing, 
  addPhysicalNodeToState, 
  removePhysicalNode, 
  updateVirtualNodesCount as updateVNodesCount,
  addKey,
  addMultipleKeys as addMultipleKeysUtil,
  clearAllKeys as clearAllKeysUtil,
  resetRing as resetRingUtil
} from '@/lib/ring';
import { createPhysicalNode } from '@/lib/nodes';

interface RingStore extends RingState {
  addPhysicalNode: (name: string, virtualNodesCount?: number) => void;
  removePhysicalNode: (nodeId: string) => void;
  addKey: (value: string) => void;
  addMultipleKeys: (values: string[]) => void;
  updateVirtualNodesCount: (count: number) => void;
  clearAllKeys: () => void;
  resetRing: () => void;
  loadDemo: () => void;
}

export const useRingStore = create<RingStore>((set, get) => ({
  physicalNodes: [],
  virtualNodes: [],
  keys: [],
  lastDataMovedPercent: 0,

  addPhysicalNode: (name: string, virtualNodesCount = 32) => {
    const current = get();
    const newState = addPhysicalNodeToState(current, name, virtualNodesCount);
    set(newState);
  },

  removePhysicalNode: (nodeId: string) => {
    const current = get();
    const newState = removePhysicalNode(current, nodeId);
    set(newState);
  },

  addKey: (value: string) => {
    const current = get();
    const newState = addKey(current, value);
    set(newState);
  },

  addMultipleKeys: (values: string[]) => {
    const current = get();
    const newState = addMultipleKeysUtil(current, values);
    set(newState);
  },

  updateVirtualNodesCount: (count: number) => {
    const current = get();
    const newState = updateVNodesCount(current, count);
    set(newState);
  },

  clearAllKeys: () => {
    const current = get();
    const newState = clearAllKeysUtil(current);
    set(newState);
  },

  resetRing: () => {
    set(resetRingUtil());
  },

  loadDemo: () => {
    const demoNodes = [
      createPhysicalNode("Cache-A", 32),
      createPhysicalNode("Cache-B", 32),
      createPhysicalNode("Cache-C", 32),
    ];

    const demoKeyValues = Array.from({ length: 150 }, (_, i) => `user:${1000 + i}`);

    const newState = buildRing(demoNodes, demoKeyValues);
    
    set({
      ...newState,
      lastDataMovedPercent: 0,
    });
  },
}));