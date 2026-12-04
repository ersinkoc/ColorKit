# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.3] - 2026-12-04

### Fixed

- `createColorPicker({ defaultAlpha })` only set the alpha slider state: `getValue()` and the input text stayed opaque until the first edit, which then changed the alpha at once. The initial color now carries `defaultAlpha` (clamped to 0-1 like `setAlpha()`).
- A destroyed color picker still called `onChange`: an EyeDropper pick that finished after `destroy()` (for example after the component unmounted) applied the color and notified. After `destroy()` the picker no longer calls `onChange` or `change` listeners.

## [1.3.2] - 2026-12-03

### Fixed

- `blend()` now composites translucent colors as the W3C Compositing spec describes (source-over with both alphas). Before, `normal` ignored the backdrop's alpha (`blend('rgba(255,0,0,0.5)', 'rgba(0,0,255,0)', 'normal')` gave purple instead of half-transparent red) and the other modes ignored both alphas (a fully transparent top layer in `multiply` turned the backdrop into transparent black). Opaque colors blend as before.

## [1.3.1] - 2026-12-02

### Internal

- Every TypeScript example of the README runs as a test (`tests/readme/`), with a drift guard that fails when a README example changes without the test and checks that every name the README imports is exported by that entry point.

## [1.3.0] - 2026-12-02

### Fixed

- `@oxog/colorkit/core`: `rgb()` / `new Color()` accepted `NaN` channels and printed `'#NaN0000'`. They now throw a `TypeError` like the main entry.
- `parseGradient()` only understood `deg` angles and single-side directions: `linear-gradient(0.25turn, ...)` returned the angle as a color stop named `'0.25turn'`, and `to top right` returned `null`. Angles in `deg`, `grad`, `rad` and `turn` (and a unitless `0`) are now read as degrees, and corner directions (`to top right` = 45, `to bottom right` = 135, `to bottom left` = 225, `to top left` = 315, sides in either order) are supported. Corners use the angle of a square box; CSS adapts them to the element's aspect ratio.

### Changed

- `LLMS.md` described `brighten()` as raising HSV brightness and `grayscale()` as removing saturation. It now describes what they do: `brighten()` moves each RGB channel toward 255 by the given percentage, and `grayscale()` uses the average of R, G and B.

## [1.2.1] - 2026-12-02

### Fixed

- `Color#toString('hsva')`, `toHsvString()` and `toHwbString()` dropped the alpha channel, so a translucent color came back opaque when parsed again. They now include it like `toHslString()` does: `hsva(0, 100%, 100%, 0.5)` and `hwb(0 0% 0% / 0.5)` (opaque colors keep `hsv(...)` / `hwb(...)`).
- `createGradient()` wrote every stop as 6-digit HEX, so `transparent` became opaque black and `rgba()` stops lost their alpha. Translucent stops are now written as HEX8 (`#00000000`, `#ff000080`); opaque stops are unchanged.
- `grayscale()` and `brighten()` returned fractional channels (`grayscale('#ff0100').toRgbString()` was `'rgb(85.33333333333333, ...)'` and `c.equals(c.toHex())` was `false`). Channels are now rounded to whole numbers like every other manipulation.

## [1.2.0] - 2026-12-02

### Added

- `typesVersions` for TypeScript projects using `moduleResolution: "node"` (node10), which ignores `exports`: `@oxog/colorkit/core` now resolves to its type declarations there.

### Changed

- `engines.node` is `>=18` (was `>=18.0.0`, the same range).
- Tooling: adopted oxog-standard (ESLint 10 with typescript-eslint type-checked rules, TypeScript 5.9, publint and Are The Types Wrong in `test:package`, managed CI and tag-triggered publish workflows). The built JavaScript and declarations are unchanged.

## [1.1.1] - 2026-12-01

### Fixed

- The exported `Color` type is now the type that `color()`, the factories (`rgb()`, `hsl()`, ...) and every manipulation method (`lighten()`, `mix()`, ...) return, so `const c: Color = color('#fff')!` compiles (it failed with `TS2739` because `Color` was the class type). `Color` is still the class at runtime (`new Color(255, 0, 0)`, `instanceof Color`), and `ColorClass` is still exported.
- `parseGradient()` gave every color stop without a position the position `0`. Positions are now resolved like CSS: a first stop without a position is at `0`, a last one at `100`, and stops in between are spread evenly between their positioned neighbours (`linear-gradient(red, lime, blue)` -> `0, 50, 100`).
- `getMonochromatic(color, count)` returned `count + 1` colors and clipped variations to pure white and black (`getMonochromatic('#3b82f6', 5)` ended with `#ffffff`, `#000000`). It now returns exactly `count` colors: the base first, then variations alternating darker/lighter, spread evenly towards (but never reaching) black and white.

### Behavior changes you may notice

- `getMonochromatic(color, n).length` is `n` (was `n + 1`); a `count` below 1 returns just the base color.

## [1.1.0] - 2026-11-30

### Fixed

- `Color#mix(other)` without an amount returned `other` (the default was `50` on a 0-1 scale); it now mixes 50/50 as documented.
- `generateScale(start, end, n)` returned `[start, end, end, ...]` because it passed percentages to the 0-1 `mix()`; it now interpolates evenly.
- `generatePalette()` put the base color at key `50`, ordered tints from dark to light and repeated `#ffffff`/`#000000`; keys now run from lightest (`50`) to darkest (`950`) with no pure white/black.
- `generateTints()`/`generateShades()` saturated to white/black after a few steps (fixed lightness increments); lightness is now spread evenly between the color and white/black.
- `hsv()`, `hwb()`, `hsl()`, `hsvToRgb()`, `hwbToRgb()`, `hslToRgb()` and `Color#setHue()` returned black for negative hues or hues above 360; hues now wrap around, and a `NaN` hue is treated as 0 (achromatic).
- `rgbToHsl()`/`rgbToHsv()`/`rgbToHwb()` could report a hue of `360`; hues are now always in `[0, 360)`.
- `lighten(0)`, `saturate(0)`, `spin(0)`, `spin(360)` and the harmony functions shifted ~42% of colors because they went through rounded HSL/HSV values; manipulations now use unrounded values.
- HEX alpha lost precision (`#00000001` came back as `#00000000`; 155 of 256 alpha bytes did not round-trip). Parsed alpha now keeps 3 decimals (`#ff000080` -> `a: 0.502`).
- `Color#toHex8()` returned 6 digits for opaque colors although the docs (and the `/core` entry) return 8 (`'#ff6b6bff'`).
- `blend()` swapped source and backdrop in `overlay`, `hard-light`, `color-dodge`, `color-burn` and `soft-light`, and used a simplified soft-light curve. All modes now follow the W3C Compositing spec with `color1` as the top layer (as `normal` mode already did).
- `parseGradient()` returned `"circle"` as a color stop for `createGradient(..., { type: 'radial' })` output and split functional colors such as `rgb(255, 0, 0)` at their commas; it now also accepts `to <side>` and a missing angle.
- Parsing was quadratic on long whitespace runs (a 100 KB `rgb(` string or gradient blocked for ~8 s); all string parsing is now linear.
- `'constructor'` and `'__proto__'` were accepted as named colors (black).
- Malformed strings were accepted with garbage values (`rgba(255,0,0,.)` had alpha `NaN`, `rgba(255,0,0,1.2.3)` read alpha `1.2`, `rgb(255 0,0)` mixed separators); they now return `null`.
- Object input with `NaN`/non-numeric channels produced `NaN`/black colors; `color()` now returns `null` for it and `new Color(NaN, ...)` throws a `TypeError`.
- Helpers (`mix`, `getContrast`, `getLuminance`, `lighten`, palettes, harmonies, ...) crashed with `Cannot read properties of null` on invalid input; they now throw `Error('Invalid color: ...')`.
- `ColorPicker#isEyeDropperSupported()` threw `ReferenceError` outside the browser (SSR/Node); it now returns `false`.
- `ColorPicker#setFromPosition('saturation', ...)` fired `onChange` twice (once with an intermediate color).
- TypeScript CommonJS consumers (`moduleResolution: node16`) could not `require()` the package types (`TS1471`); typings are now split per condition (`.d.ts` for `import`, `.d.cts` for `require`).
- Type errors in the picker props getters (`tsc --noEmit` failed).

### Added

- CSS Color 4 syntax: `rgb(1 2 3 / 50%)`, percentage alpha everywhere, decimal and signed numbers, hue units (`deg`, `rad`, `grad`, `turn`), unitless HSL/HSV/HWB percentages and the `none` keyword.
- `"./package.json"` export.

### Changed

- `generateShades()`, `generateTints()`, `generateTones()` and `generateScale()` are typed as returning `ColorClass[]` (they never contained `null`).
- Relative luminance uses the sRGB threshold `0.04045` (identical results for 8-bit channels).
- README rewritten to document the API that actually exists (`getContrast`, `getComplementary`, `generateShades`, `createColorPicker`, ...); the 1.0.x README referenced functions that were never exported. Bundle-size and browser-support claims corrected (~10 KB gzipped full build, ES2020).
- `tint()`, `shade()` and `tone()` take an amount of 0-100 (unchanged behavior); the docs that described 0-1 were corrected.

### Behavior changes you may notice

- `hexToRgb('#ff000080').a` is `0.502` (was `0.5`); `Color#toHex8()` of an opaque color ends in `ff`.
- Mixed comma/space separators (`rgb(255 0,0)`) are rejected; HSL/HSV/HWB strings now also accept unitless saturation/lightness.
- Invalid input to helper functions throws `Error('Invalid color: ...')` instead of a `TypeError`.
- Palette, tint/shade, blend-mode and gradient-parsing outputs differ where they were previously wrong (see Fixed).

## [1.0.1] - 2026-01-04

### Fixed

- Fixed TypeScript type errors in factory functions (`hsl`, `hsv`, `hwb`) by using proper `HslaColor`, `HsvaColor` types
- Fixed conversion function signatures to accept both base and alpha variants (`HslColor | HslaColor`, `HsvColor | HsvaColor`)
- Fixed GitHub Actions workflow to build library before website (workspace dependency resolution)

### Changed

- Website: Complete redesign of Home page with animated hero section and live demo
- Website: Added interactive Playground with tabs (Sliders, Harmonies, Contrast, Code)
- Website: Examples page now uses 2-column layout with interactive demos
- Website: Expanded Documentation with 12 comprehensive sections
- Website: Improved dark mode styling across all pages (better contrast and visibility)
- Website: Added JetBrains Mono font for code blocks
- Website: Enhanced color swatches with click-to-copy functionality
- CI: Added `src/**` and `package.json` to deploy workflow triggers

### Added

- Website: WCAG Contrast checker in Playground
- Website: Color harmonies visualization (Complementary, Triadic, Tetradic, Analogous)
- Website: Tailwind CSS palette generator demo
- Website: Gradient generation examples
- Website: Real-time color format conversion display

## [1.0.0] - 2026-01-03

### Added

- Core `Color` class with immutable color representation
- Color parsing from multiple formats (HEX, RGB, HSL, HSV, HWB, CMYK, named colors)
- Format conversion methods (`toHex`, `toRgb`, `toHsl`, `toHsv`, `toHwb`, `toCmyk`, `toName`)
- Color manipulation functions (`lighten`, `darken`, `saturate`, `desaturate`, `spin`, `invert`, `alpha`)
- Color mixing utilities (`mix`, `tint`, `shade`, `blend`)
- Color harmony generators (`complementary`, `analogous`, `triadic`, `tetradic`, `splitComplementary`, `monochromatic`)
- Palette generation (`shades`, `tints`, `tones`, `scale`, `tailwindPalette`)
- Accessibility utilities (`luminance`, `contrast`, `isReadable`, `mostReadable`)
- Headless color picker (`createPicker`) with position helpers
- Full TypeScript support with strict mode
- Tree-shakeable ESM exports
- Zero runtime dependencies

[Unreleased]: https://github.com/ersinkoc/colorkit/compare/v1.3.3...HEAD
[1.3.3]: https://github.com/ersinkoc/colorkit/compare/v1.3.2...v1.3.3
[1.3.2]: https://github.com/ersinkoc/colorkit/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/ersinkoc/colorkit/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/ersinkoc/colorkit/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/ersinkoc/colorkit/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/ersinkoc/colorkit/compare/v1.1.1...v1.2.0
[1.0.1]: https://github.com/ersinkoc/colorkit/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/ersinkoc/colorkit/releases/tag/v1.0.0
