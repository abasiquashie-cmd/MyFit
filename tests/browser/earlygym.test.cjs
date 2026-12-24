// 7.24.0: an early gym-goer eats breakfast after training and lunch around noon.
const { run } = require('./helpers.cjs');

run('earlygym', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-23T09:45:00');
  await t.user({ wake5924: '04:30', bed5924: '23:00', time: '05:15' });
  assert(!(await page.evaluate(() => ((S.nudge714 || {}).shown || {}).key === 'time:fit')), 'finishing setup does not use up the suggestion for today');
  const d = (w, b, k, n) => page.evaluate((a) => myday5925.derive(...a).join(' '), [w, b, k, n || 60]);

  const s = (await d('04:30', '23:00', '05:15')).split(' ');
  assert.strictEqual([s[0], s[2], s[4]].join(' '), '06:30 12:00 20:00', 'breakfast after the workout, lunch at noon');
  assert.strictEqual(await d('07:00', '22:00', '17:00'), '07:30 09:45 12:00 15:30 19:00 21:00', 'a usual day is unchanged');
  assert.strictEqual((await d('15:00', '07:30', '16:30')).split(' ')[0], '15:30', 'the night shift is unchanged');
  assert.strictEqual((await d('07:00', '22:00', '09:30')).split(' ')[0], '07:30', 'two hours before training is fine');

  const old = ['05:00', '06:30', '09:30', '14:45', '20:00', '21:15'];
  const put = (wake, auto) => page.evaluate(([o, w, a]) => { const r = rhythm(); delete r.own7240; Object.assign(r, { wake: w, bed: '23:00', work: '05:15', starts: o.slice(), auto5924: a }); delete r.fit7240; delete S.mealLearn5924; save(); tab = 'Home'; render(); }, [old, wake, auto]);
  const starts = () => page.evaluate(() => { const r = rhythm(); return [r.wake, r.starts[0], r.starts[2], r.starts[4]].join(' '); });

  // Times MyFit worked out are redone once.
  await put('04:30', 1);
  assert.strictEqual((await starts()).slice(6, 8), '06', 'worked-out breakfast moves after the workout');
  assert.strictEqual((await starts()).slice(12, 17), '12:00', 'worked-out lunch moves to noon');

  // Times the person set stay, with an offer.
  await put('07:00', 0);
  assert.strictEqual(await starts(), '07:00 05:00 09:30 20:00', 'times the person set are not changed');
  await page.waitForTimeout(300);
  const card = page.locator('#learn5924');
  assert.strictEqual(await card.count(), 1);
  assert(/only 15 minutes before your workout/.test(await card.innerText()), 'says why');
  assert(/wake-up time would change/.test(await card.innerText()), 'says the wake-up time changes too');
  await page.evaluate(() => document.querySelector('#learn5924 button.alt').click());
  assert.strictEqual(await starts(), '07:00 05:00 09:30 20:00', 'Keep mine keeps them');
  assert.strictEqual(await page.locator('#learn5924').count(), 0, 'and the card goes away');
  await put('07:00', 0);
  await page.evaluate(() => document.querySelector('#learn5924 button').click());
  assert(/^04:30 0[67]:\d\d 12:00 20:00$/.test(await starts()), 'Use these times: ' + await starts());
  assert.strictEqual(await page.locator('#learn5924').count(), 0);

  // My day: every meal has a time to pick. Picks stay; the rest follow the day, on screen, before saving.
  const open = () => page.evaluate(() => myday5924.open());
  const shown = () => page.evaluate(() => [0, 1, 2, 3, 4, 5].map((i) => document.getElementById('md_s' + i).value).join(' '));
  const fill = (k, v) => page.fill('#md_' + k, v).then(() => page.locator('#md_' + k).dispatchEvent('change'));
  await page.evaluate(() => { const r = rhythm(); Object.assign(r, { wake: '07:00', bed: '22:00', work: '17:00', own7240: {}, auto5924: 1, starts: myday5925.derive('07:00', '22:00', '17:00', 60) }); save(); });
  await open();
  await fill('s2', '12:20');
  assert.strictEqual(await shown(), '07:30 09:45 12:20 15:30 19:00 21:00', 'only lunch moves');
  await fill('wake', '08:00'); await fill('bed', '23:00');
  let v = (await shown()).split(' ');
  assert.strictEqual([v[0], v[2], v[4]].join(' '), '08:30 12:20 20:00', 'a new day keeps the picked lunch and moves the rest');
  const seen = await shown();
  await page.evaluate(() => myday5924.save());
  assert.strictEqual(await page.evaluate(() => rhythm().starts.join(' ')), seen, 'Save keeps exactly what was shown');
  await open();
  for (const [i, x] of [[0, '09:10'], [1, '10:30'], [2, '14:05'], [3, '17:00'], [4, '21:15'], [5, '22:20']]) await fill('s' + i, x);
  assert.strictEqual(await shown(), '09:10 10:30 14:05 17:00 21:15 22:20', 'every meal can be picked');
  await fill('work', '09:00');
  assert.strictEqual(await shown(), '09:10 10:30 14:05 17:00 21:15 22:20', 'a new training time moves none of them');
  await page.evaluate(() => myday5924.save());
  assert.strictEqual(await page.evaluate(() => rhythm().starts.join(' ')), '09:10 10:30 14:05 17:00 21:15 22:20');
  // Out of order: explained, nothing saved.
  await page.evaluate(() => { window.alert = (m) => { window.said = m; }; });
  await open(); await fill('s2', '08:00'); await page.evaluate(() => myday5924.save());
  assert(/in order/.test(await page.evaluate(() => window.said)));
  assert.strictEqual(await page.evaluate(() => rhythm().starts[2]), '14:05');
  // Suggestions fill the form but save nothing until Save.
  await page.evaluate(() => myday5924.suggest());
  assert.notStrictEqual((await shown()).split(' ')[2], '08:00');
  assert.strictEqual(await page.evaluate(() => rhythm().starts[2]), '14:05', 'suggesting does not save');
  await page.evaluate(() => closeSheet517());

  // Guessed times, never picked: asked once.
  await put('04:30', 1); await page.waitForTimeout(300);
  assert(/Rep Your World guessed these/.test(await page.locator('#learn5924').innerText()));
  await page.evaluate(() => document.querySelector('#learn5924 button.alt').click());
  assert.strictEqual(await page.locator('#learn5924').count(), 0, 'Keep these: not asked again');
  assert(/ 12:00 20:00$/.test(await starts()));

  // The next meal follows those times.
  for (const [h, want] of [['07:00', 'Breakfast'], ['11:30', 'Lunch'], ['13:30', 'Lunch'], ['18:30', 'Dinner']]) {
    await t.at('2026-12-23T' + h + ':00');
    assert.strictEqual(await page.evaluate(() => nextMeal522()?.type), want, h);
  }

  // Setup: all meal times are there to pick, and follow the day until picked.
  await page.evaluate(() => { localStorage.clear(); }); await t.open();
  await page.evaluate(() => setupGo596(5)); await page.waitForTimeout(300);
  assert.strictEqual(await page.locator('#app [data-sm]').count(), 6, 'six meal times in setup');
  const sm = (i) => page.locator('#app [data-sm="' + i + '"]').inputValue();
  await page.locator('#app [data-sm="2"]').fill('13:10'); await page.locator('#app [data-sm="2"]').dispatchEvent('change');
  await page.locator('#app .sl693-times input').first().fill('06:00');
  assert.strictEqual([await sm(0), await sm(2)].join(' '), '06:30 13:10', 'breakfast follows wake-up; the picked lunch stays');
});
