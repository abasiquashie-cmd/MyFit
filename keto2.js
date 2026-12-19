/* 5.93.3 More keto meals.
   Keto had the fewest choices after vegan gluten-free (19 breakfasts, 28 lunches, 20 snacks,
   25 dinners). Adds 13 dishes that pass the Keto filter (carbs at most 20 percent of calories),
   most of them high in protein, using foods the app already has. Open to every diet; the usual
   filters (keto, vegetarian, pork, allergies) decide who sees them. */
(function () {
  'use strict';
  if (window.__keto5933 || typeof foods === 'undefined' || typeof recipes === 'undefined') return;
  window.__keto5933 = 1;
  var haveF = new Set(foods.map(function (f) { return f[0]; }));
  // [cuisine, name, ingredients [food, grams], method, meals]
  var NEW_RECIPES = [
    ['Mediterranean', 'Spinach and feta omelette', [['egg', 150], ['spinach', 60], ['feta', 30], ['olive oil', 5]],
      'Wilt the spinach in the oil in a non-stick pan over medium heat. Beat the eggs with a pinch of pepper, pour over the spinach and cook gently, lifting the edges, until almost set. Scatter the crumbled feta over one half, fold and cook 1 more minute.',
      ['Breakfast']],
    ['Everyday', 'Mushroom and Swiss omelette', [['egg', 150], ['mushrooms', 70], ['swiss cheese', 25], ['butter', 5]],
      'Cook the sliced mushrooms in the butter over medium-high heat for 4 to 5 minutes until browned. Pour in the beaten eggs, lower the heat and cook, lifting the edges, until almost set. Add the Swiss cheese, fold and cook until it melts.',
      ['Breakfast', 'Lunch']],
    ['Everyday', 'Avocado and egg breakfast plate', [['egg', 100], ['avocado', 100], ['spinach', 30], ['olive oil', 5]],
      'Fry or poach the eggs. Wilt the spinach in the oil with a pinch of salt. Serve with the sliced avocado, seasoned with salt, pepper and chili flakes if you like.',
      ['Breakfast']],
    ['Everyday', 'Smoked salmon scrambled eggs', [['egg', 150], ['smoked salmon', 50], ['butter', 5], ['green onion', 5]],
      'Melt the butter over low heat, add the beaten eggs and stir slowly until softly set. Take off the heat and fold in the torn smoked salmon and sliced green onion. Season with pepper; the salmon is already salty.',
      ['Breakfast']],
    ['Everyday', 'Steak with mushrooms and spinach', [['beef steak', 170], ['mushrooms', 100], ['spinach', 80], ['olive oil', 8], ['garlic', 4]],
      'Pat the steak dry, season with salt and pepper and sear in half the oil over high heat, 3 to 4 minutes a side for medium. Rest it on a plate. In the same pan cook the mushrooms in the rest of the oil until browned, add the garlic and spinach and stir until wilted. Slice the steak and serve on top.',
      ['Dinner', 'Lunch']],
    ['Indian-inspired', 'Chicken and cauliflower coconut curry', [['chicken thighs skinless', 160], ['cauliflower', 150], ['coconut milk', 60], ['curry powder', 3], ['onion', 30], ['garlic', 4]],
      'Soften the chopped onion and garlic in a pot with a little water or oil, then stir in the curry powder for 30 seconds. Add the chicken in pieces and brown lightly. Add the cauliflower florets, coconut milk and a splash of water, cover and simmer 15 minutes until the chicken is cooked through and the cauliflower is tender. Season with salt.',
      ['Dinner', 'Lunch']],
    ['Asian-inspired', 'Ground beef and cabbage skillet', [['lean ground beef', 150], ['cabbage', 200], ['garlic', 5], ['ginger', 4], ['soy sauce', 8], ['sesame oil', 5], ['green onion', 8]],
      'Brown the ground beef in a large pan over medium-high heat, breaking it up. Add the garlic and ginger for 1 minute, then the shredded cabbage. Stir-fry 5 to 6 minutes until the cabbage is tender-crisp. Finish with soy sauce, sesame oil and green onion.',
      ['Dinner', 'Lunch']],
    ['Mediterranean', 'Lamb kofta with cucumber salad', [['lamb', 150], ['onion', 20], ['parsley', 5], ['cucumber', 120], ['tomato', 60], ['olive oil', 8], ['lemon juice', 10]],
      'Mix the ground lamb with grated onion, half the parsley, cumin, salt and pepper. Shape into 4 small logs and cook in a hot pan or under the broiler, 8 to 10 minutes, turning, until cooked through. Toss the diced cucumber and tomato with the oil, lemon juice, the rest of the parsley and salt, and serve alongside.',
      ['Dinner', 'Lunch']],
    ['Everyday', 'Tuna salad lettuce wraps', [['tuna', 120], ['mayonnaise', 20], ['celery', 40], ['lettuce', 60]],
      'Mix the drained tuna with the mayonnaise, finely chopped celery, lemon juice if you have it, and pepper. Spoon into large lettuce leaves and wrap.',
      ['Lunch']],
    ['Mediterranean', 'Baked cod with zucchini and olives', [['cod', 180], ['zucchini', 150], ['olives', 30], ['olive oil', 10], ['lemon juice', 10], ['garlic', 4]],
      'Heat the oven to 200°C (400°F). Toss the sliced zucchini with half the oil, the garlic and salt in a baking dish and roast 10 minutes. Lay the cod on top with the olives, drizzle with the rest of the oil and lemon juice, and bake 12 to 15 minutes until the fish flakes easily.',
      ['Dinner', 'Lunch']],
    ['Everyday', 'Cheddar and almonds', [['cheddar cheese', 30], ['almonds', 20]],
      'A few slices of cheddar with a small handful of almonds.',
      ['Snack']],
    ['Everyday', 'Celery with peanut butter', [['celery', 100], ['peanut butter', 25]],
      'Cut the celery into sticks and fill or dip with peanut butter.',
      ['Snack']],
    ['Everyday', 'Smoked salmon cucumber bites', [['smoked salmon', 50], ['cucumber', 100], ['cream cheese', 20]],
      'Slice the cucumber into thick rounds. Top each with a little cream cheese and a piece of smoked salmon, and finish with pepper or dill.',
      ['Snack']]
  ];
  var haveR = new Set(recipes.map(function (r) { return r[1]; }));
  NEW_RECIPES.forEach(function (r) {
    var ok = r[2].every(function (i) { return haveF.has(i[0]); });
    if (ok && !haveR.has(r[1])) { recipes.push(r); haveR.add(r[1]); }
  });
})();
