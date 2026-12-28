/* 7.3.0 Coach methods: each coaching style trains you its own way.
   Before this, the seven styles changed only how the coach talks. Now the style shapes the workouts:
   0 The Beast          high-volume muscle building: extra sets on the main moves, isolation work 10-15 reps,
                        last set close to failure.
   1 The Drill Sergeant structure: fixed rep targets you hit every set (8-12 becomes 10), every set logged.
   2 The Athlete        performance: main lift heavy (4 x 4-6), a power move on leg days, every 4th week lighter.
   3 The Scientist      effort-based (RPE 7-8) with weights from your logs, every 5th week lighter.
   4 The Personal Trainer balanced all-round: the standard plan.
   5 The Cheerleader    shorter sessions: five moves, two sets on the extras.
   6 The Zen Coach      low impact: gentler swaps for heavy barbell and jumping moves, 10-15 reps, at most
                        3 sets, steady effort.
   Safety comes first: a brand-new lifter, anyone 65 or older, a "yes" on the health check, pregnancy or still
   recovering after a baby keeps the coach's approach at a gentle level (no power moves, no heavy 4-6 reps, at
   most one extra set, effort at least 2 reps short of failure). Movement limits still come from My Gym.
   Coach days only: days people build themselves (ss0-ss6) and cardio, stretch and rest days are left alone.
   The coach picker shows what changes before you switch. */
(function () {
  'use strict';
  if (typeof exerciseList !== 'function') return;
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var NAMES = ['The Beast', 'The Drill Sergeant', 'The Athlete', 'The Scientist', 'The Personal Trainer', 'The Cheerleader', 'The Zen Coach'];
  var METHOD = [
    'High-volume muscle building', 'Structure and consistency', 'Performance', 'Data-driven',
    'Balanced all-round', 'Habit building', 'Mobility and low impact'
  ];
  var LIFT = /^(push|pull|lower|upper|full|posterior)$/;
  var override = null;

  function style() { if (override != null) return override; return safe(function () { return activeCoach(); }, 4); }
  function level() { return safe(function () { var t = S.train537 || {}; return t.level === 'exp' && t.adv ? 'adv' : (t.level || 'beginner'); }, 'beginner'); }
  function beginner() { return level() === 'beginner'; }
  function careful() {
    return safe(function () {
      if (+S.profile.age >= 65) return true;
      var h = S.health680; if (h && h.yes && h.yes.length) return true;
      var c = S.care686 || {}; if (c.preg === 'pregnant') return true;
      if (window.bodyFocus700 && bodyFocus700.postpartum()) return true;
      return false;
    }, false);
  }
  function gentle() { return beginner() || careful(); }
  function weekNo() {
    return safe(function () {
      var s = goal518().startDate, d = day();
      if (!s || !d) return 0;
      return Math.max(0, Math.floor((new Date(d + 'T12:00:00') - new Date(s + 'T12:00:00')) / 864e5 / 7));
    }, 0);
  }
  /* lighter week every 4th (Athlete) or 5th (Scientist) week of the plan */
  function lighter(st) {
    var w = weekNo();
    if (st === 2) return w % 4 === 3;
    if (st === 3) return w % 5 === 4;
    return false;
  }

  function lib(n) { return safe(function () { return self543._t.LIB.find(function (y) { return y[0] === n; }) || null; }, null); }
  function can(n) {
    var x = lib(n); if (!x) return false;
    var g = new Set(safe(function () { return trainingEquipment().gear; }, []) || []);
    if (x[2] && !String(x[2]).split('+').every(function (k) { return g.has(k); })) return false;
    return safe(function () { return gymAllows(n, effectiveGymRestrictions(trainingEquipment())); }, true);
  }
  function first(list, not) { for (var i = 0; i < list.length; i++) if (can(list[i]) && (!not || not.indexOf(list[i]) < 0)) return list[i]; return null; }

  function parse(r) { var a = String(r).split('|'); return { n: a[0], s: +a[1], r: a[2] || '', raw: r, keep: a.length < 3 || isNaN(+a[1]) }; }
  function out(x) { return x.keep ? x.raw : x.n + '|' + x.s + '|' + x.r; }
  function part(x) { return safe(function () { return shortday728.area(x.n + '|2|10'); }, ''); }
  function timed(x) { return /sec|min/i.test(x.r); }
  var FIX = { '8\u201312': '10', '12\u201315': '12', '15\u201320': '15', '10\u201315': '12', '12\u201320': '15', '6\u20138': '8', '4\u20136': '5', '6\u201310': '8', '10\u201312': '10' };
  var ZEN = {
    'Barbell back squat': ['Dumbbell goblet squat', 'Leg press'], 'Front squat': ['Dumbbell goblet squat', 'Leg press'],
    'Deadlift': ['Dumbbell Romanian deadlift', 'Glute bridge'], 'Barbell row': ['Chest-supported row', 'Cable row'],
    'Bulgarian split squat': ['Dumbbell step-up', 'Glute bridge'], 'Barbell bench press': ['Dumbbell bench press', 'Push-up'],
    'Barbell overhead press': ['Dumbbell shoulder press', 'Seated shoulder press']
  };
  var JUMP = /jump|slam|swing|burpee|plyo|clean|snatch|sled|thruster|battle rope|wall ball/i;
  function range(r) { var m = /^(\d+)\s*[\u2013-]\s*(\d+)$/.exec(String(r)); return m ? [+m[1], +m[2]] : null; }
  /* a fixed target: the listed one, else the middle of the range */
  function fixed(r) { if (FIX[r]) return FIX[r]; var a = range(r); return a ? String(Math.round((a[0] + a[1]) / 2)) : r; }

  function fix(k, rows) {
    if (!LIFT.test(k) || !Array.isArray(rows) || !rows.length) return rows;
    var st = style(); if (st === 4) return rows;
    var g = gentle(), xs = rows.map(parse), names = xs.map(function (x) { return x.n; });
    var main = xs.filter(function (x) { return !x.keep && !timed(x); });
    if (st === 0) { // The Beast
      main.forEach(function (x, i) {
        if (i === 0 || (i === 1 && !g)) x.s = Math.min(5, x.s + 1);
        if (i >= 2 && x.r === '8\u201312') x.r = '10\u201315';
      });
    } else if (st === 1) { // The Drill Sergeant
      main.forEach(function (x) { x.r = fixed(x.r); });
    } else if (st === 2) { // The Athlete
      var m0 = main[0];
      if (m0 && !/\/side/.test(m0.r)) { m0.s = Math.max(m0.s, g ? 3 : 4); m0.r = g ? '6\u20138' : '4\u20136'; }
      if (!g && /^(lower|full|posterior)$/.test(k)) {
        /* 7.6.1 the power move changes every 4-week block; Olympic-style lifts only for experienced lifters */
        var PW = ['Box jump', 'Kettlebell swing', 'Power clean', 'Medicine ball slam', 'Hang clean', 'Kettlebell snatch', 'Sled push', 'Jump squat'];
        var lv = safe(function () { return S.train537.level; }, 'beginner');
        if (!/^(exp|adv)$/.test(lv)) PW = PW.filter(function (n) { return !/clean|snatch/i.test(n); });
        var bk = safe(function () { return coachMoves760.block(); }, 0) % PW.length;
        var pw = first(PW.slice(bk).concat(PW.slice(0, bk)), names);
        var PR = { 'Kettlebell swing': '10', 'Medicine ball slam': '8', 'Power clean': '3', 'Hang clean': '3', 'Kettlebell snatch': '5/side', 'Sled push': '20 m' };
        if (pw) xs.unshift({ n: pw, s: 3, r: PR[pw] || '5' });
      }
    } else if (st === 3) { // The Scientist: effort-based; weights already follow the logs
      // same moves and ranges; the lighter week below and the RPE target do the work
    } else if (st === 5) { // The Cheerleader
      var kept = [], n = 0;
      xs.forEach(function (x) { if (x.keep || timed(x)) return; if (n < 5) { kept.push(x); n++; } });
      /* 7.48.1 five moves, but a full-body day keeps a leg, a push and a pull move: the row was often the sixth */
      if (k === 'full') ['legs', 'push', 'pull'].forEach(function (a) {
        var is = function (x) { return part(x) === a; }; if (kept.some(is)) return;
        var y = xs.filter(function (x) { return !x.keep && !timed(x) && is(x) && kept.indexOf(x) < 0; })[0]; if (!y) return;
        for (var i = kept.length - 1; i > 1; i--) if (kept.filter(function (q) { return part(q) === part(kept[i]); }).length > 1 || !/^(legs|push|pull)$/.test(part(kept[i]))) { kept.splice(i, 1); break; }
        kept.splice(Math.min(2, kept.length), 0, y);
      });
      kept.forEach(function (x, i) { x.s = i < 2 ? Math.min(x.s, 3) : Math.min(x.s, 2); });
      xs = kept;
    } else if (st === 6) { // The Zen Coach
      var seen = {};
      xs = xs.filter(function (x) {
        if (!x.keep && JUMP.test(x.n)) return false;
        var alt = ZEN[x.n];
        if (alt) { var to = first(alt, names); if (to) { x.n = to; x.r = '10\u201315'; } else return false; }
        if (seen[x.n]) return false; seen[x.n] = 1; return true;
      });
      var i = 0;
      xs.forEach(function (x) {
        if (x.keep || timed(x)) return;
        x.s = Math.min(x.s, i < 2 ? 3 : 2); i++;
        var a = range(x.r); if (a && a[0] < 10) x.r = '10\u201315';
      });
      var mob = /^(lower|posterior|full)$/.test(k) ? first(['Glute bridge', 'Bird dog', 'Dead bug'], xs.map(function (x) { return x.n; })) : first(['Band pull-apart', 'Bird dog', 'Dead bug'], xs.map(function (x) { return x.n; }));
      if (mob) xs.push({ n: mob, s: 2, r: mob === 'Band pull-apart' ? '15' : mob === 'Glute bridge' ? '12' : '8/side' });
    }
    if (lighter(st)) xs.forEach(function (x) { if (!x.keep && !timed(x)) x.s = Math.max(2, x.s - 1); });
    return xs.map(out);
  }

  /* 7.6.2 one added row in the coach's style: rep targets and set caps */
  function styleRow(st, row) {
    var x = parse(row); if (x.keep || timed(x)) return row;
    if (st === 1) x.r = fixed(x.r);
    else if (st === 0 && x.r === '8\u201312') x.r = '10\u201315';
    else if (st === 5) x.s = Math.min(x.s, 2);
    else if (st === 6) { x.s = Math.min(x.s, 2); var a = range(x.r); if (a && a[0] < 10) x.r = '10\u201315'; }
    return out(x);
  }

  var EFFORT = [
    'Last set of each move about 1 rep from failure',
    'Hit the target reps on every set, and log every set',
    'Main lift heavy with 2 reps left in the tank; power moves fast and crisp',
    'Effort RPE 7\u20138: about 2\u20133 reps left in the tank',
    'Stop 1\u20132 reps short of failure with good form',
    'Finish each set feeling you could do 2\u20133 more',
    'Easy to moderate: smooth, controlled reps and steady breathing'
  ];
  function effort(st) {
    st = st == null ? style() : st;
    if (gentle() && (st === 0 || st === 2)) return 'Stop about 2 reps short of failure while your form and fitness build';
    return EFFORT[st] || EFFORT[4];
  }

  /* weekly totals, for the switch preview */
  function week(st) {
    var keep = override; override = st;
    try {
      var days = safe(function () { return schedule(); }, []) || [], sets = 0, moves = {}, power = 0, mainR = {};
      days.forEach(function (k, day) {
        if (!LIFT.test(k)) return;
        (window.shortday728 ? shortday728.on(day, function () { return exerciseList(k); }) : exerciseList(k)).map(parse).forEach(function (x, i) {
          if (x.keep || timed(x)) return;
          sets += x.s; moves[x.n] = 1; if (JUMP.test(x.n)) power++;
          if (!mainR.r && !JUMP.test(x.n)) mainR.r = x.r;
        });
      });
      return { sets: sets, moves: Object.keys(moves), power: power, main: mainR.r || '', lighter: lighter(st), days: days.filter(function (k) { return LIFT.test(k); }).length };
    } finally { override = keep; }
  }
  function changes(to) {
    var from = safe(function () { return activeCoach(); }, 4); if (to === from) return null;
    var a = week(from), b = week(to), out = [];
    var d = b.sets - a.sets;
    if (d) out.push((d > 0 ? 'About ' + d + ' more' : 'About ' + (-d) + ' fewer') + ' sets a week (' + b.sets + ' in all)');
    if (b.main !== a.main && b.main) out.push('Main lifts: ' + b.main + ' reps (now ' + a.main + ')');
    var add = b.moves.filter(function (n) { return a.moves.indexOf(n) < 0; }), gone = a.moves.filter(function (n) { return b.moves.indexOf(n) < 0; });
    if (add.length) out.push('Adds ' + add.slice(0, 4).join(', '));
    if (gone.length) out.push('Drops ' + gone.slice(0, 4).join(', '));
    if (to === 2) out.push('Every 4th week is a lighter week');
    if (to === 3) out.push('Every 5th week is a lighter week');
    out.push('Effort: ' + effort(to).charAt(0).toLowerCase() + effort(to).slice(1));
    return out;
  }

  /* wrap the plan */
  var el0 = exerciseList;
  window.exerciseList = exerciseList = function (k) {
    var r = el0.apply(this, arguments);
    try { return fix(k, r); } catch (e) { return r; }
  };

  /* the coach picker: the method of the coach on show, and what would change */
  function box(st) {
    var ch = changes(st), g = gentle();
    return '<div class="cm730" id="cm730"><b>How ' + E(NAMES[st]) + ' trains you: ' + E(METHOD[st]) + '</b>' +
      (ch ? '<p>Switching changes your workouts:</p><ul>' + ch.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ul>' :
        '<p>Your current coach. ' + E(effort(st)) + '.</p>') +
      (g && (st === 0 || st === 2) ? '<p class="cm730-safe">Kept at a gentle level for now, based on your experience and health answers.</p>' : '') +
      '</div>';
  }
  safe(function () {
    var ap0 = avatarPanel;
    window.avatarPanel = avatarPanel = function () {
      var h = ap0.apply(this, arguments);
      try {
        var st = typeof previewCoach !== 'undefined' && previewCoach != null ? previewCoach : activeCoach();
        return h.replace('<button class="wide confirm"', box(st) + '<button class="wide confirm"');
      } catch (e) { return h; }
    };
  });

  /* a line on the Workout tab */
  function note() {
    if (typeof tab === 'undefined' || tab !== 'Workout' || document.getElementById('cm730-note')) return;
    if (typeof entryMode !== 'undefined' && entryMode === 'live') return;
    var card = document.querySelector('#app .rd-wo, #app .rd-session, #app .rd-card'); if (!card) return;
    var st = style(), el = document.createElement('p');
    el.id = 'cm730-note'; el.className = 'cm730-note';
    el.textContent = NAMES[st].replace(/^The /, '') + ' method: ' + METHOD[st].toLowerCase() + (lighter(st) ? ' \u00b7 lighter week' : '') + '. ' + effort(st) + '.';
    card.appendChild(el);
  }
  var render0 = render;
  window.render = render = function () {
    var r = render0.apply(this, arguments);
    safe(note);
    return r;
  };

  window.coachMethod730 = { careful: careful, styleRow: styleRow, fix: fix, effort: effort, week: week, changes: changes, style: style, gentle: gentle, lighter: lighter, NAMES: NAMES, METHOD: METHOD,
    as: function (st, f) { var k = override; override = st; try { return f(); } finally { override = k; } } };

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.cm730{margin:14px 0;padding:14px;border-radius:14px;background:var(--k-a5ef9112,rgba(165,239,145,.07));border:1px solid var(--k-35503c,#35503c)}.cm730 p{margin:8px 0 4px}.cm730 ul{margin:4px 0 0 18px;padding:0}.cm730 li{margin:3px 0}' +
    '.cm730-safe{color:var(--k-f0d29a,#f0d29a);font-size:.9rem}.cm730-note{margin:10px 0 0;font-size:.88rem;color:var(--k-b9cfbc,#b9cfbc);line-height:1.4}' +
    '</style>');
})();
