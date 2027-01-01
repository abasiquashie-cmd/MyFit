/* Rep Your World - Instant (7.56.0). Loaded just before quicker754.js.
   1. Scoring every recipe for a meal is the slowest thing the app does (about 360 recipes, four meals). app.js keeps the scores
      (ranked5928) until something saved changes, but it looked at everything saved: the first glass of water, a ticked meal,
      a photo, a dismissed card or the coach noting a swap made it score them all again, up to four times while Planner opened.
      The scores come from the goal, the profile, what someone eats and their measurements. NOT lists what was checked to have no
      part in them (tests/browser/instant.test.cjs watches what scoring reads); anything new counts until it is added here.
      A list that is still empty counts the same as one that isn't there. */
(function () {
  'use strict';
  var NOT = {};
  ('hydration photos523 mealSlots habit710 nudge714 checkin514 checkin518 push527 stores517 kitchen582 kit734 kitWeeks734 weekPlans ' +
    'manualPlan pin682 warmup693 warm754 change754 cycle582 tidy630 tidy5929 look738 joined734').split(' ').forEach(function (k) { NOT[k] = 1; });
  function dated(o) { for (var k in o) if (/^\d{4}-\d\d-\d\d/.test(k)) return true; return false; }
  function empty(o) { for (var k in o) return false; return true; }
  function part(k, v) { // as app.js has it: a history by date doesn't count, a long list counts by its length
    if (!v || typeof v !== 'object' || !k) return v;
    return Array.isArray(v) ? (v.length > 30 ? v.length : v) : dated(v) ? 0 : v;
  }
  function scoredBy() {
    var o = {}, k, v;
    for (k in S) {
      if (NOT[k]) continue; v = S[k];
      if (v && typeof v === 'object' && (empty(v) || (!Array.isArray(v) && dated(v)))) continue;
      o[k] = v;
    }
    return JSON.stringify(o, part) + '|' + foods.length + '|' + recipes.length + '|' +
      foods.reduce(function (n, f) { return n + (+f[1] || 0) + 3 * (+f[2] || 0) + 5 * (+f[3] || 0) + 7 * (+f[4] || 0); }, 0) + '|' +
      JSON.stringify([prefs(), activeCoach(), coachPhilosophy(), targets(), today()]); // the day's target moves with the weight trend and the training day
  }
  /* 2. Planning a week asks for the portions of the same few hundred recipes thousands of times, and a page for hundreds. While a
     page is drawn (quicker754.js), a week is planned (variety.js) or a swap is looked up, each is worked out once; the answers are
     used again next time if what scoredBy() looks at is still the same. A save in the middle looks again, and while the budget
     is tried out (quicker754.fresh) nothing is remembered. Everyone gets their own copy. */
  var sure = 0, drawing = 0, trying = 0, look = true, now = '', had = { k: null, m: null }, items0 = recipeItems;
  function known() { // in a draw: what is remembered, if it still holds
    if (trying) return false;
    if (look) { look = false; try { now = scoredBy(); } catch (e) { look = true; return false; } if (had.k !== now) had = { k: now, m: new Map() }; }
    return true;
  }
  function draw(f, me, a) { if (drawing) return f.apply(me, a); drawing = 1; look = true; try { return f.apply(me, a); } finally { drawing = 0; } }
  var save0 = save; window.save = save = function () { look = true; return save0.apply(this, arguments); };
  function steady(f) {
    if (sure || trying) return f();
    look = true; try { now = scoredBy(); } catch (e) { return f(); }
    if (had.k !== now) had = { k: now, m: new Map() };
    sure = 1; try { return f(); } finally { sure = 0; look = true; }
  }
  var inner = 0; // the layers underneath ask each other with their own settings
  window.recipeItems = recipeItems = function (r, slot, plan) {
    if (!(sure || drawing) || plan !== true || arguments.length !== 3 || !r || typeof slot !== 'string' || inner || !(sure || known())) return items0.apply(this, arguments);
    var m = had.m, of = m.get(r), hit, id = slot + '|' + activeCoach() + '|' + day(); if (!of) m.set(r, of = {});
    hit = of[id];
    if (hit && window.check754) { inner = 1; try { window.check754('recipeItems', r[1] + ' ' + id, hit, items0.apply(this, arguments)); } finally { inner = 0; } }
    if (!hit) {
      inner = 1; try { hit = items0.apply(this, arguments); } finally { inner = 0; }
      if (!Array.isArray(hit) || Object.keys(hit).length !== hit.length) return hit; // carries something extra: leave it be
      of[id] = hit.map(function (x) { return Object.assign({}, x); });
      return hit;
    }
    return hit.map(function (x) { return Object.assign({}, x); });
  };
  if (typeof sig5928 === 'function') window.sig5928 = sig5928 = function () { return sure ? now : scoredBy(); };

  /* 3. Work for later: after the page is on the screen, and not within ms of the last touch. */
  var touched = 0;
  ['pointerdown', 'scroll', 'keydown'].forEach(function (e) { addEventListener(e, function () { touched = performance.now(); }, { capture: true, passive: true }); });
  function later(f, ms) {
    setTimeout(function () {
      var left = touched + ms - performance.now(); if (left > 30) return later(f, left);
      (window.requestIdleCallback || setTimeout)(function () { f(); });
    }, ms);
  }

  /* 4. A moment after opening, each meal's recipes are scored and this week's meals looked up, a little at a time, so the first tap
     on Food, Swap or Planner doesn't wait for it. Never during a workout or setup, or while the app is out of sight. */
  function ready() {
    var jobs = mealTypes.map(function (s) { return function () { picks(s); }; });
    var left = 6 - (new Date(today() + 'T12:00:00').getDay() + 6) % 7; // to Sunday
    for (var n = 0; n <= left; n++) (function (n) { jobs.push(function () { var d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() + n); mealTypes.forEach(function (s) { planned(dateKey(d), s); }); }); })(n);
    (function next() {
      if (!jobs.length) return;
      later(function () {
        if (document.hidden || entryMode === 'live' || !setup596().completed) return;
        try { window.quicker754 && quicker754.during ? quicker754.during(jobs.shift()) : jobs.shift()(); } catch (e) { }
        next();
      }, 400);
    })();
  }
  addEventListener('load', function () { later(ready, 1200); });

  /* 5. Every button answers the finger at once: a shade over it and a touch smaller, in the same place, in every look. It comes with
     the touch, not with the tap, so it shows before any work starts. It waits 40 ms, so a swipe that starts on a button doesn't flash. */
  var down = null, wait = 0;
  function press(el) { if (el) el.classList.add('press756'); }
  function lift(ms) { clearTimeout(wait); var el = down; down = null; if (el) setTimeout(function () { el.classList.remove('press756'); }, ms); }
  addEventListener('pointerdown', function (e) {
    lift(0); var b = e.target && e.target.closest && e.target.closest('button,summary,a[href],[role="button"]');
    if (!b || !(b instanceof HTMLElement) || b.disabled || b.getAttribute('aria-disabled') === 'true' || e.button > 0) return;
    down = b; wait = setTimeout(function () { press(b); }, 40);
  }, { capture: true, passive: true });
  addEventListener('pointerup', function () { press(down); lift(140); }, { capture: true, passive: true });
  addEventListener('pointercancel', function () { lift(0); }, { capture: true, passive: true });
  document.head.insertAdjacentHTML('beforeend', '<style>.press756{box-shadow:inset 0 0 0 200px var(--k-8080804d,rgba(128,128,128,.3))!important;scale:.97}summary.press756{scale:.985}' +
    '@media(prefers-reduced-motion:reduce){.press756{scale:none}}</style>');

  /* 6. A page appears finished. Several parts of the app add their piece a frame, 60, 80, 400 or 500 ms after a page is drawn, so Front
     Desk showed its old list first, the coach's briefing came without its title and pushed the page down, and the Workout button
     changed its words half a second later. They are all asked in turn here, after the draw and before the screen shows it. They
     still come back later for what wasn't there yet, and change nothing when all is in place. */
  var due = false;
  function finish() {
    due = false;
    [window.fuller539 && fuller539.now, window.workoutUi && workoutUi.apply, window.fitfix579 && fitfix579.decorate, window.layoutUi && layoutUi.apply, window.design590 && design590.run, window.visuals756, window.polish756, window.redesign596 && redesign596.adopt].forEach(function (f) { try { f && f(); } catch (e) { } });
    document.body.classList.toggle('lu-coach-tab', !!document.querySelector('#app > section.head538')); // as layout-ui.js sets it once that card has found its place: the coach's photo at the top went and came back
  }

  /* 7. Starting a workout showed the old workout page for a moment: each layer rearranged it a frame after the one before. Both are
     asked at once now, so the first thing on the screen is the real one. */
  var render0 = render;
  window.render = render = function () {
    var out = render0.apply(this, arguments);
    if (entryMode === 'live' && document.getElementById('entryPanel') && window.workoutUi && window.liveQuick725) try { workoutUi.apply(); liveQuick725.sync(); } catch (e) { }
    else if (!due) { due = true; Promise.resolve().then(finish); }
    return out;
  };

  /* 8. The glow round the coach's photo (something to say) made the phone paint the top of the page again 60 times a second for as
     long as it was there. The same glow, as two rings that fade in and out, which costs next to nothing. */
  document.head.insertAdjacentHTML('beforeend', '<style>#ask517.nudge522{animation:none!important;will-change:transform}' +
    '#ask517.nudge522::before,#ask517.nudge522::after{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none;box-shadow:0 0 0 5px var(--k-ffb84d4d,rgba(255,184,77,.3));animation:ring756 1.6s ease-in-out infinite}' +
    '#ask517.nudge522::after{box-shadow:0 0 0 12px var(--k-ffb84d1f,rgba(255,184,77,.12));animation-delay:-.8s}' +
    '@keyframes ring756{0%,100%{opacity:1}50%{opacity:0}}' +
    '@media(prefers-reduced-motion:reduce){#ask517.nudge522::before,#ask517.nudge522::after{animation:none}#ask517.nudge522::after{display:none}}</style>');

  window.instant756 = { not: Object.keys(NOT), key: scoredBy, steady: steady, draw: draw, trying: function (n) { trying += n; look = true; }, steadily: function (f) { return function () { var me = this, a = arguments; return steady(function () { return f.apply(me, a); }); }; }, later: later };
})();
