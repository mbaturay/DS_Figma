import { readFile } from 'node:fs/promises';
import path from 'node:path';

export interface FigmaPaint {
  type: 'SOLID';
  color: { r: number; g: number; b: number };
  opacity?: number;
}

export interface FigmaEffect {
  type: 'DROP_SHADOW' | 'INNER_SHADOW';
  color: { r: number; g: number; b: number; a?: number };
  offset: { x: number; y: number };
  radius: number;
  spread?: number;
}

export interface FigmaLayout {
  paddingTop?: number;
  paddingRight?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  itemSpacing?: number;
  width?: number;
  height?: number;
}

export interface FigmaTextStyle {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  lineHeight?: number;
}

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  fills?: FigmaPaint[];
  strokes?: FigmaPaint[];
  cornerRadius?: number | number[];
  effects?: FigmaEffect[];
  textStyle?: FigmaTextStyle;
  layout?: FigmaLayout;
  children?: FigmaNode[];
}

export interface FigmaClient {
  loadPageNodes(): Promise<FigmaNode[]>;
}

export interface FigmaClientOptions {
  figmaUrl?: string;
  useReal?: boolean;
  mcpEndpoint?: string;
}

async function loadMockPayload(): Promise<FigmaNode[]> {
  const mockPath = path.join(process.cwd(), 'src', 'mcp', 'mockPayload.json');
  const raw = await readFile(mockPath, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error('mockPayload.json must export an array of nodes');
  }
  return parsed as FigmaNode[];
}

async function fetchFromRealServer(figmaUrl: string, mcpEndpoint?: string): Promise<FigmaNode[]> {
  const endpoint = mcpEndpoint ?? process.env.FIGMA_MCP_ENDPOINT ?? 'http://localhost:8765/figma/nodes';
  const fetchFn = (globalThis as any).fetch as typeof fetch | undefined;
  if (!fetchFn) {
    throw new Error('global fetch is not available in this Node runtime. Use Node 18+ or provide a fetch polyfill.');
  }

  const res = await fetchFn(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: figmaUrl }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Figma MCP request failed (${res.status}): ${text}`);
  }

  const json = await res.json();
  if (Array.isArray(json)) return json as FigmaNode[];
  if (Array.isArray((json as any).nodes)) return (json as any).nodes as FigmaNode[];
  throw new Error('Unexpected MCP response shape; expected array or { nodes: [] }');
}

export function createFigmaClient(opts: FigmaClientOptions = {}): FigmaClient {
  const useReal = opts.useReal ?? process.env.FIGMA_USE_REAL === '1';
  const figmaUrl = opts.figmaUrl ?? process.env.FIGMA_FILE_URL;
  const mcpEndpoint = opts.mcpEndpoint ?? process.env.FIGMA_MCP_ENDPOINT;

  return {
    async loadPageNodes() {
      if (useReal) {
        if (!figmaUrl) {
          throw new Error('FIGMA_USE_REAL=1 requires a figma file URL via --figma-url or FIGMA_FILE_URL env.');
        }
        return fetchFromRealServer(figmaUrl, mcpEndpoint);
      }
      return loadMockPayload();
    },
  };
}
