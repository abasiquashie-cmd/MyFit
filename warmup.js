/* MyFit 6.8.7: warm-up sets worked out from today's weight.
   The old advice was the same for everyone: "an empty bar for 10, then 5 at about 60%". For a 315 lb squat that
   jumps from 45 to 190 to 315. Now, before the first set of a barbell lift, the live workout lists warm-up steps
   from the weight in the box: the bar for 10, then about 40%, 60% and 80% for 5, 3 and 1, rounded to 5 lb, with
   steps that are too close together dropped. Changing the weight updates the steps. Warm-ups aren't logged. */
(function () {
  'use strict';
  var BAR = 45;
  var LIFT = /(^barbell|back squat|front squat|^deadlift|sumo deadlift|trap bar deadlift|bench press|overhead press|^barbell row|pendlay row)/i;
  function steps(W) {
    W = +W || 0;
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
    return p.length ? 'Each side: ' + p.join(' + ') + ' lb' : 'Empty bar';
  }
  function drawPlates(p, name, load) {
    var box = p.querySelector('.pl691'), W = load ? +load.value : 0;
    var want = name && LIFT.test(name) && !/dumbbell/i.test(name) && W >= BAR;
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
  function draw() {
    var p = document.querySelector('#app #entryPanel'); if (!p) return;
    var name = typeof entryExercise !== 'undefined' ? entryExercise : '';
    try { drawPlates(p, name, document.getElementById('entryLoad')); } catch (e) { }
    var box = p.querySelector('.wu687');
    var want = name && LIFT.test(name) && !/back-off|dumbbell/i.test(name) && !logged(name);
    if (!want) { if (box) box.remove(); return; }
    var load = document.getElementById('entryLoad');
    if (!box) { box = document.createElement('div'); box.className = 'wu687'; }
    // right above the weight and reps boxes (other layers redraw parts of the panel, so check each time)
    var host = (load && (load.closest('.wo-pair') || load.closest('label'))) || p.querySelector('.wo-live');
    if (host && host.parentNode) { if (host.previousElementSibling !== box) host.parentNode.insertBefore(box, host); }
    else if (!box.parentNode) p.insertBefore(box, p.firstChild);
    var W = load ? +load.value : 0, t = html(W);
    var h = '<b>Warm-up sets</b> <small>not logged</small><div>' + (t || 'Enter today\u2019s weight below to see your warm-up sets.') + '</div>' +
      (t ? '<small>Rest about a minute between them, then start your first work set.</small>' : '');
    if (box.innerHTML !== h) box.innerHTML = h;
    if (load && !load.dataset.wu687) { load.dataset.wu687 = '1'; load.addEventListener('input', draw); }
  }
  if (typeof render === 'function') {
    var r0 = render;
    window.render = render = function () { var x = r0.apply(this, arguments); try { draw(); } catch (e) { } return x; };
  }
  /* The live panel redraws parts of itself without the main render, so follow its changes too. */
  var queued = false;
  function soon() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; try { draw(); } catch (e) { } }); }
  try { new MutationObserver(function () { if (document.getElementById('entryPanel')) soon(); }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true }); } catch (e) { }
  var st = document.createElement('style');
  st.textContent = '.wu687{background:#1a251f;border:1px solid #3a5545;border-left:4px solid #f5a83a;border-radius:14px;padding:10px 12px;margin:8px 0 10px;color:#e8f0ea;font-size:15px;line-height:1.45}' +
    '.wu687 b{color:#fff}.wu687>small{color:#a6b9ad;margin-left:6px}.wu687 div{font-weight:700;color:#a5ef91;margin:4px 0}.wu687 div span{white-space:nowrap}.wu687 div i{font-style:normal;color:#6f8a78}.wu687 div+small{display:block;color:#a6b9ad;margin:0}';
  document.head.appendChild(st);
  var st2 = document.createElement('style');
  st2.textContent = '.pl691{color:#a5ef91;font-weight:700;font-size:15px;margin:-2px 0 10px}';
  document.head.appendChild(st2);
  window.warmup687 = { steps: steps, text: text, draw: draw, plates: plates, plateText: plateText };
})();
