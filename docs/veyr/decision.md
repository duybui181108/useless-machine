# Decision: Useless Box (web)

Step 3 of veyr plan. Inputs: `docs/veyr/brief.md` (done criteria 1 to 13), `GLOSSARY.md`, `docs/veyr/findings.md` ("findings 1.3" means section 1.3; "gap N" means section 5, item N). This step ran on Opus 5.5 high instead of Fable, as `docs/veyr/progress.md` records. Terms: Box, Switch, Lid, Arm, Visitor, Flip, Behavior, Annoyance, Interruption.

**Approved by the user on 2026-12-06: Option B.** R4 settled: the Box respects the iOS silent switch (`audioSession` left at its default).

## 1. Options

### Shared by every option (the evidence does not split them)

- **Switch markup.** A `<button type="button" role="switch" aria-checked="false" aria-label="Switch">` laid over the art, with a hit area of at least 48×48 CSS px (padding or a pseudo-element). It is the only form that meets criterion 7 in every target browser. The native `switch` attribute works only in Safari 17.4+, and a `<button>` fires `click` on Space and Enter (findings 1.4, 3.9). Its visible press state uses `:active` on pointerdown, and the Flip itself happens on `click`.
- **Audio unlock.** In the Switch's `click` handler, synchronously and before any `await`: create the `AudioContext` on the first Flip, call `resume()`, and start the first sound. On every later Flip, call `resume()` when the state is not `running` (findings 1.2 recipe, 3.6).
- **Mute.** A second `<button aria-pressed>` labelled "Sound", always visible. A master `GainNode` sits before `destination`: mute is `setTargetAtTime(0, now, 0.015)` and unmute ramps back up. The state lives only in a JS variable. `suspend()` is not used (findings 1.2 "Muting", 3.8).
- **Live region.** One empty `<p role="status" aria-live="polite">` in the initial markup, outside the button. It says "Switch on" when the Visitor flips the Switch on, "Switch off" when the Visitor flips it off, and "The Box switched it off" when the Arm does. Writes within 0.5 s of each other are merged and the last state wins. Identical repeated text is cleared first and rewritten after about 100 ms (findings 1.4, 3.10).
- **Behavior selection (named S).** Annoyance is a number from 0 to 1. Each Flip adds 0.12 and each Interruption adds 0.2. It decays continuously with a half-life of 2.5 s, so it falls from 1.0 to below 0.1 in about 8.3 s, which meets the "calm after about 10 s" part of criterion 3. Each Behavior has a home Annoyance and a weight that peaks there. The pick is weighted random over the regular pool, minus the Behavior that played last. Interruptions draw from their own pool with the same guard, and the guard is global, so it also applies across pools. A random pre-delay of 100 to 600 ms (catalogue #26) is added to calm Behaviors. Annoyance also scales motion speed and the pitch and loudness of the whirr. The numbers are starting values for tuning (gap 14). Selection does not depend on rendering or driver, which is why it is shared (findings 3.11, 3.12).
- **Interruption definitions** (no source defines these, gap 7):
  - *Beaten to it*: the Visitor flips the Switch off while a Behavior runs and before the Arm has flipped it.
  - *Again*: the Visitor flips the Switch back on after the Arm has flipped it off but before the Behavior has finished.
  - A Flip during an Interruption Behavior is another Interruption.
  - Every Interruption Behavior starts from the current pose and ends with the Switch off, the Arm in and the Lid closed.

### Option A: SVG puppet on WAAPI
- **Rendering:** one inline SVG. Each joint is a nested `<g>`, pivoted with CSS `transform-box: fill-box` and `transform-origin`.
- **Driver:** `el.animate()` on CSS `transform`. A Behavior is an async function that runs `await anim.finished` step by step.
- **Interruption hand-off:** call `commitStyles()` and then `cancel()` on every running animation. The Interruption Behavior's first `animate()` starts from the committed inline pose. `AbortError` must be caught at every `await`.
- **Sound:** raw Web Audio synthesis (click, thunk, clack, whirr), fired when each motion step starts.
- **Reduced motion:** at the start of each Behavior, `matchMedia` picks shorter durations and drops the shake keyframes.
- **Switch, selection:** shared, S.

### Option B: SVG puppet with a JS-owned pose
- **Rendering:** inline SVG in two stacked layers.
  - Static layer: Box body, shadow, background.
  - Moving layer: Lid, Arm (two segments), Switch lever.
  - Each joint is a nested `<g>` whose SVG `transform` attribute is written as `rotate(a cx cy)` or `translate(x y)`, with pivots in viewBox units. CSS `transform-origin` and `transform-box` are not used.
- **Driver:** one `requestAnimationFrame` loop.
  - The pose is a plain object: `lid, armReach, armAngle, lever, boxX, boxY, boxTilt`.
  - A Behavior is a short script of `tween(prop, to, ms, ease)` and `hold(ms)` steps.
  - Easing is a few polynomial curves plus one overshoot curve.
  - `dt` is clamped so that a hidden tab resumes cleanly.
- **Interruption hand-off:** every Behavior runs with a cancel token. Cancelling it stops its tweens, and the Interruption Behavior tweens on from the current numbers. Nothing in the platform rejects, so there is nothing to catch.
- **Sound:** synthesis as in A, fired from the same step that starts the motion beat, which keeps sync well inside the ITU tolerance (findings 1.1, "Sound cues").
- **Reduced motion:** a flag read when each Behavior starts.
  - Shake, hop and overshoot amplitudes drop to 0.
  - Travel tweens are capped at 150 ms or become instant pose swaps or opacity changes.
- **Switch, selection:** shared, S.

### Option C: HTML parts on CSS transitions, with recorded sounds
- **Rendering:** each part is an absolutely positioned `<div>` holding its own small inline SVG drawing. These are CSS boxes, so `transform-origin` is ordinary.
- **Driver:** CSS transitions on `transform`. Steps are chained with `setTimeout` or `transitionend`.
- **Interruption hand-off:** set the new target and let the browser retarget from the current value (css-transitions-1, section 3), then clear every pending timer.
- **Sound:** an MP3 sprite of about 12 cues, fetched and decoded on load and played through the master gain. Annoyance changes `playbackRate`, which couples pitch and speed.
- **Reduced motion:** a CSS media query shortens the transitions, and the JS timers mirror it.
- **Switch, selection:** shared, S.

**Dropped before scoring: Canvas 2D.** It needs the same HTML button overlay, DPR scaling and a full redraw on the main thread every frame (B's cost, but larger), and it cannot use CSS or WAAPI (findings 3.1). It offers nothing B lacks.

## 2. Scoring

Scale: **++** strong, **+** meets, **~** meets with a known risk, **−** weak, **=** no difference between options.

| # | Criterion | A: SVG + WAAPI | B: SVG + JS-owned pose (rAF) | C: HTML parts + CSS transitions + MP3 |
|---|---|---|---|---|
| 1 | Core loop | ~ Going home after a cancel depends on capturing the pose mid-flight with `commitStyles()`, which is not documented (gap 1). `commitStyles()` throws when the target is not rendered (findings 2, crit. 1). | ++ Going home is a tween from the current numbers. The idle state can be asserted straight from the pose object. | + Retargeting starts from the current value (css-transitions-1). Every timer must be cleared, and `transitionend` may never fire (`transitioncancel`). |
| 2 | Repertoire (≥10, no repeats) | + S guarantees it. Scripts are readable. | + S guarantees it. A Behavior is a short list of tween and hold steps. | + S guarantees it. Timer-chained scripts are harder to author and vary. |
| 3 | Annoyance (visible and audible; calm by ~10 s) | ++ Speed scales per animation. Synthesis can raise pitch and loudness continuously. | ++ Same, through one speed factor in `tween()`. | ~ Speed through durations. Audio only through `playbackRate`, so pitch and speed are coupled. Fewer audible variants. |
| 4 | Interruptions (distinct reaction; 200 fast Flips leave a clean idle state) | ~ Every cancel rejects `finished` with `AbortError`, and a single uncaught one is a console error (findings 2, crit. 4). Mid-flight hand-off is not documented (gap 1). | ++ A cancel token plus the current numbers. No platform rejections. A fuzz page can assert the end state. | ~ Automatic retargeting helps, but 200 Flips against a web of timers plus the reversing-shortening factor (css-transitions-2) is a bug surface. |
| 5 | Sound (from first Flip; mute instant, reversible) | + Nothing to fetch. Synchronous unlock in `click`. Master-gain mute. | + Same as A. | ~ Must fetch and decode before the first Flip can use it, so a Flip before decode finishes is silent. MP3 decodes everywhere (findings 1.2, "Audio files"). |
| 6 | Reduced motion | + WAAPI must be handled in JS (web.dev), so each Behavior needs its own options. | ++ One flag in the engine zeroes shake, hop and overshoot and caps travel. Read at each Behavior start, so a live change is covered. | + The CSS media query shortens transitions automatically (web.dev), but the JS timers must be kept in step. |
| 7 | Accessibility | = The shared button, live region and mute button. | = Same. | = Same. |
| 8 | Smooth (~60 fps under 4×, no task > 50 ms) | + Chrome 89+ composites SVG `transform` animations (findings 1.3). No source covers Safari or Firefox (gap 8). | ~ Script, style and SVG paint every frame on the main thread, with no compositor (MDN rAF). Only about 7 numbers are written per frame, so paint is the risk. Prototype P1. | ++ Div transforms on their own layers are the textbook compositor case (web.dev), in every engine. |
| 9 | Light (< 150 KB) | ++ SVG art plus a few KB of synthesis code. | ++ Same, plus about 2 KB of tween engine. | ~ The MP3 sprite takes about 30 to 100 KB of the 150 KB budget (findings 1.2 arithmetic) before any art. |
| 10 | Language | = A text search for Vietnamese diacritics. | = Same. | = Same. |
| 11 | Browsers and fit | ~ Pivots depend on CSS `transform-box`/`transform-origin` on SVG, with WebKit bugs 201854, 194903 and 234078 seen only as snippets (gap 2). WAAPI on SVG in Safari is untested. | + `rotate(a cx cy)` in the SVG attribute states the pivot explicitly, so `transform-box` is not involved. Untested on Safari but basic SVG. Fit uses the shared `svh` rule. | + Ordinary CSS boxes and MP3 everywhere. Fitting many positioned pieces of a three-quarter-view drawing to two layouts is harder. |
| 12 | Deployed | = Static files from the root of `main`. The repo is on `master` with no commits (findings 2, crit. 12), and that applies to every option. | = Same. | = Same. |
| 13 | veyr log | = Process, not architecture. | = Same. | = Same. |

**Tally:** B leads on 1, 4, 6 and 11 and ties on 2, 3, 5, 9 and 7, 10, 12, 13. It trails only on 8. A trails B on the interruption-related criteria (1, 4, 11). C leads on 8 but trails on 3, 4, 5 and 9.

## 3. Pick: Option B, SVG puppet with a JS-owned pose

**Why**
- The brief's main source of surprise is the Interruption (decisions settled while framing). Criterion 4 is the hardest test: 200 random Flips, clean idle state, no console errors. B turns that into plain state-machine logic. The pose is always known, so there is no `commitStyles()` mid-flight (gap 1), no `AbortError` (gap 7) and no getComputedStyle round-trip. The idle state (Switch off, Arm in, Lid closed) can be checked with an assert.
- Writing `rotate(a cx cy)` into the SVG `transform` attribute avoids the `transform-box`/`transform-origin` traps on Safari (findings 3.4, gap 2). In A and C those are the weakest unverified points.
- Reduced motion (6), Annoyance-scaled speed (3) and the core loop (1) each become one parameter in one engine instead of logic spread across every Behavior.
- Synthesised sound keeps the page small (9), has no fetch to wait for (5), and lets pitch and loudness follow Annoyance continuously (3).

**Trade-offs we accept**
- There is no compositor. Every frame of every Behavior runs script, style recalculation and SVG paint on the main thread (findings 1.3), which is exactly what criterion 8 measures. Mitigations, as design rules:
  - static art lives in its own SVG layer, separate from the moving one;
  - nothing that moves has an SVG filter;
  - gradients on moving parts are kept to a few.
- rAF pauses in hidden tabs (MDN rAF), so a Behavior freezes until the Visitor comes back. With `dt` clamped, it finishes then, and criterion 1 still holds.
- We write the easing and sequencing ourselves: about 100 lines for `tween`, `hold`, the cancel token and the easings.

**Fallback built into the pick.** `tween()` is the only code that writes to the DOM. If P1 fails, its body can run each segment through `el.animate()` while the pose stays in JS. The pose at cancel time is computed from the tween record (start, end, t0, duration, easing), so `commitStyles()` is still not needed. Behavior scripts do not change.

**What evidence would change the pick**
- **To A:** P1 shows B dropping frames or producing tasks over 50 ms that trace to SVG paint or style under 4×, even after the layer split and no-filters rule, while A mode with the same art passes. That means WAAPI execution behind the `tween()` seam, with the pose still computed in JS.
- **To C:** the art direction turns out to need many separately layered raster or painterly pieces that SVG cannot carry within budget, or P1 shows that both SVG modes fail while div transforms pass.
- **To recorded sounds:** after tuning by ear, synthesised cues still sound wrong, for example the thunk or whirr (gap 9). That swaps only the sound module, not the option. Add one to three short MP3s and keep within budget.
- **Not a reason to switch:** screen-reader wording, the live region, the iOS unlock and the silent switch. Every option shares these.

## 4. Risky assumptions behind the pick

| # | Assumption B relies on | Findings | Prototype before planning? | Smallest test that settles it | Result that makes us switch |
|---|---|---|---|---|---|
| R1 | A rAF loop writing SVG `transform` attributes, plus SVG repaint of the planned art, holds about 60 fps with no task over 50 ms under 4× CPU slowdown. | Gap 8; findings 1.3 | **Yes: P1** | One file (`proto/p1-perf.html`, not shipped). It holds inline SVG at the planned art complexity: Box body with 2 linear gradients and about 20 grain paths, a Lid group, a two-segment Arm and a Switch lever, split into static and moving layers, with no filters. A worst-case loop runs for 10 s: the Lid flaps 0° to 70° every 300 ms, the Arm swings and the Box shakes ±3 px, all at once. A toggle switches the same motion between B mode (rAF attribute writes) and A mode (`el.animate()` on CSS transform). Measure in Chrome DevTools Performance with CPU 4×, at a 375×812 and a desktop viewport. **Pass:** no long task over 50 ms; at least about 95 % of frames on time in the Frames track; median main-thread work per frame under about 8 ms. | B fails after the layer split and no-filters rule while A mode passes: switch to A, with WAAPI execution behind `tween()` and the pose computed in JS. Before switching, check the hand-off in Chrome and Firefox: cancel a 1 s rotation at 400 ms, start a new `animate()` from the computed pose, and confirm there is no visible jump. Both modes fail: simplify the art, not the driver. |
| R2 | `rotate(a cx cy)` in the SVG attribute pivots correctly and paints smoothly in Firefox, Safari and iOS Safari. | Gap 2 | No (fold into P1 where possible) | Open the P1 file in Firefox on this machine. Open it in Safari or iOS Safari only if the user has an Apple device; this Windows machine has no Safari. Check that the Lid hinges at its back edge and the Arm at its root. | It does not change the option. A wrong pivot is fixed locally with explicit `translate() rotate() translate()`. |
| R3 | A synchronous unlock in the Switch's `click` handler works on iOS, including a Space `click` fired on keyup from a hardware keyboard. | Gap 3 | No | Check on an iPhone during build verification: the first tap must make sound, and the first hardware-keyboard Space must make sound. | No switch; every option shares it. If Space fails, also unlock in `keydown`. |
| R4 | Leaving `navigator.audioSession.type` at the default `ambient` is acceptable. With the phone on silent the Box is silent, and criterion 5 is read as "ringer on". | Gap 4; findings 3.7, contradiction 23 | No (product call) | **Ask the user** at plan review: respect the silent switch (default) or set `"playback"`, which may pause their music. If they choose playback, check it on an iPhone with iOS 17+ in silent mode. | No switch; changes one line. |
| R5 | Screen readers read the page-initiated change back to `aria-checked="false"`, or the live region covers it. | Gap 5 | No | At polish, check with NVDA + Firefox and TalkBack + Chrome, plus VoiceOver if a device is available: flip on and listen for "on" and then for the Box's "off". | No switch; markup is shared. |
| R6 | Under rapid Flips, a merged polite live region is an acceptable reading of criterion 7 (each on and off announced at human pace; only the final state under spam). | Gap 6; contradiction 22 | No | Check by hand at polish: 5 Flips about 1 s apart give 10 announcements; 10 Flips in 2 s end on "The Box switched it off". | No switch. If dropped announcements are judged a failure, alternate between two regions. |
| R7 | The Interruption definitions in section 1 cover "flipping off before the Arm does" and "flipping repeatedly", and the cancel-token engine survives 200 fast Flips. | Gap 7 | No | During the build, a fuzz page (`test/fuzz.html`, not loaded by `index.html`) sends 200 `click`s at random 0 to 150 ms intervals, waits for idle, and asserts Switch off, Arm in, Lid closed, `aria-checked="false"` and no `error` events. | No switch; this is B's strength. A failure is a logic bug. |
| R8 | Synthesised click, thunk, clack, whirr, giggle and buzz can sound like a wooden toy. | Gap 9 | No | Tune by ear during the build from the Farnell and kick/snare recipes (findings 1.2). | Swap in tiny MP3s for the worst one to three cues; the option stays. |
| R9 | Overlapping voices from fast Flips do not pile up into clipping. | Gap 10 | No | A `DynamicsCompressorNode` before the master gain, at most one whirr voice at a time. Listen during the R7 fuzz run. | No switch. |
| R10 | Pausing in a hidden tab is harmless once `dt` is clamped. | Findings 2, crit. 1 | No | Start a Behavior, switch tabs, come back: it finishes and ends idle. | No switch. |
| R11 | `min-height: 100svh` with a `100vh` fallback, plus stage-relative sizing, fits a portrait phone and a desktop without scrolling. | Gap 12 | No | DevTools device mode at 375×667 and 375×812, a desktop window, and a real phone if available. | No switch; shared by every option. |
| R12 | The Annoyance starting values in S feel right and calm down in about 10 s. | Gap 14 | No | Tune by hand in the build. | No switch. |
| R13 | Hand-written SVG art for the wooden Box fits a budget of about 40 KB gzipped. | Gap 18 | No | Check DevTools "transferred" once the art exists. | No switch; simplify the art. |

Only R1 blocks planning. R2 runs in the same file at no extra cost, on the browsers available here.

### P1 result (step 3b, 2026-12-06, Sonnet 5.5 medium)

**R1: Option B passes; the pick stands.** Headed Chrome stable on this Windows 11 machine (60 Hz, Intel integrated graphics), CPU throttled 4× via DevTools Protocol, 3 runs of 10 s per configuration. Raw data: `proto/p1-results.json`.

| Mode | Viewport | On-time frames (≤ 25 ms), 3 runs | Long tasks > 50 ms | Main-thread ms/frame (mean) |
|---|---|---|---|---|
| B (rAF + SVG attribute) | 375×812, DPR 2 | 99.0 / 99.8 / 99.8 % | 0 | 4.5–4.9 |
| B | 1280×800 | 99.8 / 99.8 / 100 % | 0 | 4.5–5.7 |
| A (`el.animate`) | 375×812, DPR 2 | 99.8 / 100 / 100 % | 0 | 3.2–4.6 |
| A | 1280×800 | 99.7 / 99.8 / 99.8 % | 0 | 5.2–5.4 |

Median frame delta 16.7 ms in every cell. One or two single dropped frames per run, mostly at load (worst 217 ms for B, 417 ms for A), none registered as a long task. Limits: Chrome only; 4× throttling slows the main thread but not the GPU, so a real low-end phone may differ; frame timing is from rAF timestamps, not the DevTools Frames track; the "on time" threshold is the worker's reading of the bar.

**R2: not tested.** No Firefox on this machine and no Safari on Windows. The Chrome screenshots (`proto/shot-*.png`) do not clearly show the Lid hinging at its back edge (the crude parallelogram Lid seems to swing over the front face), so pivot placement stays unverified and goes to the build: check each pivot visually in exec.

`proto/` is throwaway: it must not ship in the Pages site (delete it or keep it out of `main` in exec).

## 5. Behavior shortlist (build first)

14 Behaviors: 11 regular, which is at least 10 for criterion 2, and 3 Interruption Behaviors. Every one ends with the Switch off, the Arm in and the Lid closed. #7 is used with a final flip added so that it meets criterion 1 (contradiction 20). #25 is changed so that it never leaves the Switch on. Annoyance levels are design inferences (findings 1.1).

| # | Behavior | From catalogue | Annoyance | Comedic beat | Reduced-motion version |
|---|---|---|---|---|---|
| 1 | Quick dismissal | #1 | Calm (fits at every level) | No fuss, just "no." The plain baseline that makes the others funny. | The same: short travel, fast. |
| 2 | Hesitant | #4 | Calm | The Arm creeps out, stops, seems to think it over, then does it anyway. | Pause beats stay; the Arm appears in two short steps. |
| 3 | Peek, then flip | #7 plus a flip | Calm | The Lid opens a crack and the Box stares at the Visitor. It closes. Then it pops open and the Switch is flicked off. | The Lid crack is an instant pose; the stare hold stays. |
| 4 | Sluggish | #23 | Calm | It barely bothers: a droopy, slow Arm, a low groaning whirr, and a yawn of a Lid close. | A slow fade-in of the Arm in place of travel; the low sound carries the joke. |
| 5 | Wait, then strike | #3 (hold cut to about 1.5 s) | Irritated | Nothing happens. The Visitor leans in. SNAP. | The same: the hold is the joke, the strike is instant. |
| 6 | Half-flip tease | #5 | Irritated | It pushes the Switch halfway, holds it there, then finishes it off with a flick. | The halfway pose is an instant swap; the hold stays. |
| 7 | Fake-out | #6 | Irritated | The Lid opens, then closes. It seems to have given up. Then it strikes. | Lid poses are swaps; the timing is unchanged. |
| 8 | Lid clap | #10 | Irritated | A fast flip, then the Lid slams like a door shut in the Visitor's face. | No bounce; the slam is a sound plus an instant close. |
| 9 | Troll close | #14 (hold 2 to 3 s) | Irritated | The Arm stays out under a half-closed Lid, staring, then slowly withdraws. | The Arm and Lid hold still; the withdrawal is an instant swap. |
| 10 | Quadruple clap | #11 | Furious | The Lid chatters shut four times like angry teeth, then flips the Switch. | Four clack sounds with tiny Lid ticks (no travel). |
| 11 | Tantrum | #16 + #17 | Furious | The whole Box rattles and buzzes, and the angry light flashes. Then a violent flip and a slam. | No shake: buzz plus the light (opacity) only, then the flip. |
| 12 | Block / pin (Interruption) | #15 (hold 1.5 to 2.5 s) | Interruption, mainly *Again* | The Arm slaps the Switch off and holds it down: "and STAY down." | The pin is an instant pose; the hold stays. |
| 13 | Whack (Interruption) | #19 | Interruption, mainly *Again* | The Lid flaps at the Visitor and the Arm slaps the Switch off in one sharp swing. | Flap becomes a sound plus one Lid tick; the swing becomes a swap. |
| 14 | Insist (Interruption) | adapted from #25 | Interruption, mainly *Beaten to it* | The Visitor switched it off first, so the Arm still comes out and firmly presses the already-off Switch: "I'll do it MYSELF." | The Arm appears, a click sounds, the Arm is gone. |

Pools: calm 4, irritated 5, furious 2 and Interruption 3. Weights overlap between tiers, so a furious Box still draws on irritated Behaviors and never just alternates between the two furious ones. Any of the three Interruption Behaviors can answer either kind of Interruption; the kind only shifts the weights, so the global guard always has an alternative. Next candidates for a second round: Sneak (#8), Slow and deliberate (#2), Crazy Lid (#12), Surrender flag (#20, rare), Hop away (#21, excluded under reduced motion).
