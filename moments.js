/* MyFit 5.84.0: more coach voice moments (recorded once, shared by everyone, never the user's name).
   - Workout cues: last reps (before the final set of a move), halfway, rest 10 seconds left, hold 10 seconds left.
   - Sunday recap: extra wins, one focus and a closing line, added to the pilot's recap (plays only when you tap Play).
   - Milestones: first month, 25/50/100/250 workouts, 4 and 12 weeks in a row, and goal weight reached.
   Clips live in voice/moments/ as a single indexed file per coach, each downloaded
   only when first needed. If a clip is missing the feature stays silent, so this is safe to ship before recording. */
(function () {
  'use strict';
  if (typeof playClip513 !== 'function' || typeof coachPrefs !== 'function') return;

  var base = new URL('voice/moments/', document.baseURI);
  var indexP = null;
  var banks = {};
  var lastPlay = 0;
  // Local listening history, independent for each profile and coach. Advance only on playback.
  const recent = new Map();
  function historyFor(coach) {
    const key = profileStorageKey('myfit-voice-rotation-v1') + ':' + coach;
    if (!recent.has(key)) {
      let state;
      try { state = JSON.parse(localStorage.getItem(key)); } catch {}
      recent.set(key, {key, order:state?.order||{}, last:state?.last||[]});
    }
    return recent.get(key);
  }
  // Shared wording in the recorded scripts. Untranscribed live clips are
  // untagged: a source bank alone doesn't tell us which words were spoken.
  const phrases={
    marcus:{
      'm:personal-best':'hold up','p:personal-best':'hold up',
      'halfway-1':'stay on it','halfway-2':'stay on it',
      'last-reps-1':'last few','last-reps-3':'last few'
    },
    adrian:{
      'p:last-set':'mate','p:return-after-break':'mate','p:ten':'mate',
      'm:workout-start':'alright','halfway-2':'alright'
    },
    simone:{
      'm:last-set':'last set now','p:last-set':'last set now',
      'halfway-3':'rhythm','last-reps-2':'rhythm'
    },
    leah:{
      'm:personal-best':'lovely','m:return-after-break':'lovely','halfway-3':'lovely'
    },
    mason:{'halfway-1':'check your','last-reps-1':'check your'},
    priya:{'halfway-3':'take a moment','m:full-finish':'take a moment'},
    carlos:{'p:personal-best':'look at','halfway-3':'look at'},
    jasmine:{'p:return-after-break':'groove','last-reps-2':'groove'},
    kenji:{'m:workout-start':'moment','halfway-1':'moment'},
    rosa:{'p:last-set':'one set','last-reps-2':'one set'}
  };
  function select(coach, event, choices) {
    const h=historyFor(coach);
    const log=h.order[event]||[];
    const tag=key=>phrases[coach]?.[key]||'';
    // Avoid the previous clip first, then favour the least recently heard
    // phrase. A two-clip group must still rotate if both contain a tag.
    const free=choices.filter(k=>k!==log.at(-1));
    const pool=free.length?free:choices;
    const recency=k=>tag(k)?h.last.lastIndexOf(tag(k)):-1;
    const key=pool.slice().sort((a,b)=>recency(a)-recency(b)||log.indexOf(a)-log.indexOf(b))[0];
    return {key, played(){
      h.order[event]=log.filter(k=>k!==key).concat(key).slice(-10);
      h.last=h.last.concat(tag(key)).slice(-3);
      try { localStorage.setItem(h.key,JSON.stringify({order:h.order,last:h.last})); } catch {}
    }};
  }

  const liveGroups={
    'workout-start':['m:workout-start','l:workout-start-a','l:workout-start-b'],
    'resume':['l:resume-a','l:resume-b'],
    'rest':['m:rest','l:rest'],
    'personal-best':['m:personal-best','p:personal-best','l:personal-best'],
    'last-set':['m:last-set','p:last-set','l:band'],
    'effort-high':['m:effort-high','p:effort-high','l:band'],
    'full-finish':['m:full-finish','l:band'],
    'return-after-break':['m:return-after-break','p:return-after-break','l:band']
  };
  function chooseLive(coach,cue){
    const group=cue.replace(/-(a|b)$/,'');
    let options=liveGroups[group];
    if(group==='ten')options=coach==='marcus'?['m:ten','p:ten']:['p:ten'];
    if(!options)return null;
    if(coach==='marcus' && group==='last-set')options=options.concat('m:last-set-2','m:last-set-3','m:last-set-4');
    if(coach==='marcus' && group==='personal-best')options=options.concat('m:personal-best-2','m:personal-best-3');
    return select(coach,group,options);
  }


  /* Remember when any coach audio last started, so moments never stack on top of other cues. */
  var rawPlay = playClip513;
  playClip513 = function () { lastPlay = Date.now(); return rawPlay.apply(this, arguments); };

  function coachKey() { return String((character58()[0]) || '').split(' ')[0].toLowerCase(); }
  function mem() { return (S.coachMoments = S.coachMoments || { done: {} }); }
  function freq() { return coachPrefs().frequency || 'regular'; }

  function bankOf(id) {
    if (/^(workouts-|weeks-|month-|goal-weight)/.test(id)) return 'mile';
    if (/^(win-|focus-|closing)/.test(id)) return 'recap';
    return 'cues';
  }

  function getIndex() {
    if (!indexP) indexP = clipBlob514(new URL('index.json', base).href)
      .then(function (b) { return b.text(); }).then(JSON.parse)
      .catch(function () { indexP = null; return {}; });
    return indexP;
  }

  function has(idx, coach, id) { return !!(idx[coach] && idx[coach][bankOf(id)] && idx[coach][bankOf(id)][id]); }

  async function clip(coach, id) {
    var idx = await getIndex();
    if (!has(idx, coach, id)) return null;
    var bank = bankOf(id), key = coach;
    if (!banks[key]) {
      banks[key] = clipBlob514(new URL(key + '.bin', base).href).catch(function () { delete banks[key]; return null; });
    }
    var data = await banks[key];
    if (!data) return null;
    var r = idx[coach][bank][id];
    return r[0] + r[1] <= data.size ? data.slice(r[0], r[0] + r[1], 'audio/mpeg') : null;
  }

  function calm() {
    if (!coachPrefs().voice || document.hidden || secretaryTour) return false;
    if (document.querySelector('.orientation-shell')) return false;
    if (S.checkin518 && S.checkin518[today()] && S.checkin518[today()].ache === 'Pain') return false;
    if (!player513.paused || (window.speechSynthesis && window.speechSynthesis.speaking)) return false;
    return true;
  }

  /* Play one moment. opts.gap = minimum seconds since any coach audio. Resolves true when it started. */
  async function play(id, opts) {
    opts = opts || {};
    var coach = coachKey();
    if (!coach || !calm()) return false;
    if (Date.now() - lastPlay < (opts.gap || 0) * 1000) return false;
    var profile = activeProfileId, turn = voiceTurn513;
    var choice = typeof id==='string'?null:id;
    var blob = await clip(coach, choice?choice.key:id);
    if (!blob || profile !== activeProfileId || coach !== coachKey() || turn !== voiceTurn513 || !calm()) return false;
    if (Date.now()-lastPlay<(opts.gap||0)*1000 || (opts.valid && !opts.valid()))return false;
    try { await playClip513(blob,turn); } catch { return false; }
    if(profile!==activeProfileId || turn!==voiceTurn513 || coach!==coachKey())return false;
    if(choice)choice.played();
    return true;
  }

  function variant(base,n) {
    return select(coachKey(),base,Array.from({length:n},(_,i)=>base+'-'+(i+1)));
  }

  /* ---------- Workout cues ---------- */
  var session = { halfway: false, restCued: 0, restTen: 0 };
  function sessionReset() { session = { halfway: false, restCued: 0, restTen: 0 }; }

  function planStats() {
    var plan = livePlan(), total = 0, done = 0, remaining = 0;
    plan.forEach(function (row) {
      var sets = Number(row[1]) || 0, logged = loggedSetCount(S, today() + '|' + row[0]);
      total += sets; done += Math.min(sets, logged); remaining += Math.max(0, sets - logged);
    });
    return { total: total, done: done, remaining: remaining };
  }

  var rawEntryStart = entryStart;
  entryStart = function (mode) { if (mode === 'live') sessionReset(); return rawEntryStart.apply(this, arguments); };

  var rawSave = entrySave;
  entrySave = function () {
    var result = rawSave.apply(this, arguments);
    try {
      if (entryMode === 'live' && freq() !== 'essential' && !session.halfway) {
        var s = planStats();
        if (s.total >= 6 && s.remaining > 2 && s.done * 2 >= s.total) {
          session.halfway = true;
          /* wait a moment so a personal-best or last-set cue plays first, then add this only if the coach is quiet */
          setTimeout(function () { if (entryMode === 'live') play(variant('halfway', 3), { gap: 20 }); }, 2500);
        }
      }
    } catch (e) { if (window.console) console.warn('moments', e); }
    return result;
  };

  /* Rest timer: "last reps" when the rest ends before the final set of a move; "10 seconds" in Full mode. */
  setInterval(function () {
    try {
      if (entryMode !== 'live' || !restUntil || freq() === 'essential') return;
      var left = restUntil - Date.now();
      if (freq() === 'full' && left <= 10500 && left > 8500 && session.restTen !== restUntil) {
        session.restTen = restUntil;
        const end=restUntil; play('rest-10', {gap:8,valid:()=>entryMode==='live' && restUntil===end && end-Date.now()>8400});
      }
      if (left <= -900 && left > -4000 && session.restCued !== restUntil) { // after the rest timer's own beep (7.31.2)
        session.restCued = restUntil;
        var row = livePlan().find(function (r) { return r[0] === entryExercise; });
        if (!row) return;
        var sets = Number(row[1]) || 0;
        var left1 = sets - loggedSetCount(S, today() + '|' + entryExercise);
        if (sets >= 3 && left1 === 1 && planStats().remaining > 1) play(variant('last-reps', 3), { gap: 30 });
      }
    } catch (e) { /* stay silent */ }
  }, 1000);

  /* Timed holds: "10 seconds left" in Full mode. Counted from the timer's own start (5 second get-ready first). */
  if (window.timer551 && timer551._t && timer551._t.target) {
    var tm = null;
    function clearHold() { if (tm) { clearInterval(tm); tm = null; } }
    var s0 = timer551.start, p0 = timer551.pause, r0 = timer551.reset;
    timer551.start = function () {
      var t = null;
      try { t = timer551._t.target(); } catch (e) { }
      var r = s0.apply(this, arguments);
      clearHold();
      if (t && freq() === 'full') {
        var one = ((window.__tm551pick || {})[t.ex]) || t.lo, total = t.side ? one * 2 : one;
        if (total >= 25) {
          var acc = 0, t0 = Date.now(), run = true, said = false;
          tm = setInterval(function () {
            var el = acc + (run ? (Date.now() - t0) / 1000 : 0);
            if (!said && el >= 5 + total - 10) { said = true; clearHold(); play('hold-10', { gap: 8 }); }
          }, 500);
          tm._pause = function () { if (run) { acc += (Date.now() - t0) / 1000; run = false; } else { t0 = Date.now(); run = true; } };
        }
      }
      return r;
    };
    timer551.pause = function () { if (tm && tm._pause) tm._pause(); return p0.apply(this, arguments); };
    timer551.reset = function () { clearHold(); return r0.apply(this, arguments); };
  }

  /* ---------- Sunday recap ---------- */
  function weekDays(end) {
    var set = {};
    try {
      workoutHistory(S).forEach(function (row) {
        if (row.date <= end && row.date > addDays518(end, -7) && (strengthSets(row).length || Number(row.r && row.r.sets) > 0)) set[row.date] = 1;
      });
    } catch (e) { }
    return Object.keys(set).length;
  }

  function beatBest(end) {
    try {
      var from = addDays518(end, -6), before = {}, after = {}, lessB = {}, lessA = {};
      workoutHistory(S).forEach(function (row) {
        strengthSets(row).forEach(function (st) {
          var load = Number(st.load);
          if (!(load > 0)) return;
          if (row.date < from) before[row.name] = Math.max(before[row.name] || 0, load);
          else if (row.date <= end) after[row.name] = Math.max(after[row.name] || 0, load);
        });
        (row.a || []).forEach(function (st) { // 7.37.0 a higher box counts too, and less help from an assisted machine
          if (st.assist != null) {
            if (row.date < from) lessB[row.name] = Math.min(lessB[row.name] == null ? 9999 : lessB[row.name], st.assist);
            else if (row.date <= end) lessA[row.name] = Math.min(lessA[row.name] == null ? 9999 : lessA[row.name], st.assist);
          }
          if (!(st.height > 0)) return;
          if (row.date < from) before[row.name] = Math.max(before[row.name] || 0, st.height);
          else if (row.date <= end) after[row.name] = Math.max(after[row.name] || 0, st.height);
        });
      });
      return Object.keys(after).some(function (n) { return before[n] && after[n] > before[n]; }) || Object.keys(lessA).some(function (n) { return lessB[n] != null && lessA[n] < lessB[n]; });
    } catch (e) { return false; }
  }

  function stretchDays(end) {
    try {
      var from = addDays518(end, -6);
      return (S.train537.stretch || []).filter(function (l) { return l.d >= from && l.d <= end; }).length;
    } catch (e) { return 0; }
  }

  /* Returns the clip keys the recap button plays: pilot clips as-is, moments clips with an "m:" prefix. */
  async function recapKeys(week, coach) {
    var idx = await getIndex();
    if (!idx[coach] || !idx[coach].recap) return week.cues;
    var ab = (Math.floor(Date.parse(week.end) / 6048e5) % 2) + 1;
    var m = function (b) { return has(idx, coach, b + '-' + ab) ? 'm:' + b + '-' + ab : null; };
    var need = week.total > 0 ? week.total : 2;
    var done = weekDays(week.end) >= need && week.total > 0;
    var wins = [];
    if (week.cues.indexOf('sessions') >= 0) wins.push(coach==='marcus' && ab===2?'m:sessions-2':'sessions');
    if (done && weekDays(addDays518(week.end, -7)) >= need) wins.push(m('win-streak'));
    if (beatBest(week.end)) wins.push(m('win-best'));
    if (stretchDays(week.end) > 0) wins.push(m('win-cardio'));
    if (week.food >= 6) wins.push(m('win-food'));
    wins = wins.filter(Boolean).slice(0, 2);
    const opens=coach==='marcus'?['sunday','m:sunday','m:sunday-2','m:sunday-3']:['sunday','m:sunday'];
    var keys = [opens[Math.floor(Date.parse(week.end)/6048e5)%opens.length]].concat(wins);
    var focus;
    if (week.cues.indexOf('meals') >= 0) focus = ab===2?'m:meals':'meals';
    else if (week.total > 0 && week.food === 0) focus = m('focus-meals');
    else if (week.total === 0) focus = ab===2?'m:plan':'plan';
    else if (!done) focus = m('focus-repeat');
    else if (stretchDays(week.end) === 0) focus = m('focus-cardio');
    else focus = m(Math.floor(Date.parse(week.end) / 6048e5) % 4 < 2 ? 'focus-session' : 'focus-sleep');
    keys.push(focus || (week.cues.indexOf('plan') >= 0 ? 'plan' : null));
    keys.push(m('closing'));
    return keys.filter(Boolean);
  }

  /* ---------- Milestones ---------- */
  function workoutDays() {
    var days = {};
    workoutHistory(S).forEach(function (row) {
      if (strengthSets(row).length || Number(row.r && row.r.sets) > 0) days[row.date] = 1;
    });
    return Object.keys(days).sort();
  }

  function streakWeeks() {
    /* consecutive Sunday-ending weeks that met the minimum (2 workout days); an unfinished current week doesn't break it */
    var need = 2, dow = new Date(today() + 'T12:00:00').getDay();
    var end = addDays518(today(), dow === 0 ? 0 : 7 - dow), count = 0;
    if (weekDays(end) < need) end = addDays518(end, -7);
    for (var i = 0; i < 20; i++, end = addDays518(end, -7)) {
      if (weekDays(end) >= need) count++; else break;
    }
    return count;
  }

  /* Which milestone (if any) was just earned and not yet heard. Marked done only after it really plays. */
  function pick(count, days) {
    var done = mem().done, d = workoutDays();
    if ([250,100,50,25].includes(count) && !done['w'+count] && !(S.coachAudioMilestones||[]).includes(count)) return 'workouts-' + count;
    if (streakWeeks() >= 12 && !done.w12) return 'weeks-12';
    if (streakWeeks() >= 4 && !done.w4) return 'weeks-4';
    if (d.length >= 8 && d[0] <= addDays518(today(), -30) && !done.m1) return 'month-1';
    return null;
  }

  function doneKey(id) {
    return { 'weeks-12': 'w12', 'weeks-4': 'w4', 'month-1': 'm1', 'goal-weight': 'goal' }[id] || id.replace('workouts-', 'w');
  }

  async function playMilestone(id) {
    const profile=activeProfileId;
    var ok = await play(id, { gap: 0 });
    if(profile!==activeProfileId)return true;
    if (ok) { mem().done[doneKey(id)] = 1; if(id==='weeks-12')mem().done.w4=1; save(); }
    return ok;
  }

  /* Goal weight reached: a tap-only card (never plays by itself). */
  function goalReached() {
    try { var g = goalStatus518(); return g && g.kind === 'weight' && g.reached; } catch (e) { return false; }
  }

  var rawRender = render;
  render = function () {
    var result = rawRender.apply(this, arguments);
    try {
      var app = document.getElementById('app');
      if (!app || secretaryTour || app.querySelector('.orientation-shell')) return result;
      if ((tab === 'Dashboard' || tab === 'Goals') && coachPrefs().voice && goalReached() && !mem().done.goal &&
          !document.getElementById('goalMoment584')) {
        getIndex().then(function (idx) {
          if (!has(idx, coachKey(), 'goal-weight') || document.getElementById('goalMoment584')) return;
          var card = document.createElement('section');
          card.id = 'goalMoment584';
          card.innerHTML = '<h3>You reached your goal weight</h3><p>Your coach has something to say.</p>';
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = 'Hear your coach';
          b.onclick = function () { playMilestone('goal-weight').then(function () { card.remove(); }); };
          card.appendChild(b);
          app.prepend(card);
        });
      }
    } catch (e) { }
    return result;
  };

  window.coachMoments = { chooseLive:chooseLive, clip: clip, play: play, recapKeys: recapKeys, pick: pick, playMilestone: playMilestone };
})();
