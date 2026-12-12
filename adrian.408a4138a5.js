// MyFit 5.69.0: Adrian is now "Adrian 'Roo' Cole" from Sydney, Australia: new portrait, Aussie wording, Australian device voice.
// His recorded clips (voice/Adrian-Ace-Cole) are untouched; they stay off while he sounds different, until new ones are recorded.
(function () {
  'use strict';
  var OLD = 'Adrian Ace Cole', NEW = 'Adrian ‘Roo’ Cole', IDX = 8, PLAY_OLD_CLIPS = false;
  try {
    var c = cast58[IDX];
    if (!c || c[0] !== OLD) return;
    c[0] = NEW; c[1] = 'Sydney, Australia';
    c[3] = 'Better than yesterday, mate'; c[4] = 'G’day, game on';
    c[5] = 'Good on ya, that’s measurable progress.'; c[6] = 'Recovery’s your edge, mate.';
    c[7] = 'Better than yesterday. Game on, mate.';
    coachPortraits[Math.floor(IDX / 4)][IDX % 4] = 'img/f6c5a0fb2f.webp';
    voiceProfiles582[IDX][0] = 'en-AU';
    if (!accentChain512['en-AU']) accentChain512['en-AU'] = ['en-AU', 'en-NZ', 'en-GB'];
    var L = voiceScripts514.coaches;
    L[NEW] = [
      'G’day, I’m Adrian ‘Roo’ Cole. Better than yesterday. Game on, mate.',
      'Morning, mate. What’s one thing you can build on today?',
      'Meal log’s open, mate. Catch it up if you’ve had a feed.',
      'Training still on the board? No worries, find your next slot and have a crack.',
      'Game on, mate. Better than yesterday.',
      'Good on ya! That’s measurable progress.'
    ];
    delete L[OLD];
    if (!PLAY_OLD_CLIPS) {
      var rec = coachRecorded514;
      coachRecorded514 = function (e, t) { return 4 * e + t === IDX ? false : rec(e, t); };
    }
  } catch (e) { console.warn('adrian layer', e); }
})();
