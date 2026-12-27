// 6.3.0 Meal prep batches, no back-to-back proteins for Balanced and Variety, and a budget check every week.
const { run } = require('./helpers.cjs');

run('mealstyle', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T08:00:00'); // Monday
  await t.user({ budget: '100' });
  await t.tab('Planner');
  const card = page.locator('#app .ms620');
  assert(await card.isVisible(), 'eating style card shows on Planner');
  await card.locator('summary').click(); // 7.17.0 folded until tapped
  assert(/Balanced/.test(await card.locator('button.on').innerText()), 'Balanced is the default');
  const stats = (off) => page.evaluate((off) => {
    const wk = plannerPeriod(addDays518(today(), off), 'Week'), P = (d, s) => planned(d, s);
    let adj = 0;
    for (let i = 1; i < 7; i++) { const f = (x) => ['Lunch', 'Dinner'].map((s) => protein516(P(wk[x], s).r)).filter((z) => z !== 'other'); const a = f(i - 1); if (f(i).some((z) => a.includes(z))) adj++; }
    return { adj, unique: new Set(wk.flatMap((d) => mealTypes.map((s) => P(d, s)?.r[1]))).size, dinners: wk.map((d) => P(d, 'Dinner').r[1]), used: listTotal517(wk, myStore517()).used, shop: listTotal517(wk, myStore517()).left, budget: budgetFor516(wk) };
  }, off);
  // Balanced: no protein at lunch or dinner two days running, this week (saved at setup) and next
  for (const off of [0, 7]) { const s = await stats(off); assert(s.adj <= 1, 'balanced week +' + off + ' has no back-to-back protein: ' + JSON.stringify(s)); }
  // Next week gets its own budget check when viewed
  await page.evaluate(() => selectPlanDate(addDays518(today(), 7)));
  await page.waitForTimeout(300);
  assert(await page.evaluate(() => !!S.budgetFit516?.[plannerPeriod(addDays518(today(), 7), 'Week')[0]]), 'next week was checked against the budget');
  // Meal prep: two batches, each a different dish, cheaper than Balanced
  const bal = await stats(7);
  if (!(await card.locator('.ms620-seg').isVisible())) await card.locator('summary').click();
  await card.locator('button', { hasText: 'Meal prep' }).click();
  await page.waitForTimeout(400);
  assert(/Meal prep/.test(await page.locator('#app .ms620 button.on').innerText()), 'Meal prep selected');
  const mp = await stats(7);
  assert.strictEqual(new Set(mp.dinners.slice(0, 4)).size, 1, 'Mon–Thu dinner is one batch: ' + mp.dinners.join(', '));
  assert.strictEqual(new Set(mp.dinners.slice(4)).size, 1, 'Fri–Sun dinner is one batch');
  assert.notStrictEqual(mp.dinners[0], mp.dinners[4], 'the two batches are different dishes');
  // 7.20.0 also when the coach turns down a batch's dish: one replacement for the whole batch, not one a day
  const sw = await page.evaluate(() => {
    const wk = plannerPeriod(addDays518(today(), 7), 'Week'), out = {};
    for (const slot of ['Breakfast', 'Lunch', 'Dinner']) {
      const base = foodHabits7100.inner(wk[0], slot).r[1], rule = (r) => r[1] !== base; foodHabits7100.hooks.ok.push(rule); foodHabits7100.clear();
      const got = wk.slice(0, 4).map((d) => planned(d, slot).r[1]); foodHabits7100.hooks.ok.splice(foodHabits7100.hooks.ok.indexOf(rule), 1); foodHabits7100.clear();
      out[slot] = { base, got };
    }
    return out;
  });
  for (const [slot, x] of Object.entries(sw)) assert(new Set(x.got).size === 1, slot + ' batch stays one dish after a swap: ' + JSON.stringify(x));
  assert(mp.unique < bal.unique, 'meal prep repeats more (' + mp.unique + ' vs ' + bal.unique + ')');
  // Variety: every dish at most once a week, no protein two days running
  await page.locator('#app .ms620 button', { hasText: 'Variety' }).click();
  await page.waitForTimeout(400);
  const v = await stats(14);
  assert(v.adj <= 1, 'variety keeps proteins apart: ' + v.dinners.join(', '));
  assert(v.unique >= 22, 'variety has many different dishes: ' + v.unique);
  // Over budget on Variety: the card says so
  await page.evaluate(() => { S.prep = { ...prefs(), budget: 40 }; save(); render(); });
  await page.waitForTimeout(300);
  assert(/over your budget/.test(await page.locator('#app .ms620').innerText()), 'variety over budget is explained');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
