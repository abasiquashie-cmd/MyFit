// 5.96.0 Food tab redesign: the new layout shows today's numbers, and every action still works.
const { run } = require('./helpers.cjs');

run('redesign-food', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T12:30:00');
  await t.user();
  await page.evaluate(() => {
    S.meals = { [today()]: [{ items: [{ name: 'Banana', k: 89, p: 1.1, c: 22.8, f: 0.3, g: 100, fibre: 2.6 }] }] };
    S.hydration = { [today()]: 750 }; save();
  });
  await t.tab('Food');
  const box = page.locator('#app .rd-food');
  assert(await box.isVisible(), 'new Food layout shows');
  const txt = await box.innerText();
  assert(/^Food/.test(txt.trim()), txt.slice(0, 40));
  assert(/89 \/ [\d,]+ kcal logged/.test(txt), 'calories logged');
  assert(/3 g\s*Fibre/.test(txt), 'fibre from logged food');
  assert(/750 ml of 2,000 ml/.test(txt), 'water in ml');
  assert(/Banana/.test(await page.locator('.rd-log').innerText()), 'logged meals listed');
  assert(!(await page.locator('#recordDate').isVisible()), 'no date box on Food');

  // Water buttons
  await page.locator('.rd-water .rd-plus').click();
  assert(/1,000 ml of 2,000 ml/.test(await page.locator('.rd-water').innerText()));

  // More ways opens the other logging methods in place
  await page.waitForTimeout(300); // let the redraw after the water tap settle, as a person would
  await page.locator('.rd-row-head .rd-link', { hasText: 'More ways' }).click();
  await page.waitForSelector('#rdWays details[open]', { timeout: 2000 }).catch(() => {});
  assert(await page.locator('#rdWays details[open]').count(), 'more ways open');
  assert(await page.locator('#rdWays button[onclick*="voice"]').isVisible(), 'voice logging reachable');

  // More list keeps the old extras
  const more = await page.locator('.rd-more-list').innerText();
  for (const s of ['Meal planner', 'Nutrition details', 'Daily meal schedule']) assert(more.includes(s), s + ' in More: ' + more);

  // Delete the logged meal with its own button
  await page.locator('.rd-log button', { hasText: '×' }).click();
  await page.waitForTimeout(300);
  assert(/No meals logged/.test(await page.locator('.rd-log').innerText()), 'meal deleted');

  // View recipe opens the planner recipe page
  if (await page.locator('.rd-idea .rd-link').count()) {
    await page.locator('.rd-idea .rd-link', { hasText: 'View recipe' }).click();
    assert.strictEqual(await page.evaluate(() => [tab, plannerTab].join('/')), 'Planner/Detail');
    await t.tab('Food');
  }
  // Diary tab
  await page.locator('.rd-seg button', { hasText: 'Diary' }).click();
  assert.strictEqual(await page.evaluate(() => foodPage), 'Diary');
  await page.evaluate(() => foodOpen('Today'));
  // A past day picked elsewhere shows a way back
  await page.evaluate(() => { document.getElementById('date').value = '2026-12-19'; render(); });
  assert(/Showing/.test(await page.locator('.rd-past').innerText()));
  await page.locator('.rd-past button').click();
  assert.strictEqual(await page.locator('.rd-past').count(), 0);
  assert.deepStrictEqual(t.errors, []);
});
