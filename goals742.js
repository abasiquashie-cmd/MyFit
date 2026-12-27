/* Rep Your World 7.42.0 - the Sport goal's season box.
   When the goal is "Play my sport", the goal editor asks: in season or off season, and which days are game days.
   In season, heavy leg days never fall on a game day or the day before (see sportFix in features.js).
   Saved in S.sport742 = {season: 'in' | 'off', days: [0..6]}, Monday is 0. */
(function () {
  'use strict';
  if (typeof goalEditor518 !== 'function' || typeof S === 'undefined') return;
  var DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  function sp() { return S.sport742 || {}; }
  function box() {
    var s = sp(), inn = s.season === 'in', days = Array.isArray(s.days) ? s.days : [];
    return '<section class="sp742" aria-label="Your sport season"><h3>Where are you in your season?</h3>' +
      '<div class="chips518"><button type="button" class="' + (inn ? 'on' : '') + '" aria-pressed="' + inn + '" onclick="sport742.season(\'in\')">In season</button>' +
      '<button type="button" class="' + (s.season === 'off' ? 'on' : '') + '" aria-pressed="' + (s.season === 'off') + '" onclick="sport742.season(\'off\')">Off season</button></div>' +
      (inn ? '<div class="mut518">Which days are game days?</div><div class="chips518">' + DN.map(function (n, i) {
        var on = days.indexOf(i) >= 0;
        return '<button type="button" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" onclick="sport742.day(' + i + ')">' + n + '</button>';
      }).join('') + '</div><p class="sp742-note">Heavy leg days stay off game days and the day before. Upper body and lighter work fill those slots.</p>'
        : s.season === 'off' ? '<p class="sp742-note">Off season is the time to build: full leg and strength days, any day of the week.</p>'
          : '<p class="sp742-note">Pick one so your plan knows when to keep your legs fresh.</p>') + '</section>';
  }
  var ed0 = goalEditor518;
  goalEditor518 = function (e, t, a) {
    var h = ed0.apply(this, arguments);
    try { if (e && e.dir === 'sport' && !e.changing) h += box(); } catch (x) { }
    return h;
  };
  function set(fn) { S.sport742 = Object.assign({}, S.sport742 || {}); fn(S.sport742); try { save(); } catch (x) { } try { render(); } catch (y) { } }
  window.sport742 = {
    season: function (v) { set(function (s) { s.season = v === 'off' ? 'off' : 'in'; if (!Array.isArray(s.days)) s.days = []; }); },
    day: function (i) { set(function (s) { var d = (s.days || []).slice(), k = d.indexOf(i); if (k >= 0) d.splice(k, 1); else d.push(i); s.days = d.sort(); s.season = 'in'; }); }
  };
  var st = document.createElement('style');
  st.textContent = '.sp742{margin:14px 0;padding:14px;border:1px solid var(--k-a5ef9140,rgba(165,239,145,.3));border-radius:14px}.sp742 h3{margin:0 0 8px;font-size:1.1rem}.sp742 .chips518 button{min-height:46px;font-size:1rem}.sp742-note{margin:10px 0 0;font-size:.95rem;line-height:1.45;color:var(--k-cfe6cf,#cfe6cf)}';
  document.head.appendChild(st);
})();
