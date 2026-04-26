// lib/keys.ts
// All logic related to Keys and their ownership

import { hashString, normalizeHash } from './hashing';
import type { Key, VirtualNode } from './types/ring';

/**
 * Create a single Key object with its owner
 */
export function createKey(
  value: string,
  sortedVirtualNodes: VirtualNode[]
): Key {
  const hash = hashString(value);
  const normalized = normalizeHash(hash);
  const assignedTo = findOwner(hash, sortedVirtualNodes);

  return {
    id: `key-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    value: value.trim(),
    hash,
    normalized,
    assignedTo,
  };
}

/**
 * Core Consistent Hashing Logic:
 * Find which physical node owns this key
 */
export function findOwner(
  keyHash: number,
  sortedVirtualNodes: VirtualNode[]
): string {
  if (sortedVirtualNodes.length === 0) {
    return "";
  }

  // Walk clockwise: find the first virtual node with hash >= keyHash
  for (const vnode of sortedVirtualNodes) {
    if (vnode.hash >= keyHash) {
      return vnode.physicalId;
    }
  }

  // Wrap around to the first virtual node (circular ring)
  return sortedVirtualNodes[0].physicalId;
}

/**
 * Create multiple keys at once
 */
export function createMultipleKeys(
  values: string[],
  sortedVirtualNodes: VirtualNode[]
): Key[] {
  return values.map((value) => createKey(value, sortedVirtualNodes));
}

/**
 * Add a single key to existing RingState
 */
export function addKeyToState(
  currentKeys: Key[],
  newKeyValue: string,
  sortedVirtualNodes: VirtualNode[]
): Key[] {
  const newKey = createKey(newKeyValue, sortedVirtualNodes);
  return [...currentKeys, newKey];
}