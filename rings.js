// MyFit 5.65.0: tap a Dashboard ring for details, and clearer "Injuries and limits" wording.
(function () {
  'use strict';
  const e = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function sheetOpen() { const s = document.getElementById('sheet517'); return !!(s && !s.hidden && s.innerHTML); }
  function open(html) { try { sheet517(html); } catch (x) { /* sheet helper missing */ } }
  function foodBlock() {
    const d = today(), t = targets(), a = totals((S.meals[d] || []).flatMap((m) => m.items));
    const left = Math.round(t[0] - a[0]);
    return '<h2>Calories</h2><p><b>' + Math.round(a[0]) + '</b> eaten of ' + Math.round(t[0]) + ' kcal · ' +
      (left >= 0 ? left + ' left' : Math.abs(left) + ' over') + '</p>' + bars(a.map(Math.round), t.map(Math.round)) +
      '<p><small>Values are estimates. Targets come from Goals &amp; targets at the Front Desk.</small></p>' +
      '<div class="grid"><button onclick="closeSheet517();dashboardFood(\'text\')">Log food</button>' +
      '<button class="alt" onclick="closeSheet517();openMainTab(\'Food\')">See Food log</button></div>';
  }
  function trainBlock() {
    const d = today(), day = schedule()[(new Date(d + 'T12:00:00').getDay() + 6) % 7], list = exerciseList(day), st = trainingStatus(S, d, list);
    const rows = !(st && st.target) ? '' : list.map((x) => { const p = String(x).split('|'); return '<div class="line"><span>' + e(p[0]) + '<br><small>' + e(p[1] || '') + ' × ' + e(p[2] || '') + '</small></span><b>' + loggedSetCount(S, d + '|' + p[0]) + ' saved</b></div>'; }).join('');
    const head = st && st.target ? '<p><b>' + st.done + '</b> of ' + st.target + ' planned sets saved today</p>' : '<p>No strength sets are planned today. Cardio, stretch and rest days are not counted by this ring.</p>';
    return '<h2>Training</h2>' + head + rows + '<p><small>The ring counts planned strength sets only. Timed activities are not included.</small></p>' +
      '<div class="grid"><button onclick="closeSheet517();dashboardStart()">Start workout</button><button class="alt" onclick="closeSheet517();openMainTab(\'Workout\')">Open Workout</button></div>';
  }
  function waterBlock() {
    const w = waterToday(), g = waterGoal();
    return '<h2>Hydration</h2><p><b>' + (w / 1000).toFixed(2) + ' L</b> of ' + g / 1000 + ' L today</p>' +
      '<progress value="' + Math.min(w, g) + '" max="' + g + '" style="width:100%;accent-color:var(--k-65bdf5,#65bdf5)" aria-label="Water today"></progress>' +
      '<div class="grid"><button class="alt" ' + (w === 0 ? 'disabled' : '') + ' onclick="ring65Water(-250)">− 250 ml</button><button onclick="ring65Water(250)">+ 250 ml</button></div>' +
      '<label>Daily water target (ml)<input id="waterGoal" type="number" min="250" max="10000" value="' + g + '"></label>' +
      '<button class="alt wide" onclick="ring65Target()">Save target</button>' +
      '<p><small>2 L is an editable starting target, not a medical recommendation.</small></p>';
  }
  window.ring65Water = function (n) { waterChange(n); open(waterBlock()); };
  window.ring65Target = function () { const before = waterGoal(); waterTarget(); if (waterGoal() !== before || sheetOpen()) open(waterBlock()); };
  window.dashToggle = function (name) {
    try {
      dashDetail = '';
      open(name === 'Calories' ? foodBlock() : name === 'Training' ? trainBlock() : waterBlock());
    } catch (x) { console.warn('ring details', x); }
  };
  // Injuries and limits: same picker, clearer words.
  if (typeof movementLimitPicker === 'function') {
    const base = movementLimitPicker;
    window.movementLimitPicker = movementLimitPicker = function () {
      return base.apply(this, arguments)
        .replace('Body areas or conditions', 'Injuries and limits')
        .replace('<p>Select all that apply.', '<p>Tap where you have an injury or a limit. Your coach swaps moves that load those areas. This is general guidance, not medical advice. If it hurts, stop and see a doctor. Select all that apply.');
    };
  }
})();
