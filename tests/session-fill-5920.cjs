// 5.92.0: sessions fill the chosen length (within the coach's per-move sets and the level's volume cap),
// one per-set clock for planning and display, and the Health Canada food list is kept on the phone.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const app=read('app.0e88dd83c2.js'),feat=read('features.b30b9eaf5b.js'),cr=read('coachrules.37f9732a8c.js'),html=read('index.html'),sw=read('sw.js');
const fn=(src,name)=>{const i=src.indexOf('function '+name+'(');assert.ok(i>=0,name+' found');let d=0,j=src.indexOf('{',i);for(;j<src.length;j++){if(src[j]==='{')d++;else if(src[j]==='}'&&!--d)break}return src.slice(i,j+1)};

// Changed files are re-downloaded by installed apps.
// (at least this release, and the same tag in both files, so later releases don't break this test)
for(const f of ['app.0e88dd83c2.js','features.b30b9eaf5b.js','coachrules.37f9732a8c.js']){
 const tag=(html.match(new RegExp(f.replace(/\./g,'\\.')+'\\?v=(\\d+)'))||[])[1];
 assert.ok(tag&&+tag>=5920,'index.html loads '+f+' at 5920 or later');
 assert.ok(sw.includes('"'+f+'?v='+tag+'"'),'sw.js caches '+f+'?v='+tag);
}

// 1. The coach's per-move set ceiling is shared, and coachrules trims with the same function.
{
 const ceiling=vm.runInContext('('+fn(cr,'ceiling')+')',vm.createContext({NUM:/^\d+(?:[–-]\d+)?$/,Infinity}));
 const carlos={r:{sets:[3,2]}},rosa={r:{sets:[4,3]}};
 assert.equal(ceiling(carlos,'beginner','Chest-supported row|4|8–12'),3,'main lift (8 or fewer reps) uses the main set count');
 assert.equal(ceiling(carlos,'beginner','Face pull|3|12–15'),2,'other moves use the other set count');
 assert.equal(ceiling(rosa,'beginner','Squat|5|5–8'),3,'beginners never above 3');
 assert.equal(ceiling(rosa,'some','Squat|5|5–8'),4,'under 1 year: up to 4');
 assert.equal(ceiling(rosa,'exp','Squat|5|5–8'),Infinity,'experienced lifters are not capped here');
 assert.equal(ceiling(carlos,'beginner','Plank|2|30–45 sec'),Infinity,'timed moves are not capped');
 assert.equal(ceiling(null,'beginner','Squat|5|5–8'),Infinity,'no coach rule, no cap');
 assert.ok(cr.includes('sets = Math.min(sets, ceiling(c, L, row));'),'coachrules trims with ceiling()');
 assert.ok(/window\.coachrules61 = \{ maxSets: /.test(cr),'coachrules61.maxSets exported');
}

// 2. The intensity layer starts from the ceiling, fills to (chosen length - warm-up - stretch) and trims short sessions further.
{
 const shape=fn(feat,'shape');
 assert.ok(shape.includes('var p = r.split(\'|\'), m = coachMax(r); if (+p[1] > m)'),'rows are clamped to the coach ceiling before filling');
 assert.ok(shape.includes('var ext = extras(k), target = lim ? lim - ext : 0'),'target is the chosen length minus warm-up and stretch');
 assert.ok(shape.includes('max = Math.min(max, coachMax(out[i]));'),'extra sets stay within the ceiling');
 assert.ok(shape.includes('row[1] = Math.max(1, Math.min(row[1], coachMax(row.join(\'|\'))));'),'added moves stay within the ceiling');
 assert.ok(shape.includes('if (out.length <= 2) return false;')&&shape.includes('trimSets(floor, 1) || dropMove() || trimSets(2, 1) || trimSets(3, 0)'),'short sessions trim down to the main lift + one move');
 // heavy sets are decided by move and position, not by reps (later layers rewrite reps)
 const heavy=vm.runInContext('('+fn(feat,'heavy')+')',vm.createContext({}));
 assert.equal(heavy('Lat pulldown','6–10',3),heavy('Lat pulldown','8–12',3),'same timing whatever the rep range');
 assert.equal(heavy('Barbell row','12–15',4),true);
 assert.equal(heavy('Biceps curl','6–8',4),false);
 assert.equal(heavy('Biceps curl','12',1),true,'first two moves are timed as heavy');
 // the Workout tab, Today card and coach use the same clock
 assert.ok(/intensity550\.est\(r\)/.test(fn(feat,'estimate')),'displayed lifting time uses the intensity clock');
 assert.ok(/, est: est \};/.test(feat),'intensity550.est exported');
 assert.ok(/extras: extras \};/.test(feat),'fuller539.extras exported');
 assert.ok(feat.includes("'-minute session: this is the most training your coach plans at your experience level."),'capped sessions say why they are shorter');
}

// 3. Health Canada food list: saved on the phone, refreshed in the background after 30 days, survives app updates.
{
 assert.equal((app.match(/cnfCatalog\?\?=await cnfCatalog5920\(\)/g)||[]).length,2,'both catalog loads use the saved copy');
 assert.ok(!app.includes('cnfCatalog??=await cnf("food")'),'no direct catalog download left');
 assert.ok(!'cnf-catalog'.startsWith('myfit-')&&/startsWith\('myfit-'\)/.test(sw),'cache name is outside the caches the service worker clears');
 const src='('+fn(app,'cnfCatalog5920').replace(/^function/,'async function').replace(/^async async/,'async')+')';
 const list=Array.from({length:200},(_,i)=>({food_code:i,food_description:'Food '+i}));
 const store=new Map();let now=Date.UTC(2026,11,17),downloads=0;
 const ctx=vm.createContext({
  Date:{now:()=>now},JSON,String,Array,Response:class{constructor(b,o){this.b=b;this.h=new Map(Object.entries(o.headers))}get headers(){return{get:k=>this.h.get(k)}}async json(){return JSON.parse(this.b)}},
  caches:{open:async()=>({match:async u=>store.get(u),put:async(u,r)=>{store.set(u,r)}})},
  cnf:async()=>{downloads++;return list}
 });
 const get=vm.runInContext(src.replace(/^\(async function cnfCatalog5920/,'(async function'),ctx);
 (async()=>{
  assert.equal((await get()).length,200);assert.equal(downloads,1,'first use downloads');
  assert.equal((await get()).length,200);assert.equal(downloads,1,'saved copy is reused');
  now+=29*864e5;await get();assert.equal(downloads,1,'still fresh at 29 days');
  now+=2*864e5;assert.equal((await get()).length,200,'stale copy answers at once');
  await new Promise(r=>setImmediate(r));assert.equal(downloads,2,'and is refreshed in the background');
  now+=864e5;await get();assert.equal(downloads,2,'refreshed copy is reused');
  console.log('ok: 5.92.0 session fill and food list cache');
 })().catch(e=>{console.error(e);process.exit(1)});
}
