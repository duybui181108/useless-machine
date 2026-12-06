# Research: audio in the browser

Date read: 2026-12-06. Every source below was opened in this session (page text read through a fetch tool, not search snippets), unless marked "not read". Own reasoning is marked "Inference:". Terms follow `GLOSSARY.md` (Flip, Switch, Lid, Arm, Behavior, Visitor).

Sweep entries I did not rely on: Hackernoon, `web-audio-touch-unlock` npm, the personal blog, WebKit Bugzilla 175412/240646/252746, Opera drum article (the URL now redirects to blogs.opera.com, so it is gone), the DEV.to "60 lines" drum article (404). None of these is cited below.

---

## 1. Unlocking Web Audio on the first Flip

### Rules that decide whether audio starts

- Chrome: Web Audio has been covered by the autoplay policy since Chrome 71 per the Chrome blog ([developer.chrome.com/blog/autoplay](https://developer.chrome.com/blog/autoplay)). The Chromium page says M70, October 2018 ([chromium.org/audio-video/autoplay](https://www.chromium.org/audio-video/autoplay/)). See Contradictions.
- An `AudioContext` created before a user gesture starts `suspended`. It can be resumed with `resume()` from a gesture handler, or it resumes by itself when `start()` is called on a source node after the user has interacted ([developer.chrome.com/blog/autoplay](https://developer.chrome.com/blog/autoplay); [developer.chrome.com/blog/web-audio-autoplay](https://developer.chrome.com/blog/web-audio-autoplay)).
- Chrome's own wording of the auto-resume condition: the user has interacted with the page and `start()` has been called on an `AudioBufferSourceNode`, `ConstantSourceNode` or `OscillatorNode` ([web-audio-autoplay](https://developer.chrome.com/blog/web-audio-autoplay)).
- MDN's summary rule: "Create or resume context from inside a user gesture". A context created inside a click handler should be `running`; one created earlier is `suspended` and needs `resume()` in a handler ([MDN Best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)).
- The Web Audio spec lets a user agent block the first `suspended` to `running` transition until the page has sticky activation ([Web Audio API spec, "allowed to start"](https://webaudio.github.io/web-audio-api/)).
- Android Chrome: the Chrome autoplay page gives no Web Audio-specific Android rule. The Media Engagement Index applies only on desktop; on mobile, sound autoplay depends on user interaction or the site being on the home screen ([developer.chrome.com/blog/autoplay](https://developer.chrome.com/blog/autoplay)). The Chromium page says the same for mobile ([chromium.org](https://www.chromium.org/audio-video/autoplay/)).
- Chrome's list of events it treats as gestures in its workaround snippet: click, contextmenu, auxclick, dblclick, mousedown, mouseup, pointerup, touchend, keydown, keyup ([web-audio-autoplay](https://developer.chrome.com/blog/web-audio-autoplay)).

### Which events count (this matters for iOS)

- The HTML spec lists "activation triggering input events": `keydown` (not Esc or reserved shortcut keys), `mousedown`, `pointerdown` only for `pointerType` "mouse", `pointerup` only for non-mouse pointers, and `touchend`. The event must have `isTrusted` true ([HTML spec](https://html.spec.whatwg.org/multipage/interaction.html#activation-triggering-input-event); same list in [WebKit blog, User Activation API](https://webkit.org/blog/13862/the-user-activation-api/)).
- `touchstart` and plain `pointerdown` from touch are not on that list. An Apple Developer Forums answer says this is why a `touchstart` unlock failed ([Apple forums 23499](https://developer.apple.com/forums/thread/23499)).
- WebKit blog: a `click` handler works for user-activated APIs because the activation-triggering event has already occurred ([WebKit blog 13862](https://webkit.org/blog/13862/the-user-activation-api/)).
- Inference: `click`, `keydown` (Space or Enter on the Switch) and `pointerup` all arrive after activation is granted, so a `click`/`keydown` handler on the `role="switch"` element is a safe place to unlock. A handler bound only to `touchstart` or touch `pointerdown` is not.

### What WebKit (iOS Safari) does, from source

From `Source/WebCore/Modules/webaudio/AudioContext.cpp` on WebKit `main` ([raw file](https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/Modules/webaudio/AudioContext.cpp)):

- The constructor adds `RequireUserGestureForAudioStartRestriction` when the page requires a gesture for audio playback.
- `willBeginPlayback()` refuses to start unless `shouldDocumentAllowWebAudioToAutoPlay` passes. That helper allows playback if the document is capturing, if a quirk applies with main-frame user interaction, or if the window has transient activation. Once it passes, the restriction is removed.
- `resumeRendering()` (the script-facing `resume()`) clears `m_wasSuspendedByScript` and goes through `willBeginPlayback()`. If playback is not allowed yet, the promise waits for the `Running` state instead of resolving at once.
- `startRendering()` is gated the same way, and `sourceNodeWillBeginPlayback()` triggers it only while a gesture is still required, so `start()` on a node does not bypass the gate.
- On Cocoa platforms a page-consent restriction is also added unconditionally.
- Interruptions: when a resume finishes, the context reports `Interrupted` instead of `Running` if the media session was interrupted in the meantime.

Inference: on iOS the unlock needs transient activation at the moment `resume()` or the first `start()` runs, so the call must be made synchronously inside the activating event's handler, not after an `await` on a fetch, `decodeAudioData` or a long timer. WebKit's source shows the check is on transient activation, which expires. I did not find a source that states the expiry time; treat "synchronous in the handler" as the safe rule.

### `state` values and `interrupted`

- `suspended`: paused by the app via `suspend()`, or not yet started; `running`; `closed`; and `interrupted`, paused by something outside the app's control, where the browser decides when to pause and resume ([MDN AudioContext.state](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/state)).
- MDN's example for `interrupted` is iOS Safari: switching tabs, minimising or turning off the screen sets the context to `interrupted`, and the example calls `resume()` then replays ([same page](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/state)).
- Inference: on iOS the code must treat both `suspended` and `interrupted` as "call `resume()` before playing", for example on every Flip. Chrome's docs point at `statechange` for tracking the state ([developer.chrome.com/blog/autoplay](https://developer.chrome.com/blog/autoplay)).

### The iOS ring/silent switch

- Bug 237322 ("webaudio api is muted when the iOS ringer is muted"), reported against Safari/iOS 15: with the silent switch on, `<audio>` and `<video>` stay audible but Web Audio is silent. Developers used a looping silent `<audio>` element as a workaround, which has the side effect of showing lock-screen media controls ([WebKit Bugzilla 237322](https://bugs.webkit.org/show_bug.cgi?id=237322)).
- Resolution on the same bug (status "CONFIGURATION CHANGED"): since iOS 17, setting `navigator.audioSession.type` to `"playback"` keeps audio from being suspended by the silent switch. The default type there is `"ambient"`, which is why Web Audio goes silent when the phone is muted ([same page](https://bugs.webkit.org/show_bug.cgi?id=237322)).
- An Apple forum reply (Mar 2024) says the mute switch silences `createBufferSource` and `createOscillator` while `<audio>` still plays ([Apple forums 23499](https://developer.apple.com/forums/thread/23499)).
- The W3C draft gives `AudioContext` a default session type of `ambient`; `auto` picks `play-and-record`, then `playback`, then `transient-solo`, then `transient`, else `ambient` ([W3C Audio Session, Working Draft 13 Nov 2024](https://www.w3.org/TR/audio-session/)). `playback` is exclusive and may pause other audio ([MDN AudioSession.type](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type)).
- Neither MDN nor the W3C draft mentions the silent switch. The only source tying `playback` to the switch is the WebKit bug comment. Verdict below rests on that single comment.

### `navigator.audioSession` support

- Safari desktop and iOS Safari: 16.4 (2023-03-27). Chrome, Chrome Android, Edge: not supported. Firefox: not supported, tracked in Bugzilla 1830428 ([web-features explorer](https://web-platform-dx.github.io/web-features-explorer/features/audio-session)). MDN labels it Limited availability and Experimental ([MDN AudioSession.type](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type)).
- Support in 16.4 does not mean the `playback` type unmutes Web Audio in 16.4: the WebKit comment ties that behaviour to iOS 17. Also, a WebKit bug reports `audioSession.state` undefined in Safari 18.1.1, with only `type` implemented ([WebKit Bugzilla 283417](https://bugs.webkit.org/show_bug.cgi?id=283417), seen in search results, not opened).
- Inference: set the type with a feature test (`if (navigator.audioSession) navigator.audioSession.type = "playback"`), so that Chrome and Firefox skip it silently.
- Side effect to weigh: `playback` is an "exclusive" type that may pause other apps' playback audio (MDN). A Useless Box that interrupts the Visitor's music on the first Flip is a real cost. Whether `ambient` plus the silent switch is acceptable is a product decision (see Gaps).

### Verdict per target browser

| Browser | Verdict | Basis |
|---|---|---|
| Android Chrome | Works on the first Flip if `resume()` (or the first `start()`) runs inside the `click`/`keydown`/`pointerup` handler. No ringer switch problem was found in any source; no Android-specific Web Audio source exists (Gap). | Chrome autoplay pages; MDN best practices |
| Desktop Chrome | Same as above. `audioSession` is absent, so skip it. | Chrome autoplay pages; web-features explorer |
| Desktop Firefox | Gesture rule per MDN and the spec; I found no Firefox-specific source. Not verified. | MDN best practices; spec |
| Desktop Safari | Same as iOS for the gesture rule (WebKit source). `audioSession` exists since 16.4. | WebKit source; web-features explorer |
| iOS Safari | Works only if `resume()`/first `start()` runs synchronously in an activating event (`click` from a tap is fine; `touchstart` is not). Audible with the silent switch off. With the silent switch on, Web Audio is silent unless `navigator.audioSession.type = "playback"` is set (iOS 17 and later per WebKit comment). Below iOS 17 the only known workaround is a looping silent `<audio>` element, which has side effects. | WebKit bug 237322; HTML spec; WebKit source |

I could not test on a device. These verdicts come from documentation and source reading only.

### Recipe (Inference, from the sources above)

1. Create the context lazily in the Switch's first handler (`click` plus `keydown` for Space/Enter), not at page load.
2. In the same synchronous call: set `navigator.audioSession.type = "playback"` if present, create the context, call `ctx.resume()` and start the first sound. Do not `await` anything before these.
3. On every later Flip, if `ctx.state` is `suspended` or `interrupted`, call `resume()` again (MDN `state` example).

---

## 2. Synthesising click, whirr, thunk and clack

Few sources give mechanical-toy parameters directly. I list what exists, then label the mapping to the Box as inference.

### Building blocks that are documented

- Noise buffer: fill a mono `AudioBuffer` with `Math.random() * 2 - 1`, play it through an `AudioBufferSourceNode` and a `BiquadFilterNode` (bandpass in MDN's example, default Q 1). Sliders in the article use 400-1200 Hz centre frequency and 0-2 s duration ([MDN Advanced techniques](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques)).
- Envelope: `gain.setValueAtTime(0, t)`, then `linearRampToValueAtTime(peak, t + attack)`, then a ramp to 0 (MDN, same page). The suggested ADSR ranges there (attack 0.005-0.2 s, decay 0.1-0.5 s) are the article's own suggestions, not tuned for clicks.
- A source node can start only once; make a new node per sound ([Red Blob Games, Webaudio Motor](https://www.redblobgames.com/x/2147-webaudio-motor/)). That page also describes "noise fed through a pass filter" as a general technique, with higher Q narrowing the band.

### Click (Switch flip)

- Andy Farnell, *Designing Sound*, Practical 19 "Switches": a click is white noise through a band-pass, multiplied by a squared decay envelope ([MIT Press companion, practical19](https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/practical19.html)).
  - `switchclick 1 50 3000`: 1 ms attack, 50 ms decay, band-pass 3000 Hz, Q fixed at 8.
  - `switchclick 1 20 4000`, used twice, and `switchclick 1 20 7000`: 20 ms decay.
  - `switch001.pd` standalone click: `bp~ 5000 12` (5000 Hz, Q 12), envelope `1 1 0, 0 20 2`: 1 ms attack then a 20 ms decay.
- Inference: the Switch click maps to a 1 ms attack, 20-50 ms decay noise burst, band-pass 3-7 kHz, Q 8-12. Two clicks with different centre frequencies a few ms apart give the "two-stage" feel of the Pd example.

### Servo / motor whirr (Arm moving)

- Farnell's Practical 21 "Motors" models a motor as a rotor plus a stator ([MIT Press companion, practical21](https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/practical21.html)):
  - Rotor ("brush" sound): noise through `bp~ 4000 1` (4000 Hz, Q 1), plus a constant 0.2 rotor level, multiplied by the drive envelope.
  - Stator: a `phasor~` wrapped through `cos~` plus 0.5, a periodic tone whose frequency follows the speed control (max-speed slider scaled by 2000 in the patch).
  - Drive envelope: rise and fall over a run time (slider scaled by 20000), with a power curve of exponent 6.
  - Optional resonant tube: oscillator at 178 Hz shaped by `cos~` and high-passed twice at 180 Hz.
  - The page does not give harmonic counts or amplitudes.
- Inference for Web Audio: a sawtooth or triangle `OscillatorNode` whose `frequency` is ramped up then down (the Pd "speed" curve) for the stator, plus band-passed noise near 4 kHz at low gain for brush noise, both through one gain envelope. Concrete start frequencies are not in any source I read; take them from listening tests. A band of roughly 100-400 Hz for the tonal part is my guess, not a cited figure.
- Reference material not read in full: Hendry and Reiss, AES 129 paper on motor noise ([PDF](https://joshreiss.github.io/documents/2010/HendryReiss-AES129.pdf)); the fetch returned binary only. Chuck Russom's servo library is described as 600+ small machine and motor sounds, with no synthesis detail ([designingsound.org](https://designingsound.org/2011/04/25/servo-new-sfx-library-of-chuck-russom-fx-qa-included/)).

### Thunk (Arm hitting the Switch or the box wall)

- No source describes a "thunk" directly. The closest documented recipe is the kick drum: a triangle oscillator with exponential pitch drop from 220 Hz to 55 Hz over 100 ms, tone gain falling linearly to 0 over 600 ms, optional waveshaper (amount 5), plus white noise with a 200 ms fade through a low-pass at 120 Hz ([Kabisa, Browser Beats I](https://dev.to/kabisasoftware/browser-beats-i-synthesizing-a-kick-drum-1gej)).
- Inference: a thunk is a shorter, higher, lower-gain version of this. Start near 150-220 Hz, drop to 60-90 Hz over 30-60 ms, end the gain in 80-150 ms, and add a short low-passed noise tap. These numbers are my adaptation of the kick values, not from a source.

### Lid clack (wood on wood)

- No source gives a clack. Related recipes:
  - Snare/hi-hat style noise burst: white noise through a high-pass at 2000 Hz, gain 1 to 0 over 0.1-0.2 s; hi-hat gain 1 at 1 ms then to 0 at 100 ms, output gain 0.3 ([Kabisa, Browser Beats II](https://dev.to/kabisasoftware/browser-beats-ii-synthesizing-a-snare-drum-and-a-hi-hat-463h)).
  - Farnell's creaking door uses a "wood" bank of six band-passes (62.5 Hz Q1, 125 Hz Q1, 250 Hz Q2, 395 Hz Q2, 560 Hz Q3, 790 Hz Q3) followed by eight short feedback-delay resonators of 4.5-16 ms ([practical09](https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/practical09.html)). That is a wood-panel resonance model, not a clack.
- Inference: a clack is a 1 ms attack, 10-30 ms decay noise burst (as in Practical 19) through a band-pass in the 400-1000 Hz range where the wood bank sits, with a second tap 20-40 ms later for the bounce.

### ZzFX / jsfxr as a shortcut

- ZzFX is "Less than 1 kilobyte when compressed". Its `zzfx(...)` takes 20 named parameters: volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay, tremolo (defaults: frequency 220, release 0.1, randomness 0.05). The README gives no ranges ([ZzFX GitHub](https://github.com/KilledByAPixel/ZzFX)).
- jsfxr (sfxr.me) lists waveforms Square, Sawtooth, Sine, Noise and presets including Click, Hit/hurt and Blip/select, with no parameter ranges on the page ([sfxr.me](https://sfxr.me/)).
- Inference: ZzFX fits the 150 KB budget easily and gives per-Behavior variation through its `randomness` parameter. It still needs the same gesture unlock, since it makes an `AudioContext` internally (not verified; I did not read ZzFX's source).

---

## 3. Small audio files

### Which formats decode

- MP3: listed as supported in Chrome, Firefox and Safari 3.1 or later; Firefox before 71 relied on platform libraries ([MDN codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)).
- Opus: Chrome 33, Firefox 15, Safari 11, but in Safari "only in CAF files" on macOS 10.13 or iOS 11 per MDN ([MDN codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)). caniuse shows Safari desktop partial from 11 and iOS Safari partial from 11 through 18.3, full from 18.4 ([caniuse Opus](https://caniuse.com/opus)). Opus in WebM/Ogg on current iOS is therefore the least certain option.
- Vorbis: MDN lists Safari as "No" ([MDN codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)).
- AAC: Chrome only in MP4 containers; Firefox only via OS or library support (same page). No Safari entry on the page.
- `decodeAudioData` decodes "audio file data contained in an ArrayBuffer" and resamples to the context rate. MDN lists no formats on that page, so support equals what the browser's audio decoders handle ([MDN decodeAudioData](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/decodeAudioData)).
- PCM/WAV browser support was not covered by the pages I read. Gap.
- Inference: MP3 is the one format that every page above lists for Chrome, Firefox and Safari, so it is the lowest-risk choice if files are used. I did not test decoding on any device.

### Typical size of a 0.3-1 s effect

No source gives sizes for sound effects. Sizes follow from bitrates in the MDN codec guide plus arithmetic. I could not encode samples (no encoder on this machine), so these are estimates:

| Format | Bitrate basis | 0.3 s | 1 s |
|---|---|---|---|
| MP3 mono | MPEG-1 range 32-320 kbps; MDN recommends 128 kbps stereo minimum | about 1.2-4.8 KB at 32-128 kbps | about 4-16 KB |
| Opus | 6-510 kbps; MDN recommends 96 kbps stereo minimum | about 0.2-3.6 KB at 6-96 kbps | about 0.75-12 KB |
| AAC | up to 512 kbps | about 1.2-3.6 KB at 32-96 kbps | about 4-12 KB |
| Raw 16-bit PCM mono at 44.1 kHz | 705.6 kbps (arithmetic) | about 26 KB | about 88 KB |

Inference: with MP3 at 64 kbps each effect is about 2.4-8 KB, so a dozen effects would take roughly 30-100 KB of the 150 KB budget. Synthesis costs a few KB of JavaScript total. That is the main trade-off, not a sourced number. Container overhead and MP3 encoder delay padding (small, not sourced) are not included.

---

## 4. Muting instantly without clicks

### Gain ramp (master `GainNode`)

- `setTargetAtTime(target, startTime, timeConstant)` moves exponentially toward the target: 63.2% of the gap after one time constant, 95% after three, 99.3% after five. If `startTime` is at or before `currentTime`, the change starts immediately. The value never reaches the target exactly ([MDN setTargetAtTime](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime)).
- Alemangui's article: an abrupt stop clicks because the waveform is cut off mid-cycle. The fix is `gainNode.gain.setTargetAtTime(0, context.currentTime, 0.015)`; he says a 15 ms decay "feels immediate" but removes the click ([Alemangui](https://alemangui.github.io/ramp-to-value)).
- `exponentialRampToValueAtTime` cannot target 0 (values must be strictly positive), so use something like 0.0001 over 30 ms, preceded by `setValueAtTime(currentValue, now)` to anchor the start (same page).
- A master gain placed between every voice and `destination` silences sounds already playing and sounds scheduled for later, because it is applied downstream of them. This follows from the node graph and is Inference. Per-voice envelopes are not touched.
- Unmute: `setTargetAtTime(1, now, 0.015)`; Inference. If a later `setTargetAtTime` is scheduled, it interrupts the earlier curve at its own start time (MDN, quoting the spec timeline). `cancelScheduledValues` can cause a jump if used mid-curve, `cancelAndHoldAtTime` avoids it (spec note, MDN).

### `AudioContext.suspend()`

- Suspends "the progression of time", halts hardware access, returns a promise (resolved with `undefined`, rejected if closed) ([MDN suspend](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/suspend)).
- Spec text: it suspends `currentTime` progression and "allows any current context processing blocks that are already processed to be played to the destination". `AudioWorkletNode` and `ScriptProcessorNode` handlers stop being called but resume on `resume()`. The spec text I read says nothing specific about scheduled `AudioScheduledSourceNode`s ([Web Audio API spec](https://webaudio.github.io/web-audio-api/), chunk 100000-200000).
- Inference: because context time stops, sounds scheduled for a later `currentTime` do not fire while suspended and will play when `resume()` is called. So unmuting after `suspend()` would play the rest of a Behavior's sounds late, not silently skip them. A mute that is later reversed should therefore use the gain, not `suspend()`.
- Inference: `suspend()` also cuts mid-waveform, so by itself it can click (the remaining block is played, then stops), and it returns asynchronously, so the Visitor can hear one more block.
- On iOS, `suspend()` interacts with WebKit's `m_wasSuspendedByScript` flag: only an explicit script `resume()` clears it ([WebKit source](https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/Modules/webaudio/AudioContext.cpp)). Calling `resume()` again later still needs transient activation, so the unmute click (a gesture) satisfies it.

### Verdict for the Box

Inference: use a single master `GainNode` and `setTargetAtTime(0, ctx.currentTime, 0.015)` for mute. Optionally call `ctx.suspend()` after about 100 ms (several time constants) to save battery; skip the optional suspend if the unmute path must stay simple. On unmute, `resume()` first if state is not `running`, then ramp gain up. Also keep the mute state in a JS variable only (brief: no storage).

---

## Contradictions

- Chrome's Web Audio autoplay start: Chrome 71 on developer.chrome.com/blog/autoplay versus M70 (October 2018) on chromium.org. Not important for "current browsers".
- Opus on Safari: MDN says "only in CAF files" (iOS 11); caniuse says partial 11-18.3 on iOS and full from 18.4. They do not say the same thing about containers.
- `audioSession` support: web-features explorer and caniuse agree on Safari 16.4. The caniuse fetch listed Firefox as supported only in "164" (an implausible version number, not corroborated); I treat Firefox as unsupported (the web-features explorer says so and cites Bugzilla 1830428).
- `audioSession` in 16.4 versus the silent-switch fix in iOS 17: the API exists earlier than the behaviour that WebKit says it affects.

## Open gaps

- No device testing. No source found that confirms silent-switch behaviour on iOS 18 or later, or in Chrome on iOS. The `playback` fix rests on one WebKit developer's comment on bug 237322.
- No source for Android Chrome Web Audio specifics, or for Firefox desktop gesture behaviour.
- No documentation on how long transient activation lasts in WebKit and Chrome. Hence the "synchronous in the handler" rule.
- No source for thunk, clack or servo parameters; the numbers in section 2 for those three are my adaptations, to be tuned by ear.
- Effect of `audioSession.type = "playback"` on other apps' audio for a short sound: only the type descriptions (exclusive, may pause others) are cited; actual iOS behaviour untested.
- File sizes in section 3 are arithmetic estimates, not measured.
- Whether `suspend()` drops or delays scheduled sources is not stated in the spec text I read; the behaviour above is inferred from "currentTime stops".
- Hendry and Reiss motor paper not read (binary PDF).
