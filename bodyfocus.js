/* Body focus: the shape people are training for.
   7.0.0 build / slim areas, the after-baby core path. 7.0.1 progress card with matching measurements and photos.
   7.1.0 a tap-to-pick body map: front and back figures (male or female, from the profile), 15 body parts, and
   for each one Build up, Tone or Slim down.
   - Build: one more set on up to two of that part's moves each day it's trained, or one added move.
   - Tone: one more set on one move (firmer without getting bigger); the fat on top comes off with calories.
   - Slim: fat can't be spot-reduced, so no exercises change. It steers the coach's note, a fat-loss goal nudge,
     and which measurements and photos count. A smaller waist also drops heavy weighted side bends and, with a
     muscle goal, adds shoulder and back work. A flatter stomach adds core work.
   - After a baby, still recovering: crunches, sit-ups, leg raises and full planks become a deep core path.
   Stored in S.bodyFocus700 = { parts: { biceps: 'build' | 'tone' | 'slim', ... }, baby, recovered, cleared,
   coreStart }. The older build / lose lists are kept in step (coarse areas) for anything that still reads them,
   and S.profile.priorities follows the built areas. Hips and calf measurements live in S.measure701. */
(function () {
  'use strict';
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function td() { return safe(function () { return today(); }, new Date().toISOString().slice(0, 10)); }
  function cap(s) { return String(s).replace(/^./, function (c) { return c.toUpperCase(); }); }

  /* ---------- body parts ---------- */
  var ALL = ['build', 'tone', 'slim'];
  var P = {
    chest: { label: 'Chest', side: 'front', re: /bench|chest|push-up|fly\b|flye|dip/i, not: /row|supported|rear delt|reverse/i, days: ['push', 'upper', 'full'], pool: ['Machine chest fly', 'Dumbbell fly', 'Push-up', 'Incline push-up'], reps: '10\u201315', coarse: 'chest', tape: 2 },
    shoulders: { label: 'Shoulders', side: 'front', re: /overhead press|shoulder press|lateral raise|arnold|pike|landmine press|push press/i, days: ['push', 'upper', 'full'], pool: ['Lateral raise', 'Cable lateral raise', 'Band lateral raise', 'Pike push-up'], reps: '12\u201315', coarse: 'shoulders' },
    biceps: { label: 'Biceps', side: 'front', re: /curl/i, not: /leg|hamstring|nordic|wrist|reverse|hammer/i, days: ['pull', 'upper', 'full'], pool: ['Biceps curl', 'Band curl', 'Cable curl'], reps: '10\u201315', coarse: 'arms', tape: 4, slimAs: 'arms' },
    forearms: { label: 'Forearms', side: 'front', modes: ['build', 'tone'], re: /hammer curl|reverse curl|wrist curl|farmer/i, days: ['pull', 'upper', 'full'], pool: ['Hammer curl', 'Farmer carry', 'Wrist curl'], reps: '12\u201315', coarse: 'arms' },
    /* 7.6.2 toning the stomach or waist adds core work (slimming still comes from fat loss overall) */
    belly: { label: 'Stomach', side: 'front', modes: ['tone', 'slim'], core: true, coarseLose: 'belly', tape: 1, photo: ['front', 'side'], re: /crunch|plank|dead bug|bird dog|leg raise|knee raise|v-up|hollow|ab wheel|rollout|sit-up|toes-to-bar|flutter/i, not: /side plank|copenhagen/i, days: ['lower', 'posterior', 'upper', 'full', 'push', 'pull'], pool: ['Dead bug', 'Plank', 'Reverse crunch', 'Cable crunch', 'Bird dog'], reps: '10\u201315' },
    waist: { label: 'Waist and sides', side: 'front', modes: ['tone', 'slim'], core: true, coarseLose: 'waist', tape: 1, re: /pallof|side plank|woodchop|twist|suitcase|bicycle|copenhagen|landmine rotation|stir the pot/i, days: ['lower', 'posterior', 'upper', 'full', 'push', 'pull'], pool: ['Side plank', 'Pallof press', 'Bicycle crunch', 'Cable woodchop', 'Suitcase carry'], reps: '10/side' },
    quads: { label: 'Front of thighs', side: 'front', re: /squat|leg press|lunge|leg extension|step-up|hack|sit-to-stand|knee extension/i, not: /calf|jump|cossack|lateral lunge/i, days: ['lower', 'full'], pool: ['Leg extension', 'Leg press', 'Dumbbell goblet squat', 'Bodyweight squat'], reps: '10\u201315', coarse: 'legs', tape: 3, slimAs: 'thighs' },
    innerthigh: { label: 'Inner thighs', side: 'front', re: /adduct|copenhagen|sumo|cossack|lateral lunge/i, days: ['lower', 'posterior', 'full'], pool: ['Hip adduction machine', 'Cossack squat', 'Lateral lunge'], reps: '10\u201315', coarse: 'legs', tape: 3, slimAs: 'inner thighs' },
    calves: { label: 'Calves', side: 'back', re: /calf/i, days: ['lower', 'posterior', 'full'], pool: ['Calf raise', 'Standing machine calf raise', 'Seated calf raise'], reps: '12\u201320', coarse: 'legs', tape: 'calf' },
    traps: { label: 'Upper back and traps', side: 'back', re: /shrug|face pull|rear delt|upright row/i, days: ['pull', 'upper', 'full'], pool: ['Face pull', 'Dumbbell shrug', 'Rear delt fly', 'Barbell shrug'], reps: '12\u201315', coarse: 'back', slimAs: 'upper back' },
    lats: { label: 'Back width (lats)', side: 'back', re: /pulldown|pull-up|chin-up|pullover|straight-arm|\brow\b|rows?$/i, not: /upright|rowing/i, days: ['pull', 'upper', 'full'], pool: ['Lat pulldown', 'Dumbbell row', 'Band pulldown', 'Backpack row'], reps: '10\u201312', coarse: 'back', slimAs: 'back fat' },
    lowerback: { label: 'Lower back', side: 'back', modes: ['build', 'tone'], re: /back extension|superman|reverse hyper|good morning|bird dog/i, days: ['posterior', 'pull', 'lower', 'full'], pool: ['Back extension', 'Superman hold', 'Bird dog'], reps: '10\u201312', coarse: 'back' },
    triceps: { label: 'Triceps', side: 'back', re: /tricep|pushdown|skull|french press|close-grip|dumbbell kickback|dip/i, days: ['push', 'upper', 'full'], pool: ['Triceps pushdown', 'Overhead triceps extension', 'Close-grip push-up', 'Band triceps extension'], reps: '10\u201315', coarse: 'arms', tape: 4, slimAs: 'arms' },
    glutes: { label: 'Glutes', side: 'back', re: /hip thrust|glute|bridge|abduction|romanian|sumo/i, not: /core|pelvic/i, days: ['lower', 'posterior', 'full'], pool: ['Hip thrust', 'Glute bridge', 'Cable glute kickback', 'Side-lying hip abduction'], reps: '10\u201315', coarse: 'glutes', tape: 'hips', photo: ['side', 'back'], slimAs: 'hips and glutes' },
    hamstrings: { label: 'Back of thighs', side: 'back', re: /hamstring|leg curl|romanian|good morning|nordic|^deadlift$/i, days: ['lower', 'posterior', 'full'], pool: ['Seated hamstring curl', 'Lying leg curl', 'Dumbbell Romanian deadlift', 'Hamstring walkout'], reps: '10\u201312', coarse: 'legs', tape: 3, slimAs: 'thighs' }
  };
  var ORDER = { front: ['shoulders', 'chest', 'biceps', 'forearms', 'belly', 'waist', 'quads', 'innerthigh', 'calves'], back: ['traps', 'shoulders', 'lats', 'triceps', 'lowerback', 'forearms', 'glutes', 'hamstrings', 'calves'] };
  var LIST = ['chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'traps', 'lats', 'lowerback', 'belly', 'waist', 'glutes', 'quads', 'hamstrings', 'innerthigh', 'calves'];
  var MODE = { build: 'Build up', tone: 'Tone', slim: 'Slim down' };
  function modes(k) { return P[k].modes || ALL; }
  function slimName(k) { return P[k].slimAs || P[k].label.toLowerCase(); }

  function bf() { var b = S.bodyFocus700; return b && typeof b === 'object' ? b : null; }
  /* 7.0.x saved build / lose lists become parts */
  function migrate(b) {
    if (b.parts) return b.parts;
    var p = {};
    var B = { chest: ['chest'], shoulders: ['shoulders'], back: ['lats'], arms: ['biceps', 'triceps'], legs: ['quads', 'hamstrings'], glutes: ['glutes'] };
    var L = { belly: ['belly'], waist: ['waist'], arms: ['biceps', 'triceps'], back: ['lats', 'traps'], hips: ['glutes', 'innerthigh'] };
    (b.build || []).forEach(function (a) { (B[a] || []).forEach(function (k) { p[k] = 'build'; }); });
    (b.lose || []).forEach(function (a) { (L[a] || []).forEach(function (k) { if (!p[k]) p[k] = 'slim'; }); });
    b.parts = p; return p;
  }
  function parts() { var b = bf(); return b ? migrate(b) : {}; }
  function store() {
    if (!bf()) S.bodyFocus700 = { parts: {}, build: [], lose: [], baby: false, cleared: false };
    var b = S.bodyFocus700; migrate(b); b.build = b.build || []; b.lose = b.lose || []; return b;
  }
  function picked(mode) { var p = parts(); return LIST.filter(function (k) { return p[k] && (!mode || p[k] === mode); }); }
  /* coarse lists for older readers */
  function derive(b) {
    var p = b.parts || {}, build = [], lose = [];
    LIST.forEach(function (k) {
      var m = p[k]; if (!m) return;
      if ((m === 'build' || m === 'tone') && P[k].coarse && build.indexOf(P[k].coarse) < 0) build.push(P[k].coarse);
      if (m === 'slim' || (m === 'tone' && P[k].coarseLose)) {
        var c = P[k].coarseLose || ({ biceps: 'arms', triceps: 'arms', lats: 'back', traps: 'back', glutes: 'hips', quads: 'hips', hamstrings: 'hips', innerthigh: 'hips' })[k];
        if (c && lose.indexOf(c) < 0) lose.push(c);
      }
    });
    b.build = build; b.lose = lose;
  }

  function dir() { return safe(function () { return goal518().dir; }, ''); }
  function muscleGoal() { return /^(bulk|recomp|strong)$/.test(dir()); }
  function pregStage() { return safe(function () { return (S.care686 || {}).preg || ''; }, ''); }
  /* Recovered is the normal case: the gentle path is only for "still recovering", or a birth in the last
     6 months (health check) that nobody has said is behind them. */
  function postpartum() {
    var b = bf(); if (pregStage() === 'pregnant') return false;
    if (b && (b.cleared || (b.baby && b.recovered === true))) return false;
    if (b && b.baby && b.recovered === false) return true;
    return pregStage() === 'bf' || pregStage() === 'post';
  }
  /* what gets extra sets: parts built or toned, plus shoulders and lats for a smaller waist with a muscle goal */
  function trained() {
    var p = parts(), out = {};
    LIST.forEach(function (k) { if ((p[k] === 'build' || p[k] === 'tone') && P[k].re) out[k] = p[k]; });
    if (p.waist === 'slim' || p.waist === 'tone') { if (muscleGoal()) ['shoulders', 'lats'].forEach(function (k) { if (!out[k] && p[k] !== 'slim') out[k] = 'build'; }); }
    return out;
  }
  function effBuild() { return Object.keys(trained()); }

  /* ---------- new moves and how-tos ---------- */
  var HOW = {
    'Core breathing': 'Lie on your back, knees bent. Breathe in so your ribs and belly widen. As you breathe out, gently lift the pelvic floor (as if stopping the flow of urine) and draw your lower belly in. Relax fully, then repeat.',
    'Heel slide': 'Lie on your back, knees bent. Breathe out, draw the lower belly in, and slowly slide one heel away until the leg is nearly straight, keeping your back and hips still. Slide it back and switch sides.',
    'Pelvic tilt': 'Lie on your back, knees bent. Breathe out and gently flatten your lower back into the floor by tilting your pelvis, then relax back to neutral.',
    'Side plank (knees)': 'Lie on your side with knees bent, elbow under your shoulder. Lift your hips so your body is straight from knees to head. Hold, breathing normally, then switch sides.',
    'Plank (knees)': 'Forearms under shoulders, knees on the floor, body straight from knees to head. Breathe out and draw the lower belly in. Stop if your belly domes or bulges along the middle.'
  };
  safe(function () { Object.keys(HOW).forEach(function (k) { if (!exerciseExamples.has(k)) exerciseExamples.set(k, HOW[k]); }); });
  safe(function () { if (typeof floorExercises !== 'undefined') Object.keys(HOW).forEach(function (k) { floorExercises.add(k); }); });
  if (typeof window.visualMovementPhoto === 'function') {
    var ph0 = window.visualMovementPhoto, PH = { 'Core breathing': 'Dead bug', 'Heel slide': 'Dead bug', 'Pelvic tilt': 'Glute bridge', 'Side plank (knees)': 'Plank', 'Plank (knees)': 'Plank' };
    window.visualMovementPhoto = function (n) { return ph0(n) || (PH[n] ? ph0(PH[n]) : null); };
  }

  /* ---------- the plan ---------- */
  var SIDE = /side bend|oblique|weighted russian twist/i;
  var HARD_CORE = /crunch|sit-?up|leg raise|knee raise|v-up|ab wheel|rollout|russian twist|toes to bar|hollow|mountain climber|jackknife|bicycle|flutter|scissor|^plank( \d.*)?$|^plank$/i;
  var CORE = /crunch|sit-?up|leg raise|knee raise|v-up|ab wheel|rollout|twist|toes to bar|hollow|climber|jackknife|bicycle|flutter|scissor|plank|dead bug|bird dog|pallof|pelvic|heel slide|core breathing/i;
  function nm(r) { return String(r).split('|')[0]; }
  var LOW = /calf|leg extension|lateral raise|fly|kickback|abduction|adduction|front raise|shrug|brisk walk|easy walk|step-up/i;
  function beginner() { return safe(function () { return (S.train537 || {}).level === 'beginner'; }, false); }
  function lib(n) { return safe(function () { return self543._t.LIB.find(function (y) { return y[0] === n; }) || null; }, null); }
  /* the move suits the person's equipment and limits */
  function can(n) {
    var t = safe(function () { return trainingEquipment(); }, null), x = lib(n);
    if (x && t && x[2] && !String(x[2]).split('+').every(function (k) { return (t.gear || []).indexOf(k) >= 0; })) return false;
    return safe(function () { return gymAllows(n, effectiveGymRestrictions(t || S.profile.trainingEquipment)); }, true);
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
    var b = bf(), pp = postpartum(), p = parts();
    if (!b && !pp) return list;
    var out = list.slice(), bumped = {}, added = 0;
    // smaller waist: no heavy side bends
    if (p.waist) out = out.filter(function (r) { return !SIDE.test(nm(r)); });
    var tr = trained();
    LIST.forEach(function (key) {
      var m = tr[key]; if (!m) return;
      var a = P[key]; if (a.days.indexOf(k) < 0) return;
      var want = m === 'build' ? 2 : 1, hits = 0;
      out = out.map(function (r, i) {
        var n = nm(r); if (hits >= want || bumped[i] || /back-off|warm/i.test(n) || !a.re.test(n) || (a.not && a.not.test(n))) return r;
        var q = String(r).split('|'), s = +q[1];
        if (!(s > 0)) return r;
        hits++; bumped[i] = 1; q[1] = String(Math.min(5, s + 1)); return q.join('|');
      });
      if (hits || (added >= 3 && !a.core)) return;
      var pick = a.pool.filter(function (n) { return can(n) && !out.some(function (r) { return nm(r) === n; }); })[0];
      if (!pick) return;
      var CR = safe(function () { return coachMoves760.CORE_REPS; }, {}) || {};
      var row = [pick, m === 'build' ? 3 : 2, CR[pick] || a.reps].join('|');
      /* 7.6.2 in the coach's style: their version of the move and their rep targets */
      row = safe(function () { return coachMoves760.styleRow(k, row, out); }, row);
      if (out.some(function (r) { return nm(r) === nm(row); })) return;
      /* while learning, keep sessions manageable: swap out a small finishing move instead of adding past 8 */
      if (beginner() && out.length >= (a.core ? 9 : 8)) {
        var focus = function (n) { return LIST.some(function (q) { return tr[q] && P[q].re && P[q].re.test(n) && !(P[q].not && P[q].not.test(n)); }); };
        var j = -1;
        for (var i2 = out.length - 1; i2 > 0; i2--) if (!bumped[i2] && LOW.test(nm(out[i2])) && !focus(nm(out[i2]))) { j = i2; break; }
        if (j < 0) return;
        out[j] = row; bumped[j] = 1; added++; return;
      }
      out.push(row); bumped[out.length - 1] = 1; added++;
    });
    // after a baby: deep core and pelvic floor instead of crunches and full planks
    if (pp) {
      var had = out.some(function (r) { return CORE.test(nm(r)); });
      out = out.filter(function (r) { return !HARD_CORE.test(nm(r)) && !/^(Dead bug|Bird dog)$/.test(nm(r)); });
      var cm = coreMoves(), n = /lower|posterior|full|upper/.test(k) || had ? 2 : 1;
      var start = ['push', 'pull', 'lower', 'posterior', 'upper', 'full'].indexOf(k) % cm.length;
      for (var i = 0; i < n; i++) { var mv = cm[(Math.max(0, start) + i) % cm.length]; if (!out.some(function (r) { return nm(r) === mv[0]; })) out.push(mv.join('|')); }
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

  /* ---------- the figures ---------- */
  var view = 'front', cur = '';
  function sex() {
    return safe(function () {
      var inSetup = !!document.querySelector('#app .orientation-shell');
      var s = (inSetup && setup596().draft && setup596().draft.sex) || S.profile.sex;
      return s === 'female' ? 'female' : 'male';
    }, 'male');
  }
  function fx(n) { return Math.round(n * 10) / 10; }
  /* Original line-art mannequin, drawn from a few numbers so a male and a female build share the same parts. */
  /* Tap areas over the anatomy artwork (img/body-<sex>-<side>.webp), in the artwork's 543 x 1448 grid.
     e: ellipse [cx, cy, rx, ry, rotate], p: polygon points, mirrored with m: [x mirror centre]. */
  var C = 272;
  var Z = {
    male: {
      front: {
        shoulders: { e: [[132, 330, 42, 52, 18]] }, chest: { e: [[212, 340, 62, 50, -4]] },
        biceps: { e: [[112, 440, 30, 62, 10]] }, forearms: { e: [[82, 580, 26, 72, 12]] },
        waist: { p: ['170,400 212,400 212,560 178,580 168,500'] }, belly: { r: [214, 392, 116, 180, 16] },
        quads: { e: [[205, 800, 52, 130, 4]] }, innerthigh: { e: [[252, 760, 16, 80, 0]] }, calves: { e: [[212, 1040, 32, 95, 3]] }
      },
      back: {
        traps: { p: ['272,215 345,300 272,470 199,300'] }, shoulders: { e: [[128, 345, 44, 52, 14]] },
        lats: { p: ['262,470 200,350 182,420 196,520 240,560'] }, triceps: { e: [[106, 450, 30, 62, 10]] },
        forearms: { e: [[78, 590, 26, 72, 12]] }, lowerback: { r: [240, 480, 64, 115, 14] },
        glutes: { e: [[222, 685, 60, 62, 0]] }, hamstrings: { e: [[215, 855, 46, 100, 3]] }, calves: { e: [[212, 1050, 40, 85, 3]] }
      }
    },
    female: {
      front: {
        shoulders: { e: [[140, 330, 38, 50, 16]] }, chest: { e: [[218, 338, 56, 44, -4]] },
        biceps: { e: [[120, 440, 28, 60, 10]] }, forearms: { e: [[90, 575, 24, 70, 12]] },
        waist: { p: ['180,400 220,410 220,545 188,560 176,480'] }, belly: { r: [222, 385, 104, 165, 14] },
        quads: { e: [[212, 740, 46, 95, 6]] }, innerthigh: { e: [[256, 720, 15, 70, 0]] }, calves: { e: [[215, 1030, 30, 95, 3]] }
      },
      back: {
        traps: { p: ['272,235 330,290 272,470 214,290'] }, shoulders: { e: [[138, 340, 40, 50, 14]] },
        lats: { p: ['258,470 214,300 192,400 204,510 238,545'] }, triceps: { e: [[114, 450, 28, 60, 10]] },
        forearms: { e: [[86, 585, 24, 70, 12]] }, lowerback: { r: [242, 480, 60, 100, 14] },
        glutes: { e: [[222, 690, 60, 66, 0]] }, hamstrings: { e: [[220, 845, 42, 78, 3]] }, calves: { e: [[222, 1025, 38, 80, 3]] }
      }
    }
  };
  function mirrorPts(pts) { return pts.split(' ').map(function (q) { var a = q.split(','); return (2 * C - +a[0]) + ',' + a[1]; }).join(' '); }
  function shapes(z, k) {
    var out = '';
    (z.e || []).forEach(function (v) {
      [[v[0], v[4] || 0], [2 * C - v[0], -(v[4] || 0)]].forEach(function (q) {
        out += '<ellipse cx="' + q[0] + '" cy="' + v[1] + '" rx="' + v[2] + '" ry="' + v[3] + '"' + (q[1] ? ' transform="rotate(' + q[1] + ' ' + q[0] + ' ' + v[1] + ')"' : '') + '/>';
      });
    });
    (z.p || []).forEach(function (pts) {
      out += '<polygon points="' + pts + '"/>';
      if (k !== 'traps') out += '<polygon points="' + mirrorPts(pts) + '"/>';
    });
    if (z.r) out += '<rect x="' + z.r[0] + '" y="' + z.r[1] + '" width="' + z.r[2] + '" height="' + z.r[3] + '" rx="' + z.r[4] + '"/>';
    return out;
  }
  function figure(side, sx) {
    var f = sx === 'female', p = parts(), zs = Z[f ? 'female' : 'male'][side];
    var r = ORDER[side].map(function (key) {
      if (!zs[key]) return '';
      var m = p[key] || '', on = cur === key;
      return '<g class="bm710-p' + (m ? ' m-' + m : '') + (on ? ' cur' : '') + '" data-part="' + key + '" role="button" tabindex="0" aria-label="' + E(P[key].label + (m ? ': ' + MODE[m] : ': not picked')) + '">' + shapes(zs[key], key) + '</g>';
    }).join('');
    return '<svg class="bm710-svg f-' + (f ? 'female' : 'male') + '" viewBox="0 20 543 1408" role="group" aria-label="' + (side === 'front' ? 'Front' : 'Back') + ' of body">' +
      '<image href="img/body-' + (f ? 'female' : 'male') + '-' + side + '.webp" x="0" y="0" width="543" height="1448" preserveAspectRatio="none"/>' + r + '</svg>';
  }
  function pickPanel() {
    if (!cur || !P[cur]) return '<p class="bm710-hint">Tap a part of the body to pick it.</p>';
    var m = parts()[cur] || '';
    return '<div class="bm710-pick" role="group" aria-label="' + E(P[cur].label) + '"><b>' + E(P[cur].label) + '</b><div class="bf700-chips">' +
      modes(cur).map(function (x) { var on = m === x; return '<button type="button" class="bf700-chip bm710-' + x + (on ? ' on' : '') + '" aria-pressed="' + on + '" onclick="bodyFocus700.set(\'' + cur + '\',\'' + x + '\')">' + MODE[x] + '</button>'; }).join('') +
      (m ? '<button type="button" class="bf700-chip bm710-none" onclick="bodyFocus700.set(\'' + cur + '\',\'\')">Clear</button>' : '') + '</div></div>';
  }
  function chosen() {
    var p = parts(), ks = picked();
    if (!ks.length) return '';
    return '<div class="bm710-chosen">' + ks.map(function (k) {
      return '<button type="button" class="bm710-tag m-' + p[k] + '" onclick="bodyFocus700.pick(\'' + k + '\')">' + E(P[k].label) + ' \u00b7 ' + MODE[p[k]] + '</button>';
    }).join('') + '</div>';
  }
  function listView() {
    var p = parts();
    return '<details class="bm710-list"><summary>Pick from a list instead</summary>' + LIST.map(function (k) {
      return '<div class="bm710-row"><span>' + E(P[k].label) + '</span><div>' + modes(k).map(function (x) {
        var on = p[k] === x;
        return '<button type="button" class="bm710-mini' + (on ? ' on m-' + x : '') + '" aria-pressed="' + on + '" aria-label="' + E(P[k].label + ': ' + MODE[x]) + '" onclick="bodyFocus700.set(\'' + k + '\',\'' + (on ? '' : x) + '\')">' + MODE[x] + '</button>';
      }).join('') + '</div></div>';
    }).join('') + '</details>';
  }
  function bodyMap() {
    return '<div class="bm710">' +
      '<div class="bm710-seg" role="group" aria-label="Body side">' + ['front', 'back'].map(function (s) { return '<button type="button" class="' + (view === s ? 'on' : '') + '" aria-pressed="' + (view === s) + '" onclick="bodyFocus700.side(\'' + s + '\')">' + cap(s) + ' view</button>'; }).join('') + '</div>' +
      '<div class="bm710-fig">' + figure(view, sex()) + '</div>' +
      '<div class="bm710-key"><span class="k-build">Build up</span><span class="k-tone">Tone</span><span class="k-slim">Slim down</span></div>' +
      pickPanel() + chosen() + listView() + '</div>';
  }

  /* ---------- the coach's notes ---------- */
  function names(ks, slim) { var a = ks.map(function (k) { return slim ? slimName(k) : P[k].label.toLowerCase(); }); return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || ''; }
  function notes() {
    var b = bf(); if (!b) return '';
    var p = parts(), out = [], d = dir();
    var sl = picked('slim'), tn = picked('tone'), bu = picked('build');
    if (sl.length) {
      out.push('<p><b>' + E(cap(names(sl, true))) + ':</b> fat can\u2019t be burned from one spot. It comes off the whole body as your overall body fat drops, and your genes decide where it goes first. The belly and back are often last, so keep going even when the scale moves before they do. Strength training keeps what\u2019s underneath firm.</p>');
      if (!/^(cut|recomp)$/.test(d)) out.push('<p class="bf700-act">Your goal isn\u2019t set to lose fat right now, so your calories won\u2019t bring body fat down. <button type="button" class="alt" onclick="bodyFocus700.goal()">Change my goal</button></p>');
    }
    if (tn.length) out.push('<p><b>Toning ' + E(names(tn)) + ':</b> toned means a little more muscle with less fat on top. Your plan adds a set for ' + (tn.length > 1 ? 'these' : 'it') + ' without going heavy enough to get bulky; the fat on top comes off with your calories.</p>');
    if ((p.belly) && !postpartum()) out.push('<p><b>Flatter stomach:</b> a strong deep core holds your stomach in, so your plan adds core work like dead bugs and planks.</p>');
    if (p.waist) out.push('<p><b>Smaller waist:</b> heavy weighted side bends are left out' + (muscleGoal() ? ', and extra shoulder and back work makes your waist look smaller next to them.' : '.') + '</p>');
    if (bu.length) out.push('<p><b>Building ' + E(names(bu)) + ':</b> muscle grows where you train it most, so ' + (bu.length > 1 ? 'these get' : 'it gets') + ' an extra set on the main moves each time you train ' + (bu.length > 1 ? 'them' : 'it') + '. Eat enough protein to grow.</p>');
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
    var b = bf() || { baby: false };
    return '<div class="bf700' + (inSetup ? ' bf700-setup' : '') + '">' +
      (inSetup ? '<h3>Body focus <small>(optional)</small></h3><p class="bf700-q">What would you like to change about how you look? Tap the body, then build it up, tone it or slim it down. Your coach works out the training.</p>' : '') +
      bodyMap() +
      '<label class="bf700-baby"><input type="checkbox" ' + (b.baby ? 'checked' : '') + ' onchange="bodyFocus700.baby(this.checked)"> I\u2019ve had a baby (at any time)</label>' +
      (b.baby ? '<p class="bf700-q">How are you since the birth?</p><div class="bf700-chips">' +
        '<button type="button" class="bf700-chip' + (b.recovered !== false ? ' on' : '') + '" aria-pressed="' + (b.recovered !== false) + '" onclick="bodyFocus700.recovered(true)">Fully recovered</button>' +
        '<button type="button" class="bf700-chip' + (b.recovered === false ? ' on' : '') + '" aria-pressed="' + (b.recovered === false) + '" onclick="bodyFocus700.recovered(false)">Still recovering</button></div>' : '') +
      (inSetup ? '' : '<div class="bf700-notes">' + notes() + '</div>') + '</div>';
  }
  function syncPriorities() {
    var b = bf(); if (!b) return;
    derive(b);
    var keep = (S.profile.priorities || []).filter(function (p) { return p === 'flexibility'; });
    var hadCore = (S.profile.priorities || []).indexOf('core') >= 0 && !b.coreAdded;
    var wantCore = !!(b.parts.belly || b.parts.waist);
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
    cur = '';
    sheet517('<div class="bf700-sheet"><h2>Body focus</h2><p>Tap the part of the body you\u2019d like to change. Your coach turns it into your training.</p>' + html(false) +
      '<button class="wide" onclick="closeSheet517();render()">Done</button></div>');
  }
  /* taps and keys on the figure */
  function hit(e) {
    var g = e.target && e.target.closest && e.target.closest('.bm710-p'); if (!g) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); cur = g.getAttribute('data-part'); redraw();
    setTimeout(function () { var pk = document.querySelector('.bm710-pick'); if (pk && pk.scrollIntoView) pk.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); var x = pk && pk.querySelector('button'); if (x && e.type === 'keydown') x.focus(); }, 0);
  }
  document.addEventListener('click', hit); document.addEventListener('keydown', hit);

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
  function summary() {
    var p = parts(), out = [];
    ['build', 'tone', 'slim'].forEach(function (m) {
      var ks = picked(m); if (!ks.length) return;
      out.push((m === 'build' ? 'Build ' : m === 'tone' ? 'Tone ' : 'Slim ') + ks.map(function (k) { return m === 'slim' ? slimName(k) : P[k].label.toLowerCase(); }).join(', '));
    });
    return cap(out.join(' \u00b7 '));
  }
  /* Profile → My plan: a row like My day */
  function profileRow() {
    var list = document.querySelector('.ph524 .list524'); if (!list || document.getElementById('row700')) return;
    var btn = document.createElement('button');
    btn.id = 'row700'; btn.setAttribute('onclick', 'bodyFocus700.open()');
    btn.innerHTML = '<div>Body focus<span>' + E(picked().length ? summary() : 'Pick the areas you want to change') + '</span></div>';
    var md = document.getElementById('row5924');
    if (md) md.after(btn); else list.appendChild(btn);
  }
  /* Workout tab: a line under today's session saying what the focus changed */
  function workoutNote() {
    if (typeof tab === 'undefined' || tab !== 'Workout' || document.getElementById('bf700-note')) return;
    if (typeof entryMode !== 'undefined' && entryMode === 'live') return;
    var pp = postpartum(); if (!pp && !picked().length) return;
    var card = document.querySelector('#app .rd-wo, #app .rd-session, #app .rd-card'); if (!card) return;
    var bits = [], eb = effBuild();
    if (eb.length) bits.push('extra work for ' + eb.map(function (k) { return P[k].label.toLowerCase(); }).join(', '));
    if (pp) bits.push('gentle core after baby (step ' + corePhase() + ' of 3)');
    if (!bits.length) bits.push('slimming comes from your calories, not spot exercises');
    var el = document.createElement('button'); el.id = 'bf700-note'; el.type = 'button'; el.className = 'bf700-note';
    el.setAttribute('onclick', 'bodyFocus700.open()');
    el.textContent = 'Body focus: ' + bits.join(' \u00b7 ');
    card.appendChild(el);
  }

  if (typeof render === 'function') {
    var r0 = render;
    window.render = render = function () {
      var x = r0.apply(this, arguments);
      safe(setupBlock); safe(function () { if (tab === 'Profile') profileRow(); }); safe(workoutNote); safe(placeProgress); setTimeout(function () { safe(placeProgress); }, 0); setTimeout(function () { safe(placeProgress); }, 120);
      return x;
    };
  }

  /* ---------- progress that matches the focus ---------- */
  // Tape: S.measure[].v = [weight, waist, chest, thigh, arm] (inches, as strings); hips and calf in S.measure701.
  var TAPE = [[1, 'Waist'], [2, 'Chest'], ['hips', 'Hips'], [3, 'Thigh'], [4, 'Arm'], ['calf', 'Calf']];
  function tracked() {
    var p = parts(), want = {}; // tape -> +1 grow, -1 shrink, 0 both or tone
    function add(i, d) { want[i] = want[i] === undefined ? d : want[i] === d ? d : 0; }
    LIST.forEach(function (k) {
      var m = p[k], t = P[k].tape; if (!m || t === undefined) return;
      add(t, P[k].core ? -1 : m === 'build' ? 1 : m === 'slim' ? -1 : 0);
    });
    return TAPE.filter(function (t) { return want[t[0]] !== undefined; }).map(function (t) { return [t[0], t[1], want[t[0]]]; });
  }
  function views() {
    var p = parts(), v = {};
    LIST.forEach(function (k) { if (!p[k]) return; (P[k].photo || [P[k].side]).forEach(function (s) { v[s] = 1; }); });
    return ['front', 'side', 'back'].filter(function (k) { return v[k]; });
  }
  function series(i) {
    return safe(function () {
      if (typeof i === 'string') return (S.measure701 || []).filter(function (m) { return m && +m[i] > 0; }).map(function (m) { return { date: m.date, n: +m[i] }; }).sort(byDate);
      return (S.measure || []).filter(function (m) { return m && m.v && +m.v[i] > 0; }).map(function (m) { return { date: m.date, n: +m.v[i] }; }).sort(byDate);
    }, []);
  }
  function byDate(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }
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
      var l = (pl || []).filter(function (q) { return q.view === k; }), z = l[l.length - 1];
      return '<li><b>' + cap(k) + '</b><span class="bf701-m">' + (pl == null ? '\u2026' : z ? l.length + ' photo' + (l.length > 1 ? 's' : '') + ' \u00b7 last ' + nice(z.date) : 'No photo yet') + '</span></li>';
    }).join('');
    var next = v.filter(function (k) { return !(pl || []).some(function (q) { return q.view === k; }); })[0] || v[0];
    return '<section class="bf701" id="bf701">' +
      '<div class="bf701-top"><h2>Body focus progress</h2><button type="button" class="alt bf701-edit" onclick="bodyFocus700.open()">Edit focus</button></div>' +
      '<p class="bf701-say">The scale can barely move while your shape changes. These show it: measure every 2 weeks, take photos every 4.</p>' +
      (t.length ? '<h3>Measurements</h3><ul class="bf701-list">' + rows + '</ul>' +
        '<button type="button" class="' + (due ? '' : 'alt ') + 'wide" onclick="bodyFocus700.measure()">' + (due ? (last ? 'Measure now \u00b7 due' : 'Take first measurements') : 'Update measurements') + '</button>' : '') +
      (v.length ? '<h3>Photos</h3><ul class="bf701-list">' + ph + '</ul>' +
        '<button type="button" class="alt wide" onclick="bodyFocus700.photo(\'' + next + '\')">Add ' + next + ' photo</button>' : '') +
      '</section>';
  }
  var WHERE = { 1: 'Waist: at your belly button.', 2: 'Chest: around the fullest part, under the arms.', hips: 'Hips: around the widest part of your bottom.', 3: 'Thigh: halfway up.', 4: 'Arm: around the biggest part, relaxed.', calf: 'Calf: around the widest part.' };
  function measureSheet() {
    var t = tracked();
    sheet517('<div class="sheet522 bf701-sheet"><h2>Measurements</h2><p class="say522">Measure first thing in the morning, before eating, with the tape snug but not tight. ' + t.map(function (x) { return WHERE[x[0]]; }).join(' ') + '</p>' +
      t.map(function (x) { var s = series(x[0]), z = s[s.length - 1]; return '<label>' + x[1] + ' (in)<input type="number" inputmode="decimal" min="0" step="0.1" id="bf701-m' + x[0] + '" placeholder="' + (z ? z.n : '') + '"></label>'; }).join('') +
      '<button class="wide" onclick="bodyFocus700.saveMeasure()">Save</button></div>');
  }
  function saveMeasure() {
    var v = ['', '', '', '', ''], extra = {}, any = false, anyV = false, bad = false;
    tracked().forEach(function (x) {
      var el = document.getElementById('bf701-m' + x[0]); if (!el || el.value === '') return;
      var n = +el.value; if (!(n > 0) || n > 120) { bad = true; return; }
      if (typeof x[0] === 'string') extra[x[0]] = n; else { v[x[0]] = String(n); anyV = true; }
      any = true;
    });
    if (bad) { alert('Enter measurements in inches, between 1 and 120.'); return; }
    if (!any) { closeSheet517(); return; }
    var d = safe(function () { return day(); }, td());
    if (anyV) {
      S.measure = S.measure || [];
      var same = S.measure.filter(function (m) { return m && m.date === d && m.v && !(+m.v[0] > 0); })[0];
      if (same) v.forEach(function (x, i) { if (x) same.v[i] = x; }); else S.measure.push({ date: d, v: v });
    }
    if (Object.keys(extra).length) {
      S.measure701 = S.measure701 || [];
      var e2 = S.measure701.filter(function (m) { return m && m.date === d; })[0];
      if (e2) Object.keys(extra).forEach(function (k) { e2[k] = extra[k]; }); else S.measure701.push(Object.assign({ date: d }, extra));
    }
    safe(function () { save(); }); closeSheet517(); safe(function () { render(); });
  }
  function placeProgress() {
    var app = document.getElementById('app'); if (!app) return;
    if (document.getElementById('bf701')) return;
    if (typeof entryMode !== 'undefined' && entryMode === 'live') return;
    var where = null;
    if (tab === 'Progress') where = app.querySelector(':scope > .rd-pghead');
    else if (tab === 'Profile') {
      // Under the weight card, once that layout is in place.
      var ph = app.querySelector(':scope > .ph524'), wc = ph && ph.querySelector(':scope > .lu-wcard');
      if (!wc) return;
      var h = progressCard(); if (!h) return;
      wc.insertAdjacentHTML('afterend', h);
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
    open: open, html: html, fix: fix, postpartum: postpartum, corePhase: corePhase, effBuild: effBuild, parts: parts, summary: summary,
    PARTS: P, figure: figure,
    /* 7.30.0 is this move for an area the person is working on? (shortday.js keeps those when time is short) */
    isFocus: function (n) { var t = trained(); return LIST.some(function (q) { return t[q] && P[q].re.test(n) && !(P[q].not && P[q].not.test(n)); }); },
    set: function (k, m) {
      if (!P[k]) return;
      var b = store(); if (m && modes(k).indexOf(m) >= 0) b.parts[k] = m; else delete b.parts[k];
      cur = k; changed();
    },
    pick: function (k) { cur = P[k] ? k : ''; if (P[k] && P[k].side !== view && ORDER[view].indexOf(k) < 0) view = P[k].side; redraw(); },
    side: function (s) { view = s === 'back' ? 'back' : 'front'; if (cur && ORDER[view].indexOf(cur) < 0) cur = ''; redraw(); },
    baby: function (v) { var b = store(); b.baby = !!v; if (v) { b.recovered = true; b.cleared = false; } changed(); },
    recovered: function (v) { var b = store(); b.recovered = !!v; if (!v) { b.cleared = false; b.coreStart = td(); } changed(); },
    clear: function () { var b = store(); b.cleared = true; if (b.baby) b.recovered = true; changed(); },
    unclear: function () { var b = store(); b.cleared = false; if (b.baby) b.recovered = false; b.coreStart = td(); changed(); },
    goal: function () { safe(function () { closeSheet517(); }); safe(function () { tab = 'Goals'; render(); window.scrollTo(0, 0); }); }
  };

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.bf700 h3{margin:16px 0 2px}.bf700 h3 small{font-weight:400;color:var(--k-9fb3a4,#9fb3a4)}.bf700-q{margin:0 0 6px;color:var(--k-c9dccb,#c9dccb)}' +
    '.bf700-chips{display:flex;flex-wrap:wrap;gap:8px}' +
    '.bf700-chip{flex:0 0 auto;width:auto!important;margin:0!important;padding:9px 14px!important;border-radius:999px!important;background:transparent!important;border:1px solid var(--k-4d6a54,#4d6a54)!important;color:var(--k-d8ecd9,#d8ecd9)!important;font-weight:600}' +
    '.bf700-chip.on{background:#a5ef91!important;border-color:#a5ef91!important;color:#0d1f12!important}' +
    '.bf700-chip.bm710-tone.on{background:#6cc7f0!important;border-color:#6cc7f0!important}.bf700-chip.bm710-slim.on{background:#f0b46c!important;border-color:#f0b46c!important}' +
    '.bf700-baby{display:flex!important;align-items:center;gap:10px;margin:16px 0 4px}.bf700-baby input{width:22px!important;height:22px}' +
    '.bf700-h{margin:18px 0 4px;font-size:1rem}.bf700-notes p{margin:12px 0;line-height:1.45}.bf700-notes button{margin-top:6px}.bf700-act button{display:inline-block;width:auto;margin-left:6px}' +
    /* body map */
    '.bm710{margin:8px 0 0}.bm710-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;max-width:260px;margin:6px auto 4px}' +
    '.bm710-seg button{margin:0!important;padding:8px!important;border-radius:999px!important;background:transparent!important;border:1px solid var(--k-4d6a54,#4d6a54)!important;color:var(--k-d8ecd9,#d8ecd9)!important;font-weight:600}' +
    '.bm710-seg button.on{background:var(--k-2b4a33,#2b4a33)!important;border-color:var(--k-a5ef91,#a5ef91)!important;color:var(--k-a5ef91,#a5ef91)!important}' +
    '.bm710-fig{display:flex;justify-content:center}.bm710-svg{width:auto!important;max-width:100%;height:min(48vh,420px)!important;touch-action:manipulation;border-radius:16px;background:#0b1410}' +
    '.bm710-p>*{fill:rgba(255,255,255,0);stroke:rgba(230,255,230,.28);stroke-width:2;stroke-dasharray:6 6;cursor:pointer;transition:fill .15s}' +
    '.bm710-p:hover>*{fill:rgba(255,255,255,.08)}.bm710-p:focus{outline:none}.bm710-p:focus-visible>*,.bm710-p.cur>*{stroke:#fff;stroke-width:4;stroke-dasharray:none}' +
    '.bm710-p.m-build>*{fill:rgba(165,239,145,.62);stroke:#a5ef91;stroke-dasharray:none}.bm710-p.m-tone>*{fill:rgba(108,199,240,.62);stroke:#6cc7f0;stroke-dasharray:none}.bm710-p.m-slim>*{fill:rgba(240,180,108,.66);stroke:#f0b46c;stroke-dasharray:none}' +
    '.bm710-key{display:flex;justify-content:center;gap:14px;margin:6px 0 2px;font-size:.8rem;color:var(--k-c9dccb,#c9dccb)}.bm710-key span:before{content:"";display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}' +
    '.bm710-key .k-build:before{background:#a5ef91}.bm710-key .k-tone:before{background:#6cc7f0}.bm710-key .k-slim:before{background:#f0b46c}' +
    '.bm710-hint{text-align:center;color:var(--k-9fb3a4,#9fb3a4);margin:8px 0}.bm710-pick{margin:10px 0;padding:12px;border-radius:14px;background:var(--k-ffffff0d,rgba(255,255,255,.05))}.bm710-pick b{display:block;margin-bottom:8px}' +
    '.bm710-chosen{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.bm710-tag{width:auto!important;margin:0!important;padding:6px 10px!important;border-radius:999px!important;font-size:.85rem;font-weight:600;color:#0d1f12!important;border:0!important}' +
    '.bm710-tag.m-build{background:#a5ef91!important}.bm710-tag.m-tone{background:#6cc7f0!important}.bm710-tag.m-slim{background:#f0b46c!important}' +
    '.bm710-list{margin:10px 0;border:1px solid var(--k-ffffff1a,rgba(255,255,255,.1));border-radius:14px;padding:4px 12px}.bm710-list summary{padding:8px 0;cursor:pointer;color:var(--k-c9dccb,#c9dccb)}' +
    '.bm710-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--k-ffffff0f,rgba(255,255,255,.06))}.bm710-row>span{font-size:.9rem}.bm710-row>div{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}' +
    '.bm710-mini{width:auto!important;margin:0!important;padding:5px 8px!important;font-size:.75rem;border-radius:999px!important;background:transparent!important;border:1px solid var(--k-4d6a54,#4d6a54)!important;color:var(--k-d8ecd9,#d8ecd9)!important}' +
    '.bm710-mini.on.m-build{background:#a5ef91!important;color:#0d1f12!important}.bm710-mini.on.m-tone{background:#6cc7f0!important;color:#0d1f12!important}.bm710-mini.on.m-slim{background:#f0b46c!important;color:#0d1f12!important}' +
    /* progress card */
    '.bf701{margin:14px 0;padding:16px;border-radius:18px;background:var(--k-ffffff0a,rgba(255,255,255,.04));border:1px solid var(--k-a5ef912e,rgba(165,239,145,.18))}' +
    '.bf701-top{display:flex;align-items:center;justify-content:space-between;gap:10px}.bf701 h2{margin:0;font-size:1.15rem}.bf701-edit{width:auto!important;margin:0!important;padding:6px 12px!important;white-space:nowrap;flex:0 0 auto}' +
    '.bf701-say{margin:8px 0 4px;color:var(--k-c9dccb,#c9dccb);line-height:1.4}.bf701 h3{margin:18px 0 6px;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:var(--k-9fb3a4,#9fb3a4)}' +
    '.bf701-list{list-style:none;margin:0 0 10px;padding:0}.bf701-list li{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--k-ffffff12,rgba(255,255,255,.07))}' +
    '.bf701-m{text-align:right;color:var(--k-d8ecd9,#d8ecd9)}.bf701-d{display:block;font-size:.85rem;color:var(--k-9fb3a4,#9fb3a4)}.bf701-d.up{color:var(--k-a5ef91,#a5ef91)}.bf701-d.down{color:var(--k-f0b46c,#f0b46c)}' +
    '.bf701-sheet label{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:10px 0}.bf701-sheet input{max-width:140px}' +
    '.bf700-note{display:block;width:100%;margin:10px 0 0;text-align:left;background:var(--k-a5ef9114,rgba(165,239,145,.08))!important;border:1px solid var(--k-a5ef9140,rgba(165,239,145,.25))!important;color:var(--k-d8ecd9,#d8ecd9)!important;border-radius:12px;padding:10px 12px;font-size:.9rem}' +
    '</style>');
})();
