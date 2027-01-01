// 6.2.0 Train on a rest day, make up missed sessions, recovery note, welcome back after a break.
const { run } = require('./helpers.cjs');

run('restday', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-20T09:00:00'); // Sunday: rest day in the 5-day plan
  await t.user();
  await page.evaluate(() => { S.joined734 = '2026-12-01'; save(); }); // 7.35.0 nothing counts as missed before someone joined
  await t.tab('Home');
  const card = page.locator(':is(.rd-today-wo, .wn-wo)');
  assert(/Rest day/.test(await card.innerText()), 'Sunday is a rest day');
  const lifts = () => page.evaluate(() => schedule().filter((w) => !['rest', 'mobility'].includes(w)).length);
  const before = await lifts();

  // 1. Train today instead: make up a missed session
  await card.locator('button', { hasText: 'Train today instead' }).click();
  const sheet = page.locator('#sheet517 .rs620');
  await sheet.waitFor();
  const st = await sheet.innerText();
  assert(/Missed Thursday/.test(st) && /Back & biceps/.test(st), 'sheet lists missed sessions: ' + st.slice(0, 200));
  await sheet.locator('.rs620-opt', { hasText: 'Missed Thursday' }).click();
  await page.waitForTimeout(400);
  const wo = await page.locator(':is(.rd-today-wo, .wn-wo)').innerText();
  assert(/Back & biceps/.test(wo) && /Start workout/.test(wo), 'today becomes Back & biceps: ' + wo.slice(0, 120));
  assert(/Making up Thursday/.test(wo), 'note says it makes up Thursday');
  // 4. It counts toward the week rather than as an extra
  const sch = await page.evaluate(() => schedule());
  assert.strictEqual(sch[3], 'rest', 'Thursday now counts as moved');
  assert.strictEqual(sch[6], 'pull', 'Sunday is the pull session');
  assert.strictEqual(await lifts(), before, 'same number of sessions this week');
  // Workout tab agrees
  await t.tab('Workout');
  assert(/Back & biceps/.test(await page.locator('.rd-session h3').innerText()), 'Workout tab shows the swapped session');
  // Back to rest day
  await t.tab('Home');
  await page.locator('.rs620-undo').first().click();
  await page.waitForTimeout(400);
  assert(/Rest day/.test(await page.locator(':is(.rd-today-wo, .wn-wo)').innerText()), 'back to rest day');
  assert.strictEqual(await page.evaluate(() => schedule()[3]), 'pull', 'Thursday restored');

  // Picking a workout with no missed day adds one
  await page.locator(':is(.rd-today-wo, .wn-wo) button', { hasText: 'Train today instead' }).click();
  await page.locator('#sheet517 .rs620-grid .rs620-opt', { hasText: 'Full body' }).click();
  await page.waitForTimeout(400);
  assert(/Full body/.test(await page.locator(':is(.rd-today-wo, .wn-wo)').innerText()), 'pick Full body');
  assert.strictEqual(await lifts(), before + 1, 'a picked extra session adds one');
  await page.locator('.rs620-undo').first().click();
  await page.waitForTimeout(300);

  // 2. Four days in a row: note and one less set per exercise
  await page.evaluate(() => {
    ['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19'].forEach((d) => { S.work[d + '|Test lift'] = { sets: 3 }; });
    save();
    restday620.pick('push');
  });
  await page.waitForTimeout(400);
  assert(/trained 4 days in a row/.test(await page.locator(':is(.rd-today-wo, .wn-wo)').innerText()) || /swapped/.test(await page.locator(':is(.rd-today-wo, .wn-wo)').innerText()), 'card has a note');
  const light = await page.evaluate(() => ({ on: restday620.light(), rows: exerciseList('push') }));
  assert(light.on, 'streak makes today lighter');
  assert(light.rows.every((r) => +r.split('|')[1] <= 3), 'sets drop by one: ' + light.rows.join(', '));
  const sheetWarn = await page.evaluate(() => { restday620.undo(); restday620.open(); return document.querySelector('#sheet517 .rs620-warn')?.innerText || ''; });
  assert(/4 days in a row/.test(sheetWarn), 'sheet warns about the streak');
  await page.evaluate(() => closeSheet517());

  // 3. Welcome back after 10 days off: note, and the live target is about 10% lighter
  await page.evaluate(() => {
    Object.keys(S.work).forEach((k) => { if (k.endsWith('|Test lift')) delete S.work[k]; });
    S.work['2026-12-10|Lat pulldown'] = { sets: 3 };
    S.setDetails = S.setDetails || {};
    const rows = exerciseList('pull').map((r) => r.split('|')[0]);
    rows.forEach((n) => { S.work['2026-12-10|' + n] = { sets: 3 }; S.setDetails['2026-12-10|' + n] = [{ load: 100, reps: 12, effort: 7 }, { load: 100, reps: 12, effort: 7 }, { load: 100, reps: 12, effort: 7 }]; });
    save();
    restday620.pick('pull');
  });
  await page.waitForTimeout(400);
  const wb = await page.evaluate(() => ({ on: restday620.welcome(), gap: restday620.gap() }));
  assert(wb.on && wb.gap === 10, 'welcome back after 10 days: ' + JSON.stringify(wb));
  await page.locator(':is(.rd-today-wo, .wn-wo) .rd-primary').click();
  await page.waitForTimeout(800);
  const accept = page.locator('button:visible').filter({ hasText: 'I understand and accept' });
  if (await accept.count()) await accept.last().click();
  await page.locator('#entryPanel').waitFor();
  /* 7.56.0 the target is under More in the live workout. This used to wait for it to be seen, which only worked while the old
     workout page flashed up before the real one (now fixed: instant.test.cjs). */
  await page.locator('#entryPanel .t560[data-rs620]').waitFor({ state: 'attached', timeout: 5000 });
  const tgt = await page.locator('#entryPanel .t560').textContent();
  assert(/First session in 10 days/.test(tgt), 'target explains the lighter start: ' + tgt);
  const lbs = +(tgt.match(/([\d.]+) lb ×/) || [])[1];
  assert(lbs > 0 && lbs < 100, 'target is lighter than last time (100 lb): ' + lbs);
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
