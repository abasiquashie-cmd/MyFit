// 7.54.1 Quicker: one draw on opening, remembered answers that always match fresh ones, and the same meals on every page.
const { run } = require('./helpers.cjs');
run('quicker754', async (t) => {
  const { page, assert } = t;
  /* the last file notes each draw while the app opens */
  await page.route('**/quicker754.js*', async (r) => { const x = await r.fetch(); r.fulfill({ response: x, body: '{ const r0 = render; window.__draws = 0; window.render = render = function () { if (document.readyState === "loading") __draws++; return r0.apply(this, arguments); }; }\n' + await x.text() }); });
  await page.addInitScript(() => {
    window.__bad = []; window.__compared = 0; const flat = (x) => JSON.stringify(x, (k, v) => typeof v === 'function' ? 0 : v);
    window.check754 = (name, key, kept, fresh) => { __compared++; if (flat(kept) !== flat(fresh)) __bad.push(name + ' ' + key + ': kept ' + flat(kept).slice(0, 160) + ', fresh ' + flat(fresh).slice(0, 160)); };
  });
  const go = (i) => page.evaluate((i) => document.querySelectorAll('#nav button')[i].click(), i);
  const week = () => page.evaluate(() => { const o = {}, m = plannerPeriod(today(), 'Week')[0]; for (let d = 0; d < 7; d++) { const x = new Date(m + 'T12:00:00'); x.setDate(x.getDate() + d); const k = dateKey(x); ['Breakfast', 'Lunch', 'Snack', 'Dinner'].forEach((s) => { const p = planned(k, s); o[k + ' ' + s] = p && p.r ? p.r[1] : ''; }); } return o; });

  for (const [at, who] of [['2026-12-28T10:00:00', { coach: 13, sex: 'male', days: 5, equipment: 'home', age: '19' }], ['2026-12-30T18:20:00', { coach: 26, days: 2, goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, equipment: 'home', age: '47', diet: 'Low carb', duration: 20 }], ['2026-12-28T10:00:00', { coach: 1, sex: 'male', days: 2, equipment: 'gym', age: '19', duration: 20 }]]) {
    if (page.url() !== 'about:blank') await t.reset();
    await t.at(at); await t.user(who);
    assert.strictEqual(await page.evaluate(() => __draws), 1, 'one draw while the app opens');
    /* the coach a new user starts with isn't noted before setup is done, so their own choice isn't taken for a switch */
    assert.strictEqual(await page.evaluate(() => (S.coachfood790 || {}).replanned || ''), '', 'the first week is not planned a second time');
    /* the gear sits where it always did */
    await page.waitForFunction(() => document.querySelector('header > #ask517'), null, { timeout: 8000 }); // the coach's button moves in with the next frame, later on a busy computer
    const head = await page.evaluate(() => [...document.querySelectorAll('header [id]')].map((e) => e.id).filter((i) => /set711|ask517|activeProfileButton/.test(i)));
    assert.deepStrictEqual(head, ['set711', 'ask517', 'activeProfileButton'], 'gear, coach, profile in the header');
    /* warm-up sets for lifts never done before are in the time shown (they counted as 0 when the app asked before it had loaded) */
    if (who.equipment === 'gym') { const warm = await page.evaluate(() => { const k = schedule().find((d) => !/rest|mobility|cardio/.test(d)); return warmstep754.minutes(exerciseList(k)); });
    assert(warm > 1, 'warm-up sets take time: ' + warm); }
    /* This week's meals are the same whichever page is open. Groceries used to shop for other meals than Today showed. */
    /* soon after setup the app swaps a dish it planned twice for one day, once: wait for that */
    await page.waitForFunction(() => S.tidy5929, null, { timeout: 5000 }).catch(() => {}); await page.evaluate(() => render());
    const first = await week();
    for (const i of [4, 3, 1]) { await go(i); await page.waitForTimeout(120); assert.deepStrictEqual(await week(), first, 'tab ' + i); }
    await go(4); await page.waitForTimeout(120);
    assert(await page.evaluate(() => { const b = [...document.querySelectorAll('#app button')].find((x) => x.textContent.trim() === 'Groceries' && x.getClientRects().length); if (b) b.click(); return !!b; }), 'a way to Groceries');
    await page.waitForTimeout(250); assert.deepStrictEqual(await week(), first, 'on Groceries');
    const inside = await page.evaluate(() => { S.probe754 = 1; foodHabits7100.clear(); const w0 = plannerPeriod(today(), 'Week')[0], days = [0, 1, 2, 3, 4, 5, 6].map((n) => { const x = new Date(w0 + 'T12:00:00'); x.setDate(x.getDate() + n); return dateKey(x); }); shoppingBag(days); return 1; });
    assert(inside); assert.deepStrictEqual(await week(), first, 'when the grocery list is the first to ask');
    await page.evaluate(() => { S.probe754 = 2; save(); render(); }); await page.waitForTimeout(100);
    assert.deepStrictEqual(await week(), first, 'after something is saved on Groceries');
    await go(0); await page.waitForTimeout(120); assert.deepStrictEqual(await week(), first, 'back on Today');

    /* Every remembered answer is worked out again and compared, while things change. */
    const change = async (what, f) => { await page.evaluate(f); for (const i of [2, 4, 0]) { await go(i); await page.waitForTimeout(90); } assert.deepStrictEqual(await page.evaluate(() => __bad.splice(0).slice(0, 3)), [], what); };
    await change('a budget', () => { S.prep = Object.assign({}, S.prep, { budget: '95' }); save(); render(); });
    await change('nothing changed', () => render());
    await change('a shorter session', () => { S.profile.sessionMinutes516 = 20; save(); render(); });
    await change('a longer session', () => { S.profile.sessionMinutes516 = 75; save(); render(); });
    await change('another coach', () => { S.profile.coach = (S.profile.coach + 7) % 28; save(); render(); });
    await change('changed without a save', () => { S.profile.sessionMinutes516 = 45; render(); });
    await change('a meal picked by hand', () => { S.manualPlan = S.manualPlan || {}; S.manualPlan[today() + '|Dinner'] = 3; save(); render(); });
    /* a changed answer in someone's hands doesn't change the remembered one */
    assert(await page.evaluate(() => { const k = schedule().find((d) => d !== 'rest'), a = exerciseList(k), n = a.length; a.length = 0; a.push('x'); return exerciseList(k).length === n; }), 'answers are copies');
  }
  assert(await page.evaluate(() => __compared) > 20, 'answers were compared');

  /* The last file didn't come: the app still opens. */
  await page.unroute('**/quicker754.js*'); await page.route('**/quicker754.js*', (r) => r.abort());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelectorAll('#nav button').length === 6 && document.querySelector('#app').innerText.trim().length > 200, null, { timeout: 6000 }).catch(() => assert.fail('nothing on the screen without the last file'));
  await t.noErrors();
  /* With a budget: the planner tries meals out and prices them in the middle of a draw, before anything is saved. Remembered answers
     gave it the old price, so the week it settled on was not the week it had checked ($98 checked, $81 or $103 shown). */
  await page.unrouteAll({ behavior: 'ignoreErrors' }); await t.at('2026-12-21T08:00:00'); await t.reset(); await t.user({ budget: '100' });
  for (const b of [100, 95, 110]) {
    const r = await page.evaluate((b) => { S.prep = Object.assign({}, S.prep, { budget: b }); save(); render(); render(); const w = plannerPeriod(today(), 'Week'), l = listTotal517(w, myStore517()); return [S.fit682[w[0]].after, l.used || l.left]; }, b);
    assert(Math.abs(r[0] - r[1]) < 2.5 && r[1] <= b + 0.5, 'a $' + b + ' week: checked at $' + r[0] + ', the list shows $' + r[1]);
  }
});
