// 7.57.0 Opening: Today is drawn once, the recipe scores of the last opening are used again when nothing changed, and never otherwise.
const { run } = require('./helpers.cjs');
run('quickopen', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a);
  // counts, from the moment every file is in: recipes scored in the first draw, and how often Today was built
  await page.route('**/quicker754.js*', async (r) => { const x = await r.fetch(); r.fulfill({ response: x, body: 'window.__scored = 0; { const n0 = nutritionScore; window.nutritionScore = nutritionScore = function () { __scored++; return n0.apply(this, arguments); }; }\n' + await x.text() + '\nwindow.__first = __scored;' }); });
  await page.addInitScript(() => { window.__homes = 0; new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('rd-home')) __homes++; }))).observe(document, { childList: true, subtree: true }); });
  await t.at('2026-12-30T12:30:00'); await t.user({ coach: 16 });
  const settle = async () => { await ev(() => { mealTypes.forEach((s) => picks(s)); instant756.keep(); }); };
  const week = () => ev(() => { const o = {}; for (let d = 0; d < 9; d++) { const x = new Date(today() + 'T12:00:00'); x.setDate(x.getDate() + d); mealTypes.forEach((s) => { const p = planned(dateKey(x), s); o[dateKey(x) + s] = p && p.r && p.r[1]; }); } return o; });
  const ranks = () => ev(() => mealTypes.map((s) => picks(s).map((x) => x.i + ':' + x.rank).join()));
  // just after setup the app adds the goal it follows (foodtrend.js) a moment after the first draw; it is part of what the scores depend on, so the test starts once it is there
  await t.open(); await page.waitForFunction(() => S.foodtrend712 && S.foodtrend712.goal); await settle(); const before = await ranks(), plan = await week();
  // something changed and only one meal was scored since: that is not kept over the full set
  const four = () => ev(() => Object.keys(JSON.parse(localStorage.getItem('ryw-scores-v1')).m).length); assert.strictEqual(await four(), 4);
  await ev(() => { const w = S.profile.weight; S.profile.weight = w + 1; picks('Lunch'); instant756.keep(); S.profile.weight = w; }); assert.strictEqual(await four(), 4, 'all four meals or nothing'); await settle();
  await ev(() => save());
  await t.open();
  assert.strictEqual(await ev(() => __first), 0, 'nothing is scored again'); assert.strictEqual(await ev(() => __homes), 1, 'Today is built once');
  assert.deepStrictEqual(await ranks(), before, 'the same scores'); assert.deepStrictEqual(await week(), plan, 'the same meals');

  /* what the app works out once and keeps (which recipes are cheap or dear, how fatty they are) comes from the whole app, not from
     half of it: the early draw of Today did that before prices and portions were final */
  const tags = () => ev(() => recipes.map((r) => [r[1], tagsOf521(r).cost, satRatio521(r).toFixed(5)].join(' ')));
  const kept = await tags(); await ev(() => { delete costCuts521.low; recipes.forEach((r) => satRatioCache521.delete(r)); }); const redone = await tags();
  assert.deepStrictEqual(kept.filter((x, i) => x !== redone[i]), [], 'worked out after everything was loaded');

  // another weight, another diet, another day, a damaged copy: worked out fresh, the same as without a kept copy
  const fresh = async (what, f) => {
    await settle(); await ev(f); await ev(() => save()); const kept = await ev(() => localStorage.getItem('ryw-scores-v1')); assert(kept, 'there is a copy');
    await t.open(); const a = await ranks(); await ev(() => localStorage.removeItem('ryw-scores-v1')); await t.open(); assert.deepStrictEqual(a, await ranks(), what);
  };
  await fresh('a new weight', () => { S.profile.weight = 150; });
  await fresh('a diet', () => { S.prep = Object.assign({}, S.prep, { diet526: 'vegan' }); });
  await settle(); await ev(() => localStorage.setItem('ryw-scores-v1', '{"k":"x","m":{"Lunch|All cuisines":[[99999,1]]}}')); await t.open(); assert((await ranks())[0].length > 50, 'a damaged copy is ignored');
  await t.at('2026-12-31T12:30:00'); await settle(); await t.open(); await t.tab('Food'); assert(/Next meal/.test(await t.text()), 'the next day opens');
});
