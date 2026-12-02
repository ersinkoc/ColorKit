/**
 * Regression tests for defects fixed in 1.1.1 (each one shipped in 1.1.0).
 */
import { describe, it, expect } from 'vitest'
import {
  color,
  rgb,
  Color,
  ColorClass,
  getTriadic,
  getMonochromatic,
  parseGradient,
} from '../../src/index'

describe('exported Color type (1.1.1)', () => {
  it('accepts what color(), the factories and manipulation methods return', () => {
    // Before 1.1.1 these assignments failed to compile (TS2739: the exported
    // `Color` type was the class, `color()` returns the Color interface).
    const c: Color = color('#ffffff')!
    const d: Color = c.lighten(10).spin(30).mix('#000')
    const e: Color = rgb(255, 0, 0)
    const f: Color = getTriadic('#ff0000')[0]!
    expect([c.toHex(), d.toHex(), e.toHex(), f.toHex()]).toEqual([
      '#ffffff',
      '#808080',
      '#ff0000',
      '#ff0000',
    ])
  })

  it('keeps Color usable as the constructor and with instanceof', () => {
    const red: Color = new Color(255, 0, 0)
    const cls: ColorClass = new ColorClass(255, 0, 0)
    expect(Color).toBe(ColorClass)
    expect(red).toBeInstanceOf(Color)
    expect(color('#ff0000')).toBeInstanceOf(Color)
    expect(cls.equals(red)).toBe(true)
  })
})

describe('parseGradient stop positions (1.1.1)', () => {
  const positions = (css: string) => parseGradient(css)!.stops.map((s) => s.position)

  it('puts a first stop without position at 0% and a last one at 100%', () => {
    expect(positions('linear-gradient(red, blue)')).toEqual([0, 100])
    expect(positions('linear-gradient(to right, red 20%, blue)')).toEqual([20, 100])
    expect(positions('linear-gradient(red, blue 70%)')).toEqual([0, 70])
  })

  it('spreads stops without positions evenly between their neighbours', () => {
    expect(positions('linear-gradient(red, lime, blue)')).toEqual([0, 50, 100])
    expect(positions('linear-gradient(90deg, red, lime, blue 80%, white)')).toEqual([
      0, 40, 80, 100,
    ])
    expect(positions('radial-gradient(circle, red 10%, lime, aqua, blue 70%)')).toEqual([
      10, 30, 50, 70,
    ])
    expect(
      positions('linear-gradient(red 0%, rgb(0, 255, 0), hsl(240, 100%, 50%), blue 90%, white)')
    ).toEqual([0, 30, 60, 90, 100])
  })

  it('keeps explicit positions and handles a single stop', () => {
    expect(positions('linear-gradient(90deg, #ff0000 0%, #0000ff 100%)')).toEqual([0, 100])
    expect(positions('linear-gradient(red 30%, blue 10%)')).toEqual([30, 10])
    expect(positions('linear-gradient(red)')).toEqual([0])
  })
})

describe('getMonochromatic (1.1.1)', () => {
  it('returns exactly `count` colors, the base first', () => {
    for (const count of [1, 2, 3, 5, 8]) {
      const colors = getMonochromatic('#3b82f6', count)
      expect(colors).toHaveLength(count)
      expect(colors[0]!.toHex()).toBe('#3b82f6')
    }
  })

  it('never clips to pure white or black and keeps colors distinct', () => {
    for (const base of ['#3b82f6', '#ff0000', '#fef3c7', '#1e1b4b', '#808080']) {
      const hexes = getMonochromatic(base, 7).map((c) => c.toHex())
      expect(hexes).not.toContain('#ffffff')
      expect(hexes).not.toContain('#000000')
      expect(new Set(hexes).size).toBe(7)
    }
    const lightness = getMonochromatic('#3b82f6', 5).map((c) => c.lightness())
    expect(Math.min(...lightness)).toBeGreaterThan(0)
    expect(Math.max(...lightness)).toBeLessThan(100)
  })

  it('alternates darker and lighter variations moving away from the base', () => {
    const [base, d1, l1, d2, l2] = getMonochromatic('#3b82f6', 5).map((c) => c.lightness())
    expect(d1!).toBeLessThan(base!)
    expect(l1!).toBeGreaterThan(base!)
    expect(d2!).toBeLessThan(d1!)
    expect(l2!).toBeGreaterThan(l1!)
  })

  it('keeps hue and alpha, and treats count < 1 as 1', () => {
    const colors = getMonochromatic('rgba(255, 0, 0, 0.5)', 4)
    for (const c of colors) {
      expect(c.alpha()).toBe(0.5)
      expect(c.hue()).toBe(0)
    }
    expect(getMonochromatic('#ff0000', 0).map((c) => c.toHex())).toEqual(['#ff0000'])
    expect(getMonochromatic('#ff0000', Number.NaN).map((c) => c.toHex())).toEqual(['#ff0000'])
    expect(getMonochromatic('#ff0000', 2.9)).toHaveLength(2)
    expect(getMonochromatic('#000000', 3).map((c) => c.toHex())).toEqual([
      '#000000',
      '#555555',
      '#aaaaaa',
    ])
  })
})
