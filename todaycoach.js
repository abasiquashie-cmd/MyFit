/* Rep Your World - What your coach says on Today (7.58.0).
   One short sentence of advice for this moment, from the plan as it is: what is next, when training is, what has been logged.
   Each of the seven coaching styles has its own words; the facts in them are worked out here and never made up:
   {n} the coming workout, {t} its time, {p} the protein in the meal on top, {m} that meal, {s} and {st} the snack before
   training and its time, {w} and {wg} water so far and its goal, {l} sets left, {tm} tomorrow's workout.
   How hard to work is always the coach's own rule (coachMethod730.effort), word for word, so it can't disagree with the plan.
   Pain and a rough check-in come before everything. Nothing is shown to people who go without a coach.
   All the words are in SAY: a line for each style, in the order of coachMethod730.style(). Keep them to about 75 letters. */
(function () {
  'use strict';
  if (window.todayCoach758) return;
  function safe(f, d) { try { var v = f(); return v == null ? d : v; } catch (e) { return d; } }
  //        0 Beast, 1 Drill Sergeant, 2 Athlete, 3 Scientist, 4 Personal Trainer, 5 Cheerleader, 6 Zen
  var SAY = {
    // a meal is next and training comes later today: nothing else to eat in between
    fuel: ['This is your fuel for {n} at {t}. Eat all of it.', 'Eat now. {n} is at {t}.', 'This meal powers {n} at {t}. Eat it now so it has time to settle.', 'Eating now gives you energy for {n} at {t}.', 'This meal is your energy for {n} at {t}.', 'Yum, and good energy for {n} at {t}!', 'Eat slowly. This carries you to {n} at {t}.'],
    // the same, with the day's snack still to come before training
    snack: ['Eat the {st} snack too. You\u2019ll need it for {n} at {t}.', 'Next orders: snack at {st}, {n} at {t}.', 'Top up with your {st} snack. {n} is at {t}.', 'Your {st} snack tops up your energy for {n} at {t}.', 'Eat your {st} snack too. It fuels {n} at {t}.', 'Save room for your {st} snack. It helps at {n} later!', 'A snack at {st} will keep you steady for {n} at {t}.'],
    // breakfast on a training day
    morning: ['{p} g of protein to start. {n} at {t}. Be ready.', '{p} g of protein now. {n} at {t}. Stay on schedule.', 'Start with {p} g of protein. You train at {t}.', '{p} g of protein now helps you reach today\u2019s target. {n} is at {t}.', 'Get your {p} g of protein in now. You train at {t}.', 'Great way to start: {p} g of protein. {n} is at {t}!', 'Begin gently and eat well. {n} is at {t}.'],
    // the workout is next: an opener, then the coach's effort rule
    work: ['Warm up, then give it everything you planned.', 'Warm up first. No skipping.', 'Warm up until you move well.', 'Warm up first, then log each set.', 'Start light and add weight as you go.', 'You\u2019ve got this. Warm up first!', 'Arrive, breathe, and warm up slowly.'],
    easy: ['Easy day. Move, then recover.', 'Light duty today. Still show up.', 'Keep it easy today so you\u2019re fresh next time.', 'Easy movement helps you recover. Keep it comfortable.', 'Nothing hard today. Just get moving.', 'A little movement counts. Enjoy it!', 'Move gently and notice your breath.'],
    cardio: ['Warm up for a few minutes, then push the pace.', 'Warm up, find your pace and hold it.', 'Build up for a few minutes, then hold a steady pace.', 'Start easy. Your heart rate takes a few minutes to settle.', 'Start easy for a few minutes, then settle into a steady pace.', 'Start easy, put on a good song and go!', 'Start slowly and let your breath set the pace.'],
    part: ['{l} sets left. Finish what you started.', '{l} sets left. Carry on.', '{l} sets to go. Keep the quality up.', '{l} sets left to complete today\u2019s plan.', '{l} sets left. Pick up where you stopped.', 'Only {l} sets to go. So close!', '{l} sets left. Return when you\u2019re ready.'],
    // training is done and a meal is next
    after: ['Work\u2019s done. Now {p} g of protein to build on it.', 'Good work. Now eat: {p} g of protein.', 'Good session. This {m} starts your recovery: {p} g of protein.', 'Training is logged. {p} g of protein now supports recovery.', 'Good work today. {p} g of protein in this {m} helps you recover.', 'You did it! Enjoy this {m}. You earned it.', 'Well done. Rest, and enjoy this {m}.'],
    afterLight: ['Work\u2019s done. Now refuel.', 'Good work. Now eat on schedule.', 'Good session. Eat now and recover.', 'Training is logged. Eating now supports recovery.', 'Good work today. This {m} helps you recover.', 'You did it! Enjoy this {m}. You earned it.', 'Well done. Rest, and enjoy this {m}.'],
    rest: ['Rest day. This is when you grow.', 'Rest is an order today. An easy walk is fine.', 'Recover well today so you\u2019re ready for the next one.', 'Muscle is repaired on rest days. Keep today easy.', 'Rest is when you get stronger. An easy walk is plenty today.', 'Rest is progress too. Enjoy your day!', 'Let today be quiet. A slow walk is enough.'],
    open: ['Got 20 minutes? That still counts.', '{n} isn\u2019t logged. Do it, or log it.', '{n} is still open. A short session keeps you on track.', '{n} isn\u2019t logged yet. A shorter session still counts.', 'If you still have time, the 20-minute version of {n} counts.', 'Got time for a short one? Every bit counts!', 'If it feels right, a short session is still open.'],
    water: ['Water is at {w} of {wg} ml. Drink up.', 'Water: {w} of {wg} ml. Fix that.', 'You\u2019re at {w} of {wg} ml of water. Have a glass with this.', 'Water is at {w} of {wg} ml. Add a glass with this meal.', 'Water is at {w} of {wg} ml. Have a glass with this meal.', 'Time for a big glass of water! You\u2019re at {w} of {wg} ml.', 'Pause for a glass of water. You\u2019re at {w} of {wg} ml.'],
    night: ['Done. Now sleep. {tm} tomorrow.', 'Day complete. Lights out on time. {tm} tomorrow.', 'Sleep is part of training. {tm} is tomorrow.', 'Good sleep helps you recover before {tm} tomorrow.', 'Nice day. A good night\u2019s sleep sets up {tm} tomorrow.', 'What a day! Sleep well. {tm} tomorrow!', 'The day is complete. Rest well before {tm} tomorrow.'],
    nightRest: ['Done. Tomorrow you rest and grow.', 'Day complete. Tomorrow is a rest day.', 'Good day. Tomorrow is for recovery.', 'Everything is logged. Tomorrow is a rest day.', 'Nice day. Tomorrow you get to rest.', 'What a day! Tomorrow you get to rest!', 'The day is complete. Tomorrow, rest.'],
    recover: ['You checked in worn out. Go lighter today. That\u2019s the smart move.', 'You checked in worn out. Lighter session or rest. Your call.', 'You checked in tired. Go lighter today, or rest.', 'Your check-in points to low recovery. A lighter day makes sense.', 'You checked in tired, so take it easier today or rest.', 'You checked in tired. Be kind to yourself and take it easier today.', 'You checked in tired. Let today be softer, or rest.']
  };
  /* 7.61.0 the Coach page has no meal above the sentence, so there it is named */
  var NAMED = {
    fuel: ['Your {m} is fuel for {n} at {t}. Eat all of it.', 'Eat your {m} now. {n} is at {t}.', 'Your {m} powers {n} at {t}. Eat it in time for it to settle.', 'Your {m} gives you energy for {n} at {t}.', 'Your {m} is your energy for {n} at {t}.', 'Your {m} is good energy for {n} at {t}!', 'Eat your {m} slowly. It carries you to {n} at {t}.'],
    snack: ['Eat your {st} snack. You\u2019ll need it for {n} at {t}.', 'Next orders: snack at {st}, {n} at {t}.', 'Top up with your {st} snack. {n} is at {t}.', 'Your {st} snack tops up your energy for {n} at {t}.', 'Eat your {st} snack. It fuels {n} at {t}.', 'Save room for your {st} snack. It helps at {n} later!', 'A snack at {st} will keep you steady for {n} at {t}.']
  };
  function named(s) { return s.replace(/\bThis \{m\}/g, 'Your {m}').replace(/\bthis \{m\}/g, 'your {m}').replace(/with this meal|with this\b/g, 'with your {m}'); }
  function low(s) { return String(s).charAt(0).toLowerCase() + String(s).slice(1); }
  var STOP = 'You reported pain. Stop anything that hurts, and see a doctor or physio if it stays.';
  function style() { return Math.max(0, Math.min(6, +safe(function () { return coachMethod730.style(); }, 4) || 0)); }
  function off() { return safe(function () { return coachLevel630.level(); }, 'full') === 'own'; }
  function fill(s, f) { return s.replace(/\{(\w+)\}/g, function (a, k) { return f[k]; }); }
  /* c: { top, work, items, now, tomorrow, lift, water, waterGoal, clock } from redesign.js */
  function pick(c) {
    var rec = safe(function () { return recoveryAdvice(S.recovery && S.recovery[today()]); }, 'baseline'), top = c.top, w = c.work, todo = w && !w.done;
    if (rec === 'stop') return ['stop'];
    var c5 = safe(function () { return S.checkin518[today()]; }, null), worn = rec === 'recover' && !(c5 && c5.ache === 'Sore' && c5.sleep >= 5 && c5.energy > 2); // sore in one place isn't worn out: coachknows.js says where
    if (worn && todo) return ['recover'];
    if (top && top.kind === 'work') return [top.part ? 'part' : c.lift ? 'work' : w.m.kind === 'easy' ? 'easy' : 'cardio'];
    var thirsty = c.now >= 900 && c.waterGoal > 0 && c.water < c.waterGoal * .35;
    if (!top) return [todo ? 'open' : c.tomorrow ? 'night' : 'nightRest'];
    if (todo && !top.part && w.v > c.now) {
      if (w.part) return ['part'];
      var s = c.items.filter(function (x) { return x.slot === 'Snack' && !x.done && x !== top && x.v > c.now && x.v < w.v; })[0];
      if (top.slot === 'Breakfast') return [top.p >= 15 ? 'morning' : 'fuel'];
      if (s && c.lift) return ['snack', s];
      if (c.lift && w.v - c.now <= 360) return ['fuel'];
      return [c.lift ? top.p >= 15 ? 'morning' : 'fuel' : 'easyLater'];
    }
    if (todo) return [w.part ? 'part' : 'open'];
    if (thirsty) return ['water'];
    return [w ? top.p >= 20 ? 'after' : 'afterLight' : 'rest'];
  }
  function line(c) {
    if (off()) return '';
    var k = pick(c), st = style(), kind = k[0], top = c.top, w = c.work;
    if (kind === 'stop') return window.coachKnows759 ? coachKnows759.pain() : STOP;
    if (!c.plain && kind !== 'recover' && window.coachKnows759) { var own = safe(function () { return coachKnows759.open(c); }, ''); if (own) return own; }
    if (kind === 'easyLater') kind = w.m.kind === 'easy' ? 'easy' : 'cardio';
    if (!SAY[kind]) return '';
    if (/^(work|cardio)$/.test(kind) && safe(function () { return coachMethod730.careful(); }, false)) st = 4; // no pushing for anyone who needs care
    var n = function (x) { return Math.round(x).toLocaleString(); }, slot = top && top.slot ? top.slot.toLowerCase() : 'meal';
    var raw = (c.plain && NAMED[kind] || SAY[kind])[st]; if (window.coachTongue761) raw = coachTongue761.line('now', kind, st, raw); if (c.plain) raw = named(raw);
    var s = fill(raw, { n: w ? c.plain ? low(w.name) : w.name : '', t: w ? c.clock(w.at) : '', p: top ? top.p : '', m: slot, st: k[1] ? c.clock(k[1].at) : '', w: n(c.water), wg: n(c.waterGoal), l: w && w.m ? Math.max(0, w.m.plan - w.m.done) : '', tm: c.plain && c.tomorrow ? low(c.tomorrow) : c.tomorrow || '' });
    if (c.plain) s = s.replace(/(^|[.!?] )([a-z])/g, function (a, x, y) { return x + y.toUpperCase(); });
    if (/^1 sets/.test(s) || / 1 sets/.test(s)) s = s.replace('1 sets', '1 set');
    if (kind === 'work') { var e = safe(function () { return coachMethod730.effort(); }, ''); if (e) s += ' ' + e + '.'; }
    return !c.plain && window.coachKnows759 && /^(morning|snack|fuel|easy|cardio|rest)$/.test(kind) ? safe(function () { return coachKnows759.greet(c, s); }, s) : s;
  }
  window.todayCoach758 = { line: line, pick: pick, SAY: SAY, STOP: STOP };
})();
