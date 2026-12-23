// 5.92.4: meal times built from wake/bed/training (step 1) and learned from logged meals (step 2).
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ctx = { window: {}, S: { meals: {} }, console, dateKey, today: () => dateKey(new Date()),
  rhythm: () => ctx.S.rhythm58, setup596: () => ({ completed: true, draft: {} }),
  setupHTML596: () => '', setupFinish596: () => {}, render: () => {}, save: () => true };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'myday.js'), 'utf8'), ctx);
const M = ctx.window.myday5924;
const m = t => 60 * +t.slice(0, 2) + +t.slice(3, 5);
const ok = (s, wake = s && s[0]) => { const v = x => ((m(x) - m(wake) + 420) % 1440 + 1440) % 1440; return s.length === 6 && s.every((t, i) => !i || v(t) > v(s[i - 1])); };

// Step 1: derive
const a = M.derive('07:00', '22:00', '17:00', 60);
assert.deepStrictEqual([...a], ['07:30', '09:45', '12:00', '15:30', '19:00', '21:00']);
const early = M.derive('05:00', '21:00', '', 0);
assert.strictEqual(early[0], '05:30', 'breakfast 30 min after waking');
assert(ok(early, '05:00'));
const late = M.derive('10:00', '02:00', '', 0);
assert.strictEqual(late[0], '10:30'); assert(ok(late, '10:00')); assert.strictEqual(late[4], '23:00', 'dinner 3 h before a 2 AM bedtime');
const lunchLift = M.derive('07:00', '23:00', '12:30', 75);
assert.strictEqual(lunchLift[3], '14:00', 'snack placed right after a lunchtime workout');
const night = M.derive('18:00', '10:00', '', 0);
assert.strictEqual(night[0], '18:30'); assert.strictEqual(night[4], '07:00', 'night-shift dinner after midnight'); assert(ok(night, '18:00'));
// 7.24.0: training within 90 minutes of waking comes before breakfast.
const soon = (w, t) => t && m(t) >= m(w) && m(t) < m(w) + 90;
for (const w of ['04:30', '06:00', '08:15', '11:00']) for (const b of ['20:30', '22:00', '23:30', '01:00']) for (const t of ['', '06:00', '12:00', '18:30'])
  { const s = M.derive(w, b, t, 60); assert(s && ok(s, w) && (soon(w, t) ? m(s[0]) >= m(t) + 60 : s[0] === M.derive(w, b, '', 0)[0]), [w, b, t, s].join(' ')); }

// 7.24.0: picks are kept to the minute, and the other meals always stay in order around them.
let placed = 0;
for (const w of ['04:30', '07:00', '15:00']) for (const b of [15, 18]) {
  const at = (h) => { const x = (m(w) + Math.round(h * 60)) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
  const g = M.derive(w, at(b), '', 60);
  for (let i = 0; i < 6; i++) for (let j = i; j < 6; j++) for (let h = 0.2; h < 14; h += 1.1) for (const gap of [1.05, 3, 6]) {
    const own = { [i]: at(h) }; if (j > i) own[j] = at(h + gap * (j - i)); if (j > i && h + gap * (j - i) > 16) continue;
    const s = M.place(g, own, w); if (!s) continue; placed++;
    assert(ok([...s], w) && Object.keys(own).every(k => s[k] === own[k]), [w, JSON.stringify(own), s].join(' '));
  }
}
assert(placed > 800, 'most picks can be placed: ' + placed);

// Step 2: learning from logs
const day = k => { const d = new Date(); d.setDate(d.getDate() - k); return d; };
const at = (d, h, mi) => { const x = new Date(d); x.setHours(h, mi, 0, 0); return x.toISOString(); };
const reset = () => { ctx.S = { meals: {}, rhythm58: { starts: ['07:00', '10:00', '12:00', '15:00', '18:00', '21:00'], wake: '06:30', bed: '22:00' } }; vm.runInContext('S=globalThis.S', ctx); };
reset();
for (let k = 1; k <= 4; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ rhythmSlot: 0, time: at(d, 9, 30) }, { rhythmSlot: 2, time: at(d, 12, 10) }]; }
assert.strictEqual(M.suggestion(), null, 'needs at least 5 days');
for (let k = 5; k <= 8; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ rhythmSlot: 0, time: at(d, 9, 25) }, { rhythmSlot: 2, time: at(d, 12, 0) }]; }
let s = M.suggestion();
assert(s && s.slot === 0 && s.starts[0] === '09:30', JSON.stringify(s));
assert(ok(s.starts, '06:30') && m(s.starts[1]) - m(s.starts[0]) >= 60, 'snack kept an hour after the moved breakfast');

// Breakfast eaten after the window ended (logged as morning snack) still counts as breakfast.
reset();
for (let k = 1; k <= 6; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ rhythmSlot: 1, time: at(d, 10, 45) }, { rhythmSlot: 4, time: at(d, 18, 15) }]; }
s = M.suggestion();
assert(s && s.slot === 0 && s.starts[0] === '10:45', JSON.stringify(s));
assert.strictEqual(s.starts[2], '13:45', 'lunch moves back to leave room'); assert(ok(s.starts, '06:30'));

// Logging everything in one go at night, or logging past meals later, teaches nothing.
reset();
for (let k = 1; k <= 8; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ rhythmSlot: 5, time: at(d, 22, 30) }, { rhythmSlot: 5, time: at(d, 22, 31) }]; }
assert.strictEqual(M.suggestion(), null, 'single burst of logging ignored');
reset();
for (let k = 1; k <= 8; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ rhythmSlot: 0, retro5924: 1, time: at(d, 13, 0) }, { rhythmSlot: 2, time: at(d, 12, 0) }, { rhythmSlot: 4, retro5924: 1, time: at(d, 22, 0) }]; }
assert.strictEqual(M.suggestion(), null, 'meals logged for a past window ignored');
reset();
for (let k = 1; k <= 8; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ planSlot: dateKey(d) + '|Breakfast', time: at(d, 7, 10) }, { planSlot: dateKey(d) + '|Lunch', time: at(d, 12, 5) }]; }
assert.strictEqual(M.suggestion(), null, 'eating on plan: no suggestion');

// Keep snoozes that meal for 30 days.
reset();
for (let k = 1; k <= 8; k++) { const d = day(k); ctx.S.meals[dateKey(d)] = [{ rhythmSlot: 0, time: at(d, 9, 30) }, { rhythmSlot: 2, time: at(d, 12, 0) }]; }
M.keep(0);
assert.strictEqual(M.suggestion(), null, 'snoozed');

// Wiring: retro flag set when logging a past window; module loaded and cached.
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
assert(app.includes('null!=slot58&&slot58!==current58()&&(t.retro5924=1)'));
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const v = (s, f) => +((s.match(new RegExp(f.replace(/\./g, '\\.') + '\\?v=(\\d+)')) || [])[1] || 0);
assert(v(idx, 'myday.js') >= 5924 && v(idx, 'myday.js') === v(sw, 'myday.js'), 'myday.js loaded and cached');
assert(idx.indexOf('myday.js') > idx.indexOf('music.js'), 'myday.js loads last so its wrappers are outermost');
console.log('myday-5924: ok');
