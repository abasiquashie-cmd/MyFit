/* Rep Your World 7.37.0 Box jumps go by the height of the box, not by weight.
   A saved set keeps `height` in inches and its `load` is always 0, so nothing counts inches as pounds. In the
   workout screens the weight box holds the height (entryCommit in app.js turns it into `height`).
   The next target is a higher box, never more reps: tired jumps are how shins meet boxes.
   Read by app.js, features.js (last time, targets, records), livequick.js, warmup.js, gymflow.js and report.js. */
(function () {
  'use strict';
  if (window.boxJump737) return;
  /* the heights gyms have */
  var BOXES = [12, 16, 20, 24, 30], MIN = 6, MAX = 60;
  function is(name) { return /\b(box|depth)[ -](jump|hop)s?\b/i.test(String(name || '')); }
  /* the highest box a coach sends someone to; anyone can still pick a higher one */
  function cap() {
    try { var M = window.coachMethod730; if (M && (M.gentle() || M.careful())) return 20; } catch (e) { return 20; }
    return 30;
  }
  function up(h) { var c = cap(); return BOXES.find(function (b) { return b > h && b <= c; }) || 0; }
  function down(h) { return BOXES.filter(function (b) { return b < h; }).pop() || 0; }
  /* inches typed as the "weight" become the set's height */
  function list(name, sets) {
    if (!is(name)) return sets;
    return sets.map(function (s) {
      if (s.height > 0) return Object.assign({}, s, { load: 0 });
      var out = Object.assign({}, s, { load: 0 }); if (s.load > 0) out.height = Math.min(MAX, s.load); else delete out.height;
      return out;
    });
  }
  /* a lower box or two before the working height */
  function warm(h) { return h >= 24 ? [[12, 3], [down(h), 2]] : h >= 16 ? [[12, 3]] : []; }
  window.boxJump737 = { is: is, up: up, down: down, cap: cap, list: list, warm: warm, BOXES: BOXES, MIN: MIN, MAX: MAX };
})();
