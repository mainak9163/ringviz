import type { VirtualNode } from '@/lib/types/ring';

export const NODE_PALETTE = ['#38bdf8', '#34d399', '#f59e0b', '#f472b6', '#a78bfa', '#f87171'];

export type RingFocusMode = 'physical' | 'virtual' | 'keys';

export type RingSegment = {
  physicalId: string;
  start: number;
  end: number;
  span: number;
};

export type OwnershipSummary = {
  physicalId: string;
  start: number;
  end: number;
  share: number;
};

export function getNodeColor(index: number): string {
  return NODE_PALETTE[index % NODE_PALETTE.length];
}

export function buildRingSegments(virtualNodes: VirtualNode[]): RingSegment[] {
  if (virtualNodes.length === 0) {
    return [];
  }

  return virtualNodes.map((virtualNode, index) => {
    const previousNode =
      index === 0 ? virtualNodes[virtualNodes.length - 1] : virtualNodes[index - 1];

    const start = previousNode.normalized;
    let end = virtualNode.normalized;

    if (end <= start) {
      end += 1;
    }

    return {
      physicalId: virtualNode.physicalId,
      start,
      end,
      span: end - start,
    };
  });
}

export function buildOwnershipSummary(
  physicalNodeIds: string[],
  segments: RingSegment[]
): OwnershipSummary[] {
  const shareByNodeId = new Map<string, number>();

  segments.forEach((segment) => {
    shareByNodeId.set(
      segment.physicalId,
      (shareByNodeId.get(segment.physicalId) ?? 0) + segment.span
    );
  });

  let offset = 0;

  return physicalNodeIds.map((physicalId) => {
    const share = shareByNodeId.get(physicalId) ?? 0;
    const summary = {
      physicalId,
      start: offset,
      end: offset + share,
      share,
    };

    offset += share;
    return summary;
  });
}
