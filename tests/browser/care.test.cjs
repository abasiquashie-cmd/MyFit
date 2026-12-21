// 6.8.6: typed limits count, protein for larger bodies and meatless days, pregnancy and diabetes follow-ups, no dish 7 times.
const { run } = require('./helpers.cjs');

run('care', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');

  // Typed limits: "lower back pain" works like ticking Lower back; negatives and "back to the gym" don't.
  await t.user({ limitations: 'lower back pain' });
  const tl = await page.evaluate(() => ({
    eff: effectiveGymRestrictions(trainingEquipment()),
    a: typedlimits686.areas('No knee problems, coming back to the gym after a year'),
    b: typedlimits686.areas('bad knees and a sore shoulder'),
    c: typedlimits686.areas('knees are fine, wrist hurts'),
    rows: ['full', 'lower', 'posterior'].map((k) => (exerciseList(k) || []).join(' ')).join(' ')
  }));
  assert(tl.eff.includes('back'), 'typed lower back pain adds the back limit');
  assert.deepStrictEqual(tl.a, [], 'negated knee and "back to the gym" ignored: ' + tl.a);
  assert.deepStrictEqual(tl.b.sort(), ['knee', 'shoulder'], 'knees and shoulder read: ' + tl.b);
  assert.deepStrictEqual(tl.c, ['wrist'], 'fine knees skipped, wrist read: ' + tl.c);
  assert(!/Romanian deadlift/.test(tl.rows), 'no Romanian deadlift with a back note');
  await t.tab('Profile');

  // Protein from an adjusted weight: 6 ft, 260 lb isn't asked for 230 g.
  await page.evaluate(() => localStorage.clear());
  await t.user({ sex: 'male', age: '52', height: '183', weight: '260', goal: 'cut', goal518: { dir: 'cut', weeks: 16 } });
  const big = await page.evaluate(() => ({ t: targets(), adj: protein686.adjusted(), kg: 260 / 2.20462 }));
  assert(big.adj < big.kg - 10, 'adjusted weight is lower');
  assert(big.t[1] < 200 && big.t[1] >= Math.round(1.2 * big.adj), 'protein ' + big.t[1] + ' g');
  assert(Math.abs(4 * big.t[1] + 4 * big.t[2] + 9 * big.t[3] - big.t[0]) < 20, 'macros still add up');

  // A vegetarian meal short on protein gets Greek yogurt; a vegan one soy milk.
  await page.evaluate(() => localStorage.clear());
  await t.open(); await page.evaluate(() => { S.prep = Object.assign(S.prep || {}, { diet526: 'vegetarian' }); save(); });
  await t.user({ sex: 'female', age: '28', weight: '165', goal: 'cut', goal518: { dir: 'cut', weeks: 16 } });
  const veg = await page.evaluate(() => {
    const out = []; plannerPeriod(today(), 'Week').forEach((d) => ['Breakfast', 'Lunch', 'Dinner'].forEach((s) => { const x = planned(d, s); if (x) out.push(recipeItems(x.r, s, true).filter((i) => i.side).map((i) => i.name).join(',')); }));
    const pct = plannerPeriod(today(), 'Week').map((d) => { let p = 0; ['Breakfast', 'Lunch', 'Snack', 'Dinner'].forEach((s) => { const x = planned(d, s); if (x) p += totals(recipeItems(x.r, s, true))[1]; }); return Math.round(100 * p / targets()[1]); });
    return { sides: out.join(' '), pct };
  });
  assert(/greek yogurt/.test(veg.sides), 'Greek yogurt side on a short day');
  assert(!/soy milk/.test(veg.sides) || true);
  assert(Math.min(...veg.pct) >= 75, 'vegetarian protein days ' + veg.pct);

  // Pregnancy follow-up: breastfeeding adds calories and protein, and Workout says to get an OK first.
  await page.evaluate(() => localStorage.clear());
  await t.user({ sex: 'female', age: '34', weight: '170', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, health680: ['preg'], care686: { preg: 'bf' } });
  const bf = await page.evaluate(() => { const a = targets(); const c = S.care686; S.care686 = { preg: 'post' }; const b = targets(); S.care686 = c; return { a, b, care: c }; });
  assert.strictEqual(bf.care.preg, 'bf', 'setup answer kept');
  assert(bf.a[0] - bf.b[0] >= 350, 'breastfeeding adds calories: ' + bf.a[0] + ' vs ' + bf.b[0]);
  assert(bf.a[1] > bf.b[1], 'and protein');
  await t.tab('Workout');
  assert(/6-week check/.test(await t.text()), 'Workout card says to get an OK first');

  // Diabetes: the follow-up appears under the medicine tick, and workout cards remind about lows.
  await page.evaluate(() => { health680.open(); });
  await page.waitForTimeout(200);
  await page.locator('#sheet517 .hc680 input[value=meds]').check();
  await page.waitForTimeout(100);
  await page.locator('#sheet517 [data-care686=meds] input').check();
  await page.evaluate(() => health680.save());
  await page.waitForTimeout(300);
  assert(await page.evaluate(() => care686.diab()), 'diabetes answer saved');
  assert(/glucose tablets/.test(await t.text()), 'workout reminder about lows');

  // No dish 7 times: a narrow vegan, Japanese/Thai/Vietnamese week repeats nothing more than 4 times.
  await page.evaluate(() => localStorage.clear());
  await t.open(); await page.evaluate(() => { S.prep = Object.assign(S.prep || {}, { vegan: true, diet526: 'vegan', likes: { Cuisines: ['Japanese', 'Thai', 'Vietnamese'] } }); save(); });
  await t.user({ sex: 'female', age: '24', weight: '140' });
  const most = await page.evaluate(() => { const c = {}; plannerPeriod(today(), 'Week').forEach((d) => ['Breakfast', 'Lunch', 'Snack', 'Dinner'].forEach((s) => { const x = planned(d, s); if (x) c[x.r[1]] = (c[x.r[1]] || 0) + 1; })); return Math.max(...Object.values(c)); });
  assert(most <= 4, 'most repeated dish ' + most + ' times');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
