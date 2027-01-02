/* 5.96.0 Layout redesign (approved mockups, Dec 19), one tab at a time. This file runs last and
   rebuilds the top of each redesigned tab from the app's own data and actions, so every button
   calls the same function it did before. Anything the mockup leaves out moves into a "More" list
   at the bottom of the tab instead of disappearing.
   Done so far: Food (5.96.0), Workout (5.97.0), Today (5.98.0), Coach (5.99.0), Planner (6.0.0), Profile (6.1.0). */
(function () {
  'use strict';
  if (window.redesign596) return;
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var fmt = function (n) { return Math.round(n).toLocaleString(); };
  var nice = function (d) { return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };
  var ICON = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    hand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19zM13 20h7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>', // 7.28.0
    barcode: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 8v8M11 8v8M13 8v8M16 8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M15 15l5 5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.2 1.8 1 2.8 2 3.2C11 9 11 6 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    lift: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    snow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7M8.5 18h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    plate: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 5v5a2 2 0 0 0 2 2v7M5 5v4M21 5c-1.7 0-2.5 2-2.5 4.5S19.5 12 21 12v7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    run: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="14" cy="4.5" r="2" fill="currentColor"/><path d="M8 21l3-6 3 2 1 4M6 11l3-3 4 1 2 4 3 1M11 15l1-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 8H6"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    water: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l-1.4 15a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 10h10l-.8 9H7.8z" fill="currentColor" opacity=".45"/></svg>'
  };

  /* ---------- shared pieces ---------- */
  // A tab with a banner photo gets its title and date on the photo; the others get a plain title line.
  var BANNER = { Food: 'img/hdr-food.a160a3b72d.webp', Workout: 'img/training-banner.76398bfc7b.webp', Planner: 'img/hdr-planner.5308fb709c.webp', 'Front Desk': 'img/741c7a419d.webp' }; // the last one is Maya at the front desk, as in setup
  function head(title, extra) {
    var img = BANNER[title], side = extra || '<span class="rd-date">' + E(nice(today())) + '</span>';
    if (img) return '<div class="rd-head rd-hero' + (title === 'Planner' ? ' rd-slim' : title === 'Front Desk' ? ' rd-desk' : '') + '" style="background-image:url(\'' + img + '\')"><div><h1>' + E(title) + '</h1>' + side + '</div></div>';
    return '<div class="rd-head"><h1>' + E(title) + '</h1>' + side + '</div>';
  }
  /* 7.17.0 "More" is a pull-down on every tab: closed to start with, and it stays as you left it until the app is reopened. */
  var moreOpen = {};
  function moreTop(k, hint) { return foldTop(k, 'More', hint); }
  // 7.22.0 the Coach tab has named pull-downs beside More; k is the key that remembers whether each is open
  function foldTop(k, title, hint) {
    return '<details class="rd-more" data-more="' + k + '"' + (moreOpen[k] ? ' open' : '') + '><summary onclick="redesign596.moreSet(this.parentNode)"><span><b>' + title + '</b>' + (hint ? '<small>' + hint + '</small>' : '') + '</span></summary>';
  }
  function foldHint(k, text) { var el = document.querySelector('#app [data-more="' + k + '"] > summary small'); if (el && text) el.textContent = text; }
  function moreSet(el) { moreOpen[el.dataset.more] = !el.open; } // at the tap, before it opens or closes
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
  /* 6.9.4 One rule for "next meal", shared by Food and Today: the meal whose window you're in, unless it's
     already logged (then the next one). Before the first meal of the day (overnight) it's breakfast. */
  function nextIdx() {
    var st = rhythm().starts, m = function (x) { return 60 * +x.slice(0, 2) + +x.slice(3, 5); };
    var i = now58() < m(st[0]) ? 0 : current58();
    var logged = safe(function () { var P = { Breakfast: 0, Lunch: 2, Dinner: 4 }; return (S.meals[today()] || []).map(function (x) { var k = String(x.planSlot || '').split('|')[1]; return k in P ? P[k] : x.rhythmSlot; }); }, []);
    // 7.49.0 one snack is planned a day: once it's eaten or skipped it isn't offered again at the next snack time
    while (i < st.length && (logged.indexOf(i) >= 0 || gone(type58(i)))) i++;
    return i < st.length ? i : -1;
  }
  function gone(slot) {
    var k = today() + '|' + slot;
    return safe(function () { return slotStatus(today(), slot) === 'skipped'; }, false) || (S.meals[today()] || []).some(function (m) { return m && m.planSlot === k; });
  }
  function idea() {
    return safe(function () {
      var i = nextIdx(); if (i < 0) return null;
      var slot = type58(i), p = planned(today(), slot); if (!p || !p.r) return null;
      var tt = totals(recipeItems(p.r, slot, true));
      var tm = safe(function () { return fmt58(rhythm().starts[i]); }, '');
      return { slot: slot, i: p.i, name: p.r[1], k: tt[0], p: tt[1], time: tm, photo: safe(function () { return visualMealPhoto(p.r[1], slot); }, null) };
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
      '<div class="rd-addfood"><button class="rd-primary" onclick="foodlog716.open()">+ Add food</button>' +
      '<button class="rd-tile" aria-label="Snap meal" onclick="foodStart(\'camera\')">' + ICON.camera + '<small>Photo</small></button>' +
      '<button class="rd-tile" aria-label="Add food by hand" onclick="foodlog716.hand()">' + ICON.hand + '<small>By hand</small></button></div>' +
      '<div class="rd-row-head"><h2 class="rd-h2">Next meal</h2></div>' +
      (id ? '<section class="rd-card rd-idea"><div><small class="rd-eyebrow">' + E(id.slot) + (id.time ? ' \u00b7 ' + E(id.time) : '') + '</small><h3>' + E(id.name) + '</h3>' +
        '<p>' + fmt(id.k) + ' kcal · ' + fmt(id.p) + ' g protein</p></div>' +
        (id.photo ? '<img src="' + E(id.photo) + '" alt="" loading="lazy">' : '') +
        '<div class="rd-idea-btns fl-3"><button class="rd-primary" onclick="plannedEat(\'' + E(id.slot) + '\')">I ate this</button><button class="rd-secondary" onclick="swap630.open(\'' + E(id.slot) + '\')">Swap</button><button class="rd-secondary" onclick="redesign596.recipe(' + id.i + ')">Recipe</button></div></section>'
        : '<section class="rd-card"><p>No planned meal right now.</p><button class="rd-link" onclick="nutritionAsk(autoMeal(),true)">Quick meal ideas ›</button></section>') +
      '<section class="rd-card rd-log"><h2 class="rd-h2">Logged today</h2>' + safe(function () { return foodRows(day()); }, '') + '</section>' +
      '<section class="rd-card rd-water"><span class="rd-ico">' + ICON.water + '</span><div><b>Water</b><small>' + fmt(w) + ' ml of ' + fmt(wg) + ' ml</small></div>' +
      '<button class="rd-mini" aria-label="Remove 250 ml" onclick="waterChange(-250)">−</button><button class="rd-mini rd-plus" onclick="waterChange(250)">+250 ml</button></section>' +
      moreTop('Food', 'I\u2019m hungry, meal planner, nutrition') + '<div class="rd-more-list">' +
      '<button onclick="nutritionAsk()"><span>I\'m hungry<small>Ideas for right now</small></span>›</button>' +
      '<button onclick="tab=\'Planner\';render()"><span>Meal planner<small>Plan the week and swap meals</small></span>›</button>' +
      '<button onclick="nutritionAsk(autoMeal(),true)"><span>Quick meal ideas<small>Something that fits what\u2019s left today</small></span>›</button>' +
      '</div></details>';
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
    var list = box.querySelector('.rd-more-list');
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
      if (nd) { nd.classList.add('rd-more-details', 'rd-nd'); var su0 = nd.querySelector('summary'); if (su0) su0.textContent = 'Nutrition details'; list.insertBefore(nd, list.children[3] || null); }
    }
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

  function recipe(i) { tab = 'Planner'; render(); safe(function () { openRecipeDetail(i); }); }

  /* ---------- Workout ---------- */
  function clock(hm) { var p = String(hm || '').split(':'), h = +p[0], m = +p[1] || 0; if (!(h >= 0)) return ''; return ((h + 11) % 12 + 1) + ':' + String(m).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function woOld(sel) { return document.querySelector('#app > :not(.rd) ' + sel) || document.querySelector('#app > ' + sel); }
  function woData() {
    var w = safe(function () { return workout(); }, 'rest');
    var mx = safe(function () { return fitfix579.mix(today(), w); }, null);
    var lift = w !== 'rest' && w !== 'mobility';
    var rows = lift ? safe(function () { return exerciseList(w); }, []) : [];
    rows = rows.map(function (r) { return String(r).split('|'); }).filter(function (r) { return r.length >= 3; });
    var tot = safe(function () { return fuller539.minutes(w); }, 0), ex = lift ? safe(function () { return fuller539.extras(w, true); }, 5) : 0;
    var title = mx && mx.title || (lift ? safe(function () { return names[w]; }, w) : w === 'rest' ? 'Rest day' : safe(function () { return names.mobility; }, 'Cardio & mobility'));
    var line = !lift && w === 'mobility' ? safe(function () { return coachMoves760.easyLine(); }, null) : null; // 7.6.3 the coach's words for an easy day
    if (line) title = safe(function () { return coachMoves760.easyTitle(); }, title) || title;
    return { w: w, lift: lift, mx: mx, rows: rows, tot: tot, wm: Math.round(ex / 2), sm: ex - Math.round(ex / 2), lm: Math.max(0, tot - ex), title: title, line: line,
      at: safe(function () { return clock(rhythm().work); }, ''), photo: rows[0] ? safe(function () { return visualMovementPhoto(rows[0][0]); }, null) : null };
  }
  function exRow(r) { return '<div class="rd-ex"><span>' + E(r[0]) + '</span><b>' + E(r[1]) + ' × ' + E(r[2]) + '</b></div>'; }
  function workoutTab(app) {
    var d = woData(), busy = safe(function () { return busy522.on && busy522.on(); }, false);
    var mine = safe(function () { return window.monthplan650 && monthplan650.summary(); }, null);
    var meta = [d.tot ? d.tot + ' min' : '', d.lift ? d.at : ''].filter(Boolean).join(' · ');
    var h = head('Workout') + past() +
      '<section class="rd-card rd-session"><div class="rd-session-top"><div><small class="rd-eyebrow">Today\u2019s session</small>' +
      '<h3>' + E(d.title) + '</h3>' + (meta ? '<p class="rd-meta">' + E(meta) + '</p>' : '') + (d.line ? '<p class="rd-sub rd-easy">' + E(d.line) + '</p>' : '') +
      (d.rows.length ? '<p class="rd-sub">' + d.rows.length + ' exercise' + (d.rows.length === 1 ? '' : 's') + '</p>' : '') + '</div>' +
      (d.photo ? '<img src="' + E(d.photo) + '" alt="' + E(d.rows[0][0]) + '" loading="lazy">' : '') + '</div>' +
      '<div class="rd-actions"><button class="rd-primary" onclick="redesign596.start()">' + (d.lift || d.mx ? 'Start workout' : 'See this week') + '</button>' +
      (d.lift && !busy ? '<button class="rd-secondary" onclick="shortday728.start()">20-min option</button>' : '') + '</div>' + safe(function () { return shortday728.line(d.w); }, '') + '</section>';
    var mn = safe(function () { return mine ? null : c537._t.mixNote(); }, null);
    if (mn) h += '<section class="rd-card rd-mix"><p>' + E(mn.text) + '</p><div class="rd-mix-btns">' +
      (mn.canLift ? '<button class="rd-secondary" onclick="redesign596.allLift()">More strength, less cardio</button>' : '') +
      '<button class="rd-link" onclick="c537.plan()">Goals and weekly mix \u203a</button></div></section>';
    if (d.lift) {
      h += '<h2 class="rd-h2 rd-gap">Session plan</h2>' +
        '<button class="rd-card rd-step" onclick="redesign596.tool(\'warm\')"><span class="rd-step-ico">' + ICON.fire + '</span><b>Warm-up</b><small>' + d.wm + ' min</small>›</button>' +
        '<section class="rd-card rd-strength"><button class="rd-step rd-flat" onclick="redesign596.allEx()"><span class="rd-step-ico">' + ICON.lift + '</span><b>Strength</b><small>' + d.lm + ' min</small>›</button>' +
        '<div class="rd-ex-list">' + d.rows.slice(0, 2).map(exRow).join('') + '</div>' +
        (d.rows.length > 2 ? '<button class="rd-link" onclick="redesign596.allEx()">See all ' + d.rows.length + ' exercises ›</button>' : '') +
        '<div id="rdAllEx"></div></section>' +
        '<button class="rd-card rd-step" onclick="redesign596.tool(\'cool\')"><span class="rd-step-ico">' + ICON.snow + '</span><b>Cool-down</b><small>' + d.sm + ' min</small>›</button>';
    }
    if (mine) h += '<button class="rd-card rd-step rd-month" onclick="monthplan650.open()"><span class="rd-step-ico">' + ICON.list + '</span><b>My month<small>' + E(mine.planned ? 'Your plan, ' + mine.range : 'Plan four weeks of your own workouts') + '</small></b><small>Edit</small>›</button>';
    h += '<button class="rd-card rd-step" onclick="openWorkoutLog()"><span class="rd-step-ico">' + ICON.list + '</span><b>Workout history</b><small></small>›</button>' +
      moreTop('Workout', 'Schedule, cardio, equipment, health check') + '<div class="rd-more-list">' +
      '<button onclick="openWorkoutSchedule()"><span>This week\u2019s schedule<small>Lifting, cardio and stretch days</small></span>›</button>' +
      '<button onclick="entryStart(\'past\')"><span>Log a past workout<small>Add a session you did on another day</small></span>›</button>' +
      (mn ? '' : '<button onclick="redesign596.proxy(\'.wo-link\')"><span>Training goals and weekly mix<small>What your coach plans around</small></span>›</button>') +
      (mine ? '' : '<button onclick="monthplan650.open()"><span>Plan my own workouts<small>Your days, exercises, sets and reps for the month</small></span>›</button>') +
      '<button onclick="c537.cardio()"><span>Cardio ideas<small>Walks, rides, swims and more</small></span>›</button>' +
      '<button onclick="c537.library()"><span>Stretch library<small>Short guided stretches</small></span>›</button>' +
      '<button onclick="redesign596.music()"><span>Music<small>Open your music app for the session</small></span>›</button>' +
      '<button onclick="profileSection598(\'Gym\')"><span>My Gym equipment<small>What you can train with</small></span>›</button>' +
      '<button onclick="fuller539.toggle()"><span>Warm-up and stretch<small>' + (safe(function () { return !(S.fuller539 && S.fuller539.off); }, true) ? 'On: added to each session' : 'Off') + '</small></span>›</button>' +
      '<button onclick="redesign596.proxy(\'#workout-voice button\')"><span>Voice during workouts<small>' + E(safe(function () { return document.querySelector('#workout-voice small').textContent; }, '')) + '</small></span>›</button>' +
      '</div></details>';
    var box = document.createElement('div'); box.className = 'rd rd-workout'; box.innerHTML = h;
    app.insertBefore(box, app.firstChild);
    // Warm-up and stretch lengths come from the warm-up layer once it has run: use its numbers.
    setTimeout(woTimes, 80); setTimeout(woTimes, 500);
  }
  function woTimes() {
    var b = document.querySelector('#app > .rd-workout'); if (!b) return;
    // Cardio and stretch days: the button says what it starts, as the old card did ("Start bike · 25 min")
    var ob = woOld('.wo-today .wo-start.ff579'), pb = b.querySelector('.rd-primary');
    if (ob && pb && ob.textContent.trim() && pb.textContent !== ob.textContent.trim()) pb.textContent = ob.textContent.trim();
    var m = safe(function () { return woOld('.fw539 .m').textContent; }, ''); if (!m) return;
    var g = function (re) { var x = m.match(re); return x ? x[1] + ' min' : null; };
    var st = b.querySelectorAll('.rd-step small');
    var vals = [g(/Warm-up (\d+)/), g(/Lifting (\d+)/), g(/Stretch (\d+)/)];
    [].forEach.call(st, function (el, i) { if (i < 3 && vals[i] && el.textContent !== vals[i]) el.textContent = vals[i]; });
  }
  function start() {
    var d = woData();
    if (!d.lift && !d.mx) return safe(function () { openWorkoutSchedule(); });
    var b = woOld('.wo-today .wo-start.ff579') || woOld('.wo-today .wo-start');
    if (b) return b.click();
    safe(function () { fitfix579.startMix(); });
  }
  function tool(kind) {
    // 6.9.5 the day's own routine (quads & calves day: the quads and calves warm-up and stretch)
    if (window.gymflow695 && window.c537) { var k = safe(function () { return workout(); }, ''); c537.stretch(kind === 'warm' ? gymflow695.warmId(k) : gymflow695.coolId(k)); return; }
    var b = [].find.call(document.querySelectorAll('#app .tools538 button'), function (x) { return (x.getAttribute('onclick') || '').indexOf(kind === 'warm' ? "stretch('warm" : "stretch('cool") >= 0; });
    if (b) b.click(); else safe(function () { c537.stretch(kind === 'warm' ? 'warm_lift' : 'cool_full'); });
  }
  function proxy(sel) { var b = woOld(sel) || document.querySelector('#app ' + sel); if (b) b.click(); }
  function music() { var a = woOld('.mu591-go'); if (a) a.click(); }
  function allEx() {
    var slot = document.getElementById('rdAllEx'); if (!slot) return;
    if (slot.firstChild) { slot.textContent = ''; return; }
    /* by its exercises: the photo class arrives a moment later, and an early tap got the plain list without how-to */
    var first = woOld('details.workout-example'), sec = first && first.closest('section');
    if (sec) {
      var c = sec.cloneNode(true);
      c.classList.remove('wo-closed', 'wo-folded');
      [].forEach.call(c.querySelectorAll('.wo-foldbtn, .fw539, .fwrest539 + small'), function (n) { n.remove(); });
      slot.appendChild(c);
    } else slot.innerHTML = '<div class="rd-ex-list">' + woData().rows.map(exRow).join('') + '</div>';
    slot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---------- Today ---------- */
  function homeStart() {
    var d = woData();
    if (!d.lift && !d.mx) return safe(function () { openWorkoutSchedule(); });
    if (!d.lift) return safe(function () { fitfix579.startMix(); });
    dashboardStart();
  }
  /* 7.47.1 What today's meter counts: sets on a lifting day, minutes on a cardio or easy day, and the week's workouts on a rest day. */
  function dayMeter(d) {
    var t = today(), setsIn = safe(function () { return Object.keys(S.work).filter(function (k) { return k.indexOf(t + '|') === 0; }).reduce(function (n, k) { return n + (+S.work[k].sets || 0); }, 0); }, 0);
    var planned = function (rows) { return rows.reduce(function (n, r) { return n + (+r[1] || 0); }, 0); };
    if (d.lift) return { kind: 'sets', done: setsIn, plan: planned(d.rows) };
    var of = Math.round(+d.tot || (d.mx && +d.mx.min) || 0);
    if ((d.mx || d.w === 'mobility') && of) {
      var cardio = d.mx ? !!d.mx.cardio : false;
      var min = safe(function () { return (S.activity5324.log || []).reduce(function (n, x) { return n + (x.date === t ? +x.minutes || 0 : 0); }, 0); }, 0);
      // an easy day is mostly stretching, so that counts too; finishing the planned stretch finishes the day
      if (!cardio) {
        var st = safe(function () { return (S.train537.stretch || []).filter(function (x) { return x.d === t; }); }, []) || [], mine = safe(function () { return d.mx.plan.st.id || d.mx.plan.flow; }, '');
        min += st.reduce(function (n, x) { return n + (+x.m || 0); }, 0);
        if (mine && st.some(function (x) { return x.id === mine; })) min = Math.max(min, of);
      }
      // the easy moves can also be logged as sets
      if (setsIn) { var all = planned(safe(function () { return exerciseList(d.w).map(function (r) { return String(r).split('|'); }); }, [])); if (all) min = Math.max(min, Math.round(of * Math.min(1, setsIn / all))); }
      return { kind: cardio ? 'cardio' : 'easy', done: Math.round(min), plan: of };
    }
    var w = weekWorkouts(); return { kind: 'rest', done: w.done, plan: w.plan };
  }
  /* 7.51.0 A day's workout, for Planner: done, or how far today's has got. Past cardio and easy days count when anything was logged. */
  function did(k) {
    if (k === today()) { var d = woData(), m = dayMeter(d); if (!d.lift && !d.mx && d.w !== 'mobility') return null; var all = m.done > 0 && (m.done >= m.plan || S.finish749 === k); return { done: all, part: !all && m.done > 0 ? m.done + ' of ' + m.plan + (d.lift ? ' sets' : ' min') : '' }; }
    var w = safe(function () { return traindays735.typeOn(k); }, ''); if (!w || w === 'rest') return null;
    var on = function (f) { return safe(f, false); }, sets = on(function () { return Object.keys(S.work).some(function (x) { return x.indexOf(k + '|') === 0 && (+S.work[x].sets || 0) > 0; }); });
    return { done: sets || (w === 'mobility' && (on(function () { return S.activity5324.log.some(function (x) { return x.date === k && +x.minutes > 0; }); }) || on(function () { return S.train537.stretch.some(function (x) { return x.d === k; }); }))), part: '' };
  }
  function nextSlot() { var i = nextIdx(); return ['Breakfast', 'Snack', 'Lunch', 'Snack', 'Dinner', 'Snack'][i] || ''; }
  /* This week's workouts, Monday to Sunday. Days before someone joined or changed their training days only count if they trained. */
  function weekWorkouts() {
    var week = safe(function () { return plannerPeriod(today(), 'Week'); }, []), sch = safe(function () { return schedule(); }, []), from = safe(function () { return traindays735.since(); }, '') || '';
    var did = function (d) { return safe(function () { return Object.keys(S.work).some(function (k) { return k.indexOf(d + '|') === 0 && (+S.work[k].sets || 0) > 0; }); }, false); };
    var lift = function (d) { var x = sch[(new Date(d + 'T12:00:00').getDay() + 6) % 7]; return !!x && !/^(rest|mobility|cardio|walk|bike|swim|run|stretch)/i.test(x); };
    return { done: week.filter(did).length, plan: week.filter(function (d) { return d < from ? did(d) : lift(d); }).length };
  }
  /* 7.55.1 The one weekly count: Front Desk, Coach and Today all read it, so they can't disagree. */
  function weekTotals() {
    var t = today(), w = weekWorkouts();
    w.food = safe(function () { return plannerPeriod(t, 'Week').filter(function (d) { return d <= t && (S.meals[d] || []).length > 0; }).length; }, 0);
    return w;
  }
  /* 7.49.0 What's next. The top of Today is the one thing to do now: the meal or the workout that is due, with its own
     buttons. Under it: today's numbers, then the rest of the day in order, then More. Adding food, water or activity
     stays in a bar at the bottom of the screen.
     An item: { kind: meal | work | rest, at: 'HH:MM', v: minutes on the person's own clock, done, name ... }.
     The workout is always drawn once: in .rd-today-wo at the top (on the look's photo), or in .wn-wo in the list. The rest-day,
     health and lighter-day layers add their notes and buttons to whichever is there. */
  function dayItems(d) {
    var t = today(), r = safe(function () { return rhythm(); }, null), out = []; if (!r) return out;
    var log = (S.meals[t] || []), nx = nextIdx(), now = now58(), st = r.starts;
    var own = function (slot) { return log.filter(function (m) { return m && m.planSlot === t + '|' + slot; })[0]; };
    var add = function (i, slot) {
      var x = safe(function () { return planned(t, slot); }, null); if (!x || !x.r) return;
      var mine = own(slot), other = !mine && log.some(function (m) { return m && m.rhythmSlot === i && !/\|(Breakfast|Lunch|Dinner|Snack)$/.test(m.planSlot || ''); });
      var skip = !mine && safe(function () { return slotStatus(t, slot) === 'skipped'; }, false);
      var tt = safe(function () { return totals(mine && mine.items && mine.items.length ? mine.items : recipeItems(x.r, slot, true)); }, [0, 0]);
      out.push({ kind: 'meal', slot: slot, i: i, x: x, at: st[i], v: minute58(st[i]), done: !!(mine || other || skip), how: mine ? 'logged' : skip ? 'skipped' : 'other', name: x.r[1], k: Math.round(tt[0]), p: Math.round(tt[1]),
        side: safe(function () { return typeof side5930 === 'function' ? side5930(x.r, slot) : ''; }, '') || '', photo: safe(function () { return visualMealPhoto(x.r[1], slot); }, null) });
    };
    add(0, 'Breakfast'); add(2, 'Lunch'); add(4, 'Dinner');
    // the day's one snack: when it was eaten, else the snack time we're in, else the next one
    var sn = own('Snack'), si = sn && [1, 3, 5].indexOf(sn.rhythmSlot) >= 0 ? sn.rhythmSlot : nx % 2 === 1 ? nx : [1, 3, 5].filter(function (i) { return minute58(st[i]) > now; })[0] || 5;
    add(si, 'Snack');
    var at = safe(function () { return r.commit[t]; }, '') || r.work, m = dayMeter(d);
    if (d.lift || d.mx) out.push({ kind: 'work', at: at, v: minute58(at), name: d.title, m: m, part: m.done > 0 && m.done < m.plan, done: m.done > 0 && (m.done >= m.plan || S.finish749 === t) });
    else out.push({ kind: 'rest', at: '', v: 1e4, name: d.title });
    return out.sort(function (a, b) { return a.v - b.v; });
  }
  /* The one thing to do now. The meal is the one Food calls "Next meal". The workout takes over an hour before its time, and
     gives way again two and a half hours after it, or just before the next meal; its buttons stay in the list all day. */
  function nextItem(items) {
    var now = now58(), i = nextIdx(), m = items.filter(function (x) { return x.kind === 'meal' && !x.done && x.i === i; })[0] || null;
    var w = items.filter(function (x) { return x.kind === 'work' && !x.done; })[0] || null;
    if (!w) return m;
    if (w.v > now) return !m || (m.v > now ? w.v <= m.v : w.v - now <= 60) ? w : m;
    var until = w.v + 150; if (m && m.v > w.v) until = Math.max(w.v + 60, Math.min(until, m.v - 15));
    return now < until ? w : m;
  }
  function when(at) { return at ? clock(at) : ''; }
  function topLine(h1, at) { return '<span class="rd-date">' + E(nice(today()) + (at ? ' \u00b7 planned for ' + when(at) : '')) + '</span><h1>' + E(h1) + '</h1>'; }
  function woButtons(d, it, busy, more) {
    return '<div class="rd-actions"><button class="rd-primary" onclick="redesign596.homeStart()">' + (d.lift ? it.part ? 'Carry on' : 'Start workout' : d.mx ? 'Start' : 'See this week') + '</button>' +
      (d.lift && !busy ? '<button class="rd-secondary" onclick="shortday728.start()">20-min option</button>' : '') + (more ? '<button class="rd-secondary" onclick="redesign596.workMore()">More</button>' : '') + '</div>';
  }
  function woSub(d, it) {
    if (it.part) return it.m.done + ' of ' + it.m.plan + (d.lift ? ' sets done' : ' min done');
    return [d.tot ? d.tot + ' min' : '', d.rows.length ? d.rows.length + ' exercise' + (d.rows.length === 1 ? '' : 's') : ''].filter(Boolean).join(' \u00b7 ');
  }
  function topOf(it, d, busy, open) {
    if (it && it.kind === 'work') return '<div class="rd-today-wo wn-big wn-work"><div class="rd-today-in"><div class="rd-head wn-head">' + topLine((it.part ? 'Finish: ' : 'Next: ') + it.name, it.part ? '' : it.at) + '</div>' +
      '<p class="rd-meta">' + E(woSub(d, it) + (d.lift && !it.part ? ' \u00b7 ' + it.m.plan + ' sets' : '')) + '</p>' + (d.line ? '<p class="rd-sub rd-easy">' + E(d.line) + '</p>' : '') + woButtons(d, it, busy, true) + '</div></div>';
    if (it) return '<div class="rd-head wn-head wn-big wn-band">' + topLine('Next: ' + (it.slot === 'Snack' ? 'your snack' : it.slot.toLowerCase()), it.at) + '</div>' +
      '<div class="rd-next">' + (it.photo ? '<img src="' + E(it.photo) + '" alt="">' : '') + '<div class="wn-tx"><h3>' + E(it.name) + '</h3><p class="rd-sub">' + E(fmt(it.k) + ' kcal \u00b7 ' + it.p + '\u00a0g\u00a0protein') + '</p>' + (it.side ? '<p class="rd-sub wn-side">' + E(it.side) + '</p>' : '') +
      '<div class="rd-next-btns"><button onclick="plannedEat(\'' + it.slot + '\')">I ate this</button><button class="alt" onclick="swap630.open(\'' + it.slot + '\')">Swap</button><button class="alt" onclick="redesign596.meal(\'' + it.slot + '\',1)">More</button></div></div></div>';
    return '<div class="rd-head wn-head wn-big wn-band">' + topLine(open ? 'Meals done for today' : 'All done for today') + '</div><div class="wn-end"><p>' + (open ? 'Your workout isn\u2019t logged yet. It\u2019s just below if you did it or still have time.' : 'That\u2019s everything planned for today.') + '</p>' + (tomorrow() ? '<p class="rd-sub">' + E(tomorrow()) + '</p>' : '') + '<button class="rd-secondary" onclick="redesign596.seeTomorrow()">See tomorrow</button></div>';
  }
  function nextDay() { return safe(function () { return addDays518(today(), 1); }, ''); }
  function tomorrow() {
    return safe(function () {
      var k = nextDay(), w = schedule()[(new Date(k + 'T12:00:00').getDay() + 6) % 7], x = w === 'rest' ? null : fitfix579.mix(k, w);
      return 'Tomorrow: ' + (w === 'rest' ? 'a rest day.' : (x && x.title || names[w] || w) + (w === 'mobility' && !x ? '' : ' at ' + clock(rhythm().commit[k] || rhythm().work)) + '.');
    }, '');
  }
  function tomorrowName() { return safe(function () { var k = nextDay(), w = schedule()[(new Date(k + 'T12:00:00').getDay() + 6) % 7], x = w === 'rest' ? null : fitfix579.mix(k, w); return w === 'rest' ? '' : (x && x.title) || names[w] || ''; }, ''); }
  function seeTomorrow() { var k = nextDay(); tab = 'Planner'; render(); safe(function () { selectPlanDate(k); }); window.scrollTo(0, 0); }
  function row(it) {
    var mark = '<span class="wn-t">' + E(it.kind === 'rest' ? 'All day' : when(it.at)) + '</span><i class="wn-dot' + (it.done ? ' on' : '') + '"></i>';
    var note = it.done ? { logged: 'Logged', skipped: 'Skipped', other: 'You logged something else' }[it.how] : fmt(it.k) + ' kcal' + (it.v < now58() && it.i < nextIdxNow() ? ' \u00b7 not logged' : '');
    return '<button class="wn-row' + (it.done ? ' wn-done' : '') + '" onclick="redesign596.meal(\'' + it.slot + '\')">' + mark + '<span class="wn-b"><b>' + E(it.name) + '</b><small>' + E(it.slot + ' \u00b7 ' + note) + (it.side && !it.done ? '<br>' + E(it.side) : '') + '</small></span><span class="wn-go" aria-hidden="true">\u203a</span></button>';
  }
  /* 7.58.0 The other half of the day, one line under what's next: today's training while a meal is on top, the next meal while the
     workout is. The training is drawn once on the page, here or at the top, never in the list; 20 minutes, the exercises and the
     schedule are behind a tap on it. */
  function other(items, top) {
    if (top && top.kind === 'work') return items.filter(function (x) { return x.kind === 'meal' && !early(x); })[0] || null;
    return items.filter(function (x) { return x.kind !== 'meal'; })[0] || null;
  }
  function pairOf(it, d) {
    if (!it) return '';
    var txt = function (small, b, more) { var at = small.split(' \u00b7 '); return '<small>' + (at[1] ? '<em>' + E(at[0]) + ' \u00b7 </em>' + E(at[1]) : E(small)) + '</small><b>' + E(b) + (more ? ' <span>\u00b7 ' + E(more) + '</span>' : '') + '</b>'; };
    if (it.kind === 'meal') return '<button class="td-pair td-meal" onclick="redesign596.meal(\'' + it.slot + '\')"><span class="td-ico">' + (it.photo ? '<img src="' + E(it.photo) + '" alt="">' : ICON.plate) + '</span><span class="td-open">' + txt('Next meal \u00b7 ' + when(it.at), it.name) + '</span><span class="wn-go" aria-hidden="true">\u203a</span></button>';
    var rest = it.kind === 'rest', late = !rest && !it.done && it.v + 150 < now58();
    var tell = it.done ? txt('Today\u2019s training \u00b7 done', it.name, d.lift ? it.m.done + ' of ' + it.m.plan + ' sets' : it.m.done + ' min') :
      rest ? txt('Today\u2019s training', it.name) : txt('Today\u2019s training \u00b7 ' + (it.part ? 'started' : late ? 'not done yet' : when(it.at)), it.name, it.part ? it.m.done + ' of ' + it.m.plan + (d.lift ? ' sets' : ' min') : d.tot ? d.tot + ' min' : '');
    return '<div class="wn-wo td-pair' + (it.done ? ' wn-done' : '') + '"><div class="rd-today-in"><span class="td-ico" aria-hidden="true">' + (it.done ? ICON.check : rest ? ICON.moon : ICON.lift) + '</span><button class="td-open" onclick="redesign596.workMore()">' + tell + '</button>' +
      '<div class="rd-actions">' + (it.done ? '<button class="rd-secondary" onclick="tab=\'Workout\';render();scrollTo(0,0)">See</button>' : rest ? '' : '<button class="rd-primary" aria-label="' + (d.lift ? it.part ? 'Carry on' : 'Start workout' : 'Start') + '" onclick="redesign596.homeStart()">' + (it.part ? 'Carry on' : 'Start') + '</button>') + '</div>' + (d.line && !it.done ? '<p class="rd-sub rd-easy">' + E(d.line) + '</p>' : '') + '</div></div>';
  }
  function face() { return (safe(function () { return avatarArt(activeCoach(), avatarChoice(coachPrefs(), activeCoach())); }, '').match(/src="([^"]+)"/) || [])[1] || ''; }
  function ctx(items, top, d, w, wg, plain) { return { top: top, work: items.filter(function (x) { return x.kind === 'work'; })[0] || null, items: items, now: now58(), lift: d.lift, tomorrow: tomorrowName(), water: w, waterGoal: wg, plain: plain, clock: function (at) { return clock(at).replace(':00', ''); } }; }
  /* One sentence from the coach. Something that needs an answer (nudge.js) takes its place, so there is never more than one. */
  function coachLine(items, top, d, w, wg) {
    var s = safe(function () { return todayCoach758.line(ctx(items, top, d, w, wg)); }, '');
    if (!s) return '';
    var f = face(), name = safe(function () { return character58()[0].split(' ')[0]; }, 'Coach');
    return '<button class="td-say" onclick="openMainTab(\'Coach\')">' + (f ? '<img src="' + E(f) + '" alt="">' : '') + '<span><b>' + E(name) + ':</b> ' + E(s) + '</span></button>';
  }
  /* This week's workouts and how far along the goal is. On a rest day the meter below already counts the week. */
  function weekLine(kind) {
    var w = weekWorkouts(), g = safe(function () { return goalStatus518().g; }, null), name = g ? safe(function () { return dirInfo518(g.dir)[2]; }, '') : '', n = g && g.startDate ? Math.max(1, Math.floor(dayDiff518(today(), g.startDate) / 7) + 1) : 0, ticks = '';
    for (var i = 0; i < w.plan && w.plan <= 7; i++) ticks += '<u' + (i < w.done ? ' class="on"' : '') + '></u>';
    var left = kind === 'rest' || !w.plan ? '<span>' + E(name || 'Your goal') + '</span>' : '<span><i aria-hidden="true">' + ticks + '</i>' + w.done + ' of ' + w.plan + ' this week</span>';
    return '<button class="td-week" aria-label="' + E((w.plan ? w.done + ' of ' + w.plan + ' workouts this week. ' : '') + (name ? name + '. ' : '') + 'See your goal') + '" onclick="redesign596.goal()">' + left + '<small>' + (g && +g.weeks && n ? 'Week ' + Math.min(n, +g.weeks) + ' of ' + g.weeks : 'Your goal') + ' \u203a</small></button>';
  }
  function goal() { openMainTab('Goals'); window.scrollTo(0, 0); }
  function nextIdxNow() { var i = nextIdx(); return i < 0 ? 9 : i; }
  /* The rest of the day, in order. Meals already logged, and earlier ones that weren't, are one tap away. */
  function early(x) { return x.kind === 'meal' && (x.done || x.i < nextIdxNow()) || x.kind === 'work' && x.done; }
  function rest(items, top, d, busy) {
    var two = other(items, top), all = items.filter(function (x) { return x !== top && x !== two && x.kind === 'meal'; }), old = all.filter(early), ahead = all.filter(function (x) { return !early(x); });
    var done = old.filter(function (x) { return x.done; }).length, left = old.length - done;
    if (!old.length && !ahead.length) return '';
    return '<div class="rd-row-head"><h2 class="rd-h2">' + (ahead.length ? 'Rest of today' : 'Earlier today') + '</h2>' + (old.length ? '<button class="rd-link" id="rdPlanBtn" aria-expanded="' + planOpen + '" onclick="redesign596.fullPlan()">' + (planOpen ? 'Hide earlier' : left ? left + ' not logged \u203a' : done + ' done \u203a') + '</button>' : '') + '</div>' +
      '<div id="rdPlan" class="wn-list">' + (planOpen ? old : []).concat(ahead).map(row).join('') + '</div>';
  }
  function meter(key, val, label, frac, act) {
    return '<button class="rd-ring wn-meter" data-ring="' + key + '" onclick="' + act + '"><b>' + E(val) + '</b><small>' + E(label) + '</small><i><em style="width:' + Math.round(100 * Math.max(0, Math.min(1, frac || 0))) + '%"></em></i></button>';
  }
  function homeTab(app) {
    var d = woData(), busy = safe(function () { return busy522.on && busy522.on(); }, false);
    var tg = safe(function () { return targets(); }, [2000]), eaten = safe(function () { return sum()[0]; }, 0), left = tg[0] - eaten;
    var w = safe(function () { return waterToday(); }, 0), wg = safe(function () { return waterGoal(); }, 2000), moved = dayMeter(d);
    var items = dayItems(d), top = nextItem(items), min = moved.kind === 'cardio' || moved.kind === 'easy';
    var h = '<div id="rdNext" class="wn-next">' + topOf(top, d, busy, items.some(function (x) { return x.kind === 'work' && !x.done; })) + '</div>' +
      '<div id="rdPair">' + pairOf(other(items, top), d) + '</div><div id="rdCoach" class="td-coach">' + coachLine(items, top, d, w, wg) + '</div>' + weekLine(moved.kind) +
      (safe(function () { return themes738.progress({ kind: moved.kind, done: moved.done, plan: moved.plan, left: left, goal: tg[0], eaten: eaten, water: w, waterGoal: wg }); }, '') || '<div class="rd-rings wn-meters">' +
      meter('cal', fmt(Math.abs(left)), left >= 0 ? 'Calories left' : 'Calories over', eaten / Math.max(1, tg[0]), "tab='Food';render()") +
      meter('sets', moved.done + '/' + moved.plan, d.lift ? 'Sets today' : min ? 'Minutes today' : 'Workouts this week', moved.plan ? moved.done / moved.plan : 0, "tab='Workout';render()") +
      meter('water', fmt(w), 'of ' + fmt(wg) + ' ml water', w / Math.max(1, wg), 'waterChange(250)') + '</div>') +
      '<div id="rdRest">' + rest(items, top, d, busy) + '</div>' +
      moreTop('Home', 'Your goal and this week') + '<div class="rd-more-list" id="rdHomeMore"></div></details>' +
      '<div class="rd-quick wn-add" role="group" aria-label="Add to today"><span aria-hidden="true">Add</span>' +
      '<button aria-label="Photo: snap a meal" onclick="dashboardFood(\'camera\')">' + ICON.camera + '<span>Photo</span></button>' +
      '<button aria-label="Food: log what you ate" onclick="dashboardFoodMenu()">' + ICON.plate + '<span>Food</span></button>' +
      '<button aria-label="Water: add 250 ml" onclick="waterChange(250);redesign596.wet()">' + ICON.water + '<span>Water</span></button>' +
      '<button aria-label="Move: log activity" onclick="openActivity5324()">' + ICON.run + '<span>Move</span></button></div>';
    var box = document.createElement('div'); box.className = 'rd rd-home'; box.innerHTML = h;
    app.insertBefore(box, app.firstChild);
    adoptHome(); setTimeout(adoptHome, 60); setTimeout(adoptHome, 400);
  }
  /* Everything about one of today's meals, from the list or from More. */
  function meal(slot, more) {
    var it = dayItems(woData()).filter(function (x) { return x.slot === slot; })[0]; if (!it) return;
    var b = function (act, title, say) { return '<button onclick="closeSheet517();' + act + '"><span>' + title + (say ? '<small>' + say + '</small>' : '') + '</span>\u203a</button>'; };
    sheet517('<div class="wn-sheet"><div class="wn-sh">' + (it.photo ? '<img src="' + E(it.photo) + '" alt="">' : '') + '<div><small>' + E(it.slot + ' \u00b7 ' + when(it.at)) + '</small><h2>' + E(it.name) + '</h2><p>' + E(fmt(it.k) + ' kcal \u00b7 ' + it.p + ' g protein') + '</p></div></div>' +
      (it.done || more ? '' : '<div class="wn-two"><button onclick="closeSheet517();plannedEat(\'' + slot + '\')">I ate this</button><button class="alt" onclick="closeSheet517();swap630.open(\'' + slot + '\')">Swap</button></div>') +
      '<div class="wn-links">' + b('redesign596.recipe(' + it.x.i + ')', 'View recipe', 'Ingredients and steps') +
      (it.how === 'skipped' && it.done ? b('redesign596.unskip(\'' + slot + '\')', 'Put this meal back', 'You skipped it earlier today') : it.done ? b("tab='Food';render();scrollTo(0,0)", 'See it in Food', 'Change it or undo it there') : b('dashboardFoodMenu()', 'I ate something else', 'Type it, say it or take a photo') + b('redesign596.skip(\'' + slot + '\')', 'Skip this meal', 'It comes off today\u2019s list')) + '</div></div>');
  }
  function unskip(slot) { delete (S.mealSlots || {})[today() + '|' + slot]; save(); render(); }
  function skip(slot) {
    var k = today() + '|' + slot; S.mealSlots = S.mealSlots || {}; S.mealSlots[k] = 'skipped'; save(); render();
    note(slot + ' skipped', function () { unskip(slot); });
  }
  function workMore() {
    var d = woData(), b = function (act, title, say) { return '<button onclick="closeSheet517();' + act + '"><span>' + title + '<small>' + say + '</small></span>\u203a</button>'; };
    var it = dayItems(d).filter(function (x) { return x.kind !== 'meal'; })[0] || {}, onTop = !!document.querySelector('#rdNext .wn-work'), quick = d.lift && !onTop && !it.done && !it.part && !safe(function () { return busy522.on && busy522.on(); }, false), swap = !onTop && safe(function () { return restday620.canSwap(); }, false);
    sheet517('<div class="wn-sheet"><h2>' + E(d.title) + '</h2><div class="wn-links">' + (quick ? b('shortday728.start()', '20-min option', 'The moves that matter most, in less time') : '') + (swap ? b('restday620.open()', d.mx || d.w === 'mobility' ? 'Lift instead' : 'Train today instead', 'Make up a workout or pick one') : '') + b("tab='Workout';render();scrollTo(0,0)", d.lift ? 'See the exercises' : 'See the plan', 'Warm-up, main part and cool-down') +
      (d.lift ? b("redesign596.tool('warm')", 'Start with the warm-up', 'A few guided moves') : '') + b('openWorkoutSchedule()', 'This week\u2019s schedule', 'Every day, and what moves where') + b('myday5924.open()', 'Change my days or times', 'When you train, sleep and eat') + '</div></div>');
  }
  function note(msg, undo) { if (window.trust740 && trust740.slim) trust740.slim(msg, undo); }
  function wet() { note(fmt(waterToday()) + ' ml of water today', function () { waterChange(-250); }); }
  if (typeof finishLiveWorkout === 'function') { // a workout they ended is done, even with sets left over
    var finish0 = finishLiveWorkout;
    window.finishLiveWorkout = finishLiveWorkout = function () { if (safe(function () { return dayMeter(woData()).done > 0; }, false)) S.finish749 = today(); var v = finish0.apply(this, arguments); safe(function () { save(); }); return v; };
  }
  function fold(id, label, sub, node) {
    var list = document.getElementById('rdHomeMore'); if (!list || !node || list.querySelector('[data-rd="' + id + '"]')) return;
    var dd = document.createElement('details'); dd.setAttribute('data-rd', id); dd.className = 'rd-more-details';
    var su = document.createElement('summary'); su.innerHTML = '<span>' + E(label) + (sub ? '<small>' + E(sub) + '</small>' : '') + '</span>';
    dd.appendChild(su); dd.appendChild(node); list.appendChild(dd);
  }
  function adoptHome() {
    var box = document.querySelector('#app > .rd-home'); if (!box) return;
    var app = document.getElementById('app'), q = function (sel) { return app.querySelector(':scope > :not(.rd) ' + sel) || app.querySelector(':scope > ' + sel); };
    var under = function (el) { el.classList.add('rd-card', 'rd-shift'); document.getElementById('rdNext').after(el); };
    // Shift or moved-workout note from My day, and the setup reminder for people who skipped it
    var sh = document.getElementById('shift5925'); if (sh && !box.contains(sh)) { under(sh); var wk = box.querySelector('.td-week'); if (wk && sh.classList.contains('plain735')) wk.after(sh); } // only the hours: after the coach and the week, which come first
    [].forEach.call(app.querySelectorAll(':scope > section'), function (sec) { if (/Complete your profile|Resume orientation/.test(sec.textContent) && !box.contains(sec)) under(sec); });
    fold('goal', 'Goal', 'Progress toward your goal', q('.gcard518'));
    fold('balance', 'Cardio, stretch and strength', 'This week\u2019s balance', q('section.c537'));
    fold('week', 'This week', 'Days trained so far', q('.week522'));
    fold('more', 'Schedule, recovery and check-in', 'Coach notes and your daily check-in', (function () { var m = q('details.more522'); if (!m) return null; var dv = document.createElement('div'); while (m.childNodes.length > 1) dv.appendChild(m.childNodes[1]); return dv.childNodes.length ? dv : null; })());
    fold('setup', 'How much coaching do you want?', 'Full coach, Partial or On my own', q('section.ask543'));
  }
  /* Earlier meals: stay open when Today redraws (after "I ate this", for example) until they're closed or the app is reopened. */
  var planOpen = false;
  function fullPlan() {
    planOpen = !planOpen; var at = document.getElementById('rdRest'); if (!at) return;
    var d = woData(), items = dayItems(d); at.innerHTML = rest(items, nextItem(items), d, safe(function () { return busy522.on && busy522.on(); }, false));
    safe(function () { restday620.decorate(); }); safe(function () { nudge714.place(); });
  }

  /* ---------- Coach ---------- */
  var coachOpen = {};
  var STYLES = ['The Beast', 'The Drill Sergeant', 'The Athlete', 'The Scientist', 'The Personal Trainer', 'The Cheerleader', 'The Zen Coach'];
  function oldC(sel) { return document.querySelector('#app > :not(.rd) ' + sel) || document.querySelector('#app > ' + sel); }
  /* what Today's sentence would be about right now, without the greeting */
  function moment() {
    var d = woData(), items = dayItems(d), top = nextItem(items);
    return safe(function () { return todayCoach758.line(ctx(items, top, d, waterToday(), waterGoal(), true)); }, '');
  }
  function coachTab(app) {
    var d = woData();
    // 7.31.2 The old coach card is built a moment later, so the name and photo come from the app itself: no "Talk to Your" first
    var name = String(safe(function () { return character58()[0]; }, '') || safe(function () { return oldC('.hrow538 h2').textContent; }, '') || 'Your coach').trim();
    var first = name.split(' ')[0];
    var photo = safe(function () { return oldC('.hrow538 img').getAttribute('src'); }, '') || (safe(function () { return avatarArt(activeCoach(), avatarChoice(coachPrefs(), activeCoach())); }, '').match(/src="([^"]+)"/) || [])[1] || '';
    var style = STYLES[safe(function () { return activeCoach(); }, 4)] || 'Your coach';
    /* 7.59.0 the briefing is about them: a greeting, what the coach noticed, three facts and what to do today (coachknows.js) */
    var k = safe(function () { return coachKnows759.card(moment()); }, null), wk = d.lift || d.mx ? dayItems(d).filter(function (x) { return x.kind === 'work'; })[0] : null;
    // today's workout is named once: in the call if it's there, else with the facts
    if (k && wk && (k.call + ' ' + k.text).toLowerCase().indexOf(String(wk.name).toLowerCase()) < 0) k.rows = [['Today', wk.name + (wk.done ? ', done' : wk.part ? ', started' : ', ' + clock(wk.at).replace(':00', ''))]].concat(k.rows).slice(0, 3);
    var ci = safe(function () { return checkin693.summary(); }, ''); // 7.61.0 the one check-in, above the message it shapes
    var checkRow = '<section class="rd-card rd-checkin"><div><h3>' + (ci ? 'Today\u2019s check-in' : 'How do you feel?') + '</h3><p class="rd-meta">' + E(ci || 'Sleep, energy, mood and aches') + '</p></div>' +
      '<button class="rd-secondary" onclick="checkin693.open()">' + (ci ? 'Update' : 'Check in') + '</button><div class="rd-cpanel" id="rdCP-checkin" hidden></div></section>';
    var h = head('Coach') +
      '<section class="rd-card rd-coach-hero"><div class="rd-coach-top"><img id="rdCPhoto" alt=""' + (photo ? ' src="' + E(photo) + '"' : ' hidden') + '>' +
      '<div><small class="rd-eyebrow">' + E(style) + '</small><h3 id="rdCName">' + E(name) + '</h3></div></div>' +
      '<div class="rd-actions"><button class="rd-primary" id="rdCTalk" onclick="redesign596.proxy(\'.lu-talk\')">Talk to ' + E(name === 'Your coach' ? 'your coach' : first) + '</button>' +
      '<button class="rd-secondary" onclick="redesign596.cpanel(\'manage\')">Manage coach</button></div>' +
      '<div class="rd-cpanel" id="rdCP-manage" hidden>' + (window.coachLevel630 ? '<button class="rd-secondary rd-coaching" onclick="coachLevel630.sheet()"><span>How much coaching<small>' + E(coachLevel630.label()) + '</small></span><i>\u203a</i></button>' : '') + '</div></section>' +
      (k ? checkRow : '') +
      '<section class="rd-card rd-brief' + (k ? ' ck-brief' : '') + '">' + (k ? '<small class="rd-eyebrow">' + k.when + '</small><h3 class="ck-hi">' + E(k.hello) + '</h3>' + (k.text ? '<p class="ck-say">' + E(k.text) + '</p>' : '') +
        (k.rows.length ? '<div class="ck-rows">' + k.rows.map(function (r) { return '<div><span>' + E(r[0]) + '</span><b>' + E(r[1]) + '</b></div>'; }).join('') + '</div>' : '') + (k.call ? '<p class="ck-say ck-call"><b>' + E(k.head) + '</b>' + E(k.call) + '</p>' : '') : '') +
      '<div class="rd-brief-top">' + (k ? '<button class="rd-link" onclick="redesign596.cpanel(\'brief\')">See today\u2019s plan \u203a</button>' : '') + '<div' + (k ? ' hidden' : '') + '>' + (k ? '' : '<small class="rd-eyebrow">Daily briefing</small>') + '<h3 id="rdBriefWhat"></h3>' +
      (d.lift || d.mx ? '<p class="rd-meta">You\u2019re set for ' + E(d.at) + '.</p>' : '') + '</div>' +
      '<button class="rd-listen" id="rdListen" onclick="redesign596.proxy(\'.lu-listen\')" hidden>' + ICON.speaker + '<span>Listen</span></button></div>' +
      '<small class="rd-listen-status" id="rdListenStatus"></small>' +
      (k ? '' : '<button class="rd-link" onclick="redesign596.cpanel(\'brief\')">See today\u2019s plan ›</button>') +
      '<div class="rd-cpanel" id="rdCP-brief" hidden></div></section>' +
      (k ? '' : checkRow) +
      foldTop('CoachPlan', 'Your plan', 'How ' + E(first) + ' coaches you') + '<div class="rd-card rd-fold" id="rdCoachPlan">' +
      '<button class="rd-tilebtn" onclick="redesign596.cpanel(\'program\')">Program ›</button><div class="rd-cpanel" id="rdCP-program" hidden></div></div></details>' +
      foldTop('CoachWeek', 'This week', 'Weekly review and progress') + '<div class="rd-card rd-fold rd-cweek"><div id="rdWeekBars"></div>' +
      '<button class="rd-link" onclick="redesign596.cpanel(\'review\')">Weekly review ›</button><div class="rd-cpanel" id="rdCP-review" hidden></div>' +
      '<button class="rd-tilebtn" onclick="redesign596.cpanel(\'progress\')">Progress ›</button><div class="rd-cpanel" id="rdCP-progress" hidden></div></div></details>' +
      moreTop('Coach', 'Follow-ups, notes, voice') + '<div class="rd-more-list" id="rdCoachMore"></div></details>';
    var box = document.createElement('div'); box.className = 'rd rd-coach'; box.innerHTML = h;
    app.insertBefore(box, app.firstChild);
    adoptCoach(); setTimeout(adoptCoach, 60); setTimeout(adoptCoach, 400);
  }
  function into(id, node) {
    var slot = document.getElementById('rdCP-' + id); if (!slot || !node || slot.contains(node)) return;
    slot.appendChild(node); if (coachOpen[id]) slot.hidden = false;
  }
  function foldTo(listId, id, label, sub, node) {
    var list = document.getElementById(listId); if (!list || !node || list.querySelector('[data-rd="' + id + '"]')) return;
    var dd = document.createElement('details'); dd.setAttribute('data-rd', id);
    var su = document.createElement('summary'); su.innerHTML = '<span>' + E(label) + (sub ? '<small>' + E(sub) + '</small>' : '') + '</span>';
    dd.appendChild(su); dd.appendChild(node); list.appendChild(dd);
  }
  function adoptCoach() {
    var box = document.querySelector('#app > .rd-coach'); if (!box) return;
    var app = document.getElementById('app'), clean = function (n) { return ((n && n.textContent) || '').replace(/\s+/g, ' ').trim(); };
    var secs = [].slice.call(app.querySelectorAll(':scope > section, :scope > details, :scope > h2'));
    // Briefing headline and Listen
    var brief = oldC('section.lu-today'), what = document.getElementById('rdBriefWhat');
    if (brief && what && !what.textContent) {
      var w = clean(brief.querySelector('.lu-thl b'));
      what.textContent = !w || /Recovery/.test(w) ? 'Recovery day today.' : w + ' today.';
      if (brief.querySelector('.lu-listen')) document.getElementById('rdListen').hidden = false;
    }
    if (brief && !box.contains(brief)) { brief.classList.remove('lu-closed'); into('brief', brief); }
    // This week bars
    var rv = oldC('details.lu-review'), bars = document.getElementById('rdWeekBars');
    if (rv && bars && !bars.firstChild) {
      [].forEach.call(rv.querySelectorAll('.lu-wrow'), function (r, i) {
        var v = clean(r.querySelector('b')), n = v.split('/'), pc = +n[1] ? Math.min(100, Math.round(100 * n[0] / n[1])) : 0;
        bars.insertAdjacentHTML('beforeend', '<div class="rd-wbar"><span>' + E(clean(r.querySelector('span'))) + '</span><b>' + E(v.replace('/', ' / ')) + '</b><i><em style="width:' + pc + '%;background:' + (i ? 'var(--k-7cc8ef,#7cc8ef)' : 'var(--k-a5ef91,#a5ef91)') + '"></em></i></div>');
      });
    }
    if (bars && bars.firstChild) foldHint('CoachWeek', [].map.call(bars.children, function (r) { return clean(r.querySelector('span')) + ' ' + clean(r.querySelector('b')); }).join(' · '));
    if (rv && !box.contains(rv)) { rv.open = true; into('review', rv); }
    // Manage coach: the old head's coach picker
    var hd = oldC('section.head538');
    if (hd && !box.contains(hd)) {
      var nm = clean(hd.querySelector('.hrow538 h2')), im = hd.querySelector('.hrow538 img'), ph = document.getElementById('rdCPhoto');
      if (nm) { document.getElementById('rdCName').innerHTML = E(nm); document.getElementById('rdCTalk').textContent = 'Talk to ' + nm.split(' ')[0]; }
      if (im && ph) { ph.src = im.getAttribute('src'); ph.hidden = false; } hd.classList.add('lu-manage'); into('manage', hd); }
    // Program and Progress folds
    secs.forEach(function (n) {
      if (box.contains(n) || n.tagName !== 'DETAILS' || !n.classList.contains('d538')) return;
      var b = n.dataset.k538 === 'seven' ? 'Accountability notes' : clean(n.querySelector('summary b')); // 7.47.0 by its key: it can still have its first title here, and then went under Progress
      if (b === 'Program' || /^Coaching style/.test(b)) { n.open = true; into('program', n); }
      else if (b === 'Progress' || /^Last seven days/.test(b)) { n.open = true; into('progress', n); }
      else if (/^Accountability/.test(b)) foldTo('rdCoachMore', 'acc', 'Accountability notes', 'What your coach is tracking and why it nudged you', n);
    });
    // Daily check-in, voice and recap
    var fu = document.getElementById('coach-followup');
    if (fu && !box.contains(fu)) {
      // 6.9.3 the Check in button opens the daily check-in; the coach's follow-ups move to More
      foldTo('rdCoachMore', 'followup', 'Coach follow-ups', 'Voice check-ins, meal help and planning your next workout', fu);
    }
    var voice = oldC('details.pl-voice');
    if (voice && !box.contains(voice)) foldTo('rdCoachMore', 'voice', 'Coach voice and Sunday recap', 'Hear your coach and the weekly recap', voice);
    // 7.22.0 it is not always in its place yet, and where it starts is hidden in this layout
    var ab = box.querySelector('#rdCP-manage .acts538 details.visual-disclosure'), early = !ab && box.querySelector('#rdCP-manage .hrow538 details.visual-disclosure'), acts = box.querySelector('#rdCP-manage .acts538');
    if (early && acts) { acts.insertBefore(early, acts.firstChild); ab = early; }
    if (ab && !box.querySelector('[data-rd="about"]')) { var c = ab.cloneNode(true); var kids = document.createElement('div'); while (c.childNodes.length > 1) kids.appendChild(c.childNodes[1]); foldTo('rdCoachMore', 'about', 'About ' + clean(box.querySelector('#rdCTalk')).replace('Talk to ', ''), 'Where they\u2019re from and how they coach', kids); }
    // Listen status mirrors the old one
    var st = brief && brief.querySelector('.lu-listen-status'), mine = document.getElementById('rdListenStatus');
    if (st && mine && !st.__rd) { st.__rd = 1; new MutationObserver(function () { mine.textContent = st.textContent; }).observe(st, { childList: true, characterData: true, subtree: true }); }
  }
  function cpanel(id) {
    var slot = document.getElementById('rdCP-' + id); if (!slot) return;
    if (id === 'progress' && !slot.firstChild) { tab = 'Progress'; render(); window.scrollTo(0, 0); return; }
    coachOpen[id] = slot.hidden; slot.hidden = !slot.hidden;
    if (!slot.hidden && id !== 'manage' && id !== 'brief' && id !== 'review') slot.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ---------- Planner ---------- */
  var plMonth = false;
  function plSeg(cur) {
    return seg([['Week', "openPlannerSection517('Meals')"], ['Workouts', "openPlannerSection517('Workouts')"], ['Groceries', "openPlannerSection517('Groceries')"], ['Recipes', 'redesign596.recipes()']], cur);
  }
  function plGear() { return '<button class="rd-gear" aria-label="Planner settings" onclick="plannerTab=\'Settings517\';render();scrollTo(0,0)">' + ICON.gear + '</button>'; }
  function recipes() { safe(function () { plannerArea = 'Meals'; browsePlannerMeal(activeMeal()); if (window.recipes750) { recipes750.plain(); render(); } }); } // 7.32.0 from Workouts it kept showing the schedule
  function money(n) { return '$' + Math.round(n || 0).toLocaleString(); }
  function plannerTab_(app) {
    var d = safe(function () { return day(); }, today());
    var week = safe(function () { return plannerPeriod(d, 'Week'); }, []);
    var tot = safe(function () { return listTotal517(week, myStore517()); }, { left: 0, used: 0 }), cost = tot.used || tot.left, shop = tot.left, bud = safe(function () { return budgetFor516(week); }, 0);
    var pc = bud > 0 ? Math.min(100, Math.round(100 * cost / bud)) : 0, over = bud > 0 && cost > bud + 0.5;
    var note = over ? safe(function () { var n = weekfit682.note(week[0]); return n ? '<div class="rd-fitnote">' + n + '</div>' : ''; }, '') : '';
    /* 7.51.0 The page is the week: one day open, the others as rows (week751.js). The groceries are a bar at the bottom; the budget folds, and opens by itself when the week is over it. */
    var h = week751.top(d, plSeg('Week'), plMonth) +
      (over ? '<button class="rd-link rd-overline" onclick="redesign596.budget(true)">This week is over your budget \u203a</button>' : '') + week751.days(d) +
      '<details class="rd-card rd-budget wk-bud"' + (over || budOpen ? ' open' : '') + '><summary onclick="redesign596.budget()"><b>Food budget</b><span>' + (bud > 0 ? (over ? 'Over ' : '') + money(bud) + ' a week' : 'Not set yet') + '</span></summary>' +
      '<small class="g744">About ' + money(cost) + (bud > 0 ? ' of your ' + money(bud) : ' \u00b7 no budget set yet') + (over ? ' \u00b7 over' : '') + '</small>' +
      (bud > 0 ? '<i class="rd-bbar"><em style="width:' + pc + '%' + (over ? ';background:var(--k-f0b66e,#f0b66e)' : '') + '"></em></i>' : '') +
      (shop > cost + 5 ? '<small class="rd-shop g744">' + money(shop) + ' at the till on your first shop \u00b7 oil, spices and staples last past this week</small>' : '') +
      (over || budOpen ? budMore(week, cost, bud) : '<div id="budMore"></div>') + note + '</details>' +
      (window.mealstyle620 ? safe(function () { return mealstyle620.card(cost, bud); }, '') : '') +
      moreTop('Planner', 'Days and times, settings, diet') + '<div class="rd-more-list" id="rdPlMore">' +
      (window.myday5924 ? '<button onclick="week751.myDay()"><span>Days and times<small>When you train, eat and sleep</small></span>›</button>' : '') +
      '<button onclick="plannerRange=\'Week\';render();scrollTo(0,0)"><span>Meals by name<small>The whole week or month as a list</small></span>›</button>' +
      '<button onclick="plannerTab=\'Settings517\';render();scrollTo(0,0)"><span>Planner settings<small>Budget, stores, cuisines and meal times</small></span>›</button></div></details>' + week751.bar(ICON.cart, d, cost, bud, money);
    var box = document.createElement('div'); box.className = 'rd rd-planner'; box.innerHTML = h;
    app.insertBefore(box, app.firstChild); safe(function () { week751.fit(box); });
    adoptPlanner(); setTimeout(adoptPlanner, 60); setTimeout(adoptPlanner, 400);
    /* 7.56.0 What is folded away under Food budget (a fair amount to start with) means planning and pricing next week, and the page
       waited for it. It is filled in once the page is on the screen and nobody is touching it, or at once when someone opens it. */
    var more = document.getElementById('budMore');
    budFill = more && function () { if (!more.isConnected) return; more.outerHTML = budMore(week, cost, bud); budFill = null; };
    if (more) { var mine = budFill; (window.instant756 ? instant756.later : setTimeout)(function () { if (budFill === mine) mine(); }, 700); }
  }
  var budFill = null;
  function budMore(week, cost, bud) { return safe(function () { return window.groceries744 ? groceries744.extra(week, cost, bud) : ''; }, ''); }
  function adoptPlanner() {
    var box = document.querySelector('#app > .rd-planner'); if (!box) return;
    var app = document.getElementById('app');
    var cal = app.querySelector(':scope > .dates517 details'), mo = document.getElementById('rdMonth');
    if (cal && mo && !mo.firstChild) { cal.open = true; mo.appendChild(cal); mo.addEventListener('click', function (e) { if (e.target.closest('[onclick^="selectPlanDate"]')) plMonth = false; }, true); }
    var list = document.getElementById('rdPlMore'); if (!list) return;
    var tip = app.querySelector(':scope > p.cr61');
    if (tip && !box.contains(tip)) { var dv = document.createElement('div'); dv.appendChild(tip); foldTo('rdPlMore', 'style', 'How ' + ((tip.querySelector('b') || {}).textContent || 'your coach') + ' plans meals', 'Protein, treat meals and your diet', dv); }
    [].forEach.call(app.querySelectorAll(':scope > details.visual-disclosure'), function (dd) {
      var t = ((dd.querySelector('summary') || {}).textContent || '').trim(); var kids = document.createElement('div');
      while (dd.childNodes.length > 1) kids.appendChild(dd.childNodes[1]);
      dd.classList.add('rd-hide'); if (/^Diet/.test(t)) t = 'Diet & eating style'; // renamed by polish.js, sometimes after this runs
      if (!kids.childNodes.length) return;
      foldTo('rdPlMore', t, t, /Diet/.test(t) ? 'Eating style and ingredients to avoid' : /tip/i.test(t) ? 'A note from your coach on this week' : '', kids);
    });
  }
  function plMonthSet(v) { plMonth = v === undefined ? !plMonth : !!v; var b = document.getElementById('rdMonth'), c = document.querySelector('.rd-range'); if (b) b.hidden = !plMonth; if (c) c.setAttribute('aria-expanded', plMonth); }
  var budOpen = false;
  function budget(show) { var el = document.querySelector('#app .wk-bud'); if (!el) return; if (budFill) budFill(); if (!show) { budOpen = !el.open; return; } el.open = budOpen = true; el.scrollIntoView({ block: 'center' }); }
  function plannerSub(app) {
    if (app.querySelector(':scope > .rd-plsub')) return;
    [].forEach.call(app.querySelectorAll(':scope > h2.lu-banner, :scope > .seg517, :scope > p.cr61'), function (n) { n.classList.add('rd-hide'); });
    var pt = safe(function () { return plannerTab; }, ''), rec = pt === 'Recipes' || pt === 'Saved';
    var cur = rec || (pt === 'Detail' && safe(function () { return returnPlanner === 'Recipes' || returnPlanner === 'Saved'; }, false)) ? 'Recipes' : safe(function () { return plannerSection517(); }, 'Meals');
    if (cur === 'Meals') cur = 'Week'; // 7.51.0 the tab's name; inside the app it is still 'Meals'
    if (rec && window.recipes750) return recipes750.draw(app, plSeg(cur)); // 7.50.0
    var box = document.createElement('div'); box.className = 'rd rd-plsub';
    box.innerHTML = head('Planner', plGear()) + plSeg(cur);
    app.insertBefore(box, app.firstChild);
  }

  /* ---------- Front Desk (7.33.0; the tab is still called 'Profile' inside the app). The person's Profile is its first card. ---------- */
  function profileTab(app) {
    var ph = app.querySelector(':scope > .ph524'); if (!ph || app.querySelector(':scope > .rd-profile')) return;
    var box = document.createElement('div'); box.className = 'rd rd-profile';
    box.innerHTML = head('Front Desk', '<button class="rd-link rd-switch" onclick="profileSection598(\'Profiles\')">Switch or add profile ›</button>');
    app.insertBefore(box, app.firstChild);
    adoptProfile(); setTimeout(adoptProfile, 60); setTimeout(adoptProfile, 400);
  }
  function profileStats() {
    var wo = weekTotals();
    var w = safe(function () { return latestWeight518(); }, 0);
    return [[w ? (Math.round(w * 10) / 10) + ' lb' : '\u2013', 'Latest weight'], [wo.done + ' / ' + wo.plan, 'Workouts'], [wo.food + ' / 7', 'Food logs']];
  }
  /* 7.23.0 One page: the You card, weight and goals, then pull-downs. layout-ui.js marks what each block is part of and
     calls this again whenever something is added, so it must change nothing when all is in place. */
  var PF = [['progress', 'ProfileProgress', 'My progress', 'History, photos, strength, report'], ['plan', 'ProfilePlan', 'My plan', 'Coaching, coach, gym and your day'], ['app', 'ProfileApp', 'App and data', 'Settings, backup and help']];
  function foldProfile() {
    var ph = document.querySelector('#app > .ph524.lu-sorted'); if (!ph) return;
    var wc = ph.querySelector(':scope > .lu-wcard'), clean = function (n) { return ((n && n.textContent) || '').replace(/\s+/g, ' ').trim(); };
    var hint = function (k, v) { var el = ph.querySelector('[data-more="' + k + '"] > summary small'); if (el && v && el.textContent !== v) el.textContent = v; };
    if (!ph.querySelector(':scope > [data-more]')) ph.insertAdjacentHTML('beforeend', PF.map(function (f) { return foldTop(f[1], f[2], f[3]) + '<div class="rd-more-list pf-list" data-pf="' + f[0] + '"></div></details>'; }).join(''));
    var goals = ph.querySelector('.list524 > button[onclick*="\'Goals\'"]');
    if (goals) { var g = document.createElement('div'); g.className = 'rd-more-list pf-list pf-goals'; g.appendChild(goals); wc.after(g); }
    [].slice.call(ph.querySelectorAll(':scope > [data-lu-pane], :scope > .entry560, :scope > .lvrow550')).forEach(function (n) {
      if (n === wc || n.classList.contains('gh538') || n.classList.contains('upd524')) return;
      var level = n.classList.contains('lvrow550'), pane = level ? 'plan' : n.classList.contains('entry560') ? 'progress' : n.dataset.luPane; // these two arrive late, unmarked
      var slot = ph.querySelector('[data-pf="' + pane + '"]'), mode = slot && slot.querySelector('.mode543');
      if (level && mode) mode.after(n); else if (slot) slot.appendChild(n);
    });
    var photo = ph.querySelector('[data-pf="plan"] .list524 > button[onclick*="profilePhotoInput"]');
    if (photo && photo.nextElementSibling) photo.parentNode.appendChild(photo);
    hint('ProfilePlan', [rowName('.mode543'), rowName('.lvrow550'), clean(ph.querySelector('[data-pf="plan"] button[onclick^="openCoachAppearance"] span')).split(' · ')[0]].filter(Boolean).join(' · '));
    hint('ProfileApp', clean(ph.querySelector('[data-pf="app"] button[onclick*="\'Data\'"] span')));
    function rowName(sel) { var d = ph.querySelector(sel + ' button > div'); if (!d) return ''; var c = d.cloneNode(true); [].forEach.call(c.querySelectorAll('span'), function (x) { x.remove(); }); return clean(c).split(': ')[1] || ''; }
  }
  function adoptProfile() {
    var who = document.querySelector('#app .ph524 .who524'); if (!who) return;
    if (!who.querySelector('.rd-eyebrow')) who.insertAdjacentHTML('afterbegin', '<small class="rd-eyebrow">Profile</small>');
    var st = who.querySelector('.lu-pstats');
    if (st && !st.classList.contains('rd-pstats')) {
      st.classList.add('rd-pstats');
      st.innerHTML = profileStats().map(function (x) { return '<div><b>' + E(x[0]) + '</b><span>' + E(x[1]) + '</span></div>'; }).join('');
    }
  }

  /* ---------- hook ---------- */
  function apply() {
    var app = document.getElementById('app'); if (!app) return;
    var live = (tab === 'Home' || tab === 'Workout') && typeof entryMode !== 'undefined' && entryMode === 'live'; // 6.9.0 an unfinished workout no longer keeps other tabs on the old layout
    var food = tab === 'Food' && typeof foodPage !== 'undefined' && foodPage === 'Today' && !live;
    var sub = tab === 'Food' && !live && typeof foodPage !== 'undefined' && /^(Diary|Saved|Settings)$/.test(foodPage);
    document.body.classList.toggle('rd-on-food', !!(food || sub));
    if (food && !app.querySelector(':scope > .rd-food')) foodToday(app);
    if (sub) foodSub(app);
    var su = typeof setup596 === 'function' ? setup596() : { completed: true };
    var home = tab === 'Home' && !live && !(typeof cuePlan519 !== 'undefined' && cuePlan519 != null) && !!su.completed; // 7.32.0 also during Maya's tour
    document.body.classList.toggle('rd-on-home', home);
    if (home && !app.querySelector(':scope > .rd-home')) homeTab(app);
    var co = tab === 'Coach' && !live && !!su.completed;
    document.body.classList.toggle('rd-on-coach', co);
    if (co && !app.querySelector(':scope > .rd-coach')) coachTab(app);
    var pl = tab === 'Planner' && !live && !!su.completed;
    var plDay = pl && !!window.week751 && !!app.querySelector(':scope > .meals517') && !!app.querySelector(':scope > .dates517');
    document.body.classList.toggle('rd-on-planner', plDay);
    if (plDay && !app.querySelector(':scope > .rd-planner')) plannerTab_(app);
    document.body.classList.toggle('rd-on-plsub', pl && !plDay);
    if (pl && !plDay) plannerSub(app);
    var pr = tab === 'Profile' && !live && !!app.querySelector(':scope > .ph524');
    document.body.classList.toggle('rd-on-profile', pr);
    if (pr) profileTab(app);
    /* 6.9.1 Progress page: the same title line as the other pages instead of the old "Logging for" date box */
    var pg = tab === 'Progress' && !live;
    document.body.classList.toggle('rd-on-progress', pg);
    if (pg && !app.querySelector(':scope > .rd-pghead')) {
      var bk = app.querySelector(':scope > .back524'), hd = document.createElement('div');
      hd.className = 'rd rd-pghead'; hd.innerHTML = head('Progress') + past();
      if (bk) bk.after(hd); else app.prepend(hd);
    }
    /* 7.37.0 the past-workout form is a page of its own; this tab used to hide it, so the button seemed to do nothing */
    var log = tab === 'Workout' && typeof entryMode !== 'undefined' && entryMode === 'past';
    if (log && !document.body.classList.contains('rd-on-past')) setTimeout(function () { window.scrollTo(0, 0); }, 0);
    document.body.classList.toggle('rd-on-past', log);
    var wo = tab === 'Workout' && !live && !log;
    document.body.classList.toggle('rd-on-workout', wo);
    if (wo && !app.querySelector(':scope > .rd-workout')) workoutTab(app);
  }
  var render0 = render;
  render = function () {
    var out = render0.apply(this, arguments);
    try { apply(); } catch (e) { console.warn('redesign596', e); }
    return out;
  };
  function adopt() { [adoptFood, woTimes, adoptHome, adoptCoach, adoptPlanner, adoptProfile].forEach(function (f) { safe(f); }); }
  window.redesign596 = {
    work: function () { return dayItems(woData()).filter(function (x) { return x.kind === 'work'; })[0] || null; }, // 7.60.1 today's workout as Today shows it: done, started or still ahead
    adopt: adopt,
    did: did, week: weekTotals, nextSlot: nextSlot, budget: budget, moreSet: moreSet, foldHint: foldHint, foldProfile: foldProfile, allLift: function () { try { c537.set('mix', 'strength'); } catch (e) { } try { closeSheet517(); } catch (e) { } render(); }, apply: apply, backToToday: backToToday, recipe: recipe, start: start, homeStart: homeStart, fullPlan: fullPlan, meal: meal, skip: skip, unskip: unskip, goal: goal, face: face, workMore: workMore, seeTomorrow: seeTomorrow, wet: wet, cpanel: cpanel, recipes: recipes, plMonth: plMonthSet, tool: tool, proxy: proxy, music: music, allEx: allEx };
  if (!window.opening754) try { apply(); } catch (e) { } // 7.57.0 while the app opens, quicker754.js draws once at the end: this drew the whole of Today a first time, for nobody
})();
