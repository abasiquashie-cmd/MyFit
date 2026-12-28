/* MyFit 6.8.6: two health answers that changed too little.
   1. "Pregnant or gave birth in the last 6 months" only changed the exercise list. A follow-up now asks
      which one, and whether the person is breastfeeding:
        - pregnant: no calorie deficit, and a note to check with a doctor or midwife
        - breastfeeding: about 400 kcal and 25 g protein more a day (milk takes about that much), so any
          weight comes off slowly
        - gave birth, not breastfeeding: a gentle deficit, at most 250 kcal under maintenance
      The Workout and Today cards say to get a doctor's or midwife's OK first (usually at the 6-week check).
   2. "Medicine for a chronic condition" only said to check with a doctor. A follow-up asks if it's for
      diabetes; if so, workout cards remind people to check blood sugar and keep a fast snack nearby.
   Answers live in S.care686 = { preg: 'pregnant' | 'bf' | 'post', diab: true }. Own targets are left alone. */
(function () {
  'use strict';
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var E = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // Asked thousands of times while a plan is made. No answers saved yet is normal, so look before reading:
  // a caught error each time froze "Plan my 2 weeks" for many seconds (7.31.1).
  function yes(k) { var h = typeof S === 'object' && S ? S.health680 : null; return !!(h && Array.isArray(h.yes) && h.yes.indexOf(k) >= 0); }
  function C() { return (typeof S === 'object' && S && S.care686) || {}; }
  function preg() { return yes('preg') ? C().preg || '' : ''; }
  function diab() { return yes('meds') && !!C().diab; }

  /* ---------- calories ---------- */
  if (typeof targets === 'function') {
    var prev = targets;
    window.targets = targets = function () {
      var e = prev.apply(this, arguments);
      try {
        var p = preg(); if (!p || !(e && e[0] > 0) || safe(function () { return S.profile.myTargets660 && S.profile.myTargets660.k > 0; }, false)) return e;
        var maint = safe(function () { return 50 * Math.round(((10 * S.profile.weight / 2.20462 + 6.25 * S.profile.height - 5 * S.profile.age - 161) * (S.profile.activity || 1.2)) / 50); }, 0);
        var k = e[0], pr = e[1];
        if (p === 'pregnant') k = Math.max(k, maint);
        else if (p === 'bf') { k = Math.max(k, maint - 250) + 400; pr += 25; }
        else if (p === 'post') k = Math.max(k, maint - 250);
        k = Math.max(p === 'bf' ? 1800 : 1500, 50 * Math.round(k / 50));
        if (k === e[0] && pr === e[1]) return e;
        pr = Math.min(pr, Math.floor(0.35 * k / 4));
        var f = Math.round(e[3] * k / e[0]);
        return [k, pr, Math.max(0, Math.round((k - 4 * pr - 9 * f) / 4)), f];
      } catch (err) { return e; }
    };
  }

  /* ---------- follow-up questions under the health check ---------- */
  var PREG = [['pregnant', 'I\u2019m pregnant'], ['bf', 'I gave birth and I\u2019m breastfeeding'], ['post', 'I gave birth and I\u2019m not breastfeeding']];
  function current() {
    var inSetup = !!document.querySelector('#app .hc680') && safe(function () { return !setup596().completed; }, false);
    return inSetup ? safe(function () { return setup596().draft.care686 || {}; }, {}) : C();
  }
  function store(o) {
    var inSetup = safe(function () { return !setup596().completed; }, false) && !document.querySelector('#sheet517 .hc680');
    if (inSetup) { safe(function () { setupField596('care686', o); }); }
    else { S.care686 = o; safe(function () { save(); }); }
  }
  function follow(box) {
    var cur = current();
    var pt = box.querySelector('input[value=preg]'), mt = box.querySelector('input[value=meds]');
    [[pt, 'preg'], [mt, 'meds']].forEach(function (x) {
      var input = x[0]; if (!input) return;
      var lab = input.closest('label'); if (!lab) return;
      var f = box.querySelector('[data-care686="' + x[1] + '"]');
      if (!input.checked) { if (f) f.remove(); return; }
      if (f) return;
      f = document.createElement('div'); f.className = 'care686'; f.setAttribute('data-care686', x[1]);
      if (x[1] === 'preg') {
        f.innerHTML = '<span>Which one?</span>' + PREG.map(function (o) {
          return '<label><input type="radio" name="care686p" value="' + o[0] + '"' + (cur.preg === o[0] ? ' checked' : '') + '> ' + E(o[1]) + '</label>';
        }).join('');
        f.addEventListener('change', function (ev) { var o = Object.assign({}, current(), { preg: ev.target.value }); store(o); });
      } else {
        f.innerHTML = '<label><input type="checkbox" value="diab"' + (cur.diab ? ' checked' : '') + '> It\u2019s for diabetes</label>';
        f.addEventListener('change', function (ev) { var o = Object.assign({}, current()); if (ev.target.checked) o.diab = true; else delete o.diab; store(o); });
      }
      lab.insertAdjacentElement('afterend', f);
    });
  }
  function scan() { document.querySelectorAll('.hc680').forEach(follow); }
  document.addEventListener('change', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('.hc680') && !ev.target.closest('.care686')) setTimeout(scan, 0); });

  /* Setup's answers move to the profile when setup finishes. */
  if (typeof setupFinish596 === 'function') {
    var fin0 = setupFinish596;
    setupFinish596 = function () {
      var st = setup596(), was = st.completed, c = st.draft && st.draft.care686;
      var out = fin0.apply(this, arguments);
      try { if (!was && setup596().completed && c) { S.care686 = Object.assign({}, c); save(); } } catch (e) { }
      return out;
    };
  }

  /* ---------- notes on workout cards ---------- */
  var NOTE = {
    pregnant: 'Pregnancy: check with your doctor or midwife about exercise. After the first 3 months, skip lying flat on your back and anything with a fall risk. Stop if you feel pain, dizziness or bleeding.',
    bf: 'After birth: get your doctor\u2019s or midwife\u2019s OK before training, usually at the 6-week check. Start gently and stop if you notice pain, bleeding or leaking. Feed or pump before you train if that\u2019s more comfortable.',
    post: 'After birth: get your doctor\u2019s or midwife\u2019s OK before training, usually at the 6-week check. Start gently and stop if you notice pain, bleeding or leaking.'
  };
  var DIAB = 'Diabetes: if your medicine can cause lows (such as insulin), check your blood sugar before you train and keep juice or glucose tablets nearby. Stop if you feel shaky, sweaty or confused.';
  function notes() {
    var app = document.getElementById('app'); if (!app) return;
    var list = [];
    if (preg()) list.push(NOTE[preg()]);
    if (diab()) list.push(DIAB);
    var cards = app.querySelectorAll('.rd-workout .rd-session, .rd .rd-today-wo, .rd .wn-wo:not(.wn-done) .rd-today-in, .live-workout, .lw-card, [data-live-workout]');
    cards.forEach(function (el) {
      el.querySelectorAll('.care686-note').forEach(function (n) { if (list.indexOf(n.textContent) < 0) n.remove(); });
      list.forEach(function (t) {
        if (Array.prototype.some.call(el.querySelectorAll('.care686-note'), function (n) { return n.textContent === t; })) return;
        var p = document.createElement('p'); p.className = 'hc680-cue care686-note'; p.textContent = t; el.appendChild(p);
      });
    });
  }
  if (typeof render === 'function') {
    var r0 = render;
    window.render = render = function () { var x = r0.apply(this, arguments); try { scan(); notes(); } catch (e) { } return x; };
  }
  var st = document.createElement('style');
  st.textContent = '.care686{margin:-2px 0 4px 28px;display:grid;gap:6px;font-size:.92rem}.care686>span{color:var(--k-cfe6cf,#cfe6cf)}' +
    '.care686 label{display:flex;gap:8px;align-items:center}.care686 input{width:auto;margin:0;accent-color:var(--k-a5ef91,#a5ef91)}';
  document.head.appendChild(st);
  window.care686 = { preg: preg, diab: diab, scan: scan };
})();
