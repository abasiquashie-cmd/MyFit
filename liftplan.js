/* MyFit 6.9.0 "liftplan" layer: coach workouts whose names match what is in them, a second squat day for
   strength goals, and back-off sets that belong to their main lift.
   - Day contents: a lower day always has a calf move, a push day a triceps move, a pull day a biceps move and
     a rear-delt move. Experienced lifters with a barbell get the barbell overhead press in place of the
     dumbbell or machine shoulder press on push days.
   - Strength goal (1+ years, barbell): the posterior day adds front squats (3 x 4-6) in place of the dumbbell
     Romanian deadlift, so the squat is trained twice a week. Skipped with knee limits the gym settings block.
   - Session length stays honest: when an added move pushes past the chosen time, the last extra accessory
     the coach filled in is taken out first.
   - Back-off sets: same how-to, photo and video as the main lift, no separate Strength progression entry, and
     their live target is about 85% of today's top sets (or the last session's).
   Coach workouts only. Days a person built themselves (ss0-ss6) are left as they are. */
(function () {
  'use strict';
  if (typeof exerciseList !== 'function') return;
  var BO = / back-off sets$/i;
  var base = function (n) { return String(n || '').replace(BO, ''); };

  function gear() { try { return trainingEquipment(); } catch (e) { return { gear: [] }; } }
  function lib(n) { try { return self543._t.LIB.find(function (y) { return y[0] === n; }) || null; } catch (e) { return null; } }
  function can(n) {
    var x = lib(n), t = gear(); if (!x) return false;
    var g = new Set(t.gear || []);
    if (x[2] && !String(x[2]).split('+').every(function (k) { return g.has(k); })) return false;
    try { return gymAllows(n, effectiveGymRestrictions(t)); } catch (e) { return true; }
  }
  function first(list) { for (var i = 0; i < list.length; i++) if (can(list[i])) return list[i]; return null; }
  function lvl() { try { var t = S.train537 || {}; return t.level === 'exp' && t.adv ? 'adv' : (t.level || 'beginner'); } catch (e) { return 'beginner'; } }
  function dir() { try { return goal518().dir; } catch (e) { return ''; } }
  function nm(r) { return String(r).split('|')[0]; }

  var CALF = /calf/i, TRI = /triceps|pushdown|skull|close-grip|dip\b|dips\b/i, BI = /curl/i, REAR = /face pull|rear delt|reverse pec|pull-apart|t-raise|reverse fly/i;
  var NEED = {
    lower: [[CALF, ['Calf raise', 'Seated calf raise'], '12–20']],
    push: [[TRI, ['Triceps pushdown', 'Overhead triceps extension', 'Dumbbell skull crusher', 'Close-grip push-up'], '10–15']],
    pull: [[BI, ['Biceps curl', 'Hammer curl'], '8–12'], [REAR, ['Face pull', 'Rear delt fly', 'Band pull-apart'], '15–20']]
  };
  var SHOULDER = /^(Dumbbell shoulder press|Seated shoulder press|Kettlebell shoulder press|Arnold press)$/;
  /* main lifts and the guaranteed moves stay; extras can go when time runs short */
  function keep(n, k) {
    if (BO.test(n) || /^(Barbell back squat|Front squat|Deadlift|Barbell bench press|Barbell overhead press|Pull-up|Barbell row)$/.test(n)) return true;
    return (NEED[k] || []).some(function (q) { return q[0].test(n); });
  }
  function rowMin(row, i) {
    var p = row.split('|'), s = Math.max(1, +p[1] || 1), r = String(p[2] || ''), m = r.match(/(\d+)\s*min/);
    if (m) return s * +m[1];
    if (/sec/.test(r)) return s * 1.25;
    return s * (i < 2 || /barbell|squat|deadlift|bench press|overhead press|pull-up|chin-up|row\b/i.test(p[0]) ? 3.5 : 2.25);
  }
  function est(l) { return l.reduce(function (a, r, i) { return a + rowMin(r, i); }, 0); }
  function budget(k) {
    var lim = 0, ext = 0;
    try { lim = +sessionMinutes516() || 0; } catch (e) { }
    try { ext = window.fuller539 && fuller539.extras ? +fuller539.extras(k) || 0 : 0; } catch (e) { }
    return lim ? lim - ext : 0;
  }

  function strongSquat() {
    var l = lvl();
    return dir() === 'strong' && (l === 'exp' || l === 'adv') && can('Front squat');
  }

  function fix(k, list) {
    if (!Array.isArray(list) || !list.length || !/^(lower|push|pull|posterior|upper)$/.test(k)) return list;
    var out = list.slice(), before = est(out), names = function () { return out.map(nm); };
    var lv = lvl(), exp = lv === 'exp' || lv === 'adv';
    /* barbell overhead press on push days for experienced lifters */
    if (k === 'push' && exp && can('Barbell overhead press') && names().indexOf('Barbell overhead press') < 0) {
      var at = out.findIndex(function (r) { return SHOULDER.test(nm(r)); });
      if (at >= 0) out[at] = ['Barbell overhead press', 3, '6–8'].join('|');
    }
    /* second squat day for strength goals */
    if (k === 'posterior' && strongSquat() && names().indexOf('Front squat') < 0) {
      var rd = out.findIndex(function (r) { return /^(Dumbbell Romanian deadlift|Barbell Romanian deadlift|Good morning)$/.test(nm(r)); });
      var fs = ['Front squat', 3, '4–6'].join('|');
      if (rd >= 0) out[rd] = fs; else out.splice(Math.min(2, out.length), 0, fs);
      out.sort(function (a, b) { var A = /^(Deadlift|Deadlift back-off sets|Front squat)$/.test(nm(a)) ? 0 : 1, B = /^(Deadlift|Deadlift back-off sets|Front squat)$/.test(nm(b)) ? 0 : 1; return A - B; });
    }
    /* moves the day's name promises */
    (NEED[k] || []).forEach(function (q) {
      if (out.some(function (r) { return q[0].test(nm(r)); })) return;
      var n = first(q[1]); if (n) out.push([n, 3, q[2]].join('|'));
    });
    /* stay inside the chosen time */
    var target = budget(k), limit = Math.max(before, target);
    if (target > 0) {
      for (var i = out.length - 1; i >= 0 && est(out) > limit + 3 && out.length > 4; i--) {
        if (!keep(nm(out[i]), k)) out.splice(i, 1);
      }
    }
    return out;
  }

  var _el = exerciseList;
  exerciseList = function (k) {
    var r = _el.apply(this, arguments);
    try { return fix(k, r); } catch (e) { return r; }
  };
  window.exerciseList = exerciseList;

  /* the posterior day's name says when it carries the second squat */
  try {
    var POST = names.posterior;
    Object.defineProperty(names, 'posterior', {
      configurable: true, enumerable: true,
      get: function () { try { return strongSquat() ? 'Deadlift, front squat & glutes' : POST; } catch (e) { return POST; } },
      set: function (v) { POST = v; }
    });
  } catch (e) { }

  /* back-off sets use their main lift's how-to, photo and video */
  [typeof exerciseExamples !== 'undefined' && exerciseExamples, typeof exercisePhotoGuides !== 'undefined' && exercisePhotoGuides, typeof exerciseVideoGuides !== 'undefined' && exerciseVideoGuides].forEach(function (m) {
    if (!m || typeof m.get !== 'function') return;
    var g = m.get.bind(m), h = m.has.bind(m);
    m.get = function (n) { return h(n) ? g(n) : BO.test(n) ? g(base(n)) : undefined; };
    m.has = function (n) { return h(n) || (BO.test(n) && h(base(n))); };
  });

  /* no separate Strength progression entry for back-off sets */
  if (typeof strengthProgress === 'function') {
    var _sp = strengthProgress;
    strengthProgress = function () { var r = _sp.apply(this, arguments); return Array.isArray(r) ? r.filter(function (x) { return !BO.test(x && x.name); }) : r; };
    window.strengthProgress = strengthProgress;
  }

  /* back-off target: about 85% of today's top sets, or of the last session's */
  function top(date, name) { try { return (S.setDetails[date + '|' + name] || []).reduce(function (m, s) { return Math.max(m, +s.load || 0); }, 0); } catch (e) { return 0; } }
  function lastTop(name, before) {
    var best = '', w = 0;
    try { Object.keys(S.setDetails || {}).forEach(function (k) { var i = k.indexOf('|'), d = k.slice(0, i); if (k.slice(i + 1) === name && d < before && d > best) { var t = top(d, name); if (t) { best = d; w = t; } } }); } catch (e) { }
    return w;
  }
  function round5(x) { return Math.max(45, Math.round(x / 5) * 5); }
  /* 7.53.1 Pull-ups. A back-off set is lighter than the sets before it, and nobody can be lighter than their own body. So with no
     weight added last time, the plan has the same number of sets of a move that can be made lighter: assisted pull-ups with about
     15% of your weight as help, else a pulldown or a row. With weight added, back-off sets come off your body and the weight together. */
  var OWN = /^(Pull-up|Chin-up|Neutral-grip pull-up|Parallel bar dip)$/, EASIER = ['Assisted pull-up', 'Lat pulldown', 'Close-grip lat pulldown', 'Band pulldown', 'Chest-supported row', 'Dumbbell row', 'Barbell row', 'Inverted row'];
  function you() { var w = 0; try { w = +latestWeight518(); } catch (e) { } return w > 0 ? w : +S.profile.weight || 170; }
  function setsOn(d, name) { return ((S.setDetails || {})[d + '|' + name] || []).filter(function (s) { return s && +s.reps > 0; }); }
  function lastDay(name, before) { return Object.keys(S.setDetails || {}).reduce(function (b, k) { var i = k.indexOf('|'), d = k.slice(0, i); return k.slice(i + 1) === name && d < before && d > b && setsOn(d, name).length ? d : b; }, ''); }
  function added(name, before) { var d = lastDay(name, before); return d ? top(d, name) : 0; }
  /* a coach who swaps the main lift for a gentler one (the Zen Coach: dumbbell presses, goblet squats) gets back-off sets of that
     lift, not of one that isn't in the workout */
  function follow(rows) {
    return rows.map(function (r, i) {
      if (!i || !BO.test(nm(r)) || rows.some(function (x) { return nm(x) === base(nm(r)); })) return r;
      var up = rows[i - 1], n = nm(up), q = window.liveQuick725; if (BO.test(n) || !/^\d/.test(up.split('|')[2] || '') || (q && !q.needsWeight(n) && !OWN.test(n) && !/dumbbell|kettlebell/i.test(n))) return null;
      return [n + ' back-off sets'].concat(r.split('|').slice(1)).join('|');
    }).filter(Boolean);
  }
  function ownWeight(k, rows0) {
    var rows = follow(rows0);
    var i = rows.findIndex(function (r) { return BO.test(nm(r)) && OWN.test(base(nm(r))); }); if (i < 0) return rows;
    var name = nm(rows[i]), d = today(), swapped = false;
    try { swapped = !!sessionSwaps(S, d, k)[name]; } catch (e) { }
    if (added(base(name), d) >= you() * .1 || setsOn(d, name).length || swapped) return rows; // enough weight to take off (5 lb isn't), or already started today
    var have = rows.map(nm), n = EASIER.filter(function (x) { return have.indexOf(x) < 0 && can(x); })[0], out = rows.slice();
    if (n) out[i] = [n].concat(rows[i].split('|').slice(1)).join('|'); else out.splice(i, 1);
    return out;
  }
  /* the help for assisted pull-ups that follow your own */
  function aid(name) {
    if (!/^Assisted pull-up$/i.test(name) || !livePlan().some(function (r) { return OWN.test(r[0]); })) return 0;
    return Math.max(10, Math.round(you() * .15 / 10) * 10);
  }
  function backoff(name) {
    var main = base(name), d; try { d = today(); } catch (e) { d = new Date().toISOString().slice(0, 10); }
    var t = top(d, main), src = 'today\'s top sets';
    if (OWN.test(main)) {
      if (!setsOn(d, main).length) { t = added(main, d); src = 'your last ' + main.toLowerCase() + ' session'; }
      if (t) return { load: Math.max(0, Math.round(((you() + t) * .85 - you()) / 5) * 5), from: t, src: src, own: true };
      return { load: 0, from: 0, src: src, own: true };
    }
    if (!t) { t = lastTop(main, d); src = 'your last ' + main.toLowerCase() + ' session'; }
    var bar = !window.liveQuick725 || liveQuick725.bar(main); // 7.53.1 only a barbell can't go under 45
    return t ? { load: bar ? round5(t * 0.85) : Math.max(2.5, t < 30 ? Math.round(t * 0.85 / 2.5) * 2.5 : Math.round(t * 0.85 / 5) * 5), from: t, src: src } : null;
  }
  window.liftplan690 = { need: function (k) { return NEED[k] || []; }, fix: fix, backoff: backoff, ownWeight: ownWeight, aid: aid, strongSquat: strongSquat, base: base };
})();
