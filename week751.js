/* 7.51.0 Planner's first page is the week (Design 2, "What's next").
   One day is open: its workout, its four meals as photos, and what can be done with them. The other days are rows with
   the workout and small photos; a tap opens a day where it stands. Days already past sit in a pull-down. The week's
   groceries stay in a bar above the tabs. redesign.js builds the page and calls top(), days() and bar().
   Nothing is decided here: planned() picks the meals, schedule() the workouts, and the buttons call the app's own functions. */
(function () {
  if (window.week751 || typeof planned !== 'function' || typeof plannerPeriod !== 'function') return;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var LEFT = svg('<path d="m15 5-7 7 7 7"/>'), RIGHT = svg('<path d="m9 5 7 7-7 7"/>');
  var ui = { d: '', slot: '', past: false, pastWeek: '' };
  function date(d) { return new Date(d + 'T12:00:00'); }
  var fmt = {}; // making a date formatter is slow, using one isn't
  function say(d, o) { var k = JSON.stringify(o); return (fmt[k] = fmt[k] || new Intl.DateTimeFormat(undefined, o)).format(date(d)); }
  function plus(d, n) { var x = date(d); x.setDate(x.getDate() + n); return dateKey(x); }
  function week(d) { return safe(function () { return plannerPeriod(d, 'Week'); }, []); }
  function longDay(d) { return d === today() ? 'Today' : say(d, { weekday: 'long' }); }
  function shortDay(d) { return d === today() ? 'Today' : say(d, { weekday: 'short' }) + ' ' + date(d).getDate(); }

  /* ---------- a day's workout and meals ---------- */
  function work(d) {
    var i = (date(d).getDay() + 6) % 7, w = safe(function () { return traindays735.typeOn(d); }, '') || safe(function () { return schedule()[i]; }, 'rest') || 'rest';
    var cm = window.coachMoves760, mx = w === 'rest' ? null : safe(function () { return fitfix579.mix(d, w); }, null);
    var name = w === 'rest' ? 'Rest day' : (w === 'mobility' && cm && safe(function () { return cm.runTitle(d) || cm.easyTitle(d); }, '')) || mx && mx.title || safe(function () { return names[w]; }, '') || w;
    var at = w === 'rest' ? '' : safe(function () { return rhythm().commit[d] || (window.myday5925 ? myday5925.on(d) : rhythm()).work; }, '') || '';
    return { w: w, rest: w === 'rest', lift: w !== 'rest' && w !== 'mobility', name: name, time: at, at: at ? safe(function () { return fmt58(at); }, at) : '', did: d > today() ? null : safe(function () { return redesign596.did(d); }, null) };
  }
  function meal(d, slot) {
    var x = safe(function () { return planned(d, slot); }, null); if (!x || !x.r) return null;
    var eaten = safe(function () { return (S.meals[d] || []).some(function (m) { return m && m.planSlot === d + '|' + slot; }); }, false), skipped = !eaten && safe(function () { return slotStatus(d, slot); }, '') === 'skipped';
    return { d: d, slot: slot, i: x.i, r: x.r, name: x.r[1], eaten: eaten, skipped: skipped, photo: safe(function () { return visualMealPhoto(x.r[1], slot); }, '') || '' };
  }
  function meals(d) { return mealTypes.map(function (s) { return meal(d, s); }).filter(Boolean); }
  /* The meal shown under the photos: the one tapped, else today's next meal, else the first */
  function chosen(d, list) {
    var has = function (s) { return list.filter(function (m) { return m.slot === s; })[0]; };
    if (ui.d === d && has(ui.slot)) return has(ui.slot);
    var next = d === today() ? has(safe(function () { return redesign596.nextSlot(); }, '')) : null;
    return next || list.filter(function (m) { return !m.eaten && !m.skipped; })[0] || list[list.length - 1] || null;
  }

  /* ---------- the page ---------- */
  function title(wk) {
    var now = week(today())[0];
    return wk[0] === now ? 'Your week' : wk[0] === plus(now, 7) ? 'Next week' : wk[0] === plus(now, -7) ? 'Last week' : 'Your week';
  }
  function range(wk) {
    var a = wk[0], b = wk[6], m = { month: 'short' };
    return say(a, m) + ' ' + date(a).getDate() + '\u2013' + (say(a, m) === say(b, m) ? '' : say(b, m) + ' ') + date(b).getDate();
  }
  function top(d, seg, month) {
    var wk = week(d), r = range(wk);
    return '<div class="rd-head wk-head"><h1>' + E(title(wk)) + '</h1><div class="wk-when"><button type="button" class="wk-arrow" aria-label="Week before" onclick="week751.go(-1)">' + LEFT + '</button>' +
      '<button type="button" class="rd-range" aria-label="' + E(r) + ', month calendar" aria-expanded="' + !!month + '" onclick="redesign596.plMonth()"><b>' + E(r) + '</b></button>' +
      '<button type="button" class="wk-arrow" aria-label="Week after" onclick="week751.go(1)">' + RIGHT + '</button></div></div>' + seg + '<div class="rd-card wk-month" id="rdMonth"' + (month ? '' : ' hidden') + '></div>' +
      (wk.indexOf(today()) < 0 ? '<button type="button" class="rd-link wk-now" onclick="week751.go(0)">Back to this week</button>' : '');
  }
  /* The title and the dates share a line: with a long date ("Dec 28–Jan 3") or wide lettering the title gets a little smaller. */
  var fits = {}; // 7.56.0 a size once found is used again, for the same words on the same screen: measuring made the page lay out 7 times
  function fit(box) {
    var go1 = function () {
      var h = box.querySelector('.wk-head h1'), w = box.querySelector('.wk-when'); if (!h || !w) return;
      var id = [h.textContent, w.textContent, innerWidth, document.documentElement.dataset.look || '', document.documentElement.style.fontSize, document.fonts ? document.fonts.status : ''].join('|'); if (id in fits) { h.style.fontSize = fits[id]; return; }
      h.style.fontSize = '';
      var z = parseFloat(getComputedStyle(h).fontSize); for (var n = z; n > z * .66 && (w.offsetTop > h.offsetTop + h.offsetHeight / 2 || h.offsetHeight > n * 1.5); n -= 2) h.style.fontSize = n + 'px';
      if (w.offsetTop > h.offsetTop + h.offsetHeight / 2) h.style.fontSize = '';
      if (!document.fonts || document.fonts.status === 'loaded') fits[id] = h.style.fontSize;
    };
    go1(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () { if (box.isConnected) go1(); });
  }
  function tile(m, on) {
    var st = m.eaten ? 'Eaten' : m.skipped ? 'Skipped' : m.slot;
    return '<button type="button" class="wk-tile' + (on ? ' on' : '') + (m.eaten ? ' eaten' : m.skipped ? ' skipped' : '') + '" data-slot="' + m.slot + '" aria-pressed="' + on + '" aria-label="' + E(m.slot + ': ' + m.name + (m.eaten ? ', eaten' : m.skipped ? ', skipped' : '')) + '" onclick="week751.meal(\'' + m.slot + '\')"><img src="' + E(m.photo) + '" alt=""><span>' + st + '</span></button>';
  }
  function open(d) {
    var w = work(d), list = meals(d), m = chosen(d, list), past = d < today(), did = w.did || {};
    var side = m && !m.eaten ? safe(function () { return window.side5930 ? side5930(m.r, m.slot) : ''; }, '') || '' : '', kcal = m ? safe(function () { return Math.round(totals(recipeItems(m.r, m.slot, true))[0]); }, 0) : 0;
    var was = m ? safe(function () { return swap630.was(d, m.slot); }, '') : '', low = m ? m.slot.toLowerCase() : '';
    var state = did.done ? '<span class="wk-at done">Done</span>' : did.part ? '<span class="wk-at">' + E(did.part) + '</span>' : w.at ? '<span class="wk-at">' + E(w.at) + '</span>' : '';
    return '<section class="rd-card wk-open" data-day="' + d + '" aria-label="' + E(say(d, { weekday: 'long', month: 'long', day: 'numeric' })) + '"><div class="wk-top"><h2>' + E(longDay(d) + ': ' + w.name) + '</h2>' + state + '</div>' +
      (m ? '<div id="rdMeals"><div class="wk-tiles" role="group" aria-label="Meals">' + list.map(function (x) { return tile(x, x === m); }).join('') + '</div>' +
        '<button type="button" class="wk-dish" onclick="openPlanned(' + m.i + ',\'' + m.slot + '\')"><span><small>' + E(m.slot) + (kcal ? ' \u00b7 ' + kcal.toLocaleString() + ' kcal' : '') + '</small><b>' + E(m.name) + '</b>' + (side ? '<small class="wk-side">' + E(side) + '</small>' : '') + '</span><i>Recipe \u203a</i></button>' +
        (was ? '<p class="sw715-undo wk-undo"><span>Swapped from ' + E(was) + '</span><button type="button" class="rd-link" onclick="swap630.undo()">Undo</button></p>' : '') +
        '<div class="wk-links">' + (m.eaten ? '<button type="button" class="rd-link" onclick="toggleSlot(\'' + m.slot + '\',\'completed\')">Undo food log</button>' :
          (d === today() && !m.skipped ? '<button type="button" class="rd-link" onclick="toggleSlot(\'' + m.slot + '\',\'completed\')">Log as eaten</button>' : '') +
          '<button type="button" class="rd-link" onclick="toggleSlot(\'' + m.slot + '\',\'skipped\')">' + (m.skipped ? 'Restore to plan' : 'Skip meal') + '</button>') + '</div></div>' : '<p class="rd-sub">No meals planned for this day.</p>') +
      '<div class="rd-actions wk-do">' + (m && !m.eaten ? '<button type="button" class="rd-secondary rd-swap" onclick="week751.swap(\'' + m.slot + '\')">Swap ' + low + '</button>' : '') +
      (past ? '' : '<button type="button" class="rd-secondary" onclick="week751.workout()">Change workout</button>') + '</div></section>';
  }
  function row(d) {
    var w = work(d), list = meals(d), did = w.did || {};
    return '<button type="button" class="wk-row" data-day="' + d + '" onclick="week751.open(\'' + d + '\')" aria-label="' + E(say(d, { weekday: 'long', month: 'long', day: 'numeric' }) + ': ' + w.name + '. ' + list.map(function (m) { return m.slot + ', ' + m.name; }).join('. ')) + '"><span class="wk-what"><small>' + E(shortDay(d)) + (did.done ? ' \u00b7 <em>Done</em>' : '') + '</small><b>' + E(w.name) + '</b></span>' +
      '<span class="wk-thumbs">' + list.map(function (m) { return '<img src="' + E(m.photo) + '" alt="" loading="lazy" decoding="async"' + (m.skipped ? ' class="skipped"' : '') + '>'; }).join('') + '</span><span class="wk-go">' + RIGHT + '</span></button>';
  }
  /* Today comes first, then the days ahead; days already past are in a pull-down under them. Other weeks run Monday to Sunday. */
  function days(d) {
    var wk = week(d), t = today(), now = wk.indexOf(t) >= 0, ahead = now ? wk.filter(function (k) { return k >= t; }) : wk, gone = now ? wk.filter(function (k) { return k < t; }) : [];
    var one = function (k) { return k === d ? open(k) : row(k); };
    if (ui.pastWeek !== wk[0]) { ui.pastWeek = wk[0]; ui.past = false; }
    var name = function (k) { return say(k, { weekday: 'short' }); };
    return '<div id="rdDays" class="wk-days">' + ahead.map(one).join('') +
      (now && ahead.length < 4 ? '<button type="button" class="wk-row wk-next" onclick="week751.go(1)"><span class="wk-what"><small>' + E(range(week(plus(d, 7)))) + '</small><b>Next week</b></span><span class="wk-go">' + RIGHT + '</span></button>' : '') +
      (gone.length ? '<details class="rd-more wk-past"' + (ui.past || gone.indexOf(d) >= 0 ? ' open' : '') + '><summary onclick="week751.past(!this.parentNode.open)"><span><b>Earlier this week</b><small>' + E(name(gone[0]) + (gone.length > 1 ? (gone.length > 2 ? ' to ' : ' and ') + name(gone[gone.length - 1]) : '')) + '</small></span></summary><div class="wk-days">' + gone.map(one).join('') + '</div></details>' : '') + '</div>';
  }
  function bar(icon, d, cost, bud, money) {
    var wk = week(d), over = bud > 0 && cost > bud + 0.5, when = wk.indexOf(today()) >= 0 ? 'this week' : 'for ' + range(wk);
    return '<div class="wk-gro" role="group" aria-label="Groceries">' + icon + '<span><b>Groceries</b><small>About ' + money(cost) + (over ? ', over your ' + money(bud) : bud > 0 ? ' of ' + money(bud) + ' ' + when : ' ' + when) + '</small></span><button type="button" class="rd-primary" onclick="openPlannerSection517(\'Groceries\')">Open list</button></div>';
  }

  /* ---------- taps ---------- */
  function pick(d) { ui.d = ''; ui.slot = ''; selectPlanDate(d); }
  function go(n) { // to the same place the page opens on: today in this week, Monday in any other
    var w = n ? week(plus(day(), 7 * n)) : week(today()); pick(w.indexOf(today()) >= 0 ? today() : w[0]); scrollTo(0, 0);
  }
  // The day opens where it was tapped: what was open above it closes, so the page moves by that much
  function openDay(d) {
    var y = function () { var e = document.querySelector('#app [data-day="' + d + '"]'); return e ? e.getBoundingClientRect().top : 0; }, a = y(), s0 = scrollY; pick(d);
    var b = y() + scrollY; // from the top of the page
    var card = document.querySelector('#app .wk-open'), g = document.querySelector('#app .wk-gro'), low = (g ? g.getBoundingClientRect().top : innerHeight) - (card ? card.offsetHeight : 330) - 8;
    if (a) scrollTo(0, Math.max(0, b - Math.max(12, Math.min(a, low)))); else scrollTo(0, s0); // all of the day shows, above the bar at the bottom
    safe(function () { document.querySelector('#app .wk-open .wk-tile.on').focus({ preventScroll: true }); });
  }
  function pickMeal(slot) {
    var d = day(), el = document.querySelector('#app .wk-open'); if (!el) return; ui.d = d; ui.slot = slot;
    el.outerHTML = open(d); safe(function () { document.querySelector('#app .wk-open .wk-tile.on').focus({ preventScroll: true }); });
  }
  function swap(slot) { ui.d = day(); ui.slot = slot; safe(function () { return swap630.open(slot, day()); }); }

  /* ---------- Change workout: every way the app has, in one place ---------- */
  function opt(act, name, sub) { return '<button type="button" class="wk-opt" onclick="' + act + '"><span><b>' + E(name) + '</b><small>' + E(sub) + '</small></span>' + RIGHT + '</button>'; }
  function whose(d) { return d === today() ? 'Today\u2019s' : say(d, { weekday: 'long' }) + '\u2019s'; }
  function workout() {
    var d = day(), w = work(d), t = d === today(), did = w.did || {}, busy = safe(function () { return busy522.on && busy522.on(); }, false), mine = safe(function () { return !!S.self543.wk; }, false);
    sheet517('<div class="wk-sheet"><h2>' + E(whose(d) + ' workout') + '</h2><p>' + E(w.name + (w.at ? ' \u00b7 ' + w.at : '')) + '</p>' +
      (t ? opt('closeSheet517();tab=\'Workout\';render();scrollTo(0,0)', w.rest ? 'Open Workout' : 'Open today\u2019s workout', w.rest ? 'Stretch, walk or train anyway' : 'See, swap or start the exercises') : w.rest ? '' : opt('week751.exercises()', 'See the exercises', 'Sets and reps for ' + say(d, { weekday: 'long' }))) +
      (t && w.lift && !busy && !did.done && !did.part && window.shortday728 ? opt('closeSheet517();shortday728.start()', 'Do the 20-minute version', 'A shorter session, just for today') : '') +
      (w.rest ? '' : opt('week751.time()', 'Change the time', (t ? 'Just for today' : 'Just for ' + say(d, { weekday: 'long' })) + ', now ' + w.at)) +
      (window.myday5924 ? opt('week751.myDay()', 'Change your training days', 'Which days you train, and your usual time') : '') +
      (window.monthplan650 ? opt('closeSheet517();monthplan650.open()', mine ? 'Change your own plan' : 'Plan your own workouts', 'Your days, exercises, sets and reps') : '') + '</div>');
  }
  function exercises() { closeSheet517(); openPlannerSection517('Workouts'); safe(function () { document.getElementById('plannerWorkoutDetails').scrollIntoView({ block: 'start' }); scrollBy(0, -12); }); }
  function myDay() { closeSheet517(); myday5924.open(); safe(function () { document.querySelector('#sheet517 .td735-fold').open = true; }); }
  function time() {
    var d = day(), w = work(d);
    sheet517('<div class="wk-sheet"><h2>' + E(whose(d) + ' workout time') + '</h2><p>This changes ' + E(d === today() ? 'today' : say(d, { weekday: 'long', month: 'long', day: 'numeric' })) + ' only.</p><label>Time<input type="time" id="wkTime" value="' + E(w.time) + '"></label>' +
      '<button type="button" class="wide" onclick="week751.saveTime()">Save</button><button type="button" class="wide alt" onclick="week751.workout()">Back</button></div>');
  }
  function saveTime() {
    var v = document.getElementById('wkTime').value, d = day(); if (!validTime58(v)) return;
    var r = rhythm(), y = scrollY, usual = safe(function () { return myday5925.on(d).work; }, r.work); if (v === usual) delete r.commit[d]; else r.commit[d] = v;
    if (save() === false) return; closeSheet517(); render(); scrollTo(0, y);
  }

  window.week751 = { top: top, days: days, bar: bar, go: go, open: openDay, meal: pickMeal, swap: swap, workout: workout, exercises: exercises, myDay: myDay, time: time, saveTime: saveTime, past: function (v) { ui.past = v; }, work: work, range: range, fit: fit };
})();
