// 6.0.0 Redesign, step 5: the Planner tab follows the approved mockup.
const { run } = require('./helpers.cjs');

run('redesign-planner', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T08:00:00'); // Thursday
  await t.user();
  await t.tab('Planner');
  await page.waitForTimeout(600);
  const box = page.locator('#app > .rd-planner');
  assert(await box.isVisible(), 'new Planner layout shows');
  assert(/Dec 14\u201320/.test(await box.locator('.rd-week-top').innerText()), 'week range shows');
  assert.strictEqual(await box.locator('.rd-day').count(), 7, 'seven days');
  assert(/17/.test(await box.locator('.rd-day.on').innerText()), 'today selected');
  assert(/Food this week[\s\S]*About \$\d+ of food/.test(await box.locator('.rd-budget').innerText()), 'grocery estimate shows');
  assert.strictEqual(await page.locator('#rdMeals details.meal517').count(), 4, 'four meals for the day');
  assert(await page.locator('#rdMeals .rd-swap').first().isVisible(), 'Swap buttons show');
  // Pick another day
  await box.locator('.rd-day', { hasText: '19' }).click(); await page.waitForTimeout(500);
  assert(/Sat, Dec 19/.test(await page.locator('#app > .rd-planner .rd-row-head').innerText()), 'Saturday selected');
  // Month view
  await page.locator('.rd-mini button', { hasText: 'Month' }).click();
  assert(await page.locator('#rdMonth').isVisible(), 'month calendar shows');
  await page.locator('.rd-mini button', { hasText: 'Week' }).click();
  // A meal opens its actions
  await page.locator('#rdMeals details.meal517 summary').first().click();
  assert(await page.locator('#rdMeals .planner-meal-actions').first().isVisible(), 'meal actions open');
  // More
  const more = await page.locator('#rdPlMore').innerText();
  for (const l of ['Browse recipes', 'Planner settings', 'Diet & eating style']) assert(more.includes(l), 'More has ' + l);
  // Grocery list keeps the new header and switcher
  await page.locator('.rd-budget button', { hasText: 'Grocery list' }).click(); await page.waitForTimeout(500);
  assert(await page.locator('#app > .rd-plsub').isVisible(), 'Groceries has the new header');
  assert.strictEqual(await page.locator('#app > h2.lu-banner').isVisible(), false, 'old banner hidden');
  assert(/Groceries/.test(await page.locator('.rd-plsub .rd-seg .on, .rd-plsub .rd-seg [aria-selected=true]').first().innerText()), 'Groceries is selected');
  await page.locator('.rd-plsub .rd-seg button', { hasText: 'Meals' }).click(); await page.waitForTimeout(500);
  assert(await page.locator('#app > .rd-planner').isVisible(), 'back to Meals');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
