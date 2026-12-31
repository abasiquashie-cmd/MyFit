/* MyFit 5.87.0 - the budget counts the food you will eat, not whole packages.
   A $35 tub of protein powder or a bottle of olive oil lasts many shops, so the
   weekly budget is checked against "food this week" (what the meals use). The list
   still shows "this shop" (what you pay at the till) and how long each package lasts.
   While the budget planner swaps meals, it only picks dishes that keep the protein
   goal (calories are already scaled to each meal by recipeItems). */
(function () {
  var FOOD = 0, FIT = 0;
  function food(fn) { return function () { FOOD++; try { return fn.apply(this, arguments); } finally { FOOD--; } }; }

  var bp = basketPricing5328;
  basketPricing5328 = function (e, t) {
    var r = bp(e, t);
    if (!FOOD) return r;
    var line = function (n, g) { var l = r.line(n, g); return Object.assign({}, l, { left: l.usedLeft }); };
    return { bag: r.bag, line: line, checkout: function () { return Object.entries(r.bag).reduce(function (s, x) { return s + line(x[0], x[1]).left; }, 0); } };
  };

  // Protein guard while the budget planner looks for cheaper meals.
  var share = new Map();
  function pShare(c, meal) {
    var k = meal + '|' + c.i;
    if (!share.has(k)) { var t = totals(recipeItems(c.r, meal, true)); share.set(k, t[0] > 0 ? t[1] * 4 / t[0] : 0); }
    return share.get(k);
  }
  var basePicks = picks;
  picks = function (meal) {
    var list = basePicks.apply(this, arguments);
    if (!FIT || !Array.isArray(list)) return list;
    try {
      var tg = targets(), T = tg[0] > 0 ? tg[1] * 4 / tg[0] : 0.2;
      var min = (meal === 'Snack' ? 0.7 : 0.95) * T;
      var ok = list.filter(function (c) { return pShare(c, meal) >= min; });
      if (ok.length >= 4) return ok;
      return list.slice().sort(function (a, b) { return pShare(b, meal) - pShare(a, meal); }).slice(0, Math.min(8, list.length));
    } catch (x) { return list; }
  };

  var fit = fitWeekToBudget516;
  fitWeekToBudget516 = function () { FOOD++; FIT++; share = new Map(); try { return fit.apply(this, arguments); } finally { FOOD--; FIT--; } };
  bagCost516 = food(bagCost516);
  if (typeof checkoutComparison5328 === 'function') checkoutComparison5328 = food(checkoutComparison5328);

  function shopTotal(range) { return listTotal517(range, myStore517()).left; }
  function note(shop, foodAmt) {
    return shop - foodAmt >= 1 ? '<small class="fd587">This shop: <b>' + money516(shop) + '</b> at the till. Oil, spices, protein powder and other packages last more than one shop, so only the part you use counts toward your budget.</small>' : '';
  }

  var bs = budgetSummary516;
  budgetSummary516 = function (e) {
    var shop = shopTotal(e), html, f;
    FOOD++; try { html = bs.apply(this, arguments); f = listTotal517(e, myStore517()).left; } finally { FOOD--; }
    html = html.replace('<b>Estimated checkout ', '<b>Food this week ');
    var at = html.indexOf('<p class="variety516">');
    return at > 0 ? html.slice(0, at) + note(shop, f) + html.slice(at) : html;
  };

  function lasts(html, days) {
    var U = { g: 1, kg: 1000, mL: 1, L: 1000 };
    return html.replace(/<span>([^<]*? · (\d+) × ([\d.]+) (g|kg|mL|L)\b[^<]*?\(need ([\d.]+) (g|kg|mL|L)\))<\/span>/g, function (m, txt, n, size, u, need, u2) {
      var have = Number(n) * Number(size) * U[u], use = Number(need) * U[u2];
      if (!(use > 0)) return m;
      var w = have / use * days / 7;
      if (w < 2) return m;
      return '<span>' + txt + '<em class="ls587">lasts ' + (w >= 10 ? '10+ weeks' : 'about ' + Math.floor(w) + ' weeks') + '</em></span>';
    });
  }

  var sv = shoppingView;
  window.shoppingView = shoppingView = function () {
    var range = plannerPeriod(day(), groceryRange), shop = shopTotal(range), html, f;
    FOOD++; try { html = sv.apply(this, arguments); f = listTotal517(range, myStore517()).left; } finally { FOOD--; }
    var unit = range.length > 7 ? (range.length > 20 ? 'this month' : 'until your next shop') : 'this week';
    html = html.replace(/<b>Estimated checkout ([^<]*?) (this week|this month)<\/b>/, '<b>Food ' + unit + ' $1</b>');
    html = html.replace(/<small>Recipe quantities still to buy: [^<]*?<\/small>/, note(shop, f) || '');
    try { html = lasts(html, range.length); } catch (x) { }
    return html;
  };

  // 5.92.8: no dish twice in one day. Each meal type was kept from repeating across the week, but a dish
  // that works for lunch and dinner could land on both the same day. Logged, picked and swapped meals stay.
  function oneADay(slots, dates) {
    if (!slots || !Array.isArray(dates)) return slots;
    var out = Object.assign({}, slots), order = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
    var week = {}; order.forEach(function (m) { week[m] = new Set(dates.map(function (d) { return out[d + '|' + m]; }).filter(function (i) { return i != null; })); });
    dates.forEach(function (d) {
      var used = new Set();
      order.forEach(function (m) {
        var k = d + '|' + m, i = out[k]; if (i == null) return;
        var fixed = (S.manualPlan && S.manualPlan[k] != null) || (S.meals && (S.meals[d] || []).some(function (x) { return x.planSlot === k; })) || (S.mealSlots && S.mealSlots[k]);
        if (used.has(i) && !fixed) {
          var list = []; try { list = picks(m); } catch (x) { }
          var alt = list.filter(function (c) { return !used.has(c.i) && !week[m].has(c.i); })[0] || list.filter(function (c) { return !used.has(c.i); })[0];
          if (alt) { out[k] = i = alt.i; week[m].add(i); }
        }
        used.add(i);
      });
    });
    return out;
  }
  if (typeof buildThemedWeekSlots === 'function') {
    var bw = buildThemedWeekSlots;
    window.buildThemedWeekSlots = buildThemedWeekSlots = function (dates) { var r = bw.apply(this, arguments); try { return oneADay(r, dates); } catch (x) { return r; } };
  }
  window.oneADay5928 = oneADay;
  // 5.92.9: weeks saved before 5.92.8 can still repeat a dish within a day. Tidy them once per profile,
  // from today on, after every file has loaded.
  function tidySaved() {
    try {
      if (typeof S === 'undefined' || !S || S.tidy5929 || !(typeof setup596 === 'function' && setup596().completed)) return;
      var t = today(), changed = false;
      Object.keys(S.weekPlans || {}).forEach(function (wk) {
        var w = S.weekPlans[wk]; if (!w || !w.slots) return;
        var dates = plannerPeriod(wk, 'Week').filter(function (d) { return d >= t; }); if (!dates.length) return;
        var next = oneADay(w.slots, dates);
        if (JSON.stringify(next) !== JSON.stringify(w.slots)) { S.weekPlans[wk] = Object.assign({}, w, { slots: next }); changed = true; }
      });
      S.tidy5929 = 1; save();
      if (changed && !window.opening754 && typeof render === 'function') render();
    } catch (x) { }
  }
  window.tidy5929 = tidySaved; // 7.54.1 quicker754.js calls it before the first draw, so the page isn't drawn again under a finger
  if (document.readyState === 'complete') setTimeout(tidySaved, 0); else window.addEventListener('load', function () { setTimeout(tidySaved, 0); });
  // Days without a saved weekly plan pick each meal by date: give a meal that repeats an earlier one
  // that day the next dish on its list instead.
  if (typeof planned === 'function') {
    var pl = planned, ORDER = ['Breakfast', 'Lunch', 'Dinner', 'Snack'], inPl = 0;
    var saved = function (d, m) {
      var k = d + '|' + m, w = S.weekPlans && S.weekPlans[plannerPeriod(d, 'Week')[0]];
      return (S.manualPlan && S.manualPlan[k] != null) || (w && w.slots && w.slots[k] != null) ||
        (S.coachPlans && typeof coachPlanKey === 'function' && S.coachPlans[coachPlanKey(d, m)] != null) ||
        (S.meals && (S.meals[d] || []).some(function (x) { return x.planSlot === k; }));
    };
    window.planned = planned = function (d, m) {
      var r = pl.apply(this, arguments), at = ORDER.indexOf(m);
      if (!r || at < 1 || inPl > 3) return r;
      try {
        if (saved(d, m)) return r;
        inPl++;
        var used = new Set();
        try { ORDER.slice(0, at).forEach(function (x) { var o = planned(d, x); if (o) used.add(o.i); }); } finally { inPl--; }
        if (!used.has(r.i)) return r;
        var list = picks(m).filter(function (c) { return !used.has(c.i); });
        if (!list.length) return r;
        var n = list.length, seed = typeof dateSeed === 'function' ? dateSeed(d) : 0;
        return list[(seed % n + n) % n];
      } catch (x) { return r; }
    };
  }

  document.head.insertAdjacentHTML('beforeend', '<style>.fd587{display:block;color:var(--k-c9d6cc,#c9d6cc);margin:4px 0 6px;font-size:14px;line-height:1.35}.fd587 b{color:var(--k-e6efe8,#e6efe8)}.ls587{display:block;font-style:normal;color:var(--k-a5ef91,#a5ef91);font-size:13px;font-weight:600}</style>');
})();
