/* MyFit 7.18.0 Groceries: the shopping list comes first, everything else sits in pull-downs.
   The page is still built by shoppingView() and the layers around it. This one only rearranges what they
   drew, with the app's own controls: dates and cost on top, then the aisles, then shopping day and store,
   kitchen and freezing, and More. Anything it doesn't know goes under More, so nothing can get lost.
   Also: Groceries opens on the period the person shops for, ticked items sink, a finished aisle folds,
   and an item's page shows its meals and its amount. Open pull-downs are remembered until the app closes. */
(function () {
  'use strict';
  if (window.groclist718 || typeof shoppingView !== 'function' || typeof render !== 'function') return;
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var E = function (s) { return esc(String(s == null ? '' : s)); };
  var open = {}, moved = null;

  function cfg() { var c = S.cycle582; return c && c.every ? c : null; }
  function onList() { return tab === 'Planner' && plannerTab === 'Groceries' && !!document.querySelector('#app .groc517'); }
  function money(t) { var m = String(t || '').match(/\$[\d,]+(?:\.\d+)?/); return m ? m[0] : ''; }
  function whole(t) { return t ? '$' + Math.round(+t.replace(/[$,]/g, '')).toLocaleString() : ''; }

  /* ---------- pull-downs ---------- */
  function drop(key, title, sub, side) {
    var d = document.createElement('details'); d.className = 'gl-drop'; d.dataset.gl = key; d.open = !!open[key];
    var s = document.createElement('summary');
    s.innerHTML = '<span><b>' + E(title) + '</b>' + (sub ? '<small>' + E(sub) + '</small>' : '') + '</span>' + (side ? '<em>' + E(side) + '</em>' : '');
    s.addEventListener('click', function () { open[key] = !d.open; }); // at the tap, before it opens or closes
    var b = document.createElement('div'); b.className = 'gl-body';
    d.appendChild(s); d.appendChild(b); d.body = b;
    return d;
  }
  function box7(h) { var d = document.createElement('div'); d.className = 'gl-r7'; d.innerHTML = '<p>' + h + '</p>' + realistic747.button(); return d; }
  function into(d, nodes) { nodes.forEach(function (n) { if (n) d.body.appendChild(n); }); return d; }

  /* ---------- the list ---------- */
  var later = /^Fresh top-up/; // bought on another day, so it isn't counted with this shop
  function boxes(a) { return [].slice.call(a.querySelectorAll('.item517 input[type=checkbox]')); }
  function counts(root) {
    var all = [], done = 0;
    root.querySelectorAll('.aisle541').forEach(function (a) { if (!later.test(a.dataset.name)) all = all.concat(boxes(a)); });
    all.forEach(function (x) { if (x.checked) done++; });
    return { all: all.length, done: done };
  }
  function label(a) {
    var b = boxes(a), n = b.length, k = b.filter(function (x) { return x.checked; }).length;
    a.classList.toggle('gl-done', k === n);
    a.querySelector('summary small').textContent = k === n ? 'All picked up' : n + ' item' + (n > 1 ? 's' : '') + (k ? ' \u00b7 ' + k + ' picked up' : '');
  }
  function sink(a) { // picked up items go under the rest, both in their usual order
    boxes(a).map(function (x) { return x.closest('.item517'); }).sort(function (p, q) {
      return p.querySelector('input').checked - q.querySelector('input').checked || p.dataset.gl - q.dataset.gl;
    }).forEach(function (r) { a.appendChild(r); });
  }
  function aisle(head, items) {
    var name = head.textContent.trim(), key = 'aisle:' + name, a = document.createElement('details');
    a.className = 'd538 aisle541'; a.dataset.k538 = key; a.dataset.name = name;
    a.innerHTML = '<summary><span><b>' + E(name) + '</b><small></small></span></summary>';
    items.forEach(function (r, i) { r.dataset.gl = i; a.appendChild(r); });
    a.firstChild.addEventListener('click', function () { open[key] = !a.open; });
    label(a); sink(a);
    return a;
  }
  function allLabel(g) {
    var b = g.querySelector('.open541'); if (!b) return;
    var every = [].every.call(g.querySelectorAll('.aisle541'), function (a) { return a.open; });
    b.textContent = every ? 'Close all aisles' : 'Open all aisles';
  }

  function costText(total) {
    var line = total.querySelector('.line'), btxt = (line && line.querySelector('b') && line.querySelector('b').textContent) || '', food = money(btxt);
    var bud = money(line && line.querySelector('.muted') && line.querySelector('.muted').textContent), till = money((total.querySelector('.fd587 b') || {}).textContent);
    var num = function (t) { return +String(t || '').replace(/[$,]/g, '') || 0; }, more = num(till) - num(food) >= 1;
    var unit = /this month/.test(btxt) ? 'this month' : /this week/.test(btxt) ? 'this week' : 'until your next shop';
    var head = unit === 'this week' ? 'This week\u2019s groceries' : unit === 'this month' ? 'This month\u2019s groceries' : 'Groceries until your next shop';
    // 7.44.0 one number: what the meals use, against the budget. The till amount is explained, not a second headline.
    return { title: head + ': about ' + whole(food) + (bud ? ' of your ' + whole(bud) : ''), sub: (more ? 'At the till this shop: ' + whole(till) + ' (oil, spices and staples last longer)' : '') + (bud ? '' : (more ? '. ' : '') + 'No budget set yet'), over: !!total.querySelector('.bar517 .over') };
  }

  function arrange() {
    var g = document.querySelector('#app .groc517'); if (!g || g.dataset.gl) return;
    g.dataset.gl = '1'; g.classList.add('gl');
    var kids = [].slice.call(g.children), used = [];
    var is = function (sel) { return kids.filter(function (n) { return n.matches(sel); }); };
    var one = function (n) { if (n) used.push(n); return n || null; };
    var btn = function (re) { return one(kids.filter(function (n) { return n.tagName === 'BUTTON' && re.test(n.getAttribute('onclick') || ''); })[0]); };

    var total = one(is('.total517')[0]), topup = one(is('.tu582')[0]), mini = one(is('.mini517')[0]);
    var line = one(is('.line').filter(function (n) { return n.querySelector('button[onclick*=movePlannerPeriod]'); })[0]);
    var back = kids.filter(function (n) { return n.tagName === 'BUTTON' && /^Back to/.test(n.textContent.trim()); }); back.forEach(one);
    var next = btn(/reviewNextWeek532/), meals = btn(/reviewGroceryMeals532/), scan = btn(/scan517/);
    var ask = one(is('#cy582c')[0]), chip = one(is('.chip582')[0]), store = one(is('.store517')[0]);
    var basket = one(is('.b583')[0]), freeze = one(is('.frz582')[0]), have = one(is('.have583')[0]), hint = one(is('.hint517')[0]);
    var budget = one(kids.filter(function (n) { return n.matches('details.more517') && n.querySelector('.budget516, [class*=budget516]'); })[0]);

    // aisles
    var aisles = [];
    is('.aisle517').forEach(function (h) {
      var items = [], n = h.nextElementSibling;
      while (n && n.classList.contains('item517')) { items.push(n); n = n.nextElementSibling; }
      if (!items.length) return;
      one(h); items.forEach(one); aisles.push(aisle(h, items)); h.remove();
    });
    aisles.sort(function (a, b) { return later.test(a.dataset.name) - later.test(b.dataset.name); });
    var first = aisles.filter(function (a) { return !a.classList.contains('gl-done') && !later.test(a.dataset.name); })[0];
    aisles.forEach(function (a) { var k = a.dataset.k538; a.open = k in open ? open[k] : a === first; });

    var out = [], hold = document.createElement('div');
    aisles.forEach(function (a) { hold.appendChild(a); });
    var c = counts(hold), range = line ? (line.querySelector('b') || {}).textContent || '' : '';
    var ds0 = plannerPeriod(day(), groceryRange), from = window.kitchen734 ? kitchen734.start(ds0) : ds0[0]; // 7.34.0 the first list starts the day someone joins
    if (range && from !== ds0[0]) { range = plannerShortDate(from) + ' \u2013 ' + plannerShortDate(ds0[ds0.length - 1]); line.querySelector('b').textContent = range; }
    var on = mini && mini.querySelector('.on');
    out.push(into(drop('when', range, on ? on.textContent.trim() : '', c.all ? c.done + ' of ' + c.all + ' picked up' : ''), [mini, line].concat(back, next)));
    if (total) {
      var t = costText(total), cost = drop('cost', t.title, t.sub); cost.classList.toggle('gl-over', t.over);
      var r7 = t.over && window.realistic747 ? realistic747.note() : ''; // 7.47.0 a budget no full week can meet
      out.push(into(cost, [r7 ? box7(r7) : null, total, topup, budget]));
    } else if (budget) used.pop();
    /* 7.34.0 the first list looks long: one line says why. The shopping-day question waits below the list until that's answered, so the list still starts on the first screen. */
    var maya = aisles.length ? safe(function () { return kitchen734.note(); }, null) : null;
    if (maya) out.push(into(drop('maya', 'Already have some of this?', 'This covers everything your meals need'), [maya]));
    var often = ask ? into(drop('ask', 'How often do you shop?', 'Set your shopping day and the list covers you until then'), [ask]) : null; if (often && !maya) out.push(often);
    if (aisles.length > 1) {
      var all = document.createElement('button'); all.className = 'open541'; all.type = 'button';
      all.onclick = function () {
        var list = [].slice.call(g.querySelectorAll('.aisle541')), o = !list.every(function (x) { return x.open; });
        list.forEach(function (x) { x.open = o; open[x.dataset.k538] = o; }); allLabel(g);
      };
      out.push(all);
    }
    out = out.concat(aisles);
    // the coach changed meals to share ingredients: said on the page, because it can be undone
    var note = basket && basket.querySelector('.bn583'); if (note) out.push(note);
    if (!aisles.length) { var none = one(kids.filter(function (n) { return n.tagName === 'P' && /No groceries/.test(n.textContent); })[0]); if (none) out.push(none); }
    if (hint) out.push(hint);
    if (scan) out.push(scan);
    if (often && maya) out.push(often);
    if (chip || store) {
      var how = chip ? (chip.querySelector('b') || {}).textContent : '', where = S.store517 && store ? (store.querySelector('b') || {}).textContent : 'no store chosen';
      out.push(into(drop('shop', ask || !chip ? 'Store' : 'Shopping day and store', ask || !chip ? where.replace(/^no/, 'No') : how + ' \u00b7 ' + where), [chip, store]));
    }
    var kit = basket && basket.querySelector('.bk583');
    if (kit || freeze || have) {
      var n = kit && (kit.textContent.match(/(\d+) items? already/) || [])[1];
      out.push(into(drop('home', freeze ? 'My kitchen and freezing' : 'My kitchen', n ? n + ' item' + (n === '1' ? '' : 's') + ' left off, already at home' : 'What you have' + (freeze ? ', and what to freeze' : '')), [kit, freeze, have]));
    }
    var share = null;
    if (basket) { share = document.createElement('details'); share.className = 'more517 gl-share'; share.open = !!open.share; share.innerHTML = '<summary>Which meals use what</summary>'; share.firstChild.addEventListener('click', function () { open.share = !share.open; }); share.appendChild(basket); }
    var rest = kids.filter(function (n) { return used.indexOf(n) < 0 && n.isConnected; });
    var pill = document.querySelector('#app > section:not(.groc517) > .pill'), coach = pill && pill.parentNode; // the coach's line about meals
    out.push(into(drop('more', 'More', 'Meals, amounts, spices, coach note'), [meals, share].concat(rest, coach)));
    g.textContent = ''; out.forEach(function (x) { g.appendChild(x); });
    allLabel(g);
    g.querySelectorAll('.aisle541').forEach(function (a) { a.addEventListener('toggle', function () { allLabel(g); }); });
  }

  /* ---------- ticking ---------- */
  var timer = 0;
  function recount(g) {
    var c = counts(g), em = g.querySelector('[data-gl=when] > summary em'); if (em) em.textContent = c.done + ' of ' + c.all + ' picked up';
  }
  function reprice() { // what's left to pay follows the ticks
    var g = document.querySelector('#app .groc517.gl'); if (!g || !onList()) return;
    var t = document.createElement('template'); t.innerHTML = safe(function () { return shoppingView(); }, '');
    var a = t.content.querySelector('.total517'), b = g.querySelector('.total517'), s = g.querySelector('[data-gl=cost] > summary'); if (!a || !b || !s) return;
    b.innerHTML = a.innerHTML; var x = costText(b);
    s.querySelector('b').textContent = x.title; s.querySelector('small').textContent = x.sub; s.parentNode.classList.toggle('gl-over', x.over);
  }
  document.addEventListener('change', function (ev) {
    var box = ev.target, row = box.closest && box.closest('#app .groc517.gl .item517'); if (!row || box.type !== 'checkbox') return;
    var a = row.closest('.aisle541'), g = row.closest('.groc517'); if (!a) return;
    row.classList.toggle('have', box.checked); label(a); recount(g);
    clearTimeout(timer);
    timer = setTimeout(function () { // a moment later, so a quick second tap lands on the row it was meant for
      if (!g.isConnected) return;
      g.querySelectorAll('.aisle541').forEach(sink);
      if (a.classList.contains('gl-done') && a.open) {
        a.open = false; open[a.dataset.k538] = false;
        var nx = [].filter.call(g.querySelectorAll('.aisle541'), function (x) { return !x.classList.contains('gl-done') && !later.test(x.dataset.name); });
        if (nx.length && !nx.some(function (x) { return x.open; })) { nx[0].open = true; open[nx[0].dataset.k538] = true; }
      }
      reprice();
    }, 900);
  });

  /* ---------- an item's page: its meals and its amount ---------- */
  if (typeof priceSheet517 === 'function') {
    var sheet0 = priceSheet517;
    window.priceSheet517 = priceSheet517 = function (n) {
      var r = sheet0.apply(this, arguments);
      safe(function () {
        var p = document.querySelector('#sheet517 .panel517'), h = p && p.querySelector('h2'); if (!onList() || !h || h.textContent.indexOf(n) !== 0 || p.querySelector('.gl-item')) return;
        var ds = plannerPeriod(day(), groceryRange), st = listState517(ds), adj = st.adjustments[n], need = st.bag[n];
        var uses = safe(function () { return basket583.meals(n, ds); }, []);
        var part = safe(function () { return kitchen583.some(n, ds); }, 0), box = document.createElement('div'); box.className = 'gl-item';
        box.innerHTML = (part > 0 ? '<p class="gl-part">You have some at home (' + E(kitchen583.text(n, part)) + '), so this is the rest.</p>' : '') + (uses.length ? '<details' + (uses.length <= 3 ? ' open' : '') + '><summary>Used in ' + uses.length + ' meal' + (uses.length > 1 ? 's' : '') + '</summary>' + uses.map(function (u) {
          return '<div class="gl-use"><span>' + E(u.when) + '</span><div><b>' + E(u.name) + '</b><small>' + E(u.meal) + (u.thaw ? ' \u00b7 thaw ' + E(u.thaw) + ' night' : '') + '</small></div></div>';
        }).join('') + '</details>' : '') +
          '<label>Amount to buy<input id="glQty" maxlength="60" placeholder="' + E(shopQty(n, need)) + '" value="' + E(adj && adj.grams === need ? adj.quantity : '') + '"></label>' +
          '<small>Leave blank for the planned amount.</small><button class="alt wide" type="button">Save amount</button>';
        box.querySelector('button').onclick = function () { amount(n, box.querySelector('#glQty').value); };
        p.appendChild(box);
      });
      return r;
    };
  }
  function amount(n, v) { // the page's own "Adjust a shopping quantity" form does the saving
    var a = document.getElementById('shoppingAdjustItem'), b = document.getElementById('shoppingAdjustQty'); if (!a || !b) return;
    a.value = n; b.value = v; closeSheet517(); saveShoppingQuantity();
  }

  /* ---------- open on the period the person shops for ---------- */
  function home() { // Planner goes back to today unless another day was picked since
    if (moved && plannerDate === moved) plannerDate = today();
    moved = null;
  }
  ['save', 'show'].forEach(function (k) { // these pick the shopping period's first day too
    var f0 = window.cycle582 && cycle582[k]; if (!f0) return;
    cycle582[k] = function () {
      var free = !plannerDate || plannerDate === today() || plannerDate === moved, r = f0.apply(this, arguments);
      if (free && groceryRange === 'Cycle' && plannerDate !== today()) moved = plannerDate;
      return r;
    };
  });
  var section0 = openPlannerSection517;
  window.openPlannerSection517 = openPlannerSection517 = function (x) {
    if (x !== 'Groceries') { home(); return section0.apply(this, arguments); }
    var c = cfg(), cyc = c && (c.every === '2weeks' || c.every === 'twice');
    plannerArea = 'Meals'; plannerTab = 'Groceries'; groceryRange = cyc ? 'Cycle' : c && c.every === 'month' ? 'Month' : 'Week';
    if (cyc && (!plannerDate || plannerDate === today())) { var t = cycle582.target(); if (t !== today()) plannerDate = moved = t; }
    render(); window.scrollTo(0, 0);
  };
  var main0 = openMainTab;
  window.openMainTab = openMainTab = function () { home(); return main0.apply(this, arguments); };

  var render0 = render;
  window.render = render = function () {
    var r = render0.apply(this, arguments);
    var on = safe(onList, false); document.body.classList.toggle('gl-on', on);
    if (on) {
      var g = document.querySelector('#app .groc517'), was = g.innerHTML;
      try { arrange(); } catch (e) { console.warn('groclist', e); g.innerHTML = was; g.classList.remove('gl'); } // keep the plain page
    }
    return r;
  };
  window.groclist718 = { arrange: arrange, reprice: reprice, amount: amount };
  safe(function () { if (onList()) render(); });
})();
