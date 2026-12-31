/* 7.5.0 Which coach suits you.
   From your goals, training experience, age, health-check answers, pregnancy or recovery after a baby, and
   training days, MyFit recommends a coaching style, with the reasons and a second good fit. It shows on the
   last setup step (Meet your coach) and in Change coach, where recommended coaches carry a badge. Any coach
   still builds a plan for your goal; this is the best fit for how you described yourself. Safety comes first:
   brand-new lifters, 65+, any health-check yes and pregnancy or recovery steer away from the hardest styles. */
(function () {
  'use strict';
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var NAMES = ['The Beast', 'The Drill Sergeant', 'The Athlete', 'The Scientist', 'The Personal Trainer', 'The Cheerleader', 'The Zen Coach'];
  var GMAP = { cut: 'fat', bulk: 'muscle', recomp: 'recomp', strong: 'strong', skill: 'strong', run: 'endure', mobility: 'flex', habit: 'heart', feel: 'heart', maintain: 'heart', sport: 'sport', stress: 'stress', bones: 'bones', steady: 'steady' };
  var GWORD = { fat: 'lose fat', muscle: 'build muscle', recomp: 'lose fat and keep your muscle', strong: 'get stronger', endure: 'improve your endurance', heart: 'get fit and stay consistent', flex: 'move better', pain: 'move without pain', sport: 'perform better at your sport', age: 'stay active as you age', stress: 'calm your stress', bones: 'build stronger bones and joints', steady: 'stop the diet roller coaster' };
  /* how well each style suits each goal (Beast, Drill, Athlete, Scientist, PT, Cheerleader, Zen) */
  var FIT = {
    muscle: [3, 1, 1, 2, 2, 0, 0], strong: [1, 2, 3, 2, 1, 0, 0], fat: [0, 2, 1, 2, 3, 2, 1], recomp: [1, 1, 1, 3, 2, 1, 0],
    endure: [0, 1, 3, 2, 1, 1, 1], heart: [0, 1, 1, 1, 3, 2, 1], flex: [0, 0, 0, 0, 2, 1, 3], pain: [0, 0, 0, 1, 2, 0, 3],
    sport: [1, 1, 3, 1, 1, 0, 0], age: [0, 0, 0, 1, 2, 2, 3],
    stress: [0, 0, 0, 1, 2, 2, 3], bones: [0, 0, 1, 2, 3, 1, 2], steady: [0, 1, 0, 2, 3, 3, 1]
  };
  var GOALWHY = {
    muscle: ['Muscle grows from hard, repeated sets close to failure, which is exactly how The Beast trains.', '', '', 'The Scientist sets your volume from the research on muscle growth and adjusts it from your logs.', 'A steady, balanced plan with enough sets for each muscle.'],
    strong: ['', 'Fixed targets and a steady weight increase every time you hit them.', 'Strength is The Athlete\u2019s speciality: heavy main lifts and planned lighter weeks so you keep progressing.', 'Effort-based training (RPE) matches the weight to how you feel each day.'],
    fat: ['', 'Fat loss is mostly consistency, and that\u2019s The Drill Sergeant\u2019s whole approach.', '', 'Calories adjusted from your weight trend, not single weigh-ins.', 'Strength to keep your muscle, cardio, and a moderate deficit you can keep up.', 'Small, doable habits, so you stick with it.'],
    recomp: ['', '', '', 'Recomp is a balancing act; The Scientist tracks the trends and adjusts calories and training carefully.', 'A balanced plan with high protein, close to maintenance calories.'],
    endure: ['', '', 'The Athlete builds an aerobic base with intervals and strength to stay fast and injury-free.', 'The proven 80/20 split: mostly easy cardio, some hard.'],
    heart: ['', '', '', '', 'Regular moderate cardio and strength in a plan you can keep up.', 'Every session counts, with no pressure, which is how habits stick.'],
    flex: ['', '', '', '', 'Mobility, balance and strength in a balanced mix.', '', 'Mobility is The Zen Coach\u2019s home ground: gentle strength, full range of motion and breathing.'],
    pain: ['', '', '', '', 'Careful, balanced training with good form.', '', 'Low-impact moves and gradual progress, kind to sore joints.'],
    sport: ['', '', 'Strength, power and conditioning planned in blocks, like an athlete\u2019s season.'],
    age: ['', '', '', '', 'A balanced plan that builds up gradually.', 'Encouraging and patient, with short sessions.', 'Balance, joint-friendly strength and mobility: what keeps you independent.']
  };

  /* ---------- the person ---------- */
  function inSetup() { return safe(function () { var s = setup596(); return tab === 'Home' && s && !s.done && !s.complete && document.querySelector('.orientation-shell'); }, false); }
  function person() {
    var p = { goals: [], lvl: 'beginner', age: 0, health: false, preg: false, recovering: false, days: 0 };
    if (inSetup()) {
      var d = safe(function () { return setup596().draft; }, {}) || {};
      var dirs = [d.goal518 && d.goal518.dir].concat((d.otherTargets || []).map(function (x) { return x && x.dir; })).filter(Boolean);
      if (!dirs.length && d.goal) dirs = [d.goal];
      p.goals = dirs.map(function (x) { return GMAP[x] || x; }).filter(function (g) { return FIT[g]; });
      p.lvl = d.level680 || 'beginner';
      p.age = +d.age || 0;
      var hy = (Array.isArray(d.health680) ? d.health680 : []).filter(function (k) { return k && k !== 'none'; });
      p.health = hy.some(function (k) { return k !== 'preg'; }); p.preg = hy.indexOf('preg') >= 0;
      p.days = +d.days || 0;
    } else {
      var t = safe(function () { return S.train537; }, {}) || {};
      p.goals = [t.main].concat(t.goals || []).filter(function (g, i, a) { return g && FIT[g] && a.indexOf(g) === i; });
      if (!p.goals.length) p.goals = [safe(function () { return GMAP[goal518().dir]; }, '') || 'muscle'];
      p.lvl = t.level === 'exp' && t.adv ? 'adv' : (t.level || 'beginner');
      p.age = safe(function () { return +S.profile.age || 0; }, 0);
      var yes = safe(function () { return S.health680 && S.health680.yes || []; }, []);
      p.health = yes.some(function (k) { return k !== 'preg' && k !== 'none'; });
      p.preg = yes.indexOf('preg') >= 0 || safe(function () { return !!(S.care686 && S.care686.preg); }, false);
      p.recovering = safe(function () { return !!(window.bodyFocus700 && bodyFocus700.postpartum()); }, false);
      /* 7.6.2 the days the person chose, not just the lifting days in the plan */
      p.days = safe(function () { return +S.profile.days || 0; }, 0) || safe(function () { return schedule().filter(function (k) { return k !== 'rest'; }).length; }, 0);
    }
    if (!p.goals.length) p.goals = ['muscle'];
    if (p.age >= 60 && p.goals.indexOf('age') < 0 && p.goals[0] !== 'strong' && p.goals[0] !== 'muscle') p.goals.push('age');
    return p;
  }

  /* ---------- scoring ---------- */
  function rank(p) {
    p = p || person();
    var sc = [0, 0, 0, 0, 0, 0, 0], why = [[], [], [], [], [], [], []];
    function add(st, n, text) { sc[st] += n; if (text && n > 0) why[st].push(text); }
    var g0 = p.goals[0];
    FIT[g0].forEach(function (v, st) { add(st, v * 2, (GOALWHY[g0] || [])[st] ? 'You want to ' + GWORD[g0] + '. ' + GOALWHY[g0][st] : ''); });
    p.goals.slice(1).forEach(function (g) { FIT[g].forEach(function (v, st) { add(st, v * 0.75, ''); }); });
    var careful = p.age >= 65 || p.health || p.preg || p.recovering;
    var b = p.lvl === 'beginner', ex = p.lvl === 'exp' || p.lvl === 'adv';
    if (b) {
      add(4, 2, 'You\u2019re new to lifting, so a coach who teaches technique first and keeps targets achievable is the best start.');
      add(5, 2, 'You\u2019re new to lifting: shorter sessions and early wins make it much easier to keep going.');
      add(6, 1, ''); add(0, -3); add(1, -1); add(2, -1);
    } else if (ex) {
      add(0, 1, 'With your experience, you can handle (and will need) more volume to keep growing.');
      add(2, 1, 'With your experience, heavier, planned training is what keeps you progressing.');
      add(3, 1, 'Experienced lifters progress best with effort and volume tuned from their own numbers.');
      add(5, -1);
    }
    if (careful) {
      var reason = p.preg ? 'pregnancy or a recent birth' : p.recovering ? 'your recovery after the birth' : p.health ? 'your health-check answers' : 'your age';
      add(6, 3, 'Because of ' + reason + ', a low-impact, joint-friendly approach is the safest start.');
      add(4, 2, 'Because of ' + reason + ', a careful, balanced plan that builds up gradually is a safe choice.');
      add(0, -4); add(2, -3); add(1, -2);
    }
    if (p.days && p.days <= 3) { add(5, 1, 'With ' + p.days + ' training days a week, shorter sessions you\u2019ll actually do matter most.'); add(4, 1, ''); }
    if (p.days >= 5) { add(1, 1, 'Training ' + p.days + ' days a week takes structure, and The Drill Sergeant gives you that.'); add(0, 1, ''); }
    return sc.map(function (s, st) { return { st: st, score: s, why: why[st] }; }).sort(function (a, c) { return c.score - a.score || a.st - c.st; });
  }
  function best() { var r = rank(); return { top: r[0], next: r[1], all: r }; }

  /* ---------- the card ---------- */
  var LOOK = { 0: [0, 3], 1: [1], 2: [0, 2], 3: [2], 4: [0], 5: [2], 6: [3, 1] };
  function who(st, l) { return safe(function () { return character58(st, l)[0]; }, NAMES[st]); }
  function card(where) {
    var r = best(), top = r.top, nx = r.next, p = person();
    var fn = where === 'setup' ? 'pickCoach530' : window.meetCoach736 ? 'meetCoach736.look' : 'previewSelection', verb = where === 'setup' ? 'Choose ' : 'See ';
    var people = LOOK[top.st] || [0];
    var reasons = top.why.slice(0, 3);
    var mine = where === 'setup' && window.meetCoach736 ? meetCoach736.chosen() : null, hit = people.some(function (l) { return 4 * top.st + l === mine; }); // 7.36.0 the button says who is selected
    return '<section class="cr750" id="cr750-' + where + '"><small class="cr750-eye">Recommended for you</small>' +
      '<h3>' + E(NAMES[top.st]) + '</h3><p class="cr750-who">' + E(people.map(function (l) { return who(top.st, l); }).join(' or ')) + '</p>' +
      (reasons[0] ? '<p class="cr750-r1">' + E(reasons[0]) + '</p>' : '') +
      '<div class="cr750-acts">' + people.map(function (l, k) { var on = 4 * top.st + l === mine; return '<button type="button" class="' + ((hit ? !on : k || mine != null) ? 'alt cr750-b' : 'cr750-b cr750-main') + '" onclick="' + fn + '(' + top.st + ',' + l + ')">' + (on ? '\u2713 ' : verb) + E(who(top.st, l)) + (on ? ' selected' : '') + '</button>'; }).join('') + '</div>' +
      '<details class="cr750-more"><summary>Why this coach, and other good fits</summary>' +
      (reasons.length > 1 ? '<ul>' + reasons.slice(1).map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="cr750-also">Also a good fit: <b>' + E(NAMES[nx.st]) + '</b>' + (nx.why[0] ? ' \u00b7 ' + E(nx.why[0].replace(/^You want to [^.]+\. /, '')) : '') +
      ' <button type="button" class="rd-link cr750-link" onclick="' + fn + '(' + nx.st + ',' + (LOOK[nx.st] || [0])[0] + ')">' + verb + E(who(nx.st, (LOOK[nx.st] || [0])[0])) + ' \u203a</button></p>' +
      '<p class="cr750-note">Every coach builds a plan for your goal' + (p.goals[0] ? ' to ' + E(GWORD[p.goals[0]]) : '') + '; this is the best fit for what you told us. You can switch any time.</p></details></section>';
  }
  function badge(root, attr) {
    var top = best().top.st;
    root.querySelectorAll('button[onclick]').forEach(function (b) {
      var m = (b.getAttribute('onclick') || '').match(new RegExp(attr + '\\((\\d+)'));
      var on = m && +m[1] === top;
      var bd = b.querySelector('.cr750-badge');
      if (on && !bd) b.insertAdjacentHTML('afterbegin', '<span class="cr750-badge">Recommended</span>');
      if (!on && bd) bd.remove();
      b.classList.toggle('cr750-rec', !!on);
    });
  }

  var render0 = render;
  window.render = render = function () {
    var out = render0.apply(this, arguments);
    try {
      var ro = document.querySelector('.orientation-shell .roster5171');
      if (ro && inSetup()) {
        var old = document.getElementById('cr750-setup'); if (old) old.remove();
        // 7.41.0 no recommendation until the training-experience question has an answer
        if (safe(function () { return setup596().draft.level680; }, '')) { ro.insertAdjacentHTML('beforebegin', card('setup')); badge(ro, 'pickCoach530'); }
        else ro.querySelectorAll('.cr750-badge').forEach(function (b) { b.remove(); });
      }
      paintPicker();
    } catch (e) { console.warn('coachpick750', e); }
    return out;
  };
  function paintPicker() {
    var ap = document.getElementById('coachAppearance');
    if (!ap) return;
    var ro = ap.querySelector('.roster');
    if (ro) badge(ro, 'previewSelection');
    var old = document.getElementById('cr750-pick'), html = card('pick');
    if (old && old.outerHTML === html) return;
    if (old) old.remove();
    var at = ap.querySelector('.roster') || ap.firstElementChild;
    if (at) at.insertAdjacentHTML('beforebegin', html);
  }
  /* the picker redraws itself on each tap (previewSelection), so repaint after it */
  safe(function () {
    var ps0 = previewSelection;
    window.previewSelection = previewSelection = function () { var r = ps0.apply(this, arguments); try { paintPicker(); } catch (e) {} return r; };
  });
  safe(function () {
    var oc0 = openCoachAppearance;
    window.openCoachAppearance = openCoachAppearance = function () { var r = oc0.apply(this, arguments); try { setTimeout(paintPicker, 0); } catch (e) {} return r; };
  });
  if (typeof MutationObserver === 'function') {
    var pend = false;
    new MutationObserver(function () { if (pend) return; pend = true; setTimeout(function () { pend = false; try { if (document.getElementById('coachAppearance') && !document.getElementById('cr750-pick')) paintPicker(); } catch (e) {} }, 0); })
      .observe(document.documentElement, { childList: true, subtree: true });
  }

  window.coachPick750 = { rank: rank, best: best, person: person, card: card, NAMES: NAMES, LOOK: LOOK };

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.cr750{margin:12px 0;padding:16px;border-radius:16px;background:var(--k-17261c,#17261c);border:1px solid var(--k-3f6b49,#3f6b49)}' +
    '.cr750-eye{display:block;color:var(--k-a5ef91,#a5ef91);font-weight:700;letter-spacing:.04em;text-transform:uppercase;font-size:.75rem}' +
    '.cr750 h3{margin:4px 0 8px;font-size:1.2rem}.cr750 ul{margin:0 0 8px 18px;padding:0}.cr750 li{margin:5px 0;line-height:1.45}' +
    '.cr750{padding:14px!important}.cr750-r1{margin:6px 0;line-height:1.45}.cr750-more{margin-top:10px}.cr750-more summary{cursor:pointer;color:var(--k-a5ef91,#a5ef91);font-weight:600}.cr750-more ul{margin:8px 0 0 18px}' +
    '.cr750-who{margin:-4px 0 8px;color:var(--k-b9cfbc,#b9cfbc)}.cr750-link{display:inline!important;width:auto!important;padding:0!important;margin:0 0 0 4px!important}' +
    '.cr750-also{margin:8px 0;color:var(--k-d6e6d8,#d6e6d8);line-height:1.45}.cr750-note{margin:10px 0 0;color:var(--k-9fb3a4,#9fb3a4);font-size:.85rem;line-height:1.4}' +
    '.cr750-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.cr750 .cr750-b{display:block;flex:1 1 140px;width:auto!important;margin:0!important;padding:10px 12px;border-radius:12px;font-weight:700;text-align:center}' +
    '.cr750 .cr750-main{background:var(--k-a5ef91,#a5ef91)!important;color:var(--k-0f1a12,#0f1a12)!important;border:0!important}.cr750 .cr750-link{background:none!important;border:0!important;color:var(--k-a5ef91,#a5ef91)!important;font-weight:700}' +
    '.cr750-badge{display:block;margin:0 auto 4px;padding:2px 6px;width:max-content;max-width:100%;border-radius:999px;background:var(--k-a5ef91,#a5ef91);color:var(--k-0f1a12,#0f1a12);font-size:10px;font-weight:700}' +
    'button.cr750-rec{border-color:var(--k-a5ef91,#a5ef91)!important}' +
    '</style>');
})();
