// 5.96.0 Workout tab redesign: session card, session plan and More all reach the app's own actions.
const { run } = require('./helpers.cjs');

run('redesign-workout', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00'); // Monday: a lifting day
  await t.user();
  await t.tab('Workout');
  const box = page.locator('#app .rd-workout');
  assert(await box.isVisible());
  assert(!(await page.locator('#recordDate').isVisible()), 'no date box');
  const card = await page.locator('.rd-session').innerText();
  assert(/TODAY.S SESSION/i.test(card) && /\d+ min · \d+:\d\d [AP]M/.test(card) && /\d+ exercises/.test(card), card);
  assert(await page.locator('.rd-session img').count(), 'exercise photo');

  // See all exercises expands the full plan with how-to details, and collapses again
  const n = +(card.match(/(\d+) exercises/) || [])[1];
  await page.locator('.rd-strength .rd-link').click();
  assert.strictEqual(await page.locator('#rdAllEx details.workout-example').count(), n, 'every exercise listed');
  await page.locator('.rd-strength .rd-link').click();
  assert.strictEqual(await page.locator('#rdAllEx *').count(), 0);

  // Warm-up opens the guided stretch
  await page.locator('.rd-step', { hasText: 'Warm-up' }).click();
  await page.waitForTimeout(300);
  assert(await page.evaluate(() => !!document.querySelector('.sheet517, #sheet517, [class*=sheet]')), 'warm-up sheet opens');
  await page.evaluate(() => { try { closeSheet517(); } catch (e) {} });

  // More keeps every old tool
  const more = await page.locator('.rd-more-list').innerText();
  for (const s of ['This week\u2019s schedule', 'Log a past workout', 'Training goals and weekly mix', 'Build my own workout', 'Cardio ideas', 'Stretch library', 'Music', 'My Gym equipment', 'Warm-up and stretch', 'Coach voice']) assert(more.includes(s), s);

  // Start workout opens the live workout (after the safety note)
  await page.locator('.rd-primary').click();
  await page.waitForTimeout(800);
  const accept = page.locator('button:visible').filter({ hasText: 'I understand and accept' });
  if (await accept.count()) await accept.last().click();
  await page.locator('#entryPanel').waitFor();
  assert(await page.locator('#entryPanel').isVisible(), 'live workout shows, not the new layout');
  assert.deepStrictEqual(t.errors, []);
});
