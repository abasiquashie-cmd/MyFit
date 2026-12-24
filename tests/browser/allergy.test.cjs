// 7.29.1: planned meals follow allergies, also when one is added after the week was planned.
const { run } = require('./helpers.cjs');
run('allergy', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.user({ goal: 'bulk' });
  // prepared foods count by what's usually in them
  const f = await page.evaluate(() => {
    const has = (k, n) => { S.prep = { ...prefs(), allergies516: [k] }; return recipeBlockedBy516(['Any', 'Dish', [[n, 100]], '', 'Lunch']).length > 0; };
    const Y = { milk: ['skyr', 'kraft dinner', 'mashed potatoes', 'protein powder', 'milk'], wheat: ['soy sauce', 'semolina dry', 'kraft dinner', 'cereal', 'chicken fingers', 'bread'], sesame: ['hummus', 'montreal bagel', 'tahini'],
      eggs: ['coleslaw', 'mayonnaise', 'egg'], fish: ['kimchi', 'pho', 'cod'], shellfish: ['kimchi', 'shrimp'], treeNuts: ['granola', 'almonds'], peanuts: ['peanut butter'], soy: ['ginger beef', 'soy sauce', 'tofu'] };
    const N = { milk: ['chicken breast', 'brown rice'], wheat: ['potato', 'white rice'], sesame: ['chickpeas'], eggs: ['eggplant'], fish: ['chicken breast'], shellfish: ['salmon'], treeNuts: ['peanuts'], peanuts: ['almonds'], soy: ['black beans'] };
    const miss = [], extra = [];
    for (const k in Y) { Y[k].forEach((n) => { if (!has(k, n)) miss.push(k + ':' + n); }); N[k].forEach((n) => { if (has(k, n)) extra.push(k + ':' + n); }); }
    return { miss, extra };
  });
  assert.deepStrictEqual(f, { miss: [], extra: [] });
  // added later, the way Profile does it, with the coach's swaps already remembered
  const scan = () => page.evaluate(() => {
    const bad = []; for (let i = 0; i < 14; i++) { const x = new Date(today() + 'T12:00:00'); x.setDate(x.getDate() + i); const d = dateKey(x); for (const m of mealTypes) { const p = planned(d, m); if (p && p.r && !recipeAllowed(p.r)) bad.push(d + ' ' + m + ' ' + p.r[1]); } } return bad; });
  for (const pair of [['milk', 'wheat'], ['fish', 'shellfish'], ['peanuts', 'eggs']]) {
    await page.evaluate(() => { S.prep = { ...prefs(), allergies516: [] }; save(); for (const x of ['Planner', 'Food', 'Home']) { tab = x; render(); } });
    await scan();
    await page.evaluate((a) => a.forEach((x) => setAllergy516(x, true)), pair);
    assert.deepStrictEqual(await scan(), [], pair.join(' and '));
  }
  await t.open(); assert.deepStrictEqual(await scan(), [], 'after reopening');
  // a diet changed later, too
  await page.evaluate(() => { S.prep = { ...prefs(), allergies516: [] }; save(); render(); }); await scan();
  await page.evaluate(() => { S.prep = { ...prefs(), vegan: true, glutenFree: true }; save(); render(); });
  assert.deepStrictEqual(await scan(), [], 'vegan and gluten-free');
  await page.evaluate(() => { S.prep = { ...prefs(), vegan: false, glutenFree: false, allergies516: ['peanuts', 'eggs'] }; save(); render(); });
  // a remembered swap is never trusted on its own
  const mem = await page.evaluate(() => {
    const bad = recipes.findIndex((r) => r[4].includes('Lunch') && recipeBlockedBy516(r).length);
    Object.keys(S.habit710).forEach((k) => { if (S.habit710[k] && S.habit710[k].i != null) S.habit710[k].i = bad; }); save(); render(); return recipes[bad][1];
  });
  const left = await scan(); assert.deepStrictEqual(left, [], 'remembered ' + mem);
  // logged meals stay what they were
  await t.at('2026-12-21T12:30:00');
  const log = await page.evaluate(() => {
    S.prep = { ...prefs(), allergies516: [] }; save(); render(); const i = recipes.findIndex((r) => r[1] === 'Tuna melt'); S.manualPlan = { [today() + '|Lunch']: i }; save(); render();
    plannedEat('Lunch'); setAllergy516('fish', true); return planned(today(), 'Lunch').r[1];
  });
  assert.strictEqual(log, 'Tuna melt', 'a logged meal is not rewritten');
});
