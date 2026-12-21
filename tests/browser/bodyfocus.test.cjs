// 7.0.0 / 7.1.0: body focus, picked on a tap-to-pick body map. Build areas get real extra work, slim areas get honest advice, and after a baby
// the core work follows a gentle path until a doctor or physio clears it.
const { run } = require('./helpers.cjs');

run('bodyfocus', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');

  // Setup: the goals step shows the body map, with the figure that matches the sex picked.
  await t.open();
  await page.evaluate(() => { const s = setup596(); s.step = 2; Object.assign(s.draft, { name: 'Sam', age: '40', height: '170', weight: '185', sex: 'female' }); tab = 'Home'; render(); });
  await page.waitForTimeout(300);
  assert(/Body focus \(optional\)[\s\S]*Tap the body[\s\S]*Front[\s\S]*Back[\s\S]*I’ve had a baby/i.test(await t.text()), 'map in the goals step');
  assert(await page.evaluate(() => !!document.querySelector('#app .bf700-setup .bm710-fig svg.f-female')), 'female figure in setup');

  await t.user({ name: 'Him', sex: 'male', days: 5 });
  const rows = (k) => page.evaluate((k) => exerciseList(k), k);
  const sets = (list, name) => +((list.find((r) => r.split('|')[0] === name) || '').split('|')[1] || 0);
  await page.evaluate(() => { S.goal518 = Object.assign({}, goal518(), { dir: 'bulk' }); });
  const lower0 = await rows('lower'), upper0 = await rows('upper');

  // Tap the figure: a part opens Build up / Tone / Slim down.
  await page.evaluate(() => bodyFocus700.open()); await page.waitForTimeout(200);
  assert(await page.evaluate(() => !!document.querySelector('#sheet517 svg.f-male')), 'male figure for him');
  await page.locator('#sheet517 .bm710-p[data-part="chest"]').first().dispatchEvent('click'); await page.waitForTimeout(150);
  let pick = await page.evaluate(() => document.querySelector('#sheet517 .bm710-pick').innerText.replace(/\s+/g, ' '));
  assert(/Chest Build up Tone Slim down/.test(pick), pick);
  await page.locator('#sheet517 .bm710-pick button', { hasText: 'Build up' }).click(); await page.waitForTimeout(150);
  assert(await page.evaluate(() => document.querySelector('#sheet517 .bm710-p[data-part="chest"]').classList.contains('m-build')), 'chest coloured as build');
  // The stomach has no Build up.
  await page.locator('#sheet517 .bm710-p[data-part="belly"]').first().dispatchEvent('click'); await page.waitForTimeout(150);
  pick = await page.evaluate(() => document.querySelector('#sheet517 .bm710-pick').innerText.replace(/\s+/g, ' '));
  assert(/Stomach Tone Slim down/.test(pick) && !/Build up/.test(pick), pick);
  // Back view, and the list for people who'd rather not tap the figure.
  await page.locator('#sheet517 .bm710-seg button', { hasText: 'Back' }).click(); await page.waitForTimeout(150);
  assert(await page.evaluate(() => !!document.querySelector('#sheet517 .bm710-p[data-part="glutes"]')), 'back view shows glutes');
  await page.evaluate(() => { bodyFocus700.set('quads', 'build'); bodyFocus700.set('biceps', 'build'); bodyFocus700.set('triceps', 'tone'); bodyFocus700.set('waist', 'slim'); });
  await page.waitForTimeout(150);
  const st = await page.evaluate(() => ({ b: S.bodyFocus700, p: S.profile.priorities, txt: document.getElementById('sheet517').innerText, tags: document.querySelectorAll('#sheet517 .bm710-tag').length }));
  assert.deepStrictEqual(st.b.parts, { chest: 'build', quads: 'build', biceps: 'build', triceps: 'tone', waist: 'slim' });
  assert.strictEqual(st.tags, 5, 'chosen parts listed');
  assert(['legs', 'chest', 'arms', 'core'].every((a) => st.p.includes(a)), 'priorities follow the parts: ' + st.p);
  assert(/Waist and sides: fat can’t be burned from one spot/.test(st.txt), st.txt);
  assert(/isn’t set to lose fat/.test(st.txt), 'bulk goal: suggests changing the goal for slimming');
  assert(/Toning triceps:/.test(st.txt) && /Smaller waist[\s\S]*shoulder and back/.test(st.txt), st.txt);

  const lower1 = await rows('lower'), upper1 = await rows('upper');
  assert(sets(lower1, 'Leg press') > sets(lower0, 'Leg press'), 'front of thighs: leg press gets a set');
  assert.strictEqual(sets(upper1, 'Dumbbell bench press'), sets(upper0, 'Dumbbell bench press') + 1, 'chest: bench gets a set');
  assert(sets(upper1, 'Biceps curl') > sets(upper0, 'Biceps curl'), 'biceps: curls get a set');
  assert(!upper1.some((r) => /side bend/i.test(r)), 'no weighted side bends with a waist pick');
  assert(upper1.every((r) => +r.split('|')[1] <= 5 || isNaN(+r.split('|')[1])), 'no move above 5 sets');
  // Old 7.0.x lists become parts.
  const mig = await page.evaluate(() => { const keep = S.bodyFocus700; S.bodyFocus700 = { build: ['legs', 'glutes'], lose: ['belly', 'back'] }; const p = JSON.stringify(bodyFocus700.parts()); S.bodyFocus700 = keep; return JSON.parse(p); });
  assert.deepStrictEqual(mig, { quads: 'build', hamstrings: 'build', glutes: 'build', belly: 'slim', lats: 'slim', traps: 'slim' });
  await page.evaluate(() => closeSheet517());

  // Profile row.
  await page.evaluate(() => { tab = 'Profile'; render(); }); await page.waitForTimeout(300);
  assert(/Body focus\s*Build chest, biceps, front of thighs · Tone triceps · Slim waist and sides/i.test(await page.evaluate(() => document.getElementById('row700').textContent)), await page.evaluate(() => document.getElementById('row700').textContent));

  // Her: slim belly, arms, back fat after a baby, with a fat-loss goal.
  await page.evaluate(() => { S.goal518 = Object.assign({}, goal518(), { dir: 'cut' }); S.bodyFocus700 = { parts: { biceps: 'slim', lats: 'slim' }, baby: false }; S.profile.priorities = []; });
  const pull0 = await rows('pull');
  await page.evaluate(() => { S.bodyFocus700.parts.belly = 'slim'; });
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
  assert(/How your coach will get you there[\s\S]*Arms, back fat and stomach: fat can’t be burned/.test(txt), txt);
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
  await page.evaluate(() => { delete S.bodyFocus700.parts.belly; S.profile.priorities = []; });
  assert.deepStrictEqual(await rows('pull'), pull0, 'usual core work back after clearance');
  // Pregnant: left to the pregnancy-safe plan, not this path.
  await page.evaluate(() => { S.bodyFocus700.cleared = false; S.care686 = { preg: 'pregnant' }; });
  assert.strictEqual(await page.evaluate(() => bodyFocus700.postpartum()), false);
  // Health check "gave birth" turns the path on without the box.
  await page.evaluate(() => { S.bodyFocus700.baby = false; S.care686 = { preg: 'post' }; });
  assert.strictEqual(await page.evaluate(() => bodyFocus700.postpartum()), true);

  // 7.0.1 Progress that matches the focus: only the tape measurements and photo views that fit.
  await page.evaluate(() => { S.care686 = {}; S.bodyFocus700 = { parts: { glutes: 'build', belly: 'slim', biceps: 'slim', lats: 'slim' }, baby: false }; S.measure701 = [{ date: '2026-11-23', hips: 40 }];
    S.measure.push({ date: '2026-11-23', v: ['', '34', '', '24', '12.5'] }); save(); tab = 'Profile'; render(); });
  await page.waitForTimeout(500);
  let card = await page.evaluate(() => { const c = document.getElementById('bf701'); return c && c.offsetParent ? c.innerText.replace(/\s+/g, ' ') : ''; });
  assert(/Body focus progress/.test(card), 'card on Profile → Progress: ' + card);
  assert(/Waist 34 in first measurement[\s\S]*Hips 40 in[\s\S]*Arm 12.5 in/.test(card) && !/Chest|Thigh/.test(card), card);
  assert(/Front[\s\S]*Side[\s\S]*Back/.test(card), 'photo views for belly, glutes and back fat');
  assert(/Measure now · due/.test(card), 'due after 2 weeks');
  // Switching to My plan hides it with the rest of Progress.
  await page.locator('#app .lu-seg button', { hasText: 'My plan' }).click(); await page.waitForTimeout(150);
  assert.strictEqual(await page.evaluate(() => !!document.getElementById('bf701').offsetParent), false, 'hidden under My plan');
  await page.locator('#app .lu-seg button', { hasText: 'Progress' }).click(); await page.waitForTimeout(150);
  // Measure: only the fitting boxes; the change shows in the right colour.
  await page.locator('#bf701 button', { hasText: 'Measure now' }).click(); await page.waitForTimeout(200);
  assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#sheet517 input')].map((i) => i.id)), ['bf701-m1', 'bf701-mhips', 'bf701-m4']);
  await page.fill('#bf701-m1', '33'); await page.fill('#bf701-mhips', '40.5');
  await page.locator('#sheet517 button', { hasText: 'Save' }).click(); await page.waitForTimeout(500);
  card = await page.evaluate(() => document.getElementById('bf701').innerHTML);
  assert(/33 in <span class="bf701-d up">−1 in since/.test(card), 'waist down is good: ' + card);
  assert(/40.5 in <span class="bf701-d up">\+0.5 in since/.test(card), 'hips up is good for glutes: ' + card);
  assert(/Update measurements/.test(card), 'not due after measuring');
  assert.deepStrictEqual(await page.evaluate(() => S.measure.at(-1)), { date: '2026-12-21', v: ['', '33', '', '', ''] });
  assert.deepStrictEqual(await page.evaluate(() => S.measure701.at(-1)), { date: '2026-12-21', hips: 40.5 });
  // Photo button opens the photo sheet for the first missing view, on the Progress page, where the card leads.
  await page.locator('#bf701 button', { hasText: 'Add front photo' }).click(); await page.waitForTimeout(600);
  const pg = await page.evaluate(() => ({ tab, view: PH523.view, first: document.querySelector('#app > .rd-pghead + *').id, sheet: document.getElementById('sheet517').innerText }));
  assert.strictEqual(pg.tab, 'Progress'); assert.strictEqual(pg.view, 'front'); assert.strictEqual(pg.first, 'bf701');
  assert(/Add a photo/.test(pg.sheet), pg.sheet);
  // Nothing picked: no card.
  await page.evaluate(() => { closeSheet517(); S.bodyFocus700 = { parts: {} }; render(); }); await page.waitForTimeout(300);
  assert.strictEqual(await page.evaluate(() => !!document.getElementById('bf701')), false);
});
