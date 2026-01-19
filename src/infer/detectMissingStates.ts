import { ComponentSample, MissingStateReport, NamedColor, TypographySample } from '../types.js';
import { luminanceHex } from '../utils/color.js';

export function detectMissingStates(components: ComponentSample[], typeSamples: TypographySample[], colors: NamedColor[]): MissingStateReport {
  const buttonNames = components.filter((c) => c.name.toLowerCase().includes('button')).map((c) => c.name.toLowerCase());
  const inputNames = components.filter((c) => c.name.toLowerCase().includes('input')).map((c) => c.name.toLowerCase());

  const missingButtons: string[] = [];
  if (!buttonNames.some((n) => n.includes('hover'))) missingButtons.push('hover');
  if (!buttonNames.some((n) => n.includes('focus'))) missingButtons.push('focus');
  if (!buttonNames.some((n) => n.includes('disabled'))) missingButtons.push('disabled');

  const missingInputs: string[] = [];
  if (!inputNames.some((n) => n.includes('error'))) missingInputs.push('error state');
  if (!inputNames.some((n) => n.includes('focus'))) missingInputs.push('focus state');

  const headingCount = typeSamples.filter((t) => t.nodeName.toLowerCase().includes('heading')).length;
  const missingType: string[] = [];
  if (headingCount < 2) missingType.push('heading hierarchy');

  const paletteMissing: string[] = [];
  const neutralLums = colors.filter((c) => c.role === 'neutral').map((c) => luminanceHex(c.hex));
  if (!(neutralLums.some((l) => l < 0.2) && neutralLums.some((l) => l > 0.8))) {
    paletteMissing.push('dark mode palette');
  }

  return {
    buttons: missingButtons,
    inputs: missingInputs,
    typography: missingType,
    palette: paletteMissing,
  };
}
