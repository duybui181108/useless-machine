# Deep read: platform, accessibility and deployment

Read on 2026-12-06. Every source below was opened in this pass unless marked otherwise. Claims marked "Inference:" are mine, not a source's. Terms follow `GLOSSARY.md` (Box, Switch, Lid, Arm, Visitor, Flip).

Sweep entries that were NOT confirmed and are not relied on: a11ysupport.io pages (the fetch returned only a heading, no test data), caniuse search page, TPGi, DEV (dwightjack), APG checkbox-example page, Sara Soueidan Part 2 is used only as a secondary practitioner view (flagged below).

---

## 1. Switch control: `<button role="switch">` vs `<input type="checkbox" switch>` vs plain checkbox

### Facts: the keyboard pattern

- APG Switch Pattern: Space "changes the state of the switch"; Enter is "Optional" and does the same. The element has role `switch`; `aria-checked="true"` when on, `"false"` when off. https://www.w3.org/WAI/ARIA/apg/patterns/switch/
- MDN: `aria-checked` is required on `role="switch"`; `mixed` is unsupported and treated as `false`; "The developer is required to change the value of the `aria-checked` attribute dynamically when the switch is toggled." Non-focusable hosts need `tabindex`; Space is the expected key. https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role
- A native `<button>` already fires `click` on Space and Enter, so it meets the APG keys with no extra code. (Inference: standard button behaviour, not tested here.)

### Facts: the three options

- `<input type="checkbox" switch>`: the `switch` attribute is boolean, "alters the appearance" and lets user agents "expose `switch` ARIA semantics ... without requiring documents to explicitly specify `role="switch"`". `:indeterminate` never matches. MDN labels it "experimental ... limited browser support"; unsupported browsers ignore it and render a plain checkbox. https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox
- Support: Safari and Safari on iOS from 17.4 only; Chrome, Edge, Firefox, Opera and Android browsers not supported (caniuse, fetched 2026-12-06). https://caniuse.com/wf-switch-control . WebKit announced it on 2024-02-28 as part of Safari 17.4. https://webkit.org/blog/15054/an-html-switch-control/
- Chrome's own guidance recommends `<input type="checkbox" switch>` with a `<label>`, and a polyfill loaded only when `'switch' in HTMLInputElement.prototype` is false. https://developer.chrome.com/docs/modern-web-guidance/guides/forms/switch
- Scott O'Hara (page last updated 2021-05-11): switch role is for settings-style UI where toggling takes effect at once; progressive enhancement by adding `role="switch"` to a checkbox so it degrades to a checkbox. https://scottaohara.github.io/a11y_styled_form_controls/src/checkbox--switch/

### Facts: screen reader behaviour (newest primary data first)

- WebKit bug 268120 "input type=checkbox switch announced as checkbox by VoiceOver" (2024-01-25, iPadOS 17.4 beta): status RESOLVED / MOVED. Apple's Chris Fleizach: "This will be resolved on the OS", tracked in an internal Radar. Bug 259380 (add support for the attribute) is RESOLVED FIXED. No fix version or date on the page. https://bugs.webkit.org/show_bug.cgi?id=268120
- WebKit bug 196354 "role=switch is communicated as a checkbox" (filed 2019-03-28): reproduced on iOS 16.5.1 (2023-07-18) and iOS 17.3 (2024-01-26); on 2024-01-28 marked a duplicate of 268120. https://bugs.webkit.org/show_bug.cgi?id=196354
- Adrian Roselli, Switch Role Support (tests 2021 to 2023, updates October 2022 and December 2023):
  - VoiceOver iOS (iPadOS 14.8 to 15.7, Safari 14 to 15.6): role=switch announced as "checkbox", "checked/unchecked"; October 2022 update says still broken.
  - VoiceOver macOS (macOS 11.4 to 12.6, Safari 14.1.1 to 16): best case, "Taco, on, switch". A button with `aria-checked` plus switch role is correct for true/false; only the unsupported `mixed` value is wrong.
  - December 2023: Safari Technology Preview 185 announces the native switch attribute as "on, switch" / "off, switch". The article does not say which platform.
  - NVDA (Firefox 93 to 105, NVDA 2021.2 to 2022.3): Firefox did not expose the switch role, so NVDA said "check box checked / not checked".
  - TalkBack 9.1 + Chrome 94: "checked, Taco, switch". TalkBack 13 + Chrome 106 (October 2022 update): "on, Taco, switch". TalkBack + Firefox: "checked ... switch".
  - https://adrianroselli.com/2021/10/switch-role-support.html
- Scott O'Hara (2021), older data: NVDA 2020.4 with Chrome 90 and Firefox 88 announces "checkbox"; JAWS 2020 announces "switch" with on/off; VoiceOver macOS with Chrome/Safari announces "switch" on/off; Safari 14.4.2 VoiceOver iOS "checkbox" checked/unchecked; TalkBack Android 11 "switch" checked/not checked. https://scottaohara.github.io/a11y_styled_form_controls/src/checkbox--switch/
- TetraLogical (iOS 18.6.2 + Safari, page updated 2026-02-05; test date not stated): covers plain `input [checkbox]` only ("tickbox" plus ticked/unticked); no switch row. https://tetralogical.github.io/screen-reader-HTML-support/VO-ios.html

### Per-screen-reader support table

"Newest primary datum" is the latest result I could open; the date is the test or page date, not today. Page-initiated flip-back was not tested in any source (see the answer below the table).

| Screen reader + browser | `<button role="switch" aria-checked>` | `<input type="checkbox" switch>` | Plain `<input type="checkbox">` | Newest primary datum |
|---|---|---|---|---|
| VoiceOver iOS, Safari | Announced as "checkbox", checked/unchecked (still broken at iOS 17.3; no source shows a fix) | Bug 268120 said OS-level fix in the 17.4 beta cycle; no source confirms final announcement on release iOS. Safari 17.4+ only. | "tickbox", ticked/unticked (iOS 18.6.2; page dated 2026-02-05) | WebKit 268120, 2024-01; Roselli, Oct 2022 |
| VoiceOver macOS, Safari | "switch" on/off (macOS 11 to 12) | "switch" on/off (Safari TP 185, 2023-12) | Not covered in sources read | Roselli, Dec 2023 |
| VoiceOver macOS, Chrome | "switch" on/off (O'Hara 2021, Chrome 90) | Not supported (attribute ignored, checkbox) | Not covered | O'Hara, 2021-05 |
| TalkBack, Chrome | "on/off, switch" (TalkBack 13 + Chrome 106) | Not supported (attribute ignored, checkbox) | Not covered in sources read | Roselli, Oct 2022 |
| NVDA, Firefox | "check box" checked/not checked (NVDA 2022.3, Firefox 105): switch role not exposed | Not supported (checkbox) | "check box" | Roselli, 2022 |
| NVDA, Chrome/Edge | "checkbox" (NVDA 2020.4, Chrome 90; O'Hara 2021) | Not supported | "checkbox" | O'Hara, 2021-05 |
| JAWS (for reference) | "switch" on/off (JAWS 2020) | Not covered | Not covered | O'Hara, 2021-05 |

Gaps in the table: no source I could open tests any combination after 2023 for TalkBack, NVDA or VoiceOver macOS with role=switch; no source tests release iOS 17.4+ or 18 with `role="switch"` or `switch`. NVDA is unlikely to have gained "switch" wording in Firefox from these data alone; do not assume either way.

### Which is announced correctly when the page flips the state back?

No source tests a page-initiated state change on a switch. What the sources do show:

- All three options carry state on the element itself (`aria-checked` or native `checked`), so a screen reader that follows focus reads the new state from the accessibility tree. (Inference: a flip-back that happens while focus remains on the Switch updates `aria-checked`; most screen readers announce a state change on the focused control, but this was not verified for any row above.)
- Fixing wording ("switch", "on/off") is a role issue, not a state-update issue. Per the table, only `role="switch"` on a button is read as "switch" with on/off in VoiceOver macOS, and in TalkBack with Chrome; VoiceOver iOS and NVDA say "checkbox" for it.
- MDN: the author must update `aria-checked` dynamically. A button with `aria-checked` has no native state to fall out of sync, but you must set the attribute on the page's own flip-back. https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role
- Inference: for this Box, `<button role="switch" aria-checked>` is the safest choice: it works in every browser the brief names (the native attribute does not in Chrome, Firefox or Android), and gives "switch" wording in the screen readers where any source shows it. The wording on VoiceOver iOS and NVDA is "checkbox" either way. Pair it with the live region in question 2, because the page's own flip-back is not guaranteed to be read from the control alone.
- The native attribute would need the polyfill or an explicit `role="switch"` (MDN suggests the latter but warns to test, since explicit ARIA can conflict with native semantics). Inference: not worth it for a toy built on a custom-drawn Switch.

---

## 2. Live-region announcements for page-initiated changes

### Facts

- Create the region in the initial markup and start it empty; if added with JS, defer the first update to a later task (e.g. `setTimeout`). Assistive technology generally announces only dynamic changes. https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions
- `polite` waits until the user is idle; `assertive` "will interrupt any announcement a screen reader is currently making" and "should only be used sparingly". Same MDN page.
- `role="status"` has implicit `aria-live="polite"` and `aria-atomic="true"`. https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role . The Live regions page still advises adding a redundant `aria-live="polite"` "to maximize compatibility".
- Do not give focus to the status element. Same status_role page.
- Do not combine `aria-live` with `role="alert"`: "double speaking issues in VoiceOver on iOS." Live regions page.
- MDN's own planet-dropdown example: with `polite`, rapid changes announce only the final state, not each one. Live regions page.
- Secondary practitioner source (not a spec; no versions given): Sara Soueidan, 2024-01-15. Insert each message once, fully built; empty the region between updates (350 to 500 ms suggested) to avoid duplicate announcements; use at most two live regions; assistive technology may drop queued messages when an assertive change arrives. https://sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2/

### Design guidance for many changes in a few seconds

Inference: each Flip produces two changes (Switch on, Switch off) and Behaviors may add more, so the polite queue can overflow. Based on the sources above:

1. One `<div role="status" aria-live="polite">` in the initial HTML, empty, one region only. Not inside the Switch.
2. Write short complete strings ("Switch on", "Box switched it off"), one write per event; never append partial text.
3. Debounce or coalesce: if a Flip arrives while the previous announcement is under about 0.5 s old, replace the text instead of queuing. Final state wins, which is acceptable because MDN shows that is what polite does anyway under rapid change.
4. Repeated identical text: a region whose text does not change may announce nothing. (Inference; the MDN page does not address identical strings.) Clear it (empty string), wait a task or about 100 ms, then write; or alternate between two region elements.
5. Do not use `assertive` for the Box's flip-back; it would cut off the Visitor's own "on" announcement.
6. Do not announce Arm and Lid animation steps; announce only "on" (Visitor) and "off" (Box). That matches done-criterion 7.

Not tested on real devices here, so the exact timing numbers (100 ms, 500 ms) are starting points to verify.

---

## 3. Target size

### Facts

- WCAG 2.2 SC 2.5.8 Target Size (Minimum), Level AA: pointer targets at least 24 by 24 CSS px, unless: spacing (a 24 px circle centred on each undersized target does not meet another target or circle), equivalent control, inline, user-agent control, or essential. The working group chose 24 px after reviewing high-traffic sites. https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- WCAG 2.2 SC 2.5.5 Target Size (Enhanced), Level AAA: at least 44 by 44 CSS px, exceptions equivalent, inline, user agent control, essential. https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html
- Apple HIG, Accessibility page, "Offer sufficiently sized controls": iOS and iPadOS default control size 44x44 pt, minimum 28x28 pt; macOS 28x28 default and 20x20 minimum; visionOS 60x60 default; watchOS 44x44 default. Read from Apple's HIG JSON feed, https://developer.apple.com/tutorials/data/design/human-interface-guidelines/accessibility.json (the HTML page renders client-side). Human page: https://developer.apple.com/design/human-interface-guidelines/accessibility
- Material Design 3 Accessibility designing page lists "48dp touch target". The text I could read is only that heading; it gives no explanation or spacing figure. https://m3.material.io/foundations/designing/structure . I could not confirm 48dp in Android's developer docs: the principles page I fetched has no touch-target section.
- Units: pt and dp are not CSS px. (Inference: on a phone, 1 dp is about 1 CSS px at standard scaling, so 48dp is about 48 CSS px; no source read states this equivalence.)

### Consequence for the Box

- Brief criterion 7 asks for at least 44x44 px. That meets AA (24) and AAA (44) and Apple's default; Material's 48dp is larger. Inference: sizing the Switch hit area at 48x48 CSS px or more satisfies all four, and the hit area can exceed the drawn Switch via padding or a pseudo-element.

---

## 4. GitHub Pages from the root of `main`

### Facts: settings steps

1. Branch must exist. 2. Repository, then Settings (under the "More" menu if hidden). 3. Sidebar, "Code, planning, and automation", then Pages. 4. Under "Build and deployment", Source = "Deploy from a branch". 5. Branch dropdown: `main`. 6. Folder dropdown: `/(root)`. 7. Save. Pushes to the branch then publish. If it does not publish, check that someone with admin permission and a verified email has pushed to the source; commits pushed by a Actions workflow using `GITHUB_TOKEN` do not trigger a Pages build. https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

The default project URL pattern is `https://<user>.github.io/<repo>/` (standard Pages behaviour; not re-read on a page in this pass). Inference: use relative asset URLs, not `/css/...`, because the site lives under `/<repo>/`.

### Facts: `.nojekyll`

- GitHub's own 2009 blog (updated 2021-06-24): "creating a file named `.nojekyll` in the root of your pages repo and pushing it to GitHub" bypasses Jekyll. https://blog.github.com/news-insights/the-library/bypassing-jekyll-on-github-pages/
- GitHub Docs, publishing-source page, mentions `.nojekyll` only for external CI workflows. About Pages and Jekyll: by default Jekyll does not build files or folders that start with `_`, `.` or `#`, or are in `/node_modules` or `/vendor`. https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll
- Inference: the branch-source build runs Jekyll, so a file or folder starting with `_` or `.` would be dropped; with plain `index.html`, `css/`, `js/` and no underscores, `.nojekyll` is not required but is harmless and skips the build. Not verified by a deploy here.

### Facts: HTTPS

- "GitHub Pages sites created after June 15, 2016, and using `github.io` domains are served over HTTPS automatically." "Enforce HTTPS" redirects HTTP to HTTPS and requires repository admin permission. https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
- Observed: `curl -I` to https://octocat.github.io/ returned `HTTP/1.1 200 OK` over TLS (2026-12-06).

### Facts: caching headers (observed, not documented)

`curl -sI https://octocat.github.io/` on 2026-12-06 returned, among others:

```
Server: GitHub.com
Content-Type: text/html; charset=utf-8
Last-Modified: Sun, 27 Apr 2014 10:07:39 GMT
ETag: "535cd6eb-f8c"
expires: Sun, 06 Dec 2026 02:12:16 GMT
Cache-Control: max-age=600
Access-Control-Allow-Origin: *
Via: 1.1 varnish   (Fastly edge; X-Cache HIT/MISS)
Vary: Accept-Encoding
Content-Encoding: gzip   (only when the request sent Accept-Encoding: gzip, br)
```

The same `Cache-Control: max-age=600`, ETag and `Last-Modified` appeared on https://pages.github.com/. A 404 on `github.github.io` carried `ETag` and `Content-Security-Policy` but no `Cache-Control`.

- Fact: Pages sets `Cache-Control: max-age=600` (10 minutes) with validators (`ETag`, `Last-Modified`) and gzip on request. No GitHub Docs page I opened states this number; it is an observation of a live response on one date.
- Inference: a changed file can be stale for up to 10 minutes in a visitor's cache, so cache-busting query strings (`app.js?v=2`) help while testing, and the author cannot set longer or shorter caching, because Pages does not offer custom response headers (no docs page found that offers any; absence of a source is not proof).
- Inference for the 150 KB budget: gzip applies on the wire, so measure with the DevTools Network "transferred" column, not file sizes.

### Facts: limits

Published site may be no larger than 1 GB; deployments time out after 10 minutes; soft bandwidth limit 100 GB per month; soft limit of 10 builds per hour (not for custom Actions workflows). Not for running an online business or sensitive transactions. https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits . A 150 KB page is far under all of these.

---

## 5. Fitting a portrait phone without scrolling

### Facts: viewport units

- `svh` = viewport with dynamic browser UI expanded (smallest); `lvh` = with it retracted (largest); `dvh` follows the current state. `vh` does not change, so "100vh on mobile is too tall on load". "The values for the dynamic viewport do not update at 60fps"; updates are throttled, some browsers skip them. https://web.dev/blog/viewport-units
- WebKit confirms the three units shipped in Safari 15.4 (definitions of 100svh, 100lvh, 100dvh). https://webkit.org/blog/12445/new-webkit-features-in-safari-15-4/ That article does not mention the address bar or `100vh`.
- Support from MDN browser-compat-data (read from the repo JSON, 2026-12-06), `svh`/`lvh`/`dvh`: Chrome 108, Firefox 101, Safari 15.4, mobile builds mirror desktop. https://github.com/mdn/browser-compat-data/blob/main/css/types/length.json . Plain `vh`: Chrome 20, Firefox 19, Safari 6.

### Facts: safe area

- `<meta name="viewport" content="width=device-width, viewport-fit=cover">`: `cover` fills the display; MDN says it is "highly recommended" to use the safe-area inset variables so important content does not end up outside the display. `auto` is the default. https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport
- `env(safe-area-inset-top|right|bottom|left)`; the second argument is a fallback used if the variable does not exist, e.g. `env(safe-area-inset-bottom, 0px)`. The insets are 0 when the viewport is a plain rectangle. https://developer.mozilla.org/en-US/docs/Web/CSS/env . WebKit introduced them with iOS 11 (`constant()` then renamed to `env()` in iOS 11.2 beta). https://webkit.org/blog/7929/designing-websites-for-iphone-x/
- WebKit's article shows insets in landscape grow on the sensor-housing side, so left/right insets matter when the phone rotates. Same page.

### Inference: recommended layout

- Stage height `min-height: 100vh; min-height: 100svh;` (svh fallback to vh for old browsers), because `svh` fits with the toolbar expanded and does not resize when the Safari bar retracts, so the Box does not jump while the Visitor taps. `dvh` would track the bar but the web.dev note says it updates unsmoothly; use only if you want the Box to fill the extra space.
- Add `viewport-fit=cover` only if the page background should reach under the notch; then pad with `env(safe-area-inset-*, 0px)` on the mute control and the Box. Without `cover`, the browser already insets content, so the env padding is not needed. Not tested on a device here.
- Prevent scrolling by sizing everything from the stage (container units or `clamp()`), not by `overflow: hidden` alone, which would hide the Box on very short landscape viewports. Landscape phone is not in the brief's "portrait phone and desktop" requirement.

### Gap: iOS Safari address-bar behaviour

web.dev describes the dynamic-toolbar problem generally and does not name iOS Safari; WebKit's 15.4 post does not describe the address bar. No primary source I opened states iOS Safari's exact behaviour (collapsing on scroll, whether a non-scrolling page collapses the bar, the compact tab-bar layout in iOS 15+). Treat it as unverified until tested on a device.

---

## Contradictions and open gaps

1. VoiceOver iOS and the native `switch` attribute: WebKit bug 268120 (Jan 2024) says an OS-level fix would arrive in the 17.4 cycle, and Roselli's Dec 2023 note shows correct "on, switch" in Safari Technology Preview 185, but the sources do not name the platform of that test and no release-iOS result exists. The older bug 196354 stayed open for `role="switch"` on iOS through 17.3 and was folded into 268120. Whether `role="switch"` on a button is now fixed in iOS is not established.
2. NVDA: Roselli (Firefox, NVDA 2022.3) and O'Hara (Chrome 90, NVDA 2020.4) both say "checkbox". Older O'Hara rows (2018) say "toggle button". No post-2023 NVDA data was found.
3. `role="status"` plus `aria-live="polite"`: MDN's status_role page says the implicit values suffice; MDN's Live regions page advises the redundant attribute. Following the redundant form costs nothing.
4. `status_role` MDN text says "inside the log" for `aria-live`; this appears to be a copy-paste slip on MDN, not a contradiction in behaviour.
5. Unverified: Material 48dp (only a heading seen); Android Accessibility Help page from the sweep was not opened.
6. Unverified: how identical repeated live-region strings behave in each screen reader (no primary source); the 350 to 500 ms clear delay comes from one practitioner article.
7. Unverified: iOS Safari address-bar behaviour for a non-scrolling page (see section 5).
8. Unverified: `Cache-Control: max-age=600` is a single-day observation of two Pages hosts; GitHub Docs do not state it.
9. `.nojekyll` is not documented as needed for branch publishing by current GitHub Docs; the only primary mention is the 2009 blog and a passing CI note.
10. a11ysupport.io was not readable by the fetch tool (it returned only a heading), so no live data from it is used; open it in a browser to cross-check the table above.
