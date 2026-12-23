// 6.8.5: the same thing has the same name everywhere, and doesn't show twice on a tab.
const { run } = require('./helpers.cjs');

run('overlaps', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.user({ days: 3 });

  // Today's ring counts today's sets; Coach and Profile count this week's workouts.
  await t.tab('Home');
  const rings = await page.locator('.rd-rings').innerText();
  assert(/Sets today/.test(rings) && !/\bWorkout\b/.test(rings), rings);
  const nextToday = (await page.locator('.rd-next h3').innerText()).trim();

  // Food shows the same next meal as Today, with its time and an "I ate this" button.
  await t.tab('Food');
  const card = await page.locator('.rd-idea').innerText();
  assert(/Next meal/.test(await t.text()) && !/Meal ideas/.test(await t.text()), 'named Next meal');
  assert(card.includes(nextToday), 'same meal as Today: ' + nextToday + ' / ' + card);
  assert(/Breakfast · 7:30 AM/i.test(card), card);
  const before = await page.evaluate(() => (S.meals[today()] || []).length);
  await page.locator('.rd-idea button', { hasText: 'I ate this' }).click();
  await page.waitForTimeout(300);
  assert((await page.evaluate(() => (S.meals[today()] || []).length)) > before, 'I ate this logs the meal');

  // Workout: "goals and weekly mix" only once; the voice row says what it's for.
  await t.tab('Workout');
  await page.locator('#app .rd-more > summary').click(); // 7.17.0 a pull-down
  const all = await page.locator('.rd-workout').innerText();
  assert.strictEqual((all.match(/weekly mix/gi) || []).length, 1, 'weekly mix once');
  assert(/Voice during workouts/.test(all));

  // No "on Dashboard" left anywhere a person can see.
  for (const tb of ['Home', 'Food', 'Workout', 'Coach', 'Planner', 'Profile']) {
    await t.tab(tb); await page.waitForTimeout(200);
    assert(!/(on|your|the) Dashboard/.test(await t.text()), tb);
  }
  const fixed = await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = '<small>Record training on Dashboard or Log past workout.</small><p>Add a daily check-in on the Dashboard to see this.</p>'; wording685.fix(d); return d.innerText; });
  assert(/Start a workout from Today or Workout/.test(fixed) && /check-in on Today/.test(fixed), fixed);
  t.noErrors();
});
