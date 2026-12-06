// Calm Behaviors (1-4). Lids open to 45 before the Arm rises past 0.3 (the Arm draws in front of the Lid).
export default [
  {
    id: 'quick-dismissal', tier: 'calm', home: 0.5, spread: 1.0,
    async run(b) {
      b.whirr(250);
      await b.tween({ lid: 45 }, 120, 'out');
      await b.tween({ armReach: 1 }, 220);
      await b.flipOff();
      // ta-da: a proud little wiggle of the fingers, as if that was hard
      for (let i = 0; i < 2; i++) { await b.tween({ armAngle: -15 }, 90, 'out'); await b.tween({ armAngle: 0 }, 90, 'in'); }
      await b.tween({ armReach: 0 }, 200);
      b.sound('thunk');
      await b.tween({ lid: 0 }, 150, 'in');
    },
  },
  {
    // The Arm creeps out, backs off, then does it anyway.
    id: 'hesitant', tier: 'calm', home: 0.1,
    async run(b) {
      b.sound('creak');
      await b.tween({ lid: 45 }, 250); // plan says 40; 45 keeps the finger clear of the Lid
      b.whirr(400);
      await b.tween({ armReach: 0.45 }, 400, 'out');
      await b.hold(500);
      await b.tween({ armReach: 0.35 }, 150); // the flinch
      await b.hold(400);
      b.whirr(250);
      await b.tween({ armReach: 1 }, 250);
      await b.flipOff();
      await b.tween({ armReach: 0 }, 300);
      b.sound('thunk');
      await b.tween({ lid: 0 }, 200);
    },
  },
  {
    // Peeks, stares, shuts the Lid, thinks it over, then strikes.
    id: 'peek-then-flip', tier: 'calm', home: 0.15,
    async run(b) {
      b.sound('creak');
      await b.tween({ lid: 8 }, 200); // a real crack
      await b.tween({ armReach: 0.25, armAngle: -10 }, 250, 'out'); // a fingertip curls over the Lid's edge
      await b.hold(900); // the stare
      await b.tween({ armReach: 0, armAngle: 0 }, 100);
      b.sound('thunk');
      await b.tween({ lid: 0 }, 120);
      await b.hold(300);
      b.sound('clack');
      b.whirr(270);
      await b.tween({ lid: 60 }, 90, 'overshoot');
      await b.tween({ armReach: 1 }, 180);
      await b.flipOff();
      await b.tween({ armReach: 0 }, 180);
      b.sound('thunk');
      await b.tween({ lid: 0 }, 120);
    },
  },
  {
    // Everything in slow motion; under reduced the 150 ms cap is beaten with holds between beats.
    id: 'sluggish', tier: 'calm', home: 0.05,
    async run(b) {
      const gap = () => (b.reduced ? b.hold(600) : undefined);
      b.sound('creak');
      b.whirr(1100);
      await b.tween({ lid: 45 }, 700); // plan says 35; 45 so the long Arm travel never crosses the Lid edge
      await gap();
      // half asleep: it misses, pats the wood short of the lever twice, then finds it
      await b.tween({ armReach: 0.9, armAngle: 2 }, 900); // hovering just left of the lever
      await gap();
      // +15 at reach 0.9 puts the paw down on the wood beside the lever plate
      for (let i = 0; i < 2; i++) { await b.tween({ armAngle: 15 }, 200, 'in'); await b.tween({ armAngle: 3 }, 260, 'out'); }
      await b.hold(250);
      await b.tween({ armReach: 1, armAngle: 0 }, 500);
      await gap();
      await b.flipOff(120);
      await gap();
      await b.tween({ armReach: 0 }, 1000);
      await gap();
      b.sound('thunk');
      await b.tween({ lid: 0 }, 900, 'in');
    },
  },
];
