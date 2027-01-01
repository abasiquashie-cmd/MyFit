// 7.62.0 The workout screen: everything for a set without scrolling, last time under every set, a big rest clock, one tap to take the
// coach's weight, and Swap at any point with the sets already done kept.
const { run } = require('./helpers.cjs');
run('workoutscreen', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n), txt = (s) => ev((s) => (document.querySelector('#entryPanel ' + s) || { innerText: '' }).innerText.replace(/\s+/g, ' ').trim(), s);
  const begin = async (at = '2026-12-31T17:00:00', o = {}) => {
    await t.at(at); await ev((o) => {
      S.work = {}; S.setDetails = {}; S.recovery = {}; S.checkin518 = {}; delete S.split762; delete S.workoutSwaps; S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; writeProfilePreference('myfit-tour', 'done'); entryMode = ''; entryExercise = ''; restUntil = 0; const d = addDays518(today(), -7);
      if (!o.fresh) exerciseList(workout()).forEach((r) => { const [n, s, q] = r.split('|'); if (/sec|min/.test(q)) return; const hi = +(q.match(/(\d+)\D*$/) || [])[1]; S.work[d + '|' + n] = { sets: +s }; S.setDetails[d + '|' + n] = Array.from({ length: +s }, (_, i) => ({ load: 100, reps: hi - (i === 1 ? 1 : 0), effort: 7 })); }); save();
    }, o); await t.tab('Home'); await ev(() => redesign596.homeStart()); await t.pastWarm(); await wait(300);
  };
  const tap = async (r) => { await page.locator('.lq-chips button', { hasText: new RegExp('^' + r + '$') }).click(); await wait(800); };
  const room = () => ev(() => { const b = document.querySelector('.lq-bar').getBoundingClientRect().top, c = [...document.querySelectorAll('.lq-chips button')].filter((x) => x.getBoundingClientRect().height); return { fits: !!c.length && c.every((x) => { const r = x.getBoundingClientRect(); return r.bottom <= b && r.top > 0 && r.height >= 44 && r.width >= 44; }) && scrollY === 0, wide: document.documentElement.scrollWidth > innerWidth }; });
  const ok = async (what) => { const r = await room(); assert(r.fits && !r.wide, what + ': the reps show without scrolling ' + JSON.stringify(r)); };

  /* ---------- a phone as people hold it, and a small one ---------- */
  await page.setViewportSize({ width: 412, height: 830 }); await t.at('2026-12-31T17:00:00'); await t.user({ coach: 16 }); await begin();
  const first = await ev(() => entryExercise), plan = await ev(() => livePlan()), n = +plan[0][1]; await ok('set 1');
  const sets = await page.locator('.lq-sets > *').allInnerTexts(); assert.strictEqual(sets.length, n); assert(sets.every((s, i) => /100(\u00d7| lb\u00d7)/.test(s.replace(/\s/g, '')) && (i !== 1 || !s.includes(sets[0].split('\n')[1]))), 'last time, set by set: ' + sets);
  assert(/Small numbers: last time/.test(await txt('.lq-key')));
  const goal = +(await txt('.lq-chips .on')); await tap(goal); await ok('resting');
  assert(/^\d:\d\d \+30 s$/.test(await txt('.lq-clock')), await txt('.lq-clock')); assert((await page.locator('.lq-sets > *').nth(0).innerText()).includes('100'), 'and last time stays after a set');
  const left = await ev(() => restUntil - Date.now()); await page.locator('.lq-clock button').click(); assert.strictEqual(await ev(() => restUntil - Date.now()), left + 30000); assert((await ev(() => parseFloat(document.querySelector('.lq-clock i').style.width))) > 95);
  /* the coach's weight, one tap: missing the goal by a lot drops more */
  await page.locator('.lq-skip').click(); await wait(200); assert(!(await page.locator('.lq-clock').isVisible())); const w = +(await page.inputValue('#entryLoad')), lo = await ev(() => +livePlan()[0][2].match(/\d+/)[0]);
  await page.locator('.lq-other').click(); await page.locator('#entryReps').fill(String(Math.max(1, lo - 4))); await page.locator('.wo-log').click(); await wait(900); await page.locator('[data-feel="1"]').click(); await wait(150);
  const use = +(await txt('.lq-use')).match(/[\d.]+/)[0]; assert(use < w - 5 && use >= w * .85, 'about a tenth: ' + use + ' from ' + w); await page.locator('.lq-use').click(); assert.strictEqual(+(await page.inputValue('#entryLoad')), use); const said = await txt('.lq-coach'); assert(/lighter now/.test(said) && !/Drop/.test(said), said); await ok('after the change');

  /* ---------- swap with sets done ---------- */
  await page.locator('.lq-bar button', { hasText: 'Swap' }).click(); await wait(200); let s = await page.locator('#sheet517').innerText(); assert(/Your 2 sets are kept/.test(s) && /Do it later/.test(s), s);
  const opt = await page.locator('.ms762 [data-to] b').allInnerTexts(); assert(opt.length >= 2 && new Set(opt).size === opt.length && !opt.some((x) => plan.some((r) => r[0] === x)), opt.join()); const total = await ev(() => livePlan().reduce((a, r) => a + +r[1], 0));
  await page.locator('.ms762 [data-to]').first().click(); await wait(500); assert.strictEqual(await ev(() => entryExercise), opt[0]);
  let p = await ev(() => livePlan()); assert.deepStrictEqual([p[0].slice(0, 2), p[1].slice(0, 2)], [[first, '2'], [opt[0], String(n - 2)]]); assert.strictEqual(p.reduce((a, r) => a + +r[1], 0), total, 'the same number of sets');
  assert.strictEqual(await ev((f) => S.setDetails[today() + '|' + f].length, first), 2, 'the two sets are still there'); assert.strictEqual(await ev(() => trainingStatus(S, today(), exerciseList(workout())).target), await ev(() => livePlan().filter((r) => !/sec|min/.test(r[2])).reduce((a, r) => a + +r[1], 0)));
  /* closed and opened again: the same place */
  await t.open(); await wait(900); assert.strictEqual(await ev(() => entryExercise), opt[0], 'back in the swapped exercise'); assert.deepStrictEqual(await ev(() => livePlan().slice(0, 2).map((r) => r[1])), ['2', String(n - 2)]);
  /* and back */
  await ev(() => midSwap762.open()); await page.locator('.ms762 [data-to]', { hasText: 'Back to the plan' }).click(); await wait(400); assert.strictEqual(await ev(() => entryExercise), first); assert.strictEqual(await ev(() => +livePlan()[0][1]), n); assert(!(await ev(() => S.split762 && Object.keys(S.split762).length)));
  /* later: on to the next, and this one comes back at the end */
  await ev(() => midSwap762.open()); await page.locator('[data-later]').click(); await wait(400); assert.strictEqual(await ev(() => entryExercise), plan[1][0]); assert.strictEqual(await ev((f) => loggedSetCount(S, today() + '|' + f), first), 2);

  /* ---------- before the first set: every strength exercise of every coach has a way out, in their own gym and within their limits ---------- */
  const none = await ev(() => { const bad = [], c = coachPrefs(), st0 = c.style, lp = livePlan; c.auto = false; const names = new Set(); for (let st = 0; st < 7; st++) { c.style = st; for (const k of ['push', 'pull', 'lower', 'upper', 'full', 'posterior']) exerciseList(k).forEach((r) => { if (!/sec|min/.test(r.split('|')[2])) names.add(r.split('|')[0]); }); } c.style = st0; const gear = trainingEquipment().gear, rs = effectiveGymRestrictions(trainingEquipment());
    for (const x of names) { window.livePlan = livePlan = () => [[x, '4', '8\u201312']]; entryExercise = x; const o = midSwap762.options(x); if (!o.length || o.some((y) => y.name === x || !gymAllows(y.name, rs) || (y.gear && !y.gear.split('+').every((g) => gear.includes(g))))) bad.push(x + ': ' + o.map((y) => y.name)); } window.livePlan = livePlan = lp; return bad; }); assert.deepStrictEqual(none, []);
  await begin(); await page.locator('.lq-bar button', { hasText: 'Swap' }).click(); await wait(200); const o0 = await page.locator('.ms762 [data-to] b').first().innerText(); await page.locator('.ms762 [data-to]').first().click(); await wait(400); assert.deepStrictEqual(await ev(() => [entryExercise, livePlan()[0][0], livePlan().length]), [o0, o0, plan.length], 'swapped for today');

  /* ---------- past midnight, and the app killed without a chance to save: still the same workout on the same day ---------- */
  await begin('2026-12-31T23:50:00'); const d0 = await ev(() => today()), x0 = await ev(() => JSON.stringify(livePlan())), e0 = await ev(() => entryExercise), cnt = () => ev(([d, f]) => (S.setDetails[d + '|' + f] || []).length, [d0, e0]);
  await tap(+(await txt('.lq-chips .on'))); await t.at('2027-01-01T00:05:00'); await wait(300); await ev(() => render()); await tap(+(await txt('.lq-chips .on')));
  assert.strictEqual(await ev(() => today()), d0); assert.strictEqual(await ev(() => JSON.stringify(livePlan())), x0, 'the plan stays'); assert.strictEqual(await cnt(), 2, 'both sets on the day it started');
  await ev(() => { addEventListener('pagehide', (e) => e.stopImmediatePropagation(), true); Storage.prototype.setItem = function () { }; }); await t.at('2027-01-01T00:12:00'); await t.open(); await wait(900);
  assert.deepStrictEqual(await ev(() => [entryMode, today(), entryExercise]), ['live', d0, e0]); assert.strictEqual(await cnt(), 2);
  await ev(() => { entryMode = ''; render(); }); assert.strictEqual(await ev(() => today()), await ev(() => dateKey(new Date())), 'closed: the new day');

  /* ---------- small phones, and every look ---------- */
  for (const [W, H] of [[360, 640], [375, 667], [390, 844], [412, 915]]) { await page.setViewportSize({ width: W, height: H }); await begin(); await ok(W + 'x' + H + ' set 1'); await tap(+(await txt('.lq-chips .on'))); await ok(W + 'x' + H + ' resting'); }
  await page.setViewportSize({ width: 412, height: 830 }); await begin(); await tap(goal); const ids = await ev(() => skins738.list.map((x) => x.id)), bad = []; assert(ids.length >= 34);
  for (const id of ids) { await ev((id) => { looks738.pick(id); tab = 'Home'; render(); scrollTo(0, 0); }, id); await wait(120); const r = await room(); if (!r.fits || r.wide) bad.push(id + JSON.stringify(r)); } assert.deepStrictEqual(bad, []);
});
