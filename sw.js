// MyFit service worker. Built for low data use:
// - app code, styles and images have unique names, so each is downloaded once and reused
//   until it actually changes (even across app updates);
// - the small index.html is checked on each open, and only re-downloaded if it changed.
const CACHE = 'myfit-fresh-v7-daylight-76700';
const SCOPE = self.registration.scope;
const INDEX = new URL('./index.html', SCOPE).href;
const ASSETS = ["skins.js?v=75600","reopen752.js?v=75410","looks.js?v=76400","scenes764.js?v=76700","scenes764.css?v=76700","looks.css?v=73800","themes.js?v=74710","themes.css?v=75800","redesign.js?v=76600","recipes750.js?v=75000","recipes750.css?v=75000","week751.js?v=75600", "foodfirst752.js?v=75200","week751.css?v=76610", "foodfirst752.css?v=75200","restday.js?v=75800","boxjump.js?v=73700","movemeasure.js?v=73700","leastfood.js?v=74810","redesign.css?v=76610","buttons.css?v=73800","fonts/barlow-condensed-700.woff2","steps.js?v=73800","fibre.js?v=5936","cooked.js?v=5936","lookup.js?v=5937","variety.js?v=75600","mealstyle.js?v=73800","swap.js?v=75100","coachlevel.js?v=73800","monthplan.js?v=73800","mealmonth.js?v=75410","health.js?v=74900","typedlimits.js?v=6860","care.js?v=74900","setuplite.js?v=75510","wording.js?v=6850","weekfit.js?v=75410","warmup.js?v=75400","liftplan.js?v=75400","checkin.js?v=76100","gymflow.js?v=75310","coachmoves.js?v=75410","coachmethod.js?v=74810","bodyfocus.js?v=75210","settings.js?v=76100","coachplan.js?v=74800","coachpick.js?v=75410", "lifter.js?v=7640", "growth.js?v=75410", "adapt.js?v=73500", "coachfood.js?v=75410", "foodhabits.js?v=75420", "foodlearn.js?v=75410", "foodtrend.js?v=74810","nudge.js?v=76400","foodlog.js?v=76310","foodlog.css?v=76310","groclist.js?v=74700","cnf.js?v=72000","foodmatch755.js?v=76320","bags.js?v=72100","changeover.js?v=75400","warmstep.js?v=75520","midswap.js?v=76200","livequick.js?v=76200","eaten.js?v=72700","shortday.js?v=75410","kitchen.js?v=75000","traindays.js?v=73500","allergy.js?v=75410","meetcoach.js?v=75520","trust.js?v=75100","setupfix.js?v=74101","quebec.js?v=74601","goals742.js?v=74200","fits.js?v=75200","groceries744.js?v=74800","progress745.js?v=75900","staying746.js?v=75800","realistic747.js?v=75200","firstscreen748.js?v=74800","todaycoach.js?v=76100","coachtongue.js?v=76100","coachknows.js?v=76500","coachchat.js?v=76100","instant756.js?v=76400","quicker754.js?v=75700","weeklimit.js?v=72100","proteinfit.js?v=75410","dayvariety748.js?v=74800","foodvalues.js?v=72000","groclist.css?v=73800","img/body-male-front.webp","img/body-male-back.webp","img/body-female-front.webp","img/body-female-back.webp","plant.js?v=5933","keto2.js?v=5933","diets.js?v=74601","portions.js?v=74800","myday.js?v=73500","music.css?v=73800","music.js?v=74900","polish.css?v=73800","polish.js?v=75600","design590.js?v=75600","design590.css?v=73800","authentic.js?v=5892","food.js?v=75410","basket.js?v=75410","prices.js?v=5850","moments.js?v=73700-voice93","cycle.js?v=75410","bread.js?v=75410","push-gate.js?v=5811","keto.js?v=5802","aichat.js?v=76100","fitfix2.js?v=73800","fitfix.js?v=74200", "recipe-ui.js?v=75000", "voicever.js?v=5760", "coach-finish.js?v=5803", "meal-preferences.js?v=75200", "orientation-targets.js?v=75210", "coach-previews.js?v=recorded2", "coach-audio.js?v=75510", "spotlight.css?v=75210", "spotlight.js?v=75520", "visuals.css?v=73800", "visuals.js?v=75600", "workout-ui.css?v=73800", "workout-ui.js?v=75600", "layout-ui.css?v=73800", "layout-ui.js?v=75600", "canada.js?v=75420", "snap.js?v=73800", "cal.js?v=74810", "goalmix.js?v=74810","protein.js?v=6860", "report.js?v=73800", "coachrules.js?v=75400", "coach-sync.js?v=73800", "cook.js?v=73800", "rings.js?v=73800", "limits.js?v=73800", "fresh.js?v=73800", "adrian.js?v=71300", "tour.js?v=75520", "blank.js?v=71300", "arrival.css?v=5803", "arrival.js?v=73800", "quiet.js?v=73800", "practice.js?v=73800", "img/f6c5a0fb2f.webp", "img/workout-banner.bae51ff36e.webp", "features.js?v=76200", "app.css?v=73800", "app.js?v=75600", "img/dc2aa03353.webp", "img/76abebe5aa.webp", "img/76dc96e2e7.webp", "img/7df6bc94e5.webp", "img/8b64b1b7d4.webp", "img/af0fcfa81b.webp", "img/7586ae3171.webp", "img/741c7a419d.webp", "img/4b4ea167cd.webp", "img/c51f125da2.webp", "img/cbef66312b.webp"].map(p => new URL(p, SCOPE).href);
const VOICES = new URL('./voices.js', SCOPE).href;
const TOUR_AUDIO = [
  '09-dashboard', '10-food', '11-planner', 'workout', '19-understanding-coach',
  '20-daily-coaching', '13-progress', '14-profile-help'
].map(name => './voice/Maya-Secretary/tour-' + name + '.mp3');
const PREVIEWS = [
  'marcus', 'rosa', 'mason', 'adrian', 'simone', 'priya', 'carlos', 'jasmine', 'leah', 'kenji'
].map(name => './voice/previews/' + name + '.mp3');
const CLIPS = [...Array.from({length:7},(_,i)=>'./voice/tour4/'+i+'.mp3'), ...PREVIEWS, ...TOUR_AUDIO].map(p => new URL(p, SCOPE).href);
// Voice clips are NOT downloaded at install (saves mobile data); each is kept the first time it plays.
const EXTRAS = ['./manifest.webmanifest','./icon-ryw-192.png','./icon-ryw-512.png','./brand-mark.webp','./foods-world.2.json','./foods-dishes.1.json','./foods-ours.1.json','./cnf.1.json'].map(p => new URL(p, SCOPE).href);
// The photo/label text scanner library: kept after first use.
const RUNTIME_HOSTS = ['cdn.jsdelivr.net','tessdata.projectnaptha.com'];

async function reuseOrFetch(cache, url, required) {
  const old = await caches.match(url);            // already downloaded by an earlier version?
  if (old) return cache.put(url, old);
  const r = await fetch(url, {cache: 'no-cache'});
  if (r.ok) return cache.put(url, r);
  if (required) throw new Error('Rep Your World update unavailable: ' + url);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const index = await fetch(INDEX, {cache: 'no-cache'});
    if (!index.ok) throw new Error('Rep Your World update unavailable');
    await cache.put(INDEX, index);
    await Promise.all(ASSETS.map(url => reuseOrFetch(cache, url, true)));
    await Promise.allSettled(EXTRAS.map(url => reuseOrFetch(cache, url, false)));
    try { const v = await fetch(VOICES, {cache: 'no-cache'}); if (v.ok) await cache.put(VOICES, v); } catch (_) {}
    await self.skipWaiting();
  })());
});

// 7.65.1 Photos live apart from the versions, so an update doesn't throw them away. Their names carry a content code, so a saved one is never out of date.
const PHOTOS = 'ryw-photos', PHOTOS_MAX = 500;
const isPhoto = path => /\/img\/([\w-]+\.)?[0-9a-f]{10}\.(webp|png|jpe?g)$/.test(path);
async function keepPhotos() { // move over what earlier versions saved, and let the oldest go when there are very many
  const photos = await caches.open(PHOTOS);
  for (const name of (await caches.keys()).filter(k => k.startsWith('myfit-') && k !== CACHE)) {
    const from = await caches.open(name), list = (await from.keys()).filter(r => !ASSETS.includes(r.url) && isPhoto(new URL(r.url).pathname));
    for (let i = 0; i < list.length; i += 20) await Promise.all(list.slice(i, i + 20).map(async r => { if (!(await photos.match(r))) await photos.put(r, await from.match(r)); }));
  }
  const all = await photos.keys();
  await Promise.all(all.slice(0, Math.max(0, all.length - PHOTOS_MAX)).map(r => photos.delete(r)));
}

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try { await keepPhotos(); } catch (_) {} // no room: they download again when shown, as before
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
  const clean = ASSETS.includes(url.href) ? url.href : url.origin + url.pathname;
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const net = (async () => {
        const response = await fetch(INDEX, {cache: 'no-cache'});
        if (response.ok) { try { await cache.put(INDEX, response.clone()); } catch (_) {} }
        return response;
      })();
      /* 7.57.0 On a slow connection nothing showed until the page had come from the internet, though the phone has it. After half a
         second the phone's own page opens and the answer is kept for next time. Check for updates (?v=) always waits. */
      if (!url.searchParams.has('v')) {
        event.waitUntil(net.catch(() => {}));
        const first = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(ok, 500, null))]);
        const own = first && first.ok ? null : await cache.match(INDEX);
        if (own || first) return own || first;
      }
      try {
        return await net;
      } catch (_) {
        return (await cache.match(INDEX)) || new Response('Rep Your World is offline. Reconnect and try again.', {status: 503, headers: {'Content-Type': 'text/plain'}});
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
  // Photos are saved the first time they are shown, so nothing extra downloads up front.
  const hashed = /\.[0-9a-f]{10}\.(js|css|woff2)$|\/img\/([\w-]+\.)?[0-9a-f]{10}\.(webp|png|jpe?g)$/.test(url.pathname);
  if (ASSETS.includes(clean) || EXTRAS.includes(clean) || CLIPS.includes(clean) || hashed) {
    event.respondWith((async () => {
      const hit = await caches.match(clean);
      if (hit) return hit;
      const response = await fetch(req);
      if (response.ok) { try { await (await caches.open(isPhoto(url.pathname) ? PHOTOS : CACHE)).put(clean, response.clone()); } catch (_) {} }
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
    const [h, mm] = String(it.t).split(':').map(Number), raw = Math.abs(m - (h * 60 + mm)), d = Math.min(raw, 1440 - raw); // around midnight too
    if (d <= 45 && (!best || d < best.d)) best = {kind: it.kind, d};
  }
  return best && best.kind;
}
async function showReminder() {
  const st = await readState(), now = new Date();
  const kind = pickKind(st, now) || 'meal', style = Math.max(0, Math.min(6, st ? +st.style || 0 : 0));
  const cal = new Date(now.getTime() + (st && st.tz || 0) * 60000).toISOString().slice(0, 10);
  const fresh = st && (st.date === cal || st.cal === cal); // a night shift's day can carry past midnight
  let text = REM[kind][style];
  if (fresh) {
    if (kind === 'meal' && st.meals > 0) text = DONE.meal;
    else if (kind === 'workout' && st.worked) text = DONE.workout;
    else if (kind === 'workout' && st.rest) text = 'Recovery day. Walk, stretch and hydrate.';
    else if (kind === 'checkin' && st.checkin) text = DONE.checkin;
  }
  const name = st && st.name ? st.name : 'Your coach';
  await self.registration.showNotification(name, {body: text, icon: './icon-ryw-192.png', badge: './icon-ryw-192.png', tag: 'myfit-' + kind, data: {url: './?chat=' + kind}});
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
  await self.registration.showNotification(pro.trainer || 'Your trainer', {body: n > 1 ? n + ' new messages. Tap to read.' : 'New message. Tap to read.', icon: './icon-ryw-192.png', badge: './icon-ryw-192.png', tag: 'myfit-trainer', renotify: true, data: {url: './?trainer=1'}});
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
