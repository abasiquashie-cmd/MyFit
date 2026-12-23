// MyFit app-wide layout (5.46.0, icons 5.46.3): the picture-first look of the Workout tab on every tab.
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

  // Dashboard (5.47.0): Today. A workout photo card with Start, the rings, big buttons,
  // and a timeline of today's meals and workout. The app's own Next up card stays in the
  // page, hidden; the new cards use copies of its buttons, so every button runs the app's code.
  const BANNER = 'img/workout-banner.bae51ff36e.webp';
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const clock = (hm) => { const [h, m] = hm.split(':').map(Number); return (h % 12 || 12) + ':' + String(m).padStart(2, '0') + ' ' + (h >= 12 ? 'PM' : 'AM'); };
  function dashboard() {
    const dash = app.querySelector(':scope > .dash');
    if (!dash) return;
    dash.classList.add('lu-dash');
    const head = dash.querySelector(':scope > div:first-child');
    const h2 = head?.querySelector('h2');
    if (h2 && h2.textContent !== 'Today') h2.textContent = 'Today';
    const pill = head?.querySelector('.pill');
    const d = new Date((typeof today === 'function' ? today() : '') + 'T12:00:00');
    const when = isNaN(d) ? '' : DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
    if (pill && when && pill.textContent !== when) pill.textContent = when;
    const card = dash.querySelector(':scope > .next522');
    if (!card) return;
    card.classList.add('lu-hidden');
    const rows = [...card.querySelectorAll(':scope > .row522')];
    const wo = rows.find((r) => /WORKOUT/i.test(r.querySelector('small')?.textContent || ''));
    const meal = rows.find((r) => r !== wo);
    // Workout photo card
    const woName = clean(wo?.querySelector('b')?.textContent);
    const start = wo?.querySelector('button');
    const short = card.querySelector('.short522');
    const busy = card.querySelector('.busy522');
    const sig = woName + '|' + !!start + '|' + !!short + '|' + clean(busy?.textContent);
    let hero = dash.querySelector(':scope > .lu-wo');
    if (!hero || hero.dataset.sig !== sig) {
      const m = woName.match(/^(.*?)\s*·\s*(\d+)\s*min$/);
      const done = /^Done/.test(woName), rest = /^Rest day/.test(woName);
      const title = m ? m[1] : done ? 'Workout done' : rest ? 'Recovery day' : (woName || 'Workout');
      const sub = m ? '◷ ' + m[2] + ' min' : done ? 'Nice work. Your workout is logged.' : clean(wo?.querySelector('span')?.textContent) || '';
      const box = el('section', 'lu-wo');
      box.dataset.sig = sig;
      box.innerHTML = '<img class="lu-wobg" alt="" decoding="async" src="' + BANNER + '"><div class="lu-wotx"><small>' +
        (done ? 'TODAY · DONE ✓' : rest ? 'TODAY · REST' : 'TODAY’S WORKOUT') + '</small><h3>' + esc(title) + '</h3>' +
        (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>';
      const tx = box.querySelector('.lu-wotx');
      if (start) { const b = start.cloneNode(true); b.className = 'lu-wostart'; b.textContent = '▶  Start workout'; tx.append(b); }
      if (short) { const b = el('button', 'lu-woshort', clean(short.textContent)); b.type = 'button'; b.setAttribute('onclick', short.getAttribute('onclick')); tx.append(b); }
      if (!start && !done) {
        // Rest days keep the app's Live Workout button, here instead of in the button row.
        const b = el('button', 'lu-woshort', 'Start a workout anyway ›'); b.type = 'button'; b.setAttribute('onclick', 'dashboardStart()'); tx.append(b);
      }
      if (busy) tx.append(busy.cloneNode(true));
      if (hero) hero.replaceWith(box); else (head ? head.after(box) : dash.prepend(box));
      hero = box;
    }
    // Big buttons: Snap meal joins Log food, Add water and Log activity. Live Workout
    // is the top card's Start button (or "Start a workout anyway" on rest days).
    const quick = dash.querySelector(':scope > .quick591');
    if (quick) {
      quick.classList.add('lu-quick');
      if (!quick.querySelector('.lu-snap')) {
        const snap = el('button', 'alt lu-snap'); snap.type = 'button';
        snap.setAttribute('onclick', "dashboardFood('camera')");
        snap.innerHTML = '<img class="lu-ci lu-ui" alt="" src="' + ICON.camera + '"><span>Snap meal</span>';
        quick.prepend(snap);
      }
      for (const b of quick.querySelectorAll('button')) {
        const oc = b.getAttribute('onclick') || '';
        if (b.dataset.lu) continue;
        b.dataset.lu = '1';
        if (/dashboardFoodMenu/.test(oc)) { b.innerHTML = '<img class="lu-ci lu-ui" alt="" src="' + ICON.meal + '"><span>Log food</span>'; }
        if (/openActivity/.test(oc)) { b.innerHTML = '<img class="lu-ci lu-ui" alt="" src="' + ICON['run-distance'] + '"><span>Log activity</span>'; }
        if (/dashboardStart/.test(oc)) { b.classList.add('lu-live'); b.innerHTML = '<img class="lu-ci lu-ui" alt="" src="' + ICON.strength + '"><span>Live workout</span>'; }
      }
    }
    // Timeline: breakfast, lunch, workout and dinner, with times from the meal schedule.
    let items = [];
    try {
      const day = today(), r = rhythm(), eaten = S.meals[day] || [];
      for (const i of [0, 2, 4]) {
        const type = type58(i), p = planned(day, type);
        if (!p) continue;
        items.push({ t: r.starts[i], kind: 'meal', type, name: p.r[1], side: typeof side5930 === 'function' ? side5930(p.r, type) : '', done: eaten.some((m) => m.planSlot === day + '|' + type) });
      }
      if (woName && !/^Rest day/.test(woName)) {
        const tt = (clean(dash.querySelector('.next591 h3')?.textContent).match(/Training · (\d+):(\d\d) (AM|PM)/) || []);
        let t = r.work || '17:00';
        if (tt[1]) { let h = +tt[1] % 12 + (tt[3] === 'PM' ? 12 : 0); t = String(h).padStart(2, '0') + ':' + tt[2]; }
        items.push({ t, kind: 'work', name: woName.replace(/\s*·\s*\d+\s*min$/, ''), mins: (woName.match(/(\d+)\s*min$/) || [])[1], done: /^Done/.test(woName) });
      }
    } catch (e) { items = []; }
    const vk = (t) => { const m = 60 * +String(t).slice(0, 2) + +String(t).slice(3, 5); return typeof v5925 === 'function' ? v5925(m) : m; };
    items.sort((x, y) => vk(x.t) - vk(y.t));
    const nextType = clean(meal?.querySelector('small')?.textContent);
    const btns = card.querySelector('.btns522');
    const tsig = JSON.stringify(items) + nextType + !!btns;
    let tl = dash.querySelector(':scope > .lu-tl');
    if (items.length && (!tl || tl.dataset.sig !== tsig)) {
      const box = el('section', 'lu-tl');
      box.dataset.sig = tsig;
      box.innerHTML = '<h3>Today’s plan</h3>';
      const now = new Date(), nowHm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      let marked = false;
      for (const it of items) {
        const isNext = !marked && !it.done && (it.kind === 'meal' ? it.type.toUpperCase() === nextType.toUpperCase() : vk(it.t) >= vk(nowHm));
        if (isNext) marked = true;
        const row = el('div', 'lu-tli' + (it.done ? ' lu-done' : '') + (isNext ? ' lu-next' : '') + (!it.done && !isNext && vk(it.t) < vk(nowHm) ? ' lu-past' : ''));
        const pic = it.kind === 'meal' ? mealPhoto(it.name, it.type) : null;
        row.innerHTML = '<span class="lu-tlt">' + clock(it.t).replace(' ', '<br>') + '</span><i class="lu-tld"></i><div class="lu-tlc"><div class="lu-tlh"><div><small>' +
          (it.kind === 'meal' ? esc(it.type) : 'Workout') + (it.done ? ' · done ✓' : '') + '</small><b>' + esc(it.name) + '</b>' +
          (it.mins ? '<span>' + it.mins + ' min</span>' : '') + (it.side && !it.done ? '<span>' + esc(it.side) + '</span>' : '') + '</div>' +
          (pic ? '<img class="lu-tlp" alt="" decoding="async" src="' + pic + '">' : '<img class="lu-tli-ic" alt="" src="' + (it.kind === 'meal' ? ICON.meal : ICON.strength) + '">') + '</div></div>';
        if (isNext && it.kind === 'meal' && btns) {
          const c = btns.cloneNode(true); c.className = 'lu-tlb';
          row.querySelector('.lu-tlc').append(c);
        }
        box.append(row);
      }
      if (tl) tl.replaceWith(box); else (quick || hero).after(box);
    } else if (!items.length && tl) tl.remove();
  }

  // Coach (5.47.0): coach first. Portrait card with Talk to coach and Manage coach,
  // then Today (the daily briefing, folded), This week (two bars), Program and Progress.
  const coachUi = { today: false, manage: false };
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function coach() {
    const head = app.querySelector(':scope > section.head538');
    document.body.classList.toggle('lu-coach-tab', !!head);
    if (!head) return;
    title('Your coach', head);
    head.classList.add('lu-coach');
    const open = [...app.querySelectorAll('button.alt.wide')].find((b) => /^tab='Workout'/.test(b.getAttribute('onclick') || ''));
    if (open && !open.classList.contains('lu-primary')) open.classList.add('lu-primary');
    // Coach card
    head.classList.toggle('lu-manage', coachUi.manage);
    const side = head.querySelector('.hrow538 > div:nth-child(2)');
    if (side && !side.querySelector('.lu-csub')) {
      const h = side.querySelector('h2');
      const tags = side.querySelectorAll('p.tag538');
      const sub = el('small', 'lu-csub', 'Your fitness coach');
      const desc = el('p', 'lu-cdesc', clean((tags[1] || tags[0])?.textContent));
      (h || side.firstChild)?.after(sub, desc);
    }
    const about = head.querySelector('.hrow538 details.visual-disclosure');
    const acts = head.querySelector('.acts538');
    if (about && acts && about.parentElement !== acts) acts.prepend(about);
    if (!head.querySelector('.lu-talk')) {
      const talk = el('button', 'lu-talk');
      talk.type = 'button';
      talk.innerHTML = '<img class="lu-ci lu-ui" alt="" src="' + ICON.chat + '"> <span>Talk to ' + (clean(head.querySelector('.hrow538 h2')?.textContent).split(' ')[0] || 'your coach') + '</span><span class="lu-arrow">→</span>';
      talk.addEventListener('click', () => { const a = document.getElementById('ask517'); if (typeof askSheet517 === 'function') askSheet517(); else if (a) a.click(); });
      const manage = el('button', 'lu-managebtn', 'Manage coach');
      manage.type = 'button';
      manage.addEventListener('click', () => { coachUi.manage = !coachUi.manage; head.classList.toggle('lu-manage', coachUi.manage); manage.setAttribute('aria-expanded', coachUi.manage); });
      manage.setAttribute('aria-expanded', coachUi.manage);
      const row = el('div', 'lu-cacts'); row.append(talk, manage);
      head.querySelector('.hrow538')?.after(row);
    }
    // Today: the daily briefing folds under one row with Listen.
    const brief = [...app.querySelectorAll(':scope > section')].find((s) => /^Daily briefing/.test(clean(s.querySelector(':scope > h3')?.textContent)));
    if (brief) {
      brief.classList.add('lu-today');
      brief.classList.toggle('lu-closed', !coachUi.today);
      if (!brief.querySelector(':scope > .lu-th')) {
        const txt = clean(brief.textContent);
        let what = (txt.match(/Training:\s*([^.]+)\./) || [])[1] || '';
        if (!what || /^Recovery/.test(what) || /Recovery day/.test(txt)) what = /Recovery|rest day/i.test(txt) || !what ? 'Recovery day' : what;
        const th = el('div', 'lu-th');
        th.setAttribute('role', 'button'); th.tabIndex = 0;
        const left = el('div', 'lu-thl');
        left.append(el('small', 'lu-chip', 'TODAY'), el('b', null, what), el('span', 'lu-thsee', 'See today’s plan'));
        const hear = [...brief.querySelectorAll('button')].find((b) => /Hear your coach/.test(b.textContent));
        const listen = el('button', 'lu-listen');
        listen.type = 'button';
        listen.innerHTML = '<img class="lu-ci lu-ui" alt="" src="' + ICON.hear + '"><span>Listen</span>';
        const status = el('small', 'lu-listen-status');
        status.setAttribute('role', 'status');
        left.append(status);
        const playBriefing = (event) => {
          event.stopPropagation();
          if (!coachUi.today) toggle();
          if (typeof window.playCoachToday === 'function') window.playCoachToday(listen, status);
          else status.textContent = 'Coach audio unavailable. Reopen MyFit to update.';
        };
        listen.addEventListener('click', playBriefing);
        if (hear) hear.onclick = playBriefing;
        const chev = el('span', 'lu-chev', '›');
        th.append(left);
        if (hear) { th.append(listen); brief.classList.add('lu-haslisten'); }
        th.append(chev);
        const toggle = () => { coachUi.today = !coachUi.today; brief.classList.toggle('lu-closed', !coachUi.today); };
        th.addEventListener('click', toggle);
        th.addEventListener('keydown', (e) => { if (e.target !== th) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
        brief.prepend(th);
      }
    }
    // This week, Program and Progress: the app's own folds, renamed, with two bars on top.
    const folds = [...app.querySelectorAll(':scope > details.d538')];
    const named = (re) => folds.find((d) => re.test(clean(d.querySelector('summary b')?.textContent)));
    const review = named(/^Weekly review/), style = named(/^Coaching style/),  seven = named(/^Last seven days/);
    if (style) { const b = style.querySelector('summary b'); if (b.textContent !== 'Program') b.textContent = 'Program'; }
    if (seven) { const b = seven.querySelector('summary b'); if (b.textContent !== 'Progress') b.textContent = 'Progress'; }
    if (review && !review.querySelector('.lu-week')) {
      // 7.22.0 from the whole fold: polish.js may already have renamed its summary, which showed 0 / 0
      const s = clean(document.querySelector('#app details[data-k538="seven"]')?.textContent);
      const w = s.match(/(\d+)\/(\d+) currently scheduled/) || [0, 0, 0];
      const f = s.match(/(\d+)\/(\d+) days with food/) || [0, 0, 7];
      const bar = (icon, name, a, b) => {
        const r = el('div', 'lu-wrow');
        r.innerHTML = '<img class="lu-ci lu-ui" alt="" src="' + ICON[icon] + '"><span>' + name + '</span><b>' + a + '/' + b + '</b><i><em style="width:' + (b ? Math.min(100, Math.round(100 * a / b)) : 0) + '%"></em></i>';
        return r;
      };
      const box = el('div', 'lu-week');
      box.append(el('b', 'lu-wt', 'This week'), bar('strength', 'Workouts', +w[1], +w[2]), bar('meal', 'Food logs', +f[1], +f[2]), el('span', 'lu-wsee', 'See weekly review →'));
      review.classList.add('lu-review');
      review.querySelector('summary').prepend(box);
    }
  }

  // Profile: a page title, and the version line's small links become large buttons.
  // Profile (5.49.0): a "You" card with 3 numbers, then a Progress / My plan / App switch so
  // only one part shows at a time. Every row stays; Help and About stay at the bottom.
  let profPane = (() => { try { return sessionStorage.getItem('lu-ptab') || 'progress'; } catch (e) { return 'progress'; } })();
  const iso = d => d.toISOString().slice(0, 10);
  function dayKey(n) { const d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() - n); return iso(d); }
  function weights() {
    try {
      return (S.measure || []).filter(m => m && m.v && m.v[0] && Number.isFinite(+m.v[0]))
        .map(m => ({ d: m.date, w: +m.v[0] })).sort((a, b) => a.d.localeCompare(b.d));
    } catch (e) { return []; }
  }
  function trainedOn(d) {
    try { return Object.keys(S.work || {}).some(k => k.startsWith(d + '|') && (+S.work[k].sets > 0 || +S.work[k].weight > 0 || +S.work[k].reps > 0)); } catch (e) { return false; }
  }
  function loggedOn(d) {
    let food = false;
    try { food = (S.meals && S.meals[d] || []).length > 0; } catch (e) { }
    return food || trainedOn(d);
  }
  function profStats() {
    const w = weights();
    let wc = '—', wl = 'log 2 weigh-ins';
    if (w.length >= 2) {
      const dv = Math.round((w.at(-1).w - w[0].w) * 10) / 10;
      wc = (dv > 0 ? '+' : dv < 0 ? '−' : '') + Math.abs(dv) + ' lb'; wl = 'weight since start';
    } else if (w.length === 1) { wc = w[0].w + ' lb'; wl = 'starting weight'; }
    else if (+(S.profile && S.profile.weight) > 0) { wc = +S.profile.weight + ' lb'; wl = 'starting weight'; }
    let streak = 0;
    for (let n = loggedOn(dayKey(0)) ? 0 : 1; n < 400 && loggedOn(dayKey(n)); n++) streak++;
    let wk = 0;
    for (let n = 0; n < 7; n++) if (trainedOn(dayKey(n))) wk++;
    const box = el('div', 'lu-pstats');
    box.innerHTML = `<div><b>${esc(wc)}</b><span>${esc(wl)}</span></div>` +
      `<div><b>${streak} ${streak === 1 ? 'day' : 'days'}</b><span>logged in a row</span></div>` +
      `<div><b>${wk}</b><span>workouts in the last 7 days</span></div>`;
    return box;
  }
  function shortDate(d) {
    try { return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); } catch (e) { return d; }
  }
  function weightCard() {
    const w = weights().slice(-12);
    const card = el('section', 'lu-wcard');
    let body;
    if (w.length >= 2) {
      const lo = Math.min(...w.map(x => x.w)), hi = Math.max(...w.map(x => x.w)), r = hi - lo || 1;
      const pts = w.map((x, i) => [Math.round(i / (w.length - 1) * 340), Math.round(12 + (hi - x.w) / r * 62)]);
      const line = pts.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join(' ');
      const last = pts.at(-1);
      body = `<svg viewBox="0 0 340 90" aria-hidden="true"><path d="${line} L340 90 L0 90Z" fill="rgba(165,239,145,.16)"/>` +
        `<path d="${line}" fill="none" stroke="#a5ef91" stroke-width="3" stroke-linejoin="round"/><circle cx="${last[0]}" cy="${last[1]}" r="5" fill="#a5ef91"/></svg>` +
        `<p class="lu-wends"><span>${esc(shortDate(w[0].d))} · ${w[0].w} lb</span><span>Latest · ${w.at(-1).w} lb</span></p>`;
    } else {
      body = '<p class="lu-wnone">Log your weight about once a week and your trend line shows up here.</p>';
    }
    card.innerHTML = '<h3>Weight</h3>' + body;
    const go = el('button', 'lu-primary lu-wgo', w.length ? 'Log weight or see all progress' : 'Log my weight');
    go.type = 'button';
    go.addEventListener('click', () => { try { profileSection598('Progress'); } catch (e) { } });
    card.append(go);
    return card;
  }
  function showPane(ph) {
    for (const e of ph.querySelectorAll('[data-lu-pane]')) e.classList.toggle('lu-off', e.dataset.luPane !== profPane);
    for (const b of ph.querySelectorAll('.lu-seg button')) {
      const on = b.dataset.pane === profPane;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function profile() {
    const ph = app.querySelector(':scope > .ph524');
    if (!ph) return;
    title('Profile', ph);
    const upd = ph.querySelector('.upd524');
    if (upd && !upd.classList.contains('lu-links')) upd.classList.add('lu-links');
    if (ph.querySelector(':scope > .lu-seg')) return;
    const who = ph.querySelector(':scope > .who524');
    if (!who) return;
    // Sort every group into a pane by the heading above it.
    let head = '';
    for (const c of [...ph.children]) {
      if (c === who) continue;
      if (c.classList.contains('gh538')) {
        head = clean(c.textContent).toUpperCase();
        if (/^PROGRESS|^MY PLAN/.test(head)) { c.dataset.luPane = 'none'; continue; }
      }
      let pane = null;
      if (/HELP/.test(head)) pane = null;
      else if (c.classList.contains('setrow541')) pane = 'app';
      else if (c.classList.contains('mode543')) pane = 'plan';
      else if (/^PROGRESS/.test(head)) pane = 'progress';
      else if (/^MY PLAN/.test(head)) pane = 'plan';
      else if (/CONNECT|DATA/.test(head)) pane = 'app';
      if (pane && c.tagName !== 'INPUT') c.dataset.luPane = pane;
    }
    who.classList.add('lu-who');
    who.append(profStats());
    const seg = el('div', 'lu-seg');
    seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Profile sections');
    for (const [k, t] of [['progress', 'Progress'], ['plan', 'My plan'], ['app', 'App']]) {
      const b = el('button', '', t); b.type = 'button'; b.dataset.pane = k;
      b.addEventListener('click', () => { profPane = k; try { sessionStorage.setItem('lu-ptab', k); } catch (e) { } showPane(ph); });
      seg.append(b);
    }
    const wc = weightCard(); wc.dataset.luPane = 'progress';
    // The visuals layer keeps the PROGRESS heading right after the You card, so the
    // switch and weight card go after that (hidden) heading, then the Progress row.
    const pgroup = ph.querySelector(':scope > .g538 > button[onclick*="Progress"]')?.parentElement;
    const phead = pgroup?.previousElementSibling;
    if (phead && phead.classList.contains('gh538')) { who.after(phead); phead.after(seg, wc, pgroup); }
    else { who.after(seg, wc); }
    showPane(ph);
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
  const EMOJI = /^\s*((?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\u25A5)(?:\uFE0F|\uFE0E|\u200D|\p{Extended_Pictographic})*)\s*/u;
  // App icons (5.46.3): Abasi's drawn set replaces the app's emoji. Some emoji mean
  // different things in different places, so the words beside them pick the icon.
  const ICON = {"age-well": "img/icon-age-well.99eaa928ce.webp", "balance": "img/icon-balance.5549070be7.webp", "barcode": "img/icon-barcode.145a714c9c.webp", "bedtime": "img/icon-bedtime.f24fa1eea1.webp", "breathe": "img/icon-breathe.1107364081.webp", "budget": "img/icon-budget.6ffb837cb3.webp", "build-muscle": "img/icon-build-muscle.d21703b806.webp", "calendar": "img/icon-calendar.841d1aab00.webp", "camera": "img/icon-camera.22915dbf7e.webp", "chair": "img/icon-chair.74dbe3e43b.webp", "chat": "img/icon-chat.2720392cfa.webp", "consistent": "img/icon-consistent.1e4652751b.webp", "cool-down": "img/icon-cool-down.4d21ef5179.webp", "desk": "img/icon-desk.d45569537f.webp", "eat-next": "img/icon-eat-next.07829bf96b.webp", "favourite": "img/icon-favourite.9bbf886aeb.webp", "foam-roll": "img/icon-foam-roll.b34c58f639.webp", "gallery": "img/icon-gallery.1fc4e4cd50.webp", "get-stronger": "img/icon-get-stronger.c8dc0b8763.webp", "grocery": "img/icon-grocery.94656a38f1.webp", "hear": "img/icon-hear.cd51387b64.webp", "heart": "img/icon-heart.2698f782b2.webp", "label": "img/icon-label.f27d4c244f.webp", "legs": "img/icon-legs.a894877d0e.webp", "lose-fat": "img/icon-lose-fat.5fdbfbcf4d.webp", "master-move": "img/icon-master-move.42d9e9ea5b.webp", "meal": "img/icon-meal.a004c33697.webp", "mode": "img/icon-mode.a8c60caece.webp", "mood-drained": "img/icon-mood-drained.7ac67cb0f1.webp", "mood-good": "img/icon-mood-good.ade61d5611.webp", "mood-great": "img/icon-mood-great.6002e23df9.webp", "mood-low": "img/icon-mood-low.b15f57dabb.webp", "mood-ok": "img/icon-mood-ok.88a9457057.webp", "morning": "img/icon-morning.8f5eb7fb11.webp", "move-better": "img/icon-move-better.a4b6034b14.webp", "near-me": "img/icon-near-me.c23643ab44.webp", "profile": "img/icon-profile.0cd23992dd.webp", "recomp": "img/icon-recomp.f3bc49579c.webp", "recovery": "img/icon-recovery.5a2f2b23f1.webp", "run-distance": "img/icon-run-distance.7ec437eb8f.webp", "search": "img/icon-search.f29af7c882.webp", "settings": "img/icon-settings.f9c0cbcb5e.webp", "sports": "img/icon-sports.83cd0326a5.webp", "strength": "img/icon-strength.1f4878089d.webp", "stretch": "img/icon-stretch.4a4881a791.webp", "style-athlete": "img/icon-style-athlete.834c3b147a.webp", "style-beast": "img/icon-style-beast.8ebac25da0.webp", "style-cheer": "img/icon-style-cheer.f98432ebe3.webp", "style-scientist": "img/icon-style-scientist.76230532be.webp", "tai-chi": "img/icon-tai-chi.269350f190.webp", "timer": "img/icon-timer.1efa6ce757.webp", "tip": "img/icon-tip.836da4b84b.webp", "type": "img/icon-type.d9cf2f51dc.webp", "upper": "img/icon-upper.6389ea3307.webp", "voice": "img/icon-voice.21fc3ae703.webp", "warm-up": "img/icon-warm-up.1c737d4d76.webp", "water": "img/icon-water.dce4c8985c.webp", "week": "img/icon-week.d35566f8c3.webp", "weight": "img/icon-weight.066c28620b.webp"};
  const RULES = {
    '📷': 'camera', '🖼': 'gallery', '🎙': 'voice', '▥': 'barcode', '🔍': 'search', '💧': 'water',
    '💡': 'tip', '⚙': 'settings', '🧭': 'mode', '📅': 'calendar', '📋': 'week', '🛒': 'grocery',
    '💲': 'budget', '🍽': 'meal', '🥗': 'eat-next', '💬': 'chat', '🔊': 'hear', '⏱': 'timer', '📍': 'near-me',
    '🧊': 'cool-down', '🦵': 'legs', '🙆': 'upper', '🧍': 'upper', '🪑': 'chair', '💺': 'desk', '🌙': 'bedtime',
    '😮‍💨': 'breathe', '🍃': 'breathe', '🧱': 'foam-roll', '☯': 'tai-chi', '🔄': 'recomp', '🧗': 'master-move',
    '⚡': 'sports', '❤': 'heart', '🌤': 'morning', '🛡': 'style-beast', '🏆': 'style-athlete',
    '🧠': 'style-scientist', '💚': 'style-cheer', '😕': 'mood-low', '🙂': 'mood-ok', '😄': 'mood-good',
    '⌨': [[/Type/, 'type'], [null, 'desk']],
    '⚖': [[/weight/i, 'weight'], [null, 'balance']],
    '🔥': [[/Lose fat/, 'lose-fat'], [null, 'warm-up']],
    '🧘': [[/Move better|Flexibility/, 'move-better'], [null, 'stretch']],
    '💪': [['.faces518', 'mood-great'], [/Great/, 'mood-great'], [/Build muscle/, 'build-muscle'], [null, 'strength']],
    '😴': [['.faces518', 'mood-drained'], [/Drained/, 'mood-drained'], [null, 'bedtime']],
    '🌅': [[/as you age/, 'age-well'], [null, 'morning']],
    '🌿': [[/consistent/i, 'consistent'], [null, 'recovery']],
    '🏋': [[/stronger/i, 'get-stronger'], [null, 'strength']],
    '🏃': [[null, 'run-distance']]
  };
  ICON.walk = CARDIO['Brisk walk']; RULES['🚶'] = 'walk';
  function pickIcon(lead, n, rest) {
    const key = lead.replace(/[\uFE0E\uFE0F]/g, '');
    const r = RULES[key];
    if (!r) return null;
    if (typeof r === 'string') return r;
    const near = rest.trim() || clean(n.parentElement?.parentElement?.textContent).slice(0, 120);
    for (const [test, id] of r) {
      if (test === null) return id;
      if (typeof test === 'string' ? n.parentElement?.closest(test) : test.test(near)) return id;
    }
    return null;
  }
  function swapIcons(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const hits = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const m = n.data.match(EMOJI);
      if (!m || n.parentElement?.closest('.lu-ci, lu-i, script, style, option, select, textarea, title')) continue;
      let rest = n.data.slice(m[0].length);
      if (!rest.trim()) rest = n.nextSibling?.textContent || '';
      const name = NAMES.find((k) => rest.trim().startsWith(k));
      const src = name ? CARDIO[name] : ICON[pickIcon(m[1], n, rest)];
      if (src) hits.push([n, m[0], src, !name]);
    }
    // Read every box before changing anything (5.92.8): reading a style after each insert made the
    // browser redo the layout once per icon.
    const boxes = hits.map(([n]) => (n.parentElement && getComputedStyle(n.parentElement).display) || '');
    hits.forEach(([n, lead, src, ui], i) => {
      const img = document.createElement('img');
      img.className = ui ? 'lu-ci lu-ui' : 'lu-ci'; img.src = src; img.alt = ''; img.decoding = 'async';
      n.data = n.data.slice(lead.length);
      const box = boxes[i];
      if (n.data && /flex|grid/.test(box)) {
        // In a grid or flex box the picture would sit on its own line: keep it with its words.
        const w = document.createElement('lu-i');
        n.before(w); w.append(img, ' ', n);
      } else if (n.data) n.before(img, ' '); else n.before(img);
    });
  }

  // Recipes (5.48.0): fuller step-by-step methods, loaded only when a recipe's method is
  // on screen, and a Watch someone cook it button (YouTube search, tap only).
  const STEPS_SRC = 'recipe-steps.js';
  let stepsState = 0; // 0 not loaded, 1 loading, 2 ready, 3 failed
  if (typeof cookSteps === 'function') {
    const baseSteps = cookSteps;
    cookSteps = function (r) {
      const s = stepsState === 2 && window.recipeSteps548 && r && window.recipeSteps548[r[1]];
      return s && s.m ? s.m.slice() : baseSteps.apply(this, arguments);
    };
  }
  // Each recipe's own seasoning (tsp per serving, or a text note) once the file is loaded.
  if (typeof seasonings531 === 'function') {
    const baseSeason = seasonings531;
    seasonings531 = function (r) {
      const s = stepsState === 2 && window.recipeSteps548 && r && window.recipeSteps548[r[1]];
      if (!s || !s.z || !s.z.length) return baseSeason.apply(this, arguments);
      return s.z.map(([k, v]) => typeof v === 'number' ? { k, s: v } : { k, t: String(v) });
    };
  }
  function loadSteps(done) {
    if (stepsState) return;
    stepsState = 1;
    const sc = document.createElement('script');
    sc.src = STEPS_SRC;
    sc.onload = () => { stepsState = window.recipeSteps548 ? 2 : 3; done(); };
    sc.onerror = () => { stepsState = 3; };
    document.head.append(sc);
  }
  function refreshMethods() {
    for (const ol of document.querySelectorAll('ol.recipe-method:not([data-lu-steps])')) {
      const m = (ol.querySelector('button[onclick^="speakCook("]')?.getAttribute('onclick') || '').match(/speakCook\((\d+)/);
      const i = m ? +m[1] : -1;
      ol.dataset.luSteps = '1';
      if (i < 0 || typeof cookGuide !== 'function' || !recipes[i] || !window.recipeSteps548?.[recipes[i][1]]) continue;
      const t = document.createElement('template');
      t.innerHTML = cookGuide(recipes[i], i);
      const fresh = t.content.querySelector('ol.recipe-method');
      const season = t.content.querySelector('ul.recipe-season531');
      const oldSeason = ol.parentElement && ol.parentElement.querySelector('ul.recipe-season531');
      if (season && oldSeason) oldSeason.replaceWith(season);
      if (fresh) { fresh.dataset.luSteps = '1'; ol.replaceWith(fresh); }
    }
  }
  function cookUi() {
    const lists = document.querySelectorAll('ol.recipe-method');
    if (!lists.length) return;
    if (stepsState === 0) loadSteps(refreshMethods);
    if (stepsState === 2) refreshMethods();
    for (const ol of lists) {
      const next = ol.nextElementSibling;
      if (next && next.classList.contains('lu-video')) continue;
      const m = (ol.querySelector('button[onclick^="speakCook("]')?.getAttribute('onclick') || '').match(/speakCook\((\d+)/);
      const r = m && recipes[+m[1]];
      if (!r) continue;
      const box = el('div', 'lu-video');
      const btn = el('button', 'alt lu-vbtn', '▶  Watch someone cook it');
      btn.type = 'button';
      const more = el('div', 'lu-vmore');
      more.hidden = true;
      more.innerHTML = '<p>Opens a free video search on YouTube. Videos use about 5 to 20 MB of mobile data, so Wi-Fi is better.</p>' +
        '<a class="lu-vgo" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' +
        encodeURIComponent(r[1] + ' recipe') + '">Open YouTube videos for ' + esc(r[1]) + '</a>';
      btn.addEventListener('click', () => { more.hidden = !more.hidden; });
      box.append(btn, more);
      ol.after(box);
    }
  }

  function apply() {
    for (const f of [dashboard, coach, profile, banners, cookUi]) {
      try { f(); } catch (e) { console.warn('layout', e); }
    }
    try { swapIcons(document.body); } catch (e) { console.warn('icons', e); }
  }
  let frame = 0;
  new MutationObserver(() => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; apply(); });
  }).observe(document.body, { childList: true, subtree: true });
  apply();
})();
