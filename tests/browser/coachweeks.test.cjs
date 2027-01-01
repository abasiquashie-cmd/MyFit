// 7.59.0 Two weeks with three coaches: true, never the same kind of remark twice in a week; and the words fit in every look.
const { run } = require('./helpers.cjs');
run('coachweeks', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await page.setViewportSize({ width: 412, height: 830 });
  const user = async (coach, o = {}) => { if (page.url() !== 'about:blank') await t.reset(); await t.at('2026-11-23T07:00:00'); await t.user(Object.assign({ coach, name: 'Sam', days: 4, time: '17:30', level680: 'some', goal: 'bulk' }, o)); };
  /* six weeks of logs up to `end`: weights go up 5 lb a week, one missed day, protein short on the days given */
  const seed = (end, o = {}) => ev(([end, o]) => {
    S.meals = {}; S.mealSlots = {}; S.work = {}; S.setDetails = {}; S.recovery = {}; S.checkin518 = {}; S.joined734 = '2026-11-23'; openCheckin514 = null; const T = targets(), first = new Date('2026-11-23T12:00:00');
    for (let d = new Date(first); dateKey(d) < end; d.setDate(d.getDate() + 1)) {
      const k = dateKey(d), wk = Math.floor((d - first) / 6048e5), ty = schedule()[(d.getDay() + 6) % 7], ago = Math.round((new Date(end + 'T12:00:00') - d) / 864e5);
      S.meals[k] = mealTypes.map((m) => ({ items: [{ name: 'rice', g: 300, k: T[0] * .25 / 3, p: T[1] * ((o.low || []).includes(ago) ? .6 : 1) * .25 / 3, c: 30, f: 5 }], planSlot: k + '|' + m, rx: 'x', time: new Date(k + 'T12:10:00').toISOString() }));
      if (ty === 'mobility' && o.easy) S.work[k + '|Child pose'] = { sets: 2 };
      if (!/rest|mobility/.test(ty) && !(o.miss || []).includes(k)) exerciseList(ty).forEach((r) => { const [n, s, q] = r.split('|'), hi = +(String(q).match(/(\d+)\D*$/) || [])[1] || 10; S.work[k + '|' + n] = { sets: +s }; S.setDetails[k + '|' + n] = Array.from({ length: +s }, () => ({ load: 50 + 5 * wk, reps: hi, effort: 7 })); });
    }
    S.checkin514 = { date: end, done: Object.fromEntries(['workout', 'meal0', 'meal1', 'meal2', 'meal3', 'meal4', 'meal5'].map((k) => [k, true])) }; S.coachDelivered = Object.fromEntries(['morning', 'meal', 'workout', 'evening'].map((k) => [end + '|' + k, true]));
    S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1, snooze: {} }; S.wb746 = end; S.sun746 = end; writeProfilePreference('myfit-tour', 'done'); writeProfilePreference('ryw-said', ''); save();
  }, [end, o]);
  const said = async () => { await t.tab('Home'); await wait(150); return page.locator('#rdCoach').innerText(); };

  /* ---------- two weeks, three coaches: true, never the same kind twice in a week, no holes ---------- */
  for (const c of [0, 14, 25]) {
    await user(c); await seed('2027-01-05', { low: [1, 2, 3, 5, 7], miss: ['2026-12-17'] }); const last = {}, lines = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date('2027-01-05T12:00:00'); d.setDate(d.getDate() + i); const k = d.toISOString().slice(0, 10); await t.at(k + 'T07:10:00');
      await ev((k) => { S.checkin514 = { date: k, done: Object.fromEntries(['workout', 'meal0', 'meal1', 'meal2', 'meal3', 'meal4', 'meal5'].map((x) => [x, true])) }; S.wb746 = k; S.sun746 = k; save(); }, k);
      const s = await said(), m = await ev(() => JSON.parse(readProfilePreference('ryw-said'))); lines.push(s);
      assert(!/[{}]|undefined|NaN|null/.test(s), s);
      if (m.k && !/^(best|sore|short|fresh|first)$/.test(m.k)) { assert(!(m.k in last) || i - last[m.k] >= 7, m.k + ' came back after ' + (i - last[m.k]) + ' days: ' + s); last[m.k] = i; }
      await ev(({ k, skip }) => { const ty = workout(); if (/push|pull|upper|lower|posterior|full/.test(ty) && !skip) exerciseList(ty).forEach((r) => { const [n, x] = r.split('|'); S.work[k + '|' + n] = { sets: +x }; S.setDetails[k + '|' + n] = Array.from({ length: +x }, () => ({ load: 80, reps: 10, effort: 7 })); }); save(); }, { k, skip: i === 3 });
    }
    assert(new Set(lines).size >= 9, 'two weeks don\u2019t sound the same: ' + lines.join('\n'));
    assert(lines.slice(4, 6).some((s) => /Friday/.test(s)), 'the missed Friday is noticed: ' + lines.slice(3, 7).join('\n')); assert(!lines.some((s) => /fail|lazy|shame|disappoint/i.test(s)));
  }

  /* ---------- every look: Today and the Coach page hold the words ---------- */
  await user(14); await t.at('2027-01-05T07:10:00'); await seed('2027-01-05', { low: [1, 2, 3, 5, 7] }); await t.tab('Home');
  const ids = await ev(() => skins738.list.map((p) => p.id)), bad = []; assert(ids.length >= 34);
  for (const id of ids) {
    await ev((id) => { looks738.pick(id); tab = 'Home'; render(); scrollTo(0, 0); }, id); await wait(40);
    if (!await ev(() => { const line = document.querySelector('.wn-add').getBoundingClientRect().top; return ['#rdNext', '#rdPair', '#rdCoach', '.td-week'].every((s) => document.querySelector('#app ' + s).getBoundingClientRect().bottom <= line); })) bad.push(id + ' Today');
    await ev(() => { tab = 'Coach'; render(); }); await wait(20);
    if (!await ev(() => { const b = document.querySelector('.ck-brief'), r = b && b.getBoundingClientRect(); return b && document.documentElement.scrollWidth <= innerWidth + 1 && [...b.querySelectorAll('*')].every((e) => { const q = e.getBoundingClientRect(); return !q.width || (q.right <= r.right + 1 && q.left >= r.left - 1); }); })) bad.push(id + ' Coach');
  }
  assert.deepStrictEqual(bad, []);
  await t.tab('Coach'); await wait(200); assert(await page.locator('.rd-brief button', { hasText: 'Listen' }).count());
});
