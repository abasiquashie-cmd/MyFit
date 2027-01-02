/* Rep Your World 7.67.0 (began in 7.64.0): a place that grows. In the looks listed below, a whole scene fills the top of Today, behind the logo and
   above the title, and changes at 1, 10, 25, 50 and 100 workouts.
   - A workout is a day with logged sets, like every other total in the app; the one being done now counts once it is finished.
     Workouts from before this version count. Missed days change nothing, and the count is the same in every look.
   - 7.67.0 A workout someone started in the app and left doesn't count until it is finished or every planned set is in (S.scene764.open, by date: the
     sets planned; .done: the last day finished). Everything logged before that version still counts, and so does a workout typed in afterwards.
   - The newest scene shows by itself. People can keep an earlier one, or the photo the look came with (S.scene764.pin, by look).
   - Only the photo changes: no button, colour or progress display. One picture is loaded, the one on show.
   Pictures: img/scene-<look>-<workouts>.<code>.webp is 1236 x 1000 (412 wide on a phone); 0 is the photo the look came with. On a phone the logo has the
   first 90 px, the title the last 110, so what was earned sits between them, best on the right. It fades into `base`, the card's colour.
   -s is the small one for the picker. To add a look: its eleven pictures and a line in WORLDS.
   7.67.0 The light follows the person's own day (`light`): morning, afternoon, evening, night, from when they get up to when they go to bed, so night
   shifts work too. `big` is the morning; `lit` has the other three, as img/scene-<look>-<workouts>-<day|eve|night>.<code>.webp. What was earned
   stays in the picture, and the page itself stays light or dark as the look is. S.scene764.still = Classic: the light stays as it is in the morning.
   Wider than 600 px (a tablet, a computer) keeps the look's own photo and layout. */
(function () {
  'use strict';
  if (window.scenes764 || !window.looks738) return;
  var AT = [1, 10, 25, 50, 100];
  var WORLDS = {
    original: { base: '#101714', id: '', tone: ['#1b291f', '#363523', '#1c1d11', '#383727', '#282519', '#272215'], names: ['Bench', 'Dumbbell pair', 'Full rack', 'First trophy', 'Trophy wall'], big: ['fd0945964c', '118636eebc', 'f8ae0103a4', '72475cf3d8', '3924ad2619', 'c73e3ddef9'], small: ['a063659d1b', '57c0c4d1db', '24a725fd2d', '806d432268', '896f174bc2'],
      lit: { day: { big: ['74639195c6', '69c8c3fe71', '0d52dc4230', '00a5cfb9ce', '5ed961254c', '6145eab200'], tone: ['#1d2b1f', '#3c4032', '#21251a', '#3e4235', '#2d2e24', '#2b2920'] }, eve: { big: ['182825dfe4', '34a778533c', '8a06d38ede', '63c969d5e4', '311a24e1f4', '6c59bb8c32'], tone: ['#141d15', '#141921', '#141510', '#151a22', '#1b1916', '#1e1a14'] }, night: { big: ['dd4a2c423f', 'abbd4623a0', '53b5d7a9da', '4ee61d51e4', 'e90d528bbb', '51c0004ea8'], tone: ['#0c120d', '#090c0f', '#0c0c09', '#090c0f', '#0f0e0c', '#120f0b'] } } },
    trailhead: { base: '#22392e', id: 'trailhead', tone: ['#565655', '#3e3425', '#393228', '#313740', '#5f5148', '#59483f'], names: ['Pine trail', 'Clearing', 'Lakeside camp', 'High ridge', 'Summit flag'], big: ['1522c8a54c', '9f61a9cf98', '93d2dc6303', 'b3c6d793fe', '3dea372333', 'eaaf56050e'], small: ['5079fb21ec', '93dfa35781', '5133eb2db7', '46a7e30188', '73cf744aa4'],
      lit: { day: { big: ['5b40295440', '9c6be47a8d', 'ccf46da61f', 'b3cc63b4cc', '29d13e5bb5', '733360272b'], tone: ['#445368', '#363c3a', '#393d40', '#374759', '#46586f', '#435064'] }, eve: { big: ['3fa6eeb88f', 'e330971f36', 'e9143be2cc', '94d89e179f', 'ac951d437c', 'a457f91a4c'], tone: ['#362f3e', '#292022', '#251e24', '#23212d', '#3e3340', '#392d39'] }, night: { big: ['5bf6f2bbe3', '8241a8ef35', 'a23e744b3a', 'ac75cae351', 'e4bb525dfa', '7adb769fd2'], tone: ['#151e30', '#171c27', '#0b111d', '#0d1421', '#141f32', '#121b2d'] } } },
    boxing: { base: '#29121a', id: 'boxing', tone: ['#241e18', '#251e18', '#2c271f', '#23201a', '#31291f', '#1f1b16'], names: ['Ring corner', 'Locker', 'Fight photograph', 'First belt', 'Champion wall'], big: ['2470645390', 'cdfc7fcc5c', 'f22ac9b73b', '89aee47639', '80a15469b2', '68b39e26a2'], small: ['17dc9616e2', '5347b9eda1', '31193a5004', '98c03b6ab6', 'c00b0f27e6'], first: 'd6f3c037ee',
      lit: { day: { big: ['93a2e113a4', '21abb67ef6', '329e0b4412', '3f995e3f4e', '932d69bf16', 'e92e62836a'], tone: ['#190f08', '#25201c', '#2d2925', '#242320', '#302b26', '#201d19'] }, eve: { big: ['958a4fc397', 'cd3a26a576', '7b0ee72815', 'e468aacd4b', '03aa3bf6a6', 'd162f1ac02'], tone: ['#241d16', '#0d0e13', '#121317', '#0f1115', '#171718', '#121111'] }, night: { big: ['93d71c2819', '2c3a08b16d', '147bfda076', '4c1c09a5e3', '220704fcb4', 'f26c15210d'], tone: ['#0a0908', '#050405', '#090808', '#070708', '#0c0b0b', '#090807'] } } },
    boombap: { base: '#1e2740', id: 'boombap', tone: ['#28241d', '#26201a', '#1e1915', '#1e1a14', '#231e17', '#1e1c17'], names: ['Sampler', 'Record crate', 'Gold record', 'Second pressing', 'Platinum wall'], big: ['b73c78e82b', 'e17934f2a5', '19a364892d', '076096c95b', '9e8d24069f', '079859d670'], small: ['b64949a502', 'c908134b59', '361dedb2d5', '57049eea46', '779aba9df9'], first: '004b2d50fb',
      lit: { day: { big: ['d1d652e774', 'fad6ce3ecc', '164c6cc5db', 'd27d08ed8d', '4208d9d2d5', '98d0bde405'], tone: ['#312e2a', '#282621', '#23221d', '#1e1c19', '#23201c', '#1f2021'] }, eve: { big: ['0c74283cc4', 'c84dac7ed1', '11bb5ab0bf', '579655a651', 'ad37540447', 'abd871fad5'], tone: ['#1c1c1e', '#232022', '#19191a', '#0f1010', '#171514', '#1b1b19'] }, night: { big: ['982389678a', '7475240cc6', '2473cca456', 'bd0864f442', 'a1bcc68549', '2b30b59f95'], tone: ['#0d0804', '#070807', '#080907', '#080807', '#0d0b0a', '#0f0f0e'] } } },
    metal: { base: '#171415', id: 'metal', tone: ['#2f2b24', '#28251f', '#322f27', '#362d21', '#282319', '#271d17'], names: ['Rehearsal room', 'Second guitar', 'Crimson guitar', 'Tour posters', 'Full stage'], big: ['b2f36883b2', '35f524a797', 'ade1bff54c', 'a38509a1f5', '9f814d5082', '3a5df73ef3'], small: ['8d271691a0', '9acb354869', 'd2857ca239', '95791a34ad', '3911d64f34'], first: 'f527562c73',
      lit: { day: { big: ['b7a3945a06', '1db17426d8', '3cde379905', '84c19cb0df', 'eaabf60323', '26cee72c90'], tone: ['#33322f', '#333230', '#343534', '#32302e', '#262623', '#282322'] }, eve: { big: ['87005b6607', 'ff55011073', 'd27f24fd0d', '200c3e528f', '07d1188d98', 'a2267d56e3'], tone: ['#1f1410', '#2f2224', '#241718', '#2e1814', '#1b0e0b', '#1e110e'] }, night: { big: ['0d55f3c5e7', 'da12824342', '31b2ce6bc2', 'fca975131c', 'd3b3e4590f', '6524f46353'], tone: ['#1a140e', '#2d2319', '#100f0f', '#171411', '#0c0b09', '#120807'] } } }
  };
  var E = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function now() { return safe(function () { return S.look738; }, '') || 'original'; }
  function world(k) { return WORLDS[k || now()]; }
  function store() { return safe(function () { return S.scene764; }, null) || {}; }
  function keep() { return S.scene764 = S.scene764 || {}; }
  function pic(k, i, small, l) { var w = WORLDS[k]; if (l) return 'img/scene-' + k + '-' + (i < 0 ? 0 : AT[i]) + '-' + l + '.' + w.lit[l].big[i + 1] + '.webp'; return 'img/scene-' + k + '-' + (i < 0 ? 0 : AT[i]) + (small ? '-s.' + w.small[i] : '.' + w.big[i + 1]) + '.webp'; }

  /* the time of day for this person: '' is the morning. Their day runs from getting up to going to bed, whatever the clock says */
  var WORDS = { '': 'morning', day: 'afternoon', eve: 'evening', night: 'night' };
  function light() {
    return safe(function () {
      var v = myday5925.now(), b = /^(\d\d):(\d\d)$/.exec(rhythm().bed || ''), bed = b ? myday5925.v(+b[1] * 60 + +b[2]) : 1320, up = 420; // getting up reads 7:00
      if (bed < up + 360) bed = 1320;
      var x = (v - up) / (bed - up);
      return x < -60 / (bed - up) || x >= .9 ? 'night' : x < 1 / 3 ? '' : x < .67 ? 'day' : 'eve';
    }, '');
  }
  function lit() { return store().still ? '' : light(); }

  /* ---------- only finished workouts count ---------- */
  function sets(d) {
    var n = 0, o = {}; [S.setDetails, S.work].forEach(function (m) { Object.keys(m || {}).forEach(function (k) { if (k.slice(0, 10) === d) o[k] = 1; }); });
    Object.keys(o).forEach(function (k) { n += loggedSetCount(S, k); }); return n;
  }
  function started() { // called while a workout is on screen
    if (entryMode !== 'live' || document.querySelector('#mt-root')) return; // not in Maya's tour
    var d = today(), s = store(); if (s.done === d || !sets(d)) return;
    var plan = livePlan().reduce(function (n, r) { return n + (+r[1] || 0); }, 0) || 999; if ((s.open || {})[d] === plan) return;
    s = keep(); s.open = s.open || {}; s.open[d] = plan; save();
  }
  function finished() { var d = today(); if (!sets(d)) return; var s = keep(); s.done = d; if (s.open) delete s.open[d]; save(); }
  function left(d) { var p = (store().open || {})[d]; return !!p && sets(d) < p; }

  function first(k) { return k === 'original' ? 'img/workout-banner.bae51ff36e.webp' : WORLDS[k].first ? 'img/scene-' + k + '-0-s.' + WORLDS[k].first + '.webp' : themes738.photo(k); } // the small one of the first photo
  function count() {
    return safe(function () {
      var o = {}, skip = entryMode === 'live' && store().done !== today() ? today() : '';
      Object.keys(S.setDetails || {}).forEach(function (k) { if ((S.setDetails[k] || []).length) o[k.slice(0, 10)] = 1; });
      Object.keys(S.work || {}).forEach(function (k) { if (S.work[k] && +S.work[k].sets > 0) o[k.slice(0, 10)] = 1; });
      if (skip) delete o[skip];
      return Object.keys(o).filter(function (d) { return /^\d{4}-\d\d-\d\d$/.test(d) && !left(d); }).length;
    }, 0);
  }
  function tier(n) { var t = -1; AT.forEach(function (a, i) { if (n >= a) t = i; }); return t; }
  /* which scene is on show: -1 is the photo the look came with */
  function shown(k) {
    k = k || now(); var got = tier(count()), p = (store().pin || {})[k]; if (!WORLDS[k]) return -1;
    return p === 'photo' ? -1 : typeof p === 'number' && p < got ? p : got;
  }
  var root = document.documentElement, drawn = '', was = '', wide = matchMedia('(max-width: 600px)');
  function put(u) { root.style.setProperty('--sc-pic', 'url("' + u + '")'); }
  function apply() {
    var k = now(), w = WORLDS[k], on = w && wide.matches, n = on ? shown(k) : 0, l = on ? lit() : '', plain = on ? pic(k, n) : '', u = l ? pic(k, n, 0, l) : plain; if (u === drawn) return;
    var same = drawn && plain === was; drawn = u; was = plain;
    root.classList.toggle('scene764', !!u); if (!u) { root.style.removeProperty('--sc-pic'); root.style.removeProperty('--sc-base'); return; }
    root.style.setProperty('--sc-base', w.base); if (!same) put(u); if (!same && !l) return;
    // only the light changed: the old picture stays until the new one is here. Offline without it, the morning one is used
    var im = new Image(); im.onload = function () { if (drawn === u && same) put(u); }; im.onerror = function () { if (drawn === u) { put(plain); drawn = plain; } }; im.src = u;
  }
  /* the scene starts at the very top of the page, behind the logo: how far that is above the title's box */
  function reach() {
    var big = drawn && tab === 'Home' ? document.querySelector('#app .wn-big') : null, home = !!big; if (root.classList.contains('scene764-on') !== home) root.classList.toggle('scene764-on', home);
    // the phone's own bar above takes the colour of the sky, so the picture doesn't start with a stripe
    var m = document.querySelector('meta[name="theme-color"]'), p = skins738.find(safe(function () { return S.look738; }, '')), l = lit(), c = home ? (l ? world().lit[l] : world()).tone[shown() + 1] : p.chrome ? p.night[0] : p.bg; if (m && m.content !== c) m.content = c;
    if (big) fit(big);
    if (big) { var up = Math.round(big.getBoundingClientRect().top + scrollY) + 'px'; if (root.style.getPropertyValue('--sc-up') !== up) root.style.setProperty('--sc-up', up); }
  }
  /* Boxing's big letters: a title that doesn't fit on one line is set smaller, so the rest of Today stays on the first screen */
  function fit(big) {
    var h = big.querySelector('h1'); if (!h) return; big.classList.remove('sc-long'); if (now() !== 'boxing') return;
    if (h.getBoundingClientRect().height > 1.5 * parseFloat(getComputedStyle(h).lineHeight)) big.classList.add('sc-long');
  }
  function tag() {
    var big = document.querySelector('#app .wn-big'); if (!drawn || tab !== 'Home' || !big || big.querySelector('.sc-tag')) return;
    var k = now(), w = WORLDS[k], n = count(), got = tier(n), on = shown(k), left = got < AT.length - 1 ? AT[got + 1] - n : 0, next = left ? w.names[got + 1] + ' in ' + left : '';
    var t = got < 0 ? w.names[0] + ' after your first workout' : on === got ? w.names[got] + (next ? ' \u00b7 ' + next : '') : on < 0 ? 'Your scenes' : w.names[on];
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sc-tag'; b.setAttribute('aria-label', 'Your scenes. ' + t); b.innerHTML = '<span>' + (got >= 0 && on === got && next ? '<i>' + E(w.names[got]) + ' \u00b7 </i>' + E(next) : E(t)) + '</span>'; // a narrow phone shows only what comes next
    b.onclick = open; big.insertBefore(b, big.firstChild);
  }

  /* ---------- the picker, in App look ---------- */
  var peek = null; // a scene still to come, being looked at
  function more(a) { var n = a - count(); return n + ' more workout' + (n === 1 ? '' : 's'); }
  function panel() {
    var k = now(), w = WORLDS[k]; if (!w) return '';
    var n = count(), got = tier(n), on = shown(k), at = peek != null && peek > got ? peek : on, old = at < 0 && k === 'original';
    var name = at < 0 ? 'First photo' : w.names[at], src = at < 0 ? first(k) : pic(k, at, 1);
    var say = at > got ? 'Still to come: ' + more(AT[at]) + '.' : got < 0 ? 'Finish your first workout to reveal ' + w.names[0] + '.' : on === got ? (got < AT.length - 1 ? 'Your newest. ' + w.names[got + 1] + ' comes in ' + more(AT[got + 1]) + '.' : 'You\u2019ve reached them all.') : 'You\u2019re keeping this one. Tap ' + w.names[got] + ' to follow your progress again.';
    var b = function (i, label, sub, img, lock) { return '<button type="button" class="sc-b' + (at === i ? ' on' : '') + (lock ? ' lock' : '') + '" aria-pressed="' + (on === i && !lock) + '" aria-label="' + E(label + ', ' + sub) + '" onclick="scenes764.choose(' + i + ')"><img src="' + img + '" alt="" width="150" height="75" loading="lazy" decoding="async"><b>' + E(label) + '</b><small>' + E(sub) + '</small></button>'; };
    return '<section class="sc-pan"><h3>Your world grows as you train</h3><p class="sc-n">' + n + ' finished workout' + (n === 1 ? '' : 's') + ' so far</p><img class="sc-big' + (at > got ? ' lock' : '') + (old ? ' old' : '') + '" src="' + src + '" alt="' + E(name) + '" width="600" height="300"><p class="sc-say" role="status"><b>' + E(name) + '.</b> ' + E(say) + '</p><div class="sc-row">' +
      w.names.map(function (x, i) { var lock = i > got; return b(i, x, on === i && !lock ? 'On show' : lock ? 'At ' + AT[i] : 'Earned', pic(k, i, 1), lock); }).join('') +
      b(-1, 'First photo', on === -1 ? 'On show' : 'Keep it', first(k), false) + '</div>' + mode() + '</section>';
  }
  function mode() {
    var still = !!store().still, b = function (v, t, x) { return '<button type="button" aria-pressed="' + (still === v) + '" class="' + (still === v ? 'on' : '') + '" onclick="scenes764.still(' + v + ')"><b>' + t + '</b><small>' + x + '</small></button>'; };
    return '<div class="sc-mode" role="group" aria-label="Light">' + b(false, 'Smart', 'The light follows your day') + b(true, 'Classic', 'The light stays the same') + '</div><p class="sc-hint">' +
      (still ? 'Your scenes still grow as you train.' : 'It\u2019s ' + WORDS[light()] + ' in your day now. Your hours are in My day.') + '</p>';
  }
  function still(v) { var s = keep(); if (v) s.still = 1; else delete s.still; save(); apply(); safe(reach); redo(); safe(function () { document.querySelectorAll('.sc-mode button')[v ? 1 : 0].focus({ preventScroll: true }); }); }
  function redo() { var p = document.querySelector('.sc-pan'); if (!p) return; var x = p.querySelector('.sc-row').scrollLeft; p.outerHTML = panel(); document.querySelector('.sc-row').scrollLeft = x; }
  function choose(i) {
    var k = now(), got = tier(count()); if (!WORLDS[k]) return;
    if (i > got) peek = i;
    else { peek = null; var s = keep(); s.pin = s.pin || {}; if (i === got && got >= 0) delete s.pin[k]; else s.pin[k] = i < 0 ? 'photo' : i; save(); apply(); }
    redo(); safe(function () { document.querySelector('.sc-pan').querySelectorAll('.sc-b')[i < 0 ? AT.length : i].focus({ preventScroll: true }); });
  }

  /* ---------- a new one: once, on the workout's recap ---------- */
  function fresh() { var k = now(), got = tier(count()); return WORLDS[k] && got >= 0 && got > (store().seen == null ? -1 : store().seen) ? got : -1; }
  function reveal() {
    var sec = document.querySelector('#app > section, #app section'); if (!sec || document.querySelector('.sc-new') || !finishedWorkout) return;
    var got = tier(count()), s = store(); if (finishedWorkout.date !== s.on && fresh() < 0) return;
    if (finishedWorkout.date !== s.on) { s = keep(); s.seen = got; s.on = finishedWorkout.date; save(); }
    var k = now(), w = WORLDS[k]; if (!w || got < 0) return; var pinned = shown(k) !== got;
    sec.insertAdjacentHTML('beforebegin', '<section class="sc-new" role="status"><img src="' + pic(k, got, 1) + '" alt="" width="600" height="300"><div><small>' + AT[got] + (AT[got] === 1 ? ' workout' : ' workouts') + '</small><h2>' + E(w.names[got]) + '</h2><p>' + (pinned ? 'A new scene is yours. You\u2019re keeping an earlier one on Today.' : 'Your world just grew. You\u2019ll see it on Today' + '.') + '</p><button class="alt" onclick="scenes764.open()">See your scenes</button></div></section>');
  }
  /* people with workouts from before this version: told once, as Today's one suggestion (nudge.js) */
  function card() {
    var got = fresh(); if (got < 0) return null;
    return { key: 'scene', open: 'scenes764.open()', act: 'See your scenes', title: 'Your world grows as you train', text: 'You\u2019ve done ' + count() + ' workout' + (count() === 1 ? '' : 's') + ', so ' + world().names[got] + ' is yours. It\u2019s on Today' + '.' };
  }
  function open() { if (fresh() >= 0) { var s = keep(); s.seen = tier(count()); save(); } peek = null; looks738.open(); show(); }
  function show() { safe(function () { var r = document.querySelector('.sc-row'), b = r.querySelector('.on'); r.scrollLeft = b.offsetLeft - r.offsetLeft - 60; }); }

  var r0 = render;
  window.render = render = function () { safe(started); safe(apply); var v = r0.apply(this, arguments); safe(tag); safe(reach); if (tab === 'WorkoutRecap') safe(reveal); return v; };
  var fin0 = finishLiveWorkout; window.finishLiveWorkout = finishLiveWorkout = function () { safe(finished); return fin0.apply(this, arguments); };
  // the light moves on while the app stays open, and when people come back to it
  function tick() { if (document.hidden) return; safe(apply); safe(reach); }
  setInterval(tick, 60000); document.addEventListener('visibilitychange', tick);
  // a banner above the title, or a card put in a moment later, moves the title down
  var look = document.getElementById('app'), q = 0, soon = function () { cancelAnimationFrame(q); q = requestAnimationFrame(function () { safe(tag); safe(reach); }); };
  if (look && window.MutationObserver) new MutationObserver(soon).observe(look, { childList: true });
  addEventListener('resize', function () { safe(apply); soon(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon); if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', soon); // a look's lettering can come later
  window.scenes764 = { count: count, tier: tier, shown: shown, panel: panel, choose: choose, card: card, open: open, apply: apply, light: light, still: still, tick: tick, worlds: WORLDS, at: AT };
  safe(apply);
})();
