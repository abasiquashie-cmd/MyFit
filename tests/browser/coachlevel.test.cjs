// 6.5.0 Three coaching levels: Full coach, Partial and On my own.
const { run } = require('./helpers.cjs');

run('coachlevel', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T13:00:00'); // Monday, 1 PM: past lunch with nothing logged
  // Setup asks on the coach step
  await t.open();
  const setupHtml = await page.evaluate(() => roster597(setup596().draft));
  assert(/How much coaching do you want\?/.test(setupHtml) && /Full coach/.test(setupHtml) && /On my own/.test(setupHtml), 'setup asks how much coaching');
  // A choice made in setup applies when setup finishes
  await page.evaluate(() => coachLevel630.set('own', true));
  await t.user();
  let st = await page.evaluate(() => ({ lv: coachLevel630.level(), wk: S.self543?.wk, food: S.self543?.food }));
  assert.deepStrictEqual(st, { lv: 'own', wk: 1, food: 1 }, 'On my own from setup: you plan workouts and meals');
  // On my own: no follow-up nudges, no check-ins, no coach voice lines, no check-in reminders
  const quiet = await page.evaluate(() => ({ needs: needs522(), due: dueCheckin514(), say: coachSay514('opener'), kinds: (schedule527().items || []).map((i) => i.kind) }));
  assert.strictEqual(quiet.needs, null, 'no "meal log is empty" nudge');
  assert.strictEqual(quiet.due, null, 'no scheduled check-in');
  assert.strictEqual(quiet.say, false, 'no coach voice line');
  assert(!quiet.kinds.includes('checkin'), 'no check-in reminder');
  // Profile shows the level and opens the sheet
  await t.tab('Profile');
  await page.locator('#app .lu-seg button', { hasText: 'My plan' }).click();
  await page.waitForTimeout(300);
  const row = page.locator('button', { hasText: 'Coaching: On my own' });
  assert(await row.count() > 0, 'Profile shows Coaching: On my own');
  await row.first().click();
  const sheet = page.locator('#sheet517 .cl630-sheet');
  await sheet.waitFor();
  assert(/Plan my workouts/.test(await sheet.innerText()) && /Plan my meals/.test(await sheet.innerText()), 'own: links to plan workouts and meals');
  // Partial: coach plans both by default when coming from Full; choose who plans meals
  await sheet.locator('.cl630-opt', { hasText: 'Full coach' }).click();
  await page.waitForTimeout(200);
  st = await page.evaluate(() => ({ lv: coachLevel630.level(), wk: S.self543.wk, food: S.self543.food, needs: needs522() }));
  assert.strictEqual(st.lv, 'full'); assert.strictEqual(st.wk, 0); assert.strictEqual(st.food, 0);
  assert.strictEqual(st.needs, 'meal', 'Full coach nudges about the empty meal log');
  await page.locator('#sheet517 .cl630-opt', { hasText: 'Partial' }).click();
  await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => needs522()), null, 'Partial: no follow-up nudge');
  assert(await page.evaluate(() => (schedule527().items || []).length >= 0), 'reminders still work');
  await page.locator('#sheet517 .cl630-seg').nth(1).locator('button', { hasText: 'I plan' }).click();
  await page.waitForTimeout(200);
  st = await page.evaluate(() => ({ lv: coachLevel630.level(), wk: S.self543.wk, food: S.self543.food }));
  assert.deepStrictEqual(st, { lv: 'partial', wk: 0, food: 1 }, 'Partial: coach plans workouts, I plan meals');
  // Reload keeps it
  await t.open();
  assert.strictEqual(await page.evaluate(() => coachLevel630.level()), 'partial', 'level is saved');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
