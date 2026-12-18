// 5.91.1-5.91.2 consistency fixes: one workout length and name everywhere, no plan change mid-workout,
// Enter searches food, and the chat composer covers what scrolls under it.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const app=read('app.0e88dd83c2.js'),feat=read('features.b30b9eaf5b.js'),ai=read('aichat.js'),html=read('index.html'),sw=read('sw.js');

// Changed files are re-downloaded by installed apps.
// (tags are checked as "at least this release, and the same in both files", so later releases don't break this test)
for(const [f,min] of [['app.0e88dd83c2.js',5911],['features.b30b9eaf5b.js',5911],['aichat.js',5911],['fitfix2.js',5912]]){
 const tag=(html.match(new RegExp(f.replace(/\./g,'\\.')+'\\?v=(\\d+)'))||[])[1];
 assert.ok(tag&&+tag>=min,'index.html loads '+f+' at '+min+' or later');
 assert.ok(sw.includes('"'+f+'?v='+tag+'"'),'sw.js caches '+f+'?v='+tag);
}

// 1. Session length: the Workout tab estimate is shared, and every "today's workout" length uses it.
assert.ok(/plan: plan, minutes: minutes[,}\s]/.test(feat),'fuller539.minutes is exported');
assert.ok(/var est = estimate\(day, rows\)/.test(feat),'Workout tab uses the shared estimate');
assert.ok(app.includes(',c=window.fuller539?.minutes?.(r)||sessionMinutes516()||45,'),'Today card uses the estimate');
assert.ok(app.includes('about ${window.fuller539?.minutes?.(e)||sessionMinutes516()||45} minutes'),'coach quick reply uses the estimate');
assert.ok(ai.includes('fuller539.minutes(w)'),'smart chat context uses the estimate');
const left=(app+ai).match(/(?<!\|\|\s*)sessionMinutes516\(\)\s*\|\|\s*45/g)||[];
assert.equal(left.length,0,'no display falls back to the chosen session length first');

// 2. The experience question (which rebuilds the plan) is not asked during a live workout.
assert.ok(/if \(app\.querySelector\('#entryPanel'\)\) return;/.test(feat.slice(feat.indexOf('function ask(app)'),feat.indexOf('function profileRow(app)'))),'ask() skips the live workout');

// 3. Enter in the food lookup box runs the search (food name -> Health Canada, digits -> barcode).
const m=app.match(/<input id="lookup" enterkeyhint="search" onkeydown="([^"]+)"/);
assert.ok(m,'lookup input has enterkeyhint and an Enter handler');
const run=(value,mode,key='Enter',composing=false)=>{
 const calls=[];let prevented=false;
 const ctx=vm.createContext({foodMethod:mode,canadaSearch:()=>calls.push('canada'),barcodeLookup:()=>calls.push('barcode'),
  event:{key,isComposing:composing,preventDefault:()=>{prevented=true}},el:{value}});
 vm.runInContext('(function(){'+m[1]+'}).call(el)',ctx);
 return [calls.join(','),prevented];
};
assert.deepEqual(run('banana','text'),['canada',true]);
assert.deepEqual(run(' 0064200116473 ','text'),['barcode',true]);
assert.deepEqual(run('1234','text'),['canada',true],'short numbers are food names');
assert.deepEqual(run('0064200116473','barcode'),['barcode',true]);
assert.deepEqual(run('banana','text','a'),['',false],'other keys type normally');
assert.deepEqual(run('banana','text','Enter',true),['',false],'Enter that confirms IME text does not search');

// 4. Chat composer: opaque, sticky, reaches the panel edge.
const css=app.match(/\.chatin527\{[^}]+\}/)[0];
for(const bit of ['position:sticky','bottom:-18px','background:#17221c','env(safe-area-inset-bottom)'])assert.ok(css.includes(bit),'composer css has '+bit);

// 5. Cardio and stretch days (5.91.2): every screen names and starts the weekly-mix session the Workout tab shows.
const ff=read('fitfix2.js');
assert.ok(/window\.fitfix579 = \{ RANGES, planDay, decorate, mix, startMix \};/.test(ff),'fitfix579 exports mix and startMix');
assert.ok(/window\.dayName5912 = /.test(ff),'dayName5912 helper defined');
assert.ok(/const m = mix\(d, w\); if \(!m\) return;/.test(ff)&&/if \(h\) h\.textContent = m\.title;/.test(ff)&&/go\.onclick = m\.start;/.test(ff),'Workout tab card uses mix()');
assert.ok(/var mix = window\.fitfix579 && fitfix579\.mix && fitfix579\.mix\(today\(\), day\);/.test(feat),'session minutes use mix()');
for(const [bit,what] of [
 ['M5912=window.fitfix579?.mix?.(e,r)','Today card looks up the session'],
 ['${esc(M5912?.title||names[r]||"Workout")} · ${c} min','Today card title'],
 ['onclick="${M5912?"fitfix579.startMix()":"dashboardStart()"}"','Today card Start'],
 ['${busy522.on()||M5912?"":','no 20-minute version on mix days'],
 ['`Today is ${m?.title||names[e]}, about','coach quick reply'],
 ['(window.dayName5912?.(n,t)||names[n])+" today."','coach message'],
 ['window.dayName5912?.(t)||names[t],','daily rhythm timeline'],
 ['(window.fitfix579?.mix?.(day(),n))}</p>','daily briefing (and Coach tab heading)'],
])assert.ok(app.includes(bit),what);
assert.ok(ai.includes('(mx && mx.title) || names[w]'),'smart chat context names the session');
// mix() itself: right title per kind, null on strength days and for self-serve plans.
{
 const start=ff.indexOf('  function mix(d, w) {'),end=ff.indexOf('  function startMix()');
 const make=(plan,self)=>vm.runInContext('(function(){const safe=(f,d)=>{try{return f()}catch(x){return d}};const planDay=()=>PLAN;'+ff.slice(start,end)+';return mix;})()',
  vm.createContext({window:{},S:{self543:self?{wk:1}:{}},PLAN:plan,today:()=>'2026-12-19',workout:()=>'mobility',c537:{}}));
 const swim={main:'C',title:'Swimming · Steady',min:35,act:'swim'},flow={main:'M',min:12,st:{id:'full'},flow:'full'};
 assert.equal(make(swim)('2026-12-19','mobility').title,'Swimming · Steady');
 assert.equal(make(flow)('2026-12-19','rest').title,'Stretch and mobility');
 assert.equal(make(swim)('2026-12-19','pull'),null,'strength days keep their own name');
 assert.equal(make(swim,true)('2026-12-19','mobility'),null,'self-serve plans are left alone');
 assert.equal(make(null)('2026-12-19','mobility'),null,'no weekly-mix session, no change');
}

console.log('ok: 5.91.1 and 5.91.2 consistency fixes');
