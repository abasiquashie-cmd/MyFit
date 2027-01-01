/* MyFit 7.28.0 - Short workouts that fit the time you chose.
   Under 40 minutes (and the "20-min option"), the full warm-up and stretch took 12-13 minutes and coaches' extra moves
   came on top: 20 minutes could mean 51. Now a short session gets a short warm-up and stretch (the first three moves,
   see movesOf in features.js), and the lifting is cut to the time that's left: extra sets go first, then the last
   small moves, and the main lift stays.
   7.30.0 - Longer ones too. From 40 minutes, coach style, body focus and progress changes each added sets after the time
   had been fitted, so 60 minutes was usually 65 to 80. fitLong() has the last word now. Loads after every plan layer.
   7.48.0 - Someone who always trains under 40 minutes had the same two moves every session (one plan: dead bugs and reverse
   lunges for three weeks, nothing for the upper body). The days take turns now: across a week they cover legs, push, pull
   and core, in the same time. turn() is for full-body days, second() gives a day type that comes twice a week different
   moves, and coreDay() puts one core move in a week of split days. on(d, f) runs f as if it were that date, or weekday
   0-6 of this week (0 = Monday), for lists of other days. The one-off "20-min option" in a week of longer workouts still keeps that day's main lift.
   Workouts people plan themselves have their own day names and never come through here. */
(function () {
  'use strict';
  if (typeof exerciseList !== 'function' || !window.fuller539 || !window.intensity550) return;
  var LIFT = /^(lower|push|pull|posterior|upper|full)$/, inside = false;
  var est = function (l) { return changeover754.est(l); }; // 7.54.0 with the time to change exercises
  function cell(r) { return String(r).split('|'); }
  function sets(r, n) { var p = cell(r); p[1] = n; return p.join('|'); }
  function plain(r) { var p = cell(r); return p.length >= 3 && +p[1] > 0 && !/min/.test(p[2]); }
  /* which part of the body a move is for, so a short day keeps its balance: legs on full-body days, a push and a pull on
     upper-body days */
  var LEGS = /squat|leg|lunge|deadlift|hip thrust|glute|step-up|calf|hamstring|sit-to-stand|sled|good morning|knee extension|wall sit/i,
    PULL = /\brow\b|\b[tyw] raise|lat pull\b|pull-?up|pulldown|chin-up|curl|face pull|rear delt|reverse pec|pull-apart|shrug/i,
    PUSH = /press|push-?up|dip|fly|raise|pushdown|triceps|pec deck/i, NEED = { full: ['legs', 'pull', 'push'], upper: ['push', 'pull'] };
  function part(r) { var n = cell(r)[0]; return /balance|hanging|leg raise|knee raise|plank|crunch|pallof/i.test(n) ? 'core' : LEGS.test(n) ? 'legs' : PULL.test(n) ? 'pull' : PUSH.test(n) ? 'push' : 'other'; }
  /* the main lift, then one move for each part still missing, then the rest: moves are dropped from the end */
  function balance(k, out, long) {
    var need = NEED[k]; if (!need) return out;
    var main = out[0], rest = out.slice(1), got = [part(main)], first = [];
    need.forEach(function (n) {
      if (got.indexOf(n) >= 0) return;
      var i = rest.findIndex(function (r) { return part(r) === n; }), r = i >= 0 ? rest.splice(i, 1)[0] : (long.find(function (x) { return plain(x) && part(x) === n && !/back-off/i.test(x); }));
      if (r) { first.push(i >= 0 ? r : sets(r, 2)); got.push(n); }
    });
    return [main].concat(first, rest);
  }
  /* ---------- 7.48.0 short days take turns ---------- */
  var at = null, TURN = {
    1: [['legs'], ['pull'], ['push']], // 20 minutes with a balance move
    2: [['legs', 'pull'], ['push', 'core'], ['legs', 'push'], ['pull', 'core']],
    3: [['legs', 'pull', 'push'], ['legs', 'push', 'core'], ['legs', 'pull', 'core'], ['legs', 'push', 'pull']],
    4: [['legs', 'pull', 'push', 'core']]
  };
  var CORE = /dead bug|russian twist|bird dog|pallof|carry|hollow|sit-?up|woodchop|side bend|rollout|mountain climber|plank|crunch|hanging|leg raise|knee raise/i;
  function on(i, f) { var was = at; at = i; try { return f(); } finally { at = was; } }
  function always() { var l = safe(function () { return +S.profile.sessionMinutes516; }, 0); return l >= 10 && l < 40; }
  function area(r) { var n = cell(r)[0]; return /balance/i.test(n) ? 'balance' : CORE.test(n) ? 'core' : part(r); }
  function nameOf(r) { return cell(r)[0]; }
  function little(r) { return SMALL.test(nameOf(r)) && !BIG.test(nameOf(r)); }
  /* where this day falls among the week's days of the same kind, and whether it's an even or odd week */
  function spot(k) {
    var w = safe(schedule, []), d = new Date((typeof at === 'string' ? at : safe(function () { return day(); }, '') || today()) + 'T12:00:00'), i = typeof at === 'number' ? at : (d.getDay() + 6) % 7, days = [];
    w.forEach(function (x, j) { if (x === k) days.push(j); });
    var before = days.filter(function (j) { return j < i; }).length, mon = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - (d.getDay() + 6) % 7 - 4) / 7);
    return { n: Math.max(1, days.length), at: days.indexOf(i) >= 0 ? days.indexOf(i) : before % Math.max(1, days.length), week: mon, i: i, sched: w };
  }
  /* for an area the plan has nothing for (some beginner plans have no pulling move): the first one their gear and limits allow */
  var SPARE = {
    legs: ['Leg press', 'Dumbbell goblet squat', 'Chair squat', 'Glute bridge'],
    pull: ['Chest-supported row', 'Lat pulldown', 'Dumbbell row', 'Resistance band row', 'Backpack row', 'Prone lat pull'],
    push: ['Machine chest press', 'Incline dumbbell press', 'Incline push-up', 'Wall push-up']
  };
  function backup(a, reps) {
    var L = safe(function () { return self543._t.LIB; }, []) || [], gear = safe(function () { return trainingEquipment().gear; }, []) || [], lim = safe(function () { return effectiveGymRestrictions(trainingEquipment()); }, []);
    var n = SPARE[a].find(function (x) {
      var row = L.find(function (y) { return y[0] === x; }); if (!row) return false;
      return String(row[2] || '').split('+').every(function (g) { return !g || gear.indexOf(g) >= 0; }) && safe(function () { return gymAllows(x, lim); }, false);
    });
    return n ? n + '|2|' + (reps || '10\u201312') : null;
  }
  /* a core move this person can do: gear, movement limits, and the gentle ones only after a baby */
  function coreMove(pool, used, nth) {
    var lim = safe(function () { return effectiveGymRestrictions(trainingEquipment()); }, []), gear = safe(function () { return trainingEquipment().gear; }, []) || [];
    var soft = safe(function () { return bodyFocus700.postpartum(); }, false) || safe(function () { return coachMethod730.careful(); }, false);
    var LIST = [['Dead bug', '10/side', ''], ['Plank', '30 sec', ''], ['Bird dog', '8/side', ''], ['Pallof press', '10/side', 'bands'], ['Suitcase carry', '30 sec/side', 'dumbbells']];
    if (soft) LIST = LIST.filter(function (x) { return x[0] !== 'Plank'; });
    var rows = soft ? [] : pool.filter(function (r) { return area(r) === 'core'; });
    LIST.forEach(function (x) { if ((!x[2] || gear.indexOf(x[2]) >= 0) && safe(function () { return gymAllows(x[0], lim); }, false) && !rows.some(function (r) { return nameOf(r) === x[0]; })) rows.push(x[0] + '|2|' + x[1]); });
    rows = rows.filter(function (r) { return safe(function () { return gymAllows(nameOf(r), lim); }, true); });
    var free = rows.filter(function (r) { return used.indexOf(nameOf(r)) < 0; });
    return (free.length ? free : rows)[free.length ? 0 : nth % Math.max(1, rows.length)];
  }
  function turn(k, rows, room, more) {
    var w = spot(k), lead = cut(k, rows, room, more).filter(function (r) { return !plain(r); }), pool = [], bal = null, used = [], out = [], long = more(), j, x;
    rows.concat(long).forEach(function (r) { if (!plain(r) || /back-off/i.test(r) || pool.some(function (p) { return nameOf(p) === nameOf(r); })) return; if (area(r) === 'balance') { bal = bal || r; return; } pool.push(r); });
    room -= est(lead);
    ['legs', 'pull', 'push'].forEach(function (a) { if (pool.some(function (r) { return area(r) === a; })) return; var n = pool.find(function (r) { return /^(legs|pull|push)$/.test(area(r)); }), x = backup(a, n && cell(n)[2]); if (x) pool.push(x); });
    var keep = goal() === 'strong', spare = bal ? 3.5 : 0, c = room - spare < 16 ? 2 : room < 27 ? 3 : 4;
    if (bal && c === 2 && est([sets(pool[0] || bal, 2), sets(pool[1] || bal, 2), sets(bal, 2)]) > room + 2) c = 1;
    var pick = function (a, nth) {
      if (a === 'core') return coreMove(pool, used, nth);
      var of = pool.filter(function (r) { return area(r) === a; }), big = of.filter(function (r) { return !little(r); });
      if (keep && of.length) return big[0] || of[0]; // the same lift each time, so its weight can climb
      var fresh = big.filter(function (r) { return used.indexOf(nameOf(r)) < 0; });
      return fresh[0] || big[nth % Math.max(1, big.length)] || of[0];
    };
    /* work through the week's earlier turns too, so this one knows what they used */
    for (var i = 0; i <= w.at; i++) {
      var P = TURN[c], want = P[(i + (w.n === 1 ? w.week : 0)) % P.length].slice();
      if (c === 1 && w.n === 2 && i && w.week % 2) want = ['push'];
      if (c === 2 && w.n === 3 && i === 2 && w.week % 2) want[1] = 'pull';
      if (bal) want = want.map(function (a, q) { return a !== 'core' ? a : want.indexOf('legs') < 0 ? 'legs' : want.indexOf('push') < 0 ? 'push' : 'pull'; });
      out = [];
      want.forEach(function (a) { var r = pick(a, i); if (r && !out.some(function (o) { return nameOf(o) === nameOf(r); })) out.push(r); });
      ['legs', 'pull', 'push'].forEach(function (a) { var r = out.length < c && !out.some(function (o) { return area(o) === a; }) && pick(a, i); if (r) out.push(r); }); // an area with nothing they can do
      out.forEach(function (r) { used.push(nameOf(r)); });
    }
    var top = out.map(function (r) { return Math.max(3, Math.min(4, +cell(r)[1])); });
    out = out.map(function (r) { return sets(r, 2); }); if (bal) { out.push(sets(bal, 2)); top.push(3); }
    /* 7.54.1 half an hour keeps its third move when that is only a minute or so more */
    while (out.length > 2 && est(out) > room + (out.length === 3 && room >= 20 ? 3.4 : 2)) { j = out.length - (bal ? 2 : 1); out.splice(j, 1); top.splice(j, 1); }
    /* the time that's left: another set, the main lift first; when rests are quicker, the others first, as before */
    var order = out.map(function (r, q) { return q; }); if (hard() && !keep) order.push(order.shift());
    for (var s = 3; s <= 4; s++) order.forEach(function (q) { if (top[q] < s) return; x = out.slice(); x[q] = sets(x[q], s); if (est(x) <= room + 1) out = x; });
    return lead.concat(out);
  }
  /* the second day of a kind in a split week (two upper-body days, say): other moves for the same muscles */
  function second(k, out, more) {
    var w = spot(k); if (w.n < 2 || !w.at || goal() === 'strong') return out;
    var pool = more().filter(function (r) { return plain(r) && !/back-off/i.test(r); }), have = out.map(nameOf);
    return out.map(function (r) {
      if (!plain(r) || !/^(legs|push|pull)$/.test(area(r))) return r;
      var o = pool.find(function (p) { return area(p) === area(r) && little(p) === little(r) && have.indexOf(nameOf(p)) < 0; });
      if (!o) return r; have.push(nameOf(o)); return sets(o, cell(r)[1]);
    });
  }
  /* one core move a week for split days, in place of the last small move of the first leg day */
  function coreDay(k, out, more) {
    var w = spot(k), days = w.sched, on_ = ['lower', 'posterior', 'pull', 'push', 'upper'].filter(function (t) { return days.indexOf(t) >= 0; })[0];
    if (days.indexOf('full') >= 0 || k !== on_ || w.at || out.length < 2 || out.some(function (r) { return /^(core|balance)$/.test(area(r)); })) return out;
    var c = coreMove(more(), [], 0); if (!c) return out;
    var l = out.slice(), j = l.length - 1; l[j] = sets(c, Math.min(3, +cell(l[j])[1] || 2)); return l;
  }
  function fit(k, rows, room, more) {
    if (always() && k === 'full') return turn(k, rows, room, more);
    var l = cut(k, rows, room, more);
    return always() ? coreDay(k, second(k, l, more), more) : l;
  }
  function cut(k, rows, room, more) {
    var out = rows.slice(), guard = 0, j, long = more();
    var has = function (r) { return out.some(function (o) { return cell(o)[0] === cell(r)[0]; }); };
    /* back-off sets go first; then a set less where there are more than two, from the last move up; then the main lift
       down to 3; then the last move; the main lift goes to 2 only when nothing else is left */
    if (est(out) > room + 2 || out.length < 3) out = out.filter(function (r, i) { return !i || !/back-off/i.test(r); });
    if (est(out) > room + 2 || out.length < 3) out = balance(k, out, long);
    /* at least three moves to start from, so a day never ends up as one lift */
    long.forEach(function (r) { if (out.length < 3 && !has(r) && plain(r) && !/back-off/i.test(r)) out.push(sets(r, 2)); });
    var m0 = function (n) { if (plain(out[0]) && +cell(out[0])[1] > n) { out[0] = sets(out[0], +cell(out[0])[1] - 1); return true; } return false; };
    while (est(out) > room + 2 && guard++ < 60) {
      for (j = out.length - 1; j > 0; j--) if (plain(out[j]) && +cell(out[j])[1] > 2) break;
      if (j > 0) { out[j] = sets(out[j], +cell(out[j])[1] - 1); continue; }
      if (m0(3)) continue;
      for (j = out.length - 1; j > 0; j--) if (!/balance/i.test(out[j])) break; // balance work (planned at 60+) stays
      if (out.length === 3 && room >= 20) { // 7.54.1 half an hour keeps its third move when that is only a minute or so more
        if (est(out) <= room + 3.4) break;
        var less = plain(out[0]) && +cell(out[0])[1] === 3 ? [sets(out[0], 2)].concat(out.slice(1)) : null;
        if (less && est(less) <= room + 3.4) { out = less; break; }
      }
      if (out.length > 2 && j > 0) { out.splice(j, 1); continue; }
      if (!m0(2)) break;
    }
    while (out.length < 3 && room >= 18 && m0(3)) { /* leave room for a third move */ }
    /* quicker rests help the other lifts, so they get the time, unless the goal is strength */
    if (hard() && goal() !== 'strong') while (m0(room < 18 ? 2 : 3)) { /* next */ }
    /* time left over: a move from the longer version of the same day, or one more set */
    long.forEach(function (r) {
      if (has(r) || !plain(r) || /back-off/i.test(r)) return;
      var x = out.concat([sets(r, 2)]); if (est(x) <= room + 1) out = x;
    });
    for (j = 0; j < out.length; j++) if (plain(out[j]) && +cell(out[j])[1] < 3) { var y = out.slice(); y[j] = sets(y[j], +cell(y[j])[1] + 1); if (est(y) <= room + 1) out = y; }
    return out;
  }
  /* 7.30.0 forty minutes or more: at most 3 minutes over the time chosen. Kept for last or not cut at all: the main lift,
     what a coach is known for (the Athlete's power move, the Drill Sergeant's finisher, the Beast's shrugs), body focus moves, core and balance work, a move the coach just gave an extra set, and the
     only leg, push or pull move of a full or upper-body day. */
  var FINISH = /burpee|thruster|battle rope|wall ball|clean and press|mountain climber|jump squat|sled push/i; // The Drill Sergeant's last move: never dropped
  var ROW = /\brow\b/i, REAR = /face pull|rear delt|pull-apart|t-raise|reverse (fly|pec)/i;
  var POWER = /box jump|swing|clean|snatch|slam|sled|jump squat/i, SMALL = /calf|extension|raise|fly|pec deck|kickback|abduction|adduction|shrug|curl|pushdown|triceps|pull-apart|face pull|rear delt|crossover/i;
  function fitLong(k, rows, room, lim, more) {
    var out = rows.slice(), guard = 0, j, gone = [];
    var name = function (i) { return cell(out[i])[0]; }, n = function (i) { return +cell(out[i])[1]; }, off = function (i) { return /back-off/i.test(name(i)); };
    var main = Math.max(0, out.findIndex(function (r) { return !POWER.test(cell(r)[0]); }));
    var style = safe(function () { return coachMethod730.style(); }, -1);
    var focus = safe(function () { return bodyFocus700.isFocus; }, null) || function () { return false; };
    var heavy = goal() === 'strong' || style === 0 || focus(name(main));
    var extra = function (i) { return safe(function () { var v = S.adapt780 && S.adapt780.vol && S.adapt780.vol[name(i)]; return !!v && v.d > 0; }, false); };
    var stays = function (i) {
      if (i <= main || !plain(out[i]) || part(out[i]) === 'core' || /carry|walk|dead bug|bird dog|woodchop|pallof|breathing|heel slide|pelvic/i.test(name(i)) || focus(name(i)) ) return true;
      if (lim >= 50 && ((style === 1 && i === out.length - 1 && FINISH.test(name(i))) || (style === 0 && k === 'pull' && /shrug/i.test(name(i))))) return true;
      /* the last move for something the day is named for (biceps on Back & biceps, calves on Quads & calves), and a row and rear shoulders on back day */
      if (safe(function () { return liftplan690.need(k).map(function (q) { return q[0]; }).concat(k === 'pull' ? [REAR, ROW] : []).some(function (q) { return q.test(name(i)) && out.filter(function (r) { return q.test(cell(r)[0]); }).length < 2; }); }, false)) return true;
      var p = part(out[i]); return (NEED[k] || []).indexOf(p) >= 0 && out.filter(function (r) { return part(r) === p; }).length < 2;
    };
    var cut = function (to, ok) { // one set less from the move with the most sets, the later one first
      var b = -1; for (j = out.length - 1; j > main; j--) if (plain(out[j]) && n(j) > to && ok(j) && (b < 0 || n(j) > n(b))) b = j;
      if (b < 0) return false; out[b] = sets(out[b], n(b) - 1); return true;
    };
    var top = function (to) { if (!plain(out[main]) || n(main) <= to) return false; out[main] = sets(out[main], n(main) - 1); return true; };
    var drop = function (least) { // the last small move, or the last move of any kind
      if (out.length <= least) return false; var b = -1;
      for (j = out.length - 1; j > main; j--) if (!stays(j) && !off(j) && !extra(j)) { if (SMALL.test(name(j))) { b = j; break; } if (b < 0) b = j; }
      if (b < 0) return false; gone.push([out.splice(b, 1)[0], b]); return true;
    };
    /* a day is at least three lifts, and a full or upper-body day has each of its parts, like the shorter sessions */
    var lifts = function () { return out.filter(function (r) { return !/back-off/i.test(r) && part(r) !== 'core'; }); }, has = function (p) { return out.some(function (r) { return part(r) === p; }); };
    var miss = (NEED[k] || []).filter(function (p) { return !has(p); });
    if (miss.length || lifts().length < 3) {
      var long = more().filter(function (r) { return plain(r) && !/back-off/i.test(r) && !out.some(function (o) { return cell(o)[0] === cell(r)[0]; }); });
      miss.forEach(function (p) {
        var r = long.find(function (x) { return part(x) === p; }); if (!r) return;
        for (j = out.length - 1; j > main; j--) if (!stays(j) && !extra(j)) break;
        if (j > main && lifts().length >= 3) out.splice(j, 1, sets(r, Math.min(3, +cell(r)[1]))); else out.push(sets(r, 2));
      });
      long.forEach(function (r) { if (lifts().length < 3 && part(r) !== 'core' && !out.some(function (o) { return cell(o)[0] === cell(r)[0]; })) out.push(sets(r, 2)); });
    }
    /* back day needs a row as well as pull-ups: it takes the place of the back-off sets */
    if (k === 'pull' && !out.some(function (r) { return ROW.test(cell(r)[0]); })) {
      var row = more().find(function (r) { return plain(r) && ROW.test(cell(r)[0]); }), bo = out.findIndex(function (r) { return /back-off/i.test(r); });
      if (row) { if (bo >= 0) out.splice(bo, 1, sets(row, 3)); else out.splice(main + 1, 0, sets(row, 3)); }
    }
    /* a lighter week stays lighter: about a fifth less lifting than the time allows */
    if (safe(function () { return coachMethod730.lighter(style); }, false)) room = room * 0.8;
    var free = function (j) { return !off(j) && !focus(name(j)) && !extra(j); };
    /* everything left is a focus area: the last one whose part of the body is covered by another move waits for the next day,
       so the others keep their sets */
    var spare = function () {
      for (j = out.length - 1; j > main; j--) if (out.length > 5 && focus(name(j)) && !off(j) && out.filter(function (r) { return part(r) === part(out[j]); }).length > 1) { out.splice(j, 1); return true; }
      return false;
    };
    /* 7.54.0 two or three core moves and carries in one day: each needs its own setting up, so the last one waits */
    var trunk = function (j) { return plain(out[j]) && (part(out[j]) === 'core' || /carry|dead bug|bird dog|woodchop|pallof/i.test(name(j))) && !/balance/i.test(name(j)) && !focus(name(j)); };
    var core = function () {
      var c = out.map(function (r, i) { return i; }).filter(function (i) { return i > main && trunk(i); }); if (out.length < 4 || c.length < 2) return false;
      out.splice(c[c.length - 1], 1); return true;
    };
    while (est(out) > room + 3 && guard++ < 80) {
      if (cut(3, free) || cut(3, off) || drop(7) || cut(2, function (j) { return free(j) && SMALL.test(name(j)); }) ||
        (!heavy && top(4)) || cut(2, off) || drop(lim < 50 ? 4 : 5) || cut(2, free) || top(heavy ? 4 : 3) || drop(4) || cut(3, function () { return true; }) || drop(3) || spare() || core() || cut(2, function () { return true; }) || top(3)) continue;
      if (main > 0 && plain(out[0]) && n(0) > 2) { out[0] = sets(out[0], n(0) - 1); continue; }
      if (top(2)) continue; // 7.54.1 nothing else is left, and the time chosen counts
      break;
    }
    /* taking out a whole move can leave a few minutes: they go back to the lifts that lost a set */
    if (out.length < rows.length) for (j = main; j < out.length; j++) {
      var was = rows.find(function (r) { return cell(r)[0] === name(j); });
      if (plain(out[j]) && n(j) < 3 && n(j) < +cell(was)[1]) { var y = out.slice(); y[j] = sets(y[j], n(j) + 1); if (est(y) <= room + 2) out = y; }
    }
    /* 7.54.1 still more than 6 minutes short: the last move that went comes back, with 2 sets */
    if (est(out) < room - 6) gone.reverse().some(function (g) { var y = out.slice(); y.splice(Math.min(g[1], y.length), 0, sets(g[0], Math.min(2, +cell(g[0])[1]))); if (est(y) > room + 3) return false; out = y; return true; });
    return out;
  }
  var base0 = exerciseList, building = false;
  /* the plan before the last fit; The Beast's shorter rests only count afterwards, so they never change which moves he picks */
  function base() { var was = building; building = true; try { return base0.apply(this, arguments); } finally { building = was; } }
  /* the 75-minute version of the same day, to pick moves from */
  function longer(k) {
    var p = S.profile, was = p.sessionMinutes516, b = S.busy522; p.sessionMinutes516 = 75; S.busy522 = {};
    try { return base(k) || []; } catch (e) { return []; } finally { if (was === undefined) delete p.sessionMinutes516; else p.sessionMinutes516 = was; if (b === undefined) delete S.busy522; else S.busy522 = b; }
  }
  window.exerciseList = exerciseList = function (k) {
    var rows = base.apply(this, arguments);
    if (!inside && LIFT.test(k) && Array.isArray(rows) && rows.length > 1) {
      var L = safe(function () { return +fuller539.limit(); }, 0);
      if (L >= 40) return safe(function () { return fitLong(k, rows, L - fuller539.extras(k, true), L, function () { return longer(k); }); }, rows);
    }
    if (inside || !LIFT.test(k) || !Array.isArray(rows) || rows.length < 1) return rows;
    var lim = fuller539.limit(); if (!(lim >= 10 && lim < 40)) return rows;
    inside = true;
    try {
      return fit(k, rows, Math.max(8, lim - fuller539.extras(k, true)), function () { return longer(k); });
    } catch (e) { return rows; } finally { inside = false; }
  };

  /* ---------- 7.29.0 harder short sessions, only when it's safe ----------
     For people with a year or more of training: the lifts after the main one get shorter rests, so more sets fit, and the
     coach asks for a little more effort (livequick.js, same limits as always). The main lift keeps its full rest. Never for
     anyone who needs care (65+, health answers, pregnant, after a baby), with movement limits, after a poor check-in, in a
     lighter week, with the Zen Coach, or who hasn't trained in the last two weeks. */
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function ago(n) { var d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() - n); return dateKey(d); }
  function mins() { return safe(function () { return +fuller539.limit(); }, 0); }
  function short() { var l = mins(); return l >= 10 && l < 40; }
  function trainedLately() {
    var from = ago(14), now = today();
    return Object.keys(S.work || {}).some(function (k) { var d = k.slice(0, 10); return d >= from && d < now && +(S.work[k] || {}).sets > 0; });
  }
  function hard() {
    return short() && safe(function () {
      var M = coachMethod730, lv = intensity550._t.lvl(), st = M.style(), rec = recoveryAdvice(S.recovery && S.recovery[today()]);
      return (lv === 'exp' || lv === 'adv') && !M.gentle() && !M.careful() && !M.lighter(st) && st !== 6 && !(+S.profile.age < 18) &&
        (rec === 'normal' || rec === 'baseline') && !effectiveGymRestrictions(trainingEquipment()).length && trainedLately();
    }, false);
  }
  var BIG = /barbell|squat|deadlift|bench press|overhead press|pull-up|chin-up|hip thrust|leg press|lunge/i;
  /* minutes a set takes with its rest, and the rest in seconds; null = as usual */
  function quick(name, i) {
    if (i > 0 && hard()) return BIG.test(name) ? { min: 2.25, rest: 90 } : { min: 1.7, rest: 60 };
    return i > 0 && SMALL.test(name) && !BIG.test(name) && dense() ? { min: 1.7, rest: 60 } : null;
  }
  /* 7.30.0 The Beast is the high-volume coach: within the time chosen, his extra sets come from the 60-second rests the
     Workout tab already gives for small moves. Same safety list as above. */
  function dense() {
    return !building && mins() >= 40 && goal() !== 'strong' && safe(function () {
      var M = coachMethod730, rec = recoveryAdvice(S.recovery && S.recovery[today()]);
      return M.style() === 0 && !M.gentle() && !M.careful() && !M.lighter(0) && !(+S.profile.age < 18) && (rec === 'normal' || rec === 'baseline');
    }, false);
  }
  if (typeof entrySave === 'function') {
    var save0 = entrySave;
    window.entrySave = entrySave = function () {
      var name = entryExercise, was = restUntil, out = save0.apply(this, arguments);
      safe(function () {
        if (entryMode !== 'live' || restUntil === was || !(restUntil > Date.now()) || changeover754.on()) return;
        var i = livePlan().findIndex(function (r) { return r[0] === name; }), q = quick(name, i);
        if (q) restUntil = Math.min(restUntil, Date.now() + q.rest * 1000);
      });
      return out;
    };
  }

  /* ---------- 7.29.0 what a short session means for the goal ---------- */
  var GOAL = {
    muscle: 'It\u2019s enough to keep the muscle you have. Building more will be slower, because growth depends on how many hard sets you do each week.',
    strong: 'Each workout starts with a main lift, so you keep your strength. Getting stronger will be slower with fewer heavy sets.',
    fat: 'You\u2019ll burn less in the workout, so your food plan does more of the work. Keep lifting: it protects your muscle while you lose fat.',
    recomp: 'Fat loss can stay on track if you follow your food plan. Adding muscle will be slower with fewer sets.',
    endure: 'Your stamina will build more slowly. Keep your cardio days full length if you can.',
    heart: 'It still counts for your health. Add walks to reach about 150 active minutes a week.',
    age: 'It still counts for your health. Add walks to reach about 150 active minutes a week.',
    flex: 'Your stretch is shorter too. A few minutes of stretching on other days helps.',
    pain: 'Short and regular is fine for this goal. Take your time instead of rushing to fit more in.',
    sport: 'Speed and power will build more slowly with less practice.'
  };
  function goal() { var t = S.train537 || {}; return GOAL[t.main] ? t.main : GOAL[(t.goals || [])[0]] ? t.goals[0] : 'heart'; }
  function count(l) { return l.reduce(function (n, r) { return n + (plain(r) ? +cell(r)[1] : 0); }, 0); }
  /* run f as if today were a normal day, or the session length were n */
  function as(n, f) {
    var p = S.profile, was = p.sessionMinutes516, b = S.busy522; S.busy522 = {}; if (n) p.sessionMinutes516 = n;
    try { return f(); } finally { if (was === undefined) delete p.sessionMinutes516; else p.sessionMinutes516 = was; if (b === undefined) delete S.busy522; else S.busy522 = b; }
  }
  function days() { return safe(function () { return schedule().filter(function (k) { return LIFT.test(k); }); }, []); }
  function week() { return safe(schedule, []).reduce(function (n, k, i) { return n + (LIFT.test(k) ? on(i, function () { return count(exerciseList(k)); }) : 0); }, 0); }
  /* what a week of short days covers, in words: said only when it's true */
  function covers() {
    var got = {}; safe(schedule, []).forEach(function (k, i) { if (LIFT.test(k)) on(i, function () { exerciseList(k).forEach(function (r) { if (plain(r)) got[area(r)] = 1; }); }); });
    var w = ['legs', 'push', 'pull', 'core', 'balance'].filter(function (a) { return got[a]; });
    return w.length > 2 && days().length > 1 ? 'Your days take turns, so each week covers ' + w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] + '.' : '';
  }
  var NTH = { 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh' };
  function shorts() { var n = 0; for (var i = 1; i < 7; i++) if ((S.busy522 || {})[ago(i)]) n++; return n; } // the six days before today
  function effort(one) {
    return hard() ? 'To make up some of it, rests are shorter after your main lift (60 to 90 seconds), so more sets fit, and your coach asks for a little more effort.'
      : 'Keep your usual effort and rests' + (one ? ' today' : '') + '. Rushing won\u2019t make up for it.';
  }
  function show(title, lines, a, b) {
    sheet517('<div class="sh543 sd729"><h2>' + title + '</h2>' + lines.filter(Boolean).map(function (x) { return '<p>' + x + '</p>'; }).join('') +
      '<button class="b543" onclick="' + a[1] + '">' + a[0] + '</button><button class="b543 alt" onclick="' + b[1] + '">' + b[0] + '</button></div>');
  }
  function go() { safe(function () { closeSheet517(); }); if (!busy522.on()) busy522(true); dashboardStart(); }
  function full() { safe(function () { closeSheet517(); }); if (busy522.on()) busy522(false); dashboardStart(); }
  /* today only: from the 20-min option (ask = true), or the line on the Workout tab */
  function today1(ask) {
    var k = workout(), on = busy522.on(), was = as(0, function () { return { n: count(exerciseList(k)), m: fuller539.minutes(k) }; });
    var nth = shorts() + 1, lines, b = S.busy522, now; S.busy522 = {}; S.busy522[today()] = true;
    try {
      now = { n: count(exerciseList(k)), m: fuller539.minutes(k) };
      lines = ['About <b>' + now.n + ' sets</b> in ' + now.m + ' minutes, instead of ' + was.n + ' in ' + was.m + '.', GOAL[goal()],
        nth >= 3 ? 'This is your ' + NTH[nth] + ' short workout in a week, so a full one next time would help.' : 'One short workout won\u2019t set you back.', effort(true)];
    } finally { if (b === undefined) delete S.busy522; else S.busy522 = b; }
    show('A 20-minute workout', lines, [ask || !on ? 'Do the 20-minute workout' : 'Keep it short', ask ? 'shortday728.go()' : 'closeSheet517()'], ['Do the full ' + was.m + ' minutes', 'shortday728.full()']);
  }
  /* every session: after saving a length under 40 minutes */
  function every() {
    var l = +S.profile.sessionMinutes516, now, lines, was = as(45, week);
    lines = as(0, function () {
      now = week();
      return [now < was ? 'About <b>' + now + ' sets a week</b>, instead of ' + was + ' with 45 minutes.' : '', covers(), GOAL[goal()], days().length < 5 ? 'If time is tight, one more short day a week helps make up for it.' : '', effort(false)];
    });
    show(l + '-minute workouts', lines, ['Keep ' + l + ' minutes', 'closeSheet517()'], ['Use 45 minutes', 'closeSheet517();setSessionMinutes516(45)']);
  }
  function mine(k) { return !LIFT.test(k); } // days people planned themselves aren't cut, so there's nothing to warn about
  function start() {
    var k = workout(), usual = +S.profile.sessionMinutes516 || 0, seen = S.short729 && S.short729.seen;
    if (mine(k) || (usual && usual <= 20) || (seen && shorts() !== 2)) return go();
    S.short729 = { seen: 1 }; save();
    try { today1(true); } catch (e) { go(); }
  }
  function line(k) {
    if (!short() || mine(k)) return '';
    return '<button type="button" class="sd729-line" onclick="shortday728.why()">' + (hard() ? 'Short workout, quicker rests.' : 'Short workout.') + ' What it means for your goal \u203a</button>';
  }
  function why() { if (busy522.on()) today1(false); else every(); }
  if (typeof setSessionMinutes516 === 'function') {
    var set0 = setSessionMinutes516;
    window.setSessionMinutes516 = setSessionMinutes516 = function (v) {
      var out = set0.apply(this, arguments), n = Math.round(+v);
      if (n >= 10 && n < 40 && +S.profile.sessionMinutes516 === n && days().length) safe(every);
      return out;
    };
  }
  /* setup: a line under "Session duration" while it's under 40 */
  function note(label) {
    var i = label.querySelector('input'); if (!i || label.querySelector('.sd729-note')) return;
    var s = document.createElement('small'); s.className = 'sd729-note'; s.setAttribute('role', 'status'); label.append(s);
    var f = function () { var n = +i.value; s.textContent = n >= 10 && n < 40 ? 'Under 40 minutes, your coach plans fewer sets, so muscle and strength build more slowly. You can change this any time.' : ''; };
    i.addEventListener('input', f); f();
  }
  var css = document.createElement('style');
  css.textContent = '.sd729 p{font-size:17px;line-height:1.45;margin:0 0 12px}.sd729 .b543{width:100%;margin-top:8px}' +
    '#app .sd729-line{display:block;width:100%;min-height:44px;margin-top:10px;padding:8px 0 0;background:none;border:0;text-align:left;color:var(--k-a5ef91,#a5ef91);font:600 15px/1.35 system-ui}' +
    '.sd729-note{display:block;margin-top:6px;color:var(--k-ffd58a,#ffd58a);font-size:15px;line-height:1.35}.sd729-note:empty{display:none}';
  document.head.appendChild(css);
  window.shortday728 = { on: on, at: function () { return at; }, turns: function () { return always() && days().length > 1; }, area: area, fitLong: fitLong, small60: function () { return hard() || dense(); }, fit: fit, part: part, quick: quick, hard: hard, start: start, go: go, full: full, why: why, line: line, note: note };
})();
