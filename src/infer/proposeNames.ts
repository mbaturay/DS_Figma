import { NamedColor } from '../types.js';
import { luminanceHex, sortHexesByLuminance } from '../utils/color.js';

const shadeLabels = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

export function proposeNames(named: NamedColor[]): NamedColor[] {
  const byRole: Record<string, string[]> = {};
  named.forEach((c) => {
    if (!byRole[c.role]) byRole[c.role] = [];
    if (!byRole[c.role].includes(c.hex)) byRole[c.role].push(c.hex);
  });

  const result: NamedColor[] = [];
  for (const [role, hexes] of Object.entries(byRole)) {
    const sorted = sortHexesByLuminance(hexes).reverse(); // light -> dark reversed to map 50..900
    sorted.forEach((hex, idx) => {
      const label = sorted.length === 1 ? 500 : shadeLabels[idx] ?? 500 + idx * 100;
      result.push({ hex, role: role as NamedColor['role'], name: `${role}-${label}` });
    });
  }

  // keep deterministic order by name
  return result.sort((a, b) => a.name.localeCompare(b.name));
}
