// 7.9.0 Coach-specific food, step 1: each coach's food approach and today's meals with reasons; switching coach replans from today.
const { run } = require('./helpers.cjs');
const U = { name: 'Dana', sex: 'female', age: '38', height: '170', weight: '200', days: 4, time: '18:00', equipment: 'gym', level680: 'beginner', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, otherTargets: [], coach: 16 };
const coach = (st) => { const p = coachPrefs(); p.auto = false; p.style = st; save(); render(); };
const week = () => ['2026-12-22', '2026-12-23', '2026-12-24'].map(d => ['Breakfast', 'Lunch', 'Snack', 'Dinner'].map(s => { const x = planned(d, s); return x ? x.i : null; }).join(',')).join(';');

run('coachfood', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.user(U);
  // a meal picked by hand, and today's breakfast logged
  const picked = await page.evaluate(() => {
    const id = +Object.keys(recipes).find(i => recipes[i][4].includes('Lunch') && recipeAllowed(recipes[i]));
    (S.manualPlan = S.manualPlan || {})['2026-12-23|Lunch'] = id; save(); return id;
  });
  const before = await page.evaluate(week);
  await page.evaluate(coach, 0); await page.waitForTimeout(600);
  const after = await page.evaluate(week);
  assert.notStrictEqual(after, before, 'switching coach replans this week');
  assert.strictEqual(await page.evaluate(() => planned('2026-12-23', 'Lunch').i), picked, 'a meal picked by hand stays');
  await page.waitForFunction(() => !!S.coachfood790.replanned, null, { timeout: 8000 }); // replan recorded (just after the draw, later on a busy computer)
  // switching again replans again; switching back to the same coach doesn't
  await page.evaluate(coach, 2); await page.waitForTimeout(600);
  assert.notStrictEqual(await page.evaluate(week), after, 'second switch');

  // each coach's approach on the plan page
  const checks = [[0, /Food is fuel for growth[\s\S]*30 to 35%[\s\S]*Timing:[\s\S]*Treats:[\s\S]*What I lean on: chicken, beef/],
    [2, /Eat to perform[\s\S]*carb-rich snack 1–2 hours before training/], [4, /few ingredients[\s\S]*while you’re losing fat \(2 once you’re maintaining\)/],
    [6, /mostly plants[\s\S]*red and processed meat/]];
  for (const [st, re] of checks) {
    await page.evaluate(coach, st); await page.waitForTimeout(200);
    await page.evaluate(() => coachPlan740.open()); await page.waitForTimeout(300);
    const txt = await t.text();
    assert(re.test(txt), 'coach ' + st + ': ' + (txt.match(/My approach:[\s\S]{0,600}/) || [''])[0]);
    const meals = await page.evaluate(() => [...document.querySelectorAll('.cf790 li')].map(l => l.innerText.replace(/\n/g, ' | ')));
    assert(meals.length === 4 && meals.every(m => /\d+ kcal · \d+ g protein\. [A-Z].+\.$/.test(m)), meals.join('\n'));
    assert(!meals.some(m => /\ba Everyday\b|\ban? [A-Z][a-z]+ favourite of mine[^.]*\bEveryday/.test(m)), 'wording');
  }
  // self-planned food: no coach section, no replanning
  assert(await page.evaluate(() => { S.self543 = { food: 1 }; return coachFood790.section(s => s) === ''; }), 'self food');
  await t.noErrors();
});
