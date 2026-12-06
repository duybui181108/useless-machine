# Brief: Useless Box (web)

## Goal

A web version of the Useless Box: one Switch. When the Visitor flips it on, the Lid opens, the Arm comes out, flips the Switch back off, goes back in, and the Lid closes. It must feel fun, surprising and full of character, not a looping animation. Terms: see `GLOSSARY.md`.

## Audience

Anyone who opens the link, on a phone or a desktop computer. No sign-in, nothing to learn.

## Constraints

- One static page on GitHub Pages, served from the root of branch `main`. No backend.
- No build step and no heavy framework: plain HTML, CSS and JavaScript.
- Everything shipped is in English. No Vietnamese anywhere in the site.
- No data is stored: no `localStorage`, cookies or similar, not even the mute choice.
- Deadline: none.

## Out of scope

User accounts, saved data, real hardware, a "win" state.

## Decisions settled while framing

- Personality comes from a repertoire of Behaviors, steered by Annoyance, with randomness, never the same Behavior twice in a row.
- Interruptions are a branch of their own and a main source of surprise.
- Look: 2D illustrated wooden toy box, three-quarter view.
- No text during play: character comes through motion and sound. Page title and accessibility labels are in English.
- Sound is on by default, with a mute control that is always visible. The first Flip unlocks audio, so there is no "tap to start" screen.
- With reduced motion, the joke stays and the big motion goes.

## Done criteria

Each one can be checked by hand or with DevTools.

1. **Core loop.** Every Flip ends with the Switch back off, the Arm inside and the Lid closed.
2. **Repertoire.** At least 10 distinct Behaviors. Over 30 Flips in a row, the same Behavior never plays twice in a row.
3. **Annoyance.** Fast repeated Flips visibly and audibly change which Behaviors play. After about 10 s without a Flip, the Box is calm again.
4. **Interruptions.** Flipping the Switch off before the Arm does, or flipping it repeatedly mid-Behavior, triggers a distinct reaction. 200 random Flips as fast as possible leave the Box idle and consistent: Switch off, Arm in, Lid closed, no console errors.
5. **Sound.** Sound plays from the first Flip on (on iPhone only when the ring/silent switch is on ring: the Box respects silent mode). The mute control silences it at once, even mid-Behavior, and turns it back on.
6. **Reduced motion.** With `prefers-reduced-motion: reduce` emulated, there is no shaking, bouncing or long travel, and the Switch is still flipped back off.
7. **Accessibility.** The Switch is a `role="switch"` element with `aria-checked`, works with Space and Enter, and has a touch target of at least 44×44 px. A live region announces when the Visitor turns it on and when the Box turns it back off. The mute control is keyboard-usable and labelled.
8. **Smooth.** Under DevTools 4× CPU slowdown, a Behavior runs at about 60 fps with no long task over 50 ms.
9. **Light.** Total transfer is under 150 KB on first load.
10. **Language.** No Vietnamese text in any shipped file.
11. **Browsers.** Works in current Chrome, Firefox and Safari on desktop, in iOS Safari and in Android Chrome. Portrait phone and desktop layouts both fit without scrolling.
12. **Deployed.** The live GitHub Pages URL serves the page from `main`.
13. **veyr log.** Every snag in the veyr workflow is recorded in `docs/veyr/progress.md`.
