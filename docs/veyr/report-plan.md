## veyr:plan report
Done:
- 1 Frame: brief with 13 checkable done criteria, confirmed by the user; glossary of 9 terms. Everything shipped is in English.
- 2a Sweep: 4 source lists (personality, audio, motion, platform), about 155 URLs, all taken from search snippets.
- 2b Deep read: 4 cited research notes, including a 25-Behavior catalogue, audio unlock and synthesis recipes, a driver comparison and a screen-reader table.
- 2c Synthesize: findings.md, covering facts per topic and per criterion, the open options, contradictions and ranked gaps.
- 3 Decide: Options A, B and C scored on all 13 criteria. The user approved B, and decided the Box stays silent when the iPhone's silent switch is on. ADR 0001 records the choice.
- 3b Prototype P1: under 4× CPU throttling in Chrome, B kept 99–100 % of frames on time with 0 long tasks. R2 (Lid and Arm pivots in Firefox and Safari) was not tested.
- 4 Plan: 23 steps (6 hard, 17 routine) in 10 groups (A–J). The coverage table maps all 13 criteria. The user approved it.
Decision: Option B, an SVG puppet whose pose is held in JS and driven by one rAF loop, with synthesised Web Audio, `<button role="switch">`, and Behaviors picked by Annoyance-weighted random with a never-twice guard.
Files: GLOSSARY.md, docs/adr/0001-js-owned-pose-raf-driver.md, docs/veyr/{brief,findings,decision,plan,progress,report-plan}.md, docs/veyr/research/{sweep-personality,sweep-audio,sweep-motion,sweep-platform,personality,audio,motion,platform}.md, proto/ (throwaway, not to ship)
Models used:
- Main session (step 1, all of step 2 and the file writing): Opus 5.5. Fable 5.2 was recommended.
- 2a: Haiku 5.5 low.
- 2b, 3b: Sonnet 5.5 medium.
- 2c: Opus 5.5 high.
- 3: Opus 5.5 high. Substitution chosen by the user after `fable-max` hit the Fable limit.
- 4: Opus 5.5 high. Substitution chosen by the user, because Fable is limited until 2026-12-08 14:00.
Not done / unverified:
- Nothing is committed; the repo is still on `master` with no commits (step 1 of the plan).
- The pivots (R2) were not tested in Firefox or Safari, and the Lid hinge in the P1 screenshot looked wrong.
- P1 ran in Chrome only, on this machine.
- Nothing was tried on a device: iOS, Android or a screen reader.
- None of the plan's check commands were run, because the code does not exist yet.
- The 11 workflow snags are in docs/veyr/progress.md.
Next: run /veyr:exec in a fresh session
