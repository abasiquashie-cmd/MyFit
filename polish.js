/* MyFit 5.88.1 polish layer: removes duplicate prompts/controls found in the Dec 13 design review.
   Every feature stays reachable; this only hides repeats, regroups, and renames. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  if (!app) return;
  var busy = false, queued = false;

  function txt(e) { return ((e && e.innerText) || '').replace(/\s+/g, ' ').trim(); }
  function isHome() { return !!app.querySelector(':scope > .dash, :scope > .lu-dash'); }

  /* 1. One setup prompt. Big card on Dashboard only, a one-line bar elsewhere. */
  function setup() {
    var note = app.querySelector(':scope > .fresh67-note');
    if (note) note.classList.toggle('pl-mini', !isHome());
    document.body.classList.toggle('pl-setup-note', !!note);
    var fold = app.querySelector(':scope > details.visual-disclosure > summary');
    if (fold && /^Set up MyFit$/.test(txt(fold))) fold.textContent = 'How do you want to use MyFit?';
  }

  /* 2. "About this tab" becomes a small ? button in the header. */
  function help() {
    var head = document.querySelector('header');
    if (!head) return;
    var tip = app.querySelector(':scope > details.tip538');
    var btn = document.getElementById('plHelp');
    if (!tip) { if (btn) btn.hidden = true; return; }
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'plHelp'; btn.type = 'button'; btn.textContent = '?';
      btn.setAttribute('aria-label', 'About this tab');
      btn.addEventListener('click', function () {
        var t = app.querySelector(':scope > details.tip538');
        if (!t) return;
        t.open = !t.open;
        if (t.open) t.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
      var chip = head.querySelector('#activeProfileButton');
      if (chip) chip.parentNode.insertBefore(btn, chip); else head.appendChild(btn);
    }
    btn.hidden = false;
    tip.classList.add('pl-tip');
  }

  /* 3. Coach tab: voice and recap folded, check-in gap removed, clearer names. */
  function coach() {
    var sum = [].slice.call(app.querySelectorAll('details.d538[data-k538="seven"] > summary'))[0];
    if (sum && !sum.dataset.pl) {
      sum.dataset.pl = 1;
      var b = sum.querySelector('b'), s = sum.querySelector('small');
      if (b) b.textContent = 'Accountability notes';
      if (s) s.textContent = 'What your coach is tracking and why it nudged you';
    }
    var h2 = [].slice.call(app.querySelectorAll('h2')).filter(function (h) { return /^MyFit Coach$/.test(txt(h)); })[0];
    if (!h2) return;
    h2.textContent = 'Daily check-in';
    var box = h2.nextElementSibling;
    if (!box || box.querySelector(':scope > details.pl-voice')) return;
    var h3 = [].slice.call(box.children).filter(function (c) { return c.tagName === 'H3' && /Hear your coach/.test(txt(c)); })[0];
    if (!h3) return;
    var d = document.createElement('details'); d.className = 'pl-voice';
    var sm = document.createElement('summary'); sm.textContent = 'Coach voice and Sunday recap';
    d.appendChild(sm);
    var n = h3;
    while (n) { var nx = n.nextSibling; d.appendChild(n); n = nx; }
    box.appendChild(d);
  }

  /* 4. Profile: report on Progress pane only; help, legal and version on App pane only. */
  function profile() {
    var ph = app.querySelector(':scope > .ph524');
    if (!ph) return;
    var on = ph.querySelector('.lu-seg button.on');
    var cur = on && on.dataset.pane;
    var report = ph.querySelector(':scope > .entry560');
    if (report) report.dataset.luPane = 'progress';
    var seenHelp = false;
    [].slice.call(ph.children).forEach(function (c) {
      if (c.classList.contains('gh538') && /HELP/i.test(txt(c))) { seenHelp = true; c.dataset.luPane = 'app'; }
      else if (seenHelp && (c.classList.contains('list524') || c.classList.contains('upd524'))) c.dataset.luPane = 'app';
    });
    if (cur) [].slice.call(ph.querySelectorAll('[data-lu-pane]')).forEach(function (e) {
      e.classList.toggle('lu-off', e.dataset.luPane !== cur);
    });
    var pr = ph.querySelector('.visual-profile-progress button > div');
    if (pr && !pr.dataset.pl) {
      pr.dataset.pl = 1;
      var sp = pr.querySelector('span');
      pr.firstChild.nodeValue = 'Progress details';
      if (sp) sp.textContent = 'Weight history, photos, strength, measurements';
    }
  }

  /* 5. Dashboard: the daily check-in moves into "More". */
  function dash() {
    var d = app.querySelector(':scope > .dash, :scope > .lu-dash');
    if (!d) return;
    var more = d.querySelector(':scope > details.more522');
    var chk = [].slice.call(d.children).filter(function (c) {
      return c.matches && c.matches('details.d538') && /How are you today/.test(txt(c));
    })[0];
    if (more && chk) more.appendChild(chk);
  }

  /* 6. Food: drop the repeated coach strip (Coach tab, Profile and Settings still change coach). */
  function food() {
    [].slice.call(app.querySelectorAll(':scope > div')).forEach(function (d) {
      var b = d.querySelector(':scope > button[onclick*="openCoachAppearance"]');
      if (b && /Your coach/.test(txt(d)) && !d.dataset.pl) { d.dataset.pl = 1; d.hidden = true; }
    });
  }

  /* 7. Names that match across tabs; Settings sheet labels that match where things really live. */
  function names() {
    var nav = document.getElementById('nav');
    if (nav) [].slice.call(nav.querySelectorAll('button')).forEach(function (b) {
      var t = b.lastChild;
      if (t && t.nodeType === 3 && /Dashboard/.test(t.nodeValue)) t.nodeValue = 'Today';
    });
    [].slice.call(app.querySelectorAll('details.visual-disclosure > summary')).forEach(function (s) {
      if (/^Diet & meal preferences$/.test(txt(s))) s.textContent = 'Diet & eating style';
    });
    [].slice.call(document.querySelectorAll('button, summary')).forEach(function (b) {
      var bold = b.querySelector('b,div,strong'), t = bold ? txt(bold) : '';
      if (/^Food settings/.test(txt(b)) && /allergies/.test(txt(b))) {
        var sp = b.querySelector('span,small'); if (sp) sp.textContent = 'Default photo scan, nutrition goals';
      }
      if (/^Planner settings/.test(txt(b)) && /Budget, store, week and theme/.test(txt(b))) {
        var sp2 = b.querySelector('span,small'); if (sp2) sp2.textContent = 'Allergies, budget, store, week and theme';
      }
    });
  }

  function run() {
    queued = false; if (busy) return; busy = true; obs.disconnect();
    try { setup(); help(); coach(); profile(); dash(); food(); names(); } catch (e) { console.warn('polish', e); }
    finally { busy = false; watch(); }
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(run); } }
  var obs = new MutationObserver(schedule);
  function watch() { obs.observe(document.body, { childList: true, subtree: true }); }
  watch(); run();

  /* 8. The floating coach bubble fades while scrolling so it never hides text. */
  var st;
  window.addEventListener('scroll', function () {
    document.body.classList.add('pl-scrolling');
    clearTimeout(st); st = setTimeout(function () { document.body.classList.remove('pl-scrolling'); }, 700);
  }, { passive: true });

  /* 9. Eggs show as whole eggs next to the grams (a large egg is about 50 g). */
  if (typeof recipeMeasure === 'function') {
    var eggBase = recipeMeasure;
    recipeMeasure = function (name, grams, mode) {
      var out = eggBase.apply(this, arguments);
      try {
        var g = +grams;
        if (/^(large |medium |extra large )?(fried |scrambled |poached |boiled |hard[- ]boiled |soft[- ]boiled )?eggs?$/i.test(String(name).trim()) && g > 0) {
          var n = Math.max(1, Math.round(g / 50)), t = n + (n === 1 ? ' egg' : ' eggs');
          return mode === 'kitchen' ? t : out + '\n' + t;
        }
      } catch (e) { /* keep the grams */ }
      return out;
    };
  }
})();
