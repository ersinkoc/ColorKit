import type { ColorInput } from '../types.js'
import { toColor } from '../core/parse.js'
import { type ColorClass } from '../core/color.js'
import { mix } from '../mixing/mix.js'

/**
 * Generate a scale of colors between two colors
 */
export function generateScale(
  start: ColorInput,
  end: ColorInput,
  count: number
): ColorClass[] {
  const c1 = toColor(start)
  const c2 = toColor(end)

  if (count < 2) return [c1]

  const scale: ColorClass[] = []
  // mix() takes a 0-1 ratio
  const step = 1 / (count - 1)

  for (let i = 0; i < count; i++) {
    scale.push(mix(c1, c2, step * i))
  }

  return scale
}
