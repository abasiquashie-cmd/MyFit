// 7.56.0 Instant: recipes aren't scored again for things that don't matter, one draw a tap, the same answers as before, and buttons
// that answer the finger.
const { run } = require('./helpers.cjs');
run('instant', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  const nav = async (i) => { await ev((i) => document.querySelectorAll('#nav button')[i].click(), i); await wait(150); };
  const flat = `(x) => JSON.stringify(x, (k, v) => typeof v === 'function' ? 0 : v)`;

  for (const who of [{ coach: 16 }, { coach: 26, days: 2, goal: 'cut', goal518: { dir: 'cut', weeks: 16 }, equipment: 'home', age: '47', diet: 'Low carb' }, { coach: 3, diet: 'Vegetarian', budget: '90' }]) {
    if (page.url() !== 'about:blank') await t.reset();
    await t.at('2026-12-30T12:30:00'); await t.user(who);
    await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; save(); });
    for (const i of [1, 4, 3, 0]) await nav(i);

    /* what scoring reads: none of it may be on the list of things that don't count */
    const reads = await ev(() => {
      const raw = S, seen = {}, r0 = ranked5928; let on = 0;
      S = new Proxy(raw, { get(o, k) { if (on) seen[String(k)] = 1; return o[k]; }, has(o, k) { if (on) seen[String(k)] = 1; return k in o; } });
      ranked5928 = (k, f) => { on++; try { f(); } finally { on--; } return r0(k, f); };
      try { mealTypes.forEach((s) => picks(s)); } finally { S = raw; window.ranked5928 = ranked5928 = r0; }
      return Object.keys(seen);
    });
    assert(reads.includes('profile') && reads.includes('prep'), 'scoring was watched: ' + reads);
    assert.deepStrictEqual(await ev((r) => r.filter((k) => instant756.not.includes(k)), reads), [], 'scoring uses something that was said not to count');

    /* from here every remembered answer is worked out again and compared */
    await ev((flat) => { const f = eval(flat); window.__bad = []; window.__same = 0; window.check754 = quicker754.check = (n, k, a, b) => { __same++; if (f(a) !== f(b)) __bad.push(n + ' ' + k); };
      window.__scored = 0; const n0 = nutritionScore; window.nutritionScore = nutritionScore = function () { __scored++; return n0.apply(this, arguments); }; }, flat);
    const quiet = async (what, f) => { await ev(() => { __scored = 0; }); await ev(f); const n = await ev(() => __scored); assert(n < 300, what + ' scored ' + n + ' recipes'); await wait(150); };
    await ev(() => { window.check754 = quicker754.check = null; });
    await nav(1);
    await quiet('a glass of water', () => waterChange(250));
    await quiet('a logged meal', () => plannedEat('Lunch'));
    await quiet('a note from the coach', () => { S.habit710 = Object.assign({ x: 1 }, S.habit710); S.photos523 = {}; save(); render(); });
    await ev((flat) => { const f = eval(flat); window.check754 = quicker754.check = (n, k, a, b) => { __same++; if (f(a) !== f(b)) __bad.push(n + ' ' + k); }; }, flat);
    for (const f of [() => waterChange(250), () => { swap630.open('Dinner'); closeSheet517(); }, () => redesign596.recipes(), () => { S.prep = Object.assign({}, S.prep, { budget: '95' }); save(); render(); }, () => { S.profile.coach = (S.profile.coach + 7) % 28; save(); render(); }, () => { S.profile.weight = 150; save(); render(); }]) {
      await ev(f); await nav(4); await nav(0);
    }
    assert.deepStrictEqual(await ev(() => __bad.slice(0, 4)), [], 'a remembered answer was out of date');
    assert(await ev(() => __same) > 100, 'answers were compared');
    await ev(() => { window.check754 = quicker754.check = null; });
  }

  /* but what does count is seen: another goal weight or diet scores again */
  await nav(1); const key = await ev(() => instant756.key());
  await ev(() => { S.profile.weight = 190; save(); }); assert.notStrictEqual(await ev(() => instant756.key()), key, 'a new weight counts');

  /* one tap, one draw */
  await ev(() => { window.__draws = 0; const d = instant756.draw; instant756.draw = function () { __draws++; return d.apply(this, arguments); }; });
  await nav(4);
  const draws = async (f) => { await ev(() => { __draws = 0; }); await ev(f); return ev(() => __draws); };
  assert.strictEqual(await draws(() => redesign596.recipes()), 1, 'Recipes'); assert(await ev(() => !!document.querySelector('#app .rx')), 'the recipe page is there');
  assert.strictEqual(await draws(() => redesign596.recipe(3)), 1, 'a recipe'); assert.strictEqual(await ev(() => plannerTab), 'Detail');

  /* Food budget on Planner: what is folded away comes a moment later, or at once when it is opened */
  await t.reset(); await t.user({ coach: 16 }); await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; save(); });
  await nav(4); assert(!(await ev(() => document.querySelector('.wk-bud').textContent)).includes('fair start'), 'not worked out before the page shows');
  await page.locator('.wk-bud summary').tap(); assert(/is a fair start/.test(await page.locator('.wk-bud').innerText()), 'there when opened');
  await nav(0); await page.reload(); await t.open(); await nav(4);
  await page.waitForFunction(() => /is a fair start/.test(document.querySelector('.wk-bud').textContent), null, { timeout: 8000 });

  /* a page appears finished: what its first frame shows is what is there 1.2 seconds later, in the same place */
  await t.reset(); await t.at('2026-12-30T12:30:00'); await t.user({ coach: 16 }); await ev(() => { S.nudge714 = { focus: 1, tour: 1, kitchen: 1, days: 1, look: 1 }; save(); });
  for (const i of [0, 1, 2, 3, 4, 5]) await nav(i);
  for (const i of [2, 3, 5, 0, 1, 4, 3, 2, 5]) {
    const [first, last] = await ev(async (i) => {
      const see = () => [...document.querySelectorAll('header *, #app .rd *, #app .ph524 *')].filter((e) => e.checkVisibility() && ![...e.children].some((c) => c.checkVisibility()) && e.textContent.trim()).map((e) => { const b = e.getBoundingClientRect(); return e.textContent.trim().slice(0, 30) + ' ' + Math.round(b.left) + ',' + Math.round(b.top + scrollY); }).sort();
      document.querySelectorAll('#nav button')[i].click(); await new Promise(requestAnimationFrame);
      const a = see(); await new Promise((ok) => setTimeout(ok, 1200)); return [a, see()];
    }, i);
    assert(first.length > 10); assert.deepStrictEqual(first, last, 'tab ' + i + ' changed after it was shown');
  }

  /* starting a workout: the first thing on the screen is the real workout page, never the older one underneath */
  await nav(0); const seen = await ev(async () => {
    const out = []; restday620.pick('push'); entryStart('live');
    for (let i = 0; i < 40; i++) {
      const p = document.getElementById('entryPanel'); if (p && p.checkVisibility()) out.push(p.classList.contains('lqf'));
      const b = [...document.querySelectorAll('button')].find((x) => x.checkVisibility() && /I understand and accept/.test(x.textContent)); if (b) { b.click(); i = 0; }
      await new Promise(requestAnimationFrame);
    }
    return out;
  });
  assert(seen.length > 5 && seen.every(Boolean), 'the old workout page showed: ' + seen.slice(0, 8)); await ev(() => { closeSheet517(); entryMode = ''; render(); });

  /* the glow round the coach's photo fades two rings; painting a shadow again 60 times a second is what it replaced */
  assert.deepStrictEqual(await ev(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getTiming().iterations === Infinity && a.effect.getKeyframes().some((k) => 'boxShadow' in k)).length), 0);

  /* the finger: it shows while held, in the same place, and goes again; a disabled button stays as it is */
  await nav(1); const add = page.locator('#app button:visible', { hasText: '+ Add food' }).first(), at = await add.boundingBox();
  await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2); await page.mouse.down(); await page.waitForFunction(() => document.querySelector('.press756'), null, { timeout: 3000 }).catch(() => {}); await wait(50);
  assert(await add.evaluate((e) => e.classList.contains('press756') && getComputedStyle(e).boxShadow.includes('inset')), 'it answers');
  const held = await add.boundingBox(); assert(Math.abs(held.x + held.width / 2 - at.x - at.width / 2) < 1 && Math.abs(held.y + held.height / 2 - at.y - at.height / 2) < 1, 'same place');
  await page.mouse.move(5, 300); await page.mouse.up(); await wait(250);
  assert.strictEqual(await ev(() => document.querySelectorAll('.press756').length), 0, 'and lets go');
  await add.evaluate((e) => { e.disabled = true; }); await page.mouse.move(at.x + 20, at.y + 20); await page.mouse.down(); await wait(90);
  assert.strictEqual(await ev(() => document.querySelectorAll('.press756').length), 0, 'a disabled button does not'); await page.mouse.up();
});
