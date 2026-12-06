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
["age","🌅","Stay active as you age","Balance and independence",2,150,5,10,"easy","balance"]];
var GMAP={cut:"fat",bulk:"muscle",recomp:"recomp",strong:"strong",skill:"strong",run:"endure",mobility:"flex",habit:"heart",feel:"heart"};
function G(id){for(var i=0;i<GOALS.length;i++)if(GOALS[i][0]===id)return GOALS[i];return GOALS[5]}
function mainGoal(){var t=T();if(t.main)return t.main;var d="";try{d=goal518().dir}catch(e){}return GMAP[d]||"heart"}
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
["dogwalk","Walk with kids or dog","🐕","o",0,"Easy and social counts.","Walking"],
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
pulse:["Easy cardio to warm up",150,"Walk, bike or row at an easy pace until you feel warm. You should still be able to talk.",""],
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
function okCardio(a){var l=lim(),i=a[4];if(l.indexOf("impact")>=0||l.indexOf("knee")>=0||l.indexOf("ankle")>=0||l.indexOf("hip")>=0||l.indexOf("back")>=0)if(i>=2)return false;if(l.indexOf("hold")>=0&&i>0)return false;if(l.indexOf("steps")>=0&&/stairs|stepups|stairm/.test(a[0]))return false;if(l.indexOf("shoulder")>=0&&/shadow|bag|mart|climb|kayak|swim|sup|xcski/.test(a[0]))return false;return true}
function moveOk(m){var l=lim(),f=m[3]||"";if(l.indexOf("floor")>=0&&f.indexOf("F")>=0)return false;if((l.indexOf("overhead")>=0||l.indexOf("shoulder")>=0)&&f.indexOf("O")>=0)return false;if(l.indexOf("knee")>=0&&f.indexOf("K")>=0)return false;if(l.indexOf("back")>=0&&f.indexOf("B")>=0)return false;if((l.indexOf("wrist")>=0)&&f.indexOf("R")>=0)return false;return true}
function movesOf(r){var o=[];r[4].forEach(function(id){var m=SM[id];if(m&&moveOk(m))o.push(id)});return o}
function routineMin(r){var s=0;movesOf(r).forEach(function(id){s+=SM[id][1]});return Math.max(1,Math.round(s/60))}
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
 var t=T(),g1=G(mainGoal()),g2=t.second&&t.second!==g1[0]?G(t.second):null,w=g2?.7:1;
 function bl(i){return g2?g1[i]*w+g2[i]*(1-w):g1[i]}
 var mix=t.mix||"balanced",b=BIAS[cfirst()]||[0,1,0];
 var s=bl(4),c=bl(5),m=bl(6),mm=bl(7);
 if(mix==="classic"){return{off:true}}
 if(mix==="strength"){s+=1;c*=.75}else if(mix==="cardio"){s-=1;c*=1.3}else if(mix==="mobility"){m=Math.max(m,6);c*=.9}else if(mix==="coach"){s+=b[0];c*=b[1];m+=b[2]}
 else{s+=b[0]*.5;c*=1+(b[1]-1)*.5;m+=b[2]*.5}
 s=Math.round(Math.max(2,Math.min(5,s)));m=Math.round(Math.max(2,Math.min(7,m)));
 var lv=level(),start=lv==="exp"?1:lv==="some"?.8:.6,wk=weeksIn(),r=Math.min(1,start+.1*wk);
 var deload=wk>=3&&(wk+1)%4===0,ease=t.ease===wkStart(TD());
 var f=r*(deload?.75:1)*(ease?.8:1);
 var cm=Math.max(40,Math.min(300,Math.round(c*f/5)*5+(t.bump||0)));
 var sm=Math.max(5,Math.min(15,Math.round(mm*(deload?.8:1))));
 return{strength:s,cardio:cm,cardioFull:Math.round(c/5)*5,stretchDays:m,stretchMin:sm,ramp:r,week:wk+1,deload:deload,ease:ease,lv:lv,goal:g1,second:g2}}
function activeLikes(){var t=T(),l=(t.likes||[]).filter(function(i){return CMAP[i]&&okCardio(CMAP[i])});if(!l.length)l=(CDEF[cfirst()]||["walk","bike"]).filter(function(i){return okCardio(CMAP[i])});if(!l.length)l=["walk"];return l}
function coolFor(base){return base==="lower"||base==="posterior"?"cool_lower":base==="upper"||base==="push"||base==="pull"?"cool_upper":"cool_full"}
function restFlow(){var k=cfirst(),g=mainGoal(),t=G(g)[9];if(k==="Kenji"||k==="Leah")return"yoga_beg";if(!routineOk(SRM[t]))t="gentle";return t}
function weekPlan(){
 var tg=targets(),base=window.__schedule537(),i,out=[];
 if(tg.off){for(i=0;i<7;i++){var b0=base[i];out.push({i:i,main:b0==="rest"?"R":b0==="mobility"?"M":"S",title:b0==="rest"?"Rest":b0==="mobility"?"Mobility day":(typeof names!=="undefined"&&names[b0]||b0),min:0,cool:null,base:b0})}return{plan:out,tg:tg}}
 var cur=adjustBase(base,tg.strength),free=[],lifts=[];
 for(i=0;i<7;i++){if(cur[i]==="rest"||cur[i]==="mobility")free.push(i);else lifts.push(i)}
 var restIdx=-1;for(i=6;i>=0;i--)if(base[i]==="rest"){restIdx=i;break}
 if(restIdx<0&&free.length)restIdx=free[free.length-1];
 var cand=free.filter(function(x){return x!==restIdx});
 var nC=Math.max(1,Math.min(5,Math.round(tg.cardio/30))),len=Math.max(10,Math.min(60,Math.round(tg.cardio/nC/5)*5));
 var likes=activeLikes(),cardioDays=[],fin=[];
 var full=Math.min(nC,cand.length);
 for(i=0;i<full;i++)cardioDays.push(cand[Math.round(i*(cand.length-1)/Math.max(1,full-1))]);
 cardioDays=cardioDays.filter(function(x,k,a){return a.indexOf(x)===k});
 while(cardioDays.length<full){for(var q=0;q<cand.length&&cardioDays.length<full;q++)if(cardioDays.indexOf(cand[q])<0)cardioDays.push(cand[q])}
 var extra=nC-cardioDays.length;
 for(i=lifts.length-1;i>=0&&fin.length<extra;i-=2)fin.push(lifts[i]);
 for(i=lifts.length-1;i>=0&&fin.length<extra;i--)if(fin.indexOf(lifts[i])<0)fin.push(lifts[i]);
 var finMin=15,sessions=0,intervalDone=false;
 var hasInt=tg.lv!=="beginner"&&/fat|run/.test(tg.goal[8])&&nC>=3;
 for(i=0;i<7;i++){var m=cur[i],d={i:i,base:m,main:"R",title:"Rest",min:0,cool:null,fin:0};
  if(lifts.indexOf(i)>=0){d.main="S";d.title=(typeof names!=="undefined"&&names[m])||"Strength";d.min=(typeof sessionMinutes516==="function"?sessionMinutes516():45)||45}
  else if(cardioDays.indexOf(i)>=0){var id=likes[sessions%likes.length],eff="Steady";
    if(hasInt&&cardioDays.indexOf(i)===cardioDays[cardioDays.length-1]&&okCardio(CMAP[id])&&CMAP[id][4]<2)eff="Intervals";
    d.main="C";d.act=id;d.eff=eff;d.min=len;d.title=CMAP[id][1]+" · "+eff;sessions++}
  else if(i===restIdx){d.main="R";d.title="Rest day";d.restFlow=true}
  else{d.main="M";d.title="Stretch and mobility";d.min=Math.max(10,tg.stretchMin+4);d.flow=restFlow()}
  if(fin.indexOf(i)>=0&&d.main==="S"){d.fin=finMin;d.finAct=likes[(sessions++)%likes.length]}
  out.push(d)}
 var sc=0;out.forEach(function(d){if(d.main==="M"||d.restFlow){d.st=d.restFlow?{id:restFlow(),min:tg.stretchMin}:{id:d.flow,min:d.min};sc++}});
 out.forEach(function(d){if(sc<tg.stretchDays&&(d.main==="S"||d.main==="C")){d.cool={id:d.main==="S"?coolFor(d.base):"cool_run",min:5};sc++}});
 return{plan:out,tg:tg}}
function adjustBase(base,nS){var a=base.slice(),lifts=[],i;for(i=0;i<7;i++)if(a[i]!=="rest"&&a[i]!=="mobility")lifts.push(i);
 var keep=Math.max(1,Math.min(lifts.length,nS));while(lifts.length>keep){a[lifts.pop()]="mobility"}return a}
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
var CSS='.c537{margin:12px 0}.c537 h3{margin:0 0 8px}.c537 .r{display:flex;align-items:center;gap:10px}.c537 .sb{justify-content:space-between}.c537 small{color:#9db3a8}'+
'.tg537{display:inline-block;font-size:10.5px;font-weight:800;border-radius:6px;padding:2px 6px;margin-right:5px;letter-spacing:.3px}.tg537.S{background:#a4f52b;color:#11200a}.tg537.C{background:#f5a742;color:#2a1700}.tg537.M,.tg537.R{background:#6cc7f0;color:#032033}'+
'.d537{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #2c3d36}.d537:last-child{border:0}.d537.now{background:#1d2c25;margin:0 -8px;padding:9px 8px;border-radius:10px}.d537 .n{width:34px;font-weight:800;color:#9db3a8}.d537 b{display:block;font-size:14px}'+
'.b537{border-radius:12px;padding:12px;font-weight:800;text-align:center;border:0;background:#a4f52b;color:#11200a;cursor:pointer;font-size:15px}.b537.alt{background:#243630;color:#eaf3ea;font-weight:600}.row537{display:flex;gap:8px;margin-top:10px}.row537>*{flex:1}'+
'.p537{display:inline-block;border-radius:99px;padding:7px 12px;background:#243630;font-size:13px;margin:3px 3px 3px 0;border:1px solid #33493f;color:#eaf3ea;cursor:pointer}.p537.on{background:#a4f52b;color:#11200a;font-weight:700;border-color:#a4f52b}'+
'.g537{display:grid;grid-template-columns:1fr 1fr;gap:8px}.t537{background:#243630;border-radius:14px;padding:10px;border:0;color:#eaf3ea;text-align:left;font-size:14px;cursor:pointer}.t537 small{display:block;margin-top:2px;font-size:12px}'+
'.bar537{height:9px;border-radius:9px;background:#26362f;overflow:hidden;margin:4px 0 8px}.bar537 i{display:block;height:100%}'+
'.clk537{text-align:center;font-size:54px;font-weight:800;margin:6px 0}.ph537{text-align:center;font-size:34px;font-weight:800}.warn537{border:1px dashed #f5a742;border-radius:14px;padding:10px;margin-top:10px;font-size:13px;color:#f7c98f}.sug537{border:1px solid #a4f52b;border-radius:14px;padding:12px;margin:10px 0}';
function css(){if(!document.getElementById("c537css")){var s=document.createElement("style");s.id="c537css";s.textContent=CSS;document.head.appendChild(s)}}
/* ---------- UI HELPERS ---------- */
function tag(k){return'<span class="tg537 '+k+'">'+(k==="S"?"STRENGTH":k==="C"?"CARDIO":"STRETCH")+'</span>'}
function ring(a,b,c){function arc(r,f,col){var C=2*Math.PI*r;f=Math.max(0,Math.min(1,f));return'<circle cx="55" cy="55" r="'+r+'" fill="none" stroke="#26362f" stroke-width="9"/><circle cx="55" cy="55" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+(f*C).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 55 55)"/>'}
 return'<svg width="104" height="104" viewBox="0 0 110 110" role="img" aria-label="Weekly balance">'+arc(46,a,"#a4f52b")+arc(34,b,"#f5a742")+arc(22,c,"#6cc7f0")+'</svg>'}
function toast(msg){try{if(typeof voiceNotice59==="function"){voiceNotice59(msg);return}}catch(e){}}
function buzz(){try{navigator.vibrate&&navigator.vibrate(150)}catch(e){}}
function hrs(){return new Date().getHours()}
/* ---------- HOME / WORKOUT CARDS ---------- */
function balanceBlock(){
 var ws=wkStart(TD()),st=weekStats(ws),wp=weekPlan(),tg=wp.tg;
 if(tg.off)return"";
 var fs=Math.min(1,st.strength/Math.max(1,tg.strength)),fc=Math.min(1,st.cardio/tg.cardio),fm=Math.min(1,st.stretchDays/tg.stretchDays);
 var low=[["Strength",fs],["Cardio",fc],["Stretch",fm]].sort(function(a,b){return a[1]-b[1]})[0],all=fs>=1&&fc>=1&&fm>=1;
 var line=all?say("done","This week is balanced. Strength, cardio and stretch are all on target."):low[0]==="Cardio"?say("push",(tg.cardio-st.cardio)+" more minutes of cardio will balance the week. A walk works."):low[0]==="Stretch"?say("push","a short stretch tonight keeps your stretch days on track."):say("push","your next lift keeps strength on track this week.");
 return{html:'<div class="r"><div>'+ring(fs,fc,fm)+'</div><div style="flex:1"><b>Weekly balance</b><br><small>'+tag("S")+st.strength+' of '+tg.strength+' lifts</small><br><small>'+tag("C")+st.cardio+' of '+tg.cardio+' min</small><br><small>'+tag("M")+st.stretchDays+' of '+tg.stretchDays+' days</small></div></div><p><small>'+E(line)+'</small></p>',tg:tg,st:st}}
function quickRow(){
 var h=hrs(),st=h<11?["am","Morning wake-up"]:h>=19?["bed","Bedtime wind-down"]:["cool_full","5 min stretch"];
 return'<div class="row537"><button class="b537 alt" onclick="c537.quick(\'walk\',20)">🚶 Walk 20 min</button><button class="b537" onclick="c537.cardio()">🏃 Cardio</button></div><div class="row537"><button class="b537 alt" onclick="c537.stretch(\''+st[0]+'\')">🧘 '+E(st[1])+'</button><button class="b537 alt" onclick="c537.library()">Stretch library</button></div>'}
function sugBlock(){var s=suggestion();if(!s)return"";return'<div class="sug537"><b>'+E(cfirst())+' suggests</b><br><small>'+E(s.text)+'</small><div class="row537"><button class="b537 alt" onclick="c537.dismiss(\''+s.key+'\')">Not now</button><button class="b537" onclick="c537.apply(\''+s.key+'\')">Apply</button></div></div>'}
function nudgeLine(){var n=T().nudge||{},h=hrs(),t=TD(),did=(T().stretch||[]).some(function(x){return x.d===t}),lifted=0;try{lifted=trainedDays518(t,t)}catch(e){}if(did)return"";
 if(n.post&&lifted)return say("push","a 5 minute cool-down after today's lift helps you recover.");if(n.am&&h<11)return say("push","a 6 minute morning wake-up is an easy way to start the day.");if(n.bed&&h>=19)return say("push","a bedtime wind-down helps you sleep.");return""}
function homeSection(){var b=balanceBlock();if(!b)return"";var nl=nudgeLine();return'<section class="c537 c537inj"><h3>Cardio, stretch and strength</h3>'+b.html+(nl?'<p><small>'+E(nl)+'</small></p>':"")+quickRow()+sugBlock()+'</section>'}
function todayItem(wp){var d=wp.plan[dow(TD())];if(!d)return"";var h="";
 if(d.main==="C")h='<div class="row537"><button class="b537" onclick="c537.start(\''+d.act+'\','+d.min+',\''+(d.eff==="Intervals"?"int":"std")+'\')">Start '+E(CMAP[d.act][1])+' · '+d.min+' min</button></div>';
 if(d.st)h+='<div class="row537"><button class="b537 alt" onclick="c537.stretch(\''+d.st.id+'\')">🧘 '+E(SRM[d.st.id][1])+' · '+routineMin(SRM[d.st.id])+' min</button></div>';
 if(d.main==="S"){h+='<div class="row537"><button class="b537 alt" onclick="c537.stretch(\'warm_lift\')">Warm-up 5 min</button>'+(d.cool?'<button class="b537 alt" onclick="c537.stretch(\''+d.cool.id+'\')">Cool-down 5 min</button>':"")+'</div>';if(d.fin)h+='<small>Finisher: '+d.fin+' min '+E(CMAP[d.finAct][1])+'</small>'}
 return h}
function weekSection(){var wp=weekPlan(),tg=wp.tg,ti=dow(TD());
 if(tg.off)return'<section class="c537 c537inj"><h3>Training mix</h3><small>You kept your current plan.</small><div class="row537"><button class="b537 alt" onclick="c537.plan()">My training plan</button></div></section>';
 var rows=wp.plan.map(function(d){var tags=d.main==="R"?(d.st?tag("M"):""):tag(d.main);if(d.main==="S"&&d.fin)tags+=tag("C");if(d.cool)tags+=tag("M");
  var sub=d.main==="S"?(d.min?d.min+" min":"")+(d.fin?" + "+d.fin+" min "+CMAP[d.finAct][1].toLowerCase():""):d.main==="C"?d.min+" min":d.main==="M"?d.min+" min":d.st?routineMin(SRM[d.st.id])+" min gentle":"Full rest";
  return'<div class="d537'+(d.i===ti?" now":"")+'"><span class="n">'+DN[d.i]+'</span><div><b>'+E(d.title)+'</b><small>'+tags+E(sub)+'</small></div></div>'}).join("");
 return'<section class="c537 c537inj"><div class="r sb"><h3>This week · '+E(G(mainGoal())[2])+'</h3><small>Week '+tg.week+(tg.deload?" · easy week":tg.ease?" · eased":"")+'</small></div>'+rows+todayItem(wp)+'<div class="row537"><button class="b537 alt" onclick="c537.cardio()">Cardio ideas</button><button class="b537 alt" onclick="c537.library()">Stretch library</button></div><div class="row537"><button class="b537 alt" onclick="c537.plan()">My training plan</button></div>'+sugBlock()+'</section>'}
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
 '<div class="clk537" id="clk537">'+fmt(elapsed())+'</div><div class="ph537" id="ph537"></div><div class="bar537"><i id="pb537" style="width:0;background:#f5a742"></i></div>'+
 '<div class="row537"><button class="b537 alt" id="pause537" onclick="c537.toggle()">'+(run.run?"Pause":elapsed()>0?"Resume":"Start")+'</button><button class="b537" onclick="c537.finish()">Finish and log</button></div><small>The timer works offline. Closing this sheet stops it.</small>'+demoBox(a[1]+" how to")+'</div>');tick()}
var iv=null;
function tick(){clearInterval(iv);iv=setInterval(function(){if(!run||!document.getElementById("clk537")){clearInterval(iv);return}
 var s=elapsed(),c=document.getElementById("clk537");c.textContent=fmt(s);var pb=document.getElementById("pb537");pb.style.width=Math.min(100,s/(run.min*60)*100)+"%";
 var ph=document.getElementById("ph537");
 if(run.mode==="int"&&run.run){var p=PRE.std[run.pre],cyc=p[1]+p[2],pos=s%cyc,hard=pos<p[1],round=Math.floor(s/cyc)+1,left=hard?p[1]-pos:cyc-pos;
  if(round>p[3]){ph.textContent="Cool down";}else{ph.innerHTML='<span style="color:'+(hard?"#f5a742":"#6cc7f0")+'">'+(hard?"HARD":"EASY")+' '+fmt(left)+'</span><br><small>Round '+round+' of '+p[3]+'</small>';var key=round+(hard?"h":"e");if(run.last!==key){if(run.last)buzz();run.last=key}}}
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
var PH={neck:"Side_Neck_Stretch",shrug:"Shoulder_Circles",chest:"Chest_And_Front_Of_Shoulder_Stretch",cross:"Shoulder_Stretch",tri:"Triceps_Stretch",upback:"Upper_Back_Stretch",catcow:"Cat_Stretch",child:"Childs_Pose",knees:"Hug_Knees_To_Chest",hipflex:"Kneeling_Hip_Flexor",fig4:"Ankle_On_The_Knee",ham:"Seated_Floor_Hamstring_Stretch",hams:"Standing_Hamstring_and_Calf_Stretch",quad:"Quad_Stretch",calf:"Calf_Stretch_Hands_Against_Wall",sol:"Standing_Soleus_And_Achilles_Stretch",side:"Standing_Lateral_Stretch",fold:"Standing_Toe_Touches",arm:"Arm_Circles",swing:"Front_Leg_Raises",torso:"Torso_Rotation",hipc:"Standing_Hip_Circles",wgs:"Worlds_Greatest_Stretch",chair:"Chair_Leg_Extended_Stretch",ankle:"Ankle_Circles",foamq:"Quadriceps-SMR",foamb:"Rhomboids-SMR",foamc:"Calves-SMR",foamg:"Piriformis-SMR",tilt:"Pelvic_Tilt_Into_Bridge",bridge:"Pelvic_Tilt_Into_Bridge"};
var PHB="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";
function photoBox(mid,k){var id=PH[mid];if(!id)return"";return'<button class="b537 alt" style="width:100%;margin-top:10px" onclick="c537.photos(\''+mid+'\',\''+k+'\')">📷 See start and end photos (about 70 KB)</button><div id="ph537'+k+'" hidden></div>'}
function showPhotos(mid,k){var el=document.getElementById("ph537"+k),id=PH[mid];if(!el||!id)return;if(!el.hidden){el.hidden=true;return}
 el.innerHTML='<div class="g537" style="margin-top:8px">'+[0,1].map(function(i){return'<figure style="margin:0"><img src="'+PHB+id+'/'+i+'.jpg" alt="'+(i?"End":"Start")+' position" loading="lazy" style="width:100%;border-radius:10px;display:block;background:#243630;min-height:60px"><figcaption><small>'+(i?"End":"Start")+'</small></figcaption></figure>'}).join("")+'</div><small>Photos load from the open free-exercise-db project on GitHub. They need internet and are not stored in MyFit.</small>';el.hidden=false;if(sr&&sr.run)stPause()}
function demoUrl(q){return"https://www.youtube.com/results?search_query="+encodeURIComponent(q)}
function demoBox(q){return'<div class="row537"><button class="b537 alt" onclick="c537.demo()">▶ Watch a real demo (uses data)</button></div><div id="dm537" class="warn537" hidden>Opens a free video search on YouTube in a new tab. It can use about 5 to 20 MB of mobile data, so Wi-Fi is better. Nothing downloads unless you tap the link.<br><a class="b537" style="display:block;margin-top:8px;text-decoration:none" href="'+demoUrl(q)+'" target="_blank" rel="noopener noreferrer">Open video search</a></div>'}
/* ---------- STRETCH ---------- */
var F0={f:"all"},sr=null;
function openLibrary(){var f=F0.f,l=SR.filter(function(r){return routineOk(r)&&(f==="all"||r[3]===f||(f==="quick"&&r[3]==="quick")||(f==="calm"&&r[3]==="calm"))});
 var q=["am","cool_full","bed","desk"].map(function(id){var r=SRM[id];return'<button class="t537" onclick="c537.preview(\''+id+'\')">'+r[2]+' <b>'+E(r[1])+'</b><small>'+routineMin(r)+' min</small></button>'}).join("");
 var st=0,tt=T().stretch||[],d=TD(),dd={};tt.forEach(function(x){dd[x.d]=1});while(dd[d]){st++;d=addDays518(d,-1)}
 sheet517('<div class="c537"><h2>Stretch and mobility</h2><small>Step by step with a timer. No video needed. '+SR.filter(routineOk).length+' routines'+(lim().length?" that fit your limits":"")+'.'+(st?" Streak: "+st+" day"+(st>1?"s":"")+" 🔥":"")+'</small><h3 style="margin-top:12px">Quick picks</h3><div class="g537">'+q+'</div><h3 style="margin-top:14px">Browse</h3><div>'+Object.keys(FOC).map(function(k){return'<button class="p537'+(f===k?" on":"")+'" onclick="c537.focus(\''+k+'\')">'+FOC[k]+'</button>'}).join("")+'</div>'+l.map(function(r){return'<button class="t537" style="width:100%;margin-top:7px" onclick="c537.preview(\''+r[0]+'\')">'+r[2]+' <b>'+E(r[1])+'</b><small>'+routineMin(r)+' min · '+movesOf(r).length+' moves</small></button>'}).join("")+'</div>')}
function previewRoutine(id){var r=SRM[id];if(!r)return;sheet517('<div class="c537"><h2>'+r[2]+' '+E(r[1])+'</h2><small>'+routineMin(r)+' min · '+movesOf(r).length+' moves</small><div style="margin-top:8px">'+movesOf(r).map(function(m){var x=SM[m];return'<p><b>'+E(x[0])+'</b> <small>'+x[1]+' s'+(x[3].indexOf("X")>=0?" total, both sides":"")+'</small><br><small>'+E(x[2])+'</small>'+(PH[m]?' <a href="#" onclick="c537.photos(\''+m+'\',\''+m+'\');return false" style="font-size:12px">📷 photos</a><span id="ph537'+m+'" hidden></span>':'')+' <a href="'+demoUrl(x[0]+(YOGA[m]?" yoga pose how to":" stretch how to"))+'" target="_blank" rel="noopener noreferrer" style="font-size:12px">▶ demo</a></p>'}).join("")+'</div><small>Photos use about 70 KB per move. Video demos open YouTube and can use 5 to 20 MB. Nothing loads unless you tap. Stop if anything hurts. Stretch gently, never to pain.</small><div class="row537"><button class="b537 alt" onclick="c537.library()">Back</button><button class="b537" onclick="c537.stretch(\''+id+'\')">Start</button></div></div>')}
function startStretch(id){var r=SRM[id];if(!r)return;var mv=movesOf(r);if(mv.length<3){openLibrary();return}sr={id:id,mv:mv,i:0,left:SM[mv[0]][1],run:true,t0:Date.now(),tot:0};drawStretch();clearInterval(iv);iv=setInterval(stTick,500)}
function stTick(){if(!sr||!document.getElementById("sl537")){clearInterval(iv);return}if(!sr.run)return;var m=SM[sr.mv[sr.i]],spent=(Date.now()-sr.t0)/1000,left=Math.max(0,m[1]-spent);
 var el=document.getElementById("sl537");el.textContent=Math.ceil(left);var pb=document.getElementById("sp537");pb.style.width=(100-left/m[1]*100)+"%";
 if(m[3].indexOf("X")>=0){var sw=document.getElementById("ss537");var half=spent>=m[1]/2;sw.textContent=half?"Second side":"First side";if(half&&!sr.sw){sr.sw=1;buzz()}}
 if(left<=0){buzz();stNext()}}
function drawStretch(){var r=SRM[sr.id],m=SM[sr.mv[sr.i]],n=sr.mv.length;
 sheet517('<div class="c537"><small>'+E(r[1])+' · move '+(sr.i+1)+' of '+n+'</small><h2>'+E(m[0])+'</h2><p>'+E(m[2])+'</p><div class="ph537" id="sl537">'+m[1]+'</div><div class="ph537" style="font-size:18px;color:#6cc7f0" id="ss537">'+(m[3].indexOf("X")>=0?"First side":"")+'</div><div class="bar537"><i id="sp537" style="width:0;background:#6cc7f0"></i></div><div class="row537"><button class="b537 alt" onclick="c537.sprev()">Back</button><button class="b537 alt" onclick="c537.spause()" id="spb537">'+(sr.run?"Pause":"Resume")+'</button><button class="b537" onclick="c537.snext()">'+(sr.i===n-1?"Finish":"Next")+'</button></div><small>Stop if anything hurts.</small>'+photoBox(sr.mv[sr.i],'s')+demoBox(m[0]+(YOGA[sr.mv[sr.i]]?" yoga pose how to":" stretch how to"))+'</div>')}
function stNext(){if(!sr)return;sr.tot+=SM[sr.mv[sr.i]][1];sr.i++;if(sr.i>=sr.mv.length){finishStretch();return}sr.t0=Date.now();sr.sw=0;sr.run=true;drawStretch()}
function stPrev(){if(!sr||sr.i===0)return;sr.i--;sr.t0=Date.now();sr.sw=0;drawStretch()}
function stPause(){if(!sr)return;if(sr.run){sr.run=false;sr.hold=Date.now()-sr.t0}else{sr.run=true;sr.t0=Date.now()-(sr.hold||0)}var b=document.getElementById("spb537");if(b)b.textContent=sr.run?"Pause":"Resume"}
function finishStretch(){clearInterval(iv);var r=SRM[sr.id],mins=Math.max(1,Math.round(sr.tot/60)),t=T(),wu=/^wu_/.test(sr.id);if(!wu){(t.stretch=t.stretch||[]).push({d:TD(),id:sr.id,m:mins});t.stretch=t.stretch.slice(-400);sv()}sr=null;
 if(wu){sheet517('<div class="c537"><h2>Warm-up done ✓</h2><p>Now do your ramp-up sets, then your lifts.</p><div class="row537"><button class="b537" onclick="closeSheet517();render()">Start lifting</button></div></div>');render();return}
 sheet517('<div class="c537"><h2>Done ✓</h2><p>'+E(r[1])+' · '+mins+' min logged.</p><p><small>'+E(say("done","Stretch days build the base for everything else."))+'</small></p><div class="row537"><button class="b537" onclick="closeSheet517();render()">Done</button></div></div>');render()}
/* ---------- PLAN SHEET ---------- */
function openPlan(){var t=T(),tg=targets(),main=mainGoal(),lv=level();
 var tgBox=tg.off?'<small>You kept your current plan.</small>':'<div class="r sb"><span>'+tag("S")+'Strength</span><b>'+tg.strength+' days</b></div><div class="r sb"><span>'+tag("C")+'Cardio</span><b>'+tg.cardio+' min'+(tg.cardio<tg.cardioFull?' → '+tg.cardioFull:'')+'</b></div><div class="bar537"><i style="width:'+Math.min(100,tg.cardio/tg.cardioFull*100)+'%;background:#f5a742"></i></div><div class="r sb"><span>'+tag("M")+'Stretch</span><b>'+tg.stretchDays+' days × '+tg.stretchMin+' min</b></div><p><small>'+E(cfirst())+': '+E(FLAV[cfirst()]||"Your coach builds the mix around your goal.")+'</small></p><p><small>Week '+tg.week+'. '+(tg.lv==="beginner"?"Starting at about 60% and building about 10% a week.":tg.lv==="some"?"Starting at about 80% and building.":"Full targets from week 1.")+' Every fourth week is easier.</small></p>';
 var why=[];if(!tg.off){why.push("Goal: "+G(main)[2]+(tg.second?" and "+tg.second[2]:""));why.push("Experience: "+(lv==="exp"?"experienced":lv==="some"?"some":"new to training"));var l=lim();if(l.length)why.push("My Gym limits apply ("+l.length+" saved)");try{var st=goalStatus518();if(st.kind==="weight")why.push("Weight trend: "+(st.tag||""))}catch(e){}}
 sheet517('<div class="c537"><h2>My training plan</h2><small>Built from your goal, weight, measurements and check-ins. Everything stays on your phone.</small>'+
 '<h3 style="margin-top:12px">Main goal</h3><div class="g537">'+GOALS.map(function(g){return'<button class="t537" style="'+(main===g[0]?"outline:2px solid #a4f52b":"")+'" onclick="c537.set(\'main\',\''+g[0]+'\')">'+g[1]+' <b>'+g[2]+'</b><small>'+g[3]+'</small></button>'}).join("")+'</div>'+
 '<h3 style="margin-top:12px">Second goal (optional)</h3><div><button class="p537'+(!t.second?" on":"")+'" onclick="c537.set(\'second\',\'\')">None</button>'+GOALS.filter(function(g){return g[0]!==main}).map(function(g){return'<button class="p537'+(t.second===g[0]?" on":"")+'" onclick="c537.set(\'second\',\''+g[0]+'\')">'+g[2]+'</button>'}).join("")+'</div>'+
 '<div class="row537"><button class="b537 alt" onclick="closeSheet517();tab=\'Goals\';render()">Set target weight and date</button></div>'+
 '<h3 style="margin-top:12px">Weekly mix</h3><div>'+Object.keys(MIX).map(function(k){return'<button class="p537'+((t.mix||"balanced")===k?" on":"")+'" onclick="c537.set(\'mix\',\''+k+'\')">'+MIX[k][0]+'</button>'}).join("")+'</div><small>'+E(MIX[t.mix||"balanced"][1])+'</small>'+
 '<h3 style="margin-top:12px">Experience</h3><div>'+[["beginner","New to training"],["some","Some experience"],["exp","Experienced"]].map(function(x){return'<button class="p537'+(lv===x[0]?" on":"")+'" onclick="c537.set(\'level\',\''+x[0]+'\')">'+x[1]+'</button>'}).join("")+'</div>'+
 '<div class="card" style="margin-top:12px"><b>This week</b><div style="margin-top:8px">'+tgBox+'</div></div>'+(why.length?'<small>Why: '+E(why.join(" · "))+'</small>':"")+
 '<h3 style="margin-top:12px">Cardio I enjoy</h3><div>'+CPOP.filter(function(i){return okCardio(CMAP[i])}).map(function(i){var a=CMAP[i];return'<button class="p537'+((t.likes||[]).indexOf(i)>=0?" on":"")+'" onclick="c537.like(\''+i+'\')">'+a[2]+' '+E(a[1])+'</button>'}).join("")+'</div><small>More in the Cardio list.</small>'+
 '<h3 style="margin-top:12px">Stretch reminders on Today</h3><div>'+[["am","Morning"],["post","After workouts"],["bed","Bedtime"]].map(function(x){return'<button class="p537'+((t.nudge||{})[x[0]]?" on":"")+'" onclick="c537.nudge(\''+x[0]+'\')">'+x[1]+'</button>'}).join("")+'</div>'+
 '<h3 style="margin-top:12px">Optional check-in</h3><small>Photos stay on your phone and are never analysed. Tell your coach what you notice:</small><div>'+[["looser","Clothes fit looser"],["def","More definition"],["same","No change yet"]].map(function(x){return'<button class="p537" onclick="c537.look(\''+x[0]+'\')">'+x[1]+'</button>'}).join("")+'</div>'+
 '<small>General guidance, not medical advice. Your Safety guide and My Gym limits still apply.</small><div class="row537"><button class="b537" onclick="c537.confirmPlan()">Looks good</button></div></div>')}
/* ---------- PUBLIC ---------- */
window.c537x={level:level,goal:mainGoal,weeks:weeksIn,bias:function(){return BIAS[cfirst()]||[0,1,0]},deload:function(){try{return !!targets().deload}catch(e){return false}},ok:function(id){var r=SRM[id];return !!r&&routineOk(r)},min:function(id){var r=SRM[id];return r?routineMin(r):0},names:function(id){var r=SRM[id];return r?movesOf(r).map(function(m){return SM[m][0]}):[]}};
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
 stretch:startStretch,preview:previewRoutine,snext:stNext,sprev:stPrev,spause:stPause,
 set:function(k,v){var t=T();if(!t.start)t.start=TD();if(k==="main"&&t.second===v)t.second="";t[k]=v||"";if(k==="main")t.second=t.second===v?"":t.second;sv();openPlan();render()},
 like:function(i){var t=T(),l=t.likes=t.likes||[],p=l.indexOf(i);if(p>=0)l.splice(p,1);else l.push(i);sv();openPlan()},
 nudge:function(k){var t=T(),n=t.nudge=t.nudge||{};n[k]=!n[k];sv();openPlan();render()},
 look:function(k){var t=T();(t.look=t.look||[]).push({d:TD(),t:k});t.look=t.look.slice(-30);sv();toast("Noted. Thanks.");openPlan()},
 confirmPlan:function(){var t=T();if(!t.start)t.start=TD();t.main=mainGoal();sv();closeSheet517();render()},
 apply:applySug,dismiss:dismissSug,
 photos:showPhotos,
 demo:function(){var b=document.getElementById("dm537");if(!b)return;b.hidden=!b.hidden;if(sr&&sr.run&&!b.hidden)stPause()},
 _t:{targets:targets,weekPlan:weekPlan,weekStats:weekStats,suggestion:suggestion}};
window.c537.minusSafe=0;
var _cs=closeSheet517;closeSheet517=function(){clearInterval(iv);run=null;sr=null;return _cs.apply(this,arguments)};
})();
