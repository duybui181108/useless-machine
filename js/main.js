// Conductor: turns Switch clicks into Flips or Interruptions, runs the picked Behavior, owns the Switch state.
import { createEngine } from './engine.js';
import { createWriter } from './pose-writer.js';
import { createMood } from './mood.js';
import { createSound } from './sound.js';
import { createAnnouncer } from './announce.js';
import { BEHAVIORS } from './behaviors/index.js';

const $ = id => document.getElementById(id);
const sw = $('switch'), mute = $('mute');
const params = new URLSearchParams(location.search);
const debug = params.has('debug'), force = debug ? params.get('force') : null;

const engine = createEngine({ render: createWriter() });
const mood = createMood({ behaviors: BEHAVIORS });
const sound = createSound();
const say = createAnnouncer($('status'));
const log = [];
let switchOn = false, armFlipped = false, current = null; // current: token of the latest start()

function setSwitch(on, text) {
  switchOn = on;
  sw.setAttribute('aria-checked', String(on));
  say(text);
}

// Synchronous: the audio unlock must happen inside the click (iOS). forced: a Behavior id that overrides the pick.
function onSwitch(forced = force) {
  sound.unlock();
  sound.play('click'); // the Visitor's own flip
  let kind;
  if (!switchOn) {
    setSwitch(true, 'Switch on');
    kind = engine.busy ? 'again' : 'flip';
    if (kind === 'again') mood.interrupt(); else mood.flip();
  } else { // the Visitor switched it off before the Arm did
    setSwitch(false, 'Switch off');
    kind = 'beaten';
    mood.interrupt();
  }
  start(mood.pick(kind, forced) ?? mood.pick(kind), kind); // an unknown forced id falls back to a normal pick
}

// b (the Behavior's API): tween, hold, home, speed, reduced from the engine, plus
// flipOff(ms = 50), sound(cue), whirr(ms), annoyance, kind, rng, pose (the engine's live pose object).
function start(beh, kind) {
  const a = mood.annoyance(), speed = 1 + 0.6 * a;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; // read per start: covers a live change
  sound.stopWhirr();
  armFlipped = false;
  log.push({ t: performance.now(), kind, id: beh.id, tier: beh.tier, annoyance: a, speed, reduced });
  const me = current = {};
  const live = () => current === me; // a cancelled run's helpers must not touch the Switch, the live region or the sound
  const extend = b => ({
    flipOff(ms = 50) {
      if (live()) {
        armFlipped = true;
        if (switchOn) setSwitch(false, 'The Box switched it off');
        sound.play('click', { annoyance: a });
      }
      return b.tween({ lever: 0 }, ms, 'in');
    },
    sound(cue) { if (live()) sound.play(cue, { annoyance: a }); },
    whirr(ms) { if (live()) sound.whirr(ms / speed, { annoyance: a }); }, // ms at speed 1, like tween and hold
    annoyance: a, kind, rng: Math.random, pose: engine.pose,
  });
  engine.run(async b => {
    b.tween({ lever: switchOn ? 1 : 0 }, 60, 'out'); // not awaited: the lever snaps while the Behavior starts
    if (beh.tier === 'calm' && kind === 'flip') await b.hold(100 + Math.random() * 500);
    await beh.run(b);
    await b.home(200); // safety net
  }, { speed, reduced, extend }).then(() => {
    if (live() && switchOn) setSwitch(false, 'The Box switched it off'); // criterion 1 even if a Behavior forgot flipOff
  });
}

sw.addEventListener('click', () => onSwitch());
mute.addEventListener('click', () => {
  sound.setMuted(!sound.muted);
  mute.setAttribute('aria-pressed', String(!sound.muted));
});

if (debug) window.__box = {
  pose: engine.pose, log, mood,
  isIdle: () => !engine.busy && !switchOn && sw.getAttribute('aria-checked') === 'false'
    && Object.values(engine.pose).every(v => Math.abs(v) < 1e-6),
  state: () => ({ switchOn, armFlipped, busy: engine.busy }),
  play: id => onSwitch(id),
  audio: { state: sound.state, masterGain: sound.masterGain },
};
