/* 5.93.5 every new dish shows its own designed photo, and each file loads. */
const { run } = require('./helpers.cjs');
const fs = require('fs'), path = require('path');
const DISHES = ['Peanut butter overnight oats', 'Tofu scramble on toast', 'Ginger congee with tofu', 'Banana chickpea griddle cakes',
  'Celery with peanut butter', 'Spiced roasted pumpkin seeds', 'Pineapple and coconut cup', 'Mango with lime and chili',
  'Berries and cashews', 'Steak with mushrooms and spinach', 'Smoked salmon scrambled eggs', 'Tuna salad lettuce wraps'];

run('photos', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T11:30:00'); await t.user();
  const paths = await page.evaluate((d) => d.map((n) => visualMealPhoto(n, '')), DISHES);
  paths.forEach((p, i) => {
    assert(p && !/meal-/.test(p), DISHES[i] + ' has its own photo: ' + p);
    assert(fs.existsSync(path.join(__dirname, '..', '..', p)), p + ' exists');
  });
  assert.strictEqual(new Set(paths).size, paths.length, 'no two of these dishes share a photo');
  const ok = await page.evaluate(async (ps) => (await Promise.all(ps.map((p) => new Promise((r) => { const i = new Image(); i.onload = () => r(i.naturalWidth === 320); i.onerror = () => r(false); i.src = p; })))), paths);
  assert(ok.every(Boolean), 'all photos load at 320 px');
  // 7.31.1: every photo the app points to exists, and the cleaned exercise photos replaced the old ones
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'visuals.js'), 'utf8');
  const named = [...new Set(src.match(/img\/[\w.-]+\.webp/g))];
  assert(named.length > 700, 'photos found: ' + named.length);
  assert.deepStrictEqual(named.filter((p) => !fs.existsSync(path.join(__dirname, '..', '..', p))), [], 'every photo file exists');
  const OLD = ['8e65588da1', '6bcbd34519', '33b48b2dde', '2a7336c032', 'c6eb9bf07d', 'ce222f90ad'];
  assert.deepStrictEqual(OLD.filter((p) => src.includes(p)), [], 'no photo with the old name on it is used');
  assert.deepStrictEqual(t.errors, [], 'no page errors');
});
