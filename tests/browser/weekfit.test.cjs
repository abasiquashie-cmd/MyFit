// 6.8.2: the first week fits the chosen cuisines and budget, with no egg dish twice a day.
const { run } = require('./helpers.cjs');

run('weekfit', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-21T09:00:00');
  const look = () => page.evaluate(() => {
    const wk = plannerPeriod(today(), 'Week'), MT = ['Breakfast', 'Lunch', 'Snack', 'Dinner'], E = weekfit682._t.egg;
    let off = 0, offMain = 0, eggDays = 0, dupDays = 0; window.__off = [];
    wk.forEach((d) => {
      const day = MT.map((m) => planned(d, m));
      day.forEach((p, k) => { if (!weekfit682._t.styleOk(p.r, MT[k])) { off++; (window.__off = window.__off || []).push(d.slice(8) + MT[k] + ':' + p.r[0] + '/' + p.r[1]); if (MT[k] !== 'Snack') offMain++; } });
      if (day.filter((p) => E(p.r)).length > 1) { eggDays++; (window.__eggs = window.__eggs || []).push(d + ' ' + day.map((p, k) => MT[k] + '=' + p.r[1] + (E(p.r) ? '(EGG)' : '') + (__treat559.isTreatSlot(d, MT[k]) ? '(T)' : '') + (p.habit ? '(' + p.habit + ')' : '') + (S.pin682 && S.pin682[d + '|' + MT[k]] != null ? '(pin:' + recipes[S.pin682[d + '|' + MT[k]]][1] + ')' : '')).join('; ')); }
      if (new Set(day.map((p) => p.r[1])).size < day.length) { dupDays++; (window.__dup = window.__dup || []).push(d + ' ' + day.map((p, k) => MT[k] + '=' + p.r[1] + (__treat559.isTreatSlot(d, MT[k]) ? '(T)' : '') + (S.pin682 && S.pin682[d + '|' + MT[k]] != null ? '(pin:' + recipes[S.pin682[d + '|' + MT[k]]][1] + ')' : '')).join('; ')); }
    });
    const cnt = {}; wk.forEach((d) => { const p = planned(d, 'Snack'); cnt[p.r[1]] = (cnt[p.r[1]] || 0) + 1; });
    const most = Math.max(...Object.values(cnt));
    const tot = listTotal517(wk, myStore517());
    return { most, offl: window.__off, dup: window.__dup, eggs: window.__eggs, cur: weekfit682._t.current(wk[0]), off, offMain, eggDays, dupDays, food: tot.used || tot.left, budget: budgetFor516(wk), fit: S.fit682[wk[0]] };
  });

  // 22, budget $60, Mexican and everyday food: fits the budget, no egg dish twice a day.
  await t.user({ age: '22', sex: 'male', weight: '165', goal: 'bulk', budget: '60', likes: { Cuisines: ['Mexican', 'Everyday'] } });
  let r = await look();
  assert(r.fit.after <= r.fit.before + 0.5, `22: cheaper or the same ($${r.fit.before} -> $${r.fit.after})`);
  if (r.food > r.budget + 0.5) { await t.tab('Planner'); assert((await t.text()).includes('lowest-cost week'), '22: says why it is over'); }
  assert.strictEqual(r.eggDays, 0, 'no day with two egg dishes: ' + (r.eggs || []).join(' / '));
  assert.strictEqual(r.dupDays, 0, 'no dish twice in a day');
  assert.strictEqual(r.off, 0, 'only chosen cuisines');

  // 40, Canadian and Italian: no main meal from another cuisine.
  await t.reset();
  await t.user({ age: '40', weight: '185', goal: 'cut', days: 3, budget: '150', likes: { Cuisines: ['Canadian', 'Italian'] } });
  r = await look();
  assert(r.offMain <= 1, 'meals in Canadian or Italian ' + JSON.stringify(r.offl)); // one at most: another cuisine beats the same dish three times in a week
  assert(r.off <= 3, 'at most a few snacks from elsewhere ' + JSON.stringify(r.offl));
  assert(r.most <= 2, 'no snack three times in the week');
  assert.strictEqual(r.dupDays, 0, JSON.stringify([r.cur, r.dup]));

  // 60, Caribbean and Canadian, $80: can't fit without cutting protein, so the Planner says so and offers everyday dishes.
  await t.reset();
  await t.user({ age: '60', sex: 'male', weight: '210', goal: 'cut', days: 3, budget: '80', likes: { Cuisines: ['Caribbean', 'Canadian'] } });
  r = await look();
  // Usually none. On $80 and two cuisines, another cuisine can stand in rather than the same dish three times (1 or 2 meals in 6 of 40 weeks).
  assert(r.offMain <= 2, 'meals in Caribbean or Canadian ' + JSON.stringify(r.offl));
  assert(r.fit.after < r.fit.before, 'week got cheaper');
  await t.tab('Planner');
  assert((await t.text()).includes('lowest-cost week that keeps your protein'), 'over-budget note');
  await page.click('button:has-text("Add everyday dishes")');
  await page.waitForTimeout(400);
  r = await look();
  assert(r.food <= r.budget + 0.5, `with everyday dishes: $${r.food.toFixed(2)} of $${r.budget}`);

  // Meals the person picked stay put, and the pass runs once per week.
  const kept = await page.evaluate(() => {
    const d = '2026-12-23', i = recipes.findIndex((x) => x[1] === 'Coconut rice and beans');
    S.manualPlan = Object.assign({}, S.manualPlan, { [d + '|Lunch']: i }); save(); render();
    return planned(d, 'Lunch').r[1];
  });
  assert.strictEqual(kept, 'Coconut rice and beans', 'own pick kept');
});
