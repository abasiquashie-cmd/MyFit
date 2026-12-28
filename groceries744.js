/* 7.44.0 Groceries and budget.
   - One number: "This week's groceries: about $X of your $Y" (the food the meals use, the number the budget fit
     works on). What you pay at the till is explained once, not shown as a second total.
   - The budget starts empty until the person types one (people who already have one keep it). A start amount is
     suggested from the plan and household size ("Who are you cooking for?").
   - When a week is over budget, cheaper meals are swapped in by itself, once per budget and household
     (meals you chose, and a dish from "Foods you eat most", stay: the budget fit already protects them).
   - "You shop" (every week / every 2 weeks) sits next to the budget. */
(function () {
  'use strict';
  if (typeof prefs !== 'function' || typeof fitWeekToBudget516 !== 'function') return;
  function safe(f, d) { try { return f(); } catch (x) { return d; } }
  function hasBudget() { var b = S && S.prep && S.prep.budget; return b != null && b !== ''; }

  var p0 = prefs;
  prefs = function () { var r = p0.apply(this, arguments); if (!hasBudget()) r.budget = 0; return r; };
  window.prefs = prefs;

  function household() { var h = +(S.prep && S.prep.household743); return h >= 1 && h <= 6 ? Math.round(h) : 1; }
  function portions() { return safe(function () { return fits743.portions(); }, household()); } // 7.48.0 children count as less than one
  function money(n) { return '$' + Math.round(n || 0).toLocaleString(); }
  function suggest(week) {
    var cost = safe(function () { return bagCost516(week); }, 0);
    // 7.47.0 meals already logged are not in this week's cost: late in the week it looked as if $35 were a fair start
    if (window.realistic747 && week.some(function (d) { return (S.meals && S.meals[d] || []).length; })) cost = Math.max(cost, safe(function () { return bagCost516(realistic747.nextWeek()); }, 0));
    var base = cost > 0 ? cost : 60 * portions();
    return Math.max(20, Math.round(base / 5) * 5);
  }
  function who() { var h = household(); return safe(function () { return fits743.folk(); }, h === 1 ? 'one person' : h + ' people'); }
  function shopLabel() {
    var c = S.cycle582;
    return c && c.every ? (c.every === 'week' ? 'every week' : c.every === '2weeks' ? 'every 2 weeks' : c.every === 'twice' ? 'twice a month' : 'once a month') : 'not set';
  }

  window.groceries744 = {
    suggest: suggest,
    use: function (n) { prepSet('budget', Math.max(0, +n || 0)); },
    extra: function (week, cost, bud) {
      var h = '';
      if (!(bud > 0)) {
        var s = suggest(week);
        h += '<small class="g744 g744s">For ' + who() + ', about ' + money(s) + ' a week is a fair start. You can change it any time.</small>' +
          '<button class="g744b" onclick="groceries744.use(' + s + ')">Use ' + money(s) + ' a week</button>';
      } else {
        var f = S.budgetFit516 && S.budgetFit516[week[0]], n = cost > bud + 0.5 && window.realistic747 ? realistic747.note() : '';
        if (n) h += '<small class="g744 g744s">' + n + '</small>' + realistic747.button(); // 7.47.0
        else if (f && f.before - f.after >= 3) h += '<small class="g744 g744s">I swapped in cheaper meals: about ' + money(f.before) + ' down to ' + money(f.after) + '.</small>';
      }
      var sl = shopLabel(); h += '<button class="g744l" onclick="cycle582 && cycle582.open()">' + (sl === 'not set' ? 'How often do you shop?' : 'You shop ' + sl) + ' \u203a</button>';
      return h;
    }
  };

  // Over budget: swap in cheaper meals by itself, once for each budget and household.
  var busy = 0, r0 = render;
  window.render = render = function () {
    try {
      if (!busy && hasBudget() && safe(function () { return setup596().completed; }, false)) {
        var wk = plannerPeriod(day(), 'Week'), ws = wk[0], bud = budgetFor516(wk);
        var sig = [ws, bud, household() + (safe(function () { return fits743.kids(); }, 0) ? 'c' + fits743.kids() : ''), S.prep.cuisines || '', S.prep.diet526 || ''].join('|');
        if (bud > 0 && ws >= plannerPeriod(today(), 'Week')[0] && !(S.auto744 && S.auto744[ws] === sig)) {
          busy = 1;
          try {
            S.auto744 = Object.assign({}, S.auto744); S.auto744[ws] = sig;
            if (bagCost516(wk) > bud + 0.5) { fitWeekToBudget516(wk, true); }
            save();
          } finally { busy = 0; }
        }
      }
    } catch (x) { busy = 0; }
    return r0.apply(this, arguments);
  };

  document.head.insertAdjacentHTML('beforeend', '<style>.g744{font-size:15px;line-height:1.4;color:var(--k-e6efe8,#e6efe8)}.g744s{display:block;margin:6px 0}.g744b{display:block;margin:6px 0;min-height:44px;padding:8px 14px;border-radius:12px;border:0;background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714);font-size:16px;font-weight:700}.g744l{display:block;margin:6px 0 0;padding:6px 0;background:none;border:0;color:var(--k-a5ef91,#a5ef91);font-size:15px;font-weight:600;text-align:left}</style>');
})();
