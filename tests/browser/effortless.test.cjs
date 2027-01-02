// 7.63.0 Food logging: typed meals and repeats in one tap, dishes the official lists don't have, brands and typos, and a page left open overnight.
const { run } = require('./helpers.cjs');
const DISHES = 'doubles;pelau;callaloo soup;festival;bammy;mannish water;saltfish fritters;sorrel drink;buss up shut;cook up rice;pepperpot;bake and saltfish;egusi soup;waakye;suya;efo riro;moi moi;akara;thieboudienne;doro wat;tibs;ugali;sukuma wiki;nyama choma;bunny chow;maafe;banku;shakshuka;fattoush;kibbeh;mansaf;kofta;manakish;baba ganoush;ful medames;koshari;chicken shawarma plate;dolma;lahmacun;halal chicken over rice;banh mi;laksa;nasi goreng;chicken adobo;sinigang;lumpia;pav bhaji;tteokbokki;feijoada;mofongo;ropa vieja;gallo pinto;pozole;elote;pastelon;arroz con pollo';
const SAME = [ // typed | name | grams | kcal low-high
  ['doubles', /^Doubles$/, 130, 300, 420], ['2 doubles', /^Doubles$/, 260, 600, 840], ['double double', /double double/i, 300, 150, 260], ['five guys cheeseburger', /Five Guys/, 330, 800, 1100], ['subway footlong turkey', /turkey sub/i, 260, 350, 650],
  ['6 inch italian bmt', /sub/i, 200, 350, 500], ['junior chicken', /Junior Chicken/, 133, 330, 420], ['big mary', /Big Mary/, 249, 595, 597], ['dominos pepperoni slice', /pepperoni pizza/i, 141, 300, 450], ['kfc 2 piece meal', /KFC/, 220, 450, 800],
  ['starbucks egg bites', /egg bites/i, 122, 250, 320], ['brocoli', /broccoli/i, 85, 20, 40], ['feijoada', /feijoada/i, 350, 350, 600]
];
run('effortless', async (t) => {
  const { page, assert } = t, ev = (f, a) => page.evaluate(f, a), wait = (n) => page.waitForTimeout(n);
  await page.setViewportSize({ width: 412, height: 830 }); await t.at('2027-01-04T12:30:00'); await t.user({ coach: 16 }); await t.tab('Food'); await t.pastWarm();
  const open = () => ev(() => { draft = []; foodlog716.open(); }), type = async (q) => { await open(); await page.fill('#mealtext', q); await page.waitForSelector('.fl-seen'); await wait(120); };
  const meals = (d) => ev((d) => JSON.parse(JSON.stringify(S.meals[d || today()] || [])), d), page1 = () => page.innerText('.fl716');
  await open(); await ev(() => foodmatch755.load());

  /* every dish has values, and what is shown is what is logged */
  const all = await ev((l) => l.map((q) => { const p = foodmatch755.peek(q); return [q, p.length, p[0].blank ? 0 : Math.round(p[0].k), p[0].src]; }), DISHES.split(';'));
  assert.deepStrictEqual(all.filter((x) => x[1] !== 1 || x[2] < 80 || x[2] > 950), [], 'dishes');
  assert(all.filter((x) => x[3] === 'our estimate').length > 40, 'and they say they are an estimate');
  const wrong = await ev((l) => l.map((q) => foodmatch755.peek(q).map((x) => [x.name, Math.round(x.g), Math.round(x.k)])), SAME.map((x) => x[0]));
  SAME.forEach(([q, name, g, lo, hi], i) => { const x = wrong[i]; assert(x.length === 1 && name.test(x[0][0]) && Math.abs(x[0][1] - g) < 2 && x[0][2] >= lo && x[0][2] <= hi, q + ' => ' + JSON.stringify(x)); });
  const many = await ev(() => ['chikcen brest and rice', 'meal prep chicken rice and broccoli 500g', 'double espresso'].map((q) => foodmatch755.peek(q).map((x) => x.name + ' ' + Math.round(x.g))));
  assert.deepStrictEqual(many[0], ['Chicken breast 150', 'White rice 158']); assert.strictEqual(many[1].reduce((a, x) => a + +x.match(/\d+$/)[0], 0), 500, many[1].join()); assert(!/Doubles/.test(many[2].join()), many[2].join());

  /* typed meal: seen and logged on one page */
  await type('chicken breast, rice and broccoli'); assert(/248 kcal · Health Canada/.test(await page1())); assert.strictEqual(await page.innerText('#flNext'), 'Log lunch'); assert(/483 kcal/.test(await page.innerText('#flBar')));
  const bar = await ev(() => document.getElementById('flBar').getBoundingClientRect().bottom), nav = await ev(() => document.getElementById('nav').getBoundingClientRect().top); assert(Math.abs(bar - nav) < 2, 'the button sits on the tab bar');
  await page.click('#flNext'); await page.waitForSelector('#flDone h2'); let m = await meals(); assert.strictEqual(m.length, 1); assert.strictEqual(Math.round(await ev((i) => totals(i)[0], m[0].items)), 483);
  await type('pelau'); assert(/Our estimate/.test(await page1()) && /about/.test(await page.innerText('#flBar'))); await page.click('.fl-size button:text-is("Bigger")'); const big = +(await page.innerText('#flKcal')).match(/\d+/)[0];
  await page.click('#flNext'); await page.waitForSelector('#flDone h2'); m = await meals(); assert(Math.abs(await ev((i) => totals(i)[0], m[1].items) - big) < 2, 'the size chosen is the size logged'); assert(/Our estimate/.test(m[1].items[0].source));
  await type('pelau'); await page.click('.fl-g'); await page.waitForSelector('.fl-in'); const k0 = await ev(() => totals(draft)[0]); await page.click('.fl-in summary'); assert(/Rice 170 g/.test(await page.innerText('.fl-in'))); await page.click('.fl-in button');
  assert(await ev(() => draft.length) > 5 && Math.abs(await ev(() => totals(draft)[0]) - k0) < 3, 'its parts come to the same');
  /* another food, then both go in together */
  await type('2 eggs'); await page.click('.fl-2 button:has-text("Add another")'); await wait(300); await page.fill('#mealtext', 'banana'); await page.waitForSelector('.fl-seen'); await wait(120); await page.click('#flNext'); await page.waitForSelector('#flDone h2'); m = await meals(); assert.deepStrictEqual(m[2].items.map((x) => x.name.toLowerCase()), ['egg', 'banana']);
  /* a dish nobody lists is never logged as nothing */
  await type('grilled zorblax'); assert(/don’t have this one/.test(await page1())); assert(!(await page.isVisible('#flBar'))); await page.click('.fl-2 button'); await page.waitForSelector('.fl-items'); await page.click('#flNext'); await wait(250); assert.strictEqual((await meals()).length, 3); await page.locator('#trust740 button').last().click();

  /* eaten before: one tap, undo, and several at once as before */
  await open(); await wait(150); await page.locator('.fl-log').first().click(); await page.waitForSelector('#flDone h2'); assert.strictEqual((await meals()).length, 4); await page.click('#flDone button:has-text("Undo")'); await wait(200); assert.strictEqual((await meals()).length, 3); assert.strictEqual(await ev(() => draft.length), 0);
  await page.click('button:has-text("Pick more than one")'); await page.locator('.fl-add').nth(0).click(); await wait(100); await page.locator('.fl-add').nth(1).click(); await wait(100); assert(await ev(() => draft.length) >= 3); assert.strictEqual(await page.innerText('#flNext'), 'Next');
  await open(); await wait(150); await page.locator('.fl-rowtext').first().click(); await page.waitForSelector('.fl-items'); assert.strictEqual(await page.innerText('#flNext'), 'Log lunch');
  /* the food lists are one tap in */
  await type('yogurt'); await page.click('.fl-find'); await page.waitForSelector('.fl-add'); assert(/Health Canada foods/.test(await page1())); await page.locator('.fl-add').first().click(); await page.waitForFunction(() => draft.length === 1); await wait(200); assert.strictEqual(+(await page.innerText('#flKcal')).match(/[\d,]+/)[0], Math.round(await ev(() => totals(draft)[0])), 'picked from the list: counted once'); await ev(() => { draft = []; });

  /* half a word: names that start that way, never "don't have it" or apricots; plain names under Eaten before */
  await open(); await page.fill('#mealtext', 'ri'); await page.waitForSelector('.fl-sug button'); let sg = await page.locator('.fl-sug button').allInnerTexts(); assert(sg.includes('Rice'), sg.join()); await wait(1300); assert(!/don’t have this|Apricot/.test(await page1()));
  const slip = await ev(() => ['Chicken an ri', 'chicken adn ri'].map((q) => foodmatch755.starts(q)[0][1]).concat(['chicken ri', 'rice, chicken broc', 'peanut bu'].map((q) => foodmatch755.starts(q).map((x) => x[1]).filter((x) => /(and rice|and broccoli|^peanut butter)$/.test(x))[0]))); assert.deepStrictEqual(slip, ['Chicken and rice', 'chicken and rice', 'chicken and rice', 'rice, chicken and broccoli', 'peanut butter'], 'a slip for "and", or none');
  assert.deepStrictEqual(await ev(() => ['chicken an rice', 'had an apple', 'toast with an egg', 'eggs and an orange', 'beans an greens'].map((q) => foodmatch755.peek(q).map((x) => x.blank ? '?' : x.name).join('+'))).then((l) => l.map((x) => x.split('+').length + (x.includes('?') ? '?' : ''))), ['2', '1', '2', '2', '2']);
  await page.fill('#mealtext', 'Chicken an ri'); await page.click('.fl-sug button:text-is("Rice")'); await page.waitForSelector('.fl-seen'); assert.strictEqual(await page.inputValue('#mealtext'), 'Chicken and rice');
  const lead = await ev(() => ['ch', 'eg', 'st', 'sal', 'br', 'pel'].map((q) => foodmatch755.starts(q)[0][0])); assert.deepStrictEqual(lead, ['Chicken', 'Eggs', 'Steak', 'Salad', 'Bread', 'Pelau'], 'everyday foods first');
  assert.deepStrictEqual(await ev(() => 'abcdefghijklmnopqrstuvwxyz'.split('').flatMap((a) => 'aeiouhlr'.split('').flatMap((b) => foodmatch755.starts(a + b))).filter((x) => foodmatch755.peek(x[1]).some((r) => r.blank)).map((x) => x[1])), [], 'everything offered is a food we have');
  await page.fill('#mealtext', 'chicken and 2 cups ri'); await page.waitForSelector('.fl-sug button:text-is("Rice")'); await page.click('.fl-sug button:text-is("Rice")'); await page.waitForSelector('.fl-seen'); assert.strictEqual(await page.inputValue('#mealtext'), 'chicken and 2 cups rice'); assert.strictEqual(await page.locator('.fl-seen .fl-row').count(), 2);
  await ev(() => { const I = (name) => ({ name, g: 100, k: 200, p: 10, c: 10, f: 5, source: 'x' }); S.meals['2027-01-02'] = [{ items: [I('Cheese sandwich, NFS')] }, { items: [I('steak'), I('Tortilla, ready-to-bake / fry, corn')] }, { items: [I('Milk, 2%')] }]; save(); });
  await open(); await wait(200); sg = await page.locator('.fl-rowtext b').allInnerTexts(); for (const x of ['Cheese sandwich', 'Steak, corn tortilla', '2% milk']) assert(sg.includes(x), x + ' in ' + sg.join(' | '));

  /* every look: nothing wider than the page, and the Log button can be read and reached */
  await type('pelau'); const ids = await ev(() => skins738.list.map((x) => x.id)), bad = []; assert(ids.length >= 34);
  for (const id of ids) { await ev((id) => { looks738.pick(id); tab = 'Food'; foodlog716.open(); }, id); await page.fill('#mealtext', 'pelau'); await page.waitForSelector('.fl-seen'); await wait(60); const r = await ev(() => { const b = document.getElementById('flNext').getBoundingClientRect(); return [document.documentElement.scrollWidth <= innerWidth, b.height >= 44, b.bottom <= document.getElementById('nav').getBoundingClientRect().top + 1]; }); if (r.includes(false)) bad.push(id + r); } assert.deepStrictEqual(bad, []);

  /* left open overnight: breakfast goes on the new day; a day picked by hand stays */
  await ev(() => { draft = []; foodOpen('Today'); }); await t.at('2027-01-05T08:00:00'); await ev(() => dispatchEvent(new Event('focus'))); await wait(200); assert.strictEqual(await ev(() => day()), '2027-01-05'); assert(!/Back to today/.test(await page.innerText('#app')));
  await type('2 eggs'); await page.click('#flNext'); await page.waitForSelector('#flDone h2'); assert.strictEqual((await meals('2027-01-05')).length, 1); assert.strictEqual((await meals('2027-01-04')).length, 3);
  await ev(() => { foodlog716.close(); document.getElementById('date').value = '2027-01-03'; render(); }); await t.at('2027-01-06T08:00:00'); await ev(() => dispatchEvent(new Event('focus'))); await wait(150); assert.strictEqual(await ev(() => day()), '2027-01-03');
});
