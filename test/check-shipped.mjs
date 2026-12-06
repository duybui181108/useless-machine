// node test/check-shipped.mjs [--url <live base>]  -- language, no storage, no proto, first-load size (criteria 9, 10)
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { launch, serve } from './cdp.mjs';

const root = resolve(import.meta.dirname, '..');
const live = process.argv.includes('--url') ? process.argv[process.argv.indexOf('--url') + 1] : null;
const git = a => execSync('git ' + a, { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
const fails = [];
const vi = p => new RegExp(p.replace(/@/g, String.fromCharCode(92) + 'u'), 'i'); // '@' = backslash-u, so this file holds no Vietnamese itself
const hits = (re, files, label) => {
  for (const f of files) readFileSync(resolve(root, f), 'utf8').split('\n').forEach((l, i) => {
    if (re.test(l) || re.test(l.normalize('NFD'))) fails.push(`${label}: ${f}:${i + 1}: ${l.trim().slice(0, 80)}`);
  });
};

const files = [...new Set([...git('ls-files'), ...git('ls-files --others --exclude-standard')])].filter(f => !f.startsWith('test/out/'));
hits(vi('[@0102@0103@0110@0111@01A0@01A1@01AF@01B0@1EA0-@1EF9]|[aeiouy][@0300@0301@0303@0309@0323]'), files, 'vietnamese');
hits(/localStorage|sessionStorage|document\.cookie|indexedDB|caches\.open/, files.filter(f => f === 'index.html' || f.startsWith('js/')), 'storage');
for (const f of git('ls-files proto')) fails.push('proto: ' + f);

// size: every resource of a first load of index.html (navigation + resource timing)
const srv = live ? null : await serve(root);
const base = (live || srv.origin).replace(/\/$/, '');
const browser = await launch();
const page = await browser.open(base + '/index.html');
await new Promise(r => setTimeout(r, 2500));
const res = await page.eval(`JSON.stringify([performance.getEntriesByType('navigation'), performance.getEntriesByType('resource')].flat().map(e => [e.name, e.transferSize]))`);
await browser.close();
let total = 0; const rows = [];
for (const [url, ts] of JSON.parse(res)) {
  if (new URL(url).origin !== new URL(base).origin) { fails.push('offsite request: ' + url); continue; }
  const size = live ? ts : gzipSync(Buffer.from(await (await fetch(url)).arrayBuffer()), { level: 6 }).length + 300;
  rows.push([size, url.slice(base.length)]); total += size;
}
rows.forEach(([s, u]) => console.log(String(s).padStart(8), u));
console.log(`first-load transfer: ${total} bytes (${(total / 1000).toFixed(1)} KB, ${live ? 'real transfer' : 'gzip-6 + 300 B/request'}, ${rows.length} requests)`);
if (total >= 150000) fails.push(`size: ${total} >= 150000`);
else if (total > 100000) console.log('WARN: above 100 000 bytes');
if (srv) await srv.close();

fails.forEach(f => console.log('FAIL ' + f));
console.log(fails.length ? `FAIL (${fails.length})` : `PASS (${files.length} files scanned)`);
process.exit(fails.length ? 1 : 0);
