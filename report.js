/* MyFit 5.60.0 - Progress report.
   Five separate reports the person picks from: Strength, Body, Food, Endurance, Flexibility.
   Built on the phone from what is already logged. Nothing is uploaded. Print or save as PDF, share, email, or download.
   Profile > Progress > "Progress report". Text only, no photos. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function') return;
  var app = document.getElementById('app');
  if (!app) return;
  var NAMES = {"wu_push":"Push day warm-up","wu_pull":"Pull day warm-up","wu_lower":"Quads and calves warm-up","wu_post":"Hamstrings and glutes warm-up","wu_upper":"Upper body warm-up","wu_full":"Full body warm-up","cs_push":"Push day stretch","cs_pull":"Pull day stretch","cs_lower":"Quads and calves stretch","cs_post":"Hamstrings and glutes stretch","cs_upper":"Upper body stretch","cs_full":"Full body stretch","am":"Morning wake-up","cool_full":"Full body cool-down","bed":"Bedtime wind-down","desk":"Desk break","cool_lower":"Legs cool-down","cool_upper":"Upper body cool-down","cool_run":"Post-run cool-down","warm_lift":"Lift warm-up (dynamic)","warm_run":"Pre-run warm-up","yoga_beg":"Yoga for beginners","hips":"Tight hips reset","runner":"Runner legs","back":"Sore back relief (gentle)","shoulders":"Shoulder and neck release","legs":"Legs recovery","neck":"Neck and upper back","full":"Full body stretch","tai":"Tai chi basics","pilates":"Pilates core","foam":"Foam rolling","chair":"Chair flow (low mobility)","balance":"Balance and steadiness","posture":"Posture reset","calm":"Calm and breathe","gentle":"Gentle full body","hamcalf":"Hamstrings and calves","opener":"Chest and shoulders opener","typist":"Wrist and forearm relief","reset":"Sunday reset","sport":"Sports mobility","stress":"Stress release"};

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addD(s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); }
  function diffD(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function nice(s) { try { return new Date(s + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); } catch (e) { return s; } }
  function niceY(s) { try { return new Date(s + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); } catch (e) { return s; } }
  function TD() { try { return today(); } catch (e) { return iso(new Date()); } }
  function R(n, d) { var p = Math.pow(10, d || 0); return Math.round(n * p) / p; }
  function avg(a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : 0; }
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function pct(a, b) { return b ? (a - b) / b * 100 : 0; }
  function sgn(p) { return (p > 0 ? '+' : '') + R(p) + '%'; }
  function cls(p) { return p > 2 ? 'up' : p < -2 ? 'dn' : 'fl'; }
  function num(n) { return Number(n).toLocaleString(); }
  function cfg() { S.report560 = S.report560 || { sel: ['strength', 'body'], days: 90 }; return S.report560; }
  function persist() { try { save(); } catch (e) {} }

  var KINDS = [
    ['strength', 'Strength', 'Heaviest lifts, trend per exercise, muscle groups, most and least used'],
    ['body', 'Body', 'Weight and measurement trends, change per week'],
    ['food', 'Food', 'Calories, protein, water, days on target, favourite foods'],
    ['endurance', 'Endurance', 'Cardio minutes, activities, effort, weekly trend, steps'],
    ['flex', 'Flexibility', 'Stretch days, minutes, routines, streaks, areas worked']
  ];
  var PRESETS = [
    ['Lifter', 'Strength + Body', ['strength', 'body']],
    ['Weight loss', 'Body + Food + Endurance', ['body', 'food', 'endurance']],
    ['Runner or walker', 'Endurance + Flexibility + Body', ['endurance', 'flex', 'body']],
    ['Share with my trainer or doctor', 'Everything', ['strength', 'body', 'food', 'endurance', 'flex']]
  ];

  function range() {
    var c = cfg(), end = TD(), start;
    if (c.days === 0) {
      var all = [];
      Object.keys(S.work || {}).concat(Object.keys(S.setDetails || {})).forEach(function (k) { all.push(k.split('|')[0]); });
      Object.keys(S.meals || {}).forEach(function (k) { all.push(k); });
      (S.measure || []).forEach(function (m) { all.push(m.date); });
      try { (S.activity5324.log || []).forEach(function (l) { all.push(l.date); }); } catch (e) {}
      try { (S.train537.stretch || []).forEach(function (l) { all.push(l.d); }); } catch (e) {}
      all = all.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= end; }).sort();
      start = all[0] || addD(end, -30);
    } else start = addD(end, -c.days + 1);
    return { from: start, to: end, days: Math.max(1, diffD(start, end) + 1) };
  }
  function inR(d, r) { return d >= r.from && d <= r.to; }
  function weeksOf(r) { return Math.max(1, r.days / 7); }

  /* ---------- sparkline ---------- */
  function spark(pts, bad) {
    if (!pts || pts.length < 2) return '';
    var w = 120, h = 30, mx = Math.max.apply(null, pts), mn = Math.min.apply(null, pts), sp = mx - mn || 1;
    var p = pts.map(function (v, i) { return (i * w / (pts.length - 1)).toFixed(0) + ',' + (h - (v - mn) / sp * h + 2).toFixed(0); }).join(' ');
    return '<svg width="' + w + '" height="' + (h + 4) + '" viewBox="0 0 ' + w + ' ' + (h + 4) + '" aria-hidden="true"><polyline fill="none" stroke="' + (bad ? '#b3261e' : '#1f7a3a') + '" stroke-width="2.5" points="' + p + '"/></svg>';
  }
  function buckets(list, n) {   // list of numbers -> n averaged checkpoints
    if (list.length <= n) return list.slice();
    var out = [], size = list.length / n;
    for (var i = 0; i < n; i++) out.push(avg(list.slice(Math.floor(i * size), Math.max(Math.floor(i * size) + 1, Math.floor((i + 1) * size)))));
    return out;
  }
  function trendPct(vals) {
    if (vals.length < 2) return null;
    var k = vals.length >= 4 ? 2 : 1;
    return pct(avg(vals.slice(-k)), avg(vals.slice(0, k)));
  }

  /* ---------- strength ---------- */
  function muscle(name) {
    var n = String(name).toLowerCase();
    if (/calf|calves/.test(n)) return 'Calves';
    if (/plank|dead bug|crunch|bird dog|sit-up|situp|russian|leg raise|\bcore\b|carry|ab wheel/.test(n)) return 'Core';
    if (/hamstring|romanian|deadlift|leg curl|hip hinge|walkout|good morning/.test(n)) return 'Hamstrings';
    if (/hip thrust|glute|bridge|abduction|kickback/.test(n) && !/tricep/.test(n)) return 'Glutes';
    if (/squat|leg press|leg extension|lunge|step-up|step up|knee extension|wall sit/.test(n)) return 'Quads';
    if (/shoulder|lateral raise|front raise|face pull|overhead|arnold|rear delt|upright row/.test(n)) return 'Shoulders';
    if (/curl|tricep|pushdown|skull|dip\b/.test(n)) return 'Arms';
    if (/\brow\b|pulldown|pull-up|pullup|pull up|\blat\b|pullover|straight-arm|chin-up/.test(n)) return 'Back';
    if (/bench|chest|push-up|push up|pushup|fly|pec|floor press|incline|decline/.test(n)) return 'Chest';
    return 'Other';
  }
  function strengthData(r) {
    var hist = [];
    try { hist = workoutHistory(S); } catch (e) {}
    var by = {}, dates = {}, totalSets = 0, volume = 0, weekCount = {};
    hist.forEach(function (h) {
      if (!inR(h.date, r)) return;
      var sets = [];
      try { sets = strengthSets(h); } catch (e) { sets = []; }
      var bodyOnly = false;
      if (!sets.length) {
        var reps = +h.r.reps || 0, nsets = +h.r.sets || 0;
        if (nsets > 0 && reps > 0) { sets = [{ load: 0, reps: reps }]; bodyOnly = true; }
        else if (h.a.length) { sets = h.a.filter(function (a) { return +a.reps > 0; }).map(function (a) { return { load: +a.load || 0, reps: +a.reps, height: +a.height || 0, assist: a.assist, dist: a.dist }; }); bodyOnly = true; }
      }
      if (!sets.length) return;
      var nset = h.a.length ? sets.length : (+h.r.sets || sets.length);
      if (h.a.length === 0 && sets.length === 1) sets = new Array(Math.max(1, nset)).fill(sets[0]);
      var e = by[h.name] = by[h.name] || { name: h.name, sessions: {}, sets: 0, hasLoad: false, box: false, help: false, sled: measure737.kind(h.name) === 'sled' };
      var best = 0, bestSet = sets[0];
      sets.forEach(function (s) {
        var load = +s.load || 0, reps = +s.reps || 0;
        if (load > 0) e.hasLoad = true;
        if (s.height > 0) e.box = true; // 7.37.0 box jumps go by height
        if (s.assist != null) e.help = true; // and assisted machines by the body weight that's left to lift
        var m = s.height > 0 ? s.height : s.assist != null ? measure737.lifted(s) * (1 + Math.min(reps, 15) / 30) : e.sled ? load || 0.1 : load > 0 ? load * (1 + Math.min(reps, 15) / 30) : reps;
        if (m > best) { best = m; bestSet = { load: load, reps: reps, height: +s.height || 0, assist: s.assist, dist: s.dist }; }
        volume += load * reps;
      });
      var cur = e.sessions[h.date];
      if (!cur || best > cur.m) e.sessions[h.date] = { m: best, load: bestSet.load, reps: bestSet.reps, height: +bestSet.height || 0, assist: bestSet.assist, dist: bestSet.dist, date: h.date };
      e.sets += sets.length; totalSets += sets.length; dates[h.date] = 1;
      var wk = Math.floor(diffD(r.from, h.date) / 7); weekCount[wk] = weekCount[wk] || {}; weekCount[wk][h.date] = 1;
    });
    var ex = Object.keys(by).map(function (k) {
      var e = by[k], ss = Object.keys(e.sessions).sort().map(function (d) { return e.sessions[d]; });
      if (e.box) ss = ss.filter(function (s) { return s.height > 0; }); // older jumps were saved without a height
      if (e.help) ss = ss.filter(function (s) { return s.assist != null; });
      var pr = ss.reduce(function (a, s) { return e.help ? (s.assist < a.assist || (s.assist === a.assist && s.reps > a.reps) ? s : a) : e.sled ? (s.load > a.load || (s.load === a.load && s.dist > a.dist) ? s : a) : e.box ? (s.height > a.height || (s.height === a.height && s.reps > a.reps) ? s : a) : (s.load > a.load || (s.load === a.load && s.reps > a.reps)) ? s : a; }, ss[0]);
      var vals = (e.sled && ss.some(function (s) { return s.load > 0; }) ? ss.filter(function (s) { return s.load > 0; }) : ss).map(function (s) { return s.m; }); // from an empty sled, any weight is an endless % gain
      var last = ss[ss.length - 1];
      return { name: k, muscle: muscle(k), n: ss.length, sets: e.sets, hasLoad: e.hasLoad && !e.box && !e.help, box: e.box, help: e.help, sled: e.sled, pr: pr, last: last, vals: vals, change: trendPct(vals) };
    });
    var groups = {};
    ex.forEach(function (e) {
      var g = groups[e.muscle] = groups[e.muscle] || { name: e.muscle, sets: 0, ch: [], ex: [] };
      g.sets += e.sets; g.ex.push(e); if (e.change != null) g.ch.push(e.change);
    });
    var gl = Object.keys(groups).filter(function (k) { return k !== 'Other'; }).map(function (k) {
      var g = groups[k]; g.change = g.ch.length ? avg(g.ch) : null; g.perWeek = g.sets / weeksOf(r); return g;
    });
    var graded = gl.filter(function (g) { return g.change != null; }).sort(function (a, b) { return b.change - a.change; });
    var planned = 0, done = Object.keys(dates).length;
    try {
      var sch = schedule();
      for (var d = r.from; d <= r.to; d = addD(d, 1)) { var t = sch[(new Date(d + 'T12:00:00').getDay() + 6) % 7]; if (t && t !== 'rest' && t !== 'mobility') planned++; }
    } catch (e) {}
    var bestWeek = 0, activeWeeks = 0; Object.keys(weekCount).forEach(function (w) { var c = Object.keys(weekCount[w]).length; if (c > bestWeek) bestWeek = c; activeWeeks++; });
    return { ex: ex, groups: gl, graded: graded, workouts: done, planned: planned, sets: totalSets, volume: Math.round(volume), bestWeek: bestWeek, activeWeeks: activeWeeks, weeks: Math.max(1, Math.ceil(r.days / 7)) };
  }
  function whySlow(g, r) {
    var out = [], flat = g.ex.filter(function (e) { return e.hasLoad && e.n >= 3 && e.change != null && Math.abs(e.change) < 2; });
    var down = g.ex.filter(function (e) { return e.change != null && e.change < -2; });
    if (g.perWeek < 8) out.push('only ' + R(g.perWeek, 1) + ' sets a week (8 to 12 is a common target)');
    if (flat.length) out.push(flat[0].name + ' has stayed at ' + flat[0].last.load + ' lb across ' + flat[0].n + ' sessions');
    if (down.length) out.push(down[0].name + ' dropped ' + R(Math.abs(down[0].change)) + '%');
    return out.length ? out.join('; ') + '. Try one more set, a little more weight, or a deload week if you feel worn down.' : 'Nothing stands out. Keep logging weights and reps.';
  }

  /* ---------- body ---------- */
  function bodyData(r) {
    var rows = (S.measure || []).filter(function (m) { return m && m.date && inR(m.date, r); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var labels = [['Weight', 'lb', 0], ['Waist', 'in', 1], ['Chest', 'in', 2], ['Thigh', 'in', 3], ['Arm', 'in', 4]];
    var series = labels.map(function (l) {
      var pts = rows.filter(function (m) { return m.v && +m.v[l[2]] > 0; }).map(function (m) { return { d: m.date, v: +m.v[l[2]] }; });
      if (!pts.length) return null;
      var first = pts[0], last = pts[pts.length - 1], days = Math.max(1, diffD(first.d, last.d));
      return { name: l[0], unit: l[1], n: pts.length, first: first, last: last, change: last.v - first.v, perWeek: pts.length > 1 ? (last.v - first.v) / days * 7 : null, min: Math.min.apply(null, pts.map(function (p) { return p.v; })), max: Math.max.apply(null, pts.map(function (p) { return p.v; })), vals: buckets(pts.map(function (p) { return p.v; }), 8) };
    }).filter(Boolean);
    var goal = ''; try { goal = goals[S.profile.goal] || ''; } catch (e) {}
    return { series: series, entries: rows.length, goal: goal };
  }

  /* ---------- food ---------- */
  function foodData(r) {
    var days = [], names = {}, tg = null;
    try { tg = targets(); if (!Array.isArray(tg)) tg = null; } catch (e) {}
    Object.keys(S.meals || {}).sort().forEach(function (d) {
      if (!inR(d, r)) return;
      var items = [], mc = 0;
      (S.meals[d] || []).forEach(function (m) {
        if (m.drink5326) return;
        mc++; (m.items || []).forEach(function (it) { items.push(it); var nm = String(it.name || '').trim(); if (nm) { names[nm] = names[nm] || { n: 0, k: 0 }; names[nm].n++; names[nm].k += (+it.k || 0) * (+it.g || 0) / 100; } });
      });
      if (!items.length) return;
      var t = totals(items); days.push({ d: d, k: t[0], p: t[1], c: t[2], f: t[3], meals: mc });
    });
    var water = []; Object.keys(S.hydration || {}).forEach(function (d) { if (inR(d, r) && +S.hydration[d] > 0) water.push(+S.hydration[d]); });
    var wk = [], we = [];
    days.forEach(function (x) { var dow = new Date(x.d + 'T12:00:00').getDay(); (dow === 0 || dow === 6 ? we : wk).push(x.k); });
    var onK = 0, onP = 0;
    if (tg) days.forEach(function (x) { if (tg[0] && Math.abs(x.k - tg[0]) <= tg[0] * 0.1) onK++; if (tg[1] && x.p >= tg[1] * 0.9) onP++; });
    var weekly = {}; days.forEach(function (x) { var w = Math.floor(diffD(r.from, x.d) / 7); (weekly[w] = weekly[w] || []).push(x.k); });
    var wkAvg = Object.keys(weekly).sort(function (a, b) { return a - b; }).map(function (w) { return avg(weekly[w]); });
    var top = Object.keys(names).map(function (k) { return { name: k, n: names[k].n, k: names[k].k }; });
    return { days: days, n: days.length, k: avg(days.map(function (x) { return x.k; })), p: avg(days.map(function (x) { return x.p; })), c: avg(days.map(function (x) { return x.c; })), f: avg(days.map(function (x) { return x.f; })), water: water, waterAvg: avg(water), goalW: (function () { try { return waterGoal(); } catch (e) { return 2000; } })(), tg: tg, onK: onK, onP: onP, wkdays: avg(wk), wkend: avg(we), wkAvg: wkAvg, trend: trendPct(wkAvg), topN: top.slice().sort(function (a, b) { return b.n - a.n; }).slice(0, 5), topK: top.slice().sort(function (a, b) { return b.k - a.k; }).slice(0, 5), meals: avg(days.map(function (x) { return x.meals; })) };
  }

  /* ---------- endurance ---------- */
  function enduranceData(r) {
    var log = []; try { log = (S.activity5324 && S.activity5324.log) || []; } catch (e) {}
    log = log.filter(function (l) { return l && l.date && inR(l.date, r) && +l.minutes > 0; });
    var by = {}, eff = { light: 0, moderate: 0, hard: 0 }, weekly = {};
    log.forEach(function (l) {
      var k = l.name || 'Cardio'; var e = by[k] = by[k] || { name: k, n: 0, min: 0, list: [] };
      e.n++; e.min += +l.minutes; e.list.push(+l.minutes);
      eff[l.effort] = (eff[l.effort] || 0) + (+l.minutes);
      var w = Math.floor(diffD(r.from, l.date) / 7); weekly[w] = (weekly[w] || 0) + (+l.minutes);
    });
    var acts = Object.keys(by).map(function (k) { var e = by[k]; e.avg = e.min / e.n; e.change = trendPct(e.list); return e; });
    var nW = Math.max(1, Math.ceil(r.days / 7)), wv = []; for (var i = 0; i < nW; i++) wv.push(weekly[i] || 0);
    var bestWk = Math.max.apply(null, wv.concat([0]));
    var steps = []; try { Object.keys(S.steps518 || {}).forEach(function (d) { if (inR(d, r) && +S.steps518[d] > 0) steps.push({ d: d, v: +S.steps518[d] }); }); } catch (e) {}
    var total = sum(log.map(function (l) { return +l.minutes; }));
    var dset = {}; log.forEach(function (l) { dset[l.date] = 1; });
    return { log: log, n: log.length, days: Object.keys(dset).length, total: total, avgSession: log.length ? total / log.length : 0, longest: log.reduce(function (a, l) { return +l.minutes > a ? +l.minutes : a; }, 0), acts: acts, eff: eff, wv: wv, perWeek: total / nW, bestWk: bestWk, trend: trendPct(wv.length >= 2 ? wv : []), steps: steps, stepsAvg: avg(steps.map(function (s) { return s.v; })), stepsBest: steps.reduce(function (a, s) { return s.v > (a ? a.v : 0) ? s : a; }, null) };
  }

  /* ---------- flexibility ---------- */
  function area(name) {
    var n = String(name).toLowerCase();
    if (/hip/.test(n)) return 'Hips';
    if (/back|posture|spine|pilates/.test(n)) return 'Back and posture';
    if (/shoulder|neck|chest|upper|wrist|typist|desk|push|pull/.test(n)) return 'Shoulders and upper body';
    if (/leg|ham|calf|calves|runner|quad|lower|sport/.test(n)) return 'Legs';
    if (/calm|breathe|stress|bed|wind-down|balance|tai chi|chair/.test(n)) return 'Calm and balance';
    return 'Full body';
  }
  function flexData(r) {
    var log = []; try { log = (S.train537 && S.train537.stretch) || []; } catch (e) {}
    log = log.filter(function (l) { return l && l.d && inR(l.d, r); });
    var by = {}, ar = {}, dset = {}, weekly = {};
    log.forEach(function (l) {
      var nm = NAMES[l.id] || String(l.id || 'Stretch').replace(/_/g, ' ');
      var e = by[nm] = by[nm] || { name: nm, n: 0, min: 0 }; e.n++; e.min += (+l.m || 0);
      var a = area(nm); ar[a] = (ar[a] || 0) + (+l.m || 0);
      dset[l.d] = 1; var w = Math.floor(diffD(r.from, l.d) / 7); weekly[w] = weekly[w] || {}; weekly[w][l.d] = 1;
    });
    var nW = Math.max(1, Math.ceil(r.days / 7)), wd = []; for (var i = 0; i < nW; i++) wd.push(weekly[i] ? Object.keys(weekly[i]).length : 0);
    var ds = Object.keys(dset).sort(), longest = 0, run = 0, prev = null;
    ds.forEach(function (d) { run = prev && diffD(prev, d) === 1 ? run + 1 : 1; if (run > longest) longest = run; prev = d; });
    var cur = 0, c = TD(); if (!dset[c]) c = addD(c, -1); while (dset[c]) { cur++; c = addD(c, -1); }
    var routines = Object.keys(by).map(function (k) { return by[k]; });
    var areas = Object.keys(ar).map(function (k) { return { name: k, min: ar[k] }; }).sort(function (a, b) { return b.min - a.min; });
    return { n: log.length, days: ds.length, min: sum(log.map(function (l) { return +l.m || 0; })), routines: routines, areas: areas, wd: wd, perWeek: ds.length / nW, trend: trendPct(wd.length >= 2 ? wd : []), longest: longest, cur: cur };
  }

  /* ---------- HTML + text builders ---------- */
  function tbl(head, rows) {
    return '<table><tr>' + head.map(function (h, i) { return '<th' + (i ? ' class="n"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i ? ' class="n"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }
  function none(msg) { return '<p class="s">' + esc(msg) + '</p>'; }

  function buildStrength(r) {
    var d = strengthData(r), h = '<h2>Strength</h2><div class="s">' + nice(r.from) + ' to ' + nice(r.to) + ' · ' + d.workouts + ' workouts · ' + num(d.sets) + ' sets</div>', t = [];
    t.push('STRENGTH (' + nice(r.from) + ' to ' + nice(r.to) + '): ' + d.workouts + ' workouts, ' + d.sets + ' sets');
    if (!d.ex.length) return { html: h + none('No logged sets in this period. Log weights and reps in Workout to fill this page.'), text: t.concat(['  No logged sets.']) };
    var loaded = d.ex.filter(function (e) { return e.hasLoad; }).sort(function (a, b) { return b.pr.load - a.pr.load; });
    var boxes = d.ex.filter(function (e) { return e.box; });
    h += '<h3>Heaviest lifts (personal records)</h3>';
    h += loaded.length ? tbl(['Exercise', 'Best', 'Date'], loaded.slice(0, 12).map(function (e) { return [esc(e.name), e.pr.load + ' lb × ' + measure737.count(e.pr), nice(e.pr.date)]; })) : none('No weights logged yet.');
    var aided = d.ex.filter(function (e) { return e.help; });
    if (aided.length) { h += '<h3>Least help on assisted moves</h3>' + tbl(['Exercise', 'Best', 'Date'], aided.map(function (e) { return [esc(e.name), measure737.line(e.pr), nice(e.pr.date)]; })); t.push('Least help on assisted moves:'); aided.forEach(function (e) { t.push('  ' + e.name + ': ' + measure737.amount(e.pr) + ' x ' + e.pr.reps + ' (' + nice(e.pr.date) + ')'); }); }
    if (boxes.length) { h += '<h3>Highest box jumps</h3>' + tbl(['Exercise', 'Best', 'Date'], boxes.map(function (e) { return [esc(e.name), e.pr.height + ' in × ' + e.pr.reps, nice(e.pr.date)]; })); t.push('Highest box jumps:'); boxes.forEach(function (e) { t.push('  ' + e.name + ': ' + e.pr.height + ' in box x ' + e.pr.reps + ' (' + nice(e.pr.date) + ')'); }); }
    t.push('Heaviest lifts:'); loaded.slice(0, 8).forEach(function (e) { t.push('  ' + e.name + ': ' + e.pr.load + ' lb x ' + measure737.count(e.pr) + ' (' + nice(e.pr.date) + ')'); });
    var tr = d.ex.filter(function (e) { return e.change != null; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 12);
    h += '<h3>Trend per exercise</h3><div class="s">Estimated one-rep max (reps for bodyweight moves, height for box jumps, weight for sleds, and body weight minus the help for assisted moves). Change from your first to your latest sessions.</div>';
    if (tr.length) {
      h += '<table>' + tr.map(function (e) { return '<tr><td>' + esc(e.name) + '<div class="s">' + e.n + ' sessions · ' + (e.help ? 'now ' + (e.last.assist > 0 ? e.last.assist + ' lb of help' : 'no help') : e.sled ? 'now ' + (e.last.load ? e.last.load + ' lb' : 'an empty sled') : e.hasLoad ? 'now ' + R(e.vals[e.vals.length - 1]) + ' lb est. 1RM' : e.box ? 'now a ' + R(e.vals[e.vals.length - 1]) + ' in box' : 'now ' + R(e.vals[e.vals.length - 1]) + ' reps') + '</div></td><td>' + spark(buckets(e.vals, 6), e.change < -2) + '</td><td class="n ' + cls(e.change) + '">' + sgn(e.change) + '</td></tr>'; }).join('') + '</table>';
      t.push('Trends:'); tr.slice(0, 8).forEach(function (e) { t.push('  ' + e.name + ': ' + sgn(e.change) + ' over ' + e.n + ' sessions'); });
    } else h += none('Needs at least 2 sessions of an exercise to show a trend.');
    h += '</div><div class="pg"><h2>Muscle groups</h2>';
    if (d.graded.length) {
      var mx = Math.max.apply(null, d.graded.map(function (g) { return Math.abs(g.change); }).concat([1]));
      h += '<div class="s">Average change in estimated strength, fastest to slowest</div>' + d.graded.map(function (g) { return '<div class="mg"><b>' + esc(g.name) + '</b><div class="bar2"><i style="width:' + Math.max(3, Math.abs(g.change) / mx * 100) + '%;background:' + (g.change < -2 ? '#b3261e' : '#1f7a3a') + '"></i></div><em class="' + cls(g.change) + '">' + sgn(g.change) + '</em></div>'; }).join('');
      var fast = d.graded.slice(0, 2).map(function (g) { return g.name; }), slow = d.graded.length > 2 ? d.graded.slice(-2).reverse().map(function (g) { return g.name; }) : [];
      h += '<p><b>Fastest:</b> ' + esc(fast.join(' and ')) + '.' + (slow.length ? ' <b>Slowest:</b> ' + esc(slow.join(' and ')) + '.' : '') + '</p>';
      t.push('Muscle groups, fastest to slowest: ' + d.graded.map(function (g) { return g.name + ' ' + sgn(g.change); }).join(', '));
      if (slow.length) {
        h += '<h3>Why it may be slow</h3>' + d.graded.slice(-2).reverse().map(function (g) { return '<p><b>' + esc(g.name) + ':</b> ' + esc(whySlow(g, r)) + '</p>'; }).join('');
        d.graded.slice(-2).reverse().forEach(function (g) { t.push('  ' + g.name + ': ' + whySlow(g, r)); });
      }
    } else h += none('Needs at least 2 sessions of an exercise to compare muscle groups.');
    var tot = sum(d.groups.map(function (g) { return g.sets; }));
    h += '<h3>Sets per week by muscle</h3>' + tbl(['Muscle', 'Sets/wk', 'Share'], d.groups.sort(function (a, b) { return b.sets - a.sets; }).map(function (g) { return [esc(g.name), R(g.perWeek, 1), tot ? R(g.sets / tot * 100) + '%' : '']; }));
    h += '</div><div class="pg"><h2>Exercise use</h2>';
    var most = d.ex.slice().sort(function (a, b) { return b.n - a.n || b.sets - a.sets; }), least = d.ex.slice().sort(function (a, b) { return a.n - b.n || a.last.date.localeCompare(b.last.date); });
    h += '<h3>Most used</h3>' + tbl(['Exercise', 'Times', 'Sets'], most.slice(0, 5).map(function (e) { return [esc(e.name), e.n, e.sets]; }));
    h += '<h3>Least used</h3>' + tbl(['Exercise', 'Times', 'Last done'], least.slice(0, 5).map(function (e) { return [esc(e.name), e.n, nice(e.last.date)]; }));
    t.push('Most used: ' + most.slice(0, 3).map(function (e) { return e.name + ' (' + e.n + ')'; }).join(', '));
    t.push('Least used: ' + least.slice(0, 3).map(function (e) { return e.name + ' (' + e.n + ')'; }).join(', '));
    h += '<h3>Consistency</h3>' + tbl(['', ''], [['Workouts done' + (d.planned ? ' / planned' : ''), d.workouts + (d.planned ? ' / ' + d.planned : '')], ['Best week', d.bestWeek + ' workouts'], ['Active weeks', d.activeWeeks + ' of ' + d.weeks], ['Total volume', num(d.volume) + ' lb']]);
    t.push('Consistency: ' + d.workouts + (d.planned ? ' of ' + d.planned + ' planned' : '') + ' workouts, best week ' + d.bestWeek + ', volume ' + num(d.volume) + ' lb');
    return { html: h, text: t };
  }
  function buildBody(r) {
    var d = bodyData(r), h = '<h2>Body</h2><div class="s">' + nice(r.from) + ' to ' + nice(r.to) + ' · ' + d.entries + ' check-ins' + (d.goal ? ' · Goal: ' + esc(d.goal) : '') + '</div>', t = ['BODY (' + nice(r.from) + ' to ' + nice(r.to) + '): ' + d.entries + ' check-ins'];
    if (!d.series.length) return { html: h + none('No weight or measurements saved in this period. Add them in Front Desk > My progress.'), text: t.concat(['  No entries.']) };
    h += '<table>' + d.series.map(function (s) {
      t.push('  ' + s.name + ': ' + s.first.v + ' to ' + s.last.v + ' ' + s.unit + ' (' + (s.change > 0 ? '+' : '') + R(s.change, 1) + ')');
      return '<tr><td>' + esc(s.name) + '<div class="s">' + s.n + ' entries' + (s.perWeek != null ? ' · ' + (s.perWeek > 0 ? '+' : '') + R(s.perWeek, 2) + '/wk' : '') + '</div></td><td>' + spark(s.vals) + '</td><td class="n" style="white-space:nowrap"><b>' + s.last.v + ' ' + s.unit + '</b><div class="s">' + (s.change > 0 ? '+' : '') + R(s.change, 1) + '</div></td></tr>';
    }).join('') + '</table>';
    return { html: h, text: t };
  }
  function buildFood(r) {
    var d = foodData(r), h = '<h2>Food</h2><div class="s">' + nice(r.from) + ' to ' + nice(r.to) + ' · ' + d.n + ' days logged of ' + r.days + '</div>', t = ['FOOD (' + nice(r.from) + ' to ' + nice(r.to) + '): ' + d.n + ' of ' + r.days + ' days logged'];
    if (!d.n) return { html: h + none('No meals logged in this period.'), text: t.concat(['  No meals logged.']) };
    var tg = d.tg, rows = [['Calories', R(d.k) + ' kcal', tg ? 'target ' + R(tg[0]) : ''], ['Protein', R(d.p) + ' g', tg ? 'target ' + R(tg[1]) : ''], ['Carbs', R(d.c) + ' g', tg && tg[2] ? 'target ' + R(tg[2]) : ''], ['Fat', R(d.f) + ' g', tg && tg[3] ? 'target ' + R(tg[3]) : '']];
    h += '<h3>Daily average (days logged)</h3>' + tbl(['', 'Average', ''], rows);
    t.push('Daily average: ' + R(d.k) + ' kcal, ' + R(d.p) + ' g protein, ' + R(d.c) + ' g carbs, ' + R(d.f) + ' g fat');
    if (tg) { h += '<h3>On target</h3>' + tbl(['', 'Days'], [['Calories within 10% of target', d.onK + ' of ' + d.n], ['Protein at 90% or more of target', d.onP + ' of ' + d.n]]); t.push('Days on calorie target: ' + d.onK + ' of ' + d.n + '; protein target: ' + d.onP + ' of ' + d.n); }
    if (d.wkAvg.length > 1) h += '<h3>Weekly calories</h3><div class="s">Average per day, week by week</div><table><tr><td>' + spark(buckets(d.wkAvg, 10)) + '</td><td class="n">' + (d.trend == null ? '' : sgn(d.trend)) + '</td></tr></table>';
    if (d.wkdays && d.wkend) h += '<p>Weekdays average ' + R(d.wkdays) + ' kcal. Weekends average ' + R(d.wkend) + ' kcal' + (d.wkend > d.wkdays * 1.1 ? ' (higher)' : '') + '.</p>';
    if (d.water.length) { h += '<h3>Water</h3><p>Average ' + R(d.waterAvg / 1000, 1) + ' L on ' + d.water.length + ' days logged (goal ' + R(d.goalW / 1000, 1) + ' L).</p>'; t.push('Water: ' + R(d.waterAvg / 1000, 1) + ' L average (goal ' + R(d.goalW / 1000, 1) + ' L)'); }
    h += '<h3>Foods you log most</h3>' + tbl(['Food', 'Times'], d.topN.map(function (x) { return [esc(x.name), x.n]; }));
    h += '<h3>Biggest calorie sources</h3>' + tbl(['Food', 'Total kcal'], d.topK.map(function (x) { return [esc(x.name), num(R(x.k))]; }));
    t.push('Most logged: ' + d.topN.slice(0, 3).map(function (x) { return x.name + ' (' + x.n + ')'; }).join(', '));
    return { html: h, text: t };
  }
  function buildEndurance(r) {
    var d = enduranceData(r), h = '<h2>Endurance</h2><div class="s">' + nice(r.from) + ' to ' + nice(r.to) + ' · ' + d.n + ' sessions</div>', t = ['ENDURANCE (' + nice(r.from) + ' to ' + nice(r.to) + '): ' + d.n + ' sessions'];
    if (!d.n && !d.steps.length) return { html: h + none('No cardio logged in this period. Use Cardio ideas or Log activity to fill this page.'), text: t.concat(['  No cardio logged.']) };
    h += tbl(['', ''], [['Total time', num(d.total) + ' min (' + R(d.total / 60, 1) + ' h)'], ['Active days', d.days], ['Average per week', R(d.perWeek) + ' min'], ['Average session', R(d.avgSession) + ' min'], ['Longest session', d.longest + ' min'], ['Best week', d.bestWk + ' min']]);
    t.push('Total ' + d.total + ' min, ' + R(d.perWeek) + ' min/week, longest ' + d.longest + ' min, best week ' + d.bestWk + ' min');
    if (d.wv.length > 1) h += '<h3>Weekly minutes</h3><table><tr><td>' + spark(buckets(d.wv, 12), d.trend != null && d.trend < -2) + '</td><td class="n ' + (d.trend == null ? '' : cls(d.trend)) + '">' + (d.trend == null ? '' : sgn(d.trend)) + '</td></tr></table>';
    if (d.acts.length) {
      var s = d.acts.slice().sort(function (a, b) { return b.min - a.min; });
      h += '<h3>By activity</h3><table><tr><th>Activity</th><th class="n">Sessions</th><th class="n">Minutes</th><th class="n">Trend</th></tr>' + s.map(function (a) { return '<tr><td>' + esc(a.name) + '</td><td class="n">' + a.n + '</td><td class="n">' + a.min + '</td><td class="n ' + (a.change == null ? '' : cls(a.change)) + '">' + (a.change == null ? '—' : sgn(a.change)) + '</td></tr>'; }).join('') + '</table><div class="s">Trend = session length, first compared with latest.</div>';
      var l = d.acts.slice().sort(function (a, b) { return a.n - b.n; });
      h += '<p><b>Most used:</b> ' + esc(s[0].name) + ' (' + s[0].n + '). <b>Least used:</b> ' + esc(l[0].name) + ' (' + l[0].n + ').</p>';
      t.push('Most used: ' + s[0].name + ' (' + s[0].n + '); least used: ' + l[0].name + ' (' + l[0].n + ')');
    }
    var te = d.eff.light + d.eff.moderate + d.eff.hard;
    if (te) h += '<h3>Effort mix</h3>' + tbl(['Effort', 'Minutes', 'Share'], [['Easy', d.eff.light, R(d.eff.light / te * 100) + '%'], ['Steady', d.eff.moderate, R(d.eff.moderate / te * 100) + '%'], ['Hard', d.eff.hard, R(d.eff.hard / te * 100) + '%']]);
    if (d.steps.length) { h += '<h3>Steps</h3><p>Average ' + num(R(d.stepsAvg)) + ' a day over ' + d.steps.length + ' days logged. Best day ' + num(d.stepsBest.v) + ' (' + nice(d.stepsBest.d) + ').</p>'; t.push('Steps: ' + num(R(d.stepsAvg)) + ' average, best ' + num(d.stepsBest.v)); }
    return { html: h, text: t };
  }
  function buildFlex(r) {
    var d = flexData(r), h = '<h2>Flexibility</h2><div class="s">' + nice(r.from) + ' to ' + nice(r.to) + ' · ' + d.n + ' stretch sessions</div>', t = ['FLEXIBILITY (' + nice(r.from) + ' to ' + nice(r.to) + '): ' + d.n + ' sessions'];
    if (!d.n) return { html: h + none('No stretching logged in this period. Finish a stretch routine in Workout to fill this page.'), text: t.concat(['  No stretching logged.']) };
    h += tbl(['', ''], [['Stretch days', d.days + ' of ' + r.days], ['Total time', d.min + ' min'], ['Days per week', R(d.perWeek, 1)], ['Current streak', d.cur + ' day' + (d.cur === 1 ? '' : 's')], ['Longest streak', d.longest + ' day' + (d.longest === 1 ? '' : 's')]]);
    t.push(d.days + ' stretch days, ' + d.min + ' min, ' + R(d.perWeek, 1) + ' days/week, longest streak ' + d.longest);
    if (d.wd.length > 1) h += '<h3>Stretch days per week</h3><table><tr><td>' + spark(buckets(d.wd, 12), d.trend != null && d.trend < -2) + '</td><td class="n ' + (d.trend == null ? '' : cls(d.trend)) + '">' + (d.trend == null ? '' : sgn(d.trend)) + '</td></tr></table>';
    var s = d.routines.slice().sort(function (a, b) { return b.n - a.n; });
    h += '<h3>Routines you use</h3>' + tbl(['Routine', 'Times', 'Minutes'], s.slice(0, 8).map(function (x) { return [esc(x.name), x.n, x.min]; }));
    t.push('Most used: ' + s.slice(0, 3).map(function (x) { return x.name + ' (' + x.n + ')'; }).join(', '));
    if (s.length > 1) { var l = s.slice().reverse(); h += '<p><b>Least used:</b> ' + esc(l[0].name) + ' (' + l[0].n + ').</p>'; }
    var tm = sum(d.areas.map(function (a) { return a.min; })) || 1;
    h += '<h3>Areas worked</h3>' + d.areas.map(function (a) { return '<div class="mg"><b style="width:120px">' + esc(a.name) + '</b><div class="bar2"><i style="width:' + Math.max(3, a.min / tm * 100) + '%"></i></div><em>' + a.min + ' min</em></div>'; }).join('');
    var all = ['Hips', 'Back and posture', 'Shoulders and upper body', 'Legs'], worked = {}; d.areas.forEach(function (a) { worked[a.name] = 1; });
    var miss = all.filter(function (a) { return !worked[a]; });
    if (miss.length) h += '<p><b>Not worked yet:</b> ' + esc(miss.join(', ')) + '.</p>';
    t.push('Areas: ' + d.areas.map(function (a) { return a.name + ' ' + a.min + ' min'; }).join(', ') + (miss.length ? '. Not worked: ' + miss.join(', ') : ''));
    return { html: h, text: t };
  }
  var BUILD = { strength: buildStrength, body: buildBody, food: buildFood, endurance: buildEndurance, flex: buildFlex };

  function who() { try { return (S.profile && S.profile.name) || ''; } catch (e) { return ''; } }
  function make() {
    var c = cfg(), r = range(), parts = c.sel.filter(function (k) { return BUILD[k]; }).map(function (k) { return BUILD[k](r); });
    var head = '<h1>Rep Your World progress report</h1><div class="s">' + (who() ? esc(who()) + ' · ' : '') + niceY(r.from) + ' to ' + niceY(r.to) + '</div>';
    var html = head + parts.map(function (p) { return '<div class="pg">' + p.html + '</div>'; }).join('') + '<p class="s foot">Generated on your phone from what you logged. Estimates are only as good as the logging. Not medical advice.</p>';
    var text = 'Rep Your World progress report' + (who() ? ' for ' + who() : '') + '\n' + niceY(r.from) + ' to ' + niceY(r.to) + '\n\n' + parts.map(function (p) { return p.text.join('\n'); }).join('\n\n') + '\n\nGenerated by Rep Your World on my phone.';
    return { html: html, text: text, r: r };
  }

  /* ---------- styles ---------- */
  var PAPER = '.rp560{font:16px/1.4 system-ui,sans-serif;color:#111}.rp560 h1{margin:0;font-size:24px}.rp560 h2{margin:0 0 2px;font-size:22px}.rp560 h3{margin:16px 0 4px;font-size:18px;border-bottom:2px solid #222;padding-bottom:3px}.rp560 table{width:100%;border-collapse:collapse}.rp560 td,.rp560 th{padding:6px 0;border-bottom:1px solid #ddd;text-align:left;font-size:15px;vertical-align:middle}.rp560 th{font-size:13px;color:#444}.rp560 td.n,.rp560 th.n{text-align:right}.rp560 .s{color:#444;font-size:14px}.rp560 .up{color:#0a6a28;font-weight:700}.rp560 .dn{color:#b3261e;font-weight:700}.rp560 .fl{color:#555;font-weight:700}.rp560 .bar2{height:14px;background:#e3e3e3;border-radius:7px;overflow:hidden;flex:1}.rp560 .bar2 i{display:block;height:100%;background:var(--k-1f7a3a,#1f7a3a)}.rp560 .mg{display:flex;align-items:center;gap:8px;margin:7px 0;font-size:15px}.rp560 .mg b{width:92px}.rp560 .mg em{width:64px;text-align:right;font-style:normal;font-weight:700}.rp560 .pg{margin-top:20px;padding-top:6px;border-top:3px solid var(--k-222222,#222);page-break-before:always}.rp560 .pg:first-of-type{page-break-before:auto}.rp560 p{margin:8px 0}.rp560 .foot{margin-top:20px}';
  var css = '' + PAPER +
    '#ov560{position:fixed;inset:0;z-index:2000;background:var(--k-101714,#101714);color:var(--k-e8f0ea,#e8f0ea);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 16px 60px;font-size:17px}' +
    '#ov560 h1.t{margin:0 0 4px;font-size:30px;color:var(--k-a5ef91,#a5ef91)}#ov560 .sub{color:var(--k-cfdcd3,#cfdcd3);font-size:15px;letter-spacing:.06em;margin-bottom:10px}' +
    '#ov560 .card{background:var(--k-1a251f,#1a251f);border:1px solid var(--k-3a5545,#3a5545);border-radius:16px;padding:14px;margin:12px 0}' +
    '#ov560 .ck{display:flex;gap:12px;align-items:center;padding:12px 0;border-top:1px solid var(--k-2a3a31,#2a3a31);cursor:pointer;min-height:48px}#ov560 .ck:first-of-type{border-top:0}' +
    '#ov560 .bx{width:28px;height:28px;border-radius:8px;border:2px solid var(--k-7d9a88,#7d9a88);flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--k-142019,#142019)}#ov560 .bx.on{background:var(--k-a5ef91,#a5ef91);border-color:var(--k-a5ef91,#a5ef91)}' +
    '#ov560 .ck b{display:block;font-size:18px;color:var(--k-ffffff,#fff)}#ov560 .ck span.d{color:var(--k-cfdcd3,#cfdcd3);font-size:15px}' +
    '#ov560 button{font:inherit;font-weight:700;min-height:48px;border-radius:12px;border:0;padding:10px 16px;background:var(--k-2a3a31,#2a3a31);color:var(--k-ffffff,#fff);cursor:pointer}#ov560 button.go{background:var(--k-a5ef91,#a5ef91);color:var(--k-142019,#142019)}' +
    '#ov560 .row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}#ov560 .row>button{flex:1;min-width:130px}' +
    '#ov560 button.on{background:var(--k-a5ef91,#a5ef91);color:var(--k-142019,#142019)}#ov560 .paper{background:var(--k-ffffff,#fff);border-radius:12px;padding:16px;margin:12px 0;overflow:hidden}' +
    '#ov560 .note{color:var(--k-cfdcd3,#cfdcd3);font-size:15px}.rb560{width:100%;text-align:left}' +
    '@media print{body>*:not(#ov560){display:none!important}#ov560{position:static;background:var(--k-ffffff,#fff);color:var(--k-111111,#111);overflow:visible;padding:0}#ov560 .noprint{display:none!important}#ov560 .paper{padding:0;margin:0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- screens ---------- */
  var ov = null, view = 'pick', built = null;
  function close() { if (ov) { ov.remove(); ov = null; } document.body.style.overflow = ''; }
  function open() { view = 'pick'; if (!ov) { ov = document.createElement('div'); ov.id = 'ov560'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov); } document.body.style.overflow = 'hidden'; draw(); ov.scrollTop = 0; }
  function draw() { if (!ov) return; if (view === 'pick') drawPick(); else drawPreview(); }
  function sameSel(a, b) { return a.length === b.length && a.every(function (x) { return b.indexOf(x) >= 0; }); }
  function drawPick() {
    var c = cfg();
    ov.innerHTML = '<div class="noprint"><button onclick="report560.close()" aria-label="Close" style="float:right;min-width:48px">✕</button><h1 class="t">Progress report</h1><div class="sub">PICK WHAT YOU WANT TO SEE</div></div>' +
      '<div class="card noprint"><div class="note">Presets only tick the boxes for you. You can change them.</div><div class="row">' + PRESETS.map(function (p, i) { return '<button class="' + (sameSel(c.sel, p[2]) ? 'on' : '') + '" onclick="report560.preset(' + i + ')">' + esc(p[0]) + '<div class="note" style="color:inherit;font-weight:400;font-size:14px">' + esc(p[1]) + '</div></button>'; }).join('') + '</div></div>' +
      '<div class="card noprint">' + KINDS.map(function (k) { var on = c.sel.indexOf(k[0]) >= 0; return '<div class="ck" role="checkbox" aria-checked="' + on + '" tabindex="0" onclick="report560.tick(\'' + k[0] + '\')" onkeydown="if(event.key===\' \'||event.key===\'Enter\'){event.preventDefault();report560.tick(\'' + k[0] + '\')}"><span class="bx ' + (on ? 'on' : '') + '">' + (on ? '✓' : '') + '</span><div><b>' + esc(k[1]) + '</b><span class="d">' + esc(k[2]) + '</span></div></div>'; }).join('') + '</div>' +
      '<div class="card noprint"><b>Period</b><div class="row">' + [[30, '30 days'], [90, '3 months'], [365, '1 year'], [0, 'All time']].map(function (p) { return '<button class="' + (c.days === p[0] ? 'on' : '') + '" onclick="report560.days(' + p[0] + ')">' + p[1] + '</button>'; }).join('') + '</div><div class="note">Photos are never included in a report. They stay private on your phone.</div></div>' +
      '<div class="row noprint"><button class="go" ' + (c.sel.length ? '' : 'disabled style="opacity:.5"') + ' onclick="report560.preview()">Preview report</button></div>';
  }
  function drawPreview() {
    built = make();
    ov.innerHTML = '<div class="noprint"><button onclick="report560.close()" aria-label="Close" style="float:right;min-width:48px">✕</button><h1 class="t">Your report</h1><div class="sub">' + esc(niceY(built.r.from).toUpperCase()) + ' TO ' + esc(niceY(built.r.to).toUpperCase()) + '</div></div>' +
      '<div class="row noprint"><button onclick="report560.back()">‹ Change reports</button></div>' +
      '<div class="paper"><div class="rp560" id="rp560">' + built.html + '</div></div>' +
      '<div class="row noprint"><button class="go" onclick="report560.print()">Print or save PDF</button><button onclick="report560.share()">Share</button></div>' +
      '<div class="row noprint"><button onclick="report560.email()">Email summary</button><button onclick="report560.download()">Download file</button></div>' +
      '<div class="note noprint">Share opens your phone\'s share sheet (Gmail, Drive, Messages). Nothing is sent until you choose where. To save a PDF, pick "Save as PDF" in the print window.</div>';
  }
  function fileHTML() {
    return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rep Your World progress report</title><style>body{margin:0;padding:16px;background:var(--k-ffffff,#fff)}' + PAPER + '</style><body><div class="rp560">' + built.html + '</div></html>';
  }
  window.report560 = {
    open: open, close: close,
    tick: function (k) { var c = cfg(), i = c.sel.indexOf(k); if (i >= 0) c.sel.splice(i, 1); else c.sel.push(k); c.sel = KINDS.map(function (x) { return x[0]; }).filter(function (x) { return c.sel.indexOf(x) >= 0; }); persist(); draw(); },
    preset: function (i) { cfg().sel = PRESETS[i][2].slice(); persist(); draw(); },
    days: function (n) { cfg().days = n; persist(); draw(); },
    preview: function () { if (!cfg().sel.length) return; view = 'view'; draw(); ov.scrollTop = 0; },
    back: function () { view = 'pick'; draw(); ov.scrollTop = 0; },
    print: function () { try { window.print(); } catch (e) {} },
    share: function () {
      var f; try { f = new File([fileHTML()], 'Rep-Your-World-progress-report.html', { type: 'text/html' }); } catch (e) { f = null; }
      if (navigator.share) {
        var data = f && navigator.canShare && navigator.canShare({ files: [f] }) ? { files: [f], title: 'Rep Your World progress report' } : { title: 'Rep Your World progress report', text: built.text };
        navigator.share(data).catch(function () {});
      } else report560.email();
    },
    email: function () {
      var body = built.text; if (body.length > 1800) body = body.slice(0, 1800) + '\n...(shortened, use Share or Download for the full report)';
      location.href = 'mailto:?subject=' + encodeURIComponent('My Rep Your World progress report') + '&body=' + encodeURIComponent(body);
    },
    download: function () {
      var a = document.createElement('a'), u = URL.createObjectURL(new Blob([fileHTML()], { type: 'text/html' }));
      a.href = u; a.download = 'Rep-Your-World-progress-report.html'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 500);
    },
    data: function () { var r = range(); return { r: r, strength: strengthData(r), body: bodyData(r), food: foodData(r), endurance: enduranceData(r), flex: flexData(r), make: make }; }
  };

  /* ---------- entry in Profile > Progress ---------- */
  function inject() {
    if (typeof tab === 'undefined' || tab !== 'Profile' || app.querySelector('.entry560')) return;
    var gh = [].slice.call(app.querySelectorAll('.gh538')).filter(function (n) { return /^PROGRESS$/i.test((n.textContent || '').trim()); })[0];
    var row = document.createElement('div'); row.className = 'entry560';
    row.innerHTML = '<button type="button" class="alt" style="width:100%;text-align:left;min-height:56px;font-size:17px;font-weight:700;margin:8px 0">📄 Progress report<br><span style="font-weight:400;font-size:15px;color:var(--k-cfdcd3,#cfdcd3)">Print, save as PDF, share or email</span></button>';
    row.firstChild.onclick = open;
    if (gh && gh.nextElementSibling) gh.nextElementSibling.after(row);
    else if (gh) gh.after(row);
    else app.appendChild(row);
  }
  var tm = null;
  new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { try { inject(); } catch (e) { if (window.console) console.warn('report560', e); } }, 120); }).observe(app, { childList: true });
  setTimeout(function () { try { inject(); } catch (e) {} }, 400);
})();
