/* Rep Your World 7.33.0 - Maya's tour, tab by tab.
   Seven chapters: the six tabs in order, and after Coach, how to go without one and build your own schedule. Every line points at the real screen, and opens the page, pull-down
   or live workout it talks about.
   - Practice only: the tour runs on a copy of the person's data (`sandbox`), and nothing is written to the phone
     or sent to a trainer until it closes. Meals eaten, sets logged and water added in the tour are gone after it.
   - Three ways through: the full tour, a quick look (lines with `q`) and "Let me try it", where people tap
     the highlighted button themselves.
   - `takes`: null while Maya's lines have no recordings, so the words are shown and people tap Next. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const safe = (f, d) => { try { return f(); } catch (e) { return d; } };

  // Recordings: voice/tour4/0.mp3 to 6.mp3, one per chapter. List here when each line starts, in seconds, one list per
  // chapter ([[0, 7.8, ...], ...]), and the tour plays them. Setup's switch is in tour.js.
  const takes = null;

  /* ---------- finding things on the screen ---------- */
  const app = () => $('app');
  const seen = el => !!el && el.offsetWidth > 0 && (!el.closest('details:not([open])') || !!shutBy(el));
  // the closed pull-down a summary belongs to is still in view; anything deeper inside is not
  function shutBy(el) { const d = el.closest('details:not([open])'); return d && el.closest('summary') && el.closest('summary').parentElement === d && !(d.parentElement.closest('details:not([open])')) ? d : null; }
  const one = (sel, root) => { const all = [...(root || app()).querySelectorAll(sel)]; return all.find(seen) || all[0]; };
  const all = (sel, root) => [...(root || app()).querySelectorAll(sel)].filter(seen);
  const say = (re, root) => { const l = [...(root || app()).querySelectorAll('summary,button,h2,h3')].filter(e => re.test(e.textContent.trim().replace(/^[^a-z0-9]+/i, ''))); return l.find(seen) || l[0]; };
  const more = k => one('[data-more="' + k + '"] > summary');
  const inMore = (k, re) => { const d = one('[data-more="' + k + '"]'); return d && say(re, d.querySelector('.rd-more-list') || d); };
  const navTo = name => [...$('nav').querySelectorAll('button')].find(b => (b.getAttribute('onclick') || '').includes("'" + name + "'"));
  const seg = name => all('.rd-seg button').find(b => b.textContent.trim() === name);
  const sheet = () => { const s = $('sheet517'); return s && !s.hidden ? s : null; };
  const panel = () => sheet() && sheet().querySelector('.panel517');

  /* ---------- the pages the tour stands on ---------- */
  function openPage(name) { if (typeof entryMode !== 'undefined') entryMode = ''; if (name === 'Food') foodPage = 'Today'; tab = name; render(); }
  function planner(area) { openPage('Planner'); area === 'Recipes' ? redesign596.recipes() : openPlannerSection517(area); }
  /* a strength session from the person's own plan, or a full-body one on a rest day */
  function live() {
    const own = safe(() => workout(), 'full');
    tab = 'Home'; entryMode = 'live'; entryNotice = ''; // the live workout is drawn on Today entryExercise = ''; restUntil = 0;
    entryWorkout = /^(rest|cardio|mobility)$/.test(own) || !safe(() => exerciseList(own).length, 0) ? 'full' : own;
    S.gym695 = Object.assign(S.gym695 || {}, { warm: today() }); // the warm-up has its own line
    warmstep754.fold(true); // the lines are about the real sets, so the light ones wait (on the tour's copy)
    const lifts = safe(() => livePlan(), []).filter(r => !/\b(?:sec|min)\b/.test(r[2] || '')).map(r => r[0]);
    entryExercise = lifts.find(n => /barbell|bench press|dumbbell|leg press|pulldown|row|curl/i.test(n) && !/inverted|assisted/i.test(n)) || lifts[0] || '';
    render();
  }
  const stages = {
    today: () => openPage('Home'),
    food: () => openPage('Food'),
    add: () => { openPage('Food'); foodlog716.open(); },
    review: () => {
      openPage('Food'); foodlog716.open();
      const box = $('mealtext'); if (!box) return;
      box.value = '2 eggs and 1 slice of toast'; box.dispatchEvent(new Event('input', { bubbles: true }));
      foodlog716.estimate();
    },
    workout: () => openPage('Workout'),
    warm: () => { live(); gymflow695.start(gymflow695.warmId()); let left = 5; const tick = setInterval(() => { if (!run || stage !== 'warm' || --left < 0) { clearInterval(tick); if (run && stage === 'warm') safe(() => c537.spause()); } }, 1000); },
    live,
    light: () => { live(); S.warm754 = null; delete (S.warmup693 || {})[today() + '|' + entryExercise]; warmstep754.fold(false); render(); },
    move: () => { live(); const nx = safe(() => livePlan(), []).map(r => r[0]).find(n => n !== entryExercise && !/back-off sets$/i.test(n)); if (!nx) return; entryExercise = nx; restUntil = Date.now() + changeover754.mins() * 60000; render(); },
    coach: () => openPage('Coach'),
    meals: () => { $('date').value = today(); safe(() => selectPlanDate(today())); planner('Meals'); },
    schedule: () => planner('Workouts'),
    groceries: () => planner('Groceries'),
    recipes: () => planner('Recipes'),
    profile: () => openPage('Profile'),
    // Your own plan: 'level' is the person's own choice; the rest is played out as someone on their own (`solo`)
    level: () => { openPage('Coach'); coachLevel630.sheet(); },
    alone: () => stages.level(),
    month: () => { openPage('Workout'); monthplan650.open(); },
    build: () => { stages.month(); monthplan650.tpl(); },
    days: () => { stages.build(); self543.b('n', 3); self543.b('sp', 'ppl'); self543.bNext(); },
    mine: () => openPage('Workout')
  };
  const SHEETS = ['warm', 'level', 'alone', 'month', 'build', 'days']; // these pages are a pop-up themselves
  const SOLO = ['alone', 'month', 'build', 'days', 'mine'];
  let coached = null; // the practice copy as it was before the "your own plan" lines changed who plans
  function solo(on) {
    if (!kept || !!coached === on) return;
    if (on) { coached = S; S = JSON.parse(JSON.stringify(S)); coachLevel630.set('own', true); }
    else { S = coached; coached = null; }
    safe(() => self543.sync()); save();
  }
  const manage = open => { const p = $('rdCP-manage'); if (p && p.hidden === open) redesign596.cpanel('manage'); };
  let stage = '', dirty = false;
  function stand(name) {
    safe(() => { if (document.body.classList.contains('lq-live')) liveQuick725.more(false); });
    app().querySelectorAll('.mt-example').forEach(x => x.remove());
    if (stage === name && !dirty) { if (!SHEETS.includes(name) && sheet()) closeSheet517(); return; }
    safe(() => monthplan650.leave()); // closing a half-made week would open the month again
    closeSheet517(); restUntil = 0; safe(() => stopBarcode());
    if (stage === 'coach') safe(() => manage(false));
    stage = name; dirty = false;
    solo(SOLO.includes(name));
    safe(() => stages[name]());
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!reduced519()) app().animate?.([{ opacity: .35 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
  }

  /* ---------- small examples, for things that aren't on the screen today ---------- */
  function example(anchor, html, how) {
    const old = app().querySelector('.mt-example'); if (old) return old;
    const el = document.createElement('section');
    el.className = 'mt-example'; el.inert = true;
    el.innerHTML = '<small>Example · nothing is saved</small>' + html;
    if (anchor) anchor[how || 'after'](el); else app().prepend(el);
    return el;
  }
  const mealBtn = re => {
    const card = one('#rdNext .rd-next'), b = card && say(re, card); if (b) return b;
    return say(re, example(one('#rdNext'), '<h3>Your next meal</h3><div class="mt-pair"><button>I ate this</button><button class="alt">Swap</button></div>'));
  };
  /* on the practice copy the meal is really logged, so the calories and protein after it are right */
  function eat(el) {
    if (el.closest('.mt-example')) { el.textContent = '✓ Logged'; el.classList.add('mt-done'); return; }
    el.click();
    $('trust740')?.remove(); // its Undo would work on the person's own meals once the tour closes
  }
  const lightCard = () => one('#entryPanel .lq-wstep:not([hidden])');
  const session = (sel, re) => one(sel) || say(re, example(one('.rd-workout .rd-session') || one('.rd-workout'), '<h3>A training day</h3><div class="mt-pair"><button>Start workout</button><button class="alt">20-min option</button></div>'));
  const slot = b => ((b.getAttribute('onclick') || '').match(/open\('(\w+)'/) || [])[1];
  function logSet() {
    const w = $('entryLoad'), chip = one('#entryPanel .lq-chips .on'); if (!chip) return;
    if (w && !(+w.value > 0)) { w.value = /barbell/i.test(entryExercise) ? 65 : 30; w.dispatchEvent(new Event('input', { bubbles: true })); }
    chip.click();
  }
  const hasSet = () => (S.setDetails?.[today() + '|' + entryExercise] || []).length > 0;

  const level = k => one('.cl630-opt[onclick*="\'' + k + '\'"]', panel());
  const split = () => all('.sp554', panel()).find(b => /^push/i.test(b.textContent.trim()));
  const mine4 = () => !!run && run.alone; // in the quick look only for people who already plan on their own

  /* ---------- the script ----------
     [key, title, words, {on: page, at: what to point at, tap: the prompt in "Let me try it",
      act: what the tap does, then: what to point at afterwards, q: part of the quick look (or a test for it)}] */
  const chapters = [
    ['Today', 'Home', [
      ['home', 'Your day at a glance', 'Here we are! We’ll go through Rep Your World one tab at a time, starting with Today. Follow the light.', { on: 'today', at: () => navTo('Home'), q: 1 }],
      ['next', 'What’s next', 'The top of the page shows what’s next, like a meal or your workout. It changes as your day goes on.', { on: 'today', at: () => $('rdNext'), q: 1 }],
      ['ate', 'Your next meal', 'Had what your coach suggested? Tap I ate this. No need to enter each ingredient. We’re only practising, so nothing gets saved.', { on: 'today', at: () => mealBtn(/^i ate this/i), tap: 'Tap I ate this', act: eat, then: () => one('.mt-done') || $('rdNext'), q: 1 }],
      ['swap', 'Swap a meal', 'Not feeling your next meal? Tap Swap. You’ll get three good matches, and one tap changes it.', { on: 'today', at: () => mealBtn(/^swap/i), tap: 'Tap Swap', act: el => swap630.open(slot(el) || 'Dinner'), then: () => panel() && all('.sw715-row', panel()), q: 1 }],
      ['cal', 'Calories left', 'These are the calories you’ve got left for today.', { on: 'today', at: () => one('.rd-ring[data-ring="cal"]'), q: 1 }],
      ['sets', 'Sets today', 'This one’s your training: the sets you’ve planned, and how many you’ve done.', { on: 'today', at: () => one('.rd-ring[data-ring="sets"]') }],
      ['plan', 'The rest of your day', 'Here’s the rest of your day, in order. If you forgot to log something earlier, you can still open it here.', { on: 'today', at: () => $('rdRest') || $('rdNext') }],
      ['more', 'More', 'Everything else is tucked under More. You’ll find a More on most tabs.', { on: 'today', at: () => more('Home'), tap: 'Tap More', act: el => { el.parentElement.open = true; }, then: () => one('[data-more="Home"]'), q: 1 }],
      ['water', 'Add water', 'This bar stays at the bottom, so you can add things quickly. Just finished a glass of water? Tap Water.', { on: 'today', at: () => one('.rd-quick [onclick^="waterChange"]'), tap: 'Tap Water', act: () => { waterChange(250); const b = one('.rd-quick [onclick^="waterChange"]'); if (b) b.lastElementChild.textContent = 'Added'; dirty = true; }, then: () => one('.rd-quick [onclick^="waterChange"]'), q: 1 }]
    ]],
    ['Food', 'Food', [
      ['food', 'Track what you eat', 'Next is Food. This is where you keep track of what you eat.', { on: 'food', at: () => navTo('Food'), q: 1 }],
      ['macros', 'Protein, carbs and fat', 'Wondering how much protein you’ve had? It’s right here, alongside your carbs and fat.', { on: 'food', at: () => one('.rd-macros') || one('.rd-kcal') }],
      ['addfood', 'Add food', 'Had something to eat? Tap Add food.', { on: 'food', at: () => one('.rd-addfood .rd-primary'), tap: 'Tap Add food', act: () => stand('add'), then: () => $('flTitle'), q: 1 }],
      ['type', 'Type it or say it', 'Just type what you had, like “two steak tacos”. Or tap the microphone and say it.', { on: 'add', at: () => one('.fl-box') || $('mealtext')?.parentElement, q: 1 }],
      ['photo', 'Photo', 'You can also take a picture of your plate, or use one you already have.', { on: 'add', at: () => say(/^photo/i, $('flWays')) }],
      ['hand', 'By hand', 'Eating something packaged? Tap By hand and copy the numbers from the label. You can scan the barcode too.', { on: 'add', at: () => say(/^by hand/i, $('flWays')), tap: 'Tap By hand', act: () => foodlog716.way('hand'), then: () => one('#flWays .fl-opts'), q: 1 }],
      ['before', 'Eaten before', 'Have the same breakfast most days? Find it under Eaten before.', { on: 'add', at: () => say(/^eaten before/i) }],
      ['portion', 'Check the portions', 'Give the foods a quick look and adjust the portions before you save. Wrong food? Tap Change it.', { on: 'review', at: () => $('draft')?.firstElementChild || $('flReview'), q: 1 }],
      ['hungry', 'I’m hungry', 'And on those days when you open the fridge and nothing comes to mind, open More and tap I’m hungry. You’ll get ideas that fit your preferences.', { on: 'food', at: () => inMore('Food', /i.m hungry/i) }]
    ]],
    ['Workout', 'Workout', [
      ['workout', 'Your session', 'Now for Workout. Today’s session is ready when you are.', { on: 'workout', at: () => navTo('Workout'), q: 1 }],
      ['start', 'Start workout', 'When you get to the gym, tap Start workout.', { on: 'workout', at: () => session('.rd-workout [onclick="redesign596.start()"]', /^start workout/i), q: 1 }],
      ['short', '20-minute option', 'Short on time? The twenty-minute option is right beside it, and we’ll tell you what it means for your goal.', { on: 'workout', at: () => session('.rd-workout [onclick^="shortday728"]', /^20-min/i) }],
      ['warm', 'Warm up', 'Let’s practise one now. You’ll warm up first, and a countdown gives you time to get into position for each move.', { on: 'warm', at: () => [panel()?.querySelector('.top726'), ...(panel()?.querySelectorAll('.top726 ~ .bar537') || [])].filter(Boolean) }],
      ['finish', 'Finish or leave', 'This is your workout. Up at the top, tap Finish when you’re done. If you have to stop early, tap Leave. Your sets are saved.', { on: 'light', at: () => one('#entryPanel .lq-top') }],
      ['how', 'How to do it', 'Is this movement new to you? Tap the picture for a few pointers on form.', { on: 'light', at: () => one('#entryPanel .lq-demo') || one('#entryPanel .lq-hero'), tap: 'Tap the picture', act: () => liveQuick725.more(true, true), then: () => one('#entryPanel .lq-how') || one('#entryPanel .lq-list') }],
      ['light', 'Warm-up sets', 'On bigger lifts, you’ll start with a light set or two. Do the weight and reps you see here, then tap Done.', { on: 'light', at: () => lightCard() || example(one('#entryPanel .lq-sets') || one('#entryPanel'), '<h3>Warm-up 1 of 2</h3><p>45 lb × 10</p><div class="mt-pair"><button>Done</button></div>'), tap: 'Tap Done', hand: () => one('#entryPanel [data-wu="done"]'), act: () => one('#entryPanel [data-wu="done"]')?.click(), then: () => lightCard() || one('.mt-example') || one('#entryPanel .lq-sets'), q: 1 }],
      ['effort', 'How hard to push', 'Your coach suggests how hard each set should feel, based on how you’ve been doing.', { on: 'live', at: () => { const c = one('#entryPanel .lq-coach'); if (c?.textContent) return c; safe(() => liveQuick725.more(true)); return $('entryEffort')?.closest('label'); } }],
      ['spotter', 'Get a spotter', 'Going really heavy with free weights? Get a spotter. We’ll ask you to confirm before you log that set.', { on: 'live', at: () => example(one('#entryPanel .lq-coach') || one('#entryPanel .wo-sethead') || one('#entryPanel'), '<label class="mt-check"><i>✓</i> I have a spotter for this set</label>') }],
      ['weight', 'Set your weight', 'Set your weight with the plus and minus. On barbell lifts, just tap the plates you’ve added to each side.', { on: 'live', at: () => { const w = one('#entryPanel .lq-weight'), r = one('#entryPanel .lq-rack'); return seen(r) ? [w, r] : w || one('#entryPanel .lq-chips'); }, q: 1 }],
      ['reps', 'Tap your reps', 'Do your set, then tap how many reps you did. That’s it, it’s logged.', { on: 'live', at: () => one('#entryPanel .lq-chips'), tap: 'Tap how many reps you did', act: logSet, then: () => one('#entryPanel .lq-after') || one('#entryPanel .lq-chips'), q: 1 }],
      ['rest', 'Rest timer', 'Now you can catch your breath. The rest timer keeps an eye on the clock, and beeps when it’s time for your next set.', { on: 'live', go: () => { if (!hasSet()) logSet(); else if (!(restUntil > Date.now() + 5000)) restUntil = Date.now() + 90000; }, at: () => $('entryRest'), q: 1 }],
      ['move', 'On to the next one', 'Finished an exercise? You get a few minutes to wipe down and set up the next one.', { on: 'move', at: () => one('#entryPanel .lq-move:not([hidden])') || example(one('#entryPanel .lq-sets') || one('#entryPanel'), '<h3>3:00</h3><p>to wipe down and move</p><div class="mt-pair"><button class="alt">+1 min</button><button>I’m ready</button></div>') }],
      ['exercise', 'Swap', 'Someone using the next machine? Tap Swap instead of waiting around.', { on: 'move', at: () => one('#entryPanel .lq-bar [aria-controls="liveSwapPanel"]') }],
      ['past', 'Log a past workout', 'And if you left your phone at home, add it later. Open More, then Log a past workout.', { on: 'workout', at: () => one('[data-more="Workout"] [onclick="entryStart(\'past\')"]') || more('Workout') }]
    ]],
    ['Coach', 'Coach', [
      ['coach', 'Your coach', 'Some days, the plan looks great on paper and life gets in the way. That’s when I’d open Coach.', { on: 'coach', at: () => navTo('Coach'), q: 1 }],
      ['talk', 'Talk to your coach', 'Ask something like, “I’ve only got twenty minutes. What should I focus on?”', { on: 'coach', at: () => $('rdCTalk'), q: 1 }],
      ['manage', 'Manage coach', 'Every coach trains and feeds you a little differently. If you’d like a change, tap Manage coach.', { on: 'coach', at: () => say(/^manage coach/i), q: 1 }],
      ['checkin', 'Daily check-in', 'Check in about your sleep, energy and recovery, so your coach knows how you’re really doing.', { on: 'coach', at: () => one('.rd-checkin') || say(/^check in/i), q: 1 }],
      ['why', 'Read your plan', 'Curious why you’re training this way? Read your plan explains it in plain words.', { on: 'coach', at: () => one('[data-more="CoachPlan"] [onclick="coachPlan740.open()"]') || more('CoachPlan'), tap: 'Tap Read your plan', act: () => { dirty = true; coachPlan740.open(); window.scrollTo({ top: 0, behavior: 'instant' }); }, then: () => say(/^your goal/i)?.closest('section,.rd-card') || one('h1') }],
      ['week', 'This week', 'This week shows how consistently you’ve been showing up.', { on: 'coach', at: () => more('CoachWeek'), tap: 'Tap This week', act: el => { el.parentElement.open = true; }, then: () => one('[data-more="CoachWeek"]') }]
    ]],
    ['Your own plan', 'Workout', [
      ['solo', 'Go without a coach', 'Rather call the shots yourself? You don’t have to have a coach. Under Manage coach, tap How much coaching.', { on: 'coach', go: () => manage(true), at: () => one('.rd-coaching'), tap: 'Tap How much coaching', act: () => { dirty = true; coachLevel630.sheet(); }, then: () => one('.cl630', panel()), q: 1 }],
      ['partial', 'A bit of both', 'Want some help, but not all of it? With Partial, your coach can plan your meals while you plan your workouts, or the other way around.', { on: 'level', at: () => level('partial') }],
      ['alone', 'On my own', 'Or choose On my own, and you plan it all. We’ll still track your progress, and you’ll still see safety warnings.', { on: 'level', at: () => level('own'), tap: 'Tap On my own', act: () => { dirty = true; solo(true); coachLevel630.sheet(); }, then: () => level('own'), q: mine4 }],
      ['month', 'Your month', 'Let’s build your schedule. Tap Plan my workouts, and you’ll see four weeks at a time.', { on: 'alone', at: () => say(/^plan my workouts/i, panel()), tap: 'Tap Plan my workouts', act: () => { dirty = true; monthplan650.open(); }, then: () => one('.mp650-wk', panel()), q: mine4 }],
      ['template', 'Start from a template', 'No need to start with an empty page. Down here, tap Fill week 1 from a template.', { on: 'month', at: () => say(/^fill week 1/i, panel()), tap: 'Tap Fill week 1', act: () => { dirty = true; monthplan650.tpl(); }, then: () => say(/^build my workout/i, panel()), q: mine4 }],
      ['days', 'How many days?', 'How many days can you train? Pick a number you can stick to, even on a busy week.', { on: 'build', at: () => all('.num554', panel()), tap: 'Tap a number', act: () => self543.b('n', 3), then: () => all('.num554', panel()), q: mine4 }],
      ['split', 'Pick a starting point', 'Now pick a starting point. Push, Pull, Legs is a classic. Or start blank and choose every exercise yourself.', { on: 'build', at: () => split(), tap: 'Tap Push · Pull · Legs', act: () => self543.b('sp', 'ppl'), then: () => split(), q: mine4 }],
      ['check', 'Check your days', 'Tap Next, and there’s your week. Choose any day and make it a workout, cardio or rest.', { on: 'build', at: () => say(/^next: check/i, panel()), tap: 'Tap Next', act: () => { dirty = true; self543.bNext(); }, then: () => [one('.strip554', panel()), one('.seg543', panel())], q: mine4 }],
      ['ownsets', 'Sets and reps', 'Set the sets and reps for each exercise. Not a fan of one? Take it out.', { on: 'days', at: () => one('.ex554', panel()) || one('.add554', panel()) }],
      ['addmove', 'Add an exercise', 'Missing your favourite? Tap Add exercise. We’ll start with what your gym has.', { on: 'days', at: () => one('.add554', panel()), tap: 'Tap Add exercise', act: () => { dirty = true; self543.pick(); }, then: () => [one('.gr554', panel()), one('.seg543', panel())] }],
      ['saveweek', 'Save your week', 'Happy with it? Tap Save my week.', { on: 'days', at: () => say(/^save my week/i, panel()), tap: 'Tap Save my week', act: () => { dirty = true; self543.saveWeek(); }, then: () => panel()?.querySelector('h2'), q: mine4 }],
      ['routine', 'Save a routine', 'Got a workout you love? Save it as a routine, then tap any day to drop it in.', { on: 'month', at: () => one('[onclick="monthplan650.saveRoutine()"]', panel()), tap: 'Tap Save a day as a routine', act: () => { dirty = true; monthplan650.saveRoutine(); }, then: () => one('.pk543', panel()) || panel()?.querySelector('h2') }],
      ['copy', 'Fill the month', 'Now copy week 1 to the weeks after it. You can make week 4 lighter, so your body gets a break.', { on: 'month', at: () => one('[onclick="monthplan650.copy(0)"]', panel()), tap: 'Tap Copy week 1', act: () => { dirty = true; monthplan650.copy(0); }, then: () => say(/^copy, and make week 4/i, panel()) }],
      ['ready', 'Ready when you are', 'That’s your schedule! Each day’s workout will be waiting for you here in Workout. To change it, open My month.', { on: 'mine', at: () => one('.rd-month'), q: mine4 }],
      ['backto', 'If you change your mind', 'And if you ever want a coach again, switch back in Manage coach. Your coach’s plan will be right where you left it.', { on: 'mine', at: () => navTo('Coach') }]
    ]],
    ['Planner', 'Planner', [
      ['planner', 'Four parts', 'Let’s make the week a little easier. Planner has four parts, and it opens on your week.', { on: 'meals', at: () => one('.rd-seg'), q: 1 }],
      ['recipe', 'Open a meal', 'Here’s today. Open a meal and you’ve got the ingredients and the steps together.', { on: 'meals', at: () => one('#rdMeals .wk-dish') || $('rdMeals'), tap: 'Tap a meal', act: () => { const b = one('#rdMeals [onclick^="openPlanned("]'); if (b) { dirty = true; b.click(); window.scrollTo({ top: 0, behavior: 'instant' }); } }, then: () => one('.r77-tabs') || one('#fullRecipe'), q: 1 }],
      ['change', 'Swap a meal', 'Too tired to cook that? Swap it for something else.', { on: 'meals', at: () => one('.wk-do .rd-swap') || $('rdMeals') }],
      ['date', 'Pick a day', 'Want to look ahead? Tap any day. What’s for dinner tomorrow?', { on: 'meals', at: () => one('.wk-row') || $('rdDays') }],
      ['style', 'How you like to eat', 'Do you like variety, or cooking once for the whole week? Tell us in How you like to eat.', { on: 'meals', at: () => one('details.ms620 > summary'), tap: 'Tap How you like to eat', act: el => { el.parentElement.open = true; }, then: () => one('details.ms620') }],
      ['schedule', 'Workouts', 'Next door, Workouts shows your training and recovery days, so you can plan the rest of your week around them.', { on: 'schedule', at: () => seg('Workouts') }],
      ['groceries', 'Groceries', 'Here’s a little time saver. Switch to Groceries, and your meals become your shopping list.', { on: 'groceries', at: () => seg('Groceries'), q: 1 }],
      ['dates', 'Your shopping dates', 'Tap the dates to choose which days you’re shopping for.', { on: 'groceries', at: () => one('.gl-drop > summary'), tap: 'Tap the dates', act: el => { el.parentElement.open = true; }, then: () => one('.gl-drop') }],
      ['cost', 'What you’ll pay', 'Here’s about what you’ll pay, next to your food budget. Prices at the store can vary.', { on: 'groceries', at: () => all('.gl-drop > summary').find(e => /at the till|budget|\$/.test(e.textContent)) || one('.gl-drop > summary'), q: 1 }],
      ['long', 'Your first list', 'Your first list may look long, because it covers everything your meals need. You probably have some of it already.', { on: 'groceries', at: () => one('.aisle541 > summary') || one('.gl-drop > summary') }],
      ['tick', 'Tick things off', 'Tick something off and it goes into My kitchen. Eat a planned meal, and it comes back out.', { on: 'groceries', at: () => one('.aisle541[open] .item517') || one('.aisle541 > summary'), tap: 'Tick the first item', act: el => { const c = el.querySelector('input'); if (c) c.checked = true; }, q: 1 }],
      ['item', 'What it’s for', 'Wondering what the carrots are for? Tap an item to see its meals, or to put in your store’s price.', { on: 'groceries', at: () => all('.aisle541[open] .name517').find(e => /carrot/i.test(e.textContent)) || one('.aisle541[open] .name517') || one('.aisle541 > summary'), tap: 'Tap the item', act: el => el.click(), then: () => panel() }],
      ['kitchen', 'My kitchen', 'Whatever is in My kitchen stays off the list. Open it here any time to add what you have.', { on: 'groceries', at: () => say(/^my kitchen/i), q: 1 }],
      ['recipes', 'Recipes', 'And when you want something new, browse Recipes.', { on: 'recipes', at: () => seg('Recipes'), q: 1 }]
    ]],
    ['Front Desk', 'Profile', [
      ['settings', 'Settings', 'Last stop, the Front Desk. This is where Rep Your World gets to know you. Up here is Settings, with your reminders and the Safety guide.', { on: 'profile', at: () => $('set711'), q: 1 }],
      ['switch', 'Profiles', 'Sharing a device? Everyone can have their own profile.', { on: 'profile', at: () => one('.rd-switch') }],
      ['profile', 'Your goals', 'When life changes, update your goals here.', { on: 'profile', at: () => say(/^goals & targets/i), q: 1 }],
      ['progress', 'My progress', 'It can be hard to see a change from one day to the next. My progress shows your weight, strength, measurements and photos over time.', { on: 'profile', at: () => more('ProfileProgress'), tap: 'Tap My progress', act: el => { el.parentElement.open = true; }, then: () => one('[data-more="ProfileProgress"]'), q: 1 }],
      ['report', 'Progress report', 'You can print a report or share it. You choose what goes in.', { on: 'profile', at: () => inMore('ProfileProgress', /report/i) || more('ProfileProgress') }],
      ['gym', 'My Gym', 'Now open My plan. Switched gyms? Update My Gym so your workouts match the equipment you have.', { on: 'profile', at: () => inMore('ProfilePlan', /my gym/i) || more('ProfilePlan'), q: 1 }],
      ['day', 'My day', 'My day is where you change the days you train and your meal times. Different hours on weekends? Set those here too.', { on: 'profile', at: () => $('row5924') || more('ProfilePlan'), q: 1 }],
      ['backup', 'Data & backup', 'Getting a new phone? Back up first, so you can take your history with you.', { on: 'profile', at: () => inMore('ProfileApp', /data & backup/i) || more('ProfileApp'), q: 1 }],
      ['help', 'Help & tours', 'If you ever want me to walk you through this again, you’ll find me in Help and tours.', { on: 'profile', at: () => inMore('ProfileApp', /help & tours/i) || more('ProfileApp'), q: 1 }],
      ['return', 'You’re all set', 'You’re all set. Let’s head back to Today. I’ll leave you with your coach.', { on: 'today', at: () => navTo('Home'), q: 1 }],
      ['bye', 'Your coach', '', { on: 'today', at: () => $('ask517') && seen($('ask517')) ? $('ask517') : navTo('Coach'), coach: 1, q: 1 }]
    ]]
  ];
  // Help & tours lists the same chapters.
  secretaryTabs.splice(0, secretaryTabs.length, ...chapters.map(([title, page, lines]) => [page, title, lines.map(l => l[2]).join(' ').trim()]));

  /* ---------- practice only ---------- */
  const store = Storage.prototype, put = store.setItem, drop = store.removeItem;
  const mine = k => String(k).startsWith('myfit.maya.');
  let kept = null;
  const held = () => kept && $('mt-root');
  function practice() {
    save();
    kept = {
      S, date: $('date').value, foodPage, foodMethod, draft, slot58, groceryRange, dashDetail, mealsOpen517, plannerArea, plannerTab, plannerRange, plannerDate,
      workoutScheduleRange, entryMode, entryExercise, entryWorkout, entryNotice, restUntil, beep: timer551._t.beep
    };
    S = JSON.parse(JSON.stringify(S)); // from here every change lands on the copy
    draft = []; $('date').value = today();
    if (S.meals) S.meals[today()] = []; // a fresh day, so there is a next meal and a first set to show
    Object.keys(S.setDetails || {}).filter(k => k.startsWith(today() + '|')).forEach(k => { delete S.setDetails[k]; if (S.sets) delete S.sets[k]; });
    timer551._t.beep = () => {};
    store.setItem = function (k) { if (held() && !mine(k)) return; return put.apply(this, arguments); };
    store.removeItem = function (k) { if (held() && !mine(k)) return; return drop.apply(this, arguments); };
  }
  // something from today that the practice day leaves out
  const logged = () => !!kept && !!((kept.S.meals?.[today()] || []).length || Object.keys(kept.S.setDetails || {}).some(k => k.startsWith(today() + '|') && kept.S.setDetails[k]?.length));
  function handBack() {
    if (!kept) return;
    if (stage === 'coach') safe(() => manage(false));
    const k = kept; kept = null; coached = null;
    store.setItem = put; store.removeItem = drop;
    S = k.S;
    safe(() => monthplan650.leave()); safe(() => self543.sync());
    safe(() => { timer551._t.beep = k.beep; });
    safe(() => closeSheet517());
    safe(() => foodlog716.close());
    $('date').value = k.date;
    foodPage = k.foodPage; foodMethod = k.foodMethod; draft = k.draft; slot58 = k.slot58; groceryRange = k.groceryRange; dashDetail = k.dashDetail; mealsOpen517 = k.mealsOpen517;
    plannerArea = k.plannerArea; plannerTab = k.plannerTab; plannerRange = k.plannerRange; plannerDate = k.plannerDate; workoutScheduleRange = k.workoutScheduleRange;
    entryMode = k.entryMode; entryExercise = k.entryExercise; entryWorkout = k.entryWorkout; entryNotice = k.entryNotice; restUntil = k.restUntil;
    save(); // the same data; this clears what other layers worked out from the copy
  }

  /* ---------- the spotlight ---------- */
  let run = null, active = [], motion, raf, clock, later, retry, waitAct, generation = 0;
  const previousStop = stopSecretaryTour, finishSetup = setupFinish596, drawSetup = setupHTML596;
  setupHTML596 = function () { return drawSetup.apply(this, arguments).replace('>Save my program</button>', '>Save and start app tour</button>'); };
  // A delayed welcome or coach sample must never replace the tour's audio clock.
  const playOtherClips = playClips514;
  playClips514 = function () { return run ? Promise.resolve() : playOtherClips.apply(this, arguments); };

  const current = () => chapters[run.chapter][2][run.tip];
  const key = () => current()[0], title = () => current()[1], step = () => current()[3];
  const words = () => step().coach ? safe(() => character58()[3], '') : current()[2];
  const quick = s => typeof s.q === 'function' ? s.q() : s.q;
  const list = t => (Array.isArray(t) ? t : [t]).filter(Boolean);
  function reveal(els) { els.forEach(el => { for (let d = el.closest('details:not([open])'); d; d = d.closest('details:not([open])')) { if (el.closest('summary')?.parentElement === d) { d = d.parentElement; if (!d) break; continue; } d.open = true; } }); }
  function look() {
    const s = step(); let t = list(safe(() => (run.after && s.then ? s.then() : s.at()), null));
    if (run.after && !t.length) t = list(safe(() => s.at(), null));
    reveal(t);
    return t.filter(el => el.isConnected && el.offsetWidth);
  }
  const bounds = els => els.map(e => e.getBoundingClientRect()).reduce((a, b) => ({ left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) }));
  function follow() {
    if (!run || !active.length) return;
    if (!active.every(e => e.isConnected)) { retry = setTimeout(() => highlight(), 80); return; } // the page was drawn again
    seat();
    const b = bounds(active), spot = $('mt-spot'), pad = 5, top = Math.max(3, roof() - 9, b.top - pad);
    const floor = fixed() ? innerHeight - 2 : $('mt-bar').getBoundingClientRect().top - 9;
    const left = Math.max(4, b.left - pad);
    const rect = [left, top, Math.min(innerWidth - 4 - left, b.right - b.left + 2 * pad), Math.max(0, Math.min(floor, b.bottom + pad) - top)].map(Math.round);
    if (spot.dataset.box !== rect.join(',')) { spot.dataset.box = rect.join(','); ['left', 'top', 'width', 'height'].forEach((v, i) => { spot.style[v] = rect[i] + 'px'; }); }
    const on = !run.after && step().hand ? safe(() => step().hand(), null) : null, h = on && on.getBoundingClientRect(), hand = spot.firstElementChild.style; // the hand goes on the button to tap, when the light is on a whole card
    hand.right = h ? Math.round(rect[0] + rect[2] - h.right + 14) + 'px' : ''; hand.bottom = h ? Math.round(rect[1] + rect[3] - h.bottom - 4) + 'px' : '';
    raf = requestAnimationFrame(follow);
  }
  function scroller(el) {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
    return document.scrollingElement;
  }
  function glide(box, distance) {
    cancelAnimationFrame(motion);
    if (reduced519()) return box.scrollTo({ top: box.scrollTop + distance, behavior: 'instant' });
    const start = box.scrollTop, time = Math.min(620, 320 + Math.abs(distance) * .35), begin = performance.now();
    (function frame(now) {
      const t = Math.max(0, Math.min(1, (now - begin) / time));
      box.scrollTo({ top: start + distance * t * t * (3 - 2 * t), behavior: 'instant' });
      if (t < 1) motion = requestAnimationFrame(frame);
    })(begin);
  }
  // nothing above this shows: the edge of the pop-up when the light is in one
  const roof = () => { const p = active[0] && active[0].closest('.panel517, .lq-more'); return p ? p.getBoundingClientRect().top + (p.matches('.lq-more') ? 66 : 12) : 0; };
  // bars that stay at the bottom of the screen: the tabs, Today's quick adds and the workout's own bar (7.49.0). Maya's card sits above the one in use.
  const fixed = () => active[0] && active[0].closest('#nav, .wn-add, .wk-gro, .lq-bar');
  function seat() {
    const f = fixed(), b = f && f.id !== 'nav' ? f : document.body.classList.contains('lq-live') ? one('.lq-bar') : null, v = b ? Math.round(innerHeight - b.getBoundingClientRect().top + 8) + 'px' : '';
    if ($('mt-bar').style.bottom !== v) $('mt-bar').style.bottom = v;
  }
  function position() {
    seat();
    if (!active.length || !active[0].isConnected || fixed()) return;
    const b = bounds(active), floor = $('mt-bar').getBoundingClientRect().top - 18, high = Math.max(58, roof()), from = high + 12, room = floor - from;
    if (b.top >= high && b.bottom <= floor) return;
    glide(scroller(active[0]), b.bottom - b.top > room ? b.top - from : b.top - (from + (room - (b.bottom - b.top)) / 2));
  }
  function highlight(attempt = 0) {
    if (!run) return;
    clearTimeout(retry); cancelAnimationFrame(raf);
    const t = look();
    if (!t.length && attempt < 14) { retry = setTimeout(() => highlight(attempt + 1), 70); return; }
    active = t.length ? t : [example(null, '<h3>' + esc(title()) + '</h3>')];
    run.real = t.length > 0 && !t[0].closest('.mt-example');
    const spot = $('mt-spot'); spot.hidden = false; spot.setAttribute('aria-label', title());
    spot.classList.toggle('mt-wait', !!run.waiting);
    spot.classList.toggle('mt-tap', !!step().act && !run.after); // the hand shows only where there is something to tap
    position(); follow();
  }
  function act() { // what tapping the highlighted button does
    if (!run || run.after || !step().act) return;
    const el = active[0]; run.after = true;
    if (el) safe(() => step().act(el));
    const token = generation; setTimeout(() => { if (token === generation) highlight(); }, 120);
  }

  /* ---------- the card at the bottom ---------- */
  const place = () => 'myfit.maya.v5.' + activeProfileId;
  const remember = () => safe(() => localStorage.setItem(place(), JSON.stringify([run.mode, run.chapter, run.tip])));
  const LAST = chapters.length;
  function mount() {
    document.body.insertAdjacentHTML('beforeend', `<div id="mt-root">
      <div id="mt-block"></div><button id="mt-spot" hidden><span aria-hidden="true">👆</span></button>
      <aside id="mt-bar" aria-label="Maya's tour">
        <div class="mt-row"><span class="host-avatar" id="mt-face"></span><div class="mt-title"><small id="mt-status"></small><strong id="mt-name"></strong></div>
        <button id="mt-pause">Pause</button><button id="mt-menu" aria-label="More tour controls" aria-expanded="false">•••</button><button id="mt-close" aria-label="Close tour">×</button></div>
        <div id="mt-meter"><i></i></div><div id="mt-words" aria-live="polite"></div><p id="mt-note" hidden>What you’ve logged today is safe. This is a practice day, and yours is back when the tour ends.</p>
        <button id="mt-skip" hidden>Keeping your coach? Skip to Planner ›</button>
        <div id="mt-nav" class="mt-row"><button id="mt-back">‹ Back</button><button id="mt-forward">Next ›</button></div>
        <div id="mt-tools" hidden><button id="mt-chapters">Chapters</button><button id="mt-repeat">Replay</button><button id="mt-next">Next chapter</button><button id="mt-cc">Captions</button></div>
      </aside><section id="mt-choice" role="dialog" aria-label="Choose a tour"></section></div>`);
    $('mt-close').onclick = () => stopSecretaryTour();
    $('mt-close').title = 'Exit and save your place';
    $('mt-pause').onclick = () => pauseSecretaryTour();
    $('mt-back').onclick = () => move(-1);
    $('mt-repeat').onclick = () => { dirty = true; go(run.chapter, run.tip); };
    $('mt-forward').onclick = () => run.waiting ? perform() : move(1);
    $('mt-next').onclick = $('mt-skip').onclick = () => go(run.chapter + 1, 0);
    $('mt-spot').onclick = () => { if (run.waiting) perform(); else act(); }; // 7.52.1 in every way through, not only "Let me try it"
    $('mt-cc').onclick = () => { run.captions = !run.captions; bar(); position(); };
    $('mt-menu').onclick = () => { run.open = !run.open; bar(); position(); };
    $('mt-chapters').onclick = () => choose(true);
  }
  function bar() {
    const [name, , steps] = chapters[run.chapter], coach = !!step().coach;
    $('mt-status').textContent = coach ? character58()[0] : 'Maya · ' + (run.chapter + 1) + ' of ' + LAST + ' · ' + name;
    $('mt-name').textContent = title();
    $('mt-face').innerHTML = coach ? avatarArt(activeCoach(), avatarChoice(coachPrefs(), activeCoach())) : '';
    $('mt-face').classList.toggle('mt-coach', coach);
    $('mt-words').hidden = run.voice && !run.captions && !coach;
    $('mt-words').textContent = words(); $('mt-words').scrollTop = 0;
    $('mt-note').hidden = run.from !== run.chapter + ':' + run.tip || !logged(); // once, on the line the tour opens on
    $('mt-skip').hidden = name !== 'Your own plan' || run.alone || run.mode === 'quick' || run.tip === steps.length - 1;
    $('mt-pause').hidden = $('mt-cc').hidden = !run.voice;
    $('mt-pause').textContent = run.paused ? 'Play' : 'Pause';
    $('mt-nav').hidden = run.voice && !run.open && !run.waiting;
    $('mt-back').disabled = !run.chapter && !run.tip;
    $('mt-tools').hidden = !run.open; $('mt-menu').setAttribute('aria-expanded', String(!!run.open));
    $('mt-next').hidden = run.chapter === LAST - 1;
    $('mt-cc').textContent = run.captions ? 'Hide words' : 'Captions';
    $('mt-forward').textContent = run.waiting ? step().tap : coach ? 'Finish' : 'Next ›';
    $('mt-meter').firstChild.style.width = ((run.chapter + (run.tip + 1) / steps.length) / LAST * 100) + '%';
    $('mt-bar').classList.toggle('playing', run.voice && !run.paused);
    $('mt-bar').hidden = false;
  }
  function halt() {
    generation++;
    cancelAnimationFrame(raf); cancelAnimationFrame(motion); clearTimeout(later); clearTimeout(retry); clearTimeout(waitAct); clearInterval(clock); active = [];
    if (run?.url) { URL.revokeObjectURL(run.url); run.url = null; }
    player513.onloadedmetadata = null;
    stopVoice513();
    player513.defaultPlaybackRate = player513.playbackRate = 1;
    if ($('mt-spot')) { $('mt-spot').hidden = true; $('mt-spot').classList.remove('mt-wait'); }
  }
  const minutes = short => Math.max(1, Math.round(chapters.flatMap(c => c[2]).filter(l => !short || quick(l[3])).reduce((n, l) => n + (l[2].length || 60), 0) / 15.2 / 60));
  // '' never opened, 'done' seen to the end, or the day it was last left early. Today's suggestion card (nudge.js) goes by it.
  const toured = () => safe(() => readProfilePreference('myfit-tour'), '') || '';
  function beforeSkip() {
    const box = $('mt-choice');
    [...box.children].slice(1).forEach(n => n.remove());
    box.querySelector('h2').textContent = 'Before you go';
    box.insertAdjacentHTML('beforeend', '<p class="mt-advice">The tour is the best way to find out what’s here for you: quick meal swaps, your grocery list, building your own schedule and a lot more.</p>');
    const add = (name, caption, fn) => { const b = document.createElement('button'); b.innerHTML = '<b>' + esc(name) + '</b><small>' + esc(caption) + '</small>'; b.onclick = fn; box.append(b); return b; };
    add('Back to the tour', 'About ' + minutes() + ' minutes, or ' + minutes(true) + ' for a quick look.', () => choose()).focus({ preventScroll: true });
    add('Skip for now', 'You’ll find it at the Front Desk, under Help & tours.', () => { safe(() => writeProfilePreference('myfit-tour', 'done')); stopSecretaryTour(true); }); // 7.41.0 once skipped, no more tour cards or "Before you go"
  }
  function choose(chapterList = false) {
    halt();
    const box = $('mt-choice');
    $('mt-bar').hidden = true; box.hidden = false;
    let resume = safe(() => JSON.parse(localStorage.getItem(place())), null);
    box.innerHTML = '<div class="mt-row"><span class="host-avatar"></span><div class="mt-title"><small>MAYA · REP YOUR WORLD</small><h2>' + (chapterList ? 'Jump to a chapter' : 'Let me show you around') + '</h2></div><button id="mt-dismiss" aria-label="' + (chapterList ? 'Back to the tour' : 'Exit tour') + '">×</button></div>';
    $('mt-dismiss').onclick = () => chapterList ? go(run.chapter, run.tip) : stopSecretaryTour();
    const option = (name, caption, fn, tag) => { const b = document.createElement('button'); if (tag) b.dataset[tag] = ''; b.innerHTML = '<b>' + esc(name) + '</b><small>' + esc(caption) + '</small>'; b.onclick = fn; box.append(b); };
    const begin = (mode, c = 0, t = 0) => {
      run.mode = mode; run.paused = false; run.from = c + ':' + t;
      if (run.voice) { player513.src = silent513; player513.play().catch(() => {}); }
      go(c, t);
    };
    if (chapterList) {
      chapters.forEach(([name], i) => option((i + 1) + ' · ' + name, '', () => begin(run.mode, i)));
      option('Change tour style', '', () => choose());
    } else {
      if (resume && chapters[resume[1]]?.[2][resume[2]] && (resume[1] || resume[2])) option('Carry on · ' + chapters[resume[1]][0], chapters[resume[1]][2][resume[2]][1], () => begin(...resume));
      option('Show me everything · about ' + minutes() + ' min', 'Every tab, one at a time. Follow the light.', () => begin('guided'), 'full');
      option('Quick look · about ' + minutes(true) + ' min', 'Just the essentials on each tab.', () => begin('quick'));
      option('Let me try it · at your own pace', 'Tap the highlighted buttons yourself. Nothing is saved.', () => begin('practice'));
      if (takes) option(run.voice ? 'Voice on · switch to text' : 'Text only · turn on voice', '', () => { run.voice = !run.voice; choose(); });
      option('Skip the tour', 'It’s always at the Front Desk, under Help & tours.', () => toured() === 'done' ? stopSecretaryTour(true) : beforeSkip());
      box.querySelector('.mt-row').insertAdjacentHTML('afterend', '<p class="mt-advice">There’s a lot here for you. I recommend the full tour, so you know everything you can do. You can stop and carry on any time.</p>');
      box.querySelector('[data-full] b')?.insertAdjacentHTML('beforebegin', '<em>Recommended</em>');
    }
    box.querySelector('button').focus({ preventScroll: true });
  }

  /* ---------- moving through it ---------- */
  function go(c, t, continuing = false) {
    if (c >= LAST) { safe(() => localStorage.removeItem(place())); run.done = true; return stopSecretaryTour(true); }
    if (continuing) { cancelAnimationFrame(raf); clearTimeout(retry); clearTimeout(waitAct); active = []; } else halt();
    const token = generation;
    Object.assign(run, { chapter: c, tip: t, waiting: false, after: false, ready: continuing, held: false, done: false });
    secretaryTour.index = c;
    $('mt-choice').hidden = true;
    remember();
    const s = step();
    stand(s.on);
    if (s.go) safe(s.go);
    if (run.mode === 'practice' && s.tap) run.waiting = true;
    bar();
    retry = setTimeout(() => highlight(), 100);
    // shown, not tapped: the button is lit first, then the tour taps it
    if (s.act && !run.waiting) waitAct = setTimeout(() => { if (token === generation && current()[3] === s && !run.paused) act(); }, run.voice ? 1700 : 1900);
    if (run.voice && !continuing) narrate(token);
  }
  function move(delta) {
    let c = run.chapter, t = run.tip;
    do {
      t += delta;
      if (t < 0) { if (c === 0) return go(0, 0); t = chapters[--c][2].length - 1; }
      if (t >= chapters[c][2].length) { c++; t = 0; }
    } while (c < LAST && run.mode === 'quick' && !quick(chapters[c][2][t][3]));
    go(c, t);
  }
  function perform() {
    if (!run.waiting) return;
    run.waiting = false; $('mt-spot').classList.remove('mt-wait');
    act(); bar();
    if (run.voice && run.held) later = setTimeout(() => { if (!run.paused) move(1); }, 1600);
  }

  /* ---------- Maya's recordings, once `takes` has them ---------- */
  function completed(token) {
    if (token !== generation || run.done) return;
    run.done = true;
    if (run.waiting || run.paused) { run.held = true; return; }
    later = setTimeout(() => { if (run.paused) { run.held = true; return; } move(1); }, 420);
  }
  function fail(token) { // no sound: the words take over
    if (token !== generation) return;
    clearInterval(clock); run.voice = false; run.paused = false; bar(); position();
  }
  function play(blob, token, start, end) {
    if (token !== generation) return;
    if (run.url) URL.revokeObjectURL(run.url);
    run.url = URL.createObjectURL(blob); run.ready = false;
    player513.onloadedmetadata = () => {
      if (token !== generation) return;
      player513.currentTime = start; run.ready = true;
      if (!run.paused) player513.play().catch(() => fail(token));
    };
    player513.onended = () => completed(token);
    player513.onerror = () => fail(token);
    player513.src = run.url;
    if (Number.isFinite(end)) clock = setInterval(() => {
      if (!run?.ready || run.paused || player513.currentTime < end) return;
      const steps = chapters[run.chapter][2], next = steps[run.tip + 1], times = takes[run.chapter];
      if (next && !next[3].coach && !run.waiting && (run.mode !== 'quick' || quick(next[3]))) { // keep the chapter playing when only the light moves
        end = times[run.tip + 2] ?? Infinity;
        go(run.chapter, run.tip + 1, true);
        if (!Number.isFinite(end)) clearInterval(clock);
        return;
      }
      player513.pause(); clearInterval(clock); completed(token);
    }, 25);
  }
  async function narrate(token) {
    const c = run.chapter, t = run.tip;
    try {
      if (step().coach) return play(await clipBlob514('voice/previews/' + character58()[0].split(' ')[0].toLowerCase() + '.mp3'), token, 0, Infinity);
      const blob = await clipBlob514('voice/tour4/' + c + '.mp3'), times = takes[c];
      play(blob, token, times[t] || 0, times[t + 1] ?? Infinity);
    } catch { fail(token); }
  }

  /* ---------- the app's own tour hooks ---------- */
  pauseSecretaryTour = function () {
    if (!run) return;
    run.paused = !run.paused;
    if (run.paused) player513.pause();
    else if (run.held && !run.waiting) return move(1);
    else if (run.ready && !run.done) { const token = generation; player513.play().catch(() => fail(token)); }
    bar();
  };
  renderSecretaryTour = function () { if (run) { document.querySelector('main').inert = true; $('nav').inert = true; } };
  showSecretaryTab = function () {
    if (!secretaryTour) return;
    if (run) return go(secretaryTour.index, 0);
    cancelSecretaryAudio();
    const alone = safe(() => coachLevel630.level(), '') === 'own';
    practice();
    run = { alone, chapter: 0, tip: 0, voice: !!takes && secretaryTour.mode === 'voice', captions: false, open: false };
    stage = ''; dirty = false;
    document.body.classList.add('mt-active');
    document.querySelector('main').inert = true; $('nav').inert = true;
    mount(); stand('today'); choose();
  };
  stopSecretaryTour = function (finished) {
    if (run) {
      const seen = run.done || toured() === 'done';
      try { halt(); } finally {
        run = null;
        handBack();
        safe(() => writeProfilePreference('myfit-tour', seen ? 'done' : today())); // only now: nothing is saved while the tour runs
        $('mt-root')?.remove();
        document.querySelector('main').inert = false; $('nav').inert = false;
        document.body.classList.remove('mt-active');
        if (finished && !secretaryTour.enrollment) secretaryTour.returnTab = 'Home';
      }
    }
    previousStop(finished);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  window.addEventListener('resize', () => { if (run && active.length) position(); });
  setupFinish596 = function () {
    const was = setup596().completed, result = finishSetup.apply(this, arguments);
    if (!was && setup596().completed) {
      tab = 'Home';
      tourWords5171 = true;
      // Not yet: files loaded after this one still save the health answers, goals and meal times when setup finishes.
      // Started here, the tour would send those to its practice copy and they would be lost.
      const mode = setup596().draft.secretaryMode === 'voice' ? 'voice' : 'text';
      setTimeout(() => { if (!run && setup596().completed) startSecretaryTour(mode, false); }, 0);
    }
    return result;
  };
  /* Help & tours: the way back into the tour */
  const help = helpPanel;
  helpPanel = function () {
    const h = help.apply(this, arguments);
    return setup596().completed ? h.replace('</h2>', '</h2><button class="wide" onclick="mayaTour732.start()">Take the tour with Maya</button>') : h;
  };
  window.mayaTour732 = {
    start: () => startSecretaryTour(setup596().draft?.secretaryMode === 'text' ? 'text' : 'voice', false),
    toured, minutes, left: () => { const at = safe(() => JSON.parse(localStorage.getItem(place())), null); return at && chapters[at[1]] && (at[1] || at[2]) ? chapters[at[1]][0] : ''; },
    chapters, state: () => run && { mode: run.mode, chapter: run.chapter, tip: run.tip, key: key(), real: run.real, waiting: run.waiting, after: run.after }
  };
})();

// Keep nudges pending until the user is back in the app.
(() => {
  const needs = needs522;
  needs522 = function() {
    if (secretaryTour || document.querySelector('.orientation-shell,#mt-root')) return null;
    return needs.apply(this, arguments);
  };
  const refresh = updateFab522;
  let button;
  // Measured on the next frame (5.92.8): measuring in the middle of drawing a screen forced an extra layout.
  let sideQueued = false;
  function side() {
    if (sideQueued) return; sideQueued = true;
    requestAnimationFrame(() => {
      sideQueued = false;
      const hint = button?.querySelector('#hint522');
      if (!hint || button.classList.contains('hdr590')) return; // in the header the hint never shows (design590.css): don't measure for it
      const box = button.getBoundingClientRect();
      hint.classList.toggle('to-right', box.left + box.width / 2 < innerWidth / 2);
    });
  }
  const observer = new MutationObserver(side);
  updateFab522 = function() {
    refresh.apply(this, arguments);
    const icon = document.getElementById('ask517');
    if (button !== icon) {
      observer.disconnect();
      button = icon;
      if (button) observer.observe(button, {attributes:true,attributeFilter:['style','class','hidden']});
    }
    const hint = document.getElementById('hint522');
    if (hint && button) {
      button.append(hint);
      side();
    }
  };
  window.addEventListener('resize',side);
  updateFab522();
})();
