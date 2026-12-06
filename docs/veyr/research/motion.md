# Research: motion and rendering for the Box

Method: every page below was opened (via fetch) in this session. Sweep entries that were not opened or that failed are listed at the end. "Inference:" marks my own reasoning, not a source claim. Terms follow `GLOSSARY.md` (Box, Switch, Lid, Arm, Flip, Behavior, Interruption).

## 1. Inline SVG vs HTML/CSS vs Canvas 2D

Facts
- SVG shapes are described as paths, not pixels, so they "can be rendered cleanly at any size". Each shape is a DOM element that can be inspected, scripted and styled with CSS. MDN also warns that "very complex scenes with many elements can slow rendering, because each element is a DOM node". https://developer.mozilla.org/en-US/docs/Web/SVG
- SVG elements get pointer events by shape: with the default `pointer-events` (`visiblePainted`) a circle catches clicks only within its painted area; `pointer-events="none"` lets clicks pass to the element beneath. https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/pointer-events
- Canvas has no per-shape events. Hit testing is manual: `ctx.isPointInPath(path, x, y)`, and x/y are "unaffected by the current transformation of the context". https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/isPointInPath
- Canvas is blurry on high-density screens unless you size the pixel buffer by `devicePixelRatio` (`canvas.width = rect.width * dpr; ctx.scale(dpr, dpr)`). Fractional draw coordinates cost extra anti-aliasing work. CSS transforms scale a canvas on the GPU, but MDN's best advice is to avoid scaling at all. https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas
- MDN's CSS/JS animation guide: if an element is on its own layer, transform animation can run on the GPU, giving "better performance/efficiency, especially on mobile". https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/CSS_JavaScript_animation_performance
- Chrome 89 and later accelerate SVG animations by default (`transform`, `opacity`, `filter`). https://developer.chrome.com/blog/hardware-accelerated-animations

Inference
- For a character of a few dozen elements (body, Lid, Switch, Arm segments), inline SVG gives resolution independence, per-element hit testing for the Switch, and animatable DOM nodes with no extra code. Canvas would need a hand-written redraw loop, DPR scaling and manual hit testing, and would give up the CSS/WAAPI drivers in section 2. SVG wins unless the element count grows large.
- A 44x44 px Switch target (brief, done criterion 7) is easier as a transparent, larger `<rect>` or an HTML `<button role="switch">` laid over the SVG than by relying on the painted switch shape. Not sourced; check by hand.
- Not found: a primary-source benchmark comparing SVG, HTML and Canvas on phones. The sweep's MDPI study returned HTTP 403 and was not read; its claim ("CSS animations perform best") is unverified.

## 2. Animation driver, compared on Interruption

### CSS transitions and keyframes
- Start of a new transition while one runs: if the current value already equals the new target, the running transition is cancelled; otherwise (apart from the reversal case) "implementations must cancel the running transition and start a new transition", whose start value is the running transition's current value. https://www.w3.org/TR/css-transitions-1/ (section 3, Starting of transitions)
- If the new target equals the running transition's reversing-adjusted start value, the transition reverses with a shortened duration (reversing shortening factor). https://www.w3.org/TR/css-transitions-1/ (section 3.1) and https://www.w3.org/TR/css-transitions-2/
- `getComputedStyle` resolves an animating property to "the computed value at the current point in the animation", and the object is live. https://developer.mozilla.org/en-US/docs/Web/API/Window/getComputedStyle
- Interrupted transitions fire `transitioncancel`. https://www.w3.org/TR/css-transitions-2/ (section 5.1)
- Inference: for a Switch-flip or an Arm joint, the stop-and-handoff recipe is: read `getComputedStyle(el).transform`, write it as the new inline value, then set the new target. Per the spec rules above the browser starts the new transition from the current pose. Sequencing (Lid opens, then Arm, then ...) has no built-in promise; you chain with `transitionend` events or timers. Keyframe animations have no equivalent "start from current value" rule in the sources read; they must be cancelled and re-created.

### Web Animations API
- `el.animate()` returns an `Animation`; with one keyframe the missing start state is taken from the element's current computed style. https://developer.mozilla.org/en-US/docs/Web/API/Element/animate
- `cancel()` clears the animation's effects and aborts playback; the current `finished` promise rejects with `AbortError` (`cancel()` itself does not throw). https://developer.mozilla.org/en-US/docs/Web/API/Animation/cancel ; spec steps at https://drafts.csswg.org/web-animations-1/ (section 4.5.14, cancel an animation).
- `finished` is a promise that resolves when playback ends; a new promise is created when the animation leaves the finished state. https://developer.mozilla.org/en-US/docs/Web/API/Animation/finished
- `commitStyles()` "writes the computed values of the animation's current styles" into the element's inline `style`; MDN only shows it used after `finished`, and with `fill: forwards` you then call `cancel()` because "animations take precedence over all static styles". https://developer.mozilla.org/en-US/docs/Web/API/Animation/commitStyles
- Spec: it throws `InvalidStateError` if the target is not rendered, and writes the "effect value" computed from the effect stack with the endpoint-inclusive flag set. https://drafts.csswg.org/web-animations-1/ (read in the 200000-300000 character range of the page)
- Controls: `pause()`, `play()`, `reverse()`, `currentTime`, `finish()`, `cancel()`; `updatePlaybackRate()` rather than assigning `playbackRate` for a "smooth update"; `Element.getAnimations()` lists running ones; the page advises `commitStyles()` instead of `fill: "forwards"` to persist final values. https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API
- Composite modes on `KeyframeEffect`: `replace` (effect overrides underlying value; default per the spec, not stated on the MDN page), `add`, `accumulate`. https://developer.mozilla.org/en-US/docs/Web/API/KeyframeEffect/composite
- Inference: mid-motion stop is `anim.pause()` (pose frozen, resumable or reversible) or `commitStyles()` then `cancel()` (pose becomes a static inline value). Sequencing is natural: `await anim.finished` inside try/catch, because every Interruption that cancels will reject the promise. A new `animate()` after commit starts from the committed pose (MDN: implicit start comes from current computed style).

### requestAnimationFrame loop
- The callback runs before the next repaint, receives a `DOMHighResTimeStamp`, and you must use it for progress, not frame counts, or speed changes on high-refresh screens. `cancelAnimationFrame(id)` cancels a pending call. Most browsers pause rAF in background tabs. https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- MDN: CSS and rAF-driven animation perform about the same when both run on the main thread; the compositor advantage applies only to CSS/transform animation on its own layer. https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/CSS_JavaScript_animation_performance
- Inference: with rAF the pose (joint angles, Lid angle) is your own variable, so interruption is trivial: stop scheduling, change the target, keep the current values. There is no handoff problem and no promise rejection, and you can blend or spring from current velocity. The cost is that every frame runs on the main thread, which matters under the 4x slowdown target.

### Comparison on Interruption

| Driver | Stop mid-motion | Hand-off from current pose | Read current pose | Sequencing | Compositor |
|---|---|---|---|---|---|
| CSS transition | Set property to its current computed value (cancels, per CSS Transitions 1 s3) | Automatic: new transition starts at current value | `getComputedStyle` (live) | Events or timers | Yes for transform/opacity |
| WAAPI | `pause()`, or `commitStyles()` + `cancel()` | New `animate()` starts from computed style; `commitStyles` first (mid-flight behaviour not shown by MDN) | `getComputedStyle`, `currentTime` | `await finished` plus AbortError handling | Yes for transform/opacity |
| rAF | Stop scheduling, `cancelAnimationFrame` | Free: your state is the pose | Your variables | Your own state machine | No (main thread) |

Inference: WAAPI is the best fit for sequenced, interruptible motion without a framework (promises for sequencing, `pause`/`reverse`/`commitStyles` for stops, compositor-eligible); rAF is the fallback for physics-like or per-frame-blended Behaviors; plain CSS transitions suit single-property moves such as the Switch itself.

## 3. Compositor properties and SVG gotchas

- Only `transform` and `opacity` can change without layout or paint; the element should be on its own layer. `will-change: transform` promotes it; `translateZ(0)` is the old fallback. https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count
- Do not promote everything: layers cost memory and GPU upload bandwidth; on low-memory devices extra layers can outweigh the benefit. Same page. `will-change` should be added shortly before the change and removed after, unless the element is always about to change. https://web.dev/articles/animations-guide
- Animating `top`/`left` instead of `transform` caused rendering work and dropped 50% of frames in web.dev's example. https://web.dev/articles/animations-guide
- Chrome 89 and later enable hardware acceleration for SVG animations by default (also `opacity`, `filter`; `background-color` and `clip-path` "in future versions"). https://developer.chrome.com/blog/hardware-accelerated-animations
- Default `transform-origin` for SVG elements without a CSS layout box is `0 0` (not 50% 50%); root `<svg>` and `<svg>` inside `<foreignObject>` are the exception. https://developer.mozilla.org/en-US/docs/Web/CSS/transform-origin ; https://www.w3.org/TR/css-transforms-1/
- Default `transform-box` is `view-box`, so origins resolve against the viewBox; `transform-box: fill-box` makes `50% 50%` the element's own centre. MDN's example without `fill-box` orbits the canvas centre instead of spinning in place. https://developer.mozilla.org/en-US/docs/Web/CSS/transform-box
- A WebKit report (animation pivoting around the SVG centre) was closed INVALID because it matches the spec; the fix given was `transform-box: fill-box`. The reporter saw Chrome Canary and Firefox behave the same. https://bugs.webkit.org/show_bug.cgi?id=180392
- A CSS `transform` overrides the SVG `transform` attribute (presentation attributes have the lowest precedence). The attribute uses older syntax without `translateX()` etc. https://www.w3.org/TR/css-transforms-1/
- Search snippets (not opened) list further WebKit bugs: origin ignored with the `transform` attribute in Safari 15.1 (https://bugs.webkit.org/show_bug.cgi?id=201854), `fill-box` origin broken on page zoom (https://bugs.webkit.org/show_bug.cgi?id=194903), origin not accounting for reference box (https://bugs.webkit.org/show_bug.cgi?id=234078). Status unverified.
- Inference (nested group rotation for joints): put each joint in its own `<g>` nested in its parent segment's `<g>`, with the pivot expressed explicitly (`transform-box: fill-box` plus percent origin, or `transform-origin: Xpx Ypx` in viewBox units on a view-box default) so each rotation is local and the child inherits the parent's pose. Not sourced as a recipe; prototype in Safari.

## 4. prefers-reduced-motion

- CSS: `@media (prefers-reduced-motion: reduce) { ... }` and `no-preference`. JavaScript: `window.matchMedia('(prefers-reduced-motion: reduce)')` with `addEventListener('change', ...)`; CSS updates automatically but WAAPI/rAF animations must be stopped or restarted by the listener. https://web.dev/articles/prefers-reduced-motion
- web.dev lists parallax, zooming, decorative effects and surprising reveals as things to reduce, and notes its demo reduces rather than removes motion; forcing durations short is preferred over `animation: none` because some code depends on `animationend`. Same page.
- Chrome DevTools: Rendering tab, "Emulate CSS media feature prefers-reduced-motion", select `reduce`. https://developer.chrome.com/docs/devtools/rendering/emulate-css
- WCAG 2.3.3 Animation from Interactions (Level AAA): "Motion animation triggered by interaction can be disabled"; motion animation is steps between states that create the illusion of movement (elements moving into place or changing size while appearing count; instant appearance, colour and opacity changes do not). Essential animation is exempt. Sufficient techniques: C39 (CSS `prefers-reduced-motion`), SCR40 (the same query in JavaScript). https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html
- Apple HIG, Motion: "Make motion optional"; do not use motion as the only way to convey important information; let people cancel motion; avoid motion at the edges of vision and sustained oscillation near 0.2 Hz (visionOS section). The fetched page does not mention the Reduce Motion setting by name. https://developer.apple.com/design/human-interface-guidelines/motion.md
- Inference for the Box: with `reduce`, remove shake, bounce, overshoot and long Arm travel; keep the Switch return and the joke via short fades or instant pose changes, which WCAG treats as non-motion. Apple's 0.2 Hz note suggests no repeated shaking either.

## 5. Verify 60 fps and long tasks in Chrome DevTools under 4x CPU slowdown

Steps (Chrome for Developers, https://developer.chrome.com/docs/devtools/performance):
1. Open the page in an Incognito window; open DevTools (Ctrl+Shift+I).
2. Performance tab; enable Screenshots.
3. Capture settings: CPU set to 4x slowdown.
4. Click Record, trigger a Behavior (and the Interruption cases), wait, click Stop.
5. Read the trace: a red bar above the FPS chart means low frame rate; hover green squares in Frames for per-frame FPS; frame types are green (on time), yellow (partially presented), red (dropped) per https://developer.chrome.com/docs/devtools/performance/reference
6. Long tasks: in the Main track, a red triangle in the top-right corner of a Task marks a long task; time over 50 ms is shaded red (same reference page). Click a task for source links. web.dev's page calls the marker a "red flag" and defines long tasks as over 50 ms: https://web.dev/articles/long-tasks-devtools
7. Live check: Rendering tab (Ctrl+Shift+P, type "rendering") has a "Frame rendering stats" overlay giving real-time FPS (https://developer.chrome.com/docs/devtools/rendering and the reference page above). I did not find a page that gives its enabling steps; the checkbox name is from the reference page.
8. Throttling is relative to your machine; DevTools "can't truly simulate mobile CPU architecture"; use Capture settings > CPU > Calibrate for presets (reference page).
9. Also run the DevTools check with `prefers-reduced-motion: reduce` emulated (section 4).

## Contradictions

- Long-task marker: Chrome reference says "red triangle" on the Task; web.dev long-tasks article says "red flag" and "main thread view". Likely a UI rename; check in your Chrome version.
- Chrome blog on SVG acceleration is internally inconsistent on versions (text "Chromium 87", captions "88") but consistent that SVG animations arrive in 89. A 2016 Chromium code review (from a search snippet, not opened) says SVG transform animations were not composited then; older and likely superseded. https://developer.chrome.com/blog/hardware-accelerated-animations
- `transform-box` mapping for SVG: W3C css-transforms-1 text read here maps `border-box` to `stroke-box`; a WebKit comment (bug 180392) says border-box used value is view-box for SVG without a layout box. Spec versions differ; bug is closed INVALID under whichever applies.
- MDN `transform-origin` page says Baseline "widely available" since 2015; `transform-box` since 2020 per MDN. The compat tables did not load, so per-browser Safari quirks are not confirmed from MDN.

## Open gaps

- Does `commitStyles()` called mid-flight capture the in-progress pose in Chrome, Firefox and Safari? MDN only shows it after `finished`; the spec text says it uses the effect value with endpoint-inclusive timing. Needs a prototype test.
- Does a new `animate()` on an element with a running replace-composite animation start from the animated pose or the underlying style? Not documented in sources read.
- Whether SVG `<g>` transform animations stay on the compositor in current Safari and Firefox; only Chromium 89+ is sourced. Firefox bug 779599 (snippet only) mentions viewBox gaps.
- No primary benchmark of SVG vs HTML vs Canvas on mid-range phones; MDPI study was unreadable (403).
- Frame rendering stats overlay: enabling steps not read from a source.
- WCAG 2.3.3 is AAA; the brief's reduced-motion criterion goes by `prefers-reduced-motion`, which is technique C39, so no conflict, but the exact threshold for "long travel" is a design call.
- Sweep entries not opened or not relied on: MDN animation-performance guide, web.dev animations-and-performance and animations-overview, SitePoint canvas-vs-SVG (403), LogRocket, MDN Learn sequencing, web.dev Chromium 84 WAAPI post, `updatePlaybackRate` page (covered via the WAAPI guide), Josh Comeau, WCAG 2.2.2, Apple accessibility pages, App Store Connect criteria, Use Your Loaf, Long Tasks API (W3C), `PerformanceLongTaskTiming`, Edge DevTools page. No claim above depends on them.
