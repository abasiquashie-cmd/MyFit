// MyFit 5.81.1: coach reminders follow the profile that is open on this phone.
// A brand-new profile (still in setup or the tour) gets no reminders until setup is done,
// and a profile with reminders off does not get another profile's reminders.
(function () {
  'use strict';
  if (typeof schedule527 !== 'function' || typeof pushState527 !== 'function') return;
  const KEY = 'myfit-push-owner-v1';
  const quiet = () => { try { return typeof inSetup67 === 'function' && inSetup67(); } catch (x) { return false; } };
  const who = () => { try { return typeof activeProfileId !== 'undefined' ? activeProfileId : 'main'; } catch (x) { return 'main'; } };
  const baseSched = schedule527;
  window.schedule527 = schedule527 = function () {
    const r = baseSched.apply(this, arguments);
    return (quiet() || !pushPrefs527().on) ? Object.assign({}, r, {items: []}) : r;
  };
  async function sendEmpty() {
    try {
      if (!pushReady527() || !('serviceWorker' in navigator)) return;
      const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
      if (!sub) return;
      await fetch(PUSHCFG527().server.replace(/\/+$/, '') + '/subscribe', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(Object.assign({sub: sub.toJSON()}, schedule527()))});
    } catch (x) { /* offline: try again next time */ }
  }
  const baseState = pushState527;
  window.pushState527 = pushState527 = function () {
    const out = baseState.apply(this, arguments);
    try {
      const on = pushPrefs527().on && !quiet(), mark = who() + (on ? ':on' : ':off');
      let last = null; try { last = localStorage.getItem(KEY); } catch (x) {}
      if (last !== mark) {
        try { localStorage.setItem(KEY, mark); } catch (x) {}
        if (on) { pushPrefs527().synced = 0; pushSync527(); } else if (last) sendEmpty();
      }
    } catch (x) { /* never block the app */ }
    return out;
  };
})();
