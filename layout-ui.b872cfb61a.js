// MyFit app-wide layout (5.46.0): the picture-first look of the Workout tab on every tab.
// A DOM layer only: it adds titles and pictures and marks elements for the stylesheet.
// The app still draws everything, and every button still calls the app's own code.
(() => {
  const app = document.getElementById('app');
  if (!app) return;
  const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const mealPhoto = (t, s) => (window.visualMealPhoto && window.visualMealPhoto(t, s)) || null;
  const movePhoto = (n) => (window.visualMovementPhoto && window.visualMovementPhoto(n)) || null;

  // A big page title, like "Today’s workout", for tabs that have none.
  function title(text, before) {
    if (!before || app.querySelector(':scope > .lu-title')) return;
    const h = document.createElement('h2');
    h.className = 'lu-title';
    h.textContent = text;
    before.before(h);
  }

  // Dashboard: the Next up card shows a photo of what is next (the meal, or the first exercise).
  function dashboard() {
    const card = app.querySelector('.dash > .next522');
    if (!card) return;
    const rows = [...card.querySelectorAll(':scope > .row522')];
    const first = rows[0];
    const kind = clean(first?.querySelector('small')?.textContent);
    const name = clean(first?.querySelector('b')?.textContent).replace(/\s*·\s*\d+\s*min$/, '');
    let src = null;
    if (/workout/i.test(kind)) {
      const ex = app.querySelector('details.workout-example summary b');
      src = movePhoto(clean(ex?.textContent));
    } else if (name) {
      src = mealPhoto(name, kind);
    }
    const old = card.querySelector(':scope > .lu-hero');
    if (old && old.dataset.src === (src || '')) return;
    if (!src) { old?.remove(); card.classList.remove('lu-photo'); return; }
    const box = document.createElement('div');
    box.className = 'lu-hero';
    box.dataset.src = src;
    const img = document.createElement('img');
    img.src = src; img.alt = ''; img.decoding = 'async';
    box.append(img);
    if (old) old.replaceWith(box); else card.prepend(box);
    card.classList.add('lu-photo');
  }

  // Coach: a large coach portrait on top, like the exercise photo on Workout.
  function coach() {
    const head = app.querySelector(':scope > section.head538');
    if (!head) return;
    title('Your coach', head);
    head.classList.add('lu-coach');
    const open = [...app.querySelectorAll('button.alt.wide')].find((b) => /^tab='Workout'/.test(b.getAttribute('onclick') || ''));
    if (open && !open.classList.contains('lu-primary')) open.classList.add('lu-primary');
  }

  // Profile: a page title, and the version line's small links become large buttons.
  function profile() {
    const ph = app.querySelector(':scope > .ph524');
    if (!ph) return;
    title('Profile', ph);
    const upd = ph.querySelector('.upd524');
    if (upd && !upd.classList.contains('lu-links')) upd.classList.add('lu-links');
  }

  // Food, Planner and Profile: the page title sits on a wide photo, like the reference headers.
  function banners() {
    const marks = [
      [app.querySelector('.nutrition-hub > h2'), 'lu-bn-food'],
      [app.querySelector(':scope > h2:not(.lu-title)'), /Planner/.test(clean(app.querySelector(':scope > h2:not(.lu-title)')?.textContent)) ? 'lu-bn-planner' : ''],
      [app.querySelector(':scope > .lu-title + .ph524') ? app.querySelector(':scope > .lu-title') : null, 'lu-bn-profile']
    ];
    for (const [h, cls] of marks) if (h && cls && !h.classList.contains(cls)) h.classList.add('lu-banner', cls);
  }

  function apply() {
    for (const f of [dashboard, coach, profile, banners]) {
      try { f(); } catch (e) { console.warn('layout', e); }
    }
  }
  let frame = 0;
  new MutationObserver(() => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; apply(); });
  }).observe(app, { childList: true, subtree: true });
  apply();
})();
