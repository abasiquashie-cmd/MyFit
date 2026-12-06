/* MyFit 5.39.0 "fuller" layer: fuller workouts.
   - Sets and reps follow the goal, level, week and coach (replaces the old coach "-1 set" rule that made most lifts 2 sets).
   - A warm-up card before and a body-part stretch card after every lifting day (timer routines from the cardio layer).
   - Session length now also FILLS time (extra accessory, then core) and reserves time for warm-up and stretch.
   - One switch (Workout > tools) turns the warm-up and stretch cards off. Nothing is removed.
   Needs window.c537x from the cardio layer. Text only, no downloads. */
(function () {
  'use strict';
  var X = window.c537x, app = document.getElementById('app');
  if (!X || !app || typeof exerciseList !== 'function' || typeof ex === 'undefined') return;

  /* ---------- sets and reps ---------- */
  var MAIN = { 'Leg press': 1, 'Hip thrust': 1, 'Dumbbell Romanian deadlift': 1, 'Dumbbell bench press': 1, 'Lat pulldown': 1 };
  var OTHER = { 'Incline press': 1, 'Seated shoulder press': 1, 'Chest-supported row': 1, 'Cable row': 1, 'Leg extension': 1, 'Seated hamstring curl': 1, 'Hamstring curl': 1, 'Dumbbell step-up': 1 };
  var SMALL = { 'Lateral raise': 1, 'Triceps pushdown': 1, 'Biceps curl': 1, 'Face pull': 1, 'Calf raise': 1, 'Hammer curl': 1, 'Machine chest fly': 1, 'Straight-arm pulldown': 1 };
  var ACC = { push: ['Machine chest fly', 'Lateral raise'], pull: ['Straight-arm pulldown', 'Hammer curl'], lower: ['Dumbbell step-up', 'Calf raise'], posterior: ['Dumbbell step-up', 'Seated hamstring curl'], upper: ['Face pull', 'Hammer curl'], full: ['Face pull', 'Dumbbell step-up'] };
  var NAMES = { push: 'push', pull: 'pull', lower: 'lower', posterior: 'post', upper: 'upper', full: 'full' };
  var ORIG = null;

  function plan() {
    var g = '', lv = 'beginner', wk = 0, b = [0, 1, 0], dl = false;
    try { g = X.goal(); lv = X.level(); wk = X.weeks(); b = X.bias(); dl = X.deload(); } catch (e) {}
    var fam = g === 'strong' ? 'strong' : g === 'muscle' ? 'muscle' : (g === 'fat' || g === 'recomp') ? 'fat' : 'gen';
    var T = {
      muscle: { m: 4, mr: '6–10', o: 3, or: '8–12', rest: ['2 min', '90 sec', '60 sec'] },
      strong: { m: 5, mr: '3–6', o: 3, or: '6–8', rest: ['3 min', '2 min', '90 sec'] },
      fat: { m: 3, mr: '10–12', o: 3, or: '12–15', rest: ['60 to 75 sec', '60 to 75 sec', '45 to 60 sec'] },
      gen: { m: 3, mr: '8–12', o: 3, or: '10–12', rest: ['90 sec', '75 sec', '60 sec'] }
    }[fam];
    var P = { m: T.m, mr: T.mr, o: T.o, or: T.or, s: 3, rest: T.rest, fam: fam, lv: lv };
    if (fam === 'strong' && lv === 'some') { P.m = 4; P.mr = '4–6'; }
    if (lv === 'beginner') {
      P.m = Math.min(P.m, 3); P.s = wk >= 4 ? 3 : 2;
      if (wk >= 4) P.m = Math.min(T.m, 4);
      if (fam === 'strong') P.mr = '5–8';
    } else {
      if (b[0] > 0) P.m = Math.min(P.m + 1, 5);
      else if (b[0] < 0) P.m = Math.max(3, P.m - 1);
      if (dl) P.m = Math.max(3, P.m - 1);
    }
    return P;
  }

  function snap() {
    if (ORIG) return;
    ORIG = {};
    Object.keys(ex).forEach(function (k) { ORIG[k] = ex[k].slice(); });
    // The old coach rule took one set off most lifts for six coaches. Sets now come from the goal, level and coach bias above.
    try { Object.keys(coachingPhilosophies).forEach(function (k) { coachingPhilosophies[k][2] = 0; }); } catch (e) {}
  }
  function applyEx() {
    snap();
    var P = plan();
    Object.keys(ORIG).forEach(function (k) {
      if (k === 'rest' || k === 'mobility') return;
      ex[k] = ORIG[k].map(function (row) {
        var p = row.split('|'), n = p[0];
        if (!/^\d+(?:[–-]\d+)?(?:\/side)?$/.test(p[2] || '')) return row;
        if (MAIN[n]) return [n, P.m, P.mr].join('|');
        if (OTHER[n]) return [n, P.o, P.or].join('|');
        if (SMALL[n]) return [n, P.s, p[2]].join('|');
        return row;
      });
    });
    return P;
  }

  /* ---------- session length fills time ---------- */
  function on() { return !(S.fuller539 && S.fuller539.off); }
  function allowedName(name) {
    try {
      var t = trainingEquipment(), gear = new Set(t.gear), rs = effectiveGymRestrictions(t);
      var a = (exerciseAlternatives[name] || [['']]).find(function (x) { return (!x[0] || x[0].split('+').every(function (g) { return gear.has(g); })) && gymAllows(x[1] || name, rs); });
      return a ? (a[1] || name) : null;
    } catch (e) { return name; }
  }
  var depth = 0, lastExtra = 0;
  var prev = exerciseList;
  exerciseList = function (e) {
    if (depth > 0) return prev(e);
    depth++;
    var P0 = S && S.profile, saved = P0 && P0.sessionMinutes516, lim = +saved, reserve = 0, res;
    try {
      var P = applyEx();
      var limited = P0 && lim >= 10 && lim <= 180 && e !== 'rest' && e !== 'mobility';
      if (limited && on()) { reserve = lim < 40 ? 6 : 11; P0.sessionMinutes516 = Math.max(10, lim - reserve); }
      res = prev(e);
      lastExtra = 0;
      if (reserve && typeof sessionTrim516 !== 'undefined' && sessionTrim516) { sessionTrim516.limit += reserve; sessionTrim516.now += reserve; sessionTrim516.full += reserve; }
      if (Array.isArray(res) && e !== 'rest' && e !== 'mobility') {
        if (P.lv !== 'beginner') res = res.map(function (r) { var p = r.split('|'); return (+p[1] === 2 && /^\d+(?:[–-]\d+)?$/.test(p[2] || '')) ? [p[0], 3, p[2]].join('|') : r; });
        if (limited && !(typeof sessionTrim516 !== 'undefined' && sessionTrim516)) {
          var a = lim - reserve, used = 5 + res.reduce(function (s, r) { return s + rowMinutes516(r); }, 0), have = {};
          res.forEach(function (r) { have[r.split('|')[0]] = 1; });
          var cand = (ACC[e] || []).map(function (n) { return n + '|3|' + (SMALL[n] ? '12–15' : '10'); }).concat(['Plank|2|30–45 sec', 'Dead bug|2|10/side']), added = 0;
          cand.forEach(function (c) {
            var n = c.split('|')[0], m = rowMinutes516(c);
            if (added >= 3 || have[n] || a - used < m) return;
            var nm = allowedName(n); if (!nm || have[nm]) return;
            res.push([nm].concat(c.split('|').slice(1)).join('|')); have[nm] = 1; used += m; added++;
          });
          lastExtra = added;
        }
      }
    } finally {
      if (P0) { if (saved === undefined) delete P0.sessionMinutes516; else P0.sessionMinutes516 = saved; }
      depth--;
    }
    return res;
  };

  /* ---------- warm-up and stretch cards ---------- */
  var css = '' +
    '.fw539{background:#1a251f;border:1px solid #3a5545;border-radius:16px;padding:14px;margin:10px 0;color:#e8f0ea;font-size:16px;line-height:1.4}' +
    '.fw539 h3{margin:0 0 4px;font-size:20px;color:#fff}' +
    '.fw539 p{margin:6px 0;font-size:16px;color:#e8f0ea}' +
    '.fw539 .m{color:#cfdcd3;font-size:15px}' +
    '.fw539 .bar{display:flex;height:14px;border-radius:7px;overflow:hidden;margin:8px 0}' +
    '.fw539 .bar i{display:block;height:100%}' +
    '.fw539 .row{display:flex;gap:8px;margin-top:10px}.fw539 .row button{flex:1;min-height:48px;font-size:17px}' +
    '.fw539 ol{margin:6px 0 4px 20px;padding:0;font-size:16px}.fw539 li{margin:2px 0}' +
    '.fwrest539{font-size:15px;color:#cfdcd3;margin:6px 0 10px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function moveList(id) { try { return X.names(id); } catch (e) { return []; } }
  function cardHTML(kind, id, label, mins, sub, extra) {
    var names = moveList(id);
    return '<h3>' + (kind === 'w' ? '🔥 Warm-up' : '🧘 Stretch after') + ' · ' + mins + ' min</h3><div class="m">' + esc(sub) + '</div>' +
      '<ol>' + names.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ol>' + (extra || '') +
      '<div class="row"><button class="b537" onclick="c537.stretch(\'' + id + '\')">Start ' + (kind === 'w' ? 'warm-up' : 'stretch') + '</button><button class="b537 alt" onclick="c537.preview(\'' + id + '\')">See moves</button></div>';
  }
  function inject() {
    if (!on()) { removeCards(); toggleBtn(); return; }
    var sec = [].slice.call(app.children).filter(function (s) { return s.tagName === 'SECTION' && s.querySelector('details.workout-example'); })[0];
    toggleBtn();
    if (!sec) return;
    var day; try { day = workout(); } catch (e) { return; }
    var key = NAMES[day]; if (!key) return;
    var wid = 'wu_' + key, sid = 'cs_' + key;
    var rows = []; try { rows = exerciseList(day); } catch (e) {}
    var sig = day + '|' + (S.profile.sessionMinutes516 || 0) + '|' + lastExtra + '|' + rows.join(',');
    if (sec.getAttribute('data-fw539') === sig && sec.querySelector('.fw539')) return;
    removeCards();
    sec.setAttribute('data-fw539', sig);
    var P = plan();
    var wm = X.ok(wid) ? X.min(wid) : 0, sm = X.ok(sid) ? X.min(sid) : 0;
    var lm = Math.round(rows.reduce(function (s, r) { return s + rowMinutes516(r); }, 0)), tot = wm + lm + sm;
    var bar = '<div class="bar"><i style="width:' + Math.round(wm / tot * 100) + '%;background:#f5a83a"></i><i style="width:' + Math.round(lm / tot * 100) + '%;background:#a5ef91"></i><i style="width:' + Math.round(sm / tot * 100) + '%;background:#e8f0ea"></i></div>';
    var gentle = (function () { try { return X.bias()[0] < 0; } catch (e) { return false; } })();
    var tip = gentle ? 'Easy does it. Warm the joints first, then add weight slowly.' : 'Never go straight to the heavy weight. Warm up first.';
    var ramp = '<p><b>Ramp-up sets:</b> before your first heavy lift, do 1 set of 10 with an empty bar or a light weight, then 1 set of 5 at about 60% of today\'s weight. They are not counted in your sets.</p>';
    var head = document.createElement('div'); head.className = 'fw539';
    head.innerHTML = '<h3>About ' + tot + ' min today</h3>' + bar + '<div class="m">Warm-up ' + wm + ' · Lifting ' + lm + ' · Stretch ' + sm + (lastExtra ? ' · Extended to fit your session length' : '') + '</div>';
    var rest = document.createElement('div'); rest.className = 'fwrest539';
    rest.textContent = 'Rest between sets: heavy lifts ' + P.rest[0] + ', other lifts ' + P.rest[1] + ', small ones ' + P.rest[2] + '. Leave 1 to 3 reps in reserve.';
    var first = sec.firstElementChild;
    if (X.ok(wid)) { var w = document.createElement('div'); w.className = 'fw539'; w.innerHTML = cardHTML('w', wid, '', wm, tip + ' For ' + (names[day] || 'today') + '.', ramp); sec.insertBefore(w, first); }
    sec.insertBefore(head, sec.firstChild);
    var h3 = sec.querySelector(':scope > h3'); if (h3) h3.after(rest);
    if (X.ok(sid)) { var s = document.createElement('div'); s.className = 'fw539'; s.innerHTML = cardHTML('s', sid, '', sm, 'Hold each one about 30 seconds and breathe out as you ease deeper. Counts toward your weekly Stretch.'); sec.appendChild(s); }
  }
  function removeCards() {
    [].slice.call(app.querySelectorAll('.fw539,.fwrest539')).forEach(function (n) { n.remove(); });
    [].slice.call(app.querySelectorAll('[data-fw539]')).forEach(function (n) { n.removeAttribute('data-fw539'); });
  }
  function toggleBtn() {
    var box = app.querySelector('.tools538'); if (!box || !app.querySelector('.wk538')) return;
    var b = box.querySelector('.fwbtn539'), txt = 'Warm-up & stretch: ' + (on() ? 'On' : 'Off');
    if (!b) { b = document.createElement('button'); b.className = 'alt fwbtn539'; b.setAttribute('onclick', 'fuller539.toggle()'); box.appendChild(b); }
    if (b.textContent !== txt) b.textContent = txt;
  }
  window.fuller539 = { toggle: function () { S.fuller539 = S.fuller539 || {}; S.fuller539.off = !S.fuller539.off; try { save(); } catch (e) {} render(); }, plan: plan };

  var t = null;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { try { inject(); } catch (e) { if (window.console) console.warn('fuller539', e); } }, 80); }).observe(app, { childList: true });
  setTimeout(function () { try { inject(); } catch (e) {} }, 300);
})();
