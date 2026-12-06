// Test lib. Pages call test(...) then done(); the runner reads window.__result = {pass, total, failures:[{name,msg}]}.
const tests = [];
export const test = (name, fn) => tests.push({ name, fn });
export function assert(cond, msg = 'assertion failed') { if (!cond) throw new Error(msg); }
export function near(a, b, eps = 1e-6, msg = '') { if (!(Math.abs(a - b) <= eps)) throw new Error(`${msg} expected ${a} ~ ${b} (eps ${eps})`.trim()); }
export function mulberry32(seed) {
  return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export async function done() {
  const failures = [];
  for (const t of tests) { try { await t.fn(); } catch (e) { failures.push({ name: t.name, msg: String(e && e.message || e) }); } }
  const r = { pass: tests.length - failures.length, total: tests.length, failures };
  const pre = document.createElement('pre');
  pre.textContent = `${r.pass}/${r.total} passed\n` + failures.map(f => `FAIL ${f.name}: ${f.msg}`).join('\n');
  document.body.append(pre);
  window.__result = r;
  return r;
}
