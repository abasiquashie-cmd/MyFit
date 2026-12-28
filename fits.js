/* 7.43.0 Food that fits.
   1. "Who are you cooking for?" (setup Food step and Planning settings): Just me, 2, 3, 4, 5, 6 or more.
      The grocery list and its cost cover the whole household (each planned meal's shopping amounts times the number),
      so the weekly food number is a household number and the budget is compared with it. Your own portions and
      calorie target do not change.
   2. "Foods you eat most": tap chips (rice, Tim's, burgers, protein shakes, bannock, big weekend breakfast...).
      Dishes that match get a big boost when meals are picked and the coach layers keep them (mealPreferences.rank).
   7.48.0 "How many are children under 13?" Before, everyone counted as a portion the size of the person's own, so a family
      of four was told to budget for four adults. A child counts as about 1,600 calories a day (never more than the
      person's own target): Health Canada's energy equations give about 1,150 at age 4 to 2,200 at age 12. With no
      children nothing changes. Saved as S.prep.kids748; portions() is the number everything is multiplied by.
   Saved as S.prep.household743 (1-6) and S.prep.usual743 (list of chip keys). The setup draft holds the same two
   fields until the profile is saved. */
const fits743 = (() => {
  'use strict';
  const safe = (f, d) => { try { return f(); } catch (e) { return d; } };
  const HOUSE = [[1, 'Just me'], [2, '2 people'], [3, '3 people'], [4, '4 people'], [5, '5 people'], [6, '6 or more']];
  /* [key, label, dish-name test, slots it can fill (empty = any)] */
  const B = ['Breakfast'];
  const USUAL = [
    ['rice', 'Rice', /\brice\b|biryani|jollof|chawal|pilaf|risotto|congee|cháo|donburi|bibimbap|gyudon/, [], /^(white|brown|fried|basmati|jasmine|wild) rice$/],
    ['pasta', 'Pasta and noodles', /pasta|spaghetti|macaroni|penne|lasagna|noodle|ramen|udon|soba|pho\b|fettuccine|mac and cheese/, []],
    ['potatoes', 'Potatoes and fries', /potato|fries|poutine|home fries|hash|aloo|perogi|pierogi|gnocchi/, []],
    ['eggs', 'Eggs', /\beggs?\b|omelet|omelette|frittata|shakshuka/, []],
    ['oats', 'Oatmeal and porridge', /oat|porridge|granola/, B],
    ['tims', 'Tim’s-style breakfast', /breakfast sandwich|egg and cheese|sausage and egg|bagel|breakfast wrap|english muffin|bacon.*(sandwich|bagel)/, B],
    ['bigbreakfast', 'Big weekend breakfast', /big breakfast|bacon, eggs|bacon and eggs|steak and eggs|pancakes? with|french toast|breakfast plate|breakfast potato|breakfast hash|sausage and egg|peameal|cretons|home fries/, B],
    ['burgers', 'Burgers', /burger|sloppy|patty/, []],
    ['tacos', 'Tacos and burritos', /taco|burrito|quesadilla|fajita|enchilada/, []],
    ['sandwiches', 'Sandwiches and wraps', /sandwich|wrap|sub\b|panini|grilled cheese|melt|pita|shawarma|donair/, []],
    ['pizza', 'Pizza', /pizza/, []],
    ['soups', 'Soup and chili', /soup|chowder|stew|chili|chilli/, []],
    ['chicken', 'Chicken', /chicken|turkey|butter chicken|wings?\b/, []],
    ['beef', 'Beef and steak', /beef|steak|meatball|meatloaf|burger|roast|bulgogi|brisket/, []],
    ['pork', 'Pork, bacon and sausage', /pork|bacon|sausage|\bham\b|peameal|hot dog|tourtière|tourtiere|cretons/, []],
    ['fish', 'Fish and seafood', /salmon|tuna|\bfish\b|cod\b|shrimp|haddock|trout|tilapia|sardine|chowder/, []],
    ['beans', 'Beans and lentils', /bean|lentil|chickpea|dal\b|hummus|falafel|pea soup|split pea/, []],
    ['tofu', 'Tofu', /tofu|tempeh/, []],
    ['curry', 'Curry', /curry|masala|korma|tikka|butter chicken|dal\b/, []],
    ['shakes', 'Protein shakes', /shake|smoothie/, ['Breakfast', 'Snack']],
    ['bannock', 'Bannock', /bannock/, []],
    ['perogies', 'Perogies and poutine', /perog|pierogi|poutine/, []],
    ['yogurt', 'Yogurt and fruit', /yogurt|skyr|cottage cheese|parfait|fruit/, ['Breakfast', 'Snack']]
  ];
  const BY = Object.fromEntries(USUAL.map(u => [u[0], u]));

  /* While setup builds the first week the answers are still in the draft. */
  let pending;
  const owner = () => pending || S.prep || {};
  const household = () => { const h = +owner().household743; return h >= 1 && h <= 6 ? Math.round(h) : 1; };
  const KID = 1600;
  const asked = () => household() > 1 && owner().kids748 != null;
  const kids = () => { const k = Math.round(+owner().kids748); return k > 0 ? Math.min(k, household() - 1) : 0; };
  let size = { s: null, v: 1 }; // the child's share of a portion, kept until the page is drawn again
  const share = () => { if (size.s !== S) { const t = safe(() => targets()[0], 0); size = { s: S, v: t > 0 ? Math.min(1, KID / t) : 1 }; } return size.v; };
  const portions = () => { const k = kids(); return k ? household() - k + k * share() : household(); };
  const kidWords = k => k === 1 ? '1 child' : k + ' children';
  /* "4 people, 2 of them children" */
  const folk = () => { const h = household(), k = kids(); return h === 1 ? 'one person' : h + ' people' + (k ? ', ' + k + ' of them ' + (k === 1 ? 'a child' : 'children') : ''); };
  const draw748 = render;
  window.render = render = function () { size.s = null; if (due) { due = false; location.reload(); return; } return draw748.apply(this, arguments); };
  let due = false; // the number of people changed outside setup and the grocery amounts have not been redrawn yet
  const usualKeys = () => (Array.isArray(owner().usual743) ? owner().usual743 : []).filter(k => BY[k]);

  function matches(recipe, slot, keys) {
    if (!recipe || !keys.length) return 0;
    const name = String(recipe[1]).toLowerCase();
    let n = 0;
    for (const k of keys) {
      const u = BY[k];
      if (u[3].length && slot && !u[3].includes(slot)) continue;
      if (u[2].test(name)) { n++; continue; }
      if (u[4] && Array.isArray(recipe[2]) && recipe[2].some(x => u[4].test(String(x[0])))) n++;
    }
    return n;
  }

  /* ---------- chips ---------- */
  function houseLabel(n) { return (HOUSE.find(h => h[0] === n) || HOUSE[0])[1]; }
  function controls(setup) { return '<div class="fits743">' + houseHTML(setup) + usualHTML(setup) + '</div>'; }
  function usualHTML(setup) {
    const o = draftOwner(setup), keys = (Array.isArray(o.usual743) ? o.usual743 : []).filter(k => BY[k]); // 7.48.0 setup's own answers: coming back to this step showed "Just me" and no foods
    const chips = USUAL.map(u => '<button type="button" class="fit-chip' + (keys.includes(u[0]) ? ' picked' : '') + '" aria-pressed="' + keys.includes(u[0]) +
      '" data-k="' + u[0] + '" onclick="fits743.usual(this,' + !!setup + ')">' + esc(u[1]) + '</button>').join('');
    return '<h3>Foods you eat most</h3><small>Tap the foods that are normal in your week. Your meals lean toward them, as long as your diet, allergies and calories allow.</small>' +
      '<div class="fit-row" role="group" aria-label="Foods you eat most">' + chips + '</div>' +
      '<small class="fit-count">' + (keys.length ? keys.length + ' chosen' : 'None chosen. That is fine.') + '</small>';
  }
  function houseHTML(setup) {
    const h = +draftOwner(setup).household743 || 1;
    return '<h3>Who are you cooking for?</h3>' +
      '<small>Your own portions stay yours. The grocery list and its cost cover everyone you cook for.</small>' +
      '<div class="fit-row" role="group" aria-label="Who are you cooking for">' + HOUSE.map(x => '<button type="button" class="fit-chip' + (x[0] === h ? ' picked' : '') +
        '" aria-pressed="' + (x[0] === h) + '" data-n="' + x[0] + '" onclick="fits743.house(' + x[0] + ',' + !!setup + ')">' + x[1] + '</button>').join('') + '</div>' +
      '<div class="fit-kids">' + kidRow(setup) + '</div>';
  }
  function kidRow(setup) {
    const o = draftOwner(setup), h = +o.household743 || 1, k = o.kids748 == null ? -1 : Math.min(+o.kids748 || 0, h - 1);
    if (!(h > 1)) return '';
    return '<h3>How many are children under 13?</h3><small>A child\u2019s portion is smaller, so you buy less and spend less. Count teenagers as adults.</small>' +
      '<div class="fit-row" role="group" aria-label="How many are children under 13">' + Array.from({ length: h }, (_, i) => '<button type="button" class="fit-chip' + (i === k ? ' picked' : '') +
        '" aria-pressed="' + (i === k) + '" data-c="' + i + '" onclick="fits743.children(' + i + ',' + !!setup + ')">' + (i || 'None') + '</button>').join('') + '</div>';
  }
  function children(n, setup) {
    const o = draftOwner(setup), prev = o.kids748, before = due || (prev || 0) !== n;
    o.kids748 = n;
    if (!save()) { if (prev === undefined) delete o.kids748; else o.kids748 = prev; return; }
    size.s = null;
    document.querySelectorAll('.fits743 [data-c]').forEach(b => { const on = +b.dataset.c === n; b.classList.toggle('picked', on); b.setAttribute('aria-pressed', on); });
    if (!setup) { if (before) again(); else { safe(() => closeSheet517()); render(); } }
  }
  function again() {
    due = false;
    try { voiceNotice59('Cooking for ' + folk() + '. Updating your grocery list.'); } catch (e) { }
    setTimeout(() => location.reload(), 700);
  }
  /* from the grocery list, for people who said how many they cook for before this was asked */
  function askKids() { sheet517('<div class="sheet522 fits743">' + kidRow(false) + '</div>'); }
  function draftOwner(setup) { return setup ? setup596().draft : (S.prep ??= {}); }
  function house(n, setup) {
    const o = draftOwner(setup), prev = o.household743, kid = o.kids748;
    o.household743 = n; if (kid > n - 1) o.kids748 = n - 1;
    if (!save()) { if (prev === undefined) delete o.household743; else o.household743 = prev; if (kid !== undefined) o.kids748 = kid; return; }
    size.s = null;
    document.querySelectorAll('.fits743 .fit-kids').forEach(b => { b.innerHTML = kidRow(setup); });
    document.querySelectorAll('.fits743 [data-n]').forEach(b => { const on = +b.dataset.n === n; b.classList.toggle('picked', on); b.setAttribute('aria-pressed', on); });
    if (!setup && prev !== n) {
      // Shopping amounts are remembered per meal in a few places; a fresh start is the sure way to redraw them all.
      // With more than one person it waits for the children question, or for the next page they open.
      if (n > 1) due = true; else again();
    }
  }
  function usual(btn, setup) {
    const o = draftOwner(setup), k = btn.dataset.k, prev = o.usual743;
    const set = new Set(Array.isArray(prev) ? prev : []);
    set.has(k) ? set.delete(k) : set.add(k);
    o.usual743 = [...set];
    if (!save()) { o.usual743 = prev; return; }
    btn.classList.toggle('picked', set.has(k)); btn.setAttribute('aria-pressed', set.has(k));
    const c = document.querySelector('.fits743 .fit-count'); if (c) c.textContent = set.size ? set.size + ' chosen' : 'None chosen. That is fine.';
  }

  /* ---------- where the chips show ---------- */
  const drawSetup = setupHTML596;
  setupHTML596 = function () {
    const html = drawSetup.apply(this, arguments);
    const s = safe(() => setup596(), null);
    if (!s) return html;
    if (s.step === 4 && html.includes('<div class="meal-pref">')) return html.replace('<div class="meal-pref">', () => controls(true) + '<div class="meal-pref">');
    if (s.step === 6 && html.includes('<h3>Your setup</h3>')) {
      const d = s.draft, keys = (Array.isArray(d.usual743) ? d.usual743 : []).filter(k => BY[k]);
      const lines = [];
      if (+d.household743 > 1) lines.push('<div><b>Cooking for</b> · ' + houseLabel(+d.household743) + (+d.kids748 > 0 ? ', ' + kidWords(+d.kids748) : '') + '</div>');
      if (keys.length) lines.push('<div><b>Foods you eat most</b> · ' + esc(keys.map(k => BY[k][1]).join(', ')) + '</div>');
      if (lines.length) return html.replace('<h3>Your setup</h3>', h => h + '<div class="meal-review">' + lines.join('') + '</div>');
    }
    return html;
  };
  const planning = prepControls;
  prepControls = function () {
    return planning.apply(this, arguments).replace('<summary>Planning settings</summary>', h => h + controls(false));
  };

  /* ---------- the answers reach the first plan ---------- */
  const finish = setupFinish596;
  setupFinish596 = function () {
    const d = safe(() => setup596().draft, null);
    pending = d ? { household743: d.household743, kids748: d.kids748, usual743: d.usual743 } : undefined;
    try { return finish.apply(this, arguments); }
    finally {
      const done = safe(() => setup596().completed, false);
      if (pending && done) {
        S.prep = { ...(S.prep || {}) };
        if (pending.household743 >= 1) S.prep.household743 = +pending.household743;
        if (pending.household743 > 1 && pending.kids748 != null) S.prep.kids748 = Math.min(+pending.kids748 || 0, S.prep.household743 - 1);
        if (Array.isArray(pending.usual743)) S.prep.usual743 = pending.usual743.filter(k => BY[k]);
        save();
      }
      pending = undefined; size.s = null;
    }
  };

  /* ---------- shopping: everyone you cook for ---------- */
  const parts = shoppingRecipeParts;
  shoppingRecipeParts = function () {
    const r = parts.apply(this, arguments), n = household() > 1 ? portions() : 1;
    if (n <= 1) return r;
    const out = {}; for (const k in r) out[k] = r[k] * n;
    return out;
  };
  const view = shoppingView;
  shoppingView = function () {
    const html = view.apply(this, arguments), n = household();
    if (n <= 1 || typeof html !== 'string') return html;
    const k = kids();
    return '<div class="fits743-note">Cooking for ' + n + (n === 6 ? ' or more' : '') + (k ? ', with smaller portions for ' + kidWords(k) : '') + ': amounts and prices cover the whole household. Change this in Planning settings.' +
      (asked() ? '' : '<button type="button" class="fit-ask" onclick="fits743.askKids()">Any children under 13? Buy less for them \u203a</button>') + '</div>' + html;
  };

  /* ---------- choosing dishes ----------
     Only automatic plans change (the same ones meal-preferences.js works on). Swap lists keep the whole catalogue.
     When a slot has 6 or more dishes that match, about two of every three dishes offered to the planner match.
     Every chosen food that has a dish for the week's slots shows up at least once. */
  let matching = false;
  const auto = (fn, args, ctx) => {
    const prev = matching;
    matching = !S.self543?.food && usualKeys().length > 0;
    try { return fn.apply(ctx, args); } finally { matching = prev; }
  };
  const catalog = picks;
  picks = function (slot, theme = 'All cuisines') {
    const rows = catalog.apply(this, arguments), keys = usualKeys();
    if (!matching || theme !== 'All cuisines' || !keys.length || !mealTypes.includes(slot)) return rows;
    const hit = rows.filter(x => matches(x.r, slot, keys));
    if (hit.length < 6) return rows;
    const rest = rows.filter(x => !hit.includes(x)), keep = Math.ceil(hit.length / 2);
    const set = new Set([...hit, ...rest.slice(0, keep)]);
    return rows.filter(x => set.has(x));
  };
  const build = buildThemedWeekSlots;
  buildThemedWeekSlots = function (dates, theme) {
    if (theme !== 'Mixed cuisines' || !usualKeys().length) return build.apply(this, arguments);
    const result = auto(build, arguments, this), keys = usualKeys();
    const heavy = window.__treat559 && window.__treat559.HEAVY;
    const used = new Set(Object.values(result));
    const mine = key => { const i = result[key]; return i != null && matches(recipes[i], key.split('|')[1], keys); };
    const free = key => { const d = key.split('|')[0]; return d >= today() && !S.mealSlots?.[key] && S.manualPlan?.[key] == null && !(S.meals?.[d] || []).some(m => m.planSlot === key); };
    for (const k of keys) {
      const u = BY[k];
      const has = dates.some(d => mealTypes.some(sl => result[d + '|' + sl] != null && matches(recipes[result[d + '|' + sl]], sl, [k])));
      if (has) continue;
      const slots = (u[3].length ? u[3] : ['Lunch', 'Dinner', 'Breakfast', 'Snack']).filter(sl => mealTypes.includes(sl));
      let done = false;
      for (const sl of slots) {
        if (done) break;
        const cands = auto(picks, [sl], this).filter(x => matches(x.r, sl, [k]) && !used.has(x.i) && !(heavy && heavy.has(x.r[1]) && [...used].some(i => heavy.has(recipes[i][1]))));
        if (!cands.length) continue;
        // a spot that does not already hold one of the foods you chose, preferring later in the week
        const spots = dates.map(d => d + '|' + sl).filter(key => free(key) && result[key] != null && !mine(key)).reverse();
        if (!spots.length) continue;
        result[spots[0]] = cands[0].i; used.add(cands[0].i); done = true;
      }
    }
    return result;
  };
  /* The budget fit swaps dishes for cheaper ones. If that removes every dish for a food you chose, one comes back. */
  const fit = fitWeekToBudget516;
  fitWeekToBudget516 = function (dates = plannerPeriod(day(), 'Week')) {
    const keys = usualKeys();
    const read = () => { const o = {}; for (const d of dates) for (const sl of mealTypes) { const key = d + '|' + sl, wk = S.weekPlans?.[plannerPeriod(d, 'Week')[0]]; const i = wk?.slots?.[key] ?? S.coachPlans?.[coachPlanKey(d, sl)]; if (i != null) o[key] = i; } return o; };
    const before = keys.length ? read() : null;
    const result = auto(fit, arguments, this);
    if (before) {
      const after = read(), has = k => Object.entries(after).some(([key, i]) => matches(recipes[i], key.split('|')[1], [k]));
      for (const k of keys) {
        if (has(k)) continue;
        const e = Object.entries(before).find(([key, i]) => matches(recipes[i], key.split('|')[1], [k]) && key.split('|')[0] >= today());
        if (!e) continue;
        const [key, i] = e, [d, sl] = key.split('|'), wkStart = plannerPeriod(d, 'Week')[0], wk = S.weekPlans?.[wkStart];
        if (wk?.slots && key in wk.slots) S.weekPlans = { ...S.weekPlans, [wkStart]: { ...wk, slots: { ...wk.slots, [key]: i } } };
        else S.coachPlans = { ...S.coachPlans, [coachPlanKey(d, sl)]: i };
        after[key] = i;
      }
      save();
    }
    return result;
  };
  const regen = regenerateWeek;
  regenerateWeek = function () { return auto(regen, arguments, this); };
  const lookup = planned;
  planned = function (d, slot) {
    const keys = usualKeys();
    if (!keys.length) return lookup.apply(this, arguments);
    const key = d + '|' + slot, week = S.weekPlans?.[plannerPeriod(d, 'Week')[0]];
    const stored = week?.slots?.[key] ?? S.coachPlans?.[coachPlanKey(d, slot)];
    const open = d >= today() && !S.mealSlots?.[key] && S.manualPlan?.[key] == null && !S.meals?.[d]?.some(m => m.planSlot === key);
    const planless = open && week?.slots?.[key] == null && S.coachPlans?.[coachPlanKey(d, slot)] == null;
    const x = planless ? auto(lookup, arguments, this) : lookup.apply(this, arguments);
    // Later layers (protein, budget, coach swaps) may replace a food you chose. Keep yours unless it no longer fits your diet.
    if (open && stored != null && x && !matches(x.r, slot, keys)) {
      const r = recipes[stored];
      if (r && matches(r, slot, keys) && r[4].includes(slot) && recipeAllowed(r)) return { r, i: stored };
    }
    return x;
  };
  // The coach layers only swap a dish for one that ranks as high, so a usual food is not traded away.
  try {
    const rank = mealPreferences.rank;
    mealPreferences.rank = function (recipe, slot) { return rank.apply(this, arguments) + (matches(recipe, slot, usualKeys()) ? 1 : 0); };
  } catch (e) { }

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.fits743{margin:16px 0}.fits743 h3{margin:14px 0 4px;font-size:19px}.fits743 small{display:block;font-size:15px;line-height:1.45;opacity:.95}' +
    '.fits743 .fit-row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.fits743 .fit-chip{min-height:48px !important;padding:10px 16px;border-radius:24px;border:2px solid var(--k-89958b,#89958b);background:transparent;color:inherit;font-size:17px !important;font-weight:600;cursor:pointer;width:auto !important;margin:0;display:inline-block}' +
    '.fits743 .fit-chip.picked{border-color:var(--k-a5ef91,#a5ef91);background:var(--k-a5ef9126,#a5ef9126);color:var(--k-e9ffe3,#e9ffe3)}' +
    '.fits743-note{margin:8px 0 12px;padding:12px;border:2px solid var(--k-a5ef91,#a5ef91);border-radius:14px;font-size:16px;line-height:1.45}' +
    '.fits743-note .fit-ask{display:block;width:auto;min-height:44px;margin:4px 0 0;padding:6px 0;background:none;border:0;text-align:left;color:var(--k-a5ef91,#a5ef91);font-size:16px;font-weight:700}' +
    '</style>');
  return { house, children, askKids, kids, portions, folk, usual, household, matches: (r, s) => matches(r, s, usualKeys()), keys: usualKeys, USUAL, controls, houseHTML, usualHTML };
})();
