import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { TokenBundle } from '../types.js';

export async function writeTokensCss(tokens: TokenBundle, outDir = 'src/styles'): Promise<string> {
  const targetDir = path.join(process.cwd(), outDir);
  await mkdir(targetDir, { recursive: true });
  const filePath = path.join(targetDir, 'tokens.css');
  const lines: string[] = [':root {'];
  Object.entries(tokens.colors).forEach(([name, hex]) => {
    lines.push(`  --color-${name}: ${hex};`);
  });
  Object.entries(tokens.typography).forEach(([name, val]) => {
    if (val.fontFamily) lines.push(`  --font-${name}-family: ${val.fontFamily};`);
    if (val.fontWeight) lines.push(`  --font-${name}-weight: ${val.fontWeight};`);
    if (val.fontSize) lines.push(`  --font-${name}-size: ${val.fontSize}px;`);
    if (val.lineHeight) lines.push(`  --font-${name}-line-height: ${val.lineHeight}px;`);
  });
  Object.entries(tokens.spacing).forEach(([name, val]) => {
    lines.push(`  --space-${name}: ${val}px;`);
  });
  Object.entries(tokens.radii).forEach(([name, val]) => {
    lines.push(`  --radius-${name}: ${val}px;`);
  });
  Object.entries(tokens.shadows).forEach(([name, val]) => {
    lines.push(`  --shadow-${name}: ${val};`);
  });
  lines.push('}');
  lines.push('');
  const css = lines.join('\n');
  await writeFile(filePath, css, 'utf8');
  return filePath;
}
