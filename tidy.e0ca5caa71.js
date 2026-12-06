/* MyFit 5.39.1 tidy layer (cleanup + width fix + bigger stretch text + consistent layout) "tidy" layer: cleans up every tab after it is drawn, without removing any feature.
   - The "Your coach explains" box becomes a thin "About this tab" line (tap to read, tour button inside).
   - One home per feature, shorter screens, tap-to-open sections that show a one-line preview.
   - The floating coach icon stays the chat (nothing here touches it).
   Runs after every redraw of #app (MutationObserver), so it is safe with all older patches. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  if (!app) return;
  var OPEN = {};                       // which tap-to-open sections the person opened this session
  var busy = false;

  var css = '' +
    '.tip538{margin:6px 0 10px;border:1px dashed #33463b;border-radius:12px;background:#151e19;color:#a6b9ad;font-size:14px}' +
    '.tip538>summary{padding:9px 12px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:8px}' +
    '.tip538>summary::-webkit-details-marker{display:none}.tip538>summary:after{content:"›";font-weight:700}.tip538[open]>summary:after{content:"⌄"}' +
    '.tip538>div{padding:0 12px 12px}.tip538 p{margin:0 0 10px;color:#dfe9e2}' +
    '.d538{margin:10px 0;border:1px solid #2a3a31;border-radius:16px;background:#1a251f}' +
    '.d538>summary{padding:13px 14px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:10px}' +
    '.d538>summary::-webkit-details-marker{display:none}.d538>summary:after{content:"›";font-weight:700;color:#a5ef91}.d538[open]>summary:after{content:"⌄"}' +
    '.d538>summary b{display:block}.d538>summary small{color:#a6b9ad}.d538>section,.d538>div.in538{margin:0!important;border:0!important;background:transparent!important;box-shadow:none!important}' +
    '.slim538{display:flex;align-items:center;gap:10px;padding:10px 14px!important}.slim538 p{margin:0;flex:1;font-size:14px}.slim538 button{width:auto!important;flex:none;margin:0!important;padding:9px 14px}' +
    '.quick538{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important}.quick538 button{padding:10px 2px!important;font-size:12px!important;min-height:0!important;margin:0!important}.quick538 button svg,.quick538 button img{display:none}' +
    '[data-tab538=Home] .c537 svg{width:66px;height:66px}[data-tab538=Home] .c537 h3{margin-bottom:6px}[data-tab538=Home] .c537 p{margin:6px 0}' +
    '.row4538{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px}.row4538 button{padding:9px 4px!important;font-size:13px!important;margin:0!important}' +
    '.gh538{font-size:11px;letter-spacing:.1em;color:#a5ef91;font-weight:700;margin:16px 4px 6px}' +
    '.prim538{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-bottom:8px}.prim538 button{padding:13px 6px}' +
    '.meth538{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important}.meth538 button{padding:10px 2px!important;font-size:12.5px!important;margin:0!important}' +
    '.intro538{margin:2px 4px 8px!important;font-size:14px;padding:0!important;border:0!important;background:transparent!important;color:#a6b9ad;font-size:13px}.intro538 p{margin:0}' +
    '.wk538 .d537.hide538{display:none}.wk538.all538 .d537.hide538{display:flex}.more538{background:transparent!important;color:#a5ef91!important;padding:6px 0!important;font-weight:700;width:auto!important}' +
    '.tools538{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px}.tools538 button{margin:0!important;padding:10px 4px!important;font-size:13px!important}' +
    '.head538 .hrow538{display:flex;align-items:center;gap:12px}.head538 .hrow538>div:first-child img{width:56px;height:56px;border-radius:50%;object-fit:cover}' +
    '.head538 h2{margin:0;font-size:20px}.head538 .tag538{margin:2px 0 0;color:#a6b9ad;font-size:13px}.head538 .acts538{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin-top:10px}.head538 .acts538>*,.head538 .hrow538>*{min-width:0;max-width:100%}.head538{max-width:100%;overflow:hidden}.head538 #coachCustomize[open]{border:0;padding:0;background:transparent;margin:0 -8px!important}.head538 #coachCustomize[open]>section{margin:8px 0 0}' +
    '.head538 .acts538 details>summary{text-align:center}.head538 small.fc538{display:block;margin-top:8px;color:#7f9387}' +
    '.pair538{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.pair538 section{margin:0!important;padding:10px!important;flex-direction:column;align-items:flex-start;gap:6px}.pair538 section button{width:100%}' +
    '.one538{padding:10px 14px!important}.one538 .pill{display:inline-block;margin-right:6px}' +
    '[data-tab538=Planner] .week-day{padding:8px 10px!important;font-size:13px}' +
    '#sheet517 .c537 small{font-size:15.5px!important;line-height:1.45;color:#c9d6cd}#sheet517 .c537 p{margin:0 0 14px;font-size:16px}#sheet517 .c537 p b{font-size:18px}' +
    '.c537 a[onclick^="c537.photos"],.c537 a[href*="youtube.com"]{display:inline-block;font-size:15px!important;font-weight:700;color:#142019!important;background:#a5ef91;padding:9px 14px;border-radius:10px;text-decoration:none!important;margin:8px 8px 0 0}' +
    '.c537 a[href*="youtube.com"]{background:#2a3a31;color:#e8f0ea!important}.c537 small{font-size:14px}.c537 a{color:#a5ef91}' +
    '.g538{margin-top:0!important}.d538 .ccard518>.line{display:none}.d538 .rcard518>.mut518{display:none}' ;

  // 5.38.3 consistency layer: one look for text, headings, cards, buttons, links and tap-to-open rows on every tab and pop-up sheet.
  css += '' +
    // Text: one body size, one muted size and colour (tags/badges excluded).
    '#app p,#sheet517 p{font-size:15.5px;line-height:1.45}' +
    '#app small:not(.tg537):not(.lab522):not(.pill),#sheet517 small:not(.tg537){font-size:14px!important;line-height:1.4;color:#aebfb4}' +
    '#app h2,#sheet517 h2{font-size:22px;margin:4px 0 10px;line-height:1.2}#app h3,#sheet517 h3{font-size:18px;margin:0 0 10px;line-height:1.25}' +
    // Cards: same corners, padding and gap between them.
    '#app>section:not(.intro538),.dash>section,.nutrition-hub>section,#app>details.d538,.dash>details.d538,.nutrition-hub>details.d538{border-radius:18px!important;margin:12px 0!important}' +
    '#app>section:not(.intro538),.dash>section,.nutrition-hub>section{padding:16px!important}' +
    // Buttons: same corners, comfortable tap size, no tiny labels.
    '#app button,#sheet517 button{border-radius:12px}#nav button{border-radius:0}' +
    '#app button:not(.p537):not(.more538):not(.link518):not(.inline518),#sheet517 button:not(.p537){min-height:44px;font-size:max(14px,1em)}' +
    '.quick538 button,.meth538 button,.row4538 button,.tools538 button{font-size:14px!important;min-height:46px}' +
    '.p537,.chips518 button{border-radius:99px!important}' +
    // Links: no default blue anywhere. Inside text they are green; outside links (videos, sites) look like buttons.
    '#app a,#sheet517 a{color:#a5ef91;font-weight:700;text-decoration:none}' +
    '#app a[target=_blank],#sheet517 a[target=_blank]{display:inline-block;font-size:15px!important;color:#e8f0ea!important;background:#2a3a31;padding:10px 14px;border-radius:12px;margin:8px 8px 0 0}' +
    '#app a[target=_blank]:before,#sheet517 a[target=_blank]:before{content:"▶ "}#app a[target=_blank][href*="youtube"]:before,#sheet517 a[target=_blank][href*="youtube"]:before{content:""}' +
    '.upd524 a{text-decoration:underline;font-weight:600}' +
    // Tap-to-open rows: same spacing and the same › arrow everywhere (instead of mixed ▶ triangles).
    '#app details>summary,#sheet517 details>summary{list-style:none;padding:12px 26px 12px 0;position:relative;font-size:16px}' +
    '#app details>summary::-webkit-details-marker,#sheet517 details>summary::-webkit-details-marker{display:none}' +
    '#app details:not(.d538):not(.tip538)>summary:after,#sheet517 details>summary:after{content:"›";position:absolute;right:4px;top:50%;transform:translateY(-50%);font-weight:800;font-size:20px;color:#a5ef91}' +
    '#app details:not(.d538):not(.tip538)[open]>summary:after,#sheet517 details[open]>summary:after{content:"⌄";transform:translateY(-70%)}' +
    '#app details>summary small{margin:2px 0 0!important;display:block}' +
    '.workout-example{padding:4px 0!important;margin:0!important}.workout-example>summary{padding:12px 26px 12px 0!important}' +
    '.tag538,.intro538 p{font-size:14px!important;line-height:1.4}.dash-rings small{font-size:12px!important}' +
    '.d538>summary{padding:13px 14px!important}.d538>summary:after{position:static!important;transform:none!important}.tip538>summary{padding:9px 12px!important;font-size:14px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function qa(sel, root) { return Array.prototype.slice.call((root || app).querySelectorAll(sel)); }
  function q(sel, root) { return (root || app).querySelector(sel); }
  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function btn(root, re) { return qa('button', root).filter(function (b) { return re.test(txt(b)); })[0]; }
  function rename(b, label) { if (b && b.childElementCount === 0) b.textContent = label; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // Wrap an element in a tap-to-open box that remembers if it was opened.
  function disclose(el, key, title, preview) {
    if (!el || !el.parentNode || el.closest('.d538')) return null;
    var d = document.createElement('details');
    d.className = 'd538'; d.dataset.k538 = key;
    d.innerHTML = '<summary><span><b>' + esc(title) + '</b>' + (preview ? '<small>' + esc(preview) + '</small>' : '') + '</span></summary>';
    el.parentNode.insertBefore(d, el); d.appendChild(el);
    if (OPEN[key]) d.open = true;
    d.addEventListener('toggle', function () { OPEN[key] = d.open; });
    return d;
  }

  // 1. Every tab: the big explainer box becomes a thin line.
  function tips() {
    qa(':scope > section').forEach(function (s) {
      var h = q(':scope > h3', s);
      if (!h || txt(h) !== 'Your coach explains') return;
      var d = document.createElement('details'); d.className = 'tip538';
      d.innerHTML = '<summary><span>💡 About this tab</span></summary><div></div>';
      var body = d.lastChild;
      qa(':scope > p, :scope > button', s).forEach(function (n) { body.appendChild(n); });
      var b = q('button', body); if (b) { b.className = 'alt wide'; b.textContent = 'Replay the tour'; }
      s.replaceWith(d);
      var first = app.firstElementChild, it = intro();
      if (it && it !== d) it.after(d); else if (first !== d) app.prepend(d);
    });
  }

  function home() {
    var dash = q('.dash'); if (!dash) return;
    // Setup reminder: one slim line.
    var setup = qa(':scope > section').filter(function (s) { return btn(s, /^Complete profile setup$/); })[0];
    if (setup) { setup.classList.add('slim538'); var p = q('p', setup); if (p) p.innerHTML = '<b>Finish setup</b> so targets and workouts fit you.'; rename(btn(setup, /^Complete profile setup$/), 'Continue'); }
    // Same words as Food.
    var nx = q('.next522');
    if (nx) { rename(btn(nx, /^I had it$/), 'I ate this'); rename(btn(nx, /^Something else$/), 'Swap'); }
    // Quick row: four small buttons, including Log an activity (moved up from the bottom).
    var quick = q('.quick591', dash);
    var act = qa(':scope > section').filter(function (s) { return btn(s, /^Log an activity$/) && s.children.length === 1; })[0];
    if (quick) {
      quick.classList.add('quick538');
      rename(btn(quick, /^Add water/), '💧 Add water');
      if (act) { var ab = btn(act, /^Log an activity$/); ab.className = 'alt'; ab.textContent = 'Log activity'; quick.appendChild(ab); act.remove(); }
    }
    // Daily check-in: tap to open, shows if already done.
    var ck = q('.ccard518');
    if (ck) {
      var done = qa('.chips518 button, .faces518 button', ck).some(function (b) { return b.className && b.className.trim(); });
      disclose(ck, 'checkin', 'How are you today?', done ? '✓ Checked in · tap to change' : '10 seconds · optional · sleep, energy, steps');
    }
    // Balance card moves inside, above "More", so "More" is the last thing on the page.
    var bal = qa(':scope > section.c537').filter(function (s) { return q('.r', s); })[0];
    var more = q('.more522', dash);
    if (bal && more) dash.insertBefore(bal, more);
    if (bal) {
      var rows = qa('.row537', bal);
      if (rows.length === 2 && !q('.row4538', bal)) {
        var r = document.createElement('div'); r.className = 'row4538';
        qa('button', rows[0]).concat(qa('button', rows[1])).forEach(function (b) { r.appendChild(b); });
        rows[0].replaceWith(r); rows[1].remove();
      }
    }
  }

  function food() {
    var hub = q('.nutrition-hub'); if (!hub || q('.meth538', hub)) return;
    var h2 = q(':scope > h2', hub);
    var quickH = qa(':scope > h3', hub).filter(function (h) { return txt(h) === 'Quick log'; })[0];
    var drink = btn(hub, /^Log a drink$/);
    var log = qa(':scope > section', hub).filter(function (s) { return txt(q(':scope > h3', s)) === 'Food log'; })[0];
    var hyd = q(':scope > .hydration594', hub);
    var kcal = qa(':scope > section', hub).filter(function (s) { return q(':scope > .metric', s); })[0];
    var fq = q(':scope > .fq518', hub);
    var coach = qa(':scope > section', hub).filter(function (s) { return q(':scope > .pill', s); })[0];
    var acts = qa(':scope > .nutrition-actions', hub);
    var methods = acts.filter(function (a) { return btn(a, /Snap meal|Barcode/); })[0];
    var tools = acts.filter(function (a) { return btn(a, /^Diary$/); })[0];
    var sched = q(':scope > details.daily-disclosure', hub);
    if (quickH) quickH.remove();
    // Totals first; the protein/variety strip joins the totals card; the duplicate Calories bar is hidden.
    var after = h2 || hub.firstChild;
    function put(el) { if (!el) return; if (after && after.parentNode === hub) after.after(el); else hub.prepend(el); after = el; }
    if (kcal) {
      var cl = qa(':scope > .line', kcal).filter(function (l) { return /^Calories/.test(txt(l)); })[0];
      if (cl) { cl.style.display = 'none'; var nb = cl.nextElementSibling; if (nb && nb.classList.contains('bar')) nb.style.display = 'none'; }
      if (fq) { fq.style.cssText = 'margin:8px 0 0;padding:0;border:0;background:transparent;box-shadow:none'; kcal.appendChild(fq); }
      put(kcal);
    }
    put(coach);
    // One "Add food" block: two main ways first, the rest as small buttons (drink included).
    if (methods) {
      var h = document.createElement('div'); h.className = 'gh538'; h.textContent = 'ADD FOOD'; put(h);
      var prim = document.createElement('div'); prim.className = 'prim538';
      var snap = btn(methods, /Snap meal/), search = btn(methods, /^Search food$/);
      [snap, search].forEach(function (b) { if (b) { b.className = ''; prim.appendChild(b); } });
      put(prim);
      methods.classList.add('meth538');
      if (drink) { drink.className = 'alt'; drink.textContent = 'Drink'; methods.appendChild(drink); }
      put(methods);
    }
    if (log) put(log);
    if (hyd) {
      var amt = txt(q(':scope > p', hyd));
      put(hyd);
      var wd = disclose(hyd, 'water', '💧 Water', amt + ' · tap to add'); if (wd) after = wd;
    }
    if (sched) put(sched);
    if (tools) {
      rename(btn(tools, /^Settings$/), 'Food settings');
      var mh = document.createElement('div'); mh.className = 'gh538'; mh.textContent = 'MORE'; put(mh); put(tools);
    }
    qa('button').forEach(function (b) { if (txt(b) === 'I had it') rename(b, 'I ate this'); });
  }

  function intro() {
    var s = app.firstElementChild; if (s && s.classList.contains('tip538')) s = s.nextElementSibling;
    if (s && s.tagName === 'SECTION' && s.children.length === 1 && s.firstElementChild.tagName === 'P') return s;
    return null;
  }

  function workout() {
    var wk = qa(':scope > section.c537').filter(function (s) { return qa('.d537', s).length; })[0];
    var tr = qa(':scope > section').filter(function (s) { return txt(q(':scope > h2', s)) === 'Training and records'; })[0];
    if (!wk && !tr) return;
    var it = intro(); if (it) it.classList.add('intro538');
    if (wk) {
      wk.classList.add('wk538');
      var days = qa('.d537', wk), now = days.findIndex(function (d) { return d.classList.contains('now'); });
      if (now < 0) now = 0;
      if (!q('.more538', wk)) {
        days.forEach(function (d, i) { if (i < now || i > now + 2) d.classList.add('hide538'); });
        if (days.some(function (d) { return d.classList.contains('hide538'); })) {
          var mb = document.createElement('button'); mb.className = 'more538';
          var setLbl = function () { mb.textContent = wk.classList.contains('all538') ? 'Show less ⌃' : 'Show full week ⌄'; };
          if (OPEN.week) wk.classList.add('all538');
          setLbl();
          mb.onclick = function () { wk.classList.toggle('all538'); OPEN.week = wk.classList.contains('all538'); setLbl(); };
          days[days.length - 1].after(mb);
        }
        var rows = qa('.row537', wk), extra = [];
        rows.forEach(function (r) { qa('button', r).forEach(function (b) { if (!/^Start/.test(txt(b))) extra.push(b); }); });
        if (extra.length) {
          var g = document.createElement('div'); g.className = 'tools538';
          extra.forEach(function (b) { g.appendChild(b); });
          rows.forEach(function (r) { if (!r.children.length) r.remove(); });
          wk.appendChild(g);
        }
      }
    }
    // Today's exercise list comes right after the week; records and tools go last as a small grid.
    var today = qa(':scope > section').filter(function (s) { return q('details.workout-example', s); })[0];
    if (wk && today) wk.after(today);
    if (tr) {
      var h = q(':scope > h2', tr); if (h) { h.outerHTML = '<h3>Records and tools</h3>'; }
      var box = q(':scope > div', tr);
      if (box) {
        box.className = 'tools538';
        rename(btn(box, /^Workout log & progression$/), 'Log & progression');
        rename(btn(box, /^View workout schedule$/), 'Full schedule');
        rename(btn(box, /^Edit equipment in My Gym$/), 'My Gym equipment');
        qa('button', box).forEach(function (b) { b.classList.remove('wide'); });
      }
      app.appendChild(tr);
    }
  }

  function coachTab() {
    var row = qa(':scope > div').filter(function (d) { return btn(d, /^Change coach$/) && q('img', d); })[0];
    var card = qa(':scope > section').filter(function (s) { return q(':scope > h2', s) && /Fictional coach/.test(txt(s)); })[0];
    var brief = qa(':scope > section').filter(function (s) { return /^Daily briefing/.test(txt(q(':scope > h3', s))); })[0];
    if ((!brief && !card) || q(':scope > .head538')) return;
    var it = intro();
    var cust = q('#coachCustomize');
    // One coach card at the top: photo, name, style, Change coach, Customize.
    var head = document.createElement('section'); head.className = 'head538';
    var hr = document.createElement('div'); hr.className = 'hrow538'; head.appendChild(hr);
    if (row) { var pic = row.firstElementChild; if (pic) hr.appendChild(pic); }
    var who = document.createElement('div'); hr.appendChild(who);
    if (card) {
      var h2 = q(':scope > h2', card), ps = qa(':scope > p', card);
      who.innerHTML = '<h2>' + esc(txt(h2)) + '</h2><p class="tag538">' + esc(txt(ps[0])) + '</p>';
    }
    if (it) { var ip = document.createElement('p'); ip.className = 'tag538'; ip.textContent = txt(it); who.appendChild(ip); it.remove(); }
    var acts = document.createElement('div'); acts.className = 'acts538'; head.appendChild(acts);
    var cb = row && btn(row, /^Change coach$/); if (cb) { cb.className = 'alt wide'; acts.appendChild(cb); }
    if (cust) { cust.style.margin = '0'; acts.appendChild(cust); }
    if (card) { var fc = qa(':scope > small', card)[0]; if (fc) { fc.className = 'fc538'; head.appendChild(fc); } card.remove(); }
    if (row) row.remove();
    app.prepend(head);
    // Daily briefing right below; its own name/photo line is now in the card above (Hear button stays).
    if (brief) {
      head.after(brief);
      var bi = q('.briefing-identity', brief);
      qa('details', brief).forEach(function (dd) { var sm = txt(q(':scope > summary', dd)); if (/Suggested snack/.test(sm)) { dd.open = !!OPEN.snacks; dd.addEventListener('toggle', function () { OPEN.snacks = dd.open; }); } });
      if (bi) { qa('.briefing-portrait, b', bi).forEach(function (n) { n.style.display = 'none'; }); var pill = bi.nextElementSibling; if (pill && pill.classList.contains('pill')) pill.style.display = 'none'; }
    }
    // Weekly review: tap to open.
    var rv = q(':scope > .rcard518');
    if (rv) {
      var when = txt(q('.mut518', rv)), focus = txt(q('.focus518 b', rv));
      (brief || head).after(rv);
      disclose(rv, 'review', when || 'Weekly review', focus ? 'Next week: ' + focus : '');
    }
    // Coaching style + daily reminders: tap to open.
    var style = qa(':scope > section').filter(function (s) { return q(':scope > .pill', s) && q(':scope > h3', s) && /Daily coaching/.test(txt(s)); })[0];
    if (style) disclose(style, 'style', 'Coaching style & reminders', txt(q(':scope > h3', style)) + ' · ' + txt(q(':scope > small', style)).replace(/^Nutrition:\s*/, ''));
    // Accountability: drop the repeated coach message, keep the numbers.
    var acc = qa(':scope > section').filter(function (s) { return txt(q(':scope > h3', s)) === 'Last seven completed days'; })[0];
    if (acc) {
      var pl = q(':scope > .pill', acc); if (pl) { pl.style.display = 'none'; var rep = pl.nextElementSibling; if (rep && rep.tagName === 'P') rep.style.display = 'none'; }
      var hh = q(':scope > h3', acc); if (hh) hh.style.display = 'none';
      disclose(acc, 'seven', 'Last seven days: planned vs logged', txt(qa(':scope > p', acc).filter(function (p) { return p.style.display !== 'none'; })[0]));
    }
    var last = app.lastElementChild;
    if (last && last.tagName === 'H2' && txt(last) === 'MyFit Coach') last.remove();
  }

  function planner() {
    var seg = q(':scope > .seg517'); if (!seg) return;
    // The coach line shrinks to one short sentence; Change coach lives on Coach and Profile.
    var row = qa(':scope > div').filter(function (d) { return btn(d, /^Change coach$/) && q('img', d); })[0];
    if (row) row.remove();
    var cs = qa(':scope > section').filter(function (s) { return q(':scope > .pill', s) && q(':scope > p.muted', s); })[0];
    if (cs) { q(':scope > p.muted', cs).style.display = 'none'; cs.classList.add('one538'); }
    // Eating style + diet side by side.
    var eats = qa(':scope > section.eat522');
    if (eats.length === 2 && eats[0].nextElementSibling === eats[1]) {
      var pr = document.createElement('div'); pr.className = 'pair538'; eats[0].before(pr); pr.appendChild(eats[0]); pr.appendChild(eats[1]);
    }
    // Budget: headline, bar, coach tip and "Fit" button stay; the fine print opens on tap.
    var bud = q('.budget516');
    if (bud && !q('.d538', bud)) {
      var keep = function (n) { return n.classList.contains('line') || n.classList.contains('bar516') || n.classList.contains('coachline516') || (n.tagName === 'BUTTON'); };
      var rest = Array.prototype.filter.call(bud.children, function (n) { return !keep(n); });
      if (rest.length) {
        var box = document.createElement('div'); box.className = 'in538'; box.style.padding = '0 14px 12px';
        rest.forEach(function (n) { box.appendChild(n); });
        bud.appendChild(box);
        var d = disclose(box, 'budget', 'Budget details', 'variety, still to buy, calories, how it is counted');
        if (d) { d.style.margin = '8px 0 0'; d.style.background = 'transparent'; }
      }
    }
    var wo = q('.week-overview');
    if (wo && !q('.more538', wo)) {
      var dd = qa('.week-day', wo), ti = dd.findIndex(function (x) { return /Today/.test(txt(x)); });
      if (ti > 0) {
        dd.slice(0, ti).forEach(function (x) { x.classList.add('hide538'); if (!OPEN.past) x.style.display = 'none'; });
        var pb = document.createElement('button'); pb.className = 'more538';
        var lbl = function () { pb.textContent = OPEN.past ? 'Hide earlier days ⌃' : 'Show earlier days (' + ti + ') ⌄'; };
        lbl();
        pb.onclick = function () { OPEN.past = !OPEN.past; dd.slice(0, ti).forEach(function (x) { x.style.display = OPEN.past ? '' : 'none'; }); lbl(); };
        dd[0].before(pb);
      }
    }
    var tl = q('.tools517'); if (tl) rename(btn(tl, /Settings$/), '⚙︎ Planner settings');
  }

  function profile() {
    var list = q('.list524'), ph = q('.ph524'); if (!list || !ph || q('.g538')) return;
    var who = q('.who524', ph);
    function pick(re) { return qa(':scope > button', list).filter(function (b) { return re.test(txt(b)); })[0]; }
    function group(title, nodes) {
      nodes = nodes.filter(Boolean); if (!nodes.length) return null;
      var h = document.createElement('div'); h.className = 'gh538'; h.textContent = title;
      var g = document.createElement('div'); g.className = 'list524 g538';
      nodes.forEach(function (n) { g.appendChild(n); });
      ph.appendChild(h); ph.appendChild(g); return g;
    }
    var photo = pick(/^Add profile photo|^Change profile photo|profile photo/i);
    var goals = pick(/^Goals & targets/), coach = pick(/^My coach/), gym = pick(/^My Gym/), act = pick(/^My activity/);
    var prog = pick(/^Progress/), data = pick(/^Data & backup/), sw = pick(/^Switch profile/), help = pick(/^Help & tours/);
    var rem = qa(':scope > section.eat522', ph).filter(function (s) { return /Coach reminders/.test(txt(s)); })[0];
    var tr = q(':scope > section.pro1c', ph), ic = q(':scope > section.pro1f', ph);
    var upd = q(':scope > .upd524', ph);
    // "My plan" keeps the original list (other code may look for it), so anything unknown stays visible there.
    var mh = document.createElement('div'); mh.className = 'gh538'; mh.textContent = 'MY PLAN';
    if (who) who.after(mh); else ph.prepend(mh);
    mh.after(list);
    [photo, goals, coach, gym, act].filter(Boolean).reverse().forEach(function (b) { list.prepend(b); });
    group('PROGRESS', [prog]);
    var cg = group('CONNECT & REMIND', [rem, tr, ic]);
    if (cg) {
      cg.classList.remove('list524'); cg.style.display = 'block';
      if (tr) disclose(tr, 'trainer', 'My trainer', 'Connect with an invite code from your trainer or gym');
      if (ic) disclose(ic, 'icons', 'Coach and trainer icons', 'Move them, tuck them away, or reset');
      if (rem) rem.style.margin = '0';
    }
    group('DATA', [data, sw]);
    group('HELP & ABOUT', [help]);
    if (upd) ph.appendChild(upd);
  }

  function tidy() {
    if (busy) return; busy = true;
    try {
      var t = (typeof tab === 'string') ? tab : '';
      document.body.dataset.tab538 = t;
      tips();
      if (t !== 'Coach') { var it0 = intro(); if (it0) it0.classList.add('intro538'); }
      if (t === 'Home') home();
      else if (t === 'Food') food();
      else if (t === 'Workout') workout();
      else if (t === 'Coach') coachTab();
      else if (t === 'Planner') planner();
      else if (t === 'Profile') profile();
    } catch (e) { console.warn('tidy538', e); }
    obs.takeRecords(); busy = false;
  }
  var obs = new MutationObserver(function () { tidy(); });
  obs.observe(app, { childList: true });
  window.tidy538 = tidy;
  // "Change coach" redraws then scrolls to the picker; tidy first so it lands on the picker, not mid-page.
  if (typeof window.openCoachAppearance === 'function') {
    var oca = window.openCoachAppearance;
    window.openCoachAppearance = function () {
      var r = oca.apply(this, arguments); tidy();
      var el = document.getElementById('coachAppearance'); if (el) el.scrollIntoView({ block: 'start' });
      return r;
    };
  }
  tidy();
})();
