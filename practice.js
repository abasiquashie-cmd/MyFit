/* MyFit 5.73.0: practice mode. A temporary "Practice" profile that is deleted when you finish. */
(function(){
'use strict';
if(typeof readProfileDirectory!=='function'||typeof profileDirectoryKey==='undefined')return;
const MK='myfit-practice-v1';
const mark=()=>{try{return JSON.parse(localStorage.getItem(MK)||'null')}catch(_){return null}};
function dir(){try{return readProfileDirectory()}catch(_){return null}}
function removePractice(m,d){
 /* only ever removes the profile this feature made, and never the profile it came from */
 if(!m||!d||!m.practice||!m.home||m.practice===m.home)return false;
 const p=d.profiles.find(x=>x.id===m.practice);
 if(!p||p.label!=='Practice'||!d.profiles.some(x=>x.id===m.home))return false;
 const keys=profileKeys(m.practice);
 const next={...d,profiles:d.profiles.filter(x=>x.id!==m.practice),active:d.active===m.practice?m.home:d.active};
 localStorage.setItem(profileDirectoryKey,JSON.stringify(next));
 keys.forEach(k=>localStorage.removeItem(k));
 localStorage.removeItem(MK);
 return true;
}
window.practiceStart572=function(){
 const d=dir();if(!d||profileDirectoryInvalid)return;
 if(mark())return alert('Practice mode is already set up. Use Finish practice first.');
 const id='practice-'+Date.now().toString(36);
 try{
  localStorage.setItem(MK,JSON.stringify({home:d.active,practice:id}));
  localStorage.setItem(profileDirectoryKey,JSON.stringify({...d,profiles:[...d.profiles,{id,label:'Practice'}],active:id}));
 }catch(_){return alert('Could not start practice mode. Check browser storage and try again.')}
 location.reload();
};
window.practiceFinish572=function(){
 const m=mark(),d=dir();
 if(!m||!d)return;
 if(!confirm('Finish practice? The practice profile and everything you entered in it will be deleted. Your own profile is not touched.'))return;
 if(removePractice(m,d)){location.reload();return}
 try{localStorage.setItem(profileDirectoryKey,JSON.stringify({...d,active:m.home}));localStorage.removeItem(MK)}catch(_){}
 location.reload();
};
const m0=mark(),d0=dir();
const inPractice=!!(m0&&d0&&d0.active===m0.practice);
/* left over from an interrupted practice: tidy up when the real profile is open */
if(m0&&d0&&!inPractice&&d0.active===m0.home)try{removePractice(m0,d0)}catch(_){}
/* Help: a Practice mode entry */
if(typeof helpPanel==='function'){
 const hp=helpPanel;
 helpPanel=function(){
  const base=hp.apply(this,arguments);
  const card=inPractice
   ?'<details class="daily-disclosure" open><summary>Practice mode</summary><p>You are practising. Nothing here is saved to your own profile.</p><button class="alt wide" onclick="practiceFinish572()">Finish practice</button></details>'
   :'<details class="daily-disclosure"><summary>Practice mode</summary><p>Try logging a meal, a workout and your rings in a temporary Practice profile. When you finish, it is deleted and your own profile stays exactly as it is.</p><button class="alt wide" onclick="practiceStart572()">Start practice mode</button></details>';
  return base.replace(/<details class="daily-disclosure"><summary>Back up or restore records/,card+'$&');
 };
}
if(!inPractice)return;
/* inside practice: skip the first-run tour, show the banner, and say the practice line */
try{const s=setup596();if(!s.completed&&!s.skipped){Object.assign(s,{paused:true,skipped:true,showSkipSafety:false});save()}}catch(_){}
const css=document.createElement('style');
css.textContent='#practice572{position:sticky;top:0;z-index:60;background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714);font:700 16px/1.3 system-ui,sans-serif;padding:10px 12px;display:flex;gap:10px;align-items:center;justify-content:space-between}#practice572 button{min-height:44px;border:2px solid var(--k-101714,#101714);background:var(--k-101714,#101714);color:var(--k-a5ef91,#a5ef91);border-radius:12px;padding:0 14px;font:700 15px system-ui,sans-serif}';
document.head.appendChild(css);
function banner(){
 if(document.getElementById('practice572'))return;
 const b=document.createElement('div');b.id='practice572';b.setAttribute('role','status');
 b.innerHTML='<span>PRACTICE MODE · nothing is saved to your profile</span><button type="button" onclick="practiceFinish572()">Finish practice</button>';
 document.body.insertBefore(b,document.body.firstChild);
}
banner();
new MutationObserver(banner).observe(document.body,{childList:true});
try{if(!sessionStorage.getItem('practiceSaid572')){sessionStorage.setItem('practiceSaid572','1');
 const u=(typeof recorded514==='function'&&recorded514().host)?clipUrl514(recorded514().host,'tour-21-interactive-practice'):null;
 if(u&&typeof playClips514==='function')setTimeout(()=>playClips514([u]).catch(()=>{}),900)}}catch(_){}
try{render()}catch(_){}
})();
