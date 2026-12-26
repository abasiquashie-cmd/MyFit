/* MyFit 5.79.0 plan fixes, part 2 (audit Dec 13, approved by Abasi).
   1. Reps follow the training goal first, with a nudge toward the coach's style
      (strength = fewer heavy reps, muscle = middle, fat loss / health = higher). Small moves never go below 8.
   2. Coach meals lean to higher-protein dishes when a dish is far below the protein target,
      only swapping to dishes the person likes as much (meal preferences), at a similar cost and size.
   3. Cardio and stretch days from the weekly mix show as the day's workout with a Start button.
   4. Knee extensions count as front-thigh moves. Gym members on gentle coaches get machines
      instead of chair squats and wall push-ups. Coached plans only; self-serve is untouched. */
(function () {
  'use strict';
  if (window.fitfix579) return;
  const RANGES = { // [main lifts, smaller moves]
    strong: [[3, 6], [6, 10]], sport: [[4, 6], [6, 10]], muscle: [[6, 10], [8, 12]], recomp: [[6, 10], [8, 12]],
    fat: [[8, 12], [10, 15]], heart: [[8, 12], [12, 15]], endure: [[8, 12], [12, 15]], age: [[8, 12], [10, 15]],
    flex: [[8, 12], [10, 15]], pain: [[8, 12], [10, 15]]
  };
  const NUM = /^\d+(?:[–-]\d+)?$/;
  const HIGH594 = /face pull|pull-?apart|prone [tyw] raise|reverse snow angel/i;
  const SMALL594 = /lateral raise|rear delt|reverse fly|band chest fly|abduct/i;
  const BW594 = /^(bodyweight squat|chair squat|air squat|glute bridge|single-leg glute bridge|reverse lunge|walking lunge|split squat|step-?up|wall sit)$/i;
  const LOAD594 = /dumbbell|barbell|kettlebell|goblet|band|cable|machine|smith|weighted/i;
  const ISO = /curl|raise|extension|\bfly\b|flyes?|kickback|pushdown|face pull|calf|shrug|crunch|pull-?apart|abduct|adduct|straightening|wrist|bird dog|dead bug/i;
  const COMPOUND = /squat|deadlift|bench|press|\brow\b|pull-?up|chin-?up|lunge|hip thrust|leg press|pulldown|\bdips?\b|step-?up|thrust|clean|carry|push-?up/i;
  const safe = (f, d) => { try { return f(); } catch (x) { return d; } };
  const goalKey = () => safe(() => { const t = S.train537 || {}; return t.main || (t.goals || [])[0] || ''; }, '');
  const level = () => safe(() => (S.train537 || {}).level || ((+S.profile.activity >= 1.55) ? 'some' : 'beginner'), 'beginner');
  const coach = () => safe(() => window.__coachrules61 && window.__coachrules61.who(), null);
  const realGym = () => safe(() => { const g = trainingEquipment(); return g.location === 'gym' || ['legPress', 'machines', 'cable', 'pulldown'].filter((k) => g.gear.includes(k)).length >= 2; }, false);
  const hasGear = (k) => safe(() => trainingEquipment().gear.includes(k), false);

  /* ---------- 1 + 4: reps by goal, gentle coaches in a real gym ---------- */
  const GYM_SWAP = [ // [easy home move, gear needed, gym move]
    ['Chair squat', 'legPress', 'Leg press'], ['Bodyweight squat', 'legPress', 'Leg press'],
    ['Wall push-up', 'machines', 'Machine chest press'], ['Wall push-up', 'dumbbells', 'Dumbbell bench press'],
    ['Resistance band row', 'cable', 'Cable row'], ['Band row', 'cable', 'Cable row'],
    ['Standing band leg curl', 'legCurl', 'Seated hamstring curl'], ['Band knee extension', 'legExtension', 'Leg extension'],
    ['Band pulldown', 'pulldown', 'Lat pulldown']
  ];
  function gymSwap(name, used, rs) {
    if (!realGym()) return name;
    for (const [from, need, to] of GYM_SWAP) {
      if (from.toLowerCase() !== name.toLowerCase() || !hasGear(need) || used.has(to)) continue;
      if (safe(() => gymAllows(to, rs), false)) return to;
    }
    return name;
  }
  function blend(g, c) {
    if (!c) return g.slice();
    const lo = Math.round(0.7 * g[0] + 0.3 * c[0]), hi = Math.max(lo + 2, Math.round(0.7 * g[1] + 0.3 * c[1]));
    return [lo, hi];
  }
  if (typeof exerciseList === 'function') {
    const base = exerciseList;
    window.exerciseList = exerciseList = function (day) {
      const res = base.apply(this, arguments);
      try {
        if (!Array.isArray(res) || day === 'rest' || day === 'mobility' || /^ss\d/.test(String(day))) return res;
        const g = RANGES[goalKey()], c = coach(), L = level();
        const rs = safe(() => effectiveGymRestrictions(trainingEquipment()), []);
        const used = new Set(res.map((r) => String(r).split('|')[0]));
        // 5.94.0 one version of a move per session: a seated or lying copy of a move already
        // in the list (added by a body-area limit or a time filler) is dropped
        const fam = (n) => String(n).toLowerCase().replace(/^(seated|lying|standing|machine)\s+/, '');
        const seen = new Set();
        const list = res.filter((r) => { const p = String(r).split('|'); if (p.length < 3 || !/^\d/.test(p[2])) return true; const f = fam(p[0]); if (seen.has(f)) return false; seen.add(f); return true; });
        // 6.8.7 only the session's first main lift gets the heavy range; back-off sets sit between,
        // and the other compound moves (leg press, rows, pulldowns, dumbbell presses) get the moderate range
        const first = list.findIndex((r) => { const p = String(r).split('|'); return p.length >= 3 && NUM.test(p[2]) && !ISO.test(p[0]) && COMPOUND.test(p[0]); });
        return list.map((row, idx) => {
          const p = String(row).split('|'); if (p.length < 3) return row;
          const swapped = gymSwap(p[0], used, rs);
          if (swapped !== p[0]) { used.add(swapped); p[0] = swapped; }
          const reps = p[2];
          if (!g || !NUM.test(reps) || +reps.split(/[–-]/).pop() >= 20) return p.join('|');
          const backoff = /back-off sets$/i.test(p[0]);
          const iso = ISO.test(p[0]), main = !iso && COMPOUND.test(p[0]) && (idx === first || backoff);
          let rg = blend(g[main ? 0 : 1], c && c.r && c.r.reps && c.r.reps[main ? 0 : 1]);
          if (backoff) rg = [rg[1], rg[1] + 3]; // lighter than the top sets: 3–6 work sets, 6–9 back-off
          if (L === 'beginner') rg = [Math.max(rg[0], 8), Math.max(rg[1], 12)];
          else if (L === 'some' && main) rg = [Math.max(rg[0], 5), Math.max(rg[1], 8)];
          if (iso) rg = [Math.max(rg[0], 8), Math.max(rg[1], 12)];
          else if (!main) rg = COMPOUND.test(p[0]) && L !== 'beginner' && /^(strong|sport)$/.test(goalKey()) ? [6, 10] : [Math.max(rg[0], 8), Math.max(rg[1], 12)]; // 6.8.7 second compound lifts: 6–10 for strength goals
          // 5.94.0 small shoulder and upper-back moves work best with lighter weight and more reps,
          // and an unloaded squat or bridge is too easy at 8–12
          if (HIGH594.test(p[0])) rg = [Math.max(rg[0], 15), Math.max(rg[1], 20)];
          else if (SMALL594.test(p[0])) rg = [Math.max(rg[0], 12), Math.max(rg[1], 15)];
          else if (BW594.test(p[0]) && !LOAD594.test(p[0])) rg = L === 'beginner' ? [Math.max(rg[0], 12), Math.max(rg[1], 15)] : [Math.max(rg[0], 15), Math.max(rg[1], 20)];
          p[2] = rg[0] + '–' + rg[1];
          return p.join('|');
        });
      } catch (x) { return res; }
    };
  }

  /* ---------- 4: knee extension is a front-thigh move ---------- */
  if (typeof gymAllows === 'function') {
    const base = gymAllows;
    window.gymAllows = gymAllows = function (name, rs) {
      const ok = base.apply(this, arguments);
      try {
        if (ok && Array.isArray(rs) && rs.includes('quad') && /knee extension|knee straightening/i.test(name)) {
          const s = (S.limits65 || {}).quad;
          if (s !== 'sore') return false;
        }
      } catch (x) { /* keep */ }
      return ok;
    };
  }

  /* ---------- 2: protein-aware coach meals ---------- */
  const SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
  if (typeof planned === 'function') {
    const base = planned, memo = new Map();
    let busy = false;
    const tot = (r, sl) => safe(() => totals(recipeItems(r, sl, true)), [0, 0, 0, 0]);
    const share = (t) => 4 * t[1] / Math.max(1, t[0]);
    const rank = (r, sl) => safe(() => window.mealPreferences.rank(r, sl), 0);
    const cost = (r, sl) => safe(() => recipeCost516(r, sl), 0);
    const hash = (s) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
    window.planned = planned = function (d, slot) {
      const res = base.apply(this, arguments);
      if (busy || !res || !res.r || !d || !SLOTS.includes(slot)) return res;
      try {
        if (S.self543 && S.self543.food) return res;
        if (S.manualPlan && S.manualPlan[d + '|' + slot]) return res;
        const tg = targets(), want = 4 * tg[1] / Math.max(1, tg[0]);
        const t0 = tot(res.r, slot), s0 = share(t0);
        if (s0 >= want - 0.07) return res;
        const key = [d, slot, res.i, tg.join(','), JSON.stringify(S.prep && S.prep.likes || '')].join('|');
        if (memo.has(key)) { const i = memo.get(key); return i == null ? res : { ...res, r: recipes[i], i }; }
        busy = true;
        let others;
        try { others = new Set(SLOTS.filter((s) => s !== slot).map((s) => safe(() => { const o = base(d, s); return o && o.r[1]; }, ''))); }
        finally { busy = false; }
        const r0 = rank(res.r, slot), c0 = cost(res.r, slot);
        const list = picks(slot).filter((x) => x.i !== res.i && !others.has(x.r[1]) && rank(x.r, slot) >= r0)
          .map((x) => ({ x, t: tot(x.r, slot) }))
          .filter((o) => o.t[0] >= t0[0] * 0.75 && o.t[0] <= t0[0] * 1.3 && share(o.t) >= Math.min(want - 0.04, s0 + 0.1)
            && (!c0 || cost(o.x.r, slot) <= c0 * 1.35 + 1))
          .map((o) => ({ ...o, sc: safe(() => coachMealPreference(o.x.r, o.t), 0) + 120 * share(o.t) }))
          .sort((a, b) => b.sc - a.sc).slice(0, 6);
        if (!list.length) { memo.set(key, null); return res; }
        const pick = list[hash(d + slot) % list.length].x;
        memo.set(key, pick.i);
        return { ...res, r: pick.r, i: pick.i };
      } catch (x) { busy = false; return res; }
    };
  }

  /* ---------- 3: cardio and stretch days are the day's workout ---------- */
  function planDay(d) {
    return safe(() => {
      const dow = new Date(d + 'T12:00:00Z').getUTCDay(), i = (dow + 6) % 7;
      const p = c537._t.weekPlan().plan.find((x) => x.i === i);
      return p && (p.main === 'C' || p.main === 'M') ? p : null;
    }, null);
  }
  /* Today's cardio or stretch session from the weekly mix, as the Workout tab shows it (5.91.2).
     Shared with the Today card and the coach so they name, time and start the same session. */
  function mix(d, w) {
    return safe(() => {
      if (S.self543 && S.self543.wk) return null;
      d = d || today();
      if (w == null) w = workout();
      if (w !== 'rest' && w !== 'mobility') return null;
      const p = planDay(d); if (!p) return null;
      const cardio = p.main === 'C';
      return {
        title: cardio ? p.title : 'Stretch and mobility', min: p.min, cardio, plan: p,
        start: () => { try { if (cardio) c537.start(p.act, p.min); else c537.stretch(p.st && p.st.id || p.flow); } catch (x) { /* none */ } }
      };
    }, null);
  }
  /* The name for a day's session: the weekly-mix session on cardio and stretch days, else the usual day name. */
  window.dayName5912 = (t, d) => { const m = mix(d || today(), t); return m ? m.title : (typeof names !== 'undefined' && names[t]) || t; };
  function startMix() { const m = safe(() => mix(today(), schedule()[(new Date().getDay() + 6) % 7]), null); if (m) m.start(); else if (typeof dashboardStart === 'function') dashboardStart(); }
  function decorate() {
    try {
      if (typeof tab === 'undefined' || tab !== 'Workout') return;
      if (S.self543 && S.self543.wk) return;
      const card = document.querySelector('.wo-today .wo-card');
      if (!card || card.querySelector('.ff579')) return;
      const d = typeof day === 'function' ? day() : today(), w = safe(() => workout(), '');
      if (w !== 'rest' && w !== 'mobility') return;
      const m = mix(d, w); if (!m) return;
      const p = m.plan, cardio = m.cardio;
      const h = card.querySelector('.wo-day'), sub = card.querySelector('.wo-sub'), btn = card.querySelector('.wo-start');
      if (h) h.textContent = m.title;
      if (sub) { sub.textContent = 'From your weekly mix · ' + p.min + ' min'; sub.dataset.base = sub.textContent; }
      const go = document.createElement('button');
      go.className = 'wo-start ff579';
      go.textContent = 'Start ' + (cardio ? String(p.title).split(' · ')[0].toLowerCase() : 'stretching') + ' · ' + p.min + ' min';
      go.onclick = m.start;
      if (btn) {
        btn.parentNode.insertBefore(go, btn);
        btn.classList.add('alt');
        btn.style.cssText += ';margin-top:8px;background:transparent;border:1px solid var(--k-a5ef91,#a5ef91);color:var(--k-e9f3ec,#e9f3ec)';
        if (cardio && w === 'mobility') btn.textContent = 'Easy mobility moves instead';
        else if (!cardio && /min/.test(btn.textContent)) btn.textContent = 'Shorter: ' + btn.textContent;
      } else card.appendChild(go);
    } catch (x) { /* never break the page */ }
  }
  let tm = 0;
  const app = document.getElementById('app');
  if (app && window.MutationObserver) new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(decorate, 60); }).observe(app, { childList: true, subtree: true });
  window.fitfix579 = { RANGES, planDay, decorate, mix, startMix };
})();
