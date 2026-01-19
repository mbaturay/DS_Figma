import { FlattenedNode, ComponentSample } from '../types.js';

export function extractComponents(nodes: FlattenedNode[]): ComponentSample[] {
  return nodes
    .filter((node) => node.type === 'COMPONENT' || node.type === 'INSTANCE' || node.name.match(/Button|Input|Card/i))
    .map((node) => ({ name: node.name, type: node.type }));
}
