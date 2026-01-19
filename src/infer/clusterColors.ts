import { ColorSample, NamedColor, ColorRole } from '../types.js';
import { hexToRgb, rgbToHsl } from '../utils/color.js';

function roleForHue(hex: string, saturation: number): ColorRole | null {
  const { r, g, b } = hexToRgb(hex);
  const { h } = rgbToHsl(r, g, b);
  if (saturation < 0.12) return 'neutral';
  if (h < 20 || h > 340) return 'danger';
  if (h >= 30 && h <= 60) return 'warning';
  if (h >= 90 && h <= 150) return 'success';
  if (h >= 190 && h <= 230) return 'info';
  return null;
}

export function clusterColors(samples: ColorSample[]): NamedColor[] {
  if (!samples.length) return [];
  const totals = new Map<string, number>();
  for (const sample of samples) {
    totals.set(sample.hex, (totals.get(sample.hex) ?? 0) + sample.count);
  }

  const preliminary: { hex: string; role: ColorRole | null; saturation: number }[] = [];
  for (const [hex, count] of totals.entries()) {
    const { r, g, b } = hexToRgb(hex);
    const { s } = rgbToHsl(r, g, b);
    const role = roleForHue(hex, s);
    preliminary.push({ hex, role, saturation: s * count });
  }

  const brandCandidate = preliminary
    .filter((c) => !c.role && c.saturation > 0.15)
    .sort((a, b) => b.saturation - a.saturation)[0];

  const named: NamedColor[] = [];
  preliminary.forEach((item) => {
    if (item.role) {
      named.push({ hex: item.hex, role: item.role, name: '' });
      return;
    }
    if (brandCandidate && Math.abs(hexToRgb(item.hex).r - hexToRgb(brandCandidate.hex).r) < 80) {
      named.push({ hex: item.hex, role: 'brand', name: '' });
    } else {
      named.push({ hex: item.hex, role: 'neutral', name: '' });
    }
  });

  return named;
}
