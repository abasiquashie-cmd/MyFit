// 7.34.0 "What's in your kitchen?" in setup, the first list, this week's list and the coach's plan (kitchen.js, basket.js).
const { run } = require('./helpers.cjs'); const assert = require('assert');
const SHOT = process.env.SHOTS || '';
const DRAFT = { coach: 16, goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, name: 'Sam', age: '32', height: '178', weight: '185', sex: 'female', activity: '1.5', days: 4, time: '17:00', duration: 60, equipment: 'gym', budget: '100', diet: '', limitations: '', level680: 'adv', wake5924: '06:45', bed5924: '22:00' };
run('kitchen', async t => {
  const { page } = t; page.setDefaultTimeout(9000); const shot = n => SHOT ? page.screenshot({ path: SHOT + n + '.png' }) : null;
  const ev = (f, a) => page.evaluate(f, a), chip = n => page.locator('.kt-chip', { hasText: n }).first(), tabs = n => page.locator('.kt-tabs button', { hasText: n });
  const plan = n => ev(n => { const o = []; for (let i = 0; i < n; i++) { const d = new Date(today() + 'T12:00'); d.setDate(d.getDate() + i); mealTypes.forEach(m => { const x = planned(dateKey(d), m); o.push(x ? x.r[1] : ''); }); } return o; }, n);
  // the weekly budget check settles a new week just after the first draw
  const settle = async () => { let was = ''; for (let i = 0; i < 12; i++) { await ev(() => { foodHabits7100.clear(); render(); }); await page.waitForTimeout(250); const now = (await plan(14)).join(); if (now === was) return; was = now; } };
  const groceries = () => ev(() => { tab = 'Planner'; switchPlanner('Groceries'); });

  /* 1. Setup: a step of its own, after food and before the coach. A milk allergy given one step earlier already counts. */
  await t.at('2026-12-23T09:00:00'); await t.open(); // a Wednesday
  await ev(d => { const s = setup596(); const a = document.querySelector('.arrival'); if (a) a.remove(); Object.assign(s.draft, d, { allergy516_milk: true }); setupGo596(4); }, DRAFT);
  await page.locator('.secretary-buttons button', { hasText: 'Continue' }).click();
  await page.locator('.kt-setup').waitFor();
  assert.match(await t.text(), /Step 6 of 8/); assert.match(await t.text(), /What’s in your kitchen\?/);
  await chip('Chicken breast').click(); await chip('Salmon').click();
  await page.locator('.kt-row', { hasText: 'Chicken breast' }).locator('button', { hasText: 'Plenty' }).click(); await shot('k1');
  await tabs('Fridge').click();
  assert.equal(await chip('Greek yogurt').count() + await chip('Cheddar').count(), 0, 'food someone is allergic to is offered');
  await chip('Eggs').click(); await chip('Eggs').click(); assert.equal(await page.locator('.kt-row').count(), 0, 'a second tap takes it off');
  await chip('Eggs').click(); await tabs('Cupboard').click(); await chip('White rice').click();
  await page.locator('.kt-always summary').click(); await chip('Olive oil').click();
  await page.locator('#ktFind').fill('eggplan'); await page.locator('#ktHits .kt-chip').first().click();
  await page.locator('#ktFind').fill('zzzz'); assert.match(await page.locator('#ktHits').innerText(), /None of our recipes use that/, 'an unknown food vanished without a word');
  await page.locator('#ktFind').fill('mozzarella'); assert.match(await page.locator('#ktHits').innerText(), /diet or allergy answers/);
  await page.locator('.secretary-buttons button', { hasText: 'Continue' }).click();
  assert.match(await t.text(), /Step 7 of 8/);
  await page.locator('.secretary-buttons button', { hasText: 'Back' }).first().click(); assert.ok(await page.locator('.kt-setup').count(), 'Back returns to the kitchen');
  await tabs('Freezer').click(); assert.equal(await page.locator('.kt-row').count(), 2, 'answers are kept');
  await ev(() => { setupGo596(0); setupFinish596(); });
  await page.locator('#mt-choice button', { hasText: 'Skip the tour' }).click(); await page.locator('#mt-choice button', { hasText: 'Skip for now' }).click();
  const st = await ev(() => { const s = kitchen583.stock(), o = {}; Object.keys(s).forEach(n => o[n] = Math.round(s[n].g) + ' ' + kitchen583.where(n)); return o; });
  assert.deepEqual(st, { 'chicken breast': 2160 + ' Freezer', salmon: '1120 Freezer', egg: '600 Fridge', 'white rice': '900 Cupboard', eggplant: st.eggplant }, JSON.stringify(st));
  assert.match(await ev(() => prefs().pantry), /olive oil/);
  await settle();

  /* 2. The first list starts the day they joined, and leaves off what's at home. */
  await groceries(); await shot('k2');
  assert.match(await page.locator('[data-gl="when"] summary').innerText(), /Dec 23 – Dec 27/);
  const L = await ev(() => { const ds = plannerPeriod(day(), 'Week'), need = {}; ds.filter(d => d >= today()).forEach(d => mealTypes.forEach(m => { const x = planned(d, m), p = shoppingRecipeParts(x.r, m); Object.keys(p).forEach(n => need[n] = (need[n] || 0) + p[n]); })); const bag = shoppingBag(ds), al = prefs().pantry, wrong = [];
    Object.keys(need).forEach(n => { const h = (kitchen583.stock()[n] || {}).g || 0, short = Math.max(0, need[n] - h), want = h && short <= kitchen734.per(n) * .35 ? 0 : short, got = bag[n] || 0; if (Math.abs(want - got) > 1 && !al.includes(n) && !/spaghetti|pasta|bread|toast/.test(n)) wrong.push([n, want, got]); }); return { wrong, past: shoppingSlotNeeded(ds[0], 'Lunch'), rice: bag['white rice'] || 0, milk: Object.keys(bag).filter(n => /cheese|yogurt|^milk/.test(n)) }; });
  assert.deepEqual(L.wrong, [], 'each amount is what the meals need, less what is at home'); assert.equal(L.past, false, 'days before they joined are not on the list'); assert.deepEqual(L.milk, []);
  assert.equal(await page.locator('.kt-note').count(), 0, 'the note is for people who have not said what they have');
  // "I need it" puts one back
  const off = await ev(() => { document.querySelectorAll('[data-gl]').forEach(d => d.open = true); const b = document.querySelector('.have583 .bu583'); return b && b.dataset.n; });
  assert.ok(off, 'the list names what it left off');
  await ev(n => kitchen583.need(n), off); assert.ok(await ev(n => shoppingBag(plannerPeriod(day(), 'Week'))[n] > 0, off), off + ' is back on the list');

  /* 3. The coach plans around it: most of the food gets used, and it's stable. */
  const two = await plan(14); await settle(); assert.deepEqual(await plan(14), two, 'meals moved without anyone asking');
  assert.ok(two.filter(n => /salmon|chicken|egg/i.test(n)).length >= 12, two.join('; '));

  /* 4. Someone who already used the app: nothing changes until they fill it in. */
  await t.reset(); await t.at('2026-12-23T09:00:00'); await t.open(); await t.user({ coach: 9, days: 4 }); await ev(() => { S.joined734 = '2026-11-02'; nudge714.later('tour'); }); await settle();
  const HOME = ['chicken breast', 'lean ground beef', 'salmon', 'egg', 'white rice', 'cooked spaghetti', 'potato', 'tuna', 'black beans', 'broccoli'];
  await groceries(); await settle(); const before = await plan(12); await shot('k3'); // the first look at the list lets the coach share ingredients between meals
  assert.match(await page.locator('[data-gl="maya"] summary').innerText(), /covers everything your meals need/, 'the long list is explained'); await page.locator('[data-gl="maya"] summary').click(); await shot('k3b');
  const base = await ev(() => { const ds = plannerPeriod(day(), 'Week'), b = shoppingBag(ds), o = {}; Object.keys(b).forEach(n => o[n] = [Math.round(b[n]), itemCost517(n, b[n], myStore517()).cost]); return o; });
  assert.ok(await ev(() => shoppingSlotNeeded(plannerPeriod(day(), 'Week')[0], 'Lunch')), 'an older plan keeps its whole week');
  await page.locator('.kt-note button', { hasText: 'Tell us' }).click();
  for (const p of ['Freezer', 'Fridge', 'Cupboard']) { await tabs(p).click(); for (const n of HOME) { const l = await ev(n => kitchen734.place(n) + '|' + kitchen734.label(n), n); if (l.startsWith(p)) await page.locator('.kt-chip[data-n="' + n + '"]').click(); } }
  await shot('k4'); await page.locator('.kt-save').click(); await page.locator('.kt h2', { hasText: 'Plan your meals around it' }).waitFor(); await shot('k5');
  assert.deepEqual(await plan(12), before, 'meals wait for an answer');
  // the same meals: amounts and prices are worked out as before, less what is at home
  const less = await ev(b => { const ds = plannerPeriod(day(), 'Week'), g = shoppingBag(ds), st = kitchen583.stockFor(ds[0], true), bad = []; Object.keys(b).forEach(n => { const now = Math.round(g[n] || 0), h = (st[n] || {}).g || 0; if (!h && !/spaghetti|pasta/.test(n) && (now !== b[n][0] || Math.abs(itemCost517(n, g[n], myStore517()).cost - b[n][1]) > .005)) bad.push([n, b[n], now]); if (h && Math.abs(now - Math.max(0, b[n][0] - h)) > (now ? 1 : kitchen734.per(n) * .36)) bad.push([n, b[n][0], h, now]); }); return bad; }, base);
  assert.deepEqual(less, []);
  await page.locator('button', { hasText: 'Keep my meals' }).click(); await settle(); assert.deepEqual(await plan(5), before.slice(0, 20), 'Keep my meals keeps them');
  // a meal they pick themselves stays; "Yes" changes others
  for (const m of ['Lunch', 'Dinner']) { await ev(m => { closeSheet517(); tab = 'Home'; render(); swap630.open(m); }, m); await page.locator('#sheet517 .sw715-row').nth(1).click(); await page.waitForTimeout(150); if (await page.locator('#sheet517 button', { hasText: 'Swap anyway' }).count()) await page.locator('#sheet517 button', { hasText: 'Swap anyway' }).click(); }
  // and four later ones, saved the way a swap saves them
  const picked = await ev(() => { closeSheet517(); const at = n => { const d = new Date(today() + 'T12:00'); d.setDate(d.getDate() + n); return dateKey(d); }; S.manualPlan = S.manualPlan || {};
    const pool = picks('Dinner').filter(x => recipeAllowed(x.r)).slice(-40); [1, 3, 6, 9].forEach((n, k) => { S.manualPlan[at(n) + '|Dinner'] = pool[k * 7].i; }); save(); foodHabits7100.clear(); render(); return Object.keys(S.manualPlan); });
  assert.equal(picked.length, 6, 'six meals picked: ' + picked);
  const names = () => ev(ks => ks.map(k => { const [d, m] = k.split('|'), x = planned(d, m); return k + ' ' + (x && x.r[1]); }), picked), mine = await names();
  assert.deepEqual(mine, await ev(() => Object.keys(S.manualPlan).map(k => k + ' ' + recipes[S.manualPlan[k]][1])), 'the picks are what is planned');
  await ev(() => kitchen734.open()); await page.locator('.kt-save').click(); await page.locator('button', { hasText: 'Yes, use what I have' }).click(); await page.waitForTimeout(200); await shot('k6');
  assert.match(await page.locator('#sheet517').innerText(), /\d+ meals? changed|already fit/);
  await settle(); const after = await plan(12); assert.notDeepEqual(after, before); assert.deepEqual(await names(), mine, 'a meal someone picked was changed');
  const used = await ev(H => { let u = 0, a = 0; const use = {}; for (let i = 0; i < 12; i++) { const d = new Date(today() + 'T12:00'); d.setDate(d.getDate() + i); mealTypes.forEach(m => { const x = planned(dateKey(d), m), p = shoppingRecipeParts(x.r, m); H.forEach(n => use[n] = (use[n] || 0) + (p[n] || 0)); }); } H.forEach(n => { const g = kitchen734.per(n) * 4, c = itemCost517(n, g, myStore517()).used; a += c; u += c * Math.min(1, use[n] / g); }); return u / a; }, HOME);
  assert.ok(used > .75, 'only ' + Math.round(used * 100) + '% of the food at home is used');

  /* 5. Swaps, recipes and the finder say what's at home. */
  await ev(() => { closeSheet517(); tab = 'Home'; render(); swap630.open('Dinner'); }); await shot('k7');
  assert.match(await page.locator('#sheet517').innerText(), /You have (all )?\d+/); assert.match(await page.locator('#sheet517').innerText(), /Uses what you have/);
  await ev(() => { closeSheet517(); tab = 'Planner'; switchPlanner('Meals'); const p = planned(today(), 'Dinner'); openPlanned(p.i, 'Dinner'); });
  assert.match(await page.locator('.kt-have').innerText(), /You have (all \d+|\d+ of \d+) ingredients/);
  await ev(() => { tab = 'Planner'; redesign596.recipes(); }); assert.match(await page.locator('.rx-row').first().innerText(), /^Uses what you have[\s\S]*You have (all )?\d+/); // 7.50.0 its own row, and a filter
  const all = await ev(() => picks(activeMeal()).length); await page.locator('#rxBtn').click(); await page.locator('.rx-check', { hasText: 'Uses what I have' }).locator('input').click(); const some = +(await page.locator('#rxShow').innerText()).match(/\d+/)[0]; assert.ok(some > 0 && some < all, some + ' of ' + all);
  assert.ok(await ev(() => [...document.querySelectorAll('.rx-card')].every(b => kitchen734.share(recipes[+b.getAttribute('onclick').match(/\((\d+)/)[1]], activeMeal()) >= .5))); await ev(() => recipes750.clear());

  /* 6. My kitchen: tap a new amount, or type the grams. */
  await ev(() => kitchen583.set('white rice')); await shot('k8'); await page.locator('#ktGrams').fill('1234'); await page.locator('button', { hasText: 'Save amount' }).click(); assert.equal(await ev(() => kitchen583.stock()['white rice'].g), 1234);
  await ev(() => kitchen583.set('white rice')); await page.locator('.kt-lv.big button', { hasText: 'A little' }).click(); assert.equal(await ev(() => kitchen583.stock()['white rice'].g), 450);
  // opening and saving again changes nothing
  const k0 = await ev(() => JSON.stringify(kitchen583.stock())); await ev(() => { kitchen734.open(); kitchen734.save(); closeSheet517(); }); assert.equal(await ev(() => JSON.stringify(kitchen583.stock())), k0);
  // ticked: it goes into My kitchen and stays on the list, ticked
  await groceries(); const tick = await ev(() => { const b = document.querySelector('.aisle541 .item517 input'); const n = Object.keys(shoppingBag(plannerPeriod(day(), 'Week'))); b.click(); return n.length; }); await page.waitForTimeout(150);
  assert.equal(await ev(() => Object.keys(shoppingBag(plannerPeriod(day(), 'Week'))).length), tick, 'a ticked item left the list'); assert.match(await page.locator('[data-gl="when"] summary').innerText(), /1 of \d+ picked up/);

  /* 7. A planned meal nobody logged counts as eaten, so old food can't quietly shorten the list. */
  const old = await ev(() => { S.kitchen582 = { 'chicken breast': { g: 5000, t0: '2026-12-08', p: 'Freezer' }, spinach: { g: 900, t0: '2026-12-08' } }; save(); return kitchen583.stockFor(today(), true); });
  assert.ok(!old.spinach, 'spinach from two weeks ago'); assert.ok(!old['chicken breast'] || old['chicken breast'].g < 5000);

  /* 8. "I'll do this later": Today reminds them once, on another day. */
  await t.reset(); await t.at('2026-12-23T09:00:00'); await t.open();
  await ev(d => { const s = setup596(); const a = document.querySelector('.arrival'); if (a) a.remove(); Object.assign(s.draft, d); setupGo596(7); }, DRAFT);
  await page.locator('.kt-later').click();
  for (let i = 0; i < 200 && !/Step 7 of 8/.test(await t.text()); i++) await page.waitForTimeout(100); // setup prices the budget here, because this test starts past the food step
  assert.match(await t.text(), /Step 7 of 8/); await ev(() => { setupFinish596(); });
  await page.locator('#mt-choice button', { hasText: 'Skip the tour' }).click(); await page.locator('#mt-choice button', { hasText: 'Skip for now' }).click();
  await ev(() => { nudge714.later('tour'); }); assert.ok(!(await ev(() => nudge714.suggestions().some(x => x.key === 'kitchen'))), 'not on the day of setup');
  await t.at('2026-12-24T09:00:00'); await t.open(); await ev(() => { tab = 'Home'; render(); });
  assert.ok(await ev(() => nudge714.suggestions().some(x => x.key === 'kitchen'))); const card = page.locator('button', { hasText: 'Set up my kitchen' }); await card.first().waitFor(); await card.first().scrollIntoViewIfNeeded(); await shot('k9'); await card.first().click();
  await page.locator('.kt-save').waitFor(); assert.ok(!(await ev(() => nudge714.suggestions().some(x => x.key === 'kitchen'))), 'asked once');
  await t.noErrors();
});
