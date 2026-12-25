/* Rep Your World 7.35.0: the days someone trains.
   Setup used to ask only how many days, and 5 always meant Mon, Tue, Thu, Fri and Sat. Now people tap the days
   that fit their week, weekends included, in setup, in My day and on Planner's Workouts page.
   - S.profile.trainDays holds the days (0 = Monday). S.profile.days stays the number of them, so everything
     that reads the number works as before. If the two disagree (an older form changed the number), the
     number wins and the old fixed week is used, exactly as for someone who never picked.
   - Loaded right after app.js: every other layer (goals, missed days, night shifts, rest-day swaps) builds on
     the week this returns.
   - Someone whose goal needs fewer strength days than they picked gets cardio on the others (features.js), and
     the strength days are the ones with the most rest between them.
   - Changing days never rewrites the past: days before the change keep the week they had (typeOn). */
(function () {
  'use strict';
  if (window.traindays735 || typeof schedule !== 'function') return;
  var FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var USUAL = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 3, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
  var SPLIT = { 1: ['full'], 2: ['full', 'full'], 3: ['full', 'full', 'full'], 4: ['lower', 'upper', 'posterior', 'upper'], 5: ['lower', 'push', 'pull', 'posterior', 'upper'], 6: ['push', 'pull', 'lower', 'push', 'pull', 'posterior'] };
  var EASY = { 1: ['rest'], 2: ['mobility', 'rest'], 3: ['mobility', 'mobility', 'rest'], 4: ['mobility', 'rest', 'mobility', 'rest'], 5: ['mobility', 'rest', 'mobility', 'rest', 'rest'] };
  var LIFT = /^(push|pull|lower|upper|full|posterior)$/;
  var MIN = 2, MAX = 6;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function idx(date) { return (new Date(date + 'T12:00:00').getDay() + 6) % 7; }
  function clean(a) {
    if (!Array.isArray(a)) return null;
    var o = a.map(Number).filter(function (x, i, l) { return x >= 0 && x <= 6 && x % 1 === 0 && l.indexOf(x) === i; }).sort();
    return o.length >= MIN && o.length <= MAX ? o : null;
  }
  function own() { return safe(function () { return !!(S.self543 && S.self543.wk === 1); }, false); }
  /* The days they picked, or null when they never have. */
  function picked() { return safe(function () { var d = clean(S.profile.trainDays); return d && d.length === +S.profile.days ? d : null; }, null); }

  /* ---------- the week ---------- */
  function touching(days) { return days.filter(function (d) { return days.length > 1 && days.indexOf((d + 1) % 7) >= 0; }).length; }
  /* What each strength day works. Full body needs a day off after it, so back-to-back days split the body instead. */
  function types(days) {
    var n = days.length, t = touching(days), out = {};
    if (n === 2 && t) { out[days[0]] = 'upper'; out[days[1]] = 'posterior'; return out; }
    if (n === 3 && t > 1) { ['push', 'posterior', 'pull'].forEach(function (k, i) { out[days[i]] = k; }); return out; }
    if (n === 3 && t === 1) {
      days.forEach(function (d) { out[d] = days.indexOf((d + 1) % 7) >= 0 ? 'upper' : days.indexOf((d + 6) % 7) >= 0 ? 'posterior' : 'full'; });
      return out;
    }
    days.forEach(function (d, i) { out[d] = SPLIT[n][i]; });
    return out;
  }
  /* Which of the days to lift on when the goal asks for fewer: as much rest between them as the week allows. */
  function spread(days, n) {
    if (n >= days.length) return days.slice();
    var best = null, score = null;
    (function go(from, got) {
      if (got.length === n) {
        var gaps = got.map(function (d, i) { return n === 1 ? 7 : (got[(i + 1) % n] - d + 7) % 7; }), s = [touching(got), -Math.min.apply(null, gaps), Math.max.apply(null, gaps)];
        if (!score || s[0] < score[0] || (s[0] === score[0] && (s[1] < score[1] || (s[1] === score[1] && s[2] < score[2])))) { score = s; best = got.slice(); }
        return;
      }
      for (var i = from; i < days.length; i++) go(i + 1, got.concat(days[i]));
    })(0, []);
    return best;
  }
  var schedule0 = schedule;
  schedule = function () {
    var d = picked(); if (!d) return schedule0.apply(this, arguments);
    var t = types(d), free = [0, 1, 2, 3, 4, 5, 6].filter(function (i) { return d.indexOf(i) < 0; }), easy = EASY[free.length], out = [];
    d.forEach(function (i) { out[i] = t[i]; }); free.forEach(function (i, k) { out[i] = easy[k]; });
    return out;
  };
  /* For features.js: the strength days and what they work, once the goal has set how many. Null when days weren't picked. */
  function arrange(lifts, n) { return picked() && !own() ? types(spread(lifts, n)) : null; }
  /* Picked days without a strength session, for cardio. */
  function others(lifts) { var d = picked(); return d && !own() ? d.filter(function (x) { return lifts.indexOf(x) < 0; }) : null; }
  /* What was planned on a date: before the last change, the week as it was then. */
  function typeOn(date) {
    var p = safe(function () { return S.profile; }, {}) || {}, i = idx(date);
    return p.trainSince && Array.isArray(p.trainWas) && date < p.trainSince ? p.trainWas[i] : schedule()[i];
  }
  /* The first day the app may call missed: not before they joined, nor before they last changed their days. */
  function since() { var a = safe(function () { return kitchen734.joined(); }, '') || '', b = safe(function () { return S.profile.trainSince; }, '') || ''; return a > b ? a : b; }

  /* ---------- changing the days ---------- */
  /* The days the plan uses now: picked, or where the workouts fall today. */
  function current() {
    var d = picked(); if (d) return d;
    var n = +safe(function () { return S.profile.days; }, 5) || 5;
    var w = safe(function () { return c537._t.weekPlan().plan.filter(function (p) { return p.main === 'S' || p.main === 'C'; }).map(function (p) { return p.i; }); }, []);
    return w.length === n && clean(w) || (USUAL[n] || USUAL[5]).slice();
  }
  function set(days) {
    days = clean(days); if (!days) return false;
    var p = S.profile, now = picked(); if (now && now.join() === days.join()) return true;
    if (p.trainSince !== today() || !p.trainWas) { p.trainWas = schedule().slice(); p.trainSince = today(); }
    p.trainDays = days; p.days = days.length;
    safe(function () { adapt780.fresh(); }); // a session the coach moved belonged to the old days
    save(); safe(function () { if (pushPrefs527().on) pushSync527(); });
    return true;
  }
  /* For the coach's "Mondays keep getting missed" card. */
  function swap(from, to) { var d = picked(); return d && d.indexOf(from) >= 0 && d.indexOf(to) < 0 ? set(d.map(function (x) { return x === from ? to : x; })) : false; }
  function drop(day) { var d = picked(); return d && d.length > MIN ? set(d.filter(function (x) { return x !== day; })) : false; }

  /* ---------- words ---------- */
  function join(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function names(d) { return join(d.map(function (i) { return SHORT[i]; })); }
  function hint(d) {
    var off = [0, 1, 2, 3, 4, 5, 6].filter(function (i) { return d.indexOf(i) < 0; });
    if (d.length === MAX) return FULL[off[0]] + ' is your day off.';
    if (d.length <= 3 && touching(d)) return 'On back-to-back days you\u2019ll work different muscles, so each gets time to recover.';
    return 'The other days are for rest or an easy stretch.';
  }

  /* ---------- the row of days ---------- */
  var edit = null, note = '';
  function inSetup() { return safe(function () { var s = setup596(); return !s.completed && !s.paused; }, false); }
  function draft() {
    var d = setup596().draft, t = clean(d.trainDays);
    if (!t || t.length !== +d.days) { t = (USUAL[+d.days] || USUAL[5]).slice(); d.trainDays = t; d.days = t.length; }
    return t;
  }
  function chosen() { return inSetup() ? draft() : edit || current(); }
  function row(on, call, label) {
    return '<div class="td735" role="group" aria-label="' + label + '">' + SHORT.map(function (n, i) {
      var y = on.indexOf(i) >= 0; return '<button type="button" class="' + (y ? 'on' : '') + '" aria-pressed="' + y + '" aria-label="' + FULL[i] + '" onclick="' + call + '(' + i + ')">' + n + '</button>';
    }).join('') + '</div>';
  }
  function inner() {
    var d = chosen();
    return row(d, 'traindays735.tap', 'Days you train') + '<p class="td735-say" aria-live="polite"><b>' + d.length + ' days a week.</b> ' + (note || hint(d)) + '</p>';
  }
  function tap(i) {
    var d = chosen().slice(), at = d.indexOf(i); note = '';
    if (at >= 0 && d.length <= MIN) note = 'Keep at least 2. Add the new day first, then take ' + FULL[i] + ' off.';
    else if (at < 0 && d.length >= MAX) note = 'Keep one day off so your body can recover.';
    else {
      if (at >= 0) d.splice(at, 1); else d.push(i);
      d.sort();
      if (inSetup()) { var x = setup596().draft; x.trainDays = d; x.days = d.length; save(); safe(function () { myday5924.setupShow(); }); } else edit = d;
    }
    paint();
  }
  function paint() {
    document.querySelectorAll('[data-td735]').forEach(function (b) { b.innerHTML = inner(); });
    var changed = edit && edit.join() !== current().join();
    document.querySelectorAll('.td735-save').forEach(function (b) { b.hidden = !changed; });
  }
  function box() { return '<div data-td735>' + inner() + '</div>'; }

  /* Setup: the days in place of "Training days per week". */
  var html0 = setupHTML596;
  setupHTML596 = function () {
    return html0.apply(this, arguments).replace(/<label>Training days per week<select[\s\S]*?<\/select><\/label>/, function () {
      note = ''; return '<div class="td735-q"><b>Which days do you want to train?</b>' + box() + '</div>';
    });
  };
  /* What setup had lit up: their taps, or the suggestion they left alone. What it showed is what they get. */
  function shown(d) { var t = clean(d && d.trainDays); return t && t.length === +d.days ? t : USUAL[+(d && d.days)] ? USUAL[+d.days].slice() : null; }
  var finish0 = setupFinish596;
  setupFinish596 = function () {
    var st = setup596(), was = st.completed, d = st.draft, days = shown(d);
    if (!was) { if (days) S.profile.trainDays = days; else delete S.profile.trainDays; delete S.profile.trainSince; delete S.profile.trainWas; (S.nudge714 = S.nudge714 || {}).days = 1; /* setup just asked, so Today doesn't */ }
    return finish0.apply(this, arguments);
  };
  if (typeof review597 === 'function') {
    var review0 = review597;
    review597 = function (d) {
      var t = shown(d); return String(review0.apply(this, arguments)).replace(/\d+ training days per week/, function (x) { return t ? 'Training ' + names(t) : x; })
        .replace(/( · \d{1,2}:\d\d(?:\s|&nbsp;|\u202f)?(?:[AP]M|[ap]\.?m\.?)?)/, function (x) { return x + safe(function () { return myday5925.twoReview(d); }, ''); });
    };
  }

  /* Everywhere else: a pull-down that shows the days while shut. */
  function fold() {
    if (own()) return '';
    edit = null; note = '';
    return '<details class="td735-fold"><summary><span>Days you train<small>' + names(current()) + '</small></span></summary>' + box() +
      '<button type="button" class="wide td735-save" hidden onclick="traindays735.save()">Save my days</button></details>';
  }
  function saveDays() {
    var d = edit; if (!d || !set(d)) return;
    edit = null; note = '';
    var sheet = document.querySelector('#sheet517 .td735-fold');
    if (sheet) safe(function () { myday5924.redraw(); });
    render(); safe(function () { toast('Your workouts are now on ' + names(d) + '.'); });
  }
  if (typeof routine596 === 'function') {
    var routine0 = routine596;
    routine596 = function () { var f = fold(); return String(routine0.apply(this, arguments)).replace('<section>', '<section class="td735-card">' + f); };
  }

  window.traindays735 = { picked: picked, current: current, set: set, swap: swap, drop: drop, arrange: arrange, others: others, typeOn: typeOn, since: since, names: names, row: row, fold: fold, tap: tap, save: saveDays, types: types, spread: spread, clean: clean, own: own, SHORT: SHORT, FULL: FULL };
})();
