/* MyFit 7.25.0 Live workout with quick taps.
   - Tap the reps you did and the set is logged: no typing, and the rest timer starts.
   - Weight has - and +; "All sets done" logs what's left of the exercise; the next exercise opens by itself.
   - The coach sets an effort to aim for on each set, from their method, today's check-in, the last session and
     how the sets before it went. How it really felt is kept apart: a set is saved with `aim` (what the coach
     asked for) and `effort`. Without an answer to "How did that feel?" the effort is worked out from the reps
     and marked `auto`; the progression rules treat an `auto` set that met its aim exactly as they treated the
     old default, so a demanding coach never holds the weights back by asking for hard sets.
   Uses the app's own boxes (#entryLoad, #entryReps, #entryEffort) and entrySave/entryCommit. Load last. */
(function () {
  'use strict';
  if (window.liveQuick725 || typeof entrySave !== 'function' || typeof entryCommit !== 'function') return;
  var app = document.getElementById('app'); if (!app) return;
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function live() { return safe(function () { return entryMode === 'live'; }, false); }
  function key(n) { return today() + '|' + n; }
  function sets(n) { return safe(function () { return S.setDetails[key(n)] || []; }, []); }
  function row(n) { return safe(function () { return livePlan().find(function (r) { return r[0] === n; }); }, null) || null; }
  function planned(n) { var r = row(n); return r ? Number(r[1]) || 0 : 0; }
  function range(n) { return safe(function () { var r = row(n); return r && lasttime555._t.range(r[2]); }, null) || { lo: 8, hi: 12 }; }
  function coached() { return safe(function () { return coachLevel630.level() !== 'own'; }, true); }
  function coach() { return safe(function () { return first522(); }, '') || 'Your coach'; }
  function step(n, w) { return Math.min(5, safe(function () { return inc594(n, w); }, 5)); }
  function num(id) { var x = $(id); return x && x.value.trim() !== '' ? Number(x.value) : null; }
  function rd(n) { return Math.round(n * 10) / 10; }
  function wt(w) { return w ? rd(w) + ' lb' : 'Bodyweight'; }
  /* 7.37.0 box jumps go by height (boxjump.js): the weight box holds inches, and a saved set has `height` */
  function isBox(name) { return !!(window.boxJump737 && boxJump737.is(name)); }
  /* and movemeasure.js: on an assisted machine the weight box holds the help, on a sled the reps box holds metres */
  function isHelp(name) { return measure737.kind(name) === 'help'; }
  function isSled(name) { return measure737.kind(name) === 'sled'; }
  function amt(s) { return +s.height || (s.assist != null ? -s.assist : 0) || +s.load || 0; } // more is harder, so help counts down
  function show(s) { return measure737.line(s); }
  /* moves people do with nothing but their body: they start at bodyweight, and + still adds a vest or a plate.
     Lunges and calf raises are left out, because many people hold dumbbells for those. */
  /* 7.53.1 also the ones that only need a bar, a bench or a wheel: pull-ups, dips, hanging leg raises */
  var OWN = /^(weighted )?((neutral|wide|close|narrow)-grip )?(pull|chin|push|sit)[- ]?ups?$|^(weighted )?((parallel|bench|chest|triceps?)( bar)? )?dips?$|^(hanging|toes-to-bar|decline (push|sit)-up|nordic|copenhagen|reverse hyper|inverted row|back extension|ab wheel|stir the pot)/i;
  function body(name) { var g = gear(name); return g === '-' ? !/lunge|calf/i.test(name) : OWN.test(plainName(name)); }

  /* ---------- the coach's effort for a set ---------- */
  var BASE = [8, 8, 8, 7, 8, 7, 6];
  /* Spotter, for free weights only: recommended on every heavy set, and required from this effort up. The set can't be logged until the
     box is checked, once per set; without one, the coach keeps that exercise a step below. */
  var SPOT = 9, spotted = false, alone = '', wantAll = false;
  /* 7.26.0 what the exercise is loaded with, from the library ("Hamstring curl" and typed-in names go by name) */
  function plainName(name) { return String(name).replace(/\s*(\u00b7\s*)?back-off.*$/i, ''); } // "Pull-up back-off sets" is a pull-up
  function gear(name) {
    var n = plainName(name), x = safe(function () { return self543._t.LIB.find(function (y) { return y[0].toLowerCase() === n.toLowerCase(); }); }, null);
    return x ? x[2] || '-' : '';
  }
  /* a 45 lb bar with plates on both sides */
  var BAR = 45, PLATES = [[45, '1 plate'], [25, '25'], [10, '10'], [5, '5'], [2.5, '2.5']];
  function bar(name) {
    var g = gear(name); if (/svend|plank/i.test(name)) return false;
    return g ? /(^|\+)(barbell|trapbar)(\+|$)/.test(g) : !/dumbbell|kettlebell|machine|smith|ez[- ]?bar|cable|band/i.test(name) && /barbell|trap bar|bench press|dead ?lift|(back|front|zercher) squat/i.test(name);
  }
  /* can't be done with no weight at all, so 0 is never "bodyweight" */
  function needsWeight(name) {
    if (isBox(name)) return true; // a height
    if (bar(name)) return true;
    var g = gear(name); if (!g || /svend/i.test(name)) return !!g || /machine|cable|dumbbell|barbell|leg (press|extension|curl)|hamstring curl/i.test(name) && !/lunge|squat|step/i.test(name);
    if (/plank|inverted row|back extension|assisted|lunge|squat|step-up|single-leg|turkish/i.test(name)) return /smith|hack|leg press/i.test(name);
    return /barbell|ezbar|trapbar|dumbbells|kettlebell|legPress|legExtension|legCurl|cable|chestFly|pulldown|machines|smith|landmine/.test(g);
  }
  /* free weights by the exercise library's own equipment; an exercise the person typed in goes by its name */
  function free(name) {
    var n = plainName(name), x = safe(function () { return self543._t.LIB.find(function (y) { return y[0].toLowerCase() === n.toLowerCase(); }); }, null);
    if (x) return /(^|\+)(barbell|dumbbells|kettlebell|ezbar|trapbar)(\+|$)/.test(x[2] || '');
    if (/machine|smith|cable|band|landmine|leg press|hack|body ?weight|wall|jump/i.test(n)) return false;
    return /barbell|dumbbell|kettlebell|\b(db|kb|bb)\b|ez[- ]?bar|trap bar|free weight|squat|dead ?lift|bench press|(overhead|military|shoulder|push) press|clean|snatch|skull/i.test(n);
  }
  function heavy(name, e) { var w = num('entryLoad'), r = range(name); return free(name) && !(w === 0) && (e >= SPOT - 1 || (w > 0 && !!row(name) && r.hi <= 6)); }
  /* the effort the next set is for: what the person typed, else what the coach asks */
  function going(name, i) { var a = aim(name, i); return mine ? num('entryEffort') || 0 : a ? a.n : num('entryEffort') || 0; }
  function needSpot(name, all) {
    if (!free(name) || num('entryLoad') === 0) return false;
    var c = sets(name).length, n = all ? Math.max(1, planned(name) - c) : 1;
    for (var i = 0; i < n; i++) if ((i ? (aim(name, c + i) || { n: 0 }).n : going(name, c)) >= SPOT) return true;
    return false;
  }
  function spotOk(all) {
    if (spotted || !needSpot(entryExercise, all)) return true;
    wantAll = !!all; paint();
    var m = app.querySelector('.lq-msg'); if (m) m.textContent = 'Check the spotter box to log ' + (all ? 'these sets.' : 'this set.');
    var b = app.querySelector('.lq-spot input'); if (b) { b.focus(); safe(function () { b.closest('.lq-spot').scrollIntoView({ block: 'nearest' }); }); }
    return false;
  }
  function felt(s) { return !s || !s.aim ? 0 : s.effort > s.aim ? 1 : !s.auto && s.effort < s.aim ? -1 : 0; }
  /* the most each coach's method asks for (never 10: nobody is sent to failure; 9 only on the last set) */
  var MOST = [9, 9, 8, 8, 9, 8, 7];
  /* a push, in the coach's own words */
  var PUSH = {
    last: ['Last set. This is where you grow. Hold your form.', 'Last set. Finish it properly.', 'Last set. Beat last week.', 'Last set. This is the one that counts most.', 'Last set. One more rep if your form holds.', 'Last set, you can do this! One more rep if your form holds.', 'Last set. If it feels good, try one more rep.'],
    more: ['You\u2019ve got more than that.', 'You were holding back.', 'You had more in you.', 'That set left room to grow.', 'You had more in you.', 'You\u2019re stronger than you think!', 'There is a little more there.'],
    same: ['Same numbers twice. Time to beat them.', 'No coasting. Beat last time by one rep.', 'Two sessions level. Win this one by a rep.', 'Your numbers are flat. Add one rep today.', 'You\u2019ve matched this twice. Let\u2019s get one more rep.', 'You\u2019ve got this down! Try one more rep today.', 'You are steady here. When you\u2019re ready, try one more rep.']
  };
  function top(a) { return a.reduce(function (m, s) { return !m || amt(s) > amt(m) || (amt(s) === amt(m) && +s.reps > +m.reps) ? s : m; }, null); }
  /* the same best set two sessions running, and neither was hard */
  function level(name, prev) {
    var b = safe(function () { return lasttime555._t.lastSession(name, prev.date); }, null); if (!b) return false;
    var x = top(prev.a), y = top(b.a);
    return !!x && !!y && amt(x) === amt(y) && +x.reps === +y.reps && !prev.a.concat(b.a).some(hard);
  }
  function hard(s) { return felt(s) > 0 || (!s.aim && s.effort >= 9); }
  function aim(name, i) {
    if (!coached()) return null;
    var M = window.coachMethod730, st = safe(function () { return M.style(); }, 4), gentle = safe(function () { return M.gentle(); }, true), careful = safe(function () { return M.careful(); }, true);
    var n = planned(name), last = n > 1 && i >= n - 1, a = BASE[st] || 8, cap = Math.min(MOST[st] || 8, gentle || !last ? 8 : 9), why = '', push = false;
    if (last && st === 0) a = 9;
    if (last && st === 3) a = 8;
    var prev = safe(function () { return lasttime555._t.lastSession(name, today()); }, null), now = sets(name), p = now[i - 1];
    var rec = safe(function () { return recoveryAdvice(S.recovery && S.recovery[today()]); }, 'baseline');
    var easyWeek = safe(function () { return M.lighter(st); }, false), rough = !!prev && prev.a.some(hard);
    /* pushing is for days when nothing says to hold back */
    var room = !careful && !easyWeek && prev && !rough && (rec === 'normal' || rec === 'baseline') && !now.some(hard);
    if (isBox(name)) return jumpAim(name, i, prev, rec, room, easyWeek, a, p);
    if (isSled(name)) return sledAim(name, i, prev, rec, room, easyWeek, a, p);
    var H = isHelp(name), t = H && prev && !i && safe(function () { return lasttime555._t.target(name, prev, range(name), rec); }, null);
    if (!prev) { a = Math.min(a, 7); why = / back-off sets$/i.test(name) || (H && safe(function () { return liftplan690.aid(name); }, 0)) ? i ? '' : 'Lighter sets now, so make every rep a clean one.' : body(name) ? 'New to you, so make every rep a clean one.' : H ? 'New to you, so start with plenty of help.' : i ? '' : 'New to you, so start light.'; }
    else if (rough) { a = Math.min(a, 8) - 1; why = 'Last time was tough, so cleaner reps today.'; }
    else if (room && prev.a.filter(function (s) { return felt(s) < 0; }).length * 2 > prev.a.length) { a += 1; why = 'Last time felt easy, so push a little more.'; push = true; }
    else if (room && level(name, prev)) { a += 1; if (!i) { why = PUSH.same[st]; push = true; } }
    /* 7.62.0 why the weight went up, in plain words, on the first set */
    if (!i && room && !H) { var u = safe(function () { return lasttime555._t.target(name, prev, range(name), rec); }, null); if (u && u.kind === 'up' && u.inc > 0) { why = 'Up ' + rd(u.inc) + ' lb: you hit every rep last time.'; push = true; } }
    /* 7.29.0 a short session, and nothing says to hold back: make the sets count */
    if (room && !push && safe(function () { return shortday728.hard(); }, false)) { a += 1; why = why || 'Short session, so make each set count.'; }
    if (easyWeek) { a = Math.min(a, 6); why = 'This is your lighter week.'; }
    if (p && felt(p) > 0) {
      a -= 1; push = false; why = 'That last set was hard.' + (p.assist != null ? ' Add ' + measure737.step(name, p.assist) + ' lb of help if you need it.' : p.load > 0 ? ' Drop ' + step(name, p.load) + ' lb if you need to.' : '');
    } else if (p && felt(p) < 0 && room) {
      push = true; why = PUSH.more[st] + (p.assist > 0 ? ' Take ' + Math.min(p.assist, measure737.step(name, p.assist)) + ' lb of help off if your form was good.' : p.load > 0 ? ' Add ' + step(name, p.load) + ' lb if your form was good.' : ' Go for a couple more reps.');
    } else if (p && last && room && !gentle) {
      if (st === 4 || st === 5) a += 1;
      push = true; why = PUSH.last[st];
    }
    if (rec === 'light') { a -= 1; push = false; why = 'Your check-in says go a bit lighter today.'; }
    if (rec === 'stop' || rec === 'recover') { a = 5; push = false; why = 'Your check-in says take it easy today.'; }
    if (t) { why = t.why; push = t.kind === 'up' && !!room; } // less help reads backwards at first, so the reason comes first
    a = Math.max(5, Math.min(cap, a));
    if (a >= SPOT && alone === name) { a = SPOT - 1; push = false; why = 'No spotter, so leave the extra rep.'; }
    return { n: a, why: why, push: push };
  }
  /* Jumps are for power, so nobody is pushed to tired ones: the effort stays at 7 or less, there is no last-set
     push, and moving up means a higher box (the same rule that fills in the height, in features.js). */
  function jumpAim(name, i, prev, rec, room, easyWeek, a, p) {
    var B = boxJump737, why = '', push = false, t = prev && safe(function () { return lasttime555._t.target(name, prev, range(name), rec); }, null); a = Math.min(a, 7);
    if (!prev) why = 'New to you, so start low and land softly.';
    else if (!i && t) { why = t.why; push = t.kind === 'up' && room; }
    if (p && felt(p) > 0) { a -= 1; push = false; why = 'That last set was hard.' + (B.down(amt(p)) ? ' Drop to the ' + B.down(amt(p)) + ' in box if you need to.' : ' Take a longer rest.'); }
    else if (p && felt(p) < 0 && room && B.up(amt(p))) { push = true; why = 'That looked easy. Try the ' + B.up(amt(p)) + ' in box if you landed softly.'; }
    if (easyWeek) a = Math.min(a, 6);
    if (rec === 'light') { a -= 1; push = false; }
    if (rec === 'stop' || rec === 'recover') { a = 5; push = false; }
    if (!why) why = 'Land softly, then step back down.';
    return { n: Math.max(5, a), why: why, push: push };
  }
  /* A sled is hard work without lowering anything, so there are no "reps left" to count: what matters is that the
     person keeps moving. No last-set push; moving up means more weight over the same distance. */
  function sledAim(name, i, prev, rec, room, easyWeek, a, p) {
    var why = '', push = false, d = range(name).hi, st = measure737.step(name, 0), t = prev && !i && safe(function () { return lasttime555._t.target(name, prev, range(name), rec); }, null); a = Math.min(a, 8);
    if (!prev) { a = Math.min(a, 7); why = 'New to you, so start light.'; }
    else if (t) { why = t.why; push = t.kind === 'up' && !!room; }
    if (p && felt(p) > 0) { a -= 1; push = false; why = 'That last set was hard.' + (p.load > 0 ? ' Take ' + Math.min(p.load, st) + ' lb off if you need to.' : ' Take a longer rest.'); }
    else if (p && felt(p) < 0 && room) { push = true; why = 'That looked easy. Add ' + st + ' lb if you covered all ' + d + ' m.'; }
    if (easyWeek) a = Math.min(a, 6);
    if (rec === 'light') { a -= 1; push = false; }
    if (rec === 'stop' || rec === 'recover') { a = 5; push = false; }
    if (!why) why = 'Stay low, with short, quick steps.';
    return { n: Math.max(5, a), why: why, push: push };
  }
  function keep(name, a) { return isSled(name) ? a.n <= 6 ? 'Walk it, and breathe easily.' : a.n === 7 ? 'Hard work, but you never have to stop.' : 'Very hard by the last few metres.' : 'Stop with ' + left(a.n) + '.'; }
  /* warm-ups get an effort too: always easy, rising with the weight, and easier for beginners, anyone who
     needs care, the Zen Coach and tired days */
  var WARM = ['Wake the muscle up, don\u2019t tire it out.', 'Clean reps. Warm-ups count too.', 'Move the last one with speed and control.', 'Stay far from failure. This is only preparation.', 'Smooth and easy. Save your energy for the heavier sets.', 'Nice and easy. You\u2019re getting ready for a great set!', 'Slow and steady. Breathe.'];
  function warm(w, W) {
    if (!coached() || !(W > 0)) return null;
    var M = window.coachMethod730, st = safe(function () { return M.style(); }, 4), r = w / W, a = r < 0.45 ? 2 : r < 0.65 ? 3 : r < 0.78 ? 4 : 5;
    var rec = safe(function () { return recoveryAdvice(S.recovery && S.recovery[today()]); }, 'baseline'), tired = rec !== 'normal' && rec !== 'baseline';
    if (st === 6 || tired || safe(function () { return M.gentle(); }, true)) a -= 1;
    return { n: Math.max(2, a), say: tired ? 'Take your time today. Add another light set if you need it.' : WARM[st] || WARM[4], who: coach() };
  }
  function left(a) { var r = 10 - a; return r <= 1 ? '1 rep left' : r + ' reps left'; }
  /* no answer about how it felt: read it from the reps against what was asked */
  function guess(a, reps, ask, lo, far) {
    var d = ask ? far ? Math.round((reps - ask) / 5) : reps - ask : 0, e = a; // on a sled, 5 m counts like a rep
    if (d <= -3) e = a + 2; else if (d === -2) e = a + 1; else if (d >= 3) e = a - 2; else if (d === 2) e = a - 1;
    if (reps < lo && ask) e = Math.max(e, 9);
    return Math.max(1, Math.min(10, e));
  }

  /* ---------- saving ---------- */
  var meta = null, lastLog = null, mine = false, other = false, hold = false, holdT = 0, moving = 0;
  var commit0 = entryCommit;
  window.entryCommit = entryCommit = function (date, name, list) {
    if (meta && live()) list.forEach(function (s) { Object.assign(s, meta); });
    return commit0.apply(this, arguments);
  };
  var save0 = entrySave;
  window.entrySave = entrySave = function () {
    if (!live() || !entryExercise) return save0.apply(this, arguments);
    if (num('entryLoad') === 0 && needsWeight(entryExercise)) { ready(); return; }
    if (!spotOk(false)) return;
    var name = entryExercise, before = sets(name).length, a = aim(name, before), box = $('entryEffort'), reps = num('entryReps');
    if (a && box) {
      if (!mine) box.value = reps == null ? a.n : guess(a.n, reps, asked(name), range(name).lo, isSled(name));
      meta = mine ? { aim: a.n } : { aim: a.n, auto: 1 };
    }
    if (needSpot(name, false)) { meta = meta || {}; meta.spotter = 1; }
    var out;
    try { out = save0.apply(this, arguments); } finally { meta = null; }
    if (sets(name).length > before) done(name, before);
    return out;
  };
  function done(name, before) {
    mine = other = spotted = wantAll = false; openSet = -1; moreFor = ''; lastLog = { name: name, date: today() }; hold = true; clearTimeout(holdT); holdT = setTimeout(function () { hold = false; }, 700);
    var n = planned(name), c = sets(name).length; changeover754.mark();
    if (n && before < n && c >= n) { changeover754.start(name); advance(name); } // 7.54.0 time to wipe down and move
    paint();
  }
  function nextUp(name) { return safe(function () { return livePlan().find(function (r) { return r[0] !== name && loggedSetCount(S, key(r[0])) < Number(r[1]); }); }, null); }
  /* a moment to see the last set land (and any new best), then on to the next exercise */
  function advance(name) {
    clearTimeout(moving);
    if (!nextUp(name)) { moving = 0; return; }
    moving = setTimeout(function () {
      moving = 0;
      if (!live() || entryExercise !== name || sets(name).length < planned(name)) return;
      var nx = nextUp(name); if (!nx) return;
      var pr = app.querySelector('.pr560'); if (lastLog && pr) lastLog.best = pr.firstChild && pr.textContent.replace(/(Heaviest|Highest|Least help|Furthest|Most reps).*$/, '').replace(/^\s*🏆\s*/, '').trim();
      entryExercise = nx[0]; entryNotice = '\u2713 ' + name + ' done. Next: ' + nx[0]; render();
    }, 1500);
  }
  function over(name) { var n = planned(name); return !!n && sets(name).length >= n && !nextUp(name); }
  function asked(name) { var c = app.querySelector('#entryPanel .lq-chips'); return c && c.dataset.name === name ? +c.dataset.ask || 0 : 0; }
  function ready() {
    var w = num('entryLoad');
    var must = needsWeight(entryExercise);
    if (w != null && (must ? w > 0 : w >= 0)) return true;
    var m = app.querySelector('.lq-msg'), J = isBox(entryExercise); if (m) m.textContent = J ? 'Pick your box height first.' : isHelp(entryExercise) ? 'Add the weight set on the machine first. Use 0 for no help.' : isSled(entryExercise) ? 'Add the weight on the sled first. Use 0 for an empty sled.' : must ? 'Add your weight first.' + (bar(entryExercise) ? ' The bar alone is ' + BAR + ' lb.' : '') : 'Add your weight first. Use 0 for bodyweight.';
    var i = $('entryLoad'); if (i && !J) i.focus();
    return false;
  }
  function tapReps(r) {
    if (moving || hold || !ready()) return; // a double tap is one set
    $('entryReps').value = r; entrySave();
  }
  function all() {
    if (over(entryExercise)) return finishLiveWorkout();
    var c0 = count(entryExercise), n0 = planned(entryExercise), nx = n0 && c0 >= n0 && nextUp(entryExercise);
    if (nx) { clearTimeout(moving); moving = 0; return chooseLiveExercise(nx[0]); }
    if (n0 && c0 >= n0 && timed(entryExercise)) return finishLiveWorkout();
    if (moving || hold || !ready()) return;
    var name = entryExercise, c = sets(name).length, n = planned(name) - c, r = asked(name), w = num('entryLoad'), list = [];
    if (!(n > 0) || !r || !spotOk(true)) return;
    for (var i = 0; i < n; i++) { var a = aim(name, c + i), s = { load: w, reps: r, effort: a ? a.n : 7 }; if (a) { s.aim = a.n; s.auto = 1; } if (s.effort >= SPOT && spotted) s.spotter = 1; list.push(s); }
    if (!list.every(setDetailValid) || !entryCommit(today(), name, list, false)) return alert('Not saved. Check the weight and your phone\u2019s storage.');
    restUntil = 0; entryNotice = '\u2713 Saved to workout history'; render(); done(name, c);
  }
  function feel(v) {
    if (!lastLog) return;
    var l = sets(lastLog.name), s = l[l.length - 1]; if (!s || !s.aim) return;
    s.effort = Math.max(1, Math.min(10, s.aim + (v > 0 ? 1 : v < 0 ? -2 : 0))); delete s.auto; s.felt = v;
    save(); paint();
  }
  /* 7.62.0 after a hard or an easy set: the weight for the next one, one tap away. Missing the goal by 3 reps or more drops about a tenth.
     Gone once the weight is changed, and never on boxes, sleds or help, which have their own words. */
  function suggest(name, l, a, g) {
    var s = l[l.length - 1]; if (!s || !(s.load > 0) || measure737.kind(name) || num('entryLoad') !== +s.load) return null;
    var B = bar(name), st = B ? 5 : step(name, s.load), f = felt(s), to = s.load;
    if (f > 0) to = Math.max(B ? BAR : st, s.load - (s.reps <= g.lo - 3 ? Math.max(st, Math.round(s.load * .1 / st) * st) : st));
    else if (f < 0 && a.push) to = s.load + st;
    return rd(to) !== rd(s.load) && to > 0 ? rd(to) : null;
  }
  /* already lighter than the last set: say that, not "drop 5 lb" */
  function eased(name, why) {
    var l = sets(name), s = l[l.length - 1], n = num('entryLoad');
    return s && n > 0 && n < +s.load ? why.replace(/ Drop [\d.]+ lb if .*$/, ' You\u2019re ' + rd(s.load - n) + ' lb lighter now.') : why;
  }
  function longer() { if (!resting() || changeover754.on()) return; restUntil += 30000; restAll += 30000; safe(updateEntryRest); clock(); }
  /* the big clock: what is left, and how far along the rest is. After the app was closed the length comes from the coach's rest */
  var restEnd = 0, restAll = 0;
  function clock() {
    var c = app.querySelector('#entryPanel .lq-clock'); if (!c) return; var y = resting() && !changeover754.on(); if (c.hidden === y) c.hidden = !y; if (!y) return;
    var ms = restUntil - Date.now(), s = Math.max(0, Math.ceil(ms / 1000)), t = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), b = c.querySelector('b');
    if (restEnd !== restUntil) { if (!restEnd || restUntil - restEnd !== 30000) restAll = Math.max(ms, safe(function () { return 1000 * coachrules61.rest(row(entryExercise) || []); }, 0) || 0); restEnd = restUntil; }
    if (b.textContent !== t) b.textContent = t; c.querySelector('i').style.width = Math.max(0, Math.min(100, 100 * ms / (restAll || ms))) + '%';
  }
  /* the newest set goes with one tap; older ones still ask first (the app's own Remove) */
  function undo(name) {
    var k = key(name), l = sets(name); if (!l.length || !adoptDetail(k)) return;
    var keep = l.slice(), cut = l.pop(); syncDetail(k);
    if (!save()) { S.setDetails[k] = keep; syncDetail(k); return alert('Not removed. Check your phone\u2019s storage.'); }
    clearTimeout(moving); moving = 0; lastLog = null; hold = false;
    entryExercise = name; entryNotice = 'Set removed: ' + show(measure737.read(name, [cut])[0]); restUntil = 0; render();
  }

  /* ---------- the screen ---------- */
  function el(tag, cls, html) { var x = document.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; }
  function btn(cls, label, fn, aria) { var b = el('button', cls, E(label)); b.type = 'button'; if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', fn); return b; }
  function bump(d) {
    var i = $('entryLoad'); if (!i) return;
    var w = Number(i.value) || 0, s = step(entryExercise, w), must = needsWeight(entryExercise), v = Math.max(0, w + d * s);
    if (measure737.kind(entryExercise) && !isBox(entryExercise)) v = Math.max(0, w + d * (isHelp(entryExercise) ? 5 : 10));
    else if (isBox(entryExercise)) v = w ? Math.min(boxJump737.MAX, Math.max(boxJump737.MIN, w + d * 2)) : boxJump737.BOXES[0];
    else if (bar(entryExercise)) { s = 5; v = !w || (d < 0 && w >= BAR && w - s < BAR) ? BAR : Math.max(s, w + d * s); }
    else if (must) v = Math.max(s, v);
    setLoad(v);
  }
  function setLoad(v) {
    var i = $('entryLoad'); if (!i) return;
    i.value = rd(v); i.dispatchEvent(new Event('input', { bubbles: true }));
  }
  /* ---------- 7.49.0 the screen ----------
     A workout takes over the whole screen, with no header and no tab bar. From the top: Leave, which exercise, Finish; the move;
     the sets; what the coach asks for; the weight; the reps as big buttons. Everything else is one tap away under More, which is
     where anything another layer adds to the panel goes too. */
  var moreFor = '', openSet = -1;
  function plan() { return safe(function () { return livePlan(); }, null) || []; }
  function count(n) { return safe(function () { return loggedSetCount(S, key(n)); }, 0) || 0; }
  function timed(n) { var r = row(n); return !!r && /\b(?:sec|min)\b/.test(r[2] || ''); }
  function lastTime(n) { return safe(function () { return lasttime555._t.lastSession(n, today()); }, null); }
  /* dumbbells you hold one of in each hand, by the library's equipment as well as the name (7.53.1: hammer curls, lunges) */
  function hands(n) { return (/dumbbell|\bdbs?\b/i.test(n) || /dumbbells/.test(gear(n))) && !/goblet|single|one[- ]arm|pullover|suitcase|concentration|calf|triceps? extension/i.test(n); }
  /* what the number in the weight box means; the form for past workouts says the same (7.54.0) */
  function weightWord(n) { return body(n) ? 'Added weight (lb)' : hands(n) ? 'Weight in each hand (lb)' : bar(n) ? 'Total with the bar (lb)' : 'Weight (lb)'; }
  function firstLine(n) { return n && n.firstChild ? String(n.firstChild.textContent).trim() : ''; }
  function frame(p, box) {
    p.dataset.lqf = '1'; p.classList.add('lq', 'lqf');
    var heading = p.querySelector('.live-exercise-heading'), photo = heading && heading.nextElementSibling, swap = p.querySelector('[aria-controls="liveSwapPanel"]'), row2 = box.querySelector('.wo-row2') || el('div', 'wo-row2');
    var how = [].find.call(p.children, function (k) { return k.tagName === 'DETAILS' && /^How to do it/.test(k.textContent.trim()); });
    var topBar = el('div', 'lq-top'), hero = el('div', 'lq-hero'), foot = el('div', 'lq-bar'), more = el('div', 'lq-more'), shade = el('div', 'lq-shade');
    topBar.append(btn('lq-leave', 'Leave', leave, 'Leave the workout. Your sets are saved.'), btn('lq-at', '', function () { setMore(true); }), btn('lq-fin', 'Finish', finish, 'Finish workout'));
    if (heading) hero.append(heading); if (photo && photo.classList.contains('visual-movement-photo')) hero.append(photo);
    var old = box.querySelector('.wo-demo'); if (old) old.remove();
    if (how) { how.classList.add('lq-how'); hero.append(btn('lq-demo', '', function () { setMore(true, true); }, 'How to do it, and the demo')); }
    p.prepend(topBar, hero, el('div', 'lq-sets'), el('p', 'lq-key'), changeover754.card(paint));
    if (!swap && entryExercise) { swap = btn('alt', 'Swap', function () { midSwap762.open(); }); swap.setAttribute('aria-controls', 'liveSwapPanel'); }
    if (swap) { swap.textContent = 'Swap'; swap.setAttribute('aria-label', 'Swap exercise'); }
    var skip = row2.querySelector('button[onclick^="restUntil"]'); if (skip) { skip.textContent = 'Skip'; skip.classList.add('lq-skip'); skip.setAttribute('aria-label', 'Skip rest timer'); skip.hidden = true; }
    foot.append(btn('lq-all', '', all)); if (swap) foot.append(swap); foot.append(row2, btn('alt lq-morebtn', 'More', function () { setMore(!moreFor); }));
    more.setAttribute('role', 'dialog'); more.setAttribute('aria-label', 'More for this workout'); more.hidden = shade.hidden = true;
    var mh = el('div', 'lq-mh', '<h2></h2>'); mh.append(btn('alt lq-x', '\u00d7', function () { setMore(false); }, 'Close')); more.append(mh, el('div', 'lq-list'));
    shade.addEventListener('click', function () { setMore(false); });
    more.addEventListener('click', function (e) { if (e.target.closest('.gf695-btn, [onclick^="finishLiveWorkout"]')) setMore(false); }, true);
    more.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMore(false); });
    if (how) more.append(how);
    more.append(changeover754.setting(paint), warmstep754.setting(paint));
    var mu = p.querySelector('.mu591-live'); if (mu) row2.after(mu);
    var nx = box.querySelector('.wo-next'); if (nx) nx.remove(); // the list of exercises shows what's next
    p.append(foot, shade, more);
    if (moreFor && moreFor === entryExercise) setMore(true);
  }
  function setMore(on, demo) {
    var p = $('entryPanel'), m = p && p.querySelector('.lq-more'); if (!m) return;
    var was = !m.hidden; moreFor = on ? entryExercise || '-' : ''; m.hidden = p.querySelector('.lq-shade').hidden = !on;
    p.querySelector('.lq-morebtn').setAttribute('aria-expanded', !!on);
    if (on) { var d = m.querySelector('.lq-how'); if (d && demo) d.open = true; m.scrollTop = 0; if (d && demo) m.scrollTop = d.offsetTop - 70; m.querySelector('.lq-x').focus({ preventScroll: true }); }
    else if (was) p.querySelector('.lq-morebtn').focus({ preventScroll: true });
  }
  function leave() { moreFor = ''; clearTimeout(moving); moving = 0; entryMode = ''; tab = 'Home'; render(); window.scrollTo(0, 0); }
  /* Finish is at the top of the screen now, so it asks while there are sets left */
  function finish() {
    var l = plan(), n = 0, c = 0; l.forEach(function (r) { n += Number(r[1]) || 0; c += Math.min(Number(r[1]) || 0, count(r[0])); });
    if (!n || c >= n) return finishLiveWorkout();
    sheet517('<div class="wn-sheet"><h2>' + (c ? 'Finish now?' : 'Nothing logged yet') + '</h2><p>' + (c ? 'You\u2019ve done ' + c + ' of ' + n + ' sets. What you\u2019ve logged is saved either way.' : 'You can leave and come back to it any time today.') + '</p><div class="wn-two">' +
      (c ? '<button onclick="closeSheet517();finishLiveWorkout()">Finish workout</button>' : '<button onclick="closeSheet517();liveQuick725.leave()">Leave for now</button>') + '<button class="alt" onclick="closeSheet517()">Keep going</button></div>' + (c ? '' : '<div class="wn-links"><button onclick="closeSheet517();finishLiveWorkout()"><span>Finish anyway</span>\u203a</button></div>') + '</div>');
  }
  /* what other layers put in the panel belongs under More; what's for this set stays on the screen */
  function sweep(p, box) {
    var more = p.querySelector('.lq-more'), stay = !entryExercise;
    [].slice.call(p.children).forEach(function (k) {
      if (k.matches('.lq-top,.lq-hero,.lq-sets,.lq-key,.lq-move,#liveSwapPanel,.wo-live,.lq-bar,.lq-shade,.lq-more') || k.tagName === 'H2') return;
      if (k.id === 'tm551' || k.matches('[onclick^="logTimedRound"]') || (stay && /^(DETAILS|P)$/.test(k.tagName))) { if (k.parentNode !== box) box.append(k); if (stay && k.querySelector && k.querySelector('#liveWorkoutType')) k.open = true; return; }
      if (k.getAttribute('role') === 'status') { k.classList.add('lq-sr'); box.append(k); return; }
      if (/exercises complete$/.test(k.textContent.trim())) k.classList.add('lq-sr'); // the list above says the same
      if (/^chooseLiveExercise/.test(k.getAttribute('onclick') || '')) { k.classList.add('wo-hide'); }
      more.append(k);
    });
    var pic = p.querySelector(':scope > .visual-movement-photo'), hero = p.querySelector('.lq-hero'); if (pic) hero.append(pic);
    p.querySelector('.lq-hero').classList.toggle('bare', !hero.querySelector('.visual-movement-photo'));
    var b = p.querySelector('.box560'), slot = more.querySelector('.lq-last'); if (b && slot && b.parentNode !== slot) slot.append(b);
  }
  function short(s) { return measure737.line(s).replace(/ lb of help| lb/, '').replace('Bodyweight', 'BW').replace('No help', '0').replace('Empty sled', '0').replace(' in box', '\u2033'); }
  /* not while a weight is being typed: the box would vanish under the person's finger */
  function wstep(name) { return name && (document.activeElement !== $('entryLoad') || $('entryPanel').classList.contains('lq-wup')) && !sets(name).length && $('entryLoad') ? warmstep754.now(name, num('entryLoad'), num('entryReps')) : null; }
  function tops(p) {
    var name = entryExercise, l = plan(), i = l.findIndex(function (r) { return r[0] === name; }), T = timed(name), n = planned(name), c = T ? count(name) : sets(name).length, h = '', k = Math.max(n, c + (n ? 0 : 1)), word = T ? 'Round' : 'Set', wide = k > 3, W = T ? null : wstep(name), wd = !T && !c && !W && warmstep754.done(name).length;
    var at = p.querySelector('.lq-at'); html(at, !name ? '' : E(i >= 0 ? 'Exercise ' + (i + 1) + ' of ' + l.length : 'Extra exercise') + ' <i aria-hidden="true">\u2304</i>'); at.setAttribute('aria-label', name ? at.textContent.replace('\u2304', '').trim() + '. See all exercises' : 'See all exercises');
    var pv = T ? [] : safe(function () { return lastTime(name).a; }, null) || [], was = function (j) { return pv[j] ? '<small>' + E(short(pv[j]).replace(' \u00d7 ', '\u00d7')) + '</small>' : pv.length ? '<small>\u2013</small>' : ''; };
    if (W || wd) h = '<span class="wu ' + (W ? 'now" aria-current="step">' : 'done">\u2713 ') + 'Warm-up</span>'; // 7.54.0
    if (name) for (var j = 0; j < k; j++) {
      var s = T ? null : sets(name)[j];
      h += j < c ? T || !s || (lastLog && lastLog.name === name && j === c - 1) ? '<span class="done">' + (s ? E(wide ? short(s) : show(s)) : '\u2713 ' + word + ' ' + (j + 1)) + was(j) + '</span>' : '<button type="button" class="done' + (openSet === j ? ' open' : '') + '" data-set="' + j + '" aria-expanded="' + (openSet === j) + '" aria-label="Set ' + (j + 1) + ': ' + E(show(s)) + '. Remove it">' + E(wide ? short(s) : show(s)) + was(j) + '</button>'
        : '<span' + (j === c && !W ? ' class="now" aria-current="step"' : '') + '>' + (wide && (T || W || wd) ? '<span class="lq-sr">' + word + ' </span>' : word + ' ') + (j + 1) + was(j) + '</span>';
    }
    var sb = p.querySelector('.lq-sets'); html(sb, h); sb.style.setProperty('--n', Math.min(k, 6) || 1); sb.classList.toggle('many', wide); sb.classList.toggle('wu', !!(W || wd)); sb.hidden = !name; sb.classList.toggle('was', !!pv.length);
    var ky = p.querySelector('.lq-key'), pd = pv.length && lastTime(name); html(ky, pd ? 'Small numbers: last time' + (pd.date ? ', ' + safe(function () { return new Date(pd.date + 'T12:00:00').toLocaleDateString('en-CA', dayDiff518(today(), pd.date) < 7 ? { weekday: 'long' } : { month: 'short', day: 'numeric' }); }, '') : '') : ''); ky.hidden = !pd || c > 0;
    p.querySelectorAll('.lq-lines .line').forEach(function (x, j) { x.classList.toggle('show', j === openSet); });
    html(p.querySelector('.lq-mh h2'), E(safe(function () { return names[entryWorkout || workout()]; }, '') || 'Workout'));
    var ex = safe(function () { return liveExtras(); }, []).filter(function (x) { return !l.some(function (r) { return r[0] === x; }); });
    html(p.querySelector('.lq-list'), l.concat(ex.map(function (x) { return [x, '', '']; })).map(function (r) {
      var d = count(r[0]), m = Number(r[1]) || 0, w = /\b(?:sec|min)\b/.test(r[2] || '') ? 'round' : 'set';
      return '<button type="button" data-x="' + E(r[0]) + '"' + (r[0] === name ? ' class="on" aria-current="true"' : '') + '><b>' + E(r[0]) + '</b><small>' + (m && d >= m ? '\u2713 done' : (m ? d + ' of ' + m : d) + ' ' + w + ((m || d) === 1 ? '' : 's')) + '</small></button>';
    }).join(''));
  }
  /* the wide button at the bottom: log the sets that are left, go on, or finish */
  function wide(p, text, small, main, aria) { var b = p.querySelector('.lq-all'); b.hidden = !text; b.classList.toggle('go', !!main); html(b, E(text) + (small ? '<small>' + E(small.replace(' of help', ' help')) + '</small>' : '')); if (aria) b.setAttribute('aria-label', aria); else b.removeAttribute('aria-label'); }
  function onward(p, name, full) { var nx = nextUp(name); wide(p, !full ? '' : nx ? 'Next: ' + nx[0] : 'Finish workout', '', true); }
  function build(p, box) {
    p.dataset.lq = '1';
    var head = box.querySelector('.wo-sethead'), pair = box.querySelector('.wo-pair'), log = box.querySelector('.wo-log'), rest = $('entryRest'), eff = box.querySelector('.wo-effort'), more = p.querySelector('.lq-more'), name = entryExercise;
    var L = $('entryLoad').closest('label'), R = $('entryReps').closest('label'), li = $('entryLoad'), prev = lastTime(name);
    var say = el('div', 'lq-coach'), spot = el('div', 'lq-spot'), step1 = el('div', 'lq-wstep'); step1.hidden = true;
    var warm = el('details', 'lq-warm', '<summary>Warm-up sets</summary>');
    var wu = p.querySelector('.wu687'); if (wu) warm.append(wu);
    pair.classList.add('lq-weight');
    if (needsWeight(name)) { if (li.value === '0') li.value = ''; li.placeholder = isBox(name) ? 'Pick one' : 'Enter'; }
    var word = [].find.call(L.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); });
    if (measure737.kind(name)) { if (word) word.textContent = isSled(name) ? 'Sled weight (lb)' : measure737.label(name); if (isHelp(name)) li.placeholder = '0 = no help'; if (isSled(name)) li.placeholder = '0 = empty'; }
    else { if (word) word.textContent = weightWord(name); if (body(name) && li.value === '') li.value = '0'; }
    /* 7.53.1 back-off sets open at their own target, not at a beginner's starting weight */
    var off = / back-off sets$/i.test(name) && !sets(name).length && document.activeElement !== li && safe(function () { return liftplan690.backoff(name); }, null); if (off) li.value = off.load;
    /* easier sets after your own pull-ups: a little help, not the half your weight a beginner starts with */
    var aid0 = isHelp(name) && !prev && li.value === '' && safe(function () { return liftplan690.aid(name); }, 0); if (aid0) { li.value = aid0; p.dataset.light = aid0; }
    /* a new lift opens at a light starting weight instead of an empty box */
    if (li.value === '' && !prev && needsWeight(name) && !measure737.kind(name)) { var sw = safe(function () { return progress745.startWeight(name); }, null); if (sw && sw.w > 0) { li.value = sw.w; p.dataset.light = sw.w; } }
    L.insertBefore(el('small', 'lq-was'), li);
    var rack = null;
    if (bar(name)) {
      rack = el('div', 'lq-rack', '<span>Add to each side</span>');
      var pr = el('div', 'lq-plates'); rack.append(pr);
      pr.append(btn('alt', 'Bar', function () { setLoad(BAR); }, 'Empty bar, 45 pounds'));
      PLATES.forEach(function (x) { pr.append(btn('alt', x[1], function () { setLoad(Math.min(2000, Math.max(BAR, num('entryLoad') || 0) + 2 * x[0])); }, 'Add ' + x[0] + ' pounds to each side')); });
    }
    if (isBox(name)) {
      rack = el('div', 'lq-boxes');
      boxJump737.BOXES.forEach(function (h) { var b = btn('alt', h + ' in', function () { setLoad(h); }, 'Box height ' + h + ' inches'); b.dataset.h = h; rack.append(b); });
    }
    var tall = isBox(name), aid = isHelp(name); pair.prepend(btn('alt lq-step', '\u2212', function () { bump(-1); }, tall ? 'Lower box' : aid ? 'Less help' : 'Less weight')); pair.append(btn('alt lq-step', '+', function () { bump(1); }, tall ? 'Higher box' : aid ? 'More help' : 'More weight'));
    p.classList.toggle('racked', !!rack);
    if (bar(name)) { var fold = btn('alt lq-pl', 'Plates', function () { var o = p.classList.toggle('plates'); fold.setAttribute('aria-expanded', o); safe(fit); }); fold.setAttribute('aria-expanded', 'false'); fold.setAttribute('aria-label', 'Show the plates to add'); rack.append(fold); }
    var ask = el('p', 'lq-ask'), chips = el('div', 'lq-chips'), msg = el('p', 'lq-msg'), tip = el('p', 'lq-tip', 'Your rest timer starts by itself.'); msg.setAttribute('role', 'status');
    var own = el('div', 'lq-own'); own.append(R, log);
    var lines = el('div', 'lq-lines'); box.querySelectorAll('.line').forEach(function (x) { var b = x.querySelector('button'); if (b) b.textContent = 'Undo'; lines.append(x); });
    var newest = lines.lastElementChild && lines.lastElementChild.querySelector('button'); if (newest) { newest.removeAttribute('onclick'); newest.onclick = null; newest.dataset.undo = name; }
    var after = el('div', 'lq-after'), skip = p.querySelector('.lq-skip'); after.append(rest); var ck = el('div', 'lq-clock', '<b aria-hidden="true"></b><button type="button" class="alt" data-more30="1" aria-label="Rest 30 seconds longer">+30 s</button><u><i></i></u>'); ck.hidden = true; after.append(ck); if (skip) after.append(skip); after.append(el('div', 'lq-feel'));
    var slot = el('div', 'lq-last'), b560 = p.querySelector('.box560'); if (b560) slot.append(b560);
    if (head) head.remove();
    box.prepend(lines, after, el('div', 'lq-felt'), step1, say, spot, warm, pair, ask, own, chips, msg, tip); if (rack) ask.before(rack);
    var list = more.querySelector('.lq-how') || more.querySelector('.lq-list'); list.after(slot, eff);
    $('entryEffort').addEventListener('input', function () { mine = true; spotted = false; paint(); });
    $('entryReps').addEventListener('input', paint); li.addEventListener('input', paint); li.addEventListener('blur', function () { setTimeout(paint, 0); });
  }
  function resting() { return safe(function () { return restUntil; }, 0) > Date.now(); }
  function tick() {
    var move = changeover754.on(), k = app.querySelector('.lq-skip'), y = resting() && !move; if (k && k.hidden === y) k.hidden = !y; clock();
    if (move !== !!(app.querySelector('.lq-move:not([hidden])'))) paint(); else moveCard();
  }
  /* the card closing moves the reps up, so a tap in that moment doesn't count */
  function moveCard() { if (changeover754.draw(app.querySelector('.lq-move'))) { hold = true; clearTimeout(holdT); holdT = setTimeout(function () { hold = false; }, 700); } }
  function face() { return (safe(function () { return avatarArt(activeCoach(), avatarChoice(coachPrefs(), activeCoach())); }, '').match(/src="([^"]+)"/) || [])[1] || ''; }
  function html(node, h) { if (node && node.__h !== h) { node.innerHTML = h; node.__h = h; } }
  function paint() { drawIt(); if (document.body.classList.contains('lq-live')) safe(fit); }
  function drawIt() {
    var p = $('entryPanel'), box = p && live() && p.querySelector('.wo-live');
    if (!box || $('entryCount')) return;
    if (!p.dataset.lqf) frame(p, box);
    var rep = $('entryLoad') && $('entryReps') && p.querySelector('.wo-pair');
    if (rep && !p.dataset.lq) build(p, box);
    sweep(p, box); tops(p); moveCard();
    if (!rep) return onward(p, entryExercise, !!entryExercise && planned(entryExercise) > 0 && count(entryExercise) >= planned(entryExercise));
    var name = entryExercise, l = sets(name), c = l.length, n = planned(name), g = range(name), a = aim(name, c), chips = p.querySelector('.lq-chips');
    var full = n && c >= n;
    /* the reps to ask for: the target the app filled in, else the middle of the range */
    if (!other || !chips.dataset.ask) {
      var v = num('entryReps'); chips.dataset.ask = v > 0 ? v : Math.round((g.lo + g.hi) / 2);
    }
    chips.dataset.name = name;
    var q = +chips.dataset.ask, from = g.hi - g.lo >= 4 ? Math.min(Math.max(q - 2, g.lo), g.hi - 4) : g.lo - Math.floor((4 - (g.hi - g.lo)) / 2);
    from = Math.max(1, Math.min(q, Math.max(from, q - 4)));
    var h = '', sledge = isSled(name); if (!sledge) for (var i = from; i < from + 5; i++) h += '<button type="button" class="' + (i === q ? 'on' : 'alt') + '" data-r="' + i + '" aria-label="Log ' + i + ' reps">' + i + '</button>';
    else { var far = measure737.FAR.slice(); if (far.indexOf(q) < 0) { var nr = far.reduce(function (m, x) { return Math.abs(x - q) < Math.abs(m - q) ? x : m; }); far[far.indexOf(nr)] = q; } far.forEach(function (x) { h += '<button type="button" class="' + (x === q ? 'on' : 'alt') + '" data-r="' + x + '" aria-label="Log ' + x + ' metres">' + x + ' m</button>'; }); }
    chips.classList.toggle('far', sledge);
    html(chips, h + '<button type="button" class="alt lq-other" aria-expanded="' + other + '">Other</button>');
    p.classList.toggle('lq-typing', other);
    html(p.querySelector('.lq-ask'), full ? (n > 1 ? 'All ' + n + ' sets done' : 'Set done') + ' <small>Did an extra one? Tap ' + (sledge ? 'how far.' : 'your reps.') + '</small>' : (sledge ? 'Tap how far you went' : 'Tap the reps you did') + ' <small>goal ' + (sledge ? g.hi + ' m' : (g.lo === g.hi ? g.hi : g.lo + '\u2013' + g.hi) + (g.side ? ' each side' : '')) + '</small>');
    var to = a && !full ? suggest(name, l, a, g) : null;
    html(p.querySelector('.lq-coach'), a && !full ? (face() ? '<img src="' + E(face()) + '" alt="' + E(coach()) + '">' : '') + '<p><b>' + keep(name, a) + '</b>' + (a.why ? ' <span class="why">' + E(to ? a.why.replace(/ (Drop|Add) [\d.]+ lb if .*$/, '') : eased(name, a.why)) + '</span>' : '') + '</p>' + (to ? '<button type="button" class="lq-use" data-use="' + to + '">Use ' + to + ' lb</button>' : '') + '<small>Effort <b>' + a.n + '</b></small>' : '');
    p.querySelector('.lq-coach').classList.toggle('can', !!to);
    p.querySelector('.lq-coach').classList.toggle('push', !!(a && a.push && !full));
    /* 7.54.0 the warm-up sets come first, one at a time */
    var W = wstep(name), wc = p.querySelector('.lq-wstep'), wa = W && warmstep754.effort(name, W); wc.hidden = !W; p.classList.toggle('lq-wup', !!W); if (!W) p.classList.remove('lq-wchange');
    if (W) { html(wc, warmstep754.html(name, W, n)); wc.querySelector('[data-wu="weight"]').setAttribute('aria-expanded', p.classList.contains('lq-wchange')); html(p.querySelector('.lq-coach'), wa ? (face() ? '<img src="' + E(face()) + '" alt="' + E(coach()) + '">' : '') + '<p>' + E(wa.say) + '</p><small>Effort <b>' + wa.n + '</b></small>' : ''); p.querySelector('.lq-coach').classList.remove('push'); }
    /* 7.47.0 the box is required again at effort 9 and up (7.45.0 had made it a tip); below that a heavy set gets the tip */
    var must = !full || mine ? needSpot(name, false) || (wantAll && needSpot(name, true)) : false, sp = p.querySelector('.lq-spot');
    html(sp, must ? '<label><input type="checkbox"> <span>I have a spotter for ' + (wantAll ? 'these sets' : 'this set') + ' <small>required at effort ' + SPOT + ' and up</small></span></label><button type="button" class="alt lq-alone">No spotter? Stay at effort ' + (SPOT - 1) + '</button>'
      : !full && heavy(name, going(name, c)) ? '<p><b>Heavy set.</b> Have a spotter or set the safety bars.</p>' : '');
    sp.classList.toggle('must', must); p.classList.toggle('tight', must && !spotted); sp.classList.toggle('ok', must && spotted); var ck = sp.querySelector('input'); if (ck) ck.checked = spotted;
    p.classList.toggle('lq-locked', needSpot(name, false) && !spotted && !(full && !mine));
    var eb = $('entryEffort'); if (a && !mine && document.activeElement !== eb && +eb.value !== a.n) eb.value = a.n;
    var w = num('entryLoad'), msg = p.querySelector('.lq-msg'); if (w != null && /weight|height/.test(msg.textContent)) msg.textContent = '';
    p.querySelectorAll('.lq-boxes button').forEach(function (b) { var on = +b.dataset.h === w; b.className = on ? 'on' : 'alt'; b.setAttribute('aria-pressed', on); });
    var rem = n - c, what = w == null || (!w && needsWeight(name)) ? '' : measure737.line(measure737.save(name, [{ load: w, reps: q }])[0]), say = c ? rem === 1 ? 'Last set done' : 'Last ' + rem + ' done' : rem === 1 ? 'Set done' : 'All ' + rem + ' done';
    if (rem > 0) wide(p, say, what, false, say.replace(/ done$/, rem === 1 ? ' done' : ' sets done') + (what ? ': ' + what : '')); else onward(p, name, full);
    /* where the number in the weight box comes from */
    var pt = lastTime(name), pb = pt && top(pt.a); html(p.querySelector('.lq-was'), c || pb ? '' : p.dataset.light && w === +p.dataset.light ? isHelp(name) ? 'your lighter sets' : 'a light start' : '');
    /* nothing to rest from before the first set */
    var move = changeover754.on(); $('entryRest').hidden = move || ((!c || full) && !resting()); tick(); p.querySelector('.lq-tip').hidden = !!c || other || resting();
    /* the set just logged, also after the next exercise has opened */
    var f = p.querySelector('.lq-feel'), t = lastLog && lastLog.date === today() ? sets(lastLog.name) : [], s = t[t.length - 1], fh = '', ff = '';
    if (s && (lastLog.name === name || c || !warmstep754.done(name).length)) {
      var best = lastLog.name === name && firstLine(p.querySelector('.pr560'));
      fh += '<div class="line"><span>' + (lastLog.name !== name ? E(lastLog.name) + ' set ' : 'Set ') + t.length + ' \u00b7 ' + show(s) + (best ? ' <b class="up560">' + E(best.split(':')[0]) + '</b>' : '') + (lastLog.best && lastLog.best.endsWith('\u00d7 ' + measure737.count(s)) && t.filter(function (x) { return measure737.count(x) === measure737.count(s) && amt(x) === amt(s); }).length === 1 ? ' <b class="up560">\ud83c\udfc6 ' + E(lastLog.best.split(':')[0]) + '</b>' : '') + '</span><button type="button" class="alt" data-undo="' + E(lastLog.name) + '">Undo</button></div>';
      if (s.aim) ff = '<p>How did it feel?</p>' + [[-1, 'Easier'], [0, 'About right'], [1, 'Harder']].map(function (x) { var on = !s.auto && s.felt === x[0]; return '<button type="button" class="' + (on ? 'on' : 'alt') + '" aria-pressed="' + on + '" data-feel="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    }
    html(f, fh); html(p.querySelector('.lq-felt'), ff); clock(); var aft = p.querySelector('.lq-after'); aft.hidden = !fh && (!resting() || move); p.classList.toggle('rested', !aft.hidden || move);
    var wu = p.querySelector('.lq-warm .wu687'), k = wu ? wu.querySelectorAll('button.wu693').length : 0, warm = p.querySelector('.lq-warm');
    warm.hidden = !wu; html(warm.querySelector('summary'), wu && c ? 'Warm-ups logged' : 'Warm-up sets <small>' + (warmstep754.done(name).length ? warmstep754.done(name).length + ' done' : warmstep754.skipped(name) ? 'skipped' : warmstep754.list(name, w, q).length ? k + ' suggested' : 'optional') + '</small>');
  }
  app.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('#entryPanel.lq button'); if (!b) return;
    if (b.dataset.r && b.closest('.lq-chips')) return tapReps(+b.dataset.r);
    if (b.dataset.wu) return warmTap(b, b.dataset.wu);
    if (b.dataset.set) { openSet = openSet === +b.dataset.set ? -1 : +b.dataset.set; return paint(); }
    if (b.dataset.x) { setMore(false); return chooseLiveExercise(b.dataset.x); }
    if (b.classList.contains('lq-other')) { other = !other; paint(); if (other) { var r = $('entryReps'); r.focus(); safe(function () { r.select(); }); } return; }
    if (b.classList.contains('lq-alone')) { alone = entryExercise; mine = spotted = wantAll = false; $('entryEffort').value = SPOT - 1; var mm = app.querySelector('.lq-msg'); if (mm) mm.textContent = ''; return paint(); }
    if (b.dataset.use) return setLoad(+b.dataset.use);
    if (b.dataset.more30) return longer();
    if (b.dataset.feel) return feel(+b.dataset.feel);
    if (b.dataset.undo) return undo(b.dataset.undo);
  });
  app.addEventListener('change', function (ev) {
    if (!ev.target.closest || !ev.target.closest('.lq-spot')) return;
    spotted = ev.target.checked; var m = app.querySelector('.lq-msg'); if (m && spotted) m.textContent = ''; paint();
  });
  function warmTap(b, what) {
    var name = entryExercise, W = wstep(name), p = $('entryPanel'); if (what === 'weight') { b.setAttribute('aria-expanded', p.classList.toggle('lq-wchange')); return; }
    if (hold || (!W && what !== 'undo')) return; // a double tap is one warm-up
    if (what === 'done') warmstep754.add(name, W); else if (what === 'undo') warmstep754.undo(name); else warmstep754.skip(name);
    safe(updateEntryRest); // the clock itself only ticks once a second
    hold = true; clearTimeout(holdT); holdT = setTimeout(function () { hold = false; }, 700); paint();
  }
  /* logging your own warm-up needs the reps box, so the first tap opens it */
  app.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.lq .wu693-own'); if (!b || other) return;
    ev.stopPropagation(); other = true; paint();
    var m = app.querySelector('.wu693-msg'); if (m) m.textContent = 'Set the ' + (isBox(entryExercise) ? 'height' : isHelp(entryExercise) ? 'help' : 'weight') + ' and ' + (isSled(entryExercise) ? 'distance' : 'reps') + ' below, then tap here again.';
  }, true);

  /* ---------- the progression rules see an unanswered set as they did before ---------- */
  function plain(s) { return s && s.aim && s.effort <= s.aim ? Object.assign({}, s, { effort: s.auto ? 7 : Math.min(8, s.effort) }) : s; }
  if (typeof detailAdvice === 'function') { var d0 = detailAdvice; window.detailAdvice = detailAdvice = function (l) { arguments[0] = l.map(plain); return d0.apply(this, arguments); }; }

  var shown = '';
  function sync() {
    var id = live() ? entryExercise : '', changed = false; if (id !== shown) { shown = id; mine = other = spotted = wantAll = false; openSet = -1; alone = ''; changed = !!id; }
    var on = !!(live() && safe(function () { return tab; }, '') === 'Home' && $('entryPanel') && !$('entryCount')); if (document.body.classList.contains('lq-live') !== on) document.body.classList.toggle('lq-live', on);
    if (on) safe(paint);
    if (changed && on) window.scrollTo(0, 0);
    if (on && window.reopen752 && $('entryPanel').dataset.lqf) reopen752.done(150); // 7.52.1 the workout is drawn: show it
  }
  /* 7.62.0 everything for the set on one screen: what matters least gives way first (f1 to f6, in the styles). Nothing is taken out:
     the plates fold behind a button, and on a very small phone the page scrolls as before. */
  var fitted = '';
  function fit() {
    var p = $('entryPanel'), bar_ = p && p.querySelector('.lq-bar'); if (!p || !bar_ || p.querySelector('#liveSwapPanel:not([hidden])')) return;
    if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && p.contains(document.activeElement) && document.activeElement.type !== 'checkbox') return; // the keyboard is open
    var low = function () { var b = 0; [].forEach.call(p.querySelectorAll('.wo-live > :not([hidden])'), function (x) { var r = x.getBoundingClientRect(); if (r.height) b = Math.max(b, r.bottom); }); return b + window.scrollY - bar_.getBoundingClientRect().top; };
    for (var i = 0; i <= 6; i++) { for (var j = 1; j <= 6; j++) p.classList.toggle('f' + j, j <= i); if (low() <= -4) break; }
  }
  window.addEventListener('resize', function () { if (document.body.classList.contains('lq-live')) safe(fit); });
  var q = 0;
  new MutationObserver(function () { if (q || !($('entryPanel') || document.body.classList.contains('lq-live'))) return; q = requestAnimationFrame(function () { q = 0; sync(); setTimeout(sync, 60); }); }).observe(app, { childList: true, subtree: true });

  /* ---------- the end of a rest (7.31.2) ----------
     Same sounds as the stretches: a short beep for each of the last 3 seconds, then the "go" beep. Quiet when the
     rest was skipped, when the workout is all done, while a hold or a stretch is running its own beeps, and when
     the phone wakes up after the rest already ended. */
  var tk = '';
  function restTick() {
    var end = live() ? safe(function () { return restUntil; }, 0) : 0; if (!end) return;
    var ms = end - Date.now(), c = Math.ceil(ms / 1000); if (c > 3 || ms < -1500) return;
    var mark = end + ':' + Math.max(0, c); if (tk === mark) return; tk = mark;
    if (timer551._t.running() || $('sl537') || over(entryExercise)) return;
    if (c > 0) timer551._t.beep(520, 90, 1); else timer551._t.beep(880, 220, 1);
  }
  if (window.timer551 && timer551._t.prime) {
    setInterval(function () { safe(restTick); safe(tick); }, 200);
    document.addEventListener('click', function () { if (live()) timer551._t.prime(); }, true);
  }

  var css = el('style'); css.textContent = [
    '/* the frame: nothing but the workout, on the page\'s own background */',
    'body.lq-live #nav, body.lq-live main > header, body.lq-live main > .top, body.lq-live #app > :not(#entryPanel) { display: none !important; }',
    'body.lq-live main { padding-top: 0; }',
    '#app #entryPanel.lqf { background: none; border: 0; box-shadow: none; border-radius: 0 !important; padding: 0 0 84px !important; margin: 0 !important; display: flex; flex-direction: column; gap: 14px; }',
    '#app #entryPanel.lqf > h2, #app #entryPanel.lqf .lq-sr { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }',
    '#app #entryPanel.lqf button { margin: 0; }',
    '#app #entryPanel.lqf [hidden] { display: none !important; }',
    '#app #entryPanel.lqf .lq-top { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; min-height: 52px; padding-top: env(safe-area-inset-top); margin-bottom: -6px; }',
    '#app #entryPanel.lqf .lq-top button { width: auto; min-height: 48px; padding: 0 4px; background: none; border: 0; box-shadow: none; font-size: 16px; font-weight: 700; color: var(--k-eef5ef,#eef5ef); white-space: nowrap; }',
    '#app #entryPanel.lqf .lq-top .lq-leave { justify-self: start; } #app #entryPanel.lqf .lq-top .lq-leave::before { content: "\\2039"; font-size: 26px; line-height: 0; margin-right: 6px; position: relative; top: 2px; }',
    '#app #entryPanel.lqf .lq-top .lq-fin { justify-self: end; color: var(--k-a5ef91,#a5ef91); } #app #entryPanel.lqf .lq-top .lq-at { font-weight: 600; font-size: 15px; } #app #entryPanel.lqf .lq-at i { font-style: normal; opacity: .75; }',
    '#app #entryPanel.lqf .lq-hero { position: relative; display: flex; align-items: center; gap: 14px; }',
    '#app #entryPanel.lqf .live-exercise-heading { display: block; flex: 1; min-width: 0; margin: 0; } #app #entryPanel.lqf .live-exercise-heading h3 { margin: 0; font: 700 38px/1 var(--title738, "MyFit Title"), "Arial Narrow", system-ui; overflow-wrap: break-word; color: var(--k-ffffff,#fff); }',
    '#app #entryPanel.lqf .visual-movement-photo { order: -1; flex: none; width: 84px !important; height: 84px !important; min-height: 0 !important; max-height: none !important; aspect-ratio: auto !important; margin: 0 !important; object-fit: cover !important; border-radius: 18px !important; }',
    '#app #entryPanel.lqf .lq-hero .lq-demo { position: absolute; left: 0; top: 50%; width: 84px; height: 84px; min-height: 0; margin-top: -42px; padding: 0; border: 0; background: none; box-shadow: none; display: grid; place-items: center; }',
    '#app #entryPanel.lqf .lq-demo::before { content: ""; grid-area: 1 / 1; width: 36px; height: 36px; border-radius: 50%; background: var(--k-101714e6,#101714e6); }',
    '#app #entryPanel.lqf .lq-demo::after { content: ""; grid-area: 1 / 1; margin-left: 4px; border: solid transparent; border-width: 8px 0 8px 13px; border-left-color: var(--k-eef5ef,#eef5ef); }',
    '#app #entryPanel.lqf .lq-hero.bare .lq-demo { position: static; order: -1; width: 56px; height: 56px; margin: 0; }',
    '/* sets */',
    '#app #entryPanel.lqf .lq-sets { display: grid; grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr)); gap: 8px; }',
    '#app #entryPanel.lqf .lq-sets > * { display: flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 4px; border-radius: 14px; border: 2px solid var(--k-304238,#304238); background: none; box-shadow: none; font-size: 16px; font-weight: 700; color: var(--k-b9cabe,#b9cabe); text-align: center; white-space: nowrap; }',
    '#app #entryPanel.lqf .lq-sets .now { border-color: var(--k-a5ef91,#a5ef91); color: var(--k-a5ef91,#a5ef91); } #app #entryPanel.lqf .lq-sets .done { background: var(--k-22382a,#22382a); border-color: var(--k-22382a,#22382a); color: var(--k-eef5ef,#eef5ef); } #app #entryPanel.lqf .lq-sets .open { border-color: var(--k-eef5ef,#eef5ef); }',
    '#app #entryPanel.lqf .lq-sets.many > * { font-size: 15px; }',
    '/* this set */',
    '#app #entryPanel.lqf .wo-live { display: flex; flex-direction: column; gap: 14px; margin: 0; }',
    '#app #entryPanel.lqf .lq-lines { display: none; } #app #entryPanel.lqf .lq-lines:has(.show) { display: block; margin-top: -6px; } #app #entryPanel.lqf .lq-lines .line { display: none; } #app #entryPanel.lqf .lq-lines .line.show { display: flex; }',
    '#app #entryPanel.lqf .line { align-items: center; gap: 10px; padding: 0; border: 0; font-size: 16px; } #app #entryPanel.lqf .line button { width: auto; min-height: 44px; padding: 0 16px; flex: none; }',
    '#app #entryPanel.lqf .lq-after { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 2px 8px; padding: 8px 8px 8px 14px; border-radius: 18px; background: var(--k-142019,#142019); border: 1px solid var(--k-304238,#304238); }',
    '#app #entryPanel.lqf .lq-after .lq-feel, #app #entryPanel.lqf .lq-after .line { display: contents; }',
    '#app #entryPanel.lqf .wo-live #entryRest { grid-column: 1; grid-row: 1; margin: 0; padding: 0; min-height: 0; border: 0; background: none; text-align: left; font-size: 21px; font-weight: 800; line-height: 1.2; color: var(--k-a5ef91,#a5ef91); }',
    '#app #entryPanel.lqf .lq-after .line > span { grid-column: 1; grid-row: 2; font-size: 15px; color: var(--k-c5d6c9,#c5d6c9); } #app #entryPanel.lqf .lq-after .up560 { display: block; } #app #entryPanel.lqf .lq-after:has(#entryRest[hidden]) .line > span { grid-row: 1 / 3; font-size: 16px; font-weight: 600; color: var(--k-eef5ef,#eef5ef); }',
    '#app #entryPanel.lqf .lq-after .lq-skip { grid-column: 2; grid-row: 1 / 3; width: auto; min-height: 46px; padding: 0 14px; } #app #entryPanel.lqf .lq-after .line button { grid-column: 3; grid-row: 1 / 3; min-height: 46px; padding: 0 14px; }',
    '#app #entryPanel.lqf .lq-felt { grid-column: 1 / -1; display: grid; grid-template-columns: auto 1fr auto 1fr; align-items: center; gap: 7px; margin: 6px 0 0 -6px; } #app #entryPanel.lqf .lq-felt p { margin: 0 2px 0 6px; font-size: 14px; line-height: 1.15; width: 62px; color: var(--k-c5d6c9,#c5d6c9); }',
    '#app #entryPanel.lqf .lq-felt button { width: auto; min-height: 44px; padding: 0 8px; font-size: 15px; white-space: nowrap; }',
    '#app #entryPanel.lqf .lq-coach { display: flex; align-items: center; gap: 12px; padding: 10px 14px 10px 10px; border-radius: 18px; background: var(--k-22382a,#22382a); border: 2px solid transparent; } #app #entryPanel.lqf .lq-coach.push { border-color: var(--k-a5ef91,#a5ef91); }',
    '#app #entryPanel.lqf .lq-coach img { flex: none; width: 46px; height: 46px; border-radius: 50%; object-fit: cover; } #app #entryPanel.lqf .lq-coach p { flex: 1; margin: 0; font-size: 16px; line-height: 1.3; color: var(--k-eef5ef,#eef5ef); } #app #entryPanel.lqf .lq-coach p b { font-size: 17px; }',
    '#app #entryPanel.lqf .lq-coach > small { flex: none; text-align: center; font-size: 13px; line-height: 1.1; color: var(--k-c5d6c9,#c5d6c9); } #app #entryPanel.lqf .lq-coach > small b { display: block; font-size: 22px; color: var(--k-a5ef91,#a5ef91); }',
    '#app #entryPanel.lqf :is(.lq-coach, .lq-msg, .lq-feel, .lq-last, .lq-spot):empty { display: none; }',
    '#app #entryPanel.lqf .lq-spot p { margin: 0; font-size: 16px; color: var(--k-ffd27a,#ffd27a); } #app #entryPanel.lqf .lq-spot.must { border: 2px solid var(--k-f5a83a,#f5a83a); border-radius: 16px; padding: 4px 12px; } #app #entryPanel.lqf .lq-spot.ok { border-color: var(--k-a5ef91,#a5ef91); } #app #entryPanel.lqf .lq-spot.ok :is(.lq-alone, small) { display: none; }',
    '#app #entryPanel.lqf .lq-spot small { display: block; font-size: 14px; font-weight: 400; color: var(--k-ffd27a,#ffd27a); } #app #entryPanel.lqf .lq-spot label { display: flex; align-items: center; gap: 12px; margin: 0; min-height: 44px; font-size: 17px; font-weight: 700; color: var(--k-ffffff,#fff); }',
    '#app #entryPanel.lqf .lq-spot input { width: 28px; height: 28px; min-height: 0; margin: 0; flex: none; accent-color: var(--k-a5ef91,#a5ef91); } #app #entryPanel.lqf .lq-alone { margin: 2px 0 4px; width: 100%; min-height: 44px; padding: 4px 0; font-size: 15px; text-align: center; }',
    '#app #entryPanel.lqf.lq-locked .lq-chips button[data-r], #app #entryPanel.lqf.lq-locked .wo-log { opacity: .45; }',
    '#app #entryPanel.lqf .lq-warm { border: 1px solid var(--k-3a5545,#3a5545); border-left: 4px solid var(--k-f5a83a,#f5a83a); border-radius: 14px; padding: 0 12px; margin: 0; } #app #entryPanel.lqf .lq-warm > summary { min-height: 46px; display: flex; align-items: center; gap: 8px; font-size: 16px; margin: 0; } #app #entryPanel.lqf .lq-warm > summary small { white-space: nowrap; color: var(--k-a6b9ad,#a6b9ad); }',
    '#app #entryPanel.lqf .lq-warm .wu687 { border: 0; background: none; padding: 0 0 10px; margin: 0; } #app #entryPanel.lqf .lq-warm .wu687:has(.wu693-own) > b { display: none; } #app #entryPanel.lqf .lq-warm .wu687:has(.wu693-own) > b + small { margin: 0; }',
    '#app #entryPanel.lqf .lq-weight { display: grid; grid-template-columns: 64px 1fr 64px; gap: 10px; align-items: center; } #app #entryPanel.lqf .lq-weight label { display: block; padding: 0; margin: 0; border: 0; background: none; text-align: center; font-size: 15px; line-height: 1.2; color: var(--k-c5d6c9,#c5d6c9); }',
    '#app #entryPanel.lqf .lq-weight input { display: block; width: 100%; min-height: 52px; margin: 0; padding: 0; border: 0; background: none; text-align: center; font-size: 42px; font-weight: 800; line-height: 1; color: var(--k-ffffff,#fff); } #app #entryPanel.lqf .lq-weight input::placeholder { font-size: 24px; font-weight: 600; } #app #entryPanel.lqf .lq-was { display: block; font-size: 14px; color: var(--k-a5ef91,#a5ef91); } #app #entryPanel.lqf .lq-was:empty { display: none; }',
    '#app #entryPanel.lqf .lq-step { width: 64px; height: 64px; min-height: 0; padding: 0; border-radius: 50%; font-size: 32px; font-weight: 500; line-height: 1; }',
    '#app #entryPanel.lqf .lq-rack > span { display: block; font-size: 15px; color: var(--k-a6b9ad,#a6b9ad); margin: 0 0 5px; } #app #entryPanel.lqf .lq-plates { display: grid; grid-template-columns: 1fr 1.45fr repeat(4, 1fr); gap: 6px; } #app #entryPanel.lqf .pl691 { margin: 0; text-align: center; } #app #entryPanel.lqf .pl691 + .lq-rack > span { display: none; }',
    '#app #entryPanel.lqf .lq-boxes { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; } #app #entryPanel.lqf :is(.lq-plates, .lq-boxes) button { padding: 0; min-height: 46px; width: auto; font-size: 16px; white-space: nowrap; }',
    '#app #entryPanel.lqf .lq-ask { margin: 2px 0 -6px; text-align: center; font-size: 18px; font-weight: 700; } #app #entryPanel.lqf .lq-ask small { font-size: 15px; font-weight: 500; color: var(--k-b9cabe,#b9cabe); white-space: nowrap; }',
    '#app #entryPanel.lqf .lq-chips { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; } #app #entryPanel.lqf .lq-chips button { width: auto; min-height: clamp(56px, 10.4vh, 98px); padding: 0; border-radius: 20px; font-size: 34px; font-weight: 800; } #app #entryPanel.lqf.racked .lq-chips button { min-height: clamp(54px, 8vh, 76px); } #app #entryPanel.lqf.tight .lq-chips button { min-height: 54px; font-size: 28px; }',
    '#app #entryPanel.lqf.rested .lq-chips button { min-height: clamp(54px, 8.8vh, 84px); } #app #entryPanel.lqf.rested .visual-movement-photo { width: 60px !important; height: 60px !important; } #app #entryPanel.lqf.rested .lq-hero:not(.bare) .lq-demo { width: 60px; height: 60px; margin-top: -30px; }',
    '#app #entryPanel.lqf .lq-chips.far button { font-size: 26px; } #app #entryPanel.lqf .lq-chips .lq-other { font-size: 19px; font-weight: 700; }',
    '#app #entryPanel.lqf .lq-own { display: none; } #app #entryPanel.lqf.lq-typing .lq-own { display: grid; grid-template-columns: 1fr 1.4fr; gap: 10px; } #app #entryPanel.lqf .lq-own label { display: grid; gap: 0; background: var(--k-142019,#142019); border: 1px solid var(--k-304238,#304238); border-radius: 14px; padding: 6px 12px 0; margin: 0; font-size: 15px; } #app #entryPanel.lqf .lq-own input { width: 100%; font-size: 24px; font-weight: 700; border: 0 !important; background: transparent; margin: 0; padding: 0; min-height: 42px; outline: 0; box-shadow: none; } #app #entryPanel.lqf .lq-own label:focus-within { border-color: var(--k-a5ef91,#a5ef91); }',
    '#app #entryPanel.lqf .lq-msg { margin: 0; text-align: center; color: var(--k-ffd27a,#ffd27a); font-size: 16px; } #app #entryPanel.lqf .lq-tip { margin: -4px 0 0; text-align: center; font-size: 15px; color: var(--k-b9cabe,#b9cabe); }',
    '#app #entryPanel.lqf #tm551 { margin: 0 !important; } #app #entryPanel.lqf .wo-live > button[onclick^="logTimedRound"] { width: 100%; }',
    '/* the bar at the bottom */',
    '#app #entryPanel.lqf .lq-bar { position: fixed; z-index: 6; left: 0; right: 0; bottom: 0; display: flex; gap: 8px; padding: 9px max(12px, calc(50vw - 372px)) calc(9px + env(safe-area-inset-bottom)); background: var(--k-1b2721,#1b2721); border-top: 1px solid var(--k-304238,#304238); }',
    '#app #entryPanel.lqf .lq-bar button { flex: 1 1 0; width: auto; min-width: 0; min-height: 56px; padding: 0 4px; font-size: 16px; line-height: 1.15; white-space: nowrap; } #app #entryPanel.lqf .lq-bar .wo-row2 { display: none; }',
    '#app #entryPanel.lqf .lq-bar .lq-all { flex: 2 1 0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: var(--k-22382a,#22382a); color: var(--k-eef5ef,#eef5ef); border: 1px solid var(--k-a5ef91,#a5ef91); font-weight: 700; overflow: hidden; text-overflow: ellipsis; } #app #entryPanel.lqf .lq-bar .lq-all small { font-size: 14px; font-weight: 500; }',
    '#app #entryPanel.lqf .lq-bar .lq-all.go { flex: 2.6 1 0; white-space: normal; background: var(--k-a5ef91,#a5ef91); color: var(--k-101714,#101714); }',
    '#app #entryPanel.lqf > #liveSwapPanel { margin-top: calc(16px + env(safe-area-inset-top)) !important; }',
    '/* More */',
    '#app #entryPanel.lqf .lq-shade { position: fixed; z-index: 19; inset: 0; background: var(--k-00000099,#00000099); }',
    '#app #entryPanel.lqf .lq-more { position: fixed; z-index: 20; left: 0; right: 0; bottom: 0; max-width: 760px; margin: 0 auto; max-height: 84vh; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px calc(18px + env(safe-area-inset-bottom)); border-radius: 22px 22px 0 0; background: var(--k-1b2721,#1b2721); border-top: 1px solid var(--k-304238,#304238); }',
    '#app #entryPanel.lqf .lq-mh { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; justify-content: space-between; min-height: 62px; background: var(--k-1b2721,#1b2721); } #app #entryPanel.lqf .lq-mh h2 { margin: 0; font-size: 22px; } #app #entryPanel.lqf .lq-x { width: 48px; min-height: 48px; padding: 0; font-size: 26px; line-height: 1; border-radius: 50%; }',
    '#app #entryPanel.lqf .lq-more > * { margin-top: 10px; } #app #entryPanel.lqf .lq-more > .lq-mh, #app #entryPanel.lqf .lq-more > .lq-list { margin-top: 0; } #app #entryPanel.lqf .lq-more > .wo-hide { display: none; }',
    '#app #entryPanel.lqf .lq-list { display: grid; margin-bottom: 14px; } #app #entryPanel.lqf .lq-list button { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; min-height: 50px; padding: 6px 4px; border: 0; border-bottom: 1px solid var(--k-304238,#304238); border-radius: 0; background: none; box-shadow: none; text-align: left; color: var(--k-eef5ef,#eef5ef); font-size: 17px; } #app #entryPanel.lqf .lq-list b { font-weight: 600; } #app #entryPanel.lqf .lq-list small { flex: none; font-size: 15px; font-weight: 400; color: var(--k-b9cabe,#b9cabe); } #app #entryPanel.lqf .lq-list .on b { font-weight: 800; color: var(--k-a5ef91,#a5ef91); }',
    '@media (max-height: 759px) { #app #entryPanel.lqf, #app #entryPanel.lqf .wo-live { gap: 10px; } #app #entryPanel.lqf .live-exercise-heading h3 { font-size: 32px; } #app #entryPanel.lqf .visual-movement-photo { width: 64px !important; height: 64px !important; } #app #entryPanel.lqf .lq-hero .lq-demo { width: 64px; height: 64px; margin-top: -32px; } #app #entryPanel.lqf .lq-chips button { font-size: 28px; } #app #entryPanel.lqf .lq-weight input { font-size: 36px; min-height: 44px; } #app #entryPanel.lqf .lq-step { width: 56px; height: 56px; } #app #entryPanel.lqf .lq-weight { grid-template-columns: 56px 1fr 56px; } }',
    '@media (max-height: 759px) { #app #entryPanel.lqf.rested { gap: 8px; } #app #entryPanel.lqf.rested .wo-live { gap: 8px; } #app #entryPanel.lqf.rested .lq-top { min-height: 44px; } #app #entryPanel.lqf.rested .visual-movement-photo { width: 44px !important; height: 44px !important; border-radius: 12px !important; } #app #entryPanel.lqf.rested .lq-hero:not(.bare) .lq-demo { width: 44px; height: 44px; margin-top: -22px; } #app #entryPanel.lqf.rested .live-exercise-heading h3 { font-size: 26px; } #app #entryPanel.lqf.rested .lq-sets > * { min-height: 40px; } #app #entryPanel.lqf.rested .lq-after { padding-top: 5px; padding-bottom: 5px; } #app #entryPanel.lqf.rested .lq-felt { margin-top: 3px; } #app #entryPanel.lqf.rested .lq-coach { padding: 5px 12px 5px 8px; } #app #entryPanel.lqf.rested .lq-coach img { width: 38px; height: 38px; } #app #entryPanel.lqf.rested .lq-chips button { min-height: 50px; } #app #entryPanel.lqf.rested .lq-chips { gap: 7px; } #app #entryPanel.lqf.rested .lq-weight input { min-height: 38px; font-size: 32px; } #app #entryPanel.lqf.rested .lq-step { width: 50px; height: 50px; } }',
    /* 7.62.0 one screen: the clock, last time under each set, and the weight and reps down where a thumb reaches */
    'body.lq-live main { padding-bottom: 0 !important; margin-bottom: 0 !important; }',
    '#app #entryPanel.lqf { min-height: 100vh; min-height: 100dvh; box-sizing: border-box; gap: 10px; padding-bottom: calc(86px + env(safe-area-inset-bottom)) !important; } #app #entryPanel.lqf .wo-live { flex: 1; gap: 9px; } #app #entryPanel.lqf .lq-weight { margin-top: auto; }',
    '#app #entryPanel.lqf .live-exercise-heading h3 { font-size: 32px; } #app #entryPanel.lqf .visual-movement-photo { width: 60px !important; height: 60px !important; border-radius: 15px !important; } #app #entryPanel.lqf .lq-hero:not(.bare) .lq-demo { width: 60px; height: 60px; margin-top: -30px; } #app #entryPanel.lqf .lq-hero:not(.bare) .lq-demo::before { width: 30px; height: 30px; } #app #entryPanel.lqf .lq-hero:not(.bare) .lq-demo::after { border-width: 7px 0 7px 11px; }',
    '#app #entryPanel.lqf .lq-sets.was > * { flex-wrap: wrap; align-content: center; line-height: 1.2; min-height: 52px; } #app #entryPanel.lqf .lq-sets small { flex: 0 0 100%; font-size: 13.5px; font-weight: 500; color: var(--k-b9cabe,#b9cabe); } #app #entryPanel.lqf .lq-key { margin: -4px 2px 0; font-size: 13.5px; color: var(--k-b9cabe,#b9cabe); }',
    '#app #entryPanel.lqf .lq-after { padding: 9px 10px 8px 14px; } #app #entryPanel.lqf .lq-after:has(.lq-clock:not([hidden])) { border: 2px solid var(--k-a5ef91,#a5ef91); background: none; grid-template-columns: 1fr auto; } #app #entryPanel.lqf .wo-live .lq-after:has(.lq-clock:not([hidden])) #entryRest { grid-column: 1; grid-row: 1; width: 130px; height: 46px; overflow: hidden; opacity: 0; }',
    '#app #entryPanel.lqf .lq-clock { grid-column: 1; grid-row: 1; display: contents; } #app #entryPanel.lqf .lq-clock > b { grid-column: 1; grid-row: 1; font-size: 46px; line-height: 1; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--k-a5ef91,#a5ef91); } #app #entryPanel.lqf .lq-clock > button { grid-column: 1; grid-row: 1; justify-self: end; width: auto; min-height: 48px; padding: 0 14px; } #app #entryPanel.lqf .lq-clock > u { grid-column: 1 / -1; grid-row: 2; height: 7px; margin: 7px 0 4px; border-radius: 4px; background: var(--k-304238,#304238); overflow: hidden; } #app #entryPanel.lqf .lq-clock i { display: block; height: 100%; background: var(--k-a5ef91,#a5ef91); transition: width .25s linear; }',
    '#app #entryPanel.lqf .lq-after:has(.lq-clock:not([hidden])) .lq-skip { grid-column: 2; grid-row: 1; min-height: 48px; } #app #entryPanel.lqf .lq-after:has(.lq-clock:not([hidden])) .line > span { grid-column: 1; grid-row: 3; } #app #entryPanel.lqf .lq-after:has(.lq-clock:not([hidden])) .line button { grid-column: 2; grid-row: 3; min-height: 44px; } #app #entryPanel.lqf .lq-after .up560 { display: inline-block; }',
    '#app #entryPanel.lqf .lq-felt { grid-template-columns: auto 1fr 1.3fr 1fr; gap: 7px; margin: 0; } #app #entryPanel.lqf .lq-felt:empty { display: none; } #app #entryPanel.lqf .lq-felt p { margin: 0 2px; }',
    '#app #entryPanel.lqf .lq-coach.can { flex-wrap: nowrap; } #app #entryPanel.lqf .lq-coach.can img { display: none; } #app #entryPanel.lqf .lq-coach.can { padding-left: 14px; } #app #entryPanel.lqf .lq-use { flex: none; width: auto; min-height: 50px; padding: 0 13px; background: var(--k-a5ef91,#a5ef91); color: var(--k-101714,#101714); border: 0; border-radius: 14px; font-size: 16px; font-weight: 800; white-space: nowrap; }',
    '#app #entryPanel.lqf .lq-chips button, #app #entryPanel.lqf.racked .lq-chips button, #app #entryPanel.lqf.rested .lq-chips button { min-height: clamp(56px, 7.4vh, 92px); } #app #entryPanel.lqf .lq-tip { display: none; } #app #entryPanel.lqf .lq-pl { display: none; }',
    '#app #entryPanel.lqf .lq-move p b { font-variant-numeric: tabular-nums; }',
    /* what gives way, in order */
    '#app #entryPanel.lqf.f1 .lq-key { display: none; } #app #entryPanel.lqf.f1 .lq-coach img { display: none; } #app #entryPanel.lqf.f1 .lq-coach { padding: 7px 12px; } #app #entryPanel.lqf.f1 .lq-coach p, #app #entryPanel.lqf.f1 .lq-coach p b { font-size: 15.5px; } #app #entryPanel.lqf.f1 { gap: 8px; } #app #entryPanel.lqf.f1 .wo-live { gap: 7px; } #app #entryPanel.lqf.f1 .lq-chips { gap: 7px; }',
    '#app #entryPanel.lqf.f2 .lq-chips button { min-height: 52px; font-size: 28px; } #app #entryPanel.lqf.f2 .lq-chips .lq-other { font-size: 18px; } #app #entryPanel.lqf.f2 .lq-weight input { min-height: 42px; font-size: 38px; } #app #entryPanel.lqf.f2 .lq-step { width: 54px; height: 54px; } #app #entryPanel.lqf.f2 .lq-weight { grid-template-columns: 54px 1fr 54px; } #app #entryPanel.lqf.f2 .lq-spot p { font-size: 15px; line-height: 1.25; } #app #entryPanel.lqf.f2 .lq-ask { font-size: 16px; }',
    '#app #entryPanel.lqf.f3 .lq-felt p { display: none; } #app #entryPanel.lqf.f3 .lq-felt { grid-template-columns: 1fr 1.3fr 1fr; } #app #entryPanel.lqf.f3 .live-exercise-heading h3 { font-size: 25px; } #app #entryPanel.lqf.f3 .visual-movement-photo { width: 44px !important; height: 44px !important; border-radius: 12px !important; } #app #entryPanel.lqf.f3 .lq-hero:not(.bare) .lq-demo { width: 44px; height: 44px; margin-top: -22px; } #app #entryPanel.lqf.f3 .lq-top { min-height: 44px; } #app #entryPanel.lqf.f3 .lq-top button { min-height: 44px; } #app #entryPanel.lqf.f3 .lq-warm > summary { min-height: 44px; }',
    '#app #entryPanel.lqf.f4:not(.plates) .lq-rack .lq-plates { display: none; } #app #entryPanel.lqf.f4:not(.plates) .pl691 { display: flex; align-items: center; min-height: 44px; margin: 0; padding: 0 104px 0 2px; text-align: left; font-size: 15px; } #app #entryPanel.lqf.f4:not(.plates) .pl691 + .lq-rack { margin-top: calc(-44px - var(--g, 7px)); } #app #entryPanel.lqf.f4 .lq-pl { display: block; width: auto; min-height: 44px; margin: 0 0 0 auto !important; padding: 0 14px; font-size: 15px; } #app #entryPanel.lqf.f4.plates .lq-pl { display: none; }',
    '#app #entryPanel.lqf.f5 { gap: 5px; --g: 5px; } #app #entryPanel.lqf.f5 .wo-live { gap: 5px; } #app #entryPanel.lqf.f5 .lq-use { min-height: 44px; } #app #entryPanel.lqf.f5 .lq-spot label { min-height: 40px; } #app #entryPanel.lqf.f5 .lq-clock > b { font-size: 34px; } #app #entryPanel.lqf.f5 .lq-clock > u { height: 5px; margin: 3px 0 0; } #app #entryPanel.lqf.f5 .lq-after { padding-top: 5px; padding-bottom: 2px; } #app #entryPanel.lqf.f5 .lq-sets.was > *, #app #entryPanel.lqf.f5 .lq-sets > * { min-height: 44px; } #app #entryPanel.lqf.f5 .lq-chips button { min-height: 48px; }',
    '#app #entryPanel.lqf.f6 .lq-coach.can .why { display: none; } #app #entryPanel.lqf.f6 .lq-coach:not(.can) p { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #app #entryPanel.lqf.f6 .lq-coach > small { display: flex; gap: 5px; align-items: baseline; } #app #entryPanel.lqf.f6 .lq-coach > small b { font-size: 17px; } #app #entryPanel.lqf.f6 .lq-coach { padding: 4px 12px; } #app #entryPanel.lqf.f6 .lq-chips { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 5px; } #app #entryPanel.lqf.f6 .lq-chips button { min-height: 54px; font-size: 24px; border-radius: 14px; } #app #entryPanel.lqf.f6 .lq-chips .lq-other { font-size: 14px; } #app #entryPanel.lqf.f6 .lq-chips.far button { font-size: 17px; } #app #entryPanel.lqf.f6 .lq-ask { margin-bottom: -3px; } #app #entryPanel.lqf.f6 .lq-clock > u { display: none; }',
    '@media (max-width: 380px) { #app #entryPanel.lqf .lq-felt { gap: 5px; } #app #entryPanel.lqf .lq-felt p { width: 56px; margin: 0 0 0 6px; } #app #entryPanel.lqf .lq-felt button { padding: 0 6px; } }',
    '@media (max-width: 350px) { #app #entryPanel.lqf .lq-felt { grid-template-columns: repeat(3, minmax(0, 1fr)); } #app #entryPanel.lqf .lq-felt p { grid-column: 1 / -1; width: auto; } #app #entryPanel.lqf .lq-felt button { padding: 0 2px; font-size: 14px; } #app #entryPanel.lqf .lq-bar { gap: 5px; padding-left: 8px; padding-right: 8px; } #app #entryPanel.lqf .lq-bar button { font-size: 15px; } #app #entryPanel.lqf .live-exercise-heading h3 { font-size: 28px; } }'
  ].join('\n');
  document.head.append(css);
  window.liveQuick725 = { sync: function () { sync(); }, aim: aim, warm: warm, free: free, bar: bar, needsWeight: needsWeight, gear: gear, hands: hands, body: body, weightWord: weightWord, guess: guess, paint: paint, plain: plain, leave: leave, finish: finish, more: setMore };
  sync();
})();
