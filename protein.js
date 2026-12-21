/* MyFit 6.8.6: protein from an adjusted body weight.
   Protein targets were grams per kg of total body weight, so a 250 lb person was asked for 230 g a day,
   more than most people can eat and more than the body uses. For a BMI over 27 the target now uses
   the weight at a BMI of 25 plus a quarter of the weight above it, which is the usual way dietitians
   adjust protein for larger bodies. The calories freed go to carbs. Own targets (My targets) are
   untouched, since that wrapper loads later and wins. */
(function () {
  'use strict';
  if (typeof targets !== 'function') return;
  function P() { try { return S.profile || {}; } catch (e) { return {}; } }
  function kg() { return (+P().weight || 0) / 2.20462; }
  function adjusted() {
    var w = kg(), h = (+P().height || 0) / 100;
    if (!(w > 0) || !(h > 1)) return w;
    var ideal = 25 * h * h;
    return w / (h * h) > 27 ? ideal + 0.25 * (w - ideal) : w;
  }
  var prev = targets;
  window.targets = targets = function () {
    var e = prev.apply(this, arguments);
    try {
      var w = kg(), a = adjusted();
      if (!(e && e[0] > 0) || !(w > 0) || a >= w) return e;
      var pr = Math.round(e[1] * a / w);
      pr = Math.max(pr, Math.round(1.2 * a)); // never below 1.2 g per adjusted kg
      if (pr >= e[1]) return e;
      return [e[0], pr, Math.max(0, Math.round((e[0] - 4 * pr - 9 * e[3]) / 4)), e[3]];
    } catch (err) { return e; }
  };
  window.protein686 = { adjusted: adjusted };
})();
