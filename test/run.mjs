// node test/run.mjs [--reduced] [--headed] [--viewport WxH] [--base URL] [--timeout ms] page[?query]...
import { resolve } from 'node:path';
import { launch, serve } from './cdp.mjs';

const a = process.argv.slice(2), opt = { timeout: 60000 }, pages = [];
for (let i = 0; i < a.length; i++) {
  if (a[i] === '--reduced') opt.reduced = true;
  else if (a[i] === '--no-result') opt.noResult = true;
  else if (a[i] === '--headed') opt.headed = true;
  else if (a[i] === '--viewport') opt.viewport = a[++i];
  else if (a[i] === '--base') opt.base = a[++i];
  else if (a[i] === '--timeout') opt.timeout = +a[++i];
  else pages.push(a[i]);
}
if (!pages.length) { console.error('usage: node test/run.mjs [--reduced] [--headed] [--viewport WxH] [--base URL] [--timeout ms] page[?query]...'); process.exit(2); }
const [width, height] = opt.viewport ? opt.viewport.split('x').map(Number) : [1280, 800];

const srv = opt.base ? null : await serve(resolve(import.meta.dirname, '..'));
const base = (opt.base || srv.origin).replace(/\/$/, '');
const browser = await launch({ headed: opt.headed });
let bad = 0;
for (const p of pages) {
  const page = await browser.open(`${base}/${p.replace(/^\.?\//, '')}`, { width, height, reduced: opt.reduced });
  let r, t0 = Date.now();
  const plain = opt.noResult || !p.startsWith('test/'); // plain pages (index.html) have no __result: wait 1.5 s, count only console errors
  try {
    if (plain) { await new Promise(ok => setTimeout(ok, 1500)); r = { total: 0, failures: [] }; }
    else {
      while (!(r = await page.eval('window.__result')) && Date.now() - t0 < opt.timeout) await new Promise(ok => setTimeout(ok, 100));
      await new Promise(ok => setTimeout(ok, 300)); // errors thrown just after done() still count
    }
  } catch (e) { page.errors.push('eval: ' + e.message); }
  const f = r ? r.failures.map(x => `${x.name}: ${x.msg}`) : ['timeout: no window.__result'];
  if (r && !plain && r.total === 0) f.push('no tests ran'); // a result page with 0 tests proves nothing
  f.push(...page.errors);
  if (f.length) { bad++; console.log(`FAIL ${p}: ${f.join('; ')}`); } else console.log(`PASS ${p} (${plain ? 'no result' : r.total + ' tests'})`);
  await page.close();
}
await browser.close(); await srv?.close();
process.exit(bad ? 1 : 0);
