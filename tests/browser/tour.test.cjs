// 7.32.0 Maya's tour, tab by tab. Every line has to light up the real thing on the screen, and nothing done in the tour may be saved.
const { run } = require('./helpers.cjs');
const CASES = [
  { name: 'training day', at: '2026-12-21T11:30:00', user: { coach: 16 }, examples: ['spotter'] },
  { name: 'rest day, late, small phone', at: '2026-12-27T21:40:00', user: { coach: 3 }, vp: { width: 360, height: 640 }, examples: ['spotter', 'short', 'start', 'ate', 'swap'] }
];
run('tour', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(8000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const state = () => page.evaluate(() => mayaTour732.state());
  const saved = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => !k.startsWith('myfit.maya.') && !k.startsWith('myfit-tour')).sort()));
  const choose = (re) => page.locator('#mt-choice button', { hasText: re }).click();
  const lit = (key) => page.waitForFunction((k) => { const s = mayaTour732.state(), b = document.getElementById('mt-spot'); return s && s.key === k && !b.hidden && b.dataset.box && +b.dataset.box.split(',')[3] > 18; }, key);
  const look = () => page.evaluate(() => {
    const b = document.getElementById('mt-spot').getBoundingClientRect(), w = document.getElementById('mt-words'), sh = document.getElementById('sheet517'), bar = document.getElementById('mt-bar').getBoundingClientRect();
    return Object.assign(mayaTour732.state(), { cut: w.scrollHeight > w.clientHeight + 2, sheet: !!sh && !sh.hidden, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, top: b.top, bottom: b.bottom, bar: bar.top, barLow: bar.bottom });
  });

  for (const c of CASES) {
    if (c !== CASES[0]) await t.reset();
    await page.setViewportSize(c.vp || { width: 390, height: 844 });
    await t.at(c.at); await t.user(c.user);
    await page.evaluate(() => { render(); save(); });
    await page.waitForTimeout(400);
    await page.evaluate(() => save()); // drawing can leave a small note that isn't saved yet, like today's empty check-in list
    const before = await saved(), data = await page.evaluate(() => JSON.stringify(S));

    // Let me try it: tap every highlighted button
    await page.evaluate(() => mayaTour732.start());
    await choose(/Let me try it/);
    const lines = await page.evaluate(() => mayaTour732.chapters.flatMap((ch, i) => ch[2].map((l, j) => ({ key: l[0], c: i, t: j, tap: l[3].tap || '', popup: ['warm', 'level', 'alone', 'month', 'build', 'days'].includes(l[3].on) }))));
    assert(lines.length === 77, 'the script has 77 lines, found ' + lines.length);
    for (const l of lines) {
      await lit(l.key).catch(async () => { throw new Error(c.name + ': ' + l.key + ' never lit up. ' + JSON.stringify(await state())); });
      const s = await look(), at = c.name + ' · ' + (l.c + 1) + '.' + (l.t + 1) + ' ' + l.key;
      assert(s.chapter === l.c && s.tip === l.t, at + ' is in order');
      assert(s.real || c.examples.includes(l.key), at + ' points at the real thing');
      assert(!s.cut, at + ' shows all its words');
      assert(s.wide <= 1, at + ' fits the width of the phone, it is ' + s.wide + ' too wide');
      assert(!s.sheet || l.popup, at + ' has no pop-up left open from the line before');
      assert(s.top >= 0 && (s.bottom <= s.bar + 2 || s.top >= s.barLow - 2), at + ' is not under Maya’s card');
      if (l.tap) {
        assert(s.waiting, at + ' waits for a tap');
        assert(await page.locator('#mt-forward').textContent() === l.tap, at + ' says what to tap');
        await page.locator('#mt-spot').click({ position: { x: 8, y: 8 } });
        await page.waitForFunction(() => { const s = mayaTour732.state(); return s.after && !s.waiting; });
        await page.waitForTimeout(220);
        const a = await look();
        assert(a.real || c.examples.includes(l.key), at + ' shows what the tap did');
        assert(a.wide <= 1, at + ', after the tap, fits the width of the phone, it is ' + a.wide + ' too wide');
      }
      await page.locator('#mt-forward').click().catch(async (e) => { throw new Error(at + ' could not go on: ' + JSON.stringify(await page.evaluate(() => { const b = document.getElementById('mt-bar'); return { s: mayaTour732.state(), bar: b && !b.hidden && JSON.stringify(b.getBoundingClientRect()), choice: document.getElementById('mt-choice')?.hidden }; })) + ' ' + e.message.slice(0, 600)); });
    }
    await page.waitForFunction(() => !document.getElementById('mt-root'));
    assert(await page.evaluate(() => JSON.stringify(S)) === data, c.name + ': your data is the same after the tour');
    assert(await saved() === before, c.name + ': nothing from the tour was saved');
    assert(await page.evaluate(() => tab === 'Home' && !entryMode && !secretaryTour && !document.querySelector('main').inert && !document.getElementById('nav').inert), c.name + ': back on Today, ready to use');
    assert(await page.evaluate(() => { waterChange(250); return JSON.parse(localStorage.getItem('myfit-v1')) && JSON.stringify(S) !== ''; }), 'saving');
    assert(await saved() !== before, c.name + ': saving works again after the tour');
  }
});
