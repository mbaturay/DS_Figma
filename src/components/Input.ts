export interface InputProps {
  label?: string;
  value?: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}

export function renderInput(props: InputProps): string {
  const stateClass = props.error ? 'error' : 'default';
  const disabled = props.disabled ? 'disabled' : '';
  const label = props.label ? `<label class="ds-input__label">${props.label}</label>` : '';
  const error = props.error ? `<div class="ds-input__error">${props.error}</div>` : '';
  const input = `<input class="ds-input ${stateClass}" value="${props.value ?? ''}" placeholder="${props.placeholder ?? ''}" ${disabled}/>`;
  return `<div class="ds-input__wrapper">${label}${input}${error}</div>`;
}

export const inputStyles = `
.ds-input__wrapper { display: flex; flex-direction: column; gap: var(--space-spacing-1); }
.ds-input__label { font-weight: 600; color: #0f172a; }
.ds-input {
  padding: var(--space-spacing-1) var(--space-spacing-2);
  border-radius: var(--radius-radius-2);
  border: 1px solid var(--color-neutral-500);
  background: white;
  transition: box-shadow 120ms ease, border-color 120ms ease;
}
.ds-input:focus { outline: 2px solid var(--color-neutral-500); outline-offset: 2px; }
.ds-input.error { border-color: var(--color-neutral-500); }
.ds-input__error { color: var(--color-neutral-500); font-size: 14px; }
.ds-input[disabled] { opacity: 0.6; cursor: not-allowed; }
`;
