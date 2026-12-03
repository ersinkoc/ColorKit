import type { ColorInput, BlendMode } from '../types.js'
import { toColor } from '../core/parse.js'
import { ColorClass } from '../core/color.js'
import { clamp0255 } from '../utils/clamp.js'

/**
 * Blend two colors using a blend mode
 */
export function blend(color1: ColorInput, color2: ColorInput, mode: BlendMode): ColorClass {
  const c1 = toColor(color1) // top
  const c2 = toColor(color2) // bottom

  // Blend, then composite source-over with both alphas (W3C Compositing spec):
  // Cs' = (1 - ab) * Cs + ab * B(Cb, Cs), Co = (as * Cs' + ab * Cb * (1 - as)) / ao
  const as = c1.alpha()
  const ab = c2.alpha()
  const ao = as + ab * (1 - as)
  const channel = (cs: number, cb: number): number => {
    if (ao === 0) return cb
    const blended = mode === 'normal' ? cs : (1 - ab) * cs + ab * blendChannel(cb, cs, mode)
    return Math.round((as * blended + ab * cb * (1 - as)) / ao)
  }

  // c1 is the source (top layer), c2 the backdrop (bottom layer)
  return new ColorClass(
    channel(c1.red(), c2.red()),
    channel(c1.green(), c2.green()),
    channel(c1.blue(), c2.blue()),
    ao
  )
}

/**
 * Separable blend modes from the W3C Compositing and Blending spec
 * (https://www.w3.org/TR/compositing-1/#blending), B(Cb, Cs).
 * @param backdrop - backdrop channel (0-255)
 * @param source - source channel (0-255)
 * @returns blended channel (0-255, unrounded)
 */
function blendChannel(backdrop: number, source: number, mode: BlendMode): number {
  const cb = backdrop / 255
  const cs = source / 255

  const multiply = (x: number, y: number) => x * y
  const screen = (x: number, y: number) => x + y - x * y
  const hardLight = (b: number, s: number) => (s <= 0.5 ? multiply(b, 2 * s) : screen(b, 2 * s - 1))

  let result: number

  switch (mode) {
    case 'multiply':
      result = multiply(cb, cs)
      break
    case 'screen':
      result = screen(cb, cs)
      break
    case 'overlay':
      result = hardLight(cs, cb)
      break
    case 'darken':
      result = Math.min(cb, cs)
      break
    case 'lighten':
      result = Math.max(cb, cs)
      break
    case 'color-dodge':
      result = cb === 0 ? 0 : cs === 1 ? 1 : Math.min(1, cb / (1 - cs))
      break
    case 'color-burn':
      result = cb === 1 ? 1 : cs === 0 ? 0 : 1 - Math.min(1, (1 - cb) / cs)
      break
    case 'hard-light':
      result = hardLight(cb, cs)
      break
    case 'soft-light': {
      if (cs <= 0.5) {
        result = cb - (1 - 2 * cs) * cb * (1 - cb)
      } else {
        const d = cb <= 0.25 ? ((16 * cb - 12) * cb + 4) * cb : Math.sqrt(cb)
        result = cb + (2 * cs - 1) * (d - cb)
      }
      break
    }
    case 'difference':
      result = Math.abs(cb - cs)
      break
    case 'exclusion':
      result = cb + cs - 2 * cb * cs
      break
    default:
      result = cs
  }

  return clamp0255(result * 255)
}
