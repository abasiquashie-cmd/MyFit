/* 6.6.0 Month workout planner for people who plan their own training ("I plan" workouts, Partial or On my own).
   Builds on My week (features, self543): the same days, exercise picker, sets and reps, templates and gym filter.
   What it adds:
   - Four weeks at a glance, from this Monday. Each week can be different.
   - Tap a day to edit it with the My week editor. Saving returns to the month.
   - My routines: save a workout day by name (e.g. "Push A"), then tap days to place it. Rest and Cardio place the same way.
   - Copy a week to the weeks after it, with the option of a lighter last week (one set fewer per exercise).
   - Weeks after the last one planned repeat it, so the plan never runs out.
   Storage: S.month650 = { weeks: { 'YYYY-MM-DD' (Monday): [7 days {t,n,m}] }, routines: [{n, m}] }.
   The week holding the day being viewed is copied into S.self543.days, which everything else in the app already reads. */
(function () {
  'use strict';
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function J(s) { return E(JSON.stringify(String(s))); }
  function sv() { safe(function () { save(); }); }
  function clone(w) { return (w || []).map(function (d) { d = d || {}; return { t: d.t || 'R', n: d.n || 'Rest', m: (d.m || []).slice() }; }); }
  function same(a, b) { return JSON.stringify(a || null) === JSON.stringify(b || null); }

  /* ---------- dates ---------- */
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function at(s) { return new Date(String(s).slice(0, 10) + 'T12:00:00'); }
  function today0() { return safe(function () { return today(); }, iso(new Date())); }
  function monday(s) { var d = at(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); }
  function add(s, n) { var d = at(s); d.setDate(d.getDate() + n); return iso(d); }
  function short(s) { var d = at(s); return MON[d.getMonth()] + ' ' + d.getDate(); }
  function range(ws) { var a = at(ws), b = at(add(ws, 6)); return a.getMonth() === b.getMonth() ? MON[a.getMonth()] + ' ' + a.getDate() + '–' + b.getDate() : short(ws) + ' – ' + short(add(ws, 6)); }
  function weeks4() { var w0 = monday(today0()); return [0, 1, 2, 3].map(function (k) { return add(w0, 7 * k); }); }

  /* ---------- storage ---------- */
  function self() { return safe(function () { return S.self543 || null; }, null); }
  function wkOn() { var s = self(); return !!(s && s.wk === 1 && Array.isArray(s.days)); }
  function M() { if (typeof S === 'undefined' || !S) return null; S.month650 = S.month650 || { weeks: {}, routines: [] }; S.month650.weeks = S.month650.weeks || {}; S.month650.routines = S.month650.routines || []; return S.month650; }
  function hasMonth() { return safe(function () { return !!(S.month650 && Object.keys(S.month650.weeks || {}).length); }, false); }
  /* the plan for a week: its own, else the latest week before it (the plan repeats), else the current My week */
  function weekOf(ws) {
    var m = M(); if (!m) return clone(self() && self().days);
    if (m.weeks[ws]) return m.weeks[ws];
    var ks = Object.keys(m.weeks).filter(function (k) { return k < ws; }).sort();
    if (ks.length) return m.weeks[ks[ks.length - 1]];
    var later = Object.keys(m.weeks).sort();
    if (later.length) return m.weeks[later[0]];
    return clone(self() && self().days);
  }
  function own(ws) { var m = M(); return !!(m && m.weeks[ws]); }
  function setWeek(ws, w) { var m = M(); if (!m) return; m.weeks[ws] = clone(w); prune(); }
  /* keep a few weeks of history; older weeks are no longer needed */
  function prune() {
    var m = M(), cut = add(monday(today0()), -28), ks = Object.keys(m.weeks).sort();
    var keep = ks.filter(function (k) { return k < cut; }).pop();
    ks.forEach(function (k) { if (k < cut && k !== keep) delete m.weeks[k]; });
  }
  function start() {
    var m = M(); if (!m || Object.keys(m.weeks).length) return;
    var s = self(); if (s && Array.isArray(s.days)) m.weeks[monday(today0())] = clone(s.days);
  }

  /* ---------- keep My week (what the app reads) on the week being viewed ---------- */
  var editWs = null, syncing = false, saving = false;
  function viewed() { return safe(function () { return day(); }, today0()) || today0(); }
  function sync() {
    if (syncing || editWs || !wkOn() || !hasMonth()) return false;
    var w = weekOf(monday(viewed()));
    if (!w || !w.length || same(w, self().days)) return false;
    syncing = true;
    try { self().days = clone(w); safe(function () { self543.mode(1, self().food ? 1 : 0); }); } finally { syncing = false; }
    return true;
  }
  if (typeof render === 'function') {
    var _render = render;
    render = function () { safe(sync); return _render.apply(this, arguments); };
  }

  /* My week's own Save writes into the month too: the week being edited from here, else the week on screen */
  function hookSave() {
    if (!window.self543 || self543.__m650) return;
    self543.__m650 = 1;
    var _save = self543.saveWeek;
    self543.saveWeek = self543.saveDay = function () {
      var ws = editWs, r; saving = true; try { r = _save.apply(this, arguments); } finally { saving = false; }
      safe(function () {
        if (!self() || !Array.isArray(self().days)) return;
        if (ws) { setWeek(ws, self().days); editWs = null; sync(); sv(); safe(function () { render(); }); open(); }
        else if (hasMonth()) { setWeek(monday(viewed()), self().days); sv(); }
      });
      return r;
    };
  }
  hookSave();
  if (typeof closeSheet517 === 'function') {
    var _close = closeSheet517;
    closeSheet517 = function () {
      var r = _close.apply(this, arguments);
      if (editWs && !saving) { editWs = null; safe(sync); safe(function () { render(); }); setTimeout(open, 0); }
      return r;
    };
  }

  /* the My week editor names the week being edited from the month */
  if (typeof sheet517 === 'function') {
    var _sheet = sheet517;
    sheet517 = function (h) {
      if (editWs && typeof h === 'string' && h.indexOf('<h2>My week</h2>') >= 0) {
        var k = weeks4().indexOf(editWs);
        h = h.replace('<h2>My week</h2>', '<h2>' + (k >= 0 ? 'Week ' + (k + 1) + ' · ' : '') + E(range(editWs)) + '</h2>');
      }
      return _sheet.apply(this, [h].concat([].slice.call(arguments, 1)));
    };
  }

  /* ---------- labels ---------- */
  function shortName(d) {
    if (!d || d.t === 'R') return 'Rest'; if (d.t === 'C') return 'Cardio';
    var n = String(d.n || 'Workout').replace(/\s*·\s*light$/i, '').replace(/\s*(day|workout)$/i, '').replace(/^(Upper|Lower) body$/i, '$1');
    var w = n.split(/[\s&,/·]+/).filter(Boolean);
    var A = { shoulders: 'Shldr', hamstrings: 'Hams', triceps: 'Tris', workout: 'Lift', monday: 'Lift', tuesday: 'Lift', wednesday: 'Lift', thursday: 'Lift', friday: 'Lift', saturday: 'Lift', sunday: 'Lift' };
    var a = w[0] || 'Lift', out = A[a.toLowerCase()] || (a.length > 7 ? a.slice(0, 5) : a);
    if (w.length > 1 && w[1].length <= 2) out += ' ' + w[1];   // "Push A", "Day 2"
    return out;
  }
  function liftCount(w) { return (w || []).filter(function (d) { return d && d.t === 'S' && d.m && d.m.length; }).length; }
  function setsOf(w) { return (w || []).reduce(function (n, d) { return n + (d && d.t === 'S' ? (d.m || []).reduce(function (k, r) { return k + (+String(r).split('|')[1] || 0); }, 0) : 0); }, 0); }

  /* ---------- the month sheet ---------- */
  var place = null;   // {k: 'R'|'C'|routine index}
  function open() {
    hookSave();
    if (!wkOn()) return offer();
    start();
    var m = M(), ws = weeks4(), t0 = today0(), h = '<div class="sh543 mp650"><h2>My month</h2>';
    h += '<p class="hint554">' + range(ws[0]).split(/[–-]/)[0].trim() + ' to ' + short(add(ws[3], 6)) + '. Tap a day to change it.' + (place ? '' : ' Weeks after these repeat your last week.') + '</p>';
    h += chips(m);
    ws.forEach(function (w, k) {
      var wk = weekOf(w), lifts = liftCount(wk);
      h += '<section class="mp650-wk"><div class="mp650-hd"><b>Week ' + (k + 1) + '</b><small>' + E(range(w)) + ' · ' + lifts + ' workout' + (lifts === 1 ? '' : 's') + ' · ' + setsOf(wk) + ' sets' + (/·\s*light"/.test(JSON.stringify(wk)) ? ' · lighter week' : '') + (own(w) || k === 0 ? '' : ' · repeats') + '</small></div>';
      h += '<div class="strip554 mp650-strip">';
      for (var i = 0; i < 7; i++) {
        var d = wk[i] || { t: 'R' }, date = add(w, i);
        h += '<button class="' + (d.t !== 'S' ? 'off ' : '') + (date === t0 ? 'on ' : '') + (date < t0 ? 'past' : '') + '" onclick="monthplan650.day(' + k + ',' + i + ')" aria-label="' + FULL[i] + ' ' + E(short(date)) + ', ' + E(d.t === 'S' ? d.n : d.t === 'C' ? 'Cardio and stretch' : 'Rest') + '"><b>' + DAYS[i] + '</b><i>' + at(date).getDate() + '</i>' + E(shortName(d)) + '</button>';
      }
      h += '</div>';
      if (k < 3) h += '<button class="lnk554" onclick="monthplan650.copy(' + k + ')">Copy week ' + (k + 1) + ' to the weeks after ›</button>';
      h += '</section>';
    });
    h += '<h3>Start over</h3><button class="b543 alt" onclick="monthplan650.tpl()">Fill week 1 from a template</button>';
    h += '<button class="b543" onclick="closeSheet517()">Done</button></div>';
    sheet517(h);
  }
  function chips(m) {
    var h = '<h3>My routines</h3>';
    if (!m.routines.length) h += '<p class="hint554">Save a workout day as a routine, like "Push A", then tap days to place it.</p>';
    h += '<div class="mp650-chips">';
    m.routines.forEach(function (r, i) { h += '<button class="ch543' + (place && place.k === i ? ' on' : '') + '" onclick="monthplan650.place(' + i + ')">' + E(r.n) + '</button>'; });
    h += '<button class="ch543' + (place && place.k === 'C' ? ' on' : '') + '" onclick="monthplan650.place(\'C\')">Cardio</button>';
    h += '<button class="ch543' + (place && place.k === 'R' ? ' on' : '') + '" onclick="monthplan650.place(\'R\')">Rest</button></div>';
    if (place) h += '<p class="mp650-say">Tap days to make them <b>' + E(place.k === 'R' ? 'Rest' : place.k === 'C' ? 'Cardio' : m.routines[place.k].n) + '</b>. <button class="lnk554 in" onclick="monthplan650.place(null)">Stop placing</button></p>';
    h += '<div class="mp650-row"><button class="lnk554 in" onclick="monthplan650.saveRoutine()">＋ Save a day as a routine</button>' + (m.routines.length ? ' <button class="lnk554 in" onclick="monthplan650.routines()">Edit routines</button>' : '') + '</div>';
    return h;
  }

  /* not planning their own workouts yet */
  function offer() {
    var c = safe(function () { return coachName(); }, '') || 'your coach';
    sheet517('<div class="sh543 mp650"><h2>Plan my month</h2><p>Plan four weeks of your own workouts: your days, your exercises, your sets and reps. ' +
      'Right now ' + E(c) + ' plans your workouts. Your coach\u2019s plan stays saved if you switch back.</p>' +
      '<button class="b543" onclick="monthplan650.takeOver()">I\u2019ll plan my workouts</button><button class="b543 alt" onclick="closeSheet517()">Not now</button></div>');
  }
  function takeOver() {
    if (window.coachLevel630 && coachLevel630.part) { safe(function () { coachLevel630.part('wk', 1); }); }
    else safe(function () { self543.mode(1, self() && self().food ? 1 : 0); });
    safe(function () { closeSheet517(); });
    open();
  }

  /* ---------- actions ---------- */
  function dayTap(k, i) {
    var ws = weeks4()[k], m = M(); if (!ws || !m) return;
    if (place) {
      var w = clone(weekOf(ws));
      if (place.k === 'R') w[i] = { t: 'R', n: 'Rest', m: [] };
      else if (place.k === 'C') w[i] = { t: 'C', n: 'Cardio and stretch', m: [] };
      else { var r = m.routines[place.k]; if (!r) return; w[i] = { t: 'S', n: r.n, m: r.m.slice() }; }
      setWeek(ws, w); sync(); sv(); safe(function () { render(); }); open(); return;
    }
    if (!own(ws)) setWeek(ws, weekOf(ws));
    editWs = ws;
    self().days = clone(m.weeks[ws]);
    safe(function () { self543.edit(i); });
  }
  function copy(k) {
    var ws = weeks4(), n = 3 - k;
    sheet517('<div class="sh543 mp650"><h2>Copy week ' + (k + 1) + '</h2><p>Week ' + (k + 1) + ' (' + E(range(ws[k])) + ') replaces ' + (n === 1 ? 'week 4' : 'weeks ' + (k + 2) + '–4') + '.</p>' +
      (n >= 1 ? '<button class="b543" onclick="monthplan650.doCopy(' + k + ',1)">Copy, and make week 4 lighter</button><p class="hint554">Lighter: one set fewer per exercise, so you recover before the next month.</p>' : '') +
      '<button class="b543 alt" onclick="monthplan650.doCopy(' + k + ',0)">Copy as it is</button><button class="b543 alt" onclick="monthplan650.open()">Cancel</button></div>');
  }
  function lighter(w) {
    return clone(w).map(function (d) {
      if (d.t !== 'S') return d;
      d.m = d.m.map(function (r) { var p = String(r).split('|'), s = +p[1] || 3; p[1] = s > 1 ? s - 1 : 1; return p.join('|'); });
      if (!/·\s*light$/i.test(d.n)) d.n = String(d.n).slice(0, 32) + ' · light';
      return d;
    });
  }
  function unlight(w) { return clone(w).map(function (d) { if (d.t === 'S' && /·\s*light$/i.test(d.n)) { d.n = d.n.replace(/\s*·\s*light$/i, ''); d.m = d.m.map(function (r) { var p = String(r).split('|'); p[1] = (+p[1] || 1) + 1; return p.join('|'); }); } return d; }); }
  function doCopy(k, light) {
    var ws = weeks4(), src = weekOf(ws[k]);
    if (/·\s*light$/i.test(JSON.stringify(src))) src = unlight(src);
    setWeek(ws[k], weekOf(ws[k]));
    for (var j = k + 1; j < 4; j++) setWeek(ws[j], light && j === 3 ? lighter(src) : src);
    // the week after the month goes back to normal, not lighter
    if (light) setWeek(add(ws[3], 7), src);
    sync(); sv(); safe(function () { render(); }); open();
  }
  function saveRoutine() {
    var seen = {}, list = [];
    weeks4().forEach(function (ws) { weekOf(ws).forEach(function (d) { if (d.t !== 'S' || !d.m.length) return; var key = d.n + '|' + d.m.join(','); if (seen[key]) return; seen[key] = 1; list.push(d); }); });
    var h = '<div class="sh543 mp650"><h2>Save a routine</h2>';
    if (!list.length) h += '<p>No workout days yet. Tap a day in your month and add exercises first.</p>';
    else h += '<p>Pick a workout day to save. You can then tap days to place it.</p>';
    pend = list;
    list.forEach(function (d, i) { h += '<button class="pk543" onclick="monthplan650.keep(' + i + ')"><span>' + E(d.n) + '<small>' + d.m.length + ' exercises · ' + E(d.m.slice(0, 3).map(function (r) { return String(r).split('|')[0]; }).join(', ')) + (d.m.length > 3 ? '…' : '') + '</small></span><span class="tg">Save</span></button>'; });
    h += '<button class="b543 alt" onclick="monthplan650.open()">Back</button></div>';
    sheet517(h);
  }
  var pend = [];
  function keep(i) {
    var d = pend[i], m = M(); if (!d || !m) return;
    var n = String(d.n).replace(/\s*·\s*light$/i, '').slice(0, 30), base = n, k = 2;
    while (m.routines.some(function (r) { return r.n === n; })) n = base + ' ' + (k++);
    m.routines.push({ n: n, m: d.m.slice(0, 20) });
    place = { k: m.routines.length - 1 };
    sv(); open();
  }
  function routines() {
    var m = M(), h = '<div class="sh543 mp650"><h2>My routines</h2>';
    m.routines.forEach(function (r, i) {
      h += '<div class="mv543"><label>Name<input type="text" maxlength="30" value="' + E(r.n) + '" onchange="monthplan650.rename(' + i + ',this.value)"></label>' +
        '<small>' + r.m.length + ' exercises · ' + E(r.m.map(function (x) { return String(x).split('|')[0]; }).join(', ')) + '</small>' +
        '<div class="ac"><button onclick="monthplan650.drop(' + i + ')">Delete</button></div></div>';
    });
    h += '<p class="hint554">Deleting a routine keeps the days you already placed.</p><button class="b543" onclick="monthplan650.open()">Back to my month</button></div>';
    sheet517(h);
  }
  function tpl() {
    editWs = weeks4()[0];
    if (!own(editWs)) setWeek(editWs, weekOf(editWs));
    self().days = clone(M().weeks[editWs]);
    safe(function () { self543.build(); });
  }

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.mp650 h3{margin:18px 0 6px}.mp650-wk{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-2d3d33,#2d3d33);border-radius:16px;padding:12px 10px 4px;margin:12px 0}' +
    '.mp650-hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin:0 2px 8px}.mp650-hd b{font-size:18px;color:var(--k-eef5ef,#eef5ef)}.mp650-hd small{font-size:14px;color:var(--k-c5d6c9,#c5d6c9)}' +
    '.mp650-strip button{font-size:12px!important;line-height:1.2;color:var(--k-c5d6c9,#c5d6c9);min-height:70px!important}.mp650-strip button i{display:block;font-style:normal;font-size:13px;color:var(--k-8fa596,#8fa596);margin:1px 0 2px}' +
    '.mp650-strip button:not(.off){color:var(--k-a5ef91,#a5ef91);font-weight:800}.mp650-strip button.past{opacity:.5}.mp650-strip button.on{opacity:1}' +
    '.mp650-chips{display:flex;flex-wrap:wrap}.mp650-row{margin:2px 0 4px}.mp650-row .lnk554.in{font-size:16px;margin-right:14px}' +
    '.mp650-say{background:var(--k-223329,#223329);border:1px solid var(--k-42564a,#42564a);border-radius:12px;padding:10px 12px;font-size:16px}' +
    '#app .rd-month b{flex:1;text-align:left}#app .rd-month b small{display:block;font-weight:500;font-size:15px;color:var(--k-c5d6c9,#c5d6c9);margin-top:2px}';
  document.head.appendChild(css);

  window.monthplan650 = {
    leave: function () { editWs = null; place = null; }, // 7.33.0 drop a half-made edit without opening the month again
    open: open, on: function () { return wkOn(); }, takeOver: takeOver, day: dayTap, copy: copy, doCopy: doCopy, tpl: tpl,
    place: function (k) { place = k == null || (place && place.k === k) ? null : { k: k }; open(); },
    saveRoutine: saveRoutine, keep: keep, routines: routines,
    rename: function (i, v) { var m = M(), r = m.routines[i]; v = String(v || '').replace(/[|\r\n]/g, '').trim().slice(0, 30); if (r && v) { r.n = v; sv(); } },
    drop: function (i) { var m = M(); m.routines.splice(i, 1); if (place && place.k === i) place = null; else if (place && typeof place.k === 'number' && place.k > i) place.k--; sv(); routines(); },
    summary: function () {
      if (!wkOn()) return null;
      var ws = weeks4(), k = 0, v = monday(today0());
      return { week: k + 1, lifts: liftCount(weekOf(v)), planned: hasMonth(), range: range(ws[0]).split(/[–-]/)[0].trim() + ' – ' + short(add(ws[3], 6)) };
    },
    _t: { weekOf: weekOf, weeks4: weeks4, monday: monday, lighter: lighter, sync: sync }
  };
})();
