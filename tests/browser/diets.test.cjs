/* 5.93.1 diet filters by ingredient, soy milk, more plant-based dishes, side rules. */
const { run } = require('./helpers.cjs');

run('diets', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T07:30:00');
  await t.user({});
  const r = await page.evaluate(() => {
    const was = S.prep, D = window.__diets5931, out = {};
    const withPrefs = (v, f) => { S.prep = { ...(was || {}), ...v }; try { return f(prefs()); } finally { S.prep = was; } };
    const pool = (v) => withPrefs(v, () => Object.fromEntries(mealTypes.map((m) => [m, picks(m).length])));
    out.vegan = pool({ vegan: true }); out.gf = pool({ glutenFree: true }); out.df = pool({ dairyFree: true });
    // Nothing unsafe gets through, for the setup filters and the eating styles.
    out.badVegan = withPrefs({ vegan: true }, () => recipes.filter((x) => recipeAllowed(x) && x[2].some(([n]) => D.MEAT[n] || D.ANIMAL[n] || D.DAIRY[n])).map((x) => x[1]));
    out.badGF = withPrefs({ glutenFree: true }, () => recipes.filter((x) => recipeAllowed(x) && x[2].some(([n]) => D.GLUTEN[n])).map((x) => x[1]));
    out.badDF = withPrefs({ dairyFree: true }, () => recipes.filter((x) => recipeAllowed(x) && x[2].some(([n]) => D.DAIRY[n])).map((x) => x[1]));
    out.styleVegan = withPrefs({ diet526: 'vegan' }, () => ['Skyr with pumpkin seeds', 'Club sandwich', 'Halifax donair'].filter((n) => { const x = recipes.find((y) => y[1] === n); return x && recipeAllowed(x); }));
    out.styleVeg = withPrefs({ diet526: 'vegetarian' }, () => ['Club sandwich', 'Halifax donair'].filter((n) => { const x = recipes.find((y) => y[1] === n); return x && recipeAllowed(x); }));
    out.porkFree = withPrefs({ includePork: false }, () => recipes.filter((x) => recipeAllowed(x) && x[2].some(([n]) => D.PORK[n])).map((x) => x[1]));
    // A real vegan dish that was not on the reviewed list is now offered.
    out.dal = withPrefs({ vegan: true }, () => recipeAllowed(recipes.find((x) => x[1] === 'Dal tadka')));
    // Allergies still win over the ingredient table.
    out.peanutAllergy = withPrefs({ vegan: true, allergies516: ['peanuts'] }, () => recipeAllowed(recipes.find((x) => x[1] === 'Peanut butter overnight oats')));
    // New food and dishes.
    out.soy = foods.find((f) => f[0] === 'soy milk');
    out.newDishes = ['Peanut butter overnight oats', 'Tofu scramble on toast', 'Crispy sesame tofu bites', 'Soy milk and banana'].filter((n) => recipes.some((x) => x[1] === n)).length;
    out.cup = recipeMeasure('soy milk', 250, 'kitchen');
    // Sides: soy milk not milk for vegans, nothing on keto.
    const sides = (v) => withPrefs(v, () => { const s = new Set(); recipes.forEach((x) => { for (const m of x[4]) if (m !== 'Snack') recipeItems(x, m, true).forEach((q) => q.side && s.add(q.name)); }); return [...s]; });
    out.veganSides = sides({ vegan: true }); out.ketoSides = sides({ diet526: 'keto' }); out.lowcarbSides = sides({ diet526: 'lowcarb' }); out.plainSides = sides({});
    out.bothMilks = recipes.some((x) => x[4].some((m) => { const n = recipeItems(x, m, true).filter((q) => q.side).map((q) => q.name); return n.includes('milk') && n.includes('soy milk'); }));
    return out;
  });
  assert(r.vegan.Breakfast >= 28 && r.vegan.Lunch >= 70 && r.vegan.Snack >= 35 && r.vegan.Dinner >= 50, 'vegan choice: ' + JSON.stringify(r.vegan));
  assert(r.gf.Breakfast >= 40 && r.gf.Lunch >= 100 && r.gf.Dinner >= 100, 'gluten-free choice: ' + JSON.stringify(r.gf));
  assert(r.df.Breakfast >= 60 && r.df.Lunch >= 140 && r.df.Dinner >= 140, 'dairy-free choice: ' + JSON.stringify(r.df));
  assert.deepStrictEqual(r.badVegan, [], 'no animal foods for vegans');
  assert.deepStrictEqual(r.badGF, [], 'no gluten for gluten-free');
  assert.deepStrictEqual(r.badDF, [], 'no dairy for dairy-free');
  assert.deepStrictEqual(r.styleVegan, [], 'Vegan style blocks skyr, club sandwich, donair');
  assert.deepStrictEqual(r.styleVeg, [], 'Vegetarian style blocks club sandwich and donair');
  assert.deepStrictEqual(r.porkFree, [], 'pork-free skips baked beans, pea soup, club sandwich');
  assert(r.dal, 'Dal tadka is offered to vegans');
  assert(!r.peanutAllergy, 'peanut allergy still blocks peanut butter oats');
  assert(r.soy && r.soy[1] === 43 && r.soy[2] === 2.6, 'soy milk from Health Canada');
  assert.strictEqual(r.newDishes, 4, 'new plant-based dishes added');
  assert(/cup/.test(r.cup), 'soy milk measures in cups: ' + r.cup);
  assert(r.veganSides.includes('soy milk') && !r.veganSides.includes('milk'), 'vegans get soy milk, not milk: ' + r.veganSides);
  assert.deepStrictEqual(r.ketoSides, [], 'no sides on keto');
  assert(r.lowcarbSides.every((n) => /milk$/.test(n)), 'low carb only gets a drink: ' + r.lowcarbSides);
  assert(r.plainSides.includes('milk') && !r.plainSides.includes('soy milk'), 'others get milk: ' + r.plainSides);
  assert(!r.bothMilks, 'never milk and soy milk together');
});
