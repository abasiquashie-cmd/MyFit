/* Continue setup into Maya's walkthrough of the actual app. */
(function () {
  'use strict';

  const finishSetup = setupFinish596;
  const drawTour = renderSecretaryTour;
  const drawSetup = setupHTML596;
  setupHTML596 = function () {
    return drawSetup.apply(this, arguments).replace('>Save my program</button>', '>Save and start app tour</button>');
  };
  const button = (text) => byText519('#app button, #app summary', text);
  const profileTab = () => [...document.querySelectorAll('#nav button')].find(
    (item) => item.textContent.trim() === 'Profile'
  );
  const firstVisible = (...finders) => () => finders.map((find) => find()).find(
    (item) => item && item.getClientRects().length
  );
  const section = (name) => section519(name);
  const tourSteps = [
    ['Home', 'Dashboard', 'tour-09-dashboard', 27, [
      [0.7, button(/start workout|live workout/i)],
      [5, q519('.dash-rings')],
      [15, button(/log food|add water/i)],
      [21, firstVisible(section(/today’s plan|today.s plan/i), button(/i ate this|swap/i))]
    ]],
    ['Food', 'Food', 'tour-10-food', 25, [
      [0.7, button(/snap meal/i)],
      [8, button(/search food|more ways to log|barcode/i)],
      [18, button(/i.m hungry|meal ideas/i)]
    ]],
    ['Planner', 'Planner', 'tour-11-planner', 25, [
      [0.7, q519('.seg517 button:nth-child(1)')],
      [5, firstVisible(button(/browse recipes|swap/i), q519('.dates517'))],
      [11, q519('.seg517 button:nth-child(2)'), {do: () => openPlannerSection517('Workouts')}],
      [16, firstVisible(q519('.total517'), q519('.seg517 button:nth-child(3)')), {do: () => openPlannerSection517('Groceries')}]
    ]],
    ['Workout', 'Workout', null, 22, [
      [0.7, button(/start workout|live workout/i)],
      [6, firstVisible(button(/how to do it|watch demo/i), q519('details.workout-example'))],
      [12, button(/workout log|personal records|my gym/i)]
    ], 'Start your planned workout here. During a session, open an exercise demonstration, record your weight and reps, and use the rest timer. Swap a movement if you need an alternative. Your workout log and personal records help you see what is changing.'],
    ['Coach', 'Coach', 'tour-19-understanding-coach', 23, [
      [0.7, firstVisible(button(/talk to|manage coach|customize coach/i), section(/coach/i))],
      [10, firstVisible(section(/program|daily briefing/i), button(/program|today/i))]
    ]],
    ['Coach', 'Daily coaching', 'tour-20-daily-coaching', 20, [
      [0.7, firstVisible(section(/daily briefing|today/i), button(/today|check.in/i))],
      [7, firstVisible(section(/this week|weekly/i), button(/this week|weekly/i))]
    ]],
    ['Progress', 'Progress', 'tour-13-progress', 24, [
      [0.7, firstVisible(section(/weight|progress/i), q519('#app h2'))],
      [11, button(/progress report/i)]
    ]],
    ['Profile', 'Profile and help', 'tour-14-profile-help', 23, [
      [0.7, button(/my plan|goals|my gym/i)],
      [8, button(/^app$|settings|data and backup/i)],
      [14, button(/help and tours|safety guide/i)]
    ]]
  ];

  secretaryTabs.splice(0, secretaryTabs.length, ...tourSteps.map(
    ([page, title, clip, , , words]) => [page, title, clip ? hostLine514[clip] : words]
  ));
  tourDesign519.splice(0, tourDesign519.length, ...tourSteps.map((step) => step[3]));
  tourCues519.splice(0, tourCues519.length, ...tourSteps.map((step) => step[4]));

  renderSecretaryTour = function () {
    drawTour();
    const overlay = document.getElementById('secretaryOverlay');
    if (!secretaryTour || !overlay) return;

    const buttons = overlay.querySelector('.dockbtns5171');
    if (buttons && secretaryTour.index > 0) {
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'alt';
      back.textContent = 'Back';
      back.onclick = () => {
        secretaryTour.index--;
        showSecretaryTab();
      };
      buttons.prepend(back);
    }
    if (['Progress', 'Profile'].includes(tab)) {
      profileTab()?.classList.add('tour-target5171');
    }
  };

  showSecretaryTab = function () {
    cancelSecretaryAudio();
    const tour = secretaryTour;
    if (!tour) return;
    const step = secretaryTabs[tour.index];
    if (!step) {
      stopSecretaryTour(true);
      return;
    }

    if (tour.mode !== 'voice') tourWords5171 = true;
    const [page, , narration] = step;
    if (page === 'Food') foodPage = 'Today';
    if (page === 'Planner') {
      plannerArea = 'Meals';
      plannerTab = 'Calendar';
      plannerRange = 'Day';
    }
    if (['Food', 'Workout', 'Progress'].includes(page)) {
      document.getElementById('date').value = today();
    }
    tab = page;
    render();
    window.scrollTo(0, 0);

    if (!reduced519()) {
      document.getElementById('app').animate?.(
        [{opacity: 0.35, transform: 'translateY(8px)'}, {opacity: 1, transform: 'translateY(0)'}],
        {duration: 240, easing: 'ease-out'}
      );
    }

    const turn = secretaryTurn;
    const cue = cuePlan519 = {index: tour.index, timers: [], started: false};
    cue.fallback = setTimeout(() => startCues519(cue, 0), 650);
    const advance = () => {
      if (secretaryTour === tour && secretaryTurn === turn && !tour.paused) advanceSecretaryTour();
    };
    if (tour.mode === 'voice') {
      // Maya's existing recordings are selected by matching their exact script.
      const speaking = speakSecretary(narration, advance);
      if (speaking) secretaryTimer = setTimeout(advance, (tourDesign519[tour.index] + 12) * 1000);
    }
  };

  setupFinish596 = function () {
    const wasComplete = setup596().completed;
    const result = finishSetup.apply(this, arguments);
    if (!wasComplete && setup596().completed) {
      const mode = setup596().draft.secretaryMode === 'voice' ? 'voice' : 'text';
      tab = 'Home';
      tourWords5171 = true;
      startSecretaryTour(mode, false);
    }
    return result;
  };
})();
