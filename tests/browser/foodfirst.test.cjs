// 7.52.0: setup's food step asks about allergies first, and every answer reaches the plan (foodfirst752.js).
const { run } = require('./helpers.cjs');
const D = { name: 'Sam', age: '35', height: '178', weight: '185', sex: 'male', activity: '1.375', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, equipment: 'gym', level680: 'exp', coach: 16 };

run('foodfirst', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a); page.setDefaultTimeout(9000);
  const start = async (d) => { await ev((d) => { document.querySelector('.arrival')?.remove(); const s = setup596(); Object.assign(s.draft, d); s.step = 4; tab = 'Home'; save(); render(); }, { ...D, ...d }); await page.waitForTimeout(300); };
  const next = () => page.locator('.ff752 .secretary-buttons button', { hasText: 'Continue' }).click(), step = () => ev(() => setup596().step), draft = (k) => ev((k) => setup596().draft[k], k);
  const chip = (n) => page.locator('.ff-chip', { hasText: new RegExp('^' + n + '$') }), al = (n) => page.locator('.allergy516 > label', { hasText: n }).locator('input'), ask = page.locator('.ff-ask');
  await t.at('2027-01-10T09:00:00'); await t.open(); await page.setViewportSize({ width: 390, height: 844 }); await start();

  // 1. Order: allergies, other foods, how you eat, then the two pull-downs. The first screen holds all three questions.
  const y = await ev(() => ['.allergy516', '#ffOther', '#ffEat', '[data-ff=like]', '[data-ff=cost]'].map((s) => Math.round(document.querySelector('#app ' + s).getBoundingClientRect().top + scrollY)));
  assert(y.every((v, i) => !i || v > y[i - 1]) && y[0] < 330 && y[4] < 800, 'the order and place: ' + y);
  assert.deepStrictEqual(await ev(() => [...document.querySelectorAll('.ff-fold')].map((f) => [f.open, f.querySelector('summary small').textContent])), [[false, 'Optional'], [false, 'Just me']]);
  // Nothing from the old page is missing.
  const has = await ev(() => ['input[oninput*="\'budget\'"]', '.fits743 [data-n]', '.fits743 [data-k]', '.meal-pref input[type=checkbox]', '[data-sl=slots]', '#ffOther', '.allergy516 > label input', '.ff-hear', '.sl684-maya'].map((s) => document.querySelectorAll('#app .ff752 ' + s).length));
  assert(has[0] === 1 && has[1] === 6 && has[2] >= 20 && has[3] > 30 && has[4] === 1 && has[5] === 1 && has[6] === 9 && has[7] === 1 && has[8] === 1, 'every question is still there: ' + has);

  // 2. Continue waits for the allergy question, and for which foods.
  await next(); assert.strictEqual(await step(), 4); assert.match(await ask.innerText(), /Tap No or Yes first/);
  await chip('Yes').click(); assert(await ask.isHidden()); await next(); assert.strictEqual(await step(), 4); assert.match(await ask.innerText(), /Tap the foods you’re allergic to, or type them below/);
  await al('Peanuts').check(); await al('Milk').check(); await chip('No').click(); assert.match(await ask.innerText(), /You picked peanuts, milk\. Untick them first/, 'No never drops an allergy without a word');
  assert.deepStrictEqual(await ev(() => [setup596().draft.allergy516_peanuts, setup596().draft.allergy752]), [true, 'yes']);

  // 3. Typed foods: a plain list counts, and the page says what it understood.
  const got = (s) => ev((s) => { const u = foodfirst752.understood(s); return u.out.join('+') + '|' + u.not.join('+'); }, s);
  const say = { 'mushrooms': 'mushrooms|', 'kiwi, bananas': 'bananas|kiwi', 'no mushrooms': 'mushrooms|', 'I can\u2019t eat bananas': 'bananas|', 'I don\u2019t like olives': 'olives|', 'peanuts and avocado': 'peanuts+avocado|', 'I love spicy food': '|', 'low sodium please': '|', 'I like chicken, rice and beans': '|', 'dairy': 'milk|' };
  for (const k in say) assert.strictEqual(await got(k), say[k], k);
  await page.locator('#ffOther').fill('Kiwi, bananas'); await page.waitForTimeout(700); assert.strictEqual(await page.locator('.ff-note').innerText(), 'We’ll leave out: bananas. None of our dishes use: kiwi.');

  // 4. How you eat: one of four, and three that can be added.
  await chip('Vegan').click(); assert.deepStrictEqual([await draft('vegan'), await draft('diet742')], [true, '']); await chip('Vegetarian').click(); assert.deepStrictEqual([await draft('vegan'), await draft('diet742')], [false, 'vegetarian']);
  await chip('No pork').click(); assert.strictEqual(await draft('includePork'), false); await chip('No pork').click(); assert.strictEqual(await draft('includePork'), true); await chip('Gluten-free').click(); await chip('No pork').click();
  assert.deepStrictEqual(await page.locator('.ff-eat .on').allInnerTexts(), ['Vegetarian', 'No pork', 'Gluten-free']);

  // 5. The pull-downs say what is in them, and stay open when the page is drawn again.
  await page.locator('[data-ff=cost] > summary').click(); await page.locator('.fits743 [data-n="2"]').click(); await page.locator('[data-ff=cost] input').first().fill('400');
  await page.locator('[data-ff=like] > summary').click(); await page.locator('.fits743 [data-k="rice"]').click(); await page.locator('.meal-pref label', { hasText: 'Italian' }).first().locator('input').check(); await page.waitForTimeout(100);
  const sums = () => ev(() => [...document.querySelectorAll('.ff-fold')].map((f) => [f.open, f.querySelector('summary small').textContent]));
  assert.deepStrictEqual(await sums(), [[true, '2 picked'], [true, '$400 a week, 2 people']]); await ev(() => render()); await page.waitForTimeout(150); assert.deepStrictEqual(await sums(), [[true, '2 picked'], [true, '$400 a week, 2 people']]);
  // Closing the app here and opening it again comes back to the same answers.
  await t.open(); await page.waitForTimeout(300); assert.strictEqual(await page.locator('.ff752').count(), 1); assert(await al('Peanuts').isChecked()); assert.deepStrictEqual(await page.locator('.ff-eat .on').allInnerTexts(), ['Vegetarian', 'No pork', 'Gluten-free']); assert.strictEqual(await page.locator('.ff-note').innerText(), 'We’ll leave out: bananas. None of our dishes use: kiwi.');

  // 6. Setup finishes with all of it, and two weeks of meals keep to it.
  await ev(() => { setupField596('budget', ''); setup596().step = 8; save(); setupFinish596(); try { stopSecretaryTour(); } catch (e) { } }); await t.open(); await page.waitForTimeout(500);
  const p = await ev(() => { const p = prefs(), names = [], bad = []; for (let i = 0; i < 14; i++) { const d = new Date(today() + 'T12:00'); d.setDate(d.getDate() + i); mealTypes.forEach((m) => { const x = planned(dateKey(d), m); if (!x) return; names.push(x.r[1]); if (!recipeAllowed(x.r) || x.r[2].some((q) => /banana|peanut|pork|\bham\b|chicken|beef|salmon/i.test(q[0]))) bad.push(x.r[1]); }); }
    return { al: p.allergies516, av: p.avoid516, diet: p.diet526, pork: p.includePork, gf: p.glutenFree, home: p.household743, usual: p.usual743, cuisine: p.likes && p.likes.Cuisines, notes: S.profile.dietaryNotes, n: names.length, bad }; });
  assert.deepStrictEqual([p.al.sort(), p.av, p.diet, p.pork, p.gf, p.home, p.usual, p.cuisine, p.notes], [['milk', 'peanuts'], ['bananas'], 'vegetarian', false, true, 2, ['rice'], ['Italian'], 'Kiwi, bananas'], JSON.stringify(p));
  assert(p.n > 50 && !p.bad.length, 'planned meals keep to the answers: ' + p.n + ' ' + p.bad);

  // 7. Someone with no allergies: one tap and on. An older draft with "vegan" and "vegetarian" both on reads as vegan.
  await t.reset(); await t.open(); await start({ vegan: true, diet742: 'vegetarian' }); assert.deepStrictEqual(await page.locator('.ff-eat .on').allInnerTexts(), ['Vegan']);
  await page.locator('.ff-yn button', { hasText: 'No' }).click(); await next(); await page.waitForTimeout(200); assert.strictEqual(await step(), 7);
  // Small phone: nothing runs off the side.
  await page.setViewportSize({ width: 320, height: 640 }); await ev(() => { setup596().step = 4; render(); }); await page.locator('.ff-yn button', { hasText: 'Yes' }).click(); assert(await ev(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.ff752 button')].filter((b) => b.offsetParent).every((b) => b.getBoundingClientRect().right <= innerWidth && b.getBoundingClientRect().height >= 44)));
  t.noErrors();
});
