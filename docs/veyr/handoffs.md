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

## From step 3 (scaffold) — for steps 9, 16, 19
- `test/run.mjs` treats any page outside `test/`, or any page with `--no-result`, as a plain page: it waits 1.5 s and fails only on console errors or exceptions.
- `#switch` is placed at `left: 60%; top: 45%` as a placeholder; step 9 sets it over the drawn lever. `body { overflow: hidden }` guarantees no scroll; step 16 may revisit.
