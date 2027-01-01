// 7.55.1 Setup's equipment list says what is ticked, and every weekly total agrees in someone's first week.
const { run } = require('./helpers.cjs');
run('firstweek', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a);
  // 1. Choosing a place ticks its usual pieces; the heading counts them and the list stays folded.
  await t.open(); await ev(() => { setupField596('sex', 'male'); setupGo596(5); }); await page.waitForTimeout(400);
  const gear = () => ev(() => { const d = document.querySelector('[data-sl=equipment]'); return [d.querySelector('summary').textContent.replace(/\s+/g, ' ').trim(), d.open, document.querySelectorAll('[data-training-gear]:checked').length]; });
  assert.deepStrictEqual(await gear(), ['Equipment choose where you train first', false, 0]);
  for (const [place, n] of [['gym', 21], ['home', 2], ['homegym', 5]]) {
    await page.selectOption('#trainingLocation', place);
    assert.deepStrictEqual(await gear(), ['Equipment ' + n + ' ticked · tap to change', false, n], place);
    assert.strictEqual(await ev(() => setup596().draft.trainingGear.length), n, place + ' is saved');
  }
  await page.selectOption('#trainingLocation', 'none'); assert.deepStrictEqual(await gear(), ['Equipment none needed', false, 0]);
  // Opened and changed by hand: it counts along, and a redraw keeps both.
  await page.selectOption('#trainingLocation', 'homegym'); await page.locator('[data-sl=equipment] > summary').click();
  await page.locator('[data-training-gear][value=barbell]').click();
  assert.deepStrictEqual(await gear(), ['Equipment 4 ticked · tap to change', true, 4]);
  await ev(() => render()); await page.waitForTimeout(200); assert.deepStrictEqual(await gear(), ['Equipment 4 ticked · tap to change', true, 4]);

  // 2. Joined on Wednesday, trained that day, food logged on both days. It is Thursday.
  await t.reset(); await t.at('2026-12-31T18:00:00'); await t.user({ days: 5 });
  await ev(() => {
    S.joined734 = '2026-12-30'; S.setup596.approved = '2026-12-30'; S.work['2026-12-30|Goblet squat'] = { sets: 3, reps: 10, weight: 50 };
    S.meals['2026-12-30'] = [{ name: 'x', items: [] }]; S.meals['2026-12-31'] = [{ name: 'y', items: [] }]; save(); render();
  });
  const all = async (tab) => { await t.tab(tab); await page.waitForTimeout(700); return ev(() => document.getElementById('app').textContent.replace(/\s+/g, ' ')); };
  const totals = async (done, plan, food) => {
    const w = await ev(() => redesign596.week()); assert.deepStrictEqual([w.done, w.plan, w.food], [done, plan, food]);
    assert((await all('Coach')).includes('Workouts ' + done + ' / ' + plan + ' · Food logs ' + food + ' / 7'), 'Coach');
    assert((await all('Profile')).includes(done + ' / ' + plan + 'Workouts' + food + ' / 7Food logs'), 'Front Desk');
    const home = await all('Home'); assert(home.includes(done + ' of ' + plan + ' workouts this week') && home.includes(done + ' of ' + plan + ' lifts'), 'Today');
  };
  await totals(1, 3, 2);
  const coach = await all('Coach');
  assert(!/0 of \d strength days|0\/\d planned strength/.test(coach), 'nothing is counted against them from before they joined');
  assert(/No strength days were planned that week/.test(coach), 'the recap says so');

  // 3. A full week later the whole week counts, in all three places.
  await t.at('2027-01-07T18:00:00'); await ev(() => render()); await totals(0, 5, 0);
  assert(/[0-5]\/[45] planned strength days/.test(await all('Coach')), 'the last seven days count again');

  // 4. Their own plan: only the days since they joined are "still open".
  await t.at('2026-12-31T18:00:00');
  await ev(() => { S.self543 = { m: 'self', wk: 1, food: 0, ask: 0 }; self543.set(1, 0); S.self543.days.forEach((d) => { d.t = 'S'; d.m = ['Goblet squat|3|10']; }); save(); render(); });
  assert(/Planned sessions done1 of 2/.test(await all('Home')), 'own plan: Wednesday and today');
  t.noErrors();
});
