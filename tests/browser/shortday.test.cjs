// 7.28.0 Short workouts fit the time chosen, longer ones don't change, and Food offers "By hand" before the barcode.
const assert = require('node:assert/strict'), { run } = require('./helpers.cjs');
run('shortday', async (t) => {
  const { page } = t; const DAYS = ['push', 'pull', 'lower', 'posterior', 'upper', 'full'];
  await t.at('2026-12-21T18:00:00');
  for (const u of [{ coach: 0, level680: 'beginner' }, { coach: 3, level680: 'adv' }]) {
    await t.open(); await t.reset(); await t.user(u);
    const r = await page.evaluate((D) => { S.busy522 = {}; return [20, 30].flatMap((L) => D.map((k) => { S.profile.sessionMinutes516 = L; const l = exerciseList(k), m = fuller539.minutes(k); return { L, k, m, l, again: exerciseList(k).join() === l.join() }; })); }, DAYS);
    for (const x of r) {
      assert(x.m >= x.L - 5 && x.m <= x.L + 4, JSON.stringify(x)); assert(x.again, 'the same plan every time');
      assert(x.l.length >= x.L / 10 && x.l.every((e) => { const n = +e.split('|')[1]; return n >= 1; }), JSON.stringify(x));
      const parts = await page.evaluate((l) => l.map((r) => shortday728.part(r)), x.l);
      if (x.k === 'full') assert(parts.includes('legs') && (parts.includes('push') || parts.includes('pull')), 'full body keeps legs: ' + JSON.stringify(x));
      if (x.k === 'upper') assert(parts.includes('push') && parts.includes('pull'), 'upper body keeps a push and a pull: ' + JSON.stringify(x));
      assert.strictEqual(new Set(x.l.map((e) => e.split('|')[0])).size, x.l.length, 'no move twice');
    }
  }
  // The short warm-up keeps its first moves; from 40 minutes it is the full one.
  assert.deepStrictEqual(await page.evaluate(() => [20, 39, 40, 60].map((L) => { S.profile.sessionMinutes516 = L; return c537x.names('wu_push').length; })), [3, 3, 5, 5]);
  // From 40 minutes this layer leaves every session alone, and it never changes the saved length.
  const same = await page.evaluate((D) => { let n = 0; S.profile.sessionMinutes516 = 60; const a = D.map((k) => exerciseList(k).join()); S.profile.sessionMinutes516 = 20; D.forEach((k) => exerciseList(k)); n = S.profile.sessionMinutes516; S.profile.sessionMinutes516 = 60; return [n, D.every((k, i) => exerciseList(k).join() === a[i])]; }, DAYS);
  assert.deepStrictEqual(same, [20, true]);
  // The "20-min option" is about 20 minutes, for today only.
  const busy = await page.evaluate(() => { const k = workout(), a = fuller539.minutes(k); busy522(true); const b = fuller539.minutes(k), live = livePlan().length, l = exerciseList(k).length; busy522(false); return { a, b, live, l, back: fuller539.minutes(k) }; });
  assert(busy.b >= 15 && busy.b <= 24, JSON.stringify(busy)); assert.strictEqual(busy.live, busy.l); assert.strictEqual(busy.a, busy.back);

  // Food: the pencil opens Add food with the by-hand choices showing; the barcode is still there, last.
  await t.tab('Food'); assert.strictEqual(await page.locator('.rd-addfood [aria-label="Barcode"]').count(), 0);
  await page.locator('.rd-addfood [aria-label="Add food by hand"]').click(); await page.waitForTimeout(300);
  assert.deepStrictEqual((await page.locator('.fl-way').allInnerTexts()).map((s) => s.trim()), ['Photo', 'By hand', 'Drink', 'Barcode']);
  assert(await page.locator('.fl-opts button', { hasText: 'Add your own food' }).isVisible());
  await page.locator('.fl-opts button', { hasText: 'nutrition label' }).click(); await page.waitForTimeout(300);
  assert.strictEqual((await page.locator('#flTitle').innerText()).trim(), 'Nutrition label');
  await page.evaluate(() => foodlog716.open()); await page.waitForTimeout(200);
  await page.locator('.fl-way', { hasText: 'Barcode' }).click(); assert(await page.locator('.fl-opts button', { hasText: 'Scan with camera' }).isVisible());
});
