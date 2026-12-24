// 7.26.0 Guided stretches: time to get into position before every move, a pause to change sides,
// and a countdown to the next move.
const { run } = require('./helpers.cjs');

run('stretch', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(6000);
  await t.at('2026-12-21T17:30:00');
  await t.user();
  await page.evaluate(() => { window.skew = 0; const n = Date.now.bind(Date); Date.now = () => n() + window.skew; });
  const open = async (id) => { await page.evaluate((id) => { closeSheet517(); c537.stretch(id); }, id); await page.waitForTimeout(300); };
  const st = () => page.evaluate(() => ({ step: document.querySelector('#ss537').textContent, sec: +document.querySelector('#sl537').textContent, name: document.querySelector('.st726 h2').textContent, next: document.querySelector('#sn537').textContent }));
  const skip = async (s) => { await page.evaluate((s) => { window.skew += s * 1000; }, s); await page.waitForTimeout(450); };
  const near = (a, b, m) => assert(Math.abs(a - b) <= 1, `${m}: ${a}, expected about ${b}`);

  // Quads and calves: starts with time to get to the wall, not the stretch itself.
  await open('cs_lower');
  let s = await st();
  assert.strictEqual(s.step, 'Get into position'); near(s.sec, 15, 'time to reach the wall');
  assert.strictEqual(s.name, 'Standing quad stretch'); assert.strictEqual(s.next, 'Next: Standing hamstring reach');
  await page.locator('#sg726 button', { hasText: '+10 sec' }).click(); await page.waitForTimeout(250);
  near((await st()).sec, 24, 'ten more seconds');
  await page.locator('#sg726 button', { hasText: 'ready' }).click(); await page.waitForTimeout(250);
  s = await st(); assert.strictEqual(s.step, 'First side'); near(s.sec, 25, 'half of the 50 seconds');
  assert(!(await page.locator('#sg726').isVisible()), 'no ready buttons while stretching');

  // Changing sides pauses the clock, then the second side gets its full time.
  await skip(25); s = await st(); assert.strictEqual(s.step, 'Switch sides'); near(s.sec, 5, 'standing');
  assert(!/ in \d/.test(s.next));
  await skip(5); s = await st(); assert.strictEqual(s.step, 'Second side'); near(s.sec, 25, 'full second side');
  await skip(17); s = await st(); assert(/^Next: Standing hamstring reach in \d$/.test(s.next), s.next);

  // The next move waits until you are in position, and shows itself first.
  await skip(9); s = await st();
  assert.strictEqual(s.name, 'Standing hamstring reach'); assert.strictEqual(s.step, 'Get into position'); near(s.sec, 10, 'already standing');

  // Pause holds the countdown; Resume carries on from there.
  await page.locator('#spb537').click(); await skip(60);
  s = await st(); assert.strictEqual(s.step, 'Paused'); assert.strictEqual(s.name, 'Standing hamstring reach'); assert(s.sec >= 8, 'held');
  await page.locator('#spb537').click(); await page.waitForTimeout(250); assert.strictEqual((await st()).step, 'Get into position');

  // Going down to the floor gives longer, and so does turning over there.
  for (let i = 0; i < 4; i++) { await page.locator('.st726 button', { hasText: /^Next$/ }).click(); await page.waitForTimeout(120); }
  await page.locator('.st726 button', { hasText: /^Back$/ }).click(); await page.waitForTimeout(250);
  s = await st(); assert.strictEqual(s.name, 'Hip flexor lunge stretch'); near(s.sec, 15, 'getting down');
  await page.locator('#sg726 button', { hasText: 'ready' }).click(); await skip(25); near((await st()).sec, 8, 'changing sides on the floor');

  // The last move says so, and finishing logs the stretch once, with the stretching time only.
  await page.locator('.st726 button', { hasText: /^Next$/ }).click(); await page.waitForTimeout(250);
  s = await st(); assert.strictEqual(s.next, 'Last one');
  await page.locator('.st726 button', { hasText: /^Finish$/ }).click(); await page.waitForTimeout(300);
  assert(/Done/.test(await page.evaluate(() => document.querySelector('#sheet517').innerText)));
  assert.deepStrictEqual(await page.evaluate(() => S.train537.stretch.map((x) => [x.id, x.m])), [['cs_lower', 5]]);

  // Every routine runs start to finish by itself.
  const bad = await page.evaluate(async () => {
    const out = [];
    for (const id of ['wu_lower', 'wu_push', 'cs_full', 'cs_pull', 'bed']) {
      closeSheet517(); c537.stretch(id); let n = 0;
      while (document.getElementById('sl537') && n++ < 80) { window.skew += 200000; await new Promise((r) => setTimeout(r, 210)); }
      if (document.getElementById('sl537')) out.push(id);
    }
    closeSheet517(); return out;
  });
  assert.deepStrictEqual(bad, []);
  assert.deepStrictEqual(t.errors, []);
});
