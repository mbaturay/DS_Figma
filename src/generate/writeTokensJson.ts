import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { TokenBundle } from '../types.js';

export async function writeTokensJson(tokens: TokenBundle, outDir = 'tokens'): Promise<string> {
  const targetDir = path.join(process.cwd(), outDir);
  await mkdir(targetDir, { recursive: true });
  const filePath = path.join(targetDir, 'tokens.json');
  const payload = JSON.stringify(tokens, null, 2);
  await writeFile(filePath, payload, 'utf8');
  return filePath;
}
