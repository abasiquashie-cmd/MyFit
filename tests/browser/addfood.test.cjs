// 7.16.0 One Add food page: every way of logging is reachable and saves what it did before.
const fs = require('node:fs');
const path = require('node:path');
const { run } = require('./helpers.cjs');
const fx = (f) => fs.readFileSync(path.join(__dirname, 'fixtures', f), 'utf8');
const PRODUCT = JSON.stringify({ status: 1, product: { code: '0000000000017', product_name: 'Test yogurt', brands: 'Test', serving_quantity: 175, serving_quantity_unit: 'g', countries_tags: ['en:canada'],
  nutriments: { 'energy-kcal_100g': 92, proteins_100g: 8, carbohydrates_100g: 6, fat_100g: 4, fiber_100g: 0 } } });

run('addfood', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(6000);
  await page.route(/food-nutrition\.canada\.ca/, (r) => {
    const u = r.request().url();
    if (/\/food\//.test(u)) return r.fulfill({ contentType: 'application/json', body: fx('cnf-food.json') });
    if (/nutrientamount/.test(u)) return r.fulfill({ contentType: 'application/json', body: fx('cnf-4066-nutrients.json') });
    if (/servingsize/.test(u)) return r.fulfill({ contentType: 'application/json', body: fx('cnf-4066-servings.json') });
    return r.fulfill({ status: 404, body: '' });
  });
  await page.route(/openfoodfacts\.org/, (r) => r.fulfill({ contentType: 'application/json', body: PRODUCT }));
  await t.at('2026-12-22T12:15:00');
  await t.user();
  await page.evaluate(() => {
    window.dueCheckin514 = dueCheckin514 = () => null;
    const I = (name, g, k, p, c, f) => ({ name, g, k, p, c, f, source: 'Generic estimate' });
    S.meals = { '2026-12-20': [{ items: [I('oatmeal', 250, 70, 2.5, 12, 1.5)], rhythmSlot: 0 }, { items: [I('chicken breast', 150, 165, 31, 0, 3.6), I('white rice', 200, 130, 2.7, 28, 0.3)], rhythmSlot: 2 }] };
    S.favorites = [{ name: 'My shake <b>', items: [I('protein shake', 300, 100, 12, 8, 2)] }]; save();
  });
  const click = (s, text) => (text ? page.locator(s, { hasText: text }) : page.locator(s)).first().click();
  const add = async () => { await t.tab('Food'); await click('.rd-addfood .rd-primary'); };
  const step = () => page.locator('.fl716').getAttribute('data-step');
  const meals = (d) => page.evaluate((d) => JSON.parse(JSON.stringify(S.meals[d || today()] || [])), d);
  const draftNames = () => page.evaluate(() => draft.map((x) => x.name));

  // Eaten before and saved meals: tap + on several, take one back
  await add();
  assert(/Chicken breast, white rice/.test(await page.locator('.fl-row').first().innerText()), 'usual lunch comes first at lunch');
  await click('button', 'Pick more than one'); await click('.fl-row:has-text("Chicken breast") .fl-add');
  await click('.fl-row:has-text("Oatmeal") .fl-add');
  assert(/683 kcal\s*3 foods/.test(await page.locator('.fl-bar').innerText()), await page.locator('.fl-bar').innerText());
  await click('.fl-row:has-text("Oatmeal") .fl-add');
  await click('.rd-seg button', 'Saved meals');
  assert(/My shake <b>/.test(await page.locator('.fl-row').innerText()), 'names are shown as text');
  await click('.fl-row .fl-add');
  assert.deepStrictEqual(await draftNames(), ['chicken breast', 'white rice', 'protein shake']);

  // Describing a meal adds to what's picked
  await page.fill('#mealtext', '2 eggs and toast');
  await page.press('#mealtext', 'Enter');
  await page.waitForSelector('.fl716[data-step=review]');
  const names = await draftNames();
  assert.deepStrictEqual(names.slice(0, 3), ['chicken breast', 'white rice', 'protein shake']);
  assert.strictEqual(names.length, 5, names.join());

  // Check and log: steppers, exact grams, extras, fibre, remove, save for next time
  await click('[aria-label="More chicken breast"]');
  const g1 = await page.evaluate(() => draft[0].g); assert(g1 > 150, 'more: ' + g1);
  await page.locator('.fl-amt input').first().fill('180'); await page.locator('.fl-amt input').first().press('Tab');
  assert.strictEqual(await page.evaluate(() => draft[0].g), 180, 'typed grams');
  await click('.fl-chips button', '1 tsp oil');
  assert((await draftNames()).includes('olive oil'));
  await click('[aria-label="Remove protein shake"]');
  assert(!(await draftNames()).includes('protein shake'));
  for (const s of ['1 tbsp oil', '1 tbsp butter', 'tomato sauce', 'Custom ingredient']) assert(await page.locator('.fl-chips button', { hasText: s }).isVisible(), s);
  await click('.fl-fold > summary');
  await click('.fl-fold details > summary', 'Review fibre');
  assert(/Approximate range/.test(await page.locator('.fl-fold').innerText()) && await page.locator('.fl-fold details input').first().isVisible(), 'range and fibre in Nutrition details');
  assert(await page.locator('.fl-save').isVisible(), 'save for next time');
  // Leaving to add another food keeps everything
  await click('.fl-another'); assert.strictEqual(await step(), 'add');
  await click('#flNext');
  const total = await page.evaluate(() => totals(draft)[0]);
  await click('#flNext', 'Log lunch');
  await page.waitForSelector('#flDone h2');
  let m = await meals();
  assert.strictEqual(m.length, 1); assert.strictEqual(m[0].rhythmSlot, 2, 'logged as lunch'); assert(!m[0].retro5924 && m[0].time);
  assert.strictEqual(await page.evaluate((m) => totals(m)[0], m[0].items), total);

  // Undo goes back to the same foods, then log again
  await click('#flDone button', 'Undo');
  assert.strictEqual((await meals()).length, 0); assert.strictEqual(await step(), 'review'); assert.strictEqual(await page.evaluate(() => totals(draft)[0]), total);
  await click('#flNext'); await click('#flDone button', 'Done');
  assert.strictEqual(await page.evaluate(() => foodPage), 'Today');

  // Editing changes that meal only; an abandoned edit can't swallow the next meal
  await click('.rd-log button', 'Edit');
  assert(/Edit meal/.test(await page.locator('#flTitle').innerText()));
  await click('[aria-label="Remove olive oil"]');
  await click('#flNext', 'Save changes');
  m = await meals(); assert.strictEqual(m.length, 1); assert(!m[0].items.some((x) => x.name === 'olive oil')); assert.strictEqual(m[0].rhythmSlot, 2);
  await click('#flDone button', 'Undo'); await click('#flBack');
  assert((await meals())[0].items.some((x) => x.name === 'olive oil'), 'edit undone');
  await click('.rd-log button', 'Edit'); await t.tab('Home'); await t.tab('Food');
  await page.evaluate(() => { foodOpen('Today'); foodStart('barcode'); });
  assert.deepStrictEqual(await page.evaluate(() => [foodEdit, draft.length]), [null, 0], 'left the edit behind');

  // Barcode: typed digits, on its own page and in the main box
  await page.fill('#lookup', '0000000000017'); await click('#flPanel button', 'Barcode lookup');
  for (const s of ['Scan barcode with camera', 'Open database directly', 'Enter package label values']) assert(await page.locator('#flPanel button', { hasText: s }).isVisible(), s);
  await click('#barcodeAdd'); assert.strictEqual(await step(), 'review'); assert.strictEqual(await page.evaluate(() => draft[0].barcode), '0000000000017');
  await click('[aria-label^="Remove"]'); assert.strictEqual(await step(), 'add', 'nothing left: back to adding');
  await page.fill('#mealtext', '0000000000017'); await click('.fl-est', 'Look up this barcode'); await click('#barcodeAdd');
  assert.strictEqual((await draftNames()).length, 1);

  // Another day and meal, with the food kept
  await click('#flWhenBtn'); await click('.fl-when button', 'Yesterday'); await click('.fl-when button', 'Dinner');
  assert(/Dinner · Yesterday/.test(await page.locator('#flWhenBtn').innerText()));
  await page.evaluate(() => foodlog716.go('review')); await click('#flNext', 'Log dinner');
  m = await meals('2026-12-21'); assert.strictEqual(m.length, 1); assert.strictEqual(m[0].rhythmSlot, 4);
  assert(/Added to Yesterday/.test(await page.locator('#flDone').innerText()));
  await page.evaluate(() => foodlog716.day('2026-12-25')); assert.strictEqual(await page.evaluate(() => day()), '2026-12-21', 'no future days');
  await click('#flDone button', 'Done'); await click('.rd-past button');

  // The meal schedule still logs an earlier meal into its own slot
  await page.evaluate(() => retro58(0, 'text'));
  assert(/Breakfast/.test(await page.locator('#flWhenBtn').innerText()));
  await click('.fl-row .fl-log'); // one saved meal: one tap, into the earlier slot
  m = (await meals()).at(-1); assert.deepStrictEqual([m.rhythmSlot, m.retro5924], [0, 1]);

  // Health Canada: serving sizes offered, row ticks, and unticks
  await t.tab('Home'); // leaving the "logged" screen and coming back opens the Food page
  await add();
  assert(/Lunch/.test(await page.locator('#flWhenBtn').innerText()), 'back to the current meal');
  await page.fill('#mealtext', 'banana'); await click('.fl-find'); await click('.fl-add[aria-label$=" Banana, raw"]');
  await page.waitForSelector('[data-serving5937]'); await click('[data-serving5937]');
  assert.notStrictEqual(await page.evaluate(() => draft[0].g), 100, 'serving size used');
  assert.strictEqual(await page.locator('.fl-add[aria-label$=" Banana, raw"]').getAttribute('aria-pressed'), 'true');
  await click('.fl-add[aria-label$=" Banana, raw"]'); assert.deepStrictEqual(await draftNames(), []);

  // Nutrition label
  await page.fill('#mealtext', ''); await click('.fl-way', 'By hand'); await click('.fl-opts button', 'nutrition label');
  await page.fill('#bcName', 'Granola'); await page.fill('#bcWeight', '50');
  for (const [k, v] of [['k', 200], ['p', 5], ['c', 30], ['f', 7]]) await page.fill('#bc_' + k, String(v));
  await click('#bcSave'); await click('#barcodeAdd');
  assert.deepStrictEqual(await page.evaluate(() => [draft[0].name, totals(draft)[0]]), ['Granola', 200]); assert.strictEqual(await step(), 'review');
  await click('[aria-label="Remove Granola"]');

  // Photo: the tools and scan types are there, and its results lead to the review
  await click('.fl-way', 'Photo');
  const [picker] = await Promise.all([page.waitForEvent('filechooser'), click('.fl-opts button', 'Choose from gallery')]);
  await picker.setFiles(path.join(__dirname, '..', '..', 'icon-192.png'));
  await page.waitForFunction(() => { const i = document.getElementById('mealPhoto'); return i && !i.hidden && i.src; });
  assert(await page.locator('#flPanel #mealPhoto').isVisible(), 'chosen photo shows');
  for (const s of ['Take photo', 'Choose photo', 'Scan my meal', 'Cancel scan']) assert(await page.locator('#flPanel button', { hasText: s }).isVisible(), s);
  assert.strictEqual(await page.locator('#photoMode option').count(), 3, 'Smart, Quick and Deep');
  await page.evaluate(() => { cancelPhoto(); showPhotoResults(document.getElementById('photoStatus'), [{ g: 'rice', ns: ['white rice', 'fried rice'], score: 0.6 }], 1); });
  await click('#photoStatus button', 'Review nutrition');
  await page.waitForSelector('.fl716[data-step=review]');
  assert.deepStrictEqual(await draftNames(), ['white rice']);
  await click('[aria-label="Remove white rice"]');

  // Drink
  let before = (await meals()).length;
  await click('.fl-way', 'Drink'); await page.locator('#sheet517 form button[type=submit], #sheet517 form button:not([type=button])').last().click();
  await page.waitForSelector('#flDone h2'); assert.strictEqual((await meals()).length, before + 1); assert((await meals()).at(-1).drink5326);
  await click('#flDone button', 'Undo'); assert.strictEqual((await meals()).length, before);

  // Planned meal, and undo puts the plan back
  await click('.fl-plan button', 'I ate this'); await page.waitForSelector('#flDone h2');
  m = (await meals()).at(-1); assert.strictEqual(m.planSlot, '2026-12-22|Lunch');
  await click('#flDone button', 'Undo');
  assert.strictEqual((await meals()).length, before); assert.strictEqual(await page.evaluate(() => (S.mealSlots || {})['2026-12-22|Lunch']), undefined);

  // Saved tab still reuses a meal, and voice still fills the box
  await page.evaluate(() => { foodOpen('Saved'); useFavorite(0); });
  assert.strictEqual(await step(), 'review'); assert.deepStrictEqual(await draftNames(), ['protein shake']);
  await page.evaluate(() => { draft = []; foodlog716.open(); window.webkitSpeechRecognition = window.SpeechRecognition = class { start() { setTimeout(() => this.onresult({ results: [[{ transcript: 'banana' }]] }), 10); } }; });
  await click('.fl-mic'); await page.waitForSelector('.fl716[data-step=review]'); assert.strictEqual((await draftNames()).length, 1);

  // Today's Log food opens the same page
  await t.tab('Home'); await page.waitForFunction(() => !document.querySelector('#trust740.slim749'), null, { timeout: 9000 }); await click('.rd-quick button', 'Food'); assert.strictEqual(await step(), 'add');
  t.noErrors();
});
