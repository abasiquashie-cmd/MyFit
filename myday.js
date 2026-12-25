/* MyFit 5.92.4–5.92.5: meal times built from each person's day, learned from when they eat, and
   schedules that change from day to day.
   5.92.4 step 1: setup asks when you wake up and go to bed; meals are placed around those times and the
                  training time. Profile → My day shows and edits them.
   5.92.4 step 2: if a main meal is regularly logged 45+ minutes from its planned time, Today offers to move it.
   5.92.5 personal clock: "morning", "evening" and meal-window checks run on a clock that starts at the
                  person's wake-up (identical to the real clock for someone up at 7:00), so a day can run past
                  midnight. Someone who goes to bed after midnight keeps the same day until a few hours
                  before they wake, so a 4 AM night-shift meal counts toward that shift.
   5.92.5 step 3: up to three schedules (e.g. Usual, Night shift, Days off), set per weekday or picked for today. */
(function () {
  'use strict';
  if (typeof rhythm !== 'function' || typeof setupHTML596 !== 'function') return;

  var NAMES = ['Breakfast', 'Morning snack', 'Lunch', 'Afternoon snack', 'Dinner', 'Evening snack'];
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var MAINS = [0, 2, 4];
  var DAY = 1440, WAKE_V = 420, LATEST = 23 * 60 + 45; // personal-clock wake-up is 7:00
  var FIELDS = ['starts', 'wake', 'bed', 'review', 'work', 'auto5924', 'train5927', 'own7240'];
  var TEMPLATES = {
    night: { name: 'Night shift', wake: '15:00', bed: '07:30', work: '16:30', train5927: 'move' },
    off: { name: 'Days off', wake: '08:30', bed: '23:30', work: '11:00' },
    other: { name: 'Other days', wake: '07:00', bed: '22:30', work: '17:00' }
  };

  function mins(t) { if (typeof t !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) return null; return 60 * +t.slice(0, 2) + +t.slice(3, 5); }
  function wrap(m) { return ((Math.round(m) % DAY) + DAY) % DAY; }
  function hhmm(m) { m = wrap(m); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function r15(m) { return Math.round(m / 15) * 15; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function nice(t) { return typeof fmt58 === 'function' ? fmt58(t) : t; }
  function E(s) { return typeof esc === 'function' ? esc(s) : String(s); }
  function base() { return typeof S !== 'undefined' && S ? S.rhythm58 : null; }

  /* ---------- Schedules (step 3) ---------- */
  function sched() { var r = base(); var s = r && r.sched5925; return s && s.list && Object.keys(s.list).length > 1 ? s : null; }
  /* Put a schedule's hours into the base object; settings the schedule doesn't have are cleared, not carried over. */
  function load(r, p) { var o = snap(p); FIELDS.forEach(function (f) { if (f in o) r[f] = o[f]; else if (f !== 'starts' && f !== 'wake' && f !== 'bed') delete r[f]; }); }
  function snap(r) { var o = {}; FIELDS.forEach(function (f) { if (r[f] !== undefined) o[f] = f === 'starts' ? r[f].slice() : r[f]; }); return o; }
  function weekIdx(date) { return (new Date(date + 'T12:00:00').getDay() + 6) % 7; }
  function keyFor(date) {
    var s = sched(); if (!s) return 'usual';
    var k = (s.override || {})[date] || (s.week || [])[weekIdx(date)] || 'usual';
    return s.list[k] ? k : 'usual';
  }
  function profileOf(key) { var s = sched(), r = base(); if (!s || key === s.active) return r; return s.list[key] || r; }
  function nameOf(key) { var s = sched(); return (s && s.list[key] && s.list[key].name) || (key === 'usual' ? 'Usual' : key); }
  /* Days end at midnight, unless the day before has a bedtime after midnight: then it runs until an hour past that bedtime. */
  function lateEnd(p) {
    var w = p && mins(p.wake), b = p && mins(p.bed);
    return w == null || b == null || b >= w ? 0 : b + 60;
  }
  function logicalDayAt(d) {
    try {
      var r = base(); if (!r) return null;
      var y = new Date(d); y.setDate(y.getDate() - 1);
      var yk = dateKey(y), minute = 60 * d.getHours() + d.getMinutes();
      return minute < lateEnd(profileOf(keyFor(yk))) ? yk : dateKey(d);
    } catch (e) { return null; }
  }
  /* Personal clock for a moment in time: wake-up reads 7:00; asleep before waking reads early hours (from 0:00);
     the evening stretches to 23:59 even when it runs past midnight. */
  function vAt(d) {
    var L = logicalDayAt(d); if (!L) return 60 * d.getHours() + d.getMinutes();
    var mid = new Date(L + 'T00:00:00'), t = Math.round((d - mid) / 60000), w = mins(profileOf(keyFor(L)).wake);
    if (w == null) w = WAKE_V;
    return clamp(WAKE_V + t - w, 0, DAY - 1);
  }
  function logicalDay() { return logicalDayAt(new Date()); }
  /* Keep S.rhythm58 holding the schedule for the day we're in; the others wait in sched5925.list. */
  function sync(r) {
    var s = r && r.sched5925; if (!s || !s.list || Object.keys(s.list).length < 2) return;
    var d = logicalDay(); if (!d) return;
    var key = keyFor(d); if (key === s.active || !s.list[key]) return;
    s.list[s.active] = Object.assign({ name: nameOf(s.active) }, snap(r));
    load(r, s.list[key]);
    s.active = key;
    // Reminder times live on the reminder server: send the new day's times.
    setTimeout(function () { try { if (typeof pushPrefs527 === 'function' && pushPrefs527().on && typeof pushSync527 === 'function') pushSync527(); } catch (e) { } }, 0);
  }
  var rhythm0 = rhythm;
  rhythm = function () { var r = rhythm0.apply(this, arguments); try { sync(r); } catch (e) { } return r; };

  /* Personal clock: minutes since wake-up, shifted so wake-up reads 7:00. */
  function V(m, wake) {
    var w = mins(wake != null ? wake : (base() ? rhythm().wake : null));
    return w == null ? m : wrap(m - w + WAKE_V);
  }
  function fromV(v, wake) { var w = mins(wake); return hhmm(v - WAKE_V + (w == null ? WAKE_V : w)); }

  /* ---------- Training days follow the schedule (5.92.7) ----------
     A schedule can say "move workouts to other days". That day's session swaps with a rest day
     (or a mobility day) later this week, so the week keeps the same number of sessions. */
  var HEAVY = function (k) { return k && k !== 'rest' && k !== 'mobility'; };
  var moveCache = { key: null, out: null };
  function blocked(date) { var s = sched(); return !!s && profileOf(keyFor(date)).train5927 === 'move'; }
  function weekDates() {
    var t = logicalDay() || dateKey(new Date()), d = new Date(t + 'T12:00:00');
    d.setDate(d.getDate() - weekIdx(t));
    return DAYS.map(function (_, i) { var x = new Date(d); x.setDate(d.getDate() + i); return dateKey(x); });
  }
  function moveSessions(tpl) {
    if (!sched() || !Array.isArray(tpl) || tpl.length !== 7) return tpl;
    if (typeof S !== 'undefined' && S && S.self543 && S.self543.wk) return tpl; // a week they built themselves stays as built
    // The same rule every day of the week, so a day already past never changes after the fact.
    // Days before the blocked days last changed (this week only) stay as they were planned: a session
    // can't move onto a day already over, and a day already over doesn't lose its session (5.92.9).
    var dates = weekDates(), since = sched().since5929 || '', past = dates.map(function (d) { return d < since; });
    var block = dates.map(function (d, i) { return !past[i] && blocked(d); }), key = tpl.join() + '|' + block.join() + '|' + past.join();
    if (moveCache.key === key) return moveCache.out.slice();
    var out = tpl.slice(), moves = {};
    block.forEach(function (b, i) {
      if (!b || !HEAVY(out[i])) return;
      var free = [];
      out.forEach(function (k, j) { if (!block[j] && !past[j] && !HEAVY(k)) free.push(j); });
      // The nearest free day, avoiding the same workout two days running; on a tie, the later one.
      var cost = function (j) { return Math.abs(j - i) + (out[j - 1] === out[i] || out[j + 1] === out[i] ? 3 : 0); };
      free.sort(function (a, c) { return (cost(a) - cost(c)) || (c - a); });
      var j = free[0];
      if (j == null) { out[i] = 'rest'; moves[i] = -1; return; }
      var k = out[i]; out[i] = out[j]; out[j] = k; moves[j] = i + 1;
    });
    moveCache = { key: key, out: out.slice(), moves: moves };
    return out;
  }
  /* Where did this week's sessions go? For the Today line. */
  function movedInfo() { schedule(); return moveCache.moves || {}; }
  var schedule0 = typeof schedule === 'function' ? schedule : function () { return []; };
  if (typeof schedule === 'function') schedule = function () { var t = schedule0.apply(this, arguments); try { return moveSessions(t); } catch (e) { return t; } };
  // The weekly cardio and stretch plan reads the lifting week through its own hook: give it the moved week too,
  // so cardio and stretch land on the days the workouts left.
  if (typeof window.__schedule537 === 'function') {
    var s537 = window.__schedule537;
    window.__schedule537 = function () { var t = s537.apply(this, arguments); try { return sched() && !(S.self543 && S.self543.wk) ? schedule() : t; } catch (e) { return t; } };
  }

  /* ---------- Step 1: meal times from wake, bed and training ---------- */
  function order(s) {
    s = s.map(r15);
    s[5] = Math.min(s[5], LATEST);
    for (var i = 4; i >= 0; i--) s[i] = Math.min(s[i], s[i + 1] - 30);
    for (var j = 1; j < 6; j++) s[j] = Math.max(s[j], s[j - 1] + 30);
    if (s[0] < 0 || s[5] > LATEST) return null;
    return s;
  }
  function derive(wake, bed, work, length) {
    if (mins(wake) == null) wake = '07:00';
    var B = mins(bed), W = mins(wake);
    var awake = B == null ? 15 * 60 : (wrap(B - W) || DAY);
    var Bv = WAKE_V + clamp(awake, 12 * 60, 19 * 60);
    var b = WAKE_V + 30, d = Bv - 180, T = mins(work);
    // 7.24.0: training soon after waking comes first; breakfast follows it.
    if (T != null) { var tv = V(T, wake); if (tv >= WAKE_V && tv < b + 60) b = tv + (+length > 0 ? +length : 60) + 15; }
    // 7.24.0: early risers (up 3:00 to 7:00) still have lunch around noon, not five hours after waking.
    var noon = W >= 180 && W < 420 ? V(720, wake) : 0;
    var l = clamp(Math.max(WAKE_V + 300, noon), b + 180, d - 180);
    var s = [b, (b + l) / 2, l, (l + d) / 2, d, d + (Bv - d) * 2 / 3];
    if (T != null) {
      T = V(T, wake);
      var len = +length > 0 ? +length : 60;
      if (T > WAKE_V && T < Bv) {
        var i = -1; for (var k = 0; k < 6; k++) if (s[k] <= T) i = k;
        var next = i + 1;
        if (next < 6 && next % 2 === 1 && s[next] - (T + len) > 45) {
          var after = T + len + 15, cap = next < 5 ? s[next + 1] - 45 : Bv - 30;
          if (after < cap) s[next] = after;
        }
        if (i >= 0 && i % 2 === 1 && T - s[i] > 150) {
          var before = T - 90, floor = s[i - 1] + 45;
          if (before > floor) s[i] = before;
        }
      }
    }
    var o = order(s);
    return o ? o.map(function (v) { return fromV(v, wake); }) : null;
  }
  /* 7.24.0: the person picks meal times. own = { slot: 'HH:MM' } holds their picks, kept to the minute;
     meals they haven't picked start from `starts` and only move when a pick is in the way. */
  function place(starts, own, wake) {
    if (!starts) return null;
    var s = starts.map(function (t) { return V(mins(t), wake); }), pin = [];
    for (var i = 0; i < 6; i++) if (own && mins(own[i]) != null) { s[i] = V(mins(own[i]), wake); pin[i] = 1; }
    for (var a = 0; a < 6; a++) {
      if (pin[a]) continue;
      var z = a; while (z < 5 && !pin[z + 1]) z++;
      var lo = a ? s[a - 1] : null, hi = z < 5 ? s[z + 1] : null, ok = true;
      for (var k = a; k <= z; k++) if ((lo != null && s[k] < lo + 30) || (hi != null && s[k] > hi - 30)) ok = false;
      if (!ok) {
        var n = z - a + 1;
        if (lo == null) lo = Math.min(WAKE_V, hi - 60 * (n + 1));
        if (hi == null) hi = Math.min(LATEST + 14, Math.max(lo + 120 * (n + 1), s[z]));
        for (var q = a; q <= z; q++) s[q] = r15(lo + (hi - lo) * (q - a + 1) / (n + 1));
      }
      a = z;
    }
    for (var j = 0; j < 6; j++) if (s[j] < 0 || s[j] >= DAY || (j && s[j] <= s[j - 1])) return null;
    return s.map(function (v) { return fromV(v, wake); });
  }
  /* Their picks. Times set by hand before 7.24.0 all count as picked. */
  function picks(p) {
    if (p.own7240) return Object.assign({}, p.own7240);
    var o = {}; if (p.auto5924 === 0) (p.starts || []).forEach(function (t, i) { o[i] = t; });
    return o;
  }
  function mainsOf(st) { return { 0: st[0], 2: st[2], 4: st[4] }; }
  function apply(r, starts) {
    if (!starts) return false;
    r.starts = starts;
    if (mins(r.bed) != null && (mins(r.review) == null || V(mins(r.review), r.wake) >= V(mins(r.bed), r.wake) || V(mins(r.review), r.wake) < V(mins(starts[4]), r.wake)))
      r.review = hhmm(mins(r.bed) - 60);
    return true;
  }
  /* 7.24.0: meal times MyFit worked out itself are worked out again once with the rules above.
     Times the person set or accepted are never changed here; fit() offers instead. */
  function refit() {
    var r = base(); if (!r || r.fit7240 || !(typeof setup596 === 'function' && setup596().completed)) return;
    r.fit7240 = 1;
    var s = sched(), all = [r].concat(s ? Object.keys(s.list).filter(function (k) { return k !== s.active; }).map(function (k) { return s.list[k]; }) : []), changed = false;
    all.forEach(function (p) {
      if (p.auto5924 !== 1 || !p.starts || p.own7240 || !guessed(p)) return;
      var n = derive(p.wake, p.bed, p.work, sessionLen());
      if (n && MAINS.some(function (m) { return n[m] !== p.starts[m]; })) changed = apply(p, n) || changed;
    });
    save();
    if (changed) sendTimes();
  }
  /* Do the main meals still sit where the old rules put them? If not, someone moved them. */
  function guessed(p) {
    var W = mins(p.wake), B = mins(p.bed); if (W == null || B == null) return false;
    var d = WAKE_V + clamp(wrap(B - W) || DAY, 12 * 60, 19 * 60) - 180, b = WAKE_V + 30, l = clamp(WAKE_V + 300, b + 180, d - 180);
    return [b, l, d].every(function (v, i) { return p.starts[i * 2] === fromV(r15(v), p.wake); });
  }
  function sendTimes() { setTimeout(function () { try { if (typeof pushPrefs527 === 'function' && pushPrefs527().on && typeof pushSync527 === 'function') pushSync527(); } catch (e) { } }, 0); }
  /* Breakfast under an hour before training, in times the person set: offer times that fit. */
  function fit() {
    if (!(typeof setup596 === 'function' && setup596().completed)) return null;
    if ((base().own7240 || {})[0]) return null; // they picked this breakfast time
    var r = rhythm(), T = mins(r.work), B = mins(r.starts && r.starts[0]), W = mins(r.wake);
    if (T == null || B == null || W == null || blocked(logicalDay()) || (store().snooze || {})[snoozeKey('fit')] > logicalDay()) return null;
    var gap = wrap(T - B); if (gap >= 60) return null;
    // Training or breakfast before the saved wake-up time: the wake-up time is out of date.
    var first = V(B, r.wake) < WAKE_V ? B - 30 : W, wake = hhmm(first), starts = derive(wake, r.bed, r.work, sessionLen());
    if (!starts || starts[0] === r.starts[0]) return null;
    return { gap: gap, wake: wake, starts: starts };
  }
  function fitCard(f) {
    var r = rhythm();
    return '<section id="learn5924" class="learn5924"><small>YOUR MEAL TIMES</small><p>' +
      (f.gap ? 'Breakfast is only ' + f.gap + ' minutes before your workout.' : 'Breakfast is at the same time as your workout.') +
      ' Eat after it instead? Breakfast <b>' + nice(f.starts[0]) + '</b>, lunch <b>' + nice(f.starts[2]) + '</b>, dinner <b>' + nice(f.starts[4]) + '</b>.' +
      (f.wake !== r.wake ? ' Your wake-up time would change from ' + nice(r.wake) + ' to ' + nice(f.wake) + '.' : '') + '</p>' +
      '<div class="line"><button onclick="myday5924.fit(1)">Use these times</button><button class="alt" onclick="myday5924.fit(0)">Keep mine</button></div></section>';
  }
  function fitAnswer(yes) {
    var r = rhythm(), f = fit(); if (!f) return;
    if (yes) { r.wake = f.wake; apply(r, f.starts); r.own7240 = mainsOf(f.starts); sendTimes(); save(); render(); }
    else keep('fit');
  }
  /* Meal times MyFit guessed, never picked: ask once. */
  function ask() {
    if (!(typeof setup596 === 'function' && setup596().completed)) return null;
    var r = rhythm(); return r.own7240 || r.auto5924 === 0 || !r.starts ? null : r.starts;
  }
  function askCard(st) {
    return '<section id="learn5924" class="learn5924"><small>YOUR MEAL TIMES</small><p>Rep Your World guessed these. Are they right for you? Breakfast <b>' + nice(st[0]) + '</b>, lunch <b>' + nice(st[2]) + '</b>, dinner <b>' + nice(st[4]) + '</b>.</p>' +
      '<div class="line"><button onclick="myday5924.open()">Pick my times</button><button class="alt" onclick="myday5924.asked()">Keep these</button></div></section>';
  }
  function asked() { var r = rhythm(); r.own7240 = mainsOf(r.starts); save(); render(); }
  function sessionLen() { try { return typeof sessionMinutes516 === 'function' ? sessionMinutes516() : 0; } catch (e) { return 0; } }

  /* Setup: ask about the day */
  var setupHTML0 = setupHTML596;
  setupHTML596 = function () {
    var h = setupHTML0.apply(this, arguments);
    try {
      if (h.indexOf('<label>Usual training time') < 0 || h.indexOf('data-myday') >= 0) return h;
      var d = setup596().draft;
      if (!mins(d.wake5924)) d.wake5924 = '07:00';
      if (!mins(d.bed5924)) d.bed5924 = '22:00';
      var f = function (k, label) { return '<label data-myday>' + label + '<input type="time" value="' + E(d[k] || '') + '" oninput="setupField596(\'' + k + '\',this.value)"></label>'; };
      var add = '<div data-two735="ask">' + twoAsk(d) + '</div>' +
        f('wake5924', 'What time do you usually wake up?') + f('bed5924', 'What time do you usually go to bed?');
      var sm = setupMeals(d) + '<div data-two735="hours">' + twoHours(d) + '</div>';
      return h.replace(/<label>Usual training time[\s\S]*?<\/label>/, function (x) { return add + x + sm; });
    } catch (e) { return h; }
  };
  /* Setup: a time for every meal, suggested until the person changes it. */
  function setupTimes(d) {
    var g = derive(d.wake5924, d.bed5924, d.time, +d.duration || sessionLen()) || derive('07:00', '22:00', '17:00', 60);
    return place(g, d.own7240, d.wake5924) || g.map(function (t, i) { return (d.own7240 || {})[i] || t; });
  }
  function setupMeals(d) {
    var st = setupTimes(d), f = function (i) { return '<label>' + NAMES[i] + '<input type="time" data-sm="' + i + '" value="' + E(st[i]) + '" onchange="myday5924.setupMeal(' + i + ',this.value)"></label>'; };
    return '<div class="meals7240"><b>When do you eat?</b><small>Pick your usual times. These are suggestions until you change them.</small><div class="grid7240">' + MAINS.map(f).join('') + '</div>' +
      '<details><summary>Snack times</summary><div class="grid7240">' + [1, 3, 5].map(f).join('') + '</div></details></div>';
  }
  function setupShow() {
    var d = setup596().draft, st = setupTimes(d);
    document.querySelectorAll('[data-sm]').forEach(function (x) { x.value = st[+x.dataset.sm]; });
    twoShow();
  }
  /* 7.35.0 Setup: a second set of hours, for weekends or days off. draft.two735 = { on, days, set: { wake, bed, work }, own: { slot: time } }.
     Times nobody has touched are suggestions that follow the usual day. Night shifts and a third set stay in My day. */
  function later(p, wake) { // a day off suggested from the usual one: up later, to bed a little later, training as soon after waking as usual if that's in the morning
    var W = mins(p.wake), B = mins(p.bed), T = mins(p.work), w = mins(wake) != null ? mins(wake) : W != null && W >= 180 && W < 600 ? Math.min(570, W + (W < 390 ? 120 : 90)) : 510;
    var gap = W != null && T != null && wrap(T - W) <= 180 ? wrap(T - W) : 150;
    return { wake: hhmm(w), bed: hhmm(B != null && B >= 1080 ? Math.max(B, Math.min(1425, B + 90)) : B != null ? B : 1410), work: hhmm(w + gap) };
  }
  function two(d) { var x = d.two735; if (!x) x = d.two735 = { on: false, days: [5, 6], set: {}, own: {} }; return x; }
  function weekendOnly(days) { return days.join() === '5,6'; }
  function twoNames(days) { return weekendOnly(days) ? ['Weekdays', 'Weekends'] : ['Workdays', 'Days off']; }
  function twoTrains(d) { var t = d.trainDays; return !Array.isArray(t) || t.some(function (i) { return two(d).days.indexOf(i) >= 0; }); }
  function twoTimes(d) {
    var x = two(d), t = Object.assign(later({ wake: d.wake5924, bed: d.bed5924, work: d.time }, x.set.wake), x.set), trains = twoTrains(d);
    if (wrap(mins(t.bed) - mins(t.wake)) < 8 * 60) t.bed = later({ wake: d.wake5924, bed: d.bed5924 }).bed;
    var g = derive(t.wake, t.bed, trains ? t.work : null, +d.duration || sessionLen()) || derive('08:30', '23:30', '11:00', 60);
    t.starts = place(g, x.own, t.wake) || g; return t;
  }
  function twoAsk(d) {
    var x = two(d), b = function (on, t) { return '<button type="button" class="' + (x.on === on ? 'on' : '') + '" aria-pressed="' + (x.on === on) + '" onclick="myday5925.two(' + on + ')">' + t + '</button>'; };
    return '<div class="two735"><b>Are your hours the same every day?</b><div class="seg735" role="group" aria-label="Are your hours the same every day?">' + b(false, 'Yes, the same') + b(true, 'No, some differ') + '</div>' +
      (x.on ? '<p>Which days are different? Tap them.</p>' + traindays735.row(x.days, 'myday5925.twoDay', 'Days with different hours') + '<h3>' + twoNames(x.days)[0] + '</h3>' : '') + '</div>';
  }
  function twoHours(d) {
    var x = two(d); if (!x.on) return '';
    var t = twoTimes(d), n = twoNames(x.days)[1], f = function (k, label) { return '<label>' + label + '<input type="time" data-two="' + k + '" value="' + E(t[k]) + '" onchange="myday5925.twoSet(\'' + k + '\',this.value)"></label>'; };
    var m = function (i) { return '<label>' + NAMES[i] + '<input type="time" data-two="' + i + '" value="' + E(t.starts[i]) + '" onchange="myday5925.twoSet(' + i + ',this.value)"></label>'; };
    return '<div class="two735 two735-b"><h3>' + n + '</h3><p>Suggested from your ' + twoNames(x.days)[0].toLowerCase() + '. Change anything that\u2019s off.</p><div class="grid7240">' + f('wake', 'Wake up') + f('bed', 'Bedtime') + (twoTrains(d) ? f('work', 'Training') : '') + '</div>' +
      '<details' + (twoOpen ? ' open' : '') + ' ontoggle="myday5925.twoOpen(this.open)"><summary>Meal times<small data-two="say">' + twoSay(t) + '</small></summary><div class="grid7240">' + [0, 2, 4, 1, 3, 5].map(m).join('') + '</div></details></div>';
  }
  function twoReview(d) { var x = d.two735; return x && x.on && twoTrains(d) ? ' (' + twoNames(x.days)[1].toLowerCase() + ' ' + nice(twoTimes(d).work) + ')' : ''; }
  var twoOpen = false;
  function twoSay(t) { return 'Breakfast ' + nice(t.starts[0]) + ', lunch ' + nice(t.starts[2]) + ', dinner ' + nice(t.starts[4]); }
  /* Redraw only this part, so the page doesn't jump. */
  function twoDraw() {
    var d = setup596().draft, a = document.querySelector('[data-two735="ask"]'), h = document.querySelector('[data-two735="hours"]');
    if (a) a.innerHTML = twoAsk(d); if (h) h.innerHTML = twoHours(d);
  }
  function twoShow() {
    var d = setup596().draft, h = document.querySelector('[data-two735="hours"]'); if (!h || !two(d).on) return;
    if (!!h.querySelector('[data-two="work"]') !== twoTrains(d)) return twoDraw();
    var t = twoTimes(d);
    h.querySelectorAll('input[data-two]').forEach(function (i) { var k = i.dataset.two; i.value = k in t ? t[k] : t.starts[+k]; });
    var s = h.querySelector('[data-two="say"]'); if (s) s.textContent = twoSay(t);
  }
  function twoOn(on) { var x = two(setup596().draft); x.on = !!on; save(); twoDraw(); }
  function twoDay(i) {
    var x = two(setup596().draft), at = x.days.indexOf(i);
    if (at >= 0 ? x.days.length < 2 : x.days.length > 5) return; // both sets need at least one day
    if (at >= 0) x.days.splice(at, 1); else x.days.push(i);
    x.days.sort(); save(); twoDraw();
  }
  function twoSet(k, v) {
    var d = setup596().draft, x = two(d), bag = typeof k === 'number' ? x.own : x.set, was = bag[k];
    if (mins(v) != null) bag[k] = v; else delete bag[k];
    var t = Object.assign(later({ wake: d.wake5924, bed: d.bed5924, work: d.time }, x.set.wake), x.set), bad = '';
    if (wrap(mins(t.bed) - mins(t.wake)) < 8 * 60) bad = 'Check the wake-up time and bedtime. Rep Your World plans for at least 8 hours awake.';
    else if (typeof k === 'number' && !place(derive(t.wake, t.bed, twoTrains(d) ? t.work : null, 60), x.own, t.wake)) bad = 'Meal times need to go in order through your day, from breakfast to evening snack.';
    if (bad) { if (was) bag[k] = was; else delete bag[k]; alert(bad); }
    save(); twoShow();
  }
  /* The two sets of hours as schedules, named for the days they cover. */
  function autoName(s) {
    var keys = Object.keys(s.list), auto = /^(Usual|Weekdays|Weekends|Workdays|Days off)$/;
    if (!s.list.off) { if (auto.test(nameOf('usual')) && s.list.usual) s.list.usual.name = 'Usual'; return; }
    var off = s.week.map(function (k, i) { return k === 'off' ? i : -1; }).filter(function (i) { return i >= 0; }), n = twoNames(off);
    if (auto.test(s.list.off.name)) s.list.off.name = n[1];
    if (s.list.usual && auto.test(s.list.usual.name || 'Usual')) s.list.usual.name = keys.length === 2 && off.length ? n[0] : 'Usual';
  }
  function twoSave(d) {
    var x = d.two735; if (!x || !x.on || !x.days.length) return;
    var s = ensureSched(), t = twoTimes(d), p = { wake: t.wake, bed: t.bed, work: t.work, own7240: Object.assign({}, x.own), auto5924: 1, name: 'Days off' };
    apply(p, t.starts); s.list.off = p; s.week = DAYS.map(function (_, i) { return x.days.indexOf(i) >= 0 ? 'off' : 'usual'; });
    autoName(s); rhythm();
  }
  function setupMeal(i, v) {
    var d = setup596().draft, was = d.own7240; d.own7240 = Object.assign({}, was);
    if (mins(v) != null) d.own7240[i] = v; else delete d.own7240[i];
    if (!place(derive(d.wake5924, d.bed5924, d.time, 60), d.own7240, d.wake5924)) { d.own7240 = was; alert('Meal times need to go in order through your day, from breakfast to evening snack.'); }
    save(); setupShow();
  }
  var field0 = typeof setupField596 === 'function' ? setupField596 : null;
  if (field0) setupField596 = function (k) {
    var out = field0.apply(this, arguments);
    try { if (/^(wake5924|bed5924|time|duration)$/.test(k)) setupShow(); } catch (e) { }
    return out;
  };
  var finish0 = setupFinish596;
  setupFinish596 = function () {
    var st = setup596(), was = st.completed, d = st.draft;
    // Set first: finishing draws Today, which would otherwise ask about times just picked.
    if (!was) try { rhythm().own7240 = Object.assign({}, d.own7240); } catch (e) { }
    var out = finish0.apply(this, arguments);
    try {
      if (!was && setup596().completed) {
        var r = rhythm(), W = mins(d.wake5924) != null ? d.wake5924 : '07:00', B = mins(d.bed5924) != null ? d.bed5924 : '22:00';
        r.wake = W; r.bed = B;
        var g = derive(W, B, r.work, +d.duration || sessionLen()), n = place(g, d.own7240, W);
        if (!n) delete r.own7240; // Today asks about the times
        if (apply(r, n || g)) { r.auto5924 = 1; twoSave(d); save(); render(); }
      }
    } catch (e) { console.warn('myday setup', e); }
    return out;
  };

  /* ---------- Profile → My day ---------- */
  var editKey = null, form = { own: {}, base: [] };
  /* The form always shows what Save will keep: meals not picked move on screen as the day changes. */
  function show() {
    var st = place(form.base, form.own, val('wake')); if (!st) return;
    st.forEach(function (t, i) { var x = document.getElementById('md_s' + i); if (x) x.value = t; });
  }
  function dayEdit() {
    if (![val('wake'), val('bed'), val('work')].every(function (t) { return mins(t) != null; })) return;
    form.base = derive(val('wake'), val('bed'), val('work'), sessionLen()) || form.base; show();
  }
  function mealEdit(i) { var v = val('s' + i); if (mins(v) == null) return; form.own[i] = v; show(); }
  function suggest() { form.own = {}; dayEdit(); }
  function ensureSched() {
    var r = rhythm();
    if (!r.sched5925 || !r.sched5925.list) r.sched5925 = { active: 'usual', list: { usual: { name: 'Usual' } }, week: DAYS.map(function () { return 'usual'; }), override: {} };
    var s = r.sched5925; s.week = s.week || DAYS.map(function () { return 'usual'; }); s.override = s.override || {};
    if (!s.list[s.active]) s.list[s.active] = { name: 'Usual' };
    return s;
  }
  function sheet() {
    var r = rhythm(), s = sched(), today0 = logicalDay(), cur = s ? s.active : 'usual';
    if (!editKey || (s ? !s.list[editKey] : editKey !== 'usual')) editKey = cur;
    var P = profileOf(editKey);
    var row = function (k, label, v) { return '<label>' + label + '<input id="md_' + k + '" type="time" value="' + E(v || '') + '" onchange="myday5924.day()"></label>'; };
    var keys = s ? Object.keys(s.list) : ['usual'];
    var h = '<div class="sheet522 md5924"><h2>My day</h2>' + traindays735.fold() + (keys.length < 2 ? more735(s, keys) : '');
    if (s) {
      h += '<p class="today5925">Today you\u2019re on <b>' + E(nameOf(cur)) + '</b>.</p><div class="chips5925" role="group" aria-label="Today\'s schedule">' +
        keys.map(function (k) { return '<button class="' + (k === cur ? '' : 'alt') + '" aria-pressed="' + (k === cur) + '" onclick="myday5925.today(\'' + k + '\')">' + E(nameOf(k)) + '</button>'; }).join('') +
        '</div><small>Hours change week to week? Tap today\'s schedule here, or set your usual week below.</small>' +
        '<h3 class="edit5925">Edit the hours for</h3><div class="tabs5925">' + keys.map(function (k) { return '<button class="' + (k === editKey ? 'on' : '') + '" onclick="myday5925.edit(\'' + k + '\')">' + E(nameOf(k)) + '</button>'; }).join('') + '</div>';
    } else {
      h += '<p>Set your day and pick a time for each meal. Meals you haven\'t picked a time for move with your day.</p>';
    }
    if (s && editKey !== 'usual') h += '<label>Name<input id="md_name" maxlength="24" value="' + E(nameOf(editKey)) + '"></label>';
    h += row('wake', 'Wake up', P.wake) + row('work', 'Usual training time', P.work) + row('bed', 'Bedtime', P.bed) +
      (s ? '<label>Workouts on these days (' + E(nameOf(editKey)) + ')<select id="md_train"><option value="">Train as usual, at the training time above</option><option value="move"' + (P.train5927 === 'move' ? ' selected' : '') + '>Move workouts to other days</option></select></label>' : '') +
      '<h3>Meal times</h3><div class="grid7240">' + (P.starts || []).map(function (t, i) { return '<label>' + NAMES[i] + '<input id="md_s' + i + '" type="time" value="' + E(t) + '" onchange="myday5924.meal(' + i + ')"></label>'; }).join('') + '</div>' +
      '<button class="alt wide" onclick="myday5924.suggest()">Suggest times for me</button>' +
      '<button class="wide" onclick="myday5924.save()">Save</button>';
    form = { own: picks(P), base: (P.starts || []).slice() };
    if (s) {
      h += '<h3>My week</h3><div class="week5925">' + DAYS.map(function (d, i) {
        return '<label>' + d + '<select id="md_w' + i + '">' + keys.map(function (k) { return '<option value="' + k + '"' + (s.week[i] === k ? ' selected' : '') + '>' + E(nameOf(k)) + '</option>'; }).join('') + '</select></label>';
      }).join('') + '</div><button class="alt wide" onclick="myday5925.week()">Save my week</button>';
      if (editKey !== 'usual') h += '<button class="alt wide" onclick="myday5925.remove(\'' + editKey + '\')">Remove ' + E(nameOf(editKey)) + '</button>';
    }
    if (keys.length === 2) h += more735(s, keys);
    h += '<small>Rep Your World also watches when you log meals. If you usually eat at a different time, your coach will offer to move it.</small></div>';
    sheet517(h);
  }
  function more735(s, keys) {
    return '<details class="add5925"><summary><span>' + (keys.length > 1 ? 'Add another schedule' : 'Different hours on some days<small>Weekends, days off or shifts</small>') + '</span></summary>' +
      '<p>Add another set of hours. Your coach switches to it on the days you choose.</p>' +
      Object.keys(TEMPLATES).filter(function (k) { return !(s && s.list[k]); }).map(function (k) {
        var t = template(k); return '<button class="alt wide" onclick="myday5925.add(\'' + k + '\')">' + (k === 'off' ? 'Weekends or days off' : t.name) + '<small>Up ' + nice(t.wake) + ' · bed ' + nice(t.bed) + '</small></button>';
      }).join('') + '</details>';
  }
  /* 7.35.0 weekends start from this person's own day, not from 8:30 for everyone */
  function template(k) { return k === 'off' ? Object.assign({}, TEMPLATES.off, later(profileOf('usual'))) : TEMPLATES[k]; }
  function val(id) { var el = document.getElementById('md_' + id); return el ? el.value : ''; }
  /* Note the day when this week's blocked days change, so earlier days keep their plan. */
  function stamp(change) {
    var dates = weekDates(), was = dates.map(blocked).join();
    var r = change();
    var s = sched(); if (s && dates.map(blocked).join() !== was) s.since5929 = logicalDay();
    return r;
  }
  function saveSheet() { return stamp(saveSheet0); }
  function saveSheet0() {
    var P = profileOf(editKey || 'usual'), wake = val('wake'), bed = val('bed'), work = val('work');
    if (![wake, bed, work].every(function (t) { return mins(t) != null; })) return alert('Enter a wake-up time, training time and bedtime.');
    if (wrap(mins(bed) - mins(wake)) < 8 * 60) return alert('Check your wake-up time and bedtime. Rep Your World plans for at least 8 hours awake.');
    var typed = NAMES.map(function (_, i) { return val('s' + i); });
    if (!typed.every(function (t) { return mins(t) != null; }) || typed.some(function (t, i) { return i && V(mins(t), wake) <= V(mins(typed[i - 1]), wake); }))
      return alert('Meal times need to go in order through your day, from breakfast to evening snack.');
    var nm = document.getElementById('md_name'); if (nm && nm.value.trim()) { var s = sched(); if (s && s.list[editKey]) s.list[editKey].name = nm.value.trim().slice(0, 24); }
    P.wake = wake; P.bed = bed; P.work = work;
    var tr = document.getElementById('md_train'); if (tr) { if (tr.value) P.train5927 = tr.value; else delete P.train5927; }
    apply(P, typed); P.own7240 = Object.assign({}, form.own); P.auto5924 = 1;
    sendTimes();
    rhythm(); save(); closeSheet517(); render();
  }
  function addSchedule(k) { return stamp(function () { return addSchedule0(k); }); }
  function addSchedule0(k) {
    var s = ensureSched(), t = TEMPLATES[k] && template(k); if (!t || s.list[k]) return;
    var p = { name: t.name, wake: t.wake, bed: t.bed, work: t.work }; if (t.train5927) p.train5927 = t.train5927;
    apply(p, derive(t.wake, t.bed, t.work, sessionLen())); p.auto5924 = 1; p.own7240 = {};
    s.list[k] = p;
    if (k === 'off') { s.week[5] = 'off'; s.week[6] = 'off'; }
    autoName(s); editKey = k; rhythm(); save(); sheet(); render();
  }
  function removeSchedule(k) { return stamp(function () { return removeSchedule0(k); }); }
  function removeSchedule0(k) {
    var r = base(), s = r && r.sched5925; if (!s || k === 'usual' || !s.list[k]) return;
    if (!confirm('Remove the ' + nameOf(k) + ' schedule?')) return;
    if (s.active === k) { load(r, s.list.usual || {}); s.active = 'usual'; }
    delete s.list[k];
    s.week = s.week.map(function (x) { return x === k ? 'usual' : x; });
    Object.keys(s.override).forEach(function (d) { if (s.override[d] === k) delete s.override[d]; });
    autoName(s); if (Object.keys(s.list).length < 2) delete r.sched5925;
    editKey = 'usual'; rhythm(); save(); sheet(); render();
  }
  function setToday(k) { return stamp(function () { return setToday0(k); }); }
  function setToday0(k) {
    var s = sched(); if (!s || !s.list[k]) return;
    // Mid-shift after midnight, "today" is both the shift's day and the calendar day: set both so the choice sticks.
    [logicalDay(), dateKey(new Date())].filter(function (d, i, a) { return a.indexOf(d) === i; }).forEach(function (d) {
      if (k === (s.week[weekIdx(d)] || 'usual')) delete s.override[d]; else s.override[d] = k;
    });
    // forget overrides older than two weeks
    var cut = new Date(); cut.setDate(cut.getDate() - 14); cut = dateKey(cut);
    Object.keys(s.override).forEach(function (x) { if (x < cut) delete s.override[x]; });
    rhythm(); editKey = s.active; save(); sheet(); render();
  }
  function saveWeek() { return stamp(saveWeek0); }
  function saveWeek0() {
    var s = sched(); if (!s) return;
    s.week = DAYS.map(function (_, i) { return val('w' + i) || 'usual'; }); autoName(s);
    rhythm(); save(); sheet(); render();
  }

  /* ---------- Step 2: learn from logged meals ---------- */
  function label(e) {
    var p = typeof e.planSlot === 'string' ? e.planSlot.split('|')[1] : '';
    if (p === 'Breakfast') return 0; if (p === 'Lunch') return 2; if (p === 'Dinner') return 4;
    if (p === 'Snack') return 'snack';
    return typeof e.rhythmSlot === 'number' ? e.rhythmSlot : null;
  }
  /* When was each main meal eaten, on past days that used today's schedule? Personal-clock minutes. */
  function observed(days) {
    var out = { 0: [], 2: [], 4: [] }, now = logicalDay(), s = sched(), want = s ? s.active : null, byDay = {};
    var rr = rhythm(), plan = function (m) { return V(mins(rr.starts[m]), rr.wake); };
    var first = new Date(); first.setDate(first.getDate() - days - 2); first = dateKey(first);
    Object.keys(S.meals || {}).forEach(function (k) {
      if (k < first) return;
      (S.meals[k] || []).forEach(function (e) {
        if (!e || !e.time || e.retro5924) return;
        var d = new Date(e.time); if (isNaN(d)) return;
        var L = logicalDayAt(d); if (!L || L >= now || (k !== L && k !== dateKey(d))) return;
        if (want && keyFor(L) !== want) return;
        (byDay[L] || (byDay[L] = [])).push({ m: vAt(d), l: label(e) });
      });
    });
    var oldest = new Date(); oldest.setDate(oldest.getDate() - days); oldest = dateKey(oldest);
    Object.keys(byDay).forEach(function (L) {
      if (L < oldest) return;
      var es = byDay[L].sort(function (a, b) { return a.m - b.m; }), occ = [];
      es.forEach(function (e) { var last = occ[occ.length - 1]; if (last && e.m - last.end <= 60) { last.end = e.m; last.ls.push(e.l); } else occ.push({ m: e.m, end: e.m, ls: [e.l] }); });
      if (occ.length < 2) return; // one burst of logging a day says when they logged, not when they ate
      // Main meals logged in their own window (or picked from the plan) are direct. A meal logged in a
      // snack window counts as the late meal before it or the early meal after it, whichever is missing
      // that day; if both are missing, the nearer planned time decides (the day's first meal is breakfast). If neither is missing, it was a snack.
      var direct = {};
      occ.forEach(function (o, idx) {
        var mains = o.ls.filter(function (l) { return MAINS.indexOf(l) >= 0; }).filter(function (l, i, a) { return a.indexOf(l) === i; });
        if (mains.length > 1) { o.skip = 1; return; }
        if (mains.length) { o.lab = mains[0]; direct[mains[0]] = 1; return; }
        if (o.ls.some(function (x) { return x === 'snack'; })) return;
        o.sn = o.ls.filter(function (x) { return x === 1 || x === 3 || x === 5; })[0];
        if (o.sn == null && idx === 0 && o.ls.indexOf(-1) >= 0) o.lab = 0; // before the breakfast window
      });
      var firstOcc = occ.filter(function (o) { return !o.skip; })[0];
      occ.forEach(function (o) {
        if (o.sn == null || o.lab != null) return;
        var opts = [o.sn - 1, o.sn + 1].filter(function (m) { return m <= 4 && !direct[m]; });
        // The day's first meal with no breakfast logged is a late breakfast, not an early lunch.
        if (opts.length === 2 && opts[0] === 0 && o === firstOcc) opts = [0];
        if (opts.length === 2) opts.sort(function (a, b) { return Math.abs(o.m - plan(a)) - Math.abs(o.m - plan(b)); });
        // An early meal needs a real gap after the meal before it; 90 minutes after breakfast is a snack.
        var before = occ.filter(function (x) { return x !== o && !x.skip && x.m < o.m && x.lab === opts[0] - 2; })[0];
        if (opts.length && opts[0] > o.sn && before && o.m - before.m < 120) opts = opts.slice(1);
        if (opts.length) o.lab = opts[0];
      });
      MAINS.forEach(function (m) {
        var hit = occ.filter(function (o) { return !o.skip && o.lab === m; })[0];
        if (hit) out[m].push(hit.m);
      });
    });
    return out;
  }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  function store() { return S.mealLearn5924 || (S.mealLearn5924 = { snooze: {} }); }
  function snoozeKey(m) { var s = sched(); return s && s.active !== 'usual' ? s.active + ':' + m : String(m); }

  /* Fit a moved main meal in (personal-clock minutes), re-placing the snacks around it. */
  function moved(starts, slot, to, also, p) {
    p = p || rhythm();
    var wake = p.wake, s = starts.map(function (t) { return V(mins(t), wake); });
    s[slot] = to; if (also != null) s[slot + 2] = also;
    if (s[1] < s[0] + 60 || s[1] > s[2] - 60) s[1] = (s[0] + s[2]) / 2;
    if (s[3] < s[2] + 60 || s[3] > s[4] - 60) s[3] = (s[2] + s[4]) / 2;
    if (s[5] < s[4] + 60) s[5] = s[4] + 120;
    var bedV = mins(p.bed) == null ? LATEST : V(mins(p.bed), wake);
    if (bedV > s[4] && s[5] > bedV - 15) s[5] = Math.max(s[4] + 30, bedV - 15);
    var o = order(s);
    return o && o[slot] === r15(to) ? o.map(function (v) { return fromV(v, wake); }) : null;
  }
  function suggestion() {
    if (!(typeof setup596 === 'function' && setup596().completed)) return null;
    var r = rhythm(), obs = observed(21), snooze = store().snooze || {}, best = null, t = logicalDay();
    MAINS.forEach(function (m) {
      var xs = obs[m]; if (xs.length < 5) return;
      if (snooze[snoozeKey(m)] && snooze[snoozeKey(m)] > t) return;
      var vs = function (i) { return V(mins(r.starts[i]), r.wake); };
      var med = r15(median(xs)), cur = vs(m);
      if (Math.abs(med - cur) < 45) return;
      var prev = m ? vs(m - 2) : -Infinity, next = m < 4 ? vs(m + 2) : Infinity, also = null;
      if (med < prev + 120 || med > 22 * 60 + 45) return;
      if (med > next - 120) {
        var after = m + 4 <= 4 ? vs(m + 4) : Infinity;
        also = r15(med + 180);
        if (obs[m + 2] && obs[m + 2].length >= 5 || also > after - 120 || also > 22 * 60 + 45) return;
      }
      var starts = moved(r.starts, m, med, also); if (!starts) return;
      if (!best || Math.abs(med - cur) > Math.abs(best.to - best.from)) best = { slot: m, from: cur, to: med, also: also, days: xs.length, starts: starts };
    });
    return best;
  }
  function card() {
    var app = document.getElementById('app');
    if (!app || tab !== 'Home' || (typeof entryMode !== 'undefined' && entryMode === 'live') || document.getElementById('learn5924')) return;
    var f = fit(), g = f ? null : ask(), s = f || g ? null : suggestion(); if (!f && !g && !s) return;
    if (f || g) { var top = app.firstElementChild; if (top && top.nextSibling) top.insertAdjacentHTML('afterend', f ? fitCard(f) : askCard(g)); else app.insertAdjacentHTML('afterbegin', f ? fitCard(f) : askCard(g)); return; }
    var wake = rhythm().wake, n = NAMES[s.slot].toLowerCase(), from = nice(fromV(s.from, wake)), to = nice(fromV(s.to, wake));
    var h = '<section id="learn5924" class="learn5924"><small>YOUR MEAL TIMES</small>' +
      '<p>You usually have ' + n + ' around <b>' + to + '</b>. Your plan says ' + from + '.' +
      (s.also != null ? ' ' + NAMES[s.slot + 2] + ' would move to ' + nice(fromV(s.also, wake)) + ' to leave room.' : '') + '</p>' +
      '<div class="line"><button onclick="myday5924.accept(' + s.slot + ',' + s.to + ',' + (s.also == null ? 'null' : s.also) + ')">Move ' + n + ' to ' + to + '</button>' +
      '<button class="alt" onclick="myday5924.keep(' + s.slot + ')">Keep ' + from + '</button></div></section>';
    var first = app.firstElementChild;
    if (first && first.nextSibling) first.insertAdjacentHTML('afterend', h); else app.insertAdjacentHTML('afterbegin', h);
  }
  function accept(slot, to, also) {
    var r = rhythm(), starts = moved(r.starts, slot, to, also); if (!starts) return;
    var own = picks(r); own[slot] = starts[slot]; if (also != null) own[slot + 2] = starts[slot + 2];
    r.starts = starts; r.own7240 = own;
    var st = store(); (st.moves || (st.moves = [])).push({ date: logicalDay(), slot: slot, to: starts[slot], also: also == null ? null : starts[slot + 2] });
    save(); render();
  }
  function keep(slot) {
    var d = new Date(); d.setDate(d.getDate() + 30);
    store().snooze[snoozeKey(slot)] = dateKey(d); save(); render();
  }

  /* ---------- Today and Profile entries ---------- */
  function todayLine() {
    var app = document.getElementById('app'), s = sched();
    if (!s || !app || tab !== 'Home' || (typeof entryMode !== 'undefined' && entryMode === 'live') || document.getElementById('shift5925')) return;
    var r = rhythm(), mv = movedInfo(), i = weekIdx(logicalDay()), note = '';
    if (mv[i] === -1) note = ' · no free day left this week for today\u2019s workout';
    else if (blocked(logicalDay()) && HEAVY(schedule0()[i])) note = ' · workout moved to another day';
    else if (mv[i] > 0) note = ' · ' + ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][mv[i] - 1] + '\u2019s workout moved here';
    // 7.35.0 a regular week needs only a quiet line; a moved workout or a schedule tapped for today keeps the card
    var plain = !note && !(s.override || {})[logicalDay()] && Object.keys(s.list).every(function (k) { return k === 'usual' || k === 'off'; });
    var h = '<section id="shift5925" class="shift5925' + (plain ? ' plain735' : '') + '"><span>' + (plain ? '' : 'Today: ') + '<b>' + E(nameOf(s.active)) + '</b> · up ' + E(nice(r.wake)) + ' · bed ' + E(nice(r.bed)) + E(note) + '</span>' +
      '<button class="alt" onclick="myday5924.open()">Change</button></section>';
    var first = app.firstElementChild;
    if (first && first.nextSibling) first.insertAdjacentHTML('afterend', h); else app.insertAdjacentHTML('afterbegin', h);
  }
  function profileRow() {
    var list = document.querySelector('.ph524 .list524'); if (!list || document.getElementById('row5924')) return;
    var r = rhythm(), s = sched(), b = document.createElement('button');
    b.id = 'row5924'; b.setAttribute('onclick', 'myday5924.open()');
    var tn = traindays735.own() ? '' : traindays735.current().length + ' training days · ';
    var sub = tn + (s ? Object.keys(s.list).map(nameOf).join(' and ') + ' hours'
      : 'up ' + nice(r.wake) + ' · bed ' + nice(r.bed) + ' · breakfast ' + nice(r.starts[0]));
    if (!tn) sub = sub.charAt(0).toUpperCase() + sub.slice(1);
    b.innerHTML = '<div>My day<span>' + E(sub) + '</span></div>';
    var act = [].filter.call(list.children, function (x) { return /^My activity/.test(x.textContent.trim()); })[0];
    if (act) act.after(b); else list.appendChild(b);
  }

  var render0 = render;
  render = function () {
    try { refit(); } catch (e) { console.warn('myday refit', e); }
    var out = render0.apply(this, arguments);
    try { card(); todayLine(); if (tab === 'Profile') profileRow(); } catch (e) { console.warn('myday', e); }
    return out;
  };

  /* 7.24.0: the next meal follows this person's meal times, not fixed hours after waking. */
  if (typeof nextMeal522 === 'function') nextMeal522 = function () {
    var e = today(), st = rhythm().starts, now = now58(), at = function (i) { return minute58(st[i]); };
    var o = now < at(2) - 120 ? 0 : now < at(2) + 120 ? 1 : now < at(4) - 120 ? 2 : 3, order = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
    for (; o < 4; o++) {
      if ((S.meals[e] || []).some(function (m) { return m.planSlot === e + '|' + order[o]; }) || slotStatus(e, order[o])) continue;
      var x = planned(e, order[o]); if (x) return { type: order[o], x: x };
    }
    return null;
  };

  /* The older meal-times form: times changed there are picks too. */
  if (typeof saveRhythm58 === 'function') {
    var saveRhythm0 = saveRhythm58;
    saveRhythm58 = function () {
      var r = rhythm(), was = r.starts, own = picks(r), out = saveRhythm0.apply(this, arguments);
      if (r.starts !== was) { r.starts.forEach(function (t, i) { if (t !== was[i]) own[i] = t; }); r.own7240 = own; save(); }
      return out;
    };
  }

  /* Reminder quiet hours: from 30 minutes before bedtime to wake-up, unless the person set their own. */
  function quiet(prefs) {
    prefs = prefs || {};
    var own = prefs.quietEdited5926 || (prefs.quietFrom && prefs.quietFrom !== '21:30') || (prefs.quietTo && prefs.quietTo !== '07:00');
    if (own && mins(prefs.quietFrom) != null && mins(prefs.quietTo) != null) return [prefs.quietFrom, prefs.quietTo];
    var r = rhythm(), w = mins(r.wake), b = mins(r.bed);
    if (w == null || b == null) return [prefs.quietFrom || '21:30', prefs.quietTo || '07:00'];
    return [hhmm(b - 30), hhmm(w)];
  }
  window.quiet5926 = quiet;

  var api = {
    schedule: moveSessions, v: V, now: function () { rhythm(); return vAt(new Date()); }, at: vAt, logicalDay: logicalDay, logicalDayAt: logicalDayAt, keyFor: keyFor, derive: derive, observed: observed, suggestion: suggestion, moved: moved,
    open: function () { editKey = null; sheet(); }, save: saveSheet, meal: mealEdit, day: dayEdit, suggest: suggest, setupMeal: setupMeal, place: place, asked: asked,
    accept: accept, keep: keep, fit: fitAnswer, fitNow: function () { return fit() || ask(); }, refit: refit, add: addSchedule, remove: removeSchedule, today: setToday, week: saveWeek,
    edit: function (k) { editKey = k; sheet(); }, redraw: sheet, setupShow: setupShow,
    on: function (date) { return profileOf(keyFor(date)); }, two: twoOn, twoDay: twoDay, twoSet: twoSet, twoReview: twoReview, twoOpen: function (v) { twoOpen = v; }
  };
  window.myday5924 = api;
  window.myday5925 = api;
  window.logicalDay5925 = logicalDay;
})();
