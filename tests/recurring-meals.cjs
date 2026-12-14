const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/../coach-audio.982e95b688.js','utf8');
const add=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const {reportMeal,repeatedMeal,repeatTip}=new Function('addDays518',
  source.slice(source.indexOf('function reportMeal'),source.indexOf('function conversation'))+
  'return {reportMeal,repeatedMeal,repeatTip}')(add);
const day='2027-01-04', reason='Too busy';
const first=reportMeal(undefined,add(day,-27),reason);
const next=reportMeal(first,day,reason);
assert(repeatedMeal(next,day,reason));
assert(!repeatedMeal(next,add(day,1),reason));
assert(!repeatedMeal(first,day,reason));
assert(!repeatedMeal(reportMeal(next,day,'Grocery cost'),day,reason));
assert(!repeatedMeal(reportMeal({[day]:reason},day,reason),day,reason));
assert.deepEqual(reportMeal(next,day,null),{});
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const used=new Set(['pilot','moments','checkins'].flatMap(folder=>
  Object.values(require('../voice/'+folder+'/scripts.json')).flatMap(Object.values)).map(norm));
const count=used.size;
for(const coach of Object.keys(require('../voice/checkins/index.json'))){
  for(const topic of ['busy','menu','cost','forgot']){
    const tip=repeatTip(coach,topic);
    assert(tip);
    assert(!used.has(norm(tip)),tip);
    used.add(norm(tip));
  }
}
assert.equal(used.size-count,40);
