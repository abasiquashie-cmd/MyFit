// 6.1.0 Redesign, step 6: the Profile tab and top bar follow the approved mockup.
const { run } = require('./helpers.cjs');

run('redesign-profile', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T08:00:00');
  await t.user();
  assert.strictEqual(await page.locator('#activeProfileButton').isVisible(), false, 'top bar has no profile button');
  await t.tab('Profile');
  await page.waitForTimeout(600);
  assert(await page.locator('#app > .rd-profile .rd-hero').isVisible(), 'Profile banner header');
  assert.strictEqual(await page.locator('#app > h2.lu-banner').isVisible(), false, 'old banner hidden');
  const stats = await page.locator('.rd-pstats').innerText();
  assert(/185 lb[\s\S]*Latest weight/.test(stats) && /0 \/ 5[\s\S]*Workouts/.test(stats) && /0 \/ 7[\s\S]*Food logs/.test(stats), 'stats: ' + stats);
  // Logging food updates the food-log count
  await page.evaluate(() => { tab = 'Home'; plannedEat('Breakfast'); tab = 'Profile'; render(); });
  await page.waitForTimeout(300);
  assert(/1 \/ 7/.test(await page.locator('.rd-pstats').innerText()), 'food log counted');
  // Progress / My plan / App still switch
  await page.locator('.lu-seg button', { hasText: 'My plan' }).click(); await page.waitForTimeout(200);
  assert(/Coaching: Full coach/.test(await page.locator('#app .ph524').innerText()), 'My plan pane');
  // Switch profile lives on the Profile header
  await page.locator('.rd-switch').click(); await page.waitForTimeout(400);
  assert(/Create new profile/.test(await page.locator('#app').innerText()), 'Switch profile opens profiles');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
