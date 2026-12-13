const assert=require('node:assert/strict');
const fs=require('node:fs');
const index=require('../voice/checkins/index.json');
const scripts=require('../voice/checkins/scripts.json');
const pilot=require('../voice/pilot/scripts.json');
const moments=require('../voice/moments/scripts.json');
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const seen=new Set([...Object.values(pilot).flat(),...Object.values(moments).flatMap(Object.values)].map(norm));
assert.deepEqual(Object.keys(index).sort(),Object.keys(pilot).sort());
for(const [name,entries] of Object.entries(index)){
  const data=fs.readFileSync(__dirname+'/../voice/checkins/'+name+'.bin');
  let pos=0;
  for(const type of ['busy','menu','cost','forgot','tired','missed']){
    for(const n of [1,2]){
      const key=type+n, [start,length]=entries[key];
      assert.equal(start,pos);
      assert(length>6000);
      pos+=length;
      const phrase=norm(scripts[name][key]);
      assert(!seen.has(phrase),name+' '+key);
      seen.add(phrase);
    }
  }
  assert.equal(pos,data.length);
}
