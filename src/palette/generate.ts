import type { ColorInput, PaletteOptions } from '../types.js'
import { toColor } from '../core/parse.js'
import { generateTints } from './tints.js'
import { generateShades } from './shades.js'

/**
 * Generate a full palette with tints, shades, and tones
 */
export function generatePalette(
  color: ColorInput,
  options: PaletteOptions = {}
): Record<number, string> {
  const { tints: numTints = 5, shades: numShades = 5 } = options
  const c = toColor(color)

  const palette: Record<number, string> = {}

  // Tints (lighter): 50, 150, ... lightest first. White itself is excluded.
  const allTints = generateTints(c, numTints + 2) // [base, t1..tN, white]
  for (let i = 0; i < numTints; i++) {
    palette[50 + i * 100] = allTints[numTints - i]!.toHex()
  }

  // Base color at 500
  palette[500] = c.toHex()

  // Shades (darker): 600, 700, ... and the darkest at 950. Black itself is excluded.
  const allShades = generateShades(c, numShades + 2) // [base, s1..sN, black]
  for (let i = 1; i < numShades; i++) {
    palette[500 + i * 100] = allShades[i]!.toHex()
  }
  if (numShades > 0) palette[950] = allShades[numShades]!.toHex()

  return palette
}
