/* MyFit 5.88.3 polish layer: removes duplicate prompts/controls found in the Dec 13 design review.
   Every feature stays reachable; this only hides repeats, regroups, and renames. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  if (!app) return;
  var busy = false, queued = false;

  function txt(e) { return ((e && e.innerText) || '').replace(/\s+/g, ' ').trim(); }
  /* Reading the words as they show makes the browser lay the page out there and then, up to 25 times a tap. So look first
     whether the words are there at all, which costs nothing (7.54.1). */
  function has(e, words) { return !!e && (e.textContent || '').replace(/\s+/g, '').toLowerCase().indexOf(words) >= 0; }
  function isHome() { return !!app.querySelector(':scope > .dash, :scope > .lu-dash'); }

  /* 1. One setup prompt. Big card on Dashboard only, a one-line bar elsewhere. */
  function setup() {
    var note = app.querySelector(':scope > .fresh67-note');
    if (note) note.classList.toggle('pl-mini', !isHome());
    document.body.classList.toggle('pl-setup-note', !!note);
    var fold = app.querySelector(':scope > details.visual-disclosure > summary');
    if (fold && has(fold, 'setuprepyourworld') && /^Set up Rep Your World$/.test(txt(fold))) fold.textContent = 'How do you want to use Rep Your World?';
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
    var h2 = [].slice.call(app.querySelectorAll('h2')).filter(function (h) { return has(h, 'repyourworldcoach') && /^Rep Your World Coach$/.test(txt(h)); })[0];
    if (!h2) return;
    h2.textContent = 'Daily check-in';
    var box = h2.nextElementSibling;
    if (!box || box.querySelector(':scope > details.pl-voice')) return;
    var h3 = [].slice.call(box.children).filter(function (c) { return c.tagName === 'H3' && has(c, 'hearyourcoach') && /Hear your coach/.test(txt(c)); })[0];
    if (!h3) return;
    var d = document.createElement('details'); d.className = 'pl-voice';
    var sm = document.createElement('summary'); sm.textContent = 'Coach voice and Sunday recap';
    d.appendChild(sm);
    var n = h3;
    while (n) { var nx = n.nextSibling; d.appendChild(n); n = nx; }
    box.appendChild(d);
  }

  /* 4. Profile: the report belongs to Progress; help, legal and version to App (data-lu-pane, see layout-ui.js). */
  function profile() {
    var ph = app.querySelector(':scope > .ph524');
    if (!ph) return;
    var report = ph.querySelector(':scope > .entry560');
    if (report) report.dataset.luPane = 'progress';
    var seenHelp = false;
    [].slice.call(ph.children).forEach(function (c) {
      if (c.classList.contains('gh538') && has(c, 'help') && /HELP/i.test(txt(c))) { seenHelp = true; c.dataset.luPane = 'app'; }
      else if (seenHelp && (c.classList.contains('list524') || c.classList.contains('upd524'))) c.dataset.luPane = 'app';
    });
    var pr = ph.querySelector('.visual-profile-progress button > div, .g538 > button[onclick*="Progress"] > div');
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
      return c.matches && c.matches('details.d538') && has(c, 'howareyoutoday') && /How are you today/.test(txt(c));
    })[0];
    if (more && chk) more.appendChild(chk);
  }

  /* 6. Food: drop the repeated coach strip (Coach tab, Profile and Settings still change coach). */
  function food() {
    [].slice.call(app.querySelectorAll(':scope > div')).forEach(function (d) {
      var b = d.querySelector(':scope > button[onclick*="openCoachAppearance"]');
      if (b && has(d, 'yourcoach') && /Your coach/.test(txt(d)) && !d.dataset.pl) { d.dataset.pl = 1; d.hidden = true; }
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
      if (has(s, 'diet&mealpreferences') && /^Diet & meal preferences$/.test(txt(s))) s.textContent = 'Diet & eating style';
    });
    [].slice.call(document.querySelectorAll('button, summary')).forEach(function (b) {
      // Reading on-screen text forces a layout: skip the many buttons that can't match (5.92.8).
      if (!/(Food|Planner) settings/.test(b.textContent || '')) return;
      if (has(b, 'allergies') && /^Food settings/.test(txt(b)) && /allergies/.test(txt(b))) {
        var sp = b.querySelector('span,small'); if (sp) sp.textContent = 'Default photo scan, nutrition goals';
      }
      if (has(b, 'budget,store,weekandtheme') && /^Planner settings/.test(txt(b)) && /Budget, store, week and theme/.test(txt(b))) {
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
  watch(); run(); window.polish756 = run;

  /* 8. The floating coach bubble fades while scrolling so it never hides text. */
  var st;
  window.addEventListener('scroll', function () {
    document.body.classList.add('pl-scrolling');
    clearTimeout(st); st = setTimeout(function () { document.body.classList.remove('pl-scrolling'); }, 700);
  }, { passive: true });

  /* 9. Eggs and meat show as pieces next to the grams (a large egg is about 50 g). */
  var CHK = [170, 'chicken breast', 'chicken breasts'], THI = [100, 'chicken thigh', 'chicken thighs'],
      CHP = [150, 'pork chop', 'pork chops'], STK = [170, 'steak', 'steaks'], FSH = [150, 'fish fillet', 'fish fillets'];
  var MEAT = {
    'chicken breast': CHK, 'grilled chicken breast': CHK, 'fried chicken breast': CHK,
    'chicken thighs skin on': THI, 'chicken thighs skinless': THI, 'breaded fried chicken thighs': THI, 'unbreaded fried chicken thighs': THI,
    'chicken wings': [40, 'chicken wing', 'chicken wings'], 'chicken drumsticks': [110, 'chicken drumstick', 'chicken drumsticks'],
    'pork chop': CHP, 'fried pork chop': CHP, 'steak': STK, 'beef steak': STK,
    'salmon': [150, 'salmon fillet', 'salmon fillets'], 'cod': [150, 'cod fillet', 'cod fillets'],
    'cooked fish': FSH, 'grilled fish': FSH, 'fried fish': FSH, 'breaded fried fish': FSH,
    'smoked salmon': [30, 'slice of smoked salmon', 'slices of smoked salmon'],
    'sausage': [75, 'sausage', 'sausages'], 'hot dog': [50, 'hot dog', 'hot dogs'], 'beef patty': [115, 'beef patty', 'beef patties'],
    'shrimp': [15, 'shrimp', 'shrimp'], 'fried shrimp': [15, 'shrimp', 'shrimp'],
    'bacon': [8, 'slice of bacon', 'slices of bacon'], 'turkey bacon': [10, 'slice of turkey bacon', 'slices of turkey bacon'],
    'peameal bacon': [30, 'slice of peameal bacon', 'slices of peameal bacon'], 'sliced ham': [28, 'slice of ham', 'slices of ham'],
    'sardines': [90, 'can of sardines', 'cans of sardines'], 'tuna': [110, 'can of tuna', 'cans of tuna']
  };
  var LB = { 'lean ground beef': 1, 'ground pork': 1, 'ground turkey': 1, 'lamb': 1, 'pork tenderloin': 1, 'cooked goat meat': 1 };
  var QF = [[0, ''], [1 / 8, '⅛'], [1 / 4, '¼'], [1 / 3, '⅓'], [1 / 2, '½'], [2 / 3, '⅔'], [3 / 4, '¾'], [1, '']];
  function lbText(g) {
    var q = g / 454, w = Math.floor(q), f = q - w;
    var best = QF.reduce(function (a, b) { return Math.abs(f - b[0]) < Math.abs(f - a[0]) ? b : a; });
    if (best[0] === 1) { w += 1; best = QF[0]; }
    var t = [w || '', best[1]].filter(Boolean).join(' ');
    return t ? 'about ' + t + ' lb' : null;
  }
  function pieceText(name, g) {
    var k = String(name).trim().toLowerCase();
    if (/^(large |medium |extra large )?(fried |scrambled |poached |boiled |hard[- ]boiled |soft[- ]boiled )?eggs?$/.test(k)) {
      var e = Math.max(1, Math.round(g / 50)); return e + (e === 1 ? ' egg' : ' eggs');
    }
    var m = MEAT[k];
    if (m) {
      // 5.93.4: half pieces under 3 ("about ½ chicken breast", "about 1½ salmon fillets"), whole ones above.
      var q = g / m[0], n = q < 3 ? Math.max(.5, Math.round(q * 2) / 2) : Math.round(q);
      var w = Math.floor(n), t = (w || '') + (n - w ? '½' : '');
      return 'about ' + t + ' ' + (n <= 1 ? m[1] : m[2]);
    }
    if (LB[k]) return lbText(g);
    return null;
  }
  if (typeof recipeMeasure === 'function') {
    var pieceBase = recipeMeasure;
    recipeMeasure = function (name, grams, mode) {
      var out = pieceBase.apply(this, arguments);
      try {
        var g = +grams, t = g > 0 ? pieceText(name, g) : null;
        if (t) return mode === 'kitchen' ? t : out + '\n' + t;
      } catch (e) { /* keep the grams */ }
      return out;
    };
  }
  window.pieces588 = { text: pieceText };
  // 5.93.4: one answer for "how many is that?": meat, fish and eggs here, produce and bread in features.js.
  window.whole5934 = function (name, g) {
    try { return pieceText(name, +g) || (window.produce542 && produce542.piece(name, +g)) || null; } catch (e) { return null; }
  };

  /* 10. Jerk recipes: raw chicken thighs and a real jerk marinade (scotch bonnet + allspice),
     not a ready-seasoned "jerk chicken" food with a rub added on top. */
  var JERK_Z = [
    ['Scotch bonnet pepper', '½ pepper, seeded and finely chopped (a whole one for real Jamaican heat; wash your hands after)'],
    ['Allspice', 0.5], ['Dried thyme', 0.5], ['Ground ginger', 0.25], ['Garlic powder', 0.25],
    ['Brown sugar', 0.25], ['Salt', 0.25], ['Black pepper', 0.125],
    ['Finish', 'green onion, soy sauce and lime juice in the marinade; a pinch of nutmeg and cinnamon']
  ];
  var JERK_MARINADE = 'Make the jerk marinade for each serving: finely chop ½ scotch bonnet pepper (wear gloves, remove the seeds for less heat, and keep your hands away from your eyes), then stir it with 1 chopped green onion, 1 minced garlic clove, ½ tsp allspice, ½ tsp thyme, ¼ tsp ginger, ¼ tsp brown sugar, 1 tsp soy sauce, a squeeze of lime, a pinch of nutmeg and cinnamon, and the salt and pepper. Score the chicken, rub the marinade in well and let it sit at least 30 minutes (overnight in the fridge gives the deepest flavour).';
  var JERK_COOK = 'Bake at 200°C / 400°F for 25 to 30 minutes, or pan-cook over medium heat 6 to 7 minutes a side, until the outside is dark and sticky and it reaches 74°C / 165°F in the thickest part. Rest 5 minutes, then slice.';
  var JERK = {
    'Jerk chicken rice bowl': {
      amt: 150, wrap: false,
      base: 'Marinate the chicken in a jerk marinade of scotch bonnet pepper, allspice, thyme, green onion, garlic, ginger, soy sauce and lime, then bake until cooked through. Serve with warmed rice and peas and steamed broccoli.',
      m: [JERK_MARINADE, JERK_COOK,
        'Cut the broccoli into bite-size florets. Steam over boiling water 4 to 5 minutes until bright green and a knife slides in with a little bite.',
        'Warm the rice and peas covered, with a splash of water, until hot all the way through, about 2 minutes in the microwave.',
        'Pile the sliced chicken over the rice and peas with the broccoli on the side.',
        'Flavour finish: a squeeze of lime over everything and a little more chopped green onion.']
    },
    'Jerk chicken wrap': {
      amt: 120,
      base: 'Marinate the chicken in a jerk marinade of scotch bonnet pepper, allspice, thyme, green onion, garlic, ginger, soy sauce and lime, cook it through, slice it and roll it in a warm tortilla with spinach.',
      m: [JERK_MARINADE, JERK_COOK,
        'Warm the tortilla in a dry pan 20 to 30 seconds a side.',
        'Layer the spinach and the sliced chicken down the middle.',
        'Fold in the sides, roll tightly and toast seam side down 1 minute to seal. Cut it in half on an angle.',
        'Flavour finish: a squeeze of lime inside before you roll.']
    }
  };
  function jerkRecipes() {
    if (typeof recipes === 'undefined') return;
    recipes.forEach(function (r) {
      var j = JERK[r && r[1]];
      if (!j || r.jerk588) return;
      r.jerk588 = true;
      if (Array.isArray(r[2])) r[2] = r[2].map(function (x) { return x[0] === 'jerk chicken' ? ['chicken thighs skinless', j.amt] : x; }).concat([['soy sauce', 5]]);
      r[3] = j.base;
    });
  }
  function jerkSteps(v) {
    if (!v) return;
    Object.keys(JERK).forEach(function (k) { if (v[k]) { v[k].m = JERK[k].m.slice(); v[k].z = JERK_Z.map(function (z) { return z.slice(); }); } });
  }
  jerkRecipes();
  (function () {
    var cur = window.recipeSteps548;
    jerkSteps(cur);
    Object.defineProperty(window, 'recipeSteps548', {
      configurable: true,
      get: function () { return cur; },
      set: function (v) { cur = v; try { jerkSteps(v); } catch (e) { /* keep original steps */ } }
    });
  })();
})();
