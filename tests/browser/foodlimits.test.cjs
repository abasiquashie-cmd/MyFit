// 7.46.1 Food limits (dishes, cooking steps and seasonings), judged by this file's own word lists and not the app's tables: Tourtière (a pork pie) was added without
// being classed in diets.js and allergy.js, so vegetarians and people with a wheat or milk allergy could get it.
const { run } = require('./helpers.cjs');
const HAS = {
  wheat: 'tourti|pie crust|toast|\\bbread|bagel|baguette|\\bbun\\b|\\broll\\b|pasta(?! sauce)|spaghetti|macaroni|kraft|egg noodles|soba|flour(?<!chickpea flour)|semolina|bulgur|pita|roti|cracker|pancake|muffin|perog|cereal|soy sauce|miso|gochujang|bannock|donair|cheeseburger|sandwich|chicken fingers|gravy|meatloaf|ginger beef|tomato soup|hot dog|sausage',
  milk: 'tourti|(?<!coconut |soy )milk|(?<!peanut )butter|cheese|cheddar|mozzarella|parmesan|feta|paneer|ricotta|yogurt|skyr|cream|kraft|mashed potatoes|perog|pancake|donair|protein powder|tomato soup',
  eggs: '\\begg(?!plant)|mayonnaise|coleslaw|pancake|meatloaf|perog|breaded|chicken fingers|tourti',
  fish: 'salmon|tuna|\\bcod\\b|fish|sardine|kimchi|\\bpho\\b', shellfish: 'shrimp|kimchi', soy: 'tofu|\\bsoy|tempeh|miso|gochujang|kimchi|chili bean|ginger beef|protein powder',
  sesame: 'sesame|tahini|hummus|montreal bagel', peanuts: 'peanut', treeNuts: 'almond|walnut|cashew|pecan|pistachio|granola',
  meat: 'tourti|bacon|beef|chicken|donair|gravy|pork|turkey|hot dog|lamb|meatloaf|smoked meat|pea soup|\\bpho\\b|sausage|\\bham\\b|club sandwich|cheeseburger|baked beans',
  pork: 'tourti|(?<!turkey )bacon|pork|\\bham\\b|sausage|hot dog|pea soup|baked beans|club sandwich'
};
/* Foods with nothing to class: no meat, fish, egg, milk, gluten. A new recipe's food goes here or in the tables in diets.js (and allergy.js). */
const PLAIN = ('white rice|black beans|salsa|avocado|bell pepper|onion|olive oil|rice and peas|broccoli|plantain|spinach|tomato pasta sauce|quinoa|cucumber|tomato|tofu|chickpeas|potato|green beans|banana|blueberries|almonds|' +
  'lentils|apple|peanut butter|cumin|turmeric|garam masala|thyme|oregano|cinnamon|chickpea flour|kidney beans|cabbage|lime juice|curry powder|garlic|basil|lemon juice|peach|rice flakes dry|peanuts|eggplant|mango|cardamom|' +
  'sugar|carrots|vinegar|coconut milk|cilantro|cornmeal dry|salsa verde|chipotle|zucchini|corn|chili powder|parsley|olives|capers|tahini|fava beans|nori|green onion|ginger|peas|mushrooms|rice paper dry|lettuce|' +
  'black eyed peas|berbere|sweet potato|baking powder|split peas cooked|celery|maple syrup|okra|pumpkin|ackee canned|coconut grated|pinto beans|nopales|white beans|carrot|walnuts|black pepper|dill|sumac|sesame oil|' +
  'cashews|pear|soybean sprouts|pineapple|collard greens|cloves|brown rice|serrano pepper|black eyed peas dry|jam|ketchup|mixed vegetables|hummus|green salad|hemp seeds|pecans|strawberries|raspberries|coffee black|kale|' +
  'tempeh|mustard|arugula|sauerkraut|asparagus|cauliflower|brussels sprouts|bok choy|pumpkin seeds|soy milk').split('|');

run('foodlimits', async (t) => {
  const { page, assert } = t; const ev = (f, a) => page.evaluate(f, a);
  page.setDefaultTimeout(30000);
  await t.at('2026-12-28T09:00:00');
  await t.user({ coach: 16 });

  // Every food in a recipe has been classed. If this fails, put the new food in the right lists before anything else.
  const unclassed = await ev((PLAIN) => { const T = __diets5931, ok = new Set(PLAIN), out = new Set(); recipes.forEach((r) => r[2].forEach(([f]) => { if (!ok.has(f) && !T.MEAT[f] && !T.ANIMAL[f] && !T.DAIRY[f] && !T.GLUTEN[f] && !T.PORK[f]) out.add(f); })); return [...out]; }, PLAIN);
  assert.deepStrictEqual(unclassed, [], 'new foods that nobody has classed for diets and allergies');

  const bad = await ev((HAS) => {
    const base = S.prep, out = {};
    const look = (label, p, keys) => {
      S.prep = { ...base, includePork: true, allergies516: [], ...p };
      const re = keys.map((k) => new RegExp(HAS[k], 'i')), hit = recipes.filter((r) => recipeAllowed(r) && r[2].some(([f]) => re.some((x) => x.test(f)))).map((r) => r[1]);
      if (hit.length) out[label] = hit;
    };
    ['wheat', 'milk', 'eggs', 'fish', 'shellfish', 'soy', 'sesame', 'peanuts', 'treeNuts'].forEach((k) => look(k + ' allergy', { allergies516: [k] }, [k]));
    look('vegetarian', { diet526: 'vegetarian' }, ['meat', 'fish', 'shellfish']); look('pescatarian', { diet526: 'pescatarian' }, ['meat']);
    ['vegan', 'diet'].forEach((k) => look('vegan ' + k, k === 'vegan' ? { vegan: true } : { diet526: 'vegan' }, ['meat', 'fish', 'shellfish', 'milk', 'eggs']));
    look('gluten-free', { glutenFree: true }, ['wheat']); look('dairy-free', { dairyFree: true }, ['milk']); look('no pork', { includePork: false }, ['pork']);
    S.prep = base; return out;
  }, HAS);
  assert.deepStrictEqual(bad, {}, 'no dish breaks a limit');
  assert(await ev(() => { const b = S.prep; S.prep = { ...b, includePork: true }; const r = recipeAllowed(recipes.find((x) => x[1] === 'Tourtière with green salad')); S.prep = b; return r; }), 'still there for people who eat it');

  // Someone already has it planned, or picked it, and then sets a limit: it goes.
  const kept = await ev(() => {
    const i = recipes.findIndex((r) => r[1] === 'Tourtière with green salad'), d = addDays518(today(), 2), out = [];
    for (const p of [{ allergies516: ['wheat'] }, { allergies516: ['milk'] }, { diet526: 'vegetarian' }, { includePork: false }, { glutenFree: true }, { lowSalt680: true }]) {
      S.prep = { ...prefs(), allergies516: [], diet526: '', includePork: true, glutenFree: false, lowSalt680: false }; S.manualPlan = { [d + '|Dinner']: i }; save();
      if (planned(d, 'Dinner').i !== i) out.push('not planned to begin with');
      S.prep = { ...S.prep, ...p }; save(); if (planned(d, 'Dinner').i === i) out.push(JSON.stringify(p));
    }
    S.manualPlan = {}; S.prep = { ...S.prep, lowSalt680: false, allergies516: [] }; save(); return out;
  });
  assert.deepStrictEqual(kept, [], 'a planned Tourtière is replaced');

  // Québécois cooking steps don't add an ingredient the dish doesn't list
  const steps = await ev(() => { const r = recipes.find((x) => x[1] === 'Pâté au saumon'); return { listed: r[2].map((x) => x[0]), steps: recipeSteps548[r[1]].m.join(' ') }; });
  assert(!steps.listed.includes('milk') && !/\b(milk|butter|cream)\b/i.test(steps.steps), 'no milk in the steps of a dish people with a milk allergy can get');

  // "Less salt" leaves out the ready-made salty dishes
  const salty = await ev(() => { const b = S.prep; S.prep = { ...b, includePork: true, lowSalt680: true }; const out = recipes.filter((r) => /tourtière with|soupe aux pois with|pea soup with|cretons|poutine|club sandwich|burger and fries|fish and chips/i.test(r[1])).map((r) => [r[1], recipeAllowed(r)]); const left = Object.fromEntries(mealTypes.map((m) => [m, picks(m).length])); S.prep = b; return { out, left }; });
  assert(salty.out.length >= 8, 'found them: ' + salty.out.length); assert.deepStrictEqual(salty.out.filter((x) => x[1]), [], 'none is offered');
  assert(salty.left.Breakfast >= 60 && salty.left.Lunch >= 120 && salty.left.Dinner >= 120, 'plenty left: ' + JSON.stringify(salty.left));

  // The method and seasonings follow the limits too. Many dishes name an extra in the steps ("Flavour finish: sesame seeds and a
  // splash of soy sauce"), so a person with a sesame allergy was told to add sesame to a dish that passed the ingredient check.
  await t.tab('Planner'); await ev(() => openRecipeDetail(3, false)); await page.waitForFunction(() => window.recipeSteps548 && cookSteps(recipes.find((r) => r[1] === 'Egg rice bowl')).join(' ').includes('Flavour finish'));
  const said = await ev(() => {
    const NOT = /\b(peanut|almond|cashew|nut) butter\b|\b(coconut|soy|oat) (milk|cream)\b|coconut cream|chickpea flour|so the flour hydrates|(rice|zucchini) noodles|beef slices on the noodles|egg-like|without the ham|ham-like/gi;
    const W = {
      sesame: /sesame|tahini|furikake/i, soy: /\bsoy|tofu|edamame|teriyaki|hoisin|katsu|miso|worcester/i, wheat: /\bsoy sauce|worcester|\bbread\b|(with|on) toast|\bflour\b|crumbs|panko|crouton|noodle|pasta|couscous|cracker|baguette|pita|naan|roti|katsu|hoisin|oyster|tortilla/i,
      milk: /yogurt|parmesan|feta|cheddar|cheese|\bmilk\b|\bbutter\b|\bcream\b|ghee|paneer|mozzarella/i, eggs: /\beggs?\b|mayo/i, fish: /\bfish|worcester|anchov|bonito|katsu/i, shellfish: /oyster|shrimp|prawn|crab/i,
      peanuts: /peanut/i, treeNuts: /almond|walnut|cashew|pecan|pistachio|hazelnut/i, meat: /worcester|anchov|fish sauce|oyster|bacon|\bham\b|chorizo|\blard\b|pancetta|prosciutto|bonito|(chicken|beef) (stock|broth)/i, pork: /bacon|\bham\b|chorizo|\blard\b|pancetta|prosciutto/i, honey: /honey/i
    };
    const L = { vegetarian: [{ diet526: 'vegetarian' }, ['meat']], vegan: [{ vegan: true }, ['meat', 'milk', 'eggs', 'honey']], 'vegan style': [{ diet526: 'vegan' }, ['meat', 'milk', 'eggs', 'honey']],
      'gluten-free': [{ glutenFree: true }, ['wheat']], 'dairy-free': [{ dairyFree: true }, ['milk']], 'no pork': [{ includePork: false }, ['pork']],
      several: [{ allergies516: ['sesame', 'soy', 'wheat', 'milk', 'eggs', 'fish'] }, ['sesame', 'soy', 'wheat', 'milk', 'eggs', 'fish']] };
    ['sesame', 'soy', 'wheat', 'milk', 'eggs', 'fish', 'shellfish', 'peanuts', 'treeNuts'].forEach((k) => { L[k + ' allergy'] = [{ allergies516: [k] }, [k]]; });
    const base = S.prep, free = { ...prefs(), includePork: true, allergies516: [], diet526: '', vegan: false, glutenFree: false, dairyFree: false }, bad = [], odd = [], changed = {}, short = [];
    const lines = (r) => [...cookSteps(r), ...seasonings531(r).map((z) => z.k + ': ' + (z.t || z.s)), ...heat531(r)];
    recipes.forEach((r) => {
      S.prep = free; const all = lines(r), n = cookSteps(r).length;
      for (const k in L) {
        S.prep = { ...free, ...L[k][0] }; if (!recipeAllowed(r)) continue;
        const own = r[2].map((x) => x[0]).join(' | ');
        lines(r).forEach((x) => {
          const y = x.replace(NOT, ''); L[k][1].forEach((w) => { if (W[w].test(y)) bad.push(k + ' | ' + r[1] + ' | ' + x); });
          if (!all.includes(x)) { changed[k] = (changed[k] || 0) + 1; if (/,\s*[.,;]|:\s*(,|\.|and |or )|\b(and|or)\s*[.,;]|\s{2}|\(\s*\)|^\s*$|[\u0001\u0002]|, (and|or) (and|or) /.test(x)) odd.push(x); }
        });
        if (cookSteps(r).length < n) short.push(k + ' ' + r[1]);
      }
    });
    S.prep = base; return { bad, odd, changed, short };
  });
  assert.deepStrictEqual(said.bad, [], 'no step or seasoning names a food the person has ruled out');
  assert.deepStrictEqual(said.odd, [], 'the shortened lines still read properly');
  assert.deepStrictEqual(said.short, [], 'no cooking step disappears');
  assert(said.changed['sesame allergy'] >= 15 && said.changed['soy allergy'] >= 15 && said.changed['milk allergy'] >= 5, JSON.stringify(said.changed));

  // On the page, read aloud, and on the spice list; and people without a limit still get the full recipe.
  const page1 = async (al) => {
    await ev((al) => { S.prep = { ...prefs(), includePork: true, diet526: '', allergies516: al }; save(); openRecipeDetail(recipes.findIndex((r) => r[1] === 'Egg rice bowl'), false); }, al);
    await page.waitForTimeout(400); return ev(() => document.getElementById('fullRecipe').textContent);
  };
  assert(/Sesame seeds/.test(await page1([])), 'everyone else keeps the sesame seeds');
  assert(!/sesame/i.test(await page1(['sesame'])), 'no sesame on the page with a sesame allergy');
  assert(!/soy sauce/i.test(await page1(['soy'])), 'no soy sauce with a soy allergy');
  const aloud = await ev(() => { const i = recipes.findIndex((r) => r[1] === 'Egg rice bowl'), out = []; const was = speechSynthesis.speak; speechSynthesis.speak = (u) => out.push(u.text); cookSteps(recipes[i]).forEach((x, k) => speakCook(i, k)); speechSynthesis.speak = was; return [out.length, out.join(' ')]; });
  assert(aloud[0] >= 4 && !/soy sauce/i.test(aloud[1]), 'nor when it is read aloud: ' + aloud);
});
