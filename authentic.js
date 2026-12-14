/* MyFit 5.89.0: authenticity fixes for world-cuisine recipes (Abasi's Dec 13 review).
   - Authentic cuts: braised, curried, grilled and rice dishes use chicken thighs, not breast.
   - Signature ingredients and steps (scotch bonnet, green seasoning, holy basil, galangal, lemongrass, curry leaves, saffron, whole spices).
   - Anything that is an allergen is a real ingredient, so allergy filters still see it. */
(function () {
  'use strict';
  var THIGH = 'chicken thighs skinless';
  var SWAP = ['Jamaican brown stew chicken', 'Trinidad curry chicken', 'Pad kra pao chicken', 'Tom kha gai', 'Chicken cacciatore',
    'Chicken biryani adaptation', 'Chicken pepper fry', 'Chicken teriyaki', 'Japanese oyakodon', 'Turkish chicken kebab', 'Chicken saag',
    'Nigerian jollof rice adaptation', 'West African peanut stew', 'Chicken souvlaki',
    'Chicken and cashew stir fry', 'Japanese curry rice adaptation', 'Chicken tikka masala with rice'];
  var ADD = { 'Pad kra pao chicken': ['fish sauce', 6], 'Tom kha gai': ['fish sauce', 10], 'Som tam adaptation': ['fish sauce', 10] };
  var REPL = {
    'Chilaquiles verdes': [['cheddar cheese', 'feta']], 'Esquites': [['cheddar cheese', 'feta']],
    'Chicken quesadilla': [['cheddar cheese', 'mozzarella']], 'Calabacitas': [['cheddar cheese', 'mozzarella']], 'Molletes': [['cheddar cheese', 'mozzarella']]
  };
  var DATA = {
    'Jamaican brown stew chicken': {
      m: { 0: 'Make a quick green seasoning: chop 2 green onions, the garlic and a few sprigs of thyme. Toss the chicken pieces with it, the salt, pepper, allspice, garlic powder and the soy sauce. Marinate at least 30 minutes (overnight in the fridge is better).',
           3: 'Return the chicken with half a cup of water and 1 whole scotch bonnet pepper (do not let it burst: it gives flavour without the full heat). Cover and simmer 20 to 25 minutes, until the sauce is thick and the chicken reaches 74°C / 165°F. Take the pepper out before serving.' },
      zadd: [['Scotch bonnet pepper', '1 whole, left unbroken in the pot, removed before serving'], ['Green onion', '2 stalks, in the marinade']]
    },
    'Trinidad curry chicken': {
      m: { 0: 'Cut the chicken into pieces. Make a green seasoning: finely chop 2 green onions, a handful of cilantro (or culantro, called chadon beni) and a little hot pepper. Rub it into the chicken with the salt and the minced garlic and marinate at least 30 minutes. Cube the potato.',
           4: 'Add the potato, thyme and enough water to almost cover. Simmer covered 25 to 30 minutes, until the potato is soft, the gravy is thick and the chicken reaches 74°C / 165°F.' },
      zadd: [['Green seasoning', 'green onion, culantro or cilantro, hot pepper, in the marinade']]
    },
    'Pad kra pao chicken': {
      m: { 1: 'Mix the soy sauce with the sugar, the fish sauce and 1 tablespoon of water (oyster sauce is traditional too, if you have it).',
           2: 'Pound or finely chop the garlic with 2 to 5 fresh bird’s-eye chilies (chili powder is the stand-in if you cannot find them). Heat the oil in a pan over high and stir them 15 seconds until fragrant; do not let them burn.',
           4: 'Add the sauce and stir 1 minute, then turn off the heat and stir in a big handful of Thai holy basil (kra pao) until it wilts. Sweet Thai basil is the usual stand-in; Italian basil is not the same.' },
      zset: [['Fresh bird’s-eye chilies', '2 to 5, pounded with the garlic'], ['Sugar', 0.5], ['Finish', 'lime, and a crisp fried egg (khai dao) on top']]
    },
    'Tom kha gai': {
      m: { 0: 'Slice the galangal (or ginger), mushrooms and chicken thinly. Bruise the lemongrass with the back of a knife and cut it in 3 pieces.',
           1: 'Put the coconut milk, galangal or ginger, lemongrass, 3 torn makrut lime leaves and 1 cup of water in a pot and bring to a gentle simmer over medium. Simmer 5 minutes so the aromatics flavour the broth.',
           3: 'Turn off the heat and stir in the lime juice, fish sauce and a pinch of sugar. Lime goes in last because it turns bitter if boiled.',
           4: 'Taste: it should be creamy, sour, salty and a little spicy. Flavour finish: cilantro and a bruised bird’s-eye chili. Pick out the lemongrass, galangal and leaves as you eat; they are for flavour only.' },
      zset: [['Galangal', '3 thin slices (ginger is the stand-in)'], ['Lemongrass', '1 stalk, bruised and cut in 3'], ['Makrut lime leaves', '3, torn'], ['Bird’s-eye chili', '1 to 2, bruised, to taste'], ['Sugar', 0.25], ['Finish', 'cilantro']]
    },
    'Som tam adaptation': {
      zset: [['Note', 'green papaya is the traditional base; carrot and cabbage stand in here'], ['Sugar', 0.5], ['Chili flakes', 'a pinch, or fresh bird’s-eye chili'], ['Finish', 'extra lime']]
    },
    'Chicken cacciatore': {
      m: { 1: 'Heat the oil in a pan over medium-high. Brown the chicken 4 minutes a side until golden, then set aside. It finishes cooking in the sauce.',
           4: 'Return the chicken, cover and simmer 20 to 25 minutes until it reaches 74°C / 165°F and the sauce is thick.' }
    },
    'Chicken biryani adaptation': {
      m: { 1: 'Slice the onion thinly. Heat the oil in a pot over medium. Fry the whole spices 30 seconds until fragrant, then cook the onion 10 to 12 minutes until deep golden. Remove half for the top.',
           3: 'Spread the cooked rice over the chicken. Drizzle with the saffron water, sprinkle with the rest of the garam masala and the saved onions, and add 2 tablespoons of water.' },
      zadd: [['Whole spices', '1 cardamom pod, 1 clove, a small cinnamon stick and a bay leaf, fried in the oil first'], ['Saffron', 'a pinch soaked in 2 tablespoons of warm water']]
    },
    'Chicken pepper fry': {
      m: { 1: 'Heat the oil in a pan over medium. Add a sprig of curry leaves and ¼ tsp fennel seeds for 15 seconds until they crackle. Cook the sliced onion 6 to 8 minutes until golden, then the minced garlic 30 seconds.' },
      zadd: [['Curry leaves', '1 sprig, fried in the oil first'], ['Fennel seeds', 0.25]]
    },
    'Nigerian jollof rice adaptation': {
      m: { 0: 'Blend the tomato, bell pepper, ½ scotch bonnet pepper and a little of the onion until smooth. Use less scotch bonnet for a milder jollof.' },
      zadd: [['Scotch bonnet pepper', '½, blended with the tomato (replaces the chili powder)']]
    },
    'West African peanut stew': {
      zadd: [['Scotch bonnet pepper', '½, left whole in the stew and removed before serving']]
    }
    ,
    'Frijoles de la olla': {
      m: { 1: 'Put the beans with their liquid (or rinsed, plus 1 cup of water) in a pot with the onion, garlic, a sprig of epazote (or a few cilantro stems) and salt.' },
      zset: [['Salt', 0.25], ['Epazote', '1 sprig, simmered with the beans (cilantro stems if you cannot find it)'], ['Finish', 'lime, raw onion, hot sauce']]
    },
    'Chilaquiles verdes': {
      m: { 4: 'Top the chilaquiles with the eggs and crumbled feta (it stands in for cotija) and serve right away. Flavour finish: sliced raw onion, chopped cilantro and a squeeze of lime.' },
      zadd: [['Cheese', 'feta crumbles like cotija; queso fresco or cotija are traditional']]
    },
    'Esquites': {
      m: { 3: 'Top with crumbled feta (it stands in for cotija). Flavour finish: an extra pinch of chili powder, chopped cilantro and a lime wedge.' },
      zadd: [['Cheese', 'feta stands in for cotija']]
    },
    'Chicken quesadilla': { zadd: [['Cheese', 'mozzarella melts like Oaxaca cheese, the traditional filling']] },
    'Calabacitas': { zadd: [['Poblano or green chile', '1, roasted, peeled and chopped, if you can find one (traditional)'], ['Cheese', 'mozzarella stands in for queso fresco or Chihuahua']] },
    'Molletes': { zadd: [['Cheese', 'mozzarella stands in for Chihuahua or Oaxaca cheese']] },
    'Huevos rancheros': { zadd: [['Tortillas', 'corn tortillas, lightly fried in the oil first, are traditional']] },
    'Sopa de tortilla': { zadd: [['Dried chile', '1 toasted guajillo or pasilla, blended in (the chipotle is the stand-in)']] },
    'Caprese toast': {
      m: { 4: 'Flavour finish: a pinch of chili flakes and your best olive oil.' },
      zset: [['Salt', 'a pinch on the tomato'], ['Black pepper', 0.0625], ['Finish', 'good olive oil, fresh basil']]
    },
    'Insalata caprese': {
      m: { 3: 'Tuck in the basil leaves and drizzle with your best olive oil just before serving. Flavour finish: flaky salt and a little more basil.' },
      zset: [['Salt', 0.125], ['Black pepper', 0.0625], ['Finish', 'good olive oil, fresh basil']]
    },
    'Bruschetta al pomodoro': {
      m: { 4: 'Spoon the tomatoes on top and drizzle with the rest of the oil. Flavour finish: a little more fresh basil.' },
      zset: [['Salt', 0.125], ['Black pepper', 0.0625], ['Dried oregano', 'a pinch, optional'], ['Finish', 'fresh basil']]
    },
    'Pasta aglio e olio': {
      m: { 4: 'Season with salt and pepper and toss in the parsley. Flavour finish: a little more chopped parsley.' },
      zset: [['Salt', 0.25], ['Black pepper', 0.0625], ['Note', 'chili is in the ingredients'], ['Finish', 'fresh parsley']]
    },
    'Pasta alla Norma': { zadd: [['Ricotta salata', 'a firm, salty ricotta shaved on top is traditional; feta is a close stand-in']] },
    'Pasta e ceci': {
      m: { 1: 'Heat the oil in a pot over medium. Add the drained chickpeas with a sprig of rosemary, the oregano, garlic powder and chili flakes and stir 1 minute until the spices smell toasty. Take the rosemary out before serving.' },
      zadd: [['Rosemary', '1 sprig, simmered with the chickpeas (traditional)']]
    },
    'Mapo tofu adaptation': {
      m: { 5: 'Flavour finish: sliced green onion and a generous pinch of freshly toasted, ground Sichuan pepper. The numbing tingle (m\u00e1l\u00e0) is what makes mapo tofu.' },
      zset: [['Sichuan pepper', '\u00bd tsp, toasted and freshly ground: the numbing tingle that defines mapo tofu'], ['Sugar', 0.25], ['Note', 'chili bean paste (doubanjiang) is salty; no extra salt']]
    },
    'Chinese smashed cucumber': { zadd: [['Black vinegar', 'Chinkiang black vinegar is traditional; rice vinegar works too']] },
    'Miso soup with tofu': {
      m: { 1: 'Put 2 cups of water in a pot with a 5 cm piece of kombu if you have it (the classic vegetarian dashi). Bring to a gentle simmer and take the kombu out just before it boils. Add the tofu and nori and simmer 2 minutes.' },
      zadd: [['Seaweed', 'wakame is traditional in miso soup; nori stands in here']]
    },
    'Japanese oyakodon': { zadd: [['Mirin', '1 tablespoon in place of the sugar, if you have it (sweet rice seasoning)']] },
    'Chicken tikka masala with rice': { zadd: [['Kasuri methi', '1 tsp dried fenugreek leaves, crushed in at the end (traditional)']] },
    'Lemon rice': { zadd: [['Curry leaves', '1 sprig, fried with the cumin (traditional)']] },
    'Cabbage poriyal': { zadd: [['Curry leaves', '1 sprig, fried with the cumin (traditional)']] },
    'Rava upma \u00b7 savoury semolina': { zadd: [['Curry leaves', '1 sprig, fried with the cashews (traditional)']] },
    'Poha': { zadd: [['Curry leaves', '1 sprig, fried with the peanuts (traditional)']] },
    'Pasta puttanesca': { zadd: [['Anchovy fillets (contains fish)', 'optional: 2 fillets melted into the oil with the garlic, as in the traditional version']] }
  };

  function swapRecipes() {
    if (typeof recipes === 'undefined') return;
    recipes.forEach(function (r) {
      if (!r || r.auth589 || !Array.isArray(r[2])) return;
      var sw = SWAP.indexOf(r[1]) >= 0, add = ADD[r[1]];
      if (!sw && !add && !REPL[r[1]]) return;
      r.auth589 = true;
      if (sw) r[2] = r[2].map(function (x) { return x[0] === 'chicken breast' ? [THIGH, x[1]] : x; });
      if (REPL[r[1]]) r[2] = r[2].map(function (x) { var t = REPL[r[1]].filter(function (p) { return p[0] === x[0]; })[0]; return t ? [t[1], x[1]] : x; });
      if (add && !r[2].some(function (x) { return x[0] === add[0]; })) r[2].push(add.slice());
    });
  }

  function patchSteps(v) {
    if (!v) return;
    Object.keys(DATA).forEach(function (k) {
      var d = DATA[k], e = v[k];
      if (!e || e.auth589) return;
      e.auth589 = true;
      if (d.m && e.m) Object.keys(d.m).forEach(function (i) { if (i < e.m.length) e.m[i] = d.m[i]; });
      if (d.zset) e.z = d.zset.map(function (z) { return z.slice(); });
      else if (d.zadd) e.z = d.zadd.map(function (z) { return z.slice(); }).concat(e.z || []);
    });
  }

  swapRecipes();
  var d0 = Object.getOwnPropertyDescriptor(window, 'recipeSteps548');
  if (d0 && d0.set) {
    Object.defineProperty(window, 'recipeSteps548', {
      configurable: true, get: d0.get,
      set: function (v) { d0.set.call(window, v); try { patchSteps(v); } catch (e) { /* keep original steps */ } }
    });
    patchSteps(d0.get.call(window));
  } else {
    var cur = window.recipeSteps548; patchSteps(cur);
    Object.defineProperty(window, 'recipeSteps548', {
      configurable: true, get: function () { return cur; },
      set: function (v) { cur = v; try { patchSteps(v); } catch (e) { /* keep original steps */ } }
    });
  }
})();
