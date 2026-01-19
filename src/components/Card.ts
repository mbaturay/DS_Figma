export function renderCard(content: string): string {
  return `<div class="ds-card">${content}</div>`;
}

export const cardStyles = `
.ds-card {
  background: var(--color-neutral-500);
  border-radius: var(--radius-radius-2);
  padding: var(--space-spacing-3);
  box-shadow: var(--shadow-shadow-1);
}
`;
