/* 7.2.0 One Settings page.
   Every setting in the app, in one list, opened from a gear in the top bar (and the Settings row on Profile).
   Each row still opens the screen where that setting lives; quick on/off switches and the photo-scan choice
   change right here. A search box filters the list. tab = 'Settings' draws the page; Back returns to the tab
   you came from. */
(function () {
  'use strict';
  function safe(f, d) { try { return f(); } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function has(name) { return safe(function () { return typeof window[name] === 'function' || (window[name] && typeof window[name] === 'object'); }, false); }
  var from = 'Profile', query = '';

  /* go to a tab, then run something once it has drawn */
  function goThen(t, fn) {
    safe(function () { closeSheet517(); });
    safe(function () { if (typeof openMainTab === 'function') openMainTab(t); else { tab = t; render(); } });
    setTimeout(function () { safe(fn); window.scrollTo(0, 0); }, 60);
  }
  function openMore(t, key) {
    goThen(t, function () {
      var d = document.querySelector('#app [data-rd="' + key + '"]');
      if (d) { var up = d.closest('.rd-more'); if (up) up.open = true; if ('open' in d) d.open = true; var s = d.querySelector('summary'); d.scrollIntoView({ block: 'start' }); if (s && !d.open) s.click(); }
    });
  }

  /* on/off values */
  function warmOn() { return safe(function () { return window.fuller539 ? !(S.fuller539 && S.fuller539.off) : null; }, null); }
  function musicOn() { return safe(function () { return !!music591.pref().on; }, null); }
  function scanMode() { return safe(function () { return readProfilePreference('myfit-scan-mode') || 'smart'; }, 'smart'); }

  /* the list: [group, [title, subtitle, action or {toggle}]] */
  function groups() {
    var g = [];
    g.push(['You and your goals', [
      ['Coaching level', 'Full coach, Partial or On my own', 'self543.sheet()', 'self543'],
      ['Training experience', 'Sets how hard your coach\u2019s workouts are', 'intensity550.sheet()', 'intensity550'],
      ['Goals & targets', 'Goal, calories, protein, water and nutrition goals', "settings711.go('Profile',function(){profileSection598('Goals')})"],
      ['Body focus', 'The areas you want to build, tone or slim', 'bodyFocus700.open()', 'bodyFocus700'],
      ['My day', 'Wake-up, bedtime, meal times and shifts', 'myday5924.open()', 'myday5924'],
      ['My activity', 'Job and weekly activities', "settings711.go('Profile',function(){openActivity5324()})"],
      ['Health check', 'Health questions, pregnancy and medicine', 'health680.open()', 'health680']
    ]]);
    g.push(['Coach', [
      ['Change coach or look', 'Pick your coach and how they look', 'openCoachAppearance()'],
      ['Coaching style', 'Intensity, accountability and detail', 'tidy538.coachStyle()', 'tidy538'],
      ['Coach language', window.coachTongue761 ? coachTongue761.label() : '', 'coachTongue761.sheet()', 'coachTongue761'],
      ['Coach reminders', 'Morning, meal and workout nudges, quiet hours', 'pushSheet527()'],
      ['Coach voice and Sunday recap', 'Hear your coach and the weekly recap', "settings711.more('Coach','voice')"]
    ]]);
    g.push(['Food and planner', [
      ['Diet', 'Balanced, high protein, keto, vegan and more', 'dietSheet526()'],
      ['Eating style', 'Everyday, meal prep or explorer', 'eatSheet522()'],
      ['Allergies, budget and store', 'Foods to avoid, weekly budget, price region, theme', "settings711.go('Planner',function(){plannerTab='Settings517';render()})"],
      ['My kitchen', 'What you have in your fridge, freezer and cupboard', 'kitchen583.open()', 'kitchen583'],
      { scan: true }
    ]]);
    var w = warmOn(), m = musicOn();
    g.push(['Workout', [
      ['Workout schedule', 'Training days and time', "settings711.go('Workout',function(){openWorkoutSchedule()})"],
      ['Plan my own workouts', 'Design your month of workouts', 'monthplan650.open()', 'monthplan650'],
      ['Goals and weekly mix', 'Strength, cardio and stretch balance', "settings711.go('Workout',function(){c537.plan()})", 'c537'],
      ['My Gym', 'Equipment and movement limits', "settings711.go('Profile',function(){profileSection598('Gym')})"],
      w === null ? null : ['Warm-up and stretch', w ? 'Starts with every workout' : 'Off: start them yourself', { toggle: 'warm', on: w }],
      m === null ? null : ['Music button', 'Open your music app from your workout', { toggle: 'music', on: m }]
    ]]);
    g.push(['Connect', [
      ['My trainer', 'Connect with an invite code from your trainer or gym', "settings711.go('Profile',function(){pro1Code()})", 'pro1Code'],
      ['Steps from your phone', 'Apple Health shortcut or a link', 'steps5950.sheet()', 'steps5950'],
      ['Coach and trainer icons', 'Put the floating icons back', 'pro1Reset()', 'pro1Reset']
    ]]);
    g.push(['App and data', [
      ['App look', 'Photo, colours and lettering: ' + safe(function () { return looks738.name(); }, ''), 'looks738.open()', 'looks738'],
      ['Data & backup', 'Save or restore your data', "settings711.go('Profile',function(){profileSection598('Data')})"],
      ['Switch or add profile', 'Each person gets their own plan and records', "settings711.go('Profile',function(){profileSection598('Profiles')})"],
      ['Help & tours', 'Guides and the welcome tour', "settings711.go('Profile',function(){profileSection598('Help')})"],
      ['About and legal', 'Terms, privacy and credits', 'legalMenu1()', 'legalMenu1'],
      ['Safety guide', 'Training and nutrition safety', 'safetyGuide534()', 'safetyGuide534'],
      ['Check for updates', 'Version ' + safe(function () { return (document.querySelector('header small').textContent.match(/[\d.]+$/) || [''])[0]; }, ''), 'checkUpdate()', 'checkUpdate']
    ]]);
    return g.map(function (x) { return [x[0], x[1].filter(function (r) { return r && (r.scan || !r[3] || has(r[3])); })]; });
  }

  function rowHtml(r) {
    if (r.scan) {
      var cur = scanMode();
      return '<div class="st711-row st711-static" data-q="photo scan meal ai snap"><div><b>Meal photo scan</b><span>Smart picks for you; Quick is faster; Deep takes longer for mixed plates</span></div>' +
        '<select aria-label="Meal photo scan" onchange="settings711.scan(this.value)">' + ['smart', 'quick', 'deep'].map(function (v) {
          return '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + v.charAt(0).toUpperCase() + v.slice(1) + '</option>';
        }).join('') + '</select></div>';
    }
    var q = (r[0] + ' ' + r[1]).toLowerCase();
    if (r[2] && r[2].toggle) {
      return '<button type="button" class="st711-row" role="switch" aria-checked="' + r[2].on + '" data-q="' + E(q) + '" onclick="settings711.toggle(\'' + r[2].toggle + '\')"><div><b>' + E(r[0]) + '</b><span>' + E(r[1]) + '</span></div><i class="st711-sw' + (r[2].on ? ' on' : '') + '" aria-hidden="true"></i></button>';
    }
    return '<button type="button" class="st711-row" data-q="' + E(q) + '" onclick="' + E(r[2]) + '"><div><b>' + E(r[0]) + '</b><span>' + E(r[1]) + '</span></div><i class="st711-go" aria-hidden="true">\u203a</i></button>';
  }
  function page() {
    return '<div class="rd st711">' +
      '<div class="st711-top"><button type="button" class="st711-back" onclick="settings711.back()" aria-label="Back">\u2039 Back</button></div>' +
      '<div class="rd-head"><h1>Settings</h1></div>' +
      '<input type="search" class="st711-q" placeholder="Search settings" aria-label="Search settings" value="' + E(query) + '" oninput="settings711.find(this.value)">' +
      groups().map(function (g) {
        if (!g[1].length) return '';
        return '<div class="st711-g"><div class="st711-h" role="heading" aria-level="2">' + E(g[0]) + '</div><div class="st711-list">' + g[1].map(rowHtml).join('') + '</div></div>';
      }).join('') +
      '<p class="st711-none" hidden>No settings match that. Try a word like \u201cdiet\u201d or \u201creminders\u201d.</p>' +
      '</div>';
  }
  function filter() {
    var q = query.trim().toLowerCase(), any = false;
    document.querySelectorAll('#app .st711-g').forEach(function (g) {
      var n = 0;
      g.querySelectorAll('.st711-row').forEach(function (r) { var ok = !q || (r.getAttribute('data-q') || '').indexOf(q) >= 0; r.hidden = !ok; if (ok) n++; });
      g.hidden = !n; if (n) any = true;
    });
    var none = document.querySelector('#app .st711-none'); if (none) none.hidden = any;
  }
  function draw() {
    var app = document.getElementById('app'); if (!app) return;
    app.innerHTML = page(); filter();
  }

  /* the gear in the top bar */
  function gear() {
    var h = document.querySelector('header'); if (!h) return;
    var b = document.getElementById('set711');
    if (!b) {
      b = document.createElement('button'); b.id = 'set711'; b.type = 'button'; b.setAttribute('aria-label', 'Settings');
      b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.6 7.6 0 0 0 0-2l2-1.6a.5.5 0 0 0 .1-.6l-1.9-3.3a.5.5 0 0 0-.6-.2l-2.4 1a7.3 7.3 0 0 0-1.7-1l-.4-2.6a.5.5 0 0 0-.5-.4h-3.8a.5.5 0 0 0-.5.4l-.4 2.6a7.3 7.3 0 0 0-1.7 1l-2.4-1a.5.5 0 0 0-.6.2L2.5 8.8a.5.5 0 0 0 .1.6l2 1.6a7.6 7.6 0 0 0 0 2l-2 1.6a.5.5 0 0 0-.1.6l1.9 3.3c.1.2.4.3.6.2l2.4-1c.5.4 1.1.7 1.7 1l.4 2.6c0 .2.2.4.5.4h3.8c.3 0 .5-.2.5-.4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.4 1c.2.1.5 0 .6-.2l1.9-3.3a.5.5 0 0 0-.1-.6zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>';
      b.onclick = function () { settings711.open(); };
      // left of the coach's button, which goes in before the profile button, whichever of the two comes first (design590.js)
      var ask = document.getElementById('ask517'), chip = document.getElementById('activeProfileButton');
      h.insertBefore(b, ask && ask.parentNode === h ? ask : chip && chip.parentNode === h ? chip : null);
    }
    b.classList.toggle('on', tab === 'Settings');
    b.setAttribute('aria-current', tab === 'Settings' ? 'page' : 'false');
  }

  var render0 = render;
  window.render = render = function () {
    var out = render0.apply(this, arguments);
    try { if (tab === 'Settings') draw(); } catch (e) { console.warn('settings711', e); }
    document.body.classList.toggle('st711-on', tab === 'Settings');
    safe(gear);
    return out;
  };

  window.settings711 = {
    open: function () {
      safe(function () { closeSheet517(); });
      if (tab !== 'Settings') from = tab || 'Profile';
      query = ''; tab = 'Settings'; render(); window.scrollTo(0, 0);
    },
    back: function () { query = ''; tab = from && from !== 'Settings' ? from : 'Profile'; render(); window.scrollTo(0, 0); },
    go: goThen, more: openMore,
    find: function (v) { query = String(v || ''); filter(); },
    scan: function (v) { safe(function () { writeProfilePreference('myfit-scan-mode', v); }); },
    toggle: function (k) {
      if (k === 'warm') safe(function () { fuller539.toggle(); });
      if (k === 'music') safe(function () { S.music591 = Object.assign({}, music591.pref(), { on: !music591.pref().on }); save(); });
      var y = window.scrollY; render(); window.scrollTo(0, y);
    },
    groups: groups
  };
  /* the older settings sheet and the Profile row now open this page */
  safe(function () { if (window.tidy538) tidy538.settings = function () { settings711.open(); }; });

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '#set711{background:transparent;border:0;color:var(--k-c9dccb,#c9dccb);width:44px;height:44px;padding:0;margin:0 4px 0 auto;display:flex;align-items:center;justify-content:center;border-radius:50%;flex:0 0 auto}' +
    '#set711.on{color:var(--k-a5ef91,#a5ef91);background:var(--k-a5ef911f,rgba(165,239,145,.12))}' +
    '.st711-top{margin:4px 0 0}.st711-back{background:transparent!important;border:0!important;color:var(--k-a5ef91,#a5ef91)!important;padding:8px 0!important;width:auto!important;font-weight:600}' +
    '.st711 .rd-head{margin:0 0 10px}' +
    '.st711-q{width:100%;box-sizing:border-box;margin:0 0 14px;padding:12px 14px;border-radius:12px;border:1px solid var(--k-35503c,#35503c);background:var(--k-14231a,#14231a);color:var(--k-e8f3e9,#e8f3e9);font-size:1rem}' +
    '.st711-g{margin:0 0 18px}.st711-g[hidden]{display:none}.st711-h{font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:var(--k-9fb3a4,#9fb3a4);margin:0 0 8px}' +
    '.st711-list{border-radius:16px;overflow:hidden;background:var(--k-17261c,#17261c);border:1px solid var(--k-26392b,#26392b);padding:0!important;box-shadow:none}.st711-list>*{box-shadow:none!important}' +
    '.st711-row{display:flex!important;align-items:center;gap:12px;width:100%!important;margin:0!important;padding:14px 16px!important;background:transparent!important;border:0!important;border-bottom:1px solid var(--k-26392b,#26392b)!important;border-radius:0!important;text-align:left;color:var(--k-e8f3e9,#e8f3e9)!important;min-height:56px;box-sizing:border-box}' +
    '.st711-list>.st711-row:last-child{border-bottom:0!important}.st711-row[hidden]{display:none!important}' +
    '.st711-row>div{flex:1;min-width:0}.st711-row b{display:block;font-weight:600}.st711-row span{display:block;font-size:.85rem;color:var(--k-9fb3a4,#9fb3a4);margin-top:2px;font-weight:400}' +
    '.st711-go{font-style:normal;font-size:1.4rem;color:var(--k-6f8a74,#6f8a74)}' +
    '.st711-sw{flex:0 0 auto;width:46px;height:28px;border-radius:14px;background:var(--k-33473a,#33473a);position:relative;transition:background .15s}' +
    '.st711-sw:after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:var(--k-dfe9e0,#dfe9e0);transition:left .15s}' +
    '.st711-sw.on{background:var(--k-a5ef91,#a5ef91)}.st711-sw.on:after{left:21px;background:var(--k-0d1f12,#0d1f12)}' +
    '.st711-static select{flex:0 0 auto;width:auto!important;margin:0!important;padding:8px 10px;border-radius:10px;background:var(--k-0f1a13,#0f1a13);color:var(--k-e8f3e9,#e8f3e9);border:1px solid var(--k-35503c,#35503c)}' +
    '.st711-none{color:var(--k-9fb3a4,#9fb3a4);text-align:center}' +
    '</style>');
  safe(gear);
})();
