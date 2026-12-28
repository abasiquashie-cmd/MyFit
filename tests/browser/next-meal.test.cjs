// 6.9.4: Today's plan card and Food's "Next meal" show the same meal at any time of day.
const { run } = require('./helpers.cjs');

const both = async (page) => {
  await page.evaluate(() => { tab = 'Home'; render(); }); await page.waitForTimeout(1200);
  // read it once the card is drawn: the app redraws by itself a couple of seconds after opening, and the card is blank for a moment then
  const a = await page.waitForFunction(() => { const n = document.querySelector('#rdNext'); return n && n.innerText.trim() && n.innerText.replace(/\s+/g, ' ').trim(); }, null, { timeout: 5000 }).then((h) => h.jsonValue(), () => '');
  await page.evaluate(() => { tab = 'Food'; render(); }); await page.waitForTimeout(800);
  const b = await page.evaluate(() => { const h = [...document.querySelectorAll('#app .rd h2')].find((x) => /Next meal/.test(x.textContent)); return h.parentElement.nextElementSibling.innerText.replace(/\s+/g, ' '); });
  const head = (s) => (s.match(/^(BREAKFAST|LUNCH|DINNER|SNACK) · [0-9:]+ [AP]M .+? (?=I ate this)/) || [''])[0].replace(/ \d[\d,]* kcal.*/, '').trim();
  // 7.49.0 Today reads "Mon, Dec 21 · planned for 7:30 AM  Next: breakfast  <name>  <kcal>"
  const m = a.match(/planned for ([0-9:]+ [AP]M) Next: (?:your )?(breakfast|lunch|dinner|snack) (.+?) \d[\d,]* kcal/i);
  return { today: a, food: b, t: m ? m[2].toUpperCase() + ' · ' + m[1] + ' ' + m[3] : '', f: head(b.replace(/ \d[\d,]* kcal · \d+ g protein/, '')) };
};

run('next-meal', async (t) => {
  const { page, assert } = t;
  // Just after midnight: breakfast, not last night's snack window.
  await t.at('2026-12-21T00:30:00'); await t.user({ name: 'Sam', coach: 16 });
  let r = await both(page);
  assert(/^BREAKFAST · 7:30 AM/.test(r.t), 'Today at 00:30: ' + r.today);
  assert.strictEqual(r.f, r.t, 'same meal at 00:30: ' + r.food);

  // Lunch window: both show lunch; once eaten, both move on to the afternoon snack.
  await t.at('2026-12-21T12:30:00'); await page.reload(); await page.waitForTimeout(800);
  r = await both(page);
  assert(/^LUNCH · 12:00 PM/.test(r.t), 'Today at 12:30: ' + r.today);
  assert.strictEqual(r.f, r.t);
  await page.locator('#app .rd-idea-btns button', { hasText: 'I ate this' }).first().click(); await page.waitForTimeout(500);
  r = await both(page);
  assert(/^SNACK · 3:30 PM/.test(r.t), 'after lunch: ' + r.today);
  assert.strictEqual(r.f, r.t);

  // Evening snack window, then nothing left.
  await t.at('2026-12-21T21:30:00'); await page.reload(); await page.waitForTimeout(800);
  r = await both(page);
  assert(/^SNACK · 9:00 PM/.test(r.t), 'Today at 21:30: ' + r.today);
  assert.strictEqual(r.f, r.t);
  await page.locator('#app .rd-idea-btns button', { hasText: 'I ate this' }).first().click(); await page.waitForTimeout(500);
  r = await both(page);
  assert(/Meals done for today.*workout isn.t logged/.test(r.today), r.today);
  assert(/No planned meal right now/.test(r.food), r.food);
});
