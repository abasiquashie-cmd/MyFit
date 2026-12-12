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
