// MyFit 5.81.0: optional smart coach chat. Hidden until voices.js has ai:{server}. Falls back to the built-in keyword answers.
(function () {
  'use strict';
  var cfg = function () { return (window.MYFIT_VOICES || {}).ai || {}; };
  var st = function () { return (S.ai81 = S.ai81 || {}); };
  var enabled = function () { return !!cfg().server; };
  var pending = '';
  function banner(html) { return '<div class="msg522" style="border:2px solid var(--k-e8d36a,#e8d36a);background:var(--k-2a2a14,#2a2a14);color:var(--k-f2f7f3,#f2f7f3);font-size:17px">' + html + '</div>'; }
  function ctx() {
    var c = {};
    try { c.name = firstName520() || ''; } catch (e) {}
    try { c.goal = (S.profile || {}).goal || ''; } catch (e) {}
    try { var w = workout(), mx = window.fitfix579 && fitfix579.mix && fitfix579.mix(today(), w); c.today = w === 'rest' && !mx ? 'recovery day' : ((mx && mx.title) || names[w] || w) + ', about ' + ((window.fuller539 && fuller539.minutes && fuller539.minutes(w)) || sessionMinutes516() || 45) + ' min'; var how = window.coachChat760 && coachChat760.state(); if (how) c.today += ': ' + how; } catch (e) {} // 7.60.1
    try { c.food = status527(); } catch (e) {}
    try { c.allergies = allergyList516().concat(avoidList516()).join(', '); } catch (e) {}
    try { c.limits = Object.entries(S.limits65 || {}).filter(function (p) { return p[1] && p[1] !== 'ok'; }).map(function (p) { return p[0] + ':' + p[1]; }).join(', '); } catch (e) {}
    return c;
  }
  function coachInfo() {
    var o = {};
    try { var a = activeCoach(), ch = character58(); o = { name: ch[0], city: ch[1], bio: ch[2], motto: ch[3], lines: [ch[4], ch[5], ch[6]].join(' | '), style: (coachStyles[a] || [])[0] }; } catch (e) {}
    try { if (window.coachTongue761) o.talk = coachTongue761.level(); } catch (e) {} // 7.61.0 1 clean, 2 mild, 3 strong
    return o;
  }
  function show(note) {
    var a = []; try { a = acts527(null); } catch (e) {}
    chatShell522((note || '') + chatBody527(chatLog527, a, false));
    setTimeout(function () { var i = document.querySelector('#sheet517 .chatin527 input'); if (i) i.focus(); }, 50);
  }
  window.aiShow81 = function () { show(); };
  function optIn(text) {
    pending = text;
    chatShell522('<div class="ask760"><h3>Turn on smart chat?</h3><p>Your coach answers in their own words, up to 10 times a day.</p><p><b>Sent with each question:</b> your first name, goal, coach, injuries, allergies, foods you avoid, today\'s workout and whether it\'s done, calories and protein left, and your last few messages.</p><p><b>Not sent:</b> your logs. Your coach asks before using a short summary. Your body weight and photos are never sent.</p><p>It goes through our server to Anthropic, the company whose AI writes the answers. Our server doesn\'t save your chats.</p><p>Your coach is a character, not a doctor. For pain or health problems, see a professional.</p><button type="button" class="ask760-yes" onclick="aiChoose81(true)">Turn on smart chat</button><button type="button" class="ask760-no" onclick="aiChoose81(false)">Not now (keep simple answers)</button></div>');
    var c = document.querySelector('#sheet517 .chatin527'); if (c) c.style.display = 'none';
  }
  window.aiChoose81 = function (on) {
    st().on = !!on; save();
    var t = pending; pending = '';
    if (on && t) { var f = document.querySelector('#sheet517 .chatin527 input'); if (f) f.value = ''; send(t); }
    else if (t) { var r = reply527(t); chatLog527.push([1, t], [0, r.text]); show(); }
    else show();
  };
  window.aiToggle81 = function () { st().on = !st().on; save(); show(banner(st().on ? 'Smart chat is on.' : 'Smart chat is off. Simple answers only.')); };
  function fallback(t, note) { var r = reply527(t); chatLog527.push([0, r.text]); while (chatLog527.length > 6) chatLog527.shift(); show(note ? banner(note) : ''); }
  function send(t) {
    chatLog527.push([1, t]); while (chatLog527.length > 6) chatLog527.shift();
    show(banner('Thinking…'));
    var s = st(); if (!s.id) { s.id = 'i' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); save(); }
    var know = window.coachChat760, msgs = (know ? know.toSend(chatLog527) : chatLog527).map(function (m) { return { r: m[0] ? 'u' : 'a', t: m[1] }; });
    var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 22000);
    fetch(cfg().server.replace(/\/$/, '') + '/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: s.id, coach: coachInfo(), ctx: know && +s.v >= 2 ? Object.assign(ctx(), { about: know.about() }) : ctx(), msgs: msgs }), signal: ctl.signal })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        clearTimeout(to);
        if (d && (d.text || d.limit)) s.v = +d.v || 1; // 2: the server can use the summary, so the coach may ask for it
        if (d && d.text) { chatLog527.push([0, d.text]); while (chatLog527.length > 6) chatLog527.shift(); if (typeof d.left === 'number') { s.left = d.left; s.day = today(); save(); } show(d.left === 0 ? banner('That was your last smart answer for today. Simple answers still work.') : ''); }
        else if (d && d.limit) fallback(t, d.limit === 'user' ? 'That is 10 smart answers for today. They reset tomorrow. Here is a simple answer:' : 'Smart chat is busy today. Here is a simple answer:');
        else fallback(t, 'Smart chat could not answer. Here is a simple answer:');
      })
      .catch(function () { clearTimeout(to); fallback(t, navigator.onLine ? 'Smart chat could not answer. Here is a simple answer:' : 'No connection. Here is a simple answer:'); });
  }
  var orig = window.chatSend527;
  window.chatSend527 = function (f) {
    if (!enabled() || typeof orig !== 'function') return orig(f);
    var t = String(f.q.value || '').trim(); if (!t) return false;
    f.q.value = '';
    var s = st(), know = window.coachChat760;
    if (know && know.own(t)) { orig({ q: { value: t } }); return false; } // 7.60.0 about their own logs: answered on the phone
    if (s.on === undefined) { optIn(t); return false; }
    if (!s.on || !navigator.onLine) return orig({ q: { value: t } }) , false;
    if (know && know.must()) { know.open(function () { send(t); }); return false; }
    send(t); return false;
  };
  var ob = window.chatBody527;
  window.chatBody527 = function (e, t, a) {
    var h = ob(e, t, a);
    if (enabled() && st().on !== undefined) {
      var left = (st().day === today() && typeof st().left === 'number') ? ' (' + st().left + ' left today)' : '';
      h += '<div class="chips522"><button class="alt" style="font-size:16px" onclick="aiToggle81()">Smart chat: ' + (st().on ? 'On' + left : 'Off') + ' · tap to switch</button>' + (window.coachChat760 ? coachChat760.chip() : '') + '</div>';
    }
    return h;
  };
})();
