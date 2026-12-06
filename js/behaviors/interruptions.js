// Interruption Behaviors (step 14 adds block-pin and whack). Each starts from any pose: it reads b.pose and never
// lowers the Lid before the Arm is in, and it settles the shake and light the cancelled Behavior may have left.
export default [
  {
    id: 'insist', tier: 'interruption', kinds: { beaten: 1, again: 0.3 },
    async run(b) {
      await b.tween({ lid: Math.max(b.pose.lid, 40), boxX: 0, boxY: 0, boxTilt: 0, light: 0 }, 120);
      await b.tween({ armReach: 1 }, 250);
      await Promise.all([b.tween({ armAngle: -12 }, 80), b.flipOff()]); // the Switch may already be off: then it only clicks
      await b.hold(300);
      await b.tween({ armReach: 0, armAngle: 0 }, 200);
      b.sound('thunk');
      await b.tween({ lid: 0 }, 150, 'in');
    },
  },
];
