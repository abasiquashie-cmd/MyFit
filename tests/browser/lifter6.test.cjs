// 6.9.1: 6 training days, no "How do you want to use MyFit?" card during a live workout, plate calculator,
// Progress page title line.
const { run } = require('./helpers.cjs');
const U = { sex: 'male', age: '29', height: '180', weight: '185', days: 6, time: '06:00', equipment: 'gym', level680: 'adv', goal: 'bulk', goal518: { dir: 'bulk', weeks: 16 }, otherTargets: [{ dir: 'bulk', weeks: 16 }], coach: 3 };

run('lifter6', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T06:00:00');
  await t.user(U);
  const w = await page.evaluate(() => ({ days: S.profile.days, sched: schedule(), plan: c537._t.weekPlan().plan.map((d) => d.main) }));
  assert.strictEqual(+w.days, 6);
  assert.deepStrictEqual(w.sched, ['push', 'pull', 'lower', 'push', 'pull', 'posterior', 'rest']);
  assert.strictEqual(w.plan.filter((m) => m === 'S').length, 6, 'six lifting days: ' + w.plan);

  // Beginners who choose 6 days lift 5 and do cardio on the 6th.
  const b = await page.evaluate(() => { S.train537.level = 'beginner'; S.train537.adv = 0; const p = c537._t.weekPlan().plan.map((d) => d.main); S.train537.level = 'exp'; S.train537.adv = 1; return p; });
  assert.strictEqual(b.filter((m) => m === 'S').length, 5, 'beginner lifts 5: ' + b);
  assert.strictEqual(b.filter((m) => m === 'S' || m === 'C').length, 6, 'six workout days: ' + b);

  // Plates.
  const pl = await page.evaluate(() => [135, 190, 315, 45, 137.5].map((x) => warmup687.plateText(x)));
  assert.deepStrictEqual(pl, ['Each side: 1 plate', 'Each side: 1 plate + 25 + 2.5 lb', 'Each side: 3 plates', 'Empty bar', '']);

  // Live workout: plate line under the weight box, no usage card.
  await page.evaluate(() => { if (S.self543) delete S.self543.asked; });
  await t.tab('Workout');
  await page.locator('#app button', { hasText: 'Start workout' }).first().click(); await page.waitForTimeout(500);
  const acc = page.getByText('I understand and accept · Start workout'); if (await acc.count()) { await acc.click(); await page.waitForTimeout(500); }
  { const sk = page.locator('#sheet517 button:visible', { hasText: 'Skip' }); await sk.first().waitFor({ timeout: 2500 }).catch(() => {}); if (await sk.count()) { await sk.first().click(); await page.waitForTimeout(150); } } // 6.9.5 warm-up offer
  const st = page.locator('button:visible', { hasText: 'Start workout' }); if (await st.count()) { await st.last().click(); await page.waitForTimeout(500); }
  await page.evaluate(() => { warmstep754.fold(true); liveQuick725.paint(); }); // the folded list; the steps are in betweenlifts
  await page.fill('#entryLoad', '225'); await page.waitForTimeout(300);
  const live = await page.evaluate(() => ({ mode: entryMode, pl: (document.querySelector('#app .pl691') || {}).textContent || '', ask: !!document.querySelector('#app .ask543') }));
  assert.strictEqual(live.mode, 'live');
  assert.strictEqual(live.pl, 'Each side: 2 plates');
  assert(!live.ask, 'no usage card on the live workout');

  // Progress page.
  await page.evaluate(() => { tab = 'Progress'; render(); }); await page.waitForTimeout(300);
  const pg = await page.evaluate(() => ({ head: (document.querySelector('#app .rd-pghead h1') || {}).textContent, rd: getComputedStyle(document.getElementById('recordDate')).display }));
  assert.strictEqual(pg.head, 'Progress');
  assert.strictEqual(pg.rd, 'none');
  assert.deepStrictEqual(t.errors, []);
});
