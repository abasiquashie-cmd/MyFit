/* 7.40.0 Trust first.
   1. "I ate this" is one tap. It used to ask "Log X with the planned portions?" in a browser pop-up first, and an
      undo pop-up on the second tap. Phones and test scripts that block pop-ups logged nothing. Now it logs at once and
      shows a message with Undo.
   2. Messages that used to be browser pop-ups (alert) show inside the app instead: big, high contrast, stays until OK.
      The short notice used for setup errors (Continue with no goal chosen) stays until tapped, not 4 seconds. */
(function () {
  'use strict';
  function box() {
    var d = document.getElementById('trust740');
    if (!d) {
      d = document.createElement('div'); d.id = 'trust740'; d.setAttribute('role', 'alert');
      d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:92px;z-index:2147483000;background:#1b2721;color:#eef5ef;border:2px solid #a5ef91;border-radius:16px;padding:16px 18px;font-size:19px;line-height:1.4;font-weight:600;box-shadow:0 8px 30px rgba(0,0,0,.6)';
      document.body.appendChild(d);
    }
    return d;
  }
  function show(msg, actions, ms) {
    var d = box(); clearTimeout(show.t); d.textContent = '';
    var p = document.createElement('div'); p.textContent = String(msg); d.appendChild(p);
    var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;margin-top:12px';
    (actions || [{ t: 'OK' }]).forEach(function (a) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = a.t;
      b.style.cssText = 'flex:1;min-height:48px;font-size:18px;font-weight:800;border-radius:12px;border:0;background:#a5ef91;color:#101714';
      b.onclick = function () { d.remove(); if (a.f) try { a.f(); } catch (e) { } };
      row.appendChild(b);
    });
    d.appendChild(row); d.hidden = false;
    if (ms) show.t = setTimeout(function () { d.remove(); }, ms);
  }
  window.alert = function (m) { show(m); };
  var vn = window.voiceNotice59;
  window.voiceNotice59 = function (m) { show(m); };

  if (typeof plannedEat !== 'function') return;
  var prev = plannedEat;
  window.plannedEat = plannedEat = function (slot) {
    var d = day(), k = d + '|' + slot, had = (S.meals[d] || []).some(function (m) { return m && m.planSlot === k; });
    if (had) return prev.apply(this, arguments);
    var before = (S.meals[d] || []).length, real = window.confirm, out;
    window.confirm = function () { return true; };
    try { out = prev.apply(this, arguments); } finally { window.confirm = real; }
    var list = S.meals[d] || [];
    if (list.length > before) {
      var idx = -1; list.forEach(function (m, i) { if (m && m.planSlot === k) idx = i; });
      if (idx >= 0) show(slot + ' logged.', [{ t: 'Undo', f: function () { try { removeMeal(d, idx); render(); } catch (e) { } } }, { t: 'OK' }], 8000);
    }
    return out;
  };
})();
