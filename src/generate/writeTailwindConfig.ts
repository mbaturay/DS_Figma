import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { TokenBundle } from '../types.js';

export async function writeTailwindConfig(tokens: TokenBundle, filePath = 'tailwind.config.ts'): Promise<string> {
  const colorEntries = Object.keys(tokens.colors)
    .map((key) => `      '${key}': 'var(--color-${key})',`)
    .join('\\n');

  const spacingEntries = Object.keys(tokens.spacing)
    .map((key) => `      '${key}': 'var(--space-${key})',`)
    .join('\\n');

  const radiusEntries = Object.keys(tokens.radii)
    .map((key) => `      '${key}': 'var(--radius-${key})',`)
    .join('\\n');

  const shadowEntries = Object.keys(tokens.shadows)
    .map((key) => `      '${key}': 'var(--shadow-${key})',`)
    .join('\\n');

  const fontSizeEntries = Object.entries(tokens.typography)
    .map(([key, val]) => {
      const size = val.fontSize ?? 16;
      const lh = val.lineHeight ?? Math.round(size * 1.5);
      const weight = val.fontWeight ?? 400;
      const family = val.fontFamily ?? 'Inter';
      return `      '${key}': ['${size}px', { lineHeight: '${lh}px', fontWeight: ${weight}, fontFamily: '${family}' }],`;
    })
    .join('\\n');

  const primaryTypeface = Object.values(tokens.typography)[0]?.fontFamily ?? 'Inter';

  const content = `import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,js,jsx,html}'],
  theme: {
    extend: {
      colors: {
${colorEntries}
      },
      spacing: {
${spacingEntries}
      },
      borderRadius: {
${radiusEntries}
      },
      boxShadow: {
${shadowEntries}
      },
      fontFamily: {
        ds: ['${primaryTypeface}', 'sans-serif'],
      },
      fontSize: {
${fontSizeEntries}
      },
    },
  },
  plugins: [],
};

export default config;
`;

  await writeFile(path.join(process.cwd(), filePath), content, 'utf8');
  return filePath;
}
