// 7.7.0 The coach grows with you: level-ups from logged training, and "What I've seen" on the plan page.
const { run } = require('./helpers.cjs');
const U = { name: 'Dana', sex: 'female', age: '38', height: '170', weight: '170', days: 3, time: '18:00', equipment: 'gym', level680: 'beginner', goal: 'bulk', goal518: { dir: 'bulk', weeks: 16 }, otherTargets: [], coach: 16 };
const seed = (weeks) => (n) => {
  S.setDetails = {};
  const end = new Date('2026-12-21T12:00:00');
  for (let w = n - 1; w >= 0; w--) for (const off of [0, 2, 4]) {
    const d = new Date(end); d.setDate(d.getDate() - w * 7 - 7 + off); const k = d.toISOString().slice(0, 10), i = n - 1 - w;
    S.setDetails[k + '|Barbell back squat'] = [1, 2, 3].map(() => ({ load: 95 + i * 5, reps: 8, effort: 7 }));
    S.setDetails[k + '|Barbell bench press'] = [1, 2, 3].map(() => ({ load: 65 + i * 2.5, reps: 8, effort: 7 }));
  }
  save();
};

run('growth', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.user(U);

  // no logs: a placeholder on the plan page, no offer
  await page.evaluate(() => coachPlan740.open()); await page.waitForTimeout(300);
  assert(/What I’ve seen[\s\S]*Once you’ve logged a few workouts/.test(await t.text()), 'placeholder');
  assert(await page.evaluate(() => !growth770.offer()), 'no offer without logs');

  // 14 weeks of steady training: offered "some experience" (never a jump to experienced)
  await page.evaluate(seed(), 14);
  assert.strictEqual(await page.evaluate(() => growth770.offer().to), 'some');
  await page.evaluate(() => { const p = coachPrefs(); p.auto = false; p.style = 1; save(); tab = 'Coach'; render(); }); await page.waitForTimeout(300);
  const card = await page.evaluate(() => document.getElementById('gr770').innerText);
  assert(/You’re not a recruit anymore/.test(card) && /14 weeks of training/.test(card), card);
  await page.evaluate(() => { tab = 'Home'; render(); }); await page.waitForTimeout(300);
  assert(/earned a new level/.test(await page.locator('#app .nd714').innerText()), 'Today pointer');

  // keeping the level hides the card for 8 weeks
  await page.evaluate(() => { tab = 'Coach'; render(); }); await page.waitForTimeout(300);
  await page.click('#gr770 .rd-secondary'); await page.waitForTimeout(300);
  assert(await page.evaluate(() => S.train537.level === 'beginner' && !document.getElementById('gr770')), 'kept beginner');
  await page.evaluate(() => { S.growth770.declined.some = '2026-10-01'; save(); tab = 'Coach'; render(); }); await page.waitForTimeout(300);
  await page.waitForSelector('#gr770', { timeout: 3000 }).catch(() => {}); // placed just after the Coach tab draws
  assert(await page.evaluate(() => !!document.getElementById('gr770')), 'asked again after 8 weeks');

  // moving up
  await page.click('#gr770 .rd-primary'); await page.waitForTimeout(300);
  assert(await page.evaluate(() => S.train537.level === 'some' && S.growth770.ups.length === 1), 'moved up');
  await page.evaluate(() => coachPlan740.open()); await page.waitForTimeout(300);
  const txt = await t.text();
  assert(/training with me for 1[34] weeks: 42 sessions logged/.test(txt), 'sessions: ' + txt.slice(txt.indexOf('What I’ve seen'), txt.indexOf('What I’ve seen') + 300));
  assert(/Barbell back squat[\s\S]*95 lb × 8 → 160 lb × 8/.test(txt) || /Barbell back squat[\s\S]*lb × 8 → 160 lb × 8/.test(txt), 'squat gain');
  assert(/In December you moved up from beginner to some experience/.test(txt), 'level history');

  // some experience, 30 weeks, strong for body weight: offered experienced
  await page.evaluate(seed(), 30);
  assert.strictEqual(await page.evaluate(() => (growth770.offer() || {}).to), 'exp');
  await t.noErrors();
});
