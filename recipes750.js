/* 7.50.0 Recipes: the food first (Design 2, "What's next").
   One search box for a dish or an ingredient, a row of meals, then rows of photos: what's at home, quick, high in
   protein, lowest cost. "See all" and the filter button open the same list of photos. Everything the old finder did is
   here: quick meals, uses what I have, cuisine, portion target, search by name and by ingredient, all matches, surprise
   me, saved recipes, and the cost of each dish at the till.
   The app still decides what may be shown: picks() applies diet, allergies, cuisines and the coach's order, and
   matchesRecipe() the filters. redesign.js calls draw() for the Recipes and Saved pages. */
(function () {
  if (window.recipes750 || typeof picks !== 'function' || typeof matchesRecipe !== 'function') return;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var I = {
    find: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'), x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    filter: svg('<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.5"/><circle cx="9" cy="16" r="2.5"/>'),
    heart: svg('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>')
  };
  var PAGE = 24, ROW = 10;
  var ui = { all: false, protein: false, sort: '', panel: false, shown: PAGE, from: null, x: {} }, back = null;
  function reset() { ui.all = ui.protein = ui.panel = false; ui.sort = ''; ui.shown = PAGE; ui.x = {}; quickRecipesOnly = false; dishSearch = pantry = ''; cuisine = 'All cuisines'; safe(function () { kitchen734.only(false); }); }

  /* ---------- finding ---------- */
  function plain(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[\u2019']/g, ''); }
  function text(r) { return [plain(r[1]), plain(r[2].map(function (x) { return x[0]; }).join(' | '))]; }
  // Every word has to be in the name or the ingredients: "chicken curry", "eggs", "pate chinois"
  function has(r, q) {
    var t = text(r), both = t[0] + ' | ' + t[1];
    return plain(q).split(/[\s,]+/).filter(Boolean).every(function (w) { return both.indexOf(w) >= 0 || (w.length > 3 && /s$/.test(w) && both.indexOf(w.replace(/e?s$/, '')) >= 0); });
  }
  function minutes(r) { return safe(function () { return tagsOf521(r).time; }, 0) || 0; }
  function fast(slot) { return slot === 'Breakfast' || slot === 'Snack' ? 10 : 20; } // nearly every breakfast and snack is ready in 20
  var match0 = matchesRecipe;
  window.matchesRecipe = matchesRecipe = function (x) {
    if (dishSearch && !has(x.r, dishSearch)) return false;
    if (quickRecipesOnly && !(minutes(x.r) <= fast(activeMeal()))) return false; // the old "quick" mark was on 82 dishes that take longer
    var q = dishSearch, k = quickRecipesOnly;
    try { dishSearch = ''; quickRecipesOnly = false; return match0.apply(this, arguments); } finally { dishSearch = q; quickRecipesOnly = k; }
  };
  function facts(x, slot) {
    var it = safe(function () { return recipeItems(x.r, slot, plannerRecipeSlot); }, []), t = safe(function () { return totals(it); }, [0, 0]);
    // A vegetable dish is served with some chicken or another protein as a full meal; its protein is mostly that
    var add = it.filter(function (z) { return z.side && /^Protein/.test(z.sideNote || ''); }).map(function (z) { return z.name; })[0];
    return { r: x.r, i: x.i, name: x.r[1], slot: slot, k: t[0], p: t[1], min: minutes(x.r), add: add };
  }
  /* High for its calories, and no more than half a day's protein: past that the portion is one nobody would cook. */
  function rich(x) { var g = safe(function () { return targets(); }, [2000, 120]); return !x.add && x.p >= 12 && x.p <= g[1] / 2 && x.p / Math.max(1, x.k) >= 1.25 * g[1] / Math.max(1, g[0]); }
  function cost(x) { if (x.c === undefined) x.c = safe(function () { return recipeCost516(x.r, x.slot); }, 0) || 0; return x.c; }
  function at(x) { if (x.h === undefined) x.h = safe(function () { return kitchen734.share(x.r, x.slot); }, 0) || 0; return x.h; }
  function by(f) { return function (a, b) { return f(a) - f(b); }; }
  /* The till: what choosing a dish does to this week's or month's shop, when it is for a planned meal */
  function till(slot) {
    var c = plannerRecipeSlot ? safe(function () { return checkoutComparison5328(day(), slot); }, null) : null;
    return { over: !!c && c.budget > 0 && c.total > c.budget, change: function (x) { if (!c) return null; if (x.d === undefined) x.d = safe(function () { return c.delta({ r: x.r, i: x.i }); }, 0) || 0; return x.d; } };
  }
  function money(n) { return safe(function () { return money516(n); }, '$' + n.toFixed(2)); }

  /* ---------- pieces ---------- */
  function photo(x) { return safe(function () { return visualMealPhoto(x.name, x.slot); }, '') || ''; }
  function own(x) { return !/img\/meal-/.test(photo(x)); } // its own photo, not a general one
  function card(x, sub, more) {
    return '<button type="button" class="rx-card" onclick="recipes750.open(' + x.i + ')"><img src="' + E(photo(x)) + '" alt="" loading="lazy" decoding="async"><b>' + E(x.name) + '</b><small>' + E(sub) + '</small>' + (more ? '<small class="rx-till">' + E(more) + '</small>' : '') + '</button>';
  }
  function line(x) { return (x.min ? x.min + ' min \u00b7 ' : '') + Math.round(x.p) + ' g protein' + (x.add ? ', with ' + x.add : ''); }
  function haveLine(x) { var c = safe(function () { return kitchen734.count(x.r, x.slot); }, null); return c ? 'You have ' + (c.have === c.total ? 'all ' + c.total : c.have + ' of ' + c.total) : line(x); }
  function tillLine(x, t) {
    var tier = safe(function () { return costTier516(cost(x)); }, ''), d = t.change(x);
    return tier + (d == null ? '' : (tier ? ' \u00b7 ' : '') + (Math.round(100 * Math.abs(d)) ? (d < 0 ? 'saves ' + money(-d) : money(d) + ' more') + ' at the till' : 'same at the till'));
  }
  var MANY = { Breakfast: 'breakfasts', Lunch: 'lunches', Dinner: 'dinners', Snack: 'snacks' };
  function many(slot, n) { return n === 1 ? (slot || 'recipe').toLowerCase() : MANY[slot] || 'recipes'; }
  function saved() { return safe(function () { return plannerTab; }, '') === 'Saved'; }
  function coachName() { return String(safe(function () { return character58()[0]; }, '') || '').trim().split(' ')[0]; }

  /* ---------- the photo rows ---------- */
  function rows(slot) {
    var all = picks(slot).map(function (x) { return facts(x, slot); }), t = till(slot), seen = {};
    var total = all.length; all = all.filter(function (x) { if (seen[x.name]) return false; seen[x.name] = 1; return true; });
    var row = function (key, title, list, sub) {
      if (list.length < 3) return '';
      return '<section class="rx-row"><div class="rx-rowh"><h2>' + title + '</h2><button type="button" class="rd-link" onclick="recipes750.all(\'' + key + '\')" aria-label="See all: ' + title + '">See all</button></div><div class="rx-scroll" data-row="' + key + '" tabindex="-1">' + list.slice(0, ROW).map(function (x) { return card(x, (sub || line)(x)); }).join('') + '</div></section>';
    };
    var pics = all.filter(own); if (pics.length < 12) pics = all;
    var cheap = row('cost', t.over ? 'Save the most this week' : 'Lowest cost', pics.slice().sort(by(t.over ? t.change : cost)), function (x) { return t.over ? (t.change(x) < -.005 ? 'Saves ' + money(-t.change(x)) + ' at the till' : line(x)) : money(cost(x)) + ' \u00b7 ' + Math.round(x.p) + ' g protein' + (x.add ? ', with ' + x.add : ''); });
    return (t.over ? cheap : '') +
      row('home', 'Uses what you have', all.filter(function (x) { return at(x) >= .5; }).sort(function (a, b) { return at(b) - at(a); }), haveLine) +
      row('quick', 'Ready in ' + fast(slot) + ' minutes', pics.filter(function (x) { return x.min > 0 && x.min <= fast(slot); })) +
      row('protein', 'High protein', pics.filter(rich).sort(by(function (x) { return -x.p; }))) +
      (t.over ? '' : cheap) +
      '<div class="rx-end"><button type="button" class="rd-secondary" onclick="recipes750.all(\'\')">See all ' + total + ' ' + many(slot, total) + '</button><button type="button" class="rd-secondary" onclick="recipes750.surprise()">Surprise me</button></div>';
  }

  /* ---------- the list ---------- */
  function pool(slot) {
    if (!saved()) return picks(slot, cuisine).filter(matchesRecipe).map(function (x) { return facts(x, slot); }).filter(function (x) { return !ui.protein || rich(x); });
    return (S.recipeFav || []).filter(function (i) { return recipes[i] && recipeAllowed(recipes[i]); }).map(function (i) { var r = recipes[i]; return facts({ r: r, i: i }, r[4].indexOf(slot) >= 0 ? slot : r[4][0]); }).filter(function (x) { return !dishSearch || has(x.r, dishSearch); });
  }
  function sorted(list, t) {
    var q = plain(dishSearch.trim());
    if (ui.sort === 'quick') list.sort(by(function (x) { return x.min || 999; }));
    else if (ui.sort === 'cost') list.sort(by(t.over ? t.change : cost));
    else if (ui.protein) list.sort(by(function (x) { return -x.p; }));
    else if (homeOnly()) list.sort(by(function (x) { return -at(x); }));
    else if (t.over && !saved()) list.sort(by(t.change));
    if (q) list.sort(by(function (x) { return text(x.r)[0].indexOf(q) >= 0 ? 0 : 1; })); // the dish they named before dishes that only contain it
    return list;
  }
  function homeOnly() { return !!safe(function () { return kitchen734.only(); }, false); }
  function filters() {
    var f = [];
    if (quickRecipesOnly) f.push(['quick', fast(activeMeal()) + ' minutes or less']);
    if (homeOnly()) f.push(['home', 'Uses what I have']);
    if (ui.protein) f.push(['protein', 'High protein']);
    if (cuisine !== 'All cuisines') f.push(['cuisine', cuisine]);
    if (ui.sort) f.push(['sort', ui.sort === 'cost' ? 'Lowest cost first' : 'Quickest first']);
    return f;
  }
  function listing() { return saved() || ui.all || !!dishSearch || filters().length > 0; }
  function list(slot) {
    var t = saved() ? { change: function () { return null; } } : till(slot), l = sorted(pool(slot), t), f = saved() ? [] : filters(), n = l.length;
    var h = saved() ? '' : '<div class="rx-top"><button type="button" class="rx-back" onclick="recipes750.clear()">\u2039 Back</button>' + (n ? '<h2>' + n + ' ' + many(slot, n) + '</h2>' : '') + '</div>';
    if (f.length) h += '<div class="rx-chips">' + f.map(function (x) { return '<button type="button" onclick="recipes750.drop(\'' + x[0] + '\')" aria-label="Remove filter: ' + E(x[1]) + '">' + E(x[1]) + I.x + '</button>'; }).join('') + '</div>';
    if (t.over && n && !ui.protein && !homeOnly() && ui.sort !== 'quick') h += '<p class="rx-note">Your shop is over budget, so the dishes that save the most come first.</p>';
    if (!n) return h + none(slot);
    h += '<div class="rx-grid">' + l.slice(0, ui.shown).map(function (x) { return card(x, homeOnly() ? haveLine(x) : line(x), saved() ? '' : tillLine(x, t)); }).join('') + '</div>';
    if (n > ui.shown) h += '<div class="rx-end"><button type="button" class="rd-secondary" onclick="recipes750.more()">Show ' + Math.min(PAGE, n - ui.shown) + ' more</button></div>';
    return h;
  }
  function none(slot) {
    if (saved() && !dishSearch) return '<div class="rx-none"><p>' + ((S.recipeFav || []).length ? 'No saved recipes match your food settings now.' : 'Nothing saved yet. Open a recipe and tap \u201cSave to favourites\u201d to keep it here.') + '</p></div>';
    var other = saved() ? [] : mealTypes.filter(function (m) { return m !== slot; }).map(function (m) { return [m, picks(m, cuisine).filter(matchesRecipe).length]; }).filter(function (m) { return m[1]; });
    return '<div class="rx-none"><p>' + (dishSearch ? 'No ' + (saved() ? 'saved recipes' : many(slot)) + ' with \u201c' + E(dishSearch) + '\u201d' + (filters().length ? ' and these filters' : '') + '.' : 'No ' + many(slot) + ' match these filters.') + '</p>' +
      other.map(function (m) { return '<button type="button" class="rd-secondary" onclick="recipes750.meal(\'' + m[0] + '\')">See ' + m[1] + ' ' + many(m[0], m[1]) + '</button>'; }).join('') +
      '<button type="button" class="rd-secondary" onclick="recipes750.clear()">Clear the search and filters</button></div>';
  }

  /* ---------- the page ---------- */
  function title(slot) { return saved() ? 'Saved recipes' : slot === 'Snack' ? 'Pick a snack' : 'What\u2019s for ' + slot.toLowerCase() + '?'; }
  // Said only when it isn't plain: another day than today, or a meal they came here to swap
  function forWhat(slot) {
    if (saved()) return '';
    var d = safe(function () { return day(); }, ''), cur = ui.from === slot && safe(function () { return planned(d, slot).r[1]; }, '');
    var a = d && d !== safe(function () { return today(); }, '') ? 'For ' + new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }) : '';
    return a || cur ? '<p class="rx-for">' + E(a) + (cur ? (a ? ', instead of ' : 'Instead of ') + E(cur) : '') + '</p>' : '';
  }
  function panel() {
    var check = function (k, label, on) { return '<label class="rx-check"><input type="checkbox"' + (on ? ' checked' : '') + ' onchange="recipes750.set(\'' + k + '\',this.checked)"> ' + label + '</label>'; };
    var pick = function (k, label, list, now) { return '<label class="rx-pick">' + label + '<select onchange="recipes750.set(\'' + k + '\',this.value)">' + list.map(function (o) { return '<option value="' + E(o[0]) + '"' + (o[0] === now ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join('') + '</select></label>'; };
    var cs = ['All cuisines'].concat(recipes.map(function (r) { return r[0]; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
    var stock = safe(function () { return Object.keys(kitchen583.stock()).length; }, 0), who = coachName();
    return check('quick', fast(activeMeal()) + ' minutes or less', quickRecipesOnly) + check('protein', 'High protein', ui.protein) + (stock || homeOnly() ? check('home', 'Uses what I have', homeOnly()) : '') +
      pick('cuisine', 'Cuisine', cs.map(function (c) { return [c, c]; }), cuisine) +
      pick('sort', 'Sort by', [['', who ? who + '\u2019s order for you' : 'Best for you'], ['quick', 'Quickest first'], ['cost', 'Lowest cost first']], ui.sort) +
      pick('portion', 'Portion size', [['meal', 'This meal\u2019s share of the day'], ['remaining', 'The calories left today']], mealBudget) +
      '<small>Cooked weights unless noted. Estimates and portion limits apply.</small>' +
      '<div class="rx-end"><button type="button" class="rd-primary" id="rxShow" onclick="recipes750.panel(false)">Show ' + count() + '</button><button type="button" class="rd-secondary" onclick="recipes750.clear(true)">Clear</button></div>' +
      '<button type="button" class="rd-link rx-set" onclick="plannerTab=\'Settings517\';render();scrollTo(0,0)">Diet, cuisines and budget settings \u203a</button>';
  }
  function count() { var s = activeMeal(), n = pool(s).length; return n + ' ' + many(s, n); }
  function draw(app, seg) {
    var slot = activeMeal(), n = filters().length, old = [], box = document.createElement('div');
    box.className = 'rd rd-plsub rx';
    box.innerHTML = '<div class="rd-head"><h1>' + E(title(slot)) + '</h1></div>' + forWhat(slot) + seg +
      '<div class="rx-find"><label class="rx-q">' + I.find + '<input type="search" id="rxQ" enterkeyhint="search" autocomplete="off" placeholder="Dish or ingredient" aria-label="Search for a dish or an ingredient" value="' + E(dishSearch) + '"><button type="button" id="rxNo" aria-label="Clear the search"' + (dishSearch ? '' : ' hidden') + ' onclick="recipes750.find(\'\',true)">' + I.x + '</button></label>' +
      (saved() ? '' : '<button type="button" class="rx-fbtn' + (n ? ' on' : '') + '" id="rxBtn" aria-label="Filters' + (n ? ', ' + n + ' on' : '') + '" aria-expanded="' + ui.panel + '" aria-controls="rxPanel" onclick="recipes750.panel()">' + I.filter + (n ? '<i>' + n + '</i>' : '') + '</button>') + '</div>' +
      (saved() ? '' : '<div class="rd-card rx-panel" id="rxPanel"' + (ui.panel ? '' : ' hidden') + '>' + (ui.panel ? panel() : '') + '</div>') +
      '<div class="rx-meals" role="group" aria-label="Meal">' + mealTypes.map(function (m) { var on = !saved() && m === slot; return '<button type="button"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '" onclick="recipes750.meal(\'' + m + '\')">' + m + '</button>'; }).join('') +
      '<button type="button"' + (saved() ? ' class="on"' : '') + ' aria-pressed="' + saved() + '" onclick="recipes750.saved()">' + I.heart + 'Saved</button></div>' +
      '<div id="rxOut">' + (listing() ? list(slot) : rows(slot)) + '</div>';
    // the old finder, its photo and its list of names
    [].slice.call(app.children).forEach(function (c) { if (c.matches('.line517, #recipeFinder, #recipeFinder ~ section, #recipeFinder ~ .grid, #recipeFinder ~ small') || (saved() && c.matches('section') && /^Saved recipes/.test(c.textContent))) old.push(c); });
    old.forEach(function (c) { c.remove(); });
    app.insertBefore(box, app.firstChild);
    var q = box.querySelector('#rxQ'), wait = 0;
    q.addEventListener('input', function () { clearTimeout(wait); wait = setTimeout(function () { find(q.value); }, 160); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { clearTimeout(wait); find(q.value); q.blur(); } });
    slide(box); fit(box); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () { if (box.isConnected) fit(box); });
    return box;
  }
  // Some looks have wide lettering: a title that would take two lines gets a little smaller first
  function fit(box) { var h = box.querySelector('h1'), z = h && parseFloat(getComputedStyle(h).fontSize); for (var n = z; h && n > z * .72 && h.offsetHeight > n * 1.5; n -= 2) h.style.fontSize = n + 'px'; if (h && h.offsetHeight > parseFloat(getComputedStyle(h).fontSize) * 1.5) h.style.fontSize = ''; }
  function slide(box) {
    var m = box.querySelector('.rx-meals'), on = m && m.querySelector('.on');
    if (on) m.scrollLeft = on === m.firstChild ? 0 : on.offsetLeft - m.offsetLeft <= m.scrollWidth - m.clientWidth ? on.offsetLeft - m.offsetLeft - 60 : m.scrollWidth;
    [].forEach.call(box.querySelectorAll('.rx-scroll'), function (s) { var k = s.dataset.row; if (ui.x[k]) s.scrollLeft = ui.x[k]; s.addEventListener('scroll', function () { ui.x[k] = s.scrollLeft; }, { passive: true }); });
  }
  // The search changes only what is under it, so the keyboard stays open
  function find(v, focus) {
    dishSearch = String(v || '').trim(); ui.shown = PAGE;
    var out = document.getElementById('rxOut'), q = document.getElementById('rxQ'), no = document.getElementById('rxNo'); if (!out) return render();
    out.innerHTML = listing() ? list(activeMeal()) : rows(activeMeal()); no.hidden = !dishSearch;
    var s = document.getElementById('rxShow'); if (s) s.textContent = 'Show ' + count();
    if (focus) { q.value = ''; q.focus(); }
    if (!listing()) slide(out.closest('.rx'));
  }
  function again(top) { rotation = 0; ui.shown = PAGE; render(); if (top) scrollTo(0, 0); }
  function set(k, v) {
    if (k === 'quick') quickRecipesOnly = !!v; else if (k === 'protein') ui.protein = !!v; else if (k === 'home') kitchen734.only(!!v);
    else if (k === 'cuisine') cuisine = v; else if (k === 'sort') ui.sort = v; else if (k === 'portion') mealBudget = v;
    again();
  }
  function open(i) {
    back = { tab: plannerTab, y: scrollY };
    if (saved()) { var r = recipes[i], s = activeMeal(); mealType = r[4].indexOf(s) >= 0 ? s : r[4][0]; }
    openRecipeDetail(i, plannerRecipeSlot); if (plannerTab !== 'Detail') back = null;
  }

  /* ---------- coming and going ---------- */
  var browse0 = browsePlannerMeal, switch0 = switchPlanner;
  window.browsePlannerMeal = browsePlannerMeal = function (m) { back = null; reset(); ui.from = m; return browse0.apply(this, arguments); };
  window.switchPlanner = switchPlanner = function (t) { // back from a recipe: to the same place in the list
    var b = safe(function () { return plannerTab; }, '') === 'Detail' ? back : null; back = null;
    var v = switch0.apply(this, arguments); if (b && b.tab === t) scrollTo(0, b.y); return v;
  };
  var save0 = saveRecipe;
  window.saveRecipe = saveRecipe = function (i) { // a second tap takes it off the list again
    var f = S.recipeFav || [], n = f.indexOf(i); if (n < 0) return save0.apply(this, arguments);
    f.splice(n, 1); save(); render();
  };

  window.recipes750 = {
    draw: draw, open: open, set: set, find: find, rich: rich,
    plain: function () { ui.from = null; }, // from the Recipes tab: not a swap
    meal: function (m) { if (saved()) { dishSearch = ''; plannerTab = 'Recipes'; } mealType = m; ui.x = {}; again(true); },
    saved: function () { reset(); switchPlanner('Saved', plannerRecipeSlot); },
    all: function (k) { if (k === 'quick') quickRecipesOnly = true; else if (k === 'protein') ui.protein = true; else if (k === 'home') kitchen734.only(true); else if (k === 'cost') ui.sort = 'cost'; else ui.all = true; again(true); },
    clear: function (keep) { var x = ui.x; reset(); ui.x = x; ui.panel = !!keep; again(!keep); },
    drop: function (k) { if (k === 'cuisine') cuisine = 'All cuisines'; else if (k === 'sort') ui.sort = ''; else return set(k, false); again(); },
    panel: function (v) { ui.panel = v === undefined ? !ui.panel : !!v; render(); },
    more: function () { ui.shown += PAGE; var y = scrollY; render(); scrollTo(0, y); },
    surprise: function () { var l = pool(activeMeal()); if (l.length) open(l[Math.floor(Math.random() * l.length)].i); }
  };
})();
