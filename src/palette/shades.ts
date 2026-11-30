import type { ColorInput } from '../types.js'
import { toColor } from '../core/parse.js'
import { ColorClass } from '../core/color.js'
import { darken } from '../manipulation/lighten.js'

/**
 * Generate shades (darker variations) of a color
 * Returns `count` colors starting with the original color and ending with black;
 * lightness is spread evenly between the two (so no step saturates early).
 */
export function generateShades(color: ColorInput, count: number = 11): ColorClass[] {
  const c = toColor(color)
  const shades: ColorClass[] = [c]
  if (count < 2) return shades

  const lightness = c.lightness()
  for (let i = 1; i < count - 1; i++) {
    shades.push(darken(c, (lightness * i) / (count - 1)))
  }

  // Last shade is pure black
  shades.push(new ColorClass(0, 0, 0, c.alpha()))

  return shades
}
