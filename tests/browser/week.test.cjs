// 7.51.0 Planner's week: one day open, the others as rows, and everything the old day page could do.
const { run } = require('./helpers.cjs');

run('week', async (t) => {
  const { page, assert } = t, at = (q, o) => page.locator('#app ' + q, o), ev = (f, a) => page.evaluate(f, a), wait = () => page.waitForTimeout(250);
  page.setDefaultTimeout(6000);
  const quiet = () => ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; save(); });
  await t.at('2027-01-13T10:00:00'); await t.user({ coach: 16 }); await quiet(); // a Wednesday
  await t.tab('Planner'); await wait();

  // Today first, then the days ahead, then the days already past in a pull-down; every day has its own workout and meals.
  const page1 = await ev(() => [...document.querySelectorAll('#app .wk-days [data-day]')].map((e) => e.dataset.day.slice(8) + (e.checkVisibility() ? '' : '-')).join(' '));
  assert.strictEqual(page1, '13 14 15 16 17 11- 12-', page1);
  const same = await ev(() => { const bad = []; document.querySelectorAll('#app .wk-row[data-day]').forEach((e) => { mealTypes.forEach((m) => { if (!e.ariaLabel.includes(m + ', ' + planned(e.dataset.day, m).r[1])) bad.push(e.dataset.day + m); }); if (e.querySelectorAll('img').length !== 4) bad.push('photos'); }); return bad; });
  assert.deepStrictEqual(same, [], 'rows show the planned meals');
  assert((await at('.wk-tile').first().boundingBox()).y < 420, 'the meals show without scrolling');

  // The workout's name and time are the ones on the Workouts tab, and today's is the one on Today (a coach's easy day, a run day, rest).
  for (const u of [null, { coach: 0, goal: 'cut' }]) {
    if (u) { await t.reset(); await t.user(u); await quiet(); await ev(() => { c537.set?.('goal', 'run'); save(); }); await t.tab('Planner'); await wait(); }
    const days = await ev(() => plannerPeriod(today(), 'Week').map((d) => { const w = week751.work(d); return (w.rest ? 'Recovery' : w.name) + ' ' + w.at; }));
    const list = await ev(() => { openPlannerSection517('Workouts'); return [...document.querySelectorAll('.planner-workout-day')].map((b) => b.querySelector('b').textContent + ' ' + (b.querySelector('span')?.textContent || '')); });
    assert.deepStrictEqual(days, list);
    const home = await ev(() => { const w = week751.work(today()).name; tab = 'Home'; render(); return [w, document.getElementById('app').innerText]; }); assert(home[1].includes(home[0]), 'Today says ' + home[0]);
  }
  await t.reset(); await t.user({ coach: 16 }); await quiet(); await t.tab('Planner'); await wait();

  // A meal: opened by its photo, logged, undone, skipped, restored, and its recipe.
  await at('.wk-tile', { hasText: 'Lunch' }).click(); const lunch = await ev(() => planned(today(), 'Lunch').r[1]);
  assert((await at('.wk-dish').innerText()).includes(lunch), 'the tapped meal shows');
  await at('.wk-links button', { hasText: 'Log as eaten' }).click(); await wait();
  assert(await ev(() => (S.meals[today()] || []).some((m) => m.planSlot === today() + '|Lunch')), 'logged'); assert.strictEqual(await at('.wk-tile.eaten span').innerText(), 'Eaten');
  assert.strictEqual(await at('.wk-do .rd-swap').count(), 0, 'an eaten meal is not swapped');
  await at('.wk-links button', { hasText: 'Undo food log' }).click(); await wait(); assert.strictEqual(await at('.wk-tile.eaten').count(), 0);
  await at('.wk-links button', { hasText: 'Skip meal' }).click(); await wait(); assert.strictEqual(await ev(() => slotStatus(today(), 'Lunch')), 'skipped');
  await at('.wk-links button', { hasText: 'Restore to plan' }).click(); await wait(); assert.strictEqual(await ev(() => slotStatus(today(), 'Lunch')), '');
  await at('.wk-dish').click(); await wait(); assert((await at('#fullRecipe').innerText()).includes(lunch), 'its recipe opens');
  await ev(() => openPlannerSection517('Meals')); await wait();

  // Another day opens where it stands, whole; swapping changes that day only, and can be undone.
  await at('.wk-row', { hasText: 'Fri 15' }).click(); await wait();
  const card = await at('.wk-open').boundingBox(), bar = await at('.wk-gro').boundingBox();
  assert.strictEqual(await at('.wk-open').getAttribute('data-day'), '2027-01-15'); assert(card.y >= 0 && card.y + card.height <= bar.y + 1, 'all of it shows: ' + JSON.stringify([card, bar]));
  assert.strictEqual(await at('.wk-links button', { hasText: 'Log as eaten' }).count(), 0, 'only today is logged here');
  const plan = () => ev(() => JSON.stringify([11, 12, 13, 14, 15, 16, 17].map((n) => mealTypes.map((m) => planned('2027-01-' + n, m).i)))); const before = await plan();
  await at('.wk-tile', { hasText: 'Dinner' }).click(); await at('.wk-do .rd-swap').click(); const sheet = page.locator('#sheet517');
  assert(/Swap dinner[\s\S]*Friday, Jan 15/.test(await sheet.innerText()), await sheet.innerText());
  const to = +(await sheet.locator('.sw715-row').first().getAttribute('onclick')).match(/\d+/g).pop(); await sheet.locator('.sw715-row').first().click(); await wait();
  if (await sheet.locator('button', { hasText: 'Swap anyway' }).isVisible()) await sheet.locator('button', { hasText: 'Swap anyway' }).click(); await wait();
  assert.strictEqual(await ev(() => planned('2027-01-15', 'Dinner').i), to, 'Friday’s dinner'); assert.strictEqual(await at('.wk-open').getAttribute('data-day'), '2027-01-15', 'still on Friday');
  // Only that meal is theirs now. (The weekly limit on potatoes may still move a meal the app planned on another day, as on Today.)
  assert.deepStrictEqual(await ev(() => Object.keys(S.manualPlan)), ['2027-01-15|Dinner']);
  await at('.wk-undo button').click(); await wait(); assert.strictEqual(await plan(), before, 'Undo puts it back');
  // Browse all recipes: for the same day
  await at('.wk-do .rd-swap').click(); await sheet.locator('button', { hasText: 'Browse all recipes' }).click(); await wait(); assert(/For Friday, Jan 15/.test(await page.locator('#app').innerText()), 'recipes for Friday');
  await ev(() => openPlannerSection517('Meals')); await wait();

  // Change workout: the time of one day, the exercises, the 20-minute version today, training days, own plan.
  await at('.wk-do button', { hasText: 'Change workout' }).click(); let said = await sheet.innerText();
  assert(/Friday.s workout/.test(said) && /See the exercises/.test(said) && !/20-minute/.test(said) && /training days/.test(said) && /own workouts/.test(said), said);
  await sheet.locator('.wk-opt', { hasText: 'Change the time' }).click(); await page.locator('#wkTime').fill('06:15'); await sheet.locator('button', { hasText: 'Save' }).click(); await wait();
  assert(/6:15 AM/.test(await at('.wk-open .wk-at').innerText())); assert.deepStrictEqual(await ev(() => [rhythm().commit['2027-01-15'], rhythm().work, week751.work('2027-01-14').time]), ['06:15', '17:00', '17:00'], 'that day only');
  await at('.wk-do button', { hasText: 'Change workout' }).click(); await sheet.locator('.wk-opt', { hasText: 'See the exercises' }).click(); await wait();
  assert(/Hamstrings/.test(await page.locator('#plannerWorkoutDetails').innerText()) && /6:15 AM/.test(await page.locator('#plannerWorkoutDetails').innerText()), 'Friday’s exercises');
  await ev(() => { openPlannerSection517('Meals'); week751.go(0); }); await wait();
  await at('.wk-do button', { hasText: 'Change workout' }).click(); await sheet.locator('.wk-opt', { hasText: 'training days' }).click(); await wait(); assert(await sheet.locator('.td735-fold').isVisible(), 'training days open'); await ev(() => closeSheet517());
  await ev(() => week751.open('2027-01-14')); await t.at('2027-01-14T10:00:00'); await ev(() => week751.go(0)); await wait(); await at('.wk-do button', { hasText: 'Change workout' }).click(); said = await sheet.innerText(); assert(/Today.s workout/.test(said) && /20-minute version/.test(said) && /Open today.s workout/.test(said), said); await ev(() => closeSheet517());

  // Weeks and months: arrows, back, and the calendar closes once a day is picked. A workout that was done says so.
  await at('.wk-arrow').last().click(); await wait(); assert(/Next week/.test(await at('.wk-head').innerText()) && await at('.wk-open').getAttribute('data-day') === '2027-01-18'); assert(/for Jan 18–24/.test(await at('.wk-gro').innerText()));
  await at('.wk-now').click(); await wait(); assert.strictEqual(await at('.wk-open').getAttribute('data-day'), '2027-01-14');
  await at('.rd-range').click(); await at('#rdMonth [onclick="selectPlanDate(\'2027-01-27\')"]').click(); await wait(); assert.strictEqual(await at('.wk-open').getAttribute('data-day'), '2027-01-27'); assert(!(await at('#rdMonth').isVisible()), 'the calendar closed');
  await ev(() => { S.work['2027-01-12|Bench press'] = { sets: 3, reps: 10, weight: 50 }; save(); week751.go(0); }); await wait(); await at('.wk-past > summary').click(); assert(/Done/.test(await at('.wk-row', { hasText: 'Tue 12' }).innerText()) && !/Done/.test(await at('.wk-row', { hasText: 'Mon 11' }).innerText()), 'Tuesday was done');
  await at('.wk-row', { hasText: 'Tue 12' }).click(); await wait(); assert(/Done/.test(await at('.wk-top').innerText())); assert.strictEqual(await at('.wk-do button', { hasText: 'Change workout' }).count(), 0, 'a day that is over keeps its workout');

  // The whole week or month by name, and the way back
  await ev(() => week751.go(0)); await wait(); if (!(await at('#rdPlMore').isVisible())) await at('[data-more="Planner"] > summary').click(); await at('#rdPlMore button', { hasText: 'Meals by name' }).click(); await wait();
  assert.strictEqual(await at('.week-day').count(), 7); await at('button', { hasText: 'Your week' }).click(); await wait(); assert(await at('.wk-open').isVisible());

  // It fits a 320 px phone, and a small-screen day still shows whole
  await page.setViewportSize({ width: 320, height: 700 }); await ev(() => render()); await wait();
  assert.strictEqual(await ev(() => Math.max(...[...document.querySelectorAll('#app .rd-planner *')].filter((e) => e.checkVisibility()).map((e) => Math.round(e.getBoundingClientRect().right)))) <= 320, true, 'fits');
  assert.deepStrictEqual(t.errors, []);
});
