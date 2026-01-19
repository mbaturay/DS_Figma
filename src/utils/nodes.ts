import { FigmaNode } from '../mcp/figmaClient.js';
import { FlattenedNode } from '../types.js';

export function flattenNodes(nodes: FigmaNode[], parentName?: string): FlattenedNode[] {
  const result: FlattenedNode[] = [];
  for (const node of nodes) {
    const current: FlattenedNode = { ...node, parentName };
    result.push(current);
    if (node.children && node.children.length) {
      result.push(...flattenNodes(node.children, node.name));
    }
  }
  return result;
}
