// 7.48.1: calorie plans that can work for smaller people, no fat loss for anyone underweight, and a leg, push and pull move in every full-body plan.
const { run } = require('./helpers.cjs');
const B = { activity: '1.375', equipment: 'gym', level680: 'some', days: 3, duration: 45, coach: 16, goal: 'cut', goal518: { dir: 'cut', weeks: 12 } };
const W = (age, height, weight, activity = '1.375', x = {}) => ({ ...B, age, height, weight, sex: 'female', activity, ...x });
run('leastfood', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await t.at('2027-01-13T10:00:00'); await t.open();
  // In setup: Lose fat is marked for someone under the healthy range, a tap says why, and one tap picks something better.
  const fill = (o) => ev((x) => { Object.entries(x).forEach(([k, v]) => setupField596(k, v)); }, o), step = () => ev(() => setup596().step);
  await fill({ name: 'Test', age: '25', height: '165', weight: '108', sex: 'female', activity: '1.375' }); await ev(() => setupGo596(2)); await wait(400);
  assert(/Not for your weight now/.test(await page.locator('.gc518.off748').innerText()), 'tile marked');
  await page.locator('.gc518.off748').click(); await wait(300);
  assert(/healthy range starts at 112 lb/.test(await page.locator('#sheet517').innerText()));
  await page.locator('#sheet517 button', { hasText: 'Build muscle' }).click(); await wait(300);
  assert.deepStrictEqual(await ev(() => [setup596().draft.goal518.dir, setup596().draft.goal, document.getElementById('sheet517').hidden]), ['bulk', 'bulk', true]);
  // Not as a second goal either, picked before the weight was corrected.
  await fill({ goal518: { dir: 'strong', weeks: 12 }, goal: 'maintain', otherTargets: [{ dir: 'cut', weeks: 12 }] }); await ev(() => orientationMove(1)); await wait(300);
  assert.strictEqual(await step(), 2, 'stays on goals'); assert(/right for you now/.test(await page.locator('#sheet517').innerText()));
  // Fat loss that food alone can't deliver, with no goal weight typed. The limits use their answers, not the default profile.
  await ev(() => closeSheet517()); await fill({ age: '62', height: '152', weight: '125', activity: '1.2', otherTargets: [], goal518: { dir: 'cut', weeks: 12 }, goal: 'cut' });
  await ev(() => orientationMove(1)); await wait(300); assert.strictEqual(await step(), 2);
  assert(/burn about 1,250 calories a day, and 1,200 is the least/.test(await page.locator('#sheet517').innerText()));
  await page.locator('#sheet517 button', { hasText: 'Get stronger' }).click(); await wait(300); await ev(() => orientationMove(1)); await wait(300); assert.notStrictEqual(await step(), 2, 'a goal that works goes on');
  // Calories. Average people and men keep their numbers; the plan drops under 1,500 only for women it was too high for, never under 1,200.
  const plan = () => ev(() => { const k = targets(), b = leastFood748.burns(), g = S.profile.goal; S.profile.goal = 'maintain'; const m = targets()[0]; S.profile.goal = g; return { k: k[0], was: leastFood748.asBefore(() => targets()[0]), b: Math.round(b), m, never: goalNever747(latestWeight518()) }; });
  const as = async (p) => { await t.reset(); await t.user(p); return plan(); };
  let r = await as(W('35', '165', '170')); assert.strictEqual(r.k, r.was); assert.strictEqual(r.never, '');
  r = await as({ ...B, age: '45', height: '178', weight: '200', sex: 'male', activity: '1.2' }); assert.strictEqual(r.k, r.was);
  r = await as({ ...B, age: '70', height: '165', weight: '150', sex: 'male', activity: '1.2' }); assert.strictEqual(r.k, 1500, 'men stay at 1,500');
  r = await as(W('45', '155', '130')); assert.strictEqual(r.was, 1500); assert(r.k >= 1200 && r.k < 1500 && (r.b - r.k) / 500 >= 0.45, 'about half a pound a week: ' + JSON.stringify(r)); assert.strictEqual(r.never, '');
  r = await as(W('62', '152', '125', '1.2')); assert.strictEqual(r.k, 1200); assert(Math.abs(r.m - r.b) <= 50, 'keeping their weight really keeps it'); assert(/hardly change/.test(r.never));
  r = await as(W('62', '152', '125', '1.2', { health680: ['preg'], care686: { preg: 'post' } })); assert(r.k >= 1500, 'not after a birth');
  r = await as(W('50', '158', '150', '1.2', { health680: ['meds'], care686: { diab: true } })); assert.strictEqual(r.k, 1500, 'not with diabetes medicine');
  r = await as(W('25', '165', '108')); assert(r.k >= r.b - 50, 'never under what they burn'); assert(/healthy range/.test(r.never));
  // Someone who already has that goal: one card on Today, and the Goals page offers something else.
  await ev(() => { S.joined734 = '2027-01-02'; writeProfilePreference('myfit-tour', 'done'); save(); }); await t.tab('Home');
  assert(/under a healthy weight/.test(await page.locator('#app .nd714').innerText()));
  await page.locator('#app .nd714 button', { hasText: 'Change my goal' }).click(); await wait(400);
  await page.locator('.fix747 button', { hasText: 'Build muscle' }).click(); await wait(300); await ev(() => saveGoal518()); await wait(200);
  assert.deepStrictEqual(await ev(() => [S.goal518.dir, S.profile.goal]), ['bulk', 'bulk']);
  // Calories that changed are explained once, and only to people who joined before today.
  await as(W('45', '155', '130')); await ev(() => { writeProfilePreference('myfit-tour', 'done'); }); assert.strictEqual(await ev(() => nudge714.suggestions().some((x) => x.key === 'kcal')), false, 'nothing changed for someone new');
  await ev(() => { S.joined734 = '2027-01-02'; save(); }); await t.tab('Home'); assert(/Your calories are now 1,350 a day/.test(await page.locator('#app .nd714').innerText()));
  await page.locator('#app .nd714 button', { hasText: 'See my calories' }).click(); await wait(300); assert.strictEqual(await ev(() => nudge714.suggestions().some((x) => x.key === 'kcal')), false);
  // Opening the app stays quick: this rule runs thousands of times while meals are planned.
  assert(await ev(() => { const s = performance.now(); for (let i = 0; i < 20000; i++) leastFood748.kcal(); return performance.now() - s; }) < 1500, 'the rule is cheap');
  // Every coach: a leg, a push and a pull move in the week's full-body days, whatever the equipment and level.
  for (const [e, g] of [['gym'], ['home', ['dumbbells', 'bands']], ['none', []]]) for (const lv of ['beginner', 'some']) {
    await t.reset(); await t.user({ ...B, goal: 'recomp', goal518: { dir: 'recomp', weeks: 12 }, age: '35', height: '172', weight: '165', sex: 'female', equipment: e, ...(g ? { trainingGear: g } : {}), level680: lv, coach: 20 });
    const miss = await ev(() => [30, 45, 75].map((m) => { S.profile.sessionMinutes516 = m; const A = new Set(); schedule().forEach((k, i) => { if (k === 'full') shortday728.on(i, () => exerciseList(k)).forEach((x) => A.add(shortday728.area(x))); }); return ['legs', 'push', 'pull'].filter((x) => !A.has(x)).join('+'); }).join(''));
    assert.strictEqual(miss, '', 'Cheerleader, ' + e + ', ' + lv + ' misses ' + miss);
  }
  for (const c of [4, 8, 24]) { await t.reset(); await t.user({ ...B, goal: 'recomp', goal518: { dir: 'recomp', weeks: 12 }, age: '35', height: '172', weight: '165', sex: 'female', equipment: 'none', trainingGear: [], level680: 'some', coach: c }); assert(await ev(() => exerciseList('full').some((x) => /\brow\b/i.test(x))), 'a row with no equipment, coach ' + c); }
});
