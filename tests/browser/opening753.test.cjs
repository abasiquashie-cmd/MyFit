// 7.53.0 Opening the app shows one page (logo, name, version) and then the real screen, never the older pages the layers draw as
// they load; it goes by itself when a file is missing; a due check-in is on the first screen; typing in setup isn't interrupted.
const { run } = require('./helpers.cjs');

run('opening753', async (t) => {
  const { page, assert } = t; page.setDefaultTimeout(9000); const ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await page.setViewportSize({ width: 412, height: 780 });
  // everything that is on the screen without the opening page over it, frame by frame
  await page.addInitScript(() => {
    window.__seen = []; let was = '';
    const f = () => {
      const o = document.getElementById('opening'), app = document.getElementById('app');
      const now = !document.body || !app ? '' : o && !o.classList.contains('out') ? 'opening: ' + o.innerText.replace(/\s+/g, ' ').trim() : 'app: ' + app.innerText.replace(/\s+/g, ' ').slice(0, 1500);
      if (now && now !== was) { was = now; window.__seen.push(now); } requestAnimationFrame(f);
    }; requestAnimationFrame(f);
  });
  const opened = async () => { await page.waitForFunction(() => typeof render === 'function' && !document.documentElement.classList.contains('opening') && !document.getElementById('opening')); await wait(300); return ev(() => window.__seen); };
  const version = (await t.open(), await ev(() => document.querySelector('header small').textContent.match(/[\d.]+$/)[0]));

  // someone new: the page, then Maya
  let seen = await opened(); assert(seen[0].startsWith('opening: ') && seen[0].endsWith(version), seen[0]); assert(/Rep Your World/i.test(seen[0]) && /personal fitness studio/.test(seen[0]));
  assert(!seen.filter((x) => x.startsWith('app')).some((x) => /How do you want to use|Stop orientation/.test(x)), 'no old setup page');

  // a day in use: the first Today shown is the one that stays
  await t.at('2026-12-29T17:05:00'); await t.user({ coach: 16 });
  await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; checkins514().done = { morning: true }; save(); openCheckin514 = null; tab = 'Home'; render(); });
  const goal = await ev(() => waterGoal().toLocaleString('en-US'));
  await page.reload(); seen = await opened(); await wait(3200); const all = await ev(() => window.__seen), app = all.filter((x) => x.startsWith('app'));
  assert.strictEqual(app.length, 1, 'one Today, not several: ' + JSON.stringify(all.map((x) => x.slice(0, 160))));
  assert(/Next: /.test(app[0]) && app[0].includes('of ' + goal + ' ml water'), app[0]);
  assert(!/Your daily performance|How do you want to use/.test(app[0]));
  // the check-in is there from the start, once, instead of pushing the page down three seconds later
  assert(/CHECK-IN/i.test(app[0]) && await ev(() => !!openCheckin514 && checkins514().done[openCheckin514.key] === true), 'the check-in is on the first screen');
  await page.locator('#app .nd714 button', { hasText: 'Dismiss' }).click(); await ev(() => runCheckins514()); assert.strictEqual(await ev(() => openCheckin514), null, 'and it does not come back');

  // the colours of the look, and readable in every look; it fits a small phone
  await page.setViewportSize({ width: 320, height: 568 });
  const low = await ev(async () => {
    const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const html = await (await fetch('index.html')).text(), o = new DOMParser().parseFromString(html, 'text/html').getElementById('opening'); o.querySelector('p').textContent = 'Still opening. Your connection may be slow.'; o.querySelector('small').textContent = '7.53.0'; document.body.prepend(document.adoptNode(o)); document.documentElement.classList.add('opening');
    const bad = []; for (const k of skins738.list) { skins738.apply(k.id); const bg = getComputedStyle(o).backgroundColor; for (const q of ['b', 'b i', 'p', 'small']) { const r = ratio(getComputedStyle(o.querySelector(q)).color, bg); if (r < (q[0] === 'b' ? 3 : 4.5)) bad.push([k.id, q, +r.toFixed(2)]); } }
    if (o.scrollWidth > innerWidth || o.scrollHeight > innerHeight) bad.push('does not fit'); skins738.apply(''); document.documentElement.classList.remove('opening'); o.remove(); return bad;
  });
  assert.deepStrictEqual(low, []);
  await page.setViewportSize({ width: 412, height: 780 });

  // it can't stay up: with every timer and frame of the page stopped, it is gone 4 seconds after the last file; and a tap ends it
  await page.addInitScript(() => { if (sessionStorage.stop) document.addEventListener('DOMContentLoaded', () => { window.requestAnimationFrame = () => 0; window.setTimeout = () => 0; }, true); });
  await ev(() => { sessionStorage.stop = 1; }); await page.reload(); assert.strictEqual(await ev(() => getComputedStyle(document.getElementById('opening')).visibility), 'visible');
  await page.waitForFunction(() => getComputedStyle(document.getElementById('opening')).visibility === 'hidden', null, { polling: 200, timeout: 7000 });
  await page.reload(); await page.mouse.click(200, 300); assert.strictEqual(await ev(() => document.documentElement.classList.contains('opening')), false, 'a tap ends it'); await ev(() => { delete sessionStorage.stop; });
  await page.reload(); await opened();

  // a file that can't be loaded: the message is on the screen, not under the opening page
  await page.route(/\/features\.js/, (r) => r.abort()); const had = t.errors.length;
  await page.reload(); await page.waitForFunction(() => !document.getElementById('opening')); assert(await page.locator('#mfUpd').isVisible(), 'says that files are missing'); t.errors.splice(had);
  await page.unroute(/\/features\.js/);
  // a file that hangs: it says so, and the app still opens when the file comes
  let free; await page.route(/\/realistic747\.js/, async (r) => { await new Promise((k) => { free = k; }); await r.continue(); });
  await page.reload({ waitUntil: 'commit' }); await page.waitForFunction(() => /Still opening/.test((document.getElementById('opening') || {}).innerText || ''), null, { timeout: 12000 }); assert(await ev(() => document.elementFromPoint(200, 300).closest('#opening') !== null)); free();
  seen = await opened(); assert(seen.slice(0, 2).every((x) => x.startsWith('opening')) && !seen.some((x) => /Your daily performance/.test(x)));

  await page.unroute(/\/realistic747\.js/);

  // in the middle of setup: the check-in that runs three seconds after opening leaves the page, and the keyboard, alone
  await t.reset(); await t.open(); await ev(() => { document.querySelector('.arrival')?.remove(); const s = setup596(); Object.assign(s.draft, { name: 'Tess', weight: '185', height: '165', age: '35', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, otherTargets: [], openTarget: 'cut' }); s.step = 2; save(); render(); });
  await page.reload(); await opened(); const f = page.locator('input[onchange*="0,\'target\'"]'); await f.click(); await page.keyboard.type('14'); await wait(3400); await page.keyboard.type('5');
  assert.deepStrictEqual(await ev(() => [document.activeElement.tagName, document.activeElement.value, openCheckin514]), ['INPUT', '145', null], 'still typing in the same box');
});
