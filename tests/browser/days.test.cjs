// 6.8.1: workout days (strength + cardio) match the days chosen in setup, and the Workout tab says how they were split.
const { run } = require('./helpers.cjs');

run('days', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  const week = () => page.evaluate(() => {
    const p = c537._t.weekPlan().plan;
    return { s: p.filter((d) => d.main === 'S').length, c: p.filter((d) => d.main === 'C').length, fin: p.filter((d) => d.fin).length, note: c537._t.mixNote() };
  });
  const cases = [
    [3, { goals: ['fat', 'heart'], main: 'fat' }, 2, 1],
    [4, { goals: ['fat'], main: 'fat' }, 3, 1],
    [4, { goals: ['fat', 'heart'], main: 'fat' }, 2, 2],
    [5, { goals: ['flex', 'heart'], main: 'flex' }, 2, 3],
    [3, { goals: ['muscle'], main: 'muscle' }, 3, 0],
    [5, { goals: ['muscle'], main: 'muscle' }, 5, 0]
  ];
  let first = true;
  for (const [days, train, s, c] of cases) {
    if (!first) await page.evaluate(() => localStorage.clear());
    first = false;
    await t.user({ days, goal: 'cut' });
    await page.evaluate((train) => { S.train537 = Object.assign(S.train537 || {}, train); save(); }, train);
    const w = await week();
    assert.strictEqual(w.s + w.c, days, `${days} days, ${train.main}: ${w.s} strength + ${w.c} cardio`);
    assert.deepStrictEqual([w.s, w.c], [s, c], `${days} days, ${train.main}`);
    assert(w.note.text.startsWith(`You chose ${days} days: ${s} strength`), w.note.text);
  }

  // The 40-year-old: 3 days to lose fat. The Workout tab explains, and one tap trades cardio for strength.
  await page.evaluate(() => localStorage.clear());
  await t.user({ days: 3, goal: 'cut' });
  await page.evaluate(() => { S.train537 = Object.assign(S.train537 || {}, { goals: ['fat', 'heart'], main: 'fat' }); save(); });
  await t.tab('Workout');
  const txt = await t.text();
  assert(txt.includes('You chose 3 days: 2 strength and 1 cardio.'), 'split shown');
  assert(txt.includes('works best with cardio'), 'reason shown');
  await page.click('.rd-mix button:has-text("More strength, less cardio")');
  await page.waitForTimeout(300);
  const after = await week();
  assert.deepStrictEqual([after.s, after.c], [3, 0], 'all three days lift after the tap');
  assert(after.fin >= 1, 'cardio kept as finishers');
  assert(!(await page.$('#sheet517:not([hidden]) .panel517')), 'no sheet left open');
});
