/* 5.95.0 Steps from your phone.
   A link like  …/MyFit/?steps=8432  (optionally &date=2026-12-19) sets that day's steps.
   An Apple Shortcut can read today's steps from Apple Health and open that link, once a day
   or at a tap, so iPhone and Apple Watch users don't type them. The count replaces the day's
   total (the Shortcut sends the whole day each time). Only today and the 7 days before are
   accepted, and the link is cleared from the address bar once read. */
(function () {
  'use strict';
  if (window.steps5950) return;
  var E = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var base = function () { return location.origin + location.pathname.replace(/index\.html$/, ''); };
  var link = function () { return base() + '?steps='; };
  var lastNote = null;

  function parse(search) {
    var q = new URLSearchParams(search || ''), raw = q.get('steps');
    if (raw == null) return null;
    // Shortcuts may send "8,432", "8432.0" or "8432 steps": take the first number
    var m = String(raw).replace(/[,\s\u00a0\u202f]/g, '').match(/^\d+(?:\.\d+)?/), n = m ? Number(m[0]) : NaN;
    var day = today(), d = q.get('date') || day;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return { error: 'date' };
    var age = Math.round((new Date(day + 'T12:00:00') - new Date(d + 'T12:00:00')) / 864e5);
    if (!(age >= 0 && age <= 7)) return { error: 'date' };
    if (!isFinite(n) || n < 0 || n > 100000) return { error: 'steps' };
    return { date: d, steps: Math.round(n) };
  }

  function apply(search) {
    var r = parse(search);
    if (!r) return null;
    try { history.replaceState(null, '', base() + location.hash); } catch (e) { }
    if (r.error) { lastNote = r.error === 'date' ? 'That steps link has a date that is not in the last week, so nothing changed.' : 'That steps link did not have a step count Rep Your World could read, so nothing changed.'; return r; }
    if (typeof S === 'undefined' || !S || !S.profile) return null;
    (S.steps518 = S.steps518 || {})[r.date] = r.steps;
    try { save(); } catch (e) { }
    lastNote = (r.steps).toLocaleString() + ' steps saved for ' + (r.date === today() ? 'today' : new Date(r.date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })) + '.';
    return r;
  }

  function toast() {
    if (!lastNote) return;
    var t = document.createElement('div');
    t.id = 'toast5950'; t.className = 'toast5950'; t.setAttribute('role', 'status'); t.textContent = lastNote;
    var old = document.getElementById('toast5950'); if (old) old.remove();
    document.body.appendChild(t); lastNote = null;
    setTimeout(function () { t.remove(); }, 6000);
  }

  function sheet() {
    var h = '<div class="st5950"><h2>Steps from your phone</h2>' +
      '<p>Rep Your World can\u2019t read Apple Health or your watch directly, but an Apple Shortcut can send today\u2019s steps here in one tap, or on its own every evening.</p>' +
      '<h3>iPhone and Apple Watch</h3><ol>' +
      '<li>Open the <b>Shortcuts</b> app and tap <b>+</b> to make a new shortcut. Name it <b>Rep Your World steps</b>.</li>' +
      '<li>Add <b>Find Health Samples</b>. Set it to find <b>Steps</b> where <b>Start Date is Today</b>, and set <b>Group By</b> to <b>Day</b> so steps your iPhone and watch both counted aren\u2019t added twice.</li>' +
      '<li>Add <b>Calculate Statistics</b> and pick <b>Sum</b>.</li>' +
      '<li>Add <b>Text</b> and paste the link below, then add the <b>Statistics Value</b> right after the = sign.</li>' +
      '<li>Add <b>Open URLs</b>. Run it once to test: Rep Your World opens and shows your steps.</li>' +
      '<li>Optional: in <b>Automation</b>, tap <b>+</b>, pick <b>Time of Day</b> (for example 9:00 PM), choose <b>Run Immediately</b>, and pick the Rep Your World steps shortcut.</li></ol>' +
      '<p class="lk5950"><code id="lk5950">' + E(link()) + '</code></p>' +
      '<div class="row537"><button class="b537" onclick="steps5950.copy()">Copy link</button><button class="b537 alt" onclick="closeSheet517()">Done</button></div>' +
      '<p><small>Each time it runs, today\u2019s total replaces what was there. To fill in a missed day, add <b>&amp;date=</b> and the date, like ' + E(link()) + '8000&amp;date=' + E(today()) + '. Only the last 7 days can be changed this way.</small></p>' +
      '<h3>Android and other watches</h3><p>Android doesn\u2019t let web apps read Health Connect. Type your steps in the daily check-in, or use any automation app that can open a link with your step count.</p></div>';
    sheet517(h);
  }

  function copy() {
    var v = link(), done = function () { var b = document.querySelector('.st5950 .b537'); if (b) b.textContent = 'Copied ✓'; };
    try { navigator.clipboard.writeText(v).then(done, function () { }); } catch (e) { }
  }

  function profileRow() {
    var list = document.querySelector('.ph524 .list524'); if (!list || document.getElementById('row5950')) return;
    var b = document.createElement('button');
    b.id = 'row5950'; b.setAttribute('onclick', 'steps5950.sheet()');
    var n = (S.steps518 || {})[today()];
    b.innerHTML = '<div>Steps from your phone<span>' + (n != null ? E(n.toLocaleString()) + ' steps today · ' : '') + 'Apple Health shortcut or a link</span></div>';
    var after = document.getElementById('row5924') || [].filter.call(list.children, function (x) { return /^My activity/.test(x.textContent.trim()); })[0];
    if (after) after.after(b); else list.appendChild(b);
  }

  var css = document.createElement('style');
  css.textContent = '.toast5950{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);max-width:92vw;background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714);font-weight:800;border-radius:14px;padding:12px 16px;z-index:9999;box-shadow:0 6px 20px var(--s-00000059,rgba(0,0,0,.35));font-size:16px}' +
    '.st5950 ol{padding-left:22px;margin:8px 0}.st5950 li{margin:6px 0;line-height:1.4}.st5950 h3{margin:16px 0 4px}' +
    '.lk5950 code{display:block;word-break:break-all;background:var(--k-22302a,#22302a);border-radius:10px;padding:10px;font-size:14px;color:var(--k-eef5ef,#eef5ef)}';
  document.head.appendChild(css);

  var render0 = render;
  render = function () {
    var out = render0.apply(this, arguments);
    try { if (tab === 'Profile') profileRow(); toast(); } catch (e) { console.warn('steps5950', e); }
    return out;
  };

  window.steps5950 = { parse: parse, apply: apply, sheet: sheet, copy: copy, link: link };
  if (apply(location.search)) { try { render(); } catch (e) { } }
})();
