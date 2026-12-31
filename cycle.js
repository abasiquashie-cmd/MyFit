// MyFit 5.83.0 (5.84.0: topupBag for My kitchen): shop on your own cycle (every week, every 2 weeks, twice a month or monthly).
// - "How often do you shop?" card (new profiles), and a Shopping chip in Groceries to change it any time.
// - Groceries gets a "2 weeks" (or "Half month") tab that covers the whole cycle.
// - Fresh top-up: fragile food needed in the second week is listed for a quick shop halfway.
// - Freeze today: how to bag up meat (and bread) on shopping day. Thaw-tonight card on the Dashboard.
// Settings: S.cycle582 = {every:'week'|'2weeks'|'twice'|'month', day:0..6 (Mon..Sun), topup:bool, anchor:'YYYY-MM-DD', asked:true}
(function () {
  'use strict';
  if (typeof plannerPeriod !== 'function' || typeof shoppingView !== 'function') return;

  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var EVERY = [['week', 'Every week', ''], ['2weeks', 'Every 2 weeks', 'Matches bi-weekly pay.'], ['twice', 'Twice a month', 'The 1st and the 15th'], ['month', 'Once a month', '']];
  function e(s) { return typeof esc === 'function' ? esc(s) : String(s); }
  function cfg() { var c = typeof S !== 'undefined' && S.cycle582; return c && c.every ? c : null; }
  function d(k) { return new Date(k + 'T12:00:00'); }
  function key(x) { return dateKey(x); }
  function add(k, n) { var x = d(k); x.setDate(x.getDate() + n); return key(x); }
  function wd(k) { return (d(k).getDay() + 6) % 7; } // Mon = 0
  function diff(a, b) { return Math.round((d(b) - d(a)) / 864e5); }
  function short(k) { return d(k).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function coach() { try { var c = character58(); return (Array.isArray(c) ? c[0] : c && c.name) || 'Your coach'; } catch (x) { return 'Your coach'; } }
  function coachFirst() { return String(coach()).split(/[\s']/)[0]; }
  function quiet() {
    try { if (typeof inSetup67 === 'function' && inSetup67()) return true; } catch (x) { }
    try { if (typeof secretaryTour !== 'undefined' && secretaryTour) return true; } catch (x) { }
    return !!document.querySelector('.orientation-shell');
  }

  // ---------- the cycle ----------
  function cycleLen(c) { return c.every === '2weeks' ? 14 : 7; }
  function hasCycleTab(c) { return !!c && (c.every === '2weeks' || c.every === 'twice'); }
  function cycleDays(k) {
    var c = cfg();
    if (!c || c.every === 'week') {
      var day0 = c ? c.day : 0, back = (wd(k) - day0 + 7) % 7, s = add(k, -back);
      return Array.from({ length: 7 }, function (_, i) { return add(s, i); });
    }
    if (c.every === 'month') return basePeriod(k, 'Month');
    if (c.every === 'twice') {
      var x = d(k), first = x.getDate() < 15, y = x.getFullYear(), m = x.getMonth();
      var from = first ? 1 : 15, to = first ? 14 : new Date(y, m + 1, 0).getDate();
      return Array.from({ length: to - from + 1 }, function (_, i) { return key(new Date(y, m, from + i, 12)); });
    }
    var a = c.anchor || k, off = ((diff(a, k) % 14) + 14) % 14, st = add(k, -off);
    return Array.from({ length: 14 }, function (_, i) { return add(st, i); });
  }
  window.cycleDays582 = cycleDays;
  var basePeriod = plannerPeriod;
  window.plannerPeriod = plannerPeriod = function (k, t) {
    if (t === 'Cycle') return hasCycleTab(cfg()) ? cycleDays(k) : basePeriod(k, 'Week');
    return basePeriod.apply(this, arguments);
  };
  if (typeof movePlannerPeriod === 'function') {
    var baseMove = movePlannerPeriod;
    window.movePlannerPeriod = movePlannerPeriod = function (n, t) {
      if (t !== 'Cycle') return baseMove.apply(this, arguments);
      var days = cycleDays(day());
      selectPlanDate(n > 0 ? add(days[days.length - 1], 1) : add(days[0], -1));
    };
  }
  // A monthly budget is shared out by day for a 2-week or half-month list.
  if (typeof budgetFor516 === 'function') {
    var baseBudget = budgetFor516;
    window.budgetFor516 = budgetFor516 = function (ds) {
      var p = prefs();
      if (ds && ds.length > 7 && ds.length < 28 && p.budgetMode526 === 'month' && p.budgetMonth526 != null) {
        var x = d(ds[0]), dim = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
        return (Number(p.budgetMonth526) || 0) * ds.length / dim;
      }
      return baseBudget.apply(this, arguments);
    };
  }
  // Ticks for the cycle tab are kept under their own key, the same one shopCheck writes.
  if (typeof listState517 === 'function') {
    var baseState = listState517;
    window.listState517 = listState517 = function (ds) {
      var r = baseState.apply(this, arguments);
      if (groceryRange === 'Cycle' && ds && ds.length && ds[0] === plannerPeriod(day(), 'Cycle')[0]) {
        var k = 'Cycle|' + ds[0];
        r.checks = (S.shoppingChecksByRange && S.shoppingChecksByRange[k]) || {};
        r.adjustments = (S.shoppingAdjustments && S.shoppingAdjustments[k]) || {};
      }
      return r;
    };
  }

  // ---------- fresh food ----------
  // Days a fresh item keeps well at home after you buy it (fridge or counter). Others keep 2 weeks or more.
  var LIFE = [
    [/bean sprouts|sprouts/, 3],
    [/strawberr|raspberr|blackberr|blueberr|berries|cherr/, 4],
    [/lettuce|romaine|spinach|arugula|mixed greens|salad greens|kale|bok choy|basil|cilantro|parsley|dill|mint|green onion|chives/, 5],
    [/avocado|mushroom/, 5],
    [/banana|peach|nectarine|plum|pear|mango|tomato|zucchini|broccoli|green beans|asparagus|corn on the cob/, 6],
    [/cucumber|eggplant|okra/, 7],
    [/^milk$|fresh mozzarella|ricotta|tofu/, 9],
    [/bell pepper|cauliflower|grapes|kiwi|lime|lemon|cottage cheese|celery/, 10]
  ];
  function life(name) {
    if (/frozen|canned|dried|powder|juice|sauce|jam|chips/.test(name)) return null;
    if (shopGroup(name) === 'Meat & seafood') return null; // meat is frozen, not topped up
    for (var i = 0; i < LIFE.length; i++) if (LIFE[i][0].test(name)) return LIFE[i][1];
    return null;
  }
  function topupOn() { var c = cfg(); return !!c && hasCycleTab(c) && c.topup !== false; }
  function isCycleList(ds) {
    if (!ds || ds.length < 10) return false;
    var c = plannerPeriod(day(), 'Cycle');
    return ds[0] === c[0] && ds.length === c.length;
  }
  // Split one period's needs by day: what is used, when, and in which meal.
  function uses(ds) {
    var out = [];
    ds.forEach(function (k, i) {
      mealTypes.forEach(function (m) {
        if (!shoppingSlotNeeded(k, m)) return;
        var p = planned(k, m); if (!p) return;
        var parts = shoppingRecipeParts(p.r, m);
        Object.keys(parts).forEach(function (n) { out.push({ name: n, g: parts[n], day: k, i: i, meal: m, recipe: p.r[1] }); });
      });
    });
    return out;
  }
  var lastTopup = null;
  if (typeof shoppingBag === 'function') {
    var baseBag = shoppingBag;
    window.shoppingBag = shoppingBag = function (ds) {
      var all = baseBag.apply(this, arguments);
      if (!topupOn() || !isCycleList(ds || plannerPeriod(day(), groceryRange))) return all;
      var main = {}, top = {};
      uses(ds || plannerPeriod(day(), groceryRange)).forEach(function (u) {
        var l = life(u.name), late = l != null && u.i >= 7 && u.i >= l;
        var t = late ? top : main; t[u.name] = (t[u.name] || 0) + u.g;
      });
      lastTopup = { start: (ds || [])[0], day: add((ds || [])[0], 7), bag: top };
      return main;
    };
  }

  // ---------- settings card and chip ----------
  var draft = null;
  function freshProfile() {
    try { return !Object.values(S.meals || {}).some(function (m) { return Array.isArray(m) && m.length; }); } catch (x) { return false; }
  }
  function settingsHtml(full) {
    var c = draft;
    return '<div class="cy582 card582">' +
      '<h3>How often do you shop?</h3><p class="mut582">Most people shop on payday. Your grocery list will cover you until your next shop.</p>' +
      EVERY.map(function (o) {
        return '<button class="opt582' + (c.every === o[0] ? ' on' : '') + '" onclick="cycle582.pick(\'every\',\'' + o[0] + '\')"><span>' + o[1] + (o[2] ? '<small>' + o[2] + (o[0] === '2weeks' ? ' Suggested.' : '') + '</small>' : '') + '</span><i></i></button>';
      }).join('') +
      (c.every === 'twice' || c.every === 'month' ? '' :
        '<h4>Shop day</h4><div class="days582">' + DAYS.map(function (n, i) {
          return '<button class="' + (c.day === i ? 'on' : '') + '" onclick="cycle582.pick(\'day\',' + i + ')">' + n + '</button>';
        }).join('') + '</div>') +
      (c.every === '2weeks' || c.every === 'twice' ?
        '<button class="opt582 sw582' + (c.topup !== false ? ' on' : '') + '" onclick="cycle582.pick(\'topup\',' + (c.topup === false) + ')"><span>Quick fresh top-up halfway<small>Milk, salad and fruit that won\'t last the whole time. Usually a short list.</small></span><b>' + (c.topup !== false ? 'On' : 'Off') + '</b></button>' : '') +
      '<button class="go582" onclick="cycle582.save()">' + (c.every === '2weeks' ? 'Plan my 2 weeks' : 'Save') + '</button>' +
      (full ? '<button class="alt582" onclick="cycle582.later()">Not now</button>' : '') +
      '</div>';
  }
  function chip(c) {
    var label = c ? (c.every === 'week' ? 'Every week, ' + DAYS[c.day] : c.every === '2weeks' ? 'Every 2 weeks, ' + DAYS[c.day] : c.every === 'twice' ? 'Twice a month' : 'Once a month') : 'Not set';
    return '<button class="chip582" onclick="cycle582.open()"><span><small>You shop</small><b>' + label + '</b></span><span class="ch582">Change ▾</span></button>';
  }
  window.cycle582 = {
    open: function () {
      var c = cfg();
      draft = c ? Object.assign({}, c) : { every: '2weeks', day: 4, topup: true };
      sheet517('<div id="cy582s">' + settingsHtml(false) + '</div>');
    },
    pick: function (k, v) {
      draft[k] = v;
      var host = document.getElementById('cy582s') || document.getElementById('cy582c');
      if (host) host.innerHTML = settingsHtml(host.id === 'cy582c');
    },
    save: function () {
      var c = Object.assign({}, draft, { asked: true });
      if (c.every === '2weeks') {
        var old = cfg();
        if (!old || old.every !== '2weeks' || old.day !== c.day || !c.anchor) {
          var t = today(); c.anchor = add(t, (c.day - wd(t) + 7) % 7);
        }
      }
      S.cycle582 = c;
      groceryRange = hasCycleTab(c) ? 'Cycle' : c.every === 'month' ? 'Month' : 'Week';
      save(); if (typeof closeSheet517 === 'function') closeSheet517();
      if (groceryRange === 'Cycle') selectPlanDate(cycle582.target()); else render();
    },
    // The list to show: the shop that is happening now (first 2 days of a cycle) or the next one.
    target: function () {
      var t = today(), cur = cycleDays(t);
      return diff(cur[0], t) <= 1 ? cur[0] : add(cur[cur.length - 1], 1);
    },
    show: function () { groceryRange = 'Cycle'; selectPlanDate(cycle582.target()); },
    later: function () { S.cycle582 = { every: 'week', day: 0, topup: true, asked: true }; save(); render(); },
    topCheck: function (n, on) {
      var k = lastTopup && lastTopup.start; if (!k) return;
      S.topup582 = S.topup582 || {}; var m = Object.assign({}, S.topup582[k]);
      if (on) m[n] = 1; else delete m[n];
      S.topup582[k] = m; save(); render();
    },
    topupBag: function () { return lastTopup; },
    freeze: function () { sheet517(freezeHtml()); },
    thawed: function (k) { S.thaw582 = S.thaw582 || {}; S.thaw582[k] = 1; save(); render(); }
  };

  // ---------- freeze today ----------
  function g(n) { return Math.round(n) + ' g'; }
  // Raw meat and fish you buy and can freeze (not ready-made dishes, deli or cured meat).
  function rawMeat(n) {
    return shopGroup(n) === 'Meat & seafood' &&
      /chicken|turkey|beef|steak|pork|lamb|goat|salmon|cod|tilapia|fish|shrimp|trout|halibut|haddock|pollock|oxtail|mince|ground/.test(n) &&
      !/ with |soup|curry|stew|fried|breaded|rotisserie|pulled|smoked|deli|canned|bacon|sausage|hot dog|ham\b|jerky|nugget|butter chicken|pie|tuna|sardine|patties|cakes?\b|broth|stock|sauce|salt cod|salt beef|ginger beef|roast beef|fingers|rinds/.test(n);
  }
  function freezePlan() {
    var ds = plannerPeriod(day(), groceryRange), c = cfg();
    var start = c ? cycleDays(ds[0])[0] : ds[0];
    if (diff(start, ds[0]) > 0) start = ds[0];
    if (window.kitchen734 && kitchen734.start(ds) > start) start = kitchen734.start(ds); // 7.34.0 someone's first list starts the day they join
    var meat = {}, bread = {};
    uses(ds).forEach(function (u) {
      var idx = diff(start, u.day);
      if (rawMeat(u.name)) {
        (meat[u.name] = meat[u.name] || []).push(Object.assign({ idx: idx }, u));
      } else if (window.isBakery582 && window.isBakery582(u.name) && u.name !== 'tortilla' && idx >= 4) {
        bread[u.name] = Math.min(bread[u.name] == null ? 99 : bread[u.name], idx);
      }
    });
    return { meat: meat, bread: bread, start: start };
  }
  function freezeHtml() {
    var f = freezePlan(), names = Object.keys(f.meat).sort();
    var rows = names.map(function (n) {
      var list = f.meat[n].sort(function (a, b) { return a.idx - b.idx; });
      var keep = list.filter(function (u) { return u.idx <= 1; }), bag = list.filter(function (u) { return u.idx > 1; });
      var total = list.reduce(function (s, u) { return s + u.g; }, 0);
      if (!bag.length) return '<div class="fr582"><b>' + e(n) + ' · ' + g(total) + '</b><p>All of it is cooked by ' + e(short(keep[keep.length - 1].day)) + '. Keep it in the fridge.</p></div>';
      return '<div class="fr582"><b>' + e(n) + ' · ' + g(total) + '</b>' +
        (keep.length ? '<p>Keep in the fridge: ' + keep.map(function (u) { return g(u.g) + ' for ' + e(short(u.day)) + ' ' + e(u.meal.toLowerCase()); }).join(', ') + '.</p>' : '') +
        '<p>Freeze ' + bag.length + (bag.length === 1 ? ' bag' : ' bags') + ':</p><ul>' + bag.map(function (u) {
          return '<li>' + g(u.g) + ' for ' + e(short(u.day)) + ' ' + e(u.meal.toLowerCase()) + ' <small>(' + e(u.recipe) + ')</small></li>';
        }).join('') + '</ul></div>';
    }).join('');
    var br = Object.keys(f.bread).map(function (n) {
      return '<li>' + e(n === 'bread' ? 'sliced bread' : n) + ': freeze what you\'ll eat from ' + e(short(add(f.start, f.bread[n]))) + ' on. Toast slices straight from frozen.</li>';
    }).join('');
    return '<div class="fz582"><p class="lb582">Freeze today</p><h2>Bag it before you put it away</h2>' +
      '<p class="mut582">Raw meat and fish keep only a day or two in the fridge. Freezing what you will cook later keeps it safe until that day. Write today\'s date on each bag.</p>' +
      (rows || '<p>No raw meat or fish on this list.</p>') +
      (br ? '<h3>Bread</h3><ul>' + br + '</ul>' : '') +
      '<h3>Safe thawing</h3><ul><li>Thaw in the fridge overnight, never on the counter.</li><li>Cook thawed raw meat within a day or two.</li><li>Don\'t refreeze raw meat once it has thawed. Cook it first, then you can freeze the cooked food.</li></ul>' +
      '<a class="src582" href="https://www.canada.ca/en/health-canada/services/general-food-safety-tips/safe-food-storage.html" target="_blank" rel="noopener">Health Canada: safe food storage ↗</a>' +
      '<button class="go582" onclick="closeSheet517()">All done</button></div>';
  }

  // ---------- grocery list ----------
  function topupHtml(store) {
    if (!topupOn() || !lastTopup || groceryRange !== 'Cycle') return { rows: '', cost: 0 };
    var bag = lastTopup.bag, names = Object.keys(bag).sort(); if (!names.length) return { rows: '', cost: 0 };
    var ticks = (S.topup582 && S.topup582[lastTopup.start]) || {}, cost = 0;
    var rows = names.map(function (n) {
      var c = itemCost517(n, bag[n], store); cost += ticks[n] ? 0 : c.cost;
      return '<div class="item517 ' + (ticks[n] ? 'have' : '') + '"><label><input type="checkbox" data-name="' + e(n) + '" aria-label="' + e(n) + ': picked up"' + (ticks[n] ? ' checked' : '') +
        ' onchange="cycle582.topCheck(this.dataset.name,this.checked)"></label><button class="name517" data-name="' + e(n) + '" onclick="priceSheet517(this.dataset.name)"><span>' + e(n) + ' · ' + shopQty(n, bag[n]) + '</span><span class="p517">~' + money516(c.cost) + '</span></button></div>';
    }).join('');
    return { rows: '<div class="aisle517">Fresh top-up · ' + e(short(lastTopup.day)) + '</div>' + rows, cost: cost };
  }
  var baseView = shoppingView;
  window.shoppingView = shoppingView = function () {
    var html = baseView.apply(this, arguments);
    try {
      var c = cfg();
      if (groceryRange === 'Cycle' && !hasCycleTab(c)) { groceryRange = 'Week'; return shoppingView(); }
      // The cycle tab, between This week and This month.
      if (hasCycleTab(c)) {
        var lbl = c.every === '2weeks' ? '2 weeks' : 'Half month';
        html = html.replace(/(<div class="mini517">[\s\S]*?<\/button>)/, '$1<button class="' + (groceryRange === 'Cycle' ? 'on' : '') + '" aria-pressed="' + (groceryRange === 'Cycle') + '" onclick="cycle582.show()">' + lbl + '</button>');
        if (groceryRange === 'Cycle') html = html.replace(/(Estimated checkout [^<]*?) this week/, '$1 for this shop');
          var showing = plannerPeriod(day(), 'Cycle')[0];
          html = html.replace(/<button class="alt" onclick="selectPlanDate\(today\(\)\)">Back to current [a-z]+<\/button>/,
            showing === cycle582.target() ? '' : '<button class="alt" onclick="cycle582.show()">Back to my next shop</button>');
      }
      // Fresh top-up aisle, after the main aisles.
      var t = topupHtml(typeof myStore517 === 'function' ? myStore517() : null);
      if (t.rows) {
        var at = html.indexOf('<small class="hint517">');
        if (at > 0) html = html.slice(0, at) + t.rows + html.slice(at);
        html = html.replace('<div class="mini517">', '<p class="tu582">Plus about ' + money516(t.cost) + ' for a fresh top-up on ' + e(short(lastTopup.day)) + '. It is listed at the end.</p><div class="mini517">');
      }
      // Freeze today button, above the aisles, when meat will be cooked after day 2.
      var f = freezePlan(), needs = Object.keys(f.meat).some(function (n) { return f.meat[n].some(function (u) { return u.idx > 1; }); });
      if (needs) {
        var first = html.indexOf('<div class="aisle517">');
        if (first > 0) html = html.slice(0, first) + '<button class="frz582" onclick="cycle582.freeze()"><span>❄️ Freeze today</span><small>What to bag up when you get home</small></button>' + html.slice(first);
      }
      // Shopping chip (and the one-time card for new profiles) at the top of the list.
      var top = html.indexOf('<section class="groc517">');
      if (top >= 0) {
        var ins = chip(c);
        if (!(S.cycle582 && S.cycle582.asked) && freshProfile() && !quiet()) {
          draft = { every: '2weeks', day: 4, topup: true };
          ins = '<div id="cy582c">' + settingsHtml(true) + '</div>';
        }
        top += '<section class="groc517">'.length;
        html = html.slice(0, top) + ins + html.slice(top);
      }
    } catch (x) { /* keep the list as it was */ }
    return html;
  };

  // ---------- thaw tonight ----------
  function thawCard() {
    var c = cfg(); if (!c || quiet()) return '';
    var tm = add(today(), 1), start = cycleDays(tm)[0], idx = diff(start, tm);
    if (idx < 2) return '';
    var items = [];
    mealTypes.forEach(function (m) {
      if (!shoppingSlotNeeded(tm, m)) return;
      var p = planned(tm, m); if (!p) return;
      Object.keys(shoppingRecipeParts(p.r, m)).forEach(function (n) {
        if (rawMeat(n) && !items.some(function (x) { return x.n === n; }) && !(S.thaw582 && S.thaw582[tm + '|' + n])) items.push({ n: n, m: m, r: p.r[1] });
      });
    });
    if (!items.length) return '';
    var it = items[0];
    return '<section class="th582"><p><b>' + e(coachFirst()) + ':</b> Move the ' + e(it.n) + ' from the freezer to the fridge tonight. It\'s for tomorrow\'s ' + e(it.m.toLowerCase()) + ' (' + e(it.r) + ').' +
      (items.length > 1 ? ' Also: ' + items.slice(1).map(function (x) { return e(x.n); }).join(', ') + '.' : '') + '</p>' +
      '<button class="go582" onclick="cycle582.thawed(\'' + tm + '|' + e(it.n).replace(/'/g, '') + '\')">Done, it\'s in the fridge</button></section>';
  }
  var baseRender = render;
  window.render = render = function () {
    var r = baseRender.apply(this, arguments);
    try {
      if (tab === 'Home' && !entryMode) {
        var h = thawCard(), app = document.getElementById('app');
        if (h && app && !app.querySelector('.th582')) app.insertAdjacentHTML('afterbegin', h);
      }
    } catch (x) { }
    return r;
  };

  var css = '.chip582{display:flex;width:100%;justify-content:space-between;align-items:center;text-align:left;background:var(--k-1b2721,#1b2721)!important;color:var(--k-eef5ef,#eef5ef)!important;border:1px solid var(--k-2c3d34,#2c3d34);border-radius:16px!important;padding:12px 16px!important;margin:0 0 10px}' +
    '.chip582 small{display:block;font-size:15px;color:var(--k-b3c2b8,#b3c2b8);font-weight:500}.chip582 b{font-size:18px}.ch582{background:var(--k-2a3a31,#2a3a31);border-radius:99px;padding:6px 12px;font-weight:700;font-size:15px}' +
    '.card582{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-2c3d34,#2c3d34);border-radius:18px;padding:16px;margin:0 0 12px}.cy582 h3{font-size:22px;margin:0 0 4px}.cy582 h4{font-size:19px;margin:14px 0 6px}' +
    '.mut582{color:var(--k-b3c2b8,#b3c2b8);font-size:16.5px;line-height:1.45;margin:4px 0 10px}' +
    '.opt582{display:flex!important;width:100%;justify-content:space-between;align-items:center;text-align:left;background:transparent!important;color:var(--k-eef5ef,#eef5ef)!important;border:2px solid var(--k-2c3d34,#2c3d34)!important;border-radius:14px!important;padding:13px 14px!important;margin:8px 0 0;font-size:18px!important;font-weight:700}' +
    '.opt582 small{display:block;font-size:15px;color:var(--k-b3c2b8,#b3c2b8);font-weight:500;margin-top:2px}.opt582 i{width:24px;height:24px;border-radius:50%;border:2px solid var(--k-7f9187,#7f9187);flex:none}' +
    '.opt582.on{border-color:var(--k-a5ef91,#a5ef91)!important;background:var(--k-22301f,#22301f)!important}.opt582.on i{border:7px solid var(--k-a5ef91,#a5ef91)}.sw582 b{background:var(--k-2a3a31,#2a3a31);border-radius:99px;padding:6px 14px}.sw582.on b{background:var(--k-a5ef91,#a5ef91);color:var(--k-0e1a12,#0e1a12)}' +
    '.days582{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.days582 button{padding:11px 0!important;border-radius:10px!important;background:var(--k-16201b,#16201b)!important;color:var(--k-eef5ef,#eef5ef)!important;border:1px solid var(--k-2c3d34,#2c3d34)!important;font-weight:700;font-size:15px!important;min-height:44px}' +
    '.days582 button.on{background:var(--k-a5ef91,#a5ef91)!important;color:var(--k-0e1a12,#0e1a12)!important}' +
    '.go582{display:block;width:100%;background:var(--k-a5ef91,#a5ef91)!important;color:var(--k-0e1a12,#0e1a12)!important;font-weight:800!important;font-size:18px!important;border-radius:14px!important;padding:14px!important;margin-top:14px;border:0}' +
    '.alt582{display:block;width:100%;background:var(--k-2a3a31,#2a3a31)!important;color:var(--k-eef5ef,#eef5ef)!important;font-weight:700;font-size:17px!important;border-radius:14px!important;padding:12px!important;margin-top:8px;border:0}' +
    '.frz582{display:block;width:100%;text-align:left;background:var(--k-16283a,#16283a)!important;color:var(--k-e6f3ff,#e6f3ff)!important;border:1px solid var(--k-3d6b8f,#3d6b8f)!important;border-radius:16px!important;padding:13px 16px!important;margin:10px 0}' +
    '.frz582 span{display:block;font-size:18px;font-weight:800}.frz582 small{font-size:15px;color:var(--k-bcd7ee,#bcd7ee)}' +
    '.tu582{background:var(--k-2e2610,#2e2610);border:1px solid var(--k-ffc35c,#ffc35c);color:var(--k-ffe2a8,#ffe2a8);border-radius:12px;padding:10px 12px;font-size:16px;margin:8px 0}' +
    '.fz582 h2{font-size:23px;margin:2px 0 6px}.fz582 h3{font-size:20px;margin:16px 0 6px}.lb582{color:var(--k-a5ef91,#a5ef91);font-weight:800;letter-spacing:.08em;font-size:13px;margin:0}' +
    '.fz582 p,.fz582 li{font-size:17px;line-height:1.45}.fr582{border-top:1px solid var(--k-2c3d34,#2c3d34);padding:12px 0}.fr582 b{font-size:18px}.fr582 ul{margin:4px 0;padding-left:20px}.fr582 small{color:var(--k-b3c2b8,#b3c2b8)}' +
    '.src582{display:block;text-align:center;background:var(--k-2a3a31,#2a3a31);color:var(--k-eef5ef,#eef5ef)!important;text-decoration:none;font-weight:700;border-radius:14px;padding:12px;margin-top:10px;font-size:16px}' +
    '.th582{background:var(--k-22301f,#22301f)!important;border:1px solid var(--k-4d6b3e,#4d6b3e)!important;border-radius:16px;padding:14px 16px!important;margin:0 0 12px}.th582 p{font-size:17.5px;line-height:1.45;margin:0}.th582 b{color:var(--k-a5ef91,#a5ef91)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // Open on the user's own cycle.
  try { var c0 = cfg(); if (hasCycleTab(c0) && groceryRange === 'Week') groceryRange = 'Cycle'; } catch (x) { }
  try { if (!window.opening754) render(); } catch (x) { }
})();
