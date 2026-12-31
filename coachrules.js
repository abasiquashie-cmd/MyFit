/* MyFit 5.61.0: each coach plans meals and workouts their own way.
   Coached plans only. Self-serve days/meals, the user's goal, level, gear, allergies and diet always win.
   Runs last, wraps coachMealPreference, planned, exerciseList, entrySave, render. No network, no new data. */
(function () {
  'use strict';
  if (window.__coachrules61) return;
  window.__coachrules61 = 1;

  /* ---------- the rules (from the coach profiles doc) ---------- */
  // pt = protein share of calories; fav/lim = words in the dish name or ingredients; snack = snack favourites
  // sets = [main, other]; reps = [main range, other range]; rest = [main s, other s, label]; rir = reps left in the tank
  var R = {
    Marcus: { pr: '30 to 35', pt: .325, fav: /chicken|beef|steak|egg|salmon|fish|turkey|pork|rice|potato/, lim: /salad|light|lettuce wrap/, lightMain: 1,
      snack: /yogurt|cottage|egg|protein|jerky|turkey|cheese|peanut/, treats: 1,
      sets: [4, 3], reps: [[5, 8], [10, 15]], rest: [150, 90, '2 to 3 min on heavy lifts, 90 sec on the rest'], rir: '0 to 2', deload: 6 },
    Rosa: { pr: '28 to 32', pt: .30, fav: /fish|salmon|tuna|bean|chickpea|lentil|olive|lemon|lime|orange|spinach|tomato|cucumber|broccoli|kale|pepper/, lim: /fried|fries|poutine|tempura|fritter|battered|nugget|wings/,
      cuisine: /Mediterranean|Italian/, cuisineBonus: 12, snack: /fruit|hummus|almond|nuts|yogurt|olive|cucumber|apple|orange|bean/, treats: 2,
      sets: [4, 3], reps: [[3, 6], [8, 12]], rest: [180, 90, '2 to 4 min on heavy lifts, 90 sec on the rest'], rir: '1 to 2', deload: 5 },
    Mason: { pr: '25 to 30', pt: .275, fav: /bowl|stew|soup|chili|curry|casserole|chowder|roast|batch/, lim: null, complex: 9,
      snack: /yogurt|banana|apple|egg|oat|peanut/, treats: 1,
      sets: [3, 3], reps: [[8, 12], [10, 15]], rest: [45, 45, '30 to 60 sec between stations'], rir: '2', deload: 5 },
    Adrian: { pr: '22 to 28', pt: .25, fav: /rice|pasta|oat|potato|banana|apple|fruit|berr|bread|quinoa|noodle|bagel/, lowCarb: 1,
      snack: /banana|apple|rice|oat|muffin|fruit|toast|bagel|jam|berr/, treats: 1,
      sets: [4, 3], reps: [[4, 6], [6, 10]], rest: [150, 90, '2 to 3 min on power and strength lifts, 90 sec on the rest'], rir: '2', deload: 4 },
    Simone: { pr: '22 to 28', pt: .25, fav: /plantain|rice and peas|jerk|callaloo|fish|beans|rice|yam|mango|chicken/, lim: null, cuisine: /Caribbean/, cuisineBonus: 18,
      snack: /fruit|plantain|mango|banana|yogurt|egg|nuts|peanut|cheese/, treats: 2,
      sets: [3, 3], reps: [[6, 10], [10, 12]], rest: [150, 75, '2 to 3 min on strength lifts, 75 sec on the rest'], rir: '2 to 3', deload: 4 },
    Priya: { pr: '25 to 30', pt: .275, fav: /lentil|chickpea|paneer|tofu|bean|dal|yogurt|quinoa|spinach|peas/, fibre: 1.1, extreme: 1,
      snack: /hummus|chickpea|yogurt|paneer|lentil|nuts|egg|cottage|almond/, treats: 1,
      sets: [3, 3], reps: [[6, 10], [8, 12]], rest: [120, 90, '90 to 150 sec between sets'], rir: '2 to 3', deload: 6,
      tempo: 'Lower each rep for 3 seconds.' },
    Carlos: { pr: '22 to 28', pt: .25, fav: /chicken|egg|rice|beans|potato|pasta|sandwich|toast|oat/, quick: 1, cuisine: /Everyday|Canadian/, cuisineBonus: 4,
      snack: /apple|banana|cheese|cracker|egg|peanut|carrot|yogurt/, treats: 2,
      sets: [3, 3], reps: [[8, 12], [8, 12]], rest: [90, 60, '60 to 120 sec between sets'], rir: '2 to 3', deload: 6 },
    Jasmine: { pr: '18 to 25', pt: .215, fav: /berr|mango|peach|avocado|tomato|pepper|carrot|fruit|smoothie|salsa/, lim: /boiled chicken|steamed|plain|low-fat|diet/, colour: 1,
      snack: /fruit|berr|mango|peach|banana|smoothie|apple|yogurt/, treats: 3,
      sets: [3, 2], reps: [[10, 12], [12, 15]], rest: [50, 50, '45 to 60 sec between sets'], rir: '3 or more', deload: 0 },
    Kenji: { pr: '18 to 25', pt: .215, fav: /rice|tofu|miso|fish|salmon|seaweed|nori|edamame|egg|cabbage|mushroom|ginger|sesame/, lim: /fried|cream|cheese|bacon|poutine|butter|fries|burger|battered/,
      cuisine: /Japanese|Korean|Asian/, cuisineBonus: 16, heavyKcal: 750,
      snack: /edamame|onigiri|tofu|miso|rice|fruit|cucumber|seaweed|tamago/, treats: 1,
      sets: [3, 2], reps: [[6, 10], [8, 10]], rest: [60, 60, 'about 5 slow breaths between sets'], rir: '3 to 4', deload: 4,
      tempo: 'Lower for 4 seconds and breathe out as you lift.' },
    Leah: { pr: '18 to 25', pt: .215, fav: /bean|lentil|chickpea|nut|almond|peanut|seed|oat|broccoli|kale|spinach/, lim: /beef|steak|bacon|sausage|pork|brisket|smoked meat|burger|ribs/, fibre: 1.5,
      snack: /nut|almond|peanut|seed|hummus|fruit|apple|banana|chickpea|walnut|oat/, treats: 1,
      sets: [3, 2], reps: [[8, 12], [8, 12]], rest: [60, 60, '45 to 75 sec, longer if you need it'], rir: '2 to 4', deload: 5 }
  };

  function who() {
    try {
      var n = String(character58()[0] || '').split(' ')[0];
      return R[n] ? { n: n, r: R[n] } : null;
    } catch (e) { return null; }
  }
  function lvl() {
    var t = (typeof S !== 'undefined' && S.train537) || {}, l = t.level || ((+S.profile.activity >= 1.55) ? 'some' : 'beginner');
    return l === 'exp' && t.adv ? 'adv' : l;
  }
  function selfFood() { try { return !!(S.self543 && S.self543.food); } catch (e) { return false; } }

  /* ---------- MEALS: how a coach ranks recipes ---------- */
  if (typeof coachMealPreference === 'function' && typeof activeCoach === 'function') {
    coachMealPreference = function (e, t) {
      var c = who(); if (!c) return 0;
      var r = c.r, kcal = Math.max(1, t[0]), s = 4 * t[1] / kcal, l = 4 * t[2] / kcal, f = 9 * t[3] / kcal;
      var names = e[2].map(function (x) { return x[0]; }), n = names.length;
      var text = (String(e[1]) + ' ' + names.join(' ')).toLowerCase();
      var isSnack = e[4].indexOf('Snack') >= 0 && e[4].indexOf('Lunch') < 0 && e[4].indexOf('Dinner') < 0;
      var v = names.filter(function (x) { return /broccoli|spinach|carrot|pepper|kale|cabbage|fruit|berr|tomato|apple|mango|peach|avocado/.test(x); }).length;
      // remove most of the shared "style" ranking so the coach's own taste leads
      var o = activeCoach(), sty = [100 * s, 30 - 3 * n + 15 * s, 65 * l + 35 * s, 40 - 80 * Math.abs(s - .28) - 50 * Math.abs(l - .45), 3 * v - 35 * Math.abs(s - .25) - 25 * Math.abs(f - .3), 35 - 4 * n + 2 * v, 9 * v + 15 * s][o] || 0;
      var sc = -.7 * sty;
      if (isSnack) {
        if (r.snack.test(text)) sc += 14;
        if (r.quick) sc += Math.max(0, 8 - 2 * n);
        return sc;
      }
      sc -= 170 * Math.abs(s - r.pt);
      var hits = (text.match(new RegExp(r.fav.source, 'g')) || []).length; sc += Math.min(3, hits) * 7;
      if (r.lim && r.lim.test(text)) sc -= 14;
      if (r.cuisine && r.cuisine.test(e[0])) sc += r.cuisineBonus || 6;
      if (r.complex && n > r.complex) sc -= 2 * (n - r.complex);
      if (r.quick) sc += Math.max(0, 14 - 2 * n) - (n > 8 ? 3 * (n - 8) : 0);
      if (r.colour) sc += 4 * v;
      if (r.lowCarb && l < .2) sc -= 12;
      if (r.extreme && (s > .4 || l > .65 || f > .55)) sc -= 12;
      if (r.fibre) { var d = 0; try { d = names.reduce(function (a, x) { return a + Math.min(5, fibreReference5330.get(x) || 0); }, 0); } catch (x) { } sc += r.fibre * d; }
      if (r.lightMain && kcal < 380 && e[4].indexOf('Snack') < 0) sc -= 8;
      if (r.heavyKcal && kcal > r.heavyKcal) sc -= 10;
      return sc;
    };
  }

  /* Coach-planned fallback picks come from the coach's top-ranked dishes (the core cycled through the whole list). */
  var HV = (window.__treat559 && window.__treat559.HEAVY) || new Set();
  function isMainTreat(d, slot) { try { return window.__treat559.isTreatSlot(d, slot); } catch (e) { return false; } }
  var EXTRA = [[0, 'Dinner'], [3, 'Lunch']]; // Sunday dinner (family meal), Wednesday lunch (meal out)
  function extraTreat(d, slot, c) {
    var k = Math.min(2, (c.r.treats || 1) - 1); if (k < 1) return false;
    var dow = new Date(d + 'T12:00:00').getDay();
    for (var i = 0; i < k; i++) if (EXTRA[i][0] === dow && EXTRA[i][1] === slot) return true;
    return false;
  }
  function explicit(d, slot) {
    var key = d + '|' + slot, wk = null;
    try { wk = S.weekPlans && S.weekPlans[plannerPeriod(d, 'Week')[0]]; } catch (e) { }
    var cand = [S.manualPlan && S.manualPlan[key], wk && wk.slots && wk.slots[key], S.coachPlans && S.coachPlans[coachPlanKey(d, slot)]];
    for (var i = 0; i < cand.length; i++) {
      var rc = recipes[cand[i]];
      if (rc && rc[4].indexOf(slot) >= 0 && recipeAllowed(rc) && rc[2].every(function (x) { return foods.some(function (f) { return f[0] === x[0]; }); })) return true;
    }
    return false;
  }
  function pickFor(d, slot, list, treat, shift) {
    var seed = dateSeed(d), si = ['Breakfast', 'Lunch', 'Dinner', 'Snack'].indexOf(slot) + 1;
    var pool = list.filter(function (y) { return treat || !HV.has(y.r[1]); });
    if (!pool.length) return null;
    var K = Math.max(6, Math.min(24, Math.round(pool.length * .16)));
    return pool[(((seed + si * (Math.floor(K / 4) + 1) + (shift || 0)) % K) + K) % K];
  }
  // plans saved for one look must not be reused by the other look of the same style (Marcus/Rosa, Adrian/Simone, Kenji/Leah)
  if (typeof coachPlanKey === 'function') coachPlanKey = function (d, slot) { var a = activeCoach(); return a + '.' + avatarChoice(coachPrefs(), a) + '|' + d + '|' + slot; };
  if (typeof planned === 'function' && typeof picks === 'function') {
    var p0 = planned;
    planned = function (d, slot) {
      var x = p0.apply(this, arguments), c = who();
      try {
        if (!c || selfFood() || explicit(d, slot)) return x;
        var list = picks(slot); if (!list.length) return x;
        var treat = isMainTreat(d, slot), extra = extraTreat(d, slot, c) && (S.profile && S.profile.goal) !== 'cut';
        var seed = dateSeed(d);
        if (extra) {
          var hv = list.filter(function (y) { return HV.has(y.r[1]); }).slice(0, 8);
          if (hv.length) return hv[((seed % hv.length) + hv.length) % hv.length];
        }
        var pick = pickFor(d, slot, list, treat);
        if (!pick) return x;
        if (slot === 'Dinner') { // never the same dish for lunch and dinner
          var lu = pickFor(d, 'Lunch', picks('Lunch'), isMainTreat(d, 'Lunch'));
          if (lu && lu.i === pick.i) pick = pickFor(d, slot, list, treat, 1) || pick;
        }
        return pick;
      } catch (e) { return x; }
    };
  }

  /* ---------- WORKOUTS: sets, reps, deload ---------- */
  var NUM = /^\d+(?:[–-]\d+)?$/;
  function weekNo() {
    try {
      var t = S.train537 || {}, st = t.start || (S.coachrules61 && S.coachrules61.start);
      if (!st) { S.coachrules61 = { start: today() }; st = S.coachrules61.start; try { save(); } catch (e) { } }
      return Math.floor((Date.parse(today() + 'T12:00:00Z') - Date.parse(st + 'T12:00:00Z')) / 6048e5) + 1;
    } catch (e) { return 0; }
  }
  function isDeload(c) { var w = weekNo(); return !!(c.r.deload && w > 1 && w % c.r.deload === 0); }
  /* Most sets this coach gives one move at this level (beginner and under-1-year only; others are not capped).
     Shared with the intensity layer (5.92.0) so it fills a session with moves, not sets that are cut here. */
  function ceiling(c, L, row) {
    var p = String(row).split('|'), reps = p[2] || '', num = NUM.test(reps);
    if (!c || (L !== 'beginner' && L !== 'some') || !(num || /^\d+\/side$/.test(reps))) return Infinity;
    var main = num && +reps.split(/[–-]/)[0] <= 8;
    return Math.min(L === 'beginner' ? 3 : 4, c.r.sets[main ? 0 : 1]);
  }
  window.coachrules61 = { maxSets: function (row) { try { return ceiling(who(), lvl(), row); } catch (e) { return Infinity; } },
    /* seconds of rest after a set of this row: the coach's own, or the app's 90 (7.54.0) */
    rest: function (row) { try { var c = who(), reps = String(row[2] || ''), lo = NUM.test(reps) ? +reps.split(/[–-]/)[0] : 99; return c ? c.r.rest[lo <= 8 ? 0 : 1] : 90; } catch (e) { return 90; } } };
  if (typeof exerciseList === 'function') {
    var e0 = exerciseList;
    exerciseList = function (day) {
      var res = e0.apply(this, arguments), c = who();
      try {
        if (!c || !Array.isArray(res) || day === 'rest' || day === 'mobility' || /^ss\d/.test(day)) return res;
        var L = lvl(), dl = isDeload(c), r = c.r;
        return res.map(function (row) {
          var p = row.split('|'); if (p.length < 3) return row;
          var sets = +p[1], reps = p[2], num = NUM.test(reps), side = /^\d+\/side$/.test(reps);
          if (!(num || side)) return row;
          var lo = num ? +reps.split(/[–-]/)[0] : 99, main = num && lo <= 8;
          sets = Math.min(sets, ceiling(c, L, row));
          if (num && +reps.split(/[–-]/).pop() < 20) {
            var rg = r.reps[main ? 0 : 1].slice();
            if (L === 'beginner') rg = [Math.max(rg[0], 8), Math.max(rg[1], 12)];
            else if (L === 'some' && main) rg = [Math.max(rg[0], 6), Math.max(rg[1], 10)];
            reps = rg[0] + '–' + rg[1];
          }
          if (dl) sets = Math.max(2, sets - 1);
          return [p[0], sets, reps].concat(p.slice(3)).join('|');
        });
      } catch (e) { return res; }
    };
  }

  /* Rest timer after a saved live set follows the coach (heavy lifts rest longer). */
  if (typeof entrySave === 'function') {
    var s0 = entrySave;
    entrySave = function () {
      var before = restUntil, out = s0.apply(this, arguments);
      try {
        var c = who();
        if (c && entryMode === 'live' && restUntil !== before && restUntil > Date.now() + 80000) {
          var row = (livePlan() || []).filter(function (x) { return x[0] === entryExercise; })[0];
          restUntil = Date.now() + 1000 * coachrules61.rest(row || []);
        }
      } catch (e) { }
      return out;
    };
  }

  /* ---------- small text: the coach's rule on the workout card and the Planner ---------- */
  var css = document.createElement('style');
  css.textContent = '.cr61{font-size:16px;line-height:1.4;color:var(--k-e8f0ea,#e8f0ea);margin:6px 0 10px}.cr61 b{color:var(--k-a5ef91,#a5ef91)}';
  document.head.appendChild(css);
  function put(sel, cls, html, where) {
    var host = document.querySelector(sel); if (!host) return;
    var el = document.querySelector('#app .' + cls);
    if (!el) { el = document.createElement('p'); el.className = 'cr61 ' + cls; host[where || 'after'](el); }
    if (el.innerHTML !== html) el.innerHTML = html;
  }
  function decorate() {
    try {
      var c = who(); if (!c) return;
      var rest = document.querySelector('#app .fwrest539');
      if (rest) {
        var dl = isDeload(c), t = c.n + ': rest ' + c.r.rest[2] + (window.shortday728 && shortday728.small60() ? ', and 60 sec on small moves' : '') + '. Stop with ' + c.r.rir + ' reps left in the tank.' + (c.r.tempo ? ' ' + c.r.tempo : '') + (dl ? ' This is a deload week, so each lift has one set less.' : '');
        if (rest.textContent !== t) rest.textContent = t;
      }
      var tab0 = typeof tab !== 'undefined' ? tab : '';
      if (tab0 === 'Planner' && !selfFood()) {
        var h = document.querySelector('#app h2');
        var nT = c.r.treats, note = '<b>' + c.n + '</b> plans about ' + c.r.pr + '% of calories as protein, with ' + (nT > 1 ? nT + ' treat meals' : '1 treat meal') + ' a week. Your diet, allergies and goal come first.';
        if (h) {
          var el = document.querySelector('#app .cr61p');
          if (!el) { el = document.createElement('p'); el.className = 'cr61 cr61p'; h.insertAdjacentElement('afterend', el); }
          if (el.innerHTML !== note) el.innerHTML = note;
        }
      }
    } catch (e) { }
  }
  var rd0 = render;
  render = function () { var o = rd0.apply(this, arguments); decorate(); setTimeout(decorate, 80); return o; };
  setTimeout(decorate, 0);
  var tm = 0, app = document.getElementById('app');
  if (app && window.MutationObserver) new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(decorate, 60); }).observe(app, { childList: true, subtree: true });
  window.__coachrules61 = { R: R, who: who, isDeload: isDeload, weekNo: weekNo };
})();
