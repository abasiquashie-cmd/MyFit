// 7.19.0 Health Canada first: offline search and values, typed foods, amounts, small barcode lookups.
const { run } = require('./helpers.cjs');
const official = require('../../cnf.1.json');

run('cnf', async (t) => {
  const { page, assert } = t;
  const asked = [];
  await page.route(/food-nutrition\.canada\.ca/, (r) => { asked.push(r.request().url()); return r.abort(); }); // no internet for Health Canada
  await page.route(/openfoodfacts\.org/, (r) => { asked.push(r.request().url()); return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 1, product: { product_name: 'Bar', nutriments: { 'energy-kcal_100g': 400, proteins_100g: 10, carbohydrates_100g: 60, fat_100g: 13 }, serving_quantity: 40, serving_quantity_unit: 'g' } }) }); });
  await t.at('2026-12-23T12:15:00');
  await t.user({});
  assert(official.f.length > 5600 && official.f.every((r) => r.slice(2, 6).every(Number.isFinite)), 'every food has its four values');

  // Search and add with no internet, with servings
  const got = await page.evaluate(async () => {
    const cat = await cnfCatalog5920(), hit = cnfRank5921('chicken breast roasted', cat)[0], m = await cnfMacros(842), sv = await cnf('servingsize', 842);
    return { n: cat.length, hit: hit.food_description, m, sv: lookup5937.measures(sv) };
  });
  assert(got.n > 5600 && /Chicken/.test(got.hit), 'list is on the phone');
  assert.deepStrictEqual([got.m.k, got.m.p, got.m.c].map(Math.round), [165, 31, 0], 'published values');
  assert(got.sv.some((x) => x.g === 75), 'servings: ' + JSON.stringify(got.sv));

  assert(/^Grape, red or green/.test(await page.evaluate(async () => cnfRank5921('grapes', await cnfCatalog5920())[0].food_description)), 'everyday match first');

  // Typed foods
  const read = (text) => page.evaluate(async (text) => {
    await worldLoad528(); await cnf719.load();
    let b = $('mealtext'); if (!b) { b = document.createElement('textarea'); b.id = 'mealtext'; document.body.append(b); }
    b.value = text; draft = []; const was = foods.length; await parse();
    return { items: draft.map((d) => ({ n: d.match755 || d.name, // 7.55.0 the page shows the typed name, match755 keeps the official one
       g: d.g, k: d.k, s: d.source || '' })), text: b.value, clean: foods.length === was };
  }, text);
  for (const [q, name, g] of [['watermelon', /^Watermelon, raw/, 280], ['duck', /^Duck, domesticated/, 75], ['cherries', /^Cherry, sweet, raw/, 140], ['grapes', /^Grape/, 80], ['10 grapes', /^Grape/, 50], ['goat cheese', /^Cheese, goat/, 30],
    ['rye bread', /^Bread, rye/, 35], ['2% milk', /2% M\.F\./, 258], ['1 cup 1% milk', /1% M\.F\./, 258], ['a glass of red wine', /red/, 149.7], ['200g grilled tilapia', /^Fish, tilapia/, 200], ['500 ml beer', /beer, regular/, 502], ['2 brownies', /brownie/, 112]]) {
    const r = await read(q);
    assert(r.items.length === 1 && name.test(r.items[0].n) && Math.abs(r.items[0].g - g) < 0.5 && r.items[0].s === 'Health Canada CNF', q + ' => ' + JSON.stringify(r.items));
    assert(r.text === q && r.clean, 'the typed text and food list are left alone');
  }
  // Every entry names a real food and is what you get
  const bad = await page.evaluate(async () => {
    const out = [];
    const dishes = new Set((await (await fetch('./foods-dishes.1.json')).json()).flatMap((l) => l.split('|')[0].split(','))); // 7.55.0 the newer, fuller list wins where both have a name
    for (const l of cnf719.list) { const [n, c, g] = l.split('|'); for (const x of n.split(',')) { if (dishes.has(x)) continue; $('mealtext').value = x; draft = []; await parse(); if (!cnf719.row(c) || draft.length !== 1 || draft[0].match755 !== cnf719.row(c)[1] || draft[0].g !== +g || draft[0].k !== cnf719.row(c)[2]) out.push(x); } }
    return out;
  });
  assert.deepStrictEqual(bad, [], 'list entries');

  // Amounts for MyFit's own foods
  for (const [q, g] of [['150g chicken breast', 150], ['150 g chicken breast', 150], ['200g rice', 200], ['4oz steak', 113.4], ['250 ml milk', 257.8], ['250 ml rice', 167], ['355 ml cola', 370.2], ['1 lb chicken breast', 453.6], ['1/2 cup rice', 83.5],
    ['half a cup of rice', 83.5], ['one and a half cups rice', 250.5], ['2 apples', 364], ['banana', 118], ['bananas', 236], ['two bananas', 236], ['3 eggs', 150], ['2 slices of bread', 70], ['7 almonds', 8.4], ['almonds', 30], ['10 shrimp', 60], ['2 tbsp peanut butter', 32.8]]) {
    const r = await read(q); assert(r.items.length === 1 && r.items[0].g === g && r.items[0].k > 0, q + ' => ' + JSON.stringify(r.items));
  }
  // Other foods keep working as before, with an honest source
  assert(/USDA/.test((await read('pad thai')).items[0].s), 'dishes Health Canada does not list');
  assert.strictEqual((await read('fish and chips')).items[0].s, 'Whole-dish estimate · Health Canada CNF');
  assert.deepStrictEqual((await read('chicken breast and rice')).items.map((x) => x.n), ['chicken breast', 'white rice']);
  assert(!asked.some((u) => /canada/.test(u)), 'nothing asked Health Canada online');

  // On the page: type, estimate, see the source; then a small barcode request
  await page.evaluate(() => { document.querySelectorAll('body > #mealtext').forEach((x) => x.remove()); draft = []; });
  const small = await page.evaluate(async () => (await fetch('https://world.openfoodfacts.org/api/v2/product/12345678.json')).ok);
  assert(small && /\?fields=.*nutriments/.test(asked.at(-1)), 'only the fields needed: ' + asked.at(-1));

  // Without the file, the old way still works
  await page.route(/cnf\.1\.json/, (r) => r.abort());
  await page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); });
  await page.reload(); await page.waitForTimeout(800);
  assert(await page.evaluate(async () => { const b = document.createElement('textarea'); b.id = 'mealtext'; if (!$('mealtext')) document.body.append(b); $('mealtext').value = '150g chicken breast'; draft = []; await parse(); return draft[0].g; }) === 150, 'amounts work without the file');
});
