/* Rep Your World 7.42.0 - Québécois cuisine.
   Eleven everyday Québec dishes (cretons, pâté chinois, tourtière, ragoût de boulettes, fèves au lard, soupe aux pois,
   pouding chômeur, crêpes, pâté au saumon, plus vegetarian soup and beans) under their own cuisine, so they can be picked
   in "Foods you like" and show up in the weekly plan. Foods come from the existing food list; nothing new to download. */
(function () {
  'use strict';
  if (typeof foods === 'undefined' || typeof recipes === 'undefined') return;
  var Q = 'Québécois';
  var R = [
    [Q, 'Cretons on toast', [['whole wheat toast', 60], ['ground pork', 70], ['onion', 20], ['milk', 30]], 'Simmer ground pork with grated onion, milk and warm spices until the liquid is gone, mash it into a spread and serve on toast.', ['Breakfast', 'Snack']],
    [Q, 'Pâté chinois', [['lean ground beef', 130], ['corn', 100], ['potato', 220], ['milk', 30], ['butter', 8], ['onion', 30]], 'Brown the beef with onion, spread it in a dish, add corn, top with mashed potato and bake until golden.', ['Dinner']],
    [Q, 'Lighter pâté chinois with turkey', [['ground turkey', 130], ['corn', 100], ['potato', 150], ['cauliflower', 80], ['onion', 30]], 'Brown the turkey with onion, add corn, top with a potato and cauliflower mash and bake until golden.', ['Dinner']],
    [Q, 'Tourtière with green salad', [['tourtiere', 220], ['green salad', 120]], 'Bake the spiced pork pie until the crust is deep golden and serve a slice with a crisp green salad.', ['Lunch', 'Dinner']],
    [Q, 'Ragoût de boulettes', [['ground pork', 120], ['potato', 180], ['carrots', 80], ['onion', 40], ['flour dry', 12]], 'Brown spiced pork meatballs, then simmer them with potatoes, carrots and a flour-thickened broth until tender.', ['Dinner']],
    [Q, 'Fèves au lard on toast', [['baked beans', 200], ['whole wheat toast', 60], ['bacon', 16]], 'Warm the maple baked beans with a little crisp bacon and spoon them over toast.', ['Breakfast', 'Lunch']],
    [Q, 'Soupe aux pois with toast', [['pea soup', 300], ['whole wheat toast', 50]], 'Heat the split pea soup until steaming and serve with toast.', ['Lunch', 'Dinner']],
    [Q, 'Soupe aux pois (vegetarian)', [['split peas cooked', 200], ['carrots', 80], ['onion', 40], ['whole wheat toast', 50]], 'Simmer split peas with carrot and onion in water until soft, mash lightly and serve with toast.', ['Lunch', 'Dinner']],
    [Q, 'Fèves au lard (vegetarian)', [['white beans', 150], ['maple syrup', 10], ['tomato pasta sauce', 40], ['whole wheat toast', 60]], 'Bake white beans in tomato sauce with a little maple syrup until thick and serve on toast.', ['Breakfast', 'Lunch']],
    [Q, 'Pâté au saumon', [['salmon', 120], ['potato', 200], ['peas', 80], ['onion', 30]], 'Flake cooked salmon with onion and peas, top with mashed potato and bake until golden.', ['Dinner']],
    [Q, 'Pouding chômeur', [['flour dry', 40], ['maple syrup', 40], ['sugar', 15], ['butter', 10], ['milk', 80]], 'Bake a small cake batter in a hot maple sauce until it puffs and the sauce bubbles around it. A treat to share.', ['Snack']],
    [Q, 'Crêpes with maple and blueberries', [['pancake', 120], ['blueberries', 80], ['maple syrup', 15]], 'Cook thin crêpes until lightly golden, fold them and top with blueberries and a little maple syrup.', ['Breakfast']]
  ];
  var have = new Set(recipes.map(function (r) { return r[1]; })), added = [];
  R.forEach(function (r) {
    var ok = r[2].every(function (i) { return foods.some(function (f) { return f[0] === i[0]; }); });
    if (ok && !have.has(r[1])) { recipes.push(r); have.add(r[1]); added.push(r[1]); }
  });

  var Z = [['Salt', 0.25], ['Black pepper', 0.125]];
  var STEPS = {
    'Cretons on toast': ['Grate the onion. Put the ground pork, onion, milk, a pinch of cinnamon, a pinch of ground cloves, salt and pepper in a pot over medium heat and break the meat up with a spoon.', 'Bring to a gentle simmer and cook 25 to 30 minutes, stirring often, until the liquid is gone and the pork is 71°C / 160°F all the way through.', 'Mash the pork with a fork or potato masher, or pulse it briefly, until spreadable. Let it cool and set in the fridge for at least 1 hour.', 'Toast the bread and spread the cretons on thick. Keep leftovers covered in the fridge up to 4 days.'],
    'Pâté chinois': ['Heat the oven to 190°C / 375°F. Peel and cube the potatoes, cover with cold salted water, bring to a boil and cook 15 minutes until a knife slides in.', 'Meanwhile brown the beef with the chopped onion in a pan over medium-high heat, 7 to 8 minutes, breaking it up until no pink remains (71°C / 160°F). Season with salt and pepper.', 'Drain and mash the potatoes with the butter and milk.', 'Spread the beef in a baking dish, scatter the corn over it, then spread the mash on top and rough it up with a fork.', 'Bake 20 to 25 minutes until the top is golden at the edges. Rest 5 minutes before serving.'],
    'Lighter pâté chinois with turkey': ['Heat the oven to 190°C / 375°F. Boil the potato and cauliflower pieces together in salted water 15 minutes, until very tender.', 'Brown the turkey with the chopped onion over medium-high heat 7 to 8 minutes until no pink remains (74°C / 165°F). Season well.', 'Mash the potato and cauliflower with a splash of the cooking water.', 'Layer turkey, corn and mash in a dish. Bake 20 minutes until the top colours.'],
    'Tourtière with green salad': ['Heat the oven to 190°C / 375°F. If the pie is cold, warm a slice on a tray for 20 to 25 minutes until hot in the middle (74°C / 165°F) and the crust is crisp.', 'Toss the salad with a little oil and lemon or vinegar and a pinch of salt.', 'Serve the slice with the salad and a spoonful of ketchup or chutney if you like.'],
    'Ragoût de boulettes': ['Mix the ground pork with half the onion, salt, pepper, a pinch of cinnamon and a pinch of cloves. Roll into small balls.', 'Brown the meatballs in a heavy pot over medium-high heat 5 minutes, turning, then lift them out.', 'Cook the remaining onion in the pot 3 minutes. Stir in the flour for 1 minute, then pour in 3 cups of water, stirring, and bring to a simmer.', 'Add the potatoes, carrots and meatballs. Cover and simmer 30 minutes until the vegetables are tender and the meatballs are 71°C / 160°F inside.'],
    'Fèves au lard on toast': ['Warm the beans in a small pot over medium-low heat 5 to 6 minutes, stirring, until bubbling.', 'Crisp the bacon in a dry pan 3 to 4 minutes a side, drain and crumble.', 'Toast the bread, spoon the beans on top and scatter the bacon over.'],
    'Soupe aux pois with toast': ['Heat the soup in a pot over medium heat, stirring often, until it steams and bubbles gently, about 6 to 8 minutes. Thin with a splash of water if it is very thick.', 'Toast the bread and serve alongside.'],
    'Soupe aux pois (vegetarian)': ['Put the split peas, diced carrot and onion in a pot with 3 cups of water and a pinch of salt. Bring to a boil, then simmer partly covered 30 to 40 minutes until the peas fall apart.', 'Mash lightly with a spoon or blend a quarter of the soup for body. Season with salt, pepper and a little thyme.', 'Serve hot with toast.'],
    'Fèves au lard (vegetarian)': ['Heat the oven to 180°C / 350°F. Stir the drained white beans with the tomato sauce, maple syrup, a pinch of mustard powder, salt and pepper in a small dish.', 'Bake uncovered 25 to 30 minutes until the sauce is thick and bubbling at the edges.', 'Toast the bread and spoon the beans over.'],
    'Pâté au saumon': ['Heat the oven to 190°C / 375°F. Boil the potatoes in salted water 15 minutes, drain, keeping a little of the cooking water, and mash with a splash of it.', 'Bake or poach the salmon until it flakes easily (63°C / 145°F), about 12 minutes, then flake it.', 'Soften the chopped onion in a little oil 4 minutes. Mix with the salmon and peas and season with salt, pepper and dill if you have it.', 'Fill a baking dish with the salmon mix, top with the mash and bake 20 minutes until golden.'],
    'Pouding chômeur': ['Heat the oven to 180°C / 350°F. Warm the maple syrup with half the milk in a small pot until it just simmers and pour it into a small baking dish.', 'Beat the butter with the sugar, then stir in the flour and the rest of the milk to a thick batter.', 'Drop spoonfuls of batter over the hot syrup.', 'Bake 25 to 30 minutes until puffed and golden and the syrup is bubbling around the cake. Cool 10 minutes. This is a sweet treat, so share it.'],
    'Crêpes with maple and blueberries': ['Heat a non-stick pan over medium heat with a few drops of oil. Pour in a thin layer of batter and tilt to spread it.', 'Cook 1 to 2 minutes until the edges lift and the underside is lightly golden, then flip and cook 30 seconds.', 'Fold the crêpes, top with blueberries and drizzle with maple syrup.']
  };
  function merge(v) {
    if (!v || typeof v !== 'object') return;
    added.concat(Object.keys(STEPS)).forEach(function (n) { if (STEPS[n] && !v[n]) v[n] = { m: STEPS[n], z: Z }; });
  }
  try {
    var d0 = Object.getOwnPropertyDescriptor(window, 'recipeSteps548');
    if (d0 && d0.set && d0.get) {
      Object.defineProperty(window, 'recipeSteps548', { configurable: true, get: d0.get, set: function (v) { try { merge(v); } catch (e) { } d0.set.call(window, v); } });
      merge(d0.get.call(window));
    } else {
      var cur = window.recipeSteps548 || {}; merge(cur);
      Object.defineProperty(window, 'recipeSteps548', { configurable: true, get: function () { return cur; }, set: function (v) { try { merge(v); } catch (e) { } cur = v; } });
    }
  } catch (e) { }

  window.__quebec742 = { recipes: added };
})();
