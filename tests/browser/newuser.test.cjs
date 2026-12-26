// 6.7.2 A brand-new user sees setup, not a blank screen, however many times the page redraws.
const { run } = require('./helpers.cjs');

run('newuser', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.open();
  await page.waitForTimeout(2500);
  for (let i = 0; i < 4; i++) {
    const st = await page.evaluate(() => ({ home: document.body.classList.contains('rd-on-home'), coach: document.body.classList.contains('rd-on-coach'), text: document.body.innerText.trim().length }));
    assert(!st.home && !st.coach, 'redesigned pages stay off until setup is done (redraw ' + i + ')');
    assert(st.text > 50, 'something is on screen (redraw ' + i + ')');
    await page.evaluate(() => render());
  }
  await page.locator('button.begin').click();
  await page.waitForTimeout(500);
  for (let i = 0; i < 3; i++) {
    assert(await page.getByText('Create your world').isVisible(), 'the look step stays visible (redraw ' + i + ')');
    await page.evaluate(() => render());
  }
  await page.locator('#app button', { hasText: /^Continue$/ }).click();
  await page.waitForTimeout(500);
  for (let i = 0; i < 3; i++) {
    assert(await page.getByText('Create your profile').isVisible(), 'the profile step stays visible (redraw ' + i + ')');
    await page.evaluate(() => render());
  }
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
