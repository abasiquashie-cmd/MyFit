// 7.33.0 The last tab is the Front Desk, with the person's Profile as its first card. Maya recommends the full tour, once more before
// it is skipped, and Today reminds people once, on a later day.
const { run } = require('./helpers.cjs');
run('frontdesk', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(7000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const card = () => page.evaluate(() => document.querySelector('#app .nd714')?.innerText || '');
  const choose = (re) => page.locator('#mt-choice button', { hasText: re }).click();
  await t.at('2026-12-21T09:00:00'); await t.user({ coach: 16, days: 4 });

  /* the name, on every phone width */
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 780 }); await t.tab('Profile');
    const fits = await page.evaluate(() => [...document.querySelectorAll('#nav button')].map((b) => { const r = document.createRange(); r.selectNodeContents(b.lastChild); const q = r.getBoundingClientRect(), k = b.getBoundingClientRect(); return [b.innerText.trim(), q.height < 22 && q.width <= k.width && q.right <= innerWidth]; }));
    assert(fits.length === 6 && fits[5][0] === 'Front Desk', 'the sixth tab is the Front Desk: ' + JSON.stringify(fits));
    assert(fits.every((x) => x[1]), 'every tab name fits at ' + width + ': ' + JSON.stringify(fits));
  }
  assert.strictEqual(await page.evaluate(() => document.querySelector('#nav button[data-profile597]').getAttribute('aria-current')), 'page');

  /* 7.49.0 no page is wider than a small phone, not even for the moment it opens (a phone zooms the whole page to fit it) */
  await page.setViewportSize({ width: 320, height: 640 });
  const wide = await page.evaluate(async () => { const o = []; const chk = (n) => { const w = document.documentElement.scrollWidth; if (w > 320) o.push(n + ' ' + w); };
    for (const x of ['Home', 'Food', 'Workout', 'Coach', 'Planner', 'Profile', 'Settings']) { tab = x; render(); chk(x + ' as it opens'); await new Promise((r) => setTimeout(r, 80)); chk(x); } return o; });
  assert.deepStrictEqual(wide, [], 'every page fits a 320 pixel phone');
  await page.setViewportSize({ width: 390, height: 780 }); await t.tab('Profile');
  assert.strictEqual(await page.locator('#app .rd-profile h1').innerText(), 'Front Desk');
  assert(/^profile/i.test(await page.locator('#app .who524').innerText()), 'your Profile is the first card');

  /* no directions to a tab that isn't there */
  const left = [];
  const look = async (where) => { const x = await page.evaluate(() => (document.getElementById('app').textContent + ' ' + (document.getElementById('sheet517')?.textContent || '')).match(/[^.]{0,40}\b(in|from|to|open) Profile\b[^.]{0,30}|Profile\s*(→|>|›)[^.]{0,30}/g)); if (x) left.push(where + ': ' + x.join(' | ')); };
  for (const x of ['Home', 'Food', 'Workout', 'Coach', 'Planner', 'Profile', 'Settings']) { await t.tab(x); await look(x); }
  for (const x of ['Goals', 'Progress', 'Gym', 'Data', 'Profiles', 'Help']) { await page.evaluate((k) => { tab = 'Profile'; render(); profileSection598(k); }, x); await page.waitForTimeout(120); assert(/Front Desk/.test(await page.locator('#app').innerText()), x + ' leads back to the Front Desk'); await look(x); }
  await page.evaluate(() => { tab = 'Home'; render(); coachLevel630.sheet(); }); await look('coaching'); await page.evaluate(() => closeSheet517());
  assert.deepStrictEqual(left, []);

  /* the full tour is recommended; skipping it asks once */
  await page.setViewportSize({ width: 390, height: 844 }); await t.tab('Home');
  assert(!/tour/i.test(await card()), 'no reminder on the day of setup');
  await page.evaluate(() => mayaTour732.start());
  assert(/I recommend the full tour/.test(await page.locator('#mt-choice').innerText()), 'Maya recommends it');
  assert(/Recommended\s+Show me everything/i.test(await page.locator('#mt-choice [data-full]').innerText()), 'the full tour is marked');
  await choose(/Skip the tour/);
  assert(/best way to find out/.test(await page.locator('#mt-choice').innerText()), 'what they would miss');
  await choose(/Back to the tour/); await choose(/Skip the tour/); await choose(/Skip for now/);
  assert(!await page.locator('#mt-root').count(), 'and skipping still works');
  await t.tab('Home'); assert(!/tour/i.test(await card()), 'no reminder on the same day');

  /* one card, on one later day */
  await t.at('2026-12-22T09:00:00'); await t.tab('Home');
  assert(/from maya[\s\S]*See everything you can do here/i.test(await card()), 'the next day Today reminds them: ' + await card());
  await page.locator('#app .nd714 button', { hasText: 'Take the tour' }).click();
  await choose(/Let me try it/); await page.locator('#mt-menu').click(); await page.locator('#mt-chapters').click(); await choose(/2 · Food/);
  await page.waitForTimeout(300); await page.locator('#mt-close').click(); await page.waitForTimeout(200);
  await t.at('2026-12-23T09:00:00'); await t.tab('Home');
  assert(!/tour/i.test(await card()), 'answered: it does not come back');

  /* left halfway, without a coach: it says where they stopped */
  await page.evaluate(() => { delete S.nudge714.tour; delete S.nudge714.last; delete S.nudge714.shown; coachLevel630.set('own', true); tab = 'Home'; render(); });
  assert(/You stopped at Food/.test(await card()), 'also for people on their own: ' + await card());
  await page.locator('#app .nd714 button', { hasText: 'Not now' }).click(); await page.waitForTimeout(150);
  assert(!/tour/i.test(await card()), 'Not now puts it away');

  /* seen to the end: never again, and skipping a replay asks nothing */
  await page.evaluate(() => { delete S.nudge714.tour; delete S.nudge714.last; delete S.nudge714.shown; mayaTour732.start(); });
  await choose(/Let me try it/); await page.locator('#mt-menu').click(); await page.locator('#mt-chapters').click(); await choose(/7 · Front Desk/);
  for (let i = 0; i < 40 && await page.locator('#mt-forward').count(); i++) { await page.locator('#mt-forward').click(); await page.waitForTimeout(120); }
  assert.strictEqual(await page.evaluate(() => mayaTour732.toured()), 'done');
  await t.at('2026-12-28T09:00:00'); await t.tab('Home'); assert(!/tour/i.test(await card()), 'no reminder once it is seen');
  await page.evaluate(() => mayaTour732.start()); await choose(/Skip the tour/);
  assert(!await page.locator('#mt-root').count(), 'a replay closes straight away');
});
