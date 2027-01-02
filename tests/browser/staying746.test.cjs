// 7.46.0 Staying with it: weekly weigh-in, Sunday coach note, reminders question, welcome back.
const { run } = require('./helpers.cjs');

run('staying746', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(6000);
  await t.at('2026-12-27T10:00:00'); // a Sunday
  await t.user({ coach: 16, goal: 'cut', duration: 60, days: 4, equipment: 'gym' });
  const ev = (f, a) => page.evaluate(f, a);
  const ymd = (n) => ev((n) => { const d = new Date('2026-12-27T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }, n);

  // 7.47.0 Today shows one of these a day, in the coach's one message place. fresh() is a day with nothing shown yet.
  const fresh = () => ev(() => { S.nudge714 = { ...S.nudge714, shown: null, last: {}, focus: 1, look: 1, days: 1, kitchen: 1 }; save(); });

  // Fresh setup: the baseline weight is today, so no weigh-in card, no Sunday note (nothing happened), no welcome back.
  await t.tab('Home');
  assert.strictEqual(await page.locator('.s746c').count(), 0, 'quiet on day one: ' + (await page.locator('.s746c').allInnerTexts()).join('//'));

  // A weigh-in 8 days old is due.
  const old = await ymd(-8);
  await ev((old) => { S.measure = [{ date: old, v: ['185', '', '', '', ''] }]; S.joined734 = old; save(); }, old);
  await fresh(); await t.tab('Home');
  assert.deepStrictEqual(await ev(() => staying746.cards().map((x) => x[0])), ['wb', 'wi'], 'two are due');
  assert.strictEqual(await page.locator('#app .nd714').count(), 1, 'one shows'); assert.strictEqual(await page.locator('.s746-wb').count(), 1, 'the most important');
  const gap = await ev(() => { const q = (x) => document.querySelector(x).getBoundingClientRect(); return [q('#rdNext .rd-next').bottom + scrollY, q('#app .s746-wb').top + scrollY]; }); assert(gap[0] <= gap[1] && gap[0] < 450, 'what is next stays above it ' + gap); // 7.49.0; 7.65.0 the scene above it is taller
  await page.click('.s746-wb >> text=Got it'); await page.waitForTimeout(300);
  assert.strictEqual(await page.locator('#app .nd714').count(), 0, 'and that is all for today');
  await fresh(); await t.tab('Home');
  assert(/Weekly weigh-in/.test(await page.locator('.s746-wi').innerText()), 'weigh-in is due');
  assert.strictEqual(await page.inputValue('#s746w'), '185');
  await page.click('.s746-s >> nth=0'); // minus 0.5
  assert.strictEqual(await page.inputValue('#s746w'), '184.5');
  await page.click('text=Save my weight'); await page.waitForTimeout(300);
  const saved = await ev(() => S.measure.slice(-1)[0]);
  assert.deepStrictEqual(saved.v, ['184.5', '', '', '', ''], 'saved as a measurement');
  assert.strictEqual(await ev(() => latestWeight518()), 184.5);
  assert.strictEqual(await page.locator('.s746-wi').count(), 0, 'card gone after saving');

  // "Not today" hides it for two days.
  await ev((old) => { S.measure = [{ date: old, v: ['185', '', '', '', ''] }]; S.wi746 = {}; save(); }, old);
  await fresh(); await t.tab('Home');
  await page.click('text=Not today'); await page.waitForTimeout(300);
  assert.strictEqual(await page.locator('.s746-wi').count(), 0, 'hidden after Not today');
  assert.strictEqual(await ev(() => S.wi746.hide), await ymd(2));

  // Sunday note: this week had two workouts, food on 3 days, a heavier squat.
  const d1 = await ymd(-1), d2 = await ymd(-3);
  await ev(({ d1, d2 }) => {
    S.work = {}; S.setDetails = {}; S.meals = {};
    S.work[d1 + '|Lower'] = { sets: 4 }; S.work[d2 + '|Upper'] = { sets: 4 };
    S.setDetails['2026-12-10|Barbell back squat'] = [{ load: 135, reps: 8, effort: 7 }];
    S.setDetails[d1 + '|Barbell back squat'] = [{ load: 145, reps: 8, effort: 7 }];
    [d1, d2, '2026-12-27'].forEach((d) => { S.meals[d] = [{ items: [{ name: 'Eggs', g: 100, k: 300, p: 20, c: 2, f: 20 }] }]; });
    S.wi746 = { hide: '' }; save();
  }, { d1, d2 });
  await fresh(); await t.tab('Home');
  const sun = await page.locator('.s746-sun').innerText();
  assert(/What you did/.test(sun) && /One win/.test(sun) && /One focus/.test(sun), 'three parts: ' + sun);
  assert(/barbell back squat/i.test(sun) && /145/.test(sun), 'the win is the heavier squat: ' + sun);
  assert(/2 of \d+ workouts|2 workouts/.test(sun) && /food logged 3 of 7/.test(sun), 'what you did: ' + sun);
  await page.click('.s746-sun >> text=Got it'); await page.waitForTimeout(300);
  assert.strictEqual(await page.locator('.s746-sun').count(), 0, 'dismissed');
  assert.strictEqual(await ev(() => S.sun746), '2026-12-27');

  // Not on a Wednesday.
  await t.at('2026-12-30T10:00:00'); await ev(() => { S.sun746 = ''; save(); }); await t.open(); await fresh(); await t.tab('Home');
  assert.strictEqual(await page.locator('.s746-sun').count(), 0, 'Sunday only (and Monday)');

  // Welcome back after 5 days away, even without a lift day: last activity 2026-12-27, now 2026-12-30 is only 3 days.
  assert.strictEqual(await page.locator('.s746-wb').count(), 0, '3 days is not away');
  await t.at('2027-01-02T10:00:00'); await t.open(); await fresh(); await t.tab('Home');
  const wb = await page.locator('.s746-wb').innerText();
  assert(/Welcome back/.test(wb) && /6 days/.test(wb), 'welcome back after 6 days: ' + wb);
  await page.click('.s746-wb >> text=Got it');
  await page.waitForTimeout(300);
  assert.strictEqual(await page.locator('.s746-wb').count(), 0, 'dismissed for today');

  // Reminders question: shown once after setup when the phone and server can do it.
  const asked = await ev(() => { window.pushReady527 = () => true; S.rem746 = ''; S.push527 = { on: false }; return typeof staying746.ask; });
  assert.strictEqual(asked, 'function');
  await ev(() => staying746.ask(0)); await page.waitForTimeout(300);
  assert(/Want me to nudge you/.test(await page.locator('#sheet517').innerText()), 'reminders question shows');
  assert(await ev(() => !!S.rem746), 'asked once');
  await ev(() => closeSheet517());
  await ev(() => staying746.ask(0)); await page.waitForTimeout(200);
  assert(await ev(() => document.getElementById('sheet517').hidden), 'not asked twice');

  // 7.46.1 Cardio counts: someone who ran every day has not been away, and the note says what they did.
  await t.at('2027-01-10T10:00:00'); // a Sunday
  await ev(() => {
    const day = (n) => addDays518('2027-01-10', n), log = []; for (let i = -9; i <= -1; i++) log.push({ name: 'Outdoor run', minutes: 40, effort: 'moderate', date: day(i) });
    S.work = {}; S.setDetails = {}; S.meals = {}; S.checkin518 = {}; S.measure = [{ date: day(-1), v: ['185', '', '', '', ''] }]; S.wb746 = ''; S.sun746 = ''; S.activity5324 = { ...activityData5324(), log }; save();
  });
  await t.open(); await fresh(); await t.tab('Home');
  assert.strictEqual(await page.locator('.s746-wb').count(), 0, 'no welcome back for a daily runner');
  const run7 = await page.locator('.s746-sun').innerText();
  assert(/0 of 4 workouts · cardio or other activity on 6 days/.test(run7) && /You got moving on 6 days/.test(run7), run7);
  // More workouts than planned reads as extra, not "5 of 4".
  await ev(() => { [-6, -5, -4, -2, -1].forEach((n) => { S.work[addDays518('2027-01-10', n) + '|Leg press'] = { sets: 3 }; }); save(); });
  await t.tab('Home'); const more = await page.locator('.s746-sun').innerText();
  assert(/5 workouts, 1 more than planned/.test(more) && !/5 of 4/.test(more), more);
  // Away means away from everything.
  await ev(() => { S.work = {}; S.measure = [{ date: '2026-12-31', v: ['185', '', '', '', ''] }]; S.activity5324 = { ...activityData5324(), log: [{ name: 'Outdoor run', minutes: 40, effort: 'moderate', date: '2027-01-03' }] }; save(); });
  await fresh(); await t.tab('Home'); assert(/It has been 7 days/.test(await page.locator('.s746-wb').innerText()), 'counted from the last run');
});
