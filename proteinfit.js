/* 7.24.2 Protein kept up on small plans.
   On a small calorie target there is little room for protein, and most snacks and breakfasts carry about 60% of
   their share of it. On a day planned under 95% of its protein target, the snack is swapped for a higher-protein one;
   if the day is still under 90%, breakfast is too. Each is picked by the same
   rules as a coach's swap (diet, coach, variety, about the same calories and cost), so calories don't go up and the week stays in budget. The swap
   that closes the gap comes first, then one that closes part of it. On Meal prep the whole batch changes together.
   Meals the person picked, logged or keeps choosing, treats and the Strict style never change. Loaded after weeklimit.js. */
(function () {
  'use strict';
  if (!window.foodHabits7100 || window.proteinFit7242) return;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  var SL = ['Breakfast', 'Lunch', 'Snack', 'Dinner'], WORTH = 3, api = { ENOUGH: .95, BREAKFAST: .9 }; // grams a swap must add
  foodHabits7100.hooks.week.push(function (final, s, ws, h) {
    if (safe(function () { return prefs().style; }, '') === 'Strict') return; // the same few meals on purpose
    var goal = safe(function () { return targets()[1]; }, 0); if (!(goal > 0)) return;
    var T = safe(function () { return today(); }, ''), M = window.mealstyle620, W = window.weekLimit721, memo = new Map();
    function prot(r, sl) { var m = memo.get(r); if (!m) memo.set(r, m = {}); return sl in m ? m[sl] : (m[sl] = safe(function () { return totals(recipeItems(r, sl, true))[1]; }, 0)); }
    function dayOf(d) { return SL.reduce(function (n, sl) { var x = final[d + '|' + sl]; return n + (x && x.r ? prot(x.r, sl) : 0); }, 0); }
    function follows(d, slot) { return !!(M && safe(function () { return M.follower(d, slot); }, false)); }
    function fixed(d, slot, x) { return d < T || h.own(d, slot, x); }
    /* what the rest of the week already uses of the foods with a weekly limit */
    function room(r, slot, days) {
      if (!W) return true;
      var add = W.uses(r, slot);
      return Object.keys(add).every(function (n) {
        var had = 0;
        for (var i = 0; i < 7; i++) { var d = h.add(ws, i); SL.forEach(function (sl) { var y = final[d + '|' + sl]; if (y && y.r && !(sl === slot && days.indexOf(d) >= 0)) had += W.uses(y.r, sl)[n] || 0; }); }
        return had + add[n] * days.length <= W.LIMIT[n];
      });
    }
    /* with a budget, a swap that costs more must leave the week inside it by the total the grocery list shows, which runs higher than the sum of the meals */
    var budget = safe(function () { return +prefs().budget || 0; }, 0);
    function spent() { var t = 0; Object.keys(final).forEach(function (k) { var x = final[k]; if (x && x.r) t += h.cost(x.r, k.split('|')[1]); }); return t; }
    var first = spent(), seen = safe(function () { return +S.fit682[ws].after || 0; }, 0), ratio = Math.max(1.1, first > 0 ? seen / first : 0);
    function raise(d, slot, when) {
      var x = final[d + '|' + slot]; if (!x || !x.r || fixed(d, slot, x) || follows(d, slot)) return;
      if (x.habit === 'leftovers' || x.habit === 'repeat' || x.habit === 'favourite') return;
      var days = [d];
      for (var n = 1; M && n < 7; n++) { var f = h.add(d, n), y = final[f + '|' + slot]; if (f > h.add(ws, 6) || M.lead(f) !== d) break; if (y && y.i === x.i && follows(f, slot) && !fixed(f, slot, y)) days.push(f); }
      var has = days.reduce(function (a, k) { return a + dayOf(k); }, 0) / days.length, gap = goal * api.ENOUGH - has, now = prot(x.r, slot);
      if (has >= goal * when || gap < 1) return;
      var spare = budget > 0 ? budget * .97 / ratio - spent() : Infinity, was = h.cost(x.r, slot);
      var fits = function (least) { return function (r) { var more = (h.cost(r, slot) - was) * days.length; return (more <= 0 || more <= spare) && prot(r, slot) >= now + least && room(r, slot, days); }; };
      var mk = s + '|' + d + '|' + slot + '|protein', m = h.mem()[mk], pick = x;
      /* a swap, once chosen, stays put while the meal underneath is the same */
      if (m && m.b === x.i && recipes[m.i] && fits(WORTH)(recipes[m.i]) && h.ok(s, recipes[m.i], d, slot) && safe(function () { return recipeAllowed(recipes[m.i]); }, false) &&
        !Object.keys(final).some(function (k) { if (k.slice(0, 10) < T && !h.own(k.slice(0, 10), k.split('|')[1], final[k])) return false; /* 7.54.1 a past meal nobody logged doesn't push it out */ return days.indexOf(k.split('|')[0]) < 0 ? k.split('|')[1] === slot && final[k] && final[k].i === m.i : final[k] && final[k].i === m.i; })) pick = { r: recipes[m.i], i: m.i };
      [gap, gap / 2, WORTH].forEach(function (least) { if (pick === x) pick = h.choose(s, d, slot, x, final, h.inner, false, fits(Math.max(WORTH, least))); });
      if (pick === x) return;
      h.mem()[mk] = { b: x.i, i: pick.i };
      days.forEach(function (f) { var y = final[f + '|' + slot]; final[f + '|' + slot] = { r: pick.r, i: pick.i, habit: 'variety', base: y.base != null ? y.base : y.i }; });
    }
    [['Snack', api.ENOUGH], ['Breakfast', Math.min(api.ENOUGH, api.BREAKFAST)]].forEach(function (z) { for (var i = 0; i < 7; i++) raise(h.add(ws, i), z[0], z[1]); });
  });
  window.proteinFit7242 = api;
})();
