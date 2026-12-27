// 6.8.0: experience question and health check in setup; knee-friendly legs and balance work.
const { run } = require('./helpers.cjs');

run('health', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');

  // The gym step of a brand-new setup shows both questions.
  await t.open();
  await page.evaluate(() => { const s = setup596(); s.step = 5; s.paused = false; save(); tab = 'Home'; render(); });
  await page.waitForTimeout(300);
  const step = await t.text();
  assert(step.includes('How long have you been training?'), 'experience question shown');
  assert(step.includes('Health check') && step.includes('high blood pressure'), 'health check shown');
  await page.selectOption('[data-exp680] select', 'some');
  await page.locator('.hc693 button', { hasText: 'Yes, one or more' }).click();
  await page.check('.hc680 input[value=heart]');
  const draft = await page.evaluate(() => setup596().draft);
  assert.strictEqual(draft.level680, 'some');
  assert.deepStrictEqual(draft.health680, ['heart']);
  assert((await page.textContent('.hc680 [data-hc-say]')).includes('easy on salt'), 'advice for heart');
  await page.check('.hc680 input[value=none]');
  assert.strictEqual(await page.isChecked('.hc680 input[value=heart]'), false, '"None of these" clears the others');

  // A 60-year-old with knee limits and high blood pressure.
  await t.user({ age: '60', sex: 'male', days: 3, equipment: 'home', trainingGear: ['bands', 'bench'], movementRestrictions: ['floor', 'deepsquat'], limitations: 'knee arthritis', duration: 30, goal: 'maintain', level680: 'beginner', health680: ['heart'] });
  const r = await page.evaluate(() => { const d8 = new Date(today() + 'T12:00:00'); d8.setDate(d8.getDate() - 8); const k8 = d8.toISOString().slice(0, 10); S.setup596.approved = k8; S.train537.start = k8; /* past week 1 */ return {
    full: exerciseList('full'), posterior: exerciseList('posterior'),
    level: S.train537.level, asked: S.train537.lvAsked,
    rs: S.profile.trainingEquipment.restrictions, salt: !!S.prep.lowSalt680,
    salty: recipes.filter((x) => recipeAllowed(x)).some((x) => health680._t.salty(x)),
    smoked: health680._t.salty(recipes.find((x) => x[2].some((i) => i[0] === 'montreal smoked meat')))
  }; });
  assert.strictEqual(r.level, 'beginner'); assert.strictEqual(r.asked, 1);
  assert(r.rs.includes('cond_heart'), 'heart condition plans gently');
  assert(r.salt && r.smoked && !r.salty, 'salty dishes left out of the plan');
  assert(r.full.some((x) => x.startsWith('Sit-to-stand|')), 'full-body day has leg work: ' + r.full.join(' ; '));
  assert(r.full.some((x) => x.startsWith('Single-leg balance|')), 'balance work at 60+');
  assert(!r.full.concat(r.posterior).some((x) => /squat|lunge|bridge|plank/i.test(x)), 'no deep squats or floor moves');

  // Workout tab: breathing cue and the health check in More.
  await t.tab('Workout');
  const wo = await t.text();
  assert(wo.includes('Don\u2019t hold your breath'), 'breathing cue on the session');
  await page.locator('#app .rd-more > summary').click(); // 7.17.0 a pull-down
  await page.click('[data-hc680]');
  await page.waitForSelector('#sheet517 .hc680');
  assert(await page.isChecked('#sheet517 .hc680 input[value=heart]'), 'saved answers shown');
  await page.check('#sheet517 .hc680 input[value=chest]');
  await page.click('#sheet517 button:has-text("Save")');
  await page.waitForTimeout(300);
  assert((await t.text()).includes('Check with your doctor before training'), 'doctor warning after chest pain');

  // A 30-year-old with no limits keeps their plan; no balance work added.
  await t.reset();
  await t.user({ level680: 'adv' });
  const y = await page.evaluate(() => ({ full: exerciseList('full'), lv: S.train537.level, adv: S.train537.adv, salt: !!(S.prep && S.prep.lowSalt680) }));
  assert.strictEqual(y.lv, 'exp'); assert.strictEqual(y.adv, 1); assert.strictEqual(y.salt, false);
  assert(!y.full.some((x) => /Sit-to-stand|balance/.test(x)), 'unchanged for a young lifter');
});
