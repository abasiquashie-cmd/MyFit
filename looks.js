/* Rep Your World 7.38.0: picking a look. Setup asks right after Maya's welcome; after that it's at the Front Desk, under
   App and data, and in Settings. A tap changes the whole app at once, so what people see is what they get.
   The choice is saved with the profile (S.look738), so each person on a phone has their own. skins.js has the colours. */
(function () {
  'use strict';
  if (window.looks738 || !window.skins738) return;
  var K = window.skins738;
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function chosen() { return K.find(safe(function () { return S.look738; }, '')); }
  var GROUPS = ['Sports', 'Music', 'Lifestyle', 'Places and styles'], shown = null; // shown: the pull-downs people have open
  function card(p) {
    var on = chosen().id === p.id, pic = safe(function () { return themes738.photo(p.id); }, '');
    return '<button type="button" class="lk-card' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-look="' + p.id + '" onclick="looks738.pick(this.dataset.look)" style="--lb:' + p.bg + ';--lc:' + p.card + ';--la:' + p.acc + ';--lh:' + p.hyd + ';--lt:' + K.ink(p) + '">' +
      (pic ? '<span class="lk-mini lk-pic" aria-hidden="true"><img src="' + pic + '" alt="" width="340" height="170" loading="lazy" decoding="async"><i class="lk-b"></i></span>' :
        '<span class="lk-mini" aria-hidden="true"><i class="lk-t">Today</i><span class="lk-r"><i></i><i></i><i></i></span><i class="lk-b"></i></span>') +
      '<b>' + (on ? '\u2713 ' : '') + p.name + '</b><small>' + (on ? 'Selected' : p.say) + '</small></button>';
  }
  function body(sheet) { // sheet: App look, where 7.64.0 shows the scenes a look has (scenes764.js); setup leaves them for later
    var open = shown || [chosen().group || GROUPS[0]];
    var part = function (t) {
      var all = K.list.filter(function (p) { return p.group === t; });
      return '<details class="lk-group" data-lkg="' + t + '"' + (open.indexOf(t) >= 0 ? ' open' : '') + '><summary><span><b>' + t + '</b><small>' + all.map(function (p) { return p.name; }).join(', ') + '</small></span></summary><div class="lk-grid">' + all.map(card).join('') + '</div></details>';
    };
    return '<div class="lk" data-lk>' + (sheet && window.scenes764 ? scenes764.panel() : '') + '<div class="lk-grid lk-first">' + K.list.filter(function (p) { return !p.group; }).map(card).join('') + '</div>' + GROUPS.map(part).join('') + '</div>';
  }
  function pick(id) {
    var p = K.find(id); if (p.id) S.look738 = p.id; else delete S.look738;
    save(); K.apply(p.id); safe(function () { scenes764.apply(); });
    var at = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.look : null;
    document.querySelectorAll('[data-lk]').forEach(function (b) {
      shown = [].filter.call(b.querySelectorAll('details'), function (d) { return d.open; }).map(function (d) { return d.dataset.lkg; });
      b.outerHTML = body(!!b.closest('#sheet517')); shown = null;
    });
    if (at != null) safe(function () { document.querySelector('[data-look="' + at + '"]').focus({ preventScroll: true }); });
    safe(function () { var r = document.querySelector('#row738 span'); if (r) r.textContent = p.name; });
  }
  function open() {
    safe(function () { S.nudge714 = S.nudge714 || {}; S.nudge714.look = 1; save(); });
    sheet517('<h2>App look</h2><p class="m583">Every button stays where it is.</p>' + body(true) + '<button class="wide" onclick="closeSheet517();render()">Done</button>');
  }

  /* Setup: the last thing people choose (7.41.0; it used to come right after Maya's welcome). The Original look is already
     selected, so it can be skipped with one tap. It takes over the final button from the coach step. */
  var STEP = 8;
  orientationOrder.push(STEP);
  var html0 = setupHTML596;
  window.setupHTML596 = setupHTML596 = function () {
    var s = setup596(); if (s.showSkipSafety) return html0.apply(this, arguments);
    if (s.step !== STEP) {
      var h = html0.apply(this, arguments);
      return h.replace('<button onclick="setupFinish596(true)">Save and start app tour</button>', '<button onclick="orientationMove(1)">Continue</button>');
    }
    var at = orientationOrder.indexOf(STEP) + 1, of = orientationOrder.length;
    return '<section class="orientation-shell"><div class="orientation-meta"><small>Step ' + at + ' of ' + of + '</small><div class="orientation-meta"><button class="alt" onclick="setupPause596()">Stop orientation</button><button class="alt" onclick="requestSkipOrientation()">Skip orientation</button></div></div>' +
      '<progress class="orientation-progress" aria-label="Orientation progress" value="' + at + '" max="' + of + '"></progress><h2>Create your world</h2>' +
      '<div class="host-message"><span class="host-avatar" aria-hidden="true"></span><div><b>Maya \u00b7 Front desk</b><p>' + esc(orientationInstructions[STEP]) + '</p></div></div>' +
      '<button class="alt" onclick="speakSecretary(orientationInstructions[' + STEP + '])">Hear Maya</button>' + body() +
      '<div class="secretary-buttons"><button onclick="setupFinish596(true)">Save and start app tour</button><button class="alt" onclick="orientationMove(-1)">Back</button></div></section>';
  };

  /* Front Desk: a row in App and data (features.js sorts the rows by name). */
  function row() {
    if (document.getElementById('row738')) return;
    var d = document.querySelector('#app .ph524 .list524 > button[onclick*="\'Data\'"]'); if (!d) return;
    var b = document.createElement('button'); b.id = 'row738'; b.setAttribute('onclick', 'looks738.open()');
    b.innerHTML = '<div>App look<span>' + chosen().name + '</span></div>'; d.before(b);
  }
  var render0 = render;
  window.render = render = function () {
    if (!safe(function () { return storageBlocked; }, false)) K.apply(chosen().id); // another profile can have another look
    var out = render0.apply(this, arguments);
    if (tab === 'Profile') safe(row);
    return out;
  };
  window.looks738 = { open: open, pick: pick, name: function () { return chosen().name; }, chosen: function () { return !!safe(function () { return S.look738; }, ''); } };
})();
