/* MyFit 6.8.7: warm-up sets worked out from today's weight.
   The old advice was the same for everyone: "an empty bar for 10, then 5 at about 60%". For a 315 lb squat that
   jumps from 45 to 190 to 315. Now, before the first set of a barbell lift, the live workout lists warm-up steps
   from the weight in the box: the bar for 10, then about 40%, 60% and 80% for 5, 3 and 1, rounded to 5 lb, with
   steps that are too close together dropped. Changing the weight updates the steps.
   6.9.5: machines and dumbbells get warm-ups too, and warm-up sets can be logged (kept apart from work sets). */
(function () {
  'use strict';
  var BAR = 45;
  var LIFT = /(^barbell|back squat|front squat|^deadlift|sumo deadlift|trap bar deadlift|bench press|overhead press|^barbell row|pendlay row)/i;
  /* 6.9.5 machines and dumbbells: two lighter sets, about 50% for 10 and 75% for 5 */
  function steps(W, other) {
    W = +W || 0;
    if (other) {
      if (W < 30) return [];
      var o = [];
      [[0.5, 10], [0.75, 5]].forEach(function (s) { var w = Math.round(W * s[0] / 5) * 5; if (w >= 5 && W - w >= 5 && !o.some(function (x) { return x[0] === w; })) o.push([w, s[1]]); });
      return o;
    }
    if (W < 75) return [];
    var out = [[BAR, 10]];
    [[0.4, 5], [0.6, 3], [0.8, 1]].forEach(function (s) {
      var w = Math.round(W * s[0] / 5) * 5, prev = out[out.length - 1][0];
      if (w <= BAR || w - prev < 20 || W - w < 15) return;
      out.push([w, s[1]]);
    });
    return out;
  }
  function text(W) {
    var s = steps(W);
    return s.map(function (x) { return (x[0] === BAR ? 'Bar' : x[0] + ' lb') + ' \u00d7 ' + x[1]; }).join(' \u00b7 ');
  }
  function html(W) {
    return steps(W).map(function (x) { return '<span>' + (x[0] === BAR ? 'Bar' : x[0] + ' lb') + ' \u00d7 ' + x[1] + '</span>'; }).join('<i> \u00b7 </i>');
  }
  /* 6.9.1 plate calculator: what goes on each side of a 45 lb bar */
  var PLATES = [45, 35, 25, 10, 5, 2.5];
  function plates(W) {
    W = +W || 0; if (W <= BAR) return W === BAR ? [] : null;
    var side = (W - BAR) / 2, out = [];
    PLATES.forEach(function (p) { while (side >= p - 1e-9) { out.push(p); side -= p; } });
    return side > 0.01 ? null : out;
  }
  function plateText(W) {
    var p = plates(W); if (p === null) return '';
    if (!p.length) return 'Empty bar';
    var big = p.filter(function (x) { return x === 45; }).length, rest = p.filter(function (x) { return x !== 45; });
    return 'Each side: ' + (big ? big + (big > 1 ? ' plates' : ' plate') : '') + (big && rest.length ? ' + ' : '') + (rest.length ? rest.join(' + ') + ' lb' : ''); // 7.26.0 a plate is 45 lb
  }
  function drawPlates(p, name, load) {
    var box = p.querySelector('.pl691'), W = load ? +load.value : 0;
    var want = name && isBar(name) && W >= BAR;
    if (!want) { if (box) box.remove(); return; }
    var t = plateText(W) || 'Round to the nearest 5 lb to load this with standard plates';
    if (!box) { box = document.createElement('div'); box.className = 'pl691'; }
    var host = load.closest('.wo-pair') || load.closest('label');
    if (host && host.nextElementSibling !== box) host.after(box);
    if (box.textContent !== t) box.textContent = t;
  }
  function logged(name) {
    try { var d = today(); return ((S.setDetails && S.setDetails[d + '|' + name]) || []).length; } catch (e) { return 0; }
  }
  /* 6.9.5 warm-up sets can be logged: one tap on a suggested set, or the weight and reps in the boxes.
     They're kept apart from work sets (S.warmup693), so they never count toward sets, volume or targets. */
  function key(name) { try { return today() + '|' + name; } catch (e) { return '|' + name; } }
  function wlist(name) { try { return (S.warmup693 && S.warmup693[key(name)]) || []; } catch (e) { return []; } }
  function wsave(name, list) { S.warmup693 = S.warmup693 || {}; if (list.length) S.warmup693[key(name)] = list; else delete S.warmup693[key(name)]; try { save(); } catch (e) { } }
  function isBar(name) { return (LIFT.test(name) && !/dumbbell|smith|machine/i.test(name)) || !!(window.liveQuick725 && liveQuick725.bar(name)); } // 7.26.0 every barbell move, by its equipment
  function lbl(w, name) { return w === BAR && isBar(name) ? 'Bar' : w ? w + ' lb' : 'Bodyweight'; } // 7.53.1 45 lb is only the bar on a barbell lift, not two dumbbells
  function own(name) { return !!(window.liveQuick725 && liveQuick725.body(name)); }
  /* 7.37.0 a box jump warms up on a lower box, saved as `height` with no load */
  function kind(name) { return measure737.kind(name); }
  function jump(name) { return kind(name) === 'box'; }
  function one(name, w, r) { return measure737.save(name, [{ load: w, reps: r }])[0]; }
  function amt(x) { return measure737.num(x); }
  function cnt(x) { return measure737.reps(x); }
  function show(x, name) { return x.height || x.assist != null || x.dist ? measure737.line(x) : lbl(x.load, name) + ' \u00d7 ' + x.reps; }
  /* on an assisted machine a warm-up has more help, and on a sled it's a lighter push over the same distance */
  function plan(name, W, r) {
    var k = kind(name); if (k === 'box') return boxJump737.warm(W);
    if (k === 'help') return [[W + 30, 5]];
    if (own(name)) return W > 0 ? [[0, 5]] : []; // 7.53.1 weighted pull-ups and dips warm up without the weight
    if (k === 'sled') return W >= 40 ? [[Math.round(W / 20) * 10, Math.min(20, r || 20)]] : [];
    return !W && isBar(name) ? [[BAR, 10]] : steps(W, !isBar(name)); // 7.26.0 the empty bar is always a warm-up
  }
  function effort(name, w, W) { try { return own(name) ? liveQuick725.warm(measure737.lifted({}) + w, measure737.lifted({}) + W) : kind(name) === 'help' ? liveQuick725.warm(measure737.lifted({ assist: w }), measure737.lifted({ assist: W })) : liveQuick725.warm(w, W); } catch (e) { return null; } }
  function toggle(name, w, r) {
    var l = wlist(name).slice(), i = -1;
    l.forEach(function (x, k) { if (amt(x) === w && cnt(x) === r) i = k; });
    if (i >= 0) l.splice(i, 1); else { l.push(one(name, w, r)); if (window.changeover754 && changeover754.on()) changeover754.ready(); } // you've arrived
    wsave(name, l); draw();
  }
  /* 7.54.0 for the step-by-step warm-up (warmstep.js) */
  function add(name, w, r) { var l = wlist(name).slice(); l.push(one(name, w, r)); wsave(name, l); draw(); }
  function drop(name) { wsave(name, wlist(name).slice(0, -1)); draw(); }
  function logBoxes(name) {
    var L = document.getElementById('entryLoad'), R = document.getElementById('entryReps');
    var w = L && L.value !== '' ? +L.value : 0, r = R && R.value !== '' ? +R.value : 0;
    if (!(r >= 1 && r <= 100) || !(w >= 0 && w <= 2000) || (jump(name) && !w)) { var n = document.querySelector('#app .wu687 .wu693-msg'); if (n) n.textContent = 'Enter the warm-up ' + (jump(name) ? 'height' : kind(name) === 'help' ? 'help' : 'weight') + ' and ' + (kind(name) === 'sled' ? 'distance' : 'reps') + ' in the boxes first.'; return; }
    var l = wlist(name).slice(); l.push(one(name, w, r)); wsave(name, l); draw();
  }
  function draw() {
    var p = document.querySelector('#app #entryPanel'); if (!p || p.querySelector('#entryCount')) return; // 7.37.0 today's warm-ups don't belong on a past workout
    var name = typeof entryExercise !== 'undefined' ? entryExercise : '';
    try { drawPlates(p, name, document.getElementById('entryLoad')); } catch (e) { }
    var box = p.querySelector('.wu687');
    var load = document.getElementById('entryLoad');
    var done = wlist(name), started = logged(name);
    var after = window.liftplan690 && kind(name) === 'help' && liftplan690.aid(name); // assisted sets after your own pull-ups: you're warm
    var want = name && load && !/back-off/i.test(name) && !after && (!started || done.length);
    if (!want) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('div'); box.className = 'wu687'; }
    // right above the weight and reps boxes (other layers redraw parts of the panel, so check each time)
    var host = (load && (load.closest('.wo-pair') || load.closest('label'))) || p.querySelector('.wo-live');
    var fold = p.querySelector('.lq-warm'); // 7.25.0 folded in the quick-tap screen
    if (fold) { if (box.parentNode !== fold) fold.append(box); }
    else if (host && host.parentNode) { if (host.previousElementSibling !== box) host.parentNode.insertBefore(box, host); }
    else if (!box.parentNode) p.insertBefore(box, p.firstChild);
    var E = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var h;
    if (started) {
      h = '<b>Warm-ups</b> <small>logged, not counted as work sets</small><div>' + done.map(function (x) { return '<span>' + show(x, name) + '</span>'; }).join('<i> \u00b7 </i>') + '</div>';
    } else {
      var W = load ? +load.value : 0, J = jump(name), K = kind(name), rb = document.getElementById('entryReps'), sug = load && load.value === '' && K ? [] : plan(name, W, rb ? +rb.value : 0);
      // 7.25.0 the coach's effort for each warm-up (livequick.js); none when coaching yourself
      var aims = sug.map(function (x) { return effort(name, x[0], W); }).filter(Boolean);
      var eff = function (w) { var a = effort(name, w, W); return a ? ' <small>effort ' + a.n + '</small>' : ''; };
      var span = aims.length ? aims[0].n === aims[aims.length - 1].n ? aims[0].n + '' : aims[0].n + ' to ' + aims[aims.length - 1].n : '';
      if (box.dataset.effort !== span) box.dataset.effort = span;
      var chips = sug.map(function (x) { var on = done.some(function (d) { return amt(d) === x[0] && cnt(d) === x[1]; }); return '<button type="button" class="wu693' + (on ? ' on' : '') + '" data-w="' + x[0] + '" data-r="' + x[1] + '" aria-pressed="' + on + '">' + (on ? '\u2713 ' : '') + show(one(name, x[0], x[1]), name) + eff(x[0]) + '</button>'; });
      done.forEach(function (d) { if (!sug.some(function (x) { return x[0] === amt(d) && x[1] === cnt(d); })) chips.push('<button type="button" class="wu693 on" data-w="' + amt(d) + '" data-r="' + cnt(d) + '" aria-pressed="true">\u2713 ' + show(d, name) + '</button>'); });
      h = '<b>Warm-up sets</b> <small>tap one when you\u2019ve done it \u00b7 they don\u2019t count as your sets</small>' +
        (aims.length ? '<p class="wu725"><b>' + E(aims[0].who) + ':</b> ' + E(aims[0].say) + '</p>' : '') +
        (chips.length ? '<div class="wu693-row">' + chips.join('') + '</div>' : '<div>' + (J ? W ? 'Low enough to start without warm-up jumps.' : 'Pick today\u2019s box height below to see your warm-up jumps.' : K === 'help' ? 'Enter today\u2019s machine help below to see your warm-up set.' : K === 'sled' && load && load.value !== '' ? 'Light enough to start without a warm-up set.' : own(name) && !W ? 'Do a few easy reps first, well short of your best.' : W ? 'Light enough to start without warm-up sets.' : 'Enter today\u2019s working weight below to see your warm-up sets.') + '</div>') +
        '<button type="button" class="wu693-own">+ Log the ' + (J ? 'height' : K === 'help' ? 'help' : 'weight') + ' and ' + (K === 'sled' ? 'distance' : 'reps') + ' below as a warm-up</button><small class="wu693-msg"></small>' +
        (sug.length ? '<small>Rest a little between them, then start your first real set.</small>' : '');
    }
    box.dataset.name = name;
    if (box.innerHTML !== h) box.innerHTML = h;
    if (load && !load.dataset.wu687) { load.dataset.wu687 = '1'; load.addEventListener('input', draw); }
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target; if (!t || !t.closest) return;
    var box = t.closest('.wu687'); if (!box) return;
    var name = box.dataset.name || ''; if (!name) return;
    var c = t.closest('button.wu693'); if (c) { toggle(name, +c.dataset.w, +c.dataset.r); return; }
    if (t.closest('button.wu693-own')) logBoxes(name);
  });
  if (typeof render === 'function') {
    var r0 = render;
    window.render = render = function () { var x = r0.apply(this, arguments); try { draw(); } catch (e) { } return x; };
  }
  /* The live panel redraws parts of itself without the main render, so follow its changes too. */
  var queued = false;
  function soon() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; try { draw(); } catch (e) { } }); }
  try { new MutationObserver(function () { if (document.getElementById('entryPanel')) soon(); }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true }); } catch (e) { }
  var st = document.createElement('style');
  st.textContent = '.wu687{background:var(--k-1a251f,#1a251f);border:1px solid var(--k-3a5545,#3a5545);border-left:4px solid var(--k-f5a83a,#f5a83a);border-radius:14px;padding:10px 12px;margin:8px 0 10px;color:var(--k-e8f0ea,#e8f0ea);font-size:15px;line-height:1.45}' +
    '.wu693-row{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.wu687 button.wu693{margin:0;min-height:40px;padding:6px 12px;border-radius:999px;background:var(--k-25342b,#25342b);color:var(--k-a5ef91,#a5ef91);border:1px solid var(--k-3a5545,#3a5545);font-weight:700;width:auto}.wu687 button.wu693.on{background:var(--k-a5ef91,#a5ef91);color:var(--k-142019,#142019);border-color:var(--k-a5ef91,#a5ef91)}' +
    '.wu687 button.wu693-own{background:none;border:0;color:var(--k-a5ef91,#a5ef91);padding:4px 0;margin:2px 0;min-height:0;width:auto;font-size:14px;text-decoration:underline}.wu693-msg{display:block;color:var(--k-ffd27a,#ffd27a)}.wu693-msg:empty{display:none}' +
    '.wu687 p.wu725{margin:6px 0;font-size:16px;color:var(--k-dfeae2,#dfeae2)}.wu687 .wu725 b{color:var(--k-a5ef91,#a5ef91)}.wu693 small{font-weight:400;opacity:.85}.wu687 b{color:var(--k-ffffff,#fff)}.wu687>small{color:var(--k-a6b9ad,#a6b9ad);margin-left:6px}.wu687 div{font-weight:700;color:var(--k-a5ef91,#a5ef91);margin:4px 0}.wu687 div span{white-space:nowrap}.wu687 div i{font-style:normal;color:var(--k-6f8a78,#6f8a78)}.wu687 div+small{display:block;color:var(--k-a6b9ad,#a6b9ad);margin:0}';
  document.head.appendChild(st);
  var st2 = document.createElement('style');
  st2.textContent = '.pl691{color:var(--k-a5ef91,#a5ef91);font-weight:700;font-size:15px;margin:-2px 0 10px}';
  document.head.appendChild(st2);
  window.warmup687 = { plan: plan, effort: effort, add: add, drop: drop, show: function (w, r, name) { return show(one(name, w, r), name); }, steps: steps, text: text, draw: draw, warmups: wlist, plates: plates, plateText: plateText };
})();
