/* MyFit 6.8.5 - The first tab is called Today. Older notes still said "Dashboard"
   ("Record training on Dashboard or Log past workout."). Whole phrases are rewritten where they show;
   a lone "Dashboard" label is left alone because the guided tour looks for it. */
(function () {
  'use strict';
  var R = [
    [/Record training on Dashboard or Log past workout\./g, 'Start a workout from Today or Workout, or log a past workout.'],
    [/Live training starts on Dashboard\./g, 'Live workouts start from Today or Workout.'],
    [/\bon (?:your |the )?Dashboard\b/g, 'on Today'],
    [/\b(?:your|the) Dashboard\b/g, 'Today']
  ];
  function fix(root) {
    if (!root || (root.textContent || '').indexOf('Dashboard') < 0) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf('Dashboard') >= 0) list.push(n);
    list.forEach(function (t) { var v = t.nodeValue; R.forEach(function (r) { v = v.replace(r[0], r[1]); }); if (v !== t.nodeValue) t.nodeValue = v; });
  }
  function all() { try { fix(document.getElementById('app')); fix(document.getElementById('secretaryOverlay')); } catch (e) { } }
  if (typeof render === 'function') {
    var render0 = render;
    render = function () { var x = render0.apply(this, arguments); all(); setTimeout(all, 0); return x; };
  }
  window.wording685 = { fix: fix, rules: R };
  all();
})();
