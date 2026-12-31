// 7.53.1 The weight fits what you hold: two dumbbells are never treated like a barbell, and a pull-up's back-off sets can be done.
const { run } = require('./helpers.cjs');
run('handheld7531', async (t) => {
  const { page, assert } = t; page.setDefaultTimeout(6000);
  await t.at('2026-12-29T17:30:00'); await t.user({ coach: 16 });
  const ev = (f, a) => page.evaluate(f, a);
  await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; S.setDetails = {}; S.train537 = { ...(S.train537 || {}), level: 'exp', adv: 1, lvAsked: 1 }; S.profile.weight = 185; S.profile.sex = 'male'; const p = coachPrefs(); p.auto = false; p.style = 4; setSessionMinutes516(60); save(); });

  /* ---------- starting weights ---------- */
  const w = await ev(() => { const o = {}; for (const [k, bw, sex, lv, adv] of [['small', 130, 'female', 'beginner', 0], ['adv', 185, 'male', 'exp', 1]]) { S.profile.weight = bw; S.profile.sex = sex; S.train537.level = lv; S.train537.adv = adv; o[k] = self543._t.LIB.map((x) => ({ n: x[0], g: x[2] || '', bar: liveQuick725.bar(x[0]), ...progress745.startWeight(x[0]) })); } return o; });
  const of = (k, n) => w[k].find((x) => x.n === n);
  assert.deepStrictEqual([of('adv', 'Dumbbell Romanian deadlift').w, of('adv', 'Dumbbell Romanian deadlift').each, of('small', 'Dumbbell Romanian deadlift').w], [60, true, 12.5]); // was 215 in each hand
  for (const [k, bw, f] of [['small', 130, .65], ['adv', 185, 2.3]]) {
    const heavy = w[k].filter((x) => /dumbbells|kettlebell/.test(x.g) && x.w > bw * f * .2 + 5); assert.deepStrictEqual(heavy, [], 'dumbbells and kettlebells start light');
    assert.deepStrictEqual(w[k].filter((x) => x.bar && x.w < 45), [], 'a barbell weighs 45 lb by itself');
    assert.deepStrictEqual(w[k].filter((x) => x.each && !/dumbbells/.test(x.g)).map((x) => x.n), [], 'only dumbbells are per hand');
  }
  await ev(() => { S.profile.weight = 185; S.profile.sex = 'male'; S.train537.level = 'exp'; S.train537.adv = 1; save(); });

  /* ---------- the live screen ---------- */
  const open = async (k, n) => {
    if (!open.began) {
      open.began = true; await ev(() => { entryMode = ''; tab = 'Workout'; render(); entryStart('live'); tab = 'Home'; render(); }); await page.waitForTimeout(400);
      await t.pastWarm();
    }
    await ev(([k, n]) => { entryWorkout = k; entryMode = 'live'; entryExercise = n; tab = 'Home'; render(); }, [k, n]);
    await page.waitForFunction((n) => { const p = document.querySelector('#entryPanel.lqf'); return p && entryExercise === n && p.querySelector('.lq-weight'); }, n); await page.waitForTimeout(400);
    return ev(() => { const q = (s) => (document.querySelector('#entryPanel ' + s) || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim(); const L = document.querySelector('.lq-weight label'); return { label: [...L.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent.trim()).join(''), was: q('.lq-was'), w: document.getElementById('entryLoad').value, warm: [...document.querySelectorAll('#entryPanel .wu693')].map((b) => b.textContent.replace(/ ?effort.*/, '').trim()), more: q('.box560'), coach: q('.lq-coach'), photo: !!document.querySelector('#entryPanel .lq-hero img') }; });
  };
  let s = await open('posterior', 'Dumbbell Romanian deadlift');
  assert.strictEqual(s.label, 'Weight in each hand (lb)'); assert.strictEqual(s.w, '60'); assert.deepStrictEqual(s.warm, ['30 lb × 10', '45 lb × 5'], 'a 45 lb warm-up is not the bar');
  await page.evaluate(() => { document.querySelector('.lq-warm').open = true; }); await page.locator('#entryPanel .wu693').nth(1).click();
  assert(/^✓ 45 lb × 5/.test(await page.locator('#entryPanel .wu693').nth(1).innerText()));
  s = await open('posterior', 'Deadlift'); assert.strictEqual(s.label, 'Total with the bar (lb)'); assert.strictEqual(s.warm[0], 'Bar × 10');

  /* ---------- pull-ups ---------- */
  const pull = () => ev(() => exerciseList('pull'));
  let p = await pull(); assert(/^Pull-up\|/.test(p[0]) && /^Assisted pull-up\|/.test(p[1]) && !p.some((r) => /back-off/.test(r)), 'no back-off sets at bodyweight: ' + p);
  s = await open('pull', 'Pull-up'); assert.deepStrictEqual([s.label, s.w], ['Added weight (lb)', '0']); assert(/Use your bodyweight/.test(s.more));
  s = await open('pull', 'Assisted pull-up'); assert.deepStrictEqual([s.label, s.w, s.warm.length], ['Machine help (lb)', '30', 0]); assert(/lighter sets after your own pull-ups/.test(s.more) && /Lighter sets now/.test(s.coach), s.more + s.coach);
  // no machine: the next best move; nothing to make lighter: no such sets
  const gear = (g) => ev((g) => { S.profile.trainingEquipment = { location: 'gym', gear: g, restrictions: [], notes: '' }; return exerciseList('pull'); }, g), all = await ev(() => trainingEquipment().gear);
  p = await gear(all.filter((g) => g !== 'machines')); assert(/^(Lat pulldown|Close-grip lat pulldown)\|/.test(p[1]), '' + p); assert.strictEqual(new Set(p.map((r) => r.split('|')[0])).size, p.length, 'nothing twice');
  await gear(all);
  // 5 lb added isn't enough to make the later sets lighter
  await ev(() => { S.setDetails = { '2026-12-22|Pull-up': [{ load: 5, reps: 8, effort: 8 }] }; }); assert(/^Assisted pull-up\|/.test((await pull())[1]));
  // with weight added last time there is something to take off: 85% of body and weight together
  await ev(() => { S.setDetails = { '2026-12-22|Pull-up': [{ load: 45, reps: 6, effort: 8 }] }; save(); });
  p = await pull(); assert(/^Pull-up back-off sets\|/.test(p[1]), '' + p);
  s = await open('pull', 'Pull-up back-off sets'); assert.deepStrictEqual([s.label, s.w, s.photo], ['Added weight (lb)', '10', true]); assert(/Back-off target10 lb/.test(s.more) && /counting your body and the 45 lb/.test(s.more), s.more);
  s = await open('pull', 'Pull-up'); assert.deepStrictEqual(s.warm, ['Bodyweight × 5']);
  // ...and if they do them at bodyweight today, it says so instead of naming a weight
  assert.deepStrictEqual(await ev(() => { S.setDetails[today() + '|Pull-up'] = [{ load: 0, reps: 9, effort: 8 }]; const b = liftplan690.backoff('Pull-up back-off sets'); return [b.load, b.from]; }), [0, 0]);
  // sets already logged today keep their place
  assert(/^Pull-up back-off sets\|/.test(await ev(() => { S.setDetails = { [today() + '|Pull-up back-off sets']: [{ load: 0, reps: 6, effort: 8 }] }; return exerciseList('pull')[1]; })));

  /* ---------- barbell back-off sets: as before, and for the lift that is in the workout ---------- */
  await ev(() => { S.setDetails = { [today() + '|Barbell back squat']: [{ load: 225, reps: 6, effort: 8 }], [today() + '|Dumbbell bench press']: [{ load: 60, reps: 10, effort: 7 }] }; });
  assert.deepStrictEqual(await ev(() => ['Barbell back squat', 'Dumbbell bench press'].map((n) => liftplan690.backoff(n + ' back-off sets').load)), [190, 50]);
  const lost = await ev(() => { const o = []; S.setDetails = {}; for (let st = 0; st < 7; st++) { const c = coachPrefs(); c.auto = false; c.style = st; for (const k of ['push', 'pull', 'lower', 'upper', 'full', 'posterior']) { const l = exerciseList(k), n = l.map((r) => r.split('|')[0]); n.forEach((x) => { if (/ back-off sets$/.test(x) && !n.includes(x.replace(/ back-off sets$/, ''))) o.push(st + ' ' + k + ' ' + x); if (/^(Pull|Chin)-up back-off/.test(x)) o.push(st + ' ' + x); }); } } return o; });
  assert.deepStrictEqual(lost, []);
});
