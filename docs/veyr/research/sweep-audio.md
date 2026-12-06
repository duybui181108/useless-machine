# Sweep: audio in the browser

Sources were found with web search in this session. Entries come from search result titles and URLs; the page bodies were not all opened, so the one-line descriptions reflect what the search results showed.

## 1. Audio unlock after a user gesture, and iOS / Android quirks

- [Web Audio, Autoplay Policy and Games (Chrome Developers)](https://developer.chrome.com/blog/web-audio-autoplay): Chrome's autoplay rule for Web Audio, creating or resuming an AudioContext after a user interaction.
- [Web Audio API best practices (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices): Create or resume the context inside a user gesture; a context created earlier starts suspended.
- [Autoplay policy in Chrome (Chrome Developers)](https://developer.chrome.com/blog/autoplay): Broader autoplay policy, including the Chrome 66 rollout and later Web Audio coverage.
- [Autoplay policy (Chromium)](https://www.chromium.org/audio-video/autoplay): Chromium's own autoplay page; checking `AudioContext.state` for running or suspended.
- [Intent to Ship: Autoplay Policy for Web Audio (blink-dev)](https://groups.google.com/a/chromium.org/g/blink-dev/c/5Y1BqbGauEs): The Chrome proposal that extended the autoplay policy to Web Audio, including the resume() behaviour.
- [Web Audio API do not play after user interaction (Apple Developer Forums)](https://developer.apple.com/forums/thread/23499): iOS Safari developers asking why Web Audio stays silent after a tap, with discussion of which events count as a gesture.
- [WebKit Bugzilla 175412](https://bugs.webkit.org/show_bug.cgi?id=175412): WebKit report on no sound on iOS without a user gesture.
- [WebKit Bugzilla 240646](https://bugs.webkit.org/show_bug.cgi?id=240646): AudioContext fails to resume in WKWebView.
- [Unlocking Web Audio the smarter way (Hackernoon)](https://hackernoon.com/unlocking-web-audio-the-smarter-way-8858218c0e09?gi=62042c1902ec): Third-party write-up on unlocking Web Audio on mobile.
- [web-audio-touch-unlock (npm)](https://npmjs.org/package/web-audio-touch-unlock): A package that plays a silent buffer from touch handlers to unlock iOS audio.
- [AudioContext state property (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/state): The `running`, `suspended` and `closed` states, and the "interrupted" value added later.

Silent switch and `navigator.audioSession`:

- [Navigator: audioSession property (MDN)](https://developer.mozilla.org/docs/Web/API/Navigator/audioSession): Entry point for the Audio Session API.
- [AudioSession: type property (MDN)](https://developer.mozilla.org/docs/Web/API/AudioSession/type): The `type` values (`ambient`, `playback`, `transient`, and others) and their effect on muting.
- [Audio Session (W3C)](https://www.w3.org/TR/audio-session/): The W3C specification of the audio session types.
- [WebKit Bugzilla 237322](https://bugs.webkit.org/show_bug.cgi?id=237322): Web Audio is muted when the iOS ringer is muted; discussion of the default `ambient` type.
- [WebKit Bugzilla 252746](https://bugs.webkit.org/show_bug.cgi?id=252746): Inconsistent playback when the device is muted.
- [web audio ios unmute (personal blog)](https://portfolio-2024-b6r.pages.dev/blog/web-audio-ios-unmute): Blog post on unmuting Web Audio on iOS; reports the default `ambient` type and the `playback` fix.

Android Chrome: the Chrome autoplay sources above cover it. No Android-specific source was found in this sweep.

## 2. Synthesising short mechanical sounds with Web Audio

- [Synthesising Drum Sounds with the Web Audio API (Opera Developer)](https://dev.opera.com/articles/drum-sounds-webaudio): Kick by dropping oscillator frequency; snare from a noise buffer through a highpass biquad filter.
- [WAC-2016-Tutorial (Irritant, GitHub)](https://github.com/irritant/WAC-2016-Tutorial): Web Audio Conference 2016 tutorial covering oscillators, noise and envelopes.
- [Advanced techniques: Creating and sequencing audio (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques): Building amplitude envelopes with a GainNode and scheduling sounds.
- [Sample-free drum synthesis in Web Audio (DEV)](https://dev.to/sendotltd/sample-free-drum-synthesis-in-web-audio-building-kick-snare-and-hi-hat-from-oscillators-in-60-2c0k): Kick, snare and hi-hat from oscillators and noise, with a reusable white-noise buffer.
- [Browser Beats I: synthesizing a kick drum (Kabisa, DEV)](https://dev.to/kabisasoftware/browser-beats-i-synthesizing-a-kick-drum-1gej): Step-by-step kick built from an oscillator with a pitch drop.
- [Browser Beats II: synthesizing a snare and a hi-hat (Kabisa, DEV)](https://dev.to/kabisasoftware/browser-beats-ii-synthesizing-a-snare-drum-and-a-hi-hat-463h): Snare from two parts (skins and snares) and a hi-hat from noise.
- [Synthesising Sounds with Web Audio API (Sonoport)](https://sonoport.github.io/synthesising-sounds-webaudio.html): Oscillator and noise synthesis with envelope examples.
- [Getting started with Web Audio API (web.dev)](https://web.dev/articles/webaudio-intro): Introductory guide to the node graph, including oscillators and gain.
- [Synthesizers construction kit for Web Audio API (GitHub)](https://github.com/oramics/synth-kit): Library of synth building blocks, for reference on envelopes and filters.

Servo or motor whirr, thunk and lid clack: no source found that covers these specific sounds. The searches used the drum and oscillator terms above.

## 3. Small audio files: formats and size

- [Opus audio format (caniuse)](https://www.caniuse.com/opus): Opus browser support by version. The captured page was partial, so check the live table.
- [AAC audio format (caniuse)](https://caniuse.com/aac): AAC browser support by version.
- [Ogg Vorbis audio format (caniuse)](https://caniuse.com/vorbis): Vorbis browser support, including older Edge.
- [Web audio codec guide (MDN)](https://developer.mozilla.org/docs/Web/Media/Guides/Formats/Audio_codecs): Which codecs each container and browser supports (Opus, Vorbis, AAC, MP3).
- [Media container formats (MDN)](https://developer.mozilla.org/docs/Web/Media/Formats/Containers): Container types (WebM, Ogg, MP4, MP3) and their support.
- [Media formats supported by the HTML audio and video elements (codeproject)](https://reference.codeproject.com/html/supported_media_formats): Older reference table of supported formats.

File sizes: no source found giving typical byte sizes for short mechanical sound files at each format. The search used "audio format size" terms and returned only codec support pages.

## 4. Instant mute mid-sound (gain ramps, suspend)

- [AudioParam: setTargetAtTime() (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime): Exponential approach to a target value, used for fades.
- [AudioParam: exponentialRampToValueAtTime() (MDN)](https://developer.mozilla.org/docs/Web/API/AudioParam/exponentialRampToValueAtTime): Exponential ramps, including the rule that the target cannot be 0.
- [AudioParam: linearRampToValueAtTime() (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/linearRampToValueAtTime): Linear ramps for gain changes.
- [Web Audio: the ugly click and the human ear (Alemangui)](https://alemangui.github.io/ramp-to-value): Shows `setTargetAtTime(0, now, 0.015)` removing the click when stopping a sound.
- [AudioContext: suspend() (MDN)](https://developer.mozilla.org/docs/Web/API/AudioContext/suspend): Suspends the context time and releases the audio hardware.
- [AudioContext: resume() (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/resume): Resumes a suspended context.
- [Bug 1567777 on ramp methods (Mozilla Bugzilla)](https://bugzilla.mozilla.org/show_bug.cgi?id=1567777): Report that ramp methods can jump instead of ramping in some cases.
- [W3C public-audio list: linear ramps and the Web Audio API](https://lists.w3.org/Archives/Public/public-audio/2012JanMar/0168.html): Early discussion of ramp behaviour and when scheduling starts.
- [Web Audio API 1.1 (W3C working draft)](https://www.w3.org/TR/2024/WD-webaudio11-20241017): Spec text for the context states, including the "interrupted" state.
- [Interrupted state (W3C TAG review 1069)](https://tag-github-bot.w3.org/review/1069): Proposal for an "interrupted" AudioContext state for cases the page does not control.

Count of sources listed: 43 entries (Q1 17 including the audio session entries, Q2 9, Q3 6, Q4 11). Q3 file-size question has no source.
