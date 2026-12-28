/* MyFit 7.12.0 The coach follows your weight trend and protein, and meat-leaning coaches go easy on tofu.
   1. Weight trend: from weigh-ins over the last 4 weeks (at least 4, spread over 2+ weeks), the coach compares
      the weekly change with the goal and moves calories in small steps, at most once every 2 weeks:
        losing fat   aim to lose 0.25-1% of body weight a week
        building     aim to gain 0.1-0.5% a week
        otherwise    stay within 0.5% a week either way
      Steps come from carbs and fat, never protein; at most 300 kcal either way in total, and never below
      1,200 kcal (women) or 1,500 kcal (men). Each change is explained, with Undo. Own targets from
      My targets and self-planned food are never touched.
      7.30.1 An adjustment belongs to the goal it was made for. With a new goal it stops counting (and comes back if the
      person returns to the old goal before a new one is made), and only weigh-ins since the change are judged.
   2. Protein: how many of the last 14 well-logged days reached 90% of the protein target, with a tip from
      the coach when it's under half.
   3. The Beast, The Drill Sergeant and The Personal Trainer plan chicken, fish, eggs, dairy or meat instead of
      tofu, tempeh or soy milk for people who aren't vegetarian or vegan, when the budget allows. Dishes the
      person keeps choosing are exempt. */
(function () {
  'use strict';
  if (window.foodTrend712 || typeof targets !== 'function') return;
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  function T() { return safe(function () { return today(); }, new Date().toISOString().slice(0, 10)); }
  function add(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function days(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }
  function st() { return safe(function () { return coachMethod730.style(); }, 4); }
  function mine() { return safe(function () { var t = S.profile.myTargets660; return !!(t && t.k > 0); }, false); }
  function selfFood() { return safe(function () { return !!(S.self543 && S.self543.food); }, false); }
  function R() { return safe(function () { return S.foodtrend712; }, null) || { adj: 0, log: [] }; }
  function W() { var m = S.foodtrend712 = S.foodtrend712 || { adj: 0, log: [] }; m.log = m.log || []; return m; }
  function dir() { return safe(function () { return goal518().dir; }, 'recomp'); }

  /* the goal an adjustment was made for; older saves only have it in the log */
  function madeFor(m) { if (m.dir) return m.dir; var l = (m.log || []).filter(function (x) { return x.ch && x.dir; }).pop(); return l ? l.dir : ''; }
  function stale(m) { var d = madeFor(m); return !!d && d !== dir(); }
  function active() { var m = R(); return stale(m) ? 0 : m.adj || 0; }
  /* remember when the goal changed */
  function follow() {
    if (!safe(function () { return S.goal518.dir; }, '')) return false;
    var m = S.foodtrend712, d = dir(), t = T(); if (!m || !m.goal) {
      m = W(); m.goal = d;
      if (stale(m)) { var s = safe(function () { return S.goal518.startDate; }, ''); m.since = s && s <= t && (!m.at || s >= m.at) ? s : t; } // changed before 7.30.1
      return true;
    }
    if (m.goal === d) return false;
    m.goal = d; m.since = t; return true;
  }

  /* ---------- 1. weight trend ---------- */
  function trend() {
    var t = T(), from = add(t, -28), s = R().since; if (s && s > from) from = s;
    var w = safe(function () { return weighIns518(); }, []).filter(function (x) { return x.date >= from; });
    if (w.length < 4 || days(w[0].date, w[w.length - 1].date) < 14) return null;
    // least-squares slope, lb per day
    var xs = w.map(function (x) { return days(from, x.date); }), ys = w.map(function (x) { return x.w; });
    var n = xs.length, mx = xs.reduce(function (a, b) { return a + b; }, 0) / n, my = ys.reduce(function (a, b) { return a + b; }, 0) / n;
    var num = 0, den = 0; for (var i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) * (xs[i] - mx); }
    if (!den) return null;
    var perWeek = num / den * 7, now = ys[n - 1], pct = perWeek / now * 100;
    return { perWeek: Math.round(perWeek * 10) / 10, pct: Math.round(pct * 100) / 100, n: n, weight: now };
  }
  function band() { var d = dir(); return d === 'cut' ? [-1, -0.25] : d === 'bulk' ? [0.1, 0.5] : [-0.5, 0.5]; }
  var STEP = [150, 100, 100, 100, 100, 100, 75];
  function floor() { return safe(function () { return leastFood748.under() ? Math.max(1500, t0()[0]) : leastFood748.low(); }, 1200); } // 7.48.1 never trimmed under a healthy weight
  function review() {
    if (follow()) safe(function () { save(); });
    if (mine() || selfFood()) return;
    var m = R(), t = T(), was = active(); if (m.at && !stale(m) && days(m.at, t) < 14) return;
    var tr = trend(); if (!tr) return;
    var b = band(), step = STEP[st()] || 100, ch = 0;
    if (tr.pct > b[1]) ch = -step; else if (tr.pct < b[0]) ch = step;
    if (!ch) return;
    var adj = Math.max(-300, Math.min(300, was + ch));
    var base = safe(function () { return t0(); }, [0])[0];
    if (base + adj < floor()) adj = Math.min(was, floor() - base);
    if (adj === was) return;
    var w = W(); w.log.push({ d: t, ch: adj - was, pct: tr.pct, perWeek: tr.perWeek, dir: dir() }); w.log = w.log.slice(-12);
    w.adj = adj; w.at = t; w.dir = dir();
    safe(function () { save(); });
  }
  var t0 = targets;
  window.targets = targets = function () {
    var e = t0.apply(this, arguments);
    try {
      var a = active();
      if (!a || mine() || selfFood() || !(e && e[0] > 0)) return e;
      var k = Math.max(floor(), e[0] + a), d = k - e[0];
      // from carbs and fat in the plan's own proportion; protein stays
      var cK = e[2] * 4, fK = e[3] * 9, cf = cK + fK || 1;
      return [k, e[1], Math.max(0, Math.round((cK + d * cK / cf) / 4)), Math.max(0, Math.round((fK + d * fK / cf) / 9))];
    } catch (err) { return e; }
  };
  function undo() { var w = W(); w.adj = 0; w.at = T(); w.log.push({ d: T(), ch: 0, undo: 1 }); safe(function () { save(); }); safe(function () { render(); }); }

  var SAY_DOWN = [ // losing too slowly / gaining too fast: fewer calories
    'Trimming {n} kcal a day, from carbs and fat. Protein stays where it is, so you keep the muscle.',
    'Cutting {n} kcal a day. Same meals, slightly smaller portions. Stay on the plan.',
    'Taking {n} kcal a day off, mostly on easy days, so your training days stay fuelled.',
    'Reducing by {n} kcal a day. Small steps let us see the effect clearly before changing anything else.',
    'Taking {n} kcal a day off. You won\u2019t notice much, just a little less on the plate.',
    'Just {n} kcal a day less: a tiny change, and you\u2019re doing great!',
    'Easing back by {n} kcal a day. Eat slowly and notice when you\u2019re satisfied.'
  ];
  var SAY_UP = [ // losing too fast / not gaining: more calories
    'Adding {n} kcal a day. You can\u2019t build on an empty tank.',
    'Adding {n} kcal a day. Eat every meal on the plan, no skipping.',
    'Adding {n} kcal a day, mostly carbs, to fuel your sessions.',
    'Adding {n} kcal a day. Losing faster than this tends to cost muscle.',
    'Adding {n} kcal a day so the pace stays sustainable.',
    'Adding {n} kcal a day: more food, and still on track!',
    'Adding {n} kcal a day. Steady and gentle wins here.'
  ];
  function pace(x) { var a = Math.abs(x.perWeek); return (x.perWeek < 0 ? 'losing' : 'gaining') + ' about ' + a + ' lb a week'; }
  function trendItems() {
    if (mine() || selfFood()) return [];
    var m = R(), o = [], last = m.log && m.log[m.log.length - 1];
    if (active() && last && !last.undo && last.ch) {
      var why = 'Your weigh-ins show you ' + pace(last) + '. ';
      var aim = last.dir === 'cut' ? 'For losing fat I aim for about \u00bc to 1% of your body weight a week.' : last.dir === 'bulk' ? 'For building I aim for a slow gain, about 0.1 to 0.5% a week.' : 'For your goal I aim to keep your weight steady.';
      var say = (last.ch < 0 ? SAY_DOWN : SAY_UP)[st()].replace('{n}', Math.abs(last.ch));
      o.push({ t: why + aim + ' ' + say + (m.adj !== last.ch ? ' That\u2019s ' + (m.adj > 0 ? '+' : '\u2212') + Math.abs(m.adj) + ' kcal a day in total.' : ''), btn: ['Undo', 'foodTrend712.undo()'] });
    } else {
      var tr = trend();
      if (tr) { var b = band(); if (tr.pct >= b[0] && tr.pct <= b[1]) o.push({ t: 'Your weigh-ins show you ' + pace(tr) + ', right on pace for your goal.' }); }
    }
    return o;
  }

  /* ---------- 2. protein ---------- */
  function protein() {
    var tg = safe(function () { return targets(); }, null); if (!tg || !(tg[0] > 0)) return null;
    var hit = 0, n = 0;
    for (var i = 1; i <= 14; i++) {
      var d = add(T(), -i), tt = safe(function () { return totals((S.meals[d] || []).flatMap(function (x) { return x.items || []; })); }, [0, 0]);
      if (tt[0] < tg[0] * 0.4) continue;
      n++; if (tt[1] >= tg[1] * 0.9) hit++;
    }
    return n >= 5 ? { hit: hit, n: n, target: tg[1] } : null;
  }
  var TIP = [
    'Protein at every meal, no exceptions. Start with breakfast: eggs, Greek yogurt or cottage cheese.',
    'Eat the planned meals as written. They already add up to your protein.',
    'Get a protein-rich meal in after every session. That\u2019s when it matters most for recovery.',
    'Aim for 25 to 40 g at each of 3 or 4 meals. Breakfast is usually where the gap is.',
    'Easiest fix: add one protein snack a day, like Greek yogurt, a shake or a tin of tuna.',
    'Little wins! Add one protein-rich snack you actually enjoy.',
    'Beans, lentils, tofu, eggs or fish at each meal will get you there gently.'
  ];
  function proteinItems() {
    if (selfFood()) return [];
    var p = protein(); if (!p) return [];
    var t = 'You reached your protein target (' + p.target + ' g) on ' + p.hit + ' of the last ' + p.n + ' logged days.';
    if (p.hit / p.n < 0.5) t += ' ' + TIP[st()];
    else if (p.hit / p.n >= 0.8) t += ' Great consistency.';
    return [{ t: t }];
  }

  /* ---------- 3. meat-leaning coaches go easy on tofu ---------- */
  var SOY = /\b(tofu|tempeh|soy milk|seitan)\b/i;
  function veg() { return safe(function () { var p = prefs(); return p.diet526 === 'vegan' || p.diet526 === 'vegetarian' || !!p.vegan || !!p.vegetarian; }, false); }
  if (window.foodHabits7100) foodHabits7100.hooks.ok.push(function (r, d, slot) {
    var s = st();
    if (!(s === 0 || s === 1 || s === 4) || d < T() || veg()) return true;
    if (!SOY.test(r[1] + ' ' + r[2].map(function (x) { return x[0]; }).join(' '))) return true;
    return safe(function () { return foodLearn711.liked().indexOf(r[1]) >= 0; }, false); // a dish they keep choosing stays allowed
  });

  /* ---------- telling the person (alongside what the coach learned from logs) ---------- */
  if (window.foodLearn711) {
    var it0 = foodLearn711.items;
    foodLearn711.items = function () { var a = safe(function () { return it0(); }, []); return a.concat(trendItems(), proteinItems()); };
  }
  /* the weekly review runs just after a draw (never in the middle of one), and draws again only if it changed something */
  var pending = false;
  safe(function () { var r0 = render; window.render = render = function () {
    var x = r0.apply(this, arguments);
    if (!pending) { pending = true; setTimeout(function () { pending = false; var a = active(); safe(review); if (active() !== a) safe(function () { render(); }); }, 0); }
    return x;
  }; });

  window.foodTrend712 = { active: active, trend: trend, review: review, undo: undo, protein: protein, SOY: SOY };
})();
