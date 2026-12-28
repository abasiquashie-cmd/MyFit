// 7.18.0 Groceries: the list first, pull-downs around it, and nothing lost.
const { run } = require('./helpers.cjs');

run('groclist', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-23T12:15:00'); // Wednesday
  await t.user({ coach: 16, budget: '150' });
  const go = async () => { await page.evaluate(() => { openMainTab('Planner'); openPlannerSection517('Groceries'); }); await page.waitForTimeout(500); };
  const sum = (k) => page.locator(`#app [data-gl=${k}] > summary`);
  const top = (q) => page.locator(q).first().evaluate((e) => e.getBoundingClientRect().top + scrollY);
  // 7.31.1: with no health answers saved, planning 2 weeks froze for many seconds, because every one of
  // thousands of lookups threw an error from deep inside the app. A lookup must be cheap however deep it's called.
  const slow = await page.evaluate(() => {
    const had = S.health680; delete S.health680;
    const deep = (n) => n ? deep(n - 1) : (() => { const a = performance.now(); for (let i = 0; i < 50000; i++) care686.preg(); return performance.now() - a; })();
    const ms = deep(150); if (had) S.health680 = had; return Math.round(ms);
  });
  assert(slow < 700, '50,000 health lookups are quick: ' + slow + ' ms');
  await go();

  // Someone new: the shopping questions are one line, and the first aisle is open on the first screen
  assert(/How often do you shop/.test(await sum('ask').innerText()), 'shopping question is one line');
  assert.strictEqual(await page.locator('#cy582c').isVisible(), false, 'questions are folded');
  assert(await page.locator('.aisle541').first().evaluate((a) => a.open), 'first aisle is open');
  assert(await top('.aisle541 .item517') < 664, 'the first item shows without scrolling: ' + await top('.aisle541 .item517'));
  await sum('ask').click();
  await page.locator('#cy582c button', { hasText: 'Sat' }).click();
  assert(await page.locator('#cy582c').isVisible(), 'still open after choosing a day');
  await page.locator('#cy582c button', { hasText: 'Fri' }).click();
  await page.locator('#cy582c button', { hasText: 'Plan my 2 weeks' }).click(); await page.waitForTimeout(500);
  assert.strictEqual(await page.locator('#app [data-gl=ask]').count(), 0, 'question is gone once answered');

  // Leaving and coming back opens on the 2 weeks; the Planner itself goes back to today
  await page.locator('.rd-plsub .rd-seg button', { hasText: 'Week' }).click(); await page.waitForTimeout(400);
  assert(await page.locator('.rd-planner .wk-open').getAttribute('data-day') === '2026-12-23', 'the week is on today');
  await go();
  assert(/Dec 25 . Jan 7[\s\S]*2 weeks[\s\S]*0 of \d+ picked up/.test(await sum('when').innerText()), 'opens on the shopping period: ' + await sum('when').innerText());
  await page.evaluate(() => openMainTab('Food')); assert.strictEqual(await page.evaluate(() => day()), '2026-12-23', 'food is still logged for today');
  await go();
  assert(/[Gg]roceries[^:]*: about \$\d+ of your \$\d+/.test(await sum('cost').innerText()), 'cost line');

  // Everything the page had is still there
  await page.evaluate(() => document.querySelectorAll('#app details').forEach((d) => { d.open = true; }));
  const txt = await page.locator('#app .groc517').innerText();
  for (const l of ['This week', 'This month', 'Coming week', 'Review or swap meals', 'Your basket', 'My kitchen', 'Freeze today', 'You shop', 'Where do you shop', 'Scan a receipt', 'Adjust a shopping quantity', 'Spices and seasonings', 'Budget, variety and coach notes', 'fresh top-up', 'Tick what you already have']) assert(txt.includes(l), 'still has ' + l);
  await page.evaluate(() => render()); await page.waitForTimeout(300);

  // Ticking: counted, sinks, saved and kept in My kitchen
  const a = page.locator('.aisle541').first(), names = () => a.locator('.item517 input').evaluateAll((x) => x.map((i) => i.dataset.name));
  const before = await names(), left = () => page.evaluate(() => listTotal517(plannerPeriod(day(), 'Cycle'), myStore517()).left), was = await left();
  await a.locator('.item517 input').first().click(); await page.waitForTimeout(1300);
  assert(/1 of \d+ picked up/.test(await sum('when').innerText()), 'counted');
  assert.strictEqual((await names()).at(-1), before[0], 'ticked item sinks');
  assert(await left() < was, 'less left to pay');
  assert(await page.evaluate((n) => !!S.kitchen582[n], before[0]), 'added to My kitchen');
  await page.evaluate(() => render()); await page.waitForTimeout(300);
  assert.strictEqual((await names()).at(-1), before[0], 'still last after a redraw');
  // A food that is also needed before the shop keeps its tick too (7.20.0: apples came back unticked)
  const early = await page.evaluate(() => {
    const c = plannerPeriod(day(), 'Cycle'), gap = []; for (let d = new Date(today() + 'T12:00:00'); dateKey(d) < c[0]; d.setDate(d.getDate() + 1)) gap.push(dateKey(d));
    const keep = [S.kitchen582, S.shoppingChecksByRange]; S.kitchen582 = {}; S.shoppingChecksByRange = {};
    const b = shoppingBag(gap), a = shoppingBag(c), n = Object.keys(a).filter((x) => b[x]); const bad = n.filter((x) => { const g = shoppingBag(c)[x]; if (!(g > 0)) return false; shopCheck(x, g, true); return Math.abs(shoppingBag(c)[x] - g) > 0.01; });
    [S.kitchen582, S.shoppingChecksByRange] = keep; save(); return { n: n.length, bad };
  });
  assert(early.n > 0 && !early.bad.length, 'ticks hold: ' + JSON.stringify(early));
  assert(await a.locator('.item517 input').last().isChecked() && await a.locator('.item517').count() === before.length, 'bought early, still listed and ticked');
  await a.locator('.item517 input').last().click(); await page.waitForTimeout(1300);
  assert.deepStrictEqual(await names(), before, 'unticking puts it back');
  assert(!(await page.evaluate((n) => !!S.kitchen582[n], before[0])) && Math.abs(await left() - was) < 0.01, 'and out of the kitchen, at the old price');
  // A finished aisle folds and the next one opens
  for (const n of before) await page.locator(`.aisle541 input[data-name="${n}"]`).first().click();
  await page.waitForTimeout(1300);
  assert.strictEqual(await a.evaluate((x) => x.open), false, 'finished aisle folds');
  assert(/All picked up/.test(await a.innerText()), 'and says so');
  assert(await page.locator('.aisle541').nth(1).evaluate((x) => x.open), 'next aisle opens');

  // An item's page: its meals, price and amount
  const b = page.locator('.aisle541').nth(1).locator('.name517').first(), item = await b.getAttribute('data-name');
  await b.click(); await page.waitForTimeout(300);
  const sh = page.locator('#sheet517 .gl-item');
  assert(/Used in \d+ meal/.test(await sh.innerText()), 'meals for the item');
  await sh.locator('#glQty').fill('3 big ones'); await sh.locator('button', { hasText: 'Save amount' }).click(); await page.waitForTimeout(500);
  assert((await page.locator(`.aisle541 .name517[data-name="${item}"]`).first().innerText()).includes('3 big ones') || await page.evaluate((n) => Object.values(S.shoppingAdjustments).some((x) => x[n]?.quantity === '3 big ones'), item), 'amount saved');
  // Pull-downs stay open across a redraw, and a month list still works
  await sum('when').click(); await page.locator('.mini517 button', { hasText: 'This month' }).click(); await page.waitForTimeout(700);
  assert(await page.locator('.mini517').isVisible() && /Dec 23 . Dec 31[\s\S]*month/i.test(await sum('when').innerText()), 'month list from the day they joined, dates still open: ' + await sum('when').innerText());
  await t.noErrors();
});
