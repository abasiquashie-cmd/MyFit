// 6.4.0 Swap opens recipes for that meal, warns about calories, and never logs the meal.
const { run } = require('./helpers.cjs');

run('swap', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T08:00:00');
  await t.user();
  await t.tab('Home');
  const before = await page.evaluate(() => ({ name: planned(today(), 'Breakfast').r[1], meals: (S.meals[today()] || []).length }));
  await page.locator('#rdNext button', { hasText: 'Swap' }).click();
  await page.locator('#sheet517 button', { hasText: 'Browse all recipes' }).click();
  await page.waitForTimeout(500);
  const finder = await page.locator('#app').innerText();
  assert(/What.s for breakfast\?/i.test(finder) && finder.includes('Instead of ' + before.name), 'Browse all recipes opens Recipes for that meal: ' + finder.slice(0, 120));
  assert(!/Describe your meal/.test(finder), 'not the log food screen');
  // Pick a different breakfast
  const cards = page.locator('.rx-card') /* 7.50.0 */;
  let picked = '';
  const cur = await page.evaluate(() => planned(today(), 'Breakfast').i);
  for (let i = 0; i < await cards.count(); i++) {
    const oc = await cards.nth(i).getAttribute('onclick'), k = +(oc.match(/\((\d+)/) || [])[1];
    const ok = await page.evaluate((k) => recipes[k] && recipes[k][4].includes('Breakfast') && canUseRecipe(k), k);
    if (k !== cur && ok && await cards.nth(i).isVisible()) { await cards.nth(i).click(); picked = await page.evaluate((k) => recipes[k][1], k); break; }
  }
  await page.waitForTimeout(400);
  await page.locator('button', { hasText: /^Use for Breakfast/ }).click();
  const sheet = page.locator('#sheet517 .sw630');
  await sheet.waitFor();
  const st = await sheet.innerText();
  assert(/Swap breakfast\?/.test(st) && /Planned day: [\d,]+ → [\d,]+ kcal/.test(st), 'warning shows the day change: ' + st);
  assert(/kcal target/.test(st) && /protein/.test(st), 'mentions target and protein');
  // Pick another keeps the plan
  await sheet.locator('button', { hasText: 'Pick another' }).click();
  await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => planned(today(), 'Breakfast').r[1]), before.name, 'Pick another keeps the plan');
  // Swap anyway changes it, returns to Today, logs nothing
  await page.locator('button', { hasText: /^Use for Breakfast/ }).click();
  await page.locator('#sheet517 .sw630 button', { hasText: 'Swap anyway' }).click();
  await page.waitForTimeout(500);
  const after = await page.evaluate(() => ({ name: planned(today(), 'Breakfast').r[1], meals: (S.meals[today()] || []).length, tab }));
  assert.notStrictEqual(after.name, before.name, 'breakfast changed to ' + after.name + ' picked ' + picked.slice(0, 80) + ' mp ' + JSON.stringify(await page.evaluate(() => [S.manualPlan, mealType, day()])));
  assert.strictEqual(after.meals, before.meals, 'nothing was logged');
  assert.strictEqual(after.tab, 'Home', 'back on Today');
  await page.locator('#app > .rd-home').waitFor();
  assert(await page.locator('#app > .rd-home').isVisible(), 'Today shows again');
  // A big fixed-portion swap warns that the day will be off
  const warn = await page.evaluate(() => {
    tab = 'Planner'; mealType = 'Snack';
    const T = targets()[0], i = recipes.findIndex((r) => r[4].includes('Snack') && canUseRecipe(recipes.indexOf(r)) && totals(recipeItems(r, 'Snack', true))[0] > T * 0.25);
    if (i < 0) return 'none';
    swapRecipe(i, true);
    return document.querySelector('#sheet517 .sw630-warn')?.innerText || 'no warning';
  });
  assert(warn === 'none' || /over your target/.test(warn), 'big snack warns: ' + warn);
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
