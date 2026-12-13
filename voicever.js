/* MyFit 5.76.0: all recorded voices were levelled to the same loudness.
   Clips without a version in their address (tour, live coach cues, previews) now carry
   the recorded-voices version from voices.js, so phones fetch the levelled copies once. */
(function () {
  'use strict';
  if (typeof clipBlob514 !== 'function') return;
  const fetchClip = clipBlob514;
  clipBlob514 = function (url) {
    let u = String(url);
    try {
      if (/\/?voice\//.test(u) && !/[?&]v=/.test(u)) u += (u.includes('?') ? '&' : '?') + 'v=' + recorded514().version;
    } catch (_) {}
    return fetchClip.call(this, u);
  };
})();
