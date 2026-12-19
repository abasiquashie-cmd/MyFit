/* 5.93.6 Meat and fish: recipes use cooked weights (the calories are for cooked meat), but you buy it raw.
   Chicken, beef, pork and lamb lose about a quarter of their weight in cooking; fish and shrimp about 15%.
   - The grocery list (and the prices, packs and kitchen stock built on it) uses the raw weight to buy.
   - Recipes and the Food tab's suggested meal say "cooked" next to the grams. */
(function () {
  var MEAT = 0.75, FISH = 0.85;
  var YIELD = {
    'chicken breast': MEAT, 'chicken thighs skinless': MEAT, 'chicken thighs skin on': MEAT, 'chicken drumsticks': MEAT,
    'chicken wings': MEAT, 'turkey': MEAT, 'ground turkey': MEAT, 'lean ground beef': MEAT, 'ground pork': MEAT,
    'steak': MEAT, 'beef steak': MEAT, 'pork chop': MEAT, 'pork tenderloin': MEAT, 'lamb': MEAT, 'cooked goat meat': MEAT,
    'salmon': FISH, 'cod': FISH, 'shrimp': FISH
  };
  function rawGrams(name, g) { var y = YIELD[name]; return y ? Math.round(g / y) : g; }
  window.cooked5936 = { yield: YIELD, raw: rawGrams, is: function (n) { return !!YIELD[n]; } };

  // Grocery amounts: every recipe's meat and fish become raw weights.
  if (typeof shoppingRecipeParts === 'function') {
    var baseParts = shoppingRecipeParts;
    window.shoppingRecipeParts = shoppingRecipeParts = function () {
      var p = baseParts.apply(this, arguments);
      try { Object.keys(p).forEach(function (n) { if (YIELD[n]) p[n] = rawGrams(n, p[n]); }); } catch (e) { }
      return p;
    };
  }
  if (typeof shopQty === 'function') {
    var baseQty = shopQty;
    window.shopQty = shopQty = function (name) {
      var q = baseQty.apply(this, arguments);
      return YIELD[name] && typeof q === 'string' ? q.replace(/^(\d+) g · /, '$1 g raw · ') : q;
    };
  }
  // Recipe page: "308 g cooked" in grams view.
  if (typeof recipeMeasure === 'function') {
    var baseMeasure = recipeMeasure;
    window.recipeMeasure = recipeMeasure = function (name, g, mode) {
      var m = baseMeasure.apply(this, arguments);
      return YIELD[name] && mode !== 'kitchen' && typeof m === 'string' ? m.replace(/^(\d+(?:\.\d+)?) g/, '$1 g cooked') : m;
    };
  }
})();
