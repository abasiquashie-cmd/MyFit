const assert=require('node:assert/strict');
const fs=require('node:fs');
const index=require('../voice/moments/index.json');
const scripts=require('../voice/moments/scripts.json');
const pilot=require('../voice/pilot/scripts.json');
assert.equal(Object.keys(index).length,10);
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
for(const [coach,banks] of Object.entries(index)){
  const bank=fs.readFileSync(__dirname+'/../voice/moments/'+coach+'.bin');
  const used=new Set(pilot[coach].map(norm));
  const ranges=Object.entries(Object.assign({},...Object.values(banks))).sort((a,b)=>a[1][0]-b[1][0]);
  let cursor=0;
  for(const [key,[start,length]] of ranges){
    const line=norm(scripts[coach][key]);
    assert(!used.has(line),coach+' '+key);
    used.add(line);
    assert.equal(start,cursor);
    assert(length>4800);
    cursor+=length;
  }
  assert.equal(cursor,bank.length);
  assert.equal(ranges.length,coach==='marcus'?56:47);
}
