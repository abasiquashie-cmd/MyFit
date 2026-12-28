/* MyFit 5.91.0: Music button (approved Dec 15 from the mockup).
   Opens the person's OWN music app (Spotify, Apple Music or YouTube Music) with a coach-picked search.
   No login, no keys, no embedded player, no data used by MyFit. Nothing plays by itself.
   Places: a Music card under Today's workout, a Music button in the live workout and in cardio/stretch
   sessions, and an on/off switch in Profile > App ("Music button"). Setting is per profile: S.music591. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  if (!app || typeof save !== 'function') return;

  var APPS = {
    spotify: { name: 'Spotify', home: 'https://open.spotify.com/', search: function (q) { return 'https://open.spotify.com/search/' + encodeURIComponent(q); } },
    apple: { name: 'Apple Music', home: 'https://music.apple.com/', search: function (q) { return 'https://music.apple.com/search?term=' + encodeURIComponent(q); } },
    youtube: { name: 'YouTube Music', home: 'https://music.youtube.com/', search: function (q) { return 'https://music.youtube.com/search?q=' + encodeURIComponent(q); } }
  };

  /* Each coach: a short pick line, and the words added to each vibe's search. */
  var COACH = {
    Marcus: { pick: 'heavy hip hop for heavy lifts', lift: 'hip hop workout', groove: 'instrumental hip hop beats', calm: 'chill beats' },
    Rosa: { pick: 'loud, fast and powerful', lift: 'high energy workout', groove: 'driving instrumental workout', calm: 'calm acoustic' },
    Mason: { pick: 'hard rock to grind through it', lift: 'rock workout', groove: 'instrumental rock', calm: 'calm acoustic guitar' },
    Adrian: { pick: 'fast electronic for athletes', lift: 'electronic workout', groove: 'instrumental electronic running', calm: 'chill electronic' },
    Simone: { pick: 'dance pop with a strong beat', lift: 'dance pop workout', groove: 'instrumental dance', calm: 'calm piano' },
    Priya: { pick: 'steady tempo, no lyrics, focus', lift: 'instrumental focus workout', groove: 'instrumental 130 bpm', calm: 'ambient focus' },
    Carlos: { pick: 'upbeat, feel-good classics', lift: 'feel good workout', groove: 'upbeat instrumental', calm: 'relaxing acoustic' },
    Jasmine: { pick: 'big pop hits to sing along to', lift: 'pop hits workout', groove: 'pop instrumental', calm: 'calm pop acoustic' },
    Kenji: { pick: 'calm focus, lo-fi beats', lift: 'lo-fi workout', groove: 'lo-fi beats', calm: 'meditation music' },
    Leah: { pick: 'gentle acoustic, easy on the mind', lift: 'acoustic workout', groove: 'acoustic instrumental', calm: 'yoga music' }
  };
  var VIBES = [
    ['lift', '🔥', 'High-energy lifting'],
    ['groove', '🎶', 'Steady groove, no lyrics'],
    ['calm', '🧘', 'Calm stretch and cool-down']
  ];

  function pref() {
    var p = S.music591;
    if (!p || typeof p !== 'object') p = { on: true, app: 'spotify' };
    if (!APPS[p.app]) p.app = 'spotify';
    if (typeof p.on !== 'boolean') p.on = true;
    return p;
  }
  function setPref(k, v) {
    var old = S.music591, p = Object.assign({}, pref());
    p[k] = v;
    S.music591 = p;
    if (save() === false) { S.music591 = old; return false; }
    return true;
  }
  function coach() {
    try { var n = String(character58()[0] || '').split(' ')[0]; return COACH[n] ? n : 'Carlos'; } catch (e) { return 'Carlos'; }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function link(url, cls, html) { return '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + html + '</a>'; }
  function kindOf(text) {
    text = String(text || '').toLowerCase();
    if (/stretch|yoga|mobility|cool-down|cooldown|flexib|breath/.test(text)) return 'calm';
    if (/bike|cycl|run|jog|walk|row|swim|skip|stair|elliptical|cardio|interval|hike|trail|sprint/.test(text)) return 'groove';
    return 'lift';
  }
  function query(kind) { return COACH[coach()][kind] || COACH.Carlos[kind]; }

  /* ---------- Music sheet ---------- */
  function closeSheet() { var s = document.getElementById('mu591'); if (s) s.remove(); }
  function openSheet(kind) {
    closeSheet();
    var p = pref(), a = APPS[p.app], c = coach();
    var s = document.createElement('div');
    s.id = 'mu591';
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-modal', 'true');
    s.setAttribute('aria-label', 'Music for this workout');
    var chips = Object.keys(APPS).map(function (k) {
      return '<button type="button" class="mu591-chip' + (k === p.app ? ' on' : '') + '" data-app="' + k + '" aria-pressed="' + (k === p.app) + '">' + APPS[k].name + '</button>';
    }).join('');
    var order = VIBES.slice().sort(function (x, y) { return (y[0] === kind) - (x[0] === kind); });
    var vibes = order.map(function (v) {
      return link(a.search(query(v[0])), 'mu591-vibe' + (v[0] === kind ? ' best' : ''), v[1] + ' ' + esc(v[2]) + (v[0] === kind ? '<small>Best for this workout</small>' : ''));
    }).join('');
    s.innerHTML =
      '<div class="mu591-card">' +
      '<div class="mu591-top"><h2>Music for this workout</h2><button type="button" class="mu591-x" aria-label="Close">✕</button></div>' +
      '<p class="mu591-sub">Opens your own music app. Rep Your World uses no data for this, and your workout keeps running.</p>' +
      '<section><h3>Your app</h3><div class="mu591-chips">' + chips + '</div></section>' +
      '<section><h3>' + esc(c) + ' suggests</h3>' + vibes +
      link(a.home, 'mu591-vibe', '🔎 Search my own') + '</section>' +
      '<section><h3>Coach voice over music</h3><p class="mu591-sub">Your phone decides. Some music apps pause or go quieter while the coach talks. If the coach is hard to hear, turn your music down a little.</p></section>' +
      '</div>';
    s.addEventListener('click', function (e) {
      var t = e.target;
      if (t === s || t.closest('.mu591-x')) return closeSheet();
      var chip = t.closest('.mu591-chip');
      if (chip) { if (setPref('app', chip.dataset.app)) openSheet(kind); return; }
      if (t.closest('a')) setTimeout(closeSheet, 300);
    });
    document.body.appendChild(s);
    var x = s.querySelector('.mu591-x'); if (x) x.focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  /* ---------- Workout tab card ---------- */
  function workoutCard() {
    var today = app.querySelector(':scope > .wo-today');
    var have = app.querySelector(':scope > .mu591');
    if (!today || !pref().on) { if (have) have.remove(); return; }
    var kind = kindOf((today.querySelector('.wo-day') || today).textContent);
    /* Other layers reorder cards next to Today's workout; only presence matters, never position (avoids a redraw loop). */
    if (have && have.dataset.kind === kind && have.dataset.app === pref().app && have.dataset.coach === coach()) return;
    if (have) have.remove();
    var p = pref(), a = APPS[p.app], c = coach();
    var card = document.createElement('section');
    card.className = 'mu591';
    card.dataset.kind = kind;
    card.dataset.app = p.app;
    card.dataset.coach = c;
    card.innerHTML = '<h3>🎧 Music</h3><p>Open your own music app. ' + esc(c) + '’s pick: ' + esc(COACH[c].pick) + '.</p>' +
      link(a.search(query(kind)), 'mu591-go', 'Open ' + esc(a.name)) +
      '<button type="button" class="mu591-more">Choose another app or vibe</button>';
    card.querySelector('.mu591-more').onclick = function () { openSheet(kind); };
    today.insertAdjacentElement('afterend', card);
  }

  /* ---------- Live workout and cardio/stretch sessions ---------- */
  function liveButton() {
    var on = pref().on;
    var row = app.querySelector('#entryPanel .wo-row2');
    var btn = app.querySelector('#entryPanel .mu591-live');
    if (!on || !row) { if (btn) btn.remove(); }
    else if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'alt wide mu591-live'; btn.textContent = 'Music'; // 7.49.0 one of four buttons in a row
      btn.onclick = function () { openSheet('lift'); };
      row.insertAdjacentElement('afterend', btn);
    }
    var sheet = document.getElementById('sheet517');
    if (!sheet) return;
    var fin = [].slice.call(sheet.querySelectorAll('button')).filter(function (b) { return /^Finish and log/.test(b.textContent.trim()); })[0];
    var sb = sheet.querySelector('.mu591-live');
    if (!on || !fin) { if (sb) sb.remove(); return; }
    if (sb) return;
    var k = kindOf(sheet.textContent.slice(0, 400));
    sb = document.createElement('button');
    sb.type = 'button'; sb.className = 'alt mu591-live'; sb.textContent = '🎧 Music';
    sb.onclick = function () { openSheet(k === 'lift' ? 'groove' : k); };
    fin.insertAdjacentElement('beforebegin', sb);
  }

  /* ---------- Profile > App switch ---------- */
  function profileSwitch() {
    var icons = app.querySelector('details.d538[data-k538="icons"]');
    if (!icons || app.querySelector('details.mu591-set')) return;
    var on = pref().on;
    var d = document.createElement('details');
    d.className = 'd538 mu591-set';
    d.innerHTML = '<summary><span><b>Music button · ' + (on ? 'On' : 'Off') + '</b><small>Open Spotify, Apple Music or YouTube Music from your workout</small></span></summary>' +
      '<section class="pro1f"><div class="pr1"><small>Shows a Music card on the Workout tab and a Music button during workouts. It only opens your own music app; Rep Your World never plays music or uses data for it.</small>' +
      '<button type="button" class="pr1b mu591-toggle">' + (on ? 'Turn Music button off' : 'Turn Music button on') + '</button></div></section>';
    d.querySelector('.mu591-toggle').onclick = function () {
      if (!setPref('on', !pref().on)) return;
      var now = pref().on;
      d.querySelector('b').textContent = 'Music button · ' + (now ? 'On' : 'Off');
      this.textContent = now ? 'Turn Music button off' : 'Turn Music button on';
    };
    icons.insertAdjacentElement('afterend', d);
  }

  var queued = false;
  function run() {
    queued = false;
    try { workoutCard(); liveButton(); profileSwitch(); } catch (e) { /* never break the app for a music button */ }
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(run); } }
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  schedule();

  window.music591 = { open: openSheet, pref: pref };
})();
