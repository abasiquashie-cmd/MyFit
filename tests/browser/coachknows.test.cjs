// 7.59.0 The coaches know you: every remark is true against the logs, each style has its own words, nothing repeats within a week,
// and "Where does it hurt?" holds only the lifts that use the sore area.
const { run } = require('./helpers.cjs');
run('coachknows', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await page.setViewportSize({ width: 412, height: 830 });
  const user = async (coach, o = {}) => { if (page.url() !== 'about:blank') await t.reset(); await t.at('2026-11-23T07:00:00'); await t.user(Object.assign({ coach, name: 'Sam', days: 4, time: '17:30', level680: 'some', goal: 'bulk' }, o)); };
  /* six weeks of logs up to `end`: weights go up 5 lb a week, one missed day, protein short on the days given */
  const seed = (end, o = {}) => ev(([end, o]) => {
    S.meals = {}; S.mealSlots = {}; S.work = {}; S.setDetails = {}; S.recovery = {}; S.checkin518 = {}; S.joined734 = '2026-11-23'; openCheckin514 = null; const T = targets(), first = new Date('2026-11-23T12:00:00');
    for (let d = new Date(first); dateKey(d) < end; d.setDate(d.getDate() + 1)) {
      const k = dateKey(d), wk = Math.floor((d - first) / 6048e5), ty = schedule()[(d.getDay() + 6) % 7], ago = Math.round((new Date(end + 'T12:00:00') - d) / 864e5);
      S.meals[k] = mealTypes.map((m) => ({ items: [{ name: 'rice', g: 300, k: T[0] * .25 / 3, p: T[1] * ((o.low || []).includes(ago) ? .6 : 1) * .25 / 3, c: 30, f: 5 }], planSlot: k + '|' + m, rx: 'x', time: new Date(k + 'T12:10:00').toISOString() }));
      if (ty === 'mobility' && o.easy) S.work[k + '|Child pose'] = { sets: 2 };
      if (!/rest|mobility/.test(ty) && !(o.miss || []).includes(k)) exerciseList(ty).forEach((r) => { const [n, s, q] = r.split('|'), hi = +(String(q).match(/(\d+)\D*$/) || [])[1] || 10; S.work[k + '|' + n] = { sets: +s }; S.setDetails[k + '|' + n] = Array.from({ length: +s }, () => ({ load: 50 + 5 * wk, reps: hi, effort: 7 })); });
    }
    S.checkin514 = { date: end, done: Object.fromEntries(['workout', 'meal0', 'meal1', 'meal2', 'meal3', 'meal4', 'meal5'].map((k) => [k, true])) }; S.coachDelivered = Object.fromEntries(['morning', 'meal', 'workout', 'evening'].map((k) => [end + '|' + k, true]));
    S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1, snooze: {} }; S.wb746 = end; S.sun746 = end; writeProfilePreference('myfit-tour', 'done'); writeProfilePreference('ryw-said', ''); save();
  }, [end, o]);
  const said = async () => { await t.tab('Home'); await wait(150); return page.locator('#rdCoach').innerText(); };
  const check = (k, c) => ev(([k, c]) => { S.checkin518 = { [k]: c }; syncRecovery518(c); save(); }, [k, c]);

  /* ---------- the facts come from the logs ---------- */
  await user(0); await t.at('2027-01-05T07:10:00'); await seed('2027-01-05', { low: [1, 2, 3, 5, 7], easy: true });
  let f = await ev(() => coachKnows759.facts());
  assert.deepStrictEqual([f.week, f.protein.hit, f.protein.n], [{ plan: 4, done: 4, full: true }, 2, 7]); assert(f.gain && f.gain.b.load > f.gain.a.load && f.gain.b.reps >= f.gain.a.reps, JSON.stringify(f.gain));
  assert(await ev((g) => Object.entries(S.setDetails).some(([k, v]) => k === g.b.date + '|' + g.n && v.some((s) => s.load === g.b.load && s.reps === g.b.reps)), f.gain), 'the gain is in the logs');
  assert(/^Marcus: Morning, Sam\. /.test(await said()), await said());
  await seed('2027-01-05', { miss: ['2026-12-31'], easy: true }); f = await ev(() => coachKnows759.facts());
  assert.deepStrictEqual(f.week, { plan: 4, done: 3, full: false }, 'stretching on an easy day doesn\u2019t make up for a missed lift'); assert.strictEqual(f.streak, 0);
  assert(!/4 (for|of) 4/.test(await said()));
  /* what is said never changes the plan, and is remembered outside it */
  const before = await ev(() => JSON.stringify(S)); await ev(() => { render(); coachKnows759.card(''); }); assert.strictEqual(await ev(() => JSON.stringify(S)), before); assert(await ev(() => JSON.parse(readProfilePreference('ryw-said')).k));

  /* ---------- seven styles, all the words, nothing left unfilled, all different ---------- */
  const words = await ev(() => { const bad = [], K = coachKnows759; for (const B of [K.SAY, K.DO]) for (const k in B) { if (B[k].length !== 7 || new Set(B[k]).size !== 7) bad.push(k); } K.FIRST.forEach((l, i) => { if ([...l].sort().join() !== Object.keys(K.SAY).filter((k) => k !== 'first').sort().join()) bad.push('order ' + i); }); if (new Set(K.FIRST.map(String)).size !== 7) bad.push('same order'); return bad; });
  assert.deepStrictEqual(words, []);

  /* ---------- where does it hurt ---------- */
  await user(0); await t.at('2027-01-05T07:10:00'); await seed('2027-01-05'); await t.tab('Home');
  await ev(() => checkSheet518()); assert.strictEqual(await page.locator('#where759').count(), 0, 'not asked until something hurts');
  await page.locator('#sheet517 button', { hasText: /^Sore$/ }).click(); await page.locator('#sheet517 button', { hasText: /^Shoulder$/ }).click(); await page.locator('#sheet517 button', { hasText: /^Neck$/ }).click(); await page.locator('#sheet517 button', { hasText: /^Neck$/ }).click();
  await ev(() => { ci518.sleep = 7; ci518.energy = 3; saveCheck518(); }); await wait(300);
  assert.deepStrictEqual(await ev(() => S.checkin518[today()].where), ['shoulder']); assert.deepStrictEqual(await ev(() => validState(JSON.parse(JSON.stringify(S))) && JSON.parse(JSON.stringify(S.checkin518[today()].where))), ['shoulder']);
  const goes = () => ev(() => { const r = (n) => { const l = { a: [{ load: 100, reps: 10 }, { load: 100, reps: 10 }, { load: 100, reps: 10 }], date: '2027-01-01' }, x = lasttime555._t.target(n, l, lasttime555._t.range('8-10'), recoveryAdvice(S.recovery[today()])); return x.kind; }; return ['Barbell bench press', 'Dumbbell shoulder press', 'Leg press', 'Leg extension', 'Standing calf raise'].map(r); });
  let g = await goes(); assert(g[0] !== 'up' && g[1] !== 'up', 'a sore shoulder holds the presses: ' + g); assert.deepStrictEqual(g.slice(2), ['up', 'up', 'up'], 'and leaves the legs alone');
  assert(/shoulder is sore/i.test(await said()), await said());
  await t.tab('Coach'); await wait(200); const card = await page.locator('.rd-brief').innerText(); assert(/shoulder/.test(await page.locator('.rd-checkin').innerText()) && /Update/.test(await page.locator('.rd-checkin').innerText())); assert(/Sam/.test(card) && /lb/.test(card) && /hurts/.test(card), card);
  await check('2027-01-05', { sleep: 7, energy: 3, mood: 'Fine', ache: 'Sore' }); assert((await goes()).every((k) => k !== 'up'), 'no place named: everything holds, as before');
  await check('2027-01-05', { sleep: 4.5, energy: 3, mood: 'Fine', ache: 'Sore', where: ['shoulder'] }); assert((await goes()).every((k) => k !== 'up'), 'a very short night still holds everything');
  await check('2027-01-05', { sleep: 7, energy: 3, mood: 'Fine', ache: 'Pain', where: ['knee'] }); assert((await goes()).every((k) => k !== 'up')); const pain = await said(); assert(/pain in your knee\. Stop anything that hurts/.test(pain), pain);
  assert(await ev(() => { const S1 = sore759.uses; return !S1('Leg press', ['shoulder']) && !S1('Calf raise', ['arm']) && !S1('Lying leg curl', ['arm']) && !S1('Cable crunch', ['ankle']) && S1('Treadmill run', ['ankle']) && S1('Barbell back squat', ['knee']); }));
  assert.deepStrictEqual(await ev(() => { ci518 = { ...S.checkin518[today()], ache: 'No' }; saveCheck518(); return S.checkin518[today()].where || []; }), [], 'nothing hurts: no place kept');

  /* ---------- someone new, and someone on their own ---------- */
  await t.reset(); await t.at('2027-01-05T07:10:00'); await t.user({ coach: 16, name: 'Sam' }); const nw = await ev(() => { const k = coachKnows759.pick(); return [k, coachKnows759.say(k), coachKnows759.facts().week]; }); assert.strictEqual(nw[0], 'first', nw + ''); assert.strictEqual(nw[2], null); assert(!/\d/.test(nw[1]));
  await ev(() => { coachLevel630.set ? coachLevel630.set('own') : 0; render(); }); if (await ev(() => coachLevel630.level() === 'own')) assert.deepStrictEqual(await ev(() => [coachKnows759.open({ now: 400 }), coachKnows759.card('')]), ['', null]);

});
