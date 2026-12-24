// 6.7.0 Month meal planner and your own calorie and macro targets.
const { run } = require('./helpers.cjs');

run('mealmonth', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T13:00:00'); // Monday
  await t.open();
  await t.user();
  const est = await page.evaluate(() => targets());

  // Full coach: Food > More > Meal planner still opens the Planner; the month asks before taking over
  await page.evaluate(() => mealmonth660.open());
  await page.locator('#sheet517 .mm660').waitFor();
  assert(/plans your meals/.test(await page.locator('#sheet517').innerText()), 'asks before taking over');
  await page.locator('#sheet517 button', { hasText: 'I\u2019ll plan my meals' }).click();
  await page.locator('#sheet517 .mm660 .mp650-wk').first().waitFor();
  let st = await page.evaluate(() => ({ food: S.self543.food, lv: coachLevel630.level() }));
  assert.deepStrictEqual(st, { food: 1, lv: 'partial' }, 'taking over makes meals mine (Partial)');
  assert.strictEqual(await page.locator('#sheet517 .mp650-wk').count(), 4, 'four weeks');
  assert(/REP YOUR WORLD\u2019S ESTIMATE/.test(await page.locator('#sheet517 .mm660-tg').innerText()), 'shows MyFit estimate');

  // Own targets: 1,000 kcal floor stops saving; a normal target saves and carbs fill the rest
  await page.locator('#sheet517 .mm660-tg').click();
  await page.locator('#mm660k').fill('900');
  assert(/too low to plan here/.test(await page.locator('#mm660live').innerText()), 'below 1,000 kcal is stopped');
  await page.locator('#sheet517 button', { hasText: 'Save my targets' }).click();
  assert.strictEqual(await page.evaluate(() => S.profile.myTargets660 || null), null, 'not saved below 1,000');
  await page.locator('#mm660k').fill('2400');
  await page.locator('#mm660p').fill('180');
  await page.locator('#mm660f').fill('40');
  assert(/Fat under 20%/.test(await page.locator('#mm660live').innerText()), 'low fat note');
  await page.locator('#mm660f').fill('70');
  assert(/Carbs: 263 g/.test(await page.locator('#mm660live').innerText()), 'carbs fill the rest: (2400-720-630)/4');
  await page.locator('#sheet517 button', { hasText: 'Save my targets' }).click();
  await page.locator('#sheet517 .mm660 .mp650-wk').first().waitFor();
  assert.deepStrictEqual(await page.evaluate(() => targets()), [2400, 180, 263, 70], 'targets() returns my numbers');
  assert(/YOUR OWN TARGETS/.test(await page.locator('#sheet517 .mm660-tg').innerText()), 'month shows own targets');

  // Choose a meal from the month: tap Tuesday of week 1, pick a breakfast
  await page.locator('#sheet517 .mm660-strip').first().locator('button').nth(1).click();
  await page.locator('#sheet517 .sl544').first().click();          // Breakfast slot
  await page.locator('#sheet517 #list544 .pk543').first().click(); // preview
  await page.locator('#sheet517 button', { hasText: /^Choose for Breakfast/ }).click();
  await page.waitForTimeout(200);
  st = await page.evaluate(() => S.self543.mp['2026-12-22|Breakfast'] || null);
  assert(st, 'breakfast chosen for Tuesday');
  // Close the day: back on the month, with the day showing 1/4
  await page.locator('#sheet517 button', { hasText: 'Close' }).last().click();
  await page.locator('#sheet517 .mm660 .mp650-wk').first().waitFor();
  assert(/1\/4/.test(await page.locator('#sheet517 .mm660-strip').first().locator('button').nth(1).innerText()), 'Tuesday shows 1/4');

  // Fill week 1 from a template, then save Wednesday as a day and place it on week 3 Monday
  await page.locator('#sheet517 .mp650-wk').first().locator('button', { hasText: 'Fill from a template' }).click();
  await page.locator('#sheet517 .pk543').first().click();
  await page.locator('#sheet517 .mm660 .mp650-wk').first().waitFor();
  const wed = await page.evaluate(() => ['Breakfast', 'Lunch', 'Snack', 'Dinner'].map((m) => S.self543.mp['2026-12-23|' + m]));
  assert(wed.every(Boolean), 'template fills every meal');
  await page.locator('#sheet517 button', { hasText: 'Save a day' }).click();
  await page.locator('#sheet517 .pk543', { hasText: 'Wednesday Dec 23' }).click();
  await page.locator('#mm660n').fill('Training day');
  await page.locator('#sheet517 button', { hasText: /^Save$/ }).click();
  await page.locator('#sheet517 .mp650-say').waitFor();
  await page.locator('#sheet517 .mm660-strip').nth(2).locator('button').first().click();
  await page.waitForTimeout(200);
  st = await page.evaluate(() => ['Breakfast', 'Lunch', 'Snack', 'Dinner'].map((m) => S.self543.mp['2027-01-04|' + m]));
  assert.deepStrictEqual(st, wed, 'saved day placed on week 3 Monday');

  // Copy week 1 to the weeks after
  await page.locator('#sheet517 button', { hasText: 'Stop placing' }).click();
  await page.locator('#sheet517 .mp650-wk').first().locator('button', { hasText: 'Copy to the weeks after' }).click();
  await page.locator('#sheet517 button', { hasText: /^Copy$/ }).click();
  await page.locator('#sheet517 .mm660 .mp650-wk').first().waitFor();
  st = await page.evaluate(() => ({ a: S.self543.mp['2026-12-23|Dinner'], b: S.self543.mp['2027-01-13|Dinner'], i: mealmonth660._t.dayInfo('2027-01-13') }));
  assert.strictEqual(st.b, st.a, 'week 4 Wednesday copies week 1');
  assert(st.i.n === 4 && st.i.k > 0, 'copied day has calories');

  // Food tab: My meals card with today's meals and both buttons
  await page.evaluate(() => closeSheet517());
  await t.tab('Food');
  await page.waitForTimeout(300);
  const card = page.locator('#app .mm660-card');
  assert.strictEqual(await card.count(), 1, 'Food tab shows My meals');
  assert(/My month/.test(await card.innerText()) && /My targets/.test(await card.innerText()), 'card has My month and My targets');
  assert(/2,400 kcal/.test(await page.locator('#app .rd-kcal').innerText()), 'Food numbers use my target');
  // Back to MyFit's estimate
  await card.locator('button', { hasText: 'My targets' }).click();
  await page.locator('#sheet517 button', { hasText: 'Use Rep Your World\u2019s estimate instead' }).click();
  assert.deepStrictEqual(await page.evaluate(() => targets()), est, 'estimate restored');
  await t.open();
  assert.strictEqual(await page.evaluate(() => S.mealmonth660.days.length), 1, 'saved day kept after reload');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
