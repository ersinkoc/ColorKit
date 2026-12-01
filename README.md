# @oxog/colorkit

Zero-dependency headless color picker and utilities with format conversion and accessibility.

[![npm version](https://img.shields.io/npm/v/@oxog/colorkit.svg)](https://www.npmjs.com/package/@oxog/colorkit)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@oxog/colorkit)](https://bundlephobia.com/package/@oxog/colorkit)
[![license](https://img.shields.io/npm/l/@oxog/colorkit.svg)](https://github.com/ersinkoc/ColorKit/blob/main/LICENSE)

## Features

- **Zero dependencies** - No external packages
- **Small** - full build ~10 KB gzipped; the `@oxog/colorkit/core` entry is < 1 KB gzipped
- **TypeScript first** - Full type safety with strict mode, ESM + CommonJS typings
- **Tree-shakeable** - Import only what you need
- **Headless picker** - Framework-agnostic color picker logic
- **Format conversion** - HEX (3/4/6/8 digits), RGB, HSL, HSV, HWB, CMYK, the 148 CSS named colors
- **CSS Color 4 parsing** - `rgb(1 2 3 / 50%)`, `hsl(120deg 100% 50%)`, `0.5turn`, percentage alpha
- **Accessibility** - WCAG 2.x relative luminance, contrast ratio and readable color selection
- **Color manipulation** - Lighten, darken, saturate, desaturate, spin, invert, mix
- **Harmonies** - Complementary, analogous, triadic, tetradic, split-complementary, monochromatic
- **Palette generation** - Shades, tints, tones, scales, Tailwind-style palettes

## Installation

```bash
npm install @oxog/colorkit
```

## Quick Start

```typescript
import { color, mix, getContrast, getComplementary } from '@oxog/colorkit';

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
```

## Core API

### Color Creation

```typescript
import { color, rgb, hsl, hex } from '@oxog/colorkit';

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
```

Out-of-range values are clamped (`rgb(300, -5, 0)` → `#ff0000`), hues wrap
around (`hsl(-120, 100%, 50%)` is blue) and malformed strings return `null`.

### Format Conversion

```typescript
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
```

`toHsl()` rounds hue to whole degrees and saturation/lightness to one decimal;
`toHsv()`/`toHwb()` round to one decimal. Manipulation methods work on the
unrounded values, so e.g. `c.lighten(0)` returns exactly `c`.

### Color Manipulation

```typescript
const c = color('#3498db')!;

c.lighten(20);      // Increase lightness by 20 percentage points: #8bc4ea
c.darken(20);       // Decrease lightness by 20 percentage points: #196090
c.saturate(20);     // Increase saturation by 20 points: #1c9df3
c.desaturate(20);   // Decrease saturation by 20 points: #4c93c3
c.spin(180);        // Rotate hue by 180 degrees: #db7734
c.invert();         // Invert RGB channels: #cb6724
c.setAlpha(0.5);    // New color with alpha 0.5
```

### Color Mixing

```typescript
import { color, mix, tint, shade, tone, blend } from '@oxog/colorkit';

const red = color('#ff0000')!;
const blue = color('#0000ff')!;

mix(red, blue, 0.5);            // #800080 - ratio 0-1 (0 = red, 1 = blue)
tint(red, 50);                  // #ff8080 - 50% towards white (amount 0-100)
shade(red, 50);                 // #800000 - 50% towards black (amount 0-100)
tone(red, 50);                  // #c04040 - 50% towards gray (amount 0-100)
blend(red, blue, 'multiply');   // #000000 - red (top) over blue (bottom)
```

`blend(top, bottom, mode)` implements the separable blend modes of the W3C
Compositing spec (`normal`, `multiply`, `screen`, `overlay`, `darken`,
`lighten`, `color-dodge`, `color-burn`, `hard-light`, `soft-light`,
`difference`, `exclusion`).

### Color Harmonies

```typescript
import {
  color,
  getComplementary,
  getAnalogous,
  getTriadic,
  getTetradic,
  getSplitComplementary,
  getMonochromatic
} from '@oxog/colorkit';

const base = color('#3498db')!;

getComplementary(base);       // [complement]
getAnalogous(base);           // [-30deg, base, +30deg]
getTriadic(base);             // [base, +120deg, +240deg]
getTetradic(base);            // [base, +90deg, +180deg, +270deg]
getSplitComplementary(base);  // [base, +150deg, +210deg]
getMonochromatic(base, 4);    // 4 colors: [base, darker, lighter, darker]
```

### Palette Generation

```typescript
import {
  color,
  generateShades,
  generateTints,
  generateTones,
  generateScale,
  generateTailwindPalette
} from '@oxog/colorkit';

const base = color('#3498db')!;

generateShades(base, 5);   // 5 colors: base ... black
generateTints(base, 5);    // 5 colors: base ... white
generateTones(base, 5);    // 5 colors: base mixed with more and more gray
generateScale('#ff0000', '#0000ff', 5);  // 5 colors from red to blue

// Tailwind-style palette (50-950)
generateTailwindPalette(base);
// { 50: '#ebf5fb', 100: '#d6eaf8', ..., 500: '#3498db', ..., 950: '#0d2637' }
```

### Accessibility

```typescript
import { getContrast, isReadable, getReadableColor, getLuminance } from '@oxog/colorkit';

getLuminance('#000000');                   // 0
getContrast('#000000', '#ffffff');         // 21 (max contrast)
isReadable('#000000', '#ffffff');          // true (WCAG AA, normal text)
isReadable('#777777', '#ffffff');          // false (4.48:1 < 4.5:1)
isReadable('#777777', '#ffffff', 'AA', 'large');  // true (>= 3:1)
isReadable('#000000', '#ffffff', 'AAA');   // true

// Black or white, whichever has more contrast
getReadableColor('#3498db');               // black
```

### Headless Color Picker

```typescript
import { createColorPicker } from '@oxog/colorkit';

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
```

## Tree Shaking

Import only what you need for smaller bundles:

```typescript
// Full import
import { color, mix, getContrast } from '@oxog/colorkit';

// Core only (< 1 KB gzipped): a minimal RGB Color class with HEX parsing
import { Color, rgb, hex, parseHex } from '@oxog/colorkit/core';
```

Both entries work with `import` and `require()`.

## Browser Support

The build targets ES2020 (it uses `??` and `?.`):

- Chrome / Edge 80+
- Firefox 74+
- Safari 13.1+
- Node.js 18+

## Documentation

Full documentation available at [colorkit.oxog.dev](https://colorkit.oxog.dev)

## License

MIT
