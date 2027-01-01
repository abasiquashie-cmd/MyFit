/* 5.93.2 Meal variety across weeks.
   Every layer that improves a planned meal (protein, training days, preferences) moves toward the
   same best-scoring dishes, so each week ended up with the same few: a regular plan used 14 of 107
   breakfasts in four weeks, and a vegan gluten-free plan had the same snack 21 times in a month.
   This last layer plans a week at a time, in order, all meals of each day together, remembering
   the three weeks before:
   - a dish is not planned again within 7 days of the last time,
   - and is used at most about twice in four weeks (more only when there are few to choose from).
   When the usual pick breaks either rule it is swapped for the best-scoring dish that keeps it, with
   the same treat status, about the same cost, no lower match to meal preferences, and not already
   planned that day. The same treat twice in a week becomes a regular meal the second time.
   Past days, logged meals, your own swaps, saved week plans and meal-prep styles are kept. */
(function () {
  if (typeof planned !== 'function' || window.__variety5932) return;
  var inner = planned, SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'], GAP = 7, SPAN = 28;
  var memo = new Map(), busy = false;

  function seed(d) { return Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5); }
  function key(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function heavy(r) { var t = window.__treat559; return !!(t && t.HEAVY && t.HEAVY.has(r[1])); }
  function rank(r, slot) { try { return window.mealPreferences && mealPreferences.rank ? mealPreferences.rank(r, slot) : 0; } catch (e) { return 0; } }
  function cost(r, slot) { try { return recipeCost516(r, slot); } catch (e) { return 0; } }
  function off() {
    var p = prefs();
    return (S.self543 && S.self543.food) || p.style === 'Strict' || p.style === 'Meal prep';
  }
  function weekOf(d) { return plannerPeriod(d, 'Week')[0]; }
  /* A plan someone saved or chose for this meal, as a recipe index, or null. */
  function saved(d, slot) {
    var k = d + '|' + slot, w = S.weekPlans && S.weekPlans[weekOf(d)];
    var list = [S.manualPlan && S.manualPlan[k], w && w.slots && w.slots[k], S.coachPlans && S.coachPlans[coachPlanKey(d, slot)]];
    for (var j = 0; j < list.length; j++) if (list[j] != null && recipes[list[j]]) return list[j];
    return null;
  }
  /* Kept as planned: the past, logged meals, your own picks, saved week plans and coach plans. */
  function locked(d, slot) {
    var k = d + '|' + slot;
    if (d < today()) return true;
    if (S.mealSlots && S.mealSlots[k]) return true;
    if ((S.meals && S.meals[d] || []).some(function (m) { return m.planSlot === k; })) return true;
    if (S.self543 && S.self543.mp && S.self543.mp[k]) return true;
    return saved(d, slot) != null;
  }
  function sig() {
    try { return JSON.stringify([today(), S.prep, S.manualPlan, S.mealSlots, S.weekPlans, S.coachPlans, S.self543, targets(), recipes.length, activeCoach()]); } catch (e) { return String(Math.random()); }
  }

  /* Plans one week. uses: when each dish was planned before, by meal, as day numbers. */
  function plan(start, uses) {
    var out = {}, pools = {}, scoreCache = {};
    SLOTS.forEach(function (s) { pools[s] = picks(s); });
    function score(x, slot) {
      var k = slot + x.i;
      if (!(k in scoreCache)) { try { scoreCache[k] = nutritionScore(x.r, totals(recipeItems(x.r, slot, true)), slot); } catch (e) { scoreCache[k] = 0; } }
      return scoreCache[k];
    }
    // 6.3.0 the same main protein not at lunch or dinner on back-to-back days (Variety: two days, and not twice in a day)
    var famDay = {}, span = prefs().style === 'Variety' ? 2 : 1;
    function fam(r) { try { var f = protein516(r); return f === 'other' ? null : f; } catch (e) { return null; } }
    function sim(y, s, n) {
      if (s !== 'Lunch' && s !== 'Dinner') return false;
      var f = fam(y.r); if (!f) return false;
      for (var k = 1; k <= span; k++) if ((famDay[n - k] || []).indexOf(f) >= 0) return true;
      return span > 1 && (famDay[n] || []).indexOf(f) >= 0;
    }
    var kcCache = {};
    function kcal(x, slot) { var k = slot + x.i; if (!(k in kcCache)) { try { kcCache[k] = totals(recipeItems(x.r, slot, true))[0]; } catch (e) { kcCache[k] = 0; } } return kcCache[k]; }
    function recent(s, name, n, days) { return (uses[s][name] || []).filter(function (m) { return m < n && n - m < days; }).length; }
    for (var n = start; n < start + 7; n++) {
      var d = key(n), day5 = {};
      SLOTS.forEach(function (s) {
        var x;
        if (d < today()) { var i0 = saved(d, s); x = i0 != null ? { r: recipes[i0], i: i0 } : null; }
        else x = inner(d, s);
        if (!x || !x.r) { out[d + '|' + s] = x; return; }
        if (d >= today() && !locked(d, s)) {
          var cap = Math.max(2, Math.ceil(SPAN / Math.max(1, pools[s].length)));
          var bad0 = function (y) { return recent(s, y.r[1], n, GAP) > 0 || recent(s, y.r[1], n, SPAN) >= cap || day5[y.r[1]]; };
          // A swap made only to change the protein is no bigger than the meal it replaces, and not much smaller.
          var strict = true, k0 = kcal(x, s), bad = function (y) {
            if (bad0(y)) return true;
            if (!strict || y === x) return strict && sim(y, s, n);
            if (sim(y, s, n)) return true;
            var ky = kcal(y, s); return !bad0(x) && k0 > 0 && (ky > k0 + 15 || ky < k0 * 0.85);
          };
          if (bad(x)) {
            var h = heavy(x.r), r0 = rank(x.r, s), c0 = cost(x.r, s), best = null, bs = -Infinity;
            var look = function (want, spend) {
              pools[s].forEach(function (y) {
                if (y.r[1] === x.r[1] || bad(y) || heavy(y.r) !== want || rank(y.r, s) < r0) return;
                if (c0 && cost(y.r, s) > c0 * spend + spend - .3) return;
                var v = score(y, s) - 3 * recent(s, y.r[1], n, SPAN);
                if (v > bs || (v === bs && best && y.i < best.i)) { bs = v; best = y; }
              });
            };
            look(h, 1.3);
            // Nothing at about the same cost: allow up to about twice the cost.
            if (!best) look(h, 2);
            // The same treat twice in a week with no other treat to offer: the second becomes a regular meal.
            if (!best && h && recent(s, x.r[1], n, GAP) > 0) look(false, 2);
            // Nothing with a different protein: only the repeat rules count.
            if (!best && bad0(x)) { strict = false; look(h, 1.3); if (!best) look(h, 2); }
            if (best) x = { r: best.r, i: best.i };
          }
        }
        out[d + '|' + s] = x;
        (uses[s][x.r[1]] = uses[s][x.r[1]] || []).push(n);
        day5[x.r[1]] = 1;
        if ((s === 'Lunch' || s === 'Dinner') && fam(x.r)) (famDay[n] = famDay[n] || []).push(fam(x.r));
      });
      if (d >= today()) fitDay(n, d, day5);
    }
    return out;

    // 6.7.1 Each meal is picked on its own, so on a small plan a day of dishes that cannot shrink enough
    // could run 10% or more over. When the day is more than 7% off target, swap the one meal that brings it
    // closest, keeping the same rules: same meal, repeat gaps, no repeat in the day, protein spacing, treat or not,
    // the person's ranking and about the same cost. Logged, picked and swapped meals are never changed.
    function fitDay(n, d, day5) {
      var T = 0; try { T = targets()[0]; } catch (e) { }
      if (!(T > 0)) return;
      var tot = function () { return SLOTS.reduce(function (a, s) { var x = out[d + '|' + s]; return a + (x && x.r ? kcal(x, s) : 0); }, 0); };
      var now = tot();
      if (Math.abs(now - T) <= 0.07 * T) return;
      var best = null, bestDev = Math.abs(now - T);
      SLOTS.forEach(function (s) {
        var x = out[d + '|' + s]; if (!x || !x.r || locked(d, s)) return;
        var kx = kcal(x, s), h = heavy(x.r), r0 = rank(x.r, s), c0 = cost(x.r, s), fx = fam(x.r);
        var cap = Math.max(2, Math.ceil(SPAN / Math.max(1, pools[s].length)));
        pools[s].forEach(function (y) {
          if (y.r[1] === x.r[1] || day5[y.r[1]] || heavy(y.r) !== h || rank(y.r, s) < r0) return;
          if (recent(s, y.r[1], n, GAP) > 0 || recent(s, y.r[1], n, SPAN) >= cap) return;
          if (c0 && cost(y.r, s) > c0 * 1.3 + 1) return;
          if (s === 'Lunch' || s === 'Dinner') {
            var f = fam(y.r);
            if (f && f !== fx) for (var k = 1; k <= span; k++) if ((famDay[n - k] || []).indexOf(f) >= 0) return;
          }
          var dev = Math.abs(now - kx + kcal(y, s) - T);
          if (dev < bestDev - 0.01 * T || (best && dev === bestDev && y.i < best.y.i)) { bestDev = dev; best = { s: s, x: x, y: y }; }
        });
      });
      if (!best) return;
      var s = best.s, old = best.x.r[1], u = uses[s][old] || [], p = u.lastIndexOf(n);
      if (p >= 0) u.splice(p, 1);
      out[d + '|' + s] = { r: best.y.r, i: best.y.i };
      (uses[s][best.y.r[1]] = uses[s][best.y.r[1]] || []).push(n);
      delete day5[old]; day5[best.y.r[1]] = 1;
      if (s === 'Lunch' || s === 'Dinner') {
        var fd = famDay[n] || [], fo = fam(best.x.r), fi = fo ? fd.indexOf(fo) : -1;
        if (fi >= 0) fd.splice(fi, 1);
        if (fam(best.y.r)) fd.push(fam(best.y.r));
        famDay[n] = fd;
      }
    }
  }

  /* Weeks from the current one up to the one asked for, each built on the ones before. */
  function get(start, sg) {
    var mk = start + '|' + sg, p = memo.get(mk);
    if (p) return p.out;
    var uses;
    if (start > seed(weekOf(today()))) {
      get(start - 7, sg);
      uses = memo.get((start - 7) + '|' + sg).uses;
    } else {
      // The three weeks before this one, from what was saved for them.
      uses = {}; SLOTS.forEach(function (s) { uses[s] = {}; });
      for (var b = start - SPAN + 7; b < start; b++) {
        SLOTS.forEach(function (s) { var i = saved(key(b), s); if (i != null) (uses[s][recipes[i][1]] = uses[s][recipes[i][1]] || []).push(b); });
      }
    }
    var copy = {}; SLOTS.forEach(function (s) { copy[s] = {}; Object.keys(uses[s]).forEach(function (k) { copy[s][k] = uses[s][k].slice(); }); });
    busy = true;
    var out;
    try { out = window.instant756 ? instant756.steady(function () { return plan(start, copy); }) : plan(start, copy); } finally { busy = false; }
    if (memo.size > 24) memo = new Map();
    memo.set(mk, { out: out, uses: copy });
    return out;
  }

  planned = window.planned = function (d, slot) {
    if (busy || !d || SLOTS.indexOf(slot) < 0 || window.__variety5932.paused) return inner.apply(this, arguments);
    try {
      if (off() || d < today() || locked(d, slot)) return inner.apply(this, arguments);
      var x = get(seed(weekOf(d)), sig())[d + '|' + slot];
      return x === undefined ? inner.apply(this, arguments) : x;
    } catch (e) { busy = false; return inner.apply(this, arguments); }
  };

  window.__variety5932 = { get: get, locked: locked, GAP: GAP, SPAN: SPAN };
})();
