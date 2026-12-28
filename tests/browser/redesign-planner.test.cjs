// 6.0.0 Redesign, step 5: the Planner tab follows the approved mockup.
const { run } = require('./helpers.cjs');

run('redesign-planner', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T08:00:00'); // Thursday
  await t.user({ budget: '150' });
  await t.tab('Planner');
  await page.waitForTimeout(600);
  const box = page.locator('#app > .rd-planner');
  assert(await box.isVisible(), 'new Planner layout shows');
  assert(/Dec 14\u201320/.test(await box.locator('.wk-when').innerText()), 'week range shows');
  assert.strictEqual(await box.locator('.wk-days [data-day]').count(), 7, 'seven days');
  assert(/^Today: /.test(await box.locator('.wk-open h2').innerText()) && await box.locator('.wk-open').getAttribute('data-day') === '2026-12-17', 'today is open');
  assert(/Groceries\s+About \$\d+ of \$150 this week/.test(await box.locator('.wk-gro').innerText()), 'grocery estimate shows');
  assert.strictEqual(await page.locator('#rdMeals .wk-tile').count(), 4, 'four meals for the day');
  assert(await page.locator('.wk-do .rd-swap').isVisible(), 'the Swap button shows');
  // 7.17.0 Meals come first, then the budget and a folded eating style
  const top = (q) => page.locator(q).first().evaluate((e) => e.getBoundingClientRect().top + scrollY);
  assert(await top('#rdMeals') < await top('#app .rd-budget') && await top('#app .rd-budget') < await top('#app .ms620'), 'meals, budget, eating style');
  assert(await top('#rdMeals .wk-tile') < await page.evaluate(() => innerHeight - 100), 'the first meal shows without scrolling');
  assert(/Balanced/.test(await page.locator('#app .ms620 summary').innerText()), 'the folded card names the style');
  assert.strictEqual(await page.locator('#app .ms620-seg').isVisible(), false, 'styles are folded');
  // Recipes is one tap away, and marked as selected
  await box.locator('.rd-seg button', { hasText: 'Recipes' }).click(); await page.waitForTimeout(500);
  assert(/Recipes/.test(await page.locator('.rd-plsub .rd-seg .on, .rd-plsub .rd-seg [aria-selected=true]').first().innerText()), 'Recipes is selected');
  await page.locator('.rd-plsub .rd-seg button', { hasText: 'Week' }).click(); await page.waitForTimeout(500);
  // Over budget: said above the meals, with the cheaper styles open
  const was = await page.evaluate(() => { const b = prefs().budget; S.prep = { ...prefs(), budget: 20 }; save(); render(); return b; }); await page.waitForTimeout(500);
  assert(await page.locator('.rd-overline').isVisible() && await page.locator('#app .ms620-seg').isVisible(), 'over budget shows');
  await page.evaluate((b) => { S.prep = { ...prefs(), budget: b }; save(); render(); }, was); await page.waitForTimeout(500);
  // Pick another day
  await box.locator('.wk-row', { hasText: 'Sat 19' }).click(); await page.waitForTimeout(500);
  assert(/^Saturday: /.test(await page.locator('.wk-open h2').innerText()), 'Saturday is open');
  // Month view
  await page.locator('.rd-range').click();
  assert(await page.locator('#rdMonth').isVisible(), 'month calendar shows');
  await page.locator('.rd-range').click();
  assert(await page.locator('#rdDays').isVisible() && !(await page.locator('#rdMonth').isVisible()), 'and closes again');
  // A meal opens its actions
  await page.locator('#rdMeals .wk-tile', { hasText: 'Dinner' }).click();
  assert(/^Dinner/.test(await page.locator('#rdMeals .wk-dish').innerText()) && await page.locator('.wk-links').isVisible(), 'the meal and its actions show');
  // More
  assert.strictEqual(await page.locator('#rdPlMore').isVisible(), false, 'More starts closed');
  await page.locator('#app [data-more="Planner"] > summary').click(); // 7.17.0 a pull-down
  const more = await page.locator('#rdPlMore').innerText();
  assert.strictEqual((more.match(/Diet &/g) || []).length, 1, 'one Diet row');
  await page.evaluate(() => render()); await page.waitForTimeout(500);
  assert(await page.locator('#rdPlMore').isVisible(), 'More stays open after a redraw');
  for (const l of ['Days and times', 'Meals by name', 'Planner settings', 'Diet & eating style']) assert(more.includes(l), 'More has ' + l);
  // Grocery list keeps the new header and switcher
  await page.locator('.wk-gro button', { hasText: 'Open list' }).click(); await page.waitForTimeout(500);
  assert(await page.locator('#app > .rd-plsub').isVisible(), 'Groceries has the new header');
  assert.strictEqual(await page.locator('#app > h2.lu-banner').isVisible(), false, 'old banner hidden');
  assert(/Groceries/.test(await page.locator('.rd-plsub .rd-seg .on, .rd-plsub .rd-seg [aria-selected=true]').first().innerText()), 'Groceries is selected');
  await page.locator('.rd-plsub .rd-seg button', { hasText: 'Week' }).click(); await page.waitForTimeout(500);
  assert(await page.locator('#app > .rd-planner').isVisible(), 'back to the week');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
