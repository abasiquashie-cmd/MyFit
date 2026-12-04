/* MyFit 5.36 Pro: "My trainer". Optional. Does nothing until the person enters a trainer's invite code.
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
  b+='<p><small>Last synced '+e(ago(st.last))+'. '+(r.lastViewed?"Your trainer last looked at your data "+e(ago(Date.parse(r.lastViewed)))+".":"Your trainer has not looked yet.")+'</small></p>';
  if(r.sharedNotes&&r.sharedNotes.length){b+='<h4>Notes shared with you</h4>'+r.sharedNotes.map(function(n){return'<p>'+e(n.body)+'<br><small>'+e(String(n.created).slice(0,10))+'</small></p>'}).join("")}
  b+='<button class="go" id="pro1sv">Save</button><button class="go" id="pro1p">'+(r.paused?"Resume sharing":"Pause sharing")+'</button><button class="go" id="pro1d" style="color:#e5484d">Disconnect and delete my shared data</button><button class="go" onclick="closeSheet517()">Close</button></div>';
  sheet517(css+b);
  document.getElementById("pro1sv").onclick=function(){var c2={photos:false},ch=false;document.querySelectorAll(".pr1 input[data-c]").forEach(function(i){c2[i.dataset.c]=i.checked;if(!!r.consent[i.dataset.c]!==i.checked)ch=true});st.saver=document.getElementById("pro1s").checked;st.consent=c2;sv(st);closeSheet517();if(ch)syncNow(true);refresh()};
  document.getElementById("pro1p").onclick=function(){call("/api/c/pause",{t:st.token,paused:!r.paused}).then(function(){st.paused=!r.paused;sv(st);closeSheet517();if(!st.paused)syncNow(true);refresh()})};
  document.getElementById("pro1d").onclick=function(){if(!confirm("Disconnect from "+r.trainer+" and delete everything shared with them, including messages? Your data on this phone is not touched."))return;call("/api/c/disconnect",{t:st.token}).then(function(){sv(null);closeSheet517();refresh()})}
 }).catch(function(er){if(er.status===401){sv(null);refresh();note("Your trainer connection has ended.")}else note("Could not reach the server. Try again later.")})};
window.pro1Msgs=function(){var st=ld();if(!st)return;call("/api/c/inbox",{t:st.token}).then(function(r){st.unread=0;sv(st);refresh();
  sheet517(css+'<div class="pr1"><h3>'+e(r.trainer)+'</h3><small>Your trainer, not your coach</small><div id="pro1l" style="max-height:48vh;overflow:auto;margin:8px 0">'+(r.messages.map(function(m){return'<div class="msg '+(m.from_trainer?"th":"me")+'">'+e(m.body)+'</div>'}).join("")||'<p><small>No messages yet. Say hello.</small></p>')+'</div><div style="display:flex;gap:8px"><input id="pro1m" type="text" style="letter-spacing:0;text-transform:none;font-size:16px;padding:12px" maxlength="1000" placeholder="Message"><button id="pro1s2" style="padding:0 16px;border-radius:12px;font-weight:700">Send</button></div><div class="er" id="pro1er"></div><button class="go" onclick="closeSheet517()">Close</button></div>');
  var l=document.getElementById("pro1l");l.scrollTop=1e6;var go=function(){var v=document.getElementById("pro1m").value.trim();if(!v)return;call("/api/c/send",{t:st.token,body:v}).then(function(){pro1Msgs()}).catch(function(er){document.getElementById("pro1er").textContent=er.message})};
  document.getElementById("pro1s2").onclick=go;document.getElementById("pro1m").onkeydown=function(ev){if(ev.key==="Enter")go()}}).catch(function(er){note(er.status===401?"Your trainer connection has ended.":"Could not reach the server. Try again later.")})};
function refresh(){try{render()}catch(x){}}
var r0=render;render=function(){var x=r0.apply(this,arguments);try{
 if(CFG()||ld()){
  var w=document.querySelector(".who524");if(w&&!document.querySelector(".pro1c")){var d=document.createElement("div");d.innerHTML=card();w.parentNode.insertBefore(d.firstChild,w.nextSibling)}
  var st=ld();if(st&&st.token&&st.unread&&!st.paused&&document.querySelector("#app>section")&&!document.querySelector(".pro1m")&&(typeof tab!=="undefined"&&tab==="Home")){var s=document.createElement("section");s.className="pro1m";s.innerHTML=css+'<div class="pr1"><b>Message from '+e(st.trainer)+'</b><p><small>'+e(st.unread)+' new. Your trainer wrote to you.</small></p><button class="pr1b" onclick="pro1Msgs()" style="padding:10px 14px;border-radius:10px;font-weight:700">Read and reply</button></div>';var f=document.querySelector("#app>section");f.parentNode.insertBefore(s,f)}
  schedule()}
}catch(y){}return x};
})();
