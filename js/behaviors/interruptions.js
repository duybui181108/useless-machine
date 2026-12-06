// Interruption Behaviors. Each starts from any pose: it reads b.pose, never lowers the Lid while the Arm is out,
// and its first tween also settles the shake and light the cancelled Behavior may have left.
const SETTLE = { boxX: 0, boxY: 0, boxTilt: 0, light: 0 };

export default [
  {
    // "And STAY down": slaps the Switch off and holds it there.
    id: 'block-pin', tier: 'interruption', kinds: { again: 1, beaten: 0.3 },
    async run(b) {
      b.sound('clack');
      await b.tween({ lid: Math.max(b.pose.lid, 45), ...SETTLE }, 80, 'out');
      b.whirr(150);
      await b.tween({ armReach: 1, armAngle: 0 }, 90);
      await b.flipOff();
      // The pin: positive armAngle bends the finger down (negative lifts it), and 1.05 plants it on the lever's foot.
      await b.tween({ armReach: 1.05, armAngle: 10 }, 80);
      await b.hold(500);
      for (let i = 0; i < 3; i++) { await b.tween({ armAngle: 3 }, 110); await b.tween({ armAngle: 10 }, 110); } // pat-pat: good lever
      await b.hold(400 + b.rng() * 800);
      await b.tween({ armReach: 1, armAngle: 0 }, 100);
      await b.tween({ armReach: 0 }, 150);
      b.sound('thunk');
      await b.tween({ lid: 0 }, 100, 'in');
    },
  },
  {
    // The Lid flaps at the Visitor, then one sharp swing. An Arm already out ducks in first (the wind-up),
    // so the flap's low point never meets an Arm outside the Box.
    id: 'whack', tier: 'interruption', kinds: { again: 1, beaten: 0.5 },
    async run(b) {
      await b.tween({ lid: Math.max(b.pose.lid, 45), armReach: 0, armAngle: 0, ...SETTLE }, 80, 'out');
      if (b.reduced) { // one Lid tick plus the sound; the swing is a swap
        b.sound('clack');
        await b.tween({ lid: Math.min(b.pose.lid + 10, 85) }, 60); // a tick up, even from a Lid already above 55
        await b.tween({ armReach: 1 }, 0);
      } else {
        b.sound('clack');
        await b.tween({ lid: 20 }, 60);
        b.sound('clack');
        await b.tween({ lid: 55, armAngle: -25 }, 60);
        b.whirr(100);
        await b.tween({ armReach: 1, armAngle: 0 }, 70, 'in');
      }
      await b.flipOff();
      await b.tween({ armReach: 0 }, 120);
      b.sound('clack');
      await b.tween({ lid: 0 }, 80, 'in');
    },
  },
  {
    // "I'll do it MYSELF": mainly after the Visitor beat it to the Switch, so the press often only clicks.
    id: 'insist', tier: 'interruption', kinds: { beaten: 1, again: 0.7 }, // again 0.7: breaks block-pin/whack ping-pong under fast Flips
    async run(b) {
      await b.tween({ lid: Math.max(b.pose.lid, 40), ...SETTLE }, 120);
      b.whirr(250);
      await b.tween({ armReach: 1 }, 250);
      // A firm jab down onto the lever (positive armAngle bends the finger down). The Switch may already be off: then it only clicks.
      await Promise.all([b.flipOff(), b.tween({ armReach: 1.05, armAngle: 12 }, 80)]); // the jab takes armReach over from flipOff's push
      await b.hold(300);
      // ow: that jab hurt, so it shakes its hand out before going in
      await b.tween({ armReach: 0.8, armAngle: 0 }, 120);
      for (let i = 0; i < 3; i++) { await b.tween({ armAngle: -12 }, 70); await b.tween({ armAngle: 10 }, 70); }
      await b.tween({ armReach: 0, armAngle: 0 }, 200);
      b.sound('thunk');
      await b.tween({ lid: 0 }, 150, 'in');
    },
  },
];
