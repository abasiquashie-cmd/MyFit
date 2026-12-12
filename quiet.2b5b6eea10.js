/* MyFit 5.74.2: a brand-new profile (or a setup in progress) gets no coach meal/workout nudges and no duplicate "How do you want to use MyFit?" card. */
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
css.textContent='body.quiet574 .ask543{display:none!important}';
document.head.appendChild(css);
function tidy(){
 try{
  document.body.classList.toggle('quiet574',quiet());
 }catch(_){}
}
new MutationObserver(tidy).observe(document.body,{childList:true,subtree:true});
tidy();
})();
