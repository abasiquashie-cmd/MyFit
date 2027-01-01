// 7.60.0 The coach chat knows you: common questions are answered on the phone from the logs; smart chat gets a short summary only if the
// person says yes, only from a server that can use it, and "Exactly what's sent" shows the very text that goes out.
const { run } = require('./helpers.cjs');
run('coachchat', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await page.setViewportSize({ width: 412, height: 830 });
  let sent = [], reply = { text: 'OK then.', left: 9 };
  await page.route('**/myfit-ai.*/**', (r) => { sent.push(JSON.parse(r.request().postData())); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(reply) }); });
  await t.at('2026-11-23T07:00:00'); await t.user({ coach: 0, name: 'Sam', days: 4, time: '17:30', level680: 'some', goal: 'bulk' });
  await t.at('2027-01-05T07:10:00');
  const seed = (o = {}) => ev((o) => {
    const end = today(), first = new Date('2026-11-23T12:00:00'), T = targets(); S.meals = {}; S.work = {}; S.setDetails = {}; S.recovery = {}; S.checkin518 = {}; S.ai81 = undefined; delete S.ai81; S.joined734 = '2026-11-23'; openCheckin514 = null; if (!o.empty) for (let d = new Date(first); dateKey(d) < end; d.setDate(d.getDate() + 1)) {
      const k = dateKey(d), wk = Math.floor((d - first) / 6048e5), ty = schedule()[(d.getDay() + 6) % 7], ago = Math.round((new Date(end + 'T12:00:00') - d) / 864e5);
      S.meals[k] = mealTypes.map((m) => ({ items: [{ name: 'rice', g: 300, k: T[0] * .25 / 3, p: T[1] * (ago < 6 ? .6 : 1) * .25 / 3, c: 30, f: 5 }], planSlot: k + '|' + m, rx: 'x', time: new Date(k + 'T12:10:00').toISOString() }));
      if (!/rest|mobility/.test(ty) && k !== '2026-12-17') exerciseList(ty).forEach((r) => { const [n, s, q] = r.split('|'), hi = (+(String(q).match(/(\d+)\D*$/) || [])[1] || 10) - (o.short || 0); S.work[k + '|' + n] = { sets: +s }; S.setDetails[k + '|' + n] = Array.from({ length: +s }, () => ({ load: 50 + 5 * wk, reps: hi, effort: 7 })); });
    }
    if (o.check) { S.checkin518 = { [end]: o.check }; syncRecovery518(o.check); }
    S.checkin514 = { date: end, done: Object.fromEntries(['workout', 'meal0', 'meal1', 'meal2', 'meal3', 'meal4', 'meal5'].map((k) => [k, true])) }; S.coachDelivered = Object.fromEntries(['morning', 'meal', 'workout', 'evening'].map((k) => [end + '|' + k, true])); S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1, snooze: {} };
    chatLog527.length = 0; save();
  }, o);
  const A = (q) => ev((q) => coachChat760.answer(q), q);
  const say = async (q) => { await page.locator('#sheet517 .chatin527 input').fill(q); await page.locator('#sheet517 .chatin527 input').press('Enter'); await wait(250); return page.locator('#sheet517').innerText(); };
  const open = async () => { await ev(() => { closeSheet517(); talk522(); }); await wait(150); };

  /* ---------- answered on the phone, true, and the same weight as the workout page ---------- */
  await seed(); let a = await A('Should I go heavier today?'); const up = await ev(() => { const x = coachKnows759.facts().names.map(coachKnows759.next).filter(Boolean).filter((y) => y.kind === 'up')[0]; return [x.W, x.next, lasttime555._t.target(x.n, lasttime555._t.lastSession(x.n, today()), lasttime555._t.range(exerciseList(workout()).find((r) => r.startsWith(x.n + '|')).split('|')[2]), 'baseline').load]; });
  assert(a.includes(up[1] + ' lb') && up[1] > up[0] && up[1] === up[2], a + up);
  a = await A('How am I doing?'); assert(/4 (for|of) 4 last week/.test(a) && /up \d+ lb since/.test(a) && /2 of 7 days/.test(a), a);
  assert(/2 of 7/.test(await A('Am I getting enough protein?'))); assert(/Nothing missed/.test(await A('What did I miss?'))); assert(/up \d+ lb/.test(await A('Am I getting stronger?')));
  for (const q of ['My knee hurts, should I go heavier today?', 'why am I getting heavier on the scale', 'how much protein do I need', 'how do I squat', 'I want to lose weight', 'I missed my workout', 'tell me a joke']) assert.strictEqual(await A(q), '', q);
  await seed({ check: { sleep: 7.5, energy: 3, mood: 'Fine', ache: 'Sore', where: ['shoulder'] } }); a = await A('should i go heavier today'); assert(/shoulder is sore/.test(a) && /stays at/.test(a), a);
  await seed({ check: { sleep: 7.5, energy: 3, mood: 'Fine', ache: 'Sore' } }); a = await A('should i go heavier today'); assert(/worn down/.test(a), a);
  await seed({ check: { sleep: 7.5, energy: 3, mood: 'Fine', ache: 'Pain', where: ['knee'] } }); a = await A('should i go heavier today'); assert(/pain in your knee. Stop/.test(a), a);
  await seed({ check: { sleep: 5.5, energy: 3, mood: 'Fine', ache: 'No' } }); a = await A('should i go heavier today'); assert(/slept 5.5 hours/.test(a), a);
  await seed({ short: 3 }); a = await A('should i go heavier today'); assert(/Own every rep first/.test(a), a);
  await seed({ empty: 1 }); const firsts = []; for (const q of ['Should I go heavier today?', 'How am I doing?', 'Am I getting stronger?', 'Am I getting enough protein?']) firsts.push(await A(q)); // 7.61.0
  assert(/Nothing to beat yet/.test(firsts[0]) && /just getting started/.test(firsts[1]) && /prove it/.test(firsts[2]) && /No food logged/.test(firsts[3]), firsts.join('\n'));
  const words = await ev(() => Object.keys(coachChat760.SAY).filter((k) => coachChat760.SAY[k].length !== 7 || new Set(coachChat760.SAY[k]).size !== 7)); assert.deepStrictEqual(words, []);

  /* ---------- in the chat: no server, no question, and it says so ---------- */
  await seed(); await t.tab('Coach'); await open(); let x = await say('Should I go heavier today?'); assert(/Answered on your phone\. Nothing was sent\./.test(x), x); assert(!/Turn on smart chat/.test(x)); assert.strictEqual(sent.length, 0);

  /* ---------- smart chat, first time; the server is still the old one ---------- */
  x = await say('tell me a joke'); assert(/Turn on smart chat\?/.test(x) && /Anthropic/.test(x), x); assert(await page.locator('#sheet517 button', { hasText: 'Not now' }).evaluate((b) => b.getBoundingClientRect().bottom <= innerHeight), 'both choices show without scrolling'); await page.locator('#sheet517 button', { hasText: 'Turn on smart chat' }).click(); await wait(300);
  assert.strictEqual(sent.length, 1); let b = sent[0]; assert(!('about' in b.ctx)); assert.deepStrictEqual(b.msgs.map((m) => m.t), ['tell me a joke'], 'what was answered on the phone stays there'); assert(!/lb|2 of 7/.test(JSON.stringify(b)), JSON.stringify(b));
  await say('another one'); assert.strictEqual(sent.length, 2); assert(!('about' in sent[1].ctx), 'an old server is never sent the summary'); assert(!/see how you/.test(await page.locator('#sheet517').innerText()), 'and nobody is asked yet');
  x = await say('How am I doing?'); assert(/4 for 4/.test(x)); assert.strictEqual(sent.length, 2, 'smart chat can\u2019t know this, so the phone answers');

  /* ---------- the new server: ask once, show the exact text, send only what is on ---------- */
  reply = { text: 'Fine.', left: 7, v: 2 }; await say('one more joke'); assert.strictEqual(sent.length, 3); assert(!('about' in sent[2].ctx));
  x = await say('And what now?'); assert(/Let Marcus see how you\u2019re doing\?/.test(x), x); assert.strictEqual(sent.length, 3, 'nothing goes out before the answer');
  await page.locator('#sheet517 [role=switch]', { hasText: 'Food' }).click(); assert.strictEqual(await page.locator('#sheet517 [role=switch]', { hasText: 'Food' }).getAttribute('aria-checked'), 'false');
  await page.locator('#sheet517 button', { hasText: 'See exactly' }).click(); const shown = await page.locator('#sheet517').innerText(); assert(!/Protein on target/.test(shown)); await page.locator('#sheet517 button', { hasText: 'Back' }).click();
  await page.locator('#sheet517 button', { hasText: 'Share these' }).click(); await wait(300); b = sent[3];
  assert.strictEqual(b.msgs[b.msgs.length - 1].t, 'And what now?', 'the message that was waiting goes out'); assert(!b.msgs.some((m) => /4 for 4|How am I doing/.test(m.t))); assert.deepStrictEqual(Object.keys(b.ctx.about), ['work']); assert(shown.includes(b.ctx.about.work), 'the very text that was shown: ' + b.ctx.about.work);
  assert(/^4 of 4 workouts done last week\./.test(b.ctx.about.work)); assert(/Planned for today, not lifted yet: .* at \d+ lb \(last time \d+\)\.$/.test(b.ctx.about.work), b.ctx.about.work); const kg = await ev(() => String(S.profile.weight)); assert(!JSON.stringify(b).includes(kg), 'body weight is never sent');
  x = await page.locator('#sheet517').innerText(); assert(/Change what Marcus sees/.test(x), x); assert(/Smart chat: On/.test(x));
  await say('How am I doing?'); assert.strictEqual(sent.length, 5, 'smart chat may know this now');
  /* 7.60.1 today's workout: planned, started, done, as Today has it */
  const told = async (n) => { await ev((n) => { const k = today(); for (const x of Object.keys(S.work)) if (x.startsWith(k)) { delete S.work[x]; delete S.setDetails[x]; } exerciseList(workout()).slice(0, n).forEach((r) => { const [e, x] = r.split('|'); S.work[k + '|' + e] = { sets: +x }; S.setDetails[k + '|' + e] = Array.from({ length: +x }, () => ({ load: 60, reps: 8, effort: 7 })); }); save(); }, n); await say('ok then'); return sent.pop().ctx; };
  let c = await told(0); assert(/min: planned, not done yet$/.test(c.today), c.today); c = await told(1); assert(/: started, \d+ of \d+ sets done so far$/.test(c.today) && !/workout is done/.test(c.about.work), JSON.stringify(c)); assert(!/already trained/.test(await A('Should I go heavier today?')), 'one exercise is a start');
  c = await told(99); assert(/: done today$/.test(c.today) && /Today\u2019s workout is done\./.test(c.about.work), JSON.stringify(c)); assert(/already trained today/.test(await A('Should I go heavier today?'))); await told(0);
  /* change your mind */
  await page.locator('#sheet517 button', { hasText: 'what Marcus sees' }).click(); await page.locator('#sheet517 button', { hasText: 'Don\u2019t share' }).click(); await wait(150);
  await say('hi again'); b = sent[5]; assert.deepStrictEqual(b.ctx.about, {}); assert.deepStrictEqual(b.msgs.map((m) => m.t), ['hi again'], 'earlier answers could repeat it, so they stay behind');
  await t.open(); assert.deepStrictEqual(await ev(() => S.ai81.share), { work: 0, food: 0, check: 0 }, 'kept, and not asked again');

  /* ---------- it fits, in every look ---------- */
  await seed({ check: { sleep: 7.5, energy: 3, mood: 'Fine', ache: 'Sore', where: ['shoulder'] } }); const ids = await ev(() => skins738.list.map((p) => p.id)), bad = [];
  for (const id of ids) { await ev((id) => { looks738.pick(id); tab = 'Coach'; render(); coachChat760.open(null); }, id); await wait(30); if (!await ev(() => { const p = document.querySelector('#sheet517 .panel517'), r = p.getBoundingClientRect(); return [...p.querySelectorAll('.ask760 *')].every((e) => { const q = e.getBoundingClientRect(); return !q.width || (q.right <= r.right + 1 && q.left >= r.left - 1); }) && [...p.querySelectorAll('.ask760 button')].every((e) => e.getBoundingClientRect().height >= 44); })) bad.push(id); await ev(() => closeSheet517()); }
  assert.deepStrictEqual(bad, []);

  /* ---------- the policy says so, and people who accepted the last one are shown what changed ---------- */
  await ev(() => legalPage1('privacy')); x = await page.locator('#sheet517').innerText(); assert(/Smart coach chat \(optional\)/.test(x) && /Anthropic/.test(x) && /Unless you turn on smart chat/.test(x));
  await ev(() => { localStorage.setItem('myfit-legal-v1', JSON.stringify({ v: 2 })); closeSheet517(); render(); }); assert(/What changed/.test(await page.locator('#lgGate1').innerText())); await page.locator('#lgChk1').check(); await page.locator('#lgBtn1').click(); assert.strictEqual(await page.locator('#lgGate1').count(), 0);
});
