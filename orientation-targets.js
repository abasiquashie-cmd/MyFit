// The onboarding draft owns the ordered targets until setup succeeds.
const orientationTargets = (() => {
  const planKey = {cut:'fat',bulk:'muscle',recomp:'recomp',strong:'strong',
    run:'endure',skill:'strong',mobility:'flex',habit:'heart',feel:'heart'};
  const title = g => dirInfo518(g.dir)[2];
  const list = d => d.goal518?.dir ? [d.goal518, ...(d.otherTargets || [])] : [];
  const inSetup = () => tab !== 'Goals' && !setup596().completed && setup596().step === 2;
  function commit(rows, open) {
    const d = setup596().draft;
    d.goal518 = rows[0] || {};
    d.otherTargets = rows.slice(1);
    d.openTarget = open;
    if (rows.length) d.goal = legacyGoal518(rows[0].dir);
    save();
    render();
  }
  function select(dir, first = false) {
    const d = setup596().draft, rows = list(d);
    const at = rows.findIndex(g => g.dir === dir);
    if (at >= 0) {
      const [removed] = rows.splice(at, 1);
      if (first) rows.unshift(removed);
    } else {
      if (rows.length === 3) return voiceNotice59('Choose up to three goals. Tap a selected goal to remove it.');
      rows.push({dir, weeks:defaultWeeks518(dir)});
    }
    commit(rows, first ? dir : d.openTarget);
  }
  const pick = goalPick518;
  goalPick518 = dir => inSetup() ? select(dir) : pick(dir);

  function update(index, key, value) {
    const rows = list(setup596().draft), g = rows[index];
    if (key === 'preset') {
      const [label,target,unit] = aims518[g.dir].presets[value];
      Object.assign(g,{label:target === null ? '' : label,unit});
      if (target === null) delete g.target;
      else g.target = target;
    } else if (key === 'target' || key === 'now') {
      const n = num518(value);
      if (n === null) delete g[key];
      else g[key] = n;
    } else if (key === 'weeks') {
      const weeks = Math.round(num518(value));
      if (weeks >= 2 && weeks <= 104) g.weeks = weeks;
    } else g[key] = value;
    commit(rows,g.dir);
  }
  const editor = goalEditor518;
  function details(g,i,w,h,open) {
    // Only the primary goal can prescribe a change in body weight.
    const secondaryBody = i && isWeightDir518(g.dir);
    let body = secondaryBody
      ? '<p>Make this your main goal to set a goal weight. Your workouts include this goal either way.</p>'
      : (i ? baseGoalEditor5322 : editor)({...g,changing:false},w,h)
          .replace(/^<div class="line">.*?<\/div>/,'')
          .replaceAll('onchange="goalSet518(', 'onchange="orientationTargets.update('+i+',')
          .replaceAll('onclick="goalSet518(', 'onclick="orientationTargets.update('+i+',')
          .replaceAll('onclick="goalPreset518(', 'onclick="orientationTargets.update('+i+',\'preset\',');
    return '<details class="daily-disclosure" '+(open?'open':'')+'><summary>'+
      (i ? 'Goal '+(i+1) : 'Main goal')+' · '+title(g)+'</summary>'+
      (i ? '<button type="button" class="alt" onclick="orientationTargets.select(\''+g.dir+'\',true)">Make main goal</button>' : '')+
      body+'</details>';
  }
  goalEditor518 = function(g,w,h) {
    if (!inSetup()) return editor(g,w,h);
    const d = setup596().draft, rows = list(d);
    const grid = goalGrid518({}).replace(/<button class="gc518 [^"]*" aria-pressed="false" onclick="goalPick518\('([a-z]+)'\)">/g,
      (button,dir) => {
        const n = rows.findIndex(x=>x.dir===dir);
        return n < 0 ? button : button.replace('gc518 ','gc518 on').replace('false','true')+
          '<span class="target-rank">'+(n+1)+'</span>';
      });
    return '<h3 class="gtitle518">Choose up to 3 goals · '+rows.length+'/3</h3>'+
      '<small>Pick in priority order. Tap again to remove. Your main goal guides nutrition. All goals shape training.</small>'+
      grid+(rows.length?'<h3>Set your targets</h3><small>Open a goal to adjust its details.</small>':'')+
      rows.map((x,i)=>details(x,i,w,h,d.openTarget===x.dir)).join('');
  };
  const validate = validateOrientationStep;
  validateOrientationStep = function(step) {
    if (step === 2) {
      const d = setup596().draft, rows = list(d);
      if (!rows.length) { voiceNotice59('Choose at least one goal to continue.'); return false; }
      for (const [i,g] of rows.entries()) {
        if (i && isWeightDir518(g.dir)) continue;
        const issue = goalIssue518(g,+d.weight,+d.height);
        if (issue) {
          commit(rows,g.dir);
          alert(title(g)+' — '+issue);
          return false;
        }
      }
    }
    return validate(step);
  };
  function extras(d) {
    return list(d).slice(1).map(g=>goalFinal518(isWeightDir518(g.dir)?{dir:g.dir,weeks:g.weeks}:g,+d.weight));
  }
  function describe(g) {
    const phrase = goalPhrase518(g);
    return esc(phrase === title(g) ? phrase : title(g)+' · '+phrase);
  }
  const setup = setupHTML596;
  setupHTML596 = function() {
    const html = setup.apply(this,arguments);
    if (setup596().step !== 6) return html;
    const d = setup596().draft, more = extras(d);
    if (!more.length) return html;
    const main = goalFinal518(d.goal518,+d.weight);
    return html.replace(esc(goalPhrase518(main))+' · '+d.days+' training days',
      ()=>[main,...more].map(describe).join('<br>')+'<br>'+d.days+' training days');
  };
  const finish = setupFinish596;
  setupFinish596 = function() {
    const d = setup596().draft, rows = list(d), done = setup596().completed;
    const result = finish.apply(this,arguments);
    if (!done && setup596().completed && rows.length) {
      const goals = [...new Set(rows.map(g=>planKey[g.dir]))];
      Object.assign(S.train537 ??= {},{goals,main:goals[0],second:goals[1]||''});
      S.otherTargets = extras(d);
      save();
      render();
    }
    return result;
  };
  function log(i,form) {
    const g = S.otherTargets[i], value = num518(form.elements.valueNow.value);
    if (!isAimDir518(g.dir) || value === null || value < 0 || value > 100000) return;
    ((S.aim518 ??= {})[g.dir] ??= []).push({date:today(),value});
    save();
    render();
  }
  function summary(g,i) {
    let status = describe(g);
    if (isAimDir518(g.dir) && g.target) {
      const current = (S.aim518?.[g.dir]||[]).filter(x=>x.date>=g.startDate).at(-1)?.value ?? g.now;
      status += '<p>'+current+' / '+g.target+' '+esc(g.unit)+(current>=g.target?' · Goal reached':'')+'</p>'+
        '<form onsubmit="event.preventDefault();orientationTargets.log('+i+',this)"><label>Today ('+esc(g.unit)+')<input name="valueNow" required type="number" min="0" max="100000" step="any" inputmode="decimal"></label><button>Log progress</button></form>';
    } else if (!isWeightDir518(g.dir)) {
      status += ' · Week '+Math.min(g.weeks,Math.max(1,1+Math.floor(dayDiff518(today(),g.startDate)/7)))+' of '+g.weeks;
    }
    return '<div class="target-row">'+status+'</div>';
  }
  const card = goalCard518;
  goalCard518 = function() {
    const html = card(), more = S.otherTargets?.filter(g=>g.dir!==goal518().dir);
    if (!more?.length) return html;
    return html.replace('</section>',()=>'<details class="daily-disclosure"><summary>Other goals · '+more.map(title).join(' + ')+'</summary>'+
      more.map(g=>summary(g,S.otherTargets.indexOf(g))).join('')+'</details></section>');
  };
  document.head.insertAdjacentHTML('beforeend','<style>.goal518 .gc518{position:relative}.goal518 .target-rank{position:absolute;right:4px;top:4px;border-radius:50%;background:#acf13a;color:#14210d;font-weight:800;width:22px;line-height:22px}.target-row{padding:12px 0}</style>');
  return {select,update,log};
})();

// The core script draws the initial page before extensions are loaded.
if (document.querySelector('#app .goal518 .gc518, #app .goal518 .gtitle518') ||
    (S.otherTargets?.length && document.querySelector('#app .gcard518')) ||
    (!S.setup596?.completed && S.setup596?.step === 6 && S.setup596?.draft?.otherTargets?.length)) {
  render();
}
