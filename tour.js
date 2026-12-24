/* MyFit 5.72.0: Maya tour layer. Uses the 21 new tour clips, shows "Maya", highlights the tab being explained. */
(function(){
'use strict';
if(typeof hostLine514==='undefined'||typeof secretaryTabs==='undefined')return;
const T={"tour-03-about-you": "Let’s get to know you. Your age, height and weight give us a starting point. Body measurements are optional and can reveal progress the scale misses. In Profile, My activity lets you add your job and weekly activities. That helps your coach understand how much energy and recovery your everyday life demands.", "tour-04-goals": "Now the exciting part. What would you like to work toward? Choose the goals that matter most to you. Your coach will help build a realistic path. It’s your journey, not a race against anybody else.", "tour-05-safety-gym": "Let’s look after your safety. Tell us about injuries, limitations and movements you need to avoid. Choose your available equipment, whether at home or in a gym. Your coach can suggest suitable alternatives. Never push through pain. If you have a health condition or concerns about exercise, consult a qualified healthcare professional.", "tour-06-food": "Training is only part of the picture. Tell us about your diet, allergies, favourite cuisines and grocery budget. Whether you love Canadian, Caribbean, Mediterranean or Asian food, we want you to enjoy your meals. Your preferences guide the plan. Always check ingredient labels if you have allergies.", "tour-07-meet-coaches": "Time to meet our coaching team! Each coach has a distinct personality, training philosophy and approach to food. Listen to their introductions, explore their specialties and choose the one who feels right for you. You can switch any time.", "tour-09-dashboard": "This is your daily headquarters. Start today’s workout at the top. The Calories ring compares logged food with your estimated target. Training shows your session progress, and water shows what you’ve logged. Tap the rings to explore. Quick buttons make logging easy. Today’s plan shows your meals and workout. Tap I ate this, or Swap for something else.", "tour-10-food": "Snap meal lets you photograph your plate. Rep Your World suggests foods and portions for you to check. Search, scan a barcode or label, upload a photo, or describe your meal. These are estimates, so review before saving. Not sure what to eat? Try I’m hungry for ideas that fit your preferences.", "tour-11-planner": "Your Planner connects meals, workouts and groceries. Pick a day, open a recipe, review the cooking steps or swap a meal. The workout schedule shows training and recovery days. Your coach can consider training when suggesting meals. Groceries combines ingredients, quantities and estimated costs for the week. Review your list before shopping.", "tour-12-workout-intro": "Now let’s see the training area. Your coach will take it from here.", "tour-13-progress": "Progress is more than the scale. Strength tracks lifting records. Body tracks your measurements. Food helps you review your eating habits. Endurance follows cardiovascular activity, and Flexibility tracks mobility. Create a report to print, save as a PDF or share. Your progress photos are private; you decide what you share.", "tour-14-profile-help": "Profile holds your goals, equipment, food settings and coach. Manage reminders, choose how much guidance you want, and switch between separate profiles. Back up your records before changing devices. Help and tours lets you replay orientation, and the Safety guide is there whenever you need it.", "tour-17-skip": "No problem. You can finish setup any time from the Set up Rep Your World line on your Dashboard, or replay this tour from Help and tours in Profile.", "tour-19-understanding-coach": "Your coach considers your goals, experience, daily activities and recovery. When using coached meal plans, your training schedule can help shape meal suggestions, so your food supports your workouts and recovery. Your preferences, restrictions and saved choices still come first.", "tour-20-daily-coaching": "Your coach can offer daily encouragement, meal and workout reminders, and check-ins about sleep and energy. You decide how involved you want them to be. A missed session is an opportunity to adjust, not a reason to feel guilty."};
Object.assign(hostLine514,T);
const L=k=>T[k];
/* setup questions: new Maya clips */
const setupMap={3:'tour-03-about-you',2:'tour-04-goals',5:'tour-05-safety-gym',4:'tour-06-food',0:'tour-07-meet-coaches'};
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
speakSecretary=function(e,t){return sp(fix(e),t)};
function rename(root){
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const hit=[];
 for(let n=w.nextNode();n;n=w.nextNode())if(/\bMya\b/.test(n.nodeValue))hit.push(n);
 hit.forEach(n=>{n.nodeValue=fix(n.nodeValue)});
}
/* lime ring on the tab Maya is talking about */
const css=document.createElement('style');
css.textContent='#nav button.tour572{outline:3px solid #a5ef91;outline-offset:-3px;border-radius:14px;animation:tour572 1.4s ease-in-out infinite}@keyframes tour572{50%{box-shadow:0 0 0 6px rgba(165,239,145,.28)}}@media(prefers-reduced-motion:reduce){#nav button.tour572{animation:none}}';
document.head.appendChild(css);
function mark(){
 const nav=document.getElementById('nav');if(!nav)return;
 nav.querySelectorAll('button.tour572').forEach(b=>b.classList.remove('tour572'));
 if(typeof secretaryTour==='undefined'||!secretaryTour)return;
 const row=secretaryTabs[secretaryTour.index];if(!row)return;
 const b=[...nav.querySelectorAll('button')].find(x=>(x.getAttribute('onclick')||'').includes("'"+row[0]+"'"));
 if(b)b.classList.add('tour572');
}
let busy=false;
function after(){if(busy)return;busy=true;try{const a=document.getElementById('app');if(a)rename(a);mark()}finally{busy=false}}
new MutationObserver(after).observe(document.body,{childList:true,subtree:true,characterData:true});
after();
/* skipping: Maya says the short skip line */
if(typeof skipOrientation==='function'){const sk=skipOrientation;skipOrientation=function(){sk.apply(this,arguments);try{speakSecretary(L('tour-17-skip'))}catch(_){}}}
})();
