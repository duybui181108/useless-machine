// Step 16: layout fit at phone, tablet and desktop sizes (criterion 11) and after a rotate mid-Behavior.
import { serve, launch } from './cdp.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const here = p => fileURLToPath(new URL(p, import.meta.url));
const phone = (width, height, dpr = 2) => ({ width, height, dpr, mobile: true });
const SIZES = [phone(320, 568), phone(375, 667), phone(375, 812, 3), phone(390, 844, 3), phone(412, 915),
  phone(768, 1024),
  { width: 1280, height: 800 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }];
const LANDSCAPE = phone(812, 375); // warning only: outside the brief

// returns { bad: [problems], d: switch-to-pivot distance in % of rig width }
const MEASURE = `(async () => {
  const { LEVER_PIVOT } = await import('/js/geometry.js');
  const r = id => document.getElementById(id).getBoundingClientRect();
  const se = document.scrollingElement, W = innerWidth, H = innerHeight, rig = r('rig'), mute = r('mute'), sw = r('switch');
  const bad = [];
  if (se.scrollHeight > H) bad.push('scrollHeight ' + se.scrollHeight + ' > ' + H);
  if (se.scrollWidth > W) bad.push('scrollWidth ' + se.scrollWidth + ' > ' + W);
  const inside = b => b.left >= 0 && b.top >= 0 && b.right <= W && b.bottom <= H;
  if (!inside(rig)) bad.push('rig outside viewport');
  if (!inside(mute)) bad.push('mute outside viewport');
  if (mute.left < sw.right && sw.left < mute.right && mute.top < sw.bottom && sw.top < mute.bottom) bad.push('mute overlaps switch');
  if (sw.width < 48 || sw.height < 48) bad.push('switch ' + sw.width + 'x' + sw.height + ' < 48');
  const px = rig.left + LEVER_PIVOT[0] / 400 * rig.width, py = rig.top + LEVER_PIVOT[1] / 400 * rig.height;
  const d = Math.hypot(sw.left + sw.width / 2 - px, sw.top + sw.height / 2 - py) / rig.width;
  if (d > 0.04) bad.push('switch centre ' + (d * 100).toFixed(1) + '% of rig from LEVER_PIVOT (max 4%)');
  return { bad, d: +(d * 100).toFixed(2) };
})()`;

mkdirSync(here('./out'), { recursive: true });
const srv = await serve(here('..'));
const ch = await launch();
let fails = 0;
const report = (label, bad, extra = '') => {
  console.log((bad.length ? 'FAIL ' : 'ok   ') + label + (extra ? ' ' + extra : '') + (bad.length ? ': ' + bad.join('; ') : ''));
  if (bad.length) fails++;
};
try {
  for (const s of [...SIZES, LANDSCAPE]) {
    const label = `${s.width}x${s.height}`;
    const p = await ch.open(srv.origin + '/index.html?debug', s);
    await sleep(800);
    const m = await p.eval(MEASURE);
    await p.shot(here(`./out/fit-${label}.png`));
    if (s === LANDSCAPE) console.log((m.bad.length ? 'warn ' : 'ok   ') + label + ' (landscape phone, not required)' + (m.bad.length ? ': ' + m.bad.join('; ') : ''));
    else report(label, m.bad, `pivot offset ${m.d}%`);
    if (p.errors.length) { console.log('FAIL console errors at ' + label + ': ' + p.errors.join(' | ')); fails++; }
    await p.close();
  }
  // rotate mid-Behavior
  const p = await ch.open(srv.origin + '/index.html?debug', phone(375, 812, 3));
  await sleep(1000);
  await p.eval(`window.__box.play('tantrum'); 0`);
  await sleep(500);
  const set = s => p.send('Emulation.setDeviceMetricsOverride', { width: s.width, height: s.height, deviceScaleFactor: s.dpr, mobile: true });
  await set(LANDSCAPE); await sleep(400);
  const land = await p.eval(MEASURE);
  await set(phone(375, 812, 3)); await sleep(400);
  const back = await p.eval(MEASURE);
  report('rotate mid-tantrum, landscape (scroll only)', land.bad.filter(b => /^scroll/.test(b)));
  report('rotate mid-tantrum, back to portrait', back.bad);
  await p.close();
} finally { await ch.close(); await srv.close(); }
console.log(fails ? `${fails} failure(s)` : 'all fit');
process.exit(fails ? 1 : 0);
