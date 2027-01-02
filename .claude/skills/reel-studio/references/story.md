# Story first: from a voice-over or script to a film

Read this when the user sends a voice recording, a script or a story and wants it animated. The mistake is to pick a style and pour the words in. The story picks the style. Contents: 1 Get the words · 2 Read the story · 3 One idea · 4 Style from story · 5 Shot list · 6 Words on screen · 7 Handling truth · 8 Building it · 9 Checks

## 1. Get the words, exactly
- Word timings come from the user's own setup when there is one. In a free247editor project: `node tools/transcribe.mjs <file>` (Groq, or `--local`). Otherwise `pip install faster-whisper` locally, or a transcript they paste.
- **Keys stay on the user's computer.** Never ask for a key in chat, never print it, never write it into a project, a repo or a log. If the only route is to store a key online, say so plainly and let them choose first.
- Speech-to-text gets spelling wrong in Filipino. Correct it from meaning (`versyon` to `bersyon`, `pukuntahan` to `pupuntahan`, `nang` or `ng`), and check names, places, prices and dates.
- Snap the first word after each pause to the real end of the silence (`ffmpeg -af silencedetect=n=-38dB:d=0.18`). Transcribers place it up to 0.4 s late.
- The pauses are the most useful thing in the file. Each one is a scene change, a look, or a beat of dark.

## 2. Read the story before designing
Write one line for each:
| Ask | Example: an urban legend narration |
|---|---|
| What is it about, underneath? | not a ghost: our fear of what we cannot see |
| Where does it turn? | "but there is no solid evidence", then "and not only here" |
| What is the last thought? | a question, so the film must end open |
| What is the one image nobody would forget? | headlights finding a figure, then not |
| Where is it quiet, where is it loud? | quiet: the vanishing. loud: the name |
| Who is it for, and what could hurt someone? | real places and deaths: respectful, no gore |

## 3. One idea that can carry every shot
Say it in one sentence, with a physical cause for the movement: "One night drive, and the headlights are the only light." A good idea answers four questions at once: what moves (the car), what lights the words (the beam), how scenes change (driving through, whipping past, rising above), and how it ends (the lights go off). If a shot does not fit the sentence, change the shot, not the sentence.

## 4. Style from story
Start from feeling and subject, then bend the nearest style. These are starting points, not rules.

| The story feels like | Light and colour | Movement | Words | Nearest |
|---|---|---|---|---|
| mystery, legend, true crime | one light source in the dark, one warm colour | steady travel, things appear and are lost | lit as they are spoken, sharp old serif | custom; `cinema-sub`, `typewriter` captions |
| history, "why is it like this" | paper, maps, print colours | cut-outs, camera across a desk | torn labels, newspaper serif | `paper-collage` |
| money, advice, hot take | flat loud colour, face in front | hard hits, counters, objects with weight | huge condensed, one colour word | `bold-business`, `motion-cards` |
| product or app | clean field, the product is the colour | one object morphs through its uses | large calm sans | `product-launch` |
| folk tale, food, childhood | warm textured shapes | squash, arcs, one shape becomes the next | round, hand-set | `textured-shapes` |
| street, sport, drop, event | paper, ink, one spot colour | beat-locked, type as tall as the frame | heavy grotesk | `street-brutalist`, `kinetic-flow` |
| memory, family, travel | the user's own photos and clips, film colour | slow drift, a hand placing things | handwriting, date stamps | `photo-dump`, `retro-cam` |
| calm, faith, grief, luxury | one soft light, lots of empty space | long moves, few of them | small, unhurried | quiet version of any of these |

Two honest tests: would this look fit a different script just as well? Then it is not chosen yet. Could the viewer guess the mood with the sound off? If not, the light and colour are not doing their job.

## 5. Shot list
- One row per phrase: time, words, picture, **what carries the movement into the next row**. The last column is the one that makes it flow (`motion.md` section 12).
- A narration of 45-60 s wants 5-7 places and one unbroken idea of movement, not 16 scenes. Change the viewpoint when the story changes level: inside, outside, above, back inside.
- Show what the words do not say. If the voice says she vanished, show the seat, not a figure fading.
- Give the strongest picture to the turn and to the name, not to the first line only. Put the biggest change at 60-80%.
- End so that frame 0 is the natural next frame.

## 6. Words on screen
Every word is readable with the sound off, in one fixed zone, so eyes know where to go. The unlit words of a phrase may already be there, dim, and light up as they are said. One large word per phrase at most. Turn one or two phrases into objects of the world: a street sign, a shop front, a title the figure stands in. When words become an object, do not caption them as well.

## 7. Truth
Legends are told as legends ("raw", "may nagsasabing"): keep those words, they are honest. Never build fake newspaper pages, photos, dates, police papers or quotes to make a story look proven. Dots on a map that stand for "many places" are illustrative: do not label them. Real victims, real addresses and living people need care, and usually less detail.

## 8. Building it
- Long films: one shared clock file, one file per place, one file that decides who is on screen. Each place is a function that draws the whole frame for time `t`.
- **No flicker.** Draw back to front in a fixed order. Repeated things keep a permanent index, and everything about them comes from that index. Nothing overlapping shares a depth. No per-frame randomness, no lines thinner than 1.5 px. In WebGL scenes also: near and far planes as tight as possible, `polygonOffset` or a real gap between coplanar surfaces, never two faces at the same depth.
- **Clear the canvas every frame**, even when you think the picture covers it. A soft edge or a shifted layer lets the last frame show through, and the result then depends on the order frames were drawn in.
- Every `fromTo` starts from the value the element already has at that time. Set that start state where the element first appears.
- Brightening a whole shot is never free: check it again for strobing and blown-out light.
- Movement through a world comes from a speed curve that is integrated into distance, so it can slow down and rush without ever jumping.
- Sound: voice first, then one quiet bed of place (engine, room, crickets), then few cues. Taking a sound away (the crickets stop) is stronger than adding one.

## 9. Checks
```
node SKILL/scripts/twice.mjs <folder>                                 every frame is always the same frame
node SKILL/scripts/flicker.mjs draft.mp4 --map review/flicker.png     nothing may blink
node SKILL/scripts/critic.mjs draft.mp4 --comp <folder> --loop        text, safe zones, still moments, sound
```
Then watch the hand-overs as strips of consecutive frames, and read the whole film once with the sound off.
