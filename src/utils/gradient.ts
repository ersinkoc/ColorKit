import type { GradientStop, GradientOptions, Gradient } from '../types.js'
import { parseColor } from '../core/parse.js'

/**
 * Create a CSS gradient string
 */
export function createGradient(
  stops: GradientStop[],
  options: GradientOptions = {}
): string {
  const { type = 'linear', angle = 90 } = options

  const sortedStops = [...stops].sort((a, b) => a.position - b.position)

  const stopsStr = sortedStops
    .map(stop => {
      const c = parseColor(stop.color)
      // Keep alpha: 'transparent' / rgba() stops must not turn opaque
      return c ? `${c.alpha() < 1 ? c.toHex8() : c.toHex()} ${stop.position}%` : ''
    })
    .filter(Boolean)
    .join(', ')

  if (type === 'radial') {
    return `radial-gradient(circle, ${stopsStr})`
  }

  return `linear-gradient(${angle}deg, ${stopsStr})`
}

/**
 * Parse a CSS gradient string
 * Supports `linear-gradient(<angle>deg | to <side>, stops...)` and
 * `radial-gradient([shape/size,] stops...)`. Stops may use functional colors
 * such as `rgb(255, 0, 0) 50%`. Runs in linear time on any input.
 */
export function parseGradient(css: string): Gradient | null {
  const trimmed = css.trim()
  const open = trimmed.indexOf('(')
  if (open === -1 || !trimmed.endsWith(')')) return null

  const name = trimmed.slice(0, open).trim().toLowerCase()
  if (name !== 'linear-gradient' && name !== 'radial-gradient') return null

  const args = splitTopLevel(trimmed.slice(open + 1, -1))
  if (!args || args.length === 0) return null

  if (name === 'linear-gradient') {
    let angle = 180 // CSS default: "to bottom"
    const first = args[0]!
    const deg = /^(-?\d+(?:\.\d+)?)deg$/i.exec(first)
    if (deg) {
      angle = parseFloat(deg[1]!)
      args.shift()
    } else if (/^to\s/i.test(first)) {
      const side = first.slice(2).trim().toLowerCase()
      const sides: Record<string, number> = { top: 0, right: 90, bottom: 180, left: 270 }
      if (!Object.prototype.hasOwnProperty.call(sides, side)) return null
      angle = sides[side]!
      args.shift()
    }
    return { type: 'linear', angle, stops: parseStops(args) }
  }

  // radial: drop a leading shape/size/position argument (e.g. "circle")
  if (args[0] && !parseColor(splitStop(args[0]).color)) args.shift()
  return { type: 'radial', angle: 0, stops: parseStops(args) }
}

/** Split on commas that are not inside parentheses. */
function splitTopLevel(input: string): string[] | null {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const ch of input) {
    if (ch === '(') depth++
    else if (ch === ')') {
      depth--
      if (depth < 0) return null
    }
    if (ch === ',' && depth === 0) {
      parts.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  if (depth !== 0) return null
  parts.push(current.trim())
  return parts.filter(part => part !== '')
}

/** Split "<color> [<position>%]" where the color may contain spaces, e.g. "rgb(0 0 0) 50%". */
function splitStop(stop: string): { color: string; position: number | undefined } {
  const lastSpace = stop.lastIndexOf(' ')
  if (lastSpace !== -1) {
    const tail = stop.slice(lastSpace + 1)
    if (/^-?\d+(?:\.\d+)?%?$/.test(tail)) {
      return { color: stop.slice(0, lastSpace).trim(), position: parseFloat(tail) }
    }
  }
  return { color: stop, position: undefined }
}

/**
 * Resolve stop positions like CSS does: a first stop without a position is at
 * 0%, a last one at 100%, and runs of stops without positions are spread
 * evenly between the positioned stops around them.
 */
function parseStops(stops: string[]): Array<{ color: string; position: number }> {
  const parsed = stops.map(splitStop)
  const positions = parsed.map(stop => stop.position)
  const last = positions.length - 1
  if (last >= 0 && positions[0] === undefined) positions[0] = 0
  if (last > 0 && positions[last] === undefined) positions[last] = 100

  let i = 1
  while (i < last) {
    if (positions[i] !== undefined) {
      i++
      continue
    }
    // positions[i - 1] is defined; find the next defined position (the last one always is).
    let j = i
    while (positions[j] === undefined) j++
    const start = positions[i - 1]!
    const end = positions[j]!
    for (let k = i; k < j; k++) {
      positions[k] = start + ((end - start) * (k - i + 1)) / (j - i + 1)
    }
    i = j + 1
  }

  return parsed.map((stop, index) => ({ color: stop.color, position: positions[index]! }))
}
