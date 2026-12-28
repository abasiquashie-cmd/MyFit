// 7.44.0 Groceries and budget: budget empty until typed, start amount suggested, one grocery number, auto cheaper meals.
const { run } = require('./helpers.cjs');

run('groceries744', async (t) => {
  const { page, assert } = t; const ev = (f, a) => page.evaluate(f, a);
  await t.at('2026-12-21T09:00:00');
  await t.user({ coach: 16 });
  // No budget typed in setup: it stays empty, with a start amount and a button.
  assert(await ev(() => prefs().budget === 0), 'budget empty');
  await t.tab('Planner'); await page.waitForTimeout(500);
  assert(/Food budget\s+Not set yet/.test(await page.locator('.wk-bud > summary').innerText())); await page.locator('.wk-bud > summary').click(); // 7.51.0 a pull-down
  let card = await page.locator('.rd-budget').innerText();
  assert( /no budget set yet/.test(card) && /fair start/.test(card) && /How often do you shop/.test(card), card);
  const sug = await ev(() => groceries744.suggest(plannerPeriod(day(), 'Week')));
  assert(sug >= 20 && sug % 5 === 0, 'suggestion ' + sug);
  await page.locator('.g744b').click(); await page.waitForTimeout(800);
  assert(await ev((s) => S.prep.budget === s, sug), 'Use button saves ' + sug);
  card = await page.locator('.rd-budget').innerText();
  assert(new RegExp('About \\$\\d+ of your \\$' + sug).test(card.replace(/\s+/g, ' ')), card);

  // Over budget by household: auto swap cheaper meals once.
  const before = await ev(() => bagCost516(plannerPeriod(day(), 'Week')));
  await ev(() => { S.prep.budget = Math.max(20, Math.round(bagCost516(plannerPeriod(day(), 'Week')) * 0.8)); S.auto744 = {}; save(); render(); });
  await page.waitForTimeout(800);
  const after = await ev(() => ({ c: bagCost516(plannerPeriod(day(), 'Week')), b: budgetFor516(plannerPeriod(day(), 'Week')), a: S.auto744 }));
  assert(after.c < before && Object.keys(after.a).length === 1, JSON.stringify({ before, after }));
});
