// 7.27.0 Before the pilot: honest workout lengths, a clean start for a new goal, and kitchen stock that adds up.
const assert = require('node:assert/strict'), { run } = require('./helpers.cjs');
run('pilot', async (t) => {
  const { page } = t;
  await t.at('2026-12-21T18:00:00'); await t.user({ coach: 0 });

  // 1. A routine's length includes getting into position and changing sides.
  for (const id of ['wu_push', 'wu_lower', 'cs_push', 'cs_lower']) { const m = await page.evaluate((i) => c537x.min(i), id); assert(m >= 5 && m <= 9, id + ' ' + m); }
  assert(await page.evaluate(() => c537x.min('cs_push') > 5), 'the breaks are counted');
  await page.evaluate(() => { S.profile.sessionMinutes516 = 60; });
  const day = await page.evaluate(() => [fuller539.minutes('push'), fuller539.extras('push', true), c537x.min('wu_push') + c537x.min('cs_push'), changeover754.est(exerciseList('push'))]);
  assert.strictEqual(day[1], day[2]); assert.strictEqual(day[0], day[1] + Math.round(day[3]), 'today\'s total counts the real warm-up and stretch');

  // 2. A new main goal doesn't keep the old one's calories or explanation, whichever screen changes it.
  const goal = (how) => page.evaluate((how) => {
    const set = (d, g) => { S.goal518 = { dir: d, weeks: 12, startDate: today(), startWeight: 180 }; S.profile.goal = g; };
    S.train537 = Object.assign(S.train537 || {}, { goals: ['muscle'], main: 'muscle' }); set('bulk', 'bulk'); S.otherTargets = []; S.goalTrim518 = 0; delete S.profile.pace559; const clean = targets().join();
    set('cut', 'cut'); S.train537.goals = ['fat', 'strong', 'recomp']; S.train537.main = 'fat'; S.otherTargets = [{ dir: 'strong' }, { dir: 'recomp' }]; S.profile.pace559 = 'fast'; S.goalTrim518 = 200;
    S.foodtrend712 = { adj: -200, at: today(), log: [{ d: today(), ch: -200, pct: 0, perWeek: 0, dir: 'cut' }] }; // 7.30.1 the coach's weight-trend cut
    if (how === 'goal page') { goalDraft518 = { dir: 'bulk', weeks: 12 }; saveGoal518(); } else { S.train537.goals = ['muscle', 'strong']; S.train537.main = 'muscle'; fitfix578.foodFollowsTraining(); }
    return { clean, now: targets().join(), why: goalmix683.why() + ' ' + foodLearn711.items().map((x) => x.t).join(' '), others: S.otherTargets.map((g) => g.dir), pace: S.profile.pace559, trim: S.goalTrim518, goal: S.profile.goal };
  }, how);
  for (const how of ['goal page', 'training goals']) {
    const g = await goal(how);
    assert.strictEqual(g.goal, 'bulk'); assert.strictEqual(g.now, g.clean, how + ' leaves nothing behind'); assert(!/Lose fat|Recomp|losing fat|kcal a day off/.test(g.why), g.why);
    assert.deepStrictEqual([g.others, g.pace, g.trim], [['strong'], undefined, 0], 'goals that still fit are kept');
  }
  const same = await page.evaluate(() => { S.goal518 = { dir: 'bulk', weeks: 12, startDate: today() }; S.profile.pace559 = 'slow'; S.otherTargets = [{ dir: 'cut' }]; goalDraft518 = { dir: 'bulk', weeks: 16 }; saveGoal518(); return [S.profile.pace559, S.otherTargets.length]; });
  assert.deepStrictEqual(same, ['slow', 1], 'changing only the weeks keeps their choices');

  // 3. The kitchen. A meal logged before the shop never comes off what was bought after it.
  await t.user({ coach: 0 });
  const k = await page.evaluate(() => {
    const T = today(), o = {}, st = (n) => { const x = kitchen583.stock()[n]; return x ? Math.round(x.g) : 0; };
    S.kitchen582 = {}; S.kitchenBuys727 = {}; S.meals = {}; S.mealSlots = {};
    const name = planned(T, 'Lunch').r[1]; plannedEat('Lunch'); const m = S.meals[T][0]; o.kept = [name, planned(T, 'Lunch').r[1], m.rx];
    const x = m.items.find((i) => i.g > 40 && !(typeof shoppingBreakdown !== 'undefined' && shoppingBreakdown[i.name]) && !cooked5936.is(i.name)), n = x.name === 'carrot' ? 'carrots' : x.name;
    shopCheck(n, 2000, true); o.after = [st(n), S.kitchen582[n].g]; shopCheck(n, 2000, false); o.untick = st(n); shopCheck(n, 2000, true); o.again = [st(n), S.kitchen582[n].g];
    // the next meal with it does come off, once
    S.meals[T].push({ items: [{ ...x, g: 100 }], planSlot: T + '|Dinner', time: '' }); o.dinner = st(n) - S.kitchen582[n].g;
    // food that was already there survives a tick and an untick, even when the amount to buy changed
    S.kitchen582 = {}; S.kitchen582[n] = { g: 300, t0: T, seen: S.meals[T].map((q) => q.planSlot) }; shopCheck(n, 2000, true); shopCheck(n, 5000, false); o.had = st(n);
    // food saved by an older version still counts down
    S.kitchen582 = { [n]: { g: 3000, t0: T } }; o.old = 3000 - st(n) >= 100;
    return o;
  });
  assert.strictEqual(k.kept[0], k.kept[1], 'the plan shows the meal that was eaten'); assert.strictEqual(k.kept[0], k.kept[2]);
  assert.strictEqual(k.after[0], k.after[1], 'lunch was before the shop'); assert.strictEqual(k.untick, 0); assert.strictEqual(k.again[0], k.again[1]);
  assert.strictEqual(k.dinner, -100); assert.strictEqual(k.had, 300); assert(k.old);

  // Every meal keeps its name once logged, also after a reload.
  const eaten = await page.evaluate(() => { S.meals = {}; S.mealSlots = {}; return ['Breakfast', 'Lunch', 'Dinner'].map((m) => { const a = planned(today(), m).r[1]; plannedEat(m); return [a, planned(today(), m).r[1]]; }); });
  eaten.forEach(([a, b]) => assert.strictEqual(a, b));
  await page.evaluate(() => save()); await page.reload(); await page.waitForTimeout(1200);
  assert.deepStrictEqual(await page.evaluate(() => ['Breakfast', 'Lunch', 'Dinner'].map((m) => planned(today(), m).r[1])), eaten.map((e) => e[0]));

  // Every activity level Profile offers can be opened again (Extra active used to lock saved data at the next start).
  for (const v of await page.evaluate(() => { tab = 'Profile'; render(); return ['1.2', '1.375', '1.5', '1.725', '1.9']; })) {
    await page.evaluate((v) => cal559.act(v), v);
    assert.deepStrictEqual(await page.evaluate(() => [S.profile.activity, validState(JSON.parse(JSON.stringify(S)))]), [+v, true]);
  }
  await page.reload(); await page.waitForTimeout(1000);
  assert.deepStrictEqual(await page.evaluate(() => [storageBlocked, S.profile.activity]), [false, 1.9]);
  assert.deepStrictEqual(t.errors, []);
});
