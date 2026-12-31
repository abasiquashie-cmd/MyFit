// Workouts: Today and the Workout tab agree on length and size, the plan fills the chosen session,
// a live workout logs sets that survive a reload, and finishing shows the recap.
const { run } = require('./helpers.cjs');

run('workout', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T08:00:00'); // a Thursday: Back & biceps
  await t.user();
  await t.tab('Home');
  const today = await page.locator(':is(.rd-today-wo, .wn-wo)').innerText();
  const todayMin = +(today.match(/(\d+) min/) || [])[1];
  await t.tab('Workout');
  // 5.96.0: the redesigned session card
  const card = await page.locator('.rd-session').innerText();
  const m = [null, (card.match(/(\d+) min/) || [])[1], (card.match(/(\d+) exercises/) || [])[1]];
  assert(m[1] && m[2], 'workout card shows length and exercises: ' + card.slice(0, 120));
  assert.strictEqual(+m[1], todayMin, 'Today and Workout tab show the same length');
  assert(Math.abs(+m[1] - 60) <= 4, `fills the chosen 60-minute session (${m[1]} min)`);
  const title = (await page.locator('.rd-session h3').innerText()).trim();
  assert(today.includes(title), 'same workout title on Today: ' + title);

  await t.tab('Home');
  await page.locator(':is(.rd-today-wo, .wn-wo) .rd-primary').click();
  const accept = page.locator('button:visible').filter({ hasText: 'I understand and accept' });
  await page.waitForTimeout(800);
  if (await accept.count()) await accept.last().click();
  { const sk = page.locator('#sheet517 button:visible', { hasText: 'Skip' }); await sk.first().waitFor({ timeout: 2500 }).catch(() => {}); if (await sk.count()) { await sk.first().click(); await page.waitForTimeout(150); } } // 6.9.5 warm-up offer
  await page.locator('#entryPanel').waitFor();
  const exercises = await page.evaluate(() => (document.querySelector('.lq-at')?.innerText.match(/Exercise \d+ of (\d+)()/) || [])[1]);
  assert.strictEqual(+exercises, +m[2], 'live workout has the same number of exercises');

  const logged = () => page.evaluate(() => Object.entries(S.work).filter(([k]) => k.startsWith(today() + '|')).reduce((n, [, r]) => n + (+r.sets || 0), 0));
  for (let i = 0; i < 2; i++) {
    // wait for the set form (the rest timer can still be closing), and for each set to save before the next
    await page.waitForSelector('#entryLoad', { state: 'visible' });
    await page.fill('#entryLoad', '95');
    { const o = page.locator('#entryPanel .lq-other'); if (await o.getAttribute('aria-expanded') === 'false') await o.click(); } // 7.25.0 typing is under Other
    await page.fill('#entryReps', '10');
    await page.locator('button:visible', { hasText: /^Log set$/ }).click();
    await page.waitForFunction((n) => Object.entries(S.work).filter(([k]) => k.startsWith(today() + '|')).reduce((a, [, r]) => a + (+r.sets || 0), 0) >= n, i + 1, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(300);
    const skip = page.locator('button:visible', { hasText: /^Skip$/ });
    if (await skip.count()) await skip.click();
    await page.waitForTimeout(200);
  }
  assert.strictEqual(await logged(), 2, 'two sets saved');
  await t.open();
  assert.strictEqual(await logged(), 2, 'sets kept after reload');

  await page.waitForTimeout(500);
  await page.waitForSelector('#entryPanel', { timeout: 3000 }).catch(() => {}); // the app reopens the workout a moment after a reload; how long it takes depends on the machine
  if (!(await page.locator('#entryPanel').count())) { // reopen the workout if the app didn't already
    await t.tab('Home');
    await page.locator(':is(.rd-today-wo, .wn-wo) .rd-primary').click();
    await page.waitForTimeout(800);
    if (await accept.count()) await accept.last().click();
  { const sk = page.locator('#sheet517 button:visible', { hasText: 'Skip' }); await sk.first().waitFor({ timeout: 2500 }).catch(() => {}); if (await sk.count()) { await sk.first().click(); await page.waitForTimeout(150); } } // 6.9.5 warm-up offer
  }
  /* 7.54.1 the finished screen: it used to be read while the old panel was still showing for a moment */
  await page.waitForFunction(() => { const e = document.querySelector('#entryPanel .lq-sets'); return e && e.getClientRects().length; }, null, { timeout: 3000 });
  assert.strictEqual((await page.locator('#entryPanel .lq-sets').innerText()).split('95 lb × 10').length - 1, 2, 'logged sets shown when the workout reopens');
  await page.locator('.lq-fin').click(); await page.waitForTimeout(300); await page.locator('#sheet517 .wn-two button', { hasText: 'Finish workout' }).click(); // 7.49.0 asks while sets are left
  await page.waitForTimeout(800);
  assert(/recap|well earned|sets recorded|great work|done/i.test(await t.text()), 'finishing shows the recap');
});
