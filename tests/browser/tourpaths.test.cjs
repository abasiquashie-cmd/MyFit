// 7.32.0 The tour's other paths: closing half way, carrying on, the quick look, and starting by itself after setup.
const { run } = require('./helpers.cjs');
run('tourpaths', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(8000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const state = () => page.evaluate(() => mayaTour732.state());
  const choose = (re) => page.locator('#mt-choice button', { hasText: re }).click();
  const lit = (key) => page.waitForFunction((k) => { const s = mayaTour732.state(), b = document.getElementById('mt-spot'); return s && s.key === k && !b.hidden && b.dataset.box && +b.dataset.box.split(',')[3] > 18; }, key);
  await t.at('2026-12-21T11:30:00'); await t.user({ coach: 16 });
  await page.evaluate(() => { pushPrefs527(); render(); save(); }); await page.waitForFunction(() => S.tidy5929); await page.waitForTimeout(400); // the clean-up of saved foods runs once, a moment after opening; the reminder settings are filled in the first time they are read

  /* closing in the middle of the practice workout, then carrying on */
  const mid = await page.evaluate(() => JSON.stringify(S));
  await page.evaluate(() => { profileSection598('Help'); });
  await page.locator('#app button', { hasText: 'Take the tour with Maya' }).click();
  await choose(/Show me everything/);
  await lit('home');
  await page.locator('#mt-menu').click(); await page.locator('#mt-chapters').click();
  await choose(/3 · Workout/);
  await lit('workout');
  for (const k of ['short', 'start', 'warm', 'how', 'exercise', 'effort', 'weight', 'reps']) { await page.locator('#mt-forward').click(); await lit(k); }
  // shown, not tapped: Maya taps the reps herself
  await page.waitForFunction(() => mayaTour732.state().after);
  assert(await page.evaluate(() => (S.setDetails[today() + '|' + entryExercise] || []).length === 1), 'one practice set is logged');
  await page.locator('#mt-close').click();
  assert(await page.evaluate(() => JSON.stringify(S)) === mid, 'closing half way leaves your data alone');
  assert(await page.evaluate(() => !entryMode && !restUntil), 'no workout or rest timer is left running');
  await page.evaluate(() => mayaTour732.start());
  assert(/Workout/.test(await page.locator('#mt-choice button', { hasText: 'Carry on' }).textContent()), 'it offers to carry on');
  await choose(/Carry on/);
  await lit('reps');
  await page.locator('#mt-close').click();

  /* the quick look visits every tab */
  await page.evaluate(() => { Object.keys(localStorage).filter((k) => k.startsWith('myfit.maya.')).forEach((k) => localStorage.removeItem(k)); mayaTour732.start(); });
  await choose(/Quick look/);
  const tabs = new Set(); let n = 0;
  while (await page.evaluate(() => !!mayaTour732.state()) && n < 60) { tabs.add((await state()).chapter); n++; await page.locator('#mt-forward').click(); }
  assert(tabs.size === 7 && n > 20 && n < 42, 'the quick look covers every chapter in fewer lines, it had ' + n);

  /* the tour never speaks of what setup covers, or by the old names */
  const words = await page.evaluate(() => mayaTour732.chapters.flatMap((c) => c[2].map((l) => l[2])).join(' '));
  assert(!/dashboard|myfit|body map|body focus|tone up|log set/i.test(words), 'no old names, and body focus stays in setup');
});
