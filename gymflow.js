/* MyFit 6.9.5 - Stretches inside the workout.
   The warm-up and cool-down were listed in the session plan, but "Start workout" went straight to the first
   exercise and nothing offered them during or after. Now, while "Warm-up and stretch" is on:
   - Start workout offers the day's 5-minute warm-up first (Start warm-up or Skip), once a day.
   - The live workout has a Stretches button: warm-up, cool-down or the stretch library, any time.
   - Finish workout offers the cool-down for the muscles trained.
   The recap also lists any warm-up sets logged. */
(function () {
  'use strict';
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var E = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var WU = { lower: 'wu_lower', push: 'wu_push', pull: 'wu_pull', posterior: 'wu_post', upper: 'wu_upper', full: 'wu_full' };
  var CD = { lower: 'cool_lower', posterior: 'cool_lower', push: 'cool_upper', pull: 'cool_upper', upper: 'cool_upper' };

  function on() { return safe(function () { return !(S.fuller539 && S.fuller539.off); }, true); }
  function kind() { return safe(function () { return (typeof entryWorkout !== 'undefined' && entryWorkout) || workout(); }, ''); }
  function warmId() { return WU[kind()] || 'warm_lift'; }
  function coolId() { return CD[kind()] || 'cool_full'; }
  function flags() { S.gym695 = S.gym695 || {}; return S.gym695; }
  function anySets() { return safe(function () { var d = today() + '|'; return Object.keys(S.setDetails || {}).some(function (k) { return k.indexOf(d) === 0 && (S.setDetails[k] || []).length; }); }, false); }

  function start(id) { safe(function () { closeSheet517(); }); safe(function () { c537.stretch(id); }); }
  function offerWarm() {
    sheet517('<div class="gf695"><h2>Warm up first?</h2><p>A 5-minute guided warm-up for today\u2019s session gets your joints and muscles ready before the first set.</p>' +
      '<button class="wide" onclick="gymflow695.start(\'' + warmId() + '\')">Start warm-up \u00b7 5 min</button>' +
      '<button class="alt wide" onclick="closeSheet517()">Skip</button></div>');
  }
  function offerCool() {
    sheet517('<div class="gf695"><h2>Cool down?</h2><p>Five minutes of stretching for the muscles you just trained.</p>' +
      '<button class="wide" onclick="gymflow695.start(\'' + coolId() + '\')">Start cool-down \u00b7 5 min</button>' +
      '<button class="alt wide" onclick="closeSheet517()">Not now</button></div>');
  }
  function menu() {
    sheet517('<div class="gf695"><h2>Stretches</h2>' +
      '<button class="wide" onclick="gymflow695.start(\'' + warmId() + '\')">Warm-up \u00b7 5 min</button>' +
      '<button class="wide" onclick="gymflow695.start(\'' + coolId() + '\')">Cool-down \u00b7 5 min</button>' +
      '<button class="alt wide" onclick="closeSheet517();c537.library()">Stretch library</button>' +
      '<small>Your workout stays open. Close the stretch to come back to it.</small></div>');
  }

  /* Start workout: offer the warm-up once a day, before any set is logged. The start passes through the
     safety note first, so this waits until the workout is actually live. */
  var lastMode = null;
  function maybeWarm() {
    var m = typeof entryMode !== 'undefined' ? entryMode : '';
    var was = lastMode; lastMode = m;
    if (m !== 'live' || was === 'live' || was === null) return;
    if (!on() || anySets() || kind() === 'rest') return;
    var f = flags(); if (f.warm === today()) return;
    f.warm = today(); save();
    setTimeout(offerWarm, 200);
  }
  /* Finish workout: offer the cool-down. */
  if (typeof finishLiveWorkout === 'function') {
    var fl0 = finishLiveWorkout;
    window.finishLiveWorkout = finishLiveWorkout = function () {
      var x = fl0.apply(this, arguments);
      safe(function () { if (on() && anySets()) setTimeout(offerCool, 250); });
      return x;
    };
  }

  /* Live workout: a Stretches button; recap: the warm-up sets logged. */
  function decorate() {
    var p = document.querySelector('#app #entryPanel');
    if (p && typeof entryMode !== 'undefined' && entryMode === 'live' && !p.querySelector('.gf695-btn')) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'alt gf695-btn'; b.textContent = 'Stretches';
      b.setAttribute('onclick', 'gymflow695.menu()');
      var fin = [].slice.call(p.querySelectorAll('button')).filter(function (x) { return /Finish workout/.test(x.textContent); })[0];
      if (fin && fin.parentNode) fin.parentNode.insertBefore(b, fin); else p.appendChild(b);
    }
    if (typeof tab !== 'undefined' && tab === 'WorkoutRecap') {
      var app = document.getElementById('app'), w = safe(function () { return S.warmup693 || {}; }, {}), d = safe(function () { return (finishedWorkout && finishedWorkout.date) || today(); }, '');
      var rows = Object.keys(w).filter(function (k) { return k.indexOf(d + '|') === 0 && w[k].length; }).map(function (k) {
        return '<li><b>' + E(k.slice(d.length + 1)) + '</b>: ' + w[k].map(function (x) { return (x.load === 45 ? 'Bar' : x.load + ' lb') + ' \u00d7 ' + x.reps; }).join(', ') + '</li>';
      });
      if (app && rows.length && !app.querySelector('.gf695-wu')) {
        var s = document.createElement('section'); s.className = 'gf695-wu';
        s.innerHTML = '<h3>Warm-up sets</h3><ul>' + rows.join('') + '</ul><small>Not counted in your work sets or next targets.</small>';
        var at = app.querySelector('section'); if (at && at.parentNode) at.parentNode.insertBefore(s, at.nextSibling); else app.appendChild(s);
      }
    }
  }
  if (typeof render === 'function') {
    var r0 = render;
    window.render = render = function () { var x = r0.apply(this, arguments); safe(decorate); safe(maybeWarm); return x; };
  }
  try { new MutationObserver(function () { if (document.getElementById('entryPanel') && !document.querySelector('#entryPanel .gf695-btn')) safe(decorate); }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true }); } catch (e) { }
  document.head.insertAdjacentHTML('beforeend', '<style>.gf695 h2{margin:0 0 6px}.gf695 p{margin:0 0 12px}.gf695 button{margin:6px 0}.gf695 small{display:block;color:#9fb3a4;margin-top:6px}' +
    '#entryPanel .gf695-btn{width:100%;margin:8px 0}.gf695-wu ul{margin:6px 0;padding-left:18px}.gf695-wu small{color:#9fb3a4}</style>');
  window.gymflow695 = { start: start, menu: menu, offerWarm: offerWarm, offerCool: offerCool, warmId: warmId, coolId: coolId };
})();
