// Setup asks wake-up, bedtime and height in feet and inches; meal times are built from the day;
// the profile editor converts feet and inches and updates the calorie target.
const { run } = require('./helpers.cjs');

run('profile', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T09:00:00');
  await t.open();
  // Walk to the profile and training steps of setup and check the fields.
  await page.evaluate(() => { const s = setup596(); s.step = 3; render(); });
  assert.strictEqual(await page.locator('.ht5922 [data-ft]').count(), 1, 'setup asks height in feet');
  await page.fill('.ht5922 [data-ft]', '5');
  await page.fill('.ht5922 [data-in]', '7');
  assert.strictEqual(await page.evaluate(() => setup596().draft.height), '170.2', '5′7″ saved as 170.2 cm');
  await page.evaluate(() => { const s = setup596(); s.step = 5; render(); });
  const asks = await page.evaluate(() => [...document.querySelectorAll('label[data-myday]')].map((l) => l.getAttribute('aria-label') || l.innerText));
  assert.deepStrictEqual(asks.map((s) => s.trim()), ['What time do you usually wake up?', 'What time do you usually go to bed?']);

  await t.user({ wake5924: '06:00', bed5924: '22:30', time: '17:30' });
  const r = await page.evaluate(() => rhythm());
  assert.deepStrictEqual([r.wake, r.bed, r.starts[0], r.starts[2], r.starts[4]], ['06:00', '22:30', '06:30', '12:00', '19:30'], 'meals built from the day');

  await t.tab('Profile');
  await page.evaluate(() => profileEdit597());
  await page.waitForTimeout(200);
  assert.deepStrictEqual([await page.inputValue('.ht5922 [data-ft]'), await page.inputValue('.ht5922 [data-in]')], ['5', '10'], '178 cm shown as 5′10″');
  const kcal = () => page.evaluate(() => targets()[0]);
  const before = await kcal();
  await page.fill('.ht5922 [data-ft]', '6');
  await page.fill('.ht5922 [data-in]', '0');
  await page.evaluate(() => updateGoals());
  await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => S.profile.height), 182.9, '6′0″ saved as 182.9 cm');
  assert(await kcal() > before, 'taller means a higher calorie target');
  await page.evaluate(() => profileEdit597());
  await page.fill('.ht5922 [data-ft]', '3');
  await page.evaluate(() => updateGoals());
  assert(t.alerts.some((a) => /4′0″ and 7′6″/.test(a)) || /4′0″ and 7′6″/.test(await t.text()), 'out-of-range height is refused with the range (7.40.0 shows messages in the app, not pop-ups)');
  assert.strictEqual(await page.evaluate(() => S.profile.height), 182.9, 'and nothing changes');
  t.alerts.length = 0;
});
