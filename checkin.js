/* MyFit 6.9.3 - One daily check-in.
   There were three: the Coach tab's mood buttons, Today's "Training readiness" form (sleep, energy,
   soreness, pain) and the check-in sheet (sleep, energy, mood, aches, steps). Every button now opens
   the sheet. Saving it still fills the readiness record, and its mood now also feeds the coach's
   voice follow-ups, so nothing that used the old answers loses them. */
(function () {
  'use strict';
  var safe = function (f, d) { try { return f(); } catch (e) { return d; } };
  var E = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ENERGY = ['Drained', 'Low', 'OK', 'Good', 'Great'];
  var MOOD = { Low: 'low', Stressed: 'stressed', Happy: 'ready' };

  function today_() { return safe(function () { return S.checkin518[today()]; }, null); }
  function summary() {
    var c = today_(); if (!c) return '';
    return [c.sleep != null ? c.sleep + ' h sleep' : '', ENERGY[c.energy - 1] ? ENERGY[c.energy - 1].toLowerCase() + ' energy' : '',
      c.mood ? c.mood.toLowerCase() + ' mood' : '', c.ache === 'Pain' || c.ache === 'Sore' ? (c.ache === 'Pain' ? 'pain' : 'sore') + (c.where && c.where.length && window.sore759 ? ' (' + sore759.words(c.where) + ')' : '') : c.ache === 'No' ? 'no aches' : '']
      .filter(Boolean).join(' \u00b7 ');
  }
  function open() { if (typeof checkSheet518 === 'function') checkSheet518(); }

  /* Mood from the sheet also feeds the coach's voice follow-ups. */
  if (typeof saveCheck518 === 'function') {
    var save0 = saveCheck518;
    window.saveCheck518 = saveCheck518 = function () {
      safe(function () {
        var c = ci518, v = Number(c.energy) === 1 ? 'exhausted' : MOOD[c.mood];
        var p = coachPrefs(), k = String(character58()[0] || '').split(' ')[0].toLowerCase();
        if (v && k) { p.moodByCoach = Object.assign({}, p.moodByCoach); p.moodByCoach[k] = { value: v, date: today() }; }
      });
      return save0.apply(this, arguments);
    };
  }

  /* Today's old readiness form becomes the check-in's result and a button to the sheet. */
  if (typeof recoveryPanel === 'function') {
    window.recoveryPanel = recoveryPanel = function () {
      var r = safe(function () { return S.recovery ? S.recovery[today()] : null; }, null), t = safe(function () { return recoveryAdvice(r); }, 'baseline');
      var n = { baseline: 'Check in for today\u2019s training guidance.', stop: 'Avoid movements that cause pain. Seek medical advice for new, severe or persistent symptoms.', recover: 'Consider rest or gentle pain-free movement today. Do not make up missed volume.', light: 'Consider fewer sets or lighter loads; keep effort comfortable.', normal: 'Follow your planned session if you feel well. Progress only with good technique.' }[t];
      var s = summary();
      return '<section class="ci693"><h3>Daily check-in</h3><p class="ci693-sum">' + E(s ? 'Today: ' + s : 'Sleep, energy, mood and aches. All optional.') + '</p>' +
        '<p>' + E(n) + '</p><button class="' + (s ? 'alt ' : '') + 'wide" onclick="checkin693.open()">' + (s ? 'Update check-in' : 'Check in') + '</button></section>';
    };
  }

  /* Coach tab card: the button opens the sheet; the card shows today's answers. */
  function coachCard() {
    var card = document.querySelector('#app .rd-checkin'); if (!card) return;
    var meta = card.querySelector('.rd-meta'), btn = card.querySelector('button.rd-secondary'), s = summary();
    var h3 = card.querySelector('h3'); if (h3) h3.textContent = s ? 'Today\u2019s check-in' : 'How do you feel?'; // 7.61.0
    if (meta) meta.textContent = s || 'Sleep, energy, mood and aches';
    if (btn) { btn.setAttribute('onclick', 'checkin693.open()'); btn.textContent = s ? 'Update' : 'Check in'; }
  }
  if (typeof render === 'function') {
    var r0 = render;
    window.render = render = function () { var x = r0.apply(this, arguments); safe(coachCard); setTimeout(function () { safe(coachCard); }, 0); setTimeout(function () { safe(coachCard); }, 450); return x; };
  }
  document.head.insertAdjacentHTML('beforeend', '<style>.ci693 h3{margin:0 0 4px}.ci693 p{margin:0 0 8px}.ci693-sum{color:var(--rd-accent,var(--k-a5ef91,#a5ef91));font-weight:600}.faces518 button.on,.faces518 button.on small{color:var(--k-142019,#142019)!important}</style>');
  window.checkin693 = { open: open, summary: summary };
})();
