// 7.14.0 One nudge at a time: a single prompt on Today, one suggestion a day, urgent things first.
const { run } = require('./helpers.cjs');
const U = { name: 'Dana', sex: 'female', age: '38', height: '170', weight: '170', days: 4, time: '10:00', equipment: 'gym', level680: 'beginner', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, otherTargets: [] };
/* 14 weeks of training with the last lifting day missed for 4 weeks, and lunch eaten at 3:15 PM instead of noon. */
function seed() {
  S.setDetails = {}; S.work = {}; S.meals = {}; S.nudge714 = { focus: 1, kitchen: 1, look: 1 }; S.scene764 = { seen: 4 }; S.adapt780 = undefined; S.growth770 = undefined; S.mealLearn5924 = undefined;
  const key = (d) => d.toISOString().slice(0, 10), lift = schedule().map((k, i) => /^(push|pull|lower|upper|full|posterior)$/.test(k) ? i : -1).filter((i) => i >= 0);
  for (let w = 14; w >= 1; w--) for (const i of lift) {
    if (w <= 4 && i === lift[lift.length - 1]) continue;
    const d = new Date('2026-12-21T12:00:00'); d.setDate(d.getDate() - 7 * w + i);
    for (const n of ['Barbell back squat', 'Barbell bench press']) S.setDetails[key(d) + '|' + n] = [1, 2, 3].map(() => ({ load: 95 + (14 - w) * 5, reps: 8, effort: 7 }));
  }
  for (let i = 1; i <= 10; i++) {
    const d = new Date('2026-12-22T12:00:00'); d.setDate(d.getDate() - i); const k = key(d);
    S.meals[k] = [[2, '15:15:00', 'Lunch'], [4, '19:30:00', 'Dinner']].map(([s, h, n]) => ({ type: n, time: new Date(k + 'T' + h).toISOString(), rhythmSlot: s, name: n, items: [{ name: 'Rice bowl', g: 300, k: 900, p: 30, c: 100, f: 30 }] }));
  }
  save();
}

run('nudge', async (t) => {
  const { page, assert } = t, cards = page.locator('#app .nd714');
  const home = async () => { await t.tab('Home'); return (await cards.count()) ? cards.first().innerText() : ''; };
  const dot = () => page.locator('#ask517 .dot522').count();
  await t.at('2026-12-22T13:30:00');
  await t.user(U);
  await page.evaluate(() => writeProfilePreference('myfit-tour', 'done')); // the reminder to take the tour has its own test: frontdesk
  await page.evaluate(() => { dueCheckin514 = () => null; openCheckin514 = null; render(); }); // the app's own timer would open a check-in mid-test, or has already: it opens sooner since 7.57.0
  await page.evaluate(seed);
  assert.deepStrictEqual(await page.evaluate(() => nudge714.suggestions().map((x) => x.key.split(':')[0])), ['missed', 'level', 'time'], 'three things to suggest');

  // Today: one readable card, and the coach button doesn't pulse as well (it does on other tabs)
  assert(/keep getting missed/.test(await home()), await home());
  assert.strictEqual(await cards.count(), 1, 'one card');
  assert(await cards.first().isVisible(), 'and it can be seen');
  assert.strictEqual(await dot(), 0, 'no dot next to the card');
  await t.tab('Planner');
  assert.strictEqual(await dot(), 1, 'dot still shows where there is no card');

  // See options goes to that card on Coach, the only one there
  await t.tab('Home');
  await cards.locator('button', { hasText: 'See options' }).click(); await page.waitForTimeout(250);
  assert.deepStrictEqual([await page.locator('#ad780skip').isVisible(), await page.locator('#gr770').isVisible()], [true, false], 'one coach card open');
  // the level-up is one tap away, never gone
  await page.locator('.nd715-more summary', { hasText: '1 more suggestion' }).click();
  assert(await page.locator('#gr770 .rd-primary').isVisible(), 'level-up still reachable');

  // Not now: nothing else today, still on Coach, a different suggestion tomorrow
  await t.tab('Home');
  await cards.locator('button', { hasText: 'Not now' }).click(); await page.waitForTimeout(250);
  assert.strictEqual(await home(), '', 'quiet for the rest of the day');
  await t.tab('Coach');
  assert(await page.locator('#ad780skip').isVisible(), 'kept on Coach');
  await t.at('2026-12-23T09:00:00');
  assert(/earned a new level/.test(await home()), 'next one the day after');
  await page.evaluate(() => growth770.decline('some')); await page.waitForTimeout(250);
  assert.strictEqual(await home(), '', 'answered: done for the day');
  await t.tab('Coach');
  assert.strictEqual(await page.locator('#ad780skip').isVisible(), false, 'Coach waits too');
  await page.locator('.nd715-more summary').click();
  assert(await page.locator('#ad780skip .rd-primary').isVisible(), 'but keeps it a tap away');
  await t.at('2026-12-24T09:00:00');
  assert(/usually have lunch around 3:15 PM/.test(await home()) && await cards.first().isVisible(), 'meal time suggestion is visible');
  await t.at('2026-12-30T09:00:00');
  assert(await page.evaluate(() => nudge714.suggestions().some((x) => x.key.startsWith('missed')) ? nudge714.pick().key.startsWith('missed') : true), 'back after a week');

  // An ignored suggestion takes turns with the others
  await t.at('2026-12-22T13:30:00');
  await page.evaluate(seed);
  const order = [];
  for (const d of ['22', '23', '24']) { await t.at(`2026-12-${d}T13:30:00`); await home(); order.push(await page.evaluate(() => S.nudge714.shown.key.split(':')[0])); }
  assert.strictEqual(new Set(order).size, 3, 'each gets a turn: ' + order);

  // Urgent things come before suggestions
  await t.at('2026-12-22T13:30:00');
  await page.evaluate(seed);
  await page.evaluate(() => { openCheckin514 = { key: 'meal2', kind: 'meal-check-in' }; });
  assert(!/Log meal/.test(await home()), '7.58.0 lunch is what is next, with its own I ate this: no second question about it');
  await page.evaluate(() => { openCheckin514 = { key: 'meal0', kind: 'meal-check-in' }; });
  assert(/Log meal/.test(await home()) && await cards.count() === 1 && await cards.first().isVisible(), 'check-in first');
  await page.evaluate(() => { S.meals[today()] = [{ type: 'Lunch', time: new Date().toISOString(), rhythmSlot: 2, name: 'Lunch', items: [] }]; save(); });
  assert(/keep getting missed/.test(await home()), 'logging the meal answers the check-in');

  // A freezer reminder comes first of all, and "Not now" clears it for today
  await page.evaluate(() => { document.getElementById('app').querySelector('.rd-home').remove(); document.getElementById('app').insertAdjacentHTML('afterbegin', '<section class="th582"><p>Move the chicken</p></section>'); redesign596.apply(); nudge714.place(); });
  assert(/Move the chicken/.test(await cards.first().innerText()) && await cards.count() === 1, 'freezer reminder first');
  await cards.locator('button', { hasText: 'Not now' }).click(); await page.waitForTimeout(250);
  assert(await page.evaluate(() => S.nudge714.snooze['thaw:' + today()] === '2026-12-23'), 'rests until tomorrow');

  // On my own: no suggestions on Today
  await page.evaluate(() => { S.coachLevel630 = 'own'; save(); });
  assert.strictEqual(await home(), '', 'on my own is quiet');
  await page.evaluate(() => { S.coachLevel630 = 'full'; save(); });

  // Food: one thing the coach noticed, the rest behind a tap
  await page.evaluate(() => { foodLearn711.items = () => [{ t: 'A fact.' }, { t: 'A change.', btn: ['Undo', ''] }, { offer: { slot: 'Breakfast', n: 5 }, t: 'A question?' }]; });
  await t.tab('Food');
  const fl = page.locator('#fl711');
  assert(/A question\?/.test(await fl.innerText()) && /2 more/.test(await fl.innerText()) && !/A fact|A change/.test(await fl.innerText()), await fl.innerText());
  await fl.locator('summary').click();
  assert(/A fact/.test(await fl.innerText()), 'the rest opens');
});

// 7.46.1 The coach's daily reminder is a card in the same single place. It used to be put above the logo and stay there.
run('nudge-reminder', async (t) => {
  const { page, assert } = t, cards = page.locator('#app .nd714'), ev = (f, a) => page.evaluate(f, a);
  await t.at('2026-12-28T12:05:00'); // a Monday, five minutes after the meal reminder is due
  await t.user(U);
  await ev(() => { dueCheckin514 = () => null; writeProfilePreference('myfit-tour', 'done'); S.nudge714 = { focus: 1, kitchen: 1, look: 1, days: 1 }; S.coachDelivered = {}; openCheckin514 = null; save(); });
  await t.tab('Home');
  const top = () => ev(() => { const m = document.querySelector('main'); return [m.firstElementChild.tagName, Math.round(m.querySelector('header').getBoundingClientRect().top)]; });
  const before = await top(); assert.strictEqual(before[0], 'HEADER');
  await ev(() => coachTick());
  assert.deepStrictEqual(await top(), before, 'the logo stays where it was');
  assert.strictEqual(await cards.count(), 1, 'one card');
  const words = await cards.first().innerText();
  assert(/meal reminder/i.test(words) && /Did you eat|logged/i.test(words), words);
  await ev(() => coachTick()); assert.strictEqual(await cards.count(), 1, 'once');
  // a reload brings the check-ins back, and an open one takes the reminder's place: answer today's first (the app can open one before the next line runs)
  await ev(() => { const c = checkins514(); ['workout', ...[0, 1, 2, 3, 4, 5].map((n) => 'meal' + n)].forEach((k) => { c.done[k] = true; }); save(); });
  await t.open(); await ev(() => { dueCheckin514 = () => null; openCheckin514 = null; save(); });
  await t.tab('Home'); assert(/meal reminder/i.test(await cards.first().innerText()), 'still there after reopening');
  await cards.locator('button', { hasText: 'Got it' }).click(); await page.waitForTimeout(250);
  assert.strictEqual(await page.locator('[data-key=remind]').count(), 0, 'Got it puts it away');
  // Logging a meal answers the meal reminder; it also goes after two hours.
  const again = () => ev(() => { nudge714.remind('meal', 'No meals recorded yet. Did you eat?'); render(); });
  await again(); assert.strictEqual(await page.locator('[data-key=remind]').count(), 1);
  await ev(() => { S.meals[today()] = [{ type: 'Lunch', name: 'Rice', time: '12:06', items: [{ name: 'Rice', g: 100, k: 130, p: 3, c: 28, f: 0 }] }]; save(); render(); });
  assert.strictEqual(await page.locator('[data-key=remind]').count(), 0, 'answered by logging a meal');
  await again(); await t.at('2026-12-28T14:10:00'); await t.tab('Home'); assert.strictEqual(await page.locator('[data-key=remind]').count(), 0, 'gone after two hours');
  // Delivered on another tab: it waits on Today and nothing moves on this one.
  await t.at('2026-12-28T21:02:00'); // the evening check-in
  await ev(() => { dueCheckin514 = () => null; openCheckin514 = null; S.coachDelivered = {}; save(); }); await t.tab('Food'); const f = await top();
  await ev(() => coachTick()); assert.deepStrictEqual(await top(), f, 'Food does not move');
  await t.tab('Home'); assert.strictEqual(await page.locator('[data-key=remind]').count(), 1, 'waiting on Today');
  // One at a time: an open check-in goes first, and the reminder follows once it is dismissed.
  await ev(() => { openCheckin514 = { key: 'workout', kind: 'workout-check-in' }; render(); });
  assert.deepStrictEqual([await cards.count(), await page.locator('[data-key=remind]').count()], [1, 0], 'the check-in goes first');
  await page.locator('#app .nd714 button', { hasText: 'Dismiss' }).click(); await page.waitForTimeout(250);
  assert.deepStrictEqual([await cards.count(), await page.locator('[data-key=remind]').count()], [1, 1], 'then the reminder');
});
