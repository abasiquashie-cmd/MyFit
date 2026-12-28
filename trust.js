/* 7.40.0 Trust first.
   1. "I ate this" is one tap. It used to ask "Log X with the planned portions?" in a browser pop-up first, and an
      undo pop-up on the second tap. Phones and test scripts that block pop-ups logged nothing. Now it logs at once and
      shows a message with Undo.
   2. Messages that used to be browser pop-ups (alert) show inside the app instead: big, high contrast, stays until OK.
      The short notice used for setup errors (Continue with no goal chosen) stays until tapped, not 4 seconds. */
(function () {
  'use strict';
  function box() {
    var d = document.getElementById('trust740'); if (d && d.className) { d.remove(); d = null; } // a slim line gives way to a message that has to be read
    if (!d) {
      d = document.createElement('div'); d.id = 'trust740'; d.setAttribute('role', 'alert');
      d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:92px;z-index:2147483000;background:var(--k-1b2721,#1b2721);color:var(--k-eef5ef,#eef5ef);border:2px solid var(--k-a5ef91,#a5ef91);border-radius:16px;padding:16px 18px;font-size:19px;line-height:1.4;font-weight:600;box-shadow:0 8px 30px var(--s-00000099,rgba(0,0,0,.6))';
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
      b.style.cssText = 'flex:1;min-height:48px;font-size:18px;font-weight:800;border-radius:12px;border:0;background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714)';
      b.onclick = function () { d.remove(); if (a.f) try { a.f(); } catch (e) { } };
      row.appendChild(b);
    });
    d.appendChild(row); d.hidden = false;
    if (ms) show.t = setTimeout(function () { d.remove(); }, ms);
  }
  /* 7.49.0 Something that worked is one slim line with Undo, above the bars at the bottom, so it never covers the page. */
  function slim(msg, undo, ms) {
    var d = box(); clearTimeout(show.t); d.textContent = ''; d.setAttribute('role', 'status');
    var low = innerHeight; ['.wn-add', '.wk-gro', '.lq-bar', '.lf-bar', '#nav'].forEach(function (q) { var e = document.querySelector(q), r = e && getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect(); if (r && r.height && r.top > innerHeight / 2) low = Math.min(low, r.top); });
    d.className = 'slim749'; d.style.cssText = 'bottom:' + Math.round(innerHeight - low + 8) + 'px';
    var p = document.createElement('span'); p.textContent = String(msg); d.appendChild(p);
    if (undo) { var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Undo'; b.onclick = function () { d.remove(); try { undo(); } catch (e) { } }; d.appendChild(b); }
    show.t = setTimeout(function () { d.remove(); }, ms || 6000);
  }
  document.head.insertAdjacentHTML('beforeend', '<style>#trust740.slim749{position:fixed;left:12px;right:12px;z-index:2147483000;max-width:560px;margin:0 auto;display:flex;align-items:center;gap:12px;min-height:48px;padding:0 6px 0 16px;border-radius:14px;background:var(--k-eef5ef,#eef5ef);color:var(--k-101714,#101714);font:600 16px/1.3 system-ui;box-shadow:0 6px 20px var(--s-00000073,rgba(0,0,0,.45))}' +
    '#trust740.slim749 span{flex:1;padding:8px 0}#trust740.slim749 button{min-height:44px;padding:0 14px;border:0;border-radius:10px;background:none;color:inherit;font:800 16px system-ui;text-decoration:underline;text-underline-offset:3px}</style>');
  window.trust740 = { show: show, slim: slim };
  window.alert = function (m) { show(m); };
  var vn = window.voiceNotice59;
  window.voiceNotice59 = function (m) { show(m); };

  var prev = typeof plannedEat === 'function' ? plannedEat : null;
  if (prev) window.plannedEat = plannedEat = function (slot) {
    var d = day(), k = d + '|' + slot, had = (S.meals[d] || []).some(function (m) { return m && m.planSlot === k; });
    if (had) return prev.apply(this, arguments);
    var before = (S.meals[d] || []).length, real = window.confirm, out;
    window.confirm = function () { return true; };
    try { out = prev.apply(this, arguments); } finally { window.confirm = real; }
    var list = S.meals[d] || [];
    if (list.length > before) {
      var idx = -1; list.forEach(function (m, i) { if (m && m.planSlot === k) idx = i; });
      if (idx >= 0) slim(slot + ' logged', function () { try { removeMeal(d, idx); render(); } catch (e) { } });
    }
    return out;
  };

  /* 7.40.1 "I'm hungry": the redesigned Food page hides the old suggestion card, so nothing showed. Now a sheet lists
     three ideas for the current meal window (any hour); each goes to the usual review page to log. */
  if (typeof nutritionAsk === 'function' && typeof sheet517 === 'function') {
    var ask = nutritionAsk, from = 0;
    var esc2 = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var ideas = function () {
      var o = smartOptions || [], rows = o.slice(from, from + 3);
      if (!rows.length) { from = 0; rows = o.slice(0, 3); }
      var h = '<h2>I\u2019m hungry</h2><p style="font-size:18px">Ideas for ' + esc2(smartType || 'now') + ' that fit your day. Tap I ate this to review and log it, or Recipe to see how it\u2019s made.</p>';
      rows.forEach(function (x, k) {
        var u = ''; try { u = window.visualMealPhoto ? window.visualMealPhoto(x.r[1], x.r[0] || '') : ''; } catch (e) { }
        h += '<div style="display:flex;gap:12px;align-items:center;margin:12px 0;padding:10px;border:2px solid var(--k-a5ef91,#a5ef91);border-radius:16px">' +
          (u ? '<img src="' + esc2(u) + '" alt="" width="84" height="84" loading="lazy" style="width:84px;height:84px;object-fit:cover;border-radius:12px;flex:none">' : '') +
          '<div style="flex:1;min-width:0"><b style="font-size:19px">' + esc2(x.r[1]) + '</b><br><small style="font-size:16px">' + Math.round(x.v[0]) + ' kcal \u00b7 ' + Math.round(x.v[1]) + ' g protein</small>' +
          '<div style="display:flex;gap:8px;margin-top:8px"><button style="flex:1;min-height:48px;font-size:17px" onclick="hungry740.pick(' + (from + k) + ')">I ate this</button>' +
          '<button class="alt" style="flex:1;min-height:48px;font-size:17px" onclick="hungry740.recipe(' + x.i + ')">Recipe</button></div></div></div>';
      });
      return h + '<button class="alt wide" style="font-size:18px;min-height:52px" onclick="hungry740.more()">Show other ideas</button>';
    };
    window.hungry740 = {
      pick: function (i) { smartIndex = i; try { closeSheet517(); } catch (e) { } smartLog(); },
      recipe: function (i) { try { closeSheet517(); } catch (e) { } try { redesign596.recipe(i); } catch (e) { } },
      more: function () { from += 3; if (from >= smartOptions.length) from = 0; sheet517(ideas()); }
    };
    window.nutritionAsk = nutritionAsk = function () {
      from = 0; var r = ask.apply(this, arguments);
      try { if (smartOptions && smartOptions.length && smartDate === day()) sheet517(ideas()); } catch (e) { }
      return r;
    };
  }
})();
