/* 6.2.0 Train on a rest day, make up missed sessions, recover after streaks, ease back after a break.
   1. "Train today instead" on rest and cardio days: make up a session missed earlier this week, or pick one.
      Today becomes a normal workout day; "Back to rest day" undoes it. Only today changes.
   2. After 4+ days trained in a row the coach says so and today's session drops a set per exercise (never below 2).
   3. First session after 7+ days off: a welcome-back note and load targets about 10% lighter. The next session
      builds from that one through the usual targets.
   4. A made-up session takes the missed day's place, so it counts toward the week instead of as an extra. */
(function () {
  if (window.restday620) return;
  var KEY = 'restSwap620';
  var LIFT = ['lower', 'posterior', 'push', 'pull', 'upper', 'full'];
  var PICK = ['upper', 'lower', 'full', 'push', 'pull', 'posterior', 'mobility'];
  var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tdy() { return safe(function () { return today(); }, new Date().toISOString().slice(0, 10)); }
  function idx(d) { return (new Date(d + 'T12:00:00').getDay() + 6) % 7; }
  function addD(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
  function diff(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function week(d) { var m = addD(d, -idx(d)); return [0, 1, 2, 3, 4, 5, 6].map(function (i) { return addD(m, i); }); }
  function nm(t) { return safe(function () { return names[t]; }, t) || t; }
  function swaps() { var s = safe(function () { return S; }, null); if (!s) return {}; if (!s[KEY] || typeof s[KEY] !== 'object') s[KEY] = {}; return s[KEY]; }
  function store() { safe(function () { save(); }); }
  function trained(d) {
    return safe(function () { return Object.keys(S.work || {}).some(function (k) { return k.indexOf(d + '|') === 0 && +S.work[k].sets > 0; }); }, false);
  }
  function trainDates() {
    var out = {};
    safe(function () { Object.keys(S.work || {}).forEach(function (k) { if (+S.work[k].sets > 0) out[k.slice(0, 10)] = 1; }); });
    return Object.keys(out).sort();
  }

  /* ---------- schedule ---------- */
  var base = typeof schedule === 'function' ? schedule : function () { return []; };
  function apply(t) {
    var sw = swaps(), wk = week(tdy()), out = t.slice();
    wk.forEach(function (d) {
      var s = sw[d]; if (!s || !s.type) return;
      out[idx(d)] = s.type;
      if (s.from && s.from < d && wk.indexOf(s.from) >= 0) out[idx(s.from)] = 'rest';
    });
    return out;
  }
  if (typeof schedule === 'function') schedule = function () { var t = base.apply(this, arguments); try { return Array.isArray(t) ? apply(t) : t; } catch (e) { return t; } };

  function plain() { return safe(function () { return base(); }, []); }
  function missed() {
    var t = tdy(), b = plain(), sw = swaps(), used = {};
    Object.keys(sw).forEach(function (d) { if (sw[d] && sw[d].from && d !== t) used[sw[d].from] = 1; });
    var from = safe(function () { return traindays735.since(); }, '') || ''; // 7.35.0 nothing is missed before they joined or changed their days
    return week(t).filter(function (d) { return d < t && d >= from && LIFT.indexOf(b[idx(d)]) >= 0 && !trained(d) && !used[d]; })
      .map(function (d) { return { date: d, type: b[idx(d)] }; });
  }
  function current() { var s = swaps()[tdy()]; return s && s.type ? s : null; }
  function baseToday() { var b = plain(); return b[idx(tdy())]; }
  function canSwap() { var w = baseToday(); return !current() && (w === 'rest' || w === 'mobility') && !trained(tdy()); }

  /* ---------- recovery and welcome back ---------- */
  function streak() {
    var t = tdy(), n = 0, d = addD(t, -1);
    while (trained(d) && n < 30) { n++; d = addD(d, -1); }
    return n;
  }
  function liftToday() { var w = safe(function () { return workout(); }, 'rest'); return LIFT.indexOf(w) >= 0; }
  function light() { return liftToday() && streak() >= 4; }
  function gap() {
    var t = tdy(), ds = trainDates().filter(function (d) { return d < t; });
    if (!ds.length) return 0;
    return diff(ds[ds.length - 1], t);
  }
  function welcome() { return liftToday() && gap() >= 8; }

  var exBase = typeof exerciseList === 'function' ? exerciseList : null;
  if (exBase) exerciseList = function (e) {
    var rows = exBase.apply(this, arguments);
    try {
      if (!Array.isArray(rows) || LIFT.indexOf(e) < 0) return rows;
      var selected = safe(function () { return day(); }, tdy());
      if (selected !== tdy() || !light()) return rows;
      return rows.map(function (r) {
        var p = String(r).split('|'); if (p.length < 3 || !(+p[1] > 2)) return r;
        p[1] = String(+p[1] - 1); return p.join('|');
      });
    } catch (x) { return rows; }
  };

  function note() {
    var s = current();
    if (s) {
      var from = s.from ? ' Making up ' + DAYS[idx(s.from)] + '\u2019s session.' : '';
      return { text: 'You swapped today\u2019s rest for a workout.' + from, undo: true };
    }
    if (welcome()) return { text: 'Welcome back. It\u2019s been ' + gap() + ' days, so today\u2019s weights start about 10% lighter. Next session builds back up.' };
    if (light()) return { text: 'You\u2019ve trained ' + streak() + ' days in a row. Today is a bit lighter: one less set per exercise.' };
    return null;
  }

  /* ---------- sheet ---------- */
  function open() {
    var m = missed(), st = streak();
    var h = '<div class="rs620"><h2>Train today instead</h2>' +
      '<p>Today is a planned ' + (baseToday() === 'mobility' ? 'cardio and mobility day' : 'rest day') + '. Only today changes; the rest of your week stays as planned.</p>' +
      (st >= 4 ? '<p class="rs620-warn">You\u2019ve trained ' + st + ' days in a row. Rest is when you get stronger, so today\u2019s session will be a bit lighter.</p>' : '') +
      (m.length ? '<h3>Make up a missed workout</h3>' + m.map(function (x) {
        return '<button class="rs620-opt" onclick="restday620.pick(\'' + x.type + '\',\'' + x.date + '\')"><b>' + E(nm(x.type)) + '</b><small>Missed ' + DAYS[idx(x.date)] + '</small></button>';
      }).join('') : '') +
      '<h3>' + (m.length ? 'Or pick a workout' : 'Pick a workout') + '</h3><div class="rs620-grid">' +
      PICK.map(function (t) { return '<button class="rs620-opt" onclick="restday620.pick(\'' + t + '\')"><b>' + E(nm(t)) + '</b></button>'; }).join('') +
      '</div><button class="rs620-cancel" onclick="closeSheet517()">Keep my rest day</button></div>';
    safe(function () { sheet517(h); });
  }
  function pick(type, from) {
    if (PICK.indexOf(type) < 0) return;
    var sw = swaps(), t = tdy();
    Object.keys(sw).forEach(function (d) { if (diff(d, t) > 14) delete sw[d]; });
    sw[t] = { type: type }; if (from) sw[t].from = from;
    store(); safe(function () { closeSheet517(); }); safe(function () { render(); });
  }
  function undo() {
    var sw = swaps(); delete sw[tdy()];
    store(); safe(function () { render(); });
  }

  /* ---------- cards ---------- */
  function decorate() {
    var app = document.getElementById('app'); if (!app) return;
    var cards = [app.querySelector('.rd-today-wo .rd-today-in, .wn-wo .rd-today-in'), app.querySelector('.rd-session .rd-session-top > div')];
    var n = note(), sw = canSwap();
    cards.forEach(function (c) {
      if (!c) return;
      var card = c.closest('.rd-today-wo, .wn-wo, section'), acts = card && card.querySelector('.rd-actions');
      if (acts && sw && !acts.querySelector('.rs620-btn') && !(card.classList.contains('td-pair') && acts.firstChild)) { // next to Start it is behind a tap on the line (redesign.js, workMore)
        var b = document.createElement('button'); b.className = 'rd-secondary rs620-btn'; b.type = 'button';
        b.textContent = baseToday() === 'mobility' ? 'Lift instead' : 'Train today instead';
        if (card.classList.contains('td-pair')) { b.setAttribute('aria-label', b.textContent); b.textContent = b.textContent.replace(' today', ''); }
        b.onclick = open; acts.appendChild(b);
      }
      if (n && !c.querySelector('.rs620-note')) {
        var p = document.createElement('p'); p.className = 'rs620-note';
        p.textContent = n.text + ' ';
        if (n.undo) { var u = document.createElement('button'); u.type = 'button'; u.className = 'rs620-undo'; u.textContent = 'Back to rest day'; u.onclick = undo; p.appendChild(u); }
        var meta = c.querySelector('.rd-meta'); if (meta) meta.after(p); else c.appendChild(p);
      }
    });
    // Live target: about 10% lighter on the first session back
    if (welcome()) {
      app.querySelectorAll('.t560:not([data-rs620])').forEach(function (box) {
        box.setAttribute('data-rs620', '1');
        var big = box.querySelector('.big'), why = box.querySelector('p'); if (!big || / in box|help| m$/i.test(big.textContent)) return; // box jumps, assisted machines and sleds already start easier (features.js)
        var m = big.textContent.match(/^([\d.]+) lb × (.+)$/);
        if (m) {
          var w = +m[1], inc = w <= 20 ? 1 : 2.5, nw = Math.max(inc, Math.floor(w * 0.9 / inc) * inc);
          big.textContent = (Math.round(nw * 10) / 10) + ' lb × ' + m[2];
        }
        if (why) why.textContent = 'First session in ' + gap() + ' days: about 10% lighter so your body can settle back in. Next time builds back up from today.';
      });
    }
  }
  var queued = false;
  function soon() { if (queued) return; queued = true; setTimeout(function () { queued = false; safe(decorate); }, 0); }
  if (typeof render === 'function') {
    var r0 = render;
    render = function () { var v = r0.apply(this, arguments); soon(); return v; };
  }
  function watch() {
    var app = document.getElementById('app'); if (!app) return setTimeout(watch, 300);
    new MutationObserver(soon).observe(app, { childList: true, subtree: true });
    soon();
  }
  watch();

  var css = document.createElement('style');
  css.textContent =
    '.rs620 h2{margin:0 0 6px;font-size:24px}.rs620 h3{margin:16px 0 8px;font-size:15px;letter-spacing:.6px;text-transform:uppercase;color:var(--k-c5d6c9,#c5d6c9)}' +
    '.rs620 p{color:var(--k-c5d6c9,#c5d6c9);font-size:16px;margin:6px 0}.rs620-warn{background:var(--k-2a2a1c,#2a2a1c);border:1px solid var(--k-6b5f2a,#6b5f2a);border-radius:12px;padding:10px 12px;color:var(--k-f0e2a8,#f0e2a8) !important}' +
    '.rs620-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '.rs620-opt{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:left;background:var(--k-1b2721,#1b2721);border:1px solid var(--k-2d3d33,#2d3d33);border-radius:14px;padding:12px 14px;margin:0 0 8px;color:var(--k-eef5ef,#eef5ef);font-size:16px}' +
    '.rs620-grid .rs620-opt{margin:0}.rs620-opt small{color:var(--k-a5ef91,#a5ef91);font-size:14px}' +
    '.rs620-cancel{width:100%;margin-top:14px;background:transparent;border:1px solid var(--k-2d3d33,#2d3d33);border-radius:14px;padding:12px;color:var(--k-c5d6c9,#c5d6c9);font-size:16px}' +
    '#app .rs620-note{margin:8px 0 4px;font-size:15px;line-height:1.4;color:var(--k-eef5ef,#eef5ef);background:var(--k-101714b8,rgba(16,23,20,.72));border-left:3px solid var(--k-a5ef91,#a5ef91);border-radius:8px;padding:8px 10px}' +
    '#app .rs620-undo{background:none;border:0;padding:0;color:var(--k-a5ef91,#a5ef91);font-weight:800;text-decoration:underline;font-size:15px}';
  document.head.appendChild(css);

  window.restday620 = { canSwap: canSwap, open: open, pick: pick, undo: undo, missed: missed, streak: streak, gap: gap, light: light, welcome: welcome, current: current };
})();
