// 7.37.1 Closing the app partway through setup and coming back: every step draws whole, and setup can still be finished.
const { run } = require('./helpers.cjs');

run('setupreopen', async (t) => {
  const { page, assert } = t; const ev = (f, a) => page.evaluate(f, a);
  await t.at('2026-12-21T09:00:00'); await t.open();
  const n = await ev(() => orientationOrder.length);
  await ev(() => { Object.assign(setup596().draft, { goal: 'bulk', goal518: { dir: 'strong', weeks: 12 }, name: 'Sam', age: '34', height: '178', weight: '190', sex: 'male', duration: 60, equipment: 'gym' }); });
  for (let i = 1; i < n; i++) {
    const step = await ev((i) => { setupGo596(orientationOrder[i]); save(); return setup596().step; }, i);
    const draw = () => ev(() => document.querySelector('#app').innerText.replace(/\p{Extended_Pictographic}\uFE0F?/gu, ' ').replace(/\s+/g, ' ')); // icons replace the emoji a moment later
    const before = await draw(); assert(before.includes(`Step ${i + 1} of ${n}`), before.slice(0, 80));
    await t.open(); assert.deepStrictEqual(t.errors, [], 'reopened on step ' + step);
    assert.strictEqual(await ev(() => setup596().step), step); assert.strictEqual(await draw(), before, 'the same page as before, step ' + step);
  }
  // and from the kitchen step to the end
  await ev(() => setupGo596(7)); await t.open();
  await page.locator('#app button', { hasText: /^Continue$/ }).click(); await page.waitForTimeout(200); // kitchen > coach
  await page.locator('#app button', { hasText: /^Continue$/ }).click(); await page.waitForTimeout(200); // coach > look (the last step since 7.41.0)
  assert(new RegExp(`Step ${n} of ${n}`).test(await t.text())); await ev(() => setupFinish596());
  assert(await ev(() => setup596().completed), 'finished'); await t.open(); assert.strictEqual(await ev(() => S.profile.name), 'Sam');
});
