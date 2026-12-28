// 5.92.8: the recipe ranking cache gives the same answers and notices setting changes; no dish twice in a day;
// one cost scale; cooking mode keeps its buttons clear and shows kitchen measures; progress dates read "Dec 16".
const { run } = require('./helpers.cjs');

run('meals', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-16T12:00:00');
  await t.user();

  // Cache: same lists and plans as without it, and a changed setting is seen at once (even before saving).
  const c = await page.evaluate(() => {
    const plans = () => { const o = []; for (let k = 0; k < 28; k++) { const d = new Date('2026-12-14T12:00:00'); d.setDate(d.getDate() + k); for (const s of mealTypes) o.push(planned(dateKey(d), s)?.i); } return o.join(); };
    const lists = () => mealTypes.map(s => picks(s).map(x => x.i).join()).join('|');
    const a = [plans(), lists()], keep = ranked5928; ranked5928 = (k, f) => f(); const b = [plans(), lists()]; ranked5928 = keep;
    const before = picks('Dinner').length; S.prep = { ...prefs(), vegan: true }; const vegan = picks('Dinner').length;
    ranked5928 = (k, f) => f(); const veganFresh = picks('Dinner').length; ranked5928 = keep;
    return { same: a[0] === b[0] && a[1] === b[1], before, vegan, veganFresh };
  });
  assert(c.same, 'cached and uncached plans match');
  assert(c.vegan < c.before && c.vegan === c.veganFresh, 'a setting change is picked up immediately: ' + JSON.stringify(c));
  await t.user(); // back to a fresh, non-vegan profile

  // No dish twice in one day, with and without a saved weekly plan.
  const rep = await page.evaluate(() => { const bad = []; for (let k = 0; k < 56; k++) { const d = new Date('2026-12-14T12:00:00'); d.setDate(d.getDate() + k); const dk = dateKey(d); const ids = mealTypes.map(s => planned(dk, s)?.i).filter(x => x != null); if (new Set(ids).size < ids.length) bad.push(dk); } return bad; });
  assert.deepStrictEqual(rep, [], 'no repeated dish within a day');

  // 5.92.9: a week saved before the fix gets tidied once on the next open, from today on; a logged meal stays.
  const dup = await page.evaluate(() => {
    const wk = plannerPeriod(today(), 'Week')[0], w = S.weekPlans[wk], a = addDays518(today(), 1), b = addDays518(today(), 2);
    w.slots[a + '|Dinner'] = w.slots[a + '|Lunch'];
    w.slots[b + '|Dinner'] = w.slots[b + '|Lunch'];
    (S.meals[b] = S.meals[b] || []).push({ items: [], planSlot: b + '|Dinner', time: new Date().toISOString() });
    delete S.tidy5929; save();
    return { a, b, lunchA: w.slots[a + '|Lunch'], lunchB: w.slots[b + '|Lunch'] };
  });
  await t.open();
  await page.waitForFunction(() => S.tidy5929 === 1, null, { timeout: 8000 }); // it runs a moment after the page opens
  const after = await page.evaluate((d) => { const w = S.weekPlans[plannerPeriod(today(), 'Week')[0]]; return { dinA: w.slots[d.a + '|Dinner'], dinB: w.slots[d.b + '|Dinner'], flag: S.tidy5929 }; }, dup);
  assert(after.flag === 1 && after.dinA !== dup.lunchA, 'saved week tidied: ' + JSON.stringify([dup, after]));
  assert.strictEqual(after.dinB, dup.lunchB, 'a logged meal is never changed');

  // 5.92.9: food search leads with the everyday version, and plurals work.
  const top = await page.evaluate(() => { const cat = [
    { food_code: 1, food_description: 'Egg, chicken, yolk, cooked' }, { food_code: 2, food_description: 'Egg, duck, whole, fresh, raw' },
    { food_code: 3, food_description: 'Egg, chicken, whole, cooked, fried' }, { food_code: 4, food_description: 'Fish, salmon, native, eggs, raw' },
    { food_code: 5, food_description: 'Grains, rice, wild, cooked' }, { food_code: 6, food_description: 'Grains, rice, white, long-grain, regular, cooked' }];
    return { egg: cnfRank5921('egg', cat)[0].food_code, eggs: cnfRank5921('eggs', cat)[0].food_code, rice: cnfRank5921('rice', cat)[0].food_code, wild: cnfRank5921('wild rice', cat)[0].food_code, duck: cnfRank5921('duck egg', cat)[0].food_code }; });
  assert.deepStrictEqual(top, { egg: 3, eggs: 3, rice: 6, wild: 5, duck: 2 });

  // One cost scale: the recipe tag matches the calendar's $ for the same meal.
  const tier = await page.evaluate(() => { tab = 'Planner'; const p = planned(today(), 'Lunch'); openRecipeDetail(p.i, false); return costTier516(recipeCost516(p.r, activeMeal())); });
  await page.waitForTimeout(300);
  const cost = { tier, tag: await page.evaluate(() => [...document.querySelectorAll('.tag521')].map(e => e.textContent).find(x => / cost$/.test(x))) };
  assert.strictEqual(cost.tag, { $: 'Low cost', $$: 'Medium cost', $$$: 'Higher cost' }[cost.tier], JSON.stringify(cost));

  // Cooking mode: solid bar behind Back/Next, kitchen measures next to grams.
  await page.locator('button', { hasText: 'Start cooking' }).first().click();
  await page.waitForTimeout(300);
  const cook = await page.evaluate(() => { const nav = document.querySelector('.r77c-nav'), cs0 = getComputedStyle(nav), cs = { backgroundColor: cs0.backgroundColor, left: cs0.left }; let need = ''; /* read now: Next draws a new bar */ for (let i = 0; i < 8 && !/\(/.test(need); i++) { need = document.querySelector('.r77c-need')?.innerText || ''; if (!/\(/.test(need)) document.querySelector('.r77c-next')?.click(); } return { bg: cs.backgroundColor, left: cs.left, need }; });
  assert(cook.bg !== 'rgba(0, 0, 0, 0)' && cook.left === '0px', 'buttons sit on a solid bar: ' + JSON.stringify(cook));
  assert(/\d+ g(?: cooked)? \(/.test(cook.need), 'kitchen measure shown: ' + cook.need);
  await page.locator('#r77cook .r77c-x').click();

  // Progress: dates read like the rest of the app.
  await page.evaluate(() => { S.work[addDays518(today(), -7) + '|Leg press'] = { sets: 3, weight: 200, reps: 10 }; S.work[today() + '|Leg press'] = { sets: 3, weight: 210, reps: 10 }; save(); tab = 'Profile'; render(); profileSection598('Progress'); });
  const prog = await t.text();
  assert(/210 lb × 10 reps · Dec 16/.test(prog) && /Previous: 200 lb \(Dec 9\)/.test(prog), 'strength dates: ' + (prog.match(/Leg press.{0,80}/s) || [''])[0]);
  t.noErrors();
});
