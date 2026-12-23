/* 5.93.4 whole measures: "chicken breast · 308 g (about 2 chicken breasts)", "cucumber · 176 g (about ½ cucumber)". */
const { run } = require('./helpers.cjs');

run('measures', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T11:30:00');
  await t.user();

  const p = (n, g) => page.evaluate(([n, g]) => whole5934(n, g), [n, g]);
  assert.strictEqual(await p('chicken breast', 308), 'about 2 chicken breasts');
  assert.strictEqual(await p('chicken breast', 170), 'about 1 chicken breast');
  assert.strictEqual(await p('cucumber', 176), 'about ½ cucumber');
  assert.strictEqual(await p('onion', 30), 'about ¼ onion');
  assert.strictEqual(await p('egg', 210), '4 eggs');
  assert.strictEqual(await p('chicken breast', 90), 'about ½ chicken breast');
  assert.strictEqual(await p('salmon', 230), 'about 1½ salmon fillets');
  assert.strictEqual(await p('bread', 60), 'about 2 slices of bread');
  assert.strictEqual(await p('salmon', 150), 'about 1 salmon fillet');
  assert.strictEqual(await p('corn', 198), null, 'no whole count for corn');

  // Grams view keeps the grams first; kitchen view and groceries use the count.
  assert.strictEqual(await page.evaluate(() => recipeMeasure('chicken breast', 308, 'grams')), '308 g cooked\nabout 2 chicken breasts');
  assert.strictEqual(await page.evaluate(() => recipeMeasure('chicken breast', 308, 'kitchen')), 'about 2 chicken breasts');

  // The Food tab's suggested meal lists the counts next to the grams.
  await t.tab('Food');
  await page.locator('#app .rd-more > summary').click(); // 7.17.0 a pull-down
  await page.getByRole('button', { name: "I'm hungry" }).first().click(); await page.waitForTimeout(400);
  const lines = await page.evaluate(() => [...document.querySelectorAll('.nutrition-suggestion details p')].map((x) => x.textContent));
  const ing = lines.filter((x) => / · \d+ g/.test(x));
  assert(ing.length > 0, 'ingredient lines on the Food card');
  for (const l of ing) {
    const m = /^(.+) · (\d+) g(?: cooked)?(?: \((.+)\))?$/.exec(l);
    assert(m, 'line shape: ' + l);
    const want = await p(m[1], +m[2]);
    assert.strictEqual(m[3] || null, want, 'count shown for ' + l);
  }
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
