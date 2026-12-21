// Exercise the production Coach controls and packed MP3 lookup with a small DOM and player double.
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const read=path=>fs.readFileSync(__dirname+'/../'+path);
const index=require('../voice/moments/index.json');
class Element {
  children=[]; style={}; isConnected=true;
  append(...items){this.children.push(...items);}
  prepend(item){this.children.unshift(item);}
  replaceChildren(){this.children=[];}
  add(){}
  all(){return [this,...this.children.flatMap(x=>x.all())];}
}
const date='2026-12-13';
const add=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const player=new EventTarget();
player.paused=true;
let coach,rows,played,fail=false;
const pref={voice:true,mealGoal:date,workoutGoal:date,mealFeedback:{[date]:'Too busy'}};
const state={meals:{}};
const ctx=vm.createContext({
  URL,Blob,document:{createElement:()=>new Element(),baseURI:'https://example.org/'},Option:class{},
  coachPrefs:()=>pref,activeProfileId:'a',character58:()=>[coach],first522:()=>coach,
  today:()=>date,addDays518:add,S:state,tab:'Coach',secretaryTour:null,player513:player,
  voiceTurn513:0,pending:false,save:()=>true,schedule:()=>Array(7).fill('work'),
  workoutHistory:()=>rows,window:{},clipBlob514:async url=>new Blob([read(new URL(url,'https://example.org/').pathname.slice(1))]),
  playClip513:async blob=>{
    if(fail)throw Error('blocked');
    played=Buffer.from(await blob.arrayBuffer());
    player.dispatchEvent(new Event('playing'));
  }
});
const m=read('moments.js').toString(),c=read('coach-audio.982e95b688.js').toString();
vm.runInContext(m.slice(m.indexOf('var base ='),m.indexOf('var lastPlay'))+
 m.slice(m.indexOf('function bankOf'),m.indexOf('function calm'))+
 'window.coachMoments={clip};',ctx);
vm.runInContext(c.slice(c.indexOf('function coachKey'),c.indexOf('function intensityBand'))+
 c.slice(c.indexOf('let repliesIndex'),c.indexOf('function pilotControls')),ctx);
function buttons(){
  const root=new Element();
  ctx.conversation(root,{end:date,total:3});
  return root.all().filter(x=>x.textContent==='Hear coach');
}
(async()=>{
  rows=Array.from({length:14},(_,i)=>({date:add(date,-i),name:'Press',a:[{load:0,reps:10}],r:{}}));
  for(const row of rows)state.meals[row.date]=[{}];
  for(coach of Object.keys(index)){
    const bank=read('voice/moments/'+coach+'.bin');
    const controls=buttons();
    assert.equal(controls.length,2);
    for(const [i,topic] of ['win-food','win-streak'].entries()){
      for(const n of [1,2]){
        played=null;
        controls[i].onclick();
        await new Promise(resolve=>setImmediate(resolve));
        const [start,size]=index[coach].recap[topic+'-'+n];
        assert.deepEqual(played,bank.subarray(start,start+size),coach+' '+topic+n);
        assert.equal(controls[i].textContent,'Hear coach');
      }
    }
  }
  rows[0].a=[{load:85,reps:8}];
  rows[1].a=[{load:80,reps:8}];
  for(coach of Object.keys(index)){
    const controls=buttons();
    assert.equal(controls.length,3);
    const bank=read('voice/moments/'+coach+'.bin');
    for(const n of [1,2]){
      played=null;
      controls[1].onclick();
      await new Promise(resolve=>setImmediate(resolve));
      const [start,size]=index[coach].recap['win-best-'+n];
      assert.deepEqual(played,bank.subarray(start,start+size));
    }
  }
  rows[0].a=[{load:80,reps:10}];
  assert.equal(buttons().length,3);
  const extra=require('../voice/replies/index.json');
  for(coach of Object.keys(index)){
    const bank=read('voice/replies/'+coach+'.bin');
    for(const key of Object.keys(extra[coach])){
      const [start,size]=extra[coach][key];
      const audio=await ctx.newReply(coach,key);
      assert.deepEqual(Buffer.from(await audio.arrayBuffer()),bank.subarray(start,start+size));
    }
    for(const id of ['reps1','reps2']){
      played=null;
      buttons()[1].onclick();
      await new Promise(resolve=>setImmediate(resolve));
      const [start,size]=extra[coach][id];
      assert.deepEqual(played,bank.subarray(start,start+size),coach+' '+id);
    }
  }
  // Exercise the same click path the profile check-in uses.
  const screen=()=>{
    const root=new Element();
    ctx.conversation(root,{end:date,total:3});
    return label=>root.all().find(x=>x.textContent===label);
  };
  coach='marcus';
  // 6.9.3: the mood is answered in the daily check-in sheet; the voice card offers a button to it.
  assert(screen()('Check in'));
  pref.moodByCoach={...pref.moodByCoach,marcus:{value:'stressed',date}};
  const screenA=screen();
  assert(screenA('Update today\u2019s check-in'));
  await screenA('Hear response').onclick();
  await new Promise(resolve=>setImmediate(resolve));
  const daily=require('../voice/daily/index.json');
  const verifyClip=id=>{
    const [offset,size]=daily.marcus[id];
    assert.deepEqual(played,read('voice/daily/marcus.bin').subarray(offset,offset+size));
  };
  verifyClip('stressed');
  coach='leah';
  assert(!screen()('Hear response'));
  coach='marcus';
  pref.moodByCoach.marcus.date=add(date,-2);
  const follow=screen();
  follow('Hear follow-up').onclick();
  await new Promise(resolve=>setImmediate(resolve));
  verifyClip('afterStressed');
  follow('Forget this mood').onclick();
  assert(!pref.moodByCoach.marcus);
  assert(!follow('Hear follow-up'));
  fail=true;
  buttons()[0].onclick();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(pref.replyHistory[coach+'-win-food'],2);
  pref.voice=false;assert.equal(buttons().length,0);
  pref.voice=true;state.recovery={[date]:{pain:true}};assert.equal(buttons().length,0);
  state.recovery={};delete state.meals[add(date,-3)];rows=rows.slice(0,7);
  assert.equal(buttons().length,3);
})().catch(e=>{console.error(e);process.exitCode=1;});
