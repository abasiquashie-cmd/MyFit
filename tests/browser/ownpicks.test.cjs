// 7.54.2 A meal someone picks is the meal Planner, Today and Groceries use. The 15 heavier dishes used to be swapped for lighter ones.
const { run } = require('./helpers.cjs');
run('ownpicks', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(6000);
  await page.setViewportSize({ width: 390, height: 844 });
  await t.at('2026-12-28T08:00:00'); await t.user({ coach: 16, sex: 'male', days: 5 });

  /* picked by tapping, as a person does it */
  const tap = async (re) => { await page.locator('#app button').filter({ hasText: re }).first().click(); await page.waitForTimeout(250); };
  await t.tab('Planner'); await tap(/^Recipes$/); await tap(/^Dinner$/);
  await page.locator('#rxQ').click(); await page.keyboard.type('Burger and fries'); await page.waitForTimeout(500);
  await page.locator('#app').getByText('Burger and fries', { exact: true }).first().click(); await page.waitForTimeout(300);
  await tap(/^Use for/); await page.locator('#sheet517 button').filter({ hasText: /^Swap/ }).first().click(); await page.waitForTimeout(300);
  const dinner = () => page.evaluate(() => planned(today(), 'Dinner').r[1]);
  assert.strictEqual(await dinner(), 'Burger and fries', 'the burger picked for dinner is planned');
  await page.reload(); await page.waitForFunction(() => document.querySelectorAll('#nav button').length === 6 && /\w/.test(document.querySelector('#app').innerText));
  assert.strictEqual(await dinner(), 'Burger and fries', 'and it still is after the app is opened again');
  assert(await page.evaluate(() => 'cheeseburger' in shoppingBag([today()]) || shoppingBag([today()]).cheeseburger > 0 || (shoppingBag([today()]).get && shoppingBag([today()]).get('cheeseburger') > 0)), 'Groceries shops for it');

  /* every heavy dish, in every meal it fits */
  const r = await page.evaluate(() => {
    const d = plannerPeriod(today(), 'Week')[2], bad = []; let n = 0;
    recipes.forEach((r, i) => { if (__treat559.HEAVY.has(r[1]) && recipeAllowed(r)) r[4].filter((s) => mealTypes.includes(s)).forEach((s) => { S.manualPlan = { [d + '|' + s]: i }; save(); n++; if (planned(d, s).i !== i) bad.push(r[1] + ' at ' + s + ' became ' + planned(d, s).r[1]); }); });
    S.manualPlan = {}; save(); return { n, bad };
  });
  assert(r.n >= 15, 'heavy dishes checked: ' + r.n); assert.deepStrictEqual(r.bad, [], 'picked dishes stay');

  /* the coach's own plan still has at most one a week */
  const most = await page.evaluate(() => { let most = 0; for (let w = 0; w < 6; w++) { const d = new Date('2026-12-28T12:00:00'); d.setDate(d.getDate() + 7 * w); const week = plannerPeriod(d.toISOString().slice(0, 10), 'Week'); most = Math.max(most, week.reduce((n, x) => n + mealTypes.filter((s) => { const p = planned(x, s); return p && __treat559.HEAVY.has(p.r[1]); }).length, 0)); } return most; });
  assert(most <= 1, 'the coach plans at most one heavy dish a week, found ' + most);
  await t.noErrors();
});
