/* Rep Your World 7.46.0 Staying with it (Release 7 of the setup-findings plan). Loaded last.
   1. Weekly weigh-in card on Today: due 7 days after the last weight; one prefilled box, + / - 0.5 lb, one Save button.
      Saves like the Profile weight entry (S.measure gets { date, v: [weight, '', '', '', ''] }). "Not today" hides it for 2 days.
   2. Sunday coach note on Today (Monday too, if Sunday was missed): what you did, one win, one focus for next week.
      Only shown when the week had some activity. S.sun746 = the week-end date that was dismissed.
   3. The end of setup asks, once, whether to turn on coach reminders (S.rem746 = date asked). Skipped when reminders are
      already on, the phone cannot do them, the reminder server is not set up, or this is a Practice profile.
   4. Welcome back: after 5 or more days with no workout, cardio or other activity, food log, check-in or weigh-in, Today opens with a welcome-back
      card (S.wb746 = date it was dismissed). restday.js keeps its own lighter-weights note for 8+ days off. */
(function () {
  'use strict';
  if (window.staying746 || typeof render !== 'function') return;
  var safe = function (f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };

  function tdy() { return safe(function () { return today(); }, new Date().toISOString().slice(0, 10)); }
  function add(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dd(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function dow(k) { return (new Date(k + 'T12:00:00').getDay() + 6) % 7; } /* Monday = 0, Sunday = 6 */
  function coach() { return safe(function () { return first522(); }, 'Your coach'); }
  function done() { return safe(function () { return !!(S.setup596 && S.setup596.completed); }, false); }
  function practice() {
    return safe(function () {
      var m = JSON.parse(localStorage.getItem('myfit-practice-v1') || 'null'), d = readProfileDirectory();
      return !!(m && d && d.active === m.practice);
    }, false);
  }
  function lb(n) { return (Math.round(n * 10) / 10) + ' lb'; }

  /* ---------- what happened, by date ---------- */
  function workoutDates() {
    var o = {};
    safe(function () { Object.keys(S.work || {}).forEach(function (k) { if ((+S.work[k].sets || 0) > 0) o[k.split('|')[0]] = 1; }); });
    return o;
  }
  /* 7.46.1 cardio, sport and other logged activity: someone who runs every day has not been away */
  function activityDates() { var o = {}; safe(function () { ((S.activity5324 && S.activity5324.log) || []).forEach(function (x) { if (x && x.date) o[x.date] = 1; }); }); return o; }
  function mealDates() { var o = {}; safe(function () { Object.keys(S.meals || {}).forEach(function (d) { if ((S.meals[d] || []).length) o[d] = 1; }); }); return o; }
  function checkDates() { var o = {}; safe(function () { Object.keys(S.checkin518 || {}).forEach(function (d) { o[d] = 1; }); }); return o; }
  function weighs() { return safe(function () { return weighIns518(); }, []); }
  function lastActive(before) {
    var best = '';
    [workoutDates(), activityDates(), mealDates(), checkDates()].forEach(function (o) { Object.keys(o).forEach(function (d) { if (d < before && d > best) best = d; }); });
    weighs().forEach(function (w) { if (w.date < before && w.date > best) best = w.date; });
    return best;
  }

  /* ---------- welcome back ---------- */
  function away() {
    var t = tdy(), last = lastActive(t);
    if (!last) return 0;
    var n = dd(last, t);
    return n >= 5 ? n : 0;
  }
  function welcomeHtml(n) {
    var h = '<h3>Welcome back</h3><p>It has been ' + n + ' days. Nothing is lost: your plan, your history and your weights are all here.</p>' +
      '<p>' + E(coach()) + ' says: today is a fresh start. ' + (n >= 8 ? 'Your first workout is about 10% lighter so your body can settle back in.' : 'Start with whatever feels doable, even a short session.') + '</p>' +
      '<div class="s746-b"><button class="wide" onclick="staying746.wb()">Thanks, let\u2019s go</button></div>';
    return h;
  }

  /* ---------- weekly weigh-in ---------- */
  function weighDue() {
    var t = tdy(), w = weighs(); if (!w.length) return null;
    var last = w[w.length - 1], gap = dd(last.date, t);
    if (gap < 7) return null;
    if (safe(function () { return S.wi746 && S.wi746.hide >= t; }, false)) return null;
    return { last: last, gap: gap, prev: w.length > 1 ? w[w.length - 2] : null };
  }
  var draft = null;
  function weighHtml(d) {
    var v = draft != null ? draft : d.last.w;
    return '<h3>Weekly weigh-in</h3><p>Your last weight was ' + lb(d.last.w) + ' (' + (d.gap === 1 ? 'yesterday' : d.gap + ' days ago') + '). Same time of day, same scale if you can.</p>' +
      '<div class="s746-w"><button class="s746-s" aria-label="0.5 lb less" onclick="staying746.nudge(-0.5)">\u2212</button>' +
      '<input id="s746w" type="number" inputmode="decimal" step="0.1" min="60" max="700" value="' + E(v) + '" aria-label="Weight in pounds" oninput="staying746.typed(this.value)"><span class="s746-u">lb</span>' +
      '<button class="s746-s" aria-label="0.5 lb more" onclick="staying746.nudge(0.5)">+</button></div>' +
      '<div class="s746-b"><button class="wide" onclick="staying746.save()">Save my weight</button> <button class="alt" onclick="staying746.later()">Not today</button></div>';
  }
  function typed(v) { draft = v; }
  function nudge(n) {
    var i = document.getElementById('s746w'); if (!i) return;
    var v = Math.round(((+i.value || safe(function () { return latestWeight518(); }, 0)) + n) * 10) / 10;
    if (v < 60) v = 60; i.value = String(v); draft = i.value;
  }
  function save() {
    var i = document.getElementById('s746w'), w = i ? +i.value : 0;
    if (!(w >= 60 && w <= 700)) { safe(function () { toast('Type your weight in pounds, like 182.4.'); }); return; }
    var prev = safe(function () { return latestWeight518(); }, 0), t = tdy();
    var m = safe(function () { return S.measure.filter(function (x) { return x.date === t; })[0]; }, null);
    if (m && m.v) m.v[0] = String(w); else S.measure.push({ date: t, v: [String(w), '', '', '', ''] });
    S.wi746 = { hide: '' };
    draft = null; save0();
    var diff = prev ? Math.round((w - prev) * 10) / 10 : 0;
    safe(function () { toast('Saved ' + lb(w) + (diff ? (diff < 0 ? '. Down ' : '. Up ') + lb(Math.abs(diff)) + ' since last time.' : '.')); });
    safe(function () { render(); });
  }
  function save0() { safe(function () { window.save(); }); }
  function later() { S.wi746 = { hide: add(tdy(), 2) }; draft = null; save0(); safe(function () { render(); }); }

  /* ---------- Sunday note ---------- */
  function sundayEnd() {
    var t = tdy(), d = dow(t);
    if (d === 6) return t;
    if (d === 0) return add(t, -1);
    return '';
  }
  function bestWin(from, end) {
    var before = {}, inWeek = {};
    safe(function () {
      Object.keys(S.setDetails || {}).forEach(function (k) {
        var date = k.split('|')[0], name = k.slice(k.indexOf('|') + 1);
        (S.setDetails[k] || []).forEach(function (s) {
          var l = +s.load, r = +s.reps; if (!(l > 0) || !(r > 0)) return;
          if (date < from) before[name] = Math.max(before[name] || 0, l); else if (date <= end) inWeek[name] = Math.max(inWeek[name] || 0, l);
        });
      });
    });
    var top = null;
    Object.keys(inWeek).forEach(function (n) { if (before[n] > 0 && inWeek[n] > before[n]) { var g = inWeek[n] - before[n]; if (!top || g > top.g) top = { n: n, to: inWeek[n], from: before[n], g: g }; } });
    return top;
  }
  function sunday() {
    var end = sundayEnd(); if (!end || S.sun746 === end) return null;
    var from = add(end, -6), days = []; for (var i = 0; i < 7; i++) days.push(add(from, i));
    var wo = workoutDates(), ac = activityDates(), me = mealDates(), ck = checkDates();
    var did = days.filter(function (d) { return wo[d]; }).length, food = days.filter(function (d) { return me[d]; }).length, chk = days.filter(function (d) { return ck[d]; }).length, act = days.filter(function (d) { return ac[d]; }).length;
    var plan = safe(function () { return schedule().filter(function (x) { return x && !/^(rest|mobility)/i.test(x); }).length; }, 0) || 0;
    var w = weighs(), inW = w.filter(function (x) { return x.date >= from && x.date <= end; }), wBefore = w.filter(function (x) { return x.date < from; });
    if (!did && !act && !food && !chk) return null;
    var extra = plan && did > plan ? did - plan : 0;
    var line = [plan && !extra ? did + ' of ' + plan + ' workouts' : did + (did === 1 ? ' workout' : ' workouts') + (extra ? ', ' + extra + ' more than planned' : '')];
    if (act) line.push('cardio or other activity on ' + act + (act === 1 ? ' day' : ' days'));
    line.push('food logged ' + food + ' of 7 days');
    if (inW.length) {
      var a = inW[inW.length - 1].w, b = wBefore.length ? wBefore[wBefore.length - 1].w : 0, dif = b ? Math.round((a - b) * 10) / 10 : 0;
      line.push('weight ' + lb(a) + (dif ? ' (' + (dif < 0 ? 'down ' : 'up ') + lb(Math.abs(dif)) + ')' : ''));
    }
    var win, top = bestWin(from, end);
    if (top) win = 'You lifted more on ' + top.n.toLowerCase() + ': ' + lb(top.to) + ', up from ' + lb(top.from) + '.';
    else if (plan && did >= plan) win = 'You finished every workout you planned this week.';
    else if (act >= 3) win = 'You got moving on ' + act + ' days with cardio or other activity.';
    else if (food >= 5) win = 'You logged your food on ' + food + ' days. That is what makes the plan work.';
    else if (did >= 1) win = 'You trained ' + did + (did === 1 ? ' time' : ' times') + ' when it would have been easy to skip.';
    else if (act) win = 'You got some cardio or other activity in. It all counts.';
    else if (chk) win = 'You checked in with me. That is how I keep your plan right.';
    else win = 'You came back and kept going. That counts.';
    var focus;
    if (plan && did < plan) { var nx = Math.min(plan, did + 1); focus = 'Get to ' + nx + (nx === 1 ? ' workout' : ' workouts') + (nx >= plan ? ' (your full plan)' : '') + '. A short session counts as one.'; }
    else if (food < 4) focus = 'Log one meal a day. It takes a few seconds.';
    else if (!inW.length) focus = 'Weigh in once, same day each week, so I can see the trend.';
    else focus = 'Keep the same week. Add a little weight where the last session felt easy.';
    return { end: end, line: line.join(' \u00b7 '), win: win, focus: focus };
  }
  function sundayHtml(s) {
    return '<h3>' + E(coach()) + '\u2019s note on your week</h3><p><b>What you did:</b> ' + E(s.line) + '.</p><p><b>One win:</b> ' + E(s.win) + '</p><p><b>One focus next week:</b> ' + E(s.focus) + '</p>' +
      '<div class="s746-b"><button class="wide" onclick="staying746.sun(\'' + s.end + '\')">Got it</button></div>';
  }

  /* ---------- the cards on Today ---------- */
  function cards() {
    var out = [], n = away(), wb = n && safe(function () { return S.wb746 !== tdy(); }, true);
    if (wb) out.push(['wb', welcomeHtml(n)]);
    var s = sunday(); if (s) out.push(['sun', sundayHtml(s)]);
    var d = weighDue(); if (d) out.push(['wi', weighHtml(d)]);
    return out.slice(0, 2);
  }
  function draw() {
    var app = document.getElementById('app'); if (!app) return;
    var old = app.querySelectorAll('.s746c'); old.forEach(function (x) { x.remove(); });
    if (safe(function () { return tab; }, '') !== 'Home' || !done()) return;
    if (safe(function () { return secretaryTour; }, false)) return;
    var list = cards(); if (!list.length) return;
    var anchor = app.querySelector('.p745') ? app.querySelector('.p745').nextSibling : (app.querySelector('.rd') || app.firstElementChild);
    list.forEach(function (c) {
      var s = document.createElement('section'); s.className = 'rd s746c s746-' + c[0]; s.innerHTML = c[1];
      if (anchor) app.insertBefore(s, anchor); else app.appendChild(s);
    });
  }
  function wb() { S.wb746 = tdy(); save0(); safe(function () { render(); }); }
  function sun(end) { S.sun746 = end; save0(); safe(function () { render(); }); }

  /* ---------- reminders question at the end of setup ---------- */
  function canAsk() {
    return !S.rem746 && !practice() && safe(function () { return pushReady527() && 'Notification' in window && 'serviceWorker' in navigator && !pushPrefs527().on; }, false);
  }
  function ask(tries) {
    if (!canAsk() || !done()) return;
    var open = document.getElementById('sheet517');
    if (open && !open.hidden && (tries || 0) < 6) return setTimeout(function () { ask((tries || 0) + 1); }, 1500);
    if (open && !open.hidden) return;
    S.rem746 = tdy(); save0();
    var c = coach();
    safe(function () {
      sheet517('<div class="sheet522 s746-ask"><div class="askhead517"><span class="face517">' + avatarArt(activeCoach(), avatarChoice(coachPrefs(), activeCoach())) + '</span><span><b>' + E(c) + '</b><small>One more thing</small></span></div>' +
        '<p class="say522"><b>Want me to nudge you?</b></p><p class="say522">I can send a short message about a missing meal, a workout you have not done, or your evening check-in. You choose which ones, and you can turn them off any time in Profile.</p>' +
        '<div class="chips522"><button class="wide" onclick="staying746.on()">Yes, turn on reminders</button><button class="alt" onclick="closeSheet517()">Not now</button></div>' +
        '<small class="say522">Your phone will ask for permission once.</small></div>');
    });
  }
  function on() { safe(function () { closeSheet517(); }); safe(function () { pushOn527(); }); }
  if (typeof setupFinish596 === 'function') {
    var f0 = setupFinish596;
    window.setupFinish596 = setupFinish596 = function () {
      var was = safe(function () { return !!setup596().completed; }, false);
      var r = f0.apply(this, arguments);
      if (!was && done()) setTimeout(function () { safe(function () { ask(0); }); }, 1800);
      return r;
    };
  }

  /* ---------- wiring ---------- */
  var r0 = render;
  window.render = render = function () { var x = r0.apply(this, arguments); safe(draw); setTimeout(function () { safe(draw); }, 40); setTimeout(function () { safe(draw); }, 500); return x; };
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.s746c{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-3d5a49,#3d5a49);border-radius:16px;padding:16px;margin:12px 0;color:var(--k-eef5ef,#eef5ef)}' +
    '.s746c h3{margin:0 0 8px;font-size:22px;color:var(--k-a5ef91,#a5ef91)}.s746c p{margin:0 0 10px;font-size:18px;line-height:1.4;color:var(--k-eef5ef,#eef5ef)}' +
    '.s746-w{display:flex;align-items:center;gap:8px;margin:6px 0 12px}.s746-w input{flex:1;min-width:0;font-size:28px;font-weight:800;text-align:center;padding:10px 6px;border-radius:12px;background:var(--k-101714,#101714);color:var(--k-eef5ef,#eef5ef);border:2px solid var(--k-a5ef91,#a5ef91)}' +
    '.s746-u{font-size:20px;font-weight:700;color:var(--k-c9dccb,#c9dccb)}.s746-s{width:56px;height:56px;font-size:30px;font-weight:800;border-radius:12px;background:var(--k-2a3a31,#2a3a31)!important;color:var(--k-eef5ef,#eef5ef)!important;border:0;margin:0!important;padding:0!important}' +
    '.s746-b{display:flex;gap:10px;flex-wrap:wrap}.s746-b button{font-size:18px;min-height:48px}.s746-b .wide{flex:1 1 200px}' +
    '</style>');
  window.staying746 = { wb: wb, sun: sun, nudge: nudge, typed: typed, save: save, later: later, on: on, ask: ask, away: away, sunday: sunday, weighDue: weighDue, draw: draw };
  safe(draw);
})();
