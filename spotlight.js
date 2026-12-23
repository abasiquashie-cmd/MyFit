/* Continue setup into Maya's walkthrough of the actual app. */
(function () {
  'use strict';

  const finishSetup = setupFinish596;
  const previousStop = stopSecretaryTour;
  const drawSetup = setupHTML596;
  setupHTML596 = function () {
    return drawSetup.apply(this, arguments).replace('>Save my program</button>', '>Save and start app tour</button>');
  };
  const chapters = [
 [
  "Dashboard",
  "Home",
  [
   [
    "home",
    "Here we are! This is your dashboard. When you've only got a minute, the rings show you how your day's going. Follow the green light.",
    0
   ],
   [
    "cal",
    "Let's say you're wondering how much protein you've had. Tap Calories.",
    7.83
   ],
   [
    "macros",
    "There it is, right alongside your carbs and fat.",
    12.36
   ],
   [
    "training",
    "See that Training ring? Those are the strength sets you've got planned.",
    15.62
   ],
   [
    "sets",
    "Open it and you'll see how many you've already saved.",
    19.43
   ],
   [
    "water",
    "And the blue one? That's Hydration.",
    22.54
   ],
   [
    "add",
    "Just finished a glass of water? Tap the plus sign.",
    24.99
   ],
   [
    "filled",
    "See how it fills up? We're just practising, so nothing's been saved.",
    28.14
   ],
   [
    "plan",
    "A little further down, here's today's plan.",
    32.26
   ],
   [
    "ate",
    "Had the lunch your coach suggested? Tap I ate this. No need to enter each ingredient.",
    35.17
   ],
   [
    "swap",
    "And if you're really not feeling that lunch today, tap Swap and see what else looks good.",
    40.59
   ]
  ]
 ],
 [
  "Food",
  "Food",
  [
   [
    "food",
    "Now, what if you grab lunch while you're out? That's where Food comes in, down here at the bottom.",
    0
   ],
   [
    "snap",
    "With Snap meal, you can take a picture of your plate.",
    5.62
   ],
   [
    "portion",
    "Give the foods a quick look and adjust the portions before you save. You know how much you actually ate.",
    8.59
   ],
   [
    "search",
    "If it's just an apple, you might find it quicker to search by name.",
    14.83
   ],
   [
    "more",
    "There are a few shortcuts under More ways to log.",
    18.75
   ],
   [
    "barcode",
    "For something packaged, try Barcode.",
    21.96
   ],
   [
    "gallery",
    "Already took a picture? Grab it from your Gallery.",
    24.57
   ],
   [
    "label",
    "You can scan the nutrition label too. Just double-check those numbers.",
    27.48
   ],
   [
    "hungry",
    "And on those days when you open the fridge and nothing comes to mind, tap I'm hungry. You'll get ideas that fit your preferences.",
    31.59
   ]
  ]
 ],
 [
  "Meal planning",
  "Planner",
  [
   [
    "planner",
    "Let's make dinner a little easier. In Planner, start with Meals.",
    0
   ],
   [
    "date",
    "Pick a day. What's for dinner tomorrow?",
    4.59
   ],
   [
    "meal",
    "Let's open a meal and take a look.",
    7.21
   ],
   [
    "recipe",
    "Tap View recipe.",
    9.28
   ],
   [
    "steps",
    "You've got the ingredients and the steps together, so you can check what's in the kitchen before you start.",
    11.26
   ],
   [
    "change",
    "Too much work for a Tuesday? Change recipe lets you pick something else.",
    16.52
   ],
   [
    "mealsettings",
    "In Planner settings, tell us which meals and cuisines you love so your plan feels more like you.",
    21.02
   ],
   [
    "mealcoach",
    "I'll let your coach explain how those meals fit together.",
    27.02
   ]
  ]
 ],
 [
  "Groceries",
  "Planner",
  [
   [
    "groceries",
    "Here's a little time saver. In Planner, switch to Groceries. Your meals become your shopping list.",
    0
   ],
   [
    "week",
    "First, make sure you've got the right week.",
    6.67
   ],
   [
    "aisle",
    "Open an aisle to see what you'll need in that part of the store.",
    9.37
   ],
   [
    "item",
    "Check how much you need, then tick things off as they go into your cart.",
    12.85
   ],
   [
    "budget",
    "Budget details give you a rough total before you head out. Prices at the store can vary.",
    16.99
   ],
   [
    "schedule",
    "While we're here, Workouts shows your training and recovery days, so you can plan the rest of your week around them.",
    22.61
   ]
  ]
 ],
 [
  "Workouts",
  "Workout",
  [
   [
    "workout",
    "Ready to see what a session looks like? Open Workout. Your coach will get us started.",
    0
   ],
   [
    "start",
    "Tap Start workout. We'll practise together so you know what to do when you get to the gym.",
    5.22
   ],
   [
    "how",
    "New to a movement? How to do it gives you a demonstration and a few pointers on form.",
    10.92
   ],
   [
    "exercise",
    "Someone using the machine you need? Try Swap exercise instead of waiting around.",
    16.52
   ],
   [
    "reps",
    "After a strength set, pop in the weight and how many reps you did.",
    21.66
   ],
   [
    "log",
    "Tap Log set. Next time, you'll have a number to build on.",
    25.43
   ],
   [
    "rest",
    "Now you can catch your breath. The rest timer keeps an eye on the clock for you.",
    29.75
   ],
   [
    "finish",
    "When you're done, tap Finish workout to wrap up the session.",
    34.55
   ],
   [
    "past",
    "And if you left your phone at home, you can still add it later. Look for Log past workout in your workout log.",
    38.49
   ]
  ]
 ],
 [
  "Your coach",
  "Coach",
  [
   [
    "coach",
    "Some days, the plan looks great on paper and life gets in the way. That's when I'd open Coach.",
    0
   ],
   [
    "talk",
    "Tap Talk to your coach and ask something like, “I've only got twenty minutes. What should I focus on?”",
    6.79
   ],
   [
    "manage",
    "If you'd like a different coaching style, take a look at Manage coach.",
    12.73
   ],
   [
    "program",
    "Curious why you're training this way? Program walks you through the thinking behind your plan.",
    17.02
   ],
   [
    "review",
    "This week shows how consistently you've been showing up.",
    22.43
   ],
   [
    "checkin",
    "And back on your dashboard, How are you today is where you can check in about sleep, energy and recovery.",
    25.67
   ]
  ]
 ],
 [
  "Progress",
  "Profile",
  [
   [
    "profile",
    "It can be hard to see a change from one day to the next. That's why I like Progress, inside Profile.",
    0
   ],
   [
    "report",
    "Open Progress report and choose what matters to you.",
    6.49
   ],
   [
    "strength",
    "Under Strength, you might notice a weight that used to be a challenge is now your starting point.",
    9.9
   ],
   [
    "body",
    "Body lets you compare your measurements and weight over time.",
    15.53
   ],
   [
    "nutrition",
    "Food helps you spot patterns in how you've been eating.",
    19.32
   ],
   [
    "endurance",
    "Endurance brings your cardio sessions together.",
    22.55
   ],
   [
    "flexibility",
    "And Flexibility tracks the mobility work you've put in.",
    25.5
   ],
   [
    "preview",
    "Preview the report, then print it, save a PDF or share it if you like.",
    28.83
   ],
   [
    "photos",
    "Your progress photos stay separate. What you share is up to you.",
    33.75
   ]
  ]
 ],
 [
  "Profile and help",
  "Profile",
  [
   [
    "myplan",
    "One last thing. When life changes, you don't have to start over. In Profile, open My plan.",
    0
   ],
   [
    "goals",
    "You can revisit your goals here.",
    7.53
   ],
   [
    "gym",
    "Switched gyms? Update My Gym so your equipment list matches what's available.",
    9.62
   ],
   [
    "app",
    "For everyday settings, head over to App.",
    14.88
   ],
   [
    "reminders",
    "You can decide whether a reminder would help.",
    17.77
   ],
   [
    "switch",
    "Sharing a device? Switch profile keeps everyone's records separate.",
    20.3
   ],
   [
    "backup",
    "Getting a new phone? Visit Data and backup first so you can take your history with you.",
    24.98
   ],
   [
    "help",
    "If you ever want me to walk you through this again, you'll find me in Help and tours.",
    30.35
   ],
   [
    "safety",
    "That's also where you'll find the Safety guide.",
    35.2
   ],
   [
    "return",
    "You're all set. Let's head back to your dashboard. I'll leave you with your coach.",
    37.59
   ]
  ]
 ]
];
  secretaryTabs.splice(0,secretaryTabs.length,...chapters.map(([title,page,lines])=>
    [page,title,lines.map(line=>line[1]).join(' ')]));
  const $ = id => document.getElementById(id);
  const seek = (query,root) => typeof query==='string' ? root.querySelector(query) :
    [...root.querySelectorAll('summary,button,h2,h3,.ck,.lu-link,a,[role=button]')]
      .find(el=>el.offsetWidth && query.test(el.innerText.trim().replace(/^[^a-z0-9]+/i,'')));
  // 7.17.0 "More" is a pull-down: open it when what the tour points at is inside, and leave it shut when it isn't.
  const find = (query,root=$('app')) => {
    const shown=seek(query,root);
    if(shown && !shown.closest('.rd-more:not([open])')) return shown;
    const shut=[...root.querySelectorAll('.rd-more:not([open])')];
    if(!shut.length) return shown;
    shut.forEach(el=>el.open=true);
    const el=seek(query,root);
    shut.forEach(more=>{ if(!el || !more.contains(el) || el===more.firstElementChild) more.open=false; });
    return el;
  };
  let run, saved, report, active, retry;
  // A delayed welcome or coach sample must never replace the tour's audio clock.
  const playOtherClips = playClips514;
  playClips514 = function() {
    if (run) return Promise.resolve();
    return playOtherClips.apply(this,arguments);
  };
  let motion;
  function glide(scroller,distance) {
    cancelAnimationFrame(motion);
    const start=scroller.scrollTop;
    const duration=Math.min(620,320+Math.abs(distance)*.35);
    const begin=performance.now();
    function frame(now) {
      const t=Math.max(0,Math.min(1,(now-begin)/duration));
      scroller.scrollTo({top:start+distance*t*t*(3-2*t),behavior:'instant'});
      if(t<1) motion=requestAnimationFrame(frame);
    }
    if(reduced519()) scroller.scrollTo({top:start+distance,behavior:'instant'});
    else motion=requestAnimationFrame(frame);
  }
  function enterPage() {
    const app=$('app');
    window.scrollTo({top:0,behavior:'instant'});
    if(!reduced519()) app.animate?.([{opacity:.35},{opacity:1}],{duration:300,easing:'ease-out'});
  }
  function mealGuide() {
    const app=$('app'), timeline=app.querySelector('.lu-tl');
    const buttons=timeline?.querySelector('.lu-tlb');
    const ate=buttons && find(/^i ate this/i,buttons);
    const swap=buttons && find(/^swap/i,buttons);
    if(ate && swap) {
      $('maya-meal-example')?.remove();
      return {row:buttons.closest('.lu-tlc')||buttons,ate,swap};
    }
    // A snack, workout or completed day may leave no next meal actions.
    let example=$('maya-meal-example');
    if(!example) {
      example=document.createElement('section');
      example.id='maya-meal-example';
      example.inert=true;
      example.innerHTML='<small>Example only · nothing is logged</small><h3>Planned lunch</h3><div class="lu-tlb"><button type="button">I ate this</button><button type="button" class="alt">Swap</button></div>';
      if(timeline) timeline.querySelector('h3')?.after(example);
      else app.querySelector('.dash-rings')?.after(example);
      if(!example.isConnected) app.prepend(example);
    }
    return {row:example,ate:example.querySelector('button'),swap:example.querySelector('.alt')};
  }
  function clearFocus() {
    cancelAnimationFrame(motion);
    clearTimeout(retry);
    active?.classList.remove('maya-focus');
    active=null;
  }
  function closeReport() {
    if (report) { report560.close(); report=false; }
  }
  function page(name) {
    if (tab===name) return;
    if (name==='Food') foodPage='Today';
    tab=name;
    render();
    enterPage();
  }
  function fold(key) {
    const button=find('[data-wo-fold="'+key+'"]');
    if (button?.getAttribute('aria-expanded')==='false') button.click();
  }
  function livePreview() {
    if ($('maya-live')) return;
    const before=entryExercise, workoutBefore=entryWorkout;
    try {
      const preview=document.createElement('div');
      preview.id='maya-live';
      preview.inert=true;
      // Use a strength example so the set and rest controls exist on recovery days.
      entryWorkout='full';
      entryExercise='';
      preview.innerHTML='<b>Strength workout preview · nothing is logged</b>'+liveEntryPanel();
      $('app').prepend(preview);
    } finally {entryExercise=before;entryWorkout=workoutBefore;}
  }
  function navigate(route) {
    if (route!=='report') closeReport();
    if (route!=='live' && route!=='demo') $('maya-live')?.remove();
    if (['Food','Home','Coach','Progress'].includes(route)) page(route);
    if (['app','plan','progress'].includes(route)) {
      page('Profile');
      // Preview a pane without persisting it as the person's preferred Profile tab.
      $('app').querySelectorAll('[data-lu-pane]').forEach(el=>{
        el.classList.toggle('lu-off',el.dataset.luPane!==route);
      });
      $('app').querySelectorAll('.lu-seg [data-pane]').forEach(el=>{
        const selected=el.dataset.pane===route;
        el.classList.toggle('on',selected);
        el.setAttribute('aria-pressed',String(selected));
      });
    }
    if (route==='report' && !$('ov560')) {
      const hadSettings=!!S.report560;
      report560.open();report=true;
      if (!hadSettings) delete S.report560;
      $('ov560').inert=true;
    }
    if (route==='records') fold('records');
    if (route==='live'||route==='demo') {
      livePreview();
      const demo=find(/^how to do it/i,$('maya-live'));
      if (demo) demo.parentElement.open=route==='demo';
    }
    if (route==='Workouts' && plannerArea!=='Workouts') openPlannerSection517(route);
    if ((route==='Groceries'||route==='aisle') && plannerTab!=='Groceries') openPlannerSection517('Groceries');
    const expand={more:/more ways to log/i,meal:/^(breakfast|lunch|dinner|snack) ·/i,
      aisle:/^(produce|meat &|pantry|dairy &)/i,program:/^program\b/i}[route];
    if (expand) {
      const item=find(expand)?.closest('details');
      if (item) item.open=true;
    }
  }
  const quick=new Set('home cal macros water add filled plan ate swap food snap portion more barcode hungry planner meal recipe steps change groceries aisle item workout start reps log rest finish coach talk manage profile report strength preview myplan backup help return'.split(' '));
  const prompts={
    cal:'Tap Calories',water:'Tap Hydration',add:'Tap +250 ml',ate:'Tap I ate this',
    snap:'Tap Snap meal',more:'Tap Add food',meal:'Tap a meal',recipe:'Tap View recipe',
    groceries:'Tap Groceries',aisle:'Open the aisle',item:'Check the item',start:'Tap Start workout',
    log:'Tap Log set',talk:'Tap Talk to your coach',report:'Open Progress report',app:'Tap App',help:'Tap Help & tours'
  };
  const actions={
    home:'Dashboard',cal:'Calories',macros:'Daily nutrition',training:'Training',sets:'Sets saved',water:'Hydration',add:'Add water',filled:'Water preview',plan:'Today’s plan',ate:'I ate this',swap:'Swap',
    food:'Food',snap:'Snap meal',portion:'Review portions',search:'Search food',more:'More ways to log',barcode:'Barcode',gallery:'Gallery',label:'Nutrition label',hungry:'I’m hungry',
    planner:'Planner · Meals',date:'Choose a day',meal:'Open a meal',recipe:'View recipe',steps:'Cooking instructions',change:'Change recipe',mealsettings:'Planner settings',mealcoach:'Your meal plan',
    groceries:'Groceries',week:'Shopping week',aisle:'Open an aisle',item:'Shopping list',budget:'Budget details',schedule:'Workouts',
    workout:'Workout',start:'Start workout',how:'How to do it',exercise:'Swap exercise',reps:'Weight & reps',log:'Log set',rest:'Rest timer',finish:'Finish workout',past:'Log past workout',
    coach:'Coach',talk:'Talk to coach',manage:'Manage coach',program:'Program',review:'This week',checkin:'Daily check-in',
    profile:'Profile · Progress',report:'Progress report',strength:'Strength',body:'Body',nutrition:'Food',endurance:'Endurance',flexibility:'Flexibility',preview:'Preview report',photos:'Progress photos',
    myplan:'My plan',goals:'Goals & targets',gym:'My Gym',app:'App',reminders:'Reminders',switch:'Switch profile',backup:'Data & backup',help:'Help & tours',safety:'Safety guide',return:'Dashboard'
  };
  const coachWords={"leah": {"orientation-workout": "Review the demo and move at your pace. Log your sets or timed practice. Then use the timer or rest a little longer if you need to.", "why-meals": "I favor varied plant-forward meals when they fit your preferences. Beans, grains, vegetables, and nuts can give you plenty of options."}, "kenji": {"orientation-workout": "Review the movement. Record each set or timed practice when you finish, then rest and breathe before you continue.", "why-meals": "I favor balanced Japanese-inspired meals when they suit you. Rice, tofu, fish, and vegetables are some of the options."}, "jasmine": {"orientation-workout": "Tap the demo if you need it, log the set, and take your rest. If a move feels off, choose a swap.", "why-meals": "I look for colorful, satisfying meals that fit your preferences and budget. Let's give you something you're happy to eat."}, "carlos": {"orientation-workout": "Start the workout, check the demo, enter your reps and weight and save. The timer will tell you when your rest is up.", "why-meals": "I like everyday meals with ingredients you can find and afford. Your preferences and schedule help decide what fits."}, "priya": {"orientation-workout": "Open the demo, review the setup and use a manageable load. Enter what you did and save the set before resting.", "why-meals": "I favor balanced plant forward options like lentils or tofu when they fit your diet and preferences."}, "simone": {"orientation-workout": "Review the demo, then log the reps you complete. Take your rest. If a movement doesn't suit you, use swap exercise.", "why-meals": "I love Caribbean-inspired meals when they fit your taste. Think rice and peas, vegetables, and a protein you enjoy."}, "adrian": {"orientation-workout": "Here's where you log each set or timed effort. Follow the rest timer and tap the demonstration if a movement is new to you.", "why-meals": "I look at when you train and choose meals that can help you show up fueled. Your preferences and dietary needs guide the choices."}, "mason": {"orientation-workout": "The workout screen keeps track of your sets and timed rounds. Save what you finish and use the rest timer between stations.", "why-meals": "I favor meals you can cook in batches. A stew or grain bowl can make busy shifts easier to plan around."}, "rosa": {"orientation-workout": "Open the movement demo, then enter the weight and reps you actually did. Save the set to start tracking your rest.", "why-meals": "I favor Mediterranean-inspired meals when they fit your preferences. Fish or legumes, grains and vegetables give us plenty to work with."}, "marcus": {"orientation-workout": "That's the workout screen. Log your weight and reps, save the set, then let the rest timer guide you.", "why-meals": "I look for a satisfying mix of protein, carbs, and vegetables. On lifting days, I also look at when you train."}};
  const coachParts={mealcoach:'why-meals',workout:'orientation-workout',return:'catchphrase'};
  const coachName=()=>character58()[0].split(' ')[0];
  const nav=name=>[...$('nav').querySelectorAll('button')].find(n=>n.textContent.trim()===name);
  const firstMeal=()=>[...document.querySelectorAll('#app details.meal517')].find(x=>x.querySelector('[onclick^="openPlanned"]'));
  function demoCard(anchor,html) {
    const el=document.createElement('section');
    el.className='mt-example';
    el.innerHTML='<small>Practice example · nothing saved</small>'+html;
    if(anchor) anchor.after(el);else $('app').prepend(el);
    return el;
  }
  function show(key) {
    const panel=$('app');
    panel.querySelectorAll('.mt-example').forEach(x=>x.remove());
    if(key!=='filled'&&panel.querySelector('[data-mt-water]'))render();
    const chapter=chapters[run.chapter];
    const dest=key==='checkin'||key==='return'?'Home':key==='photos'?'Progress':chapter[1];
    const ring={macros:'Calories',sets:'Training',add:'Hydration'}[key]||'';
    if (dashDetail!==ring) {dashDetail=ring;if(tab===dest) render();}
    page(dest);
    const group={
      more:'',barcode:'more',gallery:'more',label:'more',schedule:'Workouts',groceries:'Groceries',week:'Groceries',aisle:'Groceries',item:'aisle',budget:'Groceries',
      how:'demo',exercise:'live',reps:'live',log:'live',rest:'live',finish:'live',past:'records',
      program:'program',profile:'progress',report:'progress',photos:'Progress',myplan:'plan',goals:'plan',gym:'plan',app:'app',reminders:'app',switch:'app',backup:'app',help:'app',safety:'app'
    }[key];
    const kind=['strength','body','nutrition','endurance','flexibility','preview'].includes(key);
    navigate(kind?'report':group);
    if (chapter[0]==='Meal planning' && (plannerArea!=='Meals'||plannerTab!=='Calendar')) openPlannerSection517('Meals');
    const meal=firstMeal();
    if(meal) meal.open=['recipe','steps','change'].includes(key);
    if (ring) {
      const detail=panel.querySelector('.more522 section');
      if(detail) {
        panel.querySelector('.dash-rings').after(detail);
        detail.classList.add('mt-open');
      }
    }
    if(key==='filled'){
      const label=panel.querySelector('.dash-rings button:nth-child(3) small');
      if(label)label.textContent='Example · 2 L';
    }
    if(key==='portion') return demoCard(document.querySelector('#app .rd-addfood'),'<h3>Review meal</h3><p>Rice · <b id="mt-serving">1 cup</b></p><p>Broccoli · ½ cup</p><button>Adjust portion</button>');
    if(key==='talk'){
      const talk=find(/^talk to/i);
      if(talk) return talk;
    }
    if(key==='steps') {
      const recipe=meal&&planned(today(),meal.dataset.type)?.r;
      if(recipe) return demoCard(meal,'<h3>'+esc(recipe[1])+'</h3><p>'+esc(recipe[2].map(x=>x[0]).join(', '))+'</p><p>'+esc(recipe[3].slice(0,170))+'</p>');
    }
    if(key==='rest'&&$('entryRest')) $('entryRest').textContent='Practice set saved · Rest 1:00';
    if(['reps','log','rest'].includes(key)) {
      if($('entryLoad')) $('entryLoad').value=10;
      if($('entryReps')) $('entryReps').value=8;
    }
    if(key==='item') {
      const item=panel.querySelector('.aisle541[open] .item517');
      if(item) return item;
    }
    if(['plan','ate','swap'].includes(key)){
      const example=mealGuide();
      return key==='plan'?example.row:example[key];
    }
    return null;
  }
  const queries={
    cal:'.dash-rings button:nth-child(1)',training:'.dash-rings button:nth-child(2)',water:'.dash-rings button:nth-child(3)',filled:'.dash-rings button:nth-child(3)',
    macros:'.mt-open',sets:'.mt-open',add:'button[onclick="waterChange(250)"]',
    snap:'.rd-addfood [aria-label="Snap meal"]',search:'.rd-addfood .rd-primary',more:'.rd-addfood .rd-primary',barcode:'.rd-addfood [aria-label="Barcode"]',gallery:'.rd-addfood .rd-primary',label:'.rd-addfood .rd-primary',hungry:/i.m hungry/i,
    date:'button[onclick^="selectPlanDate"][aria-pressed="true"]',meal:'.meal517 summary',recipe:/view recipe/i,change:/change recipe/i,mealsettings:/planner settings|^settings/i,mealcoach:/^meals$/i,
    groceries:/^groceries$/i,week:/^this week/i,aisle:'.aisle541 summary',budget:/budget details|budget, variety/i,schedule:/workout schedule/i,
    start:'.wo-start',how:/how to do it/i,exercise:/swap exercise/i,reps:'.wo-pair',log:/log set|save completed set/i,rest:'#entryRest',finish:/finish workout/i,past:/log past workout/i,
    talk:/talk to/i,manage:/manage coach/i,program:/^program/i,review:/this week/i,checkin:/how are you today/i,
    report:'.entry560 button',strength:/^strength/i,body:/^body/i,nutrition:/^food/i,endurance:/^endurance/i,flexibility:/^flexibility/i,preview:/preview report/i,photos:/progress photos/i,
    myplan:'[data-pane="plan"]',goals:/goals & targets/i,gym:/my gym/i,app:'[data-pane="app"]',reminders:/^(set up|manage reminders|reminders)/i,switch:/switch profile/i,backup:/data & backup/i,help:/help & tours/i,safety:/safety guide/i
  };
  const navTargets={home:'Dashboard',food:'Food',planner:'Planner',workout:'Workout',coach:'Coach',profile:'Profile',return:'Dashboard'};
  function locate(key,prepared){
    if(['plan','ate','swap'].includes(key)){
      const row=mealGuide();
      return key==='plan'?row.row:row[key];
    }
    if(prepared?.isConnected) return prepared;
    if(key==='meal'&&firstMeal()) return firstMeal().querySelector('summary');
    if(navTargets[key])return nav(navTargets[key]);
    return queries[key] && find(queries[key],report?$('ov560'):$('app'));
  }
  let raf, clock, later, generation=0;
  function follow(){
    if(!run||!active)return;
    if(!active.isConnected){
      const key=current()[0];
      retry=setTimeout(()=>highlight(key,null),80);
      return;
    }
    const b=active.getBoundingClientRect(), spot=$('mt-spot');
    const pad=5;
    const top=Math.max(3,b.top-pad);
    const bottom=active.closest('#nav')?innerHeight-2:$('mt-bar').getBoundingClientRect().top-9;
    const rect=[Math.max(4,b.left-pad),top,Math.min(innerWidth-8,b.width+2*pad),Math.max(0,Math.min(bottom,b.bottom+pad)-top)].map(Math.round);
    if(spot.dataset.box!==rect.join(',')){
      spot.dataset.box=rect.join(',');
      ['left','top','width','height'].forEach((v,i)=>spot.style[v]=rect[i]+'px');
    }
    raf=requestAnimationFrame(follow);
  }
  function ringFill(target,key) {
    const circle=target.querySelector('.dash-ring');
    if(!circle)return;
    const original=circle.style.getPropertyValue('--p');
    const end=key==='filled'?50:parseFloat(original)||0;
    if(key==='filled'){
      circle.dataset.mtWater='yes';circle.querySelector('b').textContent='1.00 L';
      circle.querySelector('small').textContent='Example · 2 L';
    }
    const token=generation, start=performance.now();
    function frame(t){
      if(token!==generation)return;
      const f=reduced519()?1:Math.min(1,(t-start)/850);
      circle.style.setProperty('--p',((key==='filled'?37.5:0)*(1-f)+end*f)+'%');
      if(f<1)requestAnimationFrame(frame);
    }
    frame(start);
  }
  function highlight(key,prepared,attempt=0) {
    const target=locate(key,prepared);
    if(!target?.offsetWidth&&attempt<8){retry=setTimeout(()=>highlight(key,prepared,attempt+1),60);return;}
    active=target?.offsetWidth?target:demoCard(null,'<h3>'+esc(actions[key])+'</h3><p>'+esc(current()[1])+'</p>');
    const spot=$('mt-spot');
    spot.hidden=false;
    spot.setAttribute('aria-label',actions[key]);
    spot.classList.toggle('mt-round',!!active.querySelector('.dash-ring'));
    if(active.querySelector('.dash-ring'))ringFill(active,key);
    const token=generation;
    function illustrate(fn,delay=1150){
      setTimeout(()=>{if(generation===token&&current()[0]===key&&!run.paused)fn();},delay);
    }
    if(key==='portion')illustrate(()=>{if($('mt-serving'))$('mt-serving').textContent='½ cup';});
    if(key==='item'&&!run.waiting)illustrate(()=>{const x=active.querySelector('input');if(x)x.checked=true;});
    if(key==='rest')for(let i=1;i<=3;i++)illustrate(()=>{
      if($('entryRest'))$('entryRest').textContent='Practice set saved · Rest 0:'+(60-i);
    },i*1000);
    position();
    follow();
    if(run.mode==='practice'&&prompts[key]&&run.waiting){
      run.waiting=true;
      $('mt-task').textContent=prompts[key];
      $('mt-task').hidden=false;
      $('mt-forward').textContent='Show me';
      spot.classList.add('mt-wait');
      position();
    }
  }
  function position(){
    if(!active?.isConnected||active.closest('#nav'))return;
    const box=active.getBoundingClientRect(), bottom=$('mt-bar').getBoundingClientRect().top-18;
    if(box.top<58||box.bottom>bottom)glide(report?$('ov560'):document.scrollingElement,box.top+Math.min(box.height/2,bottom*.38)-bottom*.53);
  }
  const current=()=>chapters[run.chapter][2][run.tip];
  const keyFor=()=>activeProfileId+'|'+(secretaryTour.enrollment?'setup':'tour');
  const storage=()=> 'myfit.maya.v2.'+keyFor();
  function remember(){try {localStorage.setItem(storage(),JSON.stringify([run.mode,run.chapter,run.tip]));}catch{}}
  function mount(){
    document.body.insertAdjacentHTML('beforeend',`<div id="mt-root">
      <div id="mt-block"></div><button id="mt-spot" hidden><span aria-hidden="true">👆</span></button>
      <aside id="mt-bar" aria-label="Maya's tour">
        <div id="mt-task" hidden></div>
        <div class="mt-row"><span class="host-avatar" id="mt-face"></span><div class="mt-title"><small id="mt-status"></small><strong id="mt-name"></strong></div>
        <button id="mt-pause">Pause</button><button id="mt-menu" aria-label="More tour controls">•••</button><button id="mt-close" aria-label="Close tour">×</button></div>
        <div id="mt-meter"><i></i></div><div id="mt-words" aria-live="polite"></div>
        <div id="mt-nav" class="mt-row"><button id="mt-back">‹ Back</button><button id="mt-repeat">Replay</button><button id="mt-forward">Next ›</button></div>
        <div id="mt-tools" hidden><button id="mt-cc">Captions</button><button id="mt-chapters">Chapters</button><button id="mt-next">Next page</button></div>
      </aside><section id="mt-choice" role="dialog" aria-label="Choose a tour"></section></div>`);
    $('mt-close').onclick=()=>stopSecretaryTour();
    $('mt-close').title='Exit and save your place';
    $('mt-pause').onclick=()=>pauseSecretaryTour();
    $('mt-back').onclick=()=>move(-1);
    $('mt-repeat').onclick=()=>go(run.chapter,run.tip);
    $('mt-forward').onclick=()=>run.waiting?perform():move(1);
    $('mt-next').onclick=()=>go(run.chapter+1,0);
    $('mt-spot').onclick=()=>{if(run.waiting)perform();};
    $('mt-cc').onclick=()=>{run.captions=!run.captions;bar();position();};
    $('mt-menu').onclick=()=>{run.open=!run.open;bar();position();};
    $('mt-chapters').onclick=()=>choose(true);
  }
  const benefits={
    home:'Dashboard · See your day at a glance', food:'Food · Log lunch on the go',
    planner:'Planner · Get dinner sorted', groceries:'Groceries · Shop from your plan',
    workout:'Workout · Follow each set', coach:'Coach · Get help on busy days',
    profile:'Progress · See what’s changing', myplan:'My plan · Adjust as life changes'
  };
  function bar(){
    const [title,,steps]=chapters[run.chapter];
    const key=current()[0];
    $('mt-status').textContent=(run.coach?coachName():'Maya')+' · '+(run.chapter+1)+'/8 · '+title;
    $('mt-name').textContent=run.coach?'Your coach':benefits[key]||actions[key];
    $('mt-face').innerHTML=run.coach?avatarArt(activeCoach(),avatarChoice(coachPrefs(),activeCoach())):'';
    $('mt-face').classList.toggle('mt-coach',!!run.coach);
    $('mt-words').hidden=!run.captions&&run.voice;
    $('mt-words').textContent=run.coach?run.coach:current()[1];$('mt-words').scrollTop=0;
    $('mt-pause').hidden=!run.voice;
    $('mt-pause').textContent=run.paused?'Play':'Pause';
    $('mt-nav').hidden=run.voice&&!run.open&&!run.waiting;
    $('mt-tools').hidden=!run.open;
    $('mt-cc').textContent=run.captions?'Hide words':'Captions';
    $('mt-forward').textContent=run.waiting?'Show me':key==='return'?'Finish':'Next ›';
    $('mt-meter').firstChild.style.width=((run.chapter+(run.tip+1)/steps.length)/8*100)+'%';
    $('mt-bar').classList.toggle('playing',run.voice&&!run.paused);
    $('mt-bar').hidden=false;
  }
  function halt(){
    generation++;
    cancelAnimationFrame(raf);clearTimeout(later);clearInterval(clock);clearFocus();
    if(run?.url){URL.revokeObjectURL(run.url);run.url=null;}
    player513.onloadedmetadata=null;
    stopVoice513();
    player513.defaultPlaybackRate=player513.playbackRate=1;
    if($('mt-spot')){$('mt-spot').hidden=true;$('mt-spot').classList.remove('mt-wait');$('mt-task').hidden=true;}
  }
  function choose(list=false){
    halt();closeReport();
    const box=$('mt-choice');
    $('mt-bar').hidden=true;
    box.hidden=false;
    let resume;
    try{resume=JSON.parse(localStorage.getItem(storage()));}catch{}
    box.innerHTML='<div class="mt-row"><span class="host-avatar"></span><div class="mt-title"><small>MAYA · MYFIT</small><h2>'+(list?'Jump to a chapter':'How would you like to learn?')+'</h2></div><button id="mt-dismiss" aria-label="Exit tour">×</button></div>';
    $('mt-dismiss').onclick=()=>list?go(run.chapter,run.tip):stopSecretaryTour();
    function option(title,caption,fn){
      const b=document.createElement('button');b.innerHTML='<b>'+esc(title)+'</b><small>'+esc(caption)+'</small>';b.onclick=fn;box.append(b);
    }
    function begin(mode,c=0,t=0){
      run.mode=mode;run.paused=false;
      if(run.voice) {
        player513.src=silent513;
        player513.play().catch(()=>{});
        clipBlob514('voice/live/index.json').catch(()=>{});
        clipBlob514('voice/live/'+coachName().toLowerCase()+'.bin').catch(()=>{});
      }
      go(c,t);
    }
    if(list){
      chapters.forEach(([name],i)=>option((i+1)+' · '+name,'',()=>begin(run.mode,i)));
      option('Change tour style','',()=>choose());
    } else {
      if(resume&&chapters[resume[1]]?.[2][resume[2]])option('Resume · '+chapters[resume[1]][0],actions[chapters[resume[1]][2][resume[2]][0]],()=>begin(...resume));
      option('Quick tour · About 4 min','See the essentials across all eight chapters.',()=>begin('quick'));
      option('Guided tour · About 6 min','Follow the spotlight while Maya and your coach explain.',()=>begin('guided'));
      option('Interactive training · self-paced','Try the highlighted buttons. Nothing is logged.',()=>begin('practice'));
      option(run.voice?'Voice on · switch to text':'Text only · turn on voice','',()=>{run.voice=!run.voice;choose();});
      option('Skip tour','You can replay it from Profile → Help & tours.',()=>stopSecretaryTour(true));
    }
    box.querySelector('button').focus({preventScroll:true});
  }
  function go(c,t,continuing=false){
    if(c>=chapters.length){try{localStorage.removeItem(storage());}catch{}return stopSecretaryTour(true);}
    if(continuing){
      cancelAnimationFrame(raf);
      clearFocus();
      $('mt-spot').classList.remove('mt-wait');
      $('mt-task').hidden=true;
    }
    else halt();
    const token=generation;
    const changed=c!==run.chapter||!$('mt-choice').hidden;
    Object.assign(run,{chapter:c,tip:t,waiting:false,coach:null,ready:continuing,held:false,done:false});
    secretaryTour.index=c;
    $('mt-choice').hidden=true;
    remember();
    const key=current()[0];
    if(changed){
      closeReport();
      if(c===2||c===3){plannerArea='Meals';plannerTab='Calendar';plannerRange='Day';}
      if(c===1)foodPage='Today';
      tab=chapters[c][1];dashDetail='';render();enterPage();
    }
    bar();
    const prepared=show(key);
    const prompt=run.mode==='practice'&&prompts[key];
    if(prompt){run.waiting=true;bar();}
    retry=setTimeout(()=>highlight(key,prepared),100);
    if(run.voice&&!continuing) narrate(token);
  }
  function move(delta){
    let c=run.chapter,t=run.tip;
    do {
      t+=delta;
      if(t<0){if(c===0)return go(0,0);t=chapters[--c][2].length-1;}
      if(t>=chapters[c][2].length){c++;t=0;}
    }while(c<chapters.length&&run.mode==='quick'&&!quick.has(chapters[c][2][t][0]));
    go(c,t);
  }
  function perform(){
    if(!run.waiting)return;
    run.waiting=false;
    $('mt-task').textContent='✓  '+actions[current()[0]];
    if(current()[0]==='ate') active.textContent='✓ Logged · demo';
    if(current()[0]==='talk') demoCard(active,'<b>Try asking your coach</b><p>How can I adapt today’s workout if I have only 20 minutes?</p>');
    $('mt-spot').classList.remove('mt-wait');
    if(current()[0]==='item') {
      const check=active?.querySelector('input');
      if(check)check.checked=true;
    }
    if(!run.voice||run.held)later=setTimeout(()=>{if(run.paused)run.held=true;else move(1);},460);
  }
  function completed(token){
    if(token!==generation||run.done)return;
    run.done=true;
    if(run.waiting||run.paused){run.held=true;return;}
    const key=current()[0];
    if(coachParts[key]&&!run.coach) return coachClip(token,key);
    later=setTimeout(()=>{if(run.paused){run.held=true;return;}move(1);},420);
  }
  async function coachClip(token,key){
    const name=coachName().toLowerCase();
    const cue=coachParts[key];
    try{
      let blob;
      if(cue==='catchphrase') blob=await clipBlob514('voice/previews/'+name+'.mp3');
      else {
        const index=JSON.parse(await (await clipBlob514('voice/live/index.json')).text());
        const [a,n]=index[name][cue];
        blob=(await clipBlob514('voice/live/'+name+'.bin')).slice(a,a+n,'audio/mpeg');
      }
      if(token!==generation)return;
      run.coach=cue==='catchphrase'?character58()[3]:coachWords[name]?.[cue]||'Your coach';
      run.done=false;bar();position();
      play(blob,token,0,Infinity,1);
    }catch{if(token===generation)move(1);}
  }
  function fail(token){
    if(token!==generation)return;
    clearInterval(clock);
    run.voice=false;run.paused=false;bar();position();
  }
  function play(blob,token,start,end,rate){
    if(token!==generation)return;
    if(run.url)URL.revokeObjectURL(run.url);
    run.url=URL.createObjectURL(blob);
    run.ready=false;
    player513.defaultPlaybackRate=rate;
    player513.onloadedmetadata=()=>{
      if(token!==generation)return;
      player513.currentTime=start;
      player513.playbackRate=rate;
      run.ready=true;
      if(!run.paused)player513.play().catch(()=>fail(token));
    };
    player513.onended=()=>completed(token);
    player513.onerror=()=>fail(token);
    player513.src=run.url;
    if(Number.isFinite(end))clock=setInterval(()=>{
      if(run?.ready&&!run.paused&&player513.currentTime>=end){
        // Keep the chapter playing when only the spotlight needs to move.
        const steps=chapters[run.chapter][2];
        const next=steps[run.tip+1];
        if(next && !run.waiting && !coachParts[current()[0]] &&
           (run.mode!=='quick'||quick.has(next[0]))){
          end=steps[run.tip+2]?.[2]??Infinity;
          go(run.chapter,run.tip+1,true);
          if(!Number.isFinite(end))clearInterval(clock);
          return;
        }
        player513.pause();clearInterval(clock);completed(token);
      }
    },25);
  }
  async function narrate(token){
    const chapter=run.chapter, tip=run.tip;
    try{
      const blob=await clipBlob514('voice/tour3/'+chapter+'.mp3');
      if(token!==generation)return;
      const steps=chapters[chapter][2];
      play(blob,token,steps[tip][2]||0,steps[tip+1]?.[2]??Infinity,1);
    }catch{fail(token);}
  }
  pauseSecretaryTour=function(){
    if(!run)return;
    run.paused=!run.paused;
    if(run.paused)player513.pause();
    else if(run.held&&!run.waiting)return move(1);
    else if(run.ready&&!run.done){const token=generation;player513.play().catch(()=>fail(token));}
    bar();
  };
  renderSecretaryTour=function(){
    if(run){document.querySelector('main').inert=true;$('nav').inert=true;}
  };
  showSecretaryTab=function(){
    if(!secretaryTour)return;
    if(run)return go(secretaryTour.index,0);
    cancelSecretaryAudio();
    saved={date:$('date').value,food:foodPage,range:groceryRange,detail:dashDetail,meal:mealsOpen517};
    $('date').value=today();
    run={chapter:0,tip:0,voice:secretaryTour.mode==='voice',captions:false,open:false};
    document.body.classList.add('mt-active');
    document.querySelector('main').inert=true;$('nav').inert=true;
    mount();choose();
  };
  stopSecretaryTour=function(finished){
    if(run){
      halt();closeReport();
      $('mt-root')?.remove();
      document.querySelector('main').inert=false;$('nav').inert=false;
      document.body.classList.remove('mt-active');
      $('date').value=saved.date;foodPage=saved.food;groceryRange=saved.range;dashDetail=saved.detail;mealsOpen517=saved.meal;
      if(finished&&!secretaryTour.enrollment)secretaryTour.returnTab='Home';
      run=null;
    }
    previousStop(finished);
  };
  window.addEventListener('resize',()=>{if(run&&active)position();});
  setupFinish596 = function () {
    const wasComplete = setup596().completed;
    const result = finishSetup.apply(this, arguments);
    if (!wasComplete && setup596().completed) {
      const mode = setup596().draft.secretaryMode === 'voice' ? 'voice' : 'text';
      tab = 'Home';
      tourWords5171 = true;
      startSecretaryTour(mode, false);
    }
    return result;
  };
})();

// Keep nudges pending until the user is back in the app.
(() => {
  const needs = needs522;
  needs522 = function() {
    if (secretaryTour || document.querySelector('.orientation-shell,#mt-root')) return null;
    return needs.apply(this, arguments);
  };
  const refresh = updateFab522;
  let button;
  // Measured on the next frame (5.92.8): measuring in the middle of drawing a screen forced an extra layout.
  let sideQueued = false;
  function side() {
    if (sideQueued) return; sideQueued = true;
    requestAnimationFrame(() => {
      sideQueued = false;
      const hint = button?.querySelector('#hint522');
      if (!hint) return;
      const box = button.getBoundingClientRect();
      hint.classList.toggle('to-right', box.left + box.width / 2 < innerWidth / 2);
    });
  }
  const observer = new MutationObserver(side);
  updateFab522 = function() {
    refresh.apply(this, arguments);
    const icon = document.getElementById('ask517');
    if (button !== icon) {
      observer.disconnect();
      button = icon;
      if (button) observer.observe(button, {attributes:true,attributeFilter:['style','class','hidden']});
    }
    const hint = document.getElementById('hint522');
    if (hint && button) {
      button.append(hint);
      side();
    }
  };
  window.addEventListener('resize',side);
  updateFab522();
})();
