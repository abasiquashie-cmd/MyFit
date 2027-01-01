/* Rep Your World - Quicker (7.54.1). Loaded last.
   1. One tap on a tab asked for the same workout up to 17 times and for the same meals over and over, and each answer went
      through some 25 layers again. The first answer is kept and used again, but only while nothing at all has changed: not
      one saved thing (S is compared, see text() below), not the day, the minute, the coach, or
      anything a layer sets for a moment to ask "what if". So the next tab starts with the answers of the last one. A save
      in the middle of a draw forgets them at once, and a draw that changed something keeps nothing.
      For tests, `window.check754 = function (name, key, kept, fresh) {}`, set before the app loads, works every kept answer
      out again to compare.
   2. Opening: the app is drawn once here, when every file is in, instead of twelve times while they load (reopen752.js holds
      the others back). The first screen is the real plan: a new last file must keep this draw at its very end. */
(function () {
  'use strict';
  var kept = null, depth = 0, inside = 0, light = 0, hold = 0, wanted = false, hits = 0, asked = 0;
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  /* All of S, except that a long history counts by its size and its last 2 weeks: a year of meals and sets is a megabyte, and
     comparing all of it on every tap cost as much as it saved. Changing something older always goes through a save, and a save forgets. */
  function short(k, v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
    var n = 0, x; for (x in v) if (++n > 60) break; if (n <= 60 || !/^\d{4}-\d\d-\d\d/.test(x)) return v;
    var o = {}; n = 0; for (x in v) { n++; if (x >= cut) o[x] = v[x]; } o.all = n; return o;
  }
  var cut = '', cutOn = '';
  function text() {
    var t = today(), o = {}, k; if (cutOn !== t) { var d = new Date(t + 'T12:00:00'); d.setDate(d.getDate() - 14); cut = dateKey(d); cutOn = t; }
    for (k in S) if (k !== 'hydration') o[k] = short(k, S[k]); // 7.56.0 water has no part in meals or workouts
    return JSON.stringify(o);
  }
  function sig() { return safe(function () { return text() + '|' + today() + '|' + Math.floor(Date.now() / 60000) + '|' + recipes.length + '|' + foods.length; }, null); }
  function empty(s) { return { S: S, P: S.profile, sig: s, list: {}, plan: {}, food: null }; }
  /* the answers that hold right now, or null. In a draw they hold from its start; outside one, everything is compared again. */
  function now() {
    if (depth) return kept && kept.S === S && kept.P === S.profile ? kept : null;
    var s = sig(); if (s == null) return null;
    if (!kept || kept.sig !== s) kept = empty(s);
    return kept;
  }
  /* set for a moment by code that asks "what if": the date looked at, the coach, a 20-minute day, a longer session */
  function moment() {
    return day() + '|' + activeCoach() + '|' + coachMethod730.style() + '|' + shortday728.at() + '|' + (S.profile || {}).sessionMinutes516 + '|' + JSON.stringify(S.busy522 || 0);
  }
  function forget() { if (light) return; if (kept) kept = depth ? empty(null) : null; } // every save calls this
  /* For code that tries things out in the middle of a draw and only saves the last try: weekfit.js and app.js change meals to fit
     the budget and price each try. Nothing is remembered meanwhile, and what was known before is forgotten if the plan changed. */
  function plans() { return safe(function () { return JSON.stringify([S.weekPlans, S.coachPlans, S.pin682, S.habit710]); }, ''); }
  function fresh(f, me, a) {
    var was = plans(), i = window.instant756; inside++; if (i) i.trying(1);
    try { return f.apply(me, a); } finally { inside--; if (i) i.trying(-1); if (plans() !== was) { forget(); if (window.foodHabits7100) foodHabits7100.clear(); } } // 7.56.0 the coach's weeks too: after a new weight with a budget set, Today showed a meal from before the fit, and Planner another
  }
  /* Only questions from outside: while an answer is being worked out, the layers ask each other with their own settings. */
  function ask(name, box, id, work, copy) {
    var k = inside ? null : now(), key = k && safe(function () { return id + '|' + moment(); }, null);
    if (key == null) return work();
    asked++;
    var hit = k[box][key];
    if (hit) { hits++; if (api.check) { inside++; try { api.check(name, key, hit, work()); } finally { inside--; } } return copy(hit); }
    inside++;
    try { var out = work(); } finally { inside--; }
    if (k === kept && out && typeof out === 'object') k[box][key] = copy(out);
    return out;
  }
  var api = window.quicker754 = {
    check: window.check754 || null, fresh: fresh, count: function () { return { asked: asked, hits: hits }; },
    food: function () { return depth && kept && !api.check ? kept.food : null; } // for foodhabits.js: the weeks of the last draw, if they still hold
  };

  if (typeof render === 'function' && typeof exerciseList === 'function' && typeof planned === 'function') {
    var list0 = exerciseList, plan0 = planned, save0 = save, render0 = render;
    window.exerciseList = exerciseList = function (k) {
      var me = this, a = arguments, work = function () { return list0.apply(me, a); };
      return a.length === 1 && typeof k === 'string' ? ask('exerciseList', 'list', k, work, function (x) { return x.slice(); }) : work();
    };
    window.planned = planned = function (d, slot) {
      var me = this, a = arguments, work = function () { return plan0.apply(me, a); };
      return a.length === 2 && typeof d === 'string' && typeof slot === 'string' ? ask('planned', 'plan', d + '|' + slot, work, function (x) { return Object.assign({}, x); }) : work();
    };
    if (typeof fitWeekToBudget516 === 'function') { var fit0 = fitWeekToBudget516; window.fitWeekToBudget516 = fitWeekToBudget516 = function () { return fresh(fit0, this, arguments); }; }
    window.save = save = function () { forget(); return save0.apply(this, arguments); };
    /* One question asked many times over: the answers hold from start to end, as long as nothing was saved or changed. */
    var during = function (f, me, a) {
      if (depth) return f.apply(me, a);
      var s = sig(), out;
      if (!kept || s == null || kept.sig !== s) {
        kept = empty(s);
        if (f !== render0 && window.foodHabits7100) foodHabits7100.clear(); // a draw starts its weeks again by itself (foodhabits.js); anything else must not go on with weeks from before the change
      }
      depth = 1;
      try { out = window.instant756 ? instant756.draw(f, me, a) : f.apply(me, a); }
      finally {
        depth = 0;
        if (kept && (kept.sig == null || kept.sig !== sig())) kept = null; // it saved or changed something: ask again next time
        else if (kept && window.foodHabits7100) kept.food = foodHabits7100.kept();
      }
      return out;
    };
    api.during = function (f) { return during(f); };
    /* 7.56.0 One tap, one draw: some buttons drew the page two or three times, and only the last one was ever seen. */
    var once = function (f) {
      return function () {
        if (hold) return f.apply(this, arguments);
        hold = 1; wanted = false;
        try { return f.apply(this, arguments); } finally { hold = 0; if (wanted) { wanted = false; window.render(); } }
      };
    };
    /* for a tap that saves only something the plan doesn't use: what is known stays known */
    var plainSave = function (f) { return function () { light++; try { return f.apply(this, arguments); } finally { light--; } }; };
    var reading = function (f) { return function () { return during(f, this, arguments); }; };
    window.render = render = function () {
      if (hold) { wanted = true; return; }
      return depth ? render0.apply(this, arguments) : during(render0, this, arguments);
    };
    if (typeof waterChange === 'function') window.waterChange = waterChange = plainSave(waterChange);
    if (typeof plannedEat === 'function') window.plannedEat = plannedEat = once(plannedEat);
    if (window.redesign596) { redesign596.recipes = once(redesign596.recipes); redesign596.recipe = once(redesign596.recipe); }
    if (window.swap630) swap630.open = reading(window.instant756 ? instant756.steadily(swap630.open) : swap630.open);
  }

  safe(function () { window.tidy5929(); }); // food.js: once per profile, a dish planned twice for one day
  window.opening754 = false; if (window.instant756) instant756.scores();
  var el = document.activeElement; // not over something already being typed
  if (typeof render === 'function' && !(el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) try { render(); } catch (e) { console.warn('first draw', e); }
})();
