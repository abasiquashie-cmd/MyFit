// 7.32.0 Adding several allergies rules out many planned meals at once. Replacing them must not freeze the app, and must stay safe.
const { run } = require('./helpers.cjs');
run('allergyspeed', async (t) => {
  const { page, assert } = t;
  await page.addInitScript(() => { let x = 424242; Math.random = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }); // the same plan every time
  await t.at('2026-12-24T09:00:00');
  await t.user({ coach: 16, goal: 'cut' });
  const within = (what, f, a) => {
    let timer;
    return Promise.race([page.evaluate(f, a), new Promise((r, no) => { timer = setTimeout(() => no(new Error(what + ' was still not done after 25 seconds')), 25000); })]).finally(() => clearTimeout(timer));
  };
  await page.evaluate(() => { for (const tb of ['Planner', 'Home']) { tab = tb; render(); } for (let i = 0; i < 28; i++) for (const s of mealTypes) planned(addDays518(today(), i), s); });
  for (const a of ['milk', 'eggs', 'wheat']) await within('ticking ' + a, (a) => { setAllergy516(a, true); render(); }, a);
  for (const tb of ['Home', 'Planner', 'Food', 'Home']) await within('opening ' + tb, (tb) => { tab = tb; render(); }, tb);
  const four = () => { const bad = [], plan = []; for (let i = 0; i < 28; i++) for (const s of mealTypes) { const x = planned(addDays518(today(), i), s); if (x) { plan.push(x.i); if (!recipeAllowed(x.r)) bad.push(i + ' ' + s + ' ' + x.r[1]); } } return { bad, plan: plan.join(' ') }; };
  const a = await within('four weeks of meals', four);
  assert.deepStrictEqual(a.bad, [], 'no planned meal has milk, eggs or wheat');
  assert.strictEqual((await within('four weeks again', four)).plan, a.plan, 'the same meals when asked again');

  // what was worked out is dropped as soon as something changes: one more allergy counts straight away
  await within('ticking fish', () => { setAllergy516('fish', true); render(); });
  assert.deepStrictEqual((await within('four weeks without fish', four)).bad, [], 'no fish either');
  assert.deepStrictEqual(await page.evaluate(() => { prefs().allergies516.push('soy'); const bad = []; for (let i = 0; i < 14; i++) for (const s of mealTypes) { const x = planned(addDays518(today(), i), s); if (x && !recipeAllowed(x.r)) bad.push(x.r[1]); } return bad; }), [], 'safe even before the change is saved');

  // so many limits that hardly anything is left: the plan may run out of meals, but the app keeps going
  await within('ticking everything', () => { for (const a of allergens516) setAllergy516(a[0], true); render(); });
  for (const tb of ['Planner', 'Home']) await within('opening ' + tb + ' with everything ticked', (tb) => { tab = tb; render(); }, tb);
  await within('four weeks with everything ticked', four);
});
