// 6.9.2: MyFit Pro shares injuries, movement limits and health-check answers (with consent) and the
// trainer dashboard shows them as Health flags.
const { run } = require('./helpers.cjs');
const API = 'https://myfit-pro.abasi-quashie.workers.dev';

run('pro-health', async (t) => {
  const { page, assert, url } = t;
  const synced = [];
  await page.route(API + '/**', async (r) => {
    const p = new URL(r.request().url()).pathname, b = JSON.parse(r.request().postData() || '{}');
    let j = {};
    if (p === '/api/c/connect') j = b.preview ? { trainer: 'Jordan', gym: 'North Gym' } : { token: 'T1', trainer: 'Jordan', gym: 'North Gym' };
    else if (p === '/api/c/sync') { synced.push(b); j = { unread: 0 }; }
    else if (p === '/api/c/status') j = { consent: synced.length ? synced[0].consent : {}, paused: false, trainer: 'Jordan', gym: 'North Gym', unread: 0 };
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(j) });
  });
  await t.at('2026-12-21T10:00:00');
  await t.user({ name: 'Dale', limitations: 'lower back pain, sore left knee', health680: ['heart', 'meds'], care686: { diab: true } });
  await page.evaluate(() => { S.prep = Object.assign(S.prep || {}, { allergies516: ['peanuts'] }); save(); });
  await page.evaluate(() => { Object.assign(S.setDetails ??= {}, { '2026-12-18|Assisted pull-up': [{ load: 0, assist: 60, reps: 8, effort: 7 }, { load: 0, assist: 50, reps: 7, effort: 8 }], '2026-12-18|Box jump': [{ load: 0, height: 20, reps: 5, effort: 7 }], '2026-12-18|Sled push': [{ load: 90, dist: 20, reps: 1, effort: 7 }], '2026-12-18|Leg press': [{ load: 200, reps: 10, effort: 7 }] }); save(); });
  await page.evaluate(() => pro1Code()); await page.waitForTimeout(200);
  await page.fill('#pro1code', 'ABCD-EFGH'); await page.click('text=Continue'); await page.waitForTimeout(300);
  assert(/Allergies, injuries and health/.test(await t.text()), 'consent names injuries and health');
  await page.click('#pro1ok'); await page.waitForTimeout(800);
  // 7.37.0 the trainer's chart gets the number that fits the move, named so it can't be read as weight lifted
  const day = synced[0].days['2026-12-18'];
  assert.deepStrictEqual(day.ex.map((x) => [x.n, x.l, x.s]).sort(), [['Assisted pull-up (lb of help)', 50, 2], ['Box jump (box height, in)', 20, 1], ['Leg press', 200, 1], ['Sled push', 90, 1]]);
  assert.strictEqual(day.sets, 5); assert.strictEqual(day.vol, 2090);
  const h = synced[0].profile.health;
  assert.strictEqual(synced[0].consent.health2, true);
  assert.strictEqual(h.allergies, 'peanuts');
  assert.strictEqual(h.notes, 'lower back pain, sore left knee');
  assert.deepStrictEqual(h.limits, ['Lower back', 'Knee']);
  assert.deepStrictEqual(h.check, ['Heart condition or high blood pressure', 'Takes medicine for a chronic condition']);
  assert(h.care.some((x) => /Diabetes/.test(x)), 'diabetes note');

  // Connected before 6.9.2 (allergies only): nothing new is sent, and the card offers the new option.
  const legacy = await page.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => x.startsWith('myfit-pro-v1:')), st = JSON.parse(localStorage.getItem(k));
    st.consent.health2 = false; localStorage.setItem(k, JSON.stringify(st)); tab = 'Profile'; render();
    return document.querySelector('.pro1c') ? document.querySelector('.pro1c').textContent : '';
  });
  assert(/also share injuries/.test(legacy), 'card offers the wider sharing');

  // Trainer dashboard.
  await page.route(API + '/api/t/**', (r) => {
    const p = new URL(r.request().url()).pathname;
    const j = p === '/api/t/clients' ? { clients: [{ id: 'c1', name: 'Dale', flag: 'ok', text: 'On track', adherence: 80, unread: 0 }], invites: [] }
      : { name: 'Dale', profile: synced[0].profile, consent: synced[0].consent, days: {}, notes: [], lastSync: '2026-12-21T10:00:00Z' };
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(j) });
  });
  await page.goto(url + 'pro/');
  await page.evaluate(() => sessionStorage.setItem('pro-s', JSON.stringify({ t: 'TT', me: { name: 'Jordan', gym: 'North Gym' } })));
  await page.goto(url + 'pro/'); await page.waitForTimeout(400);
  await page.click('tr.cl'); await page.waitForTimeout(400);
  const card = await page.evaluate(() => { const c = [...document.querySelectorAll('.card')].find((x) => /Health flags/.test(x.innerText)); return c ? c.innerText : ''; });
  assert(/Heart condition/.test(card) && /Lower back/.test(card) && /Knee/.test(card) && /peanuts/.test(card) && /Diabetes/.test(card), card);
  assert(!/cond_/.test(card), 'no internal codes');
  assert(/Health flags/.test(await page.evaluate(() => document.querySelector('h1').innerText)), 'header warning');
});
