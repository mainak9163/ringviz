export const NODE_PALETTE = ['#38bdf8', '#34d399', '#f59e0b', '#f472b6', '#a78bfa', '#f87171'];

export function getNodeColor(index: number): string {
  return NODE_PALETTE[index % NODE_PALETTE.length];
}
