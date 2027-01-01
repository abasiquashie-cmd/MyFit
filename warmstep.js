/* Rep Your World 7.54.0 - Warm-up sets, one at a time.
   They were folded into one line ("Warm-up sets 2 · effort 2-4"), so people walked past them. Now they are the first thing on
   the screen for the lifts that need them: what to lift, how many times, one Done button. Skip is right there, the weight can
   still be changed, and the pull-down is there afterwards as before (own warm-ups, taking one back).
   need(): 'full' for the first lift, and for a big lift on a part of the body that hasn't worked yet today; 'one' lighter set
   for another big lift on the same part, or a small move on a new part; nothing for a small move on a part that is already
   warm. What to lift comes from warmup.js; they are saved where it saves them and never count as work sets.
   minutes() puts them in the length of a workout (changeover.js). Loads before livequick.js, which draws the card. */
(function () {
  'use strict';
  if (window.warmstep754 || !window.warmup687) return;
  var BIG = /barbell|squat|deadlift|bench press|overhead press|pull-up|chin-up|hip thrust|leg press|lunge/i, SMALL = /calf|extension|raise|fly|pec deck|kickback|abduction|adduction|shrug|curl|pushdown|triceps|pull-apart|face pull|rear delt|crossover/i;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function kind(n) { return safe(function () { return measure737.kind(n); }, ''); }
  function area(n) { return kind(n) === 'box' ? 'legs' : safe(function () { return shortday728.area(n + '|3|10'); }, 'other'); }
  function need(name, before) {
    if (/ back-off sets$/i.test(name)) return '';
    if (!before.length) return 'full';
    var a = area(name), warm = before.some(function (b) { return area(b) === a; }); if (!/^(legs|push|pull)$/.test(a)) return '';
    return BIG.test(name) || !SMALL.test(name) ? warm ? 'one' : 'full' : warm ? '' : 'one';
  }
  function sets(name, W, r, how) {
    if (!how || (W == null && kind(name))) return [];
    if (kind(name) === 'help' && safe(function () { return liftplan690.aid(name); }, 0)) return []; // easier sets after your own pull-ups: you're warm
    var l = warmup687.plan(name, W || 0, r || 0); if (l.length < 2) return l;
    for (var i = l.length - 1; i > 0; i--) if (l[i][0] <= W * 0.78) break; // one set, close to the real weight but still light
    if (how === 'one') return [l[i]];
    return l.length > 2 && short() ? i ? [l[0], l[i]] : [l[0]] : l; // a workout under 40 minutes: two at most
  }
  function short() { return safe(function () { return fuller539.limit() < 40; }, false); }
  function off() { return !!safe(function () { return S.warm754 && S.warm754.off; }, 0); }
  /* folded or not counts at once on the screen, and from the next day for the plan, so no sets come or go mid-workout */
  function fold(y) { var w = S.warm754 = S.warm754 || {}; if (w.od !== today()) { w.was = off() ? 1 : 0; w.od = today(); } if (y) w.off = 1; else { delete w.off; delete w.d; delete w.l; } }
  function offPlan() { var w = safe(function () { return S.warm754; }, null) || {}; return w.od === today() ? !!w.was : off(); }
  function skipped(name) { return !!safe(function () { return !!S.warm754 && S.warm754.d === today() && S.warm754.l.indexOf(name) >= 0; }, false); }
  function trained(name) { return Object.keys(S.setDetails || {}).concat(Object.keys(S.work || {})).filter(function (k) { return k.slice(0, 11) === today() + '|' && k.slice(11) !== name && loggedSetCount(S, k) > 0; }).map(function (k) { return k.slice(11); }); }
  function list(name, W, r) { return sets(name, W, r, need(name, safe(function () { return trained(name); }, []))); }
  function done(name) { return safe(function () { return warmup687.warmups(name); }, []); }
  /* the warm-up to do now, or null */
  function now(name, W, r) {
    if (!name || off() || skipped(name)) return null;
    var l = list(name, W, r), i = done(name).length; return i < l.length ? { i: i, n: l.length, w: l[i][0], r: l[i][1], W: W } : null;
  }
  function skip(name) { var w = S.warm754 = S.warm754 || {}; if (w.d !== today()) { w.d = today(); w.l = []; } w.l.push(name); save(); }
  function add(name, s) { warmup687.add(name, s.w, s.r); restUntil = Date.now() + pause(name) * 1000; }
  function undo(name) { warmup687.drop(name); restUntil = 0; }
  function pause(name) { return safe(function () { return liveQuick725.bar(name); }, false) ? 60 : 45; }
  function next(name, s, n) {
    var k = kind(name), W = s.W, to = !W ? '' : k === 'box' ? W + ' in' : k === 'help' ? W + ' lb of help' : liveQuick725.body(name) ? W + ' lb added' : W + ' lb', at = k === 'box' || !(k || liveQuick725.body(name)) ? ' at ' : ' with ';
    return s.i < s.n - 1 ? 'A light set to get you ready' + (to ? ' for ' + to : '') + '.' : 'One light set, then ' + (n > 1 ? 'Set 1' : 'your set') + (to ? at + to : '') + '.';
  }
  function html(name, s, n) {
    var b = liveQuick725.bar(name), what = warmup687.show(s.w, s.r, name).replace(/^Bar /, 'Empty bar '), more = b ? s.w > 45 ? warmup687.plateText(s.w) : 'No plates' : liveQuick725.hands(name) ? 'in each hand' : '';
    return '<p class="t">Warm-up ' + (s.n > 1 ? (s.i + 1) + ' of ' + s.n : 'set') + '</p><p class="w"><b>' + E(what) + '</b>' + (more ? '<small>' + E(more) + '</small>' : '') + '</p><p class="y">' + next(name, s, n) + '</p>' +
      '<button type="button" data-wu="done">Done</button><div><button type="button" class="alt" data-wu="skip">Skip warm-up</button>' + (s.i ? '<button type="button" class="alt" data-wu="undo">Undo last</button>' : '') + '<button type="button" class="alt" data-wu="weight" aria-expanded="false">Change ' + (kind(name) === 'box' ? 'height' : kind(name) === 'help' ? 'help' : 'weight') + '</button></div>';
  }
  function effort(name, s) { return safe(function () { return warmup687.effort(name, s.w, s.W); }, null); }

  /* ---------- the time they take, from the last weight used or the app's starting weight ---------- */
  var known = {}, knownOn = '';
  function usual(name) {
    if (knownOn !== today()) { known = {}; knownOn = today(); }
    if (known[name] === undefined) known[name] = safe(function () { var l = lasttime555._t.lastSession(name, today()); return l ? Math.max.apply(null, l.a.map(function (x) { return measure737.num(x); })) : progress745.startWeight(name).w; }, 0) || 0;
    return known[name];
  }
  function minutes(rows) {
    if (offPlan()) return 0; var before = [], t = 0;
    rows.forEach(function (r) {
      var p = String(r).split('|'), n = p[0]; if (/sec|min/.test(p[2] || '')) return;
      if (safe(function () { return liveQuick725.needsWeight(n) || kind(n); }, false)) sets(n, usual(n), 10, need(n, before)).forEach(function (x) { t += x[1] * 3.5 + 10 + pause(n); });
      before.push(n);
    });
    return t / 60;
  }

  /* On or off, under More */
  function setting(after) {
    var d = document.createElement('div'), k = document.createElement('div'); d.className = 'lq-gap two'; d.innerHTML = '<h3>Warm-up sets</h3>'; k.setAttribute('role', 'group'); k.setAttribute('aria-label', 'Warm-up sets');
    var show = function () { [].forEach.call(k.children, function (b) { var y = (b.dataset.on === '1') !== off(); b.className = y ? 'on' : 'alt'; b.setAttribute('aria-pressed', y); }); };
    [['Show them first', '1'], ['Keep them folded', '']].forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0]; b.dataset.on = x[1]; b.addEventListener('click', function () { fold(!x[1]); save(); show(); after(); }); k.append(b); });
    show(); d.append(k); return d;
  }
  var css = document.createElement('style'), P = '#app #entryPanel.lqf ';
  css.textContent = [
    P + '.lq-wstep { padding: 14px; border-radius: 18px; border: 2px solid var(--k-f5a83a,#f5a83a); background: var(--k-142019,#142019); text-align: center; } ' + P + '.lq-wstep[hidden] { display: none !important; } ' + P + '.lq-wstep p { margin: 0; }',
    P + '.lq-wstep .t { font-size: 17px; font-weight: 700; color: var(--k-ffd27a,#ffd27a); } ' + P + '.lq-wstep .w b { display: block; margin-top: 4px; font-size: 36px; line-height: 1.1; color: var(--k-ffffff,#fff); } ' + P + '.lq-wstep .w small { display: block; font-size: 16px; color: var(--k-c5d6c9,#c5d6c9); }',
    P + '.lq-wstep .y { margin: 8px 0 12px; font-size: 16px; line-height: 1.35; color: var(--k-eef5ef,#eef5ef); text-wrap: balance; } ' + P + '.lq-wstep > button { width: 100%; min-height: 60px; font-size: 20px; font-weight: 700; } ' + P + '.lq-wstep > div { display: flex; gap: 8px; margin-top: 8px; } ' + P + '.lq-wstep > div button { flex: 1 1 auto; width: auto; min-height: 46px; padding: 0 6px; font-size: 15px; white-space: nowrap; }',
    '/* while warming up, the reps and the pull-down wait; Change weight brings the weight back */',
    P.trim() + '.lq-wup :is(.lq-ask, .lq-chips, .lq-tip, .lq-warm, .lq-spot, .lq-own, .lq-msg) { display: none; } ' + P.trim() + '.lq-wup:not(.lq-wchange) :is(.lq-weight, .lq-rack, .lq-boxes, .pl691) { display: none; }',
    P + '.lq-sets.wu { grid-template-columns: minmax(max-content, 1.3fr) repeat(var(--n, 3), minmax(0, 1fr)); } ' + P + '.lq-sets .wu.now { border-color: var(--k-f5a83a,#f5a83a); color: var(--k-ffd27a,#ffd27a); } ' + P + '.lq-sets .wu { padding: 0 9px; }',
    P + '.lq-after:has(.lq-feel:empty) #entryRest { grid-row: 1 / 3 !important; }',
    P + '.lq-gap.two > div { grid-template-columns: 1fr 1fr; }',
    '@media (max-height: 759px) { ' + P + '.lq-wstep { padding: 10px 12px; } ' + P + '.lq-wstep .w b { font-size: 30px; } ' + P + '.lq-wstep .y { margin: 6px 0 8px; } ' + P + '.lq-wstep > button { min-height: 54px; } }',
    '@media (max-width: 430px) { ' + P + '.lq-wstep > div { gap: 6px; } ' + P + '.lq-wstep > div button { font-size: 14px; padding: 0 2px; min-width: 0; } }',
    '@media (max-width: 335px) { ' + P + '.lq-wstep > div { flex-wrap: wrap; } }',
    '@media (max-width: 350px) { ' + P + '.lq-sets .wu { padding: 0 6px; font-size: 14px; } }'
  ].join('\n');
  document.head.append(css);
  window.warmstep754 = { need: need, sets: sets, list: list, now: now, skip: skip, add: add, undo: undo, done: done, skipped: skipped, html: html, effort: effort, minutes: minutes, setting: setting, off: off, fold: fold };
})();
