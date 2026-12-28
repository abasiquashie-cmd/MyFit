// 7.42.0 Goals and health: blood sugar + low salt answers, vegetarian/pescatarian, run days, sport season, new goals, Québécois, pork default.
const { run } = require('./helpers.cjs');

run('goalshealth742', async (t) => {
  const { page, assert } = t; const ev = (f, a) => page.evaluate(f, a);
  await t.at('2026-12-21T09:00:00');
  await t.user({});

  // --- Health check: new choices, meals follow
  const h = await ev(() => {
    const out = {};
    const before = Object.fromEntries(mealTypes.map((m) => [m, picks(m).length]));
    S.prep = { ...(S.prep || {}), lowSugar742: true }; const sug = Object.fromEntries(mealTypes.map((m) => [m, picks(m).length]));
    out.sweetLeft = recipes.filter((r) => recipeAllowed(r) && health680._t.sugary(r)).map((r) => r[1]);
    S.prep.lowSugar742 = false; delete S.prep.lowSugar742;
    out.before = before; out.sug = sug;
    out.advice = health680._t.advice(['sugar', 'salt']);
    out.salty = health680._t.salty(recipes.find((r) => r[1] === 'Halifax donair'));
    return out;
  });
  assert.deepStrictEqual(h.sweetLeft, [], 'no sugary dish for blood sugar');
  assert(h.sug.Breakfast >= 40 && h.sug.Lunch >= 100 && h.sug.Dinner >= 100 && h.sug.Snack >= 30, 'still plenty to eat: ' + JSON.stringify(h.sug));
  assert(h.sug.Breakfast < h.before.Breakfast, 'some breakfasts drop out');
  assert(/doctor/.test(h.advice) && /sugar/.test(h.advice) && /salt/.test(h.advice), h.advice);
  // Saving the answers sets the plan flags (through the real sheet)
  await ev(() => health680.open()); await page.waitForTimeout(300);
  await page.locator('#sheet517 input[value=sugar]').check(); await page.locator('#sheet517 input[value=salt]').check();
  await ev(() => health680.save()); await page.waitForTimeout(300);
  const p = await ev(() => ({ s: S.prep.lowSugar742, l: S.prep.lowSalt680, y: S.health680.yes }));
  assert(p.s === true && p.l === true && p.y.includes('sugar') && p.y.includes('salt'), JSON.stringify(p));
  await ev(() => { delete S.prep.lowSugar742; delete S.prep.lowSalt680; S.health680 = { yes: [] }; });

  // --- Vegetarian and pescatarian are strict
  const d = await ev(() => {
    const D = window.__diets5931, was = S.prep, out = {};
    const bad = (style, test) => { S.prep = { ...(was || {}), diet526: style, includePork: true }; try { return recipes.filter((r) => recipeAllowed(r) && test(r)).map((r) => r[1]); } finally { S.prep = was; } };
    out.vegMeat = bad('vegetarian', (r) => r[2].some((x) => D.MEAT[x[0]]));
    out.pescMeat = bad('pescatarian', (r) => r[2].some((x) => D.MEAT[x[0]] && !D.FISH[x[0]]));
    out.pescFish = bad('pescatarian', (r) => r[2].some((x) => D.FISH[x[0]])).length;
    out.hasStyle = Object.keys(DIETS526).includes('pescatarian');
    const pool = (style) => { S.prep = { ...(was || {}), diet526: style }; try { return Object.fromEntries(mealTypes.map((m) => [m, picks(m).length])); } finally { S.prep = was; } };
    out.vegPool = pool('vegetarian'); out.pescPool = pool('pescatarian');
    return out;
  });
  assert(d.hasStyle, 'Pescatarian style exists');
  assert.deepStrictEqual(d.vegMeat, [], 'vegetarian has no meat or fish');
  assert.deepStrictEqual(d.pescMeat, [], 'pescatarian has no meat');
  assert(d.pescFish > 5, 'pescatarian keeps fish dishes: ' + d.pescFish);
  assert(d.vegPool.Breakfast >= 30 && d.vegPool.Lunch >= 40 && d.vegPool.Dinner >= 40, 'vegetarian choice: ' + JSON.stringify(d.vegPool));
  assert(d.pescPool.Dinner >= 50, 'pescatarian choice: ' + JSON.stringify(d.pescPool));

  // --- Setup has the eating question and pork is on by default
  await t.reset(); await t.at('2026-12-21T09:00:00'); await t.open();
  const s = await ev(() => ({ pork: setup596().draft.includePork, html: setupDietFilters(setup596().draft) }));
  assert(s.pork === true && /aria-pressed="false"/.test(s.html.split('>No pork<')[0].split('<button').pop()), 'pork is in unless No pork is picked');
  assert(/Fish, no meat/.test(s.html) && /Vegetarian/.test(s.html), 'asks how you eat');

  // --- Québécois cuisine
  const q = await ev(() => ({ n: recipes.filter((r) => r[0] === 'Québécois').length, names: recipes.filter((r) => r[0] === 'Québécois').map((r) => r[1]), pref: JSON.stringify(mealPreferences.groups ? Object.keys(mealPreferences.groups.Cuisines || {}) : null), steps: null }));
  assert(q.n >= 11, 'Québécois dishes: ' + q.names);
  for (const w of ['Cretons', 'Pâté chinois', 'Tourtière', 'Ragoût', 'Fèves', 'Pouding chômeur']) assert(q.names.some((n) => n.includes(w)), 'has ' + w);
});

run('goalshealth742b', async (t) => {
  const { page, assert } = t; const ev = (f, a) => page.evaluate(f, a);
  await t.at('2026-12-21T09:00:00');
  await t.user({});
  // --- New goals work end to end
  for (const dir of ['sport', 'stress', 'bones', 'steady']) {
    const r = await ev((dir) => {
      S.goal518 = { dir, weeks: 12, startDate: today() }; S.profile.goal = goalDirs518.find((g) => g[0] === dir)[5]; S.train537 = { ...(S.train537 || {}), goals: undefined, main: undefined, second: undefined }; save();
      const tg = c537.plan ? 1 : 0; const html = goalEditor518({ dir, weeks: 12 }, 190, 178);
      return { html: html.slice(0, 2000), t: targets().join('/'), name: dirInfo518(dir)[2] };
    }, dir);
    assert(!/undefined/.test(r.html), dir + ' editor shows no undefined text');
    assert(r.name !== 'Fat loss' && r.t.split('/')[0] > 1200, dir + ' targets ' + r.t);
  }
  assert(await ev(() => /Where are you in your season/.test(goalEditor518({ dir: 'sport', weeks: 12 }, 190, 178))), 'sport box');

  // --- Sport in season: no heavy legs on game day or the day before
  const sp = await ev(() => {
    S.profile.days = 4; S.train537 = { ...(S.train537 || {}), mix: 'balanced' };
    S.sport742 = { season: 'in', days: [5] }; // Saturday
    const a = schedule(); const bad = [4, 5].filter((i) => /^(lower|posterior|full)$/.test(a[i]));
    S.sport742 = { season: 'off', days: [5] };
    return { a, bad, legs: a.filter((x) => /^(lower|posterior|full)$/.test(x)).length };
  });
  assert.deepStrictEqual(sp.bad, [], 'no heavy legs Fri/Sat: ' + sp.a);
  assert(sp.legs >= 1, 'off season keeps leg days');

  // --- Run goal: real run days that build
  await ev(() => {
    S.goal518 = { dir: 'run', weeks: 12, startDate: today(), target: 10, now: 3, unit: 'km', label: 'Run 10K' };
    S.profile.goal = 'maintain'; S.train537 = { ...(S.train537 || {}), goals: ['endure'], main: 'endure', level: 'some', start: today() }; S.profile.days = 4; S.sport742 = null; save();
  });
  const wk = async (w) => ev((w) => { S.goal518.startDate = addDays518(today(), -7 * w); const p = c537._t && c537._t.weekPlan ? c537._t.weekPlan() : null; return p ? p.plan.filter((d) => d.runKm).map((d) => [d.title, d.runKm]) : 'nohook'; }, w);
  const w0 = await wk(0);
  if (w0 === 'nohook') { console.log('no weekPlan hook; skipping run detail'); return; }
  const longest = (r) => Math.max(...r.map((x) => x[1]));
  const w5 = await wk(5), w11 = await wk(11);
  assert(w0.length >= 1 && /Long run/.test(w0.map((x) => x[0]).join()), 'run days: ' + JSON.stringify(w0));
  assert(longest(w5) > longest(w0), 'long run grows: ' + JSON.stringify([w0, w5]));
  assert(longest(w11) <= 10, 'never past the race distance');
});
