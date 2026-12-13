/* MyFit 5.80.0 - High-protein keto meals (Abasi, Dec 13).
   43 recipes that pass the Keto filter (carbs at most 20 percent of calories) and get at least about 28 percent of calories from protein,
   so keto users (and everyone else) get more choice and enough food on a bulk.
   New foods use USDA FoodData Central values per 100 g (cooked for meats); prices are typical Canadian estimates ($/kg).
   Recipes are open to every diet; the usual filters (keto, vegetarian, pork, allergies) decide who sees them. */
(function () {
  'use strict';
  if (window.__keto580 || typeof foods === 'undefined' || typeof recipes === 'undefined') return;
  window.__keto580 = 1;
  // [name, kcal, protein, carbs, fat (per 100 g), one-piece grams, usual portion grams, aliases]
  var NEW_FOODS = [["cauliflower", 25, 1.9, 5, 0.3, 500, 100, "cauliflower|cauliflower rice|riced cauliflower"], ["asparagus", 20, 2.2, 3.9, 0.1, 16, 100, "asparagus"], ["brussels sprouts", 43, 3.4, 9, 0.3, 15, 100, "brussels sprouts|brussel sprouts"], ["kale", 35, 2.9, 4.4, 1.5, 30, 60, "kale"], ["ground turkey", 213, 27.1, 0, 11.6, 100, 120, "ground turkey|turkey mince"], ["pork tenderloin", 143, 26, 0, 3.5, 100, 130, "pork tenderloin|pork loin"], ["lamb", 230, 27, 0, 13, 100, 120, "lamb|lamb chops|leg of lamb|ground lamb"], ["sardines", 208, 24.6, 0, 11.5, 25, 90, "sardines|canned sardines"], ["heavy cream", 340, 2.8, 2.7, 36, 15, 30, "heavy cream|whipping cream|35% cream"], ["swiss cheese", 393, 27, 1.4, 31, 20, 30, "swiss cheese|swiss|emmental|jarlsberg"], ["pork rinds", 544, 61, 0, 31, 14, 28, "pork rinds|chicharrones|pork crackling"], ["pumpkin seeds", 559, 30, 10.7, 49, 10, 30, "pumpkin seeds|pepitas"], ["hemp seeds", 553, 31.6, 8.7, 48.8, 10, 30, "hemp seeds|hemp hearts"], ["pecans", 691, 9.2, 13.9, 72, 5, 30, "pecans|pecan"], ["chicken drumsticks", 216, 27, 0, 11.2, 75, 150, "chicken drumsticks|drumsticks|chicken legs"], ["mustard", 60, 3.7, 5.8, 3.3, 5, 10, "mustard|dijon|dijon mustard"], ["hot sauce", 11, 0.5, 1.8, 0.4, 5, 5, "hot sauce|franks|tabasco"], ["bok choy", 13, 1.5, 2.2, 0.2, 60, 100, "bok choy|baby bok choy|pak choi"], ["arugula", 25, 2.6, 3.7, 0.7, 20, 40, "arugula|rocket"], ["tempeh", 192, 20.3, 7.6, 10.8, 100, 100, "tempeh"], ["skyr", 63, 11, 3.9, 0.2, 150, 175, "skyr|icelandic yogurt"], ["avocado oil", 884, 0, 0, 100, 14, 10, "avocado oil"], ["sauerkraut", 19, 0.9, 4.3, 0.1, 30, 60, "sauerkraut"], ["strawberries", 32, 0.7, 7.7, 0.3, 12, 150, "strawberries|strawberry"], ["raspberries", 52, 1.2, 11.9, 0.7, 4, 125, "raspberries|raspberry"]];
  var PRICES = {"cauliflower": 5.5, "asparagus": 9.9, "brussels sprouts": 7.7, "kale": 8.8, "ground turkey": 13.2, "pork tenderloin": 11, "lamb": 24.2, "sardines": 15.4, "heavy cream": 6.6, "swiss cheese": 24.2, "pork rinds": 38.5, "pumpkin seeds": 24.2, "hemp seeds": 33, "pecans": 33, "chicken drumsticks": 7.7, "mustard": 6.6, "hot sauce": 11, "bok choy": 6.6, "arugula": 22, "tempeh": 19.8, "skyr": 9.9, "avocado oil": 19.8, "sauerkraut": 7.7, "strawberries": 8.8, "raspberries": 17.6};
  var haveF = new Set(foods.map(function (f) { return f[0]; }));
  NEW_FOODS.forEach(function (f) { if (!haveF.has(f[0])) { foods.push(f); haveF.add(f[0]); } });
  try { if (typeof prices516 === 'object') Object.keys(PRICES).forEach(function (k) { if (prices516[k] == null) prices516[k] = PRICES[k]; }); } catch (e) { /* prices optional */ }
  // [cuisine, name, ingredients [food, grams], method, meals]
  var NEW_RECIPES = [
 [
  "Canadian-inspired",
  "Keto big breakfast: eggs, back bacon and mushrooms",
  [
   [
    "egg",
    150
   ],
   [
    "peameal bacon",
    90
   ],
   [
    "mushrooms",
    80
   ],
   [
    "butter",
    8
   ],
   [
    "spinach",
    40
   ]
  ],
  "Slice the mushrooms and brown them in half the butter over medium-high heat without stirring for 2 minutes so they turn golden, then season with salt and pepper. Push them aside, add the peameal slices and sear 2 minutes per side. Lower the heat, melt the rest of the butter and fry or scramble the eggs softly. Wilt the spinach in the hot pan for 30 seconds and plate it all together, with plenty of cracked pepper.",
  [
   "Breakfast"
  ]
 ],
 [
  "Everyday",
  "Cheddar and spinach omelette with turkey bacon",
  [
   [
    "egg",
    150
   ],
   [
    "cheddar cheese",
    30
   ],
   [
    "spinach",
    50
   ],
   [
    "turkey bacon",
    30
   ],
   [
    "butter",
    6
   ]
  ],
  "Crisp the turkey bacon in a non-stick pan over medium heat, then chop it. Beat the eggs with a pinch of salt. Melt the butter, pour in the eggs and pull the edges toward the middle until just set but still glossy. Scatter the spinach, grated cheddar and bacon over one half, fold, and let the cheese melt for 30 seconds before sliding it out.",
  [
   "Breakfast",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Greek yogurt power bowl with hemp hearts and pecans",
  [
   [
    "greek yogurt",
    250
   ],
   [
    "hemp seeds",
    25
   ],
   [
    "pecans",
    15
   ],
   [
    "strawberries",
    30
   ],
   [
    "raspberries",
    25
   ],
   [
    "blueberries",
    15
   ],
   [
    "cinnamon",
    1
   ]
  ],
  "Spoon the thick yogurt into a bowl. Toast the pecans in a dry pan for 2 to 3 minutes until fragrant, then chop. Top the yogurt with a small handful of sliced strawberries, raspberries and blueberries, then the hemp hearts, pecans and a dusting of cinnamon. No sugar needed: the berries and toasted nuts bring the sweetness.",
  [
   "Breakfast",
   "Snack"
  ]
 ],
 [
  "Everyday",
  "Smoked salmon and cream cheese egg roll-ups",
  [
   [
    "egg",
    150
   ],
   [
    "smoked salmon",
    80
   ],
   [
    "cream cheese",
    30
   ],
   [
    "dill",
    2
   ],
   [
    "cucumber",
    60
   ]
  ],
  "Beat the eggs with a pinch of salt and cook them as two thin flat omelettes in a lightly oiled non-stick pan, 1 minute per side. Let them cool for a minute, spread with cream cheese, lay on the smoked salmon and dill, and roll up tightly. Slice into rounds and serve with cucumber.",
  [
   "Breakfast",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Sausage and egg breakfast skillet",
  [
   [
    "sausage",
    60
   ],
   [
    "peameal bacon",
    60
   ],
   [
    "egg",
    100
   ],
   [
    "bell pepper",
    60
   ],
   [
    "onion",
    20
   ],
   [
    "cheddar cheese",
    20
   ],
   [
    "spinach",
    30
   ]
  ],
  "Brown the sliced sausage and diced peameal bacon in a skillet over medium-high heat for 4 to 5 minutes. Add the diced pepper and onion and cook until soft and lightly charred. Make two wells, crack in the eggs, scatter the cheese and spinach, cover and cook on low for 3 to 4 minutes until the whites are set and the yolks are still soft.",
  [
   "Breakfast"
  ]
 ],
 [
  "Everyday",
  "Cottage cheese and avocado breakfast plate",
  [
   [
    "cottage cheese",
    200
   ],
   [
    "avocado",
    70
   ],
   [
    "tomato",
    60
   ],
   [
    "hemp seeds",
    10
   ],
   [
    "egg",
    50
   ]
  ],
  "Boil the egg for 9 minutes, cool and halve. Spoon the cottage cheese onto a plate, add sliced avocado and tomato, and sprinkle with hemp hearts, salt, pepper and chili flakes if you like heat. Add the egg on the side.",
  [
   "Breakfast",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Protein coffee shake",
  [
   [
    "protein powder",
    45
   ],
   [
    "heavy cream",
    35
   ],
   [
    "coffee black",
    310
   ],
   [
    "almonds",
    10
   ]
  ],
  "Brew the coffee and let it cool, or use cold brew. Blend with the protein powder, cream and a handful of ice until frothy. Eat the almonds on the side for crunch.",
  [
   "Breakfast",
   "Snack"
  ]
 ],
 [
  "Everyday",
  "Baked egg cups with ham and swiss",
  [
   [
    "egg",
    150
   ],
   [
    "sliced ham",
    60
   ],
   [
    "swiss cheese",
    30
   ],
   [
    "spinach",
    30
   ]
  ],
  "Heat the oven to 190°C. Line 6 muffin cups with ham slices, add chopped spinach and grated swiss, then crack in or pour the beaten egg. Bake 15 to 18 minutes until just set in the middle. They keep 4 days in the fridge, so make a batch.",
  [
   "Breakfast",
   "Snack"
  ]
 ],
 [
  "Everyday",
  "Turkey sausage and kale scramble",
  [
   [
    "ground turkey",
    100
   ],
   [
    "egg",
    100
   ],
   [
    "kale",
    50
   ],
   [
    "olive oil",
    8
   ],
   [
    "garlic",
    4
   ]
  ],
  "Brown the ground turkey in the oil over medium-high heat, breaking it up, and season with salt, pepper, sage and a pinch of chili for a breakfast-sausage taste. Add the garlic and chopped kale and cook until the kale softens. Pour in the beaten eggs and stir gently on low heat until creamy.",
  [
   "Breakfast"
  ]
 ],
 [
  "Everyday",
  "Tempeh and tofu breakfast scramble",
  [
   [
    "tofu",
    150
   ],
   [
    "tempeh",
    60
   ],
   [
    "spinach",
    50
   ],
   [
    "olive oil",
    10
   ],
   [
    "bell pepper",
    50
   ]
  ],
  "Crumble the tofu and tempeh into a hot oiled pan and cook for 6 to 8 minutes until golden in spots. Add diced pepper, turmeric, garlic powder, salt and pepper, then fold in the spinach until wilted.",
  [
   "Breakfast",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Chicken Caesar lettuce bowl",
  [
   [
    "grilled chicken breast",
    150
   ],
   [
    "lettuce",
    120
   ],
   [
    "parmesan",
    20
   ],
   [
    "mayonnaise",
    15
   ],
   [
    "lemon juice",
    10
   ],
   [
    "bacon",
    10
   ]
  ],
  "Slice the grilled chicken. Whisk the mayonnaise with lemon juice, grated garlic, a little parmesan and lots of black pepper for a quick Caesar dressing. Toss the chopped romaine with the dressing, then top with chicken, crumbled bacon and the rest of the parmesan.",
  [
   "Lunch",
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Tuna salad stuffed avocado",
  [
   [
    "tuna",
    125
   ],
   [
    "avocado",
    105
   ],
   [
    "mayonnaise",
    15
   ],
   [
    "celery",
    30
   ],
   [
    "lemon juice",
    5
   ]
  ],
  "Mix the drained tuna with mayonnaise, finely diced celery, lemon juice, salt and pepper. Halve the avocado, remove the pit and pile the tuna salad into each half. A dash of hot sauce on top works well.",
  [
   "Lunch",
   "Snack"
  ]
 ],
 [
  "Everyday",
  "Cobb salad with chicken and egg",
  [
   [
    "grilled chicken breast",
    120
   ],
   [
    "egg",
    50
   ],
   [
    "bacon",
    15
   ],
   [
    "avocado",
    50
   ],
   [
    "cheddar cheese",
    20
   ],
   [
    "lettuce",
    100
   ],
   [
    "tomato",
    50
   ],
   [
    "olive oil",
    8
   ]
  ],
  "Boil the egg 9 minutes and chop it. Arrange rows of chicken, egg, crumbled bacon, avocado, tomato and cheese over the lettuce. Drizzle with the oil and a splash of vinegar, then season well.",
  [
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Turkey lettuce-wrap burgers",
  [
   [
    "ground turkey",
    170
   ],
   [
    "cheddar cheese",
    20
   ],
   [
    "lettuce",
    65
   ],
   [
    "tomato",
    45
   ],
   [
    "mustard",
    10
   ],
   [
    "cucumber",
    45
   ]
  ],
  "Season the ground turkey with salt, pepper and garlic powder and shape two patties. Sear in a hot pan 4 to 5 minutes per side until the centre reaches 74°C, adding the cheese for the last minute. Wrap each in big lettuce leaves with tomato, cucumber and mustard.",
  [
   "Lunch",
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Sardines on greens with lemon",
  [
   [
    "sardines",
    110
   ],
   [
    "arugula",
    55
   ],
   [
    "cucumber",
    65
   ],
   [
    "olive oil",
    8
   ],
   [
    "lemon juice",
    10
   ],
   [
    "egg",
    55
   ]
  ],
  "Boil the egg for 9 minutes. Toss arugula and cucumber with the oil, lemon, salt and pepper. Lay the sardines on top with the halved egg. Sardines are a cheap source of protein and omega-3 fats.",
  [
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Egg salad lettuce cups",
  [
   [
    "egg",
    150
   ],
   [
    "mayonnaise",
    12
   ],
   [
    "greek yogurt",
    30
   ],
   [
    "mustard",
    5
   ],
   [
    "celery",
    30
   ],
   [
    "lettuce",
    50
   ],
   [
    "sliced ham",
    70
   ]
  ],
  "Boil the eggs 10 minutes, cool in ice water, then peel and chop. Mix with mayonnaise, Greek yogurt, mustard, celery, salt, pepper and a pinch of paprika. Spoon into lettuce cups with folded ham on the side.",
  [
   "Lunch",
   "Snack"
  ]
 ],
 [
  "Canadian-inspired",
  "Smoked meat lettuce wraps with pickle and mustard",
  [
   [
    "montreal smoked meat",
    205
   ],
   [
    "swiss cheese",
    40
   ],
   [
    "lettuce",
    80
   ],
   [
    "mustard",
    15
   ],
   [
    "sauerkraut",
    55
   ]
  ],
  "Warm the smoked meat in a covered pan with a splash of water for 2 minutes. Lay out the lettuce leaves, add the swiss cheese, hot smoked meat, sauerkraut and a good stripe of mustard, then roll up. All the deli taste with almost no carbs.",
  [
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Chicken and broccoli cheddar bowl",
  [
   [
    "chicken breast",
    155
   ],
   [
    "broccoli",
    125
   ],
   [
    "cheddar cheese",
    30
   ],
   [
    "butter",
    8
   ]
  ],
  "Season the chicken and sear it in the butter for 5 to 6 minutes per side until it reaches 74°C, then rest and slice. Steam the broccoli 4 minutes until bright green. Toss the broccoli with the cheese so it melts, then top with the chicken.",
  [
   "Lunch",
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Shrimp and avocado salad",
  [
   [
    "shrimp",
    180
   ],
   [
    "avocado",
    85
   ],
   [
    "lettuce",
    70
   ],
   [
    "tomato",
    60
   ],
   [
    "lime juice",
    10
   ],
   [
    "olive oil",
    8
   ],
   [
    "cilantro",
    4
   ]
  ],
  "Sear the shrimp in half the oil for 1 to 2 minutes per side until pink and curled. Toss lettuce, diced tomato and avocado with lime, the rest of the oil, salt and cilantro, then add the warm shrimp.",
  [
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Tempeh and peanut slaw bowl",
  [
   [
    "tempeh",
    145
   ],
   [
    "cabbage",
    120
   ],
   [
    "peanut butter",
    20
   ],
   [
    "soy sauce",
    10
   ],
   [
    "lime juice",
    10
   ],
   [
    "sesame oil",
    5
   ],
   [
    "green onion",
    10
   ]
  ],
  "Slice the tempeh and pan-fry in the sesame oil until golden on both sides. Whisk the peanut butter with soy sauce, lime and a splash of warm water. Toss the finely shredded cabbage with half the dressing, top with tempeh, the rest of the dressing and green onion.",
  [
   "Lunch",
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Garlic butter steak with asparagus",
  [
   [
    "beef steak",
    180
   ],
   [
    "asparagus",
    120
   ],
   [
    "butter",
    12
   ],
   [
    "garlic",
    6
   ]
  ],
  "Pat the steak dry and season well. Sear in a very hot pan 3 to 4 minutes per side for medium-rare (57°C), adding the butter and crushed garlic for the last minute and spooning it over. Rest 5 minutes. In the same pan, cook the asparagus 4 minutes until tender-crisp and glossy.",
  [
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Lemon herb salmon with green beans",
  [
   [
    "salmon",
    175
   ],
   [
    "green beans",
    120
   ],
   [
    "butter",
    10
   ],
   [
    "lemon juice",
    10
   ],
   [
    "dill",
    2
   ]
  ],
  "Season the salmon and start it skin-side down in a hot oiled pan for 4 to 5 minutes until the skin is crisp, flip for 1 to 2 minutes until it flakes (63°C). Steam the green beans 4 minutes, then toss in the butter, lemon, dill and salt.",
  [
   "Dinner",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Cauliflower mac and cheese with ham",
  [
   [
    "cauliflower",
    200
   ],
   [
    "cheddar cheese",
    40
   ],
   [
    "heavy cream",
    30
   ],
   [
    "sliced ham",
    130
   ],
   [
    "mustard",
    5
   ]
  ],
  "Heat the oven to 200°C. Boil the cauliflower florets 5 minutes and drain very well. Warm the cream with the mustard, stir in most of the cheddar until smooth, then fold in the cauliflower and diced ham. Top with the rest of the cheese and bake 15 minutes until bubbling and golden.",
  [
   "Dinner",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Bunless bacon cheeseburger bowl",
  [
   [
    "lean ground beef",
    150
   ],
   [
    "cheddar cheese",
    30
   ],
   [
    "bacon",
    15
   ],
   [
    "lettuce",
    80
   ],
   [
    "tomato",
    50
   ],
   [
    "mustard",
    10
   ],
   [
    "mayonnaise",
    10
   ]
  ],
  "Brown the ground beef in a hot pan, breaking it up, and season with salt, pepper and garlic powder. Melt the cheddar over the top off the heat. Serve over chopped lettuce with tomato, crumbled bacon and a sauce of mustard and mayonnaise.",
  [
   "Dinner",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Roast chicken thighs with Brussels sprouts",
  [
   [
    "chicken thighs skin on",
    200
   ],
   [
    "brussels sprouts",
    150
   ],
   [
    "olive oil",
    8
   ],
   [
    "garlic",
    4
   ]
  ],
  "Heat the oven to 220°C. Season the thighs and halve the sprouts, toss the sprouts with oil, garlic and salt. Roast together on one tray for 30 to 35 minutes until the skin is crisp and the chicken reaches 74°C. Turn the sprouts once so they caramelize.",
  [
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Pork tenderloin with creamy mustard sauce and green beans",
  [
   [
    "pork tenderloin",
    180
   ],
   [
    "heavy cream",
    30
   ],
   [
    "mustard",
    10
   ],
   [
    "green beans",
    130
   ],
   [
    "butter",
    8
   ]
  ],
  "Season the pork and sear it on all sides in the butter, then roast at 200°C for 15 to 18 minutes until it reaches 63°C. Rest 5 minutes. Stir the cream and mustard into the pan juices and simmer 1 minute. Slice the pork and serve with the sauce and steamed green beans.",
  [
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Turkey taco lettuce bowls",
  [
   [
    "ground turkey",
    150
   ],
   [
    "cheddar cheese",
    25
   ],
   [
    "lettuce",
    80
   ],
   [
    "salsa",
    40
   ],
   [
    "sour cream",
    30
   ],
   [
    "avocado",
    40
   ]
  ],
  "Brown the turkey with chili powder, cumin, garlic powder and salt, adding a splash of water at the end to make it saucy. Serve over shredded lettuce with salsa, grated cheddar, sour cream and diced avocado.",
  [
   "Dinner",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Chicken drumsticks with garlic cauliflower mash",
  [
   [
    "chicken drumsticks",
    220
   ],
   [
    "cauliflower",
    200
   ],
   [
    "butter",
    10
   ],
   [
    "cream cheese",
    20
   ],
   [
    "garlic",
    4
   ]
  ],
  "Heat the oven to 220°C and roast the seasoned drumsticks 35 to 40 minutes, turning once, until crisp and 74°C at the bone. Boil the cauliflower 8 to 10 minutes until very soft, drain well and mash with butter, cream cheese, garlic and salt.",
  [
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Lamb chops with Greek salad",
  [
   [
    "lamb",
    170
   ],
   [
    "cucumber",
    80
   ],
   [
    "tomato",
    60
   ],
   [
    "feta",
    30
   ],
   [
    "olives",
    20
   ],
   [
    "olive oil",
    8
   ]
  ],
  "Rub the lamb with oil, garlic, oregano, salt and pepper and sear in a very hot pan 3 to 4 minutes per side (63°C for medium). Rest 5 minutes. Toss chunks of cucumber and tomato with olives, feta, the rest of the oil and a squeeze of lemon.",
  [
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Shrimp and zucchini garlic noodles",
  [
   [
    "shrimp",
    225
   ],
   [
    "zucchini",
    265
   ],
   [
    "butter",
    15
   ],
   [
    "garlic",
    6
   ],
   [
    "parmesan",
    20
   ]
  ],
  "Spiralize or thinly slice the zucchini. Sauté the shrimp in half the butter with garlic for 1 to 2 minutes per side until pink, then lift them out. Add the rest of the butter and toss the zucchini noodles for 2 minutes only, so they stay firm. Return the shrimp, add parmesan, lemon and chili flakes.",
  [
   "Dinner",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Cod with brown butter and bok choy",
  [
   [
    "cod",
    285
   ],
   [
    "bok choy",
    210
   ],
   [
    "butter",
    20
   ],
   [
    "lemon juice",
    15
   ]
  ],
  "Pat the cod dry and season. Cook in half the butter over medium-high heat 3 to 4 minutes per side until it flakes (63°C). Halve the bok choy and sear cut-side down for 2 minutes, then cover for 2 minutes to steam. Brown the rest of the butter until nutty, add lemon and spoon over the fish.",
  [
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Beef and broccoli with cauliflower rice",
  [
   [
    "beef steak",
    150
   ],
   [
    "broccoli",
    120
   ],
   [
    "cauliflower",
    150
   ],
   [
    "soy sauce",
    15
   ],
   [
    "sesame oil",
    8
   ],
   [
    "ginger",
    5
   ],
   [
    "garlic",
    4
   ]
  ],
  "Slice the steak thinly across the grain. Stir-fry it in half the sesame oil over very high heat for 1 to 2 minutes, then remove. Stir-fry the broccoli with ginger and garlic for 3 minutes, add a splash of water to steam, return the beef with the soy sauce. Pulse the cauliflower into rice and cook it in the rest of the oil for 4 minutes.",
  [
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Sheet pan chicken, sausage, peppers and zucchini",
  [
   [
    "sausage",
    80
   ],
   [
    "chicken breast",
    120
   ],
   [
    "bell pepper",
    100
   ],
   [
    "zucchini",
    120
   ],
   [
    "olive oil",
    8
   ],
   [
    "parmesan",
    15
   ]
  ],
  "Heat the oven to 220°C. Cut the chicken, sausage, peppers and zucchini into chunks, toss with oil, salt, pepper and Italian herbs and spread on one tray. Roast 25 minutes, turning once, until the chicken reaches 74°C and the sausage is browned. Finish with grated parmesan.",
  [
   "Dinner"
  ]
 ],
 [
  "Canadian-inspired",
  "Keto tourtière bowl with cauliflower mash",
  [
   [
    "ground pork",
    120
   ],
   [
    "lean ground beef",
    80
   ],
   [
    "cauliflower",
    200
   ],
   [
    "butter",
    10
   ],
   [
    "onion",
    20
   ]
  ],
  "Brown the pork, beef and onion together with salt, pepper, a pinch of cinnamon, cloves and savory, the classic tourtière spices. Add a splash of water and simmer 10 minutes until rich. Boil and mash the cauliflower with the butter and serve the meat over it.",
  [
   "Dinner"
  ]
 ],
 [
  "Everyday",
  "Palak paneer with chicken",
  [
   [
    "paneer",
    100
   ],
   [
    "chicken breast",
    100
   ],
   [
    "spinach",
    150
   ],
   [
    "heavy cream",
    30
   ],
   [
    "onion",
    30
   ],
   [
    "garlic",
    4
   ],
   [
    "ginger",
    4
   ],
   [
    "butter",
    8
   ]
  ],
  "Blanch the spinach 1 minute and blend smooth. Brown cubes of chicken and paneer in the butter, then set aside. Cook the onion, garlic, ginger, garam masala and cumin until fragrant, add the spinach and cream and simmer 5 minutes. Return the chicken and paneer and cook until the chicken reaches 74°C.",
  [
   "Dinner",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Crispy tofu and tempeh stir-fry",
  [
   [
    "tofu",
    150
   ],
   [
    "tempeh",
    80
   ],
   [
    "bok choy",
    120
   ],
   [
    "soy sauce",
    15
   ],
   [
    "sesame oil",
    10
   ],
   [
    "garlic",
    4
   ],
   [
    "ginger",
    4
   ]
  ],
  "Press the tofu, cube it with the tempeh and fry in the sesame oil until crisp on all sides. Add the garlic and ginger for 30 seconds, then the bok choy and a splash of water. Toss with the soy sauce until glossy.",
  [
   "Dinner",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Paneer tikka with cauliflower rice",
  [
   [
    "paneer",
    150
   ],
   [
    "skyr",
    100
   ],
   [
    "bell pepper",
    80
   ],
   [
    "onion",
    30
   ],
   [
    "cauliflower",
    150
   ],
   [
    "olive oil",
    5
   ]
  ],
  "Stir the skyr with garam masala, chili powder, cumin, ginger, garlic and salt. Coat cubes of paneer, pepper and onion and leave 15 minutes. Thread on skewers or spread on a tray and broil 8 to 10 minutes, turning once, until charred at the edges. Pulse the cauliflower into rice and fry it in the oil for 4 minutes.",
  [
   "Dinner",
   "Lunch"
  ]
 ],
 [
  "Everyday",
  "Ham and swiss roll-ups",
  [
   [
    "sliced ham",
    50
   ],
   [
    "swiss cheese",
    30
   ],
   [
    "cucumber",
    50
   ]
  ],
  "Lay a slice of swiss on each slice of ham, add a strip of cucumber and roll up tightly. A swipe of mustard inside adds kick.",
  [
   "Snack"
  ]
 ],
 [
  "Everyday",
  "Spicy pork rinds and cheese",
  [
   [
    "pork rinds",
    20
   ],
   [
    "cheddar cheese",
    25
   ],
   [
    "celery",
    50
   ]
  ],
  "Toss the pork rinds with a dash of hot sauce or chili powder and serve with cubes of cheddar and celery sticks. Crunchy, salty and high protein.",
  [
   "Snack"
  ]
 ],
 [
  "Everyday",
  "Skyr with pumpkin seeds",
  [
   [
    "skyr",
    345
   ],
   [
    "pumpkin seeds",
    30
   ]
  ],
  "Toast the pumpkin seeds in a dry pan for 2 minutes until they pop, then scatter them over the skyr with a pinch of cinnamon.",
  [
   "Snack",
   "Breakfast"
  ]
 ],
 [
  "Everyday",
  "Deviled eggs",
  [
   [
    "egg",
    100
   ],
   [
    "mayonnaise",
    6
   ],
   [
    "greek yogurt",
    20
   ],
   [
    "mustard",
    4
   ]
  ],
  "Boil the eggs 10 minutes, cool in ice water and halve. Mash the yolks with mayonnaise, Greek yogurt, mustard, salt and pepper, spoon back into the whites and dust with paprika.",
  [
   "Snack"
  ]
 ],
 [
  "Everyday",
  "Turkey and avocado lettuce roll",
  [
   [
    "turkey",
    60
   ],
   [
    "avocado",
    40
   ],
   [
    "lettuce",
    30
   ],
   [
    "mustard",
    5
   ]
  ],
  "Lay the turkey slices on a large lettuce leaf, add sliced avocado, mustard and pepper, and roll up tightly.",
  [
   "Snack"
  ]
 ],
 [
  "Everyday",
  "Tuna cucumber bites",
  [
   [
    "tuna",
    70
   ],
   [
    "cucumber",
    100
   ],
   [
    "mayonnaise",
    10
   ],
   [
    "lemon juice",
    5
   ]
  ],
  "Mix the tuna with mayonnaise, lemon and pepper. Slice the cucumber into thick rounds and top each with a spoonful of tuna.",
  [
   "Snack"
  ]
 ]
];
  var haveR = new Set(recipes.map(function (r) { return r[1]; }));
  NEW_RECIPES.forEach(function (r) {
    var ok = r[2].every(function (i) { return haveF.has(i[0]); });
    if (ok && !haveR.has(r[1])) { recipes.push(r); haveR.add(r[1]); }
  });
})();
