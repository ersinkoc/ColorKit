import { describe, it, expect } from 'vitest'
import { generatePalette } from '../../src/palette/generate.js'
import { ColorClass } from '../../src/core/color.js'
import { parseColor } from '../../src/core/parse.js'

describe('generatePalette', () => {
  it('should generate a palette with default options', () => {
    const color = new ColorClass(255, 0, 0)
    const palette = generatePalette(color)

    // Should have 50-950 steps
    expect(palette).toHaveProperty('50')
    expect(palette).toHaveProperty('950')
  })

  it('should accept HEX string', () => {
    const palette = generatePalette('#ff0000')
    expect(palette).toHaveProperty('50')
  })

  it('should generate valid HEX colors', () => {
    const color = new ColorClass(255, 0, 0)
    const palette = generatePalette(color)

    Object.values(palette).forEach((hex) => {
      expect(hex).toMatch(/^#[0-9a-f]{6}$/i)
    })
  })

  it('should have base color at 500', () => {
    const color = new ColorClass(255, 0, 0)
    const palette = generatePalette(color)

    // Base is the input color
    expect(palette[500]).toBe('#ff0000')
  })

  it('should generate lighter tints', () => {
    const color = new ColorClass(100, 0, 0)
    const palette = generatePalette(color)

    expect(parseColor(palette[50]!)!.lightness()).toBeGreaterThan(color.lightness())
  })

  it('should generate darker shades', () => {
    const color = new ColorClass(200, 0, 0)
    const palette = generatePalette(color)

    const shade900 = palette[900]
    expect(shade900).toBeDefined()
  })

  it('should respect custom options', () => {
    const color = new ColorClass(255, 0, 0)
    const palette = generatePalette(color, { tints: 3, shades: 3 })

    // 3 tints (50-250), the base (500) and 3 shades (600, 700, 950)
    expect(
      Object.keys(palette)
        .map(Number)
        .sort((a, b) => a - b)
    ).toEqual([50, 150, 250, 500, 600, 700, 950])
  })
})
