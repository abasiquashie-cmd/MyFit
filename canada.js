/* MyFit 5.59.0 - Canadian table.
   Everyday Canadian / North American foods for typed entry and the photo scan,
   classic recipes, and a "Lighter version" link on each classic.
   Food values per 100 g: 29 of 40 (and poutine, donair, butter tart, bannock, pea soup, smoked meat) come from the Canadian Nutrient File, Health Canada, 2015;
   fish and chips, big breakfast and steak and eggs are worked out from their parts; others use USDA FoodData Central (FNDDS); ginger beef and butter chicken with rice are typical estimates. */
(function () {
  'use strict';
  if (typeof foods === 'undefined' || typeof recipes === 'undefined') return;

  // [name, kcal, protein, carbs, fat (per 100 g), one-piece grams, usual portion grams, aliases]
  var NEW_FOODS = [
    ['home fries', 265, 3, 35.1, 12.5, 150, 150, 'home fries|hash browns|hash brown|breakfast potatoes|fried potatoes|pan fried potatoes|diced potatoes|potato cubes'],
    ['scrambled eggs', 153, 10.4, 3, 11.4, 100, 120, 'scrambled eggs|scrambled egg'],
    ['whole wheat toast', 285, 11.8, 50.5, 3.4, 30, 60, 'whole wheat toast|brown toast|whole wheat bread|brown bread|rye toast|rye bread|multigrain toast|multigrain bread'],
    ['peameal bacon', 146, 28, 1.9, 2.9, 30, 30, 'peameal bacon|back bacon|canadian bacon|peameal'],
    ['turkey bacon', 368, 29.5, 4.2, 25.9, 10, 30, 'turkey bacon'],
    ['english muffin', 227, 8.9, 44.2, 1.7, 57, 57, 'english muffin|english muffins'],
    ['breakfast sandwich', 228, 13.6, 21.7, 9.7, 150, 150, 'breakfast sandwich|egg sandwich|breakfast muffin|egg and cheese muffin'],
    ['big breakfast', 212, 7.7, 20.5, 11.1, 450, 450, 'big breakfast|full breakfast|breakfast plate|lumberjack breakfast|bacon and eggs plate'],
    ['steak and eggs', 202, 12.9, 12.2, 11.3, 300, 300, 'steak and eggs|steak & eggs'],
    ['breakfast hash', 164, 8.7, 9.3, 10.2, 300, 300, 'breakfast hash|hash and eggs|corned beef hash'],
    ['french toast', 229, 7.7, 25, 10.8, 65, 130, 'french toast|pain doré|pain dore'],
    ['waffle', 313, 7.2, 49.3, 9.6, 75, 150, 'waffles|waffle'],
    ['cereal', 397, 12.9, 72.7, 6.3, 40, 40, 'cereal|cheerios|corn flakes|bran flakes|raisin bran|shreddies|frosted flakes'],
    ['tourtiere', 272, 13.9, 19.4, 14.9, 150, 150, 'tourtière|tourtiere|meat pie|pork pie'],
    ['shepherds pie', 144, 6.7, 15.4, 6.4, 300, 300, "shepherd's pie|shepherds pie|pâté chinois|pate chinois|cottage pie"],
    ['ginger beef', 260, 12, 30, 10, 250, 250, 'ginger beef|crispy ginger beef|calgary ginger beef'],
    ['fish and chips', 230, 10.5, 22.9, 10.9, 350, 350, 'fish and chips|fish & chips|fish n chips'],
    ['jiggs dinner', 127, 4.8, 13.7, 6, 450, 450, "jiggs dinner|jigg's dinner|jiggs|boiled dinner|cooked dinner"],
    ['salt beef', 251, 18.2, 0.5, 19, 100, 120, 'salt beef|corned beef'],
    ['caesar salad', 157, 4.7, 6.1, 13.2, 200, 200, 'caesar salad|caesar'],
    ['chili', 112, 5.7, 11.9, 5.5, 300, 300, 'chili|chili con carne|beef chili|chilli'],
    ['kraft dinner', 164, 6.7, 23.1, 5, 300, 300, 'kraft dinner|kd|boxed mac and cheese'],
    ['pho', 77, 5.8, 5.6, 3.3, 600, 600, 'pho|beef pho|pho bo|chicken pho'],
    ['timbits', 426, 5.2, 50.8, 22.9, 15, 15, 'timbits|timbit|donut holes|doughnut holes'],
    ['beavertail', 353, 7.9, 43.5, 16.6, 150, 150, 'beavertail|beavertails|beaver tail|elephant ear'],
    ['club sandwich', 220, 17.2, 19.9, 8.1, 300, 300, 'club sandwich|clubhouse sandwich|clubhouse'],
    ['blt sandwich', 231, 10.9, 29.7, 7.5, 180, 180, 'blt|blt sandwich|bacon lettuce tomato sandwich'],
    ['sub sandwich', 213, 10.5, 20.4, 10, 230, 230, 'sub sandwich|submarine sandwich|sub|hoagie'],
    ['grilled cheese', 368, 13.4, 26.4, 23.3, 130, 130, 'grilled cheese|grilled cheese sandwich'],
    ['meatloaf', 199, 17.5, 7.2, 10.7, 180, 180, 'meatloaf|meat loaf'],
    ['roast beef', 178, 32.9, 0, 3.8, 100, 120, 'roast beef|pot roast|prime rib|beef roast'],
    ['mashed potatoes', 113, 2, 16.9, 4.2, 200, 200, 'mashed potatoes|mashed potato|mash'],
    ['gravy', 53, 3.8, 4.8, 2.4, 60, 60, 'gravy|brown gravy|poutine gravy'],
    ['coleslaw', 78, 1.3, 12.4, 2.6, 100, 100, 'coleslaw|cole slaw|slaw'],
    ['baked beans', 94, 4.8, 21.1, 0.4, 150, 150, 'baked beans|beans and wieners|pork and beans|beans on toast'],
    ['chicken fingers', 293, 15.8, 17, 17.7, 30, 150, 'chicken fingers|chicken strips|chicken tenders|chicken nuggets|nuggets'],
    ['cheese curds', 406, 24, 1.3, 33.8, 30, 60, 'cheese curds|curds'],
    ['nachos', 343, 4.3, 34.9, 21.5, 250, 250, 'nachos|loaded nachos'],
    ['butter chicken with rice', 160, 9, 17, 6, 400, 400, 'butter chicken with rice|butter chicken and rice'],
    ['montreal bagel', 264, 10.6, 52.4, 1.3, 90, 90, 'montreal bagel|sesame bagel|st viateur bagel']
  ];
  // Dish names that contain "and" are kept whole instead of being split into two foods.
  try {
    if (typeof wholeMealProfiles5335 !== 'undefined' && Array.isArray(wholeMealProfiles5335)) {
      wholeMealProfiles5335.push(
        [/\bfish (?:and|&|n) chips\b/, 'Fish and chips (Canadian Nutrient File: battered fish + fries)', [230, 10.5, 22.9, 10.9], 350, 350],
        [/\b(?:beans (?:and|&) wieners|pork (?:and|&) beans|beans (?:and|&) franks)\b/, 'Beans and wieners (Canadian Nutrient File)', [143, 6.8, 15.4, 6.6], 250, 250],
        [/\b(?:mac|macaroni) & cheese\b/, 'Macaroni and cheese (typical estimate)', [190, 7, 23, 8], 220, 220],
        [/\b(?:bacon and eggs|bacon & eggs) breakfast\b/, 'Bacon and eggs breakfast (typical estimate)', [190, 9, 13, 11], 450, 450]
      );
    }
  } catch (e) {}
  // Earlier layers split typed text on "and", so "fish and chips" became fish + potato chips.
  // Join these dish names with "&" before parsing, then put the person's text back.
  if (typeof parse === 'function') {
    var KEEP = [[/\bfish (?:and|n) chips\b/gi, 'fish & chips'], [/\bbeans and wieners\b/gi, 'beans & wieners'], [/\bpork and beans\b/gi, 'pork & beans'], [/\bbeans and franks\b/gi, 'beans & franks'], [/\b(mac|macaroni) and cheese\b/gi, '$1 & cheese']];
    var p0 = parse;
    parse = function () {
      var el = document.getElementById('mealtext'), orig = el && el.value, changed = false;
      if (el && orig) {
        var v = orig;
        KEEP.forEach(function (k) { v = v.replace(k[0], k[1]); });
        if (v !== orig) { el.value = v; changed = true; }
      }
      var back = function () { if (changed && el) el.value = orig; };
      var r;
      try { r = p0.apply(this, arguments); } catch (e) { back(); throw e; }
      return Promise.resolve(r).then(function (x) { back(); return x; }, function (e) { back(); throw e; });
    };
  }

  // Health Canada values for Canadian foods MyFit already had (Canadian Nutrient File, Health Canada, 2015).
  var CNF_EXISTING = {"poutine": [226.0, 7.5, 15.2, 15.3], "donair": [171.0, 12.8, 19.1, 4.4], "butter tart": [459.0, 4.5, 52.9, 26.4], "bannock": [340.0, 5.6, 33.5, 20.1], "pea soup": [71.0, 5.0, 11.6, 0.7], "montreal smoked meat": [113.0, 19.2, 3.2, 2.1]};
  foods.forEach(function (f) { var x = CNF_EXISTING[f[0]]; if (x) { f[1] = x[0]; f[2] = x[1]; f[3] = x[2]; f[4] = x[3]; } });
  var have = new Set(foods.map(function (f) { return f[0]; }));
  NEW_FOODS.forEach(function (f) { if (!have.has(f[0])) foods.push(f); });

  // [cuisine, name, [[food, grams]], short method, meals]
  var C = 'Canadian-inspired';
  var NEW_RECIPES = [
    [C, 'Big breakfast plate', [['scrambled eggs', 120], ['bacon', 24], ['home fries', 150], ['whole wheat toast', 60], ['tomato', 80], ['butter', 5]], 'Fry the diced potatoes until golden, cook the bacon, scramble the eggs, toast the bread and serve with fresh tomato.', ['Breakfast']],
    [C, 'Lighter big breakfast', [['scrambled eggs', 100], ['peameal bacon', 60], ['potato', 150], ['olive oil', 5], ['whole wheat toast', 30], ['tomato', 100]], 'Oven-roast the potato cubes with a little oil, pan-sear the peameal bacon, scramble the eggs and serve with one slice of toast and tomato.', ['Breakfast']],
    [C, 'Steak and eggs with home fries', [['beef steak', 150], ['fried eggs', 100], ['home fries', 150], ['tomato', 60]], 'Sear the steak, rest it and slice. Fry the eggs and potatoes and serve together.', ['Breakfast', 'Dinner']],
    [C, 'Lighter steak and eggs', [['beef steak', 120], ['egg', 100], ['potato', 150], ['olive oil', 5], ['spinach', 60]], 'Sear a smaller steak, poach or boil the eggs, roast the potatoes with a little oil and wilt the spinach.', ['Breakfast', 'Dinner']],
    [C, 'Peameal bacon on a bun', [['peameal bacon', 90], ['burger bun', 60], ['lettuce', 15], ['tomato', 40]], 'Pan-fry the peameal slices until golden, then pile on a bun with lettuce and tomato.', ['Breakfast', 'Lunch']],
    [C, 'Peameal bacon on whole wheat toast', [['peameal bacon', 60], ['whole wheat toast', 60], ['tomato', 80], ['lettuce', 20]], 'Pan-sear the peameal and serve open-faced on toast with tomato and lettuce.', ['Breakfast', 'Lunch']],
    [C, 'Pancakes with maple syrup and bacon', [['pancake', 150], ['maple syrup', 30], ['bacon', 16]], 'Cook the pancakes until bubbles form, flip once, and serve with warm maple syrup and crisp bacon.', ['Breakfast']],
    [C, 'Lighter pancakes with yogurt and berries', [['pancake', 110], ['greek yogurt', 100], ['blueberries', 80], ['maple syrup', 15]], 'Make smaller pancakes and top with Greek yogurt, berries and a drizzle of maple syrup.', ['Breakfast']],
    [C, 'Montreal bagel with cream cheese', [['montreal bagel', 90], ['cream cheese', 30]], 'Toast the bagel and spread with cream cheese.', ['Breakfast', 'Snack']],
    [C, 'Cereal with milk and banana', [['cereal', 40], ['milk', 250], ['banana', 100]], 'Pour the cereal, add cold milk and slice the banana on top.', ['Breakfast']],
    [C, 'Homemade poutine', [['french fries', 200], ['gravy', 100], ['cheese curds', 60]], 'Fry or bake the fries until crisp, top with cheese curds and pour over hot gravy so the curds just soften.', ['Lunch', 'Dinner']],
    [C, 'Lighter oven-fry poutine', [['potato', 250], ['olive oil', 10], ['gravy', 60], ['cheese curds', 30]], 'Cut potatoes into wedges, toss with a little oil and bake until crisp. Top with fewer curds and a lighter pour of gravy.', ['Lunch', 'Dinner']],
    [C, 'Calgary ginger beef with rice', [['ginger beef', 250], ['white rice', 150], ['broccoli', 80]], 'Warm the crispy ginger beef and serve over rice with steamed broccoli.', ['Dinner']],
    [C, 'Halifax donair', [['donair', 300]], 'Warm the pita, add sliced donair meat, tomato, onion and sweet donair sauce, then roll up.', ['Lunch', 'Dinner']],
    [C, 'Lighter donair bowl', [['lean ground beef', 120], ['white rice', 120], ['tomato', 60], ['onion', 30], ['lettuce', 40], ['greek yogurt', 40]], 'Season the beef with oregano, garlic and pepper and brown it. Serve over rice with vegetables and a yogurt sauce.', ['Lunch', 'Dinner']],
    [C, 'Montreal smoked meat sandwich', [['montreal smoked meat', 150], ['whole wheat toast', 70]], 'Steam the smoked meat until hot, then stack it on rye with mustard.', ['Lunch']],
    [C, 'Smoked meat half-sandwich and salad', [['montreal smoked meat', 75], ['whole wheat toast', 60], ['green salad', 150]], 'Make a half-stack sandwich on rye with mustard and serve with a big green salad.', ['Lunch']],
    [C, 'Jiggs dinner', [['salt beef', 120], ['potato', 150], ['cabbage', 100], ['carrots', 80], ['split peas cooked', 80]], 'Simmer the salt beef, then add potatoes, carrots and cabbage to the pot. Serve with pease pudding.', ['Dinner']],
    [C, 'Lighter Jiggs dinner', [['salt beef', 70], ['potato', 120], ['cabbage', 150], ['carrots', 100], ['split peas cooked', 80]], 'Same pot dinner with less salt beef and more cabbage and carrots.', ['Dinner']],
    [C, 'Fish and chips with coleslaw', [['breaded fried fish', 150], ['french fries', 150], ['coleslaw', 80]], 'Fry the battered fish until golden, serve with chips, coleslaw and a lemon wedge.', ['Dinner']],
    [C, 'Lighter baked fish and oven fries', [['cod', 150], ['breadcrumbs', 15], ['potato', 200], ['olive oil', 10], ['coleslaw', 60]], 'Coat the cod in seasoned crumbs and bake. Bake potato wedges with a little oil and serve with slaw.', ['Dinner']],
    [C, 'Burger and fries', [['cheeseburger', 180], ['french fries', 120]], 'Grill the burger, add cheese in the last minute and serve with fries.', ['Lunch', 'Dinner']],
    [C, 'Wings and fries', [['chicken wings', 250], ['french fries', 120]], 'Bake or fry the wings until crisp, toss in sauce and serve with fries.', ['Dinner']],
    [C, 'Lighter baked wings with veggies', [['chicken wings', 200], ['carrots', 80], ['celery', 60]], 'Bake the wings on a rack until crisp, toss in a dry rub and serve with carrot and celery sticks.', ['Dinner']],
    [C, 'Club sandwich', [['club sandwich', 300]], 'Layer toasted bread with turkey, bacon, lettuce, tomato and mayo, then cut into quarters.', ['Lunch']],
    [C, 'BLT sandwich', [['whole wheat toast', 60], ['bacon', 24], ['lettuce', 20], ['tomato', 50], ['mayonnaise', 15]], 'Crisp the bacon, toast the bread and layer with lettuce, tomato and a little mayo.', ['Lunch']],
    [C, 'Roast beef dinner', [['roast beef', 150], ['mashed potatoes', 200], ['gravy', 60], ['carrots', 80], ['green beans', 80]], 'Slice the roast beef and serve with mashed potatoes, gravy and the vegetables.', ['Dinner']],
    [C, 'Lighter roast beef dinner', [['roast beef', 120], ['potato', 150], ['gravy', 30], ['carrots', 100], ['green beans', 120]], 'Lean roast beef with boiled potatoes, a little gravy and extra vegetables.', ['Dinner']],
    [C, 'Meatloaf, mashed potatoes and corn', [['meatloaf', 180], ['mashed potatoes', 200], ['corn', 80]], 'Bake the meatloaf until it reaches 71°C, slice and serve with mash and corn.', ['Dinner']],
    [C, 'Chicken fingers and fries', [['chicken fingers', 150], ['french fries', 120], ['coleslaw', 60]], 'Bake or fry the chicken fingers until golden and serve with fries and slaw.', ['Lunch', 'Dinner']],
    [C, 'Lighter oven chicken strips', [['chicken breast', 150], ['breadcrumbs', 20], ['potato', 150], ['olive oil', 5]], 'Coat strips of chicken breast in seasoned crumbs and bake. Serve with baked potato wedges.', ['Lunch', 'Dinner']],
    [C, 'Kraft Dinner with hot dogs', [['kraft dinner', 300], ['hot dog', 50]], 'Cook the macaroni, stir in the cheese sauce and slice in a warmed hot dog.', ['Lunch', 'Dinner']],
    [C, 'Lighter mac and cheese with tuna and peas', [['macaroni and cheese', 200], ['tuna', 70], ['peas', 80]], 'Make a smaller pot of mac and cheese and stir in tuna and peas for protein and fibre.', ['Lunch', 'Dinner']],
    [C, 'Bannock with baked beans', [['bannock', 100], ['baked beans', 150]], 'Warm the bannock in a pan and serve with hot baked beans.', ['Breakfast', 'Lunch']],
    [C, 'Beef pho', [['pho', 600]], 'Pour hot broth over rice noodles and thin beef, then add herbs, bean sprouts and lime.', ['Lunch', 'Dinner']],
    [C, 'Butter chicken with rice', [['butter chicken with rice', 400]], 'Warm the butter chicken and serve over basmati rice.', ['Dinner']]
  ];
  var haveR = new Set(recipes.map(function (r) { return r[1]; }));
  NEW_RECIPES.forEach(function (r) {
    var ok = r[2].every(function (i) { return foods.some(function (f) { return f[0] === i[0]; }); });
    if (ok && !haveR.has(r[1])) recipes.push(r);
  });

  // Classic -> lighter version (some point at recipes that were already in MyFit).
  var LIGHTER = {
    'Big breakfast plate': 'Lighter big breakfast',
    'Bacon, eggs and toast': 'Lighter big breakfast',
    'Steak and eggs with home fries': 'Lighter steak and eggs',
    'Peameal bacon on a bun': 'Peameal bacon on whole wheat toast',
    'Pancakes with maple syrup and bacon': 'Lighter pancakes with yogurt and berries',
    'Homemade poutine': 'Lighter oven-fry poutine',
    'Calgary ginger beef with rice': 'Beef and vegetable stir-fry with rice',
    'Halifax donair': 'Lighter donair bowl',
    'Montreal smoked meat sandwich': 'Smoked meat half-sandwich and salad',
    'Jiggs dinner': 'Lighter Jiggs dinner',
    'Fish and chips with coleslaw': 'Lighter baked fish and oven fries',
    'Burger and fries': 'Hamburger with oven fries and salad',
    'Wings and fries': 'Lighter baked wings with veggies',
    'Club sandwich': 'Turkey and cheese sandwich with carrots',
    'Roast beef dinner': 'Lighter roast beef dinner',
    'Chicken fingers and fries': 'Lighter oven chicken strips',
    'Kraft Dinner with hot dogs': 'Lighter mac and cheese with tuna and peas',
    'Butter chicken with rice': 'Honey garlic chicken with rice and broccoli'
  };
  function idxOf(name) { for (var i = 0; i < recipes.length; i++) if (recipes[i][1] === name) return i; return -1; }

  function addLighter() {
    try {
      if (typeof plannerTab === 'undefined' || plannerTab !== 'Detail' || typeof detailIndex === 'undefined') return;
      var r = recipes[detailIndex]; if (!r) return;
      var app = document.getElementById('app'); if (!app || app.querySelector('.lighter559')) return;
      var to = LIGHTER[r[1]], j = to ? idxOf(to) : -1;
      var back = null;
      Object.keys(LIGHTER).forEach(function (k) { if (LIGHTER[k] === r[1] && !back) back = k; });
      var k = back ? idxOf(back) : -1;
      if (j < 0 && k < 0) return;
      var box = document.createElement('div');
      box.className = 'lighter559';
      box.style.cssText = 'margin:12px 0;padding:14px;border-radius:14px;background:var(--k-1b2721,#1b2721);border:1px solid var(--k-64796b,#64796b);display:grid;gap:10px';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'wide alt';
      b.style.cssText = 'font-size:17px;min-height:48px';
      var t = document.createElement('div');
      t.style.cssText = 'font-size:17px;color:var(--k-ffffff,#fff);line-height:1.4';
      if (j >= 0) {
        var kc = function (x) { return Math.round(recipes[x][2].reduce(function (s, it) { var f = foods.find(function (q) { return q[0] === it[0]; }); return s + (f ? f[1] * it[1] / 100 : 0); }, 0)); };
        var coach = ''; try { coach = String(coachMessage()[0] || '').split(' ')[0]; } catch (e) {}
        t.textContent = (coach ? coach + ': ' : '') + (HEAVY.has(r[1]) ? 'Enjoy this as your treat meal, or try the lighter version: about ' : 'Want a lighter version? About ') + kc(j) + ' kcal instead of ' + kc(detailIndex) + ' kcal.';
        b.textContent = 'See: ' + to;
        b.onclick = function () { openRecipeDetail(j); };
      } else {
        t.textContent = 'This is the lighter version of a Canadian classic.';
        b.textContent = 'See the classic: ' + back;
        b.onclick = function () { openRecipeDetail(k); };
      }
      box.append(t, b);
      var anchor = app.querySelector('.dish-photo, [data-dish]');
      if (anchor) anchor.insertAdjacentElement('afterend', box);
      else { var h = app.querySelector('h2, h3'); if (h) h.insertAdjacentElement('afterend', box); else app.prepend(box); }
    } catch (e) {}
  }
  if (typeof render === 'function') {
    var r0 = render;
    render = function () { var out = r0.apply(this, arguments); addLighter(); return out; };
  }


  // Treat meals: heavy classics are planned by the coach at most once a week (on one rotating treat slot).
  // Anything the person picks themselves is never changed.
  var HEAVY = new Set(['Big breakfast plate', 'Steak and eggs with home fries', 'Pancakes with maple syrup and bacon', 'Homemade poutine',
    'Calgary ginger beef with rice', 'Halifax donair', 'Montreal smoked meat sandwich', 'Jiggs dinner', 'Fish and chips with coleslaw',
    'Burger and fries', 'Wings and fries', 'Club sandwich', 'Chicken fingers and fries', 'Kraft Dinner with hot dogs', 'Butter chicken with rice']);
  var TREAT_SLOTS = [[5, 'Dinner'], [6, 'Breakfast'], [6, 'Dinner'], [0, 'Breakfast']]; // Fri dinner, Sat breakfast, Sat dinner, Sun breakfast
  function weekNo(d) { var t = new Date(d + 'T12:00:00'); return Math.floor((t.getTime() / 864e5 + 3) / 7); }
  function isTreatSlot(d, slot) {
    var ts = TREAT_SLOTS[((weekNo(d) % 4) + 4) % 4];
    return new Date(d + 'T12:00:00').getDay() === ts[0] && slot === ts[1];
  }
  function userChose(d, slot, i) {
    try {
      var k = d + '|' + slot;
      if (S.manualPlan && S.manualPlan[k] === i) return true;
      if (S.self543 && S.self543.mp && S.self543.mp[k] === recipes[i][1]) return true;
    } catch (e) {}
    return false;
  }
  if (typeof planned === 'function' && typeof picks === 'function') {
    var pl0 = planned;
    planned = function (d, slot) {
      var x = pl0.apply(this, arguments);
      try {
        if (!x || !x.r || !HEAVY.has(x.r[1]) || isTreatSlot(d, slot) || userChose(d, slot, x.i)) return x;
        var lj = idxOf(LIGHTER[x.r[1]] || '');
        if (lj >= 0 && recipes[lj][4].indexOf(slot) >= 0 && recipeAllowed(recipes[lj])) return { r: recipes[lj], i: lj };
        var alt = picks(slot).filter(function (y) { return !HEAVY.has(y.r[1]); });
        if (alt.length) { var n = alt.length, k = typeof dateSeed === 'function' ? dateSeed(d) : 0; return alt[((k % n) + n) % n]; }
      } catch (e) {}
      return x;
    };
  }
  window.__treat559 = { HEAVY: HEAVY, isTreatSlot: isTreatSlot };

  // Detailed steps for the new recipes (shown when "detailed steps" is on).
  // Not called S: that hid the saved data from the whole file, so userChose() above never saw a pick and heavy dishes people chose were swapped (7.54.2).
  var DETAIL = window.recipeSteps548 = window.recipeSteps548 || {};
  var STEPS = {
    'Big breakfast plate': ['Dice the potatoes into 2 cm cubes. Heat a little oil in a large pan over medium heat and cook them 15 to 18 minutes, turning every few minutes, until golden. Season with salt and pepper.', 'Meanwhile cook the bacon in a second pan over medium heat, 3 to 4 minutes a side, then drain on paper towel.', 'Beat the eggs with a pinch of salt. Cook over low heat in a little butter, stirring slowly, until just set, about 2 to 3 minutes.', 'Toast the bread and cut the tomato into wedges. Season the tomato with black pepper.', 'Plate everything and eat while hot.'],
    'Lighter big breakfast': ['Heat the oven to 220°C / 425°F. Toss the potato cubes with the oil, salt and pepper and roast 20 to 25 minutes, turning once.', 'Pan-sear the peameal bacon slices 2 to 3 minutes a side in a dry non-stick pan until golden and hot through.', 'Scramble the eggs over low heat in the same pan.', 'Serve with one slice of toast and plenty of tomato.'],
    'Steak and eggs with home fries': ['Take the steak out of the fridge 20 minutes early. Pat dry and season with salt and pepper.', 'Cook the diced potatoes in a little oil over medium heat 15 to 18 minutes until golden.', 'Heat a heavy pan until very hot. Sear the steak 3 to 4 minutes a side for medium (63°C / 145°F). Rest 5 minutes, then slice across the grain.', 'Fry the eggs in the steak pan over medium-low heat.', 'Serve with tomato wedges.'],
    'Homemade poutine': ['Bake or fry the fries until crisp and deep golden.', 'Bring the gravy to a simmer so it is very hot.', 'Put the fries in a bowl, scatter the cheese curds on top (let curds sit at room temperature 30 minutes first so they squeak and melt better).', 'Pour the hot gravy over and eat right away.'],
    'Lighter oven-fry poutine': ['Heat the oven to 220°C / 425°F. Cut potatoes into wedges, toss with the oil, salt and pepper.', 'Bake 30 to 35 minutes on a lined tray, turning once, until crisp.', 'Top with the curds and a lighter pour of very hot gravy.'],
    'Halifax donair': ['Warm the pita in a dry pan 20 seconds a side.', 'Heat the sliced donair meat in a hot pan until the edges crisp.', 'Fill the pita with meat, diced tomato and onion, then add donair sauce and roll it up in foil.'],
    'Lighter donair bowl': ['Brown the lean ground beef with garlic powder, oregano, paprika and pepper, 6 to 8 minutes until no pink remains (71°C / 160°F).', 'Mix Greek yogurt with a little garlic, lemon and a pinch of sugar for a lighter donair-style sauce.', 'Build the bowl: rice, beef, tomato, onion and lettuce, then the sauce.'],
    'Jiggs dinner': ['Soak the salt beef overnight in cold water, then drain.', 'Cover with fresh water and simmer 2 hours.', 'Add the potatoes and carrots and simmer 20 minutes, then add the cabbage wedges for the last 10 to 15 minutes.', 'Serve with pease pudding made from cooked split peas.'],
    'Fish and chips with coleslaw': ['Pat the fish dry and dip it in batter.', 'Fry in oil at 180°C / 350°F for 4 to 6 minutes until golden and the fish flakes (63°C / 145°F).', 'Serve with chips, coleslaw and lemon.'],
    'Lighter baked fish and oven fries': ['Heat the oven to 220°C / 425°F. Bake the oiled potato wedges 30 minutes.', 'Coat the cod with breadcrumbs seasoned with salt, pepper and paprika. Bake on the top rack 12 to 15 minutes until it flakes (63°C / 145°F).', 'Serve with a small portion of slaw and lemon.'],
    'Roast beef dinner': ['Roast the beef at 180°C / 350°F until 57°C / 135°F inside for medium-rare, then rest 15 minutes.', 'Boil the potatoes until tender and mash with a little milk and butter.', 'Steam the carrots and green beans 6 to 8 minutes.', 'Slice the beef thinly and serve with gravy.'],
    'Meatloaf, mashed potatoes and corn': ['Mix ground beef, breadcrumbs, egg, onion and seasoning. Shape into a loaf.', 'Bake at 180°C / 350°F about 1 hour until 71°C / 160°F inside.', 'Serve sliced with mashed potatoes and corn.'],
    'Calgary ginger beef with rice': ['Cook the rice.', 'Reheat the crispy ginger beef in a hot oven or air fryer 5 to 8 minutes so it stays crisp.', 'Steam the broccoli 4 minutes and serve everything together.']
  };
  Object.keys(STEPS).forEach(function (n) { if (!DETAIL[n]) DETAIL[n] = { m: STEPS[n], z: [['Salt', 0.25], ['Black pepper', 0.125]] }; });

  window.__canada559 = { foods: NEW_FOODS.length, recipes: NEW_RECIPES.length, LIGHTER: LIGHTER };
})();
