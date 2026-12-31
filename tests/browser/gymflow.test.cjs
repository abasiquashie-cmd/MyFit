// 6.9.5: warm-up sets can be logged (machines too) and stretches are part of the live workout.
const { run } = require('./helpers.cjs');

run('gymflow', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T17:00:00'); await t.user({ name: 'Sam', coach: 16 });
  const sheet = () => page.evaluate(() => { const s = document.getElementById('sheet517'); return s && !s.hidden ? s.innerText.replace(/\s+/g, ' ') : ''; });
  await t.tab('Workout');
  await page.locator('#app button', { hasText: 'Start workout' }).first().click(); await page.waitForTimeout(500);
  const acc = page.getByText('I understand and accept · Start workout'); if (await acc.count()) { await acc.click(); await page.waitForTimeout(600); }
  assert.strictEqual(await page.evaluate(() => entryMode), 'live');
  // 6.9.6 the day's warm-up starts by itself, with a Skip button.
  assert(/Skip warm-up[\s\S]*Quads and calves warm-up · move 1 of/.test(await sheet()), 'warm-up starts after the safety note: ' + await sheet());
  await page.locator('#sheet517 button', { hasText: 'Skip warm-up' }).click(); await page.waitForTimeout(200);
  assert.strictEqual(await sheet(), '', 'skip closes the warm-up');

  // Machine warm-ups: 50% x 10 and 75% x 5, one tap to log, kept apart from work sets.
  assert.strictEqual(await page.evaluate(() => entryExercise), 'Leg press');
  await page.evaluate(() => { warmstep754.fold(true); liveQuick725.paint(); }); // the folded list; the steps are in betweenlifts
  await page.fill('#entryLoad', '270'); await page.waitForTimeout(300);
  await page.locator('#entryPanel .lq-warm > summary').click(); // 7.25.0 warm-up sets are a pull-down
  const chips = await page.locator('.wu687 button.wu693').allInnerTexts();
  assert.deepStrictEqual(chips.map((c) => c.trim()), ['135 lb × 10 effort 2', '205 lb × 5 effort 3']);
  await page.locator('.wu687 button.wu693', { hasText: '135 lb × 10' }).click(); await page.waitForTimeout(200);
  await page.locator('.wu687 button.wu693', { hasText: '205 lb × 5' }).click(); await page.waitForTimeout(200);
  await page.locator('.wu687 button.wu693', { hasText: '205 lb × 5' }).click(); await page.waitForTimeout(200); // tap again to undo
  // Own warm-up from the boxes.
  await page.locator('.wu687 button.wu693-own').click(); // the first tap opens the reps box
  await page.fill('#entryLoad', '225'); await page.fill('#entryReps', '6'); await page.waitForTimeout(150);
  await page.locator('.wu687 button.wu693-own').click(); await page.waitForTimeout(200);
  let s = await page.evaluate(() => ({ w: S.warmup693['2026-12-21|Leg press'], sets: (S.setDetails || {})['2026-12-21|Leg press'] }));
  assert.deepStrictEqual(s.w, [{ load: 135, reps: 10 }, { load: 225, reps: 6 }]);
  assert(!s.sets || !s.sets.length, 'warm-ups are not work sets');

  // A work set: warm-ups stay listed, without the buttons.
  await page.fill('#entryLoad', '270'); await page.fill('#entryReps', '10');
  await page.locator('#entryPanel button', { hasText: 'Log set' }).click(); await page.waitForTimeout(400);
  await page.locator('#entryPanel .lq-warm > summary').click();
  s = await page.evaluate(() => ({ n: S.setDetails['2026-12-21|Leg press'].length, card: (document.querySelector('.wu687') || {}).innerText || '', chips: document.querySelectorAll('.wu687 button').length }));
  assert.strictEqual(s.n, 1, 'one work set counted');
  assert(/Warm-ups[\s\S]*135 lb × 10[\s\S]*225 lb × 6/.test(s.card), s.card);
  assert.strictEqual(s.chips, 0);

  // Stretches any time during the workout; the workout stays live.
  await page.locator('.lq-morebtn').click(); // 7.49.0
  await page.locator('#entryPanel .gf695-btn').click(); await page.waitForTimeout(200);
  assert(/Warm-up · \d+ min[\s\S]*Cool-down · \d+ min[\s\S]*Stretch library/.test(await sheet()));
  await page.locator('#sheet517 button', { hasText: "Cool-down ·" }).click(); await page.waitForTimeout(200);
  assert(/Quads and calves stretch · move 1 of/.test(await sheet()), await sheet());
  await page.evaluate(() => closeSheet517()); await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => entryMode), 'live');

  // Finish: the cool-down is offered and the recap lists the warm-ups.
  await page.locator('.lq-fin').click(); await page.waitForTimeout(200); await page.locator('#sheet517 .wn-two button', { hasText: 'Finish workout' }).click(); await page.waitForTimeout(600);
  const c = page.getByText('Finish anyway'); if (await c.count()) { await c.first().click(); await page.waitForTimeout(600); }
  assert(/Skip stretch[\s\S]*Quads and calves stretch · move 1 of/.test(await sheet()), 'stretch starts at finish: ' + await sheet());
  assert(/Leg press: 135 lb × 10, 225 lb × 6/.test(await page.evaluate(() => (document.querySelector('.gf695-wu') || {}).innerText || '')));

  // Each workout gets its own warm-up and stretch.
  const ids = await page.evaluate(() => ['lower', 'posterior', 'push', 'pull', 'upper', 'full', 'mobility'].map((k) => k + ':' + gymflow695.warmId(k) + '/' + gymflow695.coolId(k)));
  assert.deepStrictEqual(ids, ['lower:wu_lower/cs_lower', 'posterior:wu_post/cs_post', 'push:wu_push/cs_push', 'pull:wu_pull/cs_pull', 'upper:wu_upper/cs_upper', 'full:wu_full/cs_full', 'mobility:warm_run/cool_run']);
  // A day the coach didn't name is judged by its exercises.
  const own = await page.evaluate(() => { const real = exerciseList; exerciseList = (k) => k === 'mine' ? ['Leg press|3|10', 'Leg extension|3|12', 'Standing calf raise|3|15'] : k === 'mine2' ? ['Bench press|3|8', 'Barbell row|3|8'] : real(k); try { return [gymflow695.coolId('mine'), gymflow695.coolId('mine2')]; } finally { exerciseList = real; } });
  assert.deepStrictEqual(own, ['cs_lower', 'cs_upper']);
  // The Workout tab's session plan opens the same routines.
  await page.evaluate(() => { closeSheet517(); entryMode = ''; tab = 'Workout'; render(); }); await page.waitForTimeout(500);
  await page.locator('#app .rd-step', { hasText: 'Warm-up' }).first().click(); await page.waitForTimeout(200);
  assert(/Quads and calves warm-up/.test(await sheet()), await sheet());
  await page.evaluate(() => closeSheet517()); await page.waitForTimeout(150);
  await page.locator('#app .rd-step', { hasText: 'Cool-down' }).first().click(); await page.waitForTimeout(200);
  assert(/Quads and calves stretch/.test(await sheet()), await sheet());
  await page.evaluate(() => closeSheet517());

  // Barbell lifts still get the full ladder.
  assert.deepStrictEqual(await page.evaluate(() => warmup687.steps(315)), [[45, 10], [125, 5], [190, 3], [250, 1]]);
  assert.deepStrictEqual(await page.evaluate(() => warmup687.steps(40, true)), [[20, 10], [30, 5]]);
});
