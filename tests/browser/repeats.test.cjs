// 7.16.1 The same meal doesn't come back within 7 days, even when the week's own check moves a dish
// after next week was planned, or a remembered coach swap meets a dish planned since.
const { run } = require('./helpers.cjs');

run('repeats', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T07:30:00'); // a Monday
  await t.user();
  const r = await page.evaluate(() => {
    const out = {}, name = (d, s) => planned(d, s).r[1], fresh = () => foodHabits7100.clear();
    const repeats = (slot) => { const seen = {}, bad = []; for (let i = 0; i < 14; i++) { const d = new Date('2026-12-21T12:00:00'); d.setDate(d.getDate() + i); const n = name(dateKey(d), slot); if (n in seen && i - seen[n] < 7) bad.push(dateKey(d) + ' ' + n); seen[n] = i; } return bad; };
    // 1. Next Monday's snack is also put on this Friday by the week's check.
    fresh(); const next = planned('2026-12-28', 'Snack');
    const pin = S.pin682['2026-12-25|Snack']; S.pin682['2026-12-25|Snack'] = next.base != null ? next.base : next.i; fresh();
    out.moved = repeats('Snack');
    out.stays = name('2026-12-28', 'Snack'); fresh(); out.again = name('2026-12-28', 'Snack');
    S.pin682['2026-12-25|Snack'] = pin; fresh();
    // 2. A remembered swap for Wednesday is the dish planned for Thursday.
    const st = coachMethod730.style(), wed = foodHabits7100.inner('2026-12-23', 'Snack'), thu = foodHabits7100.inner('2026-12-24', 'Snack');
    foodHabits7100.hooks.ok.push((x) => x[1] !== wed.r[1]);
    S.habit710[st + '|2026-12-23|Snack'] = { b: wed.i, i: thu.i }; fresh();
    out.swap = [name('2026-12-23', 'Snack'), name('2026-12-24', 'Snack'), wed.r[1]];
    foodHabits7100.hooks.ok.pop(); fresh();
    // 3. The person's own pick is kept, even if it repeats.
    const lunch = planned('2026-12-21', 'Lunch'); (S.manualPlan ??= {})['2026-12-24|Lunch'] = lunch.i; fresh();
    out.own = name('2026-12-24', 'Lunch') === lunch.r[1];
    return out;
  });
  assert.deepStrictEqual(r.moved, [], 'a dish moved to Friday is not on again the next Monday');
  assert.strictEqual(r.stays, r.again, 'the replacement stays put between screens');
  assert.notStrictEqual(r.swap[0], r.swap[1], 'remembered swap does not repeat the next day: ' + r.swap);
  assert.notStrictEqual(r.swap[0], r.swap[2], 'the coach still swaps it');
  assert(r.own, 'own pick kept');

  // The first look at the coming weeks and the next one agree, with nothing repeated within 7 days.
  await t.reset(); await t.at('2026-12-21T07:30:00'); await t.user({ coach: 10 });
  const look = await page.evaluate(() => {
    const days = [...Array(28)].map((_, i) => { const d = new Date('2026-12-21T12:00:00'); d.setDate(d.getDate() + i); return dateKey(d); });
    const scan = () => days.map((d) => mealTypes.map((m) => planned(d, m).r[1]));
    const first = scan(); foodHabits7100.clear(); const second = scan(), bad = [];
    mealTypes.forEach((m, j) => days.forEach((d, i) => { for (let k = 1; k < 7 && i >= k; k++) if (first[i][j] === first[i - k][j]) bad.push(d + ' ' + first[i][j]); }));
    const most = Math.max(...['Breakfast', 'Lunch', 'Dinner'].map((m) => { const j = mealTypes.indexOf(m), c = {}; first.forEach((x) => { c[x[j]] = (c[x[j]] || 0) + 1; }); return Math.max(...Object.values(c)); }));
    return { first, second, bad, most };
  });
  assert.deepStrictEqual(look.first, look.second, 'meals do not move between two looks');
  assert(look.most <= 2, 'about twice in four weeks at most: ' + look.most);
  assert.deepStrictEqual(look.bad, [], 'no meal again within 7 days');
});
