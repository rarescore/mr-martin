/** Stable render dimensions: no resolution switching down during animation. */
export function bagRenderSize(cssHeight: number, devicePixelRatio = 1, previousHeight = 0) {
  const dpr = Math.min(3, Math.max(2, devicePixelRatio || 1));
  const height = Math.min(2560, Math.max(768, previousHeight, Math.ceil(cssHeight * dpr / 128) * 128));
  return { width: Math.round(height * 867 / 1400), height };
}
