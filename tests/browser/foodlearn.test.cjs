// 7.11.0 Coach-specific food, step 3: the coach learns from what you swap, skip and log.
const { run } = require('./helpers.cjs');
const U = { name: 'Dana', sex: 'female', age: '38', height: '170', weight: '200', days: 4, time: '18:00', equipment: 'gym', level680: 'beginner', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, otherTargets: [], coach: 16 };
const DAYS = ['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];
const SL = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];

run('foodlearn', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-22T09:00:00');
  await t.user(U);

  // swapping and skipping are recorded
  const rec = await page.evaluate(() => {
    tab = 'Planner'; plannerDate = '2026-12-24'; mealType = 'Lunch';
    const from = planned('2026-12-24', 'Lunch').r[1];
    const id = +Object.keys(recipes).find(i => recipes[i][4].includes('Lunch') && recipeAllowed(recipes[i]) && recipes[i][1] !== from);
    swapRecipe(id); swap630.yes(id, false); // the swap sheet, then Swap anyway
    const sw = S.foodlearn711.swaps.slice(-1)[0];
    tab = 'Food'; mealType = 'Auto';
    const x = planned(day(), 'Snack').r[1]; toggleSlot('Snack', 'skipped');
    return { from, sw, skip: S.foodlearn711.skips[day() + '|Snack'], x };
  });
  assert(rec.sw && rec.sw.from === rec.from && rec.sw.slot === 'Lunch', 'swap recorded: ' + JSON.stringify(rec.sw));
  assert.strictEqual(rec.skip, rec.x, 'skip recorded');

  // a dish swapped out twice stops being planned; Bring it back undoes it
  const all = () => page.evaluate(({ DAYS, SL }) => DAYS.flatMap(d => SL.map(s => planned(d, s).r[1])), { DAYS, SL });
  const before = await all();
  const no = before.find(n => before.filter(m => m === n).length >= 1 && !/Hard-boiled/.test(n));
  await page.evaluate((no) => { const m = S.foodlearn711; m.swaps.push({ d: '2026-12-20', slot: 'Lunch', from: no, to: 'x' }, { d: '2026-12-21', slot: 'Lunch', from: no, to: 'y' }); save(); render(); }, no);
  assert.deepStrictEqual(await page.evaluate(() => foodLearn711.disliked()), [no]);
  assert(!(await all()).includes(no), no + ' still planned');

  // a dish swapped in twice comes back on the plan
  const fav = await page.evaluate(({ DAYS, SL }) => { const used = new Set(DAYS.flatMap(d => SL.map(s => planned(d, s).r[1])));
    const r = recipes.find(r => r[4].includes('Dinner') && recipeAllowed(r) && !used.has(r[1]) && foodHabits7100.ok(coachMethod730.style(), r, '2026-12-26', 'Dinner'));
    S.foodlearn711.swaps.push({ d: '2026-12-19', slot: 'Dinner', from: 'a', to: r[1] }, { d: '2026-12-21', slot: 'Dinner', from: 'b', to: r[1] }); save(); render(); return r[1]; }, { DAYS, SL });
  const favAt = await page.evaluate(({ DAYS, SL, fav }) => DAYS.flatMap(d => SL.map(s => { const x = planned(d, s); return x.r[1] === fav ? d + ' ' + s + ' ' + x.habit : null; })).filter(Boolean), { DAYS, SL, fav });
  assert(favAt.length >= 1 && /favourite/.test(favAt[0]), 'favourite placed: ' + favAt);

  // breakfast skipped most days: offer quick breakfasts
  await page.evaluate(() => {
    S.mealSlots = S.mealSlots || {};
    for (let i = 1; i <= 7; i++) { const d = new Date('2026-12-22T12:00:00'); d.setDate(d.getDate() - i); const k = dateKey(d);
      if (i <= 5) S.mealSlots[k + '|Breakfast'] = 'skipped';
      // two weeks of well-logged days, well over target
      for (const j of [i, i + 7]) { const e = new Date('2026-12-22T12:00:00'); e.setDate(e.getDate() - j); (S.meals[dateKey(e)] = S.meals[dateKey(e)] || []).push({ items: [{ name: 'test meal', g: 100, k: 2700, p: 120, c: 300, f: 100 }] }); }
    }
    save(); tab = 'Food'; foodPage = 'Today'; render();
  });
  await page.waitForTimeout(300);
  const cardTxt = await page.evaluate(() => { const c = document.getElementById('fl711'); if (!c) return ''; const d = c.querySelector('details'); if (d) d.open = true; return c.innerText; });
  assert(/You skipped breakfast on 5 of the last 7 days/.test(cardTxt), cardTxt);
  assert(/averaged about 2,700 kcal, against a plan of/.test(cardTxt), 'calorie note: ' + cardTxt);
  assert(new RegExp('Not planning ' + no.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(cardTxt) && /is back on the plan/.test(cardTxt), cardTxt);
  await page.click('#fl711 .rd-primary'); await page.waitForTimeout(300);
  const long = await page.evaluate(() => ['2026-12-23', '2026-12-24', '2026-12-26', '2026-12-29'].map(d => planned(d, 'Breakfast')).filter(x => x.r[2].length > 5 && !(S.manualPlan || {})[x.d]).map(x => x.r[1]));
  assert(long.length <= 1, 'quick breakfasts: ' + long);
  assert(/Planning quick breakfasts/.test(await page.evaluate(() => { const c = document.getElementById('fl711'), d = c.querySelector('details'); if (d) d.open = true; return c.innerText; })), 'quick noted');

  // Bring it back
  await page.evaluate((no) => foodLearn711.back(no), no); await page.waitForTimeout(200);
  assert.deepStrictEqual(await page.evaluate(() => foodLearn711.disliked()), []);
  // the plan page lists what was learned
  await page.evaluate(() => coachPlan740.open()); await page.waitForTimeout(300);
  assert(/What I’ve learned about your eating/i.test(await t.text()), 'plan section');
  await t.noErrors();
});
