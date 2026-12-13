const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/../coach-audio.982e95b688.js','utf8');
const add=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const {mealFollowup,nextReply}=new Function('addDays518',
  source.slice(source.indexOf('function nextReply'),source.indexOf('function conversation'))+
  'return {mealFollowup,nextReply}')(add);
const goal='2026-12-14';
const meals={[goal]:[{}]};
const wins=new Set(),prompts=new Set();
for(const [coach,bank] of Object.entries(require('../voice/moments/index.json'))){
  const check=(offset,log)=>mealFollowup(goal,add(goal,offset),log,coach);
  assert.match(check(-1,meals).text,/Tomorrow/);
  assert(check(0,{[add(goal,-1)]:[{}]}).prompt);
  assert(check(0,meals).done);
  assert(check(1,meals).done);
  assert.match(check(1,{}).text,/No entry/);
  assert.equal(check(7,meals),null);
  wins.add(check(0,meals).text);
  prompts.add(check(0,{}).text);
  const key=coach+'-focus-meals',pref={replyHistory:{}};
  for(const expected of [1,2,1]){
    const n=nextReply(pref,key);
    assert.equal(n,expected);
    assert(bank.recap['focus-meals-'+n]);
    pref.replyHistory[key]=n;
    assert.equal(nextReply({},key),1);
  }
}
assert.equal(wins.size,10);
assert.equal(prompts.size,10);
