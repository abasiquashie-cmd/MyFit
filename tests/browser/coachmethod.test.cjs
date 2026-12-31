// 7.3.0 Coach methods: each coaching style shapes the workouts, inside the safety limits.
const { run } = require('./helpers.cjs');

run('coachmethod', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.user({ name: 'Sam', sex: 'male', days: 4 });
  await page.evaluate(() => { S.train537.level = 'exp'; });
  const plan = (st, k) => page.evaluate(([st, k]) => coachMethod730.as(st, () => exerciseList(k)), [st, k]);
  const row = (list, n) => (list.find((r) => r.split('|')[0] === n) || '').split('|');
  const sets = (list) => list.reduce((s, r) => s + (+r.split('|')[1] || 0), 0);

  // The Personal Trainer is the standard plan.
  const pt = await plan(4, 'lower'), ptUp = await plan(4, 'upper');
  assert.deepStrictEqual(pt, await page.evaluate(() => exerciseList('lower')), 'default coach keeps the plan');
  // The Beast: more sets, isolation 10-15.
  const beast = await plan(0, 'upper');
  // 7.54.0 changing exercises takes time too, so at 60 minutes the extra set goes to the main lift; with more time there are more in all.
  assert(+beast[0].split('|')[1] > +ptUp[0].split('|')[1] && sets(beast) >= sets(ptUp), 'beast works the main lift harder: ' + beast);
  const longer = await page.evaluate(() => { const p = S.profile, was = p.sessionMinutes516; p.sessionMinutes516 = 75; const r = [4, 0].map((st) => coachMethod730.as(st, () => exerciseList('upper'))); if (was === undefined) delete p.sessionMinutes516; else p.sessionMinutes516 = was; return r; });
  assert(sets(longer[1]) > sets(longer[0]), 'beast adds sets');
  assert.strictEqual(row(beast, 'Close-grip lat pulldown')[2], '10–15'); // 7.6.0 The Beast picks its own pulldown
  // The Drill Sergeant: fixed targets.
  const drill = await plan(1, 'upper');
  assert(drill.every((r) => /^\d+(\/side| m)?$/.test(r.split('|')[2]) || /sec/.test(r)), 'fixed rep targets: ' + drill);
  // The Athlete: heavy main lift, a power move on leg days.
  const ath = await plan(2, 'lower');
  assert(/^(Box jump|Kettlebell swing|Medicine ball slam|Jump squat)\|3\|/.test(ath[0]), 'power move first: ' + ath[0]);
  assert.strictEqual(ath[1].split('|')[2], '4–6');
  // The Cheerleader: five moves, two sets on extras.
  const ch = await plan(5, 'lower');
  assert.strictEqual(ch.length, 5); assert(ch.slice(2).every((r) => r.split('|')[1] === '2'));
  // The Zen Coach: no heavy barbell or jumps, 10-15 reps, at most 3 sets.
  const zen = await plan(6, 'lower');
  assert(!zen.some((r) => /^(Barbell back squat|Deadlift|Box jump)\|/.test(r)), 'gentler moves: ' + zen);
  assert(zen.every((r) => +r.split('|')[1] <= 3));
  assert.strictEqual(row(zen, 'Leg press')[2], '10–15');
  // Lighter weeks: the Athlete's 4th week.
  const wk4 = await page.evaluate(() => { tab = 'Workout'; const s = goal518().startDate; const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + 21); const o = document.getElementById('date').value; document.getElementById('date').value = d.toISOString().slice(0, 10); const r = coachMethod730.as(2, () => [coachMethod730.lighter(2), exerciseList('upper')]); document.getElementById('date').value = o; return r; });
  assert.strictEqual(wk4[0], true); assert(sets(wk4[1]) < sets(await plan(2, 'upper')), 'lighter week has fewer sets');

  // Safety: brand new or 65+ keeps it gentle.
  await page.evaluate(() => { S.train537.level = 'beginner'; });
  const athB = await plan(2, 'lower');
  assert(!athB.some((r) => /jump|swing|slam/i.test(r)) && athB[0].split('|')[2] === '6–8', 'beginner athlete: ' + athB);
  await page.evaluate(() => { S.train537.level = 'exp'; S.profile.age = 70; });
  assert(!(await plan(2, 'lower')).some((r) => /jump|swing|slam/i.test(r)), 'no power moves at 70');
  assert(/2 reps short/.test(await page.evaluate(() => coachMethod730.as(0, () => coachMethod730.effort()))));
  await page.evaluate(() => { S.profile.age = 32; });

  // The coach picker shows what changes before switching.
  await page.evaluate(() => { tab = 'Coach'; render(); }); await page.waitForTimeout(300);
  await page.locator('#app button:visible', { hasText: 'Manage coach' }).first().click(); await page.waitForTimeout(300);
  await page.locator('#app button', { hasText: /^Change coach$/ }).first().click(); await page.waitForTimeout(400);
  await page.locator('#coachAppearance .roster button', { hasText: 'The Zen Coach' }).click(); await page.waitForTimeout(400);
  const box = await page.evaluate(() => document.getElementById('cm730').innerText);
  assert(/How The Zen Coach trains you: Mobility and low impact[\s\S]*Switching changes your workouts[\s\S]*Main lifts: 10–15 reps[\s\S]*Drops/.test(box), box);
  await page.evaluate(() => confirmCoachSelection()); await page.waitForTimeout(300);
  await page.evaluate(() => { tab = 'Workout'; render(); }); await page.waitForTimeout(400);
  assert(/Zen Coach method: mobility and low impact/.test(await page.evaluate(() => (document.getElementById('cm730-note') || {}).textContent || '')), 'workout note');
});
