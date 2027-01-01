// 7.49.0 Today opens with the one thing to do now, and the rest of the day follows in order.
const { run } = require('./helpers.cjs');

run('whatsnext', async (t) => {
  const { page, assert } = t; page.setDefaultTimeout(6000);
  const ev = (f, a) => page.evaluate(f, a);
  const title = () => page.locator('#rdNext h1').innerText();
  const at = async (time) => { await t.at('2027-01-11T' + time); await page.reload(); await page.waitForTimeout(500); await t.tab('Home'); };
  const rows = () => page.locator('#rdPlan > .wn-row').evaluateAll((l) => l.map((e) => e.innerText.replace(/\s+/g, ' ')));
  await t.at('2027-01-11T08:00:00'); await t.user(); // a Monday: quads and calves at 5:00 PM
  await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; save(); }); await t.tab('Home');

  // The day in order: breakfast now, then the rest by the clock with the workout in its place.
  assert.strictEqual(await title(), 'Next: breakfast');
  let r = await rows();
  assert.deepStrictEqual(r.map((x) => x.match(/^[0-9:]+ [AP]M/)[0]), ['9:45 AM', '12:00 PM', '7:00 PM'], r.join(' | '));
  // 7.58.0 the training has its own line under what's next; it can start at any time, and the rest is a tap away
  const pair = () => page.locator('#rdPair').innerText().then((x) => x.replace(/\s+/g, ' '));
  assert(/Today.s training . 5:00 PM Quads & calves . \d+ min Start/.test(await pair()), await pair());
  await page.locator('#rdPair .td-open').click(); for (const b of ['20-min option', 'See the exercises', 'This week\u2019s schedule']) assert((await page.locator('#sheet517').innerText()).includes(b), b);
  await ev(() => closeSheet517());

  // Logging it moves the page on, with Undo in a slim line that covers no buttons.
  await page.locator('#rdNext button', { hasText: 'I ate this' }).click(); await page.waitForTimeout(400);
  assert.strictEqual(await title(), 'Next: your snack');
  const bar = page.locator('#trust740'); assert(/Breakfast logged/.test(await bar.innerText()));
  assert(await ev(() => { const a = document.querySelector('#trust740').getBoundingClientRect(), b = document.querySelector('.wn-add').getBoundingClientRect(); return a.height < 70 && a.bottom <= b.top + 1; }), 'one line, above the bar');
  await bar.locator('button', { hasText: 'Undo' }).click(); await page.waitForTimeout(400);
  assert.strictEqual(await title(), 'Next: breakfast'); assert.strictEqual(await ev(() => (S.meals[today()] || []).length), 0);

  // One snack a day: once eaten it is not offered again at the next snack time.
  await at('10:00:00'); assert.strictEqual(await title(), 'Next: your snack');
  await page.locator('#rdNext button', { hasText: 'I ate this' }).click(); await page.waitForTimeout(300);
  await at('15:35:00'); assert(!/snack/.test(await title()), await title());
  assert.strictEqual(await page.locator('#rdPlanBtn').innerText(), '2 not logged ›');
  await page.locator('#rdPlanBtn').click(); r = await rows();
  assert(/7:30 AM .* not logged/.test(r[0]) && /Snack · Logged/.test(r[1]), 'earlier meals are listed: ' + r.join(' | '));
  // An earlier meal can still be logged, skipped or opened.
  await page.locator('#rdPlan .wn-row').first().click();
  const sheet = page.locator('#sheet517'); for (const b of ['I ate this', 'View recipe', 'I ate something else', 'Skip this meal']) assert((await sheet.innerText()).includes(b), b);
  await sheet.locator('button', { hasText: 'Skip' }).first().click(); await page.waitForTimeout(400);
  assert(/Breakfast · Skipped/.test((await rows())[0]), (await rows())[0]);

  await page.locator('#rdPlan .wn-row').first().click(); await sheet.locator('button', { hasText: 'Put this meal back' }).click(); await page.waitForTimeout(400);
  assert(/Breakfast .* not logged/.test((await rows())[0]), 'a skipped meal can come back');

  // The workout takes over an hour before its time, and gives way to dinner; a part-done one carries on.
  await at('16:45:00'); assert.strictEqual(await title(), 'Next: Quads & calves');
  assert(await page.locator('#rdNext .rd-primary').isVisible() && /17 sets/.test(await page.locator('#rdNext .rd-meta').innerText()));
  await page.locator('#rdNext button', { hasText: 'More' }).click();
  for (const b of ['See the exercises', 'Start with the warm-up', 'This week’s schedule', 'Change my days or times']) assert((await sheet.innerText()).includes(b), b);
  await ev(() => { closeSheet517(); const p = livePlan()[0][0]; S.setDetails = S.setDetails || {}; S.detailUnified = S.detailUnified || {}; S.setDetails[today() + '|' + p] = [{ load: 50, reps: 10, effort: 7 }]; S.detailUnified[today() + '|' + p] = true; S.work[today() + '|' + p] = { sets: 1, weight: 50, reps: 10 }; save(); render(); }); await page.waitForTimeout(300);
  assert.strictEqual(await title(), 'Finish: Quads & calves'); assert.strictEqual(await page.locator('#rdNext .rd-primary').innerText(), 'Carry on');
  await at('18:50:00'); assert.strictEqual(await title(), 'Next: dinner'); assert(/started.*Carry on/.test(await pair()), 'still there to carry on');

  // Finishing early counts as finished; the evening says so.
  await ev(() => { S.finish749 = today(); save(); }); await at('21:30:00');
  while (/^Next:/.test(await title())) { await page.locator('#rdNext button', { hasText: 'I ate this' }).click(); await page.waitForTimeout(400); }
  assert.strictEqual(await title(), 'All done for today'); assert(/Tomorrow: /.test(await page.locator('.wn-end').innerText()));
  await page.locator('.wn-end button').click(); await page.waitForTimeout(400);
  assert.strictEqual(await ev(() => tab), 'Planner');

  // Water from the bar: one tap, one slim line, Undo.
  await t.tab('Home'); await page.locator('.wn-add button', { hasText: 'Water' }).click(); await page.waitForTimeout(300);
  assert(/250 ml of water today/.test(await bar.innerText())); await bar.locator('button', { hasText: 'Undo' }).click(); await page.waitForTimeout(200);
  assert.strictEqual(await ev(() => +(S.hydration[today()] || 0)), 0);
  assert.deepStrictEqual(t.errors, []);
});
