/* MyFit 6.8.2: each coach-planned week is checked once against what the person asked for.
   Many layers adjust planned meals (treat limits, protein, coach picks). None of them looked at
   the chosen cuisines or the budget together, so a week saved at setup could end up with dishes
   from cuisines nobody chose, the same eggs twice a day, and well over budget.
   This pass runs once per week (again if cuisines, budget or diet change), in three steps:
     1. cuisines: a dish from an unchosen cuisine is traded for a chosen-cuisine dish like it
     2. eggs: no second egg dish on a day that already has one
     3. budget: cheaper like-for-like trades until the week's food fits the budget
   Every trade keeps calories within 25%, protein about the same, and no dish twice a day.
   The result is pinned, so later layers can't undo it. The person's own picks, logged meals,
   past days, treat slots, meal prep and self-planned meals are never touched. */
(function () {
  'use strict';
  var MT = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var addD = function (d, n) { var t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };

  function P() { S.pin682 = S.pin682 || {}; return S.pin682; }
  function off() {
    var p = safe(function () { return prefs(); }, {}) || {};
    return !!(S.self543 && S.self543.food) || p.style === 'Strict' || p.style === 'Meal prep';
  }
  function own(d, slot) {
    return d < today() || taken(d, slot);
  }
  /* 7.47.0 a day that has passed keeps the dish it was fitted with, so yesterday (and the week's cost) doesn't change overnight */
  function taken(d, slot) {
    var k = d + '|' + slot;
    if (S.mealSlots && S.mealSlots[k]) return true;
    if (S.manualPlan && S.manualPlan[k] != null) return true;
    if (S.self543 && S.self543.mp && S.self543.mp[k]) return true;
    if ((S.meals && S.meals[d] || []).some(function (m) { return m.planSlot === k; })) return true;
    return false;
  }
  function treatSlot(d, slot) { return safe(function () { return window.__treat559.isTreatSlot(d, slot); }, false); }
  function heavy(r) { return safe(function () { return window.__treat559.HEAVY.has(r[1]); }, false); }
  function likes() { return safe(function () { return prefs().likes; }, null); }
  function chosenCuisines() {
    var l = likes(); return l && Array.isArray(l.Cuisines) ? l.Cuisines : [];
  }
  function styleOk(r, slot) {
    if (!chosenCuisines().length) return true;
    return safe(function () { return mealPreferences.rank(r, slot) % 2 === 1; }, true);
  }
  function rank(r, slot) { return safe(function () { return mealPreferences.rank(r, slot); }, 0); }
  /* An egg dish: eggs in the name, or at least one egg's worth (50 g) in it. */
  function egg(r) { return /\beggs?\b|omelet|frittata|shakshuka|gyeran/i.test(r[1]) || r[2].some(function (x) { return (x[0] === 'egg' || x[0] === 'egg white') && +x[1] >= 50; }); }

  /* cached numbers per recipe and slot */
  var C = {};
  function info(i, slot) {
    var k = i + '|' + slot; if (C[k]) return C[k];
    var r = recipes[i], t = safe(function () { return totals(recipeItems(r, slot, true)); }, [0, 0, 0, 0]);
    return (C[k] = { k: t[0] || 0, ps: 4 * (t[1] || 0) / Math.max(1, t[0] || 0), c: safe(function () { return recipeCost516(r, slot); }, 0) || 0, pref: safe(function () { return coachMealPreference(r, t); }, 0), rk: rank(r, slot) });
  }

  /* ---------- pins: the outermost planned() ---------- */
  var inner = planned, raw = 0;
  window.planned = planned = function (d, slot) {
    if (!raw && !off()) {
      var p = S.pin682 && S.pin682[d + '|' + slot];
      if (p != null && recipes[p] && current(d) && !taken(d, slot) && recipeAllowed(recipes[p])) return { r: recipes[p], i: p };
    }
    return inner.apply(this, arguments);
  };
  /* Pins count only while the week is as it was when it was checked. */
  var cur = { at: '', ok: {} }, fitting = null;
  function current(d) {
    var ws = safe(function () { return plannerPeriod(d, 'Week')[0]; }, null); if (!ws) return false;
    if (fitting === ws) return true;
    var f = S.fit682 && S.fit682[ws]; if (!f || !f.v) return false; // v: fitted by 7.47.0 or later, see ensure
    var stamp = JSON.stringify([S.prep, S.weekPlans && S.weekPlans[ws], S.profile && S.profile.goal]);
    if (cur.at !== stamp) cur = { at: stamp, ok: {} };
    var key = ws + '|' + f.sig;
    if (!(key in cur.ok)) cur.ok[key] = f.sig === sig(ws);
    return cur.ok[key];
  }
  function base(d, slot) { raw++; try { return inner(d, slot); } finally { raw--; } }

  function sig(ws) {
    var p = safe(function () { return prefs(); }, {}) || {};
    /* Other layers reorder or budget-trim the saved week while drawing: that keeps the pins. A week that's
       created, cleared or rebuilt by the person (New week, Update this week) starts a fresh check. */
    var w = S.weekPlans && S.weekPlans[ws], slots = (w && w.slots ? 'saved' : 'none') + ':' + ((S.gen682 && S.gen682[ws]) || 0);
    return JSON.stringify([ws, p.likes || null, p.budget || 0, p.style || '', p.vegan, p.glutenFree, p.dairyFree, p.includePork, p.diet526 || '', p.lowSalt680 || 0, p.lowSugar742 || 0, S.profile && S.profile.goal, safe(function () { return targets().slice(0, 2).join('/'); }, ''), recipes.length, slots]); // portions follow the targets
  }

  /* ---------- the fitter ---------- */
  function fit(ws) {
    var mine = !PC; if (mine) { PC = {}; C = {}; } // portions, prices and likes can change between fits
    // 7.54.1 the week is changed and priced several times before it's saved: every answer is worked out anew
    try { return window.quicker754 ? quicker754.fresh(fit1, null, [ws]) : fit1(ws); } finally { if (mine) PC = null; }
  }
  function fit1(ws) {
    var days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return addD(ws, i); }).filter(function (d) { return d >= today(); });
    if (!days.length) return null;
    var plan = {}, free = [];
    days.forEach(function (d) {
      plan[d] = {};
      MT.forEach(function (s) {
        var x = base(d, s); if (!x) return;
        plan[d][s] = x.i;
        if (!own(d, s) && (!treatSlot(d, s) || (chosenCuisines().length && !heavy(x.r)))) free.push([d, s]); // 7.29.1 an ordinary dish in a treat slot follows the chosen cuisines too
      });
    });
    var FREE = {}; free.forEach(function (f) { FREE[f[0] + '|' + f[1]] = 1; });
    function treatKept(d, s) { return treatSlot(d, s) && !FREE[d + '|' + s]; }
    /* What's planned on any day: this week from the plan being fitted, other days as the app shows them. */
    var outside = {};
    function at(d, s) {
      if (plan[d]) return plan[d][s];
      var k = d + '|' + s; if (!(k in outside)) outside[k] = safe(function () { var x = planned(d, s); return x ? x.i : null; }, null);
      return outside[k];
    }
    /* A dish doesn't come back within 7 days (the planner's variety rule). */
    /* Days outside the week don't change while fitting, so their dish names are looked up once. */
    var DAYS = {}, OUTN = null;
    function dayOf(d, k) { var key = d + k; return key in DAYS ? DAYS[key] : (DAYS[key] = addD(d, k)); }
    function outNames() {
      if (OUTN) return OUTN; OUTN = {};
      for (var k = -6; k <= 12; k++) { var dd = dayOf(ws, k); if (plan[dd]) continue; MT.forEach(function (s) { var o = at(dd, s); if (o != null && recipes[o]) (OUTN[recipes[o][1]] = OUTN[recipes[o][1]] || []).push(dd); }); }
      return OUTN;
    }
    function near(i, d) {
      var nm = recipes[i][1], lo = dayOf(d, -6), hi = dayOf(d, 6);
      var o = outNames()[nm]; if (o) for (var a = 0; a < o.length; a++) if (o[a] !== d && o[a] >= lo && o[a] <= hi) return true;
      for (var dd in plan) { if (dd === d || dd < lo || dd > hi) continue; for (var j = 0; j < MT.length; j++) { var x = plan[dd][MT[j]]; if (x != null && recipes[x] && recipes[x][1] === nm) return true; } }
      return false;
    }
    /* Proteins don't land on back-to-back days (the meal style's rule). */
    var F620 = !!(window.mealstyle620 && mealstyle620.clash && mealstyle620.fams);
    function fams() {
      var list = [];
      for (var k = -2; k <= 8; k++) { var dd = addD(ws, k); ['Lunch', 'Dinner'].forEach(function (s) { var i = at(dd, s); if (i != null && recipes[i]) list.push([dd, s, { r: recipes[i] }]); }); }
      return mealstyle620.fams(list);
    }
    var pool = {};
    MT.forEach(function (s) { pool[s] = safe(function () { return picks(s); }, []).filter(function (x) { return recipeAllowed(x.r); }); });
    function cands(d, s, want) {
      var cur = plan[d][s], ci = info(cur, s), cr = recipes[cur], FF = null;
      return pool[s].filter(function (x) {
        if (x.i === cur || heavy(x.r)) return false;
        if (MT.some(function (o) { return o !== s && plan[d][o] != null && recipes[plan[d][o]][1] === x.r[1]; })) return false;
        if (want.style && !styleOk(x.r, s)) return false;
        if (want.keepStyle && styleOk(cr, s) && !styleOk(x.r, s)) return false;
        if (!want.style && !want.loose && info(x.i, s).rk < ci.rk) return false;
        if (want.noEgg && egg(x.r)) return false;
        var xi = info(x.i, s);
        var kw = want.wide ? 0.4 : want.loose ? 0.3 : 0.25;
        if (!(xi.k >= ci.k * (1 - kw) && xi.k <= ci.k * (1 + kw))) return false;
        var floor = ci.ps - (want.loose ? 0.08 : 0.05);
        if (want.style) floor = Math.min(floor, 0.2); // swapping cuisine: a solid protein share is enough
        if (want.wide) floor = Math.min(floor, 0.25); // no repeat beats a perfect match
        if (xi.ps < floor) return false;
        if (want.cheaper && xi.c > ci.c - 0.25) return false;
        if (want.costCap && xi.c > ci.c * 1.25 + 1) return false;
        // the slower checks last
        if (!want.repeatOk && near(x.i, d)) return false;
        if (F620 && (s === 'Lunch' || s === 'Dinner')) { if (!FF) FF = fams(); if (safe(function () { return mealstyle620.clash(FF, d, s, x.r); }, false)) return false; }
        return true;
      });
    }
    function best(list, s, byCost) {
      return list.map(function (x) {
        var xi = info(x.i, s), sc = xi.pref;
        return { x: x, sc: byCost ? -xi.c * 4 + sc * 0.05 : sc - xi.c * 0.5 };
      }).sort(function (a, b) { return b.sc - a.sc; })[0];
    }
    var changed = 0;
    // 1. cuisines
    if (chosenCuisines().length) free.forEach(function (f) {
      var d = f[0], s = f[1], cur = plan[d][s];
      if (cur == null || styleOk(recipes[cur], s)) return;
      var b = best(cands(d, s, { style: true, costCap: true }), s) || best(cands(d, s, { style: true, costCap: true, loose: true }), s) || best(cands(d, s, { style: true, loose: true }), s);
      if (b) { plan[d][s] = b.x.i; changed++; }
    });
    function times(i) { var n = 0; days.forEach(function (dd) { MT.forEach(function (o) { var x = plan[dd][o]; if (x != null && recipes[x][1] === recipes[i][1]) n++; }); }); return n; }
    // 0b. a dish again within 7 days: the later one is traded (the planner's variety rule)
    days.forEach(function (d) {
      MT.forEach(function (s) {
        var cur = plan[d][s]; if (cur == null || own(d, s) || treatKept(d, s)) return;
        var again = false;
        for (var k = 1; k <= 6 && !again; k++) { var dd = addD(d, -k); for (var j = 0; j < MT.length; j++) { var o = at(dd, MT[j]); if (o != null && recipes[o] && recipes[o][1] === recipes[cur][1]) { again = true; break; } } }
        if (!again) return;
        var b = best(cands(d, s, { keepStyle: true, costCap: true }), s) || best(cands(d, s, { keepStyle: true, costCap: true, loose: true }), s) ||
          best(cands(d, s, { keepStyle: true, loose: true, wide: true }), s) || (times(cur) >= 3 ? best(cands(d, s, s === 'Snack' ? { loose: true, wide: true } : { loose: true }), s) : null); // another cuisine beats the same dish 3+ times a week (mains stay close in calories)
        if (b) { plan[d][s] = b.x.i; changed++; }
      });
    });
    // 0. the same dish twice in one day
    days.forEach(function (d) {
      var seen = {};
      ['Breakfast', 'Lunch', 'Dinner', 'Snack'].forEach(function (s) {
        var cur = plan[d][s]; if (cur == null) return;
        var nm = recipes[cur][1];
        if (!seen[nm]) { seen[nm] = 1; return; }
        if (own(d, s) || treatKept(d, s)) return;
        // Same dish twice in a day is worse than one repeat later in the week: widen step by step.
        var b = best(cands(d, s, { keepStyle: true, costCap: true, loose: true }), s) ||
          best(cands(d, s, { keepStyle: true, loose: true }), s) ||
          best(cands(d, s, { keepStyle: true, loose: true, repeatOk: true }), s);
        if (b) { plan[d][s] = b.x.i; changed++; }
      });
    });
    // 2. eggs: one egg dish a day (breakfast keeps it)
    days.forEach(function (d) {
      var seen = false;
      ['Breakfast', 'Lunch', 'Dinner', 'Snack'].forEach(function (s) {
        var cur = plan[d][s]; if (cur == null || !egg(recipes[cur])) return;
        if (!seen) { seen = true; return; }
        if (own(d, s) || treatKept(d, s)) return;
        var b = best(cands(d, s, { noEgg: true, keepStyle: true, costCap: true }), s) || best(cands(d, s, { noEgg: true, keepStyle: true, costCap: true, loose: true }), s) ||
          best(cands(d, s, { noEgg: true, keepStyle: true, loose: true, wide: true }), s);
        if (b) { plan[d][s] = b.x.i; changed++; }
      });
    });
    // 3. budget
    var weekly = safe(function () { return +(prefs().budget) || 0; }, 0);
    var budget = weekly * days.length / 7, before = 0, after = 0;
    var cost = function () { var t = 0; days.forEach(function (d) { MT.forEach(function (s) { if (plan[d][s] != null) t += info(plan[d][s], s).c; }); }); return t; };
    before = cost();
    function trim(goal) {
      for (var n = 0; n < 120 && cost() > goal; n++) {
        var top = null, loose = n >= 40 || n > 0 && top === null;
        free.forEach(function (f) {
          var d = f[0], s = f[1]; if (plan[d][s] == null) return;
          var otherEgg = MT.some(function (o) { return o !== s && plan[d][o] != null && egg(recipes[plan[d][o]]); });
          var w = { cheaper: true, keepStyle: true, noEgg: otherEgg };
          var b = best(cands(d, s, w), s, true);
          if (!b) { w.loose = true; b = best(cands(d, s, w), s, true); }
          if (!b) return;
          var save1 = info(plan[d][s], s).c - info(b.x.i, s).c;
          if (!top || save1 > top.save) top = { d: d, s: s, i: b.x.i, save: save1 };
        });
        if (!top) break;
        plan[top.d][top.s] = top.i; changed++;
      }
    }
    // pin every free slot to what the fitter settled on
    function pin() {
      fitting = ws;
      var pins = P(), old = addD(today(), -35);
      Object.keys(pins).forEach(function (k) { if (k.slice(0, 10) < old) delete pins[k]; else if (k.slice(0, 10) >= ws && k.slice(0, 10) >= today() && k.slice(0, 10) <= addD(ws, 6)) delete pins[k]; });
      free.forEach(function (f) { var i = plan[f[0]][f[1]]; if (i != null) pins[f[0] + '|' + f[1]] = i; });
    }
    // The Planner card prices the whole basket (sides, store prices): aim at that number.
    var week = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return addD(ws, i); });
    function card() { return safe(function () { var t = listTotal517(week, myStore517()); return t.used || t.left; }, cost()); }
    if (budget > 0) {
      trim(budget); pin();
      for (var round = 0; round < 5; round++) {
        var shown = card(), est = cost();
        if (shown <= budget + 0.5 || est <= 0) break;
        trim(budget * est / shown); pin();
      }
    } else pin();
    after = budget > 0 ? card() : cost();
    return { changed: changed, before: Math.round(before * 100) / 100, after: Math.round(after * 100) / 100, budget: Math.round(budget * 100) / 100 };
  }

  /* While a week is being fitted, the planner's recipe ranking (picks) can't change: remember it.
     It's the slow part (it scores every recipe) and gets asked for each day looked at. */
  var PC = null;
  if (typeof picks === 'function') {
    var picks0 = picks;
    picks = function (slot, cu) {
      if (!PC) return picks0.apply(this, arguments);
      var k = slot + '|' + (cu === undefined ? '' : cu);
      return k in PC ? PC[k] : (PC[k] = picks0.apply(this, arguments));
    };
  }

  var again = false; // the fitted week was only just recognised: draw once more
  function ensure(ws) {
    if (!ws || document.readyState === 'loading' || off() || !safe(function () { return setup596().completed; }, false)) return null;
    if (ws < safe(function () { return plannerPeriod(today(), 'Week')[0]; }, ws)) return null;
    S.fit682 = S.fit682 || {};
    var s = sig(ws);
    /* 7.47.0 Not while the app is still loading (above): the last recipe files aren't in yet, so nothing matched. The week was fitted
       again from the start twice each time the app opened, and a "no" from that first look was remembered, so the fitted week was
       then dropped (18 of 28 meals changed on reopening, and a $75 week showed $83). A "no" is forgotten once the check matches.
       A current week fitted before this keeps the meals it has been showing: people have shopped for them. */
    var had = S.fit682[ws];
    if (had && had.sig === s && (had.v || ws <= plannerPeriod(today(), 'Week')[0])) {
      if (had.v && cur.ok[ws + '|' + s] === false) { cur = { at: '', ok: {} }; safe(function () { foodHabits7100.clear(); }); again = true; }
      return had;
    }
    var r;
    fitting = null; // the starting point is the week without pins
    try { r = safe(function () { return fit(ws); }, null); } finally { fitting = null; }
    if (!r) return null;
    r.sig = s; r.at = today(); r.v = 1; cur = { at: '', ok: {} };
    S.fit682[ws] = r;
    safe(function () { save(); });
    return r;
  }

  /* Run for this week, and for the week being looked at in the Planner. */
  /* After the page draws (other layers may tidy the saved week while drawing), so the check sees the
     settled week; if it changed anything, draw once more. */
  var render0 = render, busy = false;
  function ensureAll() {
    var fresh = false, w0 = safe(function () { return plannerPeriod(today(), 'Week')[0]; }, null);
    var a = S.fit682 && S.fit682[w0] && S.fit682[w0].sig;
    var r0 = ensure(w0); if (r0 && r0.sig !== a) fresh = true;
    if (typeof tab !== 'undefined' && tab === 'Planner') {
      var w1 = safe(function () { return plannerPeriod(day(), 'Week')[0]; }, null);
      if (w1 && w1 !== w0) { var b = S.fit682 && S.fit682[w1] && S.fit682[w1].sig, r1 = ensure(w1); if (r1 && r1.sig !== b) fresh = true; }
    }
    if (again) { again = false; fresh = true; }
    return fresh;
  }
  render = function () {
    var out = render0.apply(this, arguments);
    if (!busy) {
      busy = true;
      try { for (var i = 0; i < 2 && ensureAll(); i++) out = render0.apply(this, arguments); }
      catch (e) { console.warn('weekfit', e); } finally { busy = false; }
    }
    return out;
  };

  /* Rebuilding a week by hand starts a fresh check for it. */
  function bump() { var ws = safe(function () { return plannerPeriod(day(), 'Week')[0]; }, null); if (!ws) return; S.gen682 = S.gen682 || {}; S.gen682[ws] = (S.gen682[ws] || 0) + 1; }
  ['generateThemedWeek', 'regenerateWeek'].forEach(function (n) {
    if (typeof window[n] !== 'function') return;
    var f0 = window[n];
    window[n] = function () { bump(); return f0.apply(this, arguments); };
    try { if (n === 'generateThemedWeek') generateThemedWeek = window[n]; else regenerateWeek = window[n]; } catch (e) { }
  });
  if (window.mealPreferences && mealPreferences.applyWeek) { var aw = mealPreferences.applyWeek; mealPreferences.applyWeek = function () { bump(); return aw.apply(this, arguments); }; }

  /* The app's first draw happens before this file loads: check once it has started. */
  function boot() { try { if (safe(function () { return setup596().completed; }, false) && ensureAll()) render(); } catch (e) { } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); // 7.47.0 as soon as the last file is in, not after every picture
  if (document.readyState === 'complete') setTimeout(boot, 0); else window.addEventListener('load', function () { setTimeout(boot, 0); });

  /* When the closest week is still over budget, say why, and offer everyday dishes (they're the cheapest). */
  function note(ws) {
    var f = S.fit682 && S.fit682[ws]; if (off() || !f || !(f.budget > 0) || f.sig !== sig(ws)) return ''; // compared fresh: the cached check could keep an old "no" after the fit finished
    var cu = chosenCuisines(), every = cu.indexOf('Everyday') >= 0;
    var t = 'This is the lowest-cost week that keeps your protein' + (cu.length ? ' and your cuisines' : '') + ' without repeating dishes.';
    var st = safe(function () { return prefs().style; }, '');
    return '<small class="rd-fit682">' + t + '</small>' +
      (cu.length && !every ? '<button class="rd-link" onclick="weekfit682.everyday()">Add everyday dishes to save more \u203a</button>' : '') +
      (st !== 'Meal prep' ? '<button class="rd-link" onclick="weekfit682.prep()">Cook in batches to spend less at the store \u203a</button>' : '');
  }
  function everyday() {
    var p = S.prep = S.prep || {}; p.likes = Object.assign({}, p.likes || {});
    var c = Array.isArray(p.likes.Cuisines) ? p.likes.Cuisines.slice() : [];
    if (c.indexOf('Everyday') < 0) c.push('Everyday');
    p.likes.Cuisines = c; save(); render();
  }
  function prep() { S.prep = S.prep || {}; S.prep.style = 'Meal prep'; save(); render(); }
  window.weekfit682 = { ensure: ensure, fit: fit, note: note, everyday: everyday, prep: prep, _t: { styleOk: styleOk, egg: egg, base: base, info: info, sig: sig, current: function (d) { return current(d); } } };
})();
