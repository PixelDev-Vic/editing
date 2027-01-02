# Motion cards
Three cards stay on screen for the whole reel and rearrange themselves into every explanation, so nothing ever just appears.

**Use for** explainers, steps, comparisons, money or process topics, captions for a talking video. Works full frame or as a transparent layer over footage. **Not for** hype, pure mood pieces, or more than three points per scene.

## What makes it this style
1. One deck: dark, coral and green. The same three cards play all scenes.
2. Each colour keeps its meaning: here green is always savings, coral always spending.
3. Words change hands inside a card while it resizes, hidden by the card's own edge.
4. The video is a fourth card: full frame, window, circle, small portrait, full frame.
5. Flat colour, big round corners, one hand-drawn mark per scene. No gradients, no glass.

## Look
Ink `#10241c`, coral `#ff6a45`, green `#35c774`, ground `#dfe9df` with a dot grid, white title tab. Bricolage Grotesque 800, statement about 120 px, rows 96, values 78-84, small labels 38-54. Caveat 700 for the one handwritten note (it has no peso sign).

## Motion signature (frames at 30 fps)
```
beat -5  the lead card leaves; the others follow on the spoken beat, or 3 f apart
+0       x 21 f, width 20 f, y 25 f, height 24 f: together at the start, apart at the end
+0-10    tilt up to 11 degrees, then 21 f back with a small overshoot
+6       old words out through the top edge, new words up from the bottom edge, 18 f
+14      the scene's own second beat: ring, badges, counter, arrows
```
Bed: cards float a few pixels on their own clocks, the floor drifts by exactly one dot, the speaker frame breathes. All of them close with the loop.

**Transitions:** every one is the same idea, the deck rearranging. The last move is cut at the seam and finished on frame 0 at the same speed.

**Sound:** airy swish per rearrangement, pop per row, marker on the ring, tick per arrow, soft ding on the winning number, lofi bed.

## Scene types (`CONTENT.scenes`, any order, repeat or drop)
| type | holds |
|---|---|
| `statement` | up to 3 lines, `mark` = the word to circle |
| `list` | 1-3 items and a handwritten `note`; spare cards hide behind the last row |
| `compare` | a head and two columns; fill height follows the real numbers |
| `diagram` | one source, two targets with arrows |

Open with a `statement`: `compare` counts up from zero, so frame 0 would read ₱0. `at` = second the sentence starts, `beats` = when each part is said. Long words shrink to fit; keep labels under about 16 characters. Give each scene 2 s or more.

## Adapt
- **Shorter:** statement and compare, 5 s. **Longer:** add scenes and raise `data-duration`.
- **With footage:** `stage: 'speaker'`, set `video` and `face`. **No person:** `stage: 'plain'`.
- **Over someone's edit:** `stage: 'overlay'`, render with `--out cards.mov` (transparent ProRes) and lay it on top. Cards stay in the lower part. The sound effects are in the file; mute them if the edit has its own.

## Good or cheap
Good: numbers that add up between scenes, colours that keep their meaning. Cheap: a new card for every sentence, a fourth colour, counting up a number that has no meaning, icons beside every word.

Genre: clean explainer cards around a speaker, as a general idiom. Not made or endorsed by any creator. Movement ideas follow `references/motion.md` and `references/real-motion.md`, sources in `references/tutorials.md`. The speaker is a drawn stand-in and the payday budget is an invented example, not financial advice.
