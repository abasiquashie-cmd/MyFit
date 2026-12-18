// The app opens for a new visitor, setup finishes, and every main tab draws without errors or sideways scrolling.
const { run } = require('./helpers.cjs');

run('app', async (t) => {
  const { page, assert } = t;
  await t.at('2026-12-17T10:00:00');
  await t.open();
  assert(await page.locator('.orientation-shell').count(), 'a new visitor starts in setup');

  await t.user();
  for (const name of ['Home', 'Food', 'Workout', 'Coach', 'Planner', 'Profile']) {
    await t.tab(name);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert(wide <= 1, `${name}: nothing runs off the side (${wide}px)`);
    assert((await t.text()).length > 200, `${name}: has content`);
  }
  await t.tab('Profile');
  assert(/5′10″ · 185 lb/.test(await t.text()), 'profile card shows height in feet and inches');
  await page.setViewportSize({ width: 1440, height: 900 });
  await t.tab('Home');
  assert(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, 'desktop width');
});
