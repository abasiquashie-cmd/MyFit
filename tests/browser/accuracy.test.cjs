/* 5.93.6 Food accuracy: fibre from Health Canada, raw meat on the grocery list, protein with vegetable sides, capped seasonings. */
const { run } = require('./helpers.cjs');

run('accuracy', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T11:30:00'); await t.user();
  const r = await page.evaluate(() => {
    const out = {};
    // 1. Fibre: every recipe ingredient has a value except tempeh (Health Canada reports none).
    const used = new Set(recipes.flatMap((x) => x[2].map((y) => y[0])));
    out.noFibre = [...used].filter((n) => !validFibre5330(fibreReference5330.get(n.toLowerCase())));
    out.fibre = ['onion', 'black beans', 'oats dry', 'tofu'].map((n) => fibreReference5330.get(n));
    // 2. Raw meat to buy; cooked in the recipe.
    const rc = recipes.find((x) => x[2].some((y) => y[0] === 'chicken breast'));
    const cooked = recipeItems(rc, 'Dinner', true).find((x) => x.name === 'chicken breast').g;
    out.chicken = [cooked, shoppingRecipeParts(rc, 'Dinner')['chicken breast']];
    out.qty = shopQty('chicken breast', 400);
    out.label = recipeMeasure('chicken breast', 150, 'grams').split('\n')[0];
    out.rice = recipeMeasure('white rice', 150, 'grams');
    // 3. Vegetable side dishes get a protein, by diet; real meals don't.
    const meal = (n, s, prep) => { const was = S.prep; S.prep = prep; try { const x = recipes.find((y) => y[1] === n); return recipeItems(x, s, true); } finally { S.prep = was; } };
    const prot = (items) => (items.find((x) => x.sideNote) || {}).name || null;
    out.pair = [prot(meal('Jamaican steamed cabbage', 'Lunch', {})), prot(meal('Jamaican steamed cabbage', 'Lunch', { vegan: true })),
      prot(meal('Jamaican steamed cabbage', 'Lunch', { diet526: 'vegetarian' })), prot(meal('Pasta aglio e olio', 'Dinner', {})),
      prot(meal('Garlic eggplant', 'Dinner', {}))];
    const cab = meal('Jamaican steamed cabbage', 'Lunch', {});
    out.cabbage = cab.find((x) => x.name === 'cabbage').g;
    out.protein = Math.round(totals(cab)[1]);
    // 4. Seasonings stop at 1½ times the recipe's amount.
    const big = meal('Chinese smashed cucumber', 'Snack', {});
    out.garlic = big.find((x) => x.name === 'garlic').g;
    return out;
  });
  assert.deepStrictEqual(r.noFibre, ['tempeh'], 'fibre known for every ingredient but tempeh');
  assert.deepStrictEqual(r.fibre, [1.7, 8.7, 10.6, 1.9], 'Health Canada fibre values');
  assert(Math.abs(r.chicken[1] - r.chicken[0] / 0.75) <= 1, 'grocery list buys raw chicken: ' + r.chicken);
  assert(/^\d+ g raw · [\d.]+ lb$/.test(r.qty), 'grocery line says raw: ' + r.qty);
  assert.strictEqual(r.label, '150 g cooked', 'recipe says cooked');
  assert(!/cooked/.test(r.rice), 'only meat and fish say cooked');
  assert.deepStrictEqual(r.pair, ['chicken breast', 'chickpeas', 'egg', null, 'chicken breast'], 'protein by diet: ' + r.pair);
  assert(r.cabbage <= 375, 'cabbage stays a side: ' + r.cabbage);
  assert(r.protein >= 25, 'cabbage lunch has protein: ' + r.protein);
  assert(r.garlic <= 12, 'garlic capped: ' + r.garlic);

  // The Food card and recipe page show it.
  await t.tab('Food');
  await page.locator('#app .rd-more > summary').click(); // 7.17.0 a pull-down
  await page.getByRole('button', { name: "I'm hungry" }).first().click(); await page.waitForTimeout(300);
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
