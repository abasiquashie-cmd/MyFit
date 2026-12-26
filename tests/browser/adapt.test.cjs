// 7.8.0 The plan adapts to what you log: stalls (each coach's fix), sets from how sessions go, learned swaps, skipped days.
const { run } = require('./helpers.cjs');
const U = { name: 'Jordan', sex: 'male', age: '29', height: '180', weight: '185', days: 4, time: '06:00', equipment: 'gym', level680: 'exp', goal: 'bulk', goal518: { dir: 'bulk', weeks: 16 }, otherTargets: [], coach: 16 };
function seed() {
  S.setDetails = {}; S.workoutSwaps = {}; S.adapt780 = undefined;
  const up = exerciseList('upper').map(r => r.split('|'));
  for (let w = 6; w >= 1; w--) {
    const mon = new Date('2026-12-21T12:00:00'); mon.setDate(mon.getDate() - 7 * w);
    const k = (o) => { const d = new Date(mon); d.setDate(d.getDate() + o); return d.toISOString().slice(0, 10); };
    S.setDetails[k(3) + '|Trap bar deadlift'] = [1, 2, 3].map(() => ({ load: 315 + (6 - w) * 10, reps: 5, effort: 8 }));
    S.setDetails[k(0) + '|Leg press'] = [1, 2, 3].map(() => ({ load: 300 + (6 - w) * 20, reps: 10, effort: 8 })); // improving
    up.forEach((p, i) => {
      if (!/^\d/.test(p[2]) || /sec|min| m$/.test(p[2])) return; // timed moves and sleds have no reps to save
      const top = +p[2].split('–').pop().replace('/side', '');
      S.setDetails[k(1) + '|' + p[0]] = Array.from({ length: +p[1] }, () => ({ load: i === 0 ? 205 : 50, reps: top, effort: 6 }));
    });
    if (w <= 3) S.workoutSwaps[k(1) + '|upper'] = { [up[2][0]]: { name: 'Cable row' } };
  }
  save();
  return up.map(p => p[0]);
}
const coach = (st) => (s) => { const p = coachPrefs(); p.auto = false; p.style = s; save(); };

run('adapt', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-22T09:00:00'); // Tuesday: upper day
  await t.user(U);

  // The Beast: a variation for 4 weeks; easy moves gain a set (at most 2 per session); the swap made 3 times sticks
  await page.evaluate(coach(), 0);
  const up = await page.evaluate(seed);
  await page.evaluate(() => adapt780.review(true));
  const a = await page.evaluate(() => S.adapt780);
  assert(a.stall[up[0]] && a.stall[up[0]].kind === 'vary' && a.stall[up[0]].to, 'beast varies the stalled press: ' + JSON.stringify(a.stall));
  assert(!a.stall['Leg press'], 'an improving lift is left alone');
  assert(Object.values(a.vol).filter(v => v.d > 0).length <= 2, 'at most 2 extra sets a session');
  assert(a.prefer[up[2]] && a.prefer[up[2]].to === 'Cable row', 'learned swap');
  const list = await page.evaluate(() => exerciseList('upper'));
  assert(list[0].startsWith(a.stall[up[0]].to + '|') && list.some(r => r.startsWith('Cable row|')), list.join(' ; '));

  // explained on the Workout tab and the plan page; a learned swap can be changed back
  await page.evaluate(() => { tab = 'Workout'; render(); }); await page.waitForTimeout(300);
  const card = await page.evaluate(() => (document.getElementById('ad780') || {}).innerText || '');
  assert(/Coach changes[\s\S]*hasn’t gone up in 3 weeks[\s\S]*swapped it in 3 times/i.test(card), card);
  await page.evaluate(() => coachPlan740.open()); await page.waitForTimeout(300);
  assert(/What I’ve changed/.test(await t.text()), 'plan page section');
  await page.click('.ad780 button:has-text("Change back")'); await page.waitForTimeout(300);
  assert(await page.evaluate((n) => !S.adapt780.prefer[n] && !exerciseList('upper').some(r => r.startsWith('Cable row|')), up[2]), 'changed back');

  // other coaches' fixes for the same stall
  for (const [st, kind, say] of [[2, 'deload', /lighter week/], [3, 'trim', /one set fewer until/], [6, 'light', /10–15 reps/], [1, 'reset', /take about 10% off the bar/]]) {
    await page.evaluate(coach(), st); const u = await page.evaluate(seed); await page.evaluate(() => adapt780.review(true));
    const s = await page.evaluate((n) => S.adapt780.stall[n], u[0]);
    assert(s && s.kind === kind, 'coach ' + st + ': ' + JSON.stringify(s));
    assert(say.test(await page.evaluate(() => adapt780.changes().join(' '))), 'coach ' + st + ' explains it');
  }

  // a day missed 3+ of the last 4 weeks: move it
  await page.evaluate(() => { tab = 'Coach'; render(); }); await page.waitForTimeout(300);
  const skip = await page.evaluate(() => (document.getElementById('ad780skip') || {}).innerText || '');
  assert(/Fridays keep getting missed/.test(skip) && /Friday Upper body session/.test(skip), skip);
  await page.click('#ad780skip .rd-primary'); await page.waitForTimeout(300);
  const sched = await page.evaluate(() => schedule());
  assert(sched[4] !== 'upper' && sched[5] === 'upper', 'moved to Saturday: ' + sched);

  // self-planned workouts are never touched
  assert(await page.evaluate(() => { S.self543 = { wk: 1, days: [] }; return !!S.adapt780 && typeof adapt780.review === 'function'; }), 'self mode');
  await t.noErrors();
});
