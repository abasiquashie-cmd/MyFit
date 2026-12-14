const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const read=file=>fs.readFileSync(__dirname+'/../'+file);
const source=read('coach-audio.982e95b688.js').toString();
const opts=new Function(source.slice(source.indexOf('function replyOptions'),source.indexOf('function nextReply'))+'return replyOptions')();
const index=require('../voice/replies/index.json');
const scripts=require('../voice/replies/scripts.json');
const norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
const used=new Set(['pilot','moments','checkins'].flatMap(folder=>Object.values(require('../voice/'+folder+'/scripts.json')).flatMap(Object.values)).map(norm));
const hashes=new Set();
assert.deepEqual(Object.keys(index).sort(),Object.keys(require('../voice/live/index.json')).sort());
const keys=['humour1','humour2'];
for(const topic of ['change','reps','load','meal','trained','missed','tired','busy','menu','cost','forgot']){
 for(const option of opts(topic))if(option.startsWith('new'))keys.push(topic+option.slice(3));
}
for(const [coach,entries] of Object.entries(index)){
 const data=read('voice/replies/'+coach+'.bin');
 assert.deepEqual(Object.keys(entries).sort(),keys.sort());
 let pos=0;
 for(const [key,[offset,size]] of Object.entries(entries)){
  const line=norm(scripts[coach][key]);
  assert(line&&!used.has(line),coach+' '+key);used.add(line);
  assert.equal(offset,pos);assert(size>6000);
  pos+=size;
  const clip=data.subarray(offset,pos);
  assert.equal(clip.toString('ascii',0,3),'ID3');
  hashes.add(crypto.createHash('sha256').update(clip).digest('hex'));
 }
 assert.equal(pos,data.length);
}
assert.equal(hashes.size,200);
