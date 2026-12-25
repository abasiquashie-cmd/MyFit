/* MyFit 7.8.0 The coach grows with you (part 2): the plan adapts to what you log.
   1. Stalled lifts: a main lift with no new best in 3 weeks (3+ sessions) gets your coach's fix:
      a variation for 4 weeks (The Beast, The Personal Trainer, The Cheerleader), a lighter week (The Athlete),
      one set fewer for 2 weeks (The Scientist), lighter weight and more reps (The Zen Coach), or a reset
      on the same lift (The Drill Sergeant).
   2. Sets follow how sessions go: every set done and rated easy for 3 weeks adds a set; sets often left
      undone or rated near-maximal takes one away. Reviewed every 2 weeks per exercise.
   3. Swaps you make 3 times become part of your plan (you can change them back).
   4. A training day missed 3 of the last 4 weeks: the coach offers to move it or train a day fewer.
   Decisions are reviewed once a day and saved (S.adapt780); each day's list only applies them, and every
   change is explained on the Workout tab and the plan page. Self-planned workouts are never touched. */
(function () {
  'use strict';
  if (window.adapt780 || typeof exerciseList !== 'function') return;
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LIFT = /^(push|pull|lower|upper|full|posterior)$/;
  var COMPOUND = /squat|deadlift|bench|press|\brow\b|pull-?up|chin-?up|hip thrust|leg press|dips?\b/i;
  var ISO = /curl|raise|extension|\bfly\b|kickback|pushdown|face pull|calf|shrug|crunch|pull-?apart/i;
  var POWER = /jump|slam|swing|clean|snatch|sled|thruster|burpee/i;
  var DN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  function T() { return safe(function () { return today(); }, new Date().toISOString().slice(0, 10)); }
  function add(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dd(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function dow(k) { return (new Date(k + 'T12:00:00').getDay() + 6) % 7; }
  function st() { return safe(function () { return coachMethod730.style(); }, 4); }
  function A() { S.adapt780 = S.adapt780 || { stall: {}, vol: {}, prefer: {}, noPrefer: {}, move: {}, keepSkip: {} }; return S.adapt780; }
  function self() { return safe(function () { return !!(S.self543 && S.self543.wk === 1); }, false); }
  function e1(s) { var l = +s.load, r = +s.reps; return l > 0 && r > 0 && r <= 20 ? l * (1 + r / 30) : 0; } // only compared with the same lift
  function short(n) { return String(n).replace(/^Barbell /, '').toLowerCase(); }
  function fmt(k) { return new Date(k + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }

  /* ---------- logged sessions, by exercise ---------- */
  function byName() {
    var out = {};
    safe(function () { return workoutHistory(S); }, []).forEach(function (e) {
      var sets = (e.a || []).filter(function (s) { return +s.reps > 0; });
      if (!sets.length || e.date > T()) return;
      (out[e.name] = out[e.name] || []).push({ date: e.date, sets: sets });
    });
    Object.keys(out).forEach(function (n) { out[n].sort(function (a, b) { return a.date < b.date ? -1 : 1; }); });
    return out;
  }
  function bestOf(list) { var b = 0; list.forEach(function (x) { x.sets.forEach(function (s) { b = Math.max(b, e1(s)); }); }); return b; }

  /* the coach's plan before this layer: raw lists for every lift day this week */
  var base = exerciseList;
  function planRows() {
    var days = safe(function () { return schedule(); }, []), seen = {}, out = [];
    days.forEach(function (k) { if (!LIFT.test(k) || seen[k]) return; seen[k] = 1; safe(function () { return base(k); }, []).forEach(function (r, i) { out.push({ k: k, i: i, p: String(r).split('|') }); }); });
    return out;
  }

  /* ---------- 1. stalls ---------- */
  var VAR = {
    'Barbell back squat': ['Hack squat', 'Front squat', 'Leg press'], 'Front squat': ['Barbell back squat', 'Hack squat'], 'Hack squat': ['Barbell back squat', 'Leg press'],
    'Leg press': ['Hack squat', 'Barbell back squat'], 'Barbell bench press': ['Incline barbell press', 'Dumbbell bench press'], 'Incline barbell press': ['Barbell bench press', 'Incline dumbbell press'],
    'Dumbbell bench press': ['Incline dumbbell press', 'Barbell bench press'], 'Machine chest press': ['Dumbbell bench press', 'Incline dumbbell press'],
    'Deadlift': ['Trap bar deadlift', 'Barbell Romanian deadlift'], 'Trap bar deadlift': ['Deadlift', 'Barbell Romanian deadlift'], 'Barbell Romanian deadlift': ['Dumbbell Romanian deadlift', 'Trap bar deadlift'],
    'Barbell overhead press': ['Dumbbell shoulder press', 'Seated shoulder press'], 'Dumbbell shoulder press': ['Arnold press', 'Barbell overhead press'],
    'Pull-up': ['Chin-up', 'Neutral-grip pull-up', 'Lat pulldown'], 'Chin-up': ['Pull-up', 'Lat pulldown'], 'Lat pulldown': ['Close-grip lat pulldown', 'Pull-up'],
    'Barbell row': ['Pendlay row', 'Chest-supported row'], 'Pendlay row': ['Barbell row', 'Chest-supported row'], 'T-bar row': ['Chest-supported row', 'Barbell row'],
    'Barbell hip thrust': ['Hip thrust', 'Glute bridge'], 'Cable row': ['Chest-supported row', 'Dumbbell row']
  };
  var KIND = ['vary', 'reset', 'deload', 'trim', 'vary', 'vary', 'light'];
  var LEN = { vary: 28, reset: 7, deload: 7, trim: 14, light: 14 };
  function can(n) { return safe(function () { return gymAllows(n, effectiveGymRestrictions(trainingEquipment())); }, true); }
  function reviewStalls(h, rows) {
    var a = A(), t = T();
    Object.keys(a.stall).forEach(function (n) { if (a.stall[n].until < t) { a.stall[n].ended = a.stall[n].until; if (dd(a.stall[n].until, t) > 60) delete a.stall[n]; } });
    var names = {}, used = {};
    rows.forEach(function (r) { used[r.p[0]] = 1; if (r.p.length >= 3 && COMPOUND.test(r.p[0]) && !ISO.test(r.p[0]) && !POWER.test(r.p[0]) && /^\d/.test(r.p[2])) names[r.p[0]] = 1; });
    Object.keys(names).forEach(function (n) {
      var cur = a.stall[n]; if (cur && !cur.ended) return;
      var list = (h[n] || []).filter(function (x) { return !cur || x.date > cur.ended; });
      /* the last 3 sessions (or all from the last 3 weeks, if more), spanning at least 2 weeks, against everything before */
      var n21 = list.filter(function (x) { return dd(x.date, t) < 21; }).length, cut = Math.max(3, n21);
      var recent = list.slice(-cut), older = list.slice(0, -cut);
      if (recent.length < 3 || older.length < 2 || dd(recent[0].date, t) < 14) return;
      var b0 = bestOf(older), b1 = bestOf(recent);
      if (!b0 || b1 > b0 * 1.005) return;
      var kind = KIND[st()] || 'trim', to = null;
      if (kind === 'vary') { to = (VAR[n] || []).filter(function (x) { return !used[x] && can(x); })[0] || null; if (!to) kind = 'trim'; }
      a.stall[n] = { date: t, kind: kind, to: to, until: add(t, LEN[kind]), coach: st() };
    });
  }

  /* ---------- 2. sets from how sessions go ---------- */
  function top(r) { var m = /(\d+)(?:\/side)?$/.exec(String(r)); return m ? +m[1] : 0; }
  function reviewVolume(h, rows) {
    var a = A(), t = T(), done = {}, ups = {};
    // a session gains at most 2 sets at a time
    rows.forEach(function (r) { var v = a.vol[r.p[0]]; if (v && v.d > 0) ups[r.k] = (ups[r.k] || 0) + v.d; });
    rows.forEach(function (r) {
      var n = r.p[0]; if (done[n] || r.p.length < 3 || !/^\d/.test(r.p[2]) || /sec|min/.test(r.p[2])) return; done[n] = 1;
      var v = a.vol[n]; if (v && dd(v.date, t) < 14) return;
      var recent = (h[n] || []).filter(function (x) { return dd(x.date, t) < 21 && (!v || x.date > v.date); });
      if (recent.length < 3) return;
      var planned = Math.max(1, (+r.p[1] || 3) + (v ? v.d : 0)), tp = top(r.p[2]);
      var effort = [], allDone = true, topped = 0, shortN = 0;
      recent.forEach(function (x) {
        x.sets.forEach(function (s) { if (+s.effort > 0) effort.push(s.auto && s.effort <= s.aim ? 7 : +s.effort); });
        if (x.sets.length < planned) { allDone = false; shortN++; }
        if (tp && x.sets.every(function (s) { return +s.reps >= tp; })) topped++;
      });
      var avg = effort.length ? effort.reduce(function (p, c) { return p + c; }, 0) / effort.length : 0;
      var d = v ? v.d : 0, max = r.i === 0 ? 5 : 4;
      if (allDone && avg && avg <= 7 && topped >= 2 && planned < max && d < 2 && (ups[r.k] || 0) < 2) { a.vol[n] = { d: d + 1, date: t, why: 'easy' }; ups[r.k] = (ups[r.k] || 0) + 1; }
      else if ((shortN >= 2 || avg >= 9.5) && planned > 2 && d > -1) a.vol[n] = { d: d - 1, date: t, why: shortN >= 2 ? 'short' : 'hard' };
    });
  }

  /* ---------- 3. swaps you keep making ---------- */
  function reviewSwaps() {
    var a = A(), count = {};
    Object.keys(S.workoutSwaps || {}).forEach(function (key) {
      var o = S.workoutSwaps[key] || {}, date = key.split('|')[0];
      Object.keys(o).forEach(function (from) { var to = o[from] && o[from].name; if (!to) return; var c = (count[from + '\u2192' + to] = count[from + '\u2192' + to] || {}); c[date] = 1; });
    });
    Object.keys(count).forEach(function (k) {
      var p = k.split('\u2192'), from = p[0], to = p[1];
      if (Object.keys(count[k]).length >= 3 && !a.prefer[from] && a.noPrefer[from] !== to) a.prefer[from] = { to: to, date: T() };
    });
  }

  /* ---------- 4. skipped days ---------- */
  function skipped(h) {
    var a = A(), t = T(), dates = {};
    Object.keys(h).forEach(function (n) { h[n].forEach(function (x) { dates[x.date] = 1; }); });
    var days = safe(function () { return schedule(); }, []), out = null;
    days.forEach(function (k, i) {
      if (out || !LIFT.test(k)) return;
      var ks = a.keepSkip[i]; if (ks && dd(ks, t) < 56) return;
      var since = a.moved || '0000';
      var miss = 0, weeks = 0;
      for (var w = 1; w <= 4; w++) {
        var dt = add(add(t, -dow(t)), -7 * w + i); // that weekday, in each of the last 4 full weeks
        if (dt <= since) continue;
        var wkStart = add(dt, -dow(dt)), active = Object.keys(dates).some(function (d) { return d >= wkStart && d <= add(wkStart, 6); });
        if (!active) continue;
        weeks++;
        if (!dates[dt] && !dates[add(dt, 1)]) miss++;
      }
      if (weeks >= 3 && miss >= 3) {
        var mine = safe(function () { return traindays735.picked(); }, null); // 7.35.0 days they picked: offer one they don't train on yet, Sunday included
        var to = -1; for (var j = 1; j < 7 && to < 0; j++) { var c = (i + j) % 7; if (mine ? mine.indexOf(c) < 0 : !LIFT.test(days[c]) && c !== 6) to = c; }
        out = { from: i, to: to, k: k, miss: miss, weeks: weeks };
      }
    });
    return out;
  }

  /* ---------- daily review ---------- */
  function review() {
    if (self() || !S.profile) return;
    var a = A(), t = T(); if (a.checked === t) return;
    var h = byName(), rows = planRows();
    safe(function () { reviewStalls(h, rows); });
    safe(function () { reviewVolume(h, rows); });
    safe(function () { reviewSwaps(); });
    a.checked = t;
    safe(function () { save(); });
  }

  /* ---------- applying it ---------- */
  function apply(k, rows) {
    var a = A(), t = T(), names = rows.map(function (r) { return String(r).split('|')[0]; });
    return rows.map(function (r) {
      var p = String(r).split('|'); if (p.length < 3) return r;
      var pr = a.prefer[p[0]];
      if (pr && can(pr.to) && names.indexOf(pr.to) < 0) p[0] = pr.to;
      var s = a.stall[p[0]];
      if (s && !s.ended && s.until >= t) {
        if (s.kind === 'vary' && s.to && names.indexOf(s.to) < 0 && can(s.to)) p[0] = s.to;
        else if (s.kind === 'deload' || s.kind === 'trim') p[1] = Math.max(2, (+p[1] || 3) - 1);
        else if (s.kind === 'light') p[2] = '10\u201315';
      }
      var v = a.vol[p[0]] || a.vol[String(r).split('|')[0]];
      if (v && /^\d/.test(p[2]) && !/sec|min/.test(p[2])) p[1] = Math.max(2, Math.min(5, (+p[1] || 3) + v.d));
      return p.join('|');
    });
  }
  window.exerciseList = exerciseList = function (k) {
    var rows = base.apply(this, arguments);
    if (!LIFT.test(k) || !Array.isArray(rows) || !rows.length || self() || !S.adapt780) return rows;
    return safe(function () { return apply(k, rows); }, rows);
  };
  /* a day moved by the coach swaps places with an easy or rest day */
  if (typeof schedule === 'function') {
    var sched0 = schedule;
    window.schedule = schedule = function () {
      var d = sched0.apply(this, arguments);
      if (!Array.isArray(d) || self() || !S.adapt780 || !S.adapt780.move) return d;
      return safe(function () {
        var out = d.slice();
        Object.keys(S.adapt780.move).forEach(function (f) { var to = S.adapt780.move[f]; f = +f; if (LIFT.test(out[f]) && !LIFT.test(out[to])) { var x = out[f]; out[f] = out[to]; out[to] = x; } });
        return out;
      }, d);
    };
  }

  /* ---------- explaining it ---------- */
  var INTRO = ['Here\u2019s what I changed from your numbers:', 'Orders updated from your logs:', 'Adjusted from your training data:', 'Based on your logged data:', 'I\u2019ve adjusted a few things from your logs:', 'I tweaked a few things for you!', 'A few gentle changes, from how your sessions have gone:'];
  function changes(onlyNames) {
    var a = A(), t = T(), out = [];
    Object.keys(a.stall).forEach(function (n) {
      var s = a.stall[n]; if (s.ended || s.until < t) return;
      var shown = s.kind === 'vary' && s.to ? s.to : n; if (onlyNames && onlyNames.indexOf(shown) < 0) return;
      var why = 'your ' + short(n) + ' hasn\u2019t gone up in 3 weeks';
      var txt = s.kind === 'vary' && s.to ? s.to + ' instead of ' + short(n) + ' until ' + fmt(s.until) + ': ' + why + ', so we come at it from a new angle, then go back.'
        : s.kind === 'deload' ? n + ': a lighter week until ' + fmt(s.until) + ' (about 10% less weight, one set fewer): ' + why + '. Then we build back up.'
        : s.kind === 'trim' ? n + ': one set fewer until ' + fmt(s.until) + ', same weight: ' + why + ', so recovery gets a chance to catch up.'
        : s.kind === 'light' ? n + ': lighter weight for 10\u201315 reps until ' + fmt(s.until) + ': ' + why + '. Ease off, then come back to it.'
        : n + ': ' + why + '. Same lift; take about 10% off the bar this week and earn it back.';
      out.push(txt);
    });
    Object.keys(a.vol).forEach(function (n) {
      var v = a.vol[n]; if (!v.d || (onlyNames && onlyNames.indexOf(n) < 0)) return;
      out.push(n + ': ' + (v.d > 0 ? 'an extra set' + (v.d > 1 ? ' (+' + v.d + ')' : '') + '. You\u2019ve been finishing every set with room to spare.' : 'one set fewer. ' + (v.why === 'short' ? 'Sessions have often ended before the last set, so the plan fits what you can do.' : 'Your sets have been rated close to maximal, so we trim one to keep quality up.')));
    });
    Object.keys(a.prefer).forEach(function (f) {
      var p = a.prefer[f]; if (onlyNames && onlyNames.indexOf(p.to) < 0) return;
      out.push(p.to + ' instead of ' + short(f) + ': you swapped it in 3 times, so it\u2019s part of your plan now.' + (onlyNames ? '' : ' <button class="rd-link" onclick="adapt780.unprefer(\'' + E(f).replace(/'/g, '\\\'') + '\')">Change back</button>'));
    });
    if (a.move) Object.keys(a.move).forEach(function (f) { if (!onlyNames) out.push('Your ' + DN[+f] + ' session moved to ' + DN[a.move[f]] + ', since ' + DN[+f] + 's kept getting missed. <button class="rd-link" onclick="adapt780.unmove(' + (+f) + ')">Move it back</button>'); });
    return out;
  }
  function seen(sec, P) {
    var c = changes();
    if (!c.length) return '';
    return sec('What I\u2019ve changed', P(E(INTRO[st()] || INTRO[4])) + '<ul class="ad780">' + c.map(function (x) { return '<li>' + x.replace(/^([^<]*)/, function (m) { return E(m); }) + '</li>'; }).join('') + '</ul>');
  }
  function place() {
    review();
    var app = document.getElementById('app'); if (!app || typeof tab === 'undefined') return;
    if (tab === 'Workout' && !document.getElementById('ad780')) {
      var k = safe(function () { return workout(); }, ''), at = app.querySelector('.rd-session');
      if (at && LIFT.test(k)) {
        var today_ = safe(function () { return exerciseList(k).map(function (r) { return String(r).split('|')[0]; }); }, []);
        var c = changes(today_);
        if (c.length) at.insertAdjacentHTML('afterend', '<section class="rd-card ad780-card" id="ad780"><small class="rd-eyebrow">Coach changes</small><p>' + E(INTRO[st()] || INTRO[4]) + '</p><ul class="ad780">' + c.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ul></section>');
      }
    }
    if (tab === 'Coach' && !document.getElementById('ad780skip')) {
      var s = skipped(byName());
      var at2 = app.querySelector('.rd-checkin');
      if (s && at2) {
        var days = +safe(function () { return S.profile.days; }, 0), fewer = days > 3 ? (days === 6 ? 5 : days - 1) : 0;
        var name = safe(function () { return names[s.k]; }, s.k);
        at2.insertAdjacentHTML('beforebegin', '<section class="rd-card ad780-card" id="ad780skip"><small class="rd-eyebrow">From your coach</small><h3>' + E(DN[s.from]) + 's keep getting missed</h3>' +
          '<p>Your ' + E(DN[s.from]) + ' ' + E(name) + ' session was missed ' + s.miss + ' of the last ' + s.weeks + ' weeks. That\u2019s fine; let\u2019s make the plan fit your week.</p><div class="rd-actions">' +
          (s.to >= 0 ? '<button class="rd-primary" onclick="adapt780.move(' + s.from + ',' + s.to + ')">Move it to ' + E(DN[s.to]) + '</button>' : '') +
          (fewer ? '<button class="rd-secondary" onclick="adapt780.fewer(' + fewer + ',' + s.from + ')">Train ' + fewer + ' days a week</button>' : '') +
          '<button class="rd-link" onclick="adapt780.keep(' + s.from + ')">Keep ' + E(DN[s.from]) + '</button></div></section>');
      }
    }
  }
  safe(function () { var r0 = render; window.render = render = function () { var x = r0.apply(this, arguments); safe(place); return x; }; });

  function done(msg) { safe(function () { save(); }); if (msg) safe(function () { toast(msg); }); safe(function () { render(); }); }
  window.adapt780 = {
    review: function (force) { if (force) A().checked = ''; review(); }, changes: changes, seen: seen, skipped: function () { return skipped(byName()); },
    unprefer: function (f) { var a = A(); if (a.prefer[f]) a.noPrefer[f] = a.prefer[f].to; delete a.prefer[f]; done('Changed back.'); },
    move: function (f, to) { var a = A(); if (safe(function () { return traindays735.swap(f, to); }, false)) return done('Moved to ' + DN[to] + '.'); a.move = {}; a.move[f] = to; a.moved = T(); done('Moved to ' + DN[to] + '.'); },
    unmove: function (f) { var a = A(); delete a.move[f]; a.moved = T(); done('Moved back.'); },
    fresh: function () { var a = A(); a.move = {}; a.moved = T(); },
    fewer: function (n, from) { if (!safe(function () { return traindays735.drop(from); }, false)) S.profile.days = n; A().moved = T(); done('Your plan now has ' + n + ' training days.'); },
    keep: function (f) { A().keepSkip[f] = T(); done(); }
  };
})();
