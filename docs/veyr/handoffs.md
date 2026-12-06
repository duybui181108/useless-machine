# Handoffs between exec steps

Contracts and gotchas that a finished step reported for later steps. Briefs for later steps name this file. Written by the exec main session.

## From step 4 (engine) — for steps 10, 11–14
- `createEngine({ render, trace, manual = false })` → `{ pose, tick(now), run(script, {speed, reduced, extend}), cancel(), busy }`. `run` resolves `true`/`false` and never rejects. `cancel()` resolves the current run with `false`.
- `b = { tween(targets, ms, ease='inOut'), hold(ms), home(ms=200), speed, reduced }` plus whatever `extend(b)` returns (merged with `Object.assign`). After a cancel, `b`'s engine methods return promises that never settle.
- **Stale side effects:** `extend` helpers such as `flipOff` or `sound` still run their side effects when called from a cancelled run. `main.js` must check the run is still current before changing state (Switch, announce, sound).
- `manual: true` → no rAF; the caller drives `tick(now)`, first tick has dt 0. Use it for fake-time tests (`test/behaviors.html`).
- `EASE`: `linear`, `in`, `out`, `inOut`, `overshoot` (back-out 1.5, peaks at 1.08). `HOME` is frozen, all 8 fields 0.
- A thrown script error goes to `reportError` (test pages fail on it) and the run resolves `false`.
- `pose` for step 14 is not an engine feature: `main.js` adds it via `extend` (plan step 10).

## From step 5 (mood) — for step 10
- `createMood({ behaviors, now, rng })` → `annoyance()`, `flip()` (+0.12), `interrupt()` (+0.2), `pick(kind, force)` with `kind` in `'flip' | 'beaten' | 'again'`, `last`.
- It expects each Behavior to export `id`, `tier` (`calm|irritated|furious|interruption`), `home` (0..1, optional `spread`, default 0.3), and for interruptions `kinds: { again, beaten }` weights. Its test fixture uses these homes: quick-dismissal 0.5 (spread 1.0), hesitant 0.1, peek-then-flip 0.15, sluggish 0.05, wait-then-strike 0.4, half-flip-tease 0.45, fake-out 0.5, lid-clap 0.55, troll-close 0.4, quadruple-clap 0.85, tantrum 0.95; block-pin {again 1, beaten 0.3}, whack {1, 0.5}, insist {0.3, 1}. The real registry must match these shapes.

## From step 6 (geometry, writer) — for steps 9, 11–14
- The art is drawn at HOME: `ARM_IN = 0`, `LEVER_OFF = 0`, `LEVER_ON = -50`; every rotation is relative to the drawing. Draw the folded Arm and the OFF lever; put `#arm-tip` at `ARM_TIP_HOME`, `#lever-tip` at `LEVER_TIP_HOME`, the elbow joint at `ELBOW` (in `#arm`'s coordinates).
- Key points (viewBox units): hinge (139.96,180)–(233.96,180); `CLIP_Y` 191.25; `LEVER_PIVOT` (272.48,191.25), lever 30 long, ±25° from vertical; `SHOULDER` (210.47,251.25); `ELBOW` (146.92,304.99); `ARM_TIP_HOME` (119.32,209.72). At reach 1 the fingertip lands exactly on `leverTip(1)`.
- Extras exported for step 9: `rotate`, `W/H/D` (220/120/150), `HOLE`, `LID`.
- **Lid/Arm overlap:** the Arm only clears the Lid when the Lid is open ≥ about 40°. Behaviors should open the Lid to at least ~45° before the Arm rises (step 14 already says `max(current, 45)`).
- At full reach the elbow is 8 units above `CLIP_Y`: a thick elbow joint gets clipped.
- Reach 1 → 1.05 moves the fingertip ~9 units while the lever tip throws ~25: the push reads as a flick.

## From step 7 (sound) — for steps 10, 11–14, 19
- `CUES = ['click','thunk','clack','creak','buzz','giggle']`. `createSound({ makeContext })` → `unlock()` (synchronous; call it inside the Switch `click` handler), `setMuted(bool)`, `muted`, `play(cue, {annoyance})`, `whirr(ms, {annoyance})`, `stopWhirr()`, `state()`, `masterGain()`. Everything is a no-op before unlock and never throws.
- A soft limiter sits after the compressor (ceiling 0.857). The whirr is the loudest voice; tune by ear later.
- Tests that are about the unlock must keep the real autoplay policy (`launch()` default); `launch({autoplay:true})` exists for other tests.

## From step 9 (art) — for steps 11–14, 16
- The Arm is always drawn in front of the Lid. Open the Lid to **at least 45° before `armReach` passes about 0.3**, or the finger crosses in front of the Lid's front edge.
- Between 0° and about 14° the Lid is seen almost edge-on and reads as a thin plank: fine in quick passes, avoid long holds there.
- Above reach ~0.9 the elbow shows at the hole and the finger lies flat over the top face toward the Switch.
- The lamp is at (258, 238); it shows only when `light` > 0.
- `#switch` is centred at (272.4,178) in viewBox units, `max(48px, 12%)` square, so it covers the knob at OFF and at ON at every size (exec 7, review A1; `fit.mjs` clicks both knob positions).
- `test/shot.mjs <page> <out.png> [--viewport WxH]` takes a screenshot; `test/out/` is git-ignored.

## From step 10 (conductor, registry) — for steps 11–15
- Each Behavior file's default export is an array. Regular entry: `{ id, tier: 'calm'|'irritated'|'furious', home, spread?, weight?, async run(b) }`. Interruption entry: `{ id, tier: 'interruption', kinds: { beaten, again }, async run(b) }`. Ids and homes must match the step 5 fixture (see "From step 5").
- `b` = engine `tween, hold, home, speed, reduced` + `flipOff(ms = 50)` (returns the lever tween to 0), `sound(cue)`, `whirr(ms)` (ms at speed 1; the conductor divides by speed), `annoyance`, `kind` (`'flip'|'beaten'|'again'`), `rng`, `pose` (the live `engine.pose`: read `b.pose.lid` when you need it, never cache it at the start).
- Stale side effects are guarded: `flipOff`, `sound`, `whirr` act only while their run is current.
- `calm.js` already holds a working `quick-dismissal`, `interruptions.js` a working `insist`; `irritated.js` and `furious.js` export `[]`. Steps 11–14 replace their file's contents and keep those working entries' behaviour.
- `test/behaviors.html?file=<calm|irritated|furious|interruptions|all>[&reduced=1][&full=1]` is each step's check. `full=1` fails until all 14 exist (expected before group E is merged).
- The signature check also runs under `reduced=1`: two Behaviors whose only difference is shake will collide there. Make reduced variants distinct by timing or poses.
- Interruption scripts must not lower the Lid while `armReach > 0.1`; mid-pose tests run with the Switch both on and off.
- After any run the conductor forces the Switch off if it is still on (safety net), so a Behavior that forgets `flipOff` would still pass criterion 1 — but the test checks that each Behavior flips the Switch itself.
- `index.html?debug` exposes `window.__box` with `play(id)`, which runs the click logic with a forced Behavior.

## From step 3 (scaffold) — for steps 9, 16, 19
- `test/run.mjs` treats any page outside `test/`, or any page with `--no-result`, as a plain page: it waits 1.5 s and fails only on console errors or exceptions.
- `#switch` is placed at `left: 60%; top: 45%` as a placeholder; step 9 sets it over the drawn lever. `body { overflow: hidden }` guarantees no scroll; step 16 may revisit.

## From steps 11–14 (Behaviors) — for steps 15–20 and review
- All 14 Behaviors are registered; `behaviors.html?file=all&full=1` passes, also with `reduced=1`.
- `armAngle` sign in this art: **negative lifts the finger, positive presses down** (the plan assumed the opposite for "press"). `block-pin` and `insist` press with `armReach` 1.05 and `armAngle` +10/+12. `half-flip-tease` uses −20 for its flick.
- Known visual limit for review: `troll-close` holds the Arm at reach 0.5 under a Lid of 25°, and the finger is drawn over the Lid's front edge (the Arm is always in front of the Lid). **Resolved in exec 7:** Lid 70 → reach 0.35 → Lid 45 for the hold.
- `__box` (with `?debug`) is not defined the instant `open()` returns; wait ~800 ms or poll before calling it.
- `shot()` in `test/cdp.mjs` throws ENOENT if `test/out/` is missing; create the folder first.

## Exec 7 (review fixes) changes to the contracts above

- **Reduced motion swaps:** under `reduced` the engine turns any tween that moves `lid` > 10°, `armReach` > 0.15 or `armAngle` > 10° into a swap: a 0 ms jump, then a hold of the capped time (≤ 150 ms). Smaller moves still tween. `test/reduced.mjs` checks all 14 Behaviors through `__box.traces` (debug only).
- **Overlap exception:** a fingertip (reach ≤ 0.3) over a crack (Lid ≥ 6°) is allowed; `peek-then-flip` uses it (Lid 8°, reach 0.25, angle −10). The `behaviors.html` check carries the same exception.
- **flipOff** also moves `armReach` to 1.04 when the finger is at the lever (reach 0.95–1.04), so the lever never swings away from it. `insist` calls `flipOff` before its jab so the jab takes `armReach` over.
- **half-flip-tease** holds at reach 1.05, angle −3.5 (fingertip on the knob's left rim) and flicks with angle +8.
- `insist` `kinds.again` is 0.7 (was 0.3); `mood.html` keeps its own fixture.
- Engine: a tween resolves only when no prop of it still moves; `trace` gets a copy of the props; a throwing `render` no longer stops the rAF loop. Conductor: a run that resolves `false` while current is followed by `home(200)`.
- Sound: cues start 5 ms after `currentTime`; nothing plays while the context is `interrupted`; whirr is capped at 150 ms under reduced motion.

## RPG restyle (after exec)

- The art is a 2D fantasy RPG scene (grass, cobblestone plaza, fence, crate with iron corners); every pivot, the hole, the knob and `#switch` keep their geometry, so `geometry.js` is unchanged.
- Only the monster's hand shows (the user asked for no head): a dark purple fuzzy arm with a fluffy cuff, a mitten hand with a thumb and pink toe beans. The pose writer and geometry are unchanged.
- Dumb hand moves (pose only, no new Behaviors): quick-dismissal wiggles "ta-da" after the flip; sluggish hovers at reach 0.9, pats the wood beside the lever twice (+15 puts the paw on the top face) and then finds the lever; troll-close waves bye-bye (reach 0.5, angle -18..8) from under the 45° Lid; block-pin pat-pats the pinned lever; insist shakes its hand out after the jab.
- Scene: a row of round trees, a round-top fence, a shaded cobblestone plaza, a barrel and flowers live in `#art-scene`, outside `#rig`, so they stay put when the Box shakes (tantrum). Only the Box, Lid, lever, monster and light are inside `#rig`.
