// Step 20 / criterion 6: node test/reduced.mjs. Reduced motion keeps the joke (Switch flipped off, light) but no box shake or tilt.
import { mkdirSync } from 'node:fs';
import { serve, launch } from './cdp.mjs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = await serve('.'), br = await launch();
let fail = false;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail = true; };
const waitIdle = async (p, ms = 20000) => {
  for (let t = 0; t < ms; t += 50) { if (await p.eval('__box.isIdle()')) return; await sleep(50); }
  throw new Error('Box never went idle');
};
// rAF sampler: max |boxX|, |boxY|, |boxTilt| and max light over one run
const REC = `(() => { const m = window.__m = { x: 0, y: 0, t: 0, light: 0, n: 0, on: false };
  (function f() { const p = __box.pose; if (m.on) { m.n++; m.x = Math.max(m.x, Math.abs(p.boxX)); m.y = Math.max(m.y, Math.abs(p.boxY));
    m.t = Math.max(m.t, Math.abs(p.boxTilt)); m.light = Math.max(m.light, p.light); } requestAnimationFrame(f); })(); })()`;
try {
  const p = await br.open(`${srv.origin}/index.html?debug`);
  await sleep(1000); // __box is not defined the instant open() returns
  await p.eval('__box.play()'); // a plain Flip
  await waitIdle(p);
  let log = await p.eval('__box.log.map(e => e.reduced)');
  ok(log.length === 1 && log[0] === false, `no emulation: log reduced = ${JSON.stringify(log)}`);

  await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await p.eval('__box.play()');
  await waitIdle(p);
  log = await p.eval('__box.log.map(e => e.reduced)');
  ok(log.length === 2 && log[1] === true, `reduce emulated: log reduced = ${JSON.stringify(log)}`);

  await p.eval(REC);
  mkdirSync('test/out', { recursive: true });
  for (const id of ['tantrum', 'lid-clap']) {
    await p.eval('__m.x = __m.y = __m.t = __m.light = __m.n = 0; __m.on = true');
    await p.eval(`__box.play(${JSON.stringify(id)})`);
    if (id === 'tantrum') { await sleep(600); await p.shot('test/out/reduced-mid.png'); }
    await waitIdle(p);
    await p.eval('__m.on = false');
    const m = await p.eval('__m'), st = await p.eval('__box.state()');
    ok(m.n > 5, `${id}: ${m.n} frames sampled`);
    ok(m.x === 0 && m.y === 0 && m.t === 0, `${id}: boxX/boxY/boxTilt max = ${m.x}/${m.y}/${m.t}`);
    ok(!st.switchOn && st.armFlipped, `${id}: Switch ends off, flipped by the Arm (${JSON.stringify(st)})`);
    console.log(`     ${id}: light max ${m.light}`);
  }
  // A6 / criterion 6 "no long travel": under reduced every big Lid or Arm move is a swap (0 ms) followed by a hold.
  // Big = |change| > 10 deg of Lid, > 0.15 armReach or > 10 deg armAngle; smaller ticks (clap, jab) may still tween.
  const BIG = { lid: 10, armReach: 0.15, armAngle: 10 };
  const ids = await p.eval(`import('/js/behaviors/index.js').then(m => m.BEHAVIORS.map(b => b.id))`);
  for (const id of ids) {
    await p.eval('__box.traces.length = 0');
    await p.eval(`__box.play(${JSON.stringify(id)})`);
    await waitIdle(p);
    const tr = await p.eval('__box.traces'), st = await p.eval('__box.state()');
    const slides = tr.filter(t => t.type === 'tween' && t.ms > 0).flatMap(t => Object.entries(t.props)
      .filter(([k, [a, b]]) => k in BIG && Math.abs(b - a) > BIG[k]).map(([k, [a, b]]) => `${k} ${+a.toFixed(2)}->${+b.toFixed(2)} in ${+t.ms.toFixed(0)} ms`));
    const holds = tr.filter(t => t.type === 'hold' && t.ms > 0).length;
    ok(!slides.length && holds > 0 && !st.switchOn && st.armFlipped,
      `${id}: no big Lid/Arm tween (${slides.join(', ') || 'none'}), ${holds} holds, Switch off by the Arm`);
  }
  ok(p.errors.length === 0, `no page errors ${p.errors.join('; ')}`);
} catch (e) { console.log('FAIL ' + e.message); fail = true; }
await br.close(); await srv.close();
process.exit(fail ? 1 : 0);
