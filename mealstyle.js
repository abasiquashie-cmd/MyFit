/* 6.3.0 Meal prep or variety, and a budget check for every week.
   - Meal prep: lunch and dinner (and breakfast) repeat in batches. "Batch cooking sessions" in Planner
     settings sets how many: 2 sessions makes Mon–Thu and Fri–Sun batches. Before this, later layers
     changed single days and a "Meal prep" week ended up with 22 different dishes out of 28.
   - Balanced and Variety: the same main protein (salmon then cod, chicken then turkey) is not planned for
     lunch or dinner on back-to-back days. Variety also keeps it off the same day and two days running.
   - Budget: each week is checked against the budget the first time it is planned or viewed, and again
     after a change of eating style. Variety keeps every dish to once a week, so it may stay over budget;
     the Planner card then says so and points to the cheaper styles. */
(function () {
  if (typeof planned !== 'function' || window.mealstyle620) return;
  var inner = planned, BATCH = ['Breakfast', 'Lunch', 'Dinner'];
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function style() { return safe(function () { return prefs().style; }, 'Balanced'); }
  function idx(d) { return (new Date(d + 'T12:00:00').getDay() + 6) % 7; }
  function addD(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
  function size() { var n = +safe(function () { return prefs().days; }, 2) || 2; return Math.max(1, Math.ceil(7 / Math.min(7, Math.max(1, n)))); }

  /* ---------- Meal prep batches ---------- */
  function lead(d) { var i = idx(d), b = i - i % size(); return addD(d, b - i); }
  // Kept as is even in a batch: the past, logged meals and the person's own picks.
  function own(d, slot) {
    var k = d + '|' + slot;
    return safe(function () {
      if (d < today()) return true;
      if (S.mealSlots && S.mealSlots[k]) return true;
      if (S.manualPlan && S.manualPlan[k] != null) return true;
      if (S.self543 && S.self543.mp && S.self543.mp[k]) return true;
      return (S.meals && S.meals[d] || []).some(function (m) { return m.planSlot === k; });
    }, false);
  }
  function follower(d, slot) { return style() === 'Meal prep' && BATCH.indexOf(slot) >= 0 && lead(d) !== d && !own(d, slot); }
  // The dish for a batch: the plan for its first day, unless an earlier batch this week already has it.
  function batch(ld, slot, depth) {
    var x = inner(ld, slot);
    if (!x || !x.r || depth > 7 || own(ld, slot)) return x;
    var ws = addD(ld, -idx(ld)), used = {};
    for (var p = ws; p < ld; p = addD(p, size())) { var y = batch(p, slot, depth + 1); if (y && y.r) used[y.r[1]] = 1; }
    if (!used[x.r[1]]) return x;
    for (var k = 1; k < 7; k++) { var z = inner(addD(ld, k), slot); if (z && z.r && !used[z.r[1]]) return z; }
    return x;
  }
  planned = window.planned = function (d, slot) {
    try {
      if (d && style() === 'Meal prep' && BATCH.indexOf(slot) >= 0 && d >= today() && !own(d, slot)) {
        var x = batch(lead(d), slot, 0); if (x && x.r) return x;
      }
    } catch (e) { }
    return inner.apply(this, arguments);
  };

  /* ---------- the same protein two days running ---------- */
  function fam(r) { var f = safe(function () { return protein516(r); }, 'other'); return f === 'other' ? null : f; }
  // Lunch and dinner proteins by day, from the fit's own list of [date, meal, planned].
  function fams(list) { var F = {}; (list || []).forEach(function (x) { if (x[2] && x[2].r) (F[x[0]] = F[x[0]] || []).push([x[1], fam(x[2].r), x[2].r[1]]); }); return F; }
  function clash(F, d, slot, r) {
    var st = style();
    // Meal prep: each batch gets its own dish
    if (st === 'Meal prep') return Object.keys(F).some(function (day) { return day !== d && lead(day) === day && F[day].some(function (p) { return p[0] === slot && p[2] === r[1]; }); });
    if (st === 'Strict' || (slot !== 'Lunch' && slot !== 'Dinner')) return false;
    var f = fam(r); if (!f) return false;
    var span = st === 'Variety' ? 2 : 1, hit = function (day, skip) { return (F[day] || []).some(function (p) { return p[1] === f && p[0] !== skip; }); };
    for (var k = 1; k <= span; k++) if (hit(addD(d, -k)) || hit(addD(d, k))) return true;
    return st === 'Variety' && hit(d, slot);
  }

  /* A saved week (made at setup or with "New week") keeps its dishes, but lunches and dinners are
     reordered within the week so the same protein doesn't land on back-to-back days. Same dishes,
     same cost and grocery list. Past days, logged meals and your own picks don't move. */
  function tidy(ws) {
    var st = style(); if (st === 'Meal prep' || st === 'Strict') return 0;
    var w = S.weekPlans && S.weekPlans[ws]; if (!w || !w.slots) return 0;
    var days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return addD(ws, i); }), LD = ['Lunch', 'Dinner'], slots = Object.assign({}, w.slots);
    var span = st === 'Variety' ? 2 : 1;
    var kcm = {};
    function kc(i, s) { var k = s + i; if (!(k in kcm)) kcm[k] = safe(function () { return totals(recipeItems(recipes[i], s, true))[0]; }, 0); return kcm[k]; }
    function f(d, s) { var i = slots[d + '|' + s]; return i != null && recipes[i] ? fam(recipes[i]) : null; }
    function bad() {
      var n = 0;
      days.forEach(function (d, i) {
        LD.forEach(function (s) {
          var x = f(d, s); if (!x) return;
          for (var k = 1; k <= span && i - k >= 0; k++) LD.forEach(function (t) { if (f(days[i - k], t) === x) n++; });
          if (span > 1 && s === 'Dinner' && f(d, 'Lunch') === x) n++;
        });
      });
      return n;
    }
    var free = [];
    days.forEach(function (d) { LD.forEach(function (s) { if ((d + '|' + s) in slots && !own(d, s)) free.push([d, s]); }); });
    // A trade only goes ahead if both days stay within 6% of the calorie target (or no further off than before).
    var T = safe(function () { return targets()[0]; }, 2000) || 2000, MT = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
    function dayK(d) { return MT.reduce(function (k, m) { var i = slots[d + '|' + m]; return k + (i != null && recipes[i] ? kc(i, m) : 0); }, 0); }
    function ok(d, before) { var dev = Math.abs(dayK(d) - T); return dev <= Math.max(Math.abs(before - T), 0.06 * T); }
    var now = bad(), moved = 0;
    for (var pass = 0; pass < 4 && now > 0; pass++) {
      for (var a = 0; a < free.length && now > 0; a++) for (var b = a + 1; b < free.length && now > 0; b++) {
        if (free[a][1] !== free[b][1]) continue;
        var ka = free[a][0] + '|' + free[a][1], kb = free[b][0] + '|' + free[b][1], t = slots[ka];
        
        var ba = dayK(free[a][0]), bb = dayK(free[b][0]);
        slots[ka] = slots[kb]; slots[kb] = t;
        var v = bad();
        if (v < now && ok(free[a][0], ba) && ok(free[b][0], bb)) { now = v; moved++; } else { slots[kb] = slots[ka]; slots[ka] = t; }
      }
    }
    if (moved) { S.weekPlans = Object.assign({}, S.weekPlans); S.weekPlans[ws] = Object.assign({}, w, { slots: slots }); }
    return moved;
  }
  function tidyOnce(ws, force) {
    if (!ws || ws < weekStart(today())) return;
    S.tidy630 = S.tidy630 || {};
    // Again after any budget check, since its swaps can put the same protein side by side.
    var fit = S.budgetFit516 && S.budgetFit516[ws], key = ws + '|' + style() + '|' + (fit ? fit.after + fit.at : '');
    if (!force && S.tidy630[key]) return;
    S.tidy630[key] = 1;
    if (tidy(ws)) safe(function () { save(); });
  }
  ['generateThemedWeek', 'regenerateWeek'].forEach(function (n) {
    if (typeof window[n] !== 'function') return;
    var g = window[n];
    window[n] = function () { var v = g.apply(this, arguments); safe(function () { tidyOnce(plannerPeriod(day(), 'Week')[0], true); }); safe(function () { render(); }); return v; };
  });

  /* ---------- budget check for every week ---------- */
  var fitting = false;
  function weekStart(d) { return safe(function () { return plannerPeriod(d, 'Week')[0]; }, d); }
  function check(week, force) {
    if (fitting || !week || !week.length) return;
    var ws = week[0];
    if (ws < weekStart(today())) return;
    if (!safe(function () { return setup596().completed; }, false)) return;
    if (!(safe(function () { return budgetFor516(week); }, 0) > 0)) return;
    if (!force && S.budgetFit516 && S.budgetFit516[ws]) return;
    fitting = true;
    try { fitWeekToBudget516(week, true); safe(function () { save(); }); } catch (e) { } finally { fitting = false; }
    tidyOnce(ws);
  }
  if (typeof render === 'function') {
    var r0 = render;
    render = function () {
      if (!fitting && safe(function () { return setup596().completed; }, false)) {
        safe(function () { tidyOnce(weekStart(today())); });
        if (safe(function () { return tab; }, '') === 'Planner') safe(function () { var wk = plannerPeriod(day(), 'Week'); check(wk); tidyOnce(wk[0]); });
      }
      return r0.apply(this, arguments);
    };
  }
  if (typeof prepSet === 'function') {
    var p0 = prepSet;
    prepSet = function (k, v) {
      if (k === 'style' || k === 'days') {
        S.prep = Object.assign({}, prefs()); S.prep[k] = v;
        // A new style gets a fresh budget check from this week on.
        var ws = weekStart(today());
        if (S.budgetFit516) Object.keys(S.budgetFit516).forEach(function (w) { if (w >= ws) delete S.budgetFit516[w]; });
        check(plannerPeriod(today(), 'Week'), true);
        tidyOnce(ws, true);
      }
      return p0.apply(this, arguments);
    };
  }

  /* ---------- Planner card ---------- */
  var STY = [['Meal prep', 'Cook in batches and eat the same meals a few days running. Fewer ingredients to buy, so less goes to waste.'],
    ['Balanced', 'Different meals most days, with a few repeats.'],
    ['Variety', 'Something new at every meal. Often costs more.']];
  var open717 = false; // stays open while a style is being chosen
  function card(cost, bud) {
    var st = style(), over = bud > 0 && cost > bud + 0.5;
    var tip = st === 'Variety' && over ? 'Variety keeps every meal different, so this week is about $' + Math.round(cost - bud) + ' over your budget. Balanced or Meal prep costs less.'
      : st === 'Meal prep' ? 'Batches of ' + size() + ' days. Change how often you cook in Planner settings.'
      : (STY.filter(function (s) { return s[0] === st; })[0] || [0, ''])[1];
    // 7.17.0 folded, showing the style in use; open when the week is over budget, because a cheaper style helps
    return '<details class="rd-card ms620"' + (open717 || (over && st !== 'Meal prep') ? ' open' : '') + '><summary><b>How you like to eat</b><span>' + E(st) + '</span></summary><div class="ms620-seg">' +
      STY.map(function (s) { return '<button class="' + (s[0] === st ? 'on' : '') + '" onclick="mealstyle620.keep();prepSet(\'style\',\'' + s[0] + '\')">' + E(s[0]) + '</button>'; }).join('') +
      '</div><small' + (st === 'Variety' && over ? ' class="ms620-warn"' : '') + '>' + E(tip) + '</small></details>';
  }
  var css = document.createElement('style');
  css.textContent = '#app .ms620{display:block}#app .ms620>summary{display:flex;align-items:center;gap:10px;min-height:32px;list-style:none;cursor:pointer}#app .ms620>summary::-webkit-details-marker{display:none}' +
    '#app .ms620[open]>summary{margin-bottom:8px}#app .ms620>summary span{margin-left:auto;color:var(--k-a5ef91,#a5ef91);font-weight:700;font-size:15px}' +
    '#app .ms620-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:var(--k-101714,#101714);border-radius:14px;padding:4px}' +
    '#app .ms620-seg button{border:0;border-radius:11px;padding:10px 4px;background:transparent;color:var(--k-c5d6c9,#c5d6c9);font-weight:800;font-size:15px}' +
    '#app .ms620-seg button.on{background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714)}' +
    '#app .ms620 small{display:block;margin-top:8px;color:var(--k-c5d6c9,#c5d6c9);font-size:14px;line-height:1.4}#app .ms620 small.ms620-warn{color:var(--k-f0b66e,#f0b66e)}';
  document.head.appendChild(css);

  window.mealstyle620 = { follower: follower, lead: lead, fams: fams, clash: clash, check: check, card: card, tidy: tidy, keep: function () { open717 = true; } };
})();
