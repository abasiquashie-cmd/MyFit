/* 7.0.0 Body focus: the shape people are training for.
   - "Build" areas (chest, shoulders, back, arms, legs, glutes) get real extra work: one more set on up to two
     moves for that area each day it's trained, or one added move when the day has none.
   - "Lose" areas (belly, waist, arms, back, hips and thighs) can't be spot-reduced. They steer the coach's
     explanation and suggest a fat-loss goal; no fake "burn belly fat" workouts. A smaller waist also drops
     heavy weighted side bends and, with a muscle goal, adds shoulder and back work (a V shape makes the
     waist look smaller).
   - After a baby (the box here, or the health check's "gave birth" answer): crunches, sit-ups, leg raises
     and full planks are swapped for a deep core and pelvic floor path that steps up over 8 weeks, until the
     person says a doctor or pelvic-floor physio has cleared them.
   Stored in S.bodyFocus700 = { build: [], lose: [], baby: bool, cleared: bool, coreStart: 'YYYY-MM-DD' }.
   S.profile.priorities follows the build list, so older parts of the app that read it agree. */
(function () {
  'use strict';
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function td() { return safe(function () { return today(); }, new Date().toISOString().slice(0, 10)); }

  var BUILD = [['chest', 'Bigger chest'], ['shoulders', 'Broader shoulders'], ['back', 'Wider back'], ['arms', 'Bigger arms'], ['legs', 'Bigger legs'], ['glutes', 'Rounder glutes']];
  var LOSE = [['belly', 'Flatter stomach'], ['waist', 'Smaller waist'], ['arms', 'Slimmer arms'], ['back', 'Less back fat'], ['hips', 'Slimmer hips and thighs']];
  var LABEL = { chest: 'chest', shoulders: 'shoulders', back: 'back', arms: 'arms', legs: 'legs', glutes: 'glutes', belly: 'belly', waist: 'waist', hips: 'hips and thighs' };
  function loseLabel(a) { return a === 'back' ? 'back fat' : LABEL[a] || a; }

  function bf() { var b = S.bodyFocus700; return b && typeof b === 'object' ? b : null; }
  function store() {
    if (!bf()) S.bodyFocus700 = { build: [], lose: [], baby: false, cleared: false };
    var b = S.bodyFocus700; b.build = b.build || []; b.lose = b.lose || []; return b;
  }
  function dir() { return safe(function () { return goal518().dir; }, ''); }
  function muscleGoal() { return /^(bulk|recomp|strong)$/.test(dir()); }
  function pregStage() { return safe(function () { return (S.care686 || {}).preg || ''; }, ''); }
  /* 7.0.0 Recovered is the normal case: the gentle path is only for "still recovering", or a birth in the
     last 6 months (health check) that nobody has said is behind them. */
  function postpartum() {
    var b = bf(); if (pregStage() === 'pregnant') return false;
    if (b && (b.cleared || (b.baby && b.recovered === true))) return false;
    if (b && b.baby && b.recovered === false) return true;
    return pregStage() === 'bf' || pregStage() === 'post';
  }
  function effBuild() {
    var b = bf(); if (!b) return [];
    var out = b.build.slice();
    if (b.lose.indexOf('waist') >= 0 && muscleGoal()) ['shoulders', 'back'].forEach(function (a) { if (out.indexOf(a) < 0) out.push(a); });
    return out;
  }

  /* ---------- new moves and how-tos ---------- */
  var HOW = {
    'Core breathing': 'Lie on your back, knees bent. Breathe in so your ribs and belly widen. As you breathe out, gently lift the pelvic floor (as if stopping the flow of urine) and draw your lower belly in. Relax fully, then repeat.',
    'Heel slide': 'Lie on your back, knees bent. Breathe out, draw the lower belly in, and slowly slide one heel away until the leg is nearly straight, keeping your back and hips still. Slide it back and switch sides.',
    'Pelvic tilt': 'Lie on your back, knees bent. Breathe out and gently flatten your lower back into the floor by tilting your pelvis, then relax back to neutral.',
    'Side plank (knees)': 'Lie on your side with knees bent, elbow under your shoulder. Lift your hips so your body is straight from knees to head. Hold, breathing normally, then switch sides.',
    'Plank (knees)': 'Forearms under shoulders, knees on the floor, body straight from knees to head. Breathe out and draw the lower belly in. Stop if your belly domes or bulges along the middle.'
  };
  safe(function () { Object.keys(HOW).forEach(function (k) { if (!exerciseExamples.has(k)) exerciseExamples.set(k, HOW[k]); }); });
  safe(function () {
    if (typeof floorExercises !== 'undefined') Object.keys(HOW).forEach(function (k) { floorExercises.add(k); });
  });
  if (typeof window.visualMovementPhoto === 'function') {
    var ph0 = window.visualMovementPhoto, PH = { 'Core breathing': 'Dead bug', 'Heel slide': 'Dead bug', 'Pelvic tilt': 'Glute bridge', 'Side plank (knees)': 'Plank', 'Plank (knees)': 'Plank' };
    window.visualMovementPhoto = function (n) { return ph0(n) || (PH[n] ? ph0(PH[n]) : null); };
  }

  /* ---------- the plan ---------- */
  var AREA = {
    chest: /bench|chest|push-up|fly\b|flye|dip/i,
    shoulders: /overhead press|shoulder press|lateral raise|face pull|rear delt|arnold|pike|upright row/i,
    back: /row\b|row$|rows|pulldown|pull-up|chin-up|pullover|straight-arm/i,
    arms: /curl|tricep|pushdown|skull|french press|close-grip|kickback/i,
    legs: /squat|leg press|lunge|leg extension|leg curl|hamstring curl|calf|step-up|hack|sit-to-stand/i,
    glutes: /hip thrust|glute|bridge|romanian|abduction|kickback/i
  };
  var NOT = { chest: /row|supported/i, arms: /leg|hamstring|nordic|glute/i, back: /upright/i, glutes: /core|pelvic/i };
  var DAYS = {
    chest: ['push', 'upper', 'full'], shoulders: ['push', 'upper', 'full'], back: ['pull', 'upper', 'full'],
    arms: ['push', 'pull', 'upper'], legs: ['lower', 'posterior', 'full'], glutes: ['lower', 'posterior', 'full']
  };
  var POOL = {
    chest: ['Machine chest fly', 'Push-up'], shoulders: ['Lateral raise'], back: ['Dumbbell row', 'Backpack row'],
    arms: ['Hammer curl', 'Triceps pushdown'], legs: ['Leg press', 'Walking lunges', 'Bodyweight squat'], glutes: ['Hip thrust', 'Glute bridge']
  };
  var REPS = { chest: '10\u201315', shoulders: '12\u201315', back: '10\u201312', arms: '10\u201315', legs: '10\u201315', glutes: '10\u201315' };
  var SIDE = /side bend|oblique|weighted russian twist/i;
  var HARD_CORE = /crunch|sit-?up|leg raise|knee raise|v-up|ab wheel|rollout|russian twist|toes to bar|hollow|mountain climber|jackknife|bicycle|flutter|scissor|^plank( \d.*)?$|^plank$/i;
  var CORE = /crunch|sit-?up|leg raise|knee raise|v-up|ab wheel|rollout|twist|toes to bar|hollow|climber|jackknife|bicycle|flutter|scissor|plank|dead bug|bird dog|pallof|pelvic|heel slide|core breathing/i;

  function nm(r) { return String(r).split('|')[0]; }
  function allows(n) {
    return safe(function () { return gymAllows(n, effectiveGymRestrictions(S.profile.trainingEquipment)); }, true);
  }
  function week() {
    var b = store(); if (!b.coreStart) { b.coreStart = td(); safe(function () { save(); }); }
    return Math.max(0, Math.floor((new Date(td() + 'T12:00:00') - new Date(b.coreStart + 'T12:00:00')) / (7 * 864e5)));
  }
  function coreMoves() {
    var w = week();
    if (w < 4) return [['Core breathing', '2', '8 breaths'], ['Heel slide', '2', '8/side'], ['Pelvic tilt', '2', '10']];
    return [['Dead bug', '2', '8/side'], ['Bird dog', '2', '8/side'], ['Side plank (knees)', '2', '20 sec/side']].concat(w >= 8 ? [['Plank (knees)', '2', '20 sec']] : []);
  }
  function corePhase() { var w = week(); return w < 4 ? 1 : w < 8 ? 2 : 3; }

  function fix(k, list) {
    if (!Array.isArray(list) || !list.length || k === 'rest' || k === 'mobility') return list;
    var b = bf(), pp = postpartum();
    if (!b && !pp) return list;
    var out = list.slice();
    // smaller waist: no heavy side bends
    if (b && b.lose.indexOf('waist') >= 0) out = out.filter(function (r) { return !SIDE.test(nm(r)); });
    // build areas: one more set on up to two moves, or one added move
    effBuild().forEach(function (a) {
      if ((DAYS[a] || []).indexOf(k) < 0) return;
      var hits = 0;
      out = out.map(function (r) {
        var n = nm(r); if (hits >= 2 || /back-off|warm/i.test(n) || !AREA[a].test(n) || (NOT[a] && NOT[a].test(n))) return r;
        var p = String(r).split('|'), s = +p[1];
        if (!(s > 0)) return r;
        hits++; p[1] = String(Math.min(5, s + 1)); return p.join('|');
      });
      if (hits) return;
      var pick = (POOL[a] || []).filter(function (n) { return allows(n) && !out.some(function (r) { return nm(r) === n; }); })[0];
      if (pick) out.push([pick, 3, REPS[a]].join('|'));
    });
    // after a baby: deep core and pelvic floor instead of crunches and full planks
    if (pp) {
      var had = out.some(function (r) { return CORE.test(nm(r)); });
      out = out.filter(function (r) { return !HARD_CORE.test(nm(r)) && !/^(Dead bug|Bird dog)$/.test(nm(r)); });
      var cm = coreMoves(), n = /lower|posterior|full|upper/.test(k) || had ? 2 : 1;
      var start = ['push', 'pull', 'lower', 'posterior', 'upper', 'full'].indexOf(k) % cm.length;
      for (var i = 0; i < n; i++) { var m = cm[(Math.max(0, start) + i) % cm.length]; if (!out.some(function (r) { return nm(r) === m[0]; })) out.push(m.join('|')); }
    }
    return out;
  }

  if (typeof exerciseList === 'function') {
    var el0 = exerciseList;
    window.exerciseList = exerciseList = function (k) {
      var r = el0.apply(this, arguments);
      try { return fix(k, r); } catch (e) { return r; }
    };
  }

  /* ---------- the question ---------- */
  function chips(kind, list, sel) {
    return '<div class="bf700-chips">' + list.map(function (a) {
      var on = sel.indexOf(a[0]) >= 0;
      return '<button type="button" class="bf700-chip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" onclick="bodyFocus700.toggle(\'' + kind + '\',\'' + a[0] + '\')">' + E(a[1]) + '</button>';
    }).join('') + '</div>';
  }
  function notes() {
    var b = bf(); if (!b) return '';
    var out = [], d = dir();
    if (b.lose.length) {
      out.push('<p><b>' + E(b.lose.map(function (k) { return (LOSE.filter(function (x) { return x[0] === k; })[0] || [k, k])[1].toLowerCase(); }).join(', ').replace(/^./, function (c) { return c.toUpperCase(); })) + ':</b> fat can\u2019t be burned from one spot. It comes off the whole body as your overall body fat drops, and your genes decide where it goes first. The belly and back are often last, so keep going even when the scale moves before they do. Strength training keeps what\u2019s underneath firm.</p>');
      if (!/^(cut|recomp)$/.test(d)) out.push('<p class="bf700-act">Your goal isn\u2019t set to lose fat right now, so your calories won\u2019t bring body fat down. <button type="button" class="alt" onclick="bodyFocus700.goal()">Change my goal</button></p>');
    }
    if (b.lose.indexOf('belly') >= 0 && !postpartum()) out.push('<p><b>Flatter stomach:</b> a strong deep core holds your stomach in, so your plan adds core work like dead bugs and planks.</p>');
    if (b.lose.indexOf('waist') >= 0) out.push('<p><b>Smaller waist:</b> heavy weighted side bends are left out' + (muscleGoal() ? ', and extra shoulder and back work makes your waist look smaller next to them.' : '.') + '</p>');
    var bu = b.build.slice();
    if (bu.length) out.push('<p><b>Building ' + E(bu.map(function (a) { return LABEL[a]; }).join(', ')) + ':</b> muscle grows where you train it most, so these get an extra set on their main moves each time you train them. Eat enough protein for them to grow.</p>');
    if (postpartum()) {
      var ph = corePhase();
      out.push('<p><b>After a baby:</b> many women have a gap down the middle of the stomach muscles (diastasis recti) and a weaker pelvic floor after pregnancy. Crunches, sit-ups and full planks can make the belly stick out more until that heals, so your plan uses a deep core path instead. ' +
        (ph === 1 ? 'Weeks 1\u20134: breathing with the pelvic floor, heel slides and pelvic tilts.' : ph === 2 ? 'Weeks 5\u20138: dead bugs, bird dogs and side planks on your knees.' : 'From week 9: planks on your knees join in.') +
        ' A doctor or pelvic-floor physiotherapist can check for a gap in a few minutes. Stop any move that makes your belly dome along the middle, or that causes leaking or heaviness.</p>' +
        '<button type="button" class="alt wide" onclick="bodyFocus700.clear()">My doctor or physio has cleared me for all core work</button>');
    } else if (b.cleared && (b.baby || /^(bf|post)$/.test(pregStage()))) {
      out.push('<p><b>After a baby:</b> you\u2019re cleared for all core work. <button type="button" class="alt" onclick="bodyFocus700.unclear()">Go back to the gentle core path</button></p>');
    }
    return out.length ? '<h3 class="bf700-h">How your coach will get you there</h3>' + out.join('') : '';
  }
  function html(inSetup) {
    var b = bf() || { build: [], lose: [], baby: false };
    return '<div class="bf700' + (inSetup ? ' bf700-setup' : '') + '">' +
      (inSetup ? '<h3>Body focus <small>(optional)</small></h3><p class="bf700-q">What would you like to change about how you look? Pick what you see in the mirror. Your coach works out the training.</p>' : '') +
      '<p class="bf700-k">Build up</p>' + chips('build', BUILD, b.build) +
      '<p class="bf700-k">Slim down</p>' + chips('lose', LOSE, b.lose) +
      '<label class="bf700-baby"><input type="checkbox" ' + (b.baby ? 'checked' : '') + ' onchange="bodyFocus700.baby(this.checked)"> I\u2019ve had a baby (at any time)</label>' +
      (b.baby ? '<p class="bf700-q">How are you since the birth?</p><div class="bf700-chips">' +
        '<button type="button" class="bf700-chip' + (b.recovered !== false ? ' on' : '') + '" aria-pressed="' + (b.recovered !== false) + '" onclick="bodyFocus700.recovered(true)">Fully recovered</button>' +
        '<button type="button" class="bf700-chip' + (b.recovered === false ? ' on' : '') + '" aria-pressed="' + (b.recovered === false) + '" onclick="bodyFocus700.recovered(false)">Still recovering</button></div>' : '') +
      (inSetup ? '' : '<div class="bf700-notes">' + notes() + '</div>') + '</div>';
  }
  function syncPriorities() {
    var b = bf(); if (!b) return;
    var keep = (S.profile.priorities || []).filter(function (p) { return p === 'flexibility'; });
    var hadCore = (S.profile.priorities || []).indexOf('core') >= 0 && !b.coreAdded;
    var wantCore = b.lose.indexOf('belly') >= 0 || b.lose.indexOf('waist') >= 0;
    if (hadCore || wantCore) keep.unshift('core');
    b.coreAdded = wantCore && !hadCore;
    var map = b.build.map(function (a) { return a === 'glutes' ? 'legs' : a; }).filter(function (a, i, x) { return x.indexOf(a) === i; });
    S.profile.priorities = map.concat(keep);
  }
  function changed() { syncPriorities(); safe(function () { save(); }); redraw(); }
  function redraw() {
    var box = document.querySelector('#sheet517 .bf700');
    if (box) { box.outerHTML = html(false); return; }
    var sb = document.querySelector('#app .bf700-setup');
    if (sb) { sb.outerHTML = html(true); return; }
    safe(function () { render(); });
  }
  function open() {
    sheet517('<div class="bf700-sheet"><h2>Body focus</h2><p>Pick what you\u2019d like to change. Your coach turns it into your training.</p>' + html(false) +
      '<button class="wide" onclick="closeSheet517();render()">Done</button></div>');
  }

  /* setup: the goals step */
  function setupBlock() {
    var app = document.getElementById('app'); if (!app) return;
    var shell = app.querySelector('.orientation-shell'); if (!shell || shell.querySelector('.bf700')) return;
    var step = safe(function () { return setup596().step; }, -1); if (step !== 2) return;
    var nav = [].slice.call(shell.querySelectorAll('button')).filter(function (x) { return /^(Continue|Next)/.test(x.textContent.trim()); }).pop();
    var anchor = nav ? (nav.closest('.orientation-actions, .actions596, .row596, div') || nav) : null;
    var d = document.createElement('div'); d.innerHTML = html(true);
    if (anchor && anchor.parentNode && shell.contains(anchor) && anchor !== shell) anchor.parentNode.insertBefore(d.firstChild, anchor);
    else shell.appendChild(d.firstChild);
  }
  /* Profile → My plan: a row like My day */
  function profileRow() {
    var list = document.querySelector('.ph524 .list524'); if (!list || document.getElementById('row700')) return;
    var b = bf(), btn = document.createElement('button');
    btn.id = 'row700'; btn.setAttribute('onclick', 'bodyFocus700.open()');
    var sub = b && (b.build.length || b.lose.length)
      ? [b.build.length ? 'Build ' + b.build.map(function (a) { return LABEL[a]; }).join(', ') : '', b.lose.length ? 'slim ' + b.lose.map(loseLabel).join(', ') : ''].filter(Boolean).join(' · ').replace(/^./, function (c) { return c.toUpperCase(); })
      : 'Pick the areas you want to change';
    btn.innerHTML = '<div>Body focus<span>' + E(sub) + '</span></div>';
    var md = document.getElementById('row5924');
    if (md) md.after(btn); else list.appendChild(btn);
  }
  /* Workout tab: a line under today's session saying what the focus changed */
  function workoutNote() {
    if (typeof tab === 'undefined' || tab !== 'Workout' || document.getElementById('bf700-note')) return;
    if (typeof entryMode !== 'undefined' && entryMode === 'live') return;
    var b = bf(), pp = postpartum(); if (!pp && !(b && (b.build.length || b.lose.length))) return;
    var card = document.querySelector('#app .rd-wo, #app .rd-session, #app .rd-card'); if (!card) return;
    var bits = [], eb = effBuild();
    if (eb.length) bits.push('extra work for ' + eb.map(function (a) { return LABEL[a]; }).join(', '));
    if (pp) bits.push('gentle core after baby (step ' + corePhase() + ' of 3)');
    if (!bits.length) bits.push('slimming comes from your calories, not spot exercises');
    var p = document.createElement('button'); p.id = 'bf700-note'; p.type = 'button'; p.className = 'bf700-note';
    p.setAttribute('onclick', 'bodyFocus700.open()');
    p.textContent = 'Body focus: ' + bits.join(' \u00b7 ');
    card.appendChild(p);
  }

  if (typeof render === 'function') {
    var r0 = render;
    window.render = render = function () {
      var x = r0.apply(this, arguments);
      safe(setupBlock); safe(function () { if (tab === 'Profile') profileRow(); }); safe(workoutNote); safe(placeProgress); setTimeout(function () { safe(placeProgress); }, 0); setTimeout(function () { safe(placeProgress); }, 120);
      return x;
    };
  }

  /* ---------- 7.0.1 progress that matches the focus ---------- */
  // Tape measurements live in S.measure[].v = [weight, waist, chest, thigh, arm] (inches, as strings).
  var TAPE = [[1, 'Waist'], [2, 'Chest'], [3, 'Thigh'], [4, 'Arm']];
  function tracked() {
    var b = bf(); if (!b) return [];
    var want = {}; // index -> +1 grow, -1 shrink, 0 both
    function add(i, d) { want[i] = want[i] === undefined ? d : want[i] === d ? d : 0; }
    b.lose.forEach(function (a) { if (a === 'belly' || a === 'waist') add(1, -1); if (a === 'arms') add(4, -1); if (a === 'hips') add(3, -1); });
    b.build.forEach(function (a) { if (a === 'chest') add(2, 1); if (a === 'arms') add(4, 1); if (a === 'legs' || a === 'glutes') add(3, 1); });
    return TAPE.filter(function (t) { return want[t[0]] !== undefined; }).map(function (t) { return [t[0], t[1], want[t[0]]]; });
  }
  function views() {
    var b = bf(); if (!b) return [];
    var v = {};
    b.lose.concat(b.build).forEach(function (a) {
      if (/^(belly|hips)$/.test(a)) { v.side = 1; v.front = 1; }
      if (/^(waist|arms|chest|shoulders|legs)$/.test(a)) v.front = 1;
      if (a === 'back') v.back = 1;
      if (a === 'glutes') { v.side = 1; v.back = 1; }
    });
    return ['front', 'side', 'back'].filter(function (k) { return v[k]; });
  }
  function series(i) {
    return safe(function () {
      return (S.measure || []).filter(function (m) { return m && m.v && +m.v[i] > 0; })
        .map(function (m) { return { date: m.date, n: +m.v[i] }; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    }, []);
  }
  function days(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function nice(d) { return safe(function () { return new Date(d + 'T12:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }); }, d); }
  function photos() { return safe(function () { return PH523.profile === activeProfileId ? PH523.list : null; }, null); }
  function progressCard() {
    var t = tracked(), v = views(); if (!t.length && !v.length) return '';
    var last = '', rows = t.map(function (x) {
      var s = series(x[0]), a = s[0], z = s[s.length - 1];
      if (z && (!last || z.date > last)) last = z.date;
      if (!z) return '<li><b>' + x[1] + '</b><span class="bf701-m">Not measured yet</span></li>';
      var d = Math.round((z.n - a.n) * 10) / 10, good = x[2] === 0 ? 0 : (d * x[2] > 0 ? 1 : d * x[2] < 0 ? -1 : 0);
      var ch = s.length > 1 ? ' <span class="bf701-d' + (good > 0 ? ' up' : good < 0 ? ' down' : '') + '">' + (d > 0 ? '+' : d < 0 ? '\u2212' : '\u00b1') + Math.abs(d) + ' in since ' + nice(a.date) + '</span>' : ' <span class="bf701-d">first measurement</span>';
      return '<li><b>' + x[1] + '</b><span class="bf701-m">' + z.n + ' in' + ch + '</span></li>';
    }).join('');
    var due = t.length && (!last || days(last, td()) >= 14);
    var pl = photos(), ph = v.map(function (k) {
      var l = (pl || []).filter(function (p) { return p.view === k; }), z = l[l.length - 1];
      return '<li><b>' + k[0].toUpperCase() + k.slice(1) + '</b><span class="bf701-m">' + (pl == null ? '\u2026' : z ? l.length + ' photo' + (l.length > 1 ? 's' : '') + ' \u00b7 last ' + nice(z.date) : 'No photo yet') + '</span></li>';
    }).join('');
    var next = v.filter(function (k) { return !(pl || []).some(function (p) { return p.view === k; }); })[0] || v[0];
    return '<section class="bf701" id="bf701">' +
      '<div class="bf701-top"><h2>Body focus progress</h2><button type="button" class="alt bf701-edit" onclick="bodyFocus700.open()">Edit focus</button></div>' +
      '<p class="bf701-say">The scale can barely move while your shape changes. These show it: measure every 2 weeks, take photos every 4.</p>' +
      (t.length ? '<h3>Measurements</h3><ul class="bf701-list">' + rows + '</ul>' +
        '<button type="button" class="' + (due ? '' : 'alt ') + 'wide" onclick="bodyFocus700.measure()">' + (due ? (last ? 'Measure now \u00b7 due' : 'Take first measurements') : 'Update measurements') + '</button>' : '') +
      (v.length ? '<h3>Photos</h3><ul class="bf701-list">' + ph + '</ul>' +
        '<button type="button" class="alt wide" onclick="bodyFocus700.photo(\'' + next + '\')">Add ' + next + ' photo</button>' : '') +
      '</section>';
  }
  function measureSheet() {
    var t = tracked();
    sheet517('<div class="sheet522 bf701-sheet"><h2>Measurements</h2><p class="say522">Measure first thing in the morning, before eating, with the tape snug but not tight. Waist: at your belly button. Thigh: halfway up. Arm: around the biggest part, relaxed.</p>' +
      t.map(function (x) { var s = series(x[0]), z = s[s.length - 1]; return '<label>' + x[1] + ' (in)<input type="number" inputmode="decimal" min="0" step="0.1" id="bf701-m' + x[0] + '" placeholder="' + (z ? z.n : '') + '"></label>'; }).join('') +
      '<button class="wide" onclick="bodyFocus700.saveMeasure()">Save</button></div>');
  }
  function saveMeasure() {
    var v = ['', '', '', '', ''], any = false, bad = false;
    tracked().forEach(function (x) {
      var el = document.getElementById('bf701-m' + x[0]); if (!el || el.value === '') return;
      var n = +el.value; if (!(n > 0) || n > 120) { bad = true; return; }
      v[x[0]] = String(n); any = true;
    });
    if (bad) { alert('Enter measurements in inches, between 1 and 120.'); return; }
    if (!any) { closeSheet517(); return; }
    S.measure = S.measure || [];
    var d = safe(function () { return day(); }, td());
    var same = S.measure.filter(function (m) { return m && m.date === d && m.v && !(+m.v[0] > 0); })[0];
    if (same) v.forEach(function (x, i) { if (x) same.v[i] = x; }); else S.measure.push({ date: d, v: v });
    safe(function () { save(); }); closeSheet517(); safe(function () { render(); });
  }
  function placeProgress() {
    var app = document.getElementById('app'); if (!app) return;
    var old = document.getElementById('bf701');
    if (old) return;
    if (typeof entryMode !== 'undefined' && entryMode === 'live') return;
    var where = null;
    if (tab === 'Progress') where = app.querySelector(':scope > .rd-pghead');
    else if (tab === 'Profile') {
      // Profile sorts its blocks into Progress / My plan / App by data-lu-pane; this card is a Progress block,
      // placed above the weight card once that layout is in place.
      var ph = app.querySelector(':scope > .ph524'), wc = ph && ph.querySelector(':scope > .lu-wcard');
      if (!wc) return;
      var h = progressCard(); if (!h) return;
      wc.insertAdjacentHTML('beforebegin', h);
      var c0 = document.getElementById('bf701'); c0.dataset.luPane = 'progress';
      if (wc.classList.contains('lu-off')) c0.classList.add('lu-off');
      loadPhotos(); return;
    }
    if (!where) return;
    var c = progressCard(); if (!c) return;
    where.insertAdjacentHTML('afterend', c); loadPhotos();
  }
  var loadingPh = false;
  function loadPhotos() {
    if (photos() != null || loadingPh || typeof phLoad523 !== 'function') return;
    if (safe(function () { return PH523.loading; }, false)) return;
    loadingPh = true;
    safe(function () { phLoad523().then(function () { loadingPh = false; if (tab === 'Profile' || tab === 'Progress') render(); }, function () { loadingPh = false; }); });
  }

  window.bodyFocus700 = {
    measure: measureSheet, saveMeasure: saveMeasure, tracked: tracked, views: views, card: progressCard,
    photo: function (v) { safe(function () { closeSheet517(); PH523.view = v; photoGo523(); }); },
    open: open, html: html, fix: fix, postpartum: postpartum, corePhase: corePhase, effBuild: effBuild,
    toggle: function (kind, a) {
      var b = store(), l = b[kind], i = l.indexOf(a);
      if (i >= 0) l.splice(i, 1); else l.push(a);
      changed();
    },
    baby: function (v) { var b = store(); b.baby = !!v; if (v) { b.recovered = true; b.cleared = false; } changed(); },
    recovered: function (v) { var b = store(); b.recovered = !!v; if (!v) { b.cleared = false; b.coreStart = td(); } changed(); },
    clear: function () { var b = store(); b.cleared = true; if (b.baby) b.recovered = true; changed(); },
    unclear: function () { var b = store(); b.cleared = false; if (b.baby) b.recovered = false; b.coreStart = td(); changed(); },
    goal: function () { safe(function () { closeSheet517(); }); safe(function () { tab = 'Goals'; render(); window.scrollTo(0, 0); }); }
  };

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.bf700 h3{margin:16px 0 2px}.bf700 h3 small{font-weight:400;color:#9fb3a4}.bf700-q{margin:0 0 6px;color:#c9dccb}' +
    '.bf700-k{margin:12px 0 6px;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:#9fb3a4}' +
    '.bf700-chips{display:flex;flex-wrap:wrap;gap:8px}' +
    '.bf700-chip{flex:0 0 auto;width:auto!important;margin:0!important;padding:9px 14px!important;border-radius:999px!important;background:transparent!important;border:1px solid #4d6a54!important;color:#d8ecd9!important;font-weight:600}' +
    '.bf700-chip.on{background:#a5ef91!important;border-color:#a5ef91!important;color:#0d1f12!important}' +
    '.bf700-baby{display:flex!important;align-items:center;gap:10px;margin:14px 0 4px}.bf700-baby input{width:22px!important;height:22px}' +
    '.bf700-h{margin:18px 0 4px;font-size:1rem}.bf700-notes p{margin:12px 0;line-height:1.45}.bf700-notes button{margin-top:6px}.bf700-act button{display:inline-block;width:auto;margin-left:6px}' +
    '.bf701{margin:14px 0;padding:16px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(165,239,145,.18)}' +
    '.bf701-top{display:flex;align-items:center;justify-content:space-between;gap:10px}.bf701 h2{margin:0;font-size:1.15rem}.bf701-edit{width:auto!important;margin:0!important;padding:6px 12px!important;white-space:nowrap;flex:0 0 auto}' +
    '.bf701-say{margin:8px 0 4px;color:#c9dccb;line-height:1.4}.bf701 h3{margin:18px 0 6px;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:#9fb3a4}' +
    '.bf701-list{list-style:none;margin:0 0 10px;padding:0}.bf701-list li{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07)}' +
    '.bf701-m{text-align:right;color:#d8ecd9}.bf701-d{display:block;font-size:.85rem;color:#9fb3a4}.bf701-d.up{color:#a5ef91}.bf701-d.down{color:#f0b46c}' +
    '.bf701-sheet label{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:10px 0}.bf701-sheet input{max-width:140px}' +
    '.bf700-note{display:block;width:100%;margin:10px 0 0;text-align:left;background:rgba(165,239,145,.08)!important;border:1px solid rgba(165,239,145,.25)!important;color:#d8ecd9!important;border-radius:12px;padding:10px 12px;font-size:.9rem}' +
    '</style>');
})();
