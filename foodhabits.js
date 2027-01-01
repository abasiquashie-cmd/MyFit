/* MyFit 7.10.0 Coach-specific food, step 2: each coach's habits change the plan, not just the explanation.
   Targets (same calories; own targets from My targets are never touched):
     The Beast       protein +10%, up to 1 g per lb of body weight, from carbs.
     The Athlete     carbs follow training: on lifting days 10% more carbs (from fat), on other days 10% fewer.
   Meals (only the coach's automatic picks: never a meal the person picked, a logged meal, a treat meal,
   a themed week they chose, or self-planned food):
     The Beast       every main meal and the snack on lifting days has at least 25% of calories from protein.
     Drill Sergeant  the same breakfast Monday to Friday, and lunch Tuesday to Friday is last night's dinner.
     The Athlete     carb-rich lunch, dinner and snack on lifting days.
     The Scientist   lunch and dinner with at least 5 g fibre.
     The PT          no more than 8 ingredients.
     The Cheerleader lunch and dinner with at least two fruits or vegetables.
     The Zen Coach   no red or processed meat, and a lighter dinner (30% of the day, breakfast a little bigger).
   A replacement must fit the person's cuisines (when the weekly fit says so), cost about the same and
   not repeat the day's other meals. When nothing fits, the original pick stays. */
(function () {
  'use strict';
  if (window.foodHabits7100 || typeof planned !== 'function') return;
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var MAINS = ['Breakfast', 'Lunch', 'Dinner'];
  function st() { return safe(function () { return coachMethod730.style(); }, 4); }
  function selfFood() { return safe(function () { return !!(S.self543 && S.self543.food); }, false); }
  function mine() { return safe(function () { var t = S.profile.myTargets660; return !!(t && t.k > 0); }, false); }
  function liftOn(d) { return safe(function () { var i = (new Date(d + 'T12:00:00').getDay() + 6) % 7; return /^(push|pull|lower|upper|full|posterior)$/.test(schedule()[i]); }, false); }
  function dow(d) { return new Date(d + 'T12:00:00').getDay(); } // 0 Sunday
  function add(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  /* ---------- targets ---------- */
  var t0 = targets;
  window.targets = targets = function () {
    var e = t0.apply(this, arguments);
    try {
      if (mine() || !(e && e[0] > 0) || selfFood()) return e;
      var s = st(), k = e[0], p = e[1], c = e[2], f = e[3];
      if (s === 0) {
        var lb = +S.profile.weight || 0, np = Math.min(Math.round(p * 1.1), lb > 0 ? Math.round(lb) : Infinity);
        if (np > p) { c = Math.max(0, c - Math.round((np - p))); p = np; }
      } else if (s === 2) {
        var dc = Math.round(c * 0.1);
        if (liftOn(safe(function () { return today(); }, ''))) { c += dc; f = Math.max(0, Math.round(f - dc * 4 / 9)); }
        else { c -= dc; f = Math.round(f + dc * 4 / 9); }
      }
      return [k, p, c, f];
    } catch (err) { return e; }
  };

  /* Zen: lighter dinner, a slightly bigger breakfast (shares of the day used to size planned meals) */
  var ri0 = recipeItems;
  window.recipeItems = recipeItems = function (r, slot, planned_) {
    var out = ri0.apply(this, arguments);
    try {
      if (st() !== 6 || selfFood() || !planned_ || !Array.isArray(out) || (slot !== 'Dinner' && slot !== 'Breakfast')) return out;
      if (safe(function () { return __treat559.isTreatSlot(today(), slot); }, false)) return out;
      var m = slot === 'Dinner' ? 0.30 / 0.35 : 0.30 / 0.25;
      return out.map(function (x) { return Object.assign({}, x, { g: m > 1 && safe(function () { return !!__portions5930.CAP[x.name]; }, false) ? x.g : Math.max(1, Math.round(x.g * m)) }); }); // counts stay within their caps
    } catch (err) { return out; }
  };

  /* ---------- meals ---------- */
  var RED = /\b(beef|steak|pork|lamb|veal|bacon|ham|sausage|salami|pepperoni|chorizo|prosciutto|hot dog|smoked meat|brisket|ribs|bologna|goat|mutton|oxtail)\b/i;
  var VEG = /broccoli|spinach|carrot|pepper|kale|cabbage|berr|tomato|apple|mango|peach|avocado|cucumber|green bean|peas|corn|banana|zucchini|squash|lettuce|onion|cauliflower|eggplant|mushroom|bok choy|orange|pineapple|grape|celery|asparagus|beet|sweet potato|okra|plantain|edamame/i;
  /* per-dish numbers, kept for one draw */
  var memo = new Map();
  function M(r, slot, what, f) { var k = slot + what, m = memo.get(r); if (!m) memo.set(r, m = {}); return k in m ? m[k] : (m[k] = f()); }
  function tot(r, slot) { return M(r, slot, 't', function () { return safe(function () { return totals(recipeItems(r, slot, true)); }, [0, 0, 0, 0]); }); }
  function costOf(r, slot) { return M(r, slot, 'c', function () { return safe(function () { return recipeCost516(r, slot); }, 0); }); }
  function names(r) { return r[2].map(function (x) { return x[0]; }); }
  function fibre(r, slot) { return M(r, slot, 'f', function () { return safe(function () { return recipeItems(r, slot, true).reduce(function (a, x) { return a + (fibreReference5330.get(x.name) || 0) * x.g / 100; }, 0); }, 0); }); }
  function share(r, slot, i) { var t = tot(r, slot), k = Math.max(1, t[0]); return (i === 3 ? 9 : 4) * t[i] / k; }
  function veg(r) { var seen = {}; names(r).forEach(function (n) { var m = n.toLowerCase().match(VEG); if (m) seen[m[0]] = 1; }); return Object.keys(seen).length; }
  /* does this recipe follow the coach's rule for this meal? */
  /* later layers (what the coach learns from logs) can add their own rule and touch up a worked-out week */
  var hooks = { ok: [], week: [] };
  function ok(s, r, d, slot) {
    if (!r) return true;
    for (var h = 0; h < hooks.ok.length; h++) if (safe(function () { return hooks.ok[h](r, d, slot); }, true) === false) return false;
    var main = slot !== 'Snack';
    switch (s) {
      case 0: return !(main || liftOn(d)) || share(r, slot, 1) >= 0.25;
      case 2: return !(liftOn(d) && slot !== 'Breakfast') || share(r, slot, 2) >= 0.45;
      case 3: return !(slot === 'Lunch' || slot === 'Dinner') || fibre(r, slot) >= 5;
      case 4: return r[2].length <= 8;
      case 5: return !(slot === 'Lunch' || slot === 'Dinner') || veg(r) >= 2;
      case 6: return !RED.test(r[1] + ' ' + names(r).join(' '));
    }
    return true;
  }
  function score(s, r, slot) {
    switch (s) {
      case 0: return share(r, slot, 1);
      case 2: return share(r, slot, 2);
      case 3: return fibre(r, slot) / 10;
      case 4: return -r[2].length / 10;
      case 5: return veg(r) / 4;
    }
    return 0;
  }
  function own(d, slot, x) {
    var key = d + '|' + slot;
    if (safe(function () { return S.manualPlan && S.manualPlan[key] != null; }, false)) return true;
    if (safe(function () { return (S.meals[d] || []).some(function (m) { return m.planSlot === key; }); }, false)) return true;
    /* 7.29.1 only an actual treat is left alone there; an ordinary dish is checked for repeats like any other */
    if (safe(function () { return __treat559.isTreatSlot(d, slot) && !(x && x.r && !__treat559.HEAVY.has(x.r[1])); }, false)) return true;
    var ws = safe(function () { return plannerPeriod(d, 'Week')[0]; }, null), w = ws && S.weekPlans && S.weekPlans[ws];
    return !!(w && w.theme && w.theme !== 'Mixed cuisines' && w.slots && w.slots[key] != null);
  }
  /* Replacements are worked out a week at a time, in a fixed order, so no two replacements pick the same dish
     and the result doesn't depend on which meal is looked at first. */
  var wcache = {}, building = {}, SL = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
  function variety() { return safe(function () { return prefs().style === 'Variety'; }, false); }
  /* also: one more test a dish must pass; also.free: it does its own cost check (food that's already at home costs nothing) */
  function rich(r) { return safe(function () { return __treat559.HEAVY.has(r[1]); }, false); }
  function choose(s, d, slot, x, final, inner, wide, also) {
    var cost = costOf(x.r, slot), kc = tot(x.r, slot)[0], used = {}, prot = {};
    var ws = weekStart(d), pws = add(ws, -7), prev = pws >= weekStart(safe(function () { return today(); }, pws)) ? weekMap(s, pws) : null;
    for (var n = -7; n <= 7; n++) {
      var dd = add(d, n);
      SL.forEach(function (o) {
        if (n === 0 && o === slot) return;
        /* this week as worked out so far, and last week as shown; the next week checks back against this one */
        var k = dd + '|' + o, y = dd < ws ? (prev ? prev[k] : null) : dd > add(ws, 6) ? null : (final[k] || safe(function () { return inner(dd, o); }, null));
        if (!y || !y.r) return;
        used[y.r[1]] = 1;
        if (Math.abs(n) === 1 && (o === 'Lunch' || o === 'Dinner')) { var pk = safe(function () { return protein516(y.r); }, 'other'); if (pk !== 'other') prot[pk] = 1; }
      });
    }
    var main = slot === 'Lunch' || slot === 'Dinner', styleOk = safe(function () { return weekfit682._t.styleOk; }, null);
    var strict = styleOk && safe(function () { return styleOk(x.r, slot); }, false);
    /* the past 4 weeks of this meal, as worked out (so a swap never makes a dish more than twice a month) */
    var month = {}, from = add(d, -27), tw = weekStart(safe(function () { return today(); }, ws));
    for (var w = 0; w <= 3; w++) {
      var mw = add(ws, -7 * w), mp = w === 0 ? final : (mw >= tw && !building[s + '|' + mw] ? weekMap(s, mw) : null);
      if (!mp) continue;
      for (var j = 0; j < 7; j++) { var dj = add(mw, j); if (dj < from || dj >= d) continue; var yj = mp[dj + '|' + slot]; if (yj && yj.r) month[yj.r[1]] = (month[yj.r[1]] || 0) + 1; }
    }
    /* one egg dish a day at most, like the rest of the plan */
    var egg = safe(function () { return weekfit682._t.egg; }, null), eggDay = !!egg && SL.some(function (o) {
      if (o === slot) return false;
      var y = final[d + '|' + o] || safe(function () { return inner(d, o); }, null);
      return !!(y && y.r && safe(function () { return egg(y.r); }, false));
    });
    var list = safe(function () { return picks(slot); }, []).filter(function (c) {
      if (used[c.r[1]] || (month[c.r[1]] || 0) >= 2 || !ok(s, c.r, d, slot) || (also && !also(c.r))) return false;
      if (rich(c.r) && !rich(x.r)) return false; // 7.54.2 the heavy classics are for the one treat a week, not for swaps
      if (eggDay && safe(function () { return egg(c.r); }, false)) return false;
      if (main && prot[safe(function () { return protein516(c.r); }, 'other')]) return false;
      if (strict && !safe(function () { return styleOk(c.r, slot); }, true)) return false;
      if (kc > 0 && Math.abs(tot(c.r, slot)[0] - kc) > kc * (wide ? 0.25 : 0.15)) return false; // keeps the day's calories on plan (some dishes have a fixed portion)
      if (cost > 0 && !(also && also.free) && costOf(c.r, slot) > Math.max(cost * 1.25, cost + 1.5) * (wide ? 1.3 : 1)) return false; // about the same cost, at most $1.50 more
      return true;
    });
    if (!list.length) return x;
    list.sort(function (a, b) { return score(s, b.r, slot) - score(s, a.r, slot) || a.i - b.i; });
    var top = list.slice(0, 5), seed = safe(function () { return dateSeed(d); }, 0);
    return top[((seed + slot.length) % top.length + top.length) % top.length];
  }
  function T0() { return safe(function () { return today(); }, ''); }
  function mem() {
    var m = S.habit710 = S.habit710 || {}, cut = add(T0(), -7);
    if (!m._pruned || m._pruned !== T0()) { Object.keys(m).forEach(function (k) { var d = k.split('|')[1]; if (d && d < cut) delete m[k]; }); m._pruned = T0(); }
    return m;
  }
  function sameDay(final, d, name) { return SL.some(function (o) { var y = final[d + '|' + o]; return y && y.r && y.r[1] === name; }); }
  function weekStart(d) { return add(d, -((dow(d) + 6) % 7)); }
  function weekMap(s, ws) {
    var key = s + '|' + ws;
    if (wcache[key]) return wcache[key];
    var final = {}, drill = s === 1 && !variety();
    building[key] = 1;
    /* 7.16.1 The same meal again within 7 days. The week's own check can move a dish after next week was planned, and a
       remembered coach swap can meet a dish planned since, so this looks at what is really shown, last week included. */
    var pws = add(ws, -7), vary = !/^(Strict|Meal prep)$/.test(safe(function () { return prefs().style; }, ''));
    var prev = vary && pws >= weekStart(T0()) && !building[s + '|' + pws] ? weekMap(s, pws) : null;
    var again = function (name, d, slot, ahead) {
      for (var n = 1; vary && n <= 6; n++) {
        var b = add(d, -n), y = (b < ws ? prev : final) && (b < ws ? prev : final)[b + '|' + slot];
        if (y && y.r && y.r[1] === name) return true;
        var f = add(d, n); y = ahead && f <= add(ws, 6) ? p0(f, slot) : null;
        if (y && y.r && y.r[1] === name) return true;
      }
      return false;
    };
    /* and about twice in four weeks (more when there are few to choose from), counting the coach's swaps */
    var often = function (name, d, slot) {
      var c = 0, tw = weekStart(T0()), max = Math.max(2, Math.ceil(28 / Math.max(1, safe(function () { return picks(slot).length; }, 1))));
      for (var n = 1; vary && n <= 27; n++) {
        var b = add(d, -n), bw = weekStart(b); if (bw < tw) break;
        var m = bw === ws ? final : building[s + '|' + bw] ? null : weekMap(s, bw), y = m && m[b + '|' + slot];
        if (y && y.r && y.r[1] === name) c++;
      }
      return c >= max;
    };
    try {
      for (var i = 0; i < 7; i++) {
        var d = add(ws, i);
        SL.forEach(function (slot) {
          var x = safe(function () { return p0(d, slot); }, null), k = d + '|' + slot;
          if (!x || !x.r || own(d, slot, x)) { final[k] = x; return; }
          var wd = dow(d) >= 2 && dow(d) <= 5, y = x;
          /* 7.20.0 Meal prep: a batch is one dish, so the coach's swap for its first day goes for the whole batch */
          var lead = safe(function () { return mealstyle620.follower(d, slot) && final[mealstyle620.lead(d) + '|' + slot]; }, null);
          if (drill && slot === 'Breakfast' && wd && final[ws + '|Breakfast'] && safe(function () { return recipeAllowed(final[ws + '|Breakfast'].r); }, false)) { var b = final[ws + '|Breakfast']; y = { r: b.r, i: b.i, habit: 'repeat', base: x.i }; }
          else if (drill && slot === 'Lunch' && wd && final[add(d, -1) + '|Dinner']) { var dn = final[add(d, -1) + '|Dinner']; if (safe(function () { return recipeAllowed(dn.r); }, false)) y = { r: dn.r, i: dn.i, habit: 'leftovers', base: x.i }; }
          else if (lead && lead.r && safe(function () { return recipeAllowed(lead.r); }, false) && (lead.habit ? lead.base : lead.i) === x.i) { if (lead.habit) y = { r: lead.r, i: lead.i, habit: lead.habit, base: x.i }; }
          else if (!ok(s, x.r, d, slot) || (d >= T0() && (again(x.r[1], d, slot) || often(x.r[1], d, slot)))) {
            /* a swap, once chosen, stays put while the meal underneath is the same, so meals don't move about between screens */
            var mk = s + '|' + k, m = mem()[mk], c = null;
            if (m && m.b === x.i && recipes[m.i] && safe(function () { return recipeAllowed(recipes[m.i]); }, false) && ok(s, recipes[m.i], d, slot) && !sameDay(final, d, recipes[m.i][1]) && !again(recipes[m.i][1], d, slot, true) && !often(recipes[m.i][1], d, slot)) c = { r: recipes[m.i], i: m.i };
            if (!c) { c = choose(s, d, slot, x, final, p0); if (c === x && again(x.r[1], d, slot)) c = choose(s, d, slot, x, final, p0, true); /* a slightly looser match beats a repeat */ if (c !== x && d >= T0()) mem()[mk] = { b: x.i, i: c.i }; }
            if (c !== x) y = { r: c.r, i: c.i, habit: ok(s, x.r, d, slot) ? 'variety' : 'coach', base: x.i };
          }
          final[k] = y;
        });
      }
      hooks.week.forEach(function (f) { safe(function () { f(final, s, ws, { own: own, ok: ok, cost: costOf, inner: p0, add: add, choose: choose, mem: mem }); }); });
    } finally { delete building[key]; }
    return (wcache[key] = final);
  }
  /* Some layers underneath ask for the finished plan (planned) to avoid a repeat in the day. While they work, they get the
     plan without coach swaps: otherwise the plan would depend on swaps that depend on it, and move between two looks. */
  var pIn = planned, under = 0, pcache = {};
  function p00() { under++; try { return pIn.apply(this, arguments); } finally { under--; } }
  /* the plan underneath, asked once per meal per draw */
  function p0(d, slot) { var k = d + '|' + slot; return k in pcache ? pcache[k] : (pcache[k] = p00(d, slot)); }
  /* 7.54.1 The week comes out the same whichever page asks first. The grocery list (and the coach's snack ideas) ask from
     inside a step that only offers everyday dishes, so the coach's swaps were then chosen from a shorter list: Groceries could
     shop for other meals than Today and Planner showed. That limit is for making a new week, not for looking one up. */
  function plain(f) { return function () { var was = poolMode521; poolMode521 = 0; try { return f.apply(this, arguments); } finally { poolMode521 = was; } }; }
  window.planned = planned = function () { return (under ? pIn : look).apply(this, arguments); };
  var look = plain(function (d, slot) {
    var x = p00.apply(this, arguments);
    try {
      if (!x || !x.r || selfFood() || !d || !slot) return x;
      var s = st(), ws = weekStart(d);
      if (building[s + '|' + ws]) return x;
      var y = weekMap(s, ws)[d + '|' + slot];
      x = p00.apply(this, arguments) || x; // read after the week is worked out: a first look can settle the week (budget fit)
      var was = function (y) { return y ? (y.habit ? y.base : y.i) : null; };
      if (y && was(y) != null && was(y) !== x.i) {
        /* the plan underneath changed since this week was worked out: work it out again from what's there now */
        wcache = {}; memo = new Map(); pcache = {};
        y = weekMap(s, ws)[d + '|' + slot];
        x = p00.apply(this, arguments) || x;
      }
      if (!(y && y.r && y.habit) || own(d, slot, x) || (was(y) != null && was(y) !== x.i)) return x; // untouched meals, and meals picked or logged since, come fresh from the plan
      return y;
    } catch (e) { return x; }
  });
  /* picks follow the person's data, so the weeks are worked out again after each change */
  var r0 = render;
  window.render = render = function () {
    var k = window.quicker754 && quicker754.food(); // 7.54.1 nothing saved has changed since the last draw: the same weeks
    wcache = k ? Object.assign({}, k.w) : {}; memo = new Map(); pcache = k ? Object.assign({}, k.p) : {};
    return r0.apply(this, arguments);
  };

  function habit(d, slot) { var x = safe(function () { return planned(d, slot); }, null); return x && x.habit || ''; }
  window.foodHabits7100 = { kept: function () { return { w: Object.assign({}, wcache), p: Object.assign({}, pcache) }; }, hooks: hooks, inner: plain(function (d, s) { return p0(d, s); }), ok: ok, habit: habit, liftOn: liftOn, RED: RED, clear: function () { wcache = {}; memo = new Map(); pcache = {}; } };
})();
