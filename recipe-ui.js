/* MyFit 5.77.0 recipe layout (approved by Abasi, Dec 12).
   Re-arranges the existing recipe page; every original control is moved, not removed:
   1. Top card: photo, name, time / kcal / protein / cost chips, Start cooking, I ate this, Use for, Save.
   2. Tabs: Ingredients (servings, units, ingredients, spices and finish, allergy and safety notes)
            Steps (one numbered list; heat, time and safe temperature as tags; heat tips under the
                   step they belong to; video and kitchen timer)
            Nutrition (nutrition per serving, dish photos).
   3. Cook mode: one big step at a time, timer, read aloud, screen kept on. */
(function () {
  'use strict';
  if (typeof render !== 'function') return;
  let view = 'ing', lastRecipe = null, cook = null;

  const KEY = [
    [/^(chicken|chicken thighs|poultry pieces)$/i, /chicken|turkey|poultry/],
    [/rice/i, /\brice\b/], [/beans|chickpeas/i, /bean|chickpea/], [/shrimp/i, /shrimp|prawn/],
    [/vegetables/i, /broccoli|spinach|carrot|bell pepper|peppers\b|green bean|zucchini|cabbage|kale|vegetable|veg\b|asparagus|cauliflower|\bpeas\b|mushroom|squash|greens/],
    [/fish/i, /fish|salmon|cod\b|tilapia|tuna|trout|haddock|snapper/], [/pasta/i, /pasta|spaghetti|noodle|penne|macaroni|fusilli/],
    [/sauces|curries|soups/i, /sauce|curry|soup|stew|chili|simmer/], [/quinoa/i, /quinoa/], [/tofu/i, /tofu/], [/paneer/i, /paneer/],
    [/^sweet potato/i, /sweet potato/], [/potato/i, /potato|fries|hash/], [/egg/i, /\beggs?\b/], [/porridge/i, /oat|porridge/],
    [/lentil/i, /lentil|\bdal\b/], [/pancake|batter/i, /pancake|batter|waffle|crepe/], [/steak/i, /steak/], [/ground beef/i, /beef/],
    [/pork chop/i, /pork/], [/ground pork/i, /pork/], [/bacon/i, /bacon/], [/sausage/i, /sausage/], [/hot dog/i, /hot dog|wiener/]
  ];
  const COOKS = /°c|heat|boil|simmer|steam|bake|roast|fry|fried|grill|sear|cook|microwave|toast|poach|scramble|saut/;
  const E = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

  function tags(text) {
    const out = [], t = String(text);
    const seen = new Set();
    for (const m of t.matchAll(/(\d{2,3})\s*°C(?:\s*\/\s*(\d{2,3})\s*°F)?/g)) {
      const c = +m[1];
      if (c <= 100) { const k = 'in' + c; if (!seen.has(k)) { seen.add(k); out.push({k: 'safe', s: '✓ ' + c + '°C inside'}); } }
      else { const k = 'h' + c; if (!seen.has(k)) { seen.add(k); out.push({k: 'heat', s: '🔥 ' + c + '°C' + (m[2] ? ' / ' + m[2] + '°F' : '')}); } }
    }
    const h = t.match(/\b(medium-high|medium-low|medium|high|low)\s+heat\b/i) || t.match(/\bover\s+(medium-high|medium-low|medium|high|low)\b/i);
    if (h && !out.some(x => x.k === 'heat')) out.push({k: 'heat', s: '🔥 ' + h[1].toLowerCase() + ' heat'});
    const tm = [...t.matchAll(/(?<![\d.])(\d+)(?:\s*(?:to|[-–—])\s*(\d+))?\s*(?:minutes?|mins?)\b/gi)];
    if (tm.length) {
      const a = +tm[0][1], b = tm[0][2] ? +tm[0][2] : 0;
      if (a >= 1 && a <= 180) out.push({k: 'time', s: '⏱ ' + a + (b ? '–' + b : '') + ' min', m: a});
    }
    return out;
  }
  function tagHTML(list) {
    return list.map(x => x.k === 'time'
      ? '<button type="button" class="rt77 rt77-time" onclick="startCookTimer(' + x.m + ')" aria-label="Start ' + x.m + '-minute timer">' + E(x.s) + '</button>'
      : '<span class="rt77 rt77-' + x.k + '">' + E(x.s) + '</span>').join('');
  }
  function stepText(li) { const s = li.querySelector('label span'); return s ? s.textContent.trim() : ''; }

  function transform() {
    const sec = document.getElementById('fullRecipe');
    if (!sec || sec.dataset.r77) return;
    const method = sec.querySelector('ol.recipe-method');
    if (!method) return;
    sec.dataset.r77 = '1';
    const app = document.getElementById('app');
    const idxBtn = sec.querySelector('[onclick^="speakCook("]');
    const ri = idxBtn ? +(idxBtn.getAttribute('onclick').match(/speakCook\((\d+)/) || [])[1] : null;
    if (ri !== lastRecipe) { view = 'ing'; lastRecipe = ri; }
    document.body.classList.add('r77-open');

    // ---------- 1. top card ----------
    const photo = sec.querySelector('img.visual-recipe-photo');
    const where = sec.querySelector(':scope > small');
    const title = sec.querySelector('.recipe-title');
    const chipsBox = sec.querySelector('.tags521') || document.createElement('div');
    chipsBox.classList.add('tags521', 'r77-chips');
    const cost = sec.querySelector('.cost516');
    const nutP = [...sec.querySelectorAll('details.recipe-extra')].find(d => /Nutrition/i.test(d.querySelector('summary')?.textContent || ''));
    const nm = (nutP?.querySelector('p')?.textContent || '').match(/(\d+)\s*kcal\s*·\s*(\d+)\s*g protein/);
    const extra = [];
    if (nm) extra.push('<span class="tag521 r77-num"><b>' + nm[1] + '</b> kcal</span><span class="tag521 r77-num"><b>' + nm[2] + ' g</b> protein</span>');
    const cm = (cost?.textContent || '').match(/\$[\d.,]+/);
    if (cm) { extra.push('<span class="tag521" title="' + E(cost.textContent.trim()) + '">' + E(cm[0]) + ' / serving</span>'); cost.hidden = true; }
    chipsBox.insertAdjacentHTML('afterbegin', extra.join(''));
    const head = document.createElement('div'); head.className = 'r77-head';
    if (photo) head.append(photo);
    if (where) head.append(where);
    if (title) head.append(title);
    head.append(chipsBox);
    const acts = [...sec.querySelectorAll('.recipe-detail-actions')].pop();
    const row = document.createElement('div'); row.className = 'r77-row';
    row.innerHTML = '<button type="button" class="r77-cook">▶ Start cooking</button>';
    row.firstChild.onclick = () => openCook(sec, ri);
    if (acts && !acts.closest('details')) {
      const log = [...acts.children].find(b => /useRecipe\(/.test(b.getAttribute('onclick') || ''));
      if (log) { log.classList.add('alt'); log.classList.remove('wide'); log.textContent = 'I ate this'; log.title = 'Log one serving · review first'; row.append(log); }
      acts.classList.add('r77-acts');
      const fav = [...acts.children].find(b => /saveRecipe\(/.test(b.getAttribute('onclick') || ''));
      if (fav) fav.textContent = typeof S !== 'undefined' && (S.recipeFav || []).includes(ri) ? '♥ Saved · tap to remove' : '♡ Save to favourites';
      head.append(row, acts);
    } else head.append(row);
    sec.prepend(head);

    // ---------- 2. tabs ----------
    const tabs = document.createElement('div'); tabs.className = 'r77-tabs'; tabs.setAttribute('role', 'tablist');
    const panes = {ing: document.createElement('div'), steps: document.createElement('div'), nut: document.createElement('div')};
    [['ing', 'Ingredients'], ['steps', 'Steps'], ['nut', 'Nutrition']].forEach(([k, label]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.k = k; b.setAttribute('role', 'tab');
      b.onclick = () => { view = k; show(); };
      tabs.append(b);
      panes[k].className = 'r77-pane'; panes[k].dataset.k = k;
    });
    function show() {
      for (const b of tabs.children) { const on = b.dataset.k === view; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }
      for (const k in panes) panes[k].hidden = k !== view;
    }

    // Ingredients pane: everything from the servings box up to the seasoning list
    const best = sec.querySelector('.best562');
    const seasonH = [...sec.querySelectorAll('h4')].find(h => /^Seasoning$/i.test(h.textContent.trim()));
    const methodH = [...sec.querySelectorAll('h4')].find(h => /^Method$/i.test(h.textContent.trim()));
    const notes = document.createElement('details'); notes.className = 'recipe-extra r77-notes';
    notes.innerHTML = '<summary>Allergy and food-safety notes</summary>';
    const kids = [...sec.children].filter(c => c !== head);
    let mode = 'ing';
    for (const c of kids) {
      if (c === best) { mode = 'best'; continue; }
      if (c === seasonH) { mode = 'season'; c.textContent = 'Spices and finish'; }
      if (c === methodH) { mode = 'steps'; c.remove(); continue; }
      if (mode === 'ing' || mode === 'season' || mode === 'best') {
        if (c.matches('p.muted') && /Filters use|Contains|cross-contact/i.test(c.textContent)) notes.append(c);
        else panes.ing.append(c);
      } else if (mode === 'steps') {
        if (c.matches('details.recipe-extra') && !/Kitchen timer/i.test(c.querySelector('summary')?.textContent || '')) { c.open = true; panes.nut.append(c); }
        else panes.steps.append(c);
      }
    }
    // Steps: one list. Heat tips go under the step that uses that food; the rest go first.
    const tipsTop = document.createElement('div'); tipsTop.className = 'r77-tips';
    const tipList = [];
    if (best) {
      [...best.querySelectorAll('ol.recipe-best562 > li')].forEach(li => {
        const txt = stepText(li), label = (txt.match(/^([^:]{2,40}):/) || [])[1] || '';
        const rx = (KEY.find(([l]) => l.test(label)) || [])[1];
        const tip = document.createElement('div'); tip.className = 'r77-tip';
        const span = li.querySelector('label span');
        tip.innerHTML = '<span class="r77-tipl">Heat tip</span>';
        if (span) tip.append(span);
        const say = li.querySelector('[onclick^="speakBest562"]');
        if (say) { say.textContent = '🔊'; say.className = 'r77-say'; tip.append(say); }
        tipList.push({tip, rx});
      });
      const fine = best.querySelector('small.muted'), link = best.querySelector('a.best562-link');
      if (fine) notes.append(fine);
      if (link) notes.append(link);
      best.remove();
    }
    sec._r77 = {tips: tipList, top: tipsTop};
    panes.steps.prepend(method);
    if (notes.childElementCount > 1) panes.ing.append(notes);
    if (!panes.nut.childElementCount) panes.nut.innerHTML = '<p class="muted">Nutrition is not available for this recipe.</p>';
    sec.append(tabs, panes.ing, panes.steps, panes.nut);
    show();
    decorate(sec);
  }

  // Steps can be swapped in later (detailed methods load on demand), so this runs again on each new list.
  function decorate(sec) {
    const method = sec.querySelector('ol.recipe-method');
    if (!method || method.dataset.r77 || !sec._r77) return;
    method.dataset.r77 = '1';
    const lis = [...method.children];
    lis.forEach((li, k) => {
      const txt = stepText(li);
      li.querySelectorAll('[onclick^="startCookTimer"]').forEach(b => b.remove());
      const say = li.querySelector('[onclick^="speakCook"]');
      if (say) { say.textContent = '🔊'; say.className = 'r77-say'; say.setAttribute('aria-label', 'Read step ' + (k + 1) + ' aloud'); }
      const t = tags(txt);
      const box = document.createElement('div'); box.className = 'r77-tags'; box.innerHTML = tagHTML(t);
      if (say) box.append(say);
      if (box.childElementCount) li.querySelector('label')?.after(box);
    });
    const top = sec._r77.top;
    for (const {tip, rx} of sec._r77.tips) {
      // the first step that cooks that food (mentions it and a cooking word); otherwise "Before you start"
      const target = rx && lis.find(s => { const t = stepText(s).toLowerCase(); return rx.test(t) && COOKS.test(t); });
      if (target) target.append(tip); else top.append(tip);
    }
    if (top.querySelector('.r77-tip')) {
      if (!top.querySelector('.r77-before')) top.insertAdjacentHTML('afterbegin', '<b class="r77-before">Before you start</b>');
      method.before(top);
    } else top.remove();
  }

  // ---------- 3. cook mode ----------
  let wake = null, clockId = null;
  function openCook(sec, ri) {
    const steps = [...sec.querySelectorAll('ol.recipe-method > li')].map(li => ({txt: stepText(li), tips: [...li.querySelectorAll('.r77-tip span:not(.r77-tipl)')].map(s => s.textContent.trim())}));
    if (!steps.length) return;
    const ings = [...sec.querySelectorAll('.recipe-ingredients li')].map(li => ({n: li.querySelector('span')?.textContent.trim() || '', a: li.querySelector('b')?.textContent.trim().split('\n')[0] || ''})).filter(x => x.n);
    const name = sec.querySelector('.recipe-title')?.textContent.trim() || 'Recipe';
    cook = {i: 0, steps, ings, name, ri, timerStep: null};
    let el = document.getElementById('r77cook');
    if (!el) { el = document.createElement('div'); el.id = 'r77cook'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.append(el); }
    el.hidden = false;
    document.body.classList.add('r77-cooking');
    try { navigator.wakeLock?.request('screen').then(w => { wake = w; }).catch(() => {}); } catch (_) {}
    drawCook();
    clearInterval(clockId);
    clockId = setInterval(tickCook, 500);
  }
  function closeCook() {
    const el = document.getElementById('r77cook'); if (el) el.hidden = true;
    document.body.classList.remove('r77-cooking');
    clearInterval(clockId);
    try { wake?.release(); } catch (_) {} wake = null;
    try { speechSynthesis.cancel(); } catch (_) {}
    cook = null;
  }
  function tickCook() {
    if (!cook) return;
    let left = 0;
    try { left = typeof cookEnd !== 'undefined' && cookEnd ? Math.max(0, cookEnd - Date.now()) : 0; } catch (_) {}
    const fmt = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const b = document.querySelector('#r77cook .r77-clock b'), other = document.querySelector('#r77cook .r77c-other');
    const mine = cook.timerStep === cook.i;
    if (b && mine) {
      if (left > 0) { b.textContent = fmt(left); b.parentElement.classList.add('run'); }
      else if (b.parentElement.classList.contains('run')) { b.textContent = 'Done'; b.parentElement.classList.remove('run'); try { navigator.vibrate?.([300, 150, 300]); } catch (_) {} }
    }
    if (other) other.textContent = (!mine && left > 0 && cook.timerStep != null) ? 'Timer from step ' + (cook.timerStep + 1) + ': ' + fmt(left) + ' left' : '';
  }
  // The kitchen measure next to the weight, as the recipe's ingredient list shows it: "egg · 210 g (4 eggs)" (5.92.8).
  function kit(x) {
    const m = /^(\d+(?:\.\d+)?) g(?: cooked)?$/.exec(String(x.a || '').trim());
    if (!m || typeof recipeMeasure !== 'function') return '';
    try { const k = String(recipeMeasure(x.n, +m[1], 'kitchen') || ''); return k && !/\d\s*g$/.test(k) ? ' (' + E(k) + ')' : ''; } catch (_) { return ''; }
  }
  function drawCook() {
    const el = document.getElementById('r77cook'); if (!el || !cook) return;
    const s = cook.steps[cook.i], n = cook.steps.length, t = tags(s.txt), time = t.find(x => x.k === 'time');
    const low = s.txt.toLowerCase();
    const need = cook.ings.filter(x => { const w = x.n.toLowerCase(); return low.includes(w) || w.split(/\s+/).some(p => p.length > 3 && new RegExp('\\b' + p.replace(/s$/, '') + 's?\\b').test(low)); });
    el.innerHTML = '<div class="r77c-top"><button type="button" class="r77c-x">✕ Close</button><span>Step ' + (cook.i + 1) + ' of ' + n + '</span>' +
      '<button type="button" class="r77c-say" aria-label="Read this step aloud">🔊</button></div>' +
      '<div class="r77c-bar"><i style="width:' + Math.round((cook.i + 1) / n * 100) + '%"></i></div>' +
      '<small class="r77c-name">' + E(cook.name) + '</small>' +
      '<div class="r77-tags">' + t.filter(x => x.k !== 'time').map(x => '<span class="rt77 rt77-' + x.k + '">' + E(x.s) + '</span>').join('') + '</div>' +
      '<p class="r77c-big">' + E(s.txt) + '</p>' +
      (need.length ? '<div class="r77c-need"><b>You need</b><br>' + need.map(x => E(x.n) + (x.a ? ' · ' + E(x.a) + kit(x) : '')).join('<br>') + '</div>' : '') +
      (time ? '<button type="button" class="r77-clock"><b>' + time.m + ':00</b><span>Start ' + time.m + '-minute timer</span></button>' : '') +
      '<p class="r77c-other" aria-live="polite"></p>' +
      s.tips.map(x => '<p class="r77c-tip">' + E(x) + '</p>').join('') +
      '<div class="r77c-nav"><button type="button" class="alt r77c-back"' + (cook.i ? '' : ' disabled') + '>‹ Back</button>' +
      '<button type="button" class="r77c-next">' + (cook.i < n - 1 ? 'Next step ›' : 'Done ✓') + '</button></div>';
    el.querySelector('.r77c-x').onclick = closeCook;
    el.querySelector('.r77c-back').onclick = () => { if (cook.i) { cook.i--; drawCook(); } };
    el.querySelector('.r77c-next').onclick = () => { if (cook.i < n - 1) { cook.i++; drawCook(); } else closeCook(); };
    el.querySelector('.r77c-say').onclick = () => { try { if (cook.ri != null && typeof speakCook === 'function') speakCook(cook.ri, cook.i); } catch (_) {} };
    const c = el.querySelector('.r77-clock');
    if (c) c.onclick = () => { try { startCookTimer(time.m); } catch (_) {} cook.timerStep = cook.i; c.querySelector('span').textContent = 'Timer running · tap to restart'; tickCook(); };
    if (c && cook.timerStep === cook.i) c.querySelector('span').textContent = 'Timer running · tap to restart';
    tickCook();
    el.scrollTop = 0;
  }
  document.addEventListener('keydown', e => { if (cook && e.key === 'Escape') closeCook(); });
  let sx = null;
  document.addEventListener('touchstart', e => { if (cook && e.target.closest('#r77cook')) sx = e.touches[0].clientX; }, {passive: true});
  document.addEventListener('touchend', e => {
    if (!cook || sx == null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 70) { if (dx < 0 && cook.i < cook.steps.length - 1) cook.i++; else if (dx > 0 && cook.i) cook.i--; drawCook(); }
  }, {passive: true});

  function apply() {
    try {
      const sec = document.getElementById('fullRecipe');
      if (!sec) { document.body.classList.remove('r77-open'); return; }
      transform();
      decorate(sec);
    } catch (err) { console.warn('recipe-ui', err); }
  }
  const render0 = render;
  render = function () { const v = render0.apply(this, arguments); apply(); return v; };
  const app = document.getElementById('app');
  if (app) new MutationObserver(() => { const sec = document.getElementById('fullRecipe'); if (sec && (!sec.dataset.r77 || sec.querySelector('ol.recipe-method:not([data-r77])'))) apply(); else if (!sec) document.body.classList.remove('r77-open'); }).observe(app, {childList: true, subtree: true});
  window.myfitRecipe577 = {tags, openCook: () => { const s = document.getElementById('fullRecipe'); if (s) openCook(s, lastRecipe); }, closeCook};

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    'body.r77-open #app>.one538,body.r77-open #app>.cr61{display:none}' +
    '#fullRecipe .r77-head img.visual-recipe-photo{width:100%;border-radius:18px;margin:0 0 10px}' +
    '#fullRecipe .r77-head>small{font-size:15px;color:var(--k-c9d6cc,#c9d6cc)}' +
    '#fullRecipe .r77-head .recipe-title{font-size:26px;line-height:1.2;margin:4px 0 10px}' +
    '#fullRecipe .r77-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}' +
    '#fullRecipe .r77-chips .tag521{font-size:15px;padding:6px 12px}' +
    '#fullRecipe .r77-num b{color:var(--k-a5ef91,#a5ef91)}' +
    '.r77-row{display:flex;gap:10px;margin:0 0 10px}.r77-row>button{flex:1;min-height:50px;font-size:17px;font-weight:800;margin:0}' +
    '.r77-cook{background:var(--k-a5ef91,#a5ef91)!important;color:var(--k-102015,#102015)!important;border:0}' +
    '#fullRecipe .r77-acts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 16px}#fullRecipe .r77-acts>button{margin:0;min-height:46px;font-size:15px}' +
    '#fullRecipe .r77-acts>button{background:var(--k-1b2721,#1b2721)!important;color:var(--k-eef5ef,#eef5ef)!important;border:1px solid var(--k-3c5545,#3c5545)!important}' +
    '.r77-tabs{display:flex;background:var(--k-1b2721,#1b2721);border-radius:14px;padding:4px;margin:4px 0 14px;position:sticky;top:0;z-index:3}' +
    '.r77-tabs button{flex:1;background:none;border:0;color:var(--k-d6e2d9,#d6e2d9);font-size:17px;font-weight:700;padding:11px 0;border-radius:11px;margin:0;min-height:46px}' +
    '.r77-tabs button.on{background:var(--k-a5ef91,#a5ef91);color:var(--k-102015,#102015)}' +
    '.r77-pane{font-size:17px}.r77-pane h4{font-size:19px;color:var(--k-a5ef91,#a5ef91);margin:16px 0 8px}' +
    '.r77-pane .recipe-ingredients li,.r77-pane .recipe-season531 li{font-size:17px;padding:8px 0}' +
    '.r77-pane ol.recipe-method{padding-left:0;list-style:none;counter-reset:r77}' +
    '.r77-pane ol.recipe-method>li{counter-increment:r77;position:relative;padding:12px 0 12px 44px;border-bottom:1px solid var(--k-26362d,#26362d)}' +
    '.r77-pane ol.recipe-method>li:before{content:counter(r77);position:absolute;left:0;top:12px;width:32px;height:32px;border-radius:50%;background:var(--k-a5ef91,#a5ef91);color:var(--k-102015,#102015);font-weight:900;display:flex;align-items:center;justify-content:center;font-size:17px}' +
    '.r77-pane ol.recipe-method label span{font-size:17px;line-height:1.45}' +
    '.r77-tags{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0 4px}' +
    '.rt77{display:inline-block;border-radius:9px;padding:5px 10px;font-size:15px;font-weight:700;background:var(--k-2a3a20,#2a3a20);border:1px solid var(--k-a5ef9166,#a5ef9166);color:var(--k-e3f8dc,#e3f8dc);margin:0;min-height:0}' +
    'button.rt77-time{background:var(--k-a5ef91,#a5ef91);color:var(--k-102015,#102015);border:0;cursor:pointer}' +
    '.r77-tags .r77-say{margin:0}.r77c-other{font-size:16px;font-weight:700;color:var(--k-a5ef91,#a5ef91);min-height:0;margin:6px 0}.r77c-other:empty{display:none}' +
    '.r77-say{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-3c5545,#3c5545);color:var(--k-eef5ef,#eef5ef);border-radius:10px;min-height:40px;min-width:44px;padding:4px 10px;font-size:18px;margin:6px 0 0}' +
    '.r77-tip{background:var(--k-17241d,#17241d);border-left:4px solid var(--k-a5ef91,#a5ef91);border-radius:10px;padding:10px 12px;margin:10px 0 0;font-size:15px;line-height:1.45}' +
    '.r77-tipl{display:block;font-size:13px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--k-a5ef91,#a5ef91);margin-bottom:3px}' +
    '.r77-tips{margin:0 0 6px}.r77-before{display:block;font-size:17px;color:var(--k-a5ef91,#a5ef91);margin:6px 0 2px}' +
    '.r77-notes{margin-top:16px}.r77-notes p,.r77-notes small{display:block;font-size:15px;line-height:1.5;margin:8px 0}' +
    '.r77-pane[data-k=nut] details.recipe-extra p{font-size:17px}' +
    '#r77cook{position:fixed;inset:0;z-index:9999;background:var(--k-101714,#101714);color:var(--k-eef5ef,#eef5ef);padding:18px 20px 120px;overflow:auto;font-size:18px}' +
    'body.r77-cooking{overflow:hidden}' +
    '.r77c-top{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:17px}' +
    '.r77c-top button{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-3c5545,#3c5545);color:var(--k-eef5ef,#eef5ef);border-radius:12px;min-height:46px;padding:6px 14px;font-size:17px;margin:0}' +
    '.r77c-bar{height:8px;background:var(--k-26362d,#26362d);border-radius:4px;margin:14px 0 12px}.r77c-bar i{display:block;height:100%;background:var(--k-a5ef91,#a5ef91);border-radius:4px}' +
    '.r77c-name{color:var(--k-a5ef91,#a5ef91);font-weight:800;letter-spacing:.04em;font-size:14px;text-transform:uppercase}' +
    '#r77cook .rt77{font-size:17px}' +
    '.r77c-big{font-size:26px;font-weight:800;line-height:1.35;margin:12px 0 18px}' +
    '.r77c-need{background:var(--k-1b2721,#1b2721);border-radius:14px;padding:14px;font-size:18px;line-height:1.6}.r77c-need b{color:var(--k-a5ef91,#a5ef91)}' +
    '.r77-clock{display:block;width:100%;margin:18px 0;text-align:center;background:var(--k-1b2721,#1b2721);border:2px solid var(--k-a5ef91,#a5ef91);border-radius:18px;padding:14px;color:var(--k-eef5ef,#eef5ef)}' +
    '.r77-clock b{display:block;font-size:44px;color:var(--k-a5ef91,#a5ef91)}.r77-clock span{font-size:17px;font-weight:700}' +
    '.r77c-tip{background:var(--k-17241d,#17241d);border-left:4px solid var(--k-a5ef91,#a5ef91);border-radius:10px;padding:10px 12px;font-size:16px;line-height:1.5}' +
    '.r77c-nav{position:fixed;left:0;right:0;bottom:0;display:flex;gap:12px;padding:12px 20px 22px;background:var(--k-101714,#101714);box-shadow:0 -14px 14px var(--s-101714,#101714)}' +
    '.r77c-nav button{flex:1;min-height:56px;font-size:19px;font-weight:800;border-radius:14px;margin:0}' +
    '.r77c-next{background:var(--k-a5ef91,#a5ef91)!important;color:var(--k-102015,#102015)!important;border:0}' +
    '.r77c-back{background:var(--k-1b2721,#1b2721);color:var(--k-eef5ef,#eef5ef);border:1px solid var(--k-3c5545,#3c5545)}.r77c-back[disabled]{opacity:.4}' +
    '</style>');
  apply();
})();
