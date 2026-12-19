/* 5.96.0 Layout redesign (approved mockups, Dec 19), one tab at a time. This file runs last and
   rebuilds the top of each redesigned tab from the app's own data and actions, so every button
   calls the same function it did before. Anything the mockup leaves out moves into a "More" list
   at the bottom of the tab instead of disappearing.
   Done so far: Food (Today page). */
(function () {
  'use strict';
  if (window.redesign596) return;
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var fmt = function (n) { return Math.round(n).toLocaleString(); };
  var nice = function (d) { return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };
  var ICON = {
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    barcode: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 8v8M11 8v8M13 8v8M16 8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M15 15l5 5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    water: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l-1.4 15a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 10h10l-.8 9H7.8z" fill="currentColor" opacity=".45"/></svg>'
  };

  /* ---------- shared pieces ---------- */
  // A tab with a banner photo gets its title and date on the photo; the others get a plain title line.
  var BANNER = { Food: 'img/hdr-food.a160a3b72d.webp', Planner: 'img/hdr-planner.5308fb709c.webp', Profile: 'img/hdr-profile.4dfc2e419c.webp' };
  function head(title, extra) {
    var img = BANNER[title], side = extra || '<span class="rd-date">' + E(nice(today())) + '</span>';
    if (img) return '<div class="rd-head rd-hero" style="background-image:url(\'' + img + '\')"><div><h1>' + E(title) + '</h1>' + side + '</div></div>';
    return '<div class="rd-head"><h1>' + E(title) + '</h1>' + side + '</div>';
  }
  function past() {
    var d = safe(function () { return day(); }, today());
    if (d === today()) return '';
    return '<div class="rd-past"><span>Showing <b>' + E(nice(d)) + '</b></span><button class="rd-link" onclick="redesign596.backToToday()">Back to today ›</button></div>';
  }
  function backToToday() { var el = document.getElementById('date'); if (el) el.value = today(); render(); }
  function seg(items, cur) {
    return '<div class="rd-seg" role="tablist">' + items.map(function (x) {
      return '<button role="tab" aria-selected="' + (x[0] === cur) + '" class="' + (x[0] === cur ? 'on' : '') + '" onclick="' + x[1] + '">' + E(x[0]) + '</button>';
    }).join('') + '</div>';
  }
  /* ---------- Food ---------- */
  function fibreToday() {
    var t = 0, known = 0;
    safe(function () { meals().forEach(function (m) { m.items.forEach(function (it) { var f = foodFibre5330(it); if (f != null) { t += f * (+it.g || 0) / 100; known++; } }); }); });
    return known ? Math.round(t) : null;
  }
  function idea() {
    return safe(function () {
      var slot = autoMeal(), p = planned(today(), slot); if (!p || !p.r) return null;
      var tt = totals(recipeItems(p.r, slot, true));
      return { slot: slot, i: p.i, name: p.r[1], k: tt[0], p: tt[1], photo: safe(function () { return visualMealPhoto(p.r[1], slot); }, null) };
    }, null);
  }
  function foodToday(app) {
    var tg = safe(function () { return targets(); }, [2000, 0, 0, 0]), s = safe(function () { return sum(); }, [0, 0, 0, 0]);
    var left = tg[0] - s[0], pct = Math.max(0, Math.min(100, Math.round(100 * s[0] / Math.max(1, tg[0])))), fib = fibreToday();
    var w = safe(function () { return waterToday(); }, 0), wg = safe(function () { return waterGoal(); }, 2000);
    var id = idea();
    var h = head('Food') + past() +
      seg([['Today', "foodOpen('Today')"], ['Diary', "foodOpen('Diary')"], ['Saved', "foodOpen('Saved')"], ['Settings', "foodOpen('Settings')"]], 'Today') +
      '<section class="rd-card rd-kcal"><div class="rd-kcal-top"><div><b class="rd-big">' + fmt(Math.abs(left)) + '</b> <span class="rd-accent">' + (left >= 0 ? 'kcal left' : 'kcal over') + '</span></div>' +
      '<small>' + fmt(s[0]) + ' / ' + fmt(tg[0]) + ' kcal logged</small></div>' +
      '<div class="rd-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="rd-macros">' + [[s[1], 'Protein'], [s[2], 'Carbs'], [s[3], 'Fat'], [fib, 'Fibre']].map(function (m) {
        return '<div><b>' + (m[0] == null ? '–' : fmt(m[0]) + ' g') + '</b><small>' + m[1] + '</small></div>';
      }).join('') + '</div></section>' +
      '<div class="rd-row-head"><h2 class="rd-h2">Log food</h2><button class="rd-link" onclick="redesign596.moreWays()">More ways ›</button></div>' +
      '<div class="rd-tiles">' +
      '<button class="rd-tile" onclick="foodStart(\'camera\')">' + ICON.camera + '<span>Snap meal</span></button>' +
      '<button class="rd-tile" onclick="foodStart(\'barcode\')">' + ICON.barcode + '<span>Barcode</span></button>' +
      '<button class="rd-tile" onclick="foodStart(\'search\')">' + ICON.search + '<span>Search foods</span></button></div>' +
      '<div id="rdWays" class="rd-ways"></div>' +
      '<div class="rd-row-head"><h2 class="rd-h2">Meal ideas</h2><button class="rd-link" onclick="nutritionAsk()">I\'m hungry ›</button></div>' +
      (id ? '<section class="rd-card rd-idea"><div><small class="rd-eyebrow">' + E(id.slot) + ' idea</small><h3>' + E(id.name) + '</h3>' +
        '<p>' + fmt(id.k) + ' kcal · ' + fmt(id.p) + ' g protein</p><button class="rd-link" onclick="redesign596.recipe(' + id.i + ')">View recipe ›</button></div>' +
        (id.photo ? '<img src="' + E(id.photo) + '" alt="" loading="lazy">' : '') + '</section>'
        : '<section class="rd-card"><p>No planned meal right now.</p><button class="rd-link" onclick="nutritionAsk(autoMeal(),true)">Quick meal ideas ›</button></section>') +
      '<section class="rd-card rd-log"><h2 class="rd-h2">Logged today</h2>' + safe(function () { return foodRows(day()); }, '') + '</section>' +
      '<section class="rd-card rd-water"><span class="rd-ico">' + ICON.water + '</span><div><b>Water</b><small>' + fmt(w) + ' ml of ' + fmt(wg) + ' ml</small></div>' +
      '<button class="rd-mini" aria-label="Remove 250 ml" onclick="waterChange(-250)">−</button><button class="rd-mini rd-plus" onclick="waterChange(250)">+250 ml</button></section>' +
      '<div class="rd-more"><h2 class="rd-h2">More</h2><div class="rd-more-list">' +
      '<button onclick="tab=\'Planner\';render()"><span>Meal planner<small>Plan the week and swap meals</small></span>›</button>' +
      '<button onclick="nutritionAsk(autoMeal(),true)"><span>Quick meal ideas<small>Something that fits what\u2019s left today</small></span>›</button>' +
      '</div></div>';
    var box = document.createElement('div'); box.className = 'rd rd-food'; box.innerHTML = h;
    // Keep the old page in the document (other parts of the app look for it) but out of sight;
    // the parts the mockup has no place for move into More, unchanged.
    var old = document.createElement('div'); old.className = 'rd-old'; old.setAttribute('aria-hidden', 'true');
    while (app.firstChild) old.appendChild(app.firstChild);
    app.appendChild(box); app.appendChild(old);
    adoptFood();
    // Some of these are built a moment after the page by other parts of the app: pick them up then too.
    setTimeout(adoptFood, 60); setTimeout(adoptFood, 400);
  }
  function adoptFood() {
    var box = document.querySelector('#app > .rd-food'), old = document.querySelector('#app > .rd-old');
    if (!box || !old) return;
    var list = box.querySelector('.rd-more-list'), ways = box.querySelector('#rdWays');
    ['details.sync563', 'details.daily-disclosure'].forEach(function (sel) {
      var d = old.querySelector(sel); if (!d) return;
      d.classList.add('rd-more-details'); list.appendChild(d);
    });
    // Nutrition details (calories, protein, carbs and fat against target): already folded, or the raw section
    if (!list.querySelector('.rd-nd')) {
      var nd = old.querySelector('details.visual-disclosure') || (function () {
        var sec = [].find.call(old.querySelectorAll('.nutrition-hub > section'), function (x) { return x.querySelector(':scope > .metric'); });
        if (!sec) return null;
        var d = document.createElement('details'), su = document.createElement('summary'); d.appendChild(su); d.appendChild(sec); return d;
      })();
      if (nd) { nd.classList.add('rd-more-details', 'rd-nd'); var su0 = nd.querySelector('summary'); if (su0) su0.textContent = 'Nutrition details'; list.insertBefore(nd, list.children[2] || null); }
    }
    var m = old.querySelector('details.visual-food-methods'); if (m && !ways.firstChild) { m.classList.add('rd-ways-details'); ways.appendChild(m); }
    // keep the order: planner, quick ideas, nutrition details, then the rest
  }

  /* Diary, Saved and Settings keep their own content under the same header and tabs */
  function foodSub(app) {
    var tabs = app.querySelector(':scope > .foodtabs'); if (!tabs || app.querySelector(':scope > .rd-sub')) return;
    for (var el = app.firstElementChild; el && el !== tabs; el = el.nextElementSibling) el.classList.add('rd-hide');
    tabs.classList.add('rd-hide');
    var box = document.createElement('div'); box.className = 'rd rd-sub';
    box.innerHTML = head('Food') + seg([['Today', "foodOpen('Today')"], ['Diary', "foodOpen('Diary')"], ['Saved', "foodOpen('Saved')"], ['Settings', "foodOpen('Settings')"]], foodPage);
    app.insertBefore(box, app.firstChild);
  }

  function moreWays() {
    adoptFood();
    var d = document.querySelector('#rdWays details'); if (!d) return;
    d.open = !d.open; if (d.open) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function recipe(i) { tab = 'Planner'; render(); safe(function () { openRecipeDetail(i); }); }

  /* ---------- hook ---------- */
  function apply() {
    var app = document.getElementById('app'); if (!app) return;
    var live = typeof entryMode !== 'undefined' && entryMode === 'live';
    var food = tab === 'Food' && typeof foodPage !== 'undefined' && foodPage === 'Today' && !live;
    var sub = tab === 'Food' && !live && typeof foodPage !== 'undefined' && /^(Diary|Saved|Settings)$/.test(foodPage);
    document.body.classList.toggle('rd-on-food', food || sub);
    if (food && !app.querySelector(':scope > .rd-food')) foodToday(app);
    if (sub) foodSub(app);
  }
  var render0 = render;
  render = function () {
    var out = render0.apply(this, arguments);
    try { apply(); } catch (e) { console.warn('redesign596', e); }
    return out;
  };
  window.redesign596 = { apply: apply, backToToday: backToToday, moreWays: moreWays, recipe: recipe };
  try { apply(); } catch (e) { }
})();
