// lib/types/ring.ts
// All TypeScript interfaces in one clean place

export const HASH_SPACE = 4294967296; // 2**32 (moved here for easy access)

export interface Node {
  id: string;
  name: string;
  hash: number;
  virtualNodesCount: number;   // renamed for clarity
}

export interface VirtualNode {
  id: string;
  physicalId: string;
  hash: number;
  normalized: number; // 0 to 1
}

export interface Key {
  id: string;
  value: string;
  hash: number;
  normalized: number;
  assignedTo: string; // physical node id
}

export interface RingState {
  physicalNodes: Node[];
  virtualNodes: VirtualNode[];
  keys: Key[];
  lastDataMovedPercent: number;
}