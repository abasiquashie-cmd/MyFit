/* MyFit 5.78.0 plan fixes (audit Dec 13, approved by Abasi).
   1. Older injury areas (shoulder, lower back, knee, hip, ankle, wrist, neck) no longer empty the workout.
      Like the newer areas, they now remove only the moves that load that area, by how limited the person is
      ("A little sore", "Avoid heavy" (default), "Avoid completely"), and the coach swaps in a safe alternative.
      "Unsure which movements to avoid" still pauses automatic workouts.
   2. One shared goal: changing the goal in Profile > My plan also changes calories and protein,
      and changing it in Goals and targets also changes training and cardio. */
(function () {
  'use strict';
  const RISKY = /barbell|jump|sprint|burpee|plyo|weighted|snatch|clean|\bdips?\b|deadlift|bulgarian|pistol|box|\bhop|skater|max|kipping/i;
  // area: [all moves that load it, the heavy or risky ones]
  const OLD = {
    shoulder: [/press|bench|push-?up|\bdips?\b|lateral raise|front raise|upright row|pull-?up|chin-?up|pulldown|\bfly\b|\bflyes?\b|snatch|clean|jerk|overhead|handstand|skull|pullover|arnold|y raise|w raise|t raise|face pull|plank|burpee|mountain climber/i,
      /overhead|shoulder press|military|push press|\bdips?\b|upright row|behind|snatch|jerk|arnold|handstand|barbell bench|kipping|pull-?up|chin-?up|pullover|skull|y raise/i],
    back: [/deadlift|good morning|\brow\b|squat|clean|snatch|swing|hyperextension|back extension|superman|sit-?up|crunch|russian|toes to bar|leg raise|jefferson|bent-?over|lunge|leg press|carry|farmer|prone [ywt]|bird dog|hip thrust/i,
      /deadlift|good morning|barbell (back |front )?squat|front squat|back squat|bent-?over|barbell row|t-?bar|clean|snatch|swing|sit-?up|russian|jefferson|back extension|hyperextension|superman|toes to bar|weighted/i],
    knee: [/squat|lunge|leg press|leg extension|knee extension|knee straightening|step-?up|jump|\bhop|skater|pistol|split|box|sprint|burpee|\brun|sissy|hack|wall sit|cossack|march/i,
      /barbell (back |front )?squat|front squat|back squat|jump|\bhop|skater|pistol|box|sprint|burpee|bulgarian|sissy|hack|deep|lunge|split squat|knee extension|leg extension|\brun|cossack/i],
    hip: [/squat|lunge|deadlift|hip thrust|bridge|step-?up|leg press|split|cossack|sumo|abduct|adduct|good morning|swing|jump|sprint|kick|leg raise|march/i,
      /barbell|deadlift|sumo|cossack|jump|sprint|bulgarian|split squat|lunge|swing|good morning|kick/i],
    ankle: [/squat|lunge|step-?up|calf|jump|\bhop|skip|sprint|\brun|burpee|box|skater|farmer|carry|march/i,
      /calf raise|jump|\bhop|skip|sprint|\brun|burpee|box|skater|walking lunge|carry|farmer/i],
    wrist: [/push-?up|plank|bench|press|curl|\brow\b|deadlift|farmer|carry|hang|pull-?up|chin-?up|clean|snatch|front squat|mountain climber|burpee|kettlebell|\bdips?\b|bird dog|crawl|cat cow/i,
      /barbell|push-?up|plank|front squat|clean|snatch|farmer|carry|hang|\bdips?\b|mountain climber|burpee|crawl|bird dog|kettlebell|ez-?bar/i],
    neck: [/shrug|overhead|press|pull-?up|chin-?up|deadlift|back squat|crunch|sit-?up|neck|bridge|headstand|upright row|farmer|carry/i,
      /shrug|overhead|military|push press|back squat|crunch|sit-?up|\bneck|headstand|upright row|deadlift|farmer|carry|weighted/i]
  };
  function sev(key) {
    let s = null; try { s = (S.limits65 || {})[key]; } catch (x) { /* none */ }
    return s === 'sore' || s === 'avoid' ? s : 'heavy';
  }
  function blockedOld(name, key) {
    const [all, heavy] = OLD[key], s = sev(key);
    if (s === 'avoid') return all.test(name);
    if (s === 'heavy') return heavy.test(name) || (all.test(name) && RISKY.test(name));
    return all.test(name) && RISKY.test(name);
  }
  if (typeof gymAllows === 'function') {
    const base = gymAllows;
    window.gymAllows = gymAllows = function (name, restrictions) {
      const r = Array.isArray(restrictions) ? restrictions : [];
      const mine = r.filter((k) => OLD[k]);
      if (!mine.length) return base(name, r);
      if (!base(name, r.filter((k) => !OLD[k]))) return false;
      const n = String(name || '');
      return !mine.some((k) => blockedOld(n, k));
    };
  }
  // The older ankle rule put "Seated knee straightening" first on leg days; with a knee limit it no longer fits.
  if (typeof exerciseList === 'function') {
    const baseList = exerciseList;
    window.exerciseList = exerciseList = function () {
      const out = baseList.apply(this, arguments);
      try {
        const rs = effectiveGymRestrictions(trainingEquipment());
        if (!Array.isArray(out) || !rs.some((k) => OLD[k])) return out;
        return out.filter((e) => gymAllows(String(e).split('|')[0], rs));
      } catch (x) { return out; }
    };
  }
  // Severity picker for the older areas, same as the newer ones.
  if (typeof movementLimitPicker === 'function') {
    const basePicker = movementLimitPicker;
    window.movementLimitPicker = movementLimitPicker = function (e, t) {
      let html = basePicker.apply(this, arguments);
      try {
        Object.keys(OLD).forEach((k) => {
          const re = new RegExp('<label><input type="checkbox" data-training-restriction value="' + k + '"([^>]*)>([^<]*)</label>');
          html = html.replace(re, (m, attrs, label) => {
            const on = /\bchecked\b/.test(attrs), s = sev(k);
            const opt = (v, x) => '<option value="' + v + '"' + (s === v ? ' selected' : '') + '>' + x + '</option>';
            return '<div class="lim65"><label><input type="checkbox" data-training-restriction value="' + k + '"' + attrs + '>' + label.replace(/\s*◆\s*$/, '') + '</label>' +
              '<select data-limit65="' + k + '" aria-label="How limited is ' + label.replace(/\s*◆\s*$/, '').trim() + '" ' + (on ? '' : 'hidden') +
              ' onchange="setLimit65(\'' + k + '\',this.value)">' + opt('sore', 'A little sore') + opt('heavy', 'Avoid heavy') + opt('avoid', 'Avoid completely') + '</select></div>';
          });
        });
        html = html.replace(/<p><small>◆[^<]*<\/small><\/p>/, '<p><small>Each area swaps only the moves that load it, based on how limited you pick. Your coach fills the gap with a safe alternative.</small></p>');
      } catch (x) { /* keep the original */ }
      return html;
    };
  }

  // ---------- 2. One shared goal ----------
  const TO_TRAIN = { cut: 'fat', bulk: 'muscle', recomp: 'recomp', strong: 'strong', run: 'endure', skill: 'strong', mobility: 'flex', habit: 'heart', feel: 'heart', sport: 'sport', stress: 'stress', bones: 'bones', steady: 'steady' };
  const TO_DIR = { fat: 'cut', muscle: 'bulk', recomp: 'recomp', strong: 'strong', endure: 'run', heart: 'habit', flex: 'mobility', pain: 'mobility', sport: 'sport', age: 'habit', stress: 'stress', bones: 'bones', steady: 'steady' };
  let syncing = false;
  function note(msg) { try { if (typeof voiceNotice59 === 'function') voiceNotice59(msg); } catch (x) { /* quiet */ } }
  function goalName(dir) { try { return dirInfo518(dir)[2]; } catch (x) { return dir; } }
  function legacy(dir) {
    try { const d = goalDirs518.find((g) => g[0] === dir); if (d) return d[5]; } catch (x) { /* fall through */ }
    return { cut: 'cut', bulk: 'bulk', recomp: 'recomp', mobility: 'mobility' }[dir] || 'maintain';
  }
  /* 7.27.0 A new main goal starts clean. What belonged to the old one goes: a pace picked for losing (or gaining), and
     lower goals that pull calories the other way or repeat the new main goal. Before this, going from Lose fat to Build
     muscle could keep a fat-loss cut in the target, with its explanation. */
  const AGAINST = { bulk: ['cut', 'recomp'], cut: ['bulk', 'recomp'], recomp: ['cut', 'bulk'] };
  function cleanGoal(oldDir, oldGoal) {
    const dir = S.goal518 && S.goal518.dir; if (!dir || dir === oldDir) return;
    if (S.profile.goal !== oldGoal) delete S.profile.pace559;
    if (Array.isArray(S.otherTargets)) S.otherTargets = S.otherTargets.filter((g) => g && g.dir !== dir && !(AGAINST[dir] || []).includes(g.dir));
  }
  // A training goal taken off the list stops shaping calories too.
  function dropRemoved(before) {
    const left = (S.train537 && S.train537.goals) || [];
    const gone = before.filter((k) => !left.includes(k));
    if (gone.length && Array.isArray(S.otherTargets)) S.otherTargets = S.otherTargets.filter((g) => g && !gone.includes(TO_TRAIN[g.dir]));
  }
  // Once: plans that already carry a lower goal the person no longer has.
  if (S.goal518 && S.goal518.dir && Array.isArray(S.otherTargets) && S.otherTargets.length && !S.goalClean727) {
    const l = (S.train537 && S.train537.goals) || [], dir = S.goal518.dir;
    if (l.length && l.length < 3 && l[0] === TO_TRAIN[dir]) S.otherTargets = S.otherTargets.filter((g) => g && !((AGAINST[dir] || []).includes(g.dir) && !l.includes(TO_TRAIN[g.dir])));
  }
  if (S.goal518) S.goalClean727 = 1;
  // Training goal 1 changed -> food goal follows.
  function foodFollowsTraining() {
    const t = S.train537 || {}, g1 = (t.goals && t.goals[0]) || t.main;
    const dir = TO_DIR[g1];
    if (!dir) return;
    const cur = S.goal518 && S.goal518.dir;
    if (cur === dir || TO_TRAIN[cur] === g1) return;
    const old = S.profile.goal;
    const w = (typeof latestWeight518 === 'function' ? latestWeight518() : +S.profile.weight) || +S.profile.weight;
    S.goal518 = { dir, weeks: (S.goal518 && S.goal518.weeks) || 12, startDate: today(), startWeight: w };
    S.goalTrim518 = 0;
    S.profile.goal = legacy(dir);
    cleanGoal(cur, old);
    try { if (S.profile.goal !== old && typeof flagProgramReview === 'function') flagProgramReview('goal'); } catch (x) { /* ignore */ }
    save();
    note('Calories and protein now follow your goal: ' + goalName(dir) + '. Set a target weight and date in Goals and targets.');
  }
  // Food goal changed -> training goal 1 follows (other goals kept).
  function trainingFollowsFood() {
    const dir = S.goal518 && S.goal518.dir, key = TO_TRAIN[dir];
    if (!key) return;
    const t = (S.train537 = S.train537 || {});
    const list = Array.isArray(t.goals) && t.goals.length ? t.goals.slice() : (t.main ? [t.main] : []);
    if (list[0] === key || TO_DIR[list[0]] === dir) return;
    const CLASH = { fat: ['muscle'], muscle: ['fat'] };
    const next = [key, ...list.filter((g) => g !== key && !(CLASH[key] || []).includes(g))].slice(0, 3);
    t.goals = next; t.main = next[0]; t.second = next[1] || '';
    if (!t.start) t.start = today();
    save();
    note('Your training now follows your goal: ' + goalName(dir) + '.');
  }
  function wrapSet() {
    if (typeof c537 !== 'object' || !c537 || typeof c537.set !== 'function' || c537.set.fix578) return;
    const baseSet = c537.set;
    c537.set = function (k) {
      const had = ((S.train537 && S.train537.goals) || []).slice();
      const r = baseSet.apply(this, arguments);
      if (k === 'goal' || k === 'main') dropRemoved(had);
      if (!syncing && (k === 'goal' || k === 'main')) { syncing = true; try { foodFollowsTraining(); } finally { syncing = false; } }
      return r;
    };
    c537.set.fix578 = true;
  }
  wrapSet();
  if (typeof saveGoal518 === 'function') {
    const baseSave = saveGoal518;
    window.saveGoal518 = saveGoal518 = function () {
      const before = S.goal518 && S.goal518.dir, goal0 = S.profile.goal;
      const r = baseSave.apply(this, arguments);
      if (S.goal518 && S.goal518.dir !== before) { cleanGoal(before, goal0); save(); render(); }
      try {
        if (!syncing && S.goal518 && S.goal518.dir !== before) { syncing = true; try { trainingFollowsFood(); } finally { syncing = false; } render(); }
      } catch (x) { /* ignore */ }
      return r;
    };
  }
  window.fitfix578 = { blockedOld, foodFollowsTraining, trainingFollowsFood, TO_DIR, TO_TRAIN };
})();
