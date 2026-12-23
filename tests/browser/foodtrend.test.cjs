// 7.12.0 The coach follows your weight trend and protein; meat-leaning coaches go easy on tofu.
const { run } = require('./helpers.cjs');
const U = { name: 'Dana', sex: 'female', age: '38', height: '170', weight: '200', days: 4, time: '18:00', equipment: 'gym', level680: 'beginner', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, otherTargets: [], coach: 16 };
const DAYS = ['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];

run('foodtrend', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-22T09:00:00');
  await t.user(U);
  const base = await page.evaluate(() => targets());
  assert.strictEqual(await page.evaluate(() => foodTrend712.trend()), null, 'no trend without weigh-ins');

  // losing fat too slowly: 200 → 199.6 lb over 3 weeks (0.07% a week)
  await page.evaluate(() => {
    S.measure = [['2026-12-01', 200], ['2026-12-08', 199.9], ['2026-12-15', 199.7], ['2026-12-21', 199.6]].map(([d, w]) => ({ date: d, v: [w] }));
    save(); render();
  });
  await page.waitForFunction(() => S.foodtrend712 && S.foodtrend712.adj, null, { timeout: 5000 }).catch(() => {}); // the review runs just after the draw
  const slow = await page.evaluate(() => ({ t: targets(), tr: foodTrend712.trend(), adj: S.foodtrend712 && S.foodtrend712.adj }));
  assert(slow.tr && slow.tr.perWeek > -0.3 && slow.tr.perWeek < 0, JSON.stringify(slow.tr));
  assert.strictEqual(slow.adj, -100, 'PT trims 100 kcal');
  assert(slow.t[0] === base[0] - 100 && slow.t[1] === base[1], 'calories down, protein kept: ' + slow.t + ' vs ' + base);
  // reviewed at most every 2 weeks
  await page.evaluate(() => { render(); render(); }); await page.waitForTimeout(300);
  assert.strictEqual(await page.evaluate(() => S.foodtrend712.adj), -100, 'no second step within 2 weeks');
  await page.evaluate(() => { tab = 'Food'; foodPage = 'Today'; render(); }); await page.waitForTimeout(300);
  const card = await page.evaluate(() => { const c = document.getElementById('fl711'); if (!c) return ''; const d = c.querySelector('details'); if (d) d.open = true; return c.innerText; });
  assert(/Your weigh-ins show you losing about 0\.\d lb a week[\s\S]*Taking 100 kcal a day off/.test(card), card);
  await page.click('#fl711 button:has-text("Undo")'); await page.waitForTimeout(300);
  assert.deepStrictEqual(await page.evaluate(() => targets()), base, 'Undo restores the targets');

  // two weeks later, losing too fast (3 lb a week): add calories
  await t.at('2027-01-06T09:00:00');
  await page.evaluate(() => { S.measure = [['2026-12-16', 206], ['2026-12-23', 203], ['2026-12-30', 200], ['2027-01-05', 197.5]].map(([d, w]) => ({ date: d, v: [w] })); save(); render(); });
  await page.waitForFunction(() => S.foodtrend712.adj === 100, null, { timeout: 5000 }).catch(() => {});
  assert.strictEqual(await page.evaluate(() => S.foodtrend712.adj), 100, 'losing too fast: +100');

  // own targets are never moved
  const own = await page.evaluate(() => { S.profile.myTargets660 = { k: 1900, p: 140, f: 60 }; save(); const r = targets(); delete S.profile.myTargets660; save(); return r; });
  assert(own[0] === 1900, 'own targets kept');

  // protein: 3 of 10 logged days on target, with a tip
  await page.evaluate(() => {
    const tg = targets();
    for (let i = 1; i <= 10; i++) { const d = new Date('2027-01-06T12:00:00'); d.setDate(d.getDate() - i);
      (S.meals[dateKey(d)] = []).push({ items: [{ name: 'test', g: 100, k: tg[0], p: i <= 3 ? tg[1] : Math.round(tg[1] * 0.6), c: 200, f: 60 }] }); }
    save(); tab = 'Food'; foodPage = 'Today'; render();
  });
  await page.waitForTimeout(300);
  const pc = await page.evaluate(() => { const c = document.getElementById('fl711'); if (!c) return ''; const d = c.querySelector('details'); if (d) d.open = true; return c.innerText; });
  assert(/You reached your protein target \(\d+ g\) on 3 of the last 10 logged days\. Easiest fix/.test(pc), pc);

  // The Beast doesn't plan tofu for a non-vegetarian; a vegetarian still gets it
  await t.at('2026-12-22T09:00:00');
  await page.evaluate(() => { const p = coachPrefs(); p.auto = false; p.style = 0; save(); render(); }); await page.waitForTimeout(400);
  const soy = () => page.evaluate((DAYS) => DAYS.flatMap(d => ['Breakfast', 'Lunch', 'Snack', 'Dinner'].map(s => planned(d, s))).filter(x => foodTrend712.SOY.test(x.r[1] + ' ' + x.r[2].map(i => i[0]).join(' '))).map(x => x.r[1]), DAYS);
  const meat = await soy();
  // the Athlete (no tofu rule) as the comparison
  await page.evaluate(() => { const p = coachPrefs(); p.style = 2; save(); render(); }); await page.waitForTimeout(400);
  const other = await soy();
  console.log('tofu picks in 13 days: Beast ' + meat.length + ', Athlete ' + other.length);
  assert(meat.length <= 3 && meat.length < other.length, 'Beast tofu picks: ' + meat + ' vs Athlete ' + other.length); // when the budget leaves nothing else, a pick can stay
  const okVeg = await page.evaluate(() => { S.prep = { ...prefs(), diet526: 'vegetarian' }; return foodHabits7100.ok(0, recipes.find(r => /tofu/i.test(r[1])), '2026-12-23', 'Dinner'); });
  assert(okVeg, 'vegetarian: tofu allowed');
  await t.noErrors();
});
