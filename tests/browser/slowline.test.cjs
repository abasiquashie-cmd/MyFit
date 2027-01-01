// 7.57.0 A slow connection: the app opens from the phone's own copy after half a second instead of waiting, still gets a new page when
// the connection is fine, and Check for updates always asks.
const assert = require('node:assert'); const { serve } = require('./helpers.cjs');
(async () => {
  let pw; try { pw = require('playwright'); } catch (e) { console.log('slowline: skipped (Playwright is not installed)'); return; }
  const { server, url } = await serve(), plain = server.listeners('request')[0]; let hold = 0, word = '', asked = 0, down = false;
  server.removeAllListeners('request');
  server.on('request', (q, r) => {
    const p = new URL(q.url, url).pathname; if (!/^\/(index\.html)?$/.test(p)) return plain(q, r);
    asked++; if (down) return q.socket.destroy();
    setTimeout(() => { const end = r.end.bind(r); r.end = (b) => end(b && word ? String(b).replace('</title>', word + '</title>') : b); plain(q, r); }, hold);
  });
  const browser = await pw.chromium.launch(), page = await (await browser.newContext({ ...pw.devices['Pixel 7'] })).newPage();
  try {
    const open = async (to = url) => { const a = Date.now(); await page.goto(to, { waitUntil: 'commit' }); await page.waitForFunction(() => document.title && document.getElementById('app')); return Date.now() - a; };
    await open(); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 });
    hold = 4000; word = ' new'; const before = asked, ms = await open();
    assert(ms < 3000, 'it did not wait for the slow answer: ' + ms + ' ms'); assert(!/ new/.test(await page.title()), 'the copy on the phone'); assert(asked > before, 'and it asked');
    await page.waitForTimeout(4500); hold = 4000; await open(); assert(/ new/.test(await page.title()), 'the answer is there the next time');
    await page.waitForTimeout(4200); hold = 1500; word = ' newer'; assert((await open(url + '?v=1')) > 1400, 'Check for updates waits'); assert(/ newer/.test(await page.title()));
    hold = 0; word = ' newest'; await open(); assert(/ newest/.test(await page.title()), 'a quick connection gets the new page at once');
    down = true; await open(); assert(/ newest/.test(await page.title()), 'no connection: the copy on the phone');
    console.log('slowline: ok');
  } finally { await browser.close(); server.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
