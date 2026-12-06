# veyr progress

Task: web "Useless Box" (see docs/veyr/brief.md).

## Steps

- plan 1 done → docs/veyr/brief.md (confirmed by the user 2026-12-06)
- plan 2a done → docs/veyr/research/sweep-{personality,audio,motion,platform}.md
- plan 2b done → docs/veyr/research/{personality,audio,motion,platform}.md
- plan 2c done → docs/veyr/findings.md (written by the main session from the worker's text, with the user's OK)
- plan 3 done → docs/veyr/decision.md, docs/adr/0001-js-owned-pose-raf-driver.md (Opus 5.5 high; approved by the user: Option B, Box respects the iOS silent switch)
- plan 3b done → proto/ + P1 result in docs/veyr/decision.md (B passes R1; R2 untested)
- plan 4 done → docs/veyr/plan.md (23 steps; approved by the user). Main session added `pose` to step 10's `extend` contract, as the worker advised. Ran on Opus 5.5 high (`veyr:opus-high`) instead of Fable, chosen by the user because Fable is limited until 2026-12-08 14:00 (Asia/Ho_Chi_Minh). Substitution, list it under "Models used".
- plan finish done → docs/veyr/report-plan.md (files and coverage verified)
- exec started 2026-12-06 in the same session as plan (not a fresh one). The user chose: a made-up local git identity (`Useless Box Builder <builder@useless-box.local>`, repo-local config), and hard steps on Opus 5.5 high (`veyr:opus-high`) instead of Fable (substitution).
- exec 1 done → .gitignore, .nojekyll, first commit on `main`, proto/ on side branch `proto-p1` (8 files). Done by the main session directly (five git commands; no worker).
- exec 2 done → test/{cdp.mjs,run.mjs,assert.js,smoke.html,smoke-fail.html} (Sonnet 5.5 medium; checks rerun by the main session: PASS/FAIL/parallel as expected). Main session made the worker's `--autoplay-policy=no-user-gesture-required` opt-in (`launch({autoplay:true})`), because it would hide the first-gesture audio unlock that criterion 5 tests.
- exec group C merged by the main session; all checks rerun on `main`: markup 8, engine 12, mood 9, writer 12, sound 12, announce 5 tests PASS, index.html and sounds.html load with no console error, smoke-fail still exits 1.
- exec 3 done → index.html, css/style.css, js/main.js (stub), test/markup.html, test/run.mjs (`--no-result`) (Sonnet 5.5 medium)
- exec 4 done → js/engine.js, test/engine.html (Opus 5.5 high, substituting Fable; red run seen, 7 mutations caught)
- exec 5 done → js/mood.js, test/mood.html (Sonnet 5.5 medium; red run not seen)
- exec 6 done → js/geometry.js, js/pose-writer.js, test/writer.html (Opus 5.5 high, substituting Fable; Lid hinge fixed at the hole's back edge; 3 mutations caught)
- exec 7 done → js/sound.js, test/sound.html, test/sounds.html (Opus 5.5 high, substituting Fable; added a soft limiter after the plan's clipping test failed 14/100 renders)
- exec 8 done → js/announce.js, test/announce.html (Sonnet 5.5 medium)
- (history) plan 3 decide first attempt: STOPPED. The `veyr:fable-max` agent hit the Fable usage limit (resets 2026-12-08 14:00 Asia/Ho_Chi_Minh). No decision.md yet. The user chose to rerun step 3 on Opus 5.5 high (`veyr:opus-high`): substitution, list it under "Models used".

## Where the workflow stumbled

First run of veyr; the user asked for every snag to be logged here.

1. **Pasted command doesn't run.** `/veyr:plan <task>` pasted into chat arrived as plain text. The model cannot start it either: the Skill tool refuses it (`disable-model-invocation`). No error was shown to the user; the workflow just didn't start. Fix idea: say "type it, don't paste it" in the veyr README, or allow model invocation when the whole message is the command.
2. **Task argument lost.** Typing `/veyr:plan` with no text after it renders "The task: " empty. The model had to recover the task from the earlier pasted message. Fix idea: if the task is empty, the skill should say to look at the previous message or ask the user.
3. **Session model mismatch.** The skill recommends Fable 5.2 for step 1; this session runs Opus 5.5. Only a one-line note, no harm so far.
4. **Grilling round answer cost an extra turn.** Round 1 offered "accept all / change some"; picking "change some" needed one more message before the real answer came. Fix idea: invite the answer as "Q3: b, Q4: …" in the round itself, and treat unmentioned questions as accepted.
6. **Sweep agents never opened a page.** All four Haiku sweeps listed URLs from search-result titles and snippets only, so a sweep entry is unverified until the deep read opens it. Gaps they reported: hesitation/giving-up Behaviors, servo/thunk synthesis, per-format audio sizes, GitHub Pages caching. Fix idea: either say in the sweep brief that snippets are enough (and accept it), or ask Haiku to open the top source per question.
7. **`research` skill assumes it is the orchestrator.** It tells the reader to start a background agent, but in veyr the deep-read worker already is that agent; one worker noticed and did the reading itself. Fix idea: in the 2b brief, say "you are the research worker: do the reading yourself", or give veyr its own deep-read instructions.
8. **Synthesis worker blocked from writing its file.** The `veyr:opus-high` worker's Write to `docs/veyr/findings.md` was refused by the harness ("Subagents should return findings as text, not write report files"), although the 2a/2b workers wrote their files fine. It returned the 73 KB file as text instead and asked the main session to save it. The main session held off and asked the user, because doing for an agent what it was refused counts as permission laundering. Fix idea: have veyr agents always return their file as text and let the main session write it, or find out why the guard hit only this worker (file name? report-like content?).
9. **Fable limit hit at the step that needs it most.** Step 3 runs on Fable only, and the `veyr:fable-max` agent hit the Fable usage limit (reset in about two days). The plan phase stops here until the user chooses. Fix idea: show the Fable budget before step 3, or run step 1 on a cheaper model so Fable is kept for steps 3 and 4.
10. **Prototype skill vs. an empty repo.** `prototype` wants the throwaway code on its own branch, but the repo has no commit to branch from, so `proto/` sits uncommitted in the working tree and exec must keep it out of the shipped site. The worker's claim that the screenshot shows a correct Lid hinge did not hold up when the main session looked at it. Fix idea: the plan phase should make the first commit (and rename `master` → `main`) before any prototype, and the main session should always look at prototype evidence itself.
11. **Fable limit blocks two steps.** The same Fable limit that stopped step 3 also blocks step 4 (`fable-high`). The skill only defines the Opus fallback for step 3, so for step 4 the user has to name a model. Fix idea: give step 4 an explicit fallback too.
12. **exec started in the plan session.** The skill says to run each phase in a fresh session, but `/veyr:exec` was typed in the same, already long session. It works because everything lives in files, but the orchestrator carries the whole plan-phase context. Fix idea: exec could check for this and suggest `/clear` first.
13. **Known blockers surface only at exec time.** The plan already knew that git had no identity and that Fable was limited, but exec could not start any group until the user answered both. Fix idea: the plan's finish step should list "things the user must settle before exec" and ask them then.
14. **Plan check off by one.** Step 1 expects `proto-p1` to hold 7 files, but `proto/` holds 8 (the P1 worker added an unneeded `proto/.gitignore`). Small, but a strict check would fail.
15. **"Merge worktree branches" doesn't match the plan's git rule.** The plan says workers never run git, so a worktree agent leaves its files uncommitted and its branch has nothing to merge. The main session copies the files over, reruns the checks, commits, and removes the worktree. Fix idea: let workers commit in their own worktree (only the main session merges), or say in exec that "merge" means copy-and-commit.
16. **Worker added a test-masking flag.** The step 2 worker launched Chrome with an autoplay override that would make the audio-unlock check pass without a real gesture. Caught at merge; made opt-in. Fix idea: the review steps should look for test-harness settings that weaken what a criterion checks.
17. **Skill names that only fit an orchestrator.** exec says routine workers follow `superpowers:subagent-driven-development`, but that skill dispatches subagents itself; a worker cannot. Briefs tell workers to build and check directly (TDD where it helps). Same pattern as snag 7.
18. **Shell guard on long commands in worktrees.** The step 2 worker's long compound Bash command was refused as too complex to confirm it stayed inside the worktree; it split the work up. Minor.
19. **Plan put a dependency inside one parallel group.** Step 7's check needs `test/run.mjs --no-result`, which step 3 adds in the same group C, and step 3 had to edit `test/run.mjs`, a step 2 file outside its list. The step 7 worker could not run its own check and used a stand-in. Fix idea: the plan step should check that every check command only uses things from earlier groups, and that each step's file list includes every file it edits.
20. **Workers' notes for later steps have no home.** Steps 4, 5 and 6 each reported contracts that steps 9/10/11/14 must respect (stale `extend` side effects, `manual` engine mode, Behavior metadata shape, Lid/Arm overlap). Nothing in the plan carries them forward; the main session pasted them into the next briefs by hand. Fix idea: a `docs/veyr/handoffs.md` that later briefs name. Done from group D on: the main session writes it from worker reports.
5. **Language not asked.** Grilling asked about text in the UI but not the language of the site and docs; the user had to raise "everything in English" themselves. Fix idea: the frame step should always ask the language of the product and of the docs.
