// CommonJS consumers get the same behavior as ESM consumers.
const assert = require('node:assert/strict');
const ck = require('@oxog/colorkit');
const core = require('@oxog/colorkit/core');
const pkg = require('@oxog/colorkit/package.json');

assert.equal(typeof pkg.version, 'string');
assert.equal(ck.color('rgb(1 2 3 / 50%)').toHex8(), '#01020380');
assert.equal(ck.color('#ff0000').mix('#0000ff').toHex(), '#800080');
assert.equal(ck.getContrast('#000', '#fff'), 21);
assert.equal(ck.color('constructor'), null);
assert.throws(() => ck.getContrast('bogus', '#fff'), /Invalid color: bogus/);
assert.equal(core.hex('#00ff00').toHex(), '#00ff00');

// Hostile input is parsed in linear time
const start = performance.now();
assert.equal(ck.color('rgb(1' + ' '.repeat(200000) + 'x'), null);
assert.ok(performance.now() - start < 500, 'long input parsed quickly');

console.log('CJS smoke ok');
