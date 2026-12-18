// Run every MyFit test: the quick node tests in tests/, then the browser tests in tests/browser/.
//   node tests/run.cjs            everything
//   node tests/run.cjs --quick    node tests only
//   node tests/run.cjs food       only files whose name contains "food"
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const args = process.argv.slice(2), quick = args.includes('--quick'), only = args.filter((a) => !a.startsWith('--'));
const pick = (dir, re) => fs.readdirSync(dir).filter((f) => re.test(f)).sort().map((f) => path.join(dir, f))
  .filter((f) => !only.length || only.some((o) => path.basename(f).includes(o)));
const files = pick(__dirname, /\.cjs$/).filter((f) => path.basename(f) !== 'run.cjs')
  .concat(quick ? [] : pick(path.join(__dirname, 'browser'), /\.test\.cjs$/));

let failed = [];
const t0 = Date.now();
for (const f of files) {
  const r = spawnSync(process.execPath, [f], { encoding: 'utf8', timeout: 180000 });
  const name = path.relative(path.join(__dirname, '..'), f);
  if (r.status === 0) console.log(`✓ ${name}${/skipped/.test(r.stdout) ? ' (skipped: Playwright not installed)' : ''}`);
  else { failed.push(name); console.log(`✗ ${name}\n${(r.stdout + r.stderr).trim().split('\n').slice(0, 15).map((l) => '    ' + l).join('\n')}`); }
}
console.log(`\n${files.length - failed.length}/${files.length} passed in ${Math.round((Date.now() - t0) / 1000)}s`);
process.exit(failed.length ? 1 : 0);
