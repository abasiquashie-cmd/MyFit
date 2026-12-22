// 6.8.3: the 2nd and 3rd goals shape calories and protein, and the app says how.
const { run } = require('./helpers.cjs');

run('goalmix', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  const legacy = (m) => ({ cut: 'cut', bulk: 'bulk', recomp: 'recomp', mobility: 'mobility' })[m] || 'maintain';
  let first = true;
  async function as(main, more, extra = {}) {
    if (!first) await page.evaluate(() => localStorage.clear()); first = false;
    await t.user({ age: '40', sex: 'female', weight: '185', goal: legacy(main), goal518: { dir: main, weeks: 16 }, otherTargets: more.map((d) => ({ dir: d, weeks: 16 })), ...extra });
    return page.evaluate(() => ({ t: targets(), base: goalmix683.without(), why: goalmix683.why() }));
  }

  // Get stronger first, Lose fat second: a gentle deficit with more protein.
  let r = await as('strong', ['cut']);
  assert.strictEqual(r.base[0] - r.t[0], 200, 'Lose fat as 2nd goal trims 200 kcal');
  assert(r.t[1] > r.base[1], 'and raises protein');
  assert(/2nd goal, Lose fat/.test(r.why), r.why);
  await t.tab('Food');
  await page.waitForSelector('#app .rd-kcal .gm683', { timeout: 3000 }).catch(() => {}); // the note is added just after the card draws
  assert(/2nd goal, Lose fat/.test(await page.locator('#app .rd-kcal').innerText()), 'Food tab says why');
  await t.tab('Profile');
  await page.evaluate(() => { const b = [...document.querySelectorAll('#app button')].find((x) => /^My plan$/.test(x.innerText.trim())); b && b.click(); });
  await page.waitForTimeout(300);
  const prof = await page.evaluate(() => [...document.querySelectorAll('#app .cal559')].map((x) => x.innerText).join(' '));
  if (prof) assert(/2nd goal, Lose fat/.test(prof), 'Profile target card says why');

  // Build muscle first, Lose fat second: a smaller surplus.
  r = await as('bulk', ['cut']);
  assert(r.t[0] < r.base[0] && r.t[0] > (await page.evaluate(() => { const p = S.profile, kg = p.weight / 2.20462; return Math.round((10 * kg + 6.25 * p.height - 5 * p.age - 161) * p.activity); })), 'still a small surplus');

  // Lose fat first, Build muscle second: a softer cut with more protein.
  r = await as('cut', ['bulk']);
  assert.strictEqual(r.t[0] - r.base[0], 100, 'softer cut');
  assert(r.t[1] > r.base[1], 'more protein');

  // The 3rd goal counts when the 2nd doesn't change anything.
  r = await as('habit', ['mobility', 'cut']);
  assert(/3rd goal, Lose fat/.test(r.why), r.why);

  // One goal only: nothing changes and nothing is said.
  r = await as('cut', []);
  assert.deepStrictEqual(r.t, r.base); assert.strictEqual(r.why, '');

  // A pace they picked, or their own targets, win.
  await page.evaluate(() => { S.profile.pace559 = 'steady'; save(); });
  r = await page.evaluate(() => ({ t: targets(), base: goalmix683.without(), why: goalmix683.why() }));
  assert.strictEqual(r.why, '');
  await page.evaluate(() => localStorage.clear()); first = true;
  r = await as('strong', ['cut']);
  await page.evaluate(() => { S.profile.myTargets660 = { k: 1900, p: 150, f: 60 }; save(); });
  r = await page.evaluate(() => ({ t: targets(), why: goalmix683.why() }));
  assert.strictEqual(r.t[0], 1900, 'own targets win'); assert.strictEqual(r.why, '');
  t.noErrors();
});
