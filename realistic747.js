/* 7.47.0 Clear limits: the app only agrees to what it can really plan.
   1. Budget. A weekly budget below the cheapest full week the app can plan for this person is not accepted. The number
      isn't a formula: next week is priced on a copy of the saved data, with the cheapest dishes that still fit their
      calories, protein guard, diet, allergies, household, region and store. The sheet says the least that works, what
      the typed amount would cover, and sets the workable amount in one tap. A budget saved before this (or one that is
      too low after a change of household or calories) says the same on Planner and Groceries, and the budget fit aims
      for the workable amount instead of chasing one it can't reach.
      Setup asks the same way (7.47.1): Continue on the food step prices the week from the answers so far, and again on the
      coach step when another coach is picked, because each coach's meals cost a different amount.
      S.limit747 = { sig, low (least a week, to the next $5), p (protein there, % of target) } or { sig, ok (an amount known to work) }.
   2. Goals. The fastest pace allowed is the one the calorie plan can deliver: 1.5 lb a week, 1% of body weight, or what
      is left above the fewest calories the app plans for them (leastfood.js), whichever is lowest; for gaining, half a percent of body weight, 1 lb at most.
      A faster date can't be saved; the editor offers a realistic date and a realistic first target, one tap each.
      Strength, running and skill aims are only stopped when they are more than three times a realistic pace.
      7.48.1: fat loss is refused when it can't work (less than a quarter pound a week at the fewest calories) and for anyone
      under the healthy weight for their height, with or without a goal weight (goalNever747).
   goalLimit747, goalStop747 and goalFix747 are called from pace518, goalIssue518 and goalEditor518 in app.js. */
(function () {
  'use strict';
  if (window.realistic747 || typeof prepSet !== 'function' || typeof fitWeekToBudget516 !== 'function') return;
  function safe(f, d) { try { return f(); } catch (x) { return d; } }
  function E(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return '$' + Math.round(n || 0).toLocaleString('en-CA'); }
  /* 7.48.1 a new person's setup has no `completed` at all, so this used to say they were done and the goal limits in setup
     were worked out for the default profile instead of their answers */
  function set() { return safe(function () { var s = S.setup596; return !s || !!s.completed || !!s.paused; }, true); }

  /* ---------- goals ---------- */
  var r1 = function (n) { return Math.round(n * 10) / 10; };
  function person() { return safe(function () { return set() ? S.profile : setup596().draft; }, {}) || {}; }
  /* pounds a week that food alone can take off at the fewest calories the app plans for them */
  function room(w) { var p = person(); return (leastFood748.burns(p, w) - leastFood748.kcal(p, 'cut', w)) / 500; }
  function ownFood() { return safe(function () { return !!(S.profile.myTargets660 && S.profile.myTargets660.k > 0) || !!(S.self543 && S.self543.food); }, false); }
  window.goalLimit747 = function (g, w) {
    if (!g || !(w > 0)) return null;
    if (g.dir === 'bulk') return { most: Math.max(0.3, r1(Math.min(1, w * 0.005))) };
    if (g.dir !== 'cut') return null;
    var body = Math.min(1.5, w * 0.01), food = ownFood() ? 9 : room(w);
    return { most: Math.max(0.2, r1(Math.min(body, food))), food: food < body };
  };
  function over(g, w) {
    var p = safe(function () { return pace518(g, w); }, null); if (!p || !(p.rate > 0)) return null;
    var weight = isWeightDir518(g.dir);
    if (p.rate <= (weight ? p.hi * 1.05 + 0.001 : p.hi * 3)) return null;
    var all = weight ? Math.abs(g.target - w) : g.target - (+g.now || 0), from = weight ? w : +g.now || 0;
    var need = Math.ceil(all / p.hi - 0.001), way = weight && g.dir === 'cut' ? -1 : 1, near = from + way * p.hi * p.weeks;
    near = weight ? (way < 0 ? Math.ceil(near - 0.001) : Math.floor(near + 0.001)) : Math.floor(near);
    if (way < 0) near = Math.max(near, safe(function () { return minHealthyWeight518(+person().height); }, 0));
    return { p: p, need: need, near: way * (near - from) >= 1 ? near : null, unit: p.unit, weight: weight };
  }
  function by(weeks, from) { return shortDate518(addDays518(from || today(), 7 * weeks)); }
  window.goalStop747 = function (g, w) {
    var o = over(g, w); if (!o) return '';
    var lim = goalLimit747(g, w), pace = o.p.wk + ' ' + o.unit + ' a week';
    if (!o.weight) return 'That is ' + pace + ', which is more than I can plan safely.' + (o.need <= 104 ? ' About ' + o.need + ' weeks is realistic.' : ' Pick a closer aim first.');
    return 'That is ' + pace + '. The most I can plan safely for you is about ' + r1(o.p.hi) + ' lb a week.' +
      (g.dir === 'bulk' ? ' Faster than that is mostly fat.' : lim && lim.food ? ' Any faster would mean eating under ' + leastFood748.kcal(person(), 'cut', w).toLocaleString('en-CA') + ' calories a day.' : ' Any faster costs you muscle and is hard to keep up.');
  };
  /* 7.48.1 fat loss that can't work for them now, whatever the date: '' when it can */
  window.goalNever747 = function (w) {
    var p = person(); w = +w || 0; if (!(w > 0) || !(+p.height > 100)) return '';
    if (leastFood748.under(p, w)) return 'At your height, the healthy range starts at ' + leastFood748.healthy(p.height) + ' lb and you\u2019re under it now, so I won\u2019t plan weight loss. Building muscle or keeping your weight will do you more good. If you\u2019ve lost weight without trying, see your doctor.';
    if (ownFood() || !(+p.age > 0) || !p.sex || room(w) >= 0.25) return '';
    var b = 50 * Math.round(leastFood748.burns(p, w) / 50), l = leastFood748.kcal(p, 'cut', w);
    return 'Eating less won\u2019t get you there safely. You burn about ' + b.toLocaleString('en-CA') + ' calories a day, and ' + l.toLocaleString('en-CA') + ' is the least I can plan for you, so your weight would ' + (b - l >= 50 ? 'hardly change' : 'stay the same') + '. Getting stronger, moving more or keeping your weight steady will do more for you. If you\u2019re more active than you told me, change that first.';
  };
  /* another goal in one tap, in setup or on the Goals page */
  function instead(dir) {
    if (set()) { closeSheet517(); goalCommit518({ dir: dir, weeks: defaultWeeks518(dir) }); return; }
    var d = setup596().draft; setupField596('goal518', { dir: dir, weeks: defaultWeeks518(dir) }); setupField596('goal', legacyGoal518(dir));
    setupField596('otherTargets', (d.otherTargets || []).filter(function (g) { return g && g.dir !== dir && g.dir !== 'cut'; })); setupField596('openTarget', dir); closeSheet517(); render();
  }
  function insteadOf(w) {
    var thin = leastFood748.under(person(), w), b = function (d, t, c) { return '<button type="button"' + (c ? ' class="alt"' : '') + ' onclick="realistic747.instead(\'' + d + '\')">' + t + '</button>'; };
    return '<div class="fix747">' + (thin ? b('bulk', 'Build muscle') : b('strong', 'Get stronger')) + b('habit', 'Keep my weight and stay consistent', 1) + '</div>';
  }
  /* someone under a healthy weight isn't offered Lose fat: the tile says so, and a tap says why */
  var grid0 = goalGrid518;
  window.goalGrid518 = goalGrid518 = function (e) {
    var h = grid0.apply(this, arguments), w = safe(function () { return set() ? latestWeight518() : +setup596().draft.weight; }, 0), had = (e && e.dir) === 'cut' || !set() && safe(function () { var d = setup596().draft; return [d.goal518].concat(d.otherTargets || []).some(function (g) { return g && g.dir === 'cut'; }); }, false);
    if (had || !leastFood748.under(person(), w)) return h; // already picked: the usual tile, so it can be tapped off
    return h.replace(/<button class="gc518 [^"]*" aria-pressed="false" onclick="goalPick518\('cut'\)">([\s\S]*?)<small>[^<]*<\/small>/, '<button class="gc518 off748" aria-pressed="false" onclick="realistic747.why()">$1<small>Not for your weight now</small>');
  };
  function why() { var w = set() ? latestWeight518() : +setup596().draft.weight; sheet('<h3>' + (leastFood748.under(person(), w) ? 'Lose fat isn\u2019t right for you now' : 'Let\u2019s pick a goal that works') + '</h3><p>' + E(goalNever747(w)) + '</p>' + insteadOf(w)); }
  /* setup skipped this check for a second or third goal, so an underweight person could still add Lose fat there */
  var valid0 = validateOrientationStep;
  window.validateOrientationStep = validateOrientationStep = function (step) {
    var d = step === 2 && safe(function () { return setup596().draft; }, null), w = d ? +d.weight : 0;
    if (d && goalNever747(w) && ((d.goal518 || {}).dir === 'cut' || leastFood748.under(d, w) && (d.otherTargets || []).some(function (g) { return g && g.dir === 'cut'; }))) { why(); return false; }
    return valid0.apply(this, arguments);
  };
  /* one tap to a realistic date, or to a realistic first target by the date they chose */
  window.goalFix747 = function (g, w) {
    if (g && g.dir === 'cut' && goalNever747(w)) return insteadOf(w);
    var o = over(g, w), p = o ? null : safe(function () { return pace518(g, w); }, null), h = '';
    if (!o) {
      if (!p || isWeightDir518(g.dir) || !/fast|hard/.test(p.tone)) return '';
      var n = Math.ceil((g.target - (+g.now || 0)) / p.hi - 0.001);
      return n <= 104 && n !== g.weeks ? '<div class="fix747"><button type="button" class="alt" onclick="goalSet518(\'weeks\',' + n + ')">Use ' + n + ' weeks</button></div>' : '';
    }
    if (o.need <= 104) h += '<button type="button" onclick="goalSet518(\'weeks\',' + o.need + ')">Use ' + o.need + ' weeks, by ' + by(o.need) + '</button>';
    if (o.near != null) h += '<button type="button" class="alt" onclick="goalSet518(\'target\',' + o.near + ')">Aim for ' + o.near + ' ' + o.unit + ' first, by ' + by(o.p.weeks) + '</button>';
    return h ? '<div class="fix747">' + h + '</div>' : '';
  };
  /* a goal saved before these limits: one suggestion on Today (nudge.js) */
  function savedGoal() {
    var g = safe(function () { return goal518(); }, null), w = safe(function () { return latestWeight518(); }, 0), no = g && g.dir === 'cut' && set() ? goalNever747(w) : '';
    if (no) return { g: g, never: true, title: leastFood748.under(person(), w) ? 'You\u2019re under a healthy weight' : 'Let\u2019s pick a goal that works', text: no };
    if (!g || g.implied || !isWeightDir518(g.dir) || !(g.target > 0) || !(g.startWeight > 0) || !(g.weeks > 0)) return null;
    if (addDays518(g.startDate, 7 * g.weeks) <= today()) return null; // that date has passed; the review handles it
    var o = over(g, g.startWeight); if (!o) return null;
    return { g: g, o: o, text: Math.round(Math.abs(g.startWeight - g.target) * 10) / 10 + ' lb in ' + g.weeks + ' weeks is ' + o.p.wk + ' lb a week. The most I can plan safely for you is about ' + r1(o.p.hi) + '.' + (o.need <= 104 ? ' ' + by(o.need, g.startDate) + ' is a realistic date.' : '') };
  }
  function moveGoal() {
    var x = savedGoal(); if (!x) return;
    if (x.never) { safe(function () { goalEditing518 = true; goalDraft518 = Object.assign({}, x.g); }); openMainTab('Goals'); return; }
    if (x.o.need > 104) { safe(function () { goalEditing518 = true; goalDraft518 = Object.assign({}, x.g); }); openMainTab('Goals'); return; }
    S.goal518 = Object.assign({}, x.g, { weeks: x.o.need }); save(); render();
    safe(function () { toast('Your goal date is now ' + by(x.o.need, x.g.startDate) + '.'); });
  }

  /* ---------- the least a full week can cost ---------- */
  function nextWeek() { return plannerPeriod(addDays518(plannerPeriod(today(), 'Week')[0], 7), 'Week'); }
  function people() { var h = +(S.prep && S.prep.household743); return h >= 1 && h <= 6 ? Math.round(h) : 1; }
  function kids() { return safe(function () { return fits743.kids(); }, 0); }
  function sig() {
    var p = Object.assign({}, prefs()); ['budget', 'budgetMonth526', 'budgetMode526', 'pantry'].forEach(function (k) { delete p[k]; });
    var t = targets(), s = JSON.stringify([Math.round(t[0] / 50), Math.round(t[1] / 10), activeCoach(), region525(), S.store517 || '', p]), h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return h;
  }
  function known() { var k = S.limit747; return k && k.sig === safe(sig, 0) ? k : null; }
  function low() { var k = known(); return k && k.low > 0 ? k.low : 0; }
  var trying = false;
  /* the coach's swaps are remembered until the page redraws, so a cost read straight after a fit was the old one */
  function forget() { safe(function () { foodHabits7100.clear(); }); }
  /* Price next week at a budget, as if its Monday were today: the planner only works on days still to come. On a copy of the
     saved data, with saving blocked, so nothing is written. */
  function price(v) {
    var keep = S, blocked = storageBlocked, draw = window.render, now = window.logicalDay5925, out = null;
    try {
      var wk = nextWeek(), t = targets(), pr = 0;
      trying = true; storageBlocked = true; window.render = function () { }; window.logicalDay5925 = function () { return wk[0]; };
      S = JSON.parse(JSON.stringify(keep));
      S.kitchen582 = {}; S.manualPlan = {}; S.mealSlots = {}; // an ordinary week: no food at home, no own picks, no meals out
      S.coachPlans = {}; S.weekPlans = {}; S.habit710 = {}; S.budgetFit516 = {}; S.fit682 = {}; S.auto744 = {}; // and planned from scratch at this budget
      S.prep = Object.assign({}, prefs(), { budget: v, budgetMode526: 'week' });
      save(); forget();
      // the same two steps a drawn page takes: the budget check, then the weekly fit
      fitWeekToBudget516(wk, true); forget();
      if (window.weekfit682) for (var n = 0; n < 2; n++) { weekfit682.ensure(wk[0]); forget(); }
      wk.forEach(function (d) { mealTypes.forEach(function (m) { var x = planned(d, m); if (x) pr += totals(recipeItems(x.r, m, true))[1]; }); });
      out = { cost: bagCost516(wk), p: Math.round(100 * pr / 7 / t[1]) };
    } catch (x) { out = null; } finally { S = keep; storageBlocked = blocked; window.render = draw; window.logicalDay5925 = now; trying = false; safe(function () { save(); }); forget(); }
    return out;
  }
  function five(n) { return Math.ceil((n - 0.5) / 5) * 5; }
  /* true, false, or null when it has to be priced first */
  function fits(v) {
    var k = known();
    if (k && k.low && v >= k.low) return true;
    if (k && k.low) return false;
    if (k && k.ok && v >= k.ok) return true;
    return v >= safe(function () { return bagCost516(nextWeek()); }, 0) ? true : null;
  }
  function find(v) {
    var r = price(v), s = safe(sig, 0); if (!r || !(r.cost > 0)) return true;
    if (r.cost <= v + 0.5) { S.limit747 = { sig: s, ok: v }; save(); return true; }
    S.limit747 = { sig: s, low: Math.max(five(r.cost * 1.05), five(v + 1)) /* prices and dishes differ a little from week to week */, p: r.p }; save(); return false;
  }

  /* ---------- the budget in setup ---------- */
  /* Setup's answers are still a draft, so setup is finished on a copy of the saved data and the week is priced there.
     Nothing is written: saving is blocked, and the page, the messages and the open tab are put back. */
  function trial(f) {
    var keep = S, was = tab, words = safe(function () { return tourWords5171; }, false), save1 = window.save, draw = window.render, say = window.alert, note1 = window.writeProfilePreference, out = null;
    try {
      S = JSON.parse(JSON.stringify(keep));
      window.save = function () { var b = storageBlocked; storageBlocked = true; try { save1(); } finally { storageBlocked = b; } return true; };
      window.render = window.alert = window.writeProfilePreference = function () { }; // the last one notes that the tour was offered
      S.setup596.draft.budget = ''; delete S.setup596.draft.kit734; // an ordinary week, without the food at home
      (window.firstScreen748 ? firstScreen748.inner : setupFinish596)(false);
      if (S.setup596.completed) out = f();
    } catch (x) { out = null; } finally {
      S = keep; tab = was; window.save = save1; window.render = draw; window.alert = say; window.writeProfilePreference = note1; safe(function () { tourWords5171 = words; }); save(); forget();
    }
    return out;
  }
  var asked = null, worked = null /* the last budget that did, and with which coach */, busy = false, FOOD = 4, COACH = 0;
  function answers() { var d = Object.assign({}, setup596().draft); delete d.budget; delete d.kit734; delete d.secretaryMode; return JSON.stringify(d); }
  /* { ok } or { low, p, kcal, h } for these answers; null when it can't be told */
  function setupLimit(v) {
    var a = answers(); if (asked && asked.a === a && asked.low) return asked; // the caller already let amounts that work through
    var x = trial(function () {
      var y = fits(v); if (y === null) y = find(v);
      return y ? { ok: v, k: known() } : { low: low(), p: known().p, k: known(), kcal: targets()[0], h: people(), c: kids() };
    });
    if (!x || !x.ok && !x.low) return null;
    if (x.k) { S.limit747 = x.k; save(); } // Planner starts from the same answer
    return (asked = Object.assign({ a: a }, x));
  }
  if (typeof orientationMove === 'function') {
    var move0 = orientationMove;
    window.orientationMove = orientationMove = function (dir) {
      var me = this, all = arguments, go = function () { return move0.apply(me, all); };
      var st = safe(setup596, null), d = st && st.draft, v = d ? +d.budget : 0;
      if (busy) return;
      if (!(dir > 0) || !st || st.completed || !(v > 0) || !isFinite(v) || orientationOrder.indexOf(st.step) < orientationOrder.indexOf(FOOD)) return go();
      var a = answers(); if (asked && asked.a === a && (asked.low ? v >= asked.low : v >= asked.ok)) { worked = { v: v, coach: d.coach }; return go(); }
      busy = true; var dearer = st.step === COACH && !!worked && v >= worked.v && String(worked.coach) !== String(d.coach);
      sheet('<h3>Checking what ' + money(v) + ' a week can buy\u2026</h3><p>I\u2019m pricing a full week of meals for you. This takes a few seconds.</p>');
      setTimeout(function () {
        var x = null; try { x = setupLimit(v); } finally { busy = false; }
        closeSheet517();
        if (!x || !x.low) { if (x) worked = { v: v, coach: d.coach }; go(); } else setupLow(v, x, dearer);
      }, 80);
    };
  }
  function setupLow(v, x, coach) {
    var who = coach ? safe(function () { var c = +setup596().draft.coach; return String(character58(Math.floor(c / 4), c % 4)[0]).split(' ')[0]; }, 'this coach') : '';
    sheet('<h3>' + money(v) + ' a week isn\u2019t enough ' + (coach ? 'with ' + E(who) : 'for a full plan') + '</h3>' +
      (coach ? '<p>Each coach plans different meals, and ' + E(who) + '\u2019s cost a little more.</p>' : '') + priced(money(x.low) + ' a week', x.kcal, x.h, x.c) +
      '<p>' + covers(v, x.low) + protein(x.p, x.low) + '</p>' +
      '<div class="r747-b"><button class="wide" onclick="realistic747.setup(' + x.low + ')">Use ' + money(x.low) + ' a week</button>' +
      '<button class="alt wide" onclick="realistic747.setup(0)">Continue without a budget</button>' +
      '<button class="alt wide" onclick="' + (coach ? 'closeSheet517()">Choose another coach' : 'realistic747.back()">Change my answers') + '</button></div>' +
      '<small>' + (setup596().step === FOOD ? 'Next, you can add the food you have at home. It comes' : 'Food you have at home comes') + ' off your grocery list, so some weeks cost less than your budget.</small>');
  }
  /* someone who comes back to a half-finished setup can be past the food step, where the budget is */
  function back() { closeSheet517(); if (setup596().step !== FOOD) setupGo596(FOOD); foodfirst752.budget(); }
  function setup(n) { closeSheet517(); setupField596('budget', n > 0 ? String(n) : ''); orientationMove(1); }

  /* ---------- typing a budget ---------- */
  var set0 = prepSet, pass = false, pend = null, wait = 0;
  function weekly(p) { return p.budget > 0 ? p.budget : Math.round(p.budgetMonth526 * 12 / 52); }
  function apply(p) { pass = true; try { if ('budgetMonth526' in p) set0('budgetMonth526', p.budgetMonth526); if ('budget' in p) set0('budget', p.budget); } finally { pass = false; } }
  window.prepSet = prepSet = function (k, v) {
    if (pass || trying || (k !== 'budget' && k !== 'budgetMonth526') || !(+v > 0) || !set()) return set0.apply(this, arguments);
    var one = {}; one[k] = +v;
    if (!wait && fits(weekly(one)) === true) return set0.apply(this, arguments);
    pend = Object.assign(pend || {}, one);
    if (wait) return;
    var yes = fits(weekly(pend)); if (yes === null) sheet('<h3>Checking what ' + money(weekly(pend)) + ' a week can buy\u2026</h3><p>I\u2019m pricing a full week of meals for you. This takes a few seconds.</p>');
    wait = setTimeout(function () {
      var p = pend; pend = null; wait = 0;
      var w = weekly(p), ok = fits(w); if (ok === null) ok = find(w);
      if (ok) { closeSheet517(); apply(p); } else { render(); tooLow(p, w); }
    }, yes === null ? 80 : 20);
  };
  function sheet(h) { sheet517('<div class="sheet522 r747">' + h + '</div>'); }
  function forWho() { return folk(people(), kids()); }
  function folk(h, c) { return h === 1 ? 'one person' : h + ' people' + (c ? ', ' + c + ' of them ' + (c === 1 ? 'a child' : 'children') + ',' : ''); }
  function priced(least, kcal, h, c) {
    return '<p>I priced a full week for ' + folk(h, c) + ' with the lowest-cost meals that fit your diet and about ' + (Math.round(kcal / 50) * 50).toLocaleString('en-CA') + ' calories a day' + (!c ? h > 1 ? ' each' : '' : h - c > 1 ? ' for each adult' : ' for you') + (c ? ' and less for ' + (c === 1 ? 'the child' : 'each child') : '') + '. The least I can plan is about <b>' + least + '</b>.</p>' +
      (h > 1 && !c ? '<p>That is a portion your size for everyone. If any of them are children under 13, say so where you chose the number of people: their portions are smaller.</p>' : '');
  }
  function covers(v, l) { return money(v) + ' would cover about ' + Math.max(1, Math.floor(7 * v / l)) + ' of every 7 days.'; }
  function protein(p, least) { return p && p < 90 ? ' Even at ' + money(least) + ', the meals reach about ' + p + '% of your protein target.' : ''; }
  function monthOf(w) { return Math.ceil(w * 52 / 12 / 5) * 5; }
  function tooLow(p, w) {
    var l = low(), k = known(), byMonth = prefs().budgetMode526 === 'month', was = +prefs().budget || 0, days = Math.max(1, Math.floor(7 * w / l));
    var unit = byMonth ? ' a month' : ' a week', typed = byMonth && p.budgetMonth526 ? p.budgetMonth526 : w, least = byMonth ? monthOf(l) : l, now = byMonth ? prefs().budgetMonth526 || monthOf(was) : was;
    sheet('<h3>' + money(typed) + unit + ' isn\u2019t enough for a full plan</h3>' +
      priced(money(least) + unit, targets()[0], people(), kids()) +
      '<p>' + money(typed) + ' would cover about ' + days + ' of every 7 days.' + protein(k.p, least) + '</p>' +
      '<div class="r747-b"><button class="wide" onclick="realistic747.use()">Use ' + money(least) + unit + '</button>' +
      (window.kitchen734 ? '<button class="alt wide" onclick="realistic747.home()">Add food I have at home</button>' : '') +
      '<button class="alt wide" onclick="closeSheet517()">' + (was > 0 ? 'Keep ' + money(now) + unit : 'No budget for now') + '</button></div>' +
      '<small>Food you already have comes off your grocery list, so some weeks cost less than your budget.</small>');
  }
  function use() { var l = low(); closeSheet517(); if (l) apply({ budgetMonth526: prefs().budgetMode526 === 'month' ? monthOf(l) : Math.round(l * 52 / 12), budget: l }); }
  function home() { closeSheet517(); kitchen734.open(); }

  /* ---------- a saved budget that can't work ---------- */
  var lift = 0, for0 = budgetFor516;
  window.budgetFor516 = budgetFor516 = function (ds) { return lift && ds ? lift * ds.length / 7 : for0.apply(this, arguments); };
  var fit0 = fitWeekToBudget516;
  window.fitWeekToBudget516 = fitWeekToBudget516 = function (ds0) {
    var b = +prefs().budget || 0, l = trying || !(b > 0) ? 0 : low();
    var ds = ds0 || plannerPeriod(day(), 'Week'), quiet = arguments[1], r;
    forget(); lift = l && b < l ? l : 0;
    try { r = fit0.call(this, ds, true); } finally { lift = 0; }
    forget();
    if (r && S.budgetFit516 && S.budgetFit516[ds[0]]) S.budgetFit516[ds[0]].after = Math.round(100 * bagCost516(ds)) / 100;
    if (r) save();
    if (r && !quiet) render();
    return r;
  };
  /* the least a week can cost, when the saved budget is under it. Priced once, a moment after the page has drawn. */
  var later = 0;
  function short() {
    var b = +prefs().budget || 0; if (!(b > 0) || !set()) return 0;
    var y = fits(b); if (y === false) return low();
    if (y === null && !later) later = setTimeout(function () { later = 0; if (tab === 'Planner' && fits(+prefs().budget || 0) === null) { find(+prefs().budget); render(); } }, 700);
    return 0;
  }
  function note() { var l = short(); return l ? '<b>' + money(prefs().budget) + ' a week isn\u2019t enough for a full plan.</b> The least I can plan for ' + forWho() + ' is about ' + money(l) + ', so these are the lowest-cost meals that fit.' : ''; }
  function button() { var l = short(); return l ? '<button class="g744b" onclick="realistic747.use()">Use ' + money(l) + ' a week</button>' : ''; }

  document.head.insertAdjacentHTML('beforeend', '<style>#sheet517 .r747 h3{margin:6px 52px 12px 0;font-size:22px;line-height:1.25}.r747 p{font-size:17px;line-height:1.45;margin:0 0 12px}.r747 small{display:block;font-size:15px;line-height:1.4;margin:10px 0 0}' +
    '.r747-b button{margin:0 0 10px!important;min-height:50px;font-size:17px}.goal518 .gc518.off748{opacity:.62}.fix747{display:grid;gap:8px;margin:10px 0}.fix747 button{margin:0;width:100%;min-height:48px;font-size:17px}</style>');
  window.realistic747 = { low: low, short: short, note: note, button: button, use: use, home: home, setup: setup, back: back, find: find, fits: fits, price: price, nextWeek: nextWeek, goal: savedGoal, moveGoal: moveGoal, instead: instead, why: why };
})();
