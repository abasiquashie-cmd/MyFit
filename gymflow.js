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
  /* Each workout opens its own routines: e.g. quads & calves day gets the quads and calves warm-up and stretch. */
  var DAY = { lower: 'lower', posterior: 'post', push: 'push', pull: 'pull', upper: 'upper', full: 'full' };
  var LEGS = /squat|\bleg|lunge|calf|deadlift|hip thrust|glute|hamstring|step-up|split|good morning|adductor|abductor/i;
  var UPPER = /press|row|curl|pull|fly|flye|raise|dip|tricep|push-up|chin|lat\b|shrug|face|pec|delt/i;

  function on() { return safe(function () { return !(S.fuller539 && S.fuller539.off); }, true); }
  function kind() { return safe(function () { return (typeof entryMode !== 'undefined' && entryMode === 'live' && typeof entryWorkout !== 'undefined' && entryWorkout) || workout(); }, ''); }
  function moves(k) {
    var rows = safe(function () { return exerciseList(k); }, null) || safe(function () { return livePlan(); }, []) || [];
    return rows.map(function (r) { return String(Array.isArray(r) ? r[0] : (r && r.name) || r).split('|')[0]; });
  }
  /* A day the coach didn't name (your own plan, a swapped day): judge it by its exercises. */
  function dayKey(k) {
    k = k || kind();
    if (DAY[k]) return DAY[k];
    if (k === 'mobility' || k === 'cardio' || k === 'rest') return 'cardio';
    var m = moves(k), legs = 0, up = 0;
    m.forEach(function (n) { if (LEGS.test(n)) legs++; else if (UPPER.test(n)) up++; });
    if (!legs && !up) return 'full';
    return legs && !up ? 'lower' : up && !legs ? 'upper' : 'full';
  }
  function warmId(k) { var d = dayKey(k); return d === 'cardio' ? 'warm_run' : 'wu_' + d; }
  function coolId(k) { var d = dayKey(k); return d === 'cardio' ? 'cool_run' : 'cs_' + d; }
  function flags() { S.gym695 = S.gym695 || {}; return S.gym695; }
  function anySets() { return safe(function () { var d = today() + '|'; return Object.keys(S.setDetails || {}).some(function (k) { return k.indexOf(d) === 0 && (S.setDetails[k] || []).length; }); }, false); }

  function len(id) { return safe(function () { return c537x.min(id); }, 5) || 5; } // 7.27.0 with the time to get into position
  function start(id) { safe(function () { closeSheet517(); }); safe(function () { c537.stretch(id); }); }
  function offerWarm() {
    sheet517('<div class="gf695"><h2>Warm up first?</h2><p>A guided warm-up for today\u2019s session gets your joints and muscles ready before the first set.</p>' +
      '<button class="wide" onclick="gymflow695.start(\'' + warmId() + '\')">Start warm-up \u00b7 ' + len(warmId()) + ' min</button>' +
      '<button class="alt wide" onclick="closeSheet517()">Skip</button></div>');
  }
  function offerCool() {
    sheet517('<div class="gf695"><h2>Cool down?</h2><p>Guided stretches for the muscles you just trained.</p>' +
      '<button class="wide" onclick="gymflow695.start(\'' + coolId() + '\')">Start cool-down \u00b7 ' + len(coolId()) + ' min</button>' +
      '<button class="alt wide" onclick="closeSheet517()">Not now</button></div>');
  }
  function menu() {
    sheet517('<div class="gf695"><h2>Stretches</h2>' +
      '<button class="wide" onclick="gymflow695.start(\'' + warmId() + '\')">Warm-up \u00b7 ' + len(warmId()) + ' min</button>' +
      '<button class="wide" onclick="gymflow695.start(\'' + coolId() + '\')">Cool-down \u00b7 ' + len(coolId()) + ' min</button>' +
      '<button class="alt wide" onclick="closeSheet517();c537.library()">Stretch library</button>' +
      '<small>Your workout stays open. Close the stretch to come back to it.</small></div>');
  }

  /* 6.9.6 Start workout: the day's warm-up and stretch starts by itself, once a day, before any set is
     logged. The start passes through the safety note first, so this waits until the workout is live. */
  var lastMode = null;
  function maybeWarm() {
    var m = typeof entryMode !== 'undefined' ? entryMode : '';
    var was = lastMode; lastMode = m;
    if (m !== 'live' || was === 'live' || was === null) return;
    if (!on() || anySets() || kind() === 'rest') return;
    var f = flags(); if (f.warm === today()) return;
    f.warm = today(); save();
    setTimeout(function () { start(warmId()); }, 200);
  }
  /* 6.9.6 Finish workout: the day's stretch starts by itself. */
  if (typeof finishLiveWorkout === 'function') {
    var fl0 = finishLiveWorkout;
    window.finishLiveWorkout = finishLiveWorkout = function () {
      var x = fl0.apply(this, arguments);
      safe(function () { if (on() && anySets()) setTimeout(function () { start(coolId()); }, 250); });
      return x;
    };
  }

  /* 6.9.6 Every guided stretch gets a clear Skip button at the top. */
  function addSkip() {
    var c = document.querySelector('#sheet517 .c537');
    if (!c || c.querySelector('.gf696-skip')) return;
    var sm = c.querySelector('small'); if (!sm || !/move \d+ of/.test(sm.textContent)) return;
    var warm = /warm-up|warm up/i.test(sm.textContent);
    var b = document.createElement('button');
    b.className = 'gf696-skip'; b.type = 'button';
    b.textContent = warm ? 'Skip warm-up' : 'Skip stretch';
    b.onclick = function () { safe(function () { closeSheet517(); }); };
    c.insertBefore(b, c.firstChild);
  }
  safe(function () { new MutationObserver(addSkip).observe(document.body, { childList: true, subtree: true }); });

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
        return '<li><b>' + E(k.slice(d.length + 1)) + '</b>: ' + w[k].map(function (x) { return x.load === 45 && !x.dist && liveQuick725.bar(k.slice(d.length + 1)) ? 'Bar \u00d7 ' + x.reps : measure737.line(x); }).join(', ') + '</li>';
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
  document.head.insertAdjacentHTML('beforeend', '<style>.gf695 h2{margin:0 0 6px}.gf695 p{margin:0 0 12px}.gf695 button{margin:6px 0}.gf695 small{display:block;color:var(--k-9fb3a4,#9fb3a4);margin-top:6px}' +
    '.gf696-skip{display:block;margin:0 52px 10px auto;background:transparent;border:1px solid var(--k-5c7a63,#5c7a63);color:var(--k-d8ecd9,#d8ecd9);border-radius:999px;padding:8px 16px;font-weight:600}#entryPanel .gf695-btn{width:100%;margin:8px 0}.gf695-wu ul{margin:6px 0;padding-left:18px}.gf695-wu small{color:var(--k-9fb3a4,#9fb3a4)}</style>');
  window.gymflow695 = { start: start, menu: menu, offerWarm: offerWarm, offerCool: offerCool, warmId: warmId, coolId: coolId, dayKey: dayKey };
})();
