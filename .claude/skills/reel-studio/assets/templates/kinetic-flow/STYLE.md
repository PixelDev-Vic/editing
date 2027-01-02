# Kinetic flow
**Essence:** three giant words, flat colour, and momentum that never touches the floor. The type is the picture.

**Use for** hooks, quotes, announcements, song or event promos, manifesto lines, intros to a talking video. **Not for** dense information, footage-led stories, or anything that should feel quiet.

## What makes it read as this style
1. One heavy condensed face (Anton), all caps, every line fitted to the same width so the stack becomes a block.
2. Flat fields of colour. Each scene has its own; no gradients, no cards, no icons.
3. Letters rise from behind an edge with 6 degrees of tilt, unevenly staggered.
4. One geometric actor (the dot) does all the connecting: it falls in, travels, grows, and becomes the next scene.
5. One peak: a single word repeated until it fills the screen, rows pulling against each other.
6. Fine grain, so flat colour does not look like a slide.

Palette: paper `#f3ead7`, ink `#171310`, hot `#ff4b1f`, deep `#1d3bff`. Two colours per scene at most. Support type: Familjen Grotesk bold, 76 px.

## Motion signature (frames)
```
A  0    line 1 readable, line 2 already halfway up, dot falling   camera push starts, runs under everything
   3    line 3 rises while line 2 is still climbing (rs.land, 24f, uneven stagger over 7f)
   19   dot winds up and travels down (rs.move 25f); colour runs through line 2 at 30 while it travels
   48   dot accelerates to fill the frame (rs.exit)
B  60   beat 4: dot is the background; type is already climbing at 59; camera eases back from 1.07; bar shoots out +2f
   77   bar sweeps down through the type (26f), the sentence rises in its wake at 88, bar stretches at 105 (32f)
C  150  beat 10, fastest frame of the push; rows arrive from both sides at full speed, then drift to the end
   169  a lean runs outward from the centre row and springs back
   195  beat 13: the lead word punches to the hot colour, its neighbours flinch 2f later; wind-up at 214
D  242  push into an exact snapshot of frame 0, so the loop is invisible
```
Long moves (18-32f) started early, over a bed. Never at rest: the slow camera carries the holds, one thing leads, the rest settle.

**Transitions:** the dot becomes the background (the idea), then a joined push. Do not add a third kind.
**Sound:** house bed, whoosh peaking on the fastest frame of each push, one impact at the word wall, one snap on the colour punch.

## Adapting
- Edit `CONTENT`. Lines auto-fit; keep hook lines at 3-9 characters, since a longer line gets smaller than its neighbours. The wall word works best at 3-7 letters.
- Shorter (5 s): drop scene B, let the dot open straight onto the wall. Longer: repeat B with new words in a new colour, entering from the direction the last scene left.
- With footage: put the clip under scene A or B at full bleed, keep type solid, and let the dot wipe back to flat colour.

**Good versus cheap:** the good one has overlap you can see in any single frame (one word landed, one arriving, one leaving). The cheap one brings each word in, waits, then brings the next.

Genre: kinetic typography. Movement ideas follow `references/motion.md`.
