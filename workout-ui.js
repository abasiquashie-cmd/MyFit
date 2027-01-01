// MyFit workout layout (5.45.0): picture-first Workout home, Live workout and Swap exercise.
// A DOM layer only: the app still draws everything and owns every action. This file
// rearranges and restyles what it draws, and every button still calls the app's own code.
(() => {
  const app = document.getElementById('app');
  if (!app) return;
  const BANNER = 'img/workout-banner.bae51ff36e.webp';
  const photoFor = (name) => (window.visualMovementPhoto && window.visualMovementPhoto(name)) || null;
  const folds = new Map();

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function img(src, cls) {
    const i = el('img', cls);
    i.src = src; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async';
    return i;
  }
  // A tap-to-open row. The button goes inside the section (shown first), so the section
  // stays a direct child of #app, in the app's own order, where its other layers expect it.
  function fold(key, label, sub, node) {
    if (!node || node.querySelector(':scope > .wo-foldbtn')) return null;
    const b = el('button', 'wo-foldbtn');
    b.type = 'button';
    b.dataset.woFold = key;
    const t = el('span', 'wo-fold-text');
    t.append(el('b', '', label));
    if (sub) t.append(el('small', '', sub));
    b.append(t);
    const set = (open) => {
      folds.set(key, open);
      b.setAttribute('aria-expanded', String(open));
      node.classList.toggle('wo-closed', !open);
    };
    b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
    node.prepend(b);
    node.classList.add('wo-folded');
    set(folds.get(key) || false);
    return b;
  }
  const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();

  // ---------- Workout home ----------
  function workoutHome() {
    const week = app.querySelector('section.wk538');
    if (!week || app.querySelector('.wo-today')) return;
    const sections = [...app.children].filter((s) => s.tagName === 'SECTION');
    const records = sections.find((s) => s.querySelector('[onclick^="openWorkoutLog"]'));
    const session = sections.find((s) => s !== week && s !== records && !s.classList.contains('intro538') && !s.classList.contains('rd') && // 7.48.1 not the new layout's own cards (progress745.js)
      (s.querySelector('.workout-example, .fw539') || s.querySelector('h3')));
    const now = week.querySelector('.d537.now');
    const label = clean(now?.querySelector('b')?.textContent) || 'Today';
    const names = session ? [...session.querySelectorAll('.workout-example summary b')].map((b) => clean(b.textContent)) : [];
    const selfMode = typeof S !== 'undefined' && S && S.self543 && S.self543.wk;

    const wrap = el('div', 'wo-today');
    wrap.append(el('h2', 'wo-title', 'Today’s workout'));
    const card = el('section', 'wo-card');
    card.append(el('h3', 'wo-day', label));
    const bits = [selfMode ? 'Your own plan' : 'Coach recommended'];
    if (names.length) bits.push(names.length + (names.length === 1 ? ' exercise' : ' exercises'));
    card.append(el('p', 'wo-sub', bits.join(' · ')));

    const first = names[0] && photoFor(names[0]) ? names[0] : null;
    const hero = el('div', 'wo-hero');
    hero.append(img(first ? photoFor(first) : BANNER, 'wo-hero-img'));
    if (first) hero.append(el('span', 'wo-cap', first));
    card.append(hero);
    const more = names.slice(1).filter((n) => photoFor(n)).slice(0, 2);
    if (more.length) {
      const thumbs = el('div', 'wo-thumbs');
      for (const n of more) {
        const f = el('figure', 'wo-thumb');
        f.append(img(photoFor(n)), el('figcaption', '', n));
        thumbs.append(f);
      }
      card.append(thumbs);
    }

    const start = el('button', 'wo-start');
    if (names.length && typeof dashboardStart === 'function') {
      start.textContent = 'Start workout';
      start.addEventListener('click', () => dashboardStart());
    } else {
      const target = session?.querySelector('button.b537:not(.alt)') || week.querySelector('.tools538 button.b537');
      start.textContent = target ? clean(target.textContent).replace(/^🧘\s*/, '') : 'See this week';
      start.addEventListener('click', () => {
        if (target) target.click();
        else { const f = week.querySelector(':scope > .wo-foldbtn'); if (f && f.getAttribute('aria-expanded') !== 'true') f.click(); week.scrollIntoView({ block: 'start' }); }
      });
    }
    card.append(start);
    wrap.append(card);
    week.before(wrap);

    // Everything the tab had stays one tap away. Sections keep the app's own order
    // (another layer keeps the week card before today's session).
    fold('week', 'Workout schedule', 'This week, warm-up, cardio and stretch tools', week);
    if (session) fold('session', 'Today’s plan', names.length ? 'Warm-up, each exercise and the stretch after' : 'What today is for', session);
    if (records) fold('records', 'Workout log & personal records', 'Log a past workout, progression, My Gym', records);
    const last = records || session || week;
    const place = (node) => last.after(node);
    if (typeof c537 !== 'undefined' && c537 && typeof c537.plan === 'function') {
      const build = el('button', 'wo-foldbtn wo-link');
      build.type = 'button';
      const t = el('span', 'wo-fold-text');
      t.append(el('b', '', 'Build a workout'), el('small', '', 'Your training plan and days'));
      build.append(t);
      build.addEventListener('click', () => c537.plan());
      place(build);
    }
  }

  // The warm-up layer adds "About N min today" a moment later: keep the summary line current.
  function todaySub() {
    const sub = app.querySelector('.wo-today .wo-sub');
    if (!sub) return;
    const m = clean(app.querySelector('.fw539 h3')?.textContent).match(/About (\d+) min/);
    const base = sub.dataset.base || (sub.dataset.base = sub.textContent);
    const parts = base.split(' · ');
    if (m) parts.splice(1, 0, 'about ' + m[1] + ' min');
    const want = parts.join(' · ');
    if (sub.textContent !== want) sub.textContent = want;
  }

  // ---------- Live workout ----------
  function livePanel() {
    const p = app.querySelector('#entryPanel');
    if (!p || p.dataset.wo || p.querySelector('#entryCount')) return; // the past-workout form keeps its own layout
    p.dataset.wo = '1';
    p.classList.add('wo-livepanel');
    const heading = p.querySelector('.live-exercise-heading');
    const name = clean(heading?.querySelector('h3')?.textContent);
    const swapBtn = heading?.querySelector('[aria-controls="liveSwapPanel"]');
    const swapPanel = p.querySelector('#liveSwapPanel');
    const kids = [...p.children];
    const countP = kids.find((k) => k.tagName === 'P' && /sets recorded$/.test(clean(k.textContent)));
    const target = kids.find((k) => k.tagName === 'P' && /Coach’s target/.test(k.textContent));
    const nextP = kids.find((k) => k.tagName === 'P' && /^Up next:/.test(clean(k.textContent)));
    const howTo = kids.find((k) => k.tagName === 'DETAILS' && /^How to do it/.test(clean(k.querySelector('summary')?.textContent)));
    const load = p.querySelector('#entryLoad')?.closest('label');
    const reps = p.querySelector('#entryReps')?.closest('label');
    const effort = p.querySelector('#entryEffort')?.closest('label');
    const save = p.querySelector('button[onclick^="entrySave"]');
    const rest = p.querySelector('#entryRest');
    const skip = rest?.nextElementSibling?.tagName === 'BUTTON' ? rest.nextElementSibling : null;

    const live = el('div', 'wo-live');
    (swapPanel || heading || p.firstElementChild).after(live);

    if (howTo) {
      const demo = el('button', 'wo-demo', '▶ Watch demo');
      demo.addEventListener('click', () => { howTo.open = true; howTo.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      live.append(demo);
    }
    if (countP) {
      const m = clean(countP.textContent).match(/^(\d+)(?: of (\d+))? sets recorded/);
      const done = Number(m?.[1] || 0), total = Number(m?.[2] || 0);
      const head = el('div', 'wo-sethead');
      head.append(el('b', '', total ? (done >= total ? `All ${total} sets done` : `Set ${done + 1} of ${total}`) : `Set ${done + 1}`));
      const r = clean(target?.textContent).match(/×\s*(.+)$/);
      if (r) head.append(el('span', '', r[1]));
      live.append(head);
      countP.classList.add('wo-hide');
      let n = countP.nextElementSibling;
      while (n && n.classList.contains('line')) { const nx = n.nextElementSibling; live.append(n); n = nx; }
    }
    if (load && reps) {
      const pair = el('div', 'wo-pair');
      const t = [...load.childNodes].find((c) => c.nodeType === 3 && c.textContent.trim());
      const height = /height|help|sled/i.test(t?.textContent || ''); // 7.37.0 box jumps, assisted machines and sleds keep their own label
      if (t && !height) t.textContent = 'Weight (lb)';
      const li = load.querySelector('input');
      if (li && !li.placeholder && !height) li.placeholder = '0 = bodyweight';
      pair.append(load, reps);
      live.append(pair);
    }
    if (effort) { effort.classList.add('wo-effort'); live.append(effort); }
    if (save) { save.textContent = 'Log set'; save.classList.add('wo-log'); live.append(save); }
    if (rest) live.append(rest);
    if (skip || swapBtn) {
      const row = el('div', 'wo-row2');
      if (skip) row.append(skip);
      if (swapBtn) row.append(swapBtn);
      live.append(row);
    }
    if (nextP) {
      const nx = clean(nextP.textContent).replace(/^Up next:\s*/, '');
      const card = el('div', 'wo-next');
      const ph = photoFor(nx);
      if (ph) card.append(img(ph));
      const t = el('div');
      t.append(el('small', '', 'NEXT'), el('b', '', nx));
      card.append(t);
      live.append(card);
      nextP.classList.add('wo-hide');
    }
    if (swapPanel) swapView(swapPanel, name, swapBtn);
  }

  // ---------- Swap exercise ----------
  function swapView(panel, current, toggle) {
    const box = el('div', 'wo-swap');
    box.append(el('h2', '', 'Swap exercise'));
    const cur = el('div', 'wo-current');
    const cp = photoFor(current);
    if (cp) cur.append(img(cp));
    const ct = el('div');
    ct.append(el('small', '', 'CURRENT EXERCISE'), el('b', '', current));
    cur.append(ct);
    box.append(cur);
    panel.prepend(box);

    const select = panel.querySelector('#liveSwapChoice');
    const use = panel.querySelector('button[onclick^="swapLiveExercise"]');
    if (select) {
      select.closest('label')?.classList.add('wo-hide');
      box.append(el('h3', '', 'Alternatives'));
      const list = el('div', 'wo-alts');
      const paint = () => {
        for (const b of list.children) b.setAttribute('aria-pressed', String(b.dataset.value === select.value));
        if (use) use.textContent = 'Use ' + select.value.charAt(0).toLowerCase() + select.value.slice(1);
      };
      for (const o of select.options) {
        const b = el('button', 'wo-alt');
        b.type = 'button';
        b.dataset.value = o.value;
        const ph = photoFor(o.value);
        if (ph) b.append(img(ph));
        b.append(el('b', '', o.textContent));
        b.addEventListener('click', () => {
          select.value = o.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          paint();
        });
        list.append(b);
      }
      box.append(list);
      paint();
      if (use) { use.classList.add('wo-log'); use.classList.remove('alt'); }
    }
    if (toggle) {
      const cancel = el('button', 'alt wo-cancel', 'Cancel');
      cancel.addEventListener('click', () => toggle.click());
      panel.append(cancel);
    }
  }

  function apply() {
    try { workoutHome(); todaySub(); } catch (e) { console.warn('workout layout', e); }
    try { livePanel(); } catch (e) { console.warn('live layout', e); }
  }
  let frame = 0;
  new MutationObserver(() => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; apply(); });
  }).observe(app, { childList: true, subtree: true });
  apply();
  window.workoutUi = { apply };
})();
