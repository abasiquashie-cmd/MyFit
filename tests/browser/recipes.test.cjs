// 7.50.0 The Recipes page: food first. Everything the old finder could find, this one finds too.
const { run } = require('./helpers.cjs');

run('recipes', async t => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), at = s => page.locator(s);
  await t.at('2027-01-11T17:30:00'); await t.user({ coach: 16 });
  await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; save(); });
  const go = async () => { await t.tab('Planner'); await at('#app .rd-seg button').filter({ hasText: 'Recipes' }).click(); await page.waitForSelector('#app .rx'); };
  const ids = () => ev(() => [...document.querySelectorAll('.rx-card')].map(b => +b.getAttribute('onclick').match(/\((\d+)/)[1]));
  const every = async () => { while (await at('.rx-end button').filter({ hasText: /^Show \d+ more$/ }).count()) await ev(() => recipes750.more()); return ids(); };
  const same = (a, b, m) => assert.deepEqual([...a].sort((x, y) => x - y), [...b].sort((x, y) => x - y), m);

  /* 1. Food on the first screen, in rows of photos. */
  await go(); const meal = await ev(() => activeMeal());
  assert.match(await at('.rx h1').innerText(), /What.s for|Pick a snack/);
  assert.ok(await at('.rx-row').count() >= 3, 'fewer than three rows');
  const photo = await at('.rx-card img').first().boundingBox(); assert.ok(photo.y + photo.height < 600, 'the first photo ends at ' + photo.y + photo.height);
  assert.equal(await at('#recipeFinder').count(), 0, 'the old form is still there');
  assert.equal(await at('#app .rd-seg button.on').innerText(), 'Recipes');

  /* 2. Each meal, and "See all", show exactly the dishes the app allows for it. */
  for (const m of ['Breakfast', 'Lunch', 'Snack', 'Dinner']) {
    await at('.rx-meals button').filter({ hasText: m }).click(); assert.equal(await at('.rx-meals .on').innerText(), m);
    await at('.rx-end button').filter({ hasText: 'See all' }).click();
    same(await every(), await ev(m => picks(m).map(x => x.i), m), m + ': not the same dishes'); await at('.rx-back').click(); assert.ok(await at('.rx-row').count());
  }
  // the figures on a card are the ones on the recipe
  const first = await at('.rx-card').first().innerText(); await at('.rx-card').first().click(); await page.waitForSelector('#fullRecipe .r77-chips');
  const chips = await at('#fullRecipe .r77-chips').innerText(); assert.ok(chips.includes(first.match(/(\d+) g protein/)[1] + ' g'), first + ' / ' + chips); assert.ok(chips.includes(first.match(/(\d+) min/)[1] + ' min'), first + ' / ' + chips);
  assert.equal(await at('#app .rd-seg button.on').innerText(), 'Recipes', 'an opened recipe belongs to Recipes');
  await at('button').filter({ hasText: '← Recipes' }).click();

  /* 3. One search box finds a dish by name and by ingredient, as the two old boxes did, and the keyboard stays open. */
  for (const w of ['masala', 'chicken', 'rice', 'egg']) {
    await at('#rxQ').fill(w); await page.waitForFunction(w => dishSearch === w, w); await page.waitForTimeout(60);
    const old = await ev(w => picks(activeMeal()).filter(x => x.r[1].toLowerCase().includes(w) || x.r[2].some(([n]) => n.includes(w))).map(x => x.i), w), now = await every();
    assert.ok(old.length, 'nothing to find for ' + w); same(now, old, w); if (w === 'egg') assert.ok((await ev(() => { recipes750.find('eggs'); return document.querySelectorAll('.rx-card').length; })) > 0, 'eggs finds nothing');
    await ev(() => recipes750.clear());
  }
  await at('#rxQ').click(); await page.keyboard.type('pate'); await page.waitForTimeout(400); assert.equal(await ev(() => document.activeElement.id), 'rxQ', 'typing closed the keyboard');
  assert.ok(await ev(() => { recipes750.meal('Dinner'); recipes750.find('pate chinois'); return /chinois/i.test(document.querySelector('.rx-card b')?.textContent); }), 'accents are not needed');
  await ev(() => { recipes750.clear(); recipes750.meal('Snack'); recipes750.find('chicken curry'); }); const other = at('.rx-none button').filter({ hasText: 'dinner' });
  if (await other.count()) { const n = +(await other.innerText()).match(/\d+/)[0]; await other.click(); assert.equal((await every()).length, n, 'the count it offered'); }
  await ev(() => recipes750.clear());

  /* 4. The filters: a pull-down, with what is on shown and easy to take off. */
  await ev(() => recipes750.meal('Dinner')); await at('#rxBtn').click(); assert.equal(await at('#rxBtn').getAttribute('aria-expanded'), 'true');
  await at('.rx-check').filter({ hasText: '20 minutes' }).locator('input').check(); await at('.rx-pick').filter({ hasText: 'Cuisine' }).locator('select').selectOption('Everyday');
  assert.match(await at('#rxShow').innerText(), /^Show \d+ dinners?$/); await at('#rxShow').click(); assert.equal(await at('#rxBtn i').innerText(), '2');
  same(await every(), await ev(() => picks('Dinner', 'Everyday').filter(x => tagsOf521(x.r).time <= 20).map(x => x.i)), 'quick and Everyday');
  await at('.rx-chips button').filter({ hasText: 'Everyday' }).click(); assert.equal(await at('.rx-chips button').count(), 1); await at('.rx-back').click();
  await at('#rxBtn').click(); assert.equal(await at('.rx-pick').filter({ hasText: 'Cuisine' }).locator('option').count(), await ev(() => 1 + new Set(recipes.map(r => r[0])).size), 'a cuisine is missing');
  await at('.rx-pick').filter({ hasText: 'Portion' }).locator('select').selectOption('remaining'); assert.equal(await ev(() => mealBudget), 'remaining'); await at('.rx-pick').filter({ hasText: 'Portion' }).locator('select').selectOption('meal');
  await at('.rx-pick').filter({ hasText: 'Sort' }).locator('select').selectOption('cost'); await at('#rxShow').click();
  const costs = await ev(() => [...document.querySelectorAll('.rx-card')].slice(0, 12).map(b => recipeCost516(recipes[+b.getAttribute('onclick').match(/\((\d+)/)[1]], 'Dinner'))); assert.deepEqual(costs, [...costs].sort((a, b) => a - b), 'lowest cost first');
  await at('.rx-back').click(); await ev(() => recipes750.all('protein')); const rich = await ev(() => { const g = targets()[1]; return pool().every(p => p >= 12 && p <= g / 2 + .5); function pool() { return [...document.querySelectorAll('.rx-card small:first-of-type')].map(s => +s.textContent.match(/(\d+) g/)[1]); } });
  assert.ok(rich, 'a high-protein portion nobody would cook'); assert.equal(await at('.rx-card').filter({ hasText: ', with ' }).count(), 0, 'its protein comes from what is served beside it'); await ev(() => recipes750.clear());
  await ev(() => { recipes750.meal('Dinner'); recipes750.find('steamed cabbage'); }); assert.match(await at('.rx-card').first().innerText(), /g protein, with chicken breast/, 'the card says where the protein is from'); await ev(() => recipes750.clear());

  /* 5. Back from a recipe goes to the same place in the list. */
  await ev(() => { recipes750.all(''); recipes750.more(); scrollTo(0, 1500); }); await page.waitForTimeout(80);
  await ev(() => { const b = [...document.querySelectorAll('.rx-card')].find(b => b.getBoundingClientRect().top > 100); b.click(); }); await page.waitForSelector('#fullRecipe'); assert.ok(await ev(() => scrollY) < 50, 'a recipe opens at its top');
  await at('button').filter({ hasText: '← Recipes' }).click(); await page.waitForTimeout(80); assert.ok(Math.abs(await ev(() => scrollY) - 1500) < 30, 'back at ' + await ev(() => scrollY));

  /* 6. Saved: photos too, and a second tap takes a dish off the list. */
  const dish = await ev(() => { recipes750.clear(); return picks('Dinner')[3].i; }); await ev(i => openRecipeDetail(i), dish); await at('button').filter({ hasText: 'Save to favourites' }).click(); assert.deepEqual(await ev(() => S.recipeFav), [dish]);
  assert.match(await at('.r77-acts').innerText(), /Saved · tap to remove/); await at('button').filter({ hasText: '← Recipes' }).click(); await at('.rx-meals button').filter({ hasText: 'Saved' }).click();
  same(await ids(), [dish], 'saved'); await at('.rx-card').click(); await at('button').filter({ hasText: 'tap to remove' }).click(); await at('button').filter({ hasText: '← Saved' }).click(); assert.match(await at('.rx-none').innerText(), /Nothing saved yet/);
  await at('.rx-meals button').filter({ hasText: 'Lunch' }).click(); assert.match(await at('.rx h1').innerText(), /lunch/); assert.ok(await at('.rx-row').count(), 'from Saved back to the rows');

  /* 7. Swapping a meal says which one, and the choice lands on that day. */
  const next = await ev(() => { const d = new Date(today() + 'T12:00'); d.setDate(d.getDate() + 2); return dateKey(d); }), was = await ev(d => { tab = 'Planner'; plannerTab = 'Calendar'; selectPlanDate(d); browsePlannerMeal('Lunch'); return planned(d, 'Lunch').r[1]; }, next);
  assert.match(await at('.rx-for').innerText(), new RegExp('For Wednesday.*instead of ' + was.replace(/[^\w ]/g, '.'))); await at('.rx-card').nth(1).click(); await at('button').filter({ hasText: /^Use for Lunch/ }).click();
  await at('#sheet517 button').filter({ hasText: 'Swap anyway' }).click(); assert.notEqual(await ev(d => planned(d, 'Lunch').r[1], next), was); await ev(() => selectPlanDate(today()));

  /* 8. Over budget: what saves the most at the till comes first. */
  await ev(() => { S.prep = Object.assign({}, prefs(), { budget: 80 }); const dear = picks('Dinner').sort((a, b) => recipeCost516(b.r, 'Dinner') - recipeCost516(a.r, 'Dinner')).slice(0, 7); plannerPeriod(today(), 'Week').forEach((d, i) => { (S.manualPlan ??= {})[d + '|Dinner'] = dear[i].i; }); save(); tab = 'Planner'; redesign596.recipes(); recipes750.meal('Dinner'); closeSheet517(); });
  assert.ok(await ev(() => { const c = checkoutComparison5328(day(), 'Dinner'); return c.total > c.budget; }), 'the week should be over');
  assert.match(await at('.rx-row').first().innerText(), /^Save the most this week/); await ev(() => recipes750.all('')); assert.match(await at('.rx-note').innerText(), /over budget/);
  const till = await ev(() => { const c = checkoutComparison5328(day(), 'Dinner'); return [...document.querySelectorAll('.rx-card')].slice(0, 10).map(b => { const i = +b.getAttribute('onclick').match(/\((\d+)/)[1]; return Math.round(100 * c.delta({ r: recipes[i], i })); }); }); assert.deepEqual(till, [...till].sort((a, b) => a - b)); assert.match(await at('.rx-till').first().innerText(), /saves \$[\d.]+ at the till/);

  /* 9. Food limits hold everywhere on the page. */
  const bad = await ev(() => { S.prep = Object.assign({}, prefs(), { vegetarian: true, glutenFree: true, dairyFree: true }); save(); const out = []; const look = () => document.querySelectorAll('.rx-card').forEach(b => { const r = recipes[+b.getAttribute('onclick').match(/\((\d+)/)[1]]; if (!recipeAllowed(r)) out.push(r[1]); }); tab = 'Planner'; redesign596.recipes(); closeSheet517(); for (const m of mealTypes) { recipes750.meal(m); look(); recipes750.all(''); while (document.querySelector('.rx-end button')) recipes750.more(); look(); recipes750.find('chicken'); look(); recipes750.clear(); } return out; });
  assert.deepEqual(bad, [], 'shown against a food limit');

  /* 10. Small phones: nothing is cut off or wider than the screen. */
  await page.setViewportSize({ width: 320, height: 568 }); await ev(() => { recipes750.meal('Breakfast'); }); assert.ok(await ev(() => document.documentElement.scrollWidth) <= 320); const p2 = await at('.rx-card img').first().boundingBox(); assert.ok(p2.y < 420, 'first photo at ' + p2.y);
  await ev(() => recipes750.panel(true)); assert.ok(await ev(() => document.documentElement.scrollWidth) <= 320);
  assert.deepEqual(t.errors, []);
});
