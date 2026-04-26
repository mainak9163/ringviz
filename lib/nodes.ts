// lib/nodes.ts
// All logic related to Physical Nodes and Virtual Nodes

import { hashString, normalizeHash } from './hashing';
import type { Node, VirtualNode } from './types/ring';

/**
 * Create a new Physical Node
 */
export function createPhysicalNode(
  name: string,
  virtualNodesCount: number = 32
): Node {
  const normalizedName = name.trim() || `Node-${Date.now()}`;
  const hash = hashString(normalizedName);
  
  return {
    id: `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: normalizedName,
    hash,
    virtualNodesCount,
  };
}

/**
 * Generate all Virtual Nodes for a single Physical Node
 */
export function generateVirtualNodes(physical: Node): VirtualNode[] {
  const vnodes: VirtualNode[] = [];

  for (let i = 0; i < physical.virtualNodesCount; i++) {
    const virtualName = `${physical.name}-v${i}`;
    const vhash = hashString(virtualName);
    
    vnodes.push({
      id: `${physical.id}-v${i}`,
      physicalId: physical.id,
      hash: vhash,
      normalized: normalizeHash(vhash),
    });
  }

  return vnodes;
}

/**
 * Sort Virtual Nodes clockwise around the ring
 */
export function sortVirtualNodes(vnodes: VirtualNode[]): VirtualNode[] {
  return [...vnodes].sort((a, b) => a.hash - b.hash);
}

/**
 * Get all virtual nodes from multiple physical nodes
 */
export function getAllVirtualNodes(physicalNodes: Node[]): VirtualNode[] {
  const allVNodes: VirtualNode[] = [];
  
  physicalNodes.forEach((node) => {
    const vnodes = generateVirtualNodes(node);
    allVNodes.push(...vnodes);
  });

  return sortVirtualNodes(allVNodes);
}
