/* MyFit 7.7.0 The coach grows with you (part 1).
   1. Level-ups from your logs: steady training and strength move you from beginner to some experience to
      experienced. Your coach tells you in their words; you can keep your level instead.
   2. "What I've seen" on the plan page: weeks trained, sessions a week, your biggest lift gains and level changes.
   Only logged sets are used (S.setDetails / S.work), and nothing changes without the person saying yes. */
(function () {
  'use strict';
  if (window.growth770) return;
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var DAY = 864e5;
  function st() { return safe(function () { return coachMethod730.style(); }, 4); }
  function todayK() { return safe(function () { return today(); }, new Date().toISOString().slice(0, 10)); }
  function days(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / DAY); }
  function addDays(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function level() { return safe(function () { return S.train537.level || 'beginner'; }, 'beginner'); }
  function G() { S.growth770 = S.growth770 || { ups: [], declined: {} }; return S.growth770; }
  var LV = { beginner: 'beginner', some: 'some experience', exp: 'experienced', adv: 'advanced' };

  /* ---------- what was logged ---------- */
  function entries() {
    return safe(function () { return workoutHistory(S); }, []).map(function (e) {
      var sets = (e.a || []).filter(function (s) { return +s.reps > 0; });
      if (!sets.length && +e.r.sets > 0) sets = [{ load: +e.r.weight || 0, reps: +e.r.reps || 0 }];
      return { date: e.date, name: e.name, sets: sets };
    }).filter(function (e) { return e.sets.length && e.date <= todayK(); });
  }
  function stats() {
    var en = entries(), t = todayK(), dates = {};
    en.forEach(function (e) { dates[e.date] = 1; });
    var ds = Object.keys(dates).sort();
    var first = ds[0] || null;
    var inLast = function (n) { return ds.filter(function (d) { return days(d, t) < n; }).length; };
    var weeksActive = function (nWeeks) {
      var w = {}; ds.forEach(function (d) { var k = Math.floor(days(d, t) / 7); if (k < nWeeks) w[k] = 1; }); return Object.keys(w).length;
    };
    return { en: en, dates: ds, first: first, weeks: first ? Math.floor(days(first, t) / 7) : 0, s28: inLast(28), s84: inLast(84), a12: weeksActive(12), a52: weeksActive(52) };
  }

  /* ---------- strength ---------- */
  var LIFTS = [
    ['squat', 'squat', /^(Barbell back squat|Front squat)$/],
    ['bench', 'bench press', /^Barbell bench press$/],
    ['dead', 'deadlift', /^(Deadlift|Trap bar deadlift|Sumo deadlift)$/]
  ];
  // experienced-lifter strength, as a share of body weight (one-rep max estimate)
  var STD = { male: { squat: 1.5, bench: 1.15, dead: 1.9 }, female: { squat: 1.05, bench: 0.7, dead: 1.35 } };
  function e1(s) { var l = +s.load, r = +s.reps; return l > 0 && r > 0 && r <= 12 ? l * (1 + r / 30) : 0; }
  function best(en, test, from, to) {
    var b = null;
    en.forEach(function (e) {
      if (!test(e.name) || (from && e.date < from) || (to && e.date > to)) return;
      e.sets.forEach(function (s) { var v = e1(s); if (v && (!b || v > b.v)) b = { v: v, load: +s.load, reps: +s.reps, date: e.date, name: e.name }; });
    });
    return b;
  }
  function bw() { return safe(function () { return +latestWeight518(); }, 0) || +safe(function () { return S.profile.weight; }, 0) || 0; }
  function strong(en) {
    var sx = safe(function () { return S.profile.sex === 'female' ? 'female' : 'male'; }, 'male'), w = bw(), out = [];
    if (!w) return out;
    LIFTS.forEach(function (L) {
      var b = best(en, function (n) { return L[2].test(n); });
      if (b && b.v >= STD[sx][L[0]] * w) out.push({ lift: L[1], x: Math.round(b.v / w * 100) / 100 });
    });
    return out;
  }

  /* ---------- level-ups ---------- */
  function eligible() {
    var s = stats(), lv = level(), str = strong(s.en);
    if (/^(exp|adv)$/.test(lv)) return null;
    var why = [];
    /* one step at a time: beginner → some experience → experienced */
    if (lv === 'some' && ((s.weeks >= 48 && s.a52 >= 36) || (str.length >= 2 && s.weeks >= 26))) {
      why.push(s.weeks + ' weeks of training');
      if (str.length >= 2) why.push('your ' + str.map(function (x) { return x.lift + ' at ' + x.x + '\u00d7 body weight'; }).join(' and '));
      else why.push(s.a52 + ' weeks with workouts in the last year');
      return { to: 'exp', why: why, s: s };
    }
    if (lv !== 'some' && s.weeks >= 12 && ((s.a12 >= 9 && s.s84 >= 24) || (str.length >= 2 && s.s84 >= 18))) {
      why.push(s.weeks + ' weeks of training', s.s84 + ' sessions in the last 12 weeks');
      if (str.length >= 2) why.push('your ' + str.map(function (x) { return x.lift + ' at ' + x.x + '\u00d7 body weight'; }).join(' and '));
      return { to: 'some', why: why, s: s };
    }
    return null;
  }
  function offer() {
    var e = eligible(); if (!e) return null;
    var d = G().declined[e.to];
    if (d && days(d, todayK()) < 56) return null; // asked again after 8 weeks
    return e;
  }
  var SAY = {
    some: [
      'You\u2019ve put in the work. Three months of steady lifting means you can handle more. Let\u2019s grow.',
      'Twelve weeks without missing a beat. You\u2019re not a recruit anymore.',
      'Your base is built. Time to train like an athlete: heavier main lifts and a bit more volume.',
      'Your logs show steady training and steady gains. The data says you\u2019re ready for the next stage.',
      'You\u2019ve been consistent and your lifts have gone up. I think you\u2019re ready for a step up.',
      'Look at you! Three months strong. You\u2019ve earned a new level!',
      'You\u2019ve built a steady practice. Your body is ready for a little more.'
    ],
    exp: [
      'All that time under the bar shows. You\u2019re an experienced lifter now. Time for real volume.',
      'You\u2019ve earned your stripes. Experienced lifter. The standard goes up from here.',
      'You\u2019re lifting like an athlete now. We\u2019ll train heavy, fast and smart.',
      'Your numbers are at experienced-lifter level. Progress gets slower from here, so the plan gets more precise.',
      'You\u2019re an experienced lifter now. Your plan will reflect that.',
      'Experienced lifter! I\u2019m so proud of you. Let\u2019s keep it going.',
      'Your practice has deepened. You train like someone with experience now.'
    ]
  };
  var WHAT = {
    some: 'Your plan moves on from the beginner versions: heavier main lifts at fewer reps, and an extra set where you have room.',
    exp: 'Your plan gets a heavy main lift each session, more sets, and harder exercises your coach saves for experienced lifters.'
  };
  function cardHTML(e) {
    return '<section class="rd-card gr770" id="gr770">' +
      '<small class="rd-eyebrow">From your coach</small><h3>Time to level up</h3>' +
      '<p>\u201c' + E(SAY[e.to][st()] || SAY[e.to][4]) + '\u201d</p>' +
      '<p class="rd-meta">What I\u2019ve seen: ' + E(e.why.join(', ')) + '. ' + E(WHAT[e.to]) + '</p>' +
      '<div class="rd-actions"><button class="rd-primary" onclick="growth770.accept(\'' + e.to + '\')">Move me up to ' + E(LV[e.to]) + '</button>' +
      '<button class="rd-secondary" onclick="growth770.decline(\'' + e.to + '\')">Keep me at ' + E(LV[level()]) + '</button></div></section>';
  }
  function accept(to) {
    var from = level();
    S.train537 = S.train537 || {}; S.train537.level = to;
    G().ups.push({ date: todayK(), from: from, to: to });
    safe(function () { save(); });
    safe(function () { toast('You\u2019re now ' + LV[to] + '. Your plan has been updated.'); });
    safe(function () { render(); });
  }
  function decline(to) { G().declined[to] = todayK(); safe(function () { save(); }); safe(function () { render(); }); }

  /* the card goes on the Coach tab; Today gets a one-line pointer */
  function place() {
    var e = offer(), app = document.getElementById('app'); if (!app) return;
    var old = document.getElementById('gr770'), tip = document.getElementById('gr770tip');
    if (!e) { if (old) old.remove(); if (tip) tip.remove(); return; }
    if (typeof tab !== 'undefined' && tab === 'Coach' && !old) {
      var at = app.querySelector('.rd-cweek') || app.querySelector('.rd-checkin');
      if (at) at.insertAdjacentHTML('beforebegin', cardHTML(e));
    }
    if (typeof tab !== 'undefined' && tab === 'Home' && !tip) {
      var wo = app.querySelector('.rd-today-wo');
      if (wo) wo.insertAdjacentHTML('beforebegin', '<button class="rd-card gr770-tip" id="gr770tip" onclick="tab=\'Coach\';render()"><b>Your coach has news</b><span>You\u2019ve earned a new level \u203a</span></button>');
    }
  }
  safe(function () { var r0 = render; window.render = render = function () { var x = r0.apply(this, arguments); safe(place); return x; }; });

  /* ---------- What I've seen (plan page) ---------- */
  var CLOSE = {
    yes: ['Keep stacking sessions like this and the size will follow.', 'Solid record. Keep it up.', 'Consistent training is what lets us push. Good work.',
      'Consistency is the biggest predictor of progress, and yours is good.', 'Great consistency. That\u2019s what makes progress.', 'You\u2019re showing up and it\u2019s paying off!', 'Steady practice. Well done.'],
    no: ['More sessions means more growth. Let\u2019s get your weeks fuller.', 'Missed sessions add up. Let\u2019s tighten the schedule.',
      'Gaps cost momentum. If your week is too full, we can train fewer days.', 'Fewer sessions than planned. If the schedule doesn\u2019t fit, fewer days done well beats more days skipped.',
      'Life gets busy. If fewer days would fit better, we can change that.', 'Every session counts, and you\u2019re still here! Let\u2019s aim for one more this week.', 'Some weeks are lighter. Come back to it gently.']
  };
  function gains(en) {
    var by = {};
    en.forEach(function (e) { (by[e.name] = by[e.name] || []).push(e); });
    var t = todayK(), out = [];
    Object.keys(by).forEach(function (n) {
      var list = by[n], first = list.map(function (e) { return e.date; }).sort()[0];
      if (days(first, t) < 14) return;
      var a = best(list, function () { return true; }, first, addDays(first, 13)), b = best(list, function () { return true; }, addDays(t, -27), t);
      if (a && b && b.v > a.v * 1.02) out.push({ n: n, a: a, b: b, pct: Math.round((b.v / a.v - 1) * 100) });
    });
    return out.sort(function (x, y) { return y.b.v - y.a.v - (x.b.v - x.a.v); }).slice(0, 3);
  }
  function setText(s) { return (s.load > 0 ? s.load + ' lb \u00d7 ' : '') + s.reps; }
  function month(k) { return new Date(k + 'T12:00:00').toLocaleDateString(undefined, { month: 'long' }); }
  function seen(sec, P) {
    var s = stats();
    if (s.dates.length < 3) return sec('What I\u2019ve seen', P('Once you\u2019ve logged a few workouts, I\u2019ll show what I\u2019m seeing here: how often you train, which lifts are going up, and what I\u2019m changing because of it.'));
    var plan = safe(function () { return schedule().filter(function (k) { return /^(push|pull|lower|upper|full|posterior)$/.test(k); }).length; }, 0);
    var perWk = Math.round(s.s28 / 4 * 10) / 10;
    var h = P('You\u2019ve been training with me for ' + (s.weeks < 1 ? 'less than a week' : s.weeks + ' week' + (s.weeks === 1 ? '' : 's')) + ': ' + s.dates.length + ' session' + (s.dates.length === 1 ? '' : 's') + ' logged, about ' + perWk + ' a week over the last 4 weeks' + (plan ? ' (your plan has ' + plan + ')' : '') + '.');
    var g = gains(s.en);
    if (g.length) h += P('Biggest gains:') + '<ul class="gr770-gains">' + g.map(function (x) { return '<li><b>' + E(x.n) + '</b><span>' + E(setText(x.a)) + ' \u2192 ' + E(setText(x.b)) + ' (about ' + x.pct + '% stronger)</span></li>'; }).join('') + '</ul>';
    else if (s.weeks >= 2) h += P('No clear gains on your lifts yet. Keep logging every set; I need a few weeks of numbers to see a trend.');
    G().ups.forEach(function (u) { h += P('In ' + E(month(u.date)) + ' you moved up from ' + E(LV[u.from] || u.from) + ' to ' + E(LV[u.to]) + ', so your plan stepped up too.'); });
    var e = offer(); if (e) h += P('<b>You\u2019ve earned a new level.</b> Your coach tab has the details.');
    var ok = !plan || s.s28 / 4 >= plan * 0.75;
    h += P('<i>' + E((ok ? CLOSE.yes : CLOSE.no)[st()] || '') + '</i>');
    return sec('What I\u2019ve seen', h);
  }

  window.growth770 = { stats: stats, strong: function () { return strong(stats().en); }, eligible: eligible, offer: offer, accept: accept, decline: decline, seen: seen, gains: function () { return gains(stats().en); } };
})();
