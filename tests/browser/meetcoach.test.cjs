// 7.36.0: tapping a coach opens their card, says Selected, and they introduce themselves in their own recorded voice.
const { run } = require('./helpers.cjs');
const fs = require('node:fs'), path = require('node:path');

run('meetcoach', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms);
  page.setDefaultTimeout(8000);
  await t.at('2026-12-23T09:00:00'); await t.open();
  const step = () => ev(() => { Object.assign(setup596().draft, { goal: 'bulk', goal518: { dir: 'strong', weeks: 12 }, name: 'Sam', age: '34', height: '178', weight: '190', level680: 'exp', time: '17:00', days: 5, duration: 60, equipment: 'gym', sex: 'male' }); setupGo596(0); });
  const win = page.locator('#sheet517 .mc736'), text = () => win.innerText(), btn = page.locator('.mc-play');
  const st = () => ev(() => { const s = meetCoach736.state(); return s && { at: s.at, going: !!s.going, held: !!s.held, playing: !player513.paused }; });
  // The test server can't serve part of a file, so a jump only works once the whole recording has loaded.
  const skip = () => ev(async () => { const p = player513; for (let i = 0; i < 80 && !(p.duration > 0 && p.buffered.length && p.buffered.end(p.buffered.length - 1) > p.duration - 0.3); i++) await new Promise((ok) => setTimeout(ok, 100)); player513.currentTime = player513.duration - 0.15; });
  const until = async (f, m) => { for (let i = 0; i < 60; i++) { if (f(await st())) return; await wait(100); } assert.fail(m + ' ' + JSON.stringify(await st())); };

  // 1. Every coach has their three recordings and their own words, and none is a copy of another
  const all = await ev(() => coachStyles.flatMap((_, s) => keptList515(s).map((l) => { const n = coachName514(s, l); return { n: character58(s, l)[0].split(' ')[0], dir: folder514(n), key: n.split(' ')[0].toLowerCase(), about: meetCoach736.ABOUT[character58(s, l)[0].split(' ')[0]] }; })));
  assert.strictEqual(all.length, 10);
  for (const c of all) {
    assert(c.about && c.about.length === 3 && c.about.every((x) => x.length > 60), c.n + ' has an introduction');
    for (const f of ['01-intro', '02-training-philosophy', '03-nutrition-philosophy']) assert(fs.statSync(path.join(__dirname, '../../voice', c.dir, 'orientation-' + c.key + '-' + f + '.mp3')).size > 20000, c.n + ' ' + f);
  }
  assert.strictEqual(new Set(all.flatMap((c) => c.about)).size, 30);

  // 2. Setup, before a choice: nobody is marked, and the page says who it would be
  await step(); await wait(300);
  assert(/Your coach unless you choose another\s*Carlos Reyes/.test(await page.locator('.mc-strip').innerText()));
  assert(!/Selected/.test(await page.locator('.orientation-shell').innerText()));

  // 3. Tapping a coach: the window says Selected and the coach starts talking
  await page.locator('.cr750-acts button', { hasText: 'Choose Simone' }).click();
  assert(/Selected[\s\S]*Simone Blake[\s\S]*Who they are[\s\S]*How they train[\s\S]*How they eat/.test(await text()), await text());
  assert(/Fictional coach with an AI-generated voice/.test(await text()));
  await until((s) => s.playing && s.at === 0, 'the introduction plays');
  assert.strictEqual(await win.locator('[data-part].on b').innerText(), 'Who they are');
  await btn.click(); assert.deepStrictEqual(await st(), { at: 0, going: false, held: true, playing: false }); assert(/Carry on/.test(await btn.innerText()));
  await btn.click(); await until((s) => s.playing && s.at === 0, 'and carries on');
  // 7.55.2 Paused just as a recording starts: it used to drop the introduction
  await ev(() => { const p0 = playClip513; window.playClip513 = playClip513 = function () { playClip513 = p0; const v = p0.apply(this, arguments); document.querySelector('.mc-play').click(); return v; }; });
  await win.locator('[data-part="0"]').click(); await until((s) => s.held && !s.playing && s.at === 0, 'held'); await wait(400); assert.deepStrictEqual(await st(), { at: 0, going: false, held: true, playing: false });
  await btn.click(); await until((s) => s.playing && s.going && s.at === 0, 'and starts that part again'); await until(() => true, '');
  await wait(400); await skip(); await until((s) => s.playing && s.at === 1, 'then training');
  assert.strictEqual(await win.locator('[data-part].on b').innerText(), 'How they train');
  await skip(); await until((s) => s.playing && s.at === 2, 'then food');
  await skip(); await until((s) => !s.going && s.at === -1, 'then stops'); assert(/Hear Simone.s approach/.test(await btn.innerText()));
  assert.strictEqual(await win.locator('[data-part].on').count(), 0);
  await win.locator('[data-part="2"]').click(); await until((s) => s.playing && s.at === 2, 'a part can be heard by itself');

  // 4. Closing stops the voice, and the page behind says who was chosen
  await win.locator('button', { hasText: 'Continue with Simone' }).click(); await wait(700);
  assert.strictEqual(await ev(() => player513.paused), true, 'silence once it is closed'); assert.strictEqual(await win.count(), 0);
  assert(/Selected\s*Simone Blake/.test(await page.locator('.mc-strip').innerText()));
  assert(await page.locator('.mc-strip').evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom < innerHeight; }), 'and it is on screen');
  assert(/✓ Simone Blake selected/.test(await page.locator('.cr750-acts').innerText()));
  assert.strictEqual(await page.locator('.roster5171 [aria-pressed="true"] b').innerText(), 'Simone Blake');
  assert(await ev(() => { const r = document.querySelector('.roster5171'), c = r.querySelector('[aria-pressed="true"]').getBoundingClientRect(), b = r.getBoundingClientRect(); return c.left >= b.left - 12 && c.right <= b.right + 12; }), 'the chosen card is in view in the row');

  // 5. Someone else from the row; the X closes it too; the choice is what setup saves
  await page.locator('.roster5171 button', { hasText: 'Rosa Vega' }).click();
  assert(/Selected[\s\S]*Rosa Vega/.test(await text())); await until((s) => s.playing, 'Rosa talks');
  await page.locator('#sheet517 .x517').click(); assert.strictEqual(await ev(() => player513.paused), true);
  assert(/Selected\s*Rosa Vega/.test(await page.locator('.mc-strip').innerText()));

  // 6. With Maya's voice off, a tap stays quiet until they ask
  await ev(() => setupField596('secretaryMode', 'text'));
  await page.locator('.roster5171 button', { hasText: 'Kenji Tanaka' }).click(); await wait(500);
  assert.strictEqual((await st()).going, false, 'quiet'); assert(/Hear Kenji.s approach/.test(await btn.innerText()));

  // 7. No signal: it says so, and the words are there to read
  await ev(() => { window.clip0 = clipBlob514; clipBlob514 = async () => { throw Error('offline'); }; });
  await btn.click(); await wait(300); assert(/isn.t available right now\. You can read it below/.test(await btn.innerText())); assert.strictEqual((await st()).going, false);
  await ev(() => { clipBlob514 = window.clip0; closeSheet517(); });
  await page.locator('.orientation-shell button', { hasText: /^Continue$/ }).click(); await wait(300); // the look is the last step now
  await page.locator('.orientation-shell button', { hasText: 'Save and start app tour' }).click(); await wait(500);
  assert.deepStrictEqual(await ev(() => character58()[0]), 'Kenji Tanaka');

  // 8. Change coach: look first, then choose, and the same window confirms it
  await t.reset(); await t.at('2026-12-23T09:00:00'); await t.open(); await t.user({ coach: 16 });
  await t.tab('Profile'); await wait(700); // the page redraws once after it opens, which folds the pull-downs again
  await ev(() => { for (let p = document.querySelector('[onclick^="openCoachAppearance"]'); p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true; });
  await page.locator('[onclick^="openCoachAppearance"]').first().click(); await wait(600);
  const top = () => ev(() => { const a = document.getElementById('coachAppearance'); return a && a.offsetHeight ? a.getBoundingClientRect().top : null; });
  assert(await top() !== null && await top() < 200, 'the picker is open and on screen, coming from the Front Desk ' + await top());
  await page.locator('#coachAppearance button', { hasText: 'Hear this coach' }).first().click(); await until((s) => s.playing && s.at === 0, 'Hear this coach plays the introduction');
  assert(/Selected[\s\S]*Carlos Reyes/.test(await text()), 'their own coach'); await ev(() => closeSheet517());
  await page.locator('#coachAppearance button', { hasText: 'The Athlete' }).first().click(); await wait(300); assert.strictEqual(await win.count(), 0, 'a style only shows its people');
  await page.locator('#coachAppearance button', { hasText: 'Simone Blake' }).last().click(); assert(!/Selected/.test(await text())); assert.strictEqual(await ev(() => character58()[0]), 'Carlos Reyes', 'looking changes nothing');
  await win.locator('button', { hasText: 'Choose Simone' }).click(); await wait(300);
  assert(/Selected[\s\S]*Simone Blake/.test(await text())); assert.strictEqual(await ev(() => character58()[0]), 'Simone Blake');
  await win.locator('button', { hasText: 'Done' }).click(); assert.strictEqual(await win.count(), 0);
  await t.noErrors();
});
