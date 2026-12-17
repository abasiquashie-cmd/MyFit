// CNF layer (5.92.0): wired in, data file present and well formed, barcode requests ask for few fields, credit line present.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const html=read('index.html'),sw=read('sw.js'),js=read('cnf.js');
assert.ok(html.includes('cnf.js?v=5920')&&sw.includes('"cnf.js?v=5920"'),'cnf layer is loaded and cached');
const file=(js.match(/cnf-data\.[0-9a-f]{10}\.json/)||[])[0];
assert.ok(file,'data file named in layer');
const text=read(file),rows=JSON.parse(text);
assert.ok(rows.length>5000,'CNF rows');
assert.ok(rows.every(r=>r.length===7&&Number.isFinite(r[2])&&Number.isFinite(r[3])),'row shape');
assert.ok(text.length<450000,'data file stays small');
assert.ok(/js\|css\|json/.test(sw),'sw saves the data file on first use, not at install');
assert.ok(!sw.includes('"'+file),'data file is not downloaded at install');
assert.ok(js.includes('fields=')&&js.includes('world\\.openfoodfacts\\.org'),'barcode lookup trimmed');
assert.ok(!/https?:\/\/[a-z]/.test(js.replace(/\/\^https:[^\n]*\n/,'')),'no other network hosts named');
assert.ok(read(html.match(/features\.[0-9a-f]{10}\.js/)[0]).includes('Canadian Nutrient File, Health Canada, 2015'),'credit line');
const map=JSON.parse(js.match(/var MAP = (\[[\s\S]*?\]);\n/)[1]);
const byCode=Object.fromEntries(rows.map(r=>[r[0],r]));
for(const [n,c,k,p,ca,f] of map){const r=byCode[c];assert.ok(r,n+' code exists');assert.deepEqual([k,p,ca,f],[r[2],r[3],r[4],r[5]],n+' values equal the CNF row');}
console.log('ok: CNF layer ('+map.length+' foods mapped, '+rows.length+' searchable)');
