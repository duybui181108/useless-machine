## veyr:exec report
Done:
- 1 repo and git (`main`, `.nojekyll`; proto kept on `proto-p1`)
- 2 Chrome/CDP test harness, no npm
- 3 page shell and markup; 4 pose engine; 5 mood/Annoyance; 6 geometry and pose writer; 7 synthesized sound with mute; 8 live-region announcer
- 9 SVG art and Switch placement; 10 conductor and Behavior registry; 11–14 the 14 Behaviors (4 calm, 5 irritated, 2 furious, 3 Interruptions)
- 15 fuzz; 16 fit; 17 shipped-file check; 18 perf; 19 accessibility/sound/trusted-input flows; 20 reduced motion
- 6 review (6a, 6b, 6c) → docs/veyr/review.md; 7 fixes → commit 63e15a9
- 21 deployed: https://duybui181108.github.io/useless-machine/
- 22 criteria check (below); 23 veyr log closed (30 snags in docs/veyr/progress.md)
Checks (fresh runs by the main session after the last product change):
- 1 Core loop: pass — behaviors.html all&full=1 73 tests; fuzz runs=3 local and live
- 2 ≥10 Behaviors, never twice: pass — 14 registered, never-twice in behaviors.html and fuzz
- 3 Annoyance, calm in ~10 s: pass — mood.html 9 tests (feel not judged)
- 4 Interruptions, 200 fast Flips end idle: pass — fuzz runs=3, flows items 5–6
- 5 Sound and instant mute: pass in Chrome — sound.html 12, sounds.html, flows item 3; iOS not tried
- 6 Reduced motion: pass — reduced.mjs (all 14 swap, no long Lid/Arm travel, box still), behaviors &reduced=1, fuzz --reduced local and live
- 7 Accessibility: pass in Chrome — flows.mjs 9/9 three runs out of three; fit.mjs knob hit test at 9 sizes; real screen readers not tried
- 8 Smooth: pass — perf.mjs headed, 4× CPU, 6 cells, 0 long tasks (one worst frame exactly 50 ms; first-Flip audio unlock hitch reported, not judged)
- 9 Light: pass — 21.2 KB real transfer on the live URL
- 10 No Vietnamese: pass — check-shipped --url, 56 files
- 11 Browsers and fit: partly — Chrome desktop and phone emulation pass fit.mjs; Firefox, Safari, iOS, Android not tried
- 12 Deployed from `main`: pass — live URL 200, live checks above
- 13 veyr log: pass — docs/veyr/progress.md
Review: fixed A1, A3–A13, C1–C10, C12, C13; dismissed C11 (the Behavior pool is a static import and cannot be empty); A14 accepted (Pages serves test/ and docs/); A15 done by the main session; A2 done in step 21. Open: nothing.
Models used:
- orchestration → Opus 5.5 high (this session)
- hard steps 4, 6, 7, 9, 10, 14 → Opus 5.5 high, substituting Fable 5.2 (Fable limit until 2026-12-08; chosen by the user)
- routine steps 2, 3, 5, 8, 11–13, 15–20 → Sonnet 5.5 medium
- 6a, 6b review → Opus 5.5 high; 6c → Sonnet 5.5 low; 7 fix → Opus 5.5 high (no escalation needed)
- 6c rerun after fixes, steps 1, 21–23 → main session
Not done / unverified:
- Firefox, desktop Safari, iOS Safari (first-tap unlock, silent switch, hardware keyboard, svh, double tap), Android Chrome on a device
- real screen readers (VoiceOver, TalkBack, NVDA)
- sound by ear, including the 5 ms cue lead and the iOS 'interrupted' guard
- comedic feel and Annoyance tuning in real time; a real low-end phone
- reduced motion follows one engine rule, not decision.md §5 per Behavior (sluggish has no Arm fade)
- first-Flip `new AudioContext()` hitch (0.2–0.35 s at 4× CPU) is still in the product
Next: run /veyr:polish in a fresh session
