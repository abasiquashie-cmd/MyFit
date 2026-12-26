/* MyFit 6.8.4 - A lighter setup. (6.9.3: health and allergy questions ask yes/no first; times on one row;
   cuisines as chips; coaches in a swipe row; coaching levels show only the chosen one's detail.)
   The beginner walk-throughs found setup long and wordy (up to 390 words and 78 fields on one step).
   Nothing is removed; the optional parts fold away and Maya's longer notes sit behind "More from Maya".
   - Maya's message: her first sentence shows; the rest opens with "More from Maya". Hear Maya still
     plays the whole message.
   - One "Finish later" button instead of "Stop orientation" and "Skip orientation". It opens the
     existing safety note, which now offers: save my answers and finish later, skip setup, or go back.
   - Profile step: work week, weekly activities and body measurements fold into one optional section.
   - My Gym step: the equipment list and the movement limits fold, with a count of what's ticked.
     The equipment opens on its own while nothing is ticked; limits open when any are ticked.
     The health check stays open.
   - Food step: Breakfast, Lunch, Dinner and Snacks choices fold into one optional section. */
(function () {
  'use strict';
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var open = {}; // which folds the person opened, kept across redraws
  function active() { return safe(function () { var s = setup596(); return !s.completed && !s.paused; }, false); }

  function fold(id, title, els, startOpen, hint) {
    els = els.filter(Boolean);
    if (!els.length || els[0].closest('.sl684')) return null;
    var d = document.createElement('details');
    d.className = 'sl684'; d.dataset.sl = id;
    d.open = id in open ? open[id] : !!startOpen;
    d.addEventListener('toggle', function () { open[id] = d.open; });
    var sm = document.createElement('summary'); sm.innerHTML = title; d.appendChild(sm);
    if (hint) { var p = document.createElement('p'); p.className = 'sl684-hint'; p.textContent = hint; d.appendChild(p); }
    els[0].parentNode.insertBefore(d, els[0]);
    els.forEach(function (e) { d.appendChild(e); });
    return d;
  }
  function between(shell, from, to) {
    var out = [], on = false;
    [].slice.call(shell.children).forEach(function (c) {
      if (c === from) on = true;
      if (c === to) on = false;
      if (on) out.push(c);
    });
    return out;
  }
  function find(shell, sel, re) { return [].slice.call(shell.querySelectorAll(':scope > ' + sel)).filter(function (e) { return re.test(e.textContent); })[0] || null; }
  function ticked(els) { var n = 0; els.forEach(function (e) { n += e.querySelectorAll('input[type=checkbox]:checked').length; }); return n; }

  function maya(shell) {
    var p = shell.querySelector(':scope > .host-message p');
    if (!p || p.dataset.sl684) return;
    var t = p.textContent.trim(), m = t.match(/^.+?[.!?](\s|$)/);
    if (!m || m[0].length >= t.length - 20) return; // short already
    p.dataset.sl684 = '1';
    var rest = t.slice(m[0].length).trim();
    p.textContent = m[0].trim();
    var d = document.createElement('details'); d.className = 'sl684 sl684-maya';
    var id = 'maya' + safe(function () { return setup596().step; }, '');
    d.open = id in open ? !!open[id] : !!(window.mayaSilentLine732 && mayaSilentLine732(t)); // 7.32.0 open while a line has no recording, so its words are not missed
    d.addEventListener('toggle', function () { open[id] = d.open; });
    d.innerHTML = '<summary>More from Maya</summary>';
    var q = document.createElement('p'); q.textContent = rest; d.appendChild(q);
    p.parentNode.appendChild(d);
  }

  function exits(root) {
    root.querySelectorAll('button[onclick^="setupPause596"], button[onclick^="requestSkipOrientation"]').forEach(function (b) {
      if (b.closest('.sl684-keep')) return;
      if (/setupPause596/.test(b.getAttribute('onclick'))) { b.remove(); return; }
      b.textContent = 'Finish later';
    });
  }

  function steps(shell) {
    var step = safe(function () { return setup596().step; }, -1);
    if (step === 3) { // profile
      var wk = find(shell, 'h3', /Work and activity/), last = [].slice.call(shell.querySelectorAll(':scope > label')).filter(function (l) { return /Arm \(in/.test(l.textContent); })[0];
      if (wk && last) {
        var els = between(shell, wk, last.nextElementSibling);
        fold('profileExtras', 'Optional: your work week and body measurements', els, false, 'Helps your coach plan around busy days and track progress the scale misses. You can add these later at the Front Desk.');
      }
    }
    if (step === 5) { // My Gym
      var eqP = find(shell, 'p', /Check only the equipment/), grid = eqP && eqP.nextElementSibling;
      if (eqP && grid && grid.classList.contains('grid')) {
        var n = ticked([grid]), loc = safe(function () { return setup596().draft.equipment; }, '');
        fold('equipment', 'Equipment <span class="sl684-n">' + (n ? n + ' ticked' : 'none ticked yet') + '</span>', [eqP, grid], !n && loc !== 'none');
      }
      var lim = find(shell, 'h3', /Movement limits/), dur = find(shell, 'label', /Session duration/);
      if (dur) safe(function () { shortday728.note(dur); });
      if (lim && dur) {
        var le = between(shell, lim, dur).slice(1), k = ticked(le);
        lim.remove();
        fold('limits', 'Movement limits <span class="sl684-n">' + (k ? k + ' ticked' : 'optional') + '</span>', le, k > 0);
      }
    }
    if (step === 5) { // 6.9.3 wake, bed and training time on one row, with short labels
      var times = [].slice.call(shell.querySelectorAll(':scope > label')).filter(function (l) { var i = l.querySelector('input[type=time]'); return !!i; });
      if (times.length === 3 && !shell.querySelector('.sl693-times')) {
        var row = document.createElement('div'); row.className = 'sl693-times';
        times[0].parentNode.insertBefore(row, times[0]);
        var short = ['Wake up', 'Bedtime', 'Training'];
        times.forEach(function (l, i) {
          var tn = [].slice.call(l.childNodes).filter(function (n) { return n.nodeType === 3 && n.textContent.trim(); })[0];
          if (tn) { l.setAttribute('aria-label', tn.textContent.trim()); tn.textContent = short[i]; }
          row.appendChild(l);
        });
        var cap = document.createElement('small'); cap.className = 'sl693-cap'; cap.textContent = 'Meals are planned around these times.'; row.appendChild(cap);
      }
    }
    if (step === 0) { // 6.9.3 the chosen coach is in view in the swipe row
      var ro = shell.querySelector('.roster5171'), on = ro && ro.querySelector('[aria-pressed="true"]');
      if (ro && on && !ro.dataset.sl693) { ro.dataset.sl693 = '1'; ro.scrollLeft = Math.max(0, on.offsetLeft - ro.offsetLeft - 8); }
    }
    if (step === 4) { // 6.9.3 allergies: one question first
      var al = shell.querySelector('.allergy516');
      if (al && !al.querySelector('.sl693-yn')) {
        var na = ticked([al]), st = open.allergy || '';
        var yn = document.createElement('div'); yn.className = 'sl693-yn';
        yn.innerHTML = '<span>Any food allergies?</span><button type="button" data-v="no">No</button><button type="button" data-v="yes">Yes</button>';
        var paint = function () {
          var v = ticked([al]) ? 'yes' : (open.allergy || '');
          al.classList.toggle('sl693-gate', v !== 'yes');
          yn.querySelectorAll('button').forEach(function (b) { var on = b.dataset.v === v; b.className = on ? 'on' : 'alt'; b.setAttribute('aria-pressed', on); });
        };
        yn.addEventListener('click', function (ev) {
          var b = ev.target.closest('button'); if (!b) return;
          if (b.dataset.v === 'no' && ticked([al])) return; // untick first
          open.allergy = b.dataset.v; paint();
        });
        var lg = al.querySelector('legend');
        al.insertBefore(yn, lg ? lg.nextSibling : al.firstChild);
        paint();
      }
    }
    if (step === 4) { // food
      var mp = shell.querySelector(':scope > .meal-pref');
      if (mp) {
        var slots = [].slice.call(mp.querySelectorAll(':scope > details')).filter(function (d) { return /^(Breakfast|Lunch|Dinner|Snacks)/.test(d.querySelector('summary') && d.querySelector('summary').textContent.trim()); });
        fold('slots', 'Optional: choices for each meal', slots, false);
        var sm = mp.querySelector(':scope > small');
        if (sm && !sm.dataset.sl684) { sm.dataset.sl684 = '1'; sm.textContent = 'Choose as many as you like. Diet and allergy filters always come first.'; }
      }
    }
  }

  function apply() {
    var app = document.getElementById('app'); if (!app) return;
    // Setup paused: Home already offers "Finish setup", so "Resume orientation" is a second button for the same thing.
    if (safe(function () { var x = setup596(); return x.paused && !x.completed; }, false)) {
      var bs = [].slice.call(app.querySelectorAll('button')), fin = bs.some(function (b) { return /^Finish setup$/.test(b.textContent.trim()); });
      if (fin) bs.forEach(function (b) { if (/^Resume orientation$/.test(b.textContent.trim())) b.remove(); });
    }
    if (!active()) return;
    exits(app);
    var shell = app.querySelector('.orientation-shell');
    if (!shell) return;
    maya(shell);
    steps(shell);
  }

  /* The safety note behind "Finish later": saving the answers is the first choice. */
  if (typeof skipOrientationPanel === 'function') {
    var panel0 = skipOrientationPanel;
    skipOrientationPanel = function () {
      var h = panel0.apply(this, arguments);
      return h.replace('<h2>Before you skip</h2>', '<h2>Finish setup later?</h2>')
        .replace('<button class="wide" onclick="skipOrientation()">I understand · skip orientation</button>',
          '<span class="sl684-keep"><button class="wide" onclick="setup596().showSkipSafety=false;setupPause596()">Save my answers and finish later</button>' +
          '<button class="alt" onclick="skipOrientation()">I understand · skip setup</button></span>')
        .replace('Back to orientation', 'Back to setup');
    };
  }

  if (typeof render === 'function') {
    var render0 = render;
    render = function () { var x = render0.apply(this, arguments); safe(apply); setTimeout(function () { safe(apply); }, 0); return x; };
  }
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '#app details.sl684{margin:12px 0;border:1px solid var(--k-ffffff1a,rgba(255,255,255,.1));border-radius:14px;padding:4px 14px}' +
    '#app details.sl684>summary{cursor:pointer;padding:10px 0;font-weight:700;color:var(--rd-accent,var(--k-a5ef91,#a5ef91))}' +
    '#app details.sl684 .sl684-n{font-weight:400;color:var(--rd-muted,var(--k-9fb3a4,#9fb3a4));margin-left:6px}' +
    '#app details.sl684 .sl684-hint{margin:0 0 8px;color:var(--rd-muted,var(--k-9fb3a4,#9fb3a4));font-size:14px}' +
    '#app details.sl684-maya{border:0;padding:0;margin:4px 0 0}#app details.sl684-maya>summary{padding:4px 0;font-size:14px}' +
    '#app .sl684-keep{display:contents}' +
    /* 6.9.3 shorter setup */
    '#app .sl693-times{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}#app .sl693-times label{margin:0;font-size:14px}#app .sl693-times input{width:100%;min-width:0;padding-left:6px;padding-right:4px}' +
    '#app .sl693-cap{grid-column:1/-1;color:var(--rd-muted,var(--k-9fb3a4,#9fb3a4));font-size:13px}' +
    '#app .sl693-yn{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:4px 0 8px}#app .sl693-yn span{flex:1 1 100%;font-weight:600}#app .sl693-yn button{flex:1;margin:0}' +
    '#app .allergy516.sl693-gate>label,#app .allergy516.sl693-gate>small{display:none!important}' +
    '#app .orientation-shell .meal-pref>details>div{display:flex;flex-wrap:wrap;gap:6px;padding:6px 0 10px}' +
    '#app .orientation-shell .meal-pref>details>div>label{display:inline-flex;align-items:center;gap:6px;margin:0;padding:6px 10px;border:1px solid var(--k-ffffff24,rgba(255,255,255,.14));border-radius:999px;font-size:14px;width:auto}' +
    '#app .orientation-shell .meal-pref>details>div>label input{width:auto;margin:0}' +
    '#app .orientation-shell .meal-pref>details>div>label:has(input:checked){border-color:var(--rd-accent,var(--k-a5ef91,#a5ef91));background:var(--k-a5ef911f,rgba(165,239,145,.12))}' +
    '#app .orientation-shell .roster5171{display:flex!important;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px}#app .orientation-shell .roster5171>*{flex:0 0 44%;min-width:0;margin:0}' +
    '#app .orientation-shell .roster5171>*{scroll-snap-align:start}' +
    '#app .orientation-shell .roster5171 img{aspect-ratio:1/1;height:auto}' +
    '#app .orientation-shell .cl630-opt:not(.on) small{display:none}' +
    '</style>');
  safe(apply);
})();
