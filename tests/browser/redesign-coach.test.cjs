// 5.99.0 Redesign, step 4: the Coach tab follows the approved mockup.
const { run } = require('./helpers.cjs');

run('redesign-coach', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T08:00:00'); // Thursday: Back & biceps
  await t.user();
  await page.evaluate(() => { tab = 'Coach'; render(); });
  await page.waitForTimeout(700);
  const box = page.locator('#app > .rd-coach');
  assert(await box.isVisible(), 'new Coach layout shows');
  const hero = await box.locator('.rd-coach-hero').innerText();
  assert(/Carlos/.test(hero) && /Talk to Carlos/.test(hero) && /Manage coach/.test(hero), 'coach card: ' + hero);
  assert(await page.locator('#rdCPhoto').isVisible(), 'coach photo shows');
  assert(/Back & biceps today\./.test(await box.locator('.rd-brief').innerText()), 'briefing names today\'s workout');
  assert(await page.locator('#rdListen').isVisible(), 'Listen button shows');
  // 7.22.0 the briefing and check-in come first; the plan, this week and More are pull-downs, shut to start with
  const order = await box.evaluate((b) => [...b.children].map((x) => x.dataset.more || (x.className.match(/rd-(coach-hero|brief|checkin)/) || [])[1]).filter(Boolean));
  assert.deepStrictEqual(order, ['coach-hero', 'brief', 'checkin', 'CoachPlan', 'CoachWeek', 'Coach']);
  assert.strictEqual(await box.locator('.rd-more[open]').count(), 0, 'pull-downs start shut');
  // 7.59.0 the briefing says more, so the check-in is also a button in its corner until today's is done
  const quick = box.locator('.ck-in'); assert(await quick.evaluate((b) => b.getBoundingClientRect().height >= 44 && b.getBoundingClientRect().bottom <= document.querySelector('nav').getBoundingClientRect().top), 'a check-in button shows without scrolling');
  await quick.click(); assert(await page.locator('#sheet517', { hasText: 'Daily check-in' }).isVisible(), 'and opens the check-in'); await page.evaluate(() => closeSheet517());
  const pull = (k) => box.locator('[data-more="' + k + '"] > summary');
  assert(/Balanced all-round/.test(await pull('CoachPlan').innerText()), 'the plan pull-down names the approach');
  assert(/Workouts \d+ \/ \d+ · Food logs \d+ \/ 7/.test(await pull('CoachWeek').innerText()), 'this week shows its numbers while shut');
  await pull('CoachPlan').click(); await pull('CoachWeek').click();
  assert(await page.locator('#cp740-card button', { hasText: 'Read your plan' }).isVisible(), 'Read your plan is in the pull-down');
  assert(/Workouts[\s\S]*Food logs/.test(await box.locator('.rd-cweek').innerText()), 'this week bars');
  await page.evaluate(() => render()); await page.waitForTimeout(500);
  assert.strictEqual(await box.locator('.rd-more[open]').count(), 2, 'they stay open after a redraw');
  // Panels open the old content in place
  const open = async (btn, id, re) => {
    await box.locator('button:visible', { hasText: btn }).first().click(); await page.waitForTimeout(150);
    const p = page.locator('#rdCP-' + id);
    assert(await p.isVisible(), btn + ' opens');
    assert(re.test(await p.innerText()), btn + ' content: ' + (await p.innerText()).slice(0, 100));
  };
  await open('See today', 'brief', /practical plan|Training|kcal/);
  await open('Weekly review', 'review', /\S/);
  await open('Program', 'program', /strength|meals/i);
  // 6.9.3 Check in opens the daily check-in sheet; the coach's follow-ups sit in More.
  await box.locator('.rd-checkin button', { hasText: 'Check in' }).click(); await page.waitForTimeout(200);
  assert(await page.locator('#sheet517', { hasText: 'Daily check-in' }).isVisible(), 'Check in opens the sheet');
  await page.evaluate(() => closeSheet517()); await page.waitForTimeout(150);
  await open('Manage coach', 'manage', /Change coach/);
  // More list
  await pull('Coach').click(); // 7.17.0 a pull-down
  const more = await page.locator('#rdCoachMore').innerText();
  for (const l of ['Accountability notes', 'Coach follow-ups', 'Coach voice and Sunday recap', 'About Carlos']) assert(more.includes(l), 'More has ' + l);
  // Progress opens the seven-day fold, or the Progress page when there is none yet
  await box.locator('button:visible', { hasText: 'Progress' }).first().click(); await page.waitForTimeout(300);
  assert(await page.locator('#rdCP-progress').isVisible() || await page.evaluate(() => tab === 'Progress'), 'Progress opens');
  await page.evaluate(() => { tab = 'Coach'; render(); }); await page.waitForTimeout(500);
  // Settings > Coach voice and Sunday recap opens it, inside the shut More pull-down
  if (await box.locator('[data-more="Coach"][open]').count()) await pull('Coach').click();
  await page.evaluate(() => settings711.more('Coach', 'voice')); await page.waitForTimeout(900);
  assert(await page.locator('#rdCoachMore [data-rd="voice"] > :not(summary)').first().isVisible(), 'the settings link shows the voice options');
  // Talk opens the ask sheet
  await page.locator('#rdCTalk').click(); await page.waitForTimeout(300);
  assert(await page.locator('#ask517, .sheet, dialog, [role=dialog]').first().isVisible().catch(() => false), 'Talk opens a chat sheet');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
