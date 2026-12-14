const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/../coach-audio.982e95b688.js','utf8');
const add=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const {performance,recentChanges,workoutLines}=new Function('addDays518',
  source.slice(source.indexOf('function hasTrainingSet'),source.indexOf('function conversation'))+
  'return {performance,recentChanges,workoutLines}')(add);
const date='2027-01-04',day=n=>add(date,n);
const row=(n,load,reps,name='Press')=>({date:day(n),name,a:[{load,reps}],r:{}});
const compare=(...rows)=>performance(rows,date);
const now=row(0,80,10),prior=row(-7,80,8);
const rep=compare(row(1,80,15),now,row(-1,50,5),prior);
assert(rep.record&&!rep.absolute&&rep.metric==='reps');
assert.match(rep.text,/8 reps .*→ 10 reps/);
assert(!compare(now,prior,row(-15,80,12)).record);
assert(!compare(now,row(-1,80,10)).record);
assert(compare(now,row(-1,75,10)).absolute);
const heavier=compare(now,row(-1,75,10),row(-2,95,3));
assert(heavier.record&&!heavier.absolute);
assert.equal(compare(now,row(-1,70,5)),null);
assert.equal(compare(now,row(-1,80,9,'Squat')),null);
assert.equal(compare(row(0,0,10),row(-1,0,8)),null);
assert.equal(compare(row(0,80,0),prior),null);
assert(compare(now,{date:day(-4),name:'Press',a:[],r:{weight:'75',reps:'10',sets:2}}).absolute);
assert(!compare(now,{...prior,a:[{load:80,reps:11},{load:80,reps:7}]}).record);
const changed=[-15,-14,-8,-8,-4,0,1].map(day);
assert.deepEqual(recentChanges(changed,new Set([day(-4)]),date),[day(-14),day(-8)]);
assert.deepEqual(recentChanges(undefined,new Set(),date),[]);
assert.equal(new Set(Object.values(workoutLines).flat()).size,20);
for(const [coach,bank] of Object.entries(require('../voice/moments/index.json'))){
  assert(workoutLines[coach]);
  for(const n of [1,2])assert(bank.recap['win-best-'+n]);
}
