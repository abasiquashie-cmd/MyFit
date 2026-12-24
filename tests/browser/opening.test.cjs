// 7.31.0 The first screen after opening is the real plan: nothing changes on the next draw.
const { run } = require('./helpers.cjs');
run('opening', async (t) => {
  const { page, assert } = t;
  const seen = () => page.evaluate(() => { const a = document.querySelector('#app').innerText; return { lift: (a.match(/TODAY.S WORKOUT\s+([^\n]+)/) || [])[1], min: (a.match(/(\d+) min/) || [])[1], sets: (a.match(/0\/\d+/) || [])[0], meal: (a.match(/(?:BREAKFAST|LUNCH|DINNER|SNACK)[^\n]*\n+([^\n]+)/) || [])[1] }; });
  for (const [day, coach] of [['21', 1], ['24', 2], ['23', 3], ['22', 9]]) {
    await t.at('2026-12-' + day + 'T09:00:00');
    await t.user({ coach });
    await page.waitForTimeout(400);
    await t.open(); await page.waitForTimeout(900);
    const first = await seen();
    assert(first.meal, 'a next meal on Today: ' + JSON.stringify(first));
    await page.evaluate(() => { tab = 'Food'; render(); tab = 'Home'; render(); }); await page.waitForTimeout(400);
    assert.deepStrictEqual(await seen(), first, 'Dec ' + day + ', coach ' + coach);
  }
  // a slow phone: the day's timeline can arrive after the timed tries (60 and 400 ms), and the meal card still fills in
  await page.waitForTimeout(1500);
  await page.evaluate(() => { document.querySelector('#app .lu-tl').remove(); document.querySelector('#rdNext').textContent = ''; });
  await page.waitForFunction(() => document.querySelector('#rdNext').innerText.trim().length > 10, null, { timeout: 3000 }).catch(() => assert.fail('the meal card stays empty when the timeline is late'));
  await t.noErrors();
});
