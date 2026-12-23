// 7.21.0 Produce stays at a normal portion, and no week leans on one food (a list asked one person for 25 potatoes).
const { run } = require('./helpers.cjs');

run('weeklimit', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-23T12:40:00');
  await t.user({ weight: '210', height: '188', age: '25', activity: '1.725', goal: 'bulk', goal518: { dir: 'bulk', weeks: 16 } });

  // One meal: at most 2 potatoes, 2 carrots, 1 banana, unless the recipe itself uses more
  const over = await page.evaluate(() => {
    const cap = { potato: 300, carrots: 120, banana: 118 }, bad = [];
    recipes.forEach((r) => r[4].forEach((m) => { const base = {}; r[2].forEach((x) => { base[x[0]] = (base[x[0]] || 0) + x[1]; }); if (__treat559.HEAVY.has(r[1])) return;
      recipeItems(r, m, true).forEach((x) => { if (cap[x.name] && x.g > Math.max(cap[x.name], base[x.name] || 0) + 1) bad.push(r[1] + ' ' + x.name + ' ' + x.g); }); }));
    return bad;
  });
  assert.deepStrictEqual(over, [], 'portions');

  // A week made of potato dishes is spread out; own picks stay and count; Meal prep changes whole batches
  for (const style of ['Balanced', 'Meal prep']) {
    const r = await page.evaluate((style) => {
      S.prep = { ...prefs(), style, budget: 100 }; S.manualPlan = {};
      const wk = plannerPeriod(addDays518(today(), 7), 'Week'), pot = (m) => recipes.map((x, i) => [x, i]).filter(([x]) => x[4].includes(m) && recipeAllowed(x) && (weekLimit721.uses(x, m).potato || 0) >= 250).map((z) => z[1]);
      const L = pot('Lunch'), D = pot('Dinner').filter((i) => !L.includes(i)).concat(pot('Dinner')), slots = {};
      wk.forEach((d, i) => { slots[d + '|Lunch'] = L[i % L.length]; slots[d + '|Dinner'] = D[(i + 3) % D.length]; });
      S.weekPlans = { ...S.weekPlans, [wk[0]]: { theme: 'Mixed cuisines', slots } };
      const mine = wk[1] + '|Dinner'; S.manualPlan[mine] = slots[mine]; save(); render();
      const grams = (f) => wk.reduce((a, d) => a + mealTypes.reduce((b, m) => { const x = f(d, m); return b + (x ? weekLimit721.uses(x.r, m).potato || 0 : 0); }, 0), 0);
      const pct = wk.map((d) => Math.round(100 * mealTypes.reduce((k, m) => k + totals(recipeItems(planned(d, m).r, m, true))[0], 0) / targets()[0]));
      const look = () => wk.map((d) => mealTypes.map((m) => planned(d, m).i).join()).join(' '), a = look(); render();
      return { before: grams((d, m) => foodHabits7100.inner(d, m)), after: grams(planned), mine: planned(wk[1], 'Dinner').i === slots[mine], pct, same: a === look(), batch: new Set(wk.slice(2, 4).concat(wk[0]).map((d) => planned(d, 'Dinner').i)).size };
    }, style);
    assert(r.before > 1800, style + ' starts over the limit: ' + r.before);
    assert(r.after <= 1800, style + ' potatoes: ' + r.before + ' g to ' + r.after + ' g');
    assert(r.mine, style + ': a meal picked by hand stays');
    assert(r.same, style + ': the plan is the same at the next look');
    assert(Math.min(...r.pct) >= 88 && Math.max(...r.pct) <= 112, style + ' calories: ' + r.pct);
    if (style === 'Meal prep') assert.strictEqual(r.batch, 1, 'the batch is still one dish');
  }
  assert.deepStrictEqual(t.errors, []);
});
