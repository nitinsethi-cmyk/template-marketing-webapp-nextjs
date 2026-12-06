import { GlobalStyles } from '@mui/material';
import { useDynamicConfig } from '@statsig/react-bindings';

const DYNAMIC_CONFIG_NAME = 'homepage-color-scheme';

/** Only accept values the browser recognises as a CSS color (also guards against CSS injection). */
function toCssColor(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) {
    return undefined;
  }
  const color = value.trim();

  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
    return CSS.supports('color', color) ? color : undefined;
  }
  return undefined;
}

/**
 * Reads the Statsig dynamic config `homepage-color-scheme` and applies:
 * - `backgroundcolor` → page background color
 * - `fontcolor`       → color of all text
 *
 * Render it on the homepage only; the styles are removed when the page unmounts.
 * Nothing is applied during SSR or before the Statsig client is ready (the
 * config returns no values then), and the default theme stays in place if a
 * value is missing or invalid.
 */
export function HomepageColorScheme() {
  const config = useDynamicConfig(DYNAMIC_CONFIG_NAME);

  const backgroundColor = toCssColor(config.get('backgroundcolor'));
  const fontColor = toCssColor(config.get('fontcolor'));

  if (!backgroundColor && !fontColor) {
    return null;
  }

  return (
    <GlobalStyles
      styles={{
        ...(backgroundColor && { body: { backgroundColor: `${backgroundColor} !important` } }),
        ...(fontColor && { 'body, body *': { color: `${fontColor} !important` } }),
      }}
    />
  );
}
