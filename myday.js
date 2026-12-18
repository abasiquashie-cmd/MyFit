/* MyFit 5.92.4: meal times built from each person's day, and learned from when they actually eat.
   Step 1: setup asks when you wake up and go to bed; meal windows are placed around those times and the
           training time. Profile → My day shows and edits them.
   Step 2: after a week or so of logging, if a main meal is regularly eaten 45+ minutes away from its
           planned time, Today offers to move it. Nothing changes until the person taps Move. */
(function () {
  'use strict';
  if (typeof rhythm !== 'function' || typeof setupHTML596 !== 'function') return;

  var NAMES = ['Breakfast', 'Morning snack', 'Lunch', 'Afternoon snack', 'Dinner', 'Evening snack'];
  var MAINS = [0, 2, 4];
  var LATEST = 23 * 60 + 45;

  function mins(t) { if (typeof t !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) return null; return 60 * +t.slice(0, 2) + +t.slice(3, 5); }
  function hhmm(m) { m = Math.max(0, Math.min(LATEST, Math.round(m))); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function r15(m) { return Math.round(m / 15) * 15; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function nice(t) { return typeof fmt58 === 'function' ? fmt58(t) : t; }
  function E(s) { return typeof esc === 'function' ? esc(s) : String(s); }

  /* Keep six start times strictly increasing, 30+ minutes apart, all before 23:45. */
  function order(s) {
    s = s.map(r15);
    s[5] = Math.min(s[5], LATEST);
    for (var i = 4; i >= 0; i--) s[i] = Math.min(s[i], s[i + 1] - 30);
    for (var j = 1; j < 6; j++) s[j] = Math.max(s[j], s[j - 1] + 30);
    if (s[0] < 0 || s[5] > LATEST) return null;
    return s;
  }

  /* Step 1: place meals from wake time, bedtime and (optionally) training time and length. */
  function derive(wake, bed, work, length) {
    var W = mins(wake), B = mins(bed), T = mins(work);
    if (W == null) W = 7 * 60;
    if (B == null) B = 22 * 60;
    if (B <= W) B += 1440;
    B = W + clamp(B - W, 12 * 60, 19 * 60);
    var b = W + 30, d = B - 180;
    var l = clamp(W + 300, b + 180, d - 180);
    var s = [b, (b + l) / 2, l, (l + d) / 2, d, d + (B - d) * 2 / 3];
    if (d > 23 * 60) return null; // the day runs past midnight: shift-work schedules come later
    if (T != null) {
      if (T < W) T += 1440;
      var len = +length > 0 ? +length : 60;
      if (T > W && T < B) {
        var i = -1; for (var k = 0; k < 6; k++) if (s[k] <= T) i = k;
        // A snack right after training: refuel within about 15 minutes of finishing.
        var next = i + 1;
        if (next < 6 && next % 2 === 1 && s[next] - (T + len) > 45) {
          var after = T + len + 15, cap = next < 5 ? s[next + 1] - 45 : B - 30;
          if (after < cap) s[next] = after;
        }
        // A snack about 90 minutes before training if the last thing eaten is long before it.
        if (i >= 0 && i % 2 === 1 && T - s[i] > 150) {
          var before = T - 90, floor = s[i - 1] + 45;
          if (before > floor) s[i] = before;
        }
      }
    }
    var o = order(s);
    return o ? o.map(hhmm) : null;
  }

  function apply(r, starts) {
    if (!starts) return false;
    r.starts = starts;
    var B = mins(r.bed), rv = mins(r.review);
    if (B != null && B >= 60 && (rv == null || rv >= B)) r.review = hhmm(B - 60);
    return true;
  }

  function sessionLen() { try { return typeof sessionMinutes516 === 'function' ? sessionMinutes516() : 0; } catch (e) { return 0; } }

  /* ---------- Setup: ask about the day ---------- */
  var setupHTML0 = setupHTML596;
  setupHTML596 = function () {
    var h = setupHTML0.apply(this, arguments);
    try {
      if (h.indexOf('<label>Usual training time') < 0 || h.indexOf('data-myday') >= 0) return h;
      var d = setup596().draft;
      if (!mins(d.wake5924)) d.wake5924 = '07:00';
      if (!mins(d.bed5924)) d.bed5924 = '22:00';
      var f = function (k, label) { return '<label data-myday>' + label + '<input type="time" value="' + E(d[k]) + '" oninput="setupField596(\'' + k + '\',this.value)"></label>'; };
      var add = '<p class="say5924">Your coach plans meals around your day. You can change these any time in Profile → My day.</p>' +
        f('wake5924', 'What time do you usually wake up?') + f('bed5924', 'What time do you usually go to bed?');
      return h.replace('<label>Usual training time', add + '<label>Usual training time');
    } catch (e) { return h; }
  };

  var finish0 = setupFinish596;
  setupFinish596 = function () {
    var st = setup596(), was = st.completed, d = st.draft;
    var out = finish0.apply(this, arguments);
    try {
      if (!was && setup596().completed) {
        var r = rhythm(), W = mins(d.wake5924) != null ? d.wake5924 : '07:00', B = mins(d.bed5924) != null ? d.bed5924 : '22:00';
        r.wake = W; r.bed = B;
        if (apply(r, derive(W, B, r.work, +d.duration || sessionLen()))) { r.auto5924 = 1; save(); render(); }
      }
    } catch (e) { console.warn('myday setup', e); }
    return out;
  };

  /* ---------- Profile → My day ---------- */
  function sheet() {
    var r = rhythm();
    var row = function (k, label, v) { return '<label>' + label + '<input id="md_' + k + '" type="time" value="' + E(v) + '"></label>'; };
    var h = '<div class="sheet522 md5924"><h2>My day</h2>' +
      '<p>Your coach places meals around when you wake up, train and go to bed. Change your day and your meal times follow.</p>' +
      row('wake', 'Wake up', r.wake) + row('work', 'Usual training time', r.work) + row('bed', 'Bedtime', r.bed) +
      '<h3>Meal times</h3><ul class="list5924">' + r.starts.map(function (t, i) { return '<li><span>' + NAMES[i] + '</span><b>' + nice(t) + '</b></li>'; }).join('') + '</ul>' +
      '<details><summary>Set meal times yourself</summary>' + r.starts.map(function (t, i) { return row('s' + i, NAMES[i], t); }).join('') + '</details>' +
      '<button class="wide" onclick="myday5924.save()">Save</button>' +
      '<button class="alt wide" onclick="myday5924.rebuild()">Rebuild meal times from my day</button>' +
      '<small>MyFit also watches when you log meals. If you usually eat at a different time, your coach will offer to move it.</small></div>';
    sheet517(h);
  }
  function val(id) { var el = document.getElementById('md_' + id); return el ? el.value : ''; }
  function saveSheet(rebuild) {
    var r = rhythm(), wake = val('wake'), bed = val('bed'), work = val('work');
    if (![wake, bed, work].every(function (t) { return mins(t) != null; })) return alert('Enter a wake-up time, training time and bedtime.');
    var typed = NAMES.map(function (_, i) { return val('s' + i); });
    var mealsEdited = typed.some(function (t, i) { return t !== r.starts[i]; });
    var dayChanged = wake !== r.wake || bed !== r.bed || work !== r.work;
    if (mealsEdited && !rebuild) {
      if (!typed.every(function (t) { return mins(t) != null; }) || typed.some(function (t, i) { return i && mins(t) <= mins(typed[i - 1]); }))
        return alert('Meal times need to go in order through the day, from breakfast to evening snack.');
    }
    r.wake = wake; r.bed = bed; r.work = work;
    if (mealsEdited && !rebuild) { r.starts = typed; r.auto5924 = 0; }
    else if (rebuild || dayChanged) {
      if (!apply(r, derive(wake, bed, work, sessionLen()))) return alert("MyFit can't plan meals past midnight yet, so your meal times stay as they are. You can set them yourself under Set meal times yourself.");
      r.auto5924 = 1;
    }
    save(); closeSheet517(); render();
  }

  /* ---------- Step 2: learn from logged meals ---------- */
  function localKey(iso) { var d = new Date(iso); return isNaN(d) ? '' : dateKey(d); }
  function minuteOf(iso) { var d = new Date(iso); return 60 * d.getHours() + d.getMinutes(); }
  function label(e) {
    var p = typeof e.planSlot === 'string' ? e.planSlot.split('|')[1] : '';
    if (p === 'Breakfast') return 0; if (p === 'Lunch') return 2; if (p === 'Dinner') return 4;
    if (p === 'Snack') return 'snack';
    return typeof e.rhythmSlot === 'number' ? e.rhythmSlot : null;
  }
  /* For each past day, when was each main meal eaten? Returns {0:[mins..],2:[..],4:[..]}. */
  function observed(days) {
    var out = { 0: [], 2: [], 4: [] }, now = new Date();
    for (var back = 1; back <= days; back++) {
      var dt = new Date(now); dt.setDate(now.getDate() - back);
      var key = dateKey(dt), list = (S.meals && S.meals[key]) || [];
      var es = list.filter(function (e) { return e && e.time && !e.retro5924 && localKey(e.time) === key; })
        .map(function (e) { return { m: minuteOf(e.time), l: label(e) }; }).sort(function (a, b) { return a.m - b.m; });
      var occ = [];
      es.forEach(function (e) { var last = occ[occ.length - 1]; if (last && e.m - last.end <= 60) { last.end = e.m; last.ls.push(e.l); } else occ.push({ m: e.m, end: e.m, ls: [e.l] }); });
      if (occ.length < 2) continue; // one burst of logging a day says when they logged, not when they ate
      var got = {};
      occ.forEach(function (o, idx) {
        var mains = o.ls.filter(function (l) { return MAINS.indexOf(l) >= 0; }).filter(function (l, i, a) { return a.indexOf(l) === i; });
        if (mains.length > 1) return; // several meals logged at once
        var l = mains.length ? mains[0] : null;
        if (l == null) {
          var sn = o.ls.filter(function (x) { return x === 1 || x === 3 || x === 5; })[0];
          if (sn != null && !o.ls.some(function (x) { return x === 'snack'; })) l = { 1: 'late0', 3: 'late2', 5: 'late4' }[sn];
          else if (idx === 0 && o.ls.indexOf(-1) >= 0) l = 'early0';
        }
        o.lab = l;
      });
      MAINS.forEach(function (m) {
        var hit = occ.filter(function (o) { return o.lab === m; })[0] ||
          occ.filter(function (o) { return o.lab === 'late' + m || o.lab === 'early' + m; })[0];
        if (hit && !got[m]) { got[m] = 1; out[m].push(hit.m); }
      });
    }
    return out;
  }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  function store() { return S.mealLearn5924 || (S.mealLearn5924 = { snooze: {} }); }

  /* Fit a moved main meal in, re-placing the snacks around it. */
  function moved(starts, slot, to, also) {
    var s = starts.map(mins); s[slot] = to;
    if (also != null) s[slot + 2] = also;
    if (s[1] < s[0] + 60 || s[1] > s[2] - 60) s[1] = (s[0] + s[2]) / 2;
    if (s[3] < s[2] + 60 || s[3] > s[4] - 60) s[3] = (s[2] + s[4]) / 2;
    if (s[5] < s[4] + 60) s[5] = s[4] + 120;
    var o = order(s);
    return o && o[slot] === r15(to) ? o.map(hhmm) : null;
  }

  function suggestion() {
    if (!(typeof setup596 === 'function' && setup596().completed)) return null;
    var r = rhythm(), obs = observed(21), snooze = store().snooze || {}, best = null, t = today();
    MAINS.forEach(function (m) {
      var xs = obs[m]; if (xs.length < 5) return;
      if (snooze[m] && snooze[m] > t) return;
      var med = r15(median(xs)), cur = mins(r.starts[m]);
      if (Math.abs(med - cur) < 45) return;
      var prev = m ? mins(r.starts[m - 2]) : -Infinity, next = m < 4 ? mins(r.starts[m + 2]) : Infinity, also = null;
      if (med < prev + 120 || med > 22 * 60 + 45) return;
      if (med > next - 120) {
        // A later meal pushes the next one back too, unless that one has its own pattern to learn from.
        var after = m + 4 <= 4 ? mins(r.starts[m + 4]) : Infinity;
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
    var s = suggestion(); if (!s) return;
    var n = NAMES[s.slot].toLowerCase(), from = nice(hhmm(s.from)), to = nice(hhmm(s.to));
    var h = '<section id="learn5924" class="learn5924"><small>YOUR MEAL TIMES</small>' +
      '<p>You usually have ' + n + ' around <b>' + to + '</b>. Your plan says ' + from + '.' +
      (s.also != null ? ' ' + NAMES[s.slot + 2] + ' would move to ' + nice(hhmm(s.also)) + ' to leave room.' : '') + '</p>' +
      '<div class="line"><button onclick="myday5924.accept(' + s.slot + ',' + s.to + ',' + (s.also == null ? 'null' : s.also) + ')">Move ' + n + ' to ' + to + '</button>' +
      '<button class="alt" onclick="myday5924.keep(' + s.slot + ')">Keep ' + from + '</button></div></section>';
    var first = app.firstElementChild;
    if (first && first.nextSibling) first.insertAdjacentHTML('afterend', h); else app.insertAdjacentHTML('afterbegin', h);
  }
  function accept(slot, to, also) {
    var r = rhythm(), starts = moved(r.starts, slot, to, also); if (!starts) return;
    r.starts = starts; r.auto5924 = 0;
    var st = store(); (st.moves || (st.moves = [])).push({ date: today(), slot: slot, to: hhmm(to), also: also == null ? null : hhmm(also) });
    save(); render();
  }
  function keep(slot) {
    var d = new Date(); d.setDate(d.getDate() + 30);
    store().snooze[slot] = dateKey(d); save(); render();
  }

  /* ---------- Profile and Settings entries ---------- */
  function profileRow() {
    var list = document.querySelector('.ph524 .list524'); if (!list || document.getElementById('row5924')) return;
    var r = rhythm(), b = document.createElement('button');
    b.id = 'row5924'; b.setAttribute('onclick', 'myday5924.open()');
    b.innerHTML = '<div>My day<span>Up ' + E(nice(r.wake)) + ' · bed ' + E(nice(r.bed)) + ' · breakfast ' + E(nice(r.starts[0])) + '</span></div>';
    var act = [].filter.call(list.children, function (x) { return /^My activity/.test(x.textContent.trim()); })[0];
    if (act) act.after(b); else list.appendChild(b);
  }

  var render0 = render;
  render = function () {
    var out = render0.apply(this, arguments);
    try { card(); if (tab === 'Profile') profileRow(); } catch (e) { console.warn('myday', e); }
    return out;
  };

  window.myday5924 = { derive: derive, observed: observed, suggestion: suggestion, moved: moved, open: sheet, save: function () { saveSheet(false); }, rebuild: function () { saveSheet(true); }, accept: accept, keep: keep };
})();
