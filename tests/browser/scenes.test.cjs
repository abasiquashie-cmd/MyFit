// 7.64.0 Original and Trailhead grow at 1, 10, 25, 50 and 100 workouts. Only the photo changes; nothing is lost for a missed day.
const { run } = require('./helpers.cjs'); const fs = require('fs');
run('scenes', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await page.setViewportSize({ width: 412, height: 830 }); await t.at('2027-01-05T17:20:00'); await t.user({ coach: 16 }); await t.tab('Home'); await t.pastWarm();
  const done = (n) => ev((n) => { S.work = {}; S.setDetails = {}; S.scene764 = undefined; for (let i = 1; i <= n; i++) { const d = addDays518(today(), -2 * i); S.work[d + '|Leg press'] = { sets: 3 }; S.work[d + '|Calf raise'] = { sets: 2 }; } save(); tab = 'Home'; render(); }, n);
  const pic = () => ev(() => { const e = document.createElement('div'); e.className = 'rd-today-wo'; document.getElementById('app').append(e); const u = getComputedStyle(e).backgroundImage; e.remove(); return (u.match(/img\/([\w-]+)/) || [])[1]; });
  const look = (l) => ev((l) => { looks738.pick(l); tab = 'Home'; render(); }, l);

  /* the right scene for the count, in both looks; the other looks are as they were */
  for (const [n, want] of [[0, 'workout-banner'], [1, 'scene-original-1'], [9, 'scene-original-1'], [10, 'scene-original-10'], [24, 'scene-original-10'], [25, 'scene-original-25'], [50, 'scene-original-50'], [99, 'scene-original-50'], [100, 'scene-original-100'], [140, 'scene-original-100']]) { await done(n); assert.strictEqual(await ev(() => scenes764.count()), n); assert.strictEqual(await pic(), want, n + ' workouts'); }
  await look('trailhead'); assert.strictEqual(await pic(), 'scene-trailhead-100', 'one count in every look'); await done(25); assert.strictEqual(await pic(), 'scene-trailhead-25'); await done(0); assert.strictEqual(await pic(), 'look-trailhead');
  await done(25); await look('hockey'); assert.strictEqual(await pic(), 'look-hockey'); assert(!(await ev(() => document.documentElement.classList.contains('scene764')))); assert.strictEqual(await ev(() => scenes764.panel()), ''); await look('');
  for (const k of ['original', 'trailhead']) for (let i = 0; i < 5; i++) { const f = await ev(([k, i]) => { const w = scenes764.worlds[k], a = scenes764.at[i]; return ['img/scene-' + k + '-' + a + '.' + w.big[i] + '.webp', 'img/scene-' + k + '-' + a + '-s.' + w.small[i] + '.webp']; }, [k, i]); f.forEach((x) => { const s = fs.statSync(__dirname + '/../../' + x).size; assert(s > 5000 && s < 120000, x + ' ' + s); }); }

  /* the same plan, buttons and scores: only the photo */
  await done(25); const read = () => ev(() => document.getElementById('app').innerText), a = await read(); await ev(() => scenes764.choose(-1)); await ev(() => render()); assert.strictEqual(await read(), a); assert.strictEqual(await pic(), 'workout-banner', 'the first photo can stay');

  /* the picker: keep an earlier one, look at one still to come, follow again */
  await ev(() => looks738.open()); await page.waitForSelector('.sc-pan'); const btn = (x) => page.locator('.sc-b', { hasText: x }), say = () => page.innerText('.sc-say');
  await btn('Dumbbell pair').click(); await wait(80); assert.strictEqual(await pic(), 'scene-original-10'); assert(/keeping this one/.test(await say()));
  await btn('Achievement wall').click(); await wait(80); assert(/Still to come: 75 more workouts/.test(await say()), await say()); assert.strictEqual(await pic(), 'scene-original-10', 'looking is not having');
  await ev(() => { for (let i = 1; i <= 30; i++) S.work[addDays518(today(), -2 * i - 1) + '|Leg press'] = { sets: 3 }; save(); render(); }); assert.strictEqual(await pic(), 'scene-original-10', 'kept when a new one comes');
  await ev(() => looks738.open()); await wait(150); await btn('First plaque').click(); await wait(80); assert.strictEqual(await pic(), 'scene-original-50'); assert.strictEqual(await ev(() => Object.keys(S.scene764.pin).length), 0);
  await page.locator('#sheet517 .lk-card[data-look="trailhead"]').evaluate((b) => b.click()); await wait(150); assert(/High ridge/.test(await page.innerText('.sc-pan'))); assert.strictEqual(await pic(), 'scene-trailhead-50'); await ev(() => { looks738.pick(''); closeSheet517(); });
  /* setup doesn't show it */
  assert(!/sc-pan/.test(await ev(() => { const s = setup596(), k = s.step; s.step = 8; const h = setupHTML596(); s.step = k; return h; })));

  /* a workout in progress doesn't count until it's finished; then one reveal, not two */
  await done(24); await ev(() => { S.scene764 = { seen: 1 }; save(); redesign596.homeStart(); }); await t.pastWarm(); await wait(400); await ev(() => { const c = document.querySelector('.lq-spot input'); if (c && !c.checked) c.click(); document.querySelector('.lq-chips .on').click(); }); await wait(700); assert.strictEqual(await ev(() => scenes764.count()), 24, 'not yet');
  await ev(() => document.querySelector('.lq-fin').click()); await wait(400); await ev(() => [...document.querySelectorAll('#sheet517 button')].find((b) => /^Finish workout/.test(b.innerText)).click()); await wait(900);
  assert.strictEqual(await ev(() => scenes764.count()), 25); assert(/25 workouts\s*Full rack/i.test(await page.innerText('.sc-new'))); await ev(() => render()); assert.strictEqual(await page.locator('.sc-new').count(), 1, 'still there when the recap is drawn again');
  await ev(() => { closeSheet517(); S.setDetails = {}; tab = 'Home'; save(); render(); }); assert.strictEqual(await pic(), 'scene-original-25'); await t.at('2027-01-06T17:20:00'); await t.open(); await wait(300); assert.strictEqual(await pic(), 'scene-original-25', 'after opening again'); assert.strictEqual(await ev(() => scenes764.card()), null, 'told once');

  /* workouts from before this version: one suggestion on Today */
  await done(32); assert(/32 workouts, so Full rack is yours/.test(await ev(() => scenes764.card().text))); await ev(() => scenes764.open()); await wait(200); assert(await page.isVisible('.sc-pan')); assert.strictEqual(await ev(() => scenes764.card()), null);
  for (const l of ['', 'trailhead']) for (const w of [320, 412]) { await page.setViewportSize({ width: w, height: 760 }); await ev((l) => { looks738.pick(l); looks738.open(); }, l); await wait(150); assert(await ev(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.sc-pan').scrollWidth <= document.querySelector('.sc-pan').clientWidth + 30), l + w); }
});
