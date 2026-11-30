import type { ColorInput } from '../types.js'
import { toColor } from '../core/parse.js'
import { rgbToHslRaw as rgbToHsl, hslToRgb } from '../conversion/hsl.js'
import { ColorClass } from '../core/color.js'
import { normalizeHue } from '../utils/clamp.js'

/**
 * Rotate the hue of a color by degrees
 */
export function spin(color: ColorInput, degrees: number): ColorClass {
  const c = toColor(color)
  const rgb = c.toRgb()
  const hsl = rgbToHsl(rgb)
  hsl.h = normalizeHue(hsl.h + degrees)
  const resultRgb = hslToRgb(hsl)
  return new ColorClass(resultRgb.r, resultRgb.g, resultRgb.b, resultRgb.a)
}
