// 7.38.0 Looks with their own photo, lettering and progress meter: the drawing changes, the buttons don't, and any day fits.
const { run } = require('./helpers.cjs');
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '../..');

run('themes', async (t) => {
  const { page, assert } = t; const ev = (f, a) => page.evaluate(f, a);
  await t.at('2026-12-21T09:00:00'); await t.user({ coach: 16 }); await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; save(); });
  const ids = await ev(() => skins738.list.filter((p) => p.pic).map((p) => p.id)); assert(ids.length >= 33 && ids.includes('boxing') && ids.includes('trap') && ids.includes('soccer') && ids.includes('steel'));
  assert.strictEqual(await page.locator('.th-rings').count(), 0, 'the Original keeps its rings');

  // every look is complete: a meter, a photo, a small photo, colours, a group; and a file's name changes when the file does, or phones would keep the old one
  const css = fs.readFileSync(path.join(root, 'themes.css'), 'utf8'), small = await ev((ids) => ids.map((id) => themes738.photo(id)), ids);
  ids.forEach((id, i) => { assert(new RegExp('\\[data-look="' + id + '"\\] \\{ --th-pic:url\\("img/look-' + id + '\\.').test(css), id + ' photo'); assert(small[i].startsWith('img/look-' + id + '-s.'), id + ' small photo'); });
  const files = [...new Set([...css.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]).concat(small))]; assert(files.length > 60);
  for (const f of files) assert.strictEqual(crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 10), f.match(/\.([0-9a-f]{10})\./)[1], f);
  assert.deepStrictEqual(fs.readdirSync(path.join(root, 'img')).filter((f) => /^look-/.test(f) && !files.includes('img/' + f)), [], 'no photo left over');
  assert(await ev((ids) => ids.every((id) => themes738.has(id) && skins738.find(id).group), ids));

  // the same buttons with the same actions, whichever look is on: everything on a training day, and the meter's own on cardio and rest days
  const list = (box) => ev((box) => [...document.querySelectorAll(box + ' button, ' + box + ' summary')].map((b) => b.getAttribute('onclick') || b.textContent.trim()).sort(), box);
  for (const [day, say, box] of [['2026-12-21', /^Sets today: 0 of \d+$/, '#app .rd-home'], ['2026-12-23', /^Cardio today$/, '#app .rd-rings'], ['2026-12-27', /^Rest day$/, '#app .rd-rings']]) {
    const wait = box === '#app .rd-home' ? 480 : 0; // the More list fills a moment after the tab opens
    await t.at(day + 'T09:00:00'); await ev(() => looks738.pick('')); await t.tab('Home'); await page.waitForTimeout(500); const plain = await list(box); assert(plain.length >= 3);
    for (const id of ids) {
      await ev((id) => { looks738.pick(id); render(); }, id); if (wait) await page.waitForTimeout(wait);
      assert.deepStrictEqual(await list(box), plain, id + ' ' + day);
      assert(say.test(await ev(() => document.querySelector('.th-sets').getAttribute('aria-label'))), id + ' ' + day);
    }
  }

  // the meter: real numbers, and nothing sticks out, on a small phone too
  await t.at('2026-12-21T09:00:00');
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 700 });
    for (const id of ids) {
      const all = await ev((id) => {
        looks738.pick(id); tab = 'Home'; render(); const out = [];
        for (const [kind, done, plan] of [['sets', 0, 1], ['sets', 3, 7], ['sets', 9, 12], ['sets', 17, 17], ['sets', 9, 7], ['sets', 12, 30], ['sets', 40, 40], ['cardio', 0, 0], ['rest', 0, 0]]) {
          document.querySelector('.th-rings').outerHTML = themes738.progress({ kind, done, plan, left: -120, goal: 2700, eaten: 2820, water: 1250, waterGoal: 2000 });
          const el = document.querySelector('.th-sets'), box = el.getBoundingClientRect(), dots = [...el.querySelectorAll('.th-dots i')], marks = [...el.querySelectorAll('.th-dots i, .th-over i, .th-bars i, .th-row, .th-r, text, circle, b, small')];
          const inside = (d) => { const q = d.getBoundingClientRect(); return q.left >= box.left - 1 && q.right <= box.right + 1 && q.top >= box.top - 1 && q.bottom <= box.bottom + 1; };
          out.push({ kind, done, plan, on: dots.filter((d) => d.classList.contains('on')).length, dots: dots.length, tiny: dots.filter((d) => d.getBoundingClientRect().width < 12).length, outside: marks.filter((d) => !inside(d)).length,
            text: document.querySelector('.th-rings').textContent, led: [...el.querySelectorAll('.th-led')].map((l) => l.dataset.n).join('/'), wide: document.documentElement.scrollWidth - innerWidth, bad: /NaN|undefined/.test(el.innerHTML) });
        }
        return out;
      }, id);
      for (const r of all) {
        const at = `${id} at ${width}: ${JSON.stringify(r)}`;
        assert(/120 kcal/.test(r.text) && /over/.test(r.text) && r.text.includes('1,250 ml') && !r.bad, at);
        assert(r.tiny === 0 && r.outside === 0 && r.wide <= 0, at);
        if (r.kind !== 'sets') { assert(/Cardio|Rest day|24h/.test(r.text), at); continue; }
        assert(r.text.includes(`${r.done}/${r.plan}`) || r.text.includes(`${r.done} of ${r.plan} set`) || r.led === `${r.done}/${r.plan}`, at);
        if (r.dots) assert(r.on === r.done && r.dots === Math.max(r.done, r.plan), at);
      }
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });

  // the numbers are live: water goes up, and a tap on the sets opens Workout. Slow Sunday lists them, the others have boxes
  for (const id of ['boxing', 'sunday']) {
    await ev((id) => looks738.pick(id), id); await t.tab('Home'); const was = await ev(() => waterToday());
    await page.locator('.rd-ring[data-ring="water"]').click(); await page.waitForTimeout(200); assert((await page.locator('.rd-ring[data-ring="water"]').innerText()).includes(was + 250 + ' ml'), id);
    await page.locator('.th-sets').click(); await page.waitForTimeout(200); assert.strictEqual(await ev(() => tab), 'Workout');
  }

  // photos and lettering are only fetched by people who picked that look
  const got = []; page.on('request', (r) => { if (/look-|fonts\//.test(r.url())) got.push(r.url().split('/').pop()); });
  await ev(() => looks738.pick('')); await t.tab('Home'); await t.open(); await page.waitForTimeout(400); assert.deepStrictEqual(got.filter((u) => !/barlow/.test(u)), [], 'nothing extra for the Original');
  await ev(() => looks738.pick('trailhead')); await t.tab('Home'); await page.waitForTimeout(400); assert(got.filter((u) => /look-/.test(u)).every((u) => /^look-trailhead\./.test(u)) && got.some((u) => /look-trailhead/.test(u)), got.join());
  assert(/\(js\|css\|woff2\)/.test(fs.readFileSync(path.join(root, 'sw.js'), 'utf8')), 'and kept for offline use');
  t.noErrors && t.noErrors();
});
