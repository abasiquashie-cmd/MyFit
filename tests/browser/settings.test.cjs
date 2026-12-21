// 7.2.0 One Settings page: a gear in the top bar opens every setting in one list.
const { run } = require('./helpers.cjs');

run('settings', async (t) => {
  const { page, assert } = t;
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await t.at('2026-12-21T09:00:00');
  await t.user({ name: 'Sam', sex: 'male', days: 4 });
  await page.evaluate(() => { tab = 'Food'; render(); }); await page.waitForTimeout(300);

  // The gear sits in the top bar beside the coach.
  const top = await page.evaluate(() => { const g = document.getElementById('set711'), a = document.getElementById('ask517'); return { gear: !!g && !!g.offsetParent, order: g && a ? !!(g.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING) : null }; });
  assert(top.gear, 'gear visible'); assert.notStrictEqual(top.order, false, 'gear before the coach photo');
  await page.locator('#set711').click(); await page.waitForTimeout(300);
  assert.strictEqual(await page.evaluate(() => tab), 'Settings');
  const txt = await t.text();
  for (const g of ['You and your goals', 'Coach', 'Food and planner', 'Workout', 'Connect', 'App and data']) assert(new RegExp(g, 'i').test(txt), 'group ' + g);
  for (const r of ['Coaching level', 'Body focus', 'My day', 'Health check', 'Coach reminders', 'Diet', 'Allergies, budget and store', 'My kitchen', 'Meal photo scan', 'Workout schedule', 'My Gym', 'Warm-up and stretch', 'Music button', 'Data & backup', 'Check for updates']) assert(txt.includes(r), 'row ' + r);

  // Rows open the screen where the setting lives.
  await page.locator('#app .st711-row', { hasText: 'Body focus' }).click(); await page.waitForTimeout(300);
  assert(/Body focus/.test(await page.evaluate(() => document.getElementById('sheet517').innerText)), 'body focus sheet');
  await page.evaluate(() => closeSheet517());
  await page.locator('#app .st711-row', { hasText: 'Allergies, budget and store' }).click(); await page.waitForTimeout(400);
  assert.strictEqual(await page.evaluate(() => tab), 'Planner');

  // Search, switches and the scan choice work in place.
  await page.evaluate(() => settings711.open()); await page.waitForTimeout(200);
  await page.fill('#app .st711-q', 'remind');
  assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#app .st711-row:not([hidden]) b')].map((b) => b.textContent)), ['Coach reminders']);
  await page.fill('#app .st711-q', 'qqqq');
  assert(await page.evaluate(() => !document.querySelector('#app .st711-none').hidden), 'nothing-found note');
  await page.fill('#app .st711-q', '');
  await page.locator('#app .st711-row', { hasText: 'Warm-up and stretch' }).click(); await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => !!(S.fuller539 && S.fuller539.off)), true, 'warm-up switched off');
  assert.strictEqual(await page.evaluate(() => document.querySelector('#app .st711-row[role=switch]').getAttribute('aria-checked')), 'false');
  await page.selectOption('#app .st711-static select', 'quick');
  assert.strictEqual(await page.evaluate(() => readProfilePreference('myfit-scan-mode')), 'quick');

  // Profile's Settings row opens the same page; Back returns where you were.
  await page.evaluate(() => { tab = 'Profile'; render(); }); await page.waitForTimeout(300);
  await page.evaluate(() => tidy538.settings()); await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => tab), 'Settings');
  await page.locator('#app .st711-back').click(); await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => tab), 'Profile');
  assert.deepStrictEqual(errs, []);
});
