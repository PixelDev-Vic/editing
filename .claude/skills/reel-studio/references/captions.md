# Captions

Most people watch muted, and captions are the one graphic that is on screen all the time. Pick one preset per video, let the code do grouping and timing, then read the lint and look at the frames. Contents: 1 Pick · 2 Commands · 3 Grouping · 4 Timing and flow · 5 Emphasis · 6 Placement · 7 Taglish · 8 In your own composition · 9 Do not · 10 Check

## 1. Pick by what the video is
| Preset | Looks and moves like | Use for | Words a chunk |
|---|---|---|---|
| `bold-pop` | Heavy caps, black outline, yellow hit word; each word pops as it is said | offers, hot takes, fitness, business | 2-3 |
| `thick-stroke` | Fat comic letters with a block edge; words squash in | comedy, gaming, challenges, kids | 1-3 |
| `clean-lower` | Small, left, lower third; the phrase slides up, hot word goes bold | documentary, founders, education | 6-9 |
| `karaoke` | Whole phrase dim; a colour sweep travels with the voice | quotes, lyrics, language, calm talk | 4-7 |
| `pill` | Whole phrase; one box slides and stretches from word to word | tech, tutorials, lists, product | 3-5 |
| `editorial` | Small sans, one huge thin italic serif word | fashion, travel, beauty, premium | 4-7 |
| `stack` | Giant lines fitted to one width, filling the middle of the frame | hooks, manifestos, beat-driven edits | 4-6 |
| `typewriter` | Typed on paper strips that feed upward | confessions, mystery, notes, true crime | 3-6 |
| `handwritten` | Friendly sans; the hot word is handwritten and underlined or circled | lifestyle, food, diaries, small shops | 4-6 |
| `cinema-sub` | Small pale yellow film subtitle that cuts on and off | film look, interviews, mood pieces | 8-13 |

Unsure: talking to sell, `bold-pop`; talking to teach, `pill`; talking to be believed, `clean-lower`. Busy footage needs an outline or a paper strip (`bold-pop`, `thick-stroke`, `typewriter`). Beautiful footage deserves a small preset. `stack` covers the face, so use it for a hook or B-roll and change to another preset for the talk. To compare looks on the real line, use the `caption-lab` template.

## 2. Commands
```
node scripts/captions.mjs raw.json  --preset pill --lint                      # plan only: read this first
node scripts/captions.mjs raw.json  --preset pill --out caps --video talk.mp4 # captions over the clip, keeps its sound
node scripts/captions.mjs talk.srt  --preset clean-lower --out caps           # transparent
node scripts/render.mjs caps --draft                                          # look
node scripts/render.mjs caps --out captions.mov --workers 2                   # ProRes 4444 with alpha, lay over any edit
```
- **Input**: Whisper or Groq `verbose_json` (the `raw.json` that free247editor writes), ElevenLabs, a plain `[{text,start,end,speaker}]` list in seconds, or `.srt`. Word timings are much better. An SRT only has sentence times, so words are spread by length: fine for `clean-lower` and `cinema-sub`, loose for `bold-pop` and `karaoke`.
- `--fix "sintachat=SintaChat,ai=AI,um="` corrects names everywhere; an empty value deletes the word. Always read the transcript for names, prices and numbers first. Speech-to-text gets those wrong, and a misspelt brand in 106 px type is the error people screenshot.
- `--accent "#FF5A36"`, `--y 1100`, `--size 96`, `--size-canvas 1080x1350`, `--set '{"hotShare":0}'` for anything else. `--list` prints the presets.
- The words end up as a plain list in `caps/index.html`. Fix a spelling or a time there and render again.

## 3. Grouping
Done for you by comparing every possible way to cut the transcript. The rules, for when you cut by hand:
1. **Break where the speaker would breathe**: full stop, then comma, then before a connector (`and, but, because, pero, kasi, para, kung`).
2. **Never leave a small word hanging** at the end of a chunk or line: articles, prepositions, `ang, ng, sa, mga`. Keep number with unit, `hindi` with its verb, first name with last name.
3. A new sentence, a new speaker or a pause over 0.62 s always starts a new chunk.
4. Two lines at most, the first a little shorter. No single short word alone on the last line. (`stack` fills up to four lines, `typewriter` shows three strips.)
5. A word too long for the line is condensed first, then shrunk, never hyphenated.

## 4. Timing and flow
- Words arrive **3 frames before** they are heard (`cinema-sub` 1). Late captions feel broken, slightly early ones feel sharp.
- A chunk stays until the next one takes over. Across gaps up to 1.6 s it simply holds. Longer silence is left empty: put a visual beat there, the lint lists them.
- **The handover is one move, not two.** The old chunk leaves in about 6 frames and the new one is already arriving for the last 2. There is no frame without text inside a sentence, and the two never sit on top of each other.
- While a chunk is held it keeps drifting and growing by a few pixels: the quiet bed from `motion.md` section 0. Highlights travel between words, they never teleport.
- Every word's entrance runs longer than the gap to the next word, so landings overlap at talking speed.
- Aim for at least 0.5 s on screen and under 20 characters a second (`cinema-sub` 1.2 s and 17). The lint marks `short` and `fast`. To fix: a preset with more words per chunk, a tighter wording, or a slower take. Never smaller type.
- `cinema-sub` is the one that cuts, on purpose. The x-ray reports dead zones for it on a still background; the footage must carry the motion.

## 5. Emphasis
- At most **one word in five**, one idea per chunk. If everything is yellow, nothing is.
- Picked in this order: words you marked with `*stars*`, money and numbers, negations (`never, nobody, hindi, wala, huwag`), superlatives and strong words (`best, free, libre, pinaka-`). Marking even one word in a chunk turns off guessing for that chunk.
- Mark by meaning: the word you would lean on if you said the line aloud. Usually the new information, seldom the verb.
- One accent colour, from the video's palette, that is not already in the footage or on the shirt. Two speakers: `speakers: {B: {accent: '#7CFFCB'}}`.

## 6. Placement (1080x1920)
- Everything stays inside **x 84-888, y 270-1440**. Right of 888 are the buttons, below 1440 the account name and description. Centred presets use x 192-888, so they stay centred on the frame and clear of the buttons.
- Defaults: pops and highlights near y 1160-1190 (chest height on a normal talking head), `clean-lower` and `cinema-sub` sit on y about 1400, `stack` is centred on y 960.
- Keep off mouth, chin and hands. If the face is low or a graphic needs the space, move for that stretch only: `zones: [{from: 4, to: 9, y: 620}]`. Hop at a chunk change, and not often. People learn where to look.
- A full-screen title is already text: `skip: [[12, 14.5]]` hides captions there. Two texts that say the same thing fight.
- On other canvases the margins become 8% and sizes scale with the short side.

## 7. Taglish
- **Caption what was said.** No translating, no tidying Taglish into straight English or deep Tagalog.
- Hyphens as people write them: `mag-post`, `i-edit`, `na-scam`, `pa-order`, `2-in-1`. `ng` and `nang` are different words, and speech-to-text mixes them up. Check `niyo/n'yo` and `'yung/yung` once and keep one spelling.
- Small words lean in known directions and the grouper knows them: `na, ba, pa, lang, naman, po, din, rin, mo, ko` hold on to the word before; `ang, ng, sa, mga, si, para` hold on to the word after.
- Long words are normal (`NAKAKAPAGPABAGABAG` fits at 75 px in `bold-pop`). A script full of them reads better in `clean-lower`, `karaoke` or `pill`.
- **The peso sign**: write `₱500`. Poppins, Bowlby One, Instrument Serif, Caveat, Special Elite, JetBrains Mono and Permanent Marker have no ₱ and would show a stray glyph. These presets draw or borrow a matching one. In your own text use Inter Tight, Archivo, Anton or Montserrat for prices.

## 8. In your own composition
```html
<script src="rs/rs.js"></script><script src="rs/rs-captions.js" data-presets="pill"></script>
<script>
RS.ready(tl => {
  const cap = RS.captions(tl, WORDS, { preset: 'pill', accent: '#C6FF3D', at: 0, zones: [{ from: 4, to: 9, y: 620 }], skip: [[12, 14.5]] });
  tl.fromTo('#price', { scale: .6 }, { scale: 1, duration: .5, ease: 'rs.over' }, cap.when('₱500'));   // hang graphics on words
});
</script>
```
`data-presets` loads only the fonts you need. Any preset number can be overridden here: `size, y, accent, color, scrim, stroke, hotShare, tail`.

## 9. Do not
| Mistake | Instead |
|---|---|
| A word-by-word pop on a calm, serious video | `clean-lower` or `karaoke` |
| Changing preset, place or colour mid-video to add energy | one look; energy comes from the cut and the emphasis |
| Emphasis on every chunk because the code allows it | `hotShare: .1`, or mark the three words that matter |
| Two highlights at once (colour plus box plus underline) | one device per preset |
| A grey box behind everything | outline, soft shadow, or the built-in soft scrim |
| Captions over on-screen text, a product label or a face | `zones` or `skip` |
| Emoji after each line | nothing, or one real graphic on the key word |
| Trusting the transcript | read it, `--fix`, render again |

## 10. Check before showing
1. `--lint` shows nothing flagged `fast`, `shrunk` or `bad break`, or you can say why it is fine.
2. Look at stills on a chunk change, 2 frames before and 2 after: old text going, new text coming, never blank.
3. Look at the brightest and the busiest moments of the footage at phone size.
4. Run `motion-xray.mjs` on the page. Typing in `typewriter` shows as small hard stops, which is correct. Silence after the last word shows as a dead zone: end the video or move something there.
5. Play it with sound: words early, not late.
