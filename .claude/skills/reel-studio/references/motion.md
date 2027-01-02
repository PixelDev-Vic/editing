# Motion: how things move, and why it feels smooth

Read this before choreographing anything. Contents: 0 What real work does · 1 Momentum · 2 Reading speed · 3 Overlap · 4 Curves by job · 5 How long · 6 Holds that breathe · 7 Scene changes · 8 One leader, a rhythm · 9 Weight · 10 Ben Marriott's lessons · 11 Loops · 12 Plan it: the motion score · 13 Reading the x-ray

Numbers are at 30 fps on 1080x1920. Section 0 and the maths are measured. Other taste numbers are our starting points, not laws.

## 0. What real work does (measured)
We parsed the keyframes of 1,605 published After Effects animations (brand, app, illustration and icon work, exported as Lottie) and compared the 124 that never stop with the 142 that stop and go. Full data: `real-motion.md`.

| | Never stops | Stop-and-go |
|---|---|---|
| Next move starts at this share of the previous move's length | **0.40** | 0.66 |
| How far the previous thing has travelled by then | **27%**, still at 75% of its top speed | 46% |
| Longest gaps between starts, against a typical move | **0.47x** | 1.73x |
| Has a quiet movement running under everything (a *bed*) | **74%** | 4% |
| Something else is moving when a thing lands | **100%** | 33% |
| Typical move | **0.73 s**, about 3 starts a second | 0.33 s, 2 a second |

Read that again, because it is not what instinct says. Smooth films do not have more events. They have **longer moves, started earlier, with a bed underneath**. To fix a choppy piece: lengthen the moves, pull the starts to 0.25-0.5 of the previous move, and add one bed. Nearly half the time the previous thing is still *speeding up* when the next one starts.

Also from the data: 2-3 eases cover 80% of a film. Travel distance hardly changes duration (10x the distance takes 1.45x the time), so long moves are simply fast. 75% of films are already moving on frame 0. Only 4% of first appearances are the "fade up and slide" that generated work uses for everything: real ones draw on, cut in moving, morph, scale or wipe.
Limits: these are mostly app and illustration pieces, not Reels, and "never stops" is measured stillness, not proof of quality. Take the overlap, beds and gaps from here. Keep Reel hooks faster.

## 1. The one idea: momentum is never dropped, only passed on
A beginner animates poses: thing arrives, stops, next thing arrives, stops. Each stop is a small death, and the viewer's thumb moves in the gaps. A good piece is one continuous push of energy that changes hands: the headline's landing starts the card, the card's tail starts the icon, the camera carries everything while you read, and the scene leaves on the same movement that brings the next one in.

So animate the **gaps**, not the poses. At any frame, ask: *what is carrying the energy right now, and who takes it next?* If the answer is nobody, you have a dead zone.

## 2. Think in speed, not position
Position tells you where. Speed tells you how it feels. Picture the speed graph of every move:

| Shape | Feels | Use |
|---|---|---|
| peak early, long right tail | snappy, confident | arriving |
| slow start, peak at the end | gathering, leaving | going into a cut |
| even hill | calm, mechanical when repeated | camera, slow repositioning |
| two hills with zero between | two separate events, a hitch | almost never what you want |
| two hills, valley at 20-50% of the peak | one phrase with two accents | default for flow |
| high speed then wall | crash | impacts, with a reaction |

**The classic mistake, measured.** Two 12-frame 400 px moves, each eased in and out: 84 px/frame mid-move and 1 px/frame at the joint. It limps. The same keys with speed carried through: 36-44 px/frame across the joint. Easing every keyframe is what makes work look amateur, because "ease in-out" on a middle key means "come to a full stop here". Use `RS.through(tl, el, 'x', [[0,0],[.4,400],[.8,800]])`, or one ease over the whole path. Never chain `inOut`.

Zero speed is allowed at the first entrance, at a hold you chose, and at a true change of direction. And at that last one something else should be moving.

## 3. Overlap: three layers of it
**Between things.** Start B while A is still moving, measured from where A *looks* done, not where its tween ends. An out-curve covers most of its distance early:

| Curve of the move that is running | Aim to start the next at | Latest, before the energy sags |
|---|---|---|
| `expo.out`, `rs.enter` | 20% of its time | 23-30% |
| `power3.out` | 25-35% | 38% |
| `rs.land` | 30-40% | 43-60% |
| `power3.inOut`, `rs.move` | 35-45% | 50% |
| `power2.inOut` | 40-50% | 64% |
| `rs.easy` (soft) | 40-60% | 90% |

**The sharper the curve, the earlier the hand-over.** A sharp curve spends its energy at once and then only looks busy on the timeline. Sharp curves with late starts give burst, freeze, burst.

**Between properties of one thing.** Start them together, end them apart (9 in 10 real entrances start position, scale and rotation on one frame). `RS.parts` does this:
```
sticker:  all start at 0 · opacity done at 5f (linear) · position at 14f · scale at 18f with one small swing · rotation at 24f
```
The fade is the shortest: 30-50% of the move, linear. A fade as long as the move looks like a ghost.

**Between parent and child.** The leader is the biggest or most important thing. Children start together with it or 2-6f later, travel less, and finish later. Tags, ears, underlines and shadows trail 1-2f and overshoot more than the body (body 0-3%, loose parts 8-12%). Boxes growing into cards: width first, height 3f later; closing, height first.

**Stagger.** Letters 1f, words 2-3f, rows and cards 2-4f (real work: a fifth to a third of the move's length), whole spread under about 20f, 3-5 items in flight together. Never perfectly even: `RS.stag(amount, .7)` bursts then settles (good for reading), a power above 1 builds tension.

## 4. Curves by job
Each job gets its own curve. If everything uses one, everything moves like the same robot.

| Job | Curve | Note |
|---|---|---|
| arrive | `rs.enter` (.16,1,.3,1) | 90% there in a third of the time, then glides |
| arrive, calm | `rs.enterSoft` | editorial, luxury |
| arrive with a visible glide | `rs.land` (.23,0,.19,1) | the most common strong curve in real work: a short run-up, then a long landing. Overlaps better than `rs.enter` |
| gentle everything | `rs.easy` (.33,0,.67,1) | small moves, breathing, draw-ons. Fine on the two ends of a path, never on its middle keys |
| arrive and stay alive | `RS.live(.3,.08)` | lands, then keeps gliding through the hold |
| leave | `rs.exit` (.7,0,.84,0) | accelerates. About as long as the entrance in calm work, 60-80% of it in fast Reels |
| travel on screen | `rs.move` (.65,0,.15,1) | slow wind-up, snap, long settle |
| punch | `rs.snap`, `rs.over` | overshoot belongs to *scale pops* (a third of them, by about 13%, one swing), rarely to slides (7%), almost never in brand work. Big text 0-4% |
| wind up, go | `rs.antic` | 8% back first |
| camera, drift, rotation | `none` | linear on purpose: an eased camera creates a stop |

Two or three families per piece is a style, and is what real films use. Ten is a mess, one is a template. Use the contrast: a fast piece needs one slow move, and a slow piece needs one fast one. The accent should peak at 3x the speed of what surrounds it, or nobody feels it.

## 5. How long
| Thing | In | Out |
|---|---|---|
| letter, tiny icon | 6-8f | 4-5f |
| word, badge, sticker | 8-10f | 5-6f |
| card, headline | 12-20f | 7-14f |
| full-frame hero | 16-26f | 8-16f |
| push between scenes | 16-24f total, peak on the beat | |

Distance hardly changes time: 3x the distance, about 20% longer. Light things are quick, heavy things are slow to start and slow to stop. Vary lengths: three equal moves in a row is a metronome.

**Land on the beat, do not start on it.** With an out-curve the eye reads the hit 3-4f after the start, so start 3f early. Put the fastest frame of a transition on the beat, and the whoosh's peak with it.

**Reading time** counts from when text is legible: about 2.5f per character, minimum 24f, and a hook of 2-5 words gets 0.8-1.5 s.

## 6. Holds that breathe
People need stillness to read, and a frozen frame kills the energy. So the *text* holds still and something else carries:
This is the *bed*, and it is the biggest measured difference between smooth and choppy work. It is faint: about 1% of the energy of the main move, and it runs from first frame to last.
- **Camera**: `RS.push` 2-4% scale per second, linear, one per scene, never restarted mid-scene. The workhorse.
- **Background**: 0.5-1.5 px/f, opposite the foreground.
- **One object**: float 6-10 px over 60-90f, or 0.5-1.5 degrees.
- **Texture**: grain or boil at 8-15 fps.
- **A small second event** halfway: an underline draws, an icon ticks.

Use one or two, not all. When everything floats nothing is anchored. Reading text itself stays under 1 px/f.

**A chosen stop is a tool.** Freeze 4-8f before a drop, or 9-18f after a hard hit for a punchline. Make it deliberate: arrive hard, freeze everything including camera and sound, leave sharply on a beat. Once or twice per 30 s. An accidental stop has soft edges; a chosen one has sharp ones. Tell the x-ray about it: put `data-hold="3.1-3.4"` on the root.

## 7. Scene changes: hand over speed and direction
The eye follows speed and direction. If both survive the cut, the cut disappears.
1. **Cut on the fastest frame.** A accelerates out (6-10f), B arrives at that speed and settles (14-24f).
2. **Same axis, same sign.** Left goes on going left. Zooming in goes on zooming in: A grows out, B grows in from .6. Never grow then shrink.
3. **Speed after the cut is 100-125% of the speed before.** A little faster feels like energy, slower feels like a brake.
4. **The eye lands where it already is**: B's focal point within about 200 px of A's.
5. **Something is moving in the 3 frames either side.**

`RS.handoff` does 1-3 for you: `push` (joined scenes), `cut` (content swaps at speed), `zoom`.

Other joins worth having: one element stays and repositions while everything else changes; a shape grows and becomes the next background, with new content starting 2f before it fills; match cut (same place, size and shape, new meaning); morph, moving few points and hiding the colour change in its fastest frames. One signature join plus hard cuts beats five different ones.

Exits do not replay the entrance backwards. They keep going the way the piece is going.

## 8. One leader at a time, and a rhythm
- At any moment one thing is in the fast part of its curve. The rest settle or drift at under a third of its speed. Pass the lead when the old leader falls below about 30% of its peak.
- Three or more things starting or landing on the same frame read as a slide, not a shot.
- **Phrase**: wind up (3-6f), hit (4-10f), settle (10-20f), breathe (hold). Then vary it: long, short-short, long.
- **Call and response**: A slams, its neighbours flinch 20 px 3-6f later. Response is 20-40% of the call.
- **A whole-piece shape**: open at speed, ease, build, biggest move at 60-80%, resolve. If every second is a climax, none is.
- Point the eye: the leader should be heading to where the next thing will happen.

## 9. Weight: making it feel physical
- **Anticipation**: 2-5f in the opposite direction, 3-8% of the travel, reversing without a pause. Only for things that move themselves; a pushed thing has no wind-up.
- **Arcs**: diagonal moves curve. Let x start 2-4f before y, or use MotionPath. Straight up, down or sideways stays straight.
- **Squash and stretch**: stretch along the direction at the fastest frame, squash 2f on impact, recover. Keep the area constant. Text 8% at most, hard objects barely, logos never.
- **Lean into it**: up to 10 degrees of tilt with horizontal speed, settling after the stop.
- **Impact**: arrives *without* easing out, then the world reacts: 6-8f shake decaying from 14 px, dust, a flinch. A ball that eases into the floor is a balloon.
- **Blur**: render finals with `--blur 6` when things move more than about 30 px/f, or they strobe. Skip it for stepped, collage and pixel styles.
- **Stepped motion** (8-12 poses a second) is a style for hand-made looks. Step the object, keep the camera smooth.

## 10. What we took from Ben Marriott
Read from his course pages, blog and video descriptions. We could not watch the videos, and he publishes no frame counts there, so every number in this guide is ours.
- **Presets make everything move alike.** He dropped easing plugins for 8 weeks and shaped curves by hand until the motion was custom to the scene. Here: choose the curve for the job, and make your own with `RS.bezier` when none fits.
- **Order of work**: message, then which elements carry it, then how they move. Storyboard, a few finished still frames, then an **animatic** (stills on the timeline with the sound), which he calls the most underrated step. Curves and offsets come last.
- **Week 1 of his course is the 12 principles, with anticipation and overlapping action singled out.** Not effects.
- **Transitions are either impactful or invisible.** In between is just a transition. Decide which, each time.
- **Match cuts** to join shots. **Morphs** from simple primitives and a few moving points: block them as plain blobs first.
- **Pacing sells the story.** Every keyframe is a decision, so be able to say why it is there.
- **The finish**: boil, grain, gate weave, light flicker, stepped frame rate, form shadow, texture through mattes. It is added to good movement, it does not replace it.
- **Animation serves design and story**, in that order of importance.

## 11. Loops
Match position **and** speed at the seam, or it hiccups. Story loop: the last 8-12f accelerate one way, the first 14f decelerate the same way, as if the replay were one more cut. So frame 0 must not be at rest. Periodic things: whole cycles in the duration, offset by phase, never by delay.

## 12. Plan it: the motion score
Write this before code. It takes two minutes and prevents most dead zones.
```
time    beat  leader (what, from where, curve)     supports (+f)          carrier under it      hands over to
0.00    0     word 1, up from mask, rs.enter       words 2-3 +3f, +5f     camera push 1->1.06   card, at 0.35 (word 90% landed)
0.35    -     card, from right, rs.over            shadow +2f, icon +5f   same push             underline, at 0.70
...
2.00    4     PUSH up, peak on beat 4, whoosh      -                      -                     scene 2 headline, 4f before it settles
```
Check down the "hands over to" column: every row must start before the row above has died. Check "carrier": never empty during reading. Check "leader": never two.

## 13. Reading the x-ray
`node scripts/motion-xray.mjs <folder>` samples every frame and draws who moves when.

| It says | It means | Fix |
|---|---|---|
| dead zone 1.9-2.3 s | nothing visible moved | start the next step earlier, or add a carrier |
| coasting | only the slow carrier moved for a long time | fine while reading; otherwise add an event |
| hard stop | speed went from high to zero in a frame | ease it, or give the world a reaction |
| jolt | sudden jump in speed or position | two tweens fighting, or keys without carried speed |
| low overlap, late starts | moves happen one after another | pull starts to 25-50% of the previous move |
| no bed | nothing quiet runs underneath | one `RS.push` or `RS.drift` for the whole scene |
| all at once | too many things start together | pick a leader, offset the rest |
| same ease / same duration | everything moves alike | curves by job |
| seek mismatch | frame differs depending on how you reach it | visibility or random state outside the timeline |

A clean x-ray means nothing is broken. It does not mean it is good. Then render, and look.
