import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { TokenBundle } from '../types.js';

function pick(tokens: Record<string, string | number>, predicate: (k: string) => boolean, fallback: string): string {
  const key = Object.keys(tokens).find(predicate);
  return key ?? fallback;
}

function pickByIndex(keys: string[], idx: number): string {
  if (keys.length === 0) return '';
  const safeIdx = Math.min(keys.length - 1, Math.max(0, idx));
  return keys[safeIdx];
}

export async function writeComponents(tokens: TokenBundle, outDir = 'src/components'): Promise<string[]> {
  const targetDir = path.join(process.cwd(), outDir);
  await mkdir(targetDir, { recursive: true });

  const brandKey = pick(tokens.colors, (k) => k.startsWith('brand'), Object.keys(tokens.colors)[0]);
  const neutralKey = pick(tokens.colors, (k) => k.startsWith('neutral'), brandKey);
  const dangerKey = pick(tokens.colors, (k) => k.startsWith('danger'), brandKey);

  const spacingKeys = Object.keys(tokens.spacing).sort();
  const radiusKeys = Object.keys(tokens.radii).sort();
  const shadowKeys = Object.keys(tokens.shadows).sort();

  const smSpace = pickByIndex(spacingKeys, 0) || 'spacing-sm';
  const mdSpace = pickByIndex(spacingKeys, 1) || smSpace;
  const lgSpace = pickByIndex(spacingKeys, 2) || mdSpace;
  const cardRadius = pickByIndex(radiusKeys, 1) || radiusKeys[0] || '4';
  const cardShadow = pickByIndex(shadowKeys, 0) || 'shadow-card';

  const buttonFile = [
    "export type ButtonVariant = 'primary' | 'secondary' | 'danger';",
    "export type ButtonSize = 'sm' | 'md' | 'lg';",
    '',
    "const base = 'ds-btn';",
    '',
    "export function renderButton(label: string, variant: ButtonVariant = 'primary', size: ButtonSize = 'md', disabled = false): string {",
    '  const variantClass = `${variant}`;',
    '  const sizeClass = `size-${size}`;',
    "  const disabledAttr = disabled ? 'disabled' : '';",
    '  return `<button class="${base} ${variantClass} ${sizeClass}" ${disabledAttr}>${label}</button>`;',
    '}',
    '',
    'export const buttonStyles = `',
    '.ds-btn {',
    '  border: 1px solid transparent;',
    `  border-radius: var(--radius-${cardRadius});`,
    `  padding: calc(var(--space-${mdSpace}) * 0.75) var(--space-${lgSpace});`,
    '  font-family: inherit;',
    '  font-weight: 600;',
    '  cursor: pointer;',
    '  transition: background-color 120ms ease, box-shadow 120ms ease, transform 120ms ease;',
    '  color: white;',
    '}',
    `.ds-btn.primary { background: var(--color-${brandKey}); }`,
    `.ds-btn.primary:hover { filter: brightness(0.95); }`,
    `.ds-btn.secondary { background: var(--color-${neutralKey}); color: #0f172a; border-color: rgba(0,0,0,0.06); }`,
    `.ds-btn.secondary:hover { filter: brightness(0.97); }`,
    `.ds-btn.danger { background: var(--color-${dangerKey}); }`,
    `.ds-btn.danger:hover { filter: brightness(0.95); }`,
    `.ds-btn.size-sm { padding: calc(var(--space-${smSpace}) * 0.5) var(--space-${mdSpace}); font-size: 14px; }`,
    `.ds-btn.size-md { padding: calc(var(--space-${mdSpace}) * 0.75) var(--space-${lgSpace}); font-size: 16px; }`,
    `.ds-btn.size-lg { padding: var(--space-${lgSpace}) calc(var(--space-${lgSpace}) * 1.25); font-size: 18px; }`,
    `.ds-btn[disabled] { opacity: 0.6; cursor: not-allowed; }`,
    '`;',
    '',
  ].join('\n');

  const cardFile = [
    'export function renderCard(content: string): string {',
    '  return `<div class="ds-card">${content}</div>`;',
    '}',
    '',
    'export const cardStyles = `',
    '.ds-card {',
    `  background: var(--color-${neutralKey});`,
    `  border-radius: var(--radius-${cardRadius});`,
    `  padding: var(--space-${lgSpace});`,
    `  box-shadow: var(--shadow-${cardShadow});`,
    '}',
    '`;',
    '',
  ].join('\n');

  const inputFile = [
    'export interface InputProps {',
    '  label?: string;',
    '  value?: string;',
    '  placeholder?: string;',
    '  error?: string;',
    '  disabled?: boolean;',
    '}',
    '',
    'export function renderInput(props: InputProps): string {',
    "  const stateClass = props.error ? 'error' : 'default';",
    "  const disabled = props.disabled ? 'disabled' : '';",
    "  const label = props.label ? `<label class=\"ds-input__label\">${props.label}</label>` : '';",
    "  const error = props.error ? `<div class=\"ds-input__error\">${props.error}</div>` : '';",
    "  const input = `<input class=\"ds-input ${stateClass}\" value=\"${props.value ?? ''}\" placeholder=\"${props.placeholder ?? ''}\" ${disabled}/>`;",
    '  return `<div class="ds-input__wrapper">${label}${input}${error}</div>`;',
    '}',
    '',
    'export const inputStyles = `',
    `.ds-input__wrapper { display: flex; flex-direction: column; gap: var(--space-${smSpace}); }`,
    '.ds-input__label { font-weight: 600; color: #0f172a; }',
    '.ds-input {',
    `  padding: var(--space-${smSpace}) var(--space-${mdSpace});`,
    `  border-radius: var(--radius-${cardRadius});`,
    `  border: 1px solid var(--color-${neutralKey});`,
    '  background: white;',
    '  transition: box-shadow 120ms ease, border-color 120ms ease;',
    '}',
    `.ds-input:focus { outline: 2px solid var(--color-${brandKey}); outline-offset: 2px; }`,
    `.ds-input.error { border-color: var(--color-${dangerKey}); }`,
    `.ds-input__error { color: var(--color-${dangerKey}); font-size: 14px; }`,
    '.ds-input[disabled] { opacity: 0.6; cursor: not-allowed; }',
    '`;',
    '',
  ].join('\n');

  const files: { name: string; content: string }[] = [
    { name: 'Button.ts', content: buttonFile },
    { name: 'Card.ts', content: cardFile },
    { name: 'Input.ts', content: inputFile },
  ];

  const written: string[] = [];
  for (const file of files) {
    const fullPath = path.join(targetDir, file.name);
    await writeFile(fullPath, file.content, 'utf8');
    written.push(fullPath);
  }
  return written;
}
