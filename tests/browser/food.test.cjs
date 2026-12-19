// Food search: Enter searches, plain whole foods rank first, logging a result lowers calories left,
// and the food list is kept on the phone after the first download. Health Canada is answered from a fixture.
const fs = require('node:fs');
const path = require('node:path');
const { run } = require('./helpers.cjs');

const FOODS = fs.readFileSync(path.join(__dirname, 'fixtures', 'cnf-food.json'), 'utf8');
// Banana, raw (food_code 1704): kcal, protein, carbohydrate, fat per 100 g.
// Same field names as the real API (nutrient_name_id, nutrient_web_name), with a fatty-acid line before Total Fat.
const BANANA = JSON.stringify([{ nutrient_name_id: 606, nutrient_web_name: 'Fatty acids, saturated, total', nutrient_value: 0.11 },
  { nutrient_name_id: 208, nutrient_web_name: 'Energy (kcal)', nutrient_value: 89 }, { nutrient_name_id: 203, nutrient_web_name: 'Protein', nutrient_value: 1.09 },
  { nutrient_name_id: 205, nutrient_web_name: 'Carbohydrate', nutrient_value: 22.84 }, { nutrient_name_id: 204, nutrient_web_name: 'Total Fat', nutrient_value: 0.33 }]);

run('food', async (t) => {
  const { page, assert } = t;
  let listDownloads = 0;
  await page.route(/food-nutrition\.canada\.ca\/api\/canadian-nutrient-file\//, (r) => {
    const u = r.request().url();
    if (/\/food\//.test(u)) { listDownloads++; return r.fulfill({ contentType: 'application/json', body: FOODS }); }
    if (/nutrientamount\/.*id=1704/.test(u)) return r.fulfill({ contentType: 'application/json', body: BANANA });
    return r.fulfill({ status: 404, body: '' });
  });
  await t.at('2026-12-17T08:00:00');
  await t.user();
  const left = () => page.evaluate(() => Math.round(targets()[0] - totals((S.meals[today()] || []).flatMap((m) => m.items))[0]));
  const before = await left();

  await t.tab('Food');
  await page.locator('button:visible').filter({ hasText: 'Search food' }).first().click();
  await page.locator('button:visible').filter({ hasText: /^Search food$/ }).last().click();
  const search = async (q) => {
    await page.locator('#lookup').fill(q);
    await page.locator('#lookup').press('Enter');
    await page.locator('#lookupResults button').first().waitFor({ timeout: 10000 });
    return page.$$eval('#lookupResults button', (b) => b.map((x) => x.textContent));
  };
  assert.strictEqual((await search('banana'))[0], 'Banana, raw', 'Enter searches; plain banana first');
  assert(/^Salmon|^Fish, salmon, [a-z]/.test((await search('salmon'))[0]) && !/oil/i.test((await search('salmon'))[0]), 'salmon the fish, not fish oil');
  assert(/^Yogourt/.test((await search('yogurt'))[0]), 'yogurt finds the Canadian spelling');
  assert.strictEqual(listDownloads, 1, 'food list downloaded once and kept');

  await search('banana');
  await page.locator('#lookupResults button', { hasText: 'Banana, raw' }).first().click();
  await page.waitForFunction(() => /Added 100 g/.test(document.getElementById('lookupResults')?.textContent || ''));
  await page.evaluate(() => logMeal());
  await page.waitForTimeout(300);
  assert.strictEqual(before - (await left()), 89, 'logging 100 g of banana takes 89 kcal off what is left');
  assert.strictEqual(await page.evaluate(() => S.meals[today()].at(-1).items[0].f), 0.33, 'fat is Total Fat, not a fatty-acid line');

  await t.open(); // reload: saved, and the food list comes from the phone, not the network
  assert.strictEqual(before - (await left()), 89, 'still logged after reload');
  await t.tab('Food');
  await page.locator('button:visible').filter({ hasText: 'Search food' }).first().click();
  await page.locator('button:visible').filter({ hasText: /^Search food$/ }).last().click();
  assert.strictEqual((await search('apple'))[0].startsWith('Apple'), true, 'apple the fruit first');
  assert.strictEqual(listDownloads, 1, 'no second download after reload');
});
