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
  /* 7.46.1 Cooking steps and seasonings follow the same limits. The filters above go by a dish's ingredients, but many
     methods also name an extra ("Flavour finish: sesame seeds and a splash of soy sauce"), so someone with a sesame allergy
     was told to add sesame. The words are changed when they are shown, read aloud or put on the spice list; the recipes
     themselves stay as they are for everyone else. A food the dish lists as an ingredient is left alone.
     foodlimits.test.cjs checks every dish against every limit. */
  var X = {
    sesame: /\bsesame\b|\btahini\b|\bmontreal bagel\b/i, soySauce: /\bsoy\b(?!-?\s?(milk|free))|\bhoisin\b|\bkatsu (?:sauce|or)\b|\bteriyaki\b|\bmiso\b/i, tofu: /\btofu\b|\bedamame\b|\btempeh\b/i,
    worcester: /\bworcestershire\b|\bkatsu (?:sauce|or)\b/i, oyster: /\boyster sauce\b/i, seafood: /\bshrimps?\b|\bprawns?\b|\bcrab\b/i, fishy: /\bfish sauce\b|\banchov\w+|\bbonito\b|\bfish\b/i,
    bread: /\bbread\b|\b(?:with|on) toast\b|\btortillas?\b|\bpita\b|\bnaan\b|\broti\b|\bcroutons?\b|\bcrackers?\b/i,
    dairy: /\byogurt\b|\bparmesan\b|\bfeta\b|\bcheddar\b|\bmozzarella\b|\bcheese\b|\bsour cream\b|\bcream\b|\bmilk\b|\bbutter\b|\bghee\b/i,
    egg: /\beggs?\b(?!-)|\bmayo\w*/i, peanut: /\bpeanuts?\b/i, nuts: /\b(almond|walnut|cashew|pecan|pistachio|hazelnut|pine nut)s?\b/i, honey: /\bhoney\b/i,
    meat: /\bbacon\b|\bchorizo\b|\blard\b|\bpancetta\b|\bprosciutto\b|\b(chicken|beef|meat) (stock|broth)\b/i, pork: /\bbacon\b|\bchorizo\b|\blard\b|\bpancetta\b|\bprosciutto\b/i
  };
  var LIMIT = { sesame: ['sesame'], soy: ['soySauce', 'tofu', 'worcester'], wheat: ['soySauce', 'worcester', 'oyster', 'bread'], milk: ['dairy'], eggs: ['egg'], fish: ['fishy', 'worcester'],
    shellfish: ['oyster', 'seafood'], peanuts: ['peanut'], treeNuts: ['nuts'] };
  var FRIENDS = /\b(peanut|almond|cashew|cocoa|nut|apple) butter\b|\b(coconut|soy|oat|almond|rice) (milk|cream)\b|\bcoconut cream\b|\bbutter beans?\b|\bcream of tartar\b/gi; // not dairy
  function bans(r) {
    var p = prefs(), d = p.diet526, o = {}, put = function (l) { l.forEach(function (k) { o[k] = 1; }); };
    allergyList516().forEach(function (k) { put(LIMIT[k] || []); });
    if (p.glutenFree) put(LIMIT.wheat);
    if (p.dairyFree || p.vegan || d === 'vegan') put(['dairy']);
    if (p.vegan || d === 'vegan') put(['egg', 'honey']);
    if (p.vegan || d === 'vegan' || d === 'vegetarian') put(['worcester', 'oyster', 'fishy', 'seafood', 'meat']);
    if (d === 'pescatarian') put(['meat']);
    if (p.includePork !== true) put(['pork']);
    var own = r[2].map(function (x) { return x[0]; });
    return Object.keys(o).map(function (k) { return X[k]; }).filter(function (re) { return !own.some(function (n) { return re.test(n.replace(FRIENDS, '')) || (re === X.peanut && re.test(n)); }); });
  }
  function names(t, list) { var u = t.replace(FRIENDS, ''); return list.some(function (re) { return re.test(re === X.peanut ? t : u); }); }
  /* "A, B and C" without B */
  function lessItems(t, list) {
    var keep = []; t = t.replace(/\([^()]*\)/g, function (m) { keep.push(m); return '\u0001' + (keep.length - 1) + '\u0002'; });
    var back = function (x) { return x.replace(/\u0001(\d+)\u0002/g, function (m, n) { return keep[n]; }); };
    var a = t.split(/(,\s+(?:and|or)\s+|,\s+|\s+and\s+|\s+or\s+)/), items = [], seps = [];
    a.forEach(function (x, i) { (i % 2 ? seps : items).push(x); });
    for (var i = items.length - 1; i >= 0; i--) {
      if (!names(back(items[i]), list)) continue;
      var L = seps[i - 1], R = seps[i], either = function (x) { return /^\s+or\s+$/.test(x || ''); }; // "X or Y": one of the two is enough
      if (R === undefined) { if (L && !either(L) && seps[i - 2] === ', ') seps[i - 2] = /or/.test(L) ? ' or ' : ' and '; if (L) seps.splice(i - 1, 1); }
      else if (L === undefined || either(R) || (!either(L) && R === ', ' && L === ', ')) {
        var amount = either(R) && items[i].match(/^(.*\ba (?:few drops|drop|splash|spoon|pinch|little) (?:of )?)/); // "a few drops of X or Y"
        if (amount && !/^an? /.test(items[i + 1])) items[i + 1] = amount[1] + items[i + 1];
        seps.splice(i, 1);
      } else seps.splice(either(L) || /and|or/.test(R) ? i - 1 : i, 1);
      items.splice(i, 1);
    }
    var out = items.map(function (x, n) { return x + (n < items.length - 1 ? seps[n] : ''); }).join('');
    if (items.length === 2) out = out.replace(/, (and|or) /, ' $1 ');
    return back(out);
  }
  function sentence(t, list) {
    if (!names(t, list)) return t;
    var end = /[.!?]$/.test(t) ? t.slice(-1) : '', b = end ? t.slice(0, -1) : t;
    b = b.replace(/\s*\([^()]*\)/g, function (m) { return names(m, list) ? '' : m; }).replace(/\b(water) or milk\b/i, function (m, w) { return names('milk', list) ? w : m; }).replace(/^Add hoisin and /, 'Add ');
    if (!names(b, list)) return b + end;
    if (/^(Optional\b|Add a |Mop |Scoop |Serve with )/.test(b)) return ''; // the whole line is about that food
    var m = b.match(/^([^:]{2,30}:\s*)?([\s\S]*)$/), body = lessItems(m[2], list).trim();
    return !body || names(body, list) ? '' : (m[1] || '') + body + end;
  }
  function clean(t, list) { return t.split(/(?<=[.!?])\s+/).map(function (x) { return sentence(x, list); }).filter(Boolean).join(' '); }
  if (typeof cookSteps === 'function') {
    var steps0 = cookSteps;
    window.cookSteps = cookSteps = function (r) {
      var l = steps0.apply(this, arguments);
      return safe(function () { var b = bans(r); return b.length ? l.map(function (t) { return clean(t, b); }).filter(Boolean) : l; }, l);
    };
  }
  if (typeof seasonings531 === 'function') {
    var season0 = seasonings531;
    window.seasonings531 = seasonings531 = function (r) {
      var l = season0.apply(this, arguments);
      return safe(function () {
        var b = bans(r); if (!b.length) return l;
        return l.map(function (z) {
          if (names(z.k, b)) return null;
          if (!z.t || !names(z.t, b)) return z;
          var t = z.k === 'Finish' ? sentence(z.t, b) : z.t.split(/;\s*/).filter(function (x) { return !names(x, b); }).join('; ');
          return t ? { k: z.k, t: t } : null;
        }).filter(Boolean);
      }, l);
    };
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
