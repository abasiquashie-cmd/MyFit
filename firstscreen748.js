/* 7.48.0 The first screen after setup is the real one.
   About fifteen layers finish setup, one after another (health answers, meal times, training days, the kitchen, coach and
   goal limits), and the first of them drew Today before the others had saved. For one to three seconds on a slow phone,
   Today showed the wrong workout length and an empty meal card, and then changed. Now nothing is drawn until every layer
   has finished. Then Today is drawn once, behind "Building your plan", which goes when the next meal is on it.
   inner is the finish step without the cover: realistic747.js uses it for its trial week. Loaded last. */
(function () {
  'use strict';
  if (typeof setupFinish596 !== 'function' || window.firstScreen748) return;
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  var inner = setupFinish596, going = false, LONGEST = 4000;
  var css = document.createElement('style');
  css.textContent = '#fs748{position:fixed;inset:0;z-index:9990;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;background:var(--k-101714,#101714);color:var(--k-eef5ef,#eef5ef)}' +
    '#fs748 b{font-size:22px}#fs748 span{font-size:16px;color:var(--k-cfdcd3,#cfdcd3)}#fs748 i{width:44px;height:44px;border-radius:50%;border:4px solid var(--k-32463b,#32463b);border-top-color:var(--k-a5ef91,#a5ef91);animation:fs748 1s linear infinite}' +
    '@keyframes fs748{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){#fs748 i{animation:none}}';
  document.head.appendChild(css);
  function cover() {
    if (document.getElementById('fs748')) return;
    var c = document.createElement('div'); c.id = 'fs748'; c.setAttribute('role', 'status');
    c.innerHTML = '<i aria-hidden="true"></i><b>Building your plan\u2026</b><span>Your workouts, meals and grocery list.</span>';
    document.body.appendChild(c);
  }
  function uncover() { var c = document.getElementById('fs748'); if (c) c.remove(); }
  function ready() { var n = document.getElementById('rdNext'), p = document.getElementById('rdPlan'); return !n || !!n.firstChild || !!(p && p.firstChild); }
  function run(me, all) {
    var draw = window.render, drew = 0, out;
    window.render = function () { drew++; };
    try { out = inner.apply(me, all); } finally { window.render = draw; }
    if (!safe(function () { return setup596().completed; }, false)) { uncover(); if (drew) draw(); return out; } // something is still missing: setup stays open
    cover();
    safe(function () { foodHabits7100.clear(); });
    draw();
    var t0 = Date.now(), n = 0;
    (function wait() { if ((ready() && n++ > 0) || Date.now() - t0 > LONGEST || n > LONGEST / 50) return uncover(); n++; setTimeout(wait, 50); })();
    return out;
  }
  window.setupFinish596 = setupFinish596 = function () {
    if (safe(function () { return setup596().completed; }, false)) return inner.apply(this, arguments);
    var me = this, all = arguments, e = window.event;
    if (going) return;
    /* a tap: the cover is on screen before the work starts, so setup's last page never sits there frozen */
    if (e && e.isTrusted && e.type === 'click') { going = true; cover(); setTimeout(function () { going = false; try { run(me, all); } catch (x) { uncover(); throw x; } }, 40); return; }
    return run(me, all);
  };
  window.firstScreen748 = { inner: inner };
})();
