/**
 * Regression tests for defects found during the 1.1.0 hardening pass.
 * Each block reproduces a bug that shipped in 1.0.1.
 */
import { describe, it, expect } from 'vitest'
import {
  color,
  rgb,
  hsl,
  hsv,
  hwb,
  mix,
  lighten,
  saturate,
  spin,
  generateScale,
  generatePalette,
  generateTints,
  generateShades,
  getContrast,
  getLuminance,
  hexToRgb,
  rgbToHsl,
  rgbToHsv,
  rgbToHwb,
  hslToRgb,
  hsvToRgb,
  hwbToRgb,
  isValidColor,
  getNamedColor,
  parseGradient,
  createGradient,
  createColorPicker,
  ColorClass,
} from '../../src/index.js'

describe('Color#mix default amount', () => {
  it('mixes 50/50 by default (was: returned the other color)', () => {
    expect(color('#ff0000')!.mix('#0000ff').toHex()).toBe('#800080')
  })
})

describe('generateScale', () => {
  it('interpolates evenly between start and end (was: start, end, end, end, ...)', () => {
    const scale = generateScale('#ff0000', '#0000ff', 5).map((c) => c.toHex())
    expect(scale).toEqual(['#ff0000', '#bf0040', '#800080', '#4000bf', '#0000ff'])
  })
})

describe('hue wraparound', () => {
  it('normalizes negative hues (was: black)', () => {
    expect(hsv(-30, 100, 100).toHex()).toBe(hsv(330, 100, 100).toHex())
    expect(hwb(-30, 0, 0).toHex()).toBe(hwb(330, 0, 0).toHex())
    expect(hsl(-120, 100, 50).toHex()).toBe('#0000ff')
    expect(hsvToRgb({ h: -30, s: 100, v: 100 })).toEqual(hsvToRgb({ h: 330, s: 100, v: 100 }))
    expect(hwbToRgb({ h: -30, w: 0, b: 0 })).toEqual(hwbToRgb({ h: 330, w: 0, b: 0 }))
  })

  it('normalizes hues above 360 (was: black)', () => {
    expect(hsl(1000, 100, 50).toHex()).toBe('#aa00ff')
    expect(hslToRgb({ h: 1000, s: 100, l: 50 })).toEqual(hslToRgb({ h: 280, s: 100, l: 50 }))
    expect(color('#ff0000')!.setHue(1000).toHex()).toBe('#aa00ff')
  })

  it('treats a NaN hue as 0 (achromatic/powerless hue) instead of producing black', () => {
    expect(hsl(NaN, 0, 50).toHex()).toBe('#808080')
    expect(hsv(NaN, 0, 50).toHex()).toBe('#808080')
  })

  it('never reports hue 360 from rgb conversions', () => {
    // #ff0001 has a hue of 359.76 degrees
    expect(rgbToHsl({ r: 255, g: 0, b: 1 }).h).toBe(0)
    expect(rgbToHsv({ r: 255, g: 0, b: 0.1 }).h).toBe(0)
    expect(rgbToHwb({ r: 255, g: 0, b: 0.1 }).h).toBe(0)
  })
})

describe('no-op manipulations are lossless', () => {
  it('lighten(0), saturate(0), spin(0) and spin(360) return the same color', () => {
    // Previously the intermediate HSL value was rounded to whole degrees and
    // 0.1% steps, which shifted ~42% of all sRGB colors.
    const failures: string[] = []
    for (let r = 0; r < 256; r += 15) {
      for (let g = 0; g < 256; g += 15) {
        for (let b = 0; b < 256; b += 15) {
          const c = rgb(r, g, b)
          const hex = c.toHex()
          for (const out of [lighten(c, 0), saturate(c, 0), spin(c, 0), spin(c, 360)]) {
            if (out.toHex() !== hex) failures.push(`${hex} -> ${out.toHex()}`)
          }
        }
      }
    }
    expect(failures.slice(0, 5)).toEqual([])
    expect(color('#000555')!.lighten(0).toHex()).toBe('#000555')
  })
})

describe('HEX alpha round trip', () => {
  it('keeps every alpha byte when going #rrggbbaa -> Color -> #rrggbbaa', () => {
    const lossy: string[] = []
    for (let x = 0; x < 256; x++) {
      const hex = '#000000' + x.toString(16).padStart(2, '0')
      if (color(hex)!.toHex8() !== hex) lossy.push(hex)
    }
    expect(lossy).toEqual([])
  })

  it('reports alpha with 3 decimals', () => {
    expect(hexToRgb('#ff000080').a).toBe(0.502)
    expect(hexToRgb('#f008').a).toBe(0.533)
  })

  it('toHex8() always returns 8 digits, as documented', () => {
    expect(color('#ff6b6b')!.toHex8()).toBe('#ff6b6bff')
    expect(color('#ff6b6b')!.toString('hex8')).toBe('#ff6b6bff')
  })
})

describe('CSS Color 4 parsing', () => {
  it('parses modern space syntax with percentage alpha', () => {
    expect(color('rgb(1 2 3 / 50%)')?.toRgb()).toEqual({ r: 1, g: 2, b: 3, a: 0.5 })
    expect(color('hsl(0 100% 50% / 25%)')?.toRgb()).toEqual({ r: 255, g: 0, b: 0, a: 0.25 })
    expect(color('hwb(0 0% 0% / 50%)')?.toRgb()).toEqual({ r: 255, g: 0, b: 0, a: 0.5 })
  })

  it('parses decimals, signs and hue units', () => {
    expect(color('rgb(10.4, 20.6, 30)')?.toRgb()).toEqual({ r: 10, g: 21, b: 30, a: 1 })
    expect(color('hsl(120.5, 50%, 50%)')).not.toBeNull()
    expect(color('hsl(-120, 100%, 50%)')?.toHex()).toBe('#0000ff')
    expect(color('hsl(120deg 100% 50%)')?.toHex()).toBe('#00ff00')
    expect(color('hsl(0.5turn 100% 50%)')?.toHex()).toBe('#00ffff')
    expect(color('hsl(200grad 100% 50%)')?.toHex()).toBe('#00ffff')
    expect(color('hsl(3.14159265rad 100% 50%)')?.toHex()).toBe('#00ffff')
    expect(color('hsl(0, 100%, 50.5%)')).not.toBeNull()
  })

  it('clamps out-of-range channels', () => {
    expect(color('rgb(150%, -10, 300)')?.toRgb()).toEqual({ r: 255, g: 0, b: 255, a: 1 })
    expect(color('rgba(0, 0, 0, 2)')?.alpha()).toBe(1)
    expect(color('rgba(0, 0, 0, -1)')?.alpha()).toBe(0)
  })

  it('rejects malformed input instead of returning garbage', () => {
    for (const bad of [
      'rgba(255,0,0,.)', // alpha was NaN
      'rgba(255,0,0,1.2.3)', // alpha was silently read as 1.2
      'rgb(255 0,0)', // mixed separators
      'rgb(1,,2,3)',
      'rgb(1, 2)',
      'rgb(1, 2, 3, 4, 5)',
      'rgb(1 2 3 / 0.5 / 0.5)',
      'rgb(1 2 3 /)',
      'hsl(10%, 50%, 50%)',
      'rgb(1e, 2, 3)',
      'rgb()',
      'cmyk(1, 2, 3, 4)',
      '#12345',
      '#1234567',
    ]) {
      expect(color(bad), bad).toBeNull()
    }
  })

  it('does not treat Object.prototype keys as named colors (was: black)', () => {
    expect(isValidColor('constructor')).toBe(false)
    expect(isValidColor('__proto__')).toBe(false)
    expect(getNamedColor('constructor')).toBeNull()
    expect(getNamedColor('__proto__')).toBeNull()
  })
})

describe('object input validation', () => {
  it('rejects non-numeric or NaN channels instead of storing NaN', () => {
    expect(color({ r: NaN, g: 0, b: 0 })).toBeNull()
    expect(color({ r: 'x' as unknown as number, g: 0, b: 0 })).toBeNull()
    expect(color({ h: 0, s: NaN, l: 50 })).toBeNull()
  })

  it('treats a missing/undefined alpha as opaque', () => {
    expect(color({ r: 1, g: 2, b: 3, a: undefined as unknown as number })?.alpha()).toBe(1)
  })

  it('the Color constructor rejects NaN channels', () => {
    expect(() => new ColorClass(NaN, 0, 0)).toThrow(TypeError)
    expect(() => rgb(0, 0, 0, NaN)).toThrow(TypeError)
  })
})

describe('invalid input to helper functions', () => {
  it('throws a descriptive error instead of "Cannot read properties of null"', () => {
    expect(() => getContrast('bogus', '#fff')).toThrow('Invalid color: bogus')
    expect(() => getLuminance('bogus')).toThrow('Invalid color: bogus')
    expect(() => mix('#fff', 'bogus')).toThrow('Invalid color: bogus')
  })
})

describe('ReDoS / quadratic parsing', () => {
  const inputs = [
    'rgb(1' + ' '.repeat(100_000) + 'x',
    'rgb(1,2' + ' '.repeat(100_000) + 'x',
    'hsl(1' + ' '.repeat(100_000) + 'x',
    'hwb(1' + ' '.repeat(100_000) + 'x',
    'cmyk(1%' + ' '.repeat(100_000) + 'x',
    'rgb(' + '1'.repeat(100_000) + 'x)',
    'rgb(' + '1.'.repeat(50_000) + ')',
    '#' + 'a'.repeat(100_000),
  ]
  it('parses 100 KB hostile strings in linear time', () => {
    for (const input of inputs) {
      const start = performance.now()
      expect(color(input)).toBeNull()
      expect(performance.now() - start, input.slice(0, 12)).toBeLessThan(250)
    }
  })

  it('parses 100 KB hostile gradient strings in linear time', () => {
    const start = performance.now()
    parseGradient('linear-gradient(1deg,' + ' '.repeat(100_000))
    parseGradient('radial-gradient(' + ' '.repeat(100_000))
    expect(performance.now() - start).toBeLessThan(250)
  })
})

describe('ColorPicker', () => {
  it('isEyeDropperSupported() returns false outside the browser (was: ReferenceError)', () => {
    expect(createColorPicker().isEyeDropperSupported()).toBe(false)
  })

  it('setFromPosition("saturation") emits a single change', () => {
    const calls: string[] = []
    const picker = createColorPicker({ value: '#ff0000', onChange: (c) => calls.push(c.toHex()) })
    picker.setFromPosition('saturation', { x: 0.5, y: 0.5 })
    expect(calls).toHaveLength(1)
  })
})

describe('parseGradient', () => {
  it('round-trips createGradient radial output (was: "circle" parsed as a color stop)', () => {
    const css = createGradient(
      [
        { color: '#ff0000', position: 0 },
        { color: '#0000ff', position: 100 },
      ],
      { type: 'radial' }
    )
    expect(parseGradient(css)).toEqual({
      type: 'radial',
      angle: 0,
      stops: [
        { color: '#ff0000', position: 0 },
        { color: '#0000ff', position: 100 },
      ],
    })
  })

  it('keeps functional colors intact (was: split "rgb(255, 0, 0)" at its commas)', () => {
    expect(parseGradient('linear-gradient(90deg, rgb(255, 0, 0) 0%, #00f 100%)')?.stops).toEqual([
      { color: 'rgb(255, 0, 0)', position: 0 },
      { color: '#00f', position: 100 },
    ])
  })

  it('supports "to <side>" and a missing angle', () => {
    expect(parseGradient('linear-gradient(to right, red, blue)')?.angle).toBe(90)
    expect(parseGradient('linear-gradient(red, blue)')?.angle).toBe(180)
    expect(parseGradient('linear-gradient(to nowhere, red, blue)')).toBeNull()
    expect(parseGradient('linear-gradient(red, blue')).toBeNull()
    expect(parseGradient('linear-gradient(red), blue)')).toBeNull()
    expect(parseGradient('linear-gradient()')).toBeNull()
  })
})

describe('palette generation', () => {
  it('generatePalette orders keys from lightest to darkest without repeated white/black', () => {
    // 1.0.1 returned the base at 50, three #ffffff tints and three #000000 shades
    const palette = generatePalette('#3498db')
    const keys = Object.keys(palette)
      .map(Number)
      .sort((a, b) => a - b)
    const lightness = keys.map((k) => color(palette[k]!)!.lightness())
    for (let i = 1; i < lightness.length; i++) {
      expect(lightness[i], `key ${keys[i]}`).toBeLessThan(lightness[i - 1]!)
    }
    expect(palette[500]).toBe('#3498db')
    expect(Object.values(palette)).not.toContain('#ffffff')
    expect(Object.values(palette)).not.toContain('#000000')
  })

  it('generateTints/generateShades spread lightness evenly and end at white/black', () => {
    const tints = generateTints('#3498db', 5).map((c) => c.lightness())
    const shades = generateShades('#3498db', 5).map((c) => c.lightness())
    expect(new Set(tints).size).toBe(5)
    expect(new Set(shades).size).toBe(5)
    expect(tints[4]).toBe(100)
    expect(shades[4]).toBe(0)
  })
})
