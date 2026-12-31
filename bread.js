// MyFit 5.82.0: each recipe names the bread product you actually buy, and bread has its own Bakery aisle.
// - New foods: hot dog bun, baguette, crusty bread, kaiser roll (values per 100 g, USDA SR Legacy estimates).
// - Recipes that used the wrong product are fixed (hot dogs, breakfast sandwich, banh mi, bruschetta...).
// - Bread is bought by the pack (loaf, pack of 8 buns, pack of 6 muffins...).
// - The grocery list shows a Bakery aisle. Nothing else in the list changes.
(function () {
  'use strict';
  if (typeof foods === 'undefined' || typeof recipes === 'undefined') return;

  // [name, kcal, protein, carbs, fat, grams per piece, usual grams, typed/scan words]
  var NEW = [
    ['hot dog bun', 279, 9.5, 49.4, 4.3, 50, 50, 'hot dog bun|hot dog buns|hotdog bun|wiener bun'],
    ['baguette', 274, 10.8, 51.9, 3, 60, 60, 'baguette|french bread|french stick|banh mi bread'],
    ['crusty bread', 271, 8.8, 50, 3.5, 40, 40, 'crusty bread|italian bread|crusty loaf|sourdough|ciabatta|bolillo'],
    ['kaiser roll', 293, 9.9, 52.7, 4.3, 57, 57, 'kaiser roll|kaiser|crusty roll|hard roll']
  ];
  NEW.forEach(function (f) { if (!foods.some(function (x) { return x[0] === f[0]; })) foods.push(f); });

  // Typical price per kg (CAD) when no Statistics Canada price exists.
  if (typeof prices516 === 'object') {
    var P = { 'hot dog bun': 6, 'baguette': 10, 'crusty bread': 9, 'kaiser roll': 10, 'english muffin': 10, 'montreal bagel': 10 };
    Object.keys(P).forEach(function (k) { if (prices516[k] == null) prices516[k] = P[k]; });
  }
  if (typeof SAT521 === 'object') {
    var SF = { 'hot dog bun': 1, 'baguette': 0.6, 'crusty bread': 0.8, 'kaiser roll': 0.6 };
    Object.keys(SF).forEach(function (k) { if (SAT521[k] == null) SAT521[k] = SF[k]; });
  }
  try {
    var wheat = allergens516.find(function (a) { return a[0] === 'wheat'; });
    if (wheat && !wheat[2].test('baguette')) {
      wheat[2] = new RegExp(wheat[2].source.replace('bagel|', 'bagel|baguette|kaiser|'), wheat[2].flags);
    }
  } catch (x) { /* ignore */ }

  // How bread is sold: [grams in one pack, one, many]
  if (typeof shoppingPackages !== 'undefined' && shoppingPackages.set) {
    var PK = {
      'bread': [600, 'loaf (about 20 slices)', 'loaves (about 20 slices each)'],
      'burger bun': [480, 'pack of 8', 'packs of 8'],
      'hot dog bun': [400, 'pack of 8', 'packs of 8'],
      'english muffin': [342, 'pack of 6', 'packs of 6'],
      'bagel': [600, 'pack of 6', 'packs of 6'],
      'montreal bagel': [540, 'bag of 6', 'bags of 6'],
      'pita': [400, 'pack of 6', 'packs of 6'],
      'baguette': [300, 'baguette', 'baguettes'],
      'crusty bread': [450, 'loaf', 'loaves'],
      'kaiser roll': [360, 'pack of 6', 'packs of 6']
    };
    Object.keys(PK).forEach(function (k) { shoppingPackages.set(k, PK[k]); });
  }

  // Recipes: use the bread product the dish is really made with.
  var FIX = {
    'Hot dogs with corn': ['burger bun', 'hot dog bun'],
    'Breakfast sandwich': ['burger bun', 'english muffin'],
    'Peameal bacon on a bun': ['burger bun', 'kaiser roll'],
    'Banh mi chicken adaptation': ['bread', 'baguette'],
    'Bánh mì ốp la · fried eggs and bread': ['bread', 'baguette'],
    'Bruschetta al pomodoro': ['bread', 'crusty bread'],
    'Panzanella': ['bread', 'crusty bread'],
    'Ribollita': ['bread', 'crusty bread'],
    'Peperonata': ['bread', 'crusty bread'],
    'Molletes': ['bread', 'crusty bread']
  };
  recipes.forEach(function (r) {
    var f = r && FIX[r[1]];
    if (!f || !Array.isArray(r[2])) return;
    r[2].forEach(function (it) { if (it[0] === f[0]) it[0] = f[1]; });
  });

  // Grocery list: move bread items into their own Bakery aisle (before Meat & seafood).
  var BAKERY = ['bread', 'burger bun', 'hot dog bun', 'english muffin', 'bagel', 'montreal bagel', 'pita', 'tortilla', 'baguette', 'crusty bread', 'kaiser roll'];
  window.isBakery582 = function (name) { return BAKERY.indexOf(name) >= 0; };
  function unesc(s) { return String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }
  function bakery(html) {
    if (typeof html !== 'string' || html.indexOf('aisle517') < 0 || html.indexOf('Bakery</div>') >= 0) return html;
    var moved = [];
    var out = html.replace(/<div class="item517[^"]*">[\s\S]*?<\/button><\/div>/g, function (m) {
      var n = m.match(/data-name="([^"]*)"/);
      if (n && BAKERY.indexOf(unesc(n[1])) >= 0) { moved.push(m.replace(/<span>bread · /, '<span>sliced bread · ')); return ''; }
      return m;
    });
    if (!moved.length) return html;
    // Drop aisle headers left with no items.
    out = out.replace(/<div class="aisle517">[^<]*<\/div>(?=\s*(?:<div class="aisle517">|<small class="hint517">|$))/g, '');
    var block = '<div class="aisle517">Bakery</div>' + moved.join('');
    var at = -1;
    ['Meat &amp; seafood', 'Meat & seafood', 'Dairy &amp; eggs', 'Dairy & eggs', 'Pantry &amp; other', 'Pantry & other'].some(function (h) {
      at = out.indexOf('<div class="aisle517">' + h + '</div>'); return at >= 0;
    });
    if (at < 0) at = out.indexOf('<small class="hint517">');
    return at < 0 ? html : out.slice(0, at) + block + out.slice(at);
  }
  if (typeof shoppingView === 'function') {
    var base = shoppingView;
    window.shoppingView = shoppingView = function () { return bakery(base.apply(this, arguments)); };
  }
  // Typed meals: "hot dog in a hot dog bun" or "egg and cheese on an English muffin" log the bread too.
  // (The older splitter only knew tortilla, bread, bagel and burger bun.)
  var SPLIT = ['hot dog bun', 'english muffin', 'kaiser roll', 'baguette', 'crusty bread', 'montreal bagel', 'pita'];
  function aliasesOf(name) {
    var f = foods.find(function (x) { return x[0] === name; });
    return f ? String(f[7] || name).split('|').filter(Boolean) : [];
  }
  function hasFood(s) {
    return foods.some(function (f) {
      return String(f[7] || '').split('|').some(function (a) { return a && a.length > 2 && new RegExp('\\b' + a + 's?\\b').test(s); });
    });
  }
  function splitBread(seg) {
    var s = seg.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/-/g, ' ');
    if (typeof namedMeal5335 === 'function' && namedMeal5335(s)) return seg;
    var hit = null;
    SPLIT.forEach(function (n) {
      aliasesOf(n).forEach(function (a) {
        if (new RegExp('\\b' + a + 's?\\b').test(s) && (!hit || a.length > hit.length)) hit = a;
      });
    });
    if (!hit) return seg;
    var q = s.match(/^\s*(\d+(?:\.\d+)?|one|two|three|four|five|six)\s+/);
    var qty = q ? q[1] + ' ' : '';
    var rest = (q ? s.slice(q[0].length) : s).replace(new RegExp('\\b' + hit + 's?\\b'), ' ')
      .replace(/\b(on|in|inside|an?|of|the|toasted|served)\b/g, ' ').replace(/\s+/g, ' ').trim();
    if (!rest || !hasFood(rest)) return seg;
    return ' ' + qty + rest + ' plus ' + qty + hit + ' ';
  }
  if (typeof parse === 'function') {
    var prevParse = parse;
    window.parse = parse = function () {
      var el = document.getElementById('mealtext'), orig = el && el.value;
      try {
        if (el) el.value = String(orig).split(/(,|;|\band\b|\bwith\b|\bplus\b|\n)/).map(function (p, i) { return i % 2 ? p : splitBread(p); }).join('');
      } catch (e) { if (el) el.value = orig; }
      var exp = el && el.value, back = function () { if (el && el.value === exp) el.value = orig; };
      var r;
      try { r = prevParse.apply(this, arguments); } catch (e) { back(); throw e; }
      return Promise.resolve(r).then(function (v) { back(); return v; }, function (e) { back(); throw e; });
    };
  }

  if (!window.opening754 && typeof render === 'function' && typeof tab !== 'undefined') try { render(); } catch (x) { /* ignore */ }
})();
