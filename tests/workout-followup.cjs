const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/../coach-audio.982e95b688.js','utf8');
const add=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const {workoutMemory,workoutReply}=new Function('addDays518',
  source.slice(source.indexOf('function workoutMemory'),source.indexOf('function conversation'))+
  'return {workoutMemory,workoutReply}')(add);
const date='2027-01-01';
const row=(n,name,sets)=>({date:add(date,n),name,a:[],r:{sets}});
const rows=[row(1,'Future',5),{...row(0,'Press',9),a:[{}]},row(-1,'Row',4),row(-2,'Press',3)];
assert.equal(workoutMemory(rows,date),'Press · 2027-01-01 · 1 set · Previous 2026-12-30 · 3 sets');
assert.equal(workoutMemory([],date),'');
const lines=new Set();
for(const [coach,bank] of Object.entries(require('../voice/moments/index.json'))){
  const reply=(n,dates=[])=>workoutReply(date,add(date,n),new Set(dates),coach);
  assert.match(reply(-1).text,/Next workout/);
  assert.equal(reply(0).past,false);
  assert(reply(1).past);
  assert(reply(1,[date]).logged);
  assert.equal(reply(7),null);
  lines.add(reply(0,[date]).text);
  lines.add(reply(0,[date,add(date,-1)]).text);
  for(const i of [1,2])assert(bank.recap['focus-session-'+i]);
}
assert.equal(lines.size,20);
