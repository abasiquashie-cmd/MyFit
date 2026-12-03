
// v5.11 finishing pass: full backup of every profile, safer single-profile restore, offline status.
function myfitKeys() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('myfit-')) keys.push(key);
  }
  return keys.sort();
}

function backupStamp() {
  return dateKey(new Date());
}

function downloadJSON(data, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function markBackup() {
  try {localStorage.setItem('myfit-last-backup', new Date().toISOString())} catch (_) {}
}

backup = function () {
  downloadJSON(S, `myfit-${String(S.profile.name || 'profile').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${backupStamp()}.json`);
  markBackup();
  render();
};

function backupAll() {
  const data = {};
  try {
    const directory = readProfileDirectory();
    for (const key of myfitKeys()) data[key] = localStorage.getItem(key);
    data[profileDirectoryKey] = JSON.stringify(directory);
    for (const {id} of directory.profiles) {
      const key = profileStorageKey('myfit-v1', id);
      if (id === activeProfileId && !Object.hasOwn(data, key) && !storageBlocked) data[key] = JSON.stringify(S);
      if (id === originalProfileId && !Object.hasOwn(data, key)) data[key] = JSON.stringify(freshUserState());
    }
    validateFullBackup5321(data);
  } catch (_) {
    alert('Could not export a complete backup. Check your profiles and browser storage.');
    return;
  }
  downloadJSON({format: 'myfit-full-backup', version: 1, exported: new Date().toISOString(), data}, `myfit-all-profiles-${backupStamp()}.json`);
  markBackup();
  render();
}

const restoreSingle511 = restore;
restore = async function (el) {
  if (!el.files || !el.files[0]) return;
  try {
    const x = JSON.parse(await el.files[0].text());
    if (x && x.format === 'myfit-full-backup') {
      el.value = '';
      return alert('This is an all-profiles backup. Use “Restore all profiles” instead.');
    }
  } catch (_) {}
  await restoreSingle511(el);
  el.value = '';
};

function validateFullBackup5321(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Invalid backup data');
  const directory = Object.hasOwn(data, profileDirectoryKey)
    ? JSON.parse(data[profileDirectoryKey]) : defaultProfileDirectory();
  if (!directory || !Array.isArray(directory.profiles)) throw Error('Invalid profile directory');
  const ids = new Set();
  for (const record of directory.profiles) {
    if (!record || typeof record.id !== 'string' || !/^[a-z0-9-]+$/.test(record.id) ||
        typeof record.label !== 'string' || ids.has(record.id)) throw Error('Invalid profile entry');
    ids.add(record.id);
    const key = profileStorageKey('myfit-v1', record.id);
    if (!Object.hasOwn(data, key) || typeof data[key] !== 'string' || !validState(JSON.parse(data[key]))) {
      throw Error('Missing or invalid profile data');
    }
  }
  if (!ids.has(directory.active)) throw Error('Invalid active profile');
  for (const [key, value] of Object.entries(data)) {
    if (!key.startsWith('myfit-')) continue;
    if (typeof value !== 'string') throw Error('Invalid storage entry');
    if (key.startsWith('myfit-v1:') && !ids.has(key.slice('myfit-v1:'.length))) throw Error('Profile missing from directory');
  }
  return directory;
}

async function restoreAll(el) {
  const file = el.files && el.files[0];
  el.value = '';
  if (!file) return;
  let x;
  try {x = JSON.parse(await file.text())} catch (_) {return alert('Invalid backup file.')}
  if (!x || x.format !== 'myfit-full-backup') {
    return alert('This is not an all-profiles backup. To restore one profile, use “Restore this profile”.');
  }
  let directory;
  try {
    if (x.version !== 1 && x.version !== undefined) throw Error('Unsupported backup version');
    directory = validateFullBackup5321(x.data);
  } catch (_) {return alert('This backup is incomplete, damaged, or incompatible. Nothing was changed.')}
  const count = directory.profiles.length;
  if (!confirm(`Replace ALL profiles on this device with this backup (${count} profile${count === 1 ? '' : 's'}, exported ${String(x.exported || '').slice(0, 10) || 'unknown date'})? Export current data first if needed.`)) return;

  const entries = Object.entries(x.data).filter(([key]) => key.startsWith('myfit-'));
  let previous;
  try {
    previous = new Map(myfitKeys().map(key => [key, localStorage.getItem(key)]));
  } catch (_) {return alert('Could not read current storage. Nothing was changed.')}

  try {
    for (const key of previous.keys()) localStorage.removeItem(key);
    for (const [key, value] of entries) localStorage.setItem(key, value);
  } catch (_) {
    try {
      for (const key of myfitKeys()) localStorage.removeItem(key);
      for (const [key, value] of previous) localStorage.setItem(key, value);
      if (myfitKeys().length !== previous.size ||
          [...previous].some(([key, value]) => localStorage.getItem(key) !== value)) throw Error('Rollback verification failed');
    } catch (_) {
      return alert('Restore failed and the previous data could not be verified. Keep your backup and leave this page open.');
    }
    return alert('Restore failed. Your previous data was restored.');
  }
  location.reload();
}

function lastBackupText() {
  let at = null;
  try {at = localStorage.getItem('myfit-last-backup')} catch (_) {}
  if (!at) return 'No backup exported on this device yet.';
  const days = Math.floor((Date.now() - new Date(at)) / 864e5);
  return `Last backup: ${esc(at.slice(0, 10))}${days > 0 ? ` (${days} day${days === 1 ? '' : 's'} ago)` : ' (today)'}.`;
}

dataBackupPanel = function () {
  let profiles = 1;
  try {profiles = readProfileDirectory().profiles.length} catch (_) {}
  return `<section><h2>Data &amp; backup</h2>
    <p class="muted">Your data lives only in this browser. Export a backup regularly, and before clearing browser data or changing phones.</p>
    <p><b>${lastBackupText()}</b></p>
    <h3>Everything on this device</h3>
    <p>All ${profiles} profile${profiles === 1 ? '' : 's'}, with food, workouts, measurements and settings.</p>
    <button class="wide" onclick="backupAll()">Export all profiles</button>
    <label>Restore all profiles<input type="file" accept=".json,application/json" onchange="restoreAll(this)"></label>
    <h3>This profile only</h3>
    <button class="alt wide" onclick="backup()">Export this profile</button>
    <label>Restore this profile<input type="file" accept=".json,application/json" onchange="restore(this)"></label>
    <p class="muted">${navigator.onLine ? 'Online.' : 'Offline. Logging, workouts and the planner still work; food database lookups, barcode lookups and photo scanning need a connection.'}</p>
  </section>`;
};

window.addEventListener('online', () => {if (tab === 'Data') render()});
window.addEventListener('offline', () => {if (tab === 'Data') render()});

// Profiles could be created but never removed.
function profileKeys(id) {
  return myfitKeys().filter(key => id === originalProfileId
    ? !key.includes(':') && key !== profileDirectoryKey && key !== 'myfit-last-backup'
    : key.endsWith(':' + id));
}

function deleteProfile(id) {
  if (profileDirectoryInvalid) return alert('The saved profile list could not be read.');
  let directory, record;
  try {
    directory = readProfileDirectory();
    record = directory.profiles.find(r => r.id === id);
  } catch (_) {return alert('Could not read profiles. Nothing was deleted.')}
  if (!record || id === activeProfileId || directory.profiles.length < 2) return;
  const name = profileDisplayName(record);
  if (!confirm(`Permanently delete the profile “${name}” and all of its food, workout and measurement records from this device? Export a backup first if you may need it.`)) return;
  try {
    localStorage.setItem(profileDirectoryKey, JSON.stringify({...directory, profiles: directory.profiles.filter(r => r.id !== id)}));
    for (const key of profileKeys(id)) localStorage.removeItem(key);
  } catch (_) {return alert('Could not delete the profile. Check browser storage and try again.')}
  render();
}

const measure511 = measure;
measure = function () {
  if (![0,1,2,3,4].some(i => $('m' + i) && $('m' + i).value)) return alert('Enter at least one measurement first.');
  measure511();
};

const userProfilesPanel511 = userProfilesPanel;
userProfilesPanel = function () {
  const html = userProfilesPanel511();
  let many = false;
  try {many = readProfileDirectory().profiles.length > 1} catch (_) {}
  if (!many) return html;
  return html.replace(/(<button class="alt" data-profile-id="([^"]+)" onclick="openProfileInBrowser\(this\.dataset\.profileId\)">Switch<\/button>)/g,
    '<span style="display:flex;gap:6px">$1<button class="alt" data-profile-id="$2" onclick="deleteProfile(this.dataset.profileId)" aria-label="Delete profile">Delete</button></span>');
};

// v5.12 coach voices: automatic, free match to the voices already on this device.
// Before this, a coach only got its own voice after the person labelled voices by hand in Voice Studio,
// so most coaches fell back to the same default voice.
const femaleVoice512 = /\b(female|woman|samantha|zira|karen|moira|tessa|susan|sarah|jenny|aria|emma|ava|victoria|sonia|hazel|kate|natasha|libby|maisie|clara|emily|michelle|ana|jane|nancy|sara|serena|allison|fiona|veena|catherine|heather|linda|joanna|kendra|kimberly|salli|ivy|amy|olivia|raveena|aditi|neerja|molly|luna|leah|ashley|cora|elizabeth|monica|nova|isabella|lily|alice|zoe|martha|nicky|shelley|sandy|grandma|flo|rocko\s*female|abeo\s*female|ezinne|imani|rosa|annette|bella|heera|kalpana|swara|ada|asilia|leni|mia|nia|yan|thandi)\b/i;
const maleVoice512 = /\b(male|man|daniel|david|mark|alex|fred|george|guy|ryan|james|aaron|tom|oliver|arthur|liam|rishi|thomas|william|brian|eric|christopher|roger|steffan|andrew|brandon|davis|jason|tony|prabhat|luke|ken|mitchell|connor|wayne|matthew|joey|justin|kevin|russell|lee|gordon|ravi|hemant|abeo|chilemba|elimu|wayan|james|reed|eddy|grandpa|ralph|albert|junior|kyle|duncan|nathan|noah|sam|adam|michael|lewis)\b/i;
// Google voices on Android name themselves by code; these codes are documented by gender in Google's TTS voice list.
const androidVoice512 = {
  'en-us-x-sfg':'f','en-us-x-iob':'f','en-us-x-iog':'f','en-us-x-tpc':'f','en-us-x-tpf':'f',
  'en-us-x-iol':'m','en-us-x-iom':'m','en-us-x-tpd':'m',
  'en-gb-x-gba':'f','en-gb-x-gbc':'f','en-gb-x-gbg':'f','en-gb-x-gbb':'m','en-gb-x-gbd':'m','en-gb-x-rjs':'m',
  'en-in-x-ena':'f','en-in-x-enc':'f','en-in-x-end':'m','en-in-x-ene':'m',
  'en-au-x-aua':'f','en-au-x-auc':'f','en-au-x-aub':'m','en-au-x-aud':'m'
};
// When a coach's home accent isn't installed, try the nearest ones in this order.
const accentChain512 = {
  'en-JM':['en-JM','en-TT','en-BB','en-029','en-GB','en-NG','en-ZA','en-US'],
  'en-CA':['en-CA','en-US'],
  'en-US':['en-US','en-CA'],
  'en-GB':['en-GB','en-IE','en-AU','en-NZ'],
  'en-SG':['en-SG','en-MY','en-IN','en-GB'],
  'en-IN':['en-IN','en-GB'],
  'en-NZ':['en-NZ','en-AU','en-GB']
};
const accentName512 = {'en-JM':'Jamaican','en-TT':'Trinidadian','en-BB':'Barbadian','en-029':'Caribbean','en-NG':'Nigerian','en-GB':'British','en-ZA':'South African','en-US':'American','en-CA':'Canadian','en-IE':'Irish','en-AU':'Australian','en-NZ':'New Zealand','en-SG':'Singaporean','en-MY':'Malaysian','en-IN':'Indian'};

function voiceLang512(v) {
  const [a, b] = String(v?.lang || '').replace('_', '-').split('-');
  return b ? `${a.toLowerCase()}-${b.toUpperCase()}` : a.toLowerCase();
}

function voiceGender512(v) {
  const label = studio583().labels[v.voiceURI];
  if (label === 'm' || label === 'f') return label;
  const text = `${v.name} ${v.voiceURI}`.toLowerCase();
  for (const [code, g] of Object.entries(androidVoice512)) if (text.includes(code)) return g;
  if (/google us english$/i.test(v.name)) return 'f';
  const f = femaleVoice512.test(text.replace(/\bfemale\b/g, ' female ')), m = maleVoice512.test(text.replace(/\bfemale\b/g, ' '));
  return f && !m ? 'f' : m && !f ? 'm' : 'unknown';
}

function voiceScore512(v, p, k) {
  const g = voiceGender512(v), chain = accentChain512[p[0]] || [p[0], 'en-US'], lang = voiceLang512(v);
  const at = chain.indexOf(lang);
  let score = (g === p[1] ? 100 : g === 'unknown' ? 0 : -200) + (at >= 0 ? (chain.length - at) * 12 : 0);
  if (/natural|neural|enhanced|premium|online|wavenet|studio/i.test(v.name)) score += 15;
  if (!navigator.onLine && v.localService === false) score -= 500;  // online-only voices fail offline
  // Spread coaches across voices that score the same, so they don't all sound identical.
  let h = 0; for (const c of v.voiceURI + k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return score + (h % 7) / 10;
}

voicePick582 = function (i, j) {
  const k = i * 4 + j, p = voiceProfiles582[k], vs = english583(), manual = S.voice582?.[k];
  if (manual) {const v = vs.find(v => v.voiceURI === manual); if (v) return v;}
  if (!p || !vs.length) return undefined;
  return vs.map(v => [voiceScore512(v, p, k), v]).sort((a, b) => b[0] - a[0])[0][1];
};

function voiceMatchNote512(i, j) {
  const k = i * 4 + j, p = voiceProfiles582[k], v = voicePick582(i, j);
  if (!p) return '';
  const want = accentName512[p[0]] || p[0];
  if (!v) return `<small>No English voices found on this device yet; the device default will be used.</small>`;
  const got = voiceLang512(v), gotName = accentName512[got] || got, g = voiceGender512(v);
  const accent = got === p[0] ? `${want} accent matched.` : `No ${want} voice is installed on this device, so the closest available (${esc(gotName)}) is used.`;
  const gender = g === p[1] ? '' : g === 'unknown' ? ' Voice gender unknown: preview it and set “Sounds male/female” below if needed.' : ' No matching male/female voice found in this accent.';
  return `<small>${accent}${gender} More free voices can be added in your phone’s text-to-speech settings (download on Wi-Fi).</small>`;
}

const studioInner512 = studioInner583;
studioInner583 = function () {
  const [i, j] = slot583();
  return studioInner512().replace(/(<p>Assigned: [^<]*<\/p>)/, `$1<p>${voiceMatchNote512(i, j)}</p>`);
};

// Voice providers. 'device' is free and offline. A paid provider can be added later as
// coachVoiceProviders.name = {speak(text, {coach, look, rate, pitch, voice}) -> Promise}
// and selected with S.voiceProvider512 = 'name'; if it fails, the device voice is used.
const coachVoiceProviders = {
  device: {speak: (text, o) => {studioSpeak583(text, o.voice, o.rate, o.pitch); return Promise.resolve();}}
};
speak582 = function (text, i = activeCoach(), j = avatarChoice(coachPrefs(), i)) {
  const k = i * 4 + j, p = voiceProfiles582[k] || ['en-US', 'm', 1, 1], v = voicePick582(i, j), t = studio583().tuning[k] || {};
  const serious = /stop painful|assess symptoms|reducing intensity|seek professional/i.test(text);
  const o = {coach: i, look: j, voice: v, rate: Math.max(.65, Math.min(1.4, (t.rate ?? p[2]) * (serious ? .88 : 1))), pitch: t.pitch ?? p[3]};
  if (!v) voiceNotice59('Using device default voice. Individual voice unavailable.');
  const provider = coachVoiceProviders[S.voiceProvider512] || coachVoiceProviders.device;
  provider.speak(text, o).catch(() => coachVoiceProviders.device.speak(text, o));
};

// Maya, the front-desk secretary, is a Canadian woman: give her a matching voice instead of the device default.
function secretaryVoice512() {
  const vs = english583();
  if (!vs.length) return null;
  return vs.map(v => [voiceScore512(v, ['en-CA', 'f'], 'maya'), v]).sort((a, b) => b[0] - a[0])[0][1];
}
speakSecretary = function (text, ended) {
  if (!secretaryCanSpeak()) return false;
  speechSynthesis.cancel();
  const spoken = new SpeechSynthesisUtterance(text), v = secretaryVoice512();
  if (v) {spoken.voice = v; spoken.lang = v.lang;} else spoken.lang = 'en-CA';
  spoken.rate = 0.92;
  if (ended) spoken.onend = ended;
  speechSynthesis.speak(spoken);
  return true;
};

// v5.13 realistic voices (ElevenLabs) through your own small voice server.
// The ElevenLabs key lives only on that server, never in this app. Voice IDs and the server address
// come from voices.js, which you can edit on GitHub. Every clip is saved on the phone, so a line is
// only paid for and downloaded once. Without a server, offline, or out of credits, phone voices are used.
const voiceCache513 = 'voiceclips-myfit-v1';   // not "myfit-" so app updates never delete saved clips
const voiceClipLimit513 = 400;
let voiceTurn513 = 0, voiceWarned513 = false;

function voiceConfig513() {
  const c = window.MYFIT_VOICES || {};
  return {server: String(c.server || '').trim().replace(/\/+$/, ''), maya: String(c.maya || '').trim(), coaches: c.coaches || {}};
}
function voicePrefs513() {return S.voice513 ??= {enabled: true, wifiOnly: true}}
function voiceReady513() {const c = voiceConfig513(); return !!c.server && voicePrefs513().enabled}
function coachVoiceId513(i, j) {return String(voiceConfig513().coaches[character58(i, j)[0]] || '').trim()}
function onCellular513() {
  const c = navigator.connection;
  return !!c && (c.saveData || c.type === 'cellular');
}
function outOfCredits513() {
  try {return localStorage.getItem('myfit-voice-paused') === today()} catch (_) {return false}
}
function clipKey513(voice, text) {
  let h1 = 5381, h2 = 52711;
  for (const ch of text) {const c = ch.codePointAt(0); h1 = (h1 * 33) ^ c; h2 = (h2 * 33) ^ c;}
  return `https://voice.myfit.invalid/${encodeURIComponent(voice)}/${(h1 >>> 0).toString(36)}${(h2 >>> 0).toString(36)}-${text.length}.mp3`;
}

// One reusable player. It is "unlocked" during the tap, so phones (iPhone especially) allow it
// to play the clip after it finishes downloading.
const player513 = new Audio();
const silent513 = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
function stopVoice513() {
  voiceTurn513++;
  try {player513.pause()} catch (_) {}
  player513.onended = player513.onerror = null;
}
// Every existing "stop talking" path calls speechSynthesis.cancel(); make it stop clips too.
if (window.speechSynthesis) {
  const cancel513 = speechSynthesis.cancel.bind(speechSynthesis);
  try {speechSynthesis.cancel = () => {stopVoice513(); cancel513();}} catch (_) {}
}

async function voiceClip513(voice, text, allowDownload) {
  const key = clipKey513(voice, text);
  let cache = null;
  try {cache = await caches.open(voiceCache513)} catch (_) {}
  const saved = cache && await cache.match(key);
  if (saved) return saved.blob();
  if (!allowDownload) throw Error('not saved');
  const c = voiceConfig513();
  if (!navigator.onLine) throw Error('offline');
  if (outOfCredits513()) throw Error('paused');
  if (voicePrefs513().wifiOnly && onCellular513()) throw Error('mobile data');
  const r = await fetch(c.server, {method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({voice, text}), signal: AbortSignal.timeout(15000)});
  if (r.status === 402 || r.status === 429 || r.status === 401) {
    try {localStorage.setItem('myfit-voice-paused', today())} catch (_) {}
    throw Error('credits');
  }
  if (!r.ok || !/audio/.test(r.headers.get('Content-Type') || '')) throw Error('server ' + r.status);
  const blob = await r.blob();
  if (cache) {
    try {
      await cache.put(key, new Response(blob, {headers: {'Content-Type': 'audio/mpeg'}}));
      const keys = await cache.keys();
      for (const old of keys.slice(0, Math.max(0, keys.length - voiceClipLimit513))) await cache.delete(old);
    } catch (_) {}
  }
  return blob;
}

function playClip513(blob, turn, ended) {
  return new Promise((resolve, reject) => {
    if (turn !== voiceTurn513) return resolve();
    const url = URL.createObjectURL(blob);
    const done = () => {URL.revokeObjectURL(url); player513.onended = player513.onerror = null;};
    player513.onended = () => {done(); if (ended) ended(); resolve();};
    player513.onerror = () => {done(); reject(Error('play'));};
    player513.src = url;
    player513.play().catch(e => {done(); reject(e);});
  });
}

async function speakReal513(voice, text, ended) {
  if (!voice || !voiceReady513()) throw Error('no voice');
  if (window.speechSynthesis) speechSynthesis.cancel();   // also stops any earlier clip
  const turn = voiceTurn513;
  try {player513.src = silent513; player513.play().catch(() => {});} catch (_) {}
  const blob = await voiceClip513(voice, text, true);
  await playClip513(blob, turn, ended);
}

function voiceFallbackNotice513(e) {
  if (voiceWarned513) return;
  const why = {offline: 'You’re offline', 'mobile data': 'You’re on mobile data', credits: 'Voice credits are used up for now', paused: 'Voice credits are used up for today'}[e?.message];
  if (!why) return;
  voiceWarned513 = true;
  voiceNotice59(`${why}, so this line uses your phone’s voice. Saved lines still play in the real voice.`);
}

coachVoiceProviders.elevenlabs = {
  speak: (text, o) => speakReal513(coachVoiceId513(o.coach, o.look), text)
    .catch(e => {voiceFallbackNotice513(e); throw e;})
};
const speak513 = speak582;
speak582 = function (text, i = activeCoach(), j = avatarChoice(coachPrefs(), i)) {
  if (S.voiceProvider512 === undefined && voiceReady513() && coachVoiceId513(i, j)) {
    S.voiceProvider512 = 'elevenlabs';
    const r = speak513(text, i, j);
    delete S.voiceProvider512;
    return r;
  }
  return speak513(text, i, j);
};

const speakSecretary513 = speakSecretary;
speakSecretary = function (text, ended) {
  const maya = voiceConfig513().maya;
  if (!maya || !voiceReady513()) return speakSecretary513(text, ended);
  speakReal513(maya, text, ended).catch(e => {voiceFallbackNotice513(e); speakSecretary513(text, ended);});
  return true;
};

// Lines that never change: Maya's tour and setup, and each coach's introduction.
function fixedLines513() {
  const lines = [];
  const maya = voiceConfig513().maya;
  if (maya) {
    secretaryTabs.forEach(([, label, instruction], n) =>
      lines.push([maya, (n === 0 ? 'Hi, I’m ' + secretaryName + '. Glad you’re here. First up, the ' : '') + label + '. ' + instruction]));
    Object.values(orientationInstructions).forEach(t => lines.push([maya, t]));
  }
  cast58.forEach((c, k) => {
    const id = coachVoiceId513(Math.floor(k / 4), k % 4);
    if (id) lines.push([id, c[4] + '. I am ' + c[0] + '. ' + c[7]]);
  });
  return lines;
}

async function prepareVoices513(btn) {
  if (!voiceReady513()) return voiceNotice59('Add your voice server address in voices.js first.');
  if (!navigator.onLine) return voiceNotice59('Connect to Wi-Fi first.');
  const lines = fixedLines513();
  let saved = 0, failed = 0;
  for (const [voice, text] of lines) {
    if (btn) btn.textContent = `Saving voices… ${saved + failed + 1} of ${lines.length}`;
    try {await voiceClip513(voice, text, true); saved++;} catch (e) {failed++; if (e.message === 'credits' || e.message === 'paused') break;}
  }
  voiceNotice59(`${saved} voice lines saved for offline use${failed ? `, ${failed} not saved` : ''}.`);
  refreshStudio583();
}

async function clearVoices513() {
  if (!confirm('Delete saved voice clips from this phone? They will be downloaded again (using credits) when needed.')) return;
  try {await caches.delete(voiceCache513)} catch (_) {}
  refreshStudio583();
}

function setVoicePref513(key, value) {voicePrefs513()[key] = value; save(); refreshStudio583();}

function realVoicePanel513() {
  const c = voiceConfig513(), p = voicePrefs513();
  const named = Object.values(c.coaches).filter(v => String(v).trim()).length;
  if (!c.server) return `<section><h3>Realistic voices</h3><p class="muted">Not set up yet. Coaches use your phone’s voices.</p></section>`;
  const [i, j] = slot583(), id = coachVoiceId513(i, j);
  return `<section><h3>Realistic voices</h3>
    <p class="muted">${named} coach voice${named === 1 ? '' : 's'}${c.maya ? ' and Maya' : ''} set up. This coach: ${id ? 'realistic voice' : 'phone voice (no voice ID yet)'}.${outOfCredits513() ? ' Paused today: credits ran out.' : ''}</p>
    <label><input type="checkbox" ${p.enabled ? 'checked' : ''} onchange="setVoicePref513('enabled',this.checked)"> Use realistic voices</label>
    <label><input type="checkbox" ${p.wifiOnly ? 'checked' : ''} onchange="setVoicePref513('wifiOnly',this.checked)"> Don’t download new lines on mobile data (where the phone reports it)</label>
    <button class="alt wide" onclick="prepareVoices513(this)">Save Maya’s tour and coach intros now (use Wi-Fi)</button>
    <button class="alt wide" onclick="clearVoices513()">Delete saved voice clips</button>
  </section>`;
}
const studioInner513 = studioInner583;
studioInner583 = function () {return realVoicePanel513() + studioInner513()};

const voiceScripts514 = {"host":{"welcome":"Hi, I’m Maya. Welcome to MyFit! I’m glad you’re here. Let me show you how your workouts, meals and progress all work together, and help you find a coach who feels right for you.","tour-dashboard":"Here’s what I love about MyFit: your workouts, meals and progress all work together. Start here for the essentials. The rings show how today is going. Tap Live Workout to start training, Log food to enter a meal, or Add water when you finish a glass. Your coach’s check-in is here too, so you can decide what needs your attention next.","tour-food":"Let me show you my favourite time-saver. With Snap & Track you can take a meal photo, then review the estimated foods and portions before saving. You can also scan a barcode, type a meal, or enter package values. In a hurry? Quick meal ideas pulls from recipes that match your preferences. Your Food log keeps your entries together, and you can edit them later.","tour-workout":"This is where MyFit helps you through a workout, one exercise at a time. Your coach plans around the equipment and movement preferences in My Gym. If a machine is busy, swap the exercise for today. Open How to do it for written form notes and a video demo. Save each set, follow your rest timer, and finish with a recap of what you completed. You can log a past workout too.","tour-planner-meals":"Here’s where planning saves you work. Pick a week and a theme, then change any meal you want. Your grocery list adjusts with the plan, so you can shop for whole items like two bananas. Mark what you already have before heading to the store. Open a recipe to see nutrition, scale servings, switch from grams to kitchen measures, or start a timer from a recipe step.","tour-planner-workouts":"Switch to Workouts inside Planner to see training and recovery days separately from food. Use the week or month view and tap a date to preview the coach’s exercises and scheduled time. You can change today’s time or update your usual time here. When it’s time to train, today’s entry can take you straight to Live Workout.","tour-coach":"A coach should feel right for you. In Customize coach, you can meet different personalities, hear a preview and hear how each coach sounds. The daily briefing brings together your goal, food and training progress. If you change coaches or goals later, you can review the new program while keeping your original measurements and workout history.","tour-profile":"This is your home for goals, starting measurements, My Gym and Progression. Your strength trends compare logged sets when the exercise and reps match. My Gym keeps your equipment, movement choices and notes. You can create a separate local profile for someone else using this browser. Backups are per profile, so save yours before changing devices.","tour-help":"If you ever get stuck, come right back here. Help has shortcuts and written directions for each part of MyFit, plus this replayable tour. That’s the idea behind MyFit: plan the week, know what to shop for, train with guidance, and see your progress in the same place. Ready? Let’s get you set up.","setup-starting-profile":"Glad you’re here! Tell me a little about yourself so your coach has a place to start. You can add measurements now or come back to them later.","setup-goal-selection":"What would you like to work toward? Choose the goal that feels right for you today.","setup-equipment-and-movement":"Where will you be training? Tell me what equipment you can use and what movements you want to avoid. I’ll pass that on to your coach.","setup-food-preferences":"Let’s talk food. Choose your dietary preferences, or leave me a note about allergies, budget, or what works for you.","setup-coach-selection":"Ready to meet the coaches? Pick a style that suits you, then listen to the one you’re considering.","setup-review-and-handoff":"Here’s what I’ll pass to your coach. Take a moment to check it, then we’ll get your workout and meal plans ready."},"styles":[{"opener":["Set your stance. Let’s work.","Start sharp. Keep it controlled."],"mid":["Keep the rep controlled all the way through. Make this one count.","Own the lowering phase.","Keep the same pace through the set.","Set the weight down with control."],"rest":["Recovery is part of getting stronger.","Take your time between sets.","Get your breath back first."],"finish":["Solid work. Log it.","Strong finish. Save those sets.","Good work. Come back ready."]},{"opener":["Check your setup. Start on plan.","Read the first set before moving."],"mid":["Check the setup before the next set. Follow the plan.","Reset your position before each rep.","Stay with the planned pace.","Keep your technique consistent."],"rest":["Schedule recovery and stick to it.","Check your log during the break.","Take the rest you planned."],"finish":["Session complete. Record it.","Good discipline today.","Review the plan before next time."]},{"opener":["Find your rhythm in the warm-up.","Start smooth and build from there."],"mid":["Keep your rhythm steady and make the next rep as clean as the first.","Make the next rep look like the first.","Keep your pace steady.","Finish with the same control you started with."],"rest":["Recover well so you can perform again.","Use the break to settle your breathing.","Check your pace before the next set."],"finish":["That was a strong finish.","Save today’s numbers.","Give yourself time to recover."]},{"opener":["Start with a load you know.","Pick one thing to track today."],"mid":["Notice whether your form or effort changed. Log what actually happened.","Notice how your technique feels.","Record the reps you actually did.","Compare the last rep with the first."],"rest":["Assess sleep and soreness before increasing training load.","Check how much effort that took.","Note any change before your next set."],"finish":["Save what you measured today.","Review the pattern over a few sessions.","One session gives us a starting point."]},{"opener":["Let’s start with an easy practice set.","Get comfortable with the setup."],"mid":["Take the next rep at a pace you can control.","Make each rep smooth and steady.","Keep the movement comfortable.","Slow down if you need to reset."],"rest":["Make time for rest and mobility.","Take a sip of water if you need one.","Give yourself time before the next set."],"finish":["Nice work. Save your session.","You built on where you started.","Give yourself credit for showing up."]},{"opener":["You showed up. Let’s get moving!","Start at a pace that feels right."],"mid":["Look at the work you’ve already done. Give this next rep the same care.","Nice rhythm. Keep it going.","Every steady rep counts!","Take a moment to reset. You’ve got this."],"rest":["Rest is progress too. You deserve recovery.","Take a breath and enjoy the break.","That set’s done. Let yourself recover."],"finish":["You made time for yourself today!","Celebrate the effort you put in.","Log your win before you go."]},{"opener":["Start with a breath and settle in.","Begin with a range that feels easy."],"mid":["Take an easy breath and move within a comfortable range.","Let your breathing stay steady.","Relax your shoulders if you can.","Move at a pace you can feel."],"rest":["Enjoy gentle movement and restorative breathing.","Let the last set settle.","Take as much time as you need."],"finish":["Give yourself a quiet moment to finish.","Notice what feels different now.","Carry that steadiness into your day."]}],"coaches":{"Marcus Steele":["I’m Marcus Steele. Earn every rep — excuses don’t lift weights.","Morning. Let’s earn something today.","Meal log’s blank. Add it if you ate.","Session’s still open. Log it or reschedule.","Yo, let's get to work. Earn every rep.","That is real work, superstar."],"Dwayne Iron Campbell":["I’m Dwayne Iron Campbell. Big up! Strong reps, stronger habits.","Good morning. Steady effort today.","Did you eat? Put it in the log.","Missed training? Pick a time you can keep.","Big up, ready to work. Build strength with control.","Respect! Your work is showing."],"Victoria Viper Cross":["I’m Victoria Viper Cross. The bar doesn’t care about excuses.","Morning. Set the tone with good form.","Add that meal if it’s still unlogged.","Did you train? Save the sets you got in.","Numbers on the board, let's go. Make strength repeatable.","Strong work. Make it repeatable."],"Rosa Vega":["I’m Rosa Vega. Bring the fire, leave the ego.","Morning. Start sharp and stay steady.","Meal check. Log what you actually ate.","Workout still open. Give it a new slot.","Let's bring the fire. Precision before ego.","That's how we build strength."],"Jack Mercer":["I’m Jack Mercer. The plan is set. Execute.","Morning. Check today’s plan.","Scheduled meal pending. Update the log.","Session pending. Log completed work or reschedule.","Check in. Confirm the plan. Execute the plan.","Objective achieved."],"Mason MacLeod":["I’m Mason MacLeod. Prepared, not reckless.","Morning. Prepare for the day ahead.","Meal check. Record it when you can.","Check the schedule. Move the session if needed.","Morning, team. Ready. Prepared, not reckless.","Well done, keep steady."],"Sasha Grant":["I’m Sasha Grant. Discipline under pressure. No detours.","Morning. Start with what’s scheduled.","Any food to log from earlier?","No session logged. Update the plan.","Right, time to organize. Consistency under pressure.","Solid execution."],"Nina Kovac":["I’m Nina Kovac. Adjust the mission, never your safety.","Morning. Take a minute to get organised.","Check whether that meal was logged.","Record the work you did, or pick a new time.","Today's orders: plan and prepare. Preparation first.","Excellent discipline."],"Adrian Ace Cole":["I’m Adrian Ace Cole. Better than yesterday. Game on.","Morning. What’s one thing you can build on?","Meal log’s open. Catch it up if you ate.","Training still on the board? Find your next slot.","Game on. Better than yesterday.","That's measurable progress."],"Jordan Jet Mitchell":["I’m Jordan Jet Mitchell. Your game, your rules, your next level.","Morning. Get into a rhythm today.","Take a second to log that meal if you ate.","No workout logged yet. What’s your next move?","Yo, what's the game plan. Win your own game.","That's a highlight-reel effort."],"Simone Blake":["I’m Simone Blake. Find your pace and own it.","Morning. Let’s find a steady rhythm.","Meal check. Log it when you’re ready.","Workout still open. Make a plan for it.","Ready to move? Let's set the pace. Fast, focused, consistent.","Big up on that progress!"],"Lucia Moretti":["I’m Lucia Moretti. Pace with purpose; finish strong.","Good morning. Pace yourself today.","If you ate, add it to your records.","If you trained, log it. If plans changed, reschedule.","Let's find our rhythm. Pace with purpose.","Excellent pacing."],"Omar Haddad":["I’m Omar Haddad. Recover smarter, train better.","Morning. Check how recovered you feel.","A meal entry is missing. Add it if you ate.","No session recorded. Update the plan if needed.","Let's check readiness. Adapt to recover.","Consistency is showing."],"Daniel Chen":["I’m Daniel Chen. Fuel with evidence, not guesswork.","Good morning. Take a look at your meal plan.","Fill in the meal log when you have a moment.","Log completed training or choose a new time.","Let's check the numbers. Fuel with evidence.","A useful data point."],"Priya Shah":["I’m Priya Shah. Technique before load.","Morning. Start by noticing how you move.","Did you eat earlier? Save what you had.","No sets recorded yet. Did your plan change?","Let's assess today's baseline. Movement quality matters.","That's a meaningful observation."],"Elena Brooks":["I’m Elena Brooks. Understand it. Apply it. Master it.","Morning. Let’s see what today looks like.","Add the meal if the log’s incomplete.","Record what you did or adjust the schedule.","Let's review the evidence. Understand and apply.","The records show progress."],"Carlos Reyes":["I’m Carlos Reyes. Small steps. Real strength.","Morning. One small step will do.","If you ate, jot it down when you can.","Plans change. Want to move the workout?","Let's get a practical plan. Small steps, big change.","Nice work, keep building."],"Theo Martin":["I’m Theo Martin. Keep it practical. Keep showing up.","Morning. Make a little time to move.","Meal check. Can you catch up the log?","If training fell through, choose another day.","Bonjour, ready to get moving. Make movement a habit.","Nicely done."],"Aisha Morgan":["I’m Aisha Morgan. Build confidence one rep at a time.","Good morning. Make today work for you.","A meal is still open. Log it when you can.","Did you get some sets in? Save those first.","Let's make today count. Strength for life.","That's useful strength."],"Natalie James":["I’m Natalie James. Progress that fits your life.","Morning. Start where you are.","No meal recorded yet. Add it if you ate.","It’s okay to move a workout. Choose a time that fits.","Ready for a manageable day. Build confidence.","You've made a solid step."],"Mateo Silva":["I’m Mateo Silva. Bring the energy, celebrate the effort.","Morning! Find something to look forward to.","Quick food check. Log it if you ate!","Missed your session? Give it another spot.","Ready for a good day. Joy in consistency.","Fantastic effort!"],"Tyler Bennett":["I’m Tyler Bennett. Every rep deserves a little applause.","Good morning! Glad you’re here.","Did you have that meal? Let’s catch up the log.","The workout’s open. What time works better?","Hey team, ready. Confidence through movement.","Look at you showing up!"],"Jasmine Jazz Carter":["I’m Jasmine Jazz Carter. Big energy for small wins!","Morning! Showing up is a win.","Little check-in. Any meal to log?","Plans change. Let’s find your next chance to train.","Hey superstar, let's go. Celebrate the effort.","Yes! That effort deserves a cheer."],"Leah Williams":["I’m Leah Williams. Your progress is worth cheering for.","Morning! Find your groove today.","If you ate, take a moment to log it.","If the workout didn’t happen, pick a new time.","Let's get the day moving. Find your groove.","You found your rhythm!"],"Noah Bennett":["I’m Noah Bennett. Find balance in the work.","Morning. Give yourself an easy start.","If you’ve eaten, note it when you’re ready.","A session is still open. Adjust it if you need to.","Let's find a comfortable rhythm. Move with ease.","A lovely step forward."],"Kenji Tanaka":["I’m Kenji Tanaka. Strength begins with control.","Good morning. Begin with a steady breath.","Pause and recall whether you logged your meal.","Plans can change. Move the session if it helps.","A new day to practice. Control before force.","Control and patience are paying off."],"Anika Rao":["I’m Anika Rao. Breathe, move, grow.","Morning. Notice what you need today.","If you ate, add it whenever you have space.","No workout recorded yet. Is another time better?","Let's check in with your body. Balance and awareness.","Notice the progress you've made."],"Leah Rivers":["I’m Leah Rivers. Progress doesn’t have to be loud.","Morning. Let’s ease into the day.","If your meal is missing from the log, add it when you can.","If today got away from you, choose a better time.","Good morning, make space for yourself. Progress with purpose.","Celebrate your steady growth."]}};

// v5.14 recorded voices: Abasi's ElevenLabs recordings, played as files from the site (no server, no credits).
// Recordings live in voice/<Name-With-Dashes>/<clip>.mp3. voices.js lists which coaches have recordings.
const voiceFiles514 = 'voicefiles-myfit-v1';   // not "myfit-" so app updates never delete saved clips
function recorded514() {
  const r = (window.MYFIT_VOICES || {}).recorded || {};
  return {host: r.host || '', coaches: Array.isArray(r.coaches) ? r.coaches : [], version: r.version || 1};
}
const folder514 = name => name === 'Leah Rivers' ? 'Maya-Rivers' : String(name).trim().replace(/\s+/g, '-');
function clipUrl514(folder, clip) {return `voice/${encodeURIComponent(folder)}/${clip}.mp3?v=${recorded514().version}`}
function coachName514(i, j) {return character58(i, j)[0]}
function coachRecorded514(i, j) {return recorded514().coaches.includes(coachName514(i, j))}

async function clipBlob514(url) {
  let cache = null;
  try {cache = await caches.open(voiceFiles514)} catch (_) {}
  const hit = cache && await cache.match(url);
  if (hit) return hit.blob();
  const r = await fetch(url);
  if (!r.ok) throw Error('missing clip ' + r.status);
  const blob = await r.blob();
  if (cache) {try {await cache.put(url, new Response(blob, {headers: {'Content-Type': 'audio/mpeg'}}))} catch (_) {}}
  return blob;
}

// Play one or more clips in order. Unlocks the player during the tap so phones allow playback.
async function playClips514(urls, ended, onStart) {
  if (window.speechSynthesis) speechSynthesis.cancel(); else stopVoice513();
  const turn = voiceTurn513;
  try {player513.src = silent513; player513.play().catch(() => {});} catch (_) {}
  for (let n = 0; n < urls.length; n++) {
    const blob = await clipBlob514(urls[n]);
    if (turn !== voiceTurn513) return;
    const last = n === urls.length - 1;
    player513.onloadedmetadata = () => {if (onStart) onStart(player513.duration || 0)};
    await playClip513(blob, turn, last ? ended : null);
    if (turn !== voiceTurn513) return;
  }
}

// ---- Maya, the front-desk host ----
const hostLine514 = voiceScripts514.host;
const setupClip514 = {3: 'setup-starting-profile', 2: 'setup-goal-selection', 5: 'setup-equipment-and-movement', 4: 'setup-food-preferences', 0: 'setup-coach-selection', 6: 'setup-review-and-handoff'};
for (const [n, clip] of Object.entries(setupClip514)) orientationInstructions[n] = hostLine514[clip];

// Eight tour stops that match the recordings. The 4th item opens the right part of Planner.
secretaryTabs.splice(0, secretaryTabs.length,
  ['Home', 'Dashboard', hostLine514['tour-dashboard']],
  ['Food', 'Food', hostLine514['tour-food']],
  ['Workout', 'Workout', hostLine514['tour-workout']],
  ['Planner', 'Planner · Meals', hostLine514['tour-planner-meals'], () => {plannerArea = 'Meals'}],
  ['Planner', 'Planner · Workouts', hostLine514['tour-planner-workouts'], () => {plannerArea = 'Workouts'}],
  ['Coach', 'Coach', hostLine514['tour-coach']],
  ['Profile', 'Profile', hostLine514['tour-profile']],
  ['Help', 'Help', hostLine514['tour-help']]);
const showSecretaryTab514 = showSecretaryTab;
showSecretaryTab = function () {
  const stop = secretaryTour && secretaryTabs[secretaryTour.index];
  if (stop && stop[3]) stop[3]();
  showSecretaryTab514();
};

function hostClips514(text) {
  const host = recorded514().host;
  if (!host) return null;
  const t = String(text);
  for (const [clip, line] of Object.entries(hostLine514)) {
    if (t === line) return [clipUrl514(host, clip)];
    if (clip.startsWith('tour-') && t.endsWith(line)) {
      // The first stop is introduced with the welcome recording.
      return /^Hi, I’m /.test(t) ? [clipUrl514(host, 'welcome'), clipUrl514(host, clip)] : [clipUrl514(host, clip)];
    }
  }
  return null;
}
const speakSecretary514 = speakSecretary;
speakSecretary = function (text, ended) {
  const urls = hostClips514(text);
  if (!urls) return speakSecretary514(text, ended);
  const tour = secretaryTour;
  // Give the tour enough time for each recording before it moves on by itself.
  const onStart = seconds => {if (tour && secretaryTour === tour && ended) {clearTimeout(secretaryTimer); secretaryTimer = setTimeout(ended, (seconds + 4) * 1000);}};
  playClips514(urls, ended, onStart).catch(() => speakSecretary514(text, ended));
  return true;
};

// ---- Coaches with recordings ----
function coachLines514(i, j) {
  const c = voiceScripts514.coaches[coachName514(i, j)], s = voiceScripts514.styles[i];
  if (!c || !s) return null;
  return {introduction: [c[0]], 'morning-greeting': [c[1]], 'meal-check-in': [c[2]], 'workout-check-in': [c[3]],
    opener: [c[4], ...s.opener], mid: s.mid, rest: s.rest, finish: [c[5], ...s.finish]};
}
const lastCue514 = {};
function pickLine514(i, j, kind) {
  const lines = coachLines514(i, j)?.[kind];
  if (!lines) return null;
  if (lines.length === 1) return {clip: kind, text: lines[0]};
  let n = Math.floor(Math.random() * lines.length);
  if (lines.length > 1 && n === lastCue514[kind]) n = (n + 1) % lines.length;
  lastCue514[kind] = n;
  return {clip: `${kind}-${n + 1}`, text: lines[n]};
}

// Plays a coach line: the recording when this coach has one, otherwise nothing (caller decides).
function coachSay514(kind, {caption = true, voice = true} = {}) {
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i);
  if (!coachRecorded514(i, j)) return false;
  const line = pickLine514(i, j, kind);
  if (!line) return false;
  if (caption) voiceNotice59(`${coachName514(i, j)}: ${line.text}`);
  if (voice && coachPrefs().voice) playClips514([clipUrl514(folder514(coachName514(i, j)), line.clip)]).catch(() => {});
  return true;
}

// "Hear this coach" and "Hear selected coach" play the real introduction.
const speak514 = speak582;
speak582 = function (text, i = activeCoach(), j = avatarChoice(coachPrefs(), i)) {
  const c = character58(i, j);
  if (c[0] !== 'Leah Rivers' && coachRecorded514(i, j) && (text === c[4] || String(text).startsWith(c[4] + '. I am '))) {
    return playClips514([clipUrl514(folder514(c[0]), 'introduction')]).catch(() => speak514(text, i, j));
  }
  return speak514(text, i, j);
};
previewVoice582 = function () {
  const i = previewCoach ?? activeCoach(), j = previewLook ?? avatarChoice(coachPrefs(), i), c = character58(i, j);
  speak582(c[4] + '. I am ' + c[0] + '. ' + c[7], i, j, true);
};

// Live workout: opener, rest after each saved set, mid-workout line when rest ends, finish on the recap.
const entryStart514 = entryStart;
entryStart = function (mode) {entryStart514(mode); if (mode === 'live') coachSay514('opener');};
const entrySave514 = entrySave;
entrySave = function () {
  const before = restUntil;
  entrySave514();
  if (entryMode === 'live' && restUntil > Date.now() && restUntil !== before) coachSay514('rest');
};
let restCued514 = 0;
setInterval(() => {
  if (entryMode === 'live' && restUntil && Date.now() >= restUntil && restCued514 !== restUntil) {
    restCued514 = restUntil;
    coachSay514('mid');
  }
}, 1000);
const finishLive514 = finishLiveWorkout;
finishLiveWorkout = function () {finishLive514(); coachSay514('finish');};

// Morning greeting, meal and workout check-ins (once each per day, for coaches with recordings).
function minutes514(t) {return Number(String(t).slice(0, 2)) * 60 + Number(String(t).slice(3, 5))}
function nowMinutes514() {const d = new Date(); return d.getHours() * 60 + d.getMinutes()}
function checkins514() {const d = today(); S.checkin514 ??= {}; if (S.checkin514.date !== d) S.checkin514 = {date: d, done: {}}; return S.checkin514;}

function dueCheckin514() {
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i);
  if (!coachRecorded514(i, j) || day() !== today()) return null;
  const st = checkins514(), now = nowMinutes514(), r = rhythm(), meals = S.meals[today()] || [];
  for (const slot of [0, 2, 4]) {
    const start = minutes514(r.starts[slot]), end = minutes514(r.starts[slot + 1] || '23:59');
    const key = 'meal' + slot;
    if (st.done[key] || now < end + 60 || now > end + 240) continue;
    const logged = meals.some(m => m.rhythmSlot === slot || (m.time && (() => {const t = new Date(m.time), mm = t.getHours() * 60 + t.getMinutes(); return mm >= start && mm < end + 60;})()));
    if (!logged) return {key, kind: 'meal-check-in'};
  }
  const w = schedule()[(new Date().getDay() + 6) % 7], wt = minutes514(r.commit?.[today()] || r.work);
  if (!st.done.workout && w !== 'rest' && now >= wt + 90 && now <= wt + 360 &&
      !['stop', 'recover'].includes(recoveryAdvice(S.recovery?.[today()]))) {
    const ts = trainingStatus(S, today(), exerciseList(w));
    if (!ts.actual && ts.kind !== 'complete') return {key: 'workout', kind: 'workout-check-in'};
  }
  return null;
}

let openCheckin514 = null;
function runCheckins514() {
  if (openCheckin514 || entryMode === 'live' || secretaryTour) return;
  const due = dueCheckin514();
  if (!due) return;
  checkins514().done[due.key] = true;
  if (!save()) return;
  openCheckin514 = due;
  if (['Home', 'Food', 'Workout'].includes(tab)) render();
  coachSay514(due.kind, {caption: false});
}
function closeCheckin514(go) {
  const c = openCheckin514;
  openCheckin514 = null;
  if (go === 'meal') {openMainTab('Food'); return;}
  if (go === 'workout') {openMainTab('Workout'); return;}
  if (go === 'reschedule') {tab = 'Home'; render(); const d = [...document.querySelectorAll('#app details')].find(x => /training time/i.test(x.textContent)); if (d) {d.open = true; d.scrollIntoView({block: 'center'});} return;}
  render();
}
function checkinCard514() {
  const c = openCheckin514;
  if (!c) return '';
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i), text = coachLines514(i, j)?.[c.kind]?.[0] || '';
  const buttons = c.kind === 'meal-check-in'
    ? `<button onclick="closeCheckin514('meal')">Log meal</button>`
    : `<button onclick="closeCheckin514('workout')">Log workout</button><button class="alt" onclick="closeCheckin514('reschedule')">Reschedule</button>`;
  return `<section class="checkin514" role="status"><b>${esc(coachName514(i, j))}</b><p>${esc(text)}</p>
    <div class="grid">${buttons}<button class="alt" onclick="closeCheckin514()">Dismiss</button></div></section>`;
}

const render514 = render;
render = function () {
  render514();
  if (openCheckin514 && ['Home', 'Food', 'Workout'].includes(tab) && entryMode !== 'live') {
    const app = $('app');
    if (app && !app.querySelector('.checkin514')) app.insertAdjacentHTML('afterbegin', checkinCard514());
  }
  // Morning greeting: first Dashboard visit before noon, once per day, with coach voice on.
  if (tab === 'Home' && !secretaryTour && entryMode !== 'live' && day() === today() && new Date().getHours() < 12 && coachPrefs().voice && (setup596().completed || setup596().skipped)) {
    const st = checkins514();
    if (!st.done.morning) {
      const i = activeCoach(), j = avatarChoice(coachPrefs(), i);
      if (coachRecorded514(i, j)) {st.done.morning = true; if (save()) coachSay514('morning-greeting');}
    }
  }
};
setInterval(runCheckins514, 60000);
setTimeout(runCheckins514, 3000);

// Save Maya's and this coach's recordings for offline use (once, ideally on Wi-Fi).
function recordedFiles514() {
  const r = recorded514(), urls = [];
  if (r.host) for (const clip of Object.keys(hostLine514)) urls.push(clipUrl514(r.host, clip));
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i);
  if (coachRecorded514(i, j)) {
    const f = folder514(coachName514(i, j));
    for (const clip of ['introduction', 'morning-greeting', 'meal-check-in', 'workout-check-in',
      'opener-1', 'opener-2', 'opener-3', 'mid-1', 'mid-2', 'mid-3', 'mid-4', 'rest-1', 'rest-2', 'rest-3',
      'finish-1', 'finish-2', 'finish-3', 'finish-4']) urls.push(clipUrl514(f, clip));
  }
  return urls;
}
async function saveRecorded514(btn) {
  if (!navigator.onLine) return voiceNotice59('Connect to Wi-Fi first.');
  const urls = recordedFiles514();
  let ok = 0;
  for (const u of urls) {
    if (btn) btn.textContent = `Saving recordings… ${ok + 1} of ${urls.length}`;
    try {await clipBlob514(u); ok++;} catch (_) {}
  }
  voiceNotice59(`${ok} of ${urls.length} recordings saved for offline use.`);
  refreshStudio583();
}
function recordedPanel514() {
  const r = recorded514();
  if (!r.host && !r.coaches.length) return '';
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i);
  return `<section><h3>Recorded voices</h3>
    <p class="muted">Recorded voices: ${[r.host ? 'Maya (front desk)' : '', ...r.coaches.map(esc)].filter(Boolean).join(', ')}. Your coach ${esc(coachName514(i, j))} ${coachRecorded514(i, j) ? 'uses a recorded voice for greetings, check-ins and workout cues.' : 'uses the phone voice.'}${coachPrefs().voice ? '' : ' Turn on coach voice to hear greetings and workout cues.'}</p>
    <button class="alt wide" onclick="saveRecorded514(this)">Save Maya and your coach for offline (about 1.5 MB, use Wi-Fi)</button>
  </section>`;
}
const studioInner514 = studioInner583;
studioInner583 = function () {return recordedPanel514() + studioInner514()};

// v5.15 a smaller roster: 10 coaches, so each can be fully voiced.
// For each style, which of its four coaches stay (0-3, in roster order). To bring a coach back,
// add its number here, or set roster in voices.js, e.g. roster: [[0,3],[1],[0,2],[2],[0],[2],[3,1]].
const keptLooks515 = Array.isArray((window.MYFIT_VOICES || {}).roster) ? window.MYFIT_VOICES.roster : [
  [0, 3],   // The Beast: Marcus Steele, Rosa Vega
  [1],      // The Drill Sergeant: Mason MacLeod
  [0, 2],   // The Athlete: Adrian Ace Cole, Simone Blake
  [2],      // The Scientist: Priya Shah
  [0],      // The Personal Trainer: Carlos Reyes
  [2],      // The Cheerleader: Jasmine Jazz Carter
  [3, 1]    // The Zen Coach: Leah Rivers, Kenji Tanaka
];
function keptList515(i) {
  const a = [].concat(keptLooks515[i] ?? [0]).filter(n => Number.isInteger(n) && n >= 0 && n < 4);
  return a.length ? a : [0];
}
function keptLook515(i, wanted) {const a = keptList515(i); return a.includes(wanted) ? wanted : a[0]}

// A profile that chose a removed coach gets the first kept coach of the same style.
// Saved choices stay in the profile untouched, so nothing is lost if a coach comes back.
const avatarChoice515 = avatarChoice;
avatarChoice = function (p, i) {return keptLook515(i, avatarChoice515(p, i))};

const setupField515 = setupField596;
setupField596 = function (k, v) {
  if (k === 'coach' && Number.isFinite(+v)) {const s = Math.floor(+v / 4); v = s * 4 + keptLook515(s, +v % 4);}
  return setupField515(k, v);
};
{const d = setup596().draft; if (d && Number.isFinite(+d.coach)) {const s = Math.floor(+d.coach / 4); d.coach = s * 4 + keptLook515(s, +d.coach % 4);}}

function hideRemovedCoaches515(html, pattern, toStyleLook) {
  const t = document.createElement('template');
  t.innerHTML = html;
  for (const b of t.content.querySelectorAll('button[onclick]')) {
    const m = b.getAttribute('onclick').match(pattern);
    if (!m || b.closest('.roster')) continue;
    const [style, look] = toStyleLook(m);
    if (!keptList515(style).includes(look)) b.remove();
  }
  return t;
}

// Customize coach: only the kept coaches; the picker disappears when a style has just one.
const avatarPanel515 = avatarPanel;
avatarPanel = function () {
  const i = previewCoach ?? activeCoach(), many = keptList515(i).length > 1;
  const t = hideRemovedCoaches515(avatarPanel515(), /^previewSelection\((\d+),(\d+)\)/, m => [+m[1], +m[2]]);
  for (const h of t.content.querySelectorAll('h3')) {
    if (!/^Meet the four coaches$|^Choose appearance$/.test(h.textContent.trim())) continue;
    if (many) {h.textContent = 'Meet the coaches'; continue;}
    let n = h.nextElementSibling;
    if (n && n.tagName === 'SMALL' && /Your choice of face/.test(n.textContent)) {const s = n; n = n.nextElementSibling; s.remove();}
    if (n?.classList.contains('looks')) n.remove();
    h.remove();
  }
  return t.innerHTML;
};

// Setup: show only the kept coaches for the chosen style.
const roster515 = roster597;
roster597 = function (d) {
  return hideRemovedCoaches515(roster515(d), /^setupField596\('coach',(\d+)\)/, m => [Math.floor(+m[1] / 4), +m[1] % 4]).innerHTML;
};

// ---- 5.16.0: Meet your coach fixes ----
// Pick the coach once: the step shows Maya's question and the cards, without a separate
// "current coach" row above them. The review step still shows the chosen coach.
// The chosen card is highlighted and marked, and the cards and buttons get room to breathe.
document.head.insertAdjacentHTML('beforeend', `<style>
.orientation-shell .grid{margin:14px 0 16px;align-items:stretch}
.orientation-shell .grid > button{border:2px solid transparent;position:relative}
.orientation-shell .grid > button[aria-pressed=true]{border-color:#a4f52b;box-shadow:0 0 0 1px #a4f52b;background:#2c3d27}
.orientation-shell .grid > button[aria-pressed=true]::after{content:'✓ Selected';position:absolute;top:8px;right:8px;background:#a4f52b;color:#10200a;font-size:.72rem;font-weight:700;padding:2px 7px;border-radius:999px}
.orientation-shell .grid + button{margin-bottom:8px}
.orientation-shell label + .grid{margin-top:14px}
.orientation-shell .host-message + button{margin-bottom:14px}
</style>`);
const setupHTML5151 = setupHTML596;
setupHTML596 = function () {
  const html = setupHTML5151();
  if (setup596().step !== 0) return html;
  return html.replace(/<div class="briefing-identity"><div class="briefing-portrait">[\s\S]*?<\/div><b>[^<]*<\/b><\/div>/, '');
};

// ---- 5.16.0: Coach tab tidy-up (same features, calmer layout) ----
document.head.insertAdjacentHTML('beforeend', `<style>
.grid + button,.roster + button,.looks + button{margin-top:12px}
#coachAppearance .confirm{background:#a5ef91;color:#142019;font-weight:800}
input[type=range]{accent-color:#a5ef91;width:100%;margin:8px 0 4px}
input[type=checkbox]{accent-color:#a5ef91}
label.check5151{display:flex!important;align-items:center;gap:10px;margin:6px 0 14px}
label.check5151 input{width:22px;height:22px;flex:none;margin:0}
#studio583 label{margin-top:10px}
#studio583 > button{margin-top:8px}
#studio583 details.voices5151{margin-top:14px}
#studio583 .voices5151 > div{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center}
#studio583 .voices5151 > div > br{display:none}
#studio583 .voices5151 > div > b,#studio583 .voices5151 > div > small{grid-column:1/-1}
#studio583 .voices5151 > div > small{margin-top:-6px}
#studio583 .voices5151 > div > button{min-height:42px;padding:8px;font-size:14px;width:100%;margin:0}
#studio583 .voices5151 > div > select{grid-column:1/-1;order:1;margin:0;min-height:42px}
</style>`);
// The voice list starts folded so the settings stay short; tap to open it.
const studioInner5151 = studioInner583;
studioInner583 = function () {
  return studioInner5151().replace('<details open><summary>Preview and assign available voices', '<details class="voices5151"><summary>Preview and assign available voices')
    .replace(/>Preview natural voice</g, '>Preview<').replace(/>Assign to this coach</g, '>Assign<');
};
// Sentence case on the select button.
const avatarPanel5151 = avatarPanel;
avatarPanel = function () {
  return avatarPanel5151().replace(/(<button class="wide confirm"[^>]*>)SELECT /, '$1Select ');
};
// Keep the "Automatic coach by workout" box beside its words.
const render5151 = render;
render = function () {
  render5151();
  document.querySelectorAll('#coachStyleSettings label').forEach(l => {
    if (l.firstElementChild && l.firstElementChild.type === 'checkbox') l.classList.add('check5151');
  });
};

// ---- 5.16: setup answers that now count (allergies, budget, session length) ----

// == Allergies ==
// Ticked allergens and "avoid" words from food notes remove matching recipes everywhere
// recipes are chosen: plans, swaps, coach suggestions, quick ideas and saved recipes.
const allergens516 = [
  ['peanuts', 'Peanuts', /peanut/i],
  ['treeNuts', 'Tree nuts', /almond|cashew|walnut|pecan|hazelnut|pistachio|macadamia|brazil nut|pine nut/i],
  ['eggs', 'Eggs', /\beggs?\b/i],
  ['fish', 'Fish', /\b(cod|salmon|tuna|fish|anchov\w*|sardines?|tilapia|halibut|trout|mackerel)\b/i],
  ['shellfish', 'Shellfish', /shrimp|prawn|crab|lobster|scallop|clam|mussel|oyster/i],
  ['soy', 'Soy', /\b(tofu|soy\w*|miso|edamame|tempeh|chili bean paste|gochujang)\b/i],
  ['sesame', 'Sesame', /sesame|tahini/i]
];
// Words in food notes that mean an allergen box should be ticked.
const allergenWords516 = {peanuts: /peanut/i, treeNuts: /tree ?nut|\bnuts?\b|almond|cashew|walnut|pecan|hazelnut|pistachio/i,
  eggs: /\beggs?\b/i, fish: /\bfish\b|salmon|tuna|\bcod\b/i, shellfish: /shellfish|shrimp|prawn|crab|lobster/i,
  soy: /\bsoy|tofu/i, sesame: /sesame|tahini/i};

function allergyList516() {return Array.isArray(prefs().allergies516) ? prefs().allergies516 : []}
function avoidList516() {return Array.isArray(prefs().avoid516) ? prefs().avoid516 : []}

// Pull "no X", "avoid X", "allergic to X", "X allergy" phrases out of free-text notes.
function notesAvoid516(notes) {
  const text = String(notes || '').toLowerCase();
  const terms = new Set();
  const filler = /^(the|a|an|any|all|please|thanks|thank|you|really|very|much|at|ever|also|too|food|foods|stuff|things|allerg\w*|intoleran\w*|for|me|my|i|of|in|on|with)$/;
  const take = phrase => phrase.split(/,|\band\b|\bor\b|\//).forEach(part => {
    const words = part.replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w && !filler.test(w));
    if (!words.length) return;
    const whole = words.join(' ');
    const known = n => recipes.some(r => [r[1], ...r[2].map(x => x[0])].some(name => termMatches516(n, name)));
    if (known(whole)) terms.add(whole);
    else words.filter(w => w.length >= 3 && known(w)).forEach(w => terms.add(w));
  });
  for (const m of text.matchAll(/\b(?:no|avoid|avoiding|without|allergic to|allergy to|intolerant to|can'?t eat|cannot eat|don'?t eat|do not eat|hate|dislike)\s+([a-z ,/]+?)(?=[.;!\n]|$|\bbut\b)/g)) take(m[1]);
  for (const m of text.matchAll(/\b([a-z]+(?: [a-z]+)?)\s+(?:allergy|allergies|intolerance)\b/g)) take(m[1]);
  return [...terms].slice(0, 12);
}
function termMatches516(term, name) {
  const t = term.toLowerCase().replace(/(es|s)$/, '');
  return t.length >= 3 && name.toLowerCase().includes(t);
}
function recipeBlockedBy516(recipe) {
  const names = [recipe[1], ...recipe[2].map(([name]) => name)];
  const hits = [];
  for (const key of allergyList516()) {
    const a = allergens516.find(x => x[0] === key);
    if (a && names.some(n => a[2].test(n))) hits.push(a[1]);
  }
  for (const term of avoidList516()) if (names.some(n => termMatches516(term, n))) hits.push(term);
  return hits;
}
const recipeAllowed516 = recipeAllowed;
recipeAllowed = function (recipe) {
  return recipeAllowed516(recipe) && !recipeBlockedBy516(recipe).length;
};

function allergyFields516(checked, onchange) {
  return `<fieldset class="allergy516"><legend>Ingredients to avoid</legend>
    ${allergens516.map(([key, label]) => `<label><input type="checkbox" style="width:auto" ${checked(key) ? 'checked' : ''} onchange="${onchange(key)}"> ${label}</label>`).join('')}
  </fieldset>`;
}
function setAllergy516(key, on) {
  const list = new Set(allergyList516());
  on ? list.add(key) : list.delete(key);
  prepSet('allergies516', [...list]);
}
function setAvoid516(value) {
  prepSet('avoid516', String(value || '').split(',').map(t => t.trim().toLowerCase()).filter(t => t.length >= 3).slice(0, 20));
}

// Setup step "Dietary preferences": allergy boxes sit above the notes field.
const setupDietFilters516 = setupDietFilters;
setupDietFilters = function (d) {
  return setupDietFilters516(d).replace('Written allergy and food notes are saved for review.',
      'Allergies below remove matching recipes. Notes like “no mushrooms” are also avoided.') +
    allergyFields516(key => d['allergy516_' + key], key => `setupField596('allergy516_${key}',this.checked)`);
};

// Planning settings: same boxes, plus an editable "also avoid" list.
const prepControls516 = prepControls;
prepControls = function () {
  const extra = allergyFields516(key => allergyList516().includes(key), key => `setAllergy516('${key}',this.checked)`) +
    `<label>Also avoid (comma separated)<input value="${esc(avoidList516().join(', '))}" placeholder="e.g. mushrooms, cilantro" onchange="setAvoid516(this.value)"></label>`;
  return prepControls516().replace('<small>For allergies or celiac disease,', extra + '<small>For allergies or celiac disease,')
    .replace('Spending style uses ingredient proxies, not store prices. Budget is a reference target, not a guaranteed cap.',
      'Your weekly budget shapes the plan: the coach keeps the estimated grocery total under it where possible. Spending style breaks ties between similar meals.');
};

// == Grocery prices and budget ==
// Typical Canadian supermarket prices, CAD per kg of the form the recipe uses (cooked grains
// and canned beans priced as cooked/drained). Estimates only; stores and sales vary.
const prices516 = {
  'ackee canned':18,'almonds':22,'apple':5,'avocado':7,'bagel':6,'baking powder':15,'banana':1.7,'basil':40,
  'beef steak':35,'bell pepper':7,'berbere':60,'black beans':3.5,'black eyed peas':3.5,'black eyed peas dry':6,
  'black pepper':50,'blueberries':12,'bread':5.5,'breadcrumbs':8,'broccoli':6,'brown rice':1.6,'bulgur cooked':2,
  'butter':11,'cabbage':2.5,'capers':25,'cardamom':80,'carrot':2.5,'carrots':2.5,'cashews':25,'celery':4,
  'cheddar cheese':18,'chicken breast':17,'chicken thighs skinless':13,'chickpea flour':6,'chickpeas':3.5,
  'chili bean paste':15,'chili powder':30,'chipotle':15,'cilantro':15,'cinnamon':30,'cloves':60,'coconut grated':12,
  'coconut milk':5,'cod':25,'collard greens':8,'cooked spaghetti':1.6,'corn':4,'cornmeal dry':4,'cottage cheese':8,
  'cream cheese':12,'cucumber':4,'cumin':35,'curry powder':30,'dill':30,'egg':7,'eggplant':5,'fava beans':4,'feta':20,
  'fish sauce':10,'flour dry':2.5,'garam masala':40,'garlic':10,'ginger':9,'gochujang':15,'greek yogurt':8,
  'green beans':7,'green onion':8,'ground pork':10,'honey':14,'jerk chicken':15,'kidney beans':3.5,'kimchi':14,
  'lean ground beef':14,'lemon juice':6,'lentils':2,'lettuce':6,'lime juice':7,'mango':5,'maple syrup':25,'milk':2.4,
  'miso':15,'mozzarella':15,'mushrooms':9,'nopales':10,'nori':90,'oats dry':4,'okra':9,'olive oil':14,'olives':15,
  'onion':2.5,'oregano':40,'paneer':22,'parmesan':35,'parsley':15,'pasta':1.6,'peach':5,'peanut butter':8,'peanuts':9,
  'pear':5,'peas':4,'pineapple':4,'pinto beans':3.5,'pita':6,'plantain':3.5,'potato':2.2,'protein powder':35,
  'pumpkin':3,'quinoa':3.6,'rice and peas':2.5,'rice flakes dry':6,'rice paper dry':20,'ricotta':12,'roti':8,
  'salmon':28,'salsa':9,'salsa verde':12,'salt cod':30,'semolina dry':4,'serrano pepper':10,'sesame oil':18,
  'shrimp':25,'smoked salmon':50,'soba cooked':4,'soy sauce':6,'soybean sprouts':6,'spinach':12,'split peas cooked':1.5,
  'sugar':2.5,'sumac':50,'sweet potato':3.5,'tahini':14,'thyme':40,'tofu':6,'tomato':5,'tomato pasta sauce':5,
  'tortilla':7,'tuna':15,'turkey':15,'turmeric':30,'vinegar':3,'walnuts':22,'white beans':3.5,'white rice':1.3,
  'whole wheat flour':3,'zucchini':5
};
function price516(name) {return prices516[name] ?? 8}
function money516(n) {return '$' + (Math.round(n * 100) / 100).toFixed(2)}
function recipeCost516(r, type) {
  return recipeItems(r, type, true).reduce((sum, x) => sum + x.g / 1000 * price516(x.name), 0);
}
function pantrySet516() {return new Set(String(prefs().pantry || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean))}
function bagCost516(dates) {return listTotal517(dates, myStore517()).left}
function budgetFor516(dates) {
  const p = prefs();
  if (dates.length > 7 && p.budgetMode526 === 'month' && p.budgetMonth526 != null) return Number(p.budgetMonth526) || 0;
  return (Number(p.budget) || 0) * dates.length / 7;
}

// Main protein of a recipe, used to keep the week varied.
function protein516(r) {
  const names = r[2].map(([n]) => n).join('|');
  const groups = [['fish', /salmon|cod|tuna|fish|shrimp|salt cod/], ['chicken', /chicken|turkey/], ['beef', /beef|steak/],
    ['pork', /pork/], ['eggs', /\begg\b/], ['tofu', /tofu|soy/], ['dairy', /paneer|cottage|ricotta|greek yogurt|cheese|feta/],
    ['beans', /beans|chickpea|lentil|peas|fava/]];
  return (groups.find(([, re]) => re.test(names)) || ['other'])[0];
}
function costTier516(c) {return c < 1.5 ? '$' : c < 3 ? '$$' : '$$$'}
function variety516(dates) {
  const meals = dates.flatMap(d => mealTypes.map(type => planned(d, type))).filter(Boolean);
  return {meals: new Set(meals.map(x => x.i)).size, proteins: new Set(meals.map(x => protein516(x.r)).filter(p => p !== 'other')).size,
    cuisines: new Set(meals.map(x => x.r[0])).size};
}

function validManualMeal5325(date, type) {
  const recipe = recipes[S.manualPlan?.[date + '|' + type]];
  return !!(recipe?.[4].includes(type) && recipeAllowed(recipe));
}

// The weekly plan is fitted whenever the coach builds a week, and once for each new week.
const regenerateWeek516 = regenerateWeek;
regenerateWeek = function () {regenerateWeek516(); fitWeekToBudget516(plannerPeriod(day(), 'Week'))};
const generateThemedWeek516 = generateThemedWeek;
generateThemedWeek = function () {generateThemedWeek516(); fitWeekToBudget516(plannerPeriod(day(), 'Week'))};
const prepSet516 = prepSet;
prepSet = function (k, v) {
  prepSet516(k, v);
  if (k === 'budget' || k === 'pantry' || k === 'allergies516' || k === 'avoid516') fitWeekToBudget516(plannerPeriod(day(), 'Week'));
};
const setRecipePreference516 = setRecipePreference;
setRecipePreference = function (key, include) {setRecipePreference516(key, include); fitWeekToBudget516(plannerPeriod(day(), 'Week'))};

// The coach says it in their own words, one line per coaching style.
const budgetLines516 = [
  ['Under budget. Spend the savings on protein.', 'Over budget. Cut the extras and keep the protein.'],
  ['Budget is on target. Stick to the list.', 'Over budget. Follow the cheaper plan and buy only what is listed.'],
  ['On budget and fuelled for performance.', 'Over budget. Smart swaps keep you fuelled for less.'],
  ['Estimated cost is within your target.', 'Estimated cost exceeds your target. Lower-cost swaps are ranked first.'],
  ['Nice work, this week fits your budget.', 'A little over budget. Try the cheaper swaps listed first.'],
  ['Yay, this week fits your budget!', 'Just a bit over budget. Cheaper swaps are ready for you!'],
  ['A calm week that fits your budget.', 'Slightly over budget. Simple, lower-cost meals are listed first.']
];
function budgetSummary516(dates) {
  const budget = budgetFor516(dates), basket = listTotal517(dates, myStore517());
  const total = basket.left, gap = Math.max(0, total - budget), over = budget > 0 && gap >= 0.01;
  const pct = budget > 0 ? Math.min(100, Math.round(total / budget * 100)) : 0;
  const coach = character58();
  const line = budgetLines516[activeCoach()][over ? 1 : 0];
  const v = variety516(dates);
  const calories = dates.flatMap(d => mealTypes.map(type => [type, planned(d, type)]))
    .reduce((sum, [type, meal]) => sum + (meal ? totals(recipeItems(meal.r, type, true))[0] : 0), 0);
  const kcal = Math.round(calories / dates.length);

  return `<div class="budget516 ${over ? 'over' : ''}">
    <div class="line"><b>Estimated checkout ${money516(total)}</b><span>${budget > 0 ? 'of ' + money516(budget) + ' budget' : 'No budget set'}</span></div>
    ${budget > 0 ? `<div class="bar516"><i style="width:${pct}%"></i></div>` : ''}
    <p class="variety516">Variety: ${v.meals} different meals · ${v.proteins} protein sources · ${v.cuisines} cuisines</p>
    <p class="coachline516"><b>${esc(coach[0])}:</b> ${esc(budget > 0 ? line : 'Set a weekly budget in Planning settings and I will plan around it.')}</p>
    <p>Cost of recipe quantities still to buy ${money516(basket.used)}</p>
    <small>Planned meals average ${kcal.toLocaleString()} of your ${Math.round(targets()[0]).toLocaleString()} kcal daily target.</small>
    ${over ? `<p><b>${money516(gap)} over budget.</b> Your selected, logged and skipped meals are kept when fitting the budget.</p>
      <button class="wide" onclick="fitWeekToBudget516(plannerPeriod(day(),'${dates.length > 7 ? 'Month' : 'Week'}'))">Fit remaining meals to budget</button>` : ''}
    <small>Checkout uses the selected store, saved prices and package sizes. Pantry items, checked-off quantities and the separately listed optional seasonings are excluded.</small>
  </div>`;
}

const shoppingView516 = shoppingView;
shoppingView = function () {
  const dates = plannerPeriod(day(), groceryRange);
  return shoppingView516().replace(/<p>Budget target: \$[^<]*<\/p>/, budgetSummary516(dates));
};
const plannerPlanView516 = plannerPlanView;
plannerPlanView = function () {
  const html = plannerPlanView516();
  if (plannerRange === 'Day') return html;
  const at = html.indexOf('<section');
  const summary = `<section>${budgetSummary516(plannerPeriod(day(), plannerRange))}</section>`;
  return at < 0 ? html + summary : html.slice(0, at) + summary + html.slice(at);
};

// Recipe detail: what it costs, and the difference from the meal it would replace.
const recipeCard516 = recipeCard;
recipeCard = function ({r, i}) {
  const type = activeMeal(), cost = recipeCost516(r, type);
  const compare = scheduledRecipe ? checkoutComparison5328(day(), type) : null;
  const delta = compare?.delta({r, i});
  return recipeCard516({r, i}).replace('<section id="fullRecipe">',
    `<section id="fullRecipe"><p class="cost516">About ${money516(cost)} in ingredients per serving${delta == null ? '' : ' · ' + checkoutChange5328(delta, compare.period)}</p>`);

};

// Recipe browser (where swaps are picked): show each option's price change, cheapest first when over budget.
const mealPlannerView516 = mealPlannerView;
mealPlannerView = function () {
  const html = mealPlannerView516();
  if (plannerTab !== 'Recipes') return html;
  const type = activeMeal();
  const compare = plannerRecipeSlot ? checkoutComparison5328(day(), type) : null;
  const over = compare && compare.budget > 0 && compare.total > compare.budget;
  const t = document.createElement('template');
  t.innerHTML = html;
  const grid = t.content.querySelector('.grid');
  if (!grid) return html;
  const buttons = [...grid.querySelectorAll('button[onclick^="openRecipeDetail("]')].map(b => {
    const i = +b.getAttribute('onclick').match(/\d+/)[0], c = recipeCost516(recipes[i], type);
    const d = compare?.delta({r: recipes[i], i});
    b.insertAdjacentHTML('beforeend', `<small class="cost516">${costTier516(c)}${d == null ? '' : ' · ' + checkoutChange5328(d, compare.period)}</small>`);
    return [d ?? 0, b];
  });
  if (over) buttons.sort((a, b) => a[0] - b[0]).forEach(([, b]) => grid.appendChild(b));
  if (over) grid.insertAdjacentHTML('beforebegin', '<small>Options are sorted by estimated checkout savings.</small>');
  return t.innerHTML;
};

// == Session length ==
function sessionMinutes516() {
  const m = +S.profile?.sessionMinutes516;
  return Number.isFinite(m) && m >= 10 && m <= 180 ? m : 0;
}
function rowMinutes516(row) {
  const [, sets, range] = row.split('|');
  const n = Math.max(1, +sets || 1), r = String(range || '');
  const mins = r.match(/(\d+)\s*min/);
  if (mins) return n * +mins[1];
  if (/sec/.test(r)) return n * 1;
  return n * 2.5;
}
function extendSession5334(rows, limit, restricted, reduceLoad) {
  if (limit < 45 || restricted || reduceLoad) return rows;
  const result = rows.slice();
  let remaining = limit - 5 - rows.reduce((sum, row) => sum + rowMinutes516(row), 0);
  // Extra time allows at most two optional sets within the existing exercise selection.
  let added = 0;
  return result.map(row => {
    const [name, sets, range] = row.split('|');
    if (added >= 2 || remaining < 2.5 || Number(sets) < 2 || Number(sets) >= 4 ||
      !/^\d+(?:[–-]\d+)?(?:\/side)?$/.test(range)) return row;
    remaining -= 2.5;
    added++;
    return [name, Number(sets) + 1, range].join('|');
  });
}
let sessionTrim516 = null;
const exerciseList516 = exerciseList;
exerciseList = function (session) {
  sessionTrim516 = null;
  const original = exerciseList516(session);
  const rows = adjustActivityWorkout5324(original, session);
  const limit = sessionMinutes516();
  if (!limit || session === 'rest' || !Array.isArray(rows)) return rows;
  const gym = effectiveGymRestrictions(trainingEquipment());
  const date = entryMode === 'live' ? today() : day();
  const reduceLoad = !!S.activity5324 && assessActivity5324(S.activity5324, date).reduce;
  const out = session === 'mobility' ? rows.slice() : extendSession5334(rows, limit, gym.length > 0, reduceLoad);
  const total = () => 5 + out.reduce((sum, row) => sum + rowMinutes516(row), 0);
  const full = total();
  const added = out.reduce((sum,row,i) => sum + Math.max(0, Number(row.split('|')[1]) - Number(rows[i].split('|')[1])), 0);
  // First trim extra sets (never below 2), last exercise first, then drop exercises from the end.
  for (let k = out.length - 1; k >= 0 && total() > limit; k--) {
    const parts = out[k].split('|');
    while (+parts[1] > 2 && total() > limit) {parts[1] = String(+parts[1] - 1); out[k] = parts.join('|')}
  }
  const dropped = [];
  while (out.length > 1 && total() > limit) dropped.push(out.pop().split('|')[0]);
  sessionTrim516 = full > limit ? {limit, full: Math.round(full), now: Math.round(total()), dropped} : null;
  return out;
};
function setSessionMinutes516(value) {
  const v = Math.round(+value);
  if (!(v >= 10 && v <= 180)) return alert('Enter a session length between 10 and 180 minutes.');
  S.profile.sessionMinutes516 = v;
  if (save()) render();
}
const setupFinish516 = setupFinish596;
setupFinish596 = function (showHandoff = false) {
  const o = setup596(), d = o.draft, before = JSON.stringify(S.prep || null);
  // Allergy boxes and note phrases must be in place before the first week is built.
  const ticked = allergens516.map(a => a[0]).filter(key => d['allergy516_' + key]);
  const fromNotes = Object.keys(allergenWords516).filter(key => allergenWords516[key].test(String(d.diet || '')));
  const avoid = notesAvoid516(d.diet).filter(term => !Object.values(allergenWords516).some(re => re.test(term)));
  S.prep = {...prefs(), allergies516: [...new Set([...allergyList516(), ...ticked, ...fromNotes])], avoid516: [...new Set([...avoidList516(), ...avoid])]};
  setupFinish516(showHandoff);
  if (!o.completed) {S.prep = JSON.parse(before) ?? undefined; if (S.prep === undefined) delete S.prep; return}
  const minutes = +d.duration;
  if (minutes >= 10 && minutes <= 180) S.profile.sessionMinutes516 = Math.round(minutes);
  fitWeekToBudget516(plannerPeriod(today(), 'Week'), true);
  save();
  render();
};

// Session length sits with the other training-time settings.
const routine516 = routine596;
routine596 = function () {
  const m = sessionMinutes516();
  return routine516().replace('</details></section>',
    `<label>Session length (minutes)<input id="sessionMinutes516" type="number" min="10" max="180" value="${m || ''}" placeholder="No limit"></label>
     <button class="alt wide" onclick="setSessionMinutes516($('sessionMinutes516').value)">Save session length</button>
     <small>Short sessions trim extra sets and exercises. Longer strength sessions can add up to two optional sets if your movement limits and activity allow.</small></details></section>`);
};

// Workout screens say when a session was shortened to fit.
const render516 = render;
render = function () {
  render516();
  if (tab === 'Workout' || (tab === 'Planner' && plannerArea === 'Workouts') || (tab === 'Home' && entryMode === 'live')) {
    const t = sessionTrim516, at = document.querySelector('main section');
    if (t && at && !document.getElementById('trim516')) at.insertAdjacentHTML('beforeend',
      `<p id="trim516" class="trim516">Sized for your ${t.limit}-minute session (about ${t.now} min${t.added ? `; ${t.added} optional extra ${t.added === 1 ? 'set' : 'sets'}` : ''}${t.dropped.length ? `; skipped ${esc(t.dropped.join(', '))}` : ''}).</p>`);
  }
  // Each new week is fitted to the budget once, without touching meals already logged or chosen by hand.
  const week = plannerPeriod(today(), 'Week')[0];
  if (setup596().completed && !S.budgetFit516?.[week] && budgetFor516(plannerPeriod(today(), 'Week')) > 0) {
    fitWeekToBudget516(plannerPeriod(today(), 'Week'), true);
    if (save()) render516();
  }
};

document.head.insertAdjacentHTML('beforeend', `<style>
.allergy516{border:1px solid #304238;border-radius:14px;padding:10px 12px;margin:12px 0;display:grid;grid-template-columns:1fr 1fr;gap:4px 10px}
.allergy516 legend{padding:0 6px;color:#c5d6c9;font-size:.9rem}
.allergy516 label{display:flex!important;align-items:center;gap:8px;margin:4px 0}
.allergy516 input{width:20px;height:20px;accent-color:#a5ef91;margin:0}
.budget516{margin:4px 0}.budget516 .line{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.budget516 .line span{color:#a6b9ad;font-size:.9rem}
.bar516{height:10px;border-radius:99px;background:#26352d;overflow:hidden;margin:8px 0}.bar516 i{display:block;height:100%;background:#a5ef91}
.budget516.over .bar516 i{background:#f3b562}.budget516.over .line b{color:#f3b562}
.coachline516{margin:8px 0}.budget516 small{display:block;color:#a6b9ad;margin-top:6px}
.cost516{color:#a6b9ad}.grid small.cost516{display:block;margin-top:4px;font-weight:600}
.variety516{color:#c5d6c9;margin:6px 0 0;font-size:.92rem}.up516{color:#f3b562}.down516{color:#a5ef91}.trim516{color:#a6b9ad;font-size:.9rem;margin:8px 0 0}
</style>`);
const SC525={"month":"2026-09","regions":{"Canada":{"apple":4.79,"banana":1.88,"pear":5.57,"orange":4.53,"carrot":2.6,"carrots":2.6,"onion":3.35,"potato":0.89,"sweet potato":4.24,"tomato":4.71,"cabbage":2.33,"bell pepper":5.93,"cucumber":4.87,"lettuce":8.94,"celery":5.42,"broccoli":6.43,"avocado":9.82,"mushrooms":9.96,"chicken breast":14.48,"grilled chicken breast":14.48,"chicken thighs skinless":13.36,"lean ground beef":16.92,"beef steak":35.74,"pork chop":8.71,"ground pork":7.05,"bacon":13.42,"hot dog":10.5,"salmon":28.22,"tuna":9.94,"shrimp":24.63,"egg":8.05,"milk":3.13,"butter":12.29,"cheddar cheese":13.96,"greek yogurt":7.76,"bread":5.3,"pita":7.02,"tortilla":7.02,"cooked spaghetti":2.96,"pasta":2.96,"white rice":1.56,"brown rice":2.34,"flour dry":2.05,"sugar":1.31,"olive oil":12.07,"peanut butter":5.99,"peanuts":9.62,"almonds":27.3,"ketchup":4.17,"mayonnaise":8.15,"tomato pasta sauce":5.34,"salsa":12.17,"hummus":16.92,"tofu":7.91,"lentils":1.72,"chicken soup":4.37,"pea soup":4.37,"tomato soup":4.37,"corn":4.89,"peas":4.93,"green beans":5.95,"mixed vegetables":5.63,"black beans":6.78,"kidney beans":6.59,"pinto beans":6.82,"chickpeas":7.11,"white beans":6.52},"Newfoundland and Labrador":{"apple":6.89,"banana":2.77,"pear":7.39,"orange":5.81,"carrot":2.74,"carrots":2.74,"onion":3.3,"potato":1.18,"sweet potato":5.13,"tomato":6.23,"cabbage":2.78,"bell pepper":8.18,"cucumber":6.6,"lettuce":10.46,"celery":7.93,"broccoli":9.37,"avocado":12.76,"mushrooms":14.01,"chicken breast":16.31,"grilled chicken breast":16.31,"chicken thighs skinless":11.49,"lean ground beef":16.03,"beef steak":35.5,"pork chop":8.68,"ground pork":8.27,"bacon":13.58,"hot dog":10.85,"salmon":24.97,"tuna":9.53,"shrimp":24.23,"egg":9.05,"milk":3.73,"butter":13.19,"cheddar cheese":13.9,"greek yogurt":8.08,"bread":6.16,"pita":8.12,"tortilla":8.12,"cooked spaghetti":3.23,"pasta":3.23,"white rice":1.62,"brown rice":2.17,"flour dry":2.1,"sugar":1.21,"olive oil":13.2,"peanut butter":5.91,"peanuts":9.62,"almonds":26.7,"ketchup":4.24,"mayonnaise":7.96,"tomato pasta sauce":4.63,"salsa":13.19,"hummus":17.27,"tofu":8.4,"lentils":1.83,"chicken soup":4.1,"pea soup":4.1,"tomato soup":4.1,"corn":4.89,"peas":4.95,"green beans":6.32,"mixed vegetables":5.88,"black beans":7.4,"kidney beans":7.19,"pinto beans":7.45,"chickpeas":7.76,"white beans":7.11},"Prince Edward Island":{"apple":6.13,"banana":2.16,"pear":6.41,"orange":5.12,"carrot":2.46,"carrots":2.46,"onion":3.37,"potato":1.11,"sweet potato":4.43,"tomato":5.52,"cabbage":2.66,"bell pepper":7.13,"cucumber":5.7,"lettuce":9.86,"celery":6.8,"broccoli":8.4,"avocado":10.47,"mushrooms":11.98,"chicken breast":14.82,"grilled chicken breast":14.82,"chicken thighs skinless":12,"lean ground beef":15.99,"beef steak":47.01,"pork chop":9.36,"ground pork":8.13,"bacon":13.94,"hot dog":10.97,"salmon":25.5,"tuna":11.29,"shrimp":24.83,"egg":8.75,"milk":2.84,"butter":12.18,"cheddar cheese":14.28,"greek yogurt":8.04,"bread":5.64,"pita":8.6,"tortilla":8.6,"cooked spaghetti":3.25,"pasta":3.25,"white rice":1.64,"brown rice":2.45,"flour dry":2.15,"sugar":1.26,"olive oil":13.14,"peanut butter":5.96,"peanuts":9.78,"almonds":27.35,"ketchup":4.45,"mayonnaise":8.16,"tomato pasta sauce":4.86,"salsa":12.81,"hummus":17.22,"tofu":8.14,"lentils":1.96,"chicken soup":4.7,"pea soup":4.7,"tomato soup":4.7,"corn":4.81,"peas":4.8,"green beans":5.73,"mixed vegetables":5.43,"black beans":7.36,"kidney beans":7.16,"pinto beans":7.41,"chickpeas":7.72,"white beans":7.08},"Nova Scotia":{"apple":6.19,"banana":2.17,"pear":6.52,"orange":5.02,"carrot":2.4,"carrots":2.4,"onion":3.16,"potato":1.04,"sweet potato":4.45,"tomato":5.48,"cabbage":2.52,"bell pepper":7.5,"cucumber":5.7,"lettuce":9.66,"celery":6.8,"broccoli":8.43,"avocado":10.47,"mushrooms":12.11,"chicken breast":14.82,"grilled chicken breast":14.82,"chicken thighs skinless":12.64,"lean ground beef":16.23,"beef steak":33.58,"pork chop":9.23,"ground pork":7.71,"bacon":13.52,"hot dog":11.1,"salmon":25.56,"tuna":10.82,"shrimp":24.4,"egg":8.9,"milk":3.15,"butter":12.38,"cheddar cheese":13.98,"greek yogurt":7.92,"bread":5.51,"pita":8.32,"tortilla":8.32,"cooked spaghetti":3.23,"pasta":3.23,"white rice":1.66,"brown rice":2.51,"flour dry":2.13,"sugar":1.31,"olive oil":13.38,"peanut butter":5.91,"peanuts":9.76,"almonds":27.65,"ketchup":4.32,"mayonnaise":8.16,"tomato pasta sauce":4.82,"salsa":12.98,"hummus":17.05,"tofu":8.43,"lentils":1.9,"chicken soup":4.53,"pea soup":4.53,"tomato soup":4.53,"corn":4.95,"peas":4.91,"green beans":5.92,"mixed vegetables":5.56,"black beans":7.44,"kidney beans":7.23,"pinto beans":7.49,"chickpeas":7.8,"white beans":7.15},"New Brunswick":{"apple":6.12,"banana":2.2,"pear":6.47,"orange":4.86,"carrot":2.43,"carrots":2.43,"onion":3.08,"potato":1,"sweet potato":4.72,"tomato":5.51,"cabbage":2.49,"bell pepper":7.46,"cucumber":5.73,"lettuce":9.74,"celery":6.58,"broccoli":7.69,"avocado":10.18,"mushrooms":11.37,"chicken breast":14.67,"grilled chicken breast":14.67,"chicken thighs skinless":12.12,"lean ground beef":16.06,"beef steak":33.66,"pork chop":8.99,"ground pork":7,"bacon":13.86,"hot dog":10.33,"salmon":24.98,"tuna":11.12,"shrimp":24.37,"egg":8.57,"milk":2.77,"butter":12.36,"cheddar cheese":14.14,"greek yogurt":8.02,"bread":5.59,"pita":8.48,"tortilla":8.48,"cooked spaghetti":2.96,"pasta":2.96,"white rice":1.63,"brown rice":2.48,"flour dry":2.14,"sugar":1.29,"olive oil":13.41,"peanut butter":5.96,"peanuts":9.6,"almonds":27.55,"ketchup":4.33,"mayonnaise":8.16,"tomato pasta sauce":4.94,"salsa":12.98,"hummus":17.22,"tofu":8.11,"lentils":1.89,"chicken soup":4.4,"pea soup":4.4,"tomato soup":4.4,"corn":4.91,"peas":4.87,"green beans":6.15,"mixed vegetables":5.6,"black beans":7.36,"kidney beans":7.16,"pinto beans":7.41,"chickpeas":7.72,"white beans":7.08},"Quebec":{"apple":4.92,"banana":1.98,"pear":5.59,"orange":5.05,"carrot":2.47,"carrots":2.47,"onion":2.87,"potato":0.76,"sweet potato":4.6,"tomato":5.02,"cabbage":2.23,"bell pepper":3.89,"cucumber":4.77,"lettuce":6.86,"celery":4.29,"broccoli":5.49,"avocado":6.76,"mushrooms":7.67,"chicken breast":14.39,"grilled chicken breast":14.39,"chicken thighs skinless":15.35,"lean ground beef":16.43,"beef steak":26.43,"pork chop":8.34,"ground pork":5.96,"bacon":14.88,"hot dog":8,"salmon":26.32,"tuna":9.53,"shrimp":25.13,"egg":6.82,"milk":2.85,"butter":12.33,"cheddar cheese":13.9,"greek yogurt":7.88,"bread":5.79,"pita":8.28,"tortilla":8.28,"cooked spaghetti":2.87,"pasta":2.87,"white rice":1.8,"brown rice":2.29,"flour dry":1.98,"sugar":1.27,"olive oil":13.46,"peanut butter":5.99,"peanuts":9.96,"almonds":29.7,"ketchup":4.32,"mayonnaise":8,"tomato pasta sauce":6.37,"salsa":11.4,"hummus":18.06,"tofu":7.46,"lentils":1.67,"chicken soup":4.13,"pea soup":4.13,"tomato soup":4.13,"corn":5.35,"peas":5.39,"green beans":6.48,"mixed vegetables":6.16,"black beans":6.86,"kidney beans":6.67,"pinto beans":6.9,"chickpeas":7.2,"white beans":6.59},"Ontario":{"apple":4.54,"banana":1.69,"pear":5.45,"orange":4.29,"carrot":2.46,"carrots":2.46,"onion":3.43,"potato":0.78,"sweet potato":3.73,"tomato":4.43,"cabbage":2.34,"bell pepper":6.52,"cucumber":4.53,"lettuce":8.4,"celery":5.78,"broccoli":6.89,"avocado":11.47,"mushrooms":11.19,"chicken breast":13.58,"grilled chicken breast":13.58,"chicken thighs skinless":13.15,"lean ground beef":17.23,"beef steak":39.56,"pork chop":8.26,"ground pork":9.43,"bacon":12.52,"hot dog":11.85,"salmon":27.84,"tuna":9.94,"shrimp":24.47,"egg":8.37,"milk":3.84,"butter":12.07,"cheddar cheese":13.74,"greek yogurt":7.68,"bread":4.83,"pita":6.4,"tortilla":6.4,"cooked spaghetti":2.9,"pasta":2.9,"white rice":1.51,"brown rice":2.32,"flour dry":2.05,"sugar":1.32,"olive oil":11.2,"peanut butter":6.01,"peanuts":9.24,"almonds":26.35,"ketchup":4.07,"mayonnaise":8.21,"tomato pasta sauce":5.03,"salsa":12.55,"hummus":16.34,"tofu":7.97,"lentils":1.72,"chicken soup":4.3,"pea soup":4.3,"tomato soup":4.3,"corn":4.79,"peas":4.87,"green beans":5.79,"mixed vegetables":5.37,"black beans":6.67,"kidney beans":6.48,"pinto beans":6.71,"chickpeas":6.99,"white beans":6.41},"Manitoba":{"apple":4.64,"banana":2.05,"pear":5.57,"orange":4.78,"carrot":3.03,"carrots":3.03,"onion":3.46,"potato":1.51,"sweet potato":4.93,"tomato":4.63,"cabbage":2.21,"bell pepper":8.3,"cucumber":5.57,"lettuce":10.94,"celery":5.98,"broccoli":10.23,"avocado":12.88,"mushrooms":12.42,"chicken breast":15.94,"grilled chicken breast":15.94,"chicken thighs skinless":12.69,"lean ground beef":17.24,"beef steak":40.66,"pork chop":9.74,"ground pork":6.57,"bacon":13.34,"hot dog":11.98,"salmon":28.91,"tuna":9.76,"shrimp":23.67,"egg":8,"milk":1.99,"butter":12.47,"cheddar cheese":14,"greek yogurt":7.58,"bread":5.48,"pita":6.9,"tortilla":6.9,"cooked spaghetti":3.01,"pasta":3.01,"white rice":1.35,"brown rice":2.31,"flour dry":1.98,"sugar":1.4,"olive oil":12.86,"peanut butter":5.86,"peanuts":10.02,"almonds":27.3,"ketchup":4.12,"mayonnaise":8.12,"tomato pasta sauce":4.46,"salsa":12.1,"hummus":16.39,"tofu":7.89,"lentils":1.74,"chicken soup":4.67,"pea soup":4.67,"tomato soup":4.67,"corn":4.81,"peas":4.81,"green beans":5.89,"mixed vegetables":5.35,"black beans":6.67,"kidney beans":6.48,"pinto beans":6.71,"chickpeas":6.99,"white beans":6.41},"Saskatchewan":{"apple":4.71,"banana":2.04,"pear":5.61,"orange":4.98,"carrot":2.88,"carrots":2.88,"onion":3.5,"potato":1.51,"sweet potato":5.08,"tomato":4.65,"cabbage":2.35,"bell pepper":8.37,"cucumber":5.63,"lettuce":12.31,"celery":6.29,"broccoli":10.09,"avocado":12.82,"mushrooms":12.07,"chicken breast":15.63,"grilled chicken breast":15.63,"chicken thighs skinless":12.25,"lean ground beef":17.1,"beef steak":36.41,"pork chop":9.54,"ground pork":6.28,"bacon":13.24,"hot dog":11.45,"salmon":27.44,"tuna":9.59,"shrimp":24.1,"egg":8.05,"milk":2.98,"butter":12.51,"cheddar cheese":14,"greek yogurt":7.5,"bread":5.54,"pita":6.76,"tortilla":6.76,"cooked spaghetti":3.03,"pasta":3.03,"white rice":1.39,"brown rice":2.3,"flour dry":1.99,"sugar":1.39,"olive oil":12.95,"peanut butter":5.85,"peanuts":9.51,"almonds":27,"ketchup":4.14,"mayonnaise":8.07,"tomato pasta sauce":4.4,"salsa":11.93,"hummus":16.52,"tofu":7.86,"lentils":1.71,"chicken soup":4.53,"pea soup":4.53,"tomato soup":4.53,"corn":4.77,"peas":4.75,"green beans":5.76,"mixed vegetables":5.28,"black beans":6.74,"kidney beans":6.55,"pinto beans":6.78,"chickpeas":7.07,"white beans":6.48},"Alberta":{"apple":5.01,"banana":2.08,"pear":5.59,"orange":4.42,"carrot":3.08,"carrots":3.08,"onion":3.62,"potato":1.5,"sweet potato":5.04,"tomato":4.79,"cabbage":2.37,"bell pepper":7.13,"cucumber":5.63,"lettuce":10.91,"celery":6.29,"broccoli":10.17,"avocado":12.76,"mushrooms":12.29,"chicken breast":16.1,"grilled chicken breast":16.1,"chicken thighs skinless":13.17,"lean ground beef":17.76,"beef steak":43.87,"pork chop":10.18,"ground pork":6.83,"bacon":13.8,"hot dog":12.25,"salmon":31.81,"tuna":10,"shrimp":24.23,"egg":8.68,"milk":3.26,"butter":12.71,"cheddar cheese":14.3,"greek yogurt":7.74,"bread":5.47,"pita":7.02,"tortilla":7.02,"cooked spaghetti":3.09,"pasta":3.09,"white rice":1.43,"brown rice":2.35,"flour dry":2.06,"sugar":1.4,"olive oil":12.92,"peanut butter":5.95,"peanuts":9.82,"almonds":27.15,"ketchup":4.2,"mayonnaise":8.3,"tomato pasta sauce":4.83,"salsa":12.29,"hummus":16.7,"tofu":8.14,"lentils":1.71,"chicken soup":4.9,"pea soup":4.9,"tomato soup":4.9,"corn":4.91,"peas":4.85,"green beans":5.88,"mixed vegetables":5.44,"black beans":6.78,"kidney beans":6.59,"pinto beans":6.82,"chickpeas":7.11,"white beans":6.52},"British Columbia":{"apple":5.01,"banana":1.83,"pear":5.56,"orange":4.42,"carrot":3.07,"carrots":3.07,"onion":3.74,"potato":1.49,"sweet potato":5.03,"tomato":4.75,"cabbage":2.33,"bell pepper":6.23,"cucumber":5.43,"lettuce":9.54,"celery":6.29,"broccoli":10.6,"avocado":13.53,"mushrooms":12.03,"chicken breast":17.69,"grilled chicken breast":17.69,"chicken thighs skinless":13.75,"lean ground beef":18.04,"beef steak":44.23,"pork chop":9.95,"ground pork":7.19,"bacon":14.28,"hot dog":12.88,"salmon":36.04,"tuna":10.06,"shrimp":24.77,"egg":9.52,"milk":3.1,"butter":12.64,"cheddar cheese":14.58,"greek yogurt":7.82,"bread":5.81,"pita":6.92,"tortilla":6.92,"cooked spaghetti":3.16,"pasta":3.16,"white rice":1.43,"brown rice":2.38,"flour dry":2.1,"sugar":1.41,"olive oil":13.21,"peanut butter":6.12,"peanuts":9.71,"almonds":26.9,"ketchup":4.13,"mayonnaise":8.34,"tomato pasta sauce":5.11,"salsa":12.14,"hummus":16.52,"tofu":8.49,"lentils":1.75,"chicken soup":4.87,"pea soup":4.87,"tomato soup":4.87,"corn":4.99,"peas":4.89,"green beans":5.87,"mixed vegetables":5.44,"black beans":6.74,"kidney beans":6.55,"pinto beans":6.78,"chickpeas":7.07,"white beans":6.48},"Whitehorse, Yukon":{"apple":4.79,"banana":1.88,"pear":5.57,"orange":4.53,"carrot":2.6,"carrots":2.6,"onion":3.35,"potato":0.89,"sweet potato":4.24,"tomato":4.71,"cabbage":2.33,"bell pepper":5.93,"cucumber":4.87,"lettuce":8.94,"celery":5.42,"broccoli":6.43,"avocado":9.82,"mushrooms":9.96,"chicken breast":14.48,"grilled chicken breast":14.48,"chicken thighs skinless":13.36,"lean ground beef":16.92,"beef steak":35.74,"pork chop":8.71,"ground pork":7.05,"bacon":15.18,"hot dog":16.67,"salmon":28.22,"tuna":12,"shrimp":24.63,"egg":9.05,"milk":3.01,"butter":14.1,"cheddar cheese":15.22,"greek yogurt":7.76,"bread":5.79,"pita":6.68,"tortilla":6.68,"cooked spaghetti":3.22,"pasta":3.22,"white rice":1.52,"brown rice":2.34,"flour dry":2.15,"sugar":1.47,"olive oil":14.77,"peanut butter":6.83,"peanuts":8.53,"almonds":29.35,"ketchup":4.43,"mayonnaise":8.29,"tomato pasta sauce":6.17,"salsa":12.17,"hummus":16.92,"tofu":7.91,"lentils":1.97,"chicken soup":5.63,"pea soup":5.63,"tomato soup":5.63,"corn":5.2,"peas":5.08,"green beans":6.28,"mixed vegetables":5.79,"black beans":6.94,"kidney beans":6.74,"pinto beans":6.98,"chickpeas":7.28,"white beans":6.67},"Yellowknife, Northwest Territories":{"apple":4.79,"banana":1.88,"pear":5.57,"orange":4.53,"carrot":2.6,"carrots":2.6,"onion":3.35,"potato":0.89,"sweet potato":4.24,"tomato":4.71,"cabbage":2.33,"bell pepper":5.93,"cucumber":4.87,"lettuce":8.94,"celery":5.42,"broccoli":6.43,"avocado":9.82,"mushrooms":9.96,"chicken breast":14.48,"grilled chicken breast":14.48,"chicken thighs skinless":13.36,"lean ground beef":16.92,"beef steak":35.74,"pork chop":8.71,"ground pork":7.05,"bacon":13.42,"hot dog":10.5,"salmon":28.22,"tuna":12.29,"shrimp":24.63,"egg":8.05,"milk":3.13,"butter":12.29,"cheddar cheese":13.96,"greek yogurt":7.76,"bread":6.44,"pita":7.02,"tortilla":7.02,"cooked spaghetti":3.27,"pasta":3.27,"white rice":1.55,"brown rice":2.34,"flour dry":2.14,"sugar":1.52,"olive oil":13.4,"peanut butter":6.6,"peanuts":8.78,"almonds":29.3,"ketchup":4.47,"mayonnaise":8.41,"tomato pasta sauce":6.49,"salsa":12.17,"hummus":16.92,"tofu":7.91,"lentils":1.83,"chicken soup":5.37,"pea soup":5.37,"tomato soup":5.37,"corn":4.89,"peas":4.93,"green beans":5.95,"mixed vegetables":5.63,"black beans":7.87,"kidney beans":7.65,"pinto beans":7.91,"chickpeas":8.25,"white beans":7.56}}};

// ---- 5.17: simpler Planner (Meals, Workouts, Groceries), store finder with flyers, your own prices, Ask your coach ----

// == Planner: three sections instead of three rows of buttons ==
// Meals = the day's plan (week bar + day chips). Recipes and Saved live under "Browse recipes".
// Weekly theme and Planning settings live under "Settings". Week and month lists are one tap away.
let mealsOpen517 = '';
function plannerSection517() {
  return plannerArea === 'Workouts' ? 'Workouts' : plannerTab === 'Groceries' ? 'Groceries' : 'Meals';
}
function openPlannerSection517(section) {
  if (section === 'Workouts') plannerArea = 'Workouts';
  else {
    plannerArea = 'Meals';
    if (section === 'Groceries') {groceryRange = 'Week'; plannerTab = 'Groceries'}
    else {plannerTab = 'Calendar'; plannerRange = 'Day'}
  }
  render();
  window.scrollTo(0, 0);
}
function back517(label, action) {
  return `<button class="alt back517" onclick="${action}">← ${label}</button>`;
}
function mini517(options, current, action) {
  return `<div class="mini517">${options.map(([key, label]) =>
    `<button class="${key === current ? 'on' : ''}" aria-pressed="${key === current}" onclick="${action(key)}">${label}</button>`).join('')}</div>`;
}

plannerView = function () {
  const current = plannerSection517();
  const tabs = `<div class="seg517" role="tablist" aria-label="Planner sections">${['Meals', 'Workouts', 'Groceries'].map(s =>
    `<button role="tab" class="${current === s ? 'on' : ''}" aria-selected="${current === s}" onclick="openPlannerSection517('${s}')">${s}</button>`).join('')}</div>`;
  return '<h2>Planner</h2>' + tabs + (current === 'Workouts' ? plannerWorkoutView().replace('<div class="planner-area">', '<div class="mini517">') : mealPlannerView());
};

// One planned meal, folded: tap to see View recipe, Change recipe, Log as eaten and Skip.
function dayMeals517(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  const dates = t.content.querySelector('section[aria-label="Plan dates"]');
  if (dates) dates.classList.add('dates517');
  t.content.querySelectorAll('.planner-meal').forEach(section => {
    const type = (section.querySelector('small')?.textContent || '').split(' · ')[0];
    const recipe = planned(day(), type);
    const tier = recipe ? costTier516(recipeCost516(recipe.r, type)) : '';
    const d = document.createElement('details');
    d.className = 'meal517';
    d.dataset.type = type;
    if (mealsOpen517 === type) d.open = true;
    d.setAttribute('ontoggle', `if(this.open)mealsOpen517=this.dataset.type;else if(mealsOpen517===this.dataset.type)mealsOpen517=''`);
    const summary = document.createElement('summary');
    summary.innerHTML = `<span><small></small><b></b></span><span class="tier517">${tier}</span>`;
    summary.querySelector('small').textContent = section.querySelector('small')?.textContent || type;
    summary.querySelector('b').textContent = section.querySelector('h3')?.textContent || '';
    d.append(summary);
    const actions = section.querySelector('.planner-meal-actions');
    if (actions) d.append(actions);
    section.replaceWith(d);
  });
  const wrap = document.createElement('div');
  wrap.className = 'meals517';
  [...t.content.querySelectorAll('details.meal517')].forEach(d => wrap.append(d));
  if (dates) dates.after(wrap);
  else t.content.append(wrap);
  return t.innerHTML;
}

function mealsView517() {
  const tools = `<div class="tools517">
    <button class="alt" onclick="browsePlannerMeal(activeMeal())">🔍 Browse recipes</button>
    <button class="alt" onclick="plannerTab='Settings517';render();scrollTo(0,0)">⚙︎ Settings</button></div>`;
  if (plannerRange === 'Week' || plannerRange === 'Month') {
    const range = plannerRange;
    return `<div class="line517">${back517('Day view', "plannerRange='Day';render()")}
      ${mini517([['Week', 'Week'], ['Month', 'Month']], range, k => `plannerRange='${k}';render()`)}</div>
      <section>${budgetSummary516(plannerPeriod(day(), range))}</section>${plannerSchedule(range)}${tools}`;
  }
  return dayMeals517(calendarPlanner()) +
    `<small class="hint517">Tap a meal to see the recipe, swap it, log it or skip it.</small>${tools}
    <button class="alt wide quiet517" onclick="plannerRange='Week';render();scrollTo(0,0)">📋 See the whole week</button>`;
}

const mealPlannerView517 = mealPlannerView;
mealPlannerView = function () {
  if (plannerTab === 'Calendar') return mealsView517();
  if (plannerTab === 'Settings517') {
    const prep = prepControls().replace('<details ', '<details open ');
    return `${back517('Meals', "plannerTab='Calendar';render()")}<h3 class="sub517">Planning settings</h3>${weeklyThemePanel()}${prep}`;
  }
  let html = mealPlannerView517().replace(/^<div class="planner-tabs">[\s\S]*?<\/div>/, '');
  if (plannerTab === 'Recipes' || plannerTab === 'Saved') {
    html = `<div class="line517">${back517('Meals', "plannerTab='Calendar';render()")}
      ${mini517([['Recipes', 'Recipes'], ['Saved', 'Saved']], plannerTab, k => `switchPlanner('${k}',plannerRecipeSlot)`)}</div>` + html;
  }
  if (plannerTab === 'Detail') html = html.replace('>← Plan<', '>← Meals<');
  return html;
};

// == Stores, flyers and prices ==
// Chains: a rough price level (1 = typical Canadian price) and the chain's own flyer page.
const chains517 = [
  [/no ?frills/i, 'No Frills', 0.92, 'https://www.nofrills.ca/print-flyer'],
  [/real canadian superstore|^superstore/i, 'Real Canadian Superstore', 0.96, 'https://www.realcanadiansuperstore.ca/print-flyer'],
  [/loblaw/i, 'Loblaws', 1.08, 'https://www.loblaws.ca/print-flyer'],
  [/zehrs/i, 'Zehrs', 1.05, 'https://www.zehrs.ca/print-flyer'],
  [/fortinos/i, 'Fortinos', 1.07, 'https://www.fortinos.ca/print-flyer'],
  [/valu-?mart/i, 'Valu-mart', 1.03, 'https://www.valumart.ca/print-flyer'],
  [/independent/i, 'Your Independent Grocer', 1.04, 'https://www.yourindependentgrocer.ca/print-flyer'],
  [/provigo/i, 'Provigo', 1.06, 'https://www.provigo.ca/print-flyer'],
  [/^maxi\b/i, 'Maxi', 0.92, 'https://www.maxi.ca/print-flyer'],
  [/freshco/i, 'FreshCo', 0.93, 'https://freshco.com/flyer/'],
  [/sobeys/i, 'Sobeys', 1.10, 'https://www.sobeys.com/flyer/'],
  [/safeway/i, 'Safeway', 1.08, 'https://www.safeway.ca/flyer/'],
  [/foodland/i, 'Foodland', 1.06, 'https://foodland.ca/flyer/'],
  [/\biga\b/i, 'IGA', 1.08, 'https://iga.net/en/flyer'],
  [/thrifty/i, 'Thrifty Foods', 1.09, 'https://www.thriftyfoods.com/flyer'],
  [/food ?basics/i, 'Food Basics', 0.93, 'https://www.foodbasics.ca/flyer'],
  [/super ?c\b/i, 'Super C', 0.93, 'https://www.superc.ca/en/flyer'],
  [/metro/i, 'Metro', 1.08, 'https://www.metro.ca/en/flyer'],
  [/walmart/i, 'Walmart', 0.94, 'https://www.walmart.ca/en/flyer'],
  [/giant tiger/i, 'Giant Tiger', 0.95, 'https://www.gianttiger.com/pages/flyer'],
  [/costco/i, 'Costco', 0.88, 'https://www.costco.ca/online-offers.html'],
  [/save-?on/i, 'Save-On-Foods', 1.06, 'https://www.saveonfoods.com/sm/pickup/rsid/907/flyer'],
  [/farm ?boy/i, 'Farm Boy', 1.15, 'https://www.farmboy.ca/weekly-flyer-specials/'],
  [/longo/i, 'Longo’s', 1.15, 'https://www.longos.com/flyer'],
  [/whole foods/i, 'Whole Foods', 1.25, 'https://www.wholefoodsmarket.com/sales-flyer'],
  [/co-?op/i, 'Co-op', 1.05, 'https://www.crs.coop/flyers'],
  [/t ?& ?t/i, 'T&T Supermarket', 1.0, 'https://www.tntsupermarket.com/eng/weekly-flyer.html'],
  [/adonis/i, 'Adonis', 0.98, 'https://www.groupeadonis.ca/en/flyer']
];
function chain517(name) {
  const c = chains517.find(([re]) => re.test(String(name || '')));
  return c ? {chain: c[1], level: c[2], flyer: c[3]} : {chain: '', level: 1, flyer: ''};
}
function flyerUrl517(store) {
  return chain517(store.brand || store.name).flyer ||
    'https://www.google.com/search?q=' + encodeURIComponent(store.name + ' flyer ' + (store.city || ''));
}
function stores517() {
  const s = S.stores517;
  return s && typeof s === 'object' && Array.isArray(s.list) ? s : (S.stores517 = {list: [], at: '', where: ''});
}
function storeById517(id) {return stores517().list.find(x => x.id === id) || null}
function myStore517() {return storeById517(S.store517)}
function favStores517() {return Array.isArray(S.storeFav517) ? S.storeFav517 : (S.storeFav517 = [])}

// How each list item is bought, so prices can be typed the way shelf tags show them.
function buyUnit517(name, grams) {
  const purchase = shoppingProduce.get(name) || shoppingPackages.get(name) || (name === 'egg' ? [50, 'large egg', 'large eggs'] : null);
  if (purchase) return {kind: 'each', size: purchase[0], count: Math.ceil(grams / purchase[0]), per: purchase[1].replace(/\s*\(.*\)/, '')};
  if (groceryBeans.has(name)) {
    const size = kitchenCupWeights.get(name) * 1.5;
    return {kind: 'each', size, count: Math.ceil(grams / size), per: 'can'};
  }
  if (shopGroup(name) === 'Meat & seafood') return {kind: 'lb', size: 453.59237, count: grams / 453.59237, per: 'lb'};
  return {kind: 'kg', size: 1000, count: grams / 1000, per: 'kg'};
}
function priceBook517() {return S.priceBook517 && typeof S.priceBook517 === 'object' ? S.priceBook517 : (S.priceBook517 = {})}
// Your saved price for an item at a store (per kg), unless it was a sale price that has ended.
function myPrice517(storeId, name) {
  const p = priceBook517()[storeId]?.[name];
  if (!p || !(p.kg > 0)) return null;
  if (p.sale && p.until && p.until < today()) return null;
  return p;
}
function typicalKg517(name, store) {return price516(name) * (store ? chain517(store.brand || store.name).level : 1)}
// What this list amount costs: whole cans and packages for counted items, the amount used for the rest.
function itemCost517(name, grams, store) {
  const u = buyUnit517(name, grams), mine = store && myPrice517(store.id, name);
  const kg = mine ? mine.kg : typicalKg517(name, store);
  const pack = Number(mine?.packGrams) || (u.kind === 'each' ? u.size : pack522(name));
  const count = pack ? Math.ceil(Math.max(0, grams - 1e-8) / pack) : 0;
  const amount = pack ? count * pack : grams;
  return {cost: amount / 1000 * kg, used: grams / 1000 * kg, mine: !!mine, sale: !!mine?.sale,
    unitPrice: kg * u.size / 1000, unit: u, pack, count};
}
function listState517(dates) {
  const key = (dates.length > 7 ? 'Month' : 'Week') + '|' + dates[0];
  return {bag: shoppingBag(dates), checks: S.shoppingChecksByRange?.[key] || {}, adjustments: S.shoppingAdjustments?.[key] || {}};
}
function basketPricing5328(dates, store) {
  const {bag, checks} = listState517(dates), pantry = pantrySet516();
  const line = (name, grams) => {
    if (grams <= 1e-8 || pantry.has(name)) return {cost: 0, used: 0, mine: false, left: 0, usedLeft: 0};
    const item = itemCost517(name, grams, store);
    const checked = checks[name] !== undefined && Math.abs(checks[name] - grams) < 1e-8;
    return {...item, left: checked ? 0 : item.cost, usedLeft: checked ? 0 : item.used};
  };
  const checkout = () => Object.entries(bag).reduce((sum, [name, grams]) => sum + line(name, grams).left, 0);
  return {bag, line, checkout};
}
function listTotal517(dates, store) {
  const {bag, line} = basketPricing5328(dates, store);
  let left = 0, all = 0, mine = 0, count = 0, used = 0;
  for (const [name, grams] of Object.entries(bag)) {
    const item = line(name, grams);
    if (item.cost > 0) count++;
    if (item.mine) mine++;
    all += item.cost;
    left += item.left;
    used += item.usedLeft;
  }
  return {left, all, mine, count, used};
}
function checkoutDelta5328(basket, previous, next) {
  let delta = 0;
  for (const name of new Set([...Object.keys(previous), ...Object.keys(next)])) {
    const before = basket.bag[name] || 0;
    const after = before - (previous[name] || 0) + (next[name] || 0);
    delta += basket.line(name, after).left - basket.line(name, before).left;
  }
  return delta;
}
function checkoutComparison5328(date, type) {
  if ((S.meals[date] || []).some(meal => meal.planSlot === date + '|' + type)) return null;
  const period = plannerRange === 'Month' ? 'Month' : 'Week';
  const dates = plannerPeriod(date, period), store = myStore517();
  const basket = basketPricing5328(dates, store), current = planned(date, type);
  const previous = current && shoppingSlotNeeded(date, type) ? shoppingRecipeParts(current.r, type) : {};
  const total = basket.checkout();
  return {period, total, budget: budgetFor516(dates),
    delta: choice => checkoutDelta5328(basket, previous, shoppingRecipeParts(choice.r, type))};
}
function checkoutChange5328(delta, period) {
  const rounded = Math.round(Math.abs(delta) * 100);
  const label = period === 'Month' ? 'monthly checkout' : 'weekly checkout';
  if (!rounded) return 'same ' + label;
  return delta > 0 ? money516(delta) + ' more at ' + label : 'save ' + money516(-delta) + ' at ' + label;
}

// Groceries: one store, one total, the list sorted by aisle.
const shoppingView517 = shoppingView;
shoppingView = function () {
  const dates = plannerPeriod(day(), groceryRange), store = myStore517();
  const {bag, checks, adjustments} = listState517(dates), pantry = pantrySet516();
  const t = listTotal517(dates, store), budget = budgetFor516(dates);
  const over = budget > 0 && t.left - budget >= 0.01;
  const chip = store
    ? `<button class="store517" onclick="storeSheet517()"><span><small>Shopping at</small><b>${esc(store.name)}${store.street ? ' · ' + esc(store.street) : ''}</b></span><span class="chip517">Change ▾</span></button>`
    : `<button class="store517" onclick="storeSheet517()"><span><small>Where do you shop?</small><b>Find stores near you</b></span><span class="chip517">Choose ▾</span></button>`;
  const total = `<div class="total517">
    <div class="line"><b>Estimated checkout ${money516(t.left)} ${groceryRange === 'Month' ? 'this month' : 'this week'}</b>${budget > 0 ? `<span class="muted">of ${money516(budget)}</span>` : ''}</div>
    <small>Recipe quantities still to buy: ${money516(t.used)} worth. Seasonings listed separately.</small>
    ${budget > 0 ? `<div class="bar517"><i class="${over ? 'over' : ''}" style="width:${Math.min(100, Math.round(t.left / budget * 100))}%"></i></div>` : ''}
    <small>${store ? (t.mine ? `${t.mine} price${t.mine === 1 ? '' : 's'} ${t.mine === 1 ? 'is' : 'are'} yours · the rest are typical prices for ${esc(chain517(store.brand || store.name).chain || 'this store')}` : 'Typical prices for this store. Tap an item to add the price you see') : 'Typical Canadian prices. Choose a store to compare'}${t.left < t.all - 0.05 ? ` · ${money516(t.all)} before ticked items` : ''}. Cans and packages are counted whole.</small>
    ${store ? `<a class="flyer517" href="${esc(flyerUrl517(store))}" target="_blank" rel="noopener">See this week’s ${esc(chain517(store.brand || store.name).chain || store.name)} flyer ↗</a>` : ''}
  </div>`;
  const groups = ['Produce', 'Meat & seafood', 'Dairy & eggs', 'Pantry & other'].map(group => {
    const rows = Object.entries(bag).filter(([name]) => shopGroup(name) === group).sort();
    if (!rows.length) return '';
    return `<div class="aisle517">${group}</div>` + rows.map(([name, grams]) => {
      const c = itemCost517(name, grams, store), have = checks[name] === grams;
      const showPack = c.pack && (c.unit.kind !== 'each' || c.pack !== c.unit.size);
      const qty = showPack ? `${c.count} × ${c.pack} g (need ${Math.ceil(grams)} g)` :
        adjustments[name]?.grams === grams ? esc(adjustments[name].quantity) : shopQty(name, grams);
      const price = pantry.has(name) ? '<span class="p517">pantry</span>'
        : `<span class="p517 ${c.mine ? 'you' : ''}">${c.mine ? '' : '~'}${money516(c.cost)}${c.sale ? ' 🏷' : ''}</span>`;
      return `<div class="item517 ${have ? 'have' : ''}"><label><input type="checkbox" data-name="${esc(name)}" aria-label="${esc(name)}: already have or picked up"
        ${have ? 'checked' : ''} onchange="shopCheck(this.dataset.name,${grams},this.checked)"></label>
        <button class="name517" data-name="${esc(name)}" onclick="priceSheet517(this.dataset.name)"><span>${esc(name)} · ${qty}</span>${price}</button></div>`;
    }).join('');
  }).join('');
  const base = shoppingView517();
  const adjust = (base.match(/<details class="daily-disclosure">[\s\S]*?<\/details>/) || [''])[0];
  return `<section class="groc517">${chip}${total}
    ${mini517([['Week', 'This week'], ['Month', 'This month']], groceryRange, k => `groceryRange='${k}';render()`)}
    ${plannerPeriodHeader(groceryRange)}
    <button class="alt wide" onclick="reviewNextWeek532()">Coming week’s groceries</button>
    <button class="alt wide" onclick="reviewGroceryMeals532()">Review or swap meals for these dates</button>
    ${groups || '<p>No groceries needed for this period.</p>'}
    <small class="hint517">Tick what you already have or have picked up. Tap an item to add the price you see.</small>
    <button class="alt wide" onclick="scan517('receipt')">📷 Scan a receipt or flyer</button>
    ${adjust}
    <details class="more517" ${over ? 'open' : ''}><summary>Budget, variety and coach notes</summary>${budgetSummary516(dates)}
      <small>Whole items and packages are rounded up for this plan. Sizes and yields vary. Meat weights follow the recipe, so allow for cooking loss when buying raw meat for cooked portions. Store totals use typical prices adjusted for each chain plus the prices you save. They are estimates until you add your own.</small></details>
  </section>`;
};

// == Bottom sheets ==
function sheet517(html) {
  let el = $('sheet517');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sheet517';
    el.onclick = e => {if (e.target === el) closeSheet517()};
    document.body.append(el);
  }
  el.innerHTML = `<div class="panel517" role="dialog" aria-modal="true"><div class="grab517"></div>
    <button class="x517" aria-label="Close" onclick="closeSheet517()">✕</button>${html}</div>`;
  el.hidden = false;
  document.body.classList.add('sheet-open517');
}
function closeSheet517() {
  const el = $('sheet517');
  if (el) {el.hidden = true; el.innerHTML = ''}
  document.body.classList.remove('sheet-open517');
}

// == Store finder ==
let storeStatus517 = '';
function storeSheet517() {
  const s = stores517(), fav = favStores517(), dates = plannerPeriod(day(), groceryRange);
  const list = [...s.list].sort((a, b) => (fav.includes(b.id) - fav.includes(a.id)) || ((a.dist ?? 1e9) - (b.dist ?? 1e9)));
  const rows = list.map(store => {
    const on = S.store517 === store.id, star = fav.includes(store.id);
    return `<div class="storerow517 ${on ? 'on' : ''}">
      <button class="pick517" data-id="${esc(store.id)}" onclick="pickStore517(this.dataset.id)" aria-pressed="${on}"><i class="radio517"></i>
        <span><b>${esc(store.name)}</b><small>${store.dist != null ? (store.dist < 10 ? store.dist.toFixed(1) : Math.round(store.dist)) + ' km' : 'Added by you'}${store.street ? ' · ' + esc(store.street) : ''}</small></span>
        <span class="t517"><b>~${money516(listTotal517(dates, store).left)}</b></span></button>
      <span class="acts517"><button class="star517 ${star ? 'on' : ''}" data-id="${esc(store.id)}" aria-label="${star ? 'Remove from' : 'Add to'} your stores" onclick="starStore517(this.dataset.id)">${star ? '★' : '☆'}</button>
      <a href="${esc(flyerUrl517(store))}" target="_blank" rel="noopener">Flyer ↗</a></span></div>`;
  }).join('');
  sheet517(`<h2>Where are you shopping?</h2><small>Totals are for ${groceryRange === 'Month' ? 'this month’s' : 'this week’s'} list${s.where ? ' · stores near ' + esc(s.where) : ''}.</small>
    <div class="row517"><button class="alt" onclick="findStores517()">📍 Near me</button>
      <form class="pc517" onsubmit="event.preventDefault();findStores517(this.pc.value)"><input name="pc" maxlength="40" placeholder="Postal code or town" autocomplete="postal-code"><button class="alt">Go</button></form></div>
    ${storeStatus517 ? `<p class="status517">${esc(storeStatus517)}</p>` : ''}
    <div class="stores517">${rows || '<p class="muted">No stores yet. Tap Near me or type your postal code.</p>'}</div>
    <details class="more517"><summary>Add a store by name</summary>
      <form onsubmit="event.preventDefault();addStore517(this.n.value)"><input name="n" maxlength="60" placeholder="e.g. No Frills Markham Rd"><button class="alt wide">Add store</button></form></details>
    <small>★ your stores · Flyer opens the store’s own flyer page. Totals use typical prices for each chain plus the prices you save, so treat them as a guide.</small>
    <small>To find stores, your location is rounded to about 1 km and sent to OpenStreetMap. Nothing else leaves your phone.</small>`);
}
function pickStore517(id) {
  if (!storeById517(id)) return;
  S.store517 = id;
  save();
  closeSheet517();
  render();
}
function starStore517(id) {
  const fav = favStores517(), at = fav.indexOf(id);
  if (at >= 0) fav.splice(at, 1); else fav.push(id);
  save();
  storeSheet517();
}
function addStore517(name) {
  name = String(name || '').trim().slice(0, 60);
  if (!name) return;
  const c = chain517(name), id = 'me:' + name.toLowerCase();
  const s = stores517();
  if (!storeById517(id)) s.list.push({id, name, brand: c.chain, street: '', dist: null});
  S.store517 = id;
  if (!favStores517().includes(id)) favStores517().push(id);
  save();
  closeSheet517();
  render();
}
function km517(a, b) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
async function findStores517(place) {
  const status = text => {storeStatus517 = text; storeSheet517()};
  try {
    let at, where;
    if (place !== undefined) {
      place = String(place).trim();
      if (!place) return status('Type a postal code or town first.');
      status('Looking up ' + place + '…');
      const pc = place.toUpperCase().replace(/\s+/g, '');
      const tries = /^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(pc)
        ? [{postalcode: pc.slice(0, 3) + ' ' + pc.slice(3), country: 'ca'}, {postalcode: pc.slice(0, 3), country: 'ca'}]
        : /^[A-Z]\d[A-Z]$/.test(pc) ? [{postalcode: pc, country: 'ca'}] : [{q: place, countrycodes: 'ca'}];
      for (const q of tries) {
        const u = 'https://nominatim.openstreetmap.org/search?' + new URLSearchParams({...q, format: 'json', limit: '1'});
        const res = await fetch(u, {headers: {Accept: 'application/json'}});
        if (!res.ok) throw new Error('lookup');
        const hit = (await res.json())[0];
        if (hit) {at = {lat: +hit.lat, lon: +hit.lon}; break}
      }
      if (!at) return status('Couldn’t find ' + place + '. Try the first three characters of your postal code, or your town.');
      where = place.toUpperCase();
    } else {
      if (!navigator.geolocation) return status('This phone can’t share its location here. Type your postal code instead.');
      status('Finding your location…');
      at = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(
        p => ok({lat: p.coords.latitude, lon: p.coords.longitude}), no, {enableHighAccuracy: false, timeout: 15000, maximumAge: 600000}));
      where = 'you';
    }
    at = {lat: Math.round(at.lat * 100) / 100, lon: Math.round(at.lon * 100) / 100};
    status('Finding grocery stores nearby…');
    const query = `[out:json][timeout:20];nwr["shop"~"^(supermarket|grocery|greengrocer|wholesale)$"]["name"](around:7000,${at.lat},${at.lon});out tags center 80;`;
    const res = await fetch('https://overpass-api.de/api/interpreter', {method: 'POST', body: 'data=' + encodeURIComponent(query),
      headers: {'Content-Type': 'application/x-www-form-urlencoded'}});
    if (!res.ok) throw new Error('stores');
    const found = parseStores517((await res.json()).elements || [], at);
    if (!found.length) return status('No grocery stores found within 7 km. Add your store by name below.');
    const s = stores517(), keep = s.list.filter(x => favStores517().includes(x.id) || x.id === S.store517 || x.id.startsWith('me:'));
    s.list = [...keep, ...found.filter(x => !keep.some(k => k.id === x.id))];
    s.where = where;
    s.at = today();
    save();
    storeStatus517 = '';
    storeSheet517();
  } catch (e) {
    status(e && e.code === 1 ? 'Location is turned off for MyFit. Type your postal code instead.'
      : 'Couldn’t reach the store finder. Check your connection, or add your store by name below.');
  }
}
function parseStores517(elements, at) {
  const out = [];
  for (const e of elements) {
    const tags = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    const name = String(tags.name || '').trim().slice(0, 60);
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const brand = chain517(tags.brand || name).chain;
    const street = String(tags['addr:street'] || '').slice(0, 40);
    const store = {id: 'osm:' + String(e.type || 'n')[0] + String(e.id).replace(/\D/g, '').slice(0, 15), name, brand, street,
      city: String(tags['addr:city'] || '').slice(0, 40), dist: Math.round(km517(at, {lat, lon}) * 10) / 10};
    if (out.some(x => x.name === store.name && Math.abs(x.dist - store.dist) < 0.3)) continue;
    out.push(store);
  }
  // Known chains first within each distance band, then closest first; at most 12.
  return out.sort((a, b) => (a.dist - b.dist) + ((!a.brand) - (!b.brand)) * 1.5).slice(0, 12).sort((a, b) => a.dist - b.dist);
}

// == Your own prices ==
function unitWords517(u) {return u.kind === 'each' ? 'per ' + u.per : u.kind === 'lb' ? 'per lb' : 'per kg'}
function priceSheet517(name, note = '') {
  const dates = plannerPeriod(day(), groceryRange), grams = listState517(dates).bag[name];
  if (!grams) return;
  const store = myStore517(), u = buyUnit517(name, grams), typical = typicalKg517(name, store) * u.size / 1000;
  const mine = store && myPrice517(store.id, name);
  const others = Object.entries(priceBook517()).filter(([id]) => id !== store?.id).map(([id, book]) => {
    const p = myPrice517(id, name), s = storeById517(id);
    return p && s ? `<div class="line"><span>${esc(s.name)}</span><b>${money516(p.kg * (p.packGrams || u.size) / 1000)} <small>${p.packGrams ? p.packGrams + ' g pack · ' : ''}${p.sale ? 'sale · ' : ''}${esc(p.at || '')}</small></b></div>` : '';
  }).join('');
  sheet517(`<h2>${esc(name)} · ${shopQty(name, grams)}</h2>
    <small>Typical price about ${money516(typical)} ${unitWords517(u)}${store ? ' at ' + esc(chain517(store.brand || store.name).chain || store.name) : ''}</small>
    ${store ? `<form class="price517" onsubmit="event.preventDefault();savePrice517(this)" data-name="${esc(name)}">
      <label>Price at ${esc(store.name)} <small>${unitWords517(u)}</small>
        <span class="money517"><span>$</span><input name="p" inputmode="decimal" placeholder="${typical.toFixed(2)}" value="${mine ? (mine.kg * (mine.packGrams || u.size) / 1000).toFixed(2) : ''}"></span></label>
      <label class="check517"><input type="checkbox" name="sale" ${mine?.sale ? 'checked' : ''}> Sale price</label>
      <label>Flyer end date (required for sale prices)<input type="date" name="saleEnd" min="${today()}" value="${esc(mine?.until || '')}"></label>
      <label>Package weight in grams (optional)<input type="number" name="packGrams" min="1" max="50000" value="${mine?.packGrams || ''}"></label>
      <small>With a package weight, enter the price for the whole pack. Otherwise use the unit shown above.</small>
      <div class="row517"><button class="wide">Save</button>${mine ? `<button type="button" class="alt" onclick="clearPrice517(this.form.dataset.name)">Clear my price</button>` : ''}</div>
    </form>
    <button class="alt wide" data-name="${esc(name)}" onclick="scan517('tag',this.dataset.name)">📷 Scan the price tag</button>`
    : `<p>Choose your store first so your prices are saved for the right place.</p><button class="wide" onclick="storeSheet517()">Choose a store</button>`}
    ${note}
    ${others ? `<details class="more517"><summary>Your prices at other stores</summary>${others}</details>` : ''}`);
}
function coachBubble517(text) {
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i);
  return `<div class="bubble517"><span class="face517">${avatarArt(i, j)}</span><p><b>${esc(coachName514(i, j).split(' ')[0])}:</b> ${esc(text)}</p></div>`;
}
function priceCheer517(diff) {
  const i = activeCoach(), cheap = diff < -0.04, dear = diff > 0.04, amount = money516(Math.abs(diff));
  const lines = cheap
    ? ['Good find. That’s ' + amount + ' under the usual price.', 'Noted. ' + amount + ' below typical. Smart shopping.', 'Nice! You’re saving ' + amount + ' on that one.']
    : dear ? ['That’s ' + amount + ' above typical. Check the flyer or another store if it’s a regular buy.', 'Noted. A bit pricey, ' + amount + ' over typical. Your call.']
      : ['Saved. That’s right around the usual price.'];
  return lines[i % lines.length];
}
function savePrice517(form) {
  const store = myStore517(), name = form.dataset.name;
  const dates = plannerPeriod(day(), groceryRange), grams = listState517(dates).bag[name];
  const value = parseFloat(String(form.p.value).replace(',', '.').replace(/[^\d.]/g, ''));
  if (!store || !grams) return;
  if (!(value > 0 && value < 1000)) {form.p.focus(); form.p.placeholder = 'Type a price, e.g. 2.99'; form.p.value = ''; return}
  const u = buyUnit517(name, grams), packGrams = +form.elements.packGrams.value, kg = value / (packGrams || u.size) * 1000;
  const sale = form.sale.checked, until = form.elements.saleEnd.value;
  if (sale && (!until || until < today())) {form.elements.saleEnd.focus(); alert('Enter the flyer end date.'); return}
  (priceBook517()[store.id] ??= {})[name] = {kg: Math.round(kg * 1000) / 1000, at: today(), sale, ...(sale ? {until} : {}), ...(packGrams ? {packGrams} : {})};
  save();
  render();
  priceSheet517(name, coachBubble517(priceCheer517(value - typicalKg517(name, store) * (packGrams || u.size) / 1000)));
}
function clearPrice517(name) {
  const store = myStore517();
  if (store && priceBook517()[store.id]) delete priceBook517()[store.id][name];
  save();
  render();
  priceSheet517(name);
}

// == Scan a price tag, receipt or flyer (reads the photo on your phone) ==
// The reader is downloaded once (about 6 MB) and only when you first scan.
let ocr517 = null;
function loadReader517() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  return ocr517 ??= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
    s.onload = () => window.Tesseract ? ok(window.Tesseract) : no(new Error('reader'));
    s.onerror = () => {ocr517 = null; no(new Error('reader'))};
    document.head.append(s);
  });
}
function shrink517(file) {
  return new Promise((ok, no) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c);
    };
    img.onerror = () => {URL.revokeObjectURL(url); no(new Error('image'))};
    img.src = url;
  });
}
function scan517(mode, name = '') {
  if (!myStore517()) {storeStatus517 = 'Choose your store first so scanned prices are saved for the right place.'; return storeSheet517()}
  if (!S.reader517 && !confirm('Reading photos needs a one-time download of about 6 MB. Use Wi-Fi if you can. Continue?')) return;
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.setAttribute('capture', 'environment');
  input.onchange = () => input.files[0] && readPhoto517(input.files[0], mode, name);
  input.click();
}
async function readPhoto517(file, mode, name) {
  sheet517(`<h2>Reading your photo…</h2><p class="muted">This can take up to a minute the first time.</p>`);
  try {
    const [reader, canvas] = await Promise.all([loadReader517(), shrink517(file)]);
    const result = await reader.recognize(canvas, 'eng');
    if (!S.reader517) {S.reader517 = true; save()}
    const text = String(result?.data?.text || '');
    if (mode === 'tag') return tagResult517(text, name);
    receiptResult517(text);
  } catch (e) {
    sheet517(`<h2>Couldn’t read that photo</h2><p>Check your connection for the first scan, then try again with the price filling most of the picture. You can always type the price instead.</p>
      ${name ? `<button class="wide" data-name="${esc(name)}" onclick="priceSheet517(this.dataset.name)">Type the price</button>` : ''}`);
  }
}
function pricesIn517(line) {
  return [...String(line).matchAll(/(?:\$\s?)?(\d{1,3})[.,](\d{2})(?!\d)/g)].map(m => +(m[1] + '.' + m[2])).filter(v => v > 0 && v < 500);
}
function tagResult517(text, name) {
  const found = [...new Set(pricesIn517(text))].slice(0, 6);
  if (!found.length) return priceSheet517(name, coachBubble517('I couldn’t spot a price in that photo. Type it in and I’ll save it.'));
  priceSheet517(name, `<p class="muted">Prices I found in your photo. Tap the right one:</p><div class="found517">${found.map(v =>
    `<button class="alt" onclick="const f=document.querySelector('#sheet517 form.price517');if(f){f.p.value='${v.toFixed(2)}';f.p.focus()}">$${v.toFixed(2)}</button>`).join('')}</div>`);
}
// Match receipt or flyer lines to items on this list.
function itemWords517(name) {
  const words = name.toLowerCase().replace(/\b(dry|cooked|medium|large|fresh)\b/g, '').split(/\s+/).filter(w => w.length > 2);
  return words.map(w => w.replace(/(es|s)$/, ''));
}
function receiptResult517(text) {
  const dates = plannerPeriod(day(), groceryRange), bag = listState517(dates).bag, store = myStore517();
  const lines = String(text).split(/\n/).map(x => x.trim()).filter(Boolean), hits = [], used = new Set();
  // Longest names first, so "sweet potato" claims its line before "potato" can.
  for (const name of Object.keys(bag).sort((a, b) => b.length - a.length)) {
    const words = itemWords517(name);
    if (!words.length) continue;
    const at = lines.findIndex((l, k) => !used.has(k) && pricesIn517(l).length &&
      words.every(w => new RegExp('\\b' + w.replace(/[^a-z]/g, '') + '(e?s)?\\b', 'i').test(l)));
    if (at < 0) continue;
    used.add(at);
    const line = lines[at], u = buyUnit517(name, bag[name]);
    const each = line.match(/@\s*\$?\s?(\d{1,3}[.,]\d{2})\s*(\/\s*(kg|lb))?/i);
    let value, per;
    if (each && each[3]) {
      const perKg = +each[1].replace(',', '.') * (each[3].toLowerCase() === 'lb' ? 2.20462 : 1);
      value = perKg * u.size / 1000; per = unitWords517(u);
    } else if (each) {value = +each[1].replace(',', '.'); per = unitWords517(u)}
    else if (u.kind === 'each' && shoppingProduce.has(name) && u.count > 1) {value = pricesIn517(line).at(-1); per = 'for ' + shopQty(name, bag[name])}
    else {value = pricesIn517(line).at(-1); per = unitWords517(u)}
    hits.push({name, value, line: line.slice(0, 50), per, forList: per.startsWith('for ')});
  }
  if (!hits.length) return sheet517(`<h2>No list items found</h2>${coachBubble517('I read the photo but couldn’t match anything on this list. Tap an item to type its price instead.')}`);
  sheet517(`<h2>Prices found at ${esc(store.name)}</h2><small>Check each price and what it covers, then save.</small>
    <form onsubmit="event.preventDefault();saveFound517(this)">${hits.map((h, k) => `<div class="foundrow517">
      <label class="check517"><input type="checkbox" name="use${k}" checked data-name="${esc(h.name)}"> <span><b>${esc(h.name)}</b><small>${esc(h.line)}</small></span></label>
      <span class="money517"><span>$</span><input name="p${k}" inputmode="decimal" value="${h.value.toFixed(2)}"></span><small>${esc(h.per)}</small>${h.forList ? `<input type="hidden" name="l${k}" value="1">` : ''}</div>`).join('')}
    <label class="check517"><input type="checkbox" name="sale"> These are sale prices</label>
    <label>Flyer end date (required for sale prices)<input type="date" name="saleEnd" min="${today()}"></label>
    <button class="wide">Save these prices</button></form>`);
}
function saveFound517(form) {
  const dates = plannerPeriod(day(), groceryRange), bag = listState517(dates).bag, store = myStore517();
  if (!store) return;
  const until = form.elements.saleEnd.value;
  if (form.sale.checked && (!until || until < today())) {form.elements.saleEnd.focus(); alert('Enter the flyer end date.'); return}
  let n = 0;
  form.querySelectorAll('input[type=checkbox][data-name]').forEach(box => {
    const k = box.name.slice(3), name = box.dataset.name, value = parseFloat(String(form['p' + k].value).replace(',', '.'));
    if (!box.checked || !bag[name] || !(value > 0 && value < 1000)) return;
    const u = buyUnit517(name, bag[name]), grams = form['l' + k] ? u.count * u.size : u.size;
    (priceBook517()[store.id] ??= {})[name] = {kg: Math.round(value / grams * 1000 * 1000) / 1000, at: today(), sale: form.sale.checked,
      ...(form.sale.checked ? {until} : {})};
    n++;
  });
  save();
  render();
  sheet517(`<h2>Saved ${n} price${n === 1 ? '' : 's'}</h2>${coachBubble517(n ? 'Got them. Your list total now uses your real prices.' : 'Nothing was saved.')}
    <button class="wide" onclick="closeSheet517()">Done</button>`);
}

// Keep saved stores and prices when backups are imported.
const validState517 = validState;
validState = function (x) {
  const obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  return validState517(x) && (!('stores517' in x) || (obj(x.stores517) && Array.isArray(x.stores517.list))) &&
    (!('priceBook517' in x) || (obj(x.priceBook517) && Object.values(x.priceBook517).every(obj))) &&
    (!('storeFav517' in x) || Array.isArray(x.storeFav517));
};

// == Ask your coach: one button on every main tab, with what matters today ==
function askItems517() {
  const items = [], t = targets(), a = sum(), now = new Date(), hour = now.getHours();
  const week = schedule(), todayKey = today(), session = week[(new Date(todayKey + 'T12:00:00').getDay() + 6) % 7];
  const trained = Object.entries(S.work).some(([k, v]) => k.startsWith(todayKey + '|') && +v.sets > 0);
  if (session !== 'rest' && !trained) items.push(['🏋️', `Start today’s workout: ${names[session]}`, "closeSheet517();openMainTab('Workout')"]);
  else if (session === 'rest') items.push(['🌿', 'It’s a recovery day. What should I do?', "askAnswer517('rest')"]);
  const yesterday = coachDate(-1), ySession = week[(new Date(yesterday + 'T12:00:00').getDay() + 6) % 7];
  if (!['rest', 'mobility'].includes(ySession) && !Object.entries(S.work).some(([k, v]) => k.startsWith(yesterday + '|') && +v.sets > 0))
    items.push(['📅', 'I missed yesterday’s workout', "closeSheet517();tab='Planner';plannerArea='Workouts';plannerDate=today();render();scrollTo(0,0)"]);
  const type = autoMeal(), plan = planned(todayKey, type);
  const logged = (S.meals[todayKey] || []).some(m => m.planSlot === todayKey + '|' + type);
  if (plan && !logged) items.push(['🍽️', `Log my ${type.toLowerCase()}: ${plan.r[1]}`, `closeSheet517();mealsOpen517='${type}';tab='Planner';plannerArea='Meals';plannerTab='Calendar';plannerRange='Day';plannerDate=today();render();scrollTo(0,0)`]);
  if (t[0] - a[0] > 150) items.push(['🥗', 'What should I eat next?', "askAnswer517('eat')"]);
  const dates = plannerPeriod(todayKey, 'Week'), budget = budgetFor516(dates), store = myStore517();
  const list = listTotal517(dates, store);
  if (list.count) items.push(['🛒', store ? `What do I need from ${store.name}?` : 'What do I need to buy this week?',
    "closeSheet517();tab='Planner';plannerArea='Meals';plannerTab='Groceries';groceryRange='Week';plannerDate=today();render();scrollTo(0,0)"]);
  if (budget > 0 && bagCost516(dates) > budget + 0.5) items.push(['💲', 'Help me stay on budget this week', "askAnswer517('budget')"]);
  const lastWeigh = [...S.measure].filter(m => m.v?.[0]).map(m => m.date).sort().at(-1);
  if (!lastWeigh || (Date.parse(todayKey) - Date.parse(lastWeigh)) / 86400000 >= 7) items.push(['⚖️', 'Log my weight', "closeSheet517();tab='Progress';render();scrollTo(0,0)"]);
  items.push(['💬', 'Something else', "closeSheet517();openMainTab('Coach')"]);
  return items;
}
function askSheet517(answer = '') {
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i), first = coachName514(i, j).split(' ')[0];
  sheet517(`<div class="askhead517"><span class="face517">${avatarArt(i, j)}</span><span><b>${esc(first)}</b><small>${esc(coachStyles[i]?.[0] || 'Your coach')}</small></span></div>
    ${answer || `<p class="say517">${esc(accountability())}</p>`}
    <div class="asks517">${askItems517().map(([icon, text, action]) =>
      `<button class="alt" onclick="${esc(action)}"><span>${icon}</span>${esc(text)}</button>`).join('')}</div>`);
}
function askAnswer517(kind) {
  const i = activeCoach();
  if (kind === 'rest') return askSheet517(coachBubble517(coachStyles[i]?.[5] || 'Rest, hydrate and take an easy walk if you feel like moving.'));
  if (kind === 'budget') {
    fitWeekToBudget516(plannerPeriod(today(), 'Week'));
    return askSheet517(coachBubble517('Done. I swapped some meals for cheaper ones this week and kept the variety. Check your grocery list.'));
  }
  const t = targets(), a = sum(), left = Math.max(0, t[0] - a[0]), protein = Math.max(0, t[1] - a[1]);
  const ideas = coachSuggestions(a, t).slice(0, 2).map(x =>
    `<button class="alt wide" onclick="closeSheet517();coachLog(${x.i})">Log ${esc(recipes[x.i][1])} · ${Math.round(x.v[0])} kcal</button>`).join('');
  askSheet517(coachBubble517(`You have about ${Math.round(left)} kcal and ${Math.round(protein)} g protein left today.${ideas ? ' Here’s what I’d eat:' : ''}`) + ideas);
}
const render517 = render;
render = function () {
  render517();
  let fab = $('ask517');
  const show = ['Home', 'Food', 'Workout', 'Coach', 'Planner', 'Profile', 'Progress', 'Goals'].includes(tab) && S.setup596?.completed !== false &&
    !document.querySelector('.orientation-shell');
  if (!show) {if (fab) fab.hidden = true; return}
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i), first = coachName514(i, j).split(' ')[0];
  if (!fab) {
    fab = document.createElement('button');
    fab.id = 'ask517';
    fab.onclick = () => askSheet517();
    document.body.append(fab);
  }
  fab.hidden = false;
  fab.setAttribute('aria-label', 'Ask ' + first);
  fab.innerHTML = `<span class="face517">${avatarArt(i, j)}</span><span>Ask ${esc(first)}</span>`;
};

document.head.insertAdjacentHTML('beforeend', `<style>
.seg517{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:#1b2721;border:1px solid #304238;border-radius:16px;padding:4px;margin:8px 0 12px}
.seg517 button{background:transparent;color:#c9d6cc;border:0;border-radius:12px;padding:10px 4px;font-weight:700;margin:0;min-height:0}
.seg517 button.on{background:#a5ef91;color:#142019}
.mini517{display:inline-flex;gap:2px;background:#1b2721;border:1px solid #304238;border-radius:12px;padding:3px}
.mini517 button{background:transparent;color:#c9d6cc;border:0;border-radius:9px;padding:6px 12px;margin:0;font-weight:700;min-height:0;font-size:13px}
.mini517 button.on{background:#304238;color:#fff}
.line517{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:4px 0 10px}
.back517{width:auto;margin:0;padding:8px 12px}
.sub517{margin:4px 0 8px}
.dates517 .week-strip{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
.dates517 .week-strip button{padding:6px 0;margin:0;border-radius:12px;min-height:0;font-weight:800}
.meals517{background:#1b2721;border:1px solid #304238;border-radius:18px;padding:2px 14px;margin:10px 0}
.meal517{border-bottom:1px solid #304238}.meal517:last-child{border:0}
.meal517 summary{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:11px 0;cursor:pointer;list-style:none}
.meal517 summary::-webkit-details-marker{display:none}
.meal517 summary small{display:block;color:#9fb0a5;font-size:12px}.meal517 summary b{display:block}
.tier517{color:#9fb0a5;font-weight:800;font-size:13px;flex:none}
.meal517 .planner-meal-actions{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:0 0 12px}
.meal517 .planner-meal-actions button{margin:0}
.tools517{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.tools517 button{margin:0}
.hint517{display:block;text-align:center;color:#9fb0a5;margin:6px 0}
.quiet517{background:transparent!important;border:1px dashed #304238!important}
.store517{display:flex;width:100%;justify-content:space-between;align-items:center;text-align:left;background:#1b2721;border:1px solid #a5ef91;border-radius:16px;padding:10px 14px;margin:4px 0 8px;color:inherit}
.store517 small{display:block;color:#9fb0a5;font-size:12px;font-weight:400}
.chip517{background:#304238;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700;flex:none}
.total517{background:#1b2721;border:1px solid #304238;border-radius:16px;padding:12px 14px;margin:0 0 10px}
.total517 .line{margin:0}.total517 small{display:block;color:#9fb0a5;margin-top:6px}
.bar517{height:8px;background:#101714;border-radius:9px;margin-top:8px;overflow:hidden}.bar517 i{display:block;height:100%;background:#a5ef91;border-radius:9px}.bar517 i.over{background:#f0a35e}
.flyer517{display:inline-block;margin-top:8px;color:#a5ef91;font-weight:700;font-size:14px}
.groc517 .mini517{margin:4px 0 2px}
main{padding-bottom:64px}
.mini517 button[aria-pressed="true"]{background:#304238;color:#fff}
section[aria-label="Workout schedule"] .mini517{margin:0 0 6px}
.dates517 .week-strip button[aria-pressed="true"],.dates517 .week-strip button[aria-pressed="true"] small{color:#142019}
.aisle517{color:#a5ef91;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin:14px 0 2px}
.item517{display:flex;align-items:center;gap:10px;border-bottom:1px solid #304238}
.item517 label{margin:0;padding:10px 0;display:flex}.item517 input{width:20px;height:20px;margin:0;accent-color:#a5ef91}
.name517{flex:1;display:flex;justify-content:space-between;gap:8px;text-align:left;background:transparent!important;border:0!important;color:inherit;padding:10px 0;margin:0;min-height:0;font-weight:400}
.p517{color:#9fb0a5;font-size:13px;flex:none}.p517.you{color:#a5ef91;font-weight:700}
.item517.have .name517 span:first-child{text-decoration:line-through;color:#7d8c82}
.more517{margin:10px 0}.more517 summary{cursor:pointer;color:#c9d6cc;font-weight:700}
#sheet517{position:fixed;inset:0;background:rgba(5,9,7,.66);z-index:60;display:flex;align-items:flex-end;justify-content:center}
#sheet517[hidden]{display:none}
.panel517{position:relative;width:100%;max-width:560px;max-height:86vh;overflow:auto;background:#17221c;border:1px solid #304238;border-bottom:0;border-radius:22px 22px 0 0;padding:10px 16px calc(18px + env(safe-area-inset-bottom))}
.panel517 h2{margin:6px 36px 4px 0;font-size:20px}.panel517 small{display:block;color:#9fb0a5}
.grab517{width:44px;height:5px;border-radius:9px;background:#3d5246;margin:0 auto 6px}
.x517{position:absolute;right:10px;top:10px;width:34px;height:34px;min-height:0;padding:0;margin:0;border-radius:50%;background:#243229;border:0;color:#c9d6cc}
.row517{display:flex;gap:8px;margin:10px 0}.row517>*{flex:1;margin:0}
.pc517{display:flex;gap:6px;margin:0}.pc517 input{margin:0;min-width:0}.pc517 button{margin:0;width:auto;flex:none}
.status517{color:#a5ef91;margin:6px 0}
.storerow517{display:flex;align-items:center;gap:6px;border-bottom:1px solid #304238}
.pick517{flex:1;display:flex;align-items:center;gap:10px;text-align:left;background:transparent!important;border:0!important;color:inherit;padding:10px 0;margin:0;min-height:0;font-weight:400}
.pick517 span:nth-child(2){flex:1}.pick517 small{font-size:12px}.t517{text-align:right}
.radio517{width:20px;height:20px;border-radius:50%;border:2px solid #526164;flex:none;box-sizing:border-box}.storerow517.on .radio517{border:6px solid #a5ef91}
.acts517{display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex:none}
.acts517 a{color:#a5ef91;font-size:12px;font-weight:700}
.star517{background:transparent!important;border:0!important;padding:0;margin:0;min-height:0;width:auto;font-size:18px;color:#7d8c82}.star517.on{color:#f3d36b}
.price517 label{margin:12px 0 6px}
.money517{display:flex;align-items:center;gap:6px;background:#1b2721;border:1px solid #304238;border-radius:12px;padding:0 12px;margin-top:6px}
.money517 span{font-weight:800;font-size:18px}.money517 input{border:0;background:transparent;font-size:20px;font-weight:800;margin:0;padding:10px 0;min-width:0}
.check517{display:flex;gap:8px;align-items:flex-start}.check517 input{width:20px;height:20px;flex:none;margin:2px 0 0;accent-color:#a5ef91}
.found517{display:flex;flex-wrap:wrap;gap:6px}.found517 button{width:auto;margin:0}
.foundrow517{display:grid;grid-template-columns:1fr 110px;gap:4px 8px;align-items:center;border-bottom:1px solid #304238;padding:8px 0}
.foundrow517 .money517{margin:0}.foundrow517>small{grid-column:2;text-align:right}
.bubble517{display:flex;gap:10px;align-items:flex-start;margin:12px 0}
.bubble517 p{margin:0;background:#1b2721;border:1px solid #304238;border-radius:4px 16px 16px 16px;padding:10px 12px;flex:1}
.face517{width:46px;height:46px;border-radius:50%;overflow:hidden;flex:none;border:2px solid #a5ef91;display:block}
.face517 img{width:100%!important;height:100%!important;object-fit:cover;border-radius:0!important}
#ask517{position:fixed;right:14px;bottom:calc(78px + env(safe-area-inset-bottom));z-index:50;display:flex;align-items:center;gap:8px;width:auto;margin:0;
  padding:4px 14px 4px 4px;min-height:0;border-radius:999px;background:#1b2721;border:1.5px solid #a5ef91;color:#fff;font-weight:800;box-shadow:0 6px 20px rgba(0,0,0,.45)}
#ask517 .face517{width:38px;height:38px;border:0}
#ask517[hidden],body.sheet-open517 #ask517{display:none}
.askhead517{display:flex;gap:10px;align-items:center;margin:4px 0 6px}.askhead517 .face517{width:52px;height:52px}
.askhead517 b{display:block;font-size:18px}
.say517{background:#1b2721;border:1px solid #304238;border-radius:16px;padding:10px 12px;margin:8px 0}
.asks517{display:grid;gap:6px;margin-top:8px}.asks517 button{display:flex;gap:10px;align-items:center;text-align:left;margin:0}
.asks517 button span{width:22px;text-align:center;flex:none}
</style>`);

// ---- 5.17.1: Maya's tour docks at the bottom; the coach is picked once ----

// Tour: a small card above the tab bar. The page stays visible and usable, and the tab
// Maya is talking about glows in the tab bar. Tap "Read along" to see her words.
let tourWords5171 = false;
renderSecretaryTour = function () {
  $('secretaryOverlay')?.remove();
  document.querySelector('main').inert = false;
  $('nav').inert = false;
  document.querySelectorAll('.tour-target5171').forEach(b => b.classList.remove('tour-target5171'));
  document.body.classList.toggle('touring5171', !!secretaryTour);
  if (!secretaryTour) return;
  const {index, paused, enrollment} = secretaryTour, [page, label, text] = secretaryTabs[index];
  const navKey = page === 'Profile' ? "tab='Profile'" : `openMainTab('${page}')`;
  [...document.querySelectorAll('#nav button')].find(b => (b.getAttribute('onclick') || '').includes(navKey))?.classList.add('tour-target5171');
  const last = index + 1 === secretaryTabs.length;
  document.body.insertAdjacentHTML('beforeend', `<aside id="secretaryOverlay" class="dock5171" role="region" aria-label="Maya’s tour">
    <div class="dockhead5171"><span class="host-avatar" aria-hidden="true"></span>
      <div class="docktitle5171"><small>${secretaryName} · ${index + 1} of ${secretaryTabs.length}${paused ? ' · paused' : ''}</small><b>${label}</b></div>
      <button class="dockx5171" aria-label="Stop the tour" onclick="stopSecretaryTour()">✕</button></div>
    <div class="dockbar5171"><i style="width:${Math.round((index + 1) / secretaryTabs.length * 100)}%"></i></div>
    <p class="dockwords5171 ${tourWords5171 ? 'open' : ''}" aria-live="polite">${text}</p>
    <div class="dockbtns5171"><button onclick="advanceSecretaryTour()">${last ? 'Finish tour' : 'Next ›'}</button>
      <button class="alt" onclick="pauseSecretaryTour()">${paused ? '▶ Resume' : '❚❚ Pause'}</button>
      <button class="alt" onclick="tourWords5171=!tourWords5171;renderSecretaryTour()">${tourWords5171 ? 'Hide words' : 'Read along'}</button></div>
    ${enrollment ? '<button class="docklink5171" onclick="requestSkipOrientation()">Skip orientation and set up later</button>' : ''}
  </aside>`);
};

// Meet your coach: every coach on one screen. Tap a face to choose; no separate style menu.
roster597 = function (d) {
  const style = Math.floor(+d.coach / 4), look = +d.coach % 4;
  const cards = coachStyles.flatMap(([styleName], i) => keptList515(i).map(j => {
    const c = character58(i, j), on = i === style && j === look;
    return `<button class="alt pick5171" aria-pressed="${on}" onclick="setupField596('coach',${i * 4 + j});render()">
      ${avatarArt(i, j)}<b>${esc(c[0])}</b><small>${esc(styleName)}</small><small class="tag5171">${esc(c[3])}</small></button>`;
  })).join('');
  return `<div class="grid roster5171">${cards}</div>
    <button class="alt wide" onclick="speak582(character58(${style},${look})[4],${style},${look},true)">🔊 Hear ${esc(character58(style, look)[0].split(' ')[0])}</button>`;
};

document.head.insertAdjacentHTML('beforeend', `<style>
#secretaryOverlay.dock5171{left:10px;right:10px;transform:none;width:auto;max-width:560px;margin:0 auto;bottom:calc(70px + env(safe-area-inset-bottom));
  padding:10px 12px;border:1.5px solid #a5ef91;border-radius:18px;background:#17231cf2;backdrop-filter:blur(6px);max-height:none;overflow:visible;z-index:55}
.dockhead5171{display:flex;align-items:center;gap:10px}
.dockhead5171 .host-avatar{width:38px;height:38px;flex:none}
.docktitle5171{flex:1;min-width:0}.docktitle5171 small{display:block;color:#9fb0a5;font-size:12px}.docktitle5171 b{display:block;font-size:16px}
.dockx5171{width:32px;height:32px;min-height:0;padding:0;margin:0;border-radius:50%;background:#243229;border:0;color:#c9d6cc;flex:none}
.dockbar5171{height:4px;background:#0f1612;border-radius:9px;margin:8px 0 6px;overflow:hidden}.dockbar5171 i{display:block;height:100%;background:#a5ef91}
.dockwords5171{display:none;margin:4px 0 6px!important;font-size:.92rem;max-height:30vh;overflow:auto;color:#dce6df}
.dockwords5171.open{display:block}
.dockbtns5171{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:6px}.dockbtns5171 button{margin:0;padding:9px 6px;min-height:0;font-size:14px}
.docklink5171{background:none!important;border:0!important;color:#9fb0a5;font-size:12px;padding:6px 0 0;margin:0;min-height:0;width:100%;text-decoration:underline}
body.touring5171 main{padding-bottom:190px}
body.touring5171 #ask517{display:none}
#nav .tour-target5171{color:#a5ef91;position:relative}
#nav .tour-target5171::before{content:'';position:absolute;inset:3px 6px;border:2px solid #a5ef91;border-radius:14px;animation:glow5171 1.6s ease-in-out infinite}
@keyframes glow5171{0%,100%{opacity:.35}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){#nav .tour-target5171::before{animation:none}}
.roster5171{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px}
.pick5171{display:flex;flex-direction:column;align-items:center;text-align:center;padding:8px!important;margin:0}
.pick5171 img{aspect-ratio:1/1;height:auto!important}
.pick5171 b{margin-top:6px}.pick5171 small{display:block;color:#9fb0a5;font-size:12px}.pick5171 .tag5171{color:#c9d6cc;font-style:italic}
</style>`);

// Planner stops open the day's meals or the workout list, scrolled to the Planner tabs.
secretaryTabs.forEach(stop => {
  if (stop[0] !== 'Planner') return;
  const area = /Workouts/.test(stop[1]) ? 'Workouts' : 'Meals';
  stop[3] = () => {plannerArea = area; if (area === 'Meals') {plannerTab = 'Calendar'; plannerRange = 'Day'}};
});
const showSecretaryTab5171 = showSecretaryTab;
showSecretaryTab = function () {
  showSecretaryTab5171();
  if (secretaryTour && tab === 'Planner') document.querySelector('.seg517')?.closest('h2, .seg517')?.scrollIntoView({block: 'start'});
};

// ---- 5.18: specific goals, daily check-in, weekly review, body trend, food quality, calories burned ----

// == Small helpers ==
const dayDiff518 = (a, b) => Math.round((Date.parse(a + 'T12:00:00') - Date.parse(b + 'T12:00:00')) / 86400000);
const addDays518 = (key, n) => {const d = new Date(key + 'T12:00:00'); d.setDate(d.getDate() + n); return dateKey(d)};
const shortDate518 = key => new Date(key + 'T12:00:00').toLocaleDateString('en-CA', {month: 'short', day: 'numeric'});
const num518 = v => {const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null};
const round1518 = n => Math.round(n * 10) / 10;
function mondayOf518(key) {const d = new Date(key + 'T12:00:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dateKey(d)}
function coachFirst518() {const i = activeCoach(), j = avatarChoice(coachPrefs(), i); return coachName514(i, j).split(' ')[0]}
function weighIns518() {
  return (S.measure || []).filter(m => m.date <= today() && num518(m.v?.[0]) > 0)
    .map(m => ({date: m.date, w: num518(m.v[0]), waist: num518(m.v[1]) > 0 ? num518(m.v[1]) : null}))
    .sort((a, b) => a.date.localeCompare(b.date));
}
function latestWeight518() {const w = weighIns518(); return w.length ? w.at(-1).w : +S.profile.weight}
// Least-squares slope in units per week.
function slope518(points) {
  if (points.length < 2) return null;
  const t0 = points[0].date, xs = points.map(p => dayDiff518(p.date, t0) / 7), ys = points.map(p => p.v);
  const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
  const den = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  return den ? xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / den : null;
}

// == Goals: direction, number, date, pace check ==
const goalDirs518 = [
  ['cut', '🔥', 'Lose fat', 'Hit a target weight', 'BODY', 'cut'],
  ['bulk', '💪', 'Build muscle', 'Gain lean size', 'BODY', 'bulk'],
  ['recomp', '🔄', 'Recomp', 'Lose fat, keep muscle', 'BODY', 'recomp'],
  ['strong', '🏋️', 'Get stronger', 'Lift a number you pick', 'PERFORMANCE', 'maintain'],
  ['run', '🏃', 'Run a distance', '5K, 10K and up', 'PERFORMANCE', 'maintain'],
  ['skill', '🧗', 'Master a move', 'Pull-ups, push-ups', 'PERFORMANCE', 'maintain'],
  ['mobility', '🧘', 'Move better', 'Mobility, no pain', 'HEALTH AND HABIT', 'mobility'],
  ['habit', '🌿', 'Stay consistent', 'Build the habit', 'HEALTH AND HABIT', 'maintain'],
  ['feel', '😴', 'Feel better', 'Energy, sleep', 'HEALTH AND HABIT', 'maintain']
];
const dirInfo518 = key => goalDirs518.find(d => d[0] === key) || goalDirs518[2];
const legacyGoal518 = key => dirInfo518(key)[5];
const dirFromLegacy518 = goal => ({cut: 'cut', bulk: 'bulk', recomp: 'recomp', mobility: 'mobility', maintain: 'habit'}[goal] || 'recomp');
// Aim presets: [label, target, unit]. Pace limits: pct of today's number per week, with a floor.
const aims518 = {
  strong: {ask: 'Your best lift now', unit: 'lb', pct: 0.025, min: 2.5, presets: [['Squat 225 lb', 225, 'lb'], ['Bench press 185 lb', 185, 'lb'], ['Deadlift 315 lb', 315, 'lb'], ['Your own lift', null, 'lb']]},
  run: {ask: 'Longest run now', unit: 'km', pct: 0.15, min: 0.4, presets: [['Run 5K', 5, 'km'], ['Run 10K', 10, 'km'], ['Half marathon', 21.1, 'km'], ['Your own distance', null, 'km']]},
  skill: {ask: 'You can do now', unit: 'reps', pct: 0.15, min: 0.8, presets: [['10 pull-ups', 10, 'reps'], ['30 push-ups', 30, 'reps'], ['Plank 2 min', 120, 'sec'], ['Your own aim', null, 'reps']]}
};
const isWeightDir518 = dir => dir === 'cut' || dir === 'bulk';
const isAimDir518 = dir => !!aims518[dir];
const defaultWeeks518 = dir => isWeightDir518(dir) ? 16 : isAimDir518(dir) ? 12 : 12;
const weeksChips518 = dir => isWeightDir518(dir) ? [8, 12, 16, 24] : [8, 12, 20];

let goalDraft518 = null, goalEditing518 = false, goalMsg518 = '';
function goalCtx518() {
  if (tab === 'Goals') return {obj: goalDraft518 ??= {}, setup: false};
  const d = setup596().draft;
  return {obj: d.goal518 ??= {}, setup: true};
}
function goalCommit518(obj) {
  const info = obj.dir ? dirInfo518(obj.dir) : null;
  if (tab === 'Goals') goalDraft518 = obj;
  else {setupField596('goal518', obj); if (info) setupField596('goal', info[5]);}
  render();
}
function goalPick518(dir) {goalCommit518({dir, weeks: defaultWeeks518(dir), focus: goalCtx518().obj.focus})}
function goalChange518() {const {obj} = goalCtx518(); goalCommit518({...obj, changing: true})}
function goalKeep518() {const {obj} = goalCtx518(); const o = {...obj}; delete o.changing; goalCommit518(o)}
function goalSet518(key, value) {
  const {obj} = goalCtx518(), o = {...obj};
  if (key === 'target' || key === 'now') {const n = num518(value); if (n === null) delete o[key]; else o[key] = n}
  else if (key === 'weeks') {const n = Math.round(num518(value)); if (n >= 2 && n <= 104) o.weeks = n}
  else o[key] = value;
  goalCommit518(o);
}
function goalPreset518(i) {
  const {obj} = goalCtx518(), p = aims518[obj.dir].presets[i], o = {...obj, label: p[0], unit: p[2]};
  if (p[1] === null) {delete o.target; o.label = ''} else o.target = p[1];
  goalCommit518(o);
}
function minHealthyWeight518(heightCm) {return Math.ceil(18.5 * (heightCm / 100) ** 2 * 2.20462)}

// How fast is the plan, and is that realistic? Returns {rate, lo, hi, pos, tone, text}.
function pace518(obj, nowWeight) {
  const weeks = obj.weeks || defaultWeeks518(obj.dir);
  let rate, lo, hi, unit, from, to;
  if (isWeightDir518(obj.dir)) {
    if (!(obj.target > 0)) return null;
    from = nowWeight; to = obj.target;
    rate = Math.abs(to - from) / weeks;
    [lo, hi] = obj.dir === 'cut' ? [0.5, 1.5] : [0.25, 1.0];
    unit = 'lb';
  } else if (isAimDir518(obj.dir)) {
    const spec = aims518[obj.dir];
    if (!(obj.target > 0) || !(obj.now >= 0)) return null;
    from = obj.now; to = obj.target;
    rate = Math.max(0, to - from) / weeks;
    const min = obj.unit === 'sec' ? 5 : spec.min;
    hi = Math.max(min, from * spec.pct); lo = hi * 0.25; unit = obj.unit || spec.unit;
  } else return null;
  const pos = rate <= 0 ? 0 : rate < lo ? rate / lo * 12 : rate <= hi ? 12 + (rate - lo) / (hi - lo) * 50
    : rate <= hi * 1.3 ? 62 + (rate - hi) / (0.3 * hi) * 18 : Math.min(100, 80 + (rate - hi * 1.3) / (0.3 * hi) * 20);
  const tone = rate > hi * 1.3 ? 'hard' : rate > hi ? 'fast' : rate < lo ? 'slow' : 'good';
  const fmt = v => round1518(v);
  const wk = fmt(rate);
  const total = fmt(Math.abs(to - from)), unitName = unit === 'lb' ? 'lb' : unit;
  let text;
  if (tone === 'good') text = `${total} ${unitName} in ${weeks} weeks is realistic. That's about ${wk} ${unitName} a week.`;
  else if (tone === 'slow') text = `That's only ${wk} ${unitName} a week. Safe, but you could aim for a little more or a sooner date.`;
  else {
    const safeWeeks = Math.ceil(Math.abs(to - from) / hi);
    text = `${wk} ${unitName} a week is too hard to keep. Try ${safeWeeks} weeks (${shortDate518(addDays518(today(), safeWeeks * 7))}) instead.`;
  }
  return {rate, lo, hi, pos, tone, text, wk, unit: unitName, weeks};
}
function paceBar518(p) {
  const tag = `${p.wk} ${p.unit} / week`;
  return `<div class="card pace518"><div class="line"><b>Pace</b><span class="tag518 ${p.tone === 'good' || p.tone === 'slow' ? '' : 'warn'}">${tag}</span></div>
    <div class="bar518"><u style="left:${p.pos.toFixed(0)}%"></u></div>
    <div class="legend518"><span>Too slow</span><span>Realistic</span><span>Too hard</span></div></div>
    <div class="say518 ${p.tone === 'good' ? 'ok' : p.tone === 'slow' ? '' : 'warn'}"><span class="face518">${avatarArt(activeCoach(), avatarChoice(coachPrefs(), activeCoach()))}</span><span>${esc(p.text)}</span></div>`;
}
function goalIssue518(obj, nowWeight, heightCm) {
  if (!obj?.dir) return '';
  if (isWeightDir518(obj.dir) && obj.target) {
    if (obj.dir === 'cut' && obj.target >= nowWeight) return 'Your goal weight needs to be below your weight now.';
    if (obj.dir === 'bulk' && obj.target <= nowWeight) return 'Your goal weight needs to be above your weight now.';
    if (obj.dir === 'cut' && obj.target < minHealthyWeight518(heightCm))
      return `For your height, I can't plan below ${minHealthyWeight518(heightCm)} lb. Pick a goal weight at or above that.`;
  }
  if (isAimDir518(obj.dir) && (obj.target || obj.now !== undefined)) {
    if (!(obj.target > 0)) return 'Type the number you are aiming for.';
    if (!(obj.now >= 0)) return 'Type where you are now (0 is fine).';
    if (obj.now >= obj.target) return 'Your aim needs to be higher than where you are now.';
  }
  return '';
}

function goalGrid518(obj) {
  return ['BODY', 'PERFORMANCE', 'HEALTH AND HABIT'].map(group =>
    `<div class="grp518">${group}</div><div class="gg518">${goalDirs518.filter(d => d[4] === group).map(([k, icon, name, sub]) =>
      `<button class="gc518 ${obj.dir === k ? 'on' : ''}" aria-pressed="${obj.dir === k}" onclick="goalPick518('${k}')"><i>${icon}</i><b>${name}</b><small>${sub}</small></button>`).join('')}</div>`).join('');
}
const goalFocus5322 = {
  core: 'Waist & core',
  arms: 'Arms',
  legs: 'Legs',
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  flexibility: 'Flexibility'
};
function goalFocusPicker5322(obj) {
  return `<details class="daily-disclosure"${Object.hasOwn(goalFocus5322, obj.focus) ? ' open' : ''}>
    <summary>Training focus${Object.hasOwn(goalFocus5322, obj.focus) ? ' · ' + goalFocus5322[obj.focus] : ' (optional)'}</summary>
    <label>What would you like to work on?
      <select onchange="goalSet518('focus',this.value)">
        <option value="">No extra focus</option>
        ${Object.entries(goalFocus5322).map(([id,label]) => `<option value="${id}"${id === obj.focus ? ' selected' : ''}>${label}</option>`).join('')}
      </select>
    </label>
    <small>Choose Fat loss or Body recomposition if your goal is to get leaner. Your focus adds targeted training for that area.</small>
  </details>`;
}
const baseGoalEditor5322 = goalEditor518;
goalEditor518 = function (obj, nowWeight, heightCm) {
  const html = baseGoalEditor5322(obj, nowWeight, heightCm);
  return obj.dir && !obj.changing ? html + goalFocusPicker5322(obj) : html;
};

function goalEditor518(obj, nowWeight, heightCm) {
  if (!obj.dir || obj.changing) {
    return `<h3 class="gtitle518">What do you want to achieve?</h3><small>Pick one. Next, make it specific.</small>${goalGrid518(obj)}${obj.dir ? `<button class="alt wide" onclick="goalKeep518()">Keep ${esc(dirInfo518(obj.dir)[2])}</button>` : ''}`;
  }
  const [, icon, name] = dirInfo518(obj.dir), weeks = obj.weeks || defaultWeeks518(obj.dir);
  const head = `<div class="line"><h3 class="gtitle518">${name} ${icon}</h3><button class="alt small518" onclick="goalChange518()">Change</button></div>`;
  const chips = list => `<div class="chips518">${list.map(w => `<button class="${weeks === w ? 'on' : ''}" onclick="goalSet518('weeks',${w})">${w} wks</button>`).join('')}
    <label class="wk518">or <input type="number" min="2" max="104" inputmode="numeric" value="${[8, 12, 16, 20, 24].includes(weeks) ? '' : weeks}" placeholder="weeks" onchange="goalSet518('weeks',this.value)"></label></div>`;
  if (isWeightDir518(obj.dir)) {
    const p = pace518(obj, nowWeight), issue = goalIssue518(obj, nowWeight, heightCm);
    return `${head}<small>Tell me the number and the date. I'll check it's realistic.</small>
      <div class="two518"><div class="field518"><small>Now</small><b>${round1518(nowWeight)}</b> <span>lb</span></div>
      <label class="field518 on"><small>Goal weight (lb)</small><input type="number" inputmode="decimal" step="0.5" value="${obj.target ?? ''}" placeholder="${obj.dir === 'cut' ? Math.round(nowWeight * 0.92) : Math.round(nowWeight * 1.05)}" onchange="goalSet518('target',this.value)"></label></div>
      <div class="mut518">By when?</div>${chips(weeksChips518(obj.dir))}
      ${issue ? `<div class="say518 warn">${esc(issue)}</div>` : p ? paceBar518(p) : '<div class="say518">Type a goal weight to see if the pace is realistic.</div>'}`;
  }
  if (isAimDir518(obj.dir)) {
    const spec = aims518[obj.dir], issue = goalIssue518(obj, nowWeight, heightCm), p = issue ? null : pace518(obj, nowWeight);
    const custom = obj.label !== undefined && !spec.presets.some(x => x[0] === obj.label && x[1] !== null);
    return `${head}<small>Choose your aim.</small>
      <div class="chips518">${spec.presets.map((x, i) => `<button class="${(x[1] === null ? custom : obj.label === x[0]) ? 'on' : ''}" onclick="goalPreset518(${i})">${x[0]}</button>`).join('')}</div>
      ${custom ? `<label class="field518 wide518"><small>Name your aim</small><input maxlength="40" value="${esc(obj.label || '')}" placeholder="e.g. Bench press 135 lb" onchange="goalSet518('label',this.value)"></label>` : ''}
      <div class="two518"><label class="field518"><small>${spec.ask} (${obj.unit || spec.unit})</small><input type="number" inputmode="decimal" min="0" value="${obj.now ?? ''}" placeholder="0" onchange="goalSet518('now',this.value)"></label>
      <label class="field518 ${custom ? '' : 'on'}"><small>Goal (${obj.unit || spec.unit})</small><input type="number" inputmode="decimal" min="0" value="${obj.target ?? ''}" onchange="goalSet518('target',this.value)"></label></div>
      <div class="mut518">By when?</div>${chips(weeksChips518(obj.dir))}
      ${issue ? `<div class="say518 warn">${esc(issue)}</div>` : p ? paceBar518(p) : '<div class="say518">Fill in both numbers to see if the pace is realistic.</div>'}`;
  }
  const say = {recomp: 'No number needed. I keep your calories near maintenance, push your lifting, and we watch waist and strength in Progress.',
    mobility: 'We keep sessions easy on the joints and track how you feel. Pick how long you will commit.',
    habit: 'Success is showing up. I count weeks where you hit your training days. Pick how long you will commit.',
    feel: 'We watch sleep and energy with a daily check-in. Pick how long you will commit.'}[obj.dir];
  return `${head}<div class="say518"><span class="face518">${avatarArt(activeCoach(), avatarChoice(coachPrefs(), activeCoach()))}</span><span>${say}</span></div>
    ${obj.dir === 'recomp' ? '' : `<div class="mut518">How long will you commit?</div>${chips([8, 12, 24])}`}`;
}
function goalFinal518(obj, startWeight) {
  if (!obj?.dir) return null;
  const g = {dir: obj.dir, weeks: obj.weeks || defaultWeeks518(obj.dir), startDate: today()};
  if (Object.hasOwn(goalFocus5322, obj.focus)) g.focus = obj.focus;
  if (isWeightDir518(obj.dir) && obj.target > 0) {g.target = obj.target; g.startWeight = startWeight}
  if (isAimDir518(obj.dir) && obj.target > 0) {
    g.target = obj.target; g.now = obj.now ?? 0; g.unit = obj.unit || aims518[obj.dir].unit;
    g.label = (obj.label || '').trim().slice(0, 40) || `${g.target} ${g.unit}`;
  }
  return g;
}
const goalPhrase518 = g => !g ? '' : isWeightDir518(g.dir) && g.target ? `${round1518(g.startWeight)} → ${round1518(g.target)} lb by ${shortDate518(addDays518(g.startDate, g.weeks * 7))}`
  : isAimDir518(g.dir) && g.target ? `${g.label} by ${shortDate518(addDays518(g.startDate, g.weeks * 7))}` : `${dirInfo518(g.dir)[2]}`;

// Existing profiles get a goal that matches their old choice; numbers can be added later.
function goal518() {
  if (S.goal518?.dir) return S.goal518;
  return {dir: dirFromLegacy518(S.profile.goal), weeks: 12, startDate: today(), implied: true};
}

// Setup step: replace the single goal menu with the picker
const setupHTML518 = setupHTML596;
setupHTML596 = function () {
  const html = setupHTML518(), step = setup596().step;
  if (step === 2) {
    const d = setup596().draft, obj = d.goal518 ?? {};
    const editor = `<div class="goal518">${goalEditor518(obj, +d.weight || +S.profile.weight, +d.height || +S.profile.height)}</div>`;
    return html.replace(/<label>What are we working toward\?<select[\s\S]*?<\/select><\/label>/, editor);
  }
  if (step === 6) {
    const d = setup596().draft, g = goalFinal518(d.goal518, +d.weight);
    return g ? html.replace(esc(goals[d.goal]), esc(goalPhrase518(g))) : html;
  }
  return html;
};
const validateOrientationStep518 = validateOrientationStep;
validateOrientationStep = function (step) {
  if (step === 2) {
    const d = setup596().draft, issue = goalIssue518(d.goal518, +d.weight, +d.height);
    if (issue) {alert(issue); return false;}
  }
  return validateOrientationStep518(step);
};
const setupFinish518 = setupFinish596;
setupFinish596 = function (showHandoff) {
  const d = setup596().draft, pending = d.goal518 ? JSON.parse(JSON.stringify(d.goal518)) : null, startWeight = +d.weight;
  const done = setup596().completed;
  setupFinish518(showHandoff);
  if (!done && setup596().completed) {
    S.goal518 = goalFinal518(pending, startWeight) || {dir: dirFromLegacy518(S.profile.goal), weeks: 12, startDate: today()};
    S.goalTrim518 = 0;
    save();
    render();
  }
};

// Calories: a fat-loss goal uses the pace you chose (about 500 kcal a day per lb a week), within safe limits.
const targets518 = targets;
targets = function () {
  const t = targets518(), g = S.goal518;
  if (!g || g.dir !== 'cut' || !(g.target > 0) || !(g.weeks > 0) || S.profile.goal !== 'cut' || t[0] <= 1500) return t;
  const lb = (g.startWeight - g.target) / g.weeks;
  if (!(lb > 0)) return t;
  const deficit = Math.round(Math.min(750, Math.max(250, lb * 500)) / 50) * 50 + Math.min(200, +S.goalTrim518 || 0);
  const k = Math.max(1500, Math.round((t[0] + 350 - deficit) / 50) * 50), f = Math.round(k * 0.27 / 9);
  return [k, t[1], Math.max(0, Math.round((k - t[1] * 4 - f * 9) / 4)), f];
};

// Progress against the goal
function goalStatus518() {
  const g = goal518();
  if (g.implied || !(g.target > 0)) return {g, kind: 'plain'};
  const elapsed = Math.max(0, dayDiff518(today(), g.startDate)), total = g.weeks * 7;
  const week = Math.min(g.weeks, Math.floor(elapsed / 7) + 1);
  if (isWeightDir518(g.dir)) {
    const cur = latestWeight518(), change = g.target - g.startWeight, done = cur - g.startWeight;
    const reached = g.dir === 'cut' ? cur <= g.target : cur >= g.target;
    const expected = change * Math.min(1, elapsed / total), slack = Math.max(1, Math.abs(change) * 0.15);
    const behind = g.dir === 'cut' ? cur > g.startWeight + expected + slack : cur < g.startWeight + expected - slack;
    const frac = Math.max(0, Math.min(1, done / change));
    const rate = elapsed >= 14 ? -done / (elapsed / 7) * (g.dir === 'cut' ? 1 : -1) : null;
    const tag = reached ? 'Goal reached' : elapsed < 14 && weighIns518().length < 2 ? 'Getting started' : behind ? 'A little behind' : 'On pace';
    return {g, kind: 'weight', cur, frac, week, tag, behind: behind && !reached, reached, done, rate, end: addDays518(g.startDate, total)};
  }
  const vals = (S.aim518?.[g.dir] || []).filter(x => x.date >= g.startDate), cur = vals.length ? vals.at(-1).value : g.now;
  const change = g.target - g.now, frac = Math.max(0, Math.min(1, (cur - g.now) / change));
  const expected = g.now + change * Math.min(1, elapsed / total), reached = cur >= g.target;
  const behind = cur < expected - Math.max(g.min || 0.5, change * 0.15);
  return {g, kind: 'aim', cur, frac, week, tag: reached ? 'Goal reached' : elapsed < 14 && !vals.length ? 'Getting started' : behind ? 'A little behind' : 'On pace', behind: behind && !reached, reached, end: addDays518(g.startDate, total)};
}
function trainedDays518(from, to) {
  let n = 0;
  for (let d = from; d <= to; d = addDays518(d, 1))
    if (Object.entries(S.work).some(([k, v]) => k.startsWith(d + '|') && +v.sets > 0)) n++;
  return n;
}

function aimSheet518() {
  const s = goalStatus518();
  if (s.kind !== 'aim') return;
  sheet517(`<h2>${esc(s.g.label)}</h2><small>Where are you today? Last time: ${s.cur} ${esc(s.g.unit)}.</small>
    <form class="price517" onsubmit="event.preventDefault();saveAim518(this)"><label>Today's number (${esc(s.g.unit)})
      <span class="money517"><input name="v" inputmode="decimal" value="${s.cur}"></span></label>
      <div class="row517"><button class="wide">Save</button></div></form>`);
}
function saveAim518(form) {
  const g = goal518(), v = num518(form.v.value);
  if (!isAimDir518(g.dir) || v === null || v < 0 || v > 100000) return;
  ((S.aim518 ??= {})[g.dir] ??= []).push({date: today(), value: v});
  save(); closeSheet517(); render();
}
function trimCalories518() {
  S.goalTrim518 = Math.min(200, (+S.goalTrim518 || 0) + 100);
  S.goalTrimAt518 = today();
  save(); render();
}

// == Daily check-in (sleep, energy, mood, aches, steps) ==
const checkin518 = () => (S.checkin518 ??= {});
function checkSet518(key, value) {
  const c = (checkin518()[today()] ??= {});
  c[key] = value;
  syncRecovery518(c);
  save(); render();
}
function syncRecovery518(c) {
  // Keep the older readiness record in step so training guidance sees the same answers.
  if (!(c.sleep >= 0) || !(c.energy >= 1)) return;
  (S.recovery ??= {})[today()] = {sleep: c.sleep, energy: c.energy, soreness: c.ache === 'Sore' ? 4 : c.ache === 'Pain' ? 4 : 1, pain: c.ache === 'Pain'};
}
function coachReply518(c) {
  const w = workout(), rest = w === 'rest', session = names[w] || 'training';
  if (c.ache === 'Pain') return 'Pain is a stop sign. Skip anything that hurts, and see a clinician if it lasts.';
  if (c.sleep !== undefined && c.sleep < 6) return `Short night. Keep today's effort comfortable${rest ? '' : ' and trim ' + session.toLowerCase() + ' if you need to'}. Early bedtime tonight.`;
  if (c.energy !== undefined && c.energy <= 2) return 'Low energy today. A lighter, smoother session still counts.';
  if (c.sleep >= 7 && c.energy >= 4) return rest ? 'Well rested and feeling good. Enjoy the recovery day.' : `${c.sleep} hours and good energy. ${session} is a go. Warm up well.`;
  return rest ? 'Noted. Recovery is part of the plan.' : 'Noted. Check in with how you feel as you warm up.';
}
let ci518 = null;
function checkSheet518() {
  const today0 = checkin518()[today()] || {};
  ci518 = {sleep: today0.sleep ?? 7.5, energy: today0.energy ?? 3, mood: today0.mood ?? 'Fine', ache: today0.ache ?? 'No', steps: S.steps518?.[today()] ?? ''};
  drawCheckSheet518();
}
function drawCheckSheet518() {
  const c = ci518, faces = [['😴', 'Drained'], ['😕', 'Low'], ['🙂', 'OK'], ['😄', 'Good'], ['💪', 'Great']];
  const chips = (key, list) => `<div class="chips518">${list.map(x => `<button type="button" class="${c[key] === x ? 'on' : ''}" onclick="ci518.${key}='${x}';drawCheckSheet518()">${x}</button>`).join('')}</div>`;
  sheet517(`<div class="line"><h2>Daily check-in</h2><span class="opt518">ALL OPTIONAL</span></div>
    <div class="mut518">Sleep last night</div>
    <div class="step518"><button class="alt" aria-label="Less sleep" onclick="ci518.sleep=Math.max(2,ci518.sleep-0.5);drawCheckSheet518()">−</button><b>${c.sleep} <small>hours</small></b>
      <button class="alt" aria-label="More sleep" onclick="ci518.sleep=Math.min(14,ci518.sleep+0.5);drawCheckSheet518()">+</button></div>
    <div class="mut518">Energy</div><div class="faces518">${faces.map(([f, n], i) => `<button type="button" class="${c.energy === i + 1 ? 'on' : ''}" onclick="ci518.energy=${i + 1};drawCheckSheet518()">${f}<small>${n}</small></button>`).join('')}</div>
    <div class="mut518">Mood</div>${chips('mood', ['Low', 'Stressed', 'Fine', 'Happy'])}
    <div class="mut518">Anything sore or hurting?</div>${chips('ache', ['No', 'Sore', 'Pain'])}
    <label class="mut518">Steps today (from your phone or tracker)<input type="number" inputmode="numeric" min="0" max="100000" placeholder="optional" value="${c.steps}" onchange="ci518.steps=this.value"></label>
    <small>Steps and workouts give an estimate of calories burned. Your food target already includes normal daily activity, so burned calories are not added back.</small>
    <button class="wide" style="margin-top:12px" onclick="saveCheck518()">Save</button>`);
}
function saveCheck518() {
  const c = ci518, steps = num518(c.steps);
  checkin518()[today()] = {sleep: c.sleep, energy: c.energy, mood: c.mood, ache: c.ache};
  if (steps !== null && steps >= 0 && steps <= 100000) (S.steps518 ??= {})[today()] = Math.round(steps);
  else if (S.steps518) delete S.steps518[today()];
  syncRecovery518(checkin518()[today()]);
  save(); closeSheet517(); render();
}

// == Calories burned (estimate) ==
function burn518(date) {
  const kg = (+S.profile.weight || 160) / 2.20462;
  const sets = Object.entries(S.work).filter(([k, v]) => k.startsWith(date + '|')).reduce((n, [, v]) => n + (+v.sets > 0 ? +v.sets : 0), 0);
  const workout = Math.round(Math.min(150, sets * 2.5) * 5 * 3.5 * kg / 200);
  const steps = S.steps518?.[date] || 0, walking = Math.round(steps * 0.04 * kg / 70);
  return {workout, walking, steps, total: workout + walking, sets};
}

// == Dashboard cards ==
function goalCard518() {
  const s = goalStatus518(), g = s.g, [, icon, name] = dirInfo518(g.dir);
  if (s.kind === 'plain') {
    const weeks = Math.max(1, Math.floor(dayDiff518(today(), g.startDate) / 7) + 1);
    return `<section class="gcard518"><div class="line"><b>Goal · ${esc(name)}</b><button class="alt small518" onclick="profileSection598('Goals')">Make it specific</button></div>
      <small>${g.implied ? 'Add a number and a date so I can check your pace.' : `Week ${Math.min(weeks, g.weeks)} of ${g.weeks} · trained ${trainedDays518(mondayOf518(today()), today())} of ${S.profile.days} days this week`}</small></section>`;
  }
  const bar = `<div class="prog518"><i style="width:${Math.round(s.frac * 100)}%"></i></div>`;
  if (s.kind === 'weight') {
    const left = Math.abs(g.target - s.cur);
    const line = s.reached ? 'You did it. Set a new goal when you are ready.' : `${s.done === 0 ? 'No change yet' : (s.done < 0 ? '−' : '+') + round1518(Math.abs(s.done)) + ' lb so far'}${s.rate ? ' · pace ' + round1518(Math.abs(s.rate)) + ' lb a week' : ''} · goal ${shortDate518(s.end)}`;
    const trim = s.behind && g.dir === 'cut' && (+S.goalTrim518 || 0) < 200 && S.goalTrimAt518 !== today() && weighIns518().length >= 3
      ? `<div class="say518"><span class="face518">${avatarArt(activeCoach(), avatarChoice(coachPrefs(), activeCoach()))}</span><span>A little slow. Want me to trim 100 calories a day? Small and safe.</span></div><button class="alt wide" onclick="trimCalories518()">Trim 100 kcal a day</button>` : '';
    return `<section class="gcard518 ${s.behind ? 'late' : ''}"><div class="line"><b>Goal · ${esc(name)}</b><span class="tag518 ${s.behind ? 'warn' : ''}">${s.tag}</span></div>
      <div class="gnow518">${round1518(s.cur)} <small>→ ${round1518(g.target)} lb · week ${s.week} of ${g.weeks}</small></div>${bar}<small>${esc(line)}</small>${trim}
      <button class="link518" onclick="profileSection598('Goals')">See plan and milestones</button></section>`;
  }
  return `<section class="gcard518 ${s.behind ? 'late' : ''}"><div class="line"><b>Aim · ${esc(g.label)}</b><span class="tag518 ${s.behind ? 'warn' : ''}">${s.tag}</span></div>
    <div class="gnow518">${s.cur} <small>of ${g.target} ${esc(g.unit)} · week ${s.week} of ${g.weeks}</small></div>${bar}
    <div class="row518"><button class="alt" onclick="aimSheet518()">Log today's number</button><button class="alt" onclick="profileSection598('Goals')">Plan</button></div></section>`;
}
function checkCard518() {
  const c = checkin518()[today()], b = burn518(today()), first = coachFirst518();
  const burn = `<small class="burn518">Active burn so far ≈ <b>${b.total} kcal</b>${b.total ? ` (${b.workout ? 'workout ' + b.workout : ''}${b.workout && b.walking ? ' + ' : ''}${b.walking ? 'steps ' + b.walking : ''})` : ''} · estimate · <button class="link518 inline518" onclick="checkSheet518()">${b.steps ? 'Edit steps' : 'Add steps'}</button></small>`;
  if (c && c.sleep !== undefined && c.energy !== undefined) {
    const f = ['😴', '😕', '🙂', '😄', '💪'][c.energy - 1];
    return `<section class="ccard518"><div class="line"><b>Today's check-in</b><button class="alt small518" onclick="checkSheet518()">Edit</button></div>
      <div class="sum518">Sleep ${c.sleep} h · Energy ${f}${c.mood ? ' · ' + esc(c.mood) : ''}${c.ache && c.ache !== 'No' ? ' · ' + esc(c.ache) : ''}</div>
      <div class="say518"><span class="face518">${avatarArt(activeCoach(), avatarChoice(coachPrefs(), activeCoach()))}</span><span><b>${esc(first)}:</b> ${esc(coachReply518(c))}</span></div>${burn}</section>`;
  }
  const sleep = [5, 6, 7, 8, 9];
  return `<section class="ccard518"><div class="line"><b>How are you today?</b><span class="opt518">10 SECONDS · OPTIONAL</span></div>
    <div class="mut518">Sleep last night</div><div class="chips518">${sleep.map(h => `<button class="${c?.sleep === h ? 'on' : ''}" onclick="checkSet518('sleep',${h})">${h === 9 ? '9+' : h} h</button>`).join('')}</div>
    <div class="mut518">Energy</div><div class="faces518">${['😴', '😕', '🙂', '😄', '💪'].map((f, i) => `<button class="${c?.energy === i + 1 ? 'on' : ''}" aria-label="Energy ${i + 1} of 5" onclick="checkSet518('energy',${i + 1})">${f}</button>`).join('')}</div>
    <button class="link518" onclick="checkSheet518()">More: mood, aches, steps</button>${burn}</section>`;
}

// == Weekly review (Coach tab) ==
function review518() {
  const end = today(), start = addDays518(end, -6), dates = Array.from({length: 7}, (_, i) => addDays518(start, i));
  const rows = [];
  const row = (tone, title, text) => rows.push({tone, title, text});
  // Body
  const wi = weighIns518().filter(x => x.date >= addDays518(end, -56)), g = goal518();
  if (wi.length >= 2 && dayDiff518(wi.at(-1).date, wi[0].date) >= 7) {
    const s = slope518(wi.map(x => ({date: x.date, v: x.w}))), abs = round1518(Math.abs(s));
    const word = Math.abs(s) < 0.15 ? 'steady' : s < 0 ? `trending down about ${abs} lb a week` : `trending up about ${abs} lb a week`;
    const wanted = g.dir === 'cut' ? s < -0.1 : g.dir === 'bulk' ? s > 0.05 : Math.abs(s) < 0.6;
    const waist = wi.filter(x => x.waist); const ws = waist.length >= 2 ? round1518(waist.at(-1).waist - waist[0].waist) : null;
    row(wanted ? 'g' : 'a', 'Body', `Weight is ${word}.${ws ? ` Waist ${ws < 0 ? '−' : '+'}${Math.abs(ws)} in over ${Math.max(1, Math.round(dayDiff518(waist.at(-1).date, waist[0].date) / 7))} weeks.` : ''}`);
  } else row('n', 'Body', 'Not enough weigh-ins yet. Weigh in once a week in Progress.');
  // Strength
  const best = {};
  for (const [k, v] of Object.entries(S.work)) {
    const [date, name] = k.split('|'), w = +v.weight;
    if (!(+v.sets > 0) || !(w > 0) || !name) continue;
    const slot = date >= start && date <= end ? 'recent' : date < start && date >= addDays518(start, -35) ? 'prior' : null;
    if (slot) ((best[name] ??= {})[slot] = Math.max(best[name][slot] || 0, w));
  }
  const comp = Object.entries(best).filter(([, b]) => b.recent && b.prior), up = comp.filter(([, b]) => b.recent > b.prior);
  if (comp.length) {
    const top = up.sort((a, b) => (b[1].recent - b[1].prior) - (a[1].recent - a[1].prior))[0];
    row(up.length ? 'g' : 'a', 'Strength', up.length ? `${up.length} of ${comp.length} lifts went up. ${top[0]} is the biggest gain.` : `Your ${comp.length} compared lifts held steady this week. Small steps still count.`);
  } else row('n', 'Strength', 'Not enough comparable sets yet. Log weight and reps to see progress.');
  // Food
  const t = targets();
  const days = dates.filter(d => (S.meals[d] || []).length), hit = days.filter(d => totals((S.meals[d] || []).flatMap(m => m.items))[1] >= t[1] * 0.9);
  if (days.length >= 3) row(hit.length >= 4 || hit.length >= days.length * 0.6 ? 'g' : 'a', 'Food', `Logged ${days.length} of 7 days. Protein goal hit on ${hit.length}.`);
  else row('n', 'Food', `Log meals to see this (${days.length} of 7 days so far).`);
  // Sleep and energy
  const cis = dates.map(d => [d, checkin518()[d]]).filter(([, c]) => c);
  const sl = cis.filter(([, c]) => c.sleep >= 0), en = cis.filter(([, c]) => c.energy >= 1);
  if (sl.length >= 3) {
    const avg = sl.reduce((a, [, c]) => a + c.sleep, 0) / sl.length, low = sl.filter(([, c]) => c.sleep < 6).length;
    row(avg >= 7 ? 'g' : 'a', 'Sleep', `Averaged ${round1518(avg)} h.${low ? ` ${low} night${low > 1 ? 's' : ''} under 6 h.` : ''}`);
  } else row('n', 'Sleep', 'Add a daily check-in on the Dashboard to see this.');
  if (en.length >= 3) {
    const avg = en.reduce((a, [, c]) => a + c.energy, 0) / en.length;
    const tr = en.filter(([d]) => trainedDays518(d, d)), rs = en.filter(([d]) => !trainedDays518(d, d));
    const avgOf = l => l.reduce((a, [, c]) => a + c.energy, 0) / l.length;
    row(avg >= 3.5 ? 'g' : 'a', 'Energy', `Averaged ${round1518(avg)} of 5.${tr.length && rs.length ? (avgOf(tr) > avgOf(rs) ? ' Best on training days.' : ' Better on rest days.') : ''}`);
  } else row('n', 'Energy', 'Not enough check-ins yet.');
  // Activity
  const st = dates.filter(d => S.steps518?.[d] > 0);
  if (st.length >= 3) {
    const avg = Math.round(st.reduce((a, d) => a + S.steps518[d], 0) / st.length / 100) * 100;
    row('g', 'Activity', `About ${avg.toLocaleString()} steps a day. Estimated burn ${Math.round(dates.reduce((a, d) => a + burn518(d).total, 0) / 7)} kcal a day.`);
  }
  const data = rows.filter(r => r.tone !== 'n'), amber = rows.filter(r => r.tone === 'a');
  const i = activeCoach(), intro = ['No excuses. Here is the truth.', 'Report.', 'Performance review.', 'Here is what the data says.', 'Here is how you are really doing.', 'You are doing great, and here is the honest picture.', 'Let us look at your week with kindness.'][i] || 'Here is how you are really doing.';
  const verdict = data.length < 2 ? 'I need a few more days of check-ins and logs to give you a real picture.'
    : amber.length ? `Mostly on track. ${amber[0].title} is the weak link this week.` : 'Steady. Everything I can measure is on track.';
  const suggest = {Sleep: 'Sleep 7 hours or more on 4 nights', Food: 'Hit your protein goal on 5 days', Body: 'Weigh in once this week', Strength: 'Log weight and reps on every set', Energy: 'Check in every day'}[amber[0]?.title]
    || (data.length < 2 ? 'Do a quick check-in every day' : 'Keep your training days and log your meals');
  const wk = mondayOf518(today()), focus = S.focus518?.week === wk ? S.focus518.text : '';
  return `<section class="rcard518"><div class="mut518">Weekly review · ${shortDate518(start)} – ${shortDate518(end)}</div>
    <div class="say518 big"><span class="face518">${avatarArt(i, avatarChoice(coachPrefs(), i))}</span><span><b>${esc(intro)}</b> ${esc(verdict)}</span></div>
    <div class="rows518">${rows.map(r => `<div class="rrow518"><i class="dot518 ${r.tone}"></i><div><b>${r.title}</b><span>${esc(r.text)}</span></div></div>`).join('')}</div>
    <div class="focus518"><div class="opt518 lime">${focus ? "THIS WEEK'S FOCUS" : "NEXT WEEK'S FOCUS"}</div><b>${esc(focus || suggest)}</b>
      <div class="row518">${focus ? '' : `<button data-t="${esc(suggest)}" onclick="setFocus518(this.dataset.t)">Set as my focus</button>`}<button class="alt" onclick="profileSection598('Progress')">See the numbers</button></div></div></section>`;
}
function setFocus518(text) {S.focus518 = {week: mondayOf518(today()), text: String(text).slice(0, 80)}; save(); render()}

// == Body trend (Progress) ==
function chart518(points, color, unit) {
  if (points.length < 2) return '<p class="mut518">Log a second weigh-in to see your trend line.</p>';
  const W = 330, H = 120, t0 = points[0].date, span = Math.max(7, dayDiff518(points.at(-1).date, t0));
  const vs = points.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = Math.max(0.3, (hi - lo) * 0.2);
  const X = d => 10 + dayDiff518(d, t0) / span * (W - 20), Y = v => H - 10 - (v - (lo - pad)) / (hi - lo + 2 * pad) * (H - 20);
  const s = slope518(points), mean = vs.reduce((a, b) => a + b) / vs.length, xm = points.reduce((a, p) => a + dayDiff518(p.date, t0) / 7, 0) / points.length;
  const at = x => mean + s * (x / 7 - xm);
  return `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Trend chart">${points.map(p => `<circle cx="${X(p.date).toFixed(0)}" cy="${Y(p.v).toFixed(0)}" r="3" fill="#a6b9ad" opacity=".75"/>`).join('')}
    <line x1="${X(t0).toFixed(0)}" y1="${Y(at(0)).toFixed(0)}" x2="${X(points.at(-1).date).toFixed(0)}" y2="${Y(at(span)).toFixed(0)}" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/></svg>
    <div class="legend518"><span>● weigh-ins</span><span style="color:${color}">━ trend</span><span>${shortDate518(t0)} – ${shortDate518(points.at(-1).date)}</span></div>`;
}
function bodyTrend518() {
  const wi = weighIns518().filter(x => x.date >= addDays518(today(), -56)), ww = wi.map(x => ({date: x.date, v: x.w}));
  const wa = wi.filter(x => x.waist).map(x => ({date: x.date, v: x.waist}));
  const tag = pts => {const s = slope518(pts); return s === null ? '' : `<span class="tag518">${Math.abs(s) < 0.05 ? 'steady' : (s < 0 ? '−' : '+') + round1518(Math.abs(s)) + ' / week'}</span>`};
  return `<section class="btrend518"><h3>Body trend</h3>
    <div class="card518"><div class="line"><b>Weight (lb)</b>${tag(ww)}</div>${chart518(ww, '#a5ef91')}</div>
    ${wa.length ? `<div class="card518"><div class="line"><b>Waist (in)</b>${tag(wa)}</div>${chart518(wa, '#7cc4f0')}</div>` : ''}
    <form class="logrow518" onsubmit="event.preventDefault();logBody518(this)"><input name="w" inputmode="decimal" placeholder="Weight (lb)" aria-label="Weight in pounds"><input name="a" inputmode="decimal" placeholder="Waist (in)" aria-label="Waist in inches"><button>Log</button></form>
    <small>Weighing in once a week is plenty. The trend line smooths out daily ups and downs.</small></section>`;
}
function logBody518(form) {
  const w = num518(form.w.value), a = num518(form.a.value);
  if (!(w > 0) && !(a > 0)) return;
  if (w !== null && w > 0 && (w < 80 || w > 600)) {form.w.value = ''; form.w.placeholder = 'Enter 80 to 600'; return}
  if (a !== null && a > 0 && (a < 15 || a > 80)) {form.a.value = ''; form.a.placeholder = 'Enter 15 to 80'; return}
  let entry = S.measure.find(m => m.date === today());
  if (!entry) S.measure.push(entry = {date: today(), v: ['', '', '', '', '']});
  if (w > 0) entry.v[0] = String(w);
  if (a > 0) entry.v[1] = String(a);
  save(); render();
}

// == Food quality line (Food tab) ==
function foodQuality518() {
  const meals = S.meals[day()] || [], items = meals.flatMap(m => m.items), t = targets(), a = sum();
  const plants = new Set([...shoppingProduce.keys()].filter(k => !['garlic', 'onion'].includes(k)));
  const isPlant = n => [...plants].some(k => new RegExp('\\b' + k.replace(/[^a-z ]/g, '') + 's?\\b', 'i').test(n));
  const veg = items.filter(x => isPlant(String(x.name))).length, foods = new Set(items.map(x => String(x.name).toLowerCase())).size;
  const pct = Math.min(100, Math.round(a[1] / Math.max(1, t[1]) * 100));
  return `<section class="fq518"><div class="line"><b>Protein ${Math.round(a[1])} / ${t[1]} g</b><span class="mut518">${foods} different food${foods === 1 ? '' : 's'} · ${veg} fruit &amp; veg</span></div>
    <div class="prog518"><i style="width:${pct}%"></i></div></section>`;
}

// == Goals tab ==
function milestones518(s) {
  const g = s.g, w = [Math.ceil(g.weeks / 4), Math.ceil(g.weeks / 2), g.weeks].filter((x, i, a) => a.indexOf(x) === i);
  const at = wk => {
    const v = isWeightDir518(g.dir) ? g.startWeight + (g.target - g.startWeight) * wk / g.weeks : g.now + (g.target - g.now) * wk / g.weeks;
    return isWeightDir518(g.dir) ? round1518(v) + ' lb' : round1518(v) + ' ' + g.unit;
  };
  const note = {0: 'Routine locked in', 1: 'Halfway. Check-in test'}, elapsed = Math.floor(dayDiff518(today(), g.startDate) / 7);
  return `<div class="tl518">${w.map((wk, i) => `<div class="${elapsed >= wk ? 'd' : ''}"><b>Week ${wk} · ${at(wk)}</b><span>${wk === g.weeks ? 'Goal reached' : note[i] || ''}</span></div>`).join('')}</div>`;
}
function goalsView518() {
  const s = goalStatus518(), g = s.g, [, icon, name] = dirInfo518(g.dir), t = targets();
  if (goalEditing518) {
    const obj = goalDraft518 ?? {}, nowW = latestWeight518(), issue = goalIssue518(obj, nowW, +S.profile.height);
    return `<section class="goal518"><h2>Your goal</h2>${goalEditor518(obj, nowW, +S.profile.height)}
      ${goalMsg518 ? `<div class="say518 warn">${esc(goalMsg518)}</div>` : ''}
      <div class="row518" style="margin-top:12px"><button ${obj.dir && !obj.changing ? '' : 'disabled'} onclick="saveGoal518()">Save goal</button><button class="alt" onclick="goalEditing518=false;goalDraft518=null;goalMsg518='';render()">Cancel</button></div></section>`;
  }
  const plan = `<div class="card518 kv518"><div><span>Calories</span><b>${t[0].toLocaleString()} / day</b></div><div><span>Protein</span><b>${t[1]} g / day</b></div><div><span>Training</span><b>${S.profile.days} days a week</b></div><div><span>Meals</span><b>Planned to fit, budget and variety</b></div></div>`;
  return `<section class="goal518"><h2>Your goal</h2>
    <div class="gbig518"><div class="mut518">${icon} ${esc(name.toUpperCase())}</div><div class="gnow518 big">${esc(g.implied || s.kind === 'plain' ? name : goalPhrase518(g))}</div>
      ${s.kind !== 'plain' ? `<div class="mut518">${g.weeks} weeks · ${s.tag}</div>` : '<div class="mut518">Add a number and a date so I can check your pace.</div>'}</div>
    ${Object.hasOwn(goalFocus5322, g.focus) ? `<p>Training focus · ${goalFocus5322[g.focus]}</p>` : ''}
    <h3>How ${esc(coachFirst518())} builds your plan</h3>${plan}
    ${s.kind !== 'plain' ? `<h3>Milestones</h3>${milestones518(s)}` : ''}
    <button class="wide" onclick="startGoalEdit518()">${s.kind === 'plain' ? 'Make my goal specific' : 'Change my goal'}</button>
    <button class="alt wide" onclick="tab='Profile';edit597=true;render()">Review or edit profile &amp; program</button></section>`;
}
function startGoalEdit518() {goalEditing518 = true; goalDraft518 = JSON.parse(JSON.stringify(goalEditable518())); goalMsg518 = ''; render()}
function goalEditable518() {
  const g = goal518(), o = {dir: g.dir, weeks: g.weeks};
  if (Object.hasOwn(goalFocus5322, g.focus)) o.focus = g.focus;
  if (g.target > 0) o.target = g.target;
  if (isAimDir518(g.dir) && g.target > 0) {o.now = g.now; o.unit = g.unit; o.label = g.label}
  return o;
}
function saveGoal518() {
  const obj = goalDraft518;
  const issue = goalIssue518(obj, latestWeight518(), +S.profile.height);
  if (issue) {goalMsg518 = issue; return render()}
  const previous = S.profile.goal, final = goalFinal518(obj, latestWeight518());
  S.goal518 = final; S.goalTrim518 = 0; S.profile.goal = legacyGoal518(final.dir);
  if (S.profile.goal !== previous) flagProgramReview('goal');
  goalEditing518 = false; goalDraft518 = null; goalMsg518 = '';
  save(); render(); window.scrollTo(0, 0);
}

// == Put it on screen ==
const render518 = render;
render = function () {
  render518();
  const app = $('app');
  if (!app || S.setup596?.completed === false) return;
  if (tab === 'Home') {
    const at = app.querySelector('.dash-rings');
    if (at) at.insertAdjacentHTML('afterend', `${goalCard518()}${checkCard518()}${new Date().getDay() === 0 ? `<section class="gcard518"><div class="line"><b>Your weekly review is ready</b><button class="alt small518" onclick="openMainTab('Coach')">Open</button></div></section>` : ''}`);
  }
  if (tab === 'Coach') app.insertAdjacentHTML('afterbegin', review518());
  if (tab === 'Food' && foodPage === 'Today') {
    const calories = [...app.querySelectorAll('section')].find(s => /kcal remaining/.test(s.innerText || ''));
    if (calories) calories.insertAdjacentHTML('afterend', foodQuality518()); else app.insertAdjacentHTML('beforeend', foodQuality518());
  }
  if (tab === 'Progress') {
    const intro = [...app.querySelectorAll('section')].find(s => /Understanding your progress/.test(s.innerText || ''));
    if (intro) intro.insertAdjacentHTML('afterend', bodyTrend518());
  }
  if (tab === 'Goals') {
    const sec = [...app.querySelectorAll('section')].find(s => s.querySelector('h2')?.textContent === 'Your goals');
    if (sec) sec.outerHTML = goalsView518(); else app.insertAdjacentHTML('beforeend', goalsView518());
  }
  if (tab === 'Profile' && !edit597) {
    const g = goal518(), line = [...app.querySelectorAll('p')].find(p => /^Goal: /.test(p.textContent));
    if (line) line.textContent = 'Goal: ' + (g.implied ? goals[S.profile.goal] : goalPhrase518(g));
  }
};

document.head.insertAdjacentHTML('beforeend', `<style>
.goal518 h3{margin:14px 0 6px}.gtitle518{margin:0!important}.goal518 .line{display:flex;justify-content:space-between;align-items:center;gap:8px}
.small518{width:auto!important;margin:0!important;padding:6px 12px!important;min-height:0!important;font-size:13px!important}
.grp518{color:#a5ef91;font-size:11px;font-weight:800;letter-spacing:.08em;margin:14px 0 8px}
.gg518{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.gc518{display:block;text-align:center;background:#1b2721!important;border:1.5px solid #304238!important;border-radius:16px;padding:10px 6px;margin:0;min-height:104px;color:inherit;font-weight:400}
.gc518 i{display:block;font-style:normal;font-size:22px;margin-bottom:4px}.gc518 b{display:block;font-size:13.5px}.gc518 small{display:block;color:#9fb0a5;font-size:11px;line-height:1.3;margin-top:2px}
.gc518.on{border-color:#a4f52b!important;background:#26361f!important;box-shadow:0 0 0 1px #a4f52b}
.two518{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}
.field518{display:block;background:#1b2721;border:1px solid #304238;border-radius:16px;padding:10px 12px;margin:0}.field518.on{border-color:#a5ef91}
.field518 small{display:block;color:#9fb0a5;font-size:12px}.field518 b{font-size:24px}.field518 span{color:#9fb0a5;font-size:13px;font-weight:600}
.field518 input{border:0;background:transparent;font-size:22px;font-weight:800;padding:2px 0;margin:0;min-width:0;width:100%}
.wide518{margin:10px 0}
.mut518{color:#a6b9ad;font-size:13px;margin:12px 0 6px;display:block}
.chips518{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.chips518 button{width:auto;margin:0;background:#304238;color:#eef5ef;border:0;border-radius:999px;padding:9px 14px;font-weight:700;font-size:14px;min-height:0}
.chips518 button.on{background:#a5ef91;color:#142019}
.wk518{display:flex;align-items:center;gap:6px;margin:0;font-size:13px;color:#a6b9ad}.wk518 input{width:78px;margin:0;padding:8px;font-size:14px}
.card518{background:#1b2721;border:1px solid #304238;border-radius:20px;padding:14px 16px;margin:10px 0}.card518 .line{margin:0}
.pace518 .line{display:flex;justify-content:space-between;align-items:baseline}
.tag518{display:inline-block;background:#2c3d27;color:#a4f52b;border-radius:999px;padding:3px 9px;font-size:12px;font-weight:700}.tag518.warn{background:#3b2e1d;color:#f3b562}
.bar518{position:relative;height:14px;border-radius:99px;background:linear-gradient(90deg,#f3b562 0 12%,#a5ef91 12% 62%,#f3b562 62% 80%,#e0776a 80%);margin:14px 0 6px}
.bar518 u{position:absolute;top:-6px;width:6px;height:26px;border-radius:4px;background:#fff;box-shadow:0 0 0 2px #101714;transform:translateX(-3px)}
.legend518{display:flex;justify-content:space-between;font-size:11px;color:#a6b9ad;margin-top:6px}
.say518{display:flex;gap:10px;align-items:center;background:#26352d;border:1px solid #42564a;border-radius:16px;padding:10px 12px;margin:10px 0;font-size:14px;line-height:1.4}
.say518.ok{background:#2c3d27;border-color:#a4f52b}.say518.warn{background:#3b2e1d;border-color:#f3b562}.say518.big{align-items:flex-start}
.face518{width:40px;height:40px;border-radius:50%;overflow:hidden;flex:none;border:2px solid #a5ef91;display:block}.face518 img{width:100%!important;height:100%!important;object-fit:cover;border-radius:0!important}
.kv518{padding:4px 16px}.kv518 div{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #304238}.kv518 div:last-child{border:0}.kv518 span{color:#a6b9ad}.kv518 b{text-align:right}
.gbig518{background:#1b2721;border:1px solid #a5ef91;border-radius:20px;padding:14px 16px;margin:8px 0}
.gnow518{font-size:26px;font-weight:800;margin:4px 0}.gnow518 small{font-size:13px;color:#a6b9ad;font-weight:600}.gnow518.big{font-size:24px}
.tl518{margin:8px 0 12px 8px;padding-left:18px;border-left:2px solid #304238}.tl518 div{position:relative;padding:6px 0 10px}
.tl518 div::before{content:'';position:absolute;left:-25px;top:10px;width:12px;height:12px;border-radius:50%;background:#304238;border:2px solid #304238}.tl518 .d::before{background:#a5ef91;border-color:#a5ef91}
.tl518 b{display:block}.tl518 span{color:#a6b9ad;font-size:13px}
.gcard518,.ccard518,.rcard518,.fq518,.btrend518{background:#1b2721;border:1px solid #304238;border-radius:20px;padding:14px 16px;margin:12px 0}
.gcard518{border-color:#a5ef91}.gcard518.late{border-color:#f3b562}.ccard518{border-color:#42564a}
.gcard518 .line,.ccard518 .line,.fq518 .line{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0}
.prog518{height:12px;background:#26352d;border-radius:99px;overflow:hidden;margin:10px 0 6px}.prog518 i{display:block;height:100%;background:#a5ef91}
.row518{display:flex;gap:8px;margin-top:10px}.row518 button{flex:1;margin:0}
.link518{background:none!important;border:0!important;color:#a5ef91;padding:6px 0 0;margin:0;min-height:0;font-weight:700;font-size:13px;text-align:left;width:auto}
.inline518{display:inline;padding:0}
.opt518{color:#a6b9ad;font-size:11px;font-weight:700;letter-spacing:.04em}.opt518.lime{color:#a4f52b}
.faces518{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:6px 0}
.faces518 button{background:#304238;border:0;border-radius:14px;padding:10px 0;font-size:22px;margin:0;min-height:0;color:inherit}
.faces518 button.on{background:#a5ef91;color:#142019}.faces518 small{display:block;font-size:10px;font-weight:700;color:#a6b9ad}.faces518 .on small{color:#142019}
.sum518{margin:8px 0;font-weight:700}.burn518{display:block;color:#a6b9ad;margin-top:8px}
.step518{display:flex;align-items:center;justify-content:center;gap:18px;margin:6px 0}.step518 button{width:44px;height:44px;border-radius:50%;padding:0;font-size:24px;margin:0}.step518 b{font-size:32px}.step518 small{font-size:14px;color:#a6b9ad}
.rows518{margin:8px 0}.rrow518{display:flex;gap:12px;padding:10px 0;border-bottom:1px solid #304238}.rrow518:last-child{border:0}.rrow518 b{display:block}.rrow518 span{color:#a6b9ad;font-size:13px;line-height:1.35}
.dot518{width:12px;height:12px;border-radius:50%;flex:none;margin-top:5px;background:#526164}.dot518.g{background:#a5ef91}.dot518.a{background:#f3b562}
.focus518{background:#2c3d27;border:1px solid #a4f52b;border-radius:18px;padding:12px;margin-top:8px}.focus518>b{display:block;margin:4px 0 6px;font-size:16px}
.logrow518{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;margin:10px 0 6px}.logrow518 input,.logrow518 button{margin:0}
.btrend518 h3{margin:0 0 4px}.btrend518 svg{display:block;width:100%}
</style>`);

// ---- 5.19: Maya's tour follows her words: a finger moves to what she names, and tabs and sections open ----
// Each cue is [seconds into her recording, what to point at, options]. Pointing never changes your data:
// only tabs and sections are opened. Timing follows the real recording length.

const byText519 = (selector, re) => () => [...document.querySelectorAll(selector)].find(e => e.offsetParent && re.test((e.innerText || e.textContent || '').trim()));
const q519 = selector => () => document.querySelector(selector);
const nav519 = key => () => [...document.querySelectorAll('#nav button')].find(b => (b.getAttribute('onclick') || '').includes(key));
const openDetails519 = re => () => {const d = [...document.querySelectorAll('#app details')].find(x => re.test(x.querySelector('summary')?.textContent || '')); if (d) d.open = true};
const closeDetails519 = () => document.querySelectorAll('#app details[open]').forEach(d => {d.open = false});
const section519 = re => () => [...document.querySelectorAll('#app section, #app details')].find(s => re.test(s.innerText || ''));

const tourDesign519 = [22.2, 22.5, 24.0, 23.0, 20.3, 21.1, 23.0, 19.7];
const tourCues519 = [
  // 1 Dashboard
  [[7.6, q519('.dash-rings')], [10.4, byText519('#app button', /Live Workout/)], [12.4, byText519('#app button', /^Log food|Log food$/)],
    [14.4, byText519('#app button', /^Add water/)], [17.0, q519('.coach591')]],
  // 2 Food
  [[3.2, byText519('#app button', /Snap meal/)], [9.4, byText519('#app button', /Barcode/)], [11.4, byText519('#app button', /Manual/)],
    [14.2, byText519('#app button', /Quick meal ideas/)], [18.4, section519(/Food log/)]],
  // 3 Workout
  [[1.0, byText519('#app button', /Live Workout/)], [5.0, byText519('#app button', /Edit equipment in My Gym/)],
    [9.6, byText519('#app button', /Live Workout/)], [16.6, byText519('#app button', /Workout log/)], [22.0, byText519('#app button', /Log past workout/)]],
  // 4 Planner: Meals
  [[0.6, q519('.seg517 button:nth-child(1)')], [3.0, q519('.dates517 .week-strip')], [4.6, byText519('#app button', /Settings/)],
    [5.0, q519('#plannerTheme'), {do: () => {plannerTab = 'Settings517'; render(); window.scrollTo(0, 0)}, delay: 450}],
    [6.4, q519('.seg517 button:nth-child(3)'), {do: () => openPlannerSection517('Groceries')}],
    [8.6, q519('.total517')], [10.0, byText519('.item517', /banana/i)], [12.0, q519('.item517 input')],
    [15.4, q519('.seg517 button:nth-child(1)'), {do: () => openPlannerSection517('Meals')}], [17.0, byText519('#app button', /Browse recipes/)]],
  // 5 Planner: Workouts
  [[0.5, q519('.seg517 button:nth-child(2)')], [6.4, q519('.mini517')], [8.4, q519('.planner-workout-day[aria-pressed="true"]')],
    [12.6, byText519('#app summary', /Training time settings/), {do: openDetails519(/Training time settings/), delay: 300}],
    [15.8, byText519('#app button', /Live Workout/)]],
  // 6 Coach
  [[2.2, byText519('#app summary', /Customize coach/), {do: openDetails519(/Customize coach/), delay: 300}],
    [8.8, section519(/Daily briefing/), {do: closeDetails519, delay: 300}],
    [13.4, section519(/Program active/)]],
  // 7 Profile
  [[0.6, byText519('#app button', /^Goals$/)], [2.0, byText519('#app h3', /Starting measurements/)], [3.4, byText519('#app button', /^My Gym$/)], [4.4, byText519('#app button', /^Progression$/)],
    [5.4, q519('#app'), {do: () => profileSection598('Progress'), skipPoint: true}],
    [6.6, byText519('#app summary', /Strength trends/), {do: openDetails519(/Strength trends/), delay: 300}],
    [10.2, byText519('#app h2', /My Gym/), {do: () => profileSection598('Gym'), delay: 450}],
    [13.9, byText519('#app button', /Switch profile/)],
    [19.0, byText519('#app button', /Export this profile/), {do: () => profileSection598('Data'), delay: 450}]],
  // 8 Help
  [[3.2, byText519('#app summary', /^Dashboard/)], [6.8, byText519('#app button', /Play voice tour/)],
    [11.0, nav519("'Planner'")], [13.4, nav519("'Workout'")], [15.6, nav519("'Home'")]]
];

let cuePlan519 = null, fingerRaf519 = null, fingerTarget519 = null, fingerAt519 = null, fingerUntil519 = 0, savedPlanner519 = null;
const reduced519 = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function fingerEl519() {
  let f = document.getElementById('finger519');
  if (!f) {
    f = document.createElement('div');
    f.id = 'finger519';
    f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<i class="dot519"></i><span class="hand519">👆</span>';
    document.body.append(f);
  }
  return f;
}
function pointOf519(el) {
  const r = el.getBoundingClientRect(), tall = r.height > 110;
  return {x: Math.min(innerWidth - 24, Math.max(24, tall ? r.left + r.width * 0.65 : r.left + r.width / 2)),
    y: Math.min(innerHeight - 20, Math.max(20, tall ? r.top + Math.min(r.height / 2, 56) : r.top + r.height / 2)), r};
}
function reveal519(el) {
  const r = el.getBoundingClientRect(), isNav = !!el.closest('#nav');
  if (isNav) return;
  // keep targets in the clear area between the top of the page and the docked card
  const top = 90, bottom = innerHeight - 300, mid = r.top + Math.min(r.height / 2, 60);
  if (r.top >= top && mid <= bottom) return;
  const delta = r.height > bottom - top ? r.top - 120 : mid - innerHeight * 0.38;
  window.scrollBy({top: delta, behavior: reduced519() ? 'auto' : 'smooth'});
}
function clearPoint519() {
  document.querySelectorAll('.tour-hl519').forEach(e => e.classList.remove('tour-hl519'));
  fingerTarget519 = null;
  const f = document.getElementById('finger519');
  if (f) f.classList.remove('on');
}
function fingerLoop519() {
  if (!cuePlan519) {fingerRaf519 = null; return}
  const f = fingerEl519();
  if (fingerTarget519 && fingerTarget519.isConnected && Date.now() < fingerUntil519) {
    const p = pointOf519(fingerTarget519);
    if (!fingerAt519) fingerAt519 = {x: innerWidth / 2, y: innerHeight * 0.6};
    const k = reduced519() ? 1 : 0.13;
    fingerAt519.x += (p.x - fingerAt519.x) * k;
    fingerAt519.y += (p.y - fingerAt519.y) * k;
    f.style.transform = `translate(${fingerAt519.x.toFixed(1)}px,${fingerAt519.y.toFixed(1)}px)`;
    f.classList.add('on');
    if (Math.hypot(p.x - fingerAt519.x, p.y - fingerAt519.y) < 5 && !f.classList.contains('tap519')) {
      f.classList.add('tap519');
      setTimeout(() => f.classList.remove('tap519'), 1300);
    }
  } else if (fingerTarget519) clearPoint519();
  fingerRaf519 = cuePlan519 ? requestAnimationFrame(fingerLoop519) : null;
}
function pointAt519(el) {
  clearPoint519();
  if (!el || !el.isConnected) return;
  el.classList.add('tour-hl519');
  reveal519(el);
  fingerTarget519 = el;
  fingerUntil519 = Date.now() + 3600;
  if (!fingerRaf519) fingerRaf519 = requestAnimationFrame(fingerLoop519);
}
function stopCues519() {
  if (cuePlan519) {cuePlan519.timers.forEach(clearTimeout); clearTimeout(cuePlan519.fallback)}
  cuePlan519 = null;
  clearPoint519();
  fingerAt519 = null;
  document.getElementById('finger519')?.remove();
}
function startCues519(plan, seconds) {
  if (cuePlan519 !== plan || plan.started) return;
  plan.started = true;
  clearTimeout(plan.fallback);
  const scale = seconds > 5 ? seconds / tourDesign519[plan.index] : 1;
  for (const [t, sel, opts = {}] of tourCues519[plan.index] || []) {
    plan.timers.push(setTimeout(() => {
      if (cuePlan519 !== plan || !secretaryTour || secretaryTour.index !== plan.index) return;
      try {opts.do?.()} catch (_) {}
      const find = () => {
        if (cuePlan519 !== plan || !secretaryTour) return;
        if (opts.skipPoint) {clearPoint519(); return}
        const el = typeof sel === 'function' ? sel() : null;
        if (el) pointAt519(el);
      };
      opts.do ? plan.timers.push(setTimeout(find, opts.delay ?? 380)) : find();
    }, t * scale * 1000));
  }
  if (!fingerRaf519) fingerRaf519 = requestAnimationFrame(fingerLoop519);
}

// Start the cues when her recording actually starts playing, so the finger matches her words.
player513.addEventListener('playing', () => {
  const plan = cuePlan519;
  if (plan && !plan.started && player513.duration > 15) startCues519(plan, player513.duration);
});

const showSecretaryTab519 = showSecretaryTab;
showSecretaryTab = function () {
  stopCues519();
  showSecretaryTab519();
  const tour = secretaryTour;
  if (!tour) return;
  const plan = cuePlan519 = {index: tour.index, timers: [], started: false};
  const design = tourDesign519[tour.index];
  if (tour.mode !== 'voice') {
    // Text tour: same pacing as the voice tour, so there is time to read and watch.
    clearTimeout(secretaryTimer);
    const token = secretaryTurn;
    secretaryTimer = setTimeout(() => {if (token === secretaryTurn && secretaryTour === tour) advanceSecretaryTour()}, (design + 3) * 1000);
    setTimeout(() => startCues519(plan, 0), 900);
  } else {
    // Voice tour: wait for the recording. If it never starts (device voice), use the designed timing.
    plan.fallback = setTimeout(() => startCues519(plan, 0), tour.index === 0 ? 20000 : 7000);
  }
};

const startSecretaryTour519 = startSecretaryTour;
startSecretaryTour = function (mode, enrollment) {
  savedPlanner519 = {plannerArea, plannerTab, plannerRange, plannerDate};
  startSecretaryTour519(mode, enrollment);
};
const stopSecretaryTour519 = stopSecretaryTour;
stopSecretaryTour = function (complete) {
  stopCues519();
  if (secretaryTour && savedPlanner519) ({plannerArea, plannerTab, plannerRange, plannerDate} = savedPlanner519);
  stopSecretaryTour519(complete);
};
const cancelSecretaryAudio519 = cancelSecretaryAudio;
cancelSecretaryAudio = function () {
  cancelSecretaryAudio519();
  if (cuePlan519) stopCues519();
};

document.head.insertAdjacentHTML('beforeend', `<style>
#finger519{position:fixed;left:0;top:0;z-index:80;pointer-events:none;opacity:0;transition:opacity .25s}
#finger519.on{opacity:1}
#finger519 .dot519{position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:rgba(165,239,145,.28);border:2px solid #a5ef91;box-shadow:0 0 0 3px rgba(16,23,20,.55)}
#finger519 .hand519{position:absolute;left:-17px;top:-6px;width:34px;text-align:center;font-size:36px;line-height:1;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}
#finger519.tap519 .dot519{animation:tap519 .65s ease-out 2}
#finger519.tap519 .hand519{animation:press519 .65s ease-in-out 2}
@keyframes tap519{0%{transform:scale(1);opacity:1}100%{transform:scale(2.3);opacity:0}}
@keyframes press519{0%,100%{transform:translateY(0)}45%{transform:translateY(5px) scale(.94)}}
.tour-hl519{outline:3px solid #a5ef91!important;outline-offset:3px;border-radius:14px;animation:hl519 1.2s ease-in-out infinite}
@keyframes hl519{0%,100%{outline-color:rgba(165,239,145,.45)}50%{outline-color:#a5ef91}}
@media (prefers-reduced-motion:reduce){.tour-hl519{animation:none}#finger519.tap519 .dot519,#finger519.tap519 .hand519{animation:none}}
</style>`);

// ---- 5.20: coaches speak to the person by first name (on screen; recordings stay the same) ----
function firstName520() {
  const n = String(S?.profile?.name || '').trim().split(/\s+/)[0] || '';
  return /^[^\s<>]{1,24}$/.test(n) ? n : '';
}
// Greeting-type lines carry the name; mid-set and rest cues don't, so it never gets repetitive.
const named520 = {'morning-greeting': 1, 'meal-check-in': 1, 'workout-check-in': 1, opener: 1, finish: 1};
function speaker520(i, j, kind) {
  const n = firstName520();
  return n && named520[kind] ? `${coachName514(i, j)} to ${n}` : coachName514(i, j);
}
coachSay514 = function (kind, {caption = true, voice = true} = {}) {
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i);
  if (!coachRecorded514(i, j)) return false;
  const line = pickLine514(i, j, kind);
  if (!line) return false;
  if (caption) voiceNotice59(`${speaker520(i, j, kind)}: ${line.text}`);
  if (voice && coachPrefs().voice) playClips514([clipUrl514(folder514(coachName514(i, j)), line.clip)]).catch(() => {});
  return true;
};
const checkinCard514_520 = checkinCard514;
checkinCard514 = function () {
  const html = checkinCard514_520(), c = openCheckin514, n = firstName520();
  if (!html || !c || !n) return html;
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i), who = esc(coachName514(i, j));
  return html.replace(`<b>${who}</b>`, `<b>${who}</b> <small class="to520">to ${esc(n)}</small>`);
};

// ---- 5.21: fat quality, family staples, Everyday-first recipes ----
const EVERY521 = new Set(['Everyday', 'Canadian-inspired']);
// Odd generated combos: kept, but not suggested by default.
const DEMOTE521 = new Set(['Banana and peanut butter rice bowl', 'Warm apple and peanut rice', 'Peach and peanut quinoa cup',
  'Pear and crunchy peanut cup', 'Sweet potato with peanut butter and banana', 'Breakfast potato and black bean hash',
  'Tomato and spinach breakfast tofu', 'Chickpea and tomato breakfast bowl', 'Chickpea and cucumber snack cup',
  'White bean mash with carrots']);
const isEveryday521 = r => EVERY521.has(r[0]) && !DEMOTE521.has(r[1]);

// -- New everyday ingredients (per 100 g: kcal, protein, carbs, fat), typical rounded values
[['burger bun', 270, 9, 49, 4.5, 60, 60, 'burger bun|hamburger bun|bun'],
 ['sliced ham', 145, 18, 1.5, 6, 100, 50, 'deli ham|sliced ham|ham'],
 ['sausage', 300, 13, 2, 27, 100, 70, 'sausage|breakfast sausage'],
 ['ketchup', 100, 1, 26, .1, 17, 17, 'ketchup'],
 ['mayonnaise', 680, 1, .6, 75, 14, 14, 'mayonnaise|mayo'],
 ['tomato soup', 55, 1.5, 10, 1, 250, 250, 'tomato soup'],
 ['mixed vegetables', 65, 3, 13, .5, 100, 100, 'mixed vegetables|frozen vegetables'],
 ['jam', 250, .4, 65, 0, 20, 20, 'jam|jelly'],
 ['hot dog', 290, 10, 4, 26, 50, 50, 'hot dog|wiener'],
 ['soda crackers', 410, 9, 72, 10, 100, 15, 'crackers|soda crackers'],
 ['egg noodles cooked', 138, 4.5, 25, 2, 160, 160, 'egg noodles|noodles'],
 ['pulled pork', 250, 24, 0, 17, 100, 100, 'pulled pork'],
 ['pie crust', 450, 5, 45, 28, 100, 60, 'pie crust|pastry'],
 ['granola', 470, 10, 64, 20, 100, 40, 'granola'],
 ['cheese slice', 320, 18, 5, 25, 100, 20, 'cheese slice|processed cheese'],
 ['sour cream', 200, 2.4, 4.6, 20, 100, 30, 'sour cream']].forEach(f => {if (!foods.some(x => x[0] === f[0])) foods.push(f)});
Object.assign(prices516, {'burger bun': 6, 'sliced ham': 16, 'sausage': 11, 'ketchup': 4, 'mayonnaise': 6, 'tomato soup': 4,
  'mixed vegetables': 5, 'jam': 7, 'hot dog': 9, 'soda crackers': 9, 'egg noodles cooked': 2, 'pulled pork': 14, 'pie crust': 8,
  'granola': 12, 'cheese slice': 14, 'sour cream': 7});
const shopGroup521 = shopGroup;
shopGroup = function (name) {
  if (/^(sliced ham|sausage|hot dog|pulled pork)$/.test(name)) return 'Meat & seafood';
  if (/^(cheese slice|sour cream)$/.test(name)) return 'Dairy & eggs';
  return shopGroup521(name);
};
// New ingredients that carry allergens or pork
allergens516.find(a => a[0] === 'eggs')[2] = /\beggs?\b|mayonnaise|pancake/i;
allergens516.find(a => a[0] === 'sesame')[2] = /sesame|tahini|burger bun/i;
allergens516.push(['milk', 'Milk', /\b(milk|cheese|cheddar|mozzarella|parmesan|feta|ricotta|paneer|butter|yogurt|yoghurt|cream|cottage|macaroni and cheese|pizza|lasagna|poutine|butter chicken|pancake)\b/i],
  ['wheat', 'Wheat', /\b(bread|pasta|spaghetti|macaroni|noodles?|tortilla|pita|bun|flour|bagel|breadcrumbs|bulgur|pancake|roti|bannock|pizza|lasagna|perogies|crust|soba|donair|shawarma|wheat|samosa|crackers|granola|muffins?|oat muffins)\b/i]);
allergenWords516.milk = /\bmilk|dairy|lactose|cheese/i;
allergenWords516.wheat = /\bwheat|gluten|celiac/i;
const recipeAllowed521 = recipeAllowed;
recipeAllowed = function (recipe) {
  if (!recipeAllowed521(recipe)) return false;
  if (prefs().includePork !== true && recipe[2].some(([n]) => /sausage|hot dog|pulled pork/.test(n))) return false;
  return true;
};

// -- Saturated and good fats (grams per 100 g; typical rounded values, estimates for prepared dishes)
const SAT521 = {'chicken thighs skin on': 4.1, 'chicken thighs skinless': 2.2, 'chicken breast': 1, 'grilled chicken breast': 1, 'salmon': 3,
  'egg': 3.1, 'fried egg': 4.3, 'fried eggs': 4.3, 'oats dry': 1.2, 'cooked oatmeal': .3, 'greek yogurt': 1.3, 'olive oil': 14, 'peanut butter': 10,
  'lean ground beef': 4.8, 'turkey': 1.7, 'bread': .7, 'protein powder': 1, 'almonds': 3.8, 'avocado': 2.1, 'milk': 1.3, 'chicken wings': 5,
  'chickpeas': .3, 'cottage cheese': 2.7, 'pork chop': 5, 'steak': 5.8, 'beef steak': 5, 'tortilla': 2.6, 'tofu': 1.3, 'cheddar cheese': 21,
  'butter': 51, 'bacon': 14, 'cream cheese': 19, 'mozzarella': 11, 'parmesan': 19, 'feta': 15, 'ricotta': 8, 'paneer': 13, 'coconut milk': 19,
  'coconut grated': 29, 'sesame oil': 14, 'peanuts': 7, 'walnuts': 6, 'cashews': 8, 'tahini': 7.5, 'olives': 2, 'ground pork': 6.5,
  'smoked salmon': .9, 'cooked fish': .6, 'grilled fish': .6, 'french fries': 2, 'cheeseburger': 5.5, 'beef patty': 6.5, 'macaroni and cheese': 4,
  'lasagna': 2.8, 'pancake': 2.5, 'butter chicken': 6, 'oxtail stew': 6, 'jerk chicken': 3, 'fried plantain': 1.5, 'fried tofu': 2, 'samosa': 3.5,
  'falafel': 2.5, 'hummus': 1.4, 'bagel': .4, 'beef stew': 2.8, 'montreal smoked meat': 3.8, 'donair': 4, 'bannock': 2.5, 'perogies': 1.5,
  'shawarma wrap': 2.5, 'ackee and saltfish': 3.5, 'ackee canned': 3.5, 'curry chicken': 3.3, 'chicken fried rice': 1.3, 'fried rice': 1.2, 'corn': .2,
  'quinoa': .2, 'cornmeal dry': .3, 'roti': 2.5, 'chana masala': .8, 'sautéed greens': .9, 'rice and peas': 2.4, 'chicken biryani': 1.5, 'jollof rice': .8,
  'roti with chicken': 2.2, 'chicken taco': 3, 'burrito': 2.8, 'spaghetti with meat sauce': 1.5, 'macaroni pie': 4.5, 'fried shrimp': 2, 'fried pork chop': 5,
  'unbreaded fried chicken thighs': 4.5, 'breaded fried chicken thighs': 4.5, 'breaded fried fish': 2.5, 'fried fish': 2.5, 'fried chicken breast': 3.5,
  'chicken soup': .6, 'pea soup': .3, 'butter tart': 10, 'ketchup chips': 3.5, 'nanaimo bar': 14, 'donut': 8, 'poutine': 4.3, 'smoked salmon bagel': 3,
  'burger bun': 1, 'sliced ham': 2, 'sausage': 9.3, 'ketchup': 0, 'mayonnaise': 11.5, 'tomato soup': .4, 'mixed vegetables': .1, 'jam': 0, 'hot dog': 9.5,
  'soda crackers': 2.1, 'egg noodles cooked': .5, 'pulled pork': 6, 'pie crust': 12, 'granola': 3.5, 'cheese slice': 15, 'sour cream': 12.5,
  'cumin': 1.5, 'turmeric': .5, 'garam masala': 1.5, 'thyme': 1, 'oregano': .6, 'curry powder': 2, 'cardamom': 1, 'chili powder': 2, 'cloves': 2,
  'berbere': 1.5, 'black pepper': .5, 'sumac': .8, 'chipotle': .4, 'whole wheat flour': .3, 'chickpea flour': 1, 'breadcrumbs': 1, 'soybean sprouts': 1, 'miso': 1};
function sat100_521(name, fat) {
  const k = String(name).toLowerCase();
  if (k in SAT521) return SAT521[k];
  if (/pizza/.test(k)) return fat * .4;
  if (/fried|breaded/.test(k)) return fat * .25;
  if (/butter|cream|cheese|bacon|lard|sausage|hot dog/.test(k)) return fat * .6;
  return fat * .33;
}
function satG521(x) {return (Number.isFinite(x.sf) ? x.sf : sat100_521(x.name, x.f)) * x.g / 100}
function fatSplit521(items) {
  let fat = 0, sat = 0;
  for (const x of items) {fat += x.f * x.g / 100; sat += satG521(x)}
  sat = Math.min(sat, fat);
  return {fat, sat, good: Math.max(0, fat - sat)};
}
function cutGoal521() {return S.profile?.goal === 'cut' || (typeof goal518 === 'function' && goal518()?.dir === 'cut')}
// Daily saturated-fat limit: under about 10% of calories (8% when cutting). General guidance, not medical advice.
function satLimit521() {return Math.max(8, Math.round(targets()[0] * (cutGoal521() ? 0.08 : 0.10) / 9))}
function satSay521() {
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i), first = coachName514(i, j).split(' ')[0];
  const lines = ['Saturated fat is over the line. Lean protein and veg for the rest of the day.',
    'Saturated fat limit exceeded. Stay on plan: lean protein, vegetables, no fried food tonight.',
    'Saturated fat is high today. Go lean at the next meal and you’re right back on track.',
    'Saturated fat is above your limit. Favour fish, beans or olive oil at the next meal.',
    'A bit high on saturated fat today. Easy fix: a lean dinner.',
    'Heads up, saturated fat is high today! A lean, veggie-packed next meal puts you right back on track!',
    'Saturated fat has risen today. Let the next meal be light and simple.'];
  return `${first}: ${lines[i] || lines[4]}`;
}
const foodQuality521 = foodQuality518;
foodQuality518 = function () {
  const html = foodQuality521(), items = (S.meals[day()] || []).flatMap(m => m.items);
  if (!items.length) return html;
  const {sat, good} = fatSplit521(items), lim = satLimit521(), over = sat > lim;
  const pct = Math.min(100, Math.round(sat / lim * 100));
  return html.replace(/<\/section>\s*$/, `<div class="line fat521"><b>Saturated fat ${Math.round(sat)} / ${lim} g</b><span class="mut518">good fats ${Math.round(good)} g</span></div>
    <div class="prog518 ${over ? 'over521' : ''}"><i style="width:${pct}%"></i></div>${over ? `<p class="coachfat521">${esc(satSay521())}</p>` : ''}</section>`);
};
const accountability521 = accountability;
accountability = function (date = today(), event = 'daily') {
  const msg = accountability521(date, event);
  if (date !== today() || event !== 'daily') return msg;
  const items = (S.meals[date] || []).flatMap(m => m.items);
  return items.length && fatSplit521(items).sat > satLimit521() ? msg + ' ' + satSay521().replace(/^[^:]+: /, '') : msg;
};
const review521 = review518;
review518 = function () {
  const html = review521(), end = today(), dates = Array.from({length: 7}, (_, i) => addDays518(end, i - 6));
  const days = dates.filter(d => (S.meals[d] || []).length), lim = satLimit521();
  const ok = days.filter(d => fatSplit521((S.meals[d] || []).flatMap(m => m.items)).sat <= lim).length;
  return days.length >= 3 ? String(html).replace(/(Logged \d+ of 7 days\. Protein goal hit on \d+\.)/, `$1 Saturated fat stayed under your limit on ${ok} of ${days.length} days.`) : html;
};

// -- Family staples (Everyday pool). Grams are one serving before MyFit scales them to your calories.
const TAGS521 = {};
function staple521(name, slots, items, method, time, batch, kid) {
  if (recipes.some(r => r[1] === name)) return;
  recipes.push(['Everyday', name, items, method, slots]);
  TAGS521[name] = {t: time, b: batch, k: kid};
}
const B = ['Breakfast'], L = ['Lunch'], D = ['Dinner'], LD = ['Lunch', 'Dinner'], S_ = ['Snack'];
staple521('Scrambled eggs, toast and fruit', B, [['egg', 150], ['bread', 60], ['butter', 5], ['banana', 118]], 'Scramble the eggs in butter. Serve with toast and a banana.', 10, 0, 1);
staple521('Breakfast sandwich', B, [['egg', 100], ['bacon', 20], ['burger bun', 60], ['cheese slice', 20]], 'Fry the egg and bacon. Layer with the cheese in the bun.', 10, 0, 1);
staple521('Oatmeal with banana and peanut butter', B, [['oats dry', 50], ['milk', 120], ['banana', 100], ['peanut butter', 16]], 'Simmer oats in milk until thick. Top with sliced banana and peanut butter.', 10, 0, 1);
staple521('Pancakes with eggs and syrup', B, [['pancake', 150], ['egg', 100], ['maple syrup', 20]], 'Cook or heat pancakes, fry the eggs and finish with maple syrup.', 20, 0, 1);
staple521('Yogurt, berries and toast', B, [['greek yogurt', 175], ['blueberries', 80], ['bread', 40], ['honey', 10]], 'Spoon yogurt over berries, drizzle honey and serve with toast.', 5, 0, 1);
staple521('Granola, yogurt and banana', B, [['greek yogurt', 175], ['granola', 40], ['banana', 100]], 'Layer yogurt, granola and sliced banana.', 5, 0, 1);
staple521('Egg and cheese wrap', B, [['tortilla', 60], ['egg', 100], ['cheese slice', 20], ['salsa', 30]], 'Scramble the egg. Fold in a warm tortilla with cheese and salsa.', 10, 0, 1);
staple521('Overnight oats with berries', B, [['oats dry', 45], ['milk', 150], ['blueberries', 80], ['greek yogurt', 60], ['honey', 8]], 'Mix everything in a jar the night before and chill.', 5, 3, 1);
staple521('Bacon, eggs and toast', B, [['bacon', 25], ['egg', 100], ['bread', 60]], 'Fry the bacon and eggs. Serve with toast.', 15, 0, 1);
staple521('Sausage and egg breakfast plate', B, [['sausage', 70], ['egg', 100], ['bread', 40], ['tomato', 60]], 'Pan-fry the sausage, cook the eggs and serve with toast and tomato.', 15, 0, 1);
staple521('Cottage cheese and fruit toast', B, [['cottage cheese', 150], ['bread', 50], ['apple', 120]], 'Toast the bread. Top with cottage cheese and sliced apple.', 5, 0, 1);
staple521('Breakfast potato hash with egg', B, [['potato', 150], ['egg', 100], ['onion', 30], ['olive oil', 8]], 'Pan-fry diced potato and onion until crisp. Top with a fried egg.', 20, 0, 1);
staple521('Grilled cheese and tomato soup', L, [['bread', 80], ['cheddar cheese', 40], ['butter', 8], ['tomato soup', 250]], 'Butter the bread, grill with the cheese until golden. Heat the soup.', 15, 0, 1);
staple521('Turkey and cheese sandwich with carrots', L, [['bread', 80], ['turkey', 80], ['cheese slice', 20], ['lettuce', 20], ['tomato', 40], ['mayonnaise', 8], ['carrots', 80]], 'Build the sandwich. Serve with carrot sticks.', 5, 0, 1);
staple521('Ham and cheese wrap', L, [['tortilla', 70], ['sliced ham', 60], ['cheese slice', 20], ['lettuce', 20], ['tomato', 40]], 'Layer everything in a tortilla and roll.', 5, 0, 1);
staple521('Tuna melt on toast', L, [['bread', 80], ['tuna', 100], ['mayonnaise', 15], ['cheddar cheese', 30], ['tomato', 40]], 'Mix tuna with mayonnaise, pile on toast, top with cheese and grill.', 10, 0, 1);
staple521('Chicken wrap with lettuce and tomato', L, [['tortilla', 70], ['chicken breast', 120], ['lettuce', 30], ['tomato', 50], ['mayonnaise', 10]], 'Slice cooked chicken, wrap with the vegetables and mayonnaise.', 10, 0, 1);
staple521('Macaroni and cheese with peas', LD, [['pasta', 200], ['cheddar cheese', 50], ['milk', 60], ['butter', 8], ['peas', 70]], 'Cook the pasta, stir in cheese, milk and butter, and add the peas.', 20, 3, 1);
staple521('Chicken noodle soup', LD, [['chicken soup', 250], ['chicken breast', 90], ['egg noodles cooked', 100], ['carrots', 50]], 'Simmer the soup with chicken, noodles and carrots.', 30, 5, 1);
staple521('Bean and cheese quesadilla', L, [['tortilla', 80], ['cheddar cheese', 40], ['black beans', 80], ['salsa', 50]], 'Fill a tortilla with beans and cheese, toast until crisp.', 10, 0, 1);
staple521('Leftover chicken, rice and broccoli', L, [['chicken breast', 130], ['white rice', 150], ['broccoli', 100], ['olive oil', 5]], 'Reheat batch-cooked chicken and rice with steamed broccoli.', 5, 3, 1);
staple521('Egg salad lunch with toast', L, [['egg', 120], ['bread', 70], ['mayonnaise', 15], ['lettuce', 20], ['tomato', 40]], 'Chop hard-boiled eggs with mayonnaise. Serve on toast with greens.', 10, 0, 1);
staple521('Peanut butter and jam sandwich with milk', L, [['bread', 70], ['peanut butter', 30], ['jam', 20], ['milk', 250], ['apple', 100]], 'Make the sandwich. Serve with milk and an apple.', 5, 0, 1);
staple521('Pita pizza', L, [['pita', 70], ['tomato pasta sauce', 50], ['mozzarella', 50], ['mushrooms', 30], ['bell pepper', 30]], 'Top the pita with sauce, cheese and vegetables. Bake until bubbling.', 15, 0, 1);
staple521('Chicken salad sandwich', L, [['chicken breast', 100], ['mayonnaise', 12], ['celery', 20], ['bread', 80], ['lettuce', 20]], 'Mix chopped chicken, mayonnaise and celery. Serve on bread with lettuce.', 10, 0, 1);
staple521('Hot dogs with corn', L, [['hot dog', 100], ['burger bun', 70], ['ketchup', 15], ['corn', 100]], 'Boil or grill the hot dogs. Serve in buns with corn.', 10, 0, 1);
staple521('Veggie and cheese omelette with toast', L, [['egg', 150], ['cheddar cheese', 30], ['bell pepper', 40], ['mushrooms', 40], ['bread', 50], ['butter', 5]], 'Cook the vegetables, add beaten eggs and cheese, fold. Serve with toast.', 10, 0, 1);
staple521('Pea soup with ham and bread', L, [['pea soup', 250], ['sliced ham', 50], ['bread', 50]], 'Heat the soup with diced ham. Serve with bread.', 15, 3, 0);
staple521('Hamburger with oven fries and salad', D, [['lean ground beef', 130], ['burger bun', 70], ['cheddar cheese', 20], ['lettuce', 20], ['tomato', 40], ['ketchup', 10], ['potato', 200], ['olive oil', 8]], 'Form and cook the patty. Bake potato wedges with oil. Serve in a bun with salad.', 30, 0, 1);
staple521('Spaghetti with meat sauce', D, [['cooked spaghetti', 250], ['lean ground beef', 100], ['tomato pasta sauce', 200], ['parmesan', 8]], 'Brown the beef, simmer in sauce, toss with pasta and parmesan.', 30, 3, 1);
staple521('Meatballs, pasta and green beans', D, [['lean ground beef', 130], ['breadcrumbs', 15], ['egg', 25], ['cooked spaghetti', 220], ['tomato pasta sauce', 150], ['green beans', 100]], 'Roll and bake the meatballs, simmer in sauce and serve over pasta with green beans.', 35, 3, 1);
staple521('Shepherd’s pie', D, [['lean ground beef', 120], ['potato', 250], ['carrots', 60], ['peas', 50], ['onion', 30], ['butter', 8], ['milk', 30]], 'Cook the beef with vegetables, top with mashed potato and bake.', 50, 5, 1);
staple521('Baked chicken thighs, potatoes and carrots', D, [['chicken thighs skinless', 180], ['potato', 200], ['carrots', 100], ['olive oil', 10]], 'Roast everything on one tray until the chicken is cooked through.', 45, 3, 1);
staple521('Beef chili with rice', D, [['lean ground beef', 110], ['kidney beans', 120], ['tomato pasta sauce', 200], ['onion', 40], ['bell pepper', 50], ['white rice', 150]], 'Brown the beef, simmer with beans, sauce and vegetables. Serve over rice.', 40, 5, 1);
staple521('Beef and vegetable stir-fry with rice', D, [['beef steak', 130], ['broccoli', 100], ['bell pepper', 60], ['carrots', 50], ['soy sauce', 15], ['white rice', 160], ['olive oil', 8]], 'Stir-fry the beef and vegetables with soy sauce. Serve over rice.', 20, 0, 1);
staple521('Chicken fried rice', D, [['chicken breast', 100], ['white rice', 200], ['egg', 50], ['mixed vegetables', 100], ['soy sauce', 15], ['olive oil', 8]], 'Fry the chicken and vegetables, add cold rice, egg and soy sauce.', 15, 3, 1);
staple521('Pork chops, mashed potatoes and corn', D, [['pork chop', 150], ['potato', 250], ['butter', 10], ['milk', 40], ['corn', 100]], 'Pan-fry the chops. Boil and mash the potatoes. Serve with corn.', 35, 0, 1);
staple521('Sausage, peppers and potatoes sheet pan', D, [['sausage', 150], ['bell pepper', 100], ['potato', 200], ['onion', 50], ['olive oil', 8]], 'Roast everything on a tray until the sausage is browned.', 35, 0, 1);
staple521('Tacos with ground beef', D, [['lean ground beef', 110], ['tortilla', 100], ['lettuce', 30], ['tomato', 50], ['cheddar cheese', 25], ['salsa', 40]], 'Brown the beef with seasoning, fill the tortillas and add toppings.', 20, 0, 1);
staple521('Baked fish, rice and green beans', D, [['cod', 170], ['white rice', 150], ['green beans', 100], ['olive oil', 8]], 'Bake the fish with a little oil. Serve with rice and green beans.', 25, 0, 0);
staple521('Tuna noodle casserole', D, [['tuna', 100], ['egg noodles cooked', 200], ['peas', 60], ['cheddar cheese', 40], ['milk', 80]], 'Combine and bake until bubbling.', 35, 3, 1);
staple521('Sloppy joes with a side salad', D, [['lean ground beef', 110], ['burger bun', 70], ['tomato pasta sauce', 60], ['onion', 30], ['lettuce', 40], ['tomato', 50]], 'Simmer the beef in sauce and spoon onto buns. Serve with salad.', 25, 0, 1);
staple521('Perogies with sausage and onions', D, [['perogies', 200], ['sausage', 80], ['onion', 80], ['butter', 8], ['sour cream', 30]], 'Boil then pan-fry the perogies with sausage and onions.', 20, 0, 1);
staple521('Tourtière-style meat pie', D, [['ground pork', 100], ['lean ground beef', 50], ['potato', 100], ['onion', 40], ['pie crust', 60]], 'Cook the meat with potato and onion, fill the crust and bake.', 60, 5, 1);
staple521('Egg fried rice with mixed vegetables', D, [['egg', 100], ['white rice', 200], ['mixed vegetables', 120], ['soy sauce', 15], ['olive oil', 8]], 'Fry vegetables, add cold rice and scrambled egg, season with soy sauce.', 10, 0, 1);
staple521('Pasta with tuna and peas', D, [['cooked spaghetti', 250], ['tuna', 100], ['peas', 80], ['olive oil', 10], ['parmesan', 10]], 'Toss hot pasta with tuna, peas, oil and parmesan.', 15, 0, 1);
staple521('Slow-cooker pulled pork on buns', D, [['pulled pork', 130], ['burger bun', 70], ['cabbage', 60], ['corn', 100]], 'Cook the pork until it shreds. Pile onto buns with cabbage. Serve with corn.', 20, 5, 1);
staple521('Chicken and vegetable sheet-pan dinner', D, [['chicken breast', 150], ['potato', 180], ['broccoli', 100], ['carrots', 80], ['olive oil', 10]], 'Roast chicken and vegetables on one tray.', 35, 3, 1);
staple521('Chicken and rice casserole', D, [['chicken breast', 130], ['white rice', 150], ['broccoli', 100], ['cheddar cheese', 30], ['milk', 50]], 'Layer in a dish, add milk and cheese, and bake.', 40, 3, 1);
staple521('Salmon, rice and broccoli', D, [['salmon', 150], ['white rice', 150], ['broccoli', 120], ['olive oil', 5]], 'Bake the salmon. Serve with rice and steamed broccoli.', 25, 0, 0);
staple521('Turkey burgers with sweet potato fries', D, [['turkey', 140], ['burger bun', 70], ['lettuce', 20], ['tomato', 40], ['sweet potato', 200], ['olive oil', 8]], 'Cook turkey patties. Bake sweet potato wedges. Serve in buns.', 30, 0, 1);
staple521('Grilled chicken, baked potato and salad', D, [['grilled chicken breast', 150], ['potato', 200], ['butter', 5], ['lettuce', 50], ['tomato', 60], ['cucumber', 50]], 'Grill the chicken, bake the potato and toss a salad.', 30, 0, 1);
staple521('Spaghetti with turkey meat sauce', D, [['cooked spaghetti', 250], ['turkey', 100], ['tomato pasta sauce', 200], ['mushrooms', 40]], 'Brown turkey with mushrooms, simmer in sauce, serve over pasta.', 30, 3, 1);
staple521('Chili cheese baked potato', D, [['potato', 250], ['lean ground beef', 80], ['kidney beans', 60], ['cheddar cheese', 30], ['sour cream', 20], ['tomato pasta sauce', 60]], 'Bake the potato and top with beef-and-bean chili, cheese and sour cream.', 45, 0, 1);
staple521('Honey garlic chicken with rice and broccoli', D, [['chicken thighs skinless', 170], ['honey', 12], ['soy sauce', 10], ['garlic', 3], ['white rice', 150], ['broccoli', 100]], 'Glaze the chicken with honey, soy and garlic and bake. Serve with rice and broccoli.', 30, 3, 1);
staple521('Pork stir-fry with noodles', D, [['ground pork', 120], ['egg noodles cooked', 160], ['cabbage', 80], ['carrots', 50], ['soy sauce', 15]], 'Stir-fry the pork and vegetables, toss with noodles and soy sauce.', 20, 0, 1);
staple521('Creamy tomato pasta with chicken', D, [['cooked spaghetti', 220], ['chicken breast', 120], ['tomato pasta sauce', 150], ['milk', 40], ['spinach', 40]], 'Simmer chicken in sauce with a splash of milk, stir in spinach, toss with pasta.', 25, 3, 1);
staple521('Bean and beef burritos', D, [['tortilla', 100], ['lean ground beef', 90], ['black beans', 100], ['white rice', 80], ['cheddar cheese', 25], ['salsa', 40]], 'Fill the tortillas, roll and warm through.', 25, 3, 1);
staple521('Cheeseburger pasta skillet', D, [['lean ground beef', 110], ['cooked spaghetti', 150], ['tomato pasta sauce', 120], ['cheddar cheese', 35]], 'Brown the beef, add pasta and sauce, melt the cheese on top.', 25, 3, 1);
staple521('Baked potato with tuna and cheese', D, [['potato', 250], ['tuna', 100], ['cheddar cheese', 30], ['broccoli', 80], ['mayonnaise', 10]], 'Bake the potato. Top with tuna, cheese and steamed broccoli.', 40, 0, 1);
staple521('Rice and beans with fried eggs', D, [['white rice', 180], ['black beans', 120], ['egg', 100], ['salsa', 40]], 'Warm the rice and beans, top with fried eggs and salsa.', 20, 0, 1);
staple521('Chicken and vegetable soup with bread', D, [['chicken soup', 300], ['chicken breast', 80], ['mixed vegetables', 80], ['bread', 50]], 'Simmer soup with chicken and vegetables. Serve with bread.', 25, 5, 1);
staple521('Salmon and potatoes with green beans', D, [['salmon', 150], ['potato', 200], ['green beans', 100], ['butter', 5]], 'Bake the salmon, boil the potatoes and steam the beans.', 35, 0, 0);
staple521('Turkey chili with rice', D, [['turkey', 120], ['kidney beans', 120], ['tomato pasta sauce', 200], ['onion', 40], ['corn', 50], ['white rice', 120]], 'Brown the turkey, simmer with beans and sauce, serve over rice.', 40, 5, 1);
staple521('Beef and potato hash with eggs', D, [['lean ground beef', 100], ['potato', 200], ['onion', 40], ['egg', 100], ['olive oil', 8]], 'Fry the beef, potato and onion, top with eggs.', 25, 0, 1);
staple521('Pork chops with rice and broccoli', D, [['pork chop', 150], ['white rice', 160], ['broccoli', 120], ['olive oil', 5]], 'Pan-fry the chops. Serve with rice and steamed broccoli.', 30, 0, 1);
staple521('Fruit and cottage cheese', S_, [['cottage cheese', 150], ['blueberries', 60], ['apple', 80]], 'Spoon cottage cheese over fruit.', 2, 0, 1);
staple521('Hard-boiled eggs and crackers', S_, [['egg', 100], ['soda crackers', 30]], 'Boil eggs for 10 minutes, cool and peel. Serve with crackers.', 10, 5, 1);
staple521('Yogurt and almonds', S_, [['greek yogurt', 175], ['almonds', 20]], 'Spoon yogurt into a bowl and add almonds.', 2, 0, 0);
staple521('Cheese and crackers with an apple', S_, [['cheddar cheese', 30], ['soda crackers', 30], ['apple', 120]], 'Slice the cheese and apple. Serve with crackers.', 3, 0, 1);
staple521('Banana with peanut butter', S_, [['banana', 118], ['peanut butter', 16]], 'Slice the banana and spread with peanut butter.', 2, 0, 1);
staple521('Carrots and hummus', S_, [['carrots', 120], ['hummus', 50]], 'Cut carrot sticks and dip in hummus.', 2, 0, 1);
staple521('Toast and jam with milk', S_, [['bread', 50], ['jam', 15], ['milk', 200]], 'Toast the bread and spread with jam. Serve with milk.', 5, 0, 1);
staple521('Turkey and cheese roll-ups', S_, [['turkey', 60], ['cheese slice', 20], ['cucumber', 50]], 'Roll turkey around cheese and cucumber sticks.', 3, 0, 1);
staple521('Protein shake with banana', S_, [['protein powder', 30], ['milk', 250], ['banana', 100]], 'Blend everything until smooth.', 3, 0, 1);

// Family staples scale to the person's calories like the older recipes do (the appended-recipe 'quick' rule would keep them fixed).
const recipeItems521 = recipeItems;
recipeItems = function (r, ...a) {
  if (!TAGS521[r[1]]) return recipeItems521(r, ...a);
  const q = isQuickRecipe; isQuickRecipe = () => false;
  try {return recipeItems521(r, ...a)} finally {isQuickRecipe = q}
};

// -- Tags: time, cost, pool, batch-cook, kid-friendly, lean
const costCuts521 = {};
function tagsOf521(r) {
  const own = TAGS521[r[1]], n = r[2].length, slot = r[4][0];
  const heavy = /soup|stew|chili|chilli|casserole|curry|dal|dhal|lasagna|pie|biryani|jollof|masala|skillet/i.test(r[1]);
  const t = own ? own.t : (slot === 'Breakfast' || slot === 'Snack' ? (n <= 2 ? 5 : 10) : n <= 3 ? 15 : n <= 4 ? 20 : n <= 6 ? 30 : 40);
  const b = own ? own.b : (/soup|stew|chili|chilli|curry|dal|dhal/i.test(r[1]) ? 5 : heavy && slot !== 'Breakfast' && slot !== 'Snack' ? 3 : 0);
  const k = own ? !!own.k : !/curry|jerk|chili|chilli|chile|spicy|kimchi|vindaloo|harissa|gochujang|berbere|chipotle|tom (yum|kha)|masala/i.test(r[1]);
  if (!costCuts521.low) {
    const costs = recipes.map(x => {try {return recipeCost516(x, x[4][0])} catch (e) {return 0}}).sort((a, c) => a - c);
    costCuts521.low = costs[Math.floor(costs.length / 3)]; costCuts521.high = costs[Math.floor(costs.length * 2 / 3)];
  }
  let cost = 'Medium';
  try {const c = recipeCost516(r, slot); cost = c <= costCuts521.low ? 'Low' : c >= costCuts521.high ? 'High' : 'Medium'} catch (e) {}
  const ratio = satRatio521(r);
  return {time: t, batch: b, kid: k, cost, pool: isEveryday521(r) ? 'Everyday' : 'Global', lean: ratio <= 0.08};
}
const satRatioCache521 = new WeakMap();
function satRatio521(r) {
  if (satRatioCache521.has(r)) return satRatioCache521.get(r);
  let v = 0.1;
  try {
    const items = recipeItems(r, r[4][0], true), kcal = items.reduce((a, x) => a + x.k * x.g / 100, 0);
    v = kcal > 0 ? fatSplit521(items).sat * 9 / kcal : 0.1;
  } catch (e) {}
  satRatioCache521.set(r, v);
  return v;
}
const recipeCard521 = recipeCard;
recipeCard = function (x) {
  let html = recipeCard521(x);
  const tg = tagsOf521(x.r), items = recipeItems(x.r, activeMeal(), scheduledRecipe), fs = fatSplit521(items);
  const chips = [`${tg.time} min`, tg.cost + ' cost', tg.pool === 'Everyday' ? 'Everyday' : 'World cuisine', tg.batch ? `Batch-cook · keeps ${tg.batch} days` : '', tg.kid ? 'Kid-friendly' : '', tg.lean ? 'Lean on saturated fat' : '']
    .filter(Boolean).map(c => `<span class="tag521">${esc(c)}</span>`).join('');
  html = html.replace(/(<h3 class="recipe-title">[\s\S]*?<\/h3>)/, (m) => `${m}<div class="tags521">${chips}</div>`);
  html = html.replace(/ g fat<\/p>/, () => ` g fat (${Math.round(fs.sat)} g saturated · ${Math.round(fs.good)} g good fats)</p>`);
  return html;
};

// -- Everyday first: plans, coach suggestions and swaps draw from the Everyday pool unless the person picks another mix.
let poolMode521 = 0;
const picks521 = picks;
picks = function (type, c = 'All cuisines') {
  const all = picks521(type, c);
  if (!poolMode521 || c !== 'All cuisines') return all;
  const mode = prefs().pool521 || 'everyday';
  if (mode === 'mix') return all;
  const f = mode === 'world' ? all.filter(x => !isEveryday521(x.r)) : all.filter(x => isEveryday521(x.r));
  return f.length >= 8 ? f : all;
};
['planned', 'regenerateWeek', 'coachSuggestions', 'buildThemedWeekSlots', 'fitWeekToBudget516', 'shoppingBag'].forEach(name => {
  const f = globalThis[name];
  if (typeof f !== 'function') return;
  globalThis[name] = function (...args) {poolMode521++; try {return f.apply(this, args)} finally {poolMode521--}};
});
// Lean choices rank higher for everyone, more when cutting
const nutritionScore521 = nutritionScore;
nutritionScore = function (r, v, type) {
  const base = nutritionScore521(r, v, type), lim = cutGoal521() ? 0.08 : 0.10, over = Math.max(0, satRatio521(r) - lim);
  const pool = (prefs().pool521 || 'everyday') === 'everyday' ? (isEveryday521(r) ? 4 : 0) : 0;
  return base + pool - over * (cutGoal521() ? 90 : 60);
};
// Planner settings: recipe mix
const weeklyThemePanel521 = weeklyThemePanel;
weeklyThemePanel = function () {
  const mode = prefs().pool521 || 'everyday', opt = (v, t) => `<option value="${v}" ${mode === v ? 'selected' : ''}>${t}</option>`;
  return weeklyThemePanel521().replace('<label>Choose a theme', () =>
    `<label>Recipe mix<select onchange="prepSet('pool521',this.value)">${opt('everyday', 'Everyday family meals first')}${opt('mix', 'Mix it up')}${opt('world', 'World cuisines first')}</select></label><label>Choose a theme`);
};
document.head.insertAdjacentHTML('beforeend', `<style>
.tags521{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.tag521{background:#1b2721;border:1px solid #304238;border-radius:999px;padding:4px 10px;font-size:12.5px;font-weight:700;color:#c9d6cc}
.fat521{margin-top:10px}.prog518.over521 i{background:#ffb84d}.coachfat521{margin:8px 0 0;font-size:14px;color:#ffb84d}
</style>`);

// ---- 5.22: coach icon + conversations, busy day, calm Dashboard, eating styles ----
const coach522 = () => (S.coach522 ??= {snooze: {}, mem: {}, last: {}});
const nm522 = () => {const n = firstName520(); return n ? ', ' + n : ''};
const first522 = () => {const i = activeCoach(), j = avatarChoice(coachPrefs(), i); return coachName514(i, j).split(' ')[0]};
const clock522 = () => {const d = new Date(); return d.getHours() + d.getMinutes() / 60};

// What the coach would like to talk about right now (one thing at a time)
function snoozed522(key) {return (coach522().snooze[key + '|' + today()] || 0) > Date.now()}
function snooze522(key, hours) {coach522().snooze[key + '|' + today()] = Date.now() + hours * 3600000; save()}
function workDone522(date) {return Object.entries(S.work || {}).some(([k, v]) => k.startsWith(date + '|') && +v.sets > 0)}
function needs522() {
  if (S.setup596?.completed === false) return null;
  const d = today(), h = clock522();
  if (!(S.meals[d] || []).some(meal => !meal.drink5326) && h >= 12 && !snoozed522('meal') && !(S.skip522 || {})[d + '|meal']) return 'meal';
  const w = schedule()[(new Date().getDay() + 6) % 7], r = rhythm(), v = r.commit[d] || r.work;
  const due = validTime58(v) ? minute58(v) / 60 + 2 : 18;
  if (w !== 'rest' && !workDone522(d) && !(S.skip522 || {})[d] && h >= due && !snoozed522('workout')) return 'workout';
  return null;
}

// Lines by coach style: 0 Beast, 1 Drill Sergeant, 2 Athlete, 3 Scientist, 4 Personal Trainer, 5 Cheerleader, 6 Zen
const OPEN522 = {
  meal: [n => `Meal log is empty${n}. If you ate, log it. If not, why not?`, n => `No meal logged${n}. Report. Did you eat?`,
    n => `Nothing logged yet today${n}. What's going on?`, n => `No meals logged so far${n}. What got in the way?`,
    n => `Haven't seen a meal today${n}. What's happening?`, n => `Hey${n}! I don't see a meal yet. How's your day?`, n => `I notice no meal yet${n}. How are you feeling?`],
  workout: [n => `Training window is closing${n}. What's the holdup?`, n => `Session not recorded${n}. State the barrier.`,
    n => `Haven't seen your session${n}. What's the plan?`, n => `No training recorded yet${n}. What changed?`,
    n => `Today's workout hasn't happened yet${n}. What's up?`, n => `Hey${n}, I missed you at the workout! What happened?`, n => `Today's practice is still waiting${n}. What's in the way?`],
  talk: [n => `Talk to me${n}. How are you really doing?`, n => `Report in${n}. How are you today?`, n => `What's on your mind${n}?`,
    n => `How are you today${n}? I'll adjust the plan.`, n => `How's today going${n}?`, n => `Hi${n}! How are you feeling today?`, n => `Take a breath${n}. How are you today?`]
};
const LEAD522 = [ // [understand, push, praise]
  ['Understood.', 'No excuses.', 'That is what I like to see.'], ['Noted.', 'Fix it.', 'Good. Carry on.'],
  ['Fair enough.', 'Let’s tighten it up.', 'Nice. Keep that going.'], ['Thanks for telling me.', 'The data says otherwise.', 'Good. That helps the numbers.'],
  ['That happens.', 'Let’s fix it.', 'Great.'], ['I get it!', 'You can do this!', 'Yes! Love that!'], ['Thank you for telling me.', 'Gently, then.', 'Wonderful.']];
const REPLY522 = {
  meal: {busy: ['u', 'Grab something simple: a sandwich, yogurt or leftovers beats skipping.'], notHungry: ['p', 'A small snack with protein keeps your energy steady. Log it if you eat.'],
    forgot: ['p', 'Log it now so today’s numbers are right.'], rough: ['u', 'Get some real food in you first. Then tell me about it.']},
  workout: {busy: ['u', 'Do the 20-minute version. It still counts.'], tired: ['u', 'Do a short, easy session or take a walk. Showing up counts.'],
    sick: ['u', 'Rest today. If pain or illness lasts, see a clinician.'], later: ['g', 'Pick the time and I’ll hold you to it.']},
  talk: {great: ['g', 'Use that energy on today’s plan.'], tired: ['u', 'Keep it light today and get to bed early.'],
    stress: ['u', 'One thing at a time. Eat, move a little, sleep well.'], unmotivated: ['p', 'Start with just 5 minutes. Momentum does the rest.']}
};
const CHIPS522 = {
  meal: [['busy', 'Slammed at work'], ['notHungry', 'Not hungry'], ['forgot', 'Ate, forgot to log'], ['rough', 'Rough day']],
  workout: [['busy', 'No time today'], ['tired', 'Too tired'], ['sick', 'Hurt or ill'], ['later', 'Doing it later']],
  talk: [['great', 'Feeling great'], ['tired', 'Tired'], ['stress', 'Stressed'], ['unmotivated', 'Need a push']]
};
const HINT522 = {meal: n => `${n} has a question`, workout: n => `${n} is checking in`};

function chatShell522(body) {
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i);
  sheet517(`<div class="sheet522"><div class="askhead517"><span class="face517">${avatarArt(i, j)}</span><span><b>${esc(first522())}</b><small>${esc(coachStyles[i]?.[0] || 'Your coach')}</small></span></div>${body}</div>`);
}
function chat522(reason) {
  const i = activeCoach(), c = coach522(), last = c.last[reason];
  const label = last && CHIPS522[reason].find(x => x[0] === last)?.[1];
  snooze522(reason, 2);
  chatShell522(`<div class="chat522"><div class="msg522">${esc(OPEN522[reason][i](nm522()))}</div>${label ? `<div class="vc522">Last time: “${esc(label)}”</div>` : ''}</div>
    <div class="chips522">${CHIPS522[reason].map(([k, t]) => `<button class="alt" onclick="chatAnswer522('${reason}','${k}')">${esc(t)}</button>`).join('')}</div>
    <div class="snooze522"><a onclick="snooze522('${reason}',4);closeSheet517();updateFab522()">Not now, ask me later</a></div>`);
}
function actions522(reason, key) {
  const a = [], d = today();
  if (reason === 'meal') {
    if (key === 'forgot' || key === 'rough') a.push(['Log a meal', "closeSheet517();dashboardFoodMenu()"]);
    if (key === 'busy') a.push(['Quick meal ideas', "askAnswer517('left')"], ['Turn on Busy day mode', "busy522(true);closeSheet517()"]);
    if (key === 'notHungry') a.push(['Skip this one', `(S.skip522??={})['${d}|meal']=1;save();closeSheet517();updateFab522()`]);
  } else if (reason === 'workout') {
    if (key === 'busy' || key === 'tired') a.push(['Start the 20-minute version', "busy522(true);closeSheet517();dashboardStart()"]);
    if (key === 'sick') a.push(['Count today as rest', `(S.skip522??={})['${d}']=1;save();closeSheet517();render()`]);
    if (key === 'later') for (const t of ['18:00', '19:00', '20:00']) a.push([new Date('2000-01-01T' + t).toLocaleTimeString([], {hour: 'numeric'}), `later522('${t}')`]);
  }
  return a;
}
function later522(t) {rhythm().commit[today()] = t; save(); closeSheet517(); render()}
function chatAnswer522(reason, key) {
  const i = activeCoach(), c = coach522(), [att, base] = REPLY522[reason][key], lead = LEAD522[i][att === 'u' ? 0 : att === 'p' ? 1 : 2];
  const counts = (c.mem[reason] ??= {}); counts[key] = (counts[key] || 0) + 1; c.last[reason] = key; save();
  const n = counts[key], label = CHIPS522[reason].find(x => x[0] === key)[1];
  let mem = '';
  if (n >= 2) mem = `${first522()} remembers: “${label}” has come up ${n} times. ${key === 'busy' ? 'Busy day mode keeps meals and workouts short when that happens.' : ''}`;
  const acts = actions522(reason, key);
  chatShell522(`<div class="chat522"><div class="msg522">${esc(OPEN522[reason][i](nm522()))}</div><div class="msg522 me522">${esc(label)}</div><div class="msg522">${esc(lead + ' ' + base)}</div></div>
    ${acts.length ? `<div class="chips522">${acts.map(([t, f]) => `<button class="alt" onclick="${esc(f)}">${esc(t)}</button>`).join('')}</div>` : ''}${mem ? `<div class="mem522">${esc(mem)}</div>` : ''}
    <div class="snooze522"><a onclick="closeSheet517();updateFab522()">Done</a></div>`);
}
const talk522 = () => chat522('talk');

// Round coach icon on every page: flashes when the coach has something to say
function updateFab522() {
  const fab = $('ask517'), old = $('hint522'); old?.remove();
  if (!fab || fab.hidden) return;
  const r = needs522();
  fab.classList.toggle('nudge522', !!r);
  fab.querySelector('.dot522')?.remove();
  if (r) {
    fab.insertAdjacentHTML('beforeend', '<span class="dot522">1</span>');
    document.body.insertAdjacentHTML('beforeend', `<div id="hint522">${esc(HINT522[r](first522()))}</div>`);
  }
}
const askSheet522 = askSheet517;
askSheet517 = function (answer = '') {
  const r = !answer && needs522();
  if (r) return chat522(r);
  askSheet522(answer);
};
const askItems522 = askItems517;
askItems517 = function () {
  const items = askItems522(), last = items.pop();
  items.push(['💬', `Talk to ${first522()}`, "talk522()"], [busy522.on() ? '✅' : '⏱️', busy522.on() ? 'Busy day mode is on · turn off' : 'I’m short on time today', `busy522(${!busy522.on()});closeSheet517()`]);
  items.push(last);
  return items;
};
const render522a = render;
render = function () {
  render522a();
  const fab = $('ask517');
  if (fab && !fab.hidden) fab.innerHTML = `<span class="face517">${avatarArt(activeCoach(), avatarChoice(coachPrefs(), activeCoach()))}</span>`;
  updateFab522();
};
setInterval(() => {try {updateFab522()} catch (e) {}}, 60000);

// Busy day: 15-minute meals and a 20-minute workout, today only
function busy522(on) {
  (S.busy522 ??= {})[today()] = !!on; if (!on) delete S.busy522[today()];
  save(); render();
}
busy522.on = (d = today()) => !!(S.busy522 || {})[d];
let busyNow522 = false;
['planned', 'coachSuggestions', 'shoppingBag'].forEach(name => {
  const f = globalThis[name];
  globalThis[name] = function (...a) {
    const date = name === 'planned' ? a[0] : today();
    const prior = busyNow522; busyNow522 = name !== 'shoppingBag' && busy522.on(date);
    try {return f.apply(this, a)} finally {busyNow522 = prior}
  };
});
const picks522 = picks;
picks = function (type, c) {
  const all = picks522(type, c);
  if (!busyNow522) return all;
  const quick = all.filter(x => tagsOf521(x.r).time <= 15);
  return quick.length >= 4 ? quick : all;
};
const sessionMinutes522 = sessionMinutes516;
sessionMinutes516 = function () {return busy522.on() ? Math.min(20, sessionMinutes522() || 20) : sessionMinutes522()};

// Calm Dashboard
function nextMeal522() {
  const d = today(), h = clock522();
  let types = ['Breakfast', 'Lunch', 'Snack', 'Dinner'], start = h < 10 ? 0 : h < 14 ? 1 : h < 17 ? 2 : 3;
  for (let k = start; k < 4; k++) {
    const type = types[k];
    if ((S.meals[d] || []).some(m => m.planSlot === d + '|' + type) || slotStatus(d, type)) continue;
    const x = planned(d, type);
    if (x) return {type, x};
  }
  return null;
}
function weekStrip522() {
  const t = new Date(today() + 'T12:00:00'), mon = addDays518(today(), -((t.getDay() + 6) % 7));
  return Array.from({length: 7}, (_, i) => {
    const d = addDays518(mon, i), rest = schedule()[i] === 'rest', done = workDone522(d), logged = (S.meals[d] || []).length;
    const cls = [d === today() ? 'today522' : '', done ? 'done522' : '', rest ? 'rest522' : ''].join(' ');
    return `<span class="${cls}"><small>${'MTWTFSS'[i]}</small><b>${done ? '✓' : rest ? '·' : logged ? '•' : ''}</b></span>`;
  }).join('');
}
function nextUp522() {
  const d = today(), t = targets(), a = sum(), left = Math.max(0, Math.round(t[0] - a[0])), prot = Math.max(0, Math.round(t[1] - a[1]));
  const m = busy522.on() ? null : null, nm = nextMeal522(), w = schedule()[(new Date().getDay() + 6) % 7];
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i), mins = sessionMinutes516() || 45;
  let meal = '';
  if (nm) {
    const its = recipeItems(nm.x.r, nm.type, true), k = Math.round(totals(its)[0]);
    meal = `<div class="row522"><div><small>${esc(nm.type.toUpperCase())}</small><b>${esc(nm.x.r[1])}</b><span>${k} kcal</span></div></div>
      <div class="btns522"><button onclick="plannedEat('${nm.type}')">I had it</button><button class="alt" onclick="dashboardFoodMenu()">Something else</button></div>`;
  } else meal = `<div class="row522"><div><small>FOOD</small><b>Meals are done for now</b><span>${left} kcal and ${prot} g protein left</span></div></div>`;
  let work;
  if (workDone522(d)) work = `<div class="row522"><div><small>WORKOUT</small><b>Done today ✓</b></div></div>`;
  else if (w === 'rest') work = `<div class="row522"><div><small>WORKOUT</small><b>Rest day</b><span>Easy walk or stretching is plenty</span></div></div>`;
  else work = `<div class="row522"><div><small>WORKOUT</small><b>${esc(names[w] || 'Workout')} · ${mins} min</b></div><button onclick="dashboardStart()">Start</button></div>
    ${busy522.on() ? '' : `<a class="short522" onclick="busy522(true);dashboardStart()">Short on time? 20-minute version</a>`}`;
  return `<section class="next522"><div class="who522"><span class="face517">${avatarArt(i, j)}</span><span><b>${esc(first522())}</b><small>${left} kcal and ${prot} g protein left today</small></span></div>
    ${busy522.on() ? `<div class="busy522">Busy day mode is on: quick meals, 20-minute workout. <a onclick="busy522(false)">Turn off</a></div>` : ''}
    <small class="lab522">NEXT UP</small>${meal}<hr>${work}</section><div class="week522">${weekStrip522()}</div>`;
}
const render522b = render;
render = function () {
  render522b();
  const upd = document.querySelector('.profile-header-actions button[onclick="checkUpdate()"]');
  if (upd) upd.style.display = tab === 'Goals' ? '' : 'none';
  if (tab !== 'Home' || entryMode === 'live') return;
  const dash = $('app').querySelector('.dash');
  if (!dash || dash.dataset.calm522) return;
  const rings = dash.querySelector('.dash-rings'), quick = dash.querySelector(':scope > .quick591');
  if (!rings || !quick) return;
  dash.dataset.calm522 = '1';
  const kids = [...dash.children], gcards = kids.filter(e => e.classList.contains('gcard518'));
  const goal = gcards.find(e => /^\s*Goal/i.test(e.innerText)), review = gcards.find(e => /weekly review/i.test(e.innerText));
  const check = kids.find(e => e.classList.contains('ccard518')), checked = !!checkin518()[today()]?.sleep;
  [...quick.children].forEach(b => {if (/Recovery|Planner/.test(b.innerText)) b.remove()});
  const keep = new Set([kids[0], rings, quick, goal, review, !checked && check].filter(Boolean));
  const more = document.createElement('details');
  more.className = 'more522';
  more.innerHTML = '<summary>More: schedule, recovery, check-in and coach notes</summary>';
  kids.forEach(e => {if (!keep.has(e)) more.append(e)});
  rings.insertAdjacentHTML('afterend', nextUp522());
  const week = dash.querySelector('.week522');
  week.after(quick);
  if (goal) quick.after(goal);
  [review, !checked && check].filter(Boolean).forEach(e => dash.append(e));
  dash.append(more);
};

// Eating styles: Everyday, Meal prep, Explorer (they set the settings that already exist)
const STYLES522 = {
  everyday: ['Everyday', 'I eat much the same things. Keep it quick and simple.', {style: 'Strict', pool521: 'everyday', days: 2}],
  prep: ['Meal prep', 'I cook once or twice a week and portion it out.', {style: 'Meal prep', pool521: 'everyday', days: 3}],
  explorer: ['Explorer', 'I love trying new healthy recipes.', {style: 'Variety', pool521: 'mix', days: 2}]
};
function eatStyle522() {return STYLES522[prefs().eat522] ? prefs().eat522 : 'everyday'}
function eatSheet522() {
  const cur = eatStyle522();
  sheet517(`<div class="sheet522"><h2>How do you like to eat?</h2><p class="say522">Pick what fits your life. Changing it re-plans this week’s meals.</p>
    ${Object.entries(STYLES522).map(([k, [t, d]]) => `<button class="tile522 ${k === cur ? 'on' : ''}" onclick="eatSet522('${k}')"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join('')}</div>`);
}
function eatSet522(k) {
  S.prep = {...prefs(), ...STYLES522[k][2], eat522: k};
  S.plan = {};
  const dates = plannerPeriod(today(), 'Week');
  (S.weekPlans ??= {})[dates[0]] = {theme: 'Mixed cuisines', slots: buildThemedWeekSlots(dates, 'Mixed cuisines')};
  save(); regenerateWeek(); closeSheet517(); render();
}
function prepCard522() {
  if (eatStyle522() !== 'prep') return '';
  const seen = new Map();
  for (const d of plannerPeriod(day(), 'Week')) for (const t of mealTypes) {
    const x = planned(d, t);
    if (x && tagsOf521(x.r).batch > 0 && !seen.has(x.r[1])) seen.set(x.r[1], {n: 0, days: tagsOf521(x.r).batch});
    if (x && seen.has(x.r[1])) seen.get(x.r[1]).n++;
  }
  const rows = [...seen].slice(0, 5).map(([n, v]) => `<li>${esc(n)} <small>· ${v.n} meal${v.n === 1 ? '' : 's'} this week, keeps ${v.days} days</small></li>`).join('');
  return `<section class="prep522"><b>Prep day</b>${rows ? `<ul>${rows}</ul><small>Cook these once, portion into containers, and eat from the fridge.</small>` : '<p>No batch-friendly meals this week. Meal prep picks them first when it can.</p>'}</section>`;
}
const eatRow522 = () => `<section class="eat522"><span>Eating style · <b>${esc(STYLES522[eatStyle522()][0])}</b></span><button class="alt" onclick="eatSheet522()">Change</button></section>`;
const mealsView522 = mealsView517;
mealsView517 = function () {return eatRow522() + prepCard522() + mealsView522()};
const weeklyThemePanel522 = weeklyThemePanel;
weeklyThemePanel = function () {return eatRow522() + weeklyThemePanel522()};
const nutritionScore522 = nutritionScore;
nutritionScore = function (r, v, type) {
  const base = nutritionScore522(r, v, type), k = eatStyle522(), tg = tagsOf521(r);
  return base + (k === 'prep' && tg.batch > 0 ? 4 : 0) + (k === 'explorer' && !isEveryday521(r) ? 3 : 0) + (k === 'everyday' && tg.time <= 20 ? 2 : 0);
};

document.head.insertAdjacentHTML('beforeend', `<style>
#ask517{padding:0!important;width:58px;height:58px;justify-content:center;border-radius:50%!important;border:2px solid #a5ef91!important;overflow:visible!important}
#ask517 .face517{width:54px!important;height:54px!important}
#ask517.nudge522{border-color:#ffb84d!important;animation:pulse522 1.6s ease-in-out infinite}
@keyframes pulse522{0%,100%{box-shadow:0 0 0 3px rgba(255,184,77,.3),0 6px 20px rgba(0,0,0,.5)}50%{box-shadow:0 0 0 10px rgba(255,184,77,.12),0 6px 20px rgba(0,0,0,.5)}}
@media (prefers-reduced-motion:reduce){#ask517.nudge522{animation:none;box-shadow:0 0 0 6px rgba(255,184,77,.3)}}
#ask517 .dot522{position:absolute;top:-3px;right:-3px;width:20px;height:20px;border-radius:50%;background:#ff5d4d;color:#fff;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;border:2px solid #101a15}
#hint522{position:fixed;right:84px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:50;background:#ffb84d;color:#1a1200;font-weight:800;font-size:13px;padding:7px 11px;border-radius:12px 12px 4px 12px;box-shadow:0 4px 14px rgba(0,0,0,.4)}
body.sheet-open517 #hint522,body.touring5171 #hint522{display:none}
.chat522{display:flex;flex-direction:column;gap:8px;margin:8px 0}.msg522{max-width:88%;padding:10px 13px;border-radius:4px 16px 16px 16px;background:#1b2721;border:1px solid #304238;font-size:16px;line-height:1.35}
.me522{align-self:flex-end;background:#a5ef91;color:#0d1a10;border:0;border-radius:16px 16px 4px 16px;font-weight:700}.vc522{font-size:12px;color:#9fb3a5;margin:-2px 0 0 4px}
.chips522{display:flex;flex-wrap:wrap;gap:7px;margin-top:6px}.chips522 button{margin:0;min-height:0;padding:9px 13px;border-radius:999px;font-size:14px}
.mem522{margin-top:10px;font-size:12.5px;color:#a5c9a0;background:#14211a;border:1px dashed #3d5a46;border-radius:12px;padding:8px 11px}
.snooze522{font-size:12.5px;color:#9fb3a5;margin-top:12px;text-align:center}.snooze522 a{text-decoration:underline;cursor:pointer}
.next522{display:grid;gap:8px}.next522 .who522{display:flex;gap:10px;align-items:center}.next522 .who522 .face517{width:40px;height:40px}.next522 .who522 small{display:block;color:#9fb3a5}
.next522 .lab522{color:#a5ef91;font-weight:800;letter-spacing:.06em;margin:2px 0 0}.next522 .row522{display:flex;justify-content:space-between;align-items:center;gap:10px}
.next522 .row522 div{display:grid;gap:1px}.next522 .row522 b{font-size:18px}.next522 .row522 span,.next522 .row522 small{color:#9fb3a5;font-size:13px}
.next522 .btns522{display:grid;grid-template-columns:1fr 1fr;gap:8px}.next522 button{margin:0;min-height:0;padding:11px 14px}.next522 hr{border:0;border-top:1px solid #2a3a31;margin:4px 0}
.short522,.busy522 a{color:#a5ef91;text-decoration:underline;font-size:13px;cursor:pointer}.busy522{font-size:13px;background:#14211a;border:1px dashed #3d5a46;border-radius:12px;padding:7px 10px}
.week522{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.week522 span{display:grid;justify-items:center;gap:2px;background:#1b2721;border:1px solid #304238;border-radius:12px;padding:6px 0}
.week522 small{color:#9fb3a5}.week522 b{min-height:18px;color:#a5ef91}.week522 .today522{border-color:#a5ef91}.week522 .rest522{opacity:.55}.week522 .done522{background:#223b2a}
.more522{background:#18221d;border:1px solid #304238;border-radius:16px;padding:10px 12px}.more522>summary{font-weight:700;color:#c9d6cc;cursor:pointer}.more522[open]>summary{margin-bottom:10px}.more522>*:not(summary){margin-top:10px}
.eat522{display:flex;justify-content:space-between;align-items:center;gap:8px}.eat522 button{margin:0;min-height:0;padding:8px 14px}
.prep522 ul{margin:6px 0;padding-left:18px}.prep522 li small{color:#9fb3a5}
.tile522{display:grid;gap:2px;text-align:left;background:#1b2721!important;color:#e6efe8!important;border:1.5px solid #304238!important;margin:8px 0!important}.tile522.on{border-color:#a5ef91!important}.tile522 span{font-weight:500;color:#9fb3a5;font-size:14px}
.say522{font-size:15px;color:#c9d6cc}
</style>`);

// ---- Honest grocery cost: whole packages, and swaps judged by what they really add to the cart ----
// Typical pack sizes in grams for things that can't be bought by the spoonful.
const PACK522 = [[/^(olive oil|vegetable oil)$/, 500], [/sesame oil/, 250], [/soy sauce|fish sauce/, 300], [/gochujang|chili bean paste|miso|tahini|capers|chipotle/, 250],
  [/ketchup|mayonnaise|jam/, 400], [/tomato pasta sauce/, 650], [/^salsa$/, 420], [/salsa verde/, 340], [/vinegar/, 500], [/maple syrup/, 250], [/^honey$/, 500],
  [/lemon juice|lime juice/, 250], [/^(cumin|turmeric|curry powder|garam masala|cardamom|cloves|cinnamon|chili powder|sumac|berbere|thyme|oregano|black pepper|dill)$/, 45],
  [/^(basil|cilantro|parsley|green onion)$/, 40], [/^milk$/, 1000], [/greek yogurt/, 650], [/cottage cheese/, 500], [/cheddar cheese/, 400], [/mozzarella|feta/, 200],
  [/parmesan/, 150], [/cream cheese/, 250], [/ricotta/, 475], [/sour cream/, 500], [/^butter$/, 454], [/paneer/, 250], [/cheese slice/, 250], [/coconut milk/, 400],
  [/^peanut butter$/, 500], [/^(almonds|walnuts|cashews)$/, 200], [/^peanuts$/, 400], [/granola/, 400], [/protein powder/, 900], [/^tofu$/, 400],
  [/^oats dry$/, 1000], [/flour/, 1000], [/^sugar$/, 1000], [/baking powder/, 225], [/breadcrumbs/, 425], [/cornmeal/, 500], [/^bread$/, 675], [/^tortilla$/, 480], [/^pita$/, 300]];
function pack522(name) {for (const [re, g] of PACK522) if (re.test(name)) return g; return 0}
function fitWeekToBudget516(dates = plannerPeriod(day(), 'Week'), quiet = false) {
  const budget = budgetFor516(dates);
  if (!(budget > 0)) return null;
  const week = dates[0], store = myStore517(), basket = basketPricing5328(dates, store);
  const before = basket.checkout();
  const previous = {weekPlans: S.weekPlans, coachPlans: S.coachPlans, budgetFit516: S.budgetFit516};
  const open = dates.filter(d => d >= today()).flatMap(d => mealTypes.map(type => [d, type]))
    .filter(([d, type]) => !validManualMeal5325(d, type) && shoppingSlotNeeded(d, type));
  const write = (d, type, i) => {
    const key = d + '|' + type;
    const start = plannerPeriod(d, 'Week')[0], entry = S.weekPlans?.[start];
    if (entry?.slots && key in entry.slots) {
      S.weekPlans = {...S.weekPlans, [start]: {...entry, slots: {...entry.slots, [key]: i}}};
    } else {
      S.coachPlans = {...S.coachPlans, [coachPlanKey(d, type)]: i};
    }
  };
  const cache = new Map(), partsOf = (x, type) => {const k = x.i + type; if (!cache.has(k)) cache.set(k, shoppingRecipeParts(x.r, type)); return cache.get(k)};
  const scores = new Map();
  const score = (x, type) => {
    const key = x.i + type;
    if (!scores.has(key)) scores.set(key, nutritionScore(x.r, totals(recipeItems(x.r, type, true)), type));
    return scores.get(key);
  };
  const poolsFor = () => Object.fromEntries(mealTypes.map(type => [type, picks(type)]));
  let pools = poolsFor(), widened = false;
  const bag = basket.bag;
  let total = before, steps = 0, relax = 0;
  while (total > budget && steps < 120) {
    const now = open.map(([d, type]) => [d, type, planned(d, type)]).filter(x => x[2]);
    const all = dates.flatMap(d => mealTypes.map(type => [d, type, planned(d, type)])).filter(x => x[2]);
    const repeats = ((['Meal prep', 'Strict'].includes(prefs().style) ? 3 : 2) + relax) * Math.ceil(dates.length / 7);
    const counts = new Map(), daily = new Set();
    for (const [date, , meal] of all) {
      counts.set(meal.i, (counts.get(meal.i) || 0) + 1);
      daily.add(date + '|' + meal.i);
    }
    const mains = all.filter(([, t]) => t === 'Lunch' || t === 'Dinner');
    const share = (fn, v) => mains.filter(([, , x]) => fn(x.r) === v).length / Math.max(1, mains.length);
    let best = null;
    for (const [d, type, cur] of now) {
      const pc = partsOf(cur, type), base = score(cur, type);
      for (const opt of pools[type]) {
        if (opt.i === cur.i) continue;
        const po = partsOf(opt, type);
        const saving = -checkoutDelta5328(basket, pc, po);
        if (saving < 0.01) continue;
        if ((counts.get(opt.i) || 0) >= repeats) continue;
        if (daily.has(d + '|' + opt.i)) continue;
        let penalty = Math.max(0, base - score(opt, type)) * 0.02;
        if (relax < 2 && (type === 'Lunch' || type === 'Dinner')) {
          if (protein516(opt.r) !== protein516(cur.r) && share(protein516, protein516(opt.r)) >= 0.4) penalty += 0.8;
          if (opt.r[0] !== cur.r[0] && share(r => r[0], opt.r[0]) >= 0.35) penalty += 0.4;
        }
        const value = saving / (1 + penalty);
        if (!best || value > best.value) best = {d, type, i: opt.i, value, pc, po};
      }
    }
    if (!best) {
      if (relax < 2) {relax++; continue}
      if (!widened && (prefs().pool521 || 'everyday') === 'everyday') {
        widened = true; relax = 2;
        const keep = S.prep; S.prep = {...prefs(), pool521: 'mix'};
        try {pools = poolsFor()} finally {S.prep = keep}
        continue;
      }
      break;
    }
    write(best.d, best.type, best.i);
    for (const [n, g] of Object.entries(best.pc)) bag[n] = (bag[n] || 0) - g;
    for (const [n, g] of Object.entries(best.po)) bag[n] = (bag[n] || 0) + g;
    total = basket.checkout();
    steps++;
  }
  total = bagCost516(dates);
  S.budgetFit516 = {...S.budgetFit516, [week]: {before: Math.round(before * 100) / 100, after: Math.round(total * 100) / 100, budget, at: today(), widened}};
  if (!quiet) {
    if (!save()) {
      Object.assign(S, previous);
      render();
      return null;
    }
    render();
  }
  return S.budgetFit516[week];
}

// ---- Meals actually reach the calorie goal (the old 1.6x portion cap left big goals about 700 kcal short) ----
const recipeItems522 = recipeItems;
recipeItems = function (r, type = activeMeal(), planning = false) {
  const items = recipeItems522(r, type, planning);
  if (sourcedBreakfastRecipes.has(r)) return items;
  const fixed = isQuickRecipe(recipes.indexOf(r)) && !TAGS521[r[1]];
  const t = targets(), share = {Breakfast: .25, Lunch: .30, Dinner: .35, Snack: .10}[type] || .25;
  const want = !planning && mealBudget === 'remaining' ? Math.max(0, t[0] - sum()[0]) : t[0] * share;
  const base = r[2].reduce((s, [n, g]) => {const f = foods.find(x => x[0] === n); return s + (f ? f[1] * g / 100 : 0)}, 0);
  if (!(base > 0)) return items;
  const had = fixed ? 1 : Math.max(.5, Math.min(1.6, want / base)), now = Math.max(.5, Math.min(2.2, want / base));
  return now > had + .01 ? items.map(x => ({...x, g: Math.round(x.g * now / had)})) : items;
};
// ---- 5.23: progress photos (private, on this phone only) ----
// Photos live in IndexedDB, not in the main saved data, so they cannot fill the small app storage.
const PH523 = {db: null, list: null, profile: null, loading: false, view: 'front', a: null, b: null};
function phDb523() {
  return PH523.db ? Promise.resolve(PH523.db) : new Promise((res, rej) => {
    try {
      const r = indexedDB.open('myfit-photos-v1', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos', {keyPath: 'id'});
      r.onsuccess = () => res(PH523.db = r.result);
      r.onerror = () => rej(r.error);
    } catch (e) {rej(e)}
  });
}
const phReq523 = (mode, fn) => phDb523().then(db => new Promise((res, rej) => {
  const t = db.transaction('photos', mode), q = fn(t.objectStore('photos'));
  t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error);
}));
const phAll523 = () => phReq523('readonly', s => s.getAll());
const phPut523 = p => phReq523('readwrite', s => s.put(p));
const phDel523 = id => phReq523('readwrite', s => s.delete(id));
async function phLoad523() {
  if (PH523.loading) return;
  PH523.loading = true;
  const profile = activeProfileId;
  try {
    const list = await phAll523();
    PH523.list = list.filter(p => p.profile === profile).sort((a, b) => (a.date + a.id).localeCompare(b.date + b.id));
    PH523.broken = false;
  } catch (e) {PH523.list = []; PH523.broken = true}
  PH523.profile = profile;
  PH523.loading = false;
  if (profile !== activeProfileId) {
    PH523.list = null;
    return phLoad523();
  }
}
const ph523 = () => (S.photos523 ??= {});
const phWeightOn523 = date => {
  try {const w = weighIns518().filter(x => x.date <= date); return w.length ? w.at(-1).w : +S.profile.weight || ''} catch (e) {return ''}
};
function phShrink523(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 960 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .7));
    };
    img.onerror = () => {URL.revokeObjectURL(url); rej(new Error('That file is not a photo.'))};
    img.src = url;
  });
}
const phView523 = () => {
  return PH523.view;
};
const phLabel523 = p => `${p.date.slice(5)} ${p.weight ? '· ' + Math.round(p.weight * 10) / 10 + ' lb' : ''}`.trim();
function phThumb523(p, hidden) {
  return `<button class="alt th523 ${hidden ? 'hid523' : ''}" onclick="phView523Open('${p.id}')" aria-label="Photo ${esc(p.date)}"><img src="${p.img}" alt=""><small>${esc(phLabel523(p))}</small></button>`;
}
function photosCard523() {
  const list = PH523.profile === activeProfileId ? PH523.list : null;
  if (!list) return `<section class="ph523"><h2>Photos</h2><p class="muted">Loading…</p></section>`;
  const hidden = !!ph523().hidden, v = phView523(), mine = list.filter(p => p.view === v);
  const head = `<div class="row523"><h2>Progress photos</h2><small>Private · this browser</small></div>`;
  const note = `<div class="lock523">Photos stay in this browser. Exporting an all-profiles backup includes the photos.</div>`;
  if (PH523.broken) return `<section class="ph523">${head}<p>Photo storage is unavailable in this browser.</p></section>`;
  if (!list.length) return `<section class="ph523">${head}<p style="margin:0">Add an optional starting photo to compare with a future check-in.</p>
    <button class="wide" onclick="photoAdd523()">📷 Add first photo</button>${note}</section>`;
  const first = mine[0], last = mine.at(-1), two = mine.length >= 2;
  const fig = (p, t) => p ? `<div class="fig523 ${hidden ? 'hid523' : ''}"><img src="${p.img}" alt=""><small>${esc(t + ' · ' + phLabel523(p))}</small></div>` : '';
  return `<section class="ph523">${head}
    <div class="seg523">${['front', 'side', 'back'].map(k => `<button class="${k === v ? '' : 'alt'}" onclick="PH523.view='${k}';render()">${k[0].toUpperCase() + k.slice(1)} (${list.filter(p => p.view === k).length})</button>`).join('')}</div>
    ${mine.length ? `<div class="cmp523">${two ? fig(first, 'Start') + fig(last, 'Latest') : fig(last, 'Latest') + '<div class="fig523 empty523"><span>Add another to compare</span></div>'}</div>` : `<p class="muted">No ${v} photos yet.</p>`}
    ${two && !hidden ? `<button class="wide" onclick="phCompare523()">Compare with slider</button>` : ''}
    <div class="row523" style="gap:8px"><button class="alt" style="flex:1;margin:0" onclick="photoAdd523()">📷 Add photo</button><button class="alt" style="flex:1;margin:0" onclick="ph523().hidden=!ph523().hidden;save();render()">${hidden ? 'Show photos' : 'Hide photos'}</button></div>
    ${mine.length && !hidden ? `<small class="muted">ALL ${v.toUpperCase()} PHOTOS</small><div class="thumbs523">${mine.map(p => phThumb523(p, hidden)).join('')}</div>` : ''}
    ${note}</section>`;
}
function photoAdd523() {
  const seg = ['front', 'side', 'back'].map(k => `<button class="${k === PH523.view ? '' : 'alt'}" onclick="PH523.view='${k}';photoAdd523()">${k[0].toUpperCase() + k.slice(1)}</button>`).join('');
  sheet517(`<div class="sheet522"><h2>Add a photo</h2><div class="seg523">${seg}</div>
    <p class="say522">Choose a view. For future photos, repeat the pose, lighting, camera height and distance. Wear similar clothing. You can leave your face out of the frame.</p>
    <div class="row523" style="gap:8px"><label class="btn523" style="flex:1">📷 Take photo<input type="file" accept="image/*" capture="environment" hidden onchange="photoPick523(this)"></label>
    <label class="btn523 alt" style="flex:1">Choose from gallery<input type="file" accept="image/*" hidden onchange="photoPick523(this)"></label></div>
    <div class="lock523" style="margin-top:10px">Saved in this browser. All-profiles backups include photos.</div></div>`);
}
async function photoPick523(el) {
  const f = el.files && el.files[0]; el.value = '';
  if (!f) return;
  const profile = activeProfileId, view = PH523.view, date = today();
  const weight = phWeightOn523(date);
  try {
    const img = await phShrink523(f);
    if (profile !== activeProfileId) return;
    await phPut523({id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), profile, date, view, weight, img});
    if (profile !== activeProfileId) return;
    PH523.list = null;
    await phLoad523();
    if (profile !== activeProfileId) return;
    closeSheet517();
    if (tab !== 'SetupReady') tab = 'Progress';
    render();
  } catch (e) {
    if (profile === activeProfileId) alert(e?.message || 'Could not save that photo.');
  }
}
function phView523Open(id) {
  const p = PH523.profile === activeProfileId && !ph523().hidden && (PH523.list || []).find(x => x.id === id); if (!p) return;
  sheet517(`<div class="sheet522"><h2>${esc(p.date)} · ${esc(p.view)}</h2><img class="big523" src="${p.img}" alt=""><div class="lock523">${p.weight ? esc(Math.round(p.weight * 10) / 10 + ' lb on this day') : 'No weight recorded'}</div>
    <button class="alt wide" onclick="phRemove523('${p.id}')">Delete this photo</button></div>`);
}
async function phRemove523(id) {
  if (!confirm('Delete this photo from this phone? This cannot be undone.')) return;
  await phDel523(id); PH523.list = null; await phLoad523(); closeSheet517(); render();
}
function phCompare523(a, b) {
  if (PH523.profile !== activeProfileId || ph523().hidden) return;
  const v = phView523(), mine = (PH523.list || []).filter(p => p.view === v);
  if (mine.length < 2) return;
  const pa = mine.find(p => p.id === (a || PH523.a)) || mine[0], pb = mine.find(p => p.id === (b || PH523.b)) || mine.at(-1);
  PH523.a = pa.id; PH523.b = pb.id;
  const opts = sel => mine.map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(phLabel523(p))}</option>`).join('');
  sheet517(`<div class="sheet522"><h2>Compare</h2>
    <div class="row523" style="gap:8px"><label style="flex:1">From<select onchange="phCompare523(this.value,PH523.b)">${opts(pa.id)}</select></label><label style="flex:1">To<select onchange="phCompare523(PH523.a,this.value)">${opts(pb.id)}</select></label></div>
    <div class="slider523" style="--p:50%"><img src="${pa.img}" alt=""><img class="after523" src="${pb.img}" alt=""><span class="lb523" style="left:8px">${esc(phLabel523(pa))}</span><span class="lb523" style="right:8px">${esc(phLabel523(pb))}</span><i class="bar523"></i></div>
    <input type="range" min="0" max="100" value="50" aria-label="Slide to compare" oninput="this.previousElementSibling.style.setProperty('--p',this.value+'%')">
    <div class="lock523">Compare photos taken with similar poses and lighting.</div>
    <details><summary>Coach check-in</summary>${photoCheckIn5323(pa, pb)}</details>
    <button class="alt wide" onclick="phSavePair523()">Save side-by-side image</button><small class="muted">You choose where it goes. MyFit never posts for you.</small></div>`);
}
// Use dated measurements within the selected photo interval.
function photoCheckIn5323(first, second) {
  if (first.date === second.date) return '<p>Choose photos from different days to review changes in your logs.</p>';
  const [start, end] = [first.date, second.date].sort();
  const logs = (S.measure || []).filter(m => m.date >= start && m.date <= end)
    .sort((a, b) => a.date.localeCompare(b.date));
  const metrics = [['Weight', 'lb', 0], ['Waist', 'in', 1], ['Arm', 'in', 4]];
  const rows = metrics.map(([name, unit, index]) => {
    const recorded = new Map();
    for (const log of logs) {
      const value = Number(log.v?.[index]);
      if (Number.isFinite(value) && value > 0) recorded.set(log.date, value);
    }
    if (recorded.size < 2) return '';
    const points = [...recorded], [from, initial] = points[0], [to, latest] = points.at(-1);
    const delta = Math.round((latest - initial) * 10) / 10;
    const change = delta === 0 ? 'steady' : (delta > 0 ? '+' : '−') + Math.abs(delta) + ' ' + unit;
    return `<li><b>${name}</b> · ${initial} → ${latest} ${unit} (${change}) <small>${esc(from)} to ${esc(to)}</small></li>`;
  }).filter(Boolean);
  const note = rows.length
    ? '<ul>' + rows.join('') + '</ul><p>Keep logging on separate days to see whether these changes hold.</p>'
    : '<p>Log weight, waist, or arm measurements on two different days between these photos to see a change here.</p>';
  return coachBubble517('This check-in uses your logged measurements.') + note;
}

async function phSavePair523() {
  const mine = PH523.list || [], pa = mine.find(p => p.id === PH523.a), pb = mine.find(p => p.id === PH523.b);
  if (!pa || !pb) return;
  const load = src => new Promise((r, j) => {const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = src});
  try {
    const [ia, ib] = await Promise.all([load(pa.img), load(pb.img)]), h = 720;
    const wa = Math.round(ia.width * h / ia.height), wb = Math.round(ib.width * h / ib.height);
    const c = document.createElement('canvas'); c.width = wa + wb + 8; c.height = h;
    const g = c.getContext('2d'); g.fillStyle = '#101714'; g.fillRect(0, 0, c.width, h);
    g.drawImage(ia, 0, 0, wa, h); g.drawImage(ib, wa + 8, 0, wb, h);
    g.font = 'bold 26px sans-serif'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, h - 44, c.width, 44); g.fillStyle = '#fff';
    g.fillText(phLabel523(pa), 12, h - 12); g.fillText(phLabel523(pb), wa + 20, h - 12);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)), file = new File([blob], 'myfit-progress.jpg', {type: 'image/jpeg'});
    if (navigator.canShare && navigator.canShare({files: [file]})) {try {await navigator.share({files: [file]}); return} catch (e) {if (e && e.name === 'AbortError') return}}
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'myfit-progress.jpg'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } catch (e) {alert('Could not make the image.')}
}

// Show the card in Progression
const render523a = render;
render = function () {
  render523a();
  if (tab === 'Progress') {
    if (PH523.list === null || PH523.profile !== activeProfileId) {
      if (!PH523.loading) {PH523.list = null; phLoad523().then(() => {if (tab === 'Progress') render()})}
    }
    const app = $('app');
    if (app && app.children[0] && !app.querySelector('.ph523')) app.children[0].insertAdjacentHTML('afterend', photosCard523());
  }
};

// Monthly nudge from the coach (once a month; "Never ask" is respected)
function photoDue523() {
  const s = ph523(), l = PH523.list;
  if (s.never || !l || S.setup596?.completed === false) return false;
  const t = today(), days = (a, b) => (Date.parse(a) - Date.parse(b)) / 864e5;
  if (s.snoozeUntil && t < s.snoozeUntil) return false;
  const started = S.setup596?.approved || t;
  if (!l.length) return days(t, started) >= 3;
  return days(t, l.at(-1).date) >= 28;
}
const needs523 = needs522;
needs522 = function () {return needs523() || (PH523.profile === activeProfileId && photoDue523() ? 'photo' : null)};
OPEN522.photo = [n => `Month's up${n}. Progress photo time. Front, same spot.`, n => `Photo day${n}. Front view, same spot. Go.`,
  n => `Time for a progress photo${n}. Future you will want it.`, n => `A monthly photo adds data the scale can't${n}. Ready?`,
  n => `Want to take a progress photo${n}? It takes a minute.`, n => `Photo time${n}! You will love seeing this later.`, n => `Would you like to take a progress photo${n}? Only if it feels right.`];
CHIPS522.photo = [['now', 'Take a photo'], ['later', 'Not this month'], ['never', 'Never ask']];
REPLY522.photo = {now: ['g', 'Same spot and light as last time if you can. Photos stay on your phone.'], later: ['u', 'I will ask again next month.'], never: ['u', 'I won’t ask again. You can still add photos in Progression.']};
HINT522.photo = n => `${n} has an idea`;
const actions523 = actions522;
actions522 = function (reason, key) {
  if (reason === 'photo') return key === 'now' ? [['Open Photos', 'closeSheet517();photoGo523()']] : [];
  return actions523(reason, key);
};
const chatAnswer523 = chatAnswer522;
chatAnswer522 = function (reason, key) {
  if (reason === 'photo') {
    const s = ph523();
    if (key === 'later') s.snoozeUntil = addDays518(today(), 28);
    if (key === 'never') s.never = true;
    save();
  }
  return chatAnswer523(reason, key);
};
function photoGo523() {tab = 'Progress'; render(); scrollTo(0, 0); setTimeout(photoAdd523, 250)}
phLoad523().then(() => {try {updateFab522()} catch (e) {}});

// Photos travel with the all-profiles backup
const backupAll523 = backupAll;
backupAll = async function () {
  let photos = [];
  try {photos = await phAll523()} catch (e) {}
  if (!photos.length) return backupAll523();
  const dl = downloadJSON;
  downloadJSON = (d, n) => {if (d && d.format === 'myfit-full-backup') d.photos523 = photos; dl(d, n)};
  try {backupAll523()} finally {downloadJSON = dl}
};
const restoreAll523 = restoreAll;
restoreAll = async function (el) {
  const f = el.files && el.files[0];
  if (f) {
    try {
      const x = JSON.parse(await f.text());
      if (Array.isArray(x.photos523)) for (const p of x.photos523) if (p && p.id && typeof p.img === 'string' && p.img.startsWith('data:image/')) await phPut523(p);
    } catch (e) {}
  }
  return restoreAll523(el);
};
const dataBackupPanel523 = dataBackupPanel;
dataBackupPanel = function () {return dataBackupPanel523().replace('with food, workouts, measurements and settings.', 'with food, workouts, measurements, settings and progress photos.')};

document.head.insertAdjacentHTML('beforeend', `<style>
.ph523{display:grid;gap:10px}.ph523 h2{margin:0}.row523{display:flex;justify-content:space-between;align-items:center;gap:8px}
.seg523{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.seg523 button{margin:0;min-height:0;padding:10px 4px}
.cmp523{display:grid;grid-template-columns:1fr 1fr;gap:6px}.fig523{aspect-ratio:3/4;border-radius:14px;overflow:hidden;position:relative;background:#16211b}
.fig523 img,.th523 img{width:100%;height:100%;object-fit:cover;display:block}.fig523 small,.th523 small{position:absolute;left:6px;top:6px;background:rgba(0,0,0,.6);padding:3px 8px;border-radius:999px;color:#fff;font-weight:700;font-size:12px}
.empty523{display:flex;align-items:center;justify-content:center;color:#9fb3a5;text-align:center;padding:8px}
.thumbs523{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.th523{aspect-ratio:3/4;padding:0!important;margin:0!important;position:relative;overflow:hidden;border-radius:10px;min-height:0}.th523 small{font-size:10px;top:4px;left:4px;padding:2px 6px}
.hid523 img{filter:blur(22px) brightness(.7)}.lock523{font-size:13px;color:#a5c9a0;background:#14211a;border:1px dashed #3d5a46;border-radius:12px;padding:8px 11px}
.btn523{display:flex;align-items:center;justify-content:center;text-align:center;background:#a5ef91;color:#0d1a10;border-radius:14px;padding:12px 8px;font-weight:800;cursor:pointer}.btn523.alt{background:#304238;color:#e6efe8}
.big523{width:100%;max-height:60vh;object-fit:contain;border-radius:12px;background:#16211b;margin:8px 0}
.slider523{position:relative;aspect-ratio:3/4;border-radius:16px;overflow:hidden;background:#16211b;margin:10px 0 6px}.slider523 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.slider523 .after523{clip-path:inset(0 0 0 var(--p))}.slider523 .bar523{position:absolute;top:0;bottom:0;left:var(--p);width:3px;background:#a5ef91}
.lb523{position:absolute;top:8px;background:rgba(0,0,0,.6);padding:3px 9px;border-radius:999px;font-weight:700;font-size:12px;color:#fff}
.sheet522 input[type=range]{width:100%;margin:6px 0 10px}
</style>`);

// ---- 5.24: simpler Profile (a list home, one page at a time, back arrow) ----
let viewOverview524 = false;
const PROFTABS524 = ['Profile', 'Goals', 'Progress', 'Gym', 'Data', 'Help', 'Profiles'];
const back524 = (label, fn) => `<button class="back524" onclick="${fn}">‹ ${label}</button>`;
function version524() {return (document.querySelector('header small')?.textContent.match(/\d+\.\d+\.\d+/) || [''])[0]}
function backupLine524() {
  let at = null; try {at = localStorage.getItem('myfit-last-backup')} catch (_) {}
  if (!at) return 'No backup yet';
  const d = Math.floor((Date.now() - new Date(at)) / 864e5);
  return d > 0 ? `Last backup ${d} day${d === 1 ? '' : 's'} ago` : 'Backed up today';
}
let profilePhotoRequest = 0;
function profilePhotoSource(profile) {
  const photo = profile.profilePhoto;
  return typeof photo === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(photo) ? photo : '';
}
async function setProfilePhoto(input) {
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  const request = ++profilePhotoRequest, state = S, profileId = activeProfileId;
  const isCurrent = () => request === profilePhotoRequest && S === state && activeProfileId === profileId;
  const url = URL.createObjectURL(file);
  let photo;
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    if (!side) throw new Error('Empty image');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(side, 256);
    const context = canvas.getContext('2d');
    context.fillStyle = '#243630';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2,
      side, side, 0, 0, canvas.width, canvas.height);
    photo = canvas.toDataURL('image/jpeg', 0.85);
    if (!profilePhotoSource({profilePhoto:photo})) throw new Error('Image conversion failed');
  } catch (_) {
    if (isCurrent()) alert('This photo could not be opened. Try a JPEG, PNG or WebP image.');
    return;
  } finally {
    URL.revokeObjectURL(url);
  }
  if (isCurrent() && saveProfile({...S.profile,profilePhoto:photo})) render();
}
function removeProfilePhoto() {
  ++profilePhotoRequest;
  const profile = {...S.profile};
  delete profile.profilePhoto;
  if (saveProfile(profile)) render();
}
function profileHome524() {
  const i = activeCoach(), j = avatarChoice(coachPrefs(), i), t = targets(), g = goal518?.() || {}, label = goals[S.profile.goal] || 'Your goal';
  const photo = profilePhotoSource(S.profile);
  const row = (title, sub, fn) => `<button onclick="${fn}"><div>${title}${sub ? `<span>${esc(sub)}</span>` : ''}</div></button>`;
  return `<div class="ph524"><section class="who524" onclick="viewOverview524=true;render()" role="button" tabindex="0"><span class="face517" aria-hidden="true">${photo ? `<img src="${photo}" alt="">` : `<svg viewBox="0 0 48 48" width="100%" height="100%" focusable="false"><rect width="48" height="48" rx="10" fill="#243630"/><circle cx="24" cy="17" r="7" fill="#a8c1b5"/><path d="M10 40a14 14 0 0 1 28 0Z" fill="#a8c1b5"/></svg>`}</span>
      <span><b>${esc(S.profile.name || 'You')}</b><small>Goal: ${esc(label)}${g.weeks ? ' · ' + g.weeks + ' weeks' : ''}</small><small>${S.profile.height} cm · ${S.profile.weight} lb</small></span><i>›</i></section>
    <input id="profilePhotoInput" type="file" accept="image/*" hidden onchange="setProfilePhoto(this)">
    <div class="list524">${row(photo ? 'Change profile photo' : 'Add profile photo', '', "document.getElementById('profilePhotoInput').click()")}
      ${photo ? row('Remove profile photo', '', 'removeProfilePhoto()') : ''}
      ${row('Goals &amp; targets', `${Math.round(t[0]).toLocaleString()} kcal · ${Math.round(t[1])} g protein · ${(waterGoal() / 1000).toFixed(1).replace('.0', '')} L water`, "profileSection598('Goals')")}
      ${row('Progress', 'Weight, photos, strength, measurements', "profileSection598('Progress')")}
      ${row('My Gym', 'Equipment and movement limits', "profileSection598('Gym')")}
      ${row('My coach', coachName514(i, j).split(' ')[0] + ' · change coach or look', 'openCoachAppearance()')}
      ${row('Data &amp; backup', backupLine524(), "profileSection598('Data')")}
      ${row('Help &amp; tours', 'Guides and the welcome tour', "profileSection598('Help')")}
      ${row('Switch profile', '', "profileSection598('Profiles')")}</div>
    <div class="upd524"><span>MyFit ${esc(version524())}</span><a onclick="checkUpdate()">Check for updates</a></div></div>`;
}
const sectionBy524 = (app, re) => [...app.children].find(e => e.tagName === 'SECTION' && re.test((e.querySelector('h2,h3')?.textContent || e.textContent.slice(0, 60))));
const render524 = render;
render = function () {
  render524();
  const upd = document.querySelector('.profile-header-actions button[onclick="checkUpdate()"]'); if (upd) upd.style.display = 'none';
  const acts = document.querySelector('.profile-header-actions'); if (acts) acts.style.display = PROFTABS524.includes(tab) ? 'none' : '';
  document.querySelectorAll('button[onclick="openCoachAppearance()"]').forEach(b => {if (/appearance/i.test(b.textContent)) b.textContent = 'Change coach'});
  if (tab !== 'Profile') viewOverview524 = false;
  if (!PROFTABS524.includes(tab)) return;
  const app = $('app'), nav = app.children[0];
  if (tab === 'Profile' && !edit597 && !viewOverview524) {
    [...app.children].forEach(e => {if (!e.classList.contains('orientation-shell')) e.remove()});
    app.insertAdjacentHTML('beforeend', profileHome524());
    return;
  }
  // Sub pages: a back arrow replaces the seven-button menu
  const menu = [...app.children].find(e => e.tagName === 'SECTION' && /My fitness profile/.test(e.textContent.slice(0, 40)));
  if (menu) menu.outerHTML = back524('Profile', tab === 'Profile' ? 'edit597=false;viewOverview524=false;render()' : "profileSection598('Profile')");
  if (tab === 'Goals') {
    const s1 = sectionBy524(app, /Daily nutrition goals/), s2 = sectionBy524(app, /Weekly training/), s3 = sectionBy524(app, /Daily hydration goal/);
    if (s1 && s2 && s3) {
      s1.querySelector('h3').textContent = 'Your daily targets';
      const fat = [...s1.querySelectorAll('.line')].find(l => /Fat/.test(l.textContent));
      fat && fat.querySelector('span') && (fat.querySelector('span').textContent = `Fat (saturated limit ${satLimit521()} g)`);
      for (const s of [s2, s3]) {const h = s.querySelector('h3'); h && h.remove(); s.querySelector('p.muted') && 0; [...s.childNodes].forEach(n => s1.append(n)); s.remove()}
    }
  }
  if (tab === 'Progress') {
    const body = sectionBy524(app, /Body trend/), photos = app.querySelector('.ph523'), under = sectionBy524(app, /Understanding your progress/);
    const strip = [...app.children].find(e => e.tagName === 'DIV' && /Change coach|Your coach/.test(e.textContent) && e.querySelector('button'));
    if (strip) {const next = strip.nextElementSibling; strip.remove(); if (next && next.tagName === 'SECTION' && !next.querySelector('h2,h3')) next.remove()}
    const back = app.querySelector('.back524');
    if (back && body) back.after(body);
    if (body && photos) body.after(photos);
    if (under) {
      const d = document.createElement('details'); d.className = 'tip524'; d.innerHTML = '<summary>How progress is measured</summary>' + under.innerHTML; under.replaceWith(d);
    }
    [...app.children].forEach(e => {if (e.tagName === 'BUTTON' && /^Data & backup$/.test(e.textContent.trim())) e.remove()});
  }
};
document.head.insertAdjacentHTML('beforeend', `<style>
.back524{display:inline-flex;align-items:center;background:transparent!important;color:#a5ef91!important;border:0!important;padding:6px 0!important;margin:4px 0 4px!important;width:auto;min-height:0;font-weight:800;font-size:16px}
.ph524{display:grid;gap:12px}.who524{display:flex;gap:12px;align-items:center;background:#1b2721;border:1px solid #304238;border-radius:18px;padding:14px;cursor:pointer}
.who524 .face517{width:58px;height:58px;flex:none}.who524 b{font-size:20px;display:block}.who524 small{display:block;color:#9fb3a5}.who524 i{margin-left:auto;font-style:normal;color:#9fb3a5;font-size:22px}
.list524{background:#1b2721;border:1px solid #304238;border-radius:16px;overflow:hidden}
.list524 button{display:flex;align-items:center;text-align:left;width:100%;background:transparent!important;color:#e6efe8!important;border:0!important;border-radius:0!important;border-bottom:1px solid #2a3a31!important;margin:0!important;padding:15px 14px!important;min-height:0;font-weight:700;font-size:17px}
.list524 button:last-child{border-bottom:0!important}.list524 button:after{content:'›';margin-left:auto;color:#9fb3a5;font-size:22px}
.list524 button div{display:grid;gap:2px}.list524 button span{color:#9fb3a5;font-weight:500;font-size:13px}
.upd524{display:flex;justify-content:space-between;align-items:center;color:#9fb3a5;font-size:13px;padding:2px 4px}.upd524 a{color:#a5ef91;text-decoration:underline;cursor:pointer}
.tip524{background:#18221d;border:1px solid #304238;border-radius:16px;padding:10px 12px;margin-top:10px}.tip524>summary{font-weight:700;color:#c9d6cc;cursor:pointer}
</style>`);

// ---- 5.25: grocery prices from Statistics Canada (table 18-10-0245, monthly average retail prices) ----
// SC525 (month + prices by region, in dollars per kg of the form each recipe uses) is added at build time.
const SC_LABEL525 = new Date(SC525.month + '-15T12:00:00').toLocaleDateString('en-CA', {month: 'long', year: 'numeric'});
function region525() {const r = prefs().region525; return SC525.regions[r] ? r : 'Canada'}
const estAdj525 = 1.1; // my older estimates ran about 10% under Statistics Canada's prices on the foods both cover
Object.assign(prices516, {pancake: 6, perogies: 8});
const price516_525 = price516;
price516 = function (name) {
  const m = SC525.regions[region525()]?.[name] ?? SC525.regions.Canada[name];
  if (m != null) return m;
  return price516_525(name) * estAdj525;
};
function priceSource525(name) {return (SC525.regions[region525()]?.[name] ?? SC525.regions.Canada[name]) != null}
const priceSheet525 = priceSheet517;
priceSheet517 = function (name, note = '') {
  priceSheet525(name, note);
  const sheet = $('sheet517'), small = sheet && sheet.querySelector('small');
  if (small) small.insertAdjacentHTML('afterend', `<small class="src525">${priceSource525(name) ? 'Source: Statistics Canada average for ' + esc(region525()) + ', ' + esc(SC_LABEL525) : 'My estimate (no Statistics Canada price for this one). Type your real price to replace it.'}</small>`);
};
const prepControls525 = prepControls;
prepControls = function () {
  const r = region525(), opt = Object.keys(SC525.regions).map(g => `<option ${g === r ? 'selected' : ''}>${esc(g)}</option>`).join('');
  return prepControls525().replace('<small>For allergies or celiac disease,', `<label>Price region<select onchange="prepSet('region525',this.value);fitWeekToBudget516(plannerPeriod(day(),'Week'))">${opt}</select></label><small>Grocery prices come from Statistics Canada’s ${esc(SC_LABEL525)} averages for this region. Your own saved prices still win.</small><small>For allergies or celiac disease,`);
};
document.head.insertAdjacentHTML('beforeend', '<style>.src525{display:block;color:#a5c9a0;margin-top:2px}</style>');

// ---- 5.26: diets, coach diet recommendation with cost, monthly budget, eating window
const MEAT526 = /chicken|beef|pork|turkey|bacon|ham\b|sausage|steak|ground|salmon|tuna|cod\b|fish|shrimp|lamb|hot dog|meat|tilapia|crab|oxtail|ribs|jerk|saltfish|donair|shawarma|patty|burger|poutine|pulled|goat|duck|wings|brisket|biryani|butter chicken|fajita|taco|burrito|sardine|haddock|anchov/i;
const ANIMAL526 = /egg|milk|cheese|cheddar|mozzarella|parmesan|feta|ricotta|paneer|butter|yogurt|yoghurt|cream|cottage|mayonnaise|honey|whey|protein powder|ghee|pancake|bagel|lasagna|macaroni|pizza/i;
const RED526 = /beef|pork|bacon|ham\b|sausage|hot dog|steak|lamb|donair|burger|patty|poutine|pulled|smoked meat|brisket|oxtail|ribs|goat/i;
const share526 = new Map();
function shares526(r) {
  let s = share526.get(r[1]);
  if (!s) {
    let k = 0, p = 0, c = 0, f = 0;
    for (const [n, g] of r[2]) {const x = foods.find(y => y[0] === n); if (!x) continue; k += x[1] * g / 100; p += x[2] * g * 4 / 100; c += x[3] * g * 4 / 100; f += x[4] * g * 9 / 100}
    const t = Math.max(1, p + c + f); s = {p: p / t, c: c / t, f: f / t}; share526.set(r[1], s);
  }
  return s;
}
const DIETS526 = {
  balanced: ['Balanced', 'A bit of everything. No restrictions.', () => true],
  protein: ['High protein', 'Protein at every meal to keep muscle and stay full.', r => shares526(r).p >= .27, {p: .35, f: .28}],
  lowcarb: ['Low carb', 'Fewer starches and sugars, more protein and fat.', r => shares526(r).c <= .38, {p: .30, f: .40}],
  keto: ['Keto', 'Very few carbs, mostly fat. Strict and often pricier.', r => shares526(r).c <= .20, {p: .25, f: .67}],
  mediterranean: ['Mediterranean', 'Vegetables, fish, olive oil and whole grains. Little red meat.', r => !r[2].some(([n]) => RED526.test(n))],
  vegetarian: ['Vegetarian', 'No meat or fish. Eggs and dairy are fine.', r => !r[2].some(([n]) => MEAT526.test(n))],
  vegan: ['Vegan', 'No animal products at all.', r => !r[2].some(([n]) => MEAT526.test(n) || ANIMAL526.test(n))]
};
function diet526() {return DIETS526[prefs().diet526] ? prefs().diet526 : 'balanced'}
const recipeAllowed526 = recipeAllowed;
recipeAllowed = function (recipe) {
  if (!recipeAllowed526(recipe)) return false;
  const d = diet526();
  return d === 'balanced' || DIETS526[d][2](recipe);
};
const targets526 = targets;
targets = function () {
  const t = targets526(), sp = DIETS526[diet526()][3];
  if (!sp) return t;
  const k = t[0], w = S.profile.weight / 2.20462, p = Math.min(Math.round(k * sp.p / 4), Math.round(w * 2.4) + 60), f = Math.round(k * sp.f / 9);
  return [k, p, Math.max(0, Math.round((k - p * 4 - f * 9) / 4)), f];
};

// Cost of a normal week under a diet (not squeezed to the budget), cached
const dcost526 = {};
function dietCost526(key) {
  let dates = plannerPeriod(today(), 'Week');
  if (dates.filter(d => d >= today()).length < 5) dates = plannerPeriod(new Date(Date.parse(today() + 'T12:00:00Z') + 7 * 864e5).toISOString().slice(0, 10), 'Week');
  const ck = [key, dates[0], region525(), prefs().pool521, prefs().eat522, Math.round(targets526()[0] / 50), budgetWeekly526()].join('|');
  if (dcost526[ck] != null) return dcost526[ck];
  const keep = JSON.stringify([S.prep, S.plan, S.weekPlans?.[dates[0]], S.coachPlans, S.budgetFit516]);
  const before = prefs().diet526;
  let cost = null;
  try {
    S.prep = {...prefs(), diet526: key, budget: Math.max(1, Math.round(budgetWeekly526() * 0.7))};
    S.plan = {};
    (S.weekPlans ??= {})[dates[0]] = {theme: 'Mixed cuisines', slots: buildThemedWeekSlots(dates, 'Mixed cuisines')};
    if (budgetWeekly526() > 0) fitWeekToBudget516(dates, true);
    cost = Math.round(listTotal517(dates, null).all);
  } catch (e) {cost = null}
  const [pr, pl, wp, cp, bf] = JSON.parse(keep);
  S.prep = pr; S.plan = pl; S.coachPlans = cp;
  if (wp === undefined) delete S.weekPlans[dates[0]]; else S.weekPlans[dates[0]] = wp;
  if (bf === undefined) delete S.budgetFit516; else S.budgetFit516 = bf;
  return dcost526[ck] = cost;
}
const monthly526 = w => Math.round(w * 52 / 12);

// What each coach style recommends. [diet for each goal]
const REC526 = {
  cut: ['protein', 'protein', 'protein', 'protein', 'protein', 'mediterranean', 'mediterranean'],
  recomp: ['protein', 'protein', 'protein', 'protein', 'protein', 'mediterranean', 'mediterranean'],
  bulk: ['protein', 'protein', 'protein', 'protein', 'protein', 'balanced', 'balanced'],
  maintain: ['protein', 'balanced', 'protein', 'mediterranean', 'balanced', 'mediterranean', 'mediterranean'],
  mobility: ['protein', 'balanced', 'mediterranean', 'mediterranean', 'balanced', 'mediterranean', 'mediterranean']
};
const WHY526 = {cut: 'to lose fat and keep your muscle', recomp: 'to build muscle while the fat comes off', bulk: 'to build muscle', maintain: 'to hold what you have built', mobility: 'to keep your energy up for moving well'};
const SAY526 = [ // style: (diet, why) => text
  (d, w) => `${w[0].toUpperCase() + w.slice(1)}? Then we eat. I'm putting you on ${d}. No excuses, just food that works.`,
  (d, w) => `Listen up. For your goal, ${w}, the order is ${d}. Stick to it.`,
  (d, w) => `For your goal, ${w}, I'd run ${d}. It's what I'd do in your seat.`,
  (d, w) => `The evidence points to ${d} for this goal, ${w}. It's the best fit for your numbers.`,
  (d, w) => `For your goal, ${w}, I recommend ${d}. It's simple to follow and it works.`,
  (d, w) => `You've got this! I think ${d} is perfect ${w}. Let's do it together!`,
  (d, w) => `Slow and steady lasts. I'd suggest ${d} ${w}. It's easy to keep up.`
];
function budgetWeekly526() {return +prefs().budget || 0}
function recommend526() {
  const g = REC526[S.profile.goal] ? S.profile.goal : 'maintain', i = activeCoach();
  const first = REC526[g][i], bud = budgetWeekly526();
  const order = [first, ...['mediterranean', 'balanced', 'vegetarian'].filter(x => x !== first)];
  const cost = {}; let fits = null;
  for (const k of order) {cost[k] = dietCost526(k); if (bud <= 0 || (cost[k] != null && cost[k] <= bud + 0.5)) {fits = k; break}}
  const over = bud > 0 && !(cost[first] != null && cost[first] <= bud + 0.5);
  return {first, g, i, cost, alt: over ? fits || Object.keys(cost).filter(k => cost[k] != null).sort((a, b) => cost[a] - cost[b])[0] : null, over};
}
function dietCard526(r) {
  const i = r.i, j = avatarChoice(coachPrefs(), i), d = DIETS526[r.first][0], bud = budgetWeekly526();
  let say = SAY526[i](d, WHY526[r.g]);
  if (r.over) say += ` ${d} is out of your budget: even the cheapest version runs about $${r.cost[r.first]} a week ($${monthly526(r.cost[r.first])} a month) against your $${bud}. ${r.alt && r.alt !== r.first && r.cost[r.alt] <= bud + .5 ? `The closest that fits is ${DIETS526[r.alt][0]}, about $${r.cost[r.alt]} a week.` : `Nothing fits $${bud} a week yet, so raising it would help.`}`;
  else if (bud > 0) say += ` From about $${r.cost[r.first]} a week. That fits your $${bud}.`;
  const use = r.over && r.alt && r.cost[r.alt] <= bud + .5 ? r.alt : r.first;
  return `<div class="chat522"><div class="msg522">${esc(say)}</div></div><div class="chips522"><button onclick="dietSet526('${use}')">Use ${esc(DIETS526[use][0])}</button>${r.over ? `<button class="alt" onclick="dietSet526('${r.first}')">Use ${esc(d)} anyway</button>` : ''}</div>`;
}
function dietSheet526(ready) {
  if (!ready) {
    chatShell522('<div class="chat522"><div class="msg522">Let me work out what each diet would cost you this week…</div></div>');
    return setTimeout(() => dietSheet526(true), 60);
  }
  const cur = diet526(), bud = budgetWeekly526(), r = recommend526(), i = r.i, j = avatarChoice(coachPrefs(), i);
  const known = k => r.cost[k] ?? dietCost526Cached(k);
  const rows = Object.entries(DIETS526).map(([k, [t, d]]) => {
    const c = known(k);
    const over = bud > 0 && c != null && c > bud + .5;
    return `<button class="tile522 ${k === cur ? 'on' : ''}" onclick="dietSet526('${k}')"><b>${esc(t)}${c != null ? ` <em class="${over ? 'over526' : ''}">· $${c}/wk${over ? ' · over budget' : ''}</em>` : ''}</b><span>${esc(d)}</span></button>`;
  }).join('');
  const f = prefs().fast526 || '';
  sheet517(`<div class="sheet522"><div class="askhead517"><span class="face517">${avatarArt(i, j)}</span><span><b>${esc(first522())}</b><small>suggests a diet</small></span></div>
    ${dietCard526(r)}<h3 class="h526">All diets</h3>${rows}<div class="chips522"><button class="alt" onclick="dietCosts526()">Work out the cost of every diet</button></div>
    <h3 class="h526">Eating window</h3><p class="say522">Fasting changes when you eat. Pick one and the coach reminds you of your window. The meal plan itself is unchanged.</p>
    <div class="chips522">${[['', 'Off'], ['16:8', '16:8 · 12–8 pm'], ['18:6', '18:6 · 1–7 pm']].map(([k, t]) => `<button class="${k === f ? '' : 'alt'}" onclick="fastSet526('${k}')">${t}</button>`).join('')}</div>
    <small class="say522">Costs are the cheapest realistic week, for ${Math.round(targets526()[0]).toLocaleString()} kcal at ${esc(region525())} prices.</small></div>`);
}
function dietCost526Cached(k) {
  const dates = plannerPeriod(today(), 'Week'), d2 = dates.filter(d => d >= today()).length < 5 ? plannerPeriod(new Date(Date.parse(today() + 'T12:00:00Z') + 7 * 864e5).toISOString().slice(0, 10), 'Week') : dates;
  return dcost526[[k, d2[0], region525(), prefs().pool521, prefs().eat522, Math.round(targets526()[0] / 50), budgetWeekly526()].join('|')];
}
function dietCosts526() {
  const todo = Object.keys(DIETS526).filter(k => dietCost526Cached(k) == null);
  if (!todo.length) return dietSheet526(true);
  chatShell522(`<div class="chat522"><div class="msg522">Working out ${todo.length} more diet${todo.length === 1 ? '' : 's'}… this can take a moment.</div></div>`);
  const next = () => {const k = todo.shift(); if (!k) return dietSheet526(true); dietCost526(k); setTimeout(next, 30)};
  setTimeout(next, 60);
}
function fastSet526(k) {S.prep = {...prefs(), fast526: k}; save(); dietSheet526(true); render()}
function dietSet526(k) {
  S.prep = {...prefs(), diet526: k, dietSeen526: 1};
  S.plan = {};
  const dates = plannerPeriod(today(), 'Week');
  (S.weekPlans ??= {})[dates[0]] = {theme: 'Mixed cuisines', slots: buildThemedWeekSlots(dates, 'Mixed cuisines')};
  save(); regenerateWeek(); closeSheet517(); render();
}
function fastLine526() {
  const f = prefs().fast526; if (!f) return '';
  const [a, b] = f === '16:8' ? [12, 20] : [13, 19], h = new Date().getHours() + new Date().getMinutes() / 60;
  const open = h >= a && h < b;
  return `<small class="fast526">Eating window ${a % 12 || 12}${a < 12 ? 'am' : 'pm'}–${b % 12 || 12}pm · ${open ? `open, closes at ${b % 12 || 12}pm` : h < a ? `opens at ${a % 12 || 12}pm` : 'closed until tomorrow'}</small>`;
}
const dietRow526 = () => `<section class="eat522"><span>Diet · <b>${esc(DIETS526[diet526()][0])}</b>${fastLine526()}</span><button class="alt" onclick="dietSheet526()">${prefs().dietSeen526 ? 'Change' : 'Coach pick'}</button></section>`;
const mealsView526 = mealsView517;
mealsView517 = function () {
  const h = mealsView526(), i = h.indexOf('</section>'), eat = h.startsWith('<section class="eat522"') && i > 0;
  return eat ? h.slice(0, i + 10) + dietRow526() + h.slice(i + 10) : dietRow526() + h;
};

// Weekly or monthly budget
const prepControls526 = prepControls;
prepControls = function () {
  const html = prepControls526(), p = prefs(), mon = p.budgetMode526 === 'month', wk = +p.budget || 0;
  const label = /<label>Weekly budget \(CAD, personal target\)<input[^>]*><\/label>/;
  const mv = p.budgetMonth526 ?? monthly526(wk);
  const ctl = `<label>Budget period<select onchange="prepSet('budgetMode526',this.value)"><option value="week" ${mon ? '' : 'selected'}>Weekly</option><option value="month" ${mon ? 'selected' : ''}>Monthly</option></select></label>
    <label>${mon ? 'Monthly' : 'Weekly'} budget (CAD)<input type="number" min="0" value="${mon ? mv : wk}" onchange="${mon ? `prepSet('budgetMonth526',Math.max(0,+this.value||0));prepSet('budget',Math.round(Math.max(0,+this.value||0)*12/52));` : `prepSet('budgetMonth526',Math.round(Math.max(0,+this.value||0)*52/12));prepSet('budget',Math.max(0,+this.value||0));`}fitWeekToBudget516(plannerPeriod(day(),'Week'))"></label>
    <small>${mon ? `That is about $${wk} a week.` : `That is about $${monthly526(wk)} a month.`}</small>`;
  return label.test(html) ? html.replace(label, ctl) : html;
};
document.head.insertAdjacentHTML('beforeend', `<style>.h526{margin:14px 0 4px;font-size:15px;color:#a5ef91}.over526{color:#ffb85c;font-style:normal;font-weight:600}.tile522 em{font-style:normal;font-weight:600;color:#9fb3a5;font-size:13px}.fast526{display:block;color:#9fb3a5}</style>`);

// ---- 5.27: typed coach chat + push reminders ----
// Typed chat: matches your words to things the app can do. Everything happens on the phone.
const INTENTS527 = [
  ['medical', /creatine|supplement|medicat|pill|diagnos|doctor|disease|diabet|pregnan|blood pressure|cholesterol|steroid|anxiety|depress/i],
  ['hurt', /\b(hurt|hurts|pain|injur|sprain|strain|pulled|sore back|knee|shoulder pain|dizzy|faint|chest|sick|ill|fever|flu)\b/i],
  ['busy', /(\b15\b|fifteen|\b20\b|twenty)\s*(min|minutes)|short on time|no time|slammed|swamped|busy|rushed|in a hurry|quick/i],
  ['tired', /tired|exhaust|no energy|drained|wiped|sleepy|slept (badly|bad|poorly)|burn(ed|t) out/i],
  ['missed', /skip|missed|didn.?t (work ?out|train|go)|no workout|lazy|fell off|off track/i],
  ['diet', /\b(diet|keto|vegan|vegetarian|low.?carb|high.?protein|mediterranean|fasting|intermittent|eating window|16:8|18:6)\b/i],
  ['budget', /budget|expensive|too much money|cheap|afford|cost|price|spend|broke/i],
  ['groceries', /grocer|shopping|buy|store|flyer|what do i need/i],
  ['swap', /swap|change|replace|different|something else|don.?t (like|want)|hate|instead/i],
  ['eat', /what (should|can) i (eat|have)|hungry|snack|eat now|eat next|what.s for (lunch|dinner|breakfast)|craving|starving/i],
  ['log', /\blog\b|i (ate|had)|just ate|record (a )?meal/i],
  ['weight', /weigh|scale|\bkg\b|\blbs?\b|body fat|measure/i],
  ['left', /calories? left|protein left|macros|how many calories|how am i doing|progress today|status/i],
  ['workout', /workout|train|gym|exercise|session|lift|today.?s plan/i],
  ['water', /water|hydrat|thirst/i],
  ['hi', /^(hi|hey|hello|yo|good (morning|afternoon|evening)|thanks|thank you|ok|okay|cool)\b/i]
];
const TXT527 = { // base replies; [lead index] 0 understand, 1 push, 2 praise
  busy: [0, 'Do the quick version today: a 15-minute meal and the 20-minute workout. It still counts.'],
  tired: [0, 'Keep it light today: a short easy session or a walk, and get to bed early.'],
  missed: [1, 'It happens. Do not stack guilt on it. Do today’s session, or at least the short one.'],
  hurt: [0, 'Skip the hard work today. If pain, dizziness or illness lasts, please see a clinician.'],
  medical: [-1, 'That one is outside what I can answer here. A doctor or dietitian is the right person to ask.'],
  hi: [-1, 'Good to hear from you. What do you need?'],
  water: [1, 'Aim for about 2 litres. Add a glass now and keep a bottle close.'],
  weight: [0, 'Log it in Progress, ideally same time of day, once a week is enough.'],
  swap: [0, 'Pick a different meal for any slot in Planner. It updates your groceries and budget.'],
  budget: [0, 'I can swap some meals for cheaper ones and keep the variety.'],
  groceries: [0, 'Your list is built from this week’s meals.'],
  diet: [0, 'Your diet and eating window are one tap away.'],
  workout: [1, 'Here is today’s plan.'],
  eat: [0, 'Here is what fits what you have left today.'],
  log: [0, 'Log it now so today’s numbers are right.'],
  left: [0, 'Here is where you are today.']
};
const FALL527 = ['I did not catch that. Here is what I can do right now:'];
const chatLog527 = [];
function intent527(q) {
  q = String(q || '').trim().slice(0, 200);
  for (const [k, re] of INTENTS527) if (re.test(q)) return k;
  return null;
}
function acts527(k) {
  const go = s => `closeSheet517();${s}`;
  const W = go("openMainTab('Workout')");
  const A = {
    busy: [['Turn on Busy day mode', "busy522(true);closeSheet517()"], ['Quick meal ideas', "askAnswer517('eat')"]],
    tired: [['Do the 20-minute version', "busy522(true);closeSheet517();dashboardStart()"], ['Count today as rest', `(S.skip522??={})['${today()}']=1;save();closeSheet517();render()`]],
    missed: [['Start today’s workout', go('dashboardStart()')], ['See my week', go("tab='Planner';plannerArea='Workouts';plannerDate=today();render();scrollTo(0,0)")]],
    hurt: [['Count today as rest', `(S.skip522??={})['${today()}']=1;save();closeSheet517();render()`]],
    swap: [['Open my meals', go("tab='Planner';plannerArea='Meals';plannerTab='Calendar';plannerRange='Day';plannerDate=today();render();scrollTo(0,0)")]],
    budget: [['Cut my grocery cost', "askAnswer517('budget')"], ['Change my budget', go("tab='Planner';plannerArea='Meals';render();scrollTo(0,0)")]],
    groceries: [['Open my list', go("tab='Planner';plannerArea='Meals';plannerTab='Groceries';groceryRange='Week';plannerDate=today();render();scrollTo(0,0)")]],
    diet: [['Diets and eating window', 'dietSheet526()']],
    workout: [['Start workout', go('dashboardStart()')], ['Open Workout', W]],
    eat: [['Show meal ideas', "askAnswer517('eat')"]],
    log: [['Log a meal', go('dashboardFoodMenu()')]],
    weight: [['Log my weight', go("tab='Progress';render();scrollTo(0,0)")]],
    left: [], water: [], hi: [], medical: []
  };
  return A[k] || [];
}
function status527() {
  const t = targets(), a = sum();
  return `You have about ${Math.max(0, Math.round(t[0] - a[0]))} kcal and ${Math.max(0, Math.round(t[1] - a[1]))} g protein left today.`;
}
function reply527(q) {
  const k = intent527(q), i = activeCoach();
  if (!k) return {k: null, text: FALL527[0], chips: true};
  const c = coach522(); (c.mem.typed ??= {})[k] = ((c.mem.typed || {})[k] || 0) + 1; save();
  let [lead, base] = TXT527[k];
  if (k === 'left') base = status527();
  if (k === 'workout') {
    const w = schedule()[(new Date().getDay() + 6) % 7];
    base = w === 'rest' ? 'Today is a recovery day. Walk, stretch and hydrate.' : `Today is ${names[w]}, about ${sessionMinutes516() || 45} minutes.`;
  }
  if (k === 'eat') base = status527() + ' ' + base;
  if (k === 'budget') {
    const d = plannerPeriod(today(), 'Week'), b = budgetFor516(d);
    base = b > 0 ? `This week's plan is about $${Math.round(listTotal517(d, myStore517()).left)} against your $${Math.round(b)}. ` + base : 'You have not set a budget yet. Set one in Planner and I will plan around it.';
  }
  return {k, text: (lead < 0 ? '' : LEAD522[i][lead] + ' ') + base, chips: false};
}
const CHIPSET527 = [['Today’s meals', "askAnswer517('eat')"], ['Change my workout', "closeSheet517();openMainTab('Workout')"], ['Log a meal', 'closeSheet517();dashboardFoodMenu()'], ['Budget check', "chatQuick527('budget')"]];
function chatBody527(msgs, acts, chips) {
  return `<div class="chat522">${msgs.map(([me, t]) => `<div class="msg522 ${me ? 'me522' : ''}">${esc(t)}</div>`).join('')}</div>
    ${acts.length ? `<div class="chips522">${acts.map(([t, f]) => `<button class="alt" onclick="${esc(f)}">${esc(t)}</button>`).join('')}</div>` : ''}
    ${chips ? `<div class="chips522">${CHIPSET527.map(([t, f]) => `<button class="alt" onclick="${esc(f)}">${esc(t)}</button>`).join('')}</div>` : ''}`;
}
function chatSend527(form) {
  const q = String(form.q.value || '').trim();
  if (!q) return false;
  const r = reply527(q);
  chatLog527.push([1, q], [0, r.text]);
  while (chatLog527.length > 6) chatLog527.shift();
  chatShell522(chatBody527(chatLog527, acts527(r.k), r.chips));
  setTimeout(() => document.querySelector('#sheet517 .chatin527 input')?.focus(), 50);
  return false;
}
function chatQuick527(k) {
  const r = reply527(k === 'budget' ? 'budget' : k);
  chatLog527.push([0, r.text]);
  chatShell522(chatBody527(chatLog527, acts527(r.k), r.chips));
}
// every coach sheet gets a text box at the bottom
const sheet527 = sheet517;
sheet517 = function (html) {
  if (typeof html === 'string' && html.includes('askhead517') && !html.includes('chatin527'))
    html += `<form class="chatin527" onsubmit="return chatSend527(this)"><input name="q" maxlength="200" placeholder="Type a message to ${esc(first522())}…" autocomplete="off" enterkeyhint="send"><button aria-label="Send">➤</button></form>`;
  return sheet527(html);
};

// ---- Push reminders (needs the small free reminder server; see PUSH-SETUP.md) ----
const PUSHCFG527 = () => (window.MYFIT_VOICES || {}).push || {};
const pushReady527 = () => !!(PUSHCFG527().server && PUSHCFG527().key);
const pushKinds527 = {meal: 'Meal reminder', workout: 'Workout reminder', checkin: 'Evening check-in'};
const pushPrefs527 = () => (S.push527 ??= {on: false, meal: true, workout: true, checkin: true, quietFrom: '21:30', quietTo: '07:00'});
const b64u527 = s => Uint8Array.from(atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const idb527 = () => new Promise((ok, no) => {const r = indexedDB.open('myfit-push-v1', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error)});
async function stateWrite527(obj) {const db = await idb527(); await new Promise(ok => {const t = db.transaction('s', 'readwrite'); t.objectStore('s').put(obj, 'state'); t.oncomplete = ok; t.onerror = ok})}
function schedule527() {
  const p = pushPrefs527(), r = rhythm(), w = schedule(), out = [];
  const t = v => validTime58(v) ? minute58(v) : null, mm = x => String(Math.floor(x / 60) % 24).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
  const days = [1, 2, 3, 4, 5, 6, 0].filter((_, k) => true); // JS getDay values Mon..Sun
  const restDays = days.filter((d, k) => w[k] === 'rest');
  if (p.meal) out.push({kind: 'meal', t: '13:00'}, {kind: 'meal', t: '18:30'});
  const wt = t(r.work);
  if (p.workout && wt != null) out.push({kind: 'workout', t: mm(wt + 120), skipDays: restDays});
  if (p.checkin) out.push({kind: 'checkin', t: validTime58(r.review) ? r.review : '20:30'});
  const q = [t(p.quietFrom), t(p.quietTo)];
  return {items: out.filter(x => { const m = t(x.t); return q[0] == null || q[1] == null || (q[0] > q[1] ? !(m >= q[0] || m < q[1]) : !(m >= q[0] && m < q[1])) }), tz: -new Date().getTimezoneOffset()};
}
function pushState527() {
  if (!('indexedDB' in window)) return;
  const d = today(), w = schedule()[(new Date().getDay() + 6) % 7], r = rhythm(), i = activeCoach(), c = checkin518()[d];
  stateWrite527({date: d, name: first522(), you: firstName520() || '', style: i, meals: (S.meals[d] || []).filter(meal => !meal.drink5326).length, worked: workDone522(d), rest: w === 'rest',
    checkin: !!(c && Object.keys(c).length), sched: schedule527().items, tz: -new Date().getTimezoneOffset()}).catch(() => {});
}
async function pushSync527() {
  const p = pushPrefs527();
  if (!p.on || !pushReady527() || !('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    if (!sub) return;
    await fetch(PUSHCFG527().server.replace(/\/+$/, '') + '/subscribe', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({sub: sub.toJSON(), ...schedule527()})});
    p.synced = Date.now(); save();
  } catch (e) {}
}
async function pushOn527() {
  const p = pushPrefs527();
  if (!pushReady527()) return pushSheet527('Reminders need the free reminder server. The owner sets it up once (see PUSH-SETUP.md), then they work for everyone.');
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window))
    return pushSheet527('This browser cannot do reminders. On iPhone, add MyFit to your Home Screen first, then open it from there.');
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return pushSheet527('Notifications are blocked. Allow them for MyFit in your phone or browser settings, then try again.');
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: b64u527(PUSHCFG527().key)});
    p.on = true; save(); pushState527(); await pushSync527();
    pushSheet527('Reminders are on.');
  } catch (e) {pushSheet527('Could not turn reminders on. Check your connection and try again.')}
}
async function pushOff527() {
  const p = pushPrefs527(); p.on = false; save();
  try {
    const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    if (sub) {
      try {await fetch(PUSHCFG527().server.replace(/\/+$/, '') + '/unsubscribe', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({endpoint: sub.endpoint})})} catch (e) {}
      await sub.unsubscribe();
    }
  } catch (e) {}
  pushSheet527('Reminders are off.');
}
function pushSet527(k, v) {pushPrefs527()[k] = v; save(); pushState527(); pushSync527(); pushSheet527()}
function pushSheet527(note = '') {
  const p = pushPrefs527(), i = activeCoach(), j = avatarChoice(coachPrefs(), i);
  const row = k => `<label class="chk527"><input type="checkbox" ${p[k] ? 'checked' : ''} onchange="pushSet527('${k}',this.checked)"> ${esc(pushKinds527[k])}</label>`;
  sheet517(`<div class="sheet522"><div class="askhead517"><span class="face517">${avatarArt(i, j)}</span><span><b>${esc(first522())}</b><small>Reminders</small></span></div>
    ${note ? `<p class="say522"><b>${esc(note)}</b></p>` : ''}
    <p class="say522">${first522()} can message you when the app is closed. Reminders only say what matters: a missing meal, a missed workout, your evening check-in.</p>
    ${p.on ? `${row('meal')}${row('workout')}${row('checkin')}
      <label class="q527">Quiet hours from <input type="time" value="${p.quietFrom}" onchange="pushSet527('quietFrom',this.value)"> to <input type="time" value="${p.quietTo}" onchange="pushSet527('quietTo',this.value)"></label>
      <div class="chips522"><button class="alt" onclick="pushOff527()">Turn reminders off</button></div>`
    : `<div class="chips522"><button onclick="pushOn527()">Turn on reminders</button></div>`}
    <small class="say522">Your phone asks permission once. On iPhone, MyFit must be on your Home Screen. Only the reminder times and a private address for your phone are sent to the reminder server. No meals, weights or photos.</small></div>`);
}
// Row in Profile home and in the coach chat footer
const profileHome527 = profileHome524;
profileHome524 = function () {
  const h = profileHome527();
  const row = `<section class="eat522"><span>Coach reminders · <b>${pushPrefs527().on ? 'On' : 'Off'}</b></span><button class="alt" onclick="pushSheet527()">${pushPrefs527().on ? 'Settings' : 'Set up'}</button></section>`;
  const k = h.lastIndexOf('</section>');
  return k > 0 ? h.slice(0, k + 10) + row + h.slice(k + 10) : h + row;
};
// keep the phone's reminder state fresh for the service worker
const render527 = render;
let pushT527 = 0;
render = function () {
  render527();
  clearTimeout(pushT527); pushT527 = setTimeout(() => {try {pushState527()} catch (e) {}}, 800);
};
setTimeout(() => {try {pushState527(); if (pushPrefs527().on && Date.now() - (pushPrefs527().synced || 0) > 86400000) pushSync527()} catch (e) {}}, 3000);
// tapping a reminder opens the matching coach chat
setTimeout(() => {
  try {
    const m = /[?&]chat=(meal|workout|checkin)/.exec(location.search);
    if (m) {history.replaceState(null, '', location.pathname); m[1] === 'checkin' ? talk522() : chat522(m[1])}
  } catch (e) {}
}, 1200);
document.head.insertAdjacentHTML('beforeend', `<style>.chatin527{display:flex;gap:8px;margin-top:14px;position:sticky;bottom:0}.chatin527 input{flex:1;margin:0;border-radius:22px;padding:12px 14px}.chatin527 button{width:46px;height:46px;min-height:0;margin:0;border-radius:50%;padding:0;font-size:18px}.chk527{display:flex;gap:10px;align-items:center;padding:8px 0;font-size:16px}.chk527 input{width:22px;height:22px;margin:0}.q527{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px;color:#c9d6cc}.q527 input{width:auto;margin:0}</style>`);

// 5.27.1: "Something else" opens the typed chat; chat history starts fresh each time the coach opens
const askItems527 = askItems517;
askItems517 = function () {return askItems527().filter(x => x[1] !== 'Something else')};
const askSheet527 = askSheet517;
askSheet517 = function (answer = '') {if (!answer) chatLog527.length = 0; return askSheet527(answer)};
const chat527a = chat522;
chat522 = function (reason) {chatLog527.length = 0; return chat527a(reason)};

// ---- 5.28: thousands of real dishes (USDA FoodData Central, FNDDS) for typed meals ----
// foods-world.1.json: [name, kcal, protein, carbs, fat per 100 g, typical serving g]. Loaded once, kept for offline use.
const WORLD_FILE528 = './foods-world.1.json';
let world528 = null, worldIdx528 = null, worldTry528 = null;
const STOP528 = new Set(['a', 'an', 'the', 'of', 'some', 'my', 'and', 'with', 'or', 'for', 'i', 'ate', 'had', 'have', 'just', 'about', 'like', 'on', 'in', 'to', 'at', 'plus', 'no', 'nfs', 'ns', 'as', 'type',
  'cup', 'cups', 'g', 'gram', 'grams', 'kg', 'oz', 'ounce', 'ounces', 'tbsp', 'tsp', 'slice', 'slices', 'piece', 'pieces', 'serving', 'servings', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'half', 'bowl', 'bowls', 'plate', 'plates', 'handful', 'big', 'small', 'large', 'medium']);
const stem528 = w => w.length > 3 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
const toks528 = s => String(s).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w && !/^\d/.test(w) && !STOP528.has(w)).map(stem528);
async function worldLoad528() {
  if (world528) return world528;
  worldTry528 ??= fetch(WORLD_FILE528).then(r => r.ok ? r.json() : null).catch(() => null).then(d => {
    if (!d || !Array.isArray(d.f)) return null;
    world528 = d.f; worldIdx528 = new Map();
    d.f.forEach((x, i) => {x.t = [...new Set(toks528(x[0]))]; for (const t of x.t) {if (!worldIdx528.has(t)) worldIdx528.set(t, []); worldIdx528.get(t).push(i)}});
    return world528;
  });
  const r = await worldTry528; if (!r) worldTry528 = null;
  return r;
}
// Dishes the database has no entry for: the closest real USDA entry, shown to the user as "closest match"
const ALIAS528 = [
  [/(seafood|shrimp|prawn|fish|lobster|crab|scallop).*risotto|risotto.*(seafood|shrimp|prawn|fish|lobster|crab|scallop)/, 'Fish and rice with cream sauce'],
  [/risotto/, 'Chicken or turkey and rice with cream sauce'],
  [/tuscan chicken|creamy chicken|chicken florentine/, 'Chicken or turkey with cream sauce'],
  [/butter chicken|chicken tikka|tikka masala|korma|(green|red|thai|yellow) curry|massaman/, 'Chicken curry'],
  [/tandoori|jerk chicken/, 'Chicken breast, baked, broiled, or roasted, skin not eaten, from raw'],
  [/katsu|schnitzel|chicken cutlet/, 'Chicken patty, breaded'],
  [/bulgogi|beef teriyaki|teriyaki beef/, 'Beef with soy-based sauce'],
  [/spring roll/, 'Egg roll, with chicken or turkey'],
  [/shawarma|souvlaki|donair|doner/, 'Gyro sandwich'],
  [/kebab|kabob/, 'Chicken or turkey shish kabob with vegetables, excluding potatoes'],
  [/goulash/, 'Beef and noodles with tomato-based sauce'],
  [/jollof/, 'Chicken or turkey and rice with tomato-based sauce'],
  [/(?<!no )\b(carbonara|alfredo|fettuccine|fettucine)\b(?!.*sauce)/, 'Pasta with cream sauce, restaurant'],
  [/bolognese|meat sauce|spaghetti (and|with) meat/, 'Pasta with tomato-based sauce, cheese and meat'],
  [/\b(penne|rigatoni|ziti|marinara|arrabbiata)\b(?!.*sauce)/, 'Pasta with tomato-based sauce, restaurant'],
  [/sashimi|poke/, 'Fish, salmon, raw'],
  [/chicken parm|parmesan chicken/, 'Chicken or turkey parmigiana'],
  [/chicken caesar/, 'Chicken or turkey caesar garden salad, chicken and/or turkey, lettuce, tomato, cheese, no dressing'],
  [/pad see ew|drunken noodles/, 'Lo mein, NFS']
];
const PEN528 = /\b(canned|frozen|school|ready-to-heat|diet|baby|dry|dried|raw|infant|fast food|meatless|no meat|vegetarian|light|fat free|reduced|low fat|dietetic)\b/i;
function aliasHit528(s) {
  s = String(s).toLowerCase();
  for (const [re, target] of ALIAS528) {
    const m = re.exec(s);
    if (m) {const row = world528.find(x => x[0] === target); if (row) return {row, cover: m[0].length / Math.max(1, s.length)}}
  }
  return null;
}
function worldMatch528(seg, allowAlias = true) {
  if (!world528) return null;
  const s = String(seg).toLowerCase();
  if (allowAlias) {const a = aliasHit528(s); if (a) return {row: a.row, approx: true}}
  const q = [...new Set(toks528(s))];
  if (!q.length) return null;
  let best = null;
  const first = worldIdx528.get(q[0]); if (!first) return null;
  for (const i of first) {
    const x = world528[i];
    if (!q.every(t => x.t.includes(t))) continue;
    const extra = x.t.length - q.length;
    if (extra > 2) continue;
    const score = extra + (/NFS/.test(x[0]) ? -0.4 : 0) + (PEN528.test(x[0]) && !PEN528.test(s) ? 0.8 : 0) + x[0].length / 400;
    if (!best || score < best.score) best = {row: x, approx: false, score};
  }
  return best;
}
function planSeg528(core, chunk) {
  const al = aliasHit528(core);
  if (al && al.cover >= 0.7) return {m: {row: al.row, approx: true}, text: core, whole: true};
  let m = worldMatch528(core, false);
  if (m) return {m, text: core, whole: true};
  if (chunk && /\b(and|plus)\b/.test(core)) return null;
  if (/\bwith\b/.test(core)) {
    const head = core.split(/\bwith\b/)[0].trim();
    m = head.length > 2 ? worldMatch528(head, true) : null;
    return m ? {m, text: head, whole: false} : null;
  }
  return al ? {m: {row: al.row, approx: true}, text: core, whole: true} : null;
}
const escRe528 = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const parse528 = parse;
parse = async function () {
  const el = $('mealtext');
  const injected = [];
  const original = el ? el.value : '';
  const rewrite = (part, chunk) => {
    const lead = part.match(/^\s*/)[0], trail = part.match(/\s*$/)[0];
    const seg = part.toLowerCase().replace(/-/g, ' ').replace(/^\s*(and|plus)\s+/, '').trim();
    const core = seg.replace(/^[\d\s./]*(cups?|g|grams?|kg|oz|ounces?|tbsp|tsp|slices?|pieces?)?\s*(of\s+)?/, '').trim();
    if (core.length < 3 || namedMeal5335(core)) return null;
    const plan = planSeg528(core, chunk);
    if (!plan) return null;
    const {m, text, whole} = plan;
    const qTok = [...new Set(toks528(text))];
    // a plain ingredient the app already knows well (chicken, rice, egg...) stays as it is
    if (!m.approx && foods.some(f => f[7].split('|').some(a => toks528(a).join(' ') === qTok.join(' ')))) return null;
    const display = m.approx ? `${text} (closest: ${m.row[0]})` : m.row[0];
    const serving = m.approx ? Math.max(m.row[5] || 0, 150) : (m.row[5] > 0 ? m.row[5] : 150);
    const protectedCore = whole ? text.replace(/\bwith\b/g, 'wxth').replace(/\band\b/g, 'axd') : text;
    const row = [display, m.row[1], m.row[2], m.row[3], m.row[4], serving, serving, escRe528(protectedCore)];
    row.world528 = m.approx ? 'approx' : 'exact';
    foods.push(row); injected.push(row);
    return whole ? lead + seg.replace(core, protectedCore) + trail : part;
  };
  try {
    if (el && original.trim() && await worldLoad528()) {
      const out = original.split(/(,|;|\n)/).map(chunk => {
        if (/^(,|;|\n)$/.test(chunk) || !chunk.trim()) return chunk;
        const whole = rewrite(chunk, true);
        if (whole != null) return whole;
        return chunk.split(/(\band\b|\bplus\b)/i).map(sub => /^(and|plus)$/i.test(sub) ? sub : (rewrite(sub) ?? sub)).join('');
      });
      el.value = out.join('');
    }
  } catch (e) {}
  let res;
  try {res = await parse528.apply(this, arguments)}
  finally {
    if (el) el.value = original;
    for (const r of injected) {const i = foods.indexOf(r); if (i >= 0) foods.splice(i, 1)}
  }
  const marks = new Map(injected.map(r => [r[0], r.world528]));
  let changed = false;
  for (const x of (typeof draft !== 'undefined' ? draft : [])) {
    const kind = marks.get(x.name);
    if (!kind) continue;
    x.source = 'USDA FoodData Central (FNDDS), government data';
    if (kind === 'approx') x.review = 'Closest USDA match. Restaurant and home recipes vary, so check the amount and adjust if you know better.';
    changed = true;
  }
  if (changed && typeof drawDraft === 'function') drawDraft();
  return res;
};
// the first time you open Food, fetch the dish list in the background so it is ready (about 70 KB, once)
setTimeout(() => {try {worldLoad528()} catch (e) {}}, 4000);

// ---- 5.29: the coach answers a wide range of fitness and nutrition questions (on the phone, no AI) ----
// General, mainstream guidance. Anything medical, or any condition or medication, goes to a clinician.
const KNOW529 = [
  // [id, regex, answer (string or function)]
  ['squat', /\bsquat/, 'Squat: feet about shoulder-width, toes slightly out. Brace your core, sit down and back, keep your knees tracking over your toes and your chest up. Go as deep as you can with your heels flat, then drive up through the whole foot.'],
  ['deadlift', /deadlift|\brdl\b|hip hinge|romanian/, 'Deadlift or hinge: bar over mid-foot, push your hips back, keep your back flat and the weight close to your legs. Push the floor away, then squeeze your glutes at the top. If your back rounds, the weight is too heavy.'],
  ['bench', /bench press|chest press|\bbench\b/, 'Bench press: shoulder blades pinched back and down, feet planted, wrists stacked over elbows. Lower the bar to mid-chest with elbows about 45 degrees from your body, then press up. Use a spotter or the safety bars on heavy sets.'],
  ['pushup', /push.?ups?\b/, 'Push-up: hands under shoulders, body in one straight line from head to heels, core tight. Lower your chest to just above the floor, elbows about 45 degrees out, then press up. Too hard? Do them on your knees or with hands on a bench.'],
  ['pullup', /pull.?ups?|chin.?ups?|\bpullup/, 'Pull-up: start from a full hang, pull your shoulder blades down, then pull your chest toward the bar. Lower under control. Not there yet? Use a band, a lat pulldown, or slow negatives (jump up and lower for 3 to 5 seconds).'],
  ['plank', /\bplank/, 'Plank: forearms under shoulders, body straight, glutes and abs tight, no sagging hips. Hold 20 to 45 seconds and stop when your form breaks. Quality beats time.'],
  ['lunge', /lunge|split squat|step.?up/, 'Lunge: step far enough that both knees reach about 90 degrees, front knee over the middle of your foot, torso tall. Push through the front heel to stand. Hold a wall or rail if balance is the issue.'],
  ['press', /overhead press|shoulder press|military press/, 'Overhead press: ribs down, glutes tight, press straight up and finish with biceps by your ears. Do not lean back. If your shoulders pinch, use dumbbells or a landmine press, and ask a clinician if it hurts.'],
  ['row', /\brows?\b|rowing/, 'Row: hinge forward with a flat back, pull your elbows toward your hips and squeeze your shoulder blades together at the top. Lower slowly. Do not yank with your lower back.'],
  ['form', /\bform\b|technique|how (do|should) i (do|perform)|proper way|good posture/, 'Good form: control the weight, use the full range you can own, keep your spine neutral and breathe out on the effort. Tap How to do it during a live workout for a demo of each exercise, and drop the weight if your form breaks.'],
  ['warmup', /warm.?up|warm up/, 'Warm up for 5 minutes: easy cardio and a few joint circles. Then do 1 or 2 light sets of your first lift before the heavy ones. You should feel warm and loose, not tired.'],
  ['stretch', /stretch|mobility|flexib|foam roll/, 'Do dynamic moves (leg swings, arm circles) before training and gentle static stretches for 30 seconds after. Foam rolling is optional and helps you feel looser. None of it replaces good warm-ups.'],
  ['rest', /rest between|how long.*rest|rest time|rest period/, 'Rest 60 to 90 seconds between 8 to 12 rep sets, and 2 to 3 minutes before heavy compound lifts like squats and deadlifts. The in-workout timer runs it for you.'],
  ['reps', /\breps?\b|\bsets?\b|how many (reps|sets)|rep range/, 'For muscle: 2 to 4 sets of 6 to 12 reps, stopping 1 to 3 reps before you cannot do another. For strength: 3 to 6 reps with heavier weight. For endurance: 12 to 20 reps. Your plan already uses sensible ranges.'],
  ['overload', /overload|progress.*weight|increase.*weight|how much weight|what weight|add weight/, 'Pick a weight you can lift about 10 times with 2 or 3 reps left in the tank. When you hit the top of the rep range on every set with good form, add the smallest weight step next time.'],
  ['frequency', /how (often|many days).*(train|work ?out|lift|gym)|how many times a week/, 'Most people do well training 3 to 5 days a week, hitting each muscle about twice a week. Your plan sets that from your days per week. A schedule you keep beats a perfect one you skip.'],
  ['recovery', /rest day|recovery day|overtrain|do i need.*rest|day off/, 'Muscles grow while you rest, not while you train. Take at least 1 or 2 rest days a week, sleep well, and eat enough protein. Feeling flat for several days in a row means you need more rest.'],
  ['doms', /sore|doms|aching|muscle pain/, 'Soreness 1 to 3 days after training is normal, especially with a new exercise. Light movement, a walk, sleep and protein help. Sharp, joint or one-sided pain is different: stop and rest, and see a clinician if it lasts.'],
  ['cardio', /cardio|running|\brun\b|jog|hiit|interval|treadmill|bike|cycling/, 'A good mix is lifting 3 to 4 days plus 2 to 3 easy cardio sessions of 20 to 40 minutes. Health guidelines suggest about 150 minutes of moderate activity a week. HIIT is time-efficient, but once or twice a week is plenty.'],
  ['steps', /\bsteps?\b|walking|walk more/, 'Walking 7,000 to 10,000 steps a day is a solid target and burns more than most people expect. Add 1,000 steps a day each week until you get there.'],
  ['spot', /spot (reduc|fat)|belly fat|lose fat (from|in)|tone (my|the)|love handles|abs\b|six pack/, 'You cannot choose where fat comes off. A steady calorie deficit, protein, and lifting make your body leaner everywhere, and abs show when your overall body fat is low enough. Core work builds the muscle, food shows it.'],
  ['bulky', /bulky|too (big|muscular)|get big|bulk up/, 'Do not worry about getting bulky by accident. Building a lot of muscle takes years of heavy training and a big calorie surplus. Lifting mostly gives a firmer, stronger look.'],
  ['protein', /protein/, () => `Aim for about 1.6 to 2.2 g of protein per kilogram of body weight if you lift. Your target today is ${targets()[1]} g. Spread it over 3 or 4 meals: eggs, Greek yogurt, chicken, fish, tofu, beans or a shake.`],
  ['calories', /how many calories|calorie (target|goal|deficit|surplus)|maintenance|tdee|how is.*calculated/, () => `Your daily target is about ${targets()[0]} kcal. It comes from your age, size and activity (the Mifflin-St Jeor formula), adjusted for your goal: a small deficit to lose fat, a small surplus to build. It is an estimate, so we adjust it from your weight trend.`],
  ['macros', /macro|carbs?\b|fat\b|fats\b/, 'Protein builds and repairs muscle and keeps you full. Carbs fuel training and daily energy. Fat supports hormones and absorbs vitamins. Your plan sets all three from your goal. Carbs are not the enemy: choose mostly whole, fibre-rich ones.'],
  ['sugar', /sugar|sweet tooth|candy|dessert|soda|pop\b/, 'Added sugar is fine in small amounts but adds calories fast, especially in drinks. Keep it to a small part of your day, eat fruit freely, and plan a treat instead of fighting cravings.'],
  ['fiber', /fib(er|re)\b|constipat|digest|bloat/, 'Aim for about 25 to 35 g of fibre a day from vegetables, fruit, beans, oats and whole grains. Add it slowly and drink water. Ongoing stomach trouble is worth mentioning to a doctor.'],
  ['water', /water|hydrat|how much (should i )?drink|thirst/, 'About 2 litres a day is a good start, more when you sweat or it is hot. Pale yellow urine is a good sign. The water button on your Dashboard logs 250 ml at a time.'],
  ['sleep', /sleep|insomnia|bed ?time|nap/, 'Sleep is where recovery happens. Aim for 7 to 9 hours. Short sleep raises hunger, lowers energy and slows muscle repair. Keep a steady bedtime, cut caffeine after about 2 pm, and dim screens before bed.'],
  ['stress', /stress|anxious|overwhelm|burn(ed|t)? ?out|mood|mental/, 'Stress makes everything harder: sleep, hunger and recovery. Keep workouts short and easy when life is heavy, walk outside, and pick one small win a day. If low mood or worry lasts, talking to a doctor or counsellor is a strength, not a failure.'],
  ['motivation', /motivat|discipline|consisten|habit|can.?t stick|give up|no willpower|procrastin/, 'Make it small and make it automatic. Pick a fixed time, do the 5-minute version on bad days, and never skip twice in a row. Progress comes from the days you showed up when you did not feel like it.'],
  ['plateau', /plateau|stall|stuck|not (losing|gaining)|won.?t (budge|move)|scale (is|won)|weight not/, 'Weight bounces 1 to 2 kg a day from water, salt and cycles, so judge the 2 to 3 week trend. If it is truly flat: check portions and oils, add 1,000 to 2,000 steps a day, protein and sleep first, and trim about 100 to 150 kcal. Do not crash diet.'],
  ['rate', /how (fast|quickly|long).*(lose|gain|see|results)|how much (weight|fat).*(week|month)|results/, 'A healthy rate is about 0.5 to 1% of body weight a week for fat loss. Faster usually costs muscle. You often feel stronger and more energetic in 2 to 4 weeks, and see changes in 6 to 8.'],
  ['cheat', /cheat|treat|binge|ate too much|blew it|ruined|fell off|pizza night|off.?plan/, 'One heavy meal does not undo a week. Do not try to punish it with fasting or extra cardio. Eat normally at the next meal, drink water, and log it honestly so the numbers stay real.'],
  ['alcohol', /alcohol|beer|wine|drink(s|ing)? (on|at)|liquor|vodka|cocktail/, 'Alcohol has 7 calories per gram, disturbs sleep and slows recovery. Canada’s 2023 guidance says the fewer drinks, the better. If you do drink, log it and keep it occasional.'],
  ['caffeine', /caffein|coffee|energy drink|pre.?workout/, 'Up to about 400 mg of caffeine a day (around 3 cups of coffee) is considered fine for most adults. A cup 30 to 60 minutes before training can help, but skip it late in the day so sleep is not hurt. Watch sugar in energy drinks.'],
  ['creatine', /creatine/, 'Creatine monohydrate is one of the best-studied supplements: 3 to 5 g a day can help strength and muscle. It is generally safe for healthy adults, but check with a doctor or pharmacist first if you have kidney issues, take medication, or are pregnant. It is not required.'],
  ['supplements', /supplement|vitamin|multivit|whey|bcaa|fat burner|detox|collagen|omega|fish oil|vitamin d/, 'Food first. Protein powder is a convenient way to hit your protein target, and vitamin D is common advice in a Canadian winter. Fat burners and detoxes do little and can cause side effects. Ask a pharmacist or doctor before starting anything, especially with medication.'],
  ['fasting', /intermittent|fasting|16:8|omad|skip(ping)? breakfast/, 'Intermittent fasting works for some people because it helps them eat less, not by magic. It is fine if you can still hit protein and enjoy it. Skip it if you are pregnant, have diabetes or take medication, and ask your doctor. You can set an eating window under Diet.'],
  ['timing', /meal timing|when (should|do) i eat|eat before|eat after|pre.?workout meal|post.?workout|after (the )?workout|before (the )?workout|late (night|at night)|before bed/, 'Total food over the day matters most. A meal with carbs and protein 1 to 3 hours before training helps energy, and getting protein within a few hours after helps recovery. Eating late at night is fine if it fits your calories.'],
  ['snack', /snack|between meals|what can i eat when|healthy snack/, 'Good snacks pair protein with fibre: Greek yogurt with fruit, cottage cheese, a boiled egg, hummus with veg, nuts, or a protein shake. Ask me "what should I eat now" for ideas that fit your numbers.'],
  ['craving', /craving|always hungry|hungry all the time|appetite|emotional eating|stress eating/, 'Cravings ease when you eat enough protein and fibre, sleep well and avoid long gaps between meals. Plan the treat rather than ban it. If you are hungry all day, your plan may be too tight, so tell me.'],
  ['eatingout', /eating out|restaurant|takeout|take.?out|fast food|dinner out|order(ing)? (in|out)/, 'Pick a protein, add vegetables, ask for sauces on the side and share the starter or dessert. Log the closest dish by typing its name. Restaurant portions are big, so aim for about 70% of the plate.'],
  ['trackacc', /accura|tracking|log(ging)? (food|meals)|is the (app|number)|how accurate|estimate/, 'Food logging is always an estimate, usually within 10 to 20%. The trend over weeks matters more than any single day. Weigh a few foods at home to learn portions, and use the "closest match" dishes as a guide.'],
  ['beginner', /beginner|just start|never (worked|trained|lifted)|first time|new to (the )?gym|where (do|should) i start/, 'Start with 3 full-body days of about 45 minutes. Use light weights to learn the movements, add a little each week, walk on your off days and keep sleeping and eating well. Your plan is built that way.'],
  ['age', /older|elderly|\bage\b.*(train|lift)|too old|over (40|50|60)|\b(50|60|70)\b ?(years|yo|year old)/, 'Strength training helps at every age: muscle, bones, balance and mood. Start lighter, focus on form, and give yourself an extra rest day. If you are new to exercise or have a health condition, check with your doctor first.'],
  ['home', /at home|home workout|no gym|travel|hotel|bodyweight|no equipment/, 'No gym is fine. Do a circuit of squats, push-ups, lunges, rows with a backpack or band, and planks: 3 rounds of 10 to 15 reps. Set "Home" or "Bodyweight" in My Gym and your plan follows.'],
  ['kids', /pregnan|postpartum|breastfeed|baby|nursing/, 'Please check with your doctor or midwife first. Many people can keep exercising in pregnancy and after birth, but the plan and calories need to be set for you.'],
  ['condition', /diabet|blood pressure|hypertens|heart|asthma|thyroid|cholesterol|kidney|arthritis|medicat|prescri|pcos|disease|eating disorder|anorex|bulim|diagnos/, 'That is outside what I can safely answer. Please talk to your doctor or a registered dietitian. They can tell you how to train and eat with that, and I will gladly plan around what they say.']
];
const FALL529 = 'I do not have a good answer for that one. Try asking about form (squat, deadlift, push-up), protein, sleep, soreness, plateaus, cardio, supplements, or tell me how your day is going.';
const KCHIPS529 = ['Squat form', 'How much protein?', 'Why am I stuck?', 'Sleep tips', 'Am I sore?', 'Is creatine safe?'];
const reply529 = reply527;
reply527 = function (q) {
  const text = String(q || '').toLowerCase();
  if (/\b(pain|hurts?|injur|dizzy|faint|chest pain|can.?t breathe|numb)/.test(text) && !/sore|doms/.test(text)) return reply529(q);
  if (selectedBodyLimits(effectiveGymRestrictions(trainingEquipment())).length && /\b(?:cardio|running|run|jog|hiit|treadmill|warm.?up)\b/i.test(q)) {
    return {k: 'general', text: 'You have a movement caution saved. Review your limits before choosing cardio or a warm-up, and skip movements that cause pain.'};
  }
  if (/\b(left|remaining|so far|how am i doing)\b/.test(text)) return reply529(q);
  for (const [id, re, ans] of KNOW529) if (re.test(text)) {
    const i = activeCoach(), c = coach522(); (c.mem.typed ??= {})[id] = ((c.mem.typed || {})[id] || 0) + 1; save();
    const body = typeof ans === 'function' ? ans() : ans;
    const lead = ['condition', 'kids'].includes(id) ? '' : LEAD522[i][0] + ' ';
    return {k: id, text: lead + body, chips: false, know: true};
  }
  const r = reply529(q);
  if (!r.k) return {...r, text: FALL529, chips: true, ask: true};
  return r;
};
// buttons that go with some answers
const acts529 = acts527;
acts527 = function (k) {
  const A = {
    form: [['Open Workout', "closeSheet517();openMainTab('Workout')"]],
    squat: [['Open Workout', "closeSheet517();openMainTab('Workout')"]], deadlift: [['Open Workout', "closeSheet517();openMainTab('Workout')"]],
    bench: [['Open Workout', "closeSheet517();openMainTab('Workout')"]], recovery: [['Count today as rest', `(S.skip522??={})['${today()}']=1;save();closeSheet517();render()`]],
    water: [['Add 250 ml water', "closeSheet517();addWater250529()"]], snack: [['Show meal ideas', "askAnswer517('eat')"]],
    eatingout: [['Log a meal', 'closeSheet517();dashboardFoodMenu()']], plateau: [['See my progress', "closeSheet517();tab='Progress';render();scrollTo(0,0)"]],
    fasting: [['Diets and eating window', 'dietSheet526()']], steps: [], trackacc: [['Log a meal', 'closeSheet517();dashboardFoodMenu()']]
  };
  return A[k] || acts529(k);
};
function addWater250529() {
  try {const b = [...document.querySelectorAll('button')].find(x => /Add water/i.test(x.textContent)); if (b) b.click()} catch (e) {}
}
// the "I did not catch that" screen suggests real questions to try
const chatBody529 = chatBody527;
chatBody527 = function (msgs, acts, chips) {
  const html = chatBody529(msgs, acts, chips);
  if (!chips) return html;
  return html + `<div class="chips522">${KCHIPS529.map(t => `<button class="alt" onclick="chatQ529('${t.replace(/'/g, '')}')">${esc(t)}</button>`).join('')}</div>`;
};
function chatQ529(q) {
  const r = reply527(q);
  chatLog527.push([1, q], [0, r.text]);
  while (chatLog527.length > 6) chatLog527.shift();
  chatShell522(chatBody527(chatLog527, acts527(r.k), r.chips));
}
// the greeting on the empty chat shows what you can ask
const OPEN529 = 'Ask me about form, protein, sleep, soreness, plateaus, cardio, supplements, fasting, eating out, or tell me about your day.';
const chatShell529 = chatShell522;
chatShell522 = function (body) {
  if (typeof body === 'string' && body.includes('chat522') && !body.includes('hint529') && chatLog527.length === 0)
    body += `<p class="say522 hint529">${esc(OPEN529)}</p>`;
  return chatShell529(body);
};

// ---- 5.30: tapping a coach in the orientation plays that coach's catchphrase; the separate Hear button is gone ----
function pickCoach530(i, j) {
  setupField596('coach', i * 4 + j);
  render();
  try {speak582(character58(i, j)[3], i, j, true)} catch (e) {}
}
roster597 = function (d) {
  const style = Math.floor(+d.coach / 4), look = +d.coach % 4;
  const cards = coachStyles.flatMap(([styleName], i) => keptList515(i).map(j => {
    const c = character58(i, j), on = i === style && j === look;
    return `<button class="alt pick5171" aria-pressed="${on}" onclick="pickCoach530(${i},${j})">
      ${avatarArt(i, j)}<b>${esc(c[0])}</b><small>${esc(styleName)}</small><small class="tag5171">${esc(c[3])}</small></button>`;
  })).join('');
  return `<div class="grid roster5171">${cards}</div><p class="muted">Tap a coach to hear their catchphrase.</p>`;
};

// ---- 5.31: every recipe shows seasonings, cooking temperatures and the best way to prepare it; spices on the grocery list ----
const FR531 = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
function tsp531(x) {
  let unit = 'tsp';
  if (x >= 3) {x /= 3; unit = 'tbsp'}
  const e = Math.max(1, Math.round(x * 8)), whole = Math.floor(e / 8), fr = FR531[e % 8];
  return `${whole ? whole : ''}${fr}${whole && fr ? '' : ''} ${unit}`.trim();
}
const SEASON531 = {
  cuisine: {
    Mexican: [['cumin', .25], ['chili powder', .25], ['smoked paprika', .25], ['garlic powder', .25], ['dried oregano', .125]],
    Caribbean: [['allspice', .25], ['dried thyme', .125], ['garlic powder', .25], ['smoked paprika', .125]],
    Italian: [['dried oregano', .25], ['dried basil', .25], ['garlic powder', .25], ['chili flakes', .0625]],
    Mediterranean: [['dried oregano', .25], ['garlic powder', .25], ['smoked paprika', .125]],
    'Indian-inspired': [['cumin', .25], ['ground coriander', .25], ['turmeric', .125], ['garam masala', .25], ['chili powder', .125]],
    African: [['cumin', .25], ['smoked paprika', .25], ['ground ginger', .125], ['garlic powder', .25]],
    'Canadian-inspired': [['garlic powder', .25], ['onion powder', .125], ['smoked paprika', .125], ['dried thyme', .125]],
    Chinese: [['white pepper', .125], ['five-spice', .0625], ['garlic powder', .125]],
    'Asian-inspired': [['garlic powder', .125], ['ground ginger', .125], ['sesame seeds', .25]],
    Japanese: [['ground ginger', .125], ['sesame seeds', .25]],
    Korean: [['garlic powder', .25], ['sesame seeds', .25], ['chili flakes', .125]],
    Thai: [['garlic powder', .125], ['chili flakes', .125]],
    Vietnamese: [['garlic powder', .125], ['white pepper', .125]]
  },
  protein: [
    [/chicken|turkey/, [['garlic powder', .25], ['smoked paprika', .25], ['dried thyme', .125]]],
    [/beef|steak/, [['garlic powder', .25], ['onion powder', .125], ['smoked paprika', .125]]],
    [/pork|sausage|bacon/, [['garlic powder', .25], ['smoked paprika', .125], ['dried thyme', .125]]],
    [/salmon|\bcod\b|tilapia|shrimp|\bfish\b(?! sauce)/, [['garlic powder', .125], ['dried dill', .125]]],
    [/tofu|paneer/, [['garlic powder', .125], ['smoked paprika', .125]]],
    [/lentil|bean|chickpea|pea\b|peas\b/, [['cumin', .25], ['smoked paprika', .125]]],
    [/potato|plantain/, [['garlic powder', .125], ['smoked paprika', .125]]],
    [/pasta|spaghetti|tomato pasta sauce/, [['dried oregano', .125], ['dried basil', .125]]],
    [/mushroom|zucchini|eggplant|broccoli|carrot|green bean|cabbage|vegetable/, [['garlic powder', .125]]]
  ]
};
const SWEET531 = /banana|blueberr|maple|honey|jam\b|granola|peach|mango|pineapple|apple|pear\b|oats|pancake/;
const SAVORY531 = /chicken|turkey|beef|pork|salmon|cod|fish|tuna|shrimp|egg\b|tofu|bean|lentil|chickpea|ham\b|sausage|bacon|cheese|tomato|rice|onion/;
const SALTY531 = /soy sauce|fish sauce|gochujang|miso|chili bean|kimchi|ham\b|bacon|hot dog|salt cod|soda crackers|chicken soup|pea soup|tomato soup|olives|capers/;
function seasonings531(r) {
  const names = r[2].map(x => x[0].toLowerCase()), ing = names.join(' | ');
  const have = k => names.some(n => n.includes(k.replace('dried ', '').replace('ground ', '').replace('smoked ', '').replace(' powder', '')) && !/^(garlic|onion)$/.test(n));
  const list = [], add = (k, t) => {if (!list.some(x => x[0] === k) && !names.some(n => n === k || n === k.replace('dried ', '').replace('ground ', ''))) list.push([k, t])};
  const sweet = SWEET531.test(ing) && !/chicken|turkey|beef|pork|salmon|cod|fish|tuna|shrimp|tofu|bean|lentil|chickpea|ham\b|sausage|bacon|rice|tomato|onion/.test(ing);
  const out = [];
  if (sweet) {
    add('cinnamon', .25);
    out.push({k: 'Salt', t: 'a small pinch (it brings out the sweetness)'});
    list.forEach(([k, t]) => out.push({k: k[0].toUpperCase() + k.slice(1), s: t}));
    if (/oats|pancake/.test(ing)) out.push({k: 'Vanilla extract', t: '¼ tsp per serving, if you have it'});
    return out;
  }
  const salty = SALTY531.test(ing);
  const blend = SEASON531.cuisine[r[0]];
  if (blend) blend.forEach(([k, t]) => add(k, t));
  const asian = /^(Chinese|Japanese|Korean|Thai|Vietnamese|Asian-inspired)$/.test(r[0]);
  if (!asian) for (const [re, set] of SEASON531.protein) if (re.test(ing)) {set.forEach(([k, t]) => add(k, t)); if (list.length >= 5) break}
  const left = list.filter(x => true).slice(0, 5);
  out.push(salty ? {k: 'Salt', t: 'go easy: taste first, the sauce or cured item is already salty'} : {k: 'Salt', s: .25});
  out.push({k: 'Black pepper', s: .125});
  left.forEach(([k, t]) => out.push({k: k[0].toUpperCase() + k.slice(1), s: t}));
  if (/lime juice|lime\b/.test(ing)) out.push({k: 'Finish', t: 'with a squeeze of lime just before serving'});
  else if (/lemon/.test(ing)) out.push({k: 'Finish', t: 'with a squeeze of lemon just before serving'});
  else if (/cilantro|parsley|basil|green onion|dill/.test(ing)) out.push({k: 'Finish', t: 'with the fresh herbs after cooking so they stay bright'});
  return out;
}
function heat531(r) {
  const names = r[2].map(x => x[0].toLowerCase()), ing = names.join(' | '), m = r[3].toLowerCase(), out = [];
  const has = re => re.test(ing), say = (t) => out.push(t);
  if (has(/chicken thigh/)) say('Chicken thighs: bake at 200°C / 400°F for 30 to 35 minutes, or pan-cook on medium heat 6 to 8 minutes a side. Cook to 74°C / 165°F inside. Rest 5 minutes.');
  else if (has(/chicken breast|grilled chicken|jerk chicken/)) say('Chicken: bake at 200°C / 400°F for 20 to 25 minutes, or pan-cook on medium-high 6 to 7 minutes a side. Cook to 74°C / 165°F inside, then rest 5 minutes. Slice thick breasts in half so they cook evenly.');
  if (has(/ground turkey|ground chicken/)) say('Ground poultry: break it up as it cooks and check that it reaches 74°C / 165°F internally.');
  else if (has(/turkey breast|turkey thigh|duck breast|chicken wings?|chicken drumsticks?/)) say('Poultry pieces: cook to 74°C / 165°F internally.');
  if (has(/whole chicken|whole turkey|whole duck/)) say('Whole poultry: cook to 82°C / 180°F internally. Cook stuffing to 74°C / 165°F.');
  if (has(/ground beef/)) say('Ground beef: brown on medium-high for 6 to 8 minutes, breaking it up, until a thermometer reads 71°C / 160°F. Drain extra fat.');
  if (has(/beef steak|\bsteak\b/)) say('Steak: pat dry, salt, and sear in a very hot pan (or grill at 230°C / 450°F) 3 to 4 minutes a side for a 2 cm steak. 63°C / 145°F is medium-rare, 71°C / 160°F is medium. For mechanically tenderized steak, cook to at least 63°C / 145°F and turn it over at least twice.');
  if (has(/ground pork/)) say('Ground pork: cook on medium-high 6 to 8 minutes to 71°C / 160°F.');
  if (has(/pork chop/)) say('Pork chops: pan-cook on medium-high 4 to 5 minutes a side, or bake at 200°C / 400°F for 15 to 20 minutes, to 71°C / 160°F. Rest 3 minutes.');
  if (has(/sausage/)) say('Sausage: cook on medium heat, turning. Check with a thermometer: poultry sausage needs 74°C / 165°F, and beef or pork sausage needs 71°C / 160°F. Check the package if the meat is unclear.');
  if (has(/bacon/)) say('Bacon: bake on a tray at 200°C / 400°F for 15 to 20 minutes, no flipping needed.');
  if (names.some(n => /salmon|\bcod\b|tilapia|fresh tuna|white fish/.test(n) && !/smoked|canned|tinned|fish sauce/.test(n))) say('Fish: bake at 200°C / 400°F for 12 to 15 minutes, or pan-cook skin-side down on medium-high 4 to 5 minutes, flip, then 2 to 3 more. Done at 70°C / 158°F, when it flakes easily with a fork.');
  if (has(/hot dogs?/)) say('Hot dogs: heat to 74°C / 165°F internally.');
  if (has(/crab|lobster|scallops?|mussels?|clams?|oysters?/) && !has(/oyster sauce/)) say('Shellfish: cook to 74°C / 165°F. Discard shell-on clams, mussels, oysters or scallops that stay closed.');
  if (has(/shrimp/)) say('Shrimp: medium-high heat, 2 to 3 minutes a side, until pink and opaque. Check that they reach 74°C / 165°F internally.');
  if (has(/tofu/)) say('Tofu: press 15 minutes and pat dry. Bake at 200°C / 400°F for 25 to 30 minutes, flipping once, or pan-fry on medium-high 3 to 4 minutes a side.');
  if (has(/paneer/)) say('Paneer: pan-fry on medium-high 2 to 3 minutes a side until golden.');
  if (has(/\begg\b/) && !has(/noodle/)) say(/boil/.test(m) ? 'Boiled eggs: cook until the whites and yolks are firm, then cool in cold water.' : 'Eggs: medium-low heat in a non-stick pan with a little of the cooking fat listed in the ingredients. Stir until set throughout. Egg dishes reach 74°C / 165°F.');
  if (has(/brown rice/)) say('Brown rice: 1 part rice to 2 parts water, bring to a boil, cover on low 40 to 45 minutes, rest 10 minutes covered, then fluff.');
  else if (has(/white rice/) && !has(/rice and peas/)) say('Rice: rinse, then 1 part rice to 2 parts water. Bring to a boil, cover on the lowest heat 15 minutes, rest 10 minutes covered, then fluff.');
  if (has(/quinoa/)) say('Quinoa: rinse, 1 part to 2 parts water, boil then cover on low 15 minutes, rest 5.');
  if (has(/pasta|spaghetti|noodle/) && !has(/rice noodle|egg noodles cooked|soba cooked/)) say('Pasta: boil in well-salted water (about 1 tbsp salt per 4 L) for 8 to 12 minutes until al dente. Keep half a cup of pasta water to loosen the sauce.');
  if (has(/sweet potato/)) say('Sweet potato: roast cubes at 200°C / 400°F for 25 to 30 minutes, whole ones 45 to 50 minutes, until a fork slides in.');
  else if (has(/potato/) && !has(/perogies/)) say(/boil|mash/.test(m) ? 'Potatoes: start in cold salted water, simmer 15 to 20 minutes until a fork slides in easily.' : 'Potatoes: roast cubes at 220°C / 425°F for 30 to 40 minutes, turning once, with a little oil and salt for crisp edges.');
  if (has(/lentils/)) say('Lentils: simmer in about 3 parts water, 20 to 25 minutes (red lentils 10 to 15). Salt at the end.');
  if (has(/chickpeas|black beans|kidney beans|white beans|pinto|fava|black eyed/)) say('Canned beans and chickpeas: drain and rinse, then heat 3 to 5 minutes. Rinsing removes much of the salt.');
  if (has(/broccoli|green beans|carrots|zucchini|eggplant|mushrooms|cabbage|bell pepper|mixed vegetables|okra|peas\b/) && out.length < 4 && !/toss|salad|slaw|raw|shred/.test(m)) say('Vegetables: roast on a single layer at 220°C / 425°F for 20 to 25 minutes, stirring halfway, or steam broccoli and green beans 4 to 6 minutes so they stay bright and crisp.');
  if (has(/oats dry|rice flakes|semolina|cornmeal/)) say('Porridge: use the grain and liquid listed in the recipe. Follow the grain’s package directions and stir during cooking.');
  if (has(/flour|baking powder/) && has(/egg|milk/)) say('Pancakes and batters: medium heat (about 175°C / 350°F). Flip when bubbles form and the edges look set, about 2 to 3 minutes, then 1 to 2 minutes on the other side.');
  if (has(/coconut milk|curry|chicken soup|tomato pasta sauce|pea soup/)) say('Sauces, curries and soups: simmer gently with small bubbles, not a hard boil, 15 to 20 minutes. Taste and adjust salt at the end.');
  if (has(/onion/) && !/raw/.test(m) && out.length < 5 && has(/garlic|ginger/)) say('Soften onion in oil on medium 4 to 5 minutes first. Add garlic and ginger for the last 30 to 60 seconds so they do not burn.');
  const cooked = out.length > 0;
  if (!cooked) say('Little or no cooking: wash produce, assemble just before eating and keep cold items below 4°C / 40°F until then.');

  return out;
}
const seasonBlock531 = r => {
  const n = typeof recipeServings === 'number' ? recipeServings : 1;
  const rows = seasonings531(r).map(x => `<li><b>${esc(x.k)}</b> ${x.s ? esc(tsp531(x.s * n)) + (n > 1 ? ' for ' + n + ' servings' : ' per serving') : (x.k === 'Finish' ? '' : '· ') + esc(x.t)}</li>`).join('');
  return `<h4>Seasoning</h4><ul class="recipe-season531">${rows}</ul>
    <small class="muted">Start with about half, taste near the end, then add more. Fresh or dried both work; use about three times as much fresh herb as dried.</small>`;
};
const heatBlock531 = r => `<h4>Heat and best method</h4><ul class="recipe-heat531">${heat531(r).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  <small class="muted">Oven temperatures are for a conventional oven; reduce by 15°C / 25°F for a fan oven. Cooking times are estimates. Check the centre of the thickest piece with a food thermometer, avoiding bone. <a href="https://www.canada.ca/en/health-canada/services/general-food-safety-tips/safe-internal-cooking-temperatures.html" target="_blank" rel="noopener noreferrer">Health Canada cooking temperatures</a>.</small>`;
const cookGuide531 = cookGuide;
cookGuide = function (r, i) {
  let h = cookGuide531(r, i);
  if (prefs().dairyFree || prefs().glutenFree || prefs().vegan || allergyList516().length || prefs().includePork !== true) {
    h = '<p class="muted">Filters use the recipe’s listed ingredients. Check packaged foods and sauces for ingredients, “Contains” and “May contain” statements. Check substitutions and avoid cross-contact during preparation. When avoiding gluten, choose oats labelled gluten-free.</p>' + h;
  }
  try {
    h = h.replace('<h4>Method</h4>', seasonBlock531(r) + '<h4>Method</h4>');
    h = h.replace('</ol>', '</ol>' + heatBlock531(r));
  } catch (e) {}
  return h;
};
document.head.insertAdjacentHTML('beforeend', `<style>.recipe-season531,.recipe-heat531{margin:6px 0 6px 18px;padding:0}.recipe-season531 li,.recipe-heat531 li{padding:3px 0;line-height:1.45}.spice531 li{padding:2px 0}</style>`);

// Spices and seasonings for the week's plan, listed on the Groceries tab (pantry items, tiny cost)
const shoppingView531 = shoppingView;
shoppingView = function () {
  const html = shoppingView531();
  try {
    const dates = plannerPeriod(day(), groceryRange), need = new Map();
    for (const k of dates) for (const type of mealTypes) {
      if (slotStatus(k, type) || (S.meals[k] || []).some(meal => meal.planSlot === k+'|'+type)) continue;
      const x = planned(k, type);
      if (!x || !x.r) continue;
      for (const s of seasonings531(x.r)) {
        if (s.k === 'Finish' || s.k === 'Vanilla extract') continue;
        if (!need.has(s.k)) need.set(s.k, 0);
        need.set(s.k, need.get(s.k) + (s.s || 0));
      }
    }
    if (!need.size) return html;
    const rows = [...need.entries()].sort().map(([k, t]) => `<li>${esc(k)}${t ? ` · about ${esc(tsp531(t))} for this list` : ''}</li>`).join('');
    const block = `<details class="more517 spice531"><summary>Spices and seasonings to have on hand</summary>
      <p class="muted">Most are pantry staples you buy once and use for weeks. Check your shelf before you shop.</p><ul>${rows}</ul></details>`;
    const at = html.indexOf('<details class="more517"');
    return at > 0 ? html.slice(0, at) + block + html.slice(at) : html;
  } catch (e) {return html}
};

// The first screen was drawn before these updates loaded; draw it again with them.
render();

function nextGroceryMonday532(date = today()) {
  const monday = new Date(date + 'T12:00:00');
  monday.setDate(monday.getDate() + (7 - (monday.getDay() + 6) % 7));
  return dateKey(monday);
}
function reviewNextWeek532() {
  tab = 'Planner';
  plannerArea = 'Meals';
  plannerTab = 'Groceries';
  plannerRange = groceryRange = 'Week';
  selectPlanDate(nextGroceryMonday532());
  window.scrollTo(0, 0);
}
function reviewGroceryMeals532() {
  plannerRange = groceryRange;
  switchPlanner('Calendar');
}
const render532 = render;
render = function () {
  render532();
  const weekday = new Date(today() + 'T12:00:00').getDay();
  if (tab === 'Home' && !entryMode && !secretaryTour && [4, 5].includes(weekday) && !document.querySelector('.orientation-shell')) {
    $('app').insertAdjacentHTML('afterbegin', '<section><h3>Plan next week’s groceries</h3><p>Review Monday to Sunday before you shop. Meal swaps update the list.</p><button class="alt wide" onclick="reviewNextWeek532()">Review next week</button></section>');
  }
};
render();


// Offer a baseline photo after enrollment, when the active profile is saved.
const render5323 = render;
render = function () {
  render5323();
  if (tab !== 'SetupReady') return;
  $('app').insertAdjacentHTML('beforeend', '<section><h3>Optional starting photo</h3><p>Add a private reference photo now or use Progress later.</p><button class="alt" onclick="photoAdd523()">Add a starting photo</button></section>');
};
render();

// Work and outside activity stay with the active profile.
const occupations5324 = {
  '': 'Choose an occupation (optional)',
  seated: 'Office, remote work or driving · mostly seated',
  student: 'Student · mostly seated',
  standing: 'Retail, teaching or food service · usually on your feet',
  mobile: 'Healthcare, childcare or delivery · moving for much of the shift',
  heavy: 'Trades, construction, warehouse or farm work · physical labour',
  other: 'Other, retired or currently out of work'
};
const activities5324 = ['Pickleball', 'Swimming', 'Cycling', 'Running', 'Walking', 'Hiking', 'Basketball', 'Soccer', 'Hockey', 'Tennis', 'Dance', 'Other'];
const activityLoad5324 = {
  light: 'Light · easy pace',
  moderate: 'Moderate · steady effort',
  hard: 'Hard · intense practice or game'
};
const activityData5324 = () => S.activity5324 || {job: '', weekly: [], log: []};
const option5324 = (choices, selected) => Object.entries(choices).map(([key, title]) =>
  `<option value="${esc(key)}"${key === selected ? ' selected' : ''}>${esc(title)}</option>`).join('');
const activityOptions5324 = () => option5324(Object.fromEntries(activities5324.map(name => [name, name])), 'Pickleball');
const activityName5324 = form => form.kind.value === 'Other' ? form.custom.value.trim().slice(0, 60) : form.kind.value;
function activityFields5324() {
  return `<label>Activity<select name="kind" onchange="this.form.custom.closest('label').hidden=this.value!=='Other';this.form.custom.required=this.value==='Other'">${activityOptions5324()}</select></label>
    <label hidden>Activity name<input name="custom" maxlength="60" placeholder="e.g. Volleyball league"></label>
    <label>Effort<select name="effort">${option5324(activityLoad5324, 'moderate')}</select></label>
    <label>Minutes per session<input name="minutes" type="number" min="1" max="720" value="45" required></label>`;
}
function readActivity5324(form) {
  const name = activityName5324(form), minutes = Number(form.minutes.value), effort = form.effort.value;
  if (!name || !Number.isInteger(minutes) || minutes < 1 || minutes > 720 || !Object.hasOwn(activityLoad5324, effort)) return null;
  return {name, minutes, effort};
}
function updateActivity5324(key, value, setup) {
  if (setup) {
    setupField596('outside5324', {...(setup596().draft.outside5324 || activityData5324()), [key]: value});
    render();
    return;
  }
  const previous = S.activity5324;
  S.activity5324 = {...activityData5324(), [key]: value};
  if (!save()) {
    if (previous) S.activity5324 = previous;
    else delete S.activity5324;
    return;
  }
  render();
  if (activitySheetOpen5324) openActivity5324();
}
const activityDays5331 = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function dayChoices5331(selected = []) {
  return activityDays5331.map((name, i) => `<label style="display:inline-flex;gap:.3em;margin-right:.65em">
    <input style="width:auto" type="checkbox" name="weekDay" value="${i}" ${selected.includes(i) ? 'checked' : ''}> ${name}</label>`).join('');
}
function selectedDays5331(form) {
  return [...form.querySelectorAll('[name=weekDay]:checked')].map(box => Number(box.value));
}
function dayNames5331(days) {
  return (days || []).map(index => activityDays5331[index]).filter(Boolean).join(', ');
}
function saveWork5331(form, setup) {
  const job = form.elements.job.value;
  if (!Object.hasOwn(occupations5324, job)) return;
  const days = selectedDays5331(form);
  const current = setup ? setup596().draft.outside5324 || {} : activityData5324();
  const next = {...current, job, occupation: form.elements.occupation.value.trim().slice(0, 80), workDays: days.length ? days : undefined};
  if (setup) {
    setupField596('outside5324', next);
  } else {
    const previous = S.activity5324;
    S.activity5324 = next;
    if (!save()) {
      S.activity5324 = previous;
      return;
    }
    render();
    if (activitySheetOpen5324) openActivity5324();
  }
}
function addWeekly5324(form, setup) {
  const days = selectedDays5331(form);
  const row = readActivity5324(form), frequency = days.length || Number(form.frequency.value);
  if (!row || !Number.isInteger(frequency) || frequency < 1 || frequency > 14) return;
  const weekly = setup ? (setup596().draft.outside5324 || activityData5324()).weekly : activityData5324().weekly;
  updateActivity5324('weekly', [...(weekly || []), {...row, frequency, days}], setup);
}
function removeWeekly5324(index, setup) {
  const weekly = setup ? (setup596().draft.outside5324 || activityData5324()).weekly : activityData5324().weekly;
  updateActivity5324('weekly', (weekly || []).filter((_, i) => i !== index), setup);
}
function weeklyActivityHTML5324(data, setup) {
  const weekly = data.weekly || [];
  return `<form onsubmit="event.preventDefault();saveWork5331(this,${setup})" ${setup ? 'onchange="saveWork5331(this,true)"' : ''}>
    <label>What do you usually do for work?<select name="job">${option5324(occupations5324, data.job || '')}</select></label>
    <label>Job title or type of work (optional)<input name="occupation" maxlength="80" value="${esc(data.occupation || '')}"></label>
    <fieldset><legend>Typical workdays (optional)</legend>${dayChoices5331(data.workDays)}</fieldset>
    ${setup ? '' : '<button type="submit" class="alt">Save work routine</button>'}
    ${!setup && data.job ? `<p>Saved · ${esc(occupations5324[data.job])}${data.workDays?.length ? ' · ' + esc(dayNames5331(data.workDays)) : ''}</p>` : ''}
    </form>
    <h3>Weekly activities</h3><p class="muted">Include sports leagues, swimming, cycling and anything else you do regularly.</p>
    ${weekly.map((item, index) => `<p>${esc(item.name)} · ${esc(item.frequency)}×/week · ${esc(item.minutes)} min · ${esc(item.effort)}${item.days?.length ? ' · ' + esc(dayNames5331(item.days)) : ''}
      <button type="button" class="alt" onclick="removeWeekly5324(${index},${setup})">Remove</button></p>`).join('')}
    <details><summary>Add a weekly activity</summary><form onsubmit="event.preventDefault();addWeekly5324(this,${setup})">
      ${activityFields5324()}<fieldset><legend>Usual activity days (optional)</legend>${dayChoices5331()}</fieldset><label>Sessions per week if days vary<input name="frequency" type="number" min="1" max="14" value="1" required></label>
      <button>Add weekly activity</button></form></details>`;
}
function logActivity5324(form) {
  const row = readActivity5324(form), date = form.activityDate.value;
  if (!row || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today()) return;
  updateActivity5324('log', [...activityData5324().log, {...row, date}], false);
}
function removeLoggedActivity5324(index) {
  updateActivity5324('log', activityData5324().log.filter((_, i) => i !== index), false);
}
let activitySheetOpen5324 = false;
function openActivity5324() {
  activitySheetOpen5324 = true;
  const historyOpen = !!$('activityHistory5324')?.open;
  const weeklyOpen = !!$('weeklyActivity5324')?.open;
  const data = activityData5324();
  const history = data.log.map((row, index) => ({...row, index})).sort((a, b) => b.date.localeCompare(a.date));
  sheet517(`<div class="sheet522"><h2>My activity</h2><p>Log what you did today or on a previous day.</p>
    <form onsubmit="event.preventDefault();logActivity5324(this)">
      <label>Date<input name="activityDate" type="date" value="${today()}" max="${today()}" required></label>
      ${activityFields5324()}<button>Save activity</button>
    </form>
    <details id="activityHistory5324" ${historyOpen ? 'open' : ''}><summary>Activity history (${history.length})</summary>
      ${history.map(row => `<p>${esc(row.date)} · ${esc(row.name)} · ${esc(row.minutes)} min · ${esc(row.effort)}
        <button class="alt" onclick="removeLoggedActivity5324(${row.index})">Delete</button></p>`).join('') || '<p>No activities logged yet.</p>'}</details>
    <details id="weeklyActivity5324" ${weeklyOpen ? 'open' : ''}><summary>Occupation and weekly activities</summary>${weeklyActivityHTML5324(data, false)}</details>
  </div>`);
}
const activitySheet5324 = sheet517;
sheet517 = function (html) {
  activitySheetOpen5324 = html.includes('activityHistory5324');
  return activitySheet5324(html);
};
const closeActivitySheet5324 = closeSheet517;
closeSheet517 = function () {
  activitySheetOpen5324 = false;
  return closeActivitySheet5324();
};

function assessActivity5324(data, date) {
  const effortMinutes = row => row.effort === 'light' ? 0 : row.minutes * (row.effort === 'hard' ? 2 : 1);
  const day = (new Date(date + 'T12:00:00').getDay() + 6) % 7;
  const weekly = data.weekly.reduce((sum, row) => sum + row.frequency * effortMinutes(row), 0);
  const scheduled = data.weekly.filter(row => row.days?.includes(day)).reduce((sum, row) => sum + effortMinutes(row), 0);
  const logged = data.log.filter(row => row.date === date).reduce((sum, row) => sum + effortMinutes(row), 0);
  const worksToday = !data.workDays?.length || data.workDays.includes(day);
  const heavyShift = data.job === 'heavy' && worksToday;
  const mobileShift = data.job === 'mobile' && worksToday;
  const sustained = data.job === 'heavy' || weekly >= 180 || (data.job === 'mobile' && weekly >= 90);
  const unscheduled = data.weekly.filter(row => !row.days?.length).reduce((sum, row) => sum + row.frequency * effortMinutes(row), 0);
  const dayLoad = Math.max(scheduled, logged);
  return {sustained, sameDay: logged >= 60, scheduled, weekly, logged,
    reduce: heavyShift || dayLoad >= (mobileShift ? 45 : 60) || unscheduled >= 180 || (mobileShift && unscheduled >= 90)};
}
function activityAdvice5324(data, date) {
  const assessment = assessActivity5324(data, date);
  const reason = assessment.sameDay ? 'You logged a demanding activity today.' :
    assessment.reduce ? 'Your work or planned activities add to today’s workload.' : '';
  const weekly = assessment.sustained ? ' Consider 3 lifting days if you regularly need more recovery.' : '';
  return reason ? reason + ' For strength sessions, I’ll look for one set to trim from an exercise that has at least three.' + weekly :
    'I’ll use your job and weekly activities to review your lifting plan. Log activities like a game or a long ride so I can account for today’s effort.' + weekly;
}

const activitySetupHTML5324 = setupHTML596;
setupHTML596 = function () {
  const html = activitySetupHTML5324();
  if (setup596().step !== 3 || setup596().showSkipSafety) return html;
  const data = setup596().draft.outside5324 || activityData5324();
  return html.replace(/(<label>Activity level<select[\s\S]*?<\/select><\/label>)/,
    match => match + '<h3>Work and activity across your week</h3><p><b>Mya:</b> What does a typical week look like? Tell me about your work routine, then add any regular activities. Your coach can account for your busiest days when choosing how much training to give you.</p>' + weeklyActivityHTML5324(data, true));
};
const finishActivitySetup5324 = setupFinish596;
setupFinish596 = function (showHandoff) {
  const setup = setup596(), outside = setup.draft.outside5324;
  if (setup.completed || !outside) return finishActivitySetup5324(showHandoff);
  const previous = S.activity5324;
  S.activity5324 = {...activityData5324(), job: outside.job || '', occupation: outside.occupation, workDays: outside.workDays, weekly: outside.weekly || []};
  finishActivitySetup5324(showHandoff);
  if (!setup596().completed) {
    if (previous) S.activity5324 = previous;
    else delete S.activity5324;
  }
};

const activityRender5324 = render;
render = function () {
  activityRender5324();
  const app = $('app');
  if (!app || entryMode || secretaryTour || app.querySelector('.orientation-shell')) return;
  if (tab === 'Profile') {
    app.querySelector('.list524')?.insertAdjacentHTML('beforeend', '<button onclick="openActivity5324()"><div>My activity<span>Occupation, weekly activities and daily log</span></div></button>');
  }
  if (tab === 'Home') {
    app.insertAdjacentHTML('beforeend', '<section><button class="alt wide" onclick="openActivity5324()">Log an activity</button></section>');
  }
  if (['Coach', 'Review', 'SetupReady'].includes(tab) && S.activity5324) {
    const data = activityData5324();
    const activities = data.weekly.map(row => `${row.name} ${row.frequency}×/week`).join(', ');
    const context = [data.occupation, data.job && occupations5324[data.job], data.workDays?.length && 'Works ' + dayNames5331(data.workDays), activities].filter(Boolean).join(' · ');
    app.insertAdjacentHTML('beforeend', '<section><h3>Activity and training</h3>' +
      (context ? `<p class="muted">${esc(context)}</p>` : '') +
      coachBubble517(activityAdvice5324(data, today())) + '</section>');
  }
};
render();

function adjustActivityWorkout5324(rows, session) {
  if (!S.activity5324 || !Array.isArray(rows) || ['rest', 'mobility'].includes(session)) return rows;
  // Early startup renders are possible before the activity editor loads.
  const assessment = assessActivity5324(S.activity5324, entryMode === 'live' ? today() : day());
  if (!assessment.reduce) return rows;
  let index = rows.length - 1;
  while (index >= 0 && !(Number(rows[index].split('|')[1]) > 2)) index--;
  if (index < 0) return rows;
  const result = rows.slice(), parts = result[index].split('|');
  parts[1] = String(Number(parts[1]) - 1);
  result[index] = parts.join('|');
  return result;
}

// Volumes and nutrition are logged separately from the water tracker.
const drinkPresets5326 = {
  cola: ['Regular cola', 355, 140, 39],
  sweetTea: ['Sweetened iced tea', 355, 120, 30],
  juice: ['Orange juice', 250, 110, 26],
  beer: ['Regular beer', 355, 150, 13],
  wine: ['Red wine', 150, 125, 4],
  spirits: ['Unmixed spirits (40% ABV)', 45, 97, 0],
  mixed: ['Rum and regular cola', 240, 185, 22],
  custom: ['Other drink or label values', 355, null, null]
};
function drinkItem5326(form) {
  const preset = drinkPresets5326[form.elements.kind.value];
  const ml = form.elements.volume.valueAsNumber;
  const custom = form.elements.kind.value === 'custom';
  const name = custom ? form.elements.drinkName.value.trim() : preset?.[0];
  const calories = custom ? form.elements.calories.valueAsNumber : preset?.[2] * ml / preset?.[1];
  const carbs = custom ? Number(form.elements.carbs.value) : preset?.[3] * ml / preset?.[1];
  if (!name || !(ml >= 1 && ml <= 5000) || !(calories >= 0 && calories <= 5000) || !(carbs >= 0 && carbs <= 1000)) return null;
  // The food diary scales nutrients from a 100-unit basis. For this entry the unit is mL.
  return {name, g: ml, unit: 'mL', k: calories * 100 / ml, c: carbs * 100 / ml, p: 0, f: 0,
    source: custom ? 'Entered drink nutrition' : 'Estimated drink nutrition'};
}
function refreshDrink5326(form, changed = false) {
  const custom = form.elements.kind.value === 'custom';
  if (changed) form.elements.volume.value = drinkPresets5326[form.elements.kind.value][1];
  form.querySelector('fieldset').hidden = !custom;
  form.querySelector('fieldset').disabled = !custom;
  const item = drinkItem5326(form);
  form.querySelector('output').textContent = item ? totals([item])[0] + ' kcal · ' + totals([item])[2] + ' g carbs' : '';
}
function openDrink5326(date = day(), index = null) {
  const prior = index === null ? null : S.meals[date]?.[index];
  if (date > today() || (index !== null && (!prior?.drink5326 || !prior.items[0]))) return;
  const old = prior?.items[0], selected = prior?.drink5326 || 'cola';
  sheet517(`<div class="sheet522"><h2>${prior ? 'Edit drink' : 'Log a drink'}</h2>
    <p>Calories from sugar, alcohol and mixers count toward your daily total.</p>
    <form onsubmit="event.preventDefault();saveDrink5326(this,'${esc(date)}',${index})" oninput="refreshDrink5326(this,event.target===this.elements.kind)">
      <label>Drink<select name="kind">${Object.entries(drinkPresets5326).map(([key, preset]) =>
        `<option value="${key}"${key === selected ? ' selected' : ''}>${esc(preset[0])}</option>`).join('')}</select></label>
      <label>Amount you drank (mL)<input type="number" name="volume" min="1" max="5000" value="${esc(old?.g || 355)}" required></label>
      <fieldset><legend>Nutrition for the amount you drank</legend>
        <label>Drink name<input name="drinkName" maxlength="80" value="${esc(old?.name || '')}" required></label>
        <label>Total calories<input name="calories" type="number" min="0" max="5000" value="${old ? totals([old])[0] : ''}" required></label>
        <label>Carbs (g, optional)<input name="carbs" type="number" min="0" max="1000" step="0.1" value="${old ? totals([old])[2] : ''}"></label>
      </fieldset>
      <p><output aria-live="polite"></output></p>
      <p class="muted">Presets are estimates. For a label or a different mixer, use “Other drink or label values”.</p>
      <button>${prior ? 'Save changes' : 'Save drink'}</button>
    </form></div>`);
  refreshDrink5326($('sheet517').querySelector('form'));
}
function saveDrink5326(form, date, index) {
  const item = drinkItem5326(form);
  if (!item || date > today()) return;
  const meals = [...(S.meals[date] || [])];
  const drink = {items: [item], drink5326: form.elements.kind.value};
  if (index === null) meals.push(drink);
  else if (meals[index]?.drink5326) meals[index] = drink;
  else return;
  if (!saveMeals(date, meals)) return;
  closeSheet517();
  render();
}
const editDrinkFood5326 = editFood;
editFood = function (date, index) {
  if (S.meals[date]?.[index]?.drink5326) return openDrink5326(date, index);
  return editDrinkFood5326(date, index);
};
const drinkFoodView5326 = foodView;
foodView = function (a,t) {
  const html = drinkFoodView5326(a,t);
  if (foodPage !== 'Today' || day() > today()) return html;
  const drinks = (S.meals[day()] || []).filter(meal => meal.drink5326);
  const summary = drinks.length ? `<p>Drinks logged · ${totals(drinks.flatMap(drink => drink.items))[0]} kcal included in the daily total</p>` : '';
  return html.replace('<h3>Quick log</h3>', '<h3>Quick log</h3><button class="alt wide" onclick="openDrink5326()">Log a drink</button>' + summary);
};
render();


const renderCoachSafety5332 = render;
render = function () {
  renderCoachSafety5332();
  const workoutView = tab === 'Workout' && entryMode !== 'past' || entryMode === 'live' || tab === 'Planner' && plannerArea === 'Workouts';
  if (!workoutView && tab !== 'Coach') return;
  const app = $('app');
  if (!app || app.querySelector('.orientation-shell')) return;
  const philosophy = coachPhilosophy(), limits = selectedBodyLimits(effectiveGymRestrictions(trainingEquipment()));
  if (!philosophy && !limits.length) return;
  const label = limits.map(key => bodyAreaLimits[key]).join(', ');
  const guidance = limits.includes('hold')
    ? 'Automatic exercise suggestions are paused. Review your movement limits with a qualified professional before starting a new routine.'
    : 'The plan filters exercises using your selections. Skip movements that cause pain and get advice on what is appropriate for your condition.';
  app.insertAdjacentHTML('afterbegin', `<section aria-label="Coach approach and movement limits">
    ${philosophy ? `<p>${esc(philosophy[0])}</p>` : ''}
    ${limits.length ? `<p><b>Caution · ${esc(label)}</b></p><p>${esc(guidance)}</p><button class="alt" onclick="profileSection598(&quot;Gym&quot;)">Review movement limits</button>` : ''}
  </section>`);
};
render();
