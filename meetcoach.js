/* 7.36.0 Meet your coach.
   Tapping a coach opens a window with their card: who they are, how they train and how they eat, in their own recorded
   voice (the orientation clips 01 to 03, about 30 to 45 seconds) with the same points on screen. In setup the tap also
   chooses them, so the window says Selected, and so does the page behind it. Change coach uses the same window.
   The words on screen are a summary of the recording and of the rules each coach plans by (coachrules.js), not a transcript. */
(function () {
  'use strict';
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* [who they are, training, food] */
  var ABOUT = {
    Marcus: ['A bodybuilding gym owner from Brooklyn. Every rep gets quality work, and every session gets done right.',
      'Strength and muscle building. Hard, controlled sets on the big lifts, with proper rest: 2 to 3 minutes on the heavy ones.',
      'Protein-heavy meals: chicken, beef, eggs, fish, rice and potatoes. Train hard, fuel well and keep meals practical.'],
    Rosa: ['A former weightlifting competitor from Miami who loves helping people find out how strong they can be.',
      'Strength with precise technique. Heavy lifts under control, enough rest between them, and lighter weeks when you need them.',
      'Mediterranean-style meals: fish, beans, lentils, olive oil and plenty of vegetables, with very little fried food.'],
    Mason: ['A former Canadian Armed Forces fitness instructor from Halifax. Preparation, discipline and consistency come first.',
      'Structure, conditioning and circuits, with technique and manageable effort first. Work is balanced with recovery, and nothing is rushed.',
      'Practical meals you can cook in batches: bowls, stews, soups and chili. Good preparation keeps you eating well on busy days.'],
    Adrian: ['A former track competitor from Sydney. Progress means getting stronger, moving better and being ready for the next challenge.',
      'Strength, power and conditioning, based on your experience and goals. Good movement and recovery matter as much as intensity.',
      'Meals that give you energy to train: good carbs, protein and balanced ingredients, timed around your harder sessions.'],
    Simone: ['A former competitive sprinter from Montego Bay. Good energy, good fuel, good training, and a rhythm that feels right for you.',
      'Strength and athletic conditioning, with controlled technique and time to recover, so you enjoy moving and build confidence.',
      'Caribbean-inspired meals: chicken, rice and peas, fish, plantain, beans and colourful produce.'],
    Priya: ['A movement researcher from Mumbai who helps you move with confidence and understand why your program works.',
      'Movement quality first. Controlled exercises, lowering each rep for 3 seconds, with technique before load.',
      'Balanced, plant-forward meals: lentils, chickpeas, paneer, tofu and plenty of fibre. Nothing extreme.'],
    Carlos: ['A community strength trainer from San Antonio. Fitness doesn\u2019t need to be complicated: one practical step at a time.',
      'Straightforward strength training in sessions you can manage. Build the basics, use the equipment you have, and make room for recovery.',
      'Quick, familiar meals with few ingredients: chicken, beans, rice, eggs and toast. Simple food can be satisfying and support your training.'],
    Jasmine: ['A former competitive cheerleader from Houston. Fitness should be something you look forward to, so every step gets celebrated.',
      'Upbeat, moderate workouts with plenty of variety. Small wins add up and build confidence, with no pressure.',
      'Colourful, fun food with bold flavours, in balanced meals you actually like. Treats are part of the plan.'],
    Kenji: ['A martial arts and mobility teacher from Kyoto. Strength grows from patience, balance and awareness, with no need to rush.',
      'Controlled movement, breathing and mobility. Comfortable technique and the right resistance: strength begins with control.',
      'Balanced meals inspired by Japanese cooking: rice, fish, tofu and vegetables, with few fried or creamy dishes.'],
    Leah: ['A former gymnast and yoga teacher from Victoria. Space for strength, mobility and confidence, guided by how your body feels.',
      'Gentle resistance work, mobility and controlled movement. Stability and flexibility build gradually, and recovery is part of the routine.',
      'Plant-forward meals, light on red meat: beans, grains, nuts, vegetables and other foods you enjoy.']
  };
  var CLIP = ['01-intro', '02-training-philosophy', '03-nutrition-philosophy'], HEAD = ['Who they are', 'How they train', 'How they eat'];
  var now = null; // {st, look, mode, at, going}

  function name(st, l) { return character58(st, l)[0]; }
  function first(st, l) { return name(st, l).split(' ')[0]; }
  function draft() { return safe(function () { var s = setup596(); return s && !s.completed ? s.draft : null; }, null); }
  function inSetup() { return !!(draft() && document.querySelector('.orientation-shell .roster5171')); }
  /* In setup: the coach they tapped, or null while it's still the one the app starts with. */
  function chosen() { var d = draft(); return d && d.met736 ? +d.coach : null; }
  function isActive(st, l) { return safe(function () { return activeCoach() === st && avatarChoice(coachPrefs(), st) === l; }, false); }

  /* ---------- the window ---------- */
  function body(st, l, mode) {
    var c = character58(st, l), n = first(st, l), a = ABOUT[n] || [c[2], '', ''], ph = safe(function () { return coachPlan740.PHIL[st]; }, null) || {};
    var sel = mode !== 'look', why = safe(function () { return coachPick750.rank().filter(function (r) { return r.st === st; })[0].why[0]; }, '');
    var more = (why ? '<p><b>For you:</b> ' + E(why) + '</p>' : '') + (ph.recover ? '<p><b>Recovery:</b> ' + E(ph.recover) + '</p>' : '') + (ph.check ? '<p><b>Checking progress:</b> ' + E(ph.check) + '</p>' : '');
    var src = safe(function () { return coachPortraits[st][l]; }, '');
    return '<div class="mc736" data-coach="' + (4 * st + l) + '">' +
      '<div class="mc-card' + (sel ? ' on' : '') + '">' + (src ? '<img src="' + E(src) + '" alt="' + E(c[0]) + '">' : '') +
      '<div>' + (sel ? '<span class="mc-sel" role="status">\u2713 Selected</span>' : '') + '<h2>' + E(c[0]) + '</h2><small>' + E(coachStyles[st][0]) + ' \u00b7 ' + E(c[1]) + '</small><em>\u201c' + E(c[3]) + '\u201d</em></div></div>' +
      '<button type="button" class="mc-play" onclick="meetCoach736.play()"></button>' +
      '<div class="mc-parts">' + HEAD.map(function (h, i) { return '<button type="button" data-part="' + i + '" onclick="meetCoach736.play(' + i + ')" aria-label="Hear: ' + h + '"><b>' + h + '</b><span>' + E(a[i]) + '</span></button>'; }).join('') + '</div>' +
      '<p class="mc-first">Your diet, allergies and budget always come first.</p>' +
      (more ? '<details class="mc-more"><summary>More about ' + E(n) + '</summary>' + more + '</details>' : '') +
      '<div class="mc-acts">' + (mode === 'look'
        ? '<button type="button" class="wide" onclick="meetCoach736.choose()">Choose ' + E(n) + '</button><button type="button" class="alt wide" onclick="closeSheet517()">Keep looking</button>'
        : mode === 'setup'
          ? '<button type="button" class="wide" onclick="meetCoach736.go()">Continue with ' + E(n) + '</button><button type="button" class="alt wide" onclick="meetCoach736.others()">Other coaches</button>'
          : '<button type="button" class="wide" onclick="closeSheet517()">Done</button>') + '</div>' +
      '<small class="mc-note">Fictional coach with an AI-generated voice. The career history is invented.</small></div>';
  }
  function open(st, l, mode, speak) {
    hush(); now = { st: st, look: l, mode: mode, at: -1, going: false };
    sheet517(body(st, l, mode));
    var p = document.querySelector('#sheet517 .panel517'); if (p) { p.setAttribute('aria-label', name(st, l)); p.scrollTop = 0; }
    paint(); if (speak) play();
  }

  /* ---------- the voice ---------- */
  function url(i) { var n = coachName514(now.st, now.look); return clipUrl514(folder514(n), 'orientation-' + n.split(' ')[0].toLowerCase() + '-' + CLIP[i]); }
  function paint(note) {
    var r = document.querySelector('#sheet517 .mc736'); if (!r || !now) return;
    var b = r.querySelector('.mc-play'), n = E(first(now.st, now.look));
    b.innerHTML = now.going ? '<i class="pa"></i>Pause' : now.held ? '<i></i>Carry on' : '<i></i>Hear ' + n + '\u2019s approach';
    if (note) b.insertAdjacentHTML('beforeend', '<small>' + E(note) + '</small>');
    r.querySelectorAll('[data-part]').forEach(function (x) { var on = !!(now.going || now.held) && +x.dataset.part === now.at; x.classList.toggle('on', on); });
  }
  function hush() { if (now && (now.going || now.held)) { now.going = now.held = false; safe(function () { stopVoice513(); }); } }
  function play(from) {
    if (!now) return;
    if (from === undefined && now.going) { now.going = false; now.held = true; try { player513.pause(); } catch (e) {} return paint(); }
    if (from === undefined && now.held && now.cut && now.turn === voiceTurn513) { now.going = true; now.held = now.cut = false; try { player513.src = silent513; player513.play().catch(function () {}); } catch (e) {} return paint(); } // 7.55.2 the part below starts again
    if (from === undefined && now.held && now.turn === voiceTurn513) { now.going = true; now.held = false; var her = now; player513.play().catch(function (e) { if (now !== her || (e && e.name === 'AbortError')) return; now.going = false; now.held = true; paint(); }); return paint(); } // 7.37.0 AbortError only means the next recording took over: holding there left the introduction stuck
    safe(function () { cancelSecretaryAudio(); });
    stopVoice513();
    var me = now, turn = me.turn = voiceTurn513; me.going = true; me.held = me.cut = false; me.at = from || 0; paint();
    try { player513.src = silent513; player513.play().catch(function () {}); } catch (e) {} // keeps the tap's permission while the clip loads
    (async function () {
      try {
        for (var i = me.at; i < CLIP.length; i++) {
          var b = await clipBlob514(url(i)); if (turn !== voiceTurn513 || now !== me) return;
          while (me.held) { await new Promise(function (r) { setTimeout(r, 200); }); if (turn !== voiceTurn513 || now !== me) return; }
          me.at = i; paint(); show(i);
          for (;;) {
            try { await playClip513(b, turn, null); break; } catch (e) {
              // 7.55.2 Pause tapped just as a recording starts: wait for Carry on, don't give up on the introduction
              if (!(e && e.name === 'AbortError' && me.held && turn === voiceTurn513 && now === me)) throw e;
              me.cut = true; while (me.held) { await new Promise(function (r) { setTimeout(r, 100); }); if (turn !== voiceTurn513 || now !== me) return; }
            }
          }
          if (turn !== voiceTurn513 || now !== me) return;
        }
        me.going = false; me.at = -1; paint();
      } catch (e) {
        if (turn !== voiceTurn513 || now !== me) return;
        me.going = me.held = false; me.at = -1; paint(e && e.name === 'NotAllowedError' ? '' : 'The recording isn\u2019t available right now. You can read it below.');
      }
    })();
  }
  function show(i) { safe(function () { var x = document.querySelector('#sheet517 .mc736 [data-part="' + i + '"]'); if (x) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); }
  /* Closing the window stops the voice. */
  var close0 = closeSheet517;
  window.closeSheet517 = closeSheet517 = function () { hush(); now = null; return close0.apply(this, arguments); };
  var sheet0 = sheet517;
  window.sheet517 = sheet517 = function (h) { if (now && String(h).indexOf('mc736') < 0) { hush(); now = null; } return sheet0.apply(this, arguments); };

  /* ---------- setup ---------- */
  window.pickCoach530 = pickCoach530 = function (st, l) {
    setupField596('coach', 4 * st + l); draft().met736 = true; save(); render();
    open(st, l, 'setup', draft().secretaryMode !== 'text');
  };
  function to(sel) { var e = document.querySelector(sel); if (e) window.scrollTo({ top: Math.max(0, e.getBoundingClientRect().top + scrollY - 70), behavior: 'smooth' }); }
  function go() { closeSheet517(); to('.mc-strip'); }
  function others() { closeSheet517(); to('.orientation-shell .roster5171'); }
  if (typeof roster597 === 'function') {
    var roster0 = roster597;
    window.roster597 = roster597 = function (d) {
      var h = roster0.apply(this, arguments);
      return safe(function () {
        var i = +d.coach, st = Math.floor(i / 4), l = i % 4, met = !!d.met736, src = coachPortraits[st][l];
        var strip = '<div class="mc-strip' + (met ? ' on' : '') + '"><img src="' + E(src) + '" alt=""><div>' + (met ? '<span class="mc-sel">\u2713 Selected</span>' : '<small>Your coach unless you choose another</small>') + '<b>' + E(name(st, l)) + '</b><small>' + E(coachStyles[st][0]) + '</small></div>' +
          '<button type="button" class="alt" onclick="pickCoach530(' + st + ',' + l + ')">' + (met ? 'Hear again' : 'Meet') + '</button></div>';
        h = h.replace('<p class="muted">Tap a coach to hear their catchphrase.</p>', '<p class="muted">Tap a coach to meet them and hear how they train and eat.</p>' + strip);
        return met ? h : h.replace('class="grid roster5171"', 'class="grid roster5171 mc-none"'); // the tag on the photo waits for a real choice
      }, h);
    };
  }
  safe(function () { setupTips597[0] = 'Tap a coach to meet them and hear how they train and eat. The one marked Selected is yours, and you can change your mind any time.'; });

  /* ---------- Change coach ---------- */
  function look(st, l) { previewSelection(st, l); open(st, l, isActive(st, l) ? 'mine' : 'look', false); }
  function choose() {
    var n = now; if (!n) return;
    previewCoach = n.st; previewLook = n.look; confirmCoachSelection();
  }
  var confirm0 = confirmCoachSelection;
  window.confirmCoachSelection = confirmCoachSelection = function () {
    var st = previewCoach == null ? activeCoach() : previewCoach, l = previewLook == null ? avatarChoice(coachPrefs(), st) : previewLook, r = confirm0.apply(this, arguments);
    if (isActive(st, l)) open(st, l, 'mine', false);
    return r;
  };
  /* "Hear this coach" on that page used to play the catchphrase; it now opens the whole introduction. */
  function meetPreview() { var st = previewCoach == null ? activeCoach() : previewCoach, l = previewLook == null ? avatarChoice(coachPrefs(), st) : previewLook; open(st, l, isActive(st, l) ? 'mine' : 'look', true); }
  if (typeof avatarPanel === 'function') {
    var panel0 = avatarPanel;
    window.avatarPanel = avatarPanel = function () { 
      var h = String(panel0.apply(this, arguments)).replace(/onclick="previewVoice582\(\)"/g, 'onclick="meetCoach736.preview()"'), at = h.indexOf('Meet the coaches</h3>');
      return at < 0 ? h : h.slice(0, at) + h.slice(at).replace(/onclick="previewSelection\(/g, 'onclick="meetCoach736.look('); // tapping a person introduces them
    };
  }
  /* "Change coach or look" at the Front Desk and in Settings went to Coach but left the picker closed inside Manage coach. */
  if (typeof openCoachAppearance === 'function') {
    var openLook0 = openCoachAppearance;
    window.openCoachAppearance = openCoachAppearance = function () {
      var r = openLook0.apply(this, arguments), tries = 0;
      (function bring() { // the page is rearranged a moment after it is drawn, so look again until the picker is there
        if (tab !== 'Coach' || document.querySelector('#sheet517 .mc736')) return;
        var p = document.getElementById('rdCP-manage'), a = document.getElementById('coachAppearance');
        if (!a || !p) { if (tries++ < 12) setTimeout(bring, 40); return; }
        if (p.hidden) redesign596.cpanel('manage');
        for (var e = a.parentElement; e && e.id !== 'app'; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true;
        if (!a.offsetHeight) { if (tries++ < 12) setTimeout(bring, 40); return; }
        window.scrollTo(0, Math.max(0, a.getBoundingClientRect().top + scrollY - 12));
      })();
      return r;
    };
  }

  window.meetCoach736 = { open: open, play: play, choose: choose, go: go, others: others, look: look, preview: meetPreview, chosen: chosen, ABOUT: ABOUT, state: function () { return now; } };
})();
