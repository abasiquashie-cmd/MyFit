/* 5.93.7 Health Canada and barcode logging, answered from real saved API responses:
   fat comes from "Total Fat", serving sizes are offered, past logs are repaired, odd barcode listings are flagged. */
const fs = require('node:fs');
const path = require('node:path');
const { run } = require('./helpers.cjs');
const fx = (f) => fs.readFileSync(path.join(__dirname, 'fixtures', f), 'utf8');
const LIST = JSON.stringify([{ food_code: 4066, food_description: 'Bread, white, commercial' }]);
const PRODUCT = (k) => JSON.stringify({ status: 1, product: { code: '0000000000017', product_name: 'Test yogurt', brands: 'Test', serving_quantity: 175, serving_quantity_unit: 'g',
  countries_tags: ['en:canada'], nutriments: { 'energy-kcal_100g': k, proteins_100g: 8, carbohydrates_100g: 6, fat_100g: 4, fiber_100g: 0 } } });

run('lookup', async (t) => {
  const { page, assert } = t;
  let kcal = 92;
  await page.route(/cnf\.1\.json/, (r) => r.abort()); // the online lookup, used when the phone's copy is missing (cnf.test covers the copy)
  await page.route(/food-nutrition\.canada\.ca\/api\/canadian-nutrient-file\//, (r) => {
    const u = r.request().url();
    if (/\/food\//.test(u)) return r.fulfill({ contentType: 'application/json', body: LIST });
    if (/nutrientamount\/.*id=4066/.test(u)) return r.fulfill({ contentType: 'application/json', body: fx('cnf-4066-nutrients.json') });
    if (/servingsize\/.*id=4066/.test(u)) return r.fulfill({ contentType: 'application/json', body: fx('cnf-4066-servings.json') });
    return r.fulfill({ status: 404, body: '' });
  });
  await page.route(/openfoodfacts\.org/, (r) => r.fulfill({ contentType: 'application/json', body: PRODUCT(kcal) }));
  await t.at('2026-12-21T11:30:00');
  await t.user();

  // 1. The real API response: fat is Total Fat (2.66 g), not a fatty-acid line.
  const m = await page.evaluate(() => cnfMacros(4066));
  assert.deepStrictEqual([m.k, m.p, m.c, m.f, m.fibre], [261, 9.14, 49.21, 2.66, 3.32], 'white bread from Health Canada: ' + JSON.stringify(m));

  // 2. Adding it offers Health Canada's serving sizes; "1 slice" sets 36 g.
  await t.tab('Food');
  await page.locator('.rd-addfood .rd-primary').click();
  await page.evaluate(() => { draft.length = 0; });
  await page.locator('#mealtext').fill('white bread');
  await page.locator('.fl-row', { hasText: 'Bread, white, commercial' }).locator('.fl-add').click();
  await page.locator('[data-serving5937]').first().waitFor({ timeout: 5000 });
  const btn = page.locator('[data-serving5937]').filter({ hasText: '1 slice' });
  assert.strictEqual(await btn.count(), 1, 'serving buttons shown');
  await btn.click();
  assert.deepStrictEqual(await page.evaluate(() => [draft.at(-1).g, draft.at(-1).f]), [36, 2.66], 'one slice, real fat');

  // 3. A meal logged before the fix (fat read as 0) is repaired once.
  const fixedFat = await page.evaluate(async () => {
    S.meals[today()] = [{ items: [{ name: 'Bread, white, commercial', g: 60, k: 261, p: 9.14, c: 49.21, f: 0, source: 'Health Canada CNF' }] }]; save();
    writeProfilePreference('myfit-cnf-fat-5937', '');
    await lookup5937.repair();
    return [S.meals[today()][0].items[0].f, S.meals[today()][0].items[0].fibre, readProfilePreference('myfit-cnf-fat-5937')];
  });
  assert.deepStrictEqual(fixedFat, [2.66, 3.32, 'done'], 'logged bread repaired: ' + fixedFat);

  // 4. Barcodes: a consistent listing shows no warning; one whose calories don't match its macros does.
  const scan = async () => {
    await page.evaluate(() => { document.getElementById('lookup').value = '0000000000017'; try { localStorage.clear.call; } catch (e) { } });
    await page.evaluate(() => { try { writeProfilePreference('myfit-barcode-cache', '{}'); } catch (e) { } return barcodeLookup(); });
    await page.waitForFunction((k) => document.querySelector('#app') && [...document.querySelectorAll('#app, #sheet517, dialog')].some((e) => e.innerText.includes(String(k))), kcal, { timeout: 8000 }).catch(() => { });
    await page.waitForTimeout(300);
    return page.locator('.warn5937').count();
  };
  assert.strictEqual(await scan(), 0, 'no warning when the numbers add up');
  kcal = 250;
  assert.strictEqual(await scan(), 1, 'warning when calories and macros disagree');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
