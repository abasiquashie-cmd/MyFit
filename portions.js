/* 5.93.0 Realistic portions.
   Scaling a recipe up for a big calorie target used to multiply everything, so a 3,700 kcal plan
   asked for 6 or 7 eggs and 5 slices of bread at one meal. Recipes with a fixed portion never
   scaled, so a 400 kcal snack filled a 150 kcal slot on a small plan.
   Now, for planned portions (the meal's share of the day):
   1. Foods eaten by the piece stop at a realistic count, but never below what the recipe itself uses.
   2. Fixed-portion recipes shrink, down to half (a third for snacks), when they are over the meal's share.
   3. Calories still missing come from a simple side, its own line marked side: true, which the
      grocery list, logging and day totals pick up like any other ingredient.
   Treat meals keep their full portion. */
(function () {
  if (typeof recipeItems !== 'function' || window.__portions5930) return;
  var inner = recipeItems;
  var SHARE = { Breakfast: .25, Lunch: .3, Dinner: .35, Snack: .1 };

  /* Most of a food per serving: [grams per piece, pieces]. Whole pieces when rounded. */
  var CAP = {
    'egg': [50, 4], 'fried egg': [46, 4], 'fried eggs': [46, 4], 'scrambled eggs': [55, 4],
    'bread': [30, 4], 'whole wheat toast': [30, 4], 'crusty bread': [30, 4],
    'tortilla': [30, 3], 'pita': [60, 2], 'roti': [60, 2], 'english muffin': [57, 2],
    'bagel': [100, 1], 'montreal bagel': [100, 1], 'burger bun': [55, 1], 'hot dog bun': [50, 1],
    'banana': [118, 1], 'potato': [150, 2], 'sweet potato': [130, 2], 'carrots': [60, 2], 'carrot': [60, 2], 'apple': [182, 2], 'pear': [178, 2], 'orange': [130, 2]
  };
  var WHOLE = { 'egg': 1, 'bread': 1, 'whole wheat toast': 1, 'tortilla': 1, 'fried egg': 1, 'fried eggs': 1 };
  var BREADY = /\b(bread|toast|tortilla|pita|roti|bagel|bun|muffin|naan|wrap|sandwich)\b/i;
  var STARCH = /\b(rice|pasta|noodles?|potato(es)?|couscous|quinoa|spaghetti|macaroni|udon|ramen)\b/i;

  /* Sides: [food, grams per unit, most units, label one, label many]. */
  var SIDE = {
    bread: ['bread', 30, 4, 'slice toast', 'slices toast'],
    rice: ['white rice', 90, 4, 'half cup rice', 'half cups rice'],
    milk: ['milk', 250, 2, 'cup milk', 'cups milk'],
    soy: ['soy milk', 250, 2, 'cup soy milk', 'cups soy milk'],
    banana: ['banana', 118, 1, 'banana', 'bananas']
  };
  /* 5.93.6 Seasonings, herbs, sauces and juices grow with the portion only up to 1½ times the recipe's own amount. */
  var SEASON = /^(garlic|ginger|cumin|turmeric|garam masala|thyme|oregano|cinnamon|curry powder|cardamom|chili powder|black pepper|cloves|berbere|sumac|basil|cilantro|parsley|dill|green onion|soy sauce|fish sauce|vinegar|lime juice|lemon juice|miso|gochujang|chili bean paste|chipotle|capers|mustard|hot sauce|baking powder|serrano pepper)$/;
  /* 5.93.6 Vegetable side dishes (under about 10% of calories from protein) planned as a lunch or dinner get a
     protein beside them instead of growing to 550 g of vegetables. First one the diet allows:
     [food, most grams, grams per unit for a count label or 0, label]. */
  var PROTEIN = [
    ['chicken breast', 200, 0, 'chicken breast'],
    ['cod', 200, 0, 'baked cod'],
    ['egg', 150, 50, 'egg'],
    ['chickpeas', 250, 0, 'chickpeas'],
    ['tofu', 250, 0, 'tofu']
  ];
  var MEATY = /chicken|beef|pork|lamb|turkey|goat|steak|sausage|bacon|\bham\b|fish|cod|salmon|tuna|shrimp|sardine|\beggs?\b|paneer|tofu|tempeh|lentil|chickpea|beans|peas\b|yogurt|cheese|skyr|protein/;
  function lowProtein(r) {
    var k = 0, p = 0;
    r[2].forEach(function (x) { var f = food(x[0]); if (f) { k += f[1] * x[1] / 100; p += f[2] * x[1] / 100; } });
    return k > 0 && 4 * p / k < .105 && !r[2].some(function (x) { return MEATY.test(x[0]); });
  }
  function proteinOk(name) {
    var p = prefs(), style = p.diet526;
    if (name === 'chicken breast' && (style === 'vegetarian' || style === 'vegan' || style === 'pescatarian' || p.vegetarian || p.vegan)) return false;
    if (name === 'cod' && (style === 'vegetarian' || style === 'vegan' || p.vegetarian || p.vegan)) return false;
    if (name === 'egg' && (style === 'vegan' || p.vegan)) return false;
    return allowed([name, 100]);
  }
  function food(n) { return foods.find(function (f) { return f[0] === n; }); }
  function kcal(items) { return items.reduce(function (s, x) { return s + x.k * x.g / 100; }, 0); }
  function treat(r) { var t = window.__treat559; return !!(t && t.HEAVY && t.HEAVY.has(r[1])); }
  function fixed(r) {
    try { return sourcedBreakfastRecipes.has(r) || (isQuickRecipe(recipes.indexOf(r)) && !TAGS521[r[1]]); } catch (e) { return false; }
  }
  /* A side must pass the diet filters, allergies and foods to avoid, and the eating style:
     no sides on keto, only a drink on low carb, soy milk in place of milk for vegans. */
  function allowed(s) {
    var p = prefs(), style = p.diet526, x = ['', 'side', [[s[0], s[1]]]];
    if (style === 'keto') return false;
    if (style === 'lowcarb' && !/milk$/.test(s[0])) return false;
    if ((p.vegan || p.dairyFree || style === 'vegan') && s[0] === 'milk') return false;
    try {
      if (recipeIngredientConflicts(x, p)) return false;
      if (typeof recipeBlockedBy516 === 'function' && recipeBlockedBy516(x).length) return false;
      if (window.__diets5931 && !window.__diets5931.safe(s[0], p)) return false;
    } catch (e) { return false; }
    return true;
  }
  function sideOrder(r, slot) {
    var names = r[2].map(function (x) { return x[0]; }).join(' ') + ' ' + r[1];
    var o;
    if (slot === 'Breakfast') o = BREADY.test(names) ? ['banana', 'milk'] : ['bread', 'banana', 'milk'];
    else if (BREADY.test(names)) o = ['milk', 'banana'];
    else o = STARCH.test(names) ? ['bread', 'milk', 'banana'] : ['rice', 'bread', 'milk', 'banana'];
    // Milk, or soy milk where milk is not allowed.
    return o.reduce(function (a, k) { return k === 'milk' ? a.concat(['milk', 'soy']) : a.concat([k]); }, []);
  }

  function portions(r, slot, items) {
    var target = targets()[0] * (SHARE[slot] || .25), base = {};
    r[2].forEach(function (x) { base[x[0]] = (base[x[0]] || 0) + x[1]; });
    var out = items.map(function (x) { return Object.assign({}, x); });
    var now = kcal(out);
    if (!(now > 0) || !(target > 0)) return items;

    /* 2. Fixed portions over their share shrink to it, down to half (a third for snacks). 7.24.1: from 10% over, not 30%:
       on a small plan two or three of them in one day added up to a day 11–22% over target. */
    if ((fixed(r) || slot === 'Snack') && !treat(r) && now > target * 1.1) {
      var whole = out.reduce(function (s, x) { return s + x.k * (base[x.name] || x.g) / 100; }, 0);
      var f = Math.min(1, Math.max((slot === 'Snack' ? .35 : .5) * whole / now, target / now)); // a meal-sized recipe as a snack: about a third
      out.forEach(function (x) { x.g = Math.max(1, Math.round(x.g * f)); });
    }
    /* 4. Seasonings stop at 1½ times the recipe's amount. */
    out.forEach(function (x) { if (SEASON.test(x.name) && base[x.name] && x.g > base[x.name] * 1.5) x.g = Math.round(base[x.name] * 1.5); });
    /* 1. Realistic counts. */
    var cut = 0;
    out.forEach(function (x) {
      var c = CAP[x.name]; if (!c) return;
      var most = Math.max(c[0] * c[1], base[x.name] || 0);
      if (x.g > most) { cut += x.k * (x.g - most) / 100; x.g = most; }
      if (WHOLE[x.name] && x.g >= c[0] * .75) x.g = Math.max(c[0], Math.round(x.g / c[0]) * c[0]);
    });
    now = kcal(out);
    /* 7.21.0 A snack has no side, so what a cap takes off comes back from the rest of the dish, up to twice the recipe's amount. */
    if (slot === 'Snack' && cut > 0 && !treat(r) && now < target) {
      var grow = out.filter(function (x) { return !CAP[x.name] && !SEASON.test(x.name) && base[x.name]; }), gk = kcal(grow);
      if (gk > 0) { var up = 1 + Math.min(cut, target - now) / gk; grow.forEach(function (x) { x.g = Math.round(Math.max(x.g, Math.min(x.g * up, base[x.name] * 2))); }); }
      now = kcal(out);
    }

    /* 5. A vegetable side dish as a lunch or dinner: the dish takes about 60% of the meal, a protein the rest. */
    if ((slot === 'Lunch' || slot === 'Dinner') && !treat(r) && lowProtein(r)) {
      for (var j = 0; j < PROTEIN.length; j++) {
        var pr = PROTEIN[j], pf = food(pr[0]);
        if (!pf || !proteinOk(pr[0])) continue;
        var pg = Math.min(pr[1], Math.max(80, target * .35 / pf[1] * 100));
        pg = pr[2] ? Math.max(pr[2], Math.round(pg / pr[2]) * pr[2]) : Math.round(pg / 10) * 10;
        var pk = pf[1] * pg / 100, room = target - pk;
        // The dish itself stays a side-sized plate: at most 1½ times the recipe's amounts.
        out.forEach(function (x) { if (base[x.name] && x.g > base[x.name] * 1.5) x.g = Math.round(base[x.name] * 1.5); });
        now = kcal(out);
        if (now > room && room > 0) { var sh = room / now; out.forEach(function (x) { x.g = Math.max(1, Math.round(x.g * sh)); }); }
        var n2 = pr[2] ? pg / pr[2] : 0;
        out.push({ name: pr[0], g: pg, k: pf[1], p: pf[2], c: pf[3], f: pf[4], source: 'Protein to make it a full meal',
          side: true, sideNote: 'Protein to make it a full meal',
          label: pr[2] ? n2 + ' ' + (n2 === 1 ? pr[3] : pr[3] + 's') : pg + ' g ' + pr[3] });
        break;
      }
    }
    now = kcal(out);
    /* 3. Up to two sides for what is still missing (not for snacks or treats). */
    var gap = target - now, added = 0;  // now includes any protein added above
    if (slot !== 'Snack' && !treat(r)) {
      var have = {}; out.forEach(function (x) { have[x.name] = 1; });
      var keys = sideOrder(r, slot);
      for (var i = 0; i < keys.length && added < 2 && gap >= Math.max(Math.min(90, target * .2), target * .1); i++) {
        var s = SIDE[keys[i]], fd = food(s[0]);
        if (!fd || have[s[0]] || !allowed(s)) continue;
        var per = fd[1] * s[1] / 100, n = Math.min(s[2], Math.round(gap / per));
        if (n < 1) continue;
        out.push({ name: s[0], g: n * s[1], k: fd[1], p: fd[2], c: fd[3], f: fd[4], source: 'Side to reach your target',
          side: true, label: n + ' ' + (n === 1 ? s[3] : s[4]) });
        have[s[0]] = 1; if (/milk$/.test(s[0])) { have['milk'] = have['soy milk'] = 1; } gap -= n * per; added++;
      }
    }
    /* 3b. 7.43.0 Big plans (3,300 kcal and up) still came out 5 to 15% short when two sides were not enough: what is
       still missing, over a tenth of the meal's share, comes from the dish itself, up to half as much again. Fixed portions
       and treats keep their size. */
    now = kcal(out); gap = target - now;
    if (targets()[0] >= 3300 && gap > target * (slot === 'Snack' ? .08 : .1) && !treat(r) && !fixed(r)) {
      var gro = out.filter(function (x) { return !x.side && !CAP[x.name] && !SEASON.test(x.name) && base[x.name]; }), gq = kcal(gro);
      if (gq > 0) { var up2 = 1 + Math.min(slot === 'Snack' ? .8 : .5, gap / gq); gro.forEach(function (x) { x.g = Math.round(Math.max(x.g, Math.min(x.g * up2, base[x.name] * 2.6))); }); }
    }
    /* 6. 6.8.6 Vegetarian and vegan meals well short of their share of protein get one beside them. 7.48.0: a different one
       at each meal, because it used to be Greek yogurt (or soy milk) every time, up to three times a day. The dish shrinks to make room, so the meal's calories stay the same. */
    if (slot !== 'Snack' && !treat(r) && veg()) {
      var pNow = out.reduce(function (t, x) { return t + x.p * x.g / 100; }, 0), pWant = targets()[1] * (SHARE[slot] || .25);
      var hasP = out.some(function (x) { return x.name === 'greek yogurt' || x.name === 'soy milk'; });
      if (pNow < pWant * .8 && !hasP) {
        var VP = VEGP[vegan() ? 'vegan' : 'veg'][slot] || VEGP.veg.Breakfast;
        for (var v = 0; v < VP.length; v++) {
          var vf = food(VP[v][0]);
          if (!vf || out.some(function (x) { return x.name === VP[v][0]; }) || !allowed([VP[v][0], VP[v][1]]) || (VP[v][0] === 'cottage cheese' && lessSalt())) continue;
          var vk = vf[1] * VP[v][1] / 100, all = kcal(out);
          if (all > vk) { var sh2 = Math.max(.7, (all - vk) / all); out.forEach(function (x) { if (!x.side) x.g = Math.max(1, Math.round(x.g * sh2)); }); }
          out.push({ name: VP[v][0], g: VP[v][1], k: vf[1], p: vf[2], c: vf[3], f: vf[4], source: 'Protein for a meatless meal',
            side: true, sideNote: 'Protein for a meatless meal', label: VP[v][2].replace(/^1 /, '') });
          break;
        }
      }
    }
    return out;
  }
  var YOG = ['greek yogurt', 175, '1 serving Greek yogurt (175 g)'], COT = ['cottage cheese', 150, '150 g cottage cheese'], TOF = ['tofu', 100, '100 g firm tofu'],
    LEN = ['lentils', 150, '150 g cooked lentils'], SOY = ['soy milk', 250, '1 cup soy milk'];
  var VEGP = { veg: { Breakfast: [YOG, COT, SOY], Lunch: [COT, TOF, LEN, YOG, SOY], Dinner: [TOF, LEN, COT, YOG, SOY] },
    vegan: { Breakfast: [SOY, TOF], Lunch: [TOF, LEN, SOY], Dinner: [LEN, TOF, SOY] } };
  function lessSalt() { return !!(S.prep && S.prep.lowSalt680); }
  function vegan() { var p = prefs(); return p.diet526 === 'vegan' || !!p.vegan; }
  function veg() { var p = prefs(); return vegan() || p.diet526 === 'vegetarian' || !!p.vegetarian; }

  recipeItems = function (r, slot, planned) {
    if (slot === undefined) slot = activeMeal();
    var items = inner.apply(this, arguments);
    /* Only planned portions: a meal's share of the day. "Remaining today" sizing is left alone. */
    if (!(planned || mealBudget !== 'remaining') || !Array.isArray(items) || !r || !Array.isArray(r[2])) return items;
    try { return portions(r, slot, items); } catch (e) { return items; }
  };

  /* "+ 2 slices toast" for a planned meal, or ''. */
  window.side5930 = function (r, slot) {
    try { var s = recipeItems(r, slot, true).filter(function (x) { return x.side; }); return s.length ? '+ ' + s.map(function (x) { return x.label; }).join(', ') : ''; } catch (e) { return ''; }
  };
  window.__portions5930 = { CAP: CAP, SIDE: SIDE, PROTEIN: PROTEIN, lowProtein: lowProtein, portions: portions };
})();
