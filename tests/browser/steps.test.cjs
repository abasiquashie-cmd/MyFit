// 5.95.0 Steps from your phone: a link with ?steps= (from an Apple Shortcut) sets the day's steps,
// accepts the ways Shortcuts writes numbers, refuses dates outside the last week, and clears itself.
const { run } = require('./helpers.cjs');

run('steps', async (t) => {
  const { page, assert, url } = t;
  await t.at('2026-12-19T21:00:00');
  await t.user();
  const go = async (q) => { await page.goto(url + q); await page.waitForFunction(() => typeof render === 'function' && window.steps5950); await page.waitForTimeout(400); };
  const steps = () => page.evaluate(() => S.steps518 || {});

  await go('?steps=8,432');
  assert.strictEqual((await steps())['2026-12-19'], 8432);
  assert(!/steps=/.test(page.url()), 'link cleared from the address bar: ' + page.url());
  assert(/8,432 steps saved for today/.test(await page.locator('#toast5950').innerText()));

  await go('?steps=9120.6');
  assert.strictEqual((await steps())['2026-12-19'], 9121, 'replaces the day, rounded');

  await go('?steps=' + encodeURIComponent('7001 steps') + '&date=2026-12-17');
  assert.strictEqual((await steps())['2026-12-17'], 7001, 'a missed day in the last week');

  await go('?steps=5000&date=2026-12-01');
  assert.strictEqual((await steps())['2026-12-01'], undefined, 'older than a week is refused');
  assert(/not in the last week/.test(await page.locator('#toast5950').innerText()));

  await go('?steps=abc');
  assert.strictEqual((await steps())['2026-12-19'], 9121, 'unreadable count changes nothing');

  // Profile → My plan has the setup row, and the sheet shows the link to use.
  await t.tab('Profile');
  await page.waitForSelector('.lu-seg button[data-pane=plan]'); // the section switcher is added just after the tab draws
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /My plan/.test(x.textContent)); if (b) b.click(); });
  await page.waitForTimeout(300);
  const row = page.locator('#row5950');
  assert(await row.count(), 'Steps from your phone row on Profile');
  assert(/9,121 steps today/.test(await row.innerText()));
  await row.click();
  assert((await page.locator('#lk5950').innerText()).endsWith('?steps='));
  assert(/Find Health Samples/.test(await page.locator('.st5950').innerText()));
  assert.deepStrictEqual(t.errors, []);
});
