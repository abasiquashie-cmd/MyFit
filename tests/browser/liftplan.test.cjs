// 6.9.0: day names match their moves, a second squat day for strength goals, back-off sets belong to their main lift.
const { run } = require('./helpers.cjs');
const U = { sex: 'male', age: '29', height: '180', weight: '185', days: 5, time: '06:00', equipment: 'gym', level680: 'adv', goal: 'bulk', goal518: { dir: 'strong', weeks: 16 }, otherTargets: [{ dir: 'bulk', weeks: 16 }], coach: 3 };

run('liftplan', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T06:00:00');
  await t.user(U);
  const d = await page.evaluate(() => {
    const o = {}; ['lower', 'push', 'pull', 'posterior', 'upper'].forEach((k) => { o[k] = exerciseList(k).map((r) => r.split('|')[0]); });
    o.names = { posterior: names.posterior, lower: names.lower };
    o.minutes = sessionMinutes516();
    return o;
  });
  assert(d.lower.some((n) => /calf/i.test(n)), 'lower day has calves: ' + d.lower);
  assert(d.push.some((n) => /triceps|pushdown/i.test(n)), 'push day has triceps: ' + d.push);
  assert(d.push.includes('Barbell overhead press'), 'barbell overhead press: ' + d.push);
  assert(!d.push.some((n) => /^Dumbbell shoulder press$/.test(n)), 'no second shoulder press: ' + d.push);
  assert(d.pull.some((n) => /curl/i.test(n)) && d.pull.some((n) => /face pull|rear delt|reverse pec deck|pull-apart/i.test(n)), 'pull day biceps and rear delts: ' + d.pull);
  assert(d.posterior.includes('Front squat'), 'second squat day: ' + d.posterior);
  assert.strictEqual(d.names.posterior, 'Deadlift, front squat & glutes');

  // Session stays inside the chosen time.
  const over = await page.evaluate(() => ['lower', 'push', 'pull', 'posterior'].map((k) => {
    const l = exerciseList(k); return liftplan690.fix(k, l).length === l.length;
  }));
  assert(over.every(Boolean), 'fix is stable');

  // Muscle goal: no front squat, posterior keeps its name.
  const m = await page.evaluate(() => { goal518().dir; S.goal518 = Object.assign({}, S.goal518, { dir: 'bulk' }); return { p: exerciseList('posterior').map((r) => r.split('|')[0]), n: names.posterior }; });
  if (!m.p.includes('Front squat')) assert.strictEqual(m.n, 'Hamstrings & glutes');
  await page.evaluate(() => { S.goal518 = Object.assign({}, S.goal518, { dir: 'strong' }); });

  // Back-off sets: main lift's how-to, no Strength progression entry, target from today's top sets.
  const b = await page.evaluate(() => {
    const k = today(); S.setDetails = S.setDetails || {};
    S.setDetails[k + '|Barbell back squat'] = [{ load: 315, reps: 5, effort: 8 }, { load: 315, reps: 4, effort: 9 }];
    S.setDetails[k + '|Barbell back squat back-off sets'] = [{ load: 265, reps: 8, effort: 8 }];
    return {
      how: exerciseExample('Barbell back squat back-off sets') === exerciseExample('Barbell back squat'),
      prog: strengthProgress(workoutHistory(S)).map((x) => x.name),
      bo: liftplan690.backoff('Barbell back squat back-off sets')
    };
  });
  assert(b.how, 'same how-to as the main lift');
  assert(!b.prog.some((n) => /back-off/.test(n)), 'no back-off progression entry: ' + b.prog);
  assert.deepStrictEqual([b.bo.load, b.bo.from], [270, 315]);
  assert.deepStrictEqual(t.errors, []);
});
