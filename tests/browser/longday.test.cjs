// 7.30.0 From 40 minutes, a session takes about the time chosen, and what matters most is never what gets cut.
const { run } = require('./helpers.cjs');
run('longday', async (t) => {
  const { page, assert } = t, D = ['push', 'pull', 'lower', 'posterior', 'upper', 'full'];
  await t.at('2026-12-21T18:00:00');
  const plans = (lens, set) => page.evaluate(([D, lens, set]) => {
    Object.assign(S.train537, set || {}); const o = [];
    for (const L of lens) { S.profile.sessionMinutes516 = L; for (const k of D) { const l = exerciseList(k); o.push({ L, k, m: fuller539.minutes(k), l, again: exerciseList(k).join() === l.join(), parts: l.map((r) => shortday728.part(r)) }); } }
    return o;
  }, [D, lens, set]);
  for (const coach of [0, 3, 8]) {
    await t.open(); await t.reset(); await t.user({ coach, level680: 'adv' });
    for (const lv of ['beginner', 'some', 'exp']) for (const x of await plans([40, 45, 60, 75], { level: lv, adv: 0 })) {
      const at = coach + ' ' + lv + ' ' + JSON.stringify(x);
      assert(x.m <= x.L + 3, 'not over: ' + at); if (lv !== 'beginner') assert(x.m >= x.L - 6, 'uses the time: ' + at);
      assert(x.l.length >= 3 && x.l.every((r) => +r.split('|')[1] >= 2) && x.again, at);
      if (x.k === 'full') assert(x.parts.includes('legs'), at);
      if (x.k === 'upper' || x.k === 'full') assert(x.parts.includes('push') && x.parts.includes('pull'), at);
    }
  }
  // The main lift, focus areas and a set the coach added all stay.
  await t.open(); await t.reset(); await t.user({ coach: 3 });
  const kept = await page.evaluate(() => {
    Object.assign(S.train537, { level: 'exp', adv: 0 }); const o = {}, get = (k, n) => +(exerciseList(k).find((r) => r.split('|')[0] === n) || '|0').split('|')[1];
    S.profile.sessionMinutes516 = 90; const main = exerciseList('push')[0].split('|')[0]; S.profile.sessionMinutes516 = 45; o.main = exerciseList('push')[0].split('|')[0] === main;
    S.profile.sessionMinutes516 = 60; bodyFocus700.set('shoulders', 'build'); o.focus = [bodyFocus700.isFocus('Cable lateral raise'), bodyFocus700.isFocus('Leg extension'), get('push', 'Cable lateral raise') >= 3, fuller539.minutes('push') <= 63]; bodyFocus700.set('shoulders', '');
    S.adapt780 = { ...(S.adapt780 || {}), stall: {}, prefer: {}, vol: { 'Preacher curl': { d: 1, date: today(), why: 'easy' } } }; o.added = [get('pull', 'Preacher curl'), fuller539.minutes('pull') <= 63]; S.adapt780.vol = {};
    return o;
  });
  assert.deepStrictEqual(kept, { main: true, focus: [true, false, true, true], added: [4, true] });
  // Coaches keep their character inside the same hour, days keep what they're named for, and a lighter week is lighter.
  const st = await page.evaluate(() => {
    const as = (x, k) => coachMethod730.as(x, () => exerciseList(k)), n = (l) => l.reduce((a, r) => a + (+r.split('|')[1] || 0), 0), D = ['push', 'pull', 'lower', 'upper'], main = (l) => +l[0].split('|')[1];
    S.profile.sessionMinutes516 = 60; const o = {};
    const all = (x) => D.reduce((s, k) => s + n(as(x, k)), 0); o.beast = D.every((k) => main(as(0, k)) === 5) && all(0) > all(4);
    o.shrug = /shrug/i.test(as(0, 'pull').join()); o.named = [0, 1, 2, 3, 4].every((x) => /curl/i.test(as(x, 'pull').join()) && /calf/i.test(as(x, 'lower').join()) && /triceps|pushdown|skull|close-grip|dip/i.test(as(x, 'push').join()));
    o.finish = ['push', 'pull', 'upper'].some((k) => /burpee|thruster|battle rope|wall ball|sled push|mountain climber|jump squat/i.test(as(1, k).slice(-1)[0]));
    const g = goal518(), was = g.startDate, d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() - 21); const usual = n(as(2, 'upper')) + n(as(2, 'pull')); g.startDate = dateKey(d); o.lighter = [coachMethod730.lighter(2), n(as(2, 'upper')) + n(as(2, 'pull')) < usual]; g.startDate = was;
    return o;
  });
  const back = await page.evaluate(() => [45, 60].flatMap((L) => [0, 1, 2, 3, 4].flatMap((x) => [0, 1].map((adv) => { S.train537.adv = adv; S.profile.sessionMinutes516 = L; const l = coachMethod730.as(x, () => exerciseList('pull')).join(); S.train537.adv = 0; S.profile.sessionMinutes516 = 60; return [/\brow\b/i, /curl/i, /face pull|rear delt|pull-apart|reverse (fly|pec)/i].every((q) => q.test(l)) ? '' : L + ' ' + x + ' ' + adv + ' ' + l; }))).filter(Boolean));
  assert.deepStrictEqual(back, [], 'back day has a row, biceps and rear shoulders');
  assert.deepStrictEqual(st, { beast: true, shrug: true, named: true, finish: true, lighter: [true, true] });
  // The rest the coach names is the rest the plan counts.
  await page.evaluate(() => { const p = coachPrefs(); p.auto = false; p.style = 0; S.profile.sessionMinutes516 = 60; save(); tab = 'Workout'; render(); });
  const line = (re) => page.waitForFunction((re) => new RegExp(re).test(document.querySelector('#app').textContent), re, { timeout: 8000 }).then(() => true, () => false); // the coach's line is added a moment after the page
  const said = await line('60 sec on small moves');
  const say = await page.evaluate(() => [shortday728.small60(), shortday728.quick('Preacher curl', 3), shortday728.quick('Barbell bench press', 0), shortday728.quick('Leg press', 2)]);
  assert(said, 'the coach says 60 seconds'); assert.deepStrictEqual(say, [true, { min: 1.7, rest: 60 }, null, null]);
  await page.evaluate(() => { coachPrefs().style = 4; save(); render(); });
  assert(await line('rest [^.]*(min|sec)[^.]*\\. Stop with'), 'a rest line'); assert.strictEqual(await page.evaluate(() => /60 sec on small moves/.test(document.querySelector('#app').textContent)), false);
  // Core work after a baby stays.
  const pp = await page.evaluate(() => { S.profile.sex = 'female'; S.bodyFocus700 = { parts: {}, build: [], lose: [], baby: true, recovered: false, cleared: false }; const r = ['lower', 'full'].map((k) => [exerciseList(k).filter((x) => /Core breathing|Heel slide|Pelvic tilt/.test(x)).length, fuller539.minutes(k) <= 63]); S.bodyFocus700 = null; return r; });
  assert.deepStrictEqual(pp, [[2, true], [2, true]]);
  // No session length chosen, or a workout they planned themselves: exactly as before.
  const own = await page.evaluate(() => {
    const m = ['Barbell bench press|5|5', 'Dumbbell curl|6|10', 'Barbell shrug|6|10', 'Machine chest fly|6|12', 'Cable lateral raise|6|15'];
    S.self543 = { wk: 1, days: [0, 1, 2, 3, 4, 5, 6].map(() => ({ t: 'S', n: 'Mine', m })) }; S.profile.sessionMinutes516 = 45; const r = exerciseList(workout()).join() === m.join(); S.self543 = null;
    delete S.profile.sessionMinutes516; return [r, shortday728.fitLong !== undefined, exerciseList('push').length >= 5];
  });
  assert.deepStrictEqual(own, [true, true, true]);
  assert.deepStrictEqual(t.errors, []);
});
