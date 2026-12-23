// 6.6.0 Month workout planner for people who plan their own workouts.
const { run } = require('./helpers.cjs');

run('monthplan', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T13:00:00'); // Monday
  await t.open();
  await t.user();
  // Full coach: the Workout tab offers to plan your own, and the sheet asks before taking over
  await t.tab('Workout');
  await page.locator('#app .rd-more > summary').click(); // 7.17.0 a pull-down
  await page.locator('#app .rd-more-list button', { hasText: 'Plan my own workouts' }).click();
  await page.locator('#sheet517 .mp650').waitFor();
  assert(/Right now .* plans your workouts/.test(await page.locator('#sheet517').innerText()), 'asks before taking over');
  await page.locator('#sheet517 button', { hasText: 'I\u2019ll plan my workouts' }).click();
  await page.waitForTimeout(300);
  let st = await page.evaluate(() => ({ wk: S.self543.wk, lv: coachLevel630.level() }));
  assert.deepStrictEqual(st, { wk: 1, lv: 'partial' }, 'taking over makes workouts mine (Partial)');
  const sheet = page.locator('#sheet517 .mp650');
  await sheet.waitFor();
  assert.strictEqual(await sheet.locator('.mp650-wk').count(), 4, 'four weeks shown');
  assert(/Week 1[\s\S]*Dec 21–27/.test(await sheet.innerText()), 'week 1 is this week');
  const base = await page.evaluate(() => S.self543.days.map((d) => d.t).join(''));

  // Edit Monday of week 2: make it rest, save, back on the month
  await sheet.locator('.mp650-wk').nth(1).locator('.mp650-strip button').first().click();
  await page.locator('#sheet517 .seg543 button', { hasText: 'Rest' }).click();
  await page.locator('#sheet517 button', { hasText: 'Save my week' }).click();
  await page.locator('#sheet517 .mp650').waitFor();
  st = await page.evaluate(() => {
    const w = monthplan650._t.weekOf;
    return { w1: w('2026-12-21').map((d) => d.t).join(''), w2: w('2026-12-28').map((d) => d.t).join(''), now: S.self543.days.map((d) => d.t).join('') };
  });
  assert.strictEqual(st.w1, base, 'week 1 unchanged');
  assert.strictEqual(st.w2, 'R' + base.slice(1), 'week 2 Monday is rest');
  assert.strictEqual(st.now, base, 'this week (what the app reads) unchanged');

  // Cancel from the editor restores this week
  await page.locator('#sheet517 .mp650-wk').nth(2).locator('.mp650-strip button').nth(2).click();
  await page.locator('#sheet517 button', { hasText: 'Cancel' }).click();
  await page.locator('#sheet517 .mp650').waitFor();
  assert.strictEqual(await page.evaluate(() => S.self543.days.map((d) => d.t).join('')), base, 'cancel keeps this week');

  // Save a routine and place it on week 3 Sunday
  await page.locator('#sheet517 button', { hasText: 'Save a day as a routine' }).click();
  const first = page.locator('#sheet517 .pk543').first();
  const rname = (await first.locator('span').first().innerText()).split('\n')[0].trim();
  await first.click();
  await page.locator('#sheet517 .mp650-say').waitFor();
  await page.locator('#sheet517 .mp650-wk').nth(2).locator('.mp650-strip button').nth(6).click();
  await page.waitForTimeout(200);
  st = await page.evaluate(() => monthplan650._t.weekOf('2027-01-04')[6]);
  assert.strictEqual(st.t, 'S', 'placed routine is a workout'); assert.strictEqual(st.n, rname, 'placed routine has its name');
  // Rest places too
  await page.locator('#sheet517 .mp650-chips button', { hasText: 'Rest' }).click();
  await page.locator('#sheet517 .mp650-wk').nth(2).locator('.mp650-strip button').nth(0).click();
  await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => monthplan650._t.weekOf('2027-01-04')[0].t), 'R', 'tapping with Rest selected makes a rest day');
  await page.locator('#sheet517 button', { hasText: 'Stop placing' }).click();

  // Copy week 1 to the rest, week 4 lighter
  await page.locator('#sheet517 button', { hasText: 'Copy week 1 to the weeks after' }).click();
  await page.locator('#sheet517 button', { hasText: 'make week 4 lighter' }).click();
  await page.locator('#sheet517 .mp650').waitFor();
  st = await page.evaluate(() => {
    const w = monthplan650._t.weekOf, sets = (x) => x.reduce((n, d) => n + (d.t === 'S' ? d.m.reduce((k, r) => k + +r.split('|')[1], 0) : 0), 0);
    return { w1: sets(w('2026-12-21')), w2: sets(w('2026-12-28')), w4: sets(w('2027-01-11')), w4n: w('2027-01-11').find((d) => d.t === 'S').n, w5: sets(w('2027-01-18')), w2t: w('2026-12-28').map((d) => d.t).join('') };
  });
  assert.strictEqual(st.w2, st.w1, 'week 2 copies week 1'); assert.strictEqual(st.w2t, base, 'week 2 Monday edit replaced by the copy');
  assert(st.w4 < st.w1, 'week 4 has fewer sets'); assert(/· light$/.test(st.w4n), 'week 4 days are marked light');
  assert.strictEqual(st.w5, st.w1, 'the week after the month is back to normal');

  // Viewing a later week: the app's plan follows it
  await page.evaluate(() => { tab = 'Planner'; plannerDate = '2027-01-11'; render(); });
  st = await page.evaluate(() => ({ n: S.self543.days.find((d) => d.t === 'S').n }));
  assert(/· light$/.test(st.n), 'the Planner on week 4 reads the lighter week');
  await page.evaluate(() => { plannerDate = '2026-12-21'; tab = 'Workout'; render(); });
  assert(!/· light$/.test(await page.evaluate(() => S.self543.days.find((d) => d.t === 'S').n)), 'back on this week');

  // The Workout tab shows My month; reload keeps the plan
  await page.evaluate(() => closeSheet517());
  await t.tab('Workout');
  assert(await page.locator('#app .rd-month').count() === 1, 'Workout tab shows My month');
  await t.open();
  assert.strictEqual(await page.evaluate(() => Object.keys(S.month650.weeks).length >= 4 && S.month650.routines.length), 1, 'month and routine saved');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
