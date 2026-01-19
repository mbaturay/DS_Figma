import { FlattenedNode, ColorSample } from '../types.js';
import { normalizePaint } from '../utils/color.js';

export function extractColors(nodes: FlattenedNode[]): ColorSample[] {
  const buckets = new Map<string, ColorSample>();

  const add = (hex: string, usage: 'fill' | 'stroke', nodeName: string) => {
    const key = `${usage}:${hex}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      buckets.set(key, { hex, usage, count: 1, nodeName });
    }
  };

  for (const node of nodes) {
    if (node.fills) {
      node.fills.forEach((paint) => {
        const hex = normalizePaint(paint);
        if (hex) add(hex, 'fill', node.name);
      });
    }
    if (node.strokes) {
      node.strokes.forEach((paint) => {
        const hex = normalizePaint(paint);
        if (hex) add(hex, 'stroke', node.name);
      });
    }
  }

  return Array.from(buckets.values()).sort((a, b) => a.hex.localeCompare(b.hex));
}
