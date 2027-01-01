// 7.58.0 Today answers five questions before anyone scrolls: what now, what am I training, what am I eating next, how am I doing,
// what does my coach say. One bright button, one thing from the coach, in every look and at every moment of the day.
const { run } = require('./helpers.cjs');
run('today758', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await page.setViewportSize({ width: 412, height: 810 });
  await t.at('2026-12-07T07:10:00'); await t.user({ coach: 16 });
  await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; writeProfilePreference('myfit-tour', 'done'); S.joined734 = '2026-12-07'; save(); });
  const day = async (at, meals = [], o = {}) => {
    await t.at(at);
    await ev(([at, meals, o]) => {
      S.meals = {}; S.mealSlots = {}; S.work = {}; S.setDetails = {}; S.recovery = {}; openCheckin514 = null; const end = at.slice(0, 10), sch = schedule();
      for (let d = new Date('2026-12-07T12:00:00'); dateKey(d) < end; d.setDate(d.getDate() + 1)) {
        const k = dateKey(d), w = sch[(d.getDay() + 6) % 7]; S.meals[k] = [{ items: [{ name: 'rice', g: 300, k: 220, p: 13, c: 30, f: 5 }], planSlot: k + '|Lunch', time: new Date(k + 'T12:10:00').toISOString() }];
        if (!/rest|mobility/.test(w)) exerciseList(w).forEach((r) => { const [n, s] = r.split('|'); S.work[k + '|' + n] = { sets: +s }; });
      }
      for (const m of meals) { const x = planned(end, m); (S.meals[end] = S.meals[end] || []).push({ items: recipeItems(x.r, m, true), planSlot: end + '|' + m, rx: x.r[1], time: new Date(at).toISOString() }); S.mealSlots[end + '|' + m] = 'completed'; }
      if (o.sets) exerciseList(workout()).slice(0, o.sets).forEach((r) => { const [n, s] = r.split('|'); S.work[end + '|' + n] = { sets: +s }; });
      if (o.rec) S.recovery[end] = o.rec; S.coachDelivered = Object.fromEntries(['morning', 'meal', 'workout', 'evening'].map((k) => [end + '|' + k, true])); S.hydration = { [end]: o.water === undefined ? 1500 : o.water };
      S.measure = [{ date: end, v: ['185', '', '', '', ''] }]; S.checkin514 = { date: end, done: Object.fromEntries(['workout', 'meal0', 'meal2', 'meal4'].map((k) => [k, true])) }; save();
    }, [at, meals, o]);
    await t.tab('Home'); await wait(120);
  };
  const see = () => ev(() => {
    const line = document.querySelector('.wn-add').getBoundingClientRect().top, q = (s) => document.querySelector('#app ' + s), on = (s) => { const e = q(s); return !!e && e.checkVisibility() && e.getBoundingClientRect().height > 20 && e.getBoundingClientRect().bottom <= line; };
    const bright = [...document.querySelectorAll('#app .rd-home button')].filter((b) => { if (!b.checkVisibility()) return false; const c = (getComputedStyle(b).backgroundColor.match(/[\d.]+/g) || []).map(Number), a = getComputedStyle(document.documentElement).getPropertyValue('--x'); return (c[3] === undefined || c[3] > .9) && Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3)) > 40 && !a; }).map((b) => b.innerText);
    const T = (s) => (q(s) ? q(s).innerText.replace(/\s+/g, ' ').trim() : '');
    return { now: T('#rdNext h1'), pair: T('#rdPair'), coach: T('#rdCoach'), week: T('.td-week'), here: ['#rdNext', '#rdPair', '#rdCoach', '.td-week'].filter((s) => !on(s)), bright, lines: document.querySelectorAll('#rdCoach > *').length, wo: document.querySelectorAll('#app .rd-today-wo, #app .wn-wo').length, wide: document.documentElement.scrollWidth - innerWidth };
  });
  const good = (s, what) => { assert.deepStrictEqual(s.here, [], what + ': all on the first screen ' + JSON.stringify(s)); assert(s.bright.length <= 1, what + ': one bright button, not ' + s.bright); assert.strictEqual(s.lines, 1, what + ': one thing from the coach'); assert.strictEqual(s.wo, 1, what + ': the training is there once'); assert(s.wide <= 0, what + ' fits'); assert(!/\{|undefined|NaN|null/.test(s.coach + s.pair + s.week), JSON.stringify(s)); };

  /* the day, moment by moment */
  let s;
  await day('2026-12-31T07:20:00'); s = await see(); good(s, 'morning');
  assert.strictEqual(s.now, 'Next: breakfast'); assert(/^Today.s training . 5:00 PM Back & biceps . \d+ min Start$/.test(s.pair), s.pair); assert.strictEqual(s.coach, 'Carlos: Good morning, Test. You did all 5 workouts last week. Great consistency.'); // 7.59.0 the morning starts with something from the logs assert(/^2 of 5 this week Week 4 of 16/.test(s.week), s.week);
  await day('2026-12-31T12:20:00', ['Breakfast']); s = await see(); good(s, 'lunch'); assert(/Eat your 3:30 PM snack too\. It fuels Back & biceps at 5 PM\./.test(s.coach), s.coach);
  await day('2026-12-31T17:05:00', ['Breakfast', 'Lunch', 'Snack']); s = await see(); good(s, 'workout time'); assert.strictEqual(s.now, 'Next: Back & biceps'); assert(/^Next meal . 7:00 PM /.test(s.pair), s.pair);
  assert(s.coach.endsWith(await ev(() => coachMethod730.effort()) + '.'), 'the coach\u2019s own effort rule, word for word: ' + s.coach);
  await page.locator('#rdPair .td-meal').click(); assert(/Dinner/.test(await page.locator('#sheet517').innerText())); await ev(() => closeSheet517());
  await day('2026-12-31T18:50:00', ['Breakfast', 'Lunch', 'Snack'], { sets: 2 }); s = await see(); good(s, 'part done'); assert(/started.*Carry on$/.test(s.pair) && /sets left/.test(s.coach), JSON.stringify(s));
  await day('2026-12-31T18:30:00', ['Breakfast', 'Lunch', 'Snack'], { sets: 99 }); s = await see(); good(s, 'after'); assert(/training . done .* sets See$/.test(s.pair) && /recover/.test(s.coach), JSON.stringify(s));
  await day('2026-12-31T18:30:00', ['Breakfast', 'Lunch', 'Snack'], { sets: 99, water: 250 }); s = await see(); assert(/Water is at 250 of/.test(s.coach), s.coach);
  await day('2026-12-31T20:40:00', ['Breakfast', 'Lunch', 'Snack', 'Dinner'], { sets: 99 }); s = await see(); good(s, 'evening'); assert(/sleep sets up .* tomorrow/.test(s.coach), s.coach);
  await day('2026-12-31T20:40:00', ['Breakfast', 'Lunch', 'Snack', 'Dinner']); s = await see(); good(s, 'not trained'); assert(/not done yet.*Start$/.test(s.pair), s.pair);
  await day('2027-01-03T12:10:00', ['Breakfast']); s = await see(); good(s, 'rest day'); assert(/^Today.s training Rest day Train instead$/.test(s.pair) && /Rest is when/.test(s.coach) && /^Build muscle/.test(s.week), JSON.stringify(s));
  await page.locator('#rdPair button', { hasText: 'Train instead' }).click(); assert(/Train today instead/.test(await page.locator('#sheet517').innerText())); await ev(() => closeSheet517());
  await day('2026-12-30T12:10:00', ['Breakfast']); s = await see(); good(s, 'easy day'); await page.locator('#rdPair .td-open').click(); assert(/Lift instead/.test(await page.locator('#sheet517').innerText())); await ev(() => closeSheet517());

  /* pain comes before everything; a reminder takes the coach's place, and gives it back */
  await day('2026-12-31T12:20:00', ['Breakfast'], { rec: { sleep: 7, energy: 4, soreness: 2, pain: true } }); s = await see(); assert(/Stop anything that hurts/.test(s.coach), s.coach);
  await day('2026-12-31T12:20:00', ['Breakfast']); await ev(() => { nudge714.remind('meal', 'No meals recorded yet. Did you eat?'); render(); }); await wait(100); s = await see(); good(s, 'a reminder'); assert(!/kcal/.test(s.coach), 'no numbers that are on the page already'); assert(/Meal reminder/.test(s.coach) && !/snack/.test(s.coach), s.coach);
  await page.locator('#rdCoach button', { hasText: 'Got it' }).click(); await wait(200); assert(/snack/.test((await see()).coach), 'the coach is back');
  await page.locator('.td-say').click(); assert.strictEqual(await ev(() => tab), 'Coach'); await t.tab('Home');
  await page.locator('.td-week').click(); assert.strictEqual(await ev(() => tab), 'Goals'); assert(/goal/i.test(await page.locator('#app').innerText()));

  /* every coaching style has words for every moment, with nothing left out and no line too long */
  const say = await ev(() => {
    const bad = [], K = Object.keys(todayCoach758.SAY), w = { kind: 'work', name: 'Hamstrings & glutes', at: '17:30', v: 1050, m: { done: 3, plan: 17, kind: 'sets' } };
    K.forEach((k) => { if (todayCoach758.SAY[k].length !== 7) bad.push(k); todayCoach758.SAY[k].forEach((x, i) => { const l = x.replace(/\{n\}|\{tm\}/g, 'Hamstrings & glutes').replace(/\{s?t\}/g, '5:30 PM').replace(/\{wg\}|\{w\}/g, '3,250').replace(/\{[pl]\}/g, '39').replace(/\{m\}/g, 'breakfast'); if (/\{/.test(l) || l.length > 95) bad.push(k + i + ' ' + l); }); });
    return bad;
  });
  assert.deepStrictEqual(say, []);
  /* without a coach: the plan and the numbers, no advice */
  await day('2026-12-31T12:20:00', ['Breakfast']); await ev(() => { coachLevel630.set('own', 1); render(); }); await wait(200); assert.strictEqual((await see()).coach, ''); await ev(() => { coachLevel630.set('full', 1); });

  /* every look: the same order, the first four on the first screen, one bright button, nothing sticking out, on a narrow phone too */
  const ids = await ev(() => skins738.list.map((p) => p.id)); assert(ids.length >= 34);
  for (const [at, meals] of [['2026-12-31T12:20:00', ['Breakfast']], ['2026-12-31T17:05:00', ['Breakfast', 'Lunch', 'Snack']]]) {
    await day(at, meals);
    for (const id of ids) {
      await page.setViewportSize({ width: 412, height: 810 }); await ev((id) => { looks738.pick(id); tab = 'Home'; render(); scrollTo(0, 0); }, id); await wait(40); s = await see();
      assert.deepStrictEqual(s.here, [], id + ' ' + at + ' ' + JSON.stringify(s)); assert.strictEqual(s.lines, 1, id);
      await ev(() => { nudge714.remind('workout', 'Let\u2019s get a practical plan. Back & biceps today. 1719 kcal and 103 g protein logged today.'); render(); scrollTo(0, 0); }); await wait(30); s = await see(); assert.deepStrictEqual(s.here, [], id + ' with a reminder ' + JSON.stringify(s)); await ev(() => nudge714.gotIt());
      await page.setViewportSize({ width: 320, height: 640 }); await wait(20); assert((await see()).wide <= 0, id + ' fits a narrow phone');
    }
  }
});
