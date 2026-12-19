// 5.92.1: Health Canada food search puts the plain food first, and workout and weight tips use pounds like the rest of the app.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const app=read('app.0e88dd83c2.js'),feat=read('features.b30b9eaf5b.js'),html=read('index.html'),sw=read('sw.js');

for(const f of ['app.0e88dd83c2.js','features.b30b9eaf5b.js']){
 const tag=(html.match(new RegExp(f.replace(/\./g,'\\.')+'\\?v=(\\d+)'))||[])[1];
 assert.ok(tag&&+tag>=5921,'index.html loads '+f+' at 5921 or later');
 assert.ok(sw.includes('"'+f+'?v='+tag+'"'),'sw.js caches '+f+'?v='+tag);
}

// 1. Ranking: run the app's own function on real Canadian Nutrient File names (in the catalog's own order).
const i=app.indexOf('function cnfRank5921(');assert.ok(i>=0,'cnfRank5921 defined');
const end=app.indexOf('async function canadaSearch(){',i);
const rank=vm.runInContext('('+app.slice(i,end)+')',vm.createContext({}));
assert.ok(app.includes('let o=cnfRank5921(e,cnfCatalog).slice(0,20);'),'search ranks all matches before taking 20');
const names=['Pie, banana cream, prepared from mix, no-bake type','Banana, dehydrated or banana powder','Pepper, banana, raw','Banana, raw',
 'Cereal, ready to eat, Cheerios: Apple Cinnamon, General Mills','Apple, raw, with skin','Apple, Gala, raw, with skin',
 'Salmonberry, raw','Fish oil, salmon','Fish, salmon, sockeye (red), raw','Sandwich, salmon salad, homemade',
 'Rice, Spanish rice','Rice, spanish rice mix, unprepared','Babyfood, cereal, rice, dry','Grains, rice, white, long-grain, parboiled, cooked',
 'Chicken breast with broccoli and cheese stuffing, frozen','Chicken, broiler, breast, meat and skin, batter dipped, fried','Chicken, broiler, breast, meat, roasted',
 'Cookie, oatmeal, homemade, without raisins','Cereal, ready to eat, Oatmeal Squares, Quaker','Cereal, hot, oats, quick, prepared, Quaker',
 'Dessert, frozen yogourt','Yogourt, plain (2-3.9% M.F.)','Candies, confectioner\'s coating, yogourt',
 'Milk, dry whole','Cheese, ricotta, with whole milk','Milk, fluid, skim',
 'Broccoli, frozen, spears, unprepared','Broccoli, raw'].map((d,n)=>({food_code:n,food_description:d}));
const top=q=>rank(q,names)[0]?.food_description;
assert.equal(top('banana'),'Banana, raw');
assert.equal(top('Banana'),'Banana, raw','case does not matter');
assert.equal(top('apple'),'Apple, raw, with skin','plain fruit before cereal that mentions it');
assert.equal(top('salmon'),'Fish, salmon, sockeye (red), raw','the fish, not salmonberry: words match whole, and "Fish," is a category');
assert.equal(top('rice'),'Grains, rice, white, long-grain, parboiled, cooked','"Grains," is a category; cooked before dry mixes');
assert.equal(top('chicken breast'),'Chicken, broiler, breast, meat, roasted','plain breast before a stuffed frozen product');
assert.equal(top('oatmeal'),'Cereal, hot, oats, quick, prepared, Quaker','oatmeal finds oats, before cookies');
assert.equal(top('yogurt'),'Yogourt, plain (2-3.9% M.F.)','US spelling finds the Canadian "yogourt"');
assert.equal(top('milk'),'Milk, fluid, skim','drinking milk before milk powder or cheese');
assert.equal(top('broccoli'),'Broccoli, raw');
assert.deepEqual(rank('banana raw',names).map(x=>x.food_description),['Banana, raw','Pepper, banana, raw'],'every word must match');
assert.deepEqual(rank('zzz',names),[],'no match, no results');
assert.equal(rank('banana',names).length,4,'ranking keeps every match');

// 2. Units: lifting and body weight are pounds everywhere in the app, so tips are too.
assert.ok(/Add ' \+ step \+ ' lb next time\./.test(feat)&&!feat.includes('2.5 kg'),'progression cue in pounds (5.94.0: the step follows the lift)');
assert.ok(app.includes('Weight bounces 2 to 4 lb a day')&&!/Weight bounces 1 to 2 kg/.test(app),'weigh-in tip in pounds');

console.log('ok: 5.92.1 search ranking and pound units');
