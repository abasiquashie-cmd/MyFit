// 7.69.1 Boxing's big title fits on one line when it can, and no scroll bar shows under the scenes in App look.
const { run } = require('./helpers.cjs');
run('scenetidy', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await page.setViewportSize({ width: 412, height: 830 }); await t.at('2027-01-05T08:00:00'); await t.user({ coach: 16 }); await ev(() => looks738.pick('boxing')); await t.tab('Home'); await ev(() => document.fonts.load('58px "RYW Poster"')); await wait(300);
  const title = (x) => ev(async (x) => { const h = document.querySelector('.wn-big h1'); h.textContent = x; dispatchEvent(new Event('resize')); await new Promise((ok) => setTimeout(ok, 120)); const s = getComputedStyle(h); return [Math.round(h.getBoundingClientRect().height / parseFloat(s.lineHeight)), parseFloat(s.fontSize)]; }, x);
  for (const w of [360, 393, 412]) {
    await page.setViewportSize({ width: w, height: 830 }); await wait(150); const short = await title('Next: lunch'), walk = await title('Next: Recovery walk'), long = await title('Next: Chest, shoulders & triceps');
    assert.deepStrictEqual(short, [1, 58], 'a short title keeps its size ' + w); assert(walk[0] === 1 && walk[1] < 58, 'Recovery walk on one line ' + w + ': ' + walk); assert(long[0] <= 2 && long[1] < 58, 'a long one ' + w + ': ' + long); assert.deepStrictEqual(await title('Next: lunch'), [1, 58], 'and back again');
  }
  await ev(() => scenes764.open()); await wait(300); assert(await ev(() => { const r = document.querySelector('.sc-row'); r.scrollLeft = 120; return r.scrollWidth > r.clientWidth && r.scrollLeft > 50 && getComputedStyle(r).scrollbarWidth === 'none'; }), 'the row still scrolls, without a bar');
  assert.deepStrictEqual(t.errors, []);
});
