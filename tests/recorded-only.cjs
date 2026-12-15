const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const app=read('app.a9ae328e5b.js');
let slot=0, url, failed=false, notices=[];
const ctx=vm.createContext({window:{},document:{baseURI:'https://example.org/'},URL,
  S:{},today:()=>'',activeCoach:()=>slot>>2,avatarChoice:()=>slot%4,coachPrefs:()=>({}),
  voiceNotice59:s=>notices.push(s),refreshStudio583(){},recordedPanel514:()=>'',coachVoiceProviders:{device:{}},
  setupField596(){},render(){},stopVoice513(){},cancelSecretaryAudio(){},voiceTurn513:1,
  player513:{play:async()=>{}},playClips514:async paths=>{url=paths[0];if(failed)throw Error('offline')},
  coachPortraits:Array.from({length:7},()=>[]),accentChain512:{},voiceProfiles582:Array.from({length:28},()=>[]),
  voiceScripts514:{coaches:{}},previewCoach:null,previewLook:null,speak582(){throw Error('device')},
  programReviewScript:()=>'',message58:()=>'',console});
vm.runInContext(read('voices.js')+';function recorded514(){return window.MYFIT_VOICES.recorded}',ctx);
vm.runInContext('var '+app.slice(app.indexOf('cast58=[')).split(']]')[0]+']];'+app.match(/const folder514=.*?;/)[0],ctx);
for(const f of ['character58','coachName514','coachRecorded514','clipUrl514','previewVoice582','hearProgramReview'])
  vm.runInContext(app.match(new RegExp('function '+f+'\\(.*?\\)\\{.*?\\}(?=function |const |let |var |async function )'))[0],ctx);
vm.runInContext(read('adrian.3ff09bf426.js'),ctx);
vm.runInContext(read('coach-previews.4b80286f68.js'),ctx);
(async()=>{
const keys=new Set();
for(slot=0;slot<ctx.cast58.length;slot++){
  if(!ctx.cast58[slot])continue;
  const key=ctx.cast58[slot][0].split(' ')[0].toLowerCase();
  keys.add(key);
  const sample='https://example.org/voice/previews/'+key+'.mp3';
  ctx.pickCoach530(slot>>2,slot%4);
  assert.equal(ctx.player513.src,sample);
  for(const action of [ctx.previewVoice582,ctx.studioPreview583,()=>ctx.speak582('',slot>>2,slot%4,true),
                       ctx.hearProgramReview,()=>ctx.speak582('handoff'),ctx.speakCoach].entries()){
    url=null;await action[1]();
    if(action[0]<3)assert.equal(url,sample);
    else assert.ok(url.includes('/orientation-'+key+'-04-your-program.mp3'));
    assert.ok(fs.statSync(__dirname+'/..'+new URL(url,ctx.document.baseURI).pathname).size>512);
  }
  failed=true;notices=[];await ctx.speak582('handoff');assert.match(notices.at(-1),/unavailable/);failed=false;
}
assert.equal(keys.size,10);
for(const bank of ['live','pilot','checkins','replies','moments','daily','safety']){
  const index=JSON.parse(read('voice/'+bank+'/index.json'));
  assert.deepEqual(new Set(Object.keys(index)),keys);
}
console.log('All ten coach routes and offline failures passed');
})().catch(e=>{console.error(e);process.exitCode=1});
