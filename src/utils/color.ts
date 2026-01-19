import { FigmaPaint } from '../mcp/figmaClient.js';

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function to255(value: number): number {
  return Math.round(clamp01(value) * 255);
}

export function rgbToHex(r: number, g: number, b: number): string {
  const componentToHex = (c: number) => c.toString(16).padStart(2, '0');
  return `#${componentToHex(to255(r))}${componentToHex(to255(g))}${componentToHex(to255(b))}`.toUpperCase();
}

export function luminance(r: number, g: number, b: number): number {
  const channel = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: h * 360, s, l };
}

export function normalizePaint(paint: FigmaPaint): string | null {
  if (paint.type !== 'SOLID') return null;
  const { r, g, b } = paint.color;
  return rgbToHex(to255(r), to255(g), to255(b));
}

export function sortHexesByLuminance(hexes: string[]): string[] {
  return [...hexes].sort((a, b) => luminanceHex(a) - luminanceHex(b));
}

export function luminanceHex(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return luminance(r, g, b);
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const match = hex.replace('#', '');
  const r = parseInt(match.slice(0, 2), 16);
  const g = parseInt(match.slice(2, 4), 16);
  const b = parseInt(match.slice(4, 6), 16);
  return { r, g, b };
}

export function rgbaToCssString(r: number, g: number, b: number, a = 1): string {
  return `rgba(${to255(r)}, ${to255(g)}, ${to255(b)}, ${clamp01(a).toFixed(3)})`;
}
