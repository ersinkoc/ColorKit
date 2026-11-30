import type { RgbColor, RgbaColor, HslColor, HslaColor } from '../types.js'
import { clamp0100, normalizeHue } from '../utils/clamp.js'
import { roundTo1 } from '../utils/round.js'

/**
 * Convert RGB to HSL
 * Output is rounded for display: hue to whole degrees, saturation and
 * lightness to one decimal. Use the unrounded internal variant for math.
 * @param rgb - RGB color
 */
export function rgbToHsl(rgb: RgbColor): HslaColor {
  const hsl = rgbToHslRaw(rgb)
  return {
    h: normalizeHue(Math.round(hsl.h)),
    s: roundTo1(hsl.s),
    l: roundTo1(hsl.l),
    a: hsl.a
  }
}

/**
 * Convert RGB to HSL without rounding (internal; used by manipulations so
 * that no-op edits such as `lighten(0)` return the exact input color).
 * @internal
 */
export function rgbToHslRaw(rgb: RgbColor): HslaColor {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return {
    h: normalizeHue(h * 360),
    s: clamp0100(s * 100),
    l: clamp0100(l * 100),
    a: ('a' in rgb && (rgb as RgbaColor).a !== undefined ? (rgb as RgbaColor).a : 1)
  }
}

/**
 * Convert HSL to RGB
 * @param hsl - HSL or HSLA color
 */
export function hslToRgb(hsl: HslColor | HslaColor): RgbaColor {
  const h = normalizeHue(hsl.h) / 360
  const s = clamp0100(hsl.s) / 100
  const l = clamp0100(hsl.l) / 100
  const a = ('a' in hsl && (hsl as HslaColor).a !== undefined ? (hsl as HslaColor).a : 1)

  let r: number, g: number, b: number

  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1/6) return p + (q - p) * 6 * t
      if (t < 1/2) return q
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
      return p
    }

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q

    r = hue2rgb(p, q, h + 1/3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1/3)
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
    a
  }
}
