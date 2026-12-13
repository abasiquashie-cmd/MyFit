/* Recorded MyFit coaching cues. Each packed file holds independently decodable MP3 clips. */
(() => {
  'use strict';

  const originalSay = coachSay514;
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
    const planned=dates.filter((d,i)=>!['rest','mobility'].includes(schedule()[i]));
    const completed=planned.filter((d)=>{
      const type=schedule()[dates.indexOf(d)];
      return trainingStatus(S,d,exerciseList(type)).kind==='complete';
    });
    const logged=dates.filter(d=>S.meals?.[d]?.length);
    const cues=['sunday'];
    if(planned.length && completed.length===planned.length)cues.push('sessions');
    if(logged.length>0 && logged.length<=5 && !S.self543?.food)cues.push('meals');
    else cues.push('plan');
    return {end,completed:completed.length,total:planned.length,food:logged.length,cues};
  }
  function pilotControls(area) {
    const pref=coachPrefs(), week=summary();
    const block=document.createElement('div');
    block.innerHTML='<h3>Sunday recap · '+esc(week.end)+'</h3><p>'+week.completed+' of '+week.total+
      ' strength days complete against your current schedule · '+week.food+' days with food logged</p>'+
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
          const audio=await (isM?coachMoments.clip(coach,key.slice(2)):pilotClip(coach,key));
          if(turn!==voiceTurn513||!button.isConnected||profile!==activeProfileId||coach!==coachKey()||
              !coachPrefs().voice||secretaryTour||document.hidden||!player513.paused)return;
          if(!audio){if(isM)continue;throw Error();}
          await playClip513(audio,turn);
        }
      }catch{status.textContent='Audio unavailable. Your recap is shown above.';}
      finally{if(turn===voiceTurn513){button.dataset.playing='';button.textContent='Play Sunday recap';}}
    };
    block.append(button,status);
    if(week.cues.includes('meals')){
      const label=document.createElement('label');
      label.textContent='What got in the way?';
      const answer=document.createElement('select');
      for(const item of ['Choose a reason','Too busy','Meal choices','Grocery cost','Forgot to log'])answer.add(new Option(item,item));
      answer.value=pref.mealFeedback?.[week.end]||'Choose a reason';
      const advice=document.createElement('p');
      const show=()=>{advice.textContent=['','Try Snap meal on a busy day.','In Planner, update your favourite dishes.','Review your grocery estimate before shopping.','Choose a meal reminder under Profile.'][answer.selectedIndex];};
      answer.onchange=()=>{const old=pref.mealFeedback;pref.mealFeedback={...old,[week.end]:answer.value};if(!save()){pref.mealFeedback=old;answer.value=old?.[week.end]||'Choose a reason';}show();};
      show();label.append(answer);block.append(label,advice);
    }
    area.append(block);
  }

  function speak(cue, manual = false) {
    const coach = coachKey();
    const frequency=coachPrefs().frequency||'regular';
    if(!manual && frequency==='essential' && ['rest','last-set','exercise-swap','warmup','humour'].includes(cue))return false;
    if(!manual && (document.querySelector('.orientation-shell')||S.checkin518?.[today()]?.ache==='Pain'))return false;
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
    const choice=window.coachMoments?.chooseLive(coach,cue);
    const original=()=>replacement ? pilotClip(coach,cue).catch(()=>null).then(x=>x||getClip(coach,fallback)) : getClip(coach,clip);
    const source=choice?.key.slice(2);
    const request=!choice?original():choice.key.startsWith('m:')?coachMoments.clip(coach,source):
      choice.key.startsWith('p:')?pilotClip(coach,source):getClip(coach,source==='band'?clip:source);
    let used=choice;
    request.catch(()=>null).then(mp3=>{
      if(mp3||!choice)return mp3;
      used=null;
      return original();
    }).then((mp3) => {
      if (!mp3 || profile !== activeProfileId || coach !== coachKey() ||
          voiceTurn513 !== turn || !player513.paused || document.hidden || secretaryTour ||
          (!manual && !coachPrefs().voice)) return;
      lastSpeech = Date.now();
      if(!manual)lastAutomatic.set(eventKey,lastSpeech);
      playClip513(mp3, turn).then(()=>used?.played()).catch(() => {});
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
        .filter((row) => row.name === exercise)
        .flatMap((row) => row.date === today() ? row.a.slice(0, -1) : strengthSets(row))
        .filter((past) => past.reps === set.reps && Number.isFinite(past.load));
      if (comparable.length && comparable.every((past) => set.load > past.load)) cue = 'personal-best';
      else if (set.effort >= 9) cue = 'effort-high';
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

  const draw = render;
  render = function () {
    const wasLive = entryMode === 'live';
    const result = draw.apply(this, arguments);
    const app = document.getElementById('app');
    if (!app || secretaryTour || app.querySelector('.orientation-shell')) return result;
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
