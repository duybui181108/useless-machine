// node test/shot.mjs <page[?query]> <out.png> [--viewport WxH]: open a page, wait 1 s, screenshot.
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { launch, serve } from './cdp.mjs';

const a = process.argv.slice(2), reduced = a.includes('--reduced');
if (reduced) a.splice(a.indexOf('--reduced'), 1);
const vi = a.indexOf('--viewport');
const [width, height] = vi >= 0 ? a.splice(vi, 2)[1].split('x').map(Number) : [1280, 800];
const [page, out] = a;
if (!page || !out) { console.error('usage: node test/shot.mjs <page> <out.png> [--viewport WxH]'); process.exit(2); }

const srv = await serve(resolve(import.meta.dirname, '..'));
const browser = await launch();
const p = await browser.open(`${srv.origin}/${page.replace(/^\.?\//, '')}`, { width, height, reduced });
await new Promise(ok => setTimeout(ok, 1000));
mkdirSync(dirname(resolve(out)), { recursive: true });
await p.shot(out);
for (const e of p.errors) console.log(e);
console.log(`wrote ${out} (${width}x${height})`);
await browser.close(); await srv.close();
process.exit(p.errors.length ? 1 : 0);
