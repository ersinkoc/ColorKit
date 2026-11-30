/**
 * Clamp a number between min and max values
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * Clamp a number between 0 and 1
 */
export function clamp01(value: number): number {
  return clamp(value, 0, 1)
}

/**
 * Clamp a number between 0 and 255
 */
export function clamp0255(value: number): number {
  return clamp(value, 0, 255)
}

/**
 * Clamp a number between 0 and 100
 */
export function clamp0100(value: number): number {
  return clamp(value, 0, 100)
}

/**
 * Clamp a number between 0 and 360
 */
export function clamp0360(value: number): number {
  return clamp(value, 0, 360)
}

/**
 * Normalize a hue angle to the range [0, 360).
 * A NaN hue (CSS `none` / powerless hue of an achromatic color) becomes 0.
 */
export function normalizeHue(value: number): number {
  if (!Number.isFinite(value)) return 0
  const h = value % 360
  const wrapped = h < 0 ? h + 360 : h
  // `-1e-15 + 360` rounds to 360; `+ 0` turns -0 into 0
  return wrapped >= 360 ? 0 : wrapped + 0
}
