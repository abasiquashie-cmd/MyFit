// Music button (5.91.0): links only go to the three music services, use no personal data, and the layer is wired in.
const assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8');
const js=read('music.js'),html=read('index.html'),sw=read('sw.js');
assert.ok(html.includes('music.js?v=5910')&&html.includes('music.css?v=5910'),'index.html loads music layer');
assert.ok(sw.includes('"music.js?v=5910"')&&sw.includes('"music.css?v=5910"'),'sw.js caches music layer');
const hosts=[...js.matchAll(/https:\/\/([a-z.]+)\//g)].map(m=>m[1]);
assert.deepEqual([...new Set(hosts)].sort(),['music.apple.com','music.youtube.com','open.spotify.com']);
assert.ok(!/fetch\(|XMLHttpRequest|new Audio|\.play\(/.test(js),'music layer must not download or play anything');
for(const c of ['Marcus','Rosa','Mason','Adrian','Simone','Priya','Carlos','Jasmine','Kenji','Leah'])assert.ok(new RegExp('\\b'+c+': \\{ pick').test(js),'coach pick for '+c);
console.log('ok: music button wiring');
