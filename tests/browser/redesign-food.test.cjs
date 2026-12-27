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
  assert(/750 ml of [\d,]+ ml/.test(txt), 'water in ml');
  assert(/Banana/.test(await page.locator('.rd-log').innerText()), 'logged meals listed');
  assert(!(await page.locator('#recordDate').isVisible()), 'no date box on Food');

  // Water buttons
  await page.locator('.rd-water .rd-plus').click();
  assert(/1,000 ml of [\d,]+ ml/.test(await page.locator('.rd-water').innerText()));

  // One way in, with photo and barcode beside it
  for (const l of ['Snap meal', 'Add food by hand']) assert(await page.locator(`.rd-addfood [aria-label="${l}"]`).isVisible(), l + ' shortcut');
  assert(await page.locator('.rd-addfood', { hasText: 'Add food' }).isVisible(), 'Add food button');
  await page.waitForTimeout(300); // let the redraw after the water tap settle, as a person would

  // More list keeps the old extras
  await page.locator('#app .rd-more > summary').click(); // 7.17.0 a pull-down
  const more = await page.locator('.rd-more-list').innerText();
  for (const s of ['I\'m hungry', 'Meal planner', 'Quick meal ideas', 'Nutrition details', 'Daily meal schedule']) assert(more.includes(s), s + ' in More: ' + more);

  // Delete the logged meal with its own button
  await page.locator('.rd-log button', { hasText: '×' }).click();
  await page.waitForTimeout(300);
  assert(/No meals logged/.test(await page.locator('.rd-log').innerText()), 'meal deleted');

  // View recipe opens the planner recipe page
  await page.locator('.rd-idea button', { hasText: 'Recipe' }).click();
  assert.strictEqual(await page.evaluate(() => [tab, plannerTab].join('/')), 'Planner/Detail');
  await t.tab('Food');

  // Swap works from here too, and stays on Food
  const was = await page.locator('.rd-idea h3').innerText();
  await page.locator('.rd-idea button', { hasText: 'Swap' }).click();
  await page.locator('.sw715-row').first().click();
  const sure = page.locator('#sheet517 button', { hasText: 'Swap anyway' });
  if (await sure.count()) await sure.click();
  await page.waitForTimeout(600);
  assert.strictEqual(await page.evaluate(() => tab), 'Food');
  assert.notStrictEqual(await page.locator('.rd-idea h3').innerText(), was, 'meal swapped');
  await page.locator('.rd-idea .sw715-undo button').click();
  await page.waitForTimeout(300);
  assert.strictEqual(await page.locator('.rd-idea h3').innerText(), was, 'undone');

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
