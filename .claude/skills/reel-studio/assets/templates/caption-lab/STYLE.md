# Caption lab
One spoken line in all ten caption presets, back to back on a neutral moving stage, so you can choose a look by watching it move.

**Use for** picking a caption preset, checking a real transcript in every look, testing an accent colour. **Not for** delivery: it is a test bench, not a style.

## How to use it
1. Put the real line in `LINE`: a plain string (timed automatically between the two `SPEAK` times) or word timings `[{text,start,end}, ...]` starting at 0. Use the hardest line of the video: the longest word, a price, a negation.
2. Cut `SHOW` down to the two or three presets you are choosing between. `TURN` is how long each one gets.
3. Render a draft and watch it at phone size with the real footage in mind. Stills hide the thing that matters, which is how chunks hand over.
4. Build the real thing with `scripts/captions.mjs --preset <name>`. Numbers and rules: `references/captions.md`.

## What the stage is for
A light shirt, a dark face and a bright window band sit behind the text on purpose. A caption that stays readable over all three stays readable on ordinary footage. Do not swap in a flat dark background: everything looks good on that.
