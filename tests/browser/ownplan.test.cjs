// 7.33.0 Going without a coach: the choice is in Manage coach, and the tour shows how to build a schedule without touching the person's own plan.
const { run } = require('./helpers.cjs');
run('ownplan', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(8000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  const state = () => page.evaluate(() => mayaTour732.state());
  const choose = (re) => page.locator('#mt-choice button', { hasText: re }).click();
  const lit = (key) => page.waitForFunction((k) => { const s = mayaTour732.state(), b = document.getElementById('mt-spot'); return s && s.key === k && !b.hidden && b.dataset.box && +b.dataset.box.split(',')[3] > 18; }, key);
  const popup = () => page.evaluate(() => { const s = document.getElementById('sheet517'); return !!s && !s.hidden; });
  // what the person sees of their plan: who plans, the days, their names and exercises
  const plan = () => page.evaluate(() => JSON.stringify({ S, level: coachLevel630.level(), days: schedule().map((k) => [k, names[k], exerciseList(k)]) }));
  const chapter = async (mode) => {
    await page.evaluate(() => { Object.keys(localStorage).filter((k) => k.startsWith('myfit.maya.')).forEach((k) => localStorage.removeItem(k)); mayaTour732.start(); });
    await choose(mode);
    await page.locator('#mt-menu').click(); await page.locator('#mt-chapters').click();
    await choose(/5 · Your own plan/); await lit('solo');
  };
  const goTo = async (key) => { for (let i = 0; i < 40 && (await state()).key !== key; i++) { await page.locator('#mt-forward').click(); await page.waitForTimeout(140); } await lit(key); };
  await t.at('2026-12-21T09:00:00'); await t.user({ coach: 16, days: 4 });
  await page.evaluate(() => { for (const x of ['Workout', 'Coach', 'Planner', 'Home']) { tab = x; render(); } save(); }); await page.waitForTimeout(300);
  const coached = await plan();

  /* with a coach: the lines run as someone on their own, the rest of the tour and the person's plan don't */
  await chapter(/Let me try it/);
  await goTo('saveweek');
  assert(await page.evaluate(() => coachLevel630.level()) === 'own', 'the practice copy plans on its own');
  await page.locator('#mt-forward').click(); await page.waitForTimeout(250);
  assert(await page.evaluate(() => schedule().filter((k) => /^ss/.test(k)).length) === 3, 'the three-day week is in the practice month');
  await goTo('planner');
  assert(await page.evaluate(() => coachLevel630.level()) === 'full' && !await popup(), 'Planner shows the coach’s plan again');
  await page.locator('#mt-close').click(); await page.waitForTimeout(300);
  assert(await plan() === coached, 'the coach’s plan is just as it was');

  /* closing halfway through building a week */
  for (const key of ['month', 'split', 'ownsets', 'copy']) {
    await chapter(/Show me everything/); await goTo(key);
    await page.locator('#mt-close').click(); await page.waitForTimeout(350);
    assert(await plan() === coached, 'closed at ' + key + ': nothing changed');
    assert(!await popup() && await page.evaluate(() => !document.getElementById('mt-root')), 'closed at ' + key + ': no pop-up comes back');
  }

  /* going back from the builder undoes the choice, and people keeping their coach can skip */
  await chapter(/Let me try it/); await goTo('month');
  await page.locator('#mt-back').click(); await lit('alone');
  assert(await page.evaluate(() => coachLevel630.level()) === 'full', 'back at the choice, nothing is chosen yet');
  await page.locator('#mt-skip').click(); await lit('planner');
  await page.locator('#mt-close').click(); await page.waitForTimeout(200);

  /* the real choice, from Manage coach */
  await t.tab('Coach');
  await page.locator('#app .rd-secondary', { hasText: 'Manage coach' }).first().click();
  const row = page.locator('#app .rd-coaching');
  assert(/How much coaching\s*Full coach/.test(await row.innerText()), 'Manage coach says how much coaching you have');
  await row.click();
  await page.locator('#sheet517 .cl630-opt', { hasText: 'On my own' }).click(); await page.waitForTimeout(300);
  assert(await page.evaluate(() => coachLevel630.level()) === 'own', 'you can choose On my own');
  await page.locator('#sheet517 button', { hasText: 'Close' }).last().click(); await page.waitForTimeout(250);
  assert(/On my own/.test(await row.innerText()), 'and the button says so');

  /* on their own: nothing to skip, and the quick look shows how to build a schedule */
  await page.evaluate(() => { for (const x of ['Workout', 'Coach', 'Planner', 'Home']) { tab = x; render(); } save(); }); await page.waitForTimeout(300);
  const own = await plan();
  await chapter(/Quick look/);
  assert(!await page.locator('#mt-skip').isVisible(), 'no skip button for someone without a coach');
  const keys = [];
  while ((await state()).chapter === 4) { keys.push((await state()).key); await page.locator('#mt-forward').click(); await page.waitForTimeout(120); }
  assert.deepStrictEqual(keys, ['solo', 'alone', 'month', 'template', 'days', 'split', 'check', 'saveweek', 'ready']);
  await page.locator('#mt-close').click(); await page.waitForTimeout(300);
  assert(await plan() === own, 'their own month is just as it was');
});
