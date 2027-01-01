export interface SwipeSample {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  durationMs: number;
  viewportW: number;
  viewportH: number;
}

/**
 * Classifies a deliberate fast horizontal peel swipe across the crispy sugar shell
 * using viewport-normalized distance, aspect-ratio, and speed thresholds so ordinary
 * kneading never accidentally peels the shell.
 */
export function isHorizontalPeelSwipe(sample: SwipeSample): boolean {
  if (sample.durationMs > 480 || sample.durationMs < 35) return false;
  const absDx = Math.abs(sample.endX - sample.startX);
  const absDy = Math.abs(sample.endY - sample.startY);
  const minW = Math.max(85, sample.viewportW * 0.2);
  return absDx >= minW && absDx / Math.max(1, absDy) >= 1.6;
}
