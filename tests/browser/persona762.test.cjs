// 7.6.2 A 200 lb beginner who wants to lose fat and tone arms, back and abs: core work, real cardio days,
// body focus extras in the coach's style, beginner-friendly moves, and the right day count.
const { run } = require('./helpers.cjs');
const U = { name: 'Dana', sex: 'female', age: '38', height: '170', weight: '200', days: 4, time: '18:00', equipment: 'gym', level680: 'beginner', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, otherTargets: [], coach: 16 };

run('persona762', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.user(U);
  const r = await page.evaluate(() => {
    S.train537.lvAsked = 0; // the week-1 plan (7.45.0) is shorter on purpose; this test is about the usual plan
    S.bodyFocus700 = { parts: { biceps: 'tone', triceps: 'tone', traps: 'tone', lats: 'tone', belly: 'tone', waist: 'slim' } };
    const o = {};
    for (const st of [0, 1]) {
      const p = coachPrefs(); p.auto = false; p.style = st; save();
      o[st] = schedule().filter(k => k !== 'rest' && k !== 'mobility').map(k => exerciseList(k));
    }
    S.bodyFocus700 = { parts: { belly: 'slim' } };
    o.slim = coachMethod730.as(1, () => exerciseList('full'));
    S.bodyFocus700 = { parts: { biceps: 'tone', triceps: 'tone', traps: 'tone', lats: 'tone', belly: 'tone', waist: 'slim' } }; save();
    return o;
  });
  const names = (d) => d.map(x => x.split('|')[0]);
  const CORE = /crunch|plank|dead bug|bird dog|woodchop|pallof/i;
  // 1. toning the stomach adds core work on every lifting day
  for (const st of [0, 1]) r[st].forEach(d => assert(names(d).some(n => CORE.test(n)), 'core every lifting day: ' + names(d)));
  assert(names(r.slim).filter(n => CORE.test(n)).length <= 1, 'slimming alone adds no extra core moves');
  // 3. body focus extras follow the coach: The Drill Sergeant's barbell curl with a fixed 12
  const drill = r[1][0];
  assert(drill.some(x => /^Barbell curl\|\d\|12$/.test(x)), 'Drill Sergeant curl in his style: ' + drill);
  assert(drill.every(x => /^\d+(\/side| m)?$/.test(x.split('|')[2]) || /sec|min/.test(x)), 'Drill Sergeant fixed targets: ' + drill);
  // 4. beginner-friendly: easier versions, one single-leg move, manageable sessions
  for (const st of [0, 1]) r[st].forEach(d => {
    assert(!names(d).some(n => /^(Push-up|Inverted row|Close-grip push-up|Bench dip|Weighted plank|Hanging leg raise)$/.test(n)), 'easier versions: ' + names(d));
    assert(names(d).filter(n => /lunge|split squat|step-up/i.test(n)).length <= 1, 'one single-leg move: ' + names(d));
    assert(d.length <= 9, 'manageable session: ' + d.length);
  });
  // 2. cardio days: a planned day gets real time, the others are short and optional
  const cardio = await page.evaluate(() => { const p = coachPrefs(); p.style = 1; save(); tab = 'Workout'; render();
    const out = {}; ['2026-12-24', '2026-12-23'].forEach(d => { $('date').value = d; out[d] = exerciseList(workout())[0]; }); return out; });
  // 7.35.0: Mon, Tue, Thu, Fri with three strength days puts the cardio on Thursday, so the body gets a break before Friday
  assert(/\|1\|30 min$/.test(cardio['2026-12-24']), 'planned cardio day is 30 min: ' + cardio['2026-12-24']);
  assert(/^Easy walk\|1\|10 min$/.test(cardio['2026-12-23']), 'optional day is a short walk: ' + cardio['2026-12-23']);
  // the plan page says what the week plans, and the recommendation uses the 4 days she chose
  await page.evaluate(() => { tab = 'Coach'; $('date').value = today(); coachPlan740.open(); }); await page.waitForTimeout(300);
  const txt = await t.text();
  assert(/Your week plans about 60 minutes \(1 cardio day and 2 short finishers after lifting\)/.test(txt), 'planned cardio on the plan page: ' + (txt.match(/Your week plans[^.]*\./) || [''])[0]);
  assert(/about 30 minutes on each of your other 3 days/.test(txt), 'walk that closes the gap');
  const rec = await page.evaluate(() => JSON.stringify(coachPick750.rank()));
  assert(!/With 3 training days/.test(rec), 'recommendation uses the 4 chosen days');
  await t.noErrors();
});
