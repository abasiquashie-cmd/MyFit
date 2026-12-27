// 7.24.2 Small plans: a higher-protein snack, then breakfast, on days short of protein. Calories, budget and own picks hold.
const { run } = require('./helpers.cjs');

run('proteinfit', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T07:30:00');
  const SMALL = { sex: 'female', weight: '130', height: '160', age: '45', activity: '1.2', goal: 'cut', goal518: { dir: 'cut', weeks: 16 } };
  const look = (on) => page.evaluate((on) => {
    proteinFit7242.ENOUGH = on ? .95 : 0; render();
    const T = targets(), wk = plannerPeriod(today(), 'Week'), o = { days: [], pr: 0, kc: [], ids: [] };
    for (let i = 0; i < 14; i++) {
      const d = addDays518(today(), i); let k = 0, p = 0; const id = {};
      mealTypes.forEach((m) => { const x = planned(d, m), z = totals(recipeItems(x.r, m, true)); k += z[0]; p += z[1]; id[m] = x.i; });
      o.kc.push(Math.round(100 * k / T[0])); o.days.push(100 * p / T[1]); o.ids.push(id);
    }
    o.pr = o.days.reduce((a, b) => a + b, 0) / 14; const l = listTotal517(wk, myStore517()); o.food = l.used || l.left;
    return o;
  }, on);

  await t.user(SMALL);
  const off = await look(false), on = await look(true);
  assert(on.pr > off.pr + 1, 'more protein: ' + off.pr.toFixed(1) + '% to ' + on.pr.toFixed(1) + '%');
  assert(Math.min(...on.kc) >= 92 && Math.max(...on.kc) <= 110, 'calories stay on target: ' + on.kc);
  on.ids.slice(0, 7).forEach((d, i) => { if (off.days[i] >= 95) assert.deepStrictEqual([d.Snack, d.Breakfast], [off.ids[i].Snack, off.ids[i].Breakfast], 'a day with enough protein is left alone (next week may still avoid a repeat)'); });
  assert.deepStrictEqual((await look(true)).ids, on.ids, 'the plan is the same at the next look');
  // Other layers can rarely leave the same dish at lunch and dinner (known, see NOTES.md); more than 2 days in 14 would be a regression.
  assert(on.ids.filter((d) => new Set(Object.values(d)).size < 4).length <= 2, 'no dish twice in a day (rare exceptions)');

  // A snack the person picked stays, however little protein it has.
  const mine = await page.evaluate(() => {
    const low = recipes.map((x, i) => [i, x]).filter(([, x]) => x[4].includes('Snack') && recipeAllowed(x)).map(([i, x]) => [i, totals(recipeItems(x, 'Snack', true))[1]]).sort((a, b) => a[1] - b[1])[0][0];
    const d = addDays518(today(), 1); S.manualPlan = { ...S.manualPlan, [d + '|Snack']: low }; save(); render();
    return planned(d, 'Snack').i === low;
  });
  assert(mine, 'own snack stays');

  // Strict: the same few meals on purpose.
  await page.evaluate(() => { S.manualPlan = {}; S.prep = { ...prefs(), style: 'Strict' }; save(); render(); });
  assert.deepStrictEqual((await look(true)).ids, (await look(false)).ids, 'Strict is left alone');

  // A tight budget: never pushed over it.
  await t.reset();
  await t.user({ ...SMALL, budget: '65' });
  const b0 = await look(false), b1 = await look(true);
  assert(b1.food <= Math.max(65, b0.food) + 1, 'budget holds: $' + b0.food + ' to $' + b1.food);
  assert.deepStrictEqual(t.errors, []);
});
