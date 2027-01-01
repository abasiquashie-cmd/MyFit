/* 7.6.0 Each coach picks their own exercises, and changes them every 4 weeks.
   Before this, all seven coaches used the same 29 of the app's 210 exercises. Now each coach has preferred
   exercises for every muscle (quads, hamstrings and glutes, chest, back, shoulders, arms, calves, core),
   chosen to fit how they train. The main lifts stay the same so strength progress is easy to see; the other
   exercises rotate every 4-week block. Cardio and mobility days are the coach's own too (incline walks for
   The Beast, runs and rope for The Drill Sergeant, intervals for The Athlete, mostly-easy cardio for The
   Scientist, walks and flows for The Zen Coach...), alternating between two versions in the week.
   Safety stays first: every choice must suit your equipment and movement limits (the next option is used
   otherwise), and brand-new lifters and careful users (65+, health-check yes, pregnancy or recovery) skip the
   most demanding moves. The Personal Trainer's first block is the standard plan. Loaded before coachmethod.js,
   so the coach's sets, reps and effort still apply on top. */
(function () {
  'use strict';
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }

  var LIFT = /^(push|pull|lower|upper|full|posterior)$/;
  /* the job each exercise in the standard plan does */
  var SLOTS = [
    ['quadMain', /^(Barbell back squat|Front squat|Dumbbell goblet squat|Kettlebell goblet squat|Smith machine squat|Box squat|Bodyweight squat|Hack squat)$/],
    ['legPress', /^(Leg press|Single-leg leg press)$/],
    ['quadIso', /^Leg extension$/],
    ['hamCurl', /hamstring curl|leg curl/i],
    ['calf', /calf raise/i],
    ['single', /step-up|lunge|split squat/i],
    ['hingeMain', /^(Deadlift|Trap bar deadlift|Sumo deadlift)$/],
    ['hinge2', /romanian|stiff-leg|good morning|hip hinge/i],
    ['glute', /hip thrust|glute bridge/i],
    ['pressMain', /^(Barbell bench press|Dumbbell bench press|Machine chest press|Smith machine bench press)$/],
    ['pressIncline', /^Incline/],
    ['ohp', /overhead press|shoulder press/i],
    ['lateral', /lateral raise/i],
    ['tri', /triceps|pushdown|skull|dip\b/i],
    ['vertMain', /^(Pull-up|Chin-up|Assisted pull-up|Neutral-grip pull-up)$/],
    ['vert', /pulldown/i],
    ['rowA', /^(Chest-supported row|Barbell row|Dumbbell row|Backpack row|Kettlebell row)$/],
    ['rowB', /^(Cable row|Seated machine row|Resistance band row)$/],
    ['rear', /face pull|rear delt|pull-apart/i],
    ['bi', /curl$/i],
    ['core', /^(Plank|Dead bug|Bird dog|Side plank)$/]
  ];
  var MAIN = { quadMain: 1, hingeMain: 1, pressMain: 1, vertMain: 1 };
  var LIFTER5 = { quadMain: ['Barbell back squat', 'Hack squat', 'Leg press'], hingeMain: ['Trap bar deadlift', 'Deadlift', 'Barbell Romanian deadlift'], pressMain: ['Barbell bench press', 'Dumbbell bench press', 'Machine chest press'], vertMain: ['Pull-up', 'Chin-up', 'Lat pulldown'] };
  /* each coach's choices, in order. '=' keeps the standard plan's exercise.
     Order: The Beast, The Drill Sergeant, The Athlete, The Scientist, The Personal Trainer, The Cheerleader, The Zen Coach */
  var P = {
    quadMain: [['Hack squat', 'Barbell back squat', 'Leg press'], ['Barbell back squat', 'Dumbbell goblet squat'], ['Front squat', 'Barbell back squat', 'Dumbbell goblet squat'], ['Smith machine squat', 'Hack squat', 'Barbell back squat'], ['='], ['Dumbbell goblet squat', 'Kettlebell goblet squat', 'Bodyweight squat'], ['Heel-elevated goblet squat', 'Dumbbell goblet squat', 'Bodyweight squat']],
    legPress: [['Leg press', 'Single-leg leg press'], ['Leg press', 'Walking lunge'], ['Leg press', 'Lateral lunge'], ['Leg press', 'Hack squat'], ['=', 'Hack squat'], ['Leg press', 'Wall sit'], ['Leg press', 'Wall sit']],
    quadIso: [['Leg extension', 'Sissy squat'], ['Leg extension'], ['Cossack squat', 'Leg extension'], ['Leg extension'], ['=', 'Dumbbell split squat'], ['Leg extension', 'Wall sit'], ['Leg extension', 'Cossack squat']],
    hamCurl: [['Lying leg curl', 'Seated hamstring curl'], ['Seated hamstring curl', 'Lying leg curl'], ['Nordic hamstring curl', 'Seated hamstring curl'], ['Seated hamstring curl', 'Lying leg curl'], ['=', 'Lying leg curl'], ['Seated hamstring curl', 'Standing band leg curl'], ['Standing band leg curl', 'Seated hamstring curl', 'Hamstring walkout']],
    calf: [['Standing machine calf raise', 'Seated calf raise', 'Leg press calf raise'], ['Calf raise'], ['Calf raise', 'Leg press calf raise'], ['Standing machine calf raise', 'Seated calf raise'], ['=', 'Seated calf raise'], ['Calf raise', 'Seated calf raise'], ['Calf raise', 'Seated calf raise']],
    single: [['Bulgarian split squat', 'Walking lunge'], ['Walking lunge', 'Dumbbell step-up', 'Reverse lunge', 'Barbell lunge'], ['Bulgarian split squat', 'Lateral lunge', 'Reverse lunge'], ['Bulgarian split squat', 'Dumbbell split squat'], ['=', 'Dumbbell split squat', 'Reverse lunge'], ['Reverse lunge', 'Curtsy lunge', 'Dumbbell step-up'], ['Dumbbell step-up', 'Reverse lunge', 'Lateral lunge']],
    hingeMain: [['Deadlift', 'Barbell Romanian deadlift'], ['Deadlift'], ['Trap bar deadlift', 'Deadlift'], ['Barbell Romanian deadlift', 'Deadlift'], ['='], ['Kettlebell deadlift', 'Dumbbell Romanian deadlift'], ['Kettlebell deadlift', 'Dumbbell Romanian deadlift']],
    hinge2: [['Dumbbell Romanian deadlift', 'Stiff-leg deadlift', 'Cable pull-through', 'Rack pull'], ['Dumbbell Romanian deadlift', 'Good morning', 'Sumo deadlift'], ['Single-leg Romanian deadlift', 'Dumbbell Romanian deadlift'], ['Back extension', 'Cable pull-through'], ['=', 'Barbell Romanian deadlift', 'Single-leg Romanian deadlift'], ['Dumbbell Romanian deadlift', 'Cable pull-through'], ['Cable pull-through', 'Single-leg glute bridge']],
    glute: [['Barbell hip thrust', 'Cable glute kickback', 'Hip abduction machine', 'Hip adduction machine'], ['Hip thrust', 'Glute bridge'], ['Barbell hip thrust', 'Single-leg glute bridge'], ['Barbell hip thrust', 'Hip thrust', 'Reverse hyperextension'], ['=', 'Barbell hip thrust', 'Glute bridge'], ['Glute bridge', 'Frog pump', 'Band lateral walk'], ['Single-leg glute bridge', 'Glute bridge', 'Side-lying hip abduction', 'Reverse hyperextension']],
    pressMain: [['Barbell bench press', 'Machine chest press'], ['Barbell bench press'], ['Incline barbell press', 'Barbell bench press'], ['Smith machine bench press', 'Machine chest press', 'Barbell bench press'], ['='], ['Machine chest press', 'Dumbbell bench press', 'Push-up'], ['Dumbbell floor press', 'Dumbbell bench press', 'Incline push-up']],
    pressIncline: [['Incline dumbbell press', 'Cable crossover', 'Machine chest fly', 'High-to-low cable fly', 'Incline dumbbell fly', 'Decline dumbbell press'], ['Push-up', 'Parallel bar dip', 'Incline dumbbell press', 'Decline push-up'], ['Landmine press', 'Push-up', 'Incline dumbbell press'], ['Incline dumbbell press', 'Low-to-high cable fly', 'Incline machine press', 'Incline dumbbell fly', 'Decline barbell bench press'], ['=', 'Dumbbell bench press', 'Push-up'], ['Push-up', 'Dumbbell fly', 'Incline push-up', 'Standing band chest press'], ['Incline push-up', 'Landmine press', 'Standing band chest press']],
    ohp: [['Machine shoulder press', 'Dumbbell shoulder press', 'Arnold press'], ['Barbell overhead press', 'Pike push-up'], ['Push press', 'Barbell overhead press', 'Landmine press', 'Kettlebell shoulder press'], ['Machine shoulder press', 'Dumbbell shoulder press', 'Smith machine overhead press'], ['=', 'Dumbbell shoulder press'], ['Dumbbell shoulder press', 'Arnold press'], ['Landmine press', 'Dumbbell shoulder press', 'Band shoulder press']],
    lateral: [['Cable lateral raise', 'Lateral raise'], ['Lateral raise'], ['Lateral raise', 'Incline Y raise'], ['Cable lateral raise', 'Lateral raise'], ['=', 'Cable lateral raise'], ['Lateral raise', 'Band lateral raise'], ['Band lateral raise', 'Lateral raise']],
    tri: [['Rope triceps pushdown', 'EZ-bar skull crusher', 'Cable overhead triceps extension', 'Single-arm cable pushdown', 'Dumbbell skull crusher'], ['Close-grip push-up', 'Bench dip', 'Triceps pushdown'], ['Close-grip bench press', 'Parallel bar dip'], ['Cable overhead triceps extension', 'Overhead triceps extension', 'Dumbbell skull crusher'], ['=', 'Overhead triceps extension'], ['Rope triceps pushdown', 'Dumbbell kickback'], ['Band triceps extension', 'Triceps pushdown']],
    vertMain: [['Pull-up', 'Lat pulldown'], ['Pull-up', 'Chin-up', 'Lat pulldown'], ['Pull-up', 'Neutral-grip pull-up', 'Lat pulldown'], ['Lat pulldown', 'Pull-up'], ['='], ['Assisted pull-up', 'Lat pulldown'], ['Lat pulldown', 'Assisted pull-up']],
    vert: [['Close-grip lat pulldown', 'Straight-arm pulldown', 'Single-arm lat pulldown'], ['Chin-up', 'Lat pulldown'], ['Lat pulldown', 'Single-arm lat pulldown', 'Neutral-grip pull-up'], ['Single-arm lat pulldown', 'Close-grip lat pulldown', 'Dumbbell pullover'], ['=', 'Close-grip lat pulldown'], ['Lat pulldown', 'Band pulldown'], ['Lat pulldown', 'Straight-arm pulldown']],
    rowA: [['T-bar row', 'Chest-supported row'], ['Barbell row', 'Inverted row'], ['Pendlay row', 'Dumbbell row'], ['Chest-supported row', 'Seal row'], ['=', 'Dumbbell row'], ['Seated machine row', 'Dumbbell row'], ['Chest-supported row', 'Resistance band row']],
    rowB: [['Single-arm cable row', 'Seated machine row'], ['Inverted row', 'Dumbbell row'], ['Renegade row', 'Single-arm cable row', 'Kettlebell row'], ['Seal row', 'Machine high row'], ['=', 'Seated machine row'], ['Resistance band row', 'Cable row'], ['Resistance band row', 'Cable row']],
    rear: [['Reverse pec deck', 'Cable rear delt fly'], ['Band pull-apart', 'Face pull'], ['Face pull', 'Incline Y raise'], ['Reverse pec deck', 'Cable rear delt fly'], ['=', 'Rear delt fly'], ['Face pull', 'Band pull-apart'], ['Band pull-apart', 'Prone W raise', 'Prone T raise']],
    bi: [['Preacher curl', 'Incline dumbbell curl', 'Cable curl', 'Spider curl', 'Concentration curl', 'Machine biceps curl'], ['Barbell curl', 'Hammer curl'], ['Hammer curl', 'EZ-bar curl', 'Reverse curl'], ['Incline dumbbell curl', 'Preacher curl', 'Spider curl'], ['=', 'Hammer curl', 'Rope hammer curl'], ['Hammer curl', 'Band curl', 'Concentration curl'], ['Band curl', 'Hammer curl']],
    core: [['Cable crunch', 'Hanging leg raise', 'Decline sit-up', 'Cable woodchop', 'Weighted plank'], ['Plank', 'Hollow hold', 'Hanging knee raise', 'V-up', 'Flutter kicks', 'Toes-to-bar'], ['Pallof press', 'Suitcase carry', 'Copenhagen plank', 'Landmine rotation', 'Farmer carry', 'Stir the pot'], ['Cable crunch', 'Ab wheel rollout', 'Reverse crunch', 'Weighted plank'], ['=', 'Dead bug', 'Side plank', 'Reverse crunch', 'Farmer carry'], ['Bicycle crunch', 'Mountain climber', 'Plank', 'Crunch', 'Reverse crunch', 'Russian twist', 'V-up'], ['Dead bug', 'Bird dog', 'Side plank', 'Superman hold', 'Turkish get-up']]
  };
  /* moves that need experience: skipped for brand-new lifters and careful users */
  var HARD = /^(Nordic hamstring curl|Sissy squat|Front squat|Push press|Pendlay row|Renegade row|Copenhagen plank|Ab wheel rollout|Hanging leg raise|Good morning|Parallel bar dip|Cossack squat|Toes-to-bar|Turkish get-up|Stir the pot|Rack pull|Sumo deadlift|Decline barbell bench press|Power clean|Hang clean|Kettlebell snatch|Kettlebell clean and press|Burpee|Battle ropes|Sled push|Sled pull|Wall ball|Dumbbell thruster)$/;
  var NOVICE = /^(Pull-up|Chin-up|Neutral-grip pull-up|Hollow hold|Hanging knee raise|Weighted plank|Decline sit-up)$/;
  var HEAVY = /^(Barbell back squat|Front squat|Deadlift|Trap bar deadlift|Barbell Romanian deadlift|Stiff-leg deadlift|Barbell row|Pendlay row|Barbell overhead press|Push press|Incline barbell press|Barbell hip thrust|Hack squat|Smith machine squat|T-bar row|Rack pull|Sumo deadlift|Decline barbell bench press|Weighted plank)$/;
  /* careful users: if a heavy barbell move is all that's left, these come next */
  var GENTLE = { quadMain: ['Dumbbell goblet squat', 'Leg press', 'Box squat'], hingeMain: ['Dumbbell Romanian deadlift', 'Kettlebell deadlift', 'Glute bridge'], hinge2: ['Dumbbell Romanian deadlift', 'Cable pull-through', 'Glute bridge'], glute: ['Glute bridge', 'Hip thrust'], rowA: ['Chest-supported row', 'Seated machine row', 'Resistance band row'], ohp: ['Dumbbell shoulder press', 'Seated shoulder press'], pressMain: ['Dumbbell bench press', 'Machine chest press', 'Push-up'], pressIncline: ['Incline dumbbell press', 'Incline push-up'] };
  var CORE_REPS = { 'Cable crunch': '12\u201315', 'Hanging leg raise': '8\u201312', 'Hanging knee raise': '10\u201312', 'Hollow hold': '20\u201330 sec', 'Pallof press': '10/side', 'Suitcase carry': '30 sec/side', 'Copenhagen plank': '20 sec/side', 'Ab wheel rollout': '8\u201310', 'Dead bug': '10/side', 'Bird dog': '8/side', 'Side plank': '30 sec/side', 'Bicycle crunch': '12/side', 'Mountain climber': '30 sec', 'Plank': '30\u201345 sec',
    'Decline sit-up': '10\u201315', 'Cable woodchop': '10/side', 'Weighted plank': '30 sec', 'V-up': '10\u201312', 'Flutter kicks': '30 sec', 'Toes-to-bar': '6\u201310', 'Landmine rotation': '8/side', 'Farmer carry': '40 sec', 'Stir the pot': '8/side', 'Crunch': '15\u201320', 'Reverse crunch': '12\u201315', 'Russian twist': '12/side', 'Superman hold': '20\u201330 sec', 'Turkish get-up': '3/side' };
  var SIDE = /^(Single-|Bulgarian|Dumbbell split squat|Walking lunge|Reverse lunge|Lateral lunge|Curtsy lunge|Barbell lunge|Dumbbell step-up|Cossack|Single-arm|Renegade|Copenhagen|Suitcase|Pallof|Side plank|Bird dog|Dead bug|Concentration|Dumbbell kickback|Cable glute kickback|Single-leg)/;

  function style() { return safe(function () { return coachMethod730.style(); }, safe(function () { return activeCoach(); }, 4)); }
  function lib(n) { return safe(function () { return self543._t.LIB.find(function (y) { return y[0] === n; }) || null; }, null); }
  function gear() { return new Set(safe(function () { return trainingEquipment().gear; }, []) || []); }
  function can(n) {
    var x = lib(n); if (!x) return false;
    var g = gear();
    if (x[2] && !String(x[2]).split('+').every(function (k) { return g.has(k); })) return false;
    return safe(function () { return gymAllows(n, effectiveGymRestrictions(trainingEquipment())); }, true);
  }
  function level() { return safe(function () { var t = S.train537 || {}; return t.level || 'beginner'; }, 'beginner'); }
  function careful() {
    if (safe(function () { return +S.profile.age >= 65; }, false)) return true;
    if (safe(function () { return ((S.health680 || {}).yes || []).some(function (k) { return k && k !== 'none'; }); }, false)) return true;
    if (safe(function () { return !!(S.care686 && S.care686.preg); }, false)) return true;
    return safe(function () { return !!(window.bodyFocus700 && bodyFocus700.postpartum()); }, false);
  }
  function viewDate() { return safe(function () { return day(); }, null) || safe(function () { return today(); }, '2026-01-01'); }
  function block() {
    var s = safe(function () { return goal518().startDate; }, null); if (!s) return 0;
    var d = (new Date(viewDate() + 'T12:00:00') - new Date(s + 'T12:00:00')) / 864e5;
    return d > 0 ? Math.floor(d / 28) : 0;
  }
  function blockEnds() {
    var s = safe(function () { return goal518().startDate; }, null); if (!s) return null;
    var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + 28 * (block() + 1)); return d;
  }
  function slotOf(n) { for (var i = 0; i < SLOTS.length; i++) if (SLOTS[i][1].test(n)) return SLOTS[i][0]; return null; }
  function allowed(n, st) {
    if (!can(n)) return false;
    var c = careful(), b = level() === 'beginner';
    if ((c || b) && HARD.test(n)) return false;
    if (b && NOVICE.test(n)) return false;
    if (c && HEAVY.test(n) && st !== 4) return false;
    return true;
  }
  function reps(to, from) {
    var base = from.r;
    if (CORE_REPS[to] && (slotOf(from.n) === 'core' || /sec/.test(base) !== /sec/.test(CORE_REPS[to]))) return CORE_REPS[to];
    var x = lib(to), timed = /sec|min/.test(base), tTimed = x && /sec|min/.test(x[3]);
    if (timed !== !!tTimed) return x ? x[3] : base;
    var side = SIDE.test(to);
    if (side && !/\/side/.test(base) && !timed) return base + '/side';
    if (!side && /\/side/.test(base)) return base.replace('/side', '');
    return base;
  }
  function parse(r) { var a = String(r).split('|'); return { n: a[0], s: a[1], r: a[2] || '', raw: r, ok: a.length >= 3 }; }

  /* 7.6.2 beginners and careful users get the easier version of moves that are too hard at the start */
  var EASY = {
    'Push-up': ['Incline push-up', 'Machine chest press', 'Dumbbell bench press'], 'Decline push-up': ['Incline push-up'],
    'Close-grip push-up': ['Triceps pushdown', 'Band triceps extension', 'Overhead triceps extension'], 'Bench dip': ['Triceps pushdown', 'Band triceps extension'],
    'Inverted row': ['Seated machine row', 'Cable row', 'Dumbbell row', 'Resistance band row'], 'Pike push-up': ['Dumbbell shoulder press', 'Band shoulder press'],
    'Bulgarian split squat': ['Dumbbell split squat', 'Reverse lunge', 'Dumbbell step-up'], 'Hollow hold': ['Dead bug'], 'V-up': ['Dead bug', 'Reverse crunch'],
    'Flutter kicks': ['Dead bug'], 'Hanging knee raise': ['Reverse crunch', 'Dead bug'], 'Mountain climber': ['Dead bug', 'Plank']
  };
  function easier(k, rows) {
    if (!(level() === 'beginner' || careful())) return rows;
    var used = {}, single = 0;
    rows.forEach(function (r) { used[String(r).split('|')[0]] = 1; });
    var out = [];
    rows.forEach(function (r) {
      var x = parse(r); if (!x.ok) { out.push(r); return; }
      var alt = EASY[x.n];
      if (alt) { var to = alt.filter(function (n) { return !used[n] && can(n); })[0]; if (to) { delete used[x.n]; used[to] = 1; r = to + '|' + x.s + '|' + reps(to, x); x = parse(r); } }
      if (slotOf(x.n) === 'single' && ++single > 1) return; // one single-leg move a day while learning
      out.push(r);
    });
    /* keep the session a manageable length while learning: at most 7 moves from the coach */
    if (out.length > 7) { var core = out.filter(function (r) { return slotOf(parse(r).n) === 'core'; })[0]; out = out.slice(0, core && out.slice(0, 7).indexOf(core) < 0 ? 6 : 7).concat(core && out.slice(0, 7).indexOf(core) < 0 ? [core] : []); }
    return out;
  }
  /* one row in the coach's style (used for body focus extras added later in the chain) */
  function styleRow(k, row, others) {
    var st = style(), base = (others || []).slice(), res = core(k, base.concat([row]), true);
    var r = res[base.length] || row;
    if (level() === 'beginner' || careful()) {
      var x = parse(r), alt = EASY[x.n];
      if (alt && x.ok) { var to = alt.filter(function (n) { return base.map(function (q) { return parse(q).n; }).indexOf(n) < 0 && can(n); })[0]; if (to) r = to + '|' + x.s + '|' + reps(to, x); }
    }
    return safe(function () { return coachMethod730.styleRow(st, r); }, r);
  }

  function swap(k, rows) { return LIFT.test(k) && Array.isArray(rows) && rows.length ? easier(k, core(k, rows)) : rows; }
  function core(k, rows, noExtras) {
    if (!LIFT.test(k) || !Array.isArray(rows) || !rows.length) return rows;
    var st = style(), b = block(), used = {}, count = {};
    var xs = rows.map(parse);
    xs.forEach(function (x) { used[x.n] = 1; });
    /* a strength program (heavy main lifts with back-off sets) keeps its barbell lifts as written */
    var strength = xs.some(function (x) { return /back-off sets$/.test(x.n); });
    return xs.map(function (x) {
      if (!x.ok) return x.raw;
      if (/back-off sets$/.test(x.n)) return x.raw;
      var sl = slotOf(x.n); if (!sl || !P[sl]) return x.raw;
      if (strength && (MAIN[sl] || sl === 'ohp')) return x.raw;
      var list = (P[sl][st] || ['=']).map(function (n) { return n === '=' ? x.n : n; });
      /* 7.6.4 The Cheerleader keeps short sessions, but an experienced lifter gets real main lifts */
      if (st === 5 && MAIN[sl] && /^(exp|adv)$/.test(level()) && LIFTER5[sl]) list = LIFTER5[sl].slice();
      var c = careful() && st !== 4;
      if (c && HEAVY.test(x.n)) list = list.filter(function (n) { return n !== x.n; });
      var occ = count[sl] = (count[sl] || 0) + 1;
      var start = MAIN[sl] ? 0 : (b + occ - 1 + (sl === 'core' && (st !== 4 || b > 0) ? Math.max(0, DAYS.indexOf(k)) : 0)) % list.length;
      for (var i = 0; i < list.length; i++) {
        var n = list[(start + i) % list.length];
        if (n === x.n) return x.raw;
        if (used[n] || !allowed(n, st)) continue;
        delete used[x.n]; used[n] = 1;
        return n + '|' + x.s + '|' + reps(n, x);
      }
      if (c && HEAVY.test(x.n)) {
        var alt = (GENTLE[sl] || []).filter(function (n) { return !used[n] && can(n); })[0];
        if (alt) { delete used[x.n]; used[alt] = 1; return alt + '|' + x.s + '|' + reps(alt, x); }
      }
      return x.raw;
    }).concat(noExtras ? [] : extras(k, st, b, used, xs.length));
  }
  /* 7.6.1 extra work some coaches add: The Drill Sergeant's conditioning finisher, The Beast's shrugs on back days */
  var FINISH = [['Burpee', '3', '10'], ['Dumbbell thruster', '3', '10'], ['Battle ropes', '3', '30 sec'], ['Kettlebell clean and press', '3', '8/side'], ['Sled push', '3', '20 m'], ['Wall ball', '3', '12'], ['Mountain climber', '3', '30 sec'], ['Jump squat', '3', '10']];
  var DAYS = ['lower', 'push', 'pull', 'posterior', 'upper', 'full'];
  function extras(k, st, b, used, len) {
    var c = careful(), beg = level() === 'beginner', o = [];
    if (st === 1 && !c && !beg && len <= 6) { // only when there's room: keeps the session a sensible length
      var start = (b * 2 + DAYS.indexOf(k)) % FINISH.length;
      for (var i = 0; i < FINISH.length; i++) {
        var f = FINISH[(start + i) % FINISH.length];
        if (!used[f[0]] && can(f[0])) { o.push(f.join('|')); break; }
      }
    }
    if (st === 0 && /^(pull|upper)$/.test(k) && !c && len <= 6) {
      var sh = (b % 2 ? ['Dumbbell shrug', 'Barbell shrug'] : ['Barbell shrug', 'Dumbbell shrug']).filter(function (n) { return !used[n] && can(n); })[0];
      if (sh) o.push(sh + '|3|10\u201315');
    }
    return o;
  }

  /* ---------- cardio and mobility days ---------- */
  function cardioDay(rows) {
    var st = style(), c = careful(), g = gear(), gym = g.has('machines') || g.has('cable');
    /* 7.6.2 the length comes from the weekly plan: a planned cardio day gets its full time; other cardio and mobility
       days are optional, so they stay short (an easy walk and the stretches). Before, a coach's day could inherit a
       5-minute entry and show a 5-minute 'cardio' day. */
    var di = safe(function () { return (new Date(viewDate() + 'T12:00:00').getDay() + 6) % 7; }, 0);
    var wd = safe(function () { return c537._t.weekPlan().plan[di]; }, null);
    var planned = !wd || wd.main === 'C';
    var m = wd && wd.main === 'C' ? Math.max(20, +wd.min || 30) : wd ? 10 : 25;
    var hard = !c && level() !== 'beginner';
    var occ = safe(function () {
      var w = schedule(), i = (new Date(viewDate() + 'T12:00:00').getDay() + 6) % 7, n = 0;
      for (var j = 0; j < i; j++) if (w[j] === 'mobility') n++;
      return n % 2;
    }, 0);
    function mach(n, alt) { return gym && can(n) ? n : alt; }
    var M = m + ' min', D = [];
    if (st === 0) D = occ ? [mach('Stair climber', 'Brisk walk') + '|1|' + M, 'Calf stretch|2|30 sec', '90/90 hip stretch|2|30 sec/side', 'Child pose|2|30 sec']
                          : [mach('Incline treadmill walk', 'Brisk walk') + '|1|' + M, 'Hip flexor stretch|2|30 sec/side', 'Chest stretch|2|30 sec', 'Hamstring stretch|2|30 sec/side'];
    else if (st === 1) D = occ ? [mach('Rowing machine', 'Brisk walk') + '|1|' + M, 'Plank|3|45 sec', 'Hip flexor stretch|2|30 sec/side', 'Hamstring stretch|2|30 sec/side']
                               : [(hard ? mach('Treadmill run', 'Treadmill run') : 'Brisk walk') + '|1|' + M].concat(hard ? ['Jump rope|5|60 sec'] : []).concat(['Calf stretch|2|30 sec', 'Hip flexor stretch|2|30 sec/side']);
    else if (st === 2) D = occ ? [(hard ? 'Treadmill run' : 'Brisk walk') + '|1|' + M, 'Single-leg balance|2|30 sec/side', 'Leg swings|2|10/side', 'Calf stretch|2|30 sec']
                               : (hard && can('Air bike sprint') ? ['Stationary bike|1|' + Math.max(10, m - 8) + ' min', 'Air bike sprint|8|20 sec'] : [mach('Stationary bike', 'Brisk walk') + '|1|' + M]).concat(['Leg swings|2|10/side', '90/90 hip stretch|2|30 sec/side', 'Hip flexor stretch|2|30 sec/side']);
    else if (st === 3) D = occ ? [mach('Rowing machine', 'Brisk walk') + '|1|' + Math.max(10, m - (hard && can('Ski erg') ? 6 : 0)) + ' min'].concat(hard && can('Ski erg') ? ['Ski erg|6|1 min'] : []).concat(['Thoracic rotation|2|8/side', 'Hamstring stretch|2|30 sec/side'])
                               : [mach('Stationary bike', 'Brisk walk') + '|1|' + M, 'Hip flexor stretch|2|30 sec/side', 'Calf stretch|2|30 sec', 'Chest stretch|2|30 sec'];
    else if (st === 5) D = occ ? [mach('Elliptical', 'Brisk walk') + '|1|' + M, 'Cat cow|2|8', 'Child pose|2|30 sec', 'Shoulder circles|2|10']
                               : ['Brisk walk|1|' + M].concat(c ? ['March in place|1|5 min'] : ['Jumping jacks|3|30 sec']).concat(['Hamstring stretch|2|30 sec/side', 'Chest stretch|2|30 sec']);
    else if (st === 6) D = occ ? [mach('Stationary bike', 'Easy walk') + '|1|' + M, 'Thoracic rotation|2|8/side', 'Pelvic tilt|2|10', 'Hip flexor stretch|2|30 sec/side', 'Calf stretch|2|30 sec']
                               : ['Easy walk|1|' + M, 'Cat cow|2|8', 'Child pose|2|30 sec', '90/90 hip stretch|2|30 sec/side', 'Gentle breathing|1|2 min'];
    else D = occ ? [mach('Elliptical', 'Brisk walk') + '|1|' + M, 'Cat cow|2|8', 'Hamstring stretch|2|30 sec/side', 'Child pose|2|30 sec'] : ['Brisk walk|1|' + M, 'Hip flexor stretch|2|30 sec/side', 'Hamstring stretch|2|30 sec/side', 'Chest stretch|2|30 sec'];
    if (!planned) D = ['Easy walk|1|' + M].concat(D.slice(1).filter(function (r) { return /stretch|pose|cow|swing|rotation|circles|breathing|tilt|balance/i.test(r); }));
    return D;
  }

  /* ---------- 7.6.3 easy days, in the coach's own words ----------
     Cardio and mobility days that aren't the week's planned cardio are easy days: a short walk and stretches.
     Each coach names them their own way, with a line in their voice. */
  var EASY_T = [
    ['Recovery walk', 'Walk it off and stretch. Recovery is where the muscle gets built.'],
    ['Active recovery', 'Ten minutes on your feet, then stretch. Rest days still have a plan.'],
    ['Reset day', 'Easy walk and mobility, so your legs are fresh for the next session.'],
    ['Easy movement', 'Light walking helps recovery more than sitting still.'],
    ['Feel-good walk', 'A short walk and a stretch. Nothing hard today.'],
    ['You time', 'A little walk, a little stretch, and a pat on the back. You\u2019ve earned it.'],
    ['Slow and steady', 'Walk gently and breathe. Let your body catch up.']
  ];
  function dowOf(d) { return (new Date(d + 'T12:00:00').getDay() + 6) % 7; }
  function easyAt(d) {
    d = d || viewDate();
    var i = dowOf(d);
    if (safe(function () { return schedule()[i]; }, '') !== 'mobility') return false;
    var wd = safe(function () { return c537._t.weekPlan().plan[i]; }, null);
    return !!wd && wd.main !== 'C';
  }
  function easyTitle(d) { return easyAt(d) ? (EASY_T[style()] || EASY_T[4])[0] : null; }
  function easyLine(d) { return easyAt(d) ? (EASY_T[style()] || EASY_T[4])[1] : null; }
  var mobBase = safe(function () { return names.mobility; }, 'Cardio & mobility') || 'Cardio & mobility';
  safe(function () {
    Object.defineProperty(names, 'mobility', { configurable: true, enumerable: true,
      get: function () { return easyTitle() || mobBase; }, set: function (v) { mobBase = v; } });
  });
  /* lists of several days (the Planner's workout week) name each day for its own date */
  /* 7.48.0 a run day says so: with its distance this week (later weeks grow, so they just say "Run day") */
  function runTitle(d) {
    var wd = safe(function () { return c537._t.weekPlan().plan[dowOf(d)]; }, null); if (!wd || !wd.runKm) return null;
    var mon = function (k) { return safe(function () { return plannerPeriod(k, 'Week')[0]; }, ''); };
    return mon(d) === mon(today()) ? wd.title : 'Run day';
  }
  function fixLists() {
    safe(function () {
      [].forEach.call(document.querySelectorAll('#app [data-workout-date]'), function (b) {
        var d = b.dataset.workoutDate, t = b.querySelector('b'); if (!t || schedule()[dowOf(d)] !== 'mobility') return;
        var want = runTitle(d) || easyTitle(d) || mobBase; if (t.textContent !== want) t.textContent = want;
      });
      var det = document.querySelector('#plannerWorkoutDetails'), on = document.querySelector('#app [data-workout-date][aria-pressed="true"]'); // 7.51.0 the day that is open, not today
      if (det && on) { var d = on.dataset.workoutDate, h3 = det.querySelector('h3'); if (h3 && schedule()[dowOf(d)] === 'mobility') { var w = runTitle(d) || easyTitle(d) || mobBase; if (h3.textContent !== w) h3.textContent = w; } }
    });
  }
  safe(function () { var r0 = render; window.render = render = function () { var x = r0.apply(this, arguments); fixLists(); return x; }; });

  var el0 = exerciseList;
  window.exerciseList = exerciseList = function (k) {
    var r = el0.apply(this, arguments);
    try {
      if (k === 'mobility' && Array.isArray(r) && r.length) { var d = cardioDay(r); return d || r; }
      return swap(k, r);
    } catch (e) { return r; }
  };

  window.coachMoves760 = {
    P: P, SLOTS: SLOTS, CORE_REPS: CORE_REPS, EASY_T: EASY_T, easyAt: easyAt, easyTitle: easyTitle, runTitle: runTitle, easyLine: easyLine, mobBase: function () { return mobBase; }, styleRow: styleRow, easier: easier, block: block, blockEnds: blockEnds, slotOf: slotOf, swap: swap, cardioDay: cardioDay,
    as: function (st, f) { var p = coachPrefs(), o = { auto: p.auto, style: p.style }; p.auto = false; p.style = st; try { return f(); } finally { p.auto = o.auto; p.style = o.style; } }
  };
})();
