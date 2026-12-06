// Annoyance (decaying 0..1 level) and Behavior selection with a global never-twice rule.
const HALF_LIFE = 2500;

export function createMood({ behaviors, now = () => performance.now(), rng = Math.random }) {
  let level = 0, at = now(), last = null;
  const decayed = () => Math.min(1, Math.max(0, level * 0.5 ** ((now() - at) / HALF_LIFE)));
  const add = (n) => { level = Math.min(1, decayed() + n); at = now(); };
  const regular = behaviors.filter((b) => b.tier !== 'interruption');
  const interruptions = behaviors.filter((b) => b.tier === 'interruption');

  function pick(kind, force) {
    let chosen;
    if (force != null) chosen = behaviors.find((b) => b.id === force);
    else {
      const pool = kind === 'flip' ? regular : interruptions;
      const a = decayed();
      const weight = kind === 'flip'
        ? (b) => (b.weight ?? 1) * Math.exp(-(((a - b.home) / (b.spread ?? 0.3)) ** 2))
        : (b) => (b.weight ?? 1) * (b.kinds?.[kind] ?? 0);
      const others = pool.filter((b) => b.id !== last);
      const cands = others.length ? others : pool; // fall back only for a one-member pool
      const ws = cands.map(weight);
      let r = rng() * ws.reduce((s, w) => s + w, 0);
      chosen = cands.find((_, i) => (r -= ws[i]) < 0) ?? cands[cands.length - 1];
    }
    if (chosen) last = chosen.id;
    return chosen;
  }

  return {
    annoyance: decayed,
    flip: () => add(0.12),
    interrupt: () => add(0.2),
    pick,
    get last() { return last; },
  };
}
