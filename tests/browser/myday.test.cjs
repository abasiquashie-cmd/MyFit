// My day: changing the day rebuilds meals, the app learns a regular late breakfast,
// and schedules (night shift, days off) switch by weekday or by tapping today's schedule.
const { run } = require('./helpers.cjs');

run('myday', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T10:00:00'); // Thursday
  await t.user();
  await t.tab('Profile');
  await page.waitForSelector('.lu-seg button[data-pane=plan]');
  await page.evaluate(() => document.querySelector('.lu-seg button[data-pane=plan]')?.click());
  assert(/^My day/.test(await page.locator('#row5924').innerText()), 'Profile → My plan lists My day');
  await page.locator('#row5924').click();
  await page.fill('#md_wake', '08:00');
  await page.fill('#md_bed', '00:00');
  await page.evaluate(() => myday5924.save());
  assert.strictEqual(await page.evaluate(() => rhythm().starts.join(' ')), '08:30 10:45 13:00 17:00 21:00 23:00', 'meals follow a later day');

  // Learning: breakfast logged around 9:30 for 8 days while the plan says 8:30... then 7:00.
  await page.evaluate(() => {
    const r = rhythm(); Object.assign(r, { wake: '06:30', bed: '22:00', starts: ['07:00', '10:00', '12:00', '15:00', '18:00', '21:00'] });
    for (let k = 1; k <= 8; k++) {
      const d = new Date(); d.setDate(d.getDate() - k);
      const at = (h, m) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x.toISOString(); };
      S.meals[dateKey(d)] = [{ items: [], rhythmSlot: 0, time: at(9, 25) }, { items: [], rhythmSlot: 2, time: at(12, 10) }, { items: [], rhythmSlot: 4, time: at(18, 5) }];
    }
    save();
  });
  await t.tab('Home');
  assert(/usually have breakfast around 9:30 AM\. Your plan says 7:00 AM/.test(await page.locator('#learn5924').innerText()), 'offers to move breakfast');
  await page.evaluate(() => document.querySelector('#learn5924 button').click());
  await page.waitForTimeout(200);
  assert.strictEqual(await page.evaluate(() => rhythm().starts[0]), '09:30', 'Move moves it');
  assert.strictEqual(await page.locator('#learn5924').count(), 0, 'and the card goes away');

  // Schedules.
  await page.evaluate(() => { const r = rhythm(); Object.assign(r, { wake: '07:00', bed: '22:00', starts: myday5925.derive('07:00', '22:00', '17:00', 60) }); save(); myday5924.open(); });
  await page.evaluate(() => myday5925.add('night'));
  assert.deepStrictEqual(await page.locator('.chips5925 button').allInnerTexts(), ['Usual', 'Night shift']);
  await page.evaluate(() => myday5925.today('night'));
  assert.strictEqual(await page.evaluate(() => rhythm().wake), '15:00', 'tapping Night shift switches today');
  assert.strictEqual(await page.evaluate(() => rhythm().starts[4]), '04:30', 'night-shift dinner after midnight');
  await page.evaluate(() => closeSheet517());
  await t.tab('Home');
  assert(/Today: Night shift · up 3:00 PM · bed 7:30 AM/.test(await page.locator('#shift5925').innerText()));

  // 3 AM on the shift: still Thursday's day; meals logged now count for it; the clock reads afternoon.
  await t.at('2026-12-18T03:00:00');
  await t.tab('Home');
  assert.strictEqual(await page.evaluate(() => today()), '2026-12-17', '3 AM belongs to the shift that started Thursday');
  assert.strictEqual(await page.evaluate(() => rhythmNames[current58()]), 'Afternoon snack');

  // Weekly pattern: Saturday on nights, everything else usual.
  await t.at('2026-12-17T10:00:00');
  await page.evaluate(() => myday5924.open());
  await page.selectOption('#md_w5', 'night');
  await page.evaluate(() => { myday5925.week(); myday5925.today('usual'); });
  await t.at('2026-12-19T18:00:00');
  await t.tab('Home');
  assert.strictEqual(await page.evaluate(() => rhythm().sched5925.active), 'night', 'Saturday uses the night shift');
  await t.at('2026-12-21T18:00:00');
  await t.tab('Home');
  assert.strictEqual(await page.evaluate(() => rhythm().sched5925.active), 'usual', 'Monday is usual');
  await page.evaluate(() => { myday5924.open(); myday5925.edit('night'); myday5925.remove('night'); });
  assert.strictEqual(await page.evaluate(() => !!rhythm().sched5925), false, 'removing the last extra schedule goes back to one');
});
