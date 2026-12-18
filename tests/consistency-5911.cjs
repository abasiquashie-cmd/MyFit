// 5.91.1 consistency fixes: one workout length everywhere, no plan change mid-workout,
// Enter searches food, and the chat composer covers what scrolls under it.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const app=read('app.0e88dd83c2.js'),feat=read('features.b30b9eaf5b.js'),ai=read('aichat.js'),html=read('index.html'),sw=read('sw.js');

// Changed files are re-downloaded by installed apps.
for(const f of ['app.0e88dd83c2.js?v=5911','features.b30b9eaf5b.js?v=5911','aichat.js?v=5911']){
 assert.ok(html.includes(f),'index.html loads '+f);
 assert.ok(sw.includes('"'+f+'"'),'sw.js caches '+f);
}
assert.ok(/const CACHE = 'myfit-fresh-v5-consistency-5911'/.test(sw),'service worker cache renamed');

// 1. Session length: the Workout tab estimate is shared, and every "today's workout" length uses it.
assert.ok(/plan: plan, minutes: minutes \}/.test(feat),'fuller539.minutes is exported');
assert.ok(/var est = estimate\(day, rows\)/.test(feat),'Workout tab uses the shared estimate');
assert.ok(app.includes(',c=window.fuller539?.minutes?.(r)||sessionMinutes516()||45;'),'Today card uses the estimate');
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

console.log('ok: 5.91.1 consistency fixes');
