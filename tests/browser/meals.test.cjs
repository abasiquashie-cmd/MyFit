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

  // One cost scale: the recipe tag matches the calendar's $ for the same meal.
  const tier = await page.evaluate(() => { tab = 'Planner'; const p = planned(today(), 'Lunch'); openRecipeDetail(p.i, false); return costTier516(recipeCost516(p.r, activeMeal())); });
  await page.waitForTimeout(300);
  const cost = { tier, tag: await page.evaluate(() => [...document.querySelectorAll('.tag521')].map(e => e.textContent).find(x => / cost$/.test(x))) };
  assert.strictEqual(cost.tag, { $: 'Low cost', $$: 'Medium cost', $$$: 'Higher cost' }[cost.tier], JSON.stringify(cost));

  // Cooking mode: solid bar behind Back/Next, kitchen measures next to grams.
  await page.locator('button', { hasText: 'Start cooking' }).first().click();
  await page.waitForTimeout(300);
  const cook = await page.evaluate(() => { const nav = document.querySelector('.r77c-nav'), cs = getComputedStyle(nav); let need = ''; for (let i = 0; i < 8 && !/\(/.test(need); i++) { need = document.querySelector('.r77c-need')?.innerText || ''; if (!/\(/.test(need)) document.querySelector('.r77c-next')?.click(); } return { bg: cs.backgroundColor, left: cs.left, need }; });
  assert(cook.bg !== 'rgba(0, 0, 0, 0)' && cook.left === '0px', 'buttons sit on a solid bar: ' + JSON.stringify(cook));
  assert(/\d+ g \(/.test(cook.need), 'kitchen measure shown: ' + cook.need);
  await page.locator('#r77cook .r77c-x').click();

  // Progress: dates read like the rest of the app.
  await page.evaluate(() => { S.work[addDays518(today(), -7) + '|Leg press'] = { sets: 3, weight: 200, reps: 10 }; S.work[today() + '|Leg press'] = { sets: 3, weight: 210, reps: 10 }; save(); tab = 'Profile'; render(); profileSection598('Progress'); });
  const prog = await t.text();
  assert(/210 lb × 10 reps · Dec 16/.test(prog) && /Previous: 200 lb \(Dec 9\)/.test(prog), 'strength dates: ' + (prog.match(/Leg press.{0,80}/s) || [''])[0]);
  t.noErrors();
});
