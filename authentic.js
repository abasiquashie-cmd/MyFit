/* MyFit 5.89.0: authenticity fixes for world-cuisine recipes (Abasi's Dec 13 review).
   - Authentic cuts: braised, curried, grilled and rice dishes use chicken thighs, not breast.
   - Signature ingredients and steps (scotch bonnet, green seasoning, holy basil, galangal, lemongrass, curry leaves, saffron, whole spices).
   - Anything that is an allergen is a real ingredient, so allergy filters still see it. */
(function () {
  'use strict';
  var THIGH = 'chicken thighs skinless';
  var SWAP = ['Jamaican brown stew chicken', 'Trinidad curry chicken', 'Pad kra pao chicken', 'Tom kha gai', 'Chicken cacciatore',
    'Chicken biryani adaptation', 'Chicken pepper fry', 'Chicken teriyaki', 'Japanese oyakodon', 'Turkish chicken kebab', 'Chicken saag',
    'Nigerian jollof rice adaptation', 'West African peanut stew', 'Chicken souvlaki'];
  var ADD = { 'Pad kra pao chicken': ['fish sauce', 6], 'Tom kha gai': ['fish sauce', 10], 'Som tam adaptation': ['fish sauce', 10] };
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
  };

  function swapRecipes() {
    if (typeof recipes === 'undefined') return;
    recipes.forEach(function (r) {
      if (!r || r.auth589 || !Array.isArray(r[2])) return;
      var sw = SWAP.indexOf(r[1]) >= 0, add = ADD[r[1]];
      if (!sw && !add) return;
      r.auth589 = true;
      if (sw) r[2] = r[2].map(function (x) { return x[0] === 'chicken breast' ? [THIGH, x[1]] : x; });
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
