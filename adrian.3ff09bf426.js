// MyFit 5.70.0: Adrian is "Adrian 'Roo' Cole" from Sydney, Australia: new portrait, light Aussie wording, Australian device voice,
// and his new recorded clips (voice/Adrian-Ace-Cole, Australian voice). The folder keeps its old name so the clip lookup keeps working.
(function () {
  'use strict';
  var OLD = 'Adrian Ace Cole', NEW = 'Adrian ‘Roo’ Cole', IDX = 8;
  try {
    var c = cast58[IDX];
    if (!c || (c[0] !== OLD && c[0] !== NEW)) return;
    c[0] = NEW; c[1] = 'Sydney, Australia';
    c[5] = 'Good on ya, that’s measurable progress.';
    coachPortraits[Math.floor(IDX / 4)][IDX % 4] = 'img/f6c5a0fb2f.webp';
    voiceProfiles582[IDX][0] = 'en-AU';
    if (!accentChain512['en-AU']) accentChain512['en-AU'] = ['en-AU', 'en-NZ', 'en-GB'];
    voiceScripts514.coaches[OLD] = [
      'I’m Adrian ‘Roo’ Cole. Better than yesterday. Game on.',
      'Morning. What’s one thing you can build on today?',
      'Meal log’s open. Catch it up if you’ve had a feed.',
      'Training still on the board? No worries, find your next slot.',
      'Game on. Better than yesterday.',
      'Good on ya. That’s measurable progress.'
    ];
    var nm = coachName514;
    coachName514 = function (e, t) { return 4 * e + t === IDX ? OLD : nm(e, t); };
    var sp = speak582;
    speak582 = function (e, t, a) {
      if (t === undefined) t = activeCoach();
      if (a === undefined) a = avatarChoice(coachPrefs(), t);
      if (4 * t + a === IDX && coachRecorded514(t, a) && (e === c[4] || String(e).indexOf(c[4] + '. I am ') === 0)) {
        return playClips514([clipUrl514(folder514(OLD), 'introduction')]).catch(function () { return sp(e, t, a); });
      }
      return sp(e, t, a);
    };
  } catch (e) { console.warn('adrian layer', e); }
})();
