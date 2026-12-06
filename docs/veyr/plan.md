# Useless Box (web): Implementation Plan

> **For agentic workers:** this plan is run by `/veyr:exec`. A **hard** step goes to a Fable 5.2 agent and a **routine** step to a Sonnet 5.5 agent. Steps in the same **Group** run at the same time and touch no shared files. Use the GLOSSARY terms: Box, Switch, Lid, Arm, Visitor, Flip, Behavior, Annoyance, Interruption.

**Goal:** a static GitHub Pages toy with one Switch. Every Flip gets an answer from a varied, Annoyance-driven repertoire of Behaviors, and every Behavior ends with the Switch off, the Arm in and the Lid closed.

**Spec:** `docs/veyr/brief.md` (done criteria 1–13), `docs/veyr/decision.md` (Option B, shared decisions, R1–R13, Behavior shortlist), `docs/adr/0001-js-owned-pose-raf-driver.md`, `GLOSSARY.md`. Facts and recipes: `docs/veyr/findings.md` (sections cited as "findings 1.2" and so on).

**Architecture (five lines):**
1. Two stacked inline SVGs (`#art-static`, `#art-moving`, viewBox `0 0 400 400`) inside a `#rig` div. A transparent `<button role="switch">` lies over the drawn lever.
2. The Box's pose is a plain JS object (`lid, armReach, armAngle, lever, boxX, boxY, boxTilt, light`). One rAF loop tweens it, and a pose writer puts it into SVG attributes with explicit pivots.
3. A Behavior is an async script of `tween` and `hold` steps that runs under a cancel token. Cancelling freezes the pose, and the next Behavior tweens on from the current numbers. Nothing rejects.
4. A conductor (`js/main.js`) turns Switch clicks into Flips or Interruptions. Annoyance (`js/mood.js`) picks the next Behavior, with weighted random and never the same Behavior twice.
5. Sound is synthesised with Web Audio (voices → compressor → master gain), unlocked synchronously in the Switch's `click`, and muted with a gain ramp. Live-region text comes from `js/announce.js`.

**Shipped site (root of `main`):**
```
index.html            markup, both inline SVGs, Switch, Sound button, live region
.nojekyll             empty; skips Jekyll so Liquid in docs/*.md cannot break the Pages build
css/style.css         layout, fit, hit areas, focus styles
js/main.js            conductor: wiring, Flip/Interruption logic, mute, debug hook
js/engine.js          pose, rAF loop, tween/hold/home, cancel token, easings
js/geometry.js        art constants, projection, pivots, lidPolygons, armTip, leverTip
js/pose-writer.js     createWriter(): pose → SVG attributes + #rig transform
js/mood.js            Annoyance and Behavior selection
js/sound.js           Web Audio synthesis, unlock, mute, compressor
js/announce.js        live-region writer (merge, repeat handling)
js/behaviors/index.js registry
js/behaviors/calm.js | irritated.js | furious.js | interruptions.js
```

**Not shipped, or harmless:**
- `proto/` is kept off `main`. Step 1 commits it to a local side branch `proto-p1`, which is never merged or pushed, and it leaves the `main` working tree.
- `docs/`, `GLOSSARY.md` and `test/` sit on `main`, so Pages serves them as plain files. They are harmless: `index.html` never loads them, so they do not count toward first-load transfer (criterion 9). They are English, and step 17 scans them. `test/` is useful on the live site: the user can open `test/fuzz.html` on an iPhone, in Firefox and in Safari for the manual checks.
- `.claude/` and `test/out/` are in `.gitignore`.

## Global Constraints

- No build step, no framework, no npm dependencies. Plain ES modules loaded with `<script type="module">`, using relative URLs only (the Pages project URL has a sub-path).
- Everything shipped is in English: page title, `aria-label`s, live-region text, comments and file names. No Vietnamese anywhere (criterion 10).
- No stored data: no `localStorage`, `sessionStorage`, cookies, `indexedDB` or Cache API, not even for mute.
- No text is visible during play. The only text in the DOM is the live region (visually hidden) and `aria-label`s.
- iOS silent switch is respected: never touch `navigator.audioSession`.
- ADR 0001: no CSS animations or transitions on the Box's parts. Only the pose writer writes to the art's DOM. Nothing that moves has an SVG filter, and moving parts use at most two gradients.
- Exact strings:
  - Page title: `Useless Box`.
  - Switch: `aria-label="Switch"`.
  - Mute button: `aria-label="Sound"`, `aria-pressed="true"` meaning sound on.
  - Live-region texts: `Switch on`, `Switch off`, `The Box switched it off`.
- Pose units:

  | Field | Unit | Range | HOME |
  |---|---|---|---|
  | `lid` | degrees open | 0..85 | 0 |
  | `armReach` | fraction (0 = folded inside, 1 = fingertip on the lever tip at ON) | 0..1.05 | 0 |
  | `armAngle` | degrees of the fore segment around the elbow | −30..30 | 0 |
  | `lever` | 0 = off, 1 = on | 0..1 | 0 |
  | `boxX`, `boxY` | viewBox units | ±6 | 0 |
  | `boxTilt` | degrees | ±4 | 0 |
  | `light` | opacity | 0..1 | 0 |

- DOM id contract, created as placeholders in step 3, drawn in step 9 and written in step 6:
  - `#rig`
  - `#art-static`, containing `#hole` (the dark opening under the Lid)
  - `#art-moving`, in z-order:
    - `#lid`, containing `#lid-top` and `#lid-edge` (both `<polygon>`)
    - `#lever`, containing an invisible `<circle id="lever-tip" r="0">`
    - `#arm-clipper` (`clip-path="url(#arm-clip)"`, never moves) > `#arm` > Arm shapes plus `#arm-fore` > shapes plus `<circle id="arm-tip" r="0">`
    - `#light`
  - `#switch`, `#mute`, `#status`
- Test pages use one protocol: `test/assert.js` sets `window.__result = {pass, total, failures:[{name,msg}]}`. `node test/run.mjs <page…>` exits 0 only when every page passes with no console error and no uncaught exception. Run every command from `C:/Users/tloan/useless-box`.
- Git and log ownership:
  - Workers do not run `git` (step 1 excepted) and do not edit `docs/veyr/progress.md`.
  - The exec main session commits after each group, one commit per step, as `step N: <title>`, with the `Co-Authored-By` trailer.
  - The exec main session also appends each step's done line, and every snag the workers report, to `progress.md`.
  - Workers list any snags in their reply.

## Review Focus (inputs no criterion names, pinned to an owning step)

1. **Fast double taps on a phone.** The browser could zoom or swallow taps. Expected: each tap is a Flip and the page never zooms. Owner: step 3 (`touch-action: manipulation`), tested in step 19.
2. **Holding Enter or Space on the Switch.** Key autorepeat fires many clicks. Expected: each is a Flip or an Interruption, no errors, and the Box ends idle. Owner: step 19.
3. **Hiding the tab mid-Behavior** (R10). Expected: the Behavior finishes after the Visitor returns and the Box ends idle. Owner: step 4 (dt clamp test), step 19 (CDP freeze and resume).
4. **Muting before the first Flip, or a browser without Web Audio.** Expected: no sound, no errors, and unmuting later works. Owner: step 7 (factory that throws, mute before unlock), step 19.
5. **Rotating or resizing the phone mid-Behavior.** Expected: still no scroll, and the Switch stays under the drawn lever. Owner: step 16.

## Execution notes

- **Test runner:** `test/run.mjs` and `test/cdp.mjs` copy the CDP pattern from `proto/run-p1.mjs` (Node global `WebSocket`, Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe`, override with env `CHROME`). They use dynamic ports (server port 0, `--remote-debugging-port=0` with the `DevToolsActivePort` file), so parallel steps can run tests at the same time.
- **Fable availability:** `progress.md` records that Fable is limited until 2026-12-08 14:00 (Asia/Ho_Chi_Minh). If a hard step cannot get Fable, exec asks the user. It does not quietly downgrade.

---

## Steps

### Step 1: Repo bootstrap, first commit, `master` → `main`
- **Do:**
  1. Check `git config user.name` and `git config user.email`. If either is empty, stop and ask the user (through the main session) for the values to set locally with `git config`. Never invent an identity.
  2. Create `.gitignore` with two lines, `.claude/` and `test/out/`, and an empty `.nojekyll`.
  3. `git add GLOSSARY.md docs .gitignore .nojekyll` and commit as `docs: brief, research, decision, ADR, plan`.
  4. Run `git branch -m master main`.
  5. Run `git switch -c proto-p1`, then `git add proto`, then commit as `proto: P1 perf prototype (throwaway, never merged)`, then `git switch main`. `proto/` leaves the working tree; it lives only on `proto-p1`.
- **Files:** `.gitignore`, `.nojekyll`, git metadata.
- **Check:**
  - `git branch --show-current` prints `main`.
  - `git ls-tree -r --name-only main | grep -c '^proto/'` prints `0`.
  - `git ls-tree -r --name-only proto-p1 | grep -c '^proto/'` prints `7`.
  - `git status --porcelain` is empty.
  - `test -d proto` fails.
- **Kind:** routine. **Depends on:** none. **Group:** A.

### Step 2: Test harness (CDP runner, assert lib)
- **Do:**
  - `test/cdp.mjs`:
    - `launch({headed=false})` starts Chrome with a temp profile and `--headless=new` unless headed.
    - `serve(root)` is a `node:http` static server on 127.0.0.1, port 0, with correct MIME types for `.html`, `.js`, `.css`, `.svg`, `.json` and `.png`. It returns `{origin, close}`.
    - `open(url, {width=1280, height=800, mobile=false, dpr=1, reduced=false, cpu=1})` returns a page with `eval(expr)`, `key(name, {repeat})`, `click(x, y)`, `tap(x, y)`, `shot(path)`, `send(method, params)` and `close()`. It uses `Emulation.setDeviceMetricsOverride`, `Emulation.setEmulatedMedia` (`prefers-reduced-motion`), `Emulation.setCPUThrottlingRate` and `Input.dispatch*Event`.
    - It collects `Runtime.consoleAPICalled` errors and `Runtime.exceptionThrown`.
  - `test/run.mjs`:
    - Usage: `node test/run.mjs [--reduced] [--headed] [--viewport WxH] [--base URL] [--timeout ms] page[?query]...`.
    - It serves the repo root (or uses `--base`), opens each page, waits for `window.__result` (default timeout 60 s) and prints `PASS <page> (n tests)` or `FAIL <page>: <failures>`.
    - It exits 1 on any failure, console error or exception.
  - `test/assert.js` exports:
    - `test(name, fn)` (`fn` may be async), `assert(cond, msg)`, `near(a, b, eps, msg)`.
    - `mulberry32(seed) → () => number` (a seeded RNG for tests).
    - `done()`, which runs all tests in order, sets `window.__result` and prints a summary into `document.body`.
  - `test/smoke.html` holds one passing test. `test/smoke-fail.html` holds one failing assert.
- **Files:** `test/cdp.mjs`, `test/run.mjs`, `test/assert.js`, `test/smoke.html`, `test/smoke-fail.html`.
- **Check:**
  - `node test/run.mjs test/smoke.html` prints `PASS` and exits 0.
  - `node test/run.mjs test/smoke-fail.html` prints `FAIL` and exits 1.
  - Two runs in parallel (`node test/run.mjs test/smoke.html & node test/run.mjs test/smoke.html; wait`) both pass.
- **Kind:** routine. **Depends on:** 1. **Group:** B.

### Step 3: Page scaffold (markup, base CSS, accessibility markup)
- **Do:**
  - `index.html`:
    - `<html lang="en">`, `<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`.
    - `<title>Useless Box</title>`, a one-line English meta description, and `<link rel="icon" href="data:,">` (no favicon request).
    - The stylesheet, and `<script type="module" src="js/main.js">`.
    - Body:
      - `<main id="stage">` holding `#rig`. `#rig` contains both SVGs with **every id from the contract** as simple placeholder shapes, plus `<defs><clipPath id="arm-clip"><rect …/></clipPath></defs>` in `#art-moving`. Both SVGs have `aria-hidden="true"` and `focusable="false"`.
      - `<button id="switch" type="button" role="switch" aria-checked="false" aria-label="Switch">`, inside `#rig`.
      - `<button id="mute" type="button" aria-pressed="true" aria-label="Sound">` with an inline speaker icon SVG (`aria-hidden`), showing waves when pressed and a cross when not.
      - `<p id="status" class="sr-only" role="status" aria-live="polite"></p>`, empty, outside both buttons.
  - `css/style.css`:
    - `body` has margin 0, a warm plain background, `min-height: 100vh; min-height: 100svh`, and a grid centring `#stage`.
    - `#rig` is `position: relative; aspect-ratio: 1; width: min(92vw, 80vh, 640px); width: min(92vw, 80svh, 640px); transform-origin: 50% 85%`.
    - Both SVGs are `position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none`.
    - `#switch` is absolutely positioned with `min-width: 48px; min-height: 48px`, a transparent background, `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, and an `:active` tint. Step 9 sets its exact position.
    - `#mute` is `position: fixed; top: 12px; right: 12px; 48×48px` with `touch-action: manipulation`.
    - `:focus-visible { outline: 3px solid <high-contrast colour>; outline-offset: 2px }`.
    - Add the standard `.sr-only` clip pattern and `user-select: none` on the stage.
  - `js/main.js` is a stub that imports nothing yet. It logs nothing.
  - `test/markup.html` fetches `../index.html`, parses it with `DOMParser` and asserts:
    - every contract id exists;
    - the `#switch` attributes are exactly as above;
    - `#status` is empty with `role="status"` and `aria-live="polite"`;
    - `lang="en"` and the title are set;
    - both SVGs have `aria-hidden="true"`.
- **Files:** `index.html`, `css/style.css`, `js/main.js`, `test/markup.html`.
- **Check:** `node test/run.mjs test/markup.html index.html` passes. `index.html` has no `__result`, so the runner must accept `--no-result` for plain pages; add that flag in this step if step 2 lacks it, and count only console errors.
- **Kind:** routine. **Depends on:** 2. **Group:** C.

### Step 4: Tween/hold/cancel-token engine
- **Do:** In `js/engine.js`, export the following.
  - `HOME`, a frozen object of the eight pose fields, all 0.
  - `EASE`: `linear`, `in` (t³), `out` (1−(1−t)³), `inOut` (cubic), and `overshoot` (back-out, peak about 1.08). Each maps [0,1] → number with f(0)=0 and f(1)=1.
  - `createEngine({ render, trace })` returns:
    - `pose`, the live object, mutated in place.
    - `tick(now)`:
      - The engine clock advances by `min(now − lastNow, 50)` ms (the dt clamp: a hidden tab resumes where it stopped).
      - It updates tweens, resolves finished steps, then calls `render(pose)`.
    - `run(script, { speed=1, reduced=false, extend })`:
      - It cancels any current run and creates a new token.
      - It builds `b = { tween, hold, home, speed, reduced, ...extend?.(b) }` and calls `script(b)`.
      - It returns `Promise<boolean>`: `true` when the script finishes, `false` when it is cancelled.
    - `cancel()`.
    - `busy`, a getter.
    - The rAF loop runs only while tweens or holds exist; `run()` starts it with `requestAnimationFrame` and `performance.now()`.
  - `b.tween(targets, ms, ease='inOut') → Promise<void>`:
    - Each prop starts from its current pose value. Duration is `ms / speed`. A new tween on a prop replaces the running one on that prop, whose promise resolves at once.
    - With `reduced`:
      - targets for `boxX`, `boxY` and `boxTilt` are forced to 0;
      - `overshoot` becomes `out`;
      - duration is capped at 150 ms.
    - A duration ≤ 0 sets the values at once.
  - `b.hold(ms)` lasts `ms / speed` and is not capped under `reduced`.
  - `b.home(ms=200)` tweens every non-HOME prop to HOME.
  - After cancel, every method of the stale `b` does nothing and returns a promise that never settles, so the old script stops silently. Nothing ever rejects.
  - `trace?.({type: 'tween'|'hold', props: {prop: [from, to]}, ms, ease})` runs for each step after the speed and reduced adjustments.

  Write `test/engine.html` first; it drives `tick()` with synthetic times and no rAF. Tests:
  1. Linear lid 0→60 over 300 ms reads 30 at 150 ms and 60 at 300 ms, and the promise has resolved.
  2. Every EASE has f(0)=0 and f(1)=1, and `overshoot` peaks above 1.
  3. `hold(200)` is unresolved at 199 ms and resolved at 200 ms.
  4. Cancel mid-tween:
     - the pose stays at the mid value;
     - the run resolves `false`;
     - a flag set after the cancelled `await` is still false after 5000 ms of ticks;
     - a new run's first tick is continuous (within 0.5 of the mid value at +1 ms).
  5. Same-prop replacement starts from the current value.
  6. dt clamp: `tick(0)` then `tick(10000)` advances a 300 ms tween by 50/300 only.
  7. `speed: 2` finishes a 300 ms tween at 150 ms.
  8. Reduced:
     - a 600 ms tween ends by 150 ms;
     - a `boxX` target of 5 stays 0;
     - `overshoot` never exceeds its target;
     - a 1000 ms hold still takes 1000 ms.
  9. `home()` from a random pose reaches HOME exactly (|v| < 1e-9).
  10. 1000 seeded random run/cancel cycles with random scripts give no exception and no `unhandledrejection` (a listener counts them), and a final `home` run gives HOME.
  11. `render` is called with the pose on each tick.
- **Files:** `js/engine.js`, `test/engine.html`.
- **Check:** `node test/run.mjs test/engine.html` passes all 11 tests.
- **Kind:** hard. **Depends on:** 2. **Group:** C.

### Step 5: Annoyance and Behavior selection (never-twice rule)
- **Do:** In `js/mood.js`, `createMood({ behaviors, now = () => performance.now(), rng = Math.random })` returns:
  - `annoyance()`: the value decayed to `now` with a half-life of 2500 ms, clamped to 0..1.
  - `flip()` adds 0.12. `interrupt()` adds 0.2 (instead of the Flip's 0.12, not on top of it).
  - `pick(kind, force)`, where `kind` is `'flip'`, `'beaten'` or `'again'`:
    - `'flip'` uses the regular pool (`tier !== 'interruption'`) with weight `(b.weight ?? 1) * exp(-((a - b.home) / (b.spread ?? 0.3))²)`.
    - `'beaten'` and `'again'` use the interruption pool with weight `(b.weight ?? 1) * b.kinds[kind]`.
    - A **global** `last` id is removed from the candidates, across both pools. Fall back to the whole pool only when the pool has one member.
    - `force` (an id) returns that Behavior and sets `last`.
  - `last`, a getter.

  Write `test/mood.html` first. It uses a fake clock and `mulberry32` with the real shortlist metadata (ids, tiers and homes from step 10's table, inlined as a fixture). Tests:
  1. 10 000 picks with random kinds and random Annoyance never pick the same id twice in a row.
  2. Over 2000 picks with Annoyance swept 0→1, every regular id appears at least once.
  3. Eight `flip()`s 300 ms apart give `annoyance() ≥ 0.6`.
  4. From 1.0, after 10 000 ms with no Flip, `annoyance() < 0.1`.
  5. At a=0.05, at least 50 % of 2000 `'flip'` picks have `home ≤ 0.2`.
  6. At a=0.9, at least 40 % of picks have `home ≥ 0.7` and at most 5 % have `home ≤ 0.2`.
  7. `'beaten'` and `'again'` picks are always interruption tier. `'beaten'` picks `insist` most often, and `'again'` picks `block-pin` or `whack` most often.
  8. `force` works.
- **Files:** `js/mood.js`, `test/mood.html`.
- **Check:** `node test/run.mjs test/mood.html` passes.
- **Kind:** routine. **Depends on:** 2. **Group:** C.

### Step 6: Geometry and pose-to-SVG writer
- **Do:**
  - `js/geometry.js`. Use these starting values; step 9 may tune them, with the tests kept green.
    - Box-local axes: x to the right, y up, z into depth.
    - `project(x, y, z) → [sx, sy]` with `sx = 70 + x + 0.433·z`, `sy = 330 − y − 0.25·z` (cabinet oblique: depth drawn up-right at 30°, half scale).
    - Box size W 220, H 120, D 150. The hole (under the Lid) covers x 20..110, z 30..120 on the top face. The Lid hinges along its back edge (an axis along x at the hole's back z).
    - `lidPolygons(deg) → { top, edge }` returns SVG `points` strings. They rotate the Lid's corners about the hinge axis (`y' = H + (zb − z)·sin θ`, `z' = zb − (zb − z)·cos θ`) and then project. The edge is the Lid's front thickness of 6 units.
    - The Arm and lever move in the plane z = 75, which is parallel to the screen, so plain 2D `rotate(a cx cy)` is exact for them.
    - Exports: `SHOULDER` (inside the Box, below the hole), `ELBOW`, `LEVER_PIVOT` (on the top face right of the hole, x about 170), `ARM_IN`, `ARM_OUT`, `LEVER_OFF`, `LEVER_ON` (ON tilts toward the hole and the Arm pushes it away), `ARM_TIP_HOME`, `LEVER_TIP_HOME`, `CLIP_Y` (the top-face line at z = 75), `armTip(pose) → [x, y]`, `leverTip(lever) → [x, y]`.
  - `js/pose-writer.js`: `createWriter(doc = document) → write(pose)` writes:
    - `#lid-top` and `#lid-edge` `points` from `lidPolygons`;
    - `#arm` `transform="rotate(ARM_IN + armReach·(ARM_OUT−ARM_IN) SHOULDER)"`;
    - `#arm-fore` `rotate(armAngle ELBOW)`;
    - `#lever` `rotate(LEVER_OFF + lever·(LEVER_ON−LEVER_OFF) LEVER_PIVOT)`;
    - `#light` `opacity`;
    - `#rig.style.transform = translate(boxX/4 %, boxY/4 %) rotate(boxTilt deg)` (1 viewBox unit is 0.25 % of the square rig).
    - Numbers use `toFixed(2)`. It writes only when the string changed, keeping a cache per element.
  - `test/writer.html` builds a stub DOM with the contract ids. Tests:
    1. HOME writes the expected strings.
    2. For θ in 0..85 in steps of 5, the two hinge vertices of `lidPolygons(θ).top` are identical (within 0.01).
    3. The front-edge vertices' `sy` falls strictly as θ rises.
    4. `lidPolygons(0).top` covers the hole polygon (its bounding box contains it).
    5. `armTip({armReach: 0})` has `y > CLIP_Y`, so it is hidden.
    6. `armTip({armReach: 1, armAngle: 0})` is within 6 units of `leverTip(1)`.
    7. `|leverTip(0).x − leverTip(1).x| > 10`.
    8. A second `write` of the same pose makes zero attribute writes (spy on `setAttribute`).
- **Files:** `js/geometry.js`, `js/pose-writer.js`, `test/writer.html`.
- **Check:** `node test/run.mjs test/writer.html` passes.
- **Kind:** hard. **Depends on:** 2. **Group:** C.

### Step 7: Sound (synthesis, unlock, mute, compressor)
- **Do:** In `js/sound.js`, `createSound({ makeContext = () => new AudioContext() })` returns:
  - `unlock()` is synchronous.
    - On first call it creates the context (inside try/catch; on failure every later call does nothing).
    - It builds the graph: voices → `DynamicsCompressorNode` (threshold −18, knee 12, ratio 6, attack 0.003, release 0.15) → master `GainNode` (0.9, or 0 if muted) → destination.
    - On every call, if `state !== 'running'`, it calls `resume()` and catches any rejection.
  - `setMuted(bool)` stores the flag. If a context exists, it calls `master.gain.setTargetAtTime(muted ? 0 : 0.9, currentTime, 0.015)`. Never use `suspend()`.
  - `muted`, a getter.
  - `play(cue, {annoyance = 0})`. Every node is new for each sound. Each cue's peak gain is multiplied by `0.75 + 0.5a`, and its pitch by `1 + 0.4a`. Cues (recipes from findings 1.2):
    - `click`: white noise → band-pass 4 kHz, Q 10, 1 ms attack, 30 ms squared decay. A second, quieter click follows 6 ms later.
    - `thunk`: triangle 180→70 Hz over 45 ms (exponential), gain to 0 over 120 ms, plus a 40 ms noise tap low-passed at 120 Hz.
    - `clack`: noise → band-pass 700 Hz, Q 2, 1 ms attack, 20 ms decay. A second tap at +30 ms at half gain.
    - `creak`: sawtooth about 90 Hz with ±8 Hz random wobble → band-pass 500 Hz, Q 3, 300 ms.
    - `buzz`: square 110 Hz → low-pass 1200 Hz, 400 ms, gain 0.15.
    - `giggle`: 4 triangle chirps 600→900 Hz, each 60 ms with 30 ms gaps.
  - `whirr(ms, {annoyance})`: only one whirr voice exists. A new one stops the old one with a 10 ms ramp. It is a sawtooth at 140 Hz × (1 + 0.6a) gliding up 15 % over `ms`, through a 900 Hz low-pass, plus noise band-passed at 4 kHz (Q 1) at 0.2 level. Gain 0.25 + 0.25a, a 40 ms rise and a 60 ms fall.
  - `stopWhirr()`.
  - `state()`.
  - `masterGain()`, which returns the current `master.gain.value`, or `null` before unlock.
  - Every public method is a no-op before `unlock()` and never throws.

  `test/sound.html` uses `makeContext = () => new OfflineAudioContext(1, 96000, 48000)`. Tests:
  1. Each cue renders non-silent (peak > 0.01) and peak ≤ 1.0, and its energy ends within 1 s.
  2. `setMuted(true)` before `unlock` and then `play('click')` gives peak < 0.001.
  3. A whirr of 1500 ms, muted at 0.5 s via `ctx.suspend(0.5)`: RMS over 0.6–1.0 s is below 1 % of RMS over 0.2–0.5 s.
  4. Twelve cues plus a whirr at t=0 give peak ≤ 1.0 (R9).
  5. Two `whirr` calls leave exactly one whirr oscillator connected (count through an instrumented factory).
  6. A `makeContext` that throws leaves `unlock()`, `play()` and `setMuted()` working without throwing.
  7. No `unhandledrejection` occurs.

  `test/sounds.html` is a soundboard for the user: one button per cue at Annoyance 0, 0.5 and 1, a whirr button and a mute toggle. It is used in the step 22 manual checks for R8.
- **Files:** `js/sound.js`, `test/sound.html`, `test/sounds.html`.
- **Check:** `node test/run.mjs test/sound.html` passes. `node test/run.mjs --no-result test/sounds.html` shows no console errors.
- **Kind:** hard. **Depends on:** 2. **Group:** C.

### Step 8: Live-region announcer
- **Do:** In `js/announce.js`, `createAnnouncer(el, { mergeMs = 500, repeatGapMs = 100, now = () => performance.now(), setTimer = setTimeout, clearTimer = clearTimeout }) → say(text)`.
  - If the last write was at least `mergeMs` ago, write now. Otherwise keep only the latest text as pending and write it at `lastWrite + mergeMs`, so the last state wins.
  - A write whose text equals the region's current text first clears the region, then writes after `repeatGapMs`.
  - Only `textContent` is changed. The element is never focused.

  `test/announce.html` uses fake timers. Tests:
  1. One `say` writes at once.
  2. `say('Switch on')`, then `say('The Box switched it off')` 100 ms later: the region shows the second text at 500 ms and never a third.
  3. The same text 1000 ms apart: the region is empty at +50 ms and shows the text at +100 ms.
  4. Ten `say`s within 200 ms: the final text is the last one, and there are at most 2 writes.
- **Files:** `js/announce.js`, `test/announce.html`.
- **Check:** `node test/run.mjs test/announce.html` passes.
- **Kind:** routine. **Depends on:** 2. **Group:** C.

### Step 9: SVG art and pivots (visual check)
- **Do:** Draw the 2D illustrated wooden toy Box in three-quarter view, inside the existing ids of `index.html`, using `js/geometry.js`'s `project()` for every corner. Keep the placeholders' ids and the z-order.
  - `#art-static` holds:
    - a soft ground shadow (an ellipse, no filter);
    - the front, side and top faces, with at most two linear gradients plus about 20 thin grain paths;
    - a dark `#hole`;
    - the Switch's base plate, to the right of the hole.
  - `#art-moving` holds:
    - the Lid: `#lid-top` and `#lid-edge` have fills only; their points come from the writer;
    - the lever: a small toggle bat with a red tip and `#lever-tip` at its end;
    - the Arm: a two-segment, finger-like limb in a pale wood or off-white colour. `#arm-tip` sits at the fingertip, `#arm-fore` is nested in `#arm`, and `#arm-clipper` carries `clip-path="url(#arm-clip)"`. `#arm-clip` is a rect from y 0 to `CLIP_Y`.
    - `#light`: a small red lamp on the front face, `opacity` 0 at HOME.
  - Nothing moving gets a filter.
  - Tune the constants in `geometry.js` until the art and the maths agree.
  - Set `#switch`'s `left` and `top` in `css/style.css` to `LEVER_PIVOT/4 %` minus half its size, so it covers the drawn lever.

  `test/pivots.html` fetches `../index.html` and clones `#art-static` and `#art-moving` into 9 cells with `pointer-events: auto`. Each cell is written by `createWriter` with one pose:
  1. HOME;
  2. lid 12;
  3. lid 45;
  4. lid 80;
  5. lid 45 with armReach 0.5;
  6. lid 45 with armReach 1 and lever 1;
  7. the same with lever 0;
  8. lid 25 with armReach 0.5;
  9. lid 45 with armReach 1 and armAngle −20.

  It draws red dots at the pivots and a green dot at `armTip(pose)`. Asserts:
  - (a) The measured `#arm-tip` position (`getScreenCTM` mapped back to viewBox units) equals `armTip(pose)` within 1.5, in every cell.
  - (b) The measured `#lever-tip` equals `leverTip(lever)` within 1.5.
  - (c) In cell 6, `armTip` is within 6 units of `leverTip(1)`.
  - (d) At HOME, `elementsFromPoint` over a 9×9 grid covering the Arm's HOME box returns no element inside `#arm`.
  - (e) The point at the hole's centre hits `#lid-top` at lid 0 and does not at lid 80.
  - (f) `index.html` gzipped is under 40 000 bytes (R13).
- **Files:** `index.html` (SVG content only), `js/geometry.js`, `js/pose-writer.js` (only if the mapping must change), `css/style.css` (`#switch` position only), `test/pivots.html`.
- **Check:**
  - `node test/run.mjs test/pivots.html test/writer.html` passes.
  - `node test/shot.mjs test/pivots.html test/out/pivots.png --viewport 1400x1000` writes the image. Add `test/shot.mjs` (open a URL, wait 1 s, screenshot) in this step.
  - The agent opens the PNG with Read and states, cell by cell: the Lid's back (hinge) edge stays put while its front edge rises up and back; the Arm rotates around a shoulder inside the hole and is invisible at HOME; the fingertip meets the lever tip in cell 6.
  - The exec main session opens `test/out/pivots.png` itself before marking the step done (progress snag 10).
  - `node test/shot.mjs index.html test/out/home.png` gives a Box that reads as a wooden toy.
- **Kind:** hard. **Depends on:** 3, 6. **Group:** D.

### Step 10: Conductor (Flip, Interruption, unlock, mute, reduced flag, debug hook) and Behavior registry
- **Do:**
  - `js/behaviors/index.js` exports `BEHAVIORS`, the concatenation of the default exports of `calm.js`, `irritated.js`, `furious.js` and `interruptions.js`.
  - Behavior shape:
    - regular: `{ id, tier: 'calm'|'irritated'|'furious', home, spread?, weight?, run: async b => {} }`;
    - interruption: `{ id, tier: 'interruption', kinds: { beaten, again }, run }`.
  - Create the four files now:
    - `calm.js` holds a working `quick-dismissal`.
    - `interruptions.js` holds a working simple `insist`.
    - The other two export `[]`.
    - Steps 11–14 replace them.
  - `js/main.js` creates the engine, writer, mood, sound and announcer. State: `switchOn`, `armFlipped`.
  - `#switch` `click` handler, synchronous with no `await` anywhere:
    1. `sound.unlock()`, then `sound.play('click')` (the Visitor's own flip; this is the unlock sound).
    2. If `!switchOn`:
       - `switchOn = true`, `aria-checked="true"`, `say('Switch on')`;
       - if `engine.busy`, the kind is `'again'` and call `mood.interrupt()`;
       - otherwise the kind is `'flip'` and call `mood.flip()`.
    3. Otherwise (the Visitor switched it off before the Arm):
       - `switchOn = false`, `aria-checked="false"`, `say('Switch off')`;
       - the kind is `'beaten'`; call `mood.interrupt()`.
    4. `start(mood.pick(kind, force), kind)`.
  - `start(beh, kind)`:
    - Read `a = mood.annoyance()` and `reduced = matchMedia('(prefers-reduced-motion: reduce)').matches` at each start (this covers a live change).
    - Call `sound.stopWhirr()` and set `armFlipped = false`.
    - Push `{t, kind, id, tier, annoyance: a, speed, reduced}` to the log.
    - Call `engine.run(script, { speed: 1 + 0.6·a, reduced, extend })` where:
      - `extend` gives `flipOff(ms = 50)`, `sound(cue)`, `whirr(ms)`, `annoyance`, `kind`, `rng` and `pose` (a getter for `engine.pose`; step 14 relies on it, so step 14 never edits `js/main.js`).
      - `flipOff` sets `armFlipped = true`. If `switchOn`, it sets the Switch off with `say('The Box switched it off')`. It plays `click` and returns `b.tween({lever: 0}, ms, 'in')`.
      - The script:
        1. `b.tween({lever: switchOn ? 1 : 0}, 60, 'out')`, not awaited.
        2. For a calm-tier Behavior with kind `'flip'`, `await b.hold(100 + rng()·500)`.
        3. `await beh.run(b)`.
        4. `await b.home(200)` as a safety net.
    - When the run resolves `true` with `switchOn` still on (a Behavior bug), force it off and announce. That guarantees criterion 1.
  - `#mute` `click`: `sound.setMuted(!sound.muted)` and set `aria-pressed` to `String(!sound.muted)`.
  - With `?debug` in the URL, set `window.__box`:
    - `{ pose, log, isIdle(), state() → {switchOn, armFlipped, busy}, play(id), audio: {state(), masterGain()}, mood }`;
    - `isIdle()` means not busy, every pose field |v| < 1e-6, `switchOn` false and `aria-checked` `"false"`;
    - `play(id)` acts as a Flip forced to that id.
  - `?force=<id>` (debug only) forces every pick.
  - `test/behaviors.html?file=<calm|irritated|furious|interruptions|all>&reduced=1` drives each Behavior from the filtered registry. It uses `createEngine` with fake time (ticks every 16 ms), a no-op render, a stub `extend` that records `flipOff` and sound calls, and `trace` recording. Each Behavior runs at speed 1 and 1.6. Interruptions also run from 6 mid-poses, taken by cancelling random regular Behaviors at seeded random times, with `switchOn` both on and off. Asserts:
    - the run completes within 15 s of fake time and the final pose is HOME (|v| < 1e-6) **without** the safety net;
    - regular Behaviors call `flipOff` exactly once; interruptions call it at least once;
    - at each `flipOff`, `armReach ≥ 0.9` and `lid ≥ 20`;
    - on every tick, `armReach > 0.1` implies `lid ≥ 20`;
    - on every tick, every field stays within the pose ranges;
    - total time at speed 1 is between 0.4 s and 6 s;
    - with `reduced=1`: `boxX`, `boxY` and `boxTilt` are 0 on every tick, no traced tween has `ms > 150`, and `overshoot` is never used;
    - registry: ids are unique, and with `file=all` there are at least 10 regular and exactly 3 interruption Behaviors;
    - each Behavior's trace signature (the ordered list of tweened props with targets rounded to 5) differs from every other's.
  - `test/conductor.html` loads `../index.html?debug` in a same-origin iframe and clicks with `element.click()`. Tests:
    1. A Flip sets `aria-checked="true"` at once and writes `Switch on` to the status within 600 ms. Idle comes within 8 s, with `aria-checked="false"` and the status reading `The Box switched it off`.
    2. A Flip, then a click 50 ms later: the log kind is `beaten` and the tier is `interruption`, then the Box goes idle.
    3. A Flip, a wait until `state().armFlipped`, then a click: the kind is `again`.
    4. Six Flips 300 ms apart: the logged Annoyance rises and `speed === 1 + 0.6·annoyance`.
    5. `?force=quick-dismissal` forces the pick.
- **Files:** `js/main.js`, `js/behaviors/index.js`, `js/behaviors/calm.js`, `js/behaviors/irritated.js`, `js/behaviors/furious.js`, `js/behaviors/interruptions.js`, `test/behaviors.html`, `test/conductor.html`.
- **Check:** `node test/run.mjs "test/behaviors.html?file=all" "test/behaviors.html?file=all&reduced=1" test/conductor.html` passes. With only 2 Behaviors registered, the registry-count assert is expected to fail at this step: gate it behind `file=all&full=1` and run that form in steps 11–15.
- **Kind:** hard. **Depends on:** 3, 4, 5, 6, 7, 8. **Group:** D.

**Behavior authoring rules (steps 11–14).** Every Behavior obeys these and `test/behaviors.html` enforces them.
- Open the Lid to at least 30 before `armReach` goes above 0.1. Bring the Arm in (≤ 0.1) before the Lid goes below 20.
- Tween `armReach` to 1 before `await b.flipOff()`.
- End exactly at HOME.
- Fire the sound cue in the same step as its motion beat: `creak` or `clack` on the Lid opening, `whirr(ms)` with Arm travel, `click` comes from `flipOff`, `thunk` or `clack` on the Lid closing.
- Use `b.rng` for every random choice.
- Durations below are at speed 1. Branch on `b.reduced` to get the shortlist's reduced version; the engine enforces the caps anyway.

### Step 11: Calm Behaviors (1–4)
- **Do:** Replace `js/behaviors/calm.js` with four Behaviors, following the decision.md section 5 beats.
  - `quick-dismissal` (home 0.5, spread 1.0):
    1. Lid 45 (120 ms, out) with `whirr(250)`.
    2. Arm 1 (220 ms).
    3. `flipOff`.
    4. Arm 0 (200 ms).
    5. Lid 0 (150 ms, in) with `thunk`.
  - `hesitant` (home 0.1):
    1. Lid 40 (250 ms).
    2. Arm 0.45 (400 ms, out).
    3. Hold 500 ms.
    4. Arm 0.35 (150 ms).
    5. Hold 400 ms.
    6. Arm 1 (250 ms).
    7. `flipOff`.
    8. Arm 0 (300 ms).
    9. Lid 0 (200 ms) with `thunk`.
  - `peek-then-flip` (home 0.15):
    1. Lid 12 (200 ms). The Arm stays in.
    2. Hold 900 ms (the stare).
    3. Lid 0 (120 ms) with `thunk`.
    4. Hold 300 ms.
    5. Lid 60 (90 ms, overshoot) with `clack`.
    6. Arm 1 (180 ms).
    7. `flipOff`.
    8. Arm 0 (180 ms).
    9. Lid 0 (120 ms) with `thunk`.
  - `sluggish` (home 0.05):
    1. Lid 35 (700 ms) with `creak`, and a low `whirr(1100)`.
    2. Arm 1 (1100 ms) while `armAngle` goes −15 → 0.
    3. `flipOff(120)`.
    4. Arm 0 (1000 ms).
    5. Lid 0 (900 ms, in).
    6. Under reduced: add 600 ms holds between beats so the slowness survives the 150 ms cap.
- **Files:** `js/behaviors/calm.js`.
- **Check:** `node test/run.mjs "test/behaviors.html?file=calm" "test/behaviors.html?file=calm&reduced=1"` passes.
- **Kind:** routine. **Depends on:** 9, 10. **Group:** E.

### Step 12: Irritated Behaviors (5–9)
- **Do:** Fill `js/behaviors/irritated.js`.
  - `wait-then-strike` (home 0.4):
    1. Hold 1500 ms.
    2. Lid 60 (70 ms) with `clack`.
    3. Arm 1 (110 ms, in).
    4. `flipOff`.
    5. Arm 0 (120 ms).
    6. Lid 0 (90 ms) with `clack`.
  - `half-flip-tease` (home 0.45):
    1. Lid 45 (150 ms).
    2. Arm 1 (220 ms).
    3. `lever` 0.5 (120 ms) with `sound('click')`. This is a pose tween; the Switch stays logically on.
    4. Hold 800 ms.
    5. `armAngle` −20 (60 ms) together with `flipOff`.
    6. `armAngle` 0, then Arm 0 (180 ms).
    7. Lid 0 (120 ms).
  - `fake-out` (home 0.5):
    1. Lid 50 (150 ms).
    2. Hold 400 ms.
    3. Lid 0 (150 ms) with `thunk`.
    4. Hold 700 ms.
    5. Lid 70 (70 ms, overshoot) with `clack`.
    6. Arm 1 (120 ms).
    7. `flipOff`.
    8. Arm 0 (120 ms).
    9. Lid 0 (100 ms).
  - `lid-clap` (home 0.55):
    1. Lid 55 (100 ms).
    2. Arm 1 (140 ms).
    3. `flipOff`.
    4. Arm 0 (130 ms).
    5. Lid 0 (60 ms, in) with a loud `clack`.
    6. `boxY` 2 → 0 (80 ms).
  - `troll-close` (home 0.4):
    1. Lid 50.
    2. Arm 1.
    3. `flipOff`.
    4. Arm 0.5 (200 ms).
    5. Lid 25 (200 ms).
    6. Hold 2000 + rng·1000 ms, with `giggle` during it.
    7. Arm 0 (900 ms).
    8. Lid 0 (300 ms).
- **Files:** `js/behaviors/irritated.js`.
- **Check:** `node test/run.mjs "test/behaviors.html?file=irritated" "test/behaviors.html?file=irritated&reduced=1"` passes.
- **Kind:** routine. **Depends on:** 9, 10. **Group:** E.

### Step 13: Furious Behaviors (10–11)
- **Do:** Fill `js/behaviors/furious.js`.
  - `quadruple-clap` (home 0.85):
    1. Four times: Lid 25 (60 ms) with `clack`, then Lid 0 (60 ms). Under reduced, use Lid 8 for the ticks.
    2. Lid 60 (70 ms).
    3. Arm 1 (100 ms).
    4. `flipOff`.
    5. Arm 0 (100 ms).
    6. Lid 0 (60 ms) with `clack`.
  - `tantrum` (home 0.95):
    1. `buzz`, with `light` 1 (50 ms).
    2. Eight shakes: `boxX` ±3 and `boxTilt` ±1.5, 40 ms each, while `light` pulses 0/1 three times. Under reduced there is no shake: buzz plus the light pulses only.
    3. Settle `boxX` and `boxTilt` to 0.
    4. Lid 70 (60 ms).
    5. Arm 1 (90 ms).
    6. `flipOff`.
    7. Arm 0 (90 ms).
    8. Lid 0 (50 ms) with `clack`.
    9. `light` 0 (150 ms).
- **Files:** `js/behaviors/furious.js`.
- **Check:** `node test/run.mjs "test/behaviors.html?file=furious" "test/behaviors.html?file=furious&reduced=1"` passes.
- **Kind:** routine. **Depends on:** 9, 10. **Group:** E.

### Step 14: Interruption Behaviors (12–14)
- **Do:** Replace `js/behaviors/interruptions.js`. Each Behavior starts from **any** pose. Read `b`'s current pose through a `pose` getter (add `pose` to `extend` in `main.js` if it is missing; that touches `js/main.js`, which is outside this step's files, so ask the main session) or tween to absolute targets. First tween `lid` to `max(current, 45)` alongside the other moves, so the invariant holds.
  - `block-pin` (kinds again 1, beaten 0.3):
    1. Lid 45 or more (80 ms).
    2. Arm 1 (90 ms).
    3. `flipOff`.
    4. `armAngle` −10 (press).
    5. Hold 1500 + rng·1000 ms.
    6. `armAngle` 0.
    7. Arm 0 (150 ms).
    8. Lid 0 (100 ms) with `thunk`.
  - `whack` (again 1, beaten 0.5):
    1. Lid flaps 45 → 20 → 55 (60 ms each) with `clack` twice. While the Arm is out, the flap's low point is never below 20.
    2. Arm 1 (70 ms, in) while `armAngle` goes −25 → 0.
    3. `flipOff`.
    4. Arm 0 (120 ms).
    5. Lid 0 (80 ms) with `clack`.
  - `insist` (beaten 1, again 0.3):
    1. Lid 40 or more (120 ms).
    2. Arm 1 (250 ms).
    3. `armAngle` −12 (80 ms) together with `flipOff`. When the Switch is already off, this only clicks.
    4. Hold 300 ms.
    5. Arm 0 (200 ms).
    6. Lid 0 (150 ms) with `thunk`.

  Recommended over the `pose` getter: put `pose: engine.pose` into `extend` in step 10, and treat this as a contract item step 10 must deliver.
- **Files:** `js/behaviors/interruptions.js`.
- **Check:** `node test/run.mjs "test/behaviors.html?file=interruptions" "test/behaviors.html?file=interruptions&reduced=1" "test/behaviors.html?file=all&full=1" test/conductor.html` passes. These include the 6 mid-pose starts with the Switch both on and off.
- **Kind:** hard. **Depends on:** 9, 10. **Group:** E.

### Step 15: Fuzz page (R7) and end-to-end repertoire check
- **Do:** `test/fuzz.html` loads `../index.html?debug` in a same-origin iframe and listens for `error` and `unhandledrejection` on the iframe's window.
  1. Seeded with `?seed=` (default 1), it sends 200 `click()`s to the iframe's `#switch` at random 0–150 ms intervals.
  2. It waits for `__box.isIdle()` (up to 20 s).
  3. Asserts:
     - (a) The pose is HOME, `#switch` has `aria-checked="false"`, `#lid-top` `points` equal `lidPolygons(0).top`, `#arm` and `#lever` transforms equal the HOME strings, and `#rig` has `transform` `translate(0%, 0%) rotate(0deg)` (or empty).
     - (b) There are 0 error events.
     - (c) `__box.log` has 200 entries, no two consecutive entries share an id, `flip` entries are never interruption tier, and `beaten`/`again` entries are always interruption tier.
     - (d) At least 8 distinct regular ids appear.
  4. With `?runs=3`, it repeats with seeds 1–3.
- **Files:** `test/fuzz.html`.
- **Check:** `node test/run.mjs --timeout 180000 "test/fuzz.html?runs=3"` and `node test/run.mjs --reduced --timeout 180000 "test/fuzz.html?runs=3"` both pass. On a failure, fix the root cause in `js/main.js`, `js/engine.js` or `js/behaviors/*` (no other step in group F touches them) and rerun steps 10–14's checks.
- **Kind:** routine. **Depends on:** 11, 12, 13, 14. **Group:** F.

### Step 16: Layout fit
- **Do:** `test/fit.mjs` opens `index.html?debug` at each viewport through `cdp.mjs`:
  - phones (mobile, DPR 2 or 3): 320×568, 375×667, 375×812, 390×844, 412×915;
  - 768×1024;
  - desktop: 1280×800, 1440×900, 1920×1080;
  - landscape phone 812×375, reported as a warning only (outside the brief).

  Asserts, per viewport:
  - `scrollingElement.scrollHeight ≤ innerHeight` and `scrollWidth ≤ innerWidth`;
  - the `#rig` rect is fully inside the viewport;
  - the `#mute` rect is inside the viewport and does not intersect the `#switch` rect;
  - `#switch` is at least 48×48;
  - the centre of `#switch` lies within 4 % of the rig width of the projected `LEVER_PIVOT`.

  It also starts `__box.play('tantrum')` at 375×812, switches the viewport to 812×375 and back mid-Behavior, and asserts there is still no scroll.

  Screenshots go to `test/out/fit-<w>x<h>.png`. Fix `css/style.css` only.
- **Files:** `test/fit.mjs`, `css/style.css`.
- **Check:** `node test/fit.mjs` exits 0. The agent opens `fit-375x812.png`, `fit-320x568.png` and `fit-1280x800.png` with Read and confirms that the whole Box and the Sound button are visible with no cut-off.
- **Kind:** routine. **Depends on:** 11, 12, 13, 14. **Group:** F.

### Step 17: Shipped-files check (size, language, no storage)
- **Do:** `node test/check-shipped.mjs [--url <live base>]`:
  - **Language.** Take every file in `git ls-files` plus untracked, non-ignored files, except `test/out/`. No file may match `/[\u0102\u0103\u0110\u0111\u01A0\u01A1\u01AF\u01B0\u1EA0-\u1EF9]/`, and no NFD-normalised file may match Vietnamese combining marks (`/[aeiouy][\u0300\u0301\u0303\u0309\u0323]/i`). Print each hit with file:line.
  - **No storage.** `js/` and `index.html` must not match `/localStorage|sessionStorage|document\.cookie|indexedDB|caches\.open/`.
  - **No proto.** `git ls-files proto` is empty.
  - **Size.**
    - Serve locally and load `index.html` with the CDP Network domain on. Collect every response.
    - Assert no request leaves the origin.
    - Sum `gzip(level 6)` of each body plus 300 bytes per request. Assert under 150 000 bytes, print the breakdown, and warn above 100 000.
    - With `--url`, use `encodedDataLength` from `Network.loadingFinished` on the live site instead (real transfer).
- **Files:** `test/check-shipped.mjs`.
- **Check:** `node test/check-shipped.mjs` exits 0 and prints a total under 150 KB.
- **Kind:** routine. **Depends on:** 11, 12, 13, 14. **Group:** F.

### Step 18: Smoothness under 4× CPU (criterion 8)
- **Do:** `test/perf.mjs` runs headed Chrome with CPU throttling 4×. For 375×812 (DPR 2, mobile) and 1280×800, it does 3 runs each:
  1. Load `index.html?debug` and wait 1.5 s.
  2. Inject a `PerformanceObserver({type: 'longtask', buffered: false})` and a rAF frame-delta recorder.
  3. Run `__box.play('tantrum')`, then on idle `quadruple-clap`, then `hesitant`, then `whack` (as an Interruption: play `fake-out` and click `#switch` 400 ms in).
  4. Assert 0 long tasks over 50 ms, at least 95 % of frame deltas ≤ 25 ms, and a median ≤ 17.5 ms.
  5. Print a table like P1's.

  If it fails, simplify the moving art in `index.html` (fewer grain paths or gradients on moving parts) and never add filters.
- **Files:** `test/perf.mjs`, `index.html` (art simplification only, if needed).
- **Check:** `node test/perf.mjs` exits 0 with every cell passing. Note in the reply that the numbers are rAF-based in Chrome only (the same limits as P1).
- **Kind:** routine. **Depends on:** 11, 12, 13, 14. **Group:** F.

### Step 19: Accessibility, sound and trusted-input flows
- **Do:** `test/flows.mjs` uses real CDP input (trusted events, so audio unlocks):
  1. **Switch semantics.** `Accessibility.getPartialAXTree` on `#switch` gives role `switch`, name `Switch`, checked false. On `#mute` it gives name `Sound`, pressed true.
  2. **Keyboard.** Tab focuses `#switch`, and its computed outline is not `none`.
     - Space: within 100 ms `aria-checked="true"` and the status reads `Switch on`. Within 10 s the Box is idle with status `The Box switched it off`.
     - Enter gives the same result.
     - `__box.audio.state() === 'running'` after the first trusted key. If this is flaky in headless, rerun headed and note it.
  3. **Mute.** Tab to `#mute`, then Space:
     - `aria-pressed="false"` and `masterGain() < 0.05` within 100 ms.
     - Enter: `aria-pressed="true"` and `masterGain() > 0.85` within 200 ms.
     - Start a Behavior, mute at 300 ms: gain < 0.05 within 100 ms.
     - In a fresh page, mute before any Flip, then Flip: no errors.
  4. **Live-region pace (R6).** A `MutationObserver` records the status texts.
     - 5 Flips about 1.2 s apart, waiting for idle each time, record `Switch on` and `The Box switched it off` 5 times each.
     - 10 Flips within 2 s end on `The Box switched it off`.
  5. **Trusted burst.** 30 mouse clicks on the centre of `#switch` at 0–150 ms intervals, with audio running, end idle with no errors.
  6. **Autorepeat** (Review Focus 2). Hold Enter with 30 `autoRepeat` keydowns over 1 s, then idle with no errors.
  7. **Double tap** (Review Focus 1). At 375×812 mobile, two `Input.dispatchTouchEvent` taps 100 ms apart give 2 log entries, and `visualViewport.scale === 1`.
  8. **Hidden tab** (R10, Review Focus 3). Mid-Behavior, `Page.setWebLifecycleState frozen`, wait 3 s, then `active`; the Box reaches idle.
  9. **No visible text.** Every non-whitespace text node lies inside `#status` or `.sr-only`.

  Fix only `js/main.js`, `js/announce.js`, the non-SVG markup in `index.html`, or `css/style.css`.
- **Files:** `test/flows.mjs`, plus fixes in the files just listed.
- **Check:** `node test/flows.mjs` exits 0, with one line per numbered item. Then rerun `node test/run.mjs test/markup.html test/conductor.html`.
- **Kind:** routine. **Depends on:** 15, 16, 17, 18. **Group:** G.

### Step 20: Reduced-motion verification
- **Do:** Run the reduced variants of every Behavior test and of the fuzz page. Add `test/reduced.mjs`:
  1. Load `index.html?debug` without emulation and Flip; the log entry has `reduced: false`.
  2. Turn on `prefers-reduced-motion: reduce` with `Emulation.setEmulatedMedia`, wait for idle, and Flip again; the entry has `reduced: true`.
  3. Record a frame trace of `__box.pose` during `__box.play('tantrum')` and `play('lid-clap')`. Assert `boxX`, `boxY` and `boxTilt` stay 0 and the Switch ends off.

  Fix only `js/engine.js` or `js/behaviors/*`.
- **Files:** `test/reduced.mjs`, plus fixes in `js/engine.js` or `js/behaviors/*`.
- **Check:**
  - `node test/reduced.mjs` exits 0.
  - `node test/run.mjs "test/behaviors.html?file=all&full=1&reduced=1"` passes.
  - `node test/run.mjs --reduced --timeout 180000 test/fuzz.html` passes.
  - `node test/shot.mjs "index.html?debug&force=tantrum" test/out/reduced.png --reduced`: the agent opens it and confirms the light shows without displacement.
- **Kind:** routine. **Depends on:** 15, 16, 17, 18. **Group:** G.

### Step 21: GitHub Pages deployment
- **Do:** This step needs the user. Agents cannot create the repo or turn on Pages, and pushing publishes, which needs an explicit yes.
  1. Run the whole local suite once (the list in step 22) and confirm everything is committed on `main`.
  2. Ask the user to create an empty public GitHub repo (no README) and paste its URL.
  3. `git remote add origin <url>`.
  4. Ask the user for an explicit OK, then `git push -u origin main`. Do **not** push `proto-p1`.
  5. Ask the user to open Settings → Pages → Build and deployment → Source "Deploy from a branch" → Branch `main`, folder `/ (root)` → Save, and to paste the site URL (`https://<user>.github.io/<repo>/`).
  6. Wait for the deploy. Allow up to 10 min of cache (`max-age=600`).
- **Files:** git remote config only.
- **Check:**
  - `curl -s -o /dev/null -w "%{http_code}" <site>/` prints `200`.
  - `curl -s <site>/ | grep -c "<title>Useless Box</title>"` prints `1`.
  - `curl -s -o /dev/null -w "%{http_code}" <site>/js/main.js` prints `200`.
  - `<site>/proto/p1-perf.html` returns `404`.
  - `node test/check-shipped.mjs --url <site>/` reports live transfer under 150 KB.
  - `node test/run.mjs --base <site>/ --timeout 180000 test/fuzz.html test/engine.html` passes against the live site.
- **Kind:** routine. **Depends on:** 19, 20. **Group:** H.

### Step 22: Final check of every done criterion and the manual hand-off
- **Do:**
  1. Run in order and record each result:
     - `node test/run.mjs test/markup.html test/engine.html test/mood.html test/writer.html test/sound.html test/announce.html test/pivots.html test/conductor.html "test/behaviors.html?file=all&full=1" "test/behaviors.html?file=all&full=1&reduced=1"`;
     - `node test/run.mjs --timeout 180000 "test/fuzz.html?runs=3"` and its `--reduced` form;
     - `node test/fit.mjs`, `node test/check-shipped.mjs` (local and `--url`), `node test/perf.mjs`, `node test/flows.mjs`, `node test/reduced.mjs`;
     - the curl checks from step 21.
  2. Append a `## Verification` section to `docs/veyr/progress.md`. It has one row per criterion 1–13 with status PASS, FAIL or MANUAL, the evidence (the command and its key output line), and the steps that delivered it.
  3. Write a **manual checklist for the user** into the same section. The exec main session relays it in chat. It covers what this Windows machine cannot run:
     - **(a) Firefox desktop.** It is not installed here. Open the live URL and `<site>/test/fuzz.html`, `<site>/test/engine.html` and `<site>/test/pivots.html`; they must show PASS. Play 10 Flips with sound.
     - **(b) Safari on macOS.** The same, plus check that the Lid hinges at its back edge (R2).
     - **(c) iOS Safari** (R3, R4, R11):
       - the first tap makes sound with the ringer on;
       - with the silent switch on the Box is silent, as decided;
       - a hardware-keyboard Space Flip makes sound;
       - portrait fits without scrolling, with the address bar both shown and hidden;
       - `test/fuzz.html` shows PASS;
       - double taps never zoom.
     - **(d) Android Chrome:** sound on the first tap, fit, and double tap.
     - **(e) Screen readers** (R5, R6): NVDA with Firefox and with Chrome, TalkBack with Chrome, and VoiceOver on iOS and macOS if available. Flip on and hear on/off ("switch" or "checkbox" wording is acceptable). Hear "The Box switched it off". The Sound button is announced with its pressed state.
     - **(f) Sound by ear** (R8, R9) with `<site>/test/sounds.html` and 20 fast Flips: no clipping, and the cues sound like a wooden toy.
     - **(g) Feel** (R12): Annoyance visibly and audibly escalates with fast Flips, and it is calm again about 10 s after the last Flip.
     - **(h) Optional:** a DevTools Performance recording with 4× CPU throttling on the live URL.
  4. Any FAIL goes back to its owning step. It is not marked done.
- **Files:** `docs/veyr/progress.md` (Verification section only).
- **Check:** `grep -c "^| [0-9]" docs/veyr/progress.md` counts at least 13 verification rows. No row is FAIL. Every MANUAL row names its checklist letter.
- **Kind:** routine. **Depends on:** 21. **Group:** I.

### Step 23: veyr log close-out (criterion 13)
- **Do:** The exec main session does this. Confirm that `docs/veyr/progress.md` has:
  - a step line `- exec N done → <files>` for every step 1–23;
  - every snag reported by any worker or met by the main session, numbered under "Where the workflow stumbled", with the step it hit and a fix idea;
  - a `## Models used` section listing each step's model, with every substitution (Opus for Fable in plan steps 3 and 4, and any in exec) marked as a substitution.

  Then ask the user whether any snag they saw is missing, and add it.
- **Files:** `docs/veyr/progress.md`.
- **Check:**
  - `grep -c "^- exec [0-9]* done" docs/veyr/progress.md` prints `23`.
  - `grep -c "^## Models used" docs/veyr/progress.md` prints `1`.
  - The user confirms that the snag list is complete.
- **Kind:** routine. **Depends on:** 22. **Group:** J.

---

## Coverage table

| # | Done criterion | Delivered by | Checked by |
|---|---|---|---|
| 1 | Core loop | 4 (`home`, cancel), 10 (safety net, forced off), 11–14 (each ends at HOME) | 4, 10 (`behaviors.html`, `conductor.html`), 15 (fuzz idle pose), 22 |
| 2 | Repertoire ≥ 10, never twice in a row | 5 (global guard), 10 (registry, distinct signatures), 11–14 (14 Behaviors) | 5 (10 000 picks), 10 and 14 (`file=all&full=1`), 15 (200-entry log), 22 |
| 3 | Annoyance visible, audible, calm in about 10 s | 5 (decay, weights), 7 (pitch and loudness × Annoyance), 10 (speed = 1 + 0.6·a), 13 (furious tier) | 5 (tests 3–6), 10 (`conductor` test 4), 22 + manual (g) |
| 4 | Interruptions, distinct reaction, 200 fast Flips clean | 4 (cancel token), 10 (`beaten`/`again` kinds), 14 | 10, 14 (mid-pose starts), 15 (fuzz), 19 (trusted burst, autorepeat), 22 |
| 5 | Sound from the first Flip, instant mute, iOS silent respected | 7, 10 (sync unlock in `click`, mute button) | 7 (offline render, mute), 19 (running after first key, mute mid-Behavior), 22 + manual (c), (d), (f) |
| 6 | Reduced motion | 4 (engine caps), 11–14 (reduced variants), 10 (flag read per start) | 4 (test 8), 11–14 (`reduced=1`), 15 (`--reduced`), 20, 22 |
| 7 | Accessibility (switch, Space/Enter, ≥ 44 px, live region, mute) | 3 (markup, hit area, focus style), 8 (announcer), 10 (wiring) | 3 (`markup.html`), 8, 16 (48×48), 19, 22 + manual (e) |
| 8 | Smooth under 4× CPU | 6 (writes only changed attributes), 9 (layer split, no filters), 18 | 18, 22 + manual (h) |
| 9 | Light < 150 KB | 3 (no favicon request), 7 (synthesis, no files), 9 (art < 40 KB gz) | 9 (gzip size), 17 (local), 21 (live), 22 |
| 10 | Language | Global Constraints, 3 (English strings) | 17, 22 |
| 11 | Browsers and fit | 3 (`svh` with fallback), 6 and 9 (explicit pivots, projected Lid), 16 | 9 (pivots), 16 (viewports), 21 (live fuzz), 22 + manual (a)–(d) |
| 12 | Deployed from `main` | 1 (first commit, `main`, proto kept off), 21 | 21 (curl, live checks), 22 |
| 13 | veyr log | Global Constraints (main session logs after each group), 23 | 23 |

## What this machine cannot verify (all handed to the user in step 22)

| Not available here | Affects | Manual check in step 22 |
|---|---|---|
| Firefox desktop (not installed) | 11, R2 | (a) |
| Safari on macOS (no Safari on Windows) | 11, R2 | (b) |
| iOS Safari: first-tap unlock, silent switch, hardware-keyboard Space, real toolbar and `svh`, double tap | 5, 7, 11, R3, R4, R11 | (c) |
| Android Chrome on a real device | 5, 11 | (d) |
| Real screen readers (NVDA, TalkBack, VoiceOver) | 7, R5, R6 | (e) |
| Sound quality and clipping by ear | 5, R8, R9 | (f) |
| Comedic feel and Annoyance tuning | 2, 3, R12 | (g) |
| Real low-end phone performance; 4× throttle does not slow the GPU, and frame data is rAF-based, not the Frames track | 8 | (h), optional |
| GitHub repo creation, push approval, Pages settings | 12 | Step 21 (user actions) |

