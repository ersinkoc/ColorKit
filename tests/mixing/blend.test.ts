import { describe, it, expect } from 'vitest'
import { blend } from '../../src/mixing/blend.js'
import { ColorClass } from '../../src/core/color.js'

describe('blend', () => {
  it('should blend two colors with normal mode', () => {
    const top = new ColorClass(255, 0, 0, 0.5)
    const bottom = new ColorClass(0, 0, 255, 1)
    const result = blend(top, bottom, 'normal')

    expect(result).toBeInstanceOf(ColorClass)
  })

  it('should accept HEX strings', () => {
    const result = blend('#ff0000', '#0000ff', 'normal')
    expect(result).toBeInstanceOf(ColorClass)
  })

  it('should accept RGB objects', () => {
    const result = blend({ r: 255, g: 0, b: 0, a: 0.5 }, { r: 0, g: 0, b: 255, a: 1 }, 'normal')
    expect(result).toBeInstanceOf(ColorClass)
  })

  it('should handle multiply mode', () => {
    const top = new ColorClass(255, 0, 0, 0.5)
    const bottom = new ColorClass(0, 0, 255, 1)
    const result = blend(top, bottom, 'multiply')

    expect(result).toBeInstanceOf(ColorClass)
  })

  it('should handle screen mode', () => {
    const top = new ColorClass(255, 0, 0, 0.5)
    const bottom = new ColorClass(0, 0, 255, 1)
    const result = blend(top, bottom, 'screen')

    expect(result).toBeInstanceOf(ColorClass)
  })

  it('should handle overlay mode', () => {
    const top = new ColorClass(255, 0, 0, 0.5)
    const bottom = new ColorClass(0, 0, 255, 1)
    const result = blend(top, bottom, 'overlay')

    expect(result).toBeInstanceOf(ColorClass)
  })

  it('should return bottom when top alpha is 0', () => {
    const top = new ColorClass(255, 0, 0, 0)
    const bottom = new ColorClass(0, 0, 255, 1)
    const result = blend(top, bottom, 'normal')

    expect(result.toHex()).toBe(bottom.toHex())
  })

  it('should return top when top alpha is 1', () => {
    const top = new ColorClass(255, 0, 0, 1)
    const bottom = new ColorClass(0, 0, 255, 1)
    const result = blend(top, bottom, 'normal')

    expect(result.toHex()).toBe(top.toHex())
  })

  it('composites translucent layers with both alphas (W3C source-over)', () => {
    // A fully transparent top layer leaves the backdrop unchanged
    expect(blend('rgba(255, 0, 0, 0)', '#0000ff', 'multiply').toHex8()).toBe('#0000ffff')
    // A half-transparent top layer only half-applies the blend mode
    expect(blend('rgba(255, 255, 255, 0.5)', '#000000', 'screen').toHex8()).toBe('#808080ff')
    // A fully transparent backdrop does not tint the top layer
    expect(blend('rgba(255, 0, 0, 0.5)', 'rgba(0, 0, 255, 0)', 'normal').toHex8()).toBe('#ff000080')
    expect(blend('rgba(255, 0, 0, 0.5)', 'rgba(0, 0, 255, 0.5)', 'normal').toHex8()).toBe(
      '#aa0055bf'
    )
  })
})
