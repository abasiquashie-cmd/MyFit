// 7.65.1 An update keeps the photos already on the phone. A real service worker, two updates, and a count of what is asked from the internet.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert');
const ROOT = path.join(__dirname, '..', '..'), SW = process.env.SW || path.join(ROOT, 'sw.js'), FROM = process.env.SW_FROM || SW; // SW_FROM: the version people update from
let pw; try { pw = require('playwright'); } catch (e) { console.log('keepphotos: skipped (Playwright is not installed)'); process.exit(0); }
(async () => {
  let release = 1, asked = [];
  const pics = fs.readdirSync(path.join(ROOT, 'img')).filter((f) => /\.[0-9a-f]{10}\.webp$/.test(f)).slice(0, 12).map((f) => 'img/' + f); assert.strictEqual(pics.length, 12);
  const server = http.createServer((q, r) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); asked.push(p.slice(1));
    const send = (b, t) => { r.writeHead(200, { 'Content-Type': t, 'Cache-Control': 'no-store' }); r.end(b); };
    if (p === '/' || p === '/index.html') return send('<!doctype html><title>v' + release + '</title>', 'text/html');
    if (p === '/sw.js') return send(fs.readFileSync(release === 1 ? FROM : SW, 'utf8').replace(/const CACHE = '[^']+'/, "const CACHE = 'myfit-test-" + release + "'"), 'text/javascript');
    const f = path.join(ROOT, path.normalize(p)); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    send(fs.readFileSync(f), /webp$/.test(f) ? 'image/webp' : /css$/.test(f) ? 'text/css' : 'text/javascript');
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await pw.chromium.launch();
  try {
    const page = await (await browser.newContext()).newPage(); await page.goto(url);
    const ready = () => page.evaluate((n) => new Promise((ok, no) => { const end = setTimeout(() => no(new Error('no update')), 30000), look = async () => { const k = await caches.keys(), s = await navigator.serviceWorker.getRegistration(); if (navigator.serviceWorker.controller && s && !s.installing && !s.waiting && s.active.state === 'activated' && k.filter((x) => x.startsWith('myfit-')).join() === 'myfit-test-' + n) { clearTimeout(end); ok(k); } else setTimeout(look, 60); }; look(); }), release);
    await page.evaluate(() => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })); await ready();
    const show = async (list) => { asked = []; const ok = await page.evaluate((l) => Promise.all(l.map(async (u) => (await (await fetch(u)).blob()).size)), list); assert(ok.every((n) => n > 500)); return asked.filter((a) => a.startsWith('img/')).length; };
    assert.strictEqual(await show(pics), 12, 'the first time, from the internet'); assert.strictEqual(await show(pics), 0, 'then from the phone');
    for (release = 2; release < 4; release++) {
      await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); }); const keys = await ready();
      assert.strictEqual(await show(pics), 0, 'update ' + release + ': the photos stay on the phone'); assert(keys.includes('ryw-photos'));
      const where = await page.evaluate(async (pics) => { const p = (await (await caches.open('ryw-photos')).keys()).map((r) => new URL(r.url).pathname); const v = (await (await caches.open((await caches.keys()).find((k) => k.startsWith('myfit-')))).keys()).map((r) => r.url); return [p.length, p.every((x) => /^\/img\//.test(x)), v.some((x) => pics.some((q) => x.endsWith(q))), v.length]; }, pics);
      assert.deepStrictEqual(where.slice(0, 3), [12, true, false], 'photos in one place, once: ' + where); assert(where[3] > 50, 'the app itself is saved with its version');
    }
    release = 3; await page.context().setOffline(true); assert.strictEqual(await show(pics), 0, 'also without internet'); await page.context().setOffline(false);
    // not without end: the oldest go first
    await page.evaluate(async () => { const c = await caches.open('ryw-photos'); for (let i = 0; i < 620; i += 20) await Promise.all(Array.from({ length: 20 }, (_, j) => c.put('img/x' + (i + j) + '.webp', new Response('x')))); });
    release = 4; await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); }); await ready();
    const left = await page.evaluate(async () => (await (await caches.open('ryw-photos')).keys()).map((r) => new URL(r.url).pathname)); assert.strictEqual(left.length, 500, 'kept: ' + left.length); assert(left.includes('/img/x619.webp') && !left.includes('/img/x0.webp'));
    console.log('keepphotos: ok');
  } finally { await browser.close(); server.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
