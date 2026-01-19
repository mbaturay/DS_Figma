# figma-page-to-design-system

Generate design tokens, Tailwind config, component scaffolds, and a report from a Figma page. Runs locally using a mock payload by default—no external calls required.

## What it does
- Loads Figma-like nodes (mock JSON or future MCP adapter)
- Extracts colors, typography, spacing, radii, shadows, and component variants
- Infers color roles, scales, and missing states
- Emits:
  - `tokens/tokens.json`
  - `src/styles/tokens.css`
  - `tailwind.config.ts`
  - `src/components/{Button,Card,Input}.ts`
  - `report.md`

## Getting started
```bash
npm install
npm run gen      # uses mock payload in src/mcp/mockPayload.json

# With a real Figma MCP server (HTTP endpoint configurable):
FIGMA_USE_REAL=1 FIGMA_FILE_URL="https://www.figma.com/file/.." FIGMA_MCP_ENDPOINT="http://localhost:8765/figma/nodes" npm run gen

# Or via CLI flag
npm run gen -- --figma-url "https://www.figma.com/file/..." --use-real
```

## Output overview
- `tokens/tokens.json`: `{ colors, typography, spacing, radii, shadows }`
- `src/styles/tokens.css`: `:root` CSS variables mirroring tokens
- `tailwind.config.ts`: `theme.extend` wired to CSS vars and typography sizes
- `src/components`: simple Button/Card/Input render helpers using tokens
- `report.md`: summary, scales, missing states, confidence score

## Determinism
- Purely deterministic given the same `mockPayload.json`; no randomness.
- Regenerating will overwrite the same outputs; add them to `.gitignore` as desired (already included).

## Project structure
```
src/
  mcp/             # mock + future MCP adapter
  extract/         # raw data extraction helpers
  infer/           # color clustering, naming, scales, missing states
  generate/        # writers for tokens, css, tailwind, components, report
  index.ts         # CLI entry (npm run gen)
```

## Notes
- Tailwind config uses CSS variables; include `src/styles/tokens.css` in your app.
- Components are minimal string renderers to showcase token application; swap with your framework of choice.
- Real MCP mode expects an endpoint (default `http://localhost:8765/figma/nodes`) that accepts `{ url }` POST and returns an array of nodes or `{ nodes: [] }`.
