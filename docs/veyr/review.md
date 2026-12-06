# Review: Useless Box (exec step 6)

Reviewed `main` at a7976f5 (2026-12-06). Three reviewers, all run as agents; the main session wrote this file from their text and re-checked the top findings itself.
- **6a Adversarial review** (does it meet the brief?): Opus 5.5 high.
- **6b Code review** (is the code correct?): Opus 5.5 high, tagged `[code-review]`.
- **6c Mechanical checks**: Sonnet 5.5 low.

Main-session re-checks:
- **A1 confirmed.** Scratchpad `knob-check.mjs`: at 1280×800 the red knob's centre (776,342) hit-tests to `rig`, and a click there makes 0 Flips; at 375×812 it hits `#switch` and makes 1 Flip.
- **A5 confirmed as flaky.** `node test/flows.mjs` twice: run 1 PASS 9/9, run 2 FAIL item 4 (`got "Switch off", want "The Box switched it off"`). The earlier "9/9 PASS" in progress.md came from passing runs only.

## Findings, ranked

Severity: blocker / major / minor / nit.

| Id | Sev | Criterion | Finding | Evidence | Suggested fix |
|---|---|---|---|---|---|
| A1 | blocker | 7, 11 | On desktop and tablet (rig at its 640 px cap) a click on the red knob misses `#switch`: the 48×48 px box is centred on the lever's middle and the knob sits above its top edge. | 6a `knob.mjs` at 1280, 1440, 1920, 768×1024: knob → `rig`, 0 Flips; `test/out/rv-knob-hitbox-1280.png`. Main-session re-check above. | Size `#switch` relative to the rig (keep `min` 48 px) so it covers the knob in both positions; add a knob hit test to `fit.mjs`. |
| A2 | blocker (planned) | 12 | Not deployed: no remote. | `git remote -v` empty. | Step 21 after fixes. |
| A3 | major | 2 | troll-close holds the Arm (reach 0.5) under a Lid at 25° for 2–3 s; the finger is drawn over the Lid's front edge, so the longest hold reads as broken art. | `test/out/rv-sheet-normal-1.png`, `rv-poses2.png`; also seen by the main session at step 12. | Hold at Lid ≥ 45° with reach ~0.3, or draw the Lid's front strip above the Arm during this Behavior. |
| A4 | major | 2 | half-flip-tease: during the 800 ms hold the fingertip hangs ~19 units from the knob, so the lever seems to move by itself; the flick uses `armAngle −20`, which lifts the finger away. | `rv-poses2.png` "tease", `rv-sheet-normal-0.png`. | Keep the fingertip on the knob while the lever is at 0.5 (reach ~1.03 + small positive angle); flick with a positive angle. |
| A5 | major | 7, 13 | `flows.mjs` item 4 is flaky: after 10 fast Flips the final status depends on who switched it off last (`beaten` → "Switch off" is correct). | 6a: 4/4 runs FAIL; main session: 1 PASS, 1 FAIL. | Expect "Switch off" when the last log entry's kind is `beaten`, else "The Box switched it off"; correct progress.md. |
| A6 | major | 6 | Under reduced motion the big travel stays, only faster: every tween is capped at 150 ms, so the Arm still sweeps 95° and the Lid 0→60–70°. decision.md §5 specifies instant swaps/fades for hesitant, sluggish, peek, troll-close, block-pin, insist, half-flip-tease; not built. `reduced.mjs` only checks box offset. | Reduced traces: fake-out Lid 70, peek 60, tantrum 70; `rv-sheet-reduced-0.png`. | Under `reduced`, Arm and Lid travel as 0 ms swaps; keep holds and sounds; extend `reduced.mjs` to fail on Lid/Arm tweens > 0 ms with a large delta. |
| A7 | minor | 11 | `fit.mjs` cannot see horizontal overflow at phone sizes: with mobile emulation `innerWidth` grows to the content. | Planted `#rig { width: min(130vw,…) }`: all phone sizes still `ok` (innerWidth 488 at 375 wide). | Compare against the emulated size or `visualViewport`. |
| A8 | minor | 2 | peek-then-flip's 16° "crack" reads as an edge-on plank with the whole hole exposed; nothing stares. | `rv-poses2.png` "peek". | Real crack (5–8°) with something in the slit (eyes or fingertip). |
| A9 | minor | 2, 4 | Under fast flipping, Interruptions ping-pong block-pin ↔ whack (insist `again` weight 0.3). | Eager sim: block-pin 8, whack 9, insist 2; bursts alternate. | Raise insist's `again` weight to ~0.7, or add a 4th Interruption. |
| A10 | minor | 8 | `perf.mjs` lets a one-off 200–333 ms hitch through; it is `new AudioContext()` on the first Flip (351 ms headless, 43 ms headed). | `gap.mjs`, `ac.mjs`. | Add a worst-frame bar that excludes the unlock frame explicitly. |
| A11 | nit | 2 | lid-clap looks almost like quick-dismissal (2-unit hop ≈ 3 px). | Sheets. | Bigger hop (4–6) or a Lid bounce. |
| A12 | nit | 2 | On every `flipOff` the lever swings away from a finger that stays put. | Sheets. | Tween `armReach` to ~1.04 with the lever. |
| A13 | nit | 7 | `#switch:active` paints a pale 48 px square over the art. | Read of `css/style.css`. | Drop it or make it a subtle round glow. |
| A14 | nit | constraints | Pages serves all of `main`: `test/`, `docs/`, `?debug` become public. Harmless, English only. | Plan header already accepts it. | Accept and note. |
| A15 | nit | 13 | progress.md snag list is out of order (5 after 24) and lacks review-time snags. | Read. | Renumber; add review snags. |
| C1 | minor | 1 | `[code-review]` `js/main.js:72` + `js/engine.js:119`: a Behavior that throws leaves the Arm out and Lid open; `isIdle()` never true; the next Flip starts from a non-HOME pose. Latent (no shipped Behavior throws). Confirmed. | Scratch `eng.mjs`. | In `.then`, if `!ok` and still live, run `b.home(200)`. |
| C2 | minor | 1, 4 | `[code-review]` `js/engine.js:29-32`: if `render` throws once, the rAF loop dies for good (`looping` stays true). Confirmed. | Scratch `raf.mjs`. | `try { tick(now) } finally { reschedule or clear looping }`. |
| C3 | minor | 1 | `[code-review]` `js/engine.js:81-86`: when a new tween takes one prop of a running multi-prop tween, the old tween's promise resolves while its other props still move. Latent. Confirmed. | `eng.mjs`. | Resolve the old tween only when it has no props left. |
| C4 | minor | 7 | `[code-review]` `test/flows.mjs:124`: the double-tap check passes with `touch-action` removed (headless never zooms). Confirmed. | Scratch copy without `touch-action`: still PASS. | Also assert computed `touchAction === 'manipulation'` on `#switch` and `#mute`. |
| C5 | minor | 5 | `[code-review]` `js/sound.js:105,111`: cues scheduled at exactly `currentTime` start part-way into their envelope; the click loses its attack (~0.8× peak). Suspected. | Read. | Schedule at `currentTime + 0.005`. |
| C6 | minor | 5 | `[code-review]` `js/sound.js:104-106`: while the context is `interrupted` (iOS call/Siri), cues of every Flip queue at a frozen time and burst on resume. Suspected. | Read. | Skip `play`/`whirr` when `state === 'interrupted'`. |
| C7 | nit | 2, 6 | `[code-review]` `js/engine.js:88`: `trace` gets the live `props` object, so a later takeover rewrites traced steps. Latent. Confirmed. | `eng.mjs`. | Pass a copy. |
| C8 | nit | 6 | `[code-review]` `js/main.js:64`: whirr length is not capped under reduced motion (motor sounds over a still Arm). Suspected. | Read. | Cap whirr at 150 ms when reduced. |
| C9 | nit | — | `[code-review]` `test/run.mjs:28`: a page with 0 tests counts as PASS. Confirmed. | `fuzz.html?runs=0` → PASS (0 tests). | Fail on `total === 0` for result pages. |
| C10 | nit | — | `[code-review]` `test/run.mjs:45-48`: errors after `done()` are missed. Suspected. | Read. | Wait ~300 ms after `__result`. |
| C11 | nit | 4 | `[code-review]` `js/main.js:41` + `js/mood.js:166`: an empty pool makes `start(undefined)` throw. Latent. | Read. | Guard `if (!beh) return`. |
| C12 | nit | 5 | `[code-review]` `js/sound.js:96`: a failed `build()` leaves an open `AudioContext`. Suspected. | Read. | Close it in the `catch`. |
| C13 | nit | — | `[code-review]` `js/announce.js:2`: unused `clearTimer` option. | Read. | Remove. |

6b verdict: approve with minor fixes; no blockers or majors in the code. Security: nothing evaluates strings or injects HTML; no storage; `?force=` works only with `?debug`; `__box` is absent without `?debug`.

## Mechanical checks (6c)

No lint or build step exists (plain files, no npm).

| Command | Exit | Key output |
|---|---|---|
| `node test/run.mjs` smoke, markup, engine, mood, writer, sound, announce, pivots, conductor, `index.html`, `index.html?debug` | 0 | all PASS |
| `node test/run.mjs --no-result test/sounds.html` | 0 | PASS |
| `node test/run.mjs test/smoke-fail.html` | 1 (expected) | FAIL, deliberate |
| `behaviors.html?file=all&full=1`, also `&reduced=1` | 0 | 73 + 73 tests PASS |
| `fuzz.html?runs=3`, also `--reduced` | 0 | PASS |
| `node test/fit.mjs` | 0 | all fit (pivot offset 2.95 %) |
| `node test/check-shipped.mjs` | 0 | 20.2 KB first load, 55 files scanned |
| `node test/perf.mjs` | 0 | 0 long tasks, 99.7 % on time |
| `node test/flows.mjs` | 0 (6c run) | 9/9 — but flaky, see A5 |
| `node test/reduced.mjs` | 0 | box offset 0/0/0 |
| `proto/` files on `main` | — | 0 |

## Criteria status before fixes

| # | Criterion | Status |
|---|---|---|
| 1 | Core loop | holds (fuzz, 73 Behavior tests, 6a sims); latent C1–C3 |
| 2 | Repertoire | count and never-twice hold; feel weakened by A3, A4, A8, A9, A11, A12 |
| 3 | Annoyance | holds (eager sim reaches 0.98 and furious; calm by 10 s); not judged by ear |
| 4 | Interruptions | holds |
| 5 | Sound | holds in Chrome; C5, C6; iOS untested |
| 6 | Reduced motion | **partly met** (A6) |
| 7 | Accessibility | **not met on desktop** (A1); A5 flaky test; real screen readers untested |
| 8 | Smooth | holds; A10 test gap |
| 9 | Light | holds (20.2 KB) |
| 10 | Language | holds |
| 11 | Browsers and fit | Chrome only; A1, A7 |
| 12 | Deployed | not done (A2) |
| 13 | veyr log | mostly holds; A5, A15 |

## Not checked by any reviewer

Firefox, Safari, iOS Safari, Android Chrome on a device; real screen readers; sound by ear; real low-end phones; double-tap zoom outside the two buttons on iOS; the live Pages URL; real-time comedic feel (frames only).

## Outcomes after exec 7 (commit 63e15a9)

Fix agent: Opus 5.5 high, following `receiving-code-review`. Every check below was rerun by the main session on `main` after the commit's changes.

| Outcome | Findings |
|---|---|
| Fixed | A1, A3, A4 (with the reviewer's sign corrected: hold angle −3.5, flick +8), A5, A6, A7, A8, A9, A10, A11, A12, A13, C1–C10, C12, C13 |
| Dismissed | C11: `BEHAVIORS` is a static import of 11 regular and 3 Interruption entries (checked by `behaviors.html&full=1`), and a bare `return` would leave the Switch on, against criterion 1 |
| Accepted | A14 (as planned) |
| Done by the main session | A15 (progress.md renumbered, review-time snags 25–29 added) |
| Open | A2 (deploy, step 21) |

Red then green, reproduced by the main session: the old engine fails the new `reduced.mjs` on all 14 Behaviors; the old CSS fails the new `fit.mjs` at 768, 1280, 1440 and 1920 ("knob … hits rig", "0 Flips, want 2"); `fuzz.html?runs=0` now fails ("no tests ran"). The fix agent showed A5, A7, A10, C4, C9 and C10 red on planted bugs.

Rerun of 6c (main session):

| Command | Exit | Key output |
|---|---|---|
| `run.mjs` 11 pages | 0 | all PASS (engine now 13 tests) |
| `run.mjs --no-result test/sounds.html` | 0 | PASS |
| `run.mjs test/smoke-fail.html` | 1 (expected) | FAIL, deliberate |
| behaviors `all&full=1`, also `&reduced=1` | 0 | 73 + 73 PASS |
| fuzz `runs=3`, also `--reduced` | 0 | PASS |
| `fit.mjs` | 0 | all fit, knob hit test at 9 sizes, pivot offset 3.31 % |
| `check-shipped.mjs` | 0 | 21.3 KB first load, 56 files |
| `perf.mjs` | 0 | 6 cells pass, 0 long tasks; one 1280 run worst frame 50 ms, exactly at the new bar; first-Flip unlock hitch 17–350 ms reported, not judged |
| `reduced.mjs` | 0 | box offset 0/0/0; all 14 Behaviors: no big Lid/Arm tween, holds present, Switch off by the Arm |
| `flows.mjs` ×3 | 0, 0, 0 | 9/9 each run |

Main-session screenshot review: `hitbox-1280x800.png` (blue `#switch` box holds both knob positions), `live-troll-close-1400.png` (fingertip peeks out under the Lid, no crossing), `live-half-flip-tease-1100.png` (fingertip on the knob), `live-peek-then-flip-1100.png` (thin crack with a fingertip).

Still known: reduced versions follow one engine rule, not decision.md §5 per Behavior (quick-dismissal swaps too; sluggish has no Arm fade because the pose has no opacity); the first-Flip `new AudioContext()` hitch is still in the product; C5/C6 not heard or tried on iOS.

