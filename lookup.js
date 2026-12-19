/* 5.93.7 Logging from Health Canada and barcodes.
   1. Fat from Health Canada was read from a fatty-acid line, not "Total Fat" (bread logged 0 g fat, chicken breast
      0.04 g). cnfMacros now matches nutrients by ID; this repairs foods already logged or saved as favourites by
      fetching their values again, once, when online.
   2. A Health Canada food used to be added as 100 g. Its serving sizes from Health Canada ("1 medium", "250 ml
      slices") are now offered as buttons.
   3. A barcode listing whose calories don't match its protein, carbs and fat (more than 25% apart, allowing for
      fibre) shows a warning to check the package. */
(function () {
  var SRC = 'Health Canada CNF', FLAG = 'myfit-cnf-fat-5937';

  // ---------- 1. Repair fat in logged meals and favourites ----------
  function cnfItems() {
    var out = [];
    try {
      Object.keys(S.meals || {}).forEach(function (d) { (S.meals[d] || []).forEach(function (m) { (m.items || []).forEach(function (x) { if (x && x.source === SRC) out.push(x); }); }); });
      (S.favorites || []).forEach(function (f) { (f.items || []).forEach(function (x) { if (x && x.source === SRC) out.push(x); }); });
    } catch (e) { }
    return out;
  }
  async function repair() {
    try {
      if (readProfilePreference(FLAG) === 'done') return;
      var items = cnfItems();
      if (!items.length) { writeProfilePreference(FLAG, 'done'); return; }
      if (!navigator.onLine || typeof cnfCatalog5920 !== 'function') return;
      var cat = await cnfCatalog5920(), byName = {};
      (cat || []).forEach(function (c) { byName[c.food_description] = c.food_code; });
      var names = Array.from(new Set(items.map(function (x) { return x.name; }))).slice(0, 60), fixed = {};
      for (var i = 0; i < names.length; i++) {
        var code = byName[names[i]]; if (!code) continue;
        try { fixed[names[i]] = await cnfMacros(code); } catch (e) { }
      }
      var changed = 0;
      items.forEach(function (x) {
        var v = fixed[x.name]; if (!v) return;
        if (Math.abs((x.f || 0) - v.f) > 0.01) { x.f = v.f; changed++; }
        if (x.fibre == null && v.fibre != null) x.fibre = v.fibre;
      });
      if (changed) save();
      writeProfilePreference(FLAG, 'done');
      if (changed && typeof render === 'function') render();
    } catch (e) { }
  }
  window.addEventListener('load', function () { setTimeout(repair, 4000); });
  window.addEventListener('online', repair);

  // ---------- 2. Health Canada serving sizes ----------
  function grams(cf) { return Math.round(cf * 100); }
  function measures(list) {
    var seen = {}, out = [];
    (list || []).forEach(function (m) {
      var g = grams(+m.conversion_factor_value), n = String(m.measure_name || '').trim();
      if (!(g > 0) || !n || /^100\s?g$/i.test(n) || seen[g]) return;
      seen[g] = 1; out.push({ name: n, g: g });
    });
    // Everyday pieces first ("1 medium", "1 slice"), then volumes.
    out.sort(function (a, b) { return (/ml\b/i.test(a.name) - /ml\b/i.test(b.name)) || a.g - b.g; });
    return out.slice(0, 6);
  }
  if (typeof addCNF === 'function') {
    var baseAdd = addCNF;
    window.addCNF = addCNF = async function (code) {
      var before = draft.length;
      await baseAdd.apply(this, arguments);
      var item = draft[draft.length - 1], box = $('lookupResults');
      if (draft.length === before || !item || item.source !== SRC || !box) return;
      try {
        var ms = measures(await cnf('servingsize', code));
        if (!ms.length || draft[draft.length - 1] !== item) return;
        box.innerHTML = '<p>Added 100 g of ' + esc(item.name) + '. Pick a serving or adjust the weight:</p><div class="nutrition-actions">' +
          ms.map(function (m, i) { return '<button class="alt" data-serving5937="' + i + '">' + esc(m.name) + ' · ' + m.g + ' g</button>'; }).join('') + '</div>';
        box.querySelectorAll('[data-serving5937]').forEach(function (b) {
          b.onclick = function () {
            var m = ms[+b.dataset.serving5937]; item.g = m.g; drawDraft();
            box.textContent = 'Set to ' + m.name + ' (' + m.g + ' g). Adjust the weight if needed.';
          };
        });
      } catch (e) { }
    };
  }

  // ---------- 3. Barcode listings that don't add up ----------
  function mismatch(x) {
    var fib = x.fibre > 0 ? x.fibre : 0, est = 4 * x.p + 4 * Math.max(0, x.c - fib) + 2 * fib + 9 * x.f;
    return x.k > 40 && Math.abs(est - x.k) / x.k > 0.25 ? Math.round(est) : null;
  }
  if (typeof barcodeResult === 'function') {
    var baseResult = barcodeResult;
    window.barcodeResult = barcodeResult = function (x, box) {
      var r = baseResult.apply(this, arguments);
      try {
        var est = mismatch(x);
        if (est != null && box) {
          var p = document.createElement('p'); p.className = 'warn5937';
          p.textContent = 'Check this one against the package: the listing says ' + Math.round(x.k) + ' kcal per 100 ' + (x.unit === 'mL' ? 'mL' : 'g') +
            ', but its protein, carbs and fat add up to about ' + est + ' kcal.';
          box.insertBefore(p, box.querySelector('label'));
        }
      } catch (e) { }
      return r;
    };
  }
  window.lookup5937 = { measures: measures, mismatch: mismatch, repair: repair, cnfItems: cnfItems };
})();
