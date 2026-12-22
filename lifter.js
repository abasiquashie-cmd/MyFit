/* MyFit 7.6.4 Fixes from the experienced-lifter walkthrough (The Athlete vs The Cheerleader).
   The last layer over each day's exercises:
   1. Nordic hamstring curls: 3–6 slow reps, at most 3 sets, once a week (back-of-leg day).
   2. The Athlete adds core work (Pallof press, suitcase carry) to two lifting days a week.
   3. The Athlete's sessions fit the time chosen (his power moves pushed them over): extra sets come off the small moves first, then the last small move.
   4. Rep ranges are standard ones (8–12, 6–10, 10–15 …), not blends like 9–13 or 7–11.
   The Cheerleader's real main lifts for experienced lifters are in coachmoves.js; the plan text in coachplan.js. */
(function () {
  'use strict';
  if (window.lifter764 || typeof exerciseList !== 'function') return;
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var LIFT = /^(push|pull|lower|upper|full|posterior)$/;
  var CORE = /plank|dead bug|bird dog|crunch|hollow|knee raise|leg raise|mountain|twist|pallof|woodchop|rollout|carry|v-up|flutter|sit-up|toes-to-bar/i;
  var POWER = /jump|slam|swing|clean|snatch|sled|thruster|burpee|battle rope|wall ball/i;
  var STD = [[3, 5], [3, 6], [4, 6], [5, 8], [6, 8], [6, 10], [8, 10], [8, 12], [10, 12], [10, 15], [12, 15], [12, 20], [15, 20], [20, 25]];
  function style() { return safe(function () { return coachMethod730.style(); }, 4); }
  function level() { return safe(function () { return S.train537.level || 'beginner'; }, 'beginner'); }
  function has(n) { return safe(function () { return gymAllows(n, effectiveGymRestrictions(trainingEquipment())); }, true); }

  /* 4. the nearest standard range; a tie goes to the one of the same width, then the higher one */
  function tidy(r) {
    var m = /^(\d+)\s*[\u2013-]\s*(\d+)(\/side)?$/.exec(String(r)); if (!m) return r;
    var lo = +m[1], hi = +m[2], best = null, bd = 1e9;
    STD.forEach(function (s) {
      var d = Math.abs(s[0] - lo) + Math.abs(s[1] - hi) + (s[1] - s[0] === hi - lo ? 0 : 0.5) - s[0] * 0.001;
      if (d < bd) { bd = d; best = s; }
    });
    return best[0] + '\u2013' + best[1] + (m[3] || '');
  }

  /* 1. Nordic curls */
  function nordic(k, rows) {
    return rows.map(function (r) {
      var p = String(r).split('|'); if (p.length < 3 || !/^Nordic hamstring curl$/i.test(p[0])) return r;
      if (k !== 'posterior' && k !== 'full') {
        var alt = ['Lying leg curl', 'Seated hamstring curl'].filter(function (n) { return has(n) && !rows.some(function (x) { return String(x).split('|')[0] === n; }); })[0];
        if (alt) return alt + '|' + Math.min(+p[1] || 3, 3) + '|8\u201312';
      }
      return p[0] + '|' + Math.min(+p[1] || 3, 3) + '|3\u20136';
    });
  }

  /* 2. The Athlete's trunk work: anti-rotation and carries, on the two days that most need it */
  var ATH_CORE = { posterior: ['Suitcase carry', '3', '30 sec/side'], upper: ['Pallof press', '3', '10/side'], full: ['Pallof press', '3', '10/side'], push: ['Pallof press', '3', '10/side'] };
  function athCore(k, rows) {
    if (style() !== 2 || rows.some(function (r) { return CORE.test(String(r).split('|')[0]); })) return rows;
    var days = safe(function () { return schedule(); }, []);
    // the back-of-leg day, and an upper (or push) day, or a full-body day
    var want = days.indexOf('posterior') >= 0 ? ['posterior'] : [];
    want.push(days.indexOf('upper') >= 0 ? 'upper' : days.indexOf('full') >= 0 ? 'full' : 'push');
    if (want.indexOf(k) < 0 || !ATH_CORE[k]) return rows;
    var c = ATH_CORE[k]; if (!has(c[0])) c = ['Pallof press', '3', '10/side'];
    if (!has(c[0])) c = ['Side plank', '3', '30 sec/side'];
    return rows.concat([c.join('|')]);
  }

  /* 3. fit the chosen time */
  function minutesOf(rows) { return safe(function () { return intensity550.est(rows); }, 0); }
  function fit(k, rows) {
    var lim = safe(function () { return sessionMinutes516(); }, 0); if (!lim) return rows;
    var room = lim - safe(function () { return fuller539.extras(k); }, 5);
    var out = rows.slice(), guard = 0;
    /* the heavy main lift (the first lift after any power move) and anything at 6 reps or fewer stay as planned */
    var mainAt = function () { for (var i = 0; i < out.length; i++) if (!POWER.test(String(out[i]).split('|')[0])) return i; return -1; };
    var small = function (i) {
      var p = String(out[i]).split('|'), top = +((String(p[2] || '').match(/(\d+)(?:\/side)?$/) || [])[1] || 99);
      return i !== mainAt() && p.length >= 3 && top > 6 && !/back-off/i.test(p[0]) && !POWER.test(p[0]) && !CORE.test(p[0]);
    };
    while (minutesOf(out) > room + 3 && guard++ < 40) {
      var cut = false;
      for (var i = out.length - 1; i >= 0 && !cut; i--) {
        var p = String(out[i]).split('|');
        if (small(i) && +p[1] > 2) { p[1] = +p[1] - 1; out[i] = p.join('|'); cut = true; }
      }
      if (cut) continue;
      var smalls = []; for (var j = out.length - 1; j >= 0; j--) if (small(j)) smalls.push(j);
      if (smalls.length <= 2) break;
      /* machine and isolation moves go before the coach's one-leg and athletic moves */
      var ISO = /leg press|extension|curl|calf|raise|fly|pushdown|pec deck|kickback|shrug|crossover/i;
      var drop = smalls.filter(function (j) { return ISO.test(String(out[j]).split('|')[0]); })[0];
      out.splice(drop != null ? drop : smalls[0], 1);
    }
    return out;
  }

  var base = exerciseList;
  window.exerciseList = exerciseList = function (k) {
    var rows = base.apply(this, arguments);
    if (!LIFT.test(k) || !Array.isArray(rows) || !rows.length) return rows;
    return safe(function () {
      var out = nordic(k, rows);
      out = athCore(k, out);
      out = out.map(function (r) { var p = String(r).split('|'); if (p.length >= 3 && !/back-off sets$/i.test(p[0])) { p[2] = tidy(p[2]); return p.join('|'); } return r; });
      /* other coaches' extra volume is deliberate; The Athlete's power moves are what pushed sessions over */
      return style() === 2 ? fit(k, out) : out;
    }, rows);
  };
  window.lifter764 = { tidy: tidy, fit: fit };
})();
