// 5.92.6: reminder quiet hours follow bedtime and wake-up; the offline worker picks the right
// reminder around midnight and treats a night shift's day as current after midnight.
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const grab = (src, name) => { const i = src.indexOf('function ' + name + '('); let d = 0; for (let k = src.indexOf('{', i); k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) return src.slice(i, k + 1); } };
const ctx = {}; vm.createContext(ctx); vm.runInContext(grab(sw, 'pickKind'), ctx);
const utc = (h, m) => new Date(Date.UTC(2026, 11, 18, h, m));
// tz 0 so the reminder clock is UTC here.
assert.strictEqual(ctx.pickKind({ tz: 0, sched: [{ kind: 'meal', t: '23:50' }] }, utc(0, 10)), 'meal', '20 minutes apart across midnight');
assert.strictEqual(ctx.pickKind({ tz: 0, sched: [{ kind: 'checkin', t: '00:10' }, { kind: 'meal', t: '12:00' }] }, utc(23, 55)), 'checkin');
assert.strictEqual(ctx.pickKind({ tz: 0, sched: [{ kind: 'meal', t: '12:00' }] }, utc(18, 0)), null);
assert(/st\.date === cal \|\| st\.cal === cal/.test(sw), 'a night shift counts as today after midnight');

const app = fs.readFileSync(path.join(root, 'app.0e88dd83c2.js'), 'utf8');
assert(app.includes('const l=(window.quiet5926?window.quiet5926(e):[e.quietFrom,e.quietTo]).map(n);'), 'schedule uses quiet5926');
assert(app.includes('/^quiet/.test(e)&&(pushPrefs527().quietEdited5926=1)'), 'editing quiet hours marks them as your own');
assert(app.includes('stateWrite527({date:e,cal:dateKey(new Date),'), 'calendar date saved for the offline worker');

// quiet5926 itself
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const c2 = { window: {}, console, dateKey, S: { meals: {}, rhythm58: { wake: '07:00', bed: '22:00', starts: ['07:30', '09:45', '12:00', '15:30', '19:00', '21:00'] } }, setup596: () => ({ completed: true, draft: {} }), setupHTML596: () => '', setupFinish596: () => {}, render: () => {}, save: () => true };
c2.rhythm = () => c2.S.rhythm58;
vm.createContext(c2); vm.runInContext(fs.readFileSync(path.join(root, 'myday.js'), 'utf8'), c2);
const q = p => [...c2.window.quiet5926(p)];
assert.deepStrictEqual(q({ quietFrom: '21:30', quietTo: '07:00' }), ['21:30', '07:00']);
c2.S.rhythm58.wake = '15:00'; c2.S.rhythm58.bed = '07:30';
assert.deepStrictEqual(q({ quietFrom: '21:30', quietTo: '07:00' }), ['07:00', '15:00'], 'night shift: quiet while asleep');
assert.deepStrictEqual(q({ quietFrom: '23:00', quietTo: '06:00' }), ['23:00', '06:00'], 'quiet hours set before this update are kept');
assert.deepStrictEqual(q({ quietFrom: '21:30', quietTo: '07:00', quietEdited5926: 1 }), ['21:30', '07:00'], 'chosen on purpose, even if they match the old default');

const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const f of ['app.0e88dd83c2.js', 'myday.js']) {
  const v = s => +((s.match(new RegExp(f.replace(/\./g, '\\.') + '\\?v=(\\d+)')) || [])[1] || 0);
  assert(v(idx) >= 5926 && v(idx) === v(sw), f + ' version bumped');
}
console.log('quiet-5926: ok');
