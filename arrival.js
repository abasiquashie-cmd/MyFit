/* MyFit 5.74.0: a brand-new profile goes straight into Maya's orientation and she welcomes you. */
(function(){
'use strict';
if(typeof setup596!=='function'||typeof hostLine514==='undefined')return;
const W={"tour-01-welcome": "Hi there! Welcome to Rep Your World! I’m Maya, and I’m so glad you’re here. Whether you want to build strength, lose weight, tone up, feel more energetic, improve your flexibility or simply develop healthier habits, you’ve come to the right place. Personal training, meals, groceries and progress, all under one roof. Come on in. Let’s get you settled!", "tour-02-way-of-training": "Everyone likes a different amount of guidance. A coach can plan your workouts and meals, you can plan everything yourself, or you can mix both. Pick what suits you now. You can change it any time at the Front Desk."};
Object.assign(hostLine514,W);
try{orientationInstructions[1]="";}catch(_){}
function practicing(){try{return !!localStorage.getItem('myfit-practice-v1')}catch(_){return false}}
function isNew(){
 const p=S.profile||{};
 return !p.name&&!Object.keys(S.meals||{}).length&&!Object.keys(S.work||{}).length&&!(S.measure||[]).length;
}
// coachTick is also registered directly with setInterval. Filter its event source.
const events = dailyEvents;
dailyEvents = function(){
  const s = S.setup596;
  if (document.querySelector('#app .orientation-shell') ||
      (s && !s.completed && !s.skipped && !s.paused)) return [];
  return events.apply(this,arguments);
};
if(practicing())return;
const s=setup596();
if(!s.welcome574&&!s.completed&&isNew()){
  Object.assign(s,{welcome574:true,paused:false,skipped:false,showSkipSafety:false,step:1});
  s.draft.secretaryMode='voice';
  save();
  tab='Home';
  render();
}
let current, audio, scene;
function stop(){
  if(audio) audio.pause();
  audio=null;
}
const silent=!!window.mayaSilent732?.('tour-01-welcome'); // 7.32.0 her new welcome has no recording yet: the words are on screen
function enter(shell){
  const voice=()=>setup596().draft.secretaryMode==='voice';
  const intro=scene=document.createElement('div');
  intro.className='arrival';
  intro.innerHTML=`
    <div class="entry-art" role="img" aria-label="Maya waving at the Rep Your World front desk"></div>
    <div class="entry-doors" aria-hidden="true"></div>
    <div class="entry-bar"><strong class="ryw731"><img src="brand-mark.webp" alt="" width="34" height="34"><span>Rep Your <b>World</b></span></strong><details>
      <summary>Options</summary>
      <button onclick="setupPause596()">Stop orientation</button>
      <button onclick="requestSkipOrientation()">Skip orientation</button>
      <details><summary>Show me how</summary><p></p></details>
    </details></div>
    <div class="entry-copy">
      <small>01 / 06 &nbsp; · &nbsp; MAYA &nbsp; / &nbsp; FRONT DESK</small>
      <h1>Welcome to <span class="nw731">Rep Your World</span><span>.</span></h1>
      <p>I’m Maya. We’ll set your goals, explore your gym and meals, then meet your coach.</p>
      <button class="begin">Start setup &nbsp; →</button>
      <div class="entry-tools"><button></button><button>↻ &nbsp; Replay intro</button></div>
    </div>`;
  intro.querySelector('details p').textContent=shell.querySelector('details p')?.textContent||'';
  const [sound,replay]=intro.querySelectorAll('.entry-tools button');
  if(silent){replay.hidden=true;intro.querySelector('.entry-copy>p').textContent=W['tour-01-welcome'].replace(/^.*?Rep Your World! /,'')}
  const label=()=>{
    sound.textContent=voice()?'Voice on':'Voice off';
    sound.setAttribute('aria-pressed',String(voice()));
  };
  function narrate(){
    stop();
    label();
    if(silent||!voice())return;
    const clip=new Audio(clipUrl514(recorded514().host,'tour-01-welcome'));
    audio=clip;
    clip.play().catch(()=>{if(audio===clip)sound.textContent='Hear Maya'});
  }
  sound.onclick=()=>{
    setupField596('secretaryMode',voice()&&sound.textContent!=='Hear Maya'?'text':'voice');
    narrate();
  };
  replay.onclick=()=>{
    intro.classList.remove('rolling');
    void intro.offsetWidth;
    intro.classList.add('rolling');
    narrate();
  };
  intro.querySelector('.begin').onclick=()=>{stop();orientationMove(1)};
  shell.append(intro);
  label();
  intro.classList.add('rolling');
  narrate();
}
function sync(){
  const shell=document.querySelector('#app .orientation-shell');
  const next=shell?.querySelector('.lobby-scene')?shell:null;
  if(current && next && current!==next && scene){
    current=next;
    scene.classList.remove("rolling");
    next.append(scene);
    return;
  }
  if(current!==next){
    scene=null;
    stop();
    current=next;
  }
  if(!next||next.querySelector('.arrival')||document.hidden)return;
  if([...document.querySelectorAll('#lgGate1,[role=dialog],.sheet517')].some(x=>x.getClientRects().length))return;
  enter(next);
}
new MutationObserver(sync).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','style','class']});
document.addEventListener('visibilitychange',sync);
window.addEventListener('load',sync);
setTimeout(sync,350);
})();
