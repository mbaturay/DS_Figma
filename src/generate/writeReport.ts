import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ReportData } from '../types.js';

export async function writeReport(report: ReportData, filePath = 'report.md'): Promise<string> {
  const lines: string[] = [];
  lines.push('# Design System Extraction Report');
  lines.push('');
  lines.push(`- Colors: **${report.totals.colors}**`);
  lines.push(`- Fonts: **${report.totals.fonts}**`);
  lines.push(`- Spacing values: **${report.totals.spacing}**`);
  lines.push(`- Radii values: **${report.totals.radii}**`);
  lines.push(`- Shadows: **${report.totals.shadows}**`);
  lines.push('');
  lines.push('## Proposed Colors');
  lines.push('');
  report.colorRoles.forEach((c) => {
    lines.push(`- ${c.name}: ${c.hex} (${c.role})`);
  });
  lines.push('');
  lines.push('## Scales');
  lines.push('');
  lines.push(`- Type scale: ${report.typeScale.join(', ')}`);
  lines.push(`- Spacing scale: ${report.spacingScale.join(', ')}`);
  lines.push(`- Radius scale: ${report.radiusScale.join(', ')}`);
  lines.push('');
  lines.push('## Shadows');
  Object.entries(report.shadows).forEach(([k, v]) => {
    lines.push(`- ${k}: ${v}`);
  });
  lines.push('');
  lines.push('## Missing states');
  const missingEntries: Array<[string, string[]]> = [
    ['Buttons', report.missing.buttons],
    ['Inputs', report.missing.inputs],
    ['Typography', report.missing.typography],
    ['Palette', report.missing.palette],
  ];
  missingEntries.forEach(([label, list]) => {
    lines.push(`- ${label}: ${list.length ? list.join(', ') : 'None detected'}`);
  });
  lines.push('');
  lines.push(`## Confidence\n${(report.confidence * 100).toFixed(0)}% based on sample coverage.`);

  const content = lines.join('\n');
  await writeFile(path.join(process.cwd(), filePath), content, 'utf8');
  return filePath;
}
