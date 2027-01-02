/* Rep Your World 7.55.0 - Typed food: the whole dish, and a fair amount.
   "steak tacos" was logged as 150 g of steak: the old matcher took the longest food it knew anywhere in the words and
   dropped the rest. Many foods also counted 100 g when no amount was typed (100 g of honey, of garlic, of pepper).
   Now each typed food is looked up as a whole, in this order:
     1. foods-dishes.1.json: about 540 dishes, each matched BY HAND to Health Canada's Canadian Nutrient File, or to the
        USDA's FNDDS when Health Canada has no such dish. It also gives the usual amount and the weight of one piece.
     2. the everyday foods already matched by hand in cnf.js
     3. the app's own foods, but only when nothing typed is left over
     4. a careful search of both official lists: every typed word must be in the name, and nothing important extra
     5. several foods typed together ("chicken rice broccoli"), or the closest dish, saying what was not counted
     6. nothing: ask for the label. One ingredient is never used in place of a dish.
   Usual amounts are Health Canada's: its serving for that food, or its "Table of Reference Amounts for Food".
   The result goes through the app's own parser, so cooking oil, raw weights and fibre work as before. */
(function () {
  'use strict';
  if (typeof parse !== 'function' || typeof foods === 'undefined' || !window.cnf719 || typeof worldLoad528 !== 'function') return;
  var $id = function (x) { return document.getElementById(x); };

  // ---------- words ----------
  var KEEP_S = /^(hummus|asparagus|couscous|swiss|molasses|octopus|bass|citrus|jus|gras|grass|plus|brussels|bulgogi|quiche|lays|fries|us|haas|ros|gyros|las|schnapps|watercress|cress|cordless|boneless|skinless|seedless|sugarless)$/;
  function one(w) {
    if (w === 'fries') return 'fry'; if (w === 'gyros') return 'gyro'; if (w === 'loaves') return 'loaf'; if (w === 'leaves') return 'leaf';
    if (!KEEP_S.test(w) && w.length > 3) {
      if (/ies$/.test(w)) w = w.length > 4 ? w.slice(0, -3) + 'y' : w.slice(0, -1);
      else if (/(ch|sh|ss|x|zz)es$/.test(w)) w = w.slice(0, -2);
      else if (/oes$/.test(w)) w = w.slice(0, -2);
      else if (/[^s]s$/.test(w)) w = w.slice(0, -1);
    }
    return w.length > 4 && /ie$/.test(w) ? w.slice(0, -2) + 'y' : w;
  }
  var SAME = { popeye: 'fried', kfc: 'fried', redbull: 'red bull', yogourt: 'yogurt', yoghurt: 'yogurt', doughnut: 'donut', omelet: 'omelette', omlette: 'omelette', omelete: 'omelette', mayo: 'mayonnaise', bbq: 'barbecue', barbeque: 'barbecue', barbequed: 'barbecue', barbecued: 'barbecue', veggy: 'vegetable', veg: 'vegetable', veggie: 'vegetable', prawn: 'shrimp', chilli: 'chili', chile: 'chili', pierogi: 'perogy', pierogy: 'perogy', pirogy: 'perogy', perogi: 'perogy', hashbrown: 'hash brown', cheeseburger: 'cheeseburger', oj: 'orange juice', hotdog: 'hot dog', yoghourt: 'yogurt', vegetarian: 'vegetarian', fillet: 'filet', spag: 'spaghetti', houmous: 'hummus', hommus: 'hummus', humus: 'hummus', whisky: 'whiskey', aubergine: 'eggplant', courgette: 'zucchini', garbanzo: 'chickpea', tuscan: 'tuscan', nugs: 'nugget', avo: 'avocado', sammy: 'sandwich', sandwhich: 'sandwich', sandwitch: 'sandwich', brocolli: 'broccoli', tomatoe: 'tomato', potatoe: 'potato', expresso: 'espresso', capuccino: 'cappuccino', cappucino: 'cappuccino', fettucine: 'fettuccine', fettucini: 'fettuccine', fettuccini: 'fettuccine', linguini: 'linguine', lasagne: 'lasagna', zoodle: 'zucchini noodle', roasted: 'roast', toasted: 'toasted', scramble: 'scrambled', mash: 'mashed', porkchop: 'pork chop', cornflake: 'corn flake', popsicle: 'popsicle', ramyun: 'ramen', ramyeon: 'ramen', weiner: 'wiener', frankfurter: 'hot dog', halibut: 'halibut', catsup: 'ketchup', coca: 'coca', guac: 'guacamole', choc: 'chocolate', sarnie: 'sandwich', hoagie: 'sub', hoagy: 'sub', stirfry: 'stir fry', stirfried: 'stir fry', shawerma: 'shawarma', shwarma: 'shawarma', falafal: 'falafel', felafel: 'falafel', daal: 'dal', dhal: 'dal', dahl: 'dal', lentil: 'lentil', mozza: 'mozzarella', parm: 'parmesan', parmigiana: 'parmesan', parmigiano: 'parmesan', mushroom: 'mushroom', quesedilla: 'quesadilla', quesidilla: 'quesadilla', beyond: 'plant based', poboy: 'sub' };
  var TABLE = 'potato';
  var FILL = /^(of|the|a|an|some|my|i|ate|had|have|eaten|drank|just|about|around|like|for|in|at|from|to|then|also|extra|few|bit|little|lot|lots|served|serving|portion|order|plate|plates|bowl|glass|glasses|mug|cup|cups|piece|pieces|whole|fresh|plain|ripe|organic|homemade|home|made|leftover|hot|warm|cold|sliced|diced|chopped|shredded|cubed|boneless|skinless|seedless|store|bought|tasty|delicious|nice|good|regular|normal|medium|rare|well|done|cooked|freshly|fresh|restaurant|takeout|takeaway|small|large|big|mini|huge|giant|single|size|sized|style|traditional|classic|authentic|standard|basic|simple|healthy|lean|extra|premium|halal|kosher|subway|tim|horton|starbuck|mcdonald|mcdonalds|wendy|costco|kirkland|harvey|brand|free|range|grass|fed|wild|caught|farmed|local|natural|lightly|salted|unsalted|seasoned|marinated|spicy|mild|creamy|crispy|crunchy|juicy|tender|soft|fluffy|toasted|breakfast|lunch|dinner|snack|today|morning|tonight|afternoon|evening|meal|food|approx|approximately|roughly|maybe|probably|both|each|per|day|dish|combo|homestyle|handful|scoop|slice|grande|venti|tall|can|canned|bottle|bottled|pack|package|packet|bag|box|container|tub|jar|stick|stalk|clove|head|strip|filet|link|patty|ear|wedge|cube|cubes|chunk|chunks|drizzle|dollop|splash|sprinkle|pinch|dash|side)$/;
  var PREP = /^(raw|dry|uncooked|fried|grilled|baked|boiled|roast|steamed|broiled|poached|sauteed|seared|smoked|bbq|barbecue|deep|pan|air)$/;
  // Words that change what the food is: never dropped without saying so
  var ELSE = /^(chia|acai|lentil|chickpea|almond|coconut|cauliflower|zucchini|poke|festival)$/; // these make it a different food
  var KIND = { sugarless: 'sugar-free', nonfat: 'fat-free', low: 'the low kind', plant: 'plant-based' };
  var CHANGE = /^(diet|zero|light|lite|sugarless|fat|low|reduced|nonfat|sugarless|skim|vegan|vegetarian|keto|gluten|carb|calorie|decaf|unsweetened|meatless|plant|based|protein|high)$/;
  function text(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`´]/g, "'")
      .replace(/½/g, ' 1/2').replace(/¼/g, ' 1/4').replace(/¾/g, ' 3/4').replace(/⅓/g, ' 1/3').replace(/⅔/g, ' 2/3').replace(/⅛/g, ' 1/8').replace(/[“”"]/g, ' ').replace(/[–—]/g, '-');
  }
  function words(s) {
    var out = [];
    text(s).replace(/'s\b/g, '').replace(/'/g, '').replace(/[^a-z0-9%]+/g, ' ').replace(/\bstir fried\b/g, 'stir fry').replace(/\b(sugar free|zero sugar|no added sugar|no sugar added|no sugar|0 sugar)\b/g, 'sugarless').replace(/\b(fat free|non fat|zero fat|0% fat|0 fat)\b/g, 'nonfat').replace(/\bskin on\b|\bbone in\b/g, ' ').replace(/(^| )(and )?(?:sweet )?peppers\b/g, '$1$2bell pepper').replace(/\b(bell|red|green|yellow|orange) bell pepper/g, '$1 pepper').replace(/\b(hot|chili|chilli|jalapeno|banana|stuffed|serrano) bell pepper/g, '$1 pepper').trim().split(' ').forEach(function (w) {
      if (!w || /^(and|with|on|n|amp)$/.test(w)) return; w = SAME[w] || SAME[one(w)] || one(w); w.split(' ').forEach(function (x) { out.push(x); });
    });
    return out;
  }
  var ord = function (a) { return a.join(' '); }, set = function (a) { return a.slice().sort().filter(function (x, i, l) { return x !== l[i - 1]; }).join(' '); };

  // Same food, said differently. Only used when the plain words find nothing.
  var MEAT = { steak: 'beef', 'ground beef': 'beef', sirloin: 'beef', brisket: 'beef', barbacoa: 'beef', asada: 'beef', carnita: 'pork', cod: 'fish', tilapia: 'fish', haddock: 'fish', mahi: 'fish', halibut: 'fish', swiss: 'cheese', cheddar: 'cheese', mozzarella: 'cheese', provolone: 'cheese', havarti: 'cheese', gouda: 'cheese', brie: 'cheese', feta: 'cheese', jack: 'cheese', mince: 'beef', hamburger: 'beef', vegetarian: 'vegetable', meatless: 'vegetable', cauliflower: 'vegetable', penne: 'pasta', linguine: 'pasta', rigatoni: 'pasta', rotini: 'pasta', ziti: 'pasta', fusilli: 'pasta', fettuccine: 'pasta', macaroni: 'pasta', noodle: 'pasta', spaghetti: 'pasta', marinara: 'tomato', tomato: 'vegetable', mushroom: 'vegetable', spinach: 'vegetable', pepper: 'vegetable', onion: 'vegetable', lettuce: '', zucchini: 'vegetable', wiener: 'sausage', bacon: 'bacon', tater: 'potato', burger: 'hamburger', hoagie: 'sub', baguette: 'sandwich', panini: 'sandwich', toasty: 'sandwich', turkey: 'turkey', prosciutto: 'ham' };
  // Dishes that have their filling inside them, and foods that sit beside it on the plate
  var DISH = /^(taco|burrito|quesadilla|fajita|enchilada|sandwich|sub|wrap|burger|hamburger|cheeseburger|pizza|omelette|lasagna|casserole|curry|stew|chili|soup|chowder|pie|dumpling|ravioli|tortellini|alfredo|chowmein|mein|thai|sushi|maki|kebab|shawarma|gyro|donair|roti|patty|samosa|biryani|risotto|paella|jambalaya|pancake|waffle|muffin|cake|cookie|smoothie|smoothy|shake|milkshake|bagel|melt|calzone|nacho|fry|poutine|dip|roll|ball|loaf|meatloaf|parmesan|stroganoff|cutlet|nugget|finger|strip|wing|benedict|tart|donut|croissant|scone|brownie|browny|bar|cracker|chip|cereal|latte|cappuccino|mocha|tea|coffee|juice|soda|pop|beer|wine|milk|sauce|dressing|gravy|butter|oil|syrup|jam|jelly|flour|powder|broth|stock|bread|spread|jerky|candy|pudding|yogurt|cheese|cream|crumble|crisp|square|sausage|stuffing|scramble|hash|skewer|ramen|pho|bun|biscuit)$/;
  var BESIDE = /^(bagel|rice|pasta|salad|bowl|potato|vegetable|toast|noodle|bean|egg|broccoli|quinoa|spinach|oatmeal)$/;
  // No plural meant: "fries" is one portion, "a salad" is not two
  var MASS = /^(fry|nacho|chip|oat|bean|vegetable|green|noodle|lentil|pea|grit|chickpea|mushroom|sprout|onion|carrot|pepper|potato|tomato|snack|leftover|rib|rice|seed|nut|curd|crisp|flake|bran|snicker|date|mm|trinidouble)$/;

  // The app's own foods: usual amount | 250 ml | one piece. Blank keeps what it had. Before, most of these were 100|100|100.
  var OWN = ('apple||132|182;banana||158|118;orange||190|131;avocado|150|243|150;strawberries|140|160|12;raspberries|125|130|2;blueberries|140|153|1.4;mango|207|174|207;peach|150|163|150;pear|178|148|178;pineapple|140|174|84;' +
    'honey|20|358|;sugar|4|211|;maple syrup|80|333|;jam|20|338|;ketchup|15|260|;mayonnaise|15|232|;mustard|5|260|;hot sauce|5|250|;salsa|60|274|;gravy|60|252|;sour cream|30|243|;heavy cream|15|252|;soy sauce|17|270|;vinegar|15|252|;fish sauce|15|300|;gochujang|20|300|;chili bean paste|15|280|;miso|17|290|;tahini|15|254|;lemon juice|15|258|;lime juice|15|258|;salsa verde|60|254|;tomato pasta sauce|125|272|;coconut milk|60|239|;hummus|30|260|;' +
    'butter|10|240|;olive oil|14|228|;sesame oil|14|230|;avocado oil|14|230|;peanut butter|15|273|;cream cheese|30|245|;parmesan|15|106|;feta|30|158|;mozzarella|30|119|;ricotta|60|260|;paneer|50|150|;cheddar cheese|30|119|;cheese slice|21||21;swiss cheese|30|114|;cheese curds|60|120|;' +
    'almonds|30|151|1.2;walnuts|30|124|4;cashews|30|145|1.6;peanuts|30|154|1;pecans|30|105|1.5;pumpkin seeds|30|137|;hemp seeds|30|160|;olives|15|142|4;capers|9|145|;' +
    'garlic|4|144|3;ginger|4|101|;green onion|15|106|15;onion|85|169|110;basil|4|45|;parsley|4|63|;cilantro|4|17|;dill|1|9|;cumin|1|102|;turmeric|1|115|;garam masala|1|105|;thyme|1|45|;oregano|1|48|;cinnamon|1|132|;curry powder|2|107|;chili powder|2|130|;cardamom|1|98|;black pepper|0.5|114|;cloves|0.5|111|;sumac|1|110|;berbere|2|110|;baking powder|4|230|;chipotle|10|250|10;serrano pepper||111|6;nori|3||3;breadcrumbs|30|114|;' +
    'kidney beans|130|187|;black beans|130|182|;chickpeas|130|173|;pinto beans|130|181|;white beans|130|189|;fava beans|130|180|;black eyed peas|130|174|;split peas cooked|130|207|;lentils|130|209|;green beans|85|132|5;peas|85|169|;corn|85|174|;carrots|85|165|61;carrot|85|135|61;celery|85|128|40;cabbage|85|94|;cooked cabbage|85|159|;zucchini|85|190|;eggplant|85|105|;okra|85|169|11;pumpkin|120|259|;collard greens|85|201|;cauliflower|85|131|;asparagus|85|190|16;brussels sprouts|85|165|21;broccoli|85|165|;spinach|85|32|;kale|85|71|;bok choy|85|180|;arugula|20|21|;lettuce|85|38|;tomato|85|190|123;cucumber|85|126|301;mushrooms|85|74|18;bell pepper|85|157|119;mixed vegetables|85|192|;nopales|85|157|;soybean sprouts|85|99|;sauerkraut|30|150|;sautéed greens|85|190|;kimchi|30|150|;' +
    'pasta|215|148|;cooked spaghetti|215|148|;egg noodles cooked|215|169|;soba cooked|215|120|;bulgur cooked|140|192|;quinoa|140|195|;white rice||167|;brown rice||206|;oats dry|40|85|;cereal|30|30|;granola|55|129|;' +
    'pita|60||60;roti|40||40;bannock|75||75;bread|35||35;tortilla|45||45;english muffin|57||57;burger bun|60||60;hot dog bun|50||50;baguette|75||60;kaiser roll|57||57;soda crackers|20||3;rice paper dry|20||10;' +
    'falafel|51||17;perogies|200||40;sliced ham|55||28;sausage|80||80;bacon|16||8;turkey bacon|16||8;peameal bacon|47||24;montreal smoked meat|55|;smoked salmon|55||;salt cod|85||;sardines|55||24;tuna|120|164|;shrimp|100|153|6;paneer|50|150|;' +
    'chicken drumsticks|||75;chicken wings|192||32;chicken fingers|100||46;nanaimo bar|40||40;butter tart|85||85;ketchup chips|50||;timbits|||15;pork rinds|30|15|;coconut grated|15|84|;cornmeal dry|30|146|;flour dry|30|132|;whole wheat flour|30|127|;chickpea flour|30|97|;rice flakes dry|40||;semolina dry|40||;greek yogurt|115|259|;skyr|115|259|;cottage cheese|115|239|;protein powder|30||30;donair|390||390;ackee canned|100||;scrambled eggs|122|232|61;tempeh|85|175|;tofu|150|266|;milk|258|258|;soy milk|258|258|;orange juice|262|262|;coffee black|250|250|;mashed potatoes|125|222|;coleslaw|85|127|;baked beans|134|268|;home fries|110|165|;sweet potato|110|211|130;potato|110|165|173;plantain|110|163|179;fried plantain|110|178|').split(';');
  var own = {}; OWN.forEach(function (l) { var p = l.split('|'); own[p[0]] = [+p[1] || 0, +p[2] || 0, +p[3] || 0]; });
  // Foods from the official lists that people type on their own: names | code | usual g | each g
  var MORE = ['cream,table cream|h151|15', 'cherry tomato|h2460|85|17', 'grape tomato|h2460|85|8', 'quarter chicken|h563|150||Quarter chicken|counted as about 150 g without the bone', 'halfchicken|h563|300||Half chicken|counted as about 300 g without the bone', 'babybel,mini babybel|h29|20|20', 'bao,bao bun,steamed bun,pork bao,char siu bao|uBao bun|100|100', 'coco bread|h3985|80|80|Coco bread|counted as a white bun', 'hardo bread,hard dough bread|h3713|35|35', 'powerade|uSports drink (Powerade)|355|355', 'sour cream onion chip|h4118|50|1.8', 'barbecue chip|h4117|50|1.8', 'sugar free red bull,sugar free energy drink,zero energy drink,monster zero|h7177|250|250', 'half half|h150|15', 'margarine|h7463|10', 'sesame seed|h2522|8', 'string cheese,cheese string|h110|21|21', 'vinegar,white vinegar|h14|15', 'apple cider vinegar,cider vinegar|h13|15', 'balsamic vinegar,balsamic|h6196|15', 'red wine vinegar|h6195|15', 'roast duck,peking duck|h663|100', 'duck breast|h4839|120|120', 'chicken sausage|h5681|75|75', 'turkey sausage|h7335|72|72', 'turkey breakfast sausage,chicken breakfast sausage|h7316|74|37', 'meat sauce,bolognese sauce,spaghetti meat sauce|uSpaghetti sauce with meat|130', 'vanilla greek yogurt|h6981|115', 'fruit greek yogurt,strawberry greek yogurt,blueberry greek yogurt,flavoured greek yogurt|h7471|115', 'duck egg|h88|70|70', 'egg white omelette|h6605|99', 'zucchini noodle|h2226|190', 'coconut oil|h420|14', 'vegetable oil,canola oil,oil|h451|14'];
  var SLICE = { cheese: 21, cheddar: 21, mozzarella: 21, swiss: 21, ham: 28, turkey: 28, beef: 28, salami: 10, pepperoni: 2, tomato: 20, onion: 14, cucumber: 7, avocado: 15, lemon: 8, lime: 8, apple: 15, orange: 20, watermelon: 280, pineapple: 84, bread: 35, toast: 35, bacon: 8 };
  // What people mean when it goes ON something, in grams
  var DRINK = /\b(coffee|tea|latte|espresso|decaf|matcha)\b/, CEREAL = /\b(cereal|oatmeal|oat|porridge|granola|cheerio|flake|bran|muesli|wheat|yogurt|parfait|skyr)\b/, BREAD = /\b(toast|bread|bagel|muffin|scone|biscuit|cracker|croissant|naan|roti|bun|crumpet|pancake|waffle|crepe)\b/, SALAD = /\bsalad\b/;
  var ON = { drink: { milk: 30, 'oat milk': 30, 'almond milk': 30, cream: 15, sugar: 4, honey: 7, 'maple syrup': 7, syrup: 15, lemon: 8, sweetener: 1, butter: 5 }, cereal: { milk: 125, 'almond milk': 125, 'oat milk': 125, berry: 70, blueberry: 70, strawberry: 70, raspberry: 70, granola: 30, honey: 20, sugar: 4, 'brown sugar': 5, nut: 15, almond: 15, walnut: 15, raisin: 15, 'peanut butter': 15, cinnamon: 1, 'maple syrup': 20, butter: 5 },
    bread: { butter: 5, avocado: 75, 'peanut butter': 15, 'almond butter': 15, cheese: 21, 'maple syrup': 80, syrup: 80, 'whipped cream': 15 }, salad: { dressing: 30, ranch: 30, 'olive oil': 14, feta: 30, cheese: 30, avocado: 75, chicken: 85, egg: 50, crouton: 10 }, any: { cheese: 30, lettuce: 20, tomato: 20, onion: 15, pickle: 15, mushroom: 30, bacon: 16, sauce: 15, butter: 10, lemon: 8, 'peanut butter': 15, 'almond butter': 15 } };

  // ---------- the lists ----------
  var byOrder = null, bySet = null, world = null, hc = null, vocab = null, names = null, job = null, dishes = null, mine = null, ours = {}, said = [], ready = false;
  function load() {
    return job = job || Promise.all([fetch('./foods-dishes.1.json').then(function (r) { if (!r.ok) throw Error('dishes'); return r.json(); }), cnf719.load(), worldLoad528(), fetch('./foods-ours.1.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })]).then(function (a) {
      if (!a[0] || !a[1] || !a[2]) throw Error('lists'); dishes = a[0]; hc = a[1]; world = a[2]; mine = a[3]; return build(); }).then(function () { return true;
    }).catch(function () { job = null; return false; });
  }
  function put(name, e) {
    var w = words(name), o = ord(w), s = set(w); if (!o) return;
    w.forEach(function (x) { vocab[x] = 1; });
    if (!byOrder[o]) byOrder[o] = e;
    if (e.from === 'dish' && !bySet[s] && s.split(' ').length === w.length) bySet[s] = e; // "pizza pepperoni", but not "pancakes, syrup" = pancake syrup
  }
  function add(l, from) {
    var p = l.split('|'); if (p[1] !== 'blank') p[0].split(',').forEach(function (n) { said.push(n); });
    var e = { code: p[1], typ: +p[2] || 0, each: +p[3] || 0, label: p[4] || '', note: p[5] || '', from: from };
    p[0].split(',').forEach(function (n) { put(n, e); });
  }
  var ownBy = {};
  // About 14,000 names, a few at a time, so the page never freezes
  function build() {
    said = []; byOrder = {}; bySet = {}; vocab = {}; names = {}; var todo = [];
    if (mine) own763(todo); // 7.63.0 first, so they win over "blank"
    dishes.forEach(function (l) { todo.push([add, l, 'dish']); }); MORE.forEach(function (l) { todo.push([add, l, 'dish']); });
    cnf719.list.forEach(function (l) { var p = l.split('|'); todo.push([add, [p[0], 'h' + p[1], p[2], p[3] || ''].join('|'), 'list']); });
    foods.forEach(function (f) { todo.push([ownFood, f]); });
    Object.keys(SLICE).concat(Object.keys(MEAT)).forEach(function (x) { vocab[x] = 1; });
    world.forEach(function (r) { names[r[0]] = r; todo.push([official, r, r[0]]); }); hc.rows.forEach(function (r) { todo.push([official, r, r[1]]); });
    return new Promise(function (done) {
      var i = 0; (function step() {
        var end = performance.now() + 12; while (i < todo.length && performance.now() < end) { var t = todo[i++]; t[0](t[1], t[2]); }
        if (i < todo.length) setTimeout(step, 0); else { ready = true; done(); }
      })();
    });
  }
  /* 7.63.0 foods-ours.1.json: dishes the official lists don't have, worked out from Health Canada ingredients ("our estimate"), and
     the restaurants whose own published table could be read. */
  function own763(todo) {
    ours = {}; var reg = function (names, o) { var c = 'o' + o.label; ours[c] = o; todo.push([add, [names, c, o.typ, o.each, o.label, o.note].join('|'), 'dish']); };
    mine.recipes.forEach(function (l) {
      var p = l.split('|'), sum = 0, v = [0, 0, 0, 0, 0], ok = true, parts = p[4].split(',').map(function (x) { var y = x.split(':'), r = hc.by[+y[0]], g = +y[1]; if (!r) { ok = false; return null; } sum += g; for (var i = 0; i < 5; i++) v[i] += (r[i + 2] || 0) * g / 100; return [r, g]; });
      if (ok) reg(p[0], { label: p[2], note: p[3], typ: sum, each: +p[1] || 0, v: v.map(function (x) { return Math.round(x / sum * 1e4) / 100; }), parts: parts });
    });
    mine.links.forEach(function (l) { todo.push([add, l, 'dish']); });
    mine.chains.forEach(function (ch) { ch.items.forEach(function (l) {
      var p = l.split('|'), g = +p[1]; reg(p[0], { label: p[3], note: '', typ: g, each: +p[2] || 0, v: p[4].split(',').map(function (x) { return Math.round(x / g * 1e4) / 100; }), src: ch.src });
    }); });
  }
  function ownFood(f) {
    said.push(f[0]); String(f[7] || '').split('|').forEach(function (n) { if (n) said.push(n); });
    var e = { code: 'local:' + f[0], typ: 0, each: 0, label: '', note: '', from: 'own' };
    [f[0]].concat(String(f[7] || '').split('|')).forEach(function (n) { if (n) put(n, e); }); ownBy[f[0]] = f;
  }
  function official(r, name) { r.w = rowWords(name); r.w.all.forEach(function (x) { vocab[x] = vocab[x] || 2; }); }
  // A full record of one official or own food
  function food(e, used) {
    var c = e.code, r;
    if (c === 'blank') return { blank: 1, used: used, from: e.from };
    if (c[0] === 'o' && ours[c]) { r = ours[c];
      return { label: e.label, name: e.label, official: e.label, k: r.v[0], p: r.v[1], c: r.v[2], f: r.v[3], fibre: r.parts ? r.v[4] : null, typ: e.typ, each: e.each, cup: 0, mine: c, parts: r.parts, chain: r.src, note: e.note, from: e.from, used: used }; }
    if (c.indexOf('local:') === 0) {
      r = ownBy[c.slice(6)]; if (!r) return null; var o = own[r[0]] || [0, 0, 0];
      return { name: r[0], official: r[0], k: r[1], p: r[2], c: r[3], f: r[4], typ: e.typ || o[0] || r[6], each: e.each || o[2] || 0, cup: o[1] || (r[5] !== 100 || !o[0] ? r[5] : 0), own: r[0], note: e.note, from: e.from, used: used };
    }
    if (c[0] === 'h') {
      r = hc.by[+c.slice(1)]; if (!r) return null;
      var cup = 0, m; for (var i = 0; i < r[7].length && !cup; i += 2) { m = hc.units[r[7][i]]; if (/^250\s?ml\b/i.test(m) && !/yields|whipped/.test(m)) cup = r[7][i + 1] * 100; }
      return { label: e.label, name: e.label || tidyName(r[1]), official: r[1], k: r[2], p: r[3], c: r[4], f: r[5], fibre: r[6], typ: e.typ || cup || 100, each: e.each, cup: cup, cnf: r[0], note: e.note, from: e.from, used: used };
    }
    r = names[c.slice(1)]; if (!r) return null;
    return { label: e.label, name: e.label || tidyName(r[0]), official: r[0], k: r[1], p: r[2], c: r[3], f: r[4], fibre: r[9], typ: e.typ || r[5] || r[6] || 100, each: e.each, cup: r[6] * 250 / 240, usda: 1, note: e.note, from: e.from, used: used };
  }
  function tidyName(s) { return s.replace(/, (NFS|NS as to[^,]*)/g, '').replace(/^Fast foods, (entree, |side dish, |mexican, |breakfast, |sandwiches and burgers, )?/, '').replace(/^./, function (x) { return x.toUpperCase(); }); }

  // ---------- 4. the careful search ----------
  var HEADS = /^(fish|crustaceans?|mollusks?|fast foods|nuts?|seeds?|snacks?|candies|candy|game meat|game|alcohol|spices?|cereal|ready to eat|hot|deli-meat|sweets?|baked products?|grains?|herbs?|entree|side dish|mexican|chinese dish|indian|carbonated drinks|vegetables?|fruits?|oil|cheese|lettuce|pasta|beverages?|sausage)$/i;
  var NEUTRAL = /^(raw|cooked|nfs|ns|type|all|plain|homemade|commercial|prepared|ready|eat|heat|serve|regular|whole|variety|various|brand|drained|boiled|baked|broiled|roast|grilled|made|using|with|without|as|to|or|and|from|the|of|in|no|added|fat|salt|unsalted|salted|sodium|water|mixed|specie|species|average|composite|skin|eaten|not|peeled|unpeeled|fresh|frozen|canned|heated|restaurant|food|fast|store|bought|pasteurized|fluid|enriched|unenriched|sweetened|unsweetened|lean|only|meat|separable|trimmed|grade|cut|part|edible|portion|solid|liquid|generic|standard|sliced|chopped|ground|powdered|granulated|california|florida|purpose|long|grain|parboiled|m|f|green|red|white|yellow|large|small|medium|piece|home|recipe|style|canada|canadian|approx|dehydrated|pack|syrup|light|juice|slice|flavour|flavor|english)$/;
  var WORSE = /^(raw|dry|dried|unprepared|condensed|concentrate|powder|powdered|diet|light|lite|reduced|low|canned|frozen|imitation|dehydrated|uncooked|unsweetened|nonfat|sugarless|free|substitute|infant|toddler|navajo|native|inuit|arctic|skin|syrup|salted|restaurant|calorie|lactose|unenriched|instant|immature|stuffed)$/;
  function rowWords(s) {
    var seg = s.split(/,| \(/), i = 0; while (i < seg.length - 1 && HEADS.test(seg[i].trim())) i++;
    var head = words(seg[i]), all = words(s); return { head: head, all: all, skip: words(seg.slice(0, i).join(' ')), n: i };
  }
  function search(w, many) {
    var need = w.filter(function (x, i) { return !/^\d/.test(x) && w.indexOf(x) === i; }); if (!need.length) return null;
    var best = null, score = 0, all = [];
    [[hc.rows, 'h'], [world, 'u']].forEach(function (src) {
      src[0].forEach(function (r) {
        var rw = r.w, i; for (i = 0; i < need.length; i++) if (rw.all.indexOf(need[i]) < 0) return;
        // the first part of the official name has to be what was typed
        var extraHead = rw.head.filter(function (x) { return need.indexOf(x) < 0 && !NEUTRAL.test(x); }).length; if (extraHead) return;
        if (!rw.head.some(function (x) { return need.indexOf(x) >= 0; })) return;
        var v = 100, src0 = r; 
        rw.all.forEach(function (x) { if (need.indexOf(x) >= 0 || rw.skip.indexOf(x) >= 0) return; v -= WORSE.test(x) ? 9 : NEUTRAL.test(x) ? 1 : 7; });
        if (src[1] === 'h') v += 4; if (/\bNFS\b/.test(r[0])) v += 8; if (/^babyfood|infant/i.test(src[1] === 'h' ? r[1] : r[0])) v -= 60;
        if (many) all.push({ r: r, t: src[1], v: v });
        if (!best || v > score) { best = { r: src0, t: src[1] }; score = v; }
      });
    });
    if (many) return all.sort(function (a, b) { return b.v - a.v; }).slice(0, many).map(entry);
    return !best || score < 72 ? null : entry(best);
  }
  function entry(best) {
    var r = best.r, e;
    if (best.t === 'u') e = { code: 'u' + r[0], typ: /^(pork|beef|meat|chicken|turkey|fish|lamb|ham|veal|goat)\b[^,]*, (NFS|ground)/i.test(r[0]) ? 100 : r[5] || r[6], each: r[7], label: '', note: '' };
    else {
      var each = 0, cup = 0, g, m; for (var i = 0; i < r[7].length; i += 2) { m = hc.units[r[7][i]]; g = r[7][i + 1] * 100; if (/^250\s?ml/i.test(m)) cup = cup || g; else if (!each && /^1 (?!fg|food|serv|can\b|package|pkg|cup|container|large pizza|pizza|cake|pie|loaf|recipe|box|bag|tbsp|ml|g\b|extra|mini)/i.test(m)) each = g; }
      e = { code: 'h' + r[0], typ: each >= 25 && each <= 400 ? each : usual(r[1], cup), each: each <= 400 ? each : 0, label: '', note: '' };
    }
    return e;
  }
  // Health Canada's reference amounts, for foods found by the search
  function usual(n, cup) {
    return /^(fish|crustacean|mollusk|beef|pork|veal|lamb|chicken|turkey|game|duck|goose)/i.test(n) ? 100 : /^(nuts|seeds)/i.test(n) ? 30 : /^(spices|herbs)/i.test(n) ? 1 : /^cheese/i.test(n) ? 30 : /^(candies|sweets)/i.test(n) ? 40 : /^snacks/i.test(n) ? 50 : /^(cookie)/i.test(n) ? 30 : /^(oil|vegetable oil|animal fat)/i.test(n) ? 10 : /^(sauce|salad dressing)/i.test(n) ? 30 : /^bread|^roll|^bun/i.test(n) ? 75 : /^cake|^pie/i.test(n) ? 110 : /^cereal/i.test(n) ? 30 : /^deli/i.test(n) ? 55 : cup || 100;
  }

  // Bowls with no official entry: their main parts
  var COMBO = { poke: ['salmon raw', 'white rice'], 'salmon poke': ['salmon raw', 'white rice'], 'tuna poke': ['tuna raw', 'white rice'] };

  // ---------- looking up one food ----------
  var strict = false; // "tea with milk" is not "milk tea"
  function table(w) { return w.length ? byOrder[ord(w)] || (strict ? null : bySet[set(w)]) || null : null; }
  function soft(w) { return w.filter(function (x) { return !FILL.test(x) || x === 'hot' || x === 'mini' || x === 'egg'; }); }
  function variants(w) {
    var out = [w], m = w.filter(function (x) { return !FILL.test(x); }); if (m.length && m.length < w.length) out.push(m);
    return out;
  }
  function swap(w) {
    var j = ord(w).replace('ground beef', 'beef').replace('carne asada', 'beef').replace('pulled pork', 'pork').replace('al pastor', 'pork').split(' ');
    var out = j.map(function (x) { return x in MEAT ? MEAT[x] : x; }).filter(Boolean); return out.filter(function (x, i) { return out.indexOf(x) === i; });
  }
  var isDish = function (w) { return w.some(function (x) { return DISH.test(x); }); };
  function named(t, w) {
    if (typeof namedMeal5335 !== 'function') return null; var m; try { m = namedMeal5335(t); } catch (e) { return null; }
    if (!m) return null; var mw = words(m.match), left = w.filter(function (x) { return mw.indexOf(x) < 0 && !FILL.test(x); }); if (left.length) return null;
    return m.values ? { label: m.name, name: m.name, official: m.name, k: m.values[0], p: m.values[1], c: m.values[2], f: m.values[3], typ: m.serving, each: 0, cup: m.cup, recipe: 1 } : { blank: 1 };
  }
  // exact = no guessing: used to decide where a phrase splits
  function exact(t, w) {
    var v = variants(w), i, e;
    if (w.length > 1 && /^(meal|combo|dinner|platter|special)$/.test(w[w.length - 1]) && !table(w)) { // "big mac meal": the burger, and say so
      var mf = exact(t, w.slice(0, -1)); if (mf && !mf.blank) { mf.say = 'We counted only the main item. Add the sides and drink you had.'; return mf; } }
    if (/^(subway|tim|starbuck|mcdonald|wendy|harvey|costco)$/.test(w[0]) && w.length > 1 && !table(w)) return exact(t, w.slice(w[1] === 'horton' ? 2 : 1));
    if (w.length > 1 && w[w.length - 1] === 'bowl') v = [w]; // a "steak bowl" is more than steak
    for (i = 0; i < v.length; i++) if ((e = table(v[i]))) return food(e, v[i]);
    var n = named(t, w); if (n) return n;
    for (i = 0; i < v.length; i++) { // cooking words: the app's own foods add their oil, or switch to raw values
      var p = v[i].filter(function (x) { return !PREP.test(x); });
      if (p.length && p.length < v[i].length && (e = table(p)) && !/blank/.test(e.code)) { var f = food(e, v[i]); if (f) { f.prep = v[i].filter(function (x) { return PREP.test(x) && x !== 'barbecue'; }).map(function (x) { return x === 'roast' ? 'roasted' : x; }).join(' '); return f; } }
    }
    if (isDish(w)) for (i = 0; i < v.length; i++) { var s = swap(v[i]); if (ord(s) !== ord(v[i]) && (e = table(s))) return food(e, v[i]); }
    return null;
  }
  // Best use of every typed word, largest known groups first: "chicken rice broccoli"
  function cover(w) {
    var out = [], i = 0;
    while (i < w.length) {
      var hit = null, n; for (n = Math.min(4, w.length - i); n > 0 && !hit; n--) { var part = w.slice(i, i + n); if (PREP.test(part[n - 1]) && i + n < w.length) continue; var f = exact(ord(part), part); // "kimchi fried rice": kimchi, fried rice
        if (f && !f.blank) hit = [f, n]; }
      if (!hit) { if (FILL.test(w[i]) || PREP.test(w[i])) { i++; continue; } return null; }
      out.push(hit[0]); i += hit[1];
    }
    if (out.length > 1) { var under = out[out.length - 1].name.toLowerCase(); out.slice(0, -1).forEach(function (f) { f.over = BREAD.test(under) ? onTop(f, 'bread', 1) : SALAD.test(under) ? onTop(f, 'salad', 1) : 0; }); }
    return out.length ? out : null;
  }
  function spell(w) {
    return w.map(function (x) {
      if (vocab[x] || x.length < 5 || /\d/.test(x) || FILL.test(x) || PREP.test(x)) return x; var best = null, far = x.length >= 8 ? 2 : 1;
      Object.keys(vocab).forEach(function (v) { if (Math.abs(v.length - x.length) > far || v[0] !== x[0]) return; var d = distance(x, v); if (d <= far && (!best || d < best[1] || (d === best[1] && vocab[v] < vocab[best[0]]))) best = [v, d]; });
      return best ? best[0] : x;
    });
  }
  function distance(a, b) { var p = [], i, j, l, t; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { l = p[0]; p[0] = i; for (j = 1; j <= b.length; j++) { t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, l + (a[i - 1] === b[j - 1] ? 0 : 1)); l = t; } } if (p[b.length] === 2 && a.length === b.length) for (i = 0; i < a.length - 1; i++) if (a[i] !== b[i]) return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2) ? 1 : 2; return p[b.length]; } // "chikcen": two letters swapped is one slip
  // One typed food -> a list of records (usually one)
  function lookup(t) {
    var w = words(t), m = w.filter(function (x) { return !FILL.test(x); }), f, e, i; if (!w.length) return [];
    if ((f = exact(t, w))) return [f];
    if (!m.length) m = w;
    var cb = COMBO[ord(m).replace(/ bowl$/, '')]; if (cb) { var cc = cb.map(function (x) { return lookup(x)[0]; }); cc[1].say = 'We counted the fish and the rice. Add the sauce and toppings if you had them.'; return cc; }
    // a protein in a bowl, with rice
    if (/\bbowl\b/.test(ord(w)) && !isDish(m)) { var a = cover(m); if (a) { if (!a.some(function (x) { return /rice|noodle|pasta|quinoa|salad|oat|cereal|soup|berr|fruit|melon|chili|yogurt|yogourt/i.test(x.name); }) && a.length < 4) { f = food(table(['white', 'rice'])); f.say = 'A bowl usually comes with rice, so we added it. Remove it if yours didn’t.'; a.push(f); } return a; } }
    var fixed = spell(w); if (ord(fixed) !== ord(w)) { w = fixed; m = w.filter(function (x) { return !FILL.test(x); }); if ((f = exact(ord(w), w))) return [f]; if (!m.length) m = w; }
    if ((e = search(m))) return [food(e, m)];
    if (w.length > m.length && (e = search(w))) return [food(e, w)];
    var p = m.filter(function (x) { return !PREP.test(x); }); if (p.length && p.length < m.length && (e = search(p))) { f = food(e, m); return [f]; }
    var last = m[m.length - 1], loose = !m.some(function (x) { return DISH.test(x); }) || m.every(function (x) { return !DISH.test(x) || /^(cheese|egg)$/.test(x); });
    if (m.filter(function (x) { return DISH.test(x); }).length > 1 && /^(fry|chip|salad|soup|soda|pop|coffee|tea|juice|milk|beer|cooky|wine)$/.test(last)) { var two = cover(m); if (two && two.length > 1) return two; }
    if (loose || (BESIDE.test(last) && m.length > 1)) { var c = cover(m); if (c && c.length > 1) return c; }
    // the closest dish, and what it does not count
    var s = isDish(m) ? swap(m) : m, tries = [m, s], best = null;
    tries.forEach(function (q) {
      if (q.length > 7) return; var n = q.length, k;
      for (k = (1 << n) - 2; k > 0; k--) {
        var sub = q.filter(function (x, j) { return k & (1 << j); }), heads = q.filter(function (x) { return DISH.test(x); });
        if (heads.length ? sub.indexOf(heads[heads.length - 1]) < 0 : sub.indexOf(q[n - 1]) < 0) continue;
        var hit = table(sub); if (!hit || /blank/.test(hit.code)) continue;
        var left = q.filter(function (x) { return sub.indexOf(x) < 0; }), v = sub.length * 10 - left.filter(function (x) { return CHANGE.test(x); }).length * 6 + (q === m ? 1 : 0) + (hit.from === 'dish' ? 2 : 0);
        if (!best || v > best.v) best = { v: v, e: hit, left: left, w: sub };
      }
    });
    if (best && best.left.some(function (x) { return ELSE.test(x); }) && !/^(pizza|sandwich|soup|curry|salad|burrito|taco|wrap|smoothy|muffin|cake|cooky|roti|stew|chili|samosa|omelette)$/.test(m[m.length - 1])) return [{ blank: 1 }];
    if (best) { f = food(best.e, best.w); f.left = best.left.filter(function (x) { return !PREP.test(x); }); return [f]; }
    c = cover(m); if (c && c.length > 1 && !isDish(m)) return c;
    return [{ blank: 1 }];
  }

  // ---------- amounts ----------
  var N = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, couple: 2, dozen: 12, half: 0.5, quarter: 0.25 };
  var NUM = '(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d*\\.?\\d+)';
  var UNIT = '(kg|kilos?|kilograms?|mg|g|gr|grams?|gms?|oz|ounces?|lbs?|pounds?|fl\\.? ?oz|fluid ounces?|ml|millilit(?:re|er)s?|cl|l|lit(?:re|er)s?|cups?|tbsps?|tbs|tablespoons?|tsps?|teaspoons?|pints?|slices?|pieces?|pcs?|cans?|bottles?|glass(?:es)?|mugs?|bowls?|plates?|handfuls?|scoops?|servings?|portions?|orders?|bags?|packs?|packets?|packages?|boxe?s?|sticks?|stalks?|cloves?|strips?|filets?|fillets?|links?|patties|patty|shots?|pats?|dollops?|drizzles?|splash(?:es)?|sprinkles?|pinch(?:es)?|dash(?:es)?|ears?|heads?|wedges?|rolls?|squares?|spoonfuls?|spoons?)';
  function val(s) { return s.trim().split(/\s+/).reduce(function (a, x) { var p = x.split('/'); return a + (p[1] ? p[0] / p[1] : +p[0]); }, 0); }
  function amount(raw) {
    var s = ' ' + raw + ' ', a = { n: 0, unit: '', art: 0, size: '', eggs: 0, raw: raw }, m;
    s = s.replace(/\(([^)]*)\)/g, ' $1 ').replace(/\b(\d+)\s*(?:-|to)\s*(\d+)\b(?!\/)/g, function (x, p, q) { return String((+p + +q) / 2); });
    s = s.replace(/\bhalf (?:a )?dozen\b/g, '6').replace(/\b(?:a )?dozen\b/g, '12').replace(/\b(?:a )?couple(?: of)?\b/g, '2').replace(/\ba few\b/g, '3');
    s = s.replace(/\b(\d+|one|two|three|four|five|six) and (?:a )?(half|1\/2|quarter|1\/4)\b/g, function (x, p, q) { return String((N[p] || +p) + (/quarter|4/.test(q) ? 0.25 : 0.5)); });
    s = s.replace(/\b(?:a )?half (?:of )?(?:an? )?(?=[a-z])/g, '0.5 ').replace(/\b(?:a )?quarter (?:of )?(?:an? )?(?=[a-z])(?!pound|chicken)/g, '0.25 ');
    s = s.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, function (x) { return N[x]; });
    if ((m = s.match(/\b(\d+)[ -]eggs? (?=omelet|scrambl)/))) { a.eggs = +m[1]; s = s.replace(m[0], ' '); }
    // a weight or volume wins over a count: "2 chicken breasts (300 g)"
    var re = new RegExp('(?:^|[^\\w/.])' + NUM + '\\s*-?\\s*' + UNIT + '\\b\\.?(?:\\s+of\\b)?', 'g'), all = [], x; while ((x = re.exec(s))) { all.push(x); re.lastIndex = x.index + x[0].length - 1; }
    var pick = all.filter(function (y) { return /^(k|m?g|gr|gm|oz|ounce|lb|pound|fl|ml|milli|cl|l)/.test(y[2]) && !/^(link|loaf)/.test(y[2]); })[0] || all[0];
    if (pick) { a.n = val(pick[1]); a.unit = pick[2].replace(/\s|\./g, ''); all.forEach(function (y) { s = s.replace(y[0].replace(/^[^\w.]/, ''), ' '); }); s = s.replace(new RegExp('^\\s*' + NUM + '\\b'), function (z, q) { if (/^(g|oz|ml|kg|lb)/.test(a.unit) && all.length === 1) a.times = val(q); return ' '; }); }
    else if ((m = s.match(new RegExp('^\\s*(?:i |had |ate |about |around )*' + NUM + '\\s*(?:x\\s*)?(?=[a-z])(?!%)')))) { a.n = val(m[1]); s = s.replace(m[0], ' '); }
    else if ((m = s.match(/\s(?:x\s*(\d+)|(\d+)\s*x?)\s*$/)) && !/\b(7|ultra|no|number)\s*$/.test(s.slice(0, m.index))) { a.n = +(m[1] || m[2]); s = s.slice(0, m.index); }
    else if ((m = s.match(new RegExp('^\\s*(?:i |had |ate )*(?:an? |the )?(?:small |large |big |full |whole )?' + UNIT + ' (?:of )?(?=[a-z])'))) && !/^(link|roll|square|stick|patty|patties|strip|head|cups? noodle)/.test(m[1]) && !/^\s*cup (of )?(noodle|cake)/.test(s)) { a.n = 1; a.unit = m[1]; a.art = 1; var sz = m[0].match(/small|large|big/); if (sz) a.size = sz[0]; s = s.replace(m[0], ' '); }
    else if ((m = s.match(/^\s*((?:i |had |ate )?[a-z]+s) (\d+) ([a-z][a-z ]*)$/)) && +m[2] < 13) { a.n = +m[2]; s = ' ' + m[3] + ' ' + m[1] + ' '; } // "tacos 3 beef"
    else if ((m = s.match(/^\s*(?:i |had |ate )*(an?)\s/))) { a.art = 1; s = s.replace(m[0], ' '); }
    s = s.replace(/\bdouble double\b/g, 'doubledouble');
    if ((m = s.match(/\b(extra large|x-?large|xl|grande|venti|tall|small|large|big|mini|huge|jumbo|half|double)\b/)) && !/\b(double|half) (cheese|burger|hamburger|double|half|bacon)\b/.test(s)) { if (m[1] !== 'double' && m[1] !== 'half') a.size = m[1]; }
    a.text = s.replace(/doubledouble/g, 'double double').replace(/\s+/g, ' ').trim(); return a;
  }
  var GR = { kg: 1000, kilo: 1000, kilogram: 1000, mg: 0.001, g: 1, gr: 1, gram: 1, gm: 1, oz: 28.35, ounce: 28.35, lb: 453.6, pound: 453.6 };
  var ML = { floz: 29.57, fluidounce: 29.57, ml: 1, millilitre: 1, milliliter: 1, cl: 10, l: 1000, litre: 1000, liter: 1000, cup: 250, tbsp: 15, tb: 15, tablespoon: 15, tsp: 5, teaspoon: 5, pint: 473, glass: 250, mug: 250, shot: 45, splash: 15, spoonful: 15, spoon: 15 };
  var SMALLUNIT = { pat: 5, drizzle: 7, sprinkle: 3, pinch: 0.4, dash: 0.6, dollop: 20 };
  function grams(f, a, on) {
    var u = a.unit.replace(/(ies)$/, 'y').replace(/(glass|box|splash|pinch|dash)es$/, '$1').replace(/^tbs$/, 'tbsp'); if (!GR[u] && !ML[u] && !/^(glass)$/.test(u)) u = u.replace(/s$/, '');
    var n = a.n || 1, sz = (f.used || []).indexOf(a.size) >= 0 ? 1 : /^(small|mini)$/.test(a.size) ? 0.75 : /^(large|big|jumbo|grande)$/.test(a.size) ? 1.35 : /^(extra|x|huge|venti)/.test(a.size) ? 1.6 : 1, name = ' ' + (f.used ? ord(f.used) : '') + ' ', wine = /\bwine|champagne|prosecco\b/i.test(f.name);
    if (GR[u]) return n * GR[u] * (a.times || 1);
    if (/^(tall|grande|venti)$/.test(a.size) && /latte|coffee|tea|cappuccino|mocha|frapp|chocolate|americano/i.test(f.name)) return n * { tall: 355, grande: 473, venti: 591 }[a.size];
    if (/french fry|^ ?fry ?$/.test(ord(f.used || []))) sz = /small/.test(a.size) ? 85 / 134 : /large|big/.test(a.size) ? 169 / 134 : sz; // Health Canada's own small, medium and large
    if (/^(\D*\begg\b)/.test(name) && !/omelette/.test(name)) sz = 1;
    if (a.eggs) return a.eggs * (/cheese|ham|meat|vegetable/i.test(f.name) ? 75 : 55);
    if (ML[u] && !((u === 'glass' && (wine || f.typ > 320)) || (u === 'mug' && f.typ > 320))) { var ml = n * ML[u]; return f.cup ? ml * f.cup / 250 : ml; }
    if (/sushi|california roll|maki/i.test(f.name) && f.each) return u === 'piece' || u === 'pc' || (!u && n >= 4) ? n * f.each : (a.n || a.art ? n : 1) * f.typ;
    if (u === 'stick' && /butter|margarine/i.test(f.name)) return n * 113.5;
    if (u === 'bag' && a.size === 'small' && /chip/i.test(f.name)) return n * 43;
    if (SMALLUNIT[u]) return n * SMALLUNIT[u];
    if (u === 'slice') { var k = (f.used || []).filter(function (x) { return SLICE[x]; })[0]; return n * (isDish(f.used || []) && !/^(cheese|bread)$/.test(k || '') ? f.each || f.typ : SLICE[k] || f.each || f.typ); }
    if (u === 'handful') return n * (/almond|nut|seed|cashew|pecan|trail|raisin|pistachio/i.test(f.name) ? 30 : Math.min(f.typ, 75));
    if (u === 'bottle') return n * (/water/i.test(f.name) ? 500 : wine ? 750 : f.typ < 320 ? 355 : f.typ);
    if (u === 'can') return n * (/energy|beer|lager/i.test(f.name) ? (f.each || 355) : f.each || f.typ);
    if (u === 'scoop' && /ice cream|gelato|sorbet|yogurt/i.test(f.name)) return n * 66;
    if (/^(serving|portion|order|bowl|plate|bag|pack|packet|package|box|glass|mug|head)$/.test(u)) return n * f.typ * sz;
    if (u) return n * (f.each || f.typ) * sz;
    if (/pizza/i.test(f.name) && f.each && !/slice/.test(a.raw) && (a.n ? a.n <= 1 || /pizzas/.test(a.raw) : a.art || /\bwhole\b/.test(a.raw))) { f.say = 'Counted as a whole 12-inch pizza, 6 slices. Change the amount if you had less.'; return n * f.each * 6 * sz; }
    if (a.n || a.art) return n * (f.each || f.typ) * sz;
    if (on) return on;
    var w = a.text.split(' ').filter(function (x) { return x && !FILL.test(one(x)); }).pop() || '', many = w !== one(w) && /s$/.test(w) && !MASS.test(one(w));
    if (f.each && /\bslice$/.test(a.text)) return f.each * sz; // "pizza slice"
    if (f.each && many && f.typ < f.each * 1.5) return f.each * 2 * sz; // "steak tacos": more than one
    if (f.each && !many && /^(cooky|pancake|taquito|flauta|dumpling|wonton|wing|nugget|finger|strip|tender|meatball|perogy|sausage|link|oreo|drumstick|timbit)$/.test(one(w))) return f.each * sz; // "pancake": one
    return f.typ * sz;
  }

  // ---------- a whole sentence ----------
  // 7.63.0 Brand names: "five guys" is not five of something, "footlong turkey" is two 6-inch subs, "domino's pepperoni slice" is pizza
  var BRAND = [[/\bfive guys'?s?\b/g, 'fiveguys'], [/\bmary brown'?s?'?s?\b/g, 'mary browns'], [/\ba ?(?:&|and|n) ?w'?s?\b(?= (?:teen|mama|papa|baby|uncle|grandpa|buddy|beyond|chubby|burger|onion|root|fries|chicken))/g, ''], [/\b(?:pizza pizza|pizza hut|domino'?s|little caesars?|papa john'?s?|pizza nova|pizzaville|panago|boston pizza)\b(?:'s)?(?= [a-z])/g, 'brandpizza'],
    [/\b(?:swiss chalet|burger king|dairy queen|osmow'?s|nando'?s|st\.? hubert|chick-?fil-?a|taco bell)\b(?:'s)?(?= (?!crunchwrap)[a-z])/g, ''], [/\bchipotle (?=(?:chicken|steak|carnitas|barbacoa|sofritas|veggie)\b.*\b(?:bowl|burrito|taco|salad))/g, ''], [/\bmeal[ -]?prep(?:ped)?\b/g, ' '], [/\bkfc (\d+|two|three) ?-?(?:piece|pc)s?\b(?: (?:meal|combo|box|dinner))?/g, '$1 kfcpiece'], [/\bdoubles\b(?! (?:burger|cheeseburger))/g, 'trinidoubles']];
  // 7.63.2 "chicken an rice", "chicken adn rice": a slip for "and". Not "had an apple" or "with an egg".
  function slips(t) { return String(t).replace(/([a-z]+)(\s+)(an|adn|nad|annd|ans|amd)(?=\s)/gi, function (x, before, gap, w) { return /^(and|with|had|have|ate|eat|eaten|drank|of|half|plus|then|also|for|on|i|just|was|like)$/i.test(before) ? x : before + gap + 'and'; }); }
  function brands(t) {
    t = text(slips(t)); BRAND.forEach(function (b) { t = t.replace(b[0], b[1]); });
    t = t.replace(/\bbrandpizza ([^,;]*?)(?=$|[,;]| and | with )/g, function (x, d) { return /pizza/.test(d) || !/slice|cheese|pepperoni|hawaiian|veggie|meat|supreme|deluxe|canadian/.test(d) || /wing|stick|bread|dip/.test(d) ? d : /slice/.test(d) ? d.replace(/slice/, 'pizza slice') : d + ' pizza'; })
      .replace(/\b(pepperoni|hawaiian) slices?\b/g, '$1 pizza slice');
    // a sub named by its length or its shop
    return t.replace(/(^|[,;]|\band |\bwith )\s*((?:\d+ |an? |half an? )?)((?:(?:subway'?s?|(?:6|six|12|twelve)[ -]?inch|foot ?long)\s+)+)([a-z][a-z .]*?)(?=\s*(?:$|[,;]| and | with ))/g, function (x, at, n, size, d) {
      if (/pizza|\b(wrap|bowl|salad|cookie|soup|chips?|drink|sandwich|hot ?dog|sausage)\b/.test(d)) return x; var two = /12|twelve|foot/.test(size) ? 2 : 1, k = (/^\d/.test(n) ? parseInt(n, 10) : /half/.test(n) ? .5 : 1) * two;
      return at + ' ' + k + ' ' + d.trim().replace(/\.(?=[a-z])/g, '').replace(/ subs?$/, '') + ' sub';
    });
  }
  function clean(t) {
    return brands(t).replace(/\bm ?(?:&|and|n|'n') ?m'?s?\b/g, 'mm').replace(/\b(skin|bone)[- ](on|in)\b/g, ' ').replace(/\bfilet[- ]?o[- ]?fish\b/g, 'fish burger').replace(/\b(?:half|1\/2)(?: a)? (?:rotisserie |roast |roasted |jerk )?chicken\b(?! (?:breast|thigh|wing|leg|sandwich|wrap|burger|salad|drum|finger|nugget|strip))/g, 'halfchicken').replace(/\bquarter (?=chicken\b)/g, 'quarterchix ').replace(/\b(\d+|one|two|three|four) (creams?|milks?) (?:and )?(\d+|one|two|three|four) (sugars?)\b/g, '$1 $2 with $3 $4').replace(/\btriple triple\b/g, 'coffee with 3 cream with 3 sugar').replace(/\bpb ?(?:&|and|n) ?j\b/g, 'pbj').replace(/\bpb\b/g, 'peanut butter')
      .replace(/\b\d+(?:\.\d+)? ?% (?=(?:greek |plain |vanilla )*(?:yogh?o?u?rt|skyr|cottage|cream|fat))/g, '').replace(/\bmac ?(?:&|and|n|'n'?) ?cheese\b/g, 'macaroni cheese').replace(/\bhalf[ -](?:&|and|n)[ -]half\b/g, 'halfhalf').replace(/\b(\d+(?:\.\d+)?) ?(?:per ?cent|%)(?: m\.?f\.?)?/g, function (x, n) { return n <= 0.5 ? 'myfitskim' : n < 1.6 ? 'myfitone' : n < 2.6 ? 'myfittwo' : n < 4 ? 'myfitwhole' : ' '; })
      .replace(/\b(three|3|four|4|five|5) (bean|cheese|meat)\b/g, '$2').replace(/\b7[ -]?up\b/g, 'sevenup').replace(/\bcup (?:of )?noodles?\b/g, 'instant noodle').replace(/\b(6|six)[ -]?inch\b/g, '').replace(/\b(12|twelve)[ -]?inch\b|\bfoot ?long\b/g, '2').replace(/\bwithout (?:the |any )?[a-z]+(?: (?:or|and) [a-z]+)?/g, ' ').replace(/\bno (?:added )?(sugar|salt|butter|cheese|milk|dressing|sauce|mayo|ice|bun|onions?|oil)\b/g, ' ').replace(/\bon the (side|go|bone)\b/g, ' ').replace(/\bon the cob\b/g, 'cob').replace(/\bquarter pounder\b/g, 'quarterpounder').replace(/\bw\/o\b/g, 'without').replace(/\bw\/ ?/g, ' with ').replace(/&|\+/g, ' and ').replace(/\b(\d+)\/(\d+) and\b/g, '$1/$2 and');
  }
  var ALIASES = { halfhalf: 'half half', myfitskim: 'skim', myfitone: 'myfitonemilk', myfittwo: 'myfittwomilk', myfitwhole: 'whole', quarterchix: 'quarter', sevenup: '7up', quarterpounder: 'quarter pounder' };
  function back(t) { return t.replace(/\b(myfitone|myfittwo) milk\b/g, '$1milk').replace(/\b(halfhalf|myfitskim|myfitone|myfittwo|myfitwhole|sevenup|quarterpounder|quarterchix)\b/g, function (x) { return ALIASES[x]; }); }
  function base(t) { var b = ' ' + ord(words(t)) + ' '; return DRINK.test(b) ? 'drink' : CEREAL.test(b) ? 'cereal' : SALAD.test(b) ? 'salad' : BREAD.test(b) ? 'bread' : 'any'; }
  function onTop(f, kind, slices, joined) {
    var w = f.used || words(f.name), tries = [ord(w), w[w.length - 1], f.own ? one(words(f.own)[0]) : ''], g = 0;
    if (f.each && isDish(w) && w.length > 1) return 0; // "soup and grilled cheese" is a sandwich, not a topping
    tries.forEach(function (k) { if (!g) g = (ON[kind] || {})[k] || (!joined || joined !== 'and' ? ON.any[k] : 0) || 0; });
    if (kind === 'bread' && /peanut|almond butter|^butter|jam|honey|cream cheese/.test(ord(w)) && slices > 1) g *= Math.min(slices, 4);
    return g;
  }
  function record(f, a, kind, slices, typed, joined) {
    if (f.blank) return { blank: 1, typed: typed, g: 100 };
    var on = kind && !a.n && !a.art ? onTop(f, kind, slices, joined) : !a.n && !a.art && f.over ? f.over : 0;
    if (kind === 'drink' && a.n && !a.unit) { on = onTop(f, kind, 1, joined); if (on) { a = { n: a.n * (/milk/i.test(f.name) ? 15 : on), unit: 'g', text: a.text, raw: a.raw }; on = 0; } } // "2 milk" in a coffee is two creamers' worth
    var g = Math.round(grams(f, a, on) * 10) / 10;
    var lw = words(f.label || ''), extra = f.label && !(f.left && f.left.length) && (f.used || []).some(function (x) { return lw.indexOf(x) < 0 && !FILL.test(x); });
    if (extra && !f.note) f.as = f.label; // "Steak tacos", counted as "Beef taco, soft"
    if ((!f.label || extra) && !f.own) { var nice = a.nice && a.text ? a.nice.slice(Math.max(0, a.nice.indexOf(a.text.split(' ')[0]))) : a.text, said = nice.split(' ').filter(function (x) { return x && !/^(of|the|some|my)$/.test(x); }).join(' '); f.name = (said && words(said).every(function (x) { return vocab[x]; }) ? said : ord(f.used || words(f.name))).replace(/myfit\w+|^whole$/g, function (x) { return { myfitonemilk: '1% milk', myfittwomilk: '2% milk' }[x] || x; }).replace(/^./, function (x) { return x.toUpperCase(); }); }
    if (f.chain || /fiveguys|kfcpiece|trinidoubles/i.test(f.name)) { f.name = f.label; delete f.as; }
    if (/\bmm\b/i.test(f.name)) f.name = f.name.replace(/\bmm\b/gi, "M&M's"); // typed "m&ms", kept as one word while matching
    return { f: f, g: g > 0 ? g : f.typ, a: a, typed: typed, ask: !a.n && !a.art && f.each >= 11 && !on && g > f.each * 1.5 ? 1 : 0 };
  }
  var INSIDE = /\b(sandwich|sub|wrap|omelette|omelet|pizza|burger|burrito|quesadilla|taco|melt|panini|soup|stir fry|pie|casserole|pasta|croissant|english muffin|biscuit|pita|flatbread|pancakes?|smoothie|curry|salad|muffin|bagel|lasagna|roll|dip|fried rice)(es|s)?\s*$/;
  var FILLING = /^(ham|cheese|bacon|egg|tuna|chicken|steak|beef|turkey|tomato|mushroom|peanut|butter|jelly|jam|lettuce|onion|pepper|spinach|sausage|pepperoni|pineapple|avocado|cucumber|salmon|shrimp|pork|bean|rice|cheddar|swiss|feta|mozzarella|mayonnaise|mustard|vegetable|broccoli|strawberry|banana|blueberry|apple|potato|leek|lentil|barley|noodle|cream|berry|mango|garlic|olive|hummus|brie|gouda|roast|ground|black|green|red|grilled|fried|pulled|crab|lobster|fish|tofu|corn|kale|clam|hot|sour|sweet|general|nutella|honey|corned|smoked|meat|lamb|goat|kidney|chickpea|zucchini|carrot|celery|seafood)$/;
  function plan(t) {
    var out = [];
    clean(t).split(/[,;\n]|\bplus\b|\band then\b|\balso\b|\.\s/).forEach(function (chunk) {
      var bits = chunk.split(/\b(and|with|on|over|topped with|n)\b/).map(function (x) { return x.trim(); }), part = [bits[0]], join = [''], i;
      for (i = 1; i < bits.length; i += 2) { part.push(bits[i + 1]); join.push(/and|^n$/.test(bits[i]) ? 'and' : bits[i] === 'on' || bits[i] === 'over' ? 'on' : 'with'); }
      // "1 and a half cups"
      for (i = part.length - 1; i > 0; i--) if (/^\s*(a |one )?(half|1\/2|quarter)\b/.test(part[i]) && /(^|\s)(\d+|one|two|three|four|five)$/.test(part[i - 1])) { part[i - 1] = part[i - 1] + ' and ' + part[i]; part.splice(i, 1); join.splice(i, 1); }
      var kind = '', slices = 1, at = 0;
      while (at < part.length) {
        if (!part[at]) { at++; continue; }
        var end, hit = null, a, tx;
        for (end = part.length; end > at + 1 && !hit; end--) { // the longest run that is one dish: "ham and cheese sandwich"
          var later = part.slice(at + 1, end); if (later.length && join[end - 1] === 'and' && /^\s*(a |some )?(side |green |garden |small |large )*(salad|soup|bread|roll|pie|stew|curry|sandwich|pizza|burger|toast|pasta|noodles?)\s*$/.test(part[end - 1])) continue;
          if (later.length && part.slice(at, end).some(function (x) { return words(x).length && words(x).every(function (y) { return /^(patty|link|strip|filet|stick|head|roll)$/.test(y); }); })) continue;
          if (later.some(function (x) { return !x || /^(\d|an? |one |two |three )/.test(x); })) continue;
          tx = back(part.slice(at, end).join(' ')); a = amount(tx); a.nice = back(part.slice(at, end).reduce(function (t, x, k) { return t + (k ? ' ' + (join[at + k] || 'and') + ' ' : '') + x; }, '')); strict = later.length > 0 && (join.indexOf('with', at + 1) > 0 && DRINK.test(part[at]) || join[end - 1] === 'and' && /^\s*(white |brown |some )*(rice|pasta|noodles?|potato(es)?|beans?)\s*$/.test(part[end - 1])); var w = words(a.text), ex = exact(a.text, w); strict = false;
          if (ex && !ex.blank && !(later.length && (ex.prep || ex.from === 'list'))) hit = [ex, a, end, tx];
          else if (INSIDE.test(part[end - 1]) && join.slice(at + 1, end).every(function (x) { return x === 'and'; }) && part.slice(at, end - 1).every(function (x) { return words(amount(back(x)).text).every(function (y) { return FILLING.test(y) || FILL.test(y); }); })) { var l = lookup(a.text); if (l.length === 1 && !l[0].blank) hit = [l[0], a, end, tx]; }
        }
        var recs = [];
        if (hit) { recs = [record(hit[0], hit[1], kind, slices, hit[1].nice || hit[3], join[at])]; end = hit[2]; }
        else { tx = back(part[at]); a = amount(tx); recs = a.text ? lookup(a.text).map(function (f, i, l) { return record(f, l.length > 1 && i ? { n: 0, unit: '', size: '', art: 0, text: ord(f.used || []), raw: '' } : l.length > 1 ? Object.assign({}, a, { text: ord(f.used || []), nice: '' }) : a, kind, slices, tx, join[at]); }) : []; end = at + 1; }
        if (at === 0 && end < part.length && join[end] === 'with' && /^(smoothy|shake)$/.test(ord(words(amount(tx).text)))) { at = end; continue; } // its ingredients are listed: count those
        recs.forEach(function (r) { out.push(r); });
        if (!kind || join[at] === 'and' && recs.length && recs[0].f && !(ON[kind] && onTop(recs[0].f, kind, 1, 'and'))) { kind = base(tx); slices = a.n || (/s$/.test(a.text) ? 2 : kind === 'bread' ? Math.round((recs[0] && recs[0].f ? recs[0].g / (recs[0].f.each || 35) : 1)) || 1 : 1); }
        at = end;
      }
    });
    var whole = /\bmeal[ -]?prep/i.test(t) && t.match(/(\d{3,4})\s*(?:g|grams?)\s*$/i); // "meal prep chicken, rice and broccoli 500g": the weight is the whole box
    if (whole && out.length > 1 && out.every(function (r) { return r.f; })) { var last = out[out.length - 1]; last.g = last.f.typ; var sum = out.reduce(function (a, r) { return a + r.g; }, 0); out.forEach(function (r) { r.g = Math.round(r.g * whole[1] / sum * 10) / 10; }); }
    return out;
  }

  // ---------- into the food log ----------
  var info = new WeakMap(), before = parse, busy = false;
  window.parse = parse = async function () {
    var box = $id('mealtext'), typed = box ? box.value : ''; if (!typed.trim() || busy) return before.apply(this, arguments);
    var ok = await load(), now = $id('mealtext');
    if (!now) return; // they left the page while the lists were loading
    if (now !== box) { box = now; box.value = typed; } // a coach's check-in can redraw the page in that moment, with a new, empty box
    if (!ok) return before.apply(this, arguments);
    var got; try { got = plan(typed); } catch (e) { got = []; } if (!got.length) return before.apply(this, arguments);
    var had = new Set(draft), temp = [], out;
    got.forEach(function (r, i) {
      var f = r.f || { name: r.typed, k: 0, p: 0, c: 0, f: 0 }, t = [f.name, f.k, f.p, f.c, f.f, 100, 100, 'zqfood' + 'abcdefghij'[i / 10 | 0] + 'abcdefghij'[i % 10]]; temp.push(t);
    });
    foods.unshift.apply(foods, temp); busy = true;
    box.value = got.map(function (r, i) { return r.g + ' g ' + (r.f && r.f.own && r.f.prep ? r.f.prep + ' ' : '') + temp[i][7]; }).join(', ');
    try { out = await before.apply(this, arguments); }
    finally { busy = false; temp.forEach(function (t) { var i = foods.indexOf(t); if (i >= 0) foods.splice(i, 1); }); if (box.value && /zqfood/.test(box.value)) box.value = typed; }
    draft.filter(function (x) { return !had.has(x); }).forEach(function (x, i) {
      var r = got[i], f = r && r.f; if (!r) return;
      if (!f) { x.name = r.typed.replace(/^./, function (c) { return c.toUpperCase(); }); x.manual = true; x.k = x.p = x.c = x.f = 0; x.source = ''; x.review = 'There are no official values for this one. Enter them from the label or menu, or add its parts one at a time.'; return; }
      x.match755 = f.official; x.g = r.g; delete x.review2;
      if (!f.own) {
        delete x.review; delete x.assumption; delete x.uncertainty; x.k = f.k; x.p = f.p; x.c = f.c; x.f = f.f;
        if (f.cnf) x.cnf = f.cnf; if (f.fibre != null && !f.recipe) x.fibre = f.fibre;
        if (f.parts) x.estimate = 1; x.source = f.chain ? f.chain : f.cnf ? 'Health Canada CNF' : f.parts ? 'Our estimate · Health Canada ingredients' : f.recipe ? 'Whole-dish estimate · typical recipe' : 'USDA FoodData Central (FNDDS), government data';
      } else if (/^(fish and chips|big breakfast|steak and eggs)$/.test(f.own)) x.source = 'Whole-dish estimate · Health Canada CNF'; // worked out from their parts, see canada.js
      else if (window.foodValues720 && foodValues720[f.own] && Math.abs(x.k - f.k) < 0.01) x.source = 'Health Canada CNF';
      var say = []; if (f.note) say.push(f.note.replace(/^./, function (c) { return c.toUpperCase(); }) + '.'); if (f.say) say.push(f.say);
      if (f.left && f.left.length) { var kinds = f.left.filter(function (w) { return CHANGE.test(w); }), rest = f.left.filter(function (w) { return !CHANGE.test(w); }); x.left755 = f.left.join(', '); if (rest.length) say.push('Not counted: ' + rest.join(', ') + '.'); if (kinds.length) say.push('We used the regular kind, not ' + kinds.map(function (w) { return KIND[w] || w; }).join(', ') + '. Check the label if you have it.'); }
      if (f.as) x.assumption = 'Counted as: ' + f.as;
      if (say.length) x.review = (x.review ? x.review + ' ' : '') + say.join(' ');
      info.set(x, { f: f, each: f.each, ask: r.ask, typed: r.typed });
    });
    drawDraft(); return out;
  };

  // ---------- the review page ----------
  var esc1 = function (x) { return String(x).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function code(f) { return f.mine ? f.mine : f.own ? 'local:' + f.own : f.cnf ? 'h' + f.cnf : 'u' + f.official; }
  // Other things they may have meant: dishes sharing its words, then the official lists
  function others(m) {
    if (m.alt) return m.alt; var t = words(amount(back(clean(m.typed))).text), sw = swap(t), key = {}, out = [], seen = {};
    t = t.filter(function (x) { return !FILL.test(x) && !PREP.test(x); }); if (!t.length) return m.alt = []; seen[code(m.f)] = seen[m.f.official] = 1;
    Object.keys(byOrder).forEach(function (k) {
      var e = byOrder[k], w = k.split(' '), same = w.filter(function (x) { return t.indexOf(x) >= 0 || sw.indexOf(x) >= 0; }).length; if (!same || e.code === 'blank') return;
      var v = same * 10 - (w.length - same) * 4 + (w.some(function (x) { return DISH.test(x) && t.indexOf(x) >= 0; }) ? 12 : 0) + (w.some(function (x) { return x === t[0]; }) ? 3 : 0);
      if (v > 5 && (!key[e.code] || key[e.code].v < v)) key[e.code] = { v: v, e: e, w: w };
    });
    var add = function (e, w) { var f = food(e, w); if (!f || f.blank || seen[e.code] || seen[f.official] || seen[f.name] || out.length >= 4) return; seen[e.code] = seen[f.official] = seen[f.name] = 1; out.push(f); };
    Object.keys(key).map(function (k) { return key[k]; }).sort(function (a, b) { return b.v - a.v; }).forEach(function (x) { add(x.e, x.w); });
    (search(t, 12) || []).forEach(function (e) { add(e, t); });
    return m.alt = out;
  }
  function counts(c) { return c <= 4 ? [1, 2, 3, 4, 5] : [Math.max(1, c - 4), c - 2, c, c + 2, c + 4].filter(function (x, i, l) { return l.indexOf(x) === i; }); }
  function dress(d) {
    [].forEach.call(d.querySelectorAll('.fl-items > .line'), function (el, i) {
      var x = draft[i], m = x && info.get(x), f = m && m.f, c, h = '', sm = el.querySelector('small'); if (!f) return;
      c = f.each >= 11 ? x.g / f.each : 0; c = Math.abs(c - Math.round(c)) < 0.02 && c >= 0.9 && c < 40 ? Math.round(c) : 0;
      if (sm) sm.textContent = (c > 1 ? c + ' pieces · ' : '') + sm.textContent.replace('Health Canada CNF', 'Health Canada').replace('USDA FoodData Central (FNDDS), government data', 'USDA');
      if (m.ask) h += '<div class="fl-many"><p>How many did you have?</p><div>' + counts(m.first || c || 1).map(function (k) { return '<button type="button" aria-pressed="' + (k === c) + '" class="' + (k === c ? 'on' : '') + '" onclick="foodmatch755.many(' + i + ',' + k + ')">' + k + '</button>'; }).join('') + '</div></div>';
      (f.left || []).forEach(function (w, j) { if (m.added && m.added[j]) return; var l = lookup(w); if (l.length === 1 && !l[0].blank && !PREP.test(w) && !CHANGE.test(w)) h += '<button type="button" class="fl-plus" onclick="foodmatch755.plus(' + i + ',' + j + ')">Add ' + esc1(w) + '</button>'; });
      h += (f.parts ? '<details class="fl-fix fl-in"><summary>See what’s in it</summary><p>Our estimate, because there’s no official value for this dish. One portion, from Health Canada ingredients:</p><p>' + f.parts.map(function (q) { return esc1(short(q[0][1])) + ' ' + Math.round(q[1] * x.g / f.typ) + ' g'; }).join(' · ') + '</p><div class="fl-two"><button type="button" onclick="foodmatch755.split(' + i + ')">Change a part</button></div></details>' : '') +
        '<details class="fl-fix"' + (m.open ? ' open' : '') + '><summary>Not right? Change it</summary><p>We used “' + esc1(f.official) + '” from ' + (f.chain ? esc1(f.chain) : f.parts ? 'our own recipe estimate' : f.cnf || /Health Canada/.test(x.source) ? 'Health Canada' : f.usda ? 'the USDA' : 'our own food list') + '.</p><div class="fl-alts"></div><div class="fl-two"><button type="button" onclick="foodmatch755.again(' + i + ')">Search again</button><button type="button" onclick="foodmatch755.hand(' + i + ')">Enter by hand</button></div></details>';
      var box = document.createElement('div'), at = el; box.className = 'fl-match'; box.innerHTML = h; while (at.nextElementSibling && !at.nextElementSibling.classList.contains('line')) at = at.nextElementSibling; at.after(box);
      var fix = box.querySelector('.fl-fix:not(.fl-in)'), fill = function () {
        box.querySelector('.fl-alts').innerHTML = others(m).map(function (o, j) { return '<button type="button" onclick="foodmatch755.pick(' + i + ',' + j + ')"><b>' + esc1(o.name) + '</b><small>' + Math.round(o.typ) + ' g · ' + Math.round(o.k * o.typ / 100) + ' kcal</small></button>'; }).join('');
      };
      fix.addEventListener('toggle', function () { m.open = fix.open; if (fix.open) fill(); }); if (m.open) fill();
    });
  }
  // "Peas, pigeon (red gram), boiled" -> "Pigeon peas"
  var SHORT = { Water: 'Water', Grains: 1, Crustaceans: 1, Beans: 1, Game: 1, 'Game meat': 1, Nuts: 1, Seeds: 1, Sweets: 1, 'Vegetable oil': 'Oil', 'Salad dressing': 1, 'Tomato products': 'Tomato sauce', Fish: 1, 'Fast foods': 1, Pasta: 1, Spices: 1 };
  function short(n) {
    var a = n.replace(/\([^)]*\)/g, '').split(',').map(function (x) { return x.trim(); }), h = a[0], k = SHORT[h];
    if (typeof k === 'string') return k; if (/^Peas|^Bread|^Cheese|^Pepper|^Lettuce|^Radish/.test(h) && a[1] && !/boiled|raw/.test(a[1])) return (a[1].replace(/ or .*/, '') + ' ' + h.toLowerCase()).replace(/^./, function (c) { return c.toUpperCase(); });
    if (h === 'Chicken') return 'Chicken ' + (a[2] || ''); if (h === 'Sweets') return 'Sugar'; if (h === 'Fast foods') return 'Hash browns'; if (h === 'Nuts') return a[1].replace(/ milk.*/, ' milk').replace(/^./, function (c) { return c.toUpperCase(); });
    if (h === 'Grains' && a[1] === 'rice') return 'Rice'; return (k === 1 ? a[1] || h : h).replace(/^./, function (c) { return c.toUpperCase(); });
  }
  // The dish becomes its parts, each with its own amount
  function split(i) {
    var x = draft[i], m = x && info.get(x), f = m && m.f; if (!f || !f.parts) return; var t = x.g / f.typ;
    draft.splice.apply(draft, [i, 1].concat(f.parts.filter(function (q) { return q[0][2] > 0; }).map(function (q) { return item(food({ code: 'h' + q[0][0], typ: q[1], each: 0, label: short(q[0][1]), note: '', from: 'dish' }, []), q[1] * t, short(q[0][1]).toLowerCase()); }))); drawDraft();
  }
  function many(i, k) { var x = draft[i], m = x && info.get(x); if (!m) return; if (!m.first) m.first = Math.round(x.g / m.each) || 1; x.g = Math.round(k * m.each * 10) / 10; drawDraft(); }
  function plus(i, j) { var x = draft[i], m = x && info.get(x), r = m && lookup(m.f.left[j])[0]; if (!r || r.blank) return; (m.added = m.added || {})[j] = 1; x.review = (x.review || '').replace(/ ?Not counted: [^.]*\./, ''); delete x.left755; var g = onTop(r, 'any', 1) || (r.each && r.each < r.typ ? r.each : Math.min(r.typ, 85)); draft.splice(i + 1, 0, item(r, g, m.f.left[j])); drawDraft(); }
  function item(f, g, typed) {
    var x = { name: f.name, g: Math.round(g * 10) / 10, k: f.k, p: f.p, c: f.c, f: f.f, source: f.chain ? f.chain : f.parts ? 'Our estimate · Health Canada ingredients' : f.cnf || (f.own && window.foodValues720 && foodValues720[f.own]) ? 'Health Canada CNF' : f.usda ? 'USDA FoodData Central (FNDDS), government data' : 'Generic estimate', match755: f.official };
    if (f.cnf) x.cnf = f.cnf; if (f.fibre != null) x.fibre = f.fibre; if (f.note) x.review = f.note.replace(/^./, function (c) { return c.toUpperCase(); }) + '.';
    info.set(x, { f: f, each: f.each, ask: f.each >= 11 && g > f.each * 1.5 ? 1 : 0, typed: typed }); return x;
  }
  function pick(i, j) { var x = draft[i], m = x && info.get(x), o = m && m.alt && m.alt[j]; if (!o) return; var n = m.each && o.each ? x.g / m.each : 0, y = item(o, n && Math.abs(n - Math.round(n)) < 0.02 ? n * o.each : o.typ, m.typed); draft[i] = y; drawDraft(); }
  function again(i) { var x = draft[i], m = x && info.get(x); if (!m) return; draft.splice(i, 1); foodlog716.go('add'); var b = $id('mealtext'); if (b) { b.value = m.typed.trim(); b.dispatchEvent(new Event('input')); b.focus(); } drawDraft(); }
  function hand(i) { var x = draft[i], m = x && info.get(x); if (!m) return; draft[i] = { name: m.typed.trim().replace(/^./, function (c) { return c.toUpperCase(); }), g: x.g, k: x.k, p: x.p, c: x.c, f: x.f, source: 'Entered by hand', manual: true }; drawDraft(); }
  /* 7.63.0 What a typed meal comes to, for the Add food page. null while the lists load; r.f is missing for a dish nobody lists. */
  function peek(t) {
    if (!ready) return null; var l; try { l = plan(t); } catch (e) { return null; }
    return l.map(function (r) { var f = r.f; return f ? { name: f.name.replace(/^./, function (c) { return c.toUpperCase(); }), g: r.g, n: f.each >= 11 && Math.abs(r.g / f.each - Math.round(r.g / f.each)) < 0.02 && r.g / f.each > 1.5 ? Math.round(r.g / f.each) : 0, k: f.k * r.g / 100, p: f.p * r.g / 100, prep: !!f.prep, est: !!f.parts,
      src: f.chain ? f.chain.split(',')[0] : f.parts ? 'our estimate' : f.cnf || f.own && window.foodValues720 && foodValues720[f.own] ? 'Health Canada' : f.usda ? 'USDA' : 'estimate', say: [f.note, f.say, f.left && f.left.length ? 'Not counted: ' + f.left.join(', ') : ''].filter(Boolean).join('. ') } : { name: r.typed.replace(/^./, function (c) { return c.toUpperCase(); }), blank: 1 }; });
  }
  /* 7.63.1 The food still being typed ("ri", "chicken and ri"): names that start that way, everyday ones first. [name, the whole box with it filled in] */
  var DAILY = 'rice,chicken,chicken breast,eggs,bread,toast,cheese,milk,coffee,tea,banana,apple,orange,potato,sweet potato,salad,soup,steak,beef,ground beef,pork,pork chop,ham,bacon,sausage,turkey,turkey sandwich,fish,salmon,tuna,tuna sandwich,shrimp,pasta,spaghetti,noodles,pizza,burger,sandwich,oatmeal,cereal,yogurt,greek yogurt,butter,peanut butter,beans,broccoli,carrots,spinach,tomato,cucumber,avocado,strawberries,blueberries,grapes,almonds,nuts,granola bar,protein shake,protein bar,smoothie,juice,orange juice,water,beer,wine,chocolate,cookie,muffin,bagel,wrap,tacos,burrito,fries,chips,popcorn,roti,curry,stir fry,cheerios,cream cheese,corn,pancakes,waffles,ice cream'.split(',');
  function starts(t) {
    t = slips(t); var m = String(t).match(/^([\s\S]*(?:,|\n|\+|&|\band\s|\bwith\s)\s*)?([\s\S]*)$/i), head = m[1] || '', num = (m[2].match(/^\s*(?:[\d.\/½¼¾]+\s*(?:(?:g|grams?|oz|ml|cups?|tbsp|tsp|slices?|pieces?)\s+(?:of\s+)?)?|an?\s+|some\s+)/i) || [''])[0], w = text(m[2].slice(num.length)).trim();
    if (!ready || w.length < 2 || /\d/.test(w)) return [];
    var got = {}; DAILY.concat(said).forEach(function (n, i) {
      n = String(n).trim().toLowerCase(); if (n.length < 3 || /myfit|^(fiveguys|kfcpiece|trinidoubles)/.test(n) || n === w) return; var at = n.indexOf(w); if (at !== 0 && n[at - 1] !== ' ') return; if (at < 0) return;
      var v = (at ? 40 : 0) + n.length + n.split(' ').length * 4 + (ownBy[n] ? -6 : 0); if (i < DAILY.length && !at) v = i - 1000; if (got[n] == null || v < got[n]) got[n] = v;
    });
    var seen = {}; return Object.keys(got).sort(function (a, b) { return got[a] - got[b]; }).filter(function (n) { var k = ord(words(n)); return seen[k] ? false : seen[k] = 1; }).slice(0, 6).map(function (n) { return [n.replace(/^./, function (c) { return c.toUpperCase(); }), head + num + n]; });
  }
  // "chicken ri": the words before are foods we know, so only the last one is still being typed
  function startsAny(t) {
    var got = starts(t), m = ready && !/(\b(?:and|with)|[,+&])\s+\S*$/i.test(slips(t)) && String(t).match(/^([\s\S]*\S)\s+(\S+)$/), had = m && /[a-z]{3}/i.test(m[1]) && peek(m[1]);
    if (had && had.length && !had[had.length - 1].blank) got = got.slice(0, 3).concat(starts(m[1] + ' and ' + m[2])).slice(0, 6);
    return got;
  }
  // One line for the search page: what we would add
  function guess(t) {
    if (!ready) return null; var l; try { l = plan(t); } catch (e) { return null; } if (!l.length || l.some(function (r) { return !r.f; })) return null;
    var k = l.reduce(function (a, r) { return a + r.f.k * r.g / 100; }, 0); return l.map(function (r) { return r.f.name.replace(/^./, function (c) { return c.toUpperCase(); }); }).join(' + ') + ' · ' + (l.length === 1 ? Math.round(l[0].g) + ' g · ' : '') + Math.round(k) + ' kcal';
  }
  window.foodmatch755 = { starts: startsAny, peek: peek, split: split, load: load, plan: plan, guess: guess, dress: dress, many: many, plus: plus, pick: pick, again: again, hand: hand, each: function (x) { var m = info.get(x); return m ? m.each : 0; }, lookup: lookup, words: words, amount: amount, search: search };
})();
