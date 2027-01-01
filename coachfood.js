/* MyFit 7.9.0 Coach-specific food, step 1.
   1. Each coach's food approach on the plan page: how they eat, the protein they aim for, meal timing around
      training, treats, what they favour and limit, and today's meals with a reason for each.
   2. Switching coach replans meals from today: unlogged meals in auto-planned weeks are cleared so the new
      coach's picks take over. Meals the person picked themselves, logged meals and themed weeks they chose stay. */
(function () {
  'use strict';
  if (window.coachFood790) return;
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var SLOTS = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
  function st() { return safe(function () { return coachMethod730.style(); }, 4); }
  function T() { return safe(function () { return today(); }, new Date().toISOString().slice(0, 10)); }
  function add(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function who() { return safe(function () { return __coachrules61.who(); }, null); }
  function selfFood() { return safe(function () { return !!(S.self543 && S.self543.food); }, false); }

  /* ---------- 1. the approach, per coach ---------- */
  var SAY = [
    'Food is fuel for growth. Protein at every meal, real portions, and enough carbs to train hard.',
    'Simple, repeatable meals on a schedule. Cook once, eat twice, and there\u2019s no guessing what\u2019s for dinner.',
    'Eat to perform. Carbs fuel your training, protein rebuilds you, and timing around sessions matters.',
    'Evidence over trends: enough protein, plenty of fibre, mostly whole foods, and nothing extreme.',
    'Practical food that fits a busy day: few ingredients, quick to make, and nothing you can\u2019t keep up.',
    'Food should be enjoyable. Colour on the plate, treats included, and no food is \u201cbad\u201d.',
    'Eat slowly, stop when you\u2019re comfortably full, and keep it simple: whole foods, mostly plants, lighter at night.'
  ];
  var LIKE = {
    Marcus: ['chicken, beef, eggs, fish, turkey, rice and potatoes', 'light salads as a main meal'],
    Rosa: ['fish, beans, lentils, olive oil, citrus and plenty of vegetables, with a Mediterranean lean', 'fried food'],
    Mason: ['bowls, stews, soups, chili and curries you can batch-cook', 'meals with long ingredient lists'],
    Adrian: ['rice, pasta, oats, potatoes, fruit and bread for energy', 'very low-carb meals'],
    Simone: ['plantain, rice and peas, fish, beans, yam and mango, with a Caribbean lean', ''],
    Priya: ['lentils, chickpeas, tofu, paneer, beans, yogurt and other high-fibre foods', 'extreme dishes (very high protein, very low carb or very high fat)'],
    Carlos: ['chicken, eggs, rice, beans, potatoes, sandwiches and oats, mostly quick to make', 'long, complicated recipes'],
    Jasmine: ['colourful fruit and vegetables, smoothies, avocado and salsa', 'plain \u201cdiet\u201d food like boiled chicken'],
    Kenji: ['rice, tofu, miso, fish, seaweed, edamame, mushrooms and ginger, with a Japanese lean', 'fried, creamy and very heavy dishes'],
    Leah: ['beans, lentils, nuts, seeds, oats and leafy greens', 'red and processed meat']
  };
  function timing(s) {
    var at = safe(function () { return clock(rhythm().work); }, '');
    var w = at ? ' (' + at + ')' : '';
    return [
      'Have a protein-rich meal within a couple of hours after training' + w + '.',
      'Same meal times every day: breakfast, lunch, snack and dinner on schedule.',
      'A carb-rich snack 1\u20132 hours before training' + w + ', and a meal with carbs and protein after it.',
      'Spread protein over 3\u20134 meals, about 25\u201340 g each. Timing matters much less than the daily total.',
      'A normal meal 2\u20133 hours before training' + w + ' is all you need. No special timing.',
      'Eat when it fits your day. A small snack before training helps if you\u2019re hungry.',
      'Eat at regular, calm times, and finish dinner a couple of hours before bed.'
    ][s];
  }

  /* ---------- today's meals, and why ---------- */
  function words(re, text) {
    if (!re) return [];
    var seen = {}, out = [];
    var PL = { berr: 'berries', potato: 'potatoes', tomato: 'tomatoes', peach: 'peaches', egg: 'eggs', oat: 'oats', bean: 'beans', lentil: 'lentils', chickpea: 'chickpeas', almond: 'almonds', nut: 'nuts', seed: 'seeds', banana: 'bananas', apple: 'apples', carrot: 'carrots', pepper: 'peppers', mushroom: 'mushrooms', noodle: 'noodles', bagel: 'bagels', sandwich: 'sandwiches', bowl: 'bowls', pea: 'peas', peanut: 'peanuts', walnut: 'walnuts' };
    (text.match(new RegExp(re.source, 'g')) || []).forEach(function (w) { w = PL[w] || w; if (!seen[w]) { seen[w] = 1; out.push(w); } });
    return out.slice(0, 2);
  }
  var VEG = /broccoli|spinach|carrot|pepper|kale|cabbage|berr|tomato|apple|mango|peach|avocado|cucumber|green bean|peas|corn|banana/;
  var HAB = [
    'Your protein target is 10% above standard (up to 1 g per lb of body weight), and every meal is at least a quarter protein.',
    'The same breakfast Monday to Friday, and lunch Tuesday to Friday is last night\u2019s dinner, so you cook once and eat twice.',
    'Carbs follow your training: more on lifting days and fewer on easy days, with the same calories. Meals on lifting days are carb-rich.',
    'Lunch and dinner each have at least 5 g of fibre.',
    'Every meal has 8 ingredients or fewer.',
    'Lunch and dinner always have at least two kinds of fruit or veg.',
    'No red or processed meat, and dinner is the lighter meal: about 30% of your calories, with a bigger breakfast.'
  ];
  function reasons(c, s, rc, slot, d, tot, habit) {
    if (habit === 'repeat') return 'Same breakfast every weekday: one less decision in the morning.';
    if (habit === 'leftovers') return 'Last night\u2019s dinner: cook once, eat twice.';
    if (habit === 'favourite') return 'One you keep choosing, so it\u2019s back on the plan.';
    var r = c ? c.r : {}, names = rc[2].map(function (x) { return x[0]; }), text = (rc[1] + ' ' + names.join(' ')).toLowerCase();
    var p = tot[1], k = Math.max(1, tot[0]), carb = 4 * tot[2] / k, out = [];
    var treat = safe(function () { return __treat559.isTreatSlot(d, slot); }, false);
    var lift = safe(function () { var i = (new Date(d + 'T12:00:00').getDay() + 6) % 7; return /^(push|pull|lower|upper|full|posterior)$/.test(schedule()[i]); }, false);
    if (treat) out.push('your treat meal this week, so enjoy it');
    var no = r.lim && (text.match(r.lim) || [])[0];
    if (no && !treat) return 'It has ' + no + ', which I usually keep to a minimum, so swap it if you like.';
    if (s === 0 && p >= 25) out.push(p >= 40 ? 'protein-packed, the way I like it' : 'protein-packed');
    if (s === 2 && carb >= 0.45) out.push(lift && slot === 'Snack' ? 'carbs before or after training' : 'carbs for energy');
    if (s === 1 && /bowl|stew|soup|chili|curry|casserole|roast|dal/i.test(rc[1])) out.push('easy to cook in a batch for tomorrow');
    if (s === 3) { var f = safe(function () { return Math.round(names.reduce(function (a, x) { return a + (fibreReference5330.get(x) || 0); }, 0)); }, 0); if (f >= 5) out.push('high in fibre'); if (p >= 25 && p <= 45) out.push('solid protein without overdoing it'); }
    if (s === 4 && names.length <= 7) out.push('only ' + names.length + ' ingredients');
    if (s === 5) { var v = names.filter(function (x) { return VEG.test(x.toLowerCase()); }).length; if (v >= 2) out.push('colourful, with ' + v + ' kinds of fruit and veg'); }
    if (s === 6 && slot === 'Dinner' && k < 650) out.push('a lighter dinner');
    if (r.cuisine && r.cuisine.test(rc[0]) && !/^Everyday$/.test(rc[0])) { var cu = rc[0].replace(/-inspired$/, ''); out.push((/^[AEIOU]/.test(cu) ? 'an ' : 'a ') + cu + ' favourite of mine'); }
    var fav = words(r.fav, text);
    if (fav.length && out.length < 2) out.push('built on ' + fav.join(' and '));
    if (!out.length) out.push(p >= 20 ? 'good protein toward your daily target' : 'fits your calories for the day');
    var txt = out.slice(0, 2).join(', and ');
    return txt.charAt(0).toUpperCase() + txt.slice(1) + '.';
  }
  function todayMeals(c, s) {
    var d = T(), out = [];
    SLOTS.forEach(function (slot) {
      var x = safe(function () { return planned(d, slot); }, null); if (!x || !x.r) return;
      var tot = safe(function () { return totals(recipeItems(x.r, slot, true)); }, [0, 0, 0, 0]);
      out.push('<li><b>' + E(slot) + ': ' + E(x.r[1]) + '</b><span>' + tot[0] + ' kcal \u00b7 ' + tot[1] + ' g protein. ' + E(reasons(c, s, x.r, slot, d, tot, x.habit)) + '</span></li>');
    });
    return out.length ? '<ul class="cf790">' + out.join('') + '</ul>' : '';
  }

  function section(P) {
    if (selfFood()) return '';
    var s = st(), c = who(), r = c ? c.r : null, like = c && LIKE[c.n];
    var cut = safe(function () { return goal518().dir === 'cut'; }, false);
    var h = P('<b>My approach:</b> ' + E(SAY[s] || SAY[4]));
    if (r) h += P('<b>Protein:</b> I pick dishes with about ' + E(r.pr) + '% of their calories from protein, so your meals add up to your target without shakes or supplements.');
    h += P('<b>Timing:</b> ' + E(timing(s)));
    if (r) { var n = cut ? 1 : (r.treats || 1); h += P('<b>Treats:</b> ' + (n === 1 ? 'one treat meal a week' : n + ' treat meals a week') + (cut && r.treats > 1 ? ' while you\u2019re losing fat (' + r.treats + ' once you\u2019re maintaining)' : '') + '. Planned treats are part of the plan, not a slip.'); }
    if (like) h += P('<b>What I lean on:</b> ' + E(like[0]) + '.' + (like[1] ? ' <b>What I keep to a minimum:</b> ' + E(like[1]) + '.' : ''));
    h += P('<b>In your plan:</b> ' + E(HAB[s] || '') + ' Meals you pick yourself and treat meals are never changed.');
    h += P('Your allergies, diet, chosen cuisines and budget always come first; my taste only decides between dishes that fit them.');
    var tm = todayMeals(c, s);
    if (tm) h += '<h3 class="cf790-h">Today\u2019s meals, and why</h3>' + tm;
    return h;
  }

  /* ---------- 2. switching coach replans from today ---------- */
  function coachKey() { return safe(function () { var a = activeCoach(); return a + '.' + avatarChoice(coachPrefs(), a); }, ''); }
  function logged(d, key) { return safe(function () { return (S.meals[d] || []).some(function (m) { return m.planSlot === key; }); }, false); }
  function replan() {
    var t = T(), n = 0;
    Object.keys(S.weekPlans || {}).forEach(function (ws) {
      var w = S.weekPlans[ws]; if (!w || !w.slots || add(ws, 6) < t || (w.theme && w.theme !== 'Mixed cuisines')) return;
      Object.keys(w.slots).forEach(function (key) { var d = key.split('|')[0]; if (d >= t && !logged(d, key)) { delete w.slots[key]; n++; } });
      if (S.fit682) delete S.fit682[ws];
    });
    Object.keys(S.pin682 || {}).forEach(function (key) { var d = key.split('|')[0]; if (d >= t && !logged(d, key)) delete S.pin682[key]; });
    return n;
  }
  function check() {
    if (!S.profile || selfFood()) return;
    /* 7.54.1 not before setup is finished: the coach a new user started with was noted while they were still choosing, so their
       own choice looked like a switch and their first week was planned a second time */
    if (!safe(function () { return setup596().completed; }, false)) return;
    var k = coachKey(); if (!k) return;
    var m = S.coachfood790 = S.coachfood790 || {};
    if (!m.coach) { m.coach = k; safe(function () { save(); }); return; }
    if (m.coach === k) return;
    m.coach = k;
    /* replanned just after this render: replanning mid-render sets off the weekly budget check while the page is drawing */
    setTimeout(function () {
      m.replanned = T();
      replan();
      safe(function () { save(); });
      var name = safe(function () { return character58()[0].split(' ')[0]; }, 'Your coach');
      safe(function () { toast(name + ' replanned your meals from today. Meals you picked yourself stay.'); });
      if (!document.querySelector('.cp740-s')) safe(function () { render(); }); // an open plan page is left as it is
    }, 0);
  }
    safe(function () { var r0 = render; window.render = render = function () { var x = r0.apply(this, arguments); safe(check); return x; }; });

  window.coachFood790 = { section: section, replan: replan, reasons: reasons, coachKey: coachKey };
})();
