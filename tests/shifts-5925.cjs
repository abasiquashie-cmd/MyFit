// 5.92.5: personal clock, days that run past midnight, and schedules that change by day.
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const base0 = () => ({ starts: ['07:30', '09:45', '12:00', '15:30', '19:00', '21:00'], wake: '07:00', bed: '22:00', review: '21:00', work: '17:00', commit: {} });
const ctx = { window: {}, console, dateKey, S: { meals: {}, rhythm58: base0() }, setup596: () => ({ completed: true, draft: {} }),
  setupHTML596: () => '', setupFinish596: () => {}, render: () => {}, save: () => true };
ctx.rhythm = () => ctx.S.rhythm58;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'myday.js'), 'utf8'), ctx);
const M = ctx.window.myday5925, hm = t => 60 * +t.slice(0, 2) + +t.slice(3, 5);
const at = (y, mo, d, h, mi) => new Date(y, mo - 1, d, h, mi);

// Personal clock: identical for a 7:00 riser, shifted for everyone else.
assert.strictEqual(M.v(hm('10:15'), '07:00'), hm('10:15'));
assert.strictEqual(M.v(hm('17:00'), '16:00'), hm('08:00'), 'an hour after a 4 PM wake-up is "morning"');
assert.strictEqual(M.v(hm('02:00'), '16:00'), hm('17:00'), '2 AM on a night shift is late afternoon of their day');
assert(M.v(hm('05:00'), '16:00') > M.v(hm('23:00'), '16:00'), 'meals keep their order through midnight');

// Day boundary: midnight unless bedtime is after midnight.
ctx.S.rhythm58 = base0();
assert.strictEqual(M.logicalDayAt(at(2026, 12, 18, 0, 30)), '2026-12-18', 'regular sleepers: day ends at midnight');
Object.assign(ctx.S.rhythm58, { wake: '16:00', bed: '08:00' });
assert.strictEqual(M.logicalDayAt(at(2026, 12, 18, 4, 0)), '2026-12-17', '4 AM on a night shift belongs to the shift that started yesterday');
assert.strictEqual(M.logicalDayAt(at(2026, 12, 18, 8, 30)), '2026-12-17', 'the shift day runs until an hour past an 8 AM bedtime');
assert.strictEqual(M.logicalDayAt(at(2026, 12, 18, 9, 30)), '2026-12-18', 'then the next day starts');
Object.assign(ctx.S.rhythm58, { wake: '09:00', bed: '01:00' });
assert.strictEqual(M.logicalDayAt(at(2026, 12, 18, 0, 45)), '2026-12-17', 'a late snack before a 1 AM bedtime counts for that day');
assert.strictEqual(M.logicalDayAt(at(2026, 12, 18, 6, 0)), '2026-12-18');

// Personal clock for moments: asleep before waking reads early hours; late evening stays evening.
ctx.S.rhythm58 = Object.assign(base0(), { wake: '16:00', bed: '08:00' });
assert.strictEqual(M.at(at(2026, 12, 18, 17, 0)), hm('08:00'));
assert.strictEqual(M.at(at(2026, 12, 19, 3, 0)), hm('18:00'), '3 AM mid-shift');
assert(M.at(at(2026, 12, 18, 11, 0)) < hm('07:00'), 'asleep before a 4 PM wake-up reads early hours');
ctx.S.rhythm58 = Object.assign(base0(), { wake: '06:00', bed: '22:00' });
assert(M.at(at(2026, 12, 18, 23, 30)) >= hm('23:00'), 'an early riser up late is still in the evening');
ctx.S.rhythm58 = base0();
assert.strictEqual(M.at(at(2026, 12, 18, 13, 45)), hm('13:45'), 'a 7:00 riser: the real clock');

// Schedules: weekly pattern, today override, and swapping the active one into S.rhythm58.
const night = { name: 'Night shift', wake: '15:00', bed: '07:30', work: '16:30', review: '06:30', starts: M.derive('15:00', '07:30', '16:30', 60) };
ctx.S.rhythm58 = Object.assign(base0(), { sched5925: { active: 'usual', list: { usual: { name: 'Usual' }, night }, week: Array(7).fill('night'), override: {} } });
let r = ctx.rhythm();
assert.strictEqual(r.sched5925.active, 'night'); assert.strictEqual(r.wake, '15:00', 'night shift swapped in');
assert.strictEqual(r.sched5925.list.usual.wake, '07:00', 'usual hours kept aside');
r.sched5925.override[M.logicalDay()] = 'usual'; r.sched5925.override[dateKey(new Date())] = 'usual';
r = ctx.rhythm();
assert.strictEqual(r.wake, '07:00', 'picking a schedule for today wins over the week');
assert.strictEqual(r.starts[0], '07:30');
assert.strictEqual(r.sched5925.list.night.starts[4], night.starts[4], 'night schedule kept intact while away');
r.sched5925.override = {}; r = ctx.rhythm();
assert.strictEqual(r.wake, '15:00', 'and back again');
assert.strictEqual(night.starts[0], '15:30');
assert(hm(night.starts[4]) < hm('07:30'), 'night-shift dinner lands after midnight, before bed');

// App wiring: today(), weekday, clock helpers and reminders.
const app = fs.readFileSync(path.join(root, 'app.0e88dd83c2.js'), 'utf8');
assert(app.includes('today=()=>window.logicalDay5925?.()||dateKey(new Date)'));
assert(!app.includes('((new Date).getDay()+6)%7'), 'weekday follows the logical day');
assert(app.includes('function minute58(e){return v5925(hm5925(e))}') && app.includes('function now58(){let e=new Date;return window.myday5925?window.myday5925.now()'));
assert(app.includes('function nowMinutes514(){return now58()}'));
assert(app.includes('clock522=()=>now58()/60') && app.includes('now58()<720&&coachPrefs().voice') && app.includes('Math.floor(now58()/60)'));
assert(!app.includes('{kind:"meal",t:"13:00"},{kind:"meal",t:"18:30"}'), 'meal reminders follow lunch and dinner');
assert(app.includes('n=e=>validTime58(e)?hm5925(e):null'), 'reminders are scheduled on the real clock');
assert(/function hrs\(\)\{return typeof now58==='function'/.test(fs.readFileSync(path.join(root, 'features.b30b9eaf5b.js'), 'utf8')), 'morning/bedtime stretch follows the personal clock');
assert(fs.readFileSync(path.join(root, 'coach-audio.982e95b688.js'), 'utf8').includes("const hour=typeof now58==='function'?Math.floor(now58()/60)"));
assert(fs.readFileSync(path.join(root, 'layout-ui.c88480e6e3.js'), 'utf8').includes('items.sort((x, y) => vk(x.t) - vk(y.t))'));
assert(fs.readFileSync(path.join(root, 'coach-sync.5630.js'), 'utf8').includes('const diff=((time-t+720)%1440+1440)%1440-720'));
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
for (const f of ['app.0e88dd83c2.js', 'myday.js', 'features.b30b9eaf5b.js', 'layout-ui.c88480e6e3.js', 'coach-audio.982e95b688.js', 'coach-sync.5630.js']) {
  const v = s => +((s.match(new RegExp(f.replace(/\./g, '\\.') + '\\?v=(\\d+)')) || [])[1] || 0);
  assert(v(idx) >= 5925 && v(idx) === v(sw), f + ' version bumped');
}
console.log('shifts-5925: ok');

// Walk two weeks hour by hour through a mixed week: the day never goes backwards or skips.
{
  const mk = (w, b) => ({ wake: w, bed: b, work: '17:00', review: '21:00', starts: M.derive(w, b, '17:00', 60) });
  ctx.S.rhythm58 = Object.assign(base0(), { sched5925: { active: 'usual', list: { usual: { name: 'Usual' }, night: Object.assign({ name: 'Night shift' }, mk('15:00', '07:30')), off: Object.assign({ name: 'Days off' }, mk('09:30', '01:30')) },
    week: ['usual', 'night', 'night', 'night', 'off', 'off', 'usual'], override: {} } });
  let prev = null, seen = new Set();
  for (let h = 0; h < 24 * 14; h++) {
    const d = new Date(2026, 11, 7, 0, 30); d.setHours(d.getHours() + h);
    const L = M.logicalDayAt(d);
    if (prev) {
      assert(L >= prev, 'day went backwards at ' + d);
      if (L !== prev) { const n = new Date(prev + 'T12:00:00'); n.setDate(n.getDate() + 1); assert.strictEqual(L, dateKey(n), 'skipped a day at ' + d); }
    }
    const v = M.at(d); assert(v >= 0 && v < 1440);
    prev = L; seen.add(L);
  }
  assert(seen.size >= 13);
}
console.log('shifts-5925 walk: ok');
