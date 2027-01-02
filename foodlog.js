/* 7.16.0 One Add food page (approved mock-up, Dec 23).
   Logging used to be six near-identical pages, each repeating the same six buttons above its own box. Now there is one:
   search or describe food in one box, photo/barcode/drink/by hand beside it, what you've eaten before and saved meals
   below, and one last screen, "Check and log". The app's own controls (text box, scanner, photo tools, review) are moved
   into the new layout, not rewritten, so everything they do still works.
   Steps: add, photo, barcode, label, review, done. */
(function () {
  'use strict';
  if (window.foodlog716 || typeof foodOpen !== 'function') return;
  var $ = function (id) { return document.getElementById(id); };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var n = function (x) { return Math.round(x).toLocaleString('en-CA'); };
  var svg = function (d, w) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="' + (w || 1.9) + '" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var IC = {
    x: svg('<path d="M5 5l14 14M19 5L5 19"/>', 2.2), back: svg('<path d="M15 5l-7 7 7 7"/>', 2.2), down: svg('<path d="M5 9l7 7 7-7"/>', 3),
    plus: svg('<path d="M12 5v14M5 12h14"/>', 2.6), tick: svg('<path d="M5 13l5 5L19 7"/>', 2.6), search: svg('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
    photo: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/>'), barcode: svg('<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 8v8M12 8v8M16 8v8"/>'),
    drink: svg('<path d="M6 8h12l-1.5 13h-9zM5 8h14M12 8l1.5-5H16"/>'), hand: svg('<path d="M5 19l1-4L16 5l3 3L9 18zM13 21h7"/>')
  };
  var TITLE = { add: 'Add food', photo: 'Photo', barcode: 'Barcode', label: 'Nutrition label', review: 'Check and log', done: '' };
  var st = { step: 'add', text: '', way: '', list: 'usual', when: false, fold: false, live: false, more: false, done: null };
  var fromText = new WeakSet(), rowOf = new WeakMap(), rows = [], hits = null, hitsFor = '', busy = {}, editing = false, logging = false, toReview = false;
  var onLog = function () { return tab === 'Food' && foodPage === 'Log'; };

  /* ---------- which meal and day ---------- */
  function slotIdx() { return slot58 != null ? slot58 : day() === today() ? Math.max(0, current58()) : null; }
  function slotName() { var i = slotIdx(); return i == null ? '' : type58(i); }
  function shift(d, k) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + k); return dateKey(x); }
  function dayName(d) { return d === today() ? 'Today' : d === shift(today(), -1) ? 'Yesterday' : new Date(d + 'T12:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }); }
  function whenText() {
    var d = foodEdit ? foodEdit.date : day(); if (foodEdit) return dayName(d);
    return [slotName(), d === today() ? '' : dayName(d)].filter(Boolean).join(' · ') || dayName(d);
  }
  function pickMeal(name) {
    var now = day() === today() ? current58() : 5, i = { Breakfast: 0, Lunch: 2, Dinner: 4 }[name];
    if (i == null) i = now >= 5 ? 5 : now >= 3 ? 3 : 1; // the latest snack time so far
    slot58 = i; redraw();
  }
  function pickDay(d) {
    if (!d || d > today()) return;
    slot58 = slotIdx(); $('date').value = d; redraw();
  }

  /* ---------- foods to pick from ---------- */
  function key(items) { return items.map(function (x) { return x.name; }).sort().join('|'); }
  // "Cheese sandwich, NFS" -> "Cheese sandwich"; "Tortilla, ready-to-bake / fry, corn" -> "corn tortilla". Only for show.
  function plain(s) {
    var a = String(s).replace(/,?\s*\b(?:NFS|NS as to [^,]*)/g, '').split(/,\s*/).filter(function (x, i) { return x && (!i || !/^(ready[- ]to|raw$|cooked$|all types|average|commercial|plain$|regular$)/i.test(x)); });
    if (a.length === 2 && /^[a-z0-9%.]+$/i.test(a[1]) && !/^(boiled|baked|fried|canned|dried|dry|frozen|roasted|grilled|steamed|whole|ground|sliced|sweetened|unsweetened)$/i.test(a[1])) return a[1] + ' ' + a[0].toLowerCase();
    return a.join(', ') || s;
  }
  function title(items) {
    var a = items.map(function (x, i) { var p = plain(x.name); return i && /^[A-Z][a-z]/.test(p) && p !== x.name ? p.toLowerCase() : p; }), s = a.slice(0, 3).join(', ') + (a.length > 3 ? ' and ' + (a.length - 3) + ' more' : '');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  // A planned meal is stored as its ingredients; show the recipe's name when the plan for that day still matches.
  function planName(d, m) {
    var slot = String(m.planSlot || '').split('|')[1]; if (!slot) return null;
    return safe(function () { var p = planned(d, slot); return key(recipeItems(p.r, slot, true)) === key(m.items) ? p.r[1] : null; }, null);
  }
  function eaten() {
    var by = {}, from = shift(today(), -90), slot = slotName();
    Object.keys(S.meals || {}).filter(function (d) { return d >= from && d <= today(); }).sort().forEach(function (d) {
      (S.meals[d] || []).forEach(function (m) {
        if (m.drink5326 || !(m.items || []).length || !m.items.every(validItem)) return;
        var k = key(m.items), r = by[k] = by[k] || { id: 'e' + k, n: 0, here: 0 };
        r.n++; r.last = d; r.items = m.items; r.meal = m;
        if ((m.rhythmSlot >= 0 ? type58(m.rhythmSlot) : String(m.planSlot || '').split('|')[1]) === slot) r.here = 1;
      });
    });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return (b.n + 2 * b.here) - (a.n + 2 * a.here) || (a.last < b.last ? 1 : -1); });
  }
  function named(r) { if (!r.name) r.name = r.meal && planName(r.last, r.meal) || title(r.items); return r; }
  function saved() {
    return (S.favorites || []).map(function (f, i) { return { id: 's' + i + f.name, name: f.name, items: f.items || [] }; }).filter(function (r) { return r.items.length; });
  }
  function sub(r) {
    if (r.code) return 'Health Canada';
    var t = totals(r.items), one = r.items.length === 1 ? n(r.items[0].g) + ' ' + (r.items[0].unit || 'g') : r.items.length + ' foods';
    return one + ' · ' + n(t[0]) + ' kcal · ' + n(t[1]) + ' g protein';
  }
  function has(id) { return draft.some(function (x) { return rowOf.get(x) === id; }); }
  function toggle(i) {
    var r = rows[i]; if (!r || busy[r.id]) return;
    if (has(r.id)) { draft = draft.filter(function (x) { return rowOf.get(x) !== r.id; }); $('lookupResults').textContent = ''; return drawDraft(); }
    if (st.text) st.find = true;
    if (r.code) {
      var before = draft.slice(); busy[r.id] = 1; list();
      var mark = function () { draft.forEach(function (x) { if (before.indexOf(x) < 0 && !rowOf.has(x)) rowOf.set(x, r.id); }); };
      // Values come first, serving sizes a moment later: tick the row as soon as the food is in.
      var watch = setInterval(function () { if (draft.length > before.length) { clearInterval(watch); mark(); delete busy[r.id]; bar(); list(); } }, 40);
      return Promise.resolve(addCNF(r.code)).catch(function () { }).then(function () { clearInterval(watch); mark(); delete busy[r.id]; bar(); list(); });
    }
    JSON.parse(JSON.stringify(r.items)).forEach(function (x) { rowOf.set(x, r.id); draft.push(x); });
    drawDraft();
  }
  var digits = function () { return /^\d{8,14}$/.test(st.text.trim().replace(/\s/g, '')); };
  function look() {
    var q = st.text.trim();
    if (q.length < 2 || digits()) { hits = null; return list(); }
    if (window.foodmatch755) foodmatch755.load().then(function (ok) { if (st.text.trim() !== q) return; seen = ok ? foodmatch755.peek(q) : 'off'; seenFor = q; next6 = ok ? foodmatch755.starts(q) : []; list(); bar(); clearTimeout(pause); pause = setTimeout(function () { if (st.text.trim() === q && onLog()) { waited = q; if (!known()) list(); } }, 1100); });
    // "2 slices bread" looks for bread
    var words = q.toLowerCase().replace(/^[\d\s./]*(cups?|g|grams?|kg|oz|ounces?|tbsp|tsp|ml|slices?|pieces?|small|medium|large)?\s*(of\s+)?/, '').trim() || q;
    hitsFor = q;
    Promise.resolve(typeof cnfCatalog !== 'undefined' && cnfCatalog || cnfCatalog5920()).then(function (c) {
      cnfCatalog = c; if (hitsFor !== q) return;
      // a word has to start the way it was typed: "ri" is not apricot
      var parts = words.toLowerCase().split(/[^a-z0-9%]+/).filter(Boolean), good = function (x) { var d = ' ' + x.food_description.toLowerCase().replace(/[^a-z0-9%]+/g, ' '); return parts.every(function (w) { return d.indexOf(' ' + w.replace(/s$/, '')) >= 0; }); };
      var found = cnfRank5921(words, c), near = found.filter(good); hits = (near.length ? near : found).slice(0, 20).map(function (x) { return { id: 'c' + x.food_code, code: Number(x.food_code), name: x.food_description }; }); list();
    }).catch(function () { if (hitsFor === q) { hits = 'offline'; list(); } });
  }
  /* ---------- 7.63.0 typed meals: what it comes to, and Log, on the same page ---------- */
  var seen = null, seenFor = '', next6 = [], waited = '', pause = 0, SIZE = [['Smaller', 0.75], ['Usual', 1], ['Bigger', 1.35]];
  function peeked() { var q = st.text.trim(); return st.step === 'add' && q && seenFor === q && seen && seen !== 'off' && seen.length ? seen : null; }
  function known() { var a = st.find ? null : peeked(); return a && // while picking from the lists, the typed words themselves don't count
       a.every(function (x) { return !x.blank; }) ? a : null; }
  function sum(a, k) { return a.reduce(function (t, x) { return t + x[k]; }, 0) * (st.size || 1); }
  function preview(a) {
    var ok = known(), z = st.size || 1, last = a[a.length - 1];
    // still typing: finish the word for them, and don't call half a word unknown
    if (!ok && last.blank && next6.length) return '<div class="fl-sug" role="group" aria-label="Did you mean">' + next6.map(function (x, i) { return '<button onclick="foodlog716.fill(' + i + ')">' + E(x[0]) + '</button>'; }).join('') + '</div>';
    if (!ok && waited !== st.text.trim()) return '<p class="fl-note">Keep typing…</p>';
    var h = '<div class="rd-card fl-list fl-seen">' + a.map(function (x) {
      if (x.blank) return '<div class="fl-row"><span><b>' + E(x.name) + '</b><small class="fl-warn">We don’t have this one yet</small></span></div>';
      var amt = x.n && z === 1 ? x.n + ' pieces' : n(x.g * z) + ' g';
      return '<div class="fl-row"><span><b>' + E(x.name) + '</b><small>' + (x.est ? 'about ' : '') + n(x.k * z) + ' kcal · ' + E(x.src) + '</small>' + (x.say ? '<small class="fl-say">' + E(x.say.replace(/^./, function (c) { return c.toUpperCase(); })) + '</small>' : '') + '</span><button class="fl-g" aria-label="Change the amount of ' + E(x.name) + ', now ' + amt + '" onclick="foodlog716.check()">' + amt + '</button></div>';
    }).join('') + '</div>';
    if (!ok) return h + '<p class="fl-note">Type what’s in it instead, like “rice, chicken and beans”, or use the numbers from a label or menu.</p><div class="fl-2"><button onclick="foodlog716.check()">Enter the numbers</button></div>';
    if (a.some(function (x) { return x.est; })) h += '<p class="fl-note fl-est1"><b>Our estimate.</b> Worked out from a typical recipe, because there’s no official value for this dish.</p>';
    return h + '<div class="fl-3 fl-size" role="group" aria-label="How big was it?">' + SIZE.map(function (s) { return '<button aria-pressed="' + (s[1] === z) + '" class="' + (s[1] === z ? 'on' : '') + '" onclick="foodlog716.size(' + s[1] + ')">' + s[0] + '</button>'; }).join('') + '</div>' +
      '<div class="fl-2"><button onclick="foodlog716.check()">+ Oil or sauce</button><button onclick="foodlog716.another()">Add another food</button></div>';
  }
  // Turns the typed words into foods, at the size chosen, then goes on
  function take(then) {
    var had = draft.slice(), z = st.size || 1, a = known(), want = a ? sum(a, 'k') : -1, job = estimate(); if (!job) return;
    return job.then(function () {
      var got = draft.filter(function (x) { return had.indexOf(x) < 0; }); if (!got.length) return;
      if (z !== 1) got.forEach(function (x) { x.g = Math.round(x.g * z * 10) / 10; }); st.size = 1; drawDraft();
      then(Math.abs(totals(got)[0] - want) <= Math.max(8, want * 0.03));
    });
  }
  function logTyped() { return take(function (same) { if (same && st.step === 'review') next(); }); } // not what they were shown (oil added, a value missing): they check it first
  // A meal eaten before, in one tap
  function logRow(i) {
    var r = rows[i]; if (!r || !r.items || logging || draft.length) return;
    draft = JSON.parse(JSON.stringify(r.items)); st.step = 'review'; next(); if (st.step === 'review') { drawDraft(); paint(); } else if (st.done) st.done.items = null;
  }
  function checkRow(i) { var r = rows[i]; if (!r || !r.items) return; if (!has(r.id)) toggle(i); st.text = ''; go('review'); }
  function list() {
    var box = $('flRows'); if (!box) return;
    var q = st.text.trim().toLowerCase(), h = '', src;
    var row = function (r) {
      var i = rows.push(named(r)) - 1, on = has(r.id);
      if (r.items && !st.multi && !draft.length) return '<div class="fl-row"><button class="fl-rowtext" aria-label="Check ' + E(r.name) + ' first" onclick="foodlog716.checkRow(' + i + ')"><b>' + E(r.name) + '</b><small>' + E(sub(r)) + '</small></button><button class="fl-log" aria-label="Log ' + E(r.name) + '" onclick="foodlog716.logRow(' + i + ')">Log</button></div>';
      return '<div class="fl-row"><span><b>' + E(r.name) + '</b><small>' + (busy[r.id] ? 'Adding…' : E(sub(r))) + '</small></span><button class="fl-add' + (on ? ' on' : '') + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Add ') + E(r.name) + '" onclick="foodlog716.toggle(' + i + ')">' + (on ? IC.tick : IC.plus) + '</button></div>';
    };
    rows = [];
    var card = function (a) { return a.length ? '<div class="rd-card fl-list">' + a.map(row).join('') + '</div>' : ''; };
    if (q) {
      if (digits()) h = '<button class="fl-est" onclick="foodlog716.digits()"><b>Look up this barcode</b><span>' + E(st.text.trim()) + '</span></button>';
      else {
        var sn = peeked(), good = known();
        h = st.find ? '<button class="rd-link" onclick="foodlog716.find()">‹ Back to our match</button>' : sn ? preview(sn) : seenFor === st.text.trim() && q.length > 1 ? '<button class="fl-est" onclick="foodlog716.estimate()"><b>Estimate this as a meal</b><span>“' + E(st.text.trim()) + '”</span></button>' : // the lists couldn't load
           '<p class="fl-note">' + (q.length > 1 ? 'Working it out…' : '') + '</p>';
        var ids = {}, mine = saved().concat(eaten()).map(named).filter(function (r) { var k = key(r.items); if (ids[k] || r.name.toLowerCase().indexOf(q) < 0) return false; return ids[k] = 1; }).slice(0, 3);
        if (mine.length) h += '<h2 class="fl-h">Yours</h2>' + card(mine);
        if (good && !st.find) h += '<button class="rd-link fl-find" onclick="foodlog716.find()">Not right? Search the food lists ›</button>';
        else if (!good && sn && !st.find && (next6.length || waited !== st.text.trim())) h += '';
        else if (hits === 'offline') h += '<p class="fl-note">The Health Canada food list needs internet the first time. You can still log what you typed.</p>';
        else if (hits) h += hits.length ? '<h2 class="fl-h">Health Canada foods</h2>' + card(st.more ? hits : hits.slice(0, 8)) + (!st.more && hits.length > 8 ? '<button class="rd-link" onclick="foodlog716.more()">Show more foods ›</button>' : '') : good ? '<p class="fl-note">Nothing else matches.</p>' : '';
        else if (q.length > 1) h += '<p class="fl-note">Searching Health Canada foods…</p>';
      }
    } else {
      src = st.list === 'saved' ? saved() : eaten();
      h = '<div class="rd-seg">' + [['usual', 'Eaten before'], ['saved', 'Saved meals']].map(function (x) { return '<button aria-pressed="' + (st.list === x[0]) + '" class="' + (st.list === x[0] ? 'on' : '') + '" onclick="foodlog716.show(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>' +
        (src.length ? card(st.more ? src.slice(0, 40) : src.slice(0, 6)) + (!st.more && src.length > 6 ? '<button class="rd-link" onclick="foodlog716.more()">Show more ›</button>' : '') + (src.length > 1 && !draft.length ? '<button class="rd-link" onclick="foodlog716.multi()">' + (st.multi ? 'Log one at a time ›' : 'Pick more than one ›') + '</button>' : '')
          : '<p class="fl-note">' + (st.list === 'saved' ? 'No saved meals yet. After you add foods, tap “Save this meal for next time”.' : 'Foods you log will show here, ready to add again.') + '</p>');
    }
    box.innerHTML = h;
    var b = $('flBrowse'); if (b) b.hidden = !!q;
  }

  /* ---------- the page ---------- */
  function plannedCard() {
    if (day() !== today() || slotName() !== autoMeal()) return '';
    return safe(function () {
      var slot = autoMeal(), p = planned(today(), slot), k = today() + '|' + slot;
      if (!p || !p.r || (S.meals[today()] || []).some(function (m) { return m.planSlot === k; })) return '';
      var t = totals(recipeItems(p.r, slot, true)), ph = safe(function () { return visualMealPhoto(p.r[1], slot); }, null);
      return '<section class="rd-card fl-plan">' + (ph ? '<img src="' + E(ph) + '" alt="">' : '') + '<div><small>Your planned ' + E(slot.toLowerCase()) + '</small><b>' + E(p.r[1]) + '</b><span>' + n(t[0]) + ' kcal · ' + n(t[1]) + ' g protein</span></div>' +
        '<button class="rd-primary" onclick="foodlog716.planned(\'' + E(slot) + '\')">I ate this</button></section>';
    }, '');
  }
  function whenPanel() {
    var cur = slotName(), d = day(), y = shift(today(), -1);
    var chip = function (t, on, act) { return '<button aria-pressed="' + on + '" class="' + (on ? 'on' : '') + '" onclick="' + act + '">' + t + '</button>'; };
    return '<div class="rd-card fl-when" id="flWhen"' + (st.when ? '' : ' hidden') + '><div class="fl-4">' + ['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(function (m) { return chip(m, m === cur, "foodlog716.meal('" + m + "')"); }).join('') + '</div>' +
      '<div class="fl-3">' + chip('Today', d === today(), "foodlog716.day(today())") + chip('Yesterday', d === y, "foodlog716.day('" + y + "')") +
      '<label class="' + (d !== today() && d !== y ? 'on' : '') + '">' + (d !== today() && d !== y ? E(dayName(d)) : 'Other day') + '<input type="date" aria-label="Other day" max="' + today() + '" value="' + E(d) + '" onchange="foodlog716.day(this.value)"></label></div></div>';
  }
  var WAYS = {
    photo: [['Take a photo', "foodlog716.photo('camera')"], ['Choose from gallery', "foodlog716.photo('gallery')"]],
    barcode: [['Scan with camera', 'foodlog716.scan(true)'], ['Type the number', 'foodlog716.scan(false)']],
    hand: [['Enter values from a nutrition label', 'foodlog716.label()'], ['Add your own food', 'foodlog716.own()']]
  };
  function ways() {
    var box = $('flWays'); if (!box) return;
    box.innerHTML = '<div class="fl-4">' + [['photo', 'Photo'], ['hand', 'By hand'], ['drink', 'Drink'], ['barcode', 'Barcode']].map(function (w) {
      return '<button class="fl-way' + (st.way === w[0] ? ' on' : '') + '"' + (WAYS[w[0]] ? ' aria-expanded="' + (st.way === w[0]) + '"' : '') + ' onclick="foodlog716.way(\'' + w[0] + '\')">' + IC[w[0]] + '<span>' + w[1] + '</span></button>';
    }).join('') + '</div>' + (WAYS[st.way] ? '<div class="fl-opts">' + WAYS[st.way].map(function (o) { return '<button onclick="' + o[1] + '">' + o[0] + '</button>'; }).join('') + '</div>' : '');
  }
  function build() {
    var app = $('app'), mt = $('mealtext'), dr = $('draft'); if (!app || !mt || !dr || app.querySelector('.fl716')) return;
    var box = document.createElement('div'); box.className = 'rd fl716';
    box.innerHTML = '<div class="fl-top"><button id="flBack" class="fl-sq"></button><h1 id="flTitle"></h1><button id="flWhenBtn" class="fl-whenbtn" onclick="foodlog716.when()"></button></div><div id="flWhenBox"></div>' +
      '<div id="flAdd"><div class="fl-box">' + IC.search + '<span id="flText"></span><button class="fl-sq fl-mic" aria-label="Speak your meal" onclick="voice()">' + IC.mic + '</button></div><div id="flVoice"></div>' +
      '<div id="flBrowse"><div id="flWays"></div><div id="flPlan"></div></div></div><div id="flPanel"></div><div id="flFound"></div><div id="flRows"></div><div id="flReview"></div><div id="flDone"></div><div id="flStore" hidden></div>' +
      '<div class="fl-bar" id="flBar" hidden><span><b id="flKcal"></b><small id="flSub"></small></span><button class="rd-primary" id="flNext" onclick="foodlog716.next()"></button></div>';
    // Move the app's own controls in; whatever has no place on this page stays in the hidden store.
    var parts = [].slice.call(mt.closest('section').children), textPart = mt.parentNode, found = $('lookupResults'), pm = $('photoMode');
    var photoPart = pm && parts.filter(function (p) { return p.contains(pm); })[0], lookPart = found && parts.filter(function (p) { return p.contains(found); })[0];
    while (app.firstChild) box.querySelector('#flStore').appendChild(app.firstChild);
    app.appendChild(box);
    $('flText').appendChild(mt); if ($('voiceStatus')) $('flVoice').appendChild($('voiceStatus'));
    if (found) $('flFound').appendChild(found);
    if (st.step === 'photo' && photoPart) { photoPart.hidden = false; photoPart.style.display = ''; $('flPanel').appendChild(photoPart); }
    if ((st.step === 'barcode' || st.step === 'label') && lookPart) $('flPanel').appendChild(lookPart);
    $('flReview').appendChild(dr);
    mt.rows = 1; mt.placeholder = 'Search or describe your food'; mt.setAttribute('aria-label', 'Search or describe your food'); mt.setAttribute('enterkeyhint', 'go');
    if (st.step === 'add') mt.value = st.text;
    var t = 0;
    mt.addEventListener('input', function () { if (st.step !== 'add') return; st.text = mt.value; st.more = st.find = false; st.size = 1; grow(); hits = null; hitsFor = ''; if ($('lookupResults')) $('lookupResults').textContent = ''; list(); bar(); clearTimeout(t); t = setTimeout(look, 220); });
    mt.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); digits() ? byDigits() : estimate(); } });
    $('flPanel').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && /Review nutrition/.test(b.textContent)) { toReview = true; setTimeout(function () { toReview = false; }, 8000); } }, true);
    ways(); $('flPlan').innerHTML = plannedCard(); if (window.foodmatch755) setTimeout(foodmatch755.load, 300);
    paint(); tidy(); grow();
    if (st.step === 'add' && st.text) look();
  }
  function grow() { var m = $('mealtext'); if (m && st.step === 'add') { m.style.height = 'auto'; m.style.height = Math.min(140, Math.max(46, m.scrollHeight)) + 'px'; } }
  // Show the current step. Switching steps never redraws the photo or scanner, so results stay put.
  function paint() {
    var box = document.querySelector('.fl716'); if (!box) return;
    var s = st.step, add = s === 'add', back = $('flBack');
    box.dataset.step = s;
    $('flTitle').textContent = foodEdit && s === 'review' ? 'Edit meal' : TITLE[s];
    back.innerHTML = add || (s === 'review' && foodEdit) ? IC.x : IC.back; back.setAttribute('aria-label', add || (s === 'review' && foodEdit) ? 'Close' : 'Back');
    back.onclick = add || (s === 'review' && foodEdit) ? close : function () { go('add'); };
    back.hidden = s === 'done'; $('flAdd').hidden = !add; $('flRows').hidden = !add; $('flPanel').hidden = !/photo|barcode|label/.test(s);
    $('flFound').hidden = !/add|barcode|label/.test(s); $('flReview').hidden = s !== 'review'; $('flDone').hidden = s !== 'done';
    var w = $('flWhenBtn'); w.hidden = s === 'done'; w.disabled = !!foodEdit; w.innerHTML = E(whenText()) + (foodEdit ? '' : IC.down); w.setAttribute('aria-expanded', String(st.when)); w.setAttribute('aria-label', 'Logging for ' + whenText());
    $('flWhenBox').innerHTML = foodEdit || s === 'done' ? '' : whenPanel();
    if (add) list();
    if (s === 'done') done();
    bar();
  }
  function bar() {
    var b = $('flBar'); if (!b) return;
    var t = totals(draft), r = st.step === 'review', a = known();
    if (a) { b.hidden = false; $('flKcal').textContent = (a.some(function (x) { return x.est; }) ? 'about ' : '') + n(t[0] + sum(a, 'k')) + ' kcal'; $('flSub').textContent = (draft.length ? 'with the ' + draft.length + ' already added · ' : '') + n(t[1] + sum(a, 'p')) + ' g protein'; $('flNext').textContent = 'Log ' + (slotName() || 'food').toLowerCase(); return place(); }
    b.hidden = !draft.length || st.step === 'done';
    $('flKcal').textContent = n(t[0]) + ' kcal'; $('flSub').textContent = draft.length + (draft.length === 1 ? ' food · ' : ' foods · ') + n(t[1]) + ' g protein';
    $('flNext').textContent = !r ? 'Next' : foodEdit ? 'Save changes' : 'Log ' + (slotName() || 'food').toLowerCase();
    place();
  }
  // Above the tab bar, or above the keyboard while typing
  function place() {
    var b = $('flBar'), nav = $('nav'), v = window.visualViewport; if (!b) return;
    var keys = v ? Math.round(innerHeight - v.height - v.offsetTop) : 0;
    b.style.bottom = (keys > 120 ? keys : nav && getComputedStyle(nav).position === 'fixed' ? nav.offsetHeight : 0) + 'px';
  }
  if (window.visualViewport) ['resize', 'scroll'].forEach(function (e) { visualViewport.addEventListener(e, function () { if (onLog()) place(); }); });
  // Dress the app's own review: amount steppers, extras as chips, the fine print folded.
  function tidy() {
    var d = $('draft'); if (!d || !d.closest('.fl716') || d.dataset.fl === 'busy') return;
    if (!draft.length) { if (st.step === 'review') { st.step = 'add'; paint(); } else bar(); if (st.step === 'add') list(); return; }
    if (!d.querySelector('.fl-items')) {
      var items = document.createElement('div'); items.className = 'rd-card fl-items';
      var sec = d.querySelector(':scope > section'), i = -1;
      while (d.firstChild && d.firstChild !== sec) {
        var el = d.firstChild; items.appendChild(el);
        if (!el.classList || !el.classList.contains('line')) continue;
        i++;
        var inp = el.querySelector('input[type=number]'), x = el.querySelector('button'), it = draft[i]; if (!inp || !it) continue;
        x.setAttribute('aria-label', 'Remove ' + it.name); inp.setAttribute('aria-label', 'Amount of ' + it.name + ' (' + (it.unit || 'g') + ')');
        var w = document.createElement('span'); w.className = 'fl-qty';
        w.innerHTML = '<button type="button" aria-label="Less ' + E(it.name) + '" onclick="foodlog716.qty(' + i + ',-1)">−</button><span class="fl-amt"></span><button type="button" aria-label="More ' + E(it.name) + '" onclick="foodlog716.qty(' + i + ',1)">+</button>';
        el.insertBefore(w, x); w.children[1].appendChild(inp); w.children[1].insertAdjacentHTML('beforeend', '<i>' + E(it.unit || 'g') + '</i>');
      }
      d.insertBefore(items, d.firstChild);
      items.insertAdjacentHTML('afterend', '<button type="button" class="fl-another" onclick="foodlog716.go(\'add\')">Add another food</button>');
      if (sec) {
        var grid = sec.querySelector('.grid'), own = [].filter.call(sec.querySelectorAll('button'), function (b) { return /Custom ingredient/.test(b.textContent); })[0], lab = [].filter.call(sec.children, function (e) { return /^Additional fat or sauce/.test(e.textContent); })[0];
        if (grid) {
          var ex = document.createElement('div'); ex.className = 'fl-extra'; ex.innerHTML = '<h2>Cooked with anything?</h2><p>Only add oil or sauce that isn’t already counted.</p>';
          grid.className = 'fl-chips'; if (own) grid.appendChild(own); ex.appendChild(grid); if (lab) lab.remove(); d.insertBefore(ex, sec);
        }
        var f = document.createElement('details'); f.className = 'rd-card fl-fold'; f.open = st.fold; f.innerHTML = '<summary>Nutrition details</summary>';
        f.addEventListener('toggle', function () { st.fold = f.open; });
        d.insertBefore(f, sec); f.appendChild(sec);
        var fav = d.querySelector('button[onclick^="favorite("]'); if (fav) { fav.className = 'fl-save'; fav.textContent = 'Save this meal for next time'; d.insertBefore(fav, f); }
        var ok = d.querySelector('button[onclick^="logMeal("]'); if (ok) ok.hidden = true; // the bar below does this
      }
    }
    if (window.foodmatch755) foodmatch755.dress(d); // 7.55.0 how many, and "not right?"
    bar(); if (st.step === 'add') list();
  }
  // One usual portion if the amount is already in portions, otherwise a sensible round step.
  function qty(i, dir) {
    var x = draft[i]; if (!x) return;
    var f = foods.filter(function (y) { return y[0] === x.name; })[0], one = window.foodmatch755 ? foodmatch755.each(x) : 0, p = one >= 11 && Math.abs(x.g / one - Math.round(x.g / one)) < 0.02 ? one : f && f[6] > 0 && Math.abs(x.g / f[6] - Math.round(x.g / f[6])) < 0.01 ? f[6] : x.g <= 30 ? 5 : x.g <= 100 ? 10 : x.g <= 300 ? 25 : 50;
    var g = Math.round((x.g + dir * p) * 10) / 10; if (g <= 0) return;
    x.g = g; drawDraft();
  }
  function done() {
    var d = st.done; if (!d) return;
    var left = targets()[0] - totals((S.meals[today()] || []).flatMap(function (m) { return m.items; }))[0];
    $('flDone').innerHTML = '<svg viewBox="0 0 72 72" aria-hidden="true" fill="none" stroke="var(--k-a5ef91,#a5ef91)" stroke-linecap="round" stroke-linejoin="round"><circle cx="36" cy="36" r="33" stroke-width="4"/><path d="M22 37l10 10 19-21" stroke-width="5"/></svg><h2 role="status">' + E(d.title) + '</h2><p>' + n(d.t[0]) + ' kcal and ' + n(d.t[1]) + ' g protein. ' +
      (d.day === today() ? (left >= 0 ? 'You have ' + n(left) + ' kcal left today.' : 'That’s ' + n(-left) + ' kcal over today’s target.') : 'Added to ' + E(dayName(d.day)) + '.') + '</p><div><button class="rd-secondary" onclick="foodlog716.undo()">Undo</button><button class="rd-primary" onclick="foodlog716.close()">Done</button></div>';
  }

  /* ---------- moving around ---------- */
  function redraw() { var y = scrollY; render(); scrollTo(0, y); }
  function go(step) {
    if (/photo|barcode|label/.test(st.step)) { safe(stopBarcode); if (photoBusy) safe(cancelPhoto); }
    var leave = /photo|barcode|label/.test(st.step) && step === 'add';
    st.step = step; st.when = false;
    if (leave) { fromText = new WeakSet(); st.text = ''; st.way = ''; foodMethod = 'text'; render(); } else paint();
    if (step === 'add' && !leave) { var m = $('mealtext'); if (m) { m.value = st.text; grow(); } }
    scrollTo(0, 0);
  }
  function fresh() { st.size = 1; st.find = st.multi = false; seen = null; seenFor = ''; st.text = ''; st.way = ''; st.when = false; st.more = false; st.done = null; hits = null; fromText = new WeakSet(); }
  function dropEdit() { if (foodEdit) { foodEdit = null; draft = []; } }
  // The Add food button. Foods already picked but not logged are still there, in the bar at the bottom.
  function open() { dropEdit(); fresh(); slot58 = null; st.step = 'add'; tab = 'Food'; foodPage = 'Log'; foodMethod = 'text'; render(); scrollTo(0, 0); }
  function close() { safe(stopBarcode); dropEdit(); fresh(); st.step = 'add'; foodOpen('Today'); }
  function estimate() { if (st.text.trim() && !busy.est) { busy.est = 1; return Promise.resolve(parse()).catch(function () { }).then(function () { delete busy.est; }); } }
  function byDigits() { $('lookup').value = st.text.trim().replace(/\s/g, ''); barcodeLookup(); }
  function next() {
    if (known()) return logTyped();
    if (st.step !== 'review') return go('review');
    if (logging) return;
    var ed = foodEdit ? { date: foodEdit.date, i: foodEdit.i, was: JSON.parse(JSON.stringify(S.meals[foodEdit.date][foodEdit.i])) } : null;
    var d = ed ? ed.date : day(), slot = slot58, name = slotName(), items = JSON.parse(JSON.stringify(draft)), t = totals(draft), len = (S.meals[d] || []).length;
    logMeal();
    if (foodPage !== 'Today' || draft.length) return; // it said what's missing and stayed here
    st.done = { kind: ed ? 'edit' : 'meal', ed: ed, day: d, i: ed ? ed.i : len, slot: slot, items: items, t: t, title: ed ? 'Changes saved' : (name || 'Food') + ' logged' };
    finish();
  }
  function finish() { st.live = true; st.multi = st.find = false; st.text = ''; st.step = 'done'; foodPage = 'Log'; foodMethod = 'text'; render(); scrollTo(0, 0); }
  function eatPlanned(slot) {
    var d = day(), len = (S.meals[d] || []).length; plannedEat(slot);
    var m = (S.meals[d] || [])[len]; if (!m) return;
    st.done = { kind: 'planned', day: d, i: len, t: totals(m.items), title: slot + ' logged' }; finish();
  }
  function undo() {
    var u = st.done; if (!u) return; st.done = null;
    if (u.kind === 'edit') { var a = S.meals[u.day].slice(); a[u.i] = u.ed.was; if (!saveMeals(u.day, a)) return; foodEdit = { date: u.day, i: u.i }; }
    else { st.step = 'add'; removeMeal(u.day, u.i); }
    if (u.items) { draft = u.items; slot58 = u.slot; st.step = 'review'; }
    render(); scrollTo(0, 0);
  }

  /* ---------- fitting around the app's own functions ---------- */
  var open0 = foodOpen;
  window.foodOpen = foodOpen = function (pg, m) {
    if (pg === 'Log') {
      if (foodEdit && !editing && !st.live) dropEdit(); // an edit left half way must not swallow a new meal
      if (!st.live) fresh();
      st.step = /camera|gallery/.test(m) ? 'photo' : m === 'barcode' ? 'barcode' : m !== 'search' && draft.length ? 'review' : 'add';
    } else if (!logging) slot58 = null;
    return open0.apply(this, arguments);
  };
  var start0 = foodStart;
  window.foodStart = foodStart = function (m) { var v = start0.apply(this, arguments); if (/^(text|voice|search)$/.test(m) && st.step === 'review') go('add'); return v; };
  var edit0 = editFood;
  window.editFood = editFood = function () { editing = true; try { return edit0.apply(this, arguments); } finally { editing = false; } };
  window.dashboardFoodMenu = dashboardFoodMenu = function () { $('date').value = today(); open(); };
  var log0 = logMeal;
  window.logMeal = logMeal = function () { logging = true; try { return log0.apply(this, arguments); } finally { logging = false; } };
  // Describing a meal used to replace whatever was picked. Now it adds to it; only its own last answer is replaced.
  var parse0 = parse;
  window.parse = parse = async function () {
    if (!onLog()) return parse0.apply(this, arguments);
    var keep = draft.filter(function (x) { return !fromText.has(x); }), v = await parse0.apply(this, arguments);
    var got = draft.filter(function (x) { return keep.indexOf(x) < 0; }); got.forEach(function (x) { fromText.add(x); });
    if (keep.length) { draft = keep.concat(got); drawDraft(); }
    if (onLog() && got.length) {
      if (st.step === 'add') { st.text = ''; fromText = new WeakSet(); $('mealtext').value = ''; go('review'); }
      else if (toReview) { toReview = false; go('review'); }
    }
    return v;
  };
  var draw0 = drawDraft;
  window.drawDraft = drawDraft = function () {
    var len = $('draft') ? +$('draft').dataset.n || 0 : 0, v = draw0.apply(this, arguments), d = $('draft');
    if (d) d.dataset.n = draft.length;
    if (onLog()) { if (/barcode|label/.test(st.step) && draft.length > len) go('review'); tidy(); }
    return v;
  };
  var drink0 = saveDrink5326;
  window.saveDrink5326 = saveDrink5326 = function (f, d, i) {
    var len = (S.meals[d] || []).length, v = drink0.apply(this, arguments), m = (S.meals[d] || [])[len];
    if (i === null && m && onLog() && st.live) { st.done = { kind: 'drink', day: d, i: len, t: totals(m.items), title: 'Drink logged' }; finish(); }
    return v;
  };
  var r0 = render;
  window.render = render = function () {
    if (st.step === 'done' && !st.live && onLog()) { st.step = 'add'; foodPage = 'Today'; } // came back later: the Food page, not an old "logged" screen
    var v = r0.apply(this, arguments), on = onLog();
    if (on && st.step === 'review' && !draft.length) st.step = 'add';
    st.live = on; document.body.classList.toggle('fl716-on', on && !!$('mealtext'));
    if (on) { build(); if ($('draft')) $('draft').dataset.n = draft.length; }
    return v;
  };

  /* 7.63.0 Left open overnight, Food stayed on yesterday and the next breakfast was saved there. A page on "today" now moves to the new
     day when the app is looked at again or drawn. A meal half entered stays on its day for two hours; a day picked by hand always stays. */
  var was = today(), typedAt = 0;
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'mealtext') typedAt = Date.now(); }, true);
  function rollDay() {
    var d = $('date'), t = today(); if (t === was) return false; if (!d || d.value !== was) { was = t; return false; }
    if (onLog() && (draft.length || st.text) && Date.now() - typedAt < 2 * 3600e3) return false;
    d.value = was = t; slot58 = null; return true;
  }
  var rollNow = function () { if (!document.hidden && safe(rollDay, false)) { if (onLog() && !draft.length && !st.text) st.step = 'add'; redraw(); } };
  ['visibilitychange', 'pageshow', 'focus'].forEach(function (e) { (e === 'visibilitychange' ? document : window).addEventListener(e, rollNow); });
  setInterval(rollNow, 60000);
  var rollDraw = render; window.render = render = function () { safe(rollDay); return rollDraw.apply(this, arguments); };

  // Tapping Food in the bar while adding food goes back to the Food page.
  if (typeof openMainTab === 'function') {
    var main0 = openMainTab;
    window.openMainTab = openMainTab = function (x) { if (x === 'Food' && onLog()) { safe(stopBarcode); dropEdit(); foodPage = 'Today'; } return main0.apply(this, arguments); };
  }

  window.foodlog716 = {
    check: function () { return take(function () { }); }, another: function () { return take(function () { st.text = ''; go('add'); var m = $('mealtext'); if (m) m.focus(); }); }, size: function (z) { st.size = z; list(); bar(); },
    fill: function (i) { var x = next6[i], m = $('mealtext'); if (!x || !m) return; m.value = x[1]; m.dispatchEvent(new Event('input')); m.focus(); },
    find: function () { st.find = !st.find; list(); bar(); }, multi: function () { st.multi = !st.multi; list(); }, logRow: logRow, checkRow: checkRow,
    open: open, close: close, go: go, next: next, undo: undo, toggle: toggle, qty: qty, estimate: estimate, digits: byDigits, planned: eatPlanned, meal: pickMeal, day: pickDay, eaten: eaten,
    when: function () { st.when = !st.when; paint(); }, show: function (x) { st.list = x; st.more = false; list(); }, more: function () { st.more = true; list(); },
    hand: function () { $('date').value = today(); open(); st.way = 'hand'; ways(); }, // 7.28.0 the Food tab's pencil
    way: function (w) { if (w === 'drink') return openDrink5326(); st.way = st.way === w ? '' : w; ways(); },
    photo: function (m) { foodOpen('Log', m); $(m === 'camera' ? 'mealCameraInput' : 'mealGalleryInput').click(); },
    scan: function (cam) { foodOpen('Log', 'barcode'); if (cam) startBarcode(); else $('lookup').focus(); },
    label: function () { foodOpen('Log', 'barcode'); st.step = 'label'; paint(); barcodeManual(); },
    own: function () { var name = (prompt('What food is it?') || '').trim(); if (!name) return; draft.push({ name: name, g: 100, k: 0, p: 0, c: 0, f: 0, manual: true }); drawDraft(); go('review'); }
  };
})();
