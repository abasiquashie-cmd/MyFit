const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/../moments.js','utf8');
const data=new Map();
let profile='a';
const load=()=>new Function('localStorage','profileStorageKey',
  source.slice(source.indexOf('const recent ='),source.indexOf('/* Remember when any'))+
  'return {chooseLive,select,phrases}')({
    getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)
  },k=>profile+k);
const {chooseLive,phrases,select}=load();
const pilot=require('../voice/pilot/scripts.json');
const moments=require('../voice/moments/scripts.json');
const pilotIndex=require('../voice/pilot/index.json');
for(const [coach,tags] of Object.entries(phrases)){
  for(const [id,phrase] of Object.entries(tags)){
    const line=id.startsWith('p:')?pilot[coach][Object.keys(pilotIndex[coach]).indexOf(id.slice(2))]
      :moments[coach][id.replace(/^m:/,'')];
    assert(line.toLowerCase().replace('one more set','one set').includes(phrase),coach+' '+id+' '+phrase);
  }
}
function hear(c,e){
  const choice=chooseLive(c,e);
  choice.played();
  return choice.key;
}
assert.equal(chooseLive('marcus','personal-best').key,hear('marcus','personal-best'));
assert.equal(load().chooseLive('marcus','personal-best').key,'l:personal-best');
profile='b';
assert.equal(hear('marcus','personal-best'),'m:personal-best');
assert.equal(hear('simone','last-set'),'m:last-set');
assert.equal(hear('simone','last-set'),'l:band');
assert.equal(hear('simone','last-set'),'p:last-set');
hear('adrian','ten');
assert.equal(hear('adrian','return-after-break'),'m:return-after-break');
assert.equal(hear('adrian','return-after-break'),'l:band');
hear('mason','workout-start-a');
select('mason','halfway',['halfway-1']).played();
assert.equal(select('mason','last-reps',['last-reps-1','last-reps-2']).key,'last-reps-2');
for(const coach of Object.keys(moments)){
  profile='rotation';
  for(const event of ['personal-best','last-set','workout-start-a','rest','resume-b','effort-high','return-after-break','full-finish']){
    const seen=new Set();
    let prev;
    for(let i=0;i<15;i++){
      const key=hear(coach,event);
      assert.notEqual(key,prev);
      prev=key;
      seen.add(key);
    }
    const size={rest:2,'resume-b':2,'full-finish':2}[event]||3;
    const extra=coach==='marcus'?({'personal-best':2,'last-set':3}[event]||0):0;
    assert.equal(seen.size,size+extra,coach+' '+event);
  }
}
