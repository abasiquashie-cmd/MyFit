/* 7.52.0 Setup's food step: allergies first.
   The question that matters most was the last thing on the page, more than three screens down, under the budget and 40 other
   buttons. Now the page asks, in this order: food allergies (No / Yes, then which), any other food to leave out, how you eat.
   What you like, and the budget with who you cook for, wait in two pull-downs that say what is in them. Nothing was removed.
   Also here:
   - Continue asks for No or Yes when the allergy question was missed, and which foods when the answer was Yes.
   - A plain list ("mushrooms, bananas") counts as foods to leave out, and so does "can't eat" with the curly apostrophe phones
     type. Before, only "no mushrooms" and a few other phrases did, and nobody was told. The page now says what it understood. */
const foodfirst752 = (() => {
  'use strict';
  const safe = (f, d) => { try { return f(); } catch (e) { return d; } };
  const STEP = 4, open = {};
  const draft = () => setup596().draft;
  const KIND = [['', 'Everything', ''], ['vegetarian', 'Vegetarian', 'No meat or fish. Eggs and dairy are fine.'],
    ['vegan', 'Vegan', 'No meat, fish, eggs or dairy.'], ['pescatarian', 'Fish, no meat', 'Fish and seafood, but no meat.']];
  const LEAVE = [['includePork', 'No pork', false], ['glutenFree', 'Gluten-free', true], ['dairyFree', 'Dairy-free', true]];

  /* ---------- typed foods ---------- */
  const PLAIN = /^[a-z][a-z' -]*$/, OTHER = /\b(like|love|enjoy|want|prefer|more|less|need|favou?rite|high|low|lots|extra|spicy|eat|drink|i|i'm|my|we|day|days|week|cook\w*|meals?|only|mostly|sometimes|ok|okay|fine|good|please)\b/,
    SAID = /\b(no|not|avoid\w*|without|allerg\w*|intoleran\w*|can'?t|cannot|don'?t|hate|dislike)\b/;
  const tidy = t => String(t || '').toLowerCase().replace(/[\u2018\u2019]/g, "'")
    .replace(/\b(?:don'?t|do not) (?:like|want|enjoy)\b|\bnot a fan of\b|\b(?:can'?t|cannot) (?:have|stand)\b/g, 'avoid');
  /* the parts of a plain list; a sentence that says anything else is left to the wording rules */
  const plain = t => tidy(t).split(/[.;!\n]/).filter(s => !OTHER.test(s) && !SAID.test(s)).join(',').split(/,|\/|\band\b|\bor\b/)
    .map(w => w.trim()).filter(w => w.length >= 3 && PLAIN.test(w) && w.split(/\s+/).length <= 3);
  const worded = notesAvoid516;
  window.notesAvoid516 = notesAvoid516 = t => [...new Set(worded(tidy(t)).concat(...plain(t).map(w => worded('no ' + w))))].slice(0, 20);
  function understood(text) {
    const al = Object.keys(allergenWords516).filter(k => allergenWords516[k].test(text)), isAl = w => Object.values(allergenWords516).some(r => r.test(w));
    const foods = notesAvoid516(text).filter(w => !isAl(w));
    return { out: al.map(k => (allergens516.find(a => a[0] === k) || [k, k])[1].toLowerCase()).concat(foods), not: plain(text).filter(w => !isAl(w) && !worded('no ' + w).length) };
  }
  function noteText() {
    const text = String(draft().diet || '').trim(); if (text.length < 3) return '';
    const u = understood(text);
    return (u.out.length ? 'We\u2019ll leave out: ' + u.out.join(', ') + '. ' : '') + (u.not.length ? 'None of our dishes use: ' + u.not.join(', ') + '.' : '') ||
      'Saved as a note. To leave out a food, type its name, like \u201cmushrooms\u201d.';
  }

  /* ---------- the page ---------- */
  const picked = () => allergens516.filter(a => draft()['allergy516_' + a[0]]);
  const answer = () => picked().length ? 'yes' : draft().allergy752 || '';
  const kind = () => draft().vegan ? 'vegan' : draft().diet742 || '';
  const chip = (on, label, fn, role) => '<button type="button" class="ff-chip' + (on ? ' on' : '') + '" ' + (role ? 'role="radio" aria-checked' : 'aria-pressed') + '="' + !!on + '" onclick="' + fn + '">' + label + '</button>';
  function allergyHTML() {
    const v = answer(), yn = (k, w) => '<button type="button" data-v="' + k + '" class="ff-chip' + (v === k ? ' on' : '') + '" aria-pressed="' + (v === k) + '" onclick="foodfirst752.allergy(\'' + k + '\')">' + w + '</button>';
    return allergyFields516(k => draft()['allergy516_' + k], k => "setupField596('allergy516_" + k + "',this.checked);foodfirst752.redo()")
      .replace('class="allergy516"', 'class="allergy516' + (v === 'yes' ? '' : ' ff-shut') + '"')
      .replace('<legend>Ingredients to avoid</legend>', '<legend>Any food allergies?</legend><div class="ff-yn">' + yn('no', 'No') + yn('yes', 'Yes') + '</div><p class="ff-ask" role="alert" hidden></p>');
  }
  function eatHTML() {
    const k = kind(), d = draft(), say = (KIND.find(x => x[0] === k) || KIND[0])[2];
    return '<h3 id="ffEat">How do you eat?</h3><div class="ff-row" role="radiogroup" aria-labelledby="ffEat">' + KIND.map(x => chip(x[0] === k, x[1], "foodfirst752.eat('" + x[0] + "')", 1)).join('') + '</div>' +
      '<small class="ff-say" aria-live="polite"' + (say ? '' : ' hidden') + '>' + say + '</small>' +
      '<div class="ff-row" role="group" aria-label="Also leave out">' + LEAVE.map(x => chip(x[2] ? d[x[0]] : d[x[0]] === false, x[1], "foodfirst752.leave('" + x[0] + "')")).join('') + '</div>';
  }
  window.setupDietFilters = setupDietFilters = () => allergyHTML() +
    '<label class="ff-other">Anything else to leave out? (optional)<input id="ffOther" type="text" maxlength="800" placeholder="Kiwi, mushrooms" value="' + esc(String(draft().diet ?? '')) + '" oninput="setupField596(\'diet\',this.value);foodfirst752.typed()"></label>' +
    '<small class="ff-note" aria-live="polite">' + esc(noteText()) + '</small><div class="ff-eat">' + eatHTML() + '</div>';
  const likes = () => { const d = draft(), l = d.likes ?? S.prep?.likes ?? {}; return (d.usual743 || []).length + Object.values(l).reduce((n, x) => n + (Array.isArray(x) ? x.length : 0), 0); };
  const sums = { like: () => likes() ? likes() + ' picked' : 'Optional',
    cost: () => { const d = draft(), h = +d.household743 || 1; return (+d.budget > 0 ? '$' + (+d.budget).toLocaleString('en-CA') + ' a week, ' : '') + (h === 1 ? (+d.budget > 0 ? 'just me' : 'Just me') : h === 6 ? '6 or more' : h + ' people'); } };
  const fold = (id, title, body) => '<details class="ff-fold" data-ff="' + id + '"' + (open[id] ? ' open' : '') + ' ontoggle="foodfirst752.keep(this)"><summary><span>' + title + '</span><small>' + esc(sums[id]()) + '</small></summary>' + body + '</details>';
  const html0 = setupHTML596;
  window.setupHTML596 = setupHTML596 = function () {
    const s = setup596(); if (s.step !== STEP || s.showSkipSafety) return html0.apply(this, arguments);
    const at = orientationOrder.indexOf(STEP) + 1, of = orientationOrder.length, d = s.draft;
    return '<section class="orientation-shell ff752"><div class="orientation-meta"><small>Step ' + at + ' of ' + of + '</small><div class="orientation-meta"><button class="alt" onclick="setupPause596()">Stop orientation</button><button class="alt" onclick="requestSkipOrientation()">Skip orientation</button></div></div>' +
      '<progress class="orientation-progress" aria-label="Orientation progress" value="' + at + '" max="' + of + '"></progress>' +
      '<div class="host-message ff-maya"><span class="host-avatar" aria-hidden="true"></span><div><h2>What can\u2019t you eat?</h2><p>' + esc(orientationInstructions[STEP]) + '</p>' +
      '<button class="ff-hear" onclick="speakSecretary(orientationInstructions[' + STEP + '])">Hear Maya</button></div></div>' + setupDietFilters() +
      fold('like', 'Foods and cuisines you like', '<div class="fits743">' + fits743.usualHTML(true) + '</div>' + mealPreferences.controls(d.likes ?? S.prep?.likes, true)) +
      fold('cost', 'Budget and who you cook for', '<label>Weekly grocery budget (optional)<input type="number" min="0" value="' + esc(String(d.budget ?? '')) + '" oninput="setupField596(\'budget\',this.value)"></label><div class="fits743">' + fits743.houseHTML(true) + '</div>') +
      setupTip597(STEP) + '<div class="secretary-buttons"><button onclick="foodfirst752.next()">Continue</button><button class="alt" onclick="orientationMove(-1)">Back</button></div></section>';
  };

  /* ---------- taps ---------- */
  const page = () => document.querySelector('#app .ff752');
  function ask(text) { const a = page()?.querySelector('.ff-ask'); if (!a) return; a.textContent = text; a.hidden = !text; if (text) safe(() => page().querySelector('.allergy516').scrollIntoView({ block: 'center' })); }
  function redo() {
    const v = answer(), f = page()?.querySelector('.allergy516'); if (!f) return;
    f.classList.toggle('ff-shut', v !== 'yes'); ask('');
    f.querySelectorAll('.ff-yn button').forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  function allergy(v) {
    const p = picked(); if (v === 'no' && p.length) return ask('You picked ' + p.map(a => a[1].toLowerCase()).join(', ') + '. Untick ' + (p.length > 1 ? 'them' : 'it') + ' first if that isn\u2019t right.');
    setupField596('allergy752', v); redo();
  }
  function eat(v) { setupField596('vegan', v === 'vegan'); setupField596('diet742', v === 'vegan' ? '' : v); again(); }
  function leave(k) { const x = LEAVE.find(q => q[0] === k); setupField596(k, x[2] ? !draft()[k] : draft()[k] === false); again(); }
  function again() {
    const box = page()?.querySelector('.ff-eat'); if (!box) return;
    const at = [...box.querySelectorAll('button')].indexOf(document.activeElement); box.innerHTML = eatHTML(); box.querySelectorAll('button')[at]?.focus({ preventScroll: true });
  }
  let wait = 0;
  function typed() { ask(''); clearTimeout(wait); wait = setTimeout(() => { const n = page()?.querySelector('.ff-note'); if (n) n.textContent = noteText(); }, 500); }
  function next() {
    const v = answer(), said = understood(String(draft().diet || '')).out.length || String(draft().diet || '').trim().length > 2;
    if (!v && !said) return ask('Tap No or Yes first, so your plan leaves out the right foods.');
    if (v === 'yes' && !picked().length && !said) return ask('Tap the foods you\u2019re allergic to, or type them below.');
    orientationMove(1);
  }
  function keep(el) { open[el.dataset.ff] = el.open; }
  /* the budget check sends people back here */
  function budget() { const f = page()?.querySelector('[data-ff="cost"]'); if (!f) return; f.open = open.cost = true; const i = f.querySelector('input'); i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); }
  const count = ev => { if (ev.target.closest && ev.target.closest('.ff752 .ff-fold')) setTimeout(() => document.querySelectorAll('#app .ff-fold').forEach(f => { const s = f.querySelector('summary small'), t = sums[f.dataset.ff](); if (s && s.textContent !== t) s.textContent = t; }), 0); };
  ['click', 'input', 'change'].forEach(k => document.addEventListener(k, count));

  if (safe(() => !setup596().completed && setup596().step === STEP, false)) render();
  return { allergy, redo, eat, leave, typed, next, keep, budget, understood };
})();
