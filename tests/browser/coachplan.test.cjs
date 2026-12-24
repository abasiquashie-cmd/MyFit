// 7.4.0 Your plan, explained: the coach explains the plan for this user's goals, and each coach's full approach.
const { run } = require('./helpers.cjs');

run('coachplan', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.user({ name: 'Sam', sex: 'male', days: 4 });
  const txt = () => page.evaluate(() => document.getElementById('app').innerText);

  // The Coach tab has a plan card that opens the plan.
  await page.evaluate(() => { S.bodyFocus700 = { parts: { chest: 'build', belly: 'slim' } }; tab = 'Coach'; render(); }); await page.waitForTimeout(300);
  await page.locator('#app [data-more="CoachPlan"] > summary').click(); // 7.22.0 in a pull-down
  assert(/How Carlos will help you build muscle/.test(await page.evaluate(() => document.getElementById('cp740-card').innerText)));
  await page.locator('#cp740-card button').click(); await page.waitForTimeout(300);
  let p = await txt();
  const weekSets = await page.evaluate(() => schedule().filter((k) => /^(push|pull|lower|upper|full|posterior)$/.test(k)).reduce((s, k) => s + exerciseList(k).filter((r) => !/sec|min/.test(r.split('|')[2])).reduce((n, r) => n + (+r.split('|')[1] || 0), 0), 0)); // 7.30.0 the plan's own count, planks aside: sessions now fit the time chosen
  assert(weekSets >= 55 && weekSets <= 75, 'a full week of sets: ' + weekSets);
  for (const re of [/From Carlos Reyes, The Personal Trainer · Balanced all-round/, /You want to build muscle\. We’ve set 16 weeks/, /you’re new to lifting/,
    /about 1–2 lb of muscle a month is realistic/, /Slimming one area comes from losing fat overall/, /while you’re eating to build muscle, your body fat won’t drop much/,
    /Monday: Quads & calves/, /That’s 4 strength days, 2 easy days and 1 rest day/, new RegExp('about ' + weekSets + ' working sets'), /2,950 calories and 159 g protein/,
    /small surplus/, /about 75 minutes of cardio/, /Week 4[\s\S]*Week 12/, /If it stalls: If your weight hasn’t gone up/]) assert(re.test(p), 'missing ' + re + '\n' + p);
  assert(!/Your safety/.test(p), 'no safety section without flags');
  // Each exercise, with sets, reps and why.
  const ex = await page.evaluate(() => { document.querySelectorAll('.cp740-day').forEach(d => d.open = true); return [...document.querySelectorAll('.cp740-ex li')].map(l => l.innerText.replace(/\n/g, ' | ')); });
  assert(ex.length >= 15, 'exercises listed: ' + ex.length);
  assert(ex.every(l => / \| \d+ × [^|]+ \| .{40,}/.test(l)), 'each has sets × reps and a reason');
  assert(ex.some(l => /^Leg extension .*Isolates the front of the thighs/.test(l)), ex.join('\n'));
  assert(ex.some(l => /^Calf raise .*High reps for muscle endurance/.test(l)));
  assert(ex.filter(l => /comes first among the lifts/.test(l)).length === 3, 'main lift noted once per day');
  await page.locator('.st711-back').first().click(); await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => tab), 'Coach');

  // A different coach and goal changes the approach and the expectations; safety notes appear.
  await page.evaluate(() => { S.train537.main = 'fat'; S.train537.goals = ['fat']; S.goal518 = Object.assign({}, goal518(), { dir: 'cut' }); S.profile.weight = 200; S.profile.age = 68; S.health680 = { yes: ['joint'] };
    const c = coachPrefs(); c.style = 3; save(); coachPlan740.open(); }); await page.waitForTimeout(300);
  p = await txt();
  for (const re of [/The Scientist · Data-driven/, /You want to lose fat/, /Fat loss is an energy balance problem/, /about 1–2 lb a week \(0\.5–1% of your body weight\)/,
    /moderate calorie deficit/, /about 150 minutes of cardio/, /trim about 150–200 calories/, /only change one thing at a time/, /Your safety[\s\S]*doctor’s OK[\s\S]*At your age/]) assert(re.test(p), 'missing ' + re + '\n' + p);

  // The Workout tab's method line links to the plan.
  await page.evaluate(() => { tab = 'Workout'; render(); }); await page.waitForTimeout(400);
  await page.locator('.cp740-why').click(); await page.waitForTimeout(300);
  assert.strictEqual(await page.evaluate(() => tab), 'Plan');

  // The coach picker shows each coach's full approach, for this user's goal.
  await page.evaluate(() => { tab = 'Coach'; render(); }); await page.waitForTimeout(300);
  await page.locator('#app button:visible', { hasText: 'Manage coach' }).first().click(); await page.waitForTimeout(300);
  await page.locator('#app button:visible', { hasText: /^Change coach$/ }).first().click(); await page.waitForTimeout(400);
  await page.locator('#coachAppearance .roster button', { hasText: 'The Athlete' }).click(); await page.waitForTimeout(400);
  const ph = await page.evaluate(() => { const d = document.querySelector('.cp740-phil'); d.open = true; return d.innerText; });
  assert(/The Athlete’s full approach[\s\S]*Train for what your body can do[\s\S]*Training:[\s\S]*Recovery:[\s\S]*For your goal \(lose fat\): We train for performance/.test(ph), ph);
  assert.strictEqual(await page.locator('#cp740-card').count() + await page.locator('.cp740-phil').count(), 2);

  // The Athlete's exercises explain the power move and the heavy main lift.
  await page.evaluate(() => { const c = coachPrefs(); c.style = 2; S.health680 = { yes: [] }; S.profile.age = 30; S.train537.level = 'exp'; save(); coachPlan740.open(); document.querySelectorAll('.cp740-day').forEach(d => d.open = true); }); await page.waitForTimeout(300);
  const ath = await page.evaluate(() => [...document.querySelectorAll('.cp740-ex li')].map(l => l.innerText.replace(/\n/g, ' | ')));
  assert(ath.some(l => /^(Box jump|Kettlebell swing|Medicine ball slam|Jump squat) .*power fades quickly/.test(l)), ath.join('\n'));
  assert(ath.some(l => /4 × 4–6 .*Low reps with heavy weight build strength.*Kept heavy, because performance starts with strength/.test(l)), ath.join('\n'));

});
