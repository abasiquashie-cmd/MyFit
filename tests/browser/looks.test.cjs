// 7.38.0 Looks: the page where people choose, that the choice lasts, and that colour alone moves nothing. (themes.test.cjs has each look's photo and meter.)
const { run } = require('./helpers.cjs');
const colours = require('../../tools/skin-colours.cjs');

run('looks', async (t) => {
  const { page, assert } = t; const ev = (f, a) => page.evaluate(f, a);

  // Every colour in the app goes through the shared list, or a look could not reach it. Fix: node tools/skin-colours.cjs
  const list = colours.run(true);
  assert.deepStrictEqual(list.plain, [], 'plain colours; run node tools/skin-colours.cjs'); assert.deepStrictEqual(list.missing, [], 'colours missing from skins.js');

  // A new person: Maya's welcome, everything else, and the look last (7.41.0; it used to come first)
  await t.at('2026-12-21T09:00:00'); await t.open();
  assert(/01 \/ 08/.test(await t.text()), 'eight steps'); assert.strictEqual(await ev(() => orientationOrder.length), 8);
  assert.strictEqual(await ev(() => orientationOrder.at(-1)), 8, 'the look is the last step');
  await page.locator('.arrival .begin').click(); await page.waitForTimeout(400);
  assert(/Step 2 of 8/.test(await t.text()) && /Create your profile/.test(await t.text()), 'the profile comes first now');
  await ev(() => { setupGo596(8); });  await page.waitForTimeout(400);
  const step = await t.text();
  assert(/Step 8 of 8/.test(step) && /Let’s start creating your world\./.test(step) && /More from Maya/.test(step), step.slice(0, 400));
  assert(/Which look suits you best\?/.test(await ev(() => document.querySelector('#app .host-message').textContent)), 'her second line is behind More');
  assert(/Save and start app tour/.test(step) , 'the last step saves');
  const many = await ev(() => skins738.list.length); assert.strictEqual(await page.locator('#app .lk-card').count(), many);
  assert.deepStrictEqual(await ev(() => [...document.querySelectorAll('#app .lk-group')].map((d) => d.dataset.lkg + (d.open ? ' open' : ''))), ['Sports open', 'Music', 'Lifestyle', 'Places and styles'], 'the Original, then a pull-down for each kind');
  assert.strictEqual(await page.locator('#app .lk-card.on').innerText().then((x) => x.split('\n').slice(-2).join(' ')), '✓ Original Selected', 'the Original is already chosen');
  const paint = () => ev(() => [getComputedStyle(document.body).backgroundColor, getComputedStyle([...document.querySelectorAll('#app button')].find((b) => b.textContent.trim() === 'Save and start app tour')).backgroundColor]);
  const before = await paint();
  await page.locator('.lk-group', { hasText: 'Music' }).locator('summary').click(); await page.locator('.lk-card', { hasText: 'Neo-Soul' }).click(); await page.waitForTimeout(150);
  const after = await paint(); assert(before[0] !== after[0] && before[1] !== after[1], 'a tap changes the app: ' + before + ' > ' + after);
  assert.deepStrictEqual(await ev(() => [S.look738, skins738.now(), document.querySelector('meta[name="theme-color"]').content, document.querySelectorAll('.lk-card.on').length]), ['neosoul', 'neosoul', '#f2e6d3', 1]);
  assert.strictEqual(await ev(() => document.querySelector('[data-lkg="Music"]').open), true, 'a tap leaves the pull-downs as they were');
  await ev(() => orientationMove(-1)); assert(/Step 7 of 8/.test(await t.text()), 'Back leaves it'); await ev(() => orientationMove(1)); assert(/Step 8 of 8/.test(await t.text()));

  // It lasts: the right colours are there before the app itself has loaded
  await t.user({ name: 'Look Test' }); await ev(() => looks738.pick('neosoul')); await t.open();
  assert.deepStrictEqual(await ev(() => [S.look738, skins738.now(), S.profile.name]), ['neosoul', 'neosoul', 'Look Test']);
  await page.route(/\/app\.js/, (r) => r.abort()); await page.goto(t.url).catch(() => { });
  assert.strictEqual(await ev(() => skins738.now()), 'neosoul', 'painted before app.js'); await page.unroute(/\/app\.js/); t.errors.length = 0; await t.open();

  // Front Desk and Settings
  await t.tab('Profile'); await page.locator('[data-more="ProfileApp"] > summary').click(); await page.locator('#row738').waitFor({ state: 'visible' });
  assert.strictEqual(await page.locator('#row738').innerText().then((x) => x.replace(/\s+/g, ' ')), 'App look Neo-Soul');
  assert(await ev(() => !!document.querySelector('#row738').closest('[data-pf="app"]')), 'under App and data');
  await page.locator('#row738').click(); await page.waitForTimeout(300);
  assert.deepStrictEqual(await ev(() => [...document.querySelectorAll('#sheet517 .lk-group[open]')].map((d) => d.dataset.lkg)), ['Music'], 'opens on the kind they have');
  await page.locator('#sheet517 .lk-card', { hasText: 'Trap' }).click(); assert.strictEqual(await page.locator('#row738 span').innerText(), 'Trap');
  await page.locator('#sheet517 button', { hasText: /^Done$/ }).click(); await page.waitForTimeout(200);
  await ev(() => settings711.open()); await page.waitForTimeout(200); assert(/App look\s+Photo, colours and lettering: Trap/.test(await t.text()));

  // Every other tab: the same buttons with the same words in the same order, in a dark look, a light one and one with a dark top bar (Today is in themes.test.cjs)
  const buttons = async (n) => { await ev((n) => { tab = n; entryMode = ''; render(); }, n); await page.waitForTimeout(700); return ev(() => [...document.querySelectorAll('#app button, #app summary, #nav button')].filter((b) => b.id !== 'row738').map((b) => (b.getAttribute('onclick') || '') + ' ' + b.textContent.trim().replace(/\s+/g, ' '))); };
  for (const n of ['Food', 'Workout', 'Coach', 'Planner', 'Profile']) {
    await ev(() => looks738.pick('')); const a = await buttons(n); assert(a.length > 8, n);
    for (const id of ['trap', 'sunday', 'cricket']) { await ev((id) => looks738.pick(id), id); assert.deepStrictEqual(await buttons(n), a, n + ' in ' + id); }
  }

  // Colour alone moves nothing: the same words, places and sizes on every tab, in two looks made up for this test that are only colours
  await ev(() => { skins738.list.push({ id: 'testgreen', name: 'Test', bg: '#101714', card: '#1b2721', acc: '#a5ef91', hyd: '#7ec8ff' }, { id: 'testdark', name: 'Test', bg: '#1b1519', card: '#2b1c21', acc: '#fe9a9a', hyd: '#a6b6ff' }, { id: 'testlight', name: 'Test', light: 1, bg: '#f5efe3', card: '#fffbf2', acc: '#84283f', hyd: '#2d5f73', night: ['#231318', '#371d25', '#f7c6cf', '#b5dbe6'] }); });
  const measure = () => ev(() => [...document.querySelectorAll('#app *, #nav *, header *')].filter((e) => e.checkVisibility() && !e.closest('#row738')).map((e) => { const r = e.getBoundingClientRect(); return [e.tagName, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), e.children.length ? '' : e.textContent.trim()].join(' '); }));
  const boxes = async (n) => { // some numbers settle a moment after a tab opens
    await ev((n) => { tab = n; entryMode = ''; render(); window.scrollTo(0, 0); }, n);
    let was = '', same = 0; for (let i = 0; i < 24; i++) { await page.waitForTimeout(200); const now = await measure(); same = JSON.stringify(now) === was ? same + 1 : 0; if (same === 3) return now; was = JSON.stringify(now); } return measure(); // steady for 0.6 s, also on a busy computer
  };
  for (const n of ['Home', 'Food', 'Workout', 'Coach', 'Planner', 'Profile']) {
    const first = n === 'Home' ? 'testgreen' : ''; await ev((id) => looks738.pick(id), first); const a = await boxes(n); // 7.65.0 Original has its scene at the top of Today
    for (const id of ['testdark', 'testlight']) { await ev((id) => looks738.pick(id), id); assert.deepStrictEqual(await boxes(n), a, n + ' in ' + id); }
  }

  // Another profile on the phone keeps its own look, and going back to Original leaves nothing behind
  await ev(() => looks738.pick('')); assert.deepStrictEqual(await ev(() => [S.look738, document.getElementById('skin738').textContent, localStorage.getItem('myfit-look-v1')]), [undefined, '', null]);
  await ev(() => { S.look738 = 'techno'; render(); }); assert.strictEqual(await ev(() => skins738.now()), 'techno', 'follows the profile that is open');
  await ev(() => { S.look738 = 'gone'; render(); }); assert.strictEqual(await ev(() => skins738.now()), '', 'an unknown look is the Original');

  // People who joined before setup asked: one card, once, on a later day
  await t.reset(); await t.at('2026-12-21T09:00:00'); await t.user(); assert.strictEqual(await ev(() => S.nudge714.look), 1, 'setup just asked');
  await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1 }; save(); }); await t.at('2026-12-23T09:00:00'); await t.open(); await t.tab('Home'); await page.waitForTimeout(300);
  assert(/Make the app yours/.test(await t.text()) && !/seven looks/.test(await t.text()), 'the card'); await page.locator('#app button', { hasText: 'Pick a look' }).click(); await page.waitForTimeout(300);
  assert.strictEqual(await page.locator('#sheet517 .lk-card').count(), many); await page.locator('#sheet517 button', { hasText: /^Done$/ }).click(); await page.waitForTimeout(200);
  assert(!/Make the app yours/.test(await t.text()), 'and not again');
});
