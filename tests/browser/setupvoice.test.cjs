// 7.32.0 Setup lines with new words and no recording yet: shown, never played as the old recording. And the one-time body focus card.
const { run } = require('./helpers.cjs');
run('setupvoice', async (t) => {
  const { page, assert } = t;
  page.setDefaultTimeout(8000);
  await page.addInitScript(() => {
    window.__played = []; window.__spoke = 0;
    HTMLMediaElement.prototype.play = function () { if (!/^data:/.test(this.src)) window.__played.push(this.src); return Promise.resolve(); };
    try { speechSynthesis.speak = () => { window.__spoke++; }; } catch (e) { }
  });
  await t.at('2026-12-21T11:30:00'); await t.open(); await page.waitForTimeout(600);
  const welcome = await page.locator('.entry-copy > p').textContent();
  assert(/lose weight, tone up/.test(welcome), 'Maya’s welcome is on screen in the new words');
  assert(await page.evaluate(() => window.__played.length === 0), 'the old welcome is not played');

  const steps = [[3, false, /At the Front Desk, My activity/], [2, false, /body map/], [5, false, /tell us where you train/], [4, false, /First, tell us about any allergies/], [0, false, /how much coaching you want/]];
  for (const [step, recorded, words] of steps) {
    await page.evaluate((s) => {
      document.querySelector('.arrival')?.remove(); window.__played = []; window.__spoke = 0;
      setupField596('secretaryMode', 'voice'); Object.assign(setup596().draft, { name: 'Sam', age: '30', height: '170', weight: '160' }); setupGo596(s);
    }, step);
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const b = document.querySelector('#app button[onclick^="speakSecretary(orientationInstructions["]');
      return { played: window.__played.length, spoke: window.__spoke, hear: !!b && b.offsetWidth > 0, open: !!document.querySelector('.sl684-maya[open]'), words: orientationInstructions[setup596().step], shown: document.querySelector('#app .host-message').textContent };
    });
    assert(words.test(r.words) && words.test(r.shown), 'step ' + step + ' has the script’s words');
    assert(r.hear === recorded, 'step ' + step + (recorded ? ' keeps' : ' has no') + ' Hear Maya button');
    assert(r.open === false, 'step ' + step + ' folds the rest of her words until tapped (7.41.0), recorded or not');
    assert(recorded ? r.played > 0 : r.played === 0 && r.spoke === 0, 'step ' + step + (recorded ? ' plays her recording' : ' stays silent'));
  }

  /* the tour starts by itself after setup */
  const finish = async (tour) => {
    await t.reset(); await t.open();
    await page.evaluate(() => {
      const s = setup596(); document.querySelector('.arrival')?.remove();
      Object.assign(s.draft, { coach: 16, goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, name: 'Sam', age: '32', height: '178', weight: '185', sex: 'female', activity: '1.5', days: 5, time: '05:15', duration: 60, equipment: 'gym', budget: '', diet: '', limitations: '',
        health680: ['preg'], care686: { preg: 'bf' }, level680: 'adv', wake5924: '04:45', bed5924: '21:00', own7240: { breakfast: '06:40', lunch: '12:20', dinner: '18:10' } });
      setupFinish596();
    });
    await page.locator('#mt-choice').waitFor();
    if (tour) {
      await page.locator('#mt-choice button', { hasText: 'Show me everything' }).click(); await page.waitForTimeout(400);
      for (let i = 0; i < 6; i++) { await page.locator('#mt-forward').click(); await page.waitForTimeout(120); }
      await page.locator('#mt-close').click();
    } else { await page.locator('#mt-choice button', { hasText: 'Skip the tour' }).click(); await page.locator('#mt-choice button', { hasText: 'Skip for now' }).click(); }
    await page.waitForTimeout(200);
    return page.evaluate(() => { const d = JSON.parse(localStorage.getItem('myfit-v1')); return { health: d.health680, care: d.care686, train: d.train537, myday: d.myday5924, water: d.water, meals: d.meals, sets: d.setDetails, all: JSON.stringify(d) }; });
  };
  const toured = await finish(true), skipped = await finish(false);
  assert(/preg/.test(JSON.stringify(toured.health)) && toured.care.preg === 'bf' && toured.train.level, 'the health answers from setup are kept');
  assert(/12:20/.test(toured.all) && /04:45/.test(toured.all), 'and so are the wake-up and meal times');
  for (const k of ['health', 'care', 'train', 'myday', 'water', 'meals', 'sets']) assert.deepStrictEqual(toured[k], skipped[k], 'taking the tour changes nothing in ' + k);
  assert(await page.evaluate(() => setup596().completed && tab === 'Home' && !document.getElementById('mt-root')), 'skipping lands on Today');

  /* the body focus card: not for people who have just seen the map in setup */
  await t.reset(); await t.user({ coach: 16 }); await page.evaluate(() => writeProfilePreference('myfit-tour', 'done')); // the doctor warning of the profile above takes the card's place
  const card = () => page.evaluate(() => { tab = 'Home'; render(); const c = document.querySelector('.nd714[data-key="focus:map"]'); return c ? c.textContent : ''; });
  assert(await card() === '', 'no card right after setup');
  const forget = (day) => page.evaluate((d) => { S.nudge714 = { kitchen: 1, look: 1 }; openCheckin514 = null; checkins514().done = { meal0: 1, meal1: 1, meal2: 1, meal3: 1, workout: 1, morning: 1 }; save(); }, day); // a check-in that is due goes first (7.53.0: from the first screen on)
  await forget();
  assert(/work on\?.*See body map.*Not now/.test(await card()), 'people who set up earlier see it once');
  assert(await card() !== '', 'it stays for the day');
  await page.clock.setFixedTime(new Date('2026-12-22T11:30:00')); 
  assert(await card() === '', 'and is gone the next day');
  await forget(); await card();
  await page.locator('.nd714 .rd-primary').click(); await page.waitForTimeout(300);
  assert(await page.locator('.bm710-svg').first().isVisible(), 'it opens the body map');
  await page.evaluate(() => closeSheet517());
  assert(await card() === '', 'opening it is enough');
  await forget(); await card();
  await page.locator('.nd714 .rd-secondary').click();
  assert(await card() === '', 'so is Not now');
  await forget(); await page.evaluate(() => { S.bodyFocus700 = { parts: { shoulders: 'build' } }; save(); });
  assert(await card() === '', 'people who already picked an area do not get it');

  /* Planner: Recipes opens the recipes from every part */
  for (const from of ['Workouts', 'Groceries', 'Meals']) {
    await page.evaluate((a) => { tab = 'Planner'; render(); openPlannerSection517(a); }, from); await page.waitForTimeout(250);
    await page.locator('#app .rd-seg button', { hasText: 'Recipes' }).click(); await page.waitForTimeout(350);
    assert(await page.evaluate(() => !!document.querySelector('#app .rx .rx-card') && !/Workout schedule/i.test(document.getElementById('app').innerText)), 'Recipes opens from ' + from);
  }
});
