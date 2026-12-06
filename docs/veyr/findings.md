# Findings: Useless Box (web)

Synthesis of the four deep reads `docs/veyr/research/{personality,audio,motion,platform}.md` (all read 2026-12-06). This is the only research file later steps read. Terms follow `GLOSSARY.md`: Box, Switch, Lid, Arm, Visitor, Flip, Behavior, Annoyance, Interruption.

Rules for reading this file:
- Each fact carries the source URL the deep read opened. "Inference:" marks reasoning by a deep-read worker or by this synthesis, with no source behind it. "(synthesis)" marks inferences added in this file, not in a deep read.
- No source was tested on a device. Every browser verdict is from documentation, specs, bug trackers or browser source code.
- Most personality sources are hobby builds and forum posts (no standards body covers useless boxes). Physical builds use servos; each maps to the Lid and Arm of the web Box.

---

## 1. Facts by topic

### 1.1 Personality

#### Behavior catalogue (kept in full from personality.md)

The Annoyance level column is Inference throughout (calm / irritated / furious): sources show the motion, not the mapping, except where noted.

| # | Behavior | One line | Source(s) | Annoyance level |
|---|---|---|---|---|
| 1 | Quick dismissal | Arm throws the Switch back at once, no fuss. | "Sometimes the switch is thrown back quickly without argument" (https://hackaday.com/2013/12/20/moody-useless-machine/); `runFast()` (https://www.github.com/balassy/useless-box/blob/master/useless-box.ino) | Calm baseline |
| 2 | Slow, deliberate | Lid opens, Arm flips, Lid closes, all slowly. | `runSlow()` (balassy, above); `slow()` opens and closes the door in slow steps, finger slow (https://forum.digikey.com/t/useless-box-project/4930) | Calm |
| 3 | Wait, then strike | Box pauses (5 s in the code), then flips fast. | `runWaitThenFast()`, `delay(5000)` (balassy) | Calm to irritated. Inference: 5 s is long for a web toy; shorten. |
| 4 | Hesitant | Arm moves part way, pauses, moves on (example: 20 degrees, pause 400 ms, 20 degrees more). | "Hesitant" example in https://electricalflux.com/mcu-general/useless-box-arduino-wiring-faq-servo-toggle (secondary FAQ, no build behind the numbers); `simpleClose2()` pauses, extends, pauses longer (Digikey forum) | Calm |
| 5 | Half-flip tease | Arm pushes the Switch halfway, pauses, then returns or finishes fast. | `runPeekThenFast()` and `runHalf()`, 3 s pauses (balassy) | Calm to irritated |
| 6 | Open, close, then strike (fake-out) | Lid opens slowly, waits, closes, waits, then the Arm flips fast. | `runOpenCloseThenFast()`, two 2 s delays (balassy) | Irritated |
| 7 | Peek-and-hide | Lid opens a little, waits 2 to 4 s, closes. In that sketch the Arm does not flip the Switch. | Wokwi PEEK: door offset 80, wait 2000 to 4000 ms (https://wokwi.com/projects/422794528743687169) | Calm. The Box looking at the Visitor. |
| 8 | Sneak | Lid opens slowly, waits, then the Arm creeps out in small taps before the flip. | `sneak()` (Digikey forum) | Calm to irritated |
| 9 | Slow-motion finger | Arm extends slowly, short pause, retracts. | `matrix()` (Digikey forum) | Calm |
| 10 | Lid clap | Fast Arm flip, then the Lid slaps shut. | `runFastThenClap()`, `clapLid()` (balassy) | Irritated |
| 11 | Quadruple clap | Lid claps four times, then opens, flips fast, closes. | `runClap()` (balassy) | Irritated to furious |
| 12 | Crazy Lid | Lid jerks back and forth several times with pauses, Arm swings, Lid closes. | `crazydoor()` (Digikey forum) | Furious |
| 13 | Lid wiggle with held Arm | Arm extends and holds, Lid wiggles, Arm swings. | `serious()` (Digikey forum) | Irritated |
| 14 | Troll close | Arm out, Lid partly closes over it, hold about 10 s, then retract. | `trollClose()` (Digikey forum) | Irritated. Inference: 10 s is too long for the web; use 2 to 3 s. |
| 15 | Block / pin the Switch | Lid opens and the Arm holds the Switch for 5 to 10 s before retreating (motion-sensor trigger in that sketch). | Wokwi BLOCK (Wokwi, above) | Furious. Inference: a fit answer to an Interruption. |
| 16 | Tantrum | Fussy outburst before the Switch is reset. | "other times the machine throws a fussy tantrum" (Hackaday Moody, above) | Furious |
| 17 | Vibrate and flash angry | Box vibrates and an "angry" light comes on. | MOVE9 and the `angry` light pin (Wokwi); tri-color LEDs flash "angrily" (https://blog.arduino.cc/2020/11/11/this-useless-box-has-lights-sounds-and-a-real-attitude/) | Furious. Inference: no real vibration on the web, so shake the Box sprite. |
| 18 | Giggle / taunt | Box squawks giggles and other noises. | Arduino blog (above); https://hackaday.com/2020/11/03/useless-box-with-attitude-isnt-entirely-useless ("the giggles and other sounds") | Calm to irritated |
| 19 | Lid flap at the Visitor | A servo "flaps the box lid at you". | Hackaday 2020 attitude article (above) | Irritated |
| 20 | Surrender flag | Build lists "waving a white flag"; nothing else said. | https://github.com/danielkummer/useless-box (README feature list only) | Candidate for "giving up": calm and rare. |
| 21 | Hop away | Build lists "hopping away"; nothing else said. | danielkummer (above) | Furious. Inference: the whole Box jumps or slides on the page. |
| 22 | Flip-out after many repeats | After "a couple dozen times" the robot "gets angry and flips out", spinning on an RC chassis. | https://hackaday.com/2011/05/10/dont-hit-that-switch | Furious ceiling; about 24 Flips is an escalation threshold. |
| 23 | Sluggish / low energy | Box moves sluggishly to simulate low energy. | Low-battery rule in the electricalflux FAQ (above) | Calm. Inference: the tired Behavior after a long calm period. |
| 24 | Proximity peek | Lid opens fast when something is near and closes when it leaves. | `openLidFast()` / `closeLidFast()` on the proximity sensor (balassy) | Inference: on the web, trigger on pointer hover or Switch focus. |
| 25 | Refuse (buzz, flip back on) | Separate toy: the Visitor turns the Switch off, buzzing stops, the Switch flips itself back on. | https://hackaday.com/2015/02/16/the-annoying-machine | Inference: model for an Interruption reaction. |
| 26 | Pre-delay before the Arm | Random delay 100 to 2000 ms before a move. | Wokwi code (above) | Not a Behavior: a timing modifier on any Behavior. |

Counts: 25 distinct Behaviors plus #26 as a modifier (personality.md). Thin areas: hesitation rests on #4 (secondary FAQ numbers) and #5 (real code); giving up rests only on feature-list lines (#20) and the 24-Flip ceiling (#22); no source describes hiding the Switch. The nearest is an inverted build where the Switch turns itself back off with no Arm (https://hackaday.com/2020/09/20/finally-a-differently-useless-machine). Inference: a Lid or hand sliding over the Switch would be our own invention.

Secondary claim, not relied on: https://meme.com/memes/useless-box says builders give the Arm moods "from lazy and reluctant to fast and aggressive" and mentions "hesitant peeking, defeated sighs, and angry arm movements". No builds cited; it only shows the ideas exist.

#### Sequencing, randomising, escalating

- Fixed counter: `switch (playCount % 10)` picks one of 10 routines in order; cases 0 and 1 both call `runSlow()` (balassy). `selectedMove` runs 0 to 9 and wraps (Digikey forum).
- Ordered, then random, then reset: MOVE1 to MOVE11 in turn, then `random(1,11)`; after 60 s with no Flip (`time3 = 60000`) random mode turns off and the order restarts (Wokwi). Closest real example of Annoyance falling when left alone.
- Random block roll per press: `random(0,3)` (1 in 3; the code comment says 25 %) (Wokwi).
- Random delays inside moves: 100 to 2000 ms before a move, 3000 to 15000 ms in MOVE10 (Wokwi).
- Escalation by Flip count: "Every time you flip a switch, the creature of uselessness inside gets a little more annoyed"; no per-level detail (Hackaday 2020). Arduino blog: it "seems to become increasingly annoyed over time" (Arduino blog).
- Escalation ceiling: "a couple dozen times" then it "flips out" (Hackaday 2011).
- Weighted random: cumulative weight table {0.8, 0.8, 0.01, ...}; weights sum to 1.66, so cases 3 to 7 never run; no repeat guard (https://forum.arduino.cc/t/sophisticated-uselessbox-code-support-needed/1171916.md).
- Random "personality" integer 1 to 5 per trigger, meaning unspecified, no anti-repeat rule (electricalflux).
- Moves "are randomly used to surprise the operator", no repeat rule (danielkummer).
- Interrupt-driven reactions: motion near the box triggers PEEK (only if 5 min since the last) or BLOCK (Wokwi).
- Moody machine sleeps until the Switch is toggled, wakes on an interrupt (Hackaday Moody).
- Audience complaints about repeats: a commenter wanted moods "a bit more random so they don't use the same 'effect' one after the other" (Hackaday Moody comments); AaronWard wanted the box not to do "the exact same thing every time" (https://3dwithus.com/forum/topic/1552-useless-box-project/).
- No useless-box source implements repeat avoidance. Shuffle bag: shuffle, draw one at a time, refill (https://code.tutsplus.com/shuffle-bags-making-random-feel-more-random--gamedev-1249t). bevy_shuffle_bag readme: with no duplicates "the same item is never picked twice in a row"; neither source covers the refill boundary (https://raw.githubusercontent.com/janhohenheim/bevy_shuffle_bag/main/readme.md).
- Inference (personality.md): add a "last played" check on top of any bag or weighted pick, since no source mechanism alone guarantees criterion 2; make Annoyance a number that rises per Flip and decays over time (shorter than Wokwi's 60 s to meet criterion 3's 10 s); weight Behaviors by Annoyance tier rather than walking a fixed order; use #26 as a free variety modifier.

#### Animation principles and timing

- Anticipation prepares the audience for an action (https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation). "The longer you anticipate and build up the action, the more powerful the implied action is expected to be"; exaggerated windup breaks believability; none feels disconnected (https://gamedeveloper.com/design/adding-weight-to-your-game-design-part-2-anticipation).
- Designers want as little anticipation as possible, animators as much; too little feels weightless, too long unresponsive; no frame counts (https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games).
- Timing sets speed, mood and personality; lighter objects react faster (https://en.wikipedia.org/wiki/Timing_(animation)). Punch example: 2 frames versus 5 (Game Developer 12 principles).
- Slow in and slow out; follow-through and overlapping action (source for overshoot and settle; no numbers found); squash and stretch with constant volume; staging; arcs ("mechanical movement usually moves in straight lines"); exaggeration with restraint; secondary action dropped if it steals attention (Wikipedia 12 principles; Game Developer).
- Comic hold: cartoon characters stay in midair until they notice; Roger Rabbit escapes handcuffs "Only when it was funny!" (https://en.wikipedia.org/wiki/Cartoon_physics). Inference: holds and delays are the main joke tool (#3, #6, #14).
- A slower, deliberate pace "can make a character seem frightened" (https://en.wikipedia.org/wiki/Sound_effect).
- Inference: a straight Arm path reads machine-like; a small arc adds life.

Timing numbers verified:

| Number | Meaning | Source |
|---|---|---|
| ~300 ms | Typical mobile transition (enter ~225 ms, leave ~195 ms) | https://m1.material.io/motion/duration-easing.html |
| 150 to 200 ms | Desktop transitions | same |
| > 400 ms | "may feel too slow" (for UI transitions) | same |
| 0.1 s | Limit for feeling a system reacts instantly | https://www.nngroup.com/articles/response-times-3-important-limits/ |
| 0.2 to 1.0 s | Noticeable delay, loses the feeling of direct action | same |
| 400 ms | Pause between two 20-degree moves (hesitation example, secondary FAQ) | electricalflux |
| 2 to 5 s | Real-box holds in peek, wait, tease | Wokwi; balassy |
| 5 to 10 s | Real-box block holds | Wokwi |
| Easing | Standard `cubic-bezier(0.4, 0.0, 0.2, 1)`, decelerate `(0, 0, 0.2, 1)`, accelerate `(0.4, 0, 1, 1)` | Material 1 |

Inference (personality.md): Material's 300 ms is for UI that must not delay the Visitor; a Behavior is the joke and can run longer. Keep the Switch's own response near 0.1 s and put the humor in waits after it. Open the Lid fast, hold, then swing the Arm; the hold is where Annoyance shows. Holds of 0.4 to 3 s suit the web; 5 to 10 s hardware holds would feel dead.

#### Sound cues (personality side)

- Servo sound components: "a subtle motor whirr", "light gear rotation", "a consistent electric hum" (https://creatorsoundspro.com/servo-motor-sounds-for-robotics-toys-mechanical-ui; a sample-pack sales page).
- Layering and perspective of motor sounds; a MakerBot layered with an electric can opener for a door sequence; no pitch-ramp detail (https://designingsound.org/2010/10/29/motors/).
- Existing box audio: giggles from sound boards (Arduino blog); piezo "simple birdlike sound" (https://github.com/d03n3rfr1tz3/Useless-Box); an annoying buzz while on (Hackaday 2015). Arthur C. Clarke found "something unspeakably sinister" in a machine that only switches itself off (https://en.wikipedia.org/wiki/Useless_machine).
- Effects need not be literal; cartoons use stand-ins such as a pencil on a washboard for an engine (Wikipedia, Sound effect).
- Mickey Mousing: movements marked to land on musical hits (https://en.wikipedia.org/wiki/Mickey_Mousing).
- Sync tolerance: detectable at about +45 ms to -125 ms (positive = sound early); acceptable about +90 ms to -185 ms. Broadcast video, not toys (https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf).
- Inference (personality.md): cue list: Lid creak or click on open; whirr rising with Arm extension; click or thunk at Switch contact; rattle on shake; slam or clap for the Lid; giggle for taunts; short buzz for anger. Pitch and loudness climb with Annoyance. Fire each cue from the same timeline step as its motion beat; keep audio no more than about 40 ms early (late is more tolerated). Audible anticipation: a short wind-up whirr before the Arm moves. Cut all scheduled cues at once on mute.

### 1.2 Audio

#### Unlocking audio on the first Flip

- An `AudioContext` created before a gesture starts `suspended`; resume with `resume()` from a gesture handler, or it auto-resumes when `start()` is called on a source node after interaction (https://developer.chrome.com/blog/autoplay; https://developer.chrome.com/blog/web-audio-autoplay).
- Chrome auto-resume condition: the user interacted and `start()` was called on an `AudioBufferSourceNode`, `ConstantSourceNode` or `OscillatorNode` (web-audio-autoplay).
- Chrome autoplay policy covers Web Audio since Chrome 71 (Chrome blog) or M70, October 2018 (https://www.chromium.org/audio-video/autoplay/). See Contradictions.
- MDN: "Create or resume context from inside a user gesture"; a context made inside a click handler should be `running` (https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices).
- Spec lets a user agent block the first `suspended` to `running` until sticky activation (https://webaudio.github.io/web-audio-api/).
- Media Engagement Index is desktop-only; on mobile, sound autoplay needs interaction or a home-screen site (Chrome blog; chromium.org). No Android-specific Web Audio rule found.
- Chrome's gesture list in its workaround snippet: click, contextmenu, auxclick, dblclick, mousedown, mouseup, pointerup, touchend, keydown, keyup (web-audio-autoplay).
- HTML spec activation-triggering events: `keydown` (not Esc or reserved shortcuts), `mousedown`, `pointerdown` only for mouse, `pointerup` only for non-mouse, `touchend`; must be `isTrusted` (https://html.spec.whatwg.org/multipage/interaction.html#activation-triggering-input-event; https://webkit.org/blog/13862/the-user-activation-api/).
- `touchstart` and touch `pointerdown` are not activation-triggering; an Apple forum answer says that is why a `touchstart` unlock failed (https://developer.apple.com/forums/thread/23499).
- A `click` handler works for user-activated APIs because activation already occurred (WebKit blog 13862).
- WebKit source (`AudioContext.cpp`, https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/Modules/webaudio/AudioContext.cpp): the constructor adds `RequireUserGestureForAudioStartRestriction`; `willBeginPlayback()` refuses unless `shouldDocumentAllowWebAudioToAutoPlay` passes (capturing, a quirk with main-frame interaction, or transient activation); `resume()` goes through `willBeginPlayback()` and, if not allowed, its promise waits for `Running` instead of resolving; `start()` on a node does not bypass the gate; Cocoa adds a page-consent restriction unconditionally; a resume that finishes during a media-session interruption reports `Interrupted`.
- Inference (audio.md): on iOS the unlock needs transient activation at the moment `resume()` or the first `start()` runs, so call them synchronously in the activating handler, never after an `await`. No source states how long transient activation lasts.
- `AudioContext.state`: `suspended`, `running`, `closed`, `interrupted` (paused by something outside the app). MDN's `interrupted` example is iOS Safari on tab switch, minimise or screen off, with `resume()` then replay (https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/state). Chrome points at `statechange` (Chrome blog).
- Inference (audio.md): treat `suspended` and `interrupted` alike: call `resume()` on every Flip if not `running`.
- Inference (synthesis): a native `<button>` fires `click` on Enter (keydown) and on Space (keyup). keydown is activation-triggering, so a Space `click` should still be inside transient activation. Not verified on any browser.

#### iOS ring/silent switch

- WebKit bug 237322 ("webaudio api is muted when the iOS ringer is muted", iOS 15): with the silent switch on, `<audio>`/`<video>` stay audible but Web Audio is silent. Workaround was a looping silent `<audio>` element, which shows lock-screen media controls. Resolution "CONFIGURATION CHANGED": since iOS 17, `navigator.audioSession.type = "playback"` keeps audio from being silenced; default is `"ambient"` (https://bugs.webkit.org/show_bug.cgi?id=237322).
- Apple forum reply (Mar 2024): the mute switch silences `createBufferSource` and `createOscillator`; `<audio>` still plays (Apple forums 23499).
- W3C draft: `AudioContext` default session type `ambient`; `auto` resolves through play-and-record, playback, transient-solo, transient, else ambient (https://www.w3.org/TR/audio-session/). `playback` is exclusive and may pause other audio (https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type).
- Neither MDN nor the W3C draft mentions the silent switch; the only source tying `playback` to it is one WebKit bug comment.
- `navigator.audioSession` support: Safari and iOS Safari 16.4; not Chrome, Chrome Android, Edge, Firefox (Bugzilla 1830428) (https://web-platform-dx.github.io/web-features-explorer/features/audio-session). MDN: Limited availability, Experimental.
- WebKit bug 283417 reports `audioSession.state` undefined in Safari 18.1.1, only `type` implemented (https://bugs.webkit.org/show_bug.cgi?id=283417; search result only, not opened).
- Inference (audio.md): feature-test before setting the type. Weigh the cost: `playback` may pause the Visitor's own music on the first Flip.

Per-browser verdict (audio.md, from docs only):

| Browser | Verdict |
|---|---|
| Android Chrome | Works on first Flip if `resume()`/first `start()` runs in `click`/`keydown`/`pointerup`. No ringer-switch issue found; no Android-specific source (gap). |
| Desktop Chrome | Same; `audioSession` absent. |
| Desktop Firefox | Gesture rule per MDN and spec; no Firefox-specific source; not verified. |
| Desktop Safari | Same gesture rule as iOS (WebKit source); `audioSession` since 16.4. |
| iOS Safari | Works only if unlock is synchronous in an activating event (`click` from a tap fine, `touchstart` not). Silent switch on: Web Audio silent unless `audioSession.type = "playback"` (iOS 17+ per one WebKit comment). Below iOS 17: only the looping silent `<audio>` workaround. |

Recipe (Inference, audio.md): create the context lazily in the Switch's first `click`/`keydown` handler; in the same synchronous call set `audioSession.type` if present, create the context, `resume()`, start the first sound; on later Flips `resume()` if `suspended` or `interrupted`.

#### Synthesis building blocks

- Noise buffer: mono `AudioBuffer` filled with `Math.random() * 2 - 1`, through `AudioBufferSourceNode` and `BiquadFilterNode` (bandpass, default Q 1); article sliders 400 to 1200 Hz, 0 to 2 s (https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques).
- Envelope: `setValueAtTime(0, t)`, `linearRampToValueAtTime(peak, t + attack)`, ramp to 0; MDN's ADSR ranges (attack 0.005 to 0.2 s, decay 0.1 to 0.5 s) are not tuned for clicks (same page).
- A source node can start only once; make a new node per sound. Higher Q narrows the noise band (https://www.redblobgames.com/x/2147-webaudio-motor/).
- Click (Farnell, Designing Sound, Practical 19 "Switches"): white noise through band-pass, times squared decay envelope. `switchclick 1 50 3000` (1 ms attack, 50 ms decay, 3000 Hz, Q 8); `switchclick 1 20 4000` twice and `1 20 7000`; standalone `bp~ 5000 12` with 1 ms attack, 20 ms decay (https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/practical19.html). Inference: Switch click = 1 ms attack, 20 to 50 ms decay, band-pass 3 to 7 kHz, Q 8 to 12; two clicks a few ms apart for a two-stage feel.
- Motor (Farnell Practical 21): rotor = noise through `bp~ 4000 1` plus 0.2 level times drive envelope; stator = `phasor~` through `cos~` + 0.5, frequency follows speed (slider × 2000); drive envelope rises and falls over run time with power-6 curve; optional tube resonance at 178 Hz high-passed at 180 Hz; no harmonic counts (https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/practical21.html). Inference: sawtooth/triangle oscillator ramped up then down plus low-gain noise near 4 kHz under one envelope; tonal band 100 to 400 Hz is a guess.
- Thunk: no direct source. Closest is a kick: triangle, exponential pitch drop 220 to 55 Hz over 100 ms, gain linear to 0 over 600 ms, optional waveshaper (5), plus noise with 200 ms fade through 120 Hz low-pass (https://dev.to/kabisasoftware/browser-beats-i-synthesizing-a-kick-drum-1gej). Inference: start 150 to 220 Hz, drop to 60 to 90 Hz over 30 to 60 ms, end gain in 80 to 150 ms, add a short low-passed noise tap.
- Lid clack: no direct source. Snare/hi-hat noise: high-pass 2000 Hz, gain 1 to 0 over 0.1 to 0.2 s; hi-hat 1 at 1 ms to 0 at 100 ms, output 0.3 (https://dev.to/kabisasoftware/browser-beats-ii-synthesizing-a-snare-drum-and-a-hi-hat-463h). Farnell creaking door "wood" bank: band-passes 62.5 Hz Q1, 125 Hz Q1, 250 Hz Q2, 395 Hz Q2, 560 Hz Q3, 790 Hz Q3, then eight 4.5 to 16 ms feedback delays (https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/practical09.html). Inference: 1 ms attack, 10 to 30 ms decay noise burst band-passed 400 to 1000 Hz, with a second tap 20 to 40 ms later for the bounce.
- ZzFX: "Less than 1 kilobyte when compressed"; `zzfx(...)` takes 20 parameters (volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay, tremolo); defaults frequency 220, release 0.1, randomness 0.05; no ranges (https://github.com/KilledByAPixel/ZzFX).
- jsfxr (sfxr.me) has Square, Sawtooth, Sine, Noise and presets Click, Hit/hurt, Blip/select; no ranges (https://sfxr.me/).
- Inference (audio.md): ZzFX fits the budget and varies per call via `randomness`; it still needs the gesture unlock since it makes its own `AudioContext` (ZzFX source not read).

#### Audio files

- MP3: Chrome, Firefox, Safari 3.1+ (https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs).
- Opus: Chrome 33, Firefox 15, Safari 11 "only in CAF files" (MDN codec guide); caniuse: iOS Safari partial 11 to 18.3, full from 18.4 (https://caniuse.com/opus).
- Vorbis: Safari "No" (MDN codec guide). AAC: Chrome only in MP4, Firefox via OS (same page).
- `decodeAudioData` decodes an ArrayBuffer and resamples; supported formats = the browser's decoders (https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/decodeAudioData).
- Inference (audio.md): MP3 is the only format all pages list for Chrome, Firefox and Safari.
- Sizes (arithmetic from MDN bitrates, not measured): MP3 mono 0.3 s ≈ 1.2 to 4.8 KB, 1 s ≈ 4 to 16 KB (32 to 128 kbps); Opus 0.3 s ≈ 0.2 to 3.6 KB, 1 s ≈ 0.75 to 12 KB; AAC 0.3 s ≈ 1.2 to 3.6 KB; 16-bit PCM mono 44.1 kHz 0.3 s ≈ 26 KB, 1 s ≈ 88 KB. Inference: a dozen MP3 effects at 64 kbps ≈ 30 to 100 KB of the 150 KB budget; synthesis costs a few KB of JS.

#### Muting

- `setTargetAtTime(target, startTime, timeConstant)`: 63.2 % of the gap after one time constant, 95 % after three, 99.3 % after five; starts immediately if `startTime` ≤ `currentTime`; never exactly reaches the target (https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime).
- An abrupt stop clicks because the waveform is cut mid-cycle; `gain.setTargetAtTime(0, ctx.currentTime, 0.015)` "feels immediate" without a click. `exponentialRampToValueAtTime` cannot target 0; use 0.0001 over 30 ms after `setValueAtTime(current, now)` (https://alemangui.github.io/ramp-to-value).
- A later `setTargetAtTime` interrupts the earlier curve at its start; `cancelScheduledValues` mid-curve can jump; `cancelAndHoldAtTime` avoids it (MDN setTargetAtTime, quoting the spec).
- Inference (audio.md): one master `GainNode` between all voices and `destination` silences playing and scheduled sounds.
- `suspend()` suspends "the progression of time", halts hardware access, returns a promise (https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/suspend). Spec: processed blocks still play to the destination; worklet handlers stop and resume on `resume()`; nothing specific on scheduled source nodes (https://webaudio.github.io/web-audio-api/).
- Inference (audio.md): while suspended, scheduled sounds do not fire and will play late on `resume()`, so a reversible mute should use gain, not `suspend()`. `suspend()` alone can click and is async.
- WebKit: `suspend()` sets `m_wasSuspendedByScript`, cleared only by an explicit script `resume()`, which needs transient activation; an unmute click supplies it (WebKit source).
- Verdict (Inference, audio.md): master gain `setTargetAtTime(0, now, 0.015)` to mute; optional `suspend()` after ~100 ms; on unmute `resume()` if not `running`, then ramp up. Mute state lives in a JS variable only.

### 1.3 Motion

#### Rendering

- SVG shapes are paths and "can be rendered cleanly at any size"; each is a DOM node that can be scripted and styled; "very complex scenes with many elements can slow rendering" (https://developer.mozilla.org/en-US/docs/Web/SVG).
- SVG hit testing follows the painted shape by default (`visiblePainted`); `pointer-events="none"` passes clicks through (https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/pointer-events).
- Canvas has no per-shape events; hit testing via `ctx.isPointInPath(path, x, y)`, with x/y unaffected by the context transform (https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/isPointInPath).
- Canvas is blurry on high-DPR screens unless the buffer is sized by `devicePixelRatio`; fractional coordinates cost anti-aliasing; avoid scaling (https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas).
- Transform animation on its own layer can run on the GPU, "better performance/efficiency, especially on mobile" (https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/CSS_JavaScript_animation_performance).
- Chrome 89+ accelerates SVG animations of `transform`, `opacity`, `filter` by default (https://developer.chrome.com/blog/hardware-accelerated-animations).
- Inference (motion.md): for a few dozen elements, inline SVG gives resolution independence, per-element hit testing and animatable nodes; Canvas needs a redraw loop, DPR scaling and manual hit testing and gives up CSS/WAAPI. A 44×44 Switch target is easier as a larger transparent `<rect>` or an HTML `<button role="switch">` laid over the SVG.
- No primary benchmark of SVG vs HTML vs Canvas on phones was read (the MDPI study returned 403).

#### Animation drivers and Interruption

- CSS transitions: when a new transition starts on a running one, if the current value equals the new target the running one is cancelled; otherwise (except reversal) the browser "must cancel the running transition and start a new transition" from the current value (https://www.w3.org/TR/css-transitions-1/, section 3). Reversal to the start value shortens duration (reversing shortening factor) (css-transitions-1 s3.1; https://www.w3.org/TR/css-transitions-2/). Interrupted transitions fire `transitioncancel` (css-transitions-2 s5.1).
- `getComputedStyle` returns "the computed value at the current point in the animation" and is live (https://developer.mozilla.org/en-US/docs/Web/API/Window/getComputedStyle).
- Inference (motion.md): CSS transition hand-off: write the computed transform inline, then set the new target. Sequencing needs `transitionend` or timers. Keyframe animations have no "start from current" rule in the sources; cancel and re-create.
- WAAPI `el.animate()` returns an `Animation`; with one keyframe the missing start is the current computed style (https://developer.mozilla.org/en-US/docs/Web/API/Element/animate).
- `cancel()` clears effects; the current `finished` promise rejects with `AbortError` (https://developer.mozilla.org/en-US/docs/Web/API/Animation/cancel; https://drafts.csswg.org/web-animations-1/ s4.5.14).
- `finished` resolves when playback ends; a new promise is made when it leaves the finished state (https://developer.mozilla.org/en-US/docs/Web/API/Animation/finished).
- `commitStyles()` writes the current computed animated values into inline `style`; MDN only shows it after `finished`, with `fill: forwards` then `cancel()` (https://developer.mozilla.org/en-US/docs/Web/API/Animation/commitStyles). Spec: throws `InvalidStateError` if the target is not rendered; writes the effect value with the endpoint-inclusive flag (web-animations-1 draft).
- Controls `pause()`, `play()`, `reverse()`, `currentTime`, `finish()`, `cancel()`; `updatePlaybackRate()` for smooth rate change; `Element.getAnimations()`; prefer `commitStyles()` over `fill: "forwards"` (https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API).
- Composite modes `replace` (default per spec), `add`, `accumulate` (https://developer.mozilla.org/en-US/docs/Web/API/KeyframeEffect/composite).
- Inference (motion.md): WAAPI stop = `pause()` or `commitStyles()` + `cancel()`; sequencing = `await anim.finished` inside try/catch, because each cancelling Interruption rejects the promise.
- rAF: callback before next repaint with a `DOMHighResTimeStamp`; use it for progress, not frame counts; `cancelAnimationFrame`; paused in background tabs in most browsers (https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).
- CSS and rAF animation perform about the same on the main thread; the compositor advantage is only for transform/opacity on its own layer (MDN CSS/JS animation performance).
- Inference (motion.md): with rAF the pose is your own variable, so Interruption is trivial (no hand-off, no rejected promises, can blend from current velocity), but every frame runs on the main thread.

| Driver | Stop mid-motion | Hand-off from current pose | Read pose | Sequencing | Compositor |
|---|---|---|---|---|---|
| CSS transition | Set property to current computed value | Automatic | `getComputedStyle` | Events or timers | Yes (transform/opacity) |
| WAAPI | `pause()`, or `commitStyles()` + `cancel()` | New `animate()` from computed style; mid-flight `commitStyles` unshown | `getComputedStyle`, `currentTime` | `await finished` + AbortError handling | Yes (transform/opacity) |
| rAF | Stop scheduling | Free | Own variables | Own state machine | No |

Inference (motion.md): WAAPI best fits sequenced, interruptible motion without a framework; rAF is the fallback for physics-like Behaviors; plain CSS transitions suit single-property moves such as the Switch.

#### Compositor and SVG transform gotchas

- Only `transform` and `opacity` change without layout or paint; element should be on its own layer (`will-change: transform`; `translateZ(0)` older) (https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count). Layers cost memory and upload bandwidth; do not promote everything (same). Add `will-change` shortly before and remove after (https://web.dev/articles/animations-guide).
- Animating `top`/`left` dropped 50 % of frames in web.dev's example (animations-guide).
- Default `transform-origin` for SVG elements without a CSS layout box is `0 0` (root `<svg>` excepted) (https://developer.mozilla.org/en-US/docs/Web/CSS/transform-origin; https://www.w3.org/TR/css-transforms-1/).
- Default `transform-box` is `view-box`; `fill-box` makes `50% 50%` the element's own centre (https://developer.mozilla.org/en-US/docs/Web/CSS/transform-box).
- WebKit bug 180392 (pivot around SVG centre) closed INVALID as per spec; fix is `transform-box: fill-box`; Chrome Canary and Firefox behaved the same (https://bugs.webkit.org/show_bug.cgi?id=180392).
- CSS `transform` overrides the SVG `transform` attribute; the attribute uses older syntax (css-transforms-1).
- Search snippets only (not opened, status unverified): WebKit 201854 (origin ignored with the `transform` attribute, Safari 15.1), 194903 (`fill-box` origin broken on page zoom), 234078 (origin ignores reference box).
- Inference (motion.md): nest each joint's `<g>` in its parent's `<g>` with an explicit pivot (`fill-box` + percent, or px origin in viewBox units) so rotations are local and children inherit parent pose. Prototype in Safari.

#### Reduced motion

- CSS `@media (prefers-reduced-motion: reduce)`; JS `matchMedia('(prefers-reduced-motion: reduce)')` with a `change` listener; CSS updates automatically but WAAPI/rAF animations must be handled by the listener (https://web.dev/articles/prefers-reduced-motion).
- web.dev reduces parallax, zoom, decorative effects and surprising reveals; its demo reduces rather than removes; forcing short durations is preferred over `animation: none` because code may depend on `animationend` (same).
- DevTools: Rendering tab, "Emulate CSS media feature prefers-reduced-motion" = `reduce` (https://developer.chrome.com/docs/devtools/rendering/emulate-css).
- WCAG 2.3.3 (AAA): motion from interaction can be disabled; motion = steps creating the illusion of movement; instant appearance, colour and opacity changes do not count; essential animation exempt; techniques C39 (CSS) and SCR40 (JS) (https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html).
- Apple HIG Motion: make motion optional; do not convey important information by motion only; let people cancel motion; avoid sustained oscillation near 0.2 Hz (visionOS section); page does not name Reduce Motion (https://developer.apple.com/design/human-interface-guidelines/motion.md).
- Inference (motion.md): under `reduce`, remove shake, bounce, overshoot and long Arm travel; keep the Switch return and the joke with short fades or instant pose changes; no repeated shaking.

#### Measuring 60 fps and long tasks

Steps from https://developer.chrome.com/docs/devtools/performance and https://developer.chrome.com/docs/devtools/performance/reference: Incognito; DevTools Performance tab; Screenshots on; Capture settings CPU 4× slowdown; Record, trigger a Behavior and Interruption cases, Stop; red bar above FPS chart = low frame rate; Frames: green on time, yellow partially presented, red dropped; Main track: red triangle on a Task marks a long task, time over 50 ms shaded red. web.dev calls it a "red flag" and defines long tasks as > 50 ms (https://web.dev/articles/long-tasks-devtools). Rendering tab has a "Frame rendering stats" overlay (https://developer.chrome.com/docs/devtools/rendering; enabling steps not read). Throttling is relative to the host and "can't truly simulate mobile CPU architecture"; Calibrate offers presets (reference page). Repeat with reduced motion emulated.

### 1.4 Platform

#### Switch markup

- APG Switch: Space toggles; Enter optional; role `switch`, `aria-checked` true/false (https://www.w3.org/WAI/ARIA/apg/patterns/switch/).
- MDN: `aria-checked` required; `mixed` treated as false; author must update `aria-checked` dynamically; non-focusable hosts need `tabindex` (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role).
- Inference (platform.md): a native `<button>` fires `click` on Space and Enter, meeting APG with no extra code.
- `<input type="checkbox" switch>`: boolean attribute; UAs may expose switch semantics without `role="switch"`; MDN: experimental, limited support; unsupported browsers render a plain checkbox (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox).
- Support: Safari and iOS Safari 17.4+ only; Chrome, Edge, Firefox, Opera, Android not supported (https://caniuse.com/wf-switch-control, fetched 2026-12-06); announced 2024-02-28 (https://webkit.org/blog/15054/an-html-switch-control/).
- Chrome's guidance recommends the native switch with a `<label>` and a polyfill when `'switch' in HTMLInputElement.prototype` is false (https://developer.chrome.com/docs/modern-web-guidance/guides/forms/switch).
- Scott O'Hara (2021-05-11): switch role is for settings that take effect at once; progressive enhancement via `role="switch"` on a checkbox (https://scottaohara.github.io/a11y_styled_form_controls/src/checkbox--switch/).

Screen reader data (newest primary datum per row; dates are test or page dates):

| Screen reader + browser | `<button role="switch" aria-checked>` | `<input type="checkbox" switch>` | Plain checkbox | Newest datum |
|---|---|---|---|---|
| VoiceOver iOS, Safari | "checkbox", checked/unchecked; still broken at iOS 17.3; no fix shown | WebKit 268120: OS-level fix promised in 17.4 beta cycle; no release confirmation | "tickbox", ticked/unticked (iOS 18.6.2) | https://bugs.webkit.org/show_bug.cgi?id=268120 (2024-01); https://bugs.webkit.org/show_bug.cgi?id=196354; https://tetralogical.github.io/screen-reader-HTML-support/VO-ios.html (2026-02-05) |
| VoiceOver macOS, Safari | "switch" on/off (macOS 11 to 12) | "on, switch" (Safari TP 185, Dec 2023; platform not stated) | Not covered | https://adrianroselli.com/2021/10/switch-role-support.html |
| VoiceOver macOS, Chrome | "switch" on/off (Chrome 90) | Not supported (checkbox) | Not covered | O'Hara 2021 |
| TalkBack, Chrome | "on, Taco, switch" (TalkBack 13 + Chrome 106) | Not supported (checkbox) | Not covered | Roselli Oct 2022 |
| NVDA, Firefox | "check box checked/not checked" (NVDA 2022.3, Firefox 105; role not exposed) | Not supported | "check box" | Roselli 2022 |
| NVDA, Chrome/Edge | "checkbox" (NVDA 2020.4, Chrome 90) | Not supported | "checkbox" | O'Hara 2021 |
| JAWS | "switch" on/off (JAWS 2020) | Not covered | Not covered | O'Hara 2021 |

- TalkBack + Firefox: "checked ... switch" (Roselli).
- No source tests a page-initiated state change on a switch.
- Inference (platform.md): all options carry state on the element, so a focus-following screen reader can read the new state, but announcement of a page-initiated flip-back is unverified; `<button role="switch" aria-checked>` is the safest choice across the brief's browsers; pair it with a live region. Native attribute would need a polyfill or explicit role (MDN warns explicit ARIA can conflict with native semantics; test).

#### Live region

- Put the region in the initial markup, empty; if added by JS, defer the first update to a later task; AT announces only dynamic changes (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions).
- `polite` waits for idle; `assertive` interrupts and should be rare (same page).
- `role="status"` implies `aria-live="polite"` and `aria-atomic="true"` (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role); the Live regions page advises adding `aria-live="polite"` anyway for compatibility. Do not focus the status element (status_role).
- Do not combine `aria-live` with `role="alert"`: "double speaking issues in VoiceOver on iOS" (Live regions page).
- MDN example: with `polite`, rapid changes announce only the final state (Live regions page).
- Secondary (Sara Soueidan, 2024-01-15, no versions): insert each message once, fully built; empty the region between updates (350 to 500 ms); at most two live regions; AT may drop queued messages when an assertive change arrives (https://sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2/).
- Inference (platform.md): one empty `role="status" aria-live="polite"` region outside the Switch; short complete strings ("Switch on", "Box switched it off"); coalesce if a Flip arrives within ~0.5 s (final state wins); clear then rewrite (~100 ms) for identical repeated text, or alternate two regions; no `assertive`; announce only on (Visitor) and off (Box), not Arm/Lid steps. Timings untested.

#### Target size

- WCAG 2.2 SC 2.5.8 (AA): 24×24 CSS px minimum with spacing and other exceptions (https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). SC 2.5.5 (AAA): 44×44 CSS px (https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html).
- Apple HIG: iOS/iPadOS default 44×44 pt, minimum 28×28 pt; macOS 28×28 default, 20×20 min (https://developer.apple.com/tutorials/data/design/human-interface-guidelines/accessibility.json; human page https://developer.apple.com/design/human-interface-guidelines/accessibility).
- Material 3 lists "48dp touch target" (heading only read) (https://m3.material.io/foundations/designing/structure); not confirmed in Android docs.
- Inference (platform.md): pt and dp are not CSS px; 1 dp ≈ 1 CSS px at standard scaling (unsourced). A 48×48 CSS px hit area satisfies all four; it can exceed the drawn Switch via padding or a pseudo-element.

#### GitHub Pages

- Steps: branch exists; Settings → Pages ("Code, planning, and automation"); Build and deployment Source = "Deploy from a branch"; Branch `main`; Folder `/(root)`; Save. If it does not publish, check that an admin with a verified email pushed; pushes by Actions with `GITHUB_TOKEN` do not trigger a Pages build (https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
- Project URL pattern `https://<user>.github.io/<repo>/` (standard behaviour, not re-read). Inference: use relative asset URLs.
- `.nojekyll` in the root bypasses Jekyll (https://blog.github.com/news-insights/the-library/bypassing-jekyll-on-github-pages/, 2009, updated 2021). Current docs mention it only for external CI. Jekyll skips files/folders starting with `_`, `.` or `#`, and `/node_modules`, `/vendor` (https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll). Inference: not required without such names; harmless.
- HTTPS automatic for `github.io` sites created after 2016-06-15; "Enforce HTTPS" needs admin (https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https). Observed `curl -I https://octocat.github.io/` 200 over TLS (2026-12-06).
- Observed headers (octocat.github.io and pages.github.com, 2026-12-06): `Cache-Control: max-age=600`, `ETag`, `Last-Modified`, Fastly varnish, `Vary: Accept-Encoding`, gzip when requested. Not stated in any GitHub doc read. Inference: changes can be stale up to 10 min; cache-bust with query strings while testing; Pages offers no custom headers (no doc found that offers them); measure the 150 KB budget with DevTools "transferred" (gzip).
- Limits: site ≤ 1 GB, deploy timeout 10 min, soft 100 GB/month bandwidth, soft 10 builds/hour (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

#### Fitting a portrait phone

- `svh` (UI expanded, smallest), `lvh` (UI retracted), `dvh` (current); `100vh` is too tall on mobile load; dynamic values do not update at 60 fps and may be skipped (https://web.dev/blog/viewport-units).
- Safari 15.4 shipped `svh`/`lvh`/`dvh` (https://webkit.org/blog/12445/new-webkit-features-in-safari-15-4/). Support: Chrome 108, Firefox 101, Safari 15.4; `vh` Chrome 20, Firefox 19, Safari 6 (https://github.com/mdn/browser-compat-data/blob/main/css/types/length.json).
- `viewport-fit=cover` fills the display; use safe-area insets; default `auto` (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport). `env(safe-area-inset-*, fallback)`; insets 0 on rectangular viewports (https://developer.mozilla.org/en-US/docs/Web/CSS/env). Introduced iOS 11; landscape insets grow on the sensor side (https://webkit.org/blog/7929/designing-websites-for-iphone-x/).
- Inference (platform.md): `min-height: 100vh; min-height: 100svh;`; `viewport-fit=cover` only if background should go under the notch, then pad with env insets; size everything from the stage (container units or `clamp()`) rather than rely on `overflow: hidden`.

---

## 2. Facts by done criterion

**1. Core loop** (every Flip ends with Switch off, Arm in, Lid closed)
- WAAPI `finished` rejects with `AbortError` on `cancel()`, so a sequence written as `await anim.finished` needs try/catch and a final "go home" step after any Interruption (motion: MDN Animation/cancel, Animation/finished).
- CSS transitions restart from the current value when retargeted (css-transitions-1 s3); rAF keeps pose in variables (MDN rAF). Each driver can return to a known end pose; how is option 3.2.
- `commitStyles()` throws `InvalidStateError` if the target is not rendered (web-animations-1 draft).
- rAF is paused in background tabs in most browsers (MDN rAF). Inference (synthesis): a Behavior running when the tab is hidden will stall until return; WAAPI/CSS timelines are not covered by that source.
- Catalogue tension: #7 Peek-and-hide (Arm does not flip the Switch), #24 Proximity peek (no Flip) and #25 Refuse (Switch flips back on) do not end with the Switch off as sourced. Inference (synthesis): they can only be used as an idle Behavior, a prelude, or with a final flip-off added.

**2. Repertoire** (≥ 10 Behaviors, never the same twice in a row over 30 Flips)
- 25 Behaviors plus 1 modifier sourced (catalogue, section 1.1).
- No useless-box source prevents repeats; fixed counters (balassy, Digikey) repeat a routine in consecutive cases (`runSlow()` for 0 and 1); weighted random had no guard (Arduino forum); Visitors complain about repeats (Hackaday comments; 3dwithus).
- Shuffle bag (Tuts+, bevy_shuffle_bag); neither source covers the refill boundary, where the last item of one bag can be first of the next.
- Inference (personality.md): a "last played" check on top of any pick guarantees the criterion.

**3. Annoyance** (fast Flips change which Behaviors play, visibly and audibly; calm after ~10 s)
- Escalation by Flip count (Hackaday 2020) or "over time" (Arduino blog); ceiling after ~24 Flips (Hackaday 2011).
- Calm-down: Wokwi resets after 60 s idle; criterion wants ~10 s.
- Inference: Annoyance as a number rising per Flip and decaying with time; weight Behaviors by tier; pitch and loudness climb with Annoyance (personality.md).
- Annoyance level per Behavior is Inference throughout (catalogue).
- No source gives thresholds for tiers; design tuning (gap).

**4. Interruptions** (Flipping off before the Arm or repeatedly mid-Behavior triggers a distinct reaction; 200 random fast Flips leave the Box idle and consistent, no console errors)
- Driver behaviour under Interruption: section 1.3 comparison table.
- Unhandled `finished` rejections (`AbortError`) would appear as console errors unless caught. Inference (synthesis), from MDN Animation/cancel.
- Candidate reaction Behaviors: #15 Block/pin (Wokwi), #25 Refuse (Hackaday 2015), #16 Tantrum, #12 Crazy Lid; Wokwi triggers BLOCK on an external event.
- Live region under rapid changes: `polite` keeps only the final state (MDN Live regions); coalesce writes (Inference, platform.md).
- A master gain and fresh source node per sound (Red Blob) mean overlapping sounds from rapid Flips are allowed; volume build-up is untested (gap, synthesis).
- No source tests 200 rapid Flips in any implementation.

**5. Sound** (plays from the first Flip; mute silences at once, even mid-Behavior, and turns back on)
- Unlock rules, activation events, WebKit gate, per-browser verdicts: section 1.2.
- iOS silent switch silences Web Audio unless `audioSession.type = "playback"` (iOS 17+, one WebKit comment) (bug 237322). Inference: with the phone on silent, "sound plays from the first Flip" may fail on iOS with default settings.
- Mute: master gain `setTargetAtTime(0, now, 0.015)` "feels immediate" without a click (Alemangui; MDN). `suspend()` delays rather than drops scheduled sounds (Inference, audio.md).
- No storage of mute (brief); keep in a JS variable.

**6. Reduced motion** (no shaking, bouncing or long travel under `reduce`; Switch still flipped back)
- Media query and `matchMedia` `change` listener; WAAPI/rAF must be handled in JS (web.dev prefers-reduced-motion).
- Shorten durations rather than `animation: none` when code depends on end events (web.dev). Inference (synthesis): the same applies to code awaiting WAAPI `finished`.
- WCAG 2.3.3: opacity and instant changes are not motion (W3C). Apple: avoid sustained oscillation (HIG).
- DevTools emulation path (Chrome docs).
- "Long travel" threshold is a design call (motion.md gap).
- Catalogue Behaviors that are mostly big motion: #12 Crazy Lid, #17 shake, #21 Hop away, #22 flip-out, #11 Quadruple clap. Inference (synthesis): these need reduced variants or exclusion under `reduce`.

**7. Accessibility** (`role="switch"` + `aria-checked`, Space and Enter, ≥ 44×44 px; live region for on and off; mute control keyboard-usable and labelled)
- APG keys; MDN `aria-checked` must be updated by the author (section 1.4).
- `<button>` gives Space and Enter `click` natively (Inference, platform.md).
- Native `switch` attribute: Safari 17.4+ only (caniuse).
- Screen reader table (section 1.4): "switch" wording in VoiceOver macOS and TalkBack; "checkbox" in VoiceOver iOS and NVDA.
- Live region recipe (section 1.4); page-initiated flip-back announcement untested.
- Target size: WCAG 44 (AAA) / 24 (AA), Apple 44 pt, Material 48dp (section 1.4). SVG hit area follows painted shape by default (MDN pointer-events), so a small drawn Switch needs an enlarged hit area.
- Mute control: no source specific to it. Inference (synthesis): a second `<button>` with `aria-pressed` or `aria-label` covers "keyboard-usable and labelled"; not researched.

**8. Smooth** (~60 fps under 4× CPU slowdown, no long task > 50 ms)
- Only `transform` and `opacity` skip layout and paint (web.dev); Chrome 89+ composites SVG transform/opacity animations (Chrome blog); rAF runs on the main thread (MDN).
- Layer promotion costs memory; use `will-change` sparingly (web.dev).
- DevTools measurement steps (section 1.3). 4× is relative to the host machine.
- Canvas needs DPR scaling and per-frame redraw (MDN Optimizing canvas).
- Inference (synthesis): audio scheduling and `decodeAudioData` are not covered for long-task cost; synthesis node creation per sound is light but unmeasured.
- No evidence on SVG compositing in Safari or Firefox.

**9. Light** (< 150 KB total transfer on first load)
- Pages serves gzip on request (observed); measure DevTools "transferred" (Inference, platform.md).
- ZzFX < 1 KB compressed (ZzFX GitHub); synthesis "a few KB of JS" (Inference, audio.md).
- MP3 effects ≈ 2.4 to 8 KB each at 64 kbps; a dozen ≈ 30 to 100 KB (arithmetic, audio.md). PCM ≈ 88 KB per second.
- No evidence on SVG artwork size for an illustrated wooden Box; no font research.

**10. Language** (no Vietnamese in any shipped file)
- No evidence. Inference (synthesis): a text search over shipped files for Vietnamese diacritics is the check; no source needed.

**11. Browsers** (Chrome, Firefox, Safari desktop; iOS Safari; Android Chrome; portrait phone and desktop fit without scrolling)
- Audio verdicts per browser (section 1.2); `audioSession` Safari-only.
- Native `switch` attribute Safari-only; `role="switch"` works everywhere but wording varies (section 1.4).
- SVG `transform-origin`/`transform-box` defaults and unverified WebKit bugs (section 1.3).
- Viewport units: `svh` Chrome 108, Firefox 101, Safari 15.4 (BCD); `100vh` too tall on mobile (web.dev).
- Opus on iOS uncertain before 18.4; Vorbis not in Safari; MP3 everywhere (MDN, caniuse).
- iOS Safari address-bar behaviour on a non-scrolling page: no source.

**12. Deployed** (live Pages URL serves the page from `main`)
- Settings steps, `GITHUB_TOKEN` caveat, `.nojekyll`, HTTPS, URL pattern, cache `max-age=600`, limits (section 1.4).
- Note (synthesis): the repo's current branch is `master` and the brief requires `main`; git status shows no commits yet.

**13. veyr log** (every snag recorded in `docs/veyr/progress.md`)
- No external evidence applies. `docs/veyr/progress.md` exists with a "Where the workflow stumbled" list (7 items as of this synthesis), read directly.

---

## 3. Options the facts point to

No recommendation here. Evidence for each side only.

### 3.1 Rendering: inline SVG vs HTML/CSS elements vs Canvas 2D
- Inline SVG. For: resolution independent; each part is a DOM node for CSS/WAAPI; shape-based hit testing (MDN SVG, pointer-events); Chrome 89+ composites transform/opacity (Chrome blog). Against: default `transform-origin` `0 0` and `transform-box` `view-box` traps (MDN; WebKit 180392); unverified Safari origin bugs (snippets); "very complex scenes ... can slow rendering" (MDN SVG); no evidence on SVG compositing in Safari/Firefox.
- HTML/CSS elements (divs with backgrounds/borders). For: normal CSS boxes so `transform-origin` defaults to centre (Inference from the SVG-only default); compositor-friendly (web.dev). Against: no source read compares it for an illustrated three-quarter-view wooden toy; drawing curves and wood grain without SVG or images is not researched.
- Canvas 2D. For: one element; full control of per-frame drawing. Against: manual hit testing (`isPointInPath`), DPR scaling, redraw loop on the main thread, no CSS/WAAPI drivers, Switch accessibility must be a separate HTML element anyway (MDN canvas pages; Inference, motion.md).
- No primary benchmark among the three on phones (MDPI 403).

### 3.2 Animation driver: CSS transitions vs WAAPI vs rAF (or a mix)
- CSS transitions. For: retargeting starts from the current value automatically (css-transitions-1); compositor-eligible. Against: sequencing via `transitionend`/timers; keyframe animations have no start-from-current rule; `transitioncancel` handling.
- WAAPI. For: promises for sequencing, `pause`/`reverse`/`commitStyles`, one-keyframe animations start from computed style, compositor-eligible (MDN). Against: mid-flight `commitStyles()` behaviour unshown by MDN; start pose of a new `animate()` over a running replace animation undocumented; every cancel rejects `finished` (AbortError handling); `commitStyles` throws if target not rendered.
- rAF. For: pose is your own state, so Interruption hand-off is free; can blend from current velocity (Inference, motion.md). Against: main thread every frame, which is what criterion 8 stresses; paused in background tabs; you write easing and sequencing yourself.
- Mix (motion.md Inference): WAAPI for sequenced Behaviors, CSS transition for the Switch, rAF for physics-like Behaviors. Against: three mechanisms to keep consistent under Interruption.

### 3.3 Interruption hand-off (if WAAPI): `pause()` vs `commitStyles()` + `cancel()` vs `reverse()`
- `pause()`: pose frozen, resumable or reversible (MDN). `commitStyles()` + `cancel()`: pose becomes static inline style, next `animate()` starts there (MDN), but mid-flight capture unverified. `reverse()`: built in; reversal semantics for a mid-flight retarget not researched beyond the controls list.

### 3.4 Joint pivots in SVG
- `transform-box: fill-box` + percent origin (MDN; WebKit 180392 fix) vs explicit `transform-origin: Xpx Ypx` in viewBox units on the default `view-box`. Against `fill-box`: snippet-only WebKit 194903 (broken on page zoom). Against both: Safari behaviour unverified. CSS `transform` overrides the SVG attribute (css-transforms-1), so mixing attribute and CSS transforms on one element is a trap.

### 3.5 Sound source: raw Web Audio synthesis vs ZzFX vs audio files
- Raw synthesis. For: tiny; per-play variation; Farnell recipes for click and motor (MIT Press companion); same graph for mute. Against: thunk, clack and whirr parameters unsourced (tune by ear).
- ZzFX. For: < 1 KB, 20 parameters, built-in `randomness` (ZzFX GitHub). Against: no parameter ranges; creates its own `AudioContext` (Inference, source not read), so unlock, master gain and mute integration are unverified.
- Files (MP3). For: any recorded or designed sound; MP3 decodes everywhere (MDN codec guide). Against: ~30 to 100 KB for a dozen (arithmetic), fetch + `decodeAudioData` must not sit between the gesture and `resume()` on iOS (Inference, audio.md); Opus uncertain on iOS before 18.4; sizes unmeasured.

### 3.6 Unlock event
- `click` (covers tap and keyboard on a `<button>`; activation already granted, WebKit blog 13862) vs `pointerup`/`touchend` (activation-triggering for touch, HTML spec) vs `keydown` (activation-triggering). Against `touchstart`/touch `pointerdown`: not activation-triggering (HTML spec; Apple forum). Against reacting on `click`: fires on release, adding latency versus a press (Inference, synthesis; NN/g 0.1 s).

### 3.7 iOS silent switch
- Set `navigator.audioSession.type = "playback"` (feature-tested). For: Web Audio audible with the switch on, iOS 17+ (WebKit 237322 comment). Against: exclusive type, may pause the Visitor's music (MDN); one comment as evidence; `state` reportedly undefined in Safari 18.1.1 (snippet).
- Leave default `ambient`. For: respects the silent switch and other apps' audio. Against: Box is silent on iOS when the phone is on silent, which bears on criterion 5.
- Looping silent `<audio>`. For: worked below iOS 17. Against: lock-screen media controls; adds a file (bug 237322).

### 3.8 Mute mechanism
- Master gain ramp (Alemangui; MDN) vs `suspend()` (delays scheduled sounds; may click; async; WebKit flag) vs gain then delayed `suspend()` (audio.md verdict, Inference).

### 3.9 Switch markup and placement
- `<button role="switch" aria-checked>`. For: all target browsers; "switch" wording in VoiceOver macOS and TalkBack; native Space/Enter. Against: "checkbox" in VoiceOver iOS (through 17.3) and NVDA.
- `<input type="checkbox" switch>`. For: native semantics where supported; Chrome guidance recommends it with a polyfill. Against: Safari 17.4+ only; plain checkbox elsewhere; explicit ARIA may conflict with native semantics.
- Plain checkbox. For: universal; "tickbox"/"checkbox" with state. Against: criterion 7 requires `role="switch"`.
- Placement: HTML control laid over the SVG vs an SVG element given `role="switch"` and `tabindex` (MDN: non-focusable hosts need `tabindex`). Hit-area enlargement via transparent rect, padding or pseudo-element (Inference, motion.md and platform.md).

### 3.10 Live region design
- One `role="status"` (+ redundant `aria-live="polite"`) with coalescing (MDN; Inference, platform.md) vs two alternating regions to force repeated identical strings (Inference, platform.md) vs clearing between writes (Soueidan, 350 to 500 ms). Against coalescing: under rapid Flips some "on"/"off" announcements are dropped, which bears on criterion 7's wording.

### 3.11 Behavior selection
- Fixed counter (balassy, Digikey): predictable, criticised for sameness. Ordered then random (Wokwi). Weighted random by Annoyance tier (Arduino forum shows the bug risk of unnormalised weights). Shuffle bag (Tuts+) with refill-boundary risk. Any of these plus a "last played" guard (Inference, personality.md) to guarantee criterion 2.

### 3.12 Annoyance model
- Count-driven (Hackaday 2020; Hackaday 2011 ceiling ~24) vs time-driven ("over time", Arduino blog) vs rate-based (rises per Flip, decays with time: Inference, personality.md). Reset style: hard idle timer (Wokwi 60 s) vs continuous decay reaching calm by ~10 s (criterion 3).

### 3.13 Interruption reactions
- Which Behaviors answer an Interruption: #15 Block/pin, #25 Refuse (must still end off), #16 Tantrum, #12 Crazy Lid, #19 Lid flap; whether Interruption reactions draw from a separate pool or the Annoyance-weighted pool (no source decides).

### 3.14 Reduced-motion strategy
- Shorten durations (web.dev, keeps end events firing) vs swap to instant poses or opacity fades (WCAG 2.3.3 counts these as non-motion) vs a reduced Behavior set excluding #12, #17, #21, #22 (Inference, synthesis). Must react to live `change` events for JS-driven animation (web.dev).

### 3.15 Sound-to-motion sync
- Schedule sounds on `AudioContext.currentTime` vs fire them from the animation step (Inference, personality.md). ITU tolerance: sound up to ~45 ms early or ~125 ms late is undetectable. No source compares the two clocks in a browser.

### 3.16 Stage height and safe area
- `100svh` with `100vh` fallback (stable, smallest) vs `100dvh` (tracks UI, updates unsmoothly) (web.dev). `viewport-fit=cover` + env insets vs default `auto` (MDN).

### 3.17 `.nojekyll`
- Include (skips Jekyll, harmless; GitHub blog 2009) vs omit (not needed without `_`/`.` names; current docs).

---

## 4. Contradictions

1. **Escalation driver.** Hackaday ties the attitude box's annoyance to each Flip (https://hackaday.com/2020/11/03/useless-box-with-attitude-isnt-entirely-useless); the Arduino blog says "over time" (https://blog.arduino.cc/2020/11/11/this-useless-box-has-lights-sounds-and-a-real-attitude/). Neither gives detail.
2. **Wokwi block chance.** Code comment says 25 %; `random(0,3)` gives 1 in 3 (https://wokwi.com/projects/422794528743687169).
3. **Fixed order vs random.** balassy and Digikey use fixed counters; danielkummer random; Wokwi both. Commenters (Hackaday Moody; 3dwithus) dislike repeats.
4. **Anticipation.** Designers want little, animators much (https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games). Pulls against the 0.1 s response limit (NN/g) and against comic holds.
5. **Sweep vs deep read (attitude build sensor).** The personality sweep says a later update adds motion-sensor reactions; the Hackaday page lists the sensor only in tags and the Arduino blog says the PIR sensor is present but unused. Instructables page unreadable.
6. **Chrome Web Audio autoplay start.** Chrome 71 (https://developer.chrome.com/blog/autoplay) vs M70, Oct 2018 (https://www.chromium.org/audio-video/autoplay/). Irrelevant for current browsers.
7. **Opus on Safari.** MDN: "only in CAF files" (iOS 11); caniuse: iOS partial 11 to 18.3, full from 18.4. They disagree on containers.
8. **`audioSession` in Firefox.** caniuse fetch listed Firefox supported only in "164" (implausible); web-features explorer says unsupported (Bugzilla 1830428). audio.md treats Firefox as unsupported.
9. **`audioSession` 16.4 vs silent-switch fix iOS 17.** The API ships in 16.4; WebKit ties the `playback` silent-switch behaviour to iOS 17.
10. **Long-task marker.** Chrome reference: "red triangle" on the Task; web.dev: "red flag". Likely a UI rename.
11. **SVG acceleration versions.** Chrome blog text says Chromium 87, captions 88, both say SVG animations in 89. A 2016 Chromium review (snippet) says SVG transforms were not composited then; likely superseded.
12. **`transform-box` mapping for SVG.** css-transforms-1 maps `border-box` to `stroke-box`; a WebKit comment (bug 180392) says the used value is `view-box` for SVG without a layout box.
13. **Baseline status.** MDN says `transform-origin` Baseline since 2015 and `transform-box` since 2020, but compat tables did not load, so Safari quirks are not confirmed.
14. **VoiceOver iOS and switch semantics.** WebKit 268120 (Jan 2024) promises an OS-level fix in the 17.4 cycle; Roselli shows "on, switch" in Safari TP 185 (platform unstated); 196354 shows `role="switch"` broken through iOS 17.3; no release-iOS result exists either way.
15. **NVDA wording.** Roselli (NVDA 2022.3, Firefox) and O'Hara (NVDA 2020.4, Chrome) say "checkbox"; older O'Hara rows (2018) say "toggle button". No post-2023 data.
16. **`role="status"` + `aria-live`.** MDN status_role says implicit values suffice; MDN Live regions advises the redundant `aria-live="polite"`.
17. **MDN status_role text** says "inside the log" for `aria-live`; likely a copy-paste slip, not a behaviour difference.
18. **`.nojekyll`.** GitHub's 2009 blog presents it as the way to bypass Jekyll; current docs mention it only for external CI.
19. **Brief vs sources (synthesis).** Wokwi calms after 60 s, criterion 3 wants ~10 s; hardware holds are 2 to 10 s, the personality inference says 0.4 to 3 s on the web; #22's ceiling is ~24 Flips, which at fast flipping can exceed a 10 s decay window.
20. **Catalogue vs criterion 1 (synthesis).** #7 Peek-and-hide and #24 Proximity peek do not flip the Switch; #25 Refuse leaves it on. The brief requires every Flip to end off.
21. **Catalogue vs criterion 6 (synthesis).** #17 shake, #21 Hop away, #12 Crazy Lid, #22 flip-out are big-motion Behaviors the reduced-motion criterion forbids.
22. **Live region coalescing vs criterion 7 (synthesis).** MDN shows `polite` keeps only the final state under rapid change, and platform.md recommends coalescing; criterion 7 asks for an announcement on each on and each off.
23. **`audioSession = "playback"` vs a polite toy (synthesis).** It makes sound play on a silenced iPhone (criterion 5) but may pause the Visitor's other audio (MDN).
24. **Repo branch vs brief (synthesis).** Current branch is `master` with no commits; the brief and criterion 12 require `main`.

---

## 5. Gaps and untested assumptions

Ranked by how much a wrong guess would cost the build (highest first). **[Device]** = only a prototype on a real device or real browser can settle it.

1. **[Device] WAAPI mid-flight hand-off.** Whether `commitStyles()` called mid-flight captures the in-progress pose in Chrome, Firefox and Safari, and whether a new `animate()` over a running `replace` animation starts from the animated or underlying pose. MDN shows only post-`finished` use. Wrong guess breaks Interruptions (criterion 4) and the core loop (1) and may force a driver change late.
2. **[Device] SVG joint pivots in Safari/iOS.** `transform-box`/`transform-origin` on nested `<g>` joints; WebKit bugs 201854, 194903, 234078 seen only as snippets; SVG compositing in Safari and Firefox unsourced. Wrong guess means Arm and Lid rotate around wrong points on iOS (criterion 11) or jank (8).
3. **[Device] iOS audio unlock.** Whether `resume()`/first `start()` synchronous in `click`/`keydown` reliably unlocks; how long transient activation lasts (no source); whether a Space `click` fired on keyup (hardware keyboard) is still inside activation. Wrong guess = silent first Flip on iOS (criterion 5).
4. **[Device] iOS ring/silent switch with `audioSession.type = "playback"`.** Rests on one WebKit bug comment; no source for iOS 18+ or for Chrome on iOS; effect on other apps' audio for short sounds untested; `audioSession.state` reportedly undefined in Safari 18.1.1 (snippet). Product decision also open.
5. **[Device] Screen-reader output when the page flips the Switch back.** No source tests a page-initiated change on a switch; announcement of `aria-checked` change on the focused control unverified for every row; no release-iOS 17.4+/18 data for `role="switch"`; no post-2023 TalkBack, NVDA or VoiceOver macOS data. a11ysupport.io was unreadable. Bears on criterion 7.
6. **[Device] Live region under rapid Flips.** Repeated identical strings may not announce (no source); clear/rewrite timings (100 ms, 350 to 500 ms) from one practitioner; behaviour over 200 fast Flips unknown. Criterion 7 and 4.
7. **Interruption semantics unsourced.** No source defines "Flipping off before the Arm does" for a web Box, nor tests 200 rapid Flips; console-error cleanliness depends on catching every `AbortError` (Inference). Criterion 4.
8. **[Device] Performance under 4× slowdown and on mid-range phones.** No SVG vs HTML vs Canvas benchmark (MDPI 403); rAF cost on the main thread unmeasured; 4× DevTools throttle "can't truly simulate mobile CPU". Criterion 8.
9. **Synthesis parameters for thunk, clack, whirr.** Unsourced adaptations of kick/snare/Farnell numbers; tonal motor band 100 to 400 Hz a guess; tune by ear. ZzFX source not read (own `AudioContext`, mute integration unknown). Hendry and Reiss motor paper unread (binary PDF). Bears on character (goal) and 5.
10. **Sound volume build-up and voice count under rapid Flips.** Not researched (synthesis). Criterion 4 and 5.
11. **`suspend()` and scheduled sources.** Spec text read says nothing; "plays late on resume" is inferred. Matters only if `suspend()` is used for mute.
12. **[Device] iOS Safari address bar on a non-scrolling page;** `svh` sizing; `viewport-fit=cover` effects. Criterion 11 (fit without scrolling).
13. **Android Chrome Web Audio and desktop Firefox gesture behaviour:** no specific source. Criterion 5, 11.
14. **Annoyance thresholds, tier boundaries, hold lengths, overshoot size.** No numbers sourced ("6 to 12 frames" hold, "24 frames = 1 s", hit-stop "10 to 20 ms", Material 3 tokens seen only in snippets). Design tuning; affects criterion 3 feel.
15. **Behaviors thin on evidence.** Giving up (#20 list only), hiding the Switch (no source), hop away (#21 list only), tantrum (one line). No web useless-box implementation found to compare against.
16. **Reduced-motion "long travel" threshold.** A design call; WCAG 2.3.3 is AAA guidance, criterion 6 uses the media query (C39).
17. **Audio file sizes.** Arithmetic only, not encoded; MP3 encoder padding and container overhead unsourced; PCM/WAV support not covered. Matters only if files are chosen (criterion 9).
18. **SVG artwork size** for an illustrated wooden Box, and any font, not researched. Criterion 9.
19. **GitHub Pages details.** `Cache-Control: max-age=600` observed on one date on two hosts, undocumented; URL pattern not re-read; `.nojekyll` need inferred; no custom headers (absence of a source). Criterion 12.
20. **Target size units.** Material 48dp only a heading; dp ≈ CSS px unsourced. Low cost: 48 CSS px satisfies all sources.
21. **DevTools details.** "Frame rendering stats" enabling steps not read; marker naming differs by version. Low cost.
22. **Mute control accessibility.** Not researched (synthesis). Low cost; standard button pattern.
23. **Unread or dropped sources.** Instructables (Attitude; Pocket Useless Box with Personality) returned titles only; Animation Mentor 403; Pluralsight not opened; Vlambeer article had no hit-pause data; game-juice guide stub; sweep entries dropped by each deep read (personality: Hackaday multi-switch, Raspberry Pi Magazine, Adobe, NYFA, Medium, GameAnalytics, itch.io, GameJuice, Game feel Wikipedia, Morphic, Sound Armoury, A Sound Effect 403; audio: Hackernoon, `web-audio-touch-unlock`, a personal blog, WebKit 175412/240646/252746, Opera drum article (gone), DEV.to "60 lines" (404); motion: MDN animation-performance guide, web.dev animations pages, SitePoint (403), LogRocket, MDN Learn sequencing, web.dev Chromium 84 WAAPI post, Josh Comeau, WCAG 2.2.2, Apple accessibility pages, Use Your Loaf, Long Tasks API, Edge DevTools; platform: a11ysupport.io, caniuse search, TPGi, DEV dwightjack, APG checkbox example). No fact above depends on them.
24. **Language check (criterion 10).** No evidence gathered; trivial to check by text search.