// 7.54.0 Time to change exercises: a longer countdown after the last set, and warm-up sets shown one at a time.
const { run } = require('./helpers.cjs');

run('betweenlifts', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), sec = () => ev(() => Math.round((restUntil - Date.now()) / 1000));
  page.setDefaultTimeout(6000);
  const PLAN = [['Barbell bench press', '3', '6–8'], ['Barbell bench press back-off sets', '1', '8–10'], ['Dumbbell bench press', '2', '8–10'], ['Dumbbell lateral raise', '2', '12–15'], ['Leg press', '2', '8–12'], ['Plank', '2', '30 sec'], ['Hammer curl', '2', '10–12']];
  const txt = (s) => ev((s) => { const e = [...document.querySelectorAll('#entryPanel ' + s)].find((x) => x.getClientRects().length); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, s);
  await t.at('2026-12-28T17:30:00'); await t.user({ coach: 16, sex: 'male' });
  await page.clock.setSystemTime(new Date('2026-12-28T17:30:00')); // the countdown needs a clock that moves
  const start = async () => { await ev(() => { entryMode = ''; tab = 'Workout'; render(); entryStart('live'); tab = 'Home'; render(); }); await t.pastWarm(true); await page.waitForTimeout(500); };
  await ev((pl) => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; livePlan = window.livePlan = () => pl; S.setDetails = S.setDetails || {}; const d = '2026-12-21|'; S.setDetails[d + 'Barbell bench press'] = [{ load: 185, reps: 8, effort: 7 }]; S.setDetails[d + 'Dumbbell bench press'] = [{ load: 60, reps: 9, effort: 7 }]; S.setDetails[d + 'Leg press'] = [{ load: 200, reps: 10, effort: 7 }]; S.setDetails[d + 'Hammer curl'] = [{ load: 40, reps: 10, effort: 7 }]; save(); }, PLAN);
  await start();

  // The first lift opens on its warm-up: what to lift, one button, and the reps wait
  assert(/^Warm-up 1 of \d Empty bar × 10 No plates A light set to get you ready for \d+ lb\. Done Skip warm-up Change weight$/.test(await txt('.lq-wstep')), await txt('.lq-wstep'));
  assert.strictEqual(await txt('.lq-sets'), 'Warm-up Set 1 185×8 Set 2 – Set 3 –'); assert.strictEqual(await txt('.lq-sets .now'), 'Warm-up');
  assert(!(await txt('.lq-chips')) && !(await txt('.lq-weight')), 'one thing to do'); assert(/Effort 2$/.test(await txt('.lq-coach')), 'the coach talks about the warm-up');
  const n = +(await txt('.lq-wstep .t')).slice(-1), aim = await ev(() => +document.getElementById('entryLoad').value);
  // the real weight can still be changed, and the warm-up follows it
  await page.locator('[data-wu="weight"]').click(); await page.locator('.lq-step').last().click(); await page.waitForTimeout(100);
  assert((await txt('.lq-wstep')).includes('for ' + (aim + 5) + ' lb'), await txt('.lq-wstep')); await page.locator('.lq-step').first().click(); await page.locator('[data-wu="weight"]').click(); assert(!(await txt('.lq-weight')));
  // a double tap is one warm-up; a short rest starts; the last one can be taken back
  await page.locator('[data-wu="done"]').dblclick(); await page.waitForTimeout(800);
  assert.strictEqual(await txt('.lq-wstep .t'), 'Warm-up 2 of ' + n); assert(/^Rest ([01]:\d\d) \1 \+30 s Skip$/.test(await txt('.lq-after')), await txt('.lq-after')); assert((await sec()) <= 60); assert(!(await txt('.lq-move')), 'a warm-up is not a change of exercise');
  await page.locator('[data-wu="undo"]').click(); await page.waitForTimeout(800); assert.strictEqual(await txt('.lq-wstep .t'), 'Warm-up 1 of ' + n); assert((await sec()) <= 0);
  for (let i = 0; i < n; i++) { if (i === n - 1) assert((await txt('.lq-wstep')).includes('One light set, then Set 1 at ' + aim + ' lb.'), await txt('.lq-wstep')); await page.locator('[data-wu="done"]').click(); await page.waitForTimeout(800); }
  assert(!(await txt('.lq-wstep'))); assert.strictEqual(await txt('.lq-sets'), '✓ Warm-up Set 1 185×8 Set 2 – Set 3 –'); assert.strictEqual(await txt('.lq-sets .now'), 'Set 1 185×8'); assert(await txt('.lq-chips'), 'now the reps'); assert.strictEqual(await txt('.lq-warm summary'), 'Warm-up sets ' + n + ' done');
  assert.deepStrictEqual(await ev((n) => [S.warmup693[today() + '|Barbell bench press'].length === n, (S.setDetails[today() + '|Barbell bench press'] || []).length], n), [true, 0], 'kept apart from the real sets');

  // Between sets: the normal rest. After the last set, back-off sets on the same bar keep it too.
  const set = async () => { await page.locator('.lq-chips .on').click(); await page.waitForTimeout(800); };
  await set(); const rest = await sec(); assert(rest >= 45 && rest <= 180 && /^Rest /.test(await txt('.lq-after'))); assert(!(await txt('.lq-sets')).includes('Warm-up'));
  await set(); await set(); await page.waitForTimeout(1200);
  assert.strictEqual(await ev(() => entryExercise), 'Barbell bench press back-off sets'); assert((await sec()) <= rest); assert(!(await txt('.lq-move')), 'the same bar: nothing to wipe down yet'); assert(!(await txt('.lq-wstep')));

  // On to other equipment: 3 minutes in a gym, with a minute more or "I'm ready"
  await set(); await page.waitForTimeout(1200); assert.strictEqual(await ev(() => entryExercise), 'Dumbbell bench press');
  assert(/^[23]:\d\d to wipe down and move \+1 min I’m ready$/.test(await txt('.lq-move')), await txt('.lq-move')); let s0 = await sec(); assert(s0 > 170 && s0 <= 180, 'about 3 minutes: ' + s0);
  assert(!/Rest/.test(await txt('.lq-after')), 'one clock'); assert(/^Warm-up set 45 lb × 5 in each hand One light set, then Set 1 at \d+ lb\./.test(await txt('.lq-wstep')), 'the chest is warm, so one lighter set: ' + await txt('.lq-wstep'));
  await page.locator('.lq-move button', { hasText: '+1 min' }).click(); assert((await sec()) > s0 + 55, 'a minute more');
  // it is still there after closing the app
  await page.reload(); await page.waitForTimeout(1500); await ev((pl) => { livePlan = window.livePlan = () => pl; entryExercise = 'Dumbbell bench press'; render(); }, PLAN); await page.waitForTimeout(500);
  assert(/^3:\d\d to wipe down and move/.test(await txt('.lq-move')), 'after reopening: ' + await txt('.lq-move'));
  await page.locator('.lq-go').click(); await page.waitForTimeout(200); assert(!(await txt('.lq-move')) && (await sec()) <= 0, 'ready');
  await page.locator('[data-wu="skip"]').click(); await page.waitForTimeout(800); assert(!(await txt('.lq-wstep')) && !!(await txt('.lq-chips'))); assert.strictEqual(await txt('.lq-warm summary'), 'Warm-up sets skipped');
  await page.locator('.lq-warm summary').click(); assert(await page.locator('.lq-warm button.wu693').count() > 0, 'still there if you change your mind'); await page.locator('.lq-warm summary').click();

  // "All done" used to give no time at all. A small move on a part that is warm has no warm-up in the way.
  await page.locator('.lq-all').click(); await page.waitForTimeout(2300); assert.strictEqual(await ev(() => entryExercise), 'Dumbbell lateral raise'); s0 = await sec(); assert(s0 > 165 && s0 <= 180, 'after All done: ' + s0); assert(!(await txt('.lq-wstep')));
  // going to another exercise yourself while you rest between sets
  await set(); assert((await sec()) <= 90); await page.locator('.lq-at').click(); await page.locator('.lq-list button', { hasText: 'Leg press' }).click(); await page.waitForTimeout(400); s0 = await sec(); assert(s0 > 165 && s0 <= 180, 'your own choice: ' + s0);
  assert(/^Warm-up 1 of 2/.test(await txt('.lq-wstep')), 'legs are new today'); // logging a warm-up means you have arrived
  await page.locator('[data-wu="done"]').click(); await page.waitForTimeout(800); assert(!(await txt('.lq-move')) && (await sec()) <= 60);

  // The setting is under More; it counts now, and for the plan from tomorrow
  await page.locator('.lq-morebtn').click(); await page.locator('.lq-gap button', { hasText: '5 min' }).click();
  assert.deepStrictEqual(await ev(() => [changeover754.mins(), changeover754.mins(true)]), [5, 3]); await t.at('2026-12-29T17:30:00'); assert.strictEqual(await ev(() => changeover754.mins(true)), 5); await t.at('2026-12-28T17:40:00'); await page.clock.setSystemTime(new Date('2026-12-28T17:40:00'));
  await page.locator('.lq-gap button', { hasText: 'Keep them folded' }).click(); await page.locator('.lq-x').click(); await page.waitForTimeout(200); assert(!(await txt('.lq-wstep')) && !!(await txt('.lq-chips')), 'folded');
  await page.locator('.lq-morebtn').click(); await page.locator('.lq-gap button', { hasText: 'Show them first' }).click(); await page.locator('.lq-x').click(); assert(/^Warm-up 2 of 2/.test(await txt('.lq-wstep')));
  // planks: the countdown shows before and after a timed exercise
  await page.locator('.lq-all').click(); await page.waitForTimeout(2300); await ev(() => { chooseLiveExercise('Plank'); }); await page.waitForTimeout(300); assert(/to wipe down and move/.test(await txt('.lq-move')), 'before a plank');
  await ev(() => { restUntil = 0; logTimedRound(1); }); await page.waitForTimeout(300); assert((await sec()) <= 0); await ev(() => logTimedRound(1)); await page.waitForTimeout(500); assert(/to wipe down and move/.test(await txt('.lq-move')), 'after a plank'); assert((await sec()) > 290);
  // the end: the usual beeps, then the card goes, and a tap in that moment doesn't log a set
  await ev(() => { warmstep754.skip('Hammer curl'); chooseLiveExercise('Hammer curl'); }); await page.waitForTimeout(800);
  await ev(() => { window.__b = []; timer551._t.beep = (f) => __b.push(f); restUntil = Date.now() + 1200; }); const gone = await ev(() => new Promise((ok) => { const id = setInterval(() => { const m = document.querySelector('.lq-move'); if (m.hidden) { clearInterval(id); const b = document.querySelector('.lq-chips .on'), k = today() + '|' + entryExercise, was = (S.setDetails[k] || []).length; b.click(); setTimeout(() => ok([(S.setDetails[k] || []).length - was, __b.slice(-1)[0]]), 400); } }, 20); }));
  assert.deepStrictEqual(gone, [0, 880]);

  // At home there is nothing to wipe down
  await ev(() => { delete S.change754; S.profile.trainingEquipment = { ...(S.profile.trainingEquipment || {}), location: 'home' }; }); assert.strictEqual(await ev(() => changeover754.mins()), 2);
  await ev(() => { chooseLiveExercise('Dumbbell lateral raise'); }); await page.waitForTimeout(800); await page.locator('.lq-chips .on').click(); await page.waitForTimeout(500); assert(/^[12]:\d\d to set up the next one/.test(await txt('.lq-move')), await txt('.lq-move'));

  // Plans leave room for it: never much over the time picked, and still the same parts of the body
  await ev(() => { delete S.profile.trainingEquipment; entryMode = ''; delete S.warm754; render(); }); const over = await ev(() => { const o = []; for (const st of [0, 1, 3, 4]) { const c = coachPrefs(); c.auto = false; c.style = st; for (const m of [30, 60, 90]) { setSessionMinutes516(m); for (const k of ['push', 'pull', 'lower', 'full']) { const l = exerciseList(k), r = changeover754.real(l) + fuller539.extras(k, true); if (r > m + 4.5 || fuller539.minutes(k) < Math.floor(r) - 1) o.push([st, m, k, r, fuller539.minutes(k)]); } } } return o; }); assert.deepStrictEqual(over, []);

  // The form for a past workout says what the weight means
  await ev(() => { closeSheet517(); tab = 'Workout'; render(); entryStart('past'); }); await page.waitForTimeout(300);
  const labels = await ev(() => { const o = {}; for (const [n, w] of [['Dumbbell bench press', 0], ['Barbell bench press', 0], ['Leg press', 0]]) o[n] = liveQuick725.weightWord(n); return [o, [...document.querySelectorAll('#entryPanel label')].map((l) => l.firstChild.textContent.trim())]; });
  assert.deepStrictEqual(labels[0], { 'Dumbbell bench press': 'Weight in each hand (lb)', 'Barbell bench press': 'Total with the bar (lb)', 'Leg press': 'Weight (lb)' }); assert(labels[1].includes('How many sets'), labels[1].join());
});
