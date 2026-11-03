export interface PortraitBounds { left: number; top: number; width: number; height: number; }
export const HEAD_LIMITS = { yaw: Math.PI * 28 / 180, pitch: Math.PI * 18 / 180 };

/** Continuous target angles, in radians. No sectors, image frames or dead zones. */
export function getHeadTarget(pointerX: number, pointerY: number, bounds: PortraitBounds) {
  if (bounds.width <= 0 || bounds.height <= 0 || ![pointerX, pointerY, bounds.left, bounds.top, bounds.width, bounds.height].every(Number.isFinite)) return { yaw: 0, pitch: 0 };
  const x = (pointerX - (bounds.left + bounds.width / 2)) / (bounds.width * .8);
  const y = (pointerY - (bounds.top + bounds.height * .43)) / (bounds.height * .8);
  return { yaw: Math.tanh(x) * HEAD_LIMITS.yaw, pitch: Math.tanh(y) * HEAD_LIMITS.pitch };
}

/** Exponential response is independent of refresh rate (30/60/120/144 Hz). */
export function dampingAlpha(seconds: number, responsiveness = 14) {
  return Number.isFinite(seconds) && seconds > 0 ? 1 - Math.exp(-responsiveness * seconds) : 0;
}

export function smoothstep(min: number, max: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return t * t * (3 - 2 * t);
}
