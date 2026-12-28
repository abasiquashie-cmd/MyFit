/* 7.34.0 Your kitchen from day one.
   Someone who joins with food at home got a grocery list for everything, starting on Monday even when it was Wednesday.
   My kitchen existed, but it was typed in grams, unknown foods vanished, and the coach hardly used it. Now:
     1. "What's in your kitchen?" is a step of setup, after the food step: tap what you have, by place, then
        a little, some or plenty (about 2, 4 or 8 meals). The same page opens from My kitchen.
     2. The list skips what's at home this week too (basket.js), and the first list starts the day someone joins.
     3. The coach plans around what's at home. Decided once for each week, so meals don't move while someone shops.
        Never a meal the person picked, a logged meal, a treat, or the Strict style; same diet, coach, calories
        and variety checks as every other swap (foodHabits7100.choose).
     4. Swaps, recipes and the recipe finder say how many of the ingredients are at home.
     5. People who skipped it, or joined before it existed, get one card on Today and a line on the list.
   How amounts and prices are worked out has not changed.
   Data: S.kitchen582 (basket.js); S.kit734 = {done, later, off, v}; S.kitWeeks734[monday] = {v, m: {'day|slot': {b, i}}};
         S.joined734 = the first day. Loaded after foodhabits.js, nudge.js, swap.js and groclist.js. */
(function () {
  'use strict';
  if (window.kitchen734 || !window.kitchen583 || typeof setupHTML596 !== 'function') return;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function add(d, n) { var t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + n); return dateKey(t); }
  var K5 = window.kitchen583, PLACES = ['Freezer', 'Fridge', 'Cupboard'], LEVEL = { little: 2, some: 4, plenty: 8 };

  /* [what recipes call it, what people call it, grams one meal uses (as the list counts them), kinds] */
  var FOODS = {
    Freezer: [['chicken breast', 'Chicken breast', 270], ['chicken thighs skinless', 'Chicken thighs', 320], ['lean ground beef', 'Ground beef', 230], ['beef steak', 'Steak', 300], ['ground turkey', 'Ground turkey', 350],
      ['ground pork', 'Ground pork', 265], ['pork chop', 'Pork chops', 310], ['sausage', 'Sausages', 100], ['lamb', 'Lamb', 360], ['salmon', 'Salmon', 280], ['cod', 'White fish', 395], ['shrimp', 'Shrimp', 315],
      ['peas', 'Peas', 110], ['corn', 'Corn', 150], ['mixed vegetables', 'Mixed vegetables', 160], ['blueberries', 'Berries', 130], ['french fries', 'Fries', 130], ['perogies', 'Perogies', 240]],
    Fridge: [['egg', 'Eggs', 150], ['milk', 'Milk', 250], ['soy milk', 'Soy milk', 290], ['greek yogurt', 'Greek yogurt', 120], ['cheddar cheese', 'Cheddar', 45], ['mozzarella', 'Mozzarella', 65], ['cottage cheese', 'Cottage cheese', 300], ['cream cheese', 'Cream cheese', 48], ['feta', 'Feta', 57],
      ['tofu', 'Tofu', 265], ['bacon', 'Bacon', 45], ['sliced ham', 'Ham', 110], ['spinach', 'Spinach', 115], ['lettuce', 'Lettuce', 65], ['tomato', 'Tomatoes', 175], ['cucumber', 'Cucumber', 165], ['bell pepper', 'Bell peppers', 130], ['carrots', 'Carrots', 120], ['broccoli', 'Broccoli', 210],
      ['cabbage', 'Cabbage', 220], ['cauliflower', 'Cauliflower', 300], ['mushrooms', 'Mushrooms', 155], ['green beans', 'Green beans', 200], ['zucchini', 'Zucchini', 330], ['celery', 'Celery', 75], ['apple', 'Apples', 185], ['salsa', 'Salsa', 68]],
    Cupboard: [['white rice', 'White rice', 225], ['brown rice', 'Brown rice', 260], ['cooked spaghetti', 'Pasta', 275], ['oats dry', 'Oats', 77], ['quinoa', 'Quinoa', 250], ['bread', 'Bread', 90], ['tortilla', 'Tortillas', 90], ['pita', 'Pita', 98], ['potato', 'Potatoes', 300], ['sweet potato', 'Sweet potatoes', 260], ['onion', 'Onions', 90], ['banana', 'Bananas', 118],
      ['tuna', 'Canned tuna', 200], ['black beans', 'Black beans', 175], ['chickpeas', 'Chickpeas', 235], ['kidney beans', 'Kidney beans', 200], ['white beans', 'White beans', 275], ['lentils', 'Lentils', 350], ['tomato pasta sauce', 'Pasta sauce', 200], ['coconut milk', 'Coconut milk', 115],
      ['peanut butter', 'Peanut butter', 33], ['peanuts', 'Peanuts', 36], ['almonds', 'Almonds', 20], ['cereal', 'Cereal', 72], ['flour dry', 'Flour', 45], ['protein powder', 'Protein powder', 37]]
  };
  var ALWAYS = [['olive oil', 'Olive oil'], ['garlic', 'Garlic'], ['butter', 'Butter'], ['soy sauce', 'Soy sauce'], ['lemon juice', 'Lemon juice'], ['lime juice', 'Lime juice'], ['vinegar', 'Vinegar'], ['mayonnaise', 'Mayonnaise'], ['mustard', 'Mustard'], ['ketchup', 'Ketchup'], ['sesame oil', 'Sesame oil'], ['fish sauce', 'Fish sauce'],
    ['black pepper', 'Black pepper'], ['cumin', 'Cumin'], ['chili powder', 'Chili powder'], ['curry powder', 'Curry powder'], ['garam masala', 'Garam masala'], ['turmeric', 'Turmeric'], ['cinnamon', 'Cinnamon'], ['oregano', 'Oregano'], ['thyme', 'Thyme'], ['ginger', 'Ginger'], ['sugar', 'Sugar'], ['honey', 'Honey'], ['maple syrup', 'Maple syrup']];
  var BY = {}, NAME = {}; // food → its row and place; food → what people call it
  PLACES.forEach(function (p) { FOODS[p].forEach(function (f) { BY[f[0]] = { p: p, per: f[2] }; NAME[f[0]] = f[1]; }); });
  ALWAYS.forEach(function (f) { NAME[f[0]] = f[1]; });
  function label(n) { return NAME[n] || n.charAt(0).toUpperCase() + n.slice(1); }
  var perMemo = {};
  /* Grams one meal uses. For a food that isn't in the table: the middle of what the recipes use. */
  function per(n) {
    if (BY[n]) return BY[n].per;
    if (n in perMemo) return perMemo[n];
    var g = []; recipes.forEach(function (r) { r[2].forEach(function (x) { if (x[0] === n && +x[1] > 0) g.push(+x[1]); }); });
    g.sort(function (a, b) { return a - b; });
    return (perMemo[n] = g.length ? Math.max(5, g[g.length >> 1]) : 0);
  }

  function kit() { return S.kit734 = S.kit734 || {}; }
  function first() { return safe(function () { return S.kit734; }, null) || {}; }
  function selfFood() { return !!(S.self543 && S.self543.food); }
  function coachName() { return safe(function () { var c = character58(); return String((Array.isArray(c) ? c[0] : c && c.name) || '').split(' ')[0]; }, '') || 'Your coach'; }

  /* ---------- the first list starts the day someone joins ---------- */
  function joined() { return S.joined734 || safe(function () { return S.setup596.completed && S.setup596.approved || ''; }, '') || ''; }
  function start(ds) { var j = joined(); return j && ds.indexOf(j) > 0 ? j : ds[0]; }
  var needed0 = shoppingSlotNeeded;
  window.shoppingSlotNeeded = shoppingSlotNeeded = function (d, m) { var j = joined(); return j && d < j ? false : needed0.apply(this, arguments); };
  function join() { if (!S.joined734) S.joined734 = today(); }
  if (typeof skipOrientation === 'function') { var skip0 = skipOrientation; window.skipOrientation = skipOrientation = function () { join(); return skip0.apply(this, arguments); }; }

  /* ---------- foods someone can eat ---------- */
  /* During setup the diet and allergy answers are still in the draft. */
  function answers() {
    var p = Object.assign({}, prefs()), d = !S.setup596 || S.setup596.completed ? null : S.setup596.draft;
    if (d) {
      ['dairyFree', 'vegan', 'glutenFree', 'includePork'].forEach(function (k) { if (d[k] !== undefined) p[k] = d[k] === true; });
      p.allergies516 = (p.allergies516 || []).concat(allergens516.map(function (a) { return a[0]; }).filter(function (k) { return d['allergy516_' + k]; }));
      p.avoid516 = (p.avoid516 || []).concat(safe(function () { return notesAvoid516(d.diet); }, []));
    }
    if (d && d.diet742) p.diet526 = d.diet742;
    if (!/^(vegetarian|pescatarian|vegan|mediterranean)$/.test(p.diet526 || '')) p.diet526 = 'balanced'; // low carb is about whole meals, not one food
    return p;
  }
  function edible() {
    var p = answers(), was = S.prep, memo = {};
    return function (n) {
      if (n in memo) return memo[n];
      S.prep = p;
      try { return (memo[n] = !!recipeAllowed(['Everyday', NAME[n] || n, [[n, 100]], '', ['Dinner'], '', ''])); } catch (e) { return (memo[n] = true); } finally { S.prep = was; }
    };
  }

  /* ---------- the page where people tap what they have ---------- */
  var ui = null; // {tab, sel: {food: {l: level, g: grams kept as they are, p: place}}, always: {food: 1}, setup}
  function level(n, g) { var m = g / (per(n) || 100); return m < 3 ? 'little' : m < 6 ? 'some' : 'plenty'; }
  function always() { return String(prefs().pantry || '').toLowerCase().split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function draft() { var d = setup596().draft; d.kit734 = d.kit734 || { tab: 'Freezer', sel: {}, always: {} }; return d.kit734; }
  function chip(n, on, fn) { return '<button type="button" class="kt-chip' + (on ? ' on' : '') + '" aria-pressed="' + !!on + '" data-n="' + E(n) + '" onclick="kitchen734.' + fn + '(this.dataset.n)">' + (on ? '\u2713 ' : '+ ') + E(label(n)) + '</button>'; }
  function body() {
    var ok = edible(), sel = ui.sel, tab = ui.tab;
    var place = function (n) { return sel[n].p || (BY[n] || {}).p || 'Cupboard'; }, mine = Object.keys(sel), here = mine.filter(function (n) { return place(n) === tab; });
    var tabs = PLACES.map(function (p) { var c = mine.filter(function (n) { return place(n) === p; }).length; return '<button type="button" role="tab" aria-selected="' + (p === tab) + '" class="' + (p === tab ? 'on' : '') + '" onclick="kitchen734.tab(\'' + p + '\')">' + p + (c ? ' \u00b7 ' + c : '') + '</button>'; }).join('');
    var rows = here.map(function (n) {
      return '<div class="kt-row"><b>' + E(label(n)) + '</b><div class="kt-lv" role="group" aria-label="How much ' + E(label(n)) + '">' +
        ['little', 'some', 'plenty'].map(function (l) { return '<button type="button" class="' + (sel[n].l === l ? 'on' : '') + '" aria-pressed="' + (sel[n].l === l) + '" data-n="' + E(n) + '" onclick="kitchen734.level(this.dataset.n,\'' + l + '\')">' + (l === 'little' ? 'A little' : l === 'some' ? 'Some' : 'Plenty') + '</button>'; }).join('') + '</div></div>';
    }).join('');
    // the foods stay where they are when tapped, so several can be picked in a row; the amounts come below them
    var names = FOODS[tab].map(function (f) { return f[0]; }), more = names.filter(function (n) { return sel[n] ? here.indexOf(n) >= 0 : ok(n); }).concat(here.filter(function (n) { return names.indexOf(n) < 0; })).map(function (n) { return chip(n, !!sel[n], 'toggle'); }).join('');
    var st = tab === 'Cupboard' ? '<details class="kt-always"' + (ui.open ? ' open' : '') + ' ontoggle="kitchen734.open2(this.open)"><summary><b>Oils, spices and sauces</b><small>' + (Object.keys(ui.always).length ? Object.keys(ui.always).length + ' you always have' : 'Tap the ones you always have') + '</small></summary><div class="kt-chips">' +
      ALWAYS.filter(function (f) { return ui.always[f[0]] || ok(f[0]); }).map(function (f) { return chip(f[0], !!ui.always[f[0]], 'always'); }).join('') + '</div></details>' : '';
    return '<div class="kt-tabs" role="tablist">' + tabs + '</div>' + '<div class="kt-chips">' + more + '</div>' + (rows ? '<div class="kt-rows"><h3>How much?</h3><small class="kt-hint">A little is about 2 meals, some about 4, plenty 8 or more.</small>' + rows + '</div>' : '') + st +
      '<label class="kt-find">Something else<input id="ktFind" type="search" autocomplete="off" maxlength="40" placeholder="e.g. eggplant" value="' + E(ui.find || '') + '" oninput="kitchen734.find(this.value)"></label><div id="ktHits">' + hits() + '</div>';
  }
  /* A food that isn't on the chips: any food the recipes use, by either name. Nothing disappears silently. */
  function hits() {
    var q = String(ui.find || '').trim().toLowerCase(); if (q.length < 2) return '';
    var ok = edible(), used = {}; recipes.forEach(function (r) { r[2].forEach(function (x) { if (!shoppingBreakdown[x[0]] && x[0] !== 'carrot' && x[0] !== 'cooked kidney beans') used[x[0]] = 1; }); }); // the names the grocery list uses
    var one = q.replace(/(?:es|s)$/, ''), list = foods.filter(function (f) {
      return used[f[0]] && !ui.sel[f[0]] && !ui.always[f[0]] && [f[0], String(NAME[f[0]] || '').toLowerCase()].concat(String(f[7] || '').toLowerCase().split('|')).some(function (x) { return x && (x.indexOf(q) >= 0 || one.length > 2 && x.indexOf(one) >= 0); });
    }).map(function (f) { return f[0]; }).sort(function (a, b) { return a.length - b.length; });
    var can = list.filter(ok).slice(0, 6);
    if (can.length) return '<div class="kt-chips">' + can.map(function (n) { return chip(n, false, 'extra'); }).join('') + '</div>';
    return '<p class="kt-none">' + (list.length ? 'Your diet or allergy answers leave that out, so your meals won\u2019t use it.' : 'None of our recipes use that yet. Try a simpler name, like \u201csausage\u201d.') + '</p>';
  }
  function paint() { var b = document.getElementById('ktBody'); if (b) b.innerHTML = body(); }
  function changed() { if (ui.setup) save(); }
  function toggle(n) { if (ui.sel[n]) delete ui.sel[n]; else ui.sel[n] = { l: 'some' }; changed(); paint(); }

  /* Setup: a step of its own, between food and the coach. */
  var STEP = 7;
  orientationOrder.splice(orientationOrder.indexOf(4) + 1, 0, STEP);
  var html0 = setupHTML596;
  window.setupHTML596 = setupHTML596 = function () {
    var s = setup596();
    if (s.step !== STEP || s.showSkipSafety) return html0.apply(this, arguments);
    ui = draft(); ui.setup = 1; ui.find = '';
    var at = orientationOrder.indexOf(STEP) + 1, of = orientationOrder.length;
    return '<section class="orientation-shell kt-setup"><div class="orientation-meta"><small>Step ' + at + ' of ' + of + '</small><div class="orientation-meta"><button class="alt" onclick="setupPause596()">Stop orientation</button><button class="alt" onclick="requestSkipOrientation()">Skip orientation</button></div></div>' +
      '<progress class="orientation-progress" aria-label="Orientation progress" value="' + at + '" max="' + of + '"></progress><h2>What\u2019s in your kitchen?</h2>' +
      '<div class="host-message"><span class="host-avatar" aria-hidden="true"></span><div><b>Maya \u00b7 Front desk</b><p>' + E(orientationInstructions[STEP]) + '</p></div></div>' +
      '<button class="alt" onclick="speakSecretary(orientationInstructions[' + STEP + '])">Hear Maya</button>' +
      '<div id="ktBody" class="kt">' + body() + '</div><button type="button" class="rd-link kt-later" onclick="kitchen734.skip()">I\u2019ll do this later</button>' +
      '<div class="secretary-buttons"><button onclick="orientationMove(1)">Continue</button><button class="alt" onclick="orientationMove(-1)">Back</button></div></section>';
  };
  function skip() { var d = setup596().draft; d.kit734 = { tab: 'Freezer', sel: {}, always: {} }; orientationMove(1); }

  /* Saving: only what changed is written, so an amount someone set in grams stays exact. */
  function store(u) {
    var had = K5.stock();
    Object.keys(u.was || {}).forEach(function (n) { if (!u.sel[n]) K5.write(n, 0); });
    Object.keys(u.sel).forEach(function (n) { var x = u.sel[n], p = x.p || (BY[n] || {}).p; if (x.g && had[n]) return; K5.write(n, (per(n) || 100) * LEVEL[x.l], p); });
    var mine = always().filter(function (n) { return !ALWAYS.some(function (f) { return f[0] === n; }); }), all = mine.concat(Object.keys(u.always));
    S.prep = Object.assign({}, prefs(), { pantry: all.join(', ').slice(0, 400) });
  }
  var finish0 = setupFinish596;
  window.setupFinish596 = setupFinish596 = function () {
    var s = setup596(); if (s.completed) return finish0.apply(this, arguments);
    var u = s.draft.kit734, any = u && (Object.keys(u.sel).length || Object.keys(u.always).length), keep = { kitchen582: S.kitchen582, prep: S.prep, kit734: S.kit734, joined734: S.joined734 };
    if (any) { store(u); S.kit734 = { done: today(), v: 1 }; } else S.kit734 = Object.assign({ later: today() }, S.kit734 || {}); // Today reminds them once, on another day
    join();
    var r = finish0.apply(this, arguments);
    if (!setup596().completed) Object.keys(keep).forEach(function (k) { if (keep[k] === undefined) delete S[k]; else S[k] = keep[k]; }); // an answer still needs fixing
    return r;
  };

  /* My kitchen, Today and the grocery list open the same page. */
  function open(place) {
    var st = K5.stock(), a = {}, sel = {};
    Object.keys(st).forEach(function (n) { sel[n] = { l: level(n, st[n].g), g: st[n].g, p: K5.where(n) }; });
    always().forEach(function (n) { if (NAME[n]) a[n] = 1; });
    ui = { tab: PLACES.indexOf(place) >= 0 ? place : 'Freezer', sel: sel, always: a, was: Object.assign({}, sel) };
    sheet517('<div class="kt"><h2>What\u2019s in your kitchen?</h2><p class="m583">Tap what you have. A rough idea is fine.</p><div id="ktBody">' + body() + '</div><button class="wide kt-save" onclick="kitchen734.save()">Save my kitchen</button></div>');
  }
  function commit() {
    var u = ui; if (!u || u.setup) return;
    store(u); var k = kit(); k.done = today(); delete k.later; delete k.off;
    var has = Object.keys(u.sel).length; save(); render();
    if (!has || selfFood() || safe(function () { return prefs().style; }, '') === 'Strict') return K5.open();
    sheet517('<div class="kt"><h2>Plan your meals around it?</h2><p class="kt-p">' + E(coachName()) + ' can change some of your planned meals to use what you have. Meals you picked yourself stay as they are.</p><button class="wide" onclick="kitchen734.plan(true)">Yes, use what I have</button><button class="wide alt" onclick="kitchen734.plan(false)">Keep my meals</button></div>');
  }
  /* The weeks someone may already be shopping for: this one, to the end of the current list. */
  function mondays() {
    var c = S.cycle582, ds = safe(function () { return c && c.every ? cycleDays582(today()) : []; }, []), end = ds.length ? ds[ds.length - 1] : '', w = plannerPeriod(today(), 'Week')[0], out = [w];
    while (add(out[out.length - 1], 7) <= end && out.length < 6) out.push(add(out[out.length - 1], 7));
    return out;
  }
  function fortnight() { var out = []; for (var i = 0; i < 14; i++) mealTypes.forEach(function (m) { var d = add(today(), i), x = safe(function () { return planned(d, m); }, null); out.push(x && x.r ? x.r[1] : ''); }); return out; }
  var undo = null;
  function redraw() { foodHabits7100.clear(); save(); render(); }
  function plan(yes) {
    var k = kit(), w = S.kitWeeks734 = S.kitWeeks734 || {};
    if (!yes) { // these weeks stay as they are; later ones use what's left
      var now = mondays(); if (!k.v) { k.v = 1; } now.forEach(function (ws) { w[ws] = { v: stamp(ws, style()), m: (w[ws] || {}).m || {} }; });
      redraw(); return K5.open();
    }
    var was = fortnight(); undo = { v: k.v, weeks: JSON.stringify(w) };
    k.v = (k.v || 0) + 1; redraw();
    var now2 = fortnight(), n = was.filter(function (x, i) { return x !== now2[i]; }).length;
    sheet517('<div class="kt"><h2>' + (n ? n + (n === 1 ? ' meal' : ' meals') + ' changed' : 'Your meals already fit') + '</h2><p class="kt-p">' + (n ? 'In the next two weeks, ' + E(coachName()) + ' uses more of what you have. Your grocery list follows.' : 'Nothing needed changing to use what you have. Your grocery list leaves it off.') + '</p><button class="wide" onclick="closeSheet517()">Done</button>' +
      (n ? '<button class="wide alt" onclick="kitchen734.undo()">Undo</button>' : '') + '</div>');
  }
  function takeBack() {
    if (!undo) return; var k = kit(), w = JSON.parse(undo.weeks); k.v = (k.v || 0) + 1;
    S.kitWeeks734 = w; for (var i = 0, ws = plannerPeriod(today(), 'Week')[0]; i < 3; i++, ws = add(ws, 7)) w[ws] = { v: stamp(ws, style()), m: (w[ws] || {}).m || {} };
    undo = null; closeSheet517(); redraw();
  }

  /* One food's amount: the same three taps, or the exact grams. */
  function amount(n) {
    var g = (K5.stock()[n] || {}).g || 0, l = level(n, g);
    sheet517('<div class="kt"><h2>' + E(label(n)) + '</h2><p class="kt-p">You have ' + E(K5.text(n, g)) + '. How much is there now?</p><div class="kt-lv big" role="group">' + ['little', 'some', 'plenty'].map(function (x) { return '<button type="button" class="' + (x === l ? 'on' : '') + '" data-n="' + E(n) + '" onclick="kitchen734.set(this.dataset.n,\'' + x + '\')">' + (x === 'little' ? 'A little' : x === 'some' ? 'Some' : 'Plenty') + '<small>about ' + LEVEL[x] + ' meals</small></button>'; }).join('') + '</div>' +
      '<label>Or the exact amount, in grams<input id="ktGrams" type="number" inputmode="decimal" min="0" max="50000" value="' + Math.round(g) + '"></label>' + (/rice|spaghetti|pasta|quinoa/.test(n) ? '<small>Use the cooked weight. Dry weighs about a third of that.</small>' : '') +
      '<button class="wide" data-n="' + E(n) + '" onclick="kitchen734.set(this.dataset.n)">Save amount</button><button class="wide alt" onclick="kitchen583.open()">Back</button></div>');
  }
  function set(n, l) {
    var g = l ? (per(n) || 100) * LEVEL[l] : parseFloat(String((document.getElementById('ktGrams') || {}).value).replace(',', '.'));
    if (!(g >= 0)) return; K5.write(n, g); save(); render(); K5.open();
  }

  /* ---------- the coach plans around it ---------- */
  function style() { return safe(function () { return coachMethod730.style(); }, 4); }
  /* The week is chosen again when the kitchen was filled in or the coach changed. When the plan under it changes (weekfit.js settles a
     new week just after the first draw, and again when targets move), only the meals that changed there are looked at again. */
  function hash(x) { var h = 0; x = String(x); for (var i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) | 0; return h; }
  function stamp(ws, s) { var f = (S.fit682 || {})[ws]; return [first().v || 0, s, (S.gen682 && S.gen682[ws]) || 0, f ? hash(f.sig) : 0].join('|'); }
  var memo = new Map(), draw0 = render;
  window.render = render = function () { memo = new Map(); return draw0.apply(this, arguments); };
  function partsOf(r, slot) { var m = memo.get(r); if (!m) memo.set(r, m = {}); return m[slot] || (m[slot] = safe(function () { return shoppingRecipeParts(r, slot); }, {})); }
  function price(n, g) { return safe(function () { return itemCost517(n, g, myStore517()).used; }, 0) || 0; }
  /* What a dish costs, and how much of that is already at home. */
  function worth(r, slot, times, left) {
    var p = partsOf(r, slot), all = 0, home = 0, soon = false;
    Object.keys(p).forEach(function (n) {
      if (!K5.counts(n)) return;
      var need = p[n] * times, c = price(n, need), got = left[n] ? Math.min(1, left[n].g / need) : 0; all += c; home += c * got;
      if (got > .5 && left[n].soon) soon = true;
    });
    return { all: all, home: home, share: all > 0 ? home / all : 0, soon: soon };
  }
  function use(r, slot, times, left) { var p = partsOf(r, slot); Object.keys(p).forEach(function (n) { if (left[n]) left[n] = { g: Math.max(0, left[n].g - p[n] * times), soon: left[n].soon }; }); }
  var SL = ['Breakfast', 'Lunch', 'Snack', 'Dinner'], ORDER = ['Dinner', 'Lunch', 'Breakfast', 'Snack'];
  foodHabits7100.hooks.week.unshift(function (final, s, ws, h) { // first, so favourites and the weekly limits still have the last word
    var k = first(); if (!k.v || safe(function () { return prefs().style; }, '') === 'Strict') return;
    var T = today(), W = S.kitWeeks734 = S.kitWeeks734 || {}, rec = W[ws], v = stamp(ws, s), M = window.mealstyle620;
    var under = function (x) { return x.base != null ? x.base : x.i; };
    if (!(rec && rec.v === v) && h.add(ws, 6) >= T && ws <= h.add(T, 35)) {
      Object.keys(W).forEach(function (w) { if (w < h.add(T, -28)) delete W[w]; });
      var old = rec && rec.m || {}, same = rec && rec.v.replace(/\|[^|]*$/, '') === v.replace(/\|[^|]*$/, ''); rec = { v: v, m: {} };
      Object.keys(old).forEach(function (key) { if (key.slice(0, 10) < T) rec.m[key] = old[key]; });
      decide(final, s, ws, h, rec.m, same ? old : {}); W[ws] = rec;
      return;
    }
    if (rec) Object.keys(rec.m).forEach(function (key) {
      var x = final[key], m = rec.m[key], d = key.slice(0, 10), slot = key.slice(11), r = recipes[m.i];
      if (!x || !x.r || !r || m.i === m.b || under(x) !== m.b || h.own(d, slot, x) || !recipeAllowed(r) || (d >= T && !h.ok(s, r, d, slot))) return;
      final[key] = { r: r, i: m.i, habit: 'kitchen', base: m.b };
    });
    function decide(final, s, ws, h, out, old) {
      var st = K5.stockFor(ws, true), left = {};
      Object.keys(st).forEach(function (n) { var l = K5.daysLeft(n, st[n].t0); left[n] = { g: st[n].g, soon: l != null && l <= 6 }; });
      if (!Object.keys(left).length) return;
      var each = function (f) { for (var i = 0; i < 7; i++) { var d = h.add(ws, i); ORDER.forEach(function (slot) { var x = final[d + '|' + slot]; if (x && x.r) f(d, slot, x); }); } };
      var fixed = function (d, slot, x) { return d < T || h.own(d, slot, x) || !shoppingSlotNeeded(d, slot); };
      var follows = function (d, slot) { return !!(M && safe(function () { return M.follower(d, slot); }, false)); };
      each(function (d, slot, x) { if (fixed(d, slot, x) && shoppingSlotNeeded(d, slot)) use(x.r, slot, 1, left); });
      var seen = {};
      each(function (d, slot, x) { // meals that were settled before stay as they were
        var key = d + '|' + slot, m = old[key], r = m && recipes[m.i];
        if (!r || fixed(d, slot, x) || under(x) !== m.b || !recipeAllowed(r) || (m.i !== m.b && !h.ok(s, r, d, slot))) return;
        seen[key] = 1; out[key] = m; if (m.i !== m.b) final[key] = { r: r, i: m.i, habit: 'kitchen', base: m.b }; use(r, slot, 1, left);
      });
      each(function (d, slot, x) {
        var key = d + '|' + slot; if (seen[key] || fixed(d, slot, x) || x.habit === 'leftovers') return;
        /* a batch, or the same breakfast all week, is one dish: it changes together */
        var days = [d], same = function (f) { var y = final[f + '|' + slot]; return y && y.i === x.i && !seen[f + '|' + slot] && !fixed(f, slot, y) && (follows(f, slot) || y.habit === 'repeat'); };
        for (var n = 1; n < 7; n++) { var f = h.add(d, n); if (f > h.add(ws, 6)) break; if (same(f)) days.push(f); }
        /* the dinner that comes back as the next day's lunch */
        var lunch = days.filter(function (f) { var y = final[h.add(f, 1) + '|Lunch']; return slot === 'Dinner' && y && y.habit === 'leftovers' && y.i === x.i && !seen[h.add(f, 1) + '|Lunch'] && !fixed(h.add(f, 1), 'Lunch', y); }).map(function (f) { return h.add(f, 1); });
        days.forEach(function (f) { seen[f + '|' + slot] = 1; });
        var times = days.length + lunch.length, cur = worth(x.r, slot, times, left), pick = x;
        if (!(cur.share >= .75) && x.habit !== 'favourite') {
          var tier = function (min, soon) {
            var t = function (r) { var w = worth(r, slot, times, left); return w.share >= min && w.share >= cur.share + .2 && (!soon || w.soon) && (w.all - w.home) <= (cur.all - cur.home) + .25 * times; };
            t.free = true; return t; // what's at home is paid for: the test above looks at what is left to buy
          };
          [[.6, true, false], [.85, false, false], [.7, false, false], [.7, false, true], [.5, false, false]].forEach(function (z) { if (pick === x) pick = h.choose(s, d, slot, x, final, h.inner, z[2], tier(z[0], z[1])); });
        }
        if (pick !== x) {
          days.map(function (f) { return f + '|' + slot; }).concat(lunch.map(function (f) { return f + '|Lunch'; })).forEach(function (q) { var y = final[q], b = under(y); final[q] = { r: pick.r, i: pick.i, habit: q.slice(11) === slot ? 'kitchen' : 'leftovers', base: b }; out[q] = { b: b, i: pick.i }; });
        }
        days.map(function (f) { return f + '|' + slot; }).concat(lunch.map(function (f) { return f + '|Lunch'; })).forEach(function (q) { if (!out[q]) { var y = final[q]; out[q] = { b: y.i, i: y.i }; } seen[q] = 1; });
        use(pick.r, slot, times, left);
      });
    }
  });

  /* ---------- "You have 5 of 7 ingredients" ---------- */
  function count(r, slot, stock) {
    if (!first().done && !Object.keys(S.kitchen582 || {}).length) return null;
    var st = stock || K5.stockFor(today(), true), al = always(), p = partsOf(r, slot), out = { have: 0, total: 0, miss: [] };
    Object.keys(p).forEach(function (n) { if (K5.STAPLE.test(n) && al.indexOf(n) < 0) return; out.total++; if (al.indexOf(n) >= 0 || st[n] && st[n].g >= p[n] * .9) out.have++; else out.miss.push(n); });
    return out.total ? out : null;
  }
  function says(c) { return c ? 'You have ' + (c.have === c.total ? 'all ' + c.total : c.have + ' of ' + c.total) + ' ingredients' : ''; }
  var homeOnly = false;
  function share(r, slot) { var st = K5.stockFor(today(), true), left = {}; Object.keys(st).forEach(function (n) { left[n] = { g: st[n].g }; }); return worth(r, slot, 1, left).share; }
  if (typeof matchesRecipe === 'function') {
    var match0 = matchesRecipe;
    window.matchesRecipe = matchesRecipe = function (x) {
      if (!match0.apply(this, arguments)) return false;
      return !homeOnly || share(x.r, activeMeal()) >= .5;
    };
  }
  function finder(app) {
    var f = app.querySelector('#recipeFinder'); if (!f || f.querySelector('.kt-only') || !Object.keys(K5.stock()).length) return;
    var q = [].filter.call(f.querySelectorAll('label'), function (l) { return /Quick meals only/.test(l.textContent); })[0]; if (!q) return;
    var l = document.createElement('label'); l.className = 'kt-only'; l.innerHTML = '<input type="checkbox" style="width:auto"' + (homeOnly ? ' checked' : '') + '> Uses what I have';
    l.firstChild.onchange = function () { homeOnly = this.checked; rotation = 0; render(); };
    q.after(l);
  }
  function recipePage(app) {
    var s = app.querySelector('#fullRecipe'); if (!s || s.querySelector('.kt-have')) return;
    var t = s.querySelector('.recipe-title'), r = t && recipes.find(function (x) { return x[1] === t.textContent.trim(); }), c = r && count(r, safe(activeMeal, r[4][0])); if (!c) return;
    var at = s.querySelector('.r77-chips') || t;
    at.insertAdjacentHTML('afterend', '<p class="kt-have"><b>' + says(c) + '</b>' + (c.miss.length && c.miss.length <= 6 ? '<small>Missing: ' + E(c.miss.join(', ')) + '</small>' : '') + '</p>');
  }

  /* ---------- the first grocery list says why it's long ---------- */
  function note() {
    var k = first(); if (k.done || k.off || Object.keys(K5.stock()).length || safe(function () { return secretaryTour; }, null)) return null;
    var ds = plannerPeriod(day(), groceryRange); if (ds.indexOf(today()) < 0) return null;
    var s = document.createElement('div'); s.className = 'kt-note';
    s.innerHTML = '<p>Tell us what\u2019s in your freezer, fridge and cupboards, and it comes off this list. Your meals can use it first.</p><div class="rd-actions"><button class="rd-primary" onclick="kitchen734.open()">Tell us what\u2019s at home</button><button class="rd-secondary" onclick="kitchen734.off()">Not now</button></div>';
    return s;
  }
  function off() { kit().off = today(); save(); render(); }

  var draw1 = render;
  window.render = render = function () { var r = draw1.apply(this, arguments), app = document.getElementById('app'); if (app) { safe(function () { finder(app); }); safe(function () { recipePage(app); }); } return r; };

  window.kitchen734 = {
    FOODS: FOODS, ALWAYS: ALWAYS, LEVEL: LEVEL, STEP: STEP,
    place: function (n) { return BY[n] && BY[n].p || ''; }, per: per, label: label, start: start, joined: joined, edible: edible,
    tab: function (t) { ui.tab = t; changed(); paint(); }, toggle: toggle, level: function (n, l) { ui.sel[n] = { l: l, p: ui.sel[n] && ui.sel[n].p }; changed(); paint(); },
    always: function (n) { if (ui.always[n]) delete ui.always[n]; else ui.always[n] = 1; ui.open = 1; changed(); paint(); }, open2: function (o) { if (ui) ui.open = o ? 1 : 0; },
    find: function (q) { ui.find = q; var h = document.getElementById('ktHits'); if (h) h.innerHTML = hits(); }, extra: function (n) { ui.sel[n] = { l: 'some', p: ui.tab }; ui.find = ''; changed(); paint(); },
    skip: skip, open: open, save: commit, plan: plan, undo: takeBack, amount: amount, set: set, count: count, says: says, share: share, only: function (v) { if (v !== undefined) homeOnly = v; return homeOnly; }, note: note, off: off
  };
  if (document.readyState === 'complete') safe(render);

  /* 7.37.1 app.js draws setup before the later files have added their steps and questions. Someone who comes back
     partway through setup gets it drawn again once everything is here, or this step would be missing. */
  document.addEventListener('DOMContentLoaded', function () { if (safe(function () { var s = setup596(); return !s.completed && s.step !== 1; }, false)) render(); });
})();
