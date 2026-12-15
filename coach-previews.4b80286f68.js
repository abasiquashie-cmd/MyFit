// Coach selection is a deliberate preview, independent of automatic workout cues.
pickCoach530 = function (style, look) {
  const index = 4 * style + look;
  setupField596('coach', index);
  render();
  cancelSecretaryAudio();
  stopVoice513();
  const turn = voiceTurn513;
  const name = character58(style, look)[0].split(' ')[0].toLowerCase();
  const unavailable = () => {
    if (turn !== voiceTurn513) return;
    voiceNotice59('Coach selected. Preview unavailable. Tap the coach again to retry.');
  };
  player513.onerror = unavailable;
  player513.src = new URL('voice/previews/' + name + '.mp3', document.baseURI).href;
  player513.play().catch(unavailable);
};

// Loaded after Adrian's alias and the legacy voice studio. Keep dynamic
// details visible and play the corresponding recorded overview.
(() => {
  function recording(style, look, program) {
    const name = coachName514(style, look);
    const key = name.split(' ')[0].toLowerCase();
    if (!coachRecorded514(style, look)) {
      voiceNotice59('No recording available for this coach.');
      return;
    }
    const url = program
      ? clipUrl514(folder514(name), 'orientation-' + key + '-04-your-program')
      : new URL('voice/previews/' + key + '.mp3', document.baseURI).href;
    if (program) voiceNotice59('Coach overview · Your personal details are on screen.');
    return playClips514([url]).catch(() => voiceNotice59('Recording unavailable. Tap again to retry.'));
  }

  // Existing inline buttons pass true for samples, and text only for
  // handoff and program review. Never synthesize arbitrary text.
  speak582 = function (_text, style = activeCoach(), look = avatarChoice(coachPrefs(), style), preview = false) {
    return recording(style, look, !preview);
  };
  speakCoach = function () {
    const style = activeCoach();
    if (S.recovery?.[today()]?.pain || S.checkin518?.[today()]?.ache === 'Pain') {
      voiceNotice59('Voice paused for pain. Review your check-in.');
      return;
    }
    return recording(style, avatarChoice(coachPrefs(), style), true);
  };

  // Also protect older provider references and an already rendered studio.
  coachVoiceProviders.device.speak = async () => voiceNotice59('Recording unavailable. Read the message on screen.');
  studioPreview583 = () => previewVoice582();
  studioInner583 = () => recordedPanel514() +
    '<button class="alt wide" onclick="previewVoice582()">Hear this coach</button>';
  refreshStudio583();
})();
