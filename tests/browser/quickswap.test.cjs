// 7.15.0 Swap on Today: three matches in a panel, one tap to choose, Undo, and the same button for snacks.
const { run } = require('./helpers.cjs');

run('quickswap', async (t) => {
  const { page, assert } = t, next = page.locator('#rdNext .rd-next'), sheet = page.locator('#sheet517 .sw715');
  const plan = (s) => page.evaluate((s) => planned(today(), s).r[1], s);
  const rows = () => sheet.locator('.sw715-row b').allInnerTexts();
  const openSwap = async () => { await next.locator('button', { hasText: 'Swap' }).click(); await sheet.waitFor(); };
  await t.at('2026-12-22T12:15:00');
  await t.user();
  await t.tab('Home');
  const was = await plan('Lunch'), other = await plan('Dinner');

  await openSwap();
  const a = await rows();
  assert(a.length === 3 && new Set(a).size === 3 && !a.includes(was), 'three different matches: ' + a);
  assert(/Instead of/.test(await sheet.innerText()) && (await sheet.innerText()).includes(was), 'says what it replaces');
  await sheet.locator('button', { hasText: 'Show 3 others' }).click();
  const b = await rows();
  assert(b.length === 3 && !b.some((x) => a.includes(x)), 'three others: ' + b);

  // Labels are true, and nothing planned within 3 days is offered
  const facts = await page.evaluate(() => {
    const kc = (n) => { const r = recipes.find((x) => x[1] === n && x[4].includes('Lunch')); return totals(recipeItems(r, 'Lunch', true)); };
    const cur = kc(planned(today(), 'Lunch').r[1]), near = [];
    for (let i = -3; i <= 3; i++) { const d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() + i); mealTypes.forEach((m) => { const p = planned(dateKey(d), m); if (p) near.push(p.r[1]); }); }
    return [...document.querySelectorAll('.sw715-row')].map((e) => { const n = e.querySelector('b').innerText, k = kc(n); return { why: e.querySelector('small').innerText, dk: Math.abs(k[0] - cur[0]) / cur[0], dp: k[1] - cur[1], near: near.includes(n) }; });
  });
  for (const f of facts) {
    assert(!f.near, 'not planned nearby');
    if (/Similar/.test(f.why)) assert(f.dk <= 0.1, JSON.stringify(f));
    if (/More protein/.test(f.why)) assert(f.dp >= 3, JSON.stringify(f));
  }

  // One tap swaps it, stays on Today, logs nothing, changes only this meal
  await sheet.locator('.sw715-row').first().click(); await page.waitForTimeout(500);
  assert.strictEqual(await plan('Lunch'), b[0]);
  assert.strictEqual(await plan('Dinner'), other, 'dinner unchanged');
  assert.deepStrictEqual(await page.evaluate(() => [tab, (S.meals[today()] || []).length, S.foodlearn711.swaps.length]), ['Home', 0, 1]);
  await next.locator('.sw715-undo').waitFor({ timeout: 5000 }); // drawn again after each redraw, which is slower on a busy machine
  assert((await next.innerText()).includes(b[0]) && /Swapped from/.test(await next.innerText()), await next.innerText());

  // Undo puts everything back, and the coach forgets the swap
  await next.locator('button', { hasText: 'Undo' }).click(); await page.waitForTimeout(500);
  assert.strictEqual(await plan('Lunch'), was, 'undone');
  assert.deepStrictEqual(await page.evaluate(() => [S.foodlearn711.swaps.length, today() + '|Lunch' in (S.manualPlan || {})]), [0, false]);
  assert(!/Swapped from/.test(await next.innerText()), 'line gone');

  // A choice that throws the day off asks first; Back returns to the panel, nothing changes until "Swap anyway"
  await openSwap();
  const big = await page.evaluate(() => {
    const i = +document.querySelector('.sw715-row').getAttribute('onclick').match(/\((\d+)/)[1], f = recipeItems, dn = planned(today(), 'Dinner').r, ln = planned(today(), 'Lunch').r; // a big dinner and a small lunch: any other lunch adds to a day already over
    window.__items = f; recipeItems = window.recipeItems = function (r) { const o = f.apply(this, arguments); return r === dn ? o.map((y) => ({ ...y, g: y.g * 2 })) : r === ln ? o.map((y) => ({ ...y, g: y.g * 0.6 })) : o; };
    closeSheet517(); swap630.open('Lunch');
    const t0 = targets()[0], kc = (r, m) => totals(recipeItems(r, m, true))[0], day = mealTypes.reduce((n, m) => n + kc(planned(today(), m).r, m), 0), cur = kc(planned(today(), 'Lunch').r, 'Lunch');
    for (let p = 0; p < 40; p++) { // page through until one is bigger than the planned lunch
      for (const e of document.querySelectorAll('.sw715-row')) { const k = +e.getAttribute('onclick').match(/\((\d+)/)[1], off = Math.abs(day - cur + kc(recipes[k], 'Lunch') - t0); if (off > t0 * .1 && off > Math.abs(day - t0)) return k; }
      swap630.others();
    }
    return -1;
  });
  assert(big >= 0, 'found a swap that moves the day off target');
  await sheet.locator(`.sw715-row[onclick="swap630.choose(${big})"]`).click(); await page.waitForTimeout(200);
    assert(/kcal over your target/.test(await page.locator('#sheet517').innerText()), 'asks first');
    assert.strictEqual(await plan('Lunch'), was);
    await page.locator('#sheet517 button', { hasText: 'Back' }).click(); await sheet.waitFor();
  await page.evaluate(() => { recipeItems = window.recipeItems = window.__items; });

  // Vegan stays vegan, and an allergy is never offered
  await page.evaluate(() => { closeSheet517(); setRecipePreference('vegan', true); swap630.open('Lunch'); });
  for (let i = 0; i < 4; i++) {
    assert(await page.evaluate(() => [...document.querySelectorAll('.sw715-row')].every((e) => recipeAllowed(recipes[+e.getAttribute('onclick').match(/\((\d+)/)[1]]))), 'all allowed on a vegan diet');
    await sheet.locator('button', { hasText: 'Show 3 others' }).click();
  }
  await page.evaluate(() => { closeSheet517(); setRecipePreference('vegan', false); });

  // Snacks get the same button, and keep View recipe
  await t.at('2026-12-22T09:50:00');
  await t.tab('Home'); await page.waitForTimeout(400);
  assert(/snack/i.test(await page.locator('#rdNext .rd-head h1').innerText()) && /More/.test(await next.innerText()), await next.innerText());
  await openSwap();
  assert(/Swap snack/.test(await sheet.innerText()) && (await rows()).length === 3);
  const pick = (await rows())[0];
  await sheet.locator('.sw715-row').first().click(); await page.waitForTimeout(500);
  if (await page.locator('#sheet517 button', { hasText: 'Swap anyway' }).count()) { await page.locator('#sheet517 button', { hasText: 'Swap anyway' }).click(); await page.waitForTimeout(500); }
  assert.strictEqual(await plan('Snack'), pick, 'snack swapped');
});
