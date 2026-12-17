/* MyFit 5.92.0 - Canadian Nutrient File layer.
   1. Everyday foods use Health Canada values where the CNF has the same food (values as published, per 100 g).
   2. "Search Health Canada" searches a small file kept on the phone (about 110 KB, downloaded once, then offline)
      instead of downloading the whole 470 KB food list on every use.
   3. Barcode lookups ask Open Food Facts for only the few fields MyFit uses (about 1 KB instead of about 35 KB).
   Source: Canadian Nutrient File, Health Canada, 2015. Not endorsed by Health Canada. */
(function () {
  'use strict';
  if (typeof foods === 'undefined') return;

  // [food name in MyFit, CNF food code, kcal, protein g, carbs g, fat g] per 100 g
  var MAP = [["chicken thighs skin on",851,232,23.3,0.0,14.7],["chicken thighs skinless",854,179,24.8,0.0,8.2],["chicken breast",842,165,31.0,0.0,3.6],["white rice",4523,130,2.7,28.2,0.3],["broccoli",2375,35,2.4,7.2,0.4],["salmon",3183,206,22.1,0.0,12.3],["egg",125,145,11.8,1.0,10.0],["oats dry",4421,389,16.9,66.3,6.9],["banana",1704,89,1.1,22.8,0.3],["greek yogurt",7469,69,9.7,4.0,2.0],["olive oil",422,885,0.0,0.0,100.0],["peanut butter",3414,589,22.2,22.3,51.4],["lean ground beef",2687,250,25.9,0.0,15.4],["turkey",757,182,31.7,0.0,5.2],["sweet potato",2241,90,2.0,20.7,0.1],["potato",2421,87,1.9,20.1,0.1],["bread",4066,261,9.1,49.2,2.7],["apple",1696,52,0.3,13.8,0.2],["protein powder",7231,352,78.1,6.2,1.6],["pasta",4464,158,5.8,30.9,0.9],["shrimp",3212,119,22.8,1.5,1.7],["black beans",3377,132,8.9,23.7,0.5],["almonds",2534,579,21.1,21.6,49.9],["avocado",1511,160,2.0,8.5,14.7],["tuna",3131,116,25.5,0.0,0.8],["milk",61,50,3.3,4.8,2.0],["chicken wings",629,254,23.8,0.0,16.9],["brown rice",4497,111,2.6,23.0,0.9],["plantain",1661,122,1.3,31.9,0.4],["chickpeas",3390,164,8.9,27.4,2.6],["cottage cheese",25,99,11.1,3.4,4.3],["blueberries",1705,57,0.7,14.5,0.3],["spinach",2213,23,2.9,3.6,0.4],["pork chop",6288,180,28.7,0.0,8.3],["steak",6172,245,35.0,0.0,10.2],["tortilla",4049,325,8.7,55.6,7.1],["cheddar cheese",119,406,24.0,1.3,33.8],["green beans",2371,35,1.9,7.9,0.3],["butter",118,717,0.8,0.1,81.1],["lentils",3393,116,9.0,20.1,0.4],["coffee black",2873,0,0.1,0.0,0.0],["orange juice",1619,45,0.7,10.4,0.2],["pizza, cheese",6425,266,11.4,33.3,9.7],["pizza, pepperoni",6429,282,11.7,32.0,11.9],["french fries",4664,312,3.4,41.4,14.7],["cheeseburger",4616,308,16.5,28.0,14.7],["fried egg",129,193,12.9,1.1,14.8],["fried eggs",129,193,12.9,1.1,14.8],["bacon",5407,468,33.9,1.7,35.1],["cola",5288,41,0.0,10.6,0.0],["bagel",3671,264,10.6,52.4,1.3],["donut",3893,426,5.2,50.8,22.9],["lasagna",6742,157,9.5,16.1,6.1],["pancake",3935,227,6.4,28.3,9.7],["maple syrup",4326,260,0.0,66.9,0.2],["sushi roll",6764,160,4.7,33.4,0.5],["cooked spaghetti",4464,158,5.8,30.9,0.9],["burrito",4593,238,12.1,26.6,9.5],["corn",2068,96,3.4,21.0,1.5],["lime juice",1594,25,0.4,8.4,0.1],["quinoa",5917,120,4.4,21.3,1.9],["cooked goat meat",3584,143,27.1,0.0,3.0],["grilled chicken breast",842,165,31.0,0.0,3.6],["breaded fried chicken thighs",6804,274,19.2,8.7,18.1],["fried chicken breast",6798,230,23.5,6.0,12.4],["fried rice",7192,174,4.0,32.8,3.0],["chicken fried rice",6779,164,5.7,20.8,6.3],["breaded fried fish",4576,232,14.7,17.0,12.3],["chicken soup",6735,53,7.4,2.9,1.1],["falafel",3339,333,13.3,31.8,17.8],["hummus",4870,166,7.9,14.3,9.6],["cumin",182,375,17.8,44.2,22.3],["turmeric",211,312,9.7,67.1,3.2],["thyme",210,276,9.1,63.9,7.4],["oregano",195,265,9.0,68.9,4.3],["cinnamon",178,247,4.0,80.6,1.2],["kidney beans",3382,127,8.7,22.8,0.5],["pita",3708,275,9.1,55.7,1.2],["lemon juice",1589,22,0.3,6.9,0.2],["soy sauce",3403,53,8.1,4.9,0.6],["curry powder",183,325,14.3,55.8,14.0],["chili powder",177,282,13.5,49.7,14.3],["garlic",2394,149,6.4,33.1,0.5],["mozzarella",110,300,22.2,2.2,22.4],["parmesan",40,392,35.8,3.2,25.8],["cilantro",2067,23,2.1,3.7,0.5],["capers",4890,23,2.4,4.9,0.9],["miso",3319,199,11.7,26.5,6.0],["black eyed peas",3281,117,8.1,20.3,0.7],["hemp seeds",7568,584,32.7,8.1,47.0],["tempeh",3321,193,18.5,9.4,10.8],["kale",2395,49,4.3,8.8,0.9],["swiss cheese",47,380,26.9,5.4,27.8],["heavy cream",138,328,2.1,2.8,35.0],["sliced ham",1148,122,14.6,5.8,4.1],["ketchup",2494,101,1.0,27.4,0.1],["mayonnaise",531,680,1.0,0.6,74.8],["tomato soup",7413,57,0.9,10.3,1.4],["jam",4295,278,0.4,68.9,0.1],["burger bun",3985,278,9.9,50.1,3.8],["hot dog bun",3985,278,9.9,50.1,3.8],["granola",1222,490,14.9,53.0,24.4],["sour cream",152,188,3.1,4.3,18.0],["black pepper",198,251,10.4,64.0,3.3],["coconut grated",2558,354,3.3,15.2,33.5],["white beans",3386,139,9.7,25.1,0.3],["chickpea flour",4886,387,22.4,57.8,6.7],["peas",2410,84,5.4,15.6,0.2],["split peas cooked",3395,118,8.3,21.1,0.4],["baguette",4063,272,10.8,51.9,2.4],["ground pork",6120,233,25.8,0.0,14.3],["ground turkey",816,196,27.6,0.0,8.7]];
  var byName = {};
  foods.forEach(function (f) { byName[f[0]] = f; });
  MAP.forEach(function (m) {
    var f = byName[m[0]];
    if (!f) return;
    f[1] = m[2]; f[2] = m[3]; f[3] = m[4]; f[4] = m[5];
    f.cnf = m[1];
  });
  window.myfitCNF = { count: MAP.length, codes: MAP.reduce(function (o, m) { o[m[0]] = m[1]; return o; }, {}) };

  // ---- Local CNF search ----
  var FILE = './cnf-data.6e18162481.json', rows = null, loading = null;
  function load() {
    if (rows) return Promise.resolve(rows);
    return loading || (loading = fetch(FILE).then(function (r) {
      if (!r.ok) throw new Error('CNF file unavailable');
      return r.json();
    }).then(function (j) { rows = j; return j; }).catch(function (e) { loading = null; throw e; }));
  }
  var SYN = { yogurt: 'yogourt', yoghurt: 'yogourt', donut: 'doughnut', donuts: 'doughnut', fries: 'french-fried', pierogi: 'perogy', ketchup: 'catsup' };
  function words(q) {
    return String(q).toLowerCase().replace(/[^a-z0-9\u00e0-\u00ff' -]/g, ' ').split(/\s+/).filter(Boolean).map(function (w) { return SYN[w] || w; });
  }
  function search(q) {
    var ws = words(q);
    if (!ws.length) return [];
    var hits = rows.filter(function (r) {
      var n = r[1].toLowerCase();
      return ws.every(function (w) { return n.indexOf(w) >= 0 || (w.length > 3 && w.slice(-1) === 's' && n.indexOf(w.slice(0, -1)) >= 0); });
    });
    var first = ws[0];
    hits.sort(function (a, b) {
      var sa = a[1].toLowerCase().indexOf(first) === 0 ? 0 : 1, sb = b[1].toLowerCase().indexOf(first) === 0 ? 0 : 1;
      return sa - sb || a[1].length - b[1].length;
    });
    return hits.slice(0, 20);
  }
  var origSearch = window.canadaSearch, origAdd = window.addCNF;
  window.canadaSearch = async function () {
    var q = $('lookup') && $('lookup').value.trim();
    if (!q) return;
    var out = $('lookupResults');
    out.textContent = 'Searching Health Canada…';
    try {
      await load();
      var hits = search(q);
      out.innerHTML = hits.map(function (r) {
        return '<button class="alt wide" onclick="addCNF(' + Number(r[0]) + ')">' + esc(r[1]) + ' <small>· ' + r[2] + ' kcal per 100 g</small></button>';
      }).join('') || 'No matching food. Try fewer words.';
    } catch (e) {
      if (origSearch) return origSearch();
      out.textContent = 'Canadian database unavailable. Use offline estimates or enter label values.';
    }
  };
  window.addCNF = async function (code) {
    var out = $('lookupResults');
    try {
      await load();
      var r = rows.find(function (x) { return x[0] == code; });
      if (!r) throw new Error('missing');
      var fibre = r[6] != null && typeof validFibre5330 === 'function' && validFibre5330(r[6]) ? r[6] : null;
      draft.push({ name: r[1], g: 100, k: r[2], p: r[3], c: r[4], f: r[5], fibre: fibre, source: 'Canadian Nutrient File, Health Canada, 2015' });
      drawDraft();
      if (out) out.textContent = 'Added 100 g. Adjust weight.';
    } catch (e) {
      if (origAdd) return origAdd(code);
      if (out) out.textContent = 'Canadian values unavailable. Try a simpler food name or enter label values.';
    }
  };

  // ---- Smaller barcode lookups ----
  var realFetch = window.fetch;
  var FIELDS = 'product_name,product_name_en,brands,nutriments,serving_quantity,serving_quantity_unit,countries_tags';
  window.fetch = function (u, o) {
    try {
      var s = typeof u === 'string' ? u : (u && u.url);
      if (s && /^https:\/\/world\.openfoodfacts\.org\/api\/v[02]\/product\/\d+\.json$/.test(s)) u = s + '?fields=' + FIELDS;
    } catch (e) {}
    return realFetch.call(this, u, o);
  };
})();
