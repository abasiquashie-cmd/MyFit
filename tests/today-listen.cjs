const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(__dirname+'/../'+p);
const ui=read('layout-ui.c88480e6e3.js').toString(),src=read('coach-audio.982e95b688.js').toString();
const day='2026-12-14',player=new EventTarget(),document=new EventTarget();
let coach='carlos',audio,played=0,kind='legs',blocked=false,oldClicks=0;
const state={meals:{},recovery:{}},rows=[];
const button={isConnected:true,querySelector:()=>label,addEventListener:(t,fn)=>{button.click=()=>fn({stopPropagation(){}})}};
const label={},status={},hear={click(){oldClicks++}};
const ctx=vm.createContext({window:{speechSynthesis:{cancel(){},speak(){throw Error('Device speech')}}},
  document,tab:'Coach',secretaryTour:null,activeProfileId:'a',today:()=>day,S:state,URL,Blob,voiceTurn513:0,
  coachKey:()=>coach,first522:()=>coach,player513:player,stopVoice513(){ctx.voiceTurn513++;player.paused=true},
  recoveryAdvice:r=>r?.pain?'stop':'normal',schedule:()=>Array(7).fill(kind),workoutHistory:()=>rows,
  clipBlob514:async path=>new Blob([read(new URL(path,'https://example.org').pathname.slice(1))]),
  base:new URL('https://example.org/voice/live/'),banks:new Map(),indexPromise:null,
  listen:button,hear,left:{append(){}},el:()=>status,coachUi:{today:false},toggle(){ctx.coachUi.today=true}
});
status.setAttribute=()=>{};
player.removeAttribute=()=>{player.src=''};
player.play=async()=>{
  if(blocked)throw Object.assign(Error(),{name:'NotAllowedError'});
  played++;player.paused=false;
  const res=await fetch(player.src);
  audio=Buffer.from(await res.arrayBuffer());
};
vm.runInContext(src.slice(src.indexOf('async function getClip'),src.indexOf('const pilotRoot'))+
  src.slice(src.indexOf('function hasTrainingSet'),src.indexOf('function conversation'))+
  src.slice(src.indexOf('let stopBriefing'),src.indexOf('const draw = render')),ctx);
vm.runInContext(ui.slice(ui.indexOf("const status = el('small', 'lu-listen-status')"),ui.indexOf("const chev = el('span', 'lu-chev'",ui.indexOf('const playBriefing'))),ctx);
const wait=async()=>{for(let i=0;i<100&&status.textContent.startsWith('Loading');i++)await new Promise(r=>setTimeout(r,5));};
async function verify(bank,key){
  audio=null;button.click();await wait();
  const [start,size]=require('../voice/'+bank+'/index.json')[coach][key];
  assert.deepEqual(audio,read('voice/'+bank+'/'+coach+'.bin').subarray(start,start+size));
  assert.equal(label.textContent,'Stop');button.click();assert.equal(label.textContent,'Listen');
}
(async()=>{
  for(coach of Object.keys(require('../voice/live/index.json')))await verify('live','why-workout');
  assert(ctx.coachUi.today);assert.equal(oldClicks,0);
  coach='carlos';kind='rest';await verify('live','why-meals');
  rows.push({date:day,a:[{reps:8}]});await verify('daily','train');
  state.meals[day]=[{}];await verify('daily','both');
  const count=played;
  button.click();coach='leah';await wait();assert.equal(played,count);
  button.click();button.click();await wait();assert.equal(played,count);
  blocked=true;button.click();await wait();assert.match(status.textContent,/blocked/);
  ctx.dailyClip=async()=>{throw Error('offline')};
  button.click();await wait();assert.match(status.textContent,/unavailable/);
  assert.equal(oldClicks,0);assert.equal(played,count);
  state.recovery[day]={pain:true};button.click();assert.match(status.textContent,/pain/);
})().catch(err=>{console.error(err);process.exitCode=1});
