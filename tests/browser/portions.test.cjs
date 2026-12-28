/* 5.93.0 realistic portions: counts stop at a real number, fixed portions shrink, a side fills the gap. */
const { run } = require('./helpers.cjs');
const BIG = { sex: 'male', weight: '210', height: '188', age: '25', activity: '1.725', goal: 'bulk', goal518: { dir: 'bulk', weeks: 16 } };
const SMALL = { sex: 'female', weight: '130', height: '160', age: '45', activity: '1.2', goal: 'cut', goal518: { dir: 'cut', weeks: 16 } };

/* Two weeks of planned days: % of the calorie target, the biggest counts, the sides. */
const fortnight = () => {
  const T = targets(), d = new Date(today() + 'T12:00:00'), pct = [], over = [], sides = [];
  for (let i = 0; i < 14; i++) {
    let kc = 0;
    for (const m of mealTypes) {
      const x = planned(dateKey(d), m); if (!x) continue;
      const it = recipeItems(x.r, m, true); kc += totals(it)[0];
      const base = Object.fromEntries(x.r[2]);
      for (const q of it) {
        if (q.side) sides.push(m + ':' + q.name);
        const cap = { egg: 200, bread: 120, tortilla: 90 }[q.name];
        if (cap && q.g > Math.max(cap, base[q.name] || 0)) over.push(x.r[1] + ' ' + q.name + ' ' + q.g);
      }
    }
    pct.push(Math.round(100 * kc / T[0])); d.setDate(d.getDate() + 1);
  }
  return { pct, over, sides };
};

run('portions', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T07:30:00');

  // A big plan: no more than 4 eggs or slices, days close to target, the gap filled by sides.
  await t.user(BIG);
  let f = await page.evaluate(fortnight);
  assert.deepStrictEqual(f.over, [], 'no serving above the count caps');
  assert(Math.min(...f.pct) >= 88 && Math.max(...f.pct) <= 105, 'big plan days within 88–105%: ' + f.pct);
  assert(f.sides.length > 0, 'big plan uses sides');
  assert(!f.sides.some((s) => /^Snack:/.test(s)), 'no sides on snacks');

  // The side shows on Today, the planner card and the recipe, and reaches groceries and the log.
  // Move the clock to the first day this week whose plan has a side.
  const day = await page.evaluate(() => {
    const d = new Date(today() + 'T12:00:00');
    for (let i = 0; i < 7; i++) { const k = dateKey(d); if (mealTypes.some((m) => planned(k, m) && side5930(planned(k, m).r, m))) return k; d.setDate(d.getDate() + 1); }
    return null;
  });
  assert(day, 'a day this week has a side');
  await t.at(day + 'T20:30:00'); await t.open();
  const r = await page.evaluate(() => {
    const k = today(), slot = mealTypes.find((m) => planned(k, m) && side5930(planned(k, m).r, m)), x = planned(k, slot);
    const side = recipeItems(x.r, slot, true).filter((q) => q.side);
    return { slot, label: side5930(x.r, slot), names: side.map((q) => q.name), groc: Object.keys(shoppingRecipeParts(x.r, slot)), i: x.i };
  });
  assert(r.slot && /^\+ \d/.test(r.label), 'a planned meal today has a side: ' + r.label);
  r.names.forEach((n) => assert(r.groc.includes(n), n + ' is on the grocery list'));
  await t.tab('Home');
  // 7.49.0 Today lists the rest of the day; earlier meals are one tap away.
  const early = page.locator('#rdPlanBtn'); if (await early.count()) await early.click(); await page.waitForTimeout(300);
  assert((await page.locator('#app .rd-home').innerText()).includes(r.label), 'Today shows the side: ' + r.label);
  await page.evaluate(() => render()); await page.waitForTimeout(300);
  assert((await page.locator('#app .rd-home').innerText()).includes(r.label), 'and still does when Today redraws');
  if (await early.count()) { const n = await page.locator('#rdPlan > .wn-row').count(); assert.strictEqual(await early.innerText(), 'Hide earlier', 'the earlier meals stay open'); await early.click(); await page.waitForTimeout(200); assert(await page.locator('#rdPlan > .wn-row').count() < n, 'Hide earlier closes them'); }
  await page.locator('#rdNext').waitFor({ state: 'visible', timeout: 3000 }).catch(() => assert.fail('the next meal is back'));
  await t.tab('Planner');
  assert((await page.evaluate(() => document.body.textContent)).includes(r.label), 'Planner shows the side');
  await page.evaluate((r) => openPlanned(r.i, r.slot), r); await page.waitForTimeout(400);
  assert(await page.evaluate(() => !!document.querySelector('.recipe-ingredients .side5930')), 'recipe lists the side');
  await page.evaluate((slot) => plannedEat(slot), r.slot);
  const logged = await page.evaluate(() => (S.meals[today()] || []).flatMap((m) => m.items || [m]).filter((q) => q.side).map((q) => q.name));
  assert.deepStrictEqual(logged.sort(), r.names.slice().sort(), 'logging the meal logs the side');

  // Treat meals stay whole and get no side; "remaining today" sizing is left alone.
  const other = await page.evaluate(() => {
    const H = window.__treat559.HEAVY, tr = recipes.find((x) => H.has(x[1]) && x[4].includes('Dinner'));
    const treat = recipeItems(tr, 'Dinner', true).some((q) => q.side);
    const was = mealBudget; mealBudget = 'remaining';
    const k = today(), slot = mealTypes.find((m) => planned(k, m) && side5930(planned(k, m).r, m));
    const rem = slot ? recipeItems(planned(k, slot).r, slot, false).some((q) => q.side) : false;
    mealBudget = was; return { treat, rem };
  });
  assert(!other.treat, 'treat meal has no side');
  assert(!other.rem, 'remaining-today sizing has no side');

  // Diet: no milk sides when vegan or dairy-free, no toast when gluten-free.
  const diet = await page.evaluate(() => {
    const out = {};
    for (const [k, v] of [['vegan', { vegan: true }], ['dairyFree', { dairyFree: true }], ['glutenFree', { glutenFree: true }]]) {
      const was = S.prep; S.prep = { ...prefs(), ...v };
      const names = new Set();
      recipes.forEach((x) => { for (const m of x[4]) if (m !== 'Snack') recipeItems(x, m, true).forEach((q) => q.side && names.add(q.name)); });
      out[k] = [...names]; S.prep = was;
    }
    return out;
  });
  assert(!diet.vegan.includes('milk') && !diet.dairyFree.includes('milk'), 'no milk sides for vegan or dairy-free: ' + JSON.stringify(diet));
  assert(!diet.glutenFree.includes('bread'), 'no toast sides when gluten-free');

  // A small plan: oversized fixed portions shrink, so days no longer run far over.
  await t.reset();
  await t.user(SMALL);
  f = await page.evaluate(fortnight);
  assert(Math.max(...f.pct) <= 110 && Math.min(...f.pct) >= 92, 'small plan days within 92–110%: ' + f.pct);
  // 7.24.1: no snack or fixed portion is left more than 10% over its share, unless it is already at its smallest.
  const heavy = await page.evaluate(() => {
    const share = { Breakfast: .25, Lunch: .3, Dinner: .35, Snack: .1 }, H = window.__treat559.HEAVY, T = targets()[0], out = []; let seen = 0;
    recipes.forEach((x, i) => {
      if (H.has(x[1])) return;
      const fixed = sourcedBreakfastRecipes.has(x) || (isQuickRecipe(i) && !TAGS521[x[1]]);
      const own = x[2].reduce((s, [n, g]) => s + foods.find((f) => f[0] === n)[1] * g / 100, 0);
      for (const m of x[4]) { if (!fixed && m !== 'Snack') continue; seen++; const k = totals(recipeItems(x, m, true).filter((y) => !y.side))[0]; if (k > T * share[m] * 1.1 + 40 && k > own * (m === 'Snack' ? .35 : .5) + 40) out.push(m + ' ' + x[1] + ' ' + Math.round(k)); }
    });
    return { out, seen };
  });
  assert(heavy.seen > 20, 'fixed portions checked: ' + heavy.seen);
  assert.deepStrictEqual(heavy.out, [], 'snacks and fixed portions fit a small plan');
  const fixedSnack = await page.evaluate(() => {
    const x = recipes.find((y) => y[1] === 'Hard-boiled eggs');
    return x ? Math.round(totals(recipeItems(x, 'Snack', true))[0]) : 0;
  });
  assert(fixedSnack > 0 && fixedSnack <= 200, 'hard-boiled eggs snack shrinks on a small plan: ' + fixedSnack);
});
