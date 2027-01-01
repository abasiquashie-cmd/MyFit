// MyFit 5.84.0: meals that share ingredients, the basket in Groceries, and My kitchen.
// - Once per shop, the coach swaps meals so they share a small basket of ingredients (same diet, allergies,
//   meal preferences and protein), preferring food already in your kitchen. One tap to undo.
// - Groceries shows the basket: which meals each item feeds, with thaw nights for frozen meat.
// - My kitchen (Groceries and Profile > My plan): ticking "picked up" adds food, eating planned meals uses it up.
//   "Always have" staples (the old pantry box) are marked pantry and left out of the total. A future shop skips what you already have.
// Data: S.basket582[cycleStart] = {done, undone, before, after, costBefore, costAfter, prev:{coachPlanKey: old}}
//       S.kitchen582 = {name: {g, t0, seen}}   (amount on day t0; meals eaten since t0 are taken off, except
//       the ones in seen, which were already logged that day when the amount was set)
//       7.34.0 also p: 'Freezer'|'Fridge'|'Cupboard' when the person said where it is (kitchen.js)
//       S.kitchenBuys727 = {list|name: {g, d}}   (what a tick added, so unticking takes the same amount back)
(function () {
  'use strict';
  if (typeof shoppingView !== 'function' || typeof planned !== 'function' || !window.cycle582) return;

  function e(s) { return typeof esc === 'function' ? esc(s) : String(s); }
  function d(k) { return new Date(k + 'T12:00:00'); }
  function add(k, n) { var x = d(k); x.setDate(x.getDate() + n); return dateKey(x); }
  function diff(a, b) { return Math.round((d(b) - d(a)) / 864e5); }
  function short(k) { return d(k).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function cfg() { var c = typeof S !== 'undefined' && S.cycle582; return c && c.every ? c : null; }
  function coachFirst() { try { var c = character58(); return String((Array.isArray(c) ? c[0] : c && c.name) || 'Your coach').split(/[\s']/)[0]; } catch (x) { return 'Your coach'; } }
  function start734(ds) { return window.kitchen734 ? kitchen734.start(ds) : ds[0]; } // the first list starts the day someone joins
  function selfFood() { try { return !!(S.self543 && S.self543.food); } catch (x) { return false; } }
  function quiet() {
    try { if (typeof inSetup67 === 'function' && inSetup67()) return true; } catch (x) { }
    try { if (typeof secretaryTour !== 'undefined' && secretaryTour) return true; } catch (x) { }
    return false;
  }
  var STAPLE = /^(olive oil|vegetable oil|canola oil|cooking spray|salt|black pepper|water|vinegar|white vinegar|soy sauce|flour|sugar|brown sugar|baking powder|baking soda|garlic powder|onion powder)$/;
  function always() { try { return pantrySet516(); } catch (x) { return new Set(); } }
  function counts(n) { return !STAPLE.test(n) && !always().has(n); }
  function rawMeat(n) {
    return shopGroup(n) === 'Meat & seafood' &&
      /chicken|turkey|beef|steak|pork|lamb|goat|salmon|cod|tilapia|fish|shrimp|trout|halibut|haddock|pollock|oxtail|mince|ground/.test(n) &&
      !/ with |soup|curry|stew|fried|breaded|rotisserie|pulled|smoked|deli|canned|bacon|sausage|hot dog|ham\b|jerky|nugget|butter chicken|pie|tuna|sardine|patties|cakes?\b|broth|stock|sauce|salt cod|salt beef|ginger beef|roast beef|fingers|rinds/.test(n);
  }

  // ---------- what a period's meals use ----------
  var partsCache = {};
  function parts(r, i, m) { var k = i + '|' + m; return partsCache[k] || (partsCache[k] = shoppingRecipeParts(r, m)); }
  function slotsOf(ds) {
    var out = [];
    ds.forEach(function (k, i) {
      mealTypes.forEach(function (m) {
        if (!shoppingSlotNeeded(k, m)) return;
        var p = planned(k, m); if (p) out.push({ day: k, i: i, meal: m, p: p });
      });
    });
    return out;
  }

  // ---------- My kitchen ----------
  function kitchen() { return (S.kitchen582 && typeof S.kitchen582 === 'object') ? S.kitchen582 : (S.kitchen582 = {}); }
  // Grams of each food eaten from planned meals since a date.
  function eatenSince(from, seen) {
    var out = {};
    Object.keys(S.meals || {}).forEach(function (k) {
      if (k < from || k > today()) return;
      (S.meals[k] || []).forEach(function (m) {
        if (!m || !m.planSlot || (k === from && seen && seen.indexOf(m.planSlot) >= 0)) return;
        /* 7.27.0 the foods that were logged, not what the plan says for that meal now */
        (m.items || []).forEach(function (o) {
          if (!o || !(o.g > 0)) return;
          (shoppingBreakdown[o.name] || [[o.name, 1]]).forEach(function (b) {
            var n = b[0] === 'carrot' ? 'carrots' : b[0] === 'cooked kidney beans' ? 'kidney beans' : b[0], g = o.g * b[1];
            out[n] = (out[n] || 0) + (window.cooked5936 ? cooked5936.raw(n, g) : g);
          });
        });
      });
    });
    return out;
  }
  /* 7.27.0 an amount set today is what's there now: meals already logged today are behind it */
  function now(g) {
    var x = { g: g, t0: today() }, seen = (S.meals && S.meals[today()] || []).map(function (m) { return m && m.planSlot; }).filter(Boolean);
    if (seen.length) x.seen = seen;
    return x;
  }
  /* 7.34.0 what the planned meals of one day use, leaving out the ones that were logged, skipped or eaten out */
  var dayUse = {};
  function plannedUse(k) {
    if (dayUse[k]) return dayUse[k];
    var o = {}; slotsOf([k]).forEach(function (s) { var pp = parts(s.p.r, s.p.i, s.meal); Object.keys(pp).forEach(function (n) { o[n] = (o[n] || 0) + pp[n]; }); });
    return (dayUse[k] = o);
  }
  if (typeof save === 'function') { var save0 = save; window.save = save = function () { dayUse = {}; return save0.apply(this, arguments); }; }
  /* 7.34.0 What will still be at home on the morning of a day: less the meals that were logged, and less the planned
     meals before that day. A past meal nobody logged counts as eaten, so food can't pile up here on paper and
     quietly drop off the grocery list. Fresh food past its days is gone too, for the list. */
  function stockFor(from, list) {
    var K = kitchen(), names = Object.keys(K); if (!names.length) return {};
    var cache = {}, out = {}, T = today(), old = add(T, -35);
    names.forEach(function (n) {
      var t0 = K[n].t0, seen = K[n].seen, c = t0 + (seen ? seen.join() : ''), used = cache[c] || (cache[c] = eatenSince(t0, seen));
      var left = (Number(K[n].g) || 0) - (used[n] || 0);
      for (var k = t0 >= T ? T : add(t0 < old ? old : t0, 1); left > 0.5 && k < from; k = add(k, 1)) left -= plannedUse(k)[n] || 0;
      if (list && left > 0.5) { var l = daysLeft(n, t0); if (l != null && l - Math.max(0, diff(T, from)) < 0) return; }
      if (left > 0.5) out[n] = { g: left, t0: t0 };
    });
    return out;
  }
  function stock() { return stockFor(plannerPeriod(today(), 'Week')[0]); }
  function keep(n, x) { var p = kitchen()[n] && kitchen()[n].p; if (p) x.p = p; return x; }
  function put(n, g) {
    if (!(g > 0)) return;
    var K = kitchen(), cur = stock()[n];
    K[n] = keep(n, now((cur ? cur.g : 0) + g));
  }
  function take(n, g) {
    var K = kitchen(), cur = stock()[n]; if (!cur) return;
    var left = cur.g - g; if (left > 0.5) K[n] = keep(n, now(left)); else delete K[n];
  }
  function bought(n, need) {
    try { var c = itemCost517(n, need, myStore517()); return c.pack && c.count ? c.pack * c.count : need; } catch (x) { return need; }
  }
  /* 7.27.0 unticking takes back exactly what the tick added, even if the amount to buy changed in between */
  function tick(list, n, need, on) {
    var B = S.kitchenBuys727 = S.kitchenBuys727 || {}, k = list + '|' + n, g = bought(n, need), old = add(today(), -70);
    if (on) { put(n, g); B[k] = { g: g, d: today() }; }
    else { take(n, B[k] ? B[k].g : g); delete B[k]; }
    Object.keys(B).forEach(function (x) { if (!(B[x] && B[x].d >= old)) delete B[x]; });
  }
  if (typeof shopCheck === 'function') {
    var baseCheck = shopCheck;
    window.shopCheck = shopCheck = function (n, g, on) {
      var r = baseCheck.apply(this, arguments);
      try { tick(groceryRange + '|' + plannerPeriod(day(), groceryRange)[0], n, g, on); save(); } catch (x) { }
      return r;
    };
  }
  if (window.cycle582 && cycle582.topCheck) {
    var baseTop = cycle582.topCheck;
    cycle582.topCheck = function (n, on) {
      try { var t = cycle582.topupBag && cycle582.topupBag(), g = t && t.bag[n]; if (g) tick('topup', n, g, on); } catch (x) { }
      return baseTop.apply(this, arguments);
    };
  }
  // Where it lives and how long it keeps.
  var LIFE = [[/sprouts/, 3], [/berr|cherr/, 4], [/lettuce|romaine|spinach|arugula|greens|kale|bok choy|basil|cilantro|parsley|dill|mint|green onion|chives|avocado|mushroom/, 5],
    [/banana|peach|nectarine|plum|pear|mango|tomato|zucchini|broccoli|green beans|asparagus/, 6], [/cucumber|eggplant|okra/, 7], [/^milk$|mozzarella|ricotta|tofu/, 9],
    [/bell pepper|cauliflower|grapes|kiwi|lime|lemon|cottage cheese|celery|yogurt|sour cream/, 12], [/^egg$|cheese|carrot|cabbage|apple|orange|beet/, 21]];
  function where(n) {
    var said = kitchen()[n] && kitchen()[n].p || (window.kitchen734 && kitchen734.place(n)); if (said) return said; // 7.34.0
    if (rawMeat(n)) return 'Freezer';
    if (/frozen/.test(n)) return 'Freezer';
    if (shopGroup(n) === 'Dairy & eggs' || shopGroup(n) === 'Meat & seafood') return 'Fridge';
    for (var i = 0; i < LIFE.length; i++) if (LIFE[i][0].test(n)) return LIFE[i][1] <= 12 ? 'Fridge' : 'Cupboard';
    return 'Cupboard';
  }
  function daysLeft(n, t0) {
    if (rawMeat(n) || where(n) === 'Freezer') return null;
    for (var i = 0; i < LIFE.length; i++) if (LIFE[i][0].test(n)) return LIFE[i][1] - diff(t0, today());
    return null;
  }
  function amount(n, g) {
    try { var u = buyUnit517(n, g); if (u.kind === 'each') { var c = Math.round(g / u.size * 2) / 2; return (c % 1 ? c.toFixed(1) : c) + ' × ' + u.per; } } catch (x) { }
    return g >= 1000 ? (g / 1000).toFixed(1) + ' kg' : Math.round(g) + ' g';
  }
  /* 7.34.0 in meals too. Rice, pasta and beans are counted as eaten, so grams would mislead someone looking at a dry bag. */
  function amountText(n, g) {
    var per = window.kitchen734 && kitchen734.per(n), m = per ? Math.max(1, Math.round(g / per)) : 0, t = m ? 'about ' + m + (m === 1 ? ' meal' : ' meals') : '';
    if (t && /rice|spaghetti|pasta|quinoa|cooked|beans|chickpeas|lentils/.test(n)) return t;
    return amount(n, g) + (t ? ', ' + t : '');
  }
  function nextUse(n) {
    for (var k = 0; k < 7; k++) {
      var day0 = add(today(), k);
      for (var j = 0; j < mealTypes.length; j++) {
        var m = mealTypes[j]; if (!shoppingSlotNeeded(day0, m)) continue;
        var p = planned(day0, m); if (p && parts(p.r, p.i, m)[n]) return short(day0) + ' ' + m.toLowerCase() + ' (' + p.r[1] + ')';
      }
    }
    return '';
  }
  var kitTab = 'Fridge';
  function kitchenHtml() {
    var st = stock(), names = Object.keys(st).sort();
    var soon = names.filter(function (n) { var l = daysLeft(n, st[n].t0); return l != null && l <= 3 && where(n) === 'Fridge'; });
    var list = names.filter(function (n) { return where(n) === kitTab; });
    var row = function (n) {
      var l = daysLeft(n, st[n].t0), pct = l == null ? 100 : Math.max(5, Math.min(100, l / 14 * 100)), col = l == null || l > 5 ? 'var(--k-a5ef91,#a5ef91)' : l > 2 ? 'var(--k-ffc35c,#ffc35c)' : 'var(--k-ff8a7a,#ff8a7a)';
      var nu = nextUse(n);
      return '<div class="kr583"><div class="kh583"><b>' + e(n) + ' · ' + e(amountText(n, st[n].g)) + '</b><span>' + (l == null ? (where(n) === 'Freezer' ? 'Frozen' : '') : l <= 0 ? 'Use today' : l + (l === 1 ? ' day' : ' days') + ' left') + '</span></div>' +
        '<div class="kl583"><i style="width:' + pct + '%;background:' + col + '"></i></div>' + (nu ? '<small>Planned: ' + e(nu) + '</small>' : '') +
        '<div class="kb583"><button onclick="kitchen583.set(this.dataset.n)" data-n="' + e(n) + '">Change amount</button><button onclick="kitchen583.gone(this.dataset.n)" data-n="' + e(n) + '">Used up</button></div></div>';
    };
    var tabs = ['Fridge', 'Freezer', 'Cupboard'].map(function (t) {
      var c = names.filter(function (n) { return where(n) === t; }).length;
      return '<button class="' + (t === kitTab ? 'on' : '') + '" onclick="kitchen583.tab(\'' + t + '\')">' + t + (c ? ' · ' + c : '') + '</button>';
    }).join('');
    var pantry = String(prefs().pantry || '');
    return '<div class="k583"><h2>My kitchen</h2><p class="m583">Your grocery list leaves off what’s here, and your coach plans meals around it. Ticking an item on the list adds it. Eating a planned meal takes it away.</p>' +
      '<button class="kadd583" onclick="kitchen583.addOwn()">+ Add food you have</button>' +
      (soon.length ? '<div class="ks583"><h3>Use up first</h3>' + soon.map(row).join('') + '</div>' : '') +
      '<div class="kt583">' + tabs + '</div>' +
      (list.length ? list.map(row).join('') : '<p class="m583">Nothing here yet. Add what you have, or tick items on the grocery list as you put them away.</p>') +
      '<div class="ka583"><h3>Always have</h3><p class="m583">Staples you keep at home, like oil, salt and rice. The grocery list marks them as pantry and leaves them out of the total. Separate them with commas.</p>' +
      '<textarea id="k583p" rows="2" maxlength="400">' + e(pantry) + '</textarea><button class="kgo583" onclick="kitchen583.pantry()">Save staples</button></div>' +
      '<button class="kgo583" onclick="closeSheet517()">Close</button></div>';
  }
  function refresh() { var p = document.querySelector('#sheet517 .k583'); if (p) p.outerHTML = kitchenHtml(); }
  window.kitchen583 = {
    open: function () { sheet517(kitchenHtml()); },
    tab: function (t) { kitTab = t; refresh(); },
    gone: function (n) { delete kitchen()[n]; save(); refresh(); render(); },
    set: function (n) { kitchen734.amount(n); }, // 7.34.0 taps, or the exact grams
    write: function (n, g, p) { var had = kitchen()[n]; if (!(g >= 1)) delete kitchen()[n]; else { kitchen()[n] = now(g); if (p || had && had.p) kitchen()[n].p = p || had.p; } dayUse = {}; },
    need: function (n) { delete kitchen()[n]; (ALIKE[n] || []).forEach(function (o) { delete kitchen()[o]; }); save(); render(); },
    some: function (n, ds) { return ((homeBy[ds[0] + '|' + ds.length] || {}).some || {})[n] || 0; },
    addOwn: function () { kitchen734.open(); },
    pantry: function () { var t = document.getElementById('k583p'); if (!t) return; prepSet('pantry', t.value.trim().slice(0, 400)); refresh(); },
    stock: stock, stockFor: stockFor, parts: parts, where: where, daysLeft: daysLeft, counts: counts, STAPLE: STAPLE, text: amountText, tab0: function (t) { kitTab = t; }
  };

  // What was ticked on the list for exactly these days.
  function ticksFor(ds) {
    var all = S.shoppingChecksByRange || {}, out = {};
    ['Week', 'Cycle', 'Month'].forEach(function (r) {
      var c = all[r + '|' + ds[0]]; if (c && plannerPeriod(ds[0], r).length === ds.length) Object.assign(out, c);
    });
    return out;
  }
  // A future shop skips what is already in the kitchen (after what you'll eat before then).
  if (typeof shoppingBag === 'function') {
    var baseBag = shoppingBag;
    window.shoppingBag = shoppingBag = function (ds) {
      var bag = baseBag.apply(this, arguments);
      try {
        ds = ds || plannerPeriod(day(), groceryRange);
        if (!ds || !ds.length || ds[ds.length - 1] < today()) return bag; // 7.34.0 this week's list too, not only a future one
        var st = stock(); if (!Object.keys(st).length) return bag;
        var home = stockFor(ds[0], true), out = {}, have = {}, some = {}, ticks = ticksFor(ds);
        Object.keys(bag).forEach(function (n) {
          var left = home[n] ? home[n].g : 0;
          (ALIKE[n] || []).forEach(function (o) { if (left < bag[n] && home[o]) left += Math.max(0, home[o].g - (bag[o] || 0)); }); // spaghetti at home covers pasta
          // 7.18.0 ticked for this shop (bought early): it stays on the list, ticked, so it can be unticked
          // 7.20.0 also when the same food is needed before the shop: what was ticked covers this list
          if (ticks[n] && st[n] && st[n].g >= bag[n] - 0.5) out[n] = ticks[n];
          // what's at home is a rough idea, so being short by a third of one meal isn't worth a line on the list
          else if (left > 0 && left >= bag[n] - Math.max(0.5, window.kitchen734 ? kitchen734.per(n) * 0.35 : 0)) have[n] = bag[n];
          else { out[n] = left > 0 ? bag[n] - left : bag[n]; if (left > 0) some[n] = left; }
        });
        homeBy[ds[0] + '|' + ds.length] = { have: have, some: some };
        return out;
      } catch (x) { return bag; }
    };
  }
  var ALIKE = { 'cooked spaghetti': ['pasta'], pasta: ['cooked spaghetti'], bread: ['whole wheat toast'], 'whole wheat toast': ['bread'], 'chicken thighs skinless': ['chicken thighs skin on'], 'chicken thighs skin on': ['chicken thighs skinless'] };
  var homeBy = {}, lastHave = {}; // what each list left off, or lowered, because it's at home

  // ---------- share ingredients (once per shop) ----------
  function cycleList() {
    var c = cfg(); if (!c) return null;
    var ds = plannerPeriod(day(), groceryRange);
    var want = groceryRange === 'Cycle' || (c.every === 'week' && groceryRange === 'Week') || (c.every === 'month' && groceryRange === 'Month');
    return want ? ds : null;
  }
  function distinct(sl, skip) {
    var u = {};
    sl.forEach(function (s, idx) { if (skip && skip.has(idx)) return; var pp = parts(s.p.r, s.p.i, s.meal); Object.keys(pp).forEach(function (n) { if (counts(n)) u[n] = (u[n] || 0) + 1; }); });
    return u;
  }
  function rank(r, m) { try { return mealPreferences.rank(r, m); } catch (x) { return 0; } }
  function protein(r, m) { try { return totals(recipeItems(r, m, true))[1]; } catch (x) { return 0; } }
  function setSlot(k, m, i) {
    var key = k + '|' + m, wk = plannerPeriod(k, 'Week')[0], w = S.weekPlans && S.weekPlans[wk];
    if (w && w.slots && key in w.slots) S.weekPlans = Object.assign({}, S.weekPlans, (function () { var o = {}; o[wk] = Object.assign({}, w, { slots: Object.assign({}, w.slots, (function () { var s = {}; s[key] = i; return s; })()) }); return o; })());
    else { var cp = Object.assign({}, S.coachPlans); cp[coachPlanKey(k, m)] = i; S.coachPlans = cp; }
  }
  function getSlotRaw(k, m) {
    var key = k + '|' + m, wk = plannerPeriod(k, 'Week')[0], w = S.weekPlans && S.weekPlans[wk];
    if (w && w.slots && key in w.slots) return { week: wk, v: w.slots[key] };
    return { coach: coachPlanKey(k, m), v: S.coachPlans ? S.coachPlans[coachPlanKey(k, m)] : undefined };
  }
  function share(ds) {
    var start = ds[0], rec = (S.basket582 = S.basket582 || {})[start];
    if (rec && (rec.done || rec.undone)) return;
    var from = start > today() ? start : add(today(), 1);
    var sl = slotsOf(ds), store = (typeof myStore517 === 'function') ? myStore517() : null;
    var have = stockFor(ds[0] > today() ? ds[0] : today());
    var before = Object.keys(distinct(sl)).length, costBefore = listTotal517(ds, store).left;
    var prev = {}, changed = 0, picksBy = {};
    mealTypes.forEach(function (m) { picksBy[m] = picks(m).filter(function (x) { return recipeAllowed(x.r); }); });
    for (var pass = 0; pass < 2; pass++) {
      for (var j = 0; j < sl.length; j++) {
        var s = sl[j]; if (s.day < from) continue;
        try { if (validManualMeal5325(s.day, s.meal)) continue; } catch (x) { }
        var used = distinct(sl, new Set([j])), cur = parts(s.p.r, s.p.i, s.meal);
        var cost = function (pp) { return Object.keys(pp).filter(function (n) { return counts(n) && !used[n] && !(have[n] && have[n].g >= pp[n]); }).length; };
        var base = cost(cur), r0 = rank(s.p.r, s.meal), p0 = protein(s.p.r, s.meal);
        var times = {}; sl.forEach(function (o, q) { if (q !== j && o.meal === s.meal) times[o.p.i] = (times[o.p.i] || 0) + 1; });
        var near = function (i) { return sl.some(function (o, q) { return q !== j && o.meal === s.meal && o.p.i === i && Math.abs(o.i - s.i) <= 1; }); };
        var best = null, bestCost = base;
        picksBy[s.meal].forEach(function (x) {
          if (x.i === s.p.i || (times[x.i] || 0) >= (s.meal === 'Breakfast' || s.meal === 'Snack' ? 4 : 2) || near(x.i)) return;
          var c = cost(parts(x.r, x.i, s.meal)); if (c >= bestCost) return;
          if (rank(x.r, s.meal) < r0) return;
          if (protein(x.r, s.meal) < 0.85 * p0) return;
          best = x; bestCost = c;
        });
        if (best) {
          var key = s.day + '|' + s.meal; if (!(key in prev)) prev[key] = getSlotRaw(s.day, s.meal);
          setSlot(s.day, s.meal, best.i);
          var now = planned(s.day, s.meal);
          if (now && now.i === best.i) { s.p = now; changed++; }
          else { restore(key, prev[key]); delete prev[key]; }
        }
      }
    }
    var after = Object.keys(distinct(slotsOf(ds))).length, costAfter = listTotal517(ds, store).left;
    if (changed && costAfter > costBefore + 0.5) { Object.keys(prev).forEach(function (k) { restore(k, prev[k]); }); changed = 0; after = before; costAfter = costBefore; prev = {}; }
    S.basket582[start] = { done: 1, before: before, after: after, costBefore: costBefore, costAfter: costAfter, swaps: changed, prev: prev };
    save();
  }
  function restore(key, raw) {
    var bits = key.split('|');
    if (raw.week) {
      var w = S.weekPlans[raw.week], slots = Object.assign({}, w.slots); slots[key] = raw.v;
      var o = Object.assign({}, S.weekPlans); o[raw.week] = Object.assign({}, w, { slots: slots }); S.weekPlans = o;
    } else {
      var cp = Object.assign({}, S.coachPlans); if (raw.v === undefined) delete cp[raw.coach]; else cp[raw.coach] = raw.v; S.coachPlans = cp;
    }
    void bits;
  }
  var openItem = null;
  window.basket583 = {
    undo: function (start) {
      var rec = S.basket582 && S.basket582[start]; if (!rec) return;
      Object.keys(rec.prev || {}).forEach(function (k) { restore(k, rec.prev[k]); });
      S.basket582[start] = { undone: 1 }; save(); render();
    },
    redo: function (start) { if (S.basket582) delete S.basket582[start]; render(); },
    item: function (n) { openItem = openItem === n ? null : n; render(); },
    meals: function (n, ds) { // 7.18.0 the meals an item is for, on its own page
      return slotsOf(ds).filter(function (s) { return parts(s.p.r, s.p.i, s.meal)[n]; }).map(function (s) {
        return { when: short(s.day), meal: s.meal, name: s.p.r[1], thaw: rawMeat(n) && diff(start734(ds), s.day) > 1 ? d(add(s.day, -1)).toLocaleDateString('en-CA', { weekday: 'short' }) : '' };
      });
    }
  };

  function basketHtml(ds) {
    var sl = slotsOf(ds); if (!sl.length) return '';
    var u = {}, meals = {};
    sl.forEach(function (s) {
      var pp = parts(s.p.r, s.p.i, s.meal);
      Object.keys(pp).forEach(function (n) { if (!counts(n)) return; u[n] = (u[n] || 0) + 1; (meals[n] = meals[n] || []).push(s); });
    });
    var names = Object.keys(u).sort(function (a, b) { return u[b] - u[a] || (a < b ? -1 : 1); });
    var rec = S.basket582 && S.basket582[ds[0]], cFirst = coachFirst();
    var note = '';
    if (rec && rec.done && rec.swaps) note = '<p class="bn583"><b>' + e(cFirst) + '</b> swapped ' + rec.swaps + ' meal' + (rec.swaps === 1 ? '' : 's') + ' so they share ingredients: ' + rec.before + ' → ' + names.length + ' items' + (rec.costBefore - rec.costAfter >= 1 ? ', about ' + money516(rec.costBefore - rec.costAfter) + ' less' : '') + '. <button class="bu583" onclick="basket583.undo(\'' + ds[0] + '\')">Undo</button></p>';
    else if (rec && rec.undone) note = '<p class="bn583">You kept your original meals. <button class="bu583" onclick="basket583.redo(\'' + ds[0] + '\')">Share ingredients again</button></p>';
    var shown = names.slice(0, 14);
    var chips = shown.map(function (n) {
      return '<button class="bc583' + (openItem === n ? ' on' : '') + '" onclick="basket583.item(this.dataset.n)" data-n="' + e(n) + '">' + e(n === 'bread' ? 'sliced bread' : n) + (u[n] > 1 ? ' <small>' + u[n] + '</small>' : '') + '</button>';
    }).join('') + (names.length > shown.length ? '<span class="bm583">+' + (names.length - shown.length) + ' more</span>' : '');
    var open = '';
    if (openItem && meals[openItem]) {
      var start = start734(ds);
      open = '<div class="bo583"><h4>' + e(openItem) + '</h4>' + meals[openItem].map(function (s) {
        var idx = diff(start, s.day), thaw = rawMeat(openItem) && idx > 1 ? '<span class="bt583">THAW ' + e(d(add(s.day, -1)).toLocaleDateString('en-CA', { weekday: 'short' }).toUpperCase()) + ' NIGHT</span>' : '';
        return '<div class="br583"><span>' + e(short(s.day)) + '</span><div><b>' + e(s.p.r[1]) + '</b><small>' + e(s.meal) + '</small>' + thaw + '</div></div>';
      }).join('') + '</div>';
    }
    var haveN = Object.keys(lastHave || {}).length;
    return '<section class="b583"><small>Your basket · ' + e(short(start734(ds))) + ' – ' + e(short(ds[ds.length - 1])) + '</small>' +
      '<h3>' + names.length + ' items make ' + sl.length + ' meals</h3>' + note +
      '<p class="m583">Your meals share these ingredients. Tap one to see its meals. The number shows how many meals use it.</p>' +
      '<div class="bcs583">' + chips + '</div>' + open +
      '<button class="bk583" onclick="kitchen583.open()">🧺 My kitchen' + (haveN ? ' · ' + haveN + ' item' + (haveN === 1 ? '' : 's') + ' already at home' : '') + '</button></section>';
  }

  var baseView = shoppingView;
  window.shoppingView = shoppingView = function () {
    homeBy = {}; lastHave = {};
    try {
      var ds = cycleList();
      if (ds && !selfFood() && !quiet() && ds[ds.length - 1] >= today()) share(ds);
    } catch (x) { }
    var html = baseView.apply(this, arguments);
    try {
      var ds2 = plannerPeriod(day(), groceryRange); lastHave = (homeBy[ds2[0] + '|' + ds2.length] || {}).have || {};
      var card = basketHtml(ds2);
      var have = Object.keys(lastHave);
      var at = html.indexOf('<button class="frz582"'); if (at < 0) at = html.indexOf('<div class="aisle517">');
      if (card && at > 0) html = html.slice(0, at) + card + html.slice(at);
      if (have.length) {
        var h = '<details class="more517 have583"><summary>Already in your kitchen · ' + have.length + ' item' + (have.length === 1 ? '' : 's') + '</summary><p class="m583">Left off this list, because you have enough at home.</p><ul>' +
          have.sort().map(function (n) { return '<li><span>' + e(n) + '</span><button class="bu583" data-n="' + e(n) + '" onclick="kitchen583.need(this.dataset.n)">I need it</button></li>'; }).join('') + '</ul></details>';
        var hint = html.indexOf('<small class="hint517">');
        if (hint > 0) html = html.slice(0, hint) + h + html.slice(hint);
      }
    } catch (x) { }
    return html;
  };

  // Profile > My plan: a My kitchen row next to My Gym.
  var baseRender = render;
  window.render = render = function () {
    partsCache = {}; dayUse = {};
    var r = baseRender.apply(this, arguments);
    try {
      if (tab === 'Profile') {
        var gym = Array.prototype.find.call(document.querySelectorAll('#app button'), function (b) { return /profileSection598\('Gym'\)/.test(b.getAttribute('onclick') || ''); });
        if (gym && !document.querySelector('#app .kit583')) {
          var n = Object.keys(stock()).length;
          gym.insertAdjacentHTML('afterend', '<button class="kit583" onclick="kitchen583.open()"><div>My kitchen<span>' + (n ? n + ' item' + (n === 1 ? '' : 's') + ' in your fridge, freezer and cupboard' : 'What you have in your fridge, freezer and cupboard') + '</span></div></button>');
        }
      }
    } catch (x) { }
    return r;
  };

  var css = '.b583{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-2c3d34,#2c3d34);border-radius:18px;padding:16px;margin:12px 0}.b583>small{color:var(--k-b3c2b8,#b3c2b8);font-size:15px}.b583 h3{font-size:21px;margin:2px 0 6px}' +
    '.m583{color:var(--k-b3c2b8,#b3c2b8);font-size:16px;line-height:1.45;margin:6px 0}.bn583{background:var(--k-22301f,#22301f);border:1px solid var(--k-4d6b3e,#4d6b3e);border-radius:12px;padding:10px 12px;font-size:16.5px;line-height:1.45;margin:8px 0}.bn583 b{color:var(--k-a5ef91,#a5ef91)}' +
    '.bu583{background:var(--k-2a3a31,#2a3a31)!important;color:var(--k-eef5ef,#eef5ef)!important;border:0;border-radius:99px!important;padding:6px 14px!important;font-weight:700;font-size:15px!important;margin-left:6px;min-height:0!important}' +
    '.bcs583{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}.bc583{background:var(--k-16201b,#16201b)!important;color:var(--k-eef5ef,#eef5ef)!important;border:1px solid var(--k-2c3d34,#2c3d34)!important;border-radius:11px!important;padding:8px 11px!important;font-size:16px!important;font-weight:600;min-height:40px}' +
    '.bc583 small{background:var(--k-2f4a3c,#2f4a3c);color:var(--k-d5f5cc,#d5f5cc);border-radius:7px;padding:1px 7px;margin-left:4px;font-size:13.5px}.bc583.on{border-color:var(--k-a5ef91,#a5ef91)!important;background:var(--k-22301f,#22301f)!important}.bm583{align-self:center;color:var(--k-b3c2b8,#b3c2b8);font-size:15px}' +
    '.bo583{border-top:1px solid var(--k-2c3d34,#2c3d34);margin-top:12px;padding-top:8px}.bo583 h4{font-size:19px;margin:4px 0}.br583{display:flex;gap:12px;padding:9px 0;border-top:1px solid var(--k-23322a,#23322a)}.br583>span{width:96px;flex:none;color:var(--k-a5ef91,#a5ef91);font-weight:800;font-size:15px}' +
    '.br583 b{font-size:17px;display:block}.br583 small{color:var(--k-b3c2b8,#b3c2b8);font-size:15px}.bt583{display:inline-block;background:var(--k-bfe3ff,#bfe3ff);color:var(--k-0b2233,#0b2233);font-weight:800;font-size:13px;border-radius:7px;padding:2px 8px;margin-left:8px}' +
    '.bk583{display:block;width:100%;text-align:left;background:var(--k-2a3a31,#2a3a31)!important;color:var(--k-eef5ef,#eef5ef)!important;border:0;border-radius:14px!important;padding:13px 14px!important;margin-top:12px;font-size:17px!important;font-weight:700}' +
    '.have583 ul{margin:4px 0;padding:0;list-style:none}.have583 li{font-size:16.5px;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 0}#app .have583 .bu583{min-height:44px!important;white-space:nowrap}' +
    '.k583 h2{font-size:24px;margin:0 0 4px}.k583 h3{font-size:20px;margin:6px 0}.ks583{border:1px solid var(--k-ffc35c,#ffc35c);border-radius:16px;padding:10px 14px;margin:10px 0}' +
    '.kt583{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:var(--k-16201b,#16201b);border:1px solid var(--k-2c3d34,#2c3d34);border-radius:14px;padding:4px;margin:12px 0}' +
    '.kt583 button{background:transparent!important;color:var(--k-dfe9e1,#dfe9e1)!important;border:0;border-radius:10px!important;padding:11px 2px!important;font-weight:800;font-size:16px!important}.kt583 button.on{background:var(--k-a5ef91,#a5ef91)!important;color:var(--k-0e1a12,#0e1a12)!important}' +
    '.kr583{padding:11px 0;border-top:1px solid var(--k-2c3d34,#2c3d34)}.kh583{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.kh583 b{font-size:17.5px}.kh583 span{color:var(--k-b3c2b8,#b3c2b8);font-size:15px;white-space:nowrap}' +
    '.kl583{height:8px;border-radius:5px;background:var(--k-2c3d34,#2c3d34);margin:7px 0 4px;overflow:hidden}.kl583 i{display:block;height:100%}.kr583 small{color:var(--k-b3c2b8,#b3c2b8);font-size:15px;display:block}' +
    '.kb583{display:flex;gap:8px;margin-top:8px}.kb583 button{flex:1;background:var(--k-2a3a31,#2a3a31)!important;color:var(--k-eef5ef,#eef5ef)!important;border:0;border-radius:10px!important;padding:9px!important;font-weight:700;font-size:15px!important}' +
    '.kadd583{display:block;width:100%;background:transparent!important;color:var(--k-a5ef91,#a5ef91)!important;border:2px dashed var(--k-3d5a49,#3d5a49)!important;border-radius:14px!important;padding:12px!important;font-weight:800;font-size:16.5px!important;margin:12px 0}' +
    '.ka583{border-top:1px solid var(--k-2c3d34,#2c3d34);margin-top:8px;padding-top:6px}.ka583 textarea{width:100%;box-sizing:border-box;background:var(--k-101714,#101714);color:var(--k-eef5ef,#eef5ef);border:1px solid var(--k-3d5a49,#3d5a49);border-radius:12px;padding:10px;font-size:16.5px}' +
    '.kgo583{display:block;width:100%;background:var(--k-a5ef91,#a5ef91)!important;color:var(--k-0e1a12,#0e1a12)!important;font-weight:800;font-size:17px!important;border:0;border-radius:14px!important;padding:13px!important;margin-top:10px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  try { if (!window.opening754) render(); } catch (x) { }
})();
