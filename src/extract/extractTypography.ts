import { FlattenedNode, TypographySample } from '../types.js';

export function extractTypography(nodes: FlattenedNode[]): TypographySample[] {
  const samples: TypographySample[] = [];
  for (const node of nodes) {
    if (node.textStyle && (node.type === 'TEXT' || node.textStyle.fontSize)) {
      samples.push({ style: node.textStyle, nodeName: node.name });
    }
  }
  return samples;
}
