/* Recorded MyFit coaching cues. Each packed file holds independently decodable MP3 clips. */
(() => {
  'use strict';

  const originalSay = coachSay514;
  // Scheduled prompts must not interrupt a check-in or a Sunday recap.
  const scheduledCheck = runCheckins514;
  runCheckins514 = function(){
    if(tab==='Coach'||secretaryTour||!player513.paused||document.querySelector('.orientation-shell'))return;
    return scheduledCheck.apply(this,arguments);
  };
  const base = new URL('voice/live/', document.baseURI);
  const banks = new Map();
  let indexPromise;
  let pending = false;
  let session = null;
  let lastSpeech = 0;
  let alternate = 0;
  const lastAutomatic = new Map();
  const varied = new Set([
    'warmup', 'last-set', 'exercise-swap', 'milestone', 'effort-high',
    'workday-checkin', 'short-start', 'short-finish', 'full-finish', 'return-after-break'
  ]);

  function coachKey() {
    return String(character58()[0] || '').split(' ')[0].toLowerCase();
  }

  function intensityBand() {
    const value = Number(coachPrefs().intensity);
    return value <= 2 ? 'gentle' : value >= 4 ? 'energetic' : 'steady';
  }

  async function getClip(coach, cue) {
    if (!indexPromise) {
      indexPromise = clipBlob514(new URL('index.json', base).href)
        .then((blob) => blob.text())
        .then(JSON.parse)
        .catch((error) => { indexPromise = null; throw error; });
    }
    const range = (await indexPromise)[coach]?.[cue];
    if (!range) return null;
    if (!banks.has(coach)) {
      const job = clipBlob514(new URL(coach + '.bin', base).href)
        .catch((error) => { banks.delete(coach); throw error; });
      // Keep the current coach in memory. The existing voice cache retains fetched banks.
      banks.clear();
      banks.set(coach, job);
    }
    const bank = await banks.get(coach);
    const [start, length] = range;
    if (start + length > bank.size) return null;
    return bank.slice(start, start + length, 'audio/mpeg');
  }

  const pilotRoot = new URL('voice/pilot/', document.baseURI);
  let manifest;
  const pilotBanks = new Map();
  async function pilotClip(coach, key) {
    if (!manifest) manifest = clipBlob514(new URL('index.json',pilotRoot).href)
      .then(blob=>blob.text()).then(JSON.parse).catch(e=>{ manifest=null; throw e; });
    const range = (await manifest)[coach]?.[key];
    if (!range) return null;
    if (!pilotBanks.has(coach)) {
      pilotBanks.clear();
      pilotBanks.set(coach, clipBlob514(new URL(coach+'.bin',pilotRoot).href)
        .catch(e=>{ pilotBanks.delete(coach); throw e; }));
    }
    const data=await pilotBanks.get(coach);
    const [start,length]=range;
    return start+length<=data.size ? data.slice(start,start+length,'audio/mpeg') : null;
  }
  function summary() {
    const end=addDays518(today(),-new Date(today()+'T12:00:00').getDay());
    const dates=Array.from({length:7},(_,i)=>addDays518(end,i-6));
    const typeOn=d=>window.traindays735?traindays735.typeOn(d):schedule()[dates.indexOf(d)]; // 7.35.0 last week as it was planned
    const from=window.kitchen734?kitchen734.joined():''; // 7.55.1 days before they joined only count if they trained
    const planned=dates.filter(d=>!['rest','mobility'].includes(typeOn(d))&&(d>=from||Object.keys(S.work).some(k=>k.startsWith(d+'|')&&+S.work[k].sets>0)));
    const completed=planned.filter((d)=>{
      const type=typeOn(d);
      return trainingStatus(S,d,window.shortday728?shortday728.on(d,()=>exerciseList(type)):exerciseList(type)).kind==='complete';
    });
    const logged=dates.filter(d=>S.meals?.[d]?.length);
    const cues=['sunday'];
    if(planned.length && completed.length===planned.length)cues.push('sessions');
    if(logged.length>0 && logged.length<=5 && !S.self543?.food)cues.push('meals');
    else cues.push('plan');
    return {end,completed:completed.length,total:planned.length,food:logged.length,cues};
  }
  // Answers live in the active profile. Only static coach assets are fetched.
  let checkIndex;
  const checkBanks=new Map();
  async function responseClip(coach,key) {
    const path='voice/checkins/';
    if(!checkIndex)checkIndex=clipBlob514(path+'index.json').then(b=>b.text()).then(JSON.parse)
      .catch(e=>{checkIndex=null;throw e;});
    const [offset,size]=(await checkIndex)[coach][key];
    if(!checkBanks.has(coach)){
      checkBanks.clear();
      checkBanks.set(coach,clipBlob514(path+coach+'.bin').catch(e=>{checkBanks.delete(coach);throw e;}));
    }
    const bank=await checkBanks.get(coach);
    if(offset+size>bank.size)throw Error('Incomplete coach audio');
    return bank.slice(offset,offset+size,'audio/mpeg');
  }
  // One small bank per coach. Cache only the latest coach in memory.
  let repliesIndex,replyBank;
  async function newReply(coach,id){
    const basePath='voice/replies/';
    repliesIndex??=clipBlob514(basePath+'index.json?v=delivery1').then(b=>b.text()).then(JSON.parse)
      .catch(e=>{repliesIndex=null;throw e;});
    const range=(await repliesIndex)[coach]?.[id];
    if(!range)return null;
    if(replyBank?.coach!==coach){
      const bank={coach,data:clipBlob514(basePath+coach+'.bin?v=delivery1')};
      replyBank=bank;
      bank.data.catch(()=>{if(replyBank===bank)replyBank=null;});
    }
    const data=await replyBank.data;
    const [start,size]=range;
    return start+size<=data.size?data.slice(start,start+size,'audio/mpeg'):null;
  }
  function replyOptions(topic){
    if(['change','reps','load','meal','trained'].includes(topic))return ['new1','new2'];
    if(['tired','missed'].includes(topic))return ['new1','old1','new2','old2'];
    if(['busy','cost','menu','forgot'].includes(topic))return ['new','old1','old2'];
    return [];
  }
  function nextReply(pref,key){
    return pref.replyHistory?.[key]===1?2:1;
  }
  // One voluntary commitment per profile. A missing entry says nothing about eating.
  function mealFollowup(goal,date,meals,coach){
    if(!goal || goal<addDays518(date,-6) || goal>addDays518(date,1))return null;
    if(goal>date)return {text:'Tomorrow’s plan · Log one meal on '+goal+'.'};
    const logged=!!meals?.[goal]?.length;
    const lines={
      marcus:['One in the books. That’s how you back it up.','What’s the move? Pick the easiest meal to log.'],
      adrian:['You called it and followed through. Nicely done.','Fancy a quick one? Snap your next plate.'],
      simone:['You kept your word. Give yourself some credit.','One plate at a time. Which one works for you?'],
      mason:['Target met. One meal was enough.','Keep the target small. One entry will do.'],
      rosa:['You made time for yourself. I love that.','Which meal would be easiest to remember?'],
      priya:['You found a moment that worked. What helped?','Could you pair logging with a routine you already have?'],
      carlos:['You came through! Let’s build on that.','Let’s make it easy. What’s a meal you know by heart?'],
      jasmine:['There it is! You showed up for yourself.','Quick win up for grabs. Which meal gets the spotlight?'],
      kenji:['One small promise kept. Take a moment to notice it.','Choose a familiar meal. Begin there.'],
      leah:['I’m glad you made a little space for that.','Would a photo feel easier today?']
    };
    const pair=lines[coach]||['Goal met.','Try one meal.'];
    if(logged)return {text:goal+' · Meal logged. '+pair[0],done:true};
    if(goal<date)return {text:goal+' · No entry found. Want to try again tomorrow?'};
    return {text:'Today · No meal logged yet. '+pair[1],prompt:true};
  }
  // workoutHistory is newest first. Compare recorded sets only, never prescribed targets.
  function workoutMemory(rows,date){
    const count=row=>row.a.length||Number(row.r.sets)||0;
    const latest=rows.find(row=>row.date<=date&&count(row)>0);
    if(!latest)return '';
    const describe=row=>row.date+' · '+count(row)+' set'+(count(row)===1?'':'s');
    const previous=rows.find(row=>row.date<latest.date&&row.name===latest.name&&count(row)>0);
    return latest.name+' · '+describe(latest)+(previous?' · Previous '+describe(previous):'');
  }
  function workoutReply(goal,date,history,coach){
    if(!goal||goal<addDays518(date,-6)||goal>addDays518(date,7))return null;
    if(goal>date)return {text:'Next workout · '+goal};
    if(!history.has(goal))return {text:goal+' · No workout entry yet.',past:goal<date};
    const replies={
      marcus:['You called your shot and showed up.','That’s follow-through. Respect.'],
      adrian:['Right on cue. Nicely played.','You put it in the diary and showed up.'],
      simone:['You made the time and came through.','Steady now, you kept your word.'],
      mason:['Training logged on the planned day.','Date matched. Session entry recorded.'],
      rosa:['You kept that promise to yourself.','You made room for yourself.'],
      priya:['What helped you make time for this one?','Which part of that plan worked best?'],
      carlos:['You showed up! Let’s remember what worked.','That spot on the calendar paid off!'],
      jasmine:['Look who came through!','You put a date on it and showed up!'],
      kenji:['Intention became action.','You followed the plan, one step at a time.'],
      leah:['You found time for yourself.','I’m glad that day worked for you.']
    };
    const index=Array.from(history).filter(d=>d<=goal).length%2;
    return {text:goal+' · Workout entry found. '+(replies[coach]?.[index]||''),logged:true};
  }
  // Anchor the two periods to the chosen day. Later entries cannot retroactively
  // earn a win. Multiple exercises or meals on one date count once.
  function hasTrainingSet(row){return Number(row.r?.sets)>0||row.a.some(set=>Number(set.reps)>0);}
  function goalWin(topic,goal,date,logged,need){
    if(!goal||goal>date||!logged(goal)||!(need>=1&&need<=7))return '';
    const count=start=>Array.from({length:7},(_,i)=>addDays518(goal,-start-i)).filter(logged).length;
    if(topic==='win-food'&&count(0)===7)return 'Meal entries on all 7 days through '+goal+'.';
    if(topic==='win-streak'){
      const recent=count(0),prior=count(7);
      if(recent>=need&&prior>=need)return 'Training days in consecutive 7-day periods through '+goal+' · '+prior+' then '+recent+'.';
    }
    return '';
  }
  // Only direct answers count. Carrying a goal into a new week isn't an answer.
  function reportMeal(reports,date,value){
    if(!value)return {};
    const cutoff=addDays518(date,-27);
    return {...Object.fromEntries(Object.entries(reports||{}).filter(([d])=>d>=cutoff&&d<date)),[date]:value};
  }
  function repeatedMeal(reports,date,value){
    const cutoff=addDays518(date,-27);
    return Object.keys(reports||{}).filter(d=>d>=cutoff&&d<=date&&reports[d]===value).length>=2;
  }
  // Columns follow the four meal check-in topics. Keep these lines usable as recording scripts.
  const repeatTips={
    marcus:[
      'Day’s packed again? Catch the plate before you pick up the fork.',
      'That dish keeps riding the bench. What would you actually cook tonight?',
      'Let’s talk dollars. Which item’s doing the most damage to the bill?',
      'Real talk, what’s the one meal you never forget to eat? Start the log there.'],
    rosa:[
      'Let’s steal ten seconds while the coffee brews. Snap breakfast then.',
      'What’s a dinner you’d happily go back for seconds of? Put that in the rotation.',
      'Check the freezer with me. What can come off the shopping list?',
      'Try keeping the food log open while you plate up. One less thing to remember.'],
    mason:[
      'Busy stretch again. Pick one meal break and take the photo then.',
      'Which dish takes the most work for the least payoff? Swap that one first.',
      'Check the unit price on the two biggest items. Start there.',
      'Tie the entry to clearing your plate. Same cue every time.'],
    adrian:[
      'Flat out again? Grab a quick snap while you’re sitting down.',
      'Which dish would you happily give another run? Bring that one back.',
      'Let’s give the big-ticket stuff a look. Anything on special you’d actually use?',
      'Give this a crack. Log lunch as soon as you put the lid back on.'],
    simone:[
      'Another full day? Catch a quick photo before you get moving again.',
      'Tell me which meal you look forward to. Let’s build some variety around that one.',
      'Before you head to market, what’s already in the cupboard that could stretch into dinner?',
      'Easy now. When you put down the fork, pick up the phone and log that meal.'],
    priya:[
      'Which meal has the least time pressure? Try one photo there today.',
      'Is it the flavour or the prep time? Change one and see what improves.',
      'Compare the cost per serving. Which swap would make the biggest difference this week?',
      'Try a small experiment. Log one meal at the same point in your routine tomorrow.'],
    carlos:[
      'Got a minute between jobs? Snap lunch and check the portions later.',
      'What’s the weeknight favourite at your place? Let’s get it back on the menu.',
      'Let’s make that grocery money stretch. Can two dinners share one main ingredient?',
      'Try this one with me. Put the leftovers away, then log what you ate.'],
    jasmine:[
      'Calendar’s full again? Give breakfast a quick close-up before the day takes off.',
      'Which dinner deserves an encore? Let’s give it another night this week.',
      'Time for a pantry check. What can we cross off that list right now?',
      'Let’s give lunch a little reminder on your phone. What time would actually work?'],
    kenji:[
      'Choose one quiet moment before the first bite. Take the photo there.',
      'Which meal felt simple to prepare and satisfying to eat? Return to that one.',
      'Begin with what you have. Which ingredient can you leave off the list?',
      'Use the empty plate as a reminder. Pause and record the meal.'],
    leah:[
      'Could a quick photo at your least rushed meal make today a little easier?',
      'What’s one familiar dish you’d feel good about making again?',
      'Would it help to plan one dinner around something you already have?',
      'Would a gentle reminder after breakfast fit your morning?']
  };
  function repeatTip(coach,topic){
    return repeatTips[coach]?.[['busy','menu','cost','forgot'].indexOf(topic)];
  }
  // Compare the best matching sets on the latest training day with the
  // closest earlier day at that load or rep count. Recompute after edits.
  function performance(rows,date){
    const sets=r=>(r.a.length?r.a.map(s=>s.dist?{...s,reps:s.dist}:s):[{load:r.r?.weight,reps:r.r?.reps}]) // a sled goes by metres
      .filter(s=>Number(s.load)>0&&Number.isFinite(+s.load)&&Number.isInteger(+s.reps)&&+s.reps>0);
    const latest=rows.find(r=>r.date<=date&&hasTrainingSet(r))?.date;
    if(!latest)return null;
    let best=null;
    for(const row of rows.filter(r=>r.date===latest)){
      const now=sets(row);
      if(!now.length)continue;
      const prior=rows.filter(r=>r.date<latest&&r.name===row.name).map(r=>({date:r.date,sets:sets(r)}));
      const top=prior.reduce((max,r)=>r.sets.reduce((m,s)=>Math.max(m,+s.load),max),0);
      for(const metric of ['load','reps']){
        const fixed=metric==='load'?'reps':'load';
        for(const match of new Set(now.map(s=>+s[fixed]))){
          const values=list=>list.filter(s=>+s[fixed]===match).map(s=>+s[metric]);
          const prev=prior.find(r=>values(r.sets).length);
          if(!prev)continue;
          const current=Math.max(...values(now)),before=Math.max(...values(prev.sets));
          const high=prior.reduce((m,r)=>Math.max(m,...values(r.sets)),0);
          const record=current>high;
          const absolute=metric==='load'&&current>top&&current===Math.max(...now.map(s=>+s.load));
          const rank=absolute?4:record?3:current>before?2:1;
          if(best&&best.rank>=rank)continue;
          const count=now.some(s=>s.dist)?' m':' reps';
          const unit=metric==='load'?' lb':count;
          const at=metric==='load'?match+count:match+' lb';
          best={rank,metric,record,absolute,date:latest,
            text:row.name+' at '+at+' · '+before+unit+' ('+prev.date+') → '+current+unit+' ('+latest+')'};
        }
      }
    }
    return best;
  }
  function recentChanges(reviewed,history,date){
    return [...new Set(reviewed||[])].filter(d=>d<date&&d>=addDays518(date,-14)&&!history.has(d)).sort();
  }
  const workoutLines={
    marcus:['That’s a new mark in your book. Own it.','Level with me. What keeps bumping training off the calendar?'],
    adrian:['That’s a tidy little breakthrough.','Bit of a squeeze lately? Which day’s got some breathing room?'],
    simone:['Look at you moving past your best. Well done!','How’s the week treating you? Let’s find a day that fits your rhythm.'],
    rosa:['You just raised your own bar!','What would make it easier to keep that time for yourself?'],
    mason:['New benchmark recorded.','Which training slot is most likely to hold?'],
    priya:['That’s your highest recorded result for this comparison.','Is timing or session length the bigger obstacle?'],
    carlos:['Hey, that’s a first for your log!','What’s getting shuffled around lately? Could a different day work?'],
    jasmine:['Can we take a second for that new best?','Calendar doing backflips? Which day can we save for you?'],
    kenji:['Pause here. Notice what changed.','Where is there room for practice this week?'],
    leah:['I hope you give yourself a moment to enjoy that.','Would a different day feel a little more manageable?']
  };
  // Each user and coach gets an independent rotation. Mark clips only when
  // playback starts. Explicit clean mode takes precedence over the checkbox.
  const mildIds={"marcus": ["last5", "finish5", "shop5", "gymJoke5", "foodJoke5", "chat5", "five3"], "adrian": ["last5", "finish5", "shop5", "gymJoke5", "foodJoke5", "chat5", "five3"], "simone": [], "rosa": ["finish5", "gymJoke5", "chat5"], "mason": [], "priya": [], "carlos": ["shop5", "foodJoke5", "chat5"], "jasmine": ["last5", "gymJoke5", "chat5", "five3"], "kenji": [], "leah": []};
  const sizes={am:4,pm:4,warm:5,rest:5,last:5,finish:5,meal:5,shop:5,prep:5,gymJoke:5,foodJoke:5,chat:5,five:3,ten:3};
  function dailyAllowed(coach,id,pref){
    if(!mildIds[coach]?.includes(id))return true;
    return pref.profanity===true&&(!['marcus','rosa'].includes(coach)||Number(pref.language??2)>1);
  }
  function dailyChoice(coach,topic,pref){
    const count=topic==='chat'&&coach==='marcus'?6:sizes[topic];
    const options=(count?Array.from({length:count},(_,i)=>topic+(i+1)):[topic])
      .filter(id=>dailyAllowed(coach,id,pref));
    const key=coach+'-'+topic;
    const id=options[(options.indexOf(pref.dailyPlayed?.[key])+1)%options.length];
    return {id,played(){
      (pref.dailyPlayed??={})[key]=id;save();
    }};
  }
  let dailyManifest,dailyBank;
  async function dailyClip(coach,id){
    const path='voice/daily/';
    dailyManifest??=clipBlob514(path+'index.json').then(b=>b.text()).then(JSON.parse)
      .catch(e=>{dailyManifest=null;throw e;});
    const range=(await dailyManifest)[coach]?.[id];
    if(!range)return null;
    if(dailyBank?.coach!==coach){
      const bank={coach,data:clipBlob514(path+coach+'.bin')};
      dailyBank=bank;
      bank.data.catch(()=>{if(dailyBank===bank)dailyBank=null;});
    }
    const data=await dailyBank.data;
    const [offset,size]=range;
    if(offset+size>data.size)return null;
    return data.slice(offset,offset+size,'audio/mpeg');
  }
  function dailyTopics(rows,meals,date){
    const training=new Set(rows.filter(r=>r.date<=date&&hasTrainingSet(r)).map(r=>r.date));
    const food=Object.keys(meals||{}).filter(d=>d<=date&&meals[d]?.some(m=>m&&!m.drink5326));
    const last=[...training].sort().at(-1);
    const gap=last&&[30,14,7,3].find(n=>last<=addDays518(date,-n));
    const topics=[];
    if(gap)topics.push(['gap'+gap,'Last training log · '+last]);
    if(training.has(addDays518(date,-1)))topics.push(['yesterday','Yesterday’s workout']);
    const t=training.has(date),f=food.includes(date);
    if(t)topics.push(['train','Training logged today']);
    if(f)topics.push(['food','Meal logged today']);
    if(t&&f)topics.push(['both','Both logs updated']);
    if(training.size>=5)topics.push(['five','Milestone · 5 training days']);
    if(food.length>=10)topics.push(['ten','Milestone · 10 days logging meals']);
    return topics;
  }
  const moods={exhausted:'Exhausted',stressed:'Stressed',low:'Unmotivated',ready:'Ready to go'};
  function moodTopic(memory,date){
    if(!memory||!Object.hasOwn(moods,memory.value)||memory.date>date||memory.date<addDays518(date,-7))return null;
    const value=memory.value;
    return memory.date===date?value:'after'+value[0].toUpperCase()+value.slice(1);
  }

  function conversation(area,week) {
    const pref=coachPrefs(),profile=activeProfileId,coach=coachKey(),date=today();
    const section=document.createElement('section');
    section.id='coach-followup';
    section.style.cssText='display:grid;gap:10px;margin:0 0 18px';

    const el=(parent,tag,text)=>{
      const node=document.createElement(tag);
      node.textContent=text;parent.append(node);return node;
    };
    const valid=()=>section.isConnected && tab==='Coach' && profile===activeProfileId &&
      coachKey()===coach && !secretaryTour && !document.hidden && today()===date;
    const action=(parent,label,fn)=>{
      const btn=el(parent,'button',label);btn.type='button';btn.className='alt';
      btn.onclick=()=>{if(valid())fn();};return btn;
    };
    const check=S.checkin518?.[date], pain=check?.ache==='Pain'||S.recovery?.[date]?.pain;
    let playing=null;
    function stop(){
      if(!playing)return;
      if(playing.turn===voiceTurn513)stopVoice513();
      playing.btn.textContent=playing.label;playing=null;
    }
    function listen(parent,topic,recurring=false,label='Hear coach'){
      if(!pref.voice||pain)return;
      const btn=action(parent,label,async()=>{
        if(playing?.btn===btn){stop();return;}
        stop();
        if(pending||!player513.paused||!coachPrefs().voice||window.speechSynthesis?.speaking)return;
        const key=coach+'-'+topic;
        const choices=replyOptions(topic).filter(x=>x!=='new'||recurring);
        const previous=pref.replyHistory?.[key];
        const last=typeof previous==='number'?'old'+previous:previous;
        const next=choices.length?choices[(choices.indexOf(last)+1)%choices.length]:nextReply(pref,key);
        const daily=topic.startsWith('daily:')?dailyChoice(coach,topic.slice(6),pref):null;
        const request={turn:voiceTurn513,btn,label};
        playing=request;btn.textContent='Stop';
        try{
          const audio=daily?await dailyClip(coach,daily.id):/^(focus|win)-/.test(topic)
            ? await window.coachMoments?.clip(coach,topic+'-'+next)
            : next.startsWith('new')?await newReply(coach,topic+next.slice(3))
            : await responseClip(coach,topic+next.slice(3));
          if(!audio)throw Error('Missing reply');
          if((daily&&!dailyAllowed(coach,daily.id,coachPrefs()))||playing!==request||!valid()||voiceTurn513!==request.turn||!player513.paused||
             !coachPrefs().voice||S.recovery?.[date]?.pain||S.checkin518?.[date]?.ache==='Pain')return;
          const remember=()=>{
            if(valid()&&playing===request&&voiceTurn513===request.turn){
              if(daily)daily.played();else {(coachPrefs().replyHistory??={})[key]=next;save();}
            }
          };
          player513.addEventListener('playing',remember,{once:true});
          try{await playClip513(audio,request.turn);}
          finally{player513.removeEventListener('playing',remember);}
        }catch{if(valid())el(parent,'small','Audio unavailable. You can still use the options below.');}
        finally{if(playing===request){playing=null;btn.textContent=label;}}
      });
    }
    function go(page,part){
      stop();tab=page;
      if(page==='Planner'&&part==='Meals'){
        plannerArea='Meals';plannerTab='Settings517';plannerSettingsOpen=true;render();
      }else if(page==='Planner')openPlannerSection517(part);
      else {if(page==='Food')foodPage='Today';render();window.scrollTo(0,0);}
      if(part==='Meals'){
        const target=document.querySelector('#app .meal-pref');
        if(target){const details=target.closest('details');if(details)details.open=true;target.scrollIntoView({block:'center'});}
      }
    }
    el(section,'h3','Follow-ups from '+first522());
    if(pain){
      el(section,'p','You reported pain today. Workout prompts are paused here.');
      action(section,'Review check-in',()=>go('Home'));
      area.prepend(section);return;
    }
    function dailyCard(){
      const panel=el(section,'details','');
      panel.id='coach-daily-checkin';
      el(panel,'summary','Voice check-ins with '+first522());
      const body=el(panel,'div','');body.style.cssText='display:grid;gap:8px;padding-top:10px';
      const hear=(topic,label)=>listen(body,'daily:'+topic,false,label);
      const draw=()=>{
        body.replaceChildren();
        const hour=typeof now58==='function'?Math.floor(now58()/60):new Date().getHours();
        if(!pref.voice)el(body,'small','Enable coach voice to hear these check-ins.');
        if(hour<12)hear('am','Morning check-in');
        if(hour>=17)hear('pm','Evening check-in');
        const memory=pref.moodByCoach?.[coach];
        const topic=moodTopic(memory,date);
        if(topic){
          const label=moods[memory.value];
          el(body,'small',memory.date===date?'Today · '+label:'Last check-in · '+label+' · '+memory.date);
          if(memory.date!==date){
            el(body,'p','How are you feeling since then?');
            hear(topic,'Hear follow-up');
          }else{
            el(body,'p',({exhausted:'Would you like time to rest?',stressed:'What could you take off your plate?',low:'What feels manageable today?',ready:'What would you like to tackle first?'})[topic]);
            hear(topic,'Hear response');
          }
        }
        // 6.9.3 one check-in: the mood is answered in the daily check-in sheet
        action(body,memory&&memory.date===date?'Update today\u2019s check-in':'Check in',()=>window.checkin693&&checkin693.open());
        function update(value){
          stop();
          const old=pref.moodByCoach;
          pref.moodByCoach={...old};
          if(value)pref.moodByCoach[coach]={value,date};
          else delete pref.moodByCoach[coach];
          if(!save()){pref.moodByCoach=old;el(body,'small','Couldn’t save your check-in.');return;}
          draw();
        }
        if(memory)action(body,'Forget this mood',()=>update(null));
        if(!pref.voice)return;
        for(const [id,label] of dailyTopics(workoutHistory(S),S.meals,date))hear(id,label);
        const options=el(body,'select','');
        options.setAttribute?.('aria-label','Coach conversation topic');
        const topics={meal:'Meal ideas',shop:'Grocery shopping',prep:'Kitchen prep',gymJoke:'Gym humour',foodJoke:'Kitchen humour',chat:'Coach banter'};
        for(const [id,label] of Object.entries(topics))options.add(new Option(label,id));
        options.value='meal';
        const slot=el(body,'div','');
        function choose(){
          slot.replaceChildren();
          listen(slot,'daily:'+options.value,false,'Hear '+first522());
        }
        choose();
        options.onchange=()=>{if(valid()){stop();choose();}};
      };
      draw();
      if(pref.moodByCoach?.[coach]?.date!==date&&moodTopic(pref.moodByCoach?.[coach],date))panel.open=true;
    }
    if(Object.hasOwn(mildIds,coach))dailyCard();

    if(check && ((check.energy!=null && Number(check.energy)<=2) || (check.sleep!=null&&check.sleep<6))){
      const low=check.energy!=null&&Number(check.energy)<=2;
      el(section,'p',low?'You reported low energy today. Want to review your schedule?':'You logged under six hours of sleep. How are you feeling now?');
      if(low)listen(section,'tired');
      action(section,'Review workouts',()=>go('Planner','Workouts'));
    }
    const types={
      'Too busy':['busy','Take a photo of your next meal, then review the portions.','Open Food','Food'],
      'Meal choices':['menu','Choose the dishes you like and review this week’s plan.','Edit meal preferences','Planner','Meals'],
      'Grocery cost':['cost','Check the estimated total and look for an expensive item to swap.','Review groceries','Planner','Groceries'],
      'Forgot to log':['forgot','Add the meal you remember. Check the date first.','Open food log','Food']
    };
    const remembered=Object.keys(pref.mealFeedback||{}).sort().reverse().find(d=>
      d<=week.end && d>=addDays518(week.end,-28) && Object.hasOwn(types,pref.mealFeedback[d]));
    const label=el(section,'label','Need help with meals?');
    const select=el(label,'select','');
    for(const item of ['Choose a reason',...Object.keys(types)])select.add(new Option(item,item));
    const advice=el(section,'div','');advice.style.cssText='display:grid;gap:8px';
    function change(value,confirm=false){
      stop();
      const previous=pref.mealFeedback,goal=pref.mealGoal;
      const reports=pref.mealReports;
      pref.mealReports=reportMeal(reports,date,value);
      if(!confirm)delete pref.mealGoal;
      pref.mealFeedback=value?{...previous,[week.end]:value}:{};
      if(!save()){pref.mealReports=reports;pref.mealGoal=goal;pref.mealFeedback=previous;select.value=previous?.[week.end]||previous?.[remembered]||'Choose a reason';return;}
      drawAdvice(value?week.end:null);
    }
    function drawAdvice(day){
      advice.replaceChildren();
      const value=day&&pref.mealFeedback[day];
      select.value=value||'Choose a reason';
      if(!value)return;
      const [topic,tip,link,page,part]=types[value];
      el(advice,'small','From your check-in · week ending '+day);
      const tracking=topic==='busy'||topic==='forgot';
      const follow=tracking&&mealFollowup(pref.mealGoal,date,S.meals,coach);
      function setGoal(goal){
        stop();
        const old=pref.mealGoal,previous=pref.mealFeedback;
        if(goal)pref.mealFeedback={...previous,[week.end]:value};
        pref.mealGoal=goal;
        if(!save()){
          pref.mealGoal=old;pref.mealFeedback=previous;
          el(advice,'small','Couldn’t save that change. Please try again.');
          return;
        }
        drawAdvice(goal?week.end:day);
      }
      const again=repeatedMeal(pref.mealReports,date,value)&&repeatTip(coach,topic);
      el(advice,'p',follow?follow.text:again||tip);
      if(!follow&&pref.mealReports?.[date]!==value){
        action(advice,'Still an issue today',()=>change(value,true));
      }
      if(!follow)listen(advice,topic,!!again);
      else if(follow.prompt)listen(advice,'focus-meals');
      else if(follow.done){
        const win=goalWin('win-food',pref.mealGoal,date,d=>!!S.meals?.[d]?.length,7);
        if(win){el(advice,'small',win);listen(advice,'win-food');}
        else listen(advice,'meal');
      }
      action(advice,link,()=>go(page,part));
      if(tracking&&(!follow||pref.mealGoal<date||follow.done)){
        action(advice,'Log one meal tomorrow',()=>setGoal(addDays518(date,1)));
      }
      if(follow)action(advice,follow.done?'Close goal':'Clear goal',()=>setGoal(null));
      action(advice,'Forget meal feedback',()=>change(null));
    }
    select.onchange=()=>{if(valid())change(select.selectedIndex?select.value:null);};
    drawAdvice(remembered);
    const rows=workoutHistory(S),history=new Set(rows.map(row=>row.date));
    const card=el(section,'details','');
    const goal=pref.workoutGoal;
    const reply=workoutReply(goal,date,history,coach);
    el(card,'summary',reply?reply.text:'Plan my next workout');
    const progress=performance(rows,date);
    const changes=recentChanges(pref.reviewedDays,history,date);
    const recurring=changes.length>=2&&changes.some(d=>!pref.dismissedChanges?.includes(d));
    card.open=!!reply||recurring||!!progress?.record;
    if(progress){
      el(card,'p',progress.text);
      if(progress.record){
        el(card,'small',progress.absolute?'Heaviest logged lift':progress.metric==='reps'?'Most reps at this weight':'Heaviest weight at this rep count');
        el(card,'strong',workoutLines[coach]?.[0]||'New logged best for this comparison.');
      }
      const monday=addDays518(date,-((new Date(date+'T12:00:00').getDay()+6)%7));
      if(progress.absolute&&progress.date>=monday)listen(card,'win-best');
      else if(progress.rank>=2)listen(card,progress.metric);
    }
    if(recurring){
      el(card,'small',changes.length+' workout dates marked “Plans changed” in the past 14 days.');
      el(card,'p',workoutLines[coach]?.[1]||'Would another day work better?');
      listen(card,'change');
      action(card,'Review schedule',()=>go('Planner','Workouts'));
      action(card,'Dismiss for now',()=>{
        stop();
        const old=pref.dismissedChanges;
        pref.dismissedChanges=changes;
        if(save())render();
        else {pref.dismissedChanges=old;el(card,'small','Couldn’t save. Try again.');}
      });
    }
    const memory=workoutMemory(rows,date);
    if(memory)el(card,'p','Last recorded sets · '+memory);
    function commitDate(value){
      stop();
      const old=pref.workoutGoal;
      pref.workoutGoal=value;
      if(!save()){
        pref.workoutGoal=old;
        el(card,'small','Couldn’t save that change. Try again.');
        return;
      }
      render();
    }
    if(reply?.past){
      listen(card,'missed');
      action(card,'Log that workout',()=>{stop();$('date').value=goal;tab='Workout';entryStart('past');});
    }
    if(reply?.logged){
      const daysWithSets=new Set(rows.filter(row=>hasTrainingSet(row)).map(row=>row.date));
      const win=goalWin('win-streak',goal,date,d=>daysWithSets.has(d),week.total);
      if(win){el(card,'small',win);listen(card,'win-streak');}
      else if(rows.some(row=>row.date===goal&&hasTrainingSet(row)))listen(card,'trained');
    }
    if(!reply)listen(card,'focus-session');
    const dayLabel=el(card,'label','Choose a day for your next workout');
    const days=el(dayLabel,'select','');
    for(let i=1;i<=7;i++){
      const day=addDays518(date,i);
      days.add(new Option(new Date(day+'T12:00:00').toLocaleDateString(undefined,
        {weekday:'long',month:'short',day:'numeric'}),day));
    }
    if(goal>date&&reply)days.value=goal;
    action(card,reply?'Update workout date':'Remember this date',()=>commitDate(days.value));
    if(reply)action(card,'Clear workout date',()=>commitDate(null));
    // A scheduled date without an entry is a question, never a skipped session.
    const missing=Array.from({length:14},(_,i)=>addDays518(date,-1-i)).find(day=>{
      const kind=schedule()[(new Date(day+'T12:00:00').getDay()+6)%7];
      return day<date && day>=S.setup596?.approved && kind && !['rest','mobility'].includes(kind) &&
        !history.has(day)&&!pref.reviewedDays?.includes(day);
    });
    if(missing&&!reply?.past){
      const box=el(section,'div','');box.style.cssText='display:grid;gap:8px';
      el(box,'p','Your current schedule includes '+missing+', but there’s no workout entry. Did plans change?');
      listen(box,'missed');
      action(box,'Log that workout',()=>{stop();$('date').value=missing;tab='Workout';entryStart('past');});
      action(box,'Plans changed',()=>{
        stop();const old=pref.reviewedDays;pref.reviewedDays=[...(old||[]).slice(-27),missing];
        if(save()){
          if(recentChanges(pref.reviewedDays,history,date).length>=2)render();
          else box.textContent='Got it. No workout was added.';
        }else {pref.reviewedDays=old;el(box,'small','Couldn’t save. Try again.');}
      });
    }
    area.prepend(section);
  }
  function pilotControls(area) {
    const pref=coachPrefs(), week=summary();
    const block=document.createElement('div');
    block.innerHTML='<h3>Sunday recap · '+esc(week.end)+'</h3><p>'+(week.total?week.completed+' of '+week.total+' strength days complete against your current schedule':'No strength days were planned that week')+
      ' · '+week.food+' days with food logged</p>'+
      '<label>Workout voice frequency<select><option value="essential">Essential</option><option value="regular">Regular</option><option value="full">Full</option></select></label>';
    const select=block.querySelector('select');
    select.value=pref.frequency||'regular';
    select.onchange=()=>{const old=pref.frequency;pref.frequency=select.value;if(!save()){pref.frequency=old;select.value=old||'regular';}};
    const status=document.createElement('small');
    status.setAttribute('role','status');
    const button=document.createElement('button');
    button.textContent=pref.voice?'Play Sunday recap':'Enable coach voice to hear recap';
    button.disabled=!pref.voice;
    button.onclick=async()=>{
      if(button.dataset.playing){stopVoice513();button.dataset.playing='';button.textContent='Play Sunday recap';return;}
      if(pending||!player513.paused||secretaryTour||!coachPrefs().voice)return;
      const profile=activeProfileId,coach=coachKey(),turn=voiceTurn513;
      button.dataset.playing='1';button.textContent='Stop recap';
      try{
        const keys=window.coachMoments?await coachMoments.recapKeys(week,coach).catch(()=>week.cues):week.cues;
        for(const key of keys){
          const isM=String(key).startsWith('m:');
          // Share rotation with the next-day check-in, including across reloads.
          const shared=/^m:(focus-meals|focus-session|win-food|win-streak|win-best)-[12]$/.exec(key)?.[1];
          const historyKey=coach+'-'+shared;
          const variant=shared?nextReply(pref,historyKey):null;
          const id=shared?shared+'-'+variant:key.slice(2);
          const audio=await (isM?coachMoments.clip(coach,id):pilotClip(coach,key));
          if(turn!==voiceTurn513||!button.isConnected||profile!==activeProfileId||coach!==coachKey()||
              !coachPrefs().voice||secretaryTour||document.hidden||!player513.paused)return;
          if(!audio){if(isM)continue;throw Error();}
          const rememberShared=()=>{
            if(profile===activeProfileId&&coach===coachKey()&&turn===voiceTurn513){
              (coachPrefs().replyHistory??={})[historyKey]=variant;
              save();
            }
          };
          if(shared)player513.addEventListener('playing',rememberShared,{once:true});
          try{await playClip513(audio,turn);}
          finally{if(shared)player513.removeEventListener('playing',rememberShared);}
        }
      }catch{status.textContent='Audio unavailable. Your recap is shown above.';}
      finally{if(turn===voiceTurn513){button.dataset.playing='';button.textContent='Play Sunday recap';}}
    };
    block.append(button,status);
    conversation(area,week);
    area.append(block);
  }

  function speak(cue, manual = false) {
    const coach = coachKey();
    const frequency=coachPrefs().frequency||'regular';
    if(!manual && frequency==='essential' && ['rest','last-set','exercise-swap','warmup','humour'].includes(cue))return false;
    if(!manual && (S.recovery?.[today()]?.pain||document.querySelector('.orientation-shell')||S.checkin518?.[today()]?.ache==='Pain'))return false;
    if (!coach || (!manual && !coachPrefs().voice) || document.hidden ||
        secretaryTour || pending || !player513.paused || window.speechSynthesis?.speaking) return false;
    if (!manual && Date.now() - lastSpeech < 5500) return false;
    const eventKey=JSON.stringify([activeProfileId,coach,cue]);
    if(!manual && Date.now()-(lastAutomatic.get(eventKey)||0)<120000 &&
       ['rest','humour','effort-high','personal-best','last-set','exercise-swap'].includes(cue))return false;
    pending = true;
    const profile = activeProfileId;
    const turn = voiceTurn513;
    const clip = varied.has(cue) ? cue + '-' + intensityBand() : cue;
    const replacement=['personal-best','effort-high','last-set','return-after-break','ten','humour'].includes(cue);
    const fallback=cue==='ten'?'milestone':cue==='humour'?'rest':clip;
    const jokeKey=coach+'-humour';
    const joke=((coachPrefs().replyHistory?.[jokeKey]||0)%3)+1;
    const group=({warmup:'warm',rest:'rest','last-set':'last','full-finish':'finish',humour:'gymJoke'})[cue];
    const pref=coachPrefs();
    const turnKey=coach+'-'+cue;
    const fresh=group&&Object.hasOwn(mildIds,coach)&&!pref.alternateBank?.[turnKey]?dailyChoice(coach,group,pref):null;
    const choice=fresh?{key:'d:'+fresh.id,played:fresh.played}:cue==='humour'?{
      key:joke===3?'p:humour':'r:humour'+joke,
      played(){
        if(activeProfileId===profile&&coach===coachKey()){
          (coachPrefs().replyHistory??={})[jokeKey]=joke;save();
        }
      }
    }:window.coachMoments?.chooseLive(coach,cue);
    const original=()=>replacement ? pilotClip(coach,cue).catch(()=>null).then(x=>x||getClip(coach,fallback)) : getClip(coach,clip);
    const source=choice?.key.slice(2);
    const request=!choice?original():fresh?dailyClip(coach,source):choice.key.startsWith('r:')?newReply(coach,source):choice.key.startsWith('m:')?coachMoments.clip(coach,source):
      choice.key.startsWith('p:')?pilotClip(coach,source):getClip(coach,source==='band'?clip:source);
    let used=choice;
    request.catch(()=>null).then(mp3=>{
      if(mp3||!choice)return mp3;
      used=null;
      return original();
    }).then((mp3) => {
      if (!mp3 || (fresh&&used&&!dailyAllowed(coach,fresh.id,coachPrefs())) ||
          (!manual&&(S.recovery?.[today()]?.pain||S.checkin518?.[today()]?.ache==='Pain')) ||
          profile !== activeProfileId || coach !== coachKey() ||
          voiceTurn513 !== turn || !player513.paused || document.hidden || secretaryTour ||
          (!manual && !coachPrefs().voice)) return;
      lastSpeech = Date.now();
      if(!manual)lastAutomatic.set(eventKey,lastSpeech);
      const started=()=>{
        if(profile!==activeProfileId||turn!==voiceTurn513||coach!==coachKey())return;
        if(group)(pref.alternateBank??={})[turnKey]=!!(fresh&&used);
        used?.played();
        if(group&&!fresh)save();
      };
      player513.addEventListener('playing',started,{once:true});
      playClip513(mp3, turn).catch(()=>{}).finally(()=>player513.removeEventListener('playing',started));
    }).catch(() => {}).finally(() => { pending = false; });
    return true;
  }

  function newSession() {
    const prior = workoutHistory(S).find((row) => row.date < today());
    const away = prior && Date.parse(today()) - Date.parse(prior.date) >= 7 * 86400000;
    const short = busy522.on();
    session = {profile: activeProfileId, date: today(), short, rests: 0};
    return short ? 'short-start' : away ? 'return-after-break' :
      'workout-start-' + (alternate++ % 2 ? 'b' : 'a');
  }

  function activeSession() {
    return session?.profile === activeProfileId && session.date === today() ? session : null;
  }

  // Preserve the safety intro and existing reminder calls. Replace only the live session cues.
  coachSay514 = function (kind, options) {
    if (['meal-check-in','workout-check-in','morning-greeting'].includes(kind) &&
        (tab==='Coach'||secretaryTour||!player513.paused||document.querySelector('.orientation-shell')))return;
    if (kind === 'opener' && entryMode === 'live') {
      speak(newSession());
      return;
    }
    if (['rest', 'mid', 'finish'].includes(kind)) return;
    return originalSay.apply(this, arguments);
  };

  const saveSet = entrySave;
  entrySave = function () {
    if (entryMode !== 'live' || !entryExercise) return saveSet.apply(this, arguments);
    const key = today() + '|' + entryExercise;
    const exercise = entryExercise;
    const before = loggedSetCount(S, key);
    const result = saveSet.apply(this, arguments);
    if (loggedSetCount(S, key) <= before) return result;

    const set = S.setDetails?.[key]?.at(-1);
    const plan = livePlan();
    const remaining = plan.reduce((count, [name, sets]) =>
      count + Math.max(0, Number(sets) - loggedSetCount(S, today() + '|' + name)), 0);
    let cue;
    if (set) {
      const comparable = workoutHistory(S)
        .filter((row) => row.name === exercise && row.date <= today())
        .flatMap((row) => row.date === today() ? row.a.slice(0, -1) : set.height > 0 || set.assist != null ? row.a : strengthSets(row)) // a box jump's best is its height, an assisted set's is less help
        .filter((past) => past.reps === set.reps && (past.dist || 0) === (set.dist || 0) && Number.isFinite(past.load) && !(set.height > 0 && !(past.height > 0)) && !(set.assist != null && past.assist == null));
      if (comparable.length && comparable.every((past) => set.assist != null ? set.assist < past.assist : (set.height || set.load) > (past.height || past.load))) cue = 'personal-best';
      else if (set.effort >= 9 && set.effort > (set.aim || 0)) cue = 'effort-high';
    }
    if (!cue && remaining === 1) cue = 'last-set';
    const current = activeSession();
    if (!cue && current && current.rests++ % 3 === 0 && remaining > 1) cue = 'rest';
    if(cue==='rest' && coachPrefs().frequency==='full' && current.rests===4)cue='humour';
    if (cue) speak(cue);
    return result;
  };

  const saveTimedRound = logTimedRound;
  logTimedRound = function (delta) {
    const key = entryMode === 'live' && entryExercise ? today() + '|' + entryExercise : null;
    const before = key ? loggedSetCount(S, key) : 0;
    const result = saveTimedRound.apply(this, arguments);
    if (key && delta > 0 && loggedSetCount(S, key) > before) {
      const remaining = livePlan().reduce((count, [name, sets]) =>
        count + Math.max(0, Number(sets) - loggedSetCount(S, today() + '|' + name)), 0);
      if (remaining === 1) speak('last-set');
    }
    return result;
  };

  const swap = swapLiveExercise;
  swapLiveExercise = function () {
    const old = entryExercise;
    const result = swap.apply(this, arguments);
    if (old && entryExercise !== old && entryMode === 'live') speak('exercise-swap');
    return result;
  };

  const finish = finishLiveWorkout;
  finishLiveWorkout = function () {
    const plan = entryMode === 'live' ? livePlan() : [];
    const complete = plan.length && plan.every(([name, sets]) =>
      Number(sets) > 0 && loggedSetCount(S, today() + '|' + name) >= Number(sets));
    const short = activeSession()?.short ?? busy522.on();
    const result = finish.apply(this, arguments);
    session = null;
    if (complete && tab === 'WorkoutRecap') {
      const days = new Set(workoutHistory(S).filter((row) =>
        strengthSets(row).length || Number(row.r.sets) > 0).map((row) => row.date));
      const milestones = S.coachAudioMilestones || [];
      const count = days.size;
      const owner=activeProfileId, trainer=coachKey();
      const oldWay = () => {
        if(owner!==activeProfileId || trainer!==coachKey() || tab!=='WorkoutRecap')return;
        if (days.has(today()) && [10, 25, 50, 100].includes(count) &&
            !milestones.includes(count) && speak(count===10?'ten':'milestone')) {
          S.coachAudioMilestones = [...milestones, count];
          save();
        } else {
          speak(short ? 'short-finish' : 'full-finish');
        }
      };
      // New coach moments (25/50/100/250 workouts, streaks, first month) take over when their clip exists.
      const moment = days.has(today()) && window.coachMoments ? coachMoments.pick(count, days) : null;
      if (moment) coachMoments.playMilestone(moment).then((ok) => { if (!ok) oldWay(); });
      else oldWay();
    }
    return result;
  };

  const checkIn = saveCheck518;
  saveCheck518 = function () {
    const result = checkIn.apply(this, arguments);
    const check = S.checkin518?.[today()];
    if (!check || check.ache === 'Pain') return result;
    const demanding = S.activity5324 && assessActivity5324(S.activity5324, today()).reduce;
    if (check.energy <= 2 || check.sleep < 6) speak('checkin-low-energy');
    else if (demanding) speak('workday-checkin');
    else if (check.energy >= 4 && check.sleep >= 7) speak('checkin-ready');
    return result;
  };

  if (window.c537 && typeof c537.stretch === 'function') {
    const stretch = c537.stretch;
    c537.stretch = function (id) {
      const result = stretch.apply(this, arguments);
      if (/^(wu_|warm_)/.test(id)) speak('warmup');
      return result;
    };
  }

  function listenButton(id, label, cue) {
    const button = document.createElement('button');
    button.id = id;
    button.type = 'button';
    button.className = 'alt';
    button.textContent = label;
    button.addEventListener('click', () => speak(cue, true));
    return button;
  }

  // The Workout overview is separate from the safety dialog and live session.
  let overviewOpen=false, cancelOverview=null;
  window.stopWorkoutOverview=()=>cancelOverview?.();
  function workoutOverview(app){
    const coach=coachKey(),profile=activeProfileId;
    if(!Object.hasOwn(mildIds,coach))return;
    const row=document.createElement('div'),button=document.createElement('button'),status=document.createElement('small');
    row.id='workout-voice';
    row.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0';
    button.type='button';button.className='alt';button.style.width='auto';
    status.setAttribute('role','status');
    row.append(button,status);app.prepend(row);
    const label='Hear '+first522();
    const valid=()=>row.isConnected&&profile===activeProfileId&&coach===coachKey()&&tab==='Workout'&&
      !entryMode&&!document.hidden&&!secretaryTour&&!document.querySelector('#sheet517:not([hidden]) .sf534');
    let url='',token=0,busy=false;
    function reset(note=''){
      ++token;busy=false;
      player513.removeEventListener('ended',ended);
      player513.removeEventListener('error',failed);
      if(url&&player513.src===url){stopVoice513();player513.removeAttribute('src');}
      button.textContent=coachPrefs().voice?label:'Enable coach voice';
      status.textContent=note;
    }
    function ended(){reset();}
    function failed(){reset('Audio unavailable. Tap to retry.');}
    function stop(){
      reset();
      if(url)URL.revokeObjectURL(url);
      url='';
    }
    cancelOverview=stop;
    async function play(){
      if(!valid())return;
      if(busy){reset('Stopped');return;}
      const pref=coachPrefs();
      if(!pref.voice){
        const before=pref.voice;pref.voice=true;
        if(!save()){pref.voice=before;reset('Unable to save voice setting.');return;}
      }
      if(!player513.paused||pending||window.speechSynthesis?.speaking){reset('Another cue is playing. Tap again shortly.');return;}
      const request=++token,turn=voiceTurn513;
      busy=true;button.textContent='Stop';status.textContent='Loading…';
      try{
        if(!url){
          const clip=await getClip(coach,'why-workout');
          if(request!==token)return;
          if(!clip)throw Error('Missing workout introduction');
          url=URL.createObjectURL(clip);
        }
        if(!valid()||!coachPrefs().voice||turn!==voiceTurn513||!player513.paused){reset();return;}
        stopVoice513();
        player513.addEventListener('ended',ended);
        player513.addEventListener('error',failed);
        player513.src=url;
        await player513.play();
        if(token===request)status.textContent='Playing';
      }catch(err){
        if(token===request)reset(err.name==='NotAllowedError'?'Tap to play the introduction.':'Audio unavailable. Tap to retry.');
      }
    }
    button.onclick=play;
    reset(coachPrefs().voice?'Training approach':'Voice is off');
    if(!overviewOpen&&coachPrefs().voice&&!S.recovery?.[today()]?.pain&&S.checkin518?.[today()]?.ache!=='Pain')play();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelOverview?.();});

  // Coach > Today is an explicit request, even if automatic cues are muted.
  // Keep the generated stats on screen. Never send these to device speech.
  let stopBriefing=null;
  function briefingSource(coach,date){
    const recovery=recoveryAdvice(S.recovery?.[date]);
    if(recovery==='stop'||S.checkin518?.[date]?.ache==='Pain')return null;
    const kind=schedule()[(new Date(date+'T12:00:00').getDay()+6)%7];
    const food=S.meals?.[date]?.some(m=>m&&!m.drink5326);
    const trained=workoutHistory(S).some(r=>r.date===date&&hasTrainingSet(r));
    if(recovery==='recover'||recovery==='light'||S.checkin518?.[date]?.energy<=2)
      return {title:'Recovery check-in',clip:()=>getClip(coach,'checkin-low-energy')};
    if(trained)return {title:'Training check-in',clip:()=>dailyClip(coach,food?'both':'train')};
    if(!kind||kind==='rest'||kind==='mobility')
      return {title:'Nutrition check-in',clip:()=>food?dailyClip(coach,'food'):getClip(coach,'why-meals')};
    return {title:'Training approach',clip:()=>getClip(coach,'why-workout')};
  }

  window.playCoachToday=async function(button,status){
    if(stopBriefing){stopBriefing();return;}
    const coach=coachKey(),profile=activeProfileId,date=today();
    const label=button.querySelector('span');
    const valid=()=>button.isConnected&&tab==='Coach'&&!secretaryTour&&!document.hidden&&
      profile===activeProfileId&&coach===coachKey()&&date===today();
    if(!valid())return;
    const source=briefingSource(coach,date);
    if(!source){status.textContent='Voice paused for pain. Review your check-in.';return;}
    if(!Object.hasOwn(mildIds,coach)){status.textContent='No recording for this coach.';return;}
    const title=first522()+' · '+source.title;
    let url='';
    function finish(message=''){
      if(stopBriefing!==finish)return;
      stopBriefing=null;
      player513.removeEventListener('ended',ended);
      player513.removeEventListener('error',failed);
      document.removeEventListener('visibilitychange',hidden);
      if(url){
        if(player513.src===url){stopVoice513();player513.removeAttribute('src');}
        URL.revokeObjectURL(url);
      }
      label.textContent='Listen';status.textContent=message;
    }
    function ended(){finish();}
    function hidden(){if(document.hidden)finish();}
    function failed(){finish('Audio unavailable. Tap Listen to retry.');}
    stopBriefing=finish;
    label.textContent='Stop';status.textContent='Loading '+first522()+'…';
    document.addEventListener('visibilitychange',hidden);
    window.speechSynthesis?.cancel();
    stopVoice513();
    const turn=voiceTurn513;
    try{
      const audio=await source.clip();
      if(stopBriefing!==finish)return;
      if(!valid()||turn!==voiceTurn513||!player513.paused){finish();return;}
      if(!audio){failed();return;}
      url=URL.createObjectURL(audio);
      player513.addEventListener('ended',ended);
      player513.addEventListener('error',failed);
      player513.src=url;
      await player513.play();
      if(stopBriefing===finish)status.textContent=title;
    }catch(err){finish(err.name==='NotAllowedError'?'Playback blocked. Tap Listen again.':'Audio unavailable. Tap Listen to retry.');}
  };

  const draw = render;
  render = function () {
    stopBriefing?.();
    cancelOverview?.();cancelOverview=null;
    const wasLive = entryMode === 'live';
    const result = draw.apply(this, arguments);
    const app = document.getElementById('app');
    if (!app || secretaryTour || app.querySelector('.orientation-shell')) return result;
    const overview=tab==='Workout'&&!entryMode;
    if(overview)workoutOverview(app);
    overviewOpen=overview;
    if (tab === 'Coach' && !wasLive) {
      const area = document.createElement('section');
      const title = document.createElement('h3');
      title.textContent = 'Hear your coach’s approach';
      area.append(title,
        listenButton('coach-audio-workout', 'Training approach', 'why-workout'),
        listenButton('coach-audio-meals', 'Meal planning approach', 'why-meals'));
      pilotControls(area);
      app.append(area);
    }
    if (wasLive && !activeSession()) {
      // The opener establishes a new session immediately after render. A restored session does not.
      queueMicrotask(() => {
        if (entryMode !== 'live' || activeSession()) return;
        session = {profile: activeProfileId, date: today(), short: busy522.on(), rests: 0};
        if (!speak('resume-' + (alternate++ % 2 ? 'b' : 'a')) && coachPrefs().voice) {
          app.prepend(listenButton('coach-audio-resume', 'Hear your coach', 'resume-a'));
        }
      });
    }
    return result;
  };
})();
