/* Rep Your World 7.45.0 Training that progresses (Release 6 of the setup-findings plan).
   Loaded last. Everything here is for coach-planned days (push, pull, lower, upper, full, posterior); days a person built
   themselves have their own names and never come through here.
   1. Smaller steps (inc594 in features.js): +5 lb on barbell lifts, +2.5 lb on dumbbells under 25 lb and +5 above, 10 lb only
      on a heavy leg press. The weight holds when a check-in says drained or sore, or when a lighter session is on.
   2. Rotation: every 17 days (2 to 3 weeks) up to two small moves a day swap to a close cousin (exerciseAlternatives), kept
      inside the person's gear and limits. The main lifts and the first two moves never rotate.
   3. A low or sore check-in offers a lighter session (one set fewer, same weights held) or a shorter one (about 20 minutes)
      for the next training day, one tap, with Undo. S.ease745 = { date, mode, made }.
   4. Week 1 for people who are brand new: 2 sets a move, about 25 minutes of lifting, a note that says so.
   5. First time on a weighted move: a suggested starting weight from body weight, sex and experience, and an
      "I don't know my weight" button that fills it in.
   6. Strength goal choices come from the person's own lifts (or from body weight when nothing is logged), not 225 / 185 / 315.
   7. Moves that break a stated limit (knee, hip, back, ankle, conditions) are swapped or dropped on the way out, and single-leg
      balance moves are left out when a leg or hip limit is ticked. Brand-new lifters never get box jumps.
   8. The water goal follows body size and a training day (until the person types their own).
   (7.45.0 also made the spotter box a tip. Since 7.47.0 it is required again at effort 9: see livequick.js.) */
(function () {
  'use strict';
  if (window.progress745 || typeof exerciseList !== 'function') return;
  var safe = function (f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var LIFT = /^(push|pull|lower|upper|full|posterior)$/;
  var TIMED = /sec|min/i;
  var MAIN = /^(Barbell back squat|Front squat|Deadlift|Barbell bench press|Barbell overhead press|Pull-up|Barbell row|Trap bar deadlift|Leg press|Hip thrust|Barbell hip thrust)$|back-off/i;
  var CORE = /plank|dead bug|bird dog|crunch|hollow|knee raise|leg raise|mountain|twist|pallof|woodchop|rollout|carry|v-up|flutter|sit-up|toes-to-bar|walk|march|swing|jump|sprint/i;
  var BOX = /\b(box|depth)[ -](jump|hop)s?\b|jump squat|plyo/i;
  var ONELEG = /single-leg (romanian|deadlift|squat|rdl|hop|jump|press)|one-leg|pistol|bulgarian|skater|cossack|curtsy|step-?down/i; /* balance holds and single-leg bridges are gentle and stay */
  var LEGLIM = ['knee', 'hip', 'back', 'ankle', 'quad', 'hamstring', 'calf', 'groin', 'cond_arthritis', 'cond_osteo', 'cond_preg'];

  function tdy() { return safe(function () { return today(); }, new Date().toISOString().slice(0, 10)); }
  function add(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dd(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function dow(k) { return (new Date(k + 'T12:00:00').getDay() + 6) % 7; }
  function level() { return safe(function () { var t = S.train537 || {}, l = t.level || ((+S.profile.activity >= 1.55) ? 'some' : 'beginner'); return l === 'exp' && t.adv ? 'adv' : l; }, 'beginner'); }
  function start() {
    var c = [];
    safe(function () { if (S.train537 && /^\d{4}-/.test(S.train537.start)) c.push(S.train537.start); });
    safe(function () { if (S.setup596 && /^\d{4}-/.test(S.setup596.approved)) c.push(S.setup596.approved); });
    safe(function () { if (S.joined734 && /^\d{4}-/.test(S.joined734)) c.push(S.joined734); });
    return c.sort()[0] || '';
  }
  function sinceStart() { var s = start(); return s ? dd(s, tdy()) : -1; }
  function rec() { return safe(function () { return recoveryAdvice(S.recovery && S.recovery[tdy()]); }, 'baseline'); }
  function gear() { return safe(function () { return trainingEquipment(); }, { gear: [], restrictions: [] }); }
  function restr() { return safe(function () { return effectiveGymRestrictions(gear()); }, []); }
  function allowed(n) { return safe(function () { return gymAllows(n, restr()); }, true); }
  function gearOk(req) { var g = new Set(gear().gear || []); return !req || String(req).split('+').every(function (k) { return g.has(k); }); }
  function est(l) { return safe(function () { return intensity550.est(l); }, l.length * 6); }
  function cell(r) { return String(r).split('|'); }

  /* ---------- the limits and box-jump filter, rotation, week 1, lighter day ---------- */
  function limited() { var r = restr(); return LEGLIM.some(function (k) { return r.indexOf(k) >= 0; }); }
  function ok(n) { if (level() === 'beginner' && BOX.test(n)) return false; if (limited() && ONELEG.test(n)) return false; return allowed(n); }
  /* what is taken out of a finished plan: box jumps for brand-new lifters, single-leg moves with a leg or hip limit */
  function keepRow(n) { return !((level() === 'beginner' && BOX.test(n)) || (limited() && ONELEG.test(n))); }
  function cousins(n) {
    var a = safe(function () { return exerciseAlternatives[n]; }, null) || [];
    return a.map(function (x) { return x[1] || ''; }).filter(function (x, i) { return x && x !== n && gearOk(a[i][0]); });
  }
  function fallbackFor(n) {
    if (/squat|leg press|lunge|step|jump/i.test(n)) return ['Leg press', 'Dumbbell goblet squat', 'Bodyweight squat', 'Glute bridge'];
    if (/deadlift|hinge|good morning/i.test(n)) return ['Hip thrust', 'Glute bridge', 'Cable pull-through', 'Back extension'];
    return [];
  }
  function clean(rows) {
    var names = {}; rows.forEach(function (r) { names[cell(r)[0]] = 1; });
    var out = [];
    rows.forEach(function (r) {
      var p = cell(r), n = p[0];
      if (keepRow(n)) { out.push(r); return; }
      var rep = cousins(n).concat(fallbackFor(n)).filter(function (x) { return !names[x] && ok(x) && gearOk(safe(function () { return self543._t.LIB.find(function (y) { return y[0] === x; })[2]; }, '')); })[0];
      if (rep) { names[rep] = 1; var q = p.slice(); q[0] = rep; if (TIMED.test(p[2]) !== TIMED.test(q[2] || '')) q[2] = p[2]; out.push(q.join('|')); }
    });
    return out.length ? out : rows;
  }
  var CYCLE = 17;
  function lib(n) { return safe(function () { return self543._t.LIB.find(function (y) { return y[0] === n; }); }, null); }
  /* close cousins from the exercise library: same body part, gear the person has, nothing their limits rule out */
  var HARD = /wrist|neck|reverse|pendlay|snatch|clean|nordic|hanging|pistol|zercher|good morning|deadlift|squat|bulgarian|jump|press-?up|muscle-?up|weighted/i;
  var WEAK = /band|prone|backpack|self-resisted|bodyweight|inverted|wall|chair|towel/i;
  var CLS = [/row\b/i, /pull-?down|pull-?up|chin-?up/i, /press|push-?up|dip/i, /\bfl(y|ye)s?\b|pec deck/i, /raise/i, /curl/i, /extension|pushdown|kickback|skull/i, /lunge|squat|step-up|leg press/i, /thrust|bridge|pull-through|hinge|back extension/i, /calf/i, /shrug|face pull|pull-apart/i];
  function cls(n) { for (var i = 0; i < CLS.length; i++) if (CLS[i].test(n)) return i; return -1; }
  function pool(nm, names) {
    var me = lib(nm), c = cls(nm); if (!me || me[1] > 5 || c < 0) return [];
    var side = /side/.test(me[3] || ''), lv = level(), g = gear().gear || [], rich = g.indexOf('dumbbells') >= 0 || g.indexOf('machines') >= 0 || g.indexOf('cable') >= 0;
    return safe(function () { return self543._t.LIB; }, []).filter(function (x) {
      if (x[0] === nm || x[1] !== me[1] || cls(x[0]) !== c || names[x[0]] || TIMED.test(x[3] || '') || /side/.test(x[3] || '') !== side) return false;
      if (HARD.test(x[0]) || (rich && WEAK.test(x[0]))) return false;
      if ((lv === 'beginner' || lv === 'some') && /barbell|trapbar|landmine|smith/.test(x[2] || '')) return false;
      return gearOk(x[2]) && ok(x[0]);
    }).map(function (x) { return x[0]; });
  }
  function rotate(k, rows) {
    var d = sinceStart(); if (d < 0) return rows;
    var blk = Math.floor(d / CYCLE); if (blk < 1 || rows.length < 4) return rows;
    var names = {}; rows.forEach(function (r) { names[cell(r)[0]] = 1; });
    var out = rows.slice(), n = 0;
    for (var i = rows.length - 1; i >= 2 && n < 2; i--) {
      var p = cell(rows[i]), nm = p[0];
      if (MAIN.test(nm) || CORE.test(nm) || TIMED.test(p[2]) || /step-up|walkout/i.test(nm)) continue;
      var opts = [nm].concat(pool(nm, names));
      if (opts.length < 2) continue;
      var pick = opts[(blk + i) % opts.length];
      if (pick !== nm) { names[pick] = 1; p[0] = pick; out[i] = p.join('|'); }
      n++;
    }
    return out;
  }
  function week1() {
    if (level() !== 'beginner' || !safe(function () { return S.train537.lvAsked; }, 0)) return false; /* only when they said they are brand new */
    var d = sinceStart(); return d >= 0 && d < 7;
  }
  /* which part of the body a move is for, so a short list keeps its balance */
  function part(n) {
    if (/plank|dead bug|bird dog|crunch|balance|pallof|carry|hollow|sit-up/i.test(n)) return 'core';
    if (/squat|lunge|leg|deadlift|thrust|bridge|calf|step|sit-to-stand|glute/i.test(n)) return 'legs';
    if (/row|pull|curl|face|lat\b/i.test(n)) return 'pull';
    if (/press|push|fly|dip|triceps|raise/i.test(n)) return 'push';
    return 'other';
  }
  /* week 1: two sets a move, a few moves with each part of the body once before any repeats */
  function gentle(rows) {
    var take = [], seen = {}, left = rows.map(function (r, i) { return { r: r, i: i, p: part(cell(r)[0]) }; });
    function fits(list) { return est(list.map(function (x) { return x.r; })) <= 26; }
    while (left.length && take.length < 5) {
      var k = left.findIndex(function (x) { return !seen[x.p] && /^(legs|push|pull)$/.test(x.p); }); // 7.48.1 these three first: a row could be left out for a core move
      if (k < 0) k = left.findIndex(function (x) { return !seen[x.p]; }); if (k < 0) k = 0;
      var next = left.splice(k, 1)[0];
      var cand = take.concat([next]).map(function (x) { var p = cell(x.r); p[1] = Math.min(+p[1] || 2, 2); return { r: p.join('|'), i: x.i, p: x.p }; });
      if (take.length >= 3 && !fits(cand)) break;
      take = cand; seen[next.p] = 1;
    }
    var out = take.sort(function (a, b) { return a.i - b.i; }).map(function (x) { return x.r; });
    /* 7.48.1 the Zen Coach's breathing stays when there's time for it */
    var calm = rows.filter(function (r) { return /breathing/i.test(r) && out.indexOf(r) < 0; })[0];
    if (calm && est(out.concat([calm])) <= Math.max(26, est(rows))) out.splice(Math.min(1, out.length), 0, calm);
    return out;
  }
  function easy() { var e = safe(function () { return S.ease745; }, null); return e && e.date === tdy() ? e : null; }
  function lighten(rows, mode) {
    if (mode === 'short') {
      var o = rows.slice(0, 4).map(function (r) { var p = cell(r); p[1] = Math.min(+p[1] || 2, 2); return p.join('|'); });
      while (o.length > 2 && est(o) > 16) o.pop();
      return o;
    }
    return rows.map(function (r) { var p = cell(r), s = +p[1] || 2; if (!TIMED.test(p[2]) || s > 2) p[1] = Math.max(2, s - 1); return p.join('|'); });
  }
  var inside = false, base = exerciseList;
  window.exerciseList = exerciseList = function (k) {
    var rows = base.apply(this, arguments);
    if (inside || !LIFT.test(k) || !Array.isArray(rows) || !rows.length) return rows;
    inside = true;
    try {
      var r = rows;
      r = safe(function () { return clean(r); }, r);
      r = safe(function () { return rotate(k, r); }, r);
      if (week1()) r = safe(function () { return gentle(r); }, r);
      var e = easy(); if (e) r = safe(function () { return lighten(r, e.mode); }, r);
      r = safe(function () { return liftplan690.ownWeight(k, r); }, r); // 7.53.1 last, so every other rule still sees back-off sets
      return r;
    } finally { inside = false; }
  };

  /* ---------- the next training day, and the lighter-day offer ---------- */
  function trained(date) { return safe(function () { return Object.keys(S.setDetails || {}).some(function (k) { return k.indexOf(date + '|') === 0; }); }, false); }
  function nextDay() {
    var t = tdy(), sch = safe(function () { return schedule(); }, []);
    for (var i = 0; i < 7; i++) { var d = add(t, i), ty = sch[dow(d)]; if (LIFT.test(ty) && (i > 0 || !trained(d))) return { date: d, name: i === 0 ? 'today' : i === 1 ? 'tomorrow' : new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long' }) }; }
    return null;
  }
  function lowWhy() {
    var t = tdy(), c = safe(function () { return S.checkin518 && S.checkin518[t]; }, null), r = safe(function () { return S.recovery && S.recovery[t]; }, null);
    if (r && r.pain) return '';
    if (c && Number(c.energy) <= 2) return Number(c.energy) === 1 ? 'drained' : 'low on energy';
    /* 7.59.0 sore in one place: the lifts that use it keep their weight (coachknows.js), so the whole session needn't get easier */
    if (c && c.ache === 'Sore' && Array.isArray(c.where) && c.where.length && c.where[0] !== 'all') return '';
    if (c && c.ache === 'Sore') return 'sore';
    if (r && (r.energy <= 2 || r.soreness >= 4)) return r.soreness >= 4 ? 'sore' : 'low on energy';
    return '';
  }
  function setEase(mode) {
    var n = nextDay(); if (!n) return;
    S.ease745 = { date: n.date, mode: mode, made: tdy() }; safe(save); safe(render);
  }
  function undoEase() { S.ease745 = null; S.easeNo745 = tdy(); safe(save); safe(render); }
  function dismiss() { S.easeNo745 = tdy(); safe(save); safe(render); }
  /* 7.48.0 the same minutes as Today and Workout, not a fixed "about 25" */
  function mins(n) {
    var m = safe(function () { return n && n.name === 'today' ? fuller539.minutes(schedule()[dow(n.date)]) : 0; }, 0);
    return m ? ', about ' + m + ' minutes with the warm-up and stretch' : '';
  }
  function cardHtml() {
    var e = safe(function () { return S.ease745; }, null), t = tdy();
    if (e && e.date >= t) {
      var nm = e.date === t ? 'today' : e.date === add(t, 1) ? 'tomorrow' : new Date(e.date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long' });
      return '<h3>' + (e.mode === 'short' ? 'A shorter session' : 'A lighter session') + ' ' + nm + '</h3><p>' + (e.mode === 'short' ? 'About 20 minutes: your first moves, 2 sets each.' : 'One set fewer on each move, and the same weights as last time.') + ' Your coach will not push the weight up.</p><button class="alt wide" onclick="progress745.undo()">Undo</button>';
    }
    var why = lowWhy(), n = nextDay();
    if (why && n && S.easeNo745 !== t) return '<h3>You checked in ' + why + '</h3><p>Want an easier session ' + n.name + '? Same moves, no jump in weight.</p><div class="p745-b"><button onclick="progress745.set(\'light\')">Lighter session</button><button class="alt" onclick="progress745.set(\'short\')">Shorter, about 20 min</button><button class="alt" onclick="progress745.no()">Not now</button></div>';
    if (week1() && !(safe(function () { return S.wk1Hide745 === t; }, false))) return '<h3>Week 1 is lighter on purpose</h3><p>Two sets a move' + mins(n) + '. Learn the moves first. From week 2 your coach adds sets and weight.</p>';
    return '';
  }
  /* 7.47.0 on Today the offer goes in the one message place (nudge.js), and what was chosen is a line on the workout card */
  function offer() { var e = safe(function () { return S.ease745; }, null); return e && e.date >= tdy() ? '' : lowWhy() ? cardHtml().replace(/^<h3>Week 1.*$/, '') : ''; }
  function line() {
    var e = safe(function () { return S.ease745; }, null), t = tdy();
    if (e && e.date === t) return (e.mode === 'short' ? 'Shorter today: first moves, 2 sets each.' : 'Lighter today: one set fewer on each move.') + ' <button class="p745-u" onclick="progress745.undo()">Undo</button>';
    if (e && e.date > t) return (e.mode === 'short' ? 'Shorter' : 'Lighter') + ' session set for ' + (e.date === add(t, 1) ? 'tomorrow' : new Date(e.date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long' })) + '. <button class="p745-u" onclick="progress745.undo()">Undo</button>';
    return week1() ? 'Week 1 is lighter on purpose: two sets a move.' : '';
  }
  function card() {
    var app = document.getElementById('app'); if (!app) return;
    var old = app.querySelector('.rd.p745'); if (old) old.remove();
    if (safe(function () { return tab; }, '') !== 'Workout') return;
    var h = cardHtml(); if (!h) return;
    var d = document.createElement('section'); d.className = 'rd p745'; d.innerHTML = h;
    var first = app.querySelector('.rd') || app.firstElementChild;
    if (first) first.before(d); else app.appendChild(d);
  }

  /* ---------- first time on a weighted move: a starting weight ---------- */
  var TAB = [
    [/leg press|hack squat|sled/i, .55, 'm'], [/lat pulldown|pulldown|pull-down/i, .4, 'm'], [/seated (cable )?row|cable row|machine row|chest-supported row|t-bar/i, .38, 'm'],
    [/machine chest press|chest press machine|machine press/i, .33, 'm'], [/shoulder press machine|machine shoulder/i, .22, 'm'], [/leg extension/i, .28, 'm'], [/curl.*(machine|seated|lying)|(seated|lying) .*curl|hamstring curl|leg curl/i, .25, 'm'],
    [/calf raise/i, .4, 'm'], [/chest fly|pec deck|machine fly|reverse fly machine/i, .22, 'm'], [/triceps pushdown|pushdown|rope/i, .2, 'm'], [/face pull/i, .14, 'm'], [/assisted/i, .4, 'm'],
    [/barbell back squat|front squat|zercher|smith.*squat/i, .35, 'b'], [/barbell bench|bench press.*barbell/i, .3, 'b'], [/deadlift|rack pull/i, .5, 'b'], [/hip thrust/i, .4, 'b'],
    [/barbell row|bent-over/i, .3, 'b'], [/overhead press|military/i, .22, 'b'], [/barbell|ez-?bar/i, .2, 'b'],
    [/dumbbell (bench|chest|floor|incline)|incline dumbbell|dumbbell fly/i, .14, 'd'], [/dumbbell (shoulder|overhead)|arnold/i, .1, 'd'], [/dumbbell row|single-arm/i, .16, 'd'], [/romanian|goblet|split squat|lunge|step-up|squat/i, .14, 'd'],
    [/lateral raise|front raise|rear delt/i, .045, 'd'], [/curl|extension|skull|kickback/i, .08, 'd'], [/kettlebell/i, .14, 'd']
  ];
  var LVL = { beginner: 1, some: 1.3, exp: 1.8, adv: 2.3 };
  function round(w, kind) { if (kind === 'd') return w < 20 ? Math.max(2.5, Math.round(w / 2.5) * 2.5) : Math.round(w / 5) * 5; return Math.max(5, Math.round(w / 5) * 5); }
  /* 7.53.1 by what you hold. "Dumbbell Romanian deadlift" used to match the barbell deadlift first, and the screen then said
     "in each hand": 215 lb a hand. A barbell only takes the barbell rows and a dumbbell or kettlebell only the hand-held ones. */
  var HELD = [
    [/[tyw] raise/i, .03], [/lateral raise|front raise|rear delt/i, .045], [/curl|extension|skull|kickback|fly/i, .08], [/shoulder|overhead|arnold|clean|snatch|thruster|renegade/i, .1],
    [/kettlebell deadlift|shrug|farmer|suitcase|calf/i, .2], [/\brow\b|single-arm/i, .16], [/press|romanian|\brdl\b|deadlift|goblet|split squat|lunge|step-up|squat|pullover|swing|hip thrust/i, .14]
  ], ONBAR = [[/romanian|\brdl\b|stiff.?leg/i, .4], [/lunge/i, .2], [/clean|snatch|push press|close-grip bench/i, .25], [/pendlay/i, .3], [/squat/i, .35], [/good morning|curl|shrug/i, .2]];
  function held(name) { var g = safe(function () { return liveQuick725.gear(name); }, ''); return g ? /dumbbells|kettlebell/.test(g) : /dumbbell|kettlebell|\b(db|kb)s?\b/i.test(name); }
  function onBar(name) { return safe(function () { return liveQuick725.bar(name); }, false); }
  function startWeight(name) {
    var bw = +S.profile.weight || 170, sex = S.profile.sex === 'female' ? .65 : 1, f = .2, kind = 'm', d = held(name), b = !d && onBar(name);
    var list = d ? HELD : b ? ONBAR.concat(TAB.filter(function (r) { return r[2] === 'b'; })) : [[/romanian|\brdl\b/i, .14, 'd']].concat(TAB); // equipment not known: the lighter one
    if (/svend/i.test(name)) { f = .05; kind = 'd'; }
    else { if (d) { f = .1; kind = 'd'; } else if (b) kind = 'b'; for (var i = 0; i < list.length; i++) if (list[i][0].test(name)) { f = list[i][1]; kind = d ? 'd' : b ? 'b' : list[i][2]; break; } }
    var w = bw * f * sex * (LVL[level()] || 1);
    if (/ back-off sets$/i.test(name)) w *= .85;
    if (kind === 'b') w = Math.max(45, w);
    w = round(w, kind);
    return { w: w, kind: kind, each: safe(function () { return liveQuick725.hands(name); }, kind === 'd') };
  }
  function weighted(name) {
    if (safe(function () { return liveQuick725.body(name); }, false)) return false;
    if (safe(function () { return measure737.kind(name); }, '')) return false;
    if (safe(function () { return boxJump737.is(name); }, false)) return false;
    return !/plank|hold|carry|walk|stretch|bridge$|crunch|dead bug|bird dog|push-up|pull-up|sit-up|march/i.test(name);
  }
  function sw(name) {
    return '<div class="c560 sw745" style="margin:8px 0"><h4>Not sure what weight?</h4><p>A good place to start: <b>about ' + startWeight(name).w + ' lb' + (startWeight(name).each ? ' in each hand' : '') + '</b>. It should feel light.</p><button class="alt wide" onclick="progress745.fill()">I don\u2019t know my weight: fill it in</button></div>';
  }
  function decorate() {
    var p = document.getElementById('entryPanel'); if (!p) return;
    var box = p.querySelector('.box560'), old = p.querySelector('.sw745');
    var first = box && /First time logging this/.test(box.textContent || '');
    var name = safe(function () { return entryExercise; }, '');
    var want = first && name && weighted(name);
    if (!want) { if (old) old.remove(); return; }
    if (old && old.getAttribute('data-n') === name) return;
    if (old) old.remove();
    box.insertAdjacentHTML('afterend', sw(name)); // 7.49.0 the weight box already starts there, so this is under More
    var ne = p.querySelector('.sw745'); if (ne) ne.setAttribute('data-n', name);
  }
  function fill() {
    var name = safe(function () { return entryExercise; }, ''), s = startWeight(name), i = document.getElementById('entryLoad');
    if (!i) return; i.value = String(s.w); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true }));
    var m = document.querySelector('#entryPanel .lq-msg'); if (m) m.textContent = 'Starting at ' + s.w + ' lb. Change it if it feels too light or too heavy.';
  }

  /* ---------- strength goals from your own numbers ---------- */
  function best(re) {
    var b = 0;
    safe(function () { Object.keys(S.setDetails || {}).forEach(function (k) { var n = k.slice(k.indexOf('|') + 1); if (!re.test(n)) return; (S.setDetails[k] || []).forEach(function (s) { var l = +s.load, r = +s.reps; if (l > 0 && r > 0 && r <= 12) b = Math.max(b, l * (1 + r / 30)); }); }); });
    return b;
  }
  function r5(x) { return Math.max(5, Math.round(x / 5) * 5); }
  function goals() {
    var a = safe(function () { return aims518.strong.presets; }, null); if (!a || a.length < 4) return;
    var bw = +S.profile.weight || 170, sx = S.profile.sex === 'female' ? .7 : 1, lv = { beginner: .75, some: 1, exp: 1.3, adv: 1.6 }[level()] || 1;
    var L = [['Squat', /back squat|front squat|^squat/i, 1.0, 45], ['Bench press', /bench press/i, .75, 45], ['Deadlift', /deadlift/i, 1.25, 65]];
    L.forEach(function (x, i) {
      var mine = best(x[1]), t = mine ? r5(mine * 1.1) : r5(Math.max(x[3], bw * x[2] * sx * lv));
      a[i][0] = x[0] + ' ' + t + ' lb'; a[i][1] = t; a[i][2] = 'lb';
    });
  }

  /* ---------- water that scales ---------- */
  function water() {
    if (typeof waterGoal !== 'function') return;
    var w0 = waterGoal;
    window.waterGoal = waterGoal = function () {
      if (S.hydrationGoal) return w0.apply(this, arguments);
      return safe(function () {
        var kg = (+S.profile.weight || 170) / 2.20462, ml = kg * 33;
        var t = tdy(), ty = safe(function () { return schedule()[dow(t)]; }, 'rest');
        if (ty && ty !== 'rest') ml += 500;
        return Math.max(1500, Math.min(4500, Math.round(ml / 250) * 250));
      }, 2000);
    };
  }

  /* ---------- wiring ---------- */
  var busy = 0;
  function tick() { if (busy) return; busy = requestAnimationFrame(function () { busy = 0; safe(decorate); }); }
  if (typeof render === 'function') {
    var r0 = render;
    window.render = render = function () { safe(goals); var x = r0.apply(this, arguments); safe(card); setTimeout(function () { safe(card); safe(decorate); }, 0); setTimeout(function () { safe(card); safe(decorate); }, 450); return x; };
  }
  safe(water);
  safe(goals);
  var app = document.getElementById('app');
  if (app && window.MutationObserver) new MutationObserver(tick).observe(app, { childList: true, subtree: true });

  window.progress745 = { set: setEase, undo: undoEase, no: dismiss, fill: fill, startWeight: startWeight, nextDay: nextDay, week1: week1, rotate: rotate, clean: clean, easy: easy, lowWhy: lowWhy, offer: offer, line: line, goals: goals, CYCLE: CYCLE };
})();
