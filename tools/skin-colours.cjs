// 7.38.0 Every colour in the app goes through one shared list, so a look (skins.js) can change it.
//   node tools/skin-colours.cjs          turns new plain colours into var(--k-<colour>,<colour>) and refreshes the list in skins.js
//   node tools/skin-colours.cjs --check  changes nothing; lists plain colours that a look could not reach (the test runs this)
// The second half of each var() is the original colour: with no look chosen nothing is set, so the app is exactly as drawn.
// --k- is any colour; --s- is a dark shadow, which must stay a shadow in the light looks.
// Left alone: art and paper that look the same in every skin (see SKIP and KEEP) and anything drawn on a canvas.
const fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..');
const SKIP = new Set(['arrival.css', 'arrival.js', 'skins.js', 'themes.css', 'sw.js']); // Maya's front desk photo; the looks themselves
const KEEP = [ // [file or *, text just before the colour, or a pattern the surrounding rule matches]
  ['bodyfocus.js', /\.bf700-chip(\.bm710-(tone|slim))?\.on\{[^}]*$/], ['bodyfocus.js', /\.bm710-(svg|p[.>:{][^{]*|p|tag[^{]*|key \.k-[a-z]+:before|mini\.on[^{]*)\{[^}]*$/],
  ['report.js', /var PAPER = [^\n]*$/], ['report.js', /\(bad \? '[^']*$/], ['report.js', /\(bad \? '#b3261e' : '$/], ['report.js', /g\.change < -2 \? '[^']*$/], ['report.js', /g\.change < -2 \? '#b3261e' : '$/],
  ['*', /(fillStyle|strokeStyle)\s*=\s*["'][^"']*$/],
  ['*', /(#lgGate1|#mu591|#sheet517)\{position:fixed;inset:0;[^}]*background:$/], // the dark behind an open window
  ['*', /(\.fig523 small,\.th523 small|\.lb523)\{[^}]*$/], // labels on photos
  ['scenes764.js', /\b(base: |tone: \[)[^\]\n]*$/], ['scenes764.css', /(^|\n)(\.scene764-on|#app \.sc-tag span)[^}]*$/] // the scene on Today is a photo with white words, in a light look too
];
const RE = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)|(?<=(?:color|background|border(?:-[a-z]+)?|fill|stroke)\s*:\s*)(?:white|black)(?![a-zA-Z -]*[a-z(])/g;

function key(t) {
  let c = t.toLowerCase(); if (c === 'white') c = '#ffffff'; if (c === 'black') c = '#000000';
  if (c[0] === '#') { let h = c.slice(1); if (h.length < 5) h = [...h].map((x) => x + x).join(''); return h; }
  const n = c.match(/[\d.]+/g).map(Number), h = (v) => Math.round(v).toString(16).padStart(2, '0');
  return n.slice(0, 3).map(h).join('') + (n.length > 3 && n[3] < 1 ? h(n[3] * 255) : '');
}
function files() {
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  return [...new Set([...idx.matchAll(/(?:src|href)="([a-z0-9-]+\.(?:js|css))/g)].map((m) => m[1]))].filter((f) => !SKIP.has(f)).sort();
}
function scan(f, s) { // every colour in the file: {at, text, done, key, shadow, keep}
  const out = []; let m; RE.lastIndex = 0;
  while ((m = RE.exec(s))) {
    const t = m[0], a = m.index, prev = s[a - 1] || '', back = s.slice(Math.max(0, a - 700), a);
    if (/^#\d{3,8}$/.test(t) && prev === '&') continue; // &#39;
    if (t[0] === '#' && !/[\s:,('"`]/.test(prev)) continue; // url(#id), href="page#id"
    if (t[0] === '#' && /(?:querySelector(?:All)?|closest|matches)\(['"`][^'"`]*$/.test(back)) continue;
    if (t[0] === '#' && /^\s*[{.>[:]/.test(s.slice(a + t.length)) && !/:\s*$/.test(back)) continue; // a selector such as #add
    if (/var\(--[ks]-[0-9a-f]{6,8},$/.test(back)) { out.push({ at: a, text: t, done: true, name: back.match(/--([ks]-[0-9a-f]{6,8}),$/)[1] }); continue; }
    if (/(?:^|[\s;{}])\/\*(?:(?!\*\/)[^])*$/.test(back) || /(^|\n)\s*\/\/[^\n]*$/.test(back)) continue; // a comment
    if (KEEP.some((k) => (k[0] === '*' || k[0] === f) && k[1].test(back))) continue;
    const prop = (back.match(/([a-zA-Z-]+)\s*[:=]\s*["'`]?[^;{}"'`]*$/) || [])[1] || '';
    const k = key(t), dark = [0, 2, 4].every((i) => parseInt(k.slice(i, i + 2), 16) < 48);
    out.push({ at: a, text: t, done: false, name: ((/shadow|filter/i.test(prop) && dark) ? 's-' : 'k-') + k });
  }
  return out;
}
function run(check) {
  const names = new Set(), plain = [];
  for (const f of files()) {
    const p = path.join(ROOT, f); let s = fs.readFileSync(p, 'utf8'); const hits = scan(f, s); let out = '', at = 0;
    for (const h of hits) {
      names.add(h.name); if (h.done) continue;
      plain.push(f + ':' + (s.slice(0, h.at).split('\n').length) + ' ' + s.slice(Math.max(0, h.at - 50), h.at + 24).replace(/\s+/g, ' '));
      out += s.slice(at, h.at) + 'var(--' + h.name + ',' + h.text + ')'; at = h.at + h.text.length;
    }
    if (!check && at) fs.writeFileSync(p, out + s.slice(at));
  }
  const list = [...names].sort(), sk = path.join(ROOT, 'skins.js');
  const src = fs.existsSync(sk) ? fs.readFileSync(sk, 'utf8') : '', had = (src.match(/var NAMES = '([^']*)'/) || [])[1] || '';
  if (!check && src) fs.writeFileSync(sk, src.replace(/var NAMES = '[^']*'/, "var NAMES = '" + list.join(' ') + "'"));
  return { plain, names: list, missing: list.filter((n) => !had.split(' ').includes(n)) };
}
module.exports = { run };
if (require.main === module) {
  const check = process.argv.includes('--check'), r = run(check);
  console.log((check ? 'plain colours: ' : 'converted: ') + r.plain.length + ', colours in the list: ' + r.names.length);
  if (process.argv.includes('--show') || check) r.plain.forEach((x) => console.log('  ' + x));
}
