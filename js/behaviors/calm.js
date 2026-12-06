// Calm Behaviors (step 11 adds hesitant, peek-then-flip, sluggish).
export default [
  {
    id: 'quick-dismissal', tier: 'calm', home: 0.5, spread: 1.0,
    async run(b) {
      b.whirr(250);
      await b.tween({ lid: 45 }, 120, 'out');
      await b.tween({ armReach: 1 }, 220);
      await b.flipOff();
      await b.tween({ armReach: 0 }, 200);
      b.sound('thunk');
      await b.tween({ lid: 0 }, 150, 'in');
    },
  },
];
