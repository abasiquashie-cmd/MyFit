/* 7.21.0 No week built on one food.
   Potatoes, carrots and bananas are cheap, so the plan leaned on them: a list could ask one person for 25 potatoes.
   Each has a weekly limit for planned meals. Going through the week in order, a meal that would pass a limit is
   swapped for a dish that doesn't, picked by the same rules as a coach's swap (diet, coach, variety, about the same
   calories and cost). On Meal prep the whole batch changes together. Meals the person picked or logged, and treat
   meals, never change; they do count. When nothing fits, the meal stays. Loaded after foodlearn.js. */
(function () {
  'use strict';
  if (!window.foodHabits7100 || window.weekLimit721) return;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  var SL = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
  var LIMIT = { potato: 1800, carrots: 720, banana: 950 }; // grams a week: 12 potatoes, 12 carrots, 8 bananas
  var KEYS = Object.keys(LIMIT);
  function uses(r, slot) {
    var o = {};
    safe(function () { recipeItems(r, slot, true).forEach(function (x) { var n = x.name === 'carrot' ? 'carrots' : x.name; if (LIMIT[n]) o[n] = (o[n] || 0) + x.g; }); });
    return o;
  }
  foodHabits7100.hooks.week.push(function (final, s, ws, h) {
    if (safe(function () { return prefs().style; }, '') === 'Strict') return; // the same few meals on purpose
    var had = {}, T = safe(function () { return today(); }, ''), M = window.mealstyle620, memo = new Map();
    function U(r, slot) { var m = memo.get(r); if (!m) memo.set(r, m = {}); return m[slot] || (m[slot] = uses(r, slot)); }
    function follows(d, slot) { return !!(M && safe(function () { return M.follower(d, slot); }, false)); }
    // meals that can't change count first
    function fixed(d, slot, x) { return d < T || h.own(d, slot, x); }
    function each(f) { for (var i = 0; i < 7; i++) { var d = h.add(ws, i); SL.forEach(function (slot) { var x = final[d + '|' + slot]; if (x && x.r) f(d, slot, x); }); } }
    each(function (d, slot, x) { if (fixed(d, slot, x)) { var u = U(x.r, slot); KEYS.forEach(function (n) { had[n] = (had[n] || 0) + (u[n] || 0); }); } });
    each(function (d, slot, x) {
      if (fixed(d, slot, x)) return;
      var ld = follows(d, slot) ? M.lead(d) : null, l = ld && final[ld + '|' + slot];
      if (l && l.i === x.i && !fixed(ld, slot, l)) return; // counted, or changed, with its batch's first day
      var days = [d];
      if (M && !ld) for (var n = 1; n < 7; n++) { var f = h.add(d, n), y = final[f + '|' + slot]; if (f > h.add(ws, 6) || M.lead(f) !== d) break; if (y && y.i === x.i && follows(f, slot) && !h.own(f, slot, y)) days.push(f); }
      var over = function (r) { var u = U(r, slot); return KEYS.some(function (k) { return u[k] && (had[k] || 0) + u[k] * days.length > LIMIT[k]; }); };
      var pick = x;
      if (over(x.r) && x.habit !== 'leftovers' && x.habit !== 'repeat') {
        var fits = function (r) { return !over(r); }, mk = s + '|' + d + '|' + slot + '|limit', m = h.mem()[mk], b = x.i;
        if (m && m.b === b && recipes[m.i] && fits(recipes[m.i]) && h.ok(s, recipes[m.i], d, slot) && safe(function () { return recipeAllowed(recipes[m.i]); }, false) &&
          !Object.keys(final).some(function (k) { return days.indexOf(k.split('|')[0]) < 0 ? k.split('|')[1] === slot && final[k] && final[k].i === m.i : final[k] && final[k].i === m.i; })) pick = { r: recipes[m.i], i: m.i };
        if (pick === x) pick = h.choose(s, d, slot, x, final, h.inner, false, fits);
        if (pick === x) pick = h.choose(s, d, slot, x, final, h.inner, true, fits);
        if (pick !== x) h.mem()[mk] = { b: b, i: pick.i };
      }
      var u = U(pick.r, slot); KEYS.forEach(function (k) { had[k] = (had[k] || 0) + (u[k] || 0) * days.length; });
      if (pick !== x) days.forEach(function (f) { var y = final[f + '|' + slot]; final[f + '|' + slot] = { r: pick.r, i: pick.i, habit: 'variety', base: y.base != null ? y.base : y.i }; });
    });
  });
  window.weekLimit721 = { LIMIT: LIMIT, uses: uses };
})();
