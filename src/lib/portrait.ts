export type Gaze = 'front' | 'left' | 'right' | 'up' | 'down';
export interface PortraitBounds { left: number; top: number; width: number; height: number; }

/** Map pointer position to an actual head pose, with a neutral zone and sector hysteresis. */
export function getPortraitGaze(pointerX: number, pointerY: number, bounds: PortraitBounds, previous: Gaze = 'front'): Gaze {
  if (bounds.width <= 0 || bounds.height <= 0 || !Number.isFinite(pointerX) || !Number.isFinite(pointerY)) return 'front';
  const x = (pointerX - (bounds.left + bounds.width / 2)) / (bounds.width / 2);
  const y = (pointerY - (bounds.top + bounds.height * .4)) / (bounds.height / 2);
  if (Math.max(Math.abs(x), Math.abs(y)) < .22) return 'front';
  const horizontal = previous === 'left' || previous === 'right';
  if (Math.abs(x) > Math.abs(y) * (horizontal ? .85 : 1.15)) return x < 0 ? 'left' : 'right';
  return y < 0 ? 'up' : 'down';
}
