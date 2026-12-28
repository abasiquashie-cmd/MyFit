/* 7.4.0 Your plan, explained.
   The Coach tab's "Your plan" card opens a page where your coach explains, in their own voice, the plan they built
   for your goals and why: your goal and a realistic timeline, their approach, your week day by day, how hard,
   food, cardio and recovery, body focus, every exercise with its sets and reps and why, what to expect at weeks 1, 4 and 12, and how they'll check progress and
   what they'll change if it stalls. It is built from your answers every time it opens, so it follows any change.
   Each of the seven coaches has their own approach for each kind of goal, drawn from sound training practice;
   all of them stay honest about what's realistic. The coach picker also shows each coach's full approach.
   Food is explained from your current targets; coach-specific food plans come later. */
(function () {
  'use strict';
  function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function P(s) { return '<p>' + s + '</p>'; }
  function list(a) { a = a.filter(Boolean); if (a.length < 2) return a[0] || ''; return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function r1(n) { return Math.round(n * 10) / 10; }

  var NAMES = ['The Beast', 'The Drill Sergeant', 'The Athlete', 'The Scientist', 'The Personal Trainer', 'The Cheerleader', 'The Zen Coach'];
  var GOAL = {
    fat: ['lose fat', 'lose'], muscle: ['build muscle', 'muscle'], strong: ['get stronger', 'strong'], recomp: ['tone up: lose fat and keep your muscle', 'lose'],
    endure: ['improve your endurance', 'cardio'], heart: ['improve your heart health and fitness', 'cardio'], flex: ['move with more flexibility', 'move'],
    pain: ['move without pain', 'move'], sport: ['perform better at your sport', 'sport'], age: ['stay strong and active as you age', 'move']
  };
  var CARDIO = { fat: 150, muscle: 75, strong: 60, recomp: 110, endure: 200, heart: 150, flex: 90, pain: 100, sport: 120, age: 150 };
  var DAYNAME = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var LIFT = /^(push|pull|lower|upper|full|posterior)$/;
  var WHY = {
    lower: 'front of the legs: squats or leg press, lunges, extensions and calves',
    posterior: 'back of the legs and glutes: hip hinges, hip thrusts and curls',
    push: 'chest, shoulders and triceps',
    pull: 'back and biceps, plus the rear shoulders for posture',
    upper: 'the whole upper body, pushing and pulling',
    full: 'the whole body in one session',
    mobility: 'cardio and mobility, to build your engine and keep you moving well without taxing the muscles you lift with',
    rest: 'rest: this is when the work you did turns into progress'
  };

  /* ---------- who and what ---------- */
  function st() { return safe(function () { return coachMethod730.style(); }, safe(function () { return activeCoach(); }, 4)); }
  function coach() { return safe(function () { return character58(); }, ['Your coach', '', '', '']); }
  function first() { return String(coach()[0] || 'Your coach').split(' ')[0]; }
  function goals() {
    var t = safe(function () { return S.train537; }, {}) || {};
    var main = t.main || ((t.goals || [])[0]) || safe(function () { return { cut: 'fat', bulk: 'muscle', recomp: 'recomp' }[goal518().dir]; }, '') || 'muscle';
    var rest = (t.goals || []).filter(function (g) { return g !== main && GOAL[g]; });
    return { main: GOAL[main] ? main : 'muscle', more: rest };
  }
  function cat() { return GOAL[goals().main][1]; }
  function lvl() { return safe(function () { var t = S.train537 || {}; return t.level === 'exp' && t.adv ? 'adv' : (t.level || 'beginner'); }, 'beginner'); }
  var LV = { beginner: ['new to lifting', 'someone new to lifting'], some: ['fairly new, with some lifting behind you', 'someone with some lifting experience'], exp: ['an experienced lifter', 'an experienced lifter'], adv: ['a seasoned lifter', 'a seasoned lifter'] };
  function lvlText() { return (LV[lvl()] || LV.beginner)[1]; }
  function youAre() { return (LV[lvl()] || LV.beginner)[0]; }
  function weeks() { return safe(function () { return +goal518().weeks || 12; }, 12); }
  function weight() { return safe(function () { return +S.profile.weight || 0; }, 0); }
  function sex() { return safe(function () { return S.profile.sex; }, ''); }
  function age() { return safe(function () { return +S.profile.age || 0; }, 0); }
  function tg() { return safe(function () { return targets(); }, null); }
  function gentle() { return safe(function () { return coachMethod730.gentle(); }, false); }
  function sched() { return safe(function () { return schedule(); }, []) || []; }
  function dayTitle(k) { return safe(function () { return names[k]; }, k) || k; }
  function health() {
    var o = [];
    safe(function () { var h = S.health680; if (h && h.yes && h.yes.length) o.push('health'); });
    safe(function () { var c = S.care686 || {}; if (c.preg === 'pregnant') o.push('pregnant'); else if (c.preg === 'bf' || c.preg === 'post') o.push('postpartum'); });
    safe(function () { if (window.bodyFocus700 && bodyFocus700.postpartum()) o.push('recovering'); });
    if (age() >= 65) o.push('age');
    return o;
  }

  /* ---------- each coach's approach, by kind of goal ---------- */
  var PHIL = [
    { tag: 'High-volume muscle building', say: 'Muscle grows from hard, repeated work and enough food to build with. I give you more sets than most coaches, take your last set close to failure, and make protein the priority every day.',
      train: 'More sets on the moves that matter, body-part days, and isolation work in the 10\u201315 range. The last set of each move goes to about one rep from failure.',
      food: 'Protein at every meal, and enough calories to fuel the volume.', recover: 'Sleep 7\u20139 hours. Volume only works if you recover from it.',
      check: 'Your logbook: are the weights and reps going up? That is the whole story.' },
    { tag: 'Structure and consistency', say: 'Results come from doing the plan, not from finding a better one. You get the same days, the same moves and clear targets, and every set gets logged. Discipline beats motivation.',
      train: 'Fixed rep targets you hit on every set, and a steady weight increase when you hit them all. No guessing.',
      food: 'Set meal times and set targets, planned ahead.', recover: 'Recovery is scheduled like training, and you stick to it.',
      check: 'How many planned sessions and meals you actually completed. Consistency first, then the numbers.' },
    { tag: 'Performance', say: 'Train for what your body can do and the look follows. We build strength on the big lifts, add power and conditioning, and plan lighter weeks so you keep progressing.',
      train: 'A heavy main lift (4 sets of 4\u20136 once you\u2019re ready), a power move on leg days, and a lighter week every fourth week.',
      food: 'Fuel around training: carbs before and after hard sessions, protein spread through the day.', recover: 'Lighter weeks are part of the plan. That is how athletes peak instead of burning out.',
      check: 'Performance markers: top sets on the main lifts and how your conditioning feels.' },
    { tag: 'Data-driven', say: 'I go by evidence and your own numbers. Effort is set by how hard a set feels (RPE), weights follow your logs, and changes are made from trends, not from one good or bad day.',
      train: 'Effort around RPE 7\u20138, about 2\u20133 reps left in the tank, weights adjusted from what you logged, and a lighter week every fifth week.',
      food: 'Calories adjusted from your weekly weight trend, not single weigh-ins.', recover: 'Sleep and soreness from your check-ins decide whether we push or hold.',
      check: 'Weekly averages: bodyweight trend, measurements and training volume over two to four weeks.' },
    { tag: 'Balanced all-round', say: 'A practical plan you can keep doing: good technique, achievable targets and a balance of strength, cardio and mobility. Small steps, done consistently, make big changes.',
      train: 'A balanced week with technique first. Stop each set one or two reps short of failure with good form.',
      food: 'A balanced plate: protein, vegetables, smart carbs and some fat at each meal.', recover: 'Rest days and mobility keep you fresh and injury-free.',
      check: 'A mix of how you feel, your weights going up and your measurements.' },
    { tag: 'Habit building', say: 'Showing up beats being perfect. Shorter sessions you\u2019ll actually do, small wins every week, and no all-or-nothing thinking. Missing a day is normal; we just pick it back up.',
      train: 'Shorter sessions with five moves and two sets on the extras, finishing each set with two or three reps left.',
      food: 'Small swaps you can keep, not a strict diet.', recover: 'Rest is progress too. You deserve it.',
      check: 'Your streak of workouts and meal logs. Every one counts.' },
    { tag: 'Mobility and low impact', say: 'Move with intention and respect your body. Strength that\u2019s gentle on the joints, mobility, steady breathing, and nothing that leaves you wrecked. Long-term, pain-free progress is the goal.',
      train: 'Low-impact versions of the big moves, 10\u201315 smooth reps, at most three sets, and a core or mobility move to finish.',
      food: 'Mindful eating: notice hunger and fullness, eat slowly, enjoy your food.', recover: 'Recovery, breathing and sleep are training too.',
      check: 'How you move and feel day to day: stiffness, energy, sleep, and the measurements.' }
  ];
  /* how each coach gets you to each kind of goal */
  var HOW = {
    lose: [
      'We keep lifting hard so the weight you lose comes from fat, not muscle. Your calories come down a little, protein stays high, and cardio burns the extra. The volume stays up as long as your recovery holds.',
      'You lose fat by being consistent: a modest calorie deficit you hit every day, every session completed and logged, and daily steps. No crash diets, no skipping.',
      'We train for performance and let fat loss come from a moderate deficit. Heavy lifts keep your strength, conditioning burns calories, and you\u2019ll feel fitter as you get leaner.',
      'Fat loss is an energy balance problem. We set a modest deficit, keep protein high to protect muscle, and adjust calories from your two-week weight trend rather than daily swings.',
      'We combine strength training (to keep muscle), cardio and a moderate deficit. Nothing extreme, so you can keep it up until you get there and stay there after.',
      'We start with habits you can keep: regular meals, more walking and short workouts. A small deficit that feels doable beats a big one you quit in week two.',
      'Gentle strength work and daily movement, with mindful eating so you eat a little less without fighting hunger. Slow, steady and kind to your body.'
    ],
    muscle: [
      'More volume, more food, more protein. Muscle responds to hard sets close to failure, so you get extra sets on your main moves and isolation work for the details.',
      'Muscle is built by progressive overload done consistently: hit your targets, log every set, add weight when you hit them all. Repeat for months.',
      'We build muscle with an athletic base: heavy compound lifts for strength, then volume to fill it out, with lighter weeks so you keep growing.',
      'Research points to about 10\u201320 hard sets per muscle a week, 6\u201312 reps (or more), 1\u20133 reps from failure. That\u2019s what your plan delivers, adjusted from your logs.',
      'We grow muscle with good technique, enough sets for each muscle, a small calorie surplus and plenty of protein, and we add weight steadily.',
      'Muscle comes from showing up. Shorter workouts you\u2019ll actually do, a little more food, and celebrating each new rep or pound on the bar.',
      'We build muscle gently: controlled reps in higher ranges that load the muscles without stressing the joints, with good food and recovery.'
    ],
    strong: [
      'Strength comes from moving heavy weight often. You get extra sets on the main lifts and you push them hard, with accessories to fix weak points.',
      'Strength is a skill and a number. Same lifts, fixed targets, steady weight increases, and every set logged so we always know what\u2019s next.',
      'This is my favourite goal. Heavy main lifts in the 4\u20136 range, power work for speed, and planned lighter weeks so you peak instead of stalling.',
      'Strength gains come from heavy work (about 3\u20136 reps) at the right effort. We use RPE so the weight matches how you feel that day, and lighter weeks to manage fatigue.',
      'We get you stronger with the big lifts done well, steady progression and enough recovery. Form first, then weight.',
      'Strength builds from small wins. A little more weight or one more rep each week adds up to a lot.',
      'Strength for everyday life: carrying, climbing stairs, getting up from the floor. Controlled moves, joint-friendly choices, steady progress.'
    ],
    cardio: [
      'Your engine needs work, so cardio is a priority, and we still lift hard to keep muscle and power. Hard sessions, real recovery.',
      'Cardio on a fixed schedule, distance and time logged, built up a little each week. Consistency builds the engine.',
      'We build an aerobic base with mostly easy cardio, add some faster intervals, and keep strength work to stay fast and injury-resistant.',
      'About 80% of your cardio easy (you can talk) and 20% hard. That split is well supported for endurance and heart health. We build volume about 10% a week.',
      'Regular moderate cardio plus some strength work. That combination helps your heart, your stamina and your daily energy.',
      'Every walk, ride or jog counts. We build from where you are, with no pressure to go fast.',
      'Gentle, steady cardio you can breathe through, plus mobility, so your heart gets stronger without wearing you down.'
    ],
    move: [
      'Strong muscles protect joints, so we lift, but you still need mobility work. I\u2019ll push you, and I\u2019ll also respect what your body tells you.',
      'Mobility and strength on a schedule, done every time. Little and often is what changes how you move.',
      'Moving well is athletic. We train balance, control and strength through full ranges of motion.',
      'Flexibility and pain improve with regular, gradual exposure to range of motion and load. We build up slowly and track how you feel.',
      'Mobility, balance and strength in a balanced mix, with good form and no rushing.',
      'Small daily stretches and short strength sessions. You\u2019ll notice you move easier before you notice anything else.',
      'This is my home ground. Mobility, gentle strength and breathing, every movement controlled and pain-free.'
    ],
    sport: [
      'Athletes are built in the weight room. Hard volume and power work make you harder to stop.',
      'Sport performance comes from doing the basics every time: the same drills, the same lifts, logged and improved.',
      'This is what I do. Strength, power, speed and conditioning, planned in blocks with lighter weeks so you\u2019re sharp when it matters.',
      'We train the qualities your sport needs, measure them, and adjust from the data.',
      'Strength, speed and conditioning in a balanced plan that fits around your sport.',
      'Getting better at your sport should be fun. We focus on what you can improve each week.',
      'Mobility and control for a body that moves well and stays injury-free through the season.'
    ]
  };

  /* ---------- honest expectations ---------- */
  function expect() {
    var c = cat(), w = weight(), l = lvl(), f = sex() === 'female', o = {};
    if (c === 'lose') {
      var lo = w ? r1(w * 0.005) : 0, hi = w ? r1(w * 0.01) : 0;
      o.rate = w ? 'A realistic, healthy rate is about ' + lo + '\u2013' + hi + ' lb a week (0.5\u20131% of your body weight). Faster than that usually costs muscle and is hard to keep up.' : 'A realistic, healthy rate is about 0.5\u20131% of your body weight a week.';
      o.w1 = 'The scale may drop quickly at first; much of that is water. Don\u2019t judge the plan yet.';
      o.w4 = 'About 2\u20134% of your weight down, a smaller waist, and your strength holding.';
      o.w12 = 'Around 5\u201310% down if you stay consistent, with clothes fitting differently. Some weeks the scale won\u2019t move; that\u2019s normal.';
    } else if (c === 'muscle') {
      var m = { beginner: f ? '0.5\u20131' : '1\u20132', some: f ? '0.5\u20130.75' : '0.75\u20131.5', exp: f ? '0.25\u20130.5' : '0.5\u20131', adv: '0.25\u20130.5' }[l];
      o.rate = 'Honestly: about ' + m + ' lb of muscle a month is realistic for ' + lvlText() + '. It\u2019s slower than social media suggests, and that\u2019s fine; it adds up.';
      o.w1 = /^(exp|adv)$/.test(l) ? 'Settling into the new exercises and finding your working weights. Expect a little soreness from moves you haven\u2019t done in a while.' : 'Learning the moves and some soreness. Soreness isn\u2019t the goal, it fades.';
      o.w4 = l === 'beginner' ? 'Your weights will have gone up a lot; most of that early gain is your nervous system learning the moves.' : 'Steady increases in weight or reps on most moves.';
      o.w12 = 'Visible change in the mirror and in your arm, chest and thigh measurements.';
    } else if (c === 'strong') {
      o.rate = l === 'beginner' ? 'New lifters can often add weight almost every session for the first few months.' : 'As ' + lvlText() + ', expect smaller jumps: a few pounds on your main lifts each month is real progress.';
      o.w1 = 'Getting the technique right and finding your starting weights.';
      o.w4 = 'Your main lifts clearly heavier than week 1.';
      o.w12 = l === 'beginner' ? 'Main lifts often 20\u201340% heavier than where you started.' : 'Several new personal bests on your main lifts.';
    } else if (c === 'cardio') {
      o.rate = 'Fitness improves in steps. Build your weekly cardio by about 10% at a time.';
      o.w1 = 'Finding a comfortable pace. If you can\u2019t talk, slow down.';
      o.w4 = 'The same pace feels easier and your breathing settles faster.';
      o.w12 = 'Noticeably longer or faster sessions, and often a lower resting heart rate.';
    } else if (c === 'move') {
      o.rate = 'Mobility and joint comfort improve gradually with regular practice; little and often beats long sessions now and then.';
      o.w1 = 'Moving a little easier after each warm-up.';
      o.w4 = 'More range of motion and less stiffness in the morning.';
      o.w12 = 'Everyday things (stairs, getting up, reaching) feel easier. If pain gets worse instead of better, see a doctor or physiotherapist.';
    } else {
      o.rate = 'Speed and power build more slowly than strength; consistency over a season is what counts.';
      o.w1 = 'Learning the moves and the drills.';
      o.w4 = 'Stronger and more confident in your movements.';
      o.w12 = 'Measurable gains in strength and power, and you should feel it in your sport.';
    }
    return o;
  }
  function stall() {
    var c = cat(), s = st();
    var a = {
      lose: 'If your weekly average weight hasn\u2019t moved for 2\u20133 weeks, we\u2019ll trim about 150\u2013200 calories a day or add daily steps. One change at a time, never a crash.',
      muscle: 'If your weight hasn\u2019t gone up at all in 3\u20134 weeks, we\u2019ll add about 150 calories a day. If your lifts stall, we\u2019ll look at sleep and recovery before adding more work.',
      strong: 'If a lift stalls for two sessions in a row, we\u2019ll take a lighter week or change the reps for a few weeks, then build back up.',
      cardio: 'If your sessions stop feeling easier, we\u2019ll hold the volume for a week, then add a little intensity rather than more time.',
      move: 'If things stop improving, we\u2019ll change the moves or slow down. If anything hurts more, we stop that move and get it checked.',
      sport: 'If progress stalls, we\u2019ll take a lighter week, then change the focus of the next block.'
    }[c];
    var by = { 0: ' And if you\u2019re recovering well, I\u2019ll add volume before anything else.', 1: ' But first I\u2019ll check you actually did the plan. Most stalls are missed sessions.', 2: ' Lighter weeks are already built in; often that\u2019s all it takes.', 3: ' I\u2019ll only change one thing at a time, so we know what worked.', 5: ' And a slow week is not a failure. We keep going.', 6: ' Rest and patience come first.' }[s] || '';
    return a + by;
  }

  /* ---------- each exercise, and why ---------- */
  var WHYX = [
    /* 7.6.0 the coaches' own picks; listed first because their names overlap with the general entries below */
    [/power clean|hang clean|snatch/i, 'An explosive full-body lift: trains your hips to produce force fast, the basis of jumping and sprinting.'],
    [/sled/i, 'Pushing or pulling a heavy sled: leg drive and conditioning with almost no strain on the joints.'],
    [/burpee|thruster|battle rope|wall ball|clean and press/i, 'A conditioning finisher: short, hard work at the end that builds fitness and grit without taking away from the lifts.'],
    [/rack pull/i, 'A deadlift from knee height: lets you hold heavy weight to build the upper back, traps and grip.'],
    [/adduction/i, 'Strengthens the inner thighs, which steady the knees and hips in squats and lunges.'],
    [/v.up|flutter|toes.to.bar|stir the pot|landmine rotation|turkish get.up/i, 'Core strength and control, which protects your back during the heavier lifts.'],
    [/calf raise/i, 'Calves need direct work to grow; they respond best to a full stretch at the bottom and higher reps.'],
    [/incline (dumbbell )?curl/i, 'A curl with your arms behind you, which works the biceps in a long stretch: a strong signal for growth.'],
    [/preacher curl/i, 'The arm is braced on a pad, so the biceps do all the work with no swinging.'],
    [/incline y raise/i, 'Works the lower traps and rear shoulders, which keep the shoulder blades healthy for all your pressing.'],
    [/close.grip (lat )?pulldown|straight.arm pulldown|band pulldown/i, 'A vertical pull aimed at the lats, the big back muscles that give width.'],
    [/sissy squat/i, 'Leaning back over bent knees works the quads through their longest stretch, with no weight needed.'],
    [/cossack/i, 'A deep side-to-side squat: strength and mobility for the hips and inner thighs, and it trains you to move sideways.'],
    [/smith machine squat/i, 'A squat on a fixed track, so the quads can be pushed hard and every rep is the same, which makes progress easy to measure.'],
    [/wall sit/i, 'Holding a squat against the wall builds leg endurance with no impact on the knees.'],
    [/pull.through/i, 'A hip hinge with the cable pulling you back: trains the glutes and hamstrings with very little load on the spine.'],
    [/glute kickback|abduction|lateral walk|frog pump/i, 'Targets the glutes, especially the upper glutes that shape the hips and steady the knees.'],
    [/pike push.up/i, 'A push-up with your hips high, which shifts the work to the shoulders: overhead strength with no equipment.'],
    [/knee raise|mountain climber/i, 'Core strength and control, which protects your back during the heavier lifts.'],
    [/renegade row/i, 'A row from a plank: back strength and an anti-rotation core challenge in one move.'],
    [/rear delt|reverse pec deck|w raise/i, 'Works the rear shoulders and upper back to balance all the pressing and help your posture.'],
    [/kettlebell deadlift/i, 'Teaches the deadlift with a weight held between your feet: the whole back of the body, with less load on the spine.'],
    [/nordic/i, 'One of the most effective moves for strong hamstrings, and well proven for preventing hamstring strains in sport.'],
    [/copenhagen/i, 'Strengthens the inner thighs and side core, which protects the groin in sports with cutting and kicking.'],
    [/box jump|kettlebell swing|medicine ball slam|jump squat|broad jump/i, 'Trains power: producing force fast, which carries over to sport and everyday quickness.'],
    [/leg extension/i, 'Isolates the front of the thighs (quads) to add size after the heavier leg moves.'],
    [/hamstring curl|leg curl/i, 'Works the hamstrings at the knee, which squats and hip hinges don\u2019t fully cover.'],
    [/romanian|\brdl\b|good morning|hip hinge|hamstring walkout|stiff.leg/i, 'A hip hinge: strengthens the hamstrings and glutes through a long stretch, and teaches you to lift with your hips instead of your lower back.'],
    [/deadlift/i, 'Builds the whole back of the body, plus grip and core. One of the best moves for total-body strength.'],
    [/back squat|front squat|barbell squat|safety bar squat/i, 'The main lower-body strength builder: quads, glutes and core working together under a heavy load.'],
    [/goblet squat/i, 'A squat with the weight held in front, which keeps your chest up and your back safe. Easy to learn, easy on the joints.'],
    [/hack squat|leg press/i, 'Loads the quads and glutes heavily without balancing a bar on your back, so you can push hard safely.'],
    [/bodyweight squat|air squat|box squat|sit.to.stand/i, 'The squat pattern with no load: builds leg strength and the ability to get up and down easily.'],
    [/hip thrust|glute bridge/i, 'Targets the glutes directly, with very little stress on the lower back.'],
    [/lunge|split squat|step.up|bulgarian/i, 'One leg at a time: evens out left and right, and builds balance and hip stability.'],
    [/calf/i, 'Calves need direct work to grow; they respond best to a full stretch at the bottom and higher reps.'],
    [/fly|pec deck|crossover/i, 'Isolates the chest through a big stretch, adding size without heavy pressing on the shoulders.'],
    [/tricep|pushdown|skull|close.grip|\bdips?\b|kickback/i, 'Isolates the triceps, which make up about two-thirds of your upper arm.'],
    [/overhead press|shoulder press|military|arnold|push press|landmine press/i, 'Builds the shoulders and triceps, and the overhead strength you use for lifting things onto shelves.'],
    [/bench press|chest press|push.up|floor press|incline|decline/i, 'Your main pushing move: chest, front of the shoulders and triceps.'],
    [/lateral raise/i, 'Targets the side of the shoulders, which gives the upper body width. Light weight and higher reps keep the shoulder joint happy.'],
    [/face pull|reverse fly|rear delt|pull.apart|t.raise|y.raise/i, 'Works the rear shoulders and upper back to balance all the pressing and help your posture.'],
    [/pulldown|pull.up|chin.up|pullover/i, 'A vertical pull: builds the lats, the big back muscles that give width, along with the biceps.'],
    [/row/i, 'A horizontal pull: thickens the middle of the back and improves posture, balancing your pressing.'],
    [/shrug/i, 'Targets the upper traps, the muscles between your neck and shoulders.'],
    [/curl/i, 'Isolates the biceps for arm size and elbow strength.'],
    [/farmer|carry|suitcase/i, 'Grip, core and posture under load: very practical, everyday strength.'],
    [/plank|dead bug|bird dog|pallof|crunch|leg raise|hollow|\bab\b|sit.up|twist|woodchop/i, 'Core strength and control, which protects your back during the heavier lifts.'],
    [/balance|single.leg stand|single.leg/i, 'Balance and ankle stability, which help prevent falls and injuries.'],
    [/back extension|superman|hyperextension/i, 'Strengthens the lower back muscles so they can support you under load.'],
    [/stretch|90\/90|mobility|cat.cow|thread|opener|circle|swing/i, 'Mobility: keeps your joints moving through their full range.']
  ];
  var POWER = /box jump|kettlebell swing|medicine ball slam|jump squat|broad jump|power clean|hang clean|kettlebell snatch|sled push/i;
  var FINISHER = /burpee|thruster|battle rope|wall ball|clean and press|mountain climber|jump squat|sled push/i;
  function whyX(n) { for (var i = 0; i < WHYX.length; i++) if (WHYX[i][0].test(n)) return WHYX[i][1]; return 'Adds extra work for the muscles you\u2019re training today.'; }
  var MAINWHY = { 0: ' It gets an extra set: The Beast puts more volume where it pays off most.', 2: ' Kept heavy, because performance starts with strength.', 3: ' Pick a weight that leaves 2\u20133 reps in the tank (RPE 7\u20138).', 5: ' Just a few sets, so the session stays short and doable.', 6: ' Smooth and controlled; no grinding reps.' };
  function whyReps(r, n, isMain, seen) {
    if (/sec/.test(r)) return 'Held for time, to build endurance and control.';
    var kd = measure737.kind(n); // 7.37.0 a sled goes by metres, an assisted machine by how little help it gives
    if (kd === 'sled') return 'Measured in metres, not reps: keep moving for the whole distance, then add weight.';
    if (FINISHER.test(n) && seen._last) return 'Done last, as a finisher: push the pace, but keep every rep clean.';
    if (POWER.test(n)) return 'Few reps, so every one is fast and explosive. It\u2019s done first, while you\u2019re fresh, because power fades quickly with fatigue.';
    var m = String(r).match(/(\d+)(?:\s*[\u2013-]\s*(\d+))?/); if (!m) return '';
    var lo = +m[1], hi = +(m[2] || m[1]);
    var cls = hi <= 6 ? 'str' : lo >= 15 || hi >= 20 ? 'end' : lo >= 10 ? 'high' : 'mid';
    var full = { str: 'Low reps with heavy weight build strength: your body learns to use more of the muscle.',
      end: 'High reps for muscle endurance; they suit small muscles that recover quickly.',
      high: 'Higher reps with a lighter weight: plenty of stimulus for the muscle with less strain on the joints.',
      mid: 'This middle range is the best all-round range for building muscle, and still heavy enough to get stronger.' }[cls];
    var short = { str: 'Heavy and low reps again, for strength.', end: 'High reps again, for endurance.',
      high: 'Lighter and higher reps, so you can keep good form as you tire.', mid: 'The same muscle-building range, with a weight you can control for every rep.' }[cls];
    var t = seen[cls] ? short : full; seen[cls] = 1;
    if (isMain) t += ' It comes first among the lifts, while you\u2019re freshest, because it\u2019s the most demanding move.' + (MAINWHY[st()] || '');
    if (!m[2] && !/side/.test(r)) t += ' A fixed target: hit it on every set, then ' + (kd === 'help' ? 'take a little help off.' : 'add weight.');
    return t;
  }
  function exercises() {
    var days = sched(), seen = {}, out = '', today = (new Date().getDay() + 6) % 7, opened = false;
    days.forEach(function (k, i) {
      var turns = !!(window.shortday728 && shortday728.turns()); // 7.48.0 short days take turns, so each one is listed
      if (!LIFT.test(k) || (seen[k] && !turns)) return; seen[k] = 1;
      var rows = safe(function () { return turns ? shortday728.on(i, function () { return exerciseList(k); }) : exerciseList(k); }, []) || [];
      if (!rows.length) return;
      var open = !opened && (i >= today || i === (turns ? days.length - 1 - days.slice().reverse().findIndex(function (x) { return LIFT.test(x); }) : days.lastIndexOf(k))); if (open) opened = true;
      out += '<details class="cp740-day"' + (open ? ' open' : '') + '><summary>' + DAYNAME[i] + ': ' + E(dayTitle(k)) + ' <small>' + rows.length + ' exercises</small></summary><ol class="cp740-ex">' +
        (function () {
          var seen = {}, main = -1;
          rows.forEach(function (row, j) { if (main < 0 && !POWER.test(row) && !/sec/.test(row)) main = j; });
          return rows.map(function (row, j) {
            var p = String(row).split('|'), n = p[0], sets = p[1], r = p[2] || '';
            seen._last = j === rows.length - 1 && j > 0;
            return '<li><b>' + E(n) + '</b><em>' + E(sets) + ' \u00d7 ' + E(r) + '</em><span>' + E(whyX(n)) + ' ' + E(whyReps(r, n, j === main, seen)) + '</span></li>';
          }).join('');
        })() + '</ol></details>';
    });
    if (!out) return '';
    return sec('Your exercises, and why', P('Every move is there for a reason. The order matters too: big moves that use the most muscle come first, smaller finishing moves last. Tap a day to see it.') + out +
      P('<small>Exercises you can\u2019t do with your equipment, or that clash with a limit you set, are already swapped out. Any move can still be swapped during a workout.</small>'));
  }

  /* ---------- the page ---------- */
  function count(days) {
    var n = function (re) { return days.filter(function (k) { return re.test(k); }).length; };
    var a = n(LIFT), b = n(/^mobility$/), c = n(/^rest$/), o = [a + ' strength day' + (a === 1 ? '' : 's')];
    var e = safe(function () { return days.filter(function (k, i) { if (k !== 'mobility') return false; var d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + i); return coachMoves760.easyAt(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')); }).length; }, 0);
    if (b - e) o.push((b - e) + ' cardio day' + (b - e === 1 ? '' : 's'));
    if (e) o.push(e + ' easy day' + (e === 1 ? '' : 's'));
    if (c) o.push(c + ' rest day' + (c === 1 ? '' : 's'));
    return list(o);
  }
  function spaced(days) { for (var i = 0; i < 7; i++) { var a = days[i], b = days[(i + 1) % 7]; if (a && LIFT.test(a) && a === b) return false; if (a === 'full' && b && LIFT.test(b) || b === 'full' && a && LIFT.test(a)) return false; } return true; }
  function sec(h, body) { return '<section class="cp740-s"><h2>' + E(h) + '</h2>' + body + '</section>'; }
  function page() {
    var s = st(), c = coach(), g = goals(), ph = PHIL[s] || PHIL[4], cat0 = cat(), hl = health(), ex = expect(), t = tg();
    var w = safe(function () { return coachMethod730.week(s); }, null);
    var bf = safe(function () { return bodyFocus700.summary(); }, '');
    var more = g.more.map(function (k) { return GOAL[k][0]; });
    var h = '<div class="rd cp740">' +
      '<div class="st711-top"><button type="button" class="st711-back" onclick="coachPlan740.back()" aria-label="Back">\u2039 Back</button></div>' +
      '<div class="rd-head"><h1>Your plan</h1></div>' +
      '<p class="cp740-by">From ' + E(c[0]) + ', ' + E(NAMES[s]) + ' \u00b7 ' + E(ph.tag) + '</p>';

    h += sec('Your goal', P('You want to <b>' + E(GOAL[g.main][0]) + '</b>' + (more.length ? ', and also to ' + E(list(more)) : '') + '. We\u2019ve set ' + weeks() + ' weeks for this first block, and you\u2019re ' + E(youAre()) + '.') +
      P(E(ex.rate)) +
      (bf ? P('Your body focus: ' + E(bf) + '. Your plan adds work where you want to build or tone. Slimming one area comes from losing fat overall, not from exercises for that spot; I won\u2019t pretend otherwise.' + (/Slim/.test(bf) && safe(function () { return goal518().dir; }, '') === 'bulk' ? ' And to be straight with you: while you\u2019re eating to build muscle, your body fat won\u2019t drop much. We can follow this block with a fat-loss or recomp phase.' : '')) : ''));

    h += sec('My approach', P(E(ph.say)) + P('<b>For your goal:</b> ' + E(HOW[cat0][s])) +
      (c[2] ? P('<small>My background: ' + E(c[2]) + '. (A fictional coach; the career history is invented.)</small>') : ''));

    var days = sched();
    if (days.length) {
      h += sec('Your week', '<ul class="cp740-week">' + days.map(function (k, i) {
        /* 7.6.3 an easy day is named by the coach, in their words */
        var dt = (function () { var d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + i); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
        var et = k === 'mobility' ? safe(function () { return coachMoves760.easyTitle(dt); }, null) : null;
        var rt = k === 'mobility' ? safe(function () { return coachMoves760.runTitle(dt); }, null) : null; // 7.48.0
        var title = rt || et || (k === 'mobility' ? safe(function () { return coachMoves760.mobBase(); }, dayTitle(k)) : dayTitle(k));
        return '<li><b>' + DAYNAME[i] + ': ' + E(title) + '</b><span>' + E(rt ? 'A run for your run goal.' : et ? coachMoves760.easyLine(dt) : WHY[k] || '') + '</span></li>';
      }).join('') + '</ul>' +
      P('That\u2019s ' + count(days) + '.' + (spaced(days) ? ' Strength days are arranged so the same muscles aren\u2019t trained hard two days in a row; they need about 48 hours to recover.' : '')));
    }

    h += sec('How hard', P(E(ph.train)) +
      (w ? P('This week that\u2019s about <b>' + w.sets + ' working sets</b>' + (w.main ? ', with your main lifts at ' + E(w.main) + ' reps' : '') + '.' + (w.lighter ? ' This is a lighter week: fewer sets so your body can catch up.' : '')) : '') +
      P('<b>Effort:</b> ' + E(safe(function () { return coachMethod730.effort(s); }, '')) + '.') +
      P('<b>Progress:</b> when you hit the top of the rep range on every set with good form, the weight goes up next time. The app works out your next targets from what you log.') +
      (gentle() && (s === 0 || s === 2) ? P('I\u2019m keeping my approach at a gentle level for now, based on your experience and health answers. As you build up, it can step up too.') : ''));

    h += exercises();

    var food = '';
    if (t) food += P('Your daily targets: about <b>' + Math.round(t[0]).toLocaleString('en-CA') + ' calories</b> and <b>' + Math.round(t[1]) + ' g protein</b>.');
    var dir = safe(function () { return goal518().dir; }, '');
    food += P(dir === 'cut' ? 'That\u2019s a moderate calorie deficit: enough to lose fat steadily without draining your training.' : dir === 'bulk' ? 'That\u2019s a small surplus: enough to build muscle without adding much fat.' : dir === 'recomp' ? 'That\u2019s close to maintenance, with high protein, so you can lose fat and keep (or even build) muscle.' : 'That\u2019s set to support your training and energy.');
    food += P('Protein matters most for keeping and building muscle; spread it over your meals. ' + E(ph.food));
    food += safe(function () { return window.coachFood790 ? coachFood790.section(P) : ''; }, ''); // 7.9.0 the coach's food approach
    h += sec('Food', food);

    var cm = CARDIO[g.main] || 120;
    /* 7.6.2 what the week actually plans, so the promise matches the plan */
    var wk = safe(function () {
      var n = 0, days = 0, fins = 0, lifts = 0;
      c537._t.weekPlan().plan.forEach(function (d) { if (d.main === 'S') lifts++; if (d.main === 'C') { n += +d.min || 0; days++; } else if (d.main === 'S' && d.fin) { n += +d.fin || 0; fins++; } });
      return { n: n, days: days, fins: fins, lifts: lifts };
    }, null);
    var planned = wk && wk.n ? P('Your week plans about <b>' + wk.n + ' minutes</b>' + (wk.days ? ' (' + wk.days + ' cardio day' + (wk.days > 1 ? 's' : '') + (wk.fins ? ' and ' + wk.fins + ' short finisher' + (wk.fins > 1 ? 's' : '') + ' after lifting' : '') + ')' : wk.fins ? ' (as short cardio after lifting)' : '') + '.' +
      (wk.n < cm - 10 ? (function () {
        var free = Math.max(1, 7 - wk.lifts - wk.days), per = Math.min(45, Math.max(10, Math.ceil((cm - wk.n) / free / 5) * 5));
        return ' The rest can come from everyday walking: about ' + per + ' minutes on each of your other ' + free + ' day' + (free > 1 ? 's' : '') + ' closes the gap.';
      })() : '')) : '';
    h += sec('Cardio and recovery', P('Aim for about <b>' + cm + ' minutes of cardio a week</b>' + (cat0 === 'muscle' || cat0 === 'strong' ? ', mostly easy, so it helps your heart and recovery without eating into your strength work' : cat0 === 'cardio' ? ', mostly at a pace where you can still talk, with some harder efforts' : '') + '. Walking counts.') + planned +
      P(E(ph.recover) + ' Most adults do best on 7\u20139 hours of sleep.'));

    h += safe(function () { return window.growth770 ? growth770.seen(sec, P) : ''; }, ''); // 7.7.0
    h += safe(function () { return window.adapt780 ? adapt780.seen(sec, P) : ''; }, ''); // 7.8.0
    h += safe(function () { return window.foodLearn711 ? foodLearn711.seen(sec, P) : ''; }, ''); // 7.11.0
    h += sec('What to expect', '<ul class="cp740-exp"><li><b>Week 1</b><span>' + E(ex.w1) + '</span></li><li><b>Week 4</b><span>' + E(ex.w4) + '</span></li><li><b>Week 12</b><span>' + E(ex.w12) + '</span></li></ul>');

    h += sec('Checking progress', P('<b>What I watch:</b> ' + E(ph.check)) + P('Weigh in a few mornings a week and look at the weekly average; measure every 2 weeks; take photos every 4.') + P('<b>If it stalls:</b> ' + E(stall())));

    if (hl.length) {
      var notes = [];
      if (hl.indexOf('health') >= 0) notes.push('You answered yes on the health check, so please get your doctor\u2019s OK before training hard, and stop if you feel chest pain, dizziness or unusual shortness of breath.');
      if (hl.indexOf('pregnant') >= 0) notes.push('During pregnancy there\u2019s no calorie deficit, and your workouts follow your doctor or midwife\u2019s advice. After the first trimester, avoid lying flat on your back.');
      if (hl.indexOf('recovering') >= 0) notes.push('While you\u2019re still recovering after the birth, core work follows the gentle path. A pelvic-floor physiotherapist can check you in a few minutes.');
      if (hl.indexOf('age') >= 0) notes.push('At your age the plan builds up gradually and favours balance and joint-friendly moves. Strength training is one of the best things you can do for staying independent.');
      h += sec('Your safety', notes.map(P).join(''));
    }

    h += '<p class="cp740-foot">This plan updates whenever you change your goals, days, coach or body focus. <button type="button" class="rd-link" onclick="settings711.open()">Change settings \u203a</button></p></div>';
    return h;
  }

  var from = 'Coach';
  var render0 = render;
  window.render = render = function () {
    var out = render0.apply(this, arguments);
    try {
      if (tab === 'Plan') { var app = document.getElementById('app'); if (app) app.innerHTML = page(); }
      document.body.classList.toggle('cp740-on', tab === 'Plan');
      // the Coach tab: a card for the plan
      if (tab === 'Coach') {
        var hero = document.getElementById('rdCoachPlan'); // 7.22.0 inside the Your plan pull-down
        if (hero && !document.getElementById('cp740-card')) {
          var g = goals(), ph = PHIL[st()] || PHIL[4];
          redesign596.foldHint('CoachPlan', ph.tag);
          hero.insertAdjacentHTML('afterbegin', '<section class="rd-card" id="cp740-card">' +
            '<h3>How ' + E(first()) + ' will help you ' + E(GOAL[g.main][0].split(':')[0]) + '</h3><p class="rd-meta">' + E(ph.tag) + ': ' + E(ph.say.split('. ')[0]) + '.</p>' +
            '<button class="rd-primary" onclick="coachPlan740.open()">Read your plan</button></section>');
        }
      }
      // the Workout tab's method line links here
      var n = document.getElementById('cm730-note');
      if (n && !n.querySelector('.cp740-why')) n.insertAdjacentHTML('beforeend', ' <button type="button" class="rd-link cp740-why" onclick="coachPlan740.open()">Why? \u203a</button>');
    } catch (e) { console.warn('coachplan740', e); }
    return out;
  };
  /* the coach picker: the coach's full approach */
  function approach(s) {
    var ph = PHIL[s] || PHIL[4];
    return '<details class="cp740-phil"><summary>' + E(NAMES[s]) + '\u2019s full approach</summary>' +
      P(E(ph.say)) + '<ul><li><b>Training:</b> ' + E(ph.train) + '</li><li><b>Food approach:</b> ' + E(ph.food) + '</li><li><b>Recovery:</b> ' + E(ph.recover) + '</li><li><b>Progress:</b> ' + E(ph.check) + '</li></ul>' +
      P('<b>For your goal (' + E(GOAL[goals().main][0]) + '):</b> ' + E(HOW[cat()][s])) + '</details>';
  }
  safe(function () {
    var ap0 = avatarPanel;
    window.avatarPanel = avatarPanel = function () {
      var h = ap0.apply(this, arguments);
      try {
        var s = typeof previewCoach !== 'undefined' && previewCoach != null ? previewCoach : activeCoach();
        return h.replace('<button class="wide confirm"', approach(s) + '<button class="wide confirm"');
      } catch (e) { return h; }
    };
  });

  window.coachPlan740 = {
    open: function () { safe(function () { closeSheet517(); }); if (tab !== 'Plan') from = tab || 'Coach'; tab = 'Plan'; render(); window.scrollTo(0, 0); },
    back: function () { tab = from && from !== 'Plan' ? from : 'Coach'; render(); window.scrollTo(0, 0); },
    page: page, approach: approach, PHIL: PHIL, HOW: HOW, expect: expect, goals: goals
  };

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.cp740-by{color:var(--k-a5ef91,#a5ef91);font-weight:600;margin:-4px 0 14px}' +
    '.cp740-s{margin:0 0 14px;padding:16px;border-radius:16px;background:var(--k-17261c,#17261c);border:1px solid var(--k-26392b,#26392b)}' +
    '.cp740-s h2{margin:0 0 8px;font-size:1.05rem}.cp740-s p{margin:8px 0;line-height:1.5}.cp740-s small{color:var(--k-9fb3a4,#9fb3a4)}' +
    '.cp740-week,.cp740-exp{list-style:none;margin:6px 0;padding:0}.cp740-week li,.cp740-exp li{padding:8px 0;border-bottom:1px solid var(--k-26392b,#26392b)}.cp740-week li:last-child,.cp740-exp li:last-child{border-bottom:0}' +
    '.cp740-week b,.cp740-exp b{display:block}.cp740-week span,.cp740-exp span{display:block;color:var(--k-b9cfbc,#b9cfbc);font-size:.92rem;margin-top:2px;line-height:1.45}' +
    '#cp740-card h3{margin:4px 0 6px}#cp740-card p{font-size:.95rem!important;font-weight:400!important;color:var(--k-b9cfbc,#b9cfbc)!important;line-height:1.45;margin:0}#cp740-card .rd-primary{margin-top:10px;width:100%}' +
    '.cp740-day{margin:10px 0;border:1px solid var(--k-26392b,#26392b);border-radius:12px;padding:10px 12px}.cp740-day summary{font-weight:600;cursor:pointer}.cp740-day summary small{color:var(--k-9fb3a4,#9fb3a4);font-weight:400;margin-left:6px}' +
    '.cp740-ex{margin:8px 0 0;padding-left:20px}.cp740-ex li{padding:8px 0;border-bottom:1px solid var(--k-26392b,#26392b)}.cp740-ex li:last-child{border-bottom:0}.cp740-ex b{display:block}.cp740-ex em{display:block;font-style:normal;color:var(--k-a5ef91,#a5ef91);font-weight:600;margin:2px 0}.cp740-ex span{display:block;color:var(--k-b9cfbc,#b9cfbc);font-size:.92rem;line-height:1.45}' +
    '.cp740-foot{color:var(--k-9fb3a4,#9fb3a4);font-size:.9rem}.cp740-why{display:inline;width:auto!important;padding:0!important;margin:0 0 0 4px!important}' +
    '.cp740-phil{margin:10px 0 14px;padding:12px 14px;border-radius:14px;border:1px solid var(--k-35503c,#35503c)}.cp740-phil summary{font-weight:600;cursor:pointer}.cp740-phil ul{margin:6px 0 0 18px;padding:0}.cp740-phil li{margin:5px 0;line-height:1.45}' +
    '</style>');
})();
