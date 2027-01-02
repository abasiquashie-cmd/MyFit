// 7.35.0: people pick which days they train, weekends included, and can set different hours for weekends or days off.
const { run } = require('./helpers.cjs');

run('traindays', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a);
  page.setDefaultTimeout(8000);
  await t.at('2026-12-23T09:00:00'); // Wednesday
  await t.open();

  // 1. Setup: tap the days
  await ev(() => { Object.assign(setup596().draft, { goal: 'bulk', name: 'Sam', age: '34', height: '178', weight: '190', days: 5, sex: 'male', equipment: 'gym' }); setupGo596(5); });
  await page.waitForTimeout(300);
  const chip = (d) => page.locator('.td735-q .td735 button', { hasText: d }), say = () => page.locator('.td735-say').innerText();
  const on = () => ev(() => [...document.querySelectorAll('.td735-q .td735 button.on')].map((b) => b.textContent).join(' '));
  assert.strictEqual(await on(), 'Mon Tue Thu Fri Sat', 'the old 5-day week is only a suggestion');
  await chip('Thu').click(); await chip('Sun').click();
  assert.strictEqual(await on(), 'Mon Tue Fri Sat Sun');
  assert(/5 days a week/.test(await say()));
  await chip('Wed').click(); await chip('Thu').click();
  assert.strictEqual(await on(), 'Mon Tue Wed Fri Sat Sun', 'the seventh day is refused');
  assert(/Keep one day off/.test(await say()), await say());
  await chip('Wed').click();
  const order = await ev(() => { const h = document.querySelector('#app .orientation-shell').innerText; return ['Which days do you want to train', 'How long have you been training', 'Are your hours the same', 'Wake up', 'When do you eat', 'Training location'].map((x) => h.indexOf(x)); });
  assert(order.every((x, i) => x >= 0 && (!i || x > order[i - 1])), 'questions in order: ' + order);

  // 2. Different hours at the weekend, suggested from the weekday ones
  assert.strictEqual(await page.locator('.two735-b').count(), 0, 'one set of hours unless they say so');
  await page.locator('.seg735 button', { hasText: 'some differ' }).click();
  await page.locator('.sl693-times input').nth(0).fill('05:00'); await page.locator('.sl693-times input').nth(2).fill('05:15');
  const wk = (k) => page.locator(`.two735-b input[data-two="${k}"]`);
  assert.deepStrictEqual([await wk('wake').inputValue(), await wk('work').inputValue()], ['07:00', '07:15'], 'up later at the weekend, and training as soon after waking as on weekdays');
  await wk('wake').fill('08:00'); await wk('wake').blur();
  await page.locator('.sl693-times input').nth(0).fill('04:45');
  assert.strictEqual(await wk('wake').inputValue(), '08:00', 'a time they picked stays put');
  await page.locator('.two735-b summary').click(); await wk(2).fill('13:30'); await wk(2).blur();
  assert(/lunch 1:30 PM/.test(await page.locator('[data-two="say"]').innerText()), 'the pull-down says what is set');
  await page.locator('.sl693-times input').nth(0).fill('05:00');
  assert(/Training Mon, Tue, Fri, Sat and Sun · 5:15 AM \(weekends 8:15 AM\)/.test(await ev(() => review597(setup596().draft))), 'the summary names the days');
  await ev(() => setupFinish596()); await t.open();
  assert.deepStrictEqual(await ev(() => [S.profile.days, S.profile.trainDays]), [5, [0, 1, 4, 5, 6]]);

  // 3. The plan follows
  const lift = await ev(() => schedule().map((k, i) => /^(push|pull|lower|upper|full|posterior)$/.test(k) ? i : -1).filter((i) => i >= 0));
  assert.deepStrictEqual(lift, [0, 1, 4, 5, 6], 'workouts are on the picked days');
  await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1 }; save(); openWorkoutSchedule(); }); await page.waitForTimeout(400);
  const days = await ev(() => [...document.querySelectorAll('[data-workout-date]')].slice(0, 7).map((b) => b.innerText.replace(/\s+/g, ' ')));
  assert(/Mon.*5:15 AM/.test(days[0]) && /Sat.*8:15 AM/.test(days[5]) && /Sun.*8:15 AM/.test(days[6]), 'weekend workouts show weekend times: ' + days.join(' / '));
  assert(/Recovery/.test(days[3]) , 'Thursday is off');
  assert.deepStrictEqual(await ev(() => [rhythm().wake, myday5925.on('2026-12-26').wake, myday5925.on('2026-12-26').starts[2]]), ['05:00', '08:00', '13:30']);
  await t.tab('Home');
  assert(/Weekdays · up 5:00 AM/.test(await page.locator('#shift5925').innerText()));
  await t.at('2026-12-26T09:00:00'); await t.tab('Home');
  assert(/Weekends · up 8:00 AM/.test(await page.locator('#shift5925').innerText()), 'Saturday runs on weekend hours');
  assert(await ev(() => { const y = (q) => document.querySelector('#app ' + q).getBoundingClientRect().top; return y('#rdNext') < y('#rdCoach') && y('#rdCoach') < y('.td-week') && y('.td-week') < y('#shift5925'); }), 'the coach and the week come before the hours'); // 7.66.0
  assert.strictEqual(await ev(() => restday620.missed().map((m) => m.date).join()), '2026-12-25', 'Monday and Tuesday were before they joined, so only Friday was missed');

  // 4. Changing days later: Planner, with a pull-down; the days before the change stay as they were
  await ev(() => openWorkoutSchedule()); await page.waitForTimeout(400);
  const fold = page.locator('#app .td735-fold'); await fold.locator('summary').click();
  assert.strictEqual(await fold.locator('.td735-save').isVisible(), false, 'nothing to save yet');
  await fold.locator('button', { hasText: 'Fri' }).click(); await fold.locator('button', { hasText: 'Wed' }).click(); await fold.locator('.td735-save').click();
  await page.waitForTimeout(300);
  assert.deepStrictEqual(await ev(() => S.profile.trainDays), [0, 1, 2, 5, 6]);
  assert.deepStrictEqual(await ev(() => [traindays735.typeOn('2026-12-25') !== 'mobility' && traindays735.typeOn('2026-12-25') !== 'rest', restday620.missed().length]), [true, 0], 'Friday was a workout day, and nothing is called missed');

  // 5. The coach's skipped-day card moves or drops a picked day
  await ev(() => adapt780.move(2, 3)); assert.deepStrictEqual(await ev(() => S.profile.trainDays), [0, 1, 3, 5, 6], 'moved to Thursday');
  await ev(() => adapt780.fewer(4, 3)); assert.deepStrictEqual(await ev(() => [S.profile.days, S.profile.trainDays]), [4, [0, 1, 5, 6]], 'the skipped day is the one that goes');

  // 6. Every set of days, for every goal and mix: strength and cardio only on picked days, no full body two days running
  const r = await ev(() => {
    const bad = [], L = /^(push|pull|lower|upper|full|posterior)$/; let n = 0;
    const goals = Object.keys(goals_()), mixes = ['balanced', 'strength', 'cardio', 'mobility', 'coach', 'classic'];
    function goals_() { const g = {}; c537._t.targets().goals.forEach((x) => g[x[0]] = 1); ['muscle', 'strong', 'lose', 'recomp', 'run', 'move', 'health', 'tone'].forEach((x) => g[x] = 1); return g; }
    const T = S.train537 = S.train537 || {}, keep = JSON.stringify(T);
    for (const mix of mixes) for (const g of goals) for (let m = 1; m < 128; m++) {
      const d = [0, 1, 2, 3, 4, 5, 6].filter((i) => m >> i & 1); if (d.length < 2 || d.length > 6) continue;
      T.mix = mix; T.goals = [g]; S.profile.trainDays = d; S.profile.days = d.length; n++;
      const s = schedule(), wp = c537._t.weekPlan().plan, id = mix + ' ' + g + ' ' + d.join('');
      if (s.length !== 7 || s.some((k) => !k)) bad.push(id + ' hole ' + s);
      const l = s.map((k, i) => L.test(k) ? i : -1).filter((i) => i >= 0);
      if (!l.length || l.some((i) => !d.includes(i))) bad.push(id + ' lifts ' + l);
      if (wp.some((p) => (p.main === 'S' || p.main === 'C') && !d.includes(p.i))) bad.push(id + ' plan ' + wp.map((p) => p.main).join(''));
      if (!s.includes('rest')) bad.push(id + ' no rest day');
      if (l.some((i) => s[i] === 'full' && s[(i + 1) % 7] === 'full')) bad.push(id + ' full twice ' + s);
      if (l.some((i) => s[i] === s[(i + 1) % 7])) bad.push(id + ' same twice ' + s);
    }
    Object.assign(T, JSON.parse(keep)); return { n, bad: bad.slice(0, 8), total: bad.length };
  });
  assert.deepStrictEqual(r.bad, [], r.total + ' of ' + r.n); assert(r.n > 3000);

  // A new person who leaves the suggested days alone gets exactly those days, and isn't asked again the next day
  await t.reset(); await t.at('2026-12-21T09:00:00'); await t.open();
  await ev(() => { Object.assign(setup596().draft, { goal: 'bulk', name: 'Kim', age: '34', height: '178', weight: '190', days: 5, sex: 'male', equipment: 'gym' }); setupGo596(5); }); await page.waitForTimeout(200);
  assert.strictEqual(await on(), 'Mon Tue Thu Fri Sat'); await ev(() => setupFinish596());
  assert.deepStrictEqual(await ev(() => [S.profile.trainDays, c537._t.weekPlan().plan.filter((p) => p.main === 'S' || p.main === 'C').map((p) => p.i).join('')]), [[0, 1, 3, 4, 5], '01345']);
  await t.at('2026-12-22T09:00:00'); await t.open();
  assert(!(await ev(() => nudge714.suggestions().some((x) => x.key === 'days'))), 'setup already asked');

  // 7. Someone who never picked keeps the week they had, and is asked once
  await t.reset(); await t.at('2026-12-21T09:00:00'); await t.open(); await t.user();
  await ev(() => { delete S.profile.trainDays; save(); render(); }); // as saved before 7.35.0
  const was = await ev(() => schedule().join());
  assert.strictEqual(was, 'lower,push,mobility,pull,posterior,upper,rest', 'the old 5-day week');
  await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1 }; save(); }); await t.tab('Home');
  assert(!/training days suit you/.test(await t.text()), 'not on the day they join');
  await t.at('2026-12-22T09:00:00'); await ev(() => { delete S.nudge714.shown; save(); }); await t.tab('Home'); await page.waitForTimeout(300);
  assert(/Do your training days suit you\?[\s\S]*Mon, Tue, Thu, Fri and Sat/.test(await t.text()), 'one card the next day');
  await page.locator('#app button', { hasText: 'Pick my days' }).click(); await page.waitForTimeout(200);
  const f2 = page.locator('#sheet517 .td735-fold');
  assert.strictEqual(await f2.evaluate((d) => d.open), true, 'opens My day at the days');
  await f2.locator('button', { hasText: 'Thu' }).click(); await f2.locator('button', { hasText: 'Sun' }).click(); await f2.locator('.td735-save').click(); await page.waitForTimeout(300);
  assert.deepStrictEqual(await ev(() => S.profile.trainDays), [0, 1, 4, 5, 6]);
  assert(/Mon, Tue, Fri, Sat and Sun/.test(await page.locator('#sheet517 .td735-fold summary').innerText()), 'My day shows the new days');
  await page.locator('#sheet517 .add5925 summary').click(); await page.locator('#sheet517 button', { hasText: 'Weekends or days off' }).click(); await page.waitForTimeout(200);
  assert.deepStrictEqual(await page.locator('.chips5925 button').allInnerTexts(), ['Weekdays', 'Weekends']);
  await ev(() => closeSheet517()); await t.at('2026-12-24T09:00:00'); await t.tab('Home'); await page.waitForTimeout(300);
  assert(!/training days suit you/.test(await t.text()), 'and never again');

  // 8. 7.37.1: two days a week. The app used to refuse its own saved data ("could not be read") and open an empty profile.
  const me = () => ev(() => [S.profile.name, S.profile.trainDays, S.profile.days, Object.keys(S.work).length, S.measure.length, storageBlocked]);
  await t.reset(); await t.at('2026-12-21T09:00:00'); await t.open(); await t.user({ days: 3, name: 'Two Days' });
  await ev(() => { S.work['2026-12-18|Leg press'] = { sets: 3, weight: 200, reps: 10 }; S.measure = [{ date: '2026-12-14', v: ['185', '', '', '', ''] }]; save(); myday5924.open(); }); await page.waitForTimeout(300);
  const f3 = page.locator('#sheet517 .td735-fold'); await f3.evaluate((d) => { d.open = true; });
  await f3.locator('button', { hasText: 'Fri' }).click(); await f3.locator('.td735-save').click(); await page.waitForTimeout(300);
  await t.open(); assert.deepStrictEqual(await me(), ['Two Days', [0, 2], 2, 1, 1, false], 'everything is there after closing and opening the app');
  assert(!t.alerts.some((a) => /could not be read/.test(a)), t.alerts.join());
  const lifts = await ev(() => schedule().filter((k) => /^(push|pull|lower|upper|full|posterior)$/.test(k)).length); assert.strictEqual(lifts, 2);
  // in setup, two days can be picked and Continue moves on
  await t.reset(); await t.open(); await ev(() => { Object.assign(setup596().draft, { goal: 'bulk', name: 'Lee', age: '34', height: '178', weight: '190', days: 3, sex: 'male', equipment: 'gym', level680: 'some' }); setup596().paused = false; tab = 'Home'; setupGo596(5); }); await page.waitForTimeout(300);
  await page.locator('#app .td735 button', { hasText: 'Fri' }).click(); await ev(() => orientationMove(1)); await page.waitForTimeout(200);
  assert.deepStrictEqual(await ev(() => [setup596().step, setup596().draft.days]), [4, 2], 'Continue works with two days');
  await ev(() => setupFinish596()); await t.open(); assert.deepStrictEqual((await me()).slice(0, 3), ['Lee', [0, 2], 2]);
  // every choice the app offers for the fields that rule checks
  assert.deepStrictEqual(await ev(() => { const bad = [], keep = JSON.stringify(S), q = (k, v) => { const x = JSON.parse(keep); x.profile[k] = v; if (!validState(x)) bad.push(k + ' ' + v); };
    [2, 3, 4, 5, 6].forEach((v) => q('days', v)); Object.keys(goals).forEach((v) => q('goal', v)); [1.2, 1.375, 1.5, 1.725].forEach((v) => q('activity', v)); ['male', 'female'].forEach((v) => q('sex', v)); return bad; }), []);
});
