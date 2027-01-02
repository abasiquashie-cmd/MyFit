// 7.55.0 Typed food is matched as a whole dish with a fair amount. "steak tacos" was logged as 150 g of steak,
// diet cola as full cola, and a tablespoon of honey as 6 g. Calories below are the range a dietitian would accept,
// written before the matcher was built; don't narrow them to fit a result.
const { run } = require('./helpers.cjs');

const ONE = [ // typed | official name must match | kcal low-high
  ['steak tacos', /taco with beef/i, 300, 600], ['chicken tacos', /taco with chicken/i, 250, 600], ['shrimp tacos', /taco/i, 250, 650], ['2 tacos', /taco with beef/i, 300, 600],
  ['steak burrito', /burrito with beef/i, 350, 1100], ['chicken quesadilla', /quesadilla/i, 350, 1000], ['steak fajitas', /fajita/i, 250, 900], ['chicken pizza', /pizza/i, 300, 900],
  ['turkey burger', /burger/i, 250, 700], ['salmon burger', /salmon/i, 250, 700], ['cheese omelette', /omelet/i, 200, 500], ['ham and cheese sandwich', /ham and cheese/i, 300, 600],
  ['ham and cheese omelette', /omelet/i, 250, 550], ['mac and cheese', /macaroni and cheese/i, 350, 900], ['pad thai', /pad thai/i, 350, 1000], ['beef and broccoli', /beef and broccoli/i, 250, 800],
  ['chicken stir fry', /./, 200, 700], ['greek salad', /greek/i, 80, 450], ['caesar salad', /caesar/i, 100, 500], ['guacamole', /guacamole/i, 40, 300], ['clam chowder', /clam chowder/i, 150, 450],
  ['ravioli', /ravioli/i, 250, 700], ['banana bread', /banana/i, 150, 450], ['granola bar', /granola bar/i, 90, 250], ['protein bar', /bar/i, 150, 350], ['falafel wrap', /falafel/i, 350, 800],
  ['poutine', /./, 450, 1200], ['big mac', /big mac/i, 450, 700], ['diet coke', /diet/i, 0, 10], ['coke zero', /diet/i, 0, 10], ['coke', /cola/i, 120, 180], ['gatorade', /sports drink/i, 60, 160],
  ['veggie burger', /vegetarian burger/i, 200, 600], ['milk tea', /bubble/i, 120, 450], ['tuna sandwich', /tuna/i, 250, 600], ['chicken noodle soup', /chicken noodle/i, 50, 250], ['grilled cheese', /grilled cheese/i, 280, 550]
];
const GRAMS = [ // typed | grams
  ['1 tbsp honey', 21], ['toast with honey', 70, 20], ['1 tsp sugar', 4.2], ['1 clove garlic', 3], ['2 slices of pizza', 214], ['whole pizza', 642], ['6 chicken wings', 192], ['half an avocado', 75],
  ['california roll', 180], ['8 pieces california roll', 240], ['200g rice', 200], ['8oz chicken breast', 226.8], ['large fries', 169], ['small bag of chips', 43], ['3 egg omelette', 165], ['chicken breast x2', 300]
];
const SEVERAL = [
  ['steak, potato and salad', ['steak', 'potato', 'Garden salad']], ['coffee with cream and sugar', ['Black coffee', 'Cream', 'sugar']], ['tea with milk', ['Tea', 'Milk, 2%']], ['chicken rice broccoli', ['chicken breast', 'white rice', 'broccoli']],
  ['tomato soup and grilled cheese', ['Tomato soup', 'Grilled cheese sandwich']], ['steak salad', ['steak', 'Garden salad']], ['burger fries and a pop', ['Burger', 'French fries', 'Pop']]
];

run('foodmatch', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-31T19:00:00'); await t.user({}); await t.tab('Food');
  const open = () => page.evaluate(() => { draft = []; foodlog716.open(); });
  const read = (q) => page.evaluate(async (q) => { const n = foods.length, b = document.getElementById('mealtext'); b.value = q; draft = []; await parse(); return { same: foods.length === n, d: draft.map((x) => ({ n: x.name, m: x.match755 || '', g: x.g, k: Math.round(x.k * x.g / 100), left: x.left755 || '', manual: !!x.manual, s: x.source || '', r: x.review || '' })) }; }, q);
  await open(); await page.waitForTimeout(200);

  const wrong = [];
  for (const [q, name, lo, hi] of ONE) { const { d, same } = await read(q); if (!same || d.length !== 1 || d[0].manual || !name.test(d[0].m) || d[0].k < lo || d[0].k > hi) wrong.push(q + ' => ' + JSON.stringify(d)); }
  for (const [q, ...g] of GRAMS) { const { d } = await read(q); if (d.length !== g.length || d.some((x, i) => Math.abs(x.g - g[i]) > 0.6)) wrong.push(q + ' => ' + JSON.stringify(d)); }
  for (const [q, names] of SEVERAL) { const { d } = await read(q); if (JSON.stringify(d.map((x) => x.n)) !== JSON.stringify(names)) wrong.push(q + ' => ' + d.map((x) => x.n)); }
  assert.deepStrictEqual(wrong, [], 'typed foods');

  // Raw weights use raw values, and oil still counts
  const raw = (await read('150g raw chicken breast')).d[0], grilled = (await read('150g grilled chicken breast')).d[0], pan = (await read('150g pan fried chicken breast')).d[0];
  assert(raw.k < grilled.k && pan.k > grilled.k, 'raw, grilled and fried differ: ' + [raw.k, grilled.k, pan.k]);
  // Nothing official: ask, never use one ingredient in its place
  for (const q of ['grilled zorblax', 'beef wellington', 'chia pudding', 'asdfgh']) { const { d } = await read(q); assert(d.length === 1 && d[0].manual && !d[0].k && /no official values/.test(d[0].r), q + ' => ' + JSON.stringify(d)); }
  // Say what was not counted
  assert.strictEqual((await read('keto bread')).d[0].r, 'We used the regular kind, not keto. Check the label if you have it.');

  // The page: see it before logging, say how many, change it, log it
  await open(); await page.fill('#mealtext', 'steak tacos');
  await page.waitForFunction(() => /420 kcal/.test(document.querySelector('#flBar')?.textContent || ''));
  await page.click('.fl-g'); await page.waitForSelector('.fl-many');
  const line = () => page.evaluate(() => document.querySelector('.fl-items .line').innerText.replace(/\s+/g, ' '));
  assert(/Steak tacos 2 pieces · 420 kcal · Health Canada/.test(await line()), await line());
  await page.click('.fl-many button:text-is("3")'); assert(/3 pieces · 630 kcal/.test(await line()), 'three: ' + await line());
  await page.click('.fl-qty button[aria-label^="Less"]'); assert(/2 pieces/.test(await line()), 'minus takes one away');
  await page.click('.fl-fix summary'); await page.waitForSelector('.fl-alts button');
  assert(/taco with beef.*Health Canada/.test(await page.textContent('.fl-fix p')), 'says which entry it used');
  await page.click('.fl-alts button:has-text("hard shell")'); assert(/2 pieces · 312 kcal/.test(await line()), 'picked another: ' + await line());
  await page.click('#flNext'); await page.waitForTimeout(300);
  const saved = await page.evaluate(() => (S.meals[today()] || []).at(-1).items.map((x) => [x.name, x.g, x.cnf])); assert.deepStrictEqual(saved, [['Beef taco, hard shell', 138, 4609]], 'logged');

  // Left over: one tap adds it. By hand starts from what we had.
  await open(); await page.fill('#mealtext', 'peanut butter and banana sandwich'); await page.waitForSelector('.fl-g'); await page.click('.fl-g'); await page.waitForSelector('.fl-plus');
  assert(/Not counted: banana\./.test(await page.textContent('#draft'))); await page.click('.fl-plus');
  assert.strictEqual(await page.evaluate(() => draft.map((x) => x.name).join()), 'Peanut butter sandwich,banana'); assert(!/Not counted/.test(await page.textContent('#draft')));
  await page.click('.fl-fix summary'); await page.click('.fl-two button:text-is("Enter by hand")'); assert(await page.evaluate(() => draft[0].manual && draft[0].k > 0 && draft[0].name === 'Peanut butter and banana sandwich'));

  // 7.55.2 A coach's check-in redraws the page while the lists are still loading: the words typed must not be lost
  for (const typed of [true, false]) {
    await page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); }); let go; const gate = new Promise((ok) => { go = ok; });
    await page.route(/foods-dishes/, async (r) => { await gate; await r.continue(); }); await page.reload(); await page.waitForTimeout(800); await t.tab('Food'); await open();
    if (typed) await page.fill('#mealtext', 'steak tacos'); else await page.evaluate(() => { document.getElementById('mealtext').value = 'steak tacos'; });
    await page.evaluate(() => { window.__p = parse(); setTimeout(render, 100); }); await page.waitForTimeout(400); go(); await page.evaluate(() => __p);
    assert.deepStrictEqual(await page.evaluate(() => draft.map((x) => [x.name, x.g])), [['Steak tacos', 204]], 'redrawn while loading, typed ' + typed); await page.unroute(/foods-dishes/);
  }

  // Without the lists the old way still works
  await page.route(/foods-dishes/, (r) => r.abort()); await page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); });
  await page.reload(); await page.waitForTimeout(800); await t.tab('Food'); await open(); await page.waitForTimeout(200);
  const off = (await read('150g chicken breast')).d; assert(off.length === 1 && off[0].g === 150 && off[0].k > 200, 'without the lists: ' + JSON.stringify(off));
  await open(); await page.fill('#mealtext', '150g chicken breast'); await page.click('.fl-est'); await page.waitForSelector('.fl-items'); // and the page still offers it
  t.noErrors();
});
