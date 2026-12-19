// 5.92.7: workouts move off days whose schedule says so (#2), and learning spots meals eaten early (#3).
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const TPL = { 3: ['full', 'mobility', 'full', 'rest', 'full', 'mobility', 'rest'], 4: ['lower', 'upper', 'mobility', 'posterior', 'upper', 'mobility', 'rest'], 5: ['lower', 'push', 'mobility', 'pull', 'posterior', 'full', 'rest'] };
const base0 = () => ({ starts: ['07:30', '09:45', '12:00', '15:30', '19:00', '21:00'], wake: '07:00', bed: '22:00', review: '21:00', work: '17:00', commit: {} });
const ctx = { window: {}, console, dateKey, S: { meals: {}, profile: { days: 5 }, rhythm58: base0() },
  setup596: () => ({ completed: true, draft: {} }), setupHTML596: () => '', setupFinish596: () => {}, render: () => {}, save: () => true };
ctx.rhythm = () => ctx.S.rhythm58;
vm.createContext(ctx);
vm.runInContext('function schedule(){return TPL[S.profile.days]||TPL[3]}', Object.assign(ctx, { TPL }));
vm.runInContext(fs.readFileSync(path.join(root, 'myday.js'), 'utf8'), ctx);
const M = ctx.window.myday5925;
const HEAVY = k => k !== 'rest' && k !== 'mobility';
const count = a => a.filter(HEAVY).length;

// No schedules: the plan is untouched.
assert.deepStrictEqual([...ctx.schedule()], TPL[5]);

// A week of nights on Tue, Wed, Thu set to move workouts.
const night = { name: 'Night shift', wake: '15:00', bed: '07:30', work: '16:30', review: '06:30', train5927: 'move', starts: M.derive('15:00', '07:30', '16:30', 60) };
const week = ['usual', 'night', 'night', 'night', 'usual', 'usual', 'usual'];
const setWeek = (w, n = night) => { ctx.S.rhythm58 = Object.assign(base0(), { sched5925: { active: 'usual', list: { usual: { name: 'Usual' }, night: n }, week: w, override: {} } }); ctx.rhythm(); };
for (const days of [3, 4, 5]) {
  ctx.S.profile.days = days; setWeek(week);
  const out = [...ctx.schedule()], tpl = TPL[days];
  [1, 2, 3].forEach(i => assert(!HEAVY(out[i]), `${days}d: no workout on night ${i}: ${out}`));
  // Sessions are moved, not invented: every session comes from the plan, and none is lost while a free day exists.
  const left = tpl.filter(HEAVY); out.filter(HEAVY).forEach(k => { const j = left.indexOf(k); assert(j >= 0, `${days}d: ${k} came from the plan`); left.splice(j, 1); });
  const blk = [false, true, true, true, false, false, false];
  const room = tpl.filter((k, i) => !blk[i] && !HEAVY(k)).length, moving = tpl.filter((k, i) => blk[i] && HEAVY(k)).length;
  assert.strictEqual(count(out), count(tpl) - Math.max(0, moving - room), `${days}d: sessions kept while free days exist (${tpl} -> ${out})`);
}
// 4 days with nights Tue–Thu: upper goes to Sunday's rest day, posterior to Saturday's mobility day.
ctx.S.profile.days = 4; setWeek(week);
assert.deepStrictEqual([...ctx.schedule()], ['lower', 'rest', 'mobility', 'mobility', 'upper', 'posterior', 'upper']);

// 5.92.9: turned on mid-week. Days before the change keep their plan; nothing moves onto them.
{
  ctx.S.profile.days = 4; setWeek(week);
  const t = M.logicalDay(), d = new Date(t + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const day = i => { const x = new Date(d); x.setDate(d.getDate() + i); return dateKey(x); };
  ctx.S.rhythm58.sched5925.since5929 = day(2); // changed on Wednesday
  const out = [...ctx.schedule()];
  assert.deepStrictEqual(out.slice(0, 2), TPL[4].slice(0, 2), 'Monday and Tuesday keep their plan: ' + out);
  assert(!HEAVY(out[2]) && !HEAVY(out[3]), 'Wednesday and Thursday nights have no workout: ' + out);
  out.forEach((k, i) => { if (i < 2) return; if (HEAVY(k) && !HEAVY(TPL[4][i])) assert(i >= 2, 'moved only onto days from Wednesday on'); });
  assert.strictEqual(count(out), count(TPL[4]), 'room left from Wednesday on, so nothing is lost: ' + out);
  ctx.S.rhythm58.sched5925.since5929 = '2000-01-01'; // a change in an earlier week: the whole week moves as usual
  assert.deepStrictEqual([...ctx.schedule()], ['lower', 'rest', 'mobility', 'mobility', 'upper', 'posterior', 'upper']);
  delete ctx.S.rhythm58.sched5925.since5929;
}

// Switching from nights back to usual hours must not carry "move workouts" over to usual days.
ctx.S.profile.days = 5; setWeek(Array(7).fill('night')); ctx.rhythm();
ctx.S.rhythm58.sched5925.week = Array(7).fill('usual'); ctx.rhythm();
assert.strictEqual(ctx.S.rhythm58.sched5925.active, 'usual');
assert.strictEqual(ctx.S.rhythm58.train5927, undefined, 'usual hours train as usual after a night shift');
assert.strictEqual(ctx.S.rhythm58.sched5925.list.night.train5927, 'move', 'night keeps its setting');
assert.deepStrictEqual([...ctx.schedule()], TPL[5]);

// Train as usual (no train5927): nights keep their sessions.
ctx.S.profile.days = 5; setWeek(week, Object.assign({}, night, { train5927: undefined }));
assert.deepStrictEqual([...ctx.schedule()], TPL[5], 'train as usual');

// Nights every day: nothing free to move to, so those sessions become rest.
setWeek(Array(7).fill('night'));
assert.strictEqual(count([...ctx.schedule()]), 0, 'no workouts when every day is a night shift');

// Learning: meals eaten earlier than planned.
const day = k => { const d = new Date(); d.setDate(d.getDate() - k); return d; };
const at = (d, h, mi) => { const x = new Date(d); x.setHours(h, mi, 0, 0); return x.toISOString(); };
const reset = () => { ctx.S = { meals: {}, profile: { days: 5 }, rhythm58: { starts: ['07:00', '10:00', '12:30', '15:00', '19:00', '21:00'], wake: '06:30', bed: '22:30' } }; vm.runInContext('S=globalThis.S', ctx); };
// Lunch eaten at 11:15, which falls in the morning-snack window.
reset();
for (let k = 1; k <= 6; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ rhythmSlot: 0, time: at(d, 7, 5) }, { rhythmSlot: 1, time: at(d, 11, 15) }, { rhythmSlot: 4, time: at(d, 19, 10) }]; }
let s = M.suggestion();
assert(s && s.slot === 2 && s.starts[2] === '11:15', 'early lunch: ' + JSON.stringify(s));
// Dinner eaten at 17:30, in the afternoon-snack window.
reset();
for (let k = 1; k <= 6; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ rhythmSlot: 0, time: at(d, 7, 0) }, { rhythmSlot: 2, time: at(d, 12, 35) }, { rhythmSlot: 3, time: at(d, 17, 30) }]; }
s = M.suggestion();
assert(s && s.slot === 4 && s.starts[4] === '17:30', 'early dinner: ' + JSON.stringify(s));
// A real snack between logged meals stays a snack.
reset();
for (let k = 1; k <= 8; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ rhythmSlot: 0, time: at(d, 7, 0) }, { rhythmSlot: 1, time: at(d, 10, 0) }, { rhythmSlot: 2, time: at(d, 12, 30) }, { rhythmSlot: 3, time: at(d, 15, 30) }, { rhythmSlot: 4, time: at(d, 19, 0) }]; }
assert.strictEqual(M.suggestion(), null, 'snacks between meals teach nothing');
// Too early to fit (within 2 h of breakfast) is not offered.
reset();
for (let k = 1; k <= 6; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ rhythmSlot: 0, time: at(d, 8, 30) }, { rhythmSlot: 1, time: at(d, 10, 0) }]; }
s = M.suggestion();
assert(!s || s.slot !== 2, 'lunch is not moved to within 2 h of breakfast');

// Wiring.
const my = fs.readFileSync(path.join(root, 'myday.js'), 'utf8');
assert(my.includes("'train5927'") && my.includes('Move workouts to other days'));
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const v = (s, f) => +((s.match(new RegExp(f.replace(/\./g, '\\.') + '\\?v=(\\d+)')) || [])[1] || 0);
assert(v(idx, 'myday.js') >= 5929 && v(idx, 'myday.js') === v(sw, 'myday.js'), 'myday version bumped');
console.log('train-early-5927: ok');
