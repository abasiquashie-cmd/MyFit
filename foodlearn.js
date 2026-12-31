/* MyFit 7.11.0 Coach-specific food, step 3: the coach learns from what the person logs.
   1. Dishes you don't want: a dish swapped away from, or skipped, twice in 8 weeks stops being planned
      for 8 weeks (Bring it back undoes it).
   2. Favourites: a dish you swapped in twice comes back on the plan, up to two a week.
   3. A meal you keep skipping: skipped, or left out on days you logged two other planned meals, on 4 of the
      last 7 days: the coach offers to plan quick versions of it (5 ingredients or fewer).
   4. Eating more or less than planned: over the last 2 weeks of well-logged days, about 12% more or 15% less
      than the calorie target gets a note in the coach's words. Targets are never changed automatically.
   Only from today on: past days keep the meals they had. Own picks, logged meals and treat meals are never
   changed (the step 2 layer guarantees that). */
(function () {
  'use strict';
  if (window.foodLearn711 || !window.foodHabits7100) return;
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var SL = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
  function T() { return safe(function () { return today(); }, new Date().toISOString().slice(0, 10)); }
  function add(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  /* reads never write: the learning record is only created when there's something to keep */
  var EMPTY = { swaps: [], skips: {}, back: {}, quick: {}, quickNo: {} };
  function R() { var m = safe(function () { return S.foodlearn711; }, null); return m ? Object.assign({}, EMPTY, m) : EMPTY; }
  function L() { var m = S.foodlearn711 = S.foodlearn711 || {}; m.swaps = m.swaps || []; m.skips = m.skips || {}; m.back = m.back || {}; m.quick = m.quick || {}; m.quickNo = m.quickNo || {}; return m; }
  function st() { return safe(function () { return coachMethod730.style(); }, 4); }
  function selfFood() { return safe(function () { return !!(S.self543 && S.self543.food); }, false); }
  function coachFirst() { return safe(function () { return character58()[0].split(' ')[0]; }, 'Your coach'); }
  function ord(slot) { return slot.toLowerCase(); }

  /* ---------- recording ---------- */
  safe(function () {
    var sw0 = swapRecipe;
    window.swapRecipe = swapRecipe = function (id) {
      var d = safe(function () { return day(); }, ''), slot = safe(function () { return activeMeal(); }, ''), from = safe(function () { return planned(d, slot); }, null);
      var out = sw0.apply(this, arguments);
      safe(function () {
        if (S.manualPlan && S.manualPlan[d + '|' + slot] === id && from && from.r && recipes[id] && from.r[1] !== recipes[id][1]) {
          L().swaps.push({ d: d, slot: slot, from: from.r[1], to: recipes[id][1] });
          L().swaps = L().swaps.slice(-200); save();
        }
      });
      return out;
    };
  });
  safe(function () {
    var tg0 = toggleSlot;
    window.toggleSlot = toggleSlot = function (slot, status) {
      var d = safe(function () { return day(); }, ''), x = safe(function () { return planned(d, slot); }, null);
      var out = tg0.apply(this, arguments);
      safe(function () {
        var k = d + '|' + slot, m = L();
        if (S.mealSlots && S.mealSlots[k] === 'skipped' && x && x.r) m.skips[k] = x.r[1]; else delete m.skips[k];
        save();
      });
      return out;
    };
  });

  /* ---------- what's been learned ---------- */
  function since() { return add(T(), -56); }
  function counts() {
    var m = R(), a = since(), away = {}, to = {};
    m.swaps.forEach(function (x) { if (x.d >= a) { away[x.from] = (away[x.from] || 0) + 1; to[x.to] = (to[x.to] || 0) + 1; } });
    Object.keys(m.skips).forEach(function (k) { if (k.slice(0, 10) >= a && safe(function () { return S.mealSlots[k] === 'skipped'; }, false)) away[m.skips[k]] = (away[m.skips[k]] || 0) + 1; });
    return { away: away, to: to };
  }
  function disliked() { var c = counts(), m = R(); return Object.keys(c.away).filter(function (n) { return c.away[n] >= 2 && !(m.back[n] && m.back[n] >= T()); }); }
  function liked() { var c = counts(), no = {}; disliked().forEach(function (n) { no[n] = 1; }); return Object.keys(c.to).filter(function (n) { return c.to[n] >= 2 && !no[n]; }); }
  function planLogs(d) { return safe(function () { return (S.meals[d] || []).filter(function (x) { return x.planSlot; }).map(function (x) { return x.planSlot.split('|')[1]; }); }, []); }
  function skipped(slot) {
    var n = 0, active = 0;
    for (var i = 1; i <= 7; i++) {
      var d = add(T(), -i), logs = planLogs(d), any = safe(function () { return (S.meals[d] || []).length > 0; }, false);
      var sk = safe(function () { return !!S.mealSlots && S.mealSlots[d + '|' + slot] === 'skipped'; }, false);
      if (any || sk) active++;
      if (sk || (logs.length >= 2 && logs.indexOf(slot) < 0)) n++;
    }
    return active >= 4 ? n : 0;
  }
  function skipOffer() {
    var m = R();
    for (var i = 0; i < SL.length; i++) {
      var s = SL[i];
      if (m.quick[s] || (m.quickNo[s] && m.quickNo[s] >= T())) continue;
      var n = skipped(s); if (n >= 4) return { slot: s, n: n };
    }
    return null;
  }
  function dayKcal(d) { return safe(function () { return totals((S.meals[d] || []).flatMap(function (x) { return x.items || []; }))[0]; }, 0); }
  function drift() {
    var t = safe(function () { return targets()[0]; }, 0); if (!(t > 0)) return null;
    var ks = [];
    for (var i = 1; i <= 14; i++) { var k = dayKcal(add(T(), -i)); if (k >= t * 0.4) ks.push(k); }
    if (ks.length < 7) return null;
    var avg = Math.round(ks.reduce(function (a, b) { return a + b; }, 0) / ks.length / 10) * 10, r = avg / t;
    if (r >= 1.12) return { dir: 'over', avg: avg, t: t, days: ks.length };
    if (r <= 0.85) return { dir: 'under', avg: avg, t: t, days: ks.length };
    return null;
  }
  var OVER = [
    'If you\u2019re gaining the muscle you want, that\u2019s fine. If the scale is climbing faster than about half a pound a week, trim the extras first.',
    'The plan only works if you follow it. Find the extra meal or snack that keeps sneaking in and cut it.',
    'On hard training days that can be fine. On easy days, bring it back toward the plan.',
    'Small, consistent surpluses add up: about 3,500 kcal is a pound. Look at the snacks and drinks first; they\u2019re the usual source.',
    'Pick one thing to change this week, like the evening snack or the second helping. One change is enough.',
    'No guilt, food is part of life! Let\u2019s just aim to get a little closer to the plan most days.',
    'Notice when the extra eating happens. Eating slowly, and pausing before seconds, usually closes the gap.'
  ];
  var UNDER = [
    'You can\u2019t build without fuel. Eat the full plan, starting with protein at every meal.',
    'Under-eating isn\u2019t discipline, it\u2019s missing the plan. Eat every planned meal.',
    'You\u2019ll train and recover worse on this. Get the carbs in around your sessions first.',
    'Eating this far under target tends to cost muscle and energy, and makes the weight harder to keep off. Add back the meals you\u2019re skipping.',
    'If the portions feel too big, tell me and we\u2019ll change the plan. Otherwise, try to eat what\u2019s planned.',
    'You deserve the full plate! Add back a snack you enjoy, and let\u2019s get you closer to target.',
    'Listen to your hunger, but don\u2019t ignore it. A small extra snack on busy days will help.'
  ];

  /* ---------- the plan follows it (from today on) ---------- */
  foodHabits7100.hooks.ok.push(function (r, d, slot) {
    if (d < T()) return true;
    var m = R(), no = disliked();
    if (no.indexOf(r[1]) >= 0) return false;
    if (m.quick[slot] && r[2].length > 5) return false;
    return true;
  });
  foodHabits7100.hooks.week.push(function (final, s, ws, h) {
    var fav = liked(); if (!fav.length) return;
    var placed = 0, have = {};
    Object.keys(final).forEach(function (k) { if (final[k] && final[k].r) have[final[k].r[1]] = 1; });
    for (var n = 1; n <= 7; n++) SL.forEach(function (o) { var y = safe(function () { return h.inner(h.add(ws, -n), o); }, null); if (y && y.r) have[y.r[1]] = 1; });
    fav.forEach(function (name) {
      if (placed >= 2 || have[name]) return;
      var id = safe(function () { return recipes.findIndex(function (r) { return r[1] === name; }); }, -1), r = recipes[id];
      if (!r || !safe(function () { return recipeAllowed(r); }, false)) return;
      for (var i = 6; i >= 0; i--) { // later in the week first, so it's something to look forward to
        var d = h.add(ws, i); if (d < T()) continue;
        for (var j = 0; j < SL.length; j++) {
          var slot = SL[j], k = d + '|' + slot, x = final[k];
          if (!x || !x.r || r[4].indexOf(slot) < 0 || x.habit === 'repeat' || x.habit === 'leftovers' || h.own(d, slot, x) || !h.ok(s, r, d, slot)) continue;
          final[k] = { r: r, i: id, habit: 'favourite', base: x.base != null ? x.base : x.i }; placed++; have[name] = 1; return;
        }
      }
    });
  });

  /* ---------- actions ---------- */
  function back(name) { L().back[name] = add(T(), 56); safe(function () { save(); }); safe(function () { render(); }); }
  function quick(slot, yes) { var m = L(); if (yes) m.quick[slot] = 1; else { delete m.quick[slot]; m.quickNo[slot] = add(T(), 28); } safe(function () { save(); }); safe(function () { render(); }); }

  /* ---------- telling the person ---------- */
  function items() {
    if (selfFood()) return [];
    var o = [], m = R(), no = disliked(), fav = liked(), so = skipOffer(), dr = drift(), s = st();
    no.forEach(function (n) { o.push({ t: 'Not planning ' + n + ' for now: you swapped it out or skipped it more than once.', btn: ['Bring it back', 'foodLearn711.back(' + JSON.stringify(n).replace(/"/g, '&quot;') + ')'] }); });
    fav.forEach(function (n) { o.push({ t: n + ' is back on the plan: you keep choosing it.' }); });
    Object.keys(m.quick).forEach(function (sl) { o.push({ t: 'Planning quick ' + ord(sl) + 's, 5 ingredients or fewer.', btn: ['Back to usual', 'foodLearn711.quick(\'' + sl + '\', false)'] }); });
    if (so) o.push({ offer: so, t: 'You skipped ' + ord(so.slot) + ' on ' + so.n + ' of the last 7 days. Want me to plan quick ' + ord(so.slot) + 's instead, 5 ingredients or fewer?' });
    if (dr) o.push({ t: 'Over the last ' + dr.days + ' logged days you\u2019ve averaged about ' + dr.avg.toLocaleString() + ' kcal, against a plan of ' + dr.t.toLocaleString() + '. ' + (dr.dir === 'over' ? OVER : UNDER)[s] });
    return o;
  }
  function card() {
    var it = foodLearn711.items(); if (!it.length) return ''; // the public list, so later layers can add to it
    // 7.14.0 one at a time: a question first, then a change that can be undone, then the rest behind a tap
    var rank = function (x) { return x.offer ? 0 : x.btn ? 1 : 2; };
    var h = it.slice().sort(function (p, q) { return rank(p) - rank(q); }).map(function (x) {
      var b = x.offer ? '<div class="fl711-btns"><button class="rd-primary" onclick="foodLearn711.quick(\'' + x.offer.slot + '\', true)">Plan quick ' + ord(x.offer.slot) + 's</button><button class="rd-secondary" onclick="foodLearn711.quick(\'' + x.offer.slot + '\', false)">Keep ' + ord(x.offer.slot) + ' as it is</button></div>'
        : x.btn ? ' <button class="rd-link" onclick="' + x.btn[1] + '">' + x.btn[0] + '</button>' : '';
      return '<p>' + E(x.t) + b + '</p>';
    });
    return '<section class="rd-card fl711" id="fl711"><p class="rd-eyebrow">' + E(coachFirst()) + ' noticed</p>' + h[0] +
      (h.length > 1 ? '<details class="fl711-more"><summary>' + (h.length - 1) + ' more</summary>' + h.slice(1).join('') + '</details>' : '') + '</section>';
  }
  function place() {
    if (typeof tab === 'undefined' || tab !== 'Food') return;
    var app = document.getElementById('app'); if (!app || app.querySelector('#fl711')) return;
    var kc = app.querySelector('.rd-kcal'); if (!kc) return;
    var html = card(); if (!html) return;
    var host = kc.closest('section') || kc;
    host.insertAdjacentHTML('afterend', html);
  }
  safe(function () { var r0 = render; window.render = render = function () { var x = r0.apply(this, arguments); safe(place); return x; }; });

  function seen(sec, P) {
    var it = foodLearn711.items(); if (!it.length) return '';
    return sec('What I\u2019ve learned about your eating', it.map(function (x) { return P(E(x.t)); }).join(''));
  }
  window.foodLearn711 = { back: back, quick: quick, disliked: disliked, liked: liked, skipped: skipped, skipOffer: skipOffer, drift: drift, items: items, seen: seen };
})();
