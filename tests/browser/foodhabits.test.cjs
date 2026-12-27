// 7.10.0 Coach-specific food, step 2: each coach's food habits change targets and meals.
const { run } = require('./helpers.cjs');
const U = { name: 'Dana', sex: 'female', age: '38', height: '170', weight: '200', days: 4, time: '18:00', equipment: 'gym', level680: 'beginner', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, otherTargets: [], coach: 16, budget: '100' };
const coach = (st) => { const p = coachPrefs(); p.auto = false; p.style = st; save(); render(); };
const DAYS = ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27'];
const SL = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];

run('foodhabits', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00'); // a Monday, and a lifting day
  await t.user(U);
  const tg = async (st) => { await page.evaluate(coach, st); await page.waitForTimeout(300); return page.evaluate(() => targets()); };
  const pt = await tg(4), beast = await tg(0), ath = await tg(2);
  assert(beast[0] === pt[0] && beast[1] > pt[1] && beast[1] <= 200, 'Beast protein up, same calories: ' + beast + ' vs ' + pt);
  assert(ath[0] === pt[0] && ath[2] > pt[2] && ath[3] < pt[3], 'Athlete: more carbs on a lifting day: ' + ath + ' vs ' + pt);

  // every coach's meals follow their own rule, except meals the person picked or treat meals; when budget and variety leave nothing that fits, a pick can stay (2 a week at most here)
  for (const st of [0, 2, 3, 4, 5, 6]) {
    await page.evaluate(coach, st); await page.waitForTimeout(400);
    const bad = await page.evaluate(({ DAYS, SL }) => { const s = coachMethod730.style(), o = [];
      DAYS.forEach(d => SL.forEach(sl => { const x = planned(d, sl); if (!foodHabits7100.ok(s, x.r, d, sl) && !__treat559.isTreatSlot(d, sl)) o.push(d + ' ' + sl + ' ' + x.r[1]); })); return o; }, { DAYS, SL });
    assert(bad.length <= 2, 'coach ' + st + ' meals off their rule: ' + bad.join('; '));
  }
  // Zen: no red meat in auto picks, lighter dinner
  await page.evaluate(coach, 6); await page.waitForTimeout(300);
  const red = await page.evaluate(({ DAYS, SL }) => DAYS.flatMap(d => SL.map(s => planned(d, s))).filter(x => foodHabits7100.RED.test(x.r[1] + ' ' + x.r[2].map(i => i[0]).join(' '))).map(x => x.r[1]), { DAYS, SL });
  assert(!red.length, 'Zen red meat: ' + red);
  // a dish the person picked stays, even with beef
  const beef = await page.evaluate(() => { const id = +Object.keys(recipes).find(i => recipes[i][4].includes('Dinner') && recipeAllowed(recipes[i]) && /beef/i.test(recipes[i][1])); (S.manualPlan = S.manualPlan || {})['2026-12-23|Dinner'] = id; save(); return id; });
  assert.strictEqual(await page.evaluate(() => planned('2026-12-23', 'Dinner').i), beef, 'own pick stays');

  // Drill Sergeant: same breakfast all week, lunch is last night's dinner
  await page.evaluate(coach, 1); await page.waitForTimeout(300);
  const dr = await page.evaluate(() => ({ b: ['2026-12-21', '2026-12-22', '2026-12-24', '2026-12-25'].map(d => planned(d, 'Breakfast').i), lu: planned('2026-12-22', 'Lunch'), dn: planned('2026-12-21', 'Dinner').i }));
  assert(new Set(dr.b).size === 1, 'same breakfast Mon–Fri');
  assert(dr.lu.i === dr.dn && dr.lu.habit === 'leftovers', 'Tuesday lunch is Monday dinner');
  await page.evaluate(() => coachPlan740.open()); await page.waitForTimeout(300);
  const txt = await t.text();
  assert(/In your plan: The same breakfast Monday to Friday/.test(txt) && /Last night’s dinner: cook once, eat twice/.test(await page.evaluate(() => coachFood790.reasons(null, 1, planned('2026-12-22', 'Lunch').r, 'Lunch', '2026-12-22', [600, 40, 60, 20], 'leftovers'))), (txt.match(/In your plan:[\s\S]{0,300}/) || [''])[0]);

  // own targets from My targets are never changed
  await page.evaluate(coach, 0); await page.waitForTimeout(200);
  const own = await page.evaluate(() => { S.profile.myTargets660 = { k: 1900, p: 140, f: 60 }; save(); return targets(); });
  assert(own[0] === 1900 && own[1] === 140, 'own targets kept: ' + own);
  await t.noErrors();
});
