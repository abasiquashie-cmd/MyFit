// MyFit voices. Safe to keep in your public GitHub repo: it holds NO secret key.
// 1. server: the address of your Cloudflare Worker (ends in .workers.dev).
// 2. Paste each ElevenLabs voice ID between the quotes. Leave a coach empty to keep the phone voice.
window.MYFIT_VOICES = {
  // Recorded voices: upload each person's folder into voice/ on GitHub, then list them here.
  // Folder names use dashes for spaces, e.g. voice/Marcus-Steele/introduction.mp3
  recorded: {
    host: 'Maya-Secretary',          // Maya's folder (front desk)
    coaches: ['Marcus Steele', 'Rosa Vega', 'Mason MacLeod', 'Adrian Ace Cole', 'Simone Blake', 'Priya Shah', 'Carlos Reyes', 'Jasmine Jazz Carter', 'Kenji Tanaka', 'Leah Rivers'],
    version: 8                       // add 1 after re-recording files, so phones fetch the new ones
  },

  // Coach reminders (optional, needs the free reminder server): see push-server/PUSH-SETUP.md
  // server: your reminder Worker address (ends in .workers.dev). key: the PUBLIC key from make-keys.html.
  push: {server: 'https://myfit-reminders.abasi-quashie.workers.dev', key: 'BP2zFR4jwwOe_xB43JM5fiisOWHn8DBGmcJ-dZ04IX8mAHLjMpc-XgmKICovH7qDvulMRhxn2j8ZC7z8XwWSHbo'},
  // MyFit Pro (trainer connection). Leave empty to keep the feature hidden. Paste your MyFit Pro server address (ends in .workers.dev).
  pro: {server: 'https://myfit-pro.abasi-quashie.workers.dev'},

  // Smart coach chat (optional). Paste your myfit-ai Worker address (ends in .workers.dev). Empty = hidden, simple answers only. See ai/SETUP.md
  ai: {server: 'https://myfit-ai.abasi-quashie.workers.dev'},

  // Live voices (optional, needs your voice server): see voice-server/SETUP-VOICES.md
  server: '',

  // Maya, the front-desk secretary (Canadian woman)
  maya: '',

  coaches: {
    // The Beast
    "Marcus Steele": '',   // man, Brooklyn, New York
    "Rosa Vega": '',   // woman, Miami
    // The Drill Sergeant
    "Mason MacLeod": '',   // man, Halifax, Nova Scotia
    // The Athlete
    "Adrian Ace Cole": '',   // man, Toronto
    "Simone Blake": '',   // woman, Montego Bay, Jamaica
    // The Scientist
    "Priya Shah": '',   // woman, Mumbai
    // The Personal Trainer
    "Carlos Reyes": '',   // man, San Antonio
    // The Cheerleader
    "Jasmine Jazz Carter": '',   // woman, Houston
    // The Zen Coach
    "Kenji Tanaka": '',   // man, Kyoto
    "Leah Rivers": '',   // woman, Victoria
  }
};
