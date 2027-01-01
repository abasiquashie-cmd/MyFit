// 7.25.0 Live workout with quick taps: one tap on the reps logs the set, the coach sets the effort to aim for,
// and asking for hard sets never holds the weights back.
const { run } = require('./helpers.cjs');

run('livequick', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(6000);
  await t.at('2026-12-21T17:30:00'); // Monday, quads and calves
  await t.user({ coach: 16 });
  const seed = (reps, extra = {}) => page.evaluate(([reps, extra]) => {
    S.setDetails = {}; S.work = {}; S.detailUnified = {};
    exerciseList('lower').forEach((r) => { const [n, s, q] = r.split('|'); if (/^\d/.test(q) && !/sec|min/.test(q)) S.setDetails['2026-12-14|' + n] = Array.from({ length: +s }, () => ({ load: 50, reps, effort: 7, ...extra })); });
    save(); render();
  }, [reps, extra]);
  const sets = (n) => page.evaluate((n) => (S.setDetails[today() + '|' + n] || []), n);
  const now = () => page.evaluate(() => entryExercise);
  const chip = async (n) => { await page.locator('.lq-chips button', { hasText: new RegExp('^' + n + '$') }).click(); await page.waitForTimeout(850); };
  const txt = (q) => page.evaluate((q) => (document.querySelector(q) || { innerText: '' }).innerText.replace(/\s+/g, ' ').trim(), q);
  const start = async () => {
    await page.evaluate(() => { entryMode = ''; tab = 'Workout'; render(); });
    await page.evaluate(() => { entryStart('live'); tab = 'Home'; render(); }); await page.waitForTimeout(400);
    await t.pastWarm(); await page.waitForTimeout(400);
  };
  const effort = async (n) => { await page.locator('.lq-morebtn').click(); await page.fill('#entryEffort', String(n)); await page.locator('.lq-x').click(); }; // 7.49.0 under More
  await seed(9);
  await start();
  const first = await now();
  assert.strictEqual(first, 'Leg press');
  assert.strictEqual(await page.locator('#entryReps:visible').count(), 0, 'no typing needed');
  assert(/^Stop with 2 reps left\. Effort 8$/.test(await txt('.lq-coach')), await txt('.lq-coach'));
  assert.strictEqual(await txt('.lq-chips .on'), '10', 'one more rep than last time is highlighted');

  // Weight by tapping, then one tap logs the set and starts the rest timer. A double tap is one set.
  await page.locator('.lq-step').last().click();
  assert.strictEqual(await page.inputValue('#entryLoad'), '55');
  await page.locator('.lq-step').first().click();
  await page.evaluate(() => { const b = () => document.querySelector('.lq-chips [data-r="10"]'); b().click(); b() && b().click(); });
  await page.waitForTimeout(850);
  let l = await sets(first);
  assert.deepStrictEqual(l, [{ load: 50, reps: 10, effort: 8, aim: 8, auto: 1 }]);
  assert(await page.evaluate(() => restUntil > Date.now()), 'rest timer runs');

  // How it felt changes the next set's advice; well short of the reps reads as hard without asking.
  await page.locator('.lq-felt button', { hasText: 'Harder' }).click(); await page.waitForTimeout(100);
  const said = () => page.evaluate(() => document.querySelector('.lq-coach').textContent); // the reason is hidden on a short screen
  const lb0 = +(await page.inputValue('#entryLoad')); assert(new RegExp('That last set was hard\\.Use ' + (lb0 - 5) + ' lbEffort 7').test(await said()), await said());
  await page.locator('.lq-use').click(); assert.strictEqual(+(await page.inputValue('#entryLoad')), lb0 - 5, '7.62.0 one tap does what the coach says'); assert.strictEqual(await page.locator('.lq-use').count(), 0); await page.evaluate((w) => { const i = document.getElementById('entryLoad'); i.value = w; i.dispatchEvent(new Event('input', { bubbles: true })); }, lb0);
  assert.strictEqual((await sets(first))[0].effort, 9);
  await page.locator('.lq-felt button', { hasText: 'Easier' }).click(); await page.waitForTimeout(100);
  assert(new RegExp('You had more in you\\.Use ' + (lb0 + 5) + ' lb').test(await said()), await said());
  assert.strictEqual(await page.evaluate(() => liveQuick725.guess(8, 6, 10, 8)), 10);
  assert.strictEqual(await page.evaluate(() => liveQuick725.guess(8, 9, 10, 8)), 8, 'one rep short is still on target');

  // The next exercise opens by itself; Undo brings the last set back.
  await chip(9); await chip(9); await page.waitForTimeout(1700);
  assert.strictEqual(await now(), 'Leg extension');
  await page.locator('.lq-feel [data-undo]').click(); await page.waitForTimeout(400);
  assert.strictEqual(await now(), first); assert.strictEqual((await sets(first)).length, 2);
  await page.locator('.lq-other').click(); await page.fill('#entryReps', '15'); await page.locator('.wo-log').click(); await page.waitForTimeout(2500);
  assert.strictEqual((await sets(first))[2].reps, 15, 'Other takes any number');

  // One tap for the whole exercise, and Finish once everything is done.
  await page.locator('.lq-all').click(); await page.waitForTimeout(2300);
  assert.strictEqual((await sets('Leg extension')).length, 3);
  assert.strictEqual((await page.evaluate(() => S.work[today() + '|Leg extension'].sets)), 3, 'counted as done');
  assert.deepStrictEqual(t.alerts, []);
  await page.evaluate(() => { const p = livePlan(); p.forEach((r) => { if (r[0] !== p[2][0]) S.work[today() + '|' + r[0]] = { ...S.work[today() + '|' + r[0]], sets: +r[1] }; }); save(); entryExercise = p[2][0]; render(); });
  await page.waitForTimeout(400); await page.locator('.lq-all').click(); await page.waitForTimeout(900);
  assert.strictEqual(await txt('.lq-all'), 'Finish workout');

  // Each coach's effort, and the data that changes it.
  const aims = (extra) => page.evaluate((extra) => {
    S.setDetails = { '2026-12-14|Leg press': [1, 2, 3].map(() => ({ load: 50, reps: 9, effort: 7, ...(extra || {}) })) }; S.train537 = { ...S.train537, level: 'exp' };
    return Object.fromEntries([0, 4, 8, 12, 16, 20, 24].map((c) => { S.coachPrefs = { ...S.coachPrefs }; const m = coachMethod730, s = m.style; m.style = () => c / 4; const L = m.lighter; m.lighter = () => false; const o = [0, 1, 2].map((i) => { return liveQuick725.aim('Leg press', i).n; }); m.style = s; m.lighter = L; return [c / 4, o.join()]; }));
  }, extra);
  assert.deepStrictEqual(await aims(), { 0: '8,8,9', 1: '8,8,8', 2: '8,8,8', 3: '7,7,8', 4: '8,8,8', 5: '7,7,7', 6: '6,6,6' });
  assert.strictEqual((await aims({ effort: 9 }))[4], '7,7,7', 'eases off after a grind');
  assert.strictEqual((await aims({ effort: 6, aim: 8, felt: -1 }))[4], '8,8,9', 'pushes more after an easy one, 9 only on the last set');
  const rec = await page.evaluate(() => { S.recovery = { [today()]: { sleep: 4, energy: 2, soreness: 4, pain: false } }; const a = liveQuick725.aim('Leg press', 0); S.recovery = {}; return a; });
  assert.strictEqual(rec.n, 5); assert(/check-in/.test(rec.why));
  // A push when there is room, in the coach's words, and never past their method or to failure.
  const say = (opt) => page.evaluate((opt) => {
    const k = (d, l) => { S.setDetails[d + '|Leg press'] = l; }, m = coachMethod730, s0 = m.style, l0 = m.lighter, c0 = m.careful, g0 = m.gentle;
    S.setDetails = {}; k('2026-12-14', opt.last); if (opt.before) k('2026-12-07', opt.before); if (opt.now) k(today(), opt.now);
    S.recovery = opt.rec ? { [today()]: opt.rec } : {};
    m.style = () => opt.st; m.lighter = () => !!opt.light; m.gentle = () => !!(opt.gentle || opt.careful); m.careful = () => !!opt.careful;
    const a = liveQuick725.aim('Leg press', (opt.now || []).length);
    m.style = s0; m.lighter = l0; m.careful = c0; m.gentle = g0; S.recovery = {}; return a;
  }, opt);
  const x = (reps, o = {}) => ({ load: 50, reps, effort: 8, aim: 8, auto: 1, ...o }), three = (r, o) => [x(r, o), x(r, o), x(r, o)];
  let v = await say({ st: 1, last: three(9), before: three(9) });
  assert(v.push && v.n === 8 && /No coasting/.test(v.why), JSON.stringify(v));
  assert(!(await say({ st: 1, last: three(10), before: three(9) })).push, 'improving already: no push needed');
  v = await say({ st: 4, last: three(9), now: [x(10), x(10)] });
  assert(v.push && v.n === 9 && /Last set\. One more rep if your form holds/.test(v.why), JSON.stringify(v));
  for (const st of [0, 1, 2, 3, 4, 5, 6]) assert((await say({ st, last: three(9), before: three(9), now: [x(10), x(12, { effort: 6, auto: undefined, felt: -1 })] })).n <= [9, 9, 8, 8, 9, 8, 7][st], 'within the method: ' + st);
  const nope = { st: 0, last: three(9), before: three(9), now: [x(10), x(10)] };
  for (const [why, o] of Object.entries({ careful: { careful: 1 }, 'lighter week': { light: 1 }, pain: { rec: { sleep: 8, energy: 4, soreness: 1, pain: true } }, tired: { rec: { sleep: 6, energy: 4, soreness: 1, pain: false } }, 'a hard set today': { now: [x(10, { effort: 9 }), x(10)] }, 'a tough last time': { last: three(9, { effort: 10 }) } })) assert(!(await say({ ...nope, ...o })).push, 'no push: ' + why);
  assert((await say({ ...nope, gentle: 1 })).n <= 8, 'beginners are pushed gently');

  // Warm-ups have an easy effort that rises with the weight.
  const w = (st, g, rec) => page.evaluate(([st, g, rec]) => { const m = coachMethod730, s0 = m.style, g0 = m.gentle; m.style = () => st; m.gentle = () => g; S.recovery = rec ? { [today()]: rec } : {}; const r = [45, 90, 135, 180].map((a) => liveQuick725.warm(a, 225).n).join(); m.style = s0; m.gentle = g0; S.recovery = {}; return r; }, [st, g, rec]);
  assert.strictEqual(await w(0, false), '2,2,3,5'); assert.strictEqual(await w(6, false), '2,2,2,4'); assert.strictEqual(await w(4, true), '2,2,2,4');
  assert.strictEqual(await w(4, false, { sleep: 4, energy: 2, soreness: 4, pain: false }), '2,2,2,4', 'easier when tired');
  assert(await page.evaluate(() => { S.setDetails = {}; return /New to you/.test(liveQuick725.aim('Leg press', 0).why); }));

  // A coach who asks for effort 9 doesn't stop the weight going up; a real grind still does.
  const next = (s) => page.evaluate((s) => lasttime555._t.target('Leg press', { date: '2026-12-14', a: [s, s, s] }, { lo: 8, hi: 12 }, 'normal').kind, s);
  assert.strictEqual(await next({ load: 50, reps: 12, effort: 9, aim: 9, auto: 1 }), 'up');
  assert.strictEqual(await next({ load: 50, reps: 12, effort: 10, aim: 9 }), 'hold');
  assert.strictEqual(await next({ load: 50, reps: 12, effort: 9 }), 'hold', 'older logs as before');

  // Spotter, free weights only: a tip on heavy sets, and a box to check at effort 9 and up, once per set (7.47.0).
  await page.evaluate(() => { window.plan0 = livePlan; window.livePlan = livePlan = () => [['Barbell back squat', '3', '8–12'], ['Leg extension', '3', '8–12']]; });
  const open = async (now, own) => { await page.evaluate(([now, own]) => {
    coachMethod730.gentle = () => false; coachMethod730.careful = () => false; coachMethod730.lighter = () => false; coachMethod730.style = () => 4;
    S.recovery = {}; S.work = {}; S.detailUnified = {}; S.setDetails = { '2026-12-14|Barbell back squat': [1, 2, 3].map(() => ({ load: 50, reps: 9, effort: 8, aim: 8, auto: 1 })) };
    if (now) { S.setDetails[today() + '|Barbell back squat'] = [1, 2].map(() => ({ load: 50, reps: 10, effort: 8, aim: 8, auto: 1 })); S.detailUnified[today() + '|Barbell back squat'] = true; S.work[today() + '|Barbell back squat'] = { sets: 2, weight: 50, reps: 10 }; }
    save(); try { closeSheet517(); } catch (e) { } entryMode = 'live'; tab = 'Home'; entryWorkout = 'lower'; entryExercise = 'Leg extension'; render();
  }, [now, own]); await page.waitForTimeout(300); await page.evaluate(() => { entryExercise = 'Barbell back squat'; render(); }); await page.waitForTimeout(400); };
  await open(false);
  assert(/Heavy set\. Have a spotter/.test(await txt('.lq-spot')), 'recommended at 8: ' + await txt('.lq-spot'));
  await page.evaluate(() => { coachMethod730.style = () => 0; liveQuick725.paint(); }); // The Beast: 9 on the last set
  await page.locator('.lq-all').click(); await page.waitForTimeout(300);
  assert.strictEqual((await sets('Barbell back squat')).length, 0, 'the whole exercise waits for the box too');
  await page.locator('.lq-spot input').check(); await page.locator('.lq-all').click(); await page.waitForTimeout(2200); // it moves on to the next exercise by itself
  assert.deepStrictEqual((await sets('Barbell back squat')).map((s) => [s.effort, s.spotter || 0]), [[8, 0], [8, 0], [9, 1]]);
  await open(true);
  await chip(10);
  assert.strictEqual((await sets('Barbell back squat')).length, 2, 'blocked without the box');
  // The reminder line can be repainted away within a moment (this depends on timing), so check the box that is asked for instead.
  assert(/required at effort 9 and up/.test(await txt('.lq-spot')) && !(await page.locator('.lq-spot input').isChecked()), 'the spotter box is asked for and still empty');
  await page.locator('.lq-other').click(); await page.locator('.wo-log').click(); await page.waitForTimeout(200);
  assert.strictEqual((await sets('Barbell back squat')).length, 2, 'typing is blocked too');
  await page.locator('.lq-spot input').check(); await chip(10);
  assert.strictEqual((await sets('Barbell back squat'))[2].spotter, 1);
  await page.waitForTimeout(2000);
  await open(true);
  await page.locator('.lq-alone').click(); await page.waitForTimeout(100);
  assert(/Stop with 2 reps left\. No spotter.*Effort 8/.test(await txt('.lq-coach')), await txt('.lq-coach'));
  await chip(10); assert.strictEqual((await sets('Barbell back squat'))[2].aim, 8, 'no spotter: logged at 8');
  await page.waitForTimeout(2000);
  // Typing a high effort yourself needs the box as well, and it is asked again for each set.
  await open(false);
  for (const n of [1, 2]) {
    await effort(10); await chip(10); assert.strictEqual((await sets('Barbell back squat')).length, n - 1);
    await page.locator('.lq-spot input').check(); await chip(10); assert.strictEqual((await sets('Barbell back squat')).length, n);
  }

  // Machines, cables and bodyweight never ask, even at effort 9 or 10.
  await page.evaluate(() => { entryExercise = 'Leg extension'; render(); }); await page.waitForTimeout(400);
  await page.fill('#entryLoad', '50'); await effort(10); await page.waitForTimeout(100);
  assert.strictEqual(await txt('.lq-spot'), '');
  await chip(10); assert.strictEqual((await sets('Leg extension'))[0].effort, 10);
  const free = await page.evaluate(() => ['Barbell bench press', 'Dumbbell row', 'Kettlebell swing', 'EZ-bar curl', 'Trap bar deadlift', 'Barbell back squat · back-off', 'Zercher squat', 'Leg press', 'Hack squat', 'Smith machine squat', 'Cable row', 'Landmine press', 'Band curl', 'Push-up', 'Bodyweight squat', 'Pull-up'].map((n) => +liveQuick725.free(n)).join(''));
  assert.strictEqual(free, '1111111000000000');
  await page.evaluate(() => { window.livePlan = livePlan = plan0; });

  // 7.26.0 Plates load both sides of the bar, and nothing that needs a weight is ever "bodyweight".
  await page.evaluate(() => { S.setDetails = {}; S.work = {}; window.livePlan = livePlan = () => [['Barbell bench press', '5', '6–8'], ['Push-up', '3', '10'], ['Leg press', '3', '8–12']]; entryExercise = 'Barbell bench press'; render(); }); await page.waitForTimeout(400);
  const plate = async (n) => { if (await page.locator('.lq-pl').isVisible().catch(() => false) && !(await page.locator('.lq-plates button').first().isVisible())) { await page.click('.lq-pl'); await page.waitForTimeout(150); } await page.locator('.lq-plates button', { hasText: new RegExp('^' + n + '$') }).click(); await page.waitForTimeout(80); return page.inputValue('#entryLoad'); };
  assert(+(await page.inputValue('#entryLoad')) >= 45, 'a new lift opens at a light starting weight'); await page.fill('#entryLoad', '');
  assert.strictEqual(await txt('.lq-all'), 'All 5 done');
  await chip(7); assert.strictEqual((await sets('Barbell bench press')).length, 0); assert(/The bar alone is 45 lb/.test(await txt('.lq-msg')));
  await page.fill('#entryLoad', '0'); assert(!/Bodyweight/.test(await txt('.lq-all'))); await page.locator('.lq-all').click(); await page.waitForTimeout(200);
  assert.strictEqual((await sets('Barbell bench press')).length, 0, '0 lb is not a bench press');
  assert(/Bar × 10/.test(await page.evaluate(() => document.querySelector('.lq-warm').textContent)), 'the empty bar is offered as a warm-up');
  assert.deepStrictEqual([await plate('1 plate'), await plate('25'), await plate('2.5'), await plate('Bar'), await plate('25')], ['135', '185', '190', '45', '95']);
  assert.strictEqual(await txt('.pl691'), 'Each side: 25 lb');
  await plate('Bar'); await page.locator('.lq-step').first().click(); assert.strictEqual(await page.inputValue('#entryLoad'), '45', 'never below the bar');
  await plate('1 plate'); await chip(7); assert.strictEqual((await sets('Barbell bench press'))[0].load, 135);
  await page.evaluate(() => { entryExercise = 'Push-up'; render(); }); await page.waitForTimeout(400);
  assert.strictEqual(await page.locator('.lq-rack').count(), 0);
  await page.fill('#entryLoad', '0'); assert(/Bodyweight × 10/.test(await txt('.lq-all'))); await chip(10); assert.strictEqual((await sets('Push-up'))[0].load, 0);
  assert.strictEqual(await page.evaluate(() => ['Barbell back squat', 'Trap bar deadlift', 'Barbell curl', 'Dumbbell bench press', 'EZ-bar curl', 'Smith machine squat', 'Leg press', 'Weighted plank'].map((n) => +liveQuick725.bar(n)).join('')), '11100000');
  assert.strictEqual(await page.evaluate(() => ['Leg press', 'Dumbbell row', 'Lat pulldown', 'Walking lunge', 'Pull-up', 'Back extension', 'Band curl'].map((n) => +liveQuick725.needsWeight(n)).join('')), '1110000');
  await page.evaluate(() => { window.livePlan = livePlan = plan0; });

  // On my own: no coach line, effort stays the person's, nothing extra is saved.
  await page.evaluate(() => coachLevel630.set('own')); await seed(9);
  await page.evaluate(() => { closeSheet517(); entryMode = 'live'; tab = 'Home'; entryExercise = 'Leg press'; entryWorkout = 'lower'; render(); }); await page.waitForTimeout(400);
  assert.strictEqual(await txt('.lq-coach'), ''); assert(!/effort/i.test(await page.evaluate(() => document.querySelector('.lq-warm').textContent)), 'no coach, no warm-up effort');
  await chip(10);
  assert.deepStrictEqual(await sets('Leg press'), [{ load: 50, reps: 10, effort: 7 }]);
  assert.deepStrictEqual(t.errors, []);
});
