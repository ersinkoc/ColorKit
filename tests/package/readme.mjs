// Runs the README examples against the installed package (ESM).
import assert from 'node:assert/strict';
import {
  color, rgb, hsl, hex, mix, tint, shade, tone, blend,
  getContrast, getLuminance, isReadable, getReadableColor,
  getComplementary, getAnalogous, getTriadic, getTetradic, getSplitComplementary, getMonochromatic,
  generateShades, generateTints, generateTones, generateScale, generateTailwindPalette,
  createColorPicker,
} from '@oxog/colorkit';
import * as core from '@oxog/colorkit/core';

const hexes = list => list.map(c => c.toHex());

// Quick Start
const red = color('#ff0000');
assert.deepEqual(red.toRgb(), { r: 255, g: 0, b: 0, a: 1 });
assert.deepEqual(red.toHsl(), { h: 0, s: 100, l: 50, a: 1 });
assert.equal(red.toHex(), '#ff0000');
assert.equal(red.lighten(20).toHex(), '#ff6666');
assert.equal(red.darken(20).toHex(), '#990000');
assert.equal(red.saturate(10).toHex(), '#ff0000');
assert.equal(red.desaturate(10).toHex(), '#f20d0d');
assert.equal(red.invert().toHex(), '#00ffff');
assert.equal(mix(red, color('#0000ff'), 0.5).toHex(), '#800080');
assert.equal(red.mix('#0000ff').toHex(), '#800080');
assert.equal(getContrast(red, '#ffffff').toFixed(3), '3.998');
assert.deepEqual(hexes(getComplementary(red)), ['#00ffff']);

// Color creation
for (const input of ['#ff0000', 'rgb(255, 0, 0)', 'hsl(0, 100%, 50%)', 'red', { r: 255, g: 0, b: 0 }]) {
  assert.equal(color(input).toHex(), '#ff0000', String(input));
}
assert.deepEqual(color('#f008').toRgb(), { r: 255, g: 0, b: 0, a: 0.533 });
assert.equal(color('rgb(255 0 0 / 50%)').alpha(), 0.5);
assert.equal(color('hsl(0.5turn 100% 50%)').toHex(), '#00ffff');
assert.equal(color('nope'), null);
assert.equal(rgb(255, 0, 0).toHex(), '#ff0000');
assert.equal(hsl(0, 100, 50).toHex(), '#ff0000');
assert.equal(hex('#ff0000').toHex(), '#ff0000');
assert.throws(() => hex('#zz0000'));
assert.equal(color('rgb(300, -5, 0)').toHex(), '#ff0000');
assert.equal(color('hsl(-120, 100%, 50%)').toHex(), '#0000ff');

// Format conversion
const c = color('#ff6b6b');
assert.equal(c.toHex(), '#ff6b6b');
assert.equal(c.toHex8(), '#ff6b6bff');
assert.deepEqual(c.toRgb(), { r: 255, g: 107, b: 107, a: 1 });
assert.equal(c.toRgbString(), 'rgb(255, 107, 107)');
assert.deepEqual(c.toHsl(), { h: 0, s: 100, l: 71, a: 1 });
assert.equal(c.toHslString(), 'hsl(0, 100%, 71%)');
assert.deepEqual(c.toHsv(), { h: 0, s: 58, v: 100, a: 1 });
assert.deepEqual(c.toHwb(), { h: 0, w: 42, b: 0, a: 1 });
assert.deepEqual(c.toCmyk(), { c: 0, m: 58, y: 58, k: 0, a: 1 });
assert.equal(c.toName(), null);
assert.equal(c.lighten(0).toHex(), c.toHex());

// Manipulation
const base = color('#3498db');
assert.equal(base.lighten(20).toHex(), '#8bc4ea');
assert.equal(base.darken(20).toHex(), '#196090');
assert.equal(base.saturate(20).toHex(), '#1c9df3');
assert.equal(base.desaturate(20).toHex(), '#4c93c3');
assert.equal(base.spin(180).toHex(), '#db7734');
assert.equal(base.invert().toHex(), '#cb6724');
assert.equal(base.setAlpha(0.5).alpha(), 0.5);

// Mixing
const blue = color('#0000ff');
assert.equal(mix(red, blue, 0.5).toHex(), '#800080');
assert.equal(tint(red, 50).toHex(), '#ff8080');
assert.equal(shade(red, 50).toHex(), '#800000');
assert.equal(tone(red, 50).toHex(), '#c04040');
assert.equal(blend(red, blue, 'multiply').toHex(), '#000000');

// Harmonies
assert.equal(getComplementary(base).length, 1);
assert.deepEqual(hexes(getAnalogous(base)), ['#34dbca', '#3498db', '#3445db']);
assert.deepEqual(hexes(getTriadic(base)), ['#3498db', '#db3498', '#98db34']);
assert.equal(getTetradic(base).length, 4);
assert.deepEqual(hexes(getSplitComplementary(base)), ['#3498db', '#db3445', '#dbca34']);
assert.equal(getMonochromatic(base, 4).length, 4);

// Palettes
const shades = hexes(generateShades(base, 5));
assert.equal(shades.length, 5);
assert.equal(shades[0], '#3498db');
assert.equal(shades[4], '#000000');
const tints = hexes(generateTints(base, 5));
assert.equal(tints[4], '#ffffff');
assert.equal(generateTones(base, 5).length, 5);
assert.deepEqual(hexes(generateScale('#ff0000', '#0000ff', 5)), ['#ff0000', '#bf0040', '#800080', '#4000bf', '#0000ff']);
const tw = generateTailwindPalette(base);
assert.deepEqual(Object.keys(tw).map(Number), [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]);
assert.equal(tw[50], '#ebf5fb');
assert.equal(tw[500], '#3498db');
assert.equal(tw[950], '#0d2637');

// Accessibility
assert.equal(getLuminance('#000000'), 0);
assert.equal(getContrast('#000000', '#ffffff'), 21);
assert.equal(isReadable('#000000', '#ffffff'), true);
assert.equal(isReadable('#777777', '#ffffff'), false);
assert.equal(isReadable('#777777', '#ffffff', 'AA', 'large'), true);
assert.equal(isReadable('#000000', '#ffffff', 'AAA'), true);
assert.equal(getReadableColor('#3498db').toHex(), '#000000');

// Picker
const seen = [];
const picker = createColorPicker({ value: '#ff0000', onChange: col => seen.push(col.toHex()) });
assert.equal(picker.getValue().toHex(), '#ff0000');
assert.equal(picker.getState().hue, 0);
picker.setValue('#00ff00');
picker.setHue(180);
picker.setSaturation(50);
picker.setBrightness(80);
picker.setAlpha(0.5);
picker.setFromPosition('saturation', { x: 0.5, y: 0.2 });
picker.setFromPosition('hue', { x: 0.25, y: 0 });
picker.setFromPosition('alpha', { x: 0.8, y: 0 });
assert.equal(seen.length, 8);
const events = [];
const off = picker.on('change', col => events.push(col));
picker.setHue(10);
off();
picker.setHue(20);
assert.equal(events.length, 1);
picker.destroy();

// Core entry
assert.equal(core.hex('#f80').toHex(), '#ff8800');
assert.equal(core.rgb(1, 2, 3).toHex8(), '#010203ff');
assert.equal(core.parseHex('nope'), null);
assert.equal(new core.Color(255, 0, 0).toString(), 'rgb(255, 0, 0)');

console.log('README examples ok');
