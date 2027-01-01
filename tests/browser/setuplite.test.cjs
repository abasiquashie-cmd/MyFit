// 6.8.4: a lighter setup. Optional parts fold, Maya's long notes fold, one "Finish later" exit.
const { run } = require('./helpers.cjs');

run('setuplite', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  await t.open();
  const go = (st) => page.evaluate((st) => { const s = setup596(); s.step = st; Object.assign(s.draft, { name: 'Sam', age: '40', height: '170', weight: '185', sex: 'female' }); tab = 'Home'; render(); }, st);
  const visible = (sel) => page.evaluate((sel) => [...document.querySelectorAll(sel)].some((e) => e.offsetParent), sel);

  // Profile step
  await go(3); await page.waitForTimeout(300);
  let txt = await t.text();
  assert(!/Stop orientation|Skip orientation/.test(txt), 'old exit buttons gone');
  assert.strictEqual((txt.match(/Finish later/g) || []).length, 1, 'one Finish later button');
  assert(/Let’s get to know you\./.test(txt) && !/Body measurements are optional/.test(txt) && /More from Maya/.test(txt), 'one line, and the rest waits behind More from Maya (7.41.0)');
  assert(/Optional: your work week and body measurements/.test(txt));
  assert(!(await visible('#app input[oninput*="baseline0"], #app label input')) || !/Waist \(in/.test(txt), 'measurements folded');
  // Opening the fold survives a redraw.
  await page.evaluate(() => { document.querySelector('#app details[data-sl="profileExtras"] summary').click(); });
  await page.evaluate(() => render()); await page.waitForTimeout(100);
  assert(/Waist \(in/.test(await t.text()), 'fold stays open after a redraw');

  // My Gym step: equipment and limits fold with a count, the health check stays open.
  await go(5); await page.waitForTimeout(300);
  txt = await t.text();
  assert(/Equipment\s+choose where you train first/.test(txt), 'equipment waits for a place'); // 7.55.1
  await page.selectOption('#trainingLocation', 'home');
  assert(/Equipment\s+2 ticked/.test(await t.text()), 'equipment summary with a count');
  assert(/Movement limits\s+optional/.test(txt), 'limits folded');
  assert(!/Avoid overhead movements/.test(txt), 'limit boxes hidden');
  assert(/Do any of these apply to you\?[\s\S]*heart condition or high blood pressure/.test(txt), 'health check asks first, with the list in short');

  // Food step: per-meal choices fold, inside what you like.
  await go(4); await page.waitForTimeout(300); await page.locator('[data-ff=like] > summary').click();
  txt = await t.text();
  assert(/Optional: choices for each meal/.test(txt));
  assert(/Training is only part of the picture\./.test(txt) && !/favourite cuisines and grocery budget/.test(txt), 'a recorded step shows Maya’s first sentence');
  assert(/More from Maya/.test(txt));

  // Finish later: save answers and leave, or skip, or go back.
  await go(3); await page.waitForTimeout(200);
  await page.evaluate(() => [...document.querySelectorAll('#app button')].find((b) => b.innerText.trim() === 'Finish later').click());
  await page.waitForTimeout(200);
  txt = await t.text();
  assert(/Finish setup later\?/.test(txt) && /Save my answers and finish later/.test(txt) && /skip setup/.test(txt) && /Back to setup/.test(txt), txt.slice(0, 400));
  await page.evaluate(() => [...document.querySelectorAll('#app button')].find((b) => /Save my answers/.test(b.innerText)).click());
  await page.waitForTimeout(200);
  const st = await page.evaluate(() => ({ paused: setup596().paused, skipped: !!setup596().skipped, name: setup596().draft.name }));
  assert(st.paused && !st.skipped && st.name === 'Sam', JSON.stringify(st));
  txt = await t.text();
  assert(/Finish setup/.test(txt) && !/Resume orientation/.test(txt), 'one way back into setup');
  t.noErrors();
});
