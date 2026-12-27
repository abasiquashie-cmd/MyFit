/* MyFit 7.29.1 - Planned meals always follow the person's allergies.
   1. Prepared foods whose name doesn't say what's in them (skyr, hummus, Kraft Dinner, soy sauce...) now count. When the
      usual recipe contains the allergen, it counts: leaving out a safe dish is better than planning an unsafe one.
   2. A last check on every planned meal. Layers remember swaps (coach habits, budget fits), and one that was fine when it
      was chosen may not be after an allergy or diet is added (a vegan could still be shown a dairy shake). Logged meals and past days stay as they were. Loads last. */
(function () {
  'use strict';
  if (typeof recipeBlockedBy516 !== 'function' || typeof planned !== 'function') return;
  var MORE = {
    treeNuts: /\b(granola|butter chicken with rice)\b/i,
    eggs: /\b(tourtiere|coleslaw|club sandwich|meatloaf|chicken fingers|breaded fried fish|montreal bagel|perogies|chicken soup|omelet\w*|frittata|shakshuka|mayo)\b/i,
    fish: /\b(kimchi|pho|worcestershire|caesar)\b/i,
    shellfish: /\b(kimchi|oyster sauce)\b/i,
    soy: /\b(ginger beef|protein powder|kimchi|teriyaki|hoisin)\b/i,
    sesame: /\b(hummus|montreal bagel|cheeseburger|falafel|hamburger|burger bun)\b/i,
    milk: /\b(tourtiere|skyr|kraft dinner|cheeseburger|mashed potatoes|protein powder|perogies|donair|scrambled eggs|meatloaf|tomato soup|gravy|pie crust|chicken fingers|ghee|tzatziki|ranch)\b/i,
    wheat: /\b(tourtiere|kraft dinner|cheeseburger|club sandwich|breaded fried fish|chicken fingers|chicken soup|tomato soup|cereal|ginger beef|gravy|meatloaf|semolina|couscous|soy sauce|gochujang|miso|chili bean paste|sausages?|hot dogs?|bun|naan|toast|udon|ramen|seitan)\b/i
  };
  var blocked0 = recipeBlockedBy516;
  window.recipeBlockedBy516 = recipeBlockedBy516 = function (r) {
    var out = blocked0.apply(this, arguments), list = allergyList516();
    if (!list.length) return out;
    var names = null;
    list.forEach(function (k) {
      var re = MORE[k]; if (!re) return;
      var a = allergens516.find(function (x) { return x[0] === k; }), label = a ? a[1] : k;
      if (out.indexOf(label) >= 0) return;
      names = names || [r[1]].concat(r[2].map(function (x) { return x[0]; }));
      if (names.some(function (n) { return re.test(n); })) out.push(label);
    });
    return out;
  };

  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  function logged(d, slot) { return (S.meals && S.meals[d] || []).some(function (m) { return m && m.planSlot === d + '|' + slot; }); }
  function add(d, n) { var t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + n); return dateKey(t); }
  /* 7.32.0 Each replacement looks at the 6 days before it, which may need replacements of their own. Worked out again
     every time, a week of meals that a new diet rules out froze the app for minutes. So each day and meal, and each recipe's
     calories, are worked out once and kept until something is saved, the day changes or another profile opens. */
  var memo = null, depth = 0, stale = false;
  function notes() {
    if (!memo || memo.S !== S || memo.day !== today()) memo = { S: S, day: today(), plan: {}, kc: {} };
    return memo;
  }
  var save0 = save;
  window.save = save = function () { if (depth) stale = true; else memo = null; return save0.apply(this, arguments); };
  function kcal(r, slot) {
    var c = notes().kc, k = slot + '|' + r[1];
    return k in c ? c[k] : (c[k] = totals(recipeItems(r, slot, true))[0]);
  }
  var inner = planned;
  window.planned = planned = function (d, slot) {
    var x = inner.apply(this, arguments);
    if (!x || !x.r || recipeAllowed(x.r) || !d || d < today() || logged(d, slot)) return x;
    var key = d + '|' + slot + '|' + x.i, hit = notes().plan[key];
    if (hit && (hit.none || recipeAllowed(hit.r))) return { r: hit.r, i: hit.i };
    depth++;
    try { var y = replace(d, slot, x); notes().plan[key] = { r: y.r, i: y.i, none: !recipeAllowed(y.r) }; return y; } // none: nothing in the library suits them
    catch (e) { return x; }
    finally { if (!--depth && stale) { stale = false; memo = null; } }
  };
  function replace(d, slot, x) {
    /* like the rest of the plan: not a dish from the 6 days around it, or from the same day, and about the same calories */
    var used = {}, note = function (y) { if (y && y.r) used[y.r[1]] = 1; };
    for (var n = 1; n <= 6; n++) { if (add(d, -n) >= today()) note(planned(add(d, -n), slot)); note(inner(add(d, n), slot)); }
    mealTypes.forEach(function (m) { if (m !== slot) note(inner(d, m)); });
    var b = weekfit682._t.base(d, slot); if (b && b.r && recipeAllowed(b.r) && !used[b.r[1]]) return { r: b.r, i: b.i };
    var l = picks(slot).filter(function (y) { return recipeAllowed(y.r); }); if (!l.length) return x;
    var k = kcal(x.r, slot), fresh = l.filter(function (y) { return !used[y.r[1]]; });
    if (fresh.length) l = fresh;
    var near = l.filter(function (y) { return Math.abs(kcal(y.r, slot) - k) <= k * 0.25; }); if (near.length) l = near;
    return l[((dateSeed(d) % l.length) + l.length) % l.length];
  }
  window.allergy7291 = { MORE: MORE };
  /* 7.31.0 The first screen is the real plan. Files that shape meals and workouts used to load after the last draw, so
     Today could open with a different breakfast, length or set count, until the next tap. This file loads last: one more
     draw now. Not during setup, and not over something already being typed. Keep this at the end of the last file. */
  try {
    var el = document.activeElement;
    if (S.setup596 && S.setup596.completed && !(el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) render();
  } catch (e) { /* the page is already drawn */ }
})();
