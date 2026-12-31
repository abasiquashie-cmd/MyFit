/* Rep Your World 7.52.1 - Reopening the app during a workout.
   The app opens on Today and goes back to the workout once everything is in (session552 in features.js), so people saw
   Today, then the workout's old layout, before their own screen. When a workout from the last few hours is waiting, a plain
   page says so until the workout is ready (livequick.js calls done). It goes by itself if anything goes wrong.
   Loaded in the head, before anything is drawn. */
(function () {
  'use strict';
  var root = document.documentElement, on = false, timer = 0;
  try {
    var who = (JSON.parse(localStorage.getItem('myfit-profile-directory-v1') || 'null') || {}).active || 'original';
    var s = JSON.parse(localStorage.getItem('myfit-live-session-v1:' + who) || 'null');
    on = !!(s && s.t && Date.now() - s.t < 4 * 3600e3);
  } catch (e) { }
  function done(ms) {
    if (!on) return; clearTimeout(timer);
    timer = setTimeout(function () { on = false; root.classList.remove('reopen752'); }, ms || 0);
  }
  window.reopen752 = { on: on, done: done };
  if (!on) return;
  root.classList.add('reopen752');
  document.head.insertAdjacentHTML('beforeend', '<style>html.reopen752 body::before{content:"Opening your workout\\2026";position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding-top:104px;box-sizing:border-box;' +
    'background:url(brand-mark.webp) center/72px no-repeat var(--k-101714,#101714);color:var(--k-eef5ef,#eef5ef);font:600 18px/1.4 "MyFit Text",system-ui,sans-serif;animation:reopen752 0s 12s forwards}@keyframes reopen752{to{visibility:hidden}}</style>');
  document.addEventListener('DOMContentLoaded', function () { if (!window.session552 || typeof render !== 'function') done(0); });
  window.addEventListener('load', function () { setTimeout(function () { done(0); }, 4000); });
})();
