/* Rep Your World - The page people see while the app opens (7.53.0; for a waiting workout since 7.52.1).
   Each layer of the app draws the page again as it loads, so every opening showed older versions of the app for about a
   second: the old home page, "How do you want to use Rep Your World?", the first setup. One plain page now covers that:
   the logo, the name and the version, in the colours of the chosen look. It goes when the first real screen has been drawn,
   with its lettering and photos in; with a workout from the last few hours waiting, when that workout is back (livequick.js
   calls done). It goes by itself if anything goes wrong. The page itself is #opening in index.html, which takes the version
   from the header, the one place to change it. Loaded in the head, before anything is drawn. */
(function () {
  'use strict';
  var root = document.documentElement, workout = false, up = true, timer = 0, slow = 0;
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  function box() { return document.getElementById('opening'); }
  try {
    var who = (JSON.parse(localStorage.getItem('myfit-profile-directory-v1') || 'null') || {}).active || 'original';
    var s = JSON.parse(localStorage.getItem('myfit-live-session-v1:' + who) || 'null');
    workout = !!(s && s.t && Date.now() - s.t < 4 * 3600e3);
  } catch (e) { }

  function go() {
    if (!up) return; up = false; api.on = false; clearTimeout(timer); clearTimeout(slow);
    var b = box(); root.classList.remove('opening', 'opening-in');
    if (b) { b.classList.add('out'); setTimeout(function () { b.remove(); }, 220); }
  }
  function done(ms) { if (!up) return; if (!ms) { go(); return; } if (!timer) timer = setTimeout(go, ms); }
  function say(t) { var b = box(), l = b && b.querySelector('p'); if (l) l.textContent = t; }

  /* A meal or workout check-in came three seconds after opening and pushed the page down, often just as someone went to tap.
     It is on the first screen now; the coach still says it a moment later (app.js, coach-audio.js). */
  function checkin() {
    if (tab !== 'Home' || openCheckin514 || entryMode === 'live' || secretaryTour || !setup596().completed) return;
    var e = dueCheckin514(); if (!e) return;
    checkins514().done[e.key] = true; if (!save()) return;
    openCheckin514 = e; render();
    setTimeout(function () { safe(function () { if (openCheckin514 === e && player513.paused && !document.hidden) coachSay514(e.kind, { caption: false }); }); }, 2500);
  }
  function near(img) { var r = img.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; }
  /* the lettering and the photos on the first screen, or a second, whichever is sooner */
  function settled(next) {
    setTimeout(next, 1000);
    requestAnimationFrame(function () { // the layers that finish a page do it in this frame; what this starts runs after them
      var wait = [document.fonts && document.fonts.ready].concat([].filter.call(document.images, near).map(function (i) { return i.decode ? i.decode().catch(function () { }) : 0; }));
      Promise.all(wait).then(next, next);
    });
  }

  /* 7.54.1 The app is drawn once, when every file is in, instead of again after each part (twelve times). While this is on,
     the files that used to draw as they loaded don't; quicker754.js, the last file, turns it off and draws. If that file
     didn't come, the listener below does it. */
  window.opening754 = true;
  document.addEventListener('DOMContentLoaded', function () {
    if (window.opening754) { window.opening754 = false; if (typeof render === 'function') safe(function () { render(); }); }
  });

  var api = window.reopen752 = { on: workout, done: done };
  root.classList.add('opening');
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '@font-face{font-family:"RYW Open";src:url(fonts/barlow-condensed-700.woff2) format("woff2");font-weight:700;font-display:block}' +
    '#opening{display:none}html.opening{overflow:hidden}html.opening #opening,#opening.out{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;padding:24px;text-align:center;' +
    'background:var(--k-101714,#101714);color:var(--k-c5d5cc,#c5d5cc);font:500 15px/1.4 "MyFit Text",system-ui,sans-serif;animation:opening-off 0s 40s forwards}' +
    '#opening img{width:96px;height:96px}#opening b{margin:16px 0 0;font:700 38px/1 "RYW Open","Arial Narrow",system-ui,sans-serif;letter-spacing:.4px;text-transform:uppercase;color:var(--k-fff5d9,#fff5d9)}#opening b i{font-style:normal;color:var(--k-b9ff88,#b9ff88)}' +
    '#opening p{margin:12px 0 0;min-height:21px}#opening small{position:absolute;left:0;right:0;bottom:calc(26px + env(safe-area-inset-bottom));font-size:14px;color:inherit}' +
    '#opening u{display:block;width:120px;height:3px;margin:18px 0 0;border-radius:3px;overflow:hidden;opacity:0;background:var(--k-304239,#304239);animation:opening-in .3s .9s forwards}#opening u::after{content:"";display:block;width:40%;height:100%;border-radius:3px;background:var(--k-a5ef91,#a5ef91);animation:opening-run 1.1s ease-in-out infinite alternate}' +
    '#opening.out{opacity:0;pointer-events:none;transition:opacity .18s}' +
    'html.opening-in #opening{animation:opening-end 0s 4s forwards}@keyframes opening-off{to{visibility:hidden}}@keyframes opening-end{to{visibility:hidden}}@keyframes opening-in{to{opacity:1}}@keyframes opening-run{from{transform:translateX(0)}to{transform:translateX(150%)}}' +
    '@media(prefers-reduced-motion:reduce){#opening u::after{animation:none;width:100%}#opening.out{transition:none}}</style>');
  slow = setTimeout(function () { say('Still opening. Your connection may be slow.'); }, 9000);
  document.addEventListener('DOMContentLoaded', function () {
    if (typeof render !== 'function' || !window.__myfitFeaturesDone || (workout && !window.session552)) { done(0); return; }
    root.classList.add('opening-in'); // the last file is in: the page can't stay more than 4 seconds now, whatever goes wrong
    if (workout) return;
    // after everything else that starts here (weekfit.js checks the week, kitchen.js its step)
    setTimeout(function () { safe(checkin); settled(go); }, 0);
  });
  window.addEventListener('load', function () { setTimeout(go, 4000); });
  document.addEventListener('pointerdown', function () { if (up && document.readyState === 'complete' && !workout) go(); }, true);
  if (workout) window.reopen752.line = 'Opening your workout\u2026';
})();
