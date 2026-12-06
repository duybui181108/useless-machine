// Web Audio synthesis for the Box: voices -> compressor -> master gain -> destination.
// Recipes: docs/veyr/findings.md 1.2. Nothing here touches navigator.audioSession (the iOS silent switch is respected).

const ON = 0.9;
const LEAD = 0.005; // s: a cue scheduled at exactly currentTime starts part-way into its envelope and loses its attack

// A band-passed noise tap with a squared decay: the building block of click and clack.
const tap = (x, t, hz, q, peak, decay) => x.noise(t, decay + 0.005, x.filter('bandpass', hz, q, x.burst(t, peak, 0.001, decay)));

// Each recipe schedules one sound at time t through the helpers x. p = pitch factor, g = peak-gain factor.
// Chains are built inside-out: x.noise(t, dur, x.filter(..., x.burst(...))) is noise -> filter -> envelope -> bus.
const RECIPES = {
  click(x, t, p, g) { // Farnell switch click, two stages
    tap(x, t, 4000 * p, 10, 3.5 * g, 0.03);
    tap(x, t + 0.006, 4000 * p, 10, 1.5 * g, 0.03);
  },
  thunk(x, t, p, g) { // kick-like pitch drop plus a low noise tap
    const o = x.osc('triangle', t, 0.13, x.ramp(t, 0.9 * g, 0.002, 0.12));
    o.frequency.setValueAtTime(180 * p, t);
    o.frequency.exponentialRampToValueAtTime(70 * p, t + 0.045);
    x.noise(t, 0.045, x.filter('lowpass', 120 * p, 1, x.burst(t, 1.5 * g, 0.001, 0.04)));
  },
  clack(x, t, p, g) { // wooden tap and its bounce
    tap(x, t, 700 * p, 2, 3 * g, 0.02);
    tap(x, t + 0.03, 700 * p, 2, 1.5 * g, 0.02);
  },
  creak(x, t, p, g) { // wobbling sawtooth through a wooden band
    const o = x.osc('sawtooth', t, 0.3, x.filter('bandpass', 500 * p, 3, x.ramp(t, 0.5 * g, 0.03, 0.3)));
    o.frequency.setValueCurveAtTime(Float32Array.from({ length: 8 }, () => (90 + Math.random() * 16 - 8) * p), t, 0.3);
  },
  buzz(x, t, p, g) { // angry square buzz
    x.osc('square', t, 0.4, x.filter('lowpass', 1200 * p, 1, x.ramp(t, 0.15 * g, 0.01, 0.4))).frequency.value = 110 * p;
  },
  giggle(x, t, p, g) { // four rising chirps, 60 ms each with 30 ms gaps
    const v = x.gain(0), o = x.osc('triangle', t, 0.36, v);
    for (let i = 0; i < 4; i++) {
      const s = t + i * 0.09;
      o.frequency.setValueAtTime(600 * p, s);
      o.frequency.exponentialRampToValueAtTime(900 * p, s + 0.06);
      v.gain.setValueAtTime(0, s);
      v.gain.linearRampToValueAtTime(0.2 * g, s + 0.005);
      v.gain.linearRampToValueAtTime(0, s + 0.06);
    }
  },
};
export const CUES = Object.keys(RECIPES);

export function createSound({ makeContext = () => new AudioContext() } = {}) {
  let ctx = null, master = null, x = null, whirrVoice = null, muted = false, tried = false;

  function build() {
    ctx = makeContext();
    const bus = ctx.createDynamicsCompressor();
    Object.entries({ threshold: -18, knee: 12, ratio: 6, attack: 0.003, release: 0.15 }).forEach(([k, v]) => (bus[k].value = v));
    // Soft limiter: many cues starting together outrun the compressor's 3 ms attack (R9). Linear below 0.8, never above 0.96.
    const lim = ctx.createWaveShaper();
    lim.curve = Float32Array.from({ length: 1025 }, (_, i) => {
      const v = i / 512 - 1, m = Math.abs(v);
      return Math.sign(v) * (m < 0.8 ? m : 0.8 + 0.2 * Math.tanh((m - 0.8) / 0.2));
    });
    master = ctx.createGain();
    master.gain.value = muted ? 0 : ON;
    bus.connect(lim).connect(master).connect(ctx.destination);
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    x = {
      gain(v, out = bus) { const n = ctx.createGain(); n.gain.value = v; n.connect(out); return n; },
      filter(type, f, q, out) {
        const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(out); return n;
      },
      burst(t, peak, attack, decay) { // linear attack, then squared decay to 0 (Farnell's click envelope), as one curve
        const n = x.gain(0), k = Math.round(decay / attack);
        n.gain.setValueCurveAtTime(Float32Array.from({ length: k + 2 }, (_, i) => i && peak * (1 - (i - 1) / k) ** 2), t, attack * (k + 1));
        return n;
      },
      ramp(t, peak, attack, end) { // linear attack, then linear fall to 0 at t + end
        const n = x.gain(0);
        n.gain.setValueAtTime(0, t);
        n.gain.linearRampToValueAtTime(peak, t + attack);
        n.gain.linearRampToValueAtTime(0, t + end);
        return n;
      },
      noise(t, dur, out) {
        const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.connect(out);
        s.start(t, Math.random() * 0.9); s.stop(t + dur); // random offset: no two taps alike
        return s;
      },
      osc(type, t, dur, out) {
        const o = ctx.createOscillator(); o.type = type; o.connect(out); o.start(t); o.stop(t + dur);
        return o;
      },
    };
  }

  const live = () => !!master; // false before unlock and after a failed unlock
  // iOS 'interrupted' (a call, Siri): the clock is frozen, so cues would queue up and burst on resume. Drop them instead.
  const audible = () => live() && ctx.state !== 'interrupted';

  const api = {
    // Call synchronously inside the Switch's click handler: iOS only starts audio within the gesture.
    unlock() {
      if (!tried) { tried = true; try { build(); } catch { try { ctx?.close().catch(() => {}); } catch {} ctx = master = null; } }
      try { if (live() && ctx.state !== 'running') ctx.resume().catch(() => {}); } catch {}
    },
    setMuted(m) {
      muted = !!m;
      if (live()) try { master.gain.setTargetAtTime(muted ? 0 : ON, ctx.currentTime, 0.015); } catch {}
    },
    get muted() { return muted; },
    play(cue, { annoyance: a = 0 } = {}) {
      if (audible() && RECIPES[cue]) try { RECIPES[cue](x, ctx.currentTime + LEAD, 1 + 0.4 * a, 0.75 + 0.5 * a); } catch {}
    },
    whirr(ms, { annoyance: a = 0 } = {}) {
      if (!audible()) return;
      try {
        api.stopWhirr();
        const t = ctx.currentTime + LEAD, dur = Math.max(ms, 20) / 1000, f = 140 * (1 + 0.6 * a), peak = 0.25 + 0.25 * a;
        const rise = Math.min(0.04, dur / 2), fall = Math.min(0.06, dur - rise);
        const v = x.gain(0);
        v.gain.setValueAtTime(0, t);
        v.gain.linearRampToValueAtTime(peak, t + rise);
        v.gain.setValueAtTime(peak, t + dur - fall);
        v.gain.linearRampToValueAtTime(0, t + dur);
        const o = x.osc('sawtooth', t, dur, x.filter('lowpass', 900, 1, v)); // stator
        o.frequency.setValueAtTime(f, t);
        o.frequency.linearRampToValueAtTime(f * 1.15, t + dur);
        const n = x.noise(t, dur, x.filter('bandpass', 4000, 1, x.gain(0.2, v))); // rotor
        o.onended = () => { o.disconnect(); n.disconnect(); v.disconnect(); };
        whirrVoice = { o, n, v, end: t + dur };
      } catch {}
    },
    stopWhirr() {
      if (!live() || !whirrVoice) return;
      try {
        const { o, n, v, end } = whirrVoice, t = ctx.currentTime;
        whirrVoice = null;
        if (t >= end) return;
        if (v.gain.cancelAndHoldAtTime) v.gain.cancelAndHoldAtTime(t);
        else { v.gain.cancelScheduledValues(t); v.gain.setValueAtTime(v.gain.value, t); } // Firefox lacks cancelAndHoldAtTime
        v.gain.linearRampToValueAtTime(0, t + 0.01);
        o.stop(t + 0.01); n.stop(t + 0.01);
      } catch {}
    },
    state: () => ctx?.state ?? null,
    masterGain: () => master?.gain.value ?? null,
  };
  return api;
}
