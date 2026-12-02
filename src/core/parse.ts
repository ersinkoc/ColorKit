import type { ColorInput, ColorFormat, RgbaColor } from '../types.js'
import { hexToRgb } from '../conversion/hex.js'
import { hslToRgb } from '../conversion/hsl.js'
import { hsvToRgb } from '../conversion/hsv.js'
import { hwbToRgb } from '../conversion/hwb.js'
import { cmykToRgb } from '../conversion/cmyk.js'
import { getNamedColor } from '../conversion/named.js'
import { clamp0255, clamp01, clamp0100, normalizeHue } from '../utils/clamp.js'
import { ColorClass } from './color.js'

// All patterns below are anchored and free of ambiguous nested quantifiers, so
// matching is linear in the input length (no ReDoS on long hostile strings).
const HEX_REGEX = /^#?[0-9a-f]+$/i
const FUNCTION_REGEX = /^([a-z]+)\((.*)\)$/i
const NUMBER_REGEX = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)(%|deg|rad|grad|turn)?$/i
const WHITESPACE_REGEX = /\s+/

type FunctionName = 'rgb' | 'hsl' | 'hsv' | 'hwb' | 'cmyk'

const FUNCTION_NAMES: Record<string, FunctionName> = {
  rgb: 'rgb',
  rgba: 'rgb',
  hsl: 'hsl',
  hsla: 'hsl',
  hsv: 'hsv',
  hsva: 'hsv',
  hwb: 'hwb',
  cmyk: 'cmyk',
}

interface ParsedFunction {
  /** Canonical function name */
  name: FunctionName
  /** Name as written (lowercase), e.g. 'rgba' */
  written: string
  /** Color channel tokens (3, or 4 for cmyk) */
  channels: string[]
  /** Alpha token, if any */
  alpha: string | undefined
}

interface NumberToken {
  value: number
  unit: string
}

/**
 * Check if input is a ColorClass instance using duck typing
 * This avoids circular import issues with instanceof
 */
function isColorClass(input: unknown): input is ColorClass {
  if (input === null || typeof input !== 'object') return false
  const c = input as Record<string, unknown>
  return (
    typeof c.red === 'function' &&
    typeof c.green === 'function' &&
    typeof c.blue === 'function' &&
    typeof c.alpha === 'function' &&
    typeof c.clone === 'function'
  )
}

/**
 * Parse a color from any supported format
 * @param input - Color input (string or object)
 * @returns Color instance or null if invalid
 */
export function parseColor(input: ColorInput): ColorClass | null {
  // If it's already a Color, return a clone (using duck typing to avoid circular import issues)
  if (isColorClass(input)) {
    return input.clone() as ColorClass
  }

  if (typeof input === 'string') {
    return parseString(input)
  }

  if (typeof input === 'object' && input !== null) {
    return parseObject(input)
  }

  return null
}

/**
 * Parse a color, throwing a descriptive error when the input is invalid.
 * Used by the standalone helpers (`mix`, `getContrast`, ...).
 * @internal
 */
export function toColor(input: ColorInput): ColorClass {
  const c = parseColor(input)
  if (!c) throw new Error(`Invalid color: ${describeInput(input)}`)
  return c
}

function describeInput(input: unknown): string {
  if (typeof input === 'string') return input.length > 64 ? `${input.slice(0, 64)}...` : input
  try {
    return JSON.stringify(input) ?? String(input)
  } catch {
    return String(input)
  }
}

function parseString(input: string): ColorClass | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  if (HEX_REGEX.test(trimmed)) {
    return parseHex(trimmed)
  }

  const fn = splitFunction(trimmed)
  if (fn) {
    const rgba = functionToRgba(fn)
    return rgba ? new ColorClass(rgba.r, rgba.g, rgba.b, rgba.a) : null
  }

  const named = getNamedColor(trimmed)
  if (named) {
    return new ColorClass(named.r, named.g, named.b, named.a)
  }

  return null
}

/**
 * Parse HEX color string
 */
function parseHex(hex: string): ColorClass | null {
  const digits = hex.startsWith('#') ? hex.length - 1 : hex.length
  if (digits !== 3 && digits !== 4 && digits !== 6 && digits !== 8) return null
  const rgb = hexToRgb(hex)
  return new ColorClass(rgb.r, rgb.g, rgb.b, rgb.a)
}

/**
 * Split `name(args)` into channel and alpha tokens.
 * Accepts the legacy comma syntax (`rgb(1, 2, 3)`, `rgba(1, 2, 3, 0.5)`) and the
 * CSS Color 4 space syntax (`rgb(1 2 3 / 50%)`). Mixing separators is rejected.
 */
function splitFunction(str: string): ParsedFunction | null {
  const match = FUNCTION_REGEX.exec(str)
  if (!match) return null

  const written = match[1]!.toLowerCase()
  const name = Object.prototype.hasOwnProperty.call(FUNCTION_NAMES, written)
    ? FUNCTION_NAMES[written]
    : undefined
  if (!name) return null

  const slashParts = match[2]!.split('/')
  if (slashParts.length > 2) return null

  const main = slashParts[0]!.trim()
  let alpha = slashParts[1]?.trim()
  if (alpha !== undefined && (alpha === '' || WHITESPACE_REGEX.test(alpha) || alpha.includes(',')))
    return null

  const channels = main.includes(',')
    ? main.split(',').map((part) => part.trim())
    : main.split(WHITESPACE_REGEX)

  if (channels.some((part) => part === '')) return null

  const expected = name === 'cmyk' ? 4 : 3
  if (name !== 'cmyk' && alpha === undefined && channels.length === expected + 1) {
    alpha = channels.pop()
  }
  if (channels.length !== expected) return null
  if (name === 'cmyk' && alpha !== undefined) return null

  return { name, written, channels, alpha }
}

function parseNumberToken(token: string): NumberToken | null {
  if (token.toLowerCase() === 'none') return { value: 0, unit: '' }
  const match = NUMBER_REGEX.exec(token)
  if (!match) return null
  const value = Number(match[1])
  if (!Number.isFinite(value)) return null
  return { value, unit: (match[2] ?? '').toLowerCase() }
}

/** Hue: plain number (degrees) or deg/rad/grad/turn. */
function parseHue(token: string): number | null {
  const n = parseNumberToken(token)
  if (!n) return null
  switch (n.unit) {
    case '':
    case 'deg':
      return normalizeHue(n.value)
    case 'rad':
      return normalizeHue((n.value * 180) / Math.PI)
    case 'grad':
      return normalizeHue(n.value * 0.9)
    case 'turn':
      return normalizeHue(n.value * 360)
    default:
      return null
  }
}

/** Percentage (or plain number on the same 0-100 scale), clamped to 0-100. */
function parsePercent(token: string, requireUnit: boolean): number | null {
  const n = parseNumberToken(token)
  if (!n) return null
  if (n.unit === '%' || (n.unit === '' && !requireUnit)) return clamp0100(n.value)
  return null
}

/** RGB channel: 0-255 number or percentage, rounded and clamped. */
function parseRgbChannel(token: string): number | null {
  const n = parseNumberToken(token)
  if (!n) return null
  if (n.unit === '%') return clamp0255(Math.round((n.value / 100) * 255))
  if (n.unit === '') return clamp0255(Math.round(n.value))
  return null
}

/** Alpha: 0-1 number or percentage, clamped. */
function parseAlpha(token: string | undefined): number | null {
  if (token === undefined) return 1
  const n = parseNumberToken(token)
  if (!n) return null
  if (n.unit === '%') return clamp01(n.value / 100)
  if (n.unit === '') return clamp01(n.value)
  return null
}

function functionToRgba(fn: ParsedFunction): RgbaColor | null {
  const a = parseAlpha(fn.alpha)
  if (a === null) return null
  const [c0, c1, c2, c3] = fn.channels as [string, string, string, string?]

  switch (fn.name) {
    case 'rgb': {
      const r = parseRgbChannel(c0)
      const g = parseRgbChannel(c1)
      const b = parseRgbChannel(c2)
      if (r === null || g === null || b === null) return null
      return { r, g, b, a }
    }
    case 'hsl': {
      const h = parseHue(c0)
      const s = parsePercent(c1, false)
      const l = parsePercent(c2, false)
      if (h === null || s === null || l === null) return null
      return hslToRgb({ h, s, l, a })
    }
    case 'hsv': {
      const h = parseHue(c0)
      const s = parsePercent(c1, false)
      const v = parsePercent(c2, false)
      if (h === null || s === null || v === null) return null
      return hsvToRgb({ h, s, v, a })
    }
    case 'hwb': {
      const h = parseHue(c0)
      const w = parsePercent(c1, false)
      const b = parsePercent(c2, false)
      if (h === null || w === null || b === null) return null
      return hwbToRgb({ h, w, b, a })
    }
    case 'cmyk': {
      const c = parsePercent(c0, true)
      const m = parsePercent(c1, true)
      const y = parsePercent(c2, true)
      const k = parsePercent(c3!, true)
      if (c === null || m === null || y === null || k === null) return null
      return cmykToRgb({ c, m, y, k })
    }
  }
}

function isNum(value: unknown): value is number {
  return typeof value === 'number' && !Number.isNaN(value)
}

function readAlpha(input: { a?: unknown }): number | null {
  if (input.a === undefined) return 1
  return isNum(input.a) ? input.a : null
}

/**
 * Parse RGB/HSL/HSV/HWB/CMYK color object.
 * Channels must be numbers (NaN and non-numbers are rejected); values are clamped.
 */
function parseObject(input: object): ColorClass | null {
  const o = input as unknown as Record<string, unknown>
  const a = readAlpha(o)
  if (a === null) return null

  // RGB
  if ('r' in o && 'g' in o && 'b' in o) {
    if (!isNum(o.r) || !isNum(o.g) || !isNum(o.b)) return null
    return new ColorClass(o.r, o.g, o.b, a)
  }

  // HSL
  if ('h' in o && 's' in o && 'l' in o) {
    if (!isNum(o.h) || !isNum(o.s) || !isNum(o.l)) return null
    const rgb = hslToRgb({ h: o.h, s: o.s, l: o.l, a })
    return new ColorClass(rgb.r, rgb.g, rgb.b, rgb.a)
  }

  // HSV
  if ('h' in o && 's' in o && 'v' in o) {
    if (!isNum(o.h) || !isNum(o.s) || !isNum(o.v)) return null
    const rgb = hsvToRgb({ h: o.h, s: o.s, v: o.v, a })
    return new ColorClass(rgb.r, rgb.g, rgb.b, rgb.a)
  }

  // HWB
  if ('h' in o && 'w' in o && 'b' in o) {
    if (!isNum(o.h) || !isNum(o.w) || !isNum(o.b)) return null
    const rgb = hwbToRgb({ h: o.h, w: o.w, b: o.b, a })
    return new ColorClass(rgb.r, rgb.g, rgb.b, rgb.a)
  }

  // CMYK
  if ('c' in o && 'm' in o && 'y' in o && 'k' in o) {
    if (!isNum(o.c) || !isNum(o.m) || !isNum(o.y) || !isNum(o.k)) return null
    const rgb = cmykToRgb({
      c: clamp0100(o.c),
      m: clamp0100(o.m),
      y: clamp0100(o.y),
      k: clamp0100(o.k),
    })
    return new ColorClass(rgb.r, rgb.g, rgb.b, rgb.a)
  }

  return null
}

/**
 * Detect color format from string
 */
export function detectFormat(str: string): ColorFormat | null {
  if (typeof str !== 'string') return null
  const trimmed = str.trim()
  if (!trimmed) return null

  if (HEX_REGEX.test(trimmed)) {
    if (!parseHex(trimmed)) return null
    return trimmed.replace('#', '').length <= 6 ? 'hex' : 'hex8'
  }

  const fn = splitFunction(trimmed)
  if (fn) {
    if (!functionToRgba(fn)) return null
    switch (fn.name) {
      case 'rgb':
        return fn.written === 'rgba' ? 'rgba' : 'rgb'
      case 'hsl':
        return fn.written === 'hsla' ? 'hsla' : 'hsl'
      case 'hsv':
        return fn.written === 'hsva' ? 'hsva' : 'hsv'
      default:
        return fn.name
    }
  }

  if (getNamedColor(trimmed)) return 'name'

  return null
}

/**
 * Check if a string is a valid color
 */
export function isValidColor(str: string): boolean {
  return parseColor(str) !== null
}
