// 7.29.0: short workouts say what they mean for the goal, and get harder only for experienced people when it's safe.
const assert = require('assert');
const { run } = require('./helpers.cjs');
run('shortgoal', async (t) => {
  const { page } = t;
  await t.at('2026-12-21T18:00:00');
  const fresh = async (extra) => {
    await t.open(); await t.reset(); await t.user(Object.assign({ coach: 0 }, extra));
    await page.evaluate(() => { S.train537.level = 'exp'; S.train537.adv = 0; S.work = { '2026-12-17|Leg press': { sets: 3, reps: 10, load: 100, effort: 7 } }; S.profile.sessionMinutes516 = 30; });
  };
  await fresh();
  // harder: more sets in the same time, the main lift keeps its full rest
  const r = await page.evaluate(() => {
    const K = ['push', 'pull', 'lower', 'posterior', 'upper', 'full'], n = (k) => exerciseList(k).reduce((a, x) => a + (+x.split('|')[1] || 0), 0);
    const look = () => K.map((k) => ({ k, n: n(k), m: fuller539.minutes(k), L: S.profile.sessionMinutes516 })), o = {};
    for (const L of [20, 30]) { S.profile.sessionMinutes516 = L; const w = S.work; o['h' + L] = look(); S.work = {}; o['e' + L] = look(); S.work = w; }
    S.profile.sessionMinutes516 = 30; o.main = shortday728.quick('Leg press', 0); o.other = shortday728.quick('Lateral raise', 2); o.big = shortday728.quick('Barbell row', 2);
    return o;
  });
  for (const L of [20, 30]) {
    r['h' + L].forEach((x, i) => { assert(x.n >= r['e' + L][i].n, 'never fewer sets: ' + JSON.stringify([x, r['e' + L][i]])); assert(x.m <= L + 3, 'still fits: ' + JSON.stringify(x)); });
    const sum = (l) => l.reduce((a, x) => a + x.n, 0);
    // 7.54.0 was 1.15: changing exercises takes the same 3 minutes however hard the sets are
    assert(sum(r['h' + L]) > sum(r['e' + L]) * 1.1, L + ' min has more sets: ' + sum(r['h' + L]) + ' vs ' + sum(r['e' + L]));
  }
  assert.strictEqual(r.main, null, 'the main lift keeps its rest'); assert.strictEqual(r.other.rest, 60); assert.strictEqual(r.big.rest, 90);

  // every reason to hold back turns it off
  const off = await page.evaluate(() => {
    const o = { start: shortday728.hard() }, keep = JSON.stringify({ p: S.profile, t: S.train537, w: S.work });
    const back = () => { const k = JSON.parse(keep); S.profile = k.p; S.train537 = k.t; S.work = k.w; delete S.recovery; delete S.health680; delete S.care686; delete S.busy522; };
    const T = {
      beginner: () => { S.train537.level = 'beginner'; }, some: () => { S.train537.level = 'some'; }, older: () => { S.profile.age = 66; }, teen: () => { S.profile.age = 16; },
      health: () => { S.health680 = { yes: ['heart'] }; }, pregnant: () => { S.care686 = { preg: 'pregnant' }; },
      pain: () => { S.recovery = { [today()]: { sleep: 8, energy: 5, soreness: 1, pain: true } }; }, tired: () => { S.recovery = { [today()]: { sleep: 6, energy: 4, soreness: 1, pain: false } }; },
      limits: () => { S.profile.trainingEquipment.restrictions = ['floor']; }, away: () => { S.work = { '2026-11-20|Leg press': { sets: 3, reps: 10, load: 100, effort: 7 } }; },
      justToday: () => { S.work = { '2026-12-21|Leg press': { sets: 3, reps: 10, load: 100, effort: 7 } }; }, long: () => { S.profile.sessionMinutes516 = 45; }
    };
    for (const k in T) { T[k](); o[k] = shortday728.hard(); back(); }
    S.recovery = { [today()]: { sleep: 8, energy: 5, soreness: 1, pain: false } }; o.good = shortday728.hard(); back();
    return o;
  });
  assert.strictEqual(off.start, true); assert.strictEqual(off.good, true, 'a good check-in keeps it on');
  Object.keys(off).filter((k) => k !== 'start' && k !== 'good').forEach((k) => assert.strictEqual(off[k], false, 'held back: ' + k));

  // the 20-min option warns the first time, then on the third in a week
  await page.evaluate(() => { S.profile.sessionMinutes516 = 60; save(); tab = 'Workout'; render(); });
  await page.locator('#app button:has-text("20-min option")').click();
  let s = await page.locator('.sd729').innerText();
  assert(/instead of \d+/.test(s) && /Building more will be slower/.test(s) && /won.t set you back/.test(s), 'warns: ' + s);
  assert.strictEqual(await page.evaluate(() => busy522.on()), false, 'nothing changes before the person chooses');
  await page.locator('.sd729 button:has-text("Do the 20-minute workout")').click();
  assert.strictEqual(await page.evaluate(() => busy522.on()), true);
  await page.evaluate(() => { closeSheet517(); tab = 'Home'; entryMode = 'live'; entryExercise = livePlan()[0][0]; render(); }); // past the safety guide
  await page.waitForSelector('#entryPanel');
  // rests: the main lift as usual, 60 to 90 seconds after the others
  const rest = await page.evaluate(() => {
    const go = (i) => { const n = livePlan()[i][0]; entryExercise = n; render(); restUntil = 0; document.getElementById('entryLoad').value = 60; document.getElementById('entryReps').value = 8; entrySave(); return Math.round((restUntil - Date.now()) / 1000); };
    return [go(0), go(1), livePlan()[1][0]];
  });
  assert(rest[0] >= 88, 'main lift rest: ' + rest); assert(rest[1] > 50 && rest[1] <= 91, 'other lifts rest: ' + rest);
  const second = await page.evaluate(() => { closeSheet517(); S.busy522 = { '2026-12-20': true }; entryMode = ''; tab = 'Workout'; render(); shortday728.start(); const e = document.querySelector('.sd729'); return !!(e && e.offsetParent); });
  assert.strictEqual(second, false, 'no second warning');
  await page.evaluate(() => { S.busy522 = { '2026-12-20': true, '2026-12-18': true }; shortday728.start(); });
  assert(/third short workout in a week/.test(await page.locator('.sd729').innerText()), 'third in a week');
  await page.locator('.sd729 button:has-text("Do the full")').click();
  assert.strictEqual(await page.evaluate(() => busy522.on()), false, 'full workout');

  // saving a short session length, by goal
  for (const [g, re] of [['strong', /Getting stronger will be slower/], ['fat', /food plan does more of the work/], ['heart', /150 active minutes/]]) {
    s = await page.evaluate((g) => { S.train537.main = g; S.train537.goals = [g]; setSessionMinutes516(30); return document.querySelector('.sd729').innerText; }, g);
    assert(re.test(s) && /sets a week/.test(s), g + ': ' + s);
  }
  await page.locator('.sd729 button:has-text("Use 45 minutes")').click();
  assert.strictEqual(await page.evaluate(() => S.profile.sessionMinutes516), 45);
  // days people planned themselves: no cut, no warning
  assert.strictEqual(await page.evaluate(() => { S.profile.sessionMinutes516 = 30; return shortday728.line('ss1') + shortday728.line('rest'); }), '');
  // the coach asks for a bit more in a short session, and never past the usual caps
  const e = await page.evaluate(() => {
    delete S.busy522; S.setDetails = {}; S.train537.main = 'muscle'; S.train537.goals = ['muscle']; const n = exerciseList(workout())[1].split('|')[0];
    S.setDetails['2026-12-17|' + n] = [{ load: 50, reps: 10, effort: 7 }, { load: 50, reps: 9, effort: 7 }]; S.work['2026-12-17|' + n] = { sets: 2, reps: 9, load: 50, effort: 7 };
    const o = []; for (let c = 0; c < 9; c++) { const ac = activeCoach; activeCoach = () => c; const a = liveQuick725.aim(n, 0), h = shortday728.hard(), w = S.profile.sessionMinutes516; S.profile.sessionMinutes516 = 60; const b = liveQuick725.aim(n, 0); S.profile.sessionMinutes516 = w; activeCoach = ac; o.push([c, h, a && a.n, b && b.n]); }
    return o;
  });
  e.forEach((x) => { if (x[2] == null) return; assert(x[2] <= 8 && x[2] >= x[3] && x[2] - x[3] <= 1, 'effort: ' + JSON.stringify(e)); });
  assert(e.some((x) => x[1] && x[2] > x[3]), 'someone asks for more: ' + JSON.stringify(e));
  // saved data still opens
  await page.evaluate(() => save()); await t.open();
  assert.strictEqual(await page.evaluate(() => S.profile.sessionMinutes516 + ' ' + S.short729.seen), '30 1');
});
