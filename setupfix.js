/* 7.41.0 Setup that listens.
   - Setup no longer guesses: sex, where you train and how long you have trained must be chosen before Continue.
   - My Gym saves by itself: no Save button; each tick or choice is saved a moment later and the page says so.
   (The blank starting choices, Look at the end, one-line Maya notes and gear-aware cardio live where those features are:
   app.js, looks.js, setuplite.js, features.js.) */
(function () {
  'use strict';
  var safe = function (f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } };

  /* ---------- Continue waits for the choices that used to be guessed ---------- */
  if (typeof orientationMove === 'function') {
    var move0 = orientationMove;
    window.orientationMove = orientationMove = function (dir) {
      try {
        var st = setup596(), d = st.draft;
        if (dir > 0 && !st.completed) {
          if (st.step === 3 && d.sex !== 'male' && d.sex !== 'female') return alert('Please choose the sex used for the calorie estimate. It also sets the body map in the next step.');
          if (st.step === 5) {
            if (!Object.hasOwn(trainingLocations, d.equipment || '')) return alert('Please choose where you train.');
            if (!d.level680) return alert('Please choose how long you have been training. Your coach uses it to set how hard the workouts are.');
          }
        }
      } catch (e) { }
      return move0.apply(this, arguments);
    };
  }

  /* Finishing with a blank sex would save a profile the app cannot open again, so it waits. */
  if (typeof setupFinish596 === 'function') {
    var fin0 = setupFinish596;
    window.setupFinish596 = setupFinish596 = function () {
      try { var st = setup596(); if (!st.completed && st.draft.sex !== 'male' && st.draft.sex !== 'female') return alert('Please choose the sex used for the calorie estimate (Create your profile step).'); } catch (e) { }
      return fin0.apply(this, arguments);
    };
  }

  /* ---------- My Gym saves by itself ---------- */
  var timer = 0;
  var toastT = 0;
  /* 7.41.1 the message also floats above the tab bar, so it is seen without scrolling to the bottom of the page */
  function say(t) {
    var p = document.getElementById('gymAuto741'); if (p) p.textContent = t;
    var d = document.getElementById('gymToast741');
    if (!d) { d = document.createElement('div'); d.id = 'gymToast741'; d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:92px;z-index:2147482000;background:var(--k-1b2721,#1b2721);color:var(--k-eef5ef,#eef5ef);border:2px solid var(--k-a5ef91,#a5ef91);border-radius:16px;padding:14px 18px;font-size:19px;font-weight:700;line-height:1.35;text-align:center'; document.body.appendChild(d); }
    d.textContent = t; d.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { d.hidden = true; }, /^Saving/.test(t) ? 4000 : 2500);
  }
  function save741() {
    timer = 0;
    var box = document.getElementById('trainingLocation');
    if (!box || box.closest('.orientation-shell')) return;
    try {
      var e = readGymForm(), before = S.gymRecords;
      logGymChange(e);
      if (saveProfile({ ...S.profile, trainingEquipment: e })) say('Saved \u2713 Your coach uses this from now on.');
      else { if (before === undefined) delete S.gymRecords; else S.gymRecords = before; say('Could not save. Check your phone\u2019s storage.'); }
    } catch (x) { console.warn('gym autosave', x); }
  }
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t || !t.closest || t.closest('.orientation-shell')) return;
    var sec = t.closest('section');
    if (!sec || !sec.querySelector('#trainingLocation')) return;
    if (!(t.id === 'trainingLocation' || t.hasAttribute('data-training-gear') || t.hasAttribute('data-training-restriction') || t.closest('details'))) return;
    say('Saving\u2026');
    clearTimeout(timer); timer = setTimeout(save741, 350);
  });
  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'trainingNotes' && !ev.target.closest('.orientation-shell')) { say('Saving\u2026'); clearTimeout(timer); timer = setTimeout(save741, 900); }
  });
})();
