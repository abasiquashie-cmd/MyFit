/* MyFit 5.90.0 design layer: coach in the header, clearer planner settings, update banner. No feature removed. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  if (!app) return;
  var busy = false, queued = false, updateReady = false;
  function txt(e) { return ((e && e.innerText) || '').replace(/\s+/g, ' ').trim(); }
  /* Reading the words as they show makes the browser lay the page out there and then, up to 25 times a tap. So look first
     whether the words are there at all, which costs nothing (7.54.1). */
  function has(e, words) { return !!e && (e.textContent || '').replace(/\s+/g, '').toLowerCase().indexOf(words) >= 0; }
  function version() { var s = document.querySelector('header small'); var m = s && /(\d+\.\d+\.\d+)/.exec(s.textContent); return m ? m[1] : ''; }

  /* 1. The coach button lives in the header, so it never floats over content. */
  function coachIcon() {
    var a = document.getElementById('ask517'), head = document.querySelector('header');
    if (!a || !head) return;
    if (a.parentNode !== head) {
      var anchor = head.querySelector('#plHelp') || head.querySelector('#activeProfileButton');
      if (anchor) head.insertBefore(a, anchor); else head.appendChild(a);
    }
    a.classList.add('hdr590');
  }

  /* 2. Planner settings: say what each part is; Food settings links to the same home. */
  function settings() {
    var h3s = [].slice.call(app.querySelectorAll('h3'));
    h3s.forEach(function (h) {
      if (h.dataset.d590) return;
      if (has(h, 'planningsettings') && /^Planning settings$/.test(txt(h))) { h.dataset.d590 = 1; h.textContent = 'Eating style and week'; }
    });
    [].slice.call(app.querySelectorAll('details > summary')).forEach(function (s) {
      if (s.dataset.d590) return;
      if (has(s, 'planningsettings') && /^Planning settings$/.test(txt(s))) { s.dataset.d590 = 1; s.textContent = 'Diet, allergies, budget and store'; }
    });
    var foodBtn = [].slice.call(app.querySelectorAll('button')).filter(function (b) { return has(b, 'editnutritiongoals') && /^Edit nutrition goals$/.test(txt(b)); })[0];
    if (foodBtn && !app.querySelector('.link590')) {
      var box = foodBtn.parentNode, row = document.createElement('div');
      row.className = 'link590';
      row.innerHTML = '<button type="button"><b>Diet, eating style and allergies</b><span>Set in Planner settings, so there is one place for them</span></button>';
      row.firstChild.onclick = function () { openMainTab('Planner'); plannerTab = 'Settings517'; render(); scrollTo(0, 0); };
      box.appendChild(row);
    }
  }

  /* 3. Update banner and an Updates row in Profile > App. Never reloads by itself, so a workout is never cut off. */
  function banner() {
    var b = document.getElementById('upd590');
    if (!updateReady) { if (b) b.hidden = true; return; }
    if (!b) {
      b = document.createElement('div'); b.id = 'upd590'; b.setAttribute('role', 'status');
      b.innerHTML = '<span>A new version is ready</span><button type="button" class="go">Refresh</button><button type="button" class="x" aria-label="Later">×</button>';
      b.querySelector('.go').onclick = function () { location.reload(); };
      b.querySelector('.x').onclick = function () { b.hidden = true; };
      document.body.prepend(b);
    }
    if (!b.dataset.shown) { b.hidden = false; b.dataset.shown = 1; }
  }
  function updRow() {
    var u = document.querySelector('.upd524');
    if (!u) return;
    var r = u.querySelector('.row590');
    if (!r) { r = document.createElement('div'); r.className = 'row590'; u.prepend(r); }
    var h = '<b>Rep Your World ' + version() + '</b><span>' + (updateReady ? 'A new version is ready' : 'You are up to date') + '</span>' +
            (updateReady ? '<button type="button">Refresh now</button>' : '');
    if (r.__h !== h) { r.innerHTML = h; r.__h = h; var bt = r.querySelector('button'); if (bt) bt.onclick = function () { location.reload(); }; }
  }
  if ('serviceWorker' in navigator) {
    var had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) { updateReady = true; schedule(); } had = true; });
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (reg && reg.waiting) { updateReady = true; schedule(); }
    }).catch(function () {});
  }
  window.design590 = { run: function () { run(); }, setUpdateReady: function () { updateReady = true; schedule(); } };

  function run() {
    queued = false; if (busy) return; busy = true; obs.disconnect();
    try { coachIcon(); settings(); banner(); updRow(); } catch (e) { console.warn('design590', e); }
    finally { busy = false; watch(); }
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(run); } }
  var obs = new MutationObserver(schedule);
  function watch() { obs.observe(document.body, { childList: true, subtree: true }); }
  watch(); run();
})();
