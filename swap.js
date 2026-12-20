/* 6.4.0 Swap a planned meal for any recipe.
   Swap on Today used to open the log food screen, as if the meal had been eaten. Now Swap, on Today or
   Planner, opens the recipe finder for that meal and day. Picking a recipe shows what it does to the day's
   calories and protein before it replaces the plan: "Swap anyway" or "Pick another". Nothing is logged;
   "I ate this" still does that. */
(function () {
  if (window.swap630 || typeof swapRecipe !== 'function') return;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(x) { return Math.round(x).toLocaleString(); }
  var back = null;

  // Swap from Today: the recipe finder for that meal, today.
  function open(type) {
    back = safe(function () { return tab; }, 'Home') === 'Planner' ? null : 'Home';
    safe(function () { if (day() !== today()) selectPlanDate(today()); });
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

  var css = document.createElement('style');
  css.textContent = '.sw630 h2{margin:0;font-size:24px}.sw630-d{margin:2px 0 12px;color:#c5d6c9}' +
    '.sw630-row{display:flex;justify-content:space-between;gap:10px;background:#1b2721;border:1px solid #2d3d33;border-radius:12px;padding:10px 12px;margin:6px 0;font-size:16px;color:#c5d6c9}' +
    '.sw630-row.on{border-color:#a5ef91;color:#eef5ef}.sw630-row b{white-space:nowrap}.sw630 p{font-size:16px;color:#eef5ef;margin:12px 0}' +
    '.sw630-warn{background:#2a2a1c;border:1px solid #6b5f2a;border-radius:12px;padding:10px 12px;color:#f0e2a8 !important}' +
    '.sw630-ok{color:#a5ef91 !important}.sw630-note{border-left:3px solid #a5ef91;padding-left:10px}.sw630 .wide{margin-top:8px}.sw630 small{display:block;margin-top:10px;color:#c5d6c9;font-size:14px}';
  document.head.appendChild(css);

  window.swap630 = { open: open, yes: yes };
})();
