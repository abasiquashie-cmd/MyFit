// Coach reminders: meal reminders follow lunch and dinner, quiet hours follow bedtime and wake-up
// (so night-shift reminders still arrive), and quiet hours a person sets themselves are kept.
const { run } = require('./helpers.cjs');

run('reminders', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T10:00:00');
  await t.user();
  const sched = () => page.evaluate(() => { pushPrefs527().on = true; return schedule527().items.map((i) => i.kind + ' ' + i.t).join(', '); });

  // Regular day: up 7:00, bed 10:00 PM, lunch 12:00, dinner 7:00 PM, training 5:00 PM.
  assert.deepStrictEqual(await page.evaluate(() => quiet5926(pushPrefs527())), ['21:30', '07:00'], 'quiet from 30 min before bed to wake-up');
  assert.strictEqual(await sched(), 'meal 14:00, meal 20:30, workout 19:00, checkin 21:00');

  // Night shift: up 3:00 PM, bed 7:30 AM. Before this fix, a fixed 9:30 PM–7:00 AM quiet window muted these.
  await page.evaluate(() => { const r = rhythm(); Object.assign(r, { wake: '15:00', bed: '07:30', work: '16:30', review: '06:30' }); r.starts = myday5925.derive('15:00', '07:30', '16:30', 60); save(); });
  assert.deepStrictEqual(await page.evaluate(() => quiet5926(pushPrefs527())), ['07:00', '15:00']);
  const night = await sched();
  assert(/meal 22:00/.test(night) && /meal 06:00/.test(night) && /checkin 06:30/.test(night), 'night-shift reminders kept: ' + night);

  // The reminder settings show the times and say where they come from.
  await page.evaluate(() => pushSheet527());
  assert.deepStrictEqual(await page.$$eval('.q527 input', (i) => i.map((x) => x.value)), ['07:00', '15:00']);
  assert(/follow your bedtime and wake-up/.test(await page.locator('#sheet517').innerText()));

  // Setting your own quiet hours wins, and "Match my bedtime and wake-up" goes back.
  await page.evaluate(() => pushSet527('quietFrom', '01:00'));
  assert.deepStrictEqual(await page.evaluate(() => quiet5926(pushPrefs527())), ['01:00', '07:00'], 'own quiet hours kept');
  assert(!/meal 06:00/.test(await sched()), 'and they mute what falls inside');
  await page.locator('#sheet517 button', { hasText: 'Match my bedtime and wake-up' }).click();
  assert.deepStrictEqual(await page.evaluate(() => quiet5926(pushPrefs527())), ['07:00', '15:00'], 'back to following the day');

  // Someone who set quiet hours before this update keeps them.
  await page.evaluate(() => Object.assign(pushPrefs527(), { quietFrom: '23:00', quietTo: '06:00', quietEdited5926: 0 }));
  assert.deepStrictEqual(await page.evaluate(() => quiet5926(pushPrefs527())), ['23:00', '06:00']);
});
