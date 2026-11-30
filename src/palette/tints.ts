import type { ColorInput } from '../types.js'
import { toColor } from '../core/parse.js'
import { lighten } from '../manipulation/lighten.js'
import { ColorClass } from '../core/color.js'

/**
 * Generate tints (lighter variations) of a color
 * Returns `count` colors starting with the original color and ending with white;
 * lightness is spread evenly between the two (so no step saturates early).
 */
export function generateTints(color: ColorInput, count: number = 11): ColorClass[] {
  const c = toColor(color)
  const tints: ColorClass[] = [c]
  if (count < 2) return tints

  const lightness = c.lightness()
  for (let i = 1; i < count - 1; i++) {
    tints.push(lighten(c, ((100 - lightness) * i) / (count - 1)))
  }

  // Last tint is pure white
  tints.push(new ColorClass(255, 255, 255, c.alpha()))

  return tints
}
