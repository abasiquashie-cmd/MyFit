/* 5.93.2 planner variety: no dish again within a week, about twice a month at most, your picks kept. */
const { run } = require('./helpers.cjs');

const month = () => {
  const d = new Date(today() + 'T12:00:00'), seen = {}, gaps = [], sameDay = [];
  for (const m of mealTypes) seen[m] = {};
  for (let n = 0; n < 28; n++) {
    const k = dateKey(d), names = [];
    for (const m of mealTypes) {
      const x = planned(k, m); if (!x) continue;
      const prev = seen[m][x.r[1]] || [];
      if (prev.length && n - prev[prev.length - 1] < 7 && !__variety5932.locked(k, m) && !__treat559.HEAVY.has(x.r[1])) gaps.push(k + ' ' + m + ' ' + x.r[1]);
      seen[m][x.r[1]] = prev.concat(n);
      if (names.includes(x.r[1])) sameDay.push(k + ' ' + x.r[1]); names.push(x.r[1]);
    }
    d.setDate(d.getDate() + 1);
  }
  const most = {}; for (const m of mealTypes) most[m] = Math.max(0, ...Object.values(seen[m]).map((v) => v.length));
  const kinds = {}; for (const m of mealTypes) kinds[m] = Object.keys(seen[m]).length;
  return { gaps, sameDay, most, kinds };
};

run('variety', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T07:30:00');
  await t.user({});
  await page.evaluate(() => { S.weekPlans = {}; save(); });
  let r = await page.evaluate(month);
  assert.deepStrictEqual(r.gaps, [], 'no dish again within 7 days');
  assert.deepStrictEqual(r.sameDay, [], 'no dish twice in a day');
  for (const m of ['Breakfast', 'Lunch', 'Dinner']) assert(r.most[m] <= 2 && r.kinds[m] >= 15, m + ' variety ' + JSON.stringify(r));

  // A small choice still spreads out: vegan and gluten-free snacks.
  await page.evaluate(() => { S.prep = { ...prefs(), vegan: true, glutenFree: true }; save(); });
  r = await page.evaluate(month);
  assert(r.most.Snack <= 3 && r.kinds.Snack >= 10, 'vegan gluten-free snacks ' + JSON.stringify(r));
  assert.deepStrictEqual(r.gaps, [], 'vegan gluten-free: no dish again within 7 days');

  // Your own pick stays, even when it repeats a recent dish.
  const kept = await page.evaluate(() => {
    const d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() + 3);
    const k = dateKey(d), y = planned(today(), 'Lunch');
    (S.manualPlan ??= {})[k + '|Lunch'] = y.i; save();
    return planned(k, 'Lunch').i === y.i;
  });
  assert(kept, 'a manual swap is kept');

  // Meal prep repeats on purpose: left alone.
  const prep = await page.evaluate(() => {
    S.prep = { ...prefs(), vegan: false, glutenFree: false, style: 'Meal prep' }; save();
    const d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() + 8);
    __variety5932.paused = true; const a = planned(dateKey(d), 'Dinner'); __variety5932.paused = false;
    return a.i === planned(dateKey(d), 'Dinner').i;
  });
  assert(prep, 'meal prep plans are not changed');
});
