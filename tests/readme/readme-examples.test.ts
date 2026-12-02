/**
 * README examples, verbatim. Every ```typescript block of README.md is reproduced
 * below between `README` markers (imports omitted: they are hoisted to the top of this
 * file and point at the package source) and run, and the values the README comments
 * show are asserted. The drift guard at the bottom fails when the README changes
 * without this file, and checks that every name a README block imports is exported by
 * the entry it is imported from.
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  color,
  rgb,
  hsl,
  hex,
  mix,
  tint,
  shade,
  tone,
  blend,
  getContrast,
  getLuminance,
  isReadable,
  getReadableColor,
  getComplementary,
  getAnalogous,
  getTriadic,
  getTetradic,
  getSplitComplementary,
  getMonochromatic,
  generateShades,
  generateTints,
  generateTones,
  generateScale,
  generateTailwindPalette,
  createColorPicker,
} from '../../src/index.js'
import type { Color } from '../../src/types.js'

afterEach(() => {
  vi.restoreAllMocks()
})

function captureLogs(): unknown[][] {
  const logs: unknown[][] = []
  vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
    logs.push(args)
  })
  return logs
}

const hexes = (list: Color[]) => list.map((c) => c.toHex())
const hues = (list: Color[]) => list.map((c) => c.toHsl().h)

describe('README examples', () => {
  it('Quick Start', () => {
    // README:begin
    // Create a color (returns null for invalid input)
    const red = color('#ff0000')!;

    // Convert formats
    red.toRgb();     // { r: 255, g: 0, b: 0, a: 1 }
    red.toHsl();     // { h: 0, s: 100, l: 50, a: 1 }
    red.toHex();     // '#ff0000'

    // Manipulate (every method returns a new color)
    red.lighten(20);     // #ff6666
    red.darken(20);      // #990000
    red.saturate(10);    // already fully saturated: #ff0000
    red.desaturate(10);  // #f20d0d
    red.invert();        // #00ffff (cyan)

    // Mix colors (ratio 0-1)
    mix(red, color('#0000ff')!, 0.5);  // #800080 (purple)
    red.mix('#0000ff');                // same, 0.5 is the default

    // Accessibility
    getContrast(red, '#ffffff');  // 3.998...

    // Color harmonies
    getComplementary(red);  // [cyan]
    // README:end
    expect(red.toRgb()).toEqual({ r: 255, g: 0, b: 0, a: 1 })
    expect(red.toHsl()).toEqual({ h: 0, s: 100, l: 50, a: 1 })
    expect(red.toHex()).toBe('#ff0000')
    expect(red.lighten(20).toHex()).toBe('#ff6666')
    expect(red.darken(20).toHex()).toBe('#990000')
    expect(red.saturate(10).toHex()).toBe('#ff0000')
    expect(red.desaturate(10).toHex()).toBe('#f20d0d')
    expect(red.invert().toHex()).toBe('#00ffff')
    expect(mix(red, color('#0000ff')!, 0.5).toHex()).toBe('#800080')
    expect(red.mix('#0000ff').toHex()).toBe('#800080')
    expect(getContrast(red, '#ffffff').toFixed(3)).toBe('3.998')
    expect(hexes(getComplementary(red))).toEqual(['#00ffff'])
    // ... and the original is unchanged
    expect(red.toHex()).toBe('#ff0000')
  })

  it('Color Creation', () => {
    // README:begin
    // From various formats; color() returns null when the input is not a color
    color('#ff0000');
    color('#f008');                 // 4-digit hex with alpha
    color('rgb(255, 0, 0)');
    color('rgb(255 0 0 / 50%)');    // CSS Color 4 syntax
    color('hsl(0, 100%, 50%)');
    color('hsl(0.5turn 100% 50%)');
    color({ r: 255, g: 0, b: 0 });
    color('red');                   // Named colors (case-insensitive)
    color('nope');                  // null

    // Factories that always return a Color
    rgb(255, 0, 0);
    hsl(0, 100, 50);
    hex('#ff0000');                 // throws on invalid HEX
    // README:end
    for (const input of ['#ff0000', 'rgb(255, 0, 0)', 'hsl(0, 100%, 50%)', 'red', 'RED']) {
      expect(color(input)?.toHex(), input).toBe('#ff0000')
    }
    expect(color({ r: 255, g: 0, b: 0 })?.toHex()).toBe('#ff0000')
    expect(color('#f008')?.toRgb()).toEqual({ r: 255, g: 0, b: 0, a: 0.533 })
    expect(color('rgb(255 0 0 / 50%)')?.alpha()).toBe(0.5)
    expect(color('hsl(0.5turn 100% 50%)')?.toHex()).toBe('#00ffff')
    expect(color('nope')).toBeNull()
    expect(rgb(255, 0, 0).toHex()).toBe('#ff0000')
    expect(hsl(0, 100, 50).toHex()).toBe('#ff0000')
    expect(hex('#ff0000').toHex()).toBe('#ff0000')
    expect(() => hex('#zz0000')).toThrow()
    // The prose after the block
    expect(color('rgb(300, -5, 0)')?.toHex()).toBe('#ff0000')
    expect(color('hsl(-120, 100%, 50%)')?.toHex()).toBe('#0000ff')
  })

  it('Format Conversion', () => {
    // README:begin
    const c = color('#ff6b6b')!;

    c.toHex();        // '#ff6b6b'
    c.toHex8();       // '#ff6b6bff'
    c.toRgb();        // { r: 255, g: 107, b: 107, a: 1 }
    c.toRgbString();  // 'rgb(255, 107, 107)'
    c.toHsl();        // { h: 0, s: 100, l: 71, a: 1 }
    c.toHslString();  // 'hsl(0, 100%, 71%)'
    c.toHsv();        // { h: 0, s: 58, v: 100, a: 1 }
    c.toHwb();        // { h: 0, w: 42, b: 0, a: 1 }
    c.toCmyk();       // { c: 0, m: 58, y: 58, k: 0, a: 1 }
    c.toName();       // null (not a named color)
    // README:end
    expect(c.toHex()).toBe('#ff6b6b')
    expect(c.toHex8()).toBe('#ff6b6bff')
    expect(c.toRgb()).toEqual({ r: 255, g: 107, b: 107, a: 1 })
    expect(c.toRgbString()).toBe('rgb(255, 107, 107)')
    expect(c.toHsl()).toEqual({ h: 0, s: 100, l: 71, a: 1 })
    expect(c.toHslString()).toBe('hsl(0, 100%, 71%)')
    expect(c.toHsv()).toEqual({ h: 0, s: 58, v: 100, a: 1 })
    expect(c.toHwb()).toEqual({ h: 0, w: 42, b: 0, a: 1 })
    expect(c.toCmyk()).toEqual({ c: 0, m: 58, y: 58, k: 0, a: 1 })
    expect(c.toName()).toBeNull()
    // The prose after the block
    expect(c.lighten(0).toHex8()).toBe(c.toHex8())
  })

  it('Color Manipulation', () => {
    // README:begin
    const c = color('#3498db')!;

    c.lighten(20);      // Increase lightness by 20 percentage points: #8bc4ea
    c.darken(20);       // Decrease lightness by 20 percentage points: #196090
    c.saturate(20);     // Increase saturation by 20 points: #1c9df3
    c.desaturate(20);   // Decrease saturation by 20 points: #4c93c3
    c.spin(180);        // Rotate hue by 180 degrees: #db7734
    c.invert();         // Invert RGB channels: #cb6724
    c.setAlpha(0.5);    // New color with alpha 0.5
    // README:end
    expect(c.lighten(20).toHex()).toBe('#8bc4ea')
    expect(c.darken(20).toHex()).toBe('#196090')
    expect(c.saturate(20).toHex()).toBe('#1c9df3')
    expect(c.desaturate(20).toHex()).toBe('#4c93c3')
    expect(c.spin(180).toHex()).toBe('#db7734')
    expect(c.invert().toHex()).toBe('#cb6724')
    expect(c.setAlpha(0.5).alpha()).toBe(0.5)
    expect(c.alpha()).toBe(1)
  })

  it('Color Mixing', () => {
    // README:begin
    const red = color('#ff0000')!;
    const blue = color('#0000ff')!;

    mix(red, blue, 0.5);            // #800080 - ratio 0-1 (0 = red, 1 = blue)
    tint(red, 50);                  // #ff8080 - 50% towards white (amount 0-100)
    shade(red, 50);                 // #800000 - 50% towards black (amount 0-100)
    tone(red, 50);                  // #c04040 - 50% towards gray (amount 0-100)
    blend(red, blue, 'multiply');   // #000000 - red (top) over blue (bottom)
    // README:end
    expect(mix(red, blue, 0.5).toHex()).toBe('#800080')
    expect(mix(red, blue, 0).toHex()).toBe('#ff0000')
    expect(mix(red, blue, 1).toHex()).toBe('#0000ff')
    expect(tint(red, 50).toHex()).toBe('#ff8080')
    expect(shade(red, 50).toHex()).toBe('#800000')
    expect(tone(red, 50).toHex()).toBe('#c04040')
    expect(blend(red, blue, 'multiply').toHex()).toBe('#000000')
  })

  it('Color Harmonies', () => {
    // README:begin
    const base = color('#3498db')!;

    getComplementary(base);       // [complement]
    getAnalogous(base);           // [-30deg, base, +30deg]
    getTriadic(base);             // [base, +120deg, +240deg]
    getTetradic(base);            // [base, +90deg, +180deg, +270deg]
    getSplitComplementary(base);  // [base, +150deg, +210deg]
    getMonochromatic(base, 4);    // 4 colors: [base, darker, lighter, darker]
    // README:end
    const h = base.toHsl().h // 204
    const at = (...offsets: number[]) => offsets.map((d) => (h + d + 360) % 360)
    expect(hues(getComplementary(base))).toEqual(at(180))
    expect(hues(getAnalogous(base))).toEqual(at(-30, 0, 30))
    expect(hexes(getAnalogous(base))[1]).toBe('#3498db')
    expect(hues(getTriadic(base))).toEqual(at(0, 120, 240))
    expect(hues(getTetradic(base))).toEqual(at(0, 90, 180, 270))
    expect(hues(getSplitComplementary(base))).toEqual(at(0, 150, 210))
    const mono = getMonochromatic(base, 4)
    const l = mono.map((c) => c.toHsl().l)
    expect(hexes(mono)[0]).toBe('#3498db')
    expect(l[1]).toBeLessThan(l[0]!)
    expect(l[2]).toBeGreaterThan(l[0]!)
    expect(l[3]).toBeLessThan(l[1]!)
  })

  it('Palette Generation', () => {
    // README:begin
    const base = color('#3498db')!;

    generateShades(base, 5);   // 5 colors: base ... black
    generateTints(base, 5);    // 5 colors: base ... white
    generateTones(base, 5);    // 5 colors: base mixed with more and more gray
    generateScale('#ff0000', '#0000ff', 5);  // 5 colors from red to blue

    // Tailwind-style palette (50-950)
    generateTailwindPalette(base);
    // { 50: '#ebf5fb', 100: '#d6eaf8', ..., 500: '#3498db', ..., 950: '#0d2637' }
    // README:end
    const shades = hexes(generateShades(base, 5))
    expect(shades).toHaveLength(5)
    expect([shades[0], shades[4]]).toEqual(['#3498db', '#000000'])
    const tints = hexes(generateTints(base, 5))
    expect(tints).toHaveLength(5)
    expect([tints[0], tints[4]]).toEqual(['#3498db', '#ffffff'])
    const tones = generateTones(base, 5)
    expect(tones).toHaveLength(5)
    expect(tones[0]!.toHex()).toBe('#3498db')
    const saturation = tones.map((c) => c.toHsl().s)
    expect([...saturation].sort((a, b) => b - a)).toEqual(saturation)
    expect(hexes(generateScale('#ff0000', '#0000ff', 5))).toEqual([
      '#ff0000',
      '#bf0040',
      '#800080',
      '#4000bf',
      '#0000ff',
    ])
    const palette = generateTailwindPalette(base)
    expect(Object.keys(palette).map(Number)).toEqual([
      50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
    ])
    expect(palette).toMatchObject({
      50: '#ebf5fb',
      100: '#d6eaf8',
      500: '#3498db',
      950: '#0d2637',
    })
  })

  it('Accessibility', () => {
    // README:begin
    getLuminance('#000000');                   // 0
    getContrast('#000000', '#ffffff');         // 21 (max contrast)
    isReadable('#000000', '#ffffff');          // true (WCAG AA, normal text)
    isReadable('#777777', '#ffffff');          // false (4.48:1 < 4.5:1)
    isReadable('#777777', '#ffffff', 'AA', 'large');  // true (>= 3:1)
    isReadable('#000000', '#ffffff', 'AAA');   // true

    // Black or white, whichever has more contrast
    getReadableColor('#3498db');               // black
    // README:end
    expect(getLuminance('#000000')).toBe(0)
    expect(getContrast('#000000', '#ffffff')).toBe(21)
    expect(isReadable('#000000', '#ffffff')).toBe(true)
    expect(getContrast('#777777', '#ffffff').toFixed(2)).toBe('4.48')
    expect(isReadable('#777777', '#ffffff')).toBe(false)
    expect(isReadable('#777777', '#ffffff', 'AA', 'large')).toBe(true)
    expect(isReadable('#000000', '#ffffff', 'AAA')).toBe(true)
    expect(getReadableColor('#3498db').toHex()).toBe('#000000')
  })

  it('Headless Color Picker', () => {
    const logs = captureLogs()
    // README:begin
    const picker = createColorPicker({
      value: '#ff0000',
      onChange: (color) => console.log(color.toHex())
    });

    // Current state
    picker.getValue();        // Color instance
    picker.getState();        // { color, hue, saturation, brightness, alpha, inputValue, ... }

    // Update the color
    picker.setValue('#00ff00');
    picker.setHue(180);           // 0-360
    picker.setSaturation(50);     // 0-100 (HSV saturation)
    picker.setBrightness(80);     // 0-100 (HSV value)
    picker.setAlpha(0.5);         // 0-1

    // From pointer positions (0-1) in your UI
    picker.setFromPosition('saturation', { x: 0.5, y: 0.2 });
    picker.setFromPosition('hue', { x: 0.25, y: 0 });
    picker.setFromPosition('alpha', { x: 0.8, y: 0 });

    // Events
    const off = picker.on('change', (color) => console.log(color.toHex()));
    off();
    picker.destroy();
    // README:end
    // onChange ran once per update (8 updates); the `on` listener was removed before any
    expect(logs).toHaveLength(8)
    expect(logs[0]).toEqual(['#00ff00'])
    expect(logs[1]).toEqual(['#00ffff'])
    for (const entry of logs) expect(entry[0]).toMatch(/^#[0-9a-f]{6}$/)

    const fresh = createColorPicker({ value: '#ff0000' })
    expect(fresh.getValue().toHex()).toBe('#ff0000')
    expect(fresh.getState()).toMatchObject({
      hue: 0,
      saturation: 100,
      brightness: 100,
      alpha: 1,
    })
    expect(Object.keys(fresh.getState())).toEqual(
      expect.arrayContaining(['color', 'hue', 'saturation', 'brightness', 'alpha', 'inputValue'])
    )
    const seen: string[] = []
    const stop = fresh.on('change', (c) => seen.push(c.toHex()))
    fresh.setHue(120)
    stop()
    fresh.setHue(240)
    expect(seen).toEqual(['#00ff00'])
    fresh.destroy()
  })

  it('Tree Shaking (both entries)', async () => {
    const core = await import('../../src/core-entry.js')
    // README:begin
    // Full import

    // Core only (< 1 KB gzipped): a minimal RGB Color class with HEX parsing
    // README:end
    expect(color('#ff0000')?.toHex()).toBe('#ff0000')
    expect(core.hex('#f80').toHex()).toBe('#ff8800')
    expect(core.rgb(1, 2, 3).toHex8()).toBe('#010203ff')
    expect(core.parseHex('nope')).toBeNull()
    expect(new core.Color(255, 0, 0).toString()).toBe('rgb(255, 0, 0)')
  })
})

describe('README drift guard', () => {
  const readme = readFileSync(resolve(process.cwd(), 'README.md'), 'utf8')
  const blocks = [...readme.matchAll(/```(?:typescript|ts|tsx|js|javascript)\n([\s\S]*?)```/g)].map(
    (m) => m[1]!
  )
  // Multi-line `import { ... } from '...';` statements are dropped as a whole.
  const stripImports = (text: string) => text.replace(/^import [^;]*;$/gm, '')
  const normalize = (text: string) => stripImports(text).replace(/\s+/g, ' ').trim()
  /** Every import statement of the README, in order (imports-only blocks are checked here). */
  const README_IMPORTS = [
    "import { color, mix, getContrast, getComplementary } from '@oxog/colorkit';",
    "import { color, rgb, hsl, hex } from '@oxog/colorkit';",
    "import { color, mix, tint, shade, tone, blend } from '@oxog/colorkit';",
    "import { color, getComplementary, getAnalogous, getTriadic, getTetradic, getSplitComplementary, getMonochromatic } from '@oxog/colorkit';",
    "import { color, generateShades, generateTints, generateTones, generateScale, generateTailwindPalette } from '@oxog/colorkit';",
    "import { getContrast, isReadable, getReadableColor, getLuminance } from '@oxog/colorkit';",
    "import { createColorPicker } from '@oxog/colorkit';",
    "import { color, mix, getContrast } from '@oxog/colorkit';",
    "import { Color, rgb, hex, parseHex } from '@oxog/colorkit/core';",
  ]
  const imports = blocks.flatMap((block) =>
    [...block.matchAll(/^import \{([^}]*)\} from '([^']+)';$/gm)].map((m) => ({
      names: m[1]!
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean),
      from: m[2]!,
    }))
  )

  it('every README example is reproduced verbatim in this file', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'tests/readme/readme-examples.test.ts'),
      'utf8'
    )
    const reproduced = [...source.matchAll(/\/\/ README:begin\n([\s\S]*?)\/\/ README:end/g)].map(
      (m) => normalize(m[1]!)
    )
    const code = blocks.map(normalize).filter((text) => text !== '')
    for (const text of code) expect(reproduced, text.slice(0, 60)).toContain(text)
    expect(reproduced).toHaveLength(code.length)
  })

  it('README import statements are the recorded ones', () => {
    expect(imports.map((i) => `import { ${i.names.join(', ')} } from '${i.from}';`)).toEqual(
      README_IMPORTS
    )
  })

  it('every name a README block imports is exported by that entry point', async () => {
    const entries: Record<string, Record<string, unknown>> = {
      '@oxog/colorkit': await import('../../src/index.js'),
      '@oxog/colorkit/core': await import('../../src/core-entry.js'),
    }
    expect(imports).toHaveLength(README_IMPORTS.length)
    for (const { names, from } of imports) {
      const entry = entries[from]
      expect(entry, `unknown entry ${from}`).toBeDefined()
      for (const name of names) {
        if (name.startsWith('type ')) continue
        expect(entry, `${name} from ${from}`).toHaveProperty(name)
      }
    }
  })
})
