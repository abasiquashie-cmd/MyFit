// Workouts follow the schedule: a night-shift schedule set to "Move workouts to other days"
// moves sessions off its nights to free days still ahead, and Today says so.
const { run } = require('./helpers.cjs');

run('train', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-14T09:00:00'); // Monday, the whole week ahead
  await t.user({ days: 4 }); // 4 lift days; with nights Tue–Thu there are exactly 4 free days left
  const before = await page.evaluate(() => schedule().join(' '));
  await page.evaluate(() => { myday5924.open(); myday5925.add('night'); });
  // The night template moves workouts by default; the setting shows when editing that schedule.
  await page.evaluate(() => myday5925.edit('night'));
  assert.strictEqual(await page.locator('#md_train').inputValue(), 'move', 'night shifts move workouts by default');
  assert(/Workouts on Night shift days/.test(await page.locator('.md5924').innerText()));
  // Tue, Wed, Thu on nights.
  for (const i of [1, 2, 3]) await page.selectOption('#md_w' + i, 'night');
  await page.evaluate(() => myday5925.week());
  const after = await page.evaluate(() => schedule());
  const heavy = k => k !== 'rest' && k !== 'mobility';
  assert(after.slice(1, 4).every(k => !heavy(k)), 'no workouts on night-shift days: ' + after.join(' '));
  assert.strictEqual(after.filter(heavy).length, before.split(' ').filter(heavy).length, 'with the week ahead, every session finds a free day');
  await page.evaluate(() => closeSheet517());

  // Wednesday night shift: Today says the workout moved; the Workout tab shows a rest/mobility day.
  await t.at('2026-12-16T16:00:00');
  await t.tab('Home');
  const line = await page.locator('#shift5925').innerText();
  assert(/Night shift/.test(line), line);
  const wed = await page.evaluate(() => schedule()[2]);
  if (heavy(before.split(' ')[2])) assert(/workout moved to another day/.test(line), line);
  assert(!heavy(wed), 'Wednesday has no workout');
  await t.tab('Workout');

  // Saturday, usual hours again: Thursday's session landed here and Today says so.
  await t.at('2026-12-19T09:00:00');
  await t.tab('Home');
  const sat = await page.evaluate(() => schedule());
  assert.strictEqual(sat.filter(heavy).length, before.split(' ').filter(heavy).length, 'no sessions lost after a night shift: ' + sat.join(' '));
  assert(/workout moved here/.test(await page.locator('#shift5925').innerText()), 'Saturday says a workout moved here');

  // Switching back to "Train as usual" restores the plan.
  await page.evaluate(() => { myday5924.open(); myday5925.edit('night'); });
  await page.selectOption('#md_train', '');
  await page.evaluate(() => myday5924.save());
  await t.at('2026-12-14T09:00:00');
  assert.strictEqual(await page.evaluate(() => schedule().join(' ')), before, 'train as usual');

  // 5.92.9: set up on a Wednesday. Monday and Tuesday keep their plan; nothing moves onto them.
  await t.at('2026-12-23T09:00:00'); // Wednesday of the next week
  await page.evaluate(() => localStorage.clear());
  await t.user({ days: 4 }); // 4 lift days; with nights Tue–Thu there are exactly 4 free days left
  const plan = await page.evaluate(() => schedule().join(' '));
  await page.evaluate(() => { myday5924.open(); myday5925.add('night'); });
  for (const i of [1, 2, 3]) await page.selectOption('#md_w' + i, 'night');
  await page.evaluate(() => myday5925.week());
  const mid = await page.evaluate(() => schedule());
  assert.deepStrictEqual(mid.slice(0, 2), plan.split(' ').slice(0, 2), 'Monday and Tuesday unchanged: ' + mid.join(' '));
  assert(mid.slice(2, 4).every(k => !heavy(k)), 'no workouts on the coming nights: ' + mid.join(' '));
  await t.at('2026-12-30T09:00:00'); // the next week moves as usual
  const next = await page.evaluate(() => schedule());
  assert(next.slice(1, 4).every(k => !heavy(k)), 'next week, all three nights are free: ' + next.join(' '));
  t.noErrors();
});
