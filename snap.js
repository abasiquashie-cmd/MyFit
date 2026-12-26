/* MyFit 5.58.0/5.59.0 - Snap meal accuracy layer (5.59.0: Canadian foods, common sides always checked, 4 photo areas, up to 5 foods pre-ticked).
   1) Scan chooses from the whole food list (core foods + USDA dishes), in two steps:
      broad kind of food first, then the specific dishes of that kind.
   2) Remembers foods you corrected or typed (boosted in later scans).
   3) "Not right?" box and Google Lens hand-off (photo only leaves the phone if you tap Lens/Share). */
(function () {
  'use strict';
  if (typeof identifyPhoto !== 'function' || typeof showPhotoResults !== 'function') return;

  var LEARN_KEY = 'myfit-snap-learn';
  var CATS = [
    ['fried fish', /\bfish\b|salmon|tilapia|cod\b|tuna|snapper|haddock|catfish|trout|sardine|herring|mackerel/],
    ['shrimp or seafood', /shrimp|crab|lobster|scallop|oyster|clam|seafood|prawn|squid|calamari/],
    ['fried chicken pieces', /chicken|turkey|wing|drumstick|nugget|chicken fingers/],
    ['beef steak or roast', /\bbeef\b|steak|roast|brisket|ribs?\b|veal|lamb|pork|ham\b|sausage|bacon|meat ?loaf|meatball|liver|jiggs|salt beef|ginger beef|peameal/],
    ['hamburger or sandwich', /burger|sandwich|sub\b|wrap|hot dog|gyro|sloppy|club|panini|quesadilla|donair|shawarma|blt|bagel/],
    ['pizza', /pizza/],
    ['pasta or noodles', /pasta|spaghetti|macaroni|lasagna|noodle|lo mein|ravioli|fettuccine|penne|ramen|pad thai|mac and cheese|macaroni|kraft dinner|perog|pierog/],
    ['rice dish', /\brice\b|risotto|jollof|pilaf|fried rice|congee|sushi|biryani/],
    ['stew or curry', /curry|stew|chili|goulash|casserole|stroganoff|tikka|korma|ragout|tourti|shepherd|meat pie|butter chicken/],
    ['soup', /soup|broth|chowder|bisque|gumbo|pho\b/],
    ['salad', /salad|slaw|coleslaw/],
    ['eggs or omelet', /\begg|omelet|scrambled|frittata|quiche|big breakfast|steak and eggs|breakfast hash|breakfast sandwich/],
    ['breakfast pancakes or toast', /pancake|waffle|french toast|toast|bagel|muffin|biscuit|croissant|cereal|oatmeal|granola|porridge/],
    ['bread or rolls', /bread|roll\b|bun\b|naan|roti|pita|tortilla|cracker|flatbread|dumpling/],
    ['tacos or burrito', /taco|burrito|enchilada|nacho|tamale|fajita|empanada/],
    ['french fries or potatoes', /potato|fries|plantain|yam|cassava|sweet potato|hash brown|poutine|fish and chips/],
    ['sliced cucumber or raw vegetables', /cucumber|carrot stick|celery|lettuce|tomato|radish|raw vegetable|crudit|bell pepper/],
    ['cooked vegetables', /cucumber|broccoli|spinach|carrot|cabbage|greens|callaloo|beans?\b|peas?\b|corn|squash|zucchini|cauliflower|asparagus|mushroom|okra|pepper|tomato|onion|kale|eggplant|lentil|chickpea|tofu|vegetable/],
    ['fresh fruit', /apple|banana|orange|grape|berry|berries|mango|melon|pineapple|peach|pear|plum|kiwi|cherry|fruit|avocado/],
    ['dessert, cake or ice cream', /cake|cookie|pie\b|brownie|ice cream|pudding|donut|doughnut|candy|chocolate|dessert|cupcake|pastry|timbit|beavertail|butter tart|nanaimo/],
    ['yogurt, cheese or dairy', /yogurt|cheese|milk|cottage|cream/],
    ['nuts, chips or snacks', /nut|chips|popcorn|pretzel|snack|bar\b|trail mix|peanut/]
  ];
  var BAD = /\b(baby|infant|diet|nfs|ns as|dietetic|school|dry mix|powder|syrup|dressing|gravy|juice|nectar|coffee|tea|soft drink|beer|wine|liquor|cocktail|margarita|vodka|flavoring|extract|gelatin|spice|seasoning|jam|jelly|oil|margarine|lard)\b|sauce$|^(salt|butter|sugar|vinegar|honey|ketchup|mayonnaise)$/;
  // Sides that are checked on every scan, so a busy plate never loses its eggs, potatoes or toast.
  var SIDES = ['scrambled eggs', 'fried eggs', 'home fries', 'french fries', 'mashed potatoes', 'whole wheat toast', 'bread', 'bacon', 'peameal bacon', 'sausage', 'tomato', 'cucumber', 'carrots', 'broccoli', 'green beans', 'corn', 'green salad', 'coleslaw', 'white rice', 'brown rice', 'chicken wings', 'cooked vegetables', 'beef steak', 'pancake', 'baked beans'];
  var pool = null, poolWorld = false, quickCats = CATS.map(function (c) { return c[0]; });

  function learned() { try { return JSON.parse(readProfilePreference(LEARN_KEY) || '[]'); } catch (e) { return []; } }
  function learn(name) {
    name = String(name || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (name.length < 3 || name.length > 60) return;
    var l = learned().filter(function (n) { return n !== name; });
    l.unshift(name);
    try { writeProfilePreference(LEARN_KEY, JSON.stringify(l.slice(0, 60))); } catch (e) {}
  }

  async function buildPool() {
    var hasWorld = false;
    try { hasWorld = !!(typeof worldLoad528 === 'function' && await worldLoad528()); } catch (e) {}
    if (pool && (poolWorld || !hasWorld)) return pool;
    var seen = new Set(), out = [];
    function add(n) {
      n = String(n || '').toLowerCase().replace(/\s+/g, ' ').trim();
      if (n.length < 3 || n.length > 40 || BAD.test(n) || /\d/.test(n) || seen.has(n)) return;
      seen.add(n); out.push(n);
    }
    try { photoLabels().forEach(add); } catch (e) {}
    try { foods.forEach(function (f) { add(f[0].replace(/,/g, '')); }); } catch (e) {}
    if (hasWorld && typeof world528 !== 'undefined' && world528) {
      world528.forEach(function (r) {
        var n = String(r[0]).split(',')[0];
        if (/^(cereal|bread|roll|cookie|cake or cupcake|crackers)$/i.test(n.trim())) n = String(r[0]).split(',').slice(0, 2).join(' ');
        add(n);
      });
    }
    poolWorld = hasWorld;
    pool = out;
    return out;
  }

  function candidates(catIdx, learnedList) {
    var res = [], seen = new Set();
    function push(n) { if (!seen.has(n)) { seen.add(n); res.push(n); } }
    learnedList.forEach(push);
    SIDES.forEach(function (n) { if (pool.indexOf(n) >= 0) push(n); });
    catIdx.forEach(function (ci) {
      var re = CATS[ci][1], k = 0;
      for (var i = 0; i < pool.length && k < 45; i++) { if (re.test(pool[i])) { push(pool[i]); k++; } }
    });
    return res;
  }

  var cache = new Map();
  identifyPhoto = async function () {
    var img = document.getElementById('mealPhoto'), st = document.getElementById('photoStatus');
    if (!img || img.hidden || !img.src) { if (st) st.textContent = 'Choose a photo first.'; return; }
    if (photoBusy) return;
    var run = ++photoRun, src = img.src, mode = (document.getElementById('photoMode') || {}).value || 'smart';
    var ok = function () { return run === photoRun && st.isConnected && img.src === src; };
    photoBusy = true;
    try { extra(); watchMode(); } catch (e) {}
    var t0 = performance.now();
    st.textContent = 'Preparing AI scan…';
    photoQueue = photoQueue.catch(function () {}).then(async function () {
      try {
        if (!ok()) return;
        await img.decode(); if (!ok()) return;
        var key = mode + '|' + photoImage(img, [0, 0, 1, 1]);
        if (cache.has(key)) { showPhotoResults(st, cache.get(key), 0); return; }
        st.textContent = 'Loading AI model (first use needs internet)…';
        visionJob = visionJob || (async function () {
          var m = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2');
          m.env.allowLocalModels = false;
          return m.pipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32', { device: 'wasm', dtype: 'q8' });
        })();
        var clf = await visionJob; if (!ok()) return;
        st.textContent = 'Loading the food list…';
        await buildPool(); if (!ok()) return;
        var opt = { hypothesis_template: 'a photo of {}, a meal or food on a plate.' };
        async function ask(box, labels, msg) {
          if (!ok()) return null;
          st.textContent = msg;
          await new Promise(function (res) { setTimeout(res, 40); }); // let taps and menus respond between passes
          if (!ok()) return null;
          return clf(photoImage(img, box), labels, opt);
        }
        // Step 1: what kind of food is on the plate? (whole photo, then left and right halves)
        var score = new Array(CATS.length).fill(0);
        var AREAS = [[0, 0, 1, 1], [0, 0, .6, 1], [.4, 0, .6, 1], [.2, .2, .6, .6]];
        var boxes = mode === 'quick' ? [[0, 0, 1, 1]] : AREAS;
        for (var b = 0; b < boxes.length; b++) {
          var r1 = await ask(boxes[b], quickCats, 'Step 1: what kind of food is this…');
          if (!r1) return;
          r1.forEach(function (x) { var i = quickCats.indexOf(x.label); if (i >= 0) score[i] = Math.max(score[i], x.score); });
        }
        var order = score.map(function (s, i) { return [i, s]; }).sort(function (a, b) { return b[1] - a[1]; });
        var top = order.filter(function (o, n) { return n < 2 || (n < 4 && o[1] >= .08); }).map(function (o) { return o[0]; });
        // Step 2: which specific foods of those kinds?
        var L = learned(), labels = candidates(top, L);
        var found = new Map();
        var regions = boxes;
        for (var g = 0; g < regions.length; g++) {
          var r2 = await ask(regions[g], labels, 'Step 2: matching ' + labels.length + ' foods (' + (g + 1) + ' of ' + regions.length + ')…');
          if (!r2) return;
          r2.slice(0, 8).forEach(function (x) {
            var s = x.score * (L.indexOf(x.label) >= 0 ? 1.25 : 1);
            found.set(x.label, Math.max(found.get(x.label) || 0, s));
          });
        }
        if (!ok()) return;
        var groups = new Map();
        Array.from(found).sort(function (a, b) { return b[1] - a[1]; }).forEach(function (e) {
          var gk = photoGroup(e[0]);
          if (!groups.has(gk)) groups.set(gk, { g: gk, score: e[1], ns: [] });
          groups.get(gk).ns.push(e[0]);
        });
        var res = Array.from(groups.values()).slice(0, 10);
        cache.set(key, res); if (cache.size > 6) cache.delete(cache.keys().next().value);
        showPhotoResults(st, res, (performance.now() - t0) / 1000);
      } catch (err) {
        visionJob = undefined;
        if (ok()) st.textContent = 'Photo AI unavailable. Use text or voice, or retry. ' + String(err && err.message || err).slice(0, 150);
      } finally { if (run === photoRun) photoBusy = false; }
    });
    await photoQueue;
  };

  // Remember what the person picks, and add the Lens / "not right" box under the results.
  var showOld = showPhotoResults;
  showPhotoResults = function (el, res, secs) {
    showOld(el, res, secs);
    try { tickMore(el, res); } catch (e) {}
    try {
      el.querySelectorAll('select').forEach(function (s) {
        if (s.options.length && !s.dataset.snapL) {
          s.dataset.snapL = '1';
          s.addEventListener('change', function () { if (s.options[0] && s.value !== s.options[0].value) learn(s.value); });
        }
      });
      var logBtn = Array.prototype.find.call(el.querySelectorAll('button'), function (b) { return /Review nutrition/.test(b.textContent); });
      if (logBtn && !logBtn.dataset.snapL) {
        logBtn.dataset.snapL = '1';
        var oc = logBtn.onclick;
        logBtn.onclick = function () {
          el.querySelectorAll('input[type=checkbox]').forEach(function (c) {
            var sel = c.closest('div') && c.closest('div').querySelector('select');
            if (c.checked && sel) learn(sel.value);
          });
          var out = oc && oc.apply(this, arguments);
          try { addPending(); } catch (e) {}
          return out;
        };
      }
    } catch (e) {}
    extra();
  };

  // Show and pre-tick up to 5 likely foods (the old screen ticked only 2).
  function tickMore(el, res) {
    var det = el.querySelector('details'); if (!det) return;
    var rows = Array.prototype.filter.call(det.children, function (c) { return c.tagName === 'DIV'; });
    for (var i = 0; i < rows.length && i < 3; i++) {
      var sc = res[i + 2] && res[i + 2].score;
      if (!(sc >= .05)) break;
      det.parentNode.insertBefore(rows[i], det);
      var cb = rows[i].querySelector('input[type=checkbox]');
      if (cb && !cb.checked) { cb.checked = true; cb.dispatchEvent(new Event('change')); }
    }
    if (!det.querySelector('div')) det.remove();
  }

  // Changing Scan preference during a scan restarts the scan with the new choice instead of freezing.
  function watchMode() {
    var sel = document.getElementById('photoMode');
    if (!sel || sel.dataset.w559) return;
    sel.dataset.w559 = '1';
    sel.addEventListener('change', function () {
      if (!photoBusy) return;
      photoRun++; photoBusy = false;
      var st = document.getElementById('photoStatus'); if (st) st.textContent = 'Switching scan type…';
      setTimeout(function () { identifyPhoto(); }, 60);
    });
  }

  var pending = [];
  function addToMeal(list) {
    var mt = document.getElementById('mealtext'); if (!mt || !list.length) return;
    mt.value = (mt.value.trim() ? mt.value.trim() + ', ' : '') + list.join(', ');
    try { parse(); } catch (e) {}
  }
  function addPending() { if (pending.length) { addToMeal(pending); pending = []; } }
  function hasResults() {
    var st = document.getElementById('photoStatus');
    return !!(st && Array.prototype.some.call(st.querySelectorAll('button'), function (b) { return /Review nutrition/.test(b.textContent); }));
  }

  function extra() {
    var st = document.getElementById('photoStatus');
    if (!st || document.getElementById('snapExtra558')) return;
    var box = document.createElement('div');
    box.id = 'snapExtra558';
    box.style.cssText = 'margin:14px 0;padding:14px;border:1px solid var(--k-64796b,#64796b);border-radius:14px;display:grid;gap:10px';
    box.innerHTML =
      '<b style="font-size:19px;color:var(--k-ffffff,#fff)">Missing a food? Add it yourself</b>' +
      '<input id="snapType558" placeholder="Type a food, e.g. 5 slices cucumber" style="font-size:18px;min-height:48px">' +
      '<button type="button" class="wide" id="snapAdd558" style="font-size:17px;min-height:48px">Add to my meal</button>' +
      '<small id="snapNote558" style="font-size:16px;color:var(--k-c5d6c9,#c5d6c9)"></small>' +
      '<small style="font-size:16px;color:var(--k-e4eee7,#e4eee7);line-height:1.4;margin-top:6px">Not sure what it is? Check with Google Lens, then type what it says above. Rep Your World remembers it for next time. The photo only leaves your phone if you tap one of these buttons.</small>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
      '<button type="button" class="wide alt" id="snapShare558" style="font-size:17px;min-height:48px">Share photo to Lens</button>' +
      '<button type="button" class="wide alt" id="snapLens558" style="font-size:17px;min-height:48px">Open Google Lens</button></div>';
    var anchor = st.parentNode && st.parentNode.querySelector('.scan-actions');
    (anchor || st).insertAdjacentElement('afterend', box);
    var note = box.querySelector('#snapNote558');
    box.querySelector('#snapLens558').onclick = function () {
      window.open('https://lens.google.com/', '_blank', 'noopener');
      note.textContent = 'In Lens, pick this photo from your gallery. Then come back and type what it says.';
    };
    box.querySelector('#snapShare558').onclick = async function () {
      var img = document.getElementById('mealPhoto');
      try {
        var blob = await (await fetch(img.src)).blob();
        var f = new File([blob], 'meal.jpg', { type: blob.type || 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Meal photo' }); note.textContent = 'Choose Google Lens (or Google) in the share list, then come back and type what it says.'; }
        else note.textContent = 'This phone cannot share the photo from here. Use "Open Google Lens" and pick it from your gallery.';
      } catch (e) { note.textContent = 'Sharing was cancelled.'; }
    };
    box.querySelector('#snapAdd558').onclick = function () {
      var v = box.querySelector('#snapType558').value.trim();
      if (!v) { note.textContent = 'Type a food first.'; return; }
      var item = /^\s*(\d|a |an |one|two|three|small|medium|large|half)/i.test(v) ? v : 'medium ' + v;
      learn(v);
      box.querySelector('#snapType558').value = '';
      if (hasResults()) {
        pending.push(item);
        note.textContent = 'Will add: ' + pending.join(', ') + '. Add another, or tap Review nutrition & log.';
      } else {
        addToMeal([item]);
        note.textContent = 'Added "' + v + '" to your meal. Review it below.';
      }
    };
  }

  // 5.60.2: the "Manual" button opened the same "Describe your meal" page you were already on, so nothing seemed to happen.
  // Now it is called "Type it", the current way of logging is highlighted, and tapping it jumps to the text box and opens the keyboard.
  function markMethods() {
    try {
      var app = document.getElementById('app'); if (!app) return;
      app.querySelectorAll('button[onclick*="foodOpen(\'Log\'"], button[onclick*="foodStart("]').forEach(function (b) {
        var oc = b.getAttribute('onclick') || '';
        if (/foodOpen\('Log','text'\)/.test(oc)) {
          var t = Array.prototype.filter.call(b.childNodes, function (n) { return n.nodeType === 3 && /Manual/.test(n.textContent); })[0];
          if (t) t.textContent = 'Type it';
          if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', 'Type what you ate');
        }
        var m = (oc.match(/foodOpen\('Log','(\w+)'\)|foodStart\('(\w+)'\)/) || []);
        var meth = m[1] || m[2];
        var on = typeof foodPage !== 'undefined' && foodPage === 'Log' && typeof foodMethod !== 'undefined' && meth === foodMethod && meth !== 'camera' && meth !== 'gallery' ? true : (foodPage === 'Log' && (meth === 'camera' || meth === 'gallery') && (foodMethod === 'camera' || foodMethod === 'gallery') && meth === foodMethod);
        b.classList.toggle('meth-on560', !!on);
        if (on) b.setAttribute('aria-pressed', 'true'); else b.removeAttribute('aria-pressed');
      });
    } catch (e) {}
  }
  if (typeof render === 'function') { var rr = render; render = function () { var o = rr.apply(this, arguments); markMethods(); return o; }; }
  if (typeof foodOpen === 'function') {
    var fo = foodOpen;
    foodOpen = function (pg, meth) {
      var out = fo.apply(this, arguments);
      if (!window.foodlog716 && pg === 'Log' && (meth === undefined || meth === 'text')) {
        setTimeout(function () {
          var t = document.getElementById('mealtext');
          if (t && t.offsetParent !== null) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); try { t.focus({ preventScroll: true }); } catch (e) {} }
        }, 80);
      }
      return out;
    };
  }
  var st560 = document.createElement('style');
  st560.textContent = '#app button.meth-on560{outline:3px solid var(--k-a5ef91,#a5ef91);outline-offset:-3px;color:var(--k-ffffff,#fff)}';
  document.head.appendChild(st560);
  window.__snap558 = { buildPool: buildPool, candidates: candidates, CATS: CATS, learn: learn };
})();
