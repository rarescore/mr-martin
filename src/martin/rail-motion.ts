/** The bag starts falling once Grab a bag enters, and lands as that card
 * settles into the upper half of the screen. It must not finish the
 * instant the card top crosses the bottom edge. */
export function railDockProgress(viewportHeight: number, insideBottom: number, slotTop: number | undefined) {
  const exit = Math.max(0, viewportHeight - insideBottom);
  const travel = Math.max(1, viewportHeight * 0.85);
  if (exit <= 0) return 0;
  if (slotTop === undefined) return Math.min(1, exit / travel);
  const climbed = viewportHeight - slotTop;
  return Math.max(0, Math.min(1, climbed / travel));
}

/** Fractional index from actual card centers; no snap or scroll writes. */
export function railPosition(centers: readonly { index: number; center: number }[], mid: number) {
  if (!centers.length) return null;
  const first = centers[0];
  if (mid <= first.center) return first.index;
  for (let i = 1; i < centers.length; i++) {
    const left = centers[i - 1], right = centers[i];
    if (mid <= right.center) {
      const t = (mid - left.center) / Math.max(1, right.center - left.center);
      return left.index + (right.index - left.index) * t;
    }
  }
  return centers[centers.length - 1].index;
}
