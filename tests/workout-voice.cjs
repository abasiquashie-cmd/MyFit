const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(__dirname+'/../'+p);
const source=read('coach-audio.982e95b688.js').toString();
const tick=()=>new Promise(r=>setImmediate(r));
class Element{
  style={};isConnected=true;
  setAttribute(){}
  append(button,status){this.button=button;this.status=status;}
  prepend(row){this.row=row;}
}
function setup(voice){
  const app=new Element(),pref={voice},player=new EventTarget(),document=new EventTarget();
  document.createElement=()=>new Element();
  document.querySelector=()=>null;
  let count=0,blocked=false;
  player.paused=true;
  player.play=async()=>{
    if(blocked)throw Object.assign(Error('autoplay'),{name:'NotAllowedError'});
    player.paused=false;count++;
  };
  player.removeAttribute=()=>{player.src=''};
  const ctx=vm.createContext({window:{},coachKey:()=>'carlos',first522:()=>'Carlos',mildIds:{carlos:[]},
    pending:false,player513:player,document,activeProfileId:'a',tab:'Workout',entryMode:'',secretaryTour:null,
    S:{},today:()=>'2026-12-14',getClip:async (coach,id)=>{assert.equal(id,'why-workout');return new Blob(['intro'])},
    voiceTurn513:0,stopVoice513(){player.paused=true;ctx.voiceTurn513++},save:()=>true,coachPrefs:()=>pref,URL});
  vm.runInContext(source.slice(source.indexOf('let overviewOpen='),source.indexOf('const draw = render')),ctx);
  return {app,pref,ctx,player,open:()=>ctx.workoutOverview(app),block:v=>blocked=v,get count(){return count}};
}
(async()=>{
  const t=setup(true);t.open();await tick();assert.equal(t.count,1);
  t.ctx.window.stopWorkoutOverview();assert(t.player.paused);
  const slow=setup(true);slow.open();slow.ctx.window.stopWorkoutOverview();await tick();assert.equal(slow.count,0);
  const m=setup(false);m.open();assert.equal(m.count,0);
  assert.equal(m.app.row.button.textContent,'Enable coach voice');
  await m.app.row.button.onclick();assert(m.pref.voice);assert.equal(m.count,1);
  await m.app.row.button.onclick();assert(m.player.paused);
  const b=setup(true);b.block(true);b.open();await tick();
  assert.match(b.app.row.status.textContent,/Tap/);b.block(false);await b.app.row.button.onclick();assert.equal(b.count,1);
  const switched=setup(true);switched.open();switched.ctx.activeProfileId='b';await tick();assert.equal(switched.count,0);
  const pain=setup(true);pain.ctx.S.recovery={'2026-12-14':{pain:true}};pain.open();await tick();assert.equal(pain.count,0);
  const entries=require('../voice/live/index.json');
  for(const [coach,bank] of Object.entries(entries)){
    const [offset,len]=bank['why-workout'];
    assert(len>6000&&offset+len<=read('voice/live/'+coach+'.bin').length);
  }
})().catch(e=>{console.error(e);process.exitCode=1});
