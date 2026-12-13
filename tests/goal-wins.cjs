const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/../coach-audio.982e95b688.js','utf8');
const add=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const {goalWin,nextReply,hasTrainingSet}=new Function('addDays518',
  source.slice(source.indexOf('function nextReply'),source.indexOf('function conversation'))+
  'return {goalWin,nextReply,hasTrainingSet}')(add);
const goal='2027-01-02';
function check(topic,offsets,need,today=goal){
  const dates=new Set(offsets.map(i=>add(goal,i)));
  return goalWin(topic,goal,today,d=>dates.has(d),need);
}
const food='win-food',work='win-streak';
assert(check(food,[0,-1,-2,-3,-4,-5,-6],7));
assert(!check(food,[0,0,-1,-2,-3,-4,-5,1],7,add(goal,1)));
assert(!check(work,[0,-1,-7,-7],2));
assert(!check(work,[-1,-2,-7,-8],2));
assert(!check(work,[0,-1,-7,-8],0));
assert(!check(work,[0,-1,-7,-8],2,add(goal,-1)));
assert(check(work,[0,-6,-7,-13],2));
const banks=require('../voice/moments/index.json');
assert.equal(Object.keys(banks).length,10);
for(const [coach,bank] of Object.entries(banks)){
  const pref={replyHistory:{}};
  for(const topic of [food,work]){
    const key=coach+'-'+topic;
    for(const expected of [1,2,1]){
      const n=nextReply(pref,key);
      assert.equal(n,expected);
      assert(bank.recap[topic+'-'+n]);
      pref.replyHistory[key]=n;
    }
  }
}
assert(hasTrainingSet({a:[{load:0,reps:10}]}));
assert(hasTrainingSet({a:[],r:{sets:1}}));
assert(!hasTrainingSet({a:[{load:50,reps:0}]}));
