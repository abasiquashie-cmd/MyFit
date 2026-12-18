// 5.92.3: breakfast defaults to 7:00 AM (wake time), not 5:00 AM. Untouched old schedules move; edited ones stay.
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.0e88dd83c2.js'), 'utf8');
const m = app.match(/const rhythmDefaults=(\[[^\]]*\])/);
assert(m, 'rhythmDefaults');
const i = app.indexOf('function rhythm(){'), j = app.indexOf('function minute58', i);
const ctx = { S: {} };
vm.createContext(ctx);
vm.runInContext('const rhythmDefaults=' + m[1] + ';' + app.slice(i, j), ctx);

assert.strictEqual(ctx.rhythm().starts[0], '07:00', 'new users get 7:00 breakfast');
assert(ctx.rhythm().starts[0] >= ctx.rhythm().wake, 'breakfast is not before wake-up');

ctx.S = { rhythm58: { starts: ['05:00', '10:00', '11:00', '14:00', '17:00', '21:00'], wake: '07:00', work: '17:00', commit: {} } };
vm.runInContext('S=globalThis.S', ctx);
assert.strictEqual(ctx.rhythm().starts[0], '07:00', 'untouched old default moves to 7:00');

for (const [starts, wake] of [[['05:00', '10:00', '12:00', '15:00', '18:00', '21:00'], '07:00'], [['05:00', '10:00', '11:00', '14:00', '17:00', '21:00'], '04:30']]) {
  ctx.S = { rhythm58: { starts: [...starts], wake } };
  vm.runInContext('S=globalThis.S', ctx);
  assert.strictEqual(ctx.rhythm().starts[0], '05:00', 'a schedule the user edited keeps 5:00');
}

const sync = fs.readFileSync(path.join(root, 'coach-sync.5630.js'), 'utf8');
assert(!sync.includes("'05:00'"), 'coach sync fallback updated');
assert(/typeof rhythm==='function' \? rhythm\(\)/.test(sync), 'coach sync reads the migrated schedule');
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
for (const f of ['app.0e88dd83c2.js', 'coach-sync.5630.js']) {
  const v = s => +((s.match(new RegExp(f.replace(/\./g, '\\.') + '\\?v=(\\d+)')) || [])[1] || 0);
  assert(v(idx) >= 5923 && v(idx) === v(sw), f + ' version bumped');
}
console.log('breakfast-default-5923: ok');
