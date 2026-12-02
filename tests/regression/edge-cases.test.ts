import { describe, it, expect } from 'vitest'
import {
  color,
  generateTints,
  generateShades,
  createGradient,
  parseGradient,
  blend,
  ColorClass,
} from '../../src/index.js'
import { normalizeHue } from '../../src/utils/clamp.js'
import { parseHex as parseMinimalHex } from '../../src/core-entry.js'

describe('edge cases', () => {
  it('normalizeHue wraps into [0, 360)', () => {
    expect(normalizeHue(-1e-15)).toBe(0)
    expect(normalizeHue(-0)).toBe(0)
    expect(Object.is(normalizeHue(-360), 0)).toBe(true)
    expect(normalizeHue(725)).toBe(5)
    expect(normalizeHue(Infinity)).toBe(0)
    expect(normalizeHue(NaN)).toBe(0)
  })

  it('generateTints/generateShades with count < 2 return only the base color', () => {
    expect(generateTints('#123456', 1).map((c) => c.toHex())).toEqual(['#123456'])
    expect(generateShades('#123456', 0).map((c) => c.toHex())).toEqual(['#123456'])
    expect(generateShades('#123456', 2).map((c) => c.toHex())).toEqual(['#123456', '#000000'])
  })

  it('createGradient skips invalid stops; parseGradient rejects unknown functions and unbalanced input', () => {
    expect(
      createGradient([
        { color: 'nope', position: 0 },
        { color: '#fff', position: 100 },
      ])
    ).toBe('linear-gradient(90deg, #ffffff 100%)')
    expect(parseGradient('conic-gradient(red, blue)')).toBeNull()
    expect(parseGradient('linear-gradient(red, (blue)')).toBeNull()
  })

  it('blend edge values for dodge/burn', () => {
    expect(blend('#ffffff', '#000000', 'color-dodge').toHex()).toBe('#000000')
    expect(blend('#ffffff', '#808080', 'color-dodge').toHex()).toBe('#ffffff')
    expect(blend('#000000', '#ffffff', 'color-burn').toHex()).toBe('#ffffff')
    expect(blend('#000000', '#808080', 'color-burn').toHex()).toBe('#000000')
  })

  it('Color string output and tint/shade methods', () => {
    const c = new ColorClass(255, 0, 0, 0.5)
    expect(c.toHslString()).toBe('hsla(0, 100%, 50%, 0.5)')
    expect(c.tint(50).toHex()).toBe('#ff8080')
    expect(c.shade(50).toHex()).toBe('#800000')
    expect(c.tint(50).alpha()).toBe(0.5)
  })

  it('core entry parses 3-digit hex', () => {
    expect(parseMinimalHex('#f80')?.toHex()).toBe('#ff8800')
    expect(color('#f80')?.toHex()).toBe('#ff8800')
  })
})
