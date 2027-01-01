/* Rep Your World - Swap an exercise at any point (7.62.0).
   Before this, Swap had nothing to offer for most of the coaches' exercises (53 of 72 had no alternatives listed), and refused once a set was
   logged. Now:
   1. options(name): other exercises for the same movement (PATTERN), from the app's library, that the person's gym has and their
      limits allow. What is listed in exerciseAlternatives comes first, then what they have done before, then other equipment, since
      the usual reason is that someone is using this one. A sore area is never brought in by a swap.
   2. Sets already logged are kept: S.split762[date|workout][exercise] = { n: sets done, name, range } turns "5 sets of X" into
      "2 sets of X, 3 of Y". applyWorkoutSwaps reads it, so the plan, the counts and the recap all agree. The total stays the same.
   3. "Do it later" goes on to the next exercise and comes back to this one at the end.
   Timed moves (planks, stretches) keep to the listed alternatives. Loads before livequick.js. */
(function () {
  'use strict';
  if (window.midSwap762 || typeof applyWorkoutSwaps !== 'function' || typeof availableLiveSwaps !== 'function') return;
  function safe(f, d) { try { var v = f(); return v == null ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* the movement an exercise trains; the first that fits counts */
  var PATTERN = [
    ['carry', /carry|march in place/i], ['calf', /calf|calves/i], ['legcurl', /leg curl|hamstring curl|nordic|hamstring walkout|sliding curl/i], ['legext', /leg extension|knee extension|knee straightening/i],
    ['triceps', /triceps|skull|pushdown|kickback(?!.*glute)(?<!glute kickback)|close-grip (bench|push)|bench dip/i], ['rear', /face pull|pull-apart|reverse (pec|fly|flye)|rear delt|prone [ytw]/i],
    ['side', /lateral raise|upright row|front raise/i], ['pullover', /straight-arm|pullover|prone lat pull/i], ['vpull', /pull-?down|pull-?ups?|chin-?ups?/i], ['glute', /hip thrust|glute|pull-through|abduct|frog|donkey|clamshell/i],
    ['hinge', /deadlift|romanian|\brdl\b|good morning|swing|back extension|hyperextension/i], ['lunge', /lunge|split squat|step-up|step up|cossack/i], ['squat', /squat|leg press|wall sit/i],
    ['hpull', /\brow\b/i], ['fly', /fly|flye|pec deck|crossover/i], ['vpress', /shoulder press|overhead press|push press|arnold|pike push|landmine press|military/i],
    ['hpress', /bench press|chest press|floor press|push-?up|\bdips?\b|incline.*press|decline.*press|svend/i], ['biceps', /curl/i],
    ['twist', /woodchop|twist|rotation|pallof/i], ['brace', /dead bug|bird dog|plank|hollow|mountain/i], ['core', /crunch|sit-?up|leg raise|knee raise|rollout|ab wheel/i]
  ];
  var HARD = /snatch|clean\b|pistol|archer|handstand|zercher|deficit|nordic|ring |weighted|one-arm push|dragon|muscle-up|jump|plyo|clap|sled|barbell jammer/i;
  var HOLD = /plank|hold\b|hollow|wall sit|carry/i; // counted in seconds, so not in place of reps
  function plain(n) { return String(n || '').replace(/\s*back-off.*$/i, ''); }
  function pattern(n) { n = plain(n); for (var i = 0; i < PATTERN.length; i++) if (PATTERN[i][1].test(n)) return PATTERN[i][0]; return ''; }
  function lib() { return safe(function () { return self543._t.LIB; }, []); }
  function gearOf(n) { var x = lib().find(function (y) { return y[0] === n; }); return x ? x[2] || '' : null; }
  function count(n) { return safe(function () { return loggedSetCount(S, today() + '|' + n); }, 0) || 0; }
  function last(n) { return safe(function () { return lasttime555._t.lastSession(n, today()); }, null); }
  function id() { return today() + '|' + (entryWorkout || workout()); }
  function row(n) { return safe(function () { return livePlan().find(function (r) { return r[0] === n; }); }, null); }
  function timed(r) { return /sec|min/i.test(String(r && r[2])); }
  function splits() { return (S.split762 || {})[id()] || {}; }
  function parent(n) { var s = splits(); return Object.keys(s).find(function (k) { return s[k].name === n; }) || ''; }

  /* ---------- the plan with sets kept ---------- */
  var apply0 = applyWorkoutSwaps;
  window.applyWorkoutSwaps = applyWorkoutSwaps = function (list, state, date, type) {
    var out = apply0.apply(this, arguments), sp = state && state.split762 && state.split762[date + '|' + type]; if (!sp) return out;
    var grow = function (r, deep) {
      var p = r.split('|'), x = sp[p[0]], n = +p[1] || 0; if (!x || deep > 5 || !(x.n > 0) || x.n >= n) return [r];
      return [[p[0], x.n, p[2]].join('|')].concat(grow([x.name, n - x.n, x.range || p[2]].join('|'), deep + 1));
    };
    return out.flatMap(function (r) { return grow(r, 0); });
  };

  /* ---------- what to offer ---------- */
  function original(n) { var m = safe(function () { return sessionSwaps(S, today(), entryWorkout || workout()); }, {}); return Object.keys(m).find(function (k) { return m[k].name === n; }) || n; }
  function options(name) {
    var r = row(name); if (!r) return [];
    var eq = trainingEquipment(), gear = eq.gear || [], rs = effectiveGymRestrictions(eq), base = plain(original(name)), pat = pattern(name) || pattern(base), mine = gearOf(plain(name)) || '';
    var plan = {}; livePlan().forEach(function (x) { plan[x[0]] = 1; }); var sore = safe(function () { return sore759.where(); }, []);
    var has = function (g) { return !g || g.split('+').every(function (x) { return gear.indexOf(x) >= 0; }); }, seen = {}, out = [];
    var add = function (n, g, listed) {
      if (!n || seen[n] || plan[n] || count(n) || !has(g) || !gymAllows(n, rs)) return; seen[n] = 1;
      if (sore.length && safe(function () { return sore759.uses(n, sore) && !sore759.uses(name, sore); }, false)) return;
      var l = last(n); out.push({ name: n, gear: g || '', last: l, score: (listed ? 60 : 0) + (l ? 40 : 0) + (g && mine && g.split('+')[0] !== mine.split('+')[0] ? 20 : 0) + (g ? 8 : 0) });
    };
    var src = exerciseAlternatives[base] ? base : Object.keys(exerciseAlternatives).find(function (k) { return exerciseAlternatives[k].some(function (x) { return x[1] === base; }); });
    (exerciseAlternatives[src] || []).forEach(function (x) { add(x[1] || src, x[0], true); });
    if (!timed(r) && pat) lib().forEach(function (x) { if (pattern(x[0]) === pat && !HOLD.test(x[0]) && (!HARD.test(x[0]) || last(x[0]))) add(x[0], x[2], false); });
    /* one of a kind first, so four dumbbell moves don't crowd out the machine that's free */
    out.sort(function (a, b) { return b.score - a.score; }); var kinds = {}, first = [], rest = [];
    out.forEach(function (x) { var k = x.gear.split('+')[0]; (kinds[k] ? rest : first).push(x); kinds[k] = 1; });
    return first.concat(rest).slice(0, 4);
  }
  /* before the first set: the app's own list, so its panel and swapLiveExercise use the same options */
  var avail0 = availableLiveSwaps;
  window.availableLiveSwaps = availableLiveSwaps = function () {
    var list = avail0.apply(this, arguments), n = entryExercise, r = row(n); if (!r || count(n) || parent(n)) return list;
    var o = original(n), got = {}; list.forEach(function (x) { got[x.candidate] = 1; });
    if (o !== n && !got[o]) list = [{ original: o, candidate: o, range: r[2] }].concat(list);
    return list.concat(safe(function () { return options(n); }, []).filter(function (x) { return !got[x.name] && x.name !== o; }).map(function (x) { return { original: o, candidate: x.name, range: x.name === 'Pull-up' ? '3\u20135' : r[2] }; }));
  };

  /* ---------- doing it ---------- */
  function keep(change) {
    var old = S.split762, k = id(), all = Object.assign({}, old), mine = Object.assign({}, all[k]); change(mine);
    Object.keys(all).forEach(function (d) { if (d.slice(0, 10) < addDays518(today(), -400)) delete all[d]; });
    if (Object.keys(mine).length) all[k] = mine; else delete all[k]; S.split762 = all;
    if (save()) return true; if (old) S.split762 = old; else delete S.split762; return false;
  }
  function use(to) {
    var n = entryExercise, r = row(n), c = count(n); if (!r) return; closeSheet517();
    if (c > 0 && c < +r[1]) { if (keep(function (m) { m[n] = { n: c, name: to, range: to === 'Pull-up' ? '3\u20135' : r[2] }; })) chooseLiveExercise(to); return; }
    var p = parent(n); if (p) { if (keep(function (m) { if (to === p) delete m[p]; else m[p] = Object.assign({}, m[p], { name: to }); })) chooseLiveExercise(to); return; }
    var sel = document.getElementById('liveSwapChoice'); if (sel && [].some.call(sel.options, function (o) { return o.value === to; })) { sel.value = to; swapLiveExercise(); }
  }
  function later() { var nx = next(entryExercise); closeSheet517(); if (nx) chooseLiveExercise(nx); }
  function next(n) { var l = livePlan(), i = l.findIndex(function (r) { return r[0] === n; }), o = l.slice(i + 1).concat(l.slice(0, Math.max(0, i))).find(function (r) { return r[0] !== n && count(r[0]) < +r[1]; }); return o ? o[0] : ''; }

  /* ---------- the sheet ---------- */
  function title(n) { var g = gearOf(plain(n)) || ''; return /bench/.test(g) ? 'Bench taken?' : /cable|pulldown/.test(g) ? 'Cable taken?' : /machine|legPress|legExtension|legCurl|chestFly|smith|sled/.test(g) ? 'Machine taken?' : /barbell/.test(g) && /squat/i.test(n) ? 'Rack taken?' : 'Swap exercise'; }
  function word(x) {
    if (x.last) { var t = x.last.a.reduce(function (m, s) { return !m || (+s.load || 0) > (+m.load || 0) ? s : m; }, null); return 'Last time ' + safe(function () { return measure737.line(t); }, ''); }
    if (!x.gear || safe(function () { return liveQuick725.body(x.name); }, false)) return 'Bodyweight';
    var w = safe(function () { return progress745.startWeight(x.name); }, null); return w && w.w > 0 ? 'Start at ' + w.w + ' lb' + (safe(function () { return liveQuick725.hands(x.name); }, false) ? ' in each hand' : '') : 'New to you. Start light';
  }
  function photo(n) { return safe(function () { return (String(visualMovementPhoto(n)).match(/img\/[\w.-]+/) || [])[0]; }, ''); }
  function open() {
    var n = entryExercise, r = row(n), c = count(n), left = r ? +r[1] - c : 0, p = parent(n), o = r && (!c || left > 0) ? options(n) : [], back = !c && (p || (original(n) !== n ? original(n) : '')), nx = r && left > 0 ? next(n) : '';
    if (back) o = o.filter(function (x) { return x.name !== back; }).slice(0, 3);
    var item = function (name, small, label) { var ph = photo(name); return '<button type="button" data-to="' + E(name) + '">' + (ph ? '<img src="' + E(ph) + '" alt="">' : '<i></i>') + '<span><b>' + E(name) + '</b><small>' + E(small) + '</small></span><em>' + label + '</em></button>'; };
    sheet517('<div class="ms762"><h2>' + title(n) + '</h2><p>' + (!r ? 'This is an extra exercise. Open More to pick another.' : left <= 0 ? 'You\u2019ve done every set of this one.' : timed(r) && c ? 'You\u2019ve started this one, so finish it or do it later.' : c ? (c === 1 ? 'Your set is kept.' : 'Your ' + c + ' sets are kept.') + ' Do the ' + (left === 1 ? 'last one' : 'other ' + left) + ' with:' : o.length || back ? 'Do this today instead of ' + E(n.charAt(0).toLowerCase() + n.slice(1)) + ':' : 'Nothing in your gym trains the same movement.') + '</p>' +
      (r && !(timed(r) && c) ? (back ? item(back, 'Back to the plan', 'Back') : '') + o.map(function (x) { return item(x.name, word(x), 'Use'); }).join('') : '') +
      (nx ? '<button type="button" class="ms762-alt" data-later="1">Do it later: go to ' + E(nx.charAt(0).toLowerCase() + nx.slice(1)) + '</button>' : '') + '<button type="button" class="ms762-gym" onclick="closeSheet517();profileSection598(\'Gym\')">Edit My Gym</button></div>');
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.ms762 button'); if (!b) return; if (b.dataset.to) use(b.dataset.to); else if (b.dataset.later) later(); });
  window.toggleLiveSwap = toggleLiveSwap = function () { open(); };
  document.head.insertAdjacentHTML('beforeend', '<style>.ms762 h2{margin:0 0 4px}.ms762 p{font-size:16.5px;line-height:1.4;margin:0 0 10px}#sheet517 .ms762 [data-to]{display:flex;align-items:center;gap:12px;width:100%;min-height:78px;margin:0 0 9px;padding:9px 10px;text-align:left;border-radius:18px;border:1px solid var(--rd-line,var(--k-304238,#304238));background:transparent;color:inherit;box-shadow:none}.ms762 img,.ms762 i{flex:none;width:58px;height:58px;border-radius:13px;object-fit:cover;background:var(--k-22382a,#22382a)}.ms762 span{flex:1;min-width:0}.ms762 b{display:block;font-size:17px;line-height:1.25}.ms762 small{display:block;font-size:14.5px;font-weight:400;color:var(--rd-muted,var(--k-b9cabe,#b9cabe))}' +
    '.ms762 em{flex:none;font-style:normal;font-weight:700;font-size:15.5px;border:1px solid var(--k-a5ef91,#a5ef91);border-radius:13px;padding:11px 14px;color:var(--k-a5ef91,#a5ef91)}#sheet517 .ms762-alt{display:block;width:100%;min-height:52px;margin:4px 0 0;border-radius:16px;font-size:16px;font-weight:700;background:transparent;border:1px solid var(--k-a5ef91,#a5ef91);color:inherit}#sheet517 .ms762-gym{display:block;width:auto;min-height:46px;margin:6px auto 0;border:0;background:none;box-shadow:none;font-size:16px;color:var(--k-a5ef91,#a5ef91)}</style>');
  /* ---------- a workout that runs past midnight ----------
     It belongs to the day it started on: today() stays there while the workout is open, up to 4 in the morning or 4 hours on. Before, the
     plan turned into the next day's halfway, and the sets were saved under the wrong day. Also when the app was closed in between. */
  var on = '', since = 0, asked = false, day0 = window.logicalDay5925;
  function real() { return (day0 && day0()) || dateKey(new Date()); }
  function late(from) { var n = new Date(); return !!from && n.getHours() < 4 && dateKey(new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1)) === from; }
  window.logicalDay5925 = function () {
    var r = real(); if (asked) return r; asked = true;
    try {
      var live = typeof entryMode !== 'undefined' && entryMode === 'live';
      if (!live) { on = ''; return r; }
      if (!on) { on = r; since = Date.now(); }
      return on !== r && late(on) && Date.now() - since < 4 * 3600e3 ? on : (on !== r && (on = r, since = Date.now()), r);
    } finally { asked = false; }
  };
  /* features.js opens a workout again only on its own day; on(...) is set first, so that day is still "today" */
  window.liveDay762 = function (s) { if (!s || s.d === real() || !late(s.d) || Date.now() - s.t > 4 * 3600e3) return false; on = s.d; since = s.t; return true; };
  window.midSwap762 = { options: options, pattern: pattern, use: use, later: later, open: open, parent: parent };
})();
