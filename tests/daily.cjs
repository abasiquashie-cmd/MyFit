const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm');
const read=p=>fs.readFileSync(__dirname+'/../'+p);
const src=read('coach-audio.982e95b688.js').toString();
const addDays518=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const ctx=vm.createContext({Blob,addDays518,save:()=>true,clipBlob514:async path=>new Blob([read(path)])});
vm.runInContext(src.slice(src.indexOf('function hasTrainingSet'),src.indexOf('function conversation')),ctx);
const {dailyAllowed,dailyChoice,dailyTopics,moodTopic,dailyClip}=ctx;
const index=require('../voice/daily/index.json'),scripts=require('../voice/daily/scripts.json');
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const used=new Set(['pilot','moments','checkins','replies'].flatMap(folder=>Object.values(require('../voice/'+folder+'/scripts.json')).flatMap(Object.values)).map(norm));
const hashes=new Set();
const today='2027-01-10',day=n=>addDays518(today,n);
const days=n=>({date:day(-n),a:[{reps:10}]});
function topics(rows,meals={}){return Array.from(dailyTopics(rows,meals,today),pair=>pair[0]);}
assert.deepEqual(topics([]),[]);
for(const n of [3,7,14,30])assert.deepEqual(topics([days(n)]),['gap'+n]);
assert.deepEqual(topics([days(0),days(1)],{[today]:[{drink5326:true}]}),['yesterday','train']);
assert.deepEqual(topics([days(0)],{[today]:[{}]}),['train','food','both']);
assert(!topics(Array(5).fill(days(0))).includes('five'));
assert(topics([0,1,2,3,4].map(days)).includes('five'));
assert.equal(moodTopic({date:today,value:'ready'},today),'ready');
assert.equal(moodTopic({date:day(-2),value:'stressed'},today),'afterStressed');
assert.equal(moodTopic({date:day(-8),value:'low'},today),null);
assert.equal(moodTopic({date:day(1),value:'ready'},today),null);
(async()=>{
 for(const [coach,entries] of Object.entries(index)){
  const data=read('voice/daily/'+coach+'.bin');
  let pos=0;
  const groups={};
  for(const [id,[offset,len]] of Object.entries(entries)){
    const phrase=scripts[coach][id],key=norm(phrase);
    assert(!used.has(key),phrase);used.add(key);
    const mild=/\b(hell|damn|bloody)\b/i.test(phrase);
    assert.equal(dailyAllowed(coach,id,{}),!mild);
    assert.equal(dailyAllowed(coach,id,{profanity:true,language:2}),true);
    if(['marcus','rosa'].includes(coach))assert.equal(dailyAllowed(coach,id,{profanity:true,language:1}),!mild);
    const group=id.startsWith('gap')?id:id.replace(/\d+$/,'');
    (groups[group]??=[]).push(id);
    assert.equal(pos,offset);pos+=len;
    const bytes=data.subarray(offset,pos);
    assert.equal(bytes.toString('ascii',0,3),'ID3');
    assert.deepEqual(Buffer.from(await (await dailyClip(coach,id)).arrayBuffer()),bytes);
    hashes.add(crypto.createHash('sha256').update(bytes).digest('hex'));
  }
  assert.equal(pos,data.length);
  for(const [group,ids] of Object.entries(groups))for(const profanity of [false,true]){
    const pref={profanity},eligible=ids.filter(id=>dailyAllowed(coach,id,pref));
    const heard=new Set();
    for(let i=0;i<eligible.length;i++){
      const pick=dailyChoice(coach,group,pref);
      assert.equal(dailyChoice(coach,group,pref).id,pick.id);
      assert(eligible.includes(pick.id));
      heard.add(pick.id);pick.played();
    }
    assert.equal(heard.size,eligible.length);
  }
 }
 assert.equal(hashes.size,801);
})().catch(e=>{console.error(e);process.exitCode=1});
