import { FlattenedNode, RadiusSample } from '../types.js';

export function extractRadii(nodes: FlattenedNode[]): RadiusSample[] {
  const samples: RadiusSample[] = [];
  for (const node of nodes) {
    const r = node.cornerRadius;
    if (typeof r === 'number') {
      samples.push({ radius: r, nodeName: node.name });
    } else if (Array.isArray(r)) {
      r.forEach((v) => {
        if (typeof v === 'number') samples.push({ radius: v, nodeName: node.name });
      });
    }
  }
  return samples;
}
