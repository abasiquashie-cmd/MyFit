/* MyFit 6.8.3 - The 2nd and 3rd goals shape nutrition too.
   Before this, only the main goal set calories and protein: "Get stronger" + "Lose fat" ate at
   maintenance, and "Build muscle" + "Lose fat" got the full muscle-gain surplus.
   Now the highest-ranked lower goal that changes the picture adjusts the target a little:
   - Lose fat (or Recomp) under a maintenance goal: a gentle deficit, 200 kcal a day.
   - Lose fat under Build muscle: a smaller surplus, about 100 kcal (lean gain).
   - Build muscle, Get stronger, Master a move or Run under Lose fat: a softer cut (100 kcal more)
     with more protein, to keep muscle and fuel training.
   - Build muscle under a maintenance goal or Recomp: a small surplus, 100 kcal a day.
   - Get stronger or Master a move under a maintenance goal: protein up to 2.0 g per kg.
   Untouched: the person's own targets (myTargets660, applied later) and a pace they picked (cal559). */
(function () {
  'use strict';
  if (typeof targets !== 'function' || typeof S === 'undefined') return;
  var NAME = { cut: 'Lose fat', bulk: 'Build muscle', recomp: 'Recomp', strong: 'Get stronger', run: 'Run a distance', skill: 'Master a move', mobility: 'Move better', habit: 'Stay consistent', feel: 'Feel better', sport: 'Play my sport', stress: 'Calm my stress', bones: 'Stronger bones and joints', steady: 'Stop the diet roller coaster' };
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  function P() { return S.profile || {}; }
  function mainDir() { return safe(function () { return goal518().dir; }, '') || ''; }
  function others() {
    var m = mainDir();
    return safe(function () { return (S.otherTargets || []).map(function (g) { return g && g.dir; }); }, []).filter(function (d, i, a) { return d && d !== m && a.indexOf(d) === i; });
  }
  var MAINT = { strong: 1, run: 1, skill: 1, mobility: 1, habit: 1, feel: 1, sport: 1, stress: 1, bones: 1, steady: 1 };

  /* The adjustment for this person: {kcal, protein g/kg or 0, dir (the goal that made it), text}. */
  function rule() {
    var m = mainDir(), o = others(), p = P();
    if (!m || !o.length) return null;
    if (p.pace559 && (p.goal === 'cut' || p.goal === 'bulk')) return null; // they picked a pace themselves
    for (var i = 0; i < o.length; i++) {
      var d = o[i], r = null;
      if (MAINT[m] && (d === 'cut' || d === 'recomp')) r = { kcal: -200, pk: 2.1, text: 'trims 200 kcal a day, a gentle pace of about \u2153 lb a week' };
      else if (m === 'bulk' && (d === 'cut' || d === 'recomp')) r = { kcal: -150, pk: 0, text: 'shrinks the muscle-gain surplus to about 100 kcal a day, so you gain more slowly and stay leaner' };
      else if (m === 'cut' && (d === 'bulk' || d === 'strong' || d === 'skill')) r = { kcal: 100, pk: 2.2, text: 'adds 100 kcal a day and more protein, to keep muscle while you lose fat' };
      else if (m === 'cut' && d === 'run') r = { kcal: 100, pk: 0, text: 'adds 100 kcal a day, mostly carbs, to fuel your runs' };
      else if ((MAINT[m] || m === 'recomp') && d === 'bulk') r = { kcal: 100, pk: 2.0, text: 'adds 100 kcal a day and more protein, a small surplus for building muscle' };
      else if (MAINT[m] && (d === 'strong' || d === 'skill')) r = { kcal: 0, pk: 2.0, text: 'raises protein to help you get stronger' };
      if (r) { r.dir = d; r.rank = i + 2; return r; }
    }
    return null;
  }

  var prev = targets, busy = false;
  targets = function () {
    var e = prev.apply(this, arguments);
    if (busy) return e;
    try {
      var r = rule();
      if (!r || !(e && e[0] > 0)) return e;
      var kg = (+P().weight || 0) / 2.20462;
      var k = Math.max(Math.min(leastFood748.kcal(null, r.kcal < 0 ? 'cut' : ''), e[0]), 50 * Math.round((e[0] + r.kcal) / 50));
      var pr = r.pk && kg ? Math.max(e[1], Math.round(kg * r.pk)) : e[1];
      pr = Math.min(pr, Math.floor(0.35 * k / 4));
      var f = Math.round(e[3] * k / e[0]);
      return [k, pr, Math.max(0, Math.round((k - 4 * pr - 9 * f) / 4)), f];
    } catch (err) { return e; }
  };

  /* Without the lower goals, for comparison. */
  function without() { busy = true; try { return targets(); } finally { busy = false; } }
  function ord(n) { return n === 2 ? '2nd' : n === 3 ? '3rd' : n + 'th'; }
  function why() {
    var r = rule(); if (!r || safe(function () { return P().myTargets660 && P().myTargets660.k > 0; }, false)) return '';
    var a = without(), b = targets();
    if (a[0] === b[0] && a[1] === b[1]) return '';
    var ch = [];
    if (a[0] !== b[0]) ch.push(a[0].toLocaleString() + ' \u2192 ' + b[0].toLocaleString() + ' kcal');
    if (a[1] !== b[1]) ch.push('protein ' + a[1] + ' \u2192 ' + b[1] + ' g');
    return 'Your ' + ord(r.rank) + ' goal, ' + NAME[r.dir] + ', ' + r.text + ' (' + ch.join(', ') + ').';
  }
  window.goalmix683 = { rule: rule, why: why, without: without };

  /* Say so on the calorie target card (Profile) and the Food tab's day card. */
  function enhance() {
    var t = why(); if (!t) return;
    document.querySelectorAll('#app .cal559 .sub559, #app .rd-kcal').forEach(function (el) {
      if (el.querySelector('.gm683')) return;
      var s = document.createElement('small'); s.className = 'gm683'; s.textContent = t; el.appendChild(s);
    });
  }
  if (typeof render === 'function') {
    var render0 = render;
    // later layers (the redesign) draw their cards after this wrapper returns, so look once they're done
    render = function () { var x = render0.apply(this, arguments); safe(enhance); setTimeout(function () { safe(enhance); }, 0); return x; };
  }
  document.head.insertAdjacentHTML('beforeend', '<style>#app .gm683{display:block;margin-top:8px;font-size:13px;line-height:1.4;color:var(--rd-muted,var(--k-9fb3a4,#9fb3a4))}</style>');
})();
