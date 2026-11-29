
/* MyFit layout patch v1. Loads after the app and only adjusts how screens look.
   It never touches your saved data or the app's logic. To remove it, delete its
   <script> line from index.html. */
(function () {
  if (window.__mfLayout) return;
  window.__mfLayout = 1;

  var CSS = [
    'main{padding-bottom:170px!important}',
    '#ask517{right:12px!important;bottom:86px!important;transform:scale(.82);transform-origin:bottom right}',
    'nav button{min-height:60px}',
    'section.mf-fold{padding:4px 16px!important}',
    'details.mf-d>summary{min-height:48px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;font-weight:600;color:#c5d6c9;list-style:none}',
    'details.mf-d>summary::-webkit-details-marker{display:none}',
    'details.mf-d>summary::after{content:"\\203A";color:#a6b9ad;font-size:20px;transition:transform .15s}',
    'details.mf-d[open]>summary::after{transform:rotate(90deg)}',
    'details.mf-d[open]>summary{margin-bottom:6px}',
    '.gcard518{padding-top:12px!important;padding-bottom:12px!important}',
    '.week-day.mf-c{display:block!important;text-align:left;padding:10px 14px!important}',
    '.week-day.mf-c strong{display:block;font-size:14px}',
    '.week-day.mf-c .mf-sub{display:block;font-size:12px;color:#a6b9ad;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.week-day.mf-today{border:1px solid #a5ef91!important}'
  ].join('\n');

  var st = document.createElement('style');
  st.id = 'mf-layout-css';
  st.textContent = CSS;
  document.head.appendChild(st);

  var SENTENCE = /\s*Your planned start passed; did you train or need to reschedule\?/;
  var open = { checkin: false };
  var LABELS = { Breakfast: 1, Lunch: 1, Snack: 1, Dinner: 1 };

  function txt(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); }

  function fold(sec, title, key) {
    if (sec.dataset.mf) return;
    sec.dataset.mf = '1';
    sec.classList.add('mf-fold');
    var d = document.createElement('details');
    d.className = 'mf-d';
    var s = document.createElement('summary');
    s.textContent = title;
    d.appendChild(s);
    Array.prototype.slice.call(sec.childNodes).forEach(function (k) { d.appendChild(k); });
    sec.appendChild(d);
    if (key) {
      d.open = !!open[key];
      d.addEventListener('toggle', function () { open[key] = d.open; });
    }
  }

  function tipsAndCheckin(app) {
    Array.prototype.slice.call(app.querySelectorAll('section.ccard518')).forEach(function (sec) {
      fold(sec, 'Daily check-in · 10 seconds, optional', 'checkin');
    });
    Array.prototype.slice.call(app.children).forEach(function (sec) {
      if (sec.tagName !== 'SECTION') return;
      var h = sec.firstElementChild;
      if (h && h.tagName === 'H3' && txt(h) === 'Your coach explains') fold(sec, 'Coach tip');
    });
  }

  function dedupe(app) {
    var seen = Object.create(null);
    Array.prototype.slice.call(app.querySelectorAll('p, .say518')).forEach(function (e) {
      var t = txt(e);
      if (t.length < 40) return;
      if (seen[t]) { e.style.display = 'none'; } else { seen[t] = 1; }
    });
  }

  function restWording(app) {
    var key = 'mfRest' + new Date().toDateString();
    try { if (/Recovery day|Rest day/.test(txt(app))) sessionStorage.setItem(key, '1'); } catch (_) {}
    var isRest = false;
    try { isRest = sessionStorage.getItem(key) === '1'; } catch (_) {}
    if (!isRest) return;
    Array.prototype.slice.call(app.querySelectorAll('p, div')).forEach(function (e) {
      if (e.children.length > 2 || !SENTENCE.test(e.textContent || '')) return;
      var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        if (SENTENCE.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(SENTENCE, '');
      }
    });
  }

  function plannerDays(app) {
    Array.prototype.slice.call(app.querySelectorAll('.week-day')).forEach(function (b) {
      if (b.dataset.mfw) return;
      b.dataset.mfw = '1';
      var lines = (b.innerText || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!lines.length) return;
      if (/Today/.test(lines[0])) { b.classList.add('mf-today'); return; }
      var meals = [];
      for (var i = 1; i < lines.length; i++) {
        if (LABELS[lines[i]] && lines[i + 1] && !LABELS[lines[i + 1]]) { meals.push(lines[i + 1]); i++; }
      }
      if (!meals.length) return;
      var sub = meals.slice(0, 2).join(' · ') + (meals.length > 2 ? ' · +' + (meals.length - 2) + ' more' : '');
      var strong = document.createElement('strong'); strong.textContent = lines[0];
      var span = document.createElement('span'); span.className = 'mf-sub'; span.textContent = sub;
      b.textContent = '';
      b.appendChild(strong); b.appendChild(span);
      b.classList.add('mf-c');
    });
  }

  var busy = false, timer = 0, obs;
  function apply() {
    if (busy) return;
    busy = true;
    try {
      var app = document.getElementById('app');
      if (app) { tipsAndCheckin(app); dedupe(app); restWording(app); plannerDays(app); }
    } catch (e) { try { console.warn('layout patch', e); } catch (_) {} }
    if (obs) obs.takeRecords();
    busy = false;
  }

  var root = document.getElementById('app');
  if (root && window.MutationObserver) {
    obs = new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(apply, 60); });
    obs.observe(root, { childList: true, subtree: true });
  }
  apply();
})();
