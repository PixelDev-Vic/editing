# Paper collage

A "why is it like that?" explainer told with cut paper on one big desk: halftone cut-outs, torn strips, marker arrows, and a camera that never stops.

**Use it for** history, geography, "bakit ganyan?", how a thing came to be, before/after of an object. **Not for** product demos, vlogs, urgent offers, or anything you have no facts for.
Length 14 s, loops into its own first frame. 1080x1920, 30 fps, 85.7 bpm (one bar = 84 frames = one idea).

## What makes it read as this style
1. Paper moves on twos (12 steps a second), the camera and the driving move at full rate. Stutter the camera too and it looks broken.
2. Grey halftone = the original, archive thing. Flat coloured paper = what people added. Colour carries the argument.
3. White scissor edge on cut-outs, fibre core on torn edges, straight edges only where scissors were used.
4. One light, top left: every shadow falls the same way; lifting a piece grows it and slides its shadow (`--lift`, 1 to 7).
5. One object lives through the whole film (long, short, cut, long again). Scenes are places on the desk, not slides.
6. Words sit on their own torn strips at small, different angles. Red marker only for pointing: underline, arrows, dashes.

## Look
Desk #b98d5f, mango #f4b62c, map #efe4ca, water #a5c6cb, cutting mat #1f6a5b, paper #f5efe0, ink #191512, marker #d4331b, blue #2b62b8.
Gloock 142-262 px (strips), Bowlby One (stamp, side lettering), Permanent Marker 84-95 px on screen (notes, always capitals).

## Motion signature (frames)
| Frames | Leads | Overlaps |
|---|---|---|
| 0-84 | the jeepney rolls by and never ends, already moving on 0 | last strip lands 0-8, underline 9-26, measuring line 16-47 |
| 62-104 | camera chases the nose onto the map | riders duck 63-79, roof and driver blow off 73-97, body telescopes shut 68-118 |
| 96-147 | stamp, strips 101/108 | highlighter 113-128, note 121, arrow 127-142 |
| 156-206 | drives onto the mat, strips 177/183 | dashes 178-191, scissors 182, snips 195 and 204 |
| **208-240** | **peak: the halves split and the new body pulls out of the gap**, camera rides the front | strips fly back 213, scissors put down 205-226 |
| 224-262 | camera pulls back and rolls 10 degrees | roof slaps down 250, body dips, riders pop 257-290 (uneven) |
| 262-322 | two notes, two arrows | ambient: slow pull, 4 fps paper boil |
| 318-376 | push to the back seat, answer strips 330/339 | last rider squeezes in 345, the row shuffles like a wave from 354 |
| 372-420 | drives back to the question | fresh paint slides over the word, loop closes at matching speed |

Eases: `power3.out`/`rs.enter` to land, `power2.in` to leave, `back.out(2)` only on people and paper settling, rails (speed carried through every key) for camera and transport.

## Transitions
The idea: **the cut opens the next scene**. Scissors part the object and what slides out of the gap is the answer, lettered on it. The others are camera travel across torn edges; nothing ever fades.

## Sound
`boombap` bed at -16. Paper on strips, marker on strokes, snap on each snip, tear + whoosh on the stretch, soft impact when the roof lands, one pop for the last rider.

## Adapt
- **Words:** `CONTENT`. `|` starts a new strip; strips shrink to fit, so up to about 14 letters per strip stays big. `notes` must fit one line each.
- **Your own cut-outs:** put transparent PNGs in `assets/` and set `front` / `rear` (620x640 and 460x640, nose to the right, ground at y=600). They get the halftone, white edge and shadow automatically; strong colours stay coloured. For one-off pieces: `Paper.piece(desk, await Paper.cutout('assets/me.png', { tone: 'photo', width: 500 }), { x, y, rot })`.
- **Another subject:** keep the structure (hook, where it began, the operation, the result labelled, the reason) and replace the vehicle. Move the stations `A B M A2` and the rail keys together.
- **Riders, colours, paper rate:** `riders`, `color`, `paperFps` (10 is rougher, 15 calmer).
- **Shorter:** drop one note and take 30 frames out of the 262-322 hold. **Longer:** widen that hold or the map; add one small paper event per second.
- **Facts:** the sample says what is commonly documented (surplus jeeps after the war, made longer, two facing benches). Check yours the same way; never invent a headline or a number.

Render time: about 4 minutes per draft on 2 shared cores (420 frames, large canvases). Check moments with `--still` or `--from/--to`.
X-ray will warn "hard stop" on riders and notes: that is the 12-step paper, on purpose.

**Good vs cheap:** good stutters only the paper and every object does a job in the story; cheap posterizes everything and scatters random tape. Genre: visual-journalism collage explainers, in general. Drawings and paper are original, made in code.
