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

  // Food, Planner and Profile: the page title sits on a wide photo at the very top of the page.
  function banners() {
    const plan = app.querySelector(':scope > h2:not(.lu-title)');
    const marks = [
      [app.querySelector('.nutrition-hub > h2, :scope > h2.lu-bn-food'), 'lu-bn-food'],
      [plan && /Planner/.test(clean(plan.textContent)) ? plan : app.querySelector(':scope > h2.lu-bn-planner'), 'lu-bn-planner'],
      [app.querySelector(':scope > .ph524') ? app.querySelector(':scope > .lu-title') : null, 'lu-bn-profile']
    ];
    for (const [h, cls] of marks) {
      if (!h) continue;
      if (!h.classList.contains(cls)) h.classList.add('lu-banner', cls);
      if (app.firstElementChild !== h) app.prepend(h);
    }
  }

  // Cardio: Abasi's drawn icons replace the emoji in front of each cardio activity name.
  const CARDIO = {"Brisk walk": "img/cardio-walk.29aa68573b.webp", "Run or jog": "img/cardio-jog.def66609c1.webp", "Hike": "img/cardio-trail.d9b4e24f12.webp", "Stair climbing": "img/cardio-stairs.a389353fbd.webp", "Walk with kids or dog": "img/cardio-dogwalk.94beb17ed3.webp", "Walk with poles": "img/cardio-nordic.fa17fb81b0.webp", "March in place": "img/cardio-march.ee6c6ad3f1.webp", "Low-impact HIIT": "img/cardio-lowhiit.0f4270b1d7.webp", "HIIT circuit": "img/cardio-hiit.f7c55528d4.webp", "Jumping jacks": "img/cardio-jacks.3f17d04b88.webp", "Mountain climbers": "img/cardio-mtn.fa57ba258b.webp", "Skipping": "img/cardio-skip.d1dc262355.webp", "Shadow boxing": "img/cardio-shadow.4b935dc798.webp", "Dance": "img/cardio-dance.001eaa2126.webp", "Step-ups": "img/cardio-stepups.aa64fd7da8.webp", "Kettlebell swings": "img/cardio-kbswing.2ee9887447.webp", "Heavy bag": "img/cardio-bag.8e787e5e46.webp", "Treadmill": "img/cardio-tread.e9efe37cd6.webp", "Bike (stationary)": "img/cardio-bike.c3368d2192.webp", "Spin class": "img/cardio-spin.ee02642d29.webp", "Rowing machine": "img/cardio-rower.3f4b76132f.webp", "Elliptical": "img/cardio-ellip.3850fbb161.webp", "Ski erg": "img/cardio-skierg.2ff1409f22.webp", "Stair machine": "img/cardio-stairm.f731e7e68e.webp", "Cycling outdoors": "img/cardio-cyc.608f8961f5.webp", "Swimming": "img/cardio-swim.7a949f8202.webp", "Water walking or aqua jog": "img/cardio-aqua.5e27deadb6.webp", "Kayak or paddle": "img/cardio-kayak.324a016729.webp", "Stand-up paddle": "img/cardio-sup.a9210c4c5b.webp", "Skating": "img/cardio-skate.bef08b3587.webp", "Roller skating": "img/cardio-rollers.01c477a0a4.webp", "Cross-country ski": "img/cardio-xcski.3347926dfa.webp", "Snowshoeing": "img/cardio-snow.5cad6ecebc.webp", "Soccer": "img/cardio-soccer.e385d681bc.webp", "Basketball": "img/cardio-basket.27b1fde609.webp", "Tennis": "img/cardio-tennis.93f6ae2836.webp", "Pickleball": "img/cardio-pickle.be11d19ef8.webp", "Badminton": "img/cardio-badm.58c0283ea7.webp", "Hockey": "img/cardio-hockey.2ca3d5027f.webp", "Volleyball": "img/cardio-volley.e92a84421b.webp", "Ultimate or frisbee": "img/cardio-ultimate.f5e5a8e50c.webp", "Martial arts": "img/cardio-mart.339dd63260.webp", "Climbing": "img/cardio-climb.7eb2c5e754.webp"};
  const NAMES = Object.keys(CARDIO).sort((a, b) => b.length - a.length);
  const EMOJI = /^\s*((?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}])(?:\uFE0F|\u200D|\p{Extended_Pictographic})*)\s*/u;
  function cardioIcons(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const hits = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const m = n.data.match(EMOJI);
      if (!m || n.parentElement?.closest('.lu-ci, script, style, option, textarea')) continue;
      let rest = n.data.slice(m[0].length);
      if (!rest.trim()) rest = n.nextSibling?.textContent || '';
      const name = NAMES.find((k) => rest.trim().startsWith(k));
      if (name) hits.push([n, m[0], name]);
    }
    for (const [n, lead, name] of hits) {
      const img = document.createElement('img');
      img.className = 'lu-ci'; img.src = CARDIO[name]; img.alt = ''; img.decoding = 'async';
      n.data = n.data.slice(lead.length);
      n.before(img, ' ');
    }
  }

  function apply() {
    for (const f of [dashboard, coach, profile, banners]) {
      try { f(); } catch (e) { console.warn('layout', e); }
    }
    try { cardioIcons(app); cardioIcons(document.getElementById('sheet517')); } catch (e) { console.warn('cardio icons', e); }
  }
  let frame = 0;
  new MutationObserver(() => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; apply(); });
  }).observe(document.body, { childList: true, subtree: true });
  apply();
})();
