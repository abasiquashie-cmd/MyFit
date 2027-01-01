// Shared helpers for MyFit browser tests: a small static server for the repo, a phone-sized
// Chromium page with the clock pinned, and a test user made by running the app's own setup.
// Needs Playwright (`npm i -D playwright && npx playwright install chromium`). Without it the
// browser tests print "skipped" and pass, so the plain node tests still run anywhere.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert');

const ROOT = path.join(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };

function playwright() {
  try { return require('playwright'); } catch (e) { return null; }
}

function serve() {
  return new Promise((ok) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
      if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
      fs.readFile(file, (err, buf) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
        res.end(buf);
      });
    });
    server.listen(0, '127.0.0.1', () => ok({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

/* Run one browser test file: run(async (t) => { ... }). t has page, url, errors, at(), user(), go(), tab(). */
async function run(name, body) {
  const pw = playwright();
  if (!pw) { console.log(`${name}: skipped (Playwright is not installed)`); return; }
  const { server, url } = await serve();
  const browser = await pw.chromium.launch();
  const context = await browser.newContext({ ...pw.devices['iPhone 13'], serviceWorkers: 'block' });
  // Terms already accepted, and no network beyond this server (food search is answered by fixtures).
  await context.addInitScript(() => { try { localStorage.getItem('myfit-legal-v1') || localStorage.setItem('myfit-legal-v1', JSON.stringify({ v: 3, date: '2027-01-01' })); } catch (e) { } });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const alerts = [];
  page.on('dialog', (d) => { alerts.push(d.message()); d.type() === 'confirm' ? d.accept() : d.dismiss(); });
  const t = {
    page, url, errors, alerts, assert,
    /* Pin the clock. Local time, e.g. '2026-12-17T10:00:00'. */
    async at(iso) {
      // Let the page draw first. Pinning the clock drops a frame that is still waiting (about 1 in 12), and the app then never finishes the page.
      await page.evaluate(() => new Promise((ok) => { setTimeout(ok, 500); requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))); })).catch(() => {});
      await page.clock.setFixedTime(new Date(iso));
    },
    async open() { await page.goto(url); await page.waitForFunction(() => typeof render === 'function' && typeof setup596 === 'function'); await page.waitForTimeout(400); },
    /* A finished setup for a 32-year-old, 5′10″, 185 lb, 5 days a week at 5 PM, up 7:00, bed 10:00 PM. */
    /* Wipe saved data for a fresh profile. The old page is stopped from saving first: otherwise it can
       write its state back as it closes and the next profile starts with the last one's settings. */
    async reset() {
      await page.evaluate(() => { try { Storage.prototype.setItem = function () { }; window.save = function () { }; } catch (e) { } localStorage.clear(); });
    },
    async user(extra = {}) {
      await t.open();
      await page.evaluate((extra) => {
        const s = setup596();
        Object.assign(s.draft, { coach: 16, goal: 'bulk', name: 'Test User', age: '32', height: '178', weight: '185', sex: 'female', activity: '1.5', days: 5, time: '17:00', duration: 60, equipment: 'gym', budget: '', diet: '', limitations: '', goal518: { dir: 'bulk', weeks: 16 }, wake5924: '07:00', bed5924: '22:00' }, extra);
        setupFinish596();
        // The welcome tour starts after setup; tests skip it.
        try { if (secretaryTour) stopSecretaryTour(); } catch (e) { }
      }, extra);
      assert(await page.evaluate(() => setup596().completed), 'setup finished');
      await t.open(); // reload: everything below runs on saved data
    },
    /* Open a main tab and wait for it to draw. */
    async tab(name) { await page.evaluate((n) => { try { document.getElementById('mt-root')?.remove(); } catch (e) { } tab = n; edit597 = false; render(); }, name); await page.waitForTimeout(250); },
    /* Past the safety note and the warm-up window when a live workout starts, whenever they come: fixed waits were too short on a
       busy computer. Counted with the page's own timers, so a slow page gets more time. */
    async pastWarm(steps) { // the warm-up sets come first since 7.54.0; most tests are about the real sets, so they stay folded unless asked for
      if (!steps) await page.evaluate(() => { S.warm754 = { off: 1 }; save(); if (document.getElementById('entryPanel')) liveQuick725.paint(); });
      await page.evaluate(() => new Promise((ok) => {
        const seen = (e) => e && e.getClientRects().length; let quiet = 0, went = false;
        const step = () => {
          const skip = [...document.querySelectorAll('#sheet517 button')].find((b) => seen(b) && /Skip warm-up/.test(b.textContent)), go = document.querySelector('#sheet517 .go');
          if (skip) { skip.click(); return setTimeout(ok, 300); }
          if (!went && seen(go)) { went = true; quiet = 0; go.click(); } else if (++quiet > 30) return ok();
          setTimeout(step, 50);
        };
        step();
      }));
    },
    text() { return page.evaluate(() => document.body.innerText); },
    noErrors() { assert.deepStrictEqual(errors, [], 'no page errors'); }
  };
  try {
    await body(t);
    t.noErrors();
    // 7.37.1 whatever the test did, the app must accept its own saved data next time it opens. (2 training days did not pass
    // this check once, and people saw an empty profile.) Set t.broken when a test saves bad data on purpose.
    const bad = await page.evaluate(() => {
      try {
        if (storageBlocked) return '';
        const kept = JSON.parse(JSON.stringify(S)); if (validState(kept)) return '';
        const fresh = freshUserState(), out = [], cut = (x) => (JSON.stringify(x) || '').slice(0, 300);
        Object.keys(kept).forEach((k) => { if (k !== 'profile' && !validState({ ...fresh, [k]: kept[k] })) out.push(k + ' ' + cut(kept[k])); });
        Object.keys(kept.profile).forEach((k) => { if (!validState({ ...fresh, profile: { ...fresh.profile, [k]: kept.profile[k] } })) out.push('profile.' + k + ' ' + cut(kept.profile[k])); });
        return out.join(' | ') || 'unknown part';
      } catch (e) { return ''; }
    }).catch(() => '');
    if (!t.broken) assert(!bad, 'the saved data would not open again: ' + bad);
    console.log(`${name}: ok`);
  } catch (e) {
    try { await page.screenshot({ path: path.join(__dirname, `failed-${name}.png`) }); } catch (x) { }
    throw e;
  } finally {
    await browser.close();
    server.close();
  }
}

module.exports = { run, serve, ROOT };
