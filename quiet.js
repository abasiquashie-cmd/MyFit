/* MyFit 5.74.2: a brand-new profile (or a setup in progress) gets no coach nudges, no duplicate use-mode card, and during orientation shows only the orientation (no tab bar, coach/trainer buttons or other cards). */
(function(){
'use strict';
function quiet(){
 try{
  const s=S.setup596,p=S.profile||{};
  if(s&&s.completed)return false;
  const empty=!p.name&&!Object.keys(S.meals||{}).length&&!Object.keys(S.work||{}).length&&!(S.measure||[]).length;
  if(empty)return true;
  return !!(s&&!s.skipped&&!s.paused);
 }catch(_){return false}
}
if(typeof needs522==='function'){
 const n=needs522;
 needs522=function(){return quiet()?null:n.apply(this,arguments)};
}
const css=document.createElement('style');
css.textContent='body.quiet574 .ask543{display:none!important}'+'body.focus574 #nav,body.focus574 #ask517,body.focus574 #hint522,body.focus574 #pro1fab,body.focus574 #activeProfileButton,body.focus574 .chip541,body.focus574 #voiceNotice,body.focus574 #app>:not(.orientation-shell){display:none!important}'+'body.focus574 main{padding-bottom:110px!important}'+'body.focus574 #hearMaya574{bottom:16px!important}'+'body.focus574 .secretary-buttons{display:grid!important;gap:12px;margin-top:16px}'+'body.focus574 .secretary-buttons button:first-child{width:100%;min-height:64px;font-size:21px;font-weight:800;background:var(--k-a5ef91,#a5ef91)!important;color:var(--k-101714,#101714)!important;border:0;border-radius:16px}'+'body.focus574 .secretary-buttons button:not(:first-child){width:100%;min-height:52px;font-size:18px}';
document.head.appendChild(css);
function tidy(){
 try{
  const q=quiet();document.body.classList.toggle('quiet574',q);document.body.classList.toggle('focus574',q&&!!document.querySelector('#app .orientation-shell'));
 }catch(_){}
}
new MutationObserver(tidy).observe(document.body,{childList:true,subtree:true});
tidy();
/* the front-desk doors and welcome animate once: replay them when they are actually visible (not behind the terms or safety sheet) */
function replay(){
 try{
  const sc=document.querySelector('#app .lobby-scene');
  if(!sc||sc.dataset.played574==='1'||!sc.offsetParent)return;
  const gate=document.querySelector('#lgGate1:not([hidden])');
  if(gate&&gate.offsetParent!==null)return;
  if(document.querySelector('.sheet517:not([hidden]),#sheet517:not([hidden]),[role=dialog]:not([hidden])'))return;
  sc.dataset.played574='1';
  const parts=sc.querySelectorAll('.lobby-photo,.lobby-door,.lobby-welcome');
  parts.forEach(e=>{e.style.animation='none'});
  void sc.offsetWidth;
  parts.forEach(e=>{e.style.animation=''});
 }catch(_){}
}
new MutationObserver(()=>setTimeout(replay,50)).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});
setTimeout(replay,400);
})();
