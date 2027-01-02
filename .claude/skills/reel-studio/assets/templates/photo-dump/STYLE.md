# Photo dump
Prints tossed on a pile, one marker ring that never moves: every photo lands with its round thing inside it.

**Use for** trips, events, barkada recaps, month-in-photos, behind the scenes. **Not for** a single hero image, long explanations, or formal brands.

## What makes it read as this style
1. Real prints: white border, heavier foot, pen note, orange date stamp, soft shadow that tightens as the print lands.
2. The match. Each photo is cropped and placed so its spot (light, cup, yolk, ball, moon, sun) hits the same point. The pile looks messy, the eye never has to move.
3. Yellow marker ring redrawn by hand at 6 fps. It resizes to each spot and grows into sun rays at the drop.
4. Masking tape labels and fat marker type. Nothing is set in a clean sans.
5. One slow photo before the drop.
6. Captions that sound like the group chat, in Taglish or English.

Palette: desk `#f4efe2` with pale blue grid, marker `#ffe23d`, ink `#1d1433`, tape `#f7e9a8`, note blue `#26306e`. The photos bring the rest. Type: Permanent Marker (hook up to 158 px, drop up to 236, tape up to 72), Caveat 74 for notes, VT323 46 for the stamp.

## Motion signature (30 fps, 120 bpm, beat = 15 f)
| Frames | What leads | What overlaps | Curve |
|---|---|---|---|
| 0-14 | camera finishes its dive into photo 1 | hook lines swing in 6 f apart, two already readable on frame 0 | `rs.move`, `rs.over` |
| 18-59 | camera pulls back to the desk | print 2 is in the air from 42, hook swept away from 43 | `rs.move`, `power2.in` |
| 60-150 | a print every 22 f | across and down on different curves, so it arcs; lands turning and settles for 13 f; the one below is pushed 26 px; ring follows 2 f later | `rs.enterSoft`, `sine.inOut`, `rs.land` |
| 120-150 | the slow photo floats down for 30 f | push in, label changes | `rs.land`, `sine.inOut` |
| 180 | **drop:** last photo slams in, the whole pile bursts out behind it | words 6 f apart, rays at +4, camera recoils for 40 f | `power2.in`, `rs.enter`, `rs.overBig` |
| 218-270 | tape labels with the ask | photos keep drifting | `rs.enterSoft`, `rs.over` |
| 270-300 | photo 1 lands again, camera dives into it | hook lines start before the loop point | `rs.move` |

**Transitions:** the toss is the cut; the dive into photo 1 is the loop. No page turns, no zoom blur.
**Sound:** pop bed, swish and paper on throws, soft shutter on landings, one impact at the drop, tape tears.

## Adapting
- `photos` takes 5 to 14. Timing spreads itself: the fast part always ends on beat 10, the drop is always beat 12. First photo opens and closes, last is the drop, the one before is the slow moment.
- Set `spot` for each photo: the centre and radius of a face, cup, wheel, lamp. Without it the middle is used and the trick is weaker. Photos 3:4 or taller, 1100 px wide or more; photo 1 is shown at twice its size, so 1350 or more.
- With 8 or more photos the notes flash by: keep them as texture, let the tape label carry the story.
- Prints take still images (PNG, JPG, WebP). Longer reel: raise `data-duration` and move `BACK` by the same number of beats; the extra time goes to the ask.

**Good versus cheap:** the good one throws prints with weight and lands them on something. The cheap one fades a slideshow with a polaroid frame and a film-burn overlay.

Notes on prints that are covered in under 0.7 s are marked as decoration: glimpses, not reading.

Genre: Instagram photo-dump and scrapbook reels, as a general idiom. The sample photos are drawn in code.
