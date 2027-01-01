/* MyFit 5.57.2 features bundle: safety, legal, trainer (pro), cardio and stretch, fuller workouts, tidy layout, produce amounts, speed.
   Built by build540.py from the separate layer files, same order. */
window.__myfitFeatures=0;
/* ===== safety.7870a4bc7d.js ===== */
/* MyFit 5.34 safety pop-up: coach-voiced, shown before a live workout starts */
(function(){
const COM="Dizzy, chest pain or trouble breathing: stop and get medical help (call 911 in an emergency).";
const LEGAL="Rep Your World gives general fitness information. It is not medical advice and does not replace a doctor, physiotherapist or other qualified professional. Exercise carries a risk of injury. By continuing you confirm you are able to exercise safely and that you train at your own risk and are responsible for your choices.";
const T={
Marcus:["Before we touch iron, listen up. Earning reps means nothing if you're hurt.",["Form first.|A sloppy rep isn't a rep, it's an injury waiting to happen. Slow it down.","Lift what you can handle,|not what your ego wants. Add weight when the form stays clean.","Going heavy?|Get a spotter or use the safety bars. No hero lifts alone.","Pain? Stop.|Sharp or joint pain isn't \"no pain no gain.\" Stop the set. If it stays, see a doctor.","Warm up first.|Breathe, don't hold it. Drink water.","Health condition, pregnant, injured, or just starting out?|Get your doctor's okay before we go."],"Alive and healthy beats strong and broken. Now let's get to work.","Clean form, honest weight, spotter on heavy sets. Stop if it hurts."],
Rosa:["I love the fire, but fire needs control. Five seconds of safety first.",["Precision before ego.|Perfect technique is how you get strong and stay strong.","Pick a weight you can control|for every rep. If the bar is winning, it's too heavy.","Heavy set coming?|Ask someone to spot you or set the safety pins. Strong people ask for help.","If something hurts, stop.|Don't push through pain. If it lingers, see a doctor.","Warm up,|breathe through each rep, sip water.","Medical condition, pregnancy, an injury, or new to training?|Check with your doctor first."],"Bring the fire and leave the ego. Let's go.","Precision first. Spotter on heavy sets. Pain means stop."],
Mason:["Team, before we start, a quick safety brief. Prepared, not reckless.",["Form before load.|Learn the movement properly and keep it controlled.","Lift only what you can handle|with good form, every rep. Build up gradually.","For heavy lifts, use a spotter or safety bars.|That is standard practice.","If you feel pain, stop immediately.|If it continues, consult a doctor.","Warm up properly,|breathe steadily, keep water nearby, cool down after.","Medical condition, pregnant, injured, or returning after a long break?|Get medical clearance first."],"A sound plan beats rushing. Ready when you are.","Form, sensible weight, spotter for heavy sets. Stop if there is pain."],
Adrian:["Game plan check before we start. Injuries are the only thing that beat us.",["Technique first.|Good form is performance. Bad form is a setback.","Train at the load you can execute cleanly.|Progress is measured, not rushed.","Heavy attempts need a spotter or safety bars.|Pros never skip it.","Pain is a stop signal.|Stop, and if it sticks around, see a doctor.","Warm up, breathe, hydrate, cool down.|Recovery is part of the plan.","Health condition, pregnancy, injury, or new to training?|Get your doctor's clearance first."],"Better than yesterday, and still healthy tomorrow. Game on.","Clean form, right weight, spotter on heavy sets. Pain = stop."],
Simone:["Easy now, let me set the pace on safety first. Big up for taking care of yourself.",["Form first.|Smooth and controlled beats fast and sloppy, every time.","Lift only what you can handle.|Start lighter, build as it feels solid.","Going heavy?|Have a spotter or use the safety bars. No lifting heavy alone.","Feel pain? Stop right there.|If it doesn't ease, talk to a doctor.","Warm up, breathe steady,|drink your water, and cool down after.","Health condition, pregnancy, injury, or just starting?|Check with your doctor before training."],"Find your pace and own it, safely. Let's move.","Good form, honest weight, spotter on heavy lifts. Pain? Stop."],
Priya:["A short note on injury prevention. Most injuries come from poor mechanics and excess load.",["Technique before load.|Poor form shifts stress to joints and spine, which raises injury risk.","Choose a weight you can control|through the full range of motion for every rep.","For heavy sets, use a spotter or safety bars|so a failed rep is not an injury.","Pain is a signal, not a challenge.|Stop, and consult a doctor if it persists.","Warm up to raise tissue temperature,|breathe steadily, hydrate, cool down.","Medical condition, pregnant or injured, or new to exercise?|Get medical clearance first."],"Good data comes from safe training. Let's begin.","Technique before load. Spotter for heavy sets. Stop on pain."],
Carlos:["Hey, before we start, let's keep this safe and simple.",["Form first.|Do it right, even if it's light. Right beats heavy.","Only lift what you can handle.|Small steps, then add a little.","Lifting heavy?|Have a spotter or set the safety bars. Ask a buddy.","If something hurts, stop.|If it keeps hurting, go see a doctor.","Warm up, breathe,|drink water, and cool down.","Health condition, pregnant, hurt, or new to this?|Check with your doctor before you start."],"Small steps, real strength, and no injuries. Let's go.","Right form, right weight, spotter on heavy sets. Hurts? Stop."],
Jasmine:["Hey superstar! One quick thing before we go. Keeping you safe is my favorite job!",["Form first!|Great form is a win. Take it slow and show off that control.","Lift a weight you can handle.|Starting lighter is smart, not small!","Heavy lifts?|Grab a spotter or use the safety bars. Teams look out for each other!","If anything hurts, stop.|Please see a doctor if it doesn't go away.","Warm up, breathe,|sip water, and cool down!","Health condition, pregnant, injured, or brand new?|Check with your doctor first!"],"Safe reps are big wins. Let's celebrate this workout!","Nice form, smart weight, spotter on heavy! Pain means stop."],
Kenji:["Before practice begins, a moment for safety. Control before force.",["Form is the practice.|Move slowly and with awareness. Rushing invites injury.","Lift only what you can handle|with calm control. Mastery includes knowing your limit.","For heavy weights,|practice with a spotter or safety bars.","If you feel pain, stop.|Rest, and consult a doctor if it remains.","Warm up gently,|breathe fully, drink water, and cool down.","Medical condition, pregnant, injured, or new to training?|Ask your doctor before starting."],"Strength begins with control. We begin.","Control before force. Spotter for heavy lifts. Pain means stop."],
Leah:["Take a breath. Before we begin, let's make sure you feel safe in your body.",["Form first.|Gentle, steady movement protects your joints. No rush.","Choose a weight that feels manageable.|Lighter is always welcome here.","For heavier lifts,|please have a spotter or use the safety bars.","If you feel pain, stop and rest.|If it stays, please see a doctor.","Warm up slowly,|breathe, sip water, and cool down with care.","Health condition, pregnant, injured, or just beginning?|Check with your doctor first."],"Progress doesn't have to be loud. Take care of you.","Easy form, manageable weight, spotter on heavy. Pain? Stop and rest."]
};
const GEN=["Before we start, a quick safety check.",T.Carlos[1],"Train safe, and enjoy it.","Good form, sensible weight, spotter on heavy sets. Pain means stop."];
const e=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function who(){try{const c=character58(),n=String(c&&c[0]||"Your coach");const k=n.split(" ")[0];return{name:n,key:k,t:T[k]||GEN,art:(function(){try{return avatarArt(activeCoach(),avatarChoice(coachPrefs(),activeCoach()))}catch(x){return""}})()}}catch(x){return{name:"Your coach",key:"",t:GEN,art:""}}}
function rst(){try{return JSON.stringify(effectiveGymRestrictions(trainingEquipment()))}catch(x){return""}}
function days(a,b){return Math.abs(Date.parse(a)-Date.parse(b))/864e5}
function needFull(w){const a=S.safety534;if(!a||!a.date||a.coach!==w.name||a.rst!==rst())return true;try{return days(a.date,today())>=30}catch(x){return true}}
const css='<style>.sf534 p,.sf534 ul{margin:0}.sf534 ul{padding:0;list-style:none}.sf534 li{font-size:14px;line-height:1.4;margin:0 0 9px}.sf534 li b{color:var(--accent,var(--k-ffb347,#ffb347))}.sf534 .hd{display:flex;gap:10px;align-items:center;margin-bottom:8px}.sf534 .hd span.f{width:44px;height:44px;border-radius:50%;overflow:hidden;flex:none}.sf534 .hd small{display:block;opacity:.7}.sf534 .op{font-style:italic;margin:6px 0 12px}.sf534 .go{display:block;width:100%;margin-top:10px;padding:14px;font-weight:700;border-radius:12px}.sf534 .ft{font-size:11.5px;opacity:.75;line-height:1.35;margin-top:10px}.sf534 .ft b{display:block;margin-bottom:4px}.sf534 .rd{background:none;border:0;color:inherit;text-decoration:underline;width:100%;margin-top:8px;font-size:13px;padding:6px}</style>';
function head(w,title){return'<div class="hd"><span class="f">'+w.art+'</span><span><b style="font-size:18px">'+title+'</b><small>from '+e(w.name)+'</small></span></div>'}
const FT='<div class="ft"><b>'+e(COM)+'</b>'+e(LEGAL)+'</div>';
// Safety audio is optional. Nothing in this controller can accept the guide.
const quickLines={
  "marcus": [
    "Clean form, honest weight, spotter on heavy sets. Stop if it hurts.",
    "Leave the ego outside. Keep the weight under control, get a spotter for heavy sets, and stop if it hurts.",
    "Check your form before you add plates. Use the safety bars on heavy lifts. Pain means stop.",
    "Warm up first, boss. Control every rep, get a spotter for heavy lifts, and stop for pain."
  ],
  "rosa": [
    "Precision first. Spotter on heavy sets. Pain means stop.",
    "Control the weight all the way. Set the safety pins for heavy sets and stop if you feel pain.",
    "Strong people ask for help. Grab a spotter when it's heavy, keep your form, and stop if it hurts.",
    "Vamos, start light. Stay in control, use a spotter on heavy lifts, and stop for pain."
  ],
  "mason": [
    "Form, sensible weight, spotter for heavy sets. Stop if there is pain.",
    "Quick equipment check. Set the safety bars for heavy lifts. Control the load. Stop at any pain.",
    "Warm up first. Keep every rep controlled, use a spotter for heavy sets, and stop if anything hurts.",
    "Before you begin, confirm your setup. Good form, spotter for heavy loads, stop for pain."
  ],
  "adrian": [
    "Clean form, right weight, spotter on heavy sets. Pain means stop.",
    "Quick one, mate. Stay in control, get a spotter for heavy sets, and stop if it hurts.",
    "Keep it tidy. Pick a manageable weight, set the safety bars for heavy lifts, and stop for pain.",
    "Warm up and check your technique. Going heavy? Get a spotter. If there's pain, stop there."
  ],
  "simone": [
    "Good form, honest weight, spotter on heavy lifts. Pain? Stop.",
    "Easy does it. Keep control of the weight, have a spotter for heavy sets, and stop if it hurts.",
    "Find your rhythm with a lighter weight first. Use a spotter going heavy. Pain means stop.",
    "Take your time, keep your form, and set the safety bars for heavy lifts. If you feel pain, stop."
  ],
  "priya": [
    "Technique before load. Spotter for heavy sets. Stop on pain.",
    "Start with a load you can control. Use a spotter on heavy sets. If you feel pain, stop.",
    "Check your range and technique. Set safety bars for heavy lifts, and stop if anything hurts.",
    "Warm up gradually. Maintain control, use a spotter for heavier lifts, and stop for pain."
  ],
  "carlos": [
    "Right form, right weight, spotter on heavy sets. Hurts? Stop.",
    "Take it easy, amigo. Keep the weight manageable, ask a buddy to spot heavy sets, and stop if it hurts.",
    "Let's check the basics. Good form, safety bars for heavy lifts, and stop right away if you feel pain.",
    "Start light and stay in control. Going heavy? Get a spotter. Something hurts? Stop there."
  ],
  "jasmine": [
    "Nice form, smart weight, spotter on heavy! Pain means stop.",
    "Team check! Good form, a spotter for heavy lifts, and if you feel pain, stop right there.",
    "Start with a weight you can control. Bring in a spotter when it's heavy. If it hurts, stop!",
    "Warm up first, superstar. Keep it smooth, set your safety bars for heavy lifts, and stop for pain."
  ],
  "kenji": [
    "Control before force. Spotter for heavy lifts. Pain means stop.",
    "Begin with a steady breath. Control the load, use a spotter for heavy lifts, and stop if you feel pain.",
    "Move with care. Keep the weight manageable. Set safety bars when lifting heavy. Stop if it hurts.",
    "Notice your form as you move. Ask for a spotter on heavy sets. At the first sign of pain, stop."
  ],
  "leah": [
    "Easy form, manageable weight, spotter on heavy. Pain? Stop and rest.",
    "Take a moment to settle. Pick a comfortable weight, have a spotter for heavy sets, and stop if it hurts.",
    "There's no rush. Move with control, use safety bars on heavy lifts, and stop if you feel pain.",
    "Start gently. Keep your form steady, ask for help spotting heavy lifts, and stop for any pain."
  ]
};
let safetySession=null, safetyIndex, safetyBank;
async function safetyBlob(key,slot){
  const path='voice/safety/';
  safetyIndex??=clipBlob514(path+'index.json').then(b=>b.text()).then(JSON.parse)
    .catch(err=>{safetyIndex=null;throw err;});
  const range=(await safetyIndex)[key]?.[slot];
  if(!range)throw Error('No recording');
  if(safetyBank?.key!==key){
    const bank={key,data:clipBlob514(path+key+'.bin')};
    safetyBank=bank;
    bank.data.catch(()=>{if(safetyBank===bank)safetyBank=null;});
  }
  const data=await safetyBank.data;
  const [start,length]=range;
  if(start+length>data.size)throw Error('Incomplete audio');
  return data.slice(start,start+length,'audio/mpeg');
}
function disposeSafety(){
  if(safetySession)safetySession();
}
function safetySlot(w){
  const key=w.key.toLowerCase();
  if(!quickLines[key]||!coachPrefs().voice)return 0;
  const last=coachPrefs().safetyLast?.[key];
  return Number.isInteger(last)&&last>=1&&last<=4?last%4+1:1;
}
function narrate(w,slot,auto){
  disposeSafety();
  const key=w.key.toLowerCase(),sheet=document.getElementById('sheet517');
  const root=sheet?.querySelector('.sf534');
  window.stopWorkoutOverview?.();
  if(!root||!quickLines[key])return;
  const profile=activeProfileId;
  const controls=document.createElement('div');
  controls.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0';
  const button=document.createElement('button'),status=document.createElement('small');
  button.type='button';button.className='alt';button.style.width='auto';
  button.textContent='Play safety guide';
  status.setAttribute('role','status');
  controls.append(button,status);
  root.querySelector('.hd').after(controls);
  if(!coachPrefs().voice){
    button.textContent='Enable coach voice';
    status.textContent='Voice is off';
    button.onclick=()=>{
      if(!root.isConnected||sheet.hidden||profile!==activeProfileId||who().name!==w.name)return;
      const pref=coachPrefs(),old=pref.voice;
      pref.voice=true;
      if(!save()){pref.voice=old;status.textContent='Unable to save voice setting.';return;}
      if(root.querySelector('.rd'))brief(w);
      else {controls.remove();narrate(w,0,true);}
    };
    return;
  }
  let src='',attempt=0,busy=false,started=false,disposed=false;
  const valid=()=>!disposed&&root.isConnected&&!sheet.hidden&&!document.hidden&&
    profile===activeProfileId&&coachPrefs().voice&&who().name===w.name;
  function reset(note=''){
    attempt++;
    busy=false;
    player513.removeEventListener('playing',onStart);
    player513.removeEventListener('ended',onEnd);
    player513.removeEventListener('error',onError);
    if(src&&player513.src===src){stopVoice513();player513.removeAttribute('src');}
    status.textContent=note;
    button.textContent=started?'Replay safety guide':'Play safety guide';
  }
  function onStart(){
    if(!valid()||player513.src!==src){reset();return;}
    status.textContent='Playing';
    if(slot&&!started){
      const pref=coachPrefs(),old=pref.safetyLast;
      pref.safetyLast={...old,[key]:slot};
      if(!save())pref.safetyLast=old;
    }
    started=true;
  }
  function onEnd(){reset('Finished');}
  function onError(){reset('Audio unavailable. You can still read the guide.');}
  function visibility(){if(document.hidden)reset();}
  const observer=new MutationObserver(()=>{if(!root.isConnected||sheet.hidden)dispose();});
  observer.observe(sheet,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',visibility);
  function dispose(){
    if(disposed)return;
    disposed=true;observer.disconnect();
    document.removeEventListener('visibilitychange',visibility);
    reset();
    if(src)URL.revokeObjectURL(src);
    button.onclick=null;
    if(safetySession===dispose)safetySession=null;
  }
  safetySession=dispose;
  async function play(){
    if(!valid())return;
    if(busy){reset('Stopped');return;}
    const token=++attempt;
    busy=true;button.textContent='Stop narration';status.textContent='Loading…';
    try{
      if(!src){
        const blob=await safetyBlob(key,slot);
        if(token!==attempt)return;
        if(!valid()){reset();return;}
        src=URL.createObjectURL(blob);
      }
      stopVoice513();
      window.speechSynthesis?.cancel();
      player513.addEventListener('playing',onStart);
      player513.addEventListener('ended',onEnd);
      player513.addEventListener('error',onError);
      player513.src=src;
      await player513.play();
    }catch(err){
      if(token===attempt)reset(err.name==='NotAllowedError'?'Tap Play to listen.':'Audio unavailable. You can still read the guide.');
    }
  }
  button.onclick=play;
  if(auto)play();
}


let fullPresented=false;
function full(w,mode){fullPresented=mode==="start";disposeSafety();const t=w.t;sheet517(css+'<div class="sf534">'+head(w,"Safety first")+'<p class="op">'+e(t[0])+'</p><ul>'+t[1].map(l=>{const p=l.split("|");return"<li><b>"+e(p[0])+"</b> "+e(p[1])+"</li>"}).join("")+'</ul><p class="op" style="margin:6px 0 0">'+e(t[2])+'</p>'+(mode==="start"?'<button class="go" onclick="safetyOk534()">I understand and accept · Start workout</button>':'<button class="go" onclick="closeSheet517()">Close</button>')+FT+'</div>');narrate(w,0,mode==='start')}
function brief(w){
  fullPresented=false;
  disposeSafety();
  const slot=safetySlot(w);
  const text=slot?quickLines[w.key.toLowerCase()][slot-1]:w.t[3];
  sheet517(css+'<div class="sf534">'+head(w,"Quick safety check")+'<p class="op">'+e(text)+'</p><button class="go" onclick="safetyOk534()">Start workout</button><button class="rd" onclick="safetyFull534()">Read full safety guide</button><div class="ft">'+e(LEGAL.split(". ")[0])+'. Exercise carries a risk of injury; train at your own risk.</div></div>');narrate(w,slot,true)}
window.safetyFull534=function(){full(who(),"start")};
window.safetyGuide534=function(){full(who(),"read")};
window.safetyOk534=function(){
  disposeSafety();
  const w=who();
  // A brief acknowledgement must never postpone the next full safety guide.
  if(!fullPresented&&needFull(w)){full(w,"start");return;}
  if(fullPresented){
    S.safety534={date:today(),coach:w.name,rst:rst(),v:1};
    try{save()}catch(x){}
  }
  closeSheet517();pend=false;orig("live");
};
let pend=false,orig=entryStart;
entryStart=function(m){if(m!=="live"||pend&&false)return orig.apply(this,arguments);const w=who();pend=true;needFull(w)?full(w,"start"):brief(w)};
const r0=render;render=function(){const x=r0.apply(this,arguments);try{const u=document.querySelector(".upd524");if(u&&!u.querySelector(".sf534l")){const a=document.createElement("a");a.className="sf534l";a.textContent="Safety guide";a.style.marginRight="14px";a.onclick=safetyGuide534;u.insertBefore(a,u.lastElementChild)}}catch(x){}return x};
})();
;window.__myfitFeatures++;
/* ===== legal.d14e4de194.js ===== */
/* MyFit 5.36 legal (v2: trainer connection): acceptance sheet, About and legal pages, credits. Not a lawyer's review. */
(function(){
var V=3,DATE="January 1, 2027",WHO="Abasi Quashie, Edmonton, Alberta, Canada",MAIL="abasi.quashie@gmail.com",KEY="myfit-legal-v1";
function e(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function got(){try{var a=JSON.parse(localStorage.getItem(KEY)||"null");return a&&a.v>=V}catch(x){return false}}
function had(){try{return+JSON.parse(localStorage.getItem(KEY)||"null").v>0}catch(x){return false}}
var P={
terms:["Terms of Use",[
["1. What Rep Your World is","Rep Your World (called MyFit until December 2026) is a personal fitness and nutrition planning app. It gives general information and suggestions: workouts, meal ideas, grocery lists, reminders and progress tracking. Your coach is a character in the app that presents these plans in a friendly voice."],
["2. Not medical advice","Rep Your World is not medical, nutritional, dietetic, physiotherapy or mental health advice and does not replace a doctor or other qualified professional. Talk to a doctor before starting or changing an exercise or eating plan, especially if you have a medical condition, are pregnant or recovering from injury or illness, take medication, or have had an eating disorder. If you feel dizzy, have chest pain or trouble breathing, stop and get medical help (call 911 in an emergency)."],
["3. Exercise carries risk","You use Rep Your World and do any exercise at your own risk. You are responsible for choosing weights and intensity you can handle, for good form, for your equipment and surroundings, and for stopping if something hurts. To the fullest extent the law allows, "+WHO.split(",")[0]+" is not liable for injury, illness, loss or damage arising from your use of Rep Your World. Nothing here limits rights you have under law that cannot be limited, including consumer protection law."],
["4. Food, allergies and diets","Meal plans, recipes, calorie and nutrient numbers, allergy and diet filters and food database entries are estimates and may be incomplete or wrong. Allergy and diet filters are an aid, not a guarantee. Always read the label and ingredient list, and ask the manufacturer or restaurant when unsure. If you have a food allergy, intolerance or medical diet, consult your doctor or a registered dietitian."],
["5. Prices and stores","Grocery prices are averages from Statistics Canada or prices you enter yourself. Store locations come from OpenStreetMap. They may be out of date or wrong. Check prices, flyers and opening hours with the store."],
["6. Coaches and AI voices","The coaches in Rep Your World are fictional characters. They are not real people, real trainers or real health professionals. Their voices are AI-generated. Their advice is general information, not personal professional advice. A trainer you connect to through Rep Your World Pro is different: that is a real person, and you will see their name on their messages."],
["6A. Trainers and gyms","You can choose to connect Rep Your World to a personal trainer or gym that uses Rep Your World Pro. Trainers and gyms are independent professionals and businesses. They are not employed or supervised by Rep Your World, and Rep Your World does not review or take responsibility for their advice, messages or programs. Talk to your trainer and a doctor before changing your exercise or eating plan. Connecting is your choice and you can stop at any time."],
["7. Who can use it","You must be 18 or older. If you are under 18, please do not use Rep Your World."],
["8. Your data","Unless you turn on smart chat or connect a trainer, your data stays on your phone as described in the Privacy Policy. Because it is on your phone, you are responsible for backing it up. We cannot recover data lost with a phone or browser reset."],
["9. Fair use","Use Rep Your World for your own personal, non-commercial use. Do not copy, resell or take apart the app, its coach characters, recordings or content, and do not misuse the reminder service."],
["10. Content and credits","Rep Your World's own design, text and recordings belong to "+WHO.split(",")[0]+". Data and images from other sources are used under their own licences, listed on the Credits page."],
["11. As is","Rep Your World is provided \"as is\", free of charge, with no promise that it will always work, be accurate or be available. We may change or stop it at any time. If we change these Terms we will ask you to accept the new version."],
["12. Law","These Terms are governed by the laws of Alberta and the federal laws of Canada that apply there."],
["13. Contact",MAIL]]],
privacy:["Privacy Policy",[
["Short version","Rep Your World has no accounts. Unless you turn on smart chat or connect a trainer, your profile, meals, weight, workouts and progress photos are stored only on your own phone and never sent to us. If you turn on smart chat, a few details go with each message you send; they are listed below. If you choose to connect a trainer or gym that uses Rep Your World Pro, only the items you agree to share are sent to a Rep Your World Pro server and shown to them. Progress photos are never shared. We do not sell data and do not run ads or analytics."],
["Connecting a trainer (Rep Your World Pro)","This only happens if you enter a trainer's invite code and tick Agree and connect. You will see who the trainer is and which items are shared: profile and goals; weight, measurements and check-ins; workouts; meals and calories; and food allergies. You can turn each item off, pause sharing, or disconnect at any time in Front Desk > App and data > My trainer. The trainer and their gym can see what you share and can message you. They can also keep notes about you. Notes marked shared are visible to you in Rep Your World. The trainer and their gym are responsible for how they use what they see and have their own privacy policy. Disconnecting deletes the data and messages shared with them from our server, and your data on your phone is not touched. Shared data is sent over encrypted connections and stored on servers that may be outside Canada, where local authorities may be able to access it. We keep a record of when a trainer views your data, and you can see the last time in Front Desk > App and data > My trainer. Questions or requests to see, correct or delete your information: "+MAIL+"."],
["Who is responsible",WHO+". Contact: "+MAIL+". We follow Canada's Personal Information Protection and Electronic Documents Act (PIPEDA) and apply the same care as Alberta's Personal Information Protection Act."],
["Stored on your phone only","Your profile (name or nickname, age, height, weight, goals, coach, allergies and diet), check-ins, food and workout logs, budget and grocery prices you typed, settings, and cached voice clips so the app works offline. Progress photos are kept in your phone's browser storage on this device only. They are never uploaded, never sent to the reminder server and never shared. Deleting a photo, or clearing the app's data, removes it for good. Backups are files you save where you choose."],
["What leaves your phone, only when you use the feature","Barcode scan: the barcode number is sent to Open Food Facts. Find stores near me: your location, rounded to about 1 km, or the town you type is sent to OpenStreetMap services (Nominatim and Overpass); it is asked for each time and not stored. Food database: Canadian Nutrient File (Health Canada) lookups, nothing identifying. Dish photos: requested from Wikimedia Commons. Nutrition label scan: the first time, the text-reading tool (Tesseract) is downloaded from the jsDelivr network; your photo is read on your phone and is not uploaded. Opening links (recipes, exercise videos, store flyers) takes you to those sites, which have their own privacy policies. These services see your device's IP address like any website does."],
["Smart coach chat (optional)","Smart chat is off until you turn it on. When it is off, your coach's answers are made on your phone and nothing is sent. When it is on, each message you send goes to a small server we run on Cloudflare, which passes it to Anthropic, the company whose AI (Claude) writes the answer. Sent with each message: your first name, goal, coach, injuries or movement limits, allergies and foods you avoid, today's workout, calories and protein left today, your last few messages, and a random number that lets the server count messages per day. Only if you switch them on, a short summary of your workouts (such as how many you did last week, your main lift and today's weight), your food (how often you reached your protein target and whether today's plan covers it) and today's check-in (sleep, energy and what is sore or painful). You can see the exact text before you agree, and change or stop it in the chat at any time. Your body weight, photos and full logs are not sent, unless you type something about them yourself. Our server does not save your messages. It keeps only the random number with a daily count, deleted after about two days. Anthropic handles messages under its own terms and privacy policy, and may keep them for a time. Messages may be processed outside Canada, including in the United States. Please do not type anything you want to keep private."],
["Coach reminders (optional)","If you turn on reminders, a small server we run on Cloudflare stores your phone's anonymous push address (issued by Google, Apple, Mozilla or Microsoft for your browser), the reminder kinds and times you chose, the days you skip, your time zone offset, and a short list of reminders already sent. It does not receive your name, meals, weight, goals, photos or location. This entry is deleted when you turn reminders off, when the push address stops working, or automatically after 60 days without an update. The push provider and Cloudflare deliver the message and see the address."],
["Voices","Coach voices are pre-recorded audio files made with an AI voice service (ElevenLabs) and stored with the app. Playing them sends nothing about you. If a recording is missing the app may use your phone's built-in voice."],
["No ads, no tracking, no accounts","We do not use cookies for tracking, advertising or analytics."],
["Your choices","You can export your data (Front Desk, Data & backup), delete a profile, delete photos, turn reminders off, and clear all Rep Your World data by clearing site data in your browser. We do not hold your profile data, so we cannot look it up or recover it. For reminder-server data, email us and we will delete it."],
["Children","Rep Your World is for adults 18 and over."],
["Safeguards and breaches","Reminder data is kept to the minimum above. If we learn of a breach that creates a real risk of significant harm, we will notify affected people as the law requires."],
["Changes and contact","If this policy changes we will update the version and show the notice again. Questions or complaints: "+MAIL+". You may also contact the Office of the Privacy Commissioner of Canada."]]],
diet:["Diet and allergy notice",[
["","Meal plans, recipes and nutrition numbers in Rep Your World are general guidance and estimates. Allergy and diet filters reduce risk but cannot guarantee a food is safe: recipes vary, food databases have errors, and manufacturers change ingredients. Always read labels."],
["","If you have an allergy, an intolerance, diabetes, a kidney or heart condition, an eating disorder history, or are pregnant or breastfeeding, plan your eating with your doctor or a registered dietitian."],
["","Cook meat to safe temperatures (see the Health Canada guide). Do not follow very low calorie intakes without medical supervision."]]],
coaches:["Coaches and AI voices",[
["","The coaches (Marcus, Rosa, Mason, Adrian, Simone, Priya, Carlos, Jasmine, Kenji, Leah and front-desk host Maya) are fictional characters written for Rep Your World. They are not real people and do not represent any real trainer or professional."],
["","Their voices are AI-generated under a commercial licence and are not imitations of any real person. Their advice is general fitness information."]]],
credits:["Credits",[
["Open Food Facts","Product data under the Open Database Licence (ODbL); product images under CC BY-SA. openfoodfacts.org"],
["OpenStreetMap","Store and map data © OpenStreetMap contributors, ODbL. Search by Nominatim, queries by Overpass API."],
["Statistics Canada","Average retail food prices, Table 18-10-0245-01. Contains information licensed under the Statistics Canada Open Licence. Adapted from Statistics Canada; this does not constitute an endorsement by Statistics Canada."],
["Canadian Nutrient File","Health Canada. Contains information licensed under the Open Government Licence, Canada."],
["USDA FoodData Central","U.S. Department of Agriculture, public domain (CC0), used for the world dishes list."],
["Wikimedia Commons","Dish photos by their individual authors under their own Creative Commons licences. Each photo links to its Commons page with author and licence."],
["Tesseract.js","Apache 2.0. Label reading, loaded from jsDelivr."],
["ElevenLabs","AI voice generation for the coaches and Maya."],
["Coach portraits","Illustrations created for Rep Your World."],
["Links","Recipe and exercise links open third-party sites (for example Mayo Clinic, ACE Fitness, Health Canada, recipe blogs). Rep Your World is not affiliated with them or with any source above."]]]
};
function body(k){var p=P[k];return p[1].map(function(s){return(s[0]?"<h4>"+e(s[0])+"</h4>":"")+"<p>"+e(s[1])+"</p>"}).join("")}
var css='<style>.lg1 h4{margin:12px 0 2px;font-size:14px}.lg1 p{margin:0 0 6px;font-size:13.5px;line-height:1.4}.lg1 h3{margin:0 0 4px}.lg1 small{opacity:.7}.lg1 .row{display:block;width:100%;text-align:left;padding:13px;margin:0 0 8px;border-radius:12px}.lg1 .go{display:block;width:100%;margin-top:12px;padding:14px;font-weight:700;border-radius:12px}.lg1 label{display:flex;gap:10px;align-items:flex-start;margin:12px 0;font-size:14px}.lg1 label input{margin-top:3px;width:20px;height:20px;flex:none}#lgGate1{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.82);display:flex;align-items:flex-end;justify-content:center}#lgGate1>div{background:var(--card,var(--k-17201a,#17201a));color:var(--text,var(--k-f2f6f3,#f2f6f3));width:100%;max-width:520px;max-height:92vh;overflow:auto;padding:18px 18px 22px;border-radius:18px 18px 0 0;box-sizing:border-box}#lgGate1 details{margin:6px 0;font-size:14px}#lgGate1 summary{cursor:pointer;text-decoration:underline}.lg1n{display:block;font-size:12px;opacity:.7;margin:6px 0}</style>';
function page(k){sheet517(css+'<div class="lg1"><small>'+e(P[k][0]==="Credits"?"":"Version "+V+" · "+DATE)+'</small><h3>'+e(P[k][0])+'</h3>'+body(k)+'<button class="go" onclick="legalMenu1()">Back</button></div>')}
window.legalPage1=page;
window.legalMenu1=function(){var it=[["terms","Terms of Use"],["privacy","Privacy Policy"],["diet","Diet and allergy notice"],["credits","Credits"],["coaches","Coaches and AI voices"]];
sheet517(css+'<div class="lg1"><h3>About and legal</h3><small>General information, not legal advice.</small><div style="height:10px"></div>'+it.map(function(x){return'<button class="row" onclick="legalPage1(\''+x[0]+'\')">'+x[1]+'</button>'}).join("")+'<button class="row" onclick="safetyGuide534()">Safety guide</button><button class="go" onclick="closeSheet517()">Close</button></div>')};
function gate(){if(got()||document.getElementById("lgGate1"))return;var g=document.createElement("div");g.id="lgGate1";
g.innerHTML=css+'<div class="lg1" role="dialog" aria-modal="true"><h3>Before you start</h3><p>Rep Your World gives general fitness and nutrition information. It is not medical advice, exercise carries a risk of injury, and allergy and diet filters are not a guarantee. You use Rep Your World at your own risk. Your data stays on your phone unless you turn on smart chat or connect a trainer, and your progress photos never leave it. Coaches are fictional characters with AI-generated voices.</p>'+(had()?'<p><b>What changed on '+DATE+':</b> the Privacy Policy now explains what the optional smart coach chat sends, and to whom.</p>':'')
+'<details><summary>Terms of Use</summary>'+body("terms")+'</details><details><summary>Privacy Policy</summary>'+body("privacy")+'</details><details><summary>Diet and allergy notice</summary>'+body("diet")+'</details>'
+'<label><input type="checkbox" id="lgChk1"> I am 18 or older and I accept the Terms of Use and Privacy Policy.</label><button class="go" id="lgBtn1" disabled style="opacity:.5" onclick="legalOk1()">Continue</button></div>';
document.body.appendChild(g);var c=document.getElementById("lgChk1"),b=document.getElementById("lgBtn1");c.onchange=function(){b.disabled=!c.checked;b.style.opacity=c.checked?1:.5}}
window.legalOk1=function(){try{localStorage.setItem(KEY,JSON.stringify({v:V,date:new Date().toISOString().slice(0,10)}))}catch(x){}var g=document.getElementById("lgGate1");if(g)g.remove()};
var r0=render;render=function(){var x=r0.apply(this,arguments);try{
var u=document.querySelector(".upd524");if(u&&!u.querySelector(".lg1l")){var a=document.createElement("a");a.className="lg1l";a.textContent="About and legal";a.style.marginRight="14px";a.onclick=legalMenu1;var s=u.querySelector(".sf534l");u.insertBefore(a,s||u.lastElementChild)}
var c=document.getElementById("coachAppearance");if(c&&!c.querySelector(".lg1n")){var n=document.createElement("small");n.className="lg1n";n.textContent="Coaches are fictional characters with AI-generated voices.";c.appendChild(n)}
var f=document.querySelector(".allergy516");if(f&&!f.querySelector(".lg1n")){var m=document.createElement("small");m.className="lg1n";m.textContent="Allergy filters help but are not a guarantee. Always read labels.";f.appendChild(m)}
}catch(x){}gate();return x};
if(document.body)gate();else document.addEventListener("DOMContentLoaded",gate);
})();
;window.__myfitFeatures++;
/* ===== pro.e28fbe58ed.js ===== */
/* MyFit 5.36.1 Pro (trainer icon, movable icons, message alerts): "My trainer". Optional. Does nothing until the person enters a trainer's invite code.
   Needs voices.js: pro:{server:'https://...workers.dev'}. Sends only what the person agrees to share. */
(function(){
var CFG=function(){return(window.MYFIT_VOICES&&window.MYFIT_VOICES.pro&&window.MYFIT_VOICES.pro.server||"").replace(/\/+$/,"")};
function e(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var CATS=[["profile","Profile and goals","name, age, height, weight, goal, training days"],["body","Weight, measurements and check-ins","weight, measurements, sleep, energy, mood, aches, steps"],["training","Workouts","exercises, sets, reps and weights"],["food","Meals and calories","calories, protein, carbs, fat, water, meals logged"],["health","Allergies, injuries and health","food allergies, injuries and movement limits, and your health-check answers, so your trainer can keep you safe"]];
function pid(){try{return typeof activeProfileId!=="undefined"?activeProfileId:"main"}catch(x){return"main"}}
function key(){return"myfit-pro-v1:"+pid()}
function ld(){try{return JSON.parse(localStorage.getItem(key())||"null")}catch(x){return null}}
function sv(o){try{if(o)localStorage.setItem(key(),JSON.stringify(o));else localStorage.removeItem(key())}catch(x){}}
function call(p,b,keep){var s=CFG();if(!s)return Promise.reject(new Error("Rep Your World Pro is not set up in this copy of Rep Your World."));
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
  var sets=measure737.read(n,S.setDetails[k]||[]),kd=measure737.kind(n),of=sets.filter(function(z){return kd==="box"?z.height>0:z.assist!=null});
  /* 7.37.0 the trainer's page charts one number per exercise: the box height, or the least help, with a name that says so */
  if((kd==="box"||kd==="help")&&of.length){var v=of.map(function(z){return measure737.num(z)}),o7=days[d];(ex[d]=ex[d]||[]).push({n:n+(kd==="box"?" (box height, in)":" (lb of help)"),s:sets.length,l:kd==="box"?Math.max.apply(null,v):Math.min.apply(null,v),r:+of[0].reps||0});o7.sets=(o7.sets||0)+sets.length;o7.vol=o7.vol||0;return}
  var sets=S.setDetails[k]||[];(ex[d]=ex[d]||[]).push({n:n,s:sets.length,l:Math.max.apply(null,sets.map(function(z){return+z.load||0}).concat([0])),r:+(sets.slice().sort(function(a,b){return(+b.load||0)-(+a.load||0)})[0]||{}).reps||0});
  var o=days[d];o.sets=(o.sets||0)+sets.length;o.vol=(o.vol||0)+Math.round(sets.reduce(function(a,z){return a+(+z.load||0)*(+z.reps||0)},0))});
 Object.keys(ex).forEach(function(d){days[d].ex=ex[d].slice(0,40)});
 var ci=S.checkin518||{};Object.keys(ci).forEach(function(d){var o=D(d);if(!o)return;var c=ci[d];if(c.sleep!=null)o.sleep=+c.sleep;if(c.energy!=null)o.energy=+c.energy;if(c.mood)o.mood=String(c.mood);if(c.ache)o.ache=String(c.ache)});
 Object.keys(S.steps518||{}).forEach(function(d){var o=D(d);if(o)o.steps=+S.steps518[d]||0});
 // strip categories that are off (the server checks again)
 Object.keys(days).forEach(function(d){var o=days[d];if(!cons.body)["w","m0","m1","m2","m3","sleep","energy","mood","ache","steps"].forEach(function(k){delete o[k]});if(!cons.food)["k","p","c","f","meals","water"].forEach(function(k){delete o[k]});if(!cons.training){delete o.sets;delete o.vol;delete o.ex}});
 return days}
function profileOut(cons){var p=S.profile||{},o={};if(cons.profile){o={name:p.name||"",age:p.age,height:p.height,weight:p.weight,sex:p.sex,goal:p.goal,days:p.days};try{o.coach=coachStyles[activeCoach()][0]}catch(x){}}
 if(cons.health){try{var a=prefs().allergies516;o.allergies=Array.isArray(a)?a.join(", "):(a&&typeof a==="object"?Object.keys(a).filter(function(k){return a[k]}).join(", "):String(a||""))}catch(x){}
  /* 6.9.2 injuries, movement limits and health-check answers, only when the person agreed to this wider "health" (health2) */
  o.health={allergies:o.allergies||""};if(cons.health2){try{Object.assign(o.health,healthOut())}catch(x){}}}return o}
var HQ={heart:"Heart condition or high blood pressure",chest:"Chest pain when active",dizzy:"Dizziness or fainting",meds:"Takes medicine for a chronic condition",joint:"Bone or joint problem",supervised:"Doctor says: exercise only with medical supervision",preg:"Pregnant or gave birth in the last 6 months"};
function healthOut(){var h={},g={};try{g=trainingEquipment()||{}}catch(x){}
 if(g.notes)h.notes=String(g.notes).slice(0,400);
 var L=[],add=function(t){if(t&&L.indexOf(t)<0)L.push(t)};
 (g.restrictions||[]).forEach(function(k){if(/^cond_/.test(k))return;/* set by the health check, which is shared on its own */try{add(bodyAreaLimits[k]||gymRestrictions[k]||k)}catch(x){add(k)}});
 try{if(window.typedlimits686&&g.notes)typedlimits686.areas(g.notes).forEach(function(k){try{add(bodyAreaLimits[k]||k)}catch(x){add(k)}})}catch(x){}
 if(L.length)h.limits=L;
 var yes=(S.health680&&S.health680.yes)||[];var Cq=yes.filter(function(k){return HQ[k]}).map(function(k){return HQ[k]});if(Cq.length)h.check=Cq;
 var c=S.care686||{},C=[];if(c.preg==="pregnant")C.push("Pregnant");else if(c.preg==="bf")C.push("Gave birth recently, breastfeeding");else if(c.preg==="post")C.push("Gave birth recently");
 if(c.diab)C.push("Diabetes medicine: can cause low blood sugar during exercise");if(C.length)h.care=C;
 return h}
var syncing=false;
function syncNow(full,keep){var st=ld();if(document.getElementById("mt-root")/* 7.32.0 the tour runs on practice data */||!st||!st.token||st.paused||syncing||!CFG()||navigator.onLine===false)return Promise.resolve();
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
var css='<style>.pr1 h3{margin:0 0 4px}.pr1 small{opacity:.75}.pr1 p{font-size:13.5px;line-height:1.4;margin:6px 0}.pr1 .go{display:block;width:100%;margin-top:10px;padding:14px;font-weight:700;border-radius:12px}.pr1 .tg{display:flex;gap:10px;align-items:flex-start;margin:10px 0;font-size:14px}.pr1 .tg input{width:22px;height:22px;flex:none;margin-top:2px}.pr1 input[type=text]{width:100%;padding:14px;border-radius:12px;font-size:20px;letter-spacing:3px;text-transform:uppercase;text-align:center}.pr1 .msg{max-width:80%;padding:9px 12px;border-radius:14px;margin:6px 0;font-size:14px;white-space:pre-wrap}.pr1 .me{margin-left:auto;background:var(--accent,var(--k-2f9e6e,#2f9e6e));color:var(--k-ffffff,#fff)}.pr1 .th{background:var(--k-7f7f7f2e,rgba(127,127,127,.18))}.pr1 .er{color:var(--k-e5484d,#e5484d);font-size:13px;min-height:18px}.pro1c .pr1b{display:inline-block;margin:6px 6px 0 0;padding:10px 14px;border-radius:10px;font-weight:700}</style>';
function note(t){try{sheet517(css+'<div class="pr1"><h3>My trainer</h3><p>'+e(t)+'</p><button class="go" onclick="closeSheet517()">OK</button></div>')}catch(x){}}
function ago(t){if(!t)return"not yet";var m=Math.round((Date.now()-t)/6e4);return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" d ago"}
function card(){var st=ld(),h='<section class="pro1c"><div class="pr1">';
 if(!st||!st.token){h+='<h3>My trainer</h3><p>Have a personal trainer or gym that uses Rep Your World Pro? Connect with their invite code. You choose what they can see, and you can stop any time. Without a code, nothing leaves your phone.</p><button class="pr1b" onclick="pro1Code()">Enter invite code</button>'}
 else{h+='<div style="display:flex;justify-content:space-between;align-items:center"><h3>My trainer</h3><small>'+(st.paused?"Sharing paused":"Connected")+'</small></div><p><b>'+e(st.trainer||"Your trainer")+'</b>'+(st.gym?'<br><small>'+e(st.gym)+' · last synced '+e(ago(st.last))+'</small>':'')+'</p>'
 +((st.consent&&st.consent.health&&!st.consent.health2)?'<p><small>New: you can also share injuries, movement limits and health-check answers so your trainer can plan safely. Off until you turn it on in What my trainer sees.</small></p>':'')+'<button class="pr1b" onclick="pro1Msgs()">Messages'+(st.unread?" ("+st.unread+" new)":"")+'</button><button class="pr1b" onclick="pro1Manage()">What my trainer sees</button>'}
 return h+'</div></section>'}
window.pro1Code=function(){sheet517(css+'<div class="pr1"><h3>Enter invite code</h3><p>Your trainer gives you an 8-character code.</p><input type="text" id="pro1code" maxlength="9" placeholder="XXXX-XXXX" autocomplete="off"><div class="er" id="pro1er"></div><button class="go" onclick="pro1Check()">Continue</button><button class="go" onclick="closeSheet517()">Cancel</button></div>')};
window.pro1Check=function(){var c=document.getElementById("pro1code").value;call("/api/c/connect",{code:c,preview:1}).then(function(r){consent(c,r)}).catch(function(er){var x=document.getElementById("pro1er");if(x)x.textContent=er.message})};
function consent(code,tr){var b='<div class="pr1"><h3>'+e(tr.trainer)+' wants to connect</h3><small>'+e(tr.gym)+'</small><p><b>'+e(tr.trainer)+'</b> is a real person, not your coach character. If you agree, the items you leave on below are sent to Rep Your World Pro and shown to '+e(tr.trainer)+' and '+e(tr.gym)+' on their computers.</p>';
 CATS.forEach(function(c){b+='<label class="tg"><input type="checkbox" checked data-c="'+c[0]+'"><span><b>'+e(c[1])+'</b><br><small>'+e(c[2])+'</small></span></label>'});
 b+='<label class="tg"><input type="checkbox" id="pro1h" checked><span>Include my last 90 days</span></label><p><small>Progress photos are never shared. Nothing else leaves your phone. Uses about 100 KB a month. You can pause, change this, or disconnect and delete your shared data any time in Front Desk > App and data > My trainer. Your trainer\'s own privacy policy also applies to what they see. Read the Privacy Policy in About and legal.</small></p><div class="er" id="pro1er"></div><button class="go" id="pro1ok">Agree and connect</button><button class="go" onclick="closeSheet517()">Not now</button></div>';
 sheet517(css+b);document.getElementById("pro1ok").onclick=function(){var cons={photos:false};document.querySelectorAll(".pr1 input[data-c]").forEach(function(i){cons[i.dataset.c]=i.checked});cons.health2=!!cons.health;var nick=(S.profile&&S.profile.name)||"";
  call("/api/c/connect",{code:code,nickname:nick,consent:cons}).then(function(r){var st={token:r.token,trainer:r.trainer,gym:r.gym,consent:cons,paused:false,sent:{},connectedAt:Date.now(),since:document.getElementById("pro1h").checked?90:0};st.from=st.since?d90():today();sv(st);closeSheet517();syncNow(true).then(function(){refresh()});refresh()}).catch(function(er){document.getElementById("pro1er").textContent=er.message})}}
window.pro1Manage=function(){var st=ld();if(!st)return;call("/api/c/status",{t:st.token}).then(function(r){st.consent=r.consent;st.paused=r.paused;sv(st);var b='<div class="pr1"><h3>What '+e(r.trainer)+' sees</h3><small>'+e(r.gym)+'</small>';
  var h2=!!(r.consent.health2||(st.consent||{}).health2);CATS.forEach(function(c){b+='<label class="tg"><input type="checkbox" '+(r.consent[c[0]]?"checked":"")+' data-c="'+c[0]+'"><span><b>'+e(c[1])+'</b><br><small>'+e(c[2])+'</small></span></label>'});
  b+='<label class="tg" style="margin-left:32px"><input type="checkbox" id="pro1h2" '+(h2?"checked":"")+'><span>Include injuries, movement limits and health-check answers<br><small>Shared only while Allergies, injuries and health is on</small></span></label>';
  b+='<label class="tg"><input type="checkbox" id="pro1s" '+(st.saver?"checked":"")+'><span>Data saver: send only when I open Rep Your World</span></label>';
  b+='<label class="tg"><input type="checkbox" id="pro1n" '+(pushOn()?"checked":"")+' onchange="pro1Push(this)"><span><b>Alert me when '+e(r.trainer)+' writes</b><br><small>A notification even when Rep Your World is closed. It says only that there is a message, never what it says.</small></span></label><div class="er" id="pro1pe"></div>';
  b+='<p><small>Last synced '+e(ago(st.last))+'. '+(r.lastViewed?"Your trainer last looked at your data "+e(ago(Date.parse(r.lastViewed)))+".":"Your trainer has not looked yet.")+'</small></p>';
  if(r.sharedNotes&&r.sharedNotes.length){b+='<h4>Notes shared with you</h4>'+r.sharedNotes.map(function(n){return'<p>'+e(n.body)+'<br><small>'+e(String(n.created).slice(0,10))+'</small></p>'}).join("")}
  b+='<button class="go" id="pro1sv">Save</button><button class="go" id="pro1p">'+(r.paused?"Resume sharing":"Pause sharing")+'</button><button class="go" id="pro1d" style="color:var(--k-e5484d,#e5484d)">Disconnect and delete my shared data</button><button class="go" onclick="closeSheet517()">Close</button></div>';
  sheet517(css+b);
  document.getElementById("pro1sv").onclick=function(){var c2={photos:false},ch=false;document.querySelectorAll(".pr1 input[data-c]").forEach(function(i){c2[i.dataset.c]=i.checked;if(!!r.consent[i.dataset.c]!==i.checked)ch=true});c2.health2=!!(c2.health&&document.getElementById("pro1h2").checked);if(!!r.consent.health2!==c2.health2||!!(st.consent||{}).health2!==c2.health2)ch=true;st.saver=document.getElementById("pro1s").checked;st.consent=c2;sv(st);closeSheet517();if(ch)syncNow(true);refresh()};
  document.getElementById("pro1p").onclick=function(){call("/api/c/pause",{t:st.token,paused:!r.paused}).then(function(){st.paused=!r.paused;sv(st);closeSheet517();if(!st.paused)syncNow(true);refresh()})};
  document.getElementById("pro1d").onclick=function(){if(!confirm("Disconnect from "+r.trainer+" and delete everything shared with them, including messages? Your data on this phone is not touched."))return;call("/api/c/disconnect",{t:st.token}).then(function(){try{localStorage.removeItem(pk())}catch(x){}pidb("pro",null);sv(null);closeSheet517();refresh()})}
 }).catch(function(er){if(er.status===401){sv(null);refresh();note("Your trainer connection has ended.")}else note("Could not reach the server. Try again later.")})};
window.pro1Msgs=function(){var st=ld();if(!st)return;call("/api/c/inbox",{t:st.token}).then(function(r){st.unread=0;sv(st);if(pushOn())pidb("pro",{server:CFG(),token:st.token,trainer:st.trainer||"",seen:0});refresh();
  sheet517(css+'<div class="pr1"><h3>'+e(r.trainer)+'</h3><small>Your trainer, not your coach</small><div id="pro1l" style="max-height:48vh;overflow:auto;margin:8px 0">'+(r.messages.map(function(m){return'<div class="msg '+(m.from_trainer?"th":"me")+'">'+e(m.body)+'</div>'}).join("")||'<p><small>No messages yet. Say hello.</small></p>')+'</div><div style="display:flex;gap:8px"><input id="pro1m" type="text" style="letter-spacing:0;text-transform:none;font-size:16px;padding:12px" maxlength="1000" placeholder="Message"><button id="pro1s2" style="padding:0 16px;border-radius:12px;font-weight:700">Send</button></div><div class="er" id="pro1er"></div><button class="go" onclick="closeSheet517()">Close</button></div>');
  var l=document.getElementById("pro1l");l.scrollTop=1e6;var go=function(){var v=document.getElementById("pro1m").value.trim();if(!v)return;call("/api/c/send",{t:st.token,body:v}).then(function(){pro1Msgs()}).catch(function(er){document.getElementById("pro1er").textContent=er.message})};
  document.getElementById("pro1s2").onclick=go;document.getElementById("pro1m").onkeydown=function(ev){if(ev.key==="Enter")go()}}).catch(function(er){note(er.status===401?"Your trainer connection has ended.":"Could not reach the server. Try again later.")})};

// ---- 5.36.1: trainer icon, movable icons, message alerts ----
var FABCSS='#pro1fab{position:fixed;right:17px;bottom:calc(146px + env(safe-area-inset-bottom));z-index:50;width:52px;height:52px;border-radius:50%;padding:0;margin:0;display:flex;align-items:center;justify-content:center;background:var(--k-1b2721,#1b2721);border:2px solid var(--k-6cb6ff,#6cb6ff);color:var(--k-6cb6ff,#6cb6ff);box-shadow:0 6px 20px var(--s-00000073,rgba(0,0,0,.45))}#pro1fab[hidden],body.sheet-open517 #pro1fab{display:none}#pro1fab svg{width:28px;height:28px;pointer-events:none}#pro1fab .dot522{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 4px;border-radius:10px;background:var(--k-ff5d4d,#ff5d4d);color:var(--k-ffffff,#fff);font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;border:2px solid var(--k-101a15,#101a15)}#pro1fab,#ask517{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.fabm{transition:left .18s,top .18s,transform .18s}.fabdrag{opacity:.9;transform:scale(1.12)!important;transition:none!important;box-shadow:0 10px 30px var(--s-00000099,rgba(0,0,0,.6))!important}.tuckr{transform:translateX(64%)}.tuckl{transform:translateX(-64%)}body.fabmoved #hint522{display:none}.pro1f small{opacity:.75;font-size:13px;line-height:1.4}';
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
 if(!("serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window))return Promise.reject(new Error("This browser cannot show alerts. On iPhone, add Rep Your World to your Home Screen first, then open it from there."));
 return Notification.requestPermission().then(function(p){if(p!=="granted")throw new Error("Notifications are blocked. Allow them for Rep Your World in your phone or browser settings, then try again.");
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
;window.__myfitFeatures++;
/* ===== cardio.7d0ca352d2.js ===== */
/* MyFit 5.37.0: balanced training. Strength + Cardio + Stretch, goal-driven personal plan, cardio and stretch sessions, weekly balance ring, Apply-tap suggestions.
   Text only, offline, no network, no AI. Data stays in S.train537 (per profile) and the existing activity log (S.activity5324.log). No voice lines. */
(function(){
"use strict";
var DN=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
function E(s){return typeof esc==="function"?esc(s):String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function TD(){return today()}
function dow(d){return(new Date(d+"T12:00:00").getDay()+6)%7}
function wkStart(d){return addDays518(d,-dow(d))}
function T(){S.train537=S.train537||{};return S.train537}
function sv(){try{save()}catch(e){}}
/* ---------- GOALS ---------- */
// id,emoji,name,blurb, strength days, cardio min, stretch days, stretch min, cardio kind, focus routine
var GOALS=[
["fat","🔥","Lose fat","Steady cardio plus lifting",3,150,3,8,"fat","full"],
["muscle","💪","Build muscle","Lift more, light cardio",4,75,3,8,"lean","full"],
["strong","🏋️","Get stronger","Heavy lifts, smart recovery",4,60,3,8,"lean","full"],
["recomp","🔄","Tone up and recomp","Lose fat, keep muscle",3,110,3,8,"fat","full"],
["endure","🏃","Improve endurance","5K or a longer race",2,200,3,10,"run","runner"],
["heart","❤️","Heart health and fitness","Feel fit for life",2,150,3,8,"fat","full"],
["flex","🧘","Flexibility and mobility","Move easier every day",2,90,6,12,"easy","yoga_beg"],
["pain","🌿","Move pain-free","Back, joints and posture",2,100,6,10,"easy","back"],
["sport","⚡","Sports performance","Speed and agility",3,120,4,10,"run","hips"],
["age","🌅","Stay active as you age","Balance and independence",2,150,5,10,"easy","balance"],
["stress","🌬️","Calm my stress","Easy movement, stretching, sleep",3,120,5,10,"easy","stress"],
["bones","🦴","Stronger bones and joints","Weight-bearing lifts, balance, walking",3,120,4,10,"lean","balance"],
["steady","⚖️","Stop the diet roller coaster","Steady training, steady habits",3,120,3,8,"lean","full"]];
var GMAP={cut:"fat",bulk:"muscle",recomp:"recomp",strong:"strong",skill:"strong",run:"endure",mobility:"flex",habit:"heart",feel:"heart",sport:"sport",stress:"stress",bones:"bones",steady:"steady"};
function G(id){for(var i=0;i<GOALS.length;i++)if(GOALS[i][0]===id)return GOALS[i];return GOALS[5]}
function goalList(){var t=T(),l=Array.isArray(t.goals)?t.goals.filter(function(x,i,a){return G(x)[0]===x&&a.indexOf(x)===i}).slice(0,3):[];if(!l.length){var m=mainGoal0();l=[m];if(t.second&&t.second!==m&&G(t.second)[0]===t.second)l.push(t.second)}return l}
function goalNames(){return goalList().map(function(x){return G(x)[2]}).join(" + ")}
function mainGoal0(){var t=T();if(t.main)return t.main;var d="";try{d=goal518().dir}catch(e){}return GMAP[d]||"heart"}
function mainGoal(){var t=T();if(Array.isArray(t.goals)&&t.goals.length)return goalList()[0];if(t.main)return t.main;var d="";try{d=goal518().dir}catch(e){}return GMAP[d]||"heart"}
var MIX={balanced:["Balanced","Even mix for your goal"],strength:["More strength","One more lift day, less cardio"],cardio:["More cardio","Extra cardio, one less lift"],mobility:["More mobility","Stretch nearly every day"],coach:["Coach decides","Your coach picks the mix"],classic:["Keep my current plan","Leave my workout days as they are"]};
var BIAS={Marcus:[1,.75,0],Rosa:[1,.95,0],Mason:[0,1.05,0],Adrian:[0,1.05,0],Simone:[0,1.05,1],Priya:[0,1.1,0],Carlos:[-1,1.2,1],Jasmine:[-1,1.25,0],Kenji:[-1,1,2],Leah:[-1,1,2]};
var FLAV={Marcus:"Heavy lifts first, short cardio finishers, a 5 minute cool-down.",Rosa:"Strength first, with sprints and rowing to keep you sharp.",Mason:"Grit work: rowing, hills and long steady efforts, one stretch flow.",Adrian:"Athletic: intervals and agility, mobility after training.",Simone:"Tempo cardio, dynamic warm-ups and two stretch flows.",Priya:"Evidence-based: easy zone 2 base plus one interval day.",Carlos:"Joint-friendly cardio (bike, swim, walks) and physio-style stretching.",Jasmine:"Fun cardio: dance, skipping and circuits, with a cheer.",Kenji:"Walking, tai chi and yoga with daily mobility.",Leah:"Gentle flows, walks and a bedtime wind-down."};
var CDEF={Marcus:["walk","bike","rower"],Rosa:["rower","skip","jog"],Mason:["rower","trail","stairs"],Adrian:["jog","shadow","bike"],Simone:["jog","bike","stairs"],Priya:["walk","bike","swim"],Carlos:["bike","swim","walk"],Jasmine:["dance","skip","jacks"],Kenji:["walk","trail","swim"],Leah:["walk","swim","dance"]};
var TONE=[ // by coach style 0..6: opener variants
["Let's go.","No excuses, ","Good work."],["Listen up.","Drill: ","Solid."],["Game on.","Play: ","Nice."],["Here is the data.","Evidence says ","Good."],["Small steps.","A practical tip: ","Well done."],["Yes!","You've got this, ","Amazing!"],["Breathe.","Gently: ","Lovely."]];
function style(){try{return Math.max(0,Math.min(6,activeCoach()))}catch(e){return 4}}
function cname(){try{return character58()[0]}catch(e){return"Coach"}}
function cfirst(){return cname().split(" ")[0]}
function say(kind,fact){var o=TONE[style()];return(kind==="done"?o[2]:kind==="push"?o[1]:o[0])+" "+fact}
/* ---------- CARDIO ACTIVITIES ---------- */
// id,name,emoji,where(a any,h home,g gym,o outdoor,p pool,s sport),impact 0/1/2,tip,logName
var CA=[
["walk","Brisk walk","🚶","a",0,"Pace where you can chat but not sing.","Walking"],
["jog","Run or jog","🏃","o",2,"Start with run/walk blocks and build slowly.","Running"],
["trail","Hike","🥾","o",1,"Hills count as a workout. Bring water.","Hiking"],
["stairs","Stair climbing","🪜","a",1,"Take it steadily and hold the rail.",""],
["dogwalk","Stroller, kids or dog walk","🐕","o",0,"Easy and social counts.","Walking"],
["nordic","Walk with poles","🥢","o",0,"Poles add arms and take load off the knees.","Walking"],
["march","March in place","🚶","h",0,"Lift the knees, swing the arms. Great indoors.",""],
["lowhiit","Low-impact HIIT","🔥","h",0,"Fast but no jumping: punches, squats, step taps.",""],
["hiit","HIIT circuit","⚡","h",2,"40 s hard, 20 s rest. Squat jumps, burpees, high knees.",""],
["jacks","Jumping jacks","🤸","h",2,"Short bursts add up. Land softly.",""],
["mtn","Mountain climbers","🧗","h",2,"Strong plank, quick feet.",""],
["skip","Skipping","🪢","h",2,"Rope or pretend rope. Stay low off the floor.",""],
["shadow","Shadow boxing","🥊","h",1,"Light on your feet, hands up, breathe out on punches.",""],
["dance","Dance","💃","h",1,"Put on a playlist and keep moving.","Dance"],
["stepups","Step-ups","🪜","h",1,"Step onto a sturdy step, alternate legs.",""],
["kbswing","Kettlebell swings","🔔","h",1,"Hinge at the hips, snap to stand.",""],
["bag","Heavy bag","🥊","g",1,"Rounds of 2 minutes, 1 minute rest.",""],
["tread","Treadmill","🏃","g",1,"Use a slight incline to ease the impact.","Running"],
["bike","Bike (stationary)","🚴","g",0,"Smooth pedalling, easy on the joints.","Cycling"],
["spin","Spin class","🚴","g",0,"Follow the instructor, adjust resistance to feel.","Cycling"],
["rower","Rowing machine","🚣","g",0,"Legs, then body, then arms.",""],
["ellip","Elliptical","🌀","g",0,"Smooth and low impact.",""],
["skierg","Ski erg","⛷️","g",0,"Pull down and hinge. Full body.",""],
["stairm","Stair machine","🪜","g",1,"Stand tall, light grip on the rails.",""],
["cyc","Cycling outdoors","🚴","o",0,"Helmet on, steady pace.","Cycling"],
["swim","Swimming","🏊","p",0,"Easy on the joints, full body.","Swimming"],
["aqua","Water walking or aqua jog","💧","p",0,"The water carries your weight.",""],
["kayak","Kayak or paddle","🛶","o",0,"Rotate from the trunk, not just arms.",""],
["sup","Stand-up paddle","🌊","o",0,"Balance and core.",""],
["skate","Skating","⛸️","o",1,"Keep knees soft.",""],
["rollers","Roller skating","🛼","o",1,"Wear pads, glide steady.",""],
["xcski","Cross-country ski","⛷️","o",1,"Full body, big heart rate.",""],
["snow","Snowshoeing","❄️","o",1,"Walk with a wide stance.",""],
["soccer","Soccer","⚽","s",2,"Play for fun and keep moving.","Soccer"],
["basket","Basketball","🏀","s",2,"Shoot hoops or play a game.","Basketball"],
["tennis","Tennis","🎾","s",1,"Rally and keep moving.","Tennis"],
["pickle","Pickleball","🏓","s",1,"Social and active.","Pickleball"],
["badm","Badminton","🏸","s",1,"Quick feet, light grip.",""],
["hockey","Hockey","🏒","s",2,"Skating shifts add up fast.","Hockey"],
["volley","Volleyball","🏐","s",1,"Short bursts and jumps.",""],
["ultimate","Ultimate or frisbee","🥏","s",1,"Running in bursts.",""],
["mart","Martial arts","🥋","s",1,"Drills and bag work.",""],
["climb","Climbing","🧗","s",1,"Full body strength and focus.",""]];
var CMAP={};CA.forEach(function(a){CMAP[a[0]]=a});
var WH={all:"All",h:"No gear",g:"Gym machines",o:"Outdoors",p:"Pool",s:"Sports"};
var CPOP=["walk","jog","bike","cyc","swim","dance","hiit","jacks","skip","shadow","trail","rower","tread","stairs","soccer","basket","pickle","tennis","march","lowhiit","ellip"];
/* ---------- STRETCH MOVES ---------- */
// id,name,sec,cue,flags: X two sides, F floor, O overhead, K kneel, B back bend/fold, R wrist load, W wall/chair
var SM={
pulse:["Easy cardio to warm up",150,"Walk briskly, march in place or take the stairs at an easy pace until you feel warm. You should still be able to talk.",""],
band:["Band pull-aparts",30,"Arms out in front, pull the band apart and squeeze the shoulder blades. No band? Reach wide and squeeze.",""],
scap:["Scapular push-ups",30,"In a plank or on the wall, arms straight, let the shoulder blades sink together then push them apart.","FR"],
book:["Open-book rotation",40,"Lie on your side, knees bent, open the top arm back and follow it with your eyes. Both sides.","XFR"],
squat:["Bodyweight squats",40,"Feet shoulder width, sit back and down, chest tall, stand up smoothly.","K"],
lunge:["Walking lunges",40,"Long step, drop the back knee toward the floor, push up and step through.","XK"],
rocks:["Ankle rocks",30,"Half-kneel or stand at a wall, drive the front knee over the toes, heel stays down.","XW"],
glutebr:["Glute bridges",40,"On your back, feet flat, lift the hips and squeeze the glutes at the top.","F"],
gm:["Good mornings (no weight)",30,"Hands behind your head, soft knees, push the hips back and hinge, then stand tall.","B"],
lat:["Lat stretch on a rack",40,"Hold a rack or doorframe, sink the hips back and let the chest drop between your arms.","XO"],
bicw:["Biceps wall stretch",40,"Palm flat on a wall behind you, fingers back, turn your body away gently.","XR"],
neck:["Neck side tilt",40,"Ear toward shoulder, other shoulder low. Gentle, never pull hard.","X"],
shrug:["Shoulder rolls",30,"Big slow circles backward, then forward.",""],
chest:["Doorway chest stretch",40,"Forearm on a doorframe, turn away until the chest opens.","XW"],
cross:["Cross-body shoulder stretch",40,"Pull one arm across your chest with the other hand.","X"],
tri:["Triceps stretch",40,"Hand down your upper back, other hand eases the elbow.","XO"],
wrist:["Wrist and forearm stretch",40,"Arm out, palm up, fingers gently back, then palm down.","XR"],
chin:["Chin tuck",30,"Slide your head straight back, long neck.",""],
upback:["Upper back reach",30,"Clasp hands in front, round the upper back, push away.",""],
catcow:["Cat cow",40,"On hands and knees, round then arch your back slowly with the breath.","FKR"],
child:["Child pose",45,"Hips back toward heels, arms long, breathe into your back.","FK"],
thread:["Thread the needle",50,"From hands and knees, slide one arm under your body and rest the shoulder down.","XFKR"],
cobra:["Gentle cobra",30,"Lie on your belly, press up onto forearms, shoulders relaxed.","FB"],
twist:["Lying spinal twist",50,"On your back, knees to one side, arms wide, look the other way.","XF"],
knees:["Knees to chest",30,"Hug both knees in and rock gently.","F"],
hipflex:["Hip flexor lunge stretch",50,"Half-kneel, tuck the pelvis, shift forward until the front of the hip stretches.","XFK"],
fig4:["Figure 4 glute stretch",50,"On your back, ankle over the opposite knee, pull the thigh toward you.","XF"],
n90:["90/90 hip rotation",50,"Sit with both knees bent at 90°, lean over the front shin.","XF"],
butter:["Butterfly stretch",40,"Soles together, knees fall out, sit tall.","F"],
ham:["Hamstring stretch",50,"One leg straight, hinge from the hips until the back of the thigh stretches.","XF"],
hams:["Standing hamstring reach",40,"Heel forward, soft knee, hinge from the hips.","XB"],
quad:["Standing quad stretch",50,"Heel to glute, knees together, hold a wall for balance.","XW"],
calf:["Calf stretch at the wall",50,"Back heel down, front knee bends.","XW"],
sol:["Bent-knee calf stretch",40,"Back knee bent, heel down.","XW"],
wide:["Wide side lunge stretch",40,"Step wide, sink to one side, other leg straight.","X"],
side:["Standing side bend",40,"Reach one arm overhead and lean away.","XO"],
fold:["Forward fold",40,"Soft knees, let your head hang, roll up slowly.","B"],
arm:["Arm circles",30,"Small to large circles, both directions.",""],
swing:["Leg swings",40,"Hold support, swing front to back, then side to side.","XW"],
torso:["Standing torso twist",30,"Feet planted, rotate gently side to side.",""],
hipc:["Hip circles",30,"Hands on hips, big slow circles each way.",""],
march:["March in place",30,"Loosen up, knees to hip height.",""],
wgs:["World's greatest stretch",60,"Lunge, hand down, rotate the chest up, then straighten the front leg.","XFKR"],
dog:["Downward dog",40,"Hips up and back, press the floor away, pedal the feet.","FR"],
stwist:["Seated chair twist",40,"Sit tall, turn toward the back of the chair.","XW"],
sfig4:["Seated figure 4",40,"Ankle on opposite knee, lean forward from the hips.","XW"],
chair:["Chair hamstring stretch",40,"Heel on the floor, toes up, hinge forward.","XW"],
ankle:["Ankle circles",30,"Lift a foot, draw circles each way.","XW"],
breath:["Slow belly breathing",60,"Breathe in for 4, out for 6, belly soft.",""],
legsup:["Legs up the wall",90,"Hips near the wall, legs up, arms relaxed.","FW"],
happy:["Happy baby",40,"On your back, hold the feet, knees wide.","F"],
scan:["Body scan",60,"Lie still and relax from toes to face.","F"],
foamq:["Foam roll quads",60,"Slow rolls from hip to knee.","XF"],
foamb:["Foam roll upper back",60,"Arms crossed, roll between shoulder blades.","FO"],
foamc:["Foam roll calves",60,"Roll from ankle to knee, pause on tender spots.","XF"],
foamg:["Foam roll glutes",60,"Sit on the roller, cross one ankle over, lean into that side.","XF"],
taio:["Tai chi opening",60,"Feet shoulder width, sink slightly, arms float up and down with your breath.",""],
taic:["Tai chi cloud hands",60,"Shift weight side to side while your hands trace slow loops.",""],
taib:["Tai chi brush knee",60,"Step, brush the hand past the knee, push forward.","X"],
bal:["Single-leg balance",40,"Stand on one leg, fingertips on a wall if needed.","XW"],
dead:["Dead bug",40,"Press your low back down, extend opposite arm and leg slowly.","F"],
tilt:["Pelvic tilt",30,"On your back, flatten then arch the low back gently.","F"],
bird:["Bird dog",40,"Opposite arm and leg reach long, hips level.","XFKR"],
bridge:["Glute bridge hold",40,"Lift hips, squeeze the glutes, ribs down.","F"],
splank:["Side plank (knees)",40,"Forearm down, lift hips, hold steady.","XFR"]};
// routine: id,name,emoji,cat,moves[]
var SR=[
["wu_push","Push day warm-up","🔥","warm",["pulse","arm","band","scap","book"]],
["wu_pull","Pull day warm-up","🔥","warm",["pulse","catcow","band","arm","book"]],
["wu_lower","Quads and calves warm-up","🔥","warm",["pulse","swing","squat","lunge","rocks"]],
["wu_post","Hamstrings and glutes warm-up","🔥","warm",["pulse","hipc","glutebr","gm","swing"]],
["wu_upper","Upper body warm-up","🔥","warm",["pulse","arm","band","catcow","scap"]],
["wu_full","Full body warm-up","🔥","warm",["pulse","swing","arm","squat","catcow"]],
["cs_push","Push day stretch","🧊","cool",["chest","cross","tri","upback","wrist","child","thread"]],
["cs_pull","Pull day stretch","🧊","cool",["child","lat","cross","bicw","neck","upback","thread"]],
["cs_lower","Quads and calves stretch","🧊","cool",["quad","hams","calf","sol","hipflex","fig4"]],
["cs_post","Hamstrings and glutes stretch","🧊","cool",["fig4","hams","hipflex","knees","child","butter","twist"]],
["cs_upper","Upper body stretch","🧊","cool",["chest","cross","tri","upback","wrist","neck","child"]],
["cs_full","Full body stretch","🧊","cool",["calf","hams","hipflex","chest","twist","child"]],
["am","Morning wake-up","🌅","quick",["catcow","shrug","hipc","torso","fold","arm"]],
["cool_full","Full body cool-down","🧊","quick",["calf","hams","hipflex","chest","twist","child"]],
["bed","Bedtime wind-down","🌙","quick",["child","twist","butter","legsup","breath"]],
["desk","Desk break","💺","quick",["chin","shrug","stwist","wrist","sfig4"]],
["cool_lower","Legs cool-down","🦵","cool",["quad","hams","calf","hipflex","fig4"]],
["cool_upper","Upper body cool-down","💪","cool",["chest","cross","tri","wrist","upback"]],
["cool_run","Post-run cool-down","🏃","cool",["calf","sol","quad","hams","hipflex","fig4"]],
["warm_lift","Lift warm-up (dynamic)","🔥","warm",["arm","torso","swing","hipc","catcow"]],
["warm_run","Pre-run warm-up","🏃","warm",["swing","march","hipc","arm","wgs"]],
["yoga_beg","Yoga for beginners","🧘","flow",["catcow","child","dog","wgs","hipflex","thread","cobra","ham","twist","scan"]],
["hips","Tight hips reset","🪑","hips",["n90","hipflex","fig4","butter","wide","hipc"]],
["runner","Runner legs","🏃","legs",["calf","sol","quad","hams","hipflex","fig4"]],
["back","Sore back relief (gentle)","🌿","back",["catcow","child","knees","twist","tilt","cobra"]],
["shoulders","Shoulder and neck release","🙆","upper",["neck","shrug","cross","tri","chest","chin"]],
["legs","Legs recovery","🦵","legs",["quad","ham","calf","fig4","butter","hipflex"]],
["neck","Neck and upper back","🙆","upper",["chin","neck","shrug","upback","cross"]],
["full","Full body stretch","🧘","flow",["neck","chest","cat","hams","hipflex","fig4","twist","calf"].map(function(x){return x==="cat"?"catcow":x})],
["tai","Tai chi basics","☯️","flow",["taio","taic","taib","bal","breath"]],
["pilates","Pilates core","🌀","flow",["tilt","dead","bird","bridge","splank","child"]],
["foam","Foam rolling","🧱","flow",["foamq","foamg","foamc","foamb"]],
["chair","Chair flow (low mobility)","🪑","chair",["shrug","neck","stwist","sfig4","chair","ankle","wrist","breath"]],
["balance","Balance and steadiness","⚖️","balance",["bal","swing","march","taio","taic"]],
["posture","Posture reset","🧍","upper",["chest","upback","chin","catcow","thread"]],
["calm","Calm and breathe","😮‍💨","calm",["breath","child","legsup","scan"]],
["gentle","Gentle full body","🌤️","flow",["shrug","neck","catcow","knees","twist","hams","butter","breath"]],
["hamcalf","Hamstrings and calves","🦵","legs",["ham","hams","calf","sol","chair"]],
["opener","Chest and shoulders opener","🙆","upper",["chest","cross","tri","upback","thread"]],
["typist","Wrist and forearm relief","⌨️","upper",["wrist","tri","cross","neck","chin"]],
["reset","Sunday reset","🌤️","flow",["child","catcow","wgs","fig4","twist","legsup","breath"]],
["sport","Sports mobility","⚡","hips",["swing","wgs","n90","hipflex","wide","calf"]],
["stress","Stress release","🍃","calm",["neck","shrug","child","happy","breath"]]];
var SRM={};SR.forEach(function(r){SRM[r[0]]=r});
var FOC={all:"All",quick:"Quick",cool:"Cool-down",flow:"Flows",hips:"Hips",back:"Back",upper:"Shoulders and neck",legs:"Legs",balance:"Balance",calm:"Calm"};
/* ---------- LIMITS ---------- */
function lim(){try{return effectiveGymRestrictions(trainingEquipment())}catch(e){return[]}}
function gearOk(a){try{var g=trainingEquipment().gear||[];if(a[3]==="g")return["cardio","machines","cable","pulldown","legPress","legExtension","legCurl","chestFly","smith"].some(function(k){return g.indexOf(k)>=0});if(a[3]==="p")return g.indexOf("pool")>=0;if(a[0]==="kbswing")return g.indexOf("kettlebell")>=0}catch(e){}return true}
function okCardio(a){if(!gearOk(a))return false;var l=lim(),i=a[4];if(l.indexOf("impact")>=0||l.indexOf("knee")>=0||l.indexOf("ankle")>=0||l.indexOf("hip")>=0||l.indexOf("back")>=0)if(i>=2)return false;if(l.indexOf("hold")>=0&&i>0)return false;if(l.indexOf("steps")>=0&&/stairs|stepups|stairm/.test(a[0]))return false;if(l.indexOf("shoulder")>=0&&/shadow|bag|mart|climb|kayak|swim|sup|xcski/.test(a[0]))return false;return true}
function moveOk(m){var l=lim(),f=m[3]||"";if(l.indexOf("floor")>=0&&f.indexOf("F")>=0)return false;if((l.indexOf("overhead")>=0||l.indexOf("shoulder")>=0)&&f.indexOf("O")>=0)return false;if(l.indexOf("knee")>=0&&f.indexOf("K")>=0)return false;if(l.indexOf("back")>=0&&f.indexOf("B")>=0)return false;if((l.indexOf("wrist")>=0)&&f.indexOf("R")>=0)return false;return true}
function movesOf(r){var o=[];r[4].forEach(function(id){var m=SM[id];if(m&&moveOk(m))o.push(id)});return /^(wu|cs)_/.test(r[0])&&shortDay()?o.slice(0,3):o}
/* 7.28.0 a session under 40 minutes gets the first three moves of its warm-up and stretch */
function shortDay(){try{var l=fuller539.limit();return l>=10&&l<40}catch(e){return false}}
/* 7.27.0 the length people plan around: the moves plus the time to get into position and change sides */
function routineMin(r){var s=0,mv=movesOf(r);mv.forEach(function(id,i){s+=SM[id][1]+gapAt(mv,i)+(SM[id][3].indexOf("X")>=0?sideGap(SM[id][3]):0)});return Math.max(1,Math.round(s/60))}
function sideGap(f){return f.indexOf("F")>=0?8:5}
function routineOk(r){return movesOf(r).length>=3}
/* ---------- STATS ---------- */
function actLog(){try{return activityData5324().log||[]}catch(e){return[]}}
function weekStats(ws){var we=addDays518(ws,6),end=we<TD()?we:TD(),c=0,i,cn=0;actLog().forEach(function(l){if(l.date>=ws&&l.date<=we){c+=+l.minutes||0;cn++}});
 var sd={},sm=0;(T().stretch||[]).forEach(function(s){if(s.d>=ws&&s.d<=we){sd[s.d]=1;sm+=s.m||0}});
 var st=0;try{st=trainedDays518(ws,end)}catch(e){}
 return{strength:st,cardio:c,cardioN:cn,stretchDays:Object.keys(sd).length,stretchMin:sm}}
/* ---------- PLAN ---------- */
function level(){var t=T();if(t.level)return t.level;return(+S.profile.activity>=1.55)?"some":"beginner"}
function weeksIn(){var t=T(),s=t.start||TD();return Math.max(0,Math.floor(dayDiff518(wkStart(TD()),wkStart(s))/7))}
function targets(){
 var t=T(),gl=goalList().map(G),g1=gl[0],g2=gl[1]||null,WT=[[1],[.6,.4],[.5,.3,.2]][gl.length-1];
 function bl(i){var v=0;gl.forEach(function(g,k){v+=g[i]*WT[k]});return v}
 var mix=t.mix||"balanced",b=BIAS[cfirst()]||[0,1,0];
 var s=bl(4),c=bl(5),m=bl(6),mm=bl(7);
 if(mix==="classic"){return{off:true}}
 if(mix==="strength"){s+=1;c*=.75}else if(mix==="cardio"){s-=1;c*=1.3}else if(mix==="mobility"){m=Math.max(m,6);c*=.9}else if(mix==="coach"){s+=b[0];c*=b[1];m+=b[2]}
 else{s+=b[0]*.5;c*=1+(b[1]-1)*.5;m+=b[2]*.5}
 s=Math.round(Math.max(2,Math.min(5,s)));
 /* 5.94.0 muscle and strength goals lift on every day the person chose (unless they asked for more cardio) */
 if(/^(muscle|strong)$/.test(g1[0])&&mix!=="cardio"&&mix!=="mobility"){var dc=+(S.profile&&S.profile.days)||0;if(dc>s)s=Math.min(5,dc);if(dc===6&&level()!=="beginner")s=6}
 var rn=runNeed();if(rn)s=Math.min(s,Math.max(2,(+S.profile.days||0)-rn));
 m=Math.round(Math.max(2,Math.min(7,m)));
 var lv=level(),start=lv==="exp"?1:lv==="some"?.8:.6,wk=weeksIn(),stepUp=.1;
 /* 7.42.0 a health answer (heart, joints, new baby, blood sugar...) starts the cardio build gentler and slower */
 try{var hh=S.health680;if(hh&&hh.yes&&hh.yes.length){start=Math.min(start,.6);stepUp=.08}}catch(e){}
 var r=Math.min(1,start+stepUp*wk);
 var deload=wk>=3&&(wk+1)%4===0,ease=t.ease===wkStart(TD());
 var f=r*(deload?.75:1)*(ease?.8:1);
 var cm=Math.max(40,Math.min(300,Math.round(c*f/5)*5+(t.bump||0)));
 var sm=Math.max(5,Math.min(15,Math.round(mm*(deload?.8:1))));
 return{strength:s,cardio:cm,cardioFull:Math.round(c/5)*5,stretchDays:m,stretchMin:sm,ramp:r,week:wk+1,deload:deload,ease:ease,lv:lv,goal:g1,second:g2,goals:gl}}
function activeLikes(){var t=T(),l=(t.likes||[]).filter(function(i){return CMAP[i]&&okCardio(CMAP[i])});if(!l.length)l=(CDEF[cfirst()]||["walk","bike"]).filter(function(i){return okCardio(CMAP[i])});if(!l.length)l=["walk"];return l}
function coolFor(base){return base==="lower"||base==="posterior"?"cool_lower":base==="upper"||base==="push"||base==="pull"?"cool_upper":"cool_full"}
function restFlow(){var k=cfirst(),g=mainGoal(),t=G(g)[9];if(k==="Kenji"||k==="Leah")return"yoga_beg";if(!routineOk(SRM[t]))t="gentle";return t}
/* 7.42.0 "Run a distance": real run days that build toward the race. The longest run grows from what you can run now to the
   race distance (at most 15% a week, an easier week every 4th, a short race week), with one or two easy runs beside it. */
function runGoal(){try{var g=goal518();if(g&&g.dir==="run"&&+g.target>0)return g;var o=(S.otherTargets||[]).filter(function(x){return x&&x.dir==="run"&&+x.target>0})[0];return o||null}catch(e){return null}}
/* 7.48.0 A run goal always has run days: one a week, two for people who train four days or more, and never fewer than two
   lifting days. Before, "Build muscle" or "Get stronger" with a 10K second took every day for lifting, so there were no
   runs at all, and nothing said so (mixNote does now). Two days a week is room for lifting only: those sessions end with a
   short run. "More strength" keeps one run. Weeks people plan themselves and "Keep my current plan" never change. */
var runOld=false;
function runNeed(){if(runOld)return 0;try{var g=runGoal(),d=+(S.profile&&S.profile.days)||0;if(!g||!CMAP.jog||!okCardio(CMAP.jog)||(window.traindays735&&traindays735.own()))return 0;var m=T().mix||"balanced";return m==="classic"||d<3?0:d>=4&&m!=="strength"?2:1}catch(e){return 0}}
/* run days a week now, and as they were before 7.48.0 */
function runDays(old){runOld=!!old;try{return weekPlan().plan.filter(function(d){return d.runKm}).length}catch(e){return 0}finally{runOld=false}}
function runLong(g,wk){var weeks=Math.max(4,+g.weeks||12),T0=+g.target,now=+g.now>0?+g.now:(level()==="exp"?3:level()==="some"?2:1.5),prev=Math.min(now,T0),w,L=prev;
 for(w=0;w<=wk;w++){var ideal=now+(T0-now)*Math.min(1,(w+1)/Math.max(1,weeks-2));L=Math.min(ideal,prev*1.15+.4,T0);var back=w%4===3&&w<weeks-1;prev=Math.max(prev,L);if(back)L=prev*.8}
 if(wk>=weeks-1)L=Math.max(now,T0*.5);return Math.max(1,Math.round(Math.min(L,T0)*2)/2)}
function runWeek(cardioDays,tg){try{var g=runGoal();if(!g||!cardioDays.length||!CMAP.jog||!okCardio(CMAP.jog))return null;
 var s=g.startDate||(T().start)||TD(),wk=Math.max(0,Math.floor(dayDiff518(TD(),s)/7)),weeks=Math.max(4,+g.weeks||12),L=runLong(g,wk),lv=level(),pace=lv==="exp"?6:lv==="some"?6.75:7.5,n=Math.min(3,cardioDays.length),out={},days=cardioDays.slice().sort(function(a,b){return a-b}),walky=lv==="beginner"||(+g.now>0&&+g.now<2),
 race=wk>=weeks-1&&wk<weeks;
 days.slice(-n).forEach(function(i,k,a){var last=k===a.length-1,km=last?L:Math.max(1,Math.round(L*(k===0&&n===3?.5:.65)*2)/2);if(race&&!last)km=Math.max(1,Math.round(L*.5*2)/2);
  out[i]={km:km,min:Math.max(10,Math.round(km*pace/5)*5),kind:last?(race?"Race week run":walky?"Long run/walk":"Long run"):(walky?"Easy run/walk":"Easy run")}});
 return out}catch(e){return null}}
function weekPlan(){
 var tg=targets(),base=window.__schedule537(),i,out=[];
 if(tg.off){for(i=0;i<7;i++){var b0=base[i];out.push({i:i,main:b0==="rest"?"R":b0==="mobility"?"M":"S",title:b0==="rest"?"Rest":b0==="mobility"?"Mobility day":(typeof names!=="undefined"&&names[b0]||b0),min:0,cool:null,base:b0})}return{plan:out,tg:tg}}
 var cur=adjustBase(base,tg.strength),free=[],lifts=[];
 for(i=0;i<7;i++){if(cur[i]==="rest"||cur[i]==="mobility")free.push(i);else lifts.push(i)}
 var restIdx=-1;for(i=6;i>=0;i--)if(base[i]==="rest"){restIdx=i;break}
 if(restIdx<0&&free.length)restIdx=free[free.length-1];
 var cand=free.filter(function(x){return x!==restIdx});
 /* 7.35.0 someone who picked their days gets cardio on those days too, never on a day off */
 var pk735=window.traindays735?traindays735.others(lifts):null;if(pk735)cand=pk735.filter(function(x){return free.indexOf(x)>=0});
 if(pk735&&cand.indexOf(restIdx)>=0){restIdx=-1;free.forEach(function(x){if(cand.indexOf(x)<0)restIdx=x})}
 /* 6.8.1 workout days (strength + cardio) match the days the person chose; cardio that doesn't fit becomes finishers */
 var nW=Math.max(1,runNeed(),Math.min(5,Math.round(tg.cardio/30))),len=Math.max(10,Math.min(60,Math.round(tg.cardio/nW/5)*5));
 var dChose=+(S.profile&&S.profile.days)||0,nC=dChose?Math.max(0,Math.min(nW,dChose-lifts.length)):nW;
 var likes=activeLikes(),cardioDays=[],fin=[];
 var full=Math.min(nC,cand.length);
 for(i=0;i<full;i++)cardioDays.push(cand[Math.round(i*(cand.length-1)/Math.max(1,full-1))]);
 cardioDays=cardioDays.filter(function(x,k,a){return a.indexOf(x)===k});
 while(cardioDays.length<full){for(var q=0;q<cand.length&&cardioDays.length<full;q++)if(cardioDays.indexOf(cand[q])<0)cardioDays.push(cand[q])}
 var extra=Math.min(lifts.length,nW-cardioDays.length);
 for(i=lifts.length-1;i>=0&&fin.length<extra;i-=2)fin.push(lifts[i]);
 for(i=lifts.length-1;i>=0&&fin.length<extra;i--)if(fin.indexOf(lifts[i])<0)fin.push(lifts[i]);
 var runMap=runWeek(cardioDays,tg),runFin=!runOld&&!runMap&&!!runGoal()&&!!CMAP.jog&&okCardio(CMAP.jog),finMin=15,sessions=0,intervalDone=false;
 var hasInt=tg.lv!=="beginner"&&/fat|run/.test(tg.goal[8])&&nC>=3;
 for(i=0;i<7;i++){var m=cur[i],d={i:i,base:m,main:"R",title:"Rest",min:0,cool:null,fin:0};
  if(lifts.indexOf(i)>=0){d.main="S";d.title=(typeof names!=="undefined"&&names[m])||"Strength";d.min=(typeof sessionMinutes516==="function"?sessionMinutes516():45)||45}
  else if(cardioDays.indexOf(i)>=0){var id=likes[sessions%likes.length],eff="Steady";
    if(hasInt&&cardioDays.indexOf(i)===cardioDays[cardioDays.length-1]&&okCardio(CMAP[id])&&CMAP[id][4]<2)eff="Intervals";
    d.main="C";d.act=id;d.eff=eff;d.min=len;d.title=CMAP[id][1]+" · "+eff;sessions++;
    var rr=runMap&&runMap[i];if(rr){d.act="jog";d.eff=rr.kind;d.min=rr.min;d.runKm=rr.km;d.title=rr.kind+" · "+rr.km+" km"}}
  else if(i===restIdx){d.main="R";d.title="Rest day";d.restFlow=true}
  else{d.main="M";d.title="Stretch and mobility";d.min=Math.max(10,tg.stretchMin+4);d.flow=restFlow()}
  if(fin.indexOf(i)>=0&&d.main==="S"){d.fin=finMin;d.finAct=runFin?"jog":likes[(sessions++)%likes.length]}
  out.push(d)}
 /* 7.41.1 "Train today instead" > Cardio and mobility: that day becomes a real cardio day with a Start button */
 try{var rs=typeof S!=="undefined"&&S.restSwap620||{},td=new Date(today()+"T12:00:00"),mon=new Date(td);mon.setDate(td.getDate()-((td.getDay()+6)%7));
  Object.keys(rs).forEach(function(k){var s0=rs[k];if(!s0||s0.type!=="mobility")return;var dt=new Date(k+"T12:00:00"),n=Math.round((dt-mon)/864e5);if(n<0||n>6)return;
   var d0=out[n];if(!d0||d0.main==="S"||d0.main==="C")return;var id0=likes[0]||"walk";
   d0.main="C";d0.act=id0;d0.eff="Steady";d0.min=len;d0.title=CMAP[id0][1]+" \u00b7 Steady";d0.restFlow=false;d0.cool=null})}catch(e0){}
 var sc=0;out.forEach(function(d){if(d.main==="M"||d.restFlow){d.st=d.restFlow?{id:restFlow(),min:tg.stretchMin}:{id:d.flow,min:d.min};sc++}});
 out.forEach(function(d){if(sc<tg.stretchDays&&(d.main==="S"||d.main==="C")){d.cool={id:d.main==="S"?coolFor(d.base):"cool_run",min:5};sc++}});
 return{plan:out,tg:tg,chose:dChose}}
/* 5.94.0 every muscle at least twice a week: the lift days that remain get a split made for that many days,
   spread across the week, instead of dropping the last day of a longer split */
var SPLIT594={1:["full"],2:["full","full"],3:["full","full","full"],4:["lower","upper","posterior","upper"],5:["lower","push","pull","posterior","upper"],6:["push","pull","lower","push","pull","posterior"]};
/* 7.42.0 Sport goal, in season: heavy leg days never fall on a game day or the day before it */
function sportFix(a){try{var sp=S.sport742;if(!sp||sp.season!=="in"||!Array.isArray(sp.days)||!sp.days.length)return a;var gd=sp.days,LEG=/^(lower|posterior|full)$/,UP=/^(upper|push|pull)$/,bad=function(i){return gd.indexOf(i)>=0||gd.indexOf((i+1)%7)>=0},i,j;
 for(i=0;i<7;i++){if(!LEG.test(a[i])||!bad(i))continue;var sw=-1;for(j=0;j<7;j++)if(UP.test(a[j])&&!bad(j)&&LEG.test(a[i])){sw=j;break}
  if(sw>=0){var t=a[i];a[i]=a[sw];a[sw]=t}else{var k;for(k=0;k<7;k++)if((a[k]==="rest"||a[k]==="mobility")&&!bad(k)&&gd.indexOf(k)<0){a[k]=a[i];a[i]="mobility";break}if(LEG.test(a[i]))a[i]="upper"}}}catch(e){}return a}
function adjustBase(base,nS){return sportFix(adjustBase0(base,nS))}
function adjustBase0(base,nS){var a=base.slice(),lifts=[],i;for(i=0;i<7;i++)if(a[i]!=="rest"&&a[i]!=="mobility")lifts.push(i);
 if(!lifts.length)return a;
 var keep=Math.max(1,Math.min(lifts.length,nS)),n=lifts.length,pick=[];
 var td735=window.traindays735?traindays735.arrange(lifts,keep):null;if(td735){lifts.forEach(function(x){a[x]=td735[x]||"mobility"});return a}
 for(i=0;i<keep;i++)pick.push(lifts[keep===1?0:Math.round(i*(n-1)/(keep-1))]);
 lifts.forEach(function(x){if(pick.indexOf(x)<0)a[x]="mobility"});
 var sp=SPLIT594[keep];if(sp)pick.forEach(function(x,k){a[x]=sp[k]});
 return a}
/* wrap schedule(): fewer lift days when the goal needs more cardio or stretch */
var _sch=schedule;window.__schedule537=function(){return _sch.apply(this,arguments)};
var _inSch=false;
schedule=function(){var a=_sch.apply(this,arguments);if(_inSch)return a;try{_inSch=true;var tg=targets();_inSch=false;if(tg.off)return a;return adjustBase(a,tg.strength)}catch(e){_inSch=false;return a}};
/* ---------- SUGGESTIONS (always need an Apply tap) ---------- */
function suggestion(){
 var t=T(),tg=targets();if(tg.off)return null;var ws=wkStart(TD()),lw=addDays518(ws,-7),dis=t.dis||{};
 if(weeksIn()<1&&dayDiff518(TD(),t.start||TD())<7)return null;
 var ls=weekStats(lw),prev=null;
 var sess=Math.max(1,tg.strength);
 if(ls.strength<sess/2&&ls.cardio<tg.cardio*.5&&!dis["ease:"+ws])return{k:"ease",key:"ease:"+ws,text:"Last week was light. Ease this week about 20% shorter, then build again.",apply:"ease"};
 var st=null;try{st=goalStatus518()}catch(e){}
 var look=(t.look||[]).filter(function(x){return dayDiff518(TD(),x.d)<=21&&x.t!=="same"}).length;
 if(st&&st.kind==="weight"&&st.behind&&!look&&!dis["bump:"+ws]){
  if(st.g.dir==="cut"&&(t.bump||0)<45)return{k:"bump",key:"bump:"+ws,text:"Your weight is a little behind the pace for your goal. Add 15 minutes of easy cardio a week?",apply:"bump",d:15};
  if(st.g.dir==="bulk"&&(t.bump||0)>-30)return{k:"bump",key:"bump:"+ws,text:"You are not gaining fast enough. Trim 15 minutes of cardio a week and eat a little more?",apply:"bump",d:-15}}
 return null}
function applySug(key){var s=suggestion();if(!s||s.key!==key)return;var t=T();if(s.apply==="ease")t.ease=wkStart(TD());else t.bump=Math.max(-30,Math.min(45,(t.bump||0)+s.d));(t.applied=t.applied||[]).push({d:TD(),k:s.k});(t.dis=t.dis||{})[s.key]=1;sv();closeSheet517();render()}
function dismissSug(key){var t=T();(t.dis=t.dis||{})[key]=1;sv();render()}
/* ---------- CSS ---------- */
var CSS='.c537{margin:12px 0}.c537 h3{margin:0 0 8px}.c537 .r{display:flex;align-items:center;gap:10px}.c537 .sb{justify-content:space-between}.c537 small{color:var(--k-9db3a8,#9db3a8)}'+
'.tg537{display:inline-block;font-size:10.5px;font-weight:800;border-radius:6px;padding:2px 6px;margin-right:5px;letter-spacing:.3px}.tg537.S{background:var(--k-a4f52b,#a4f52b);color:var(--k-11200a,#11200a)}.tg537.C{background:var(--k-f5a742,#f5a742);color:var(--k-2a1700,#2a1700)}.tg537.M,.tg537.R{background:var(--k-6cc7f0,#6cc7f0);color:var(--k-032033,#032033)}'+
'.d537{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--k-2c3d36,#2c3d36)}.d537:last-child{border:0}.d537.now{background:var(--k-1d2c25,#1d2c25);margin:0 -8px;padding:9px 8px;border-radius:10px}.d537 .n{width:34px;font-weight:800;color:var(--k-9db3a8,#9db3a8)}.d537 b{display:block;font-size:14px}'+
'.b537{border-radius:12px;padding:12px;font-weight:800;text-align:center;border:0;background:var(--k-a4f52b,#a4f52b);color:var(--k-11200a,#11200a);cursor:pointer;font-size:15px}.b537.alt{background:var(--k-243630,#243630);color:var(--k-eaf3ea,#eaf3ea);font-weight:600}.row537{display:flex;gap:8px;margin-top:10px}.row537>*{flex:1}'+
'.p537{display:inline-block;border-radius:99px;padding:7px 12px;background:var(--k-243630,#243630);font-size:13px;margin:3px 3px 3px 0;border:1px solid var(--k-33493f,#33493f);color:var(--k-eaf3ea,#eaf3ea);cursor:pointer}.p537.on{background:var(--k-a4f52b,#a4f52b);color:var(--k-11200a,#11200a);font-weight:700;border-color:var(--k-a4f52b,#a4f52b)}'+
'.g537{display:grid;grid-template-columns:1fr 1fr;gap:8px}.t537{background:var(--k-243630,#243630);border-radius:14px;padding:10px;border:0;color:var(--k-eaf3ea,#eaf3ea);text-align:left;font-size:14px;cursor:pointer}.t537 small{display:block;margin-top:2px;font-size:12px}'+
'.bar537{height:9px;border-radius:9px;background:var(--k-26362f,#26362f);overflow:hidden;margin:4px 0 8px}.bar537 i{display:block;height:100%}'+
'.st726 .top726{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:4px 0}.st726 #ss537{font-size:20px;font-weight:700;color:var(--k-6cc7f0,#6cc7f0)}.st726 #sl537{font-size:52px;line-height:1.1;font-variant-numeric:tabular-nums}.st726.rdy726 #ss537,.st726.rdy726 #sl537{color:var(--k-a5ef91,#a5ef91)}.st726.rdy726 #sp537{background:var(--k-a5ef91,#a5ef91)!important}.st726 #sg726{margin:4px 0 10px}.st726 .nx726{margin:8px 0 0;font-weight:700;color:var(--k-c5d6c9,#c5d6c9)}.st726 .nx726.soon{color:var(--k-a5ef91,#a5ef91);font-size:20px}.st726 [hidden]{display:none!important}'+
'.clk537{text-align:center;font-size:54px;font-weight:800;margin:6px 0}.ph537{text-align:center;font-size:34px;font-weight:800}.warn537{border:1px dashed var(--k-f5a742,#f5a742);border-radius:14px;padding:10px;margin-top:10px;font-size:13px;color:var(--k-f7c98f,#f7c98f)}.sug537{border:1px solid var(--k-a4f52b,#a4f52b);border-radius:14px;padding:12px;margin:10px 0}';
function css(){if(!document.getElementById("c537css")){var s=document.createElement("style");s.id="c537css";s.textContent=CSS;document.head.appendChild(s)}}
/* ---------- UI HELPERS ---------- */
function tag(k){return'<span class="tg537 '+k+'">'+(k==="S"?"STRENGTH":k==="C"?"CARDIO":"STRETCH")+'</span>'}
function ring(a,b,c){function arc(r,f,col){var C=2*Math.PI*r;f=Math.max(0,Math.min(1,f));return'<circle cx="55" cy="55" r="'+r+'" fill="none" stroke="var(--k-26362f,#26362f)" stroke-width="9"/><circle cx="55" cy="55" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+(f*C).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 55 55)"/>'}
 return'<svg width="104" height="104" viewBox="0 0 110 110" role="img" aria-label="Weekly balance">'+arc(46,a,"var(--k-a4f52b,#a4f52b)")+arc(34,b,"var(--k-f5a742,#f5a742)")+arc(22,c,"var(--k-6cc7f0,#6cc7f0)")+'</svg>'}
function toast(msg){try{if(typeof voiceNotice59==="function"){voiceNotice59(msg);return}}catch(e){}}
function buzz(){try{navigator.vibrate&&navigator.vibrate(150)}catch(e){}}
function hrs(){return typeof now58==='function'?Math.floor(now58()/60):new Date().getHours()}
function bedHr5925(){try{return Math.max(17,Math.floor(v5925(hm5925(rhythm().bed))/60)-3)}catch(e){return 19}}
/* ---------- HOME / WORKOUT CARDS ---------- */
function balanceBlock(){
 var ws=wkStart(TD()),st=weekStats(ws),wp=weekPlan(),tg=wp.tg;
 if(tg.off)return"";
 var ls=tg.strength;try{ls=Math.min(ls,Math.max(1,redesign596.week().plan))}catch(e){} /* 7.55.1 a first, part week asks for the lifts that are left in it */
 var fs=Math.min(1,st.strength/Math.max(1,ls)),fc=Math.min(1,st.cardio/tg.cardio),fm=Math.min(1,st.stretchDays/tg.stretchDays);
 var low=[["Strength",fs],["Cardio",fc],["Stretch",fm]].sort(function(a,b){return a[1]-b[1]})[0],all=fs>=1&&fc>=1&&fm>=1;
 var line=all?say("done","This week is balanced. Strength, cardio and stretch are all on target."):low[0]==="Cardio"?say("push",(tg.cardio-st.cardio)+" more minutes of cardio will balance the week. A walk works."):low[0]==="Stretch"?say("push","a short stretch tonight keeps your stretch days on track."):say("push","your next lift keeps strength on track this week.");
 return{html:'<div class="r"><div>'+ring(fs,fc,fm)+'</div><div style="flex:1"><b>Weekly balance</b><br><small>'+tag("S")+st.strength+' of '+ls+' lifts</small><br><small>'+tag("C")+st.cardio+' of '+tg.cardio+' min</small><br><small>'+tag("M")+st.stretchDays+' of '+tg.stretchDays+' days</small></div></div><p><small>'+E(line)+'</small></p>',tg:tg,st:st}}
function quickRow(){
 var h=hrs(),bh=bedHr5925(),st=h>=5&&h<11?["am","Morning wake-up"]:h>=bh||h<5?["bed","Bedtime wind-down"]:["cool_full",routineMin(SRM.cool_full)+" min stretch"];
 return'<div class="row537"><button class="b537 alt" onclick="c537.quick(\'walk\',20)">🚶 Walk 20 min</button><button class="b537" onclick="c537.cardio()">🏃 Cardio</button></div><div class="row537"><button class="b537 alt" onclick="c537.stretch(\''+st[0]+'\')">🧘 '+E(st[1])+'</button><button class="b537 alt" onclick="c537.library()">Stretch library</button></div>'}
function sugBlock(){var s=suggestion();if(!s)return"";return'<div class="sug537"><b>'+E(cfirst())+' suggests</b><br><small>'+E(s.text)+'</small><div class="row537"><button class="b537 alt" onclick="c537.dismiss(\''+s.key+'\')">Not now</button><button class="b537" onclick="c537.apply(\''+s.key+'\')">Apply</button></div></div>'}
function nudgeLine(){var n=T().nudge||{},h=hrs(),t=TD(),did=(T().stretch||[]).some(function(x){return x.d===t}),lifted=0;try{lifted=trainedDays518(t,t)}catch(e){}if(did)return"";
 if(n.post&&lifted)return say("push","a short cool-down after today's lift helps you recover.");if(n.am&&h>=5&&h<11)return say("push","a "+routineMin(SRM.am)+" minute morning wake-up is an easy way to start the day.");if(n.bed&&(h>=bedHr5925()||h<5))return say("push","a bedtime wind-down helps you sleep.");return""}
function homeSection(){var b=balanceBlock();if(!b)return"";var nl=nudgeLine();return'<section class="c537 c537inj"><h3>Cardio, stretch and strength</h3>'+b.html+(nl?'<p><small>'+E(nl)+'</small></p>':"")+quickRow()+sugBlock()+'</section>'}
function todayItem(wp){var d=wp.plan[dow(TD())];if(!d)return"";var h="";
 if(d.main==="C")h='<div class="row537"><button class="b537" onclick="c537.start(\''+d.act+'\','+d.min+',\''+(d.eff==="Intervals"?"int":"std")+'\')">Start '+E(CMAP[d.act][1])+' · '+d.min+' min</button></div>';
 if(d.st)h+='<div class="row537"><button class="b537 alt" onclick="c537.stretch(\''+d.st.id+'\')">🧘 '+E(SRM[d.st.id][1])+' · '+routineMin(SRM[d.st.id])+' min</button></div>';
 if(d.main==="S"){h+='<div class="row537"><button class="b537 alt" onclick="c537.stretch(\'warm_lift\')">Warm-up '+routineMin(SRM.warm_lift)+' min</button>'+(d.cool?'<button class="b537 alt" onclick="c537.stretch(\''+d.cool.id+'\')">Cool-down '+routineMin(SRM[d.cool.id])+' min</button>':"")+'</div>';if(d.fin)h+='<small>Finisher: '+d.fin+' min '+E(CMAP[d.finAct][1])+'</small>'}
 return h}
/* 6.8.1 say how the days chosen were split, and why */
function mixNote(){var wp=weekPlan(),tg=wp.tg;if(tg.off||!wp.chose)return null;
 var ns=0,nc=0,nf=0,nr=0,jf=false;wp.plan.forEach(function(d){if(d.main==="S"){ns++;if(d.fin){nf++;if(d.finAct==="jog")jf=true}}else if(d.runKm)nr++;else if(d.main==="C")nc++});
 var W=[ns+" strength"];if(nr)W.push(nr+(nr===1?" run":" runs"));if(nc)W.push(nc+" cardio");
 var t="You chose "+wp.chose+" days: "+(W.length>1?W.slice(0,-1).join(", ")+" and "+W[W.length-1]:W[0])+".";
 if(nr)t+=" Your run goal needs its own days."+(/^(muscle|strong|recomp)$/.test(mainGoal())?" That leaves less time to lift, so you\u2019ll "+(mainGoal()==="strong"?"get stronger":"build muscle")+" more slowly.":"");
 else if(nc)t+=" Your goal ("+goalNames()+") works best with cardio in the mix.";
 else if(jf)t+=" That\u2019s room for lifting only, so your running is the 15 minutes after it. A third day would give you a longer run.";
 nc+=nr;
 if(nf)t+=" "+(nf===ns?(ns===1?"Your strength day ends":"Each strength day ends"):nf===1?"One strength day ends":"Some strength days end")+" with 15 minutes of "+(jf?"easy running":"cardio")+".";
 t+=" Other days are rest or optional stretching.";
 return{text:t,strength:ns,cardio:nc,chose:wp.chose,canLift:nc>0&&(T().mix||"balanced")!=="strength"}}
function weekSection(){var wp=weekPlan(),tg=wp.tg,ti=dow(TD()),mn=mixNote();
 if(tg.off)return'<section class="c537 c537inj"><h3>Training mix</h3><small>You kept your current plan.</small><div class="row537"><button class="b537 alt" onclick="c537.plan()">My training plan</button></div></section>';
 var rows=wp.plan.map(function(d){var tags=d.main==="R"?(d.st?tag("M"):""):tag(d.main);if(d.main==="S"&&d.fin)tags+=tag("C");if(d.cool)tags+=tag("M");
  var sub=d.main==="S"?(d.min?d.min+" min":"")+(d.fin?" + "+d.fin+" min "+CMAP[d.finAct][1].toLowerCase():""):d.main==="C"?d.min+" min":d.main==="M"?d.min+" min":d.st?routineMin(SRM[d.st.id])+" min gentle":"Full rest";
  return'<div class="d537'+(d.i===ti?" now":"")+'"><span class="n">'+DN[d.i]+'</span><div><b>'+E(d.title)+'</b><small>'+tags+E(sub)+'</small></div></div>'}).join("");
 return'<section class="c537 c537inj"><div class="r sb"><h3>This week · '+E(goalNames())+'</h3><small>Week '+tg.week+(tg.deload?" · easy week":tg.ease?" · eased":"")+'</small></div>'+(mn?'<small class="mix681">'+E(mn.text)+'</small>':'')+rows+todayItem(wp)+'<div class="row537"><button class="b537 alt" onclick="c537.cardio()">Cardio ideas</button><button class="b537 alt" onclick="c537.library()">Stretch library</button></div><div class="row537"><button class="b537 alt" onclick="c537.plan()">My training plan</button></div>'+sugBlock()+'</section>'}
function inject(){
 css();var app=document.getElementById("app");if(!app)return;
 [].forEach.call(app.querySelectorAll(".c537inj"),function(n){n.remove()});
 if(typeof tab==="undefined")return;
 if(tab==="Home"){var d=app.querySelector(".dash");if(d){var h=document.createElement("div");h.innerHTML=homeSection();if(h.firstChild)d.parentNode.insertBefore(h.firstChild,d.nextSibling)}}
 if(tab==="Workout"){var f=app.querySelector("section"),w=document.createElement("div");w.innerHTML=weekSection();if(f&&w.firstChild)f.parentNode.insertBefore(w.firstChild,f.nextSibling)}}
var _r=render;render=function(){var x=_r.apply(this,arguments);try{inject()}catch(e){}return x};
/* ---------- CARDIO ---------- */
var C0={where:"all"};
function cardioList(){var w=C0.where,likes=T().likes||[];
 var l=CA.filter(function(a){return(w==="all"||a[3]===w||(a[3]==="a"&&(w==="o"||w==="h")))&&okCardio(a)});
 l.sort(function(a,b){return(likes.indexOf(b[0])>=0)-(likes.indexOf(a[0])>=0)});return l}
function openCardio(){
 var l=cardioList(),n=CA.filter(okCardio).length,lm=lim().length;
 sheet517('<div class="c537"><h2>Cardio</h2><small>Pick what you enjoy. It logs by time and effort. '+n+' ideas'+(lm?" fit your My Gym limits":"")+'.</small><div style="margin:10px 0">'+Object.keys(WH).map(function(k){return'<button class="p537'+(C0.where===k?" on":"")+'" onclick="c537.where(\''+k+'\')">'+WH[k]+'</button>'}).join("")+'</div><div class="g537">'+l.map(function(a){return'<button class="t537" onclick="c537.start(\''+a[0]+'\')">'+a[2]+' <b>'+E(a[1])+'</b><small>'+(a[4]===0?"Low impact":a[4]===1?"Some impact":"High impact")+'</small></button>'}).join("")+'</div><div class="row537"><button class="b537 alt" onclick="c537.manual()">Log cardio I already did</button></div></div>')}
var run=null;
function fmt(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function elapsed(){return run?run.acc+(run.run?(Date.now()-run.t0)/1000:0):0}
var PRE={std:[["Standard 30 s hard, 60 s easy",30,60,8],["Beginner 20 s hard, 60 s easy",20,60,8],["Longer 2 min hard, 1 min easy",120,60,6]]};
function startSession(id,min,mode){var a=CMAP[id];if(!a)return;
 run={id:id,min:min||(T().lastMin&&T().lastMin[id])||20,mode:mode==="int"?"int":"std",eff:mode==="int"?"hard":"moderate",pre:0,acc:0,run:false,t0:0};drawSession()}
function drawSession(){var a=CMAP[run.id],int=run.mode==="int",p=PRE.std[run.pre];
 sheet517('<div class="c537"><h2>'+a[2]+' '+E(a[1])+'</h2><small>'+E(a[5])+'</small>'+
 '<div style="margin:12px 0"><button class="p537'+(!int?" on":"")+'" onclick="c537.mode(\'std\')">Steady</button><button class="p537'+(int?" on":"")+'" onclick="c537.mode(\'int\')">Intervals</button></div>'+
 '<label>Target minutes</label><div class="r"><button class="b537 alt" onclick="c537.minus()">−</button><b id="m537" style="font-size:24px;flex:1;text-align:center">'+run.min+'</b><button class="b537 alt" onclick="c537.plus()">+</button></div>'+
 (int?'<div style="margin-top:8px">'+PRE.std.map(function(x,i){return'<button class="p537'+(run.pre===i?" on":"")+'" onclick="c537.pre('+i+')">'+E(x[0])+'</button>'}).join("")+'</div>':"")+
 '<div style="margin-top:8px"><small>How hard does it feel? Talk test, no gear needed.</small><br>'+[["light","Easy: can sing"],["moderate","Steady: can chat"],["hard","Hard: few words"]].map(function(x){return'<button class="p537'+(run.eff===x[0]?" on":"")+'" onclick="c537.eff(\''+x[0]+'\')">'+x[1]+'</button>'}).join("")+'</div>'+
 '<div class="clk537" id="clk537">'+fmt(elapsed())+'</div><div class="ph537" id="ph537"></div><div class="bar537"><i id="pb537" style="width:0;background:var(--k-f5a742,#f5a742)"></i></div>'+
 '<div class="row537"><button class="b537 alt" id="pause537" onclick="c537.toggle()">'+(run.run?"Pause":elapsed()>0?"Resume":"Start")+'</button><button class="b537" onclick="c537.finish()">Finish and log</button></div><small>The timer works offline. Closing this sheet stops it.</small>'+demoBox(a[1]+" how to")+'</div>');tick()}
var iv=null;
function tick(){clearInterval(iv);iv=setInterval(function(){if(!run||!document.getElementById("clk537")){clearInterval(iv);return}
 var s=elapsed(),c=document.getElementById("clk537");c.textContent=fmt(s);var pb=document.getElementById("pb537");pb.style.width=Math.min(100,s/(run.min*60)*100)+"%";
 var ph=document.getElementById("ph537");
 if(run.mode==="int"&&run.run){var p=PRE.std[run.pre],cyc=p[1]+p[2],pos=s%cyc,hard=pos<p[1],round=Math.floor(s/cyc)+1,left=hard?p[1]-pos:cyc-pos;
  if(round>p[3]){ph.textContent="Cool down";}else{ph.innerHTML='<span style="color:'+(hard?"var(--k-f5a742,#f5a742)":"var(--k-6cc7f0,#6cc7f0)")+'">'+(hard?"HARD":"EASY")+' '+fmt(left)+'</span><br><small>Round '+round+' of '+p[3]+'</small>';var key=round+(hard?"h":"e");if(run.last!==key){if(run.last)buzz();run.last=key}}}
 else if(run.run&&s>=run.min*60&&!run.done){run.done=1;buzz();ph.textContent="Target reached"}},500)}
function logCardio(id,minutes,eff,name){var a=CMAP[id],nm=name||(a&&a[6])||(a&&a[1])||"Cardio";
 var d={name:nm,minutes:Math.max(1,Math.min(720,Math.round(minutes))),effort:eff||"moderate",date:TD()};
 S.activity5324={...activityData5324(),log:[...activityData5324().log,d]};var t=T();t.lastMin=t.lastMin||{};t.lastMin[id]=d.minutes;t.cardioLast=id;sv()}
function finishSession(){if(!run)return;var m=Math.max(1,Math.round(elapsed()/60)),id=run.id,eff=run.eff;if(elapsed()<30&&!confirmShort())return;clearInterval(iv);logCardio(id,m,eff);var a=CMAP[id];run=null;
 sheet517('<div class="c537"><h2>Logged ✓</h2><p>'+a[2]+' '+E(a[1])+' · '+m+' min</p><p><small>'+E(say("done","That counts toward your weekly cardio."))+'</small></p><div class="row537"><button class="b537" onclick="c537.stretch(\'cool_full\')">Cool-down stretch 5 min</button><button class="b537 alt" onclick="closeSheet517();render()">Done</button></div></div>');render()}
function confirmShort(){return true}
function manualLog(){sheet517('<div class="c537"><h2>Log cardio</h2><label>Activity<select id="ma537">'+CA.map(function(a){return'<option value="'+a[0]+'">'+E(a[1])+'</option>'}).join("")+'</select></label><label>Minutes<input id="mm537" type="number" min="1" max="720" value="30"></label><label>Effort<select id="me537"><option value="light">Easy</option><option value="moderate" selected>Steady</option><option value="hard">Hard</option></select></label><div class="row537"><button class="b537" onclick="c537.saveManual()">Save</button></div></div>')}
/* ---------- DEMO LINKS (open only on tap, search link, no data until then) ---------- */
var YOGA={catcow:1,child:1,thread:1,cobra:1,dog:1,wgs:1,happy:1,legsup:1,bird:1,n90:1};
var PH={neck:"Side_Neck_Stretch",shrug:"Shoulder_Circles",cross:"Shoulder_Stretch",tri:"Triceps_Stretch",upback:"Upper_Back_Stretch",catcow:"Cat_Stretch",child:"Childs_Pose",knees:"Hug_Knees_To_Chest",hipflex:"Kneeling_Hip_Flexor",fig4:"Ankle_On_The_Knee",ham:"Seated_Floor_Hamstring_Stretch",hams:"Standing_Hamstring_and_Calf_Stretch",quad:"Quad_Stretch",calf:"Calf_Stretch_Hands_Against_Wall",sol:"Standing_Soleus_And_Achilles_Stretch",side:"Standing_Lateral_Stretch",fold:"Standing_Toe_Touches",arm:"Arm_Circles",swing:"Front_Leg_Raises",torso:"Torso_Rotation",hipc:"Standing_Hip_Circles",wgs:"Worlds_Greatest_Stretch",chair:"Chair_Leg_Extended_Stretch",ankle:"Ankle_Circles",foamq:"Quadriceps-SMR",foamb:"Rhomboids-SMR",foamc:"Calves-SMR",foamg:"Piriformis-SMR",tilt:"Pelvic_Tilt_Into_Bridge",bridge:"Pelvic_Tilt_Into_Bridge"};
var PHB="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";
function photoBox(mid,k){var id=PH[mid];if(!id)return"";return'<button class="b537 alt" style="width:100%;margin-top:10px" onclick="c537.photos(\''+mid+'\',\''+k+'\')">📷 See start and end photos (about 70 KB)</button><div id="ph537'+k+'" hidden></div>'}
function showPhotos(mid,k){var el=document.getElementById("ph537"+k),id=PH[mid];if(!el||!id)return;if(!el.hidden){el.hidden=true;return}
 el.innerHTML='<div class="g537" style="margin-top:8px">'+[0,1].map(function(i){return'<figure style="margin:0"><img src="'+PHB+id+'/'+i+'.jpg" alt="'+(i?"End":"Start")+' position" loading="lazy" style="width:100%;border-radius:10px;display:block;background:var(--k-243630,#243630);min-height:60px"><figcaption><small>'+(i?"End":"Start")+'</small></figcaption></figure>'}).join("")+'</div><small>Photos load from the open free-exercise-db project on GitHub. They need internet and are not stored in Rep Your World.</small>';el.hidden=false;if(sr&&sr.run)stPause()}
function demoUrl(q){return"https://www.youtube.com/results?search_query="+encodeURIComponent(q)}
function demoBox(q){return'<div class="row537"><button class="b537 alt" onclick="c537.demo()">▶ Watch a real demo (uses data)</button></div><div id="dm537" class="warn537" hidden>Opens a free video search on YouTube in a new tab. It can use about 5 to 20 MB of mobile data, so Wi-Fi is better. Nothing downloads unless you tap the link.<br><a class="b537" style="display:block;margin-top:8px;text-decoration:none" href="'+demoUrl(q)+'" target="_blank" rel="noopener noreferrer">Open video search</a></div>'}
/* ---------- STRETCH ---------- */
var F0={f:"all"},sr=null;
function openLibrary(){var f=F0.f,l=SR.filter(function(r){return routineOk(r)&&(f==="all"||r[3]===f||(f==="quick"&&r[3]==="quick")||(f==="calm"&&r[3]==="calm"))});
 var q=["am","cool_full","bed","desk"].map(function(id){var r=SRM[id];return'<button class="t537" onclick="c537.preview(\''+id+'\')">'+r[2]+' <b>'+E(r[1])+'</b><small>'+routineMin(r)+' min</small></button>'}).join("");
 var st=0,tt=T().stretch||[],d=TD(),dd={};tt.forEach(function(x){dd[x.d]=1});while(dd[d]){st++;d=addDays518(d,-1)}
 sheet517('<div class="c537"><h2>Stretch and mobility</h2><small>Step by step with a timer. No video needed. '+SR.filter(routineOk).length+' routines'+(lim().length?" that fit your limits":"")+'.'+(st?" Streak: "+st+" day"+(st>1?"s":"")+" 🔥":"")+'</small><h3 style="margin-top:12px">Quick picks</h3><div class="g537">'+q+'</div><h3 style="margin-top:14px">Browse</h3><div>'+Object.keys(FOC).map(function(k){return'<button class="p537'+(f===k?" on":"")+'" onclick="c537.focus(\''+k+'\')">'+FOC[k]+'</button>'}).join("")+'</div>'+l.map(function(r){return'<button class="t537" style="width:100%;margin-top:7px" onclick="c537.preview(\''+r[0]+'\')">'+r[2]+' <b>'+E(r[1])+'</b><small>'+routineMin(r)+' min · '+movesOf(r).length+' moves</small></button>'}).join("")+'</div>')}
function previewRoutine(id){var r=SRM[id];if(!r)return;sheet517('<div class="c537"><h2>'+r[2]+' '+E(r[1])+'</h2><small>'+routineMin(r)+' min · '+movesOf(r).length+' moves</small><div style="margin-top:8px">'+movesOf(r).map(function(m){var x=SM[m];return'<p><b>'+E(x[0])+'</b> <small>'+x[1]+' s'+(x[3].indexOf("X")>=0?" total, both sides":"")+'</small><br><small>'+E(x[2])+'</small>'+(PH[m]?' <a href="#" onclick="c537.photos(\''+m+'\',\''+m+'\');return false" style="font-size:12px">📷 photos</a><span id="ph537'+m+'" hidden></span>':'')+' <a href="'+demoUrl(x[0]+(YOGA[m]?" yoga pose how to":" stretch how to"))+'" target="_blank" rel="noopener noreferrer" style="font-size:12px">▶ demo</a></p>'}).join("")+'</div><small>Photos use about 70 KB per move. Video demos open YouTube and can use 5 to 20 MB. Nothing loads unless you tap. Stop if anything hurts. Stretch gently, never to pain.</small><div class="row537"><button class="b537 alt" onclick="c537.library()">Back</button><button class="b537" onclick="c537.stretch(\''+id+'\')">Start</button></div></div>')}
/* 7.26.0 Time to get into position. Every move starts with a countdown that shows the move you are about to do:
   10 seconds, or 15 when you have to get down, get up or go to a wall. Two-sided moves pause while you change
   sides, and the last 10 seconds of a move count down to the next one. "I'm ready" starts early, "+10 sec" waits. */
function flg(i){return i>=0&&sr.mv[i]?SM[sr.mv[i]][3]:""}
function stGap(i){return gapAt(sr.mv,i)}
function gapAt(mv,i){var a=i>0?SM[mv[i-1]][3]:"",b=SM[mv[i]][3],has=function(x,c){return x.indexOf(c)>=0};
 return has(a,"F")!==has(b,"F")||(has(b,"W")&&!has(a,"W"))||(has(b,"O")&&!has(a,"O"))||/^foam/.test(mv[i])?15:10}
function sided(){return flg(sr.i).indexOf("X")>=0}
function stLen(){var m=SM[sr.mv[sr.i]];return sr.ph==="ready"?stGap(sr.i)+sr.more:sr.ph==="switch"?sideGap(flg(sr.i))+sr.more:sided()?m[1]/2:m[1]}
function stUsed(){return sr.acc+(sr.run?(Date.now()-sr.t0)/1000:0)}
function stPhase(ph){sr.ph=ph;sr.acc=0;sr.t0=Date.now();sr.more=0;sr.tk=0}
function stBeep(f,ms,n){try{timer551._t.beep(f,ms,n)}catch(e){buzz()}}
function stWake(on){try{timer551._t.wake(on)}catch(e){}}
function startStretch(id){var r=SRM[id];if(!r)return;var mv=movesOf(r);if(mv.length<3){openLibrary();return}sr={id:id,mv:mv,i:0,side:0,run:true,tot:0};stPhase("ready");drawStretch();clearInterval(iv);iv=setInterval(stTick,200);stWake(true)}
function stTick(){if(!sr||!document.getElementById("sl537")){clearInterval(iv);stWake(false);return}if(!sr.run)return;
 var left=stLen()-stUsed(),c=Math.ceil(left);
 if(left<=0){stStep();return}
 if(c<=3&&sr.tk!==c){sr.tk=c;stBeep(520,90,1)}
 stPaint()}
function stStep(){
 if(sr.ph==="ready"||sr.ph==="switch"){stPhase("go");stBeep(880,220,1);stPaint();return}
 if(sided()&&!sr.side){sr.side=1;stPhase("switch");stBeep(660,200,2);stPaint();return}
 stBeep(660,200,2);stNext()}
function stPaint(){var q=function(x){return document.getElementById(x)},el=q("sl537");if(!sr||!el)return;
 var len=stLen(),left=Math.max(0,len-stUsed()),go=sr.ph==="go",box=el.closest(".c537"),nx=sr.mv[sr.i+1],tl=left+(go&&sided()&&!sr.side?999:0);
 el.textContent=Math.ceil(left);
 q("sp537").style.width=Math.min(100,100-left/len*100)+"%";
 var t=!sr.run?"Paused":go?(sided()?(sr.side?"Second side":"First side"):"Hold and breathe"):sr.ph==="switch"?"Switch sides":"Get into position";
 if(go&&sr.run&&!sided()&&/pulse|squat|glutebr|gm|band|scap|shrug|catcow|arm|torso|hipc|march|dead|tilt|tai|breath|scan/.test(sr.mv[sr.i]))t="Keep moving";
 if(q("ss537").textContent!==t)q("ss537").textContent=t;
 var n=nx?(go&&tl<=10?"Next: "+SM[nx][0]+" in "+Math.ceil(left):"Next: "+SM[nx][0]):"Last one";if(q("sn537").textContent!==n)q("sn537").textContent=n;
 box.classList.toggle("rdy726",!go);q("sn537").classList.toggle("soon",!!(nx&&go&&tl<=10));q("sg726").hidden=go}
function drawStretch(){var r=SRM[sr.id],m=SM[sr.mv[sr.i]],n=sr.mv.length;
 sheet517('<div class="c537 st726"><small>'+E(r[1])+' · move '+(sr.i+1)+' of '+n+'</small><div class="top726"><span id="ss537" role="status"></span><b id="sl537"></b></div><div class="bar537"><i id="sp537" style="width:0;background:var(--k-6cc7f0,#6cc7f0)"></i></div><div class="row537" id="sg726"><button class="b537 alt" onclick="c537.smore()">+10 sec</button><button class="b537" onclick="c537.sgo()">I\u2019m ready</button></div><h2>'+E(m[0])+'</h2><p>'+E(m[2])+'</p><p class="nx726" id="sn537"></p><div class="row537"><button class="b537 alt" onclick="c537.sprev()">Back</button><button class="b537 alt" onclick="c537.spause()" id="spb537">'+(sr.run?"Pause":"Resume")+'</button><button class="b537 alt" onclick="c537.snext()">'+(sr.i===n-1?"Finish":"Next")+'</button></div><small>Stop if anything hurts.</small>'+photoBox(sr.mv[sr.i],'s')+demoBox(m[0]+(YOGA[sr.mv[sr.i]]?" yoga pose how to":" stretch how to"))+'</div>');stPaint()}
function stNext(){if(!sr)return;sr.tot+=SM[sr.mv[sr.i]][1];sr.i++;if(sr.i>=sr.mv.length){finishStretch();return}sr.side=0;sr.run=true;stPhase("ready");drawStretch()}
function stPrev(){if(!sr||sr.i===0)return;sr.i--;sr.tot=Math.max(0,sr.tot-SM[sr.mv[sr.i]][1]);sr.side=0;sr.run=true;stPhase("ready");drawStretch()}
function stGo(){if(!sr||sr.ph==="go")return;sr.run=true;stStep();stBtn()}
function stMore(){if(!sr||sr.ph==="go")return;sr.more+=10;sr.tk=0;stPaint()}
function stBtn(){var b=document.getElementById("spb537");if(b)b.textContent=sr.run?"Pause":"Resume"}
function stPause(){if(!sr)return;if(sr.run){sr.acc=stUsed();sr.run=false}else{sr.run=true;sr.t0=Date.now()}stWake(sr.run);stBtn();stPaint()}
function finishStretch(){clearInterval(iv);stWake(false);var r=SRM[sr.id],mins=Math.max(1,Math.round(sr.tot/60)),t=T(),wu=/^wu_/.test(sr.id);if(!wu){(t.stretch=t.stretch||[]).push({d:TD(),id:sr.id,m:mins});t.stretch=t.stretch.slice(-400);sv()}sr=null;
 if(wu){sheet517('<div class="c537"><h2>Warm-up done ✓</h2><p>Now do your ramp-up sets, then your lifts.</p><div class="row537"><button class="b537" onclick="closeSheet517();render()">Start lifting</button></div></div>');render();return}
 sheet517('<div class="c537"><h2>Done ✓</h2><p>'+E(r[1])+' · '+mins+' min logged.</p><p><small>'+E(say("done","Stretch days build the base for everything else."))+'</small></p><div class="row537"><button class="b537" onclick="closeSheet517();render()">Done</button></div></div>');render()}
/* ---------- PLAN SHEET ---------- */
function goalNote(){var l=goalList(),h="",sh=[[ "endure","strong"],["endure","muscle"]];
 var bad=sh.some(function(p){return l.indexOf(p[0])>=0&&l.indexOf(p[1])>=0});
 if(l.length>1)h+='<p class="s"><small>'+l.length+' of 3 chosen. Plan share: '+[[100],[60,40],[50,30,20]][l.length-1].map(function(w,k){return G(l[k])[2]+" "+w+"%"}).join(", ")+'.</small></p>';
 if(bad)h+='<p style="background:var(--k-2b2a17,#2b2a17);color:var(--k-f3e7a0,#f3e7a0);border-radius:12px;padding:10px;font-size:16px">Endurance and strength pull in different directions. Your coach leans to your first goal and keeps at least 2 lift days.</p>';
 var d=l[0]==="fat"||l[0]==="recomp"?"losing weight slowly":l[0]==="muscle"?"building muscle with a small calorie surplus":"";
 if(d)h+='<p class="s"><small>Your goals point to <b>'+d+'</b>. Your calories do not change by themselves. </small><button class="p537" onclick="closeSheet517();tab=\'Goals\';render()">Review</button></p>';
 return h}
function openPlan(){var t=T(),tg=targets(),main=mainGoal(),lv=level();
 var tgBox=tg.off?'<small>You kept your current plan.</small>':'<div class="r sb"><span>'+tag("S")+'Strength</span><b>'+tg.strength+' days</b></div><div class="r sb"><span>'+tag("C")+'Cardio</span><b>'+tg.cardio+' min'+(tg.cardio<tg.cardioFull?' → '+tg.cardioFull:'')+'</b></div><div class="bar537"><i style="width:'+Math.min(100,tg.cardio/tg.cardioFull*100)+'%;background:var(--k-f5a742,#f5a742)"></i></div><div class="r sb"><span>'+tag("M")+'Stretch</span><b>'+tg.stretchDays+' days × '+tg.stretchMin+' min</b></div><p><small>'+E(cfirst())+': '+E(FLAV[cfirst()]||"Your coach builds the mix around your goal.")+'</small></p><p><small>Week '+tg.week+'. '+(tg.lv==="beginner"?"Starting at about 60% and building about 10% a week.":tg.lv==="some"?"Starting at about 80% and building.":"Full targets from week 1.")+' Every fourth week is easier.</small></p>';
 var why=[];if(!tg.off){why.push("Goals: "+goalNames());why.push("Experience: "+(lv==="exp"?"experienced":lv==="some"?"some":"new to training"));var l=lim();if(l.length)why.push("My Gym limits apply ("+l.length+" saved)");try{var st=goalStatus518();if(st.kind==="weight")why.push("Weight trend: "+(st.tag||""))}catch(e){}}
 sheet517('<div class="c537"><h2>My training plan</h2><small>Built from your goal, weight, measurements and check-ins. Everything stays on your phone.</small>'+
 '<h3 style="margin-top:12px">My goals (pick up to 3)</h3><small>Tap in order of importance. Goal 1 counts most. Tap again to remove.</small><div class="g537">'+GOALS.map(function(g){var p=goalList().indexOf(g[0]);return'<button class="t537" style="'+(p>=0?"outline:2px solid var(--k-a4f52b,#a4f52b)":"")+'" onclick="c537.set(\'goal\',\''+g[0]+'\')">'+(p>=0?'<span style="float:right;background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714);border-radius:50%;width:26px;height:26px;text-align:center;font-weight:800;line-height:26px">'+(p+1)+'</span>':'')+g[1]+' <b>'+g[2]+'</b><small>'+g[3]+'</small></button>'}).join("")+'</div>'+goalNote()+
 '<div class="row537"><button class="b537 alt" onclick="closeSheet517();tab=\'Goals\';render()">Set target weight and date</button></div>'+
 '<h3 style="margin-top:12px">Weekly mix</h3><div>'+Object.keys(MIX).map(function(k){return'<button class="p537'+((t.mix||"balanced")===k?" on":"")+'" onclick="c537.set(\'mix\',\''+k+'\')">'+MIX[k][0]+'</button>'}).join("")+'</div><small>'+E(MIX[t.mix||"balanced"][1])+'</small>'+
 '<h3 style="margin-top:12px">Experience</h3><div>'+[["beginner","New to training"],["some","Some experience"],["exp","Experienced"]].map(function(x){return'<button class="p537'+(lv===x[0]?" on":"")+'" onclick="c537.set(\'level\',\''+x[0]+'\')">'+x[1]+'</button>'}).join("")+'</div>'+
 '<div class="card" style="margin-top:12px"><b>This week</b><div style="margin-top:8px">'+tgBox+'</div></div>'+(why.length?'<small>Why: '+E(why.join(" · "))+'</small>':"")+
 '<h3 style="margin-top:12px">Cardio I enjoy</h3><div>'+CPOP.filter(function(i){return okCardio(CMAP[i])}).map(function(i){var a=CMAP[i];return'<button class="p537'+((t.likes||[]).indexOf(i)>=0?" on":"")+'" onclick="c537.like(\''+i+'\')">'+a[2]+' '+E(a[1])+'</button>'}).join("")+'</div><small>More in the Cardio list.</small>'+
 '<h3 style="margin-top:12px">Stretch reminders on Today</h3><div>'+[["am","Morning"],["post","After workouts"],["bed","Bedtime"]].map(function(x){return'<button class="p537'+((t.nudge||{})[x[0]]?" on":"")+'" onclick="c537.nudge(\''+x[0]+'\')">'+x[1]+'</button>'}).join("")+'</div>'+
 '<h3 style="margin-top:12px">Optional check-in</h3><small>Photos stay on your phone and are never analysed. Tell your coach what you notice:</small><div>'+[["looser","Clothes fit looser"],["def","More definition"],["same","No change yet"]].map(function(x){return'<button class="p537" onclick="c537.look(\''+x[0]+'\')">'+x[1]+'</button>'}).join("")+'</div>'+
 '<small>General guidance, not medical advice. Your Safety guide and My Gym limits still apply.</small><div class="row537"><button class="b537" onclick="c537.confirmPlan()">Looks good</button></div></div>')}
/* ---------- PUBLIC ---------- */
window.c537x={level:level,goal:mainGoal,weeks:weeksIn,bias:function(){return BIAS[cfirst()]||[0,1,0]},deload:function(){try{return !!targets().deload}catch(e){return false}},ok:function(id){var r=SRM[id];return !!r&&routineOk(r)},min:function(id){var r=SRM[id];return r?routineMin(r):0},moves:function(id){var r=SRM[id];return r?Math.max(1,Math.round(movesOf(r).reduce(function(s,m){return s+SM[m][1]},0)/60)):0},names:function(id){var r=SRM[id];return r?movesOf(r).map(function(m){return SM[m][0]}):[]}};
window.c537={
 plan:openPlan,cardio:openCardio,library:openLibrary,
 where:function(k){C0.where=k;openCardio()},
 focus:function(k){F0.f=k;openLibrary()},
 start:function(id,m,mode){startSession(id,m,mode)},
 quick:function(id,m){startSession(id,m,"std")},
 mode:function(m){run.mode=m;if(m==="int")run.eff="hard";else run.eff="moderate";drawSession()},
 pre:function(i){run.pre=i;drawSession()},eff:function(e){run.eff=e;drawSession()},
 minus:function(){run.min=Math.max(5,run.min-5);document.getElementById("m537").textContent=run.min},
 plus:function(){run.min=Math.min(180,run.min+5);document.getElementById("m537").textContent=run.min},
 toggle:function(){if(run.run){run.acc+=(Date.now()-run.t0)/1000;run.run=false}else{run.t0=Date.now();run.run=true}var b=document.getElementById("pause537");if(b)b.textContent=run.run?"Pause":"Resume"},
 finish:finishSession,manual:manualLog,
 saveManual:function(){var id=document.getElementById("ma537").value,m=+document.getElementById("mm537").value,e=document.getElementById("me537").value;if(!(m>=1))return;logCardio(id,m,e);closeSheet517();render()},
 stretch:startStretch,preview:previewRoutine,snext:stNext,sprev:stPrev,spause:stPause,sgo:stGo,smore:stMore,
 set:function(k,v){var t=T();if(!t.start)t.start=TD();
  if(k==="goal"){var l=goalList().slice(),p=l.indexOf(v);if(p>=0){if(l.length>1)l.splice(p,1)}else if(l.length<3)l.push(v);else{toast("Up to 3 goals. Tap one to remove it first.");return}t.goals=l;t.main=l[0];t.second=l[1]||"";sv();openPlan();render();return}if(k==="main"&&t.second===v)t.second="";t[k]=v||"";if(k==="main")t.second=t.second===v?"":t.second;sv();openPlan();render()},
 like:function(i){var t=T(),l=t.likes=t.likes||[],p=l.indexOf(i);if(p>=0)l.splice(p,1);else l.push(i);sv();openPlan()},
 nudge:function(k){var t=T(),n=t.nudge=t.nudge||{};n[k]=!n[k];sv();openPlan();render()},
 look:function(k){var t=T();(t.look=t.look||[]).push({d:TD(),t:k});t.look=t.look.slice(-30);sv();toast("Noted. Thanks.");openPlan()},
 confirmPlan:function(){var t=T();if(!t.start)t.start=TD();t.main=mainGoal();t.goals=goalList();sv();closeSheet517();render()},
 apply:applySug,dismiss:dismissSug,
 photos:showPhotos,
 demo:function(){var b=document.getElementById("dm537");if(!b)return;b.hidden=!b.hidden;if(sr&&sr.run&&!b.hidden)stPause()},
 _t:{targets:targets,runDays:runDays,mixNote:mixNote,weekPlan:weekPlan,weekStats:weekStats,suggestion:suggestion}};
window.c537.minusSafe=0;
var _cs=closeSheet517;closeSheet517=function(){clearInterval(iv);if(sr)stWake(false);run=null;sr=null;return _cs.apply(this,arguments)};
})();
;window.__myfitFeatures++;
/* ===== fuller.784530e036.js ===== */
/* MyFit 5.39.0 "fuller" layer: fuller workouts.
   - Sets and reps follow the goal, level, week and coach (replaces the old coach "-1 set" rule that made most lifts 2 sets).
   - A warm-up card before and a body-part stretch card after every lifting day (timer routines from the cardio layer).
   - Session length now also FILLS time (extra accessory, then core) and reserves time for warm-up and stretch.
   - One switch (Workout > tools) turns the warm-up and stretch cards off. Nothing is removed.
   Needs window.c537x from the cardio layer. Text only, no downloads. */
(function () {
  'use strict';
  var X = window.c537x, app = document.getElementById('app');
  if (!X || !app || typeof exerciseList !== 'function' || typeof ex === 'undefined') return;

  /* ---------- sets and reps ---------- */
  var MAIN = { 'Leg press': 1, 'Hip thrust': 1, 'Dumbbell Romanian deadlift': 1, 'Dumbbell bench press': 1, 'Lat pulldown': 1 };
  var OTHER = { 'Incline press': 1, 'Seated shoulder press': 1, 'Chest-supported row': 1, 'Cable row': 1, 'Leg extension': 1, 'Seated hamstring curl': 1, 'Hamstring curl': 1, 'Dumbbell step-up': 1 };
  var SMALL = { 'Lateral raise': 1, 'Triceps pushdown': 1, 'Biceps curl': 1, 'Face pull': 1, 'Calf raise': 1, 'Hammer curl': 1, 'Machine chest fly': 1, 'Straight-arm pulldown': 1 };
  var ACC = { push: ['Machine chest fly', 'Lateral raise'], pull: ['Straight-arm pulldown', 'Hammer curl'], lower: ['Dumbbell step-up', 'Calf raise'], posterior: ['Dumbbell step-up', 'Seated hamstring curl'], upper: ['Face pull', 'Hammer curl'], full: ['Face pull', 'Dumbbell step-up'] };
  var NAMES = { push: 'push', pull: 'pull', lower: 'lower', posterior: 'post', upper: 'upper', full: 'full' };
  var ORIG = null;

  function plan() {
    var g = '', lv = 'beginner', wk = 0, b = [0, 1, 0], dl = false;
    try { g = X.goal(); lv = X.level(); wk = X.weeks(); b = X.bias(); dl = X.deload(); } catch (e) {}
    var fam = g === 'strong' ? 'strong' : g === 'muscle' ? 'muscle' : (g === 'fat' || g === 'recomp') ? 'fat' : 'gen';
    var T = {
      muscle: { m: 4, mr: '6–10', o: 3, or: '8–12', rest: ['2 min', '90 sec', '60 sec'] },
      strong: { m: 5, mr: '3–6', o: 3, or: '6–8', rest: ['3 min', '2 min', '90 sec'] },
      fat: { m: 3, mr: '10–12', o: 3, or: '12–15', rest: ['60 to 75 sec', '60 to 75 sec', '45 to 60 sec'] },
      gen: { m: 3, mr: '8–12', o: 3, or: '10–12', rest: ['90 sec', '75 sec', '60 sec'] }
    }[fam];
    var P = { m: T.m, mr: T.mr, o: T.o, or: T.or, s: 3, rest: T.rest, fam: fam, lv: lv };
    if (fam === 'strong' && lv === 'some') { P.m = 4; P.mr = '4–6'; }
    if (lv === 'beginner') {
      P.m = Math.min(P.m, 3); P.s = wk >= 4 ? 3 : 2;
      if (wk >= 4) P.m = Math.min(T.m, 4);
      if (fam === 'strong') P.mr = '5–8';
    } else {
      if (b[0] > 0) P.m = Math.min(P.m + 1, 5);
      else if (b[0] < 0) P.m = Math.max(3, P.m - 1);
      if (dl) P.m = Math.max(3, P.m - 1);
    }
    return P;
  }

  function snap() {
    if (ORIG) return;
    ORIG = {};
    Object.keys(ex).forEach(function (k) { ORIG[k] = ex[k].slice(); });
    // The old coach rule took one set off most lifts for six coaches. Sets now come from the goal, level and coach bias above.
    try { Object.keys(coachingPhilosophies).forEach(function (k) { coachingPhilosophies[k][2] = 0; }); } catch (e) {}
  }
  function applyEx() {
    snap();
    var P = plan();
    Object.keys(ORIG).forEach(function (k) {
      if (k === 'rest' || k === 'mobility') return;
      ex[k] = ORIG[k].map(function (row) {
        var p = row.split('|'), n = p[0];
        if (!/^\d+(?:[–-]\d+)?(?:\/side)?$/.test(p[2] || '')) return row;
        if (MAIN[n]) return [n, P.m, P.mr].join('|');
        if (OTHER[n]) return [n, P.o, P.or].join('|');
        if (SMALL[n]) return [n, P.s, p[2]].join('|');
        return row;
      });
    });
    return P;
  }

  /* ---------- session length fills time ---------- */
  function on() { return !(S.fuller539 && S.fuller539.off); }
  function allowedName(name) {
    try {
      var t = trainingEquipment(), gear = new Set(t.gear), rs = effectiveGymRestrictions(t);
      var a = (exerciseAlternatives[name] || [['']]).find(function (x) { return (!x[0] || x[0].split('+').every(function (g) { return gear.has(g); })) && gymAllows(x[1] || name, rs); });
      return a ? (a[1] || name) : null;
    } catch (e) { return name; }
  }
  var depth = 0, lastExtra = 0, realLim = 0;
  /* 7.28.0 the time the person has: their session length, or 20 minutes with the "20-min option" on */
  function limit() {
    var l = depth > 0 ? realLim : +(S.profile && S.profile.sessionMinutes516) || 0;
    try { if (busy522.on()) l = l >= 10 ? Math.min(20, l) : 20; } catch (e) { }
    return l;
  }
  var prev = exerciseList;
  exerciseList = function (e) {
    if (depth > 0) return prev(e);
    depth++;
    var P0 = S && S.profile, saved = P0 && P0.sessionMinutes516, lim = +saved, reserve = 0, res; realLim = lim || 0;
    try {
      var P = applyEx();
      var limited = P0 && lim >= 10 && lim <= 180 && e !== 'rest' && e !== 'mobility';
      if (limited && on()) { reserve = lim < 40 ? 6 : 11; P0.sessionMinutes516 = Math.max(10, lim - reserve); }
      res = prev(e);
      lastExtra = 0;
      if (reserve && typeof sessionTrim516 !== 'undefined' && sessionTrim516) { sessionTrim516.limit += reserve; sessionTrim516.now += reserve; sessionTrim516.full += reserve; }
      if (Array.isArray(res) && e !== 'rest' && e !== 'mobility') {
        if (P.lv !== 'beginner') res = res.map(function (r) { var p = r.split('|'); return (+p[1] === 2 && /^\d+(?:[–-]\d+)?$/.test(p[2] || '')) ? [p[0], 3, p[2]].join('|') : r; });
        if (limited && !(typeof sessionTrim516 !== 'undefined' && sessionTrim516)) {
          var a = lim - reserve, used = 5 + res.reduce(function (s, r) { return s + rowMinutes516(r); }, 0), have = {};
          // 5.94.0 a seated or lying version of a move already in the session counts as the same move
          var fam = function (n) { return String(n).toLowerCase().replace(/^(seated|lying|standing|machine|cable|dumbbell|band|single-arm|single-leg)\s+/, ''); };
          res.forEach(function (r) { var n = r.split('|')[0]; have[n] = 1; have['~' + fam(n)] = 1; });
          var cand = (ACC[e] || []).map(function (n) { return n + '|3|' + (SMALL[n] ? '12–15' : '10'); }).concat(['Plank|2|30–45 sec', 'Dead bug|2|10/side']), added = 0;
          cand.forEach(function (c) {
            var n = c.split('|')[0], m = rowMinutes516(c);
            if (added >= 3 || have[n] || have['~' + fam(n)] || a - used < m) return;
            var nm = allowedName(n); if (!nm || have[nm] || have['~' + fam(nm)]) return;
            res.push([nm].concat(c.split('|').slice(1)).join('|')); have[nm] = 1; have['~' + fam(nm)] = 1; used += m; added++;
          });
          lastExtra = added;
        }
      }
    } finally {
      if (P0) { if (saved === undefined) delete P0.sessionMinutes516; else P0.sessionMinutes516 = saved; }
      depth--;
    }
    return res;
  };

  /* ---------- warm-up and stretch cards ---------- */
  var css = '' +
    '.fw539{background:var(--k-1a251f,#1a251f);border:1px solid var(--k-3a5545,#3a5545);border-radius:16px;padding:14px;margin:10px 0;color:var(--k-e8f0ea,#e8f0ea);font-size:16px;line-height:1.4}' +
    '.fw539 h3{margin:0 0 4px;font-size:20px;color:var(--k-ffffff,#fff)}' +
    '.fw539 p{margin:6px 0;font-size:16px;color:var(--k-e8f0ea,#e8f0ea)}' +
    '.fw539 .m{color:var(--k-cfdcd3,#cfdcd3);font-size:15px}' +
    '.fw539 .bar{display:flex;height:14px;border-radius:7px;overflow:hidden;margin:8px 0}' +
    '.fw539 .bar i{display:block;height:100%}' +
    '.fw539 .row{display:flex;gap:8px;margin-top:10px}.fw539 .row button{flex:1;min-height:48px;font-size:17px}' +
    '.fw539 ol{margin:6px 0 4px 20px;padding:0;font-size:16px}.fw539 li{margin:2px 0}' +
    '.fwrest539{font-size:15px;color:var(--k-cfdcd3,#cfdcd3);margin:6px 0 10px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function moveList(id) { try { return X.names(id); } catch (e) { return []; } }
  function cardHTML(kind, id, label, mins, sub, extra) {
    var names = moveList(id);
    return '<h3>' + (kind === 'w' ? '🔥 Warm-up' : '🧘 Stretch after') + ' · ' + mins + ' min</h3><div class="m">' + esc(sub) + '</div>' +
      '<ol>' + names.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ol>' + (extra || '') +
      '<div class="row"><button class="b537" onclick="c537.stretch(\'' + id + '\')">Start ' + (kind === 'w' ? 'warm-up' : 'stretch') + '</button><button class="b537 alt" onclick="c537.preview(\'' + id + '\')">See moves</button></div>';
  }
  function inject() {
    if (!on()) { removeCards(); toggleBtn(); return; }
    var sec = [].slice.call(app.children).filter(function (s) { return s.tagName === 'SECTION' && s.querySelector('details.workout-example'); })[0];
    toggleBtn();
    if (!sec) return;
    var day; try { day = workout(); } catch (e) { return; }
    var key = NAMES[day]; if (!key) return;
    var wid = 'wu_' + key, sid = 'cs_' + key;
    var rows = []; try { rows = exerciseList(day); } catch (e) {}
    var sig = day + '|' + (S.profile.sessionMinutes516 || 0) + '|' + lastExtra + '|' + rows.join(',');
    if (sec.getAttribute('data-fw539') === sig && sec.querySelector('.fw539')) return;
    removeCards();
    sec.setAttribute('data-fw539', sig);
    var P = plan();
    var est = estimate(day, rows), wm = est.wm, lm = est.lm, sm = est.sm, tot = est.tot;
    var bar = '<div class="bar"><i style="width:' + Math.round(wm / tot * 100) + '%;background:var(--k-f5a83a,#f5a83a)"></i><i style="width:' + Math.round(lm / tot * 100) + '%;background:var(--k-a5ef91,#a5ef91)"></i><i style="width:' + Math.round(sm / tot * 100) + '%;background:var(--k-e8f0ea,#e8f0ea)"></i></div>';
    var gentle = (function () { try { return X.bias()[0] < 0; } catch (e) { return false; } })();
    var tip = gentle ? 'Easy does it. Warm the joints first, then add weight slowly.' : 'Never go straight to the heavy weight. Warm up first.';
    var ramp = '<p><b>Ramp-up sets:</b> before your first heavy lift, build up to today\'s weight in a few lighter sets. The live workout lists them from the weight you enter. They are not counted in your sets.</p>';
    var head = document.createElement('div'); head.className = 'fw539';
    /* 5.92.0: say so when the level's volume cap keeps the session well under the chosen length */
    var lim = +(S.profile && S.profile.sessionMinutes516) || 0;
    var short = lim && tot < lim - 5 ? '<div class="m">Shorter than your ' + lim + '-minute session: this is the most training your coach plans at your experience level. You can change it at the Front Desk.</div>' : '';
    head.innerHTML = '<h3>About ' + tot + ' min today</h3>' + bar + '<div class="m">Warm-up ' + wm + ' · Lifting ' + lm + ' · Stretch ' + sm + (lastExtra ? ' · Extended to fit your session length' : '') + '</div>' + short;
    var rest = document.createElement('div'); rest.className = 'fwrest539';
    rest.textContent = 'Rest between sets: heavy lifts ' + P.rest[0] + ', other lifts ' + P.rest[1] + ', small ones ' + P.rest[2] + '. Leave 1 to 3 reps in reserve.';
    var first = sec.firstElementChild;
    if (X.ok(wid)) { var w = document.createElement('div'); w.className = 'fw539'; w.innerHTML = cardHTML('w', wid, '', wm, tip + ' For ' + (names[day] || 'today') + '.', ramp); sec.insertBefore(w, first); }
    sec.insertBefore(head, sec.firstChild);
    var h3 = sec.querySelector(':scope > h3'); if (h3) h3.after(rest);
    if (X.ok(sid)) { var s = document.createElement('div'); s.className = 'fw539'; s.innerHTML = cardHTML('s', sid, '', sm, 'Hold each one about 30 seconds and breathe out as you ease deeper. Counts toward your weekly Stretch.'); sec.appendChild(s); }
  }
  /* One estimate of today's session, shared by the Workout tab, the Today card and the coach (5.91.1).
     Warm-up + lifting + stretch when the warm-up layer is on; otherwise lifting plus 5 minutes to get going. */
  function estimate(day, rows) {
    var key = NAMES[day], wm = 0, sm = 0, r = rows || [];
    // Lifting time uses the intensity layer's per-set timing (heavy sets 3.5 min, others 2.25), the same clock
    // that fills the session (5.92.0); the older flat 2.5 min a set is only a fallback.
    var lm = Math.round(window.changeover754 ? changeover754.est(r) : window.intensity550 && intensity550.est ? intensity550.est(r) : r.reduce(function (s, x) { return s + rowMinutes516(x); }, 0));
    if (on() && key) { wm = X.ok('wu_' + key) ? X.min('wu_' + key) : 0; sm = X.ok('cs_' + key) ? X.min('cs_' + key) : 0; }
    else if (lm) wm = 5;
    return { wm: wm, lm: lm, sm: sm, tot: wm + lm + sm };
  }
  /* 7.27.0 real = true counts the time to get into position too, for the minutes people see. The planner fits sets
     around the moves alone, as before, so honest minutes never cost anyone an exercise. */
  function extras(day, real) {
    var key = NAMES[day], m = real ? X.min : X.moves;
    if (on() && key) return (X.ok('wu_' + key) ? m('wu_' + key) : 0) + (X.ok('cs_' + key) ? m('cs_' + key) : 0);
    return 5;
  }
  function minutes(day) {
    try {
      if (day == null) day = workout();
      if (!day) return 0;
      // Cardio and stretch days from the weekly mix: the Workout tab shows that session (fitfix2), so use its length.
      if (day === 'rest' || day === 'mobility') {
        var mix = window.fitfix579 && fitfix579.mix && fitfix579.mix(today(), day);
        if (mix && mix.min) return +mix.min;
        if (day === 'rest') return 0;
      }
      var rows = exerciseList(day);
      return Array.isArray(rows) && rows.length ? estimate(day, rows).tot : 0;
    } catch (e) { return 0; }
  }
  function removeCards() {
    [].slice.call(app.querySelectorAll('.fw539,.fwrest539')).forEach(function (n) { n.remove(); });
    [].slice.call(app.querySelectorAll('[data-fw539]')).forEach(function (n) { n.removeAttribute('data-fw539'); });
  }
  function toggleBtn() {
    var box = app.querySelector('.tools538'); if (!box || !app.querySelector('.wk538')) return;
    var b = box.querySelector('.fwbtn539'), txt = 'Warm-up & stretch: ' + (on() ? 'On' : 'Off');
    if (!b) { b = document.createElement('button'); b.className = 'alt fwbtn539'; b.setAttribute('onclick', 'fuller539.toggle()'); box.appendChild(b); }
    if (b.textContent !== txt) b.textContent = txt;
  }
  window.fuller539 = { now: function () { inject(); }, toggle: function () { S.fuller539 = S.fuller539 || {}; S.fuller539.off = !S.fuller539.off; try { save(); } catch (e) {} render(); }, plan: plan, minutes: minutes, limit: limit, extras: extras };

  var t = null;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { try { inject(); } catch (e) { if (window.console) console.warn('fuller539', e); } }, 80); }).observe(app, { childList: true });
  setTimeout(function () { try { inject(); } catch (e) {} }, 300);
})();
;window.__myfitFeatures++;
/* ===== tidy.02a632dfe7.js ===== */
/* MyFit 5.41.0 tidy layer (+ slim top bar, Settings sheet, grocery aisles) (cleanup + width fix + bigger stretch text + consistent layout) "tidy" layer: cleans up every tab after it is drawn, without removing any feature.
   - The "Your coach explains" box becomes a thin "About this tab" line (tap to read, tour button inside).
   - One home per feature, shorter screens, tap-to-open sections that show a one-line preview.
   - The floating coach icon stays the chat (nothing here touches it).
   Runs after every redraw of #app (MutationObserver), so it is safe with all older patches. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  if (!app) return;
  var OPEN = {};                       // which tap-to-open sections the person opened this session
  var busy = false;

  var css = '' +
    '.tip538{margin:6px 0 10px;border:1px dashed var(--k-33463b,#33463b);border-radius:12px;background:var(--k-151e19,#151e19);color:var(--k-a6b9ad,#a6b9ad);font-size:14px}' +
    '.tip538>summary{padding:9px 12px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:8px}' +
    '.tip538>summary::-webkit-details-marker{display:none}.tip538>summary:after{content:"›";font-weight:700}.tip538[open]>summary:after{content:"⌄"}' +
    '.tip538>div{padding:0 12px 12px}.tip538 p{margin:0 0 10px;color:var(--k-dfe9e2,#dfe9e2)}' +
    '.d538{margin:10px 0;border:1px solid var(--k-2a3a31,#2a3a31);border-radius:16px;background:var(--k-1a251f,#1a251f)}' +
    '.d538>summary{padding:13px 14px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:10px}' +
    '.d538>summary::-webkit-details-marker{display:none}.d538>summary:after{content:"›";font-weight:700;color:var(--k-a5ef91,#a5ef91)}.d538[open]>summary:after{content:"⌄"}' +
    '.d538>summary b{display:block}.d538>summary small{color:var(--k-a6b9ad,#a6b9ad)}.d538>section,.d538>div.in538{margin:0!important;border:0!important;background:transparent!important;box-shadow:none!important}' +
    '.slim538{display:flex;align-items:center;gap:10px;padding:10px 14px!important}.slim538 p{margin:0;flex:1;font-size:14px}.slim538 button{width:auto!important;flex:none;margin:0!important;padding:9px 14px}' +
    '.quick538{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important}.quick538 button{padding:10px 2px!important;font-size:12px!important;min-height:0!important;margin:0!important}.quick538 button svg,.quick538 button img{display:none}' +
    '[data-tab538=Home] .c537 svg{width:66px;height:66px}[data-tab538=Home] .c537 h3{margin-bottom:6px}[data-tab538=Home] .c537 p{margin:6px 0}' +
    '.row4538{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px}.row4538 button{padding:9px 4px!important;font-size:13px!important;margin:0!important}' +
    '.gh538{font-size:11px;letter-spacing:.1em;color:var(--k-a5ef91,#a5ef91);font-weight:700;margin:16px 4px 6px}' +
    '.prim538{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-bottom:8px}.prim538 button{padding:13px 6px}' +
    '.meth538{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important}.meth538 button{padding:10px 2px!important;font-size:12.5px!important;margin:0!important}' +
    '.intro538{margin:2px 4px 8px!important;font-size:14px;padding:0!important;border:0!important;background:transparent!important;color:var(--k-a6b9ad,#a6b9ad);font-size:13px}.intro538 p{margin:0}' +
    '.wk538 .d537.hide538{display:none}.wk538.all538 .d537.hide538{display:flex}.more538{background:transparent!important;color:var(--k-a5ef91,#a5ef91)!important;padding:6px 0!important;font-weight:700;width:auto!important}' +
    '.tools538{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px}.tools538 button{margin:0!important;padding:10px 4px!important;font-size:13px!important}' +
    '.head538 .hrow538{display:flex;align-items:center;gap:12px}.head538 .hrow538>div:first-child img{width:56px;height:56px;border-radius:50%;object-fit:cover}' +
    '.head538 h2{margin:0;font-size:20px}.head538 .tag538{margin:2px 0 0;color:var(--k-a6b9ad,#a6b9ad);font-size:13px}.head538 .acts538{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin-top:10px}.head538 .acts538>*,.head538 .hrow538>*{min-width:0;max-width:100%}.head538{max-width:100%;overflow:hidden}.head538 #coachCustomize[open]{border:0;padding:0;background:transparent;margin:0 -8px!important}.head538 #coachCustomize[open]>section{margin:8px 0 0}' +
    '.head538 .acts538 details>summary{text-align:center}.head538 small.fc538{display:block;margin-top:8px;color:var(--k-7f9387,#7f9387)}' +
    '.pair538{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.pair538 section{margin:0!important;padding:10px!important;flex-direction:column;align-items:flex-start;gap:6px}.pair538 section button{width:100%}' +
    '.one538{padding:10px 14px!important}.one538 .pill{display:inline-block;margin-right:6px}' +
    '[data-tab538=Planner] .week-day{padding:8px 10px!important;font-size:13px}' +
    '#sheet517 .c537 small{font-size:15.5px!important;line-height:1.45;color:var(--k-c9d6cd,#c9d6cd)}#sheet517 .c537 p{margin:0 0 14px;font-size:16px}#sheet517 .c537 p b{font-size:18px}' +
    '.c537 a[onclick^="c537.photos"],.c537 a[href*="youtube.com"]{display:inline-block;font-size:15px!important;font-weight:700;color:var(--k-142019,#142019)!important;background:var(--k-a5ef91,#a5ef91);padding:9px 14px;border-radius:10px;text-decoration:none!important;margin:8px 8px 0 0}' +
    '.c537 a[href*="youtube.com"]{background:var(--k-2a3a31,#2a3a31);color:var(--k-e8f0ea,#e8f0ea)!important}.c537 small{font-size:14px}.c537 a{color:var(--k-a5ef91,#a5ef91)}' +
    '.g538{margin-top:0!important}.d538 .ccard518>.line{display:none}.d538 .rcard518>.mut518{display:none}' ;

  // 5.38.3 consistency layer: one look for text, headings, cards, buttons, links and tap-to-open rows on every tab and pop-up sheet.
  css += '' +
    // Text: one body size, one muted size and colour (tags/badges excluded).
    '#app p,#sheet517 p{font-size:15.5px;line-height:1.45}' +
    '#app small:not(.tg537):not(.lab522):not(.pill),#sheet517 small:not(.tg537){font-size:14px!important;line-height:1.4;color:var(--k-aebfb4,#aebfb4)}' +
    '#app h2,#sheet517 h2{font-size:22px;margin:4px 0 10px;line-height:1.2}#app h3,#sheet517 h3{font-size:18px;margin:0 0 10px;line-height:1.25}' +
    // Cards: same corners, padding and gap between them.
    '#app>section:not(.intro538),.dash>section,.nutrition-hub>section,#app>details.d538,.dash>details.d538,.nutrition-hub>details.d538{border-radius:18px!important;margin:12px 0!important}' +
    '#app>section:not(.intro538),.dash>section,.nutrition-hub>section{padding:16px!important}' +
    // Buttons: same corners, comfortable tap size, no tiny labels.
    '#app button,#sheet517 button{border-radius:12px}#nav button{border-radius:0}' +
    '#app button:not(.p537):not(.more538):not(.link518):not(.inline518),#sheet517 button:not(.p537){min-height:44px;font-size:max(14px,1em)}' +
    '.quick538 button,.meth538 button,.row4538 button,.tools538 button{font-size:14px!important;min-height:46px}' +
    '.p537,.chips518 button{border-radius:99px!important}' +
    // Links: no default blue anywhere. Inside text they are green; outside links (videos, sites) look like buttons.
    '#app a,#sheet517 a{color:var(--k-a5ef91,#a5ef91);font-weight:700;text-decoration:none}' +
    '#app a[target=_blank],#sheet517 a[target=_blank]{display:inline-block;font-size:15px!important;color:var(--k-e8f0ea,#e8f0ea)!important;background:var(--k-2a3a31,#2a3a31);padding:10px 14px;border-radius:12px;margin:8px 8px 0 0}' +
    '#app a[target=_blank]:before,#sheet517 a[target=_blank]:before{content:"▶ "}#app a[target=_blank][href*="youtube"]:before,#sheet517 a[target=_blank][href*="youtube"]:before{content:""}' +
    '.upd524 a{text-decoration:underline;font-weight:600}' +
    // Tap-to-open rows: same spacing and the same › arrow everywhere (instead of mixed ▶ triangles).
    '#app details>summary,#sheet517 details>summary{list-style:none;padding:12px 26px 12px 0;position:relative;font-size:16px}' +
    '#app details>summary::-webkit-details-marker,#sheet517 details>summary::-webkit-details-marker{display:none}' +
    '#app details:not(.d538):not(.tip538)>summary:after,#sheet517 details>summary:after{content:"›";position:absolute;right:4px;top:50%;transform:translateY(-50%);font-weight:800;font-size:20px;color:var(--k-a5ef91,#a5ef91)}' +
    '#app details:not(.d538):not(.tip538)[open]>summary:after,#sheet517 details[open]>summary:after{content:"⌄";transform:translateY(-70%)}' +
    '#app details>summary small{margin:2px 0 0!important;display:block}' +
    '.workout-example{padding:4px 0!important;margin:0!important}.workout-example>summary{padding:12px 26px 12px 0!important}' +
    '.tag538,.intro538 p{font-size:14px!important;line-height:1.4}.dash-rings small{font-size:12px!important}' +
    '.d538>summary{padding:13px 14px!important}.d538>summary:after{position:static!important;transform:none!important}.tip538>summary{padding:9px 12px!important;font-size:14px}';

  // 5.41.0: slim top bar, one Settings sheet, grocery aisles.
  css += '' +
    'header{margin-bottom:6px!important;align-items:center!important;gap:10px}header h1.brand,header h1{font-size:28px!important;margin:0!important;line-height:1}header small{display:none!important}' +
    '.profile-header-actions{display:none!important}' +
    '.chip541{flex:none;max-width:52%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:var(--k-2a3a31,#2a3a31)!important;color:var(--k-e8f0ea,#e8f0ea)!important;border:0;border-radius:99px!important;padding:9px 14px!important;font:700 14px system-ui,sans-serif!important;min-height:40px}' +
    '.chip541:before{content:"👤 "}' +
    '#recordDate{display:flex!important;align-items:center;gap:8px;font-size:14px!important;color:var(--k-aebfb4,#aebfb4);margin:0 0 6px}#recordDate[hidden]{display:none!important}' +
    '#recordDate input{width:auto!important;margin:0!important;padding:6px 10px;font-size:15px;border-radius:10px}' +
    '.set541 .gh538{margin-top:14px}.set541 button.row541{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;text-align:left;background:var(--k-1a251f,#1a251f)!important;color:var(--k-e8f0ea,#e8f0ea)!important;border:1px solid var(--k-2a3a31,#2a3a31);border-radius:12px!important;padding:11px 14px!important;margin:6px 0 0;font-weight:600}' +
    '.set541 button.row541 small{display:block;color:var(--k-aebfb4,#aebfb4);font-weight:400;font-size:13.5px!important}.set541 button.row541:after{content:"›";color:var(--k-a5ef91,#a5ef91);font-weight:800;font-size:20px}' +
    '.groc517 details.aisle541{margin:8px 0!important;border-radius:14px}.groc517 details.aisle541>summary{padding:12px 14px!important}.aisle541 .item517{padding-left:12px;padding-right:12px}' +
    '.open541{background:transparent!important;color:var(--k-a5ef91,#a5ef91)!important;min-height:0!important;padding:6px 0!important;font-weight:700}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function qa(sel, root) { return Array.prototype.slice.call((root || app).querySelectorAll(sel)); }
  function q(sel, root) { return (root || app).querySelector(sel); }
  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function btn(root, re) { return qa('button', root).filter(function (b) { return re.test(txt(b)); })[0]; }
  function rename(b, label) { if (b && b.childElementCount === 0) b.textContent = label; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // Wrap an element in a tap-to-open box that remembers if it was opened.
  function disclose(el, key, title, preview) {
    if (!el || !el.parentNode || el.closest('.d538')) return null;
    var d = document.createElement('details');
    d.className = 'd538'; d.dataset.k538 = key;
    d.innerHTML = '<summary><span><b>' + esc(title) + '</b>' + (preview ? '<small>' + esc(preview) + '</small>' : '') + '</span></summary>';
    el.parentNode.insertBefore(d, el); d.appendChild(el);
    if (OPEN[key]) d.open = true;
    d.addEventListener('toggle', function () { OPEN[key] = d.open; });
    return d;
  }

  // 1. Every tab: the big explainer box becomes a thin line.
  function tips() {
    qa(':scope > section').forEach(function (s) {
      var h = q(':scope > h3', s);
      if (!h || txt(h) !== 'Your coach explains') return;
      var d = document.createElement('details'); d.className = 'tip538';
      d.innerHTML = '<summary><span>💡 About this tab</span></summary><div></div>';
      var body = d.lastChild;
      qa(':scope > p, :scope > button', s).forEach(function (n) { body.appendChild(n); });
      var b = q('button', body); if (b) { b.className = 'alt wide'; b.textContent = 'Replay the tour'; }
      s.replaceWith(d);
      var first = app.firstElementChild, it = intro();
      if (it && it !== d) it.after(d); else if (first !== d) app.prepend(d);
    });
  }

  function home() {
    var dash = q('.dash'); if (!dash) return;
    // Setup reminder: one slim line.
    var setup = qa(':scope > section').filter(function (s) { return btn(s, /^Complete profile setup$/); })[0];
    if (setup) { setup.classList.add('slim538'); var p = q('p', setup); if (p) p.innerHTML = '<b>Finish setup</b> so targets and workouts fit you.'; rename(btn(setup, /^Complete profile setup$/), 'Continue'); }
    // Same words as Food.
    var nx = q('.next522');
    if (nx) { rename(btn(nx, /^I had it$/), 'I ate this'); rename(btn(nx, /^Something else$/), 'Swap'); }
    // Quick row: four small buttons, including Log an activity (moved up from the bottom).
    var quick = q('.quick591', dash);
    var act = qa(':scope > section').filter(function (s) { return btn(s, /^Log an activity$/) && s.children.length === 1; })[0];
    if (quick) {
      quick.classList.add('quick538');
      rename(btn(quick, /^Add water/), '💧 Add water');
      if (act) { var ab = btn(act, /^Log an activity$/); ab.className = 'alt'; ab.textContent = 'Log activity'; quick.appendChild(ab); act.remove(); }
    }
    // Daily check-in: tap to open, shows if already done.
    var ck = q('.ccard518');
    if (ck) {
      var done = qa('.chips518 button, .faces518 button', ck).some(function (b) { return b.className && b.className.trim(); });
      disclose(ck, 'checkin', 'How are you today?', done ? '✓ Checked in · tap to change' : '10 seconds · optional · sleep, energy, steps');
    }
    // Balance card moves inside, above "More", so "More" is the last thing on the page.
    var bal = qa(':scope > section.c537').filter(function (s) { return q('.r', s); })[0];
    var more = q('.more522', dash);
    if (bal && more) dash.insertBefore(bal, more);
    if (bal) {
      var rows = qa('.row537', bal);
      if (rows.length === 2 && !q('.row4538', bal)) {
        var r = document.createElement('div'); r.className = 'row4538';
        qa('button', rows[0]).concat(qa('button', rows[1])).forEach(function (b) { r.appendChild(b); });
        rows[0].replaceWith(r); rows[1].remove();
      }
    }
  }

  function food() {
    var hub = q('.nutrition-hub'); if (!hub || q('.meth538', hub)) return;
    var h2 = q(':scope > h2', hub);
    var quickH = qa(':scope > h3', hub).filter(function (h) { return txt(h) === 'Quick log'; })[0];
    var drink = btn(hub, /^Log a drink$/);
    var log = qa(':scope > section', hub).filter(function (s) { return txt(q(':scope > h3', s)) === 'Food log'; })[0];
    var hyd = q(':scope > .hydration594', hub);
    var kcal = qa(':scope > section', hub).filter(function (s) { return q(':scope > .metric', s); })[0];
    var fq = q(':scope > .fq518', hub);
    var coach = qa(':scope > section', hub).filter(function (s) { return q(':scope > .pill', s); })[0];
    var acts = qa(':scope > .nutrition-actions', hub);
    var methods = acts.filter(function (a) { return btn(a, /Snap meal|Barcode/); })[0];
    var tools = acts.filter(function (a) { return btn(a, /^Diary$/); })[0];
    var sched = q(':scope > details.daily-disclosure', hub);
    if (quickH) quickH.remove();
    // Totals first; the protein/variety strip joins the totals card; the duplicate Calories bar is hidden.
    var after = h2 || hub.firstChild;
    function put(el) { if (!el) return; if (after && after.parentNode === hub) after.after(el); else hub.prepend(el); after = el; }
    if (kcal) {
      var cl = qa(':scope > .line', kcal).filter(function (l) { return /^Calories/.test(txt(l)); })[0];
      if (cl) { cl.style.display = 'none'; var nb = cl.nextElementSibling; if (nb && nb.classList.contains('bar')) nb.style.display = 'none'; }
      if (fq) { fq.style.cssText = 'margin:8px 0 0;padding:0;border:0;background:transparent;box-shadow:none'; kcal.appendChild(fq); }
      put(kcal);
    }
    put(coach);
    // One "Add food" block: two main ways first, the rest as small buttons (drink included).
    if (methods) {
      var h = document.createElement('div'); h.className = 'gh538'; h.textContent = 'ADD FOOD'; put(h);
      var prim = document.createElement('div'); prim.className = 'prim538';
      var snap = btn(methods, /Snap meal/), search = btn(methods, /^Search food$/);
      [snap, search].forEach(function (b) { if (b) { b.className = ''; prim.appendChild(b); } });
      put(prim);
      methods.classList.add('meth538');
      if (drink) { drink.className = 'alt'; drink.textContent = 'Drink'; methods.appendChild(drink); }
      put(methods);
    }
    if (log) put(log);
    if (hyd) {
      var amt = txt(q(':scope > p', hyd));
      put(hyd);
      var wd = disclose(hyd, 'water', '💧 Water', amt + ' · tap to add'); if (wd) after = wd;
    }
    if (sched) put(sched);
    if (tools) {
      rename(btn(tools, /^Settings$/), 'Food settings');
      var mh = document.createElement('div'); mh.className = 'gh538'; mh.textContent = 'MORE'; put(mh); put(tools);
    }
    qa('button').forEach(function (b) { if (txt(b) === 'I had it') rename(b, 'I ate this'); });
  }

  function intro() {
    var s = app.firstElementChild; if (s && s.classList.contains('tip538')) s = s.nextElementSibling;
    if (s && s.tagName === 'SECTION' && s.children.length === 1 && s.firstElementChild.tagName === 'P') return s;
    return null;
  }

  function workout() {
    var wk = qa(':scope > section.c537').filter(function (s) { return qa('.d537', s).length; })[0];
    var tr = qa(':scope > section').filter(function (s) { return txt(q(':scope > h2', s)) === 'Training and records'; })[0];
    if (!wk && !tr) return;
    var it = intro(); if (it) it.classList.add('intro538');
    if (wk) {
      wk.classList.add('wk538');
      var days = qa('.d537', wk), now = days.findIndex(function (d) { return d.classList.contains('now'); });
      if (now < 0) now = 0;
      if (!q('.more538', wk)) {
        days.forEach(function (d, i) { if (i < now || i > now + 2) d.classList.add('hide538'); });
        if (days.some(function (d) { return d.classList.contains('hide538'); })) {
          var mb = document.createElement('button'); mb.className = 'more538';
          var setLbl = function () { mb.textContent = wk.classList.contains('all538') ? 'Show less ⌃' : 'Show full week ⌄'; };
          if (OPEN.week) wk.classList.add('all538');
          setLbl();
          mb.onclick = function () { wk.classList.toggle('all538'); OPEN.week = wk.classList.contains('all538'); setLbl(); };
          days[days.length - 1].after(mb);
        }
        var rows = qa('.row537', wk), extra = [];
        rows.forEach(function (r) { qa('button', r).forEach(function (b) { if (!/^Start/.test(txt(b))) extra.push(b); }); });
        if (extra.length) {
          var g = document.createElement('div'); g.className = 'tools538';
          extra.forEach(function (b) { g.appendChild(b); });
          rows.forEach(function (r) { if (!r.children.length) r.remove(); });
          wk.appendChild(g);
        }
      }
    }
    // Today's exercise list comes right after the week; records and tools go last as a small grid.
    var today = qa(':scope > section').filter(function (s) { return q('details.workout-example', s); })[0];
    if (wk && today) wk.after(today);
    if (tr) {
      var h = q(':scope > h2', tr); if (h) { h.outerHTML = '<h3>Records and tools</h3>'; }
      var box = q(':scope > div', tr);
      if (box) {
        box.className = 'tools538';
        rename(btn(box, /^Workout log & progression$/), 'Log & progression');
        rename(btn(box, /^View workout schedule$/), 'Full schedule');
        rename(btn(box, /^Edit equipment in My Gym$/), 'My Gym equipment');
        qa('button', box).forEach(function (b) { b.classList.remove('wide'); });
      }
      app.appendChild(tr);
    }
  }

  function coachTab() {
    var row = qa(':scope > div').filter(function (d) { return !d.classList.contains('rd') && btn(d, /^Change coach$/) && q('img', d); })[0]; // 7.12.1 never the redesigned Coach layout
    var card = qa(':scope > section').filter(function (s) { return !s.classList.contains('rd') && q(':scope > h2', s) && /Fictional coach/.test(txt(s)); })[0];
    var brief = qa(':scope > section').filter(function (s) { return /^Daily briefing/.test(txt(q(':scope > h3', s))); })[0];
    if ((!brief && !card) || q(':scope > .head538')) return;
    var it = intro();
    var cust = q('#coachCustomize');
    // One coach card at the top: photo, name, style, Change coach, Customize.
    var head = document.createElement('section'); head.className = 'head538';
    var hr = document.createElement('div'); hr.className = 'hrow538'; head.appendChild(hr);
    if (row) { var pic = row.firstElementChild; if (pic) hr.appendChild(pic); }
    var who = document.createElement('div'); hr.appendChild(who);
    if (card) {
      var h2 = q(':scope > h2', card), ps = qa(':scope > p', card);
      who.innerHTML = '<h2>' + esc(txt(h2)) + '</h2><p class="tag538">' + esc(txt(ps[0])) + '</p>';
    }
    if (it) { var ip = document.createElement('p'); ip.className = 'tag538'; ip.textContent = txt(it); who.appendChild(ip); it.remove(); }
    var acts = document.createElement('div'); acts.className = 'acts538'; head.appendChild(acts);
    var cb = row && btn(row, /^Change coach$/); if (cb) { cb.className = 'alt wide'; acts.appendChild(cb); }
    if (cust) { cust.style.margin = '0'; acts.appendChild(cust); }
    if (card) { var fc = qa(':scope > small', card)[0]; if (fc) { fc.className = 'fc538'; head.appendChild(fc); } card.remove(); }
    if (row) row.remove();
    app.prepend(head);
    // Daily briefing right below; its own name/photo line is now in the card above (Hear button stays).
    if (brief) {
      head.after(brief);
      var bi = q('.briefing-identity', brief);
      qa('details', brief).forEach(function (dd) { var sm = txt(q(':scope > summary', dd)); if (/Suggested snack/.test(sm)) { dd.open = !!OPEN.snacks; dd.addEventListener('toggle', function () { OPEN.snacks = dd.open; }); } });
      if (bi) { qa('.briefing-portrait, b', bi).forEach(function (n) { n.style.display = 'none'; }); var pill = bi.nextElementSibling; if (pill && pill.classList.contains('pill')) pill.style.display = 'none'; }
    }
    // Weekly review: tap to open.
    var rv = q(':scope > .rcard518');
    if (rv) {
      var when = txt(q('.mut518', rv)), focus = txt(q('.focus518 b', rv));
      (brief || head).after(rv);
      disclose(rv, 'review', when || 'Weekly review', focus ? 'Next week: ' + focus : '');
    }
    // Coaching style + daily reminders: tap to open.
    var style = qa(':scope > section').filter(function (s) { return q(':scope > .pill', s) && q(':scope > h3', s) && /Daily coaching/.test(txt(s)); })[0];
    if (style) disclose(style, 'style', 'Coaching style & reminders', txt(q(':scope > h3', style)) + ' · ' + txt(q(':scope > small', style)).replace(/^Nutrition:\s*/, ''));
    // Accountability: drop the repeated coach message, keep the numbers.
    var acc = qa(':scope > section').filter(function (s) { return txt(q(':scope > h3', s)) === 'Last seven completed days'; })[0];
    if (acc) {
      var pl = q(':scope > .pill', acc); if (pl) { pl.style.display = 'none'; var rep = pl.nextElementSibling; if (rep && rep.tagName === 'P') rep.style.display = 'none'; }
      var hh = q(':scope > h3', acc); if (hh) hh.style.display = 'none';
      disclose(acc, 'seven', 'Last seven days: planned vs logged', txt(qa(':scope > p', acc).filter(function (p) { return p.style.display !== 'none'; })[0]));
    }
    var last = app.lastElementChild;
    if (last && last.tagName === 'H2' && txt(last) === 'Rep Your World Coach') last.remove();
  }

  function planner() {
    var seg = q(':scope > .seg517'); if (!seg) return;
    // The coach line shrinks to one short sentence; Change coach lives on Coach and Profile.
    var row = qa(':scope > div').filter(function (d) { return !d.classList.contains('rd') && btn(d, /^Change coach$/) && q('img', d); })[0]; // 7.12.1 never the redesigned Coach layout
    if (row) row.remove();
    var cs = qa(':scope > section').filter(function (s) { return q(':scope > .pill', s) && q(':scope > p.muted', s); })[0];
    if (cs) { q(':scope > p.muted', cs).style.display = 'none'; cs.classList.add('one538'); }
    // Eating style + diet side by side.
    var eats = qa(':scope > section.eat522');
    if (eats.length === 2 && eats[0].nextElementSibling === eats[1]) {
      var pr = document.createElement('div'); pr.className = 'pair538'; eats[0].before(pr); pr.appendChild(eats[0]); pr.appendChild(eats[1]);
    }
    // Budget: headline, bar, coach tip and "Fit" button stay; the fine print opens on tap.
    var bud = q('.budget516');
    if (bud && !q('.d538', bud)) {
      var keep = function (n) { return n.classList.contains('line') || n.classList.contains('bar516') || n.classList.contains('coachline516') || (n.tagName === 'BUTTON'); };
      var rest = Array.prototype.filter.call(bud.children, function (n) { return !keep(n); });
      if (rest.length) {
        var box = document.createElement('div'); box.className = 'in538'; box.style.padding = '0 14px 12px';
        rest.forEach(function (n) { box.appendChild(n); });
        bud.appendChild(box);
        var d = disclose(box, 'budget', 'Budget details', 'variety, still to buy, calories, how it is counted');
        if (d) { d.style.margin = '8px 0 0'; d.style.background = 'transparent'; }
      }
    }
    var wo = q('.week-overview');
    if (wo && !q('.more538', wo)) {
      var dd = qa('.week-day', wo), ti = dd.findIndex(function (x) { return /Today/.test(txt(x)); });
      if (ti > 0) {
        dd.slice(0, ti).forEach(function (x) { x.classList.add('hide538'); if (!OPEN.past) x.style.display = 'none'; });
        var pb = document.createElement('button'); pb.className = 'more538';
        var lbl = function () { pb.textContent = OPEN.past ? 'Hide earlier days ⌃' : 'Show earlier days (' + ti + ') ⌄'; };
        lbl();
        pb.onclick = function () { OPEN.past = !OPEN.past; dd.slice(0, ti).forEach(function (x) { x.style.display = OPEN.past ? '' : 'none'; }); lbl(); };
        dd[0].before(pb);
      }
    }
    var tl = q('.tools517'); if (tl) rename(btn(tl, /Settings$/), '⚙︎ Planner settings');
  }

  function profile() {
    var list = q('.list524'), ph = q('.ph524'); if (!list || !ph || q('.g538')) return;
    var who = q('.who524', ph);
    function pick(re) { return qa(':scope > button', list).filter(function (b) { return re.test(txt(b)); })[0]; }
    function group(title, nodes) {
      nodes = nodes.filter(Boolean); if (!nodes.length) return null;
      var h = document.createElement('div'); h.className = 'gh538'; h.textContent = title;
      var g = document.createElement('div'); g.className = 'list524 g538';
      nodes.forEach(function (n) { g.appendChild(n); });
      ph.appendChild(h); ph.appendChild(g); return g;
    }
    var photo = pick(/^Add profile photo|^Change profile photo|profile photo/i);
    var goals = pick(/^Goals & targets/), coach = pick(/^My coach/), gym = pick(/^My Gym/), act = pick(/^My activity/);
    var prog = pick(/^Progress/), data = pick(/^Data & backup/), look = pick(/^App look/), sw = pick(/^Switch profile/), help = pick(/^Help & tours/);
    var rem = qa(':scope > section.eat522', ph).filter(function (s) { return /Coach reminders/.test(txt(s)); })[0];
    var tr = q(':scope > section.pro1c', ph), ic = q(':scope > section.pro1f', ph);
    var upd = q(':scope > .upd524', ph);
    // "My plan" keeps the original list (other code may look for it), so anything unknown stays visible there.
    var mh = document.createElement('div'); mh.className = 'gh538'; mh.textContent = 'MY PLAN';
    if (who) who.after(mh); else ph.prepend(mh);
    mh.after(list);
    [photo, goals, coach, gym, act].filter(Boolean).reverse().forEach(function (b) { list.prepend(b); });
    group('PROGRESS', [prog]);
    var cg = group('CONNECT & REMIND', [rem, tr, ic]);
    if (cg) {
      cg.classList.remove('list524'); cg.style.display = 'block';
      if (tr) disclose(tr, 'trainer', 'My trainer', 'Connect with an invite code from your trainer or gym');
      if (ic) disclose(ic, 'icons', 'Coach and trainer icons', 'Move them, tuck them away, or reset');
      if (rem) rem.style.margin = '0';
    }
    group('DATA', [look, data, sw]);
    group('HELP & ABOUT', [help]);
    if (upd) ph.appendChild(upd);
  }


  // ---- 5.41.0 additions ----
  function topBar() {
    var hd = document.querySelector('main > header'), pb = document.getElementById('activeProfileButton'), rd = document.getElementById('recordDate');
    if (hd && pb && pb.parentNode !== hd) { pb.classList.add('chip541'); pb.classList.remove('alt'); hd.appendChild(pb); }
    if (hd && rd && rd.parentNode === hd) {
      hd.after(rd);
      for (var i = 0; i < rd.childNodes.length; i++) { var n = rd.childNodes[i]; if (n.nodeType === 3 && /Record date/.test(n.textContent)) n.textContent = '📅 Logging for'; }
    }
  }
  function goSet(js) { try { closeSheet517(); } catch (e) {} setTimeout(function () { try { (new Function(js))(); } catch (e) { console.warn('settings541', e); } }, 30); }
  function openCoachStyle() {
    try { coachCustomizeOpen = true; } catch (e) {}
    tab = 'Coach'; render(); window.scrollTo(0, 0);
    setTimeout(function () { var c = document.getElementById('coachCustomize'); if (c) c.open = true; var st = document.getElementById('coachStyleSettings'); if (st) { st.open = true; st.scrollIntoView({ block: 'start' }); } }, 60);
  }
  function settingsSheet() {
    var fw = window.fuller539 ? !(window.S && S.fuller539 && S.fuller539.off) : null;
    var hasPro = typeof window.pro1Code === 'function' && !!document.querySelector('.pro1c, [onclick="pro1Code()"]');
    function row(title, sub, js) { return '<button class="row541" onclick="tidy538.go(' + esc(JSON.stringify(js)) + ')"><span>' + esc(title) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></button>'; }
    function grp(t) { return '<div class="gh538">' + esc(t) + '</div>'; }
    var h = '<div class="set541"><h2>Settings</h2><small>Everything you can change, in one place. Each one still opens where it lives.</small>' +
      grp('YOU AND YOUR GOALS') +
      row('Goals & targets', 'Goal, calories, protein, water goal', "tab='Profile';profileSection598('Goals')") +
      row('My activity', 'Job, weekly activities', "tab='Profile';render();openActivity5324()") +
      row('My Gym', 'Equipment and movement limits', "tab='Profile';profileSection598('Gym')") +
      grp('COACH') +
      row('Change coach or look', '', 'openCoachAppearance()') +
      row('Coaching style', 'Intensity, accountability, detail, automatic coach', 'tidy538.coachStyle()') +
      row('Coach reminders', 'Morning, meal and workout nudges', 'pushSheet527()') +
      grp('FOOD AND PLANNER') +
      row('Food settings', 'Diet, allergies, meal times and more', "openMainTab('Food');foodOpen('Settings')") +
      row('Eating style', 'Everyday, meal prep, explorer', 'eatSheet522()') +
      row('Diet', 'Balanced, high protein, keto, vegan and more', 'dietSheet526()') +
      row('Planner settings', 'Budget, store, week and theme', "openMainTab('Planner');plannerTab='Settings517';render();scrollTo(0,0)") +
      grp('WORKOUT') +
      (fw === null ? '' : row('Warm-up & stretch: ' + (fw ? 'On' : 'Off'), 'Tap to turn ' + (fw ? 'off' : 'on'), "fuller539.toggle();tidy538.settings()")) +
      row('Workout schedule', 'Training days and time', "openMainTab('Workout');openWorkoutSchedule()") +
      grp('APP') +
      (hasPro ? row('My trainer', 'Connect with an invite code', "tab='Profile';render();pro1Code()") : '') +
      (typeof window.pro1Reset === 'function' ? row('Reset coach and trainer icons', 'Put the floating icons back', 'pro1Reset()') : '') +
      row('Data & backup', 'Save or restore your data', "tab='Profile';profileSection598('Data')") +
      row('Switch profile', '', "tab='Profile';profileSection598('Profiles')") +
      row('Help & tours', 'Guides and the welcome tour', "tab='Profile';profileSection598('Help')") +
      row('Check for updates', '', 'checkUpdate()') +
      '</div>';
    sheet517(h);
  }
  function settingsRow() {
    var ph = q('.ph524'); if (!ph || q('.setrow541', ph)) return;
    var who = q('.who524', ph);
    var b = document.createElement('div'); b.className = 'list524 g538 setrow541';
    b.innerHTML = '<button onclick="tidy538.settings()"><div>⚙️ Settings<span>Goals, coach, food, planner, workout and app, all in one place</span></div></button>';
    if (who) who.after(b); else ph.prepend(b);
  }
  function aisles() {
    var g = q('.groc517'); if (!g || q('.aisle541', g)) return;
    var heads = qa(':scope > .aisle517', g); if (!heads.length) return;
    heads.forEach(function (hd) {
      var items = [], n = hd.nextElementSibling;
      while (n && n.classList.contains('item517')) { items.push(n); n = n.nextElementSibling; }
      if (!items.length) return;
      var name = txt(hd), key = 'aisle:' + name;
      var done = items.filter(function (it) { var c = q('input[type=checkbox]', it); return c && c.checked; }).length;
      var d = document.createElement('details'); d.className = 'd538 aisle541'; d.dataset.k538 = key;
      d.innerHTML = '<summary><span><b>' + esc(name) + '</b><small>' + items.length + ' item' + (items.length > 1 ? 's' : '') + (done ? ' · ' + done + ' checked' : '') + '</small></span></summary>';
      hd.replaceWith(d); items.forEach(function (it) { d.appendChild(it); });
      if (OPEN[key]) d.open = true;
      d.addEventListener('toggle', function () { OPEN[key] = d.open; });
    });
    var first = q('.aisle541', g);
    if (first && !q('.open541', g)) {
      var ob = document.createElement('button'); ob.className = 'open541';
      var all = function () { return qa('.aisle541', g); };
      var lbl = function () { ob.textContent = all().every(function (x) { return x.open; }) ? 'Close all aisles ⌃' : 'Open all aisles ⌄'; };
      lbl();
      ob.onclick = function () { var o = !all().every(function (x) { return x.open; }); all().forEach(function (x) { x.open = o; OPEN[x.dataset.k538] = o; }); lbl(); };
      first.before(ob);
    }
  }
  function tidy() {
    if (busy) return; busy = true;
    try {
      var t = (typeof tab === 'string') ? tab : '';
      document.body.dataset.tab538 = t;
      topBar();
      tips();
      if (t !== 'Coach') { var it0 = intro(); if (it0) it0.classList.add('intro538'); }
      if (t === 'Home') home();
      else if (t === 'Food') food();
      else if (t === 'Workout') workout();
      else if (t === 'Coach') coachTab();
      else if (t === 'Planner') { planner(); aisles(); }
      else if (t === 'Profile') { profile(); settingsRow(); }
    } catch (e) { console.warn('tidy538', e); }
    obs.takeRecords(); busy = false;
  }
  var obs = new MutationObserver(function () { tidy(); });
  obs.observe(app, { childList: true });
  window.tidy538 = tidy; tidy538.settings = settingsSheet; tidy538.go = goSet; tidy538.coachStyle = openCoachStyle;
  // "Change coach" redraws then scrolls to the picker; tidy first so it lands on the picker, not mid-page.
  if (typeof window.openCoachAppearance === 'function') {
    var oca = window.openCoachAppearance;
    window.openCoachAppearance = function () {
      var r = oca.apply(this, arguments); tidy();
      var el = document.getElementById('coachAppearance'); if (el) el.scrollIntoView({ block: 'start' });
      return r;
    };
  }
  tidy();
})();
;window.__myfitFeatures++;

/* ===== produce.f159cb3fd9.js ===== */
/* MyFit 5.42.0 produce amounts.
   Recipes show fruit and vegetables as whole pieces too, for example
   "40 g, about ⅓ bell pepper". Sizes are typical medium pieces
   (the grocery list uses the same sizes). Works in grams and kitchen units. */
(function(){
  if(typeof recipeMeasure!=='function')return;
  // name: [grams per piece, singular, plural, whole-only?, prefix]
  var P={
    'onion':[110,'onion','onions'],
    'tomato':[120,'tomato','tomatoes'],
    'potato':[150,'potato','potatoes'],
    'sweet potato':[130,'sweet potato','sweet potatoes'],
    'bell pepper':[115,'bell pepper','bell peppers'],
    'cucumber':[300,'cucumber','cucumbers'],
    'carrots':[60,'carrot','carrots'],
    'carrot':[60,'carrot','carrots'],
    'zucchini':[180,'zucchini','zucchini'],
    'eggplant':[300,'eggplant','eggplants'],
    'broccoli':[200,'head of broccoli','heads of broccoli'],
    'cabbage':[700,'small head of cabbage','small heads of cabbage'],
    'cooked cabbage':[600,'small head of cabbage','small heads of cabbage'],
    'celery':[40,'celery stalk','celery stalks'],
    'mushrooms':[18,'mushroom','mushrooms',1],
    'garlic':[3,'garlic clove','garlic cloves',1],
    'green onion':[15,'green onion','green onions',1],
    'serrano pepper':[6,'serrano pepper','serrano peppers',1],
    'cilantro':[30,'bunch of cilantro','bunches of cilantro'],
    'parsley':[30,'bunch of parsley','bunches of parsley'],
    'dill':[20,'bunch of dill','bunches of dill'],
    'collard greens':[200,'bunch of collard greens','bunches of collard greens'],
    'banana':[118,'banana','bananas'],
    'apple':[182,'apple','apples'],
    'pear':[178,'pear','pears'],
    'orange':[131,'orange','oranges'],
    'peach':[150,'peach','peaches'],
    'mango':[200,'mango','mangoes'],
    'avocado':[140,'avocado','avocados'],
    'plantain':[175,'plantain','plantains'],
    'pineapple':[500,'small pineapple','small pineapples'],
    'lemon juice':[30,'lemon','lemons',0,'juice of '],
    'lime juice':[20,'lime','limes',0,'juice of '],
    /* 5.93.4: bread, tofu and other whole pieces (meat, fish and eggs are in polish.js) */
    'tofu':[350,'block of tofu','blocks of tofu'],
    'bread':[30,'slice of bread','slices of bread',1],
    'whole wheat toast':[30,'slice of toast','slices of toast',1],
    'tortilla':[30,'small tortilla','small tortillas',1],
    'pita':[60,'pita','pitas'],
    'burger bun':[60,'bun','buns',1],
    'hot dog bun':[50,'bun','buns',1],
    'kaiser roll':[57,'roll','rolls',1],
    'bagel':[100,'bagel','bagels'],
    'montreal bagel':[90,'bagel','bagels'],
    'english muffin':[57,'English muffin','English muffins'],
    'cheese slice':[20,'slice','slices',1],
    'falafel':[17,'falafel','falafel',1]
  };
  var FR=[[1/8,'⅛'],[1/4,'¼'],[1/3,'⅓'],[1/2,'½'],[2/3,'⅔'],[3/4,'¾']];
  function amount(q,whole){
    if(whole){var n=Math.max(1,Math.round(q));return [n,String(n)];}
    if(q<0.1)return null;
    var w=Math.floor(q), f=q-w, step=w>=1?[[0,''],[.5,'½'],[1,'']]:q<0.19?[[0,''],[1/8,'⅛'],[1/4,'¼']]:[[0,''],[1/4,'¼'],[1/2,'½'],[3/4,'¾'],[1,'']];
    var best=step.reduce(function(a,b){return Math.abs(f-b[0])<Math.abs(f-a[0])?b:a});
    if(best[0]===1){w+=1;best=[0,'']}
    if(!w&&!best[1])best=FR[0];
    var v=w+best[0];
    return [v,[w||'',best[1]].filter(Boolean).join(' ')];
  }
  function piece(name,g){
    var d=P[name]; if(!d||!(g>0))return null;
    var a=amount(g/d[0],d[3]); if(!a)return null;
    return (d[4]||'')+'about '+a[1]+' '+(a[0]>1?d[2]:d[1]);
  }
  var base=recipeMeasure;
  recipeMeasure=function(e,t,a){
    var p=piece(e,+t);
    if(!p)return base.apply(this,arguments);
    return a==='kitchen'?p:base.apply(this,arguments)+'\n'+p;
  };
  var st=document.createElement('style');
  st.textContent='#fullRecipe [data-recipe-grams]{white-space:pre-line;text-align:right;line-height:1.35}';
  document.head.appendChild(st);
  window.produce542={piece:piece};
})();
;window.__myfitFeatures++;

/* ===== speed.eac2e49e42.js ===== */
/* MyFit 5.42.0 speed layer.
   Changing the budget, diet or meal settings, or making a new week, re-scored every
   recipe hundreds of times (picks()). While one of those actions runs, the scored list
   is remembered and reused. It is forgotten as soon as anything is saved, when meal
   settings change, and when the action ends, so plans come out exactly the same. */
(function(){
  if(typeof picks!=='function'||typeof save!=='function')return;
  var depth=0, cache=new Map();
  var basePicks=picks;
  function key(e,t){
    var p='';try{p=JSON.stringify(S.prep||null)+'|'+(S.profile&&S.profile.coach||'')+'|'+(typeof mealBudget!=='undefined'?mealBudget:'')}catch(x){}
    return e+'|'+(t===undefined?'':t)+'|'+(typeof poolMode521!=='undefined'?poolMode521:'')+'|'+(typeof busyNow522!=='undefined'?busyNow522:'')+'|'+p;
  }
  picks=function(e,t){
    if(!depth)return basePicks.apply(this,arguments);
    var k=key(e,t), v=cache.get(k);
    if(!v){v=basePicks.apply(this,arguments);cache.set(k,v)}
    return v.map(function(o){return Object.assign({},o)});
  };
  function scoped(name){
    var f=window[name]; if(typeof f!=='function')return;
    window[name]=function(){
      if(!depth)cache.clear();
      depth++;
      try{return f.apply(this,arguments)}
      finally{depth--;if(!depth)cache.clear()}
    };
  }
  ['render','prepSet','regenerateWeek','generateThemedWeek','fitWeekToBudget516'].forEach(scoped);
  var baseSave=save; save=function(){cache.clear();return baseSave.apply(this,arguments)};
})();
;window.__myfitFeatures++;

/* ===== selfserve.abb7c7f172.js ===== */
/* MyFit 5.43.0: self-serve mode, part 1 (workouts).
   "How I use MyFit": Coached, Mix or Self-serve. In self-serve the user builds each weekday from MyFit's
   exercise list and templates (sets and reps), filtered by their gym equipment and movement limits.
   The live workout, history, Dashboard "Next up", reminders and Log past workout all read the user's days,
   because schedule(), exerciseList() and names[] are wrapped. Nothing is deleted when switching back.
   Data: S.self543 (per profile). Offline, no network. Large text, high contrast. */
(function () {
  "use strict";
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var J = function (v) { return E(JSON.stringify(v)); };

  /* ---------- exercise library: [name, group, gear needed ("" = none, "a+b" = both), default reps] ---------- */
  var GROUPS = ['Legs', 'Glutes & hamstrings', 'Chest', 'Back', 'Shoulders', 'Arms', 'Core', 'Full body', 'Cardio'];
  var LIB = [
    ['Barbell back squat', 0, 'barbell', '8'], ['Front squat', 0, 'barbell', '8'], ['Leg press', 0, 'legPress', '12'],
    ['Leg extension', 0, 'legExtension', '12'], ['Dumbbell goblet squat', 0, 'dumbbells', '10'], ['Kettlebell goblet squat', 0, 'kettlebell', '10'],
    ['Bodyweight squat', 0, '', '15'], ['Walking lunge', 0, 'dumbbells', '10/side'], ['Reverse lunge', 0, '', '10/side'],
    ['Bulgarian split squat', 0, 'dumbbells+bench', '8/side'], ['Dumbbell step-up', 0, 'dumbbells+bench', '10/side'],
    ['Band knee extension', 0, 'bands', '15'], ['Wall sit', 0, '', '30 sec'], ['Calf raise', 0, '', '15'], ['Seated calf raise', 0, 'dumbbells+bench', '15'],
    ['Hip thrust', 1, 'bench', '10'], ['Barbell hip thrust', 1, 'barbell+bench', '10'], ['Glute bridge', 1, '', '12'],
    ['Single-leg glute bridge', 1, '', '10/side'], ['Dumbbell Romanian deadlift', 1, 'dumbbells', '10'], ['Barbell Romanian deadlift', 1, 'barbell', '8'],
    ['Deadlift', 1, 'barbell', '5'], ['Kettlebell deadlift', 1, 'kettlebell', '10'], ['Kettlebell swing', 1, 'kettlebell', '15'],
    ['Seated hamstring curl', 1, 'legCurl', '12'], ['Standing band leg curl', 1, 'bands', '12/side'], ['Hamstring walkout', 1, '', '8'],
    ['Cable pull-through', 1, 'cable', '12'], ['Good morning', 1, 'barbell', '10'], ['Band lateral walk', 1, 'bands', '12/side'], ['Side-lying hip abduction', 1, '', '12/side'],
    ['Barbell bench press', 2, 'barbell+bench', '8'], ['Dumbbell bench press', 2, 'dumbbells+bench', '10'], ['Incline dumbbell press', 2, 'dumbbells+bench', '10'],
    ['Incline barbell press', 2, 'barbell+bench', '8'], ['Dumbbell floor press', 2, 'dumbbells', '10'], ['Push-up', 2, '', '10'], ['Incline push-up', 2, '', '12'],
    ['Decline push-up', 2, 'bench', '10'], ['Machine chest fly', 2, 'chestFly', '12'], ['Dumbbell fly', 2, 'dumbbells+bench', '12'], ['Cable crossover', 2, 'cable', '12'],
    ['Standing band chest press', 2, 'bands', '12'],
    ['Lat pulldown', 3, 'pulldown', '10'], ['Pull-up', 3, 'pullup', '6'], ['Chin-up', 3, 'pullup', '6'], ['Band pulldown', 3, 'bands', '12'],
    ['Chest-supported row', 3, 'dumbbells+bench', '10'], ['Dumbbell row', 3, 'dumbbells', '10/side'], ['Barbell row', 3, 'barbell', '8'],
    ['Kettlebell row', 3, 'kettlebell', '10/side'], ['Cable row', 3, 'cable', '12'], ['Resistance band row', 3, 'bands', '12'],
    ['Straight-arm pulldown', 3, 'cable', '12'], ['Face pull', 3, 'cable', '15'], ['Prone W raise', 3, '', '12'], ['Superman hold', 3, '', '20 sec'],
    ['Dumbbell shoulder press', 4, 'dumbbells', '10'], ['Barbell overhead press', 4, 'barbell', '8'], ['Kettlebell shoulder press', 4, 'kettlebell', '10/side'],
    ['Arnold press', 4, 'dumbbells', '10'], ['Band shoulder press', 4, 'bands', '12'], ['Pike push-up', 4, '', '8'], ['Lateral raise', 4, 'dumbbells', '15'],
    ['Band lateral raise', 4, 'bands', '15'], ['Cable lateral raise', 4, 'cable', '12/side'], ['Rear delt fly', 4, 'dumbbells', '15'],
    ['Band pull-apart', 4, 'bands', '15'], ['Prone T raise', 4, '', '12'],
    ['Biceps curl', 5, 'dumbbells', '12'], ['Hammer curl', 5, 'dumbbells', '12'], ['Concentration curl', 5, 'dumbbells', '10/side'], ['Barbell curl', 5, 'barbell', '10'],
    ['Cable curl', 5, 'cable', '12'], ['Band curl', 5, 'bands', '15'], ['Triceps pushdown', 5, 'cable', '12'], ['Overhead triceps extension', 5, 'dumbbells', '12'],
    ['Dumbbell skull crusher', 5, 'dumbbells+bench', '10'], ['Band triceps extension', 5, 'bands', '15'], ['Bench dip', 5, 'bench', '10'], ['Close-grip push-up', 5, '', '8'],
    ['Plank', 6, '', '30 sec'], ['Side plank', 6, '', '20 sec/side'], ['Dead bug', 6, '', '10/side'], ['Bird dog', 6, '', '8/side'], ['Crunch', 6, '', '15'],
    ['Bicycle crunch', 6, '', '12/side'], ['Reverse crunch', 6, '', '12'], ['Hollow hold', 6, '', '20 sec'], ['Russian twist', 6, '', '12/side'],
    ['Mountain climber', 6, '', '20 sec'], ['Hanging knee raise', 6, 'pullup', '10'], ['Cable crunch', 6, 'cable', '12'], ['Pallof press', 6, 'bands', '10/side'],
    ['Farmer carry', 6, 'dumbbells', '30 sec'],
    ['Burpee', 7, '', '8'], ['Jump squat', 7, '', '10'], ['Dumbbell thruster', 7, 'dumbbells', '10'], ['Dumbbell clean and press', 7, 'dumbbells', '8'],
    ['Kettlebell clean and press', 7, 'kettlebell', '8/side'], ['Jumping jacks', 7, '', '30 sec'],
    ['Treadmill run', 8, '', '20 min'], ['Incline treadmill walk', 8, '', '20 min'], ['Stationary bike', 8, '', '20 min'], ['Rowing machine', 8, '', '10 min'],
    ['Stair climber', 8, '', '15 min'], ['Elliptical', 8, '', '20 min'], ['Jump rope', 8, '', '60 sec'], ['Brisk walk', 8, '', '20 min'], ['March in place', 8, '', '5 min'],
    ['Machine chest press', 2, 'machines', '10'],
    ['Incline machine press', 2, 'machines', '10'],
    ['Decline barbell bench press', 2, 'barbell+bench', '8'],
    ['Decline dumbbell press', 2, 'dumbbells+bench', '10'],
    ['Incline dumbbell fly', 2, 'dumbbells+bench', '12'],
    ['Low-to-high cable fly', 2, 'cable', '12'],
    ['High-to-low cable fly', 2, 'cable', '12'],
    ['Smith machine bench press', 2, 'smith+bench', '8'],
    ['Dumbbell pullover', 2, 'dumbbells+bench', '12'],
    ['Parallel bar dip', 2, 'dip', '8'],
    ['Svend press', 2, 'barbell', '12'],
    ['Landmine press', 2, 'landmine', '10/side'],
    ['T-bar row', 3, 'landmine', '8'],
    ['Seated machine row', 3, 'machines', '10'],
    ['Single-arm cable row', 3, 'cable', '12/side'],
    ['Close-grip lat pulldown', 3, 'pulldown', '10'],
    ['Single-arm lat pulldown', 3, 'cable', '12/side'],
    ['Pendlay row', 3, 'barbell', '6'],
    ['Rack pull', 3, 'barbell', '5'],
    ['Inverted row', 3, 'smith', '10'],
    ['Assisted pull-up', 3, 'machines', '8'],
    ['Neutral-grip pull-up', 3, 'pullup', '6'],
    ['Seal row', 3, 'dumbbells+bench', '10'],
    ['Machine high row', 3, 'machines', '10'],
    ['Back extension', 3, 'machines', '12'],
    ['Renegade row', 3, 'dumbbells', '8/side'],
    ['Machine shoulder press', 4, 'machines', '10'],
    ['Smith machine overhead press', 4, 'smith', '8'],
    ['Push press', 4, 'barbell', '5'],
    ['Dumbbell front raise', 4, 'dumbbells', '12'],
    ['Cable front raise', 4, 'cable', '12'],
    ['Reverse pec deck', 4, 'chestFly', '15'],
    ['Cable rear delt fly', 4, 'cable', '15'],
    ['Upright row', 4, 'ezbar', '10'],
    ['Barbell shrug', 4, 'barbell', '12'],
    ['Dumbbell shrug', 4, 'dumbbells', '12'],
    ['Incline Y raise', 4, 'dumbbells+bench', '12'],
    ['Preacher curl', 5, 'ezbar+bench', '10'],
    ['EZ-bar curl', 5, 'ezbar', '10'],
    ['Incline dumbbell curl', 5, 'dumbbells+bench', '10'],
    ['Spider curl', 5, 'dumbbells+bench', '12'],
    ['Rope hammer curl', 5, 'cable', '12'],
    ['Reverse curl', 5, 'ezbar', '12'],
    ['Cable overhead triceps extension', 5, 'cable', '12'],
    ['Rope triceps pushdown', 5, 'cable', '12'],
    ['Close-grip bench press', 5, 'barbell+bench', '8'],
    ['EZ-bar skull crusher', 5, 'ezbar+bench', '10'],
    ['Dumbbell kickback', 5, 'dumbbells+bench', '12/side'],
    ['Single-arm cable pushdown', 5, 'cable', '12/side'],
    ['Machine biceps curl', 5, 'machines', '12'],
    ['Wrist curl', 5, 'dumbbells', '15'],
    ['Hack squat', 0, 'machines', '8'],
    ['Smith machine squat', 0, 'smith', '8'],
    ['Box squat', 0, 'barbell+bench', '5'],
    ['Pause squat', 0, 'barbell', '5'],
    ['Sissy squat', 0, '', '12'],
    ['Leg press calf raise', 0, 'legPress', '15'],
    ['Single-leg leg press', 0, 'legPress', '10/side'],
    ['Lateral lunge', 0, '', '10/side'],
    ['Curtsy lunge', 0, '', '10/side'],
    ['Barbell lunge', 0, 'barbell', '8/side'],
    ['Standing machine calf raise', 0, 'machines', '12'],
    ['Cossack squat', 0, '', '8/side'],
    ['Heel-elevated goblet squat', 0, 'dumbbells', '12'],
    ['Dumbbell split squat', 0, 'dumbbells', '10/side'],
    ['Lying leg curl', 1, 'legCurl', '12'],
    ['Nordic hamstring curl', 1, 'bench', '5'],
    ['Single-leg Romanian deadlift', 1, 'dumbbells', '10/side'],
    ['Sumo deadlift', 1, 'barbell', '5'],
    ['Trap bar deadlift', 1, 'trapbar', '6'],
    ['Cable glute kickback', 1, 'cable', '12/side'],
    ['Hip abduction machine', 1, 'machines', '15'],
    ['Hip adduction machine', 1, 'machines', '15'],
    ['Frog pump', 1, '', '20'],
    ['Reverse hyperextension', 1, 'bench', '12'],
    ['Stiff-leg deadlift', 1, 'barbell', '10'],
    ['Hanging leg raise', 6, 'pullup', '10'],
    ['Ab wheel rollout', 6, 'condition', '10'],
    ['Cable woodchop', 6, 'cable', '12/side'],
    ['Decline sit-up', 6, 'bench', '12'],
    ['Toes-to-bar', 6, 'pullup', '8'],
    ['Suitcase carry', 6, 'dumbbells', '30 sec/side'],
    ['Landmine rotation', 6, 'landmine', '8/side'],
    ['V-up', 6, '', '12'],
    ['Flutter kicks', 6, '', '30 sec'],
    ['Copenhagen plank', 6, 'bench', '20 sec/side'],
    ['Stir the pot', 6, 'condition', '8/side'],
    ['Weighted plank', 6, 'barbell', '30 sec'],
    ['Power clean', 7, 'barbell', '3'],
    ['Hang clean', 7, 'barbell', '4'],
    ['Kettlebell snatch', 7, 'kettlebell', '8/side'],
    ['Turkish get-up', 7, 'kettlebell', '3/side'],
    ['Sled push', 7, 'sled', '20 m'],
    ['Sled pull', 7, 'sled', '20 m'],
    ['Battle ropes', 7, 'condition', '30 sec'],
    ['Box jump', 7, 'condition', '5'],
    ['Wall ball', 7, 'condition', '12'],
    ['Medicine ball slam', 7, 'condition', '10'],
    ['Air bike sprint', 8, 'condition', '20 sec'],
    ['Ski erg', 8, 'condition', '1 min']
  ];
  /* ---------- 5.56: more equipment choices in My Gym (the form lists equipmentNames) ---------- */
  var NEWGEAR = { smith: 'Smith machine', machines: 'Other machines (press, row, hack squat, hip, calf)', ezbar: 'EZ-bar', trapbar: 'Trap bar', landmine: 'Landmine', dip: 'Dip bars', sled: 'Sled and turf', condition: 'Conditioning gear (box, ropes, med ball, ab wheel, air bike, ski erg)', cardio: 'Cardio machine (bike, treadmill, rower, elliptical)' };
    if (!Object.hasOwn(equipmentNames, 'pool')) equipmentNames.pool = 'Pool access (swimming)'; // 7.41.0 ticked by hand; no preset adds it
  try {
    var OLD = Object.keys(equipmentNames).slice();
    Object.keys(NEWGEAR).forEach(function (k) { if (!Object.hasOwn(equipmentNames, k)) equipmentNames[k] = NEWGEAR[k]; });
    if (trainingLocations && trainingLocations.gym) Object.keys(NEWGEAR).forEach(function (k) { if (trainingLocations.gym[1].indexOf(k) < 0) trainingLocations.gym[1].push(k); });
    /* someone who already ticked every piece of equipment at a full gym gets the new ones too, once */
    if (typeof S !== 'undefined' && S && S.profile && !S.gear556) {
      var te = S.profile.trainingEquipment;
      if (te && te.location === 'gym' && Array.isArray(te.gear) && OLD.every(function (k) { return te.gear.indexOf(k) >= 0; })) Object.keys(NEWGEAR).forEach(function (k) { if (te.gear.indexOf(k) < 0) te.gear.push(k); });
      S.gear556 = 1; try { save(); } catch (e) { }
    }
  } catch (e) { }

  var BY = {}; LIB.forEach(function (x) { BY[x[0].toLowerCase()] = x; });
  // 5.56.1: every library move gets a "How to do it" line and a video link (YouTube search, opens only on tap).
  try {
    var TIP = ['Brace your core, keep your knees in line with your toes, and control the way down.',
      'Hinge at the hips with a flat back and drive through your heels.',
      'Keep your shoulder blades back and down, and lower the weight under control.',
      'Lead with your elbows, squeeze your shoulder blades, and avoid swinging.',
      'Keep your ribs down and press or raise without arching your lower back.',
      'Keep your elbows still and move only at the joint you are training.',
      'Brace as if about to be poked in the stomach and keep breathing.',
      'Move fast but stay in control, and stop the set when your form slips.',
      'Start easy for a few minutes, then build to a pace you can hold.'];
    LIB.forEach(function (x) {
      var n = x[0];
      if (typeof exerciseExamples !== 'undefined' && !exerciseExamples.has(n)) exerciseExamples.set(n, TIP[x[1]] || TIP[6]);
      if (typeof exerciseVideoGuides !== 'undefined' && !exerciseVideoGuides.has(n)) exerciseVideoGuides.set(n, ['YouTube search', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('how to do ' + n + ' exercise proper form')]);
    });
  } catch (e) { }

  /* ---------- day templates (sets|reps) ---------- */
  var DT = {
    'Leg day': ['Barbell back squat|4|8', 'Dumbbell Romanian deadlift|3|10', 'Leg press|3|12', 'Walking lunge|3|10/side', 'Leg extension|3|12', 'Calf raise|3|15'],
    'Push day': ['Barbell bench press|4|8', 'Incline dumbbell press|3|10', 'Dumbbell shoulder press|3|10', 'Lateral raise|3|15', 'Triceps pushdown|3|12'],
    'Pull day': ['Lat pulldown|4|10', 'Chest-supported row|3|10', 'Cable row|3|12', 'Face pull|3|15', 'Biceps curl|3|12', 'Hammer curl|2|12'],
    'Upper body': ['Dumbbell bench press|3|10', 'Lat pulldown|3|10', 'Dumbbell shoulder press|3|10', 'Dumbbell row|3|10/side', 'Biceps curl|2|12', 'Triceps pushdown|2|12'],
    'Lower body': ['Dumbbell goblet squat|3|10', 'Dumbbell Romanian deadlift|3|10', 'Reverse lunge|3|10/side', 'Hip thrust|3|12', 'Calf raise|3|15', 'Plank|2|30 sec'],
    'Full body': ['Dumbbell goblet squat|3|10', 'Push-up|3|10', 'Dumbbell row|3|10/side', 'Glute bridge|3|12', 'Dumbbell shoulder press|2|10', 'Plank|2|30 sec'],
    'Glutes & hamstrings': ['Hip thrust|4|10', 'Dumbbell Romanian deadlift|3|10', 'Bulgarian split squat|3|8/side', 'Seated hamstring curl|3|12', 'Band lateral walk|2|12/side'],
    'Chest & triceps': ['Barbell bench press|4|8', 'Incline dumbbell press|3|10', 'Machine chest fly|3|12', 'Triceps pushdown|3|12', 'Overhead triceps extension|3|12', 'Bench dip|2|10'],
    'Back & biceps': ['Pull-up|3|6', 'Lat pulldown|3|10', 'Barbell row|3|8', 'Cable row|3|12', 'Biceps curl|3|12', 'Hammer curl|2|12'],
    'Shoulders': ['Barbell overhead press|4|8', 'Dumbbell shoulder press|3|10', 'Lateral raise|3|15', 'Rear delt fly|3|15', 'Face pull|3|15'],
    'Chest & back': ['Dumbbell bench press|4|10', 'Lat pulldown|4|10', 'Incline dumbbell press|3|10', 'Cable row|3|12', 'Dumbbell fly|2|12'],
    'Shoulders & arms': ['Dumbbell shoulder press|4|10', 'Lateral raise|3|15', 'Rear delt fly|3|15', 'Biceps curl|3|12', 'Overhead triceps extension|3|12', 'Hammer curl|2|12'],
    'Arms & abs': ['Biceps curl|3|12', 'Triceps pushdown|3|12', 'Hammer curl|3|12', 'Overhead triceps extension|3|12', 'Crunch|3|15', 'Plank|3|30 sec'],
    'Core': ['Dead bug|3|10/side', 'Plank|3|30 sec', 'Side plank|2|20 sec/side', 'Bird dog|3|8/side', 'Bicycle crunch|3|12/side'],
    'Home, no equipment': ['Bodyweight squat|3|15', 'Push-up|3|10', 'Reverse lunge|3|10/side', 'Glute bridge|3|12', 'Prone W raise|3|12', 'Plank|3|30 sec', 'Mountain climber|2|20 sec']
  };
  /* week templates: S = strength day (template name), C = cardio and stretch, R = rest */
  var WT = {
    'Push / Pull / Legs': ['S:Push day', 'S:Pull day', 'S:Leg day', 'C', 'S:Upper body', 'S:Lower body', 'R'],
    'Upper / Lower (4 days)': ['S:Upper body', 'S:Lower body', 'C', 'S:Upper body', 'S:Lower body', 'C', 'R'],
    'Full body (3 days)': ['S:Full body', 'C', 'S:Full body', 'R', 'S:Full body', 'C', 'R'],
    'Body-part split (5 days)': ['S:Chest & back', 'S:Leg day', 'C', 'S:Shoulders & arms', 'S:Glutes & hamstrings', 'S:Core', 'R'],
    'Home, no equipment (3 days)': ['S:Home, no equipment', 'C', 'S:Home, no equipment', 'R', 'S:Home, no equipment', 'C', 'R']
  };

  /* ---------- state ---------- */
  function st() { if (typeof S === 'undefined' || !S) return {}; S.self543 = S.self543 || {}; return S.self543; }
  function has() { return typeof S !== 'undefined' && !!S && !!S.self543; }
  function wkOn() { return has() && S.self543.wk === 1 && Array.isArray(S.self543.days); }
  function mode() { var s = has() ? S.self543 : {}; return s.wk && s.food ? 'self' : s.wk || s.food ? 'mix' : 'coach'; }
  function sv() { try { save(); } catch (e) { } }
  function key(i) { return 'ss' + i; }
  function dayOf(i) { var d = st().days && st().days[i]; return d || { t: 'R', n: 'Rest', m: [] }; }

  /* ---------- gym filter ---------- */
  function gear() { try { return new Set(trainingEquipment().gear || []); } catch (e) { return new Set(); } }
  function limits() { try { return effectiveGymRestrictions(trainingEquipment()); } catch (e) { return []; } }
  function gearOk(req, g) { return !req || req.split('+').every(function (x) { return g.has(x); }); }
  function moveOk(name, g, rs) {
    var x = BY[String(name).toLowerCase()];
    if (x && !gearOk(x[2], g)) return false;
    try { return gymAllows(name, rs); } catch (e) { return true; }
  }
  function gearLabel(req) {
    if (!req) return 'No equipment';
    var SH = { machines: 'Machine', condition: 'Conditioning gear', sled: 'Sled', bench: 'Bench' }; return req.split('+').map(function (k) { try { return SH[k] || equipmentNames[k] || k; } catch (e) { return k; } }).join(' + ');
  }
  /* swap a template move the gym cannot do for one it can, same muscle group */
  function fit(row, g, rs, used) {
    var p = row.split('|'), n = p[0];
    if (moveOk(n, g, rs)) return row;
    try {
      var alts = exerciseAlternatives[n] || [];
      for (var i = 1; i < alts.length; i++) { var a = alts[i]; if (gearOk(a[0], g) && a[1] && moveOk(a[1], g, rs) && used.indexOf(a[1]) < 0) return [a[1], p[1], p[2]].join('|'); }
    } catch (e) { }
    var x = BY[n.toLowerCase()];
    if (x) {
      var c = LIB.filter(function (y) { return y[1] === x[1] && y[0] !== n && used.indexOf(y[0]) < 0 && moveOk(y[0], g, rs); });
      if (c.length) return [c[0][0], p[1], /sec/.test(p[2]) === /sec/.test(c[0][3]) ? p[2] : c[0][3]].join('|');
    }
    return null;
  }
  function fitList(rows) {
    var g = gear(), rs = limits(), out = [], sw = 0;
    rows.forEach(function (r) { var f = fit(r, g, rs, out.map(function (z) { return z.split('|')[0]; })); if (f) { if (f !== r) sw++; out.push(f); } else sw++; });
    return { m: out, swapped: sw };
  }

  /* ---------- wrap the app's plan so everything follows the user's days ---------- */
  function selfSchedule() { var out = []; for (var i = 0; i < 7; i++) { var d = dayOf(i); out.push(d.t === 'S' && d.m.length ? key(i) : d.t === 'C' ? 'mobility' : 'rest'); } return out; }
  var _sched = schedule;
  schedule = function () { return wkOn() ? selfSchedule() : _sched.apply(this, arguments); };
  if (typeof window.__schedule537 === 'function') {
    var _s537 = window.__schedule537;
    window.__schedule537 = function () { return wkOn() ? selfSchedule() : _s537.apply(this, arguments); };
  }
  var _exl = exerciseList;
  exerciseList = function (k) {
    var m = /^ss([0-6])$/.exec(k);
    if (m) { var d = has() && S.self543.days ? S.self543.days[+m[1]] : null; return d && d.m ? d.m.slice() : []; }
    return _exl.apply(this, arguments);
  };
  function syncNames() {
    try {
      for (var i = 0; i < 7; i++) {
        var d = wkOn() && S.self543.days[i];
        if (d && d.t === 'S') { names[key(i)] = d.n || FULL[i] + ' workout'; ex[key(i)] = d.m.slice(); }
        else { delete names[key(i)]; delete ex[key(i)]; }
      }
    } catch (e) { }
  }

  /* ---------- copy the coach's current week (so self-serve never starts blank) ---------- */
  function coachWeek() {
    var s = st(), was = s.wk, out = [];
    s.wk = 0;
    try {
      var sc = schedule();
      for (var i = 0; i < 7; i++) {
        var k = sc[i];
        if (k === 'rest') out.push({ t: 'R', n: 'Rest', m: [] });
        else if (k === 'mobility') out.push({ t: 'C', n: 'Cardio and stretch', m: [] });
        else {
          var l = []; try { l = window.shortday728 ? shortday728.on(i, function () { return exerciseList(k); }) : exerciseList(k); } catch (e) { }
          l = (Array.isArray(l) ? l : []).filter(function (r) { return typeof r === 'string' && r.split('|').length >= 3; });
          out.push({ t: 'S', n: (names[k] || 'Workout'), m: l.slice(0, 12) });
        }
      }
    } catch (e) { out = WT['Full body (3 days)'].map(slot); }
    s.wk = was;
    return out;
  }
  function slot(c) {
    if (c === 'R') return { t: 'R', n: 'Rest', m: [] };
    if (c === 'C') return { t: 'C', n: 'Cardio and stretch', m: [] };
    var nm = c.slice(2); return { t: 'S', n: nm, m: fitList(DT[nm] || []).m };
  }

  /* ---------- switching modes ---------- */
  function setMode(wk, food) {
    var s = st();
    if (wk && !s.days) s.days = coachWeek();
    s.wk = wk ? 1 : 0; s.food = food ? 1 : 0; s.asked = 1;
    syncNames(); sv();
  }

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.ss543 h3{font-size:22px;margin:0 0 6px}.ss543 small,.sh543 small{color:var(--k-c5d6c9,#c5d6c9);font-size:15px}' +
    '.ss543 .dy{display:flex;align-items:center;gap:12px;width:100%;background:transparent;color:var(--k-eef5ef,#eef5ef);border:0;border-bottom:1px solid var(--k-35463b,#35463b);border-radius:0;padding:14px 2px;text-align:left;font-size:18px;font-weight:600;min-height:56px}' +
    '.ss543 .dy:last-of-type{border-bottom:0}.ss543 .dy .d{width:44px;font-weight:800;color:var(--k-a5ef91,#a5ef91)}.ss543 .dy .t{flex:1}.ss543 .dy .t small{display:block;font-weight:500}.ss543 .dy.now{background:var(--k-223329,#223329);border-radius:12px;padding-left:8px}' +
    '.ss543 .dy .ar{font-size:24px;color:var(--k-c5d6c9,#c5d6c9)}.b543{display:block;width:100%;min-height:52px;font-size:18px;margin:8px 0}' +
    '.seg543{display:flex;gap:8px;margin:10px 0}.seg543 button{flex:1;min-height:52px;font-size:17px;background:var(--k-304238,#304238);color:var(--k-eef5ef,#eef5ef)}.seg543 button.on{background:var(--k-a5ef91,#a5ef91);color:var(--k-142019,#142019)}' +
    '.ch543{display:inline-block;min-height:46px;border-radius:24px;padding:10px 16px;margin:4px 6px 4px 0;font-size:16px;font-weight:700;background:var(--k-304238,#304238);color:var(--k-eef5ef,#eef5ef);border:1px solid var(--k-42564a,#42564a)}.ch543.on{background:var(--k-a5ef91,#a5ef91);color:var(--k-142019,#142019);border-color:var(--k-a5ef91,#a5ef91)}' +
    '.sh543{font-size:17px}.sh543 h2{font-size:24px;margin:4px 0 8px}.sh543 h3{font-size:19px;margin:16px 0 6px}' +
    '.mv543{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-42564a,#42564a);border-radius:16px;padding:12px;margin:10px 0}.mv543 .nm{font-size:19px;font-weight:800}' +
    '.mv543 .rw{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px}.mv543 .rw>span{font-size:17px}' +
    '.st543{display:flex;align-items:center;gap:6px}.st543 button{width:48px;min-height:48px;padding:0;font-size:24px;background:var(--k-304238,#304238);color:var(--k-eef5ef,#eef5ef)}.st543 b{min-width:36px;text-align:center;font-size:22px}' +
    '.st543 input{width:110px;margin:0;font-size:19px;text-align:center;font-weight:700}.mv543 .ac{display:flex;gap:8px;margin-top:10px}.mv543 .ac button{flex:1;min-height:46px;background:var(--k-304238,#304238);color:var(--k-eef5ef,#eef5ef);font-size:16px}' +
    '.pk543{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;background:transparent;color:var(--k-eef5ef,#eef5ef);border:0;border-bottom:1px solid var(--k-35463b,#35463b);border-radius:0;padding:12px 2px;text-align:left;font-size:18px;min-height:58px}' +
    '.pk543 small{display:block;font-weight:400}.pk543 .tg{background:var(--k-a5ef91,#a5ef91);color:var(--k-142019,#142019);border-radius:10px;padding:6px 12px;font-weight:800;font-size:16px;white-space:nowrap}.pk543 .tg.done{background:transparent;color:var(--k-a5ef91,#a5ef91)}.pk543.no{opacity:.6}' +
    '.say543{background:var(--k-223329,#223329);border:1px solid var(--k-42564a,#42564a);border-radius:14px;padding:12px;margin:10px 0;font-size:17px}.ask543 h3{font-size:21px}.ask543 p{font-size:17px}' +
    '.card554{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-2d3d33,#2d3d33);border-radius:18px;padding:14px;margin:12px 0}.card554 h3{font-size:22px;margin:0 0 10px}' +
    '.strip554{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.strip554 button{background:var(--k-22302a,#22302a)!important;border:2px solid transparent!important;border-radius:12px!important;padding:7px 0!important;min-height:62px!important;min-width:0!important;width:100%;margin:0!important;color:var(--k-c5d6c9,#c5d6c9)!important;font-size:12px!important;letter-spacing:-.2px;font-weight:600;text-align:center;line-height:1.25;overflow:hidden;white-space:nowrap}' +
    '.strip554 button b{display:block;font-size:15px;color:var(--k-eef5ef,#eef5ef)}.strip554 button.off{opacity:.7}.strip554 button.on{border-color:var(--k-a5ef91,#a5ef91)!important;opacity:1}' +
    '.hint554{color:var(--k-c5d6c9,#c5d6c9);font-size:16px;margin:10px 0 4px}.lnk554{background:transparent;color:var(--k-a5ef91,#a5ef91);border:0;font-size:17px;font-weight:800;padding:10px 0;min-height:44px;text-align:left;width:100%}.lnk554.in{display:inline;width:auto;padding:0;font-size:15px;min-height:0}' +
    '.step554{color:var(--k-a5ef91,#a5ef91);font-weight:800;font-size:14px;letter-spacing:.5px;margin:0}.b554 h3{font-size:19px;margin:16px 0 8px}.num554{min-width:56px;font-size:19px}' +
    '.sp554{display:flex;gap:12px;align-items:center;width:100%;background:var(--k-1b2721,#1b2721);border:2px solid var(--k-2d3d33,#2d3d33);border-radius:16px;padding:10px;margin:8px 0;text-align:left;color:var(--k-eef5ef,#eef5ef)}.sp554.on{border-color:var(--k-a5ef91,#a5ef91)}' +
    '.sp554 .im,.ex554 .im{width:70px;height:70px;object-fit:cover;border-radius:12px;flex:none}.sp554 b{font-size:18px;display:block}.sp554 small{font-size:15px;color:var(--k-c5d6c9,#c5d6c9)}' +
    '.ph554{display:flex;align-items:center;justify-content:center;background:var(--k-22302a,#22302a);font-size:32px}.dt554{font-size:21px!important}' +
    '.ex554{display:flex;gap:12px;background:var(--k-1b2721,#1b2721);border:1px solid var(--k-2d3d33,#2d3d33);border-radius:16px;padding:10px;margin:10px 0}.ex554 .bd{flex:1;min-width:0}.ex554 .nm{font-size:18px;font-weight:800}' +
    '.ln554{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;font-size:17px;color:var(--k-c5d6c9,#c5d6c9)}.ln554 input{width:110px;margin:0;font-size:19px;text-align:center;font-weight:700;min-height:48px}.ex554 .st543 button{width:46px;min-height:46px}.ex554 .ac{display:flex;gap:6px;margin-top:8px}.ex554 .ac button{flex:1;min-height:44px;background:var(--k-304238,#304238);color:var(--k-eef5ef,#eef5ef);font-size:16px;padding:0 4px;white-space:nowrap}' +
    '.add554{font-size:19px!important;min-height:56px!important}.mo554{margin:10px 0}.mo554 summary{font-size:17px;font-weight:800;color:var(--k-a5ef91,#a5ef91);padding:10px 0;cursor:pointer}' +
    '.q554{width:100%;box-sizing:border-box;min-height:52px;font-size:18px;margin:4px 0 8px}.gr554{margin-bottom:4px}' +
    '.grid554{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}.pc554{display:block;background:var(--k-1b2721,#1b2721);border:2px solid var(--k-2d3d33,#2d3d33);border-radius:16px;overflow:hidden;padding:0;text-align:left;color:var(--k-eef5ef,#eef5ef)}' +
    '.pc554[hidden]{display:none}.pc554.on{border-color:var(--k-a5ef91,#a5ef91)}.pc554.no{opacity:.55}.pc554 .im{width:100%;height:104px;object-fit:cover;display:flex;border-radius:0}.pc554 .t{display:block;padding:8px 10px 10px}.pc554 b{font-size:16px;display:block;line-height:1.2}.pc554 small{display:block;color:var(--k-c5d6c9,#c5d6c9);font-size:14px;margin-top:2px}' +
    '.pc554 .tg{display:inline-block;margin-top:7px;background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714);border-radius:10px;padding:6px 12px;font-size:15px;font-weight:800}.pc554.on .tg{background:var(--k-304238,#304238);color:var(--k-a5ef91,#a5ef91)}' +
    '.sh543 input[type=text]{font-size:18px}.sh543 select{font-size:18px;min-height:50px}';
  document.head.appendChild(css);

  /* ---------- Workout tab: "My week" strip, right under Today's workout (5.54) ---------- */
  function todayIdx() { var d; try { d = new Date(day() + 'T12:00:00'); } catch (e) { d = new Date(); } return (d.getDay() + 6) % 7; }
  function shortName(d) {
    if (d.t === 'R') return 'Rest'; if (d.t === 'C') return 'Cardio';
    var n = String(d.n || 'Workout').replace(/\s*(day|workout)$/i, '').replace(/^(Upper|Lower) body$/i, '$1');
    var w = n.split(/[\s&,/·]+/).filter(Boolean)[0] || 'Lift';
    var A = { shoulders: 'Shldr', hamstrings: 'Hams', triceps: 'Tris', workout: 'Lift' }; return A[w.toLowerCase()] || (w.length > 7 ? w.slice(0, 5) : w);
  }
  function strip(days, on, fn) {
    var h = '<div class="strip554">';
    for (var i = 0; i < 7; i++) { var d = days[i] || { t: 'R' }; h += '<button class="' + (i === on ? 'on ' : '') + (d.t !== 'S' ? 'off' : '') + '" onclick="' + fn + '(' + i + ')" aria-label="' + FULL[i] + '"><b>' + DAYS[i] + '</b>' + E(shortName(d)) + '</button>'; }
    return h + '</div>';
  }
  function weekCard() {
    var ti = todayIdx(), days = []; for (var i = 0; i < 7; i++) days.push(dayOf(i));
    var h = '<h3>My week</h3>' + strip(days, ti, 'self543.edit') + '<p class="hint554">Tap a day to change it.</p>';
    h += '<button class="b543 alt" onclick="self543.edit(' + ti + ')">✏️ Edit my week</button>';
    h += '<button class="lnk554" onclick="self543.build()">Start over from a template ›</button>';
    h += '<small>Your gym: ' + E(gymText()) + '. Moves are filtered to fit it. <button class="lnk554 in" onclick="profileSection598(\'Gym\')">Change my gym ›</button></small>';
    return h;
  }
  function coachCard() {
    return '<h3>Build my own workout</h3><p class="hint554">Pick your days, a split and your own exercises. Your coach\'s plan stays saved if you switch back.</p>' +
      '<button class="b543" onclick="self543.build()">🏗️ Build my own workout</button>';
  }
  function gymText() { try { var t = trainingEquipment(), g = t.gear || []; return (trainingLocations[t.location] ? trainingLocations[t.location][0] : 'My gym') + ' · ' + (g.length ? g.length + ' kinds of equipment' : 'bodyweight only'); } catch (e) { return 'My gym'; } }
  function placeCard() {
    var app = document.getElementById('app'); if (!app || tab !== 'Workout') return;
    try { if (typeof entryMode !== 'undefined' && entryMode) return; } catch (e) { }
    var card = app.querySelector(':scope > .ss543');
    if (!card) { card = document.createElement('div'); card.className = 'ss543 card554'; }
    var today = app.querySelector(':scope > .wo-today'), wk = app.querySelector(':scope > .wk538');
    var where = today || wk;
    if (where) { if (today) { if (today.nextElementSibling !== card) today.after(card); } else if (wk.previousElementSibling !== card) wk.before(card); }
    else if (!card.parentNode) app.prepend(card);
    var html = wkOn() ? weekCard() : coachCard();
    if (card.__h !== html) { card.innerHTML = html; card.__h = html; }
    if (wkOn()) {
      var td = dayOf(todayIdx()), dt = app.querySelector('.wo-today .wo-day');
      var want = FULL[todayIdx()] + ' · ' + (td.t === 'S' ? (td.n || 'Workout') : td.t === 'C' ? 'Cardio and stretch' : 'Rest day');
      if (dt && dt.textContent !== want) dt.textContent = want;
    }
    var link = app.querySelector('.wo-link');
    if (link && !link.__r554) { link.__r554 = 1; var b = link.querySelector('b'), s = link.querySelector('small'); if (b) b.textContent = 'Training goals and weekly mix'; if (s) s.textContent = 'What your coach plans around'; }
  }
  function decorateWorkout(app) {
    if (wkOn()) {
      var wk = app.querySelector('.wk538');
      if (wk && !wk.__ss543) {
        wk.__ss543 = 1;
        wk.querySelectorAll('.d537,.more538').forEach(function (x) { x.remove(); });
        var h3 = wk.querySelector('h3'); if (h3) h3.textContent = 'Cardio and stretch';
      }
    }
    placeCard();
    /* the picture layout loads after this file and rebuilds the top of the tab: place the card again after it */
    Promise.resolve().then(function () { try { busy = true; placeCard(); } catch (e) { } finally { if (obs) obs.takeRecords(); busy = false; } });
  }

  /* ---------- Build my workout: step 1 (who plans, days, split) ---------- */
  var SPLITS = [
    ['body', 'Body-part split', 'Chest & triceps · Back & biceps · Legs · Shoulders', 'Barbell bench press', ['Chest & triceps', 'Back & biceps', 'Leg day', 'Shoulders', 'Glutes & hamstrings', 'Arms & abs']],
    ['ppl', 'Push · Pull · Legs', 'The classic gym split', 'Barbell back squat', ['Push day', 'Pull day', 'Leg day']],
    ['ul', 'Upper · Lower', 'Each muscle twice a week', 'Lat pulldown', ['Upper body', 'Lower body']],
    ['full', 'Full body', 'Every session works everything', 'Deadlift', ['Full body']],
    ['coach', "Copy my coach's week", "Your coach's days and moves, ready to change", 'Dumbbell shoulder press', null],
    ['blank', 'Start blank', "I'll pick every exercise", '', null]
  ];
  var SLOTS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
  var b0 = null;
  function build() {
    var s = st(), n = 0; (s.days || []).forEach(function (d) { if (d && d.t === 'S') n++; });
    b0 = { wk: 1, n: Math.min(6, Math.max(2, n || 4)), sp: 'body' };
    drawBuild();
  }
  function photo(n, cls) { var u = null; try { u = window.visualMovementPhoto && window.visualMovementPhoto(n); } catch (e) { } return u ? '<img class="' + cls + '" src="' + E(u) + '" alt="" loading="lazy">' : '<span class="' + cls + ' ph554">' + (/run|bike|row|walk|stair|ellip|rope|cardio/i.test(n) ? '🏃' : n ? '🏋️' : '✏️') + '</span>'; }
  function drawBuild() {
    var s = st(), h = '<div class="sh543 b554"><p class="step554">BUILD MY WORKOUT · STEP 1 OF 2</p><h2>Build my workout</h2>';
    h += '<h3>Who plans your workouts?</h3><div class="seg543"><button class="' + (b0.wk ? '' : 'on') + '" onclick="self543.b(\'wk\',0)">Coach plans</button><button class="' + (b0.wk ? 'on' : '') + '" onclick="self543.b(\'wk\',1)">I build my own</button></div>';
    if (!b0.wk) {
      h += '<p>Your coach plans your days and exercises. Anything you built stays saved for later.</p><button class="b543" onclick="self543.bDone()">' + (wkOn() ? 'Switch back to my coach' : 'Keep my coach\'s plan') + '</button><button class="b543 alt" onclick="closeSheet517()">Cancel</button></div>';
      return sheet517(h);
    }
    h += '<h3>How many days a week?</h3><div>' + [2, 3, 4, 5, 6].map(function (n) { return '<button class="ch543 num554' + (b0.n === n ? ' on' : '') + '" onclick="self543.b(\'n\',' + n + ')">' + n + '</button>'; }).join('') + '</div>';
    h += '<h3>Pick a starting point</h3>';
    SPLITS.forEach(function (x) {
      var sub = x[2]; if (x[4]) sub = SLOTS[b0.n].map(function (_, k) { return x[4][k % x[4].length]; }).join(' · ');
      h += '<button class="sp554' + (b0.sp === x[0] ? ' on' : '') + '" onclick="self543.b(\'sp\',\'' + x[0] + '\')">' + photo(x[3], 'im') + '<span><b>' + E(x[1]) + '</b><small>' + E(sub) + '</small></span></button>';
    });
    if (s.days && wkOn()) h += '<p class="hint554">This replaces your current week. To change one day instead, close this and tap the day.</p>';
    h += '<button class="b543" onclick="self543.bNext()">Next: check my days ›</button><button class="b543 alt" onclick="closeSheet517()">Cancel</button></div>';
    sheet517(h);
  }
  function makeWeek() {
    var x = SPLITS.filter(function (z) { return z[0] === b0.sp; })[0] || SPLITS[0];
    if (x[0] === 'coach') return coachWeek();
    var on = SLOTS[b0.n], w = [], k = 0, cardio = 0;
    for (var i = 0; i < 7; i++) {
      if (on.indexOf(i) >= 0) {
        if (x[0] === 'blank') w.push({ t: 'S', n: FULL[i] + ' workout', m: [] });
        else { var nm = x[4][k % x[4].length]; w.push({ t: 'S', n: nm, m: fitList(DT[nm] || []).m }); }
        k++;
      } else if (!cardio && b0.n <= 5 && i < 6) { cardio = 1; w.push({ t: 'C', n: 'Cardio and stretch', m: [] }); }
      else w.push({ t: 'R', n: 'Rest', m: [] });
    }
    return w;
  }

  /* ---------- step 2: the week, one day at a time ---------- */
  var cur = null; /* {w: 7 working days, i: day shown, f: picker filter, step} */
  function copyWeek() { var w = []; for (var i = 0; i < 7; i++) { var d = dayOf(i); w.push({ t: d.t, n: d.n, m: (d.m || []).slice() }); } return w; }
  function edit(i) { var s = st(); if (!s.days) s.days = coachWeek(); cur = { w: copyWeek(), i: +i || 0, step: 0 }; drawEdit(); }
  function D() { return cur.w[cur.i]; }
  function drawEdit() {
    var d = D(), i = cur.i, h = '<div class="sh543 b554">' + (cur.step ? '<p class="step554">BUILD MY WORKOUT · STEP 2 OF 2</p>' : '') + '<h2>My week</h2>';
    h += strip(cur.w, i, 'self543.day');
    h += '<h3 class="dt554">' + FULL[i] + (d.t === 'S' ? ' · ' + E(d.n || 'Workout') : d.t === 'C' ? ' · Cardio and stretch' : ' · Rest') + '</h3>';
    h += '<div class="seg543">' + [['S', 'Workout'], ['C', 'Cardio & stretch'], ['R', 'Rest']].map(function (x) { return '<button class="' + (d.t === x[0] ? 'on' : '') + '" onclick="self543.type(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>';
    if (d.t === 'S') {
      if (!d.m.length) h += '<p>No exercises yet. Tap <b>Add exercise</b>, or fill this day from a template below.</p>';
      d.m.forEach(function (r, k) {
        var p = r.split('|');
        h += '<div class="ex554">' + photo(p[0], 'im') + '<div class="bd"><div class="nm">' + E(p[0]) + '</div>' +
          '<div class="ln554"><span>Sets</span><span class="st543"><button aria-label="Fewer sets" onclick="self543.sets(' + k + ',-1)">−</button><b>' + E(p[1]) + '</b><button aria-label="More sets" onclick="self543.sets(' + k + ',1)">+</button></span></div>' +
          '<div class="ln554"><span>' + (/sec|min/i.test(p[2]) ? 'Time' : 'Reps') + '</span><input type="text" maxlength="16" value="' + E(p[2]) + '" onchange="self543.reps(' + k + ',this.value)" aria-label="Reps or time"></div>' +
          '<div class="ac">' + (k > 0 ? '<button aria-label="Move up" onclick="self543.move(' + k + ',-1)">▲</button>' : '') + (k < d.m.length - 1 ? '<button aria-label="Move down" onclick="self543.move(' + k + ',1)">▼</button>' : '') + '<button onclick="self543.del(' + k + ')">✕ Remove</button></div></div></div>';
      });
      h += '<button class="b543 alt add554" onclick="self543.pick()">＋ Add exercise</button>';
      h += '<details class="mo554"><summary>More for this day</summary><label>Name this day<input type="text" id="nm543" maxlength="40" value="' + E(d.n) + '" oninput="self543.name(this.value)"></label>' +
        '<h3>Fill from a template</h3>' + Object.keys(DT).map(function (n) { return '<button class="ch543" onclick="self543.dayTpl(' + J(n) + ')">' + E(n) + '</button>'; }).join('');
      if (d.m.length) h += '<h3>Copy this day to</h3><div>' + DAYS.map(function (n, j) { return j === i ? '' : '<button class="ch543" onclick="self543.copyTo(' + j + ')">' + n + '</button>'; }).join('') + '</div>';
      h += '</details>';
    } else if (d.t === 'C') h += '<p>A cardio and stretch day. On the day, use Cardio ideas or the Stretch library, or log any activity. Want set cardio like a treadmill run? Make it a Workout day and add it from the Cardio group.</p>';
    else h += '<p>A rest day. Recovery is part of the plan.</p>';
    h += '<button class="b543" onclick="self543.saveWeek()">✓ Save my week</button><button class="b543 alt" onclick="closeSheet517()">Cancel</button></div>';
    sheet517(h);
  }
  function chg(fn) { fn(D()); drawEdit(); }

  /* ---------- exercise picker with photos ---------- */
  var GR = ['Legs', 'Glutes & hams', 'Chest', 'Back', 'Shoulders', 'Arms', 'Core', 'Full body', 'Cardio'];
  function guessGroup() {
    var n = (D().n || '').toLowerCase();
    var map = [[/chest|push/, 2], [/back|pull/, 3], [/leg|quad|lower/, 0], [/glute|ham|posterior/, 1], [/shoulder/, 4], [/arm|bicep|tricep/, 5], [/core|abs/, 6], [/full/, 7], [/cardio/, 8]];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(n)) return map[i][1];
    return 0;
  }
  function pickDraw() {
    var g = gear(), rs = limits(), f = cur.f = cur.f || { g: guessGroup(), all: 0, q: '' }, used = D().m.map(function (r) { return r.split('|')[0]; });
    var h = '<div class="sh543 b554"><h2>Add exercise</h2><input type="search" id="q554" class="q554" placeholder="🔍 Search exercises" value="' + E(f.q) + '" oninput="self543.q(this.value)" autocomplete="off">';
    h += '<div class="gr554">' + GR.map(function (n, k) { return '<button class="ch543' + (f.g === k ? ' on' : '') + '" onclick="self543.grp(' + k + ')">' + E(n) + '</button>'; }).join('') + '</div>';
    h += '<div class="seg543"><button class="' + (!f.all ? 'on' : '') + '" onclick="self543.all(0)">What my gym has</button><button class="' + (f.all ? 'on' : '') + '" onclick="self543.all(1)">All exercises</button></div>';
    h += '<div class="grid554" id="grid554">';
    LIB.forEach(function (x) {
      var ok = moveOk(x[0], g, rs); if (!ok && !f.all) return;
      var on = used.indexOf(x[0]) >= 0;
      h += '<button class="pc554' + (on ? ' on' : '') + (ok ? '' : ' no') + '" data-g="' + x[1] + '" data-n="' + E(x[0].toLowerCase()) + '" onclick="self543.add(' + J(x[0]) + ')">' + photo(x[0], 'im') + '<span class="t"><b>' + E(x[0]) + '</b><small>' + E(gearLabel(x[2])) + (ok ? '' : ' · not in your gym') + '</small><span class="tg">' + (on ? '✓ Added' : '＋ Add') + '</span></span></button>';
    });
    h += '</div><p class="hint554" id="none554" hidden>Nothing here fits your gym. Tap "All exercises" or try another group.</p>';
    h += '<h3>My own exercise</h3><div style="display:flex;gap:8px"><input type="text" id="own543" maxlength="60" placeholder="Type a name" style="flex:1;margin:0"><button style="min-height:52px;font-size:18px" onclick="self543.own()">Add</button></div>';
    h += '<button class="b543" onclick="self543.back()">Done, back to ' + FULL[cur.i] + ' (' + used.length + ')</button></div>';
    sheet517(h);
    filterGrid();
  }
  function filterGrid() {
    var f = cur.f, q = String(f.q || '').trim().toLowerCase(), n = 0;
    document.querySelectorAll('#grid554 .pc554').forEach(function (b) {
      var show = q ? b.getAttribute('data-n').indexOf(q) >= 0 : +b.getAttribute('data-g') === f.g;
      b.hidden = !show; if (show) n++;
    });
    var none = document.getElementById('none554'); if (none) none.hidden = n > 0;
    document.querySelectorAll('.gr554 .ch543').forEach(function (b, k) { b.classList.toggle('on', !q && k === f.g); });
  }
  function addMove(n) {
    var x = BY[n.toLowerCase()], d = D(), used = d.m.map(function (r) { return r.split('|')[0].toLowerCase(); });
    var p = used.indexOf(n.toLowerCase());
    if (p >= 0) d.m.splice(p, 1); else d.m.push([n, x && x[1] === 8 ? 1 : 3, x ? x[3] : '10'].join('|'));
    if (d.t !== 'S') { d.t = 'S'; if (!d.n || d.n === 'Rest' || d.n === 'Cardio and stretch') d.n = FULL[cur.i] + ' workout'; }
    pickDraw();
  }
  function saveWeek() {
    var s = st(), out = [];
    cur.w.forEach(function (d, i) {
      var t = d.t === 'S' && !d.m.length ? 'R' : d.t;
      out.push({ t: t, n: t === 'S' ? (String(d.n || '').trim().slice(0, 40) || FULL[i] + ' workout') : t === 'C' ? 'Cardio and stretch' : 'Rest', m: t === 'S' ? d.m.slice(0, 20) : [] });
    });
    s.days = out;
    if (!s.wk) { setMode(1, s.food ? 1 : 0); }
    syncNames(); sv(); closeSheet517(); render();
  }

  /* ---------- week templates ---------- */
  function weekTpl() {
    var h = '<div class="sh543"><h2>Start my week from a template</h2><p>This fills all seven days. You can change any day after. Moves are swapped to fit your gym.</p>';
    Object.keys(WT).forEach(function (n) {
      var w = WT[n], days = w.filter(function (c) { return c[0] === 'S'; }).length;
      h += '<button class="pk543" onclick="self543.useWeek(' + J(n) + ')"><span>' + E(n) + '<small>' + days + ' workout days · ' + w.map(function (c, i) { return DAYS[i] + ' ' + (c === 'R' ? 'rest' : c === 'C' ? 'cardio' : c.slice(2)); }).join(', ') + '</small></span><span class="tg">Use</span></button>';
    });
    h += '<button class="pk543" onclick="self543.useWeek(\'coach\')"><span>Copy my coach\'s current week<small>Your coach\'s days and moves, ready to change</small></span><span class="tg">Use</span></button>';
    h += '<button class="b543 alt" onclick="closeSheet517()">Cancel</button></div>';
    sheet517(h);
  }
  function useWeek(n) {
    var s = st();
    s.days = n === 'coach' ? coachWeek() : (WT[n] || []).map(slot);
    syncNames(); sv(); closeSheet517(); render();
  }

  /* ---------- "How I use MyFit" sheet ---------- */
  function modeSheet() {
    if (window.coachLevel630) return coachLevel630.sheet();
    var m = mode(), s = has() ? S.self543 : {};
    var h = '<div class="sh543"><h2>How I use Rep Your World</h2><p>Who plans your workouts and meals?</p>' +
      '<div class="seg543"><button class="' + (m === 'coach' ? 'on' : '') + '" onclick="self543.set(0,0)">Coached</button><button class="' + (m === 'mix' ? 'on' : '') + '" onclick="self543.set(1,0)">Mix</button><button class="' + (m === 'self' ? 'on' : '') + '" onclick="self543.set(1,1)">Self-serve</button></div>';
    h += m === 'coach' ? '<p><b>Coached:</b> your coach plans your workouts and meals, as Rep Your World works today.</p>' :
      m === 'self' ? '<p><b>Self-serve:</b> you build your own workout days and meal plans from Rep Your World\'s exercises, recipes and templates. Rep Your World tracks and organizes. Your coach stays in the corner for questions.</p>' :
        '<p><b>Mix:</b> choose who plans each part.</p>';
    h += '<h3>Workouts</h3><div class="seg543"><button class="' + (!s.wk ? 'on' : '') + '" onclick="self543.set(0,' + (s.food ? 1 : 0) + ')">Coach plans</button><button class="' + (s.wk ? 'on' : '') + '" onclick="self543.set(1,' + (s.food ? 1 : 0) + ')">I plan</button></div>';
    h += '<h3>Meals</h3><div class="seg543"><button class="' + (!s.food ? 'on' : '') + '" onclick="self543.set(' + (s.wk ? 1 : 0) + ',0)">Coach plans</button><button class="' + (s.food ? 'on' : '') + '" onclick="self543.set(' + (s.wk ? 1 : 0) + ',1)">I plan</button></div>';
    if (s.food) h += '<button class="b543" onclick="closeSheet517();openMainTab(\'Food\')">Go to My meals</button>';
    h += '<p class="say543">Switching never deletes anything. Your gym, allergies, goals, photos, grocery list and history stay the same. Your coach\'s plan comes back as it was if you switch back.</p>';
    if (s.wk) h += '<button class="b543" onclick="closeSheet517();openMainTab(\'Workout\')">Go to My week</button>';
    h += '<button class="b543 alt" onclick="closeSheet517()">Close</button></div>';
    sheet517(h);
  }
  function setFromSheet(wk, food) { setMode(wk, food); modeSheet(); render(); }

  /* ---------- Profile row, Settings row, one-time question on the Dashboard ---------- */
  function label() { if (window.coachLevel630) return coachLevel630.label(); var m = mode(); return m === 'coach' ? 'Coached' : m === 'self' ? 'Self-serve' : 'Mix'; }
  function decorateProfile(app) {
    var ph = app.querySelector('.ph524'); if (!ph) return;
    var b = ph.querySelector('.mode543');
    if (!b) {
      b = document.createElement('div'); b.className = 'list524 g538 mode543';
      var anchor = ph.querySelector('.setrow541') || ph.querySelector('.who524');
      if (anchor) anchor.after(b); else ph.prepend(b);
    }
    var html = '<button onclick="self543.sheet()"><div>🧭 Coaching: ' + label() + '<span>' + (window.coachLevel630 ? 'Full coach, Partial or On my own' : 'Coached, Mix or Self-serve') + '. Who plans your workouts and meals</span></div></button>';
    if (b.__h !== html) { b.innerHTML = html; b.__h = html; }
  }
  function decorateHome(app) {
    if (has() && S.self543.asked) return;
    if (app.querySelector('.ask543')) return;
    try { if (!S.profile || !S.profile.name && !S.profile.goal) return; } catch (e) { return; }
    var c = document.createElement('section'); c.className = 'ask543';
    c.innerHTML = '<h3>How do you want to use Rep Your World?</h3><p>Your coach can plan for you, or you can build your own workouts and meals from Rep Your World\'s templates. You can change this any time at the Front Desk.</p>' +
      '<button class="b543" onclick="self543.answer(0)">My coach plans for me</button>' +
      '<button class="b543 alt" onclick="self543.answer(1)">I will plan my own workouts and meals</button>' +
      '<button class="b543 alt" onclick="self543.sheet()">Show me the options</button>';
    var tip = app.querySelector('.tip538'); if (tip) tip.after(c); else app.prepend(c);
  }
  if (window.tidy538 && typeof tidy538.settings === 'function') {
    var _set = tidy538.settings;
    tidy538.settings = function () {
      var r = _set.apply(this, arguments);
      try {
        var box = document.querySelector('#sheet517 .set541');
        if (box && !box.querySelector('.mode543b')) {
          var b = document.createElement('button'); b.className = 'row541 mode543b';
          b.innerHTML = '<span>Coaching: ' + E(label()) + '<small>Full coach, Partial or On my own</small></span>';
          b.onclick = function () { modeSheet(); };
          var g = box.querySelector('.gh538'); if (g) g.after(b); else box.appendChild(b);
        }
      } catch (e) { }
      return r;
    };
  }

  /* ---------- run after each redraw (after tidy) ---------- */
  var busy = false;
  function decorate() {
    if (busy) return; busy = true;
    try {
      var app = document.getElementById('app'); if (!app) return;
      syncNames();
      var t = typeof tab === 'string' ? tab : '';
      if (wkOn()) app.querySelectorAll('b,strong').forEach(function (x) { if (/^Coach.s target:/.test(x.textContent)) x.textContent = 'Your target:'; });
      if (t === 'Workout') decorateWorkout(app);
      else if (t === 'Profile') decorateProfile(app);
      else if (t === 'Home' && !(typeof entryMode !== 'undefined' && entryMode === 'live')) decorateHome(app); // 6.9.1 not during a live workout
    } catch (e) { if (window.console) console.warn('self543', e); }
    finally { if (obs) obs.takeRecords(); busy = false; }
  }
  var appEl = document.getElementById('app'), obs = null;
  if (appEl) { obs = new MutationObserver(decorate); obs.observe(appEl, { childList: true }); }

  window.self543 = {
    sheet: modeSheet, set: setFromSheet, mode: setMode, edit: edit, weekTpl: build, useWeek: useWeek, build: build,
    b: function (k, v) { b0[k] = v; drawBuild(); },
    bDone: function () { var s = st(); setMode(0, s.food ? 1 : 0); closeSheet517(); render(); },
    bNext: function () { cur = { w: makeWeek(), i: 0, step: 1 }; for (var i = 0; i < 7; i++) if (cur.w[i].t === 'S') { cur.i = i; break; } drawEdit(); },
    day: function (i) { var n = document.getElementById('nm543'); if (n) D().n = n.value; cur.i = +i; drawEdit(); },
    answer: function (w) { if (w) { setMode(1, 1); openMainTab('Workout'); } else { setMode(0, 0); render(); } },
    type: function (t) { chg(function (d) { d.t = t; if (t === 'S' && (!d.n || d.n === 'Rest' || d.n === 'Cardio and stretch')) d.n = FULL[cur.i] + ' workout'; }); },
    name: function (v) { D().n = String(v).slice(0, 40); },
    dayTpl: function (n) { var d = D(), f = fitList(DT[n] || []); d.m = f.m; d.n = n; d.t = 'S'; drawEdit(); },
    sets: function (k, v) { chg(function (x) { var p = x.m[k].split('|'); p[1] = Math.max(1, Math.min(10, (+p[1] || 3) + v)); x.m[k] = p.join('|'); }); },
    reps: function (k, v) { v = String(v).replace(/[|\r\n]/g, '').trim().slice(0, 16) || '10'; var d = D(), p = d.m[k].split('|'); p[2] = v; d.m[k] = p.join('|'); },
    move: function (k, v) { chg(function (x) { var j = k + v; if (j < 0 || j >= x.m.length) return; var t = x.m[k]; x.m[k] = x.m[j]; x.m[j] = t; }); },
    del: function (k) { chg(function (x) { x.m.splice(k, 1); }); },
    copyTo: function (j) { var d = D(); cur.w[j] = { t: 'S', n: d.n, m: d.m.slice() }; drawEdit(); },
    pick: function () { var n = document.getElementById('nm543'); if (n) D().n = n.value; cur.f = null; pickDraw(); },
    grp: function (k) { cur.f.g = k; cur.f.q = ''; var q = document.getElementById('q554'); if (q) q.value = ''; filterGrid(); },
    q: function (v) { cur.f.q = String(v || '').slice(0, 40); filterGrid(); },
    all: function (v) { cur.f.all = v; pickDraw(); },
    add: addMove,
    own: function () { var i = document.getElementById('own543'), v = i ? String(i.value).replace(/[|\r\n]/g, '').trim().slice(0, 60) : '', d = D(); if (!v) return; if (!d.m.some(function (r) { return r.split('|')[0].toLowerCase() === v.toLowerCase(); })) { d.m.push(v + '|3|10'); if (d.t !== 'S') d.t = 'S'; } pickDraw(); },
    back: drawEdit, saveWeek: saveWeek, saveDay: saveWeek,
    sync: syncNames, // 7.33.0 the tour changes who plans on a copy, then puts the names back
    _t: { LIB: LIB, DT: DT, WT: WT, fitList: fitList, schedule: selfSchedule, mode: mode }
  };
  syncNames();
  decorate();
})();
;window.__myfitFeatures++;

/* ===== selfmeals.c0d3faa932.js ===== */
/* MyFit 5.44.0: self-serve mode, part 2 (meals).
   When "Meals: I plan" is on (Self-serve or Mix), Food shows a "My meals" card: Today, Week and Templates.
   The user picks MyFit recipes or their own meals for each slot. 19 day templates and 5 week templates fill days
   from recipes that pass their diet and allergy settings. planned() is wrapped, so Food, the Planner calendar and the
   grocery list follow the user's choices. Own meals are kept per profile in S.self543.own and keep their own grams.
   Data: S.self543.mp {"YYYY-MM-DD|Meal": "recipe name"}. Offline, no network. */
(function () {
  "use strict";
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var J = function (v) { return E(JSON.stringify(v)); };
  var MEALS = (typeof mealTypes !== 'undefined' && mealTypes) || ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
  var ORDER = ['Breakfast', 'Lunch', 'Snack', 'Dinner'].filter(function (m) { return MEALS.indexOf(m) >= 0; });
  var DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], DF = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var OWN = 'My meals';

  function has() { return typeof S !== 'undefined' && !!S && !!S.self543; }
  function on() { return has() && S.self543.food === 1; }
  function st() { S.self543 = S.self543 || {}; return S.self543; }
  function mp() { var s = st(); s.mp = s.mp || {}; return s.mp; }
  function sv() { try { save(); } catch (e) { } }

  /* ---------- own meals live in recipes[] (cuisine "My meals"), visible only to their profile ---------- */
  var ownIdx = {};
  function syncOwn() {
    if (!has() || !Array.isArray(S.self543.own)) return;
    S.self543.own.forEach(function (o) {
      var r = ownIdx[o.n];
      if (r == null) { r = recipes.length; recipes.push([OWN, o.n, o.it.slice(), 'Your own meal.', o.m.slice()]); ownIdx[o.n] = r; }
      else { recipes[r][2] = o.it.slice(); recipes[r][4] = o.m.slice(); }
    });
  }
  function mine(r) { return has() && Array.isArray(S.self543.own) && S.self543.own.some(function (o) { return o.n === r[1]; }); }
  var _picks = picks;
  picks = function () { var a = _picks.apply(this, arguments); return a.filter(function (x) { return x.r[0] !== OWN || (on() && mine(x.r)); }); };
  var _ri = recipeItems;
  recipeItems = function (r) {
    if (r && r[0] === OWN) {
      return r[2].map(function (z) { var f = foods.find(function (q) { return q[0] === z[0]; }); if (!f) throw Error('Missing ingredient: ' + z[0]); return { name: z[0], g: z[1], k: f[1], p: f[2], c: f[3], f: f[4], source: 'My own meal' }; });
    }
    return _ri.apply(this, arguments);
  };

  /* ---------- planned() follows the user's plan ---------- */
  var byName = null;
  function idxOf(name) {
    if (!byName || byName.n !== recipes.length) { byName = { n: recipes.length, m: {} }; recipes.forEach(function (r, i) { if (!(r[1] in byName.m)) byName.m[r[1]] = i; }); }
    return byName.m[name];
  }
  function usable(r, meal) { try { return r && r[4].indexOf(meal) >= 0 && (r[0] === OWN ? mine(r) : recipeAllowed(r)) && r[2].every(function (z) { return foods.some(function (f) { return f[0] === z[0]; }); }); } catch (e) { return false; } }
  function chosen(d, meal) {
    if (!on()) return null;
    var n = mp()[d + '|' + meal]; if (!n) return null;
    var i = idxOf(n), r = recipes[i];
    return usable(r, meal) ? { r: r, i: i } : null;
  }
  var _planned = planned;
  planned = function (d, meal) { var c = chosen(d, meal); return c || _planned.apply(this, arguments); };
  /* Swap on the Food tab writes to the user's plan in self-serve */
  if (typeof swapRecipe === 'function') {
    var _swap = swapRecipe;
    swapRecipe = function (i) {
      if (!on()) return _swap.apply(this, arguments);
      var meal = activeMeal(), r = recipes[i]; if (!usable(r, meal)) return;
      mp()[day() + '|' + meal] = r[1]; sv(); render();
    };
  }

  /* ---------- recipe facts for templates ---------- */
  var MEAT = /chicken|beef|pork|turkey|lamb|goat|ham\b|bacon|sausage|veal|oxtail|salami|pepperoni|prosciutto|chorizo/;
  var FISH = /salmon|tuna|cod|shrimp|fish|tilapia|sardine|mackerel|prawn|saltfish|crab|mussel|scallop|trout|halibut|haddock/;
  var info = {};
  function I(i) {
    if (info[i]) return info[i];
    var r = recipes[i], k = 0, p = 0, c = 0, names = r[2].map(function (z) { return z[0]; }).join(' ');
    r[2].forEach(function (z) { var f = foods.find(function (q) { return q[0] === z[0]; }); if (f) { k += z[1] * f[1] / 100; p += z[1] * f[2] / 100; c += z[1] * f[3] / 100; } });
    var t = {}; try { t = tagsOf521(r) || {}; } catch (e) { }
    var plant = false; try { plant = plantRecipes.has(r) || (typeof reviewedPlantMeals !== 'undefined' && reviewedPlantMeals.has(r[1])); } catch (e) { }
    return info[i] = { k: k, pr: k ? p * 4 / k : 0, cr: k ? c * 4 / k : 0, p: p, time: t.time || 30, batch: !!t.batch, kid: !!t.kid, cost: t.cost || 'Medium', lean: !!t.lean, plant: plant || (!MEAT.test(names) && !FISH.test(names) && !/egg|milk|cheese|yogurt|butter|cream|honey/.test(names)), meat: MEAT.test(names), fish: FISH.test(names), cu: r[0] };
  }
  var ASIA = /Japanese|Chinese|Korean|Thai|Vietnamese|Asian/;
  var COST = { Low: 0, Medium: 1, High: 2 };
  /* day templates: [name, one-line description, filter(info, meal), score(info) higher is better] */
  var DT = [
    ['High protein', 'The most protein per calorie', null, function (x) { return x.pr; }],
    ['Muscle gain', 'Hearty, protein-rich meals', null, function (x) { return x.p + x.k / 40; }],
    ['Lighter day', 'Lean meals, lower calorie density', function (x) { return x.lean; }, function (x) { return x.pr - x.k / 2000; }],
    ['Low carb', 'Fewer carbs, more protein and fat', function (x) { return x.cr < .3; }, function (x) { return -x.cr; }],
    ['Budget', 'Lowest-cost recipes', function (x) { return x.cost === 'Low'; }, function (x) { return -COST[x.cost] + x.pr; }],
    ['Quick, 20 minutes or less', 'Fast to make', function (x) { return x.time <= 20; }, function (x) { return -x.time; }],
    ['Meal prep friendly', 'Cook once, eat twice', function (x) { return x.batch; }, function (x) { return x.pr; }],
    ['Plant-based', 'No meat, fish, eggs or dairy', function (x) { return x.plant; }, function (x) { return x.pr; }],
    ['Vegetarian', 'No meat or fish', function (x) { return !x.meat && !x.fish; }, function (x) { return x.pr; }],
    ['Pescatarian', 'Fish and seafood, no meat', function (x, m) { return !x.meat && (x.fish || m === 'Breakfast' || m === 'Snack'); }, function (x) { return (x.fish ? 1 : 0) + x.pr; }],
    ['Kid and family friendly', 'Familiar meals the whole family eats', function (x) { return x.kid; }, function (x) { return x.pr; }],
    ['Everyday staples', 'Simple everyday meals', function (x) { return x.cu === 'Everyday'; }, function (x) { return -x.time; }],
    ['Caribbean', 'Island flavours', function (x) { return x.cu === 'Caribbean'; }, null],
    ['Indian-inspired', 'Curries, dals and more', function (x) { return x.cu === 'Indian-inspired'; }, null],
    ['Mexican', 'Bowls, tacos and beans', function (x) { return x.cu === 'Mexican'; }, null],
    ['Italian', 'Pasta, risotto and more', function (x) { return x.cu === 'Italian'; }, null],
    ['Mediterranean', 'Olive oil, grains and greens', function (x) { return x.cu === 'Mediterranean'; }, null],
    ['East Asian', 'Japanese, Chinese, Korean, Thai, Vietnamese', function (x) { return ASIA.test(x.cu); }, null],
    ['African', 'Stews, jollof and more', function (x) { return x.cu === 'African'; }, null],
    ['Canadian comfort', 'Hearty Canadian favourites', function (x) { return x.cu === 'Canadian-inspired'; }, null],
    ['Québécois', 'Cretons, pâté chinois, tourtière and more', function (x) { return x.cu === 'Québécois'; }, null]
  ];
  var DTM = {}; DT.forEach(function (t) { DTM[t[0]] = t; });
  /* candidates for a meal under a template, best first (seeded shuffle when the template has no score) */
  function cands(tn, meal, seed) {
    var t = DTM[tn], all = picks(meal).filter(function (x) { return x.r[0] !== OWN; });
    var ok = t && t[2] ? all.filter(function (x) { return t[2](I(x.i), meal); }) : all;
    var fell = false;
    if (ok.length < 2) { ok = all; fell = true; }
    var sc = t && t[3];
    ok = ok.map(function (x) { return { x: x, s: sc && !fell ? t[3](I(x.i)) : ((x.i * 2654435761 + seed * 97) >>> 0) % 1000 }; });
    ok.sort(function (a, b) { return b.s - a.s; });
    return ok.map(function (o) { return o.x; });
  }
  /* fill days (array of date strings) with a template, varied across days */
  function fillDays(tn, dates) {
    var m = mp(), used = {};
    dates.forEach(function (d, k) {
      var today = {};
      ORDER.forEach(function (meal) {
        var c = cands(tn, meal, k + 1), top = c.slice(0, Math.max(1, Math.min(c.length, 12)));
        var pick = null, j, cand;
        for (j = 0; j < top.length && !pick; j++) { cand = top[(j + k) % top.length]; if (!used[cand.r[1]] && !today[cand.r[1]]) pick = cand; }
        for (j = 0; j < c.length && !pick; j++) { cand = c[j]; if (!used[cand.r[1]] && !today[cand.r[1]]) pick = cand; }
        for (j = 0; j < top.length && !pick; j++) { cand = top[(j + k) % top.length]; if (!today[cand.r[1]]) pick = cand; }
        pick = pick || top[k % top.length];
        if (pick) { m[d + '|' + meal] = pick.r[1]; used[pick.r[1]] = 1; today[pick.r[1]] = 1; }
      });
    });
  }
  var WT = [
    ['Something different every day', 'A new recipe for every meal, all week', function (w) { fillDays('', w); }],
    ['World tour', 'A different cuisine each day', function (w) { ['Caribbean', 'Indian-inspired', 'Mexican', 'Italian', 'East Asian', 'Mediterranean', 'African'].forEach(function (t, k) { fillDays(t, [w[k]]); }); }],
    ['Meal prep week, cook twice', 'Same lunch and dinner Mon to Wed, then Thu to Sun', function (w) {
      fillDays('Meal prep friendly', [w[0], w[3]]); var m = mp();
      ['Lunch', 'Dinner'].forEach(function (meal) { [1, 2].forEach(function (k) { m[w[k] + '|' + meal] = m[w[0] + '|' + meal]; }); [4, 5, 6].forEach(function (k) { m[w[k] + '|' + meal] = m[w[3] + '|' + meal]; }); });
      ['Breakfast', 'Snack'].forEach(function (meal) { var c = cands('High protein', meal, 3); w.forEach(function (d, k) { if (c.length) m[d + '|' + meal] = c[k % Math.min(2, c.length)].r[1]; }); });
    }],
    ['Budget week', 'Low-cost recipes all week', function (w) { fillDays('Budget', w); }],
    ['High-protein week', 'Protein-first meals all week', function (w) { fillDays('High protein', w); }],
    ['Weekday quick, weekend cooking', 'Fast meals Mon to Fri, something special at the weekend', function (w) { fillDays('Quick, 20 minutes or less', w.slice(0, 5)); fillDays('', w.slice(5)); }]
  ];

  /* ---------- helpers ---------- */
  function addD(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
  var off = 0;
  function week() { var d = day(), x = new Date(d + 'T12:00:00'), k = (x.getDay() + 6) % 7, s = addD(d, off * 7 - k), o = []; for (var i = 0; i < 7; i++) o.push(addD(s, i)); return o; }
  function nut(r, meal) { try { var it = recipeItems(r, meal, true), t = totals(it); return Math.round(t[0]) + ' kcal · ' + Math.round(t[1]) + ' g protein'; } catch (e) { return ''; } }
  function prune() { var m = mp(), cut = addD(day(), -60); Object.keys(m).forEach(function (k) { if (k.slice(0, 10) < cut) delete m[k]; }); }
  function pretty(d) { var x = new Date(d + 'T12:00:00'); return DF[(x.getDay() + 6) % 7] + ' ' + x.getDate(); }

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent = '.sm544 h3{font-size:22px;margin:0 0 6px}.sm544 small,.sh544 small{color:var(--k-c5d6c9,#c5d6c9);font-size:15px}' +
    '.sl544{display:flex;align-items:center;gap:12px;width:100%;background:transparent;color:var(--k-eef5ef,#eef5ef);border:0;border-bottom:1px solid var(--k-35463b,#35463b);border-radius:0;padding:12px 2px;text-align:left;font-size:18px;min-height:60px}' +
    '.sl544 .m{width:92px;font-weight:800;color:var(--k-a5ef91,#a5ef91);font-size:16px}.sl544 .t{flex:1;font-weight:600}.sl544 .t small{display:block;font-weight:400}.sl544 .ar{font-size:24px;color:var(--k-c5d6c9,#c5d6c9)}.sl544 .sg{color:var(--k-f2c58b,#f2c58b);font-weight:600}' +
    '.sh544{font-size:17px}.sh544 h2{font-size:24px;margin:4px 0 8px}.sh544 h3{font-size:19px;margin:16px 0 6px}.sh544 input[type=text],.sh544 input[type=search],.sh544 select{font-size:18px;min-height:50px}' +
    '.ing544{display:flex;gap:8px;align-items:center}.ing544 input{margin:4px 0}.ing544 .g{width:96px;flex:none}.ing544 button{min-height:48px;width:48px;padding:0;background:var(--k-304238,#304238);color:var(--k-eef5ef,#eef5ef);font-size:20px}';
  document.head.appendChild(css);

  /* ---------- Food tab card ---------- */
  var view = 'Today';
  function card() {
    var h = '<div style="display:flex;justify-content:space-between;align-items:center"><h3>My meals</h3><small>You plan</small></div>';
    h += '<div class="seg543">' + ['Today', 'Week', 'Templates'].map(function (v) { return '<button class="' + (view === v ? 'on' : '') + '" onclick="selfMeals544.view(\'' + v + '\')">' + v + '</button>'; }).join('') + '</div>';
    if (view === 'Today') {
      var d = day();
      h += '<small>' + E(pretty(d)) + '</small>';
      ORDER.forEach(function (meal) { h += slotRow(d, meal); });
      h += '<button class="b543 alt" onclick="selfMeals544.dayTpls(' + J(d) + ')">Fill today from a template</button>';
    } else if (view === 'Week') {
      h += '<div class="seg543"><button class="' + (!off ? 'on' : '') + '" onclick="selfMeals544.off(0)">This week</button><button class="' + (off ? 'on' : '') + '" onclick="selfMeals544.off(1)">Next week</button></div>';
      week().forEach(function (d, k) {
        var mine = ORDER.filter(function (meal) { return !!chosen(d, meal); }).length;
        h += '<button class="sl544" onclick="selfMeals544.day(' + J(d) + ')"><span class="m">' + DN[k] + ' ' + new Date(d + 'T12:00:00').getDate() + '</span><span class="t">' + (mine ? mine + ' of ' + ORDER.length + ' meals chosen' : '<span class="sg">Not planned yet</span>') + '<small>' + E(ORDER.map(function (meal) { var p = planned(d, meal); return p ? p.r[1] : ''; }).filter(Boolean).slice(0, 2).join(', ')) + '</small></span><span class="ar">›</span></button>';
      });
      h += '<button class="b543" onclick="selfMeals544.groceries()">Open my grocery list for this week</button>';
    } else {
      h += '<div class="seg543"><button class="' + (!off ? 'on' : '') + '" onclick="selfMeals544.off(0)">This week</button><button class="' + (off ? 'on' : '') + '" onclick="selfMeals544.off(1)">Next week</button></div>';
      h += '<h3 style="font-size:19px;margin-top:6px">Plan the whole week</h3>';
      WT.forEach(function (t, k) { h += '<button class="pk543" onclick="selfMeals544.useWeek(' + k + ')"><span>' + E(t[0]) + '<small>' + E(t[1]) + '</small></span><span class="tg">Use</span></button>'; });
      h += '<h3 style="font-size:19px">Day templates (' + DT.length + ')</h3><small>Use one for today or for the whole week. Recipes follow your diet and allergy settings.</small>';
      DT.forEach(function (t) { h += '<button class="pk543" onclick="selfMeals544.tplWhere(' + J(t[0]) + ')"><span>' + E(t[0]) + '<small>' + E(t[1]) + '</small></span><span class="tg">Use</span></button>'; });
    }
    h += '<button class="b543 alt" onclick="selfMeals544.ownList()">My own meals (' + ((st().own || []).length) + ')</button>';
    return h;
  }
  function slotRow(d, meal) {
    var c = chosen(d, meal), p = c || planned(d, meal);
    var t = p ? E(p.r[1]) : 'Nothing planned';
    var sub = c ? nut(c.r, meal) : p ? '<span class="sg">Rep Your World suggestion, tap to choose</span>' : 'Tap to choose';
    return '<button class="sl544" onclick="selfMeals544.slot(' + J(d) + ',' + J(meal) + ')"><span class="m">' + meal + '</span><span class="t">' + t + '<small>' + sub + '</small></span><span class="ar">›</span></button>';
  }
  function decorateFood(app) {
    if (!on()) return;
    if (typeof foodPage !== 'undefined' && foodPage !== 'Today') return;
    var c = app.querySelector('.sm544');
    if (!c) { c = document.createElement('section'); c.className = 'sm544'; var tip = app.querySelector('.tip538'); if (tip) tip.after(c); else app.prepend(c); }
    var h = card(); if (c.__h !== h) { c.innerHTML = h; c.__h = h; }
  }

  /* ---------- sheets ---------- */
  var cur = null; /* {d, meal, f, q} */
  var FIL = ['All', 'High protein', 'Quick, 20 minutes or less', 'Budget', 'Plant-based', 'My own meals'];
  function slotSheet(d, meal) {
    cur = cur && cur.d === d && cur.meal === meal ? cur : { d: d, meal: meal, f: 'All', q: '' };
    var c = chosen(d, meal);
    var h = '<div class="sh544 sh543"><h2>' + E(pretty(d)) + ' · ' + E(meal) + '</h2>';
    h += c ? '<p>Chosen: <b>' + E(c.r[1]) + '</b><br><small>' + E(nut(c.r, meal)) + '</small></p><button class="b543 alt" onclick="selfMeals544.peek(' + c.i + ')">View this recipe</button>' : '<p><small>Not chosen yet. Rep Your World shows a suggestion until you pick.</small></p>';
    h += '<input type="search" id="q544" placeholder="Search recipes" value="' + E(cur.q) + '" oninput="selfMeals544.q(this.value)">';
    h += '<div>' + FIL.map(function (f) { return '<button class="ch543' + (cur.f === f ? ' on' : '') + '" onclick="selfMeals544.f(' + J(f) + ')">' + E(f === 'Quick, 20 minutes or less' ? 'Quick' : f) + '</button>'; }).join('') + '</div>';
    h += '<div id="list544">' + list() + '</div>';
    h += '<button class="b543 alt" onclick="selfMeals544.build(' + J(meal) + ')">+ Build my own meal</button>';
    if (c) h += '<button class="b543 alt" onclick="selfMeals544.clear()">Clear, use Rep Your World\'s suggestion</button>';
    h += '<button class="b543 alt" onclick="closeSheet517()">Close</button></div>';
    sheet517(h);
  }
  function list() {
    var meal = cur.meal, q = cur.q.trim().toLowerCase(), all;
    if (cur.f === 'My own meals') all = picks(meal).filter(function (x) { return x.r[0] === OWN; });
    else if (cur.f === 'All') all = picks(meal).slice().sort(function (a, b) { return a.r[1].localeCompare(b.r[1]); });
    else all = cands(cur.f, meal, 1);
    if (q) all = all.filter(function (x) { return x.r[1].toLowerCase().indexOf(q) >= 0 || x.r[0].toLowerCase().indexOf(q) >= 0 || x.r[2].some(function (z) { return z[0].indexOf(q) >= 0; }); });
    var total = all.length, ch = chosen(cur.d, meal), h = '';
    all.slice(0, 40).forEach(function (x) {
      var on1 = ch && ch.i === x.i;
      h += '<button class="pk543" onclick="selfMeals544.peek(' + x.i + ')"><span>' + E(x.r[1]) + '<small>' + E(x.r[0]) + ' · ' + E(nut(x.r, meal)) + '</small><small>' + E(blurb(x.r)) + '</small></span><span class="tg' + (on1 ? ' done' : '') + '">' + (on1 ? '✓ Chosen' : 'View') + '</span></button>';
    });
    if (!total) h += '<p>No recipes match. Try another filter, or build your own meal.</p>';
    else if (total > 40) h += '<p><small>Showing 40 of ' + total + '. Search to narrow it down.</small></p>';
    return h;
  }
  var qt = 0;
  /* a short description: the first sentence of the method, or the main ingredients */
  function blurb(r) {
    var minor = /oil|salt|pepper$|black pepper|cumin|turmeric|paprika|curry powder|garlic|ginger|spice|seasoning|vinegar|lime juice|lemon juice|soy sauce|herbs|cinnamon|chili flakes|stock cube|baking/;
    var main = r[2].slice().sort(function (a, b) { return b[1] - a[1]; }).map(function (z) { return z[0]; }).filter(function (n) { return !minor.test(n); }).slice(0, 3);
    if (!main.length) main = r[2].slice(0, 3).map(function (z) { return z[0]; });
    var list = main.length > 1 ? main.slice(0, -1).join(', ') + ' and ' + main[main.length - 1] : main[0];
    if (r[0] === OWN) return 'Your own meal with ' + list + '.';
    var cu = r[0] === 'Everyday' ? 'An everyday' : /^[AEIOU]/.test(r[0]) ? 'An ' + r[0] : 'A ' + r[0];
    var t = '', x = null; try { x = tagsOf521(r); } catch (e) { }
    if (x && x.time) t = ' Ready in about ' + x.time + ' minutes.';
    return cu + ' dish with ' + list + '.' + t;
  }
  function amount(z) {
    try { return String(recipeMeasure(z.name, z.g, 'grams')).replace(/\n/g, ' · '); } catch (e) { return z.g + ' g'; }
  }
  /* recipe preview before choosing: description, photo on tap, ingredients, method, full recipe */
  function peek(i) {
    var r = recipes[i], meal = cur.meal; if (!r) return;
    var x = I(i), it = [], t = [0, 0, 0, 0];
    try { it = recipeItems(r, meal, true); t = totals(it); } catch (e) { }
    var ch = chosen(cur.d, meal), on1 = ch && ch.i === i;
    var h = '<div class="sh544 sh543"><small>' + E(r[0]) + ' · ' + E(meal) + (x.time && r[0] !== OWN ? ' · about ' + x.time + ' min' : '') + '</small><h2>' + E(r[1]) + '</h2>';
    h += '<p>' + E(blurb(r)) + '</p>';
    h += '<p class="say543"><b>' + Math.round(t[0]) + ' kcal</b> · ' + Math.round(t[1]) + ' g protein · ' + Math.round(t[2]) + ' g carbs · ' + Math.round(t[3]) + ' g fat<br><small>' + (r[0] === OWN ? 'Your own amounts' : 'For one serving, sized to your targets') + '</small></p>';
    if (r[0] !== OWN) h += '<div id="ph544"><button class="b543 alt" onclick="selfMeals544.photo(' + i + ')">📷 Show a photo of this dish<small style="display:block;font-weight:500">Uses a little mobile data</small></button></div>';
    if (r[0] !== OWN) {
      var vq = String(r[1]).replace(/ · .*$/, '').replace(/ adaptation| inspired/gi, '') + ' recipe';
      h += '<a class="b543 alt" style="display:block;text-align:center;text-decoration:none;color:var(--k-eef5ef,#eef5ef);border-radius:10px;padding:12px;font-weight:700;background:var(--k-304238,#304238)" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(vq) + '" target="_blank" rel="noopener">▶ Watch a video of this recipe<small style="display:block;font-weight:500;color:var(--k-c5d6c9,#c5d6c9)">Opens YouTube. Videos use a lot of mobile data, so Wi-Fi is best</small></a>';
    }
    h += '<button class="b543" onclick="selfMeals544.set(' + i + ')">' + (on1 ? '✓ Chosen for ' : 'Choose for ') + E(meal) + '</button>';
    h += '<h3>Ingredients</h3>' + it.map(function (z) { return '<div class="line"><span>' + E(z.name) + '</span><b style="text-align:right">' + E(amount(z)) + '</b></div>'; }).join('');
    if (r[0] !== OWN && r[3]) h += '<h3>How to make it</h3><p>' + E(r[3]) + '</p>';
    if (r[0] !== OWN) h += '<button class="b543 alt" onclick="selfMeals544.full(' + i + ')">Open full recipe (servings, kitchen measures, timer)</button>';
    h += '<button class="b543 alt" onclick="selfMeals544.back()">‹ Back to the list</button></div>';
    sheet517(h);
  }
  function daySheet(d) {
    var h = '<div class="sh544 sh543"><h2>' + E(pretty(d)) + '</h2>';
    ORDER.forEach(function (meal) { h += slotRow(d, meal); });
    h += '<button class="b543 alt" onclick="selfMeals544.dayTpls(' + J(d) + ')">Fill this day from a template</button>';
    h += '<h3>Copy this day</h3><div style="display:flex;gap:8px"><select id="cp544" style="flex:1;margin:0"><option value="week">To every day this week</option>' + week().map(function (x, k) { return x === d ? '' : '<option value="' + x + '">To ' + DF[k] + '</option>'; }).join('') + '</select><button style="min-height:50px" onclick="selfMeals544.copy(' + J(d) + ')">Copy</button></div>';
    h += '<button class="b543 alt" onclick="closeSheet517()">Close</button></div>';
    sheet517(h);
  }
  function dayTpls(d) {
    var h = '<div class="sh544 sh543"><h2>Fill ' + E(pretty(d)) + '</h2><small>Replaces this day\'s meals. You can change any meal after.</small>';
    DT.forEach(function (t) { h += '<button class="pk543" onclick="selfMeals544.fill(' + J(t[0]) + ',' + J(d) + ')"><span>' + E(t[0]) + '<small>' + E(t[1]) + '</small></span><span class="tg">Use</span></button>'; });
    h += '<button class="b543 alt" onclick="closeSheet517()">Cancel</button></div>';
    sheet517(h);
  }
  function tplWhere(tn) {
    var h = '<div class="sh544 sh543"><h2>' + E(tn) + '</h2><p>' + E(DTM[tn][1]) + '. Where should it go?</p>' +
      '<button class="b543" onclick="selfMeals544.fill(' + J(tn) + ',\'week\')">' + (off ? 'Next' : 'This') + ' week, a different recipe each day</button>' +
      '<button class="b543 alt" onclick="selfMeals544.fill(' + J(tn) + ',' + J(day()) + ')">Today only</button>' +
      '<button class="b543 alt" onclick="closeSheet517()">Cancel</button></div>';
    sheet517(h);
  }
  /* own meal builder */
  var ob = null;
  function build(meal, n) {
    var o = n != null ? (st().own || [])[n] : null;
    ob = o ? { k: n, n: o.n, m: o.m.slice(), it: o.it.map(function (z) { return z.slice(); }) } : { k: null, n: '', m: [meal || 'Lunch'], it: [['', 100]] };
    drawBuild();
  }
  function drawBuild() {
    var h = '<div class="sh544 sh543"><h2>' + (ob.k == null ? 'Build my own meal' : 'Edit my meal') + '</h2>';
    h += '<label>Meal name<input type="text" id="on544" maxlength="50" value="' + E(ob.n) + '" oninput="selfMeals544.ob(\'n\',this.value)"></label>';
    h += '<h3>Good for</h3>' + ORDER.map(function (m) { return '<button class="ch543' + (ob.m.indexOf(m) >= 0 ? ' on' : '') + '" onclick="selfMeals544.obm(' + J(m) + ')">' + m + '</button>'; }).join('');
    h += '<h3>Ingredients</h3><small>Type a food from Rep Your World\'s list, then the grams.</small><datalist id="fd544">' + foods.map(function (f) { return '<option value="' + E(f[0]) + '">'; }).join('') + '</datalist>';
    ob.it.forEach(function (z, k) {
      h += '<div class="ing544"><input type="text" list="fd544" placeholder="Food" value="' + E(z[0]) + '" onchange="selfMeals544.obi(' + k + ',0,this.value)"><input class="g" type="text" inputmode="numeric" value="' + E(z[1]) + '" onchange="selfMeals544.obi(' + k + ',1,this.value)" aria-label="Grams"><button aria-label="Remove" onclick="selfMeals544.obx(' + k + ')">×</button></div>';
    });
    h += '<button class="b543 alt" onclick="selfMeals544.oba()">+ Add an ingredient</button>';
    var good = ob.it.filter(function (z) { return z[0] && foods.some(function (f) { return f[0] === z[0]; }) && +z[1] > 0; });
    if (good.length) { var k = 0, p = 0; good.forEach(function (z) { var f = foods.find(function (q) { return q[0] === z[0]; }); k += z[1] * f[1] / 100; p += z[1] * f[2] / 100; }); h += '<p class="say543">Total: <b>' + Math.round(k) + ' kcal · ' + Math.round(p) + ' g protein</b></p>'; }
    var bad = ob.it.filter(function (z) { return z[0] && !foods.some(function (f) { return f[0] === z[0]; }); });
    if (bad.length) h += '<p class="say543">Not in Rep Your World\'s food list: ' + E(bad.map(function (z) { return z[0]; }).join(', ')) + '. Pick a food from the suggestions.</p>';
    if (ob.err) h += '<p class="say543" style="border-color:var(--k-f2c58b,#f2c58b);color:var(--k-f7d9b0,#f7d9b0)">' + E(ob.err) + '</p>';
    h += '<button class="b543" onclick="selfMeals544.obs()">Save my meal</button><button class="b543 alt" onclick="' + (cur ? 'selfMeals544.slot(' + J(cur.d) + ',' + J(cur.meal) + ')' : 'closeSheet517()') + '">Cancel</button></div>';
    sheet517(h);
  }
  function saveOwn() {
    var n = String(ob.n || '').replace(/[|\r\n<>]/g, '').trim().slice(0, 50);
    var it = ob.it.filter(function (z) { return z[0] && foods.some(function (f) { return f[0] === z[0]; }) && +z[1] > 0; }).map(function (z) { return [z[0], Math.min(2000, Math.round(+z[1]))]; });
    ob.err = !n ? 'Give your meal a name.' : !it.length ? 'Add at least one food from Rep Your World\'s list, with grams.' : !ob.m.length ? 'Pick at least one meal it is good for.' : '';
    if (ob.err) return drawBuild();
    var s = st(); s.own = s.own || [];
    var clash = recipes.some(function (r) { return r[1] === n && r[0] !== OWN; }) || s.own.some(function (o, k) { return o.n === n && k !== ob.k; });
    if (clash) { ob.n = n + ' (mine)'; n = ob.n; }
    var o = { n: n, m: ob.m.slice(), it: it };
    if (ob.k == null) s.own.push(o); else { var old = s.own[ob.k].n; s.own[ob.k] = o; if (old !== n) { var m = mp(); Object.keys(m).forEach(function (k) { if (m[k] === old) m[k] = n; }); delete ownIdx[old]; } }
    syncOwn(); byName = null;
    if (cur && ob.k == null && o.m.indexOf(cur.meal) >= 0) mp()[cur.d + '|' + cur.meal] = n;
    sv(); render();
    if (cur) slotSheet(cur.d, cur.meal); else ownList();
  }
  function ownList() {
    cur = null;
    var own = st().own || [], h = '<div class="sh544 sh543"><h2>My own meals</h2>';
    if (!own.length) h += '<p>None yet. Build a meal from Rep Your World\'s food list and it shows up when you choose meals.</p>';
    own.forEach(function (o, k) { h += '<button class="pk543" onclick="selfMeals544.build(null,' + k + ')"><span>' + E(o.n) + '<small>' + E(o.m.join(', ')) + ' · ' + o.it.length + ' ingredients</small></span><span class="tg">Edit</span></button>'; });
    h += '<button class="b543" onclick="selfMeals544.build(\'Lunch\')">+ Build my own meal</button><button class="b543 alt" onclick="closeSheet517()">Close</button></div>';
    sheet517(h);
  }

  /* ---------- after each redraw (after tidy and the workout layer) ---------- */
  var busy = false, obs = null;
  function decorate() {
    if (busy) return; busy = true;
    try { var app = document.getElementById('app'); if (app && typeof tab === 'string' && tab === 'Food') decorateFood(app); }
    catch (e) { if (window.console) console.warn('selfmeals544', e); }
    finally { if (obs) obs.takeRecords(); busy = false; }
  }
  var appEl = document.getElementById('app');
  if (appEl) { obs = new MutationObserver(decorate); obs.observe(appEl, { childList: true }); }
  /* own meals for the active profile (also after a profile switch, which redraws) */
  var _render = render;
  render = function () { try { syncOwn(); } catch (e) { } return _render.apply(this, arguments); };

  window.selfMeals544 = {
    view: function (v) { view = v; render(); },
    slot: function (d, meal) { cur = null; slotSheet(d, meal); },
    day: daySheet, dayTpls: dayTpls, tplWhere: tplWhere,
    q: function (v) { cur.q = v; clearTimeout(qt); qt = setTimeout(function () { var l = document.getElementById('list544'); if (l) l.innerHTML = list(); }, 200); },
    f: function (v) { cur.f = v; var q = document.getElementById('q544'); if (q) cur.q = q.value; slotSheet(cur.d, cur.meal); },
    peek: function (i) { var q = document.getElementById('q544'); if (q) cur.q = q.value; peek(i); },
    back: function () { slotSheet(cur.d, cur.meal); },
    photo: function (i) { var b = document.getElementById('ph544'); if (!b) return; b.innerHTML = dishPhoto(i); try { loadDishPhotos(); } catch (e) { } },
    full: function (i) { closeSheet517(); openMainTab('Planner'); try { openRecipeDetail(i); } catch (e) { } },
    set: function (i) { var r = recipes[i]; if (!usable(r, cur.meal)) return; mp()[cur.d + '|' + cur.meal] = r[1]; prune(); sv(); var d = cur.d; render(); closeSheet517(); if (view === 'Week') daySheet(d); },
    clear: function () { delete mp()[cur.d + '|' + cur.meal]; sv(); render(); slotSheet(cur.d, cur.meal); },
    fill: function (tn, where) { fillDays(DTM[tn] ? tn : '', where === 'week' ? week() : [where]); prune(); sv(); closeSheet517(); render(); },
    useWeek: function (k) { WT[k][2](week()); prune(); sv(); view = 'Week'; render(); },
    copy: function (d) {
      var to = document.getElementById('cp544').value, m = mp(), ds = to === 'week' ? week().filter(function (x) { return x !== d; }) : [to];
      ds.forEach(function (x) { ORDER.forEach(function (meal) { var v = m[d + '|' + meal]; if (v) m[x + '|' + meal] = v; else delete m[x + '|' + meal]; }); });
      sv(); closeSheet517(); render();
    },
    off: function (v) { off = v ? 1 : 0; render(); },
    groceries: function () { var w = week()[0]; openMainTab('Planner'); try { switchPlanner('Groceries'); if (off) selectPlanDate(w); } catch (e) { } },
    build: build, ownList: ownList,
    ob: function (k, v) { ob[k] = v; },
    obm: function (m) { var p = ob.m.indexOf(m); if (p >= 0) ob.m.splice(p, 1); else ob.m.push(m); syncName(); drawBuild(); },
    obi: function (k, j, v) { ob.it[k][j] = j ? Math.max(0, Math.round(+String(v).replace(/[^\d.]/g, '') || 0)) : String(v).trim().toLowerCase(); syncName(); drawBuild(); },
    obx: function (k) { ob.it.splice(k, 1); if (!ob.it.length) ob.it.push(['', 100]); syncName(); drawBuild(); },
    oba: function () { syncName(); ob.it.push(['', 100]); drawBuild(); },
    obs: function () { syncName(); saveOwn(); },
    _t: { DT: DT, WT: WT, cands: cands, fillDays: fillDays, week: week, chosen: chosen }
  };
  function syncName() { var i = document.getElementById('on544'); if (i) ob.n = i.value; }
  syncOwn();
  decorate();
})();
;window.__myfitFeatures++;

/* ===== selfprogress.e5d8fdd550.js ===== */
/* MyFit 5.44.0: self-serve mode, part 3 (progress and a quiet coach).
   For self-serve or Mix users, the Dashboard gets a "My week so far" card: planned versus done workouts, protein days
   and planned meals eaten, plus one short coach line. "Ask <coach> to look over my plan" opens a rule-based review of
   the user's own week (muscle groups, rest days, protein in planned meals). The coach only advises; nothing changes
   unless the user edits their plan. Offline, no AI, no network. */
(function () {
  "use strict";
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var DF = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  function has() { return typeof S !== 'undefined' && !!S && !!S.self543; }
  function wk() { return has() && S.self543.wk === 1 && Array.isArray(S.self543.days); }
  function fd() { return has() && S.self543.food === 1; }
  function addD(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
  function week() { var d = today(), x = new Date(d + 'T12:00:00'), k = (x.getDay() + 6) % 7, s = addD(d, -k), o = []; for (var i = 0; i < 7; i++) o.push(addD(s, i)); return o; }
  function coach() { try { var e = activeCoach(), t = avatarChoice(coachPrefs(), e); return String(character58(e, t)[0] || 'Coach').split(' ')[0]; } catch (x) { return 'Coach'; } }
  function trainedDates() { var o = {}; Object.keys(S.setDetails || {}).forEach(function (k) { var p = k.split('|'), d = /^\d{4}-\d{2}-\d{2}$/.test(p[0]) ? p[0] : p[1]; if ((S.setDetails[k] || []).length) o[d] = 1; }); Object.keys(S.work || {}).forEach(function (k) { if (+S.work[k].sets > 0) o[k.split('|')[0]] = 1; }); return o; } // 7.55.1 any logged sets, like every other total
  function cardioDates() { var o = {}; try { ((S.activity5324 && S.activity5324.log) || []).forEach(function (x) { if (x && x.date) o[x.date] = 1; else if (x && x.d) o[x.d] = 1; }); } catch (e) { } return o; }
  function protein(d) { try { var it = []; (S.meals[d] || []).forEach(function (m) { if (!m.drink5326) it = it.concat(m.items || []); }); return totals(it)[1]; } catch (e) { return 0; } }

  function stats() {
    var w = week(), td = today(), ti = w.indexOf(td), tr = trainedDates(), ca = cardioDates(), s = { plan: 0, done: 0, prot: 0, days: 0, mealsPlan: 0, mealsAte: 0 };
    var pt = 0, from = ''; try { pt = targets()[1]; } catch (e) { } try { from = kitchen734.joined(); } catch (e) { }
    w.forEach(function (d, i) {
      if (i > ti || (d < from && !tr[d] && !ca[d] && !(S.meals[d] || []).length)) return; // 7.55.1 not the days before they joined
      s.days++;
      if (wk()) { var x = S.self543.days[i]; if (x && x.t === 'S' && x.m.length) { s.plan++; if (tr[d]) s.done++; } else if (x && x.t === 'C') { s.plan++; if (ca[d] || tr[d]) s.done++; } }
      if (pt && protein(d) >= pt * .9) s.prot++;
      if (fd()) { var mp = S.self543.mp || {}; ['Breakfast', 'Lunch', 'Snack', 'Dinner'].forEach(function (m) { if (mp[d + '|' + m]) { s.mealsPlan++; if ((S.meals[d] || []).some(function (e) { return e.planSlot === d + '|' + m; })) s.mealsAte++; } }); }
    });
    return s;
  }
  function line(s) {
    var n = coach();
    if (wk() && s.plan && s.done >= s.plan) return n + ': Every planned session done so far. That is how it is built.';
    if (wk() && s.plan && s.done < s.plan) return n + ': ' + (s.plan - s.done) + ' planned session' + (s.plan - s.done > 1 ? 's' : '') + ' still open this week. Your plan, your call.';
    if (s.days && s.prot < Math.ceil(s.days / 2)) return n + ': Protein is the easy win this week. Aim for some at every meal.';
    return n + ': I am here if you want a second opinion. Tap below.';
  }
  function card() {
    var s = stats(), h = '<h3>My week so far</h3>';
    if (wk()) h += '<div class="line"><span>Planned sessions done</span><b>' + s.done + ' of ' + s.plan + '</b></div><div class="bar"><i style="width:' + (s.plan ? Math.round(100 * s.done / s.plan) : 0) + '%"></i></div>';
    h += '<div class="line"><span>Protein goal hit</span><b>' + s.prot + ' of ' + s.days + ' days</b></div>';
    if (fd()) h += '<div class="line"><span>Planned meals eaten</span><b>' + s.mealsAte + ' of ' + s.mealsPlan + '</b></div>';
    h += '<p class="say543">' + E(line(s)) + '</p>';
    h += '<button class="b543 alt" onclick="selfProgress544.review()">Ask ' + E(coach()) + ' to look over my plan</button>';
    return h;
  }

  /* ---------- rule-based plan review ---------- */
  function review() {
    var n = coach(), notes = [], good = [];
    if (wk()) {
      var LIB = (window.self543 && self543._t.LIB) || [], G = ['Legs', 'Glutes & hamstrings', 'Chest', 'Back', 'Shoulders', 'Arms', 'Core', 'Full body'], by = {};
      LIB.forEach(function (x) { by[x[0].toLowerCase()] = x[1]; });
      var sets = [0, 0, 0, 0, 0, 0, 0, 0], days = S.self543.days, rest = 0, lift = 0, groupsByDay = [];
      days.forEach(function (d, i) {
        var g = {};
        if (d.t === 'S' && d.m.length) { lift++; d.m.forEach(function (r) { var p = r.split('|'), k = by[p[0].toLowerCase()]; if (k != null) { sets[k] += +p[1] || 0; g[k] = 1; } }); }
        else rest++;
        groupsByDay.push(g);
      });
      if (!lift) notes.push('There are no workout days in your week yet. Tap a day on the Workout tab, or start from a template.');
      if (lift && !rest) notes.push('You have no rest or cardio day. Muscles grow while you recover, so keep at least one easy day.');
      if (lift >= 6) notes.push(lift + ' workout days is a lot. Make sure some are light.');
      [0, 1, 2, 3, 4].forEach(function (k) { if (lift && sets[k] + sets[7] === 0) notes.push('No ' + ['leg', 'glute and hamstring', 'chest', 'back', 'shoulder'][k] + ' work this week. Add a couple of moves for balance.'); });
      [0, 1, 2, 3, 4, 5].forEach(function (k) { if (sets[k] > 22) notes.push(sets[k] + ' sets of ' + G[k].toLowerCase() + ' in one week is high. 10 to 20 is plenty for most people.'); });
      for (var i = 0; i < 7; i++) { var a = groupsByDay[i], b = groupsByDay[(i + 1) % 7]; if (i < 6 && (a[0] || a[1]) && (b[0] || b[1]) && (sets[0] + sets[1]) >= 12) { notes.push('Heavy leg work on ' + DF[i] + ' and ' + DF[i + 1] + '. Back-to-back leg days can leave you sore. Space them out if you can.'); break; } }
      if (lift && notes.length === 0) good.push('Your training week looks balanced: every major muscle group, and time to recover.');
    }
    if (fd()) {
      try {
        var pt = targets()[1], w = (window.selfMeals544 && selfMeals544._t.week()) || [], short = [];
        w.forEach(function (d, i) {
          var p = 0, any = false;
          ['Breakfast', 'Lunch', 'Snack', 'Dinner'].forEach(function (m) { var c = selfMeals544._t.chosen(d, m); if (c) { any = true; p += totals(recipeItems(c.r, m, true))[1]; } });
          if (any && p < pt * .8) short.push(DF[i] + ' (about ' + Math.round(pt - p) + ' g short)');
        });
        if (short.length) notes.push('Planned protein is low on ' + short.slice(0, 3).join(', ') + (short.length > 3 ? ' and more' : '') + '. Try the High protein template or a protein snack.');
        else if (w.some(function (d) { return ['Lunch', 'Dinner'].some(function (m) { return selfMeals544._t.chosen(d, m); }); })) good.push('Your planned meals reach your protein target.');
      } catch (e) { }
    }
    var h = '<div class="sh543"><h2>' + E(n) + ' looked over your plan</h2>';
    if (!notes.length && !good.length) h += '<p>Plan a few days first, then ask me again.</p>';
    good.forEach(function (t) { h += '<p class="say543">✓ ' + E(t) + '</p>'; });
    notes.forEach(function (t) { h += '<p class="say543" style="border-color:var(--k-f2c58b,#f2c58b)">• ' + E(t) + '</p>'; });
    h += '<p><small>These are suggestions only. Nothing changes unless you edit your plan.</small></p>';
    if (wk()) h += '<button class="b543" onclick="closeSheet517();openMainTab(\'Workout\')">Open My week</button>';
    if (fd()) h += '<button class="b543 alt" onclick="closeSheet517();openMainTab(\'Food\')">Open My meals</button>';
    h += '<button class="b543 alt" onclick="closeSheet517()">Close</button></div>';
    sheet517(h);
  }

  var busy = false, obs = null;
  function decorate() {
    if (busy) return; busy = true;
    try {
      var app = document.getElementById('app');
      if (app && typeof tab === 'string' && tab === 'Home' && (wk() || fd()) && !app.querySelector('.ask543')) {
        var c = app.querySelector('.sp544');
        if (!c) { c = document.createElement('section'); c.className = 'sp544'; var tip = app.querySelector('.tip538'); if (tip) tip.after(c); else app.prepend(c); }
        var h = card(); if (c.__h !== h) { c.innerHTML = h; c.__h = h; }
      }
    } catch (e) { if (window.console) console.warn('selfprogress544', e); }
    finally { if (obs) obs.takeRecords(); busy = false; }
  }
  var appEl = document.getElementById('app');
  if (appEl) { obs = new MutationObserver(decorate); obs.observe(appEl, { childList: true }); }
  window.selfProgress544 = { review: review, _t: { stats: stats } };
  decorate();
})();
;window.__myfitFeatures++;

/* ===== intensity.61da34c14f.js ===== */
/* MyFit 5.50.0 "intensity" layer: workouts that match training experience, and session length that is honest.
   - One question, asked once (Dashboard card) and changeable in Profile/Settings: "How long have you been training?"
     Brand new -> beginner, under 1 year -> some, 1 to 3 years -> exp, 3+ years -> exp + adv flag (S.train537.adv).
     The same setting as Workout > My training plan > Experience (cardio layer), so nothing is duplicated.
   - Experienced (1+ years): a barbell main lift first when the gym has one, 4 to 5 heavier sets on it, at least 3 sets
     on other moves. 3+ years: 5 sets of 3 to 5 plus back-off sets. A "go heavier" cue sits on the live workout.
   - Session length: each set is timed with its rest (heavy sets 3.5 min, other sets 2.25 min), and the chosen time is
     filled with more sets, then more moves from a gym-checked pool, up to a safe weekly-volume cap per level.
   Coach workouts only. Self-serve days (ss0-ss6) are left exactly as the user built them. Offline, no network. */
(function () {
  "use strict";
  if (typeof exerciseList !== 'function') return;
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function T() { S.train537 = S.train537 || {}; return S.train537; }
  function lvl() { var t = T(), l = t.level || ((+S.profile.activity >= 1.55) ? 'some' : 'beginner'); return l === 'exp' && t.adv ? 'adv' : l; }
  function sv() { try { save(); } catch (e) { } }
  var ANS = [['beginner', 'Brand new', 'Just starting, or back after a long break'], ['some', 'Under 1 year', 'I know the basic lifts'], ['exp', '1 to 3 years', 'I train regularly and lift with good form'], ['adv', '3+ years', 'Years of steady training, I know my numbers']];
  function setLvl(k) { var t = T(); if (!t.start) try { t.start = today(); } catch (e) { } t.level = k === 'adv' ? 'exp' : k; t.adv = k === 'adv' ? 1 : 0; t.lvAsked = 1; sv(); }

  /* ---------- gear check ---------- */
  var REQ = { 'Barbell back squat': 'barbell', 'Front squat': 'barbell', 'Deadlift': 'barbell', 'Barbell Romanian deadlift': 'barbell', 'Barbell bench press': 'barbell+bench', 'Incline barbell press': 'barbell+bench', 'Barbell overhead press': 'barbell', 'Barbell row': 'barbell', 'Pull-up': 'pullup', 'Chin-up': 'pullup', 'Barbell hip thrust': 'barbell+bench', 'Good morning': 'barbell', 'Barbell curl': 'barbell' };
  function req(n) { if (REQ[n] != null) return REQ[n]; try { var x = window.self543 && self543._t.LIB.find(function (y) { return y[0] === n; }); if (x) return x[2]; } catch (e) { } return null; }
  function can(n) {
    var r = req(n); if (r == null) return false;
    try { var t = trainingEquipment(), g = new Set(t.gear || []); if (r && !r.split('+').every(function (k) { return g.has(k); })) return false; return gymAllows(n, effectiveGymRestrictions(t)); } catch (e) { return false; }
  }
  /* main barbell lift per day type, best first */
  var MAINL = { lower: ['Barbell back squat', 'Front squat'], posterior: ['Deadlift', 'Barbell Romanian deadlift'], push: ['Barbell bench press', 'Barbell overhead press'], pull: ['Pull-up', 'Barbell row'], upper: ['Barbell bench press', 'Barbell row'], full: ['Barbell back squat', 'Deadlift'] };
  /* the dumbbell or machine move a barbell lift replaces, so the day does not repeat a pattern */
  var REPL = { 'Barbell bench press': ['Dumbbell bench press', 'Dumbbell floor press', 'Push-up'], 'Barbell overhead press': ['Seated shoulder press', 'Dumbbell shoulder press', 'Kettlebell shoulder press', 'Band shoulder press', 'Pike push-up'], 'Barbell row': ['Chest-supported row', 'Dumbbell row', 'Kettlebell row', 'Resistance band row'], 'Pull-up': ['Band pulldown', 'Prone lat pull'], 'Barbell Romanian deadlift': ['Dumbbell Romanian deadlift', 'Kettlebell deadlift', 'Bodyweight hip hinge'], 'Deadlift': [], 'Barbell back squat': ['Dumbbell goblet squat', 'Kettlebell goblet squat', 'Bodyweight squat'], 'Front squat': [] };
  var POOL = {
    lower: ['Bulgarian split squat', 'Walking lunge', 'Leg extension', 'Seated hamstring curl', 'Seated calf raise', 'Dumbbell step-up', 'Wall sit'],
    posterior: ['Barbell hip thrust', 'Hip thrust', 'Seated hamstring curl', 'Good morning', 'Kettlebell swing', 'Cable pull-through', 'Single-leg glute bridge'],
    push: ['Incline dumbbell press', 'Dumbbell fly', 'Cable crossover', 'Arnold press', 'Overhead triceps extension', 'Dumbbell skull crusher', 'Close-grip push-up', 'Cable lateral raise'],
    pull: ['Barbell row', 'Chin-up', 'Dumbbell row', 'Rear delt fly', 'Barbell curl', 'Concentration curl', 'Hanging knee raise', 'Face pull'],
    upper: ['Incline dumbbell press', 'Dumbbell row', 'Arnold press', 'Rear delt fly', 'Hammer curl', 'Overhead triceps extension', 'Hanging knee raise'],
    full: ['Walking lunge', 'Pull-up', 'Dumbbell row', 'Arnold press', 'Kettlebell swing', 'Hanging knee raise', 'Farmer carry']
  };
  var CAP = { beginner: [8, 22], some: [9, 26], exp: [10, 34], adv: [11, 38] };
  var CORE = /plank|dead bug|bird dog|crunch|hollow|side plank|knee raise|mountain|russian twist|pallof/i; /* [max moves, max sets] */

  /* ---------- honest time per row ---------- */
  /* 5.92.0: by move and position only. Rep ranges are rewritten after this layer (goal and coach rules), so a
     rep-based test timed the same plan differently before and after, and sessions came out short. */
  function heavy(n, reps, i) { return i < 2 || /barbell|squat|deadlift|bench press|overhead press|pull-up|chin-up|row\b/i.test(n); }
  function rowMin(row, i) {
    var p = row.split('|'), s = Math.max(1, +p[1] || 1), r = String(p[2] || ''), m = r.match(/(\d+)\s*min/);
    if (m) return s * +m[1];
    if (/sec/.test(r)) return s * 1.25;
    try { var q = window.shortday728 && shortday728.quick(p[0], i); if (q) return s * q.min; } catch (e) { } // 7.29.0 shorter rests
    return s * (heavy(p[0], r, i) ? 3.5 : 2.25);
  }
  function est(l) { return l.reduce(function (a, r, i) { return a + rowMin(r, i); }, 0); }
  /* the coach's per-move set ceiling (coachrules.js trims anything above it afterwards) */
  function coachMax(row) { try { var m = window.coachrules61 && coachrules61.maxSets(row); return m > 0 ? m : Infinity; } catch (e) { return Infinity; } }
  /* warm-up + stretch minutes around the lifting, as the Workout tab shows them */
  function extras(k) { try { return window.fuller539 && fuller539.extras ? fuller539.extras(k) : 0; } catch (e) { return 0; } }
  function sets(l) { return l.reduce(function (a, r) { return a + (+r.split('|')[1] || 0); }, 0); }

  /* ---------- reshape one coach workout ---------- */
  function shape(k, list) {
    var lv = lvl(), out = list.slice(), names = function () { return out.map(function (r) { return r.split('|')[0]; }); };
    if (lv === 'exp' || lv === 'adv') {
      var mainName = (MAINL[k] || []).filter(can)[0];
      if (mainName && names().indexOf(mainName) < 0) {
        var rep = REPL[mainName] || [], at = -1;
        out.forEach(function (r, i) { if (at < 0 && rep.indexOf(r.split('|')[0]) >= 0) at = i; });
        if (at >= 0) out.splice(at, 1);
        out.unshift([mainName, lv === 'adv' ? 5 : 4, lv === 'adv' ? '3–5' : '5–8'].join('|'));
        if (lv === 'adv') out.splice(1, 0, [mainName + ' back-off sets', 2, '8–10'].join('|'));
      } else if (out.length) {
        var p0 = out[0].split('|'); if (/^\d/.test(p0[2] || '')) { p0[1] = Math.max(+p0[1] || 3, lv === 'adv' ? 5 : 4); out[0] = p0.join('|'); }
      }
      out = out.map(function (r, i) { var p = r.split('|'); if (i > 0 && /^\d/.test(p[2] || '') && !/sec|min/.test(p[2])) p[1] = Math.max(+p[1] || 0, 3); return p.join('|'); });
    }
    /* 5.92.0: start from what the coach allows per move; coachrules.js would trim the rest afterwards, and time
       counted for sets that are cut is time the session never gets */
    out = out.map(function (r) { var p = r.split('|'), m = coachMax(r); if (+p[1] > m) { p[1] = m; return p.join('|'); } return r; });
    /* fill the chosen session time */
    var lim = 0; try { lim = sessionMinutes516(); } catch (e) { }
    /* 5.92.0: the target is the chosen time minus the real warm-up and stretch, so the Workout tab total matches it */
    var ext = extras(k), target = lim ? lim - ext : 0, cap = CAP[lv];
    var added = 0;
    if (target > 0 && est(out) < target - 3) {
      /* 1. one more set on the moves that have room (main lifts up to 5, others up to 4) */
      var grew = true;
      while (grew && est(out) < target - 3 && sets(out) < cap[1]) {
        grew = false;
        for (var i = 0; i < out.length && est(out) < target - 3 && sets(out) < cap[1]; i++) {
          var p = out[i].split('|'), max = i === 0 ? 5 : lv === 'beginner' ? 3 : 4;
          if (CORE.test(p[0])) max = 3;
          max = Math.min(max, coachMax(out[i]));
          if (/^\d/.test(p[2] || '') && !/sec|min/.test(p[2]) && +p[1] < max) { p[1] = +p[1] + 1; out[i] = p.join('|'); grew = true; }
        }
      }
      /* 2. more moves from a pool that fits the gym */
      var pool = (POOL[k] || []).filter(function (n) { return names().indexOf(n) < 0 && can(n); });
      while (est(out) < target - 3 && out.length < cap[0] && sets(out) + 3 <= cap[1] && pool.length) {
        var n = pool.shift(), x = null;
        try { x = self543._t.LIB.find(function (y) { return y[0] === n; }); } catch (e) { }
        var reps = x ? x[3] : '10–12';
        if (/^\d+$/.test(reps)) reps = reps + '–' + (+reps + 4);
        var lastCore = out.length && /plank|dead bug|bird dog|crunch|hollow|side plank/i.test(out[out.length - 1].split('|')[0]);
        var row = [n, lv === 'beginner' ? 2 : 3, reps];
        row[1] = Math.max(1, Math.min(row[1], coachMax(row.join('|'))));
        out.splice(lastCore ? out.length - 1 : out.length, 0, row.join('|'));
        added++;
      }
    }
    /* too long for the chosen time: trim sets on the last moves, then drop extra moves (main lifts stay) */
    if (target > 0) {
      var floor = lv === 'beginner' ? 2 : 3, guard = 80;
      var trimSets = function (min, from) {
        for (var j = out.length - 1; j >= from; j--) { var q = out[j].split('|'); if (+q[1] > min && !/sec|min/.test(q[2] || '')) { q[1] = +q[1] - 1; out[j] = q.join('|'); return true; } }
        return false;
      };
      var dropMove = function () {
        if (out.length <= 2) return false;
        for (var z = out.length - 1; z >= 1; z--) { if (!CORE.test(out[z].split('|')[0]) || z === out.length - 1) { out.splice(z, 1); return true; } }
        return false;
      };
      /* 5.92.0: short sessions trim further: fewer moves (down to the main lift + one), then 2 sets a move, then the main lift to 3 */
      while (est(out) > target + 4 && guard--) {
        if (!(trimSets(floor, 1) || dropMove() || trimSets(2, 1) || trimSets(3, 0))) break;
      }
    }
    last = { k: k, lim: lim, now: Math.round(est(out) + ext), added: added, capped: !!target && est(out) < target - 3, lv: lv };
    return out;
  }
  var last = null;
  var _el = exerciseList;
  /* 5.53: coaches 1, 2, 5 and 6 swap gym days for short home circuits (incline push-ups, band rows, march in place).
     Someone with training experience and a real gym gets the full gym plan instead; the coach's own flavour
     (philosophy: exercise order and set bias) is kept. Beginners keep the coach's gentler start. */
  function fullGym() {
    try {
      var t = trainingEquipment(), g = t.gear || [], n = 0;
      if (t.location === 'home' || t.location === 'none') return false;
      ['barbell', 'cable', 'pulldown', 'legPress', 'chestFly', 'legCurl', 'legExtension'].forEach(function (x) { if (g.indexOf(x) >= 0) n++; });
      if (g.indexOf('dumbbells') >= 0 && g.indexOf('bench') >= 0) n++;
      return n >= 3;
    } catch (e) { return false; }
  }
  function circuitCoach() { try { return [1, 2, 5, 6].indexOf(activeCoach()) >= 0; } catch (e) { return false; } }
  function callGym(self, args) {
    var ac = activeCoach, cp = coachPhilosophy, ph = null;
    try { ph = coachPhilosophy(); } catch (e) { }
    activeCoach = function () { return 3; }; coachPhilosophy = function () { return ph; };
    try { return _el.apply(self, args); } finally { activeCoach = ac; coachPhilosophy = cp; }
  }
  window.__gym553 = function (k) { return typeof k === 'string' && !/^ss\d$/.test(k) && k !== 'rest' && lvl() !== 'beginner' && circuitCoach() && fullGym(); };
  exerciseList = function (k) {
    var l = window.__gym553(k) ? callGym(this, arguments) : _el.apply(this, arguments);
    if (typeof k !== 'string' || /^ss\d$/.test(k) || k === 'rest' || k === 'mobility' || !Array.isArray(l) || !l.length || typeof l[0] !== 'string') return l;
    try {
      var o = shape(k, l);
      if (typeof sessionTrim516 !== 'undefined' && sessionTrim516 && last && last.lim) { sessionTrim516.now = last.now; sessionTrim516.limit = last.lim; }
      return o;
    } catch (e) { if (window.console) console.warn('intensity550', e); return l; }
  };

  /* ---------- the question ---------- */
  function sheet() {
    var cur = lvl(), h = '<div class="sh543"><h2>How long have you been training?</h2><p>This sets how hard your coach\'s workouts are. You can change it any time.</p>';
    ANS.forEach(function (a) { h += '<button class="pk543" onclick="intensity550.set(\'' + a[0] + '\')"><span>' + E(a[1]) + '<small>' + E(a[2]) + '</small></span><span class="tg' + (cur === a[0] ? ' done' : '') + '">' + (cur === a[0] ? '✓ Now' : 'Pick') + '</span></button>'; });
    h += '<button class="b543 alt" onclick="closeSheet517()">Close</button></div>';
    sheet517(h);
  }
  function label() { var c = lvl(); return (ANS.find(function (a) { return a[0] === c; }) || ANS[0])[1]; }
  function ask(app) {
    var t = T(); if (t.lvAsked || app.querySelector('.ask543') || app.querySelector('.lv550')) return;
    // Not mid-workout: the answer rebuilds today's plan, so a live session would change under the user (5.91.1).
    if (app.querySelector('#entryPanel')) return;
    try { if (S.self543 && S.self543.wk === 1) return; } catch (e) { }
    var c = document.createElement('section'); c.className = 'lv550 ask543x';
    c.innerHTML = '<h3>How long have you been training?</h3><p>So your workouts match your experience.</p>' + ANS.map(function (a, i) { return '<button class="b543' + (i ? ' alt' : '') + '" onclick="intensity550.set(\'' + a[0] + '\')">' + E(a[1]) + '</button>'; }).join('');
    var tip = app.querySelector('.tip538'); if (tip) tip.after(c); else app.prepend(c);
  }
  function profileRow(app) {
    var anchor = app.querySelector('.mode543'); if (!anchor) return;
    var b = app.querySelector('.lvrow550');
    if (!b) { b = document.createElement('div'); b.className = 'list524 g538 lvrow550'; anchor.after(b); }
    if (anchor.dataset.luPane) b.dataset.luPane = anchor.dataset.luPane;
    b.classList.toggle('lu-off', anchor.classList.contains('lu-off'));
    var h = '<button onclick="intensity550.sheet()"><div>🏋️ Training experience: ' + E(label()) + '<span>Sets how hard your coach\'s workouts are</span></div></button>';
    if (b.__h !== h) { b.innerHTML = h; b.__h = h; }
  }
  /* "go heavier" cue on the live workout, for 1+ years */
  function cue(app) {
    if (lvl() !== 'exp' && lvl() !== 'adv') return;
    if (app.querySelector('.t560')) { app.querySelectorAll('.cue550').forEach(function (x) { x.remove(); }); return; } // the live target already says what to do next
    app.querySelectorAll('b,strong').forEach(function (x) {
      var host = x.parentNode;
      if (/^(Coach.s|Your) target:/.test(x.textContent) && !(host.nextElementSibling && host.nextElementSibling.classList.contains('cue550'))) {
        var s = document.createElement('p'); s.className = 'cue550'; s.style.cssText = 'color:var(--k-c5d6c9,#c5d6c9);font-size:16px;margin:4px 0 10px';
        var nm = typeof entryExercise === 'string' ? entryExercise : '', top = 0;
        if (window.boxJump737 && boxJump737.is(nm)) return;
        try { (S.setDetails[today() + '|' + nm] || []).forEach(function (q) { top = Math.max(top, +q.load || 0); }); } catch (e) { }
        var step = window.inc594 ? inc594(nm, top || (/raise|curl|fly|kickback|face pull|pushdown|extension/i.test(nm) ? 15 : 100)) : 5;
        var kd = measure737.kind(nm); // 7.37.0
        s.textContent = kd === 'help' ? '💪 Hit your reps on every set? Take a little help off next time.' : kd === 'sled' ? '💪 Covered the full distance on every set? Add ' + measure737.step(nm, top) + ' lb next time.' : '💪 Hit the top of the rep range on every set? Add ' + step + ' lb next time.';
        host.after(s);
      }
    });
  }
  var busy = false, obs = null;
  function decorate() {
    if (busy) return; busy = true;
    try {
      var app = document.getElementById('app'), t = typeof tab === 'string' ? tab : '';
      if (app) { if (t === 'Home') ask(app); if (t === 'Profile') profileRow(app); cue(app); }
    } catch (e) { if (window.console) console.warn('intensity550', e); }
    finally { if (obs) obs.takeRecords(); busy = false; }
  }
  var appEl = document.getElementById('app');
  if (appEl) { obs = new MutationObserver(decorate); obs.observe(appEl, { childList: true }); }
  /* the Experience chips in My training plan stay in step (they cannot pick 3+ years, so they clear it) */
  if (window.c537 && typeof c537.set === 'function') { var _cs = c537.set; c537.set = function (k) { if (k === 'level') { T().adv = 0; T().lvAsked = 1; } return _cs.apply(this, arguments); }; }
  if (window.tidy538 && typeof tidy538.settings === 'function') {
    var _set = tidy538.settings;
    tidy538.settings = function () {
      var r = _set.apply(this, arguments);
      try { var box = document.querySelector('#sheet517 .set541'), m = box && box.querySelector('.mode543b'); if (box && !box.querySelector('.lv550b')) { var b = document.createElement('button'); b.className = 'row541 lv550b'; b.innerHTML = '<span>Training experience: ' + E(label()) + '<small>Sets how hard your coach\'s workouts are</small></span>'; b.onclick = sheet; if (m) m.after(b); else box.appendChild(b); } } catch (e) { }
      return r;
    };
  }
  window.intensity550 = { sheet: sheet, set: function (k) { setLvl(k); closeSheet517(); render(); }, _t: { shape: shape, last: function () { return last; }, lvl: lvl }, est: est };
  decorate();
})();
;window.__myfitFeatures++;

/* ===== timer.ef48212d68.js ===== */
/* MyFit 5.51.0 "timer" layer: a countdown timer for timed moves in the live workout (planks, wall sits, marching,
   carries, walks: any target in sec or min). Big clock, 10-second get-ready (7.26.0, was 5), a beep and buzz at the end, a "switch
   sides" cue halfway through "/side" holds, and the round is marked complete when time is up. Keeps the screen awake
   while it runs where the phone allows it. No downloads: the beep is made by the phone (Web Audio). */
(function () {
  "use strict";
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var st = null, iv = 0, ac = null, lock = null;
  function target() {
    try {
      if (typeof entryExercise === 'undefined' || !entryExercise) return null;
      var row = livePlan().find(function (r) { return r[0] === entryExercise; });
      if (!row) return null;
      var m = String(row[2] || '').match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*(sec|min)/i);
      if (!m) return null;
      var k = /min/i.test(m[3]) ? 60 : 1, side = /side/i.test(row[2]);
      return { ex: row[0], lo: +m[1] * k, hi: m[2] ? +m[2] * k : 0, side: side };
    } catch (e) { return null; }
  }
  function fmt(s) { s = Math.max(0, Math.ceil(s)); var m = Math.floor(s / 60), x = s % 60; return m + ':' + (x < 10 ? '0' : '') + x; }
  function beep(f, ms, n) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
      for (var i = 0; i < (n || 1); i++) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * (ms / 1000 + .12);
        o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000);
        o.start(t); o.stop(t + ms / 1000 + .02);
      }
    } catch (e) { }
    try { if (navigator.vibrate) navigator.vibrate(n > 1 ? [250, 120, 250] : 200); } catch (e) { }
  }
  function wake(on) {
    try {
      if (on && !lock && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () { });
      if (!on && lock) { lock.release().catch(function () { }); lock = null; }
    } catch (e) { }
  }
  function left() { if (!st) return 0; var used = st.acc + (st.run ? (Date.now() - st.t0) / 1000 : 0); return st.total + st.ready - used; }
  function stop() { clearInterval(iv); iv = 0; wake(false); }
  function tick() {
    if (!st) return stop();
    var l = left(), box = document.getElementById('tm551');
    if (!box) { if (st.run) { /* panel redrew; keep counting and redraw on next decorate */ } }
    var inReady = l > st.total;
    if (st.ready && !inReady && !st.go) { st.go = 1; beep(880, 220, 1); }
    if (st.side && !st.half && l <= st.total / 2) { st.half = 1; beep(660, 200, 2); }
    if (l <= 3.05 && l > 0 && !inReady && st.last !== Math.ceil(l)) { st.last = Math.ceil(l); beep(520, 90, 1); }
    if (l <= 0) {
      stop(); beep(990, 400, 2);
      var ex = st.ex; st = { ex: ex, done: 1 };
      var b = [].slice.call(document.querySelectorAll('#entryPanel button')).find(function (x) { return /logTimedRound\(1\)/.test(x.getAttribute('onclick') || ''); });
      if (b) b.click(); else draw();
      return;
    }
    paint();
  }
  function paint() {
    var c = document.getElementById('tm551c'), s = document.getElementById('tm551s'); if (!c || !st) return;
    var l = left(), inReady = l > st.total;
    c.textContent = inReady ? Math.ceil(l - st.total) : fmt(st.side && l > st.total / 2 ? l - st.total / 2 : l);
    s.textContent = inReady ? 'Get ready' : st.side ? (l > st.total / 2 ? 'First side' : 'Switch sides: second side') : st.run ? 'Hold it' : 'Paused';
  }
  function box(t) {
    var cur = st && st.ex === t.ex ? st : null, sec = chosen(t);
    var h = '<div id="tm551" style="background:var(--k-142019,#142019);border:2px solid var(--k-a5ef91,#a5ef91);border-radius:16px;padding:14px;margin:12px 0;text-align:center">';
    h += '<div style="font-size:15px;color:var(--k-c5d6c9,#c5d6c9);font-weight:700;letter-spacing:.5px">⏱ TIMER</div>';
    h += '<div id="tm551c" style="font-size:60px;font-weight:800;line-height:1.1;color:var(--k-eef5ef,#eef5ef);font-variant-numeric:tabular-nums">' + (cur && cur.run !== undefined && !cur.done ? '' : fmt(sec)) + '</div>';
    h += '<div id="tm551s" style="font-size:18px;color:var(--k-a5ef91,#a5ef91);font-weight:700;min-height:24px">' + (cur && cur.done ? '✓ Round saved. Rest, then start the next one.' : t.side ? 'Each side, with a cue to switch' : '') + '</div>';
    if (!cur || cur.done) {
      if (t.hi && t.hi !== t.lo) {
        h += '<div style="display:flex;gap:8px;margin:10px 0 4px">' + [t.lo, t.hi].map(function (v, i) { var on = (window.__tm551pick || {})[t.ex] === v || (!(window.__tm551pick || {})[t.ex] && !i); return '<button style="flex:1;min-height:48px;font-size:18px;' + (on ? '' : 'background:var(--k-304238,#304238);color:var(--k-eef5ef,#eef5ef)') + '" onclick="timer551.pick(' + JSON.stringify(t.ex).replace(/"/g, '&quot;') + ',' + v + ')">' + fmt(v) + '</button>'; }).join('') + '</div>';
      }
      h += '<button style="width:100%;min-height:56px;font-size:20px;margin-top:8px" onclick="timer551.start()">▶ Start timer</button>';
    } else {
      h += '<div style="display:flex;gap:8px;margin-top:10px"><button style="flex:1;min-height:56px;font-size:19px" onclick="timer551.pause()">' + (cur.run ? '❚❚ Pause' : '▶ Resume') + '</button><button style="flex:1;min-height:56px;font-size:19px;background:var(--k-304238,#304238);color:var(--k-eef5ef,#eef5ef)" onclick="timer551.reset()">Reset</button></div>';
    }
    return h + '</div>';
  }
  function draw() {
    var p = document.getElementById('entryPanel'); if (!p) return;
    var t = target(), old = document.getElementById('tm551');
    if (!t) { if (old) old.remove(); return; }
    if (st && st.ex !== t.ex && !st.done) { stop(); st = null; }
    if (st && st.done && st.ex !== t.ex) st = null;
    var mark = [].slice.call(p.querySelectorAll('button')).find(function (x) { return /logTimedRound\(1\)/.test(x.getAttribute('onclick') || ''); });
    var html = box(t), w = document.createElement('div'); w.innerHTML = html; var nb = w.firstChild;
    if (old) old.replaceWith(nb); else if (mark) mark.before(nb); else { var h = p.querySelector('.live-exercise-heading'); if (h) h.after(nb); else p.appendChild(nb); }
    if (st && !st.done) paint();
  }
  function chosen(t) { var p = (window.__tm551pick || {})[t.ex]; return p || t.lo; }
  window.timer551 = {
    pick: function (ex, v) { (window.__tm551pick = window.__tm551pick || {})[ex] = v; draw(); },
    start: function () {
      var t = target(); if (!t) return;
      var one = chosen(t), total = t.side ? one * 2 : one;
      try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); } catch (e) { }
      st = { ex: t.ex, total: total, ready: 10, acc: 0, t0: Date.now(), run: true, side: t.side };
      clearInterval(iv); iv = setInterval(tick, 200); wake(true); draw();
    },
    pause: function () {
      if (!st || st.done) return;
      if (st.run) { st.acc += (Date.now() - st.t0) / 1000; st.run = false; clearInterval(iv); iv = 0; wake(false); }
      else { st.t0 = Date.now(); st.run = true; clearInterval(iv); iv = setInterval(tick, 200); wake(true); }
      draw();
    },
    reset: function () { stop(); st = null; draw(); },
    /* prime: phones only allow sound after a tap, so a tap in the workout gets it ready (7.31.2) */
    _t: { target: target, beep: beep, wake: wake, running: function () { return !!(st && st.run && !st.done); }, prime: function () { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) { } } }
  };
  var app = document.getElementById('app'), busy = false, obs = null;
  function decorate() { if (busy) return; busy = true; try { if (document.getElementById('entryPanel')) draw(); else if (st && !st.done) { /* left the workout */ } } catch (e) { if (window.console) console.warn('timer551', e); } finally { if (obs) obs.takeRecords(); busy = false; } }
  if (app) { obs = new MutationObserver(decorate); obs.observe(app, { childList: true, subtree: false }); }
  decorate();
})();
;window.__myfitFeatures++;

/* ===== session.5213e691cf.js ===== */
/* MyFit 5.52.0 "session" layer.
   1. Sheets keep their scroll place when they redraw themselves (picking cardio you enjoy, a goal, a filter chip,
      adding a move to a self-serve day): the page no longer jumps to the top on every tap.
   2. The live workout keeps the screen awake while it is open (where the phone allows it).
   3. If the phone sleeps or closes the app mid-workout, opening MyFit again goes straight back into the same
      workout and exercise (same day, within 4 hours). Nothing is sent anywhere: a tiny note in localStorage. */
(function () {
  "use strict";
  /* ---------- 1. keep sheet scroll on redraw ---------- */
  function h2Of(html) { var m = String(html || '').match(/<h2[^>]*>([\s\S]*?)<\/h2>/i); return m ? m[1].replace(/<[^>]+>/g, '').trim() : ''; }
  if (typeof sheet517 === 'function') {
    var sheetPrev = sheet517;
    sheet517 = function (html) {
      var box = document.getElementById('sheet517'), keep = null;
      try {
        if (box && !box.hidden && typeof html === 'string') {
          var p = box.querySelector('.panel517'), h = p && p.querySelector('h2');
          if (p && h && h.textContent.trim() === h2Of(html) && h2Of(html)) keep = { p: p.scrollTop, b: box.scrollTop };
        }
      } catch (e) { }
      var r = sheetPrev.apply(this, arguments);
      if (keep) try {
        var np = box.querySelector('.panel517');
        if (np) np.scrollTop = keep.p; box.scrollTop = keep.b;
      } catch (e) { }
      return r;
    };
  }

  /* ---------- 2 + 3. live workout: screen awake, resume after sleep ---------- */
  var KEY = 'myfit-live-session-v1:' + (typeof activeProfileId !== 'undefined' ? activeProfileId : 'original'), lock = null, want = false;
  try { localStorage.removeItem('myfit-live-session-v1'); } catch (e) { }
  function live() { try { return entryMode === 'live'; } catch (e) { return false; } }
  function wake(on) {
    want = on;
    try {
      if (on && !lock && !document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener && l.addEventListener('release', function () { lock = null; }); if (!want) { l.release().catch(function () { }); } }).catch(function () { });
      if (!on && lock) { lock.release().catch(function () { }); lock = null; }
    } catch (e) { }
  }
  var saved = null; try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
  var restored = false;
  function note() {
    try {
      if (!restored) return;
      if (live()) localStorage.setItem(KEY, JSON.stringify({ d: today(), w: entryWorkout || '', x: entryExercise || '', r: restUntil || 0, t: Date.now() }));
      else localStorage.removeItem(KEY);
    } catch (e) { }
  }
  function toast(msg) {
    try {
      var t = document.createElement('div');
      t.setAttribute('role', 'status');
      t.style.cssText = 'position:fixed;left:12px;right:12px;top:12px;z-index:9999;background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714);font-weight:800;font-size:18px;padding:14px 16px;border-radius:14px;box-shadow:0 6px 20px var(--s-00000066,rgba(0,0,0,.4));text-align:center';
      t.textContent = msg; document.body.appendChild(t);
      setTimeout(function () { t.remove(); }, 4500);
    } catch (e) { }
  }
  function blocked() { return !!(document.querySelector('#lgGate1:not([hidden])') || (document.getElementById('orientation') && !document.getElementById('orientation').hidden)); }
  function uncover(ms) { if (window.reopen752) reopen752.done(ms); }
  function restore() {
    if (restored) return; restored = true;
    try {
      var s = saved;
      var late = !!s && !live() && !!window.liveDay762 && liveDay762(s); // 7.62.0 started before midnight
      if (!s || live() || (!late && s.d !== today()) || Date.now() - s.t > 4 * 3600e3 || blocked()) { note(); uncover(); return; }
      if (typeof tab !== 'undefined' && !/^(Home|Workout)$/.test(tab)) { note(); uncover(); return; }
      tab = 'Home'; entryMode = 'live'; entryNotice = ''; entryWorkout = s.w || ''; entryExercise = s.x || '';
      if (s.r && s.r > Date.now()) restUntil = s.r;
      try { document.getElementById('date').value = today(); } catch (e) { }
      render(); window.scrollTo(0, 0);
      toast('Welcome back. Your workout is right where you left it.');
    } catch (e) { if (window.console) console.warn('session552 restore', e); uncover(); }
    note();
  }
  var app = document.getElementById('app'), busy = false, obs = null;
  function decorate() {
    if (busy) return; busy = true;
    try { note(); wake(live()); } catch (e) { } finally { if (obs) obs.takeRecords(); busy = false; }
  }
  if (app) { obs = new MutationObserver(decorate); obs.observe(app, { childList: true, subtree: false }); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { note(); lock = null; } else wake(live()); });
  window.addEventListener('pagehide', note);
  function go() { setTimeout(restore, 300); }
  if (document.readyState === 'complete') go(); else {
    window.addEventListener('load', go);
    // 7.52.1 with a workout waiting, as soon as the last file is in, not after every picture
    if (window.reopen752 && reopen752.on) document.addEventListener('DOMContentLoaded', function () { setTimeout(restore, 0); });
  }
  window.session552 = { restore: restore, _key: KEY };
})();
;window.__myfitFeatures++;

/* ===== lasttime.f107fbdee2.js ===== */
/* MyFit 5.55.0 "lasttime" layer: beat last time.
   Live workout: a Last time card (every set from the last session of this exercise), Today's target
   (double progression: all sets at the top of the rep range without a grind -> +5 lb, or +10 lb on big
   lower-body lifts; otherwise the same weight and one more rep; hold after a grind or a poor recovery
   check-in), weight and reps filled in with the target, a ▲ / = badge on each set compared with the same
   set last time, and a 🏆 banner for a new best. Workout recap: "You beat last time on X of Y exercises",
   a badge per exercise, and short notes for next time. Reads S.setDetails only. Nothing leaves the phone. */
(function () {
  "use strict";
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var BIG = /squat|deadlift|leg press|hip thrust|romanian|good morning/i;
  function day0() { try { return today(); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  /* 7.37.0 a box jump's height stands in for the load here, so "more" means a higher box */
  function isBox(name) { return !!(window.boxJump737 && boxJump737.is(name)); }
  /* 7.37.0 movemeasure.js: on an assisted machine `load` stands for the help here, so less is better; on a sled `reps` stands for metres */
  function isHelp(name) { return measure737.kind(name) === 'help'; }
  function isSled(name) { return measure737.kind(name) === 'sled'; }
  function unit(name) { return isBox(name) ? ' in' : isHelp(name) ? ' lb of help' : ' lb'; }
  function far(name) { return isSled(name) ? ' m' : ''; }
  function zero(name) { return isHelp(name) ? 'No help' : isSled(name) ? 'Empty sled' : 'Bodyweight'; }
  function chip(name, s) { return (+s.load ? lb(s.load) + (isBox(name) ? ' in' : isHelp(name) ? ' lb help' : '') : isHelp(name) ? 'No help' : isSled(name) ? 'Empty' : 'BW') + ' × ' + s.reps + far(name); }
  function beats(name, x, y) { return isHelp(name) ? x < y : x > y; }
  function body(name) { try { return liveQuick725.body(name); } catch (e) { return false; } }
  function sets(date, name) { try { var a = (S.setDetails && S.setDetails[date + '|' + name] || []).filter(function (s) { return s && isFinite(s.reps) && s.reps > 0; }); a = measure737.read(name, a); return isBox(name) ? a.map(function (s) { return Object.assign({}, s, { load: +s.height || 0 }); }) : isHelp(name) ? a.map(function (s) { return Object.assign({}, s, { load: +s.assist || 0 }); }) : isSled(name) ? a.map(function (s) { return Object.assign({}, s, { reps: s.dist }); }) : a; } catch (e) { return []; } }
  function past(date, name) { var a = sets(date, name); return isBox(name) ? a.filter(function (s) { return s.load > 0; }) : isHelp(name) ? a.filter(function (s) { return s.assist != null; }) : a; } // jumps logged before 7.37.0 have no height
  /* the most recent earlier session of this exercise that has detailed sets */
  function lastSession(name, before) {
    var best = null;
    try {
      Object.keys(S.setDetails || {}).forEach(function (k) {
        var i = k.indexOf('|'), d = k.slice(0, i), n = k.slice(i + 1);
        if (n !== name || d >= before) return;
        var a = past(d, n); if (!a.length) return;
        if (!best || d > best.date) best = { date: d, a: a };
      });
    } catch (e) { }
    return best;
  }
  function allBefore(name, before) {
    var out = [];
    try { Object.keys(S.setDetails || {}).forEach(function (k) { var i = k.indexOf('|'), d = k.slice(0, i); if (k.slice(i + 1) === name && d < before) out = out.concat(past(d, name)); }); } catch (e) { }
    return out;
  }
  function range(txt) {
    var m = String(txt || '').match(/(\d+)\s*(?:[–-]\s*(\d+))?/);
    if (!m || /sec|min/i.test(txt)) return null;
    return { lo: +m[1], hi: +(m[2] || m[1]), side: /side/i.test(txt) };
  }
  function topLoad(a, name) { if (name && isHelp(name)) return a.length ? Math.min.apply(null, a.map(function (s) { return +s.load || 0; })) : 0; return a.reduce(function (m, s) { return Math.max(m, +s.load || 0); }, 0); }
  function e1(s, name) { if (name && isHelp(name)) return measure737.lifted({ assist: s.load }) * (1 + (+s.reps || 0) / 30); return (+s.load || 0) * (1 + (+s.reps || 0) / 30) + (+s.load ? 0 : (+s.reps || 0)); }
  function bestSet(a, name) { return a.reduce(function (b, s) { return !b || e1(s, name) > e1(b, name) ? s : b; }, null); }
  function lb(n) { return Math.round(n * 10) / 10; }
  /* 5.94.0 the jump fits the lift: 10 lb on heavy barbell and leg press work, 2.5 lb on small
     dumbbell and cable moves (a 15 lb lateral raise to 20 lb is a 33% jump), 5 lb otherwise */
  var SMALL594 = /raise|curl|fly|flye|kickback|face pull|pushdown|triceps|extension|shrug|pull-?apart|reverse fly|rear delt|calf/i;
  /* 7.45.0 smaller steps: 5 lb on a barbell, 2.5 lb on light dumbbells and 5 lb on heavier ones, 10 lb only on a heavy leg press */
  function inc594(name, W) {
    if (/leg press/i.test(name) && W >= 200) return 10;
    if (/dumbbell|kettlebell/i.test(name)) return W < 25 ? 2.5 : 5;
    if (SMALL594.test(name) && !/leg extension|leg press/i.test(name)) return W >= 60 ? 5 : 2.5;
    return W <= 20 ? 2.5 : 5;
  }
  window.inc594 = inc594;
  function rec() { try { if (window.progress745 && (progress745.easy() || progress745.lowWhy())) return 'recover'; return recoveryAdvice(S.recovery && S.recovery[day0()]); } catch (e) { return 'baseline'; } }
  /* 7.37.0 box jumps: same reps, and a higher box after two sessions with every rep made and nothing hard (or one that felt easy) */
  function jump(name, last, rng, recovery) {
    var a = last.a, H = topLoad(a), top = rng ? rng.hi : Math.max.apply(null, a.map(function (s) { return +s.reps; })), B = boxJump737;
    var t = { W: H, load: H, inc: 0, kind: 'more', reps: rng ? (rng.lo === rng.hi ? rng.hi + '' : rng.lo + '–' + rng.hi) : top + '' };
    function hard(l) { return l.some(function (s) { return +s.effort >= 9 || (s.aim && +s.effort > +s.aim); }); }
    function made(l) { var m = topLoad(l), at = l.filter(function (s) { return +s.load === m; }); return at.length >= Math.min(2, l.length) && at.every(function (s) { return +s.reps >= top; }) && !hard(l); }
    var safe = function (f) { try { return f(); } catch (e) { return false; } }, M = window.coachMethod730;
    var away = safe(function () { return restday620.welcome(); }), easyWeek = safe(function () { return M.lighter(M.style()); });
    var before = lastSession(name, last.date), easy = a.filter(function (s) { return s.aim && !s.auto && +s.effort < +s.aim; }).length * 2 > a.length;
    var next = B.up(H), low = B.down(H) || H;
    if (recovery === 'stop' || recovery === 'recover' || recovery === 'light') { t.kind = 'hold'; t.load = low; t.why = 'Your check-in says take it easier, so use a lower box today, or skip the jumps.'; }
    else if (away) { t.kind = 'hold'; t.load = low; t.why = 'You’ve been away for a bit, so start on a lower box. Next time builds back up from today.'; }
    else if (hard(a)) { t.kind = 'hold'; t.load = +a[a.length - 1].load || H; t.why = 'Last time was hard. Stay on this box until your landings are soft and quiet.'; }
    else if (easyWeek) { t.kind = 'hold'; t.why = 'This is your lighter week, so stay on this box.'; }
    else if (made(a) && (easy || (before && topLoad(before.a) >= H && made(before.a))) && next) { t.kind = 'up'; t.load = next; t.why = (easy ? H + ' in felt easy last time.' : 'You made every jump at ' + H + ' in twice.') + ' Try the ' + next + ' in box.'; }
    else if (made(a)) { t.why = next ? 'You made every jump last time. Do it again, then go higher.' : 'Stay at this height and make each landing softer.'; }
    else { t.why = 'Same box. Go higher once you make all ' + top + ' reps on every set.'; }
    t.inc = t.load - H;
    return t;
  }
  /* 7.37.0 an assisted machine and a sled. Same idea as every other lift: do all of it on every set, then make it
     harder. On the machine harder means less help; on the sled it means more weight over the same distance. */
  function helpOrSled(name, last, rng, recovery) {
    var H = isHelp(name), a = last.a, W = topLoad(a, name), top = rng ? rng.hi : Math.max.apply(null, a.map(function (s) { return +s.reps; })), st = measure737.step(name, W);
    var t = { W: W, load: W, inc: 0, kind: 'more', reps: rng ? (rng.lo === rng.hi ? rng.hi + '' : rng.lo + '–' + rng.hi) : top + '' };
    var safe = function (f) { try { return f(); } catch (e) { return false; } }, M = window.coachMethod730;
    var atW = a.filter(function (s) { return (+s.load || 0) === W; }), all = atW.length >= Math.min(2, a.length) && atW.every(function (s) { return +s.reps >= top; });
    var hard = a.some(function (s) { return +s.effort >= 9 && +s.effort > (+s.aim || 0); });
    var easier = H ? W + st : Math.floor(W * 0.8 / 10) * 10, full = name.replace(/^\s*assisted\s+/i, '').toLowerCase();
    var same = H ? W ? 'the same help' : 'no help' : 'the same weight';
    if (recovery === 'stop' || recovery === 'recover') { t.kind = 'hold'; t.load = easier; t.why = H ? 'Your check-in says recover today, so take a bit more help and stop well short of failure.' : 'Your check-in says recover today, so go lighter and walk it.'; }
    else if (safe(function () { return restday620.welcome(); })) { t.kind = 'hold'; t.load = easier; t.why = 'You’ve been away for a bit, so ' + (H ? 'take a bit more help' : 'start lighter') + ' today. Next time builds back up from here.'; }
    else if (recovery === 'light') { t.kind = 'hold'; t.why = 'Your check-in says take it easier, so keep ' + same + '.'; }
    else if (hard) { t.kind = 'hold'; t.why = H ? 'Last time was tough. Keep ' + same + ' and make the reps cleaner.' : 'Last time was tough. Keep the same weight, with short, quick steps.'; }
    else if (safe(function () { return M.lighter(M.style()); })) { t.kind = 'hold'; t.why = 'This is your lighter week, so keep ' + same + '.'; }
    else if (all && H && !W) { t.kind = 'hold'; t.why = 'You don’t need the help any more. You can swap this for a full ' + full + '.'; }
    else if (all && H) { t.kind = 'up'; t.load = Math.max(0, W - st); t.why = 'Every set hit ' + top + ' last time. ' + (t.load ? 'Try ' + (W - t.load) + ' lb less help.' : 'Try it without help.'); }
    else if (all) { t.kind = 'up'; t.load = W + st; t.why = 'You covered ' + top + ' m on every set last time. Add ' + st + ' lb.'; }
    else if (H) { t.why = 'Keep ' + same + '. Aim for one more rep than last time on each set, up to ' + top + '.'; }
    else { t.why = 'Same weight. Go heavier once you cover all ' + top + ' m on every set.'; }
    t.inc = t.load - W;
    t.note = t.kind === 'up' ? H ? t.load ? 'go down to ' + lb(t.load) + ' lb of help' : 'try it without help' : 'go up to ' + lb(t.load) + ' lb' :
      H ? (W ? lb(t.load) + ' lb of help again' : 'no help again') + (all ? '' : ', one more rep') : (W ? lb(t.load) + ' lb' : 'empty sled') + ' again, all ' + top + ' m';
    return t;
  }
  /* the target for a session that follows `last` */
  function target(name, last, rng, recovery) {
    if (window.sore759) recovery = sore759.recovery(name, recovery); // 7.59.0 sore in one place holds only the lifts that use it
    if (isBox(name)) return jump(name, last, rng, recovery);
    if (isHelp(name) || isSled(name)) return helpOrSled(name, last, rng, recovery);
    var a = last.a, W = topLoad(a), top = rng ? rng.hi : Math.max.apply(null, a.map(function (s) { return +s.reps; }));
    var atW = a.filter(function (s) { return (+s.load || 0) === W; });
    var maxEff = a.reduce(function (m, s) { return Math.max(m, +s.effort > (+s.aim || 0) ? +s.effort : 0); }, 0); // 7.25.0 a hard set the coach asked for is not a grind
    var allTop = atW.length && atW.every(function (s) { return +s.reps >= top; }) && a.length >= Math.min(2, a.length);
    var unit = rng && rng.side ? ' a side' : '';
    var t = { W: W, kind: 'more', inc: 0, reps: rng ? (rng.lo === rng.hi ? rng.hi + '' : rng.lo + '–' + rng.hi) : top + '' };
    if (recovery === 'stop' || recovery === 'recover') { t.kind = 'hold'; t.why = (window.sore759 && sore759.why(name, W)) || 'Your check-in says recover today. Keep ' + (W ? W + ' lb' : 'it easy') + ' and stop well short of failure.'; }
    else if (maxEff >= 9) { t.kind = 'hold'; t.why = 'Last time was a grind (effort ' + maxEff + '). Same weight, cleaner reps.'; }
    else if (allTop) {
      if (W > 0) { t.inc = inc594(name, W); t.kind = 'up'; t.why = '+' + t.inc + ' lb. You owned ' + W + ' lb last time: every set hit ' + top + ' reps' + unit + '.'; }
      else { t.kind = 'reps'; t.reps = (top + 1) + ''; t.why = 'Every set hit ' + top + unit + ' last time. Aim for ' + (top + 1) + ' today.'; }
    } else { t.why = 'Same weight. Aim for one more rep than last time on each set, up to ' + top + unit + '.'; }
    t.load = W + t.inc;
    return t;
  }
  function badge(now, then, name) {
    if (!then) return '<span class="eq560">New set</span>';
    var dl = (+now.load || 0) - (+then.load || 0), dr = (+now.reps || 0) - (+then.reps || 0);
    if (isHelp(name) && dl) return dl < 0 ? '<span class="up560">▲ ' + lb(-dl) + ' lb less help</span>' : '<span class="eq560">More help</span>';
    if (dl > 0) return '<span class="up560">▲ +' + lb(dl) + unit(name) + '</span>';
    if (dl === 0 && dr > 0) return '<span class="up560">▲ +' + dr + (far(name) || ' rep' + (dr > 1 ? 's' : '')) + '</span>';
    if (dl === 0 && dr === 0) return '<span class="eq560">= Same</span>';
    if (dl < 0 && !isBox(name) && !isSled(name) && e1(now) >= e1(then)) return '<span class="up560">▲ More reps</span>';
    return '<span class="eq560">' + (dl < 0 ? isBox(name) ? 'Lower box' : 'Lighter' : 'Close') + '</span>';
  }
  var css = document.createElement('style');
  css.textContent =
    '.c560{background:var(--k-1b2721,#1b2721);border:1px solid var(--k-2d3d33,#2d3d33);border-radius:18px;padding:14px;margin:12px 0;color:var(--k-eef5ef,#eef5ef)}.c560 h4{font-size:15px;letter-spacing:.6px;margin:0 0 8px;color:var(--k-c5d6c9,#c5d6c9);text-transform:uppercase}' +
    '.c560 .sets{display:flex;gap:6px;flex-wrap:wrap}.c560 .sets span{background:var(--k-22302a,#22302a);border-radius:10px;padding:8px 10px;font-size:17px;font-weight:800}.c560 p{margin:8px 0 0;font-size:16px;color:var(--k-c5d6c9,#c5d6c9)}' +
    '.t560{background:var(--k-142019,#142019);border:2px solid var(--k-a5ef91,#a5ef91)}.t560 .big{font-size:27px;font-weight:800;color:var(--k-a5ef91,#a5ef91);line-height:1.2}.t560 p{color:var(--k-eef5ef,#eef5ef)}' +
    '.r560{display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--k-22302a,#22302a);border-radius:12px;padding:10px 12px;margin:6px 0;font-size:17px}.r560.wait{opacity:.6}' +
    '.up560{background:var(--k-a5ef91,#a5ef91);color:var(--k-101714,#101714);border-radius:999px;padding:4px 10px;font-size:14px;font-weight:800;white-space:nowrap}.eq560{background:var(--k-304238,#304238);color:var(--k-eef5ef,#eef5ef);border-radius:999px;padding:4px 10px;font-size:14px;font-weight:800;white-space:nowrap}' +
    '.pr560{background:linear-gradient(135deg,var(--k-a5ef91,#a5ef91),var(--k-e6c35c,#e6c35c));color:var(--k-101714,#101714);border-radius:16px;padding:14px;font-weight:800;font-size:19px;text-align:center;margin:12px 0}.pr560 small{display:block;font-size:15px;color:var(--k-101714,#101714)!important;opacity:.85}' +
    '.bd560{margin-left:6px;display:inline-block}.bd560 span{font-size:13px}.x560{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:11px 0;border-bottom:1px solid var(--k-2d3d33,#2d3d33);font-size:17px}.x560:last-child{border:0}.x560 small{display:block;color:var(--k-c5d6c9,#c5d6c9);font-size:15px}';
  document.head.appendChild(css);

  /* ---------- live workout ---------- */
  function liveRow() { try { return livePlan().find(function (r) { return r[0] === entryExercise; }) || null; } catch (e) { return null; } }
  function live(app) {
    var p = app.querySelector('#entryPanel'); if (!p || typeof entryExercise === 'undefined' || !entryExercise) return;
    var row = liveRow(), rng = range(row ? row[2] : ''), name = entryExercise;
    if (row && /sec|min/i.test(row[2])) return;
    var d = day0(), now = sets(d, name), last = lastSession(name, d), host = p.querySelector('.wo-live') || p.querySelector('#entryLoad') && p.querySelector('#entryLoad').closest('label');
    if (!host) return;
    var old = p.querySelector('.box560'); var box = old || document.createElement('div'); box.className = 'box560';
    var h = '', bo = null;
    /* 6.9.0 back-off sets: their target comes from today's top sets of the main lift */
    if (/ back-off sets$/i.test(name) && window.liftplan690 && !now.length) bo = liftplan690.backoff(name);
    if (bo) {
      h = '<div class="c560 t560"><h4>Back-off target</h4><div class="big">' + (bo.load ? lb(bo.load) + ' lb' : 'Bodyweight') + ' × ' + E(rng ? (rng.lo === rng.hi ? rng.hi : rng.lo + '–' + rng.hi) : '6–9') + '</div><p>' + (!bo.own ? 'About 85% of ' + E(bo.src) + ' (' + lb(bo.from) + ' lb).' : bo.from ? 'About 85% of ' + E(bo.src) + ', counting your body and the ' + lb(bo.from) + ' lb you added.' : 'You used no added weight today, so these can’t be lighter. Tap Swap for assisted pull-ups, or stop well before your last rep.') + '</p></div>';
    } else if (!last) {
      h = now.length ? '' : '<div class="c560"><h4>First time logging this</h4><p>' + (isBox(name) ? 'Pick a low box you can land on softly, with your whole foot. Step down, don’t jump down.' : isHelp(name) ? (liftplan690.aid(name) ? 'These are your lighter sets after your own pull-ups. About ' + liftplan690.aid(name) + ' lb of help is enough to make each rep easier.' : 'Start with plenty of help, about half your body weight.') : isSled(name) ? 'Start light, or with the sled empty. You should be able to keep moving for the full ' + (rng ? rng.hi : 20) + ' m.' : body(name) ? 'Use your bodyweight, and keep every rep clean.' : 'Pick a weight you can lift for ' + (rng ? E(rng.lo === rng.hi ? rng.hi : rng.lo + '–' + rng.hi) + ' reps' : 'your reps') + '.') + ' Next time Rep Your World sets your target from today.</p></div>';
    } else {
      var t = target(name, last, rng, rec());
      if (!now.length) {
        h += '<div class="c560"><h4>Last time · ' + E(fmtDate(last.date)) + '</h4><div class="sets">' + last.a.map(function (s) { return '<span>' + chip(name, s) + '</span>'; }).join('') + '</div></div>';
        h += '<div class="c560 t560"><h4>Today\'s target</h4><div class="big">' + (t.load ? lb(t.load) + unit(name) + (isBox(name) ? ' box' : '') : zero(name)) + ' × ' + E(t.reps) + far(name) + '</div><p>' + E(t.why) + '</p></div>';
      } else {
        var rest = last.a.slice(now.length);
        if (rest.length) h += '<div class="c560"><h4>Still to beat from last time</h4><div class="sets">' + rest.map(function (b, j) { return '<span>Set ' + (now.length + j + 1) + ': ' + chip(name, b) + '</span>'; }).join('') + '</div></div>';
        /* a ▲ / = badge on each set the app lists */
        setTimeout(function () {
          var k = 0;
          p.querySelectorAll('.line').forEach(function (ln) {
            var sp = ln.querySelector('span'), m = sp && /^Set (\d+) ·/.exec(sp.textContent.trim()); if (!m) return;
            var i = +m[1] - 1; if (!now[i] || ln.querySelector('.bd560')) return;
            var w = document.createElement('span'); w.className = 'bd560'; w.innerHTML = badge(now[i], last.a[i], name);
            sp.appendChild(document.createTextNode(' ')); sp.appendChild(w); k++;
          });
        }, 0);
      }
      /* new best: heaviest load ever, or more reps at the heaviest load */
      var prior = allBefore(name, d), pW = topLoad(prior, name), tW = topLoad(now, name);
      if (now.length && prior.length) {
        var pR = prior.filter(function (s) { return (+s.load || 0) === pW; }).reduce(function (m, s) { return Math.max(m, +s.reps); }, 0);
        var tR = now.filter(function (s) { return (+s.load || 0) === tW; }).reduce(function (m, s) { return Math.max(m, +s.reps); }, 0);
        if (beats(name, tW, pW) && (tW > 0 || isHelp(name))) h += '<div class="pr560">🏆 New best: ' + (tW ? lb(tW) + unit(name) : zero(name)) + ' × ' + tR + far(name) + '<small>' + (isHelp(name) ? 'Least help you\'ve needed on this' : (isBox(name) ? 'Highest ' : 'Heaviest ') + E(name.toLowerCase()) + ' you\'ve logged') + '</small></div>';
        else if (tW === pW && tR > pR) h += '<div class="pr560">🏆 ' + (isSled(name) ? 'Distance' : 'Rep') + ' best: ' + (tW ? lb(tW) + unit(name) : zero(name).toLowerCase()) + ' × ' + tR + far(name) + '<small>' + (isSled(name) ? 'Furthest you\'ve gone' : 'Most reps you\'ve done') + ' at this ' + (isBox(name) ? 'height' : isHelp(name) ? 'level of help' : 'weight') + '</small></div>';
      }
      /* fill in the next set with the target */
      var L = p.querySelector('#entryLoad'), R = p.querySelector('#entryReps');
      if (L && !L.__p560) {
        L.__p560 = 1;
        var k = now.length, ref = last.a[Math.min(k, last.a.length - 1)];
        var load = k ? (isHelp(name) || isSled(name) ? +now[k - 1].load || 0 : +now[k - 1].load || t.load) : t.load;
        var reps = t.kind === 'up' ? (ref ? Math.min(+ref.reps, rng ? rng.hi : +ref.reps) : '') : ref ? Math.min((+ref.reps || 0) + (t.kind === 'hold' ? 0 : 1), rng ? rng.hi + (t.kind === 'reps' ? 1 : 0) : 99) : '';
        if (isSled(name)) reps = rng ? rng.hi : ref ? ref.reps : ''; // the plan's distance
        if (document.activeElement !== L) L.value = load;
        if (R && document.activeElement !== R && reps) R.value = reps;
      }
    }
    if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
    if (/t560/.test(h)) app.querySelectorAll('.cue550').forEach(function (x) { x.remove(); }); // 5.94.0 one next-time message, the live target
    if (!h) { if (old) old.remove(); return; }
    var slot = p.querySelector('.lq-last'), at = p.querySelector('.wo-live .wo-sethead') || p.querySelector('.wo-live') || host;
    if (slot) { if (box.parentNode !== slot) slot.append(box); } // 7.25.0 livequick.js keeps it under the buttons
    else if (box.nextElementSibling !== at) at.before(box);
    /* the old one-line "Last session" note is now in the card */
    p.querySelectorAll('small').forEach(function (s) { if (/^Last session · /.test(s.textContent)) s.hidden = true; });
  }
  function fmtDate(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); } catch (e) { return d; } }

  /* ---------- workout recap ---------- */
  function recap(app) {
    if (typeof finishedWorkout === 'undefined' || !finishedWorkout) return;
    var sec = [].slice.call(app.querySelectorAll('section')).find(function (s) { var h = s.querySelector('h2'); return h && /Workout recap/.test(h.textContent); });
    if (!sec || sec.querySelector('.rc560')) return;
    var d = finishedWorkout.date, list = (finishedWorkout.plan || []).map(function (r) { return r[0]; }).concat(finishedWorkout.extras || []);
    var seen = {}, rows = '', beat = 0, comp = 0, notes = [];
    list.forEach(function (name) {
      if (seen[name]) return; seen[name] = 1;
      var now = sets(d, name); if (!now.length) return;
      var last = lastSession(name, d), b = bestSet(now, name), tag;
      var desc = (+now[0].load ? lb(now[0].load) + (isBox(name) ? ' in box' : isHelp(name) ? ' lb of help' : isSled(name) ? ' lb' : '') : zero(name)) + ' × ' + now.map(function (s) { return s.reps; }).join(', ') + far(name);
      if (!last) tag = '<span class="eq560">First time</span>';
      else {
        comp++;
        var prior = allBefore(name, d), pb = bestSet(prior, name), topNow = topLoad(now, name), topThen = topLoad(last.a, name);
        var dl = isHelp(name) ? topThen - topNow : topNow - topThen, totNow = now.filter(function (s) { return (+s.load || 0) === topNow; }).reduce(function (m, s) { return m + (+s.reps); }, 0), totThen = last.a.filter(function (s) { return (+s.load || 0) === topThen; }).reduce(function (m, s) { return m + (+s.reps); }, 0);
        if (pb && e1(b, name) > e1(pb, name) + 0.01 && (beats(name, topNow, topLoad(prior, name)) || (+b.load === 0))) { tag = '<span class="up560">🏆 Best</span>'; beat++; }
        else if (dl > 0) { tag = '<span class="up560">▲ ' + (isHelp(name) ? lb(dl) + ' lb less help' : '+' + lb(dl) + unit(name)) + '</span>'; beat++; }
        else if (dl === 0 && totNow > totThen) { tag = '<span class="up560">▲ +' + (totNow - totThen) + (far(name) || ' rep' + (totNow - totThen > 1 ? 's' : '')) + '</span>'; beat++; }
        else if (dl === 0 && totNow === totThen) tag = '<span class="eq560">= Same</span>';
        else tag = '<span class="eq560">' + (isBox(name) ? 'Lower box' : isHelp(name) ? 'More help' : 'Lighter day') + '</span>';
      }
      var row = (finishedWorkout.plan || []).find(function (r) { return r[0] === name; }), t = target(name, { date: d, a: now }, range(row ? row[2] : ''), 'normal');
      if (notes.length < 3) notes.push(t.note ? E(name) + ': ' + E(t.note) : t.kind === 'up' ? E(name) + ': go up to ' + lb(t.load) + (isBox(name) ? ' in box' : ' lb') : isBox(name) ? E(name) + ': ' + (t.load ? lb(t.load) + ' in box again' : 'pick a box height') : t.kind === 'reps' ? E(name) + ': aim for ' + E(t.reps) + ' reps' : E(name) + ': ' + (t.load ? lb(t.load) + ' lb again, ' : '') + 'one more rep');
      rows += '<div class="x560"><span>' + E(name) + '<small>' + E(desc) + '</small></span>' + tag + '</div>';
    });
    if (!rows) return;
    var h = (comp ? '<div class="pr560">You beat last time on ' + beat + ' of ' + comp + ' exercise' + (comp > 1 ? 's' : '') + '</div>' : '') +
      '<div class="c560">' + rows + '</div>' + (notes.length ? '<div class="c560"><h4>Next time</h4><p style="color:var(--k-eef5ef,#eef5ef)">' + notes.join('<br>') + '</p></div>' : '');
    var box = document.createElement('div'); box.className = 'rc560'; box.innerHTML = h;
    var p = sec.querySelector('p'); if (p) p.after(box); else sec.querySelector('h2').after(box);
  }

  var app = document.getElementById('app'), busy = false, obs = null;
  function run() {
    if (busy || !app) return; busy = true;
    try { if (typeof entryMode !== 'undefined' && entryMode === 'live') live(app); if (typeof tab !== 'undefined' && tab === 'WorkoutRecap') recap(app); }
    catch (e) { if (window.console) console.warn('lasttime555', e); }
    finally { if (obs) obs.takeRecords(); busy = false; }
  }
  /* the picture layout loads after this file and rebuilds the live panel: run again after it */
  function decorate() { run(); setTimeout(run, 0); }
  if (app) { obs = new MutationObserver(decorate); obs.observe(app, { childList: true }); }
  window.lasttime555 = { _t: { target: target, lastSession: lastSession, range: range } };
  decorate();
})();
;window.__myfitFeatures++;

/* ===== meals.008e1c32b2.js ===== */
/* MyFit 5.57.0 meals: "I ate this" works for any of today's meals that have already started
   (late or forgotten meals are one tap). Meals still ahead stay plan-only, shown as a MyFit
   message instead of a browser popup. */
(function () {
  if (typeof plannedEat !== 'function' || typeof autoMeal !== 'function') return;
  var IDX = { Breakfast: 0, Lunch: 2, Dinner: 4, Snack: 1 };
  function note(msg) {
    var d = document.getElementById('mt557');
    if (!d) {
      d = document.createElement('div'); d.id = 'mt557'; d.setAttribute('role', 'status');
      d.style.cssText = 'position:fixed;left:16px;right:16px;bottom:96px;z-index:9999;background:var(--k-1b2721,#1b2721);color:var(--k-eef5ef,#eef5ef);border:2px solid var(--k-a5ef91,#a5ef91);border-radius:16px;padding:16px 18px;font-size:18px;line-height:1.4;font-weight:600;box-shadow:0 8px 30px var(--s-00000080,rgba(0,0,0,.5))';
      document.body.appendChild(d);
    }
    d.textContent = msg; d.hidden = false;
    clearTimeout(note.t); note.t = setTimeout(function () { d.hidden = true; }, 4000);
  }
  var prev = plannedEat;
  plannedEat = function (meal) {
    try {
      var logged = (S.meals[day()] || []).some(function (m) { return m.planSlot === day() + '|' + meal; });
      if (logged || day() !== today()) return prev.apply(this, arguments);
      var cur = current58();
      var started = cur >= (IDX[meal] != null ? IDX[meal] : 1);
      if (!started) { /* 7.40.1 eaten early: log it anyway */ }
      if (meal === autoMeal()) return prev.apply(this, arguments);
      var real = autoMeal;
      autoMeal = function () { return meal; };
    try { return prev.apply(this, arguments); } finally { autoMeal = real; }
    } catch (e) { return prev.apply(this, arguments); }
  };
})();
/* 5.57.2: dish photos use MyFit's own photo for the recipe (357 of 360 have one) instead of a
   Wikimedia Commons search by name, which sometimes returned the wrong dish. The search is
   only used for recipes without their own photo. */
(function () {
  if (typeof loadDishPhotos !== 'function') return;
  var prev = loadDishPhotos;
  loadDishPhotos = function () {
    try {
      document.querySelectorAll('[data-dish]').forEach(function (el) {
        var r = recipes[+el.dataset.dish]; if (!r || !window.visualMealPhoto) return;
        var u = window.visualMealPhoto(r[1], r[0] || '');
        if (!u || /img\/meal-/.test(u)) return;
        var img = document.createElement('img');
        img.src = u; img.alt = r[1]; img.loading = 'lazy'; img.decoding = 'async';
        img.style.cssText = 'width:100%;max-width:420px;aspect-ratio:1/1;object-fit:cover;border-radius:16px;display:block;margin:0 auto';
        el.removeAttribute('data-dish'); el.replaceChildren(img);
      });
    } catch (e) { }
    return prev.apply(this, arguments);
  };
})();
/* 5.57.2 Describe your meal: foods named inside a compound dish are all counted.
   "egg wrap" used to match only "wrap" (longest word wins), so the egg was dropped.
   Now a wrapper (wrap, tortilla, toast, bread, bagel, bun, pita) plus any other foods named in the same
   phrase become separate items: "steak, and egg wrap from Tim Hortons" -> steak, egg, tortilla. */
(function () {
  if (typeof parse !== 'function' || typeof foods === 'undefined') return;
  var WRAP = /^(tortilla|bread|bagel|burger bun)$/;
  function matches(seg) {
    var out = [];
    foods.forEach(function (f) {
      String(f[7]).split('|').forEach(function (a) {
        if (a && new RegExp('\\b' + a + 's?\\b').test(seg)) out.push({ f: f, a: a });
      });
    });
    return out.sort(function (x, y) { return y.a.length - x.a.length; });
  }
  function expand(seg) {
    var lead = (seg.match(/^\s*/) || [''])[0], r = expand0(seg);
    return r === seg ? seg : lead + r + ' ';
  }
  function expand0(seg) {
    var s = seg.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/-/g, ' ');
    if (typeof namedMeal5335 === 'function' && namedMeal5335(s)) return seg;
    var m = matches(s), used = s, parts = [], hasWrap = null;
    m.forEach(function (x) {
      var re = new RegExp('\\b' + x.a + 's?\\b');
      if (!re.test(used)) return;
      used = used.replace(re, ' ');
      if (WRAP.test(x.f[0])) { if (!hasWrap) hasWrap = x; } else parts.push(x);
    });
    if (!hasWrap || !parts.length) return seg;
    var q = s.match(/^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|one|two|three|four|five|six)\s*/);
    var qty = q ? q[1] : '', rest = q ? s.slice(q[0].length) : s;
    var unit = /^(?:g|grams?|kg|oz|ounces?|cups?|tbsp|tsp|tablespoons?|teaspoons?)\b/.test(rest);
    var items = parts.map(function (x, i) { return ((!unit || i === 0) ? qty + ' ' : (unit && i === 0 ? '' : '')) + x.a; });
    if (unit) items[0] = qty + ' ' + rest.match(/^\S+\s*/)[0].trim() + ' ' + parts[0].a;
    items.push((unit ? '' : qty + ' ') + hasWrap.a);
    return items.map(function (t) { return t.replace(/\s+/g, ' ').trim(); }).join(', ');
  }
  var prev = parse;
  parse = function () {
    var el = document.getElementById('mealtext'), orig = el && el.value;
    try {
      if (el) el.value = String(orig).split(/(,|;|\band\b|\bwith\b|\bplus\b|\n)/).map(function (p, i) { return i % 2 ? p : expand(p); }).join('');
    } catch (e) { if (el) el.value = orig; }
    var exp = el && el.value, back = function () { if (el && el.value === exp) el.value = orig; };
    var r;
    try { r = prev.apply(this, arguments); } catch (e) { back(); throw e; }
    return Promise.resolve(r).then(function (v) { back(); return v; }, function (e) { back(); throw e; });
  };
})();


/* ===== autoadvance.js: MyFit 5.60.4 =====
   After the LAST planned round of a timed/round exercise is marked complete, the live workout moves on to the
   next unfinished exercise by itself. Mid-exercise rounds stay put (rest, then the next round). */
(function () {
  "use strict";
  var prev = window.logTimedRound;
  if (typeof prev !== "function" || prev.__adv) return;
  function wrapped(n) {
    var before = 0, ex = null, plan = null;
    try {
      ex = entryExercise;
      plan = livePlan && livePlan().find(function (r) { return r[0] === ex; });
      before = loggedSetCount(S, today() + "|" + ex);
    } catch (e) { }
    var r = prev.apply(this, arguments);
    try {
      if (n > 0 && ex && plan && entryMode === "live") {
        var now = loggedSetCount(S, today() + "|" + ex);
        if (now > before && now >= Number(plan[1])) {
          var nxt = livePlan().find(function (r2) { return r2[0] !== ex && loggedSetCount(S, today() + "|" + r2[0]) < Number(r2[1]); });
          if (nxt) {
            entryExercise = nxt[0];
            entryNotice = "\u2713 " + ex + " done. Next: " + nxt[0];
            render();
            try { window.scrollTo({ top: 0 }); } catch (e) { }
          }
        }
      }
    } catch (e) { if (window.console) console.warn("autoadvance", e); }
    return r;
  }
  wrapped.__adv = 1;
  window.logTimedRound = wrapped;
})();
;window.__myfitFeatures++;
window.__myfitFeaturesDone=1;
