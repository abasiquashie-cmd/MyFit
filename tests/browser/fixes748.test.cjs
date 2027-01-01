// 7.48.0: run days for run goals, short days that take turns, no food in three meals of a day, the first screen after
// setup is the real one, and smaller portions for children.
const { run } = require('./helpers.cjs');

run('fixes748', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a);
  const B = { age: '35', height: '172', weight: '165', sex: 'female', activity: '1.375', goal: 'recomp', goal518: { dir: 'recomp', weeks: 12 }, equipment: 'gym', level680: 'some', days: 3, duration: 45, coach: 16 };
  await t.at('2027-01-13T07:05:00');

  // 1. Runs: a 10K beside muscle, strength or fat loss gets a run day at 3 days, two from 4, and keeps two lifting days.
  await t.user(B);
  const weeks = await ev(() => {
    const run = { dir: 'run', weeks: 12, target: 10, now: 3, unit: 'km', label: 'Run 10 km', startDate: today() }, out = [];
    const set = (dir, days, other) => { S.goal518 = dir === 'run' ? run : { dir, weeks: 12, startDate: today() }; S.otherTargets = other ? [run] : []; S.profile.days = days; delete S.profile.trainDays735; ['goals', 'main', 'second'].forEach((k) => { if (S.train537) delete S.train537[k]; }); save(); render(); };
    for (const dir of ['bulk', 'strong', 'cut', 'recomp']) for (const days of [2, 3, 4, 5]) { set(dir, days, true); const p = c537._t.weekPlan().plan; out.push([dir, days, p.filter((x) => x.main === 'S').length, p.filter((x) => x.runKm).length, c537._t.mixNote()?.text || '', p.filter((x) => x.finAct === 'jog').length]); }
    set('bulk', 4, false); const none = c537._t.weekPlan().plan; out.push(['no run goal', 4, none.filter((x) => x.main === 'S').length, none.filter((x) => x.runKm).length, '', 0]);
    return out;
  });
  for (const [dir, days, lifts, runs, text, fin] of weeks) {
    if (dir === 'no run goal') { assert.deepStrictEqual([lifts, runs], [4, 0], 'no run goal, no change'); continue; }
    assert(lifts >= 2, dir + days + ' lifts ' + lifts); assert(days === 2 ? runs === 0 && fin > 0 : runs >= (days >= 4 ? 2 : 1), JSON.stringify([dir, days, lifts, runs, fin]));
    assert(days === 2 ? /third day would give you a longer run/.test(text) : /Your run goal needs its own days/.test(text), dir + days + ': ' + text);
    if (days > 2 && dir === 'bulk') assert(/build muscle more slowly/.test(text), text);
  }

  // 2. Short days take turns: a 20-minute week covers legs, push, pull and core, in the same time, and each day keeps its list.
  for (const u of [{ equipment: 'none', trainingGear: [], coach: 12 }, { equipment: 'home', trainingGear: ['dumbbells', 'bands'], coach: 24 }, { level680: 'beginner', goal: 'cut', goal518: { dir: 'cut', weeks: 12 }, coach: 20 }]) {
    await t.reset(); await t.user({ ...B, duration: 20, ...u });
    const w = await ev(() => { const A = new Set(), days = []; schedule().forEach((k, i) => { if (!/^(push|pull|lower|upper|full|posterior)$/.test(k)) return; const l = shortday728.on(i, () => exerciseList(k)), again = shortday728.on(i, () => exerciseList(k)); l.forEach((r) => A.add(shortday728.area(r))); days.push({ i, l: l.map((r) => r.split('|')[0]).join(), same: l.join() === again.join(), min: shortday728.on(i, () => fuller539.minutes(k)) }); }); return { areas: [...A], days, today: exerciseList(workout()).length }; });
    for (const a of ['legs', 'push', 'pull', 'core']) assert(w.areas.includes(a), a + ' is missing: ' + JSON.stringify([u, w]));
    assert(w.days.length > 1 && w.days[0].l !== w.days[1].l && w.days.every((d) => d.same && d.min >= 15 && d.min <= 24), JSON.stringify(w.days));
  }
  // Planner lists a later day as it will be on that day, and the plan page shows each one.
  const later = await ev(() => { const i = schedule().map((k, j) => [k, j]).filter(([k, j]) => /full|upper|lower|push|pull|posterior/.test(k)).pop()[1], d = plannerPeriod(today(), 'Week')[i]; return { d, l: shortday728.on(d, () => exerciseList(schedule()[i])).map((r) => r.split('|')[0]) }; });
  await t.at(later.d + 'T07:05:00'); await t.open(); assert.deepStrictEqual(await ev(() => exerciseList(workout()).map((r) => r.split('|')[0])), later.l, 'the same list when the day comes');
  // The one-off 20-minute option in a week of longer workouts keeps that day's main lift.
  await t.reset(); await t.at('2027-01-13T07:05:00'); await t.user({ ...B, coach: 4, level680: 'exp' });
  const one = await ev(() => { const k = schedule().find((x) => /full|upper|lower|push|pull/.test(x)), a = exerciseList(k)[0].split('|')[0]; busy522(true); const b = exerciseList(k).map((r) => r.split('|')[0]); busy522(false); return [a, b]; });
  assert(one[1].includes(one[0]), 'the main lift stays: ' + JSON.stringify(one));

  // 3. No main food in three of a day's meals, and vegetarians get more than yogurt for protein.
  for (const u of [{ diet742: 'vegetarian', coach: 8, activity: '1.5' }, { coach: 0, budget: '80' }]) {
    await t.reset(); await t.user({ ...B, ...u }); await t.tab('Planner'); await page.waitForTimeout(600);
    const f = await ev(() => { const bad = [], sides = new Set(); let p = 0; for (let i = 0; i < 14; i++) { const d = addDays518(today(), i), n = {}; mealTypes.forEach((m) => { const x = planned(d, m); if (!x) return; Object.keys(dayVariety748.kinds(x.r, m)).forEach((k) => { n[k] = (n[k] || 0) + 1; }); recipeItems(x.r, m, true).forEach((q) => { p += q.p * q.g / 100; if (/meatless/.test(q.sideNote || '')) sides.add(q.name); }); }); Object.keys(n).forEach((k) => { if (n[k] > 2) bad.push(d + ' ' + k); }); } return { bad, sides: [...sides], p: Math.round(p / 14 / targets()[1] * 100) }; });
    assert(f.bad.length <= 1, 'one food all day: ' + JSON.stringify(f)); assert(f.p >= 88, 'protein stays up: ' + JSON.stringify(f));
    if (u.diet742) assert(f.sides.length >= 2, 'more than one kind of protein: ' + JSON.stringify(f));
  }

  // 4. The first Today after setup: never the wrong minutes or an empty meal, and "Building your plan" goes by itself.
  await t.reset(); await t.at('2026-12-28T07:05:00'); await t.open();
  await ev((d) => { document.querySelector('.arrival')?.remove(); Object.assign(setup596().draft, d); setupGo596(8); }, { name: 'Sam', diet: '', limitations: '', budget: '', time: '17:00', wake5924: '06:30', bed5924: '22:00', age: '42', height: '180', weight: '215', sex: 'male', activity: '1.375', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, equipment: 'home', trainingGear: ['dumbbells'], level680: 'beginner', days: 3, duration: 40, coach: 16 });
  await page.waitForTimeout(300);
  await ev(() => { window.__seen = []; const ch = new MessageChannel(), f = () => { ch.port2.postMessage(0); requestAnimationFrame(f); }; ch.port1.onmessage = () => { if (document.getElementById('fs748')) { __seen.cover = 1; return; } const a = document.getElementById('app').innerText, m = (a.match(/(\d+) min/) || [])[1]; if (/training/i.test(a) && document.getElementById('rdNext')) __seen.push(m + '|' + (document.getElementById('rdNext').innerText.trim() ? 'meal' : 'empty')); }; requestAnimationFrame(f); });
  await page.locator('.orientation-shell button', { hasText: 'Save and start app tour' }).click();
  for (let i = 0; i < 100 && !(await ev(() => !!document.querySelector('#mt-choice') && !document.getElementById('fs748'))); i++) await page.waitForTimeout(100);
  await page.waitForTimeout(600);
  const seen = await ev(() => ({ all: [...new Set(__seen)], cover: __seen.cover, now: fuller539.minutes() }));
  assert(seen.cover, 'it says the plan is being built'); assert.deepStrictEqual(seen.all, [seen.now + '|meal'], 'one Today, the real one: ' + JSON.stringify(seen));
  // Week 1 says the same minutes as Today.
  await ev(() => { try { stopSecretaryTour(); } catch (e) { } }); await t.open(); await t.tab('Workout'); await page.waitForTimeout(300);
  const wk = await ev(() => [document.getElementById('app').innerText.replace(/\s+/g, ' '), fuller539.minutes()]);
  assert(wk[0].includes('Two sets a move, about ' + wk[1] + ' minutes with the warm-up and stretch.'), wk[1] + ': ' + (wk[0].match(/Week 1.{0,140}/) || [''])[0]);

  // 5. Children: asked only when cooking for two or more, smaller portions, and nothing changes without them.
  await t.reset(); await t.open(); await ev(() => { document.querySelector('.arrival')?.remove(); setup596().step = 4; render(); }); await page.waitForTimeout(300);
  assert.strictEqual(await page.locator('.fits743 [data-c]').count(), 0, 'not asked for one person');
  await page.locator('[data-ff=like] > summary').click(); await page.locator('[data-ff=cost] > summary').click();
  await page.locator('.fits743 [data-n="4"]').click(); assert.deepStrictEqual(await page.locator('.fits743 [data-c]').allInnerTexts(), ['None', '1', '2', '3']);
  await page.locator('.fits743 [data-c="3"]').click(); await page.locator('.fits743 [data-n="3"]').click();
  assert.deepStrictEqual(await ev(() => [setup596().draft.household743, setup596().draft.kids748]), [3, 2], 'at least one adult');
  await page.locator('.fits743 [data-k="rice"]').click(); await ev(() => render()); await page.waitForTimeout(200);
  assert.deepStrictEqual(await page.locator('.fits743 .fit-chip.picked').allInnerTexts(), ['Rice', '3 people', '2'], 'the answers still show when they come back to the step');
  await t.reset(); await t.user({ ...B, sex: 'male', weight: '200', height: '183', household743: 4, kids748: 2 });
  const bag = await ev(() => {
    const ds = realistic747.nextWeek(), sum = () => Object.values(shoppingBag(ds)).reduce((a, x) => a + x, 0), o = {}, T = targets()[0];
    o.saved = [S.prep.household743, S.prep.kids748]; o.want = 2 + 2 * Math.min(1, 1600 / T); o.portions = fits743.portions(); o.kids = sum();
    const as = (h, k) => { S.prep.household743 = h; if (k == null) delete S.prep.kids748; else S.prep.kids748 = k; return sum(); };
    o.four = as(4); o.fourNone = as(4, 0); o.one = as(1); o.oneKid = as(1, 2); o.folk = (as(4, 2), fits743.folk()); return o;
  });
  assert.deepStrictEqual(bag.saved, [4, 2]); assert(Math.abs(bag.portions - bag.want) < 1e-9 && bag.portions < 4, JSON.stringify(bag));
  assert(bag.kids < bag.four * .95 && bag.kids > bag.four * .7, 'less food for the children: ' + JSON.stringify(bag));
  assert(bag.four === bag.fourNone && bag.one === bag.oneKid, 'nothing changes without children'); assert.strictEqual(bag.folk, '4 people, 2 of them children');
  // Someone who set four people before this was asked: one tap on the grocery list.
  await ev(() => { delete S.prep.kids748; save(); }); await t.open(); await t.tab('Planner'); await ev(() => openPlannerSection517('Groceries')); await page.waitForTimeout(500);
  await page.locator('.fit-ask').first().click(); await page.locator('#sheet517 [data-c="2"]').click(); await page.waitForTimeout(1800);
  assert.deepStrictEqual(await ev(() => [S.prep.household743, S.prep.kids748]), [4, 2]); await t.tab('Planner'); await ev(() => openPlannerSection517('Groceries')); await page.waitForTimeout(500);
  assert(/smaller portions for 2 children/.test(await t.text()) && !(await page.locator('.fit-ask').count()), 'the list says so, and does not ask again');
});
