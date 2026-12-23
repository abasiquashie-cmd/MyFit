// 7.20.0 MyFit's own foods carry Health Canada values, and saved meals are left alone.
const { run } = require('./helpers.cjs');
const official = new Map(require('../../cnf.1.json').f.map((r) => [r[0], r]));

run('foodvalues', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-23T12:15:00');
  await t.user({});
  const got = await page.evaluate(() => ({ V: foodValues720, foods: foods.map((f) => f.slice(0, 5)), prep: preparedProfiles.map((p) => p.slice(0, 5)) }));
  const names = Object.keys(got.V), by = new Map(got.foods.map((f) => [f[0], f]));
  assert(names.length > 230, names.length + ' foods');
  for (const n of names) {
    const [code, ...v] = got.V[n], r = official.get(code);
    assert(r, n + ' code'); assert.deepStrictEqual(v, r.slice(2, 6), n + ' as published');
    assert(by.has(n), n + ' is a MyFit food'); assert.deepStrictEqual(by.get(n).slice(1, 5), v, n + ' in use');
  }
  for (const p of got.prep) if (got.V[p[0]]) assert.deepStrictEqual(p.slice(1, 5), got.V[p[0]].slice(1), p[0] + ' typed');
  assert.deepStrictEqual(by.get('tofu').slice(1, 5), [144, 17, 3, 9], 'firm tofu keeps its own values');

  // Recipes and typed foods use them and say so; estimates still say estimate
  const r = await page.evaluate(async () => {
    const find = (n) => recipes.find((x) => x[2].some((z) => z[0] === n));
    const src = (n) => recipeItems(find(n), 'Lunch', true).find((x) => x.name === n);
    let b = $('mealtext'); if (!b) { b = document.createElement('textarea'); b.id = 'mealtext'; document.body.append(b); }
    await worldLoad528(); await cnf719.load();
    b.value = '100g bacon'; draft = []; await parse(); const typed = { ...draft[0] };
    return { shrimp: src('shrimp'), tofu: src('tofu'), typed };
  });
  assert.strictEqual(r.shrimp.k, 119); assert.strictEqual(r.shrimp.source, 'Health Canada CNF');
  assert.strictEqual(r.tofu.source, 'Generic recipe estimate');
  assert.deepStrictEqual([r.typed.k, r.typed.source], [468, 'Health Canada CNF']);

  // A meal logged with the old values stays as it was
  const kept = await page.evaluate(() => { (S.meals['2026-12-20'] ??= []).push({ name: 'Bacon', items: [{ name: 'bacon', g: 100, k: 541, p: 37, c: 1.4, f: 42, source: 'Generic estimate' }] }); return save(); });
  assert(kept !== false);
  await page.reload(); await page.waitForTimeout(800);
  assert.strictEqual(await page.evaluate(() => S.meals['2026-12-20'][0].items[0].k), 541, 'logged meals are not changed');
});
