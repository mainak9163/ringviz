// lib/ring.ts
// Main orchestrator with improved data movement calculation

import type { RingState, Node, Key } from './types/ring';
import { createKey } from './keys';
import { createPhysicalNode, getAllVirtualNodes } from './nodes';
import { createMultipleKeys } from './keys';

function sanitizeVirtualNodesCount(count: number): number {
  if (!Number.isFinite(count)) {
    return 32;
  }

  return Math.min(256, Math.max(1, Math.round(count)));
}

/**
 * Build complete Ring State + calculate data movement
 */
export function buildRing(
  physicalNodes: Node[],
  rawKeys: string[] = [],
  previousKeys: Key[] = [] // Pass old keys to calculate movement
): RingState {
  if (physicalNodes.length === 0) {
    return {
      physicalNodes: [],
      virtualNodes: [],
      keys: [],
      lastDataMovedPercent: 0,
    };
  }

  const virtualNodes = getAllVirtualNodes(physicalNodes);
  const newKeys = createMultipleKeys(rawKeys, virtualNodes);

  // Calculate data movement percentage
  const movedPercent = calculateDataMovement(previousKeys, newKeys);

  return {
    physicalNodes: [...physicalNodes],
    virtualNodes,
    keys: newKeys,
    lastDataMovedPercent: movedPercent,
  };
}

/**
 * Calculate what percentage of keys changed their owner
 */
function calculateDataMovement(oldKeys: Key[], newKeys: Key[]): number {
  if (oldKeys.length === 0) return 0;

  let movedCount = 0;

  const oldMap = new Map(oldKeys.map(k => [k.value, k.assignedTo]));

  newKeys.forEach(newKey => {
    const oldOwner = oldMap.get(newKey.value);
    if (oldOwner && oldOwner !== newKey.assignedTo) {
      movedCount++;
    }
  });

  return oldKeys.length > 0 
    ? Math.round((movedCount / oldKeys.length) * 100) 
    : 0;
}

/**
 * Add a new Physical Node
 */
export function addPhysicalNodeToState(
  currentState: RingState,
  nodeName: string,
  virtualNodesCount: number = 32
): RingState {
  const newNode = createPhysicalNode(
    nodeName,
    sanitizeVirtualNodesCount(virtualNodesCount)
  );

  const updatedNodes = [...currentState.physicalNodes, newNode];
  const rawKeys = currentState.keys.map(k => k.value);

  return buildRing(updatedNodes, rawKeys, currentState.keys);
}

/**
 * Remove a physical node
 */
export function removePhysicalNode(
  currentState: RingState,
  nodeId: string
): RingState {
  const updatedNodes = currentState.physicalNodes.filter(n => n.id !== nodeId);
  const rawKeys = currentState.keys.map(k => k.value);

  return buildRing(updatedNodes, rawKeys, currentState.keys);
}

/**
 * Update virtual nodes count globally
 */
export function updateVirtualNodesCount(
  currentState: RingState,
  newCount: number
): RingState {
  const normalizedCount = sanitizeVirtualNodesCount(newCount);

  const updatedNodes = currentState.physicalNodes.map(node => ({
    ...node,
    virtualNodesCount: normalizedCount,
  }));

  const rawKeys = currentState.keys.map(k => k.value);
  return buildRing(updatedNodes, rawKeys, currentState.keys);
}

/**
 * Add single key (efficient)
 */
export function addKey(currentState: RingState, keyValue: string): RingState {
  const normalizedValue = keyValue.trim();

  if (!normalizedValue || currentState.virtualNodes.length === 0) {
    return currentState;
  }

  const newKey = createKey(normalizedValue, currentState.virtualNodes);

  return {
    ...currentState,
    keys: [...currentState.keys, newKey],
    lastDataMovedPercent: 0,
  };
}

/**
 * Add multiple keys
 */
export function addMultipleKeys(currentState: RingState, values: string[]): RingState {
  const rawKeys = [...currentState.keys.map(k => k.value), ...values];
  return buildRing(currentState.physicalNodes, rawKeys, currentState.keys);
}

/**
 * Clear all keys
 */
export function clearAllKeys(currentState: RingState): RingState {
  return {
    ...currentState,
    keys: [],
    lastDataMovedPercent: 0,
  };
}

/**
 * Full reset
 */
export function resetRing(): RingState {
  return {
    physicalNodes: [],
    virtualNodes: [],
    keys: [],
    lastDataMovedPercent: 0,
  };
}
