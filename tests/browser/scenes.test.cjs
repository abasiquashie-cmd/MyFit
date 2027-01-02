// 7.64.0 Original and Trailhead grow at 1, 10, 25, 50 and 100 workouts. Only the photo changes; nothing is lost for a missed day.
const { run } = require('./helpers.cjs'); const fs = require('fs');
run('scenes', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await page.setViewportSize({ width: 412, height: 830 }); await t.at('2027-01-05T17:20:00'); await t.user({ coach: 16 }); await t.tab('Home'); await t.pastWarm();
  const done = (n) => ev((n) => { S.work = {}; S.setDetails = {}; S.scene764 = undefined; for (let i = 1; i <= n; i++) { const d = addDays518(today(), -2 * i); S.work[d + '|Leg press'] = { sets: 3 }; S.work[d + '|Calf raise'] = { sets: 2 }; } save(); tab = 'Home'; render(); }, n);
  const pic = () => ev(() => { if (tab !== 'Home') { tab = 'Home'; render(); } const e = document.querySelector('#app .wn-big'); let u = getComputedStyle(e, '::before').backgroundImage; if (!/img\//.test(u)) u = getComputedStyle(e).backgroundImage; return ((u.match(/img\/([\w-]+)/) || [])[1] || '').replace(/-(day|eve|night)$/, ''); }); // the light: daylight.test.cjs
  const look = (l) => ev((l) => { looks738.pick(l); tab = 'Home'; render(); }, l);

  /* the right scene for the count, in both looks; the other looks are as they were */
  for (const [n, want] of [[0, 'scene-original-0'], [1, 'scene-original-1'], [9, 'scene-original-1'], [10, 'scene-original-10'], [24, 'scene-original-10'], [25, 'scene-original-25'], [50, 'scene-original-50'], [99, 'scene-original-50'], [100, 'scene-original-100'], [140, 'scene-original-100']]) { await done(n); assert.strictEqual(await ev(() => scenes764.count()), n); assert.strictEqual(await pic(), want, n + ' workouts'); }
  await look('trailhead'); assert.strictEqual(await pic(), 'scene-trailhead-100', 'one count in every look'); await done(25); assert.strictEqual(await pic(), 'scene-trailhead-25'); await done(0); assert.strictEqual(await pic(), 'scene-trailhead-0');
  // 7.68.0 Boxing grows too, and its first photo in the picker is the one Today shows
  await look('boxing'); assert.strictEqual(await pic(), 'scene-boxing-0'); await done(50); assert.strictEqual(await pic(), 'scene-boxing-50'); assert(/scene-boxing-0-s\./.test(await ev(() => scenes764.panel()))); assert(fs.existsSync(__dirname + '/../../img/scene-boxing-0-s.' + await ev(() => scenes764.worlds.boxing.first) + '.webp'));
  await done(25); await look('hockey'); assert.strictEqual(await pic(), 'look-hockey'); assert(!(await ev(() => document.documentElement.classList.contains('scene764')))); assert.strictEqual(await ev(() => scenes764.panel()), ''); await look('');
  for (const k of ['original', 'trailhead', 'boxing']) { const f = await ev((k) => { const w = scenes764.worlds[k], at = [0, ...scenes764.at]; return at.map((a, i) => 'img/scene-' + k + '-' + a + '.' + w.big[i] + '.webp').concat(w.small.map((s, i) => 'img/scene-' + k + '-' + at[i + 1] + '-s.' + s + '.webp')); }, k); assert.strictEqual(f.length, 11); f.forEach((x) => { const s = fs.statSync(__dirname + '/../../' + x).size; assert(s > 5000 && s < 140000, x + ' ' + s); }); }

  /* the same plan, buttons and scores: only the photo */
  await done(25); const read = () => ev(() => document.getElementById('app').innerText.replace(document.querySelector('.sc-tag').innerText, '')), a = await read(); await ev(() => scenes764.choose(-1)); await ev(() => render()); assert.strictEqual(await read(), a); assert.strictEqual(await pic(), 'scene-original-0', 'the first photo can stay');

  /* the picker: keep an earlier one, look at one still to come, follow again */
  await ev(() => looks738.open()); await page.waitForSelector('.sc-pan'); const btn = (x) => page.locator('.sc-b', { hasText: x }), say = () => page.innerText('.sc-say');
  await btn('Dumbbell pair').click(); await wait(80); assert.strictEqual(await pic(), 'scene-original-10'); assert(/keeping this one/.test(await say()));
  await btn('Trophy wall').click(); await wait(80); assert(/Still to come: 75 more workouts/.test(await say()), await say()); assert.strictEqual(await pic(), 'scene-original-10', 'looking is not having');
  await ev(() => { for (let i = 1; i <= 30; i++) S.work[addDays518(today(), -2 * i - 1) + '|Leg press'] = { sets: 3 }; save(); render(); }); assert.strictEqual(await pic(), 'scene-original-10', 'kept when a new one comes');
  await ev(() => looks738.open()); await wait(150); await btn('First trophy').click(); await wait(80); assert.strictEqual(await pic(), 'scene-original-50'); assert.strictEqual(await ev(() => Object.keys(S.scene764.pin).length), 0);
  await page.locator('#sheet517 .lk-card[data-look="trailhead"]').evaluate((b) => b.click()); await wait(150); assert(/High ridge/.test(await page.innerText('.sc-pan'))); assert.strictEqual(await pic(), 'scene-trailhead-50'); await ev(() => { looks738.pick(''); closeSheet517(); });
  /* setup doesn't show it */
  assert(!/sc-pan/.test(await ev(() => { const s = setup596(), k = s.step; s.step = 8; const h = setupHTML596(); s.step = k; return h; })));

  /* a workout in progress doesn't count until it's finished; then one reveal, not two */
  await done(24); await ev(() => { S.scene764 = { seen: 1 }; save(); redesign596.homeStart(); }); await t.pastWarm(); await wait(400); await ev(() => { const c = document.querySelector('.lq-spot input'); if (c && !c.checked) c.click(); document.querySelector('.lq-chips .on').click(); }); await wait(700); assert.strictEqual(await ev(() => scenes764.count()), 24, 'not yet');
  await ev(() => document.querySelector('.lq-fin').click()); await wait(400); await ev(() => [...document.querySelectorAll('#sheet517 button')].find((b) => /^Finish workout/.test(b.innerText)).click()); await wait(900);
  assert.strictEqual(await ev(() => scenes764.count()), 25); assert(/25 workouts\s*Full rack/i.test(await page.innerText('.sc-new'))); await ev(() => render()); assert.strictEqual(await page.locator('.sc-new').count(), 1, 'still there when the recap is drawn again');
  await ev(() => { closeSheet517(); S.setDetails = {}; tab = 'Home'; save(); render(); }); assert.strictEqual(await pic(), 'scene-original-25'); await t.at('2027-01-06T17:20:00'); await t.open(); await wait(300); assert.strictEqual(await pic(), 'scene-original-25', 'after opening again'); assert.strictEqual(await ev(() => scenes764.card()), null, 'told once');

  /* 7.65.0 the whole scene: from the top of the page, behind the logo, to under the title; the words can be read on all of them */
  for (const l of ['', 'trailhead', 'boxing']) for (const n of [0, 1, 10, 25, 50, 100]) for (const time of ['08:00', '17:20']) {
    await page.setViewportSize({ width: 412, height: 830 }); await t.at('2027-01-05T' + time + ':00'); await done(n); await look(l); await ev(() => { S.scene764 = { seen: 4 }; render(); scrollTo(0, 0); }); await wait(250);
    const r = await ev(() => { const b = document.querySelector('#app .wn-big'), q = b.getBoundingClientRect(), up = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sc-up')), g = document.querySelector('.sc-tag'), t = g.getBoundingClientRect(), h = document.querySelector('main > header').getBoundingClientRect(), logo = document.elementFromPoint(40, 48); return { top: Math.round(q.top - up), wide: document.documentElement.scrollWidth <= innerWidth, tag: t.height >= 44 && t.right <= innerWidth && document.elementFromPoint(t.left + 20, t.top + t.height / 2).closest('.sc-tag') === g, logo: !!logo.closest('header'), label: g.innerText, title: b.querySelector('h1').getBoundingClientRect().bottom }; });
    assert(r.top === 0 && r.wide && r.tag && r.logo && r.title < (l === 'boxing' ? 345 : 330), l + n + time + JSON.stringify(r)); assert((n === 100) === !/ in \d+| after your first/.test(r.label), r.label);
    const light = await ev(async () => { // how bright is the picture behind the words? 4.5:1 for small ones, 3:1 for the title, against white
      const u = getComputedStyle(document.querySelector('#app .wn-big'), '::before').backgroundImage.match(/url\("([^"]+)"/)[1]; const im = new Image(); im.src = u; await im.decode(); return [im.naturalWidth, im.naturalHeight]; }); assert.deepStrictEqual(light, [1236, 1000]);
    await ev(() => document.head.insertAdjacentHTML('beforeend', '<style id="hide">.wn-big :is(h1,.rd-date,.rd-meta){color:transparent!important;text-shadow:none!important}</style>')); const shot = (await page.screenshot({ clip: { x: 0, y: 0, width: 412, height: 340 } })).toString('base64');
    const worst = await ev(async (b) => { const im = new Image(); im.src = 'data:image/png;base64,' + b; await im.decode(); const k = im.width / 412, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const f = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
      return ['.rd-date', 'h1'].map((s) => { const e = document.querySelector('.wn-big ' + s), z = document.createRange(); z.selectNodeContents(e); const q = z.getBoundingClientRect(), d = g.getImageData(q.left * k, q.top * k, Math.max(1, q.width * k), q.height * k).data, l = []; for (let i = 0; i < d.length; i += 16) l.push(.2126 * f(d[i]) + .7152 * f(d[i + 1]) + .0722 * f(d[i + 2])); l.sort((a, b) => a - b); return 1.05 / (l[Math.floor(l.length * .95)] + .05); }); }, shot);
    await ev(() => document.getElementById('hide').remove()); assert(worst[0] >= 4.5 && worst[1] >= 3, 'readable: ' + l + n + ' ' + time + ' ' + worst.map((x) => x.toFixed(1)));
  }
  await ev(() => { looks738.pick('trailhead'); tab = 'Food'; render(); }); assert(!(await ev(() => document.documentElement.classList.contains('scene764-on'))), 'only on Today'); const bar = () => ev(() => document.querySelector('meta[name="theme-color"]').content); assert.strictEqual(await bar(), '#2d4a3c'); await t.tab('Home'); assert.notStrictEqual(await bar(), '#2d4a3c');
  await page.locator('.sc-tag').click(); await wait(200); assert(await page.isVisible('.sc-pan'), 'the label opens the scenes'); await ev(() => closeSheet517());
  await page.setViewportSize({ width: 820, height: 1100 }); await wait(250); await ev(() => render()); assert.strictEqual(await pic(), 'look-trailhead', 'a tablet keeps the photo it had'); await page.setViewportSize({ width: 412, height: 830 }); await ev(() => { looks738.pick(''); });

  /* workouts from before this version: one suggestion on Today */
  await done(32); assert(/32 workouts, so Full rack is yours/.test(await ev(() => scenes764.card().text))); await ev(() => scenes764.open()); await wait(200); assert(await page.isVisible('.sc-pan')); assert.strictEqual(await ev(() => scenes764.card()), null);
  for (const l of ['', 'trailhead', 'boxing']) for (const w of [320, 412]) { await page.setViewportSize({ width: w, height: 760 }); await ev((l) => { looks738.pick(l); looks738.open(); }, l); await wait(150); assert(await ev(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.sc-pan').scrollWidth <= document.querySelector('.sc-pan').clientWidth + 30), l + w); }
});
