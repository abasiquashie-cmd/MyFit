/* 6.4.0 Swap a planned meal for any recipe.
   Swap on Today used to open the log food screen, as if the meal had been eaten. Now Swap, on Today or
   Planner, opens the recipe finder for that meal and day. Picking a recipe shows what it does to the day's
   calories and protein before it replaces the plan: "Swap anyway" or "Pick another". Nothing is logged;
   "I ate this" still does that.
   7.15.0 Swap on Today opens a small panel with three good matches instead, and stays on Today with an Undo.
   The recipe finder is one tap further ("Browse all recipes"). */
(function () {
  if (window.swap630 || typeof swapRecipe !== 'function') return;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(x) { return Math.round(x).toLocaleString(); }
  var back = null;

  // The recipe finder for that meal, today.
  function finder(type, d) {
    d = d || today(); safe(function () { closeSheet517(); });
    back = safe(function () { return tab; }, 'Home') === 'Planner' ? null : 'Home';
    safe(function () { if (day() !== d) selectPlanDate(d); });
    safe(function () { tab = 'Planner'; });
    safe(function () { browsePlannerMeal(type); });
  }

  function kc(r, slot) { return safe(function () { return totals(recipeItems(r, slot, true)); }, [0, 0]); }
  function dayTotals(d) {
    var k = 0, p = 0;
    safe(function () { mealTypes.forEach(function (m) { var x = planned(d, m); if (x && x.r) { var t = kc(x.r, m); k += t[0]; p += t[1]; } }); });
    return [k, p];
  }
  var base = swapRecipe, pending = null;
  swapRecipe = function (i, flag) {
    if (pending === i) { pending = null; var v = base.apply(this, arguments); after(); return v; }
    var d = safe(function () { return day(); }, ''), slot = safe(function () { return activeMeal(); }, ''), r = recipes[i];
    if (!r || !d || !slot || !r[4] || r[4].indexOf(slot) < 0 || !safe(function () { return canUseRecipe(i); }, true)) return base.apply(this, arguments);
    var cur = safe(function () { return planned(d, slot); }, null), was = cur && cur.r ? kc(cur.r, slot) : [0, 0], now = kc(r, slot);
    var day0 = dayTotals(d), day1 = [day0[0] - was[0] + now[0], day0[1] - was[1] + now[1]];
    var tg = safe(function () { return targets(); }, [2000, 120]), off = day1[0] - tg[0], big = Math.abs(off) > tg[0] * 0.1;
    var dd = safe(function () { return plannerShortDate(d); }, d);
    var h = '<div class="sw630"><h2>Swap ' + E(slot.toLowerCase()) + '?</h2><p class="sw630-d">' + E(dd) + '</p>' +
      '<div class="sw630-row"><span>' + (cur && cur.r ? E(cur.r[1]) : 'Nothing planned') + '</span><b>' + n(was[0]) + ' kcal</b></div>' +
      '<div class="sw630-row on"><span>' + E(r[1]) + '</span><b>' + n(now[0]) + ' kcal</b></div>' +
      '<p>Planned day: <b>' + n(day0[0]) + ' \u2192 ' + n(day1[0]) + ' kcal</b> of your ' + n(tg[0]) + ' kcal target, and ' + n(day1[1]) + ' g of ' + n(tg[1]) + ' g protein.</p>' +
      (big ? '<p class="sw630-warn">That puts the day about ' + n(Math.abs(off)) + ' kcal ' + (off > 0 ? 'over' : 'under') + ' your target, so today\u2019s calorie and protein numbers will be off. Your other meals stay as planned.</p>'
        : Math.abs(day1[0] - day0[0]) >= 50 ? '<p class="sw630-note">This ' + (day1[0] > day0[0] ? 'adds' : 'takes off') + ' about ' + n(Math.abs(day1[0] - day0[0])) + ' kcal for the day. Today\u2019s calorie and protein numbers will update.</p>'
        : '<p class="sw630-ok">Portions adjust to your targets, so the day stays close to plan.</p>') +
      '<button class="wide" onclick="swap630.yes(' + i + ',' + (flag ? 'true' : 'false') + ')">Swap anyway</button>' +
      '<button class="wide alt" onclick="closeSheet517()">Pick another</button>' +
      '<small>Swapping only changes the plan. Tap \u201cI ate this\u201d when you eat it.</small></div>';
    safe(function () { sheet517(h); });
  };
  function yes(i, flag) { safe(function () { closeSheet517(); }); pending = i; swapRecipe(i, flag); }
  function after() {
    if (back) { var b = back; back = null; safe(function () { tab = b; render(); scrollTo(0, 0); }); }
  }

  /* ---------- 7.15.0 three matches ---------- */
  var ui = null, last = null; // the open panel; the last quick swap, for Undo
  function plus(d, k) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + k); return dateKey(x); }
  function facts(x, slot) { var t = kc(x.r, slot); return { r: x.r, i: x.i, name: x.r[1], k: t[0], p: t[1], min: safe(function () { return tagsOf521(x.r).time; }, 0) || 0, fam: safe(function () { return protein516(x.r); }, ''), home: safe(function () { return kitchen734.share(x.r, slot); }, 0) || 0, has: safe(function () { return kitchen734.says(kitchen734.count(x.r, slot)); }, '') }; }
  /* Recipes that fit: picks() already applies diet, allergies and chosen cuisines. Not planned within 3 days, not one
     the person keeps turning down. Coach rules, cost and treats also count, and give way only if too little is left. */
  function pool(slot, cur, t) {
    var no = {}; no[cur.name] = 1;
    for (var k = -3; k <= 3; k++) mealTypes.forEach(function (m) { var x = safe(function () { return planned(plus(t, k), m); }, null); if (x && x.r) no[x.r[1]] = 1; });
    safe(function () { foodLearn711.disliked().forEach(function (x) { no[x] = 1; }); });
    var list = picks(slot).filter(function (x) { return !no[x.r[1]]; });
    var c0 = safe(function () { return recipeCost516(cur.r, slot); }, 0), st = safe(function () { return coachMethod730.style(); }, 4), heavy = safe(function () { return window.__treat559.HEAVY; }, null);
    [function (x) { return safe(function () { return foodHabits7100.ok(st, x.r, t, slot); }, true); },
      function (x) { return !(c0 > 0) || safe(function () { return recipeCost516(x.r, slot); }, 0) <= c0 * 1.3 + 1; },
      function (x) { return !heavy || !heavy.has(x.r[1]) || heavy.has(cur.name); }
    ].forEach(function (f) { var y = list.filter(f); if (y.length >= 9) list = y; });
    return list.map(function (x) { return facts(x, slot); });
  }
  /* One close in calories, one quick, one with more protein; different main proteins where possible. */
  function three(all, cur, seen) {
    var left = all.filter(function (x) { return !seen[x.name]; }), out = [];
    var gap = function (x) { return Math.abs(x.k - cur.k) / Math.max(1, cur.k); };
    function take(test, val, why) {
      var c = left.filter(function (x) { return out.indexOf(x) < 0 && test(x); });
      var other = c.filter(function (x) { return !out.some(function (y) { return y.fam === x.fam && x.fam !== 'other'; }); });
      c = (other.length ? other : c).sort(function (a, b) { return val(a) - val(b) || gap(a) - gap(b) || a.i - b.i; });
      if (c[0]) { c[0].why = why; out.push(c[0]); }
    }
    take(function (x) { return gap(x) <= 0.25 && x.home >= 0.5; }, function (x) { return -x.home; }, 'Uses what you have'); // 7.34.0
    take(function (x) { return gap(x) <= 0.1; }, function (x) { return gap(x) + Math.abs(x.p - cur.p) / Math.max(20, cur.p); }, 'Similar calories');
    take(function (x) { return gap(x) <= 0.25 && x.min > 0 && x.min <= 20; }, function (x) { return x.min; }, 'Quick to make');
    if (out.length < 3) take(function (x) { return gap(x) <= 0.15 && x.p >= cur.p + 3; }, function (x) { return -x.p; }, 'More protein');
    for (var g = 0; g < 3 && out.length < 3; g++) take(function () { return true; }, gap, 'Something different');
    return out;
  }
  function open(type, d) { // 7.51.0 Planner's week swaps a meal on any day
    d = d || today(); var p = safe(function () { return planned(d, type); }, null);
    if (!p || !p.r) return finder(type, d);
    var cur = facts(p, type); ui = { d: d, slot: type, cur: cur, all: pool(type, cur, d), seen: {} };
    if (ui.all.length < 3) return finder(type, d);
    others();
  }
  function others() {
    var now = three(ui.all, ui.cur, ui.seen);
    if (now.length < 3) { ui.seen = {}; now = three(ui.all, ui.cur, ui.seen); } // been through them all: start again
    now.forEach(function (x) { ui.seen[x.name] = 1; });
    ui.now = now; panel();
  }
  function line(x) { return n(x.k) + ' kcal \u00b7 ' + n(x.p) + ' g protein' + (x.min ? ' \u00b7 ' + x.min + ' min' : ''); }
  function panel() {
    sheet517('<div class="sw630 sw715"><h2>Swap ' + E(ui.slot.toLowerCase()) + '</h2><p class="sw630-d">' + (ui.d === today() ? '' : E(new Date(ui.d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })) + '<br>') + 'Instead of ' + E(ui.cur.name) + '<br>' + line(ui.cur) + '</p>' +
      ui.now.map(function (x) {
        var ph = safe(function () { return visualMealPhoto(x.name, ui.slot); }, null);
        return '<button class="sw715-row" onclick="swap630.choose(' + x.i + ')">' + (ph ? '<img src="' + E(ph) + '" alt="">' : '') + '<span><small>' + E(x.why) + '</small><b>' + E(x.name) + '</b><i>' + line(x) + (x.has ? '<br>' + E(x.has) : '') + '</i></span></button>';
      }).join('') +
      '<button class="wide alt" onclick="swap630.others()">Show 3 others</button>' +
      '<button class="wide alt" onclick="swap630.finder(\'' + E(ui.slot) + '\',\'' + ui.d + '\')">Browse all recipes</button></div>');
  }
  /* Asks first only when the swap moves the day more than 10% off target, further than it already was. */
  function choose(i, sure) {
    if (!ui) return;
    var x = ui.now.filter(function (y) { return y.i === i; })[0]; if (!x) return;
    var tg = safe(function () { return targets()[0]; }, 0), a = dayTotals(ui.d)[0], off = a - ui.cur.k + x.k - tg;
    if (!sure && tg > 0 && Math.abs(off) > tg * 0.1 && Math.abs(off) > Math.abs(a - tg)) {
      return sheet517('<div class="sw630"><h2>Swap to ' + E(x.name) + '?</h2><p class="sw630-warn">That puts the day about ' + n(Math.abs(off)) + ' kcal ' + (off > 0 ? 'over' : 'under') + ' your target. Your other meals stay as planned.</p>' +
        '<button class="wide" onclick="swap630.choose(' + i + ',true)">Swap anyway</button><button class="wide alt" onclick="swap630.panel()">Back</button></div>');
    }
    var on = ui.d, slot = ui.slot, k = on + '|' + slot, y0 = scrollY, was = ui.cur.name, learned = safe(function () { return S.foodlearn711.swaps.length; }, 0);
    var had = function (o) { return o && k in o ? { v: o[k] } : null; };
    var snap = { manual: had(S.manualPlan), slot: had(S.mealSlots), own: had(S.self543 && S.self543.mp) };
    var type0 = mealType;
    ui = null; back = null; closeSheet517();
    if (day() !== on) safe(function () { selectPlanDate(on); });
    mealType = slot;
    try { pending = i; swapRecipe(i, false); } finally { pending = null; mealType = type0; }
    var now = safe(function () { return planned(on, slot).i; }, -1);
    last = now === i ? { k: k, on: on, day: today(), slot: slot, i: i, was: was, snap: snap, learned: learned, who: safe(function () { return activeProfileId; }, '') } : null;
    render(); scrollTo(0, y0);
  }
  function undo() {
    var u = last; last = null; if (!u) return;
    var put = function (o, h) { if (!o) return; if (h) o[u.k] = h.v; else delete o[u.k]; };
    put(S.manualPlan, u.snap.manual); put(S.self543 && S.self543.mp, u.snap.own);
    if (u.snap.slot) (S.mealSlots = S.mealSlots || {})[u.k] = u.snap.slot.v;
    // an undone swap says nothing about what they like
    safe(function () { if (S.foodlearn711.swaps.length === u.learned + 1) S.foodlearn711.swaps.pop(); });
    save(); var y0 = scrollY; render(); scrollTo(0, y0);
  }
  // the dish a quick swap replaced, while it can still be undone
  function was(d, slot) { return last && last.on === d && last.slot === slot && last.day === today() && last.who === safe(function () { return activeProfileId; }, '') && safe(function () { return planned(d, slot).i; }, -1) === last.i ? last.was : ''; }
  function undoLine() {
    var c = document.querySelector('#rdNext .rd-next, #app .rd-idea'); if (!c || !last || c.querySelector('.sw715-undo')) return;
    if (last.on !== today() || last.day !== today() || last.who !== safe(function () { return activeProfileId; }, '') || safe(function () { return planned(today(), last.slot).i; }, -1) !== last.i) return;
    if ((c.querySelector('h3') || {}).textContent !== recipes[last.i][1]) return;
    c.insertAdjacentHTML('beforeend', '<p class="sw715-undo"><span>Swapped from ' + E(last.was) + '</span><button class="rd-link" onclick="swap630.undo()">Undo</button></p>');
  }
  var r0 = render;
  window.render = render = function () { var v = r0.apply(this, arguments); safe(undoLine); setTimeout(function () { safe(undoLine); }, 90); setTimeout(function () { safe(undoLine); }, 450); return v; };

  var css = document.createElement('style');
  css.textContent = '.sw630 h2{margin:0;font-size:24px}.sw630-d{margin:2px 0 12px;color:var(--k-c5d6c9,#c5d6c9)}' +
    '.sw630-row{display:flex;justify-content:space-between;gap:10px;background:var(--k-1b2721,#1b2721);border:1px solid var(--k-2d3d33,#2d3d33);border-radius:12px;padding:10px 12px;margin:6px 0;font-size:16px;color:var(--k-c5d6c9,#c5d6c9)}' +
    '.sw630-row.on{border-color:var(--k-a5ef91,#a5ef91);color:var(--k-eef5ef,#eef5ef)}.sw630-row b{white-space:nowrap}.sw630 p{font-size:16px;color:var(--k-eef5ef,#eef5ef);margin:12px 0}' +
    '.sw630-warn{background:var(--k-2a2a1c,#2a2a1c);border:1px solid var(--k-6b5f2a,#6b5f2a);border-radius:12px;padding:10px 12px;color:var(--k-f0e2a8,#f0e2a8) !important}' +
    '.sw630-ok{color:var(--k-a5ef91,#a5ef91) !important}.sw630-note{border-left:3px solid var(--k-a5ef91,#a5ef91);padding-left:10px}.sw630 .wide{margin-top:8px}.sw630 small{display:block;margin-top:10px;color:var(--k-c5d6c9,#c5d6c9);font-size:14px}';
  css.textContent += '#sheet517 .sw715-row{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:var(--k-1b2721,#1b2721);border:1px solid var(--k-2d3d33,#2d3d33);border-radius:16px;padding:10px;margin:8px 0;color:var(--k-eef5ef,#eef5ef);min-height:92px}' +
    '.sw715-row img{width:72px;height:72px;border-radius:12px;object-fit:cover;flex:none}.sw715-row span{display:block;min-width:0}#sheet517 .sw715-row small{margin:0;color:var(--k-a5ef91,#a5ef91);font-weight:700;font-size:14px}' +
    '.sw715-row b{display:block;font-size:17px;line-height:1.25;margin:2px 0}.sw715-row i{font-style:normal;font-weight:500;font-size:14px;color:var(--k-c5d6c9,#c5d6c9)}' +
    '#app .sw715-undo{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0;color:var(--rd-muted);font-size:15px}#app .rd-next-btns .nx-recipe{grid-column:1/-1}';
  document.head.appendChild(css);

  window.swap630 = { open: open, yes: yes, finder: finder, others: others, panel: panel, choose: choose, undo: undo, was: was };
})();
