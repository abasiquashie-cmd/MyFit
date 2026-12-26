// MyFit 5.66.0: a bigger "Injuries and limits" picker.
// New areas swap only the exercises that load that area (by severity). The older areas keep
// their gentle plan. Conditions that need a doctor use a gentle plan or pause suggestions.
(function () {
  'use strict';
  const RISKY = /barbell|jump|sprint|burpee|plyo|weighted|snatch|clean|\bdips?\b|deadlift|bulgarian|pistol|box|\bhop|skater|max/i;
  // area: [label, all, heavy]
  const A = {
    upperback: ['Upper back', /\brow|pulldown|pull-?up|chin-?up|face pull|rear delt|reverse fly|shrug|prone [tyw]|snow angel|superman|deadlift/i, /barbell row|deadlift|weighted|pull-?up|chin-?up|shrug|t-?bar/i],
    chest: ['Chest', /bench|chest|push-?up|\bfly\b|\bflyes?\b|\bpec|\bdips?\b|incline|floor press|svend/i, /barbell bench|bench press|\bdips?\b|incline press|weighted/i],
    elbow: ['Elbow', /curl|triceps|pushdown|skull|\bdips?\b|close-grip|hammer|extension(?!.*leg)/i, /barbell|skull|\bdips?\b|close-grip|weighted/i],
    core: ['Abs or core', /crunch|sit-?up|plank|mountain climber|dead bug|bird dog|leg raise|russian|twist|bicycle|v-?up|hollow|woodchop|ab wheel|toe touch/i, /russian|weighted|v-?up|hollow|leg raise|sit-?up|ab wheel|woodchop/i],
    groin: ['Groin or inner thigh', /lateral|side lunge|sumo|adduct|cossack|abduct|butterfly|frog|90\/90|curtsy|skater|split squat|bulgarian|\bwide\b/i, /sumo|cossack|skater|bulgarian|side lunge|weighted/i],
    quad: ['Front thigh', /squat|lunge|leg press|leg extension|step-?up|jump|sprint|\brun|bulgarian|wall sit|pistol|quad/i, /barbell|bulgarian|pistol|jump|sprint|leg press|weighted|deep/i],
    hamstring: ['Hamstring', /deadlift|romanian|hamstring|good morning|swing|sprint|walking lunge|bridge|hip thrust|walkout/i, /barbell|deadlift|romanian|good morning|swing|sprint|weighted/i],
    calf: ['Shin or calf', /calf|jump|skip|\brun|sprint|\bhop|burpee|jog|brisk walk|stair|step-?up|jumping jack|rope/i, /jump|sprint|burpee|\bhop|skip|rope|weighted|plyo/i]
  };
  const GROUPS = [
    ['HEAD AND UPPER BODY', ['neck', 'shoulder', 'upperback', 'chest', 'elbow', 'wrist']],
    ['CORE AND HIPS', ['core', 'back', 'hip', 'groin']],
    ['LEGS', ['quad', 'hamstring', 'knee', 'calf', 'ankle']]
  ];
  const COND = {
    cond_preg: 'Pregnant or postpartum', cond_surgery: 'Recent surgery', cond_heart: 'Heart or blood pressure',
    cond_arthritis: 'Arthritis', cond_osteo: 'Osteoporosis'
  };
  const GENTLE = {
    cond_preg: /crunch|sit-?up|plank|mountain climber|prone|v-?up|bicycle|russian|hollow|leg raise|burpee|jump|sprint|plyo|barbell|\bbench|floor press|twist/i,
    cond_heart: /jump|sprint|burpee|plyo|barbell|snatch|clean|hiit|max|heavy|overhead press/i,
    cond_arthritis: /jump|sprint|burpee|plyo|box|\bhop|skater|bulgarian|pistol|deep|\brun/i,
    cond_osteo: /jump|sprint|burpee|plyo|\bhop|crunch|sit-?up|twist|russian|v-?up|bicycle|toe touch|barbell back squat|good morning/i
  };
  const MOVES = {
    deepsquat: ['Avoid deep squats and lunges', /squat|lunge|leg press|pistol|sissy|step-?down/i],
    grip: ['Avoid heavy gripping', /barbell|deadlift|\brow|pull-?up|chin-?up|farmer|carry|hang|kettlebell|\bswing/i]
  };
  const st = document.createElement('style');
  st.textContent = '.lim65{display:flex;flex-wrap:wrap;align-items:center;gap:6px;grid-column:1/-1}.lim65 label{flex:1 1 150px}.lim65 select{flex:1 1 150px;font-size:16px;min-height:44px;border-radius:12px;background:var(--k-26362d,#26362d);color:var(--k-eef6ee,#eef6ee);border:1px solid var(--k-365044,#365044);padding:6px 10px}.lim65-grid{display:grid;grid-template-columns:1fr;gap:4px}.lim65-grid label{min-height:44px;display:flex;align-items:center;gap:8px}.lim65-h{margin:16px 0 6px;font-size:13px;letter-spacing:.08em;color:var(--k-a5ef91,#a5ef91)}';
  document.head.appendChild(st);
  const NEWKEYS = new Set([...Object.keys(A), ...Object.keys(COND)]);
  // names, so saved gyms keep the new choices
  try {
    bodyAreaLimits.wrist = 'Wrist or hand';
    Object.keys(MOVES).forEach((k) => { gymRestrictions[k] = MOVES[k][0]; });
    Object.keys(A).forEach((k) => { movementLimitNames[k] = A[k][0]; });
    Object.keys(COND).forEach((k) => { movementLimitNames[k] = COND[k]; });
    Object.assign(movementLimitNames, gymRestrictions, bodyAreaLimits);
  } catch (x) { console.warn('limits names', x); }

  function sev(key) {
    let s = null; try { s = (S.limits65 || {})[key]; } catch (x) { /* none */ }
    return s === 'sore' || s === 'avoid' ? s : 'heavy';
  }
  function blocked(name, key) {
    const [, all, heavy] = A[key], s = sev(key);
    if (s === 'avoid') return all.test(name);
    if (s === 'heavy') return heavy.test(name) || (all.test(name) && RISKY.test(name));
    return all.test(name) && RISKY.test(name);
  }
  if (typeof gymAllows === 'function') {
    const base = gymAllows;
    window.gymAllows = gymAllows = function (name, restrictions) {
      const r = Array.isArray(restrictions) ? restrictions : [];
      const old = r.filter((k) => !NEWKEYS.has(k) && !MOVES[k]);
      if (r.includes('cond_surgery') && !old.includes('hold')) old.push('hold');
      if (!base(name, old)) return false;
      const n = String(name || '');
      for (const k of r) {
        if (A[k] && blocked(n, k)) return false;
        if (GENTLE[k] && GENTLE[k].test(n)) return false;
        if (MOVES[k] && MOVES[k][1].test(n)) return false;
      }
      return true;
    };
  }
  window.setLimit65 = function (key, val) {
    try { S.limits65 = { ...(S.limits65 || {}), [key]: val }; save(); } catch (x) { /* ignore */ }
  };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function areaRow(key, label, on, draft, newArea) {
    const chk = '<label><input type="checkbox" data-training-restriction value="' + key + '" style="width:auto" ' + (on ? 'checked' : '') +
      ' onchange="refreshMovementLimits(this.closest(\'details\'))' + (draft ? ';saveOrientationGymDraft()' : '') + '"> ' + esc(label) + (newArea ? '' : ' ◆') + '</label>';
    if (!newArea) return chk;
    const s = sev(key), opt = (v, t) => '<option value="' + v + '"' + (s === v ? ' selected' : '') + '>' + t + '</option>';
    return '<div class="lim65">' + chk + '<select data-limit65="' + key + '" aria-label="How limited is ' + esc(label) + '" ' + (on ? '' : 'hidden') +
      ' onchange="setLimit65(\'' + key + '\',this.value)">' + opt('sore', 'A little sore') + opt('heavy', 'Avoid heavy') + opt('avoid', 'Avoid completely') + '</select></div>';
  }
  function picker(e, t) {
    const rs = (e && e.restrictions) || [], on = (k) => rs.includes(k);
    const names = movementLimitNames;
    const sum = rs.filter((k) => bodyAreaLimits[k] || A[k] || COND[k]).map((k) => names[k]).join(', ');
    const groups = GROUPS.map(([g, keys]) => '<h4 class="lim65-h">' + g + '</h4><div class="lim65-grid">' +
      keys.map((k) => areaRow(k, A[k] ? A[k][0] : bodyAreaLimits[k], on(k), t, !!A[k])).join('') + '</div>').join('');
    const cond = '<h4 class="lim65-h">TALK TO YOUR DOCTOR FIRST</h4><div class="lim65-grid">' + Object.keys(COND).map((k) =>
      '<label><input type="checkbox" data-training-restriction value="' + k + '" style="width:auto" ' + (on(k) ? 'checked' : '') +
      ' onchange="refreshMovementLimits(this.closest(\'details\'))' + (t ? ';saveOrientationGymDraft()' : '') + '"> ' + esc(COND[k]) + '</label>').join('') +
      '<label><input type="checkbox" data-training-restriction value="hold" style="width:auto" ' + (on('hold') ? 'checked' : '') +
      ' onchange="refreshMovementLimits(this.closest(\'details\'))' + (t ? ';saveOrientationGymDraft()' : '') + '"> ' + esc(bodyAreaLimits.hold) + '</label></div>' +
      '<p><small>Conditions use a gentle plan, and "recent surgery" or "unsure" pauses automatic workout suggestions. Please check with your doctor before training.</small></p>';
    return '<details><summary>Injuries and limits<span data-limits-summary>' + (sum ? ' · ' + esc(sum) : '') + '</span></summary>' +
      '<p>Tap every area that bothers you. This is general guidance, not medical advice. If it hurts, stop and see a doctor.</p>' + groups + cond +
      '<p><small>◆ These areas use a gentle plan with fewer exercises. The others swap only the moves that load that area, based on how limited you pick.</small></p></details>';
  }
  window.movementLimitPicker = movementLimitPicker = picker;
  window.refreshMovementLimits = refreshMovementLimits = function (d) {
    if (!d) return;
    const names = movementLimitNames;
    const t = [...d.querySelectorAll('[data-training-restriction]:checked')].map((x) => names[x.value]).filter(Boolean);
    const s = d.querySelector('[data-limits-summary]'); if (s) s.textContent = t.length ? ' · ' + t.join(', ') : '';
    d.querySelectorAll('[data-limit65]').forEach((sel) => {
      const c = d.querySelector('[data-training-restriction][value="' + sel.dataset.limit65 + '"]');
      sel.hidden = !(c && c.checked);
    });
  };
})();
