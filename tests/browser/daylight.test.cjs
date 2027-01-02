// 7.67.0 The light of a scene follows the person's own day; Classic keeps it still; only finished workouts count towards the next scene.
const { run } = require('./helpers.cjs'); const fs = require('fs');
run('daylight', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await page.setViewportSize({ width: 412, height: 830 }); await t.at('2027-01-05T07:30:00'); await t.user({ coach: 16 }); await t.tab('Home');
  const done = (n) => ev((n) => { S.work = {}; S.setDetails = {}; S.scene764 = { seen: 4 }; for (let i = 1; i <= n; i++) S.work[addDays518(today(), -2 * i) + '|Leg press'] = { sets: 3 }; save(); tab = 'Home'; render(); }, n);
  const url = () => ev(() => (getComputedStyle(document.querySelector('#app .wn-big'), '::before').backgroundImage.match(/img\/([\w-]+)/) || [])[1]);
  const at = async (d, h) => { await t.at('2027-01-' + d + 'T' + h + ':00'); await ev(() => { tab = 'Home'; render(); }); await wait(200); return url(); };

  /* every picture is there, and none is heavy */
  for (const k of ['original', 'trailhead', 'boxing', 'boombap', 'metal']) { const f = await ev((k) => Object.entries(scenes764.worlds[k].lit).flatMap(([l, x]) => x.big.map((h, i) => 'img/scene-' + k + '-' + [0, ...scenes764.at][i] + '-' + l + '.' + h + '.webp')), k); assert.strictEqual(f.length, 18); f.forEach((x) => { const s = fs.statSync(__dirname + '/../../' + x).size; assert(s > 5000 && s < 140000, x + ' ' + s); }); assert(await ev((k) => Object.values(scenes764.worlds[k].lit).every((x) => x.tone.length === 6), k)); }

  /* up at 7:00, to bed at 10 PM */
  await done(1); for (const [h, want] of [['06:30', ''], ['07:30', ''], ['11:30', ''], ['13:00', '-day'], ['16:30', '-day'], ['17:30', '-eve'], ['20:00', '-eve'], ['21:00', '-night'], ['23:30', '-night']]) assert.strictEqual(await at('05', h), 'scene-original-1' + want, h);
  assert.strictEqual(await at('06', '03:00'), 'scene-original-1-night'); assert.strictEqual(await ev(() => scenes764.count()), 1, 'the light earns nothing');
  /* a night shift: up at 4 PM, to bed at 8 AM. Their morning is when they get up */
  await ev(() => { const r = rhythm(); window.keep = [r.wake, r.bed]; r.wake = '16:00'; r.bed = '08:00'; save(); });
  for (const [d, h, want] of [['05', '17:00', ''], ['05', '23:30', '-day'], ['06', '03:30', '-eve'], ['06', '07:30', '-night'], ['06', '12:00', '-night']]) assert.strictEqual(await at(d, h), 'scene-original-1' + want, 'night shift ' + h);
  await ev(() => { const r = rhythm(); [r.wake, r.bed] = keep; save(); });

  /* it moves on while the app stays open, and the page itself stays as the look is */
  const bg = () => ev(() => getComputedStyle(document.body).backgroundColor + getComputedStyle(document.documentElement).backgroundColor), bar = () => ev(() => document.querySelector('meta[name="theme-color"]').content);
  await ev(() => looks738.pick('trailhead')); assert.strictEqual(await at('05', '08:00'), 'scene-trailhead-1'); const page0 = await bg(), bar0 = await bar(); await t.at('2027-01-05T21:30:00'); await ev(() => scenes764.tick()); await wait(400);
  assert.strictEqual(await url(), 'scene-trailhead-1-night', 'without drawing the page again'); assert.strictEqual(await bg(), page0, 'a light page stays light at night'); assert.notStrictEqual(await bar(), bar0, 'the phone\u2019s own bar follows the sky');

  /* a scene they keep has its own light too; Classic holds it still */
  await done(25); await ev(() => scenes764.choose(0)); await wait(300); assert.strictEqual(await url(), 'scene-trailhead-1-night'); await ev(() => scenes764.open()); await wait(200); assert(/night in your day now/.test(await page.innerText('.sc-hint')));
  await page.locator('.sc-mode button', { hasText: 'Classic' }).click(); await wait(300); assert.strictEqual(await url(), 'scene-trailhead-1'); assert.strictEqual(await page.locator('.sc-mode .on').innerText().then((x) => x.split('\n')[0]), 'Classic');
  assert(await ev(() => [...document.querySelectorAll('.sc-mode button')].every((b) => b.getBoundingClientRect().height >= 48) && document.querySelector('.sc-pan').scrollWidth <= document.querySelector('.sc-pan').clientWidth + 30));
  await t.open(); await wait(300); assert.strictEqual(await url(), 'scene-trailhead-1', 'Classic is remembered'); await ev(() => scenes764.still(false)); await wait(400); assert.strictEqual(await url(), 'scene-trailhead-1-night');

  /* no connection and that light was never shown: the morning picture, not an empty space */
  await page.route(/scene-original-10-night/, (r) => r.abort()); await done(10); await ev(() => { looks738.pick(''); tab = 'Home'; render(); }); await wait(500); assert.strictEqual(await url(), 'scene-original-10');

  /* only finished workouts count */
  await done(9); await ev(() => { S.scene764 = { seen: 0 }; save(); }); await t.at('2027-01-05T17:20:00'); const count = () => ev(() => scenes764.count()), set = async () => { await ev(() => { const c = document.querySelector('.lq-spot input'); if (c && !c.checked) c.click(); document.querySelector('.lq-chips .on').click(); }); await wait(700); };
  await ev(() => redesign596.homeStart()); await t.pastWarm(); await wait(400); await set(); assert.strictEqual(await count(), 9); await ev(() => liveQuick725.leave()); await wait(200); assert.strictEqual(await count(), 9, 'left after one set');
  await t.at('2027-01-06T12:00:00'); await t.open(); assert.strictEqual(await count(), 9, 'nor the day after'); await t.at('2027-01-05T18:00:00'); await t.open();
  await ev(() => redesign596.homeStart()); await t.pastWarm(); await wait(400); await ev(() => finishLiveWorkout()); await wait(500); assert.strictEqual(await count(), 10, 'finished'); assert(/Dumbbell pair/.test(await page.innerText('.sc-new')));
  await ev(() => { tab = 'Home'; entryMode = 'live'; render(); }); assert.strictEqual(await count(), 10, 'opening it again takes nothing away'); await ev(() => { entryMode = ''; render(); }); await t.at('2027-01-06T12:00:00'); await t.open(); assert.strictEqual(await count(), 10);
  // every planned set done, and the app closed without tapping Finish
  await ev(() => { const d = addDays518(today(), -2); S.scene764.open = { [d]: 6 }; S.work[d + '|Leg press'] = { sets: 5 }; save(); }); assert.strictEqual(await count(), 10, '5 of 6 sets'); await ev(() => { S.work[addDays518(today(), -2) + '|Calf raise'] = { sets: 1 }; }); assert.strictEqual(await count(), 11, 'all 6');
  await ev(() => { S.work[addDays518(today(), -4) + '|Leg press'] = { sets: 1 }; }); assert.strictEqual(await count(), 12, 'a workout typed in afterwards');

  /* the words can be read in the afternoon and at night too (scenes.test.cjs has the morning and the evening) */
  await page.unroute(/scene-original-10-night/);
  /* 7.68.0 a title on two lines never covers the date, on any phone */
  await ev(() => { const d = today(); S.meals[d] = ['Breakfast', 'Lunch', 'Snack', 'Dinner'].map((s, i) => ({ items: [{ name: 'rice', g: 200, k: 285, p: 12, c: 20, f: 5 }], planSlot: d + '|' + s, rhythmSlot: [0, 2, 3, 4][i] })); save(); });
  let two = 0; for (const w of [320, 340, 360, 375, 390, 412]) for (const l of ['', 'trailhead', 'boxing', 'boombap', 'metal']) { await page.setViewportSize({ width: w, height: 780 }); await ev((l) => { looks738.pick(l); tab = 'Home'; render(); }, l); await wait(60);
    const r = await ev(() => { const a = document.querySelector('.sc-tag span').getBoundingClientRect(), b = document.querySelector('.wn-big .rd-date').getBoundingClientRect(), h = document.querySelector('.wn-big h1'); return [b.top - a.bottom, h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).fontSize) > 1.5]; }); assert(r[0] >= 2, 'the date is clear of the label: ' + w + l + ' ' + r[0]); two += r[1]; }
  assert(two > 1, 'a title on two lines was tried'); await page.setViewportSize({ width: 412, height: 830 });
  // the longest workout name in Boxing's big letters: two lines at most, and the week is still on the first screen
  await t.at('2027-01-05T17:20:00'); await done(0); await ev(() => { delete S.finish749; S.meals = {}; S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; S.checkin514 = { date: today(), done: { meal0: true, meal1: true, meal2: true, meal3: true, workout: true } }; looks738.pick('boxing'); tab = 'Home'; render(); }); await wait(200);
  const long = await ev(() => { const h = document.querySelector('.wn-big h1'), w = document.querySelector('.td-week'); return [h.innerText, Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)), w.getBoundingClientRect().bottom, document.querySelector('#app .wn-add').getBoundingClientRect().top]; }); assert(/triceps/i.test(long[0]) && long[1] <= 2 && long[2] <= long[3], 'a long title: ' + long.join());
  for (const l of ['', 'trailhead', 'boxing', 'boombap', 'metal']) for (const n of [0, 1, 10, 25, 50, 100]) for (const time of ['13:00', '21:30']) {
    await t.at('2027-01-05T' + time + ':00'); await done(n); await ev((l) => { looks738.pick(l); render(); scrollTo(0, 0); }, l); await wait(250); assert(/-(day|night)$/.test(await url()), await url());
    await ev(() => document.head.insertAdjacentHTML('beforeend', '<style id="hide">.wn-big :is(h1,.rd-date,.rd-meta){color:transparent!important;text-shadow:none!important}</style>')); const shot = (await page.screenshot({ clip: { x: 0, y: 0, width: 412, height: 340 } })).toString('base64');
    const worst = await ev(async (b) => { const im = new Image(); im.src = 'data:image/png;base64,' + b; await im.decode(); const k = im.width / 412, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const f = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
      return ['.rd-date', 'h1'].map((s) => { const e = document.querySelector('.wn-big ' + s), z = document.createRange(); z.selectNodeContents(e); const q = z.getBoundingClientRect(), d = g.getImageData(q.left * k, q.top * k, Math.max(1, q.width * k), q.height * k).data, l = []; for (let i = 0; i < d.length; i += 16) l.push(.2126 * f(d[i]) + .7152 * f(d[i + 1]) + .0722 * f(d[i + 2])); l.sort((a, b) => a - b); return 1.05 / (l[Math.floor(l.length * .95)] + .05); }); }, shot);
    await ev(() => document.getElementById('hide').remove()); assert(worst[0] >= 4.5 && worst[1] >= 3, 'readable: ' + l + n + ' ' + time + ' ' + worst.map((x) => x.toFixed(1)));
  }
  assert.deepStrictEqual(t.errors, []);
});
