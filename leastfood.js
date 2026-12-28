/* Rep Your World 7.48.1 The fewest calories a day the app plans, in one place.
   It was 1,500 for everyone. That is more than some smaller, older or less active women burn, so a fat loss plan could make
   them gain. Now:
   - Women: 1,500, unless that leaves less than half a pound a week to lose (250 kcal a day under what they burn). Then it
     follows what they burn, down to 1,200. A plan to keep their weight follows it the same way.
   - Men, and women who are pregnant, had a baby in the last six months or take medicine for diabetes: 1,500.
   - Anyone under the healthy weight for their height (BMI 18.5): never less than they burn, whatever the goal.
   Own targets (My targets) and breastfeeding (care.js) are untouched. Read by targets() in app.js, cal.js, goalmix.js and
   foodtrend.js, and by the goal limits in realistic747.js. `p` is the saved profile, or setup's answers so far. */
(function () {
  'use strict';
  if (window.leastFood748) return;
  var BASE = 1500, LOW = 1200, ROOM = { cut: -250, recomp: -100, bulk: 250 }, before = false;
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  function own() { return safe(function () { return S.profile; }, null) || {}; }
  /* plain checks, not try/catch: targets() runs thousands of times while meals are planned, and a thrown error each time took 15 seconds */
  function yes(p, k) { var l = p === own() ? S.health680 && S.health680.yes : p.health680; return Array.isArray(l) && l.indexOf(k) >= 0; }
  function care(p) { return (p === own() ? S.care686 : p.care686) || {}; }
  /* what they burn in a day at weight w (lb), with body fat when they gave it, as in cal.js */
  function burns(p, w) {
    p = p || own(); var kg = (+w || +p.weight || 0) / 2.20462, bf = +p.bodyFat559;
    var b = bf >= 3 && bf <= 60 ? 370 + 21.6 * kg * (1 - bf / 100) : 10 * kg + 6.25 * (+p.height || 0) - 5 * (+p.age || 0) + (p.sex === 'male' ? 5 : -161);
    return b * (+p.activity || 1.375);
  }
  function healthy(h) { return Math.ceil(18.5 * Math.pow(+h / 100, 2) * 2.20462); }
  function now(p) { return (p === own() ? safe(function () { return +latestWeight518(); }, 0) : 0) || +p.weight || 0; }
  function under(p, w) { p = p || own(); w = +w || now(p); return +p.height > 100 && w > 0 && w < healthy(p.height); }
  /* the lowest the app may go for this person at all */
  function low(p) { p = p || own(); return p.sex !== 'female' || +p.age < 18 || yes(p, 'preg') || (yes(p, 'meds') && care(p).diab) ? BASE : LOW; }
  function kcal(p, goal, w) {
    p = p || own(); if (before) return BASE;
    var b = burns(p, w); if (!(b > 0)) return BASE;
    if (under(p, w)) return Math.max(BASE, 50 * Math.round(b / 50));
    return Math.max(low(p), Math.min(BASE, 50 * Math.floor((b + (ROOM[goal || p.goal] || 0)) / 50)));
  }
  /* the plan as it was before 7.48.1, to tell people what changed */
  function asBefore(f) { before = true; try { return f(); } finally { before = false; } }
  window.leastFood748 = { kcal: kcal, low: low, burns: burns, under: under, healthy: healthy, asBefore: asBefore };
})();
