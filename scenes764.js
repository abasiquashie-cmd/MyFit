/* Rep Your World 7.65.0 (began in 7.64.0): a place that grows. In the looks listed below, a whole scene fills the top of Today, behind the logo and
   above the title, and changes at 1, 10, 25, 50 and 100 workouts.
   - A workout is a day with logged sets, like every other total in the app; the one being done now counts once it is finished.
     Workouts from before this version count. Missed days change nothing, and the count is the same in every look.
   - The newest scene shows by itself. People can keep an earlier one, or the photo the look came with (S.scene764.pin, by look).
   - Only the photo changes: no button, colour or progress display. One picture is loaded, the one on show.
   Pictures: img/scene-<look>-<workouts>.<code>.webp is 1236 x 1000 (412 wide on a phone); 0 is the photo the look came with. On a phone the logo has the
   first 90 px, the title the last 110, so what was earned sits between them, best on the right. It fades into `base`, the card's colour.
   -s is the small one for the picker. To add a look: its eleven pictures and a line in WORLDS.
   Wider than 600 px (a tablet, a computer) keeps the look's own photo and layout. */
(function () {
  'use strict';
  if (window.scenes764 || !window.looks738) return;
  var AT = [1, 10, 25, 50, 100];
  var WORLDS = {
    original: { base: '#101714', id: '', tone: ['#1b291f', '#2f3128', '#282a22', '#1d1e1a', '#141410', '#171510'], names: ['Bench', 'Dumbbell pair', 'Full rack', 'First plaque', 'Achievement wall'], big: ['fd0945964c', 'f1fc23ca14', '9cc9d2b2aa', '41db66e237', '82b67bc73f', '25a363005f'], small: ['5d55fa6957', '8f2a068d01', '8e0a563381', 'c7b3ea47bf', '1a643bb3b0'] },
    trailhead: { base: '#22392e', id: 'trailhead', tone: ['#565655', '#2e2d26', '#45505c', '#505d6a', '#515b67', '#454e59'], names: ['Pine trail', 'Clearing', 'Lakeside camp', 'High ridge', 'Summit flag'], big: ['1522c8a54c', '8d515be469', '8abe15d7c2', '7a71052845', '370c950534', 'ea7f17af67'], small: ['50f2a09e4b', '3965e5c720', '80b9ae6855', '1e5da78926', '2b93397e17'] }
  };
  var E = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function now() { return safe(function () { return S.look738; }, '') || 'original'; }
  function world(k) { return WORLDS[k || now()]; }
  function store() { return safe(function () { return S.scene764; }, null) || {}; }
  function keep() { return S.scene764 = S.scene764 || {}; }
  function pic(k, i, small) { var w = WORLDS[k]; return 'img/scene-' + k + '-' + (i < 0 ? 0 : AT[i]) + (small ? '-s.' + w.small[i] : '.' + w.big[i + 1]) + '.webp'; }

  function count() {
    return safe(function () {
      var o = {}, skip = entryMode === 'live' ? today() : '';
      Object.keys(S.setDetails || {}).forEach(function (k) { if ((S.setDetails[k] || []).length) o[k.slice(0, 10)] = 1; });
      Object.keys(S.work || {}).forEach(function (k) { if (S.work[k] && +S.work[k].sets > 0) o[k.slice(0, 10)] = 1; });
      if (skip) delete o[skip];
      return Object.keys(o).filter(function (d) { return /^\d{4}-\d\d-\d\d$/.test(d); }).length;
    }, 0);
  }
  function tier(n) { var t = -1; AT.forEach(function (a, i) { if (n >= a) t = i; }); return t; }
  /* which scene is on show: -1 is the photo the look came with */
  function shown(k) {
    k = k || now(); var got = tier(count()), p = (store().pin || {})[k]; if (!WORLDS[k]) return -1;
    return p === 'photo' ? -1 : typeof p === 'number' && p < got ? p : got;
  }
  var root = document.documentElement, drawn = '', wide = matchMedia('(max-width: 600px)');
  function apply() {
    var k = now(), w = WORLDS[k], u = w && wide.matches ? pic(k, shown(k)) : ''; if (u === drawn) return; drawn = u;
    root.classList.toggle('scene764', !!u); if (u) { root.style.setProperty('--sc-pic', 'url("' + u + '")'); root.style.setProperty('--sc-base', w.base); } else { root.style.removeProperty('--sc-pic'); root.style.removeProperty('--sc-base'); }
  }
  /* the scene starts at the very top of the page, behind the logo: how far that is above the title's box */
  function reach() {
    var big = drawn && tab === 'Home' ? document.querySelector('#app .wn-big') : null, home = !!big; if (root.classList.contains('scene764-on') !== home) root.classList.toggle('scene764-on', home);
    // the phone's own bar above takes the colour of the sky, so the picture doesn't start with a stripe
    var m = document.querySelector('meta[name="theme-color"]'), p = skins738.find(safe(function () { return S.look738; }, '')), c = home ? world().tone[shown() + 1] : p.chrome ? p.night[0] : p.bg; if (m && m.content !== c) m.content = c;
    if (big) { var up = Math.round(big.getBoundingClientRect().top + scrollY) + 'px'; if (root.style.getPropertyValue('--sc-up') !== up) root.style.setProperty('--sc-up', up); }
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
    var name = at < 0 ? 'First photo' : w.names[at], src = at < 0 ? (k === 'original' ? 'img/workout-banner.bae51ff36e.webp' : themes738.photo(k)) : pic(k, at, 1);
    var say = at > got ? 'Still to come: ' + more(AT[at]) + '.' : got < 0 ? 'Finish your first workout to reveal ' + w.names[0] + '.' : on === got ? (got < AT.length - 1 ? 'Your newest. ' + w.names[got + 1] + ' comes in ' + more(AT[got + 1]) + '.' : 'You\u2019ve reached them all.') : 'You\u2019re keeping this one. Tap ' + w.names[got] + ' to follow your progress again.';
    var b = function (i, label, sub, img, lock) { return '<button type="button" class="sc-b' + (at === i ? ' on' : '') + (lock ? ' lock' : '') + '" aria-pressed="' + (on === i && !lock) + '" aria-label="' + E(label + ', ' + sub) + '" onclick="scenes764.choose(' + i + ')"><img src="' + img + '" alt="" width="150" height="75" loading="lazy" decoding="async"><b>' + E(label) + '</b><small>' + E(sub) + '</small></button>'; };
    return '<section class="sc-pan"><h3>Your world grows as you train</h3><p class="sc-n">' + n + ' workout' + (n === 1 ? '' : 's') + ' so far</p><img class="sc-big' + (at > got ? ' lock' : '') + (old ? ' old' : '') + '" src="' + src + '" alt="' + E(name) + '" width="600" height="300"><p class="sc-say" role="status"><b>' + E(name) + '.</b> ' + E(say) + '</p><div class="sc-row">' +
      w.names.map(function (x, i) { var lock = i > got; return b(i, x, on === i && !lock ? 'On show' : lock ? 'At ' + AT[i] : 'Earned', pic(k, i, 1), lock); }).join('') +
      b(-1, 'First photo', on === -1 ? 'On show' : 'Keep it', k === 'original' ? 'img/workout-banner.bae51ff36e.webp' : themes738.photo(k), false) + '</div></section>';
  }
  function choose(i) {
    var k = now(), got = tier(count()); if (!WORLDS[k]) return;
    if (i > got) peek = i;
    else { peek = null; var s = keep(); s.pin = s.pin || {}; if (i === got && got >= 0) delete s.pin[k]; else s.pin[k] = i < 0 ? 'photo' : i; save(); apply(); }
    var p = document.querySelector('.sc-pan'); if (!p) return; var x = p.querySelector('.sc-row').scrollLeft; p.outerHTML = panel(); p = document.querySelector('.sc-pan');
    p.querySelector('.sc-row').scrollLeft = x; safe(function () { p.querySelectorAll('.sc-b')[i < 0 ? AT.length : i].focus({ preventScroll: true }); });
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
  window.render = render = function () { safe(apply); var v = r0.apply(this, arguments); safe(tag); safe(reach); if (tab === 'WorkoutRecap') safe(reveal); return v; };
  // a banner above the title, or a card put in a moment later, moves the title down
  var look = document.getElementById('app'), q = 0, soon = function () { cancelAnimationFrame(q); q = requestAnimationFrame(function () { safe(tag); safe(reach); }); };
  if (look && window.MutationObserver) new MutationObserver(soon).observe(look, { childList: true });
  addEventListener('resize', function () { safe(apply); soon(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  window.scenes764 = { count: count, tier: tier, shown: shown, panel: panel, choose: choose, card: card, open: open, apply: apply, worlds: WORLDS, at: AT };
  safe(apply);
})();
