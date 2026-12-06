/* MyFit 5.36.1 Pro (trainer icon, movable icons, message alerts): "My trainer". Optional. Does nothing until the person enters a trainer's invite code.
   Needs voices.js: pro:{server:'https://...workers.dev'}. Sends only what the person agrees to share. */
(function(){
var CFG=function(){return(window.MYFIT_VOICES&&window.MYFIT_VOICES.pro&&window.MYFIT_VOICES.pro.server||"").replace(/\/+$/,"")};
function e(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var CATS=[["profile","Profile and goals","name, age, height, weight, goal, training days"],["body","Weight, measurements and check-ins","weight, measurements, sleep, energy, mood, aches, steps"],["training","Workouts","exercises, sets, reps and weights"],["food","Meals and calories","calories, protein, carbs, fat, water, meals logged"],["health","Allergies","food allergies you entered, so your trainer can keep you safe"]];
function pid(){try{return typeof activeProfileId!=="undefined"?activeProfileId:"main"}catch(x){return"main"}}
function key(){return"myfit-pro-v1:"+pid()}
function ld(){try{return JSON.parse(localStorage.getItem(key())||"null")}catch(x){return null}}
function sv(o){try{if(o)localStorage.setItem(key(),JSON.stringify(o));else localStorage.removeItem(key())}catch(x){}}
function call(p,b,keep){var s=CFG();if(!s)return Promise.reject(new Error("MyFit Pro is not set up in this copy of MyFit."));
 return fetch(s+p,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b||{}),keepalive:!!keep}).then(function(r){return r.json().then(function(j){if(!r.ok){var er=new Error(j.error||"Something went wrong");er.status=r.status;throw er}return j})})}
// ---- build what to share ----
function today(){return new Date().toISOString().slice(0,10)}
function d90(){return new Date(Date.now()-90*864e5).toISOString().slice(0,10)}
function djb(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h}
function build(cons){
 var days={},st0=ld(),lo=(st0&&st0.from)||d90();function D(d){return d>=lo&&d<=today()?(days[d]=days[d]||{}):null}
 (S.measure||[]).forEach(function(m){var o=D(m.date);if(!o||!m.v)return;if(+m.v[0]>0)o.w=+m.v[0];for(var i=1;i<5;i++)if(m.v[i]!==""&&m.v[i]!=null&&+m.v[i]>0)o["m"+(i-1)]=+m.v[i]});
 Object.keys(S.meals||{}).forEach(function(d){var o=D(d);if(!o)return;var en=S.meals[d]||[],items=[],water=0;en.forEach(function(x){if(x.drink5326){(x.items||[]).forEach(function(i){water+=+i.g||0})}else items=items.concat(x.items||[])});
  var t=totals(items);o.k=t[0];o.p=t[1];o.c=t[2];o.f=t[3];o.meals=en.length;if(water)o.water=Math.round(water)});
 var ex={};Object.keys(S.setDetails||{}).forEach(function(k){var p=k.split("|"),d=/^\d{4}-\d{2}-\d{2}$/.test(p[0])?p[0]:p[1],n=/^\d{4}-\d{2}-\d{2}$/.test(p[0])?p[1]:p[0];if(!D(d))return;
  var sets=S.setDetails[k]||[];(ex[d]=ex[d]||[]).push({n:n,s:sets.length,l:Math.max.apply(null,sets.map(function(z){return+z.load||0}).concat([0])),r:+(sets.slice().sort(function(a,b){return(+b.load||0)-(+a.load||0)})[0]||{}).reps||0});
  var o=days[d];o.sets=(o.sets||0)+sets.length;o.vol=(o.vol||0)+Math.round(sets.reduce(function(a,z){return a+(+z.load||0)*(+z.reps||0)},0))});
 Object.keys(ex).forEach(function(d){days[d].ex=ex[d].slice(0,40)});
 var ci=S.checkin518||{};Object.keys(ci).forEach(function(d){var o=D(d);if(!o)return;var c=ci[d];if(c.sleep!=null)o.sleep=+c.sleep;if(c.energy!=null)o.energy=+c.energy;if(c.mood)o.mood=String(c.mood);if(c.ache)o.ache=String(c.ache)});
 Object.keys(S.steps518||{}).forEach(function(d){var o=D(d);if(o)o.steps=+S.steps518[d]||0});
 // strip categories that are off (the server checks again)
 Object.keys(days).forEach(function(d){var o=days[d];if(!cons.body)["w","m0","m1","m2","m3","sleep","energy","mood","ache","steps"].forEach(function(k){delete o[k]});if(!cons.food)["k","p","c","f","meals","water"].forEach(function(k){delete o[k]});if(!cons.training){delete o.sets;delete o.vol;delete o.ex}});
 return days}
function profileOut(cons){var p=S.profile||{},o={};if(cons.profile){o={name:p.name||"",age:p.age,height:p.height,weight:p.weight,sex:p.sex,goal:p.goal,days:p.days};try{o.coach=coachStyles[activeCoach()][0]}catch(x){}}
 if(cons.health){try{var a=prefs().allergies516;o.allergies=Array.isArray(a)?a.join(", "):(a&&typeof a==="object"?Object.keys(a).filter(function(k){return a[k]}).join(", "):String(a||""))}catch(x){}}return o}
var syncing=false;
function syncNow(full,keep){var st=ld();if(!st||!st.token||st.paused||syncing||!CFG()||navigator.onLine===false)return Promise.resolve();
 syncing=true;st.tried=Date.now();sv(st);var cons=st.consent||{},all=build(cons),sent=full?{}:(st.sent||{}),send={},nh={};
 Object.keys(all).forEach(function(d){var h=djb(JSON.stringify(all[d]));nh[d]=h;if(sent[d]!==h)send[d]=all[d]});
 var ph=djb(JSON.stringify(profileOut(cons))),body={t:st.token,days:send};if(full||st.ph!==ph)body.profile=profileOut(cons);if(full)body.consent=cons;
 if(!Object.keys(send).length&&!body.profile&&!full&&st.last&&Date.now()-st.last<6*3600e3){return call("/api/c/status",{t:st.token},keep).then(function(r){var s2=ld();if(s2){s2.unread=r.unread||0;s2.paused=!!r.paused;sv(s2)}syncing=false;refresh()}).catch(function(er){syncing=false;if(er.status===401){sv(null);refresh()}})}
 return call("/api/c/sync",body,keep).then(function(r){var s2=ld();if(!s2)return;s2.sent=nh;s2.ph=ph;s2.last=Date.now();s2.unread=r.unread||0;if(r.paused)s2.paused=true;sv(s2);syncing=false;refresh()}).catch(function(er){syncing=false;if(er.status===401){sv(null);note("Your trainer connection has ended. Nothing more is being shared.");refresh()}})}
var pending=null;function schedule(){var st=ld();if(!st||!st.token||st.paused)return;if(pending)return;
 var gap=st.saver?864e5:15*60e3;if(Date.now()-(st.tried||0)<gap&&sessionStorage.getItem("pro1s"))return;
 pending=setTimeout(function(){pending=null;try{sessionStorage.setItem("pro1s","1")}catch(x){}syncNow()},4000)}
document.addEventListener("visibilitychange",function(){var st=ld();if(document.visibilityState==="hidden"&&st&&st.token&&!st.paused&&!st.saver&&Date.now()-(st.tried||0)>60e3)syncNow(false,true)});
// ---- UI ----
var css='<style>.pr1 h3{margin:0 0 4px}.pr1 small{opacity:.75}.pr1 p{font-size:13.5px;line-height:1.4;margin:6px 0}.pr1 .go{display:block;width:100%;margin-top:10px;padding:14px;font-weight:700;border-radius:12px}.pr1 .tg{display:flex;gap:10px;align-items:flex-start;margin:10px 0;font-size:14px}.pr1 .tg input{width:22px;height:22px;flex:none;margin-top:2px}.pr1 input[type=text]{width:100%;padding:14px;border-radius:12px;font-size:20px;letter-spacing:3px;text-transform:uppercase;text-align:center}.pr1 .msg{max-width:80%;padding:9px 12px;border-radius:14px;margin:6px 0;font-size:14px;white-space:pre-wrap}.pr1 .me{margin-left:auto;background:var(--accent,#2f9e6e);color:#fff}.pr1 .th{background:rgba(127,127,127,.18)}.pr1 .er{color:#e5484d;font-size:13px;min-height:18px}.pro1c .pr1b{display:inline-block;margin:6px 6px 0 0;padding:10px 14px;border-radius:10px;font-weight:700}</style>';
function note(t){try{sheet517(css+'<div class="pr1"><h3>My trainer</h3><p>'+e(t)+'</p><button class="go" onclick="closeSheet517()">OK</button></div>')}catch(x){}}
function ago(t){if(!t)return"not yet";var m=Math.round((Date.now()-t)/6e4);return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" d ago"}
function card(){var st=ld(),h='<section class="pro1c"><div class="pr1">';
 if(!st||!st.token){h+='<h3>My trainer</h3><p>Have a personal trainer or gym that uses MyFit Pro? Connect with their invite code. You choose what they can see, and you can stop any time. Without a code, nothing leaves your phone.</p><button class="pr1b" onclick="pro1Code()">Enter invite code</button>'}
 else{h+='<div style="display:flex;justify-content:space-between;align-items:center"><h3>My trainer</h3><small>'+(st.paused?"Sharing paused":"Connected")+'</small></div><p><b>'+e(st.trainer||"Your trainer")+'</b>'+(st.gym?'<br><small>'+e(st.gym)+' · last synced '+e(ago(st.last))+'</small>':'')+'</p>'
 +'<button class="pr1b" onclick="pro1Msgs()">Messages'+(st.unread?" ("+st.unread+" new)":"")+'</button><button class="pr1b" onclick="pro1Manage()">What my trainer sees</button>'}
 return h+'</div></section>'}
window.pro1Code=function(){sheet517(css+'<div class="pr1"><h3>Enter invite code</h3><p>Your trainer gives you an 8-character code.</p><input type="text" id="pro1code" maxlength="9" placeholder="XXXX-XXXX" autocomplete="off"><div class="er" id="pro1er"></div><button class="go" onclick="pro1Check()">Continue</button><button class="go" onclick="closeSheet517()">Cancel</button></div>')};
window.pro1Check=function(){var c=document.getElementById("pro1code").value;call("/api/c/connect",{code:c,preview:1}).then(function(r){consent(c,r)}).catch(function(er){var x=document.getElementById("pro1er");if(x)x.textContent=er.message})};
function consent(code,tr){var b='<div class="pr1"><h3>'+e(tr.trainer)+' wants to connect</h3><small>'+e(tr.gym)+'</small><p><b>'+e(tr.trainer)+'</b> is a real person, not your coach character. If you agree, the items you leave on below are sent to MyFit Pro and shown to '+e(tr.trainer)+' and '+e(tr.gym)+' on their computers.</p>';
 CATS.forEach(function(c){b+='<label class="tg"><input type="checkbox" checked data-c="'+c[0]+'"><span><b>'+e(c[1])+'</b><br><small>'+e(c[2])+'</small></span></label>'});
 b+='<label class="tg"><input type="checkbox" id="pro1h" checked><span>Include my last 90 days</span></label><p><small>Progress photos are never shared. Nothing else leaves your phone. Uses about 100 KB a month. You can pause, change this, or disconnect and delete your shared data any time in Profile > My trainer. Your trainer\'s own privacy policy also applies to what they see. Read the Privacy Policy in About and legal.</small></p><div class="er" id="pro1er"></div><button class="go" id="pro1ok">Agree and connect</button><button class="go" onclick="closeSheet517()">Not now</button></div>';
 sheet517(css+b);document.getElementById("pro1ok").onclick=function(){var cons={photos:false};document.querySelectorAll(".pr1 input[data-c]").forEach(function(i){cons[i.dataset.c]=i.checked});var nick=(S.profile&&S.profile.name)||"";
  call("/api/c/connect",{code:code,nickname:nick,consent:cons}).then(function(r){var st={token:r.token,trainer:r.trainer,gym:r.gym,consent:cons,paused:false,sent:{},connectedAt:Date.now(),since:document.getElementById("pro1h").checked?90:0};st.from=st.since?d90():today();sv(st);closeSheet517();syncNow(true).then(function(){refresh()});refresh()}).catch(function(er){document.getElementById("pro1er").textContent=er.message})}}
window.pro1Manage=function(){var st=ld();if(!st)return;call("/api/c/status",{t:st.token}).then(function(r){st.consent=r.consent;st.paused=r.paused;sv(st);var b='<div class="pr1"><h3>What '+e(r.trainer)+' sees</h3><small>'+e(r.gym)+'</small>';
  CATS.forEach(function(c){b+='<label class="tg"><input type="checkbox" '+(r.consent[c[0]]?"checked":"")+' data-c="'+c[0]+'"><span><b>'+e(c[1])+'</b><br><small>'+e(c[2])+'</small></span></label>'});
  b+='<label class="tg"><input type="checkbox" id="pro1s" '+(st.saver?"checked":"")+'><span>Data saver: send only when I open MyFit</span></label>';
  b+='<label class="tg"><input type="checkbox" id="pro1n" '+(pushOn()?"checked":"")+' onchange="pro1Push(this)"><span><b>Alert me when '+e(r.trainer)+' writes</b><br><small>A notification even when MyFit is closed. It says only that there is a message, never what it says.</small></span></label><div class="er" id="pro1pe"></div>';
  b+='<p><small>Last synced '+e(ago(st.last))+'. '+(r.lastViewed?"Your trainer last looked at your data "+e(ago(Date.parse(r.lastViewed)))+".":"Your trainer has not looked yet.")+'</small></p>';
  if(r.sharedNotes&&r.sharedNotes.length){b+='<h4>Notes shared with you</h4>'+r.sharedNotes.map(function(n){return'<p>'+e(n.body)+'<br><small>'+e(String(n.created).slice(0,10))+'</small></p>'}).join("")}
  b+='<button class="go" id="pro1sv">Save</button><button class="go" id="pro1p">'+(r.paused?"Resume sharing":"Pause sharing")+'</button><button class="go" id="pro1d" style="color:#e5484d">Disconnect and delete my shared data</button><button class="go" onclick="closeSheet517()">Close</button></div>';
  sheet517(css+b);
  document.getElementById("pro1sv").onclick=function(){var c2={photos:false},ch=false;document.querySelectorAll(".pr1 input[data-c]").forEach(function(i){c2[i.dataset.c]=i.checked;if(!!r.consent[i.dataset.c]!==i.checked)ch=true});st.saver=document.getElementById("pro1s").checked;st.consent=c2;sv(st);closeSheet517();if(ch)syncNow(true);refresh()};
  document.getElementById("pro1p").onclick=function(){call("/api/c/pause",{t:st.token,paused:!r.paused}).then(function(){st.paused=!r.paused;sv(st);closeSheet517();if(!st.paused)syncNow(true);refresh()})};
  document.getElementById("pro1d").onclick=function(){if(!confirm("Disconnect from "+r.trainer+" and delete everything shared with them, including messages? Your data on this phone is not touched."))return;call("/api/c/disconnect",{t:st.token}).then(function(){try{localStorage.removeItem(pk())}catch(x){}pidb("pro",null);sv(null);closeSheet517();refresh()})}
 }).catch(function(er){if(er.status===401){sv(null);refresh();note("Your trainer connection has ended.")}else note("Could not reach the server. Try again later.")})};
window.pro1Msgs=function(){var st=ld();if(!st)return;call("/api/c/inbox",{t:st.token}).then(function(r){st.unread=0;sv(st);if(pushOn())pidb("pro",{server:CFG(),token:st.token,trainer:st.trainer||"",seen:0});refresh();
  sheet517(css+'<div class="pr1"><h3>'+e(r.trainer)+'</h3><small>Your trainer, not your coach</small><div id="pro1l" style="max-height:48vh;overflow:auto;margin:8px 0">'+(r.messages.map(function(m){return'<div class="msg '+(m.from_trainer?"th":"me")+'">'+e(m.body)+'</div>'}).join("")||'<p><small>No messages yet. Say hello.</small></p>')+'</div><div style="display:flex;gap:8px"><input id="pro1m" type="text" style="letter-spacing:0;text-transform:none;font-size:16px;padding:12px" maxlength="1000" placeholder="Message"><button id="pro1s2" style="padding:0 16px;border-radius:12px;font-weight:700">Send</button></div><div class="er" id="pro1er"></div><button class="go" onclick="closeSheet517()">Close</button></div>');
  var l=document.getElementById("pro1l");l.scrollTop=1e6;var go=function(){var v=document.getElementById("pro1m").value.trim();if(!v)return;call("/api/c/send",{t:st.token,body:v}).then(function(){pro1Msgs()}).catch(function(er){document.getElementById("pro1er").textContent=er.message})};
  document.getElementById("pro1s2").onclick=go;document.getElementById("pro1m").onkeydown=function(ev){if(ev.key==="Enter")go()}}).catch(function(er){note(er.status===401?"Your trainer connection has ended.":"Could not reach the server. Try again later.")})};

// ---- 5.36.1: trainer icon, movable icons, message alerts ----
var FABCSS='#pro1fab{position:fixed;right:17px;bottom:calc(146px + env(safe-area-inset-bottom));z-index:50;width:52px;height:52px;border-radius:50%;padding:0;margin:0;display:flex;align-items:center;justify-content:center;background:#1b2721;border:2px solid #6cb6ff;color:#6cb6ff;box-shadow:0 6px 20px rgba(0,0,0,.45)}#pro1fab[hidden],body.sheet-open517 #pro1fab{display:none}#pro1fab svg{width:28px;height:28px;pointer-events:none}#pro1fab .dot522{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 4px;border-radius:10px;background:#ff5d4d;color:#fff;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;border:2px solid #101a15}#pro1fab,#ask517{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.fabm{transition:left .18s,top .18s,transform .18s}.fabdrag{opacity:.9;transform:scale(1.12)!important;transition:none!important;box-shadow:0 10px 30px rgba(0,0,0,.6)!important}.tuckr{transform:translateX(64%)}.tuckl{transform:translateX(-64%)}body.fabmoved #hint522{display:none}.pro1f small{opacity:.75;font-size:13px;line-height:1.4}';
var POSK="myfit-fab-v1";
function lp(){try{return JSON.parse(localStorage.getItem(POSK)||"{}")||{}}catch(x){return{}}}
function sp(o){try{if(Object.keys(o).length)localStorage.setItem(POSK,JSON.stringify(o));else localStorage.removeItem(POSK)}catch(x){}}
function applyPos(el,id){if(!el)return;var p=lp()[id];
 if(!p){el.style.removeProperty("left");el.style.removeProperty("top");el.style.removeProperty("right");el.style.removeProperty("bottom");el.classList.remove("fabm","tuckl","tuckr");return}
 var W=innerWidth,H=innerHeight,w=el.offsetWidth||52,h=el.offsetHeight||52,y=Math.max(8,Math.min(H-h-8,p.y*H)),left=p.s==="l";
 el.style.top=y+"px";el.style.bottom="auto";el.style.right="auto";el.style.left=(p.t?(left?0:W-w):(left?8:W-w-8))+"px";
 el.classList.add("fabm");el.classList.toggle("tuckl",!!p.t&&left);el.classList.toggle("tuckr",!!p.t&&!left)}
function movedClass(){var m=Object.keys(lp()).length>0;document.body.classList.toggle("fabmoved",!!lp().ask)}
function makeDrag(el,id){if(!el||el.__fd)return;el.__fd=1;var timer=0,sx=0,sy=0,ox=0,oy=0,drag=false,block=0;
 el.addEventListener("contextmenu",function(ev){ev.preventDefault()});
 el.addEventListener("pointerdown",function(ev){if(ev.button>0)return;sx=ev.clientX;sy=ev.clientY;var r=el.getBoundingClientRect();ox=r.left;oy=r.top;clearTimeout(timer);
  timer=setTimeout(function(){drag=true;el.classList.add("fabdrag");el.classList.remove("tuckl","tuckr","fabm");try{el.setPointerCapture(ev.pointerId)}catch(x){}try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}},380)});
 el.addEventListener("pointermove",function(ev){if(!drag){if(Math.abs(ev.clientX-sx)>10||Math.abs(ev.clientY-sy)>10)clearTimeout(timer);return}
  ev.preventDefault();el.style.left=(ox+ev.clientX-sx)+"px";el.style.top=(oy+ev.clientY-sy)+"px";el.style.right="auto";el.style.bottom="auto"});
 function end(){clearTimeout(timer);if(!drag)return;drag=false;block=Date.now();el.classList.remove("fabdrag");
  var r=el.getBoundingClientRect(),W=innerWidth,H=innerHeight,cx=r.left+r.width/2,left=cx<W/2,edge=left?cx:W-cx,o=lp();
  o[id]={s:left?"l":"r",y:Math.max(0,Math.min(1,r.top/H)),t:edge<r.width*0.35};sp(o);applyPos(el,id);movedClass()}
 el.addEventListener("pointerup",end);el.addEventListener("pointercancel",end);
 el.addEventListener("click",function(ev){var p=lp()[id];if(Date.now()-block<300){ev.stopImmediatePropagation();ev.preventDefault();return}
  if(p&&p.t){ev.stopImmediatePropagation();ev.preventDefault();p.t=false;var o=lp();o[id]=p;sp(o);applyPos(el,id)}},true)}
window.pro1Reset=function(){sp({});applyPos(document.getElementById("ask517"),"ask");applyPos(document.getElementById("pro1fab"),"pro");movedClass();note("Icons are back in their usual spots.")};
function fabSvg(){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>'}
function ensureFab(){var st=ld(),ask=document.getElementById("ask517"),f=document.getElementById("pro1fab"),on=!!(CFG()&&st&&st.token&&ask&&!ask.hidden);
 if(!document.getElementById("pro1css")){var c=document.createElement("style");c.id="pro1css";c.textContent=FABCSS;document.head.appendChild(c)}
 if(ask)makeDrag(ask,"ask");
 if(!on){if(f)f.hidden=true;if(ask)applyPos(ask,"ask");return}
 if(!f){f=document.createElement("button");f.id="pro1fab";f.type="button";f.onclick=function(){pro1Msgs()};document.body.appendChild(f)}
 f.hidden=false;f.setAttribute("aria-label","Message "+(st.trainer||"your trainer")+(st.unread?" ("+st.unread+" new)":""));
 var h=fabSvg()+(st.unread?'<span class="dot522">'+(st.unread>9?"9+":st.unread)+'</span>':"");if(f.__h!==h){f.innerHTML=h;f.__h=h}
 makeDrag(f,"pro");applyPos(ask,"ask");applyPos(f,"pro");movedClass()}
addEventListener("resize",function(){applyPos(document.getElementById("ask517"),"ask");applyPos(document.getElementById("pro1fab"),"pro")});
// open the trainer chat from a notification tap
(function(){if(/[?&]trainer=1/.test(location.search)){try{history.replaceState(null,"",location.pathname)}catch(x){}setTimeout(function(){if(ld())pro1Msgs()},1500)}})();
// message alerts: the phone is woken by an empty push, then asks the server for the count
function pidb(k,v){return new Promise(function(ok){try{var r=indexedDB.open("myfit-push-v1",1);r.onupgradeneeded=function(){r.result.createObjectStore("s")};r.onsuccess=function(){var t=r.result.transaction("s","readwrite"),o=t.objectStore("s");if(v===null)o.delete(k);else o.put(v,k);t.oncomplete=function(){ok(true)};t.onerror=function(){ok(false)}};r.onerror=function(){ok(false)}}catch(x){ok(false)}})}
function pk(){return"myfit-pro-push-v1:"+pid()}
function pushOn(){try{return localStorage.getItem(pk())==="1"}catch(x){return false}}
function u8(s){s=s+"=".repeat((4-s.length%4)%4);s=s.replace(/-/g,"+").replace(/_/g,"/");var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function sameKey(sub,k){try{var a=new Uint8Array(sub.options.applicationServerKey),b=u8(k);if(a.length!==b.length)return false;for(var i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true}catch(x){return true}}
function pushEnable(st){
 if(!("serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window))return Promise.reject(new Error("This browser cannot show alerts. On iPhone, add MyFit to your Home Screen first, then open it from there."));
 return Notification.requestPermission().then(function(p){if(p!=="granted")throw new Error("Notifications are blocked. Allow them for MyFit in your phone or browser settings, then try again.");
  return call("/api/c/vapid",{t:st.token})}).then(function(v){if(!v.key)throw new Error("Message alerts are not set up on the server yet. Ask your trainer.");
  return navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription().then(function(sub){
   if(sub&&!sameKey(sub,v.key))return sub.unsubscribe().then(function(){return null});return sub}).then(function(sub){
   return sub||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(v.key)})})})}).then(function(sub){
  return call("/api/c/push",{t:st.token,sub:sub.toJSON()})}).then(function(){try{localStorage.setItem(pk(),"1")}catch(x){}
  try{localStorage.setItem(pk()+":at",String(Date.now()))}catch(x){}return pidb("pro",{server:CFG(),token:st.token,trainer:st.trainer||"",seen:st.unread||0})})}
function pushDisable(st){try{localStorage.removeItem(pk())}catch(x){}return pidb("pro",null).then(function(){return call("/api/c/push",{t:st.token,sub:null}).catch(function(){})})}
window.pro1Push=function(cb){var st=ld(),er=document.getElementById("pro1pe");if(er)er.textContent="";if(!st)return;
 (cb.checked?pushEnable(st):pushDisable(st)).catch(function(x){cb.checked=!cb.checked;if(er)er.textContent=x.message})};
var lastPoll=0;
function poll(force){var st=ld();if(!st||!st.token||!CFG()||document.visibilityState!=="visible"||navigator.onLine===false)return;
 if(!force&&(st.saver||Date.now()-lastPoll<150e3))return;if(force&&Date.now()-lastPoll<45e3)return;lastPoll=Date.now();
 call("/api/c/status",{t:st.token}).then(function(r){var s2=ld();if(!s2)return;var ch=(s2.unread||0)!==(r.unread||0);s2.unread=r.unread||0;s2.paused=!!r.paused;sv(s2);
  if(!s2.unread&&pushOn())pidb("pro",{server:CFG(),token:s2.token,trainer:s2.trainer||"",seen:0});
  if(pushOn()&&Date.now()-(+localStorage.getItem(pk()+":at")||0)>7*864e5){navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription()}).then(function(sub){if(sub)return call("/api/c/push",{t:s2.token,sub:sub.toJSON()}).then(function(){try{localStorage.setItem(pk()+":at",String(Date.now()))}catch(x){}})}).catch(function(){})}
  if(ch)ensureFab()}).catch(function(er){if(er.status===401){sv(null);ensureFab()}})}
setInterval(function(){poll(false)},60e3);setTimeout(function(){ui();poll(true)},500);setTimeout(ui,2000);addEventListener("load",function(){setTimeout(ui,300)});document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")poll(true)});
function ui(){try{ensureFab()}catch(x){}
 try{var w=document.querySelector(".who524");if(w&&!document.querySelector(".pro1f")){var d=document.createElement("div");d.innerHTML='<section class="pro1f"><div class="pr1"><small>Hold an icon, then drag it where you like. Drop it on the screen edge to tuck it away; tap the tab to bring it back.</small><button class="pr1b" onclick="pro1Reset()">Reset icon positions</button></div></section>';var a=document.querySelector(".pro1c")||w;a.parentNode.insertBefore(d.firstChild,a.nextSibling)}}catch(x){}}
function refresh(){try{render()}catch(x){}}
var r0=render;render=function(){var x=r0.apply(this,arguments);ui();try{
 if(CFG()||ld()){
  var w=document.querySelector(".who524");if(w&&!document.querySelector(".pro1c")){var d=document.createElement("div");d.innerHTML=card();w.parentNode.insertBefore(d.firstChild,w.nextSibling)}
  var st=ld();if(st&&st.token&&st.unread&&!st.paused&&document.querySelector("#app>section")&&!document.querySelector(".pro1m")&&(typeof tab!=="undefined"&&tab==="Home")){var s=document.createElement("section");s.className="pro1m";s.innerHTML=css+'<div class="pr1"><b>Message from '+e(st.trainer)+'</b><p><small>'+e(st.unread)+' new. Your trainer wrote to you.</small></p><button class="pr1b" onclick="pro1Msgs()" style="padding:10px 14px;border-radius:10px;font-weight:700">Read and reply</button></div>';var f=document.querySelector("#app>section");f.parentNode.insertBefore(s,f)}
  schedule()}
}catch(y){}return x};
})();
