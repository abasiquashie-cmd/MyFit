// 7.5.0 Coach recommendation: a best match and a second good fit, with reasons, in setup and in Change coach.
const { run } = require('./helpers.cjs');

run('coachpick', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.open();
  const rec = (d) => page.evaluate((d) => { const s = setup596(); s.step = 6; s.draft.health680 = []; s.draft.otherTargets = []; Object.assign(s.draft, d); tab = 'Home'; render();
    const r = coachPick750.best(); return { top: r.top.st, next: r.next.st, card: (() => { const c = document.getElementById('cr750-setup'); if (!c) return ''; c.querySelector('details').open = true; return c.innerText; })() }; }, d);
  const N = ['The Beast', 'The Drill Sergeant', 'The Athlete', 'The Scientist', 'The Personal Trainer', 'The Cheerleader', 'The Zen Coach'];

  let r = await rec({ goal518: { dir: 'bulk' }, level680: 'exp', age: '30', days: 5 });
  assert.strictEqual(N[r.top], 'The Beast');
  assert(/Recommended for you[\s\S]*The Beast[\s\S]*Marcus Steele or Rosa Vega[\s\S]*You want to build muscle[\s\S]*Choose Marcus Steele[\s\S]*Choose Rosa Vega[\s\S]*Why this coach[\s\S]*With your experience[\s\S]*Also a good fit[\s\S]*Every coach builds a plan for your goal/i.test(r.card), r.card);
  assert.strictEqual(N[(await rec({ goal518: { dir: 'bulk' }, level680: 'beginner', age: '24', days: 4 })).top], 'The Personal Trainer', 'beginners are steered away from The Beast');
  assert.strictEqual(N[(await rec({ goal518: { dir: 'strong' }, level680: 'adv', age: '35', days: 4 })).top], 'The Athlete');
  assert.strictEqual(N[(await rec({ goal518: { dir: 'recomp' }, level680: 'exp', age: '33', days: 4 })).top], 'The Scientist');
  r = await rec({ goal518: { dir: 'mobility' }, level680: 'beginner', age: '66', days: 3, health680: ['joint'] });
  assert.strictEqual(N[r.top], 'The Zen Coach'); assert(/health-check answers/.test(r.card));
  r = await rec({ goal518: { dir: 'strong' }, level680: 'exp', age: '70', days: 3 });
  assert(![0, 2].includes(r.top), 'no Beast or Athlete at 70: ' + N[r.top]);
  r = await rec({ goal518: { dir: 'cut' }, level680: 'some', age: '31', days: 3, health680: ['preg'] });
  assert(![0, 1, 2].includes(r.top) && /pregnancy/.test(r.card), r.card);

  // The recommended coaches carry a badge, and Choose picks one.
  await rec({ goal518: { dir: 'strong' }, level680: 'adv', age: '35', days: 4 });
  const badges = await page.evaluate(() => [...document.querySelectorAll('.roster5171 .cr750-rec b')].map((b) => b.textContent));
  assert.deepStrictEqual(badges, ['Adrian ‘Roo’ Cole', 'Simone Blake']);
  await page.locator('#cr750-setup .cr750-main').click(); await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => setup596().draft.coach), 8);
  assert(await page.evaluate(() => !!document.getElementById('cr750-setup')), 'card stays after picking');

  // In the app: Change coach shows the recommendation for the saved answers.
  await t.user({ name: 'Sam', sex: 'male', days: 4 });
  await page.evaluate(() => { S.train537.level = 'exp'; S.train537.adv = true; S.train537.main = 'strong'; S.train537.goals = ['strong']; save(); tab = 'Coach'; render(); }); await page.waitForTimeout(300);
  await page.locator('#app button:visible', { hasText: 'Manage coach' }).first().click(); await page.waitForTimeout(300);
  await page.locator('#app button:visible', { hasText: /^Change coach$/ }).first().click(); await page.waitForTimeout(400);
  assert(/Recommended for you[\s\S]*The Athlete/i.test(await page.evaluate(() => document.getElementById('cr750-pick').innerText)));
  assert(/The Athlete/.test(await page.evaluate(() => document.querySelector('#coachAppearance .cr750-rec').innerText)));
  await page.locator('#cr750-pick .cr750-main').click(); await page.waitForTimeout(300);
  assert.strictEqual(await page.evaluate(() => previewCoach), 2);
  assert(await page.evaluate(() => !!document.getElementById('cr750-pick') && !!document.getElementById('cm730')), 'card and the switch preview both show');
  t.noErrors();
});
