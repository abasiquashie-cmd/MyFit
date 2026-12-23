/* MyFit 5.74.0: a brand-new profile starts with blank age, height and weight in setup. */
(function(){
'use strict';
if(typeof setup596!=='function')return;
function blank(r){
 try{
  if(!r||r.blank574)return r;
  r.blank574=true;
  const p=S.profile||{};
  const empty=!p.name&&!Object.keys(S.meals||{}).length&&!Object.keys(S.work||{}).length&&!(S.measure||[]).length;
  if(empty&&!r.completed&&!r.skipped){
   const d=r.draft;
   if(d.age===p.age)d.age='';
   if(d.height===p.height)d.height='';
   if(d.weight===p.weight)d.weight='';
   save();
  }
 }catch(_){}
 return r;
}
const f=setup596;
setup596=function(){return blank(f.apply(this,arguments))};
try{if(S.setup596&&!S.setup596.blank574){blank(S.setup596);render()}}catch(_){}
})();
