// Step 18 / criterion 8: smoothness under 4x CPU slowdown. node test/perf.mjs [runs] [--headless]
// Frame timing is from rAF timestamps in Chrome only (same limits as P1): no GPU/compositor view, no Firefox/Safari.
import { serve, launch } from './cdp.mjs';
const RUNS = +process.argv.find(a => /^\d+$/.test(a)) || 3, headed = !process.argv.includes('--headless');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const VPS = [{ name: '375x812', width: 375, height: 812, mobile: true, dpr: 2 }, { name: '1280x800', width: 1280, height: 800 }];
// Each step: a Behavior id, and optionally an Interruption id played 400 ms in (whack is forced via play, not a random pick).
const STEPS = [['tantrum'], ['quadruple-clap'], ['hesitant'], ['fake-out', 'whack']];
const WORST = 50; // ms: no single frame after the unlock may take longer than 3 frames

const INJECT = `(() => {
  const P = window.__perf = { long: [], d: [], rec: false };
  new PerformanceObserver(l => P.long.push(...l.getEntries().map(e => e.duration))).observe({ type: 'longtask', buffered: false });
  let last = null;
  (function f(t) { if (P.rec) { if (last !== null) P.d.push(t - last); last = t; } else last = null; requestAnimationFrame(f); })(0);
})()`;
const waitIdle = async (p, ms = 15000) => {
  for (let t = 0; t < ms; t += 50) { if (await p.eval('__box.isIdle()')) return; await sleep(50); }
  throw new Error('Box never went idle');
};

const srv = await serve('.'), br = await launch({ headed }), rows = [];
let fail = false;
try {
  for (const vp of VPS) for (let r = 1; r <= RUNS; r++) {
    const p = await br.open(`${srv.origin}/index.html?debug`, { ...vp, cpu: 4 });
    await sleep(1500);
    await p.eval(INJECT);
    // Warm-up Flip: the first Flip unlocks audio (new AudioContext, a one-off 200-350 ms frame in headless/4x runs).
    // It is measured on its own ('unlock ms', not judged) so the worst-frame bar below judges only the Behaviors.
    await p.eval(`__perf.rec = true; __box.play('quick-dismissal')`); await sleep(100); await waitIdle(p);
    const unlock = Math.max(...await p.eval('__perf.rec = false; __perf.d.splice(0)'));
    for (const [id, interrupt] of STEPS) {
      await waitIdle(p);
      await p.eval(`__perf.rec = true; __box.play(${JSON.stringify(id)})`);
      if (interrupt) { await sleep(400); await p.eval(`__box.play(${JSON.stringify(interrupt)})`); }
      await sleep(100); await waitIdle(p);
      await p.eval('__perf.rec = false');
    }
    const { long, d } = await p.eval('({ long: __perf.long, d: __perf.d })');
    const s = [...d].sort((a, b) => a - b), onTime = d.filter(x => x <= 25).length / d.length * 100, med = s[s.length >> 1];
    const longs = long.filter(x => x > 50).length;
    const ok = longs === 0 && onTime >= 95 && med <= 17.5 && s.at(-1) <= WORST && p.errors.length === 0;
    if (!ok) fail = true;
    rows.push({ viewport: vp.name, run: r, frames: d.length, 'on-time %': +onTime.toFixed(1), 'median ms': +med.toFixed(1), 'worst ms': +s.at(-1).toFixed(0), 'unlock ms': +unlock.toFixed(0), 'long tasks': longs, errors: p.errors.length, pass: ok });
    await p.close();
  }
} finally { await br.close(); await srv.close(); }
console.log(`Chrome ${headed ? 'headed' : 'headless'}, CPU 4x, Behaviors: tantrum, quadruple-clap, hesitant, fake-out+whack (rAF-based)`);
console.table(rows);
console.log(fail ? 'FAIL' : 'PASS');
process.exit(fail ? 1 : 0);
