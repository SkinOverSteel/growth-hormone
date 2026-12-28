import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const html = (route) => readFileSync(`dist/${route}index.html`, 'utf8');
for (const page of ['axis', 'updates']) {
  assert.ok(existsSync(`dist/${page}/index.html`), `Missing ${page} page`);
  assert.ok(html('').includes(`href="/${page}"`));
  assert.ok(readFileSync('dist/sitemap.xml','utf8').includes(`/${page}</loc>`));
}
assert.match(html(''), /independent reference/i);
assert.match(html(''), /href="\/products#compare"/);
assert.match(html('claims/'), /data-copy-claim/);
assert.match(html('updates/'), /ghd-replacement-qol/);
console.log('Edition links, history and claim controls verified.');
