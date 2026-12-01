import type { ColorInput, HslaColor } from '../types.js'
import { toColor } from '../core/parse.js'
import { rgbToHslRaw as rgbToHsl, hslToRgb } from '../conversion/hsl.js'
import { ColorClass } from '../core/color.js'

/**
 * Get monochromatic colors: `count` colors of the same hue and saturation,
 * the base color first, followed by lightness variations alternating darker /
 * lighter and moving away from the base.
 *
 * The variations are spread evenly between the base lightness and black / white
 * (exclusive), in proportion to the room on each side, so pure black and pure
 * white are never produced (unless the base itself is). A `count` below 1 is
 * treated as 1 (just the base).
 */
export function getMonochromatic(color: ColorInput, count: number): ColorClass[] {
  const c = toColor(color)
  const hsl = rgbToHsl(c.toRgb())
  const alpha = c.alpha()

  const total = Number.isFinite(count) ? Math.max(1, Math.floor(count)) : 1
  const variations = total - 1

  // Split the variations between the darker and lighter side by available room.
  const darkCount = Math.round((variations * hsl.l) / 100)
  const lightCount = variations - darkCount
  const darkStep = hsl.l / (darkCount + 1)
  const lightStep = (100 - hsl.l) / (lightCount + 1)

  const make = (l: number): ColorClass => {
    const hsla: HslaColor = { h: hsl.h, s: hsl.s, l, a: alpha }
    const rgb = hslToRgb(hsla)
    return new ColorClass(rgb.r, rgb.g, rgb.b, rgb.a)
  }

  const colors: ColorClass[] = [c]
  for (let i = 1; colors.length < total; i++) {
    if (i <= darkCount) colors.push(make(hsl.l - darkStep * i))
    if (i <= lightCount && colors.length < total) colors.push(make(hsl.l + lightStep * i))
  }
  return colors
}
