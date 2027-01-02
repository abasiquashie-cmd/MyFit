/* Rep Your World - What your coach knows about you (7.59.0).
   1. facts(): what the logs say (last week's workouts, lift gains, protein days, weight, favourites, today's check-in). Everything
      comes from what growth.js, restday.js, foodtrend.js, foodlearn.js and the goal already work out, and from nothing else: if
      the logs don't show it, it isn't said. Nothing leaves the phone.
   2. Each coaching style looks at other things first (FIRST) and has its own words (SAY). One remark a day; the same kind doesn't
      come back for a week, except what is about today (a new best, a milestone, the check-in). What was said is kept beside the
      plan (profile preference ryw-said), not in S, so drawing a page never changes the plan.
   3. Where does it hurt: the check-in asks when someone is sore or in pain (S.checkin518[day].where). Lifts that use a sore area
      keep their weight; the others can go on as planned (features.js asks sore759.recovery). Pain stops everything, as before.
   A missed workout gets a way forward, never a scolding. People on "On my own" hear nothing. */
(function () {
  'use strict';
  if (window.coachKnows759) return;
  function safe(f, d) { try { var v = f(); return v == null ? d : v; } catch (e) { return d; } }
  function add(k, n) { return addDays518(k, n); }
  function off() { return safe(function () { return coachLevel630.level(); }, 'full') === 'own'; }
  function style() { return Math.max(0, Math.min(6, +safe(function () { return coachMethod730.style(); }, 4) || 0)); }
  function join(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  /* ---------- where it hurts ---------- */
  var AREA = {
    neck: ['Neck', 'neck', 0, /overhead|shoulder press|shrug|upright|back squat|pull-?up|chin-?up|crunch|sit-?up/i],
    shoulder: ['Shoulder', 'shoulder', 0, /bench|press(?!.*leg)|push-?up|dip|fly|flye|raise(?!.*(calf|leg|knee))|row|pull-?down|pull-?up|chin-?up|pull-?over|face pull|upright|clean|snatch|thruster|landmine|swing|slam|plank|handstand|overhead|skull|pull-?apart|pec deck|woodchop/i],
    chest: ['Chest', 'chest', 0, /bench|chest press|floor press|incline.*press|decline.*press|push-?up|dip|fly|flye|^pec|machine pec|pull-?over|crossover/i],
    arm: ['Arm, elbow or wrist', 'arm', 0, /curl(?!.*(leg|hamstring|nordic))|triceps|pushdown|press(?!.*leg)|bench|row|pull|push-?up|dip|chin-?up|deadlift|carry|clean|snatch|swing|plank|kickback/i],
    back: ['Lower back', 'lower back', 0, /deadlift|squat|good morning|romanian|\brdl\b|row|swing|woodchop|twist|clean|snatch|carry|hyperextension|back extension|hip thrust|lunge|rollout|sit-?up|sled/i],
    hip: ['Hip', 'hip', 0, /squat|lunge|deadlift|romanian|\brdl\b|hip|glute|step-?up|leg press|split|swing|clean|snatch|sled|jump|abduct|adduct|good morning/i],
    leg: ['Legs', 'legs', 1, /squat|lunge|deadlift|romanian|\brdl\b|leg |hamstring|nordic|hip thrust|glute|step-?up|split|calf|calves|sled|jump|swing|clean|snatch|good morning|wall sit|thruster/i],
    knee: ['Knee', 'knee', 0, /squat|lunge|leg press|leg extension|leg curl|hamstring curl|nordic|step-?up|split|sled|jump|wall sit|thruster|clean|snatch/i],
    ankle: ['Ankle or foot', 'ankle', 0, /squat|lunge|calf|calves|step-?up|split|sled|jump|\brun|carry|clean|snatch|thruster/i],
    all: ['All over', 'whole body', 0, /./]
  };
  function check() { return safe(function () { return S.checkin518[today()]; }, null); }
  function where() { var c = check(); return c && /^(Sore|Pain)$/.test(c.ache) && Array.isArray(c.where) ? c.where.filter(function (k) { return AREA[k]; }) : []; }
  function words(w) { return join(w.map(function (k) { return AREA[k][1]; })); }
  function isAre(w) { return w.length > 1 || AREA[w[0]][2] ? 'are' : 'is'; }
  /* a leg press, calf raise or leg curl shares a word with an arm or shoulder lift, but doesn't use either */
  var HELD = /chest-supported|seal row|machine row|seated/i; // rows with the back held still
  var LEGS = /leg press|calf|calves|leg curl|hamstring|leg extension|nordic|glute|hip |lying leg raise|donkey/i, UP = { neck: 1, shoulder: 1, chest: 1, arm: 1 };
  function uses(name, w) { return w.some(function (k) { return !(UP[k] && LEGS.test(name)) && !(k === 'back' && HELD.test(name)) && AREA[k][3].test(name); }); }
  /* What a lift's target should go by today: 'recover' holds the weight. Sore in one place only holds the lifts that use it. */
  function recovery(name, rec) {
    var c = check(), w = where();
    if (rec !== 'recover' || !c || c.ache !== 'Sore' || !w.length || uses(name, w)) return rec;
    var low = +c.sleep < 5 || +c.energy <= 2 || safe(function () { return progress745.easy(); }, false);
    return low ? rec : 'baseline';
  }
  function why(name, W) { var c = check(), w = where(); return c && c.ache === 'Sore' && w.length && uses(name, w) ? 'Your ' + words(w) + ' ' + isAre(w) + ' sore today. Keep ' + (W ? W + ' lb' : 'it easy') + ', and stop if it starts to hurt.' : ''; }
  if (typeof drawCheckSheet518 === 'function') {
    var open0 = checkSheet518, draw0 = drawCheckSheet518, save0 = saveCheck518;
    window.checkSheet518 = checkSheet518 = function () { var w = safe(function () { return check().where.slice(); }, []), v = open0.apply(this, arguments); ci518.where = w; drawCheckSheet518(); return v; };
    window.drawCheckSheet518 = drawCheckSheet518 = function () {
      var v = draw0.apply(this, arguments);
      safe(function () {
        if (!/^(Sore|Pain)$/.test(ci518.ache)) return;
        var b = document.querySelector('#sheet517 [onclick^="ci518.ache"]'), on = ci518.where || [];
        b.closest('.chips518').insertAdjacentHTML('afterend', '<div class="mut518" id="where759">Where?</div><div class="chips518 w759" role="group" aria-labelledby="where759">' + Object.keys(AREA).map(function (k) { return '<button type="button" class="' + (on.indexOf(k) >= 0 ? 'on' : '') + '" aria-pressed="' + (on.indexOf(k) >= 0) + '" onclick="sore759.tap(\'' + k + '\')">' + AREA[k][0] + '</button>'; }).join('') + '</div>');
      });
      return v;
    };
    window.saveCheck518 = saveCheck518 = function () {
      var w = safe(function () { return /^(Sore|Pain)$/.test(ci518.ache) ? (ci518.where || []).slice() : []; }, []);
      var s0 = window.save, done = false;
      // the sheet saves and draws in one go: put the answer in before it does
      window.save = save = function () { if (!done) { done = true; safe(function () { if (w.length) S.checkin518[today()].where = w; }); } return s0.apply(this, arguments); };
      try { return save0.apply(this, arguments); } finally { window.save = save = s0; }
    };
  }
  function tap(k) {
    var w = ci518.where || [], i = w.indexOf(k);
    if (i >= 0) w.splice(i, 1); else if (k === 'all') w = ['all']; else { w = w.filter(function (x) { return x !== 'all'; }); w.push(k); }
    ci518.where = w; drawCheckSheet518();
  }
  document.head.insertAdjacentHTML('beforeend', '<style>#sheet517 .line .opt518{margin-right:52px}#sheet517 .chips518.w759{display:flex;flex-wrap:wrap;gap:8px}#sheet517 .chips518.w759 button{flex:0 0 auto;width:auto;min-height:46px;padding:0 14px}</style>');
  window.sore759 = { AREA: AREA, where: where, words: words, uses: uses, recovery: recovery, why: why, tap: tap };

  /* ---------- the facts ---------- */
  var LIFT = /^(push|pull|lower|upper|full|posterior)$/;
  function trained(d) { return safe(function () { return Object.keys(S.work).some(function (k) { return k.indexOf(d + '|') === 0 && (+S.work[k].sets || 0) > 0; }); }, false); }
  /* a lifting day: the plan's own, or any day with weights logged. An easy day of stretching isn't one */
  function lifted(d) {
    return trained(d) && (LIFT.test(safe(function () { return traindays735.typeOn(d); }, '')) || safe(function () { return Object.keys(S.setDetails).some(function (k) { return k.indexOf(d + '|') === 0 && S.setDetails[k].some(function (x) { return +x.load > 0 && +x.reps > 0; }); }); }, false));
  }
  function joined() { return safe(function () { return kitchen734.joined(); }, '') || safe(function () { return S.joined734; }, '') || ''; }
  function lastWeek(ws) {
    var plan = 0, done = 0, from = joined();
    if (!from || from > ws) return null; // a whole week, or nothing
    for (var i = 0; i < 7; i++) { var d = add(ws, i); if (LIFT.test(safe(function () { return traindays735.typeOn(d); }, ''))) plan++; if (lifted(d)) done++; }
    return plan >= 2 ? { plan: plan, done: Math.min(done, plan), full: done >= plan } : null;
  }
  function big(n) { return /squat|deadlift|bench|press|row|pull/i.test(n) && !/calf|sissy|cossack|pull-through|straight-arm/i.test(n); }
  function nice(n) { return String(n).replace(/^Barbell /, '').replace(/^Dumbbell /, 'dumbbell ').replace(/^[A-Z](?![A-Z])/, function (c) { return c.toLowerCase(); }); }
  function month(k) { return new Date(k + 'T12:00:00').toLocaleDateString('en-CA', { month: 'long' }); }
  function dow(k) { return new Date(k + 'T12:00:00').toLocaleDateString('en-CA', { weekday: 'long' }); }
  function lb(x) { return Math.round(x * 10) / 10; }
  var kept = null, stamp = 0, s1 = save;
  window.save = save = function () { stamp++; return s1.apply(this, arguments); };
  /* what the workout page suggests for a lift today: last time's weight, today's, and whether that is a step up */
  function next(name) {
    if (/box|sled|assist/i.test(name)) return null;
    var t = today(), l = safe(function () { return lasttime555._t.lastSession(name, t); }, null); if (!l) return null;
    var row = safe(function () { return exerciseList(workout()).filter(function (r) { return r.split('|')[0] === name; })[0]; }, '') || '';
    var g = safe(function () { return lasttime555._t.target(name, l, lasttime555._t.range(row.split('|')[2]), recovery(name, safe(function () { return recoveryAdvice(S.recovery[t]); }, 'baseline'))); }, null);
    return g && g.W > 0 ? { n: name, W: lb(g.W), next: lb(g.load), kind: g.kind } : null;
  }
  function facts() {
    var t = today(), id = t + '|' + stamp + '|' + Math.floor(Date.now() / 6e5) + '|' + safe(function () { return activeProfileId; }, '') + '|' + style();
    if (kept && kept.id === id && kept.S === S) return kept.f;
    var f = {}, w0 = plannerPeriod(t, 'Week')[0], ws = add(w0, -7), type = safe(function () { return workout(); }, 'rest'), list = LIFT.test(type) ? safe(function () { return exerciseList(type); }, []) : [], names = list.map(function (r) { return r.split('|')[0]; });
    f.name = safe(function () { return firstName520(); }, '');
    f.week = lastWeek(ws);
    f.streak = 0; while (f.streak < 60) { var w = lastWeek(add(w0, -7 * (f.streak + 1))); if (!w || !w.full) break; f.streak++; }
    /* then and now: an early week that fell short, against the full weeks since; and protein in the first two weeks against the last two */
    f.came = null; if (f.streak >= 3) for (var n0 = Math.max(4, f.streak); n0 < 16; n0++) { var w1 = lastWeek(add(w0, -7 * (n0 + 1))); if (w1 && w1.done > 0 && !w1.full && (!f.came || w1.done / w1.plan <= f.came.done / f.came.plan)) f.came = { ago: n0 + 1, done: w1.done, plan: w1.plan }; }
    f.ate = safe(function () {
      var from = joined(), days = from ? dayDiff518(t, from) : 0, avg = function (d0) { var c = 0, s = 0; for (var i = 0; i < 14; i++) { var x = totals((S.meals[add(d0, i)] || []).flatMap(function (m) { return m.items || []; })); if (x[0] >= targets()[0] * .4) { c++; s += x[1]; } } return c >= 7 ? Math.round(s / c) : 0; };
      if (days < 42) return null; var a = avg(from), b = avg(add(t, -14)); return a && b >= a + 15 && b <= targets()[1] * 1.3 ? { a: a, b: b } : null;
    }, null);
    f.missed = safe(function () { return restday620.missed(); }, [])[0] || null;
    var st = safe(function () { return growth770.stats(); }, { en: [], dates: [], weeks: 0 }); f.count = st.dates.length; f.trained = trained(t); f.last = st.dates.filter(function (d) { return d < t; }).pop() || '';
    /* a lift that has gone up: one of today's if there is one. More weight for at least as many reps, over two weeks or more */
    var by0 = {}, top = function (l) { return l.reduce(function (b, e) { e.sets.forEach(function (s) { if (+s.load > 0 && +s.reps > 0 && (!b || +s.load > b.load || (+s.load === b.load && +s.reps > b.reps))) b = { load: +s.load, reps: +s.reps, date: e.date }; }); return b; }, null); };
    st.en.forEach(function (e) { if (!/box|sled|assist|back-off/i.test(e.name)) (by0[e.name] = by0[e.name] || []).push(e); });
    var g = Object.keys(by0).map(function (n) {
      var l = by0[n].sort(function (a, b) { return a.date < b.date ? -1 : 1; }), d0 = l[0].date; if (dayDiff518(t, d0) < 14 || l.length < 3) return null;
      var a = top(l.filter(function (e) { return e.date <= add(d0, 13); })), b = top(l.filter(function (e) { return e.date >= add(t, -28); }));
      return a && b && b.date > add(d0, 13) && b.load > a.load && b.reps >= a.reps ? { n: n, a: a, b: b } : null;
    }).filter(Boolean), rank = function (x) { var i = names.indexOf(x.n); return (i >= 0 ? 0 : 100) + (big(x.n) ? 0 : 50) + (i >= 0 ? i : 0) - Math.min(9, (x.b.load - x.a.load) / 10); };
    f.gain = g.sort(function (x, y) { return rank(x) - rank(y); })[0] || null;
    f.began = f.gain && dayDiff518(t, f.gain.a.date) >= 56 && f.gain.b.load >= f.gain.a.load * 1.1 ? f.gain : null;
    /* today's first weighted lift, if last time earned more */
    for (var i = 0; i < names.length && !f.up; i++) {
      var l = safe(function () { return lasttime555._t.lastSession(names[i], t); }, null); if (!l) continue;
      var tg = safe(function () { return lasttime555._t.target(names[i], l, lasttime555._t.range(list[i].split('|')[2]), recovery(names[i], safe(function () { return recoveryAdvice(S.recovery[t]); }, 'baseline'))); }, null);
      if (tg && tg.kind === 'up' && tg.W > 0 && !/box|sled|assist/i.test(names[i])) f.up = { n: names[i], W: tg.W, next: tg.load, reps: Math.min.apply(null, l.a.map(function (s) { return +s.reps; })), day: (dayDiff518(t, l.date) >= 6 ? 'last ' : '') + dow(l.date) };
    }
    /* today's session against everything before it */
    if (f.trained) {
      var e1 = function (s) { return +s.load > 0 && +s.reps > 0 && +s.reps <= 12 ? s.load * (1 + s.reps / 30) : 0; }, by = {};
      st.en.forEach(function (e) { var b = by[e.name] = by[e.name] || { days: {}, old: 0, now: 0 }; e.sets.forEach(function (s) { var v = e1(s); if (e.date === t) { if (v > b.now) { b.now = v; b.s = s; } } else { b.days[e.date] = 1; if (v > b.old) b.old = v; } }); });
      Object.keys(by).forEach(function (n) { var b = by[n]; if (b.now > b.old * 1.001 && b.old && Object.keys(b.days).length >= 2 && (!f.best || b.now - b.old + (big(n) ? 500 : 0) > f.best.by)) f.best = { n: n, load: b.s.load, reps: b.s.reps, by: b.now - b.old + (big(n) ? 500 : 0) }; /* a main lift first */ });
    }
    var M = [10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500]; f.mile = (f.trained || f.last === add(t, -1)) && M.indexOf(f.count) >= 0 ? f.count : 0;
    var tr = safe(function () { return targets(); }, [0, 0]), n = 0, hit = 0, sum = 0;
    for (i = 1; i <= 7; i++) { var x = safe(function () { return totals((S.meals[add(t, -i)] || []).flatMap(function (m) { return m.items || []; })); }, [0, 0]); if (x[0] < tr[0] * .4) continue; n++; sum += x[1]; if (x[1] >= tr[1] * .9) hit++; }
    f.protein = n >= 4 && tr[1] > 0 ? { hit: hit, n: n, avg: Math.round(sum / n), goal: Math.round(tr[1]) } : null;
    f.food = { g: 0, big: null }; if (!safe(function () { return S.self543.food; }, 0)) mealTypes.forEach(function (m) { var q = safe(function () { return planned(t, m); }, null); if (!q || !q.r) return; var p = Math.round(safe(function () { return totals(recipeItems(q.r, m, true))[1]; }, 0)); f.food.g += p; if (!f.food.big || p > f.food.big.p) f.food.big = { m: m, p: p, name: q.r[1] }; if (safe(function () { return foodLearn711.liked(); }, []).indexOf(q.r[1]) >= 0) f.fav = f.fav || { m: m, name: q.r[1] }; });
    var gs = safe(function () { return goalStatus518(); }, null); if (gs && gs.kind === 'weight' && Math.abs(gs.done) >= 1 && !gs.behind && (gs.g.dir === 'cut' ? gs.done < 0 : gs.done > 0)) f.weight = { lb: lb(Math.abs(gs.done)), down: gs.done < 0, since: month(gs.g.startDate), reached: !!gs.reached };
    var c = check(); if (c) f.check = { sleep: +c.sleep, energy: +c.energy, ache: c.ache, where: where() };
    f.free = /^(rest|mobility)$/.test(type); f.today = LIFT.test(type) ? 'lift' : type; f.names = names;
    kept = { id: id, S: S, f: f }; return f;
  }

  /* ---------- the words: 0 Beast, 1 Drill Sergeant, 2 Athlete, 3 Scientist, 4 Personal Trainer, 5 Cheerleader, 6 Zen ---------- */
  var SAY = {
    best: ['New best: {l}, {w} lb for {r}. That\u2019s what I\u2019m talking about.', 'New best on the {l}: {w} lb for {r}. Well earned.', '{l}, {w} lb for {r}. Your best yet. Strong work.', 'A new best on the {l}: {w} lb for {r}.', 'That\u2019s a new best on the {l}: {w} lb for {r}. Nicely done.', 'NEW BEST! {l}, {w} lb for {r}. I\u2019m so proud of you!', 'You lifted more than ever on the {l}: {w} lb for {r}. Take that in.'],
    mile: ['That\u2019s {c} workouts. Most people never get there.', '{c} workouts logged. That\u2019s discipline.', '{c} workouts in the bank. That\u2019s how athletes are built.', 'You\u2019ve logged {c} workouts. Consistency is your biggest advantage.', 'That makes {c} workouts. You should be proud of that.', '{c} WORKOUTS! Look how far you\u2019ve come!', '{c} workouts, one at a time. Notice how far you\u2019ve walked.'],
    gain: ['Your {l} is up {x} lb since {s}. Keep stacking.', '{l}: up {x} lb since {s}. The work is working.', 'You\u2019ve added {x} lb to your {l} since {s}. You\u2019re moving well.', 'Your {l} went from {a} to {b} lb since {s}.', 'Your {l} is up {x} lb since {s}. That\u2019s steady progress.', 'Your {l} is up {x} lb since {s}! You\u2019re getting so strong!', 'Since {s}, your {l} has grown by {x} lb. Quiet, steady work.'],
    up: ['{d} you owned {w} lb on the {l}. Today we go for {n}.', '{w} lb on the {l} is done. Today\u2019s order is {n}.', 'You moved {w} lb well on the {l} {d}. Today, {n}.', 'Every set of {l} hit its reps at {w} lb. Today\u2019s target is {n}.', 'You hit every rep at {w} lb on the {l}. Let\u2019s try {n} today.', 'You nailed {w} lb on the {l}! Ready for {n}?', '{w} lb on the {l} has become comfortable. Try {n}, without rushing.'],
    full: ['{p} for {p} last week. That\u2019s how you grow.', '{p} of {p} last week. Exactly as ordered.', '{p} of {p} sessions last week. That\u2019s a pro\u2019s week.', 'You completed {p} of {p} sessions last week. That\u2019s what drives results.', 'You did all {p} workouts last week. Great consistency.', 'All {p} workouts last week! You showed up every time!', 'You came to all {p} sessions last week. Take a moment to notice that.'],
    streak: ['{k} full weeks in a row. Don\u2019t stop now.', '{k} weeks, no missed sessions. Outstanding.', '{k} full weeks in a row. That\u2019s real momentum.', '{k} weeks in a row at 100%. That\u2019s rare.', 'That\u2019s {k} full weeks in a row. You\u2019ve built a habit.', '{k} perfect weeks in a row! You\u2019re on fire!', '{k} weeks of steady practice. It\u2019s part of you now.'],
    some: ['{o} of {p} last week. This week we get them all.', '{o} of {p} last week. New week, clean slate.', '{o} of {p} sessions last week. Let\u2019s find your rhythm again.', 'You did {o} of {p} sessions last week. One more this week would already help.', 'You got {o} of {p} workouts in last week. Let\u2019s add one this week.', '{o} workouts last week, and every one counted! Let\u2019s add one more.', '{o} sessions last week. Each one mattered. Begin again today.'],
    missed: ['{m} from {d} is still open. Make it up on a rest day.', '{m}, {d}: not done. Use a rest day to finish it.', '{m} from {d} is still there. A rest day this week has room for it.', '{m} from {d} isn\u2019t logged. You can move it to a rest day.', 'You didn\u2019t get to {m} on {d}. It happens. A rest day has room for it.', 'No stress about {d}! You can still do {m} on a rest day.', '{d} went another way, and that\u2019s fine. {m} can wait for a rest day.'],
    room: ['{m} from {d} is still open, and today\u2019s free. Go get it.', '{m}, {d}: not done. Today has room for it.', '{m} from {d} is still there. Today has room for it if you\u2019re fresh.', '{m} from {d} isn\u2019t logged. Today is free, so you could do it now.', 'You didn\u2019t get to {m} on {d}. It happens. Today has room for it, if you like.', 'No stress about {d}! Today has room for {m} if you feel like it.', '{d} went another way, and that\u2019s fine. Today has room for {m}, if it feels right.'],
    protein: ['Protein on target {h} of {q} days. Fix that and you\u2019ll grow faster.', 'Protein: {h} of {q} days on target. Eat what\u2019s planned.', 'You hit your protein {h} of the last {q} days. More of it means better recovery.', 'You reached your protein target on {h} of the last {q} logged days.', 'Protein has been the hard part: {h} of {q} days on target. Let\u2019s work on that.', 'Protein was on target {h} of {q} days. Let\u2019s make today another one!', 'Your protein reached its target {h} of {q} days. One good meal at a time.'],
    fed: ['Protein on target {h} of {q} days. That\u2019s how muscle gets built.', 'Protein: {h} of {q} days on target. Keep it there.', 'Protein on point {h} of {q} days. You\u2019re fuelled.', 'You reached your protein target on {h} of {q} days. That\u2019s excellent.', 'Protein was on target {h} of {q} days. You\u2019ve got the hang of it.', 'Protein on target {h} of {q} days! You\u2019re doing amazing!', 'You\u2019ve fed yourself well: protein on target {h} of {q} days.'],
    weight: ['{x} lb {u} since {s}. Right where we want it.', '{x} lb {u} since {s}. On schedule.', 'You\u2019re {x} lb {u} since {s}, and on pace.', 'Your weight is {x} lb {u} since {s}, which is on pace for your goal.', 'You\u2019re {x} lb {u} since {s}, right on pace.', '{x} lb {u} since {s}! It\u2019s working!', 'Since {s} you\u2019re {x} lb {u}. Slow and steady is right.'],
    short: ['Only {e} hours of sleep. Train smart today, and get to bed early.', '{e} hours of sleep isn\u2019t enough. Lights out earlier tonight.', '{e} hours of sleep. Take longer to warm up today.', 'You slept {e} hours. Strength can dip after a short night, so don\u2019t chase records.', 'You slept {e} hours. Let\u2019s keep today comfortable.', 'Only {e} hours of sleep? Be extra kind to yourself today.', 'You slept {e} hours. We\u2019ll move slowly today.'],
    fresh: ['{e} hours of sleep and good energy. No excuses today.', '{e} hours of sleep, good energy. You\u2019re ready.', '{e} hours of sleep and good energy. A good day to perform.', '{e} hours of sleep and good energy: good conditions for a strong session.', 'You slept {e} hours and feel good. Let\u2019s use that.', '{e} hours of sleep and feeling good! Today is your day!', 'You slept {e} hours and feel well. Enjoy how that feels.'],
    sore: ['Your {z} {v} sore. We work around it today.', 'Your {z} {v} sore. Go easy there and do the rest.', 'Your {z} {v} sore, so we\u2019ll manage the load there today.', 'You reported soreness in your {z}. Lifts that work that area keep their weight today.', 'Your {z} {v} sore, so we\u2019ll go easy there today.', 'Aw, your {z} {v} sore. We\u2019ll be gentle there today.', 'Your {z} {v} sore. Listen to that today.'],
    fav: ['{f} is on for {m}. You like that one. Eat all of it.', '{f} for {m}. You chose it before, so no excuses.', '{f} is on for {m}, one you keep coming back to.', 'I put {f} on for {m}, because you\u2019ve picked it before.', 'I put {f} on for {m}. I noticed you like it.', '{f} for {m} today, one of your favourites!', '{f} is on for {m}. You enjoy that one.'],
    came: ['{a} weeks ago you got {o} of {p} workouts in. Now it\u2019s {k} full weeks in a row. You did that.', '{a} weeks ago: {o} of {p} sessions. Since then, {k} full weeks in a row. Outstanding.', '{a} weeks ago you did {o} of {p} sessions. Now it\u2019s {k} full weeks in a row. That\u2019s how you build a base.', '{a} weeks ago you completed {o} of {p} sessions. You\u2019ve now completed every one for {k} weeks.', '{a} weeks ago you got {o} of {p} workouts in. Now you\u2019ve done {k} full weeks in a row. Be proud of that.', '{a} weeks ago you did {o} of {p} workouts. Now it\u2019s {k} full weeks in a row! Look at you go!', '{a} weeks ago you came {o} of {p} times. Now, {k} full weeks. Notice how steady you\u2019ve become.'],
    ate: ['Your first two weeks: {a} g of protein a day. Now: {b}. That\u2019s how you build size.', 'Protein, first two weeks: {a} g a day. Last two: {b} g. Good discipline.', 'You went from {a} to {b} g of protein a day since you started. That\u2019s recovery sorted.', 'You averaged {a} g of protein a day in your first two weeks. Over the last two, it\u2019s {b} g.', 'When you started, you averaged {a} g of protein a day. Now it\u2019s {b}. That\u2019s a real change.', 'You started at {a} g of protein a day, and now you\u2019re at {b}! Amazing!', 'You began with {a} g of protein a day. Now it\u2019s {b}. Small meals, a big change.'],
    began: ['In {s} your {l} started at {a} lb. Now it\u2019s {b}. Remember that.', '{l} in {s}: {a} lb. Now: {b} lb. Progress noted.', 'Back in {s} you started the {l} at {a} lb. You\u2019re at {b} now.', 'Your first logged {l}, in {s}, was {a} lb. Your latest is {b} lb.', 'You started the {l} at {a} lb in {s}. Now you\u2019re lifting {b}. Look how far you\u2019ve come.', 'In {s} your {l} started at {a} lb. Now it\u2019s {b}! Just look at that!', 'In {s} the {l} began at {a} lb. Today it is {b}. Patience did that.'],
    first: ['Today we start building. Log your sets and next time we\u2019ve got something to beat.', 'Day one. Show up, and log every set.', 'We\u2019re building your base first. Log today\u2019s sets so we know where you start.', 'Log each set and I can tailor your plan to you.', 'We\u2019ll start simple and build from there. Log each set as you go.', 'I\u2019m so glad you\u2019re here! Let\u2019s have some fun!', 'We begin gently. There\u2019s no hurry.']
  };
  /* what each of them notices first */
  var FIRST = [
    ['best', 'mile', 'sore', 'came', 'began', 'ate', 'gain', 'up', 'streak', 'full', 'room', 'missed', 'protein', 'weight', 'some', 'fed', 'fav', 'fresh', 'short'],
    ['room', 'missed', 'best', 'mile', 'sore', 'came', 'began', 'ate', 'streak', 'full', 'some', 'protein', 'fed', 'up', 'gain', 'weight', 'short', 'fresh', 'fav'],
    ['sore', 'best', 'short', 'fresh', 'mile', 'came', 'began', 'ate', 'up', 'gain', 'full', 'streak', 'protein', 'fed', 'room', 'missed', 'some', 'weight', 'fav'],
    ['sore', 'best', 'ate', 'came', 'began', 'protein', 'weight', 'gain', 'fed', 'full', 'up', 'mile', 'streak', 'short', 'some', 'room', 'missed', 'fresh', 'fav'],
    ['sore', 'best', 'mile', 'came', 'began', 'ate', 'full', 'room', 'missed', 'up', 'protein', 'fav', 'gain', 'weight', 'streak', 'fed', 'some', 'short', 'fresh'],
    ['best', 'mile', 'sore', 'came', 'began', 'ate', 'streak', 'full', 'fav', 'gain', 'fed', 'weight', 'up', 'fresh', 'some', 'room', 'missed', 'protein', 'short'],
    ['sore', 'short', 'fresh', 'mile', 'came', 'began', 'ate', 'full', 'best', 'fav', 'streak', 'gain', 'some', 'weight', 'fed', 'room', 'missed', 'up', 'protein']
  ];
  var HELLO = [['Morning', 'Afternoon', 'Evening'], ['Morning', 'Good afternoon', 'Good evening'], ['Morning', 'Hey', 'Evening'], ['Good morning', 'Good afternoon', 'Good evening'], ['Good morning', 'Hi', 'Good evening'], ['Good morning', 'Hi', 'Hey'], ['Good morning', 'Good afternoon', 'Good evening']];
  function part() { var h = new Date().getHours(); return h >= 4 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : 2; }
  function hello() { var n = facts().name; return (new Date().getHours() < 4 ? 'Hi' : HELLO[style()][part()]) + (n ? ', ' + n : '') + (style() === 5 ? '!' : '.'); }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function cap(s) { return s.replace(/(^|[.!?] )([a-z])/g, function (a, x, y) { return x + y.toUpperCase(); }); }
  var WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  /* the values for one remark, or null when it isn't true today */
  function vals(k, f) {
    var c = f.check, p = f.protein;
    switch (k) {
      case 'best': return f.best ? { l: nice(f.best.n), w: lb(f.best.load), r: f.best.reps } : null;
      case 'mile': return f.mile ? { c: f.mile } : null;
      case 'gain': return f.gain ? { l: nice(f.gain.n), x: lb(f.gain.b.load - f.gain.a.load), a: lb(f.gain.a.load), b: lb(f.gain.b.load), s: month(f.gain.a.date) } : null;
      case 'up': return f.up && !f.trained && !(c && (c.ache !== 'No' || c.sleep < 6 || c.energy <= 2)) ? { l: nice(f.up.n), w: lb(f.up.W), n: lb(f.up.next), d: f.up.day } : null;
      case 'full': return f.week && f.week.full ? { p: f.week.plan } : null;
      case 'some': return f.week && !f.week.full && f.week.done ? { o: f.week.done, p: f.week.plan } : null;
      case 'streak': return f.streak >= 3 ? { k: f.streak } : null;
      case 'room': return f.missed && f.free && !f.trained ? { m: low(names[f.missed.type] || 'that workout'), d: dow(f.missed.date) } : null;
      case 'missed': return f.missed && !f.free ? { m: low(names[f.missed.type] || 'that workout'), d: dow(f.missed.date) } : null;
      case 'protein': return p && p.hit / p.n < .5 ? { h: p.hit, q: p.n } : null;
      case 'fed': return p && p.n >= 5 && p.hit / p.n >= .8 ? { h: p.hit, q: p.n } : null;
      case 'weight': return f.weight ? { x: f.weight.lb, u: f.weight.down ? 'down' : 'up', s: f.weight.since } : null;
      case 'short': return c && c.sleep > 0 && c.sleep < 6.5 ? { e: c.sleep } : null;
      case 'fresh': return c && c.sleep >= 7 && c.energy >= 4 && c.ache === 'No' ? { e: c.sleep } : null;
      case 'sore': return c && c.ache === 'Sore' && c.where.length && c.where[0] !== 'all' ? { z: words(c.where), v: isAre(c.where) } : null;
      case 'fav': return f.fav ? { f: f.fav.name, m: f.fav.m === 'Snack' ? 'your snack' : f.fav.m.toLowerCase() } : null;
      case 'came': return f.came ? { a: WORD[f.came.ago] || f.came.ago, o: f.came.done, p: f.came.plan, k: f.streak } : null;
      case 'ate': return f.ate;
      case 'began': return f.began ? { l: nice(f.began.n), a: lb(f.began.a.load), b: lb(f.began.b.load), s: month(f.began.a.date) } : null;
      case 'first': return f.count < 3 ? {} : null;
    }
    return null;
  }
  function tongue(t, k, clean) { return window.coachTongue761 ? coachTongue761.line(t, k, style(), clean) : clean; }
  function say(k, f) { var v = vals(k, f || facts()); return v ? cap(tongue('know', k, SAY[k][style()]).replace(/\{(\w)\}/g, function (a, x) { return v[x]; })) : ''; }
  var NOW = { best: 1, sore: 1, short: 1, fresh: 1 }; // about today: may come back tomorrow
  function memory() { var m = safe(function () { return JSON.parse(readProfilePreference('ryw-said') || '{}'); }, {}); return m && typeof m === 'object' ? m : {}; }
  var LONG = { came: 28, ate: 28, began: 28 }; // looking back is for now and then
  function rested(k, last) { var t = today(); return !last[k] || last[k] === t || last[k] <= add(t, -(LONG[k] || 7)); }
  function said(k) { if (document.getElementById('mt-root')) return; var m = memory(); m.last = m.last || {}; if (m.last[k] === today()) return; m.last[k] = today(); safe(function () { writeProfilePreference('ryw-said', JSON.stringify(m)); }); }
  /* today's remark: the first thing this coach would notice that is true and hasn't been said this week. It stays all day, unless
     something about today (a check-in, a new best) is more important. */
  function pick() {
    var f = facts(), t = today(), m = memory(), who = style(), last = m.last || {}, ok = FIRST[who].filter(function (k) { return k !== 'sore' && vals(k, f); });
    if (vals('sore', f)) ok[f.trained ? 'push' : 'unshift']('sore'); // before training, what hurts comes first; after it, what they did
    var can = function (k) { return NOW[k] || rested(k, last); }, urgent = ok.filter(function (k) { return /^(best|mile|sore)$/.test(k) && can(k); })[0];
    if (m.d === t && m.w === who && ok.indexOf(m.k) >= 0 && (!urgent || urgent === m.k)) return m.k;
    var fresh = ok.filter(can), k = urgent || fresh[0] || (vals('first', f) ? 'first' : '');
    if (!document.getElementById('mt-root')) safe(function () { last[k || '-'] = t; Object.keys(last).forEach(function (x) { if (last[x] < add(t, -30)) delete last[x]; }); writeProfilePreference('ryw-said', JSON.stringify({ d: t, w: who, k: k, last: last })); });
    return k;
  }

  /* ---------- Today: the greeting with the day's remark, until the day is under way ---------- */
  function open(c) {
    if (off()) return '';
    var f = facts(), k = pick(); if (!k) return '';
    if (f.trained && /^(best|mile)$/.test(k) && !(c.top && c.top.kind === 'work')) return say(k, f);
    if (f.trained || (c.now >= 720 && safe(function () { return (S.meals[today()] || []).length; }, 0))) return '';
    var one = hello() + ' ' + say(k, f), two = k === 'first' ? '' : second(k, f), both = two ? one + ' ' + say(two, f) : one;
    if (both !== one && both.length <= 122) { said(two); return both; }
    return one;
  }
  /* nothing new to say: the day's own sentence, still with their name in the morning */
  function greet(c, s) { if (off() || facts().trained || c.now >= 720) return s; var x = hello() + ' ' + s; return x.length <= 122 ? x : s; }
  /* the next true thing of another kind */
  var KIND = { full: 'w', some: 'w', streak: 'w', missed: 'w', room: 'w', came: 'w', ate: 'p', began: 'l', gain: 'l', up: 'l', best: 'l', protein: 'p', fed: 'p', short: 'b', fresh: 'b', sore: 'b' };
  function second(k, f) { var last = memory().last || {}; return FIRST[style()].filter(function (x) { return x !== k && vals(x, f) && (NOW[x] || rested(x, last)) && (!KIND[x] || KIND[x] !== KIND[k]) && !(LONG[x] && LONG[k]) && !/^(up|sore)$/.test(x); })[0] || ''; }

  /* ---------- the Coach page ---------- */
  var ROWS = [['lift', 'week', 'protein', 'weight'], ['week', 'protein', 'lift', 'weight'], ['body', 'lift', 'week', 'protein'], ['protein', 'weight', 'week', 'lift'], ['week', 'lift', 'protein', 'weight'], ['week', 'lift', 'weight', 'protein'], ['sleep', 'energy', 'body', 'week', 'lift']];
  var ENERGY = ['Drained', 'Low', 'OK', 'Good', 'Great'];
  var TOLD = { gain: 'lift', began: 'lift', full: 'week', some: 'week', protein: 'protein', fed: 'protein', ate: 'protein', weight: 'weight', sore: 'body', short: 'sleep', fresh: 'sleep' }; // 7.61.0 what the message says isn't said again below it
  function rows(said) {
    var gone = {}; said.forEach(function (k) { if (TOLD[k]) gone[TOLD[k]] = 1; });
    var f = facts(), c = f.check, p = f.protein, R = {
      lift: f.gain ? [cap(nice(f.gain.n)), lb(f.gain.a.load) + ' to ' + lb(f.gain.b.load) + ' lb since ' + month(f.gain.a.date)] : null,
      week: f.week ? ['Last week', f.week.done + ' of ' + f.week.plan + ' workouts'] : null,
      protein: p ? ['Protein', style() === 3 ? p.avg + ' g a day. Target ' + p.goal + ' g' : 'On target ' + p.hit + ' of ' + p.n + ' days'] : null,
      weight: f.weight ? ['Weight', f.weight.lb + ' lb ' + (f.weight.down ? 'down' : 'up') + ' since ' + f.weight.since + '. On pace'] : null,
      sleep: c && c.sleep ? ['Sleep', c.sleep + ' hours'] : null, energy: c && c.energy ? ['Energy', ENERGY[c.energy - 1]] : null,
      body: c ? ['Body', c.ache === 'No' ? 'Nothing sore' : c.where.length ? (c.ache === 'Pain' ? 'Pain: ' : 'Sore: ') + words(c.where) : c.ache === 'Pain' ? 'Pain' : 'Sore'] : null
    };
    return ROWS[style()].filter(function (k) { return !gone[k]; }).map(function (k) { return R[k]; }).filter(Boolean).slice(0, 3);
  }
  var CALL = ['Today\u2019s call', 'Your orders', 'Game plan', 'What to do today', 'Today\u2019s focus', 'Let\u2019s do this', 'For today'];
  var DO = {
    hold: ['{l} stays at {w} lb. No hero lifts today. If it hurts, we stop.', 'Keep the {l} at {w} lb. If it hurts, stop.', 'Hold {w} lb on the {l} and keep every rep clean. Stop if it hurts.', 'Keep {w} lb on the {l} today, and stop if the soreness turns into pain.', 'Keep the {l} at {w} lb today. If it hurts, stop and pick another move.', 'Let\u2019s keep the {l} at {w} lb today. If anything hurts, we stop. Deal?', 'Stay at {w} lb on the {l} and breathe through each rep. If it hurts, stop there.'],
    eat: ['The plan has {g} g of protein today. {m} is {b} g of it. Eat it all.', 'Today\u2019s plan: {g} g of protein. {m} is {b} g of that. No skipping.', 'Today\u2019s meals give you {g} g of protein. {m} alone is {b} g.', 'Today\u2019s plan already has {g} g, so you don\u2019t need extra food. {m} is {b} g of that. Don\u2019t skip it.', 'Eat today\u2019s meals as planned and you\u2019ll get {g} g of protein. {m} is the big one: {b} g.', 'Today\u2019s meals already add up to {g} g of protein! {m} gives you {b} g of it.', 'Today\u2019s meals hold {g} g of protein. Let {m} be one you don\u2019t skip: it has {b} g.'],
    up: ['{l}: {n} lb today. Last time you owned {w}.', '{l}: {n} lb today. Log every set.', '{l} at {n} lb today. Same clean reps as at {w}.', 'Try {n} lb on the {l}. Every set at {w} lb hit its reps last time.', 'Try {n} lb on the {l} today, up from {w}. Go back down if your form slips.', 'Try {n} lb on the {l} today! You\u2019re ready!', 'If it feels right, try {n} lb on the {l} today.']
  };
  function call(moment) {
    var f = facts(), st = style(), c = f.check, p = f.protein, put = function (k, v) { return cap(tongue('call', k, DO[k][st]).replace(/\{(\w)\}/g, function (a, x) { return v[x]; })); };
    if (c && c.ache === 'Pain') return pain();
    if (!f.trained && f.today === 'lift') {
      if (c && c.ache === 'Sore' && c.where.length && c.where[0] !== 'all') {
        var h = null; f.names.some(function (n) { if (!uses(n, c.where)) return false; var l = safe(function () { return lasttime555._t.lastSession(n, today()); }, null), W = l ? Math.max.apply(null, l.a.map(function (s) { return +s.load || 0; })) : 0; if (W > 0) h = { l: nice(n), w: lb(W), z: words(c.where) }; return !!h; });
        if (h) return put('hold', h);
      }
    }
    if (p && p.hit / p.n < .5 && f.food.big && f.food.g >= p.goal * .95 && (st === 3 || !vals('up', f))) return put('eat', { g: f.food.g, b: f.food.big.p, m: f.food.big.m });
    if (vals('up', f) && !safe(function () { return coachMethod730.careful(); }, false)) return put('up', { l: nice(f.up.n), n: lb(f.up.next), w: lb(f.up.W) });
    return moment || '';
  }
  function pain() { var w = where(); return 'You reported pain' + (w.length && w[0] !== 'all' ? ' in your ' + words(w) : '') + '. Stop anything that hurts, and see a doctor or physio if it stays.'; }
  /* two remarks for the card: the day's, then the next true one of another kind */
  function saidToo(k) { said(k); }
  function card(moment) {
    if (off()) return null;
    var f = facts(), k = pick(), text = say(k, f), two = second(k, f); if (two && k !== 'first') saidToo(two);
    return { when: ['This morning', 'This afternoon', 'This evening'][part()], hello: hello(), text: [text, two && k !== 'first' ? say(two, f) : ''].filter(Boolean).join(' '), rows: rows([k, two]), head: CALL[style()], call: call(moment) };
  }
  window.coachKnows759 = { facts: facts, next: next, nice: nice, month: month, put: function (k, v) { return cap(tongue('call', k, DO[k][style()]).replace(/\{(\w)\}/g, function (a, x) { return v[x]; })); }, pick: pick, say: say, open: open, greet: greet, card: card, pain: pain, SAY: SAY, DO: DO, FIRST: FIRST, HELLO: HELLO };
})();
