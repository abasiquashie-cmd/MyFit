// 5.92.2: height is entered and shown in feet and inches; stored in cm so calorie maths is unchanged.
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.0e88dd83c2.js'), 'utf8');

assert(!app.includes('Height (cm)'), 'no cm height label left');
assert(!/height\)?\}? cm/.test(app), 'no height shown in cm');
const grab = name => { const i = app.indexOf('function ' + name + '('); assert(i >= 0, name); let d = 0, j = app.indexOf('{', i); for (let k = j; k < app.length; k++) { if (app[k] === '{') d++; else if (app[k] === '}' && --d === 0) return app.slice(i, k + 1); } };
const ctx = { esc: s => String(s), window: {} };
vm.createContext(ctx);
vm.runInContext(grab('ftIn5922') + grab('heightIn5922'), ctx);

assert.strictEqual(ctx.ftIn5922(182.88), '6′0″');
assert.strictEqual(ctx.ftIn5922(178), '5′10″');
assert.strictEqual(ctx.ftIn5922(175.3), '5′9″');
assert.strictEqual(ctx.ftIn5922(''), '');
const html = ctx.heightIn5922(178, 'height');
assert(/data-ft value="5"/.test(html) && /data-in value="10"/.test(html), 'prefills 5 ft 10 in');
assert(/type="hidden" id="height" value="178"/.test(html), 'keeps stored cm untouched until edited');
assert(/data-ft value=""/.test(ctx.heightIn5922('', '', 'setup')), 'blank stays blank');

// heightSync: feet and inches convert to cm, which the existing 120-230 cm checks use.
vm.runInContext(grab('heightSync5922'), ctx);
const sync = (ft, inch) => {
  const saved = {}; const hidden = { value: '' };
  const box = { dataset: { save: 'setup' }, querySelector: q => q === '[data-ft]' ? { value: ft } : q === '[data-in]' ? { value: inch } : hidden };
  ctx.setupField596 = (k, v) => { saved[k] = v; };
  ctx.heightSync5922({ closest: () => box });
  assert.strictEqual(hidden.value, saved.height);
  return saved.height;
};
assert.strictEqual(sync('6', '0'), '182.9');
assert.strictEqual(sync('6', ''), '182.9', 'inches can be left blank');
assert.strictEqual(sync('5', '10'), '177.8');
assert.strictEqual(sync('', ''), '');
assert.strictEqual(sync('5', '14'), '0', 'bad inches fail validation');

const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const v = s => +((s.match(/app\.0e88dd83c2\.js\?v=(\d+)/) || [])[1] || 0);
assert(v(idx) >= 5922 && v(idx) === v(sw), 'app version bumped in page and cache');
console.log('height-imperial-5922: ok');
