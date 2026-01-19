import { createFigmaClient } from './mcp/figmaClient.js';
import { flattenNodes } from './utils/nodes.js';
import { extractColors } from './extract/extractColors.js';
import { extractTypography } from './extract/extractTypography.js';
import { extractSpacing } from './extract/extractSpacing.js';
import { extractRadii } from './extract/extractRadii.js';
import { extractShadows } from './extract/extractShadows.js';
import { extractComponents } from './extract/extractComponents.js';
import { clusterColors } from './infer/clusterColors.js';
import { proposeNames } from './infer/proposeNames.js';
import { buildRadiusScale, buildSpacingScale, buildTypeScale } from './infer/buildScales.js';
import { detectMissingStates } from './infer/detectMissingStates.js';
import { writeTokensJson } from './generate/writeTokensJson.js';
import { writeTokensCss } from './generate/writeTokensCss.js';
import { writeTailwindConfig } from './generate/writeTailwindConfig.js';
import { writeComponents } from './generate/writeComponents.js';
import { writeReport } from './generate/writeReport.js';
import { rgbaToCssString } from './utils/color.js';
import type { NamedColor, TokenBundle, TypographySample, ReportData } from './types.js';

function sanitize(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function buildTypographyTokens(samples: TypographySample[]): Record<string, { fontFamily?: string; fontWeight?: number; fontSize?: number; lineHeight?: number }> {
  const tokens: Record<string, { fontFamily?: string; fontWeight?: number; fontSize?: number; lineHeight?: number }> = {};
  for (const sample of samples) {
    const key = sanitize(sample.nodeName || 'type');
    if (!tokens[key]) {
      tokens[key] = { ...sample.style };
    }
  }
  return tokens;
}

function buildSpacingTokens(scale: number[]): Record<string, number> {
  const tokens: Record<string, number> = {};
  scale.forEach((value, idx) => {
    tokens[`spacing-${idx + 1}`] = value;
  });
  return tokens;
}

function buildRadiusTokens(scale: number[]): Record<string, number> {
  const tokens: Record<string, number> = {};
  scale.forEach((value, idx) => {
    tokens[`radius-${idx + 1}`] = value;
  });
  return tokens;
}

function buildShadowTokens(shadowSamples: ReturnType<typeof extractShadows>): Record<string, string> {
  return shadowSamples.reduce<Record<string, string>>((acc, sample, idx) => {
    const { effect } = sample;
    const color = rgbaToCssString(effect.color.r, effect.color.g, effect.color.b, effect.color.a ?? 1);
    const spread = effect.spread ?? 0;
    const name = `shadow-${idx + 1}`;
    acc[name] = `${color} ${effect.offset.x}px ${effect.offset.y}px ${effect.radius}px ${spread}px`;
    return acc;
  }, {});
}

function computeConfidence(colors: NamedColor[], typeScale: number[], spacingScale: number[], radiusScale: number[], shadows: Record<string, string>): number {
  const parts = [colors.length, typeScale.length, spacingScale.length, radiusScale.length, Object.keys(shadows).length];
  const normalized = parts.map((v) => Math.min(v / 5, 1));
  const score = normalized.reduce((sum, v) => sum + v, 0) / normalized.length;
  return Math.min(1, Math.max(0.35, score));
}

function parseArgs(argv: string[]): { figmaUrl?: string; useReal?: boolean } {
  let figmaUrl: string | undefined;
  let useReal = process.env.FIGMA_USE_REAL === '1';
  for (const arg of argv) {
    if (arg.startsWith('--figma-url=')) figmaUrl = arg.split('=')[1];
    if (arg === '--figma-url') {
      const idx = argv.indexOf(arg);
      figmaUrl = argv[idx + 1];
    }
    if (arg === '--use-real') useReal = true;
  }
  return { figmaUrl, useReal };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const figma = createFigmaClient({ figmaUrl: args.figmaUrl, useReal: args.useReal });
  const nodes = await figma.loadPageNodes();
  const flattened = flattenNodes(nodes);

  const colorSamples = extractColors(flattened);
  const typographySamples = extractTypography(flattened);
  const spacingSamples = extractSpacing(flattened);
  const radiusSamples = extractRadii(flattened);
  const shadowSamples = extractShadows(flattened);
  const components = extractComponents(flattened);

  const clustered = clusterColors(colorSamples);
  const namedColors = proposeNames(clustered);
  const typeScale = buildTypeScale(typographySamples);
  const spacingScale = buildSpacingScale(spacingSamples);
  const radiusScale = buildRadiusScale(radiusSamples);
  const missing = detectMissingStates(components, typographySamples, namedColors);
  const shadows = buildShadowTokens(shadowSamples);

  const tokens: TokenBundle = {
    colors: Object.fromEntries(namedColors.map((c) => [c.name, c.hex])),
    typography: buildTypographyTokens(typographySamples),
    spacing: buildSpacingTokens(spacingScale),
    radii: buildRadiusTokens(radiusScale),
    shadows,
  };

  await writeTokensJson(tokens);
  await writeTokensCss(tokens);
  await writeTailwindConfig(tokens);
  await writeComponents(tokens);

  const report: ReportData = {
    totals: {
      colors: namedColors.length,
      fonts: Object.keys(tokens.typography).length,
      spacing: spacingScale.length,
      radii: radiusScale.length,
      shadows: Object.keys(shadows).length,
    },
    colorRoles: namedColors,
    typeScale,
    spacingScale,
    radiusScale,
    shadows,
    missing,
    confidence: computeConfidence(namedColors, typeScale, spacingScale, radiusScale, shadows),
  };

  await writeReport(report);
  console.log(`✅ Generated tokens, Tailwind config, components, and report using ${args.useReal ? 'real MCP' : 'mock data'}.`);
}

main().catch((err) => {
  console.error('Generation failed:', err);
  process.exitCode = 1;
});
