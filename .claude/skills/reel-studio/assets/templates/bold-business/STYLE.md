# Bold business
A talking head argues one point about money, and every number on screen is built, knocked down or struck out in front of you.

**Use for** advice clips, pricing and sales points, myth against fact, any talking video with one number that matters. **Not for** calm brands, tutorials with many steps (use `motion-cards`), or a clip without a clear claim.

## What makes it this style
1. One to three words at a time, heavy capitals with a dark outline. One keyword per line in yellow.
2. Giant words pass **behind** the speaker's head.
3. The camera punches in on the stressed word, then keeps pushing slowly.
4. Every claim is an object: hours are blocks, the price is a plate resting on them. Take the blocks away and the price falls.
5. One full-frame red number per reel. Never two.
6. Red only for loss, yellow only for the point.

## Look
Key `#ffe500`, loss `#ff4230`, ink `#0a0a0a`, paper `#f6f3ea`. Captions Montserrat 900, 88-250 px. Giant words and numbers Anton, about 330-445 px. Darken your footage a little if it is bright.

## Motion signature (frames at 30 fps)
```
0      FASTER is already flying and settles over 20 f (power4.out)
29-38  FASTER skids out right, 9 f; LESS falls behind the head, lands on "less", squashes 2 f, recovers 12 f
65-106 ten blocks shove in, 9 f each, gaps shrinking; each one lifts the price plate
134    TWO slams in; eight blocks fan out 1 f apart; the plate drops 11 f and dips the frame once
165    the plate grows into the red number: width leads, height 2 f later
204    17 f flight through the zero of the number, speed carries into the next shot
```
Bed: slow push on the speaker for the whole reel, plus nods on stressed words. An impact is **one damped dip**, never a shake that alternates each frame: that makes hard edges strobe.

**Transitions:** plate becomes the scene, flight through the zero, card pushes the headline out of the top. The last word runs into frame 0, so the loop reads "Because I got faster".

**Sound:** impact on the loss, ticks that rise with the tower, snap on the knock-out, boom under the number, marker on the strike, quiet bed.

## Adapt
- **Timing:** put the second each line is spoken in `CONTENT.at`. Totals come from `rate x before / after`, so the maths stays right (2 to 14 blocks).
- **Shorter (8 s):** use the hook and the proof, then loop from the red number. **Longer:** repeat tower and number with a new claim; keep a single red slam.
- **Sample numbers are examples.** Use your own, and do not state a result you cannot show.

## With your footage
Set `video` (1080x1920) and `face` (face centre and top of the hair in your clip). Without a matte the giant words shrink and sit left, above the hair.

To put words behind the head, make a cut-out of the **same clip, same start, same length**:
1. Remove the background: CapCut, Premiere or After Effects Roto Brush, Resolve Magic Mask, or any person-segmentation tool.
2. Export with transparency (ProRes 4444).
3. Convert: `ffmpeg -i cutout.mov -an -c:v libvpx-vp9 -pix_fmt yuva420p -crf 24 -b:v 0 assets/talk-matte.webm`
4. Set `matte: 'assets/talk-matte.webm'`. Check hair edges on a giant word; a soft edge looks better than a hard, wrong one.

## Good or cheap
Good: one idea per object, numbers that add up, a pause before the slam. Cheap: every word yellow, zooms on unstressed words, emoji, invented income claims, a word covering the eyes.

Genre: direct-response talking-head business clips, as a general idiom. Not made or endorsed by any creator. Movement ideas follow `references/motion.md`, captions `references/captions.md`, sources in `references/tutorials.md`. The speaker, room and invoice are drawn samples.
