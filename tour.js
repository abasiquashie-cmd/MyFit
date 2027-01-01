/* MyFit 5.72.0: Maya tour layer. Uses the 21 new tour clips, shows "Maya", highlights the tab being explained. */
(function(){
'use strict';
if(typeof hostLine514==='undefined'||typeof secretaryTabs==='undefined')return;
const T={"tour-03-about-you": "Let’s get to know you. Your age, height and weight give us a starting point. Body measurements are optional and can reveal progress the scale misses. At the Front Desk, My activity lets you add your job and weekly activities. That helps your coach understand how much energy and recovery your everyday life demands.", "tour-04-goals": "Now the exciting part. What would you like to work toward? Choose up to three goals, starting with the one that matters most. Then look at the body map. Is there an area you’d love to work on? Tap it, and choose build up, tone or slim down. Your coach will build it into your training. You can change it any time at the Front Desk. It’s your journey, not a race against anybody else.", "tour-05-safety-gym": "Let’s fit this around your life. Choose your training days, when you wake up, and when you like to eat. Then tell us where you train. We’ll tick the usual equipment, and you can change it. Now let’s look after your safety. Tell us about injuries, limitations and movements you need to avoid. Never push through pain. If you have a health condition or concerns about exercise, consult a qualified healthcare professional.", "tour-06-food": "Training is only part of the picture. First, tell us about any allergies and foods you don’t eat. Then tell us how you like to eat. Whether you love Canadian, Caribbean, Mediterranean or Asian food, we want you to enjoy your meals. Last, tell us what you’d like to spend on groceries. Always check ingredient labels if you have allergies.", "tour-08-kitchen": "Now, let’s see what you already have. Tell us what’s in your freezer, fridge and cupboards, and your coach will use that first. A rough idea is fine, and you can always do this later.", "tour-07-meet-coaches": "Time to meet our coaching team! Each coach has a distinct personality, training philosophy and approach to food. We’ll recommend one based on your answers. Tap any coach to hear how they train and eat, and choose the one who feels right for you. Then tell us how much coaching you want: all of it, some of it, or none at all. You can change your mind any time. When you’re done, I’ll show you around. Take the full tour if you can, so you know everything that’s here for you.", "tour-09-dashboard": "This is your daily headquarters. Start today’s workout at the top. The Calories ring compares logged food with your estimated target. Training shows your session progress, and water shows what you’ve logged. Tap the rings to explore. Quick buttons make logging easy. Today’s plan shows your meals and workout. Tap I ate this, or Swap for something else.", "tour-10-food": "Snap meal lets you photograph your plate. Rep Your World suggests foods and portions for you to check. Search, scan a barcode or label, upload a photo, or describe your meal. These are estimates, so review before saving. Not sure what to eat? Try I’m hungry for ideas that fit your preferences.", "tour-11-planner": "Your Planner connects meals, workouts and groceries. Pick a day, open a recipe, review the cooking steps or swap a meal. The workout schedule shows training and recovery days. Your coach can consider training when suggesting meals. Groceries combines ingredients, quantities and estimated costs for the week. Review your list before shopping.", "tour-12-workout-intro": "Now let’s see the training area. Your coach will take it from here.", "tour-13-progress": "Progress is more than the scale. Strength tracks lifting records. Body tracks your measurements. Food helps you review your eating habits. Endurance follows cardiovascular activity, and Flexibility tracks mobility. Create a report to print, save as a PDF or share. Your progress photos are private; you decide what you share.", "tour-14-profile-help": "Profile holds your goals, equipment, food settings and coach. Manage reminders, choose how much guidance you want, and switch between separate profiles. Back up your records before changing devices. Help and tours lets you replay orientation, and the Safety guide is there whenever you need it.", "tour-17-skip": "No problem. You can finish setup any time from the Set up Rep Your World line on Today. When you’re done, I’ll show you around.", "tour-19-understanding-coach": "Your coach considers your goals, experience, daily activities and recovery. When using coached meal plans, your training schedule can help shape meal suggestions, so your food supports your workouts and recovery. Your preferences, restrictions and saved choices still come first.", "tour-20-daily-coaching": "Your coach can offer daily encouragement, meal and workout reminders, and check-ins about sleep and energy. You decide how involved you want them to be. A missed session is an opportunity to adjust, not a reason to feel guilty."};
Object.assign(hostLine514,T);
/* 7.32.0 lines with new words that Maya has not recorded yet: they show on screen, and nothing is played (neither the
   old recording, which says something else, nor the phone's own voice). When a new recording is in voice/Maya-Secretary,
   take its name out of this list. The tour's switch is `takes` in spotlight.js. */
const unrecorded=['tour-01-welcome','tour-02-look','tour-03-about-you','tour-04-goals','tour-05-safety-gym','tour-06-food','tour-08-kitchen','tour-07-meet-coaches','tour-17-skip'];
window.mayaSilent732=k=>unrecorded.includes(k);
const silentLine=window.mayaSilentLine732=t=>unrecorded.some(k=>hostLine514[k]&&String(t)===hostLine514[k]);
T['tour-02-look']='Let’s start creating your world. Which look suits you best? You can change it any time at the Front Desk.';hostLine514['tour-02-look']=T['tour-02-look']; // 7.38.0 looks.js
const L=k=>T[k];
/* setup questions: new Maya clips */
const setupMap={8:'tour-02-look',3:'tour-03-about-you',2:'tour-04-goals',5:'tour-05-safety-gym',4:'tour-06-food',7:'tour-08-kitchen',0:'tour-07-meet-coaches'};
for(const [step,key] of Object.entries(setupMap))orientationInstructions[step]=L(key);
/* studio tour: new stops, in this order */
secretaryTabs.splice(0,secretaryTabs.length,
 ['Home','Dashboard',L('tour-09-dashboard')],
 ['Food','Food',L('tour-10-food')],
 ['Planner','Planner',L('tour-11-planner'),()=>{plannerArea='Meals'}],
 ['Workout','Workout',L('tour-12-workout-intro')],
 ['Coach','Coach',L('tour-19-understanding-coach')],
 ['Coach','Coach',L('tour-20-daily-coaching')],
 ['Progress','Progress',L('tour-13-progress')],
 ['Goals','Profile',L('tour-14-profile-help')]);
/* the name is Maya everywhere (text and device voice) */
const fix=s=>String(s).replace(/\bMya\b/g,'Maya');
const sp=speakSecretary;
speakSecretary=function(e,t){if(silentLine(e)){cancelSecretaryAudio();return false}return sp(fix(e),t)};
function rename(root){
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const hit=[];
 for(let n=w.nextNode();n;n=w.nextNode())if(/\bMya\b/.test(n.nodeValue))hit.push(n);
 hit.forEach(n=>{n.nodeValue=fix(n.nodeValue)});
}
/* lime ring on the tab Maya is talking about */
const css=document.createElement('style');
css.textContent='#nav button.tour572{outline:3px solid var(--k-a5ef91,#a5ef91);outline-offset:-3px;border-radius:14px;animation:tour572 1.4s ease-in-out infinite}@keyframes tour572{50%{box-shadow:0 0 0 6px var(--k-a5ef9147,rgba(165,239,145,.28))}}@media(prefers-reduced-motion:reduce){#nav button.tour572{animation:none}}';
document.head.appendChild(css);
function mark(){
 const nav=document.getElementById('nav');if(!nav)return;
 nav.querySelectorAll('button.tour572').forEach(b=>b.classList.remove('tour572'));
 if(typeof secretaryTour==='undefined'||!secretaryTour)return;
 const row=secretaryTabs[secretaryTour.index];if(!row)return;
 const b=[...nav.querySelectorAll('button')].find(x=>(x.getAttribute('onclick')||'').includes("'"+row[0]+"'"));
 if(b)b.classList.add('tour572');
}
/* no Hear Maya button for a line without a recording */
function quietButton(a){
 const b=a.querySelector('button[onclick^="speakSecretary(orientationInstructions["]');if(!b)return;
 const n=+(b.getAttribute('onclick').match(/\[(\d+)\]/)||[])[1];b.hidden=silentLine(orientationInstructions[n]);
}
let busy=false;
function after(){if(busy)return;busy=true;try{const a=document.getElementById('app');if(a){rename(a);quietButton(a)}mark()}finally{busy=false}}
new MutationObserver(after).observe(document.body,{childList:true,subtree:true,characterData:true});
after();
/* skipping: Maya says the short skip line */
if(typeof skipOrientation==='function'){const sk=skipOrientation;skipOrientation=function(){sk.apply(this,arguments);try{speakSecretary(L('tour-17-skip'))}catch(_){}}}
})();
