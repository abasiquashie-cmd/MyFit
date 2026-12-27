/* 5.93.1 Diet filters by ingredient.
   Vegan, gluten-free and dairy-free used to allow only hand-reviewed dishes, so a vegan had
   12 breakfasts and a gluten-free user 15. Many more dishes are made only of safe ingredients.
   Every ingredient in the recipe list is classed here (tests/browser/foodlimits.test.cjs fails when a new one is not). A dish now also passes a diet filter when
   every one of its ingredients is safe for it. When an ingredient often hides meat, dairy or
   gluten (prepared foods, breads, sauces), it counts as unsafe.
   The same table stops the Vegetarian and Vegan eating styles letting through prepared foods
   such as a club sandwich or skyr, and keeps pork-free plans away from baked beans and pea soup. */
(function () {
  if (typeof recipeAllowed !== 'function' || window.__diets5931) return;

  function set(s) { var o = {}; s.split('|').forEach(function (k) { o[k] = 1; }); return o; }
  /* Contains meat or fish, or often does. */
  var MEAT = set('bacon|beef steak|breaded fried fish|butter chicken with rice|cheeseburger|chicken breast|chicken drumsticks|chicken fingers|chicken soup|' +
    'chicken thighs skin on|chicken thighs skinless|chicken wings|club sandwich|cod|donair|fish sauce|ginger beef|gravy|grilled chicken breast|ground pork|' +
    'ground turkey|hot dog|lamb|lean ground beef|meatloaf|montreal smoked meat|pea soup|peameal bacon|pho|pork chop|pork rinds|pork tenderloin|pulled pork|' +
    'roast beef|salmon|salt beef|salt cod|sardines|sausage|shrimp|sliced ham|smoked salmon|tuna|turkey|turkey bacon|kimchi|baked beans|pie crust|bannock|tourtiere');
  /* Other animal foods, or often made with them (milk, egg, honey). */
  var ANIMAL = set('butter|cheddar cheese|cheese curds|cheese slice|coleslaw|cottage cheese|cream cheese|egg|egg noodles cooked|english muffin|feta|fried eggs|' +
    'granola|greek yogurt|heavy cream|honey|kraft dinner|macaroni and cheese|mashed potatoes|mayonnaise|milk|montreal bagel|mozzarella|pancake|paneer|parmesan|' +
    'perogies|protein powder|ricotta|scrambled eggs|skyr|sour cream|swiss cheese|tomato soup|burger bun|hot dog bun|kaiser roll|cereal|roti');
  /* Dairy, or often made with it. */
  var DAIRY = set('butter|butter chicken with rice|cheddar cheese|cheese curds|cheese slice|cheeseburger|club sandwich|cottage cheese|cream cheese|donair|' +
    'english muffin|feta|granola|greek yogurt|heavy cream|kraft dinner|macaroni and cheese|mashed potatoes|milk|mozzarella|pancake|paneer|parmesan|perogies|' +
    'pie crust|protein powder|ricotta|skyr|sour cream|swiss cheese|tomato soup|chicken fingers|breaded fried fish|meatloaf|bannock|burger bun|hot dog bun|' +
    'kaiser roll|scrambled eggs|gravy|coleslaw|cereal|home fries|hot dog|sausage|roti|tourtiere');
  /* Gluten, or often made with it or cross-contaminated (oats). */
  var GLUTEN = set('bagel|baguette|bannock|bread|breadcrumbs|breaded fried fish|bulgur cooked|burger bun|cereal|cheeseburger|chicken fingers|chicken soup|' +
    'chili bean paste|club sandwich|cooked spaghetti|crusty bread|donair|egg noodles cooked|english muffin|flour dry|ginger beef|gochujang|granola|gravy|hot dog|' +
    'hot dog bun|kaiser roll|kraft dinner|macaroni and cheese|meatloaf|miso|montreal bagel|oats dry|pancake|pasta|perogies|pho|pie crust|pita|protein powder|' +
    'roti|sausage|semolina dry|soba cooked|soda crackers|soy sauce|tomato soup|tortilla|whole wheat flour|whole wheat toast|butter chicken with rice|' +
    'french fries|baked beans|montreal smoked meat|tourtiere');
  /* Fish and seafood: the part of the meat table a pescatarian still eats. */
  var FISH = set('breaded fried fish|cod|fish sauce|salmon|salt cod|sardines|shrimp|smoked salmon|tuna');
  /* Often has pork in it. */
  var PORK = set('club sandwich|pea soup|baked beans|tourtiere');

  var known = {};
  function safe(food, p) {
    if (p.vegan && (MEAT[food] || ANIMAL[food])) return false;
    if ((p.vegan || p.dairyFree) && DAIRY[food]) return false;
    if (p.glutenFree && GLUTEN[food]) return false;
    return true;
  }
  function allSafe(r, p) { return r[2].every(function (x) { return safe(x[0], p); }); }

  /* The Food tab's eating style list gets Pescatarian too (same shape as the others: name, line, filter). */
  try {
    if (typeof DIETS526 !== 'undefined' && !DIETS526.pescatarian) {
      var LAND = /chicken|beef|pork|turkey|bacon|\bham\b|sausage|steak|ground|lamb|hot dog|meat|oxtail|ribs|donair|patty|burger|pulled|goat|duck|wings|brisket|gravy|meatloaf|pho\b/i;
      var out = {};
      Object.keys(DIETS526).forEach(function (k) { out[k] = DIETS526[k]; if (k === 'vegetarian') out.pescatarian = ['Pescatarian', 'Fish and seafood, no meat. Eggs and dairy are fine.', function (r) { return !r[2].some(function (x) { return LAND.test(x[0]) || (MEAT[x[0]] && !FISH[x[0]]); }); }]; });
      Object.keys(DIETS526).forEach(function (k) { delete DIETS526[k]; });
      Object.keys(out).forEach(function (k) { DIETS526[k] = out[k]; });
    }
  } catch (e) { }

  var inner = recipeAllowed;
  recipeAllowed = function (r) {
    var p = prefs();
    if (!r || !Array.isArray(r[2])) return inner.apply(this, arguments);
    // Pork-free and eating styles: the table catches prepared foods the word checks miss.
    if (p.includePork !== true && r[2].some(function (x) { return PORK[x[0]]; })) return false;
    var style = p.diet526;
    if (style === 'vegan' && r[2].some(function (x) { return MEAT[x[0]] || ANIMAL[x[0]] || DAIRY[x[0]]; })) return false;
    if (style === 'vegetarian' && r[2].some(function (x) { return MEAT[x[0]]; })) return false;
    // Pescatarian: fish and seafood stay, every other meat goes (also the prepared foods that hide it).
    if (style === 'pescatarian' && r[2].some(function (x) { return MEAT[x[0]] && !FISH[x[0]]; })) return false;
    if (inner.apply(this, arguments)) return true;
    // Not on a reviewed list: allowed when every ingredient is safe for the diet filters,
    // and the dish passes every other check (allergies, foods to avoid, pork, eating style).
    if (!(p.vegan || p.glutenFree || p.dairyFree) || !allSafe(r, p)) return false;
    var was = S.prep;
    try {
      S.prep = Object.assign({}, p, { vegan: false, glutenFree: false, dairyFree: false });
      if (!inner.apply(this, arguments)) return false;
    } finally { S.prep = was; }
    return !recipeIngredientConflicts(r, p);
  };

  window.__diets5931 = { FISH: FISH, MEAT: MEAT, ANIMAL: ANIMAL, DAIRY: DAIRY, GLUTEN: GLUTEN, PORK: PORK, safe: safe };
})();
