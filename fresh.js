// MyFit 5.68.0: a brand-new profile has no coach nudges and no plan until setup is done (or a starter plan is chosen).
(function () {
  'use strict';
  function hasActivity() {
    try {
      if (Object.values(S.meals || {}).some((m) => Array.isArray(m) && m.length)) return true;
      if (Object.keys(S.work || {}).length) return true;
      if (Object.keys(S.hydration || {}).length) return true;
      if (Array.isArray(S.weights) && S.weights.length) return true;
      if (Array.isArray(S.workouts) && S.workouts.length) return true;
    } catch (x) { /* ignore */ }
    return false;
  }
  function inSetup() {
    try {
      const s = S.setup596;
      return !!s && s.completed !== true && !S.starter67 && !hasActivity();
    } catch (x) { return false; }
  }
  window.inSetup67 = inSetup;
  if (typeof needs522 === 'function') {
    const base = needs522;
    window.needs522 = needs522 = function () { return inSetup() ? null : base.apply(this, arguments); };
  }
  const st = document.createElement('style');
  st.textContent = 'body.fresh67 .wo-today,body.fresh67 .lu-today,body.fresh67 .meals517,body.fresh67 .visual-meal-ideas,body.fresh67 .hint517{display:none!important}' +
    '.fresh67-hide{display:none!important}.fresh67-note .btns{display:grid;gap:8px;margin-top:10px}' +
    '.fresh67-note{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-365044,#365044);border-radius:16px;padding:16px;margin:12px 0;font-size:17px;line-height:1.45}.fresh67-note b{display:block;font-size:19px;margin-bottom:4px}';
  document.head.appendChild(st);
  window.starter67 = function () { try { S.starter67 = true; save(); render(); } catch (x) { /* ignore */ } };
  const HIDE = /^(Live workout|Plan next week|Workout queue)/;
  let busy = false;
  function sync() {
    if (busy) return; busy = true;
    try {
      const on = inSetup();
      document.body.classList.toggle('fresh67', on);
      const app = document.getElementById('app');
      if (!app) return;
      [...app.children].forEach((c) => {
        const hide = on && (c.matches('.dash,.lu-dash') || HIDE.test((c.innerText || '').trim()));
        if (c.classList.contains('fresh67-hide') !== hide) c.classList.toggle('fresh67-hide', hide);
      });
      const note = app.querySelector(':scope > .fresh67-note');
      const inShell = app.querySelector(':scope > .orientation-shell');
      const wants = on && !inShell && app.querySelector('.dash,.wo-today,.lu-today,.meals517,.visual-meal-ideas,.fresh67-hide');
      if (wants && !note) {
        const d = document.createElement('div'); d.className = 'fresh67-note';
        d.innerHTML = '<b>Your plan comes after setup</b>Finish the short setup first, and your coach will build your workouts and meals from your answers.' +
          '<div class="btns"><button onclick="setupOpen596()">Finish setup</button><button class="alt" onclick="starter67()">Use a starter plan instead</button></div>';
        app.insertBefore(d, app.firstElementChild && app.firstElementChild.tagName === 'HEADER' ? app.firstElementChild.nextSibling : app.firstChild);
      } else if (!wants && note) note.remove();
    } finally { busy = false; }
  }
  const root = document.getElementById('app');
  if (root) new MutationObserver(sync).observe(root, { childList: true, subtree: true });
  sync();
})();
