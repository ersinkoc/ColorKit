/**
 * Cross-checks ColorKit against culori (a CSS Color 4 reference
 * implementation), used here as a test-only oracle.
 */
import { describe, it, expect } from 'vitest'
import {
  parse,
  converter,
  wcagLuminance,
  wcagContrast,
  colorsNamed,
  differenceEuclidean,
  blend as culoriBlend,
  formatHex,
} from 'culori'
import {
  color,
  rgb,
  hsl,
  hsv,
  hwb,
  rgbToHsl,
  rgbToHsv,
  rgbToHwb,
  hslToRgb,
  hsvToRgb,
  getLuminance,
  getContrast,
  NAMED_COLORS,
  namedColors,
  deltaE,
  blend,
} from '../../src/index.js'

const toRgb = converter('rgb')
const toHsl = converter('hsl')
const toHsv = converter('hsv')
const toHwb = converter('hwb')

function oracleRgba(css: string): { r: number; g: number; b: number; a: number } {
  const parsed = parse(css)
  if (!parsed) throw new Error(`culori could not parse ${css}`)
  const c = toRgb(parsed)
  const clamp = (v: number) => Math.min(255, Math.max(0, Math.round(v * 255)))
  return { r: clamp(c.r), g: clamp(c.g), b: clamp(c.b), a: c.alpha ?? 1 }
}

function* sampleRgb(step: number): Generator<[number, number, number]> {
  for (let r = 0; r < 256; r += step) {
    for (let g = 0; g < 256; g += step) {
      for (let b = 0; b < 256; b += step) yield [r, g, b]
    }
  }
}

describe('CSS parsing matches culori', () => {
  const cases = [
    '#f00',
    '#F00',
    '#f008',
    '#ff000080',
    '#12345678',
    '#abcdef',
    'ABCDEF',
    'rgb(255, 0, 0)',
    'rgba(255, 0, 0, 0.5)',
    'rgb(255 0 0)',
    'rgb(1 2 3 / 50%)',
    'rgb(100%, 50%, 0%)',
    'rgb(12.6 200.4 7)',
    'RGB(1, 2, 3)',
    'rgba(1,2,3,.25)',
    'rgb(300, -20, 128)',
    'rgba(0, 0, 0, 1.5)',
    'rgb(0 0 0 / -10%)',
    'hsl(0, 100%, 50%)',
    'hsl(120 100% 50%)',
    'hsl(240deg 100% 50% / 0.3)',
    'hsla(30, 50%, 60%, .8)',
    'hsl(-30, 100%, 50%)',
    'hsl(390, 100%, 50%)',
    'hsl(0.25turn 60% 40%)',
    'hsl(1rad 60% 40%)',
    'hsl(100grad 60% 40%)',
    'hsl(200, 0%, 37%)',
    'hsl(200 50% 0%)',
    'hsl(200 50% 100%)',
    'hsl(45.5, 33.3%, 66.6%)',
    'hsl(0, 150%, 50%)',
    'hwb(0 0% 0%)',
    'hwb(120 20% 30%)',
    'hwb(200 60% 60%)',
    'hwb(-90 10% 10% / 25%)',
    'red',
    'RebeccaPurple',
    'transparent',
    'lightgoldenrodyellow',
    '  teal  ',
  ]
  for (const css of cases) {
    it(css, () => {
      const ours = color(css)
      expect(ours, css).not.toBeNull()
      const expected = oracleRgba(css.trim().toLowerCase()) // culori is case- and space-sensitive here; ColorKit is lenient
      const got = ours!.toRgb()
      expect(Math.abs(got.r - expected.r), 'r').toBeLessThanOrEqual(1)
      expect(Math.abs(got.g - expected.g), 'g').toBeLessThanOrEqual(1)
      expect(Math.abs(got.b - expected.b), 'b').toBeLessThanOrEqual(1)
      expect(got.a).toBeCloseTo(Math.min(1, Math.max(0, expected.a)), 3)
    })
  }

  it('rejects strings culori rejects', () => {
    for (const css of [
      'rgb(1, 2)',
      'rgb(1 2 3 / 4 / 5)',
      'hsl(10%, 50%, 50%)',
      '#12345',
      'nope',
      '',
    ]) {
      expect(parse(css), css).toBeUndefined()
      expect(color(css), css).toBeNull()
    }
  })
})

describe('named colors', () => {
  it('has exactly the 148 CSS named colors (plus transparent) with the CSS values', () => {
    expect(namedColors).toHaveLength(148)
    expect([...namedColors].sort()).toEqual(Object.keys(colorsNamed).sort())
    for (const [name, value] of Object.entries(colorsNamed)) {
      expect(NAMED_COLORS[name], name).toBe(value)
    }
    expect(color('transparent')!.toRgb()).toEqual({ r: 0, g: 0, b: 0, a: 0 })
    expect(color('rebeccapurple')!.toHex()).toBe('#663399')
  })
})

describe('conversions match culori', () => {
  it('rgb -> hsl/hsv/hwb within display rounding', () => {
    for (const [r, g, b] of sampleRgb(17)) {
      const ref = { mode: 'rgb' as const, r: r / 255, g: g / 255, b: b / 255 }
      const refHsl = toHsl(ref)
      const refHsv = toHsv(ref)
      const refHwb = toHwb(ref)
      const ourHsl = rgbToHsl({ r, g, b })
      const ourHsv = rgbToHsv({ r, g, b })
      const ourHwb = rgbToHwb({ r, g, b })

      const hueDiff = (a: number, b: number | undefined) => {
        if (b === undefined) return 0 // achromatic: culori reports no hue
        const d = Math.abs(a - b) % 360
        return Math.min(d, 360 - d)
      }
      expect(hueDiff(ourHsl.h, refHsl.h)).toBeLessThanOrEqual(0.5)
      expect(Math.abs(ourHsl.s - refHsl.s * 100)).toBeLessThanOrEqual(0.05 + 1e-9)
      expect(Math.abs(ourHsl.l - refHsl.l * 100)).toBeLessThanOrEqual(0.05 + 1e-9)
      expect(hueDiff(ourHsv.h, refHsv.h)).toBeLessThanOrEqual(0.05 + 1e-9)
      expect(Math.abs(ourHsv.s - refHsv.s * 100)).toBeLessThanOrEqual(0.05 + 1e-9)
      expect(Math.abs(ourHsv.v - refHsv.v * 100)).toBeLessThanOrEqual(0.05 + 1e-9)
      expect(hueDiff(ourHwb.h, refHwb.h)).toBeLessThanOrEqual(0.05 + 1e-9)
      expect(Math.abs(ourHwb.w - refHwb.w * 100)).toBeLessThanOrEqual(0.05 + 1e-9)
      expect(Math.abs(ourHwb.b - refHwb.b * 100)).toBeLessThanOrEqual(0.05 + 1e-9)

      // achromatic colors report hue 0 and saturation 0
      if (r === g && g === b) {
        expect(ourHsl.h).toBe(0)
        expect(ourHsl.s).toBe(0)
        expect(ourHsv.h).toBe(0)
      }
      // hue is always in [0, 360)
      expect(ourHsl.h).toBeGreaterThanOrEqual(0)
      expect(ourHsl.h).toBeLessThan(360)
      expect(ourHsv.h).toBeLessThan(360)
      expect(ourHwb.h).toBeLessThan(360)
    }
  })

  it('hsl/hsv/hwb -> rgb is exact for unrounded inputs', () => {
    for (const [r, g, b] of sampleRgb(15)) {
      const ref = { mode: 'rgb' as const, r: r / 255, g: g / 255, b: b / 255 }
      const h1 = toHsl(ref)
      const h2 = toHsv(ref)
      const h3 = toHwb(ref)
      expect(hsl(h1.h ?? 0, h1.s * 100, h1.l * 100).toRgb()).toEqual({ r, g, b, a: 1 })
      expect(hsv(h2.h ?? 0, h2.s * 100, h2.v * 100).toRgb()).toEqual({ r, g, b, a: 1 })
      expect(hwb(h3.h ?? 0, h3.w * 100, h3.b * 100).toRgb()).toEqual({ r, g, b, a: 1 })
    }
  })

  it('round trips through the rounded public conversions stay within documented bounds', () => {
    // rgbToHsl rounds hue to 1 degree and s/l to 0.1; rgbToHsv rounds to 0.1.
    let maxHsl = 0
    let maxHsv = 0
    for (const [r, g, b] of sampleRgb(5)) {
      const viaHsl = hslToRgb(rgbToHsl({ r, g, b }))
      const viaHsv = hsvToRgb(rgbToHsv({ r, g, b }))
      maxHsl = Math.max(
        maxHsl,
        Math.abs(viaHsl.r - r),
        Math.abs(viaHsl.g - g),
        Math.abs(viaHsl.b - b)
      )
      maxHsv = Math.max(
        maxHsv,
        Math.abs(viaHsv.r - r),
        Math.abs(viaHsv.g - g),
        Math.abs(viaHsv.b - b)
      )
    }
    expect(maxHsl).toBeLessThanOrEqual(3)
    expect(maxHsv).toBeLessThanOrEqual(1)
  })
})

describe('WCAG luminance and contrast match culori', () => {
  it('agrees on every sampled color', () => {
    for (const [r, g, b] of sampleRgb(5)) {
      const ref = { mode: 'rgb' as const, r: r / 255, g: g / 255, b: b / 255 }
      expect(getLuminance(rgb(r, g, b))).toBeCloseTo(wcagLuminance(ref), 12)
      expect(getContrast(rgb(r, g, b), '#ffffff')).toBeCloseTo(wcagContrast(ref, 'white'), 10)
    }
    // ~140k samples take several seconds under coverage; vitest 4 enforces the
    // timeout on synchronous tests too.
  }, 30_000)

  it('reference values', () => {
    expect(getContrast('#000', '#fff')).toBe(21)
    expect(getContrast('#fff', '#fff')).toBe(1)
    expect(getContrast('#ff0000', '#ffffff')).toBeCloseTo(3.998, 3)
    expect(getContrast('#777777', '#ffffff')).toBeCloseTo(4.478, 3)
    expect(getLuminance('#808080')).toBeCloseTo(0.21586, 5)
  })
})

describe('deltaE (CIE76) matches culori lab65 euclidean distance', () => {
  it('agrees within 0.05', () => {
    const delta = differenceEuclidean('lab65')
    const pairs: Array<[string, string]> = [
      ['#ff0000', '#00ff00'],
      ['#123456', '#654321'],
      ['#ffffff', '#000000'],
      ['#808080', '#818181'],
      ['#3498db', '#2980b9'],
      ['#ffff00', '#0000ff'],
    ]
    for (const [a, b] of pairs) {
      expect(Math.abs(deltaE(a, b) - delta(a, b)), `${a} ${b}`).toBeLessThan(0.05)
    }
  })
})

describe('blend modes follow the W3C Compositing spec (color1 = source/top, color2 = backdrop/bottom)', () => {
  const top = '#cc4020'
  const bottom = '#3060a0'

  it('non-commutative modes match culori (backdrop first)', () => {
    // culori's overlay/hard-light upper branch deviates from the spec, so those
    // two are checked against hand-computed values below.
    for (const mode of [
      'normal',
      'multiply',
      'screen',
      'darken',
      'lighten',
      'color-dodge',
      'color-burn',
      'soft-light',
      'difference',
      'exclusion',
    ] as const) {
      expect(blend(top, bottom, mode).toHex(), mode).toBe(
        formatHex(culoriBlend([bottom, top], mode))
      )
    }
    // soft-light with a dark backdrop exercises the D(Cb) <= 0.25 branch
    expect(blend('#e0e0e0', '#202020', 'soft-light').toHex()).toBe(
      formatHex(culoriBlend(['#202020', '#e0e0e0'], 'soft-light'))
    )
  })

  it('overlay and hard-light (hand-computed from the spec)', () => {
    // hard-light conditions on the source, overlay on the backdrop
    expect(blend(top, bottom, 'hard-light').toHex()).toBe('#ac3028')
    expect(blend(top, bottom, 'overlay').toHex()).toBe('#4d3059')
    expect(blend(top, bottom, 'overlay').toHex()).toBe(blend(bottom, top, 'hard-light').toHex())
  })
})
