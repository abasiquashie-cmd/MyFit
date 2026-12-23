// 7.21.0 Potatoes, onions and carrots are listed and priced the way stores sell them.
const { run } = require('./helpers.cjs');

run('bags', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-23T12:15:00');
  await t.user();
  const near = (a, b, m) => assert(Math.abs(a - b) < 0.011, m + ': ' + a + ' not ' + b);
  const r = await page.evaluate(() => {
    const c = (n, g) => { const x = itemCost517(n, g, null); return { cost: x.cost, used: x.used, q: shopQty(n, g) }; };
    const out = { p25: c('potato', 3750), p3: c('potato', 450), p40: c('potato', 6000), c24: c('carrots', 1440), c22: c('carrots', 1320), c2: c('carrots', 120), o8: c('onion', 1100), ban: c('banana', 2242) };
    out.mono = Object.keys(bags721.BAG).every((n) => { let was = 0; for (let g = 50; g < 12000; g += 50) { const x = itemCost517(n, g, null).cost; if (x < was - 0.35) return false; was = x; } return true; });
    S.prep = { ...prefs(), region525: 'Alberta' }; out.ab = c('potato', 3750); return out;
  });
  // the owner's list: 25 potatoes were $3.34; a 10 lb bag is about $4
  assert.strictEqual(r.p25.q, '1 bag (10 lb), you need about 25'); near(r.p25.cost, 0.89 * 4.54, 'whole bag at the till'); near(r.p25.used, 0.89 * 3.75, 'what the meals use');
  assert.strictEqual(r.p3.q, '3 medium potatoes'); near(r.p3.cost, 5.1 * 0.45, 'loose at the loose price');
  assert.strictEqual(r.p40.q, '2 bags (10 lb each), you need about 40');
  assert.strictEqual(r.c22.q, '1 bag (3 lb), you need about 22'); assert.strictEqual(r.c2.q, '2 medium carrots'); assert.strictEqual(r.c24.q, '1 bag (5 lb), you need about 24');
  assert.strictEqual(r.o8.q, '1 bag (3 lb), you need about 10'); assert.strictEqual(r.ban.q, '19 medium bananas');
  assert(r.mono, 'needing more never costs much less');
  near(r.ab.cost, 1.5 * 4.54, 'Alberta bag price');

  // On the page: the row, the price sheet, and the bag goes to My kitchen
  await page.evaluate(() => {
    S.prep = { ...prefs(), region525: 'Canada' }; const bag0 = shoppingBag; window.shoppingBag = shoppingBag = (d) => ({ ...bag0(d), potato: 3750 });
    return 1;
  });
  await page.evaluate(() => { groceryRange = 'Week'; openMainTab('Planner'); openPlannerSection517('Groceries'); }); await page.waitForTimeout(500);
  const row = page.locator('.item517', { hasText: 'potato ·' }).filter({ hasNotText: 'sweet' }).first();
  assert(/1 bag \(10 lb\), you need about 25/.test(await row.innerText()), await row.innerText());
  assert(/\$4\.04/.test(await row.innerText()), 'row price: ' + await row.innerText());
  await page.evaluate(() => priceSheet517('potato'));
  assert(/per 10 lb bag/.test(await page.locator('#sheet517').innerText()), await page.locator('#sheet517').innerText());
  await page.evaluate(() => closeSheet517());
  await row.locator('input').click(); await page.waitForTimeout(1300);
  assert.strictEqual(await page.evaluate(() => S.kitchen582.potato.g), 4540, 'the whole bag is in My kitchen');

  // The owner's store: $4.24 typed for the bag is what the list then charges, for a few potatoes too
  const own = await page.evaluate(() => {
    const m = myStore517, st = { id: 'w', name: 'Walmart', brand: 'Walmart' }; window.myStore517 = myStore517 = () => st;
    priceSheet517('potato'); const f = document.querySelector('#sheet517 form.price517'); f.p.value = '4.24'; savePrice517(f);
    const out = [3750, 450].map((g) => { const x = itemCost517('potato', g, st); return [Math.round(x.cost * 100) / 100, x.mine, shopQty('potato', g)]; });
    window.myStore517 = myStore517 = m; return out;
  });
  assert.deepStrictEqual(own, [[4.24, true, '1 bag (10 lb), you need about 25'], [4.24, true, '1 bag (10 lb), you need about 3']]);
  assert.deepStrictEqual(t.errors, []);
});
