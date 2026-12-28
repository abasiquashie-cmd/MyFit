// 7.45.0 Training that progresses: smaller steps, rotation, week 1, lighter-day offer, starting weights, goals, limits, water.
const { run } = require('./helpers.cjs');

run('progress745', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(6000);
  await t.at('2026-12-28T10:00:00');
  await t.user({ coach: 16, goal: 'cut', duration: 60, days: 4, equipment: 'gym' });
  const ev = (f, a) => page.evaluate(f, a);

  // Smaller steps.
  assert.deepStrictEqual(await ev(() => [inc594('Barbell back squat', 105), inc594('Barbell bench press', 135), inc594('Dumbbell curl', 20), inc594('Dumbbell bench press', 50), inc594('Leg press', 100), inc594('Leg press', 250)]), [5, 5, 2.5, 5, 5, 10]);

  // Week 1 is lighter for someone who said they are brand new; others are not touched.
  await ev(() => { S.train537 = { level: 'beginner', lvAsked: 1, start: today() }; S.setup596.approved = today(); save(); });
  const w1 = await ev(() => ['full', 'upper', 'lower'].map((k) => exerciseList(k)));
  w1.forEach((l) => { assert(l.length >= 3 && l.length <= 5, 'week 1 has a few moves: ' + l.join(', ')); l.forEach((r) => assert(+r.split('|')[1] <= 2, 'two sets at most: ' + r)); });
  await ev(() => { S.train537.level = 'some'; });
  assert(await ev(() => exerciseList('upper').some((r) => +r.split('|')[1] === 3)), 'not brand new: full sets');

  // Rotation: after 17 days some small moves change, the main lifts and the first two moves stay.
  await ev(() => { S.train537 = { level: 'some', lvAsked: 1, start: '2026-12-01' }; S.setup596.approved = '2026-12-01'; });
  const a = await ev(() => { S.train537.start = '2026-12-20'; S.setup596.approved = '2026-12-20'; return exerciseList('upper'); });
  const b = await ev(() => { S.train537.start = '2026-11-20'; S.setup596.approved = '2026-11-20'; return exerciseList('upper'); });
  const nm = (l) => l.map((r) => r.split('|')[0]);
  assert.deepStrictEqual(nm(a).slice(0, 2), nm(b).slice(0, 2), 'the first two moves stay');
  assert.notDeepStrictEqual(nm(a), nm(b), 'a few small moves rotate');
  assert.strictEqual(a.length, b.length);

  // A low check-in offers a lighter session; one tap sets it, Undo clears it.
  await ev(() => { S.train537 = { level: 'some', lvAsked: 1, start: '2026-12-20' }; S.setup596.approved = '2026-12-20'; S.setDetails = {}; S.checkin518 = { [today()]: { energy: 1, sleep: 5, mood: 'Low', ache: 'Sore' } }; S.recovery = { [today()]: { sleep: 5, energy: 1, soreness: 4, pain: false } }; save(); });
  await t.tab('Home');
  assert(/You checked in drained/.test(await page.locator('.p745').innerText()), 'the offer shows');
  assert.strictEqual(await page.locator('#app .nd714').count(), 1, 'as the one message on Today');
  const full = await ev(() => exerciseList('upper').map((r) => +r.split('|')[1]));
  await ev(() => progress745.set('light')); await page.waitForTimeout(300);
  assert(/Lighter (today|session set)/.test(await page.locator(':is(.rd-today-wo, .wn-wo) .p745l').innerText()), 'a line on the workout, not another card'); // 7.47.0
  assert.strictEqual(await page.locator('#app .p745').count(), 0);
  await t.tab('Workout'); assert(/A lighter session/.test(await page.locator('.p745').innerText()), 'the card is on Workout'); await t.tab('Home');
  const light = await ev(() => exerciseList('upper').map((r) => +r.split('|')[1]));
  assert(light.every((n, i) => n === Math.max(2, full[i] - 1)), 'one set fewer: ' + light + ' vs ' + full);
  assert.strictEqual(await ev(() => lasttime555._t.target('Leg press', { date: '2026-12-20', a: [1, 2, 3].map(() => ({ load: 100, reps: 12, effort: 7 })) }, { lo: 8, hi: 12 }, recoveryAdvice(S.recovery[today()])).kind), 'hold', 'the weight holds when drained');
  await ev(() => progress745.undo()); await page.waitForTimeout(300);
  assert.deepStrictEqual(await ev(() => exerciseList('upper').map((r) => +r.split('|')[1])), full, 'Undo brings the full session back');
  await ev(() => progress745.set('short'));
  assert(await ev(() => exerciseList('upper').length) <= 4, 'shorter: four moves at most');
  await ev(() => { S.ease745 = null; S.checkin518 = {}; S.recovery = {}; });

  // Limits: with a knee limit, single-leg balance moves never come out of the plan; brand-new lifters never get box jumps.
  await ev(() => { const g = S.profile.trainingEquipment; g.restrictions = ['knee']; save(); });
  for (const k of ['lower', 'posterior', 'full']) assert(await ev((k) => !exerciseList(k).some((r) => /single-leg (romanian|deadlift|squat)|pistol|bulgarian|skater/i.test(r)), k), k + ' has no single-leg moves with a knee limit');
  await ev(() => { S.profile.trainingEquipment.restrictions = []; S.train537 = { level: 'beginner', lvAsked: 1, start: '2026-11-01' }; });
  assert(await ev(() => progress745.clean(['Box jump|3|5', 'Leg press|3|8–12']).every((r) => !/box jump/i.test(r))), 'no box jumps for a beginner');

  // Starting weights: sensible, and not 2.5 lb on a leg press.
  const sw = await ev(() => ['Leg press', 'Lat pulldown', 'Barbell back squat', 'Dumbbell curl', 'Lateral raise'].map((n) => progress745.startWeight(n).w));
  assert(sw[0] >= 50 && sw[1] >= 40 && sw[2] >= 45 && sw[3] >= 5 && sw[4] >= 2.5, 'starting weights: ' + sw);
  await ev(() => { S.setDetails = {}; S.work = {}; save(); window.__plan = livePlan; livePlan = window.livePlan = () => [['Leg press', '3', '8–12'], ['Lat pulldown', '3', '8–12']]; entryMode = ''; tab = 'Workout'; render(); entryStart('live'); tab = 'Home'; render(); });
  await page.waitForTimeout(500);
  await ev(() => { const b = document.querySelector('#sheet517 .go'); if (b) b.click(); }); await page.waitForTimeout(700);
  const sk = page.locator('#sheet517 button:visible', { hasText: 'Skip warm-up' }); if (await sk.count()) await sk.first().click();
  await ev(() => { entryExercise = 'Leg press'; render(); }); await page.waitForTimeout(700);
  assert(/I don.t know my weight/.test(await page.locator('.sw745').innerText()), 'the helper shows on a first time');
  assert(+(await page.inputValue('#entryLoad')) >= 50, 'the weight box already starts there (7.49.0)');
  await page.fill('#entryLoad', ''); await page.locator('.lq-morebtn').click();
  await page.locator('.sw745 button').click(); await page.waitForTimeout(200);
  assert(+(await page.inputValue('#entryLoad')) >= 50, 'the weight box is filled in');

  // Strength goal choices come from the person, not 225 / 185 / 315.
  await ev(() => { S.setDetails = { '2026-12-14|Barbell back squat': [{ load: 135, reps: 5, effort: 8 }] }; progress745.goals(); });
  const g = await ev(() => aims518.strong.presets.map((p) => p[0]));
  assert(!/225|185|315/.test(g.join()), 'goals: ' + g);
  assert(/Squat 1[4-9]\d lb/.test(g[0]), 'the squat goal builds on their own 135: ' + g[0]);

  // Water follows body size and a training day, until the person types a goal.
  const wat = await ev(() => { S.profile.weight = 120; const small = waterGoal(); S.profile.weight = 250; const big = waterGoal(); S.hydrationGoal = 3000; const own = waterGoal(); delete S.hydrationGoal; return [small, big, own]; });
  assert(wat[0] < wat[1] && wat[0] >= 1500 && wat[2] === 3000, 'water: ' + wat);
});
