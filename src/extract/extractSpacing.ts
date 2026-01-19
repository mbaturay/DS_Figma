import { FlattenedNode, SpacingSample } from '../types.js';

export function extractSpacing(nodes: FlattenedNode[]): SpacingSample[] {
  const samples: SpacingSample[] = [];
  for (const node of nodes) {
    const layout = node.layout;
    if (!layout) continue;
    const padding = [
      layout.paddingTop ?? 0,
      layout.paddingRight ?? 0,
      layout.paddingBottom ?? 0,
      layout.paddingLeft ?? 0,
    ];
    const gap = layout.itemSpacing;
    if (padding.some((p) => p > 0) || (gap && gap > 0)) {
      samples.push({ padding, gap, nodeName: node.name });
    }
  }
  return samples;
}
