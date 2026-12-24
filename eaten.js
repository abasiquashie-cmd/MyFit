/* MyFit 7.27.0 - A logged meal stays the meal you ate.
   Several layers swap planned meals for better ones and leave logged meals alone, so once a meal was logged the plan
   underneath showed through: eat a tuna melt, and Planner said turkey sandwich. The recipe's name is now kept with
   the logged meal (S.meals[day][n].rx), and planned() answers with it. Loads last. */
(function () {
  'use strict';
  if (typeof planned !== 'function' || typeof plannedEat !== 'function') return;
  var inner = planned, eating = null;
  window.planned = planned = function (d, slot) {
    if (eating && eating.k === d + '|' + slot) return eating.x;
    var l = S.meals && S.meals[d];
    if (l && l.length) for (var j = 0; j < l.length; j++) {
      var m = l[j];
      if (!m || !m.rx || m.planSlot !== d + '|' + slot) continue;
      var x = inner.apply(this, arguments);
      if (x && x.r && x.r[1] === m.rx) return x;
      var i = recipes.findIndex(function (r) { return r[1] === m.rx; });
      return i < 0 ? x : { r: recipes[i], i: i };
    }
    return inner.apply(this, arguments);
  };
  var eat = plannedEat;
  window.plannedEat = plannedEat = function (slot) {
    var d = day(), k = d + '|' + slot, has = function () { return (S.meals[d] || []).find(function (m) { return m && m.planSlot === k; }); };
    if (has()) return eat.apply(this, arguments);
    var x = planned(d, slot), out;
    eating = x ? { k: k, x: x } : null; // the same recipe on screen while it's being logged
    try { out = eat.apply(this, arguments); } finally { eating = null; }
    var m = has(); if (m && x && x.r && !m.rx) { m.rx = x.r[1]; save(); }
    return out;
  };
})();
