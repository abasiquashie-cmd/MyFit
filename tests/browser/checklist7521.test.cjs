// 7.52.1 what the Android checklist turned up: taps in the recommended tour, the practice day, a goal that is too fast, setup's
// two Backs, an easier session before a reminder, and reopening the app during a workout.
const { run } = require('./helpers.cjs');

const quiet = () => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; save(); render(); };

run('checklist7521', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  page.setDefaultTimeout(6000); await page.setViewportSize({ width: 412, height: 780 });

  /* ---------- setup's goals ---------- */
  await t.at('2026-12-30T10:00:00'); await t.open();
  const goals = async () => {
    await ev(() => { document.querySelector('.arrival')?.remove(); const s = setup596(); Object.assign(s.draft, { name: 'Tess', age: '35', height: '165', weight: '185', sex: 'female', activity: '1.375', goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, otherTargets: [], openTarget: 'cut' }); s.step = 2; tab = 'Home'; save(); render(); });
    await wait(300);
  };
  const target = page.locator('input[onchange*="0,\'target\'"]'), on = page.locator('.orientation-shell button, #app button');
  const cont = page.locator('.secretary-buttons button', { hasText: /^Continue/ });
  const plan = () => ev(() => { const s = setup596(); return [s.step, s.draft.goal518.target, s.draft.goal518.weeks]; });

  // the tap right after typing counts: a number of weeks, a pull-down, Continue
  await goals(); await target.tap(); await page.keyboard.type('145'); await on.filter({ hasText: /^8 wks$/ }).first().tap(); await wait(400);
  assert.deepStrictEqual(await plan(), [2, 145, 8]);
  assert.strictEqual(await page.locator('.chips518 .on').first().innerText(), '8 wks', 'the weeks that were tapped are lit');
  // Continue goes back up to the goal, with the reason and the ways out on the screen and nothing over them
  await cont.tap(); await wait(400);
  assert.strictEqual((await plan())[0], 2, 'too fast: it stays on the goals');
  const shown = await ev(() => ['.say518.warn', '.fix747 button:first-child', '.fix747 button:last-child', '.two518'].map((q) => { const e = document.querySelector('#app ' + q), r = e.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.top >= 0 && r.bottom <= innerHeight && (x === e || e.contains(x)); }));
  assert.deepStrictEqual(shown, [true, true, true, true], 'the warning, both suggestions and the numbers can be seen');
  await page.locator('.fix747 button').first().tap(); await wait(300);
  assert((await plan())[2] > 24, 'one tap uses the realistic date'); await cont.tap(); await wait(400);
  assert.notStrictEqual((await plan())[0], 2, 'and then setup goes on');
  // a mistake with no one-tap way out still gets its message
  await goals(); await target.tap(); await page.keyboard.type('200'); await cont.tap(); await wait(400);
  assert.strictEqual((await plan())[0], 2); await page.locator('button:visible', { hasText: /^OK$/ }).tap();
  await goals(); await target.tap(); await page.keyboard.type('165'); await page.locator('#app summary', { hasText: 'Training focus' }).tap(); await wait(400);
  assert(await ev(() => [...document.querySelectorAll('#app details')].find((d) => /^Training focus/.test(d.innerText)).open), 'a pull-down opens on the first tap');
  await goals(); await target.tap(); await page.keyboard.type('165'); await cont.tap(); await wait(500);
  assert.notStrictEqual((await plan())[0], 2, 'Continue works on the first tap');
  // only one Back on the page
  await goals(); assert.deepStrictEqual(await page.locator('.bm710-seg button').allInnerTexts(), ['Front view', 'Back view']);
  assert.strictEqual(await on.filter({ hasText: /^\W*Back$/ }).evaluateAll((l) => new Set(l.filter((e) => e.checkVisibility())).size), 1);
  // the same box on the Goals page
  await t.reset(); await t.user({ coach: 16 }); await ev(quiet); await ev(() => { openMainTab('Goals'); startGoalEdit518(); goalCommit518({ dir: 'cut', weeks: 16 }); }); await wait(400);
  await page.locator('input[onchange*="goalSet518(\'target\'"]').tap(); await page.keyboard.type('170'); await page.locator('#app button', { hasText: /^24 wks$/ }).tap(); await wait(400);
  assert.deepStrictEqual(await ev(() => [goalDraft518.target, goalDraft518.weeks]), [170, 24]);

  /* ---------- an easier session comes before a check-in ---------- */
  await t.reset(); await t.at('2026-12-29T12:40:00'); await t.user({ coach: 16 }); await ev(quiet); await t.tab('Home'); await wait(300);
  // on a busy computer the reminder had its turn before the app was opened again, and it comes once: start with it still to come
  await ev(() => { if (!openCheckin514) { delete S.checkin514; save(); } openCheckin514 = dueCheckin514() || openCheckin514; render(); }); await wait(200);
  const card = page.locator('#app .nd714');
  assert(/If you ate/.test(await card.innerText()), 'the meal reminder shows on an ordinary day');
  await t.tab('Coach'); await page.locator('#app button:visible', { hasText: /^Check in$/ }).first().click(); await page.locator('button:visible', { hasText: /Drained/ }).first().click(); await wait(300);
  const saved = page.locator('#sheet517 button:visible', { hasText: /^(Save|Done)/ }); if (await saved.count()) await saved.first().click();
  await ev(() => closeSheet517()); await t.tab('Home'); await wait(300);
  assert.strictEqual(await card.count(), 1, 'one card'); assert(/You checked in drained/.test(await card.innerText()), await card.innerText());
  await card.locator('button', { hasText: 'Lighter session' }).click(); await wait(300);
  assert(/If you ate/.test(await card.innerText()), 'then the reminder has its turn');

  /* ---------- the tour ---------- */
  await t.reset(); await t.at('2026-12-30T12:40:00'); await t.user({ coach: 16 }); await ev(quiet); await t.tab('Home');
  const begin = async () => { await ev(() => mayaTour732.start()); await page.locator('#mt-choice button', { hasText: 'Show me everything' }).click(); await wait(300); };
  await begin(); assert.strictEqual(await page.locator('#mt-note').isVisible(), false, 'nothing logged, nothing to explain'); await page.locator('#mt-close').click(); await wait(200);
  await page.locator('#rdNext button', { hasText: 'I ate this' }).click(); await wait(300);
  const before = await ev(() => JSON.stringify(S)); await begin();
  assert(/logged today is safe/.test(await page.locator('#mt-note').innerText()), 'the practice day is explained');
  for (const key of ['ate', 'swap', 'water']) {
    for (let i = 0; i < 20 && (await ev(() => mayaTour732.state().key)) !== key; i++) { await page.locator('#mt-forward').click(); await wait(40); }
    await page.waitForFunction(() => !document.getElementById('mt-spot').hidden && document.getElementById('mt-spot').dataset.box);
    const b = await page.locator('#mt-spot').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await wait(200);
    assert(await ev(() => mayaTour732.state().after), key + ': the tap works at once, not two seconds later');
    if (key === 'ate') { const n = await ev(() => S.meals[today()].length); await wait(2100); assert.strictEqual(await ev(() => S.meals[today()].length), n, 'one tap is one meal'); }
  }
  assert.strictEqual(await page.locator('#mt-note').isVisible(), false, 'said once');
  const water = await ev(() => waterToday()); await wait(2100); assert.strictEqual(await ev(() => waterToday()), water, 'and the tour does not tap it again');
  await page.locator('#mt-close').click(); await wait(300); assert.strictEqual(await ev(() => JSON.stringify(S)), before, 'the real day is back');

  /* ---------- reopening during a workout ---------- */
  await t.reset(); await t.at('2026-12-29T17:05:00'); await t.user({ coach: 16 }); await ev(quiet);
  const covered = () => ev(() => document.documentElement.classList.contains('opening'));
  await page.addInitScript(() => { window.__first = []; const f = () => { const p = document.getElementById('entryPanel'); if (document.body && !document.documentElement.classList.contains('opening')) window.__first.push(p ? (p.dataset.lqf && document.body.classList.contains('lq-live') ? 'workout' : 'old workout') : 'page'); requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await page.reload(); await page.waitForFunction(() => window.session552 && document.getElementById('rdNext')); await page.waitForFunction(() => !document.documentElement.classList.contains('opening'));
  const live = () => ev(() => { S.gym695 = { warm: today() }; save(); tab = 'Home'; entryMode = 'live'; entryWorkout = workout(); entryExercise = livePlan()[0][0]; render(); });
  await live(); await wait(500); await page.reload(); await page.waitForFunction(() => document.querySelector('#entryPanel.lqf') && !document.documentElement.classList.contains('opening'));
  await wait(400);
  assert.deepStrictEqual(await ev(() => [...new Set(window.__first)]), ['workout'], 'nothing but the workout is shown');
  // a workout left before midnight isn't reopened, and the page doesn't stay covered
  await ev(() => { const k = session552._key, s = JSON.parse(localStorage.getItem(k)); entryMode = ''; render(); s.d = '2026-12-28'; window.addEventListener('pagehide', () => localStorage.setItem(k, JSON.stringify(s))); });
  await page.reload(); await page.waitForFunction(() => document.getElementById('rdNext') && !document.documentElement.classList.contains('opening')); assert.strictEqual(await ev(() => entryMode), '');
  t.noErrors ? t.noErrors() : assert.deepStrictEqual(t.errors, []);
});
