/* MyFit 7.28.0 - Short workouts that fit the time you chose.
   Under 40 minutes (and the "20-min option"), the full warm-up and stretch took 12-13 minutes and coaches' extra moves
   came on top: 20 minutes could mean 51. Now a short session gets a short warm-up and stretch (the first three moves,
   see movesOf in features.js), and the lifting is cut to the time that's left: extra sets go first, then the last
   small moves, and the main lift stays. Sessions of 40 minutes or more are untouched. Loads last. */
(function () {
  'use strict';
  if (typeof exerciseList !== 'function' || !window.fuller539 || !window.intensity550) return;
  var LIFT = /^(lower|push|pull|posterior|upper|full)$/, inside = false;
  var est = function (l) { return intensity550.est(l); };
  function cell(r) { return String(r).split('|'); }
  function sets(r, n) { var p = cell(r); p[1] = n; return p.join('|'); }
  function plain(r) { var p = cell(r); return p.length >= 3 && +p[1] > 0 && !/min/.test(p[2]); }
  /* which part of the body a move is for, so a short day keeps its balance: legs on full-body days, a push and a pull on
     upper-body days */
  var LEGS = /squat|leg|lunge|deadlift|hip thrust|glute|step-up|calf|hamstring|sit-to-stand|sled|good morning|knee extension|wall sit/i,
    PULL = /row|pull-?up|pulldown|chin-up|curl|face pull|rear delt|reverse pec|pull-apart|shrug/i,
    PUSH = /press|push-?up|dip|fly|raise|pushdown|triceps|pec deck/i, NEED = { full: ['legs', 'pull', 'push'], upper: ['push', 'pull'] };
  function part(r) { var n = cell(r)[0]; return /balance|hanging|leg raise|knee raise|plank|crunch/i.test(n) ? 'core' : LEGS.test(n) ? 'legs' : PULL.test(n) ? 'pull' : PUSH.test(n) ? 'push' : 'other'; }
  /* the main lift, then one move for each part still missing, then the rest: moves are dropped from the end */
  function balance(k, out, long) {
    var need = NEED[k]; if (!need) return out;
    var main = out[0], rest = out.slice(1), got = [part(main)], first = [];
    need.forEach(function (n) {
      if (got.indexOf(n) >= 0) return;
      var i = rest.findIndex(function (r) { return part(r) === n; }), r = i >= 0 ? rest.splice(i, 1)[0] : (long.find(function (x) { return plain(x) && part(x) === n && !/back-off/i.test(x); }));
      if (r) { first.push(i >= 0 ? r : sets(r, 2)); got.push(n); }
    });
    return [main].concat(first, rest);
  }
  function fit(k, rows, room, more) {
    var out = rows.slice(), guard = 0, j, long = more();
    var has = function (r) { return out.some(function (o) { return cell(o)[0] === cell(r)[0]; }); };
    /* back-off sets go first; then a set less where there are more than two, from the last move up; then the main lift
       down to 3; then the last move; the main lift goes to 2 only when nothing else is left */
    if (est(out) > room + 2 || out.length < 3) out = out.filter(function (r, i) { return !i || !/back-off/i.test(r); });
    if (est(out) > room + 2 || out.length < 3) out = balance(k, out, long);
    /* at least three moves to start from, so a day never ends up as one lift */
    long.forEach(function (r) { if (out.length < 3 && !has(r) && plain(r) && !/back-off/i.test(r)) out.push(sets(r, 2)); });
    var m0 = function (n) { if (plain(out[0]) && +cell(out[0])[1] > n) { out[0] = sets(out[0], +cell(out[0])[1] - 1); return true; } return false; };
    while (est(out) > room + 2 && guard++ < 60) {
      for (j = out.length - 1; j > 0; j--) if (plain(out[j]) && +cell(out[j])[1] > 2) break;
      if (j > 0) { out[j] = sets(out[j], +cell(out[j])[1] - 1); continue; }
      if (m0(3)) continue;
      for (j = out.length - 1; j > 0; j--) if (!/balance/i.test(out[j])) break; // balance work (planned at 60+) stays
      if (out.length > 2 && j > 0) { out.splice(j, 1); continue; }
      if (!m0(2)) break;
    }
    while (out.length < 3 && room >= 18 && m0(3)) { /* leave room for a third move */ }
    /* time left over: a move from the longer version of the same day, or one more set */
    long.forEach(function (r) {
      if (has(r) || !plain(r) || /back-off/i.test(r)) return;
      var x = out.concat([sets(r, 2)]); if (est(x) <= room + 1) out = x;
    });
    for (j = 0; j < out.length; j++) if (plain(out[j]) && +cell(out[j])[1] < 3) { var y = out.slice(); y[j] = sets(y[j], +cell(y[j])[1] + 1); if (est(y) <= room + 1) out = y; }
    return out;
  }
  var base = exerciseList;
  window.exerciseList = exerciseList = function (k) {
    var rows = base.apply(this, arguments);
    if (inside || !LIFT.test(k) || !Array.isArray(rows) || rows.length < 1) return rows;
    var lim = fuller539.limit(); if (!(lim >= 10 && lim < 40)) return rows;
    inside = true;
    try {
      return fit(k, rows, Math.max(8, lim - fuller539.extras(k, true)), function () {
        var p = S.profile, was = p.sessionMinutes516, b = S.busy522; p.sessionMinutes516 = 75; S.busy522 = {};
        try { return base(k) || []; } catch (e) { return []; } finally { if (was === undefined) delete p.sessionMinutes516; else p.sessionMinutes516 = was; if (b === undefined) delete S.busy522; else S.busy522 = b; }
      });
    } catch (e) { return rows; } finally { inside = false; }
  };
  window.shortday728 = { fit: fit, part: part };
})();
