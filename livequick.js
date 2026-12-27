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
  function body(name) { return gear(name) === '-' && !/lunge|calf/i.test(name); }

  /* ---------- the coach's effort for a set ---------- */
  var BASE = [8, 8, 8, 7, 8, 7, 6];
  /* Spotter, for free weights only: recommended on every heavy set, and required from this effort up. The set can't be logged until the
     box is checked, once per set; without one, the coach keeps that exercise a step below. */
  var SPOT = 9, spotted = false, alone = '', wantAll = false;
  /* 7.26.0 what the exercise is loaded with, from the library ("Hamstring curl" and typed-in names go by name) */
  function gear(name) {
    var n = String(name).replace(/\s*\u00b7\s*back-off.*$/i, ''), x = safe(function () { return self543._t.LIB.find(function (y) { return y[0].toLowerCase() === n.toLowerCase(); }); }, null);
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
    var n = String(name).replace(/\s*\u00b7\s*back-off.*$/i, ''), x = safe(function () { return self543._t.LIB.find(function (y) { return y[0].toLowerCase() === n.toLowerCase(); }); }, null);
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
    if (!prev) { a = Math.min(a, 7); why = body(name) ? 'New to you, so make every rep a clean one.' : H ? 'New to you, so start with plenty of help.' : 'New to you, so find a weight that feels right.'; }
    else if (rough) { a = Math.min(a, 8) - 1; why = 'Last time was tough, so cleaner reps today.'; }
    else if (room && prev.a.filter(function (s) { return felt(s) < 0; }).length * 2 > prev.a.length) { a += 1; why = 'Last time felt easy, so push a little more.'; push = true; }
    else if (room && level(name, prev)) { a += 1; if (!i) { why = PUSH.same[st]; push = true; } }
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
  var WARM = ['Wake the muscle up, don\u2019t tire it out.', 'Clean reps. Warm-ups count too.', 'Move the last one with speed and control.', 'Stay far from failure. This is only preparation.', 'Smooth and easy. Save your energy for the work sets.', 'Nice and easy. You\u2019re getting ready for a great set!', 'Slow and steady. Breathe.'];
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
    mine = other = spotted = wantAll = false; lastLog = { name: name, date: today() }; hold = true; clearTimeout(holdT); holdT = setTimeout(function () { hold = false; }, 700);
    var n = planned(name), c = sets(name).length;
    if (n && before < n && c >= n) advance(name);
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
      if (window.innerHeight >= 760) safe(function () { window.scrollTo({ top: 0 }); });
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
  function build(p, box) {
    p.dataset.lq = '1'; p.classList.add('lq');
    var head = box.querySelector('.wo-sethead'), pair = box.querySelector('.wo-pair'), log = box.querySelector('.wo-log'), rest = $('entryRest'), row2 = box.querySelector('.wo-row2'), eff = box.querySelector('.wo-effort'), next = box.querySelector('.wo-next');
    var L = $('entryLoad').closest('label'), R = $('entryReps').closest('label');
    var h2 = p.querySelector(':scope > h2'), at = safe(function () { return livePlan().findIndex(function (r) { return r[0] === entryExercise; }); }, -1);
    if (h2 && at >= 0) h2.append(el('span', 'lq-at', (at + 1) + ' of ' + livePlan().length));
    var say = el('p', 'lq-coach'), spot = el('div', 'lq-spot');
    var warm = el('details', 'lq-warm', '<summary>Warm-up sets</summary>');
    var wu = p.querySelector('.wu687'); if (wu) warm.append(wu);
    pair.classList.add('lq-weight');
    if (needsWeight(entryExercise)) { var li = $('entryLoad'); if (li.value === '0') li.value = ''; li.placeholder = isBox(entryExercise) ? 'Pick one' : 'Enter'; }
    var word = [].find.call(L.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); });
    if (measure737.kind(entryExercise)) { if (word) word.textContent = isSled(entryExercise) ? 'Sled weight (lb)' : measure737.label(entryExercise); if (isHelp(entryExercise)) $('entryLoad').placeholder = '0 = no help'; if (isSled(entryExercise)) $('entryLoad').placeholder = '0 = empty'; }
    else if (body(entryExercise)) { if (word) word.textContent = 'Added weight (lb)'; if ($('entryLoad').value === '') $('entryLoad').value = '0'; }
    var rack = null;
    if (bar(entryExercise)) {
      rack = el('div', 'lq-rack', '<span>Add to each side</span>');
      var pr = el('div', 'lq-plates'); rack.append(pr);
      pr.append(btn('alt', 'Bar', function () { setLoad(BAR); }, 'Empty bar, 45 pounds'));
      PLATES.forEach(function (x) { pr.append(btn('alt', x[1], function () { setLoad(Math.min(2000, Math.max(BAR, num('entryLoad') || 0) + 2 * x[0])); }, 'Add ' + x[0] + ' pounds to each side')); });
    }
    if (isBox(entryExercise)) {
      rack = el('div', 'lq-boxes');
      boxJump737.BOXES.forEach(function (h) { var b = btn('alt', h + ' in', function () { setLoad(h); }, 'Box height ' + h + ' inches'); b.dataset.h = h; rack.append(b); });
    }
    var tall = isBox(entryExercise), aid = isHelp(entryExercise); pair.prepend(btn('alt lq-step', '\u2212', function () { bump(-1); }, tall ? 'Lower box' : aid ? 'Less help' : 'Less weight')); pair.append(btn('alt lq-step', '+', function () { bump(1); }, tall ? 'Higher box' : aid ? 'More help' : 'More weight'));
    var ask = el('p', 'lq-ask', 'How many reps did you do?'), chips = el('div', 'lq-chips'), msg = el('p', 'lq-msg'); msg.setAttribute('role', 'status');
    var own = el('div', 'lq-own'); own.append(R, log);
    var lines = el('div', 'lq-lines'); box.querySelectorAll('.line').forEach(function (x) { var b = x.querySelector('button'); if (b) b.textContent = 'Undo'; lines.append(x); });
    var newest = lines.lastElementChild && lines.lastElementChild.querySelector('button'); if (newest) { newest.removeAttribute('onclick'); newest.onclick = null; newest.dataset.undo = entryExercise; }
    var feelBox = el('div', 'lq-feel'), allBtn = btn('alt wide lq-all', '', all), slot = el('div', 'lq-last');
    var b560 = p.querySelector('.box560'); if (b560) slot.append(b560);
    head.after(say, spot, warm, pair, ask, chips, own, msg); if (rack) ask.before(rack); msg.after(rest); rest.after(lines, feelBox, allBtn);
    if (row2) allBtn.after(row2);
    (next || box.lastElementChild).after(slot); slot.after(eff);
    $('entryEffort').addEventListener('input', function () { mine = true; spotted = false; paint(); });
    $('entryReps').addEventListener('input', paint); $('entryLoad').addEventListener('input', paint);
  }
  function html(node, h) { if (node && node.__h !== h) { node.innerHTML = h; node.__h = h; } }
  function paint() {
    var p = $('entryPanel'), box = p && live() && p.querySelector('.wo-live');
    if (!box || !$('entryLoad') || !$('entryReps') || !box.querySelector('.wo-pair')) return;
    if (!p.dataset.lq) build(p, box);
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
    html(p.querySelector('.lq-ask'), full ? 'All ' + n + ' sets done. Did an extra one? Tap ' + (sledge ? 'how far.' : 'your reps.') : (sledge ? 'How far did you go?' : 'How many reps did you do?') + ' <small>' + (g.side ? 'each side, ' : '') + 'target ' + (sledge ? g.hi + ' m' : q) + '</small>');
    html(p.querySelector('.lq-coach'), a && !full ? '<b>' + E(coach()) + ':</b> effort ' + a.n + '. ' + keep(name, a) + (a.why ? ' ' + E(a.why) : '') : '');
    p.querySelector('.lq-coach').classList.toggle('push', !!(a && a.push && !full));
    /* 7.47.0 the box is required again at effort 9 and up (7.45.0 had made it a tip); below that a heavy set gets the tip */
    var must = !full || mine ? needSpot(name, false) || (wantAll && needSpot(name, true)) : false, sp = p.querySelector('.lq-spot');
    html(sp, must ? '<label><input type="checkbox"> <span>I have a spotter for ' + (wantAll ? 'these sets' : 'this set') + ' <small>required at effort ' + SPOT + ' and up</small></span></label><button type="button" class="alt lq-alone">No spotter? Stay at effort ' + (SPOT - 1) + '</button>'
      : !full && heavy(name, going(name, c)) ? '<p><b>Heavy set.</b> Have a spotter with you, or set the safety bars, if you can.</p>' : '');
    sp.classList.toggle('must', must); sp.classList.toggle('ok', must && spotted); var ck = sp.querySelector('input'); if (ck) ck.checked = spotted;
    p.classList.toggle('lq-locked', needSpot(name, false) && !spotted && !(full && !mine));
    var eb = $('entryEffort'); if (a && !mine && document.activeElement !== eb && +eb.value !== a.n) eb.value = a.n;
    var w = num('entryLoad'), msg = p.querySelector('.lq-msg'); if (w != null && /weight|height/.test(msg.textContent)) msg.textContent = '';
    p.querySelectorAll('.lq-boxes button').forEach(function (b) { var on = +b.dataset.h === w; b.className = on ? 'on' : 'alt'; b.setAttribute('aria-pressed', on); });
    var btnAll = p.querySelector('.lq-all'), rem = n - c; var fin = over(name); btnAll.hidden = !(rem > 0) && !fin; btnAll.classList.toggle('alt', !fin);
    /* nothing to rest from before the first set */
    $('entryRest').hidden = !c && !(safe(function () { return restUntil; }, 0) > Date.now());
    html(btnAll, fin ? 'Finish workout' : (c ? (rem === 1 ? 'Last set done' : 'Last ' + rem + ' sets done') : rem === 1 ? 'Set done' : 'All ' + rem + ' sets done') + (w == null || (!w && needsWeight(name)) ? '' : ': ' + measure737.line(measure737.save(name, [{ load: w, reps: q }])[0])));
    /* the set just logged, also after the next exercise has opened */
    var f = p.querySelector('.lq-feel'), t = lastLog && lastLog.date === today() ? sets(lastLog.name) : [], s = t[t.length - 1], fh = '';
    if (s) {
      if (lastLog.name !== name) fh += '<div class="line"><span>' + E(lastLog.name) + ' set ' + t.length + ' \u00b7 ' + show(s) + (lastLog.best && lastLog.best.endsWith('\u00d7 ' + measure737.count(s)) && t.filter(function (x) { return measure737.count(x) === measure737.count(s) && amt(x) === amt(s); }).length === 1 ? ' <b class="up560">\ud83c\udfc6 ' + E(lastLog.best.split(':')[0]) + '</b>' : '') + '</span><button type="button" class="alt" data-undo="' + E(lastLog.name) + '">Undo</button></div>';
      if (s.aim) fh += '<p>How did that set feel? <small>optional</small></p><div class="lq-felt">' + [[-1, 'Easier'], [0, 'About right'], [1, 'Harder']].map(function (x) { var on = !s.auto && s.felt === x[0]; return '<button type="button" class="' + (on ? 'on' : 'alt') + '" aria-pressed="' + on + '" data-feel="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    }
    html(f, fh);
    var wu = p.querySelector('.lq-warm .wu687'), k = wu ? wu.querySelectorAll('button.wu693').length : 0, warm = p.querySelector('.lq-warm');
    warm.hidden = !wu; html(warm.querySelector('summary'), wu && c ? 'Warm-ups logged' : 'Warm-up sets' + (k ? ' <small>' + k + (wu.dataset.effort ? '' : ' suggested') + (wu.dataset.effort ? ' \u00b7 effort ' + wu.dataset.effort.replace(' to ', '\u2013') : '') + '</small>' : ''));
  }
  app.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('#entryPanel.lq button'); if (!b) return;
    if (b.dataset.r && b.closest('.lq-chips')) return tapReps(+b.dataset.r);
    if (b.classList.contains('lq-other')) { other = !other; paint(); if (other) { var r = $('entryReps'); r.focus(); safe(function () { r.select(); }); } return; }
    if (b.classList.contains('lq-alone')) { alone = entryExercise; mine = spotted = wantAll = false; $('entryEffort').value = SPOT - 1; var mm = app.querySelector('.lq-msg'); if (mm) mm.textContent = ''; return paint(); }
    if (b.dataset.feel) return feel(+b.dataset.feel);
    if (b.dataset.undo) return undo(b.dataset.undo);
  });
  app.addEventListener('change', function (ev) {
    if (!ev.target.closest || !ev.target.closest('.lq-spot')) return;
    spotted = ev.target.checked; var m = app.querySelector('.lq-msg'); if (m && spotted) m.textContent = ''; paint();
  });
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
    var id = live() ? entryExercise : '', changed = false; if (id !== shown) { shown = id; mine = other = spotted = wantAll = false; alone = ''; changed = !!id; }
    safe(paint);
    /* short phones: start at the exercise so the rep buttons are in view */
    if (changed && window.innerHeight < 760) { var p = $('entryPanel'); if (p && p.dataset.lq) window.scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + window.scrollY - 6) }); }
  }
  var q = 0;
  new MutationObserver(function () { if (q || !$('entryPanel')) return; q = requestAnimationFrame(function () { q = 0; sync(); setTimeout(sync, 60); }); }).observe(app, { childList: true, subtree: true });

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
    setInterval(function () { safe(restTick); }, 200);
    document.addEventListener('click', function () { if (live()) timer551._t.prime(); }, true);
  }

  var css = el('style'); css.textContent =
    '#entryPanel.lq>h2{display:flex;justify-content:space-between;font-size:16px;margin:0 0 2px;color:var(--k-b9cabe,#b9cabe)}' +
    '#app #entryPanel.lq .visual-movement-photo{height:132px!important;min-height:0!important;aspect-ratio:auto!important;object-fit:cover}' +
    '@media(max-height:759px){#app #entryPanel.lq .visual-movement-photo{height:88px!important}}' +
    '#app .lq .wo-live{gap:9px}#app .lq p.lq-coach{margin:0;font-size:16px;line-height:1.4;color:var(--k-dfeae2,#dfeae2)}.lq-coach b{color:var(--k-a5ef91,#a5ef91)}#app .lq p.lq-coach.push{background:var(--k-22382a,#22382a);border-left:4px solid var(--k-a5ef91,#a5ef91);border-radius:12px;padding:8px 12px}.lq-coach:empty,.lq-msg:empty,.lq-feel:empty,.lq-lines:empty,.lq-last:empty,.lq-spot:empty{display:none}' +
    '#app .lq .lq-spot p{margin:0;font-size:17px;color:var(--k-ffd27a,#ffd27a)}#app .lq .lq-spot.must{border:2px solid var(--k-f5a83a,#f5a83a);border-radius:14px;padding:4px 12px}#app .lq .lq-spot.ok{border-color:var(--k-a5ef91,#a5ef91)}#app .lq .lq-spot.ok .lq-alone,#app .lq .lq-spot.ok small{display:none}#app .lq .lq-spot small{display:block;font-size:14px;font-weight:400;color:var(--k-ffd27a,#ffd27a)}#app .lq .lq-spot label{display:flex;align-items:center;gap:12px;margin:0;min-height:44px;font-size:17px;font-weight:700;color:var(--k-ffffff,#fff)}#app .lq .lq-spot input{width:28px;height:28px;min-height:0;margin:0;flex:none;accent-color:var(--k-a5ef91,#a5ef91)}#app .lq .lq-alone{margin:2px 0 4px;width:100%;min-height:40px;padding:4px 0;font-size:15px;text-align:center}#app .lq.lq-locked .lq-chips button[data-r],#app .lq.lq-locked .wo-log{opacity:.45}' +
    '#app .lq .lq-weight{display:grid;grid-template-columns:60px 1fr 60px;gap:10px;align-items:stretch}#app .lq .lq-weight label{padding:5px 12px 0;text-align:center;margin:0}#app .lq .lq-weight input{text-align:center;margin:0;min-height:38px;padding:0}#app .lq .lq-step{margin:0;width:auto;font-size:28px;line-height:1;padding:0;min-height:60px}' +
    '#app .lq .lq-rack>span{display:block;font-size:15px;color:var(--k-a6b9ad,#a6b9ad);margin:0 0 5px}#app .lq .lq-plates{display:grid;grid-template-columns:1fr 1.45fr repeat(4,1fr);gap:6px}#app .lq .lq-plates button{margin:0;padding:0;min-height:46px;width:auto;font-size:16px;white-space:nowrap}#app .lq .pl691{margin:0}#app .lq .pl691+.lq-rack>span{display:none}' +
    '#app .lq .lq-boxes{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#app .lq .lq-boxes button{margin:0;padding:0;min-height:46px;width:auto;font-size:16px;white-space:nowrap}' +
    '#app .lq p.lq-ask{margin:2px 0 0;font-size:17px;font-weight:700}#app .lq .lq-chips{display:grid;grid-template-columns:repeat(5,minmax(0,1fr)) 1.3fr;gap:7px}#app .lq .lq-chips button{margin:0;padding:0;min-height:58px;width:auto;font-size:21px}#app .lq .lq-chips .lq-other{font-size:15px}#app .lq .lq-chips.far button{font-size:17px;white-space:nowrap}#app .lq .lq-chips.far .lq-other{font-size:15px}' +
    '#app .lq .lq-own{display:none}#app .lq.lq-typing .lq-own{display:grid;grid-template-columns:1fr 1.4fr;gap:10px}#app .lq .lq-own label{background:var(--k-142019,#142019);border:1px solid var(--k-304238,#304238);border-radius:14px;padding:6px 12px 0;margin:0;font-size:15px}#app .lq .lq-own input{font-size:24px;font-weight:700;border:0;background:transparent;margin:0;padding:0;min-height:42px}#app .lq .lq-own .wo-log{margin:0}' +
    '#app .lq p.lq-msg{margin:0;color:var(--k-ffd27a,#ffd27a);font-size:16px}#app .lq .wo-live #entryRest{padding:9px;min-height:0;font-size:19px}' +
    '#app .lq .lq-warm{border:1px solid var(--k-3a5545,#3a5545);border-left:4px solid var(--k-f5a83a,#f5a83a);border-radius:14px;padding:0 12px;margin:0}#app .lq .lq-warm>summary{min-height:44px;display:flex;align-items:center;gap:8px;font-size:16px;margin:0}.lq-warm>summary small{white-space:nowrap;color:var(--k-a6b9ad,#a6b9ad)}#app .lq .lq-warm .wu687{border:0;background:none;padding:0 0 10px;margin:0}' +
    '#app .lq-warm .wu687:has(.wu693-own)>b{display:none}#app .lq-warm .wu687:has(.wu693-own)>b+small{margin:0}#app .lq .lq-feel p{margin:2px 0 6px;font-size:16px}.lq-feel small,.lq-ask small{color:var(--k-a6b9ad,#a6b9ad);font-weight:400}#app .lq .lq-felt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}#app .lq .lq-felt button{margin:0;padding:4px;min-height:46px;width:auto;font-size:15px}#app .lq .lq-all{margin:0}#app .lq [hidden]{display:none!important}';
  document.head.append(css);
  window.liveQuick725 = { aim: aim, warm: warm, free: free, bar: bar, needsWeight: needsWeight, body: body, guess: guess, paint: paint, plain: plain };
  sync();
})();
