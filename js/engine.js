// Pose engine (ADR 0001): the Box's pose is plain numbers, tweened by one rAF loop. Behaviors are async scripts of
// tween/hold steps under a cancel token. Cancelling freezes the pose and silences the old script; nothing rejects.

export const HOME = Object.freeze({ lid: 0, armReach: 0, armAngle: 0, lever: 0, boxX: 0, boxY: 0, boxTilt: 0, light: 0 });

const BACK = 1.5; // back-out constant: peak exactly 1.08
export const EASE = {
  linear: t => t,
  in: t => t ** 3,
  out: t => 1 - (1 - t) ** 3,
  inOut: t => t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2,
  overshoot: t => 1 + (BACK + 1) * (t - 1) ** 3 + BACK * (t - 1) ** 2,
};

const BOX = ['boxX', 'boxY', 'boxTilt'];
// Reduced motion: a Lid or Arm move bigger than this is a swap (jump, then hold for the capped time), never a slide.
const SWAP = { lid: 10, armReach: 0.15, armAngle: 10 };
const MAX_DT = 50, REDUCED_MS = 150, EPS = 1e-9;
const never = () => new Promise(() => {});

// manual: no rAF; the caller drives tick(now) (tests and fake-time pages).
export function createEngine({ render = () => {}, trace, manual = false } = {}) {
  const pose = { ...HOME };
  let clock = 0, lastNow = null, looping = false;
  let tweens = [], holds = [];   // tween: {props: {p: [from, to]}, start, ms, ease, done}; hold: {end, done}
  let token = null;              // {dead, end(bool)} of the latest run; it stays live after the script ends
  let running = false;

  const active = () => tweens.length > 0 || holds.length > 0;

  function frame(now) {
    try { tick(now); } // a throwing render must not kill the loop for good
    finally { if (active()) requestAnimationFrame(frame); else looping = false; }
  }
  function wake() {
    if (manual || looping) return;
    looping = true;
    lastNow = performance.now();
    requestAnimationFrame(frame);
  }

  function tick(now) {
    clock += lastNow === null ? 0 : Math.max(0, Math.min(now - lastNow, MAX_DT));
    lastNow = now;
    const finished = [];
    tweens = tweens.filter(tw => {
      const k = Math.min(1, (clock - tw.start) / tw.ms);
      const over = k >= 1 - EPS;
      for (const p in tw.props) { const [a, b] = tw.props[p]; pose[p] = over ? b : a + (b - a) * tw.ease(k); }
      if (over) finished.push(tw.done);
      return !over;
    });
    holds = holds.filter(h => clock < h.end - EPS || (finished.push(h.done), false));
    finished.forEach(f => f());
    render(pose);
  }

  function cancel() {
    if (!token || token.dead) return;
    token.dead = true;
    tweens = []; holds = []; // their promises never settle, so the old script stops where it awaits
    if (running) { running = false; token.end(false); }
  }

  function run(script, { speed = 1, reduced = false, extend } = {}) {
    cancel();
    const t = token = { dead: false };
    running = true;
    const result = new Promise(ok => { t.end = ok; });

    function tween(targets, ms, ease = 'inOut') {
      if (t.dead) return never();
      targets = { ...targets };
      if (reduced) {
        for (const p of BOX) if (p in targets) targets[p] = 0;
        if (ease === 'overshoot') ease = 'out';
      }
      ms /= speed;
      if (reduced) ms = Math.min(ms, REDUCED_MS);
      const props = {};
      for (const p in targets) {
        props[p] = [pose[p], targets[p]];
        const old = tweens.find(tw => p in tw.props); // a new tween on a prop replaces the running one
        if (old) {
          delete old.props[p];
          if (Object.keys(old.props).length === 0) { tweens = tweens.filter(tw => tw !== old); old.done(); } // done only when nothing of it still moves
        }
      }
      const swap = reduced && ms > 0 && Object.keys(SWAP).some(p => p in props && Math.abs(props[p][1] - props[p][0]) > SWAP[p]);
      trace?.({ type: 'tween', props: { ...props }, ms: swap ? 0 : ms, ease });
      if (swap || !(ms > 0)) {
        for (const p in props) pose[p] = props[p][1];
        render(pose);
        return swap ? wait(ms) : Promise.resolve();
      }
      return new Promise(done => {
        tweens.push({ props, start: clock, ms, ease: EASE[ease], done });
        wake();
      });
    }

    const hold = ms => t.dead ? never() : wait(ms / speed);
    function wait(ms) { // ms already scaled by speed
      trace?.({ type: 'hold', props: {}, ms });
      if (!(ms > 0)) return Promise.resolve();
      return new Promise(done => { holds.push({ end: clock + ms, done }); wake(); });
    }

    function home(ms = 200) {
      if (t.dead) return never();
      const targets = {};
      for (const p in HOME) if (pose[p] !== HOME[p] || tweens.some(tw => p in tw.props)) targets[p] = HOME[p];
      return tween(targets, ms);
    }

    const b = { tween, hold, home, speed, reduced };
    Object.assign(b, extend?.(b));
    (async () => script(b))().then(
      () => { if (!t.dead) { running = false; t.end(true); } },
      err => { if (!t.dead) { running = false; t.end(false); } reportError(err); }, // a Behavior bug: surface it, never reject
    );
    return result;
  }

  return { pose, tick, run, cancel, get busy() { return running || active(); } };
}
