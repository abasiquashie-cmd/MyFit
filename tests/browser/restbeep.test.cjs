// 7.31.2 A rest ends with the same beeps as the stretches, and the Coach tab opens with the coach's name.
const { run } = require('./helpers.cjs');

run('restbeep', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(6000);
  await t.at('2026-12-21T17:30:00');
  await t.user({ coach: 16 });
  await page.clock.setSystemTime(new Date('2026-12-21T17:30:00')); // the rest timer needs a clock that moves

  // Coach: the name and photo are there from the first moment, for a coach picked in setup and after a change
  const first = () => page.evaluate(() => {
    openMainTab('Food'); openMainTab('Coach');
    const p = document.getElementById('rdCPhoto');
    return [document.getElementById('rdCName').textContent, document.getElementById('rdCTalk').textContent, !p.hidden && !!p.getAttribute('src')];
  });
  for (let k = 0; k < 7; k++) {
    const full = await page.evaluate((k) => { setCoach('style', k); return character58()[0]; }, k);
    assert.deepStrictEqual(await first(), [full, 'Talk to ' + full.split(' ')[0], true], 'coach ' + k);
    await page.waitForTimeout(700);
    assert.strictEqual(await page.locator('#rdCTalk').innerText(), 'Talk to ' + full.split(' ')[0], 'the same once everything has loaded');
  }

  // Live workout
  await page.evaluate(() => {
    window.__b = []; timer551._t.beep = (f, ms, n) => __b.push(f); window.__p = 0; const p0 = timer551._t.prime; timer551._t.prime = () => { __p++; p0(); };
    setCoach('style', 4); entryMode = ''; tab = 'Workout'; render();
  });
  await page.evaluate(() => { entryStart('live'); tab = 'Home'; render(); });
  await page.waitForTimeout(400);
  await page.evaluate(() => { const b = document.querySelector('#sheet517 .go'); if (b) b.click(); }); await page.waitForTimeout(700);
  await page.locator('#sheet517 button:visible', { hasText: 'Skip warm-up' }).click(); await page.waitForTimeout(500);
  const rest = (ms, during) => page.evaluate(async ([ms, during]) => { __b.length = 0; restUntil = Date.now() + ms; await new Promise((r) => setTimeout(r, 600)); if (during) (0, eval)(during); await new Promise((r) => setTimeout(r, Math.max(0, ms) + 500)); return __b.slice(); }, [ms, during || '']);

  await page.locator('#entryLoad').fill('50');
  await page.locator('.lq-chips .on').click(); await page.waitForTimeout(300);
  assert(await page.evaluate(() => restUntil - Date.now() > 50000), 'tapping the reps starts a rest');
  assert(await page.evaluate(() => __p > 0), 'the tap gets the sound ready');
  assert.deepStrictEqual(await page.evaluate(() => __b), [], 'no beeps while there is plenty of rest left');
  assert.deepStrictEqual(await rest(3400), [520, 520, 520, 880], 'three short beeps, then go');
  assert(!(await rest(1500, 'restUntil = 0')).includes(880), 'no go beep after skipping the rest');
  assert.deepStrictEqual(await rest(-60000), [], 'quiet when the phone wakes long after the rest ended');
  // another layer's beeps have the floor
  await page.evaluate(() => { timer551._t.running = () => true; });
  assert.deepStrictEqual(await rest(1500), [], 'quiet during a timed hold');
  await page.evaluate(() => { timer551._t.running = () => false; });
  // all sets done: nothing to get ready for
  await page.evaluate(() => { const k = (n) => today() + '|' + n; livePlan().forEach((r) => { S.setDetails[k(r[0])] = Array.from({ length: +r[1] }, () => ({ load: 50, reps: 10, effort: 7 })); S.work[k(r[0])] = { sets: +r[1] }; }); save(); render(); });
  await page.waitForTimeout(400);
  assert.deepStrictEqual(await rest(1500), [], 'quiet once the workout is all done');
  // not in a live workout
  await page.evaluate(() => { entryMode = ''; render(); });
  assert.deepStrictEqual(await rest(1500), [], 'quiet outside a workout');
});
