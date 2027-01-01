/* Rep Your World - The coach chat knows you (7.60.0).
   1. Answers made on the phone: common questions about the person's own training and food (TOPICS) are answered from their logs, in
      the coach's words, with coachknows.js facts. Nothing is sent, so nobody is asked anything. These answers, and the questions
      that led to them, are left out of what smart chat sends later (note()).
   2. Smart chat (aichat.js) may also get a short summary, only if the person says yes: three switches, workouts, food and check-in
      (S.ai81.share). about() makes the text that is sent, and "See exactly what's sent" shows that same text. Body weight, photos
      and full logs are never in it. The question is asked once the chat server says it can use the summary (v: 2 in its answer);
      an older server never gets it.
   Everyone who turned smart chat on before 7.60.0 is asked too: they were told nothing else would be sent. */
(function () {
  'use strict';
  if (window.coachChat760 || !window.coachKnows759) return;
  function safe(f, d) { try { var v = f(); return v == null ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var K = coachKnows759;
  function style() { return Math.max(0, Math.min(6, +safe(function () { return coachMethod730.style(); }, 4) || 0)); }
  function st() { return (S.ai81 = S.ai81 || {}); }
  function first() { return safe(function () { return String(character58()[0]).split(' ')[0]; }, 'Your coach'); }

  /* ---------- 1. answers made on the phone ---------- */
  // 0 Beast, 1 Drill Sergeant, 2 Athlete, 3 Scientist, 4 Personal Trainer, 5 Cheerleader, 6 Zen
  var SAY = {
    stay: ['Not yet. {l} stays at {w} lb. Own every rep first.', 'Negative. {l}: {w} lb until every set hits its reps.', '{l} stays at {w} lb today. Add reps first, then weight.', '{l} stays at {w} lb. Once every set hits its top reps, the weight goes up.', 'Keep the {l} at {w} lb today. Get every rep first, then we add weight.', '{l} stays at {w} lb today, and one more rep is still a win!', 'Stay at {w} lb on the {l}. The weight will come when the reps feel settled.'],
    ease: ['No. You checked in worn down, so {l} stays at {w} lb.', 'Negative. Your check-in says recover. {l} stays at {w} lb.', 'Not today. You need recovery, so hold {w} lb on the {l}.', 'Your check-in points to low recovery, so keep the {l} at {w} lb today.', 'Not today. You checked in tired or sore, so keep the {l} at {w} lb.', 'Let\u2019s be kind to you today! {l} stays at {w} lb.', 'Not today. Your body asked for rest, so stay at {w} lb on the {l}.'],
    off: ['No lifting today. Recover, then hit it hard next time.', 'No lifting on today\u2019s schedule. Recover as planned.', 'No lifting today. Recovery is what makes the next one good.', 'There\u2019s no lifting planned today. Recovery is part of getting stronger.', 'There\u2019s no lifting planned today, so let your body recover.', 'No lifting today! Enjoy the break, you need it too.', 'Today isn\u2019t a lifting day. Let it be light.'],
    done: ['You already trained today. Work\u2019s done. Eat and sleep.', 'Today\u2019s session is logged. Recover.', 'You\u2019ve trained already today. Save it for the next one.', 'Today\u2019s session is already logged. More today would mostly add fatigue.', 'You\u2019ve already trained today. We\u2019ll look at the weight next time.', 'You already did it today! Save some for next time!', 'You\u2019ve trained today. That is enough.'],
    /* not enough logged yet: an answer to the question that was asked */
    noHeavier: ['Nothing to beat yet. Log today\u2019s working sets and next time I\u2019ll give you a number.', 'No baseline on file. Log today\u2019s sets first. Then we add weight.', 'Let\u2019s find your starting point first. Log today\u2019s sets and we\u2019ll build from there.', 'I don\u2019t have a last set to compare with yet. Log today\u2019s, and I can suggest the next weight.', 'Let\u2019s set your baseline first. Pick a weight that leaves 2 or 3 reps in the tank, and log it.', 'Let\u2019s see what you\u2019ve got today first! Log your sets and we\u2019ll go up from there!', 'First, find a weight that feels steady. Log it, and we\u2019ll know where to go next.'],
    noDoing: ['You\u2019re just getting started. Get a few workouts in and I\u2019ll tell you straight.', 'Too early to report. Complete your first week, then ask again.', 'We\u2019re still at the start line. A full week of logs will show me how you move.', 'It\u2019s too early to say. About a week of logged meals and workouts gives me something to read.', 'You\u2019ve only just started, and that\u2019s the hardest part. Ask me again after your first week.', 'You showed up, so I\u2019d say you\u2019re doing great! A week of logs and I\u2019ll have so much to tell you!', 'You have begun. That\u2019s enough for now. We\u2019ll look back together after a week.'],
    noStronger: ['Can\u2019t prove it yet. Log the same lifts for a couple of weeks and the numbers will.', 'No comparison yet. Log your lifts for two weeks.', 'We need two or three sessions of the same lift to see it. Keep logging.', 'I need at least two weeks of the same lifts to measure that.', 'Give it a couple of weeks of logged lifts and we\u2019ll both be able to see it.', 'I bet you are! Log your lifts for two weeks and we\u2019ll prove it!', 'Strength shows itself slowly. Log your lifts, and in a few weeks we\u2019ll see.'],
    noProtein: ['No food logged, no answer. Log your meals for a few days.', 'Insufficient data. Log every meal for four days.', 'Log your meals for a few days and I\u2019ll tell you if you\u2019re fuelling enough.', 'I need about four days of logged meals to work that out.', 'Log your meals for a few days and I\u2019ll let you know. Eating what\u2019s planned is a good start.', 'Log your yummy meals for a few days and we\u2019ll find out!', 'Log your meals for a few days, without judging them. Then we\u2019ll look.'],
    noMissed: ['Nothing to miss yet. You just got here. Let\u2019s go.', 'Nothing missed. Your first session is what counts now.', 'Nothing missed. You\u2019re just getting going.', 'Nothing. You\u2019ve only just started, so there\u2019s nothing to catch up on.', 'Nothing at all. You\u2019re just starting, so you\u2019re right on time.', 'Not a thing! You\u2019re right on time!', 'Nothing. You are exactly where you need to be.'],
    clear: ['Nothing missed this week. Keep it that way.', 'No missed sessions this week. Carry on.', 'You haven\u2019t missed a session this week. Right on track.', 'No missed workouts this week, according to your logs.', 'You haven\u2019t missed a workout this week. Nicely done.', 'You haven\u2019t missed a thing this week!', 'Nothing was missed this week. Carry on gently.'],
    some: ['Protein on target {h} of {q} days. Not bad. Not enough.', 'Protein: {h} of {q} days on target. Tighten it up.', 'Protein on target {h} of {q} days. A bit more will help you recover.', 'You reached your protein target on {h} of {q} logged days.', 'Protein was on target {h} of {q} days. You\u2019re more than halfway there.', 'Protein on target {h} of {q} days. So close to a great week!', 'Protein reached its target {h} of {q} days. It\u2019s coming along.'],
    flat: ['No lift is clearly up yet. Keep logging and keep pushing.', 'No clear gain in the logs yet. Stay on the plan.', 'Nothing has clearly moved up yet. Give it a few more weeks.', 'Your logs don\u2019t show a clear increase yet. That can take a few weeks.', 'I don\u2019t see a clear jump in your lifts yet. A few more weeks will tell us more.', 'Not yet, but you\u2019re building up to it! Keep logging!', 'The numbers haven\u2019t moved clearly yet. That\u2019s all right.']
  };
  function put(s, v) { return s.replace(/\{(\w)\}/g, function (a, x) { return v[x]; }).replace(/(^|[.!?] )([a-z])/g, function (a, x, y) { return x + y.toUpperCase(); }); }
  function mine(k, v) { var s = SAY[k][style()]; return put(window.coachTongue761 ? coachTongue761.line('chat', k, style(), s) : s, v || {}); }
  var WORDS = [[/bench/, /bench/i], [/squat/, /squat/i], [/deadlift|\brdl\b/, /deadlift|\brdl\b/i], [/\brows?\b/, /\brow\b/i], [/overhead|shoulder press|military/, /shoulder press|overhead press/i], [/leg press/, /leg press/i], [/pull.?downs?/, /pulldown/i], [/\bcurls?\b/, /curl/i], [/lunges?/, /lunge/i], [/hip thrusts?/, /hip thrust/i]];
  /* today's workout, as Today has it. One logged set is a start, not a finished workout */
  function work() { return safe(function () { return redesign596.work(); }, null); }
  function finished() { var w = work(); return w ? !!w.done : !!K.facts().trained; }
  function state() { var w = work(); return !w ? '' : w.done ? 'done today' : w.part ? 'started, ' + w.m.done + ' of ' + w.m.plan + (w.m.kind === 'sets' || !w.m.kind ? ' sets' : ' min') + ' done so far' : 'planned, not done yet'; }
  /* the same target the workout page shows */
  function heavier(q) {
    var f = K.facts(), t = today(), c = f.check || {};
    if (c.ache === 'Pain' || safe(function () { return recoveryAdvice(S.recovery[t]); }, '') === 'stop') return K.pain();
    if (finished()) return mine('done');
    if (f.today !== 'lift') return mine('off');
    var asked = WORDS.filter(function (w) { return w[0].test(q); })[0], note = '', x = null;
    if (asked) {
      x = f.names.filter(function (n) { return asked[1].test(n); }).map(K.next).filter(Boolean)[0] || null;
      if (!x && !f.names.some(function (n) { return asked[1].test(n); })) note = 'That one isn\u2019t in today\u2019s workout. ';
    }
    if (!x && !asked || note) x = f.names.map(K.next).filter(Boolean).filter(function (y) { return y.kind === 'up'; })[0] || K.next(f.names[0]) || f.names.map(K.next).filter(Boolean)[0] || null;
    if (!x) return note + mine('noHeavier');
    var v = { l: K.nice(x.n), w: x.W, n: x.next }, sore = c.ache === 'Sore' && c.where && c.where.length && c.where[0] !== 'all';
    if (sore) { // what is sore comes first, then what can still go up
      var held = f.names.filter(function (n) { return sore759.uses(n, c.where); }).map(K.next).filter(Boolean)[0];
      if (held && (!asked || note || held.n === x.n)) return note + K.say('sore', f) + ' ' + K.put('hold', { l: K.nice(held.n), w: held.W }) + (x.kind === 'up' && x.n !== held.n ? ' ' + K.put('up', v) : '');
    }
    if (x.kind === 'up') {
      if ((c.sleep > 0 && c.sleep < 6) || (c.energy > 0 && c.energy <= 2) || safe(function () { return coachMethod730.careful(); }, false)) return note + 'The plan has the ' + v.l + ' at ' + v.n + ' lb today. ' + (c.sleep > 0 && c.sleep < 6 ? 'You slept ' + c.sleep + ' hours, so staying' : 'Staying') + ' at ' + v.w + ' lb is fine too if it feels heavy.';
      return note + K.put('up', v);
    }
    if (safe(function () { return sore759.recovery(x.n, recoveryAdvice(S.recovery[t])); }, '') === 'recover') return note + mine('ease', v);
    return note + mine('stay', v);
  }
  function some(list) { var f = K.facts(); return list.map(function (k) { return K.say(k, f); }).filter(Boolean); }
  function protein() { var f = K.facts(), p = f.protein; if (!p) return ''; return some(['protein', 'fed'])[0] || mine('some', { h: p.hit, q: p.n }); }
  function doing() {
    var f = K.facts(), o = some(['came']); if (!o.length) o = some(['streak']); if (!o.length) o = some(['full', 'some']);
    o = o.concat(some(['gain']), protein() || []); if (o.length < 3) o = o.concat(some(['weight']));
    return o.length ? o.slice(0, 3).join(' ') : mine('noDoing');
  }
  var TOPICS = [
    ['heavier', 'work', /\b(go|going|lift|lifting|try|use|train)\b.{0,25}\bheavier\b|\bheavier\b.{0,15}\b(today|tonight|on|weights?)\b|\b(add|increase|up|raise) (the |more |some )?(weight|load)\b|\bmore weight (on|today)\b|\bwhat weight should i\b|\bhow (much|heavy) (should|do|can) i (lift|go|use|bench|squat|deadlift|press|row)\b/, heavier],
    ['missed', 'work', /\b(what|which|did|have|how many)\b.{0,25}\b(i|workouts?|sessions?|days?)\b.{0,12}\bmiss(ed)?\b/, function () { var f = K.facts(); if (f.missed) return some(['room', 'missed'])[0] || mine('clear'); return f.count ? mine('clear') : mine('noMissed'); }],
    ['stronger', 'work', /\b(am i|have i|did i)\b.{0,15}\bstronger\b|\bmy (lifts?|strength)\b.{0,15}\b(going|up|improv|progress)/, function () { return some(['best', 'began', 'gain'])[0] || mine(K.facts().count >= 6 ? 'flat' : 'noStronger'); }],
    ['protein', 'food', /\b(am i|have i|did i|how.?s my|how is my)\b.{0,30}\bprotein\b|\bmy protein (this|last) week\b/, function () { return some(['ate'])[0] || protein() || mine('noProtein'); }],
    ['doing', 'work', /\bhow (am|have) i (doing|been doing|done)\b|\bhow.?s my progress\b|\bhow is my progress\b|\bam i (on track|making progress|progressing|improving)\b|\bhow (was|did) (my|i).{0,12}\bweek\b/, doing]
  ];
  var HURT = /\b(pain|painful|hurts?|hurting|injur\w*|dizzy|faint\w*|numb|breathe?)\b/, SCALE = /\bscale\b|\bbody ?weight\b|\bweigh\b|\blose\b|\bgain weight\b/;
  function topic(q) { q = String(q || '').toLowerCase().replace(/\u2019/g, "'"); if (HURT.test(q) || SCALE.test(q)) return null; return TOPICS.filter(function (x) { return x[2].test(q); })[0] || null; }
  function answer(q) { var x = topic(q); return x ? safe(function () { return x[3](String(q).toLowerCase()); }, '') : ''; }

  var last = '';
  if (typeof reply527 === 'function') {
    var reply0 = reply527;
    window.reply527 = reply527 = function (q) { var a = answer(q); if (!a) return reply0.apply(this, arguments); last = a; return { k: 'own760', text: a, chips: false, know: true }; };
  }
  /* the log's third value: 'own' = made on the phone from the logs, or the question that led to it. Smart chat never sends those. */
  function note() { chatLog527.forEach(function (m, i) { if (!m[0] && !m[2] && last && m[1] === last) { m[2] = 'own'; if (chatLog527[i - 1] && chatLog527[i - 1][0] && !chatLog527[i - 1][2]) chatLog527[i - 1][2] = 'own'; last = ''; } }); }
  function toSend(log) { return log.filter(function (m, i) { return i === log.length - 1 || !m[2]; }); }
  function forget() { chatLog527.forEach(function (m) { m[2] = m[2] || 'old'; }); }
  var ASK = ['How am I doing?', 'Should I go heavier today?', 'What did I miss?'];
  function chips() { return '<p class="own760-or">Or ask about your own numbers</p><div class="chips522 own760">' + ASK.map(function (q) { return '<button class="alt" onclick="coachChat760.ask(\'' + q + '\')">' + q + '</button>'; }).join('') + '</div>'; }
  if (typeof chatBody527 === 'function') {
    var body0 = chatBody527;
    window.chatBody527 = chatBody527 = function (log, acts, more) {
      if (log === chatLog527) note();
      var h = body0.apply(this, arguments), at = h.indexOf('</div>\n');
      if (!log.some(function (m) { return m[2] === 'own' && !m[0]; }) || h.indexOf('<div class="chat522">') || at < 0) return h;
      return '<div class="chat522">' + log.map(function (m) { return '<div class="msg522 ' + (m[0] ? 'me522' : '') + '">' + E(m[1]) + '</div>' + (!m[0] && m[2] === 'own' ? '<div class="own760-tag">Answered on your phone. Nothing was sent.</div>' : ''); }).join('') + h.slice(at);
    };
  }
  if (typeof chatShell522 === 'function') {
    var shell0 = chatShell522;
    window.chatShell522 = chatShell522 = function (h) {
      if (typeof h === 'string' && !chatLog527.length && h.indexOf('chat522') >= 0 && h.indexOf('own760') < 0 && h.indexOf('ask760') < 0 && safe(function () { return setup596().completed; }, true)) h += chips();
      return shell0.call(this, h);
    };
  }
  function ask(q) { return chatSend527({ q: { value: q } }); }

  /* ---------- 2. what smart chat may know ---------- */
  var PARTS = [['work', 'Workouts', 'Last week, your main lift and today\u2019s weight'], ['food', 'Food', 'How your protein is going, and today\u2019s plan'], ['check', 'Check-in', 'Today\u2019s sleep, energy and what\u2019s sore']];
  var ENERGY = ['drained', 'low', 'OK', 'good', 'great'];
  /* the words that are sent: one short text for each part */
  function text(k) {
    var f = K.facts(), o = [], c = f.check, p = f.protein, lc = function (s) { return String(s).charAt(0).toUpperCase() + String(s).slice(1); };
    if (k === 'work') {
      if (f.week) o.push(f.week.done + ' of ' + f.week.plan + ' workouts done last week.');
      if (f.gain) o.push(lc(K.nice(f.gain.n)) + ': ' + f.gain.a.load + ' to ' + f.gain.b.load + ' lb since ' + K.month(f.gain.a.date) + '.');
      if (f.missed) o.push('Missed this week: ' + (names[f.missed.type] || 'a workout') + '.');
      if (finished()) o.push('Today\u2019s workout is done.');
      else if (f.today === 'lift') { var x = f.names.map(K.next).filter(Boolean)[0]; if (x) o.push('Planned for today, not lifted yet: ' + K.nice(x.n) + ' at ' + x.next + ' lb' + (x.kind === 'up' ? ' (last time ' + x.W + ')' : ', same as last time') + '.'); }
    } else if (k === 'food') {
      if (p) o.push('Protein on target ' + p.hit + ' of ' + p.n + ' logged days.');
      if (f.food.g && p) o.push(f.food.g >= p.goal * .95 ? 'Today\u2019s planned meals cover the protein target.' : 'Today\u2019s planned meals are short of the protein target.');
    } else if (c) {
      if (c.sleep) o.push('Slept ' + c.sleep + ' hours.'); if (ENERGY[c.energy - 1]) o.push('Energy: ' + ENERGY[c.energy - 1] + '.');
      o.push(c.ache === 'No' ? 'Nothing sore.' : c.ache + (c.where.length ? ': ' + sore759.words(c.where) : '') + '.');
    }
    return o.join(' ').slice(0, 300);
  }
  function on(k) { var s = st().share; return !!(s && s[k]); }
  function about() { var o = {}; PARTS.forEach(function (x) { if (on(x[0])) { var v = safe(function () { return text(x[0]); }, ''); if (v) o[x[0]] = v; } }); return o; }
  function ready() { return +st().v >= 2; }
  function must() { return ready() && !st().share; }
  /* a question about their own logs that smart chat couldn't answer, because it isn't allowed to know: the phone answers it */
  function own(q) { var x = topic(q), s = st(); return !!x && !(s.on && ready() && (!s.share || on(x[1]))); }
  var draft = null, wait = null;
  function switches() {
    return '<div class="ask760-box">' + PARTS.map(function (x) { return '<button type="button" role="switch" aria-checked="' + !!draft[x[0]] + '" onclick="coachChat760.flip(\'' + x[0] + '\')"><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span><i class="' + (draft[x[0]] ? 'on' : '') + '" aria-hidden="true"></i></button>'; }).join('') + '</div>';
  }
  function open(after) { if (after !== undefined) wait = after; var s = st().share; draft = draft || (s ? Object.assign({}, s) : { work: 1, food: 1, check: 1 }); sheet(); }
  function sheet() {
    chatShell522('<div class="ask760"><h3>Let ' + E(first()) + ' see how you\u2019re doing?</h3><p>Smart chat answers can then be about you. This goes out only when you send a message.</p>' + switches() +
      '<p><b>Never sent:</b> your body weight, photos or full logs.</p><p>It goes through our server to Anthropic, the company whose AI writes the answers. Our server doesn\u2019t save your chats.</p>' +
      '<button type="button" class="ask760-see" onclick="coachChat760.see()">See exactly what\u2019s sent \u203a</button><button type="button" class="ask760-yes" onclick="coachChat760.share(true)">Share these</button><button type="button" class="ask760-no" onclick="coachChat760.share(false)">Don\u2019t share</button></div>');
    hide();
  }
  function see() {
    var any = PARTS.filter(function (x) { return draft[x[0]]; });
    chatShell522('<div class="ask760"><h3>Exactly what\u2019s sent</h3><p>' + (any.length ? 'With a message sent now, ' + E(first()) + ' would get this and nothing more about your logs:' : 'Every switch is off, so nothing from your logs would be sent.') + '</p>' +
      (any.length ? '<div class="ask760-box">' + any.map(function (x) { return '<div><span><b>' + x[1] + '</b><small>' + E(safe(function () { return text(x[0]); }, '') || (x[0] === 'check' ? 'Nothing: you haven\u2019t checked in today.' : 'Nothing yet: not enough is logged.')) + '</small></span></div>'; }).join('') + '</div>' : '') +
      '<p>Sent with every smart chat message: your first name, goal, coach, injuries, allergies, foods you avoid, today\u2019s workout and whether it\u2019s done, calories and protein left, your last few messages, and a random number that counts your messages.</p><button type="button" class="ask760-no" onclick="coachChat760.open()">Back</button></div>');
    hide();
  }
  function hide() { var c = document.querySelector('#sheet517 .chatin527'); if (c) c.style.display = 'none'; }
  function flip(k) { draft[k] = draft[k] ? 0 : 1; sheet(); var b = document.querySelectorAll('#sheet517 .ask760-box button')[PARTS.map(function (x) { return x[0]; }).indexOf(k)]; if (b) b.focus(); }
  function share(yes) {
    var old = st().share, now = yes ? { work: draft.work ? 1 : 0, food: draft.food ? 1 : 0, check: draft.check ? 1 : 0 } : { work: 0, food: 0, check: 0 }, go = wait;
    st().share = now; if (old && PARTS.some(function (x) { return old[x[0]] && !now[x[0]]; })) forget(); // earlier answers may repeat what is no longer shared
    draft = wait = null; save();
    if (typeof go === 'function') go(); else window.aiShow81 ? aiShow81() : closeSheet517();
  }
  function chip() { return st().on && ready() && st().share ? '<button class="alt" style="font-size:16px" onclick="coachChat760.open(null)">Change what ' + E(first()) + ' sees</button>' : ''; }
  document.head.insertAdjacentHTML('beforeend', '<style>.own760-or{font-size:16px;font-weight:700;margin:18px 2px 8px}.own760-tag{font-size:14.5px;margin:2px 4px 12px;color:var(--rd-muted,var(--k-c5d6c9,#c5d6c9))}.ask760 h3{font-size:23px;line-height:1.2;margin:8px 0 4px}.ask760 p{font-size:16px;line-height:1.42;margin:8px 0}' +
    '.ask760-box{border:1px solid var(--rd-line,var(--k-2d3d33,#2d3d33));border-radius:16px;margin:14px 0;overflow:hidden}#sheet517 .ask760-box>*{display:flex;gap:12px;align-items:center;width:100%;min-height:58px;margin:0;padding:12px 14px;border:0;border-radius:0;background:transparent;color:inherit;text-align:left;box-shadow:none}#sheet517 .ask760-box>*+*{border-top:1px solid var(--rd-line,var(--k-2d3d33,#2d3d33))}' +
    '.ask760-box span{flex:1}.ask760-box b{display:block;font-size:17px}.ask760-box small{display:block;font-size:15px;line-height:1.35;font-weight:400;color:var(--rd-muted,var(--k-c5d6c9,#c5d6c9))}.ask760-box i{flex:none;width:50px;height:30px;border-radius:15px;position:relative;background:var(--k-304238,#304238);border:1px solid var(--rd-line,var(--k-2d3d33,#2d3d33))}.ask760-box i:after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:var(--k-c5d6c9,#c5d6c9)}.ask760-box i.on{background:var(--k-a5ef91,#a5ef91)}.ask760-box i.on:after{left:23px;background:var(--k-142019,#142019)}' +
    '#sheet517 .ask760-see{background:transparent;border:0;box-shadow:none;padding:0;margin:4px 0;min-height:44px;width:auto;font-size:16px;font-weight:700;color:var(--rd-accent,var(--k-a5ef91,#a5ef91))}#sheet517 .ask760-yes,#sheet517 .ask760-no{display:block;width:100%;min-height:52px;border-radius:14px;font-size:17px;font-weight:700;margin:8px 0 0}#sheet517 .ask760-yes{background:var(--k-a5ef91,#a5ef91);color:var(--k-142019,#142019);border:0}#sheet517 .ask760-no{background:transparent;border:1px solid var(--rd-line,var(--k-2d3d33,#2d3d33));color:inherit}</style>');
  window.coachChat760 = { state: state, answer: answer, topic: topic, own: own, ask: ask, toSend: toSend, about: about, text: text, must: must, open: open, flip: flip, see: see, share: share, chip: chip, SAY: SAY };
})();
