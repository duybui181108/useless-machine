# Wide sweep: platform, accessibility and deployment

Sources were found by web search (standard mode) on 2026-12-06 and are listed as found. Pages were not all opened in full; the one-line notes come from search-result summaries.

## 1. Accessible on/off switch: role="switch" on a button vs input checkbox with switch role

- [Switch Pattern (WAI-ARIA APG)](https://w3.org/WAI/ARIA/apg/patterns/switch): keyboard (Space, optional Enter) and aria-checked behaviour for the switch pattern.
- [Switch Example Using HTML Button (APG)](https://www.w3.org/WAI/ARIA/apg/example-index/switch/switch-button.html): a button-based switch with aria-checked.
- [Switch Example Using HTML Checkbox Input (APG)](https://w3.org/WAI/ARIA/apg/patterns/switch/examples/switch-checkbox): checkbox input used as a switch, with the native checked state.
- [ARIA: switch role (MDN)](https://developer.mozilla.org/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role): aria-checked is required, no mixed state, and author must sync the value on click.
- [Switch Role Support (Adrian Roselli)](https://adrianroselli.com/2021/10/switch-role-support.html): reported screen reader and browser differences for role="switch".
- [WebKit Bugzilla 196354](https://bugs.webkit.org/show_bug.cgi?id=196354): report that VoiceOver with Safari announces role="switch" as a checkbox.
- [apg checkbox two-state (a11ysupport.io)](https://a11ysupport.io/tests/apg__checkbox-two-state): tested support of the APG two-state checkbox pattern across assistive technology.
- [input type="checkbox" element (a11ysupport.io)](https://a11ysupport.io/tech/html/input(type-checkbox)_element): support data for the native checkbox element.
- [checkbox role (a11ysupport.io)](https://a11ysupport.io/tech/aria/checkbox_role): support data for role="checkbox" in screen readers.
- [Accessible Styled Form Controls: switch (Scott O'Hara)](https://scottaohara.github.io/a11y_styled_form_controls/src/checkbox--switch): examples of styled switch controls built on checkboxes.
- [Accessible Styled Form Controls: toggle button switch (Scott O'Hara)](https://scottaohara.github.io/a11y_styled_form_controls/src/toggle-button-switch): examples of a button-based toggle switch.
- [A journey through switches (DEV, dwightjack)](https://dev.to/dwightjack/a-journey-through-switches-3fdd): write-up on building and testing switch controls.
- [Notes on use of multiple ARIA role attribute values (TPGi)](https://tpgi.com/notes-on-use-of-multiple-aria-role-attribute-values): notes on combining role values, relevant if the element mixes checkbox and switch roles.

Screen reader support notes (VoiceOver iOS and macOS, TalkBack, NVDA, JAWS) come from the sources above and from search summaries. The results were mixed and dated (2020 to 2025). The WebKit report is from iOS 16.5.1. A 2025 test reported "switch off" for some libraries and "checkbox" for others in Safari 18 with VoiceOver. NVDA results differ by browser and library. TalkBack 9.1 with Chrome 94 (2022) announced role="switch" as "switch". No current single source settles these per combination; check a11ysupport.io for current data.

## 2. Live region for state changes the page makes itself

- [ARIA live regions (MDN)](https://developer.mozilla.org/docs/Web/Accessibility/ARIA/Guides/Live_regions): aria-live politeness values and the rule that the region must exist before its content changes.
- [ARIA live regions (MDN, legacy URL)](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/ARIA_live_regions): the same topic at the earlier MDN address.
- [ARIA: status role (MDN)](https://developer.mozilla.org/docs/Web/Accessibility/ARIA/Reference/Roles/status_role): role="status" implies aria-live="polite" and aria-atomic="true".
- [ARIA Screen Reader Implementors Guide (MDN)](https://developer.mozilla.org/en-US/docs/Accessibility/ARIA/ARIA_Screen_Reader_Implementors_Guide): how screen readers handle live region announcements.
- [ARIA Live Regions Best Practices (W3C PF wiki)](https://www.w3.org/wiki/PF/ARIA/BestPractices/LiveRegion): W3C Protocols and Formats wiki page with best practices for live regions.
- [Accessible notifications with ARIA Live Regions, Part 2 (Sara Soueidan)](https://sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2): article on timing and noisy announcements.
- [Make status messages detectable semantically (WWU)](https://marcom.wwu.edu/accessibility/guide/make-status-messages-detectable-semantically): guidance on status messages and when to use role="status".
- [Use live regions to provide screen reader descriptions for updating content (Universal Design Ireland)](https://universaldesign.ie/communications-digital/web-and-mobile-accessibility/web-accessibility-techniques/developers-introduction-and-index/use-aria-appropriately/use-aria-to-announce-updates-and-messaging): notes on announcing dynamic updates.

Sources disagree on assertive use and on whether to add aria-live="polite" to role="status". MDN warns that combining aria-live and role="alert" causes double speech in VoiceOver on iOS.

## 3. Touch target size and keyboard expectations

- [Target size (minimum) understanding, WCAG 2.2 (W3C)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum): SC 2.5.8, 24 by 24 CSS px minimum or spacing, with exceptions.
- [Understanding SC 2.5.8 Pointer Target Spacing (W3C draft understanding)](https://w3c.github.io/wcag/understanding/pointer-target-spacing): spacing alternative to the minimum size; an unpublished editor's draft page.
- [Understanding Target Size Under WCAG 2.2 (BOIA)](https://www.boia.org/blog/understanding-target-size-under-wcag-2.2-and-how-it-affects-people-with-disabilities): plain-language explanation of target size and users with disabilities.
- [Getting To The Bottom Of Minimum WCAG-Conformant Interactive Element Size (Smashing Magazine)](https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/): worked examples of minimum sizes.
- [Create controls that measure at least 44 points x 44 points (Apple Developer, Design Tips)](https://developer.apple.com/design/tips): Apple's control size guidance for finger taps.
- [Touch target size (Android Accessibility Help)](https://support.google.com/accessibility/android/answer/7101858): Google's guidance on 48dp touch targets.
- [Finger-Friendly Design: Ideal Mobile Touchscreen Target Sizes (Smashing Magazine)](https://www.smashingmagazine.com/2012/02/finger-friendly-design-ideal-mobile-touchscreen-target-sizes/): older article on touchscreen target sizes.
- [Target Size and 2.5.5 (Adrian Roselli)](https://adrianroselli.com/2019/06/target-size-): commentary on target size and SC 2.5.5.
- [Touch and pointer target sizing (govtnz web-a11y-guidance)](https://govtnz.github.io/web-a11y-guidance/ka/accessible-ux-best-practices/mobile-apps/mobile-app-a11y-by-feature-type/touch-and-pointer-target-sizing.html): summary of target sizing for mobile apps.
- [WAI-ARIA APG Switch Pattern](https://w3.org/WAI/ARIA/apg/patterns/switch): keyboard expectations for a switch: Space toggles, Enter is optional.

Note: Apple uses points and Android uses dp. Both are different units from CSS px. The sources give 44 pt (Apple) and 48 dp (Android), and no source checked against the live Apple or Google page in this sweep.

## 4. Publishing a static site on GitHub Pages from the root of main

- [Configuring a publishing source for your GitHub Pages site (GitHub Docs)](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site): choosing branch and folder (root or /docs) as the publishing source.
- [Creating a custom 404 page for your GitHub Pages site (GitHub Docs)](https://docs.github.com/en/enterprise-server@3.19/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site): 404.html at the publishing source root; custom 404 setup.
- [Custom 404 pages (GitHub Help, legacy)](https://help.github.com/articles/custom-404-pages): older article on the custom 404 page.
- [Troubleshooting 404 errors for GitHub Pages sites (GitHub Docs)](https://docs.github.com/en/enterprise-cloud%40latest/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites): common causes of 404 errors on Pages sites.
- [GitHub Pages limits (GitHub Docs)](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits): soft bandwidth limit of 100 GB per month, 1 GB site size, and the soft build limit of 10 builds per hour (not applicable to custom Actions workflows).
- [GitHub Pages documentation (GitHub Docs)](https://docs.github.com/en/pages): entry point to the Pages documentation.
- [About GitHub Pages (GitHub Docs)](https://docs.github.com/en/enterprise-server@3.0/pages/getting-started-with-github-pages/about-github-pages): overview of what Pages serves; this is an older Enterprise Server version.
- [GitHub Pages: The Missing Manual (Simon Willison TIL)](https://til.simonwillison.net/github/github-pages): practical notes, including .nojekyll.
- [Github Pages 100GB Limits discussion (GitHub Community)](https://github.com/orgs/community/discussions/22155): community thread on the bandwidth soft limit.

.nojekyll: no official GitHub Docs page was found by this search that describes the file's behaviour. The search summary for the Pages docs mentions that adding an empty .nojekyll file at the root of the source branch bypasses the Jekyll build, but this is from secondary sources. Searched: "GitHub Pages .nojekyll". No source found for cache max-age headers or custom HTTP headers; searched "GitHub Pages cache max-age headers custom headers not supported" and got only the limits and community pages above.

## 5. Keeping the layout within a portrait phone without scrolling

- [The large, small, and dynamic viewport units (web.dev)](https://web.dev/blog/viewport-units): svh, lvh and dvh units and how they fix the mobile address bar problem.
- [viewport units (web.dev, plain-text copy)](https://web.dev/blog/viewport-units.md.txt): same article, text form.
- [CSS env() function (MDN)](https://developer.mozilla.org/en-US/docs/Web/CSS/env): reading safe-area-inset-* and safe-area-max-inset-* values.
- [Using environment variables (MDN)](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_environment_variables/Using_environment_variables): usage of env() with viewport units, e.g. calc(100vh - env(safe-area-inset-bottom)).
- [CSS Environment Variables Module Level 1 (W3C)](https://www.w3.org/TR/css-env-1/): specification for env() and the safe-area inset variables.
- [CSS values 4: Large, Small, and Dynamic Viewport Sizes (W3C TAG design review #706)](https://tag-github-bot.w3.org/gh/w3ctag/design-reviews/706): specification review discussion of svh, lvh and dvh.
- [Can I use: vh units search (caniuse)](https://caniuse.com/?search=vh): browser support data for the new viewport units.
- [Bugzilla 1610815 (Mozilla)](https://bugzilla.mozilla.org/show_bug.cgi?id=1610815): Firefox tracking bug for the small, large and dynamic viewport units.

Note: the search summary states that vh behaves differently across browsers (Safari behaves like lvh) but did not give a primary source for this beyond web.dev. The caniuse link is a search page, not a feature entry; open the vh/svh entry to confirm current support.

## Counts

Entries per question: Q1 13, Q2 8, Q3 11, Q4 9, Q5 8 (49 total). Every question has at least 3 sources. Q4 has no source for cache max-age or custom HTTP headers; that part is stated as "no source found" above.
