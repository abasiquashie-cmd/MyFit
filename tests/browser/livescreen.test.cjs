// 7.49.0 The workout takes the whole screen: Leave, the sets, one instruction from the coach, the weight and big rep buttons.
// Everything else is under More, and nothing the old screen could do is missing.
const { run } = require('./helpers.cjs');

run('livescreen', async (t) => {
  const { page, assert } = t; page.setDefaultTimeout(6000);
  await t.at('2027-01-11T16:45:00'); await t.user({ coach: 16 });
  const txt = (q) => page.evaluate((q) => (document.querySelector(q) || { innerText: '' }).innerText.replace(/\s+/g, ' ').trim(), q);
  const seen = (q) => page.locator(q).first().isVisible();
  const sets = (n) => page.evaluate((n) => ((S.setDetails || {})[today() + '|' + n] || []), n);
  const go = async (n) => { await page.evaluate((n) => { entryMode = 'live'; tab = 'Home'; entryExercise = n; render(); }, n); await page.waitForTimeout(700); const sk = page.locator('#sheet517 button:visible', { hasText: 'Skip warm-up' }); if (await sk.count()) await sk.first().click(); await page.waitForTimeout(300); };
  await go('Leg press');

  // The whole screen, and one instruction.
  assert(!(await seen('#nav')) && !(await seen('main > header')), 'no tab bar or header during a workout');
  assert.strictEqual(await txt('.lq-at'), 'Exercise 1 of 6 ⌄');
  assert.deepStrictEqual(await page.locator('.lq-sets > *').allInnerTexts(), ['Set 1', 'Set 2', 'Set 3']);
  const said = await page.evaluate(() => { let n = []; const w = document.createTreeWalker(document.getElementById('entryPanel'), 4); while (w.nextNode()) if (/reps? (still )?(left|in the tank)/.test(w.currentNode.data)) n.push(w.currentNode.data); return n; });
  assert.strictEqual(said.length, 1, 'one number for when to stop, More included: ' + said.join(' | '));
  assert(+(await page.inputValue('#entryLoad')) >= 50 && /a light start/.test(await txt('.lq-was')), 'a new lift opens at a light weight, and says so');
  const box = async (q) => page.locator(q).first().boundingBox();
  assert((await box('.lq-chips button')).height >= 54, 'big rep buttons');
  const inView = async () => { const c = await box('.lq-chips .on'), b = await box('.lq-bar'); return c.y + c.height <= b.y + 1; };
  assert(await inView(), 'the reps are in view without scrolling');

  // Everything the old screen had.
  const all = await page.evaluate(() => document.getElementById('entryPanel').textContent.replace(/\s+/g, ' '));
  for (const w of ['Swap', 'Music', 'How to do it', 'Watch demo', 'Warm-up sets', 'Effort (1', 'Coach’s target', 'Workout queue', 'Add exercise', 'Stretches', 'Finish workout', 'First time logging this', 'I don’t know my weight']) assert(all.replace(/'/g, '’').includes(w), 'still there: ' + w);

  // One tap logs, the rest timer and Skip show, and the set can be undone from its own button later on.
  await page.locator('.lq-chips .on').click(); await page.waitForTimeout(900);
  assert.strictEqual((await sets('Leg press')).length, 1);
  assert(/^Rest \d/.test(await txt('#entryRest')) && await seen('.lq-skip'), await txt('#entryRest')); assert(await inView(), 'and still in view after a set');
  await page.locator('.lq-skip').click(); await page.waitForTimeout(400); assert(!(await seen('.lq-skip')), 'nothing to skip any more');
  await page.locator('.lq-chips .on').click(); await page.waitForTimeout(900); assert.strictEqual((await sets('Leg press')).length, 2);
  await page.locator('.lq-sets button').first().click(); await page.waitForTimeout(100); await page.locator('.lq-lines .line.show button').click(); await page.waitForTimeout(500);
  assert.strictEqual((await sets('Leg press')).length, 1, 'an earlier set can be undone');

  // More: the list of exercises switches, the demo button opens How to do it, Escape closes.
  await page.locator('.lq-at').click(); assert(await seen('.lq-more'));
  assert.deepStrictEqual((await page.locator('.lq-list small').allInnerTexts()).slice(0, 2), ['1 of 3 sets', '0 of 3 sets']);
  await page.keyboard.press('Escape'); assert(!(await seen('.lq-more')));
  await page.locator('.lq-demo').click(); assert(await page.evaluate(() => document.querySelector('.lq-how').open)); await page.locator('.lq-x').click();
  await page.locator('.lq-morebtn').click(); await page.locator('.lq-list button', { hasText: 'Plank' }).click(); await page.waitForTimeout(600);
  assert.strictEqual(await page.evaluate(() => entryExercise), 'Plank'); assert(!(await seen('.lq-more')));

  // Timed moves: rounds, the timer and Mark round complete; then the wide button moves on.
  assert.deepStrictEqual(await page.locator('.lq-sets > *').allInnerTexts(), ['Round 1', 'Round 2']);
  assert(await seen('#tm551') && !(await seen('.lq-all')));
  for (let i = 0; i < 2; i++) { await page.evaluate(() => logTimedRound(1)); await page.waitForTimeout(200); await page.evaluate(() => { entryExercise = 'Plank'; render(); }); await page.waitForTimeout(400); }
  assert(/^Next: /.test(await txt('.lq-all')), await txt('.lq-all'));

  // Finish asks while there are sets left; Leave keeps everything and Today offers to carry on.
  await page.locator('.lq-fin').click(); await page.waitForTimeout(200);
  assert(/Finish now\?.*You’ve done 3 of 17 sets/.test(await txt('#sheet517')), await txt('#sheet517'));
  await page.locator('#sheet517 button', { hasText: 'Keep going' }).click(); assert.strictEqual(await page.evaluate(() => entryMode), 'live');
  await page.locator('.lq-leave').click(); await page.waitForTimeout(500);
  assert(await seen('#nav') && await seen('main > header'), 'the tabs are back'); assert.strictEqual((await sets('Leg press')).length, 1);
  assert(/3 of 17 sets done/.test(await txt('#app')), 'Today knows how far you got');
  await page.locator('#app button:visible', { hasText: 'Carry on' }).first().click(); await page.waitForTimeout(700);
  { const ok = page.locator('#sheet517 .go'); if (await ok.count()) { await ok.first().click(); await page.waitForTimeout(700); } }
  { const sk = page.locator('#sheet517 button:visible', { hasText: 'Skip warm-up' }); if (await sk.count()) await sk.first().click(); await page.waitForTimeout(300); }
  assert(await seen('.lq-top'), 'back in the workout');
  await page.evaluate(() => { tab = 'Coach'; render(); }); await page.waitForTimeout(300); assert(await seen('#nav'), 'other tabs are never covered');

  // The narrowest phones: nothing runs off the side.
  await page.setViewportSize({ width: 320, height: 568 }); await go('Leg press'); await page.locator('.lq-chips .on').click(); await page.waitForTimeout(900);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= 320 && [...document.querySelectorAll('.lqf button')].every((b) => { const r = b.getBoundingClientRect(); return !r.width || (r.left >= 0 && r.right <= 321); })), 'fits 320 px');
  assert.deepStrictEqual(t.errors, []);
});
