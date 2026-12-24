// 6.9.3: shorter setup (health and allergy questions ask yes/no first, times on one row) and one daily check-in.
const { run } = require('./helpers.cjs');

run('setup-checkin', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T08:00:00');
  await t.open();

  // My Gym step: the health check asks one question first.
  await page.evaluate(() => setupGo596(5)); await page.waitForTimeout(300);
  let h = await page.evaluate(() => ({ boxes: document.querySelectorAll('#app .hc680 input[type=checkbox]').length, gate: !!document.querySelector('#app .hc693'), times: document.querySelectorAll('#app .sl693-times input[type=time]').length }));
  assert.strictEqual(h.boxes, 0, 'no checkboxes before the question is answered');
  assert(h.gate, 'health gate shows');
  assert.strictEqual(h.times, 3, 'wake, bed and training on one row');
  await page.locator('#app .hc693 button', { hasText: 'None of these' }).click();
  h = await page.evaluate(() => ({ d: setup596().draft.health680, on: document.querySelector('#app .hc693 button.on') && document.querySelector('#app .hc693 button.on').textContent }));
  assert.deepStrictEqual(h.d, ['none']);
  assert.strictEqual(h.on, 'None of these');
  await page.locator('#app .hc693 button', { hasText: 'Yes, one or more' }).click();
  assert.strictEqual(await page.locator('#app .hc680 input[value=heart]').count(), 1, 'list opens on Yes');
  await page.locator('#app .hc680 input[value=heart]').check();
  assert.deepStrictEqual(await page.evaluate(() => setup596().draft.health680), ['heart']);
  // Redraw keeps the list open while something is ticked.
  await page.evaluate(() => render()); await page.waitForTimeout(200);
  assert.strictEqual(await page.locator('#app .hc680 input[value=heart]:checked').count(), 1);
  // The wake time still saves from the shorter row.
  await page.locator('#app .sl693-times input').first().fill('06:15');
  assert.strictEqual(await page.evaluate(() => setup596().draft.wake5924), '06:15');

  // Food step: allergies ask yes/no first.
  await page.evaluate(() => setupGo596(4)); await page.waitForTimeout(300);
  const vis = () => page.evaluate(() => [...document.querySelectorAll('#app .allergy516 > label')].filter((l) => l.offsetParent).length);
  assert.strictEqual(await vis(), 0, 'allergy list hidden at first');
  await page.locator('#app .sl693-yn button', { hasText: 'Yes' }).click();
  assert(await vis() >= 9, 'allergy list shows on Yes');
  await page.locator('#app .allergy516 > label', { hasText: 'Peanuts' }).locator('input').check();
  assert.strictEqual(await page.evaluate(() => setup596().draft.allergy516_peanuts), true);
  await page.evaluate(() => render()); await page.waitForTimeout(200);
  assert(await vis() >= 9, 'list stays open while one is ticked');

  // Coach step: coaches in one swipe row, coaching levels show only the chosen detail.
  await page.evaluate(() => setupGo596(6)); await page.waitForTimeout(300);
  await page.evaluate(() => { const m = document.querySelector('#app .sl684-maya'); if (m) m.open = false; }); // open only until her new line is recorded
  const c = await page.evaluate(() => ({ h: document.querySelector('#app .orientation-shell').offsetHeight, roster: document.querySelector('#app .roster5171').offsetHeight, small: [...document.querySelectorAll('#app .cl630-opt small')].filter((s) => s.offsetParent).length }));
  assert(c.roster < 400, 'roster is one row: ' + c.roster);
  assert.strictEqual(c.small, 1);
  assert(c.h < 1750, 'coach step shorter: ' + c.h); // 7.5.0 room for the compact coach recommendation

  // One check-in, for a set-up user.
  await t.user({ name: 'Sam', coach: 16 });
  await page.evaluate(() => { tab = 'Coach'; render(); }); await page.waitForTimeout(700);
  const btn = page.locator('#app .rd-checkin button.rd-secondary');
  assert.strictEqual((await btn.textContent()).trim(), 'Check in');
  await btn.click(); await page.waitForTimeout(300);
  assert(await page.locator('#sheet517', { hasText: 'Daily check-in' }).count(), 'sheet opens');
  await page.locator('#sheet517 button', { hasText: 'Stressed' }).click();
  await page.locator('#sheet517 button', { hasText: 'Sore' }).click();
  await page.locator('#sheet517 button', { hasText: 'Save' }).last().click(); await page.waitForTimeout(500);
  const s = await page.evaluate(() => ({ c: S.checkin518[today()], r: S.recovery[today()], m: Object.values(coachPrefs().moodByCoach || {}).map((x) => x.value), meta: document.querySelector('#app .rd-checkin .rd-meta').textContent, b: document.querySelector('#app .rd-checkin button.rd-secondary').textContent }));
  assert.strictEqual(s.c.mood, 'Stressed');
  assert.strictEqual(s.r.soreness, 4);
  assert(s.m.includes('stressed'), 'mood feeds the voice follow-ups');
  assert(/^Today: 7\.5 h sleep · ok energy · stressed mood · sore$/.test(s.meta), s.meta);
  assert.strictEqual(s.b, 'Update');
  // Coach follow-ups moved to More; no mood buttons there.
  const more = await page.evaluate(() => { const d = document.querySelector('#rdCoachMore [data-rd="followup"]'); return { has: !!d, mood: d ? /Unmotivated|Ready to go/.test(d.textContent) : null }; });
  assert(more.has, 'follow-ups in More');
  assert.strictEqual(more.mood, false);
  // Today: the readiness form is now the check-in result and a button.
  await page.evaluate(() => { tab = 'Home'; render(); }); await page.waitForTimeout(500);
  const td = await page.evaluate(() => ({ form: !!document.getElementById('recSleep'), sum: (document.querySelector('#app .ci693-sum') || {}).textContent }));
  assert(!td.form, 'old readiness form gone');
  assert(/stressed mood/.test(td.sum || ''), td.sum);
});
