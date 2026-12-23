// 7.24.0: an early gym-goer eats breakfast after training and lunch around noon.
const { run } = require('./helpers.cjs');

run('earlygym', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-23T09:45:00');
  await t.user({ wake5924: '04:30', bed5924: '23:00', time: '05:15' });
  const d = (w, b, k, n) => page.evaluate((a) => myday5925.derive(...a).join(' '), [w, b, k, n || 60]);

  const s = (await d('04:30', '23:00', '05:15')).split(' ');
  assert.strictEqual([s[0], s[2], s[4]].join(' '), '06:30 12:00 20:00', 'breakfast after the workout, lunch at noon');
  assert.strictEqual(await d('07:00', '22:00', '17:00'), '07:30 09:45 12:00 15:30 19:00 21:00', 'a usual day is unchanged');
  assert.strictEqual((await d('15:00', '07:30', '16:30')).split(' ')[0], '15:30', 'the night shift is unchanged');
  assert.strictEqual((await d('07:00', '22:00', '09:30')).split(' ')[0], '07:30', 'two hours before training is fine');

  const old = ['05:00', '06:30', '09:30', '14:45', '20:00', '21:15'];
  const put = (wake, auto) => page.evaluate(([o, w, a]) => { const r = rhythm(); Object.assign(r, { wake: w, bed: '23:00', work: '05:15', starts: o.slice(), auto5924: a }); delete r.fit7240; delete S.mealLearn5924; save(); tab = 'Home'; render(); }, [old, wake, auto]);
  const starts = () => page.evaluate(() => { const r = rhythm(); return [r.wake, r.starts[0], r.starts[2], r.starts[4]].join(' '); });

  // Times MyFit worked out are redone once.
  await put('04:30', 1);
  assert.strictEqual((await starts()).slice(6, 8), '06', 'worked-out breakfast moves after the workout');
  assert.strictEqual((await starts()).slice(12, 17), '12:00', 'worked-out lunch moves to noon');

  // Times the person set stay, with an offer.
  await put('07:00', 0);
  assert.strictEqual(await starts(), '07:00 05:00 09:30 20:00', 'times the person set are not changed');
  await page.waitForTimeout(300);
  const card = page.locator('#learn5924');
  assert.strictEqual(await card.count(), 1);
  assert(/only 15 minutes before your workout/.test(await card.innerText()), 'says why');
  assert(/wake-up time would change/.test(await card.innerText()), 'says the wake-up time changes too');
  await page.evaluate(() => document.querySelector('#learn5924 button.alt').click());
  assert.strictEqual(await starts(), '07:00 05:00 09:30 20:00', 'Keep mine keeps them');
  assert.strictEqual(await page.locator('#learn5924').count(), 0, 'and the card goes away');
  await put('07:00', 0);
  await page.evaluate(() => document.querySelector('#learn5924 button').click());
  assert(/^04:30 0[67]:\d\d 12:00 20:00$/.test(await starts()), 'Use these times: ' + await starts());
  assert.strictEqual(await page.locator('#learn5924').count(), 0);

  // Lunch has its own field in My day; the other meals fit around it, and later changes keep it.
  const day = async (fields, act) => { await page.evaluate(() => myday5924.open()); for (const k in fields) await page.fill('#md_' + k, fields[k]); await page.evaluate((x) => myday5924[x](), act || 'save'); };
  assert.strictEqual((await d('04:30', '23:00', '05:15')).split(' ')[2], '12:00');
  await day({ s2: '12:20' });
  assert(/ 12:20 20:00$/.test(await starts()), 'lunch is kept to the minute: ' + await starts());
  await day({ wake: '05:00' });
  assert(/^05:00 .* 12:20 /.test(await starts()), 'a new wake-up time keeps lunch');
  await day({}, 'rebuild');
  assert(/ 12:20 /.test(await starts()), 'rebuilding keeps lunch');
  await put('04:30', 0);
  await page.evaluate(() => { const r = rhythm(); delete r.lunch7240; r.starts[0] = '07:00'; r.starts[1] = '08:30'; save(); });
  await day({ s2: '13:00' });
  assert.strictEqual(await starts(), '04:30 07:00 13:00 20:00', 'only lunch moves in times the person set');
  let said = ''; page.once('dialog', (x) => { said = x.message(); x.accept().catch(() => {}); });
  await page.evaluate(() => { window.alert = (m) => { window.said = m; }; });
  await day({ s2: '05:00' }, 'rebuild');
  said = said || await page.evaluate(() => window.said);
  assert(/lunch/.test(said), 'an impossible lunch is explained');
  assert(/ 13:00 /.test(await starts()), 'and nothing changes');
  await page.evaluate(() => { closeSheet517(); const r = rhythm(); r.starts = myday5925.derive('04:30', '23:00', '05:15', 60); save(); });

  // The next meal follows those times.
  for (const [h, want] of [['07:00', 'Breakfast'], ['11:30', 'Lunch'], ['13:30', 'Lunch'], ['18:30', 'Dinner']]) {
    await t.at('2026-12-23T' + h + ':00');
    assert.strictEqual(await page.evaluate(() => nextMeal522()?.type), want, h);
  }
});
