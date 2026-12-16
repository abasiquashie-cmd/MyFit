// Leah's clips live in voice/Leah-Rivers. Nothing may point at the old Maya-Rivers folder again.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
assert.ok(fs.existsSync(path.join(root,'voice/Leah-Rivers/introduction.mp3')),'voice/Leah-Rivers is missing');
assert.ok(!fs.existsSync(path.join(root,'voice/Maya-Rivers')),'voice/Maya-Rivers should not exist');
const bad=[];
(function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){
  if(f.name==='.git'||f.name==='node_modules'||f.name==='voice'&&d===root)continue;
  const p=path.join(d,f.name);
  if(f.isDirectory())walk(p);
  else if(/\.(js|cjs|html|css|json|md|webmanifest)$/.test(f.name)&&f.name!=='no-maya-rivers.cjs'&&fs.readFileSync(p,'utf8').includes('Maya-Rivers'))bad.push(path.relative(root,p));
}})(root);
assert.deepEqual(bad,[],'Old Maya-Rivers path still referenced');
console.log('ok: no Maya-Rivers references');
