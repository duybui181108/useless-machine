# Own the Box's pose in JavaScript and drive it with one rAF loop

Every Behavior must be interruptible at any moment and still end with the Switch off, the Arm in and the Lid closed (criteria 1 and 4). WAAPI's mid-flight hand-off, `commitStyles()` during playback or a new `animate()` over a running one, is not documented (findings gap 1). We therefore keep the pose of the Lid, Arm, Switch lever and Box as plain numbers in JavaScript, tween them in one `requestAnimationFrame` loop, and write them to SVG `transform` attributes with explicit pivots (`rotate(a cx cy)`). We accept that animation runs on the main thread (criterion 8); prototype P1 checks that cost before planning.

## Considered options
- WAAPI on CSS transforms (Option A): the best compositor story in Chrome. Rejected because Interruption would depend on undocumented mid-flight behaviour, every cancel rejects `finished` (a console error under criterion 4 unless every await catches it), and SVG `transform-box`/`transform-origin` has unverified WebKit bugs.
- HTML parts on CSS transitions with MP3 sounds (Option C): automatic retargeting and compositor-friendly. Rejected because of timer-chained sequencing under 200 fast Flips, 30 to 100 KB of audio against a 150 KB budget, and Annoyance pitch tied to playback speed.
- Canvas 2D: the same main-thread cost as this decision, plus DPR scaling and a full redraw every frame, with nothing gained.

## Consequences
- An Interruption hand-off only reads numbers. "Go home" is a tween from wherever the pose is. Tests can assert the idle pose directly, and no platform promise rejects.
- There is no compositor. Every frame costs script, style and SVG paint on the main thread. The moving parts live in their own small SVG layer, and nothing that moves has an SVG filter.
- rAF pauses in hidden tabs, and a Behavior resumes when the tab returns (`dt` clamped).
- We write the easing and sequencing ourselves: a few polynomial curves, one overshoot curve, `tween`, `hold` and a cancel token. No CSS animation is used on the Box's parts.
- `tween()` is the only code that writes to the DOM. If P1 fails, it can run segments through WAAPI while the pose stays in JS: the pose at cancel time is computed from the tween record, not from `commitStyles()`. Behavior scripts do not change.
- Reduced motion and Annoyance speed are each one parameter read when a Behavior starts.
