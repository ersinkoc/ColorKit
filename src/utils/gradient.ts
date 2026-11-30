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
      return c ? `${c.toHex()} ${stop.position}%` : ''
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

function parseStops(stops: string[]): Array<{ color: string; position: number }> {
  return stops.map(stop => {
    const { color, position } = splitStop(stop)
    return { color, position: position ?? 0 }
  })
}
