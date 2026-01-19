import { FigmaEffect, FigmaNode, FigmaPaint, FigmaTextStyle } from './mcp/figmaClient.js';

export type FlattenedNode = FigmaNode & { parentName?: string };

export interface ColorSample {
  hex: string;
  usage: 'fill' | 'stroke';
  count: number;
  nodeName: string;
}

export interface TypographySample {
  style: FigmaTextStyle;
  nodeName: string;
}

export interface SpacingSample {
  padding: number[];
  gap?: number;
  nodeName: string;
}

export interface RadiusSample {
  radius: number;
  nodeName: string;
}

export interface ShadowSample {
  effect: FigmaEffect;
  nodeName: string;
}

export interface ComponentSample {
  name: string;
  type: string;
}

export interface TokenBundle {
  colors: Record<string, string>;
  typography: Record<string, TypographyToken>;
  spacing: Record<string, number>;
  radii: Record<string, number>;
  shadows: Record<string, string>;
}

export interface TypographyToken {
  fontFamily?: string;
  fontWeight?: number;
  fontSize?: number;
  lineHeight?: number;
}

export interface MissingStateReport {
  buttons: string[];
  inputs: string[];
  typography: string[];
  palette: string[];
}

export interface GeneratorContext {
  tokens: TokenBundle;
  colorRoles: Record<string, string>;
  typeScale: number[];
  spacingScale: number[];
  radiusScale: number[];
  shadows: Record<string, string>;
  components: ComponentSample[];
  missing: MissingStateReport;
  confidence: number;
}

export type ColorRole = 'neutral' | 'brand' | 'danger' | 'success' | 'warning' | 'info';

export type NamedColor = { name: string; hex: string; role: ColorRole };

export type TokensSource = {
  nodes: FigmaNode[];
  flattened: FlattenedNode[];
  colors: ColorSample[];
  typography: TypographySample[];
  spacing: SpacingSample[];
  radii: RadiusSample[];
  shadows: ShadowSample[];
  components: ComponentSample[];
};

export type ExtractFn<T> = (nodes: FlattenedNode[]) => T;

export type InferenceFns = {
  namedColors: NamedColor[];
  spacingScale: number[];
  radiusScale: number[];
  typeScale: number[];
  missing: MissingStateReport;
};

export type BuildContext = TokensSource & InferenceFns;

export type ReportData = {
  totals: {
    colors: number;
    fonts: number;
    spacing: number;
    radii: number;
    shadows: number;
  };
  colorRoles: NamedColor[];
  typeScale: number[];
  spacingScale: number[];
  radiusScale: number[];
  shadows: Record<string, string>;
  missing: MissingStateReport;
  confidence: number;
};

export type ColorNormalizer = (paint: FigmaPaint) => string | null;
