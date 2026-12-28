/* MyFit 6.8.0: three things setup collected poorly or not at all.
   1. Experience: "How long have you been training?" in the gym step of setup.
   2. Health check: a short PAR-Q-style list. It never blocks anyone. A "yes" suggests a doctor's OK,
      and heart or blood pressure brings breathing cues, a gentler plan and lower-salt meals.
   3. Legs and balance: when limits (deep squats, floor, knees) leave a lifting day with no leg work,
      knee-friendly moves are added; people 60 and over also get balance work. */
(function () {
  'use strict';
  var E = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };

  /* ---------- 1. Experience ---------- */
  var LEVELS = [['beginner', 'Brand new, or back after a long break'], ['some', 'Under 1 year'], ['exp', '1 to 3 years'], ['adv', '3+ years']];

  /* ---------- 2. Health check ---------- */
  var Q = [
    ['heart', 'A doctor has said I have a heart condition or high blood pressure'],
    ['chest', 'I get chest pain when active, or have in the last month at rest'],
    ['dizzy', 'I lose my balance from dizziness, or have fainted recently'],
    ['meds', 'I take medicine for a chronic condition, such as diabetes or blood pressure'],
    ['joint', 'I have a bone or joint problem that activity could make worse'],
    ['supervised', 'A doctor has said I should only exercise with medical supervision'],
    ['preg', 'I\u2019m pregnant or gave birth in the last 6 months'],
    ['sugar', 'I have pre-diabetes, diabetes or blood sugar that runs high'],
    ['salt', 'My doctor wants me to eat less salt']
  ];
  function H() { return safe(function () { return S.health680; }, null); }
  function has(k) { var h = H(); return !!(h && h.yes && h.yes.indexOf(k) >= 0); }
  function anyYes() { var h = H(); return !!(h && h.yes && h.yes.length); }
  function strong() { return has('chest') || has('supervised') || has('dizzy'); }
  function heart() { return has('heart'); }

  /* 6.9.3 In setup, one question first: the list only opens when something applies. */
  var gateYes = false;
  var SHORT = 'A heart condition or high blood pressure \u00b7 blood sugar or pre-diabetes \u00b7 low salt \u00b7 chest pain when active \u00b7 dizziness or fainting \u00b7 medicine for a chronic condition, such as diabetes \u00b7 a bone or joint problem \u00b7 told to exercise only with medical supervision \u00b7 pregnant or gave birth in the last 6 months';
  function gateHTML(sel) {
    var none = sel.indexOf('none') >= 0;
    return '<fieldset class="hc680 hc693"><legend>Health check</legend>' +
      '<p>Do any of these apply to you?</p><p class="hc693-list">' + E(SHORT) + '</p>' +
      '<div class="hc693-yn"><button type="button" class="' + (none ? 'on' : 'alt') + '" aria-pressed="' + none + '" onclick="health680.gate(false)">None of these</button>' +
      '<button type="button" class="alt" aria-pressed="false" onclick="health680.gate(true)">Yes, one or more</button></div>' +
      '<p class="hc693-note">Your answers stay on this phone. Nothing here stops you using Rep Your World.</p></fieldset>';
  }
  function gate(yes) {
    var box = document.querySelector('#app .hc680'); if (!box) return;
    if (yes) { gateYes = true; var cur = safe(function () { return setup596().draft.health680 || []; }, []).filter(function (k) { return k !== 'none'; }); setupField596('health680', cur); box.outerHTML = healthHTML(cur, 'setup'); }
    else { gateYes = false; setupField596('health680', ['none']); box.outerHTML = gateHTML(['none']); }
  }
  function healthHTML(sel, prefix) {
    if (prefix === 'setup' && !gateYes && !sel.filter(function (k) { return k !== 'none'; }).length) return gateHTML(sel);
    return '<fieldset class="hc680"><legend>Health check</legend>' +
      '<p>Tick any that apply. Your answers stay on this phone and shape your plan. Nothing here stops you using Rep Your World.</p>' +
      Q.map(function (q) {
        return '<label><input type="checkbox" value="' + q[0] + '"' + (sel.indexOf(q[0]) >= 0 ? ' checked' : '') +
          ' onchange="health680.tick(\'' + prefix + '\',this)"> ' + E(q[1]) + '</label>';
      }).join('') +
      '<label><input type="checkbox" value="none"' + (sel.indexOf('none') >= 0 ? ' checked' : '') + ' onchange="health680.tick(\'' + prefix + '\',this)"> None of these</label>' +
      '<p class="hc680-say" data-hc-say>' + E(advice(sel)) + '</p></fieldset>';
  }
  function advice(sel) {
    var yes = sel.filter(function (k) { return k !== 'none'; });
    if (!yes.length) return '';
    if (yes.indexOf('chest') >= 0 || yes.indexOf('supervised') >= 0 || yes.indexOf('dizzy') >= 0)
      return 'Please talk to your doctor before you start training. You can still set up Rep Your World and plan meals now.';
    var t = 'We suggest checking with your doctor before you start. ';
    if (yes.indexOf('heart') >= 0) t += 'Your plan starts gentler, your coach reminds you to breathe through each lift, and meals go easy on salt. ';
    else if (yes.indexOf('salt') >= 0) t += 'Meals go easy on salt. ';
    if (yes.indexOf('sugar') >= 0) t += 'Meals go lighter on added sugar and sweet breakfasts and desserts show up less often. Check with your doctor about your food and any medicine; this plan does not replace their advice. ';
    if (yes.indexOf('joint') >= 0 && yes.indexOf('heart') < 0) t += 'Your first weeks start gentler. ';
    if (yes.indexOf('joint') >= 0) t += 'Mark the joint under Movement limits below so your coach can work around it. ';
    if (yes.indexOf('preg') >= 0) t += 'Your plan uses pregnancy-safe exercises and starts gentle, with a slower build-up. ';
    return t.trim();
  }
  function readTicks(box) {
    return Array.prototype.slice.call(box.querySelectorAll('input[type=checkbox]:checked')).map(function (i) { return i.value; });
  }
  function tick(prefix, input) {
    var box = input.closest('.hc680'); if (!box) return;
    if (input.value === 'none' && input.checked) box.querySelectorAll('input[type=checkbox]').forEach(function (i) { if (i.value !== 'none') i.checked = false; });
    if (input.value !== 'none' && input.checked) { var n = box.querySelector('input[value=none]'); if (n) n.checked = false; }
    var sel = readTicks(box);
    var say = box.querySelector('[data-hc-say]'); if (say) say.textContent = advice(sel);
    if (prefix === 'setup') setupField596('health680', sel);
  }

  /* Conditions the existing limits layer already plans around. */
  function applyConditions(sel) {
    var g = safe(function () { return S.profile.trainingEquipment; }, null);
    if (!g || !Array.isArray(g.restrictions)) return;
    var want = { cond_heart: sel.indexOf('heart') >= 0, cond_preg: sel.indexOf('preg') >= 0 };
    var before = g.restrictions.join();
    Object.keys(want).forEach(function (k) {
      var i = g.restrictions.indexOf(k);
      if (want[k] && i < 0) g.restrictions.push(k);
      if (!want[k] && i >= 0 && (S.health680 || {}).added && S.health680.added.indexOf(k) >= 0) g.restrictions.splice(i, 1);
    });
    S.health680.added = Object.keys(want).filter(function (k) { return want[k]; });
    if (g.restrictions.join() !== before) safe(function () { logGymChange(g); });
  }
  function saveHealth(sel) {
    var yes = sel.filter(function (k) { return k !== 'none'; });
    S.health680 = Object.assign({}, S.health680 || {}, { yes: yes, answered: today() });
    applyConditions(yes);
    S.prep = S.prep || {};
    if (yes.indexOf('heart') >= 0 || yes.indexOf('salt') >= 0) S.prep.lowSalt680 = true;
    else if (S.prep.lowSalt680 && !S.prep.lowSaltOwn680) delete S.prep.lowSalt680;
    if (yes.indexOf('sugar') >= 0) S.prep.lowSugar742 = true;
    else delete S.prep.lowSugar742;
  }

  /* ---------- setup: add both questions to the gym step ---------- */
  if (typeof setupHTML596 === 'function') {
    var html0 = setupHTML596;
    setupHTML596 = function () {
      var h = html0.apply(this, arguments);
      try {
        if (h.indexOf('Session duration (minutes)') < 0 || h.indexOf('data-exp680') >= 0) return h;
        var d = setup596().draft;
        var lv = d.level680 || '';
        var exp = '<label data-exp680>How long have you been training?<select onchange="setupField596(\'level680\',this.value)">' +
          '<option value=""' + (lv ? '' : ' selected') + '>Choose one</option>' +
          LEVELS.map(function (l) { return '<option value="' + l[0] + '"' + (lv === l[0] ? ' selected' : '') + '>' + E(l[1]) + '</option>'; }).join('') +
          '</select></label>';
        var anchor = h.indexOf('<div data-two735="ask">') >= 0 ? '<div data-two735="ask">' : '<label>Usual training time';
        if (h.indexOf(anchor) >= 0) h = h.replace(anchor, exp + anchor);
        else h = h.replace('<label>Session duration (minutes)', exp + '<label>Session duration (minutes)');
        var hc = healthHTML(Array.isArray(d.health680) ? d.health680 : [], 'setup');
        var lim = h.indexOf('<h3>Movement limits</h3>') >= 0 ? '<h3>Movement limits</h3>' : null;
        if (!lim) { var m = h.match(/<[a-z0-9]+[^>]*>\s*Movement limits\s*</i); lim = m ? m[0].replace(/<$/, '') : null; }
        h = lim && h.indexOf(lim) >= 0 ? h.replace(lim, hc + lim) : h.replace('<label>Session duration (minutes)', hc + '<label>Session duration (minutes)');
      } catch (e) { console.warn('health680 setup', e); }
      return h;
    };
  }
  if (typeof setupFinish596 === 'function') {
    var finish0 = setupFinish596;
    setupFinish596 = function () {
      var st = setup596(), was = st.completed, d = st.draft;
      var sel = Array.isArray(d.health680) ? d.health680.slice() : null;
      var lv = d.level680;
      var out = finish0.apply(this, arguments);
      try {
        if (!was && setup596().completed) {
          if (sel) saveHealth(sel);
          if (lv) {
            var t = S.train537 = S.train537 || {};
            t.start = today(); t.level = lv === 'adv' ? 'exp' : lv; t.adv = lv === 'adv' ? 1 : 0; t.lvAsked = 1;
          }
          save();
        }
      } catch (e) { console.warn('health680 finish', e); }
      return out;
    };
  }

  /* ---------- health check later: Workout → More and Profile ---------- */
  function open() {
    var h = H(), sel = h && h.yes ? h.yes.slice() : [];
    if (h && h.answered && !sel.length) sel = ['none'];
    sheet517('<div class="sheet522 hc680-sheet"><h2>Health check</h2>' + healthHTML(sel, 'sheet') +
      '<label class="hc680-salt"><input type="checkbox" id="hc680salt"' + (safe(function () { return S.prep.lowSalt680; }, false) ? ' checked' : '') + '> Go easy on salt in my meal plan</label>' +
      '<div class="actions"><button onclick="health680.save()">Save</button><button class="alt" onclick="closeSheet517()">Cancel</button></div></div>');
  }
  function saveSheet() {
    var box = document.querySelector('#sheet517 .hc680'); if (!box) return;
    var sel = readTicks(box);
    var salt = document.getElementById('hc680salt');
    saveHealth(sel);
    if (salt) {
      if (salt.checked) { S.prep.lowSalt680 = true; if (!heart() && !has('salt')) S.prep.lowSaltOwn680 = true; }
      else if (!heart() && !has('salt')) { delete S.prep.lowSalt680; delete S.prep.lowSaltOwn680; }
    }
    save(); closeSheet517(); render();
  }

  /* ---------- lower-salt meals ---------- */
  var SALTY = /^(pizza, pepperoni|poutine|bacon|ackee and saltfish|salt cod|ketchup chips|montreal smoked meat|donair|sliced ham|sausage|hot dog|peameal bacon|turkey bacon|salt beef|smoked salmon|fish and chips|breaded fried fish|tourtiere|pea soup|club sandwich|cheeseburger)$/i;
  var SALTY_DISH = /\bcretons\b|\bpoutine\b/i; // 7.46.1 salty whatever they are made from here
  var SAUCE = /^(soy sauce|fish sauce|miso)$/i;
  function salty(r) {
    if (!r || !Array.isArray(r[2])) return false;
    if (SALTY_DISH.test(String(r[1] || ''))) return true;
    var sauce = 0;
    for (var i = 0; i < r[2].length; i++) {
      var n = String(r[2][i][0] || '');
      if (SALTY.test(n)) return true;
      if (SAUCE.test(n)) sauce += +r[2][i][1] || 0;
    }
    return sauce > 20;
  }
  /* 7.42.0 blood sugar: fewer sugary meals. A dish is sugary when it holds 12 g or more of added sugar
     (sugar, maple syrup, honey, jam) or is a sweet-by-name dish. Savoury dishes and plain fruit stay. */
  var SWEET = /pancake|waffle|french toast|cereal|granola|pudding|ch\u00f4meur|cr\u00eape|muffin|cake|cookie|brownie|timbit|beavertail|butter tart|ice cream|donut|doughnut|sugar pie/i;
  var ADDED = { 'sugar': 1, 'maple syrup': 1, 'honey': 1, 'jam': 1 };
  function sugary(r) {
    if (!r || !Array.isArray(r[2])) return false;
    var g = 0;
    for (var i = 0; i < r[2].length; i++) { var n = String(r[2][i][0] || ''); if (ADDED[n]) g += +r[2][i][1] || 0; if (/^(cereal|granola|pancake)$/.test(n)) return true; }
    return g >= 12 || SWEET.test(String(r[1] || ''));
  }
  if (typeof recipeAllowed === 'function') {
    var allowed0 = recipeAllowed;
    recipeAllowed = function (r) {
      if (!allowed0.apply(this, arguments)) return false;
      try { if (S.prep && S.prep.lowSalt680 && salty(r)) return false; } catch (e) { }
      try { if (S.prep && S.prep.lowSugar742 && sugary(r)) return false; } catch (e) { }
      return true;
    };
  }

  /* ---------- 3. Legs and balance ---------- */
  try {
    ['Single-leg glute bridge', 'Glute bridge hold', 'Side plank (knees)', 'Pelvic tilt'].forEach(function (n) { floorExercises.add(n); });
  } catch (e) { }
  try {
    exerciseExamples.set('Sit-to-stand', 'Sit near the front of a sturdy, high chair with feet flat. Lean forward slightly and stand up without using your hands if you can, then sit back down slowly. Use a higher seat or a cushion if your knees complain.');
    exerciseExamples.set('Single-leg balance', 'Stand tall beside a counter with fingertips on it. Lift one foot a few inches and hold. Use less hand support as you get steadier.');
    exerciseExamples.set('Standing hip abduction', 'Hold a counter and stand tall. Lift one leg out to the side with toes forward, keeping your body upright, then lower slowly.');
  } catch (e) { }
  if (typeof window.visualMovementPhoto === 'function') {
    var photo0 = window.visualMovementPhoto;
    var PH = { 'Sit-to-stand': 'Chair squat', 'Standing hip abduction': 'Side-lying hip abduction' };
    window.visualMovementPhoto = function (name) { return photo0(name) || (PH[name] ? photo0(PH[name]) : null); };
  }

  var LEGDAYS = ['full', 'lower', 'posterior'];
  var LEG = /leg|squat|lunge|calf|step-?up|hip thrust|deadlift|glute|bridge|knee|hamstring|sit-to-stand|hip abduction|hip extension|good morning|swing/i;
  function rs() { return safe(function () { return effectiveGymRestrictions(S.profile.trainingEquipment); }, []); }
  function ok(name, r) { return safe(function () { return gymAllows(name, r); }, false); }
  function age() { return +safe(function () { return S.profile.age; }, 0) || 0; }
  function hasGear(k) { return safe(function () { return (S.profile.trainingEquipment.gear || []).indexOf(k) >= 0; }, false); }

  if (typeof exerciseList === 'function') {
    var list0 = exerciseList;
    window.exerciseList = exerciseList = function (k) {
      var rows = list0.apply(this, arguments);
      try {
        if (!Array.isArray(rows) || LEGDAYS.indexOf(k) < 0 || !rows.length) return rows;
        var r = rs(), out = rows.slice();
        var name = function (row) { return String(row).split('|')[0]; };
        var legs = out.filter(function (row) { return LEG.test(name(row)); }).length;
        var want = k === 'full' ? 1 : 2;
        var adds = [];
        if (legs < want) {
          var pool = [['Sit-to-stand', '|2|8\u201312'], ['Standing calf raise', '|2|12\u201315']];
          if (hasGear('bench') || hasGear('dumbbells')) pool.splice(1, 0, ['Bodyweight step-up', '|2|8/side']);
          pool.push(['Standing hip abduction', '|2|10/side']);
          pool.forEach(function (p) {
            if (legs + adds.length >= want) return;
            if (out.some(function (row) { return name(row) === p[0]; })) return;
            if (!ok(p[0], r)) return;
            adds.push(p[0] + p[1]);
          });
          // Keep the session the same length: swap out the last upper-body move when the day is already full.
          adds.forEach(function (a) {
            if (out.length >= 4) {
              for (var i = out.length - 1; i >= 0; i--) { if (!LEG.test(name(out[i]))) { out.splice(i, 1); break; } }
            }
            out.push(a);
          });
        }
        if (age() >= 60 && !out.some(function (row) { return /balance/i.test(name(row)); }) && ok('Single-leg balance', r))
          out.push('Single-leg balance|2|20\u201330 sec/side');
        return out;
      } catch (e) { return rows; }
    };
  }

  /* ---------- breathing cue on lifting days ---------- */
  var CUE = 'Breathe out as you push and in as you lower. Don\u2019t hold your breath. Stop and rest if you feel dizzy, short of breath or any chest pain.';
  function addCue() {
    if (!heart()) return;
    var app = document.getElementById('app'); if (!app) return;
    var card = app.querySelector('.rd-workout .rd-session, .rd .rd-today-wo, .rd .wn-wo:not(.wn-done) .rd-today-in');
    var live = app.querySelector('.live-workout, .lw-card, [data-live-workout]');
    [card, live].forEach(function (el) {
      if (!el || el.querySelector('.hc680-cue')) return;
      var p = document.createElement('p'); p.className = 'hc680-cue'; p.textContent = CUE; el.appendChild(p);
    });
  }

  /* ---------- entry points: Workout → More and Profile → My plan ---------- */
  function addRows() {
    var app = document.getElementById('app'); if (!app) return;
    if (tab === 'Workout') {
      var list = app.querySelector('.rd-workout .rd-more-list');
      if (list && !list.querySelector('[data-hc680]')) {
        var b = document.createElement('button'); b.setAttribute('data-hc680', '');
        b.innerHTML = '<span>Health check<small>' + (anyYes() ? (strong() ? 'See your doctor before training' : 'Your answers shape your plan') : 'A few questions so your plan stays safe') + '</small></span>\u203a';
        b.onclick = open;
        list.appendChild(b);
      }
    }
    if (strong()) {
      var top = app.querySelector('.rd');
      if (top && (tab === 'Workout' || tab === 'Home') && !top.querySelector('.hc680-warn')) {
        var w = document.createElement('div'); w.className = 'hc680-warn';
        w.innerHTML = '<b>Check with your doctor before training.</b> Your health check says exercise needs a doctor\u2019s OK first. <button class="alt" onclick="health680.open()">Review</button>';
        var head = tab === 'Home' ? null : top.querySelector('.rd-hero, .rd-head'); // Today: above what's next
        if (head && head.nextSibling) top.insertBefore(w, head.nextSibling); else top.insertBefore(w, top.firstChild);
      }
    }
    addCue();
  }
  if (typeof render === 'function') {
    var render0 = render;
    render = function () {
      var out = render0.apply(this, arguments);
      try { addRows(); } catch (e) { }
      return out;
    };
  }

  var st = document.createElement('style');
  st.textContent = '.hc680{border:1px solid var(--k-a5ef9140,rgba(165,239,145,.25));border-radius:14px;padding:12px 14px;margin:12px 0;display:grid;gap:8px}' +
    '.hc680 legend{font-weight:700;padding:0 6px}.hc680 label{display:flex;gap:10px;align-items:flex-start;font-size:.95rem;line-height:1.35}' +
    '.hc680 input{width:auto;margin-top:3px;flex:none}.hc680-say:empty{display:none}.hc680-say{margin:4px 0 0;color:var(--k-ffd27a,#ffd27a)}' +
    '.hc680-cue{margin:10px 0 0;font-size:.9rem;color:var(--k-cfe6cf,#cfe6cf);border-left:3px solid var(--k-a5ef91,#a5ef91);padding-left:10px}' +
    '.hc680-warn{background:var(--k-3a2a12,#3a2a12);border:1px solid var(--k-c9922e,#c9922e);color:var(--k-ffe2b0,#ffe2b0);border-radius:14px;padding:12px 14px;margin:10px 0}' +
    '.hc693-list{margin:0;color:var(--k-cfe6cf,#cfe6cf);font-size:.9rem;line-height:1.45}.hc693-yn{display:flex;gap:8px;flex-wrap:wrap}.hc693-yn button{flex:1;min-width:140px}.hc693-note{margin:0;font-size:.85rem;color:var(--k-9fb3a4,#9fb3a4)}' +
    '.hc680-warn button{margin-top:8px}.hc680-salt{display:flex;gap:10px;align-items:center;margin:6px 0 12px}.hc680-salt input{width:auto}';
  document.head.appendChild(st);

  window.health680 = { open: open, save: saveSheet, tick: tick, gate: gate, _t: { sugary: sugary, salty: salty, advice: advice, has: has } };
})();
