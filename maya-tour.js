/* Continue setup into Maya's walkthrough of the actual app. */
(function () {
  'use strict';

  const finishSetup = setupFinish596;
  const drawTour = renderSecretaryTour;
  const drawSetup = setupHTML596;
  setupHTML596 = function () {
    return drawSetup.apply(this, arguments).replace('>Save my program</button>', '>Save and start app tour</button>');
  };
  // Dashboard has a false start ending at 0.43s, followed by silence to 0.95s.
  // Cue times are relative to the clean start, including when scrubbing back.
  const introOffset = 0.8;
  // Each marker starts a caption at the quoted words. Routes name actual controls.
  const chapters = [
    ['Home','Dashboard','09-dashboard',[
      [0,'This','Dashboard','#nav button:first-child'],
      [2.24,'Start','Start workout',/start workout|live workout/i],
      [4.44,'The Calories','Calories','.dash-rings button:nth-child(1)'],
      [8.34,'Training','Training','.dash-rings button:nth-child(2)'],
      [10.45,'and water','Hydration','.dash-rings button:nth-child(3)'],
      [12.65,'Tap the rings','Progress rings','.dash-rings'],
      [14.55,'Quick','Log food',/^log food/i],
      [16.65,'Today’s plan','Today’s plan',/^today.s plan/i],
      [19.55,'Tap I','I ate this',/^i ate this/i],
      [20.9,'or Swap','Swap',/^swap/i]
    ]],
    ['Food','Food','10-food',[
      [0,'Snap','Snap meal',/snap meal/i],
      [6.05,'Search','Search food',/search food/i],
      [6.95,'scan','More ways to log → Barcode',/^barcode/i,'more'],
      [8.7,'upload','More ways to log → Gallery',/^gallery/i,'more'],
      [10,'or describe','More ways to log → Voice',/^voice/i,'more'],
      [11.6,'These','Food log',/^food log/i],
      [14.55,'Not sure','I’m hungry',/i.m hungry/i]
    ]],
    ['Planner','Planner','11-planner',[
      [0,'Your Planner','Meals',/^meals$/i],
      [3.65,'Pick','Pick a day','button[onclick^="selectPlanDate"][aria-pressed="true"]'],
      [4.7,'open','Meal → View recipe',/view recipe/i,'meal'],
      [7.25,'or swap','Meal → Change recipe',/change recipe/i,'meal'],
      [8.65,'The workout','Workouts',/^workouts$/i,'Workouts'],
      [10.2,'training and','Workout schedule',/workout schedule/i,'Workouts'],
      [15.15,'Groceries','Groceries',/^groceries$/i,'Groceries'],
      [17.45,'quantities','Open an aisle',/produce|meat &|pantry|dairy &/i,'aisle'],
      [20.1,'Review','Weekly list',/open all aisles|close all aisles|coming week/i,'Groceries']
    ]],
    ['Workout','Workout','workout',[
      [0,'This','Start workout','.wo-start'],
      [4.7,'Your coach','Workout log → My Gym',/my gym equipment/i,'records'],
      [9,'If a machine','Live workout → Swap exercise',/^swap exercise/i,'live'],
      [12.45,'Open','How to do it',/^how to do it/i,'demo'],
      [16.4,'Save','Live workout → Log set',/log set|save completed set|mark round complete/i,'live'],
      [17.9,'follow','Rest timer', '#entryRest','live'],
      [19.25,'and finish','Finish workout',/^finish workout/i,'live'],
      [21.9,'You can log','Workout log → Log past workout',/log past workout/i,'records']
    ]],
    ['Coach','Coach','19-understanding-coach',[
      [0,'Your coach','Program',/^program\b/i,'program'],
      [5.35,'When using','This week',/^this week/i],
      [10.1,'so your food','Why these meals fit your training',/why these meals/i,'Food'],
      [13.1,'Your preferences','Food settings',/^food settings/i,'Food']
    ]],
    ['Coach','Daily coaching','20-daily-coaching',[
      [0,'Your coach','Talk to your coach',/^talk to/i],
      [2.35,'meal and','App → Reminders',/^(set up|manage reminders|reminders)/i,'app'],
      [4.45,'and check-ins','How are you today?',/how are you today/i,'Home'],
      [6.55,'You decide','Manage coach',/manage coach/i,'Coach'],
      [9.25,'A missed','This week',/^this week/i,'Coach']
    ]],
    ['Profile','Progress','13-progress',[
      [0,'Progress','Progress → Progress report','.entry560 button','progress'],
      [2.3,'Strength','Strength',/^strength/i,'report'],
      [4.55,'Body','Body',/^body/i,'report'],
      [6.4,'Food','Food',/^food/i,'report'],
      [8.95,'Endurance','Endurance',/^endurance/i,'report'],
      [11.75,'and Flexibility','Flexibility',/^flexibility/i,'report'],
      [14,'Create','Preview report → Print or save PDF',/^preview report/i,'report'],
      [18.05,'Your progress','Progress → Progress photos',/^progress photos/i,'Progress']
    ]],
    ['Profile','Profile and help','14-profile-help',[
      [0,'Profile','My plan → Goals & targets',/goals & targets/i,'plan'],
      [1.8,'equipment','My plan → My Gym',/^my gym/i,'plan'],
      [2.7,'food settings','App → Settings',/^settings/i,'app'],
      [4.55,'Manage','App → Reminders',/^(set up|manage reminders|reminders)/i,'app'],
      [5.9,'choose','My plan → How I use MyFit',/how i use myfit/i,'plan'],
      [7.6,'and switch','App → Switch profile',/switch profile/i,'app'],
      [10,'Back up','App → Data & backup',/data & backup/i,'app'],
      [12.95,'Help','Help & tours',/help & tours/i,'app'],
      [15.8,'and the Safety','Safety guide',/safety guide/i,'app']
    ]]
  ];
  secretaryTabs.splice(0,secretaryTabs.length,...chapters.map(([page,title,key,steps])=>{
    const script = hostLine514['tour-'+key];
    let end = script.length;
    for (let i=steps.length-1;i>=0;i--) {
      const start = i===0?0:script.lastIndexOf(steps[i][1],end-1);
      steps[i].caption = script.slice(Math.max(0,start),end).trim();
      end = start;
    }
    return [page,title,script];
  }));
  const $ = id => document.getElementById(id);
  const find = (query,root=$('app')) => typeof query==='string' ? root.querySelector(query) :
    [...root.querySelectorAll('summary,button,h2,h3,.ck,.lu-link,a,[role=button]')]
      .find(el=>el.offsetWidth && query.test(el.innerText.trim().replace(/^[^a-z0-9]+/i,'')));
  let run, timer, saved, report, active, retry;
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
  function focus(step,attempt=0) {
    if (!run||step!==run.steps[run.at]) return;
    const [,,label,query,route]=step;
    if (!route || route==='program') page(chapters[secretaryTour.index][0]);
    if (tab==='Planner' && (!route || route==='meal') && (plannerArea!=='Meals'||plannerTab==='Groceries')) openPlannerSection517('Meals');
    navigate(route);
    const root=report?$('ov560'):$('app');
    // The workout layout moves these controls after the panel is inserted.
    if ((route==='live'||route==='demo') && !attempt) {
      retry=setTimeout(()=>focus(step,1),85);
      return;
    }
    let target=query.startsWith?.('#nav')?document.querySelector(query):find(query,root);
    const meal=secretaryTour.index===0 && run.at>=7 ? mealGuide() : null;
    if(!meal) $('maya-meal-example')?.remove();
    if(meal) target=run.at===7 ? meal.row : run.at===8 ? meal.ate : meal.swap;
    if (query==='#entryRest' && !target?.offsetHeight) target=find(/skip rest timer|mark round complete/i);
    if (!target?.offsetWidth && attempt<6) {
      retry=setTimeout(()=>focus(step,attempt+1),65);
      return;
    }
    const hint=$('maya-route');
    for(const b of document.querySelectorAll('#nav button')) {
      const match = b.textContent.trim()===(tab==='Home'?'Dashboard':tab==='Progress'?'Profile':tab);
      b.classList.toggle('maya-page',match);
    }
    if (!hint) return;
    const name=report?'Profile → Progress report':tab==='Home'?'Dashboard':tab==='Progress'?'Profile':tab;
    let path=meal && meal.row.id==='maya-meal-example' ? 'Example → '+label : label;
    if (!target?.offsetWidth) {
      target=find('h2',root)||find('.wo-start',root)||document.querySelector('#nav .tour-target5171');
      path='Options vary with your plan';
    }
    if (step[3]==='#entryRest' && target?.id==='entryRest') path='Rest timer · starts after Log set';
    if (target?.innerText.trim()==='Mark round complete') path='Timed exercise → Mark round complete';
    hint.textContent=name===path?name:name+' → '+path;
    if (!target) return;
    active=target;
    target.classList.add('maya-focus');
    if (!reduced519()) target.animate?.([{outlineColor:'transparent',outlineOffset:'6px'},{outlineColor:'#b6f777',outlineOffset:'3px'}],{duration:300,easing:'ease-out'});
    sizePanel($('secretaryOverlay'));
    const box=(meal?.row||target).getBoundingClientRect();
    if (target.closest('#nav')) return;
    const bottom=$('secretaryOverlay').getBoundingClientRect().top;
    const distance=box.top+Math.min(box.height/2,85)-Math.max(70,bottom*.51);
    if (box.top<60||box.bottom>bottom-16) {
      glide(report?root:document.scrollingElement,distance);
    }
  }
  function paint() {
    if (!run || !$('secretaryOverlay')) return;
    const step=run.steps[run.at];
    const words=document.querySelector('#secretaryOverlay .dockwords5171');
    if (words) {
      // Keep short fragments in context, especially lists of controls.
      const parts=run.steps;
      if (step.caption.length<24 && parts.length>1) {
        const start=run.at>0&&!/[.!?]$/.test(parts[run.at-1].caption) ? run.at-1 : run.at;
        words.replaceChildren();
        if (start<run.at) words.append(parts[start].caption+' ');
        const bold=document.createElement('b');
        bold.textContent=step.caption;
        words.append(bold);
        if (run.at+1<parts.length && !/[.!?]$/.test(step.caption)) words.append(' '+parts[run.at+1].caption);
      } else words.textContent=step.caption;
      words.scrollTop=0;
    }
    const count=$('maya-count');
    if (count) count.textContent=(run.at+1)+' / '+run.steps.length;
    clearFocus();
    focus(step);
  }
  // Keep the same page and its audio position when rotating the device.
  window.addEventListener('resize',()=>{if(run) {clearTimeout(retry);retry=setTimeout(paint,140);}});
  function move(delta) {
    const i=run.at+delta;
    if (i>=run.steps.length) return advanceSecretaryTour();
    if (i<0) {
      if (secretaryTour.index>0) secretaryTour.index--;
      return showSecretaryTab();
    }
    run.at=i;
    if (run.audio && run.ready) player513.currentTime=run.offset+run.steps[i][0];
    paint();
  }
  function button(text,action) {
    const b=document.createElement('button');
    b.className='alt';b.textContent=text;b.type='button';b.onclick=action;return b;
  }
  let expanded=false;
  function sizePanel(overlay) {
    const height=overlay.offsetHeight;
    document.body.style.setProperty('--maya-clearance',height+115+'px');
    const reportPanel=$('ov560');
    if(reportPanel) reportPanel.style.bottom=height+80+'px';
  }
  renderSecretaryTour=function() {
    drawTour();
    const overlay=$('secretaryOverlay');
    if (!secretaryTour||!overlay||!run) return;
    overlay.querySelector('.docktitle5171 small').textContent='Maya · '+(secretaryTour.index+1)+' of '+chapters.length+(secretaryTour.paused?' · paused':'');
    const controls=overlay.querySelector('.dockbtns5171');
    const next=controls.firstElementChild;
    next.textContent=secretaryTour.index===chapters.length-1?'Finish tour':'Next page';
    const pause=controls.children[1];
    if (!run.audio) pause.remove();
    const route=document.createElement('strong');
    route.id='maya-route';route.setAttribute('aria-live','polite');
    const row=document.createElement('div');row.className='maya-controls';
    const count=document.createElement('small');count.id='maya-count';
    row.append(button('‹ Back',()=>move(-1)),count,button('Next tip ›',()=>move(1)));
    controls.before(row);
    overlay.querySelector('.dockwords5171').before(route);
    if (secretaryTour.index>0) controls.prepend(button('Prev page',()=>{secretaryTour.index--;showSecretaryTab();}));
    if (!run.audio) {
      const hide=controls.querySelector('[onclick*="tourWords"]');
      hide?.remove();
    }
    const toggle=button(expanded?'Collapse':'More',()=>{
      expanded=!expanded;
      renderSecretaryTour();
      $('maya-expand')?.focus({preventScroll:true});
    });
    toggle.id='maya-expand';
    toggle.setAttribute('aria-expanded',String(expanded));
    toggle.setAttribute('aria-label',expanded?'Collapse tour controls':'Show tour controls and captions');
    overlay.classList.toggle('maya-mini',!expanded);
    if(expanded) overlay.querySelector('.dockhead5171').insertBefore(toggle,overlay.querySelector('.dockx5171'));
    else {
      const bar=document.createElement('div');
      bar.className='maya-mini-bar';
      const info=document.createElement('div');
      const title=document.createElement('small');
      title.textContent='Maya · '+(secretaryTour.index+1)+' / '+chapters.length;
      info.append(title,route);
      bar.append(info);
      if(run.audio) {
        pause.textContent=secretaryTour.paused?'Resume':'Pause';
        bar.append(pause);
        row.hidden=true;
      } else overlay.querySelector('.dockwords5171').classList.add('open');
      bar.append(toggle,overlay.querySelector('.dockx5171'));
      overlay.prepend(bar);
      overlay.classList.toggle('maya-speaking',run.audio);
    }
    clearTimeout(retry);
    retry=setTimeout(paint,0);
  };
  function reset() {
    clearInterval(timer);
    $('maya-meal-example')?.remove();
    clearFocus();
    closeReport();
    run=null;
    cancelSecretaryAudio();
    stopVoice513();
    player513.onloadedmetadata=null;
    player513.defaultPlaybackRate=player513.playbackRate=1;
    document.querySelectorAll('.maya-page').forEach(x=>x.classList.remove('maya-page'));
  }
  const stop=stopSecretaryTour;
  stopSecretaryTour=function() {
    reset();
    expanded=false;
    document.body.style.removeProperty('--maya-clearance');
    if (saved) {
      $('date').value=saved.date;
      foodPage=saved.food;
      groceryRange=saved.range;
      saved=null;
    }
    return stop.apply(this,arguments);
  };
  pauseSecretaryTour=function() {
    if (!run?.audio) return;
    secretaryTour.paused=!secretaryTour.paused;
    if (secretaryTour.paused) player513.pause();
    else if (run.ready) player513.play().catch(run.fallback);
    renderSecretaryTour();
  };
  showSecretaryTab=function() {
    reset();
    const tour=secretaryTour;
    if (!tour) return;
    const chapter=chapters[tour.index];
    if (!chapter) return stopSecretaryTour(true);
    if (!saved) {
      saved={date:$('date').value,food:foodPage,range:groceryRange};

    }
    const [name,,,steps]=chapter;
    const current=run={steps,offset:tour.index===0?introOffset:0,at:0,audio:tour.mode==='voice',ready:false};
    tour.paused=false;
    if (!current.audio) tourWords5171=true;
    $('date').value=today();
    if (name==='Food') foodPage='Today';
    if (name==='Planner') {plannerArea='Meals';plannerTab='Calendar';plannerRange='Day';}
    tab=name;
    render();
    enterPage();
    if (!current.audio) return;
    const turn=voiceTurn513;
    current.fallback=()=>{
      if (run!==current) return;
      clearInterval(timer);
      current.audio=false;tour.paused=false;tourWords5171=true;
      renderSecretaryTour();
    };
    const url=hostClips514(secretaryTabs[tour.index][2])?.[0];
    if (!url) return current.fallback();
    // Food and Profile have short lists of controls in quick succession.
    const rate = [1,7].includes(tour.index) ? .78 : .87;
    player513.src=silent513;
    player513.play().catch(()=>{});
    clipBlob514(url).then(blob=>{
      if (run!==current||turn!==voiceTurn513) return;
      player513.defaultPlaybackRate=rate;
      player513.onloadedmetadata=()=>{
        if (run!==current) return;
        current.ready=true;
        player513.playbackRate=rate;
        if (current.at || current.offset) player513.currentTime=current.offset+steps[current.at][0];
        if (tour.paused) player513.pause();
      };
      timer=setInterval(()=>{
        if (run!==current||!current.ready||tour.paused) return;
        if (player513.playbackRate!==rate) player513.playbackRate=rate;
        const at=steps.findLastIndex(s=>s[0]<=player513.currentTime-current.offset+0.001);
        if (at>=0&&at!==current.at) {current.at=at;paint();}
      },70);
      return playClip513(blob,turn,()=>{if(run===current&&!tour.paused) advanceSecretaryTour();});
    }).catch(current.fallback);
  };
  document.head.insertAdjacentHTML('beforeend',`<style>
    body.touring5171 #hearMaya574{display:none!important}
    body.touring5171 #nav button:not(.maya-page){outline:none!important;animation:none!important;box-shadow:none!important}
    body.touring5171 #nav button.maya-page{outline:2px solid #b6f777!important;outline-offset:-3px;border-radius:14px;animation:none!important}
    #maya-meal-example{padding:12px;margin:10px 0;border:1px dashed #a5ef91;border-radius:14px;background:#17231c;color:white}
    #maya-live{padding:12px;background:#142019;border:1px solid #a5ef91;border-radius:16px}
    .maya-focus{outline:3px solid #b6f777!important;outline-offset:3px!important;box-shadow:0 0 0 7px #78e84945!important;border-radius:10px}
    #maya-route{display:block;color:#b6f777;font-size:14px;margin-top:6px}
    .maya-controls{display:flex;align-items:center;gap:10px;margin:5px 0}
    .maya-controls button{flex:1;min-height:38px}
    #secretaryOverlay.dock5171{z-index:2010;max-height:55dvh;overflow:auto}
    #secretaryOverlay .dockbtns5171 button{font-size:13px;padding:5px;min-width:0}
    #secretaryOverlay .dockwords5171.open{max-height:10vh;margin:5px 0}
    body.touring5171 #app{padding-bottom:var(--maya-clearance,320px)}
    body.touring5171 #ov560{padding-bottom:60px}
    #secretaryOverlay.dock5171.maya-mini{padding:5px 8px;border-radius:15px}
    #secretaryOverlay.maya-mini :is(.dockhead5171,.dockbtns5171,.dockbar5171),
    #secretaryOverlay.maya-speaking :is(.maya-controls,.dockwords5171){display:none!important}
    .maya-mini-bar{display:flex;align-items:center;gap:5px}
    .maya-mini-bar>div{flex:1;min-width:0}
    .maya-mini-bar small{display:block;color:#afc0b2;font-size:11px;line-height:14px}
    .maya-mini-bar #maya-route{font-size:13px;line-height:16px;margin:0;overflow-wrap:anywhere}
    #secretaryOverlay .maya-mini-bar button,#secretaryOverlay #maya-expand{flex:none;width:auto;min-width:36px;min-height:40px;margin:0;padding:4px 8px;font-size:13px}
    #secretaryOverlay .maya-mini-bar .dockx5171{height:40px}
    #secretaryOverlay.maya-mini .maya-controls{margin-bottom:0}
    @media(max-height:500px){#secretaryOverlay.dock5171.maya-mini{max-height:44dvh}}
    @media(prefers-reduced-motion:reduce){#nav button.tour572{animation:none!important}}
  </style>`);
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
