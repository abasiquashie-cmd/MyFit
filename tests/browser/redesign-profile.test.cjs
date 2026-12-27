// 6.1.0 Redesign, step 6: the Profile tab and top bar follow the approved mockup.
const { run } = require('./helpers.cjs');

run('redesign-profile', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T08:00:00');
  await t.user();
  assert.strictEqual(await page.locator('#activeProfileButton').isVisible(), false, 'top bar has no profile button');
  await t.tab('Profile');
  await page.waitForTimeout(600);
  assert(await page.locator('#app > .rd-profile .rd-head h1').isVisible(), 'Profile title');
  assert.strictEqual(await page.locator('#app > h2.lu-banner').isVisible(), false, 'old banner hidden');
  const stats = await page.locator('.rd-pstats').innerText();
  // 7.47.1 only the days since they joined count: this person joined today, a Thursday, with three workouts left in the week
  assert(/185 lb[\s\S]*Latest weight/.test(stats) && /0 \/ 3[\s\S]*Workouts/.test(stats) && /0 \/ 7[\s\S]*Food logs/.test(stats), 'stats: ' + stats);
  // Logging food updates the food-log count
  await page.evaluate(() => { tab = 'Home'; plannedEat('Breakfast'); tab = 'Profile'; render(); });
  await page.waitForTimeout(300);
  assert(/1 \/ 7/.test(await page.locator('.rd-pstats').innerText()), 'food log counted');
  // 7.23.0 one page: the You card, weight and goals first, then three pull-downs, shut to start with
  const order = await page.evaluate(() => [...document.querySelector('.ph524').children].filter((x) => x.offsetHeight).map((x) => x.dataset.more || (x.className.match(/who524|lu-wcard|pf-goals/) || [x.className])[0]));
  assert.deepStrictEqual(order, ['who524', 'lu-wcard', 'pf-goals', 'ProfileProgress', 'ProfilePlan', 'ProfileApp']);
  assert.strictEqual(await page.locator('.ph524 details[data-more][open]').count(), 0, 'pull-downs start shut');
  const fold = async (k) => { await page.locator('[data-more="' + k + '"] > summary').click(); return (await page.locator('[data-more="' + k + '"] > .pf-list').innerText()).replace(/\s+/g, ' '); };
  assert(/Full coach · .+ · Carlos/.test(await page.locator('[data-more="ProfilePlan"] > summary').innerText()), 'My plan says what is set while shut');
  assert(/No backup yet/.test(await page.locator('[data-more="ProfileApp"] > summary').innerText()), 'App and data shows the last backup');
  await page.waitForSelector('[data-pf="progress"] .entry560', { state: 'attached', timeout: 5000 }); // report.js adds it a moment after the page
  const inside = { ProfileProgress: ['Progress details', 'Progress report'],
    ProfilePlan: ['Coaching: Full coach', 'Training experience', 'My coach', 'My Gym', 'My activity', 'My kitchen', 'My day', 'Body focus', 'Steps from your phone', 'Add profile photo'],
    ProfileApp: ['Settings', 'My trainer', 'Data & backup', 'Help & tours'] };
  for (const k in inside) { const s = await fold(k); inside[k].forEach((x) => assert(s.includes(x), k + ' has ' + x + ': ' + s)); }
  await page.evaluate(() => render()); await page.waitForTimeout(500);
  assert.strictEqual(await page.locator('.ph524 details[data-more][open]').count(), 3, 'they stay open after a redraw');
  // What left Profile is in Settings, and works from there
  await page.locator('.setrow541 button').click(); await page.waitForTimeout(200);
  const row = (n) => page.locator('#app .st711-row', { hasText: n }).first();
  for (const [n, re] of [['Coach reminders', /remind/i], ['About and legal', /Terms of Use/], ['Safety guide', /safety/i]]) {
    await row(n).click(); await page.waitForTimeout(300);
    assert(re.test(await page.evaluate(() => [...document.querySelectorAll('#sheet517, dialog, [role=dialog]')].map((x) => x.innerText).join(' '))), n + ' opens from Settings');
    await page.evaluate(() => { closeSheet517(); tab = 'Settings'; render(); }); await page.waitForTimeout(150);
  }
  const music = () => page.evaluate(() => music591.pref().on), was = await music();
  await row('Music button').click(); assert.notStrictEqual(await music(), was, 'Music button switches');
  await row('Coach and trainer icons').click(); assert(await row('Check for updates').isVisible(), 'icons and updates are there');
  await page.evaluate(() => closeSheet517());
  await t.tab('Profile'); await page.waitForTimeout(400);
  // A photo swaps the row for Change and Remove, still inside My plan
  await page.setInputFiles('#profilePhotoInput', require('path').join(__dirname, '../../img/cbef66312b.webp')); await page.waitForTimeout(900);
  const plan = await page.locator('[data-pf="plan"]').innerText();
  assert(/Change profile photo/.test(plan) && /Remove profile photo/.test(plan), 'photo rows: ' + plan);
  // Switch profile lives on the Profile header
  await page.locator('.rd-switch').click(); await page.waitForTimeout(400);
  assert(/Create new profile/.test(await page.locator('#app').innerText()), 'Switch profile opens profiles');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
  // 7.38.0 the rows look the same every time the tab opens, whichever layer gets to them first
  for (let i = 0; i < 8; i++) {
    await t.open(); await page.evaluate(() => { tab = 'Profile'; render(); }); await page.waitForTimeout(700);
    assert.deepStrictEqual(await page.evaluate(() => [document.querySelector('.pf-goals > button').dataset.visualIcon, document.querySelector('[data-pf="progress"] .g538 > button > div').firstChild.nodeValue, !!document.querySelector('[data-pf="progress"] .visual-profile-progress')]), ['◎', 'Progress details', true], 'opening ' + i);
  }
});
