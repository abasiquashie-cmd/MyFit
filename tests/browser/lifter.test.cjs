// 6.8.7: experienced lifters: only the main lift is heavy, back-off sets sit between, and warm-up sets come from today's weight.
const { run } = require('./helpers.cjs');
const U = { sex: 'male', age: '29', height: '180', weight: '185', days: 5, time: '06:00', equipment: 'gym', level680: 'adv', goal: 'bulk', goal518: { dir: 'strong', weeks: 16 }, otherTargets: [{ dir: 'bulk', weeks: 16 }], coach: 3 };
const R = (row) => String(row).split('|');

run('lifter', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T06:00:00');
  await t.user(U);
  const days = await page.evaluate(() => ['lower', 'push', 'pull', 'posterior', 'upper'].map((k) => exerciseList(k)));
  for (const list of days) {
    const first = R(list[0]);
    assert.strictEqual(first[2], '3–6', 'main lift heavy: ' + list[0]);
    list.slice(1).forEach((row) => {
      const p = R(row);
      if (/back-off sets$/.test(p[0])) assert.strictEqual(p[2], '6–9', 'back-off range: ' + row);
      else if (p[0] === 'Front squat') assert.strictEqual(p[2], '4–6', 'second squat day (6.9.0): ' + row);
      else if (/^\d/.test(p[2])) assert(+p[2].split('–')[0] >= 6, 'no other move below 6 reps: ' + row);
    });
  }
  assert(days.flat().some((r) => /^Incline dumbbell press\|\d\|6–10$/.test(r)), 'second compound at 6–10: ' + days[1]);

  // Warm-up steps from today's weight.
  const steps = await page.evaluate(() => [95, 225, 315].map((w) => warmup687.text(w)));
  assert.strictEqual(steps[2], 'Bar × 10 · 125 lb × 5 · 190 lb × 3 · 250 lb × 1');
  assert(/^Bar × 10 · 90 lb × 5 · 135 lb × 3 · 180 lb × 1$/.test(steps[1]), steps[1]);

  // In the live workout: shown before the first set, above the weight box, gone after a set.
  await t.tab('Workout');
  await page.locator('#app button', { hasText: 'Start workout' }).first().click(); await page.waitForTimeout(500);
  const acc = page.getByText('I understand and accept · Start workout'); if (await acc.count()) { await acc.click(); await page.waitForTimeout(500); }
  { const sk = page.locator('#sheet517 button:visible', { hasText: 'Skip' }); await sk.first().waitFor({ timeout: 2500 }).catch(() => {}); if (await sk.count()) { await sk.first().click(); await page.waitForTimeout(150); } } // 6.9.5 warm-up offer
  await page.evaluate(() => { warmstep754.fold(true); liveQuick725.paint(); }); // the folded list; the steps are in betweenlifts
  await page.fill('#entryLoad', '315'); await page.waitForTimeout(200);
  await page.locator('#entryPanel .lq-warm > summary').click(); // 7.25.0 warm-up sets are a pull-down
  const card = await page.evaluate(() => { const w = document.querySelector('#entryPanel .wu687'); return w && { text: w.innerText, next: w.nextElementSibling && w.nextElementSibling.className }; });
  assert(card && /250 lb × 1/.test(card.text), 'warm-up card shows steps');
  assert(await page.evaluate(() => { const w = document.querySelector('#entryPanel .wu687').parentElement; return w.classList.contains('lq-warm') && w.nextElementSibling.classList.contains('wo-pair'); }), 'its pull-down sits right above the weight');
  { const o = page.locator('#entryPanel .lq-other'); if (await o.getAttribute('aria-expanded') === 'false') await o.click(); } // 7.25.0 typing is under Other
  await page.fill('#entryReps', '5'); await page.locator('#app button', { hasText: 'Log set' }).click(); await page.waitForTimeout(500);
  assert.strictEqual(await page.locator('#entryPanel .wu687').count(), 0, 'gone after the first work set');

  // A muscle goal keeps hypertrophy ranges on the other moves; beginners aren't changed.
  await t.reset();
  await t.user({ ...U, goal518: { dir: 'bulk', weeks: 16 }, otherTargets: [] });
  const mus = await page.evaluate(() => exerciseList('lower'));
  assert(mus.slice(1).every((row) => { const p = R(row); return !/^\d/.test(p[2]) || /back-off/.test(p[0]) || +p[2].split('–')[0] >= 8; }), 'muscle goal: other moves 8+ reps: ' + mus);
  await t.reset();
  await t.user({ ...U, level680: 'beginner' });
  const beg = await page.evaluate(() => exerciseList('lower'));
  assert(beg.every((row) => { const p = R(row); return !/^\d/.test(p[2]) || parseInt(p[2], 10) >= 5; }), 'beginner: no heavy triples: ' + beg);
});
