// MyFit service worker. Built for low data use:
// - app code, styles and images have unique names, so each is downloaded once and reused
//   until it actually changes (even across app updates);
// - the small index.html is checked on each open, and only re-downloaded if it changed.
const CACHE = 'myfit-fresh-v5-visual-08';
const SCOPE = self.registration.scope;
const INDEX = new URL('./index.html', SCOPE).href;
const ASSETS = ["img/recipe-enfrijoladas.ff1071e5c5.webp", "img/recipe-jamaican-peanut-porridge.184780dfce.webp", "img/recipe-ciambellone.8c235c5c62.webp", "img/recipe-cilbir.a4d2197f44.webp", "img/recipe-dan-bing.e97d022b57.webp", "img/recipe-rava-upma.ab182781d8.webp", "img/recipe-pain-dore.793f762567.webp", "img/recipe-salmon-ochazuke.1023435b44.webp", "img/recipe-ji-dan-bing.2b12c98bc8.webp", "img/recipe-ganjang-gyeranbap.fd01c32e84.webp", "img/recipe-dakjuk.33baa1e6d6.webp", "img/recipe-khao-tom-goong.fab80766b2.webp", "img/meal-banana-rice-bowl.55d6db23cf.webp", "img/meal-pita-pizza.cf1ef6a780.webp", "img/meal-banana-toast.060b7a915f.webp", "img/meal-oatmeal.1c1a01a11e.webp", "img/meal-chicken.4867b3de16.webp", "img/meal-fish.d8f6dde51c.webp", "img/meal-beef.c069d18063.webp", "img/meal-vegetable-bowl.0a839d55ff.webp", "img/meal-salad.fd5299bcba.webp", "img/meal-pasta.d409b14b5b.webp", "img/meal-soup.8360527e29.webp", "img/meal-snack.d258288730.webp", "img/grocery-banner.6e4bb67c77.webp", "img/meal-ideas.4a4a4df8b8.webp", "img/progress-banner.d1d31b2087.webp", "img/recipe-huevos.7fa723a677.webp", "img/recipe-lentils.f4c52599f6.webp", "img/recipe-quinoa.a0af590621.webp", "img/recipe-tacos.1bf4fc3aa4.webp", "img/training-banner.76398bfc7b.webp", "visuals.e58bc2b126.css", "visuals.6a179dd96d.js", "img/workout-banner.bae51ff36e.webp", "features.ae6f222f8a.js", "app.33d8053d67.css", "app.a9ae328e5b.js", "img/dc2aa03353.webp", "img/76abebe5aa.webp", "img/76dc96e2e7.webp", "img/7df6bc94e5.webp", "img/8b64b1b7d4.webp", "img/af0fcfa81b.webp", "img/7586ae3171.webp", "img/741c7a419d.webp", "img/4b4ea167cd.webp", "img/c51f125da2.webp", "img/cbef66312b.webp"].map(p => new URL(p, SCOPE).href);
const VOICES = new URL('./voices.js', SCOPE).href;
const EXTRAS = ['./manifest.webmanifest','./icon-192.png','./icon-512.png','./foods-world.1.json'].map(p => new URL(p, SCOPE).href);
// The photo/label text scanner library: kept after first use.
const RUNTIME_HOSTS = ['cdn.jsdelivr.net','tessdata.projectnaptha.com'];

async function reuseOrFetch(cache, url, required) {
  const old = await caches.match(url);            // already downloaded by an earlier version?
  if (old) return cache.put(url, old);
  const r = await fetch(url, {cache: 'no-cache'});
  if (r.ok) return cache.put(url, r);
  if (required) throw new Error('MyFit update unavailable: ' + url);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const index = await fetch(INDEX, {cache: 'no-cache'});
    if (!index.ok) throw new Error('MyFit update unavailable');
    await cache.put(INDEX, index);
    await Promise.all(ASSETS.map(url => reuseOrFetch(cache, url, true)));
    await Promise.allSettled(EXTRAS.map(url => reuseOrFetch(cache, url, false)));
    try { const v = await fetch(VOICES, {cache: 'no-cache'}); if (v.ok) await cache.put(VOICES, v); } catch (_) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(k => k.startsWith('myfit-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (RUNTIME_HOSTS.includes(url.hostname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      const response = await fetch(req);
      if (response.ok || response.type === 'opaque') { try { await cache.put(req, response.clone()); } catch (_) {} }
      return response;
    })());
    return;
  }
  if (!req.url.startsWith(SCOPE)) return;
  if (url.pathname.startsWith(new URL('pro/', SCOPE).pathname)) return; // trainer app lives in /pro/: let the network serve it
  const clean = url.origin + url.pathname;
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(INDEX, {cache: 'no-cache'});
        if (response.ok) { try { await cache.put(INDEX, response.clone()); } catch (_) {} }
        return response;
      } catch (_) {
        return (await cache.match(INDEX)) || new Response('MyFit is offline. Reconnect and try again.', {status: 503, headers: {'Content-Type': 'text/plain'}});
      }
    })());
    return;
  }
  // voices.js is edited by hand on GitHub: check for changes, keep a copy for offline.
  if (clean === VOICES) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(VOICES, {cache: 'no-cache'});
        if (response.ok) { try { await cache.put(VOICES, response.clone()); } catch (_) {} }
        return response;
      } catch (_) {
        return (await caches.match(VOICES)) || new Response('window.MYFIT_VOICES=window.MYFIT_VOICES||{};', {headers: {'Content-Type': 'text/javascript'}});
      }
    })());
    return;
  }
  // Files with a content code in their name never change, so any version can keep them.
  const hashed = /\.[0-9a-f]{10}\.(js|css)$|\/img\/[0-9a-f]{10}\.(webp|png|jpeg)$/.test(url.pathname);
  if (ASSETS.includes(clean) || EXTRAS.includes(clean) || hashed) {
    event.respondWith((async () => {
      const hit = await caches.match(clean);
      if (hit) return hit;
      const response = await fetch(req);
      if (response.ok) { try { await (await caches.open(CACHE)).put(clean, response.clone()); } catch (_) {} }
      return response;
    })());
  }
});

// ---- Coach reminders (push). The server only wakes the phone; the message is written here from what the app saved. ----
const REM = {
  meal: [
    'No meal logged yet. If you ate, log it. If not, why not?', 'No meal logged. Report. Did you eat?', 'Haven’t seen a meal today. What’s the plan?',
    'No meals logged so far. Let’s fix that.', 'I don’t see a meal yet. How’s your day?', 'Hey! I don’t see a meal yet. Fuel up!', 'No meal yet today. Take a moment and eat well.'],
  workout: [
    'Training window is closing. What’s the holdup?', 'Session not recorded. State the barrier.', 'Haven’t seen your session. What’s the plan?',
    'No training recorded yet. Even the short version counts.', 'Today’s workout hasn’t happened yet. Ready?', 'I missed you at the workout! You can still do it!', 'Today’s practice is still waiting. Start gently.'],
  checkin: [
    'Evening check-in. Tell me how today went.', 'Evening report. How did today go?', 'Quick check-in: how did today go?',
    'Time for your daily check-in. It helps the numbers.', 'How was today? Two taps to check in.', 'How was your day? I’d love to hear!', 'Evening check-in. Breathe, then tell me how today felt.']
};
const DONE = {meal: 'Meal logged. Good.', workout: 'Workout done. Well earned.', checkin: 'Check-in done. Rest well.'};
function readState() {
  return new Promise(ok => {
    try {
      const r = indexedDB.open('myfit-push-v1', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('s');
      r.onsuccess = () => { const g = r.result.transaction('s').objectStore('s').get('state'); g.onsuccess = () => ok(g.result || null); g.onerror = () => ok(null); };
      r.onerror = () => ok(null);
    } catch (_) { ok(null); }
  });
}
function pickKind(st, now) {
  if (!st || !Array.isArray(st.sched)) return null;
  const local = new Date(now.getTime() + (st.tz || 0) * 60000 + now.getTimezoneOffset() * 60000 * 0);
  const m = local.getUTCHours() * 60 + local.getUTCMinutes();
  let best = null;
  for (const it of st.sched) {
    const [h, mm] = String(it.t).split(':').map(Number), d = Math.abs(m - (h * 60 + mm));
    if (d <= 45 && (!best || d < best.d)) best = {kind: it.kind, d};
  }
  return best && best.kind;
}
async function showReminder() {
  const st = await readState(), now = new Date();
  const kind = pickKind(st, now) || 'meal', style = Math.max(0, Math.min(6, st ? +st.style || 0 : 0));
  const fresh = st && st.date === new Date(now.getTime() + (st.tz || 0) * 60000).toISOString().slice(0, 10);
  let text = REM[kind][style];
  if (fresh) {
    if (kind === 'meal' && st.meals > 0) text = DONE.meal;
    else if (kind === 'workout' && st.worked) text = DONE.workout;
    else if (kind === 'workout' && st.rest) text = 'Recovery day. Walk, stretch and hydrate.';
    else if (kind === 'checkin' && st.checkin) text = DONE.checkin;
  }
  const name = st && st.name ? st.name : 'Your coach';
  await self.registration.showNotification(name, {body: text, icon: './icon-192.png', badge: './icon-192.png', tag: 'myfit-' + kind, data: {url: './?chat=' + kind}});
}
// ---- Trainer messages (MyFit Pro). The push is empty; we ask the Pro server how many unread messages there are. ----
function idbKV(k, v) {
  return new Promise(ok => {
    try {
      const r = indexedDB.open('myfit-push-v1', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('s');
      r.onsuccess = () => {
        const t = r.result.transaction('s', v === undefined ? 'readonly' : 'readwrite'), o = t.objectStore('s');
        if (v === undefined) { const g = o.get(k); g.onsuccess = () => ok(g.result || null); g.onerror = () => ok(null); }
        else { o.put(v, k); t.oncomplete = () => ok(true); t.onerror = () => ok(false); }
      };
      r.onerror = () => ok(null);
    } catch (_) { ok(null); }
  });
}
async function showTrainer() {
  const pro = await idbKV('pro');
  if (!pro || !pro.server || !pro.token) return false;
  let n = -1;
  try {
    const r = await fetch(pro.server + '/api/c/status', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({t: pro.token})});
    if (r.ok) n = (await r.json()).unread || 0;
    else if (r.status === 401) { await idbKV('pro', null); return false; }
  } catch (_) {}
  if (n === 0) { if (pro.seen) { pro.seen = 0; await idbKV('pro', pro); } return false; }
  if (n > 0 && pro.seen === n) return false;
  if (n < 0) { const st = await readState(); if (st && Array.isArray(st.sched) && st.sched.length) return false; }
  if (n > 0) { pro.seen = n; await idbKV('pro', pro); }
  await self.registration.showNotification(pro.trainer || 'Your trainer', {body: n > 1 ? n + ' new messages. Tap to read.' : 'New message. Tap to read.', icon: './icon-192.png', badge: './icon-192.png', tag: 'myfit-trainer', renotify: true, data: {url: './?trainer=1'}});
  return true;
}
self.addEventListener('push', event => event.waitUntil((async () => { if (!(await showTrainer())) await showReminder(); })()));
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || './', SCOPE).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const c of all) { if (c.url.startsWith(SCOPE) && 'focus' in c) { await c.focus(); try { c.navigate && await c.navigate(url); } catch (_) {} return; } }
    await self.clients.openWindow(url);
  })());
});
