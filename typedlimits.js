/* MyFit 6.8.6: typed limitations count.
   Before this, a typed note like "lower back pain" changed nothing: only ankle words and a few
   "no overhead / no jumping" phrases were read. Ticking the box worked, typing didn't.
   Now body areas in the note are read too, so the workout avoids the same exercises as ticking
   the box would. "No knee problems" or "knees are fine" don't count, and "back" only counts with
   a pain word ("back pain", "bad back", "lower back"), so "coming back to the gym" doesn't.
   The note under the text box says what MyFit picked up, so nothing happens silently. */
(function () {
  'use strict';
  if (typeof noteRestrictions !== 'function') return;
  var E = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NEG = /\b(no|not|never|without|zero|none)\b[^.,;]{0,20}$/i;
  var FINE = /^[^.,;]{0,20}\b(fine|ok|okay|good|healthy|healed|great|strong)\b/i;
  var AREAS = [
    ['back', 'lower back', /\b(lower[- ]back|low[- ]back|lumbar|back (?:pain|injury|issues?|problems?|spasms?|surgery)|(?:bad|sore|hurt|injured|weak|herniated) back|herniated|bulging disc|slipped disc|sciatica|spinal fusion)\b/i],
    ['knee', 'knees', /\b(knees?|acl|mcl|meniscus|patella|patellar)\b/i],
    ['hip', 'hips', /\b(hips?|hip replacement)\b(?!\s*(?:thrusts?|bridges?|hinges?|flexor stretch))/i],
    ['shoulder', 'shoulders', /\b(shoulders?|rotator cuff|frozen shoulder|labrum)\b/i],
    ['wrist', 'wrists', /\b(wrists?|carpal tunnel)\b/i],
    ['neck', 'neck', /\b(neck|cervical|whiplash)\b/i]
  ];
  function areas(text) {
    var t = String(text || ''), out = [];
    AREAS.forEach(function (a) {
      var re = new RegExp(a[2].source, 'ig'), m, hit = false;
      while (!hit && (m = re.exec(t))) {
        var before = t.slice(Math.max(0, m.index - 30), m.index), after = t.slice(m.index + m[0].length, m.index + m[0].length + 25);
        if (NEG.test(before) || FINE.test(after)) continue;
        hit = true;
      }
      if (hit) out.push(a[0]);
    });
    return out;
  }
  var base = noteRestrictions;
  window.noteRestrictions = noteRestrictions = function (text) {
    var r = base.apply(this, arguments) || [];
    areas(text).forEach(function (k) { if (r.indexOf(k) < 0) r.push(k); });
    return r;
  };
  function label(keys) {
    return keys.map(function (k) { for (var i = 0; i < AREAS.length; i++) if (AREAS[i][0] === k) return AREAS[i][1]; return k; });
  }
  function say(ta) {
    var keys = areas(ta.value), ticked = [];
    try { ticked = (S.profile.trainingEquipment || {}).restrictions || []; } catch (e) {}
    var box = ta.parentNode.querySelector('.tl686');
    if (!box) { box = document.createElement('small'); box.className = 'tl686'; ta.insertAdjacentElement('afterend', box); }
    box.textContent = keys.length ? 'From your note, workouts will go easy on your ' + label(keys).join(', ') + '. Tick the box above to choose how much.' : '';
    box.hidden = !keys.length;
  }
  function enhance() {
    var ta = document.getElementById('trainingNotes'); if (!ta) return;
    if (!ta.dataset.tl686) { ta.dataset.tl686 = '1'; ta.addEventListener('input', function () { say(ta); }); }
    say(ta);
  }
  if (typeof render === 'function') {
    var r0 = render;
    window.render = render = function () { var x = r0.apply(this, arguments); try { enhance(); } catch (e) {} return x; };
  }
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'trainingNotes') say(e.target); });
  window.typedlimits686 = { areas: areas };
})();
