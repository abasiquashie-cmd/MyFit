// 7.0.0: body focus. Build areas get real extra work, slim areas get honest advice, and after a baby
// the core work follows a gentle path until a doctor or physio clears it.
const { run } = require('./helpers.cjs');

run('bodyfocus', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');

  // Setup: the goals step asks the question.
  await t.open();
  await page.evaluate(() => { const s = setup596(); s.step = 2; Object.assign(s.draft, { name: 'Sam', age: '40', height: '170', weight: '185', sex: 'female' }); tab = 'Home'; render(); });
  await page.waitForTimeout(300);
  assert(/Body focus \(optional\)[\s\S]*Build up[\s\S]*Slim down[\s\S]*I’ve had a baby/i.test(await t.text()), 'question in the goals step');

  await t.user({ name: 'Him', sex: 'male', days: 5 });
  const rows = (k) => page.evaluate((k) => exerciseList(k), k);
  const sets = (list, name) => +((list.find((r) => r.split('|')[0] === name) || '').split('|')[1] || 0);
  await page.evaluate(() => { S.goal518 = Object.assign({}, goal518(), { dir: 'bulk' }); });
  const lower0 = await rows('lower'), upper0 = await rows('upper');

  // Build legs, chest and arms through the sheet; a smaller waist with a muscle goal adds shoulders and back.
  await page.evaluate(() => bodyFocus700.open()); await page.waitForTimeout(200);
  for (const [kind, label] of [['Build', 'Bigger legs'], ['Build', 'Bigger chest'], ['Build', 'Bigger arms'], ['Slim', 'Smaller waist']]) {
    const box = kind === 'Build' ? 0 : 1;
    await page.locator('#sheet517 .bf700-chips').nth(box).locator('button', { hasText: label }).click(); await page.waitForTimeout(120);
  }
  const st = await page.evaluate(() => ({ b: S.bodyFocus700, p: S.profile.priorities, on: document.querySelectorAll('#sheet517 .bf700-chip.on').length, txt: document.getElementById('sheet517').innerText }));
  assert.deepStrictEqual(st.b.build, ['legs', 'chest', 'arms']);
  assert.deepStrictEqual(st.b.lose, ['waist']);
  assert.strictEqual(st.on, 4, 'chosen chips highlighted');
  assert(['legs', 'chest', 'arms'].every((a) => st.p.includes(a)), 'priorities follow the build list');
  assert(/Smaller waist[\s\S]*shoulder and back/.test(st.txt), st.txt);
  assert(/can’t be burned from one spot/.test(st.txt));
  assert(/isn’t set to lose fat/.test(st.txt), 'bulk goal: suggests changing the goal for slimming');

  const lower1 = await rows('lower'), upper1 = await rows('upper');
  assert.strictEqual(sets(lower1, 'Leg press'), sets(lower0, 'Leg press') + 1, 'legs: leg press gets a set');
  assert.strictEqual(sets(upper1, 'Dumbbell bench press'), sets(upper0, 'Dumbbell bench press') + 1, 'chest: bench gets a set');
  assert.strictEqual(sets(upper1, 'Chest-supported row'), sets(upper0, 'Chest-supported row') + 1, 'a row counts once (back), not as chest');
  assert(sets(upper1, 'Biceps curl') > sets(upper0, 'Biceps curl'), 'arms: curls get a set');
  assert(upper1.every((r) => +r.split('|')[1] <= 5 || isNaN(+r.split('|')[1])), 'no move above 5 sets');
  await page.evaluate(() => closeSheet517());

  // Profile row.
  await page.evaluate(() => { tab = 'Profile'; render(); }); await page.waitForTimeout(300);
  assert(/Body focus\s*Build legs, chest, arms · slim waist/i.test(await page.evaluate(() => document.getElementById('row700').textContent)));

  // Her: slim belly, arms, back fat after a baby, with a fat-loss goal.
  await page.evaluate(() => { S.goal518 = Object.assign({}, goal518(), { dir: 'cut' }); S.bodyFocus700 = { build: [], lose: ['belly', 'arms', 'back'], baby: false }; S.profile.priorities = []; });
  await page.evaluate(() => { S.bodyFocus700.lose = ['arms', 'back']; S.profile.priorities = []; });
  const pull0 = await rows('pull');
  await page.evaluate(() => { S.bodyFocus700.lose = ['belly', 'arms', 'back']; });
  await page.evaluate(() => bodyFocus700.open()); await page.waitForTimeout(150);
  // Ticking the baby box: fully recovered is the default, so the usual plan stays, with core work for the stomach.
  await page.locator('#sheet517 .bf700-baby input').check(); await page.waitForTimeout(200);
  let txt = await page.evaluate(() => document.getElementById('sheet517').innerText);
  assert(/How are you since the birth\?/.test(txt) && !/diastasis/.test(txt), txt);
  assert(/Flatter stomach: a strong deep core/.test(txt), 'recovered: core work for a flatter stomach');
  assert.strictEqual(await page.evaluate(() => bodyFocus700.postpartum()), false, 'recovered: no gentle path');
  assert(await page.evaluate(() => S.profile.priorities.includes('core')), 'flatter stomach adds core priority');
  // Still recovering: the gentle path.
  await page.locator('#sheet517 button', { hasText: 'Still recovering' }).click(); await page.waitForTimeout(200);
  txt = await page.evaluate(() => document.getElementById('sheet517').innerText);
  assert(/How your coach will get you there[\s\S]*Flatter stomach, slimmer arms, less back fat: fat can’t be burned/.test(txt), txt);
  assert(!/isn’t set to lose fat/.test(txt), 'fat-loss goal: no goal nudge');
  assert(/After a baby[\s\S]*diastasis recti[\s\S]*Weeks 1–4/.test(txt));
  let pull1 = await rows('pull');
  assert(!pull1.some((r) => /plank|crunch|sit-up|leg raise/i.test(r.split('|')[0]) && !/knees/.test(r)), 'no planks or crunches: ' + pull1);
  assert(pull1.some((r) => /^(Core breathing|Heel slide|Pelvic tilt)\|/.test(r)), 'gentle core moves: ' + pull1);
  assert(await page.evaluate(() => exerciseExamples.has('Heel slide') && exerciseExamples.has('Core breathing')), 'how-tos for the new moves');

  // Weeks 5–8 step up.
  await page.evaluate(() => { S.bodyFocus700.coreStart = '2026-11-16'; });
  pull1 = await rows('pull');
  assert(pull1.some((r) => /^(Dead bug|Bird dog|Side plank \(knees\))\|/.test(r)), 'week 6 moves: ' + pull1);

  // Workout tab line.
  await page.evaluate(() => { closeSheet517(); tab = 'Workout'; render(); }); await page.waitForTimeout(300);
  const note = await page.evaluate(() => (document.getElementById('bf700-note') || {}).textContent || '');
  assert(/gentle core after baby \(step 2 of 3\)/.test(note), note);

  // Cleared by a physio: the usual core work returns.
  await page.evaluate(() => bodyFocus700.clear());
  await page.evaluate(() => { S.bodyFocus700.lose = ['arms', 'back']; S.profile.priorities = []; });
  assert.deepStrictEqual(await rows('pull'), pull0, 'usual core work back after clearance');
  // Pregnant: left to the pregnancy-safe plan, not this path.
  await page.evaluate(() => { S.bodyFocus700.cleared = false; S.care686 = { preg: 'pregnant' }; });
  assert.strictEqual(await page.evaluate(() => bodyFocus700.postpartum()), false);
  // Health check "gave birth" turns the path on without the box.
  await page.evaluate(() => { S.bodyFocus700.baby = false; S.care686 = { preg: 'post' }; });
  assert.strictEqual(await page.evaluate(() => bodyFocus700.postpartum()), true);

  // 7.0.1 Progress that matches the focus: only the tape measurements and photo views that fit.
  await page.evaluate(() => { S.care686 = {}; S.bodyFocus700 = { build: ['glutes'], lose: ['belly', 'arms', 'back'], baby: false };
    S.measure.push({ date: '2026-11-23', v: ['', '34', '', '24', '12.5'] }); save(); tab = 'Profile'; render(); });
  await page.waitForTimeout(500);
  let card = await page.evaluate(() => { const c = document.getElementById('bf701'); return c && c.offsetParent ? c.innerText.replace(/\s+/g, ' ') : ''; });
  assert(/Body focus progress/.test(card), 'card on Profile → Progress: ' + card);
  assert(/Waist 34 in first measurement[\s\S]*Thigh 24 in[\s\S]*Arm 12.5 in/.test(card) && !/Chest/.test(card), card);
  assert(/Front[\s\S]*Side[\s\S]*Back/.test(card), 'photo views for belly, glutes and back fat');
  assert(/Measure now · due/.test(card), 'due after 2 weeks');
  // Switching to My plan hides it with the rest of Progress.
  await page.locator('#app .lu-seg button', { hasText: 'My plan' }).click(); await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => !!document.getElementById('bf701').offsetParent), false, 'hidden under My plan');
  await page.locator('#app .lu-seg button', { hasText: 'Progress' }).click(); await page.waitForTimeout(150);
  // Measure: only the fitting boxes; the change shows in the right colour.
  await page.locator('#bf701 button', { hasText: 'Measure now' }).click(); await page.waitForTimeout(200);
  assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#sheet517 input')].map((i) => i.id)), ['bf701-m1', 'bf701-m3', 'bf701-m4']);
  await page.fill('#bf701-m1', '33'); await page.fill('#bf701-m3', '24.5');
  await page.locator('#sheet517 button', { hasText: 'Save' }).click(); await page.waitForTimeout(500);
  card = await page.evaluate(() => document.getElementById('bf701').innerHTML);
  assert(/33 in <span class="bf701-d up">−1 in since/.test(card), 'waist down is good: ' + card);
  assert(/24.5 in <span class="bf701-d up">\+0.5 in since/.test(card), 'thigh up is good for glutes');
  assert(/Update measurements/.test(card), 'not due after measuring');
  assert.deepStrictEqual(await page.evaluate(() => S.measure.at(-1)), { date: '2026-12-21', v: ['', '33', '', '24.5', ''] });
  // Photo button opens the photo sheet for the first missing view, on the Progress page, where the card leads.
  await page.locator('#bf701 button', { hasText: 'Add front photo' }).click(); await page.waitForTimeout(600);
  const pg = await page.evaluate(() => ({ tab, view: PH523.view, first: document.querySelector('#app > .rd-pghead + *').id, sheet: document.getElementById('sheet517').innerText }));
  assert.strictEqual(pg.tab, 'Progress'); assert.strictEqual(pg.view, 'front'); assert.strictEqual(pg.first, 'bf701');
  assert(/Add a photo/.test(pg.sheet), pg.sheet);
  // Nothing picked: no card.
  await page.evaluate(() => { closeSheet517(); S.bodyFocus700 = { build: [], lose: [] }; render(); }); await page.waitForTimeout(300);
  assert.strictEqual(await page.evaluate(() => !!document.getElementById('bf701')), false);
});
