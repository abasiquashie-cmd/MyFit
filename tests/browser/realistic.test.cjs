// 7.47.0: the app only agrees to what it can really plan: weekly budgets, goal dates; and a fitted week survives reopening.
const { run } = require('./helpers.cjs');

run('realistic', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), sheet = page.locator('#sheet517');
  const MAN = { coach: 16, sex: 'male', weight: '180', height: '178', age: '35', goal: 'cut', goal518: { dir: 'cut', weeks: 16 } };
  const quiet = () => ev(() => { S.nudge714 = { ...S.nudge714, shown: null, last: {}, focus: 1, look: 1, days: 1, kitchen: 1 }; writeProfilePreference('myfit-tour', 'done'); save(); });
  const week = () => ev(() => { foodHabits7100.clear(); const w = plannerPeriod(day(), 'Week'); return { ids: w.map((d) => mealTypes.map((m) => planned(d, m)?.i).join()), cost: bagCost516(w) }; });

  await t.at('2026-12-28T08:00:00');
  await t.user(MAN); await quiet(); await t.tab('Planner');

  // The trial week is priced on a copy: the plan and the saved data stay exactly as they were.
  const same = await ev(() => {
    const plan = () => { foodHabits7100.clear(); return JSON.stringify([0, 7, 14].map((n) => plannerPeriod(addDays518(today(), n), 'Week').map((d) => mealTypes.map((m) => planned(d, m)?.i)))); };
    plan(); const p = plan(), s = JSON.stringify(S), r = realistic747.price(40);
    return { r, plan: p === plan(), saved: s === JSON.stringify(S), stored: localStorage.getItem(profileStorageKey('myfit-v1')) === JSON.stringify(S), today: today() };
  });
  assert(same.plan && same.saved && same.stored, 'nothing changed: ' + JSON.stringify(same)); assert.strictEqual(same.today, '2026-12-28');
  assert(same.r.cost > 50 && same.r.cost < 90, 'a believable least: $' + same.r.cost);

  // $40 a week is not accepted; the sheet says what is, and one tap sets it.
  await ev(() => prepSet('budget', 40));
  assert(/Checking what \$40 a week can buy/.test(await sheet.innerText()));
  await page.waitForFunction(() => /isn’t enough/.test(document.getElementById('sheet517').innerText), null, { timeout: 20000 });
  const low = await ev(() => realistic747.low()), said = (await sheet.innerText()).replace(/\s+/g, ' ');
  assert(low % 5 === 0 && low >= same.r.cost && low <= same.r.cost * 1.05 + 5, 'the least with a little room: $' + low + ' for $' + same.r.cost);
  assert(said.includes('The least I can plan is about $' + low + ' a week') && /would cover about \d of every 7 days/.test(said) && /food I have at home/.test(said), said);
  assert(!(await ev(() => +prefs().budget)), '$40 was not saved');
  await sheet.locator('button', { hasText: 'Use $' + low }).click(); await page.waitForTimeout(500);
  assert.strictEqual(await ev(() => +prefs().budget), low); assert(await sheet.isHidden());
  assert((await week()).cost <= low + 0.5, 'and the week fits it');
  // A workable amount goes straight in; asking for less keeps the one they had.
  await ev(() => prepSet('budget', 95)); await page.waitForTimeout(300);
  assert.strictEqual(await ev(() => +prefs().budget), 95); assert(await sheet.isHidden(), 'no questions');
  await ev(() => prepSet('budget', 30)); await page.waitForTimeout(400);
  await sheet.locator('button', { hasText: 'Keep $95' }).click(); assert.strictEqual(await ev(() => +prefs().budget), 95);
  // By the month, as the settings box saves it.
  await ev(() => { prepSet('budgetMode526', 'month'); prepSet('budgetMonth526', 170); prepSet('budget', 39); }); await page.waitForTimeout(400);
  assert(/\$170 a month isn’t enough/.test(await sheet.innerText()) && /Use \$\d+ a month/.test(await sheet.innerText()), await sheet.innerText());
  assert.strictEqual(await ev(() => +prefs().budget), 95); await ev(() => { closeSheet517(); prepSet('budgetMode526', 'week'); });

  // The fitted week is the same after closing and reopening the app, and the next day (it used to change by up to 18 meals and go over).
  await ev(() => prepSet('budget', 75)); await page.waitForTimeout(700); await t.tab('Planner'); await page.waitForTimeout(700);
  const a = await week(); assert(a.cost <= 75.5, '$' + a.cost);
  const moved = (x, y) => x.ids.join().split(',').filter((v, i) => v !== y.ids.join().split(',')[i]).length;
  await t.open(); await t.tab('Planner'); await page.waitForTimeout(500);
  const b = await week(); assert(moved(b, a) <= 2 && b.cost <= 75.5, 'reopened: ' + moved(b, a) + ' meals moved, $' + b.cost);
  await t.at('2026-12-29T08:00:00'); await t.open(); await t.tab('Planner'); await page.waitForTimeout(500);
  const c = await week(); assert(moved(c, b) <= 2 && c.cost <= 77, 'next day: ' + moved(c, b) + ' meals moved, $' + c.cost);
  // A week fitted by an older version keeps the meals it was showing.
  await ev(() => { delete S.fit682['2026-12-28'].v; save(); }); await t.open(); await t.tab('Planner'); const old = await week(); await t.open(); await t.tab('Planner');
  assert.strictEqual(moved(await week(), old), 0); assert(await ev(() => !S.fit682['2026-12-28'].v), 'not fitted again');

  // A too-low budget saved before this says so on Planner and Groceries.
  await ev(() => { S.prep = { ...prefs(), budget: 40 }; S.limit747 = undefined; save(); }); await t.tab('Planner');
  await page.waitForFunction(() => /isn’t enough for a full plan/.test(document.querySelector('.rd-budget')?.innerText || ''), null, { timeout: 20000 });
  await ev(() => openPlannerSection517('Groceries')); await page.waitForTimeout(400);
  assert(/\$40 a week isn’t enough/.test(await page.locator('.gl-r7').textContent()), 'and on Groceries');
  await ev(() => openPlannerSection517('Meals')).catch(() => {}); await t.tab('Planner'); await ev(() => realistic747.use()); await page.waitForTimeout(500);
  assert.strictEqual(await page.locator('.gl-r7').count(), 0); assert(await ev(() => +prefs().budget === realistic747.low()));

  // The most important message wins, also while the app is still loading: welcome back, not a tip.
  await t.at('2027-01-10T09:00:00'); await ev(() => { S.nudge714 = {}; save(); }); await t.open(); await t.tab('Home');
  assert.strictEqual(await page.locator('#app .nd714').count(), 1); assert(/Welcome back/.test(await page.locator('#app .nd714').innerText()), await page.locator('#app .nd714').innerText());

  // Goals: the pace the calorie plan can deliver, and no faster.
  const lim = (p, g, w) => ev(([p, g, w]) => { const k = S.profile; S.profile = { ...k, ...p }; try { return { l: goalLimit747(g, w), stop: goalIssue518(g, w, +S.profile.height), fix: goalFix747(g, w) }; } finally { S.profile = k; } }, [p, g, w]);
  let g = await lim({ sex: 'female', weight: 150, height: 163, age: 35 }, { dir: 'cut', weeks: 16, target: 126 }, 150);
  assert(g.l.most > 0.8 && g.l.most < 1.4 && g.l.food && /under 1,500 calories/.test(g.stop) && /Use 2\d weeks/.test(g.fix), JSON.stringify(g));
  g = await lim({ sex: 'female', weight: 150, height: 163, age: 35 }, { dir: 'cut', weeks: 24, target: 130 }, 150); assert.strictEqual(g.stop, '', 'a realistic goal is fine'); assert.strictEqual(g.fix, '');
  g = await lim({ sex: 'male', weight: 220, height: 180, age: 35 }, { dir: 'cut', weeks: 8, target: 180 }, 220); assert(/5 lb a week/.test(g.stop) && /1\.5 lb a week/.test(g.stop) && /Aim for 208 lb first/.test(g.fix), JSON.stringify(g));
  g = await lim({ sex: 'male', weight: 170, height: 178, age: 30 }, { dir: 'bulk', weeks: 12, target: 194 }, 170); assert(/mostly fat/.test(g.stop), JSON.stringify(g));
  g = await lim({}, { dir: 'strong', weeks: 12, target: 185, now: 135, unit: 'lb' }, 170); assert.strictEqual(g.stop, '', 'a hard strength aim is a warning, not a no'); assert(/Use \d+ weeks/.test(g.fix));
  g = await lim({}, { dir: 'strong', weeks: 12, target: 400, now: 135, unit: 'lb' }, 170); assert(/more than I can plan safely/.test(g.stop), JSON.stringify(g));

  // In the editor: Save doesn't take it, one tap makes it realistic, then it saves.
  await t.reset(); await t.user({ ...MAN, weight: '220', height: '180' }); await quiet();
  await ev(() => { goalEditing518 = true; goalDraft518 = { dir: 'cut', weeks: 8, target: 180 }; tab = 'Goals'; render(); }); await page.waitForTimeout(250);
  await ev(() => saveGoal518()); assert(!(await ev(() => S.goal518.target)), 'not saved');
  await page.locator('.fix747 button').first().click(); await page.waitForTimeout(250);
  const ed = await page.locator('.goal518').first().innerText(); assert(/is realistic/.test(ed) && !/That is/.test(ed), ed);
  await ev(() => saveGoal518()); assert.deepStrictEqual(await ev(() => [S.goal518.target, S.goal518.weeks]), [180, 27]);
  // One saved before these limits: Today suggests the realistic date, once.
  await ev(() => { S.goal518 = { dir: 'cut', weeks: 8, target: 180, startWeight: 220, startDate: today() }; save(); }); await quiet(); await t.tab('Home');
  assert.strictEqual(await page.locator('#app .nd714').count(), 1); assert(/Your goal needs more time/.test(await page.locator('#app .nd714').innerText()));
  await page.locator('#app .nd714 .rd-primary').click(); await page.waitForTimeout(250);
  assert.strictEqual(await ev(() => S.goal518.weeks), 27); assert.strictEqual(await page.locator('#app .nd714').count(), 0);

  // The same in setup: Next stays on the goal step until the goal can work.
  await t.reset(); await t.open();
  await ev(() => { const s = setup596(); s.step = 2; Object.assign(s.draft, { name: 'Sam', age: '35', height: '163', weight: '150', sex: 'female', goal: 'cut', goal518: { dir: 'cut', weeks: 8, target: 120 } }); tab = 'Home'; render(); }); await page.waitForTimeout(300);
  await ev(() => orientationMove(1)); await page.waitForTimeout(200); assert.strictEqual(await ev(() => setup596().step), 2, 'not past it');
  assert(/most I can plan safely for you/.test(await t.text()), 'setup says so');
  await page.locator('.fix747 button').first().click(); await page.waitForTimeout(300);
  assert(await ev(() => setup596().draft.goal518.weeks === 20 && !goalIssue518(setup596().draft.goal518, 150, 163)), 'one tap in setup too');

  // 7.47.1 A budget typed in setup is priced on Continue, on a copy: only the answer is kept.
  const until = async (re) => { for (let i = 0; i < 300; i++) { const x = await ev(() => { const s = document.getElementById('sheet517'); return s && !s.hidden ? s.innerText.replace(/\s+/g, ' ') : ''; }); if (re.test(x)) return x; await page.waitForTimeout(100); } throw new Error('no message: ' + re); };
  const at = () => ev(() => [setup596().step, setup596().draft.budget]), next = () => page.locator('.orientation-shell button', { hasText: /^Continue$/ }).first().click();
  await t.reset(); await t.open();
  await ev(() => { const s = setup596(); Object.assign(s.draft, { name: 'Sam', age: '35', height: '178', weight: '180', sex: 'male', activity: '1.375', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, equipment: 'gym', level680: 'exp', coach: 16 }); s.step = 4; tab = 'Home'; save(); render(); }); await page.waitForTimeout(400);
  await page.locator('.orientation-shell input[oninput*="budget"]').fill('40');
  const kept = () => ev(() => { const x = { ...S }; delete x.limit747; const l = { ...localStorage }; delete l[profileStorageKey('myfit-v1')]; return JSON.stringify([x, l, tab]); }), was = await kept();
  await next(); const no = await until(/isn’t enough for a full plan/); assert.strictEqual(await kept(), was, 'nothing else was saved'); assert(!(await ev(() => mayaTour732.state())));
  const least = await ev(() => S.limit747.low); assert(no.includes('about $' + least + ' a week') && /would cover about \d of every 7 days/.test(no) && /Continue without a budget/.test(no), no);
  await sheet.locator('button', { hasText: 'Change my answers' }).click(); assert.deepStrictEqual(await at(), [4, '40'], 'still on the food step');
  await next(); await until(/isn’t enough/); await sheet.locator('button', { hasText: 'Continue without a budget' }).click(); assert.deepStrictEqual(await at(), [7, ''], 'no budget is fine');
  await ev(() => { orientationMove(-1); setupField596('budget', '40'); render(); }); await next(); await until(/isn’t enough/);
  await sheet.locator('button', { hasText: 'Use $' + least }).click(); await page.waitForTimeout(200); assert.deepStrictEqual(await at(), [7, String(least)]); assert(await sheet.isHidden(), 'not asked twice');
  await next(); await page.waitForTimeout(200); assert.strictEqual((await at())[0], 0, 'the kitchen step does not ask again');
  // Cooking for more people says what it counts, so a parent knows what to change.
  await ev(() => { setup596().step = 4; setupField596('household743', 3); setupField596('budget', '90'); render(); }); await next();
  assert(/full week for 3 people .* calories a day each\. .*If you cook for children, choose a smaller number of people/.test(await until(/isn’t enough/))); await ev((n) => { closeSheet517(); setupField596('household743', 1); setupField596('budget', String(n)); setup596().step = 0; render(); }, least);
  // A coach whose meals cost more is priced too, and Planner agrees with what setup said.
  await ev(() => { setupField596('coach', 0); render(); }); await next(); const more = await until(/isn’t enough with Marcus/), least2 = await ev(() => S.limit747.low);
  assert(least2 > least && more.includes('Use $' + least2 + ' a week') && /Choose another coach/.test(more), more);
  await sheet.locator('button', { hasText: 'Use $' + least2 }).click(); await page.waitForTimeout(200); assert.deepStrictEqual(await at(), [8, String(least2)]);
  await ev(() => setupFinish596()); await ev(() => { try { stopSecretaryTour(); } catch (e) { } }); await t.open(); await t.tab('Planner'); await page.waitForTimeout(1200);
  assert.deepStrictEqual(await ev(() => [prefs().budget, realistic747.low(), realistic747.short()]), [least2, least2, 0], 'Planner has the same least, and no warning');
});
