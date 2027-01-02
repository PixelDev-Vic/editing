# Textured shapes
**Essence:** a tiny illustrated story told in flat shapes shaded with grain, where every scene is made out of the last one.

**Use for** a charming explainer, a food, travel, event or brand story, a seasonal post, a loop people watch twice. **Not for** footage-led edits, dense information, same-hour turnarounds (each shape is drawn), or a severe brand voice.

The sample: a sun is too hot, sweats one drop, the splash becomes a glass, the glass fills with halo-halo, the swirl turns out to be the sun eating it, he cools down, and the heat creeps back in. Frame 0 already says "ang init."

## What makes it read as this style
1. Shading is stippled dots that hug the shadow side of each outline, never a smooth gradient. Light always from the top left.
2. Simple geometry with slightly hand-cut edges; grain redraws 10x a second, edges 6x.
3. Few colours (ink, cream, mango, coral, ube, pandan, mint), one field colour per scene.
4. Squash on contact, stretch at speed, arcs for anything that travels, parts that arrive late.
5. Waves everywhere quiet: rays, palm, bunting and letters repeat one swing, each a little later.
6. Small true details (nipa hut, evaporated milk can, woven mat), not stock icons.
7. Short lowercase captions that talk like a person. Bowlby One, 118-370 px.

Palette: ink `#2A1350`, cream `#FFF0D2`, mango `#FFB21E`, coral `#FF5A3C`, ube `#8A55E0`, pandan `#13836B`, mint `#8FDCC4`, hot field `#DE3F1E`.

## Motion signature (frames, 120 bpm)
```
0    panting sun, caption readable, a bead of sweat starts round the rim; his eyes follow it
43   camera lifts 34 px (anticipation), 48 drop lets go, 50-80 camera falls with it through the colour bands:
     the world smears along the move, the drop stays sharp
75   SPLASH: crown 75-85, and it is a glass by 104 (foot, stem, rim, width, tips all end apart)
78   the splash throws the letters up, each on its own arc (x / y / size / turn end 5-12f apart); 81 it shakes the bunting down
93   three layers fall on gravity, 13f apart; 130 ice; 151 scoop; 160 flan; each landing rocks glass, flags, letters
172  milk can swings in, pours, swings out as the spoon comes down in its place (200)
211  stir while the two words trade places; 224-240 camera leans in, turning and softening; the caption stays put
240  CUT on the fastest frame into the swirl, same turn; 246 a mouth opens in its eye
256-270 the swirl unwinds and is swallowed: PEAK. 272 gulp, rays burst out in the flavours' colours
304  the heat rises, he notices at 315; the edge recolours the same drawing; 358 = frame 0, still moving
```
**Transitions (the ideas):** splash becomes glass; swirl arms become the sun's rays; a liquid edge swaps palettes on an identical drawing, which closes the loop.
**Sound:** pop bed, one soft impact on the splash, pops per layer, thud on the scoop, reverse into the gulp, a rising riser into the loop.

## Adapting
- Easy: captions, palettes, `layers` (2-4, shape `bean | cube | strip`), scoop colour in `CONTENT`. Lines fit themselves; keep them under 12 characters to stay big.
- New story: keep the machine, change the drawing. `assets/grain.js` gives the look: `GK.filter` on anything that changes shape, `GK.sprite` for anything that only moves, `GK.ring` for follow-through after a hit, `GK.keys` for one property at a time. Plan three objects that share a silhouette (drop, glass, swirl, sun) before drawing anything.
- Shorter (8 s): cut milk and spoon (172-212). Longer: give the filled glass another beat. Footage: clip it inside the glass or the sun's circle.
- **Render time:** grain is the cost, and it is the blurring and blending, not the noise, so pre-drawn noise does not help. Anything that only moves is drawn once (`GK.sprite`) and copied (`GK.copy`). The 12 s draft took __TIME__ with 2 workers on a busy 4-core machine. Work on `--still` and 1-2 s slices. Keep each filter's `box` tight: area is what you pay for.
- **Strobe safety (critic.mjs must stay under 5%):** this style is bright pieces on dark, so speed turns into flashing. Few wide bands in the swirl (8, not 16), turn and unwind against each other, smear whatever the camera whips past (`smear`), and let hanging things arrive after the camera stops. Recheck after changing palette, camera or stir.
- The x-ray's "hard stop" notes here are containers growing when a child appears, not visible stops.

**Good versus cheap:** the good one shades form and lets every contact have a consequence. The cheap one puts a noise overlay on clip-art and slides it about.

Genre: textured flat-geometry illustration in motion. Craft ideas follow publicly described lessons by Ben Marriott and School of Motion (`references/motion.md` section 10, `tutorials.md`). Not affiliated; drawing, character and story are original.
