// 7.6.3 Easy days (cardio and mobility days that aren't the week's planned cardio) are named by the coach, in their words.
const { run } = require('./helpers.cjs');
const U = { name: 'Dana', sex: 'female', age: '38', height: '170', weight: '200', days: 4, time: '18:00', equipment: 'gym', level680: 'beginner', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, otherTargets: [], coach: 16 };

run('easyday', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-23T09:00:00'); // Wednesday: an easy day
  await t.user(U);
  for (const [st, title, line] of [[1, 'Active recovery', /Rest days still have a plan/], [0, 'Recovery walk', /Recovery is where the muscle gets built/], [6, 'Slow and steady', /Let your body catch up/]]) {
    await page.evaluate((st) => { const p = coachPrefs(); p.auto = false; p.style = st; save(); tab = 'Workout'; render(); }, st);
    await page.waitForTimeout(300);
    const wo = await page.evaluate(() => document.querySelector('#app .rd-session').innerText);
    assert(wo.includes(title) && line.test(wo), 'Workout card: ' + wo);
    await page.evaluate(() => { tab = 'Home'; render(); }); await page.waitForTimeout(300);
    assert((await t.text()).includes(title), 'Today card names the easy day');
  }
  // the planned cardio day keeps its name; the plan page counts easy days
  const tue = await page.evaluate(() => { const p = coachPrefs(); p.style = 1; save(); return coachMoves760.easyTitle('2026-12-24'); });
  assert(tue === null, 'Thursday is the planned cardio day');
  await page.evaluate(() => coachPlan740.open()); await page.waitForTimeout(300);
  const txt = await t.text();
  assert(/Thursday: Cardio & mobility/.test(txt) && /Wednesday: Active recovery/.test(txt), 'plan page week');
  assert(/3 strength days, 1 cardio day, 2 easy days and 1 rest day/.test(txt), 'plan page count');
  await t.noErrors();
});
