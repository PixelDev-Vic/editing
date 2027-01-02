# Logo sting
**Essence:** a line runs in, winds itself into a ball, and the ball jumps into being your mark; what it leaves on the floor becomes your name.

**Use for** a 4 s intro bumper, an outro over any other style, a channel ident, a lower-key brand close on a transparent overlay. **Not for** the first seconds of a hook-led Reel (nobody waits for a logo: put it at the end, or under 1.5 s), or marks made of many thin lines.

## What makes it read as this style
1. One continuous body of liquid: line, ball, puddle, bar, letters, dot. Nothing fades in, everything comes out of the last thing.
2. Flat colour with grain-stipple shading that follows the outline, even while it morphs.
3. A real jump: gathers (28-37), stretches off the floor (42), turns in the air, settles late.
4. Letters pushed up through a melting edge, centre first.
5. The last accent is tiny: the dot hops over the whole word, each letter dips as it passes, and it lands as the full stop.
6. Two colours plus one accent on a solid field.

Palette: field `#0E5548`, mark `#FFB21E` (shade `#E8641C`, light `#FFE28A`), accent `#F04A2C`, type `#FFF0D2`. Type: Bricolage Grotesque 800, fitted to 748 px; tagline 600 at 54 px.

## Motion signature (frames)
```
0    line already 37% drawn, looping up the right side      bed: slow push 1.00 to 1.03 under everything
     tail chases the line (power2.in), swallowed at 31
17   ball swells inside the spiral (rs.over)                 line gets fatter as it gets shorter
28   ball sinks and flattens (anticipation)                  33 the floor puddle starts under it
37   JUMP: stretch, liquid neck thins and lets go at 49      39 outline morphs (rs.land 19f), 38-66 one turn
43   letters rise from the spreading bar, centre first       y / stretch / width / turn end 4-9f apart
50   details of the mark pop, 4f apart                       54-72 the liquid hardens, edges go crisp
60   bar drains to the left into a dot                       75 dot takes off
81   tagline rises behind a mask                             78-92 letters dip under the flying dot
94   dot lands: the word and the mark nod                    94-120 living hold: 2-5 px breathing, grain redraws
```
**Transition idea:** the jump. Ball and name are one liquid until the neck snaps, so the mark hands the word its energy.
**Sound:** airy whoosh on the draw, pop-down as the line is swallowed, whoosh then pop-up on the jump, soft impact plus chime when the dot lands. No music bed: it has to sit on any track.

## Adapting
- `mark.outline`: one closed path, any size. Inner shapes go in `details`, drawn on top; never cut holes in the outline. `mark: null` makes a badge with the first letter.
- `word`: 3-14 characters, accents and two words are fine. `stop: false` lets the dot drop out of frame instead of ending the name. `tagline: ''` removes the line.
- Overlay: `colour.bg: null`, then `render.mjs <dir> --out sting.mov` (ProRes 4444, tested over footage). Detail colour `'bg'` then falls back to a dark green: set a hex of your own.
- Longer hold: raise `data-duration`; the breathing is periodic and never runs out. Tagline over 4 words: use 5 s. Shorter: render `--from 0.5`.

**Good versus cheap:** the good one has one cause after another. The cheap one scales the logo up with a bounce, then fades the name in.

Genre: liquid and morphing logo reveals. Craft ideas follow publicly described lessons by Ben Marriott (morphs with few points, anticipation, follow-through, block a liquid transition as simple blobs; see `references/motion.md` section 10). Not affiliated; no artwork copied.
