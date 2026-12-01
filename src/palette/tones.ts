import type { ColorInput } from '../types.js'
import { toColor } from '../core/parse.js'
import { type ColorClass } from '../core/color.js'
import { tone } from '../mixing/tint.js'

/**
 * Generate tones (gray mixed variations) of a color
 */
export function generateTones(color: ColorInput, count: number): ColorClass[] {
  const c = toColor(color)
  const tones: ColorClass[] = [c]

  const step = 100 / count
  for (let i = 1; i < count; i++) {
    tones.push(tone(c, step * i))
  }

  return tones
}
