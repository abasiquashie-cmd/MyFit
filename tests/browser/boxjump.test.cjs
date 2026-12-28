// 7.37.0 Box jumps go by the height of the box: never a weight, and the next step is a higher box, not more reps.
// Moves that are always bodyweight start at bodyweight instead of asking for a weight.
const { run } = require('./helpers.cjs');

run('boxjump', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(6000);
  await t.at('2026-12-21T17:30:00');
  await t.user({ coach: 16 });
  const J = 'Box jump';
  const txt = (q) => page.evaluate((q) => (document.querySelector(q) || { innerText: '' }).innerText.replace(/\s+/g, ' ').trim(), q);
  const sets = (n = J) => page.evaluate((n) => S.setDetails[today() + '|' + n] || [], n);
  const old = (days) => page.evaluate(([J, days]) => { S.setDetails = {}; S.work = {}; S.detailUnified = {}; S.warmup693 = {}; S.recovery = {}; Object.entries(days).forEach(([d, a]) => { S.setDetails[d + '|' + J] = a; }); save(); }, [J, days]);
  const three = (h, x = {}) => Array.from({ length: 3 }, () => ({ load: 0, height: h, reps: 5, effort: 7, aim: 7, auto: 1, ...x }));
  const open = async (n, reps = '5') => {
    await page.evaluate(([n, reps]) => {
      window.__plan = window.__plan || livePlan; livePlan = window.livePlan = () => [[n, '3', reps], ...__plan().slice(1)];
      entryMode = ''; tab = 'Workout'; render(); entryStart('live'); tab = 'Home'; render();
    }, [n, reps]);
    await page.waitForTimeout(400);
    await page.evaluate(() => { const b = document.querySelector('#sheet517 .go'); if (b) b.click(); }); await page.waitForTimeout(700);
    const sk = page.locator('#sheet517 button:visible', { hasText: 'Skip warm-up' }); if (await sk.count()) await sk.first().click();
    await page.evaluate((n) => { entryExercise = n; render(); }, n); await page.waitForTimeout(500);
  };

  // First time: a height is asked for, and nothing on the screen talks about weight.
  await old({}); await open(J);
  assert.strictEqual(await txt('.lq-weight label'), 'Box height (in)');
  assert(/start low and land softly/.test(await txt('.lq-coach')), await txt('.lq-coach'));
  assert(/Pick a low box/.test(await txt('.lq-last')), await txt('.lq-last'));
  assert(!/weight|\blb\b/i.test(await txt('#entryPanel .wo-live')), await txt('#entryPanel .wo-live'));
  assert.deepStrictEqual(await page.locator('.lq-boxes button').allInnerTexts(), ['12 in', '16 in', '20 in', '24 in', '30 in']);
  await page.locator('.lq-chips [data-r="5"]').click(); await page.waitForTimeout(200);
  assert.strictEqual(await txt('.lq-msg'), 'Pick your box height first.');
  assert.strictEqual((await sets()).length, 0);

  // One tap for the height, one for the reps.
  await page.locator('.lq-boxes button', { hasText: '20 in' }).click(); await page.waitForTimeout(150);
  assert.strictEqual(await txt('.lq-msg'), '');
  assert.strictEqual(await txt('.lq-boxes .on'), '20 in');
  assert.strictEqual(await txt('.lq-all'), 'All 3 done 20 in box × 5');
  await page.locator('.lq-chips [data-r="5"]').click(); await page.waitForTimeout(850);
  assert.deepStrictEqual(await sets(), [{ load: 0, reps: 5, effort: 7, aim: 7, auto: 1, height: 20 }]);
  assert(/20 in box × 5/.test(await txt('.lq-lines')), await txt('.lq-lines'));
  // the height stays for the next set, also after leaving the page
  await page.evaluate(() => { tab = 'Food'; render(); tab = 'Home'; render(); }); await page.waitForTimeout(500);
  assert.strictEqual(await page.inputValue('#entryLoad'), '20');
  await page.locator('.lq-felt button', { hasText: 'Harder' }).click(); await page.waitForTimeout(150);
  assert(/Drop to the 16 in box/.test(await txt('.lq-coach')), await txt('.lq-coach'));
  // − and + move by 2 inches, for boxes in between
  await page.locator('.lq-step').first().click(); assert.strictEqual(await page.inputValue('#entryLoad'), '18');
  await page.locator('.lq-step').last().click(); await page.locator('.lq-step').last().click(); assert.strictEqual(await page.inputValue('#entryLoad'), '22');
  await page.locator('.lq-feel [data-undo]').first().click(); await page.waitForTimeout(400);
  assert.strictEqual((await sets()).length, 0);

  // Next time: the same box once more, then a higher one. Reps never go up.
  await old({ '2026-12-14': three(16) }); await open(J);
  assert.strictEqual(await page.inputValue('#entryLoad'), '16');
  assert(/16 in box × 5 ?You made every jump last time\. Do it again, then go higher/.test(await txt('.t560')), await txt('.t560'));
  await old({ '2026-12-07': three(16), '2026-12-14': three(16) }); await open(J);
  assert.strictEqual(await page.inputValue('#entryLoad'), '20'); assert.strictEqual(await txt('.lq-chips .on'), '5');
  assert(/every jump at 16 in twice\. Try the 20 in box\..*Effort 7/.test(await txt('.lq-coach')), await txt('.lq-coach'));
  // a lower box to warm up on
  await page.evaluate(() => { document.querySelector('.lq-warm').open = true; });
  await page.locator('.lq-warm button.wu693').first().click(); await page.waitForTimeout(200);
  assert.deepStrictEqual(await page.evaluate((J) => S.warmup693[today() + '|' + J], J), [{ load: 0, reps: 3, height: 12 }]);
  // all sets in one tap, and the new best is a height
  await page.locator('.lq-all').click(); await page.waitForTimeout(600);
  assert.deepStrictEqual((await sets()).map((s) => [s.load, s.height, s.reps]), [[0, 20, 5], [0, 20, 5], [0, 20, 5]]);
  assert(/New best: 20 in × 5 ?Highest box jump/.test(await txt('.pr560')), await txt('.pr560'));

  // Holding back: missed reps, a hard day, a tired check-in, and beginners stop at 20 inches.
  const T = (days, rec = 'baseline', st) => page.evaluate(([J, days, rec]) => { S.setDetails = {}; Object.entries(days).forEach(([d, a]) => { S.setDetails[d + '|' + J] = a; }); const x = lasttime555._t; const t = x.target(J, x.lastSession(J, today()), { lo: 5, hi: 5 }, rec); return [t.kind, t.load, t.reps]; }, [J, days, rec]);
  const twice = { '2026-12-07': three(20), '2026-12-14': three(20) };
  assert.deepStrictEqual(await T(twice), await page.evaluate(() => boxJump737.cap()) === 30 ? ['up', 24, '5'] : ['more', 20, '5']);
  assert.deepStrictEqual(await T({ ...twice, '2026-12-14': three(20, { reps: 4 }) }), ['more', 20, '5']);
  assert.deepStrictEqual(await T({ ...twice, '2026-12-14': three(20, { effort: 9 }) }), ['hold', 20, '5']);
  assert.deepStrictEqual(await T({ ...twice }, 'light'), ['hold', 16, '5']);
  assert.deepStrictEqual(await T({ '2026-12-14': three(12, { effort: 5, auto: undefined }) }), ['up', 16, '5'], 'one session that felt easy is enough');
  const caps = await page.evaluate(() => { const M = coachMethod730, g = M.gentle, c = M.careful; const out = []; M.careful = () => false; M.gentle = () => true; out.push(boxJump737.up(20), boxJump737.up(16)); M.gentle = () => false; out.push(boxJump737.up(20), boxJump737.up(30)); M.gentle = g; M.careful = c; return out; });
  assert.deepStrictEqual(caps, [0, 20, 24, 0]);

  // Jumps saved before this version have no height: they count as history, not as a target.
  await old({ '2026-12-14': three(0).map(({ height, ...s }) => ({ ...s, load: 45 })) }); await open(J);
  assert(/First time logging/i.test(await txt('.lq-last')), await txt('.lq-last')); assert.strictEqual(await page.inputValue('#entryLoad'), '');

  // Past workouts and history use the height too, and saved data is still valid.
  await old({ '2026-12-14': three(24) });
  await page.evaluate((J) => { const e0 = exerciseList; exerciseList = window.exerciseList = (k) => k === 'lower' ? [J + '|3|5', ...e0(k)] : e0(k); entryMode = ''; tab = 'Workout'; render(); }, J);
  // (the redesigned tab used to hide this form, so the button did nothing)
  await page.locator('#app summary', { hasText: /^More/ }).first().click();
  await page.locator('#app button', { hasText: 'Log a past workout' }).first().click(); await page.waitForTimeout(500);
  assert(await page.locator('#entryPanel h2', { hasText: 'Log past workout' }).isVisible()); assert(await page.locator('#date').isVisible());
  assert.strictEqual(await page.evaluate(() => scrollY), 0);
  await page.locator('#date').fill('2026-12-19'); await page.waitForTimeout(400);
  await page.locator('#entryPanel select').first().selectOption(J); await page.waitForTimeout(400);
  const form = await txt('#entryPanel');
  assert(/Box height \(in\)/.test(form) && /24 in box × 5/.test(form) && !/Weight \(lb\)/.test(form), form);
  await page.fill('#entryLoad', '16'); await page.fill('#entryReps', '4'); await page.fill('#entryCount', '2'); await page.locator('#entryPanel button', { hasText: 'Save workout entry' }).click(); await page.waitForTimeout(400);
  assert.deepStrictEqual(await page.evaluate((J) => S.setDetails['2026-12-19|' + J], J), Array(2).fill({ load: 0, reps: 4, effort: 7, height: 16 }));
  await page.locator('#entryPanel button', { hasText: 'Done logging' }).click(); await page.waitForTimeout(400);
  assert(await page.locator('.rd-workout').isVisible(), 'back on the Workout tab'); assert.strictEqual(await page.inputValue('#date'), '2026-12-21', 'and back on today');
  assert(await page.evaluate(() => validState(S)));
  assert.strictEqual(await page.evaluate((J) => detailSummary(S.setDetails['2026-12-14|' + J]).volume, J), 0, 'inches are never counted as pounds');

  // Always-bodyweight moves: one tap logs the set, and + still adds weight.
  await page.evaluate(() => { entryMode = ''; }); await old({}); await open('Jump squat', '10');
  assert.strictEqual(await txt('.lq-weight label'), 'Added weight (lb)'); assert.strictEqual(await page.inputValue('#entryLoad'), '0');
  assert(/make every rep a clean one/.test(await txt('.lq-coach')), await txt('.lq-coach'));
  await page.locator('.lq-chips [data-r="10"]').click(); await page.waitForTimeout(850);
  assert.deepStrictEqual((await sets('Jump squat')).map((s) => [s.load, s.reps, s.height]), [[0, 10, null]].map((a) => [a[0], a[1], undefined]));
  assert.deepStrictEqual(await page.evaluate(() => ['Push-up', 'Burpee', 'Plank', 'Calf raise', 'Reverse lunge', 'Barbell bench press', 'Box squat', 'Box jump'].map((n) => liveQuick725.body(n))), [true, true, true, false, false, false, false, false]);
  t.noErrors();
});
