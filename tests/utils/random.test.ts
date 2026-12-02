import { describe, it, expect } from 'vitest'
import { randomColor, randomHex, randomPalette } from '../../src/utils/random.js'
import { ColorClass, color } from '../../src/core/color.js'

describe('randomColor', () => {
  it('should generate a valid color', () => {
    const color = randomColor()
    expect(color).toBeInstanceOf(ColorClass)
  })

  it('should generate valid RGB values', () => {
    const color = randomColor()
    expect(color.red()).toBeGreaterThanOrEqual(0)
    expect(color.red()).toBeLessThanOrEqual(255)
    expect(color.green()).toBeGreaterThanOrEqual(0)
    expect(color.green()).toBeLessThanOrEqual(255)
    expect(color.blue()).toBeGreaterThanOrEqual(0)
    expect(color.blue()).toBeLessThanOrEqual(255)
  })

  it('should accept options', () => {
    const color = randomColor({ alpha: 0.5 })
    expect(color).toBeInstanceOf(ColorClass)
  })

  it('should generate different colors', () => {
    const color1 = randomColor()
    const color2 = randomColor()
    expect(color1.toHex()).not.toBe(color2.toHex())
  })

  it('should honour hue and saturation ranges', () => {
    for (let i = 0; i < 20; i++) {
      const hsl = randomColor({ hue: [120, 120], saturation: [100, 100] }).toHsl()
      // Rounding through 8-bit RGB blurs hue and saturation near black and white.
      if (hsl.l > 5 && hsl.l < 95) {
        expect(hsl.h).toBeGreaterThanOrEqual(119)
        expect(hsl.h).toBeLessThanOrEqual(121)
        expect(hsl.s).toBeGreaterThanOrEqual(98)
      }
    }
  })

  it('should honour the light and dark luminance options', () => {
    for (let i = 0; i < 20; i++) {
      expect(randomColor({ luminance: 'light' }).toHsl().l).toBeGreaterThanOrEqual(59)
      expect(randomColor({ luminance: 'dark' }).toHsl().l).toBeLessThanOrEqual(41)
    }
  })

  it('should respect alpha option', () => {
    const color = randomColor({ alpha: 0 })
    expect(color.alpha()).toBe(0)
  })
})

describe('randomHex', () => {
  it('should generate valid HEX', () => {
    const hex = randomHex()
    expect(hex).toMatch(/^#[0-9a-f]{6}$/i)
  })

  it('should generate different values', () => {
    const hex1 = randomHex()
    const hex2 = randomHex()
    expect(hex1).not.toBe(hex2)
  })

  it('should generate valid colors', () => {
    const hex = randomHex()
    expect(color(hex)).toBeInstanceOf(ColorClass)
    expect(hex).toMatch(/^#[0-9a-f]{6}$/i)
  })
})

describe('randomPalette', () => {
  it('should generate default number of colors', () => {
    const palette = randomPalette()
    expect(palette).toHaveLength(5)
  })

  it('should generate ColorClass instances', () => {
    const palette = randomPalette()
    palette.forEach((color) => {
      expect(color).toBeInstanceOf(ColorClass)
    })
  })

  it('should respect count option', () => {
    const palette = randomPalette(10)
    expect(palette).toHaveLength(10)
  })

  it('should generate different colors', () => {
    const palette = randomPalette(10)
    const uniqueColors = new Set(palette.map((c) => c.toHex()))
    expect(uniqueColors.size).toBeGreaterThan(1)
  })

  it('should generate valid HEX values', () => {
    const palette = randomPalette()
    palette.forEach((color) => {
      expect(color.toHex()).toMatch(/^#[0-9a-f]{6}$/i)
    })
  })
})
