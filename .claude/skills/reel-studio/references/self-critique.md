# Self-critique: how to judge your own work honestly

Read this before the first review of any render. The tools find what is broken. This page is for what is weak, and for the fact that you will want to like what you made.

## The trap
You built it, you know what it is supposed to say, and you will read that into the frames. Models also rate their own output too kindly, and scores creep up round after round while the work stays the same. So:
- **Judge the pictures, never the code.** If you have not opened the images, you have not reviewed it.
- **Worst first.** Before any praise, write the three worst moments with timestamp, place, what is wrong, and an exact fix. If you cannot find three, you are not looking.
- **Default score is 3 of 5.** A 4 or 5 needs evidence you can point at in a frame.
- **"I fixed it" is not evidence.** Re-render, re-open, compare old and new side by side. Keep the new one only if it wins.
- **Say what you could not check**: you cannot hear the mix, feel it at full speed, or see it on their phone.

## The loop
1. **Motion**: `motion-xray.mjs`. Fix every FAIL. Look at `motion-xray.png`: the green line should roll like hills, never touch the floor by accident, with one clear tallest peak.
2. **Draft**: `render.mjs --draft`, then `critic.mjs <video> --comp <folder> --loop`. Fix every FAIL.
3. **Look**, in this order, answering from the image only:

| Open | Ask |
|---|---|
| `opening.jpg` (0, 0.5, 1, 2, 3 s) | With no context, what is this about and why would I stay? What do I see first, and is it the right thing? |
| `phone-squint-grey.jpg` | Tiny, blurred, grey: is there still one dominant shape and a clear order? |
| `overview.jpg` | Does each frame look designed on its own? Do they look like one film? Any near-empty or leftover frame? |
| `safe-zones.jpg` | Anything important in the red or orange? |
| each `move-*.jpg` strip | Are the gaps between positions big, then small (eased)? Does the next thing arrive while the last is leaving? Any blank, doubled or popping frame? |
| `text-crops.png` at full size | Spelling, slivers, clipped tails, tight or loose letters, ugly line breaks, wrong font |

4. **Name the style test**: show yourself one still. Would someone who scrolls Instagram daily name the genre? If it could be any app's promo, the style is not committed enough.
5. **Remove-one test**: for each element, what is lost if it goes? If nothing, delete it.
6. Fix the top three by damage times visibility. The first three seconds count double. Then go to 1.

**Fresh eyes.** For anything that matters, and when sub-agents are allowed in the session, hand the images (not the code, not your intentions) to a fresh one with this prompt:
> You are an art director who rejects most work. You did not make this. First write down all text you can read, and what you think the video is about. Then list the 3 worst moments: timestamp, region, problem, what it costs the viewer, a fix with numbers. No praise before that. Then score the rubric with one piece of evidence each. Say "cannot tell" rather than guess.

Check each claim against the frame before acting on it. Reviewers also imagine things.

**Stop** when all gates pass and the score is 80+, or two rounds in a row fail to beat the previous version, or after four rounds. Keep the best version so far, not the latest, and tell the user what is still weak.

## Rubric (weight)
| | 1 | 3 | 5 |
|---|---|---|---|
| **Movement** (20) | slideshow: move, stop, move, stop; or everything at once | eased, but one recipe for everything | momentum passes from thing to thing and scene to scene; fast against slow; holds breathe |
| **Hook, 0-3 s** (18) | blank, logo, slow fade | topic clear by 2 s | frame 0 readable and already moving; tension or promise inside 1 s |
| **Hierarchy** (13) | three things compete | one hero, mostly | one obvious first read in every beat, survives blur |
| **Legibility** (13) | fails size, contrast or time | readable with effort | instant on a phone |
| **Art direction** (12) | template defaults | coherent but generic | one idea that belongs to this subject; a device you would remember |
| **Rhythm** (9) | dead or frantic throughout | even metronome | builds, breathes, lands on the beat |
| **Sound** (6) | late, harsh, or missing | right level, generic | each hit lands on its frame, room for silence |
| **Finish** (5) | misaligned, mixed styles | small flaws | one grid, one type scale, one texture |
| **Ending** (4) | just stops | clear call to action | pays off the hook, loops or asks for one specific thing |

Score = sum of weight x score / 5. Ship at 80+, with Movement, Hook and Legibility at 4 or more and nothing under 3. At 65-79 fix and review again. Under 65 change the idea, not the polish.
These weights are ours, and worth moving when the user's verdicts disagree with them.

## Tells: looks generated or amateur
Any of these can be right when chosen on purpose. A tell is a default nobody chose.

| Movement | Instead |
|---|---|
| Every element fades up 30 px | give each role its own entrance: mask, scale, wipe, draw, cut |
| One ease, one duration, one even stagger | curves by job, lengths by size, uneven stagger |
| A lands, stops, then B starts | B starts about 40% into A's time, while A is still clearly moving |
| Scene fades out, empty frame, next fades in | push, match or morph on the fastest frame |
| Everything drifting or bouncing | one thing leads, one carries the hold |
| Slow zoom on every shot | push, hold, punch: vary it |
| A different transition each time | hard cuts plus one signature move |
| Whoosh on every cut | sound only on moves that matter |

| Look | Instead |
|---|---|
| Purple-blue gradient, glow, glass cards | colour from the subject; flat field plus one accent |
| Cream paper + elegant serif by reflex | it is the new default; choose it only if the subject is that |
| Everything centred | strong left edge, big-small contrast, a crop |
| Headline 2x the body | 4x or more |
| Three equal rounded cards with icons | one big, two small, or one at a time full frame |
| Gradient text, emoji bullets, sparkle icons | solid type, drawn shapes, the real object |
| Fake dashboard, round made-up stats | real numbers or no chart. Never invent figures |
| "Unlock", "Elevate", "Game-changer", "It's not X, it's Y" | how this person talks |
| Decorative brackets, grids, fake code | delete |
| Grain to hide an empty idea | fix the idea first |
| Slow logo intro, "follow for more" end card | open on the best frame; end on the payoff or one specific ask |

## Taste memory
The user's notes are the best design data you will ever get. Keep `taste.md` in their project (if they use free247editor, write to `my-rules.md` instead). Read it before designing.
- One line per rule: the rule, their exact words, date, and where it applies. Example: `- Captions: pop no more than 6%. "captions too jumpy" (2027-01-01, talking head)`.
- Save the **narrowest** change that satisfied them. "Less overshoot on captions", not "no bounce".
- One note applies to this kind of video. It becomes a general rule when they say always or never, or when it comes back on another project.
- Conflict: this video's instruction beats saved rules; explicit beats inferred; newer beats older. If still unclear, render both and ask.
- Silence is not approval. When they pick between versions, log which and why.
- Taste never overrides legibility, safe zones or flash limits: explain and offer another way.
- Reference videos they love: run `study.mjs <file> --save <name>` and use the fingerprint as a target.
