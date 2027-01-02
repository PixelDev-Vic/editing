# Sound: choosing it, placing it, mixing it

Contents: 1 What nobody has checked · 2 Which sound for which move · 3 How cue times work · 4 How many · 5 Levels · 6 Music and ducking · 7 Silence · 8 Beats and cuts · 9 Voice edits · 10 Rights · 11 Commands

Tags: **(measured)** = tested here on generated files. **(estimate)** = common editing practice or judgement, not proven. **(reported)** = read in a search summary, source not opened.

## 1. What nobody has checked
Nobody has listened to these sounds. Timing, loudness, clipping, frequency balance, tuning and loop seams were measured and looked at as spectrograms. Measurement cannot say whether a whoosh feels cheap, a groove swings, a bed suits the brand, or a hit is annoying the third time. So:
- Say so when you deliver, and ask the user to play it once on a phone speaker and once on headphones.
- If they say it sounds wrong, believe them over the numbers. Change the sound first, the level second.
- The beds are placeholders to cut to. A licensed or in-app track will sound better.

## 2. Which sound for which move
| On screen | Sound | Gain |
|---|---|---|
| Push, whip, slide between scenes | `whoosh` | -10 |
| Big panel, slow zoom, 3D camera | `whoosh-slow` | -10 |
| Elegant drift / card flick, underline / snap zoom | `whoosh-airy` / `swish` / `zip` | -12 |
| Sticker, icon, bubble appears / springs up / closes | `pop` / `pop-up` / `pop-down` | -10 |
| Cursor press / toggle | `click` / `switch` | -12 |
| Counter steps, list items / typed text | `tick` / `typewriter` with `dur` = typing time | -10 |
| Title slam, logo lock | `impact` | -6 to -8 |
| Calm landing / object drops | `impact-soft` / `thud` | -8 |
| The one hero moment | `boom`, or `sub` under slow motion | -6 |
| Build into a reveal | `riser`, `riser-short`, `reverse` | -12 |
| Cutout lands / page rips | `paper` / `tear` | -10 |
| Hand-drawn line, highlighter | `marker` with `dur` = draw time | -12 |
| Freeze frame, screenshot | `shutter` | -10 |
| Word accent, style switch | `snap`, `clap` | -10 |
| Right / done / message / reward / price / premium reveal | `ding` / `success` / `notify` / `coin` / `cash` / `chime` | -12 |
| Wrong, "do not do this" / RGB split, data cut | `error` / `glitch` | -12 |
| Wobble joke / "wait, what?" / music dies / tension / old-record texture | `boing` / `vinyl` / `tape-stop` / `heartbeat` / `crackle` | -10 |

Match the sound to the material and the weight, not to the fact that something moved. Paper gets paper. A thin line does not get an impact. Landing and travel are different events: a scene push can take a whoosh on its fastest frame and an impact where the next title lands. Two layers is normal, three is the limit (estimate).

## 3. How cue times work
Write the cue beside its keyframe: `RS.sfx(time, 'pop', {gain:-10})`. `time` is when the **picture** lands. The mixer shifts the sound so its own cue point is on that moment.
- **Peak on the cue** (most sounds): for travel use the fastest frame (the middle of a symmetric move, the cut in a push). For landings use the contact frame, not the start of the tween and not the end of its settle.
- **End on the cue**: `riser`, `riser-short`, `reverse`, `tape-stop`. They need room before the cue: a 2 s riser at 1.0 s loses its first half.
- **Start on the cue**: `tick`, `typewriter`, `crackle`.
- `chime`, `success`, `coin`, `cash` and `paper` have a short pickup, so they begin 70-200 ms before the cue and arrive on it.

Options: `gain` dB, `pan` -1..1 or `[from, to]` to follow the element, `pitch` in semitones, `dur` seconds, `align: 'start'|'peak'|'end'` to override. `duck:false` on a big hit keeps the music up under it. Repeats of the same name are varied automatically. Ding, chime, coin, blip, success and notify are tuned to the generated bed's key unless you set `pitch`; over a music file, set `pitch` yourself.

Accuracy (measured): 37 of 40 sounds land within 7 ms. The others: `whoosh` up to 18 ms (its peak is broad), `crackle` and `tape-stop` have no sharp edge. In a rendered MP4 the six cues checked were within 8 ms. One frame at 30 fps is 33 ms.

People notice early sound sooner than late sound, roughly 45 ms early against 125 ms late (reported, ITU-R BT.1359). If in doubt, be a few milliseconds late, never a frame early. Take cue times from the same variables as the tween: if the animation moves, the sound must move with it.

## 4. How many
- Over a voice: 3-6 accents in 10 s. No voice: 8-15 in 10 s (estimate).
- One `boom` per video. Never two big impacts within 2 s: the mixer warns.
- Leave most cuts silent. If every transition whooshes, none of them means anything.
- Give a repeated family (three cards, three pops) one sound with rising `pitch` (0, 2, 4), not three different sounds.
- Mute one cue. If the moment does not get weaker, leave it out. A riser that leads to no visible change goes too.

## 5. Levels
The library is pre-balanced, so one gain suits every name: an impact at -10 is naturally louder than a tick at -10. Move in steps of 2-3 dB.

| Thing | What the mixer does |
|---|---|
| Finished mix with voice or music | -14 LUFS, true peak -1.5 dB (measured: -14.0 to -14.1). The widely repeated YouTube target; TikTok and Instagram publish none we could find (reported) |
| Effects only | aims at -15 LUFS, lifts at most 15 dB, trims the loudest hit at most 6 dB |
| Voice | brought to -16 LUFS first, low rumble cut at 80 Hz, light compression |
| Music | `gain: 0` = a mastered track. -14 under a voice, -9 to -12 when music leads |

**Effects-only videos read quieter, on purpose.** Four to seven cues including an impact come out near -16 to -18 LUFS, soft sounds alone near -20, one lone tick near -32 (measured). Loudness meters average over time, and a few short hits have little to average. Forcing them to -14 would flatten the impacts and blow up the ticks. If it must sit level with other reels, add a quiet bed (`gain:-20` or so): the mix then goes to -14.

Phones play almost nothing below 200-300 Hz. Impacts here carry a driven middle layer and lose about 4-6 dB through a simulated phone speaker, `sub` about 8 dB (measured with a filter, not a real phone). Do not build a moment on `sub` alone.

## 6. Music and ducking
`RS.music({bed:'house', gain:-10})` uses the composition's `data-bpm`. Options: `drop` (second where the drop should hit), `start` (skip into the track), `at` (when music begins), `fadeIn`, `fadeOut`, `loop:true` (video length must be whole bars).

| Bed | bpm | Suits |
|---|---|---|
| `lofi` | 68-98 | calm explainer, cosy b-roll |
| `boombap` | 78-102 | street, talking over it |
| `cinematic` | 68-120 | story, travel, premium reveal |
| `pop` | 100-130 | friendly brand, tutorial, lifestyle |
| `tech` | 110-140 | app demo, AI, data |
| `house` | 115-132 | product, fashion, montage |
| `phonk` | 120-165 | gym, cars, attitude |

Each bed has a 1-4 bar lift, a half-beat hole, a drop, four-bar phrases with fills, and a second chord progression. Put the biggest visual change on the drop and change idea (colour, layout, camera) every four bars.

Ducking is automatic. Music dips 9 dB, starting 150 ms before each phrase and returning over 400 ms; gaps under half a second stay down so it does not pump. It also loses 4 dB around 2.5 kHz, where speech is clearest, and dips 4 dB for impacts. Words still unclear on a laptop: lower music 3 dB before raising the voice.
 Open on a strong bar with no fade-in; with a real song use `start` to skip its intro.

## 7. Silence
- **Hole before the hit**: nothing for a quarter to half a second, then the impact. The beds do this before the drop. Hold or freeze the picture there too.
- **Punchline**: `tape-stop` slows the actual music to zero on the cue, leaves silence, and brings it back on the next beat. Set the return with `resume: seconds`; `music:false` keeps the music running.
- **Key sentence**: lower or drop the music for that line.
- One or two silences per 30 s (estimate). Never open on one: sound within the first 2-3 frames. Under speech, keep room tone in the gaps. Pure digital silence mid-sentence sounds like a fault.

## 8. Beats and cuts
`node scripts/beats.mjs song.mp3 --out beats.json` gives tempo, beats with frames and strength, downbeats, sections (low, build, drop, high), strong onsets and a cut list that already varies its density.

- A cut lands one frame before the beat (`--lead 1`): it reads tighter (estimate). A landing lands **on** the beat, so start the tween earlier by its travel time.
- Do not cut on every beat. Downbeats carry cuts; beats 2 and 4 carry accents inside the shot (a scale bump, a word swap).
- Tighten through a build, hit the drop with the largest change, then **hold a full bar**. One off-beat cut every four bars keeps it from feeling mechanical.
- With a voice, the sentence wins. Snap to a beat only if it is within three frames (estimate).
- Compute frames from seconds: `round(t * fps)`. Adding rounded frames per beat drifts. 90, 100, 120 and 150 bpm give whole frames at 30 fps.

Accuracy (measured): 22 of 22 generated beds from 72 to 165 bpm within 0.06 bpm, every beat within 7 ms, all downbeats right. It also held with a random start, a louder speech-like signal on top, and 64 kbps MP3. A synthetic 174 bpm breakbeat was read correctly. **No commercial song was available to test.** Expect trouble with soft intros, swing, 3/4 time and live drumming.
- Half or double: 85 and 170 can both be right. The output lists the alternatives; `--bpm 85` forces one. The rule that decides was tuned on our own loops.
- "No single tempo fits" means the tempo drifts, or there is no beat at all. On a 3% wander most beats were still within a frame or two.

## 9. Voice edits
- **J-cut**: the next sound starts 4-12 frames before its picture. **L-cut**: the old sound runs 6-15 frames into the next picture (estimates). Use them into b-roll and between speakers.
- **Removing pauses** (estimates; set the threshold about 10 dB above the room noise):

| Feel | Below | Longer than | Keep before / after |
|---|---|---|---|
| hype | -32 dB | 150 ms | 40 / 80 ms |
| normal | -35 dB | 250 ms | 60 / 120 ms |
| emotional | -40 dB | 500 ms | 100 / 200 ms |

Clipped first consonants mean the "before" pad is too short. Crossfade every voice cut by 5-10 ms. Keep some breaths. In a composition, `data-role="voice"` is the default for video sound; use `data-role="raw"` for natural sound that should be left alone.

## 10. Rights
- Everything `sfx.mjs` makes is calculated from code. No samples, nothing copied, no attribution needed.
- A song the user sends: ask whether they have the right to use it. Owning a download is not a licence, and credit in the caption is not one either.
- Trending audio is licensed inside each app, and business accounts often get a smaller library. For that route deliver a version without the song, and let the user add the track in the app at the same start point.
- Analysing a song for its beats is not publishing it, but do not put the song in the delivered file without rights.

## 11. Commands
```
node scripts/sfx.mjs list                                   names, uses, beds
node scripts/sfx.mjs render whoosh --out w.wav --pitch -3   one sound
node scripts/sfx.mjs sheet --out folder                     all of them, plus one file to play through
node scripts/sfx.mjs bed tech --bpm 126 --dur 15 --drop 4 --out bed.wav   (--loop: seamless whole bars)
node scripts/sfx.mjs mix cues.json --dur 8 --out mix.wav    without a composition
node scripts/beats.mjs clip.mp4 --bpm-range 80,175 --fps 30 --out beats.json
```
`cues.json`: `{"cues":[{"t":1,"name":"pop","gain":-10}],"music":{"bed":"lofi","bpm":90},"media":[{"src":"voice.wav","start":0,"gain":1,"role":"voice"}]}`
