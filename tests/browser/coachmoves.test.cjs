const { run } = require('./helpers.cjs');

/* 7.6.0 each coach picks their own exercises, rotates them every 4 weeks, and has their own cardio and mobility day */
run('coachmoves', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.user({ name: 'Sam', sex: 'male', days: 6 });

  const r = await page.evaluate(() => {
    S.train537.level = 'exp';
    const K = ['lower', 'posterior', 'push', 'pull', 'upper'];
    const names = (st) => coachMethod730.as(st, () => K.flatMap(k => exerciseList(k).map(x => x.split('|')[0])));
    const week = {}; for (let st = 0; st < 7; st++) week[st] = names(st);
    const all = new Set(Object.values(week).flat());
    /* a planned cardio day (7.6.2: optional days are a short walk) */
    const wp0 = c537._t.weekPlan; c537._t.weekPlan = () => ({ plan: [0, 1, 2, 3, 4, 5, 6].map(i => ({ i, main: 'C', min: 25 })) });
    const mob = {}; try { for (let st = 0; st < 7; st++) mob[st] = coachMethod730.as(st, () => exerciseList('mobility')); } finally { c537._t.weekPlan = wp0; }
    /* the next block: the main lifts stay, others rotate */
    const g = goal518(), save = g.startDate;
    const lift = (st, b) => { const d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() - 28 * b - 1); g.startDate = d.toISOString().slice(0, 10); try { return coachMethod730.as(st, () => exerciseList('lower').map(x => x.split('|')[0])); } finally { g.startDate = save; } };
    const b0 = lift(0, 0), b1 = lift(0, 1);
    /* a home gym with dumbbells only: every pick must be doable */
    const eq = S.equipment = S.equipment || {};
    const before = JSON.stringify(trainingEquipment());
    const lib = (n) => self543._t.LIB.find(y => y[0] === n);
    return { week, all: all.size, mob, b0, b1, ext: exerciseList('lower').length };
  });
  assert(r.all >= 80, 'coaches use many different exercises: ' + r.all);
  assert(r.week[0].includes('Hack squat') && r.week[0].includes('Preacher curl'), 'The Beast: machines and isolation');
  assert(r.week[1].includes('Barbell row') && r.week[1].includes('Close-grip push-up'), 'The Drill Sergeant: classic basics');
  assert(r.week[2].includes('Front squat') && r.week[2].includes('Trap bar deadlift') && r.week[2].includes('Bulgarian split squat'), 'The Athlete: athletic and one-leg moves');
  assert(r.week[3].includes('Smith machine squat') && r.week[3].includes('Incline dumbbell curl'), 'The Scientist: stable and stretched moves');
  assert(r.week[4].includes('Barbell back squat') && r.week[4].includes('Lat pulldown'), 'The Personal Trainer: the standard plan in block 1');
  assert(r.week[6].includes('Dumbbell floor press') && !r.week[6].some(n => /Barbell back squat|Deadlift$/.test(n)), 'The Zen Coach: gentle choices');
  assert(r.b0[0] === r.b1[0], 'main lift kept for the next block: ' + r.b0[0] + ' / ' + r.b1[0]);
  assert(r.b0.join() !== r.b1.join(), 'other exercises rotate in the next block');
  const cardio = Object.values(r.mob).map(m => m[0].split('|')[0]);
  assert(new Set(Object.values(r.mob).map(m => m.join())).size >= 6, 'cardio and mobility days differ by coach');
  assert(/Incline treadmill walk/.test(r.mob[0][0]) && /Treadmill run/.test(r.mob[1][0]) && /Air bike sprint/.test(r.mob[2].join()) && /Gentle breathing/.test(r.mob[6].join()), 'coach cardio: ' + cardio.join(', '));

  /* 7.6.1 more of the library: rotating power moves, a finisher, shrugs, wider core rotation */
  const more = await page.evaluate(() => {
    S.train537.level = 'exp';
    const g = goal518(), save = g.startDate, used = new Set();
    const at = (b, f) => { const d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() - 28 * b - 1); g.startDate = d.toISOString().slice(0, 10); try { return f(); } finally { g.startDate = save; } };
    const power = [0, 1, 2, 3].map(b => at(b, () => coachMethod730.as(2, () => exerciseList('lower')[0].split('|')[0])));
    for (let st = 0; st < 7; st++) for (const b of [0, 1, 2, 3]) at(b, () => coachMethod730.as(st, () => ['lower','posterior','push','pull','upper'].forEach(k => exerciseList(k).forEach(r => used.add(r.split('|')[0])))));
    const drill = coachMethod730.as(1, () => ['push', 'pull', 'upper', 'lower'].map(k => exerciseList(k)));
    const beast = coachMethod730.as(0, () => exerciseList('pull'));
    return { power, used: used.size, drill, beast };
  });
  assert(new Set(r.power = more.power).size >= 3 && more.power.includes('Power clean'), 'The Athlete’s power move changes each block: ' + more.power.join(', '));
  assert(more.used >= 160, 'most of the library is used across coaches and blocks: ' + more.used);
  assert(/Burpee|thruster|Battle ropes|Sled push|clean and press|Wall ball|Mountain climber|Jump squat/.test(more.drill[0].slice(-1)[0]), 'Drill Sergeant finisher: ' + more.drill[0].slice(-1)[0]);
  assert(more.drill.every(d => d.length <= 7), 'finisher only when there is room');
  assert(/shrug/i.test(more.beast.join()), 'The Beast adds shrugs on back day');

  /* a beginner gets no hard moves; a 68-year-old gets no heavy barbell work */
  const safe = await page.evaluate(() => {
    const K = ['lower', 'posterior', 'push', 'pull', 'upper'];
    S.train537.level = 'beginner';
    const beg = coachMethod730.as(2, () => K.flatMap(k => exerciseList(k).map(x => x.split('|')[0])));
    S.train537.level = 'exp'; S.profile.age = 68;
    const old = coachMethod730.as(0, () => K.flatMap(k => exerciseList(k).map(x => x.split('|')[0])));
    const wp1 = c537._t.weekPlan; c537._t.weekPlan = () => ({ plan: [0, 1, 2, 3, 4, 5, 6].map(i => ({ i, main: 'C', min: 25 })) });
    let oldMob; try { oldMob = coachMethod730.as(1, () => exerciseList('mobility')); } finally { c537._t.weekPlan = wp1; }
    S.profile.age = 35;
    return { beg, old, oldMob };
  });
  assert(!safe.beg.some(n => /Nordic|Front squat|Push press|Pendlay|Renegade|Copenhagen|Box jump|clean|snatch|Toes-to-bar|Burpee/i.test(n)), 'beginner Athlete: no hard moves: ' + safe.beg.join(', '));
  assert(!safe.old.some(n => /^(Barbell back squat|Deadlift|Hack squat|T-bar row|Barbell hip thrust)$/.test(n)), '68-year-old Beast: no heavy barbell work: ' + safe.old.join(', '));
  assert(!/Treadmill run|Jump rope/.test(safe.oldMob.join()), '68-year-old Drill Sergeant cardio is a walk: ' + safe.oldMob.join(', '));

  /* equipment: bodyweight only */
  const home = await page.evaluate(() => {
    const te = trainingEquipment; window.trainingEquipment = trainingEquipment = () => Object.assign({}, te(), { gear: [] });
    try {
      S.train537.level = 'exp';
      return [0, 1, 2, 3, 5, 6].flatMap(st => coachMethod730.as(st, () => ['lower', 'push', 'pull'].flatMap(k => exerciseList(k).map(x => x.split('|')[0]))))
        .filter(n => { const x = self543._t.LIB.find(y => y[0] === n); return x && x[2]; });
    } finally { window.trainingEquipment = trainingEquipment = te; }
  });
  assert(!home.some(n => /Hack squat|Smith|T-bar|Preacher|Cable|machine/i.test(n)), 'no machine picks without machines: ' + [...new Set(home)].join(', '));

  /* the plan page explains the new moves */
  await page.evaluate(() => { const p = coachPrefs(); p.auto = false; p.style = 0; S.train537.level = 'exp'; save(); coachPlan740.open(); });
  await page.waitForTimeout(500); // the page draws once more just after it opens, which folds the days again
  await page.evaluate(() => document.querySelectorAll('.cp740-day').forEach(d => d.open = true));
  const txt = await t.text();
  assert(/Hack squat/.test(txt) && /Preacher curl/.test(txt) && /braced on a pad/.test(txt), 'plan page lists and explains The Beast\u2019s exercises');
  await t.noErrors();
});
