// 7.37.0 The measure fits the move: a sled goes by metres, and on an assisted machine less help is progress.
const { run } = require('./helpers.cjs');

run('sledhelp', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(6000);
  await t.at('2026-12-21T17:30:00');
  await t.user({ coach: 16 });
  const SL = 'Sled push', AP = 'Assisted pull-up';
  const txt = (q) => page.evaluate((q) => (document.querySelector(q) || { innerText: '' }).innerText.replace(/\s+/g, ' ').trim(), q);
  const val = (q) => page.inputValue(q);
  const sets = (n) => page.evaluate((n) => S.setDetails[today() + '|' + n] || [], n);
  const old = (n, days) => page.evaluate(([n, days]) => { S.setDetails = {}; S.work = {}; S.detailUnified = {}; S.warmup693 = {}; S.recovery = {}; Object.entries(days).forEach(([d, a]) => { S.setDetails[d + '|' + n] = a; }); save(); }, [n, days]);
  const sled = (load, dist = 20, x = {}) => Array.from({ length: 3 }, () => ({ load, reps: 1, dist, effort: 7, aim: 7, auto: 1, ...x }));
  const help = (assist, reps = 8, x = {}) => Array.from({ length: 3 }, () => ({ load: 0, reps, assist, effort: 7, aim: 7, auto: 1, ...x }));
  const chip = async (r) => { await page.locator(`.lq-chips [data-r="${r}"]`).click(); await page.waitForTimeout(850); };
  const open = async (n, reps) => {
    await page.evaluate(([n, reps]) => {
      window.__plan = window.__plan || livePlan; livePlan = window.livePlan = () => [[n, '3', reps], ...__plan().slice(1)];
      entryMode = ''; tab = 'Workout'; render(); entryStart('live'); tab = 'Home'; render();
    }, [n, reps]);
    await page.waitForTimeout(400);
    await page.evaluate(() => { const b = document.querySelector('#sheet517 .go'); if (b) b.click(); }); await page.waitForTimeout(700);
    const sk = page.locator('#sheet517 button:visible', { hasText: 'Skip warm-up' }); if (await sk.count()) await sk.first().click();
    await page.evaluate((n) => { entryExercise = n; render(); }, n); await page.waitForTimeout(500);
  };

  // Which names count, and which don't
  assert.deepStrictEqual(await page.evaluate(() => ['Sled push', 'Sled pull', 'Prowler push', 'Assisted pull-up', 'Assisted chin-up', 'Assisted dip', 'Box jump', 'Hack squat (sled)', 'Sled leg press', 'Band-assisted pull-up', 'Pull-up', 'Push-up', 'Leg press'].map((n) => measure737.kind(n))),
    ['sled', 'sled', 'sled', 'help', 'help', 'help', 'box', '', '', '', '', '', '']);

  /* ---------- the sled ---------- */
  await old(SL, {}); await open(SL, '20 m');
  assert.strictEqual(await txt('.lq-weight label'), 'Sled weight (lb)');
  assert.strictEqual(await txt('.lq-ask'), 'Tap how far you went goal 20 m');
  assert.deepStrictEqual(await page.locator('.lq-chips button').allInnerTexts(), ['10 m', '15 m', '20 m', '30 m', '40 m', 'Other']);
  assert(!/\breps\b/i.test(await txt('#entryPanel .wo-live')), await txt('#entryPanel .wo-live'));
  await page.locator('.lq-chips [data-r="20"]').click(); await page.waitForTimeout(200);
  assert(/weight on the sled first. Use 0 for an empty sled/.test(await txt('.lq-msg')), await txt('.lq-msg')); assert.strictEqual((await sets(SL)).length, 0);
  await page.locator('.lq-step').last().click(); await page.locator('.lq-step').last().click(); assert.strictEqual(await val('#entryLoad'), '20');
  assert.strictEqual(await txt('.lq-all'), 'All 3 done 20 lb × 20 m');
  await chip(20);
  assert.deepStrictEqual(await sets(SL), [{ load: 20, reps: 1, effort: 7, aim: 7, auto: 1, dist: 20 }]);
  assert(/20 lb × 20 m/.test(await txt('.lq-lines')), await txt('.lq-lines'));
  assert.strictEqual(await txt('.lq-chips .on'), '20 m', 'the distance stays for the next set');
  await page.locator('.lq-felt button', { hasText: 'Harder' }).click(); await page.waitForTimeout(150);
  assert(/Take 10 lb off if you need to/.test(await txt('.lq-coach')), await txt('.lq-coach'));
  await page.locator('.lq-feel [data-undo]').first().click(); await page.waitForTimeout(400); assert.strictEqual((await sets(SL)).length, 0);
  // an empty sled is a real set, and stays empty for the next one
  await page.fill('#entryLoad', '0'); await page.waitForTimeout(100); await chip(15);
  assert.deepStrictEqual((await sets(SL)).map((s) => [s.load, s.dist]), [[0, 15]]); assert(/Empty sled × 15 m/.test(await txt('.lq-lines'))); assert.strictEqual(await val('#entryLoad'), '0');
  assert.strictEqual((await sets(SL))[0].effort, 9, 'stopping short of the distance counts as hard');

  // Next time: more weight over the same distance, never a longer one
  await old(SL, { '2026-12-14': sled(90) }); await open(SL, '20 m');
  assert.strictEqual(await val('#entryLoad'), '100'); assert.strictEqual(await val('#entryReps'), '20'); assert.strictEqual(await txt('.lq-chips .on'), '20 m');
  assert(/covered 20 m on every set last time\. Add 10 lb\./.test(await txt('.lq-coach')), await txt('.lq-coach'));
  assert(/90 × 20 m/.test(await txt('.lq-last')) && /100 lb × 20 m/.test(await txt('.t560')), await txt('.lq-last'));
  await page.evaluate(() => { document.querySelector('.lq-warm').open = true; }); await page.locator('.lq-warm button.wu693').first().click(); await page.waitForTimeout(200);
  assert.deepStrictEqual(await page.evaluate((n) => S.warmup693[today() + '|' + n], SL), [{ load: 50, reps: 1, dist: 20 }]);
  assert(/50 lb × 20 m/.test(await txt('.lq-warm button.on')), await txt('.lq-warm button.on'));
  await page.locator('.lq-all').click(); await page.waitForTimeout(600);
  assert.deepStrictEqual((await sets(SL)).map((s) => [s.load, s.dist, s.reps]), Array(3).fill([100, 20, 1]));
  assert(/New best: 100 lb × 20 m ?Heaviest sled push/.test(await txt('.pr560')), await txt('.pr560'));
  assert.strictEqual(await page.evaluate((n) => detailSummary(S.setDetails[today() + '|' + n]).volume, SL), 300, 'metres are not counted as reps');

  /* ---------- the assisted machine ---------- */
  await old(AP, {}); await open(AP, '8');
  assert.strictEqual(await txt('.lq-weight label'), 'Machine help (lb)');
  assert(/start with plenty of help/.test(await txt('.lq-coach')), await txt('.lq-coach'));
  await page.locator('.lq-chips [data-r="8"]').click(); await page.waitForTimeout(200);
  assert(/weight set on the machine first. Use 0 for no help/.test(await txt('.lq-msg')), await txt('.lq-msg'));
  await page.fill('#entryLoad', '80'); await page.waitForTimeout(100); await chip(8);
  assert.deepStrictEqual(await sets(AP), [{ load: 0, reps: 8, effort: 7, aim: 7, auto: 1, assist: 80 }]);
  assert(/80 lb of help × 8/.test(await txt('.lq-lines')), await txt('.lq-lines')); assert.strictEqual(await val('#entryLoad'), '80');
  await page.locator('.lq-felt button', { hasText: 'Harder' }).click(); await page.waitForTimeout(150);
  assert(/Add 10 lb of help if you need it/.test(await txt('.lq-coach')), await txt('.lq-coach'));
  await page.locator('.lq-step').first().click(); assert.strictEqual(await val('#entryLoad'), '75');
  assert.deepStrictEqual(await page.locator('.lq-step').evaluateAll((l) => l.map((b) => b.getAttribute('aria-label'))), ['Less help', 'More help']);

  // Next time: less help, not more weight. The warm-up has more help than the work sets.
  await old(AP, { '2026-12-14': help(60) }); await open(AP, '8');
  assert.strictEqual(await val('#entryLoad'), '50'); assert.strictEqual(await txt('.lq-chips .on'), '8');
  assert(/Every set hit 8 last time\. Try 10 lb less help\./.test(await txt('.lq-coach')), await txt('.lq-coach'));
  assert(/60 lb help × 8/.test(await txt('.lq-last')) && /50 lb of help × 8/.test(await txt('.t560')), await txt('.lq-last'));
  await page.evaluate(() => { document.querySelector('.lq-warm').open = true; }); assert(/80 lb of help × 5/.test(await txt('.lq-warm button.wu693')), await txt('.lq-warm'));
  await page.locator('.lq-warm button.wu693').first().click(); await page.waitForTimeout(200);
  assert.deepStrictEqual(await page.evaluate((n) => S.warmup693[today() + '|' + n], AP), [{ load: 0, reps: 5, assist: 80 }]);
  await chip(8);
  assert(/New best: 50 lb of help × 8 ?Least help/.test(await txt('.pr560')), await txt('.pr560'));
  assert(/10 lb less help/.test(await txt('.lq-lines')), await txt('.lq-lines'));
  await page.fill('#entryLoad', '70'); await page.waitForTimeout(100); await chip(8); assert(/More help/.test(await txt('.lq-lines')), await txt('.lq-lines'));

  /* ---------- the rules ---------- */
  const T = (n, days, rec = 'baseline') => page.evaluate(([n, days, rec]) => { S.setDetails = {}; Object.entries(days).forEach(([d, a]) => { S.setDetails[d + '|' + n] = a; }); const x = lasttime555._t, r = /Sled/.test(n) ? { lo: 20, hi: 20 } : { lo: 8, hi: 8 }; const t = x.target(n, x.lastSession(n, today()), r, rec); return [t.kind, t.load, t.reps]; }, [n, days, rec]);
  const D = '2026-12-14';
  assert.deepStrictEqual(await T(AP, { [D]: help(60) }), ['up', 50, '8']);
  assert.deepStrictEqual(await T(AP, { [D]: help(30) }), ['up', 25, '8']);
  assert.deepStrictEqual(await T(AP, { [D]: help(60, 6) }), ['more', 60, '8']);
  assert.deepStrictEqual(await T(AP, { [D]: help(60, 8, { effort: 9 }) }), ['hold', 60, '8']);
  assert.deepStrictEqual(await T(AP, { [D]: help(60) }, 'recover'), ['hold', 70, '8'], 'a recovery day means more help, never less');
  assert.deepStrictEqual(await T(AP, { [D]: help(5) }), ['up', 0, '8']);
  assert.deepStrictEqual(await T(AP, { [D]: help(0) }), ['hold', 0, '8']);
  assert.deepStrictEqual(await T(SL, { [D]: sled(0) }), ['up', 10, '20']);
  assert.deepStrictEqual(await T(SL, { [D]: sled(90, 15) }), ['more', 90, '20']);
  assert.deepStrictEqual(await T(SL, { [D]: sled(90) }, 'recover'), ['hold', 70, '20']);
  // Sets logged before this version: the number was metres on a sled, and help on the machine. What's stored doesn't change.
  const was = Array(3).fill({ load: 60, reps: 8, effort: 7 }), far = Array(3).fill({ load: 90, reps: 20, effort: 7 });
  assert.deepStrictEqual(await T(AP, { [D]: was }), ['up', 50, '8']); assert.deepStrictEqual(await T(SL, { [D]: far }), ['up', 100, '20']);
  assert.deepStrictEqual(await page.evaluate(([n, d]) => S.setDetails[d + '|' + n], [SL, D]), far);
  assert.deepStrictEqual(await page.evaluate(([n, d]) => { S.setDetails = { [d + '|' + n]: [{ load: 60, reps: 8, effort: 7 }] }; S.work = {}; const r = workoutHistory(S).find((x) => x.name === n); return [r.a[0].load, r.a[0].assist, S.setDetails[d + '|' + n][0].load, strengthProgress(workoutHistory(S)).length]; }, [AP, D]), [0, 60, 60, 0], 'help is never counted as strength');

  /* ---------- recap, wins, voice, report ---------- */
  const recap = async (n, reps, a, b) => { await old(n, { [D]: a, '2026-12-21': b }); await page.evaluate(([n, reps]) => { finishedWorkout = { date: today(), session: 'full', plan: [[n, '3', reps]], extras: [] }; entryMode = ''; tab = 'WorkoutRecap'; render(); }, [n, reps]); await page.waitForTimeout(500); return txt('.rc560'); };
  let r = await recap(AP, '8', help(60), help(50)); assert(/You beat last time on 1 of 1.*50 lb of help × 8, 8, 8 .{0,3}Best.*go down to 40 lb of help/.test(r), r);
  r = await recap(AP, '8', help(50), help(60)); assert(/beat last time on 0 of 1.*60 lb of help × 8, 8, 8 More help/.test(r), r);
  r = await recap(SL, '20 m', sled(90), sled(100)); assert(/100 lb × 20, 20, 20 m .{0,3}Best.*go up to 110 lb/.test(r), r);
  const table = async (n, a, b) => { await old(n, { '2026-12-07': a, [D]: b }); return page.evaluate(() => { const l = workoutLogPanel(), d = document.createElement('div'); d.innerHTML = l; return d.textContent.replace(/\s+/g, ' '); }); };
  r = await table(AP, help(60), help(50)); assert(/24 reps · least help 50 lb/.test(r) && /Set 1: 50 lb of help × 8 reps/.test(r) && !/Volume: /.test(r), r);
  r = await table(SL, sled(90), sled(100)); assert(/60 m · heaviest recorded load 100 lb/.test(r) && /Set 1: 100 lb × 20 m · effort/.test(r), r);

  /* ---------- logging a past workout ---------- */
  await old(SL, { [D]: sled(90) }); await page.evaluate(([n, m]) => { S.setDetails['2026-12-14|' + m] = [{ load: 0, reps: 8, assist: 60, effort: 7 }]; save(); entryMode = ''; tab = 'Workout'; render(); }, [SL, AP]);
  await page.locator('#app summary', { hasText: /^More/ }).first().click(); await page.locator('#app button', { hasText: 'Log a past workout' }).first().click(); await page.waitForTimeout(500);
  await page.locator('#date').fill('2026-12-19'); await page.waitForTimeout(400);
  await page.locator('#entryPanel select').first().selectOption(SL); await page.waitForTimeout(400);
  let f = await txt('#entryPanel'); assert(/90 lb × 20 m/.test(f) && /Weight on the sled \(lb\)/.test(f) && /Distance \(m\)/.test(f) && !/volume/.test(f), f);
  await page.fill('#entryLoad', '80'); await page.fill('#entryReps', '30'); await page.locator('#entryPanel button', { hasText: 'Save workout entry' }).click(); await page.waitForTimeout(400);
  assert.deepStrictEqual(await page.evaluate((n) => S.setDetails['2026-12-19|' + n], SL), [{ load: 80, reps: 1, effort: 7, dist: 30 }]);
  await page.locator('#entryPanel select').first().selectOption(AP); await page.waitForTimeout(400);
  f = await txt('#entryPanel'); assert(/60 lb of help × 8/.test(f) && /Machine help \(lb\)/.test(f), f);
  await page.fill('#entryLoad', '55'); await page.fill('#entryReps', '8'); await page.locator('#entryPanel button', { hasText: 'Save workout entry' }).click(); await page.waitForTimeout(400);
  assert.deepStrictEqual(await page.evaluate((n) => S.setDetails['2026-12-19|' + n], AP), [{ load: 0, reps: 8, effort: 7, assist: 55 }]);
  assert(await page.evaluate(() => validState(S)));
  t.noErrors();
});
