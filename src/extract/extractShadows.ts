import { FlattenedNode, ShadowSample } from '../types.js';

export function extractShadows(nodes: FlattenedNode[]): ShadowSample[] {
  const samples: ShadowSample[] = [];
  for (const node of nodes) {
    if (!node.effects) continue;
    node.effects.forEach((effect) => {
      if (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW') {
        samples.push({ effect, nodeName: node.name });
      }
    });
  }
  return samples;
}
