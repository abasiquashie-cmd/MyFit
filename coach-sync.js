/* MyFit 5.76.0 — coordinated coaching. No new persisted state or calorie adjustments.
   Existing plans, logged meals, dietary filters, budget fitting and self-serve remain authoritative. */
(function () {
  'use strict';
  if (typeof planned !== 'function' || !window.__coachrules61) return;
  const base = planned;
  const rules = window.__coachrules61;
  const heavy = window.__treat559?.HEAVY || new Set();
  const slots = ['Breakfast','Lunch','Dinner','Snack'];
  const voices = {
    Marcus:'Fuel the work and recover from it.', Rosa:'Precision includes recovery.',
    Mason:'Plan ahead and keep it practical.', Adrian:'Fuel the session, then recover.',
    Simone:'Good fuel, good rhythm.', Priya:'Match your fuel to your movement.',
    Carlos:'Keep it simple and consistent.', Jasmine:'Energy for the things you enjoy!',
    Kenji:'Balance effort with recovery.', Leah:'Make space for nourishment and recovery.'
  };
  function clock(s){ return /^([01]\d|2[0-3]):[0-5]\d$/.test(s||'') ? +s.slice(0,2)*60 + +s.slice(3) : null; }
  function context(d) {
    const i = (new Date(d+'T12:00:00').getDay()+6)%7;
    const r = (typeof rhythm==='function' ? rhythm() : S.rhythm58) || {};
    const hours = window.myday5925?.on?.(d) || r; // 7.35.0 a weekend meal is planned around weekend hours
    const time = r.commit?.[d] || hours.work || S.dailyCoach?.workout || '17:00';
    const key = schedule()[i];
    let mix;
    try { mix = window.c537?._t?.weekPlan()?.plan?.[i]; } catch (_) {}
    const self = !!S.self543?.wk;
    const strength = key && key !== 'rest' && key !== 'mobility';
    const cardio = !self && !strength && mix?.main==='C';
    const lower = /^(lower|posterior|full)$/.test(key);
    const active = strength || cardio;
    let work = false;
    try { work = !!(S.activity5324 && assessActivity5324(S.activity5324,d).reduce); } catch (_) {}
    const check = S.checkin518?.[d] || {};
    const recovery = S.recovery?.[d] || {};
    const tired = check.ache==='Pain'||check.ache==='Sore'||(check.sleep!=null&&check.sleep<6)||(check.energy!=null&&check.energy<=2)||recovery.pain||recovery.soreness>=4;
    const coach = rules.who();
    const start = S.train537?.start || S.coachrules61?.start;
    const week = start ? Math.floor((Date.parse(d+'T12:00:00Z')-Date.parse(start+'T12:00:00Z'))/604800000)+1 : 1;
    const deload = !self && !!(coach?.r?.deload && week>1 && week%coach.r.deload===0);
    const demand = active && (lower||cardio||mix?.fin>0||work) && !deload && !tired;
    const starts = hours.starts || ['07:00','10:00','11:00','14:00','17:00','21:00'];
    return {d,key,active,cardio,lower,work,tired,deload,demand,time,starts,done:typeof workDone522==='function'&&workDone522(d)};
  }
  function timing(c,slot) {
    if (!c.active) return 'everyday';
    const t=clock(c.time), time=clock(c.starts[{Breakfast:0,Lunch:2,Dinner:4,Snack:3}[slot]]);
    if(t===null||time===null) return 'everyday';
    const diff=((time-t+720)%1440+1440)%1440-720; // through midnight for late shifts
    if(diff<0 && -diff<=240) return 'before';
    if(diff>=0 && diff<=240) return 'after';
    return 'everyday';
  }
  function bonus(n,c,slot) {
    if(!n||!(n[0]>0)) return 0;
    const p=4*n[1]/n[0], carbs=4*n[2]/n[0], fat=9*n[3]/n[0], phase=timing(c,slot);
    // Prefer balanced fuel without reducing calories on rest or missed-workout days.
    if(phase==='before' && !c.done) return (c.demand?46:28)*carbs+12*p-12*Math.max(0,fat-.35);
    if(phase==='after' || c.done) return 28*p+18*carbs;
    if(c.work || c.demand) return 16*carbs+15*p;
    return 12*p+8*carbs;
  }
  function locked(d,slot) {
    const k=d+'|'+slot;
    if(d<today()||S.self543?.food||S.mealSlots?.[k]||(S.meals?.[d]||[]).some(m=>m.planSlot===k))return true;
    const w=S.weekPlans?.[plannerPeriod(d,'Week')[0]];
    return [S.manualPlan?.[k],w?.slots?.[k],S.coachPlans?.[coachPlanKey(d,slot)]].some(i=>i!=null&&recipes[i]&&recipeAllowed(recipes[i]));
  }
  function choose(original,d,slot,c,avoid) {
    if(!original || !rules.who() || !slots.includes(slot)) return original;
    if(['Strict','Meal prep'].includes(prefs().style))return original;
    // Meal preferences from orientation come first: never swap to a dish that fits them less.
    const liked=typeof mealPreferences!=='undefined'&&mealPreferences.rank?r=>mealPreferences.rank(r,slot):()=>0;
    const need=liked(original.r);
    const candidates=picks(slot,original.r[0]).filter(x=>!(avoid&&avoid.has(x.i)&&x.i!==original.i)&&recipeAllowed(x.r)&&liked(x.r)>=need&&heavy.has(x.r[1])===heavy.has(original.r[1])&&costProxy(x.r)<=costProxy(original.r)+.0001);
    if(!candidates.length)return original;
    const current=totals(recipeItems(original.r,slot,true));
    const originalScore=nutritionScore(original.r,current,slot);
    const ranked=candidates.map(x=>{
      const n=totals(recipeItems(x.r,slot,true));
      const b=bonus(n,c,slot);
      return {x,b,score:nutritionScore(x.r,n,slot)+b};
    }).filter(y=>y.score>=originalScore+bonus(current,c,slot)+.5)
      .sort((a,b)=>b.score-a.score||a.x.i-b.x.i);
    // Rotate only among nearly equivalent top choices to preserve daily variety.
    const top=ranked.filter(y=>y.score>=ranked[0].score-2).slice(0,4);
    if(!top.length)return original;
    return top[((dateSeed(d)%top.length)+top.length)%top.length].x;
  }
  // Variety: a training swap never brings in a dish already planned on another day of the week
  // (before, the single "best fuel" dish could win every day, e.g. the same lunch all week).
  // Days are worked out in order from the start of the week; results are remembered until data changes.
  let memo=new Map();
  function weekPick(d,slot){
    const days=plannerPeriod(d,'Week');
    let likes='';try{likes=JSON.stringify(S.prep?.likes||null)+(typeof mealPreferences!=='undefined'&&mealPreferences?.rank?1:0);}catch(_){}
    const key=[days[0],slot,today(),rules.who()?.n,prefs().style,!!S.self543?.food,likes].join('|');
    let week=memo.get(key);
    if(!week){
      if(!memo.size)setTimeout(()=>{memo=new Map();},0);
      week={};
      const originals=days.map(x=>base(x,slot));
      const used=new Set(originals.filter(Boolean).map(o=>o.i));
      days.forEach((x,n)=>{
        const original=originals[n];
        if(!original||locked(x,slot)){week[x]=original;return;}
        let pick=original;
        try{pick=choose(original,x,slot,context(x),used)||original;}catch(_){}
        used.add(pick.i);week[x]=pick;
      });
      memo.set(key,week);
    }
    return d in week?week[d]:base(d,slot);
  }
  const save0=save;
  save=function(){memo=new Map();return save0.apply(this,arguments);};
  function forget(){memo=new Map();}
  planned=function(d,slot){
    const original=base.apply(this,arguments);
    try{if(locked(d,slot))return original;const x=weekPick(d,slot)||original;
      if(slot==='Dinner' && x?.i===planned(d,'Lunch')?.i)return original;
      return x;}catch(_){return original;}
  };
  // New themed plans are coordinated before the existing budget fitting pass.
  // Existing plans are never rewritten just by opening a screen.
  if(typeof buildThemedWeekSlots==='function'){
    const build=buildThemedWeekSlots;
    buildThemedWeekSlots=function(dates,theme){
      const result=build.apply(this,arguments);
      try{
        if(S.self543?.food||['Strict','Meal prep'].includes(prefs().style))return result;
        const out={...result};
        const usedBy={};
        for(const slot of slots)usedBy[slot]=new Set(dates.map(d=>result[d+'|'+slot]).filter(i=>i!=null));
        for(const d of dates){
          if(d<today())continue;
          const c=context(d);
          for(const slot of slots){
            const k=d+'|'+slot,i=result[k];
            if(i==null||!recipes[i]||S.manualPlan?.[k]!=null||(S.meals?.[d]||[]).some(m=>m.planSlot===k)||S.mealSlots?.[k])continue;
            const x=choose({i,r:recipes[i]},d,slot,c,usedBy[slot]);
            if(x)usedBy[slot].add(x.i);
            // Do not create a duplicate lunch and dinner, or alter recipe theme.
            if(x&&!(slot==='Lunch'&&x.i===out[d+'|Dinner'])&&!(slot==='Dinner'&&x.i===out[d+'|Lunch']))out[k]=x.i;
          }
        }
        return out;
      }catch(_){return result;}
    };
  }
  // Legacy Regenerate writes coach slots, then calls its budget fitter.
  // Coordinate only newly generated slots before that fitter, not saved/manual/themed meals.
  if(typeof regenerateWeek==='function' && typeof fitWeekToBudget516==='function'){
    const regen=regenerateWeek;
    regenerateWeek=function(){
      if(S.self543?.food || ['Strict','Meal prep'].includes(prefs().style))return regen.apply(this,arguments);
      const fit=fitWeekToBudget516, first=day();
      const dates=Array.from({length:7},(_,n)=>new Date(Date.parse(first+'T12:00:00Z')+n*86400000).toISOString().slice(0,10));
      let handled=false;
      fitWeekToBudget516=function(){
        if(!handled){
          handled=true;
          const before=S.coachPlans;
          try{
            const out={...before};
            const usedBy={};
            for(const slot of slots)usedBy[slot]=new Set(dates.map(d=>out[coachPlanKey(d,slot)]).filter(i=>i!=null));
            for(const d of dates){
              if(d<today())continue;
              const c=context(d);
              for(const slot of slots){
                const k=d+'|'+slot, ck=coachPlanKey(d,slot), i=out[ck];
                const w=S.weekPlans?.[plannerPeriod(d,'Week')[0]];
                if(i==null||!recipes[i]||S.manualPlan?.[k]!=null||w?.slots?.[k]!=null||S.mealSlots?.[k]||(S.meals?.[d]||[]).some(m=>m.planSlot===k))continue;
                const x=choose({i,r:recipes[i]},d,slot,c,usedBy[slot]);
                if(x)usedBy[slot].add(x.i);
                if(x&&!(slot==='Lunch'&&x.i===out[coachPlanKey(d,'Dinner')])&&!(slot==='Dinner'&&x.i===out[coachPlanKey(d,'Lunch')]))out[ck]=x.i;
              }
            }
            S.coachPlans=out;
            if(!save())S.coachPlans=before;
          }catch(_){S.coachPlans=before;}
        }
        return fit.apply(this,arguments);
      };
      try{return regen.apply(this,arguments);}finally{fitWeekToBudget516=fit;}
    };
  }
  function explanation(c){
    const name=rules.who()?.n||'Coach';
    const parts=[voices[name]||'Eat well and recover.'];
    if(c.active)parts.push((c.lower?'Lower-body or full-body training':c.cardio?'Cardio':'Strength training')+' is planned around '+c.time+'.');
    else parts.push('Today is a recovery or mobility day. Keep eating regular, balanced meals.');
    if(c.active)parts.push('Choose carbohydrate-containing food before training and a balanced meal with protein afterwards. Keep water available.');
    if(c.work)parts.push('Your work or other activities add to today’s demands.');
    if(c.tired)parts.push('Your recovery check suggests easing the effort; do not train through pain.');
    if(c.deload)parts.push('This is a lighter training week; keep nourishing recovery.');
    if(c.done)parts.push('A workout is logged today. Continue regular meals and recovery.');
    parts.push('Saved meals, food restrictions, your meal preferences and budget take priority. No change to your calorie target.');
    return parts.join(' ');
  }
  function show(){
    const app=document.getElementById('app');
    if(!app)return;
    const old=app.querySelector('.sync563');
    if(tab!=='Food'||entryMode||S.self543?.food||!rules.who()||app.querySelector('.orientation-shell')||!S.setup596?.completed){old?.remove();return;}
    if(tab==='Food'&&typeof foodPage!=='undefined'&&foodPage!=='Today'){old?.remove();return;}
    const d=day(),c=context(d),txt=explanation(c);
    let el=old;
    if(!el){
      el=document.createElement('details');el.className='sync563';
      el.style.cssText='margin:12px 0;padding:12px;border:1px solid var(--k-344c3d,#344c3d);border-radius:14px;background:var(--k-192921,#192921)';
      const summary=document.createElement('summary');summary.textContent='Why these meals fit your training';
      const p=document.createElement('p');p.style.marginBottom='0';el.append(summary,p);
      const anchor=app.querySelector(':scope > h2,:scope > .dash');
      if(anchor)anchor.after(el);else app.prepend(el);
    }
    if(el.lastChild.textContent!==txt)el.lastChild.textContent=txt;
  }
  const render0=render;
  render=function(){memo=new Map();const v=render0.apply(this,arguments);try{show();}catch(_){}return v;};
  window.myfitSync563={context,timing,bonus,explanation,forget};
  try{show();}catch(_){}
})();