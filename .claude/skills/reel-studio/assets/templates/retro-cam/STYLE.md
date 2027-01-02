# Retro camcorder
Found home video: clips live on one strip of tape, and every cut is the tape slipping past the head.

**Use for** memories, family, travel, throwbacks, band and fashion clips, "remember when" hooks over real footage. **Not for** clean product detail, small text, or data.

## What makes it read as this style
1. The picture is 360 x 640 and stays soft. Colour is blurred to a tenth of the width and shifted right; brightness stays sharp. That is what VHS does, and it does more than any RGB split.
2. Damage is small and placed: a tracking band that drifts down slowly, torn rows in the bottom 13 lines, a few dropouts. Nothing covers the whole frame.
3. A player readout that tells the truth: the timecode counts, the date belongs to the clip, the zoom marker moves with the lens.
4. Big titles from the camera's own title generator, typed letter by letter.
5. Warm light leaks that travel with the tape at the cuts only.
6. A person is holding it: small re-frames, never a shake effect.

Type: VT323 only. Titles auto-fit to 752 px, 150-218 px tall, off-white `#f4f2ea` with an ink edge `#0a0a10`. Readout 66 px. Leak `#ff8a2a`. Everything else is the footage's own colour.

## Motion signature (30 fps, 90 bpm, beat = 20 f)
| Frames from a cut | What leads | What overlaps | Curve |
|---|---|---|---|
| -13 to -8 | picture sags 3% the wrong way (anticipation) | leak starts to rise at -11 | `rs.easy` |
| -8 to 0 | picture rolls up, fastest at the cut | rows shear, blur grows with speed, title goes with it | `power2.in` |
| 0 to 20 | next clip arrives from below, overshoots, settles | leak leaves, title types from +8, its lines slide in 5 f apart | `rs.over`, `rs.land` |
| whole shot | zoom: slow start, main move, creep | a hand move (sideways, tilt, up) every 10-14 f, each begun at about 40% of the last | `sine.in`, `rs.land`, `rs.move` |

Nothing stops: the creep, the grain of the tape and the hands carry the reading holds. The last roll peaks 16 f before the loop point and ends 4 f after it, so frame 0 is still settling.

**Transitions:** the vertical-hold roll with its blanking bar, always in the same direction. The leak only colours it. No static bursts, no channel-number gags.
**Sound:** lofi bed, quiet crackle, a slow whoosh peaking on each cut, a switch click one frame after it, typing under the last title.

## Adapting
- Your clips: put files in `assets/`, set `src`, `from` and `beats`. Any size, video or photo. Vertical or centred subjects work best; `focus: [x, y]` chooses what the crop and zoom hold on to.
- Beats must add up to `data-duration` (1 beat = 0.667 s). Shorter: two shots, 4 + 5 beats, 6 s. Longer: add a shot of at least 3 beats.
- `mode: 'Rec'` swaps PLAY for a blinking red dot. `wear: 0` is clean DV, `2` is badly kept tape.
- Title legibility: move `at` (px from the top) to the calm part of each clip.
- The story needs a turn. Here: he filmed everything, he is only in this one, film him back.

**Good versus cheap:** the good one has one cause (the tape) for every distortion, and mostly leaves the picture alone. The cheap one puts scanlines, glitch and RGB split on top of sharp HD video all the time.

Warnings that stay: x-ray "hard stop" on single title letters is the typing. Contrast notes measure the fill only; titles carry an ink edge.

Genre: home-video and DV nostalgia edits, as a general idiom. The three sample clips are drawn in code.
