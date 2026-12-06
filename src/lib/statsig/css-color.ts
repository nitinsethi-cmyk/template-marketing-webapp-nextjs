/** Returns the value as a CSS color if the browser accepts it, otherwise `undefined` (also guards against CSS injection). */
export function toCssColor(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) {
    return undefined;
  }
  const color = value.trim();

  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
    return CSS.supports('color', color) ? color : undefined;
  }
  return undefined;
}
