/* MyFit 7.14.0 - One nudge at a time.
   Today shows one prompt at a time. What can't wait (1, 2 and welcome back) goes right under what's next; the others go
   after the rest of today's list (7.49.0). What shows, in order:
     1. time-sensitive: move meat to the fridge tonight, then an easier session when today's check-in was low (7.47.0,
        progress745.js; before the two below since 7.52.1, as it matters most just before a workout);
     2. a meal or workout check-in, then the coach's reminder for that time of day (7.46.1; it used to be put above the
        logo, where it stayed and pushed the page down);
     3. one more a day: welcome back, the Sunday note or the weekly weigh-in (staying746.js), else a suggestion: a goal
        date that can't work, a training day that keeps getting missed, a level-up, a meal-time change.
        (Up to three cards used to sit above the page's title, with the workout below the first screen.)
   Once the day's suggestion is answered or put off, the next one waits until tomorrow. "Not now" rests a
   suggestion for a week; it stays on the Coach tab, which opens one and keeps any others a tap away.
   While a card is up, the coach button in the header doesn't pulse as well.
   The doctor warning, the shift line and the update banner are not nudges and always show. */
(function () {
  'use strict';
  if (window.nudge714) return;
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var E = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var REST = 7; // days a suggestion rests after "Not now"
  function store() { var n = S.nudge714 = S.nudge714 || {}; n.snooze = n.snooze || {}; return n; }
  function plus(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dateKey(d); }
  function dateKey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function resting(key) { var u = store().snooze[key]; return !!u && u > today(); }

  /* ---------- suggestions, most useful first ---------- */
  function suggestions() {
    var o = goalCard() ? [goalCard()] : [], m = safe(function () { return adapt780.skipped(); }, null), l = safe(function () { return growth770.offer(); }, null), t = safe(function () { return myday5924.suggestion(); }, null);
    if (m) o.push({ key: 'missed:' + m.from, coach: 'ad780skip', title: DAY[m.from] + 's keep getting missed', text: 'That workout was missed in ' + m.miss + ' of the last ' + m.weeks + ' weeks. Let\u2019s make the plan fit your week.' });
    if (l) o.push({ key: 'level:' + l.to, coach: 'gr770', title: 'You\u2019ve earned a new level', text: 'Your training shows you\u2019re ready for a step up.' });
    if (window.myday5924 && myday5924.fitNow && myday5924.fitNow()) o.push({ key: 'time:fit', node: 'learn5924' });
    else if (t) o.push({ key: 'time:' + t.slot, node: 'learn5924' });
    if (kcalCard()) o.push(kcalCard());
    if (daysCard()) o.push(daysCard());
    if (tourCard()) o.push(tourCard());
    if (kitchenCard()) o.push(kitchenCard());
    if (runsCard()) o.push(runsCard());
    if (lookCard()) o.push(lookCard());
    if (sceneCard()) o.push(sceneCard());
    if (focusCard()) o.push({ key: FOCUS, open: 'nudge714.focus()', act: 'See body map', title: 'Is there an area you\u2019d like to work on?', text: 'Tap it on the body map and choose build up, tone or slim down. Your coach will build it into your training.' });
    return o;
  }
  /* 7.32.0 body focus, once, for people who set up the app before Maya explained the body map there. */
  var FOCUS = 'focus:map';
  function focusCard() {
    var n = store(), b = S.bodyFocus700 || {}, last = (n.last || {})[FOCUS];
    if (!window.bodyFocus700 || n.focus || (last && last !== today())) return false;
    return !Object.keys(b.parts || {}).length && !(b.build || []).length && !(b.lose || []).length;
  }
  /* 7.47.0 a goal date saved before the app had a limit (realistic747.js) */
  function goalCard() {
    var x = window.realistic747 && safe(function () { return realistic747.goal(); }, null); if (!x) return null;
    return { key: 'goal', open: 'realistic747.moveGoal()', act: !x.never && x.o.need <= 104 ? 'Use the new date' : 'Change my goal', title: x.never ? x.title : 'Your goal needs more time', text: x.text };
  }
  function focusDone() { store().focus = 1; }
  function focus() { focusDone(); save(); bodyFocus700.open(); }
  if (typeof setupFinish596 === 'function') {
    var finish = setupFinish596;
    // Maya's tour opens right after setup, so its card waits until the next day
    setupFinish596 = function () { if (!safe(function () { return setup596().completed; }, true)) { safe(focusDone); store().look = 1; safe(function () { if (readProfilePreference('myfit-tour') !== 'done') writeProfilePreference('myfit-tour', today()); }); } return finish.apply(this, arguments); };
  }
  /* 7.33.0 Maya's tour, once, for people who haven't seen it to the end: not on the day they left it. */
  var TOUR = 'tour';
  function tourCard() {
    var n = store(), last = (n.last || {})[TOUR], t = window.mayaTour732, at = t && t.toured ? t.toured() : 'done';
    if (document.getElementById('mt-root') || n.tour || at === 'done' || at === today() || (last && last !== today())) return null;
    var left = t.left();
    return { key: TOUR, from: 'From Maya', open: 'nudge714.tour()', act: left ? 'Carry on' : 'Take the tour', title: left ? 'Finish the tour' : 'See everything you can do here',
      text: left ? 'You stopped at ' + left + '. Finish the tour so you don\u2019t miss anything that\u2019s here for you.' : 'My tour is the best way to find out what\u2019s here for you. It takes about ' + t.minutes() + ' minutes, and you can stop and carry on any time.' };
  }
  function tourDone() { store().tour = 1; }
  /* 7.34.0 My kitchen, once, for people who left it for later in setup or joined before setup asked. */
  var KITCHEN = 'kitchen';
  function kitchenCard() {
    var n = store(), last = (n.last || {})[KITCHEN], k = S.kit734 || {};
    if (!window.kitchen734 || n.kitchen || k.done || k.later === today() || (last && last !== today())) return null;
    return { key: KITCHEN, from: 'From Maya', open: 'nudge714.kitchen()', act: 'Set up my kitchen', title: 'What\u2019s in your kitchen?', text: 'Tap what\u2019s in your freezer, fridge and cupboards. Your grocery list leaves it off, and your meals can use it first.' };
  }
  /* 7.35.0 Training days, once, for people who set up when the app asked only how many. */
  var DAYS = 'days';
  function daysCard() {
    var n = store(), last = (n.last || {})[DAYS], T = window.traindays735;
    if (!T || n.days || T.own() || T.picked() || !safe(function () { return setup596().completed; }, false) || (last && last !== today())) return null;
    var j = safe(function () { return kitchen734.joined(); }, ''); if (!j || j >= today()) return null;
    return { key: DAYS, open: 'nudge714.days()', act: 'Pick my days', title: 'Do your training days suit you?', text: 'Your workouts are on ' + T.names(T.current()) + '. You can pick other days, and set different hours for weekends.' };
  }
  function days() { store().days = 1; save(); myday5924.open(); safe(function () { document.querySelector('#sheet517 .td735-fold').open = true; }); }
  /* 7.38.0 Looks, once, for people who set up before setup asked. */
  var LOOK = 'look';
  function lookCard() {
    var n = store(), last = (n.last || {})[LOOK], j = safe(function () { return kitchen734.joined(); }, '');
    if (!window.looks738 || n.look || looks738.chosen() || !j || j >= today() || (last && last !== today())) return null;
    return { key: LOOK, open: 'looks738.open()', act: 'Pick a look', title: 'Make the app yours', text: 'Pick a look from sports, music, lifestyle and more. Every button stays where it is.' };
  }
  /* 7.64.0 The scenes their workouts have already earned, once (scenes764.js) */
  function sceneCard() {
    var last = (store().last || {}).scene; if (!window.scenes764 || last && last !== today()) return null;
    return safe(function () { return scenes764.card(); }, null);
  }
  /* 7.48.1 Calories, once, for people whose plan was above what they need (leastfood.js) */
  var KCAL = 'kcal';
  function kcalCard() {
    var n = store(), last = (n.last || {})[KCAL], j = safe(function () { return kitchen734.joined(); }, '');
    if (n.kcal || !window.leastFood748 || !j || j >= today() || (last && last !== today()) || !safe(function () { return setup596().completed; }, false)) return null;
    var now = safe(function () { return targets()[0]; }, 0), was = safe(function () { return leastFood748.asBefore(function () { return targets()[0]; }); }, 0), f = function (x) { return x.toLocaleString('en-CA'); };
    if (!(now > 0) || Math.abs(was - now) < 50) return null;
    var cut = safe(function () { return S.profile.goal; }, '') === 'cut', up = now > was;
    return { key: KCAL, open: 'nudge714.kcal()', act: 'See my calories', title: 'Your calories are now ' + f(now) + ' a day', text: up ? 'It was ' + f(was) + '. You\u2019re under a healthy weight for your height, so your plan no longer goes below what you burn.' : 'It was ' + f(was) + ', which was too high for you to ' + (cut ? 'lose weight steadily' : 'keep your weight steady') + '. Your meals and grocery list follow the new number.' };
  }
  function kcal() { store().kcal = 1; save(); openMainTab('Goals'); }
  /* 7.48.0 Runs, once, for people whose run goal had no run days: their week changed, so they are told what and why. */
  var RUNS = 'runs';
  function runsCard() {
    var n = store(), last = (n.last || {})[RUNS], j = safe(function () { return kitchen734.joined(); }, '');
    if (n.runs || !j || j >= today() || (last && last !== today()) || !safe(function () { return setup596().completed && c537._t.weekPlan().chose; }, false)) return null;
    var now = safe(function () { return c537._t.runDays(); }, 0), was = safe(function () { return c537._t.runDays(true); }, 0); if (!(now > was)) return null;
    var p = c537._t.weekPlan().plan, d = p.filter(function (x) { return x.runKm; }).map(function (x) { return FULL[x.i]; }), l = p.filter(function (x) { return x.main === 'S'; }).length;
    return { key: RUNS, open: 'nudge714.runs()', act: 'See my week', title: 'Your week has ' + (now === 1 ? 'a run' : now + ' runs') + ' now', text: 'Your run goal ' + (was ? 'needed more days' : 'had no days of its own') + '. You run on ' + (d.length > 1 ? d.slice(0, -1).join(', ') + ' and ' + d[d.length - 1] : d[0]) + ' and lift on ' + l + ' days.' };
  }
  var FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  function runs() { store().runs = 1; save(); tab = 'Planner'; render(); safe(function () { openPlannerSection517('Workouts'); }); }
  function kitchen() { store().kitchen = 1; save(); kitchen734.open(); }
  function tour() { tourDone(); save(); mayaTour732.start(); }
  /* Longest unseen first, so one that is ignored can't keep the others from showing. */
  function turns(list) {
    var l = store().last || {};
    return list.map(function (x, i) { return [l[x.key] || '', i, x]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]; }).map(function (x) { return x[2]; });
  }
  /* The one suggestion for today, or null. */
  function pick() {
    var all = suggestions(), sh = store().shown;
    if (sh && sh.date === today()) return all.filter(function (x) { return x.key === sh.key && !resting(x.key); })[0] || null;
    return turns(all).filter(function (x) { return !resting(x.key); })[0] || null;
  }
  function mark(key) {
    var n = store(); if (n.shown && n.shown.date === today() && n.shown.key === key) return;
    n.shown = { date: today(), key: key }; (n.last = n.last || {})[key] = today(); safe(function () { save(); });
  }
  function later(key) {
    var n = store(), t = today(), urgent = /^thaw/.test(key);
    Object.keys(n.snooze).forEach(function (k) { if (n.snooze[k] <= t) delete n.snooze[k]; });
    n.snooze[key] = plus(t, urgent ? 1 : REST);
    if (key === FOCUS) focusDone();
    if (key === TOUR) tourDone();
    if (key === KITCHEN) store().kitchen = 1;
    if (key === DAYS) store().days = 1;
    if (key === LOOK) store().look = 1;
    if (key === RUNS) store().runs = 1;
    if (key === KCAL) store().kcal = 1;
    if (!n.shown || n.shown.date !== t) n.shown = { date: t, key: key };
    save(); render();
  }
  function options(id) {
    tab = 'Coach'; render();
    var c = document.getElementById(id); if (c) c.scrollIntoView({ block: 'center' });
  }

  /* A check-in that has been answered by logging the meal or workout goes away by itself. */
  var seen = null;
  function checkinOpen() {
    var c = typeof openCheckin514 !== 'undefined' ? openCheckin514 : null;
    if (!c) { seen = null; return false; }
    var meals = safe(function () { return (S.meals[today()] || []).filter(function (x) { return !x.drink5326; }).length; }, 0), id = today() + c.key + safe(function () { return activeProfileId; }, '');
    if (!seen || seen.id !== id) seen = { id: id, meals: meals };
    if (c.kind === 'meal-check-in' ? meals > seen.meals : safe(function () { return workDone522(today()); }, false)) { openCheckin514 = null; seen = null; return false; }
    /* 7.58.0 the meal it asks about has been logged since (at another time than planned), or is what's next, with its own "I ate this" */
    var slot = { meal0: 'Breakfast', meal2: 'Lunch', meal4: 'Dinner' }[c.key];
    if (slot && safe(function () { return (S.meals[today()] || []).some(function (x) { return x.planSlot === today() + '|' + slot; }); }, false)) { openCheckin514 = null; seen = null; return false; }
    if (slot && document.querySelector('#rdNext .rd-next [onclick="plannedEat(\'' + slot + '\')"]')) return false;
    return true;
  }

  /* ---------- drawing ---------- */
  function adopt(node, eyebrow, key) {
    node.classList.add('rd-card', 'nd714');
    if (eyebrow && !node.querySelector('.rd-eyebrow')) node.insertAdjacentHTML('afterbegin', '<small class="rd-eyebrow">' + E(eyebrow) + '</small>');
    if (key) node.insertAdjacentHTML('beforeend', '<button class="rd-secondary" onclick="nudge714.later(\'' + E(key) + '\')">Not now</button>');
    return node;
  }
  function own(x) {
    var s = document.createElement('section'); s.className = 'rd-card nd714'; s.setAttribute('data-key', x.key);
    s.innerHTML = '<small class="rd-eyebrow">' + (x.from || 'From your coach') + '</small><h3>' + E(x.title) + '</h3><p>' + E(x.text) + '</p>' +
      '<div class="rd-actions"><button class="rd-primary" onclick="' + (x.open || "nudge714.options('" + x.coach + "')") + '">' + (x.act || 'See options') + '</button>' +
      '<button class="rd-secondary" onclick="nudge714.later(\'' + E(x.key) + '\')">Not now</button></div>';
    return s;
  }
  function ownPick() { return [goalCard(), tourCard(), kitchenCard()].filter(function (x) { return x && !resting(x.key); })[0] || null; }
  /* The coach's daily reminder (morning, meal, training, evening): S.nudge714.remind = { d: day, at: ms, k: kind, m: words,
     n: meals logged by then }. It goes when "Got it" is tapped, once it is answered, after two hours, or the next day. */
  var REMIND = { morning: 'Your morning briefing', meal: 'Meal reminder', workout: 'Training reminder', evening: 'Evening check-in' };
  function mealCount() { return safe(function () { return (S.meals[today()] || []).filter(function (x) { return !x.drink5326; }).length; }, 0); }
  function remind(kind, text) {
    if (!text) return;
    store().remind = { d: today(), at: Date.now(), k: kind, m: String(text), n: mealCount() }; safe(function () { save(); });
    if (safe(function () { return tab === 'Home' && !secretaryTour; }, false)) place();
  }
  function reminder() {
    var r = store().remind; if (!r) return null;
    var gone = r.d !== today() || Date.now() - r.at > 72e5 || (r.k === 'meal' && mealCount() > r.n) || (r.k === 'workout' && safe(function () { return workDone522(today()); }, false));
    if (gone) { delete store().remind; return null; }
    return r;
  }
  function gotIt() { delete store().remind; save(); render(); }
  /* 7.58.0 what has been logged is in the numbers just below */
  function words(m) { return m.replace(/\s*[\d.,]+ kcal and [\d.,]+ g protein logged today\./, '').trim() || m; }
  function remindCard(r) {
    var s = document.createElement('section'); s.className = 'rd-card nd714'; s.setAttribute('data-key', 'remind'); s.setAttribute('role', 'status');
    s.innerHTML = '<small class="rd-eyebrow">From your coach</small><h3>' + (REMIND[r.k] || 'Reminder') + '</h3><p>' + E(words(r.m)) + '</p><div class="rd-actions"><button class="rd-primary" onclick="nudge714.gotIt()">Got it</button></div>';
    return s;
  }
  function card(cls, h) { var s = document.createElement('section'); s.className = 'rd-card nd714 ' + cls; s.innerHTML = '<small class="rd-eyebrow">From your coach</small>' + h; return s; }
  /* welcome back, Sunday note, weigh-in: the first that is due, and nothing else that day once it's answered. A weigh-in left
     unanswered yesterday lets a suggestion have today. */
  function staying() {
    var list = window.staying746 && staying746.cards ? safe(function () { return staying746.cards(); }, []) : [], sh = store().shown, t = today();
    if (sh && sh.date === t) list = list.filter(function (x) { return 'stay:' + x[0] === sh.key; });
    else if (list.length && list[0][0] === 'wi' && (store().last || {})['stay:wi'] === plus(t, -1) && suggestions().some(function (x) { return !resting(x.key); })) list = [];
    if (!list.length) return null;
    mark('stay:' + list[0][0]); return card('s746-' + list[0][0], list[0][1]);
  }
  function homeCard(app) {
    var th = app.querySelector(':scope > .th582'), thaw = 'thaw:' + today();
    if (th && !resting(thaw)) return adopt(th, 'Tonight', thaw);
    var open = checkinOpen(), ci = app.querySelector(':scope > .checkin514'), warn = app.querySelector('.hc680-warn');
    // "loading": the files with the more important messages aren't in yet
    var ez = !warn && document.readyState !== 'loading' && window.progress745 && progress745.offer ? safe(function () { return progress745.offer(); }, '') : ''; if (ez) return card('p745', ez);
    if (open && ci) {
      // The old Reschedule button opened a panel that is folded away in this layout.
      var rs = ci.querySelector('[onclick*="reschedule"]'); if (rs) rs.setAttribute('onclick', 'closeCheckin514();openWorkoutSchedule()');
      if (/^(meal|workout)$/.test((store().remind || {}).k)) delete store().remind; // the check-in already asks
      var of = { meal0: 'Breakfast', meal2: 'Lunch', meal4: 'Dinner' }[openCheckin514.key]; // the recorded words don't say which meal
      return adopt(ci, (of || 'Workout') + ' check-in');
    }
    var rm = reminder(); if (rm) return remindCard(rm);
    if (warn || document.readyState === 'loading') return null;
    var st = staying(); if (st) return st;
    // without a coach there are no suggestions, but Maya's tour and My kitchen are not the coach's
    var own1 = safe(function () { return coachLevel630.level(); }, '') === 'own', x = own1 ? ownPick() : pick(), sh = store().shown; if (!x) return null;
    if (own1 && sh && sh.date === today() && sh.key !== x.key) return null; // one a day here too
    var n = x.node ? document.getElementById(x.node) : null;
    if (x.node && !n) return null;
    mark(x.key);
    return n ? adopt(n) : own(x);
  }
  function home(app) {
    var box = app.querySelector(':scope > .rd-home'), wo = box && box.querySelector('.rd-today-wo, .wn-wo'), top = document.getElementById('rdNext');
    if (!wo || !top) return;
    var ln = window.progress745 && progress745.line ? safe(function () { return progress745.line(); }, '') : '', at = wo.querySelector('.rd-actions');
    if (ln && at && !wo.querySelector('.p745l')) at.insertAdjacentHTML('beforebegin', '<p class="rd-sub p745l">' + ln + '</p>'); // a lighter day or week 1 is said on the workout itself
    if (box.querySelector('.nd714')) return;
    // 7.49.0 what can't wait (tonight's thaw, a check-in, a reminder, an easier session, welcome back) goes under what's next; the rest after today's list
    var c = homeCard(app), now = c && (c.matches('.th582, .checkin514, .p745, .s746-wb') || c.getAttribute('data-key') === 'remind');
    if (!c) return;
    // 7.58.0 in the coach's place, so there is one thing from the coach at a time; the rest, as before, after today's list
    var say = document.getElementById('rdCoach');
    if (now && say) { var f = say.querySelector('img'), src = f ? f.src : redesign596.face(); say.textContent = ''; if (src) say.style.setProperty('--td-face', 'url("' + src + '")'); say.appendChild(c); }
    else (now ? top : document.getElementById('rdRest') || top).after(c);
  }
  /* Coach: one suggestion open, any others one tap away, so nothing is out of reach. */
  function coach(app) {
    var all = suggestions(), cards = all.filter(function (x) { return x.coach && document.getElementById(x.coach); }); if (!cards.length || app.querySelector('.nd715-more')) return;
    var sh = store().shown, now = sh && sh.date === today() ? sh.key : '';
    var answered = /^(missed|level)/.test(now) && !all.some(function (x) { return x.key === now; });
    var keep = answered ? null : cards.filter(function (x) { return x.key === now; })[0] || turns(cards).filter(function (x) { return !resting(x.key); })[0] || cards[0];
    var rest = cards.filter(function (x) { return x !== keep; });
    if (rest.length) {
      var d = document.createElement('details'), last = document.getElementById(cards[cards.length - 1].coach);
      d.className = 'rd-card nd715-more'; d.innerHTML = '<summary>' + rest.length + (keep ? ' more' : '') + ' suggestion' + (rest.length > 1 ? 's' : '') + '</summary>';
      (keep ? document.getElementById(keep.coach) : last).insertAdjacentElement('afterend', d);
      rest.forEach(function (x) { d.appendChild(document.getElementById(x.coach)); });
    }
    if (keep && !now) mark(keep.key);
  }
  function place() {
    var app = document.getElementById('app'); if (!app || typeof tab === 'undefined') return;
    if (tab === 'Home') safe(function () { home(app); });
    if (tab === 'Coach') safe(function () { coach(app); });
    safe(function () { updateFab522(); });
  }

  /* No pulsing coach button on top of a card that is already asking something. */
  if (typeof updateFab522 === 'function') {
    var f0 = updateFab522;
    window.updateFab522 = updateFab522 = function () {
      var x = f0.apply(this, arguments);
      if (document.querySelector('#app .nd714, #app #gr770, #app #ad780skip, #app #fl711 .rd-primary')) {
        var b = document.getElementById('ask517'), h = document.getElementById('hint522');
        if (b) { b.classList.remove('nudge522'); var d = b.querySelector('.dot522'); if (d) d.remove(); }
        if (h) h.remove();
      }
      return x;
    };
  }
  var r0 = render;
  window.render = render = function () { var x = r0.apply(this, arguments); safe(place); return x; };

  document.head.insertAdjacentHTML('beforeend', '<style>#app .nd714 .p745-b,#app .nd714 .s746-b{display:grid;gap:8px}#app .nd714 .p745-b button,#app .nd714 .s746-b button{margin:0;width:100%;min-height:48px;font-size:17px}#app .p745l{margin:0 0 10px}#app .p745l .p745-u{display:inline;width:auto;min-height:0;margin:0 0 0 4px;padding:8px 6px;background:none;border:0;color:inherit;text-decoration:underline;font-size:inherit;font-weight:700}#app .nd714{border:1px solid var(--k-3f8f4e,#3f8f4e);color:var(--rd-text)}#app .nd714 h3{margin:4px 0 6px;font-size:20px;color:var(--rd-text)}#app .nd714 p{margin:4px 0 12px;font-size:16px;line-height:1.45}' +
    '#app .nd714>small:not(.rd-eyebrow){color:var(--rd-accent);font-weight:800;font-size:13px}#app .nd714>button{width:100%;margin:8px 0 0}#app .nd714 .grid>button:last-child:nth-child(odd){grid-column:1/-1}#app .nd715-more>section{margin:12px 0 0}#app .fl711-more summary,#app .nd715-more summary{min-height:44px;display:flex;align-items:center;color:var(--k-a5ef91,#a5ef91);font-weight:700;cursor:pointer}</style>');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { safe(place); });
  window.nudge714 = { focus: focus, tour: tour, kitchen: kitchen, days: days, runs: runs, kcal: kcal, pick: pick, suggestions: suggestions, later: later, options: options, place: place, remind: remind, gotIt: gotIt };
  safe(place);
})();
