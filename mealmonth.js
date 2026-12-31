/* 6.7.0 Month meal planner and your own calorie and macro targets, for people who plan their own meals
   ("Meals: I plan", Partial or On my own). Builds on My meals (features, selfMeals544): the same recipe picker,
   own meals, day and week templates, and S.self543.mp {"YYYY-MM-DD|Meal": "recipe name"}.
   What it adds:
   - My meals on the Food tab again (the redesign had hidden it): today's meals, My month and My targets.
   - My meal month: four weeks, each day with meals chosen and its calories against the target.
     Tap a day to choose its meals. Save a day as a "saved day" and tap days to place it.
     Copy a week to the weeks after. Fill a week from a template. Grocery list for any week.
   - My targets: your own calories, protein and fat; carbs fill the rest so the numbers always add up.
     Safety notes for very low calories, very high protein and low fat. "Use MyFit's estimate" undoes it.
   Storage: S.profile.myTargets660 {k,p,f}; S.mealmonth660 {days: [{n, m: {Breakfast: name, ...}}]}. */
(function () {
  'use strict';
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var ORDER = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function J(s) { return E(JSON.stringify(s)); }
  function fmt(n) { return Math.round(+n || 0).toLocaleString('en-CA'); }
  function sv() { safe(function () { save(); }); }

  /* ---------- dates ---------- */
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function at(s) { return new Date(String(s).slice(0, 10) + 'T12:00:00'); }
  function today0() { return safe(function () { return today(); }, iso(new Date())); }
  function monday(s) { var d = at(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); }
  function add(s, n) { var d = at(s); d.setDate(d.getDate() + n); return iso(d); }
  function short(s) { var d = at(s); return MON[d.getMonth()] + ' ' + d.getDate(); }
  function range(ws) { var a = at(ws), b = at(add(ws, 6)); return a.getMonth() === b.getMonth() ? MON[a.getMonth()] + ' ' + a.getDate() + '–' + b.getDate() : short(ws) + ' – ' + short(add(ws, 6)); }
  function weeks4() { var w0 = monday(today0()); return [0, 1, 2, 3].map(function (k) { return add(w0, 7 * k); }); }
  function dates(ws) { var o = []; for (var i = 0; i < 7; i++) o.push(add(ws, i)); return o; }

  /* ---------- own targets ---------- */
  function P() { return safe(function () { return S.profile || {}; }, {}); }
  function mine() { var t = P().myTargets660; return t && t.k > 0 ? t : null; }
  function carbs(t) { return Math.max(0, Math.round((t.k - 4 * t.p - 9 * t.f) / 4)); }
  if (typeof targets === 'function') {
    var _tg = targets;
    targets = function () {
      var t = mine();
      if (t) return [Math.round(t.k), Math.round(t.p), carbs(t), Math.round(t.f)];
      return _tg.apply(this, arguments);
    };
  }
  function estimate() { var t = P().myTargets660; delete P().myTargets660; var e = safe(function () { return targets(); }, [2000, 120, 230, 60]); if (t) P().myTargets660 = t; return e; }
  function kgW() { return (+P().weight || 0) / 2.20462; }
  /* notes for the numbers being typed; none of them blocks saving except calories below 1,000 */
  function notes(t) {
    var o = [], low = P().sex === 'male' ? 1500 : 1200, kg = kgW();
    if (t.k < 1000) o.push(['stop', 'Below 1,000 kcal a day is too low to plan here. Talk to a doctor or registered dietitian about a very low calorie diet.']);
    else if (t.k < low) o.push(['warn', 'Under ' + fmt(low) + ' kcal a day is below what most adults need. If this is on purpose, check it with a doctor or registered dietitian.']);
    if (kg && t.p > 3.3 * kg) o.push(['warn', 'That\u2019s over 3.3 g of protein per kg of body weight (' + fmt(3.3 * kg) + ' g). More than most people can use.']);
    if (t.k && 9 * t.f < 0.2 * t.k) o.push(['warn', 'Fat under 20% of calories can make it hard to get enough essential fats and vitamins A, D, E and K.']);
    if (carbs(t) === 0 && 4 * t.p + 9 * t.f > t.k + 20) o.push(['stop', 'Protein and fat add up to ' + fmt(4 * t.p + 9 * t.f) + ' kcal, more than your ' + fmt(t.k) + ' kcal target. Lower one of them or raise calories.']);
    return o;
  }

  /* ---------- meals per day ---------- */
  function foodOn() { return safe(function () { return !!S.self543 && S.self543.food === 1; }, false); }
  function mp() { S.self543 = S.self543 || {}; S.self543.mp = S.self543.mp || {}; return S.self543.mp; }
  function idx(name) { if (!name) return -1; for (var i = 0; i < recipes.length; i++) if (recipes[i] && recipes[i][1] === name) return i; return -1; }
  var kc = {};
  function kcalOf(name, meal) {
    var key = name + '|' + meal + '|' + JSON.stringify(safe(function () { return targets(); }, 0));
    if (kc[key]) return kc[key];
    var i = idx(name); if (i < 0) return null;
    var t = safe(function () { return totals(recipeItems(recipes[i], meal, true)); }, null);
    return t ? (kc[key] = [t[0], t[1]]) : null;
  }
  function dayInfo(d) {
    var m = mp(), n = 0, k = 0, p = 0;
    ORDER.forEach(function (meal) { var v = m[d + '|' + meal]; if (!v) return; var x = kcalOf(v, meal); if (!x) return; n++; k += x[0]; p += x[1]; });
    return { n: n, k: k, p: p };
  }

  /* ---------- Food tab card ---------- */
  function card() {
    if (!foodOn()) return '';
    var d = today0(), tg = safe(function () { return targets(); }, [2000, 0, 0, 0]), inf = dayInfo(d), m = mp();
    var h = '<section class="rd-card mm660-card"><div class="rd-row-head"><h2 class="rd-h2">My meals</h2><small>You plan</small></div>';
    ORDER.forEach(function (meal) {
      var v = m[d + '|' + meal], x = v ? kcalOf(v, meal) : null;
      h += '<button class="mm660-slot" onclick="selfMeals544.slot(' + J(d) + ',' + J(meal) + ')"><b>' + meal + '</b><span>' + (v ? E(v) + (x ? '<small>' + fmt(x[0]) + ' kcal · ' + fmt(x[1]) + ' g protein</small>' : '') : '<em>Not chosen yet</em>') + '</span>›</button>';
    });
    h += '<p class="mm660-sum">' + (inf.n ? 'Planned today: <b>' + fmt(inf.k) + '</b> of ' + fmt(tg[0]) + ' kcal · ' + fmt(inf.p) + ' of ' + fmt(tg[1]) + ' g protein' : 'Choose today\u2019s meals, or plan the month.') + '</p>';
    h += '<div class="rd-actions"><button class="rd-primary" onclick="mealmonth660.open()">My month</button><button class="rd-secondary" onclick="mealmonth660.targets()">My targets</button></div></section>';
    return h;
  }
  function place() {
    var app = document.getElementById('app'); if (!app) return;
    var box = app.querySelector('.rd-food'); if (!box) return;
    var old = box.querySelector('.mm660-card'), html = card();
    if (!html) { if (old) old.remove(); return; }
    var at0 = box.querySelector('.rd-tiles + .rd-ways') || box.querySelector('.rd-kcal');
    if (old) { if (old.__h !== html) { old.outerHTML = html; old = box.querySelector('.mm660-card'); old.__h = html; } return; }
    var tmp = document.createElement('div'); tmp.innerHTML = html; var c = tmp.firstChild; c.__h = html;
    var kcal = box.querySelector('.rd-kcal');
    if (kcal) kcal.after(c); else if (at0) at0.after(c); else box.appendChild(c);
    // "Meal planner" in More opens the month for people who plan their own meals
    var mp0 = Array.prototype.find.call(box.querySelectorAll('.rd-more-list button'), function (b) { return /Meal planner/.test(b.textContent); });
    if (mp0 && !mp0.__mm) { mp0.__mm = 1; mp0.setAttribute('onclick', 'mealmonth660.open()'); var s = mp0.querySelector('small'); if (s) s.textContent = 'Plan your meals for the month'; }
  }
  if (typeof render === 'function') {
    var _render = render;
    render = function () { var r = _render.apply(this, arguments); safe(place); Promise.resolve().then(function () { safe(place); }); setTimeout(function () { safe(place); }, 0); return r; };
  }

  /* ---------- the month ---------- */
  function MM() { S.mealmonth660 = S.mealmonth660 || { days: [] }; S.mealmonth660.days = S.mealmonth660.days || []; return S.mealmonth660; }
  var putting = null, fromMonth = false;
  function open() {
    if (!foodOn()) return offer();
    fromMonth = false;
    var tg = safe(function () { return targets(); }, [2000, 0, 0, 0]), t0 = today0(), ws = weeks4(), mm = MM();
    var h = '<div class="sh543 mp650 mm660"><h2>My meal month</h2>';
    h += '<button class="mm660-tg" onclick="mealmonth660.targets()"><span><small>' + (mine() ? 'YOUR OWN TARGETS' : 'REP YOUR WORLD\u2019S ESTIMATE') + '</small><b>' + fmt(tg[0]) + ' kcal</b> · ' + fmt(tg[1]) + ' g protein · ' + fmt(tg[2]) + ' g carbs · ' + fmt(tg[3]) + ' g fat</span><i>Change ›</i></button>';
    h += '<h3>Saved days</h3>';
    if (!mm.days.length) h += '<p class="hint554">Save a day\u2019s meals, like "Training day", then tap days to place it.</p>';
    h += '<div class="mp650-chips">' + mm.days.map(function (x, i) { return '<button class="ch543' + (putting === i ? ' on' : '') + '" onclick="mealmonth660.put(' + i + ')">' + E(x.n) + '</button>'; }).join('') + '</div>';
    if (putting != null && mm.days[putting]) h += '<p class="mp650-say">Tap days to give them <b>' + E(mm.days[putting].n) + '</b>. <button class="lnk554 in" onclick="mealmonth660.put(null)">Stop placing</button></p>';
    h += '<div class="mp650-row"><button class="lnk554 in" onclick="mealmonth660.saveDay()">＋ Save a day</button>' + (mm.days.length ? ' <button class="lnk554 in" onclick="mealmonth660.days()">Edit saved days</button>' : '') + '</div>';
    h += '<p class="hint554">Each day shows meals chosen and their calories. Orange: a full day more than 10% off your target. Tap a day to choose its meals.</p>';
    ws.forEach(function (w, k) {
      var ds = dates(w), info = ds.map(dayInfo), full = info.filter(function (x) { return x.n === ORDER.length; });
      var chosen = info.reduce(function (a, x) { return a + x.n; }, 0);
      var avg = full.length ? Math.round(full.reduce(function (a, x) { return a + x.k; }, 0) / full.length) : 0;
      h += '<section class="mp650-wk"><div class="mp650-hd"><b>Week ' + (k + 1) + '</b><small>' + E(range(w)) + ' · ' + chosen + ' of 28 meals' + (avg ? ' · full days average ' + fmt(avg) + ' kcal' : '') + '</small></div><div class="strip554 mp650-strip mm660-strip">';
      ds.forEach(function (d, i) {
        var x = info[i], off = x.n === ORDER.length && Math.abs(x.k - tg[0]) > 0.1 * tg[0];
        h += '<button class="' + (x.n ? '' : 'off ') + (d === t0 ? 'on ' : '') + (d < t0 ? 'past ' : '') + (off ? 'warn' : '') + '" onclick="mealmonth660.day(' + J(d) + ')" aria-label="' + FULL[i] + ' ' + E(short(d)) + ', ' + x.n + ' of 4 meals, ' + fmt(x.k) + ' kcal"><b>' + DAYS[i] + '</b><i>' + at(d).getDate() + '</i>' + (x.n ? fmt(x.k) + '<u>' + x.n + '/4</u>' : '–') + '</button>';
      });
      h += '</div><div class="mm660-links">' + (k < 3 ? '<button class="lnk554 in" onclick="mealmonth660.copy(' + k + ')">Copy to the weeks after ›</button>' : '') +
        '<button class="lnk554 in" onclick="mealmonth660.tpl(' + k + ')">Fill from a template ›</button><button class="lnk554 in" onclick="mealmonth660.shop(' + k + ')">Grocery list ›</button></div></section>';
    });
    h += '<button class="b543 alt" onclick="selfMeals544.ownList()">My own meals (' + (safe(function () { return S.self543.own.length; }, 0) || 0) + ')</button>';
    h += '<button class="b543" onclick="closeSheet517()">Done</button></div>';
    sheet517(h);
  }
  function offer() {
    var c = safe(function () { return coachName(); }, '') || 'your coach';
    sheet517('<div class="sh543 mm660"><h2>Plan my meals</h2><p>Plan a month of your own meals: pick recipes or your own meals for each day, save days you like and reuse them, and set your own calorie and macro targets. Right now ' + E(c) + ' plans your meals. Your coach\u2019s plan comes back if you switch back.</p>' +
      '<button class="b543" onclick="mealmonth660.takeOver()">I\u2019ll plan my meals</button><button class="b543 alt" onclick="closeSheet517()">Not now</button></div>');
  }
  function takeOver() {
    if (window.coachLevel630 && coachLevel630.part) safe(function () { coachLevel630.part('food', 1); });
    else safe(function () { self543.mode(S.self543 && S.self543.wk ? 1 : 0, 1); });
    safe(function () { closeSheet517(); });
    open();
  }

  /* back to the month when the day's sheets close */
  if (typeof closeSheet517 === 'function') {
    var _close = closeSheet517;
    closeSheet517 = function () {
      var r = _close.apply(this, arguments);
      if (fromMonth) setTimeout(function () {
        var s = document.getElementById('sheet517');
        if (fromMonth && (!s || s.hidden || !s.innerHTML)) open();
      }, 0);
      return r;
    };
  }
  function dayTap(d) {
    var mm = MM();
    if (putting != null && mm.days[putting]) {
      var x = mm.days[putting], m = mp();
      ORDER.forEach(function (meal) { if (x.m[meal]) m[d + '|' + meal] = x.m[meal]; else delete m[d + '|' + meal]; });
      sv(); safe(function () { render(); }); open(); return;
    }
    safe(function () { selfMeals544.view('Week'); });
    fromMonth = true;
    safe(function () { selfMeals544.day(d); });
  }
  function copy(k) {
    var ws = weeks4();
    sheet517('<div class="sh543 mm660"><h2>Copy week ' + (k + 1) + '</h2><p>Week ' + (k + 1) + ' (' + E(range(ws[k])) + ') replaces the meals in ' + (k === 2 ? 'week 4' : 'weeks ' + (k + 2) + '–4') + ', day by day. Days in week ' + (k + 1) + ' with no meal chosen clear that meal.</p>' +
      '<button class="b543" onclick="mealmonth660.doCopy(' + k + ')">Copy</button><button class="b543 alt" onclick="mealmonth660.open()">Cancel</button></div>');
  }
  function doCopy(k) {
    var ws = weeks4(), m = mp(), src = dates(ws[k]);
    for (var j = k + 1; j < 4; j++) dates(ws[j]).forEach(function (d, i) { ORDER.forEach(function (meal) { var v = m[src[i] + '|' + meal]; if (v) m[d + '|' + meal] = v; else delete m[d + '|' + meal]; }); });
    sv(); safe(function () { render(); }); open();
  }
  function tpl(k) {
    var WT = safe(function () { return selfMeals544._t.WT; }, []), h = '<div class="sh543 mm660"><h2>Fill week ' + (k + 1) + '</h2><p>' + E(range(weeks4()[k])) + '. Replaces that week\u2019s meals; you can change any meal after. Recipes follow your diet and allergy settings.</p>';
    WT.forEach(function (t, i) { h += '<button class="pk543" onclick="mealmonth660.useTpl(' + k + ',' + i + ')"><span>' + E(t[0]) + '<small>' + E(t[1]) + '</small></span><span class="tg">Use</span></button>'; });
    h += '<button class="b543 alt" onclick="mealmonth660.open()">Cancel</button></div>';
    sheet517(h);
  }
  function useTpl(k, i) { safe(function () { selfMeals544._t.WT[i][2](dates(weeks4()[k])); }); sv(); safe(function () { render(); }); open(); }
  function shop(k) {
    var w = weeks4()[k]; safe(function () { closeSheet517(); });
    safe(function () { openMainTab('Planner'); }); safe(function () { selectPlanDate(w); }); safe(function () { switchPlanner('Groceries'); });
  }
  var pend = [];
  function saveDay() {
    var m = mp(), seen = {}, list = [];
    weeks4().forEach(function (w) { dates(w).forEach(function (d) {
      var x = {}; ORDER.forEach(function (meal) { if (m[d + '|' + meal]) x[meal] = m[d + '|' + meal]; });
      var key = JSON.stringify(x); if (!Object.keys(x).length || seen[key]) return; seen[key] = 1; list.push({ d: d, m: x });
    }); });
    pend = list;
    var h = '<div class="sh543 mm660"><h2>Save a day</h2>' + (list.length ? '<p>Pick a day to save, then name it.</p>' : '<p>No meals chosen yet. Tap a day in your month and choose its meals first.</p>');
    list.slice(0, 28).forEach(function (x, i) {
      var inf = dayInfo(x.d);
      h += '<button class="pk543" onclick="mealmonth660.name(' + i + ')"><span>' + E(FULL[(at(x.d).getDay() + 6) % 7] + ' ' + short(x.d)) + '<small>' + E(ORDER.filter(function (m0) { return x.m[m0]; }).map(function (m0) { return x.m[m0]; }).join(' · ')) + '</small><small>' + fmt(inf.k) + ' kcal · ' + fmt(inf.p) + ' g protein</small></span><span class="tg">Pick</span></button>';
    });
    h += '<button class="b543 alt" onclick="mealmonth660.open()">Back</button></div>';
    sheet517(h);
  }
  function nameDay(i) {
    var x = pend[i]; if (!x) return;
    sheet517('<div class="sh543 mm660"><h2>Name this day</h2><p>' + E(ORDER.filter(function (m0) { return x.m[m0]; }).map(function (m0) { return m0 + ': ' + x.m[m0]; }).join('<br>')).replace(/&lt;br&gt;/g, '<br>') + '</p>' +
      '<label>Name<input type="text" id="mm660n" maxlength="30" value="' + E('Day ' + (MM().days.length + 1)) + '"></label>' +
      '<button class="b543" onclick="mealmonth660.keep(' + i + ')">Save</button><button class="b543 alt" onclick="mealmonth660.saveDay()">Back</button></div>');
  }
  function keep(i) {
    var x = pend[i], el = document.getElementById('mm660n'), mm = MM(); if (!x) return;
    var n = String(el && el.value || '').replace(/[\r\n]/g, ' ').trim().slice(0, 30) || 'Day ' + (mm.days.length + 1);
    mm.days.push({ n: n, m: x.m }); putting = mm.days.length - 1; sv(); open();
  }
  function daysSheet() {
    var mm = MM(), h = '<div class="sh543 mm660"><h2>Saved days</h2>';
    mm.days.forEach(function (x, i) {
      h += '<div class="mv543"><label>Name<input type="text" maxlength="30" value="' + E(x.n) + '" onchange="mealmonth660.rename(' + i + ',this.value)"></label><small>' + E(ORDER.filter(function (m0) { return x.m[m0]; }).map(function (m0) { return x.m[m0]; }).join(' · ')) + '</small>' +
        '<div class="ac"><button onclick="mealmonth660.drop(' + i + ')">Delete</button></div></div>';
    });
    h += '<p class="hint554">Deleting a saved day keeps the days you already placed.</p><button class="b543" onclick="mealmonth660.open()">Back to my month</button></div>';
    sheet517(h);
  }

  /* ---------- targets sheet ---------- */
  var draft = null;
  function tsheet() {
    var cur = mine(), e = estimate(), tg = safe(function () { return targets(); }, e);
    draft = draft || { k: cur ? cur.k : tg[0], p: cur ? cur.p : tg[1], f: cur ? cur.f : tg[3] };
    var h = '<div class="sh543 mm660 mm660-t"><h2>My targets</h2><p>Set your own daily calories, protein and fat. Carbs fill the rest, so the numbers always add up. Rep Your World\u2019s estimate for you: ' + fmt(e[0]) + ' kcal, ' + fmt(e[1]) + ' g protein, ' + fmt(e[2]) + ' g carbs, ' + fmt(e[3]) + ' g fat.</p>';
    h += row('k', 'Calories', 'kcal', 50) + row('p', 'Protein', 'g', 5) + row('f', 'Fat', 'g', 5);
    h += '<div id="mm660live">' + live() + '</div>';
    h += '<button class="b543" onclick="mealmonth660.saveT()">Save my targets</button>';
    if (cur) h += '<button class="b543 alt" onclick="mealmonth660.clearT()">Use Rep Your World\u2019s estimate instead</button>';
    h += '<button class="b543 alt" onclick="mealmonth660.backT()">Cancel</button></div>';
    sheet517(h);
  }
  function row(k, label, unit, step) {
    return '<div class="ln554 mm660-in"><span>' + label + '</span><span class="st543"><button aria-label="Less ' + label + '" onclick="mealmonth660.step(\'' + k + '\',-' + step + ')">−</button>' +
      '<input type="number" inputmode="numeric" id="mm660' + k + '" value="' + Math.round(draft[k]) + '" oninput="mealmonth660.val(\'' + k + '\',this.value)" aria-label="' + label + ' in ' + unit + '"><button aria-label="More ' + label + '" onclick="mealmonth660.step(\'' + k + '\',' + step + ')">+</button></span><small>' + unit + '</small></div>';
  }
  function live() {
    var c = carbs(draft), k = draft.k || 1, h = '<p class="say543">Carbs: <b>' + fmt(c) + ' g</b><br><small>Protein ' + Math.round(400 * draft.p / k) + '% · carbs ' + Math.round(400 * c / k) + '% · fat ' + Math.round(900 * draft.f / k) + '% of calories</small></p>';
    notes(draft).forEach(function (n) { h += '<p class="mm660-' + n[0] + '">' + E(n[1]) + '</p>'; });
    return h;
  }
  function refresh() { var l = document.getElementById('mm660live'); if (l) l.innerHTML = live(); }
  var back = 'month';

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent =
    '#app .mm660-card .rd-row-head small{color:var(--k-c5d6c9,#c5d6c9);font-size:14px}' +
    '#app .mm660-slot{display:flex;align-items:center;gap:12px;width:100%;background:transparent;border:0;border-bottom:1px solid var(--k-2d3d33,#2d3d33);border-radius:0;padding:12px 2px;text-align:left;color:var(--k-eef5ef,#eef5ef);font-size:17px;min-height:58px}' +
    '#app .mm660-slot b{width:84px;flex:none;color:var(--k-a5ef91,#a5ef91);font-size:15px}#app .mm660-slot span{flex:1;font-weight:600}#app .mm660-slot small{display:block;font-weight:400;color:var(--k-c5d6c9,#c5d6c9);font-size:14px}#app .mm660-slot em{font-style:normal;color:var(--k-c5d6c9,#c5d6c9);font-weight:400}' +
    '#app .mm660-sum{font-size:16px;color:var(--k-c5d6c9,#c5d6c9);margin:10px 2px}' +
    '.mm660-tg{display:flex;align-items:center;gap:10px;width:100%;background:var(--k-223329,#223329);border:1.5px solid var(--k-a5ef9199,rgba(165,239,145,.6));border-radius:14px;padding:12px;text-align:left;color:var(--k-eef5ef,#eef5ef);font-size:16px;margin:6px 0 4px}' +
    '.mm660-tg span{flex:1}.mm660-tg small{display:block;color:var(--k-a5ef91,#a5ef91);font-weight:800;font-size:12px;letter-spacing:.5px}.mm660-tg b{font-size:19px}.mm660-tg i{font-style:normal;color:var(--k-a5ef91,#a5ef91);font-weight:800}' +
    '.mm660-strip button{font-size:12px!important}.mm660-strip button u{display:block;text-decoration:none;color:var(--k-8fa596,#8fa596);font-weight:600;font-size:11px}.mm660-strip button.warn{color:var(--k-f2c58b,#f2c58b)!important;border-color:var(--k-f2c58b99,rgba(242,197,139,.6))!important}' +
    '.mm660-links{display:flex;flex-wrap:wrap;gap:2px 16px;padding:4px 2px 8px}.mm660-links .lnk554.in{font-size:15px}' +
    '#sheet517 .mm660 .mm660-tg + h3{margin-top:22px!important}.mm660-in{display:grid!important;grid-template-columns:78px 1fr 38px;align-items:center}.mm660-in .st543{justify-content:center}.mm660-in input{width:96px!important}.mm660-in>small{width:36px;color:var(--k-c5d6c9,#c5d6c9)}.mm660-warn{color:var(--k-f2c58b,#f2c58b);font-size:16px;margin:6px 0}.mm660-stop{color:var(--k-ff9b8a,#ff9b8a);font-size:16px;font-weight:700;margin:6px 0}';
  document.head.appendChild(css);

  window.mealmonth660 = {
    open: open, takeOver: takeOver, day: dayTap, copy: copy, doCopy: doCopy, tpl: tpl, useTpl: useTpl, shop: shop,
    put: function (i) { putting = i == null || putting === i ? null : i; open(); },
    saveDay: saveDay, name: nameDay, keep: keep, days: daysSheet,
    rename: function (i, v) { var x = MM().days[i]; v = String(v || '').replace(/[\r\n]/g, ' ').trim().slice(0, 30); if (x && v) { x.n = v; sv(); } },
    drop: function (i) { MM().days.splice(i, 1); if (putting === i) putting = null; else if (putting > i) putting--; sv(); daysSheet(); },
    targets: function () { fromMonth = false; back = document.querySelector('#sheet517 .mm660') ? 'month' : 'none'; draft = null; tsheet(); },
    val: function (k, v) { draft[k] = Math.max(0, Math.min(k === 'k' ? 9000 : 900, +v || 0)); refresh(); },
    step: function (k, n) { draft[k] = Math.max(0, (+draft[k] || 0) + n); var el = document.getElementById('mm660' + k); if (el) el.value = Math.round(draft[k]); refresh(); },
    saveT: function () {
      if (notes(draft).some(function (n) { return n[0] === 'stop'; })) { refresh(); return; }
      P().myTargets660 = { k: Math.round(draft.k), p: Math.round(draft.p), f: Math.round(draft.f) }; kc = {}; draft = null; sv(); safe(function () { render(); });
      if (back === 'month') open(); else safe(function () { closeSheet517(); });
    },
    clearT: function () { delete P().myTargets660; kc = {}; draft = null; sv(); safe(function () { render(); }); if (back === 'month') open(); else safe(function () { closeSheet517(); }); },
    backT: function () { draft = null; if (back === 'month') open(); else safe(function () { closeSheet517(); }); },
    on: foodOn,
    _t: { dayInfo: dayInfo, weeks4: weeks4, notes: notes, carbs: carbs, mine: mine }
  };
})();
