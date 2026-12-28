// 7.47.1: a weekly budget typed in setup is priced before setup moves on, and Planner agrees with the answer.
const { run } = require('./helpers.cjs');

run('setupbudget', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), sheet = page.locator('#sheet517');
  await t.at('2027-01-10T09:00:00');
  // Priced on Continue, on a copy: only the answer is kept.
  const until = async (re) => { for (let i = 0; i < 300; i++) { const x = await ev(() => { const s = document.getElementById('sheet517'); return s && !s.hidden ? s.innerText.replace(/\s+/g, ' ') : ''; }); if (re.test(x)) return x; await page.waitForTimeout(100); } throw new Error('no message: ' + re); };
  const at = () => ev(() => [setup596().step, setup596().draft.budget]), next = () => page.locator('.orientation-shell button', { hasText: /^Continue$/ }).first().click();
  await t.open();
  await ev(() => { const s = setup596(); Object.assign(s.draft, { name: 'Sam', age: '35', height: '178', weight: '180', sex: 'male', activity: '1.375', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, equipment: 'gym', level680: 'exp', coach: 16 }); s.step = 4; tab = 'Home'; save(); render(); }); await page.waitForTimeout(400);
  await page.locator('[data-ff=cost] > summary').click(); await page.locator('.orientation-shell input[oninput*="budget"]').fill('40'); await page.locator('.ff-yn button', { hasText: 'No' }).click();
  for (let i = 0; i < 50 && !(await ev(() => S.push527)); i++) await page.waitForTimeout(100); // the app writes its reminder settings a moment after opening
  const kept = () => ev(() => { const x = { ...S }; delete x.limit747; const l = { ...localStorage }; delete l[profileStorageKey('myfit-v1')]; return JSON.stringify([x, l, tab]); }), was = await kept();
  await next(); const no = await until(/isn’t enough for a full plan/); assert.strictEqual(await kept(), was, 'nothing else was saved'); assert(!(await ev(() => mayaTour732.state())));
  const least = await ev(() => S.limit747.low); assert(no.includes('about $' + least + ' a week') && /would cover about \d of every 7 days/.test(no) && /Continue without a budget/.test(no), no);
  await sheet.locator('button', { hasText: 'Change my answers' }).click(); assert.deepStrictEqual(await at(), [4, '40'], 'still on the food step'); assert(await ev(() => document.activeElement.matches('[data-ff=cost] input')), 'the budget is ready to change');
  await next(); await until(/isn’t enough/); await sheet.locator('button', { hasText: 'Continue without a budget' }).click(); assert.deepStrictEqual(await at(), [7, ''], 'no budget is fine');
  await ev(() => { orientationMove(-1); setupField596('budget', '40'); render(); }); await next(); await until(/isn’t enough/);
  await sheet.locator('button', { hasText: 'Use $' + least }).click(); await page.waitForTimeout(200); assert.deepStrictEqual(await at(), [7, String(least)]); assert(await sheet.isHidden(), 'not asked twice');
  await next(); await page.waitForTimeout(200); assert.strictEqual((await at())[0], 0, 'the kitchen step does not ask again');
  // Cooking for more people says what it counts, so a parent knows what to change.
  await ev(() => { setup596().step = 4; setupField596('household743', 3); setupField596('budget', '90'); render(); }); await next();
  assert(/full week for 3 people .* calories a day each\. .*If any of them are children under 13, say so where you chose the number of people/.test(await until(/isn’t enough/))); await ev((n) => { closeSheet517(); setupField596('household743', 1); setupField596('budget', String(n)); setup596().step = 0; render(); }, least);
  // A coach whose meals cost more is priced too, and Planner agrees with what setup said.
  await ev(() => { setupField596('coach', 0); render(); }); await next(); const more = await until(/isn’t enough with Marcus/), least2 = await ev(() => S.limit747.low);
  assert(least2 > least && more.includes('Use $' + least2 + ' a week') && /Choose another coach/.test(more), more);
  await sheet.locator('button', { hasText: 'Use $' + least2 }).click(); await page.waitForTimeout(200); assert.deepStrictEqual(await at(), [8, String(least2)]);
  // Coming back to a half-finished setup, past the food step: it is asked there, and "Change my answers" goes back to the budget.
  await ev(() => { setupField596('budget', '40'); setup596().step = 0; save(); }); await t.open(); await next();
  const late = await until(/isn’t enough for a full plan/); assert(!/Choose another coach|Next, you can add/.test(late), late);
  await sheet.locator('button', { hasText: 'Change my answers' }).click(); await page.waitForTimeout(200); assert.deepStrictEqual(await at(), [4, '40']); assert(await page.locator('[data-ff=cost] input').first().isVisible(), 'the pull-down with the budget is open');
  await ev((n) => { setupField596('budget', String(n)); setup596().step = 8; save(); }, least2);
  await ev(() => setupFinish596()); await ev(() => { try { stopSecretaryTour(); } catch (e) { } }); await t.open(); await t.tab('Planner'); await page.waitForTimeout(1200);
  assert.deepStrictEqual(await ev(() => [prefs().budget, realistic747.low(), realistic747.short()]), [least2, least2, 0], 'Planner has the same least, and no warning');
});
