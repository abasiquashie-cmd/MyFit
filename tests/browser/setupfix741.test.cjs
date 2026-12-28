// 7.41.0 Setup that listens: blank starts, Home / Home gym presets, Continue waits for choices, cardio matches the gear, My Gym saves by itself.
const { run } = require('./helpers.cjs');

run('setupfix741', async (t) => {
  const { page, assert } = t; const ev = (f, a) => page.evaluate(f, a);
  await t.at('2026-12-21T09:00:00'); await t.open();

  // Nothing is guessed
  const d = await ev(() => { const x = setup596().draft; return { sex: x.sex, equipment: x.equipment, days: x.days, duration: x.duration, gear: x.trainingGear }; });
  assert.deepStrictEqual(d, { sex: '', equipment: '', days: 3, duration: 40, gear: undefined });
  await page.locator('.arrival .begin').click(); await page.waitForTimeout(400);
  await ev(() => { Object.assign(setup596().draft, { name: 'Sam', age: '34', height: '178', weight: '190' }); });
  await ev(() => orientationMove(1)); await page.waitForTimeout(200);
  assert(/choose the sex/.test(await t.text()) && (await ev(() => setup596().step)) === 3, 'Continue waits for sex');
  await page.locator('button', { hasText: 'OK' }).last().click();
  await ev(() => { setupField596('sex', 'female'); setupGo596(5); }); await page.waitForTimeout(300);
  assert.strictEqual(await page.locator('[data-training-gear]:checked').count(), 0, 'no equipment ticked');
  assert.strictEqual(await ev(() => document.querySelector('#trainingLocation').value), '', 'no place chosen');
  await ev(() => orientationMove(1)); assert(/where you train/.test(await t.text()), 'asks where you train');
  await page.locator('button', { hasText: 'OK' }).last().click();
  await page.selectOption('#trainingLocation', 'home'); await page.waitForTimeout(200);
  assert.deepStrictEqual(await ev(() => [...document.querySelectorAll('[data-training-gear]:checked')].map((x) => x.value)), ['dumbbells', 'bands'], 'Home ticks a small set');
  await page.selectOption('#trainingLocation', 'homegym'); await page.waitForTimeout(200);
  assert.deepStrictEqual(await ev(() => [...document.querySelectorAll('[data-training-gear]:checked')].map((x) => x.value)), ['dumbbells', 'bands', 'bench', 'barbell', 'pullup'], 'Home gym adds barbell, rack and bench');
  await ev(() => orientationMove(1)); assert(/how long you have been training/.test(await t.text()), 'asks training experience');
  await page.locator('button', { hasText: 'OK' }).last().click();
  // The coach is not recommended until that is answered
  await ev(() => setupGo596(0)); await page.waitForTimeout(400);
  assert.strictEqual(await page.locator('.cr750').count(), 0, 'no recommendation yet');
  await ev(() => { setupField596('level680', 'beginner'); render(); }); await page.waitForTimeout(400);
  assert.strictEqual(await page.locator('.cr750').count(), 1, 'recommended once answered');

  // Home with no gear: no machines or pool
  await t.reset(); await t.at('2026-12-21T09:00:00');
  await t.user({ equipment: 'none', trainingGear: [], name: 'Home Person' });
  await ev(() => c537.cardio()); await page.waitForTimeout(400);
  let sheet = await ev(() => document.querySelector('#sheet517').innerText);
  assert(/Brisk walk/.test(sheet) && /Stair climbing/.test(sheet), 'walking and stairs stay');
  assert(!/Bike \(stationary\)|Rowing machine|Treadmill|Elliptical|Swimming|Spin class/.test(sheet), 'no machines or pool without gear: ' + sheet.slice(0, 300));
  // ... until they own them
  await ev(() => { closeSheet517(); saveProfile({ ...S.profile, trainingEquipment: normalizeGym('home', ['dumbbells', 'cardio', 'pool'], [], '') }); render(); });
  await ev(() => c537.cardio()); await page.waitForTimeout(400);
  sheet = await ev(() => document.querySelector('#sheet517').innerText);
  assert(/Bike \(stationary\)/.test(sheet) && /Swimming/.test(sheet), 'a cardio machine and a pool bring them back');
  await ev(() => closeSheet517());

  // My Gym saves by itself
  await ev(() => { tab = 'Profile'; render(); profileSection598('Gym'); }); await page.waitForTimeout(400);
  assert.strictEqual(await page.locator('button', { hasText: 'Save My Gym' }).count(), 0, 'no Save button');
  await page.locator('[data-training-gear][value="kettlebell"]').check(); await page.waitForTimeout(900);
  assert(await ev(() => S.profile.trainingEquipment.gear.includes('kettlebell')), 'saved without a button');
  assert(/Saved/.test(await page.locator('#gymAuto741').innerText()), 'and says so');
  await page.selectOption('#trainingLocation', 'none'); await page.waitForTimeout(900);
  assert.deepStrictEqual(await ev(() => [S.profile.trainingEquipment.location, S.profile.trainingEquipment.gear]), ['none', []], 'a new place saves its set');

  // 7.41.1 a visible "Saved" message, and a rest day swapped to Cardio and mobility becomes a cardio day you can start
  assert.strictEqual(await ev(() => !!document.querySelector('#gymToast741') && !document.querySelector('#gymToast741').hidden), true, 'a floating Saved message');
  await t.reset(); await t.at('2026-12-27T14:00:00'); await t.user({ name: 'Rest Swap', sex: 'male', equipment: 'gym', days: 4 });
  await ev(() => restday620.pick('mobility')); await page.waitForTimeout(500);
  assert.strictEqual(await ev(() => c537._t.weekPlan().plan[6].main), 'C', 'the swapped day is a cardio day');
  assert.strictEqual(await page.locator(':is(.rd-today-wo, .wn-wo) .rd-primary').innerText(), 'Start', 'with a Start button');
  await page.locator(':is(.rd-today-wo, .wn-wo) .rd-primary').click(); await page.waitForTimeout(500);
  assert(/Target minutes/.test(await ev(() => document.querySelector('#sheet517').innerText)), 'that opens the cardio session');
});
