// 7.61.0 The language setting reaches what coaches write, never the messages about pain; then-and-now remarks are true; the Coach page names the meal.
const { run } = require('./helpers.cjs');
run('coachtongue', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n), BAD = /\b(damn|hell|ass|badass|fuck\w*|shit)\b/i, STRONG = /\b(fuck\w*|shit)\b/i;
  await page.setViewportSize({ width: 412, height: 830 });
  const user = async (coach, at = '2026-10-12T07:00:00') => { if (page.url() !== 'about:blank') await t.reset(); await t.at(at); await t.user({ coach, name: 'Sam', days: 4, time: '17:30', level680: 'some', goal: 'bulk' }); };
  /* 12 weeks of logs: half the workouts in weeks 1 to 5, all of them since; protein low at first */
  const seed = () => ev(() => {
    const end = today(), first = new Date('2026-10-12T12:00:00'), T = targets(); S.meals = {}; S.work = {}; S.setDetails = {}; S.recovery = {}; S.checkin518 = {}; S.joined734 = '2026-10-12'; openCheckin514 = null; let odd = 0;
    for (let d = new Date(first); dateKey(d) < end; d.setDate(d.getDate() + 1)) {
      const k = dateKey(d), wk = Math.floor((d - first) / 6048e5), ty = schedule()[(d.getDay() + 6) % 7];
      S.meals[k] = mealTypes.map((m) => ({ items: [{ name: 'rice', g: 300, k: T[0] * .25 / 3, p: T[1] * (wk < 4 ? .55 : 1) * .25 / 3, c: 30, f: 5 }], planSlot: k + '|' + m, rx: 'x', time: new Date(k + 'T12:10:00').toISOString() }));
      if (!/rest|mobility/.test(ty) && (wk > 4 || odd++ % 2)) exerciseList(ty).forEach((r) => { const [n, s, q] = r.split('|'), hi = +(String(q).match(/(\d+)\D*$/) || [])[1] || 10; S.work[k + '|' + n] = { sets: +s }; S.setDetails[k + '|' + n] = Array.from({ length: +s }, () => ({ load: 50 + 5 * wk, reps: hi, effort: 7 })); });
    }
    S.checkin514 = { date: end, done: Object.fromEntries(['workout', 'meal0', 'meal1', 'meal2', 'meal3', 'meal4', 'meal5'].map((k) => [k, true])) }; S.coachDelivered = Object.fromEntries(['morning', 'meal', 'workout', 'evening'].map((k) => [end + '|' + k, true])); S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1, snooze: {} }; S.wb746 = end; S.sun746 = end; writeProfilePreference('myfit-tour', 'done'); writeProfilePreference('ryw-said', ''); save();
  });

  /* ---------- the words ---------- */
  await user(0);
  const bad = await ev(() => {
    const W = coachTongue761.WORDS, base = { know: coachKnows759.SAY, call: coachKnows759.DO, now: todayCoach758.SAY, chat: coachChat760.SAY }, o = [], slots = (s) => [...new Set(s.match(/\{\w+\}/g) || [])].sort().join();
    for (const t in W) for (const k in W[t]) for (const st in W[t][k]) { const c = base[t][k] && base[t][k][st]; if (!c) { o.push('no such line ' + t + k + st); continue; } if (+st !== 0 && W[t][k][st].length > 1) o.push('only The Beast goes strong: ' + k); if ([1, 3, 6].includes(+st)) o.push('never swears ' + k); W[t][k][st].forEach((s) => { if (slots(s) !== slots(c)) o.push(t + '.' + k + ': ' + s); }); }
    for (const k of ['sore', 'short', 'missed', 'room', 'hold', 'recover', 'ease', 'weight']) for (const t in W) if (W[t][k]) o.push('not about ' + k);
    for (const t in base) for (const k in base[t]) if (base[t][k].length !== 7 || base[t][k].some((s) => /\b(damn|fuck|shit)\b/i.test(s))) o.push('clean list ' + t + k);
    return o;
  }); assert.deepStrictEqual(bad, []);

  /* ---------- clean to start with; each choice reaches Today, Coach and the chat ---------- */
  await t.at('2027-01-05T07:10:00'); await seed();
  const all = async () => { await ev(() => writeProfilePreference('ryw-said', '')); await t.tab('Home'); const a = await page.locator('#rdCoach').innerText(); await t.tab('Coach'); await wait(150); const b = await page.locator('.rd-brief').innerText(); return a + '\n' + b + '\n' + await ev(() => ['Should I go heavier today?', 'What did I miss?', 'How am I doing?'].map((q) => coachChat760.answer(q)).join('\n')); };
  let x = await all(); assert(!BAD.test(x), x);
  await ev(() => coachTongue761.sheet()); await page.locator('#sheet517 [role=radio]', { hasText: 'Strong' }).click(); assert.deepStrictEqual(await ev(() => [coachPrefs().language, coachPrefs().profanity, coachTongue761.level()]), [3, true, 3]); await page.locator('#sheet517 button', { hasText: 'Done' }).click();
  x = await all(); assert(STRONG.test(x), x); await t.open(); assert.strictEqual(await ev(() => coachTongue761.level()), 3, 'kept');
  await ev(() => setCoach('language', 2)); x = await all(); assert(BAD.test(x) && !STRONG.test(x), x);
  await ev(() => setCoach('profanity', false)); assert.deepStrictEqual(await ev(() => [coachPrefs().language, coachTongue761.level()]), [1, 1], 'the old tick box and the new choice agree'); x = await all(); assert(!BAD.test(x), x);
  await ev(() => setCoach('profanity', true)); assert.strictEqual(await ev(() => coachTongue761.level()), 2);
  /* pain is always plain */
  await ev(() => { setCoach('language', 3); const c = { sleep: 7, energy: 3, mood: 'Fine', ache: 'Pain', where: ['knee'] }; S.checkin518 = { [today()]: c }; syncRecovery518(c); save(); }); await t.tab('Home'); x = await page.locator('#rdCoach').innerText(); assert(/pain in your knee/.test(x) && !BAD.test(x), x); assert(!BAD.test(await ev(() => coachChat760.answer('should i go heavier today')))); await ev(() => { S.checkin518 = {}; S.recovery = {}; save(); });

  /* ---------- then and now: true against the logs ---------- */
  await ev(() => setCoach('language', 1)); const f = await ev(() => { const f = coachKnows759.facts(); return { came: f.came, streak: f.streak, ate: f.ate, began: f.began && [f.began.n, f.began.a.load, f.began.b.load], goal: targets()[1] }; });
  assert(f.streak >= 6 && f.came && f.came.ago > f.streak && f.came.done === 2 && f.came.plan === 4, JSON.stringify(f)); assert(f.ate && Math.abs(f.ate.a - f.goal * .55) < 3 && Math.abs(f.ate.b - f.goal) < 3, JSON.stringify(f)); assert(f.began && f.began[2] > f.began[1]);
  x = await ev(() => ['came', 'ate', 'began'].map((k) => coachKnows759.say(k)).join('\n')); assert(/^(Seven|Eight|Nine|Ten|Eleven|Twelve) weeks ago you got 2 of 4 workouts in\. Now it\u2019s \d+ full weeks in a row/.test(x), x); assert(!/[{}]|undefined/.test(x), x);
  const c1 = await ev(() => { writeProfilePreference('ryw-said', ''); return coachKnows759.card(''); }); assert.strictEqual(['came', 'ate', 'began'].filter((k) => c1.text.includes(x.split('\n')[['came', 'ate', 'began'].indexOf(k)])).length, 1, 'one look back at a time: ' + c1.text); for (const r of c1.rows) assert(!c1.text.toLowerCase().includes(r[0].toLowerCase()), 'not said twice: ' + r + ' / ' + c1.text); await ev(() => writeProfilePreference('ryw-said', ''));
  /* said once, then not for four weeks */
  const seen = []; for (let i = 0; i < 14; i++) { const d = new Date('2027-01-05T12:00:00'); d.setDate(d.getDate() + i); const k = d.toISOString().slice(0, 10); await t.at(k + 'T07:10:00'); seen.push(...await ev(() => { const c = coachKnows759.card(''); return ['came', 'ate', 'began'].filter((k) => { const s = coachKnows759.say(k); return s && c.text.includes(s); }); })); } assert(new Set(seen).size === seen.length && seen.length >= 1, seen.join());

  /* ---------- someone new: no looking back; the meal is named on the Coach page, the workout once ---------- */
  await user(0, '2027-01-04T12:10:00'); assert.deepStrictEqual(await ev(() => { const f = coachKnows759.facts(); return [f.came, f.ate, f.began]; }), [null, null, null]);
  for (const h of ['07:10', '12:10', '14:30', '16:50', '20:30']) { await t.at('2027-01-04T' + h + ':00'); await t.tab('Coach'); await wait(100); x = await page.locator('.rd-brief').innerText(); assert(!/\b[Tt]his (is your fuel|meal|one)\b|snack too|with this/.test(x), h + ': ' + x); assert.strictEqual((x.match(/quads & calves/gi) || []).length, 1, h + ', the workout once: ' + x); }
  const plain = await ev(() => { const o = [], w = { kind: 'work', name: 'Upper body', at: '17:30', v: 1050, m: { done: 0, plan: 9 } }, c = { plain: true, top: { kind: 'meal', slot: 'Lunch', p: 30, v: 720 }, work: w, items: [], now: 800, lift: true, water: 1e4, waterGoal: 3000, clock: () => '5:30 PM' }; const k0 = coachMethod730.style; for (let s = 0; s < 7; s++) { coachMethod730.style = () => s; o.push(todayCoach758.line(c)); } coachMethod730.style = k0; return o; });
  assert(plain.every((s) => /lunch/.test(s) && /upper body/i.test(s) && !/[{}]|undefined/.test(s)), plain.join('\n'));
  /* who never swears says so */
  await user(25, '2027-01-04T12:10:00'); await ev(() => { setCoach('language', 3); coachTongue761.sheet(); }); assert.strictEqual(await ev(() => coachTongue761.level()), 1); assert(/keeps it clean/.test(await page.locator('#sheet517').innerText()));
  await user(8, '2027-01-04T12:10:00'); assert.strictEqual(await ev(() => { setCoach('language', 3); return coachTongue761.level(); }), 2); await user(10, '2027-01-04T12:10:00'); assert.strictEqual(await ev(() => { setCoach('profanity', true); return coachTongue761.level(); }), 1, 'Simone doesn\u2019t');
});
