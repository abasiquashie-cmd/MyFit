/* MyFit 5.74.0: a brand-new profile goes straight into Maya's orientation and she welcomes you. */
(function(){
'use strict';
if(typeof setup596!=='function'||typeof hostLine514==='undefined')return;
const W={"tour-01-welcome": "Hi there! Welcome to MyFit! I’m Maya, and I’m so glad you’re here. Whether you want to build strength, feel more energetic, improve your flexibility or simply develop healthier habits, you’ve come to the right place. Personal training, meals, groceries and progress, all under one roof. Come on in. Let’s get you settled!", "tour-02-way-of-training": "Everyone likes a different amount of guidance. A coach can plan your workouts and meals, you can plan everything yourself, or you can mix both. Pick what suits you now. You can change it any time in Profile."};
Object.assign(hostLine514,W);
try{orientationInstructions[1]=W['tour-02-way-of-training']}catch(_){}
function practicing(){try{return !!localStorage.getItem('myfit-practice-v1')}catch(_){return false}}
function isNew(){
 const p=S.profile||{};
 return !p.name&&!Object.keys(S.meals||{}).length&&!Object.keys(S.work||{}).length&&!(S.measure||[]).length;
}
function clips(){
 try{const h=recorded514().host;if(!h)return null;return [clipUrl514(h,'tour-01-welcome'),clipUrl514(h,'tour-02-way-of-training')]}catch(_){return null}
}
let btn=null,started=false;
try{player513.addEventListener('playing',()=>{started=true;hideBtn()})}catch(_){}
function showBtn(){
 if(btn)return;
 btn=document.createElement('button');btn.type='button';btn.id='hearMaya574';
 btn.textContent='▶ Hear Maya’s welcome';
 btn.style.cssText='position:fixed;left:12px;right:12px;bottom:84px;z-index:70;min-height:56px;border:0;border-radius:16px;background:#a5ef91;color:#101714;font:800 20px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.45)';
 btn.onclick=()=>{hideBtn();play(true)};
 document.body.appendChild(btn);
}
function hideBtn(){if(btn){btn.remove();btn=null}}
function play(){
 const c=clips();
 if(!c||typeof playClips514!=='function'){return}
 try{
  const p=playClips514(c);
  if(p&&p.catch)p.catch(()=>showBtn());
 }catch(_){showBtn()}
 /* if the phone blocked autoplay the audio never starts: offer the button after a moment */
 setTimeout(()=>{try{if(!started&&!btn)showBtn()}catch(_){}},2500);
}
if(practicing())return;
try{
 const s=setup596();
 if(!s.welcome574&&!s.completed&&isNew()){
  s.welcome574=true;
  Object.assign(s,{paused:false,skipped:false,showSkipSafety:false,step:1});
  s.draft.secretaryMode='voice';
  save();
  tab='Home';render();
  setTimeout(()=>play(),700);
 }
}catch(e){}
/* leaving step 1 hides the button */
new MutationObserver(()=>{try{if(btn&&setup596().step!==1)hideBtn()}catch(_){}}).observe(document.body,{childList:true,subtree:true});
})();
