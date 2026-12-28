/* 7.48.0 No food all day long.
   One food could be in three or four of a day's meals: tuna at breakfast, lunch and dinner, or yogurt in all four for
   vegetarians. A main food (meat, fish, eggs, tofu, beans, yogurt, cottage cheese or paneer; 30 g or more, sides included)
   is now in two of a day's planned meals at most. The meal that changes is picked by the same rules as a coach's swap (diet,
   coach, variety, about the same calories and cost), keeps the day's protein, and stays inside the weekly food limits and
   the budget. On Meal prep the whole batch changes together. Meals the person picked or logged, treats and the Strict style
   never change, though they do count. When nothing fits, the meal stays. Loaded after proteinfit.js. */
(function () {
  'use strict';
  if (!window.foodHabits7100 || window.dayVariety748) return;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  var SL = ['Breakfast', 'Lunch', 'Snack', 'Dinner'], TRY = ['Snack', 'Lunch', 'Breakfast', 'Dinner'], api = { MOST: 2, kinds: kinds };
  var KIND = [['tuna', /tuna/], ['salmon', /salmon/], ['other fish', /cod\b|tilapia|sardine|haddock|shrimp|trout|pollock|mackerel|fish/], ['chicken', /chicken/], ['turkey', /turkey/], ['beef', /beef|steak/],
    ['pork', /pork|ham\b|bacon|sausage/], ['egg', /^eggs?\b/], ['tofu', /tofu|tempeh/], ['beans', /bean(?!.*(green|sprout))|lentil|chickpea|\bpeas\b|hummus/], ['yogurt', /yogurt|skyr/], ['cottage cheese', /cottage|paneer/]];
  function kinds(r, slot) {
    var o = {};
    safe(function () { recipeItems(r, slot, true).forEach(function (x) { var n = String(x.name).toLowerCase(); if (!(x.g >= 30) || /green bean|bean sprout|broth|stock/.test(n)) return; KIND.forEach(function (k) { if (k[1].test(n)) o[k[0]] = 1; }); }); });
    return o;
  }
  foodHabits7100.hooks.week.push(function (final, s, ws, h) {
    if (safe(function () { return prefs().style; }, '') === 'Strict') return; // the same few meals on purpose
    var T = safe(function () { return today(); }, ''), M = window.mealstyle620, W = window.weekLimit721, goal = safe(function () { return targets()[1]; }, 0), memo = new Map(), pm = new Map();
    function K(r, sl) { var m = memo.get(r); if (!m) memo.set(r, m = {}); return m[sl] || (m[sl] = kinds(r, sl)); }
    function prot(r, sl) { var m = pm.get(r); if (!m) pm.set(r, m = {}); return sl in m ? m[sl] : (m[sl] = safe(function () { return totals(recipeItems(r, sl, true))[1]; }, 0)); }
    function count(d, not) { var c = {}; SL.forEach(function (sl) { var x = final[d + '|' + sl]; if (sl !== not && x && x.r) Object.keys(K(x.r, sl)).forEach(function (k) { c[k] = (c[k] || 0) + 1; }); }); return c; }
    function over(c) { return Object.keys(c).filter(function (k) { return c[k] > api.MOST; }); }
    function dayP(d) { return SL.reduce(function (n, sl) { var x = final[d + '|' + sl]; return n + (x && x.r ? prot(x.r, sl) : 0); }, 0); }
    function follows(d, slot) { return !!(M && safe(function () { return M.follower(d, slot); }, false)); }
    function fixed(d, slot, x) { return d < T || h.own(d, slot, x); }
    function room(r, slot, days) {
      if (!W) return true; var add = W.uses(r, slot);
      return Object.keys(add).every(function (n) { var had = 0; for (var i = 0; i < 7; i++) { var d = h.add(ws, i); SL.forEach(function (sl) { var y = final[d + '|' + sl]; if (y && y.r && !(sl === slot && days.indexOf(d) >= 0)) had += W.uses(y.r, sl)[n] || 0; }); } return had + add[n] * days.length <= W.LIMIT[n]; });
    }
    /* the same budget check as proteinfit.js: the grocery total runs higher than the sum of the meals */
    var budget = safe(function () { return +prefs().budget || 0; }, 0);
    function spent() { var t = 0; Object.keys(final).forEach(function (k) { var x = final[k]; if (x && x.r) t += h.cost(x.r, k.split('|')[1]); }); return t; }
    var ratio = 1.1; if (budget > 0) { var first = spent(), seen = safe(function () { return +S.fit682[ws].after || 0; }, 0); ratio = Math.max(1.1, first > 0 ? seen / first : 0); }
    function change(d, slot, kind) {
      var x = final[d + '|' + slot]; if (!x || !x.r || !K(x.r, slot)[kind] || fixed(d, slot, x) || follows(d, slot)) return false;
      if (x.habit === 'leftovers' || x.habit === 'repeat' || x.habit === 'favourite') return false;
      var days = [d];
      for (var n = 1; M && n < 7; n++) { var f = h.add(d, n), y = final[f + '|' + slot]; if (f > h.add(ws, 6) || M.lead(f) !== d) break; if (y && y.i === x.i && follows(f, slot) && !fixed(f, slot, y)) days.push(f); }
      var others = days.map(function (k) { return count(k, slot); }), was = prot(x.r, slot), cost = h.cost(x.r, slot), spare = budget > 0 ? budget * .97 / ratio - spent() : Infinity;
      var low = Math.min.apply(null, days.map(dayP)), least = Math.max(was * .75, Math.min(was - 1, was - (low - goal * .95))); // the day keeps 95% of its protein, or what it had
      var fits = function (r) {
        var u = K(r, slot), more = (h.cost(r, slot) - cost) * days.length;
        return !u[kind] && Object.keys(u).every(function (k) { return others.every(function (c) { return (c[k] || 0) < api.MOST; }); }) && prot(r, slot) >= least && (more <= 0 || more <= spare) && room(r, slot, days);
      };
      var mk = s + '|' + d + '|' + slot + '|day', m = h.mem()[mk], pick = x;
      if (m && m.b === x.i && recipes[m.i] && fits(recipes[m.i]) && h.ok(s, recipes[m.i], d, slot) && safe(function () { return recipeAllowed(recipes[m.i]); }, false) &&
        !Object.keys(final).some(function (k) { return days.indexOf(k.split('|')[0]) < 0 ? k.split('|')[1] === slot && final[k] && final[k].i === m.i : final[k] && final[k].i === m.i; })) pick = { r: recipes[m.i], i: m.i };
      if (pick === x) pick = h.choose(s, d, slot, x, final, h.inner, false, fits);
      if (pick === x) pick = h.choose(s, d, slot, x, final, h.inner, true, fits);
      if (pick === x) { least = was - Math.max(low * .1, low - goal * .85); /* last try: the day gives up a tenth of its protein at most, or stays above 85% */ pick = h.choose(s, d, slot, x, final, h.inner, true, fits); }
      if (pick === x) return false;
      h.mem()[mk] = { b: x.i, i: pick.i };
      days.forEach(function (f) { var y = final[f + '|' + slot]; final[f + '|' + slot] = { r: pick.r, i: pick.i, habit: 'variety', base: y.base != null ? y.base : y.i }; });
      return true;
    }
    for (var i = 0; i < 7; i++) {
      var d = h.add(ws, i); if (d < T) continue;
      for (var g = 0; g < 4; g++) {
        var o = over(count(d)); if (!o.length) break;
        if (!o.some(function (k) { return TRY.some(function (slot) { return change(d, slot, k); }); })) break;
      }
    }
  });
  window.dayVariety748 = api;
})();
