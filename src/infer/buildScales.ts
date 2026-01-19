import { TypographySample, SpacingSample, RadiusSample } from '../types.js';

function dedupeAndSort(values: number[]): number[] {
  return Array.from(new Set(values.map((v) => Math.round(v)))).sort((a, b) => a - b);
}

export function buildTypeScale(samples: TypographySample[]): number[] {
  const sizes = samples.map((t) => t.style.fontSize ?? 0).filter((v) => v > 0);
  return dedupeAndSort(sizes);
}

export function buildSpacingScale(samples: SpacingSample[]): number[] {
  const values: number[] = [];
  samples.forEach((s) => {
    values.push(...s.padding.filter((p) => p > 0));
    if (s.gap && s.gap > 0) values.push(s.gap);
  });
  return dedupeAndSort(values);
}

export function buildRadiusScale(samples: RadiusSample[]): number[] {
  return dedupeAndSort(samples.map((r) => r.radius).filter((v) => v > 0));
}
