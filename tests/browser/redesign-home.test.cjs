// 5.98.0 Redesign, step 3: the Today tab follows the approved mockup.
const { run } = require('./helpers.cjs');

run('redesign-home', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T08:00:00'); // Thursday: Back & biceps
  await t.user();
  await t.tab('Home');
  const box = page.locator('#app > .rd-home');
  assert(await box.isVisible(), 'new Today layout shows');
  assert.strictEqual(await page.locator('#app > .dash').isVisible(), false, 'old dashboard is hidden');
  assert(/Today/.test(await box.locator('.rd-head h1').innerText()), 'title says Today');
  const wo = await box.locator('.rd-today-wo').innerText();
  assert(/Back & biceps/.test(wo) && /\d+ min/.test(wo), 'workout card: ' + wo.slice(0, 80));
  const rings = await box.locator('.rd-rings').innerText();
  assert(/Calories left/.test(rings) && /Sets today/.test(rings) && /Water/.test(rings), 'three rings: ' + rings);
  // Water ring adds 250 ml
  await box.locator('.rd-ring', { hasText: 'Water' }).click();
  await page.waitForTimeout(300);
  assert(/250/.test(await page.locator('#app > .rd-home .rd-rings').innerText()), 'water ring adds 250 ml');
  // Quick tiles
  for (const l of ['Snap meal', 'Log food', 'Add water', 'Log activity']) assert(await page.locator('.rd-quick button', { hasText: l }).count() === 1, 'tile ' + l);
  // Next item and full plan (drawn a moment after the page)
  await page.locator('#rdNext .rd-next h3').first().waitFor({ timeout: 5000 });
  assert(await page.locator('#rdNext .rd-next h3').count() === 1, 'next plan item shows');
  await page.locator('.rd-home button', { hasText: 'Full plan' }).click();
  await page.waitForTimeout(200);
  assert(await page.locator('#rdPlan .lu-tli').count() > 2, 'full plan opens the day timeline');
  // More list keeps the old sections
  await page.locator('#app .rd-more > summary').click(); // 7.17.0 a pull-down
  const more = await page.locator('#rdHomeMore').innerText();
  for (const l of ['Goal', 'This week']) assert(more.includes(l), 'More has ' + l);
  // Rings go to their tabs
  await page.locator('.rd-ring', { hasText: 'Calories' }).click();
  await page.waitForTimeout(300);
  assert(await page.locator('#app > .rd-food').isVisible(), 'calories ring opens Food');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
