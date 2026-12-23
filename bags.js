/* 7.21.0 Potatoes, onions and carrots the way stores sell them.
   Statistics Canada prices these by the bag (potatoes 4.54 kg, onions and carrots 1.36 kg), and the app used that
   bag rate for loose ones: 25 potatoes showed as $3.34, which no store charges. Now the list picks whichever costs
   less, a bag or loose, and the till total pays for the whole bag. What the meals use of it still counts toward the
   food budget, and what's left over goes to My kitchen when it's ticked.
   Loaded last. A price the person saved still wins. */
(function () {
  'use strict';
  if (typeof buyUnit517 !== 'function' || typeof itemCost517 !== 'function' || window.bags721) return;
  /* loose price per kg (Statistics Canada, 2026 average; carrots have none, so 0: about 1.6 times the bag's rate, as
     for onions), then the bags stores sell, in pounds */
  var BAG = { potato: [5.1, 10], onion: [5.5, 3, 5], carrots: [0, 3, 5] }, GRAMS = { 3: 1360, 5: 2270, 10: 4540 };
  function times(n) { var p = price516(n), l = BAG[n][0]; return l && p > 0 ? Math.max(1, l / p) : 1.6; } // loose against the bag's rate
  /* the bag to buy, or null when loose is cheaper: { lb, size, count } */
  function bagged(n, g) {
    var b = BAG[n]; if (!b || !(g > 0)) return null;
    var all = b.slice(1).map(function (lb) { return { lb: lb, size: GRAMS[lb], count: Math.ceil(g / GRAMS[lb]) }; });
    var s = myStore517(), mine = s && myPrice517(s.id, n);
    if (mine) return all.filter(function (x) { return x.size === mine.packGrams; })[0] || null; // their own price says how they buy it
    all.sort(function (x, y) { return x.size * x.count - y.size * y.count || x.count - y.count; });
    return all[0].size * all[0].count <= g * times(n) ? all[0] : null;
  }
  var loose = 0; // while a loose price is being worked out
  function as(n, g, f, self, args) {
    var was = loose; loose = BAG[n] && !bagged(n, g) ? times(n) : 0;
    try { return f.apply(self, args); } finally { loose = was; }
  }
  var typical = typicalKg517, unit = buyUnit517, cost = itemCost517, qty = shopQty, sheet = priceSheet517, saveP = savePrice517;
  window.typicalKg517 = typicalKg517 = function (n) { return typical.apply(this, arguments) * (BAG[n] && loose ? loose : 1); };
  window.buyUnit517 = buyUnit517 = function (n, g) {
    var b = bagged(n, g); return b ? { kind: 'each', size: b.size, count: b.count, per: b.lb + ' lb bag' } : unit.apply(this, arguments);
  };
  window.itemCost517 = itemCost517 = function (n, g) { return as(n, g, cost, this, arguments); };
  window.shopQty = shopQty = function (n, g) {
    var b = bagged(n, g); if (!b) return qty.apply(this, arguments);
    return b.count + (b.count === 1 ? ' bag (' + b.lb + ' lb)' : ' bags (' + b.lb + ' lb each)') + ', you need about ' + Math.ceil(g / shoppingProduce.get(n)[0]);
  };
  function need(n) { try { return listState517(plannerPeriod(day(), groceryRange)).bag[n]; } catch (e) { return 0; } }
  window.priceSheet517 = priceSheet517 = function (n) { return as(n, need(n), sheet, this, arguments); };
  window.savePrice517 = savePrice517 = function (form) { // a price typed for a bag is remembered as a bag's price
    var n = form.dataset.name, b = bagged(n, need(n)), p = form.elements.packGrams;
    if (b && p && !(+p.value > 0)) p.value = b.size;
    return as(n, need(n), saveP, this, arguments);
  };
  window.bags721 = { bagged: bagged, BAG: BAG };
})();
