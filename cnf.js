/* 7.19.0 Health Canada first.
   1. The Canadian Nutrient File (2015) is kept on the phone (cnf.1.json: names, calories, protein, carbs, fat, fibre and
      serving sizes, as published). The app's own search, values and servings read it through cnf(), so they work offline.
      Without the file they go online as before.
   2. A typed food in LIST below uses its Health Canada values. Before, foods outside the app's own list came from a USDA
      list ("watermelon" found watermelon juice, "duck" found duck sauce) or were added at 0 kcal ("grapes").
      Anything not in LIST works as before.
   3. Amounts: "150g chicken" was read as 150 portions (22,500 g), and "250 ml milk" as 250 cups. amounts() writes them the
      way parse() understands. A dish worked out from Health Canada values no longer says USDA.
   4. Barcode lookups ask Open Food Facts only for the fields the app reads (about 3 KB instead of 50 KB). */
(function () {
  'use strict';
  if (typeof cnf !== 'function' || typeof parse !== 'function') return;
  var FILE = './cnf.1.json', data = null, job = null;
  var IDS = [[2, 208, 'Energy (kcal)'], [3, 203, 'Protein'], [4, 205, 'Carbohydrate'], [5, 204, 'Total Fat'], [6, 291, 'Fibre, total dietary']];
  function load() {
    return job = job || fetch(FILE).then(function (r) { if (!r.ok) throw Error('no file'); return r.json(); }).then(function (j) {
      var by = {}; j.f.forEach(function (r) { by[r[0]] = r; });
      return data = { rows: j.f, units: j.u, by: by };
    }).catch(function () { job = null; return null; });
  }
  function servings(r) {
    var out = []; for (var i = 0; i < r[7].length; i += 2) out.push({ measure_name: data.units[r[7][i]], conversion_factor_value: r[7][i + 1] });
    return out;
  }

  // ---------- 1. the app's lookups, from the phone ----------
  var online = cnf, onlineList = cnfCatalog5920;
  window.cnf = cnf = async function (kind, code) {
    var d = await load(), r = d && d.by[code];
    if (kind === 'food' && d && !code) return d.rows.map(function (x) { return { food_code: x[0], food_description: x[1] }; });
    if (kind === 'servingsize' && r) return servings(r);
    if (kind === 'nutrientamount' && r) return IDS.filter(function (x) { return r[x[0]] != null; }).map(function (x) { return { food_code: r[0], nutrient_name_id: x[1], nutrient_web_name: x[2], nutrient_value: r[x[0]] }; });
    return online.apply(this, arguments);
  };
  window.cnfCatalog5920 = cnfCatalog5920 = async function () { return await load() ? cnf('food') : onlineList.apply(this, arguments); };

  // ---------- 2. typed foods ----------
  // names | Health Canada food code | grams when no amount is given | grams each, for small foods people count ("10 grapes")
  var LIST = [
    'watermelon|1691|280', 'cantaloupe|1721|160', 'honeydew,honeydew melon|1605|170', 'plum|1740|66', 'cherry,sweet cherry|1531|140|8', 'grape,red grape,green grape|1718|80|5',
    'kiwi,kiwi fruit|1585|76', 'papaya|1628|145', 'grapefruit|1714|125', 'lemon|1587|58', 'lime|1593|67', 'nectarine|1611|140', 'apricot|1498|35', 'fig|1711|50', 'date|1710|8', 'medjool date|5401|24',
    'raisin|1745|40|0.5', 'prune|1742|40|10', 'dried apricot|1507|35|4', 'dried cranberry,craisin|5390|40', 'cranberry|1538|50|1', 'blackberry|1515|75|5', 'pomegranate|1667|87', 'lychee|1596|95|10',
    'clementine|5956|74', 'mandarin,mandarin orange,tangerine|1623|88', 'applesauce,apple sauce|1701|125', 'unsweetened applesauce|1700|125', 'passion fruit|1630|18', 'rhubarb|1748|60',
    'beet|2501|85', 'raw beet|2500|85', 'pickled beet|2476|85', 'squash,winter squash|2306|105', 'butternut squash|2452|105', 'acorn squash|2449|105', 'spaghetti squash|2459|80', 'turnip|2262|80', 'rutabaga|2445|90', 'radish|2443|45|5', 'daikon|2196|60',
    'parsnip|2407|80', 'leek|2397|60', 'artichoke|2365|120', 'fennel|2350|45', 'swiss chard,chard|2053|90', 'snow pea,snap pea,sugar snap pea|2146|80|3', 'pickle,dill pickle|2495|65', 'sweet pickle|2337|35', 'bean sprout|2008|55', 'creamed corn|2389|125',
    'cheddar,cheddar cheese|119|30', 'gouda,gouda cheese|109|30', 'brie,brie cheese|20|30', 'blue cheese|18|30', 'goat cheese|98|30',
    'ice cream,vanilla ice cream|4163|70', 'chocolate ice cream|4288|70', 'strawberry ice cream|4289|70', 'frozen yogurt,frozen yogourt|164|90', 'eggnog|55|260', 'whipped cream|6639|15',
    'chocolate milk|70|264', 'skim milk|114|259', 'myfitonemilk|63|258', 'myfittwomilk,partly skimmed milk|61|258', 'myfitwholemilk,whole milk,homogenized milk,homo milk|113|258', 'myfithalfcream|150|15', 'buttermilk|124|259', 'kefir|6291|175',
    'veal|3508|75', 'ground veal|3562|75', 'pork rib,back rib,baby back rib|1894|100', 'duck|665|75', 'goose|672|75', 'rabbit|3593|75', 'bison|3572|75', 'ground bison,bison burger|5716|75', 'venison,deer,deer meat|3580|75', 'ground venison|5729|75',
    'moose,moose meat|3588|75', 'elk,elk meat|3582|75', 'caribou|3578|75', 'liver,beef liver|2657|75', 'corned beef|2791|75', 'pastrami|2792|55', 'salami|1200|30', 'pepperoni|7164|30', 'bologna|7287|30',
    'chicken drumstick,drumstick|845|52', 'tilapia|5967|75', 'halibut|3012|75', 'haddock|3199|75', 'sole,flounder|3007|75', 'trout,rainbow trout|3187|75', 'arctic char|5838|75', 'mackerel|3022|75', 'herring|3015|75', 'pickled herring|3016|45',
    'pickerel,walleye|3151|75', 'perch|3035|75', 'pike|3037|75', 'whitefish|3169|75', 'anchovy|2985|20|4', 'crab|3097|75', 'lobster|3210|75', 'scallop|3213|75|15', 'mussel|3116|75|8', 'clam|3111|75|10', 'oyster|3120|75|15', 'raw oyster|3118|75|15', 'octopus|3176|75', 'calamari,fried calamari|3126|75', 'fish stick|3006|28',
    'croissant|3882|57', 'muffin,blueberry muffin|3916|113', 'chocolate chip muffin|6632|113', 'carrot muffin|6631|113', 'cream of wheat|1400|240', 'rice cake|4124|9', 'popcorn,air popped popcorn|4110|16', 'potato chip,chip,crisp|4407|50|2', 'tortilla chip|4127|50|2.5', 'pretzel|4394|50|3',
    'cheerio|1475|30', 'honey nut cheerio|1256|30', 'shredded wheat|1279|45', 'bran flake|1232|30', 'barley|4486|125', 'couscous|4490|125', 'bulgur|4489|125', 'millet|4492|125', 'naan,naan bread|6606|90', 'rye bread,rye toast|4065|35', 'bannock|4082|75',
    'sunflower seed|2528|30', 'pistachio|2588|30|0.7', 'hazelnut|2567|30|1.3', 'macadamia nut,macadamia|4976|30|2.5', 'pine nut|2586|20', 'brazil nut|2544|30|5', 'chestnut|2594|50|8', 'almond butter|2605|32', 'mixed nut|2577|30', 'trail mix|4130|40',
    'chocolate,milk chocolate,chocolate bar|4186|40', 'dark chocolate|6673|40', 'brownie|3804|56', 'chocolate chip cookie,cookie|3812|15', 'oatmeal cookie|3831|18', 'cheesecake|3800|125', 'apple pie|3941|150', 'pumpkin pie|4058|150', 'butter tart|6621|65', 'vanilla pudding|4254|125', 'chocolate pudding,pudding|4237|125', 'rice pudding|4247|125',
    'jello,jelly dessert|4230|140', 'marshmallow|4183|7', 'jelly bean|4176|30|3', 'gumdrop,jujube|4174|30|4', 'caramel|4143|10',
    'apple juice|1495|262', 'grape juice|1576|267', 'cranberry cocktail,cranberry juice cocktail|2956|267', 'cranberry juice|5593|267', 'grapefruit juice|1716|261', 'tomato juice|2464|257', 'clamato|2868|255', 'lemonade|2893|262',
    'water,tap water,bottled water|2933|250', 'sparkling water,mineral water|2918|250', 'meatball|7424|28',
    'tea,black tea,green tea|2909|250', 'herbal tea|2916|250', 'iced tea,ice tea|4908|259', 'latte,caffe latte|6704|250', 'chai latte|6703|250', 'hot chocolate,hot cocoa,cocoa|71|264', 'ginger ale|2855|355', 'root beer|2861|355', 'sports drink,gatorade|5962|355', 'energy drink|7175|250', 'coconut water|7224|254',
    'beer|2943|341', 'light beer|2835|341', 'wine|2849|142', 'red wine|2850|142', 'white wine|2852|142', 'vodka|2846|43', 'rum|2845|43', 'whisky,whiskey,rye whisky|2844|43',
    'relish|2340|15', 'barbecue sauce,bbq sauce|1017|35', 'ranch,ranch dressing|5330|30', 'italian dressing|532|30', 'brown sugar|4317|5', 'molasses|4299|20', 'pancake syrup,table syrup|4328|40',
    'edamame|2209|80', 'lima bean|2004|90', 'navy bean|3384|95', 'split pea|3395|100', 'refried bean|3314|130', 'egg white|6605|33', 'egg yolk|6718|17', 'boiled egg,hard boiled egg|130|50', 'omelette,omelet|133|120',
    'baked potato|2478|170', 'onion ring|4656|85|10', 'chicken noodle soup|935|250', 'split pea soup,pea soup|7406|250'
  ];
  // Words that don't change which food it is
  var PLAIN = /^(fresh|plain|ripe|raw|cooked|grilled|baked|broiled|roasted|roast|steamed|boiled|poached|chopped|sliced|diced|cubed|glass|glasses|can|cans|bottle|bottles|mug|mugs|pint|small|medium|large|whole|seedless|organic|homemade|store|bought)$/;
  var AMOUNT = /^[\d\s./]*(cups?|g|grams?|kg|oz|ounces?|tbsp|tablespoons?|tsp|teaspoons?|ml|slices?|pieces?|servings?|small|medium|large)?\b\s*(of\s+)?/;
  var LEAD = /^\s*(and|plus|with|a|an|some|i|had|ate)\s+/;
  function key(s, keep) { return toks528(s).filter(function (w) { return keep || !PLAIN.test(w); }).map(function (w) { return w.replace(/ie$/, 'y').replace(/oe$/, 'o'); }).join(' '); }
  var codes = {};
  LIST.forEach(function (l) { var p = l.split('|'); p[0].split(',').forEach(function (n) { codes[key(n, true)] = [+p[1], +p[2], +p[3] || 0]; }); });
  function find(s) { return codes[key(s, true)] || codes[key(s)] || null; }
  // In search, the everyday match comes first ("grapes" listed grapefruit above ordinary grapes)
  var rank = cnfRank5921;
  window.cnfRank5921 = cnfRank5921 = function (q, list) {
    var out = rank.apply(this, arguments), c = find(q), top = c && (list || []).filter(function (x) { return Number(x.food_code) === c[0]; })[0];
    return top ? [top].concat(out.filter(function (x) { return x !== top; })) : out;
  };
  function bare(seg) {
    var t = seg.toLowerCase().replace(/-/g, ' '), was;
    do { was = t; t = t.replace(LEAD, ''); } while (t !== was);
    return t.replace(AMOUNT, '').trim();
  }
  function cup(r, piece) {
    var m = servings(r).filter(function (x) { return /^250\s?ml\b/i.test(x.measure_name); })[0];
    return m ? Math.round(m.conversion_factor_value * 100) : piece;
  }

  // ---------- 3. amounts ----------
  var NUM = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  var tidy = function (n) { return String(Math.round(n * 1000) / 1000); };
  // Grams each for small foods in the app's own list: "7 almonds" was 7 handfuls.
  var EACH = { almond: 1.2, cashew: 1.6, walnut: 4, pecan: 2, peanut: 1, strawberry: 12, blueberry: 1.4, raspberry: 1.9, olive: 4, shrimp: 6, prawn: 6, 'chicken nugget': 16, nugget: 16, 'cherry tomato': 17, 'grape tomato': 8, cracker: 3, 'soda cracker': 3, 'french fry': 5, fry: 5, perogy: 28, pierogy: 28, pierogi: 28 };
  var EACHKEY = {}; Object.keys(EACH).forEach(function (n) { EACHKEY[key(n, true)] = EACH[n]; });
  // A can of cola is its own "cup" in the food list, so millilitres count as grams there.
  function volume(ml, seg) { var f = safe(function () { return findLocal(seg.toLowerCase()); }); return f && f[5] > 275 && !find(bare(seg)) ? tidy(ml) + ' g' : tidy(ml / 250) + ' cup'; }
  function safe(f) { try { return f(); } catch (e) { return null; } }
  function known(s) { return foods.some(function (f) { return f[7].split('|').some(function (a) { return safe(function () { return new RegExp('\\b' + a + '\\b').test(s); }); }); }); }
  function segment(seg) {
    var out = seg.replace(/(\d+(?:\.\d+)?)\s*(?:ml|millilit(?:re|er)s?)\b/gi, function (m, n) { return volume(+n, seg.replace(m, '')); })
      .replace(/(\d+(?:\.\d+)?)\s*(?:l|lit(?:re|er)s?)\b/gi, function (m, n) { return volume(n * 1000, seg.replace(m, '')); });
    var s = bare(out), m = out.match(/^\s*(?:i |had |ate )*(\d+)\s+[a-z]/i), each = EACHKEY[key(s)];
    if (each && m && m[1] >= 2 && !AMOUNT.exec(out.trim().toLowerCase())[1]) return out.replace(m[1], tidy(m[1] * each) + ' g');
    // "2 apples": the food list only has "apple"
    if (s && !find(s) && !known(s) && !safe(function () { return namedMeal5335(s); }) && (foods.some(function (f) { return f[7].split('|').some(function (a) { return key(a, true) === key(s, true); }); }) || !worldMatch528(s, true))) {
      var ends = [[/ies(\s*)$/i, 'y$1'], [/s(\s*)$/i, '$1'], [/es(\s*)$/i, '$1']];
      for (var i = 0; i < ends.length; i++) { var one = out.replace(ends[i][0], ends[i][1]); if (one !== out && known(one.toLowerCase())) return one; }
    }
    return out;
  }
  function amounts(t) {
    return t.replace(/\b(\d+|one|two|three|four|five|six)\s+and\s+(?:a\s+half|half(?:\s+a)?|1\/2)\b/gi, function (m, n) { return (NUM[n.toLowerCase()] || +n) + 0.5; })
      .replace(/(\d)\s*per ?cent\b/gi, '$1%').replace(/\b1\s?%\s*milk\b/gi, 'myfitonemilk').replace(/\b2\s?%\s*milk\b/gi, 'myfittwomilk').replace(/\b3(\.25)?\s?%\s*milk\b/gi, 'myfitwholemilk').replace(/\bhalf[ -](and|&)[ -]half\b/gi, 'myfithalfcream')
      .replace(/\bhalf (?:a|an|of an?) (?=[a-z])/gi, '0.5 ')
      .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b(?=\s+[a-z])/gi, function (w) { return NUM[w.toLowerCase()]; })
      .replace(/(\d+(?:\.\d+)?)\s*fl(?:uid)?\.?\s*(?:oz|ounces?)\b/gi, function (m, n) { return tidy(n * 29.57) + ' ml'; })
      .replace(/(\d+(?:\.\d+)?)\s*(?:lbs?|pounds?)\b/gi, function (m, n) { return tidy(n * 453.6) + ' g'; })
      .replace(/(\d)(kg|kilograms?|g|grams?|oz|ounces?|cups?|tbsp|tsp)\b/gi, '$1 $2')
      .split(/(,|;|\band\b|\bwith\b|\bplus\b|\n)/i).map(function (x, i) { return i % 2 ? x : segment(x); }).join('');
  }

  var usda = worldMatch528;
  window.worldMatch528 = worldMatch528 = function (text) { 
    if (data && find(text)) return null;
    // "meatballs" found meatball soup and "sandwiches" a salad dressing: no match is better than another food
    var m = usda.apply(this, arguments), odd = m && !m.approx && String(m.row[0]).match(/\b(soup|pie|sauce|juice|nectar|dressing|souffle|tonic|cookie|gravy)\b/ig);
    return odd && odd.some(function (w) { return !new RegExp(w, 'i').test(text); }) ? null : m;
  };

  var base = parse;
  window.parse = parse = async function () {
    var box = $('mealtext'), text = box ? box.value : '', added = {}, out;
    var t = amounts(text), have = text.trim() ? await load() : null;
    if (box && t !== text) box.value = t;
    if (have) {
      t.split(/,|;|\band\b|\bwith\b|\bplus\b|\n/i).forEach(function (seg) {
        var s = bare(seg), c = s && find(s), r = c && data.by[c[0]]; if (!r) return;
        var g = c[2] && /^\D*\d+\s+(?!\d|servings?\b)/.test(seg) ? c[2] : c[1]; // "10 grapes"
        var f = [r[1], r[2], r[3], r[4], r[5], cup(r, c[1]), g, s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')];
        added[r[1]] = r; foods.unshift(f); (added.list = added.list || []).push(f);
      });
    }
    try { out = await base.apply(this, arguments); }
    finally {
      if (box) box.value = text;
      if (added.list) {
        added.list.forEach(function (f) { var i = foods.indexOf(f); if (i >= 0) foods.splice(i, 1); });
      }
    }
    draft.forEach(function (x) {
      if (x.g > 0) x.g = Math.round(x.g * 10) / 10;
      var own = window.foodValues720 && foodValues720[x.name]; // MyFit's own food with Health Canada values
      if (own && Math.abs(x.k - own[1]) < 0.01 && /^(Generic estimate|Prepared food estimate)/.test(x.source || '')) { x.source = 'Health Canada CNF'; added.fix = 1; }
      if (/USDA/.test(x.source || '') && /typical estimate/.test(x.name)) { x.source = 'Whole-dish estimate · typical recipe'; added.fix = 1; }
      if (/USDA/.test(x.source || '') && /Canadian Nutrient File/.test(x.name)) { x.source = 'Whole-dish estimate · Health Canada CNF'; added.fix = 1; }
    });
    if (added.fix && !added.list) drawDraft();
    if (added.list) {
      draft.forEach(function (x) {
        var r = added[x.name]; if (!r || !Array.isArray(r) || x.cnf) return;
        x.cnf = r[0]; if (r[6] != null) x.fibre = r[6];
        if (/fried/.test(r[1])) { x.k = r[2]; x.f = r[5]; delete x.uncertainty; delete x.assumption; } // its oil is already counted
        if (/raw/.test(r[1]) && /^Raw weight/.test(x.review || '')) delete x.review;
        x.source = Math.abs(x.k - r[2]) < 0.01 ? 'Health Canada CNF' : 'Health Canada CNF · cooking oil added';
      });
      drawDraft();
    }
    return out;
  };

  // ---------- 4. smaller barcode lookups ----------
  var FIELDS = 'code,product_name,product_name_en,brands,nutriments,serving_quantity,serving_quantity_unit,countries_tags', get = window.fetch;
  window.fetch = function (u) {
    if (typeof u === 'string' && /^https:\/\/world\.openfoodfacts\.org\/api\/v[02]\/product\/\d+\.json$/.test(u)) arguments[0] = u + '?fields=' + FIELDS;
    return get.apply(this, arguments);
  };

  setTimeout(load, 5000);
  window.cnf719 = { load: load, find: find, amounts: amounts, list: LIST, row: function (c) { return data && data.by[c]; } };
})();
