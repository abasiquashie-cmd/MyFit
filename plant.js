/* 5.93.1 More plant-based meals.
   Vegans had the fewest choices at breakfast and snack time, and no drink to round out a meal.
   Adds fortified soy milk (Health Canada CNF 6720, plant-based beverage, soy, enriched, all
   flavours, per 100 g) and 12 vegan dishes, most of them breakfasts and snacks with tofu, soy milk,
   beans or seeds for protein. Every dish is open to all diets; the usual filters decide who sees it. */
(function () {
  'use strict';
  if (window.__plant5931 || typeof foods === 'undefined' || typeof recipes === 'undefined') return;
  window.__plant5931 = 1;
  // [name, kcal, protein, carbs, fat (per 100 g), one-piece grams, usual portion grams, aliases]
  var NEW_FOODS = [['soy milk', 43, 2.6, 4.9, 1.5, 250, 250, 'soy milk|soy beverage|soya milk|fortified soy beverage|soy drink']];
  var haveF = new Set(foods.map(function (f) { return f[0]; }));
  NEW_FOODS.forEach(function (f) { if (!haveF.has(f[0])) { foods.push(f); haveF.add(f[0]); } });
  try { if (typeof prices516 === 'object' && prices516['soy milk'] == null) prices516['soy milk'] = 2.6; } catch (e) { /* prices optional */ }
  try { if (typeof kitchenCupWeights !== 'undefined' && kitchenCupWeights.set && !kitchenCupWeights.get('soy milk')) kitchenCupWeights.set('soy milk', 243); } catch (e) { /* measures optional */ }

  // [cuisine, name, ingredients [food, grams], method, meals]
  var NEW_RECIPES = [
    ['Everyday', 'Peanut butter overnight oats', [['oats dry', 60], ['soy milk', 200], ['peanut butter', 16], ['banana', 60], ['cinnamon', 1]],
      'The night before, stir the oats, soy milk, peanut butter and cinnamon together in a jar. Cover and refrigerate overnight. In the morning, stir, add a splash more soy milk if it is too thick, and top with sliced banana.',
      ['Breakfast']],
    ['Everyday', 'Tofu scramble on toast', [['tofu', 180], ['spinach', 40], ['tomato', 60], ['olive oil', 7], ['turmeric', 1], ['whole wheat toast', 60]],
      'Heat the oil in a pan over medium heat. Crumble in the tofu with the turmeric, a pinch of salt and pepper, and cook 5 to 6 minutes until it is hot and lightly golden. Add the chopped tomato and spinach and stir until the spinach wilts. Serve on the toast.',
      ['Breakfast']],
    ['Mexican', 'Tofu and black bean breakfast burrito', [['tortilla', 60], ['tofu', 120], ['black beans', 80], ['salsa', 40], ['avocado', 30], ['olive oil', 5]],
      'Crumble the tofu into a hot oiled pan with a pinch of salt, pepper and chili powder if you like, and cook 5 minutes. Add the drained black beans and warm through. Warm the tortilla, fill with the tofu and beans, top with salsa and sliced avocado, and roll up.',
      ['Breakfast', 'Lunch']],
    ['Everyday', 'Quinoa breakfast bowl with berries', [['quinoa', 150], ['soy milk', 150], ['blueberries', 80], ['walnuts', 15], ['maple syrup', 8], ['cinnamon', 1]],
      'Warm the cooked quinoa with the soy milk and cinnamon in a small pot for 3 to 4 minutes, stirring, until creamy. Spoon into a bowl and top with blueberries, chopped walnuts and maple syrup.',
      ['Breakfast']],
    ['Everyday', 'Sweet potato and tofu hash', [['sweet potato', 180], ['tofu', 150], ['kale', 40], ['onion', 40], ['olive oil', 8]],
      'Dice the sweet potato small and cook in the oil over medium heat, covered, for 8 to 10 minutes, stirring now and then, until tender. Add the chopped onion and crumbled tofu, season with salt, pepper and paprika if you have it, and cook 5 minutes until golden. Stir in the chopped kale until it wilts.',
      ['Breakfast', 'Lunch']],
    ['Everyday', 'Banana peanut butter soy smoothie', [['soy milk', 300], ['banana', 100], ['peanut butter', 16], ['oats dry', 30]],
      'Blend the soy milk, banana, peanut butter and oats until smooth. Add a few ice cubes for a colder, thicker smoothie.',
      ['Breakfast', 'Snack']],
    ['Everyday', 'Berry hemp smoothie bowl', [['soy milk', 150], ['strawberries', 100], ['banana', 80], ['hemp seeds', 20], ['blueberries', 40]],
      'Blend the soy milk, strawberries and banana until thick and smooth, using frozen fruit if you have it. Pour into a bowl and top with blueberries and hemp seeds.',
      ['Breakfast', 'Snack']],
    ['Caribbean', 'Plantain and black bean breakfast plate', [['plantain', 150], ['black beans', 120], ['avocado', 40], ['salsa', 30], ['olive oil', 5]],
      'Slice the ripe plantain on the diagonal and fry in the oil over medium heat, 2 to 3 minutes a side, until golden and soft. Warm the black beans with a pinch of salt, cumin and thyme. Serve together with sliced avocado and salsa.',
      ['Breakfast', 'Lunch']],
    ['Everyday', 'Pumpkin seed and almond trail mix', [['pumpkin seeds', 15], ['almonds', 15], ['cashews', 10]],
      'Mix the pumpkin seeds, almonds and cashews. Keep a few portions in small containers for the week.',
      ['Snack']],
    ['Mediterranean', 'Chickpea salad lettuce cups', [['chickpeas', 100], ['tahini', 10], ['lemon juice', 10], ['cucumber', 50], ['lettuce', 30]],
      'Mash the chickpeas roughly with a fork. Stir in the tahini, lemon juice, diced cucumber and a pinch of salt and pepper. Spoon into lettuce leaves.',
      ['Snack', 'Lunch']],
    ['Everyday', 'Soy milk and banana', [['soy milk', 250], ['banana', 100]],
      'A glass of fortified soy milk with a banana. Good after a workout.',
      ['Snack']],
    ['Japanese', 'Crispy sesame tofu bites', [['tofu', 120], ['soy sauce', 5], ['sesame oil', 3], ['green onion', 5]],
      'Cut firm tofu into small cubes and pat dry. Brown in the sesame oil over medium-high heat, 5 to 6 minutes, turning, until crisp on the edges. Toss with soy sauce and sliced green onion.',
      ['Snack']],

    // 5.93.3 vegan and gluten-free: no oats, bread, flour tortillas, soy sauce or miso.
    ['Thai', 'Coconut rice porridge with mango', [['white rice', 150], ['coconut milk', 60], ['mango', 100], ['cashews', 15]],
      'Simmer the cooked rice with the coconut milk and a splash of water for 5 minutes, stirring, until thick and creamy. Add a pinch of salt. Top with diced mango and chopped cashews.',
      ['Breakfast']],
    ['Chinese', 'Ginger congee with tofu', [['white rice', 200], ['tofu', 120], ['ginger', 5], ['green onion', 10], ['sesame oil', 4]],
      'Simmer the cooked rice with about 500 ml of water and the sliced ginger for 20 to 25 minutes, stirring now and then, until soft and porridge-like. Add the cubed tofu for the last 5 minutes and season with salt. Serve topped with green onion and a few drops of sesame oil.',
      ['Breakfast', 'Lunch']],
    ['Mexican', 'Polenta with black beans and salsa', [['cornmeal dry', 50], ['black beans', 120], ['salsa', 50], ['avocado', 40]],
      'Whisk the cornmeal into 250 ml of simmering salted water and cook 8 to 10 minutes, stirring often, until thick. Warm the black beans with a pinch of cumin. Spoon the polenta into a bowl and top with the beans, salsa and sliced avocado.',
      ['Breakfast', 'Lunch']],
    ['Everyday', 'Banana chickpea griddle cakes', [['chickpea flour', 50], ['banana', 100], ['soy milk', 80], ['baking powder', 3], ['maple syrup', 10], ['olive oil', 5]],
      'Mash half the banana and whisk with the chickpea flour, baking powder, soy milk, cinnamon if you like and a pinch of salt into a thick batter. Cook small griddle cakes in a lightly oiled pan over medium heat, 2 to 3 minutes a side. Serve with the rest of the banana sliced and the maple syrup.',
      ['Breakfast']],
    ['Mexican', 'Savory quinoa and black bean breakfast bowl', [['quinoa', 150], ['black beans', 80], ['avocado', 50], ['salsa', 40], ['spinach', 30]],
      'Warm the cooked quinoa and black beans together with a pinch of salt and cumin. Stir in the spinach until it wilts. Top with sliced avocado and salsa.',
      ['Breakfast', 'Lunch']],
    ['Indian-inspired', 'Mango soy smoothie', [['soy milk', 250], ['mango', 150], ['hemp seeds', 15]],
      'Blend the soy milk, mango and hemp seeds until smooth. Use frozen mango for a thicker, colder drink, and add a pinch of cardamom if you like.',
      ['Breakfast', 'Snack']],
    ['Mexican', 'Mango with lime and chili', [['mango', 150], ['lime juice', 5], ['chili powder', 1]],
      'Cut the mango into spears or cubes, squeeze the lime over and sprinkle with chili powder and a pinch of salt.',
      ['Snack']],
    ['Everyday', 'Apple and almonds', [['apple', 150], ['almonds', 20]],
      'A sliced apple with a small handful of almonds.',
      ['Snack']],
    ['Mexican', 'Guacamole with cucumber and carrots', [['avocado', 80], ['tomato', 30], ['onion', 15], ['lime juice', 5], ['cilantro', 3], ['cucumber', 80], ['carrots', 60]],
      'Mash the avocado with lime juice and a pinch of salt. Stir in finely chopped tomato, onion and cilantro. Serve with cucumber and carrot sticks.',
      ['Snack']],
    ['Mexican', 'Black bean and corn salsa cup', [['black beans', 100], ['corn', 50], ['tomato', 50], ['onion', 15], ['lime juice', 5], ['cilantro', 3]],
      'Mix the drained black beans and corn with chopped tomato, onion and cilantro. Season with lime juice, salt and a pinch of cumin.',
      ['Snack', 'Lunch']],
    ['Everyday', 'Berries and cashews', [['strawberries', 100], ['blueberries', 75], ['cashews', 15]],
      'A bowl of strawberries and blueberries with a small handful of cashews.',
      ['Snack']],
    ['Everyday', 'Spiced roasted pumpkin seeds', [['pumpkin seeds', 25], ['olive oil', 2], ['chili powder', 1]],
      'Toss the pumpkin seeds with the oil, chili powder and a pinch of salt. Toast in a dry pan over medium heat for 3 to 4 minutes, stirring, until they start to pop.',
      ['Snack']],
    ['Caribbean', 'Pineapple and coconut cup', [['pineapple', 150], ['coconut grated', 10], ['lime juice', 5]],
      'Cut the pineapple into chunks, squeeze the lime over and sprinkle with the grated coconut.',
      ['Snack']]
  ];
  var haveR = new Set(recipes.map(function (r) { return r[1]; }));
  NEW_RECIPES.forEach(function (r) {
    var ok = r[2].every(function (i) { return haveF.has(i[0]); });
    if (ok && !haveR.has(r[1])) { recipes.push(r); haveR.add(r[1]); }
  });
})();
