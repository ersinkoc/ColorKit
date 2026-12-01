import { useState, useEffect } from 'react'
import { CodeBlock } from '../components/CodeBlock'
import './Docs.css'

const sections = [
  { id: 'installation', label: 'Installation' },
  { id: 'quick-start', label: 'Quick Start' },
  { id: 'color-creation', label: 'Color Creation' },
  { id: 'conversion', label: 'Format Conversion' },
  { id: 'manipulation', label: 'Manipulation' },
  { id: 'mixing', label: 'Mixing & Blending' },
  { id: 'harmony', label: 'Color Harmony' },
  { id: 'palette', label: 'Palette Generation' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'gradients', label: 'Gradients' },
  { id: 'utilities', label: 'Utilities' },
  { id: 'typescript', label: 'TypeScript' },
]

export function Docs() {
  const [activeSection, setActiveSection] = useState('installation')

  useEffect(() => {
    const handleScroll = () => {
      const sectionElements = sections.map(s => document.getElementById(s.id))
      const scrollPos = window.scrollY + 150

      for (let i = sectionElements.length - 1; i >= 0; i--) {
        const section = sectionElements[i]
        if (section && section.offsetTop <= scrollPos) {
          setActiveSection(sections[i].id)
          break
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="docs-page">
      <aside className="docs-sidebar">
        <nav className="docs-nav">
          <h3>Documentation</h3>
          <ul>
            {sections.map((section) => (
              <li key={section.id}>
                <button
                  className={activeSection === section.id ? 'active' : ''}
                  onClick={() => scrollToSection(section.id)}
                >
                  {section.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="docs-content">
        <h1><span className="gradient-text">Documentation</span></h1>
        <p className="docs-intro">
          Complete guide to ColorKit - a zero-dependency color manipulation and headless color picker library for JavaScript and TypeScript.
        </p>

        {/* Installation */}
        <section id="installation" className="doc-section">
          <h2>Installation</h2>
          <p>Install ColorKit using your preferred package manager:</p>
          <CodeBlock language="bash" code={`npm install @oxog/colorkit
# or
yarn add @oxog/colorkit
# or
pnpm add @oxog/colorkit`} />

          <div className="doc-note">
            <strong>Bundle Size:</strong> ColorKit is tree-shakeable and has no dependencies. The full build is about 10 KB gzipped; the <code>@oxog/colorkit/core</code> entry (a minimal RGB/HEX color class) is under 1 KB gzipped.
          </div>
        </section>

        {/* Quick Start */}
        <section id="quick-start" className="doc-section">
          <h2>Quick Start</h2>
          <p>Get started with ColorKit in seconds:</p>
          <CodeBlock language="typescript" code={`import { color, mix, getTriadic } from '@oxog/colorkit'

// Create a color from any format (color() returns null for invalid input)
const blue = color('#3b82f6')!

// Convert to different formats
console.log(blue.toHex())        // "#3b82f6"
console.log(blue.toRgbString())  // "rgb(59, 130, 246)"
console.log(blue.toHslString())  // "hsl(217, 91.2%, 59.8%)"

// Manipulate colors (every method returns a new color)
const lighter = blue.lighten(20)       // #9dc0fa
const darker = blue.darken(20)         // #094fc2
const complementary = blue.spin(180)   // #f6af3b

// Mix colors (ratio 0-1)
const purple = mix('#3b82f6', '#ef4444', 0.5)  // #95639d

// Generate harmonies
const [c1, c2, c3] = getTriadic('#3b82f6')  // #3b82f6, #f63b82, #82f63b`} />
        </section>

        {/* Color Creation */}
        <section id="color-creation" className="doc-section">
          <h2>Color Creation</h2>
          <p>ColorKit accepts colors in many formats. Use the <code>color()</code> function to create a Color instance. It returns <code>null</code> when the input is not a valid color, so check the result (or use <code>!</code> for literals you know are valid):</p>

          <h3>Supported Formats</h3>
          <CodeBlock language="typescript" code={`import { color } from '@oxog/colorkit'

// HEX formats
color('#f00')           // 3-digit hex
color('#f008')          // 4-digit hex with alpha
color('#ff0000')        // 6-digit hex
color('#ff0000ff')      // 8-digit hex with alpha

// RGB formats
color('rgb(255, 0, 0)')
color('rgba(255, 0, 0, 0.5)')
color('rgb(255 0 0 / 50%)')   // CSS Color 4 syntax
color({ r: 255, g: 0, b: 0 })
color({ r: 255, g: 0, b: 0, a: 0.5 })

// HSL formats
color('hsl(0, 100%, 50%)')
color('hsla(0, 100%, 50%, 0.5)')
color('hsl(0.5turn 100% 50%)')  // deg, rad, grad and turn units
color({ h: 0, s: 100, l: 50 })

// HSV/HSB format
color('hsv(0, 100%, 100%)')
color({ h: 0, s: 100, v: 100 })

// HWB format
color('hwb(0 0% 0%)')
color({ h: 0, w: 0, b: 0 })

// Named colors (the 148 CSS colors, case-insensitive)
color('red')
color('coral')
color('dodgerblue')

// Invalid input
color('not-a-color')    // null`} />

          <h3>Constructor Functions</h3>
          <p>For more control, use specific constructor functions:</p>
          <CodeBlock language="typescript" code={`import { rgb, hsl, hsv, hwb, cmyk, hex } from '@oxog/colorkit'

// These always return a Color (out-of-range values are clamped)
const red = rgb(255, 0, 0)
const redWithAlpha = rgb(255, 0, 0, 0.5)

// HSL constructor (s and l in 0-100)
const blue = hsl(240, 100, 50)

// HSV constructor
const green = hsv(120, 100, 100)

// HWB and CMYK constructors
const white = hwb(0, 100, 0)
const cyan = cmyk(100, 0, 0, 0)

// HEX parser (throws on an invalid HEX string)
const yellow = hex('#ffff00')`} />
        </section>

        {/* Format Conversion */}
        <section id="conversion" className="doc-section">
          <h2>Format Conversion</h2>
          <p>Convert colors between any supported format:</p>

          <h3>Output Methods</h3>
          <CodeBlock language="typescript" code={`import { color } from '@oxog/colorkit'

const c = color('#3b82f6')!

// String outputs
c.toHex()           // "#3b82f6"
c.toHex8()          // "#3b82f6ff"
c.toRgbString()     // "rgb(59, 130, 246)"
c.toRgbaString()    // "rgba(59, 130, 246, 1)"
c.toHslString()     // "hsl(217, 91.2%, 59.8%)"
c.toHsvString()     // "hsv(217.2, 76%, 96.5%)"
c.toHwbString()     // "hwb(217.2 23.1% 3.5%)"
c.toCmykString()    // "cmyk(76%, 47.2%, 0%, 3.5%)"
c.toString('hsl')   // "hsl(217, 91.2%, 59.8%)"

// Object outputs
c.toRgb()   // { r: 59, g: 130, b: 246, a: 1 }
c.toHsl()   // { h: 217, s: 91.2, l: 59.8, a: 1 }
c.toHsv()   // { h: 217.2, s: 76, v: 96.5, a: 1 }
c.toHwb()   // { h: 217.2, w: 23.1, b: 3.5, a: 1 }
c.toCmyk()  // { c: 76, m: 47.2, y: 0, k: 3.5, a: 1 }
c.toName()  // null (only exact CSS named colors have a name)

// Individual channels
c.red()         // 59
c.green()       // 130
c.blue()        // 246
c.alpha()       // 1
c.hue()         // 217
c.saturation()  // 91.2 (HSL)
c.lightness()   // 59.8`} />

          <h3>Standalone Conversion Functions</h3>
          <CodeBlock language="typescript" code={`import {
  hexToRgb,
  rgbToHsl,
  hslToRgb,
  rgbToHsv,
  hsvToRgb,
  rgbToHwb,
  hwbToRgb,
  rgbToCmyk,
  cmykToRgb
} from '@oxog/colorkit'

const rgb = hexToRgb('#ff0000')  // { r: 255, g: 0, b: 0, a: 1 }
const hsl = rgbToHsl(rgb)        // { h: 0, s: 100, l: 50, a: 1 }
hslToRgb(hsl)                    // { r: 255, g: 0, b: 0, a: 1 }
rgbToHsv(rgb)                    // { h: 0, s: 100, v: 100, a: 1 }
hsvToRgb({ h: 120, s: 100, v: 100 })   // { r: 0, g: 255, b: 0, a: 1 }
rgbToHwb(rgb)                    // { h: 0, w: 0, b: 0, a: 1 }
hwbToRgb({ h: 240, w: 0, b: 0 })       // { r: 0, g: 0, b: 255, a: 1 }
rgbToCmyk(rgb)                   // { c: 0, m: 100, y: 100, k: 0, a: 1 }
cmykToRgb({ c: 0, m: 0, y: 100, k: 0 })  // { r: 255, g: 255, b: 0, a: 1 }`} />
        </section>

        {/* Manipulation */}
        <section id="manipulation" className="doc-section">
          <h2>Color Manipulation</h2>
          <p>All manipulation methods return a new Color instance, keeping the original unchanged:</p>

          <h3>Lightness & Darkness</h3>
          <CodeBlock language="typescript" code={`import { color } from '@oxog/colorkit'

const c = color('#3b82f6')!

// Lighten by percentage points of HSL lightness (0-100)
c.lighten(20)   // #9dc0fa
c.lighten(50)   // #ffffff (lightness is capped at 100)

// Darken by percentage points (0-100)
c.darken(20)    // #094fc2
c.darken(50)    // #021430

// Brighten (moves RGB channels towards white)
c.brighten(20)  // #629bf8

// Set specific lightness
c.setLightness(75)  // #85b1f9`} />

          <h3>Saturation</h3>
          <CodeBlock language="typescript" code={`import { color } from '@oxog/colorkit'

const c = color('#3b82f6')!

// Increase saturation
c.saturate(20)    // #3280ff

// Decrease saturation
c.desaturate(20)  // #4f87e2

// Remove all saturation
c.grayscale()     // #919191

// Set specific saturation
c.setSaturation(50)  // #658ccc`} />

          <h3>Hue Rotation</h3>
          <CodeBlock language="typescript" code={`import { color } from '@oxog/colorkit'

const c = color('#3b82f6')!

// Rotate hue by degrees (hues wrap around)
c.spin(90)      // #f63bdf
c.spin(-90)     // #3bf652
c.spin(180)     // #f6af3b (same as c.complement())

// Set specific hue
c.setHue(120)   // #3bf63b`} />

          <h3>Other Operations</h3>
          <CodeBlock language="typescript" code={`import { color } from '@oxog/colorkit'

const c = color('#3b82f6')!

// Invert the RGB channels
c.invert()      // #c47d09

// Alpha / opacity (0-1)
c.setAlpha(0.5).toRgbaString()   // "rgba(59, 130, 246, 0.5)"
c.fade(0.2).toRgbaString()       // "rgba(59, 130, 246, 0.2)" (sets alpha)
c.fadeOut(0.2).toRgbaString()    // "rgba(59, 130, 246, 0.8)" (alpha - 0.2)
c.setAlpha(0.5).fadeIn(0.2).toRgbaString()  // "rgba(59, 130, 246, 0.7)"
c.setAlpha(0.5).opaque().alpha()            // 1`} />

          <h3>Standalone Functions</h3>
          <CodeBlock language="typescript" code={`import { lighten, darken, saturate, spin, grayscale } from '@oxog/colorkit'

// All functions accept any color input and return a new Color
lighten('#3b82f6', 20)                  // #9dc0fa
darken({ r: 59, g: 130, b: 246 }, 20)   // #094fc2
saturate('rgb(59, 130, 246)', 20)       // #3280ff
spin('hsl(217, 91%, 60%)', 90)          // #f63ce0
grayscale('#3b82f6')                    // #919191

// Invalid input throws Error('Invalid color: ...')`} />
        </section>

        {/* Mixing */}
        <section id="mixing" className="doc-section">
          <h2>Mixing & Blending</h2>

          <h3>Color Mixing</h3>
          <CodeBlock language="typescript" code={`import { mix, tint, shade, tone } from '@oxog/colorkit'

const red = '#ff0000'
const blue = '#0000ff'

// Mix two colors (ratio 0-1: 0 = first color, 1 = second, default 0.5)
mix(red, blue, 0.5)   // #800080 (purple)
mix(red, blue, 0.25)  // #bf0040 (75% red, 25% blue)

// Tint = mix with white (amount 0-100, default 10)
tint(red, 50)   // #ff8080

// Shade = mix with black (amount 0-100, default 10)
shade(red, 50)  // #800000

// Tone = mix with gray (amount 0-100, default 10)
tone(red, 50)   // #c04040`} />

          <h3>Blend Modes</h3>
          <p><code>blend(top, bottom, mode)</code> implements the separable blend modes of the W3C Compositing spec, with the first color as the top layer:</p>
          <CodeBlock language="typescript" code={`import { blend } from '@oxog/colorkit'

const top = '#ff0000'
const bottom = '#3b82f6'

blend(top, bottom, 'normal')       // #ff0000
blend(top, bottom, 'multiply')     // #3b0000
blend(top, bottom, 'screen')       // #ff82f6
blend(top, bottom, 'overlay')      // #7605ed
blend(top, bottom, 'darken')       // #3b0000
blend(top, bottom, 'lighten')      // #ff82f6
blend(top, bottom, 'color-dodge')  // #ff82f6
blend(top, bottom, 'color-burn')   // #3b0000
blend(top, bottom, 'hard-light')   // #ff0000
blend(top, bottom, 'soft-light')   // #7b42ed
blend(top, bottom, 'difference')   // #c482f6
blend(top, bottom, 'exclusion')    // #c482f6`} />
        </section>

        {/* Harmony */}
        <section id="harmony" className="doc-section">
          <h2>Color Harmony</h2>
          <p>Generate harmonious color schemes based on color theory:</p>

          <CodeBlock language="typescript" code={`import {
  getComplementary,
  getTriadic,
  getTetradic,
  getAnalogous,
  getSplitComplementary,
  getMonochromatic
} from '@oxog/colorkit'

const base = '#3b82f6'
const hexes = (colors: { toHex(): string }[]) => colors.map((c) => c.toHex())

// Complementary (opposite on the color wheel)
hexes(getComplementary(base))
// ["#f6af3b"]

// Triadic (3 colors, 120° apart)
hexes(getTriadic(base))
// ["#3b82f6", "#f63b82", "#82f63b"]

// Tetradic / square (4 colors, 90° apart)
hexes(getTetradic(base))
// ["#3b82f6", "#f63bdf", "#f6af3b", "#3bf652"]

// Analogous (adjacent colors; default 3 colors, 30° apart)
hexes(getAnalogous(base))
// ["#3bdff6", "#3b82f6", "#523bf6"]
hexes(getAnalogous(base, { count: 5, angle: 30 }))
// ["#3bf6af", "#3bdff6", "#3b82f6", "#523bf6", "#af3bf6"]

// Split complementary (base, +150°, +210°)
hexes(getSplitComplementary(base))
// ["#3b82f6", "#f6523b", "#dff63b"]

// Monochromatic: "count" colors, the base first, then darker/lighter variations
hexes(getMonochromatic(base, 3))
// ["#3b82f6", "#073c92", "#9dc1fb"]`} />
        </section>

        {/* Palette */}
        <section id="palette" className="doc-section">
          <h2>Palette Generation</h2>

          <h3>Tailwind-style Palette</h3>
          <CodeBlock language="typescript" code={`import { generateTailwindPalette } from '@oxog/colorkit'

const palette = generateTailwindPalette('#3b82f6')
// {
//   50:  "#ebf3fe",  // lightest
//   100: "#d8e6fd",
//   200: "#b1cdfb",
//   300: "#89b4fa",
//   400: "#629bf8",
//   500: "#3b82f6",  // base color
//   600: "#326fd1",
//   700: "#295bac",
//   800: "#204887",
//   900: "#183462",
//   950: "#0f213e"   // darkest
// }

// The values are HEX strings, so they can go straight into a Tailwind config
export default {
  theme: {
    extend: {
      colors: {
        primary: palette
      }
    }
  }
}`} />

          <h3>Tints, Shades, and Tones</h3>
          <CodeBlock language="typescript" code={`import { generateTints, generateShades, generateTones, generatePalette } from '@oxog/colorkit'

// 5 tints: the base color evenly towards white
generateTints('#3b82f6', 5).map((c) => c.toHex())
// ["#3b82f6", "#6ca1f8", "#9dc1fb", "#cee0fd", "#ffffff"]

// 5 shades: the base color evenly towards black
generateShades('#3b82f6', 5).map((c) => c.toHex())
// ["#3b82f6", "#0a59db", "#073c92", "#031e49", "#000000"]

// 5 tones: the base color mixed with more and more gray
generateTones('#3b82f6', 5).map((c) => c.toHex())
// ["#3b82f6", "#4982de", "#5781c7", "#6481af", "#728098"]

// Tints and shades in one object (keys 50, 150, 250, 350, 450, 500, 600, ..., 950)
generatePalette('#3b82f6', { tints: 5, shades: 5 })[500]  // "#3b82f6"`} />

          <h3>Custom Scale</h3>
          <CodeBlock language="typescript" code={`import { generateScale } from '@oxog/colorkit'

// Evenly interpolate between two colors (endpoints included)
generateScale('#3b82f6', '#ef4444', 5).map((c) => c.toHex())
// ["#3b82f6", "#6873ca", "#95639d", "#c25471", "#ef4444"]`} />
        </section>

        {/* Accessibility */}
        <section id="accessibility" className="doc-section">
          <h2>Accessibility</h2>
          <p>ColorKit includes comprehensive WCAG accessibility tools:</p>

          <h3>Contrast Ratio</h3>
          <CodeBlock language="typescript" code={`import { getContrast, isReadable, getReadableColor, suggestForeground } from '@oxog/colorkit'

const bg = '#3b82f6'
const text = '#ffffff'

// Contrast ratio (1-21)
getContrast(text, bg)   // 3.68 (3.6779...)

// isReadable(foreground, background, level = 'AA', size = 'normal')
isReadable(text, bg)                    // false (needs 4.5:1)
isReadable(text, bg, 'AA', 'large')     // true (needs 3:1)
isReadable('#000000', bg, 'AAA')        // false (5.71:1 < 7:1)

// Black or white, whichever has more contrast
getReadableColor(bg).toHex()  // "#000000"
suggestForeground(bg)         // "#ffffff"

// WCAG 2.x thresholds:
// AA Normal Text:  4.5:1
// AA Large Text:   3:1
// AAA Normal Text: 7:1
// AAA Large Text:  4.5:1`} />

          <h3>Luminance</h3>
          <CodeBlock language="typescript" code={`import { color, getLuminance } from '@oxog/colorkit'

// Relative luminance (0-1)
getLuminance('#3b82f6')  // 0.235 (0.2354...)

// Dark/light check on a Color instance
const c = color('#3b82f6')!
c.isDark()   // true
c.isLight()  // false`} />
        </section>

        {/* Gradients */}
        <section id="gradients" className="doc-section">
          <h2>Gradients</h2>

          <h3>Create CSS Gradients</h3>
          <CodeBlock language="typescript" code={`import { createGradient } from '@oxog/colorkit'

// Linear gradient (default angle 90deg); positions are percentages
createGradient([
  { color: '#ff0000', position: 0 },
  { color: '#0000ff', position: 100 }
])
// "linear-gradient(90deg, #ff0000 0%, #0000ff 100%)"

// Custom angle and more stops
createGradient([
  { color: '#ff0000', position: 0 },
  { color: '#00ff00', position: 30 },
  { color: '#0000ff', position: 100 }
], { angle: 45 })
// "linear-gradient(45deg, #ff0000 0%, #00ff00 30%, #0000ff 100%)"

// Radial gradient
createGradient([
  { color: '#ff0000', position: 0 },
  { color: '#0000ff', position: 100 }
], { type: 'radial' })
// "radial-gradient(circle, #ff0000 0%, #0000ff 100%)"`} />

          <h3>Parse Gradients</h3>
          <CodeBlock language="typescript" code={`import { parseGradient } from '@oxog/colorkit'

parseGradient('linear-gradient(90deg, #ff0000 0%, #0000ff 100%)')
// {
//   type: 'linear',
//   angle: 90,
//   stops: [
//     { color: '#ff0000', position: 0 },
//     { color: '#0000ff', position: 100 }
//   ]
// }

// Stops without a position are placed like CSS does:
// first 0%, last 100%, the others spread evenly in between
parseGradient('linear-gradient(to right, red, lime 40%, aqua, blue)')!.stops
// [
//   { color: 'red', position: 0 },
//   { color: 'lime', position: 40 },
//   { color: 'aqua', position: 70 },
//   { color: 'blue', position: 100 }
// ]

parseGradient('not a gradient')  // null`} />
        </section>

        {/* Utilities */}
        <section id="utilities" className="doc-section">
          <h2>Utilities</h2>

          <h3>Random Colors</h3>
          <CodeBlock language="typescript" code={`import { randomColor, randomHex, randomPalette } from '@oxog/colorkit'

// Random color
randomColor()

// With constraints
randomColor({
  hue: [180, 240],        // hue range (blue-ish)
  saturation: [70, 100],  // saturation range
  luminance: 'light',     // 'light' or 'dark'
  alpha: 1
})

// Random HEX string, e.g. "#a3f7c2"
randomHex()

// Array of 5 random colors
randomPalette(5)`} />

          <h3>Color Distance</h3>
          <CodeBlock language="typescript" code={`import { colorDistance, deltaE } from '@oxog/colorkit'

// Euclidean distance in RGB space
colorDistance('#ff0000', '#00ff00')  // 360.62 (360.6244...)

// Delta E (perceptual difference)
deltaE('#ff0000', '#ff0100')  // 0.07 (0.0727...) - very similar colors`} />

          <h3>Named Colors</h3>
          <CodeBlock language="typescript" code={`import { color, getNamedColor, findClosestNamedColor, rgbToName, namedColors } from '@oxog/colorkit'

// Look up a name (case-insensitive) - returns an RGBA object or null
getNamedColor('coral')  // { r: 255, g: 127, b: 80, a: 1 }

// Exact match only
rgbToName({ r: 255, g: 127, b: 80 })  // "coral"
color('#ff7f50')!.toName()            // "coral"

// Closest named color for an RGB object
findClosestNamedColor({ r: 255, g: 126, b: 79 })  // "coral"

// All 148 CSS color names
namedColors.length  // 148`} />

          <h3>Validation</h3>
          <CodeBlock language="typescript" code={`import { isValidColor, parseColor } from '@oxog/colorkit'

// Check if a string is a valid color
isValidColor('#ff0000')           // true
isValidColor('rgb(1 2 3 / 50%)')  // true
isValidColor('red')               // true
isValidColor('invalid')           // false

// Parse and detect the format
parseColor('#ff0000')          // { valid: true, color: { r: 255, g: 0, b: 0, a: 1 }, format: 'hex' }
parseColor('#ff0000ff').format        // 'hex8'
parseColor('rgb(255,0,0)').format     // 'rgb'
parseColor('hsl(0,100%,50%)').format  // 'hsl'
parseColor('red').format              // 'name'
parseColor('invalid')          // { valid: false, color: null, format: null }`} />
        </section>

        {/* TypeScript */}
        <section id="typescript" className="doc-section">
          <h2>TypeScript</h2>
          <p>ColorKit is written in TypeScript and provides full type definitions:</p>

          <h3>Type Imports</h3>
          <CodeBlock language="typescript" code={`import { color } from '@oxog/colorkit'
import type {
  RgbColor,
  RgbaColor,
  HslColor,
  HslaColor,
  HsvColor,
  HsvaColor,
  HwbColor,
  CmykColor,
  ColorInput,
  GradientOptions,
  HarmonyOptions
} from '@oxog/colorkit'

// Example usage
function processColor(input: ColorInput): RgbaColor | null {
  const c = color(input)   // Color | null
  return c ? c.toRgb() : null
}

// ColorInput accepts:
// - string (hex, rgb, hsl, hsv, hwb, named)
// - RgbColor | RgbaColor
// - HslColor | HslaColor
// - HsvColor | HsvaColor
// - HwbColor | CmykColor
// - Color instance`} />

          <h3>Color Class</h3>
          <CodeBlock language="typescript" code={`import { Color, ColorClass } from '@oxog/colorkit'

// Color is an alias for ColorClass; the constructor takes RGB(A) channels
const c: Color = new ColorClass(255, 0, 0)

// All methods are fully typed
c.lighten(20)  // Color
c.toRgb()      // RgbaColor
c.toHex()      // string`} />

          <div className="doc-tip">
            <strong>Tip:</strong> Use your IDE's autocomplete to explore all available methods and their types. ColorKit provides comprehensive JSDoc comments for all public APIs.
          </div>
        </section>
      </div>
    </div>
  )
}
