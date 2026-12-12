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
css.textContent='body.quiet574 .ask543{display:none!important}'+'body.focus574 #nav,body.focus574 #ask517,body.focus574 #hint522,body.focus574 #pro1fab,body.focus574 #activeProfileButton,body.focus574 .chip541,body.focus574 #voiceNotice,body.focus574 #app>:not(.orientation-shell){display:none!important}'+'body.focus574 main{padding-bottom:110px!important}';
document.head.appendChild(css);
function tidy(){
 try{
  const q=quiet();document.body.classList.toggle('quiet574',q);document.body.classList.toggle('focus574',q&&!!document.querySelector('#app .orientation-shell'));
 }catch(_){}
}
new MutationObserver(tidy).observe(document.body,{childList:true,subtree:true});
tidy();
})();
