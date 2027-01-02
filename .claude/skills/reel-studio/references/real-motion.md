# Real motion data: how published work actually moves

Evidence behind `motion.md` section 0. Read it when you need a typical duration, curve, stagger or overshoot, or a worked example to copy the timing of. Contents: key findings · 1 corpus · 2 duration · 3 easing · 4 overlap · 5 dead zones · 6 stagger · 7 follow-through · 8 overshoot · 9 arrivals and loops · 10 eight worked examples · 11 rules · 12 contradictions · 13 biases

Mined from 1,605 After Effects animations exported as Lottie JSON. Every number here is **measured** from keyframes unless tagged (calculated), (sourced: N) or (practitioner estimate). `[n, files]` = evidence count. Triples are p25 / **p50** / p75. `f` = frames at 30 fps. Percentiles are file-weighted: each file counts once, so one confetti file cannot outvote 400 small ones. 

## Key findings

1. **Start the next move early.** In files that never stop, the next element starts at **0.40** of the previous move's duration, and where the two overlap (75% of starts) the previous has covered only **27%** of its travel and is running at **75%** of its peak speed [1,133 starts, 112]. The common guess of "55-70% of travel" is late. Stop-and-go files use 0.66 of duration and 46% of travel [997, 139].
2. **Overlap alone is not enough: run a bed.** 74% of smooth films have at least one track moving for 70%+ of the film (drift, breathing, rotation, shape wobble). Only 4% of stop-go films do [124 vs 142 files]. Each bed track carries about **0.6%** of the film's peak energy.
3. **Limit the gap between starts.** The longest gaps (p90) between new starts are **0.47x** a typical move in smooth films and **1.73x** in stop-go films. With 600 ms moves, something new should begin every 300 ms or sooner.
4. **Never let everything land together.** When a move ends mid-film, something else is still carrying over 20% of the film's peak energy 100% of the time in smooth films, 45% in middling ones, 33% in stop-go ones.
5. **Sharper ease = earlier overlap** (calculated). To keep combined speed above 25% of peak, the next move must start by 0.91 of duration for `sine.inOut`, 0.64 for `power2.inOut`, 0.38 for `power3.out`, 0.23 for `expo.out`.
6. **Real eases are softer than web defaults.** Median entrance leg peaks at **1.7x** its average speed; only 6% reach 5x [7,419, 431]. `expo.out` is 6.9x.
7. **Do not ease every keyframe.** 81% of same-direction joins carry speed through the key instead of stopping [16,430, 568].
8. **Properties start together and end apart.** Scale and position share a start frame 91% of the time; the fade ends first in 62% of cases, at 47% of the move's length.
9. **Stagger 2-4f** (50/**117**/242 ms), about **27%** of the move's duration, with 3-4 members in flight at once [892 cascades, 240].
10. **Overshoot scale, not position.** 32% of pops from zero overshoot, by 10/**13**/26%, one swing in 74% of cases. Only 7% of position landings do.
11. **Exits are not shorter than entrances.** Median ratio is **1.0**; 29% are shorter, 26% longer [993 pairs, 205].
12. **Distance barely changes duration.** Time grows with distance to the power 0.16: ten times the distance takes about 1.45x the time. Long moves are fast moves.
13. **Use 2-3 eases per film.** Three non-linear eases cover 80% of a median film; the favourite covers 46% [741 files].

## 1. Corpus, method and trust

3,172 Lottie files found, 2,235 unique by content, 2,141 with usable animation. Removed: 167 test fixtures, 220 static or trivial, 97 recolours with identical motion, 52 not made in After Effects. **1,605 kept.**

| Group | Files | What it is | Median length |
|---|---|---|---|
| Scene, brand | 165 | Illustration, logo and UI animation shipped in products: DuckDuckGo, Signal, Expensify, Proton, Brave, Coinbase, Webex, Deriv, Google | 3.0 s (all scene) |
| Scene, community | 499 | LottieFiles uploads and player sample sets | |
| Telegram | 467 | In-app UI animation, one house style, 60 fps | 1.0 s |
| Typeface | 25 | Mobilo animated letters | 1.3 s |
| Icon sets | 296 | useAnimations, AE-Icon, Lordicon, others | 1.3 s |
| Emoji | 112 | Google Noto, Webex reactions (kept separate) | 2.0 s |
| FX | 41 | Bursts and elements (excluded from averages) | 1.3 s |

"Core" below = scene + Telegram + typeface, **1,156 files**. The corpus has about 68,000 significant moves.

**Definitions.** A *leg* is one keyframe pair. A *move* is an unbroken run of legs on one property. *Starts* within 34 ms count as one beat. "Still" means total visible motion under about 8 px/s on a 1080x1920 frame. "Smooth" = zero still frames and under 5% near-still; "stop-go" = over 25% still, both among core files of 1 s+ with 3+ beats (587 files: 124 smooth, 321 middle, 142 stop-go).

**Parser checks.** Three files were checked by hand against raw JSON: `TwitterHeartButton.json` (keys at frames 43/54/70/91 at 60 fps give legs of 183/267/350 ms and a 23% overshoot), `PinJump.json` (167 + 233 ms, handles match), iosched `3.json` (500 ms, .84,0,.16,1). All matched. Property values were also compared with the lottie-web player at 10 frames each: 91 files, 8,165 values, 0 mismatches, including 31 files picked for nested, stretched or time-remapped comps.

**Sensitivity.** An over-broad filter first dropped the lottie-ios samples, 69 of which are bug-report attachments. Restoring them barely moved anything (stagger 120 to 117 ms, overlap 69% to 68%, scale overshoot 30% to 32%). The largest shift was the stop-go gap ratio, 1.48 to 1.73. The separation holds in each group: start gaps of 0.51x against 3.0x in brand files and only 0.41x against 0.69x in Telegram, where beds separate the two better (96% against 12% of files). Changing the stillness threshold 20-fold moved the share of zero-still files only from 54% to 46%.

## 2. Duration

Whole moves, core files, ms (frames at 30 fps for the median):

| Property | Entrance | On-screen | Exit | n |
|---|---|---|---|---|
| Position | 333/**500**/983 (15f) | 360/**667**/1368 (20f) | 300/**497**/892 (15f) | 7,852 |
| Scale | 200/**367**/650 (11f) | 333/**500**/1000 (15f) | 167/**333**/500 (10f) | 4,686 |
| Rotation | 368/**600**/1033 (18f) | 416/**780**/1667 (23f) | 281/**500**/1000 (15f) | 2,877 |
| Opacity | 67/**200**/371 (6f) | 375/**667**/1000 (20f) | 83/**167**/334 (5f) | 3,899 |
| Trim (draw-on) | 220/**347**/750 (10f) | 261/**378**/750 (11f) | 210/**346**/680 (10f) | 3,613 |
| Path morph | 183/**333**/533 (10f) | 233/**417**/761 (13f) | 117/**240**/500 (7f) | 6,042 |

Single legs are shorter: position 167/**317**/567, scale 150/**200**/367, rotation 167/**317**/750, trim 167/**250**/517. Most moves are two or more legs.

By maker, entrance medians: brand scale 333 ms and position 580 ms; Telegram scale 265 ms and position 417 ms. Transform moves in 60 fps files run 267/**467**/833 ms, against 400/**708**/1467 ms in 24-30 fps files. UI work is quicker than illustration.

**Distance to duration** (core, 5,861 moves, Spearman 0.57), scaled to 1080x1920:

| Travel | Duration ms | Median peak speed |
|---|---|---|
| 33-110 px | 200/**333**/583 | 460 px/s |
| 110-265 px | 267/**433**/780 | 990 px/s |
| 265-660 px | 333/**500**/800 | 2,390 px/s |
| 660-1540 px | 400/**667**/1000 | 3,250 px/s |
| over 1540 px | 467/**754**/1467 | 6,150 px/s |

Working formula: `ms = 450 * (px / 220) ^ 0.16`. Use 350 as the base for UI snap, 550 for illustration.

## 3. Easing

Share of legs by family (core unless noted, opacity excluded except in its own row):

| | Linear | Easy ease (.33,0,.67,1) | Other symmetric | Asymmetric, long landing | Ease-out | Ease-in | Long wind-up | Other |
|---|---|---|---|---|---|---|---|---|
| Entrance | 28% | 19% | 9% | 14% | 16% | 5% | 5% | 4% |
| On-screen | 22% | 23% | 15% | 15% | 11% | 6% | 5% | 2% |
| Exit | 28% | 18% | 12% | 11% | 10% | 12% | 6% | 2% |
| Opacity | **55%** | 18% | 12% | 5% | 4% | 3% | 2% | 0% |
| Telegram only | 14% | 24% | 15% | **18%** | 15% | 7% | 6% | 2% |
| Brand only | 28% | 20% | 18% (13% extreme) | 10% | 9% | 6% | 2% | 7% |
| Icon sets | 7% | 16% | 23% | 12% | 25% | 9% | 4% | 3% |

(Core [76,582 legs, 1,138 files].) Of non-linear entrance legs, about 40% are symmetric, 42% favour the landing, 14% favour the wind-up. Much of the linear share is particles, continuous drift and untouched default keys in community files, so Telegram's 14% is a better target than 28%.

Clusters of non-linear legs (k-means on curve shape; the bezier is a real curve from the centre of the cluster). t50 and t90 are the fraction of time at which 50% and 90% of travel is done:

| Role | Share | Bezier | t50 / t90 | Peak vs average | ms |
|---|---|---|---|---|---|
| Entrance, first leg [4,161, 471] | 34% | .33,0,.67,1 | .50/.81 | 1.5x | 167/**292**/467 |
| | 23% | .23,0,.44,1 | .38/.71 | 1.8x | 183/**267**/583 |
| | 16% | .17,0,.2,1 (often .33,0,0,1) | .27/.61 | 2.5x | 250/**400**/750 |
| | 11% | .54,0,.83,.83 (into an overshoot) | .69/.93 | 1.7x | 183/**300**/480 |
| | 8% | .22,1,.36,1 | .14/.38 | 4.5x | 240/**300**/680 |
| | 7% | .67,0,.3,1 | .49/.70 | 3.2x | 200/**347**/570 |
| Landing leg [7,313, 826] | 46% | .33,0,.67,1 | .50/.81 | 1.5x | 167/**283**/500 |
| | 19% | .3,0,.4,1 | .39/.70 | 1.9x | 200/**333**/667 |
| | 13% | .23,0,.19,1 | .29/.61 | 2.6x | 250/**400**/867 |
| | 3% | .34,1.56,.64,1 (back-out) | .13/.30 | 4.5x | 294/**300**/467 |
| Exit, last leg [1,064, 219] | 38% | .33,0,.67,1 | .50/.81 | 1.5x | 167/**280**/500 |
| | 22% | .33,0,.83,.83 | .61/.92 | 1.3x | 167/**224**/369 |
| | 15% | .35,.26,.42,1 (after anticipation) | .36/.68 | 1.8x | 167/**283**/333 |
| | 10% | .66,0,.83,.83 | .72/.94 | 2.0x | 176/**305**/410 |
| | 7% | .9,0,.83,.83 | .81/.95 | 3.2x | 131/**400**/417 |
| Draw-on [2,280, 337] | 38% | .33,0,.67,1 | .50/.81 | 1.5x | 183/**280**/500 |
| | 32% | .17,0,.4,1 | .34/.69 | 1.8x | 200/**400**/640 |
| | 11% | .58,0,.37,1 | .48/.71 | 2.5x | 319/**500**/717 |

**Deceleration strength.** Brand work is two-humped: most legs are soft (1.5x) but 29% peak at 4x or more, mostly symmetric extremes like .84,0,.16,1. (24-33% whichever source is left out; concentrated in Proton and Google I/O files.) Telegram sits in the middle and only 5% of its legs reach 4x. 39% of non-linear final exit legs leave at speed; the rest ease to a stop. Speed falls below 20% of its peak at 0.95 of the duration for easy ease, 0.65 for .2,0,.2,1, 0.47 for .33,0,0,1 and 0.23 for `expo.out` (calculated): the visible move is over long before the tween is.

GSAP equivalents (calculated): easy ease is `sine.inOut`, not `power2.inOut`. For AE curves use `CustomEase.create("land","M0,0 C.23,0 .19,1 1,1")`.

## 4. Overlap: why it never stops

Each new start compared with the move that started before it:

| | Offset ms | Offset / previous duration | Overlapping | Travel done by previous* | Previous speed, % of peak* |
|---|---|---|---|---|---|
| Core, all [6,850, 870] | 83/**167**/433 | .22/**.50**/1.0 | 68% | 14/**35**/64% | 18/**62**/97% |
| Smooth films [1,133, 112] | 83/**183**/400 | .18/**.40**/1.0 | 75% | 10/**27**/58% | 23/**75**/100% |
| Stop-go films [997, 139] | 96/**183**/667 | .28/**.66**/1.5 | 59% | 21/**46**/70% | 12/**55**/97% |
| Same kind of move (siblings) [1,896, 377] | 67/**117**/261 | .14/**.30**/.83 | 79% | 9/**24**/50% | 21/**69**/100% |
| Different move (handoff) [4,954, 822] | 83/**183**/450 | .25/**.50**/1.03 | 67% | 15/**37**/67% | 18/**59**/97% |
| Telegram [1,678, 330] | 67/**117**/250 | .22/**.40**/.86 | 77% | 16/**35**/61% | 15/**57**/88% |
| Brand [1,307, 143] | 167/**333**/838 | .38/**1.0**/1.5 | 49% | 16/**48**/72% | 22/**65**/100% |

*Only among starts that overlap.

In 45% of overlapping starts the previous move is still *accelerating*. The eye is handed to the next element before the first has peaked. Half of brand beats do not overlap the previous beat at all, yet something is already moving at 61% of them: beds and long moves fill the hole.

**Around an overshoot**, the next element starts before the first hit in 49% of cases, between the hit and the top of the overshoot in 21%, during the settle in 15%, afterwards in 15% [1,140, 276]. Do not wait for the settle.

**Latest safe start** (calculated: equal moves repeated at a fixed offset, speeds of both elements added, as a fraction of duration). Smooth films hold a floor of about 25% of peak energy, so use the middle column:

| Ease | Floor 10% | **Floor 25%** | Floor 50% |
|---|---|---|---|
| sine.inOut / easy ease | .96 | **.91** | .83 |
| power1.out | .90 | **.75** | .50 |
| power2.inOut | .77 | **.64** | .50 |
| power2.out | .68 | **.50** | .35 |
| power3.inOut | .63 | **.50** | .37 |
| .33,0,0,1 | .62 | **.43** | .31 |
| power3.out | .53 | **.38** | .26 |
| power4.out | .43 | **.30** | .21 |
| expo.out | .34 | **.23** | .15 |

These are limits, not targets. Real work starts at 0.4 even with soft eases.

## 5. Dead zones

| | Brand | Community | Telegram | Icon sets | Emoji |
|---|---|---|---|---|---|
| Files with zero still frames between first and last motion | 39% | 58% | 54% | 30% | 53% |
| Files with a stop over 200 ms | 46% | 27% | 32% | 49% | 28% |
| Longest inner stop, p50/p75/p90 ms | 125/679/1042 | 0/250/900 | 0/383/983 | - | - |
| Layers moving at once, median | 4 | 3 | 3 | 2 | 7 |

What separates smooth from stop-go. Rows marked (d) partly follow from the definition, so read them as the mechanism, not as independent proof:

| | Smooth (124) | Middle (321) | Stop-go (142) |
|---|---|---|---|
| Has a bed track (d) | 74% | 46% | 4% |
| Typical move length | **733 ms** | 500 ms | 333 ms |
| Longest start gaps / typical move | **0.47** | 0.91 | 1.73 |
| Beats per second | 3.0 | 3.1 | 2.0 |
| Visible layers | 12 | 7 | 5 |
| Layers moving at once | 8 | 4 | 1 |
| Something else above 20% of peak energy when a move lands (d) | 100% | 45% | 33% |
| Energy floor, p10 as share of p95 (d) | 25% | 1% | 0% |

Smooth films do not have *more* beats than middling ones. They have *longer* moves, more of them in flight, and a bed underneath. They also have more layers on screen, so part of the gap is simply richer scenes. Bed tracks are mostly position, path wobble, rotation and scale, with a median speed near 180 px/s on 1080x1920 (brand scenes only ~27 px/s).

75% of films are already moving on frame 0, and 20% of all moves begin within the first 70 ms [603 files].

## 6. Stagger

Cascades with 3+ distinct start times:

| | Offset ms, p10/25/**50**/75/90 | Offset / duration | In flight | First to last start |
|---|---|---|---|---|
| Core [892, 240] | 33/50/**117**/242/400 | .11/**.27**/.50 | 3.8 | 167/**400**/768 |
| Core, 4+ members [519, 151] | 33/42/**83**/183/350 | .09/**.20**/.45 | 5 | 267/**534**/1048 |
| Telegram [327, 58] | 17/33/**83**/228/333 | .08/**.18**/.47 | 5.5 | 100/**250**/550 |
| Brand [93, 35] | 65/83/**167**/366/563 | .18/**.35**/.57 | 2.9 | 314/**600**/1300 |
| Icon sets [163, 69] | 67/100/**117**/142/200 | .19/**.25**/.40 | 4 | 313/**667**/983 |

In 30 fps frames: 1f 19%, 2f 21%, 3f 9%, 4f 11%. 45% of cascades are evenly spaced; the median variation in spacing is 20% (brand 33%). 48% of sibling sets are not staggered at all.

## 7. Layer-internal offsets and follow-through

| Entrance pair | Same start frame | Ends first | Duration ratio |
|---|---|---|---|
| Opacity with position [244, 69] | 80% | Opacity 62% | .17/**.47**/1.0 |
| Opacity with scale [201, 53] | 75% | Opacity 55% | .39/**.68**/1.0 |
| Scale with position [609, 124] | 91% | Scale 43% | .30/**1.0**/1.0 |
| Position with rotation [596, 78] | 89% | Position 20% | 1.0 |

On exits it flips: when starts differ, movement goes first (median 82 ms earlier), and the two end together 74% of the time, with the fade at 0.56 of the length [64, 29].

**Parent to child** [1,274, 218]: same frame 59%, child later 29%, child earlier 12%. When later, the lag is **208 ms**, or 22% of the parent's duration (Telegram 133 ms, 17%). Child duration equals parent duration. Follow-through is a shifted copy, not a slower one.

## 8. Overshoot, anticipation, pulses

| Core | Overshoots | Size | Time to target | Settle | 1 / 2 / 3+ swings |
|---|---|---|---|---|---|
| Scale pop from 0 [1,078, 230] | 32% | 10/**13**/26% | 111/**172**/271 | 170/**259**/413 | 74/16/10% |
| Position landing [6,017, 568] | 7% | 7/**13**/23% | 130/**219**/400 | 195/**258**/415 | 80/16/4% |
| Rotation landing [2,089, 371] | 14% | 7/**18**/31% | 131/**210**/358 | 213/**363**/588 | 61/22/17% |

Telegram uses it more on position (11%) and rotation (25%); brand work almost never (2% each). Brand scale pops overshoot 25% of the time, but only 11% without one package (Webex). Each later swing is 28/**50**/80% of the one before [408]. Overshooting scale entrances last 500 ms against 333 ms without.

**Anticipation** is an exit device: 17% of scale exits first grow 10/**13**/42% over **167 ms**, a third of the exit (13% of exits without the Webex package, which uses it throughout). Only 3% of position and 4% of rotation moves anticipate.

**Pulses:** scale 10/**20**/75 points, out 183 ms, back 217 ms; rotation 7/**15**/36 degrees at 320/400 ms. Out and back are about equal.

**Squash and stretch** (x and y moving in opposite directions) appears in 21% of files, 31% in Telegram. Curved position paths: only 12% of legs.

## 9. How elements arrive, and how loops close

First reveals [766 files]: draw-on 23%, hard cut then move 12%, plain fade 12%, morph 11%, scale-up 10%, slide 7%, **fade plus slide 4%** (brand 9%).

Loops [187 seamless files]: 60% of tracks are at rest on both sides of the seam, 27% on one side, 13% run straight through. Of those, 79% match speed within 25%. Hero moves hand over at rest; only beds cross the seam, so beds must be linear or speed-matched.

## 10. Eight worked examples (movement only)

**A. `9squares_AlBoardman.json`, 5.9 s: bed plus cascade.**
- 0 to end: 18 rings breathe 90 to 100% scale, 583 ms each way, (.1,0,.2,1), one frame apart. Starts before frame 0, runs past the end.
- 440-2280: nine mirrored pairs slide out, 1560 ms each, (.33,0,.04,1), 40 ms apart, just 2.6% of duration. All nine are in flight together; the first travels furthest.
- 800-2000: the two parent groups drift apart underneath.
- 2280-4240: a two-second "hold" alive only through the breathing.
- 4240-5240: everything converges at once in 1000 ms, (.17,0,.04,1).

**B. `MotionCorpse_Jrcanest.json`, 3.4 s: handoff at peak speed.**
- Runs on a 250 ms grid. Accelerating legs (.83-1,0,.83,.83) of 458-500 ms end exactly where the next piece fires off a decelerating leg (0,0,0,1).
- 1500-2000: a circle drops, accelerating all the way. At 2000 it "hits" and four layers burst out together for 750 ms.
- 3083-3375: pieces gather for the loop, 42 ms apart, (.81,0,.67,1). A circle is still accelerating on the last frame, so motion passes *through* the cut point.

**C. `14595-thumbs-up.json`, 3.0 s: near-simultaneous parts.**
- 33-383: cuff, hand and thumb scale up over 300-350 ms, starting within 17 ms. Rotation overshoots by 30%, then settles in 300 ms, (.24,0,.08,1).
- 100-416: streak lines during the rise, not after it.
- To 1016: the hand keeps drifting for 333 ms after rotation has settled, covering the first two sparkles (550, 883, then 983, 1116).
- 1666: exit winds up for 217 ms, swings, and scales to zero from 1883.

**D. `personal_insight.json`, 6.3 s: explainer card (closest to a Reel).**
- 0-1000: frame draws on (.51,0,.5,1) while its parent rises and scales 80 to 100% in 933 ms.
- 533: face strokes start with the frame at 53% of its time. 833: icon pops in 333 ms, settles in 167. Its key is at 110%, and the curve handles push the real peak to 113%.
- 1133, 1633, 2133: a card pops every 500 ms. The first two cards' contents start drawing 333 ms later, *as the pop peaks*; bars are 33 ms apart.
- 2800-3633: a slow breath on the parent holds the pause.
- 3833, 4333, 4833: exits in reverse, each with a 167 ms grow to 113% and a 333 ms shrink. The frame un-draws last.

**E. `passcode_lock.json`, 1.2 s: chained legs with changing eases.**
- Body: 83/200/117/117/117 ms, (.32,0,.3,1), (.5,0,.4,1), (.68,0,.72,1), (.28,0,.7,1). Rotation starts 33 ms after scale and position; the shackle's legs are 17 ms out of step with the body's.
- 333: impact lines, tail 33 ms behind head. 633: the next state starts on the exact frame the first settles.

**F. Mobilo `F.json`, 1.1 s at 25 fps: layered type.**
- 0-640: the letter rises in 200/240/200 ms legs with a 37% overshoot.
- Colour layers follow one frame (40 ms) apart. Strokes draw on with the tail 120 ms behind the head.
- 200: the second arm starts as the letter reaches its first peak.

**G. `trophy.json`, 2.0 s: bottom-up build.**
- Parts start at 0, 166, 266, 367, 467, 567. From the third part on, each starts 100 ms after the last, when that one is 43-60% of the way through its first rise. Every part overshoots and settles in 100-300 ms.
- 467-800: six stars burst at 33-100 ms intervals, 534 ms each. Each fade starts 234 ms after its star moves, so the burst outlasts the build by about 470 ms.

**H. `tile_grid_loading_animation.json`, 2.0 s: diagonal wave.**
- 25 tiles grow in nine diagonals, 83 ms apart, 500 ms each, easy ease: offset 17% of duration, six diagonals in flight.
- The shrinking wave starts 1000 ms after the growing one, while the last diagonals are still moving. The loop seam cuts through moving tiles.

## 11. Rules with numbers

| # | Rule | Evidence |
|---|---|---|
| 1 | Next start at 0.25-0.5 of the previous duration, never after the "floor 25%" time for that ease. | 1,133 starts; table in section 4 |
| 2 | At that moment the previous element should be above 50% of its peak speed. | Smooth median 75% |
| 3 | No gap between starts longer than half a typical move. | 0.47 vs 1.73 |
| 4 | One or more beds from first to last frame: 20-180 px/s drift, or 90-100% breathing. Keep each near 1% of hero energy. | 74% vs 4% of films |
| 5 | On every landing, check something else is above 20% of peak energy. | 100% vs 33% |
| 6 | To smooth a choppy film, lengthen moves (333 to 700 ms) and aim for about 3 starts per second. | 733 vs 333 ms; 3.0 vs 2.0 |
| 7 | Stagger 2-4f or 0.2-0.3 of duration; all starts inside 250-800 ms; 3-5 in flight. Use 1f for 6+ small items. | 892 cascades |
| 8 | Start scale, position, rotation and opacity on one frame. End the fade at 30-50% of the move. | 609 and 244 pairs |
| 9 | On a multi-key path, ease only the ends. Reserve full stops for reversals and holds. | 81% carry through |
| 10 | Pop: 0 to 113% in 170-330 ms, settle in 170-260 ms, one swing. Start the next element before the top. | 1,078 pops; 70% of 1,140 next starts come by the top |
| 11 | Leave position landings clean in brand work. | 7% overshoot, brand 2% |
| 12 | For a playful scale exit, grow 10-13% for 5f, then shrink over 10f. | 17% of 742 exits; optional |
| 13 | If a child follows its parent, lag it 4-6f with the same duration. 59% simply start together. | 1,274 pairs |
| 14 | Linear fades; eased transforms. | 55% of opacity legs |

## 12. Where the data contradicts common advice

| Advice | Data |
|---|---|
| Exits at 65-75% of the entrance (sourced: 1) | Median ratio 1.0, equal in 45% of pairs. Fades are short both ways (200 ms in, 167 ms out). |
| Entrances ease out, exits ease in (sourced: 1) | Easy ease is the largest non-linear group for both. Ease-in is 12% of exit legs, though 39% of non-linear final exit legs do leave at speed. |
| Ship `expo.out` or `power3.out` for entrances | 15% of entrance legs peak at 4x or more, 6% at 5x. If you use them, overlap by 0.23-0.38. |
| At most a third of elements moving (sourced: 1) | Median share of visible layers moving: brand 50%, community 67%, Telegram 100%. Layers are not objects, so use this as "one *leader*, many quiet movers". |
| Leave 100-200 ms of stillness at the end (sourced: 1) | Median tail hold is 0 ms. Biased by loops, but 52% of core files have no still frame anywhere inside. |
| Stagger everything 50-100 ms | Right range, but 48% of sibling sets move together. |
| Everything overshoots | Two thirds of pops and 93% of slides do not. |

Agreements: 2-3f staggers, sub-500 ms cascades and about 10% overshoot are all supported.

**Which to ship.** These files are illustration and UI, not performance-tested Reels. For a Reel, take *overlap, beds, gaps and staggers* from here. Keep faster hook timings from the platform notes.

## 13. Biases

- **Heavy on UI, icons and Telegram** (29% of files, one house style). Almost no footage, kinetic type (5 files with text animators), 3D or camera moves. Motion blur is not recorded.
- **Older.** Most were exported with bodymovin 4.5-5.9.
- **Mixed skill.** Community uploads include untouched linear keys and bug reports; brand and Telegram rows are the cleaner signal.
- **Frame rate.** 60 fps files run about a third shorter, and the gap holds within scenes (549 vs 792 ms). The cause is unknown.
- **Smooth is not the same as good.** No quality or view data exists here. "Smooth" is measured stillness, which is what was asked about.
- **Energy is a model.** It assumes an element a quarter of the frame diagonal wide. 61 core files driven by expressions were left out of stillness figures.

## Mistakes and tells

| Looks amateur or generated | Fix |
|---|---|
| Each element waits for the last to finish | Move starts to 0.25-0.5 of the previous duration |
| `expo.out` everywhere with 0.5+ offsets: burst, freeze, burst | Offset 0.23, or switch to .23,0,.44,1 |
| Easy ease on every key of a path: pulsing | Ease only the ends, linear or spline through the middle |
| Frozen hold under text | Bed at 20-180 px/s, or a 0.5-1 s breath |
| Everything lands on one frame | Offset ends by 2-4f, or let a bed run through |
| Fade plus slide on every element (4% of real reveals) | Mix draw-on, morph, mask, scale and cut-then-move |
| Fade as long as the move: ghosting | Linear fade over 30-50% of it |
| Same bounce on cards, text and slides | Bounce only scale pops, and about one in three |
| Settling before the next beat starts | Start it before the overshoot peaks |
| Loop stutters at the seam | Heroes rest at the seam; beds cross it at matched speed |

## Sources

Animation files were opened, parsed and used as data. Licences are as seen in each repository or package; no artwork is reproduced here.

1. Motion design skill - LottieFiles - https://github.com/LottieFiles/motion-design-skill - [READ] - MIT; the source of the "common advice" tested in section 12.
2. lottie-android (228 files, Apache-2.0) - Airbnb - https://github.com/airbnb/lottie-android - [READ] - community samples, trophy, Mobilo typeface.
3. lottie-ios (98, Apache-2.0) - Airbnb - https://github.com/airbnb/lottie-ios - [READ] - 9squares, MotionCorpse, bug-report files.
4. lottie-web (10, MIT) and lottie-react-native (2, Apache-2.0) - Airbnb - https://github.com/airbnb/lottie-web - [READ] - lottie-web is also the reference player for verification.
5. lottie-flutter (12, MIT) - xvrh - https://github.com/xvrh/lottie-flutter - [READ] - thumbs-up, Twitter heart.
6. rlottie (48, mainly MIT) - Samsung - https://github.com/Samsung/rlottie - [READ] - tile grid.
7. Telegram for Android (305, GPL-2) - https://github.com/DrKLO/Telegram - [READ] - in-app UI animation.
8. Telegram for iOS (162, no licence file seen at root) - https://github.com/TelegramMessenger/Telegram-iOS - [READ] - in-app UI animation.
9. dotlottie-web and dotlottie-android (92, MIT) - LottieFiles - https://github.com/LottieFiles/dotlottie-web, https://github.com/LottieFiles/dotlottie-android - [READ] - community samples.
10. Product repositories - [READ] - https://github.com/duckduckgo/Android (24, Apache-2.0), https://github.com/Expensify/App (18, MIT), https://github.com/ProtonMail/WebClients (18, GPL-3), https://github.com/signalapp/Signal-Android (13, AGPL-3), https://github.com/google/iosched (10, Apache-2.0), https://github.com/brave/brave-core (6, MPL-2), https://github.com/wordpress-mobile/WordPress-Android (1, GPL-2), https://github.com/Automattic/wp-calypso (1, GPL-2).
11. npm packages - [READ] - @momentum-design/animations (Webex, 36; licence field empty), @deriv-web-design/lottie (28; none stated), @coinbase/cds-lottie-files (11; licence field empty), @iconpik/animated-orbit-atlas (47, MIT), @sk39/lottie-files (5, MIT), @datacamp/waffles-animations (1, MIT), react-native-animated-loader (1, MIT).
12. react-useanimations (204, MIT) - useAnimations - https://github.com/useAnimations/react-useanimations - [READ] - icon set.
13. AE-Icon and AE-Element (17 and 41, MIT) - OYsun - https://github.com/OYsun/AE-Icon, https://github.com/OYsun/AE-Element - [READ] - icons and FX.
14. Lordicon ui-components (23, MIT code, icons under their own licence) - https://github.com/lordicondev/ui-components - [READ] - icons.
15. google-weather-icons (22, no licence file seen) - https://github.com/mrdarrengriffin/google-weather-icons - [READ] - weather scenes.
16. Smaller collections - [READ] - https://github.com/orispok/OpenAnimationApp (9, MIT), https://github.com/achmadqomarudin/Lottie-Onboarding (6, Apache-2.0), https://github.com/SimformSolutionsPvtLtd/SSPullToRefresh (4, MIT), https://github.com/spemer/lottie-animations-json (4, MIT), https://github.com/CommunityToolkit/Lottie-Windows (2, MIT), https://github.com/timbru31/cordova-plugin-lottie-splashscreen (2, MIT), https://github.com/margelo/react-native-skottie (1, MIT).
17. Noto animated emoji (93) - Google - https://fonts.gstatic.com/s/e/notoemoji/latest/ - [READ] - emoji; CC BY 4.0 according to a third-party npm listing, not verified at source.
