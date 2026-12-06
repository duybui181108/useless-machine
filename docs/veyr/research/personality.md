# Research: personality (deep read)

Terms follow `GLOSSARY.md` (Box, Switch, Lid, Arm, Visitor, Flip, Behavior, Annoyance, Interruption). Every fact below was read on the cited page in this pass. "Inference:" marks my own reasoning, with no source behind it. Where a page could not be read or only a search snippet was seen, that is said.

Source trust: most sources are hobby builds, forum posts and blogs, because no standards body covers useless boxes. Physical builds use servos, so each maps to the Lid and Arm of the web Box. The 12-principles facts come from Wikipedia, which cites Thomas and Johnston's 1981 book. I could not open the book itself.

## 1. Catalogue of Behaviors

Annoyance mapping is **Inference** throughout (calm / irritated / furious). Sources show the motion, not the mapping, except where noted.

| # | Behavior | Description | Source(s) | Annoyance mapping |
|---|---|---|---|---|
| 1 | Quick dismissal | Arm throws the Switch back at once, no fuss. | "Sometimes the switch is thrown back quickly without argument" ([Hackaday, Moody Useless Machine](https://hackaday.com/2013/12/20/moody-useless-machine/)); `runFast()` flips fast ([balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino)) | Calm baseline |
| 2 | Slow, deliberate | Lid opens, Arm flips, Lid closes, all slowly. | `runSlow()` ([balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino)); `slow()` opens and closes the door in slow steps, finger slow ([Digikey forum](https://forum.digikey.com/t/useless-box-project/4930)) | Calm |
| 3 | Wait, then strike | Box pauses (5 s in the code), then flips fast. | `runWaitThenFast()`, `delay(5000)` ([balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino)) | Calm to irritated. 5 s is long for a web toy; Inference: shorten. |
| 4 | Hesitant | Arm moves part way, pauses, moves on. Example numbers: 20 degrees, pause 400 ms, 20 degrees more. | "Hesitant" example in the [electricalflux FAQ](https://electricalflux.com/mcu-general/useless-box-arduino-wiring-faq-servo-toggle) (a secondary FAQ page, not a build); `simpleClose2()` pauses, then extends, then pauses longer ([Digikey forum](https://forum.digikey.com/t/useless-box-project/4930)) | Calm |
| 5 | Half-flip tease | Arm pushes the Switch halfway, pauses, then returns or finishes fast. | `runPeekThenFast()` and `runHalf()`, 3 s pauses ([balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino)) | Calm to irritated |
| 6 | Open, close, then strike (fake-out) | Lid opens slowly, waits, closes, waits, then the Arm flips fast. | `runOpenCloseThenFast()`, two 2 s delays ([balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino)) | Irritated |
| 7 | Peek-and-hide | Lid opens a little, waits 2 to 4 s, closes. In that sketch the Arm does not flip the Switch. | Wokwi PEEK: door offset 80, wait 2000 to 4000 ms, close ([Wokwi](https://wokwi.com/projects/422794528743687169)) | Calm. It is a Behavior of the Box looking at the Visitor. |
| 8 | Sneak | Lid opens slowly, waits, then the Arm creeps out in small taps before the flip. | `sneak()` ([Digikey forum](https://forum.digikey.com/t/useless-box-project/4930)) | Calm to irritated |
| 9 | Slow-motion finger | Finger extends slowly, short pause, retracts. | `matrix()` ([Digikey forum](https://forum.digikey.com/t/useless-box-project/4930)) | Calm |
| 10 | Lid clap | Fast Arm flip, then the Lid slaps shut. | `runFastThenClap()`, `clapLid()` ([balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino)) | Irritated |
| 11 | Quadruple clap | Lid claps four times, then opens, flips fast, closes. | `runClap()` ([balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino)) | Irritated to furious |
| 12 | Crazy Lid | Lid jerks back and forth several times with pauses, finger swings, Lid closes. | `crazydoor()` ([Digikey forum](https://forum.digikey.com/t/useless-box-project/4930)) | Furious |
| 13 | Lid wiggle with held Arm | Arm extends and holds, Lid wiggles, finger swings. | `serious()` ([Digikey forum](https://forum.digikey.com/t/useless-box-project/4930)) | Irritated |
| 14 | Troll close | Arm out, Lid partly closes over it, hold about 10 s, then retract. | `trollClose()` ([Digikey forum](https://forum.digikey.com/t/useless-box-project/4930)) | Irritated. Inference: a 10 s hold is too long for the web, so use 2 to 3 s. |
| 15 | Block / pin the Switch | Lid opens and the Arm holds the Switch for 5 to 10 s before retreating. Triggered by a motion sensor in that sketch. | Wokwi BLOCK ([Wokwi](https://wokwi.com/projects/422794528743687169)) | Furious. Inference: a fit answer to an Interruption. |
| 16 | Tantrum | Fussy outburst before the Switch is reset. | "other times the machine throws a fussy tantrum" ([Hackaday, Moody](https://hackaday.com/2013/12/20/moody-useless-machine/)) | Furious |
| 17 | Vibrate and flash angry | Box vibrates and an "angry" light comes on. | MOVE9 and the `angry` light pin ([Wokwi](https://wokwi.com/projects/422794528743687169)); tri-color LEDs flash "angrily" ([Arduino blog](https://blog.arduino.cc/2020/11/11/this-useless-box-has-lights-sounds-and-a-real-attitude/)) | Furious. Inference: the web version has no real vibration, so shake the Box sprite. |
| 18 | Giggle / taunt | Box squawks giggles and other noises. | [Arduino blog](https://blog.arduino.cc/2020/11/11/this-useless-box-has-lights-sounds-and-a-real-attitude/); [Hackaday](https://hackaday.com/2020/11/03/useless-box-with-attitude-isnt-entirely-useless) ("the giggles and other sounds") | Calm to irritated |
| 19 | Lid flap at the Visitor | A servo "flaps the box lid at you". | [Hackaday](https://hackaday.com/2020/11/03/useless-box-with-attitude-isnt-entirely-useless) | Irritated |
| 20 | Surrender flag | The build lists "waving a white flag". Nothing else is said. | [danielkummer/useless-box](https://github.com/danielkummer/useless-box) (README, a feature list only) | Candidate for the "giving up" slot: calm and rare. |
| 21 | Hop away | The build lists "hopping away". Nothing else is said. | [danielkummer/useless-box](https://github.com/danielkummer/useless-box) | Furious. Inference: the whole Box jumps or slides on the page. |
| 22 | Flip-out after many repeats | After "a couple dozen times" the robot "gets angry and flips out", spinning on an RC chassis. | [Hackaday, Don't hit that switch](https://hackaday.com/2011/05/10/dont-hit-that-switch) | Furious ceiling. The count of about 24 is a threshold for escalation. |
| 23 | Sluggish / low energy | Box moves sluggishly to simulate low energy. | Low-battery rule in the [electricalflux FAQ](https://electricalflux.com/mcu-general/useless-box-arduino-wiring-faq-servo-toggle) | Calm. Inference: use it as the tired Behavior after a long calm period. |
| 24 | Proximity peek | Lid opens fast when something is near and closes when it leaves. | `openLidFast()` / `closeLidFast()` on the proximity sensor ([balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino)) | Inference: on the web, trigger on pointer hover or Switch focus. |
| 25 | Refuse (buzz, flip back on) | A separate toy: the Switch is turned off by the Visitor, buzzing stops, and the Switch flips itself back on. | [Hackaday, The Annoying Machine](https://hackaday.com/2015/02/16/the-annoying-machine) | Inference: good model for an Interruption reaction. |
| 26 | Pre-delay before the Arm | Random delay 100 to 2000 ms before a move. | Wokwi code ([Wokwi](https://wokwi.com/projects/422794528743687169)) | Not a Behavior. A modifier usable on any of them. |

**Counts:** 25 distinct Behaviors, with #26 as a timing modifier, against the goal of at least 15.

**Requested but thin:**
- **Hesitation:** shown in #4 and #5. #4 comes from a secondary FAQ page whose example numbers have no build behind them. #5 comes from real code.
- **Giving up:** only the build lists in #20 (white flag) and the 24-flip ceiling in #22. Neither source describes the motion.
- **Hiding the Switch:** no source for a Box that hides or covers the Switch. The nearest is the inverted build where the Switch turns itself back off with no Arm ([Hackaday](https://hackaday.com/2020/09/20/finally-a-differently-useless-machine)). Inference: a Lid or hand sliding over the Switch is purely our own invention.

**Secondary claim, not relied on:** [meme.com](https://meme.com/memes/useless-box) says builders give the Arm moods "from lazy and reluctant to fast and aggressive", and mentions "hesitant peeking, defeated sighs, and angry arm movements" in videos. It is an encyclopedic-style page with no builds cited, so it only supports that these ideas exist.

## 2. Sequencing, randomising and escalating

- **Fixed counter.** `switch (playCount % 10)` picks one of 10 routines in order, each press adds one, and cases 0 and 1 both call `runSlow()` ([balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino)). `selectedMove` runs 0 to 9 and wraps ([Digikey forum](https://forum.digikey.com/t/useless-box-project/4930)).
- **Ordered, then random, then reset.** Each press runs MOVE1 to MOVE11 in turn. After MOVE11 the box picks `random(1,11)`. If no Flip comes for 60 s (`time3 = 60000`), random mode turns off and the sequence restarts ([Wokwi](https://wokwi.com/projects/422794528743687169)). This is the closest real example of "falls when left alone".
- **Random block roll.** Each press also rolls `random(0,3)` for a block. The code comment says 25 %, but the range gives 1 in 3 ([Wokwi](https://wokwi.com/projects/422794528743687169)).
- **Random delays inside moves.** 100 to 2000 ms before a move and 3000 to 15000 ms in MOVE10 ([Wokwi](https://wokwi.com/projects/422794528743687169)).
- **Escalation by Flip count.** "Every time you flip a switch, the creature of uselessness inside gets a little more annoyed" ([Hackaday](https://hackaday.com/2020/11/03/useless-box-with-attitude-isnt-entirely-useless)). The article does not say how sounds or movements change at each level. Arduino's blog says it "seems to become increasingly annoyed over time" ([Arduino blog](https://blog.arduino.cc/2020/11/11/this-useless-box-has-lights-sounds-and-a-real-attitude/)).
- **Escalation to a ceiling.** The routine repeats "a couple dozen times" before the robot "gets angry and flips out" ([Hackaday 2011](https://hackaday.com/2011/05/10/dont-hit-that-switch)).
- **Weighted random.** One forum build walks a cumulative weight table ({0.8, 0.8, 0.01, ...}) so case 1 plays about 80 % and case 2 about 20 %. Weights sum to 1.66, so cases 3 to 7 can never run. There is no repeat guard ([Arduino forum](https://forum.arduino.cc/t/sophisticated-uselessbox-code-support-needed/1171916.md)).
- **Random personality integer.** The electricalflux FAQ says to "Generate a random 'personality' integer (1-5)" on each trigger. It does not say what each number does and has no anti-repeat rule ([electricalflux](https://electricalflux.com/mcu-general/useless-box-arduino-wiring-faq-servo-toggle)).
- **"Randomly used to surprise".** danielkummer's README says a fixed set of moves "are randomly used to surprise the operator". It describes no repeat rule ([danielkummer](https://github.com/danielkummer/useless-box)).
- **Interrupt-driven reactions.** Motion near the box triggers a PEEK (only if at least 5 minutes since the last one) or a BLOCK ([Wokwi](https://wokwi.com/projects/422794528743687169)).
- **Sleeping when idle.** The Moody machine sleeps until the Switch is toggled, then wakes on an interrupt ([Hackaday](https://hackaday.com/2013/12/20/moody-useless-machine/)).
- **Audience complaint about repeats.** A commenter wanted the moods "a bit more random so they don't use the same 'effect' one after the other" ([Hackaday comments](https://hackaday.com/2013/12/20/moody-useless-machine/)). The forum poster AaronWard wanted the box not to do "the exact same thing every time" ([3dwithus forum](https://3dwithus.com/forum/topic/1552-useless-box-project/)).
- **Avoiding repeats.** No useless-box source implements it. The general technique is the shuffle bag: items are shuffled and drawn one at a time, then the bag refills ([Tuts+](https://code.tutsplus.com/shuffle-bags-making-random-feel-more-random--gamedev-1249t)). A Bevy crate readme says that with no duplicates "the same item is never picked twice in a row", but it does not say what happens at the refill boundary ([bevy_shuffle_bag](https://raw.githubusercontent.com/janhohenheim/bevy_shuffle_bag/main/readme.md)). The Tuts+ article does not address the boundary either.

**Inference (for the web Box):**
- Keep a simple "last played" check on top of any bag or weighted pick. That guarantees done criterion 2 (never twice in a row over 30 Flips), which no source's mechanism guarantees on its own.
- Make Annoyance a number that rises per Flip and decays over time. The Wokwi sketch resets on a 60 s idle timer. Done criterion 3 wants calm after about 10 s, so a shorter timer or decay fits better.
- Weight Behaviors by Annoyance tier (calm / irritated / furious) rather than walking a fixed order, since the fixed counters above are exactly what the Hackaday commenter disliked.
- Treat #26 (random pre-delay) as a free modifier on top of any Behavior to widen variety.

## 3. Animation principles and timing

- **Anticipation** prepares the audience for an action; the examples are a dancer bending the knees and a pitcher winding back ([Wikipedia, 12 principles](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)). In games: "the longer you anticipate and build up the action, the more powerful the implied action is expected to be"; an exaggerated windup can break believability, and no anticipation feels disconnected ([Game Developer, anticipation](https://gamedeveloper.com/design/adding-weight-to-your-game-design-part-2-anticipation)).
- **Anticipation versus responsiveness.** Designers want as little anticipation as possible, animators as much as possible; too little makes a move feel weightless, too long feels unresponsive ([Game Developer, 12 principles](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)). No frame counts are given.
- **Timing** is "the number of drawings or frames for a given action", which sets speed. Lighter objects react faster than heavier ones. Timing sets mood, emotion and personality ([Wikipedia, Timing](https://en.wikipedia.org/wiki/Timing_(animation))). The Game Developer article's example is a punch of 2 frames versus 5 ([Game Developer, 12 principles](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)).
- **Slow in and slow out** puts more frames at the start and end of a motion, so motion accelerates and decelerates ([Wikipedia](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)).
- **Follow-through and overlapping action:** loose parts keep moving after the body stops, then get pulled back; parts move at different rates ([Wikipedia](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)). This is the source for overshoot and settle. I found no source with numbers for overshoot.
- **Squash and stretch** gives weight and flexibility; volume stays constant, so a stretched ball narrows ([Wikipedia](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)). Games use it at the jump apex and on landing ([Game Developer](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)).
- **Staging** is "the presentation of any idea so that it is completely and unmistakably clear" ([Wikipedia](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)).
- **Arcs:** natural action follows arcs, "mechanical movement usually moves in straight lines" ([Wikipedia](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)). Inference: a straight Arm path will read as machine-like, which is on-theme for a toy but flat; a small arc or slight swing will add life.
- **Exaggeration** pushes motion wilder than reality, with restraint so viewers are not confused. The same article says to keep "selling" consistent across a project ([Wikipedia](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation); [Game Developer](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)).
- **Secondary action:** extra action that supports the main one; drop it if it steals attention ([Wikipedia](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)).
- **Comic hold.** Cartoon characters stay in midair until they notice, and Roger Rabbit escapes handcuffs "Only when it was funny!" ([Wikipedia, Cartoon physics](https://en.wikipedia.org/wiki/Cartoon_physics)). Inference: this supports holds and delays as the main joke tool (see Behaviors #3, #6, #14).
- **Pace carries emotion.** A slower, deliberate pace "can make a character seem frightened" (doorknob example, [Wikipedia, Sound effect](https://en.wikipedia.org/wiki/Sound_effect)).

**Timing numbers I could verify:**

| Number | What it says | Source |
|---|---|---|
| About 300 ms | Typical mobile transition; entering about 225 ms, leaving about 195 ms | [Material Design 1, duration and easing](https://m1.material.io/motion/duration-easing.html) |
| 150 to 200 ms | Desktop transitions | same |
| Over 400 ms | "may feel too slow" | same |
| 0.1 s | Limit for feeling a system reacts instantly | [NN/g, response times](https://www.nngroup.com/articles/response-times-3-important-limits/) |
| 0.2 to 1.0 s | Delays users notice, losing the feeling of direct action | same |
| 400 ms pause between two 20-degree moves | A hesitation example (secondary FAQ page) | [electricalflux](https://electricalflux.com/mcu-general/useless-box-arduino-wiring-faq-servo-toggle) |
| 2 to 5 s | Real-box holds in peek, wait and tease Behaviors | [Wokwi](https://wokwi.com/projects/422794528743687169); [balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino) |
| 5 to 10 s | Real-box block holds | [Wokwi](https://wokwi.com/projects/422794528743687169) |
| Easing curves | Standard `cubic-bezier(0.4, 0.0, 0.2, 1)`, decelerate `(0, 0, 0.2, 1)`, accelerate `(0.4, 0, 1, 1)` | [Material Design 1](https://m1.material.io/motion/duration-easing.html) |

**Inference for the web Box:**
- Material's 300 ms is for UI transitions that must not delay the Visitor. A Behavior is the joke, so it can run longer; keep the Switch response itself near the 0.1 s limit and put the humor in the waits afterward.
- Open the Lid fast, hold, then swing the Arm. The hold is where the Annoyance shows.
- Window-sized holds (0.4 to 3 s) are enough for web; the 5 to 10 s hardware holds would feel dead.
- Not verified: hold lengths in frames, overshoot size. See gaps.

## 4. Sound cues and alignment with motion

- **Servo sound components:** "a subtle motor whirr", "light gear rotation" and "a consistent electric hum" ([CreatorSoundsPro](https://creatorsoundspro.com/servo-motor-sounds-for-robotics-toys-mechanical-ui)). This is a sample-pack sales page, so treat it as a description of stock sounds.
- **Layering and perspective.** A sound designer says "perspective, scale and the different 'colors' of sound of the motors is so important", and layers a MakerBot with an electric can opener for a door-opening sequence ([Designing Sound, Motors](https://designingsound.org/2010/10/29/motors/)). It does not describe pitch ramps or stops.
- **Existing box audio:** giggles and other noises from sound boards ([Arduino blog](https://blog.arduino.cc/2020/11/11/this-useless-box-has-lights-sounds-and-a-real-attitude/)); a piezo buzzer for "a simple birdlike sound" ([d03n3rfr1tz3/Useless-Box](https://github.com/d03n3rfr1tz3/Useless-Box)); a machine that emits an annoying buzz while on ([Hackaday 2015](https://hackaday.com/2015/02/16/the-annoying-machine)). Arthur C. Clarke found "something unspeakably sinister" about a machine that only switches itself off ([Wikipedia, Useless machine](https://en.wikipedia.org/wiki/Useless_machine)).
- **Effects need not be literal.** Sound effects are often a "conjectural sound which feeds the audience's expectations", and cartoons use odd stand-ins such as a pencil on a washboard for an engine ([Wikipedia, Sound effect](https://en.wikipedia.org/wiki/Sound_effect)).
- **Sync to beats.** Animators mark musical beats frame by frame so movements land on hits ("Mickey Mousing"), first used in Steamboat Willie ([Wikipedia, Mickey Mousing](https://en.wikipedia.org/wiki/Mickey_Mousing)).
- **Sync tolerance.** Viewers detect sound-vs-picture offsets of about +45 ms to -125 ms (positive = sound early); acceptability is about +90 ms to -185 ms ([ITU-R BT.1359-1, point g](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf)). I read the PDF text directly. This is a broadcast recommendation about video, not about toys.

**Inference (not sourced, no source was found for toy-specific cues):**
- A cue list that fits the Behaviors: Lid creak or click on open; motor whirr rising with the Arm's extension; a distinct click or thunk at the Switch contact; a rattle or spring on a shake; a slam or clap for the Lid; a giggle for taunts; a short buzz for anger.
- Pitch and loudness climb with Annoyance, mirroring the Hackaday and Arduino builds that get "more annoyed".
- Fire each cue from the same timeline step as its motion beat. Keep audio within about 40 ms early of the visual to stay inside the detectability window. Playing sound slightly late is more tolerated than early, per the asymmetry in the ITU figures.
- Anticipation can be heard as well as seen: a short wind-up whirr or creak before the Arm moves.
- Cut all scheduled cues at once on mute (done criterion 5), since they hang off the same timeline.

## Contradictions

- **Escalation driver.** Hackaday ties the attitude box to the number of Flips; the Arduino blog says "over time". The Hackaday article does not specify; the Arduino blog does not say whether time or count ([Hackaday](https://hackaday.com/2020/11/03/useless-box-with-attitude-isnt-entirely-useless); [Arduino blog](https://blog.arduino.cc/2020/11/11/this-useless-box-has-lights-sounds-and-a-real-attitude/)).
- **Wokwi block chance.** The comment says 25 %; `random(0,3)` gives 1 in 3 ([Wokwi](https://wokwi.com/projects/422794528743687169)).
- **Fixed order versus random.** Builds use fixed counters ([balassy](https://www.github.com/balassy/useless-box/blob/master/useless-box.ino), [Digikey](https://forum.digikey.com/t/useless-box-project/4930)), random picks ([danielkummer](https://github.com/danielkummer/useless-box)) or both ([Wokwi](https://wokwi.com/projects/422794528743687169)). Commenters complain about repeats and sameness.
- **Anticipation.** Designers want little, animators want much ([Game Developer](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)). The brief's Annoyance and the "responsive" feel pull in opposite directions here.
- **Sweep versus read.** The sweep says the attitude build's later update adds motion-sensor reactions; the Hackaday page only lists the sensor in tags, and the Arduino blog says the PIR sensor is present but unused. I could not read the Instructables page to check.

## Open gaps

- **No web useless-box implementation found.** Searches for GitHub Pages or JS versions found only hardware builds and unrelated toys.
- **Giving up and hiding the Switch:** no source describes a Behavior in detail (see section 1).
- **Instructables pages** (Attitude, Pocket Useless Box with Personality) returned only titles through the fetch tool. Not relied on.
- **Hit-stop and screenshake numbers.** The "10 to 20 ms" figure appears only in a search snippet citing a secondhand write-up. The Vlambeer article I opened had no hit-pause timing, the recreation devlog was 404 and the game-juice guide page was a "Coming Soon" stub. Not relied on.
- **Hold and overshoot numbers.** A "6 to 12 frames" hold from Animation Mentor and "24 frames = 1 s" from Pluralsight showed up only in search snippets (the Animation Mentor page returned 403, the Pluralsight page was not opened). Not relied on.
- **Material Design 3** duration tokens (50 ms to 1000 ms) appear only in third-party snippets; the official page did not render. I used the Material 1 page instead.
- **Sound.** No long-form source on toy or servo sound design for comedy was found. The sound cue list is mostly inference.
- **Sweep entries not opened or not relied on:** Hackaday multi-switch box, Raspberry Pi Magazine, Adobe, NYFA, Medium (Disney interface motion), GameAnalytics, itch.io blog, GameJuice guide, Game feel Wikipedia, Morphic, Sound Armoury, A Sound Effect (403). Dropped. The neurolaunch page in my search results was about human personality types and has nothing on useless boxes.
- **Primary book.** *The Illusion of Life* is not online, so animation principles are read from Wikipedia and Game Developer.
