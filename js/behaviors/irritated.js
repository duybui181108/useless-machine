// Irritated Behaviors (5-9): wait-then-strike, half-flip-tease, fake-out, lid-clap, troll-close.
export default [
  { // the long stare, then a sudden SNAP
    id: 'wait-then-strike', tier: 'irritated', home: 0.4,
    async run(b) {
      await b.hold(1500);
      b.sound('clack');
      await b.tween({ lid: 60 }, 70, 'out');
      await b.tween({ armReach: 1 }, 110, 'in');
      await b.flipOff();
      await b.tween({ armReach: 0 }, 120);
      b.sound('clack');
      await b.tween({ lid: 0 }, 90, 'in');
    },
  },
  { // nudges the lever halfway, lets it hang, then flicks it off
    id: 'half-flip-tease', tier: 'irritated', home: 0.45,
    async run(b) {
      await b.tween({ lid: 45 }, 150);
      await b.tween({ armReach: 1 }, 220);
      b.sound('click');
      // pose only: the Switch stays logically on. Reach 1.05 with a slight lift keeps the fingertip on the knob's left rim.
      await b.tween({ lever: 0.5, armReach: 1.05, armAngle: -3.5 }, 120);
      await b.hold(800);
      await Promise.all([b.flipOff(), b.tween({ armAngle: 8 }, 60, 'in')]); // the flick: a sharp swat down the bat
      await b.tween({ armAngle: 0 }, 90);
      await b.tween({ armReach: 0 }, 180);
      await b.tween({ lid: 0 }, 120);
    },
  },
  { // opens, thinks better of it, shuts, waits, then strikes
    id: 'fake-out', tier: 'irritated', home: 0.5,
    async run(b) {
      await b.tween({ lid: 50 }, 150);
      await b.hold(400);
      b.sound('thunk');
      await b.tween({ lid: 0 }, 150, 'in');
      await b.hold(700);
      b.sound('clack');
      await b.tween({ lid: 70 }, 70, 'overshoot');
      await b.tween({ armReach: 1 }, 120);
      await b.flipOff();
      await b.tween({ armReach: 0 }, 120);
      await b.tween({ lid: 0 }, 100);
    },
  },
  { // switches off, then slams the Lid so hard the Box hops and the Lid bounces
    id: 'lid-clap', tier: 'irritated', home: 0.55,
    async run(b) {
      await b.tween({ lid: 55 }, 100);
      await b.tween({ armReach: 1 }, 140);
      await b.flipOff();
      await b.tween({ armReach: 0 }, 130);
      b.sound('clack');
      b.sound('clack'); // doubled for the loud slam
      await b.tween({ lid: 0 }, 60, 'in');
      await b.tween({ boxY: -5 }, 0); // the slam makes the Box hop and the Lid bounce (reduced: neither, the engine zeroes boxY)
      await Promise.all([b.tween({ boxY: 0 }, 100, 'in'),
        b.reduced || b.tween({ lid: 7 }, 50, 'out').then(() => b.tween({ lid: 0 }, 50, 'in'))]);
    },
  },
  { // switches off, then lowers the Lid onto the half-withdrawn Arm and waves bye-bye from under it, giggling
    id: 'troll-close', tier: 'irritated', home: 0.4,
    async run(b) {
      await b.tween({ lid: 70 }, 150);
      await b.tween({ armReach: 1 }, 150);
      await b.flipOff();
      await b.tween({ armReach: 0.5 }, 200);
      await b.tween({ lid: 45 }, 200); // not lower: the Arm is drawn in front of the Lid, so below 45 the hand crosses its edge
      b.sound('giggle');
      for (let i = 0; i < 3; i++) { await b.tween({ armAngle: -18 }, 150); await b.tween({ armAngle: 8 }, 150); } // bye-bye!
      await b.tween({ armAngle: 0 }, 120);
      await b.hold(1000 + b.rng() * 800);
      await b.tween({ armReach: 0 }, 900);
      await b.tween({ lid: 0 }, 300);
    },
  },
];
