export type ButtonVariant = 'primary' | 'secondary' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base = 'ds-btn';

export function renderButton(label: string, variant: ButtonVariant = 'primary', size: ButtonSize = 'md', disabled = false): string {
  const variantClass = `${variant}`;
  const sizeClass = `size-${size}`;
  const disabledAttr = disabled ? 'disabled' : '';
  return `<button class="${base} ${variantClass} ${sizeClass}" ${disabledAttr}>${label}</button>`;
}

export const buttonStyles = `
.ds-btn {
  border: 1px solid transparent;
  border-radius: var(--radius-radius-2);
  padding: calc(var(--space-spacing-2) * 0.75) var(--space-spacing-3);
  font-family: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 120ms ease, box-shadow 120ms ease, transform 120ms ease;
  color: white;
}
.ds-btn.primary { background: var(--color-neutral-500); }
.ds-btn.primary:hover { filter: brightness(0.95); }
.ds-btn.secondary { background: var(--color-neutral-500); color: #0f172a; border-color: rgba(0,0,0,0.06); }
.ds-btn.secondary:hover { filter: brightness(0.97); }
.ds-btn.danger { background: var(--color-neutral-500); }
.ds-btn.danger:hover { filter: brightness(0.95); }
.ds-btn.size-sm { padding: calc(var(--space-spacing-1) * 0.5) var(--space-spacing-2); font-size: 14px; }
.ds-btn.size-md { padding: calc(var(--space-spacing-2) * 0.75) var(--space-spacing-3); font-size: 16px; }
.ds-btn.size-lg { padding: var(--space-spacing-3) calc(var(--space-spacing-3) * 1.25); font-size: 18px; }
.ds-btn[disabled] { opacity: 0.6; cursor: not-allowed; }
`;
