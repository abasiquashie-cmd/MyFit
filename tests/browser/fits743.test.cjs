// 7.43.0 Food that fits: who you cook for, foods you eat most, bigger plans reach the calorie target.
const { run } = require('./helpers.cjs');

run('fits743', async (t) => {
  const { page, assert } = t; const ev = (f, a) => page.evaluate(f, a);
  await t.at('2026-12-21T09:00:00');
  await t.open();

  // --- Setup Food step shows both questions and the chips save into the draft
  await ev(() => { const s = setup596(); s.step = 4; render(); });
  await page.waitForTimeout(300);
  await page.locator('[data-ff=like] > summary').click(); await page.locator('[data-ff=cost] > summary').click(); // 7.52.0 two pull-downs
  const txt = await t.text();
  assert(/Who are you cooking for\?/.test(txt) && /Foods you eat most/.test(txt), 'setup asks both questions');
  await page.locator('.fits743 [data-n="4"]').click();
  for (const k of ['rice', 'tims', 'burgers', 'shakes', 'bannock']) await page.locator('.fits743 [data-k="' + k + '"]').click();
  const d = await ev(() => ({ h: setup596().draft.household743, u: setup596().draft.usual743, on: document.querySelectorAll('.fits743 .fit-chip.picked').length }));
  assert(d.h === 4 && d.u.length === 5 && d.on === 6, JSON.stringify(d));
  const big = await ev(() => { const b = document.querySelector('.fits743 .fit-chip'); return parseFloat(getComputedStyle(b).fontSize) >= 16 && b.getBoundingClientRect().height >= 44; });
  assert(big, 'chips are large enough to tap');

  // --- Finishing setup keeps the answers and the first plan leans toward them
  await ev(() => {
    const s = setup596();
    Object.assign(s.draft, { coach: 16, goal: 'bulk', name: 'Test User', age: '35', height: '180', weight: '200', sex: 'male', activity: '1.9', days: 4, time: '17:00', duration: 45, equipment: 'gym', budget: '', diet: '', limitations: '', goal518: { dir: 'bulk', weeks: 12 }, wake5924: '07:00', bed5924: '22:00' });
    setupFinish596();
    try { if (secretaryTour) stopSecretaryTour(); } catch (e) { }
  });
  assert(await ev(() => setup596().completed), 'setup finished');
  const p = await ev(() => ({ h: S.prep.household743, u: S.prep.usual743 }));
  assert(p.h === 4 && p.u.length === 5, JSON.stringify(p));
  await t.open();
  const plan = await ev(() => {
    const hits = {}; ['rice', 'tims', 'burgers', 'shakes', 'bannock'].forEach((k) => hits[k] = 0);
    for (const dd of plannerPeriod(today(), 'Week')) for (const s of mealTypes) {
      const x = planned(dd, s); if (!x) continue;
      for (const k in hits) { const u = fits743.USUAL.find((q) => q[0] === k); if (u[2].test(x.r[1].toLowerCase()) && (!u[3].length || u[3].includes(s))) hits[k]++; }
    }
    return hits;
  });
  const shown = Object.values(plan).filter((n) => n > 0).length;
  assert(shown >= 4, 'most of the chosen foods appear in the week: ' + JSON.stringify(plan));

  // --- Shopping covers the household
  const g = await ev(() => {
    const ds = plannerPeriod(today(), 'Week'), sum = (b) => Object.values(b).reduce((a, x) => a + x, 0);
    const four = sum(shoppingBag(ds)); S.prep.household743 = 1; const one = sum(shoppingBag(ds)); S.prep.household743 = 4;
    return { four, one };
  });
  assert(g.four > g.one * 3.5 && g.four < g.one * 5.5, 'grocery amounts scale with the household: ' + JSON.stringify(g));
  await t.tab('Planner'); await ev(() => { try { switchPlanner && 0; } catch (e) { } });
  assert(/Who are you cooking for/.test(await ev(() => prepControls())), 'Planning settings has the question');

  // --- Planned days reach the calorie target
  const fill = await ev(() => {
    const T = targets()[0]; let worst = 9, sum = 0, n = 0;
    for (const dd of plannerPeriod(today(), 'Week')) { let k = 0; for (const s of mealTypes) { const x = planned(dd, s); if (x) k += totals(recipeItems(x.r, s, true))[0]; } worst = Math.min(worst, k / T); sum += k / T; n++; }
    return { T, avg: sum / n, worst };
  });
  assert(fill.avg >= 0.93 && fill.worst >= 0.8, 'plan reaches the target: ' + JSON.stringify(fill));
});
