/**
 * Regression tests for defects fixed after 1.2.1 (each one shipped in 1.2.1).
 */
import { describe, it, expect } from 'vitest'
import { rgb } from '../../src/core-entry'
import { parseGradient } from '../../src/index'

describe('/core entry rejects NaN channels', () => {
  it("throws a TypeError like the main entry (was: '#NaN0000')", () => {
    expect(() => rgb(NaN, 0, 0)).toThrow(TypeError)
    expect(() => rgb(0, 0, 0, NaN)).toThrow('Invalid color channels: (0, 0, 0, NaN)')
    expect(rgb(300, -5, 0).toHex()).toBe('#ff0000')
  })
})

describe('parseGradient angles and directions', () => {
  it("reads deg/grad/rad/turn angles (was: the angle became a color stop named '0.25turn')", () => {
    const parse = (first: string) => parseGradient(`linear-gradient(${first}, red, blue)`)!
    expect(parse('0.25turn')).toEqual({
      type: 'linear',
      angle: 90,
      stops: [
        { color: 'red', position: 0 },
        { color: 'blue', position: 100 },
      ],
    })
    expect(parse('200grad').angle).toBeCloseTo(180)
    expect(parse(`${Math.PI}rad`).angle).toBeCloseTo(180)
    expect(parse('-45deg').angle).toBe(-45)
    expect(parse('0').angle).toBe(0)
  })

  it('reads corner directions in either order (was: null)', () => {
    const angle = (dir: string) => parseGradient(`linear-gradient(to ${dir}, red, blue)`)?.angle
    expect(angle('top right')).toBe(45)
    expect(angle('right bottom')).toBe(135)
    expect(angle('bottom left')).toBe(225)
    expect(angle('left top')).toBe(315)
    expect(angle('top')).toBe(0)
    expect(angle('top bottom')).toBeUndefined()
    expect(angle('middle')).toBeUndefined()
  })
})
