// Step IDs are persisted. Keep the original coach ID and resume old reviews there.
(() => {
  const coach = 0, review = 6;
  if (orientationOrder.at(-1) !== review) return;
  orientationOrder.pop();
  const draw = setupHTML596;

  // Reuse the existing review, including the goal and meal preference extensions.
  function summary(state) {
    const step = state.step;
    try {
      state.step = review;
      const html = draw();
      const start = html.indexOf('<h3>Your setup</h3>');
      const end = html.indexOf('<details>', start);
      if (start < 0 || end < start) return '';
      return '<details class="daily-disclosure"><summary>Review my program</summary>' +
        html.slice(start, end) + '</details>';
    } finally {
      state.step = step;
    }
  }

  setupHTML596 = function () {
    const state = setup596();
    if (state.step === review && !state.completed) state.step = coach;
    const html = draw.apply(this, arguments);
    if (state.step !== coach || state.showSkipSafety) return html;
    return html.replace('<div class="secretary-buttons">', buttons => summary(state) + buttons)
      .replace('<button onclick="orientationMove(1)">Continue</button>',
        '<button onclick="setupFinish596(true)">Save and start app tour</button>');
  };

  // A returning user may have the previous screen painted before this script loads.
  if (!S.setup596?.completed && document.querySelector('.orientation-shell')) render();
})();
