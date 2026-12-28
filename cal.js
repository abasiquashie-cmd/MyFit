/* MyFit 5.59.0 - Personal calorie target (like tdeecalculator.net, same Mifflin-St Jeor base).
   - "Extra active" activity level (x1.9).
   - Optional body fat %: switches the base to Katch-McArdle.
   - Pace for fat loss / muscle gain (slow, steady, fast). Nothing changes until the person picks one.
   - Card in Profile > Goals & targets: target, maintenance, activity, pace, body fat. */
(function () {
  'use strict';
  if (typeof targets !== 'function' || typeof S === 'undefined') return;

  // Labels in pounds like the rest of the app (5.93.0); the calories are unchanged (3,500 kcal ≈ 1 lb).
  var LOSS = { slow: [275, 'about \u00bd lb'], steady: [550, 'about 1 lb'], fast: [825, 'about 1\u00bd lb'] };
  var GAIN = { slow: [125, 'about \u00bc lb'], steady: [250, 'about \u00bd lb'], fast: [500, 'about 1 lb'] };
  var ACT = [[1.2, 'Sedentary'], [1.375, 'Light'], [1.5, 'Moderate'], [1.725, 'Very active'], [1.9, 'Extra active']];

  function P() { return S.profile || {}; }
  function kg() { return (+P().weight || 0) / 2.20462; }
  function bf() { var b = +P().bodyFat559; return b >= 3 && b <= 60 ? b : 0; }
  function mifflin() { var p = P(); return 10 * kg() + 6.25 * (+p.height || 0) - 5 * (+p.age || 0) + (p.sex === 'male' ? 5 : -161); }
  function bmr() { var b = bf(); return b ? 370 + 21.6 * kg() * (1 - b / 100) : mifflin(); }
  function act() { return +P().activity || 1.2; }
  function r50(x) { return 50 * Math.round(x / 50); }
  function maintenance() { return r50(bmr() * act()); }
  function paceTable() { var g = P().goal; return g === 'cut' ? LOSS : g === 'bulk' ? GAIN : null; }

  var prev = targets;
  targets = function () {
    var e = prev.apply(this, arguments);
    try {
      var p = P(), pace = p.pace559, tab = paceTable(), on = bf() || (pace && tab && tab[pace]);
      if (!on || !(e && e[0] > 0)) return e;
      var k;
      if (pace && tab && tab[pace]) {
        k = bmr() * act() + (p.goal === 'cut' ? -tab[pace][0] - Math.min(200, +S.goalTrim518 || 0) : tab[pace][0]);
      } else {
        k = bmr() * act() + (e[0] - mifflin() * act()); // keep MyFit's usual goal adjustment, on the body-fat base
      }
      k = Math.max(leastFood748.kcal(), r50(k));
      if (k === e[0]) return e;
      var pr = Math.min(e[1], Math.floor(0.35 * k / 4)), f = Math.round(e[3] * k / e[0]);
      return [k, pr, Math.max(0, Math.round((k - 4 * pr - 9 * f) / 4)), f];
    } catch (err) { return e; }
  };

  function sv() { try { save(); } catch (e) {} try { render(); } catch (e) {} }
  window.cal559 = {
    act: function (v) { v = +v; if (ACT.some(function (a) { return a[0] === v; })) { P().activity = v; sv(); } },
    pace: function (v) { var p = P(); if (p.pace559 === v) delete p.pace559; else p.pace559 = v; sv(); },
    bf: function (v) { var p = P(), n = +v; if (v === '' || !(n >= 3 && n <= 60)) delete p.bodyFat559; else p.bodyFat559 = Math.round(n * 10) / 10; sv(); }
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function card() {
    var p = P(), t = targets(), tab = paceTable(), pace = p.pace559, m = maintenance();
    var line;
    if (tab && pace && tab[pace]) line = (p.goal === 'cut' ? 'Fat loss' : 'Muscle gain') + ' at a ' + pace + ' pace: ' + tab[pace][1] + ' a week.';
    if (line && p.goal === 'cut' && (m - t[0]) / 500 < tab[pace][0] / 550 - 0.2) line = 'Fat loss at about ' + Math.max(0.1, Math.round((m - t[0]) / 50) / 10) + ' lb a week. That is the fastest I can plan safely for you.'; // 7.48.1
    else if (line) { /* the pace they picked */ }
    else if (tab) line = 'Standard pace. Pick a pace below if you want to choose your own.';
    else line = 'Your goal keeps you close to maintenance.';
    var h = '<div class="tag559">YOUR DAILY TARGET</div><div class="big559">' + t[0].toLocaleString() + ' kcal</div>' +
      '<div class="sub559">Maintenance about ' + m.toLocaleString() + ' kcal' + (bf() ? ' (from your body fat)' : '') + '.<br>' + esc(line) + '</div>' +
      '<label class="l559">Activity<select onchange="cal559.act(this.value)">' +
      ACT.map(function (a) { return '<option value="' + a[0] + '"' + (act() === a[0] ? ' selected' : '') + '>' + a[1] + '</option>'; }).join('') + '</select></label>';
    if (tab) {
      h += '<div class="l559">Pace</div><div class="chips559">' + ['slow', 'steady', 'fast'].map(function (k) {
        return '<button type="button" class="' + (pace === k ? 'on' : '') + '" onclick="cal559.pace(\'' + k + '\')">' + k.charAt(0).toUpperCase() + k.slice(1) + '<small>' + tab[k][1] + '/wk</small></button>';
      }).join('') + '</div>';
    }
    h += '<label class="l559">Body fat % <span>(optional, more accurate)</span><input type="number" inputmode="decimal" min="3" max="60" step="0.5" placeholder="Leave blank if unsure" value="' + (bf() || '') + '" onchange="cal559.bf(this.value)"></label>';
    var box = document.createElement('section');
    box.className = 'cal559';
    box.innerHTML = h;
    return box;
  }

  function enhance() {
    try {
      var app = document.getElementById('app'); if (!app) return;
      // "Extra active" in every activity list (Edit profile & program, setup).
      app.querySelectorAll('select').forEach(function (s) {
        var vals = Array.prototype.map.call(s.options, function (o) { return o.value; });
        if (vals.indexOf('1.725') >= 0 && vals.indexOf('1.9') < 0) {
          var o = new Option('Extra active', '1.9'); s.add(o);
          if (act() === 1.9) s.value = '1.9';
        }
      });
      if (app.querySelector('.cal559')) return;
      var hs = Array.prototype.filter.call(app.querySelectorAll('h2,h3'), function (h) { return /^Your daily targets/.test(h.textContent.trim()); });
      if (!hs.length) return;
      var sec = hs[0].closest('section') || hs[0];
      sec.parentNode.insertBefore(card(), sec);
    } catch (e) {}
  }
  if (typeof render === 'function') {
    var r0 = render;
    render = function () { var out = r0.apply(this, arguments); enhance(); return out; };
  }
  var css = document.createElement('style');
  css.textContent = '.cal559{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-2e3d35,#2e3d35);border-radius:18px;padding:18px;margin:14px 0;color:var(--k-ffffff,#fff)}' +
    '.tag559{font-size:14px;letter-spacing:.06em;color:var(--k-a5ef91,#a5ef91);font-weight:700}' +
    '.big559{font-size:30px;font-weight:800;color:var(--k-a5ef91,#a5ef91);margin:2px 0}' +
    '.sub559{font-size:17px;color:var(--k-e4eee7,#e4eee7);line-height:1.45}' +
    '.cal559 .l559{display:block;font-size:17px;color:var(--k-e4eee7,#e4eee7);margin:16px 0 8px;font-weight:600}' +
    '.cal559 .l559 span{font-weight:400;color:var(--k-c5d6c9,#c5d6c9);font-size:15px}' +
    '.cal559 select,.cal559 input{display:block;width:100%;box-sizing:border-box;margin-top:8px;font-size:18px;min-height:48px}' +
    '.chips559{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
    '.chips559 button{background:transparent;color:var(--k-ffffff,#fff);border:1px solid var(--k-64796b,#64796b);border-radius:12px;padding:10px 4px;font-size:16px;min-height:56px;line-height:1.3}' +
    '.cal559 .chips559 button small{display:block;font-size:14px;color:var(--k-c5d6c9,#c5d6c9)}' +
    '.chips559 button.on{background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714);border-color:var(--k-a5ef91,#a5ef91);font-weight:800}' +
    '.cal559 .chips559 button.on small{color:var(--k-101714,#101714)!important;font-weight:700}';
  document.head.appendChild(css);
  window.__cal559 = { maintenance: maintenance, bmr: bmr };
})();
