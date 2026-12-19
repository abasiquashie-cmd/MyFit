// 5.94.0 workout accuracy: lift days follow the days chosen, every muscle twice a week, a real
// no-equipment row, rep ranges that fit the move, sensible weight jumps, one version of a move
// per session, and a calorie-burn estimate that counts what was actually done.
const { run } = require('./helpers.cjs');

run('training', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  const plan = async (extra, goal) => {
    await t.open(); await page.evaluate(() => localStorage.clear());
    await t.user(extra);
    return page.evaluate((goal) => {
      if (goal) S.train537 = { ...(S.train537 || {}), main: goal, goals: [goal] };
      const sch = schedule(), lists = {};
      sch.forEach((k) => { if (k !== 'rest' && k !== 'mobility' && !lists[k]) lists[k] = exerciseList(k).map((r) => String(r).split('|')); });
      return { sch, lists };
    }, goal);
  };
  const lifts = (p) => p.sch.filter((k) => k !== 'rest' && k !== 'mobility');
  const days = (p, re) => lifts(p).filter((k) => p.lists[k].some((r) => re.test(r[0]))).length;

  // 1. Building muscle on 5 days lifts on all 5, with chest and back twice a week.
  let p = await plan({ days: 5 }, 'muscle');
  assert.strictEqual(lifts(p).length, 5, p.sch.join(' '));
  assert(days(p, /bench|incline|chest press|push-?up/i) >= 2, 'chest twice a week: ' + p.sch.join(' '));
  assert(days(p, /row|pulldown|pull-?up/i) >= 2, 'back twice a week: ' + p.sch.join(' '));

  // Fewer lift days than chosen (fat loss): full-body days spread across the week, not back to back.
  p = await plan({ days: 5 }, 'fat');
  const at = p.sch.map((k, i) => (k !== 'rest' && k !== 'mobility' ? i : -1)).filter((i) => i >= 0);
  assert(lifts(p).every((k) => k === 'full'), p.sch.join(' '));
  assert(at.every((x, i) => !i || x - at[i - 1] >= 2), 'no back-to-back full-body days: ' + p.sch.join(' '));

  // 2. Three full-body days include a row, not just a pulldown.
  p = await plan({ days: 3, duration: 60 });
  const full = p.lists.full.map((r) => r[0]);
  assert(full.some((n) => /\brow\b/i.test(n)) && full.some((n) => /pulldown/i.test(n)), full.join(', '));

  // 3. No equipment: a loaded row, and an unloaded squat at higher reps.
  p = await plan({ days: 3, equipment: 'none', trainingGear: [] });
  const bw = p.lists.full;
  assert(bw.some((r) => r[0] === 'Backpack row'), bw.map((r) => r[0]).join(', '));
  const sq = bw.find((r) => r[0] === 'Bodyweight squat');
  assert(sq && +sq[2].split(/[–-]/)[0] >= 12, 'bodyweight squat reps: ' + (sq && sq[2]));

  // 4. Small shoulder moves keep higher reps.
  p = await plan({ days: 5 }, 'muscle');
  const all = Object.values(p.lists).flat();
  const reps = (n) => (all.find((r) => r[0] === n) || [])[2];
  assert.strictEqual(reps('Lateral raise'), '12–15');
  assert.strictEqual(reps('Face pull'), '15–20');

  // 5. Weight jumps fit the lift.
  const inc = await page.evaluate(() => [inc594('Lateral raise', 15), inc594('Biceps curl', 25), inc594('Barbell back squat', 225), inc594('Dumbbell bench press', 50), inc594('Leg press', 90)]);
  assert.deepStrictEqual(inc, [2.5, 2.5, 10, 5, 5]);

  // 7. A body-area limit doesn't add a second hamstring curl.
  p = await plan({ days: 4, movementRestrictions: ['knee', 'back', 'shoulder'] });
  Object.entries(p.lists).forEach(([k, l]) => {
    const curls = l.filter((r) => /hamstring curl/i.test(r[0]));
    assert(curls.length <= 1, k + ': ' + l.map((r) => r[0]).join(', '));
  });

  // 6. Burn: 12 lifting sets at 2.5 min, a 20-minute logged walk by its minutes, stretches barely count.
  const b = await page.evaluate(() => {
    const d = today(); S.profile.weight = 176.37; // 80 kg
    S.work = { [d + '|Leg press']: { sets: 6 }, [d + '|Lat pulldown']: { sets: 6 }, [d + '|Hip flexor stretch']: { sets: 2 } };
    S.activity5324 = { ...activityData5324(), log: [{ name: 'Walk', minutes: 20, effort: 'moderate', date: d }] };
    return burn518(d);
  });
  // lifting: 30 min × 2.5 net MET × 3.5 × 80 / 200 = 105; walk: 20 × 2 × 1.4 = 56; stretches: 2 × 1.3 × 1.4 ≈ 4
  assert.strictEqual(b.sets, 12);
  assert(b.workout >= 160 && b.workout <= 170, 'burn ' + b.workout);
  assert.deepStrictEqual(t.errors, []);
});
