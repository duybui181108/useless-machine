# Wide sweep: motion and rendering in the browser

Method: web searches only (no page bodies were fetched). Each URL below appeared in search results for the question shown. Titles and coverage are from the search snippets, so the deep-read should open each page to confirm.

## 1. Rendering choices: inline SVG, HTML/CSS, or Canvas 2D, and mobile performance

- [CSS and JavaScript animation performance (MDN)](https://developer.mozilla.org/en-US/docs/Web/Performance/CSS_JavaScript_animation_performance): how CSS and JS animation are compared, and why transform animation on a promoted layer is GPU work.
- [Animations and performance (web.dev)](https://web.dev/articles/animations-and-performance): how rendering cost depends on which properties change.
- [Animation performance and frame rate (MDN)](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate): frame budget and what makes frames drop.
- [An MDPI study benchmarking circle animations across eight web technologies](https://www.mdpi.com/2313-433X/12/1/45): benchmark of CSS, JS libraries, canvas and WebGL on animation cost; the snippet reports CSS animations performing best.
- [Canvas vs SVG: Choosing the Right Tool for the Job (SitePoint)](https://www.sitepoint.com/canvas-vs-svg/): trade-offs between canvas and SVG, including resolution independence.
- [When to use HTML5's canvas (LogRocket)](https://blog.logrocket.com/when-to-use-html5s-canvas-ce992b100ee8): when canvas is suited to animation versus DOM/SVG.

## 2. Animation drivers: CSS transitions/animations, Web Animations API, or requestAnimationFrame

- [Animation: finished property (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Animation/finished): the promise that resolves when playback finishes, and that a new promise is created each time the animation leaves the finished state.
- [Animation: cancel() method (MDN)](https://developer.mozilla.org/docs/Web/API/Animation/cancel): clearing effects and aborting playback; a pending `finished` promise rejects with AbortError.
- [Animation: commitStyles() method (MDN)](https://developer.mozilla.org/docs/Web/API/Animation/commitStyles): writing final styles into the inline style attribute, followed by cancel.
- [Using the Web Animations API (MDN)](https://developer.mozilla.org/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API): overview of `element.animate()` and the Animation object.
- [Challenge: Sequencing animations (MDN Learn)](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous/Sequencing_animations): chaining animations with promises; notes that `element.animate()` returns an Animation, not a promise.
- [Web Animations API improvements in Chromium 84 (web.dev)](https://web.dev/blog/web-animations): chaining with `animation.finished.then()`, and play/pause sequencing.
- [Animation: updatePlaybackRate() method (MDN)](https://developer.mozilla.org/docs/Web/API/Animation/updatePlaybackRate): changing speed of a running animation and when the change applies.
- [CSS Transitions Module Level 2 (W3C)](https://www.w3.org/TR/css-transitions-2): the "Faster reversing of interrupted transitions" section, which covers CSS transitions that are interrupted and reversed.
- [CSS vs. JavaScript (Josh W. Comeau)](https://joshwcomeau.com/animation/css-vs-javascript): comparison of CSS and JS animation approaches.

## 3. Compositor-friendly properties and SVG transform quirks

- [How to create high-performance CSS animations (web.dev)](https://web.dev/articles/animations-guide): restricting animation to transform and opacity, and what triggers layout and paint.
- [Stick to compositor-only properties and manage layer count (web.dev)](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count): element needs its own layer for compositor-only animation; `will-change` and `translateZ(0)`.
- [Animations overview (web.dev)](https://web.dev/articles/animations-overview): why some animations are slow and which properties are cheap.
- [transform-origin (SVG attribute) (MDN)](https://developer.mozilla.org/docs/Web/SVG/Reference/Attribute/transform-origin): default origin for SVG elements (0 0) and the root `<svg>` exception.
- [transform-box (MDN)](https://developer.mozilla.org/en-US/docs/web/css/transform-box): `view-box` default versus `fill-box`, and how it changes the origin reference.
- [transform-origin on SVG elements (caniuse, MDN data)](https://caniuse.com/mdn-css_properties_transform-origin_svg_elements): browser support for transform-origin on SVG elements.
- [CSS Transforms Module Level 1 (W3C)](https://w3.org/TR/css-transforms): the transform and transform-origin specification.

## 4. prefers-reduced-motion and what counts as reduced

- [prefers-reduced-motion: Sometimes less movement is more (web.dev)](https://web.dev/prefers-reduced-motion): the media query, `matchMedia` usage, `change` listener, and browser support from Chrome 74.
- [Understanding SC 2.3.3: Animation from Interactions (W3C WCAG 2.1 Understanding)](https://w3.org/WAI/WCAG21/Understanding/animation-from-interactions): AAA criterion covering non-essential motion from user interaction; technique C39 uses prefers-reduced-motion.
- [Understanding SC 2.2.2: Pause, Stop, Hide (W3C WCAG 2.2 Understanding)](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide): control of auto-starting motion that lasts more than five seconds.
- [Motion (Apple Human Interface Guidelines)](https://developer.apple.com/design/human-interface-guidelines/motion.md): guidance to minimize or remove animation when Reduce Motion is on.
- [Accessibility (Apple Human Interface Guidelines)](https://developer.apple.com/design/human-interface-guidelines/accessibility.md): requirement to test every task with Reduce Motion enabled.
- [Reduced Motion evaluation criteria (App Store Connect Help)](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria): what the store reviewers check for Reduce Motion.
- [Reducing Motion of Animations (Use Your Loaf)](https://useyourloaf.com/blog/reducing-motion-of-animations/): practical notes on replacing custom motion when the setting is on (secondary).

Note: MDN pages for `prefers-reduced-motion` and `MediaQueryList` did not appear in search results. The web.dev page above is the source found for `matchMedia` and the `change` event.

## 5. Measuring frame rate and long tasks in Chrome DevTools with CPU throttling

- [Analyze runtime performance (Chrome for Developers)](https://developer.chrome.com/docs/devtools/performance): Performance panel, CPU throttling options, and recording.
- [Analyze runtime performance, rendering tools (Chrome for Developers)](https://developer.chrome.com/docs/devtools/rendering-tools): the Rendering panel, including the FPS meter overlay.
- [Performance features reference (Chrome for Developers)](https://developer.chrome.com/docs/devtools/performance/reference): what the FPS, CPU and task markers in a recording mean.
- [Are long JavaScript tasks delaying your Time to Interactive? (web.dev)](https://web.dev/articles/long-tasks-devtools): finding long tasks (red triangles) in DevTools; the 50 ms threshold.
- [Long Tasks API (W3C)](https://www.w3.org/TR/longtasks/): definition of a task longer than 50 ms, and the `longtask` PerformanceObserver type.
- [PerformanceLongTaskTiming (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming): the long task entry, and how to observe it with `PerformanceObserver`.
- [Performance features reference (Microsoft Edge DevTools)](https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/performance): Edge equivalent of the frame stats overlay and throttling; the snippet suggests 6x or more for low-end devices (not Chrome).

Source count: 6 + 9 + 7 + 7 + 7 = 36 entries across the five questions (every question has at least 3).
