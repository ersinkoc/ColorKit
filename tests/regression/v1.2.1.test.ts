/**
 * Regression tests for defects fixed after 1.2.0 (each one shipped in 1.2.0).
 */
import { describe, it, expect } from 'vitest'
import { color, createGradient, parseGradient, grayscale, brighten } from '../../src/index'

describe('HSV/HWB strings keep alpha', () => {
  it("toString('hsva'), toHsvString() and toHwbString() round-trip alpha (was: dropped, parsed back as opaque)", () => {
    const c = color('rgba(255, 0, 0, 0.5)')!
    expect(c.toString('hsva')).toBe('hsva(0, 100%, 100%, 0.5)')
    expect(c.toHsvString()).toBe('hsva(0, 100%, 100%, 0.5)')
    expect(c.toHwbString()).toBe('hwb(0 0% 0% / 0.5)')
    for (const s of [c.toString('hsva'), c.toHsvString(), c.toHwbString()]) {
      expect(color(s)!.alpha()).toBe(0.5)
    }
    expect(color('#ff0000')!.toHsvString()).toBe('hsv(0, 100%, 100%)')
    expect(color('#ff0000')!.toHwbString()).toBe('hwb(0 0% 0%)')
  })
})

describe('createGradient keeps alpha', () => {
  it("serialises translucent stops as HEX8 (was: 'transparent' became opaque #000000)", () => {
    const css = createGradient([
      { color: 'transparent', position: 0 },
      { color: 'rgba(255, 0, 0, 0.5)', position: 100 },
    ])
    expect(css).toBe('linear-gradient(90deg, #00000000 0%, #ff000080 100%)')
    expect(parseGradient(css)!.stops.map((s) => color(s.color)!.alpha())).toEqual([0, 0.502])
  })
})

describe('grayscale() and brighten() return whole-number channels', () => {
  it("rounds channels (was: 'rgb(85.33333333333333, ...)' and c.equals(c.toHex()) false)", () => {
    const g = grayscale('#ff0100')
    const b = brighten('#000000', 10)
    expect(g.toRgbString()).toBe('rgb(85, 85, 85)')
    expect(b.toRgbString()).toBe('rgb(26, 26, 26)')
    expect(g.equals(g.toHex())).toBe(true)
    expect(b.equals(b.toHex())).toBe(true)
  })
})
