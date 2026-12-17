const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(__dirname+'/../'+p);
const source=read('features.77cbb16687.js').toString();
const code=source.slice(source.indexOf('/* ===== safety.'),source.indexOf(';window.__myfitFeatures++'));
const scripts=require('../voice/safety/scripts.json'),index=require('../voice/safety/index.json');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const unique=new Set();
for(const [coach,lines] of Object.entries(scripts)){
  const bank=read('voice/safety/'+coach+'.bin');
  assert.equal(lines.length,5);
  let cursor=0;
  lines.forEach((line,i)=>{
    const [start,len]=index[coach][i];
    assert.equal(start,cursor);cursor+=len;
    assert.equal(bank.toString('ascii',start,start+3),'ID3');
    assert(len>8000);
    assert(!/\b(damn|hell|bloody)\b/i.test(line));
    if(!i)assert(line.includes('nine one one')&&line.includes('not medical advice'));
    unique.add(line);
  });
  assert.equal(cursor,bank.length);
}
assert.equal(unique.size,50);
function setup(){
  const pref={voice:true},S={},player=new EventTarget(),document=new EventTarget();
  let coach='Carlos',date='2026-12-01',button,status,observer,html,plays=0,starts=0,blocked=false;
  const sheet={hidden:false,querySelector:()=>({isConnected:true,querySelector:()=>({after(){}})})};
  document.getElementById=()=>sheet;
  document.createElement=()=>({style:{},remove(){},setAttribute(){},append(b,s){button=b;status=s;}});
  player.play=async()=>{
    if(blocked)throw Object.assign(Error('gesture'),{name:'NotAllowedError'});
    plays++;player.dispatchEvent(new Event('playing'));
  };
  player.removeAttribute=()=>{player.src=''};
  const ctx=vm.createContext({document,S,player513:player,activeProfileId:'a',
    URL,Blob,entryStart:()=>starts++,render(){},coachPrefs:()=>pref,today:()=>date,save:()=>true,
    stopVoice513(){},clipBlob514:async path=>new Blob([read(path)]),character58:()=>[coach+' Test'],
    sheet517:h=>{html=h;sheet.hidden=false;button=null;},closeSheet517:()=>{sheet.hidden=true;observer?.()},
    MutationObserver:class{constructor(fn){observer=fn}observe(){}disconnect(){observer=null}}
  });
  ctx.window=ctx;
  vm.runInContext(code,ctx);
  return {ctx,S,pref,player,open:()=>ctx.entryStart('live'),click:()=>button.onclick(),
    get plays(){return plays},get starts(){return starts},get html(){return html},get button(){return button},
    get note(){return status.textContent},coach:n=>coach=n,date:d=>date=d,block:b=>blocked=b};
}
(async()=>{
  const t=setup();t.open();await tick();
  assert.match(t.html,/Safety first/);assert.equal(t.plays,1);
  await t.click();assert.equal(t.starts,0);assert(!t.S.safety534);
  await t.click();assert.equal(t.plays,2);
  t.player.dispatchEvent(new Event('ended'));assert.equal(t.starts,0);
  t.ctx.safetyOk534();assert.equal(t.starts,1);
  for(const slot of [1,2,3,4,1]){
    t.open();await tick();assert.match(t.html,/Quick safety check/);
    assert.equal(t.pref.safetyLast.carlos,slot);
    assert(t.html.includes(scripts.carlos[slot].replaceAll("'","&#39;")));
    await t.click();await t.click();assert.equal(t.pref.safetyLast.carlos,slot);
    t.ctx.safetyOk534();assert.equal(t.player.src,'');
  }
  t.date('2026-12-30');t.open();await tick();
  assert.match(t.html,/Quick safety check/);t.ctx.safetyOk534();
  assert.equal(t.S.safety534.date,'2026-12-01');
  t.date('2026-12-31');t.open();assert.match(t.html,/Safety first/);
  t.ctx.safetyOk534();t.coach('Leah');t.open();assert.match(t.html,/Safety first/);
  t.ctx.closeSheet517();await tick();assert(!t.player.src);
  const m=setup();m.pref.voice=false;m.open();assert.equal(m.button.textContent,'Enable coach voice');assert.equal(m.plays,0);m.click();await tick();assert(m.pref.voice);assert.equal(m.plays,1);assert.equal(m.starts,0);
  const b=setup();b.block(true);b.open();await tick();assert.match(b.note,/Tap Play/);
  b.block(false);await b.click();assert.equal(b.plays,1);
  b.ctx.closeSheet517();assert(!b.player.src);
  b.ctx.safetyGuide534();await tick();assert.equal(b.plays,1);
  const expanded=setup();expanded.open();expanded.ctx.safetyOk534();
  expanded.date('2026-12-07');expanded.open();expanded.ctx.safetyFull534();await tick();
  assert.match(expanded.html,/Safety first/);expanded.ctx.safetyOk534();
  assert.equal(expanded.S.safety534.date,'2026-12-07');
  const slow=setup();slow.open();slow.ctx.safetyOk534();await tick();
  assert.equal(slow.starts,1);assert.equal(slow.plays,0);
  const missing=setup();missing.ctx.clipBlob514=async()=>{throw Error('offline')};
  missing.open();await tick();assert.match(missing.note,/unavailable/);
  assert.equal(missing.starts,0);missing.ctx.safetyOk534();assert.equal(missing.starts,1);
})().catch(e=>{console.error(e);process.exitCode=1});
