/* 6.5.0 Three coaching levels: Full coach, Partial and On my own.
   - Full coach: the coach plans workouts and meals, checks in, talks you through workouts and follows up
     when a log is missing. As before.
   - Partial: advice, targets and safety notes, and the daily check-in, but no "your meal log is empty"
     follow-ups. You choose who plans workouts and who plans meals.
   - On my own: you plan both (My week and My meals). MyFit tracks logs, progress and groceries. The coach
     doesn't start check-ins, voice lines or check-in reminders; safety warnings still show, and the Coach
     tab is there for questions.
   Asked at the end of choosing a coach in setup, and changed from Profile ("Coaching"), Today's More list
   or settings. Builds on the self-serve planning (S.self543). Data: S.coachLevel630. */
(function () {
  if (window.coachLevel630) return;
  var LV = ['full', 'partial', 'own'];
  var NAME = { full: 'Full coach', partial: 'Partial', own: 'On my own' };
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function st() { return safe(function () { return S; }, null); }
  function self() { var s = st(); return (s && s.self543) || {}; }
  function done() { return safe(function () { return setup596().completed; }, false); }
  function level() {
    var s = st(); if (!s) return 'full';
    if (LV.indexOf(s.coachLevel630) >= 0) return s.coachLevel630;
    var x = self(); return x.wk && x.food ? 'own' : x.wk || x.food ? 'partial' : 'full';
  }
  function coach() {
    return safe(function () {
      if (!done()) { var c = +setup596().draft.coach; if (c >= 0) return String(character58(Math.floor(c / 4), c % 4)[0]).split(' ')[0]; }
      return String(character58()[0]).split(' ')[0];
    }, 'Your coach') || 'Your coach';
  }
  function mode(wk, food) { safe(function () { self543.mode(wk ? 1 : 0, food ? 1 : 0); }); }
  function store() { safe(function () { save(); }); }

  function set(lv, quiet) {
    var s = st(); if (!s || LV.indexOf(lv) < 0) return;
    s.coachLevel630 = lv;
    if (!done()) { s.coachLevelPending630 = 1; store(); if (!quiet) safe(function () { render(); }); return; }
    var x = self();
    if (lv === 'full') mode(0, 0);
    else if (lv === 'own') mode(1, 1);
    else mode(x.wk ? 1 : 0, x.food ? 1 : 0);
    store();
    if (!quiet) { sheet(); safe(function () { render(); }); }
  }
  function part(which, mine) {
    var x = self(), wk = which === 'wk' ? mine : x.wk, food = which === 'food' ? mine : x.food;
    mode(wk, food);
    var s = st(); s.coachLevel630 = wk && food ? 'own' : 'partial';
    store(); sheet(); safe(function () { render(); });
  }

  /* ---------- the choice ---------- */
  function cards(lv, compact) {
    var c = coach();
    var D = {
      full: c + ' plans your workouts and meals, checks in each day, talks you through workouts and follows up when you miss a log.',
      partial: c + ' gives advice, targets and safety notes, with a daily check-in and no follow-up nudges. You choose who plans each part.',
      own: 'You plan your own workouts and meals. Rep Your World tracks your logs, progress and groceries. ' + c + ' stays quiet unless you ask; safety warnings still show.'
    };
    return '<div class="cl630' + (compact ? ' compact' : '') + '">' + LV.map(function (k) {
      return '<button type="button" class="cl630-opt' + (k === lv ? ' on' : '') + '" onclick="coachLevel630.set(\'' + k + '\')"><b>' + NAME[k] + '</b><small>' + E(D[k]) + '</small></button>';
    }).join('') + '</div>';
  }
  function sheet() {
    var lv = level(), x = self();
    var h = '<div class="cl630-sheet"><h2>How much coaching do you want?</h2>' + cards(lv);
    if (lv === 'partial') {
      var seg = function (k, on) {
        return '<div class="cl630-seg"><button class="' + (!on ? 'on' : '') + '" onclick="coachLevel630.part(\'' + k + '\',0)">' + E(coach()) + ' plans</button><button class="' + (on ? 'on' : '') + '" onclick="coachLevel630.part(\'' + k + '\',1)">I plan</button></div>';
      };
      h += '<h3>Workouts</h3>' + seg('wk', x.wk) + '<h3>Meals</h3>' + seg('food', x.food);
    }
    if (x.wk) h += '<button class="wide" onclick="closeSheet517();window.monthplan650?monthplan650.open():openMainTab(\'Workout\')">Plan my workouts</button>';
    if (x.food) h += '<button class="wide" onclick="closeSheet517();window.mealmonth660?mealmonth660.open():openMainTab(\'Food\')">Plan my meals</button>';
    h += '<p class="cl630-note">Switching never deletes anything. Your coach\u2019s plan comes back as it was if you switch back.</p>' +
      '<button class="wide alt" onclick="closeSheet517()">Close</button></div>';
    safe(function () { sheet517(h); });
  }

  /* Setup: asked on the coach step, applied once setup is finished. */
  if (typeof roster597 === 'function') {
    var r0 = roster597;
    roster597 = function () {
      var h = r0.apply(this, arguments);
      if (done()) return h;
      return h + '<section class="cl630-setup"><h3>How much coaching do you want?</h3>' + cards(level(), true) + '<p class="cl630-note">You can change this any time at the Front Desk.</p></section>';
    };
  }
  if (window.self543 && typeof self543.answer === 'function') {
    var a0 = self543.answer;
    self543.answer = function (w) { var s = st(); if (s) s.coachLevel630 = w ? 'own' : 'full'; return a0.apply(this, arguments); };
  }

  /* ---------- quieter coaching ---------- */
  // "Your meal log is empty" and "no workout yet" follow-ups: Full coach only.
  if (typeof needs522 === 'function') {
    var n0 = needs522;
    needs522 = function () { return level() === 'full' ? n0.apply(this, arguments) : null; };
  }
  // Scheduled check-ins (morning, meal, workout): not On my own.
  // (The app's timer holds the original check-in runner, so this wraps the "which check-in is due" step it calls.)
  if (typeof dueCheckin514 === 'function') {
    var c0 = dueCheckin514;
    dueCheckin514 = function () { return level() === 'own' ? null : c0.apply(this, arguments); };
  }
  // Voice lines the coach starts by itself: not On my own.
  if (typeof coachSay514 === 'function') {
    var s0 = coachSay514;
    coachSay514 = function () { return level() === 'own' ? false : s0.apply(this, arguments); };
  }
  // Check-in reminders: not On my own. Meal and workout reminders stay as set.
  if (typeof schedule527 === 'function') {
    var p0 = schedule527;
    window.schedule527 = schedule527 = function () {
      var r = p0.apply(this, arguments);
      try { if (level() === 'own' && r && r.items) r = Object.assign({}, r, { items: r.items.filter(function (i) { return i.kind !== 'checkin'; }) }); } catch (e) { }
      return r;
    };
  }

  /* Apply a choice made during setup once setup is complete. */
  if (typeof render === 'function') {
    var rr = render;
    render = function () {
      var s = st();
      if (s && s.coachLevelPending630 && done()) { delete s.coachLevelPending630; set(s.coachLevel630 || 'full', true); }
      return rr.apply(this, arguments);
    };
  }

  var css = document.createElement('style');
  css.textContent =
    '.cl630{display:grid;gap:8px;margin:10px 0}.cl630-opt{display:block;width:100%;text-align:left;background:var(--k-1b2721,#1b2721);border:2px solid var(--k-2d3d33,#2d3d33);border-radius:16px;padding:12px 14px;color:var(--k-eef5ef,#eef5ef)}' +
    '.cl630-opt b{display:block;font-size:18px;margin-bottom:4px}.cl630-opt small{display:block;font-size:15px;line-height:1.4;color:var(--k-c5d6c9,#c5d6c9)}' +
    '.cl630-opt.on{border-color:var(--k-a5ef91,#a5ef91);background:var(--k-1f3326,#1f3326)}.cl630-opt.on b{color:var(--k-a5ef91,#a5ef91)}.cl630.compact .cl630-opt small{font-size:14px}' +
    '.cl630-sheet h2{margin:0 0 4px;font-size:24px}.cl630-sheet h3{margin:14px 0 6px;font-size:15px;letter-spacing:.6px;text-transform:uppercase;color:var(--k-c5d6c9,#c5d6c9)}' +
    '.cl630-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--k-101714,#101714);border-radius:14px;padding:4px}.cl630-seg button{border:0;border-radius:11px;padding:10px;background:transparent;color:var(--k-c5d6c9,#c5d6c9);font-weight:800;font-size:15px}.cl630-seg button.on{background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714)}' +
    '.cl630-sheet .wide{margin-top:10px}.cl630-note{color:var(--k-c5d6c9,#c5d6c9);font-size:14px;margin:12px 0 0}.cl630-setup{margin-top:18px}.cl630-setup h3{font-size:19px;margin:0 0 4px}';
  document.head.appendChild(css);

  window.coachLevel630 = { level: level, set: set, part: part, sheet: sheet, label: function () { return NAME[level()]; } };
})();
