/* Rep Your World 7.54.0 - Time to change exercises.
   After the last set of an exercise the app gave the normal rest (60 to 180 seconds) and then beeped "go", and tapping
   "All done" gave no time at all. In a gym you still have to wipe down, put the weights back, walk over and set up. Now the
   gap between two exercises has its own countdown: 3 minutes in a gym and 2 anywhere else, never less than the coach's
   rest, with "+1 min" and "I'm ready" on the card. The usual length is under More in a workout.
   on() is worked out from the workout itself (resting, and either every set of this exercise is in or none is yet), so it
   survives closing the app. Back-off sets use the same bar, so they keep the normal rest.
   est() is the time a list of moves really takes with the coach's rests, these gaps and the warm-up sets (warmstep.js). shortday.js fits the workout to
   it and the minutes people see use it, so the time picked is still the time you get. Loads before livequick.js. */
(function () {
  'use strict';
  if (window.changeover754 || typeof entrySave !== 'function') return;
  var PICK = [2, 3, 4, 5], lastAt = 0, hand = false, until = 0; // until: the countdown set here, so going back to a half-done exercise shows it too
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function gym() { return safe(function () { return trainingEquipment().location === 'gym'; }, true); }
  /* a new choice counts at once for the countdown, and from the next day for the plan, so no sets vanish mid-workout */
  function mins(plan) {
    var c = safe(function () { return S.change754; }, null), usual = gym() ? 3 : 2;
    if (!c || PICK.indexOf(c.m) < 0) return usual;
    return plan && c.d === today() ? (PICK.indexOf(c.was) < 0 ? usual : c.was) : c.m;
  }
  function live() { return typeof entryMode !== 'undefined' && entryMode === 'live'; }
  function resting() { return safe(function () { return restUntil; }, 0) > Date.now(); }
  function count(n) { return safe(function () { return loggedSetCount(S, today() + '|' + n); }, 0) || 0; }
  function rows() { return safe(function () { return livePlan(); }, null) || []; }
  function row(n) { return rows().find(function (r) { return r[0] === n; }); }
  function next(n) { return rows().find(function (r) { return r[0] !== n && count(r[0]) < Number(r[1]); }); }
  function same(a, b) { return b === a + ' back-off sets' || a === b + ' back-off sets'; }
  /* "X back-off sets" follow X on the same bar or machine */
  function stays(n) { return / back-off sets$/i.test(n) && count(n.replace(/ back-off sets$/i, '')) > 0; }
  function on() {
    if (!live() || !resting() || !entryExercise) return false;
    if (until && restUntil === until) return true;
    var c = count(entryExercise), r = row(entryExercise), nx;
    if (!c) return !stays(entryExercise) && !safe(function () { return warmup687.warmups(entryExercise).length; }, 0); // warming up: you're there
    nx = r && c >= Number(r[1]) && next(entryExercise);
    return !!nx && !same(entryExercise, nx[0]);
  }
  /* the last set of an exercise is in */
  function start(name) {
    lastAt = Date.now();
    var r = row(name), nx = next(name); if (!live() || !r || !nx) return;
    var rest = safe(function () { return coachrules61.rest(r); }, 90);
    if (same(name, nx[0])) { if (!resting()) restUntil = lastAt + rest * 1000; return; }
    until = restUntil = Math.max(restUntil || 0, lastAt + Math.max(mins() * 60, rest) * 1000);
  }
  function mark() { lastAt = Date.now(); }
  function add() { if (on()) until = restUntil += 60000; }
  function ready() { hand = true; restUntil = 0; }
  function set(m) {
    if (PICK.indexOf(m) < 0) return; var was = mins(), c = S.change754;
    S.change754 = { m: m, was: c && c.d === today() ? c.was : was, d: today() };
    if (!save()) { if (c) S.change754 = c; else delete S.change754; return; }
    if (on()) until = restUntil += (m - was) * 60000;
  }
  /* going to another exercise yourself while resting is a move too */
  if (typeof chooseLiveExercise === 'function') {
    var choose0 = chooseLiveExercise;
    window.chooseLiveExercise = chooseLiveExercise = function (n) {
      if (n && n !== entryExercise && live() && resting() && lastAt && !count(n) && !stays(n)) until = restUntil = Math.max(restUntil, lastAt + mins() * 60000);
      return choose0.apply(this, arguments);
    };
  }
  /* planks and other rounds are ticked off with their own button */
  if (typeof logTimedRound === 'function') {
    var round0 = logTimedRound;
    window.logTimedRound = logTimedRound = function (d) {
      var n = entryExercise, before = count(n), out = round0.apply(this, arguments), r = row(n);
      if (d > 0 && live() && r && before < Number(r[1]) && count(n) >= Number(r[1])) { start(n); if (window.liveQuick725) safe(liveQuick725.paint); }
      return out;
    };
  }

  /* ---------- how long it takes ---------- */
  function real(l) {
    var t = 0, gap = mins(true) * 60;
    l.forEach(function (r, i) {
      var p = String(r).split('|'), n = Math.max(1, +p[1] || 1), q = String(p[2] || ''), m = q.match(/(\d+)\s*min/), nums = (q.match(/\d+/g) || [10]).map(Number);
      var rest = safe(function () { return coachrules61.rest(p); }, 90), quick = safe(function () { return shortday728.quick(p[0], i); }, null);
      if (quick) rest = Math.min(rest, quick.rest);
      if (m) t += n * +m[1] * 60;
      else {
        var top = nums.length > 1 ? nums[1] : nums[0], one = /sec/.test(q) ? top : (nums[0] + top) / 2 * 3.5;
        t += n * (one * (/side/.test(q) ? 2 : 1) + 10) + (n - 1) * rest;
      }
      if (i < l.length - 1) t += same(p[0], String(l[i + 1]).split('|')[0]) ? rest : Math.max(gap, rest);
    });
    return t / 60 + safe(function () { return warmstep754.minutes(l); }, 0);
  }
  function est(l) { var a = intensity550.est(l); return safe(function () { return Math.max(a, real(l)); }, a); }

  /* ---------- the card, and the setting under More ---------- */
  function button(cls, label, say, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; if (say) b.setAttribute('aria-label', say); b.addEventListener('click', fn); return b; }
  function card(after) {
    var d = document.createElement('div'); d.className = 'lq-move'; d.hidden = true;
    d.innerHTML = '<p role="timer"><b></b><span></span></p>';
    d.append(button('alt', '+1 min', 'Add one minute', function () { add(); after(); }), button('lq-go', 'I\u2019m ready', '', function () { ready(); after(); }));
    return d;
  }
  /* true when the card just closed by itself */
  function draw(d) {
    if (!d) return false; var o = on(), shut = !d.hidden && !o && !hand; // closed by itself, not by "I'm ready"
    hand = false;
    if (d.hidden === o) d.hidden = !o;
    if (o) {
      var s = Math.max(0, Math.ceil((restUntil - Date.now()) / 1000)), t = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), b = d.querySelector('b'), w = d.querySelector('span'), say = gym() ? 'to wipe down and move' : 'to set up the next one';
      if (b.textContent !== t) b.textContent = t; if (w.textContent !== say) w.textContent = say;
    }
    return shut;
  }
  function setting(after) {
    var d = document.createElement('div'), k = document.createElement('div'); d.className = 'lq-gap'; k.setAttribute('role', 'group'); k.setAttribute('aria-label', 'Time between exercises');
    d.innerHTML = '<h3>Time between exercises</h3>';
    var show = function () { [].forEach.call(k.children, function (b) { var y = +b.dataset.m === mins(); b.className = y ? 'on' : 'alt'; b.setAttribute('aria-pressed', y); }); };
    PICK.forEach(function (m) { var b = button('alt', m + ' min', m + ' minutes', function () { set(m); show(); after(); }); b.dataset.m = m; k.append(b); });
    show(); d.append(k); var s = document.createElement('small'); s.textContent = 'Includes your rest after the last set.'; d.append(s);
    return d;
  }
  var css = document.createElement('style');
  css.textContent = [
    '#app #entryPanel.lqf .lq-move { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 8px; padding: 10px 10px 10px 14px; border-radius: 18px; background: var(--k-22382a,#22382a); border: 2px solid var(--k-a5ef91,#a5ef91); }',
    '#app #entryPanel.lqf .lq-move p { margin: 0; min-width: 0; } #app #entryPanel.lqf .lq-move b { display: block; font-size: 30px; line-height: 1.05; font-variant-numeric: tabular-nums; color: var(--k-a5ef91,#a5ef91); } #app #entryPanel.lqf .lq-move span { display: block; text-wrap: balance; font-size: 15px; line-height: 1.2; color: var(--k-eef5ef,#eef5ef); }',
    '#app #entryPanel.lqf .lq-move button { width: auto; min-height: 50px; padding: 0 13px; font-size: 16px; white-space: nowrap; } #app #entryPanel.lqf .lq-move .lq-go { background: var(--k-a5ef91,#a5ef91); color: var(--k-101714,#101714); font-weight: 700; }',
    '#app #entryPanel.lqf .lq-gap { padding: 14px 16px; border: 1px solid var(--k-304238,#304238); border-radius: 18px; } #app #entryPanel.lqf .lq-gap h3 { margin: 0 0 10px; font-size: 17px; } #app #entryPanel.lqf .lq-gap > div { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; } #app #entryPanel.lqf .lq-gap button { width: auto; min-height: 48px; padding: 0 4px; font-size: 16px; white-space: nowrap; } #app #entryPanel.lqf .lq-gap small { display: block; margin-top: 10px; font-size: 15px; color: var(--k-c5d6c9,#c5d6c9); }',
    '@media (max-width: 350px) { #app #entryPanel.lqf .lq-move { padding: 8px 8px 8px 12px; gap: 6px; } #app #entryPanel.lqf .lq-move b { font-size: 26px; } #app #entryPanel.lqf .lq-move span { font-size: 14px; } #app #entryPanel.lqf .lq-move button { padding: 0 9px; font-size: 15px; } }'
  ].join('\n');
  document.head.append(css);
  window.changeover754 = { on: on, start: start, mark: mark, mins: mins, set: set, add: add, ready: ready, est: est, real: real, card: card, draw: draw, setting: setting };
})();
