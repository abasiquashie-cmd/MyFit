/* Rep Your World - How your coach talks: clean, mild or strong (7.61.0).
   There were two controls, "Allow mild profanity" and "Beast language", kept apart (coachPrefs().profanity and .language), and only a few
   recorded clips used them; nothing written did. level() is now the one answer: 1 clean (everyone's start), 2 mild, 3 strong. Both old
   controls stay where they were and now agree. Who swears follows the recordings (coach-audio.js mildIds): only The Beast goes strong;
   some coaches never swear, whatever is picked (POLITE, CLEAN).
   WORDS: the lines that change, by table and kind, for each style: [mild, strong]. What isn't here stays as it is. On purpose nothing
   about pain, soreness, tiredness, a bad night or a missed workout is here, and no line insults anyone. Every line keeps the facts of the clean one ({l}, {w} ...; coachtongue.test.cjs checks). */
(function () {
  'use strict';
  if (window.coachTongue761) return;
  function safe(f, d) { try { var v = f(); return v == null ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var CLEAN = { 1: 1, 3: 1, 6: 1 }, POLITE = { 10: 1 }; // styles, and Simone
  function style() { return Math.max(0, Math.min(6, +safe(function () { return activeCoach(); }, 4) || 0)); }
  function who() { return style() * 4 + (+safe(function () { return avatarChoice(coachPrefs(), activeCoach()); }, 0) || 0); }
  function most() { var s = style(); return CLEAN[s] || POLITE[who()] ? 1 : s === 0 ? 3 : 2; }
  function picked() { var p = safe(function () { return coachPrefs(); }, {}); var n = +p.language; return n >= 1 && n <= 3 ? n : p.profanity ? 2 : 1; }
  function level() { return Math.min(picked(), most()); }
  var WORDS = {
    know: {
      best: { 0: ['New best: {l}, {w} lb for {r}. Hell yes.', 'New best: {l}, {w} lb for {r}. Fuck yes, that\u2019s what I\u2019m talking about.'], 2: ['{l}, {w} lb for {r}. Your best yet. Damn good work.'], 4: ['That\u2019s a new best on the {l}: {w} lb for {r}. Damn, nicely done.'], 5: ['NEW BEST! {l}, {w} lb for {r}. Hell yes, I\u2019m so proud of you!'] },
      mile: { 0: ['That\u2019s {c} workouts. Damn right. Most people never get there.', '{c} fucking workouts. Most people never get there.'], 2: ['{c} workouts in the bank. That\u2019s a hell of a base.'], 4: ['That makes {c} workouts. You should be damn proud of that.'], 5: ['{c} WORKOUTS! Hell yes, look how far you\u2019ve come!'] },
      gain: { 0: ['Your {l} is up {x} lb since {s}. Damn good work.', 'Your {l} is up {x} lb since {s}. That\u2019s some serious shit. Keep stacking.'], 2: ['You\u2019ve added {x} lb to your {l} since {s}. You\u2019re moving damn well.'], 4: ['Your {l} is up {x} lb since {s}. That\u2019s damn good progress.'], 5: ['Your {l} is up {x} lb since {s}! Damn, you\u2019re getting strong!'] },
      up: { 0: ['{d} you owned {w} lb on the {l}. Today we go for {n}. Hell yes.', '{d} you owned {w} lb on the {l}. Today we go for {n}. Let\u2019s get this shit done.'] },
      full: { 0: ['{p} for {p} last week. Damn good week.', '{p} for {p} last week. Hell of a fucking week.'], 2: ['{p} of {p} sessions last week. That\u2019s a damn good week.'], 4: ['You did all {p} workouts last week. Damn good consistency.'], 5: ['All {p} workouts last week! Hell yes, you showed up every time!'] },
      streak: { 0: ['{k} full weeks in a row. That\u2019s badass. Don\u2019t stop now.', '{k} full weeks in a row. You\u2019re a fucking machine.'], 2: ['{k} full weeks in a row. That\u2019s a hell of a run.'], 4: ['That\u2019s {k} full weeks in a row. That\u2019s a hell of a habit.'], 5: ['{k} perfect weeks in a row! Damn, you\u2019re on fire!'] },
      some: { 0: ['{o} of {p} last week. This week we get every damn one.', '{o} of {p} last week. This week we get every fucking one.'] },
      protein: { 0: ['Protein on target {h} of {q} days. Eat the damn protein and you\u2019ll grow faster.', 'Protein on target {h} of {q} days. Eat the fucking protein and you\u2019ll grow faster.'] },
      fed: { 0: ['Protein on target {h} of {q} days. Hell yes, that\u2019s how muscle gets built.', 'Protein on target {h} of {q} days. Fuck yes, that\u2019s how muscle gets built.'], 5: ['Protein on target {h} of {q} days! Damn, you\u2019re doing amazing!'] },
      fresh: { 0: ['{e} hours of sleep and good energy. No damn excuses today.', '{e} hours of sleep and good energy. No fucking excuses today.'] },
      first: { 0: ['Today we start building. Log your sets and next time we\u2019ve got something to beat. Hell yes.', 'Today we start building. Log your sets and next time we beat the shit out of those numbers.'] },
      came: { 0: ['{a} weeks ago you got {o} of {p} workouts in. Now it\u2019s {k} full weeks in a row. Damn right.', '{a} weeks ago you got {o} of {p} workouts in. Now it\u2019s {k} full weeks in a row. That\u2019s fucking earned.'], 2: ['{a} weeks ago you did {o} of {p} sessions. Now it\u2019s {k} full weeks in a row. Hell of a turnaround.'], 4: ['{a} weeks ago you got {o} of {p} workouts in. Now you\u2019ve done {k} full weeks in a row. Damn good work.'], 5: ['{a} weeks ago you did {o} of {p} workouts. Now it\u2019s {k} full weeks in a row! Hell yes!'] },
      began: { 0: ['In {s} your {l} started at {a} lb. Now it\u2019s {b}. Damn.', 'In {s} your {l} started at {a} lb. Now it\u2019s {b}. Holy shit, look at that.'], 5: ['In {s} your {l} started at {a} lb. Now it\u2019s {b}! Damn, look at you!'] }
    },
    call: {
      eat: { 0: ['The plan has {g} g of protein today. {m} is {b} g of it. Eat every damn bite.', 'The plan has {g} g of protein today. {m} is {b} g of it. Eat every fucking bite.'] },
      up: { 0: ['{l}: {n} lb today. Last time you owned {w}. Go get the damn weight.', '{l}: {n} lb today. Last time you owned {w}. Go get that shit.'] }
    },
    now: {
      morning: { 0: ['{p} g of protein to start. {n} at {t}. Be damn ready.', '{p} g of protein to start. {n} at {t}. Get your shit ready.'] },
      work: { 0: ['Warm up, then give it hell.', 'Warm up, then go fucking get it.'], 2: ['Warm up until you move damn well.'] },
      part: { 0: ['{l} sets left. Finish the damn job.', '{l} sets left. Finish this shit.'], 5: ['Only {l} sets to go. Damn, so close!'] },
      after: { 0: ['Work\u2019s done. Hell of a job. Now {p} g of protein to build on it.', 'Work\u2019s fucking done. Now {p} g of protein to build on it.'] },
      rest: { 0: ['Rest day. Sit your ass down and grow.', 'Rest day. This is when you fucking grow.'] },
      open: { 0: ['Got 20 minutes? Get your ass moving. That still counts.', 'Got 20 minutes? Let\u2019s get this shit done. That still counts.'] },
      water: { 0: ['Water is at {w} of {wg} ml. Drink the damn water.', 'Water is at {w} of {wg} ml. Drink the fucking water.'] },
      night: { 0: ['Done. Now get your ass to bed. {tm} tomorrow.', 'Done. Now go the fuck to sleep. {tm} tomorrow.'] },
      nightRest: { 0: ['Done. Tomorrow you rest and grow. Damn right.', 'Done. Tomorrow you rest and fucking grow.'] }
    },
    chat: {
      stay: { 0: ['Not yet. {l} stays at {w} lb. Own every damn rep first.', 'Not yet. {l} stays at {w} lb. Own every fucking rep first.'] },
      done: { 0: ['You already trained today. Work\u2019s done. Eat, and get your ass to bed.', 'You already trained today. That shit is done. Eat and sleep.'] },
      clear: { 0: ['Nothing missed this week. Damn right. Keep it that way.', 'Not a fucking thing missed this week. Keep it that way.'], 5: ['You haven\u2019t missed a damn thing this week!'] }
    }
  };
  /* the line in the language picked, or the clean one */
  function line(table, kind, st, clean) {
    var n = level(); if (n < 2 || st !== style()) return clean;
    var w = safe(function () { return WORDS[table][kind][st]; }, null); return w ? w[Math.min(n, w.length + 1) - 2] : clean;
  }
  /* one choice, both old settings */
  if (typeof setCoach === 'function') {
    var set0 = setCoach;
    window.setCoach = setCoach = function (k, v) {
      var p = coachPrefs();
      if (k === 'language') p.profanity = +v > 1;
      else if (k === 'profanity') p.language = v ? Math.max(2, +p.language || 2) : 1;
      return set0.apply(this, arguments);
    };
  }
  var NAME = ['Clean', 'Mild', 'Strong'], SHOW = ['No swearing.', 'Now and then: damn, hell, ass.', 'The Beast holds nothing back.'];
  function first() { return safe(function () { return String(character58()[0]).split(' ')[0]; }, 'Your coach'); }
  function label() { return most() < 2 ? 'Clean: ' + first() + ' doesn\u2019t swear' : NAME[level() - 1]; }
  function sheet() {
    var m = most(), n = level(), f = first(), eg = function (i) { var w = WORDS.know.full[style()], c = safe(function () { return coachKnows759.SAY.full[style()]; }, ''); return (i < 2 || !w ? c : w[Math.min(i - 2, w.length - 1)]).replace(/\{p\}/g, '4'); };
    sheet517('<div class="tg761"><h2>Coach language</h2>' + (m < 2 ? '<p>' + E(f) + ' keeps it clean, whatever you pick. Your choice is kept for coaches who do swear.</p>' :
      '<p>How ' + E(f) + ' talks on Today, on the Coach page, in the chat and in some voice lines. Pain and health messages are always plain.</p>') + '<div role="radiogroup" aria-label="Coach language">' +
      [1, 2, 3].slice(0, m < 2 ? 2 : m).map(function (i) { var on = (m < 2 ? Math.min(2, picked()) : n) === i; return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" onclick="coachTongue761.pick(' + i + ')"><b>' + NAME[i - 1] + '</b><small>' + SHOW[i - 1] + (m < 2 ? '' : '<br>\u201c' + E(eg(i)) + '\u201d') + '</small></button>'; }).join('') +
      '</div><button type="button" class="tg761-go" onclick="closeSheet517()">Done</button></div>');
  }
  function pick(n) { setCoach('language', n); sheet(); }
  document.head.insertAdjacentHTML('beforeend', '<style>.tg761 h2{margin:0 0 6px}.tg761 p{font-size:16px;line-height:1.42;margin:0 0 12px}#sheet517 .tg761 [role=radio]{display:block;width:100%;min-height:64px;margin:0 0 10px;padding:13px 16px;text-align:left;border-radius:16px;background:transparent;border:1px solid var(--rd-line,var(--k-2d3d33,#2d3d33));color:inherit;box-shadow:none}#sheet517 .tg761 [role=radio].on{border:2px solid var(--k-a5ef91,#a5ef91)}.tg761 b{display:block;font-size:18px}.tg761 small{display:block;font-size:15.5px;line-height:1.4;font-weight:400;color:var(--rd-muted,var(--k-c5d6c9,#c5d6c9))}#sheet517 .tg761-go{display:block;width:100%;min-height:52px;margin-top:6px;border-radius:14px;border:0;font-size:17px;font-weight:700;background:var(--k-a5ef91,#a5ef91);color:var(--k-142019,#142019)}</style>');
  window.coachTongue761 = { level: level, most: most, picked: picked, line: line, label: label, sheet: sheet, pick: pick, WORDS: WORDS };
})();
