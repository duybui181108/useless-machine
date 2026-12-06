// Furious Behaviors (step 13): the Box at its angriest.
export default [
  {
    id: 'quadruple-clap', tier: 'furious', home: 0.85,
    async run(b) {
      const open = b.reduced ? 8 : 25; // reduced: tiny ticks, same four clacks
      for (let i = 0; i < 4; i++) {
        b.sound('clack');
        await b.tween({ lid: open }, 60, 'out');
        await b.tween({ lid: 0 }, 60, 'in');
      }
      b.whirr(170);
      await b.tween({ lid: 60 }, 70, 'out');
      await b.tween({ armReach: 1 }, 100);
      await b.flipOff();
      await b.tween({ armReach: 0 }, 100);
      b.sound('clack');
      await b.tween({ lid: 0 }, 60, 'in');
    },
  },
  {
    id: 'tantrum', tier: 'furious', home: 0.95,
    async run(b) {
      b.sound('buzz');
      await b.tween({ light: 1 }, 50, 'out');
      if (b.reduced) {
        // No shake: the light stutters instead, with a hold so the buzz still reads.
        for (const l of [0, 1, 0, 1, 0, 1]) await b.tween({ light: l }, 100, 'linear');
        await b.hold(300);
      } else {
        const dips = [0, 1, 0, 1, 0, 1, 1, 1]; // three light pulses across eight shakes
        for (let i = 0; i < 8; i++) {
          const s = i % 2 ? -1 : 1;
          await b.tween({ boxX: 3 * s, boxTilt: 1.5 * s, light: dips[i] }, 40, 'linear');
        }
        await b.tween({ boxX: 0, boxTilt: 0 }, 50, 'out');
      }
      b.sound('creak');
      b.whirr(150);
      await b.tween({ lid: 70 }, 60, 'out');
      await b.tween({ armReach: 1 }, 90);
      await b.flipOff();
      await b.tween({ armReach: 0 }, 90);
      b.sound('clack');
      await b.tween({ lid: 0 }, 50, 'in');
      await b.tween({ light: 0 }, 150);
    },
  },
];
