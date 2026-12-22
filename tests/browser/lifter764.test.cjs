// 7.6.4 Experienced lifter: The Cheerleader's real main lifts, Nordic curls, The Athlete's time and core, lifter expectations, standard rep ranges.
const { run } = require('./helpers.cjs');
const U = { name: 'Jordan', sex: 'male', age: '29', height: '180', weight: '185', days: 5, time: '06:00', equipment: 'gym', level680: 'exp', goal: 'bulk', goal518: { dir: 'bulk', weeks: 16 }, otherTargets: [{ dir: 'strong', weeks: 16 }], coach: 16 };
const DAYS = ['lower', 'push', 'pull', 'posterior', 'upper'];

run('lifter764', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.user(U);
  const week = (st) => page.evaluate(([st, DAYS]) => { const p = coachPrefs(); p.auto = false; p.style = st; save(); const o = {}; DAYS.forEach(k => o[k] = exerciseList(k)); o.min = DAYS.map(k => fuller539.minutes(k)); o.lim = sessionMinutes516(); return o; }, [st, DAYS]);

  // The Cheerleader: short sessions, but real main lifts
  const ch = await week(5);
  assert(/^Barbell back squat\|/.test(ch.lower[0]), 'squat: ' + ch.lower[0]);
  assert(/^(Trap bar deadlift|Deadlift)\|/.test(ch.posterior[0]), 'deadlift: ' + ch.posterior[0]);
  assert(/^Pull-up\|/.test(ch.pull[0]), 'pull-up: ' + ch.pull[0]);
  assert(!DAYS.some(k => ch[k].some(r => /^(Assisted pull-up|Kettlebell deadlift|Dumbbell goblet squat)\|/.test(r))), 'no beginner main lifts');
  assert(DAYS.every(k => ch[k].length <= 5), 'still five moves');

  // The Athlete: Nordic curls 3–6 once a week, core twice, sessions near the chosen time
  const at = await week(2);
  const all = DAYS.flatMap(k => at[k].map(r => k + ':' + r));
  const nordic = all.filter(r => /Nordic hamstring curl/.test(r));
  assert(nordic.length <= 1 && nordic.every(r => /\|[1-3]\|3–6$/.test(r)), 'nordic: ' + nordic.join(' ; '));
  assert(all.filter(r => /Pallof press|Suitcase carry|Side plank/.test(r)).length >= 2, 'athlete core: ' + all.join('\n'));
  assert(at.min.every(m => m <= at.lim + 5), 'session minutes ' + at.min + ' vs ' + at.lim);
  assert(DAYS.every(k => /\|4\|4–6$/.test(at[k].find(r => !/Box jump|swing|slam|clean|snatch|sled|Jump squat/.test(r)))), 'main lifts stay heavy');

  // standard rep ranges only
  const ODD = /\|(7–11|9–13|9–14|11–15|7–10)(\/side)?$/;
  for (const st of [0, 1, 3, 4, 5, 6]) { const w = await week(st); DAYS.forEach(k => w[k].forEach(r => assert(!ODD.test(r), 'coach ' + st + ' odd range: ' + r))); }

  // what to expect, for a lifter
  await page.evaluate(() => coachPlan740.open()); await page.waitForTimeout(300);
  assert(/Settling into the new exercises and finding your working weights/.test(await t.text()), 'lifter week 1');
  await t.noErrors();
});
